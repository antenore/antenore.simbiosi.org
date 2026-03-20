# FreeBSD VM Journal

## Session: 2026-03-20 - Bastille Deep Dive (Post 5)

### VM Setup
- Image: FreeBSD-15.0-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2
- Disk: 30G, 4GB RAM, 2 vCPU
- Cloud-init packages: sudo, bastille, nginx, curl
- IP: 192.168.122.105 (DHCP)

### Bastille Setup
- `bastille setup` autoconfigured: ZFS on zroot, bastille0 loopback, PF skeleton
- Bootstrap: `bastille bootstrap 15.0-RELEASE update` (157MB base.txz)

### VNET Networking (the hard part)

The default Bastille setup creates a loopback (bastille0) for shared-IP jails. VNET jails need a bridge, and Bastille doesn't create one for you.

What I had to do manually:
1. `ifconfig bridge create` - creates bridge0
2. `ifconfig bridge0 inet 10.0.0.254/24` - host acts as gateway
3. `sysctl net.inet.ip.forwarding=1` - enable routing
4. PF config: `set skip on bridge0` (otherwise PF blocks jail-to-jail traffic)
5. PF config: `nat on vtnet0 from 10.0.0.0/24 to any -> (vtnet0:0)` for internet access
6. Each jail needs: `route add default 10.0.0.254` after creation

Bastille sets `defaultrouter` in jail rc.conf to 192.168.122.1 (the libvirt gateway), but that's unreachable from the 10.0.0.0/24 bridge network. The jail boots with no default route.

### Jail Creation

```
sudo bastille create -B web 15.0-RELEASE 10.0.0.1/24 bridge0
sudo bastille create -B backend 15.0-RELEASE 10.0.0.2/24 bridge0
```

- `-B` = bridge-based VNET (not `-V` which is physical interface passthrough)
- Jails start automatically on create
- VNET jail names CANNOT contain `-` or `_` (epair interface naming limitation)

### Multi-Service Test: nginx reverse proxy + backend

**Backend jail (10.0.0.2):**
- nginx on port 8080
- Serves static "Hello from backend jail" page
- Health endpoint at /health returning 200

**Web jail (10.0.0.1):**
- nginx on port 80
- Reverse proxy to backend at 10.0.0.2:8080

**Result:** Full chain works. Host -> web:80 -> backend:8080. Cross-jail ping < 0.04ms.

### Bastillefile / Templates

Created template at `/usr/local/bastille/templates/local/nginx-proxy/`:
- Bastillefile: PKG, CP, SYSRC, SERVICE directives
- CP copies nginx.conf from template dir into jail
- Applied with: `bastille template tmpltest local/nginx-proxy`
- Result: nginx installed, configured, and running in one command

### Thin vs Thick Jails

| Type  | Size  | Notes |
|-------|-------|-------|
| Thin (web, with nginx) | 76 MB | Uses nullfs mounts from shared release |
| Thick (thicktest) | 374 MB | Full copy of release (374 MB = release size) |
| Release (15.0-RELEASE) | 374 MB | Shared by all thin jails |

Thin jails share the base system via nullfs. You only pay for what you install on top.

### bastille clone

```
sudo bastille clone -l web webclone 10.0.0.5
```

- `-l` = live clone (ZFS snapshot of running jail)
- Automatically updates IP in jail config
- Clone was immediately functional (nginx running, same reverse proxy config)
- Still needed manual `route add default 10.0.0.254`

### bastille export

```
sudo bastille export -l --xz web
```

- `-l` = live export (no jail stop needed)
- `--xz` = compress with xz
- Without compression flag, raw ZFS stream goes to stdout (121 MB)
- Compressed: 43 MB saved to `/usr/local/bastille/backups/web_2026-03-20-160851.xz`

### bastille rdr - DOES NOT WORK WITH VNET

```
$ sudo bastille rdr web tcp 8080 80
[ERROR]: VNET jails do not support rdr.
```

This is expected: VNET jails have their own network stack, so Bastille's shared-IP rdr mechanism doesn't apply. You need manual PF rdr rules:

```
rdr on $ext_if proto tcp from any to ($ext_if) port 8080 -> 10.0.0.1 port 80
pass in proto tcp from any to 10.0.0.1 port 80 flags S/SA keep state
```

This worked: `curl http://192.168.122.105:8080/` reached the web jail.

### ZFS Snapshots + Rollback

```
sudo bastille zfs web snap beforechange    # create snapshot
sudo bastille cmd web sh -c 'echo X > /usr/local/www/test.txt'
sudo bastille zfs web rollback beforechange  # file gone
```

Works as expected. Snapshots cover both jail config and root filesystem.

### Cleanup

```
echo y | sudo bastille destroy -a thicktest
```

- `-a` auto-stops the jail before destroying
- Prompts for confirmation (needs `echo y |` in scripts)
- No ZFS busy issues encountered in this session

### Gotchas Summary (for Post 5)

1. VNET jail names cannot contain `-` or `_`
2. Bridge must be created manually (`ifconfig bridge create`)
3. Bridge needs an IP to act as gateway (`ifconfig bridge0 inet 10.0.0.254/24`)
4. IP forwarding must be enabled (`sysctl net.inet.ip.forwarding=1`)
5. PF needs `set skip on bridge0` or explicit pass rules for jail-to-jail traffic
6. PF NAT rule needed for jail internet access
7. Default route in jails points to wrong gateway (libvirt's 192.168.122.1 instead of bridge 10.0.0.254)
8. `bastille rdr` does not work with VNET - use PF rdr manually
9. `bastille export` without flags sends raw ZFS to stdout (surprise)
10. `bastille destroy` prompts for confirmation even with `-a`

### PF Config (final working version)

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
rdr on $ext_if proto tcp from any to ($ext_if) port 8080 -> 10.0.0.1 port 80
rdr-anchor "rdr/*"

block in all
pass out quick keep state
antispoof for $ext_if
pass in proto tcp from any to any port ssh flags S/SA keep state
pass in proto tcp from any to 10.0.0.1 port 80 flags S/SA keep state
```
