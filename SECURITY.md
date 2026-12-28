# Security Policy

## Scope

This repository (`master7dok/NetEng-Academy`) contains **only** public portfolio documentation, conceptual architecture notes, sanitized screenshots, and a standalone static demonstration application (`demo/`) built with synthetic educational data.

This repository does **not** contain:

- Private backend source code or authentication services.
- Production deployment configurations, hostnames, IP addresses, or credentials.
- Real user accounts, databases, or personal learning progress.
- External analytics, tracking scripts, or third-party runtime dependencies.

## Design Guarantees in `demo/`

- Zero network requests (`fetch`, `XMLHttpRequest`, external fonts, CDNs, or telemetry).
- Safe DOM rendering (`textContent` and explicit element creation — no unsafe HTML injection sinks for user input).
- Isolated browser storage under a single demo-only key (`neteng_public_demo_v1`) with an explicit user-confirmed reset control.
- Zero authentication or credential collection forms.

## Reporting a Security or Privacy Issue

If you identify a security issue in the public demonstration code, an accidental disclosure of sensitive data, or a trademark/copyright concern, please open a private report via GitHub Security Advisories on this repository rather than posting sensitive details publicly.

Include:

- A concise description of the issue.
- The affected file path or section.
- Minimal reproduction steps (no exploit payloads against third-party systems).

Please allow reasonable time for review and remediation before public disclosure.
