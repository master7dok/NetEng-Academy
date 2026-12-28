/* NetEng Academy — Public Portfolio Demo Synthetic Content (RFC 5737 / RFC 3849 / RFC 6996 / RFC 2606 only) */
(function (root) {
  'use strict';

  root.DEMO_CONTENT = {
    meta: {
      storageKey: 'neteng_public_demo_v1',
      version: 1,
      demoLabel: 'Public Portfolio Demo · Synthetic Data Only',
      totalFullPlatform: {
        domains: 12,
        topics: 1789,
        tshootScenarios: 423,
        workbenches: 11,
        labEntries: 205,
        languages: 3
      }
    },

    topics: [
      {
        id: 'demo-bgp-route-leak',
        domain: 'Routing & BGP',
        code: 'BGP-01',
        level: 'Senior',
        title: 'BGP Path Selection & Route-Leak Prevention',
        summary: 'Prevent unintended transit between peer and upstream sessions using explicit prefix-lists, AS-path filters, BGP communities, and maximum-prefix guards.',
        concepts: [
          'Always evaluate outbound export policies independently of inbound import filtering: never rely on best-path selection alone to prevent route leaks.',
          'Use RFC 6996 private ASNs (64512–65534) inside lab environments and explicitly strip private ASNs before announcing to public peers when appropriate.',
          'Apply route-refresh / soft-reconfiguration only where memory headroom is validated; pair max-prefix thresholds with warning-only staging before hard teardown.'
        ],
        cliLabel: 'Synthetic IOS-XE / FRR Policy Pattern (Simulated evidence — documentation ranges)',
        cli: `! Documentation prefixes (RFC 5737) and private ASNs (RFC 6996)
ip prefix-list PL-CUST-IN seq 10 permit 198.51.100.0/24 le 25
ip prefix-list PL-NO-TRANSIT seq 10 deny 0.0.0.0/0 le 32

route-map RM-UPSTREAM-OUT permit 10
 match community CL-EXPORT-OWN
route-map RM-UPSTREAM-OUT deny 99

router bgp 64512
 bgp log-neighbor-changes
 neighbor 203.0.113.1 remote-as 64520
 neighbor 203.0.113.1 maximum-prefix 500 80 warning-only
 neighbor 203.0.113.1 route-map RM-UPSTREAM-OUT out`,
        safety: {
          precondition: 'Confirm current received/advertised prefix counts, active BGP communities, and out-of-band console access before applying policy changes.',
          risk: 'An overly restrictive outbound route-map can withdraw live reachability for customer prefixes within seconds.',
          rollback: 'Restore prior route-map sequence or remove the outbound policy line, then run a soft outbound refresh (clear bgp 203.0.113.1 soft out) and confirm advertised-routes count.'
        }
      },
      {
        id: 'demo-ospf-mtu',
        domain: 'Core IGP',
        code: 'OSPF-02',
        level: 'Senior',
        title: 'OSPF MTU Mismatch & ExStart Diagnostics',
        summary: 'Identify why OSPF adjacencies stall in EXSTART/EXCHANGE while small ICMP echo checks succeed — and remediate L3 MTU safely across both peers.',
        concepts: [
          'OSPF Hello packets are small and rarely expose MTU mismatches; Database Description (DBD) packets exchange Interface MTU values and stall negotiation when they disagree.',
          'Always distinguish physical/L2 MTU (interface payload + encapsulation) from IP/L3 MTU (payload passed to IP forwarding) and inspect any intermediate transport tunnel overhead.',
          'Ignoring MTU mismatches via ip ospf mtu-ignore hides the real path defect and risks silent drops on large TCP transfers and LSA flooding.'
        ],
        cliLabel: 'Read-Only Verification Sequence (Simulated evidence)',
        cli: `! Verify neighbor state and interface MTU on both ends
show ip ospf neighbor
show ip ospf interface GigabitEthernet0/1 | include MTU|State|Timer
show interfaces GigabitEthernet0/1 | include MTU

! Validate end-to-end DF-bit payload (1472 ICMP + 20 IP + 8 ICMP = 1500 B)
ping 192.0.2.2 source 192.0.2.1 size 1472 df-bit`,
        safety: {
          precondition: 'Verify both routers share the same L2 segment/VLAN MTU and confirm an active maintenance window before altering L3 MTU.',
          risk: 'Changing interface IP MTU bounces the OSPF adjacency and temporarily shifts traffic to alternate paths.',
          rollback: 'Revert interface ip mtu to the prior value on both peers and confirm show ip ospf neighbor returns to baseline state.'
        }
      },
      {
        id: 'demo-evpn-vxlan',
        domain: 'Data Center Fabric',
        code: 'EVPN-03',
        level: 'Architect',
        title: 'EVPN-VXLAN Control Plane & IRB Tradeoffs',
        summary: 'Compare BGP EVPN route types (Type-2, Type-3, Type-5) and decide when Symmetric IRB scales cleaner than Asymmetric IRB in multi-tenant fabrics.',
        concepts: [
          'Type-2 (MAC/IP) replaces flood-and-learn data-plane flooding with BGP control-plane reachability and supports ARP/ND suppression.',
          'Type-3 (Inclusive Multicast Ethernet Tag) establishes BUM (Broadcast, Unknown Unicast, Multicast) replication lists per L2VNI.',
          'Type-5 (IP Prefix) advertises external or summarized L3 prefixes independently of MAC addresses, enabling clean L3VNI handoffs.',
          'Symmetric IRB requires only the VNI/VLANs actually attached to a leaf plus a shared L3VNI, drastically reducing MAC/ARP table scale across large pods.'
        ],
        cliLabel: 'Conceptual EVPN Route Role Summary (Vendor-Neutral)',
        cli: `Type-2 (MAC/IP)  -> Local host MAC + optional IP advertisement, mobility sequence
Type-3 (IMET)    -> Ingress replication VTEP list for BUM traffic per L2VNI
Type-5 (Prefix)  -> External L3 subnet / summary reachability via L3VNI
Symmetric IRB    -> Src leaf routes to L3VNI; dst leaf routes from L3VNI to dst VLAN
Asymmetric IRB   -> Src leaf must host BOTH src and dst L2VNIs/SVIs`,
        safety: {
          precondition: 'Verify underlay MTU accommodates VXLAN encapsulation overhead (~50 bytes IPv4 outer header, more with VLAN tags/IPv6).',
          risk: 'Underlay MTU shortfalls allow control-plane peering to stay UP while fragmenting or blackholing tenant jumbo frames.',
          rollback: 'Maintain pre-change VTEP peer configs and test a single non-production VRF/L2VNI slice prior to migrating tenant VLANs.'
        }
      },
      {
        id: 'demo-8021x-ztna',
        domain: 'Campus Security',
        code: 'NAC-04',
        level: 'Senior',
        title: 'Zero Trust Campus Access & 802.1X Lifecycle',
        summary: 'Trace an endpoint from link-up through EAPOL authentication, RADIUS authorization, dynamic VLAN/policy assignment, and graceful fallback.',
        concepts: [
          'Before authentication completes, the authenticator switch port permits only EAPOL control frames (plus optional DHCP/DNS for remediation).',
          'Use closed-mode enforcement only after staged monitor-mode discovery validates printers, VoIP phones, OT devices, and certificate renewal timers.',
          'Keep RADIUS dead-server fallback explicitly designed (critical VLAN, critical voice, or fail-open vs. fail-closed per site risk classification).'
        ],
        cliLabel: 'Conceptual 802.1X State Transition Sequence (Simulated evidence)',
        cli: `1. Link-Up            -> Port enters Unauthorized state (EAPOL allowed)
2. EAP-Request/Id     -> Switch prompts supplicant; forwards via RADIUS (UDP 1812)
3. EAP-TLS / PEAP     -> Mutual certificate or inner auth check at AAA policy engine
4. Access-Accept      -> AAA returns dynamic VLAN / ACL / SGT authorization attributes
5. CoA (UDP 3799)     -> Dynamic posture change triggers re-auth without link flap`,
        safety: {
          precondition: 'Confirm dual reachable AAA nodes, NTP clock sync for certificates, and monitor-mode baseline covering at least one full business cycle.',
          risk: 'Premature switchover from monitor/open mode to closed mode can isolate headless IoT, badge readers, or remote UPS interfaces.',
          rollback: 'Return affected access ports to monitor/open authentication profile and verify active sessions via dot1x/MAB session status tables.'
        }
      }
    ],

    lpmTable: [
      { prefix: '0.0.0.0/0', proto: 'BGP', ad: 20, metric: 100, nextHop: '203.0.113.1', iface: 'Gi0/0 (Upstream-A)' },
      { prefix: '192.0.2.0/24', proto: 'OSPF', ad: 110, metric: 20, nextHop: '192.0.2.2', iface: 'Gi0/1 (Core-R2)' },
      { prefix: '198.51.100.0/24', proto: 'BGP', ad: 20, metric: 50, nextHop: '203.0.113.5', iface: 'Gi0/2 (Peer-B)' },
      { prefix: '198.51.100.0/25', proto: 'OSPF', ad: 110, metric: 30, nextHop: '192.0.2.2', iface: 'Gi0/1 (Core-R2)' },
      { prefix: '198.51.100.64/26', proto: 'Static', ad: 1, metric: 0, nextHop: '192.0.2.6', iface: 'Gi0/3 (DC-Edge)' },
      { prefix: '203.0.113.0/28', proto: 'Connected', ad: 0, metric: 0, nextHop: 'Direct', iface: 'Gi0/0 (Transit)' }
    ],

    lpmSamples: [
      { ip: '198.51.100.70', label: '198.51.100.70 (Matches /26, /25, /24, /0)' },
      { ip: '198.51.100.130', label: '198.51.100.130 (Matches /24, /0)' },
      { ip: '192.0.2.42', label: '192.0.2.42 (Matches /24, /0)' },
      { ip: '203.0.113.9', label: '203.0.113.9 (Connected /28)' }
    ],

    bgpPresets: [
      {
        id: 'default',
        label: 'Local-Pref vs AS-Path',
        a: { name: 'Path A (ISP-1)', weight: 0, localPref: 200, asPathLen: 4, origin: 'IGP', med: 50, ebgp: true, igpMetric: 20 },
        b: { name: 'Path B (ISP-2)', weight: 0, localPref: 100, asPathLen: 2, origin: 'IGP', med: 10, ebgp: true, igpMetric: 10 }
      },
      {
        id: 'as-path',
        label: 'Shorter AS-Path',
        a: { name: 'Path A (ISP-1)', weight: 0, localPref: 100, asPathLen: 4, origin: 'IGP', med: 10, ebgp: true, igpMetric: 10 },
        b: { name: 'Path B (ISP-2)', weight: 0, localPref: 100, asPathLen: 2, origin: 'IGP', med: 80, ebgp: true, igpMetric: 30 }
      },
      {
        id: 'med-tie',
        label: 'MED Tie-Breaker',
        a: { name: 'Path A (ISP-1)', weight: 0, localPref: 100, asPathLen: 3, origin: 'IGP', med: 20, ebgp: true, igpMetric: 40 },
        b: { name: 'Path B (ISP-2)', weight: 0, localPref: 100, asPathLen: 3, origin: 'IGP', med: 120, ebgp: true, igpMetric: 10 }
      },
      {
        id: 'origin',
        label: 'Origin Code (i vs ?)',
        a: { name: 'Path A (Network cmd)', weight: 0, localPref: 100, asPathLen: 3, origin: 'IGP', med: 100, ebgp: true, igpMetric: 25 },
        b: { name: 'Path B (Redistributed)', weight: 0, localPref: 100, asPathLen: 3, origin: 'INCOMPLETE', med: 10, ebgp: true, igpMetric: 5 }
      }
    ],

    incident: {
      id: 'INC-DEMO-01',
      title: 'Inter-Branch OSPF Adjacency Stuck in EXSTART',
      severity: 'P2 · Simulated Incident',
      symptom: 'After a transport link upgrade between synthetic routers R1 (192.0.2.1) and R2 (192.0.2.2), OSPF fails to reach FULL state and bulk HTTPS/SCP transfers stall, while small SSH and 64-byte ping probes continue working.',
      probes: [
        {
          id: 'p-ospf-nbr',
          cmd: 'R1# show ip ospf neighbor',
          summary: 'Check OSPF state machine',
          output: `Neighbor ID     Pri   State           Dead Time   Address         Interface
192.0.2.2         0   EXSTART/  -     00:00:34    192.0.2.2       GigabitEthernet0/1`
        },
        {
          id: 'p-mtu-if',
          cmd: 'R1# show ip ospf interface Gi0/1 | inc MTU|Area|Network',
          summary: 'Check local OSPF interface MTU',
          output: `  Internet Address 192.0.2.1/30, Area 0, Attached via Interface Enable
  Network Type POINT_TO_POINT, Cost: 10, Transmit Delay is 1 sec
  MTU: 1500 bytes (Peer R2 Gi0/1 configured: 1420 bytes — see change ticket)`
        },
        {
          id: 'p-ping-small',
          cmd: 'R1# ping 192.0.2.2 size 64 repeat 4',
          summary: 'Small ICMP baseline test',
          output: `Sending 4, 64-byte ICMP Echos to 192.0.2.2, timeout is 2 seconds:
!!!!
Success rate is 100 percent (4/4), round-trip min/avg/max = 1/2/3 ms`
        },
        {
          id: 'p-ping-df',
          cmd: 'R1# ping 192.0.2.2 size 1472 df-bit repeat 4',
          summary: 'DF-bit 1500-byte payload test',
          output: `Sending 4, 1472-byte ICMP Echos to 192.0.2.2, DF-bit set:
....
Success rate is 0 percent (0/4)`
        }
      ],
      hypotheses: [
        {
          id: 'h-area',
          label: 'Mismatched OSPF Area ID or Authentication key',
          correct: false,
          feedback: 'Area ID or authentication mismatches prevent Hello acceptance altogether — the peer would not appear in EXSTART state.'
        },
        {
          id: 'h-mtu',
          label: 'Layer-3 Interface MTU mismatch blocking OSPF DBD exchange & large DF-bit frames',
          correct: true,
          feedback: 'Correct! Small 64-byte pings and OSPF Hellos pass, but EXSTART fails because peer R2 reports 1420 B MTU vs R1 1500 B, matching the 0% DF-bit 1472 B test.'
        },
        {
          id: 'h-down',
          label: 'Physical fiber fault / transceiver failure on Gi0/1',
          correct: false,
          feedback: 'A physical link loss would drop the interface and fail 64-byte ICMP probes (which currently succeed 4/4).'
        }
      ],
      remediations: [
        {
          id: 'r-ignore',
          label: 'Add "ip ospf mtu-ignore" on R1 only (leave MTU mismatched)',
          correct: false,
          feedback: 'Unsafe shortcut: mtu-ignore forces the adjacency up while leaving 1420 B vs 1500 B data-plane drops intact for bulk HTTPS/SCP transfers.'
        },
        {
          id: 'r-align',
          label: 'Align L3 MTU across R1 & R2 to match the verified transport limit (1420 B) — or expand transport to 1500 B — with peer rollback ready',
          correct: true,
          feedback: 'Best practice! Aligning both peers to the verified end-to-end MTU fixes both OSPF DBD negotiation and DF-bit application payloads without masking packet drops.',
          cli: `! Precondition: confirm maintenance window & OOB access on R1 and R2
! Remediation (align R1 to verified 1420 B transport path):
interface GigabitEthernet0/1
 ip mtu 1420
!
! Deterministic Rollback:
interface GigabitEthernet0/1
 ip mtu 1500`
        },
        {
          id: 'r-clear',
          label: 'Run "clear ip ospf process" repeatedly without changing interface parameters',
          correct: false,
          feedback: 'Clearing the process resets adjacency negotiation, but the same MTU mismatch immediately stalls it back in EXSTART.'
        }
      ],
      verificationOutput: `R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
192.0.2.2         0   FULL/  -        00:00:37    192.0.2.2       GigabitEthernet0/1

R1# ping 192.0.2.2 size 1392 df-bit repeat 4
Sending 4, 1392-byte ICMP Echos to 192.0.2.2, DF-bit set (1420 B L3 total):
!!!!
Success rate is 100 percent (4/4), round-trip min/avg/max = 1/2/3 ms`
    },

    quiz: [
      {
        id: 'q1',
        question: 'When a router evaluates overlapping routes to 198.51.100.70, which criterion is evaluated FIRST?',
        options: [
          'Lowest Administrative Distance (AD)',
          'Longest matching prefix length (/26 beats /25 and /24)',
          'Lowest routing protocol metric',
          'Highest BGP LOCAL_PREF'
        ],
        answer: 1,
        explanation: 'Forwarding table lookups always select the longest matching prefix first. Administrative Distance only breaks ties between identical prefix lengths from different sources.'
      },
      {
        id: 'q2',
        question: 'Two BGP routes to the same prefix arrive with equal Weight (0). Path A has LOCAL_PREF 200 and AS_PATH length 4. Path B has LOCAL_PREF 100 and AS_PATH length 2. Which wins?',
        options: [
          'Path B, because shorter AS_PATH always wins',
          'Path A, because higher LOCAL_PREF is evaluated before AS_PATH length',
          'Path B, because eBGP paths ignore LOCAL_PREF',
          'Neither; BGP automatically load-shares both paths'
        ],
        answer: 1,
        explanation: 'In BGP best-path selection, higher LOCAL_PREF takes precedence immediately after Weight and before shortest AS_PATH.'
      },
      {
        id: 'q3',
        question: 'An OSPF adjacency is stuck in EXSTART while 64-byte pings succeed. Which read-only probe best confirms the classic cause?',
        options: [
          'Checking STP root bridge priority on a remote access switch',
          'Comparing interface IP MTU on both peers and testing DF-bit pings near 1500 bytes',
          'Enabling debug ip packet detail on the core router',
          'Resetting the BGP session with the upstream ISP'
        ],
        answer: 1,
        explanation: 'EXSTART stalls commonly stem from mismatched interface IP MTU during DBD exchange; DF-bit ping sizing safely confirms the data-plane path limit.'
      },
      {
        id: 'q4',
        question: 'In a BGP EVPN-VXLAN fabric, which route type carries external or summarized IP prefixes decoupled from host MAC addresses?',
        options: [
          'EVPN Type-1 (Ethernet Auto-Discovery)',
          'EVPN Type-2 (MAC/IP Advertisement)',
          'EVPN Type-3 (Inclusive Multicast Ethernet Tag)',
          'EVPN Type-5 (IP Prefix)'
        ],
        answer: 3,
        explanation: 'EVPN Type-5 advertises IP prefixes independently of host MAC discovery, making it standard for external L3 routing and subnet summarization.'
      },
      {
        id: 'q5',
        question: 'Why should 802.1X access switches run in monitor/open mode before switching to closed enforcement?',
        options: [
          'Monitor mode encrypts RADIUS traffic with TLS 1.3 automatically',
          'To baseline printers, VoIP phones, OT devices, and certificate health without risking mass isolation',
          'To disable MAB fallback permanently',
          'Closed mode does not support dynamic VLAN assignment'
        ],
        answer: 1,
        explanation: 'Phased monitor-mode observation surfaces unconfigured IoT/OT endpoints and PKI issues before enforcement drops unauthorized traffic.'
      },
      {
        id: 'q6',
        question: 'Before executing a potentially disruptive L3 MTU or routing-policy change, which operational pair is essential?',
        options: [
          'Skipping peer verification and clearing all ARP entries afterward',
          'Stated preconditions/risk awareness plus a verified deterministic rollback procedure',
          'Enabling ip ospf mtu-ignore globally as a precaution',
          'Running configuration changes during peak traffic to observe failures faster'
        ],
        answer: 1,
        explanation: 'Safe change engineering validates preconditions and blast radius beforehand and prepares exact, tested rollback commands.'
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
