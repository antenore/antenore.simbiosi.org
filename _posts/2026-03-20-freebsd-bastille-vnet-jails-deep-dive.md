---
title: "Bastille on FreeBSD 15.0: VNET Jails, Bastillefiles, and Zero-Fuss Networking"
layout: post
permalink: /freebsd-bastille-vnet-jails/
tags:
  - FreeBSD
  - Bastille
  - jails
  - VNET
  - ZFS
  - containers
category: blog
author: antenore
description: "Full Bastille walkthrough on FreeBSD 15.0: VNET jails on a bridge, Bastillefiles with CP, thin vs thick jails, ZFS snapshots, live clone and export. Plus the networking gotchas that only show up when you try multi-service."
excerpt: "Bastille's jail management is solid. The ZFS integration is great. But the moment you want two VNET jails on a bridge talking to each other, you're on your own for networking. That's where I spent most of my time."
keywords:
  - bastille freebsd tutorial
  - bastille vnet jail setup
  - bastillefile example nginx
  - freebsd jail zfs bastille
  - bastille freebsd 15
  - freebsd jail automation bastille
  - bastille bridge vnet networking
tech_entities:
  - FreeBSD
  - Bastille
  - ZFS
  - VNET
  - epair
  - if_bridge
  - nginx
  - pf
original_research: true
code_density: high
donation_context: "Every command in this post was tested on a real FreeBSD 15.0 VM. If it saved you a weekend of trial and error, consider keeping the lab running."
donation_context_title: "Keep the Lab Running"
---

I'm not sure Bastille is ready for VNET jails. The jail management itself is solid, the ZFS integration is great, Bastillefiles work. But the moment you want two jails on a bridge talking to each other - which is the whole point of VNET - you're on your own for networking. And that's where I spent most of my time.

The [comparison post](/freebsd-native-jail-tools/) left me with a single jail running nginx. A demo. I wanted something closer to real: two VNET jails on a bridge, nginx reverse-proxying to a backend. Deployed with Bastillefiles. Should be straightforward. Mostly wasn't.

## Setup and first gotcha

Same VM from the [headless guide](/freebsd-vm-headless-linux/) with Bastille added to cloud-init. After boot, `bastille setup` enables ZFS, creates a loopback interface, and drops a PF skeleton in `/etc/pf.conf`. Then you bootstrap a release:

```
$ sudo bastille bootstrap 15.0-RELEASE update
Fetching distfile: base.txz
/usr/local/bastille/cache/15.0-RELEASE/base.txz  157 MB  15 MBps  10s

Bootstrap successful.
```

157 MB, base system ready. So far, easy.

Now: I wanted VNET jails on their own subnet, which means a bridge. Bastille doesn't create one. The `setup` command only creates a loopback for shared-IP jails. For VNET, you do it yourself:

```
$ sudo ifconfig bridge create
bridge0

$ sudo ifconfig bridge0 inet 10.0.0.254/24
$ sudo sysctl net.inet.ip.forwarding=1
net.inet.ip.forwarding: 0 -> 1
```

Not a big deal, but it's the first sign that Bastille's VNET support is bolted on rather than integrated.

## PF: the real work

This is where I got stuck.

The PF skeleton that `bastille setup` generated:

```
ext_if="vtnet0"

set block-policy return
scrub in on $ext_if all fragment reassemble
set skip on lo

table <jails> persist
nat on $ext_if from <jails> to any -> ($ext_if:0)
rdr-anchor "rdr/*"

block in all
pass out quick keep state
antispoof for $ext_if
pass in proto tcp from any to any port ssh flags S/SA keep state
```

With this config, jails on the bridge can't talk to each other, can't reach the internet, can't resolve DNS. The `block in all` rule kills everything on bridge0. I went back and forth on this for a while before I understood: PF inspects every packet between jails on the bridge and drops them all. Also, the NAT rule uses `<jails>`, which is the shared-IP table - empty for VNET jails.

What I ended up with:

```
ext_if="vtnet0"
bridge_if="bridge0"
jail_net="10.0.0.0/24"

set block-policy return
scrub in on $ext_if all fragment reassemble
set skip on lo
set skip on $bridge_if

table <jails> persist
nat on $ext_if from $jail_net to any -> ($ext_if:0)
rdr-anchor "rdr/*"

block in all
pass out quick keep state
antispoof for $ext_if
pass in proto tcp from any to any port ssh flags S/SA keep state
```

Two changes: `set skip on $bridge_if` so PF leaves bridge traffic alone, and NAT on the actual subnet instead of the empty table. This should probably be what `bastille setup` generates when you tell it you want VNET.

## Two jails, one bridge

```
$ sudo bastille create -B web 15.0-RELEASE 10.0.0.1/24 bridge0
$ sudo bastille create -B backend 15.0-RELEASE 10.0.0.2/24 bridge0
```

`-B` is bridge-based VNET. I initially used `-V`, which is for physical interface passthrough - not what I wanted. The docs don't make the distinction obvious.

Both jails start on create, but they can't reach anything. Another gotcha: Bastille sets `defaultrouter` to 192.168.122.1, which is the libvirt gateway on the host side. The jails are on 10.0.0.0/24. They need the bridge as gateway. You fix this per jail:

```
$ sudo bastille cmd web route add default 10.0.0.254
$ sudo bastille cmd backend route add default 10.0.0.254
```

After that:

```
$ sudo bastille cmd web ping -c 1 10.0.0.2
64 bytes from 10.0.0.2: icmp_seq=0 ttl=64 time=0.039 ms

$ sudo bastille cmd web ping -c 1 8.8.8.8
64 bytes from 8.8.8.8: icmp_seq=0 ttl=115 time=12.475 ms
```

