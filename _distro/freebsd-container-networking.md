# Distribution Template: Container Networking on FreeBSD

**Source**: 2026-03-16-freebsd-container-networking.md
**Words**: ~2800 | **Code blocks**: 20+ | **Tone**: technical, honest, practical
**Original research**: Yes (all commands verified on FreeBSD 15.0 with Podman 5.7.1, CNI backend)

## Hacker News

**Title**: Container Networking on FreeBSD: What Works, What Doesn't, and the Real Risk

**Submission**: Link post.

**First comment**: "Post 3 in my FreeBSD jail orchestration series. IP connectivity between containers works out of the box (sub-millisecond on the bridge). Port forwarding via pf works from external hosts but not from the FreeBSD host itself. Pods work and share localhost. DNS service discovery does NOT work: the dnsname CNI plugin isn't included on FreeBSD. The real risk isn't today's gaps, it's that upstream Podman is migrating from CNI to Netavark, and Netavark doesn't support FreeBSD. Several gotchas documented in the post."

**Prepare for**:
- "Just use Netavark" - That's the point. It doesn't exist on FreeBSD. Someone needs to port it.
- "Why not build dnsname from source?" - Because it's part of the CNI ecosystem being deprecated upstream. Building on deprecated infra is the wrong investment.
- "This sounds like FreeBSD isn't ready" - For single-node setups with controlled topology, it works. The gap is automatic service discovery and network isolation.

## Reddit

### r/freebsd

**Text post:**

Tested container networking on FreeBSD 15.0 with Podman 5.7.1 and CNI. Wanted to share findings because post 0 in this series called networking "the biggest blocker" and I wanted to see how bad it actually is.

The short version: IP connectivity between containers works fine. 0.085 ms ping over the cni-podman0 bridge. No drama. Port forwarding via pf rdr rules works from external hosts. Pods work and share localhost (after you install `catatonit`, which is NOT pulled in as a Podman dependency).

What doesn't work: DNS-based container name resolution. FreeBSD's `containernetworking-plugins` ships 7 plugins (bridge, firewall, host-local, loopback, portmap, static, tuning) but NOT `dnsname`. Custom networks you create also have `dns_enabled: false`. Containers can't find each other by name.

The workarounds:

1. `--add-host web:10.88.0.14` injects entries into /etc/hosts. Static, breaks on container restart (IPs change).

2. Pods. Containers in a pod share a network namespace - they talk to each other on localhost. No DNS needed. This is the cleaner solution for co-located services.

I built a frontend + backend webapp in a pod: nginx reverse proxy on port 80, JSON API on port 8081, both in separate jails sharing the same network namespace. Port forwarding exposes it externally. Works.

The strategic concern: upstream Podman migrated to Netavark as the network backend on Linux. Netavark has built-in DNS (Aardvark-dns), proper network isolation, and is actively developed. FreeBSD Podman is pinned to CNI because Netavark doesn't support FreeBSD. As the gap widens, someone will need to port Netavark - it's Rust with heavy use of Linux netlink APIs that would need FreeBSD equivalents.

A few gotchas worth knowing: catatonit not installed with Podman, port forwarding fails from host to itself, no DNS resolution by name, custom networks don't isolate from each other. Details in the post if anyone wants them.

Anyone working on Netavark for FreeBSD? Or has a different approach to container DNS?

### r/selfhosted

**Text post:**

If you're considering FreeBSD for self-hosting with containers: networking works, with caveats.

I've been testing Podman on FreeBSD 15.0. Containers can talk to each other by IP, port forwarding works for external access (so your services are reachable), and pods let multiple containers share localhost (useful for app + database setups).

The catch: containers can't find each other by name. On Linux, Podman sets up DNS automatically so container A can `ping container-B`. On FreeBSD, that DNS plugin doesn't exist. You either hardcode IPs (fragile) or put related containers in a pod where they share localhost (cleaner).

For self-hosting, the pod approach actually works well. I tested a frontend nginx reverse proxy + backend API, both in a pod, exposed on one port. From outside the FreeBSD host, it looks like a single service. Three FreeBSD jails under the hood.

The setup: `pkg install podman ocijail buildah catatonit`, 4 config steps (ZFS dataset, fdescfs, pf firewall, IP forwarding), and you're running containers that are actually FreeBSD jails with ZFS-backed storage. No Docker daemon.

Everything runs as root (no rootless on FreeBSD yet). For a self-hosted box where you control access, that's fine.

### r/devops

**Text post:**

Data point: FreeBSD container networking with Podman 5.7.1 and CNI. Tested for the orchestration series I'm writing.

Network backend: CNI (7 plugins). No Netavark, no dnsname, no Aardvark-dns. The `dns_enabled` flag is false on all networks, including custom ones.

What works:
- IP connectivity between containers on the same bridge (sub-ms latency)
- Port forwarding via pf rdr rules (external clients only, not host-to-self)
- Pods with shared network namespace (localhost communication between containers)
- Container-to-container via published host ports
- pf NAT for outbound traffic (automatic, via `<cni-nat>` table)

What doesn't:
- DNS service discovery (no dnsname plugin)
- Cross-network isolation (containers on different Podman networks can reach each other)
- IP persistence across restarts
- Rootless mode
- Host-to-self port forwarding (conmon socket + pf rdr interaction)

The strategic risk: CNI is in maintenance mode upstream. Podman on Linux moved to Netavark in 4.0. Netavark is Rust, uses Linux netlink APIs, doesn't support FreeBSD. As Netavark gets features (proper isolation, built-in DNS, better performance), FreeBSD falls further behind.

For single-node setups with controlled topology: it works. For anything approaching production orchestration: the networking gap is real.

## LinkedIn

**Post** (link in first comment):

Tested container networking on FreeBSD 15.0 with Podman and CNI. Post 3 in my FreeBSD jail orchestration series.

Post 0 called networking "the biggest blocker." After hands-on testing: the gap is real. But it's not where I expected it.

IP connectivity between containers: works, sub-millisecond. Port forwarding via pf: works for external clients. Pods with shared localhost: work (after installing a missing dependency). Built a frontend + backend app in a pod, exposed on one port, served from separate jails. The pieces fit.

What doesn't work: DNS-based service discovery. The dnsname CNI plugin isn't included on FreeBSD. Containers can't find each other by name. You use --add-host (static) or pods (shared localhost) to work around it.

The bigger concern isn't today's missing features. It's that upstream Podman moved from CNI to Netavark on Linux. Netavark has built-in DNS, proper network isolation, and is actively developed. FreeBSD Podman is still on CNI. That gap will widen unless someone ports Netavark (Rust, Linux-specific netlink APIs) to FreeBSD.

For single-node setups with controlled topology: ready to use. For production orchestration: real work remains.

#FreeBSD #Containers #Networking #Podman #OCI #DevOps #CloudNative

**First comment**: "Full test results, code, and 4 new gotchas: [link]"

**Notes**: The CNI vs Netavark strategic angle is the most discussion-worthy point. Post during European morning (8-10 CET).

## Contextual Notes

- Post 3 in the 6-part series (post 0: landscape, post 1.5: VM setup, post 2: first container, THIS: networking)
- Key visual: the multi-container app pod architecture diagram
- All commands verified on real FreeBSD 15.0-RELEASE with Podman 5.7.1
- Different angles per platform: r/freebsd gets the technical details + call for Netavark contributors, r/devops gets the works/doesn't matrix, r/selfhosted gets the practical "can I use this" angle
- The honest framing: gap is real, workarounds exist, strategic risk is CNI deprecation
