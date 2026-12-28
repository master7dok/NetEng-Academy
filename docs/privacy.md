# Privacy & Data Hygiene

This document explains how privacy is protected across both the **public demonstration** and the **portfolio repository**.

## Public Demonstration (`demo/`)

- **Zero data collection:** The demo does not collect names, email addresses, credentials, IP addresses, or analytics.
- **Zero authentication forms:** No login, sign-up, or password inputs exist anywhere in `demo/`.
- **Zero external network calls:** All scripts, styles, icons, and diagrams are local static assets. No third-party fonts, CDNs, trackers, cookies, or API calls are used.
- **Local demo-only storage:** Progress inside `demo/` (completed sample topics, bookmarks, simulator status, assessment score, and selected color theme) is stored exclusively in your own browser's `localStorage` under the single key `neteng_public_demo_v1`.
- **Easy removal:** Use **Reset Demo Data** inside the demo dashboard (or clear site storage in your browser) to delete all stored demo state immediately.

## Repository Content Standards

This public repository was created with an independent Git history and an allowlist-based content review. It intentionally excludes:

- Private source repository history or references.
- Real hostnames, production domains, internal IP addresses, or virtualization/DNS/tunnel identifiers.
- Credentials, API tokens, certificates, private keys, or `.env` files.
- Personal OS usernames, private notes, databases, or real learning progress.
- Employer-specific topologies, incidents, inventories, configurations, or logos.
- Proprietary vendor courseware or third-party copyrighted lab images.

Synthetic examples use standard documentation ranges (RFC 5737 `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`; RFC 3849 `2001:db8::/32`; RFC 6996 private ASNs `64512–65534`; RFC 2606 example domains).

## Screenshots & Media

All screenshots under `assets/screenshots/` are generated directly from the sanitized public demo in this repository using isolated temporary browser profiles with unnecessary metadata stripped.

## Third-Party Trademarks

Product and technology names (such as Cisco, IOS-XE, NX-OS, Catalyst, ACI, Aruba, AOS-CX, Palo Alto Networks, PAN-OS, Fortinet, FortiOS, Juniper, Junos, Arista, EOS, Extreme Networks, Kubernetes, and Cilium) are trademarks of their respective owners and are referenced solely for educational identification. NetEng Academy is an independent personal project and is not affiliated with, sponsored by, or endorsed by any vendor or employer.