0.039ms jail-to-jail. The epair+bridge overhead is basically zero.

Oh, and VNET jail names can't have `-` or `_`. I tried `template-test` first and got `[ERROR]: VNET jail names may not contain (-|_) characters.` The name ends up in the epair interface name, and hyphens break it. Alphanumeric only.

## Nginx reverse proxy across jails

Nothing fancy: backend serves a page on 8080, web proxies to it on port 80.

Backend config:

```nginx
worker_processes 1;
events { worker_connections 64; }
http {
    server {
        listen 8080;
        server_name localhost;
        location / {
            root /usr/local/www/api;
            index index.html;
        }
        location /health {
            return 200 "ok\n";
        }
    }
}
```

Web reverse proxy:

```nginx
worker_processes 1;
events { worker_connections 64; }
http {
    upstream backend {
        server 10.0.0.2:8080;
    }
    server {
        listen 80;
        server_name localhost;
        location / {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}
```

```
$ sudo bastille pkg web install -y nginx
$ sudo bastille pkg backend install -y nginx
$ sudo bastille sysrc backend nginx_enable=YES
$ sudo bastille service backend nginx start
$ sudo bastille sysrc web nginx_enable=YES
$ sudo bastille service web nginx start
```

Test the chain:

```
$ curl -s http://10.0.0.1/
Hello from backend jail (10.0.0.2)
```

Request hit web:80, got proxied to backend:8080, came back. This part just works. The Bastille commands are clean, the jail management is easy. It's the PF and bridge setup that ate my afternoon.

## Bastillefiles

This is the part I actually liked. Bastille has a template system - think Dockerfiles, but simpler. Directives: PKG, CP, SYSRC, SERVICE. You put a Bastillefile and any supporting files in a template directory.

I wrote one at `/usr/local/bastille/templates/local/nginx-proxy/`:

```
# Bastillefile
PKG nginx
CP nginx.conf /usr/local/etc/nginx/nginx.conf
SYSRC nginx_enable=YES
SERVICE nginx start
```

`CP` copies a file from the template directory into the jail. Fresh jail, apply it:

```
$ sudo bastille create -B tmpltest 15.0-RELEASE 10.0.0.3/24 bridge0
$ sudo bastille cmd tmpltest route add default 10.0.0.254
$ sudo bastille template tmpltest local/nginx-proxy

[tmpltest]:
Applying template: local/nginx-proxy...
[tmpltest] [2/2] Installing nginx-1.28.0_10,3...
nginx_enable:  -> YES
Starting nginx.

Template applied: local/nginx-proxy
```

```
$ curl -s http://10.0.0.3/
Deployed via Bastillefile
```

One command: package installed, config deployed, service running. For any jail that needs more than a couple of packages, this is the right approach.

## ZFS: snapshots, clones, and a footgun

Quick detour on the ZFS integration, because it's genuinely good.

Thin jails (default) share the base system via nullfs: 76 MB with nginx installed vs 374 MB for a thick jail with nothing. With 10 jails, that's 3 GB of duplicated base system you don't need.

Snapshots and rollback work as you'd expect:

```
$ sudo bastille zfs web snap beforechange
$ sudo bastille cmd web sh -c 'echo MODIFIED > /usr/local/www/api-test.txt'
$ sudo bastille zfs web rollback beforechange
$ sudo bastille cmd web ls /usr/local/www/
nginx
nginx-dist
```

File gone. You can also clone a running jail (`bastille clone -l web webclone 10.0.0.5`) and it starts immediately with the new IP, full config intact.

The footgun: `bastille export` without a compression flag (`--xz`, `--gz`, `--zst`) dumps 121 MB of raw ZFS stream to stdout. Always pass a compression flag.

## Port forwarding: one more PF surprise

I expected this to be simple:

```
$ sudo bastille rdr web tcp 8080 80
[ERROR]: VNET jails do not support rdr.
```

`bastille rdr` only works with shared-IP jails. For VNET, you write PF rdr rules by hand:

```
rdr on $ext_if proto tcp from any to ($ext_if) port 8080 -> 10.0.0.1 port 80
pass in proto tcp from any to 10.0.0.1 port 80 flags S/SA keep state
```

And PF rule ordering bit me again: rdr rules must come before filter rules, or you get `Rules must be in order: options, ethernet, normalization, queueing, translation, filtering`.

## Where this leaves me

Bastille for single-node works. The jail management, ZFS integration, and Bastillefiles are all solid. But VNET networking feels like it's been added without being finished: no bridge creation, wrong default route, PF rules that block bridge traffic, `bastille rdr` that doesn't apply. Every one of these is something Bastille could handle automatically if it knew you're running VNET. Maybe it will, eventually.

For now, you set up the bridge and PF once, and then it's fine. Just know that the first time will cost you a few hours on networking, not on Bastille.

Next up: [Pot + Nomad + Consul](/freebsd-pot-nomad-consul/). Scheduling, service discovery, health checks. Different problems entirely.

---

**Sources and references:**
- [Bastille documentation](https://bastillebsd.org/)
- [FreeBSD Handbook: Jails](https://docs.freebsd.org/en/books/handbook/jails/)
- [FreeBSD Handbook: PF](https://docs.freebsd.org/en/books/handbook/firewalls/#pf)
- [Comparison post: Bastille vs Pot](/freebsd-native-jail-tools/)
- [VM setup guide](/freebsd-vm-headless-linux/)
