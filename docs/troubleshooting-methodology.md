# Troubleshooting Methodology

NetEng Academy treats troubleshooting as a disciplined hypothesis-elimination process rather than random CLI changes. All 423 simulator scenarios in the private platform — and the synthetic OSPF MTU scenario inside this repository's public `demo/` — follow a consistent four-stage workflow.

## Four-Stage Troubleshooting-First Model

```mermaid
flowchart LR
    S1["1. Observe & Probe<br/>Read-only evidence gathering"] --> S2["2. Hypothesize<br/>Eliminate alternatives with data"]
    S2 --> S3["3. Remediate Safely<br/>Preconditions, risk & rollback"]
    S3 --> S4["4. Verify Recovery<br/>Confirm state & end-to-end flow"]
```

### Stage 1 — Read-Only Evidence Collection

Start with low-risk, non-disruptive verification commands before proposing any change:

- Confirm control-plane state (e.g., neighbor state machine, route-table presence, policy hits).
- Isolate data-plane behavior (e.g., DF-bit payload sizing, packet drops, MTU path limits, asymmetric return paths).
- Separate **symptoms** ("intermittent drops on large transfers") from **mechanisms** ("OSPF DBD packets exceeding neighbor interface MTU").

### Stage 2 — Evidence-Backed Root-Cause Selection

A valid hypothesis must explain **both** what is failing and what still works:

- Example: if ICMP echo succeeds at 64 bytes while TCP handshakes complete and bulk transfers stall (and OSPF stops in `EXSTART`), a generic "link down" or "wrong OSPF area" hypothesis fails to explain control-plane reachability.
- Distractor options in the simulator represent realistic misdiagnoses encountered in production operations, with feedback explaining which evidence rules them out.

### Stage 3 — Change Safety Before Execution

Every potentially disruptive change requires three explicit elements before touching configuration:

1. **Preconditions:** Confirm both peer ends, maintenance window, console/out-of-band reachability, and active change ticket.
2. **Operational risk:** Document expected session flap, reconvergence, or forwarding pause (for example, changing L3 MTU or OSPF timers resets adjacency).
3. **Deterministic rollback:** Know the exact single-step commands to revert back to the prior baseline if verification fails.

### Stage 4 — Post-Change Verification

"Command accepted" is never completion. Verification re-runs read-only control-plane and data-plane probes matching the original symptom (for example, neighbor reaching `FULL` **and** DF-bit ping passing at full payload size) before closing the incident.

## Simulated Evidence Policy

CLI outputs shown inside browser-based troubleshooting scenarios are **simulated evidence** authored to reflect real protocol state transitions for educational practice. They are explicitly badged as simulated and are never presented as captures from live vendor hardware or employer networks.
