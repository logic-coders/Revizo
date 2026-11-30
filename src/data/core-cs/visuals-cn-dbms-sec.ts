import { CoreCSInteractiveType, CoreCSVisualDiagram } from "@/types/core-cs";

export const CN_DBMS_SEC_VISUALS: Record<
  string,
  { visual: CoreCSVisualDiagram; extraVisuals?: CoreCSVisualDiagram[]; interactiveType?: CoreCSInteractiveType }
> = {
  // ================= COMPUTER NETWORKS (9) =================
  "cn-topologies-osi-tcpip": {
    visual: {
      title: "7-Layer OSI Stack & Header Encapsulation Pipeline",
      caption: "Sender wraps headers descending L7 -> L1; routers inspect ONLY L3/L2 while receiver unwraps ascending.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          { id: "app", title: "L7 Application / L6 Presentation / L5 Session", items: ["HTTP / DNS / TLS Payload (`Data`)"], tone: "accent" },
          { id: "l4", title: "L4 Transport (TCP / UDP)", items: ["Adds Ports `SrcPort | DstPort` + Seq -> `Segment`"], tone: "success" },
          { id: "l3", title: "L3 Network (IPv4 / IPv6)", items: ["Adds `SrcIP | DstIP | TTL` -> `Packet` (Router inspects here!)"], tone: "warn" },
          { id: "l2", title: "L2 Data Link (Ethernet 802.3) + L1 Physical", items: ["Adds `SrcMAC | DstMAC` + trailing `FCS CRC` -> `Frame -> Bits`"], tone: "neutral" },
        ],
      },
      components: [
        { label: "PDU Naming", desc: "Data (L7) -> Segment (L4) -> Packet (L3) -> Frame (L2) -> Bits (L1)." },
        { label: "L2 vs L3 Hop Rule", desc: "Destination IP stays unchanged end-to-end; Destination MAC rewrites at every L3 router!" },
      ],
      walkthroughSteps: [
        "Browser creates HTTP request at L7 (encrypted by TLS at L6).",
        "L4 prepends TCP port `443`, L3 prepends End-to-End IPs, L2 wraps Next-Hop Router MAC + CRC trailer.",
        "Switches forward strictly via L2 MAC table; Routers strip L2, inspect L3 DstIP, decrement TTL, and emit fresh L2 Frame.",
      ],
    },
  },
  "cn-physical-datalink-mac": {
    visual: {
      title: "Ethernet II L2 Frame Format & Switch Port Isolation",
      caption: "Full-duplex L2 switches isolate every port into an independent Collision Domain while sharing 1 Broadcast Domain.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "8 B", value: "Preamble/SFD", highlight: "dim" },
          { index: "6 B", value: "Dst MAC", highlight: "accent" },
          { index: "6 B", value: "Src MAC", highlight: "accent" },
          { index: "2 B", value: "EtherType" },
          { index: "46–1500 B", value: "IP Packet Payload", highlight: "success" },
          { index: "4 B", value: "FCS (CRC-32)", highlight: "warn" },
        ],
        pointers: [
          { label: "Min Frame = 64B", cellIndex: 4, color: "success" },
          { label: "Detects Bit Errors", cellIndex: 5, color: "warn" },
        ],
      },
      components: [
        { label: "48-Bit MAC", desc: "`OUI (24b Vendor) : NIC (24b Serial)`; `FF:FF:FF:FF:FF:FF` = Broadcast." },
        { label: "FCS CRC-32", desc: "Hardware polynomial checksum dropping corrupted Ethernet frames cleanly." },
      ],
      walkthroughSteps: [
        "NIC reads Dst MAC (`6 bytes`) — broadcast floods VLAN ports; unicast forwards strictly to CAM-learned port.",
        "Switch verifies `FCS` modulo-2 CRC trailer checking for copper/fiber bit noise.",
        "Wi-Fi (`802.11`) adds `CSMA/CA` (`RTS/CTS` + `ACK`) because hidden radio nodes cannot run wired `CSMA/CD`.",
      ],
    },
  },
  "cn-ip-subnetting-cidr": {
    visual: {
      title: "CIDR IPv4 Bit Division: `172.16.45.130/26` (Network vs Subnet vs Host Bits)",
      caption: "`/26` locks top 26 bits as Network Prefix leaving 6 Host bits (`2^6 - 2 = 62 usable hosts`).",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "Octet 1 (8b)", value: "172", highlight: "accent" },
          { index: "Octet 2 (8b)", value: "16", highlight: "accent" },
          { index: "Octet 3 (8b)", value: "45", highlight: "accent" },
          { index: "Bits 25..26 (2b)", value: "10 (Sub .128)", highlight: "warn" },
          { index: "Bits 27..32 (6b)", value: "000010 (.130)", highlight: "success" },
        ],
        pointers: [
          { label: "26 Prefix Bits (Fixed)", cellIndex: 2 },
          { label: "Block Size = 64", cellIndex: 3, color: "warn" },
          { label: "Host Range .129–.190", cellIndex: 4, color: "success" },
        ],
      },
      components: [
        { label: "Subnet Mask /26", desc: "`255.255.255.192` -> block increment `256 - 192 = 64`." },
        { label: "Reserved Ends", desc: "First IP `.128` = Network ID; Last IP `.191` = Directed Broadcast (unusable for hosts)." },
      ],
      walkthroughSteps: [
        "Compute block step size in the interesting 4th octet: `256 - 192 = 64`.",
        "Subnets step `[0..63]`, `[64..127]`, `[128..191]`, `[192..255]` — `.130` sits inside `.128..191`.",
        "Network = `172.16.45.128`, Usable Hosts = `.129` through `.190`, Broadcast = `.191`.",
      ],
    },
  },
  "cn-arp-icmp-routing": {
    visual: {
      title: "ARP IP-to-MAC Broadcast Resolution & Multi-Hop OSPF/BGP Routing",
      caption: "ARP discovers local Gateway/Host MACs inside the LAN; Routers forward IP packets via Longest Prefix Match.",
      spec: {
        kind: "graph",
        directed: true,
        viewBoxWidth: 530,
        viewBoxHeight: 195,
        nodes: [
          { id: "h", x: 75, y: 100, label: "Host", sub: "192.168.1.10", highlight: "accent" },
          { id: "gw", x: 225, y: 100, label: "Gateway", sub: "192.168.1.1", highlight: "success" },
          { id: "r2", x: 375, y: 45, label: "OSPF R2", sub: "Cost 2" },
          { id: "r3", x: 375, y: 155, label: "RIP R3", sub: "Cost 9" },
          { id: "dst", x: 485, y: 100, label: "Server", sub: "93.184.x.x", highlight: "warn" },
        ],
        edges: [
          { from: "h", to: "gw", weight: "ARP -> MAC", highlight: true },
          { from: "gw", to: "r2", weight: "OSPF SPF", highlight: true },
          { from: "gw", to: "r3", weight: "Higher Cost", dashed: true },
          { from: "r2", to: "dst", weight: "L3 Next Hop", highlight: true },
          { from: "r3", to: "dst", dashed: true },
        ],
      },
      components: [
        { label: "ARP Broadcast -> Unicast", desc: "Host ARPs ONLY for `192.168.1.1` Gateway MAC when target sits outside LAN!" },
        { label: "OSPF Dijkstra Core", desc: "Picks lowest bandwidth-cost shortest path (`gw -> r2 -> dst`)." },
      ],
      walkthroughSteps: [
        "Subnet check proves `93.184.x.x` is external -> Host broadcasts ARP `'Who has 192.168.1.1?'`.",
        "Gateway returns Unicast ARP reply with `MAC_GW`; Host sends Ethernet frame addressed to `MAC_GW` + IP `93.184.x.x`.",
        "Routers decrement TTL, forward along OSPF/BGP shortest prefix routes, and emit `ICMP Time Exceeded` if TTL hits 0.",
      ],
    },
  },
  "cn-tcp-udp-handshake": {
    visual: {
      title: "TCP Three-Way Handshake Sequence Diagram (`SYN -> SYN-ACK -> ACK`)",
      caption: "Client and Server synchronize sequence tracking (`seq=100`, `seq=300`) before reliable data streaming begins.",
      spec: {
        kind: "sequence",
        actors: ["Client (Initiator)", "Server (Port 443)"],
        messages: [
          { step: 1, from: 0, to: 1, label: "SYN (seq = 100)", note: "Client enters SYN_SENT", tone: "accent" },
          { step: 2, from: 1, to: 0, label: "SYN-ACK (seq = 300, ack = 101)", note: "Server enters SYN_RCVD", tone: "warn" },
          { step: 3, from: 0, to: 1, label: "ACK (seq = 101, ack = 301)", note: "Both reach ESTABLISHED!", tone: "success" },
        ],
      },
      components: [
        { label: "Step 1: SYN", desc: "Client picks random Initial Sequence Number `100` asking to open connection." },
        { label: "Step 2: SYN-ACK", desc: "Server acknowledges `100 + 1 = 101` and picks its own random `seq = 300`." },
        { label: "Step 3: ACK", desc: "Client acknowledges `300 + 1 = 301` — full-duplex TCP connection is now live!" },
      ],
      walkthroughSteps: [
        "**Step 1 (`SYN`)**: Client sends `SYN(seq=100)` transitioning from `CLOSED -> SYN_SENT`.",
        "**Step 2 (`SYN-ACK`)**: Listening Server receives `100`, responds `SYN-ACK(seq=300, ack=101)` transitioning to `SYN_RCVD`.",
        "**Step 3 (`ACK`)**: Client sends `ACK(seq=101, ack=301)`; upon receipt, both Client and Server are `ESTABLISHED` (contrast with 0-handshake UDP).",
      ],
    },
  },
  "cn-flow-congestion-control": {
    visual: {
      title: "TCP Sawtooth Congestion Window (`Slow Start` -> `AIMD` -> Loss Recovery)",
      caption: "`cwnd` doubles exponentially until `ssthresh`, climbs linearly +1 MSS/RTT, and halves on 3 Dup ACKs (or resets to 1 on RTO).",
      spec: {
        kind: "gantt-timeline",
        axisLabel: "Round-Trip Time (RTT Progression)",
        rows: [
          {
            lane: "Phase 1: Slow Start",
            segments: [{ label: "Exponential 1 -> 2 -> 4 -> 8 -> ssthresh", startPct: 0, widthPct: 35, tone: "accent" }],
          },
          {
            lane: "Phase 2: AIMD",
            segments: [{ label: "+1 MSS/RTT Linear Probe -> 3 Dup ACKs!", startPct: 35, widthPct: 40, tone: "success" }],
          },
          {
            lane: "Phase 3: Recovery",
            segments: [
              { label: "cwnd/2 (Reno)", startPct: 75, widthPct: 12, tone: "warn" },
              { label: "RTO=1 MSS!", startPct: 87, widthPct: 13, tone: "error" },
            ],
          },
        ],
      },
      components: [
        { label: "cwnd vs rwnd", desc: "Effective in-flight cap = `min(cwnd [network congestion], rwnd [receiver buffer])`." },
        { label: "3 Dup ACKs vs RTO", desc: "3 Dup ACKs trigger Fast Recovery (`cwnd / 2`); severe Timeout slams `cwnd = 1 MSS`." },
      ],
      walkthroughSteps: [
        "Slow Start doubles `cwnd` every RTT until reaching `ssthresh`.",
        "Congestion Avoidance probes conservatively adding `+1 MSS` per RTT cleanly.",
        "On 3 Duplicate ACKs, Reno halves window gracefully without full `cwnd = 1` stall.",
      ],
    },
  },
  "cn-application-protocols": {
    visual: {
      title: "DNS Recursive Hierarchy + DHCP DORA Discovery Flow",
      caption: "Clients obtain IP/Gateway/DNS via DHCP Broadcast (`DORA`) before DNS resolves hostnames top-down.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "cli", title: "Client + Local Resolver", items: ["DHCP: Discover -> Offer -> Request -> Ack", "DNS Cache Lookup First!"], tone: "accent" },
          { id: "root", title: "Root `.` & TLD `.com` NS", items: ["Iterative referrals (`Ask .com` -> `Ask ns1.site`)"], tone: "warn" },
          { id: "auth", title: "Authoritative NS -> HTTPS (443)", items: ["Returns `A` IP (`TTL=300s`)", "Client fetches HTTP/2 or HTTP/3"], tone: "success" },
        ],
      },
      components: [
        { label: "DHCP DORA (UDP 67/68)", desc: "Broadcast Discover & Request resolve LAN IP configuration automatically." },
        { label: "DNS Hierarchy (UDP/TCP 53)", desc: "Root -> TLD -> Authoritative distributes global name lookup safely." },
      ],
      walkthroughSteps: [
        "Client joins Wi-Fi broadcasting `DHCP Discover` -> Server offers IP + DNS -> Client broadcasts `Request` -> `Ack`.",
        "Typing a URL queries Local Resolver -> Root `.` -> `.com` TLD -> Authoritative Nameserver returning `A` record.",
        "Browser caches DNS for TTL seconds and opens TLS/HTTP connection straight to the resolved IP.",
      ],
    },
  },
  "cn-firewalls-nat-proxies": {
    visual: {
      title: "NAT/PAT Translation + Stateful Firewall & Reverse Proxy Perimeter",
      caption: "NAT maps LAN sockets onto public ports while Reverse Proxies shield private backend servers behind WAF inspection.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "lan", title: "Private LAN / Origin VPC", items: ["192.168.1.10:51000", "Hidden from direct Internet scan!"], tone: "accent" },
          { id: "fw", title: "NAT + Stateful Firewall", items: ["NAT Table: `.10:51000 <-> 203.0.113.5:40001`", "Drops unsolicited inbound SYN"], tone: "warn" },
          { id: "rp", title: "L7 Reverse Proxy / WAF", items: ["Terminates TLS 1.3 cleanly", "Caches & load balances HTTP"], tone: "success" },
        ],
      },
      components: [
        { label: "PAT Translation Table", desc: "Rewrites private IP:Port tuples dynamically so thousands share 1 IPv4." },
        { label: "Reverse vs Forward Proxy", desc: "Forward hides clients; Reverse hides origin backends (`Nginx`/`Cloudflare`)." },
      ],
      walkthroughSteps: [
        "Outbound LAN packet swaps `(192.168.1.10:51000)` cleanly to `(PublicIP:40001)` in router NAT state.",
        "Stateful firewall tracks `ESTABLISHED` state so only matching return packets enter LAN cleanly.",
        "Inbound HTTPS hits Reverse Proxy/WAF first for TLS decryption and L7 SQLi/XSS scrubbing before private backends.",
      ],
    },
  },
  "cn-switching-vlans-stp": {
    visual: {
      title: "VLAN Segmentation (802.1Q Trunk) & STP Loop Blocking",
      caption: "STP logically blocks redundant physical links into a loop-free spanning tree while Trunks carry tagged VLANs.",
      spec: {
        kind: "graph",
        directed: false,
        viewBoxWidth: 500,
        viewBoxHeight: 195,
        nodes: [
          { id: "root", x: 250, y: 40, label: "Root SW1", sub: "Bridge ID Min", highlight: "success" },
          { id: "sw2", x: 115, y: 150, label: "SW2", sub: "VLAN 10/20", highlight: "accent" },
          { id: "sw3", x: 385, y: 150, label: "SW3", sub: "VLAN 10/20", highlight: "accent" },
        ],
        edges: [
          { from: "root", to: "sw2", weight: "802.1Q Trunk (Fwd)", highlight: true },
          { from: "root", to: "sw3", weight: "802.1Q Trunk (Fwd)", highlight: true },
          { from: "sw2", to: "sw3", weight: "STP BLOCKED!", dashed: true },
        ],
      },
      components: [
        { label: "Root Bridge (SW1)", desc: "Lowest Bridge ID switch elected cleanly as loop-free root." },
        { label: "STP Blocked Port", desc: "Logically blocks `SW2 <-> SW3` breaking infinite Ethernet broadcast storms until failover." },
      ],
      walkthroughSteps: [
        "All switches exchange `BPDU` frames electing lowest Bridge ID (`SW1`) as Root.",
        "Redundant loop path `SW2 <-> SW3` transitions to **Blocked** state stopping broadcast loops cleanly.",
        "Active `802.1Q` trunk tags frames with 4-byte VLAN IDs keeping Finance & Guest traffic strictly isolated.",
      ],
    },
  },

  // ================= DBMS (10) =================
  "dbms-architecture-models": {
    visual: {
      title: "ANSI/SPARC Three-Schema Architecture & Data Independence",
      caption: "Logical Independence protects Views when tables refactor; Physical Independence protects queries when B+ Trees move.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          { id: "ext", title: "External Level (Role Views)", items: ["Finance View (Full Salaries)  |  Support View (Masked PII)"], tone: "accent" },
          { id: "con", title: "Conceptual Schema (Logical Design)", items: ["Tables, Attributes, PK/FK/CHECK Constraints (Logical Independence Barrier)"], tone: "success" },
          { id: "int", title: "Internal Schema (Physical Storage)", items: ["B+ Tree Pages, Heap Blocks, Compression (Physical Independence Barrier)"], tone: "warn" },
        ],
      },
      components: [
        { label: "External Views", desc: "Expose tailored subsets cleanly without exposing raw full tables." },
        { label: "Physical Independence", desc: "Add indexes or partition NVMe disks with zero SQL changes." },
      ],
      walkthroughSteps: [
        "Users query External Views (`SELECT * FROM v_active_staff`) decoupled from base splits.",
        "Query Engine compiles Conceptual table references cleanly onto Internal B+ Tree pages.",
        "DBAs tune Internal storage freely while preserving 100% SQL compatibility above.",
      ],
    },
  },
  "dbms-er-keys-relational": {
    visual: {
      title: "ER Mapping: 1:N Direct FK vs M:N Junction Table + Weak Entities",
      caption: "M:N relationships expand into 3 normalized tables preserving Primary Key -> Foreign Key integrity.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "stu", title: "Students Table", subtitle: "PK: student_id", items: ["student_id (PK)", "email (UNIQUE / Alt Key)", "full_name"], tone: "accent" },
          { id: "enr", title: "Enrollments (M:N Junction)", subtitle: "Composite PK: (student_id, course_id)", items: ["student_id (FK -> Students)", "course_id (FK -> Courses)", "grade"], tone: "success" },
          { id: "crs", title: "Courses Table", subtitle: "PK: course_id", items: ["course_id (PK)", "title", "credits"], tone: "warn" },
        ],
        links: [
          { from: "stu", to: "enr", label: "1 : N (ON DELETE RESTRICT)" },
          { from: "crs", to: "enr", label: "1 : N" },
        ],
      },
      components: [
        { label: "Candidate / Primary Key", desc: "Minimal unique row identifier (`student_id` PK; `email` Alternate Key)." },
        { label: "M:N Junction Table", desc: "Resolves many-to-many links cleanly into 3 tables complying with 1NF." },
      ],
      walkthroughSteps: [
        "One Student takes many Courses and one Course holds many Students (`M:N`).",
        "Creating `Enrollments(student_id, course_id)` links both PKs via strict Foreign Keys.",
        "Weak Entities similarly combine `Owner_PK + PartialKey` cascading cleanly on parent delete.",
      ],
    },
  },
  "dbms-relational-algebra-calculus": {
    visual: {
      title: "Query Optimizer Pushing Selection (`σ`) Below Join (`⋈`) in Relational Algebra",
      caption: "Filtering rows BEFORE joining cuts intermediate memory & CPU comparisons by orders of magnitude.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "bad", title: "Naive Tree: σ_dept=5(Emp ⋈ Dept)", items: ["Joins 1M × 100 rows FIRST!", "Filters 99.9% away AFTER huge join!"], tone: "error" },
          { id: "opt", title: "Optimized Tree: (σ_dept=5(Emp)) ⋈ Dept", items: ["Pushes σ directly to Emp B+ Index", "Joins only ~50 matching rows cleanly!"], tone: "success" },
        ],
      },
      components: [
        { label: "Select (σ) Pushdown", desc: "Algebraic equivalence `σ_p(R ⋈ S) ≡ σ_p(R) ⋈ S` cuts join input dramatically." },
        { label: "Project (π) Early", desc: "Discards unneeded wide columns early reducing memory pressure." },
      ],
      walkthroughSteps: [
        "SQL parser converts declarative query into initial unoptimized Relational Algebra tree.",
        "Logical Optimizer applies algebraic rules pushing `σ_dept=5` straight down below `⋈`.",
        "Physical Planner chooses Index Seek + Hash/Merge Join picking lowest I/O cost plan.",
      ],
    },
  },
  "dbms-normalization-bcnf": {
    visual: {
      title: "Before & After Decomposition: Fixing 2NF/3NF Redundancy Anomalies",
      caption: "Decomposing `(EmpID, DeptID, DeptName)` along `DeptID -> DeptName` stops Update & Deletion Anomalies losslessly.",
      spec: {
        kind: "table-transform",
        beforeTitle: "Before (2NF, Violates 3NF: Transitive EmpID -> DeptID -> DeptName)",
        beforeHeaders: ["EmpID (PK)", "EmpName", "DeptID", "DeptName (Repeated!)"],
        beforeRows: [
          ["101", "Alice", "D1", "Engineering"],
          ["102", "Bob", "D1", "Engineering"],
          ["103", "Carol", "D2", "Security"],
        ],
        afterTitle: "After (Lossless 3NF / BCNF Decomposition)",
        afterTables: [
          {
            name: "Employees (PK: EmpID, FK: DeptID)",
            headers: ["EmpID", "EmpName", "DeptID"],
            rows: [["101", "Alice", "D1"], ["102", "Bob", "D1"], ["103", "Carol", "D2"]],
          },
          {
            name: "Departments (PK: DeptID)",
            headers: ["DeptID", "DeptName"],
            rows: [["D1", "Engineering"], ["D2", "Security"]],
          },
        ],
      },
      components: [
        { label: "Transitive FD (`DeptID -> DeptName`)", desc: "Non-key `DeptID` determined non-key `DeptName`, duplicating `'Engineering'`." },
        { label: "Common Super Key (`DeptID`)", desc: "Shared join column `DeptID` is PK of `Departments`, proving **Lossless Join**!" },
      ],
      walkthroughSteps: [
        "In original table, renaming `'Engineering'` requires updating thousands of rows risking partial inconsistency.",
        "Decompose violating FD `DeptID -> DeptName` cleanly into its own `Departments` table.",
        "Rejoining `Employees ⋈ Departments` on PK `DeptID` reproduces the exact original rows with zero anomalies.",
      ],
    },
  },
  "dbms-indexing-btree-opt": {
    visual: {
      title: "B+ Tree Structure (Routing Internal Nodes + Doubly-Linked Data Leaf Pages)",
      caption: "High fanout keeps height <= 4 for 100M rows while horizontal leaf links make range scans O(1) per page.",
      spec: {
        kind: "tree",
        viewBoxWidth: 540,
        viewBoxHeight: 205,
        nodes: [
          { id: "r", x: 270, y: 32, label: "[ 30 | 60 ]", sub: "Internal Keys Only", highlight: "accent" },
          { id: "l", x: 105, y: 120, label: "10, 20 -> Ptr", sub: "Leaf Page 1", highlight: "success" },
          { id: "m", x: 270, y: 120, label: "30, 45 -> Ptr", sub: "Leaf Page 2", highlight: "success" },
          { id: "ri", x: 435, y: 120, label: "60, 80 -> Ptr", sub: "Leaf Page 3", highlight: "success" },
        ],
        edges: [
          { from: "r", to: "l", label: "< 30" },
          { from: "r", to: "m", label: "30..59", highlight: true },
          { from: "r", to: "ri", label: ">= 60" },
          { from: "l", to: "m", label: "next ⇄", dashed: true, highlight: true },
          { from: "m", to: "ri", label: "next ⇄", dashed: true, highlight: true },
        ],
      },
      components: [
        { label: "Internal Nodes", desc: "Hold purely routing keys + child page pointers maximizing 4 KB–16 KB page fanout." },
        { label: "Linked Leaf Chain", desc: "Sequential `next`/`prev` pointers accelerate `WHERE id BETWEEN 30 AND 80` cleanly." },
      ],
      walkthroughSteps: [
        "Binary search inside Root `[30 | 60]` jumps straight to Leaf Page 2 (`30..59`) in 1 SSD read.",
        "Range queries walk horizontally across Leaf Page 2 -> Leaf Page 3 via linked leaf pointers without climbing back up!",
        "Clustered PK stores rows inside leaf pages directly; Non-Clustered stores `(Key, PK)` pointers.",
      ],
    },
  },
  "dbms-transactions-acid-serializability": {
    visual: {
      title: "ACID Transaction State Lifecycle & Conflict Precedence Graph Check",
      caption: "Transactions move from Active -> Partially Committed -> Committed (durable WAL) or Rollback on Abort.",
      spec: {
        kind: "graph",
        directed: true,
        viewBoxWidth: 520,
        viewBoxHeight: 190,
        nodes: [
          { id: "act", x: 95, y: 95, label: "Active", sub: "R/W Ops", highlight: "accent" },
          { id: "pc", x: 255, y: 45, label: "Part-Commit", sub: "WAL Flush", highlight: "warn" },
          { id: "com", x: 425, y: 45, label: "Committed", sub: "Durable!", highlight: "success" },
          { id: "fail", x: 255, y: 150, label: "Failed", highlight: "warn" },
          { id: "abr", x: 425, y: 150, label: "Aborted", sub: "Undo Log" },
        ],
        edges: [
          { from: "act", to: "pc", weight: "End Tx", highlight: true },
          { from: "pc", to: "com", weight: "fsync OK", highlight: true },
          { from: "act", to: "fail", weight: "Error/Crash", dashed: true },
          { from: "pc", to: "fail", dashed: true },
          { from: "fail", to: "abr", weight: "Rollback" },
        ],
      },
      components: [
        { label: "WAL Guarantee", desc: "Database reaches `Committed` ONLY after `fsync()` persists commit log record safely." },
        { label: "Conflict Cycle Rule", desc: "Concurrent schedule is Conflict Serializable iff its Precedence Graph has ZERO cycles." },
      ],
      walkthroughSteps: [
        "Active transaction acquires MVCC snapshots / 2PL locks while writing changes.",
        "Power loss before `Committed` forces ARIES Undo rollback restoring Atomicity.",
        "Once log hits non-volatile storage (`Committed`), Durability guarantees survival cleanly.",
      ],
    },
  },
  "dbms-locks-recovery-distributed": {
    visual: {
      title: "Strict 2PL Lock Timeline & ARIES Crash Recovery (`Analysis -> Redo -> Undo`)",
      caption: "Holding Exclusive (X) locks until COMMIT eliminates Dirty Reads while ARIES repeats history then rolls back losers.",
      spec: {
        kind: "gantt-timeline",
        axisLabel: "Transaction & Recovery Phases",
        rows: [
          {
            lane: "Tx 1 (Strict 2PL)",
            segments: [
              { label: "Growing (Acquire S/X Locks)", startPct: 0, widthPct: 55, tone: "accent" },
              { label: "WAL Commit", startPct: 55, widthPct: 15, tone: "success" },
              { label: "Release X!", startPct: 70, widthPct: 15, tone: "muted" },
            ],
          },
          {
            lane: "ARIES Crash Recovery",
            segments: [
              { label: "1. Analysis", startPct: 0, widthPct: 25, tone: "warn" },
              { label: "2. Redo (All WAL)", startPct: 25, widthPct: 45, tone: "accent" },
              { label: "3. Undo (Losers)", startPct: 70, widthPct: 30, tone: "error" },
            ],
          },
        ],
      },
      components: [
        { label: "Strict 2PL", desc: "Releases Exclusive locks ONLY at COMMIT/ABORT preventing cascading aborts." },
        { label: "ARIES 3-Pass", desc: "Analysis identifies crash losers -> Redo repeats exact state -> Undo reverses uncommitted writes." },
      ],
      walkthroughSteps: [
        "In Strict 2PL, concurrent readers wait cleanly if `X`-lock is held (or read lock-free old snapshot in MVCC).",
        "On reboot after power cut, **Analysis** scans forward from last Checkpoint finding dirty pages & active loser TXs.",
        "**Redo** replays WAL forward cleanly, then **Undo** walks backward rolling back loser transactions safely.",
      ],
    },
  },
  "dbms-sql-queries-complete": {
    interactiveType: "sql-joins",
    visual: {
      title: "SQL `INNER JOIN` Walkthrough: `Employee` ⋈ `Department` on `dept_id`",
      caption: "Only rows matching in BOTH tables (`101`, `102`) survive; unmatched `103 Priya` and `104 Finance` are excluded.",
      spec: {
        kind: "table-transform",
        beforeTitle: "Employee (1: Rahul=101, 2: Amit=102, 3: Priya=103 — unmatched!)",
        beforeHeaders: ["emp_id", "name", "dept_id"],
        beforeRows: [
          ["1", "Rahul", "101 (Matches IT)"],
          ["2", "Amit", "102 (Matches HR)"],
          ["3", "Priya", "103 (Excluded!)"],
        ],
        afterTitle: "Department Table & Final INNER JOIN Output",
        afterTables: [
          {
            name: "Department Table",
            headers: ["dept_id", "department"],
            rows: [
              ["101", "IT (Matched)"],
              ["102", "HR (Matched)"],
              ["104", "Finance (Excluded!)"],
            ],
          },
          {
            name: "Final INNER JOIN Output",
            headers: ["emp_id", "name", "department"],
            rows: [
              ["1", "Rahul", "IT"],
              ["2", "Amit", "HR"],
            ],
          },
        ],
      },
      components: [
        { label: "Matched (`101`, `102`)", desc: "`Rahul (101)` -> `IT` and `Amit (102)` -> `HR` satisfy `Employee.dept_id = Department.dept_id`." },
        { label: "Excluded (`103`, `104`)", desc: "`Priya (103)` has no `103` dept; `Finance (104)` has no employees — both drop in INNER JOIN!" },
      ],
      walkthroughSteps: [
        "**Step 1**: Compare each `Employee` row (`101, 102, 103`) against `Department` (`101, 102, 104`).",
        "**Step 2**: Row `(1, Rahul, 101)` matches `(101, IT)` -> emits `(1, Rahul, IT)`; `(2, Amit, 102)` matches `(102, HR)` -> emits `(2, Amit, HR)`.",
        "**Step 3**: `Priya (103)` & `Finance (104)` have no partner -> excluded cleanly (`LEFT JOIN` would keep `Priya` with `NULL`!).",
      ],
    },
  },
  "dbms-data-warehousing-olap": {
    visual: {
      title: "OLAP Star Schema: Central Fact Table Joined 1-Hop to Denormalized Dimensions",
      caption: "Denormalized dimensions reduce warehouse analytics queries to clean single-hop joins over columnar storage.",
      spec: {
        kind: "graph",
        directed: true,
        viewBoxWidth: 520,
        viewBoxHeight: 205,
        nodes: [
          { id: "fact", x: 260, y: 105, label: "Fact_Sales", sub: "qty, rev ($)", highlight: "accent" },
          { id: "dt", x: 95, y: 45, label: "Dim_Date", sub: "yr, qtr, mo", highlight: "success" },
          { id: "pr", x: 425, y: 45, label: "Dim_Prod", sub: "cat, brand", highlight: "success" },
          { id: "cu", x: 95, y: 165, label: "Dim_Cust", sub: "city (SCD2)", highlight: "success" },
          { id: "st", x: 425, y: 165, label: "Dim_Store", sub: "region", highlight: "success" },
        ],
        edges: [
          { from: "dt", to: "fact", weight: "date_key" },
          { from: "pr", to: "fact", weight: "prod_key" },
          { from: "cu", to: "fact", weight: "cust_key" },
          { from: "st", to: "fact", weight: "store_key" },
        ],
      },
      components: [
        { label: "Fact_Sales", desc: "Massive append-only numeric measures + surrogate foreign keys." },
        { label: "Flat Dimensions (Star)", desc: "Denormalized hierarchies keep every BI slice `1 join hop` from Fact." },
      ],
      walkthroughSteps: [
        "ETL/ELT jobs ingest operational OLTP records, build SCD Type 2 surrogate dimensions, and append facts.",
        "Columnar engines scan ONLY `Dim_Date.yr`, `Dim_Store.region`, and `Fact_Sales.rev` bypassing unused columns.",
        "`ROLLUP` / `CUBE` aggregate multi-level subtotals cleanly without locking live transactional databases.",
      ],
    },
  },
  "dbms-analytics-python-r-core": {
    visual: {
      title: "Data Analytics Pipeline: Raw Noisy CSV -> Vectorized Clean DataFrame -> Statistical Metrics",
      caption: "Group-wise median imputation + skew awareness (`Median` vs outlier-pulled `Mean`) before modeling.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "raw", title: "Raw Dataset", items: ["Missing `NaN`/`NA`, mixed dates", "Right-skewed extreme outliers"], tone: "warn" },
          { id: "clean", title: "Vectorized Transform", items: ["Group median impute (no leakage!)", "Python 0-idx vs R 1-idx inclusive"], tone: "accent" },
          { id: "stat", title: "Aggregations & Skew Metrics", items: ["p50 Median, IQR, GroupBy KPIs", "Check Pearson r linearity assumptions"], tone: "success" },
        ],
      },
      components: [
        { label: "Vectorized C Operations", desc: "`pandas`/`NumPy`/`dplyr` process entire arrays in C speed instead of slow loops." },
        { label: "Robust Metrics", desc: "Use `Median` + `IQR` when billionaire/latency outliers distort arithmetic `Mean`." },
      ],
      walkthroughSteps: [
        "Detect nulls (`isna()` / `is.na()`) and sanitize types cleanly.",
        "Impute missing numeric values using training-split group medians to avoid train/test leakage.",
        "Inspect scatter distributions alongside Pearson `r` so non-linear curves (`y = x^2`) aren't missed.",
      ],
    },
  },

  // ================= CYBER SECURITY (9) =================
  "sec-cia-triad-principles": {
    visual: {
      title: "CIA Security Triad + AAA Verification Architecture",
      caption: "Balanced controls defend Confidentiality, Integrity, and Availability backed by AAA accountability.",
      spec: {
        kind: "graph",
        directed: false,
        viewBoxWidth: 500,
        viewBoxHeight: 205,
        nodes: [
          { id: "c", x: 250, y: 38, label: "Confid.", sub: "AES / TLS / RBAC", highlight: "accent" },
          { id: "i", x: 115, y: 165, label: "Integrity", sub: "HMAC / Sig / Hash", highlight: "success" },
          { id: "a", x: 385, y: 165, label: "Availab.", sub: "HA / DDoS / Backup", highlight: "warn" },
          { id: "aaa", x: 250, y: 120, label: "AAA Core", sub: "Zero Trust", highlight: "accent" },
        ],
        edges: [
          { from: "c", to: "i", highlight: true },
          { from: "i", to: "a", highlight: true },
          { from: "a", to: "c", highlight: true },
          { from: "aaa", to: "c" },
          { from: "aaa", to: "i" },
          { from: "aaa", to: "a" },
        ],
      },
      components: [
        { label: "Confidentiality", desc: "Secrets stay unreadable to sniffers (`AES`, `TLS 1.3`, `IAM`)." },
        { label: "Integrity", desc: "Tampering gets caught instantly (`SHA-256`, `HMAC`, `Digital Signatures`)." },
        { label: "Availability", desc: "Legitimate requests stay online under spikes (`Multi-AZ`, `WAF`, `Backups`)." },
      ],
      walkthroughSteps: [
        "Every security breach attacks one or more legs of the CIA Triangle.",
        "Zero Trust enforces **AuthN + AuthZ + Immutable Audit Logging (AAA)** across internal hops too.",
        "Defense in Depth layers independent controls so one failure doesn't yield full breach.",
      ],
    },
  },
  "sec-authn-authz-models": {
    visual: {
      title: "AuthN (`401`) -> AuthZ (`403`) Request Decision Workflow",
      caption: "Identity proof happens first; fine-grained RBAC/ABAC ownership checks happen cleanly before data access.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "req", title: "1. AuthN (Identity + MFA)", items: ["Verify Password / Passkey / JWT Sig", "Fail -> HTTP `401 Unauthorized`"], tone: "accent" },
          { id: "authz", title: "2. AuthZ (RBAC / ABAC Policy)", items: ["Check Role + `resource.owner == user.id`", "Fail -> HTTP `403 Forbidden` (Stops IDOR!)"], tone: "warn" },
          { id: "res", title: "3. Protected Resource + Audit", items: ["Serve invoice + write WORM audit event"], tone: "success" },
        ],
      },
      components: [
        { label: "AuthN vs AuthZ", desc: "401 means unknown caller; 403 means known caller lacks permission on target resource." },
        { label: "RBAC + ABAC", desc: "Combines coarse roles (`AUDITOR`) with fine attribute rules (`owner_id` / office IP)." },
      ],
      walkthroughSteps: [
        "Caller presents OIDC JWT or FIDO2/MFA session; gateway validates signature & expiry (`401` on invalid).",
        "Service evaluates policy + ownership check against target `invoice_id` (`403` prevents IDOR).",
        "Authorized access records immutable audit trace (`Accounting`).",
      ],
    },
  },
  "sec-cryptography-hashing": {
    visual: {
      title: "Symmetric Encryption Flow (Illustrative Teaching Example — Not Production Crypto)",
      caption: "Plaintext ('MEET AT 5PM') + Shared Secret Key (Shift K = 3) -> Unreadable Ciphertext ('PHHW DW 8SP').",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "pt", title: "Original Plaintext", items: ["`\"MEET AT 5PM\"` (Readable)"], tone: "accent" },
          { id: "enc", title: "Symmetric Encrypt + Key (K=3)", subtitle: "Illustrative Substitution / AES Engine", items: ["Applies shared Secret Key K", "(Real systems use AES-256-GCM)"], tone: "warn" },
          { id: "ct", title: "Scrambled Ciphertext", items: ["`\"PHHW DW 8SP\"` (Safe on wire!)"], tone: "success" },
        ],
        links: [
          { from: "pt", to: "enc", label: "Feed Plaintext" },
          { from: "enc", to: "ct", label: "Outputs Ciphertext using Secret Key" },
        ],
      },
      components: [
        { label: "Shared Secret Key", desc: "Same secret key locks AND unlocks data (contrasted with Asymmetric Pub/Priv pairs)." },
        { label: "Illustrative vs Real AES", desc: "Shift `K=3` visualizes key transformation clearly; real systems use `AES-256-GCM`." },
      ],
      walkthroughSteps: [
        "**Encrypt (Diagram 1)**: Alice enters Plaintext `\"MEET AT 5PM\"` + Shared Secret Key (`+3`) producing `\"PHHW DW 8SP\"`.",
        "**Transit**: An attacker intercepting `\"PHHW DW 8SP\"` sees unreadable gibberish without Secret Key.",
        "**Decrypt (Diagram 2 below)**: Bob runs the **inverse** algorithm with the **EXACT same Secret Key (`-3`)**, restoring `\"MEET AT 5PM\"`!",
      ],
    },
    extraVisuals: [
      {
        title: "Symmetric Decryption Flow (Ciphertext + Exact Same Secret Key -> Original Plaintext)",
        caption: "Receiver applies the inverse transformation with identical Secret Key to recover readable data.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "ct2", title: "Received Ciphertext", items: ["`\"PHHW DW 8SP\"`"], tone: "warn" },
            { id: "dec", title: "Decrypt + Same Secret Key (K=3)", items: ["Inverse shift / AES-GCM Key + Tag check"], tone: "accent" },
            { id: "pt2", title: "Recovered Plaintext ✓", items: ["`\"MEET AT 5PM\"` (Exact Match!)"], tone: "success" },
          ],
          links: [
            { from: "ct2", to: "dec", label: "Feed Ciphertext" },
            { from: "dec", to: "pt2", label: "Restores Original Plaintext" },
          ],
        },
        components: [],
        walkthroughSteps: [],
      },
    ],
  },
  "sec-signatures-pki-tls": {
    visual: {
      title: "PKI Chain of Trust & TLS 1.3 (1-RTT) Forward-Secret Handshake",
      caption: "Root CA validates Leaf Certificate; ephemeral ECDHE shares generate AES session key cleanly in 1 round-trip.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          { id: "pki", title: "PKI Certificate Chain Verification", items: ["OS Trust Root CA ──signs──▶ Intermediate CA ──signs──▶ `bank.com` X.509 Cert"], tone: "accent" },
          { id: "c1", title: "Step 1: Browser ──▶ Server: `ClientHello` + Ephemeral `ECDHE_PubKey_C`", items: ["Proposes TLS 1.3 ciphers"], tone: "neutral" },
          { id: "s1", title: "Step 2: Server ──▶ Browser: `ServerHello` + `ECDHE_PubKey_S` + `Cert` + `Sig(PrivKey_S)`", items: ["Both derive exact shared AES-GCM key! Ephemeral ECDHE gives Perfect Forward Secrecy!"], tone: "success" },
        ],
      },
      components: [
        { label: "X.509 Signature", desc: "Proves server holds real `PrivKey_S` bound to `bank.com`, thwarting active MiTM." },
        { label: "Ephemeral ECDHE", desc: "Key vanishes after connection closes, protecting past recordings permanently." },
      ],
      walkthroughSteps: [
        "Client verifies server certificate chain upward to pre-installed Root CA + checks OCSP revocation.",
        "Client confirms `CertificateVerify` signature proving server actually owns matching private key.",
        "Both switch immediately onto derived `AES-256-GCM` keys with zero 2nd handshake RTT.",
      ],
    },
  },
  "sec-ids-ips-vpn": {
    visual: {
      title: "Defense Perimeter: Firewall -> Inline IPS vs Passive IDS -> VPN Tunnel",
      caption: "IDS copies traffic passively off-path (zero outage risk); Inline IPS drops active exploit payloads; VPN encrypts remote hops.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "fw", title: "Stateful Firewall", items: ["Filters IP/Port 5-Tuples", "Allows Port 443 cleanly"], tone: "neutral" },
          { id: "ips", title: "Inline IPS / WAF", items: ["Sits IN traffic path", "Actively drops SQLi / exploits"], tone: "warn" },
          { id: "ids", title: "Out-of-Band IDS (Mirror)", items: ["Passive SPAN copy only", "Alerts SIEM zero inline lag"], tone: "accent" },
          { id: "vpn", title: "IPsec / WireGuard VPN", items: ["Encrypts entire inner IP packet across Internet"], tone: "success" },
        ],
      },
      components: [
        { label: "IDS vs IPS", desc: "IDS alerts asynchronously off mirrored tap; IPS blocks inline in real time." },
        { label: "Tunnel Mode VPN", desc: "Wraps original private LAN packet inside encrypted outer public IP tunnel." },
      ],
      walkthroughSteps: [
        "External packet passes L3/L4 Stateful Firewall filter.",
        "Inline IPS/WAF inspects HTTP/TCP payloads matching CVE/anomaly rules and drops hostile packets.",
        "Mirrored copy simultaneously feeds passive IDS/SIEM analytics while remote staff enter securely via VPN tunnel.",
      ],
    },
  },
  "sec-malware-social-eng": {
    visual: {
      title: "Malware Propagation Vectors & Email/Web Spoofing Mitigation",
      caption: "Worms scan subnets autonomously; Viruses ride host files; Phishing targets human credentials unless FIDO2 + DMARC block spoofs.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "virus", title: "Virus (Host-Bound)", items: ["Needs `.exe`/macro host", "Spreads on user launch"], tone: "warn" },
          { id: "worm", title: "Worm (Autonomous Net)", items: ["Self-scans port 445/22", "Zero human click needed!"], tone: "error" },
          { id: "phish", title: "Phishing / Trojan Trick", items: ["Stopped by SPF+DKIM+DMARC", "& Origin-Bound FIDO2 Passkeys!"], tone: "success" },
        ],
      },
      components: [
        { label: "Autonomous Worm", desc: "Exploits unpatched services laterally across networks within minutes (`WannaCry`)." },
        { label: "FIDO2 Origin Binding", desc: "Cryptographically binds MFA signature to exact real domain resisting lookalike phishing." },
      ],
      walkthroughSteps: [
        "Trojans disguise malicious backdoors as benign apps without self-replicating.",
        "Worms leverage network vulnerabilities automatically to infect adjacent hosts & deploy Ransomware encryption.",
        "DMARC (`p=reject`) + FIDO2 Passkeys + immutable offline backups defend against both spoofing & extortion.",
      ],
    },
  },
  "sec-web-attacks-ddos": {
    visual: {
      title: "Web Attack Injection Flows: SQLi vs XSS vs CSRF",
      caption: "SQLi corrupts DB parser; XSS runs JS in victim DOM; CSRF hijacks ambient browser cookies.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          { id: "sqli", title: "SQL Injection (`\"' OR 1=1 --\"`) -> Fix: Prepared Statements (`?`)", items: ["Raw string concat alters DB AST; `?` binds strictly as inert scalar data!"], tone: "error" },
          { id: "xss", title: "XSS (`<script>steal()</script>`) -> Fix: HTML Escape + CSP + `HttpOnly`", items: ["Injects attacker JS into victim browser DOM; `HttpOnly` blocks JS cookie theft."], tone: "warn" },
          { id: "csrf", title: "CSRF (Evil Form POST) -> Fix: `SameSite=Lax/Strict` + CSRF Token", items: ["Browsers auto-send cookies on cross-site submits unless `SameSite` + secret token guard it."], tone: "accent" },
        ],
      },
      components: [
        { label: "PreparedStatement (`?`)", desc: "Separates SQL query compilation completely from user input strings." },
        { label: "`HttpOnly` vs `SameSite`", desc: "`HttpOnly` defends against XSS reading cookies; `SameSite` stops CSRF forging cross-origin requests." },
      ],
      walkthroughSteps: [
        "**SQLi**: Never concatenate untrusted params into query strings — bind via `?` / `$1` placeholders.",
        "**XSS**: Escape HTML entities at render time (`React {}` auto-escapes) and deploy strict `CSP`.",
        "**CSRF**: Require unpredictable Anti-CSRF tokens + `SameSite=Lax/Strict` on auth session cookies.",
      ],
    },
  },
  "sec-vapt-audit-dr": {
    visual: {
      title: "Disaster Recovery SLA Timeline (RPO Data Loss vs RTO Downtime)",
      caption: "RPO sets replication/snapshot frequency; RTO sets Warm/Hot standby failover speed.",
      spec: {
        kind: "gantt-timeline",
        axisLabel: "Outage & Recovery Timeline",
        rows: [
          {
            lane: "Past Window (RPO)",
            segments: [
              { label: "Last Sync / Immutable Backup", startPct: 0, widthPct: 30, tone: "success" },
              { label: "RPO Max Data Loss", startPct: 30, widthPct: 18, tone: "warn" },
              { label: "OUTAGE!", startPct: 48, widthPct: 8, tone: "error" },
            ],
          },
          {
            lane: "Restore Window (RTO)",
            segments: [
              { label: "Detect -> Failover -> DB WAL Replay (RTO Target)", startPct: 56, widthPct: 32, tone: "accent" },
              { label: "ONLINE!", startPct: 88, widthPct: 12, tone: "success" },
            ],
          },
        ],
      },
      components: [
        { label: "RPO (Past Data Tolerance)", desc: "Look-back tolerance driving WAL shipping interval (e.g., `5 mins`)." },
        { label: "RTO (Downtime Tolerance)", desc: "Look-forward restoration budget (`Hot Standby` = seconds vs `Cold` = hours)." },
      ],
      walkthroughSteps: [
        "Follow `3-2-1-1-0` backup rule including 1 air-gapped **immutable** snapshot against ransomware.",
        "Run continuous Vulnerability Assessment (`CVSS`) in CI plus periodic Penetration Testing.",
        "Drill full backup restores regularly verifying real measured `RPO` and `RTO` meet contractual SLAs.",
      ],
    },
  },
  "sec-ddos-mitigation-layers": {
    visual: {
      title: "Multi-Layer DDoS Scrubbing Architecture (Edge Anycast -> SYN Cookies -> WAF)",
      caption: "Absorbs L3/4 volumetric floods at global edge while protecting Origin IPs inside private VPCs.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "bot", title: "Botnet / UDP Flood", subtitle: "Volumetric + SYN + L7", items: ["DNS/NTP Reflection", "Half-Open SYN & HTTP Spikes"], tone: "error" },
          { id: "edge", title: "Anycast Scrubbing CDN", items: ["Absorbs Tbps globally", "Stateless SYN Cookies", "Drops L3/4 floods cleanly"], tone: "warn" },
          { id: "waf", title: "L7 WAF + Origin Lock", items: ["Token-Bucket Rate Limit", "VPC Firewall allows ONLY CDN CIDRs!"], tone: "success" },
        ],
      },
      components: [
        { label: "SYN Cookies", desc: "Encodes connection state in `ISN` avoiding kernel `SYN_RCVD` memory exhaustion." },
        { label: "Origin IP Hiding", desc: "Cloud Security Groups MUST reject direct internet port 443 bypassing CDN." },
      ],
      walkthroughSteps: [
        "BGP Anycast spreads volumetric UDP floods across dozens of global edge PoPs.",
        "Edge SYN Cookies neutralize TCP backlog exhaustion with zero RAM waste on spoofed IPs.",
        "L7 WAF caches public pages and rate-limits malicious search floods before traffic touches Origin.",
      ],
    },
  },
};
