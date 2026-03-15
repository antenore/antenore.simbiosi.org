# FreeBSD Container & Orchestration Ecosystem - Research Notes

**Research date:** 2026-03-15
**Purpose:** Facts and URLs for blog post on FreeBSD container/cloud readiness

---

## 1. ocijail - OCI Runtime for FreeBSD Jails

**Repository:** https://github.com/dfr/ocijail
**Author:** Doug Rabson (dfr@FreeBSD.org)
**Language:** C++ (71.5%), Python (25.2%), Starlark (2.1%)
**License:** BSD-2-Clause
**GitHub Stars:** 96 | **Forks:** 9
**Latest Release:** v0.4.0 (June 5, 2024)
**Last repo update:** September 2, 2025 (per GitHub)
**FreeBSD Port:** sysutils/ocijail, version 0.4.0_1 (updated December 5, 2024)

**What it does:** An experimental OCI-compatible runtime that uses FreeBSD jails as the isolation mechanism. Designed to work with Podman and Buildah. Podman uses ocijail under the hood on FreeBSD (equivalent to crun on Linux).

**Release history:**
- v0.1 (June 2023) - Initial release, FreeBSD 13.2+ file mounting, CRI-O support, Podman restart fixes
- v0.1.1 (July 2023) - Better error reporting
- v0.2.0 (August 2023) - Read-only roots, VNET inheritance, delete compat with crun/runc
- v0.3.0 (October/November 2023) - Mount labeling, list command, relative entrypoint paths
- v0.4.0 (June 2024) - Updated dependencies, allows OCI version 1.2.x

**Required by:** Buildah and Podman ports on FreeBSD.

