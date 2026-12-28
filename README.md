# NetEng Academy — Multi-Vendor Network Engineering Platform

**Live Interactive Demo:** [https://master7dok.github.io/NetEng-Academy/](https://master7dok.github.io/NetEng-Academy/) *(limited public selection using synthetic data — GitHub Pages, zero external dependencies)*

An independent personal engineering project by **Mykhailo Babiuk** exploring multi-vendor network architecture, structured troubleshooting workflows, interactive protocol simulations, and zero-dependency web tooling.

> **Portfolio Separation Notice:** This public repository showcases the architecture, methodology, engineering decisions, sanitized screenshots, and a **limited static interactive demonstration (`demo/`)** using synthetic RFC data only. The full private learning platform (1,789 topics, backend source, personal progress, and operational configs) is maintained separately in a private repository and is **not** published here.

---

## Why I Built It

Senior network engineering spans far more than memorizing CLI commands for a single vendor. Day-to-day architecture and escalation work requires translating control-plane and data-plane behavior across routing protocols, campus access, wireless RF, firewalls, data center fabrics, automation, and Kubernetes networking — while staying disciplined under incident pressure.

Existing study notes tend to fail in one of three ways:

1. **Fragmented vendor silos** — separate notes without cross-vendor RFC grounding.
2. **Passive reading** — command lists divorced from failure modes, rollback safety, and evidence-based diagnostics.
3. **Heavy tooling** — platforms that depend on cloud accounts, external CDNs, or fragile builds just to study offline.

I designed and built **NetEng Academy** to solve those problems for my own continuous learning: an offline-first, fast, multi-vendor engineering workspace paired with interactive troubleshooting scenarios, browser-based simulators, and executable Python verification labs.

## What I Personally Developed

- **Architecture & UX:** Zero-build HTML/CSS/JS workspace with responsive desktop, tablet, and mobile navigation, Dark/Light/System themes, accessible reader settings, and Focus Mode.
- **Performance & Search:** Manifest-driven allowlisted lazy loader and a deterministic offline inverted search index (`134,303` tokens across `EN / UK / PL`).
- **Interactive Learning Tools:** 11 client-side engineering workbenches and a 423-scenario 4-stage troubleshooting simulator framework (private platform).
- **Curriculum & Localization Architecture:** Structured overlay system preserving canonical English CLI syntax across English, Ukrainian, and Polish explanations.
- **Client Persistence & Recovery:** Schema-versioned `localStorage` engine with legacy migration, dual JSON export formats, preview-before-import, tombstones, and transactional rollback.
- **Private Self-Hosting Auth Foundation:** Loopback-only FastAPI + SQLite WAL + Argon2id authentication service, reverse-proxy `auth_request` templates, strict CSP sign-in UI, and verification scripts *(implemented privately and tested locally; not yet deployed to production)*.
- **Public Portfolio Demo:** The standalone synthetic demo inside [`demo/`](demo/) in this repository.

---

## Quick Preview: Public Demo Screenshots

All screenshots below are captured directly from the **sanitized static public demo** in `demo/` using synthetic RFC documentation data.

| Desktop Overview (Dark) | Desktop Overview (Light) |
| --- | --- |
| ![NetEng Academy public demo desktop dashboard in dark mode](assets/screenshots/desktop-dashboard-dark.png) | ![NetEng Academy public demo desktop dashboard in light mode](assets/screenshots/desktop-dashboard-light.png) |

| Interactive BGP Best-Path Lab (Dark) | Troubleshooting Simulator INC-DEMO-01 (Dark) |
| --- | --- |
| ![Interactive BGP best-path tie-breaker lab in dark mode](assets/screenshots/desktop-lab-bgp-dark.png) | ![Four-stage OSPF EXSTART troubleshooting simulator in dark mode](assets/screenshots/desktop-tshoot-dark.png) |

| Knowledge Assessment (Light) | Mobile Experience — 390 px (Dark) |
| --- | --- |
| ![Graded six-question knowledge assessment in light mode](assets/screenshots/desktop-quiz-light.png) | ![Mobile dashboard view at 390px width in dark mode](assets/screenshots/mobile-dashboard-dark.png) |

---

## Verified Scope: Private Platform vs. Public Demo vs. Planned

All metrics below are verified against the private platform source inventory.

| Capability | Private Full Platform (Not Published) | Public Demo (`demo/`) | Evidence / Status |
| --- | --- | --- | --- |
| **Domains & Topics** | 12 domains, 159 categories, 339 subcategories, **1,789 deep-dive topics** | **4** curated synthetic topics | Verified locally |
| **CLI / Fixture Blocks** | 3,637 blocks (canonical English) | 4 synthetic examples | Simulated evidence |
| **Q&A & Assessments** | 5,853 topic Q&As, 100 role-deck prompts, 137+ timed interview panels | **6-question** scored quiz | Verified locally |
| **Workbenches & Exercises** | **11** interactive workbenches | **1** dual-mode lab (LPM + BGP) | Client-side logic |
| **Troubleshooting Simulator** | **423** 4-stage scenarios (EN / UK / PL) | **1** scenario (`INC-DEMO-01`) | Simulated evidence |
| **Projects & Reviews** | 84 architecture assignments, 40 migration projects, 6 config reviews | — | Design exercises |
| **Lab Center & Tests** | 205 Lab Center entries, 182 lab directories (738 files), Python `unittest` suites | — | Offline Python logic tests |
| **Localization** | EN / UK / PL (`156` overlay files; `0` topic gaps) | English | Verified locally |
| **Private Authentication** | FastAPI + SQLite WAL + Argon2id + Nginx `auth_request` templates | **None** (no login form) | Locally tested; **not deployed** |
| **Cross-Device Sync** | — | — | **Planned** (not implemented) |
| **Live Vendor Hardware Tests** | `Device tested: 0` (ASIC/RF/optics marked `Hardware required`) | None | Honest classification |

### Multi-Vendor Domains Covered (Private Platform)

1. **Core & Cross-Vendor Engineering** — switching, OSPF/BGP/EVPN, optics, Wi-Fi, Zero Trust, observability, hybrid cloud
2. **Cisco Systems** — IOS-XE Catalyst, NX-OS Nexus vPC/EVPN, Multi-Site/DCI, ACI, SD-Access, SD-WAN, Catalyst Center, ISE, Wireless/RF
3. **HPE Aruba Networking** — AOS-CX VSX/VSF, AOS-8/10 wireless, Central, AirWave, ClearPass
4. **Palo Alto Networks** — PAN-OS packet flow, App-ID/User-ID, SSL decryption, NAT, IPsec, HA, Panorama/SCM
5. **Fortinet** — FortiOS SPU/NP7 concepts, inspection modes, SD-WAN/ADVPN, FGCP HA, FortiManager
6. **Juniper Networks** — Junos OS / Evolved, QFX/EX EVPN-VXLAN, MX routing, SRX security, Mist AI
7. **Arista Networks** — EOS Sysdb, MLAG/VARP, EVPN-VXLAN, CloudVision, AVD concepts
8. **Extreme Networks** — Dual-persona Switch Engine / Fabric Engine, SPB 802.1aq, ExtremeCloud IQ
9. **Cloud Networking** — AWS, Azure, and GCP hybrid routing architecture
10. **Application & Security Services** — load balancing, DDI, SSE/ZTNA, PKI, end-to-end traffic flows
11. **Network Automation** — model-driven interfaces, drift checks, reproducible Python testing
12. **Kubernetes, Cilium & Network SRE** — Linux CNI packet paths, Gateway API, eBPF/Hubble concepts, MTU & SRE

---

## Conceptual Architecture

![Conceptual separation between the public static portfolio demo and private NetEng Academy platform](assets/diagrams/architecture-overview.svg)

```mermaid
flowchart TB
    subgraph PUBLIC["Public Portfolio Demo (demo/)"]
        UI["Static HTML5 / CSS3 / Vanilla JS<br/>Strict CSP · Zero External Calls"]
        EX["LPM & BGP Lab · INC-DEMO-01 · Quiz"]
        LS["localStorage: neteng_public_demo_v1<br/>(Resettable)"]
        UI --> EX --> LS
    end

    subgraph PRIVATE["Private Full Platform (Conceptual Overview)"]
        SPA["Offline-First SPA Shell (file:// & HTTP)"]
        MAN["Allowlisted Lazy Loader + Asset Hashes"]
        IDX["Inverted Search Index (134,303 tokens)"]
        LAB["11 Workbenches · 423 Sims · 205 Lab Entries"]
        SPA --> MAN --> IDX
        MAN --> LAB
    end
```

See [docs/architecture.md](docs/architecture.md) for full details, performance measurements, and storage recovery design.

---

## Selected Engineering Challenges & Tradeoffs

- **Scaling an offline zero-build SPA without sacrificing boot time:** When the private curriculum reached 1,789 topics and full EN/UK/PL overlays, eager startup hit `70.07 MB` across `375` script requests. Introducing a strict allowlist-based deferred loader cut initial JS by **`-70.1%` (`20.95 MB`)**, `DOMContentLoaded` by **`-85.0%` (`1,946 ms → 292 ms`)**, `FCP` by **`-79.5%` (`332 ms → 68 ms`)**, and JS heap by **`-81.8%` (`160.48 MB → 29.13 MB`)** in local Chromium loopback benchmarks (see [docs/architecture.md](docs/architecture.md)).
- **Preventing async navigation races:** Lazy script loading meant rapid route changes could overwrite newer views. Resolved with monotonic navigation tokens (`navToken` / staleness guards) and retryable error states.
- **Preserving CLI integrity across 3 languages:** Translated prose can corrupt vendor commands. Enforcing immutable English CLI blocks across all `uk` and `pl` overlays kept syntax accurate across every domain.
- **Honest evidence labeling:** Treating simulated CLI outputs as real captures misleads learners. Every synthetic excerpt carries explicit simulated labels, preconditions, risk notes, and rollback steps.

More architectural decision records are documented in [docs/engineering-decisions.md](docs/engineering-decisions.md).

---

## Technology Stack

- **Public Demo (`demo/`):** Semantic HTML5, vanilla CSS3 (custom properties, responsive grid, `forced-colors` support, Dark/Light themes), vanilla ES6+ JavaScript, inline SVG diagrams, strict meta Content Security Policy (`connect-src 'none'`). Zero npm runtime dependencies, zero CDN fonts, zero analytics.
- **Private Full Platform:** Zero-build classic `<script defer>` SPA, manifest-driven loader, inverted client-side search index, Python 3.11+ `unittest` offline lab checks, optional loopback FastAPI + SQLite WAL + Argon2id authentication service (prepared locally, not yet deployed).

---

## Running the Public Demo Locally

**Live URL:** [https://master7dok.github.io/NetEng-Academy/](https://master7dok.github.io/NetEng-Academy/) *(deployed via GitHub Actions from `demo/` only; HTTPS enforced).*

No build step or package installation is required to run locally:

1. Clone this repository.
2. Open `demo/index.html` directly in a modern browser (`file://`), **or** serve the folder locally:
   ```bash
   python -m http.server 8000
   ```
   and visit `http://localhost:8000/demo/`.

Note: Progress inside the demo uses only `localStorage` key `neteng_public_demo_v1` in your own browser and can be cleared at any time with **Reset Demo**.

---

## Documentation Index

- [Architecture Overview](docs/architecture.md)
- [Learning Methodology](docs/learning-methodology.md)
- [Troubleshooting Methodology](docs/troubleshooting-methodology.md)
- [Engineering Decisions & Tradeoffs](docs/engineering-decisions.md)
- [Roadmap](docs/roadmap.md)
- [Privacy & Data Hygiene](docs/privacy.md)
- [Security Policy](SECURITY.md)
- [Contributing & Scope](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

---

## Author

**Mykhailo Babiuk** — Independent personal engineering project  
GitHub: [https://github.com/master7dok](https://github.com/master7dok)

---

## Rights, Educational Use & Trademark Notice

Copyright © 2026 Mykhailo Babiuk. All rights reserved regarding the original text, architecture, diagrams, screenshots, and custom demonstration code in this repository unless explicitly licensed otherwise in a future release.

You may view and run the public demonstration locally for personal educational evaluation and portfolio review. Redistribution, commercial reuse, or incorporation of this repository's materials into other products or training courses requires prior written permission from the author.

All vendor, product, protocol, and platform names mentioned (including Cisco, IOS-XE, NX-OS, Catalyst, ACI, HPE Aruba Networking, AOS-CX, Palo Alto Networks, PAN-OS, Fortinet, FortiOS, Juniper Networks, Junos, Arista Networks, EOS, Extreme Networks, Kubernetes, and Cilium) are trademarks of their respective owners. NetEng Academy is an independent personal project and is not affiliated with, sponsored by, or endorsed by any vendor or employer.
