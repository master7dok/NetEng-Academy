# Engineering Decisions & Tradeoffs

Key architectural choices made while building NetEng Academy, including the tradeoffs accepted along the way.

## ADR-01: Zero-Build Classic Scripts Over Bundler + SPA Framework

- **Context:** The platform needed to work reliably directly from local disk (`file://`) on Windows, macOS, and Linux without requiring Node.js, a dev server, or network access.
- **Decision:** Author semantic HTML5, vanilla CSS custom properties, and ES6+ classic scripts loaded sequentially via `<script defer>` and global registries.
- **Tradeoff:** No TypeScript compile-time type checking or automatic tree-shaking from Vite/Webpack. Compensated by deterministic validation scripts, automated unit suites, and explicit manifest-driven lazy loading.
- **Outcome:** Instant local portability, zero runtime dependency supply-chain exposure, and clean offline `file://` compatibility.

## ADR-02: Allowlisted Deferred Loading Instead of Monolithic Eager Boot

- **Context:** As the curriculum grew to 1,789 topics, 11 workbenches, 423 simulator scenarios, and full EN/UK/PL translations, eager startup reached `70.07 MB` of JavaScript across `375` script requests.
- **Decision:** Split startup scripts from on-demand groups (workbenches, troubleshooting simulator, Lab Center, non-English overlays, and search index) controlled by a generated content-hashed manifest and strict allowlist loader.
- **Tradeoff:** First click into a lazy route pays a small one-time load (e.g., ~`171 ms` for the local inverted search index). Asynchronous loading also introduced race-condition risks on rapid navigation, solved via monotonic navigation tokens (`navToken` / `isStale()` checks) and retryable error states.
- **Outcome:** Cold-start JS dropped **-70.1%**, `DOMContentLoaded` improved **-85.0%**, and JS heap fell **-81.8%** in local loopback Chromium benchmarks.

## ADR-03: Strict CLI Preservation Across Multilingual Overlays

- **Context:** Translating explanations into Ukrainian and Polish while maintaining technical precision across multi-vendor CLI dialects.
- **Decision:** Keep all commands, configuration stanzas, code blocks, protocol names, and RFC acronyms immutable in canonical English across overlay files.
- **Tradeoff:** UI/prose and command blocks mix languages visually; compensated by monospace code containers with clear horizontal scroll, wrap toggles, copy controls, and fullscreen viewing.
- **Outcome:** Zero broken command syntax caused by accidental machine/human translation.

## ADR-04: Local-First Storage With Transactional Import Over Premature Cloud Sync

- **Context:** Study progress across devices is desirable, yet early cloud backends add auth risk, hosting cost, and offline failure modes.
- **Decision:** Keep browser `localStorage` primary with explicit JSON export/import, schema versioning, dry-run preview, tombstone tracking, and a rollback journal. Defer server-side sync to a dedicated phase after authentication hardening.
- **Tradeoff:** Progress does not yet synchronize automatically across devices until the sync layer is implemented. Users switching origins must export/import a backup JSON file.
- **Outcome:** Zero progress loss on session expiry or logout, full offline usability, and clean readiness for future optimistic-concurrency sync.

## ADR-05: Reverse-Proxy Subrequest Auth & SQLite WAL for Constrained Self-Hosting

- **Context:** Private multi-device access targets a single-owner Linux container with ~1 vCPU and ~1 GB RAM — making PostgreSQL + Redis + heavy container stacks unnecessary overhead.
- **Decision:** Gate all protected static HTML, JS, CSS, curriculum files, and labs server-side via reverse-proxy `auth_request` backed by a single-worker FastAPI service, Argon2id (bounded concurrency), and SQLite in WAL mode with Online Backup API snapshots.
- **Tradeoff:** Single-process in-memory auth cache means external CLI revocations wait up to the cache TTL (10 s default) unless the service is restarted. Shared-browser multi-account isolation is explicitly deferred until cross-device sync introduces per-user storage binding.
- **Outcome:** Minimal memory footprint, fail-closed security boundary, and zero unauthenticated static asset leaks. *(Prepared privately; not yet deployed to production.)*

## ADR-06: Strict Public/Private Repository Separation

- **Context:** Making the full private source repository public would expose proprietary study material, historical commit metadata, and operational documentation.
- **Decision:** Keep the real source repository private and create this completely independent portfolio repository with zero shared Git history, synthetic RFC examples only, and a curated standalone demo.
- **Tradeoff:** Portfolio visitors interact with a representative subset of features rather than the full 1,789-topic catalog.
- **Outcome:** Demonstrates real engineering craft and product thinking while protecting personal data, operational details, and intellectual property.