**Predecessor:** runj by Samuel Karp (https://github.com/samuelkarp/runj) - the first OCI runtime for FreeBSD, released 2021. ocijail superseded it as the actively developed runtime.

---

## 2. FreeBSD OCI Working Group (wg-freebsd-runtime)

**Repository:** https://github.com/opencontainers/wg-freebsd-runtime
**Stars:** 39 | **Forks:** 5
**Commits:** 18 on main branch
**Last commit:** January 18, 2024 (in the repo itself)
**Meetings:** Bi-weekly Mondays at 11:30 Eastern (started July 15, 2024)

**Participants:**
- Doug Rabson (@dfr) - FreeBSD developer, ocijail author
- Samuel Karp (@samuelkarp) - runj author
- Ed Maste (@emaste) - FreeBSD Foundation
- Dave Cottlehuber (@dch) - FreeBSD OCI images lead

**Purpose:** Define changes to existing OCI specifications and new specifications needed to support the OCI runtime on FreeBSD. Operates under the OCI Technical Oversight Board (TOB).

**Proposal PR:** https://github.com/opencontainers/tob/pull/133

**Key deliverable achieved:** FreeBSD added as officially supported platform in OCI Runtime Specification v1.3.0, released **November 4, 2025**.

**Requirements document:** https://github.com/opencontainers/wg-freebsd-runtime/blob/main/docs/REQUIREMENTS.md

---

## 3. OCI Runtime Specification v1.3 - FreeBSD Support

**Release:** November 4, 2025
**URL:** https://opencontainers.org/posts/blog/2025-11-04-oci-runtime-spec-v1-3/
**GitHub release:** https://github.com/opencontainers/runtime-spec/releases/tag/v1.3.0
**Phoronix coverage:** https://www.phoronix.com/news/Open-Container-OCI-1.3-FreeBSD
**LWN coverage:** https://lwn.net/Articles/1045125/

**What changed:** The `freebsd` object was added to implement containers using FreeBSD jails. 24 PRs merged since v1.2.1. Also added: `vm.hwConfig` for VM-based runtimes, Intel RDT monitoring.

**FreeBSD Foundation called it** "a watershed moment for FreeBSD" - https://freebsdfoundation.org/blog/freebsd-officially-supported-in-oci-runtime-specification-v1-3/

**Vote:** +9, -0 (unanimous)
**Key contributor:** Doug Rabson (dfr), among 14 contributors to the release.

---

## 4. Kubernetes on FreeBSD (Doug Rabson's Demo)

**Mastodon post (Aug 23, 2023):** https://mastodon.world/@dfr/110938553831383781
- "FreeBSD native k8s node. This is running on cri-o with a FreeBSD control plane."
- `kubectl describe node freebsd0` showing architecture: amd64, OS: freebsd
- 31 likes, 12 shares

**2024 FreeBSD Developer Summit session:**
- https://freebsdfoundation.org/blog/2024-freebsd-developer-summit-oci-containers-on-freebsd/
- Doug Rabson led session on OCI containers
- Working on porting kubeadm and kube-proxy to FreeBSD
- Working on upstreaming CRI work
- Identified networking as the biggest gap

**Current status:** Proof of concept. Single-node demo working with CRI-O. NOT production-ready. Key blockers:
- Networking (CNI plugin support incomplete)
- Not upstreamed into official Kubernetes
- No official FreeBSD support in Kubernetes project

**f3s project (community effort):**
- https://foo.zone/gemfeed/2024-11-17-f3s-kubernetes-with-freebsd-part-1.html
- Paul Buetow's home lab: k3s on FreeBSD via bhyve VMs running Rocky Linux
- Actually runs Linux VMs on FreeBSD host, not native FreeBSD K8s
- Still under development as of late 2024

---

## 5. Pot and Potluck

**Pot repository:** https://github.com/bsdpot/pot (NOTE: marked as "NO LONGER ACTIVELY MAINTAINED" on GitHub)
**Migrated to:** https://codeberg.org/bsdpot/pot
**Potluck:** https://codeberg.org/bsdpot/potluck (GitHub mirror: https://github.com/bsdpot/potluck)
**Stars (GitHub):** 369 | **Forks:** 33
**Latest release:** 0.16.1 (March 23, 2025)
**Commits:** 795 on master
**Language:** Shell (99.2%)
**License:** BSD-3-Clause
**FreeBSD port:** sysutils/pot

**What it is:** A jail management framework based on jails, ZFS, pf, and rctl. Aims to be a FreeBSD-native alternative to Docker.

**Key features:**
- ZFS dataset integration for storage
- pf for network filtering
- rctl for resource limits
- cpuset for CPU pinning
- Snapshot and rollback
- Multiple networking modes (inherit, alias, bridge-based)

**Potluck:** Repository of pre-built "pot flavours" (like Docker images). ~50 containers available. Published at potluck.honeyguide.net. Built with Jenkins.

**Orchestration:** Integrates with **HashiCorp Nomad** via a custom driver plugin. This is the key differentiator - pot + Nomad = FreeBSD-native container orchestration.

**Reference talks:**
- "Orchestrating jails with Nomad and Pot" - FOSDEM 2020: https://papers.freebsd.org/2020/fosdem/pizzamig-orchestrating_jails_with_nomad_and_pot/
- Klara Systems article: https://klarasystems.com/articles/cluster-provisioning-with-nomad-and-pot-on-freebsd/

---

## 6. Bastille (BastilleBSD)

**Repository:** https://github.com/BastilleBSD/bastille
**Website:** https://bastillebsd.org/
**Stars:** 1,000 | **Forks:** 162
**Latest release:** 1.4.0.260219 (February 20, 2026)
**Language:** Shell (85.3%), Roff (14.5%)
**FreeBSD port:** sysutils/bastille

**What it is:** An open-source system for automating deployment and management of containerized applications on FreeBSD using jails. Zero dependencies (pure Bourne Shell).

**Container types:**
- Thin containers (default) - share read-only base system
- Thick containers (-T) - self-contained, independent
- Empty containers (-E) - custom jail builds
- Linux jails (-L) - experimental

**Key features:**
- VNET mode with per-jail virtual network stacks
- Alias mode for simpler IP-on-host setups
- Dynamic epair interface management (since v1.0.20250714)
- e0a_jailname/e0b_jailname naming for default epairs
- ZFS integration
- Bastillefile templates (similar to Dockerfile)
- Ubuntu Noble jail support (recent addition)
- Tag-based jail targeting

**Compared to pot:** More actively maintained on GitHub, larger community (1000 vs 369 stars), more Docker-like workflow with Bastillefiles.

---

## 7. FreeBSD Foundation - Funded Container/Cloud Projects

**Projects page:** https://freebsdfoundation.org/our-work/projects/

**In progress (container/cloud relevant):**
- **OCI Container Support** - Doug Rabson. Implementation of OCI containers on Jails/Bhyve with Podman/Buildah support
- **Improve libvirt support for bhyve** - Hypervisor management
- **GUI for managing bhyve hypervisor** - Virtualization
- **FreeBSD as a Tier I cloud-init Platform** - Cloud deployment
- **OpenStack on FreeBSD** - Cloud infrastructure

**Completed (relevant):**
- FreeBSD on Azure and Hyper-V
- VPP on FreeBSD (high-performance networking)
- WireGuard integration
- if_bridge performance improvement
- Multipath TCP

**2025 Software Development:** 62% of Foundation budget goes to software development
- https://freebsdfoundation.org/blog/2025-software-development-and-infrastructure-support/

**SBOM Project (Sovereign Tech Agency):**
- https://freebsdfoundation.org/blog/software-bill-of-materials-sbom-for-freebsd-project/
- Commissioned by Sovereign Tech Agency, April-December 2025
- Part of 5 strategic initiatives: Zero Trust builds, SBOM adoption, CI/CD automation, Ports/Packages security, tech debt reduction
- Follow-on project commissioned for early 2026

---

## 8. containerd on FreeBSD

**Status:** Ported but incomplete.

**FreeBSD port:** sysutils/containerd, version 1.7.22 (2024)
**Related ports:** sysutils/runj (0.1.0), sysutils/nerdctl (1.7.7)

**What works:** Basic container execution via runj runtime.
**What doesn't:** Comprehensive networking support is lacking. This was identified as the critical gap at the 2024 Developer Summit.

**Wiki page:** https://wiki.freebsd.org/Containers

**Key quote from Dev Summit:** "containerd had been ported to FreeBSD but lacked comprehensive networking support, which is crucial for many real-world workloads"

---

## 9. CRI-O on FreeBSD

**Status:** Doug Rabson has a working fork/port for his K8s demo (per his Aug 2023 Mastodon post showing CRI-O with FreeBSD K8s node). However:
- NOT in FreeBSD ports
- NOT mentioned on FreeBSD Containers wiki
- NOT upstreamed
- No public repository found for FreeBSD CRI-O port

**The wiki page lists:** Podman, Buildah, containerd, nerdctl, runj, and ocijail. CRI-O and skopeo are **not listed**.

---

## 10. FreeBSD Jails vs Linux Containers - Technical Differences

### Isolation Mechanism
| Feature | Linux Containers | FreeBSD Jails |
|---------|-----------------|---------------|
| **Core tech** | Namespaces + cgroups | jail(2) system call |
| **Isolation model** | Additive (start with nothing, add namespaces) | Subtractive (start with full system, restrict) |
| **History** | Namespaces from 2002, cgroups from 2008 | Jails since FreeBSD 4.0 (2000) |
| **Resource limits** | cgroups v1/v2 | rctl(8) + cpuset |
| **Network isolation** | Network namespaces | VNET (virtual network stack) |
| **Filesystem** | OverlayFS, devicemapper | nullfs mounts, ZFS clones |
| **Security** | Needs SELinux/AppArmor for full isolation | Built-in secure isolation |
| **Namespace types** | mount, PID, network, hostname, user, IPC, cgroup | Single jail boundary (all-or-nothing, but configurable) |

### Key philosophical difference
- Linux containers: designed for **shipping applications** (build, package, distribute immutable images)
- FreeBSD jails: designed for **system administration** (isolated server instances, snowflake systems)
- The OCI work is bridging this gap by bringing the shipping/image ecosystem to jails

### Sources
- Jessie Frazelle blog: https://blog.jessfraz.com/post/containers-zones-jails-vms/
- HN discussion: https://news.ycombinator.com/item?id=13982620
- vermaden analysis (April 2025): https://vermaden.wordpress.com/2025/04/08/are-freebsd-jails-containers/
- FreeBSD Handbook Ch.17: https://docs.freebsd.org/en/books/handbook/jails/

---

## 11. "FreeBSD is NOT Ready" Narrative - Specific Examples

### The Register (Dec 5, 2024)
- https://www.theregister.com/2024/12/05/freebsd_142/
- "For now, the OCI support is all about running FreeBSD containers on top of FreeBSD itself"
- "do still have to run it as root - even though rootless operation is one of Podman's selling points on Linux"
- Cannot "take a Linux container and run it directly on FreeBSD" without Linuxulator

### f3s blog (Nov 2024)
- https://foo.zone/gemfeed/2024-11-17-f3s-kubernetes-with-freebsd-part-1.html
- Author resorted to running Linux VMs on FreeBSD host for K8s, acknowledging native FreeBSD K8s is not viable yet

### FreeBSD Forums thread on Docker Compose (2025)
- https://forums.freebsd.org/threads/linux-docker-docker-compose-in-2025.99100/
- Community members asking about Docker on FreeBSD, indicating the gap is felt

### Podman Testing Findings (Oct 2024)
- https://freebsdfoundation.org/blog/advancing-cloud-native-containers-on-freebsd-podman-testing-highlights/
- Testing ran Sept 2 - Oct 11, 2024
- **Worked:** Container runtime with ocijail, ZFS storage, Docker-style networking with CNI, cross-platform OCI image compatibility, Buildah integration
- **Problems found:** Networking stability, rootless containers, orchestration tool integration
- **Target:** Production-ready release by mid-2025

### "Shipping" gap
- Jails don't have a native answer to shipping/distributing applications
- This is the fundamental gap that OCI work addresses
- Source: multiple forum/lobste.rs discussions

### vermaden's analysis (April 2025)
- https://vermaden.wordpress.com/2025/04/08/are-freebsd-jails-containers/
- Argues the real distinction is between "containers" (isolation technology, which jails ARE) and "OCI Containers" (specific implementation standard with tooling)
- Conflating these terms creates confusion about FreeBSD's actual capabilities

---

## 12. EU Cyber Resilience Act (CRA) and FreeBSD

### CRA Timeline
- **Entered into force:** December 10/11, 2024
- **Reporting obligations:** September 11, 2026
- **Full requirements (SBOM, conformity, CE marking):** December 11, 2027
- **Penalties:** Up to 15M EUR or 2.5% global turnover

### FreeBSD Foundation CRA Readiness Project
- **Published:** February 25, 2026
- **URL:** https://freebsdfoundation.org/blog/getting-ready-for-the-cyber-resilience-act/
- **Author:** Florine Kamdem

**Six workstreams for 2026:**
1. Security & vulnerability handling (12-month effort with Core, Security, Ports Security teams)
2. SBOM toolchain (prevent inaccurate manufacturer-generated SBOMs)
3. Public documentation (manufacturer and contributor guidance)
4. Community legislative engagement (CEN, CENELEC, ETSI)
5. Public repository on GitHub for decisions/outputs
6. Communications

### Open Source Steward Status
- FreeBSD Foundation "likely falls under" the open-source steward classification
- Stewards have **limited obligations**: cybersecurity policy, notify authorities of exploited vulns, promote vulnerability sharing
- Stewards **cannot be fined**
- Individual contributors remain exempt even if paid

### Container/Cloud Relevance to CRA
- SBOM requirements directly impact containerized deployments
- Manufacturers embedding FreeBSD components must document all dependencies
- Container readiness = commercial viability = CRA compliance chain
- Projects that aren't CRA-ready risk being **replaced by more compliant alternatives**

### CRA + Containers intersection article
- https://www.activestate.com/blog/eu-cyber-resilience-act-and-secure-open-source-and-containers/
- Secure container strategies for CRA compliance

### SBOM Project (connected)
- Sovereign Tech Agency commissioned, April-December 2025
- Goal: automated SBOM generation as release artifacts
- Follow-on project for early 2026 to build full robust SBOM solution

---

## 13. Conference Talks (2024-2026)

### 2024 FreeBSD Developer Summit (June 2024, Ottawa)
- Doug Rabson: OCI containers session
- https://freebsdfoundation.org/blog/2024-freebsd-developer-summit-oci-containers-on-freebsd/

### EuroBSDCon 2024 (September 19-22, Dublin)
- **Dave Cottlehuber:** "DIY Jails Tutorial - Old Skool & Open Container (OCI)" - 6-hour hands-on tutorial
  - https://events.eurobsdcon.org/2024/speaker/ZMC8XL/
  - Covered traditional jails AND modern OCI/Podman approach
- Dave Cottlehuber also gave talk: "Building an open native FreeBSD CI system from scratch"

### Container Plumbing Day (Open Source Summit Seattle, 2024)
- Doug Rabson presented on ocijail/OCI containers
- Referenced on FreeBSD Foundation OCI project page

### FreeBSD Foundation blog posts as "talks"
- "An introduction to OCI Containers on FreeBSD" (October 2025) - FreeBSD Foundation
  - https://freebsdfoundation.org/blog/oci-containers-on-freebsd/
- Dave Cottlehuber's working notes (December 4, 2024):
  - https://people.freebsd.org/~dch/posts/2024-12-04-freebsd-containers/

### Upcoming conferences
- **BSDCan 2026:** June 17-20, University of Ottawa
- **EuroBSDCon 2026:** September 9-13, VUB Brussels, Belgium
- **AsiaBSDCon 2026:** March 19-22, NTNU Taipei, Taiwan

---

## 14. Podman on FreeBSD - Current State

**Port:** sysutils/podman-suite
**Status:** "Suitable for evaluation and non-critical production"
**Storage:** ZFS preferred, vfs also supported
**Can run:** FreeBSD containers natively; Linux container images with Linuxulator enabled

**Official FreeBSD OCI images (since 14.2-RELEASE):**
- **Static:** ~5.45 MB (bare minimum, statically compiled binaries only)
- **Dynamic:** ~15.9 MB (adds shared libraries and libc)
- **Minimal:** ~35.1 MB (includes shell and package manager)
- Available on Docker Hub and GitHub Container Registry
- Architectures: amd64 and arm64
- Download: https://download.freebsd.org/releases/OCI-IMAGES/14.2-RELEASE/

**Current limitations:**
- Everything must run as root (rootless not yet working)
- Networking requires manual pf configuration
- Not all Linux container features translate to FreeBSD

---

## 15. Key People

| Person | Role | Affiliation |
|--------|------|-------------|
| **Doug Rabson** (@dfr) | ocijail author, OCI WG lead, K8s porting | FreeBSD committer |
| **Samuel Karp** (@samuelkarp) | runj author, OCI WG member | (formerly AWS) |
| **Ed Maste** (@emaste) | OCI WG member | FreeBSD Foundation |
| **Dave Cottlehuber** (@dch) | FreeBSD OCI images lead, EuroBSDCon speaker | FreeBSD committer |
| **Luca Pizzamiglio** | Pot creator, Nomad integration | bsdpot project |
| **Christer Edwards** | Bastille creator | BastilleBSD project |

---

## 16. Timeline Summary

| Date | Milestone |
|------|-----------|
| 2000 | FreeBSD 4.0 introduces jails |
| 2021 | runj - first OCI runtime for FreeBSD (Samuel Karp) |
| 2022 | FreeBSD support added to Buildah and Podman |
| June 2023 | ocijail v0.1 released |
| Aug 2023 | Doug Rabson demos FreeBSD native K8s node with CRI-O |
| 2023-2024 | OCI Working Group active, bi-weekly meetings |
| June 2024 | ocijail v0.4.0 released |
| Sept-Oct 2024 | Podman testing program on FreeBSD |
| Sept 2024 | EuroBSDCon: Dave Cottlehuber's OCI jails tutorial |
| Dec 2024 | FreeBSD 14.2-RELEASE with official OCI container images |
| Dec 2024 | EU CRA enters into force |
| Nov 4, 2025 | **OCI Runtime Spec v1.3 officially adds FreeBSD** |
| Feb 2026 | FreeBSD Foundation launches CRA Readiness project |
| Sept 2026 | CRA reporting obligations take effect |
| Dec 2027 | Full CRA requirements (SBOM, conformity) enforceable |

---

## What I Could NOT Verify

1. **ocijail commits in 2025-2026** - GitHub showed last update Sept 2, 2025, but I couldn't get exact commit counts or recent activity details
2. **CRI-O FreeBSD port** - Rabson clearly has a working version (per his K8s demo) but no public port or upstream PR was found
3. **Podman "production-ready by mid-2025"** target - Could not find confirmation this was hit
4. **Specific funding amounts** for Foundation container projects - Not publicly disclosed
5. **BSDCan 2025 container talks** - Could not find specific talk schedule/abstracts
6. **AsiaBSDCon 2024/2025 container content** - No specific container talks found in search results
