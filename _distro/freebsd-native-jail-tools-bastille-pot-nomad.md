# Distribution Template: FreeBSD Native Jail Tools

**Source**: 2026-03-17-freebsd-native-jail-tools-bastille-pot-nomad.md
**Words**: ~2500 | **Code blocks**: 25+ | **Tone**: technical, practical, comparative
**Original research**: Yes (all commands verified on FreeBSD 15.0 with Bastille 1.4.0, Pot 0.16.0, Nomad 1.9.6, Consul 1.22.2)

## Hacker News

**Title**: FreeBSD Native Jail Tools: Bastille, Pot, and the Nomad Stack

**Submission**: Link post.

**First comment**: "Post 4 in my FreeBSD jail orchestration series. After testing Podman/CNI networking in post 3 and finding real gaps (no DNS discovery, no isolation, CNI deprecated upstream), I tested FreeBSD-native tools. Results: I think Bastille creates VNET jails with ZFS and a Dockerfile-like config in two commands. Pot + Nomad + Consul gives you scheduled jails with automatic Consul service registration. Comparison table in the post. Both work, neither needs CNI. I think Bastille is the right choice for single-node."

**Prepare for**:
- "Why not just use Docker on Linux?" - Different question. This is about what FreeBSD can do with its own primitives. Jails predate containers by years.
- "Bastille/Pot aren't OCI-compatible" - Correct. They're jail-native. OCI compatibility is a separate path (ocijail). Both approaches have value.
- "Single-node Nomad is pointless" - The setup is single-node for testing. Nomad+Consul is designed for multi-node. That's the whole point: Pot gives FreeBSD a path to distributed orchestration.
- "Where's the DNS?" - Consul provides service discovery via API (works) and DNS on port 8600 (needs PF config). Bastille has no service discovery at all: that's the trade-off for simplicity.

## Reddit

### r/freebsd

**Text post:**

After documenting CNI networking gaps with Podman in post 3, I tested FreeBSD-native alternatives: Bastille and Pot+Nomad+Consul. These tools solve those problems without needing CNI at all.

Bastille: one package, one config edit, and you're creating VNET jails with ZFS-backed storage. Bastillefiles give you declarative provisioning (PKG, SYSRC, CMD, SERVICE). Networking works out of the box: sub-millisecond jail-to-jail, external DNS, direct access from the host. No DNS service discovery, but everything else is solid. Setup took about 5 minutes.

Pot + Nomad + Consul: this is the interesting one. Pot manages an isolated 10.192.0.0/10 network with PF NAT. You can export jails as compressed images. The nomad-pot-driver lets Nomad schedule pots as tasks. When a pot starts, Consul automatically registers it as a service. I got a Nomad job deploying an nginx pot with Consul service registration working on a single VM.

The comparison table:
- Bastille: easiest setup, Bastillefiles, no orchestration
- Pot+Nomad+Consul: image export, scheduling, service discovery, multi-node support
- Podman/CNI: OCI compatibility, but networking gaps remain

Full terminal sessions and a reproducible test script in the post. Anyone running Pot+Nomad in production on FreeBSD?

### r/selfhosted

**Text post:**

If you're running FreeBSD for self-hosting and want something like Docker Compose but jail-native: Bastille.

Install it, create VNET jails, write a Bastillefile with your packages and config. Two commands and your service is running in an isolated jail with its own IP, ZFS-backed storage, and network access. No Docker, no OCI images, no CNI plugins.

I tested it on FreeBSD 15.0 alongside Pot (another jail framework) and a full Nomad+Consul orchestration stack. Bastille is the clear winner for single-node setups. Pot+Nomad is for when you need scheduling and service discovery across multiple nodes.

Comparison and full test sessions in the post.

### r/homelab

**Text post:**

Built a FreeBSD jail orchestration stack on a single VM: Bastille for simple jails, Pot+Nomad+Consul for scheduled workloads with service discovery.

Bastille: VNET jails with ZFS in 5 minutes. Bastillefiles for declarative provisioning. Direct network access, no NAT needed.

Pot+Nomad+Consul: Nomad schedules pot jails, Consul registers them as services automatically. exported image + job file = deployed service. This is the FreeBSD equivalent of Docker+K8s but built on jails and ZFS.

FreeBSD 15.0, 4 GB RAM VM, ZFS. Full terminal sessions in the post if anyone wants to reproduce it.

## LinkedIn

**Post text:**

FreeBSD native jail tools, tested on 15.0.

After finding CNI networking gaps with Podman on FreeBSD (post 3 in my orchestration series), I tested the native alternatives: Bastille and Pot+Nomad+Consul.

Results:
- Bastille: VNET jails with ZFS and declarative Bastillefiles. 5-minute setup, everything works.
- Pot + Nomad + Consul: scheduled jails with automatic service registration. The FreeBSD answer to container orchestration.

Full comparison matrix and reproducible test sessions in the post.

**Link in comments**: [post URL]

## Contextual Notes

- Post 4 in the series (post 0: landscape, post 1.5: VM setup, post 2: first container, post 3: networking, THIS: native tools)
- Post updated to reflect pivot from Podman/CNI toward native tools as primary approach
- All commands verified on FreeBSD 15.0 with Bastille 1.4.0, Pot 0.16.0, Nomad 1.9.6, Consul 1.22.2
- Different angles per platform: r/freebsd gets the comparison and call for production experience, r/selfhosted gets the Bastille pitch, r/homelab gets the stack overview
