# Distribution Template: First OCI Container on FreeBSD

**Source**: 2026-03-16-freebsd-first-oci-container-jail.md
**Words**: ~2200 | **Code blocks**: 15+ | **Tone**: technical, practical, hands-on
**Original research**: Yes (hands-on setup and testing, all commands verified on FreeBSD 15.0)

## Hacker News

**Title**: Your First OCI Container on FreeBSD Is a Jail (And That's the Point)

**Submission**: Link post.

**First comment**: "Post 2 in the series. The money shot: run `podman run -d` then run `jls`. Same process, both sides. Podman container IS a FreeBSD jail. ZFS for storage (each image layer is a dataset), pf for NAT, VNET for per-container network stacks. No Docker daemon, no containerd. Nginx serving pages from inside a jail-based container."

**Prepare for**:
- "Cool but what about rootless?" - Known gap, documented by Foundation. Not a blocker for a POC.
- "Just use Docker on Linux" - Missing the point. Native orchestration on native primitives.
- "ZFS for container storage sounds interesting" - Yes. Each layer = ZFS dataset. COW, instant clones, checksums.

## Reddit

### r/freebsd

**Text post:**

Got Podman 5.7.1 and ocijail 0.4.0 running on FreeBSD 15.0. Wanted to share the setup and a few things that weren't obvious.

The installation is one command: `pkg install ocijail podman buildah`. 34 packages with deps. But before your first container runs, you need 4 config steps that the pkg install messages tell you about (read them carefully):

1. ZFS dataset for container storage: `zfs create -o mountpoint=/var/db/containers zroot/containers`. Podman on FreeBSD defaults to ZFS as the storage driver. Each image layer becomes a separate ZFS dataset. Instant clones, COW, checksumming.

2. fdescfs mount for conmon (container monitor): `mount -t fdescfs fdesc /dev/fd`

3. pf firewall for container NAT. Copy the sample config, change the interface name from `ix0` to your actual interface, enable pf. When a container starts, its IP gets added to a pf table automatically.

4. IP forwarding (usually already on with cloud images).

After that: `sudo podman run --rm quay.io/dougrabson/hello` and you get the Podman ASCII art. The container pulled from the registry, ran inside a jail, and got cleaned up.

The interesting part: run a persistent container and check both sides.

```
$ sudo podman run -d --name test freebsd/freebsd-runtime:15.0 sleep 300
$ sudo jls
   JID  IP Address  Hostname      Path
     5              498077d3948c  /var/db/containers/storage/zfs/graph/...
```

The Podman container IS a FreeBSD jail. Same process, visible from both `podman ps` and `jls`. The path points to a ZFS dataset. Each container gets its own VNET network stack with an epair interface.

I also ran Nginx inside a container (using the `notoolchain` image, the `runtime` one is too minimal for pkg). Installed nginx via pkg inside the container, it serves pages at its container IP. pf handles the NAT.

Three gotchas:
- Image tags are `15.0`, NOT `15.0-RELEASE`. You'll get "manifest unknown" if you use the wrong one.
- The `runtime` image has no pkg, no DNS tools, no getent. DNS lookups fail silently. Use `notoolchain` for real testing.
- Both Podman and Buildah are marked "experimental" on FreeBSD. Honest labeling.

Anyone else running Podman on FreeBSD? Curious about edge cases you've hit.

### r/selfhosted

**Text post:**

If you self-host on FreeBSD (or want to try): OCI containers work natively now, and the stack is simpler than Docker.

The setup: Podman as the CLI (same commands as Docker), ocijail as the runtime (creates FreeBSD jails instead of Linux namespaces), ZFS for storage (each container layer is a ZFS dataset), pf for networking.

No daemon process. No containerd. No shim. You run `podman run`, it creates a jail, runs your process, done.

I ran Nginx inside a FreeBSD container today. Pulled the official FreeBSD OCI image from Docker Hub, installed nginx via pkg inside the container, and it serves pages. ZFS means you can snapshot the container state and roll back. pf handles NAT automatically.

The catch: everything runs as root (no rootless yet on FreeBSD), and both Podman and Buildah are marked "experimental". But for self-hosting where you control the host, root containers are fine.

Total setup: one `pkg install`, 4 config steps, 15 minutes.

### r/devops

**Text post:**

Data point for anyone tracking FreeBSD in the container space: Podman 5.7.1 + ocijail 0.4.0 on FreeBSD 15.0. It works.

The architecture:

```
Podman CLI -> ocijail (OCI runtime) -> jail(2) syscall
  Storage: ZFS datasets (one per image layer)
  Network: VNET + epair + pf NAT
  Monitor: conmon
```

No daemon. No containerd. Podman talks OCI, ocijail translates to jail operations. ZFS handles storage (COW, instant clones, checksums for free). pf handles container NAT via a `<cni-nat>` table that gets populated automatically.

Official FreeBSD OCI images on Docker Hub: static (5 MB), dynamic (16 MB), runtime (34 MB), notoolchain (280 MB), toolchain (800 MB). Tags are `15.0` not `15.0-RELEASE` (the error message when you get this wrong is useless).

I got Nginx serving from inside a jail-based container. The container shows up in `jls` with a JID, ZFS-backed rootfs, and VNET interface. Everything native.

Still experimental (the FreeBSD team says so explicitly), no rootless, and the CNI ecosystem is basically pf + some shell scripts. But the primitives work.

## LinkedIn

**Post** (link in first comment):

Got my first OCI container running natively on FreeBSD 15.0 today. Not through a Linux VM. Not through emulation. Native.

`podman run` pulls from Docker Hub. `jls` shows a FreeBSD jail. Same process, seen from two angles. That's the whole design: OCI container management using FreeBSD's native jail isolation.

The stack: Podman 5.7.1 talks OCI. ocijail 0.4.0 translates that into jail(2) system calls. ZFS provides the storage backend: each image layer is a ZFS dataset with copy-on-write, instant clones, and checksumming. pf handles NAT. VNET gives each container its own network stack.

No Docker daemon. No containerd. No shim processes. Just Podman, ocijail, and the FreeBSD kernel.

I ran Nginx inside a jail-based container, serving pages, with full internet access. The whole setup: one `pkg install`, 4 config steps, and about 15 minutes.

Both Podman and Buildah are marked "experimental" on FreeBSD. I respect the honesty. The pieces work. Now we need to see how far they go.

#FreeBSD #Containers #OCI #Podman #ZFS #CloudNative #DevOps

**First comment**: "Full walkthrough with every command and 3 gotchas: [link]"

**Notes**: The ZFS storage angle is the most shareable technical detail. Post during European morning (8-10 CET).

## Contextual Notes

- Post 2 in the 6-part series (post 0: landscape, post 1.5: VM setup, THIS: first container)
- The "container = jail" proof (`podman ps` + `jls`) is the key visual
- All commands verified on real FreeBSD 15.0-RELEASE
- Different angles per platform: r/freebsd gets the setup details, r/devops gets the architecture, r/selfhosted gets the simplicity pitch
