# Learning Methodology

Senior network engineering requires more than memorizing CLI syntax or passing multiple-choice exams. NetEng Academy organizes learning around how engineers actually reason about production networks: **protocols first, cross-vendor translation second, failure modes always.**

## Core Pedagogical Structure

### 1. Cross-Vendor Mental Models

Rather than isolating every topic into vendor silos, each domain pairs vendor-specific control-plane and data-plane behavior with vendor-neutral RFC principles:

- Routing convergence (OSPF, IS-IS, BGP, EVPN control planes)
- Forwarding and hardware separation (control plane vs. data plane vs. management plane)
- Campus access, wireless RF fundamentals, and identity-based segmentation (802.1X / RADIUS / posture)
- Firewall packet walks (stateful inspection, NAT order of operations, route-based IPsec, HA state sync)
- Data center fabric architecture (VXLAN/EVPN, multi-site DCI, policy-driven fabrics)
- Automation, telemetry, and Kubernetes/CNI networking (Python, NetBox concepts, eBPF/Cilium packet paths)

### 2. Multilingual Study Without Corrupting Technical Language

The private full platform supports **English (`en`)**, **Ukrainian (`uk`)**, and **Polish (`pl`)** explanations across all 1,789 topics via structured overlay registries. A strict invariant preserves technical accuracy:

- **Never translate** CLI commands, configuration stanzas, code blocks, protocol names, RFC terms, or industry acronyms.
- Explanations, troubleshooting reasoning, and interview prompts localize cleanly while keeping exact command grammar canonical across all three languages.

### 3. Structured Active Practice

Passive reading creates an illusion of mastery. Each domain connects concepts to active recall:

- **Structured Q&A and Role-Deck Drills:** Self-rated confidence tracking encourages revisiting weak areas rather than re-reading familiar notes.
- **Interactive Workbenches:** Browser-based calculators, packet-walk visualizers, policy evaluators, and failure-state simulators (11 workbenches in the full private platform).
- **Architecture Assignments & Migration Reviews:** Open-ended design exercises emphasizing tradeoffs, blast radius, cutover sequencing, and rollback criteria (84 architecture assignments, 40 migration projects, and 6 flawed-config reviews in the private platform).
- **Executable Offline Laboratories:** Python `unittest`-validated lab scripts and synthetic fixtures under the Lab Center (205 entries in the private platform), explicitly separated from hardware-dependent RF/optics/ASIC topics.

### 4. Evidence Honesty

Every lab, CLI excerpt, and verification claim carries an explicit classification so study notes never blur theory and field validation:

- **Executable offline logic test:** Automated Python unit tests running against synthetic inputs.
- **Virtual/container lab definition:** Topologies prepared for emulators/Containerlab (clearly noting when runtime execution is still pending).
- **Simulated evidence:** Authored synthetic CLI outputs illustrating failure signatures and recovery paths.
- **Hardware / license required:** Physical RF, PoE thermal, optical DOM, ASIC TCAM, or licensed appliance behaviors not reproducible in software alone.
