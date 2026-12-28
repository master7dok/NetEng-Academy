# Architecture Overview

NetEng Academy is built around a simple engineering rule: **core study workflows must remain fast, readable, and deterministic with zero external runtime dependencies.**

This document describes the conceptual architecture of the **full private platform** alongside the intentionally smaller **public portfolio demo** in this repository.

## High-Level System Separation

```mermaid
flowchart LR
    subgraph PUBLIC["Public Portfolio Repository (This Repo)"]
        DOCS["Architecture & Engineering Docs"]
        DEMO["Static Interactive Demo (demo/)"]
        DSTORE["Demo-Only Storage<br/>(neteng_public_demo_v1)"]
        DEMO --> DSTORE
    end

    subgraph PRIVATE["Private NetEng Academy Platform (Not Published)"]
        SHELL["Offline-First Static SPA Shell<br/>(EN / UK / PL)"]
        LOADER["Allowlisted Lazy Module Loader<br/>(content-hashed asset manifest)"]
        SEARCH["Inverted Technical Search Index<br/>(Unicode + acronym boundaries)"]
        WB["11 Engineering Workbenches<br/>& 423 Tshoot Scenarios"]
        LABS["Offline Lab Center<br/>(205 entries, Python unittest)"]
        AUTH["Optional Hosted Auth Layer<br/>(Reverse-proxy gate + FastAPI + SQLite WAL)"]
        SYNC["Cross-Device Progress Sync<br/>(Planned)"]

        SHELL --> LOADER
        LOADER --> SEARCH
        LOADER --> WB
        LOADER --> LABS
        AUTH -. "Protects hosted origin<br/>(prepared, not deployed)" .-> SHELL
        SYNC -. "Planned" .-> AUTH
    end
```

## Full Private Platform Design Layers

### 1. Zero-Build Offline-First Core

- Semantic HTML5, vanilla CSS3 custom properties (`Dark`, `Light`, `System`), and modular ES6+ JavaScript loaded via sequential classic `<script defer>` tags.
- Zero bundlers, zero external CDNs, zero Google Fonts, and zero `fetch()` calls for local curriculum data — allowing direct execution from local disk (`file://`) as well as static HTTP/HTTPS servers.
- Client-side hash routing (`#/...`) keeps deep links functional without server rewrite rules.

### 2. Safe Allowlisted Deferred Loading

Early iterations eagerly loaded all curriculum, localization, simulator, and workbench scripts on startup. Refactoring to a manifest-driven allowlisted loader separated cold-start essentials from on-demand modules:

- Startup loads only the shell, English curriculum metadata, and core engines so counts and deep links resolve immediately.
- Heavy optional modules load on demand via classic `<script>` injection:
  - 11 engineering workbenches
  - 423-scenario Troubleshooting-First Simulator
  - Lab Center registry (`205` entries)
  - Ukrainian (`uk`) and Polish (`pl`) localization packs
  - Inverted technical search index (`134,303` tokens)
- Asset paths are validated strictly against own properties of a generated runtime manifest. Arbitrary paths, traversal sequences, and remote URLs are rejected.
- HTTP/HTTPS deployments append short SHA-256 content hashes (`?v=<hash>`) for deterministic cache busting; `file://` loads clean relative paths.

Measured locally on uncompressed loopback HTTP in headless Chromium (5-run median, cold start):

| Metric | Before Deferred Loading | After Deferred Loading | Delta |
|---|---:|---:|---:|
| Initial JS requests | 375 | 191 | -49.1% |
| Decoded JS bytes | 70.07 MB | 20.95 MB | -70.1% |
| `DOMContentLoaded` | 1,946 ms | 292 ms | -85.0% |
| First Contentful Paint | 332 ms | 68 ms | -79.5% |
| Application ready | 2,286 ms | 347 ms | -84.8% |
| JS heap after boot | 160.48 MB | 29.13 MB | -81.8% |

> Note: Measured in a single local Windows Chromium loopback benchmark, not over cellular/WAN links or compressed CDN transport.

### 3. Client-Side Persistence & Recovery

The full private platform stores learning progress, bookmarks, drill ratings, simulator attempts, notes, and UI preferences in browser `localStorage` under a versioned schema with:

- Deterministic legacy migration.
- Dual JSON export formats (progress-only and full backup).
- Preview-before-import workflow (`Merge` default; destructive `Replace` requires explicit acknowledgment).
- Transactional multi-key rollback journal to avoid partial corruption on interrupted imports.
- Tombstone metadata prepared for future cross-device sync.

### 4. Optional Private Authentication Architecture *(Implemented Privately; Not Yet Deployed)*

For private multi-device HTTPS access, the full platform includes a separate authentication layer designed for low-resource Linux hosts (~1 vCPU / 1 GB RAM):

- Reverse-proxy subrequest authentication (`auth_request` pattern) gating every protected document, script, stylesheet, curriculum file, and downloadable lab artifact.
- Loopback-only Python FastAPI backend with SQLite in WAL mode (`STRICT` tables, checksum-verified migrations, Online Backup API).
- Argon2id password hashing with concurrency bounds to cap peak memory.
- Opaque server-side sessions stored solely as HMAC-SHA256 hashes, strict `HttpOnly; Secure; SameSite=Strict` host-only cookies, CSRF/Origin/`Sec-Fetch-Site` enforcement, and atomic session revocation.
- Fail-closed behavior: if the backend stops, protected HTML redirects to sign-in with an unavailable notice and protected assets return `503 JSON`.

Exact production configurations, hostnames, reverse-proxy files, and authentication internals are intentionally excluded from this public repository.

## Public Portfolio Demo (`demo/`)

The public demo in this repository is a standalone, minimal static application built independently from synthetic RFC documentation data:

- Zero backend, zero authentication, zero private curriculum files, zero external dependencies.
- 4 curated educational topics, 1 interactive LPM & BGP best-path exercise, 1 synthetic 4-stage OSPF MTU troubleshooting simulator, and 1 scored 6-question assessment.
- Isolated `localStorage` key (`neteng_public_demo_v1`) with user-confirmed reset.
