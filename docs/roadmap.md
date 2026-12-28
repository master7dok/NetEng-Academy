# Roadmap

Capabilities are categorized honestly by current status across the **private full platform** and this **public showcase**.

## Completed (Private Platform — Verified Locally)

- Multi-vendor curriculum covering **12 domains** and **1,789 topics** (`EN / UK / PL` localization overlays with canonical English CLI).
- **11 interactive engineering workbenches** (Cisco Campus/STP, Routing, ISE/NAC, Catalyst Center, Wireless/RF, SD-Access, SD-WAN, Nexus/NX-OS, VXLAN/EVPN, Multi-Site/DCI, Cisco ACI).
- **423-scenario** 4-stage Troubleshooting-First Simulator.
- **Lab Center** static registry (`205` entries, `182` lab directories, offline Python `unittest` suites).
- Responsive Experience 2.0 desktop/tablet/mobile UI, Dark/Light/System themes, accessible reader controls, and Focus Mode.
- Progress Engine V2 with legacy migration, dual JSON backup/export, preview-before-import, transactional rollback, and tombstones.
- Zero-dependency offline technical search engine and allowlisted deferred module loader.
- Native authentication backend (FastAPI + SQLite WAL + Argon2id + opaque sessions + CSRF/Origin defense), standalone sign-in UI, account/session management modal, and deployment/verification templates (**locally verified; not yet deployed**).

## Completed (Public Showcase — This Repository)

- Independent public portfolio repository with zero private Git history.
- Architecture, learning methodology, troubleshooting methodology, engineering decisions, privacy policy, and roadmap documentation.
- Standalone static interactive demo (`demo/`) with synthetic RFC data, LPM & BGP best-path exercise, 4-stage OSPF MTU incident simulator, 6-question assessment, and demo-only resettable browser storage.
- Fresh screenshots captured strictly from the sanitized public demo across desktop, mobile, Dark, and Light themes.

## Planned (Not Yet Implemented)

- **Controlled private hosting rollout *(Planned)*:** Staging and live Linux verification of reverse-proxy rules, systemd hardening, HTTPS tunnel routing, Cache Bypass rules, backup timers, and physical mobile device testing.
- **Cross-device progress synchronization *(Planned)*:** Authenticated optimistic-concurrency merge API (`base_revision` + tombstones), offline mutation queue, conflict review UI, and per-user shared-browser storage isolation (`ownerUserId`).
- **Progressive Web App (PWA) & offline caching *(Planned)*:** Evaluated only after private authentication and cache-isolation rules are verified in production.
- **Optional isolated lab orchestration *(Planned — architecture only)*:** Controlled integration with isolated container/virtualization environments using least-privilege credentials, strict egress isolation, golden snapshots, and TTL auto-teardown. Physical RF, PoE thermal, optical DOM, and hardware ASIC topics will always remain flagged as hardware-dependent.
- **Public demo enhancements *(Planned)*:** Additional synthetic cross-vendor exercises (e.g., IPv6 Neighbor Discovery / SLAAC walk, EVPN Type-2/Type-5 packet trace) and optional interactive localization toggle in the demo.
