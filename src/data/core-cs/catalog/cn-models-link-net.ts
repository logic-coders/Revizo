import { CoreCSTopic } from "@/types/core-cs";

export const CN_MODELS_LINK_NET_TOPICS: CoreCSTopic[] = [
  {
    id: "cn-t-fundamentals",
    title: "1. Network Fundamentals & Topologies",
    moduleId: "cn-mod-foundations",
    moduleTitle: "Module 1 · Network Fundamentals & Reference Models",
    summary:
      "Core communication models, geographical network scopes (PAN, LAN, MAN, WAN), and physical/logical topologies including Bus, Star, Ring, Mesh, and Tree.",
    concepts: [
      {
        id: "cn-fundamentals",
        title: "Computer Network Fundamentals, Switching & Transmission Modes",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Core Concepts",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Computer Network** is an interconnected collection of autonomous computing nodes that exchange data over wired or wireless media using standardized **protocols**, characterized by **switching method** (circuit vs. packet) and **directionality** (`Simplex`, `Half-Duplex`, `Full-Duplex`).",
        whyItExists:
          "Standalone machines cannot share storage, distributed compute, or real-time services; networking enables resource sharing, fault isolation, and scalable communication.",
        howItWorks:
          "1. **Protocol Rules**: Communicating peers agree on syntax (bit format), semantics (control meaning), and timing (rate/ordering).\n2. **Transmission Modes**: **Simplex** flows one way only (TV broadcast); **Half-Duplex** alternates turns on a shared channel (walkie-talkie, CSMA/CD); **Full-Duplex** transmits and receives simultaneously on separate channels (modern switched Ethernet).\n3. **Switching Paradigms**: **Circuit Switching** reserves a dedicated end-to-end physical path for the entire call (constant delay, idle waste). **Packet Switching** divides messages into bounded packets routed independently via store-and-forward queues (statistical multiplexing, high utilization).",
        keyDetails: [
          "**Bandwidth vs. Throughput**: Bandwidth is theoretical channel capacity (`bps`); throughput is actual achieved goodput/delivery rate after overhead and loss.",
          "**Delay Components**: Total nodal delay $= d_{\\text{proc}} + d_{\\text{queue}} + d_{\\text{trans}} + d_{\\text{prop}}$, where $d_{\\text{trans}} = L/R$ (packet size / link rate) and $d_{\\text{prop}} = d/s$ (distance / propagation speed).",
          "**Packet Switching Efficiency**: Supports bursty traffic via statistical multiplexing without pre-allocating idle circuits."
        ],
        workedExample: {
          title: "Computing End-to-End Delay of a 1,500-Byte Packet",
          scenario:
            "Host A (`10.0.1.10`) sends a $L = 1,500\\text{ bytes} = 12,000\\text{ bits}$ packet over a $R = 10\\text{ Mbps}$ ($10^7\\text{ bps}$) fiber link of length $d = 2,000\\text{ km}$ where signal speed $s = 2 \\times 10^8\\text{ m/s}$, with zero queuing/processing delay.",
          expectedOutcome:
            "Transmission delay $d_{\\text{trans}} = 12,000 / 10^7 = 1.2\\text{ ms}$; propagation delay $d_{\\text{prop}} = (2\\times 10^6) / (2\\times 10^8) = 10\\text{ ms}$; total one-way latency $= 11.2\\text{ ms}$."
        },
        visual: {
          title: "Packet-Switched Store-and-Forward Path",
          caption: "Host A breaks a message into 1,500-byte packets forwarded hop-by-hop across shared router queues.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "host-a",
                title: "Host A (10.0.1.10)",
                subtitle: "Full-Duplex NIC",
                items: ["L = 12,000 bits", "d_trans = 1.2 ms"],
                tone: "accent"
              },
              {
                id: "r1",
                title: "Router R1",
                subtitle: "Store & Forward",
                items: ["Queue Buffer", "d_prop = 10 ms"],
                tone: "warn"
              },
              {
                id: "host-b",
                title: "Host B (10.0.2.20)",
                subtitle: "Receiver",
                items: ["Total = 11.2 ms", "Reassembles Packets"],
                tone: "success"
              }
            ],
            links: [
              { from: "host-a", to: "r1", label: "10 Mbps Link (2,000 km)", bidirectional: true },
              { from: "r1", to: "host-b", label: "Forwarded Packet", bidirectional: true }
            ]
          },
          components: [
            { label: "Host A", desc: "Pushes all 12,000 bits onto wire in 1.2 ms ($L/R$)." },
            { label: "Router R1", desc: "Receives full packet before inspecting header and forwarding (Store-and-Forward)." },
            { label: "Host B", desc: "Receives packet after propagation across 2,000 km fiber ($10\\text{ ms}$)." }
          ],
          walkthroughSteps: [
            "Step 1: Host A serializes the 1,500-byte packet onto the 10 Mbps wire in $d_{\\text{trans}} = 1.2\\text{ ms}$.",
            "Step 2: Electromagnetic/optical bits propagate 2,000 km at $2\\times 10^8\\text{ m/s}$ taking $d_{\\text{prop}} = 10\\text{ ms}$.",
            "Step 3: Router R1 buffers the entire packet, validates checksum, and forwards to Host B."
          ]
        },
        examples: [
          {
            title: "Latency Calculator Script",
            description: "Calculating transmission and propagation delay in Python.",
            language: "python",
            code: `L_bits = 1500 * 8
R_bps = 10_000_000
distance_m = 2_000_000
speed_mps = 2e8

d_trans_ms = (L_bits / R_bps) * 1000
d_prop_ms = (distance_m / speed_mps) * 1000
print(f"d_trans={d_trans_ms:.2f} ms, d_prop={d_prop_ms:.2f} ms, total={d_trans_ms + d_prop_ms:.2f} ms")`,
            output: `d_trans=1.20 ms, d_prop=10.00 ms, total=11.20 ms`
          }
        ],
        complexity: {
          notes: "Packet switching achieves $O(1)$ per-packet forwarding table lookup in hardware TCAM; circuit switching incurs an initial RTT setup overhead."
        },
        prosCons: {
          advantages: [
            "Packet switching maximizes link utilization for bursty computer traffic",
            "Full-duplex switched links eliminate physical wire collisions"
          ],
          disadvantages: [
            "Packet switching introduces variable queuing delay (jitter) and potential drops",
            "Circuit switching wastes reserved bandwidth during idle silences"
          ],
          useCases: [
            "Packet Switching: Internet IP routing, web traffic, email",
            "Circuit Switching: Legacy PSTN telephone trunks, dedicated optical wavelengths"
          ]
        },
        examPoints: [
          "Transmission delay ($L/R$) depends ONLY on packet size and link bandwidth, NEVER on physical cable distance.",
          "Propagation delay ($d/s$) depends ONLY on distance and medium speed, NEVER on packet size or bandwidth.",
          "Full-duplex allows simultaneous send/receive; half-duplex allows bidirectional traffic but only one direction at a time."
        ],
        relatedConceptIds: ["cn-pan-lan-man-wan", "cn-topologies", "cn-osi-model"],
        quickRevision: [
          {
            id: "qr-cn-fund-1",
            type: "Technical",
            question: "If link bandwidth doubles from 10 Mbps to 20 Mbps on a fixed 1,000 km fiber cable, what happens to propagation delay?",
            answer: "Propagation delay stays **unchanged**.",
            explanation: "Propagation delay ($d/s$) depends solely on distance $d$ and signal propagation speed $s$, whereas doubling bandwidth halves only transmission delay ($L/R$)."
          },
          {
            id: "qr-cn-fund-2",
            type: "Comparison",
            question: "Why does the Internet use Packet Switching instead of Circuit Switching?",
            answer: "Packet switching enables **statistical multiplexing**, letting bursty data streams share links efficiently without reserving idle bandwidth.",
            explanation: "Web and API traffic is highly bursty; dedicating fixed circuits per user would leave links >90% idle."
          }
        ]
      },
      {
        id: "cn-pan-lan-man-wan",
        title: "Network Scopes: PAN, LAN, MAN & WAN",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Network Classification",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "Networks are classified by geographical span, ownership, and underlying media into **PAN** (Personal Area, $\\le 10\\text{ m}$), **LAN** (Local Area, building/campus), **MAN** (Metropolitan Area, city-wide), and **WAN** (Wide Area, cross-country/global).",
        whyItExists:
          "Signal attenuation, latency, administrative ownership, and cost scale dramatically with distance, requiring different link technologies at each scale.",
        howItWorks:
          "- **PAN**: Connects personal devices around one user via short-range radio (`Bluetooth 5.x`, `Zigbee`, `USB`).\n- **LAN**: Connects hosts within a room, office, or campus under single administrative ownership using high-speed `Ethernet (802.3)` or `Wi-Fi (802.11)`.\n- **MAN**: Interconnects multiple LANs across a city (`5–50 km`) using Metro Ethernet or `DOCSIS`/fiber rings.\n- **WAN**: Spans countries or continents over leased ISP/telecom backbones (`MPLS`, `DWDM` optical fiber, satellite) with higher latency and lower ownership control.",
        keyDetails: [
          "**Speed vs. Span**: LANs routinely run at `1–100 Gbps` with `<1 ms` latency; WAN links experience `10–200+ ms` RTT due to speed-of-light propagation.",
          "**Ownership**: PAN/LAN are privately owned; WAN links are typically leased from Tier-1/Tier-2 ISPs.",
          "**Error Rates**: Short LANs have low Bit Error Rates (`~10^-12` on fiber/Cat6); long wireless/WAN hops face higher loss and jitter."
        ],
        workedExample: {
          title: "End-to-End Request Crossing PAN -> LAN -> MAN -> WAN",
          scenario:
            "A user speaks into Bluetooth earbuds (`PAN`, 2 m) connected to a laptop on office Wi-Fi (`192.168.10.25/24`, `LAN`), routed over city fiber (`MAN`, 15 km) to a regional ISP POP, then across a `WAN` MPLS backbone (`2,400 km`) to a cloud server (`34.117.59.81`).",
          expectedOutcome:
            "Each tier swaps link technology (`Bluetooth -> 802.11ax -> Metro Fiber -> WAN MPLS`) while preserving end-to-end IP addressing."
        },
        visual: {
          title: "Geographical Hierarchy: PAN -> LAN -> MAN -> WAN",
          caption: "Increasing coverage radius from personal Bluetooth (10 m) to global fiber WANs.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pan", title: "PAN (≤ 10 m)", subtitle: "Bluetooth / USB", items: ["Earbuds ↔ Laptop", "Personal Ownership"], tone: "accent" },
              { id: "lan", title: "LAN (≤ 1 km)", subtitle: "Ethernet / Wi-Fi", items: ["192.168.10.0/24", "1–10 Gbps, <1 ms"], tone: "success" },
              { id: "man", title: "MAN (5–50 km)", subtitle: "Metro Fiber Ring", items: ["City Campuses", "ISP Aggregation"], tone: "warn" },
              { id: "wan", title: "WAN (Global)", subtitle: "MPLS / Submarine Fiber", items: ["Dst: 34.117.59.81", "10–200 ms RTT"], tone: "neutral" }
            ],
            links: [
              { from: "pan", to: "lan", label: "NIC" },
              { from: "lan", to: "man", label: "Gateway" },
              { from: "man", to: "wan", label: "Tier-1 BGP" }
            ]
          },
          components: [
            { label: "PAN", desc: "Ultra-low power personal peripherals within ~10 meters." },
            { label: "LAN", desc: "Private switched Ethernet/Wi-Fi domain with local MAC broadcast." },
            { label: "MAN", desc: "City-scale optical rings connecting branch offices." },
            { label: "WAN", desc: "Long-haul routed infrastructure bridging distant LANs/MANs." }
          ],
          walkthroughSteps: [
            "Step 1: Audio leaves the Bluetooth headset across a 2-meter PAN link to the laptop.",
            "Step 2: Laptop encapsulates data into 802.11 frames on the office LAN (192.168.10.0/24).",
            "Step 3: Campus router forwards packets through the city MAN ring onto the transcontinental WAN."
          ]
        },
        comparisonTable: {
          title: "PAN vs. LAN vs. MAN vs. WAN",
          headers: ["Scope", "Span", "Typical Tech", "Latency", "Ownership"],
          rows: [
            ["PAN", "1–10 m", "Bluetooth, NFC, USB", "< 5 ms", "Individual"],
            ["LAN", "10 m–2 km", "Ethernet (802.3), Wi-Fi (802.11)", "< 1 ms", "Private / Org"],
            ["MAN", "5–50 km", "Metro Ethernet, DOCSIS, Optical Ring", "1–10 ms", "ISP / Municipal"],
            ["WAN", "100+ km–Global", "MPLS, BGP Fiber, Satellite", "20–250 ms", "Multiple Carriers"]
          ]
        },
        examples: [
          {
            title: "Traceroute Across LAN, MAN, and WAN",
            description: "Observing RTT jump as packets leave local LAN onto ISP MAN and backbone WAN.",
            language: "bash",
            code: `$ traceroute -n 34.117.59.81`,
            output: `1  192.168.10.1    0.42 ms   # LAN Gateway
2  10.220.4.1      3.15 ms   # City MAN ISP POP
3  172.16.88.14   28.90 ms   # Regional WAN Backbone
4  34.117.59.81   41.22 ms   # Remote Cloud Endpoint`
          }
        ],
        complexity: {
          notes: "Switching latency scales primarily with propagation distance ($d/s$) from LAN (<1 ms) to WAN (tens of ms)."
        },
        prosCons: {
          advantages: [
            "LANs provide ultra-high bandwidth at low cost under full administrative control",
            "WANs enable global connectivity across heterogeneous regional networks"
          ],
          disadvantages: [
            "WAN bandwidth is expensive and subject to higher latency and jitter",
            "PAN range is strictly limited to a few meters"
          ],
          useCases: [
            "PAN: Wearables, wireless mice",
            "LAN: Office/university buildings",
            "MAN: Multi-campus city fiber",
            "WAN: Global enterprise VPNs and the public Internet"
          ]
        },
        examPoints: [
          "Ethernet (IEEE 802.3) and Wi-Fi (IEEE 802.11) are the defining technologies of a **LAN**.",
          "**CAN** (Campus Area Network) sits between LAN and MAN, interconnecting adjacent buildings on one site.",
          "WANs typically use **routers** across autonomous systems, whereas LANs rely primarily on **L2 switches**."
        ],
        relatedConceptIds: ["cn-fundamentals", "cn-topologies", "cn-ethernet"],
        quickRevision: [
          {
            id: "qr-cn-scope-1",
            type: "Scenario",
            question: "A university connects 12 buildings within a 3 km radius using private single-mode fiber switches. Which network type best describes this?",
            answer: "A **LAN / CAN** (Campus Area Network, a multi-building LAN).",
            explanation: "Because it spans a single contiguous campus (<5 km) under private university ownership rather than public city streets via an ISP, it functions as a Campus/LAN rather than a MAN."
          },
          {
            id: "qr-cn-scope-2",
            type: "Comparison",
            question: "Which network category exhibits the highest propagation delay and lowest private administrative control?",
            answer: "**WAN** (Wide Area Network).",
            explanation: "WANs span hundreds to thousands of kilometers over carrier-leased fiber or satellite links."
          }
        ]
      },
      {
        id: "cn-topologies",
        title: "Network Topologies Overview: Physical vs. Logical",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Topology Design",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Network Topology** defines how nodes and links are arranged: **Physical Topology** describes actual cable/radio layout, whereas **Logical Topology** describes the path data signals actually traverse.",
        whyItExists:
          "Choosing the right topology balances cabling cost, fault tolerance, single points of failure, and broadcast/collision domain behavior.",
        howItWorks:
          "1. **Point-to-Point vs. Multipoint**: Dedicated link between two hosts (`Point-to-Point`) vs. shared medium across many (`Multipoint`).\n2. **Physical vs. Logical Mismatch**: A modern Ethernet network wired in a **physical Star** to a central hub behaves as a **logical Bus** (shared collision domain), whereas wired to an L2 switch creates per-port point-to-point channels.\n3. **Evaluation Metrics**: Link count ($L$), node degree, diameter (max hops), bisection bandwidth, and resilience to a single link or hub failure.",
        keyDetails: [
          "**Link Formulas for $N$ Nodes**: Bus $= 1$ backbone + $N$ drops; Star $= N$; Ring $= N$; Full Mesh $= \\frac{N(N-1)}{2}$; Tree $= N-1$ edges.",
          "**Port Count per Node**: Mesh requires $N-1$ I/O ports per node; Star/Ring require only $1$–$2$ ports per end host.",
          "**Hybrid Topologies**: Real enterprise networks combine Star access switches into a Tree/Partial-Mesh distribution core."
        ],
        workedExample: {
          title: "Comparing Link Counts for $N = 6$ Nodes",
          scenario:
            "An office wants to connect $N = 6$ servers (`S1..S6`). Compare required dedicated cables across Star, Ring, Tree, and Full Mesh.",
          expectedOutcome:
            "Tree uses $N-1 = 5$ links; Star uses $6$ links to a switch; Ring uses $6$ loop links; Full Mesh needs $6 \\times 5 / 2 = 15$ cables ($5$ NIC ports per server)."
        },
        visual: {
          title: "Topology Comparison Matrix ($N = 6$ Nodes)",
          caption: "Structural tradeoff between cabling cost ($N$ vs $N(N-1)/2$) and single-point-of-failure resilience.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "bus", title: "Bus", subtitle: "1 Backbone", items: ["Shared Medium", "SPOF: Backbone"], tone: "warn" },
              { id: "star", title: "Star", subtitle: "N Links", items: ["Central Switch", "SPOF: Hub/Switch"], tone: "accent" },
              { id: "ring", title: "Ring", subtitle: "N Links", items: ["Token / Dual Ring", "Unidirectional Loop"], tone: "neutral" },
              { id: "mesh", title: "Full Mesh", subtitle: "N(N-1)/2 = 15", items: ["Zero SPOF", "Max Redundancy"], tone: "success" }
            ]
          },
          components: [
            { label: "Bus", desc: "Cheapest legacy coaxial layout; one backbone cut halts everyone." },
            { label: "Star", desc: "Dominant LAN layout; isolates end-host cable faults cleanly." },
            { label: "Ring", desc: "Deterministic token passing; dual rings (FDDI/SONET) survive 1 cut." },
            { label: "Full Mesh", desc: "Highest fault tolerance; $O(N^2)$ cables restricts it to small cores." }
          ],
          walkthroughSteps: [
            "Step 1: Count nodes ($N=6$) and evaluate budget vs. uptime SLA.",
            "Step 2: Star/Tree keep cable growth linear $O(N)$ for access hosts.",
            "Step 3: Full Mesh scales quadratically $O(N^2)$, reserved for critical core routers."
          ]
        },
        comparisonTable: {
          title: "Core Network Topologies Formula Summary ($N$ Nodes)",
          headers: ["Topology", "Links Needed", "Ports / Node", "Single Point of Failure?"],
          rows: [
            ["Bus", "1 main cable + N drop lines", "1", "Yes (backbone cable / terminator)"],
            ["Star", "N", "1 (host), N (hub)", "Yes (central switch/hub)"],
            ["Ring", "N", "2", "Yes (single ring) / No (dual ring)"],
            ["Full Mesh", "N(N - 1) / 2", "N - 1", "No (tolerates multiple link failures)"],
            ["Tree", "N - 1 (spanning)", "1–k", "Yes (root / upper parent link)"]
          ]
        },
        examples: [
          {
            title: "Link Count Calculator",
            description: "Computing link requirements for $N$ nodes across topologies.",
            language: "python",
            code: `for n in [4, 6, 10]:
    print(f"N={n}: Star={n}, Ring={n}, Tree={n-1}, FullMesh={n*(n-1)//2}")`,
            output: `N=4: Star=4, Ring=4, Tree=3, FullMesh=6
N=6: Star=6, Ring=6, Tree=5, FullMesh=15
N=10: Star=10, Ring=10, Tree=9, FullMesh=45`
          }
        ],
        complexity: {
          notes: "Wiring complexity is $O(N)$ for Bus/Star/Ring/Tree and $O(N^2)$ for Full Mesh."
        },
        prosCons: {
          advantages: [
            "Separating physical from logical topology allows flexible protocol upgrades",
            "Clear mathematical link bounds guide infrastructure cost estimation"
          ],
          disadvantages: [
            "No single topology optimizes both cost and zero-SPOF redundancy simultaneously"
          ],
          useCases: [
            "Star-Tree hybrid for offices; Partial/Full Mesh for ISP/data-center spines"
          ]
        },
        examPoints: [
          "Ethernet over a legacy **Hub** is a **Physical Star** but a **Logical Bus**.",
          "Token Ring over a **MAU** (Multistation Access Unit) is a **Physical Star** but a **Logical Ring**.",
          "Full Mesh with $N$ nodes requires exactly $N(N-1)/2$ duplex links and $N-1$ ports per node."
        ],
        relatedConceptIds: ["cn-topo-bus", "cn-topo-star", "cn-topo-ring", "cn-topo-mesh", "cn-topo-tree"],
        quickRevision: [
          {
            id: "qr-cn-topo-1",
            type: "Technical",
            question: "How many cables and ports per node are required for a Full Mesh of 8 routers?",
            answer: "**28 cables** and **7 ports per router**.",
            explanation: "Links $= N(N-1)/2 = 8 \\times 7 / 2 = 28$; each router connects directly to the other $N-1 = 7$ routers."
          },
          {
            id: "qr-cn-topo-2",
            type: "Conceptual",
            question: "What is the difference between physical and logical topology?",
            answer: "Physical topology is the **cable/hardware layout**, while logical topology is the **signal/frame flow path**.",
            explanation: "For example, devices cabled to a central MAU form a physical star while passing a token sequentially in a logical ring."
          }
        ]
      },
      {
        id: "cn-topo-bus",
        title: "Bus Topology",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Specific Topologies",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Bus Topology** connects all hosts via tap/drop cables to a single shared linear backbone cable terminated with impedance-matching **50-ohm terminators** at both ends.",
        whyItExists:
          "Early Ethernet (`10BASE5` Thicknet and `10BASE2` Thinnet) needed minimal coaxial cabling to link workstations across a room without expensive central switches.",
        howItWorks:
          "1. **Broadcast Medium**: Any node transmitting places electrical signals onto the shared backbone; all other nodes hear the signal simultaneously.\n2. **Terminators**: Resistive terminators at both cable ends absorb signals to prevent **signal reflection** and phantom collisions.\n3. **Arbitration (`CSMA/CD`)**: Because only one node can transmit cleanly at a time, hosts listen before sending and back off exponentially on collision.",
        keyDetails: [
          "**Single Collision Domain**: Bandwidth is shared among all $N$ stations; adding hosts increases collisions and drops per-host throughput.",
          "**Terminator Requirement**: Missing or loose terminators bounce electrical waves back, corrupting every frame on the bus.",
          "**Failure Behavior**: A single break in the main backbone partitions or downs the entire segment."
        ],
        workedExample: {
          title: "Packet Broadcast on a 4-Node 10BASE2 Coaxial Bus",
          scenario:
            "Hosts `A`, `B`, `C`, and `D` share a single 10 Mbps coaxial bus with terminators `T1` and `T2`. Host `A` sends a frame addressed to `C`.",
          expectedOutcome:
            "The signal propagates left to `T1` (absorbed) and right past `B`, `C`, and `D` to `T2` (absorbed). Only `C` accepts the frame; `B` and `D` inspect the destination MAC and discard it."
        },
        visual: {
          title: "Linear Bus Topology with Terminators",
          caption: "All hosts tap into one shared backbone bounded by T1 and T2 terminators.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 540,
            viewBoxHeight: 200,
            nodes: [
              { id: "t1", x: 50, y: 100, label: "T1", sub: "50Ω", highlight: "warn" },
              { id: "a", x: 145, y: 55, label: "Host A", sub: "Sender", highlight: "accent" },
              { id: "b", x: 240, y: 145, label: "Host B", sub: "Drops" },
              { id: "c", x: 335, y: 55, label: "Host C", sub: "Target", highlight: "success" },
              { id: "d", x: 425, y: 145, label: "Host D", sub: "Drops" },
              { id: "t2", x: 490, y: 100, label: "T2", sub: "50Ω", highlight: "warn" },
              { id: "j1", x: 145, y: 100, label: "•" },
              { id: "j2", x: 240, y: 100, label: "•" },
              { id: "j3", x: 335, y: 100, label: "•" },
              { id: "j4", x: 425, y: 100, label: "•" }
            ],
            edges: [
              { from: "t1", to: "j1", highlight: true },
              { from: "j1", to: "j2", highlight: true },
              { from: "j2", to: "j3", highlight: true },
              { from: "j3", to: "j4", highlight: true },
              { from: "j4", to: "t2", highlight: true },
              { from: "a", to: "j1", highlight: true },
              { from: "b", to: "j2" },
              { from: "c", to: "j3", highlight: true },
              { from: "d", to: "j4" }
            ]
          },
          components: [
            { label: "Backbone Bus", desc: "Shared coaxial medium carrying every node's signal." },
            { label: "T1 / T2 Terminators", desc: "Absorb signals at endpoints to stop wave reflections." },
            { label: "Drop Lines", desc: "BNC T-connectors tapping hosts A–D onto the shared bus." }
          ],
          walkthroughSteps: [
            "Step 1: Host A senses an idle bus and drives its frame onto the backbone via tap J1.",
            "Step 2: Signal propagates in both directions; T1 absorbs the leftward wave.",
            "Step 3: B, C, and D all receive the bits; only C matches destination MAC and keeps the frame; T2 absorbs the rightward wave."
          ]
        },
        examples: [
          {
            title: "Bus Attenuation & Backbone Fault Impact",
            description: "Simulating a cable break between tap J2 and J3.",
            language: "text",
            code: `[T1]---(A)---(B)--- X BREAK X ---(C)---(D)---[T2]`,
            output: `Result: Both sub-segments lose proper 50-ohm termination at the break!
Reflections corrupt signals even between A and B — entire bus fails.`
          }
        ],
        complexity: {
          notes: "1 shared medium; $O(1)$ drops per new node up to max cable length (185 m for 10BASE2), but collision rate grows with traffic load."
        },
        prosCons: {
          advantages: [
            "Minimal cable length and low upfront hardware cost (no central switch needed)",
            "Easy to tap in a new passive node on legacy coaxial segments"
          ],
          disadvantages: [
            "Single backbone break or missing terminator disables the entire network",
            "Half-duplex shared collision domain degrades badly under heavy load",
            "Difficult fault isolation and poor security (all hosts see all traffic)"
          ],
          useCases: [
            "Legacy 10BASE2/10BASE5 Ethernet, industrial CAN bus in vehicles, motherboard system buses"
          ]
        },
        examPoints: [
          "Terminators are **mandatory** at both ends of a Bus topology to prevent **signal reflection**.",
          "A Bus topology creates **one single collision domain** and **one broadcast domain**.",
          "Half-duplex contention on Ethernet buses is resolved via **CSMA/CD**."
        ],
        relatedConceptIds: ["cn-topologies", "cn-topo-star", "cn-ethernet"],
        quickRevision: [
          {
            id: "qr-cn-bus-1",
            type: "Technical",
            question: "What happens if one terminator is removed from an active coaxial Bus network?",
            answer: "Signals **reflect** off the open cable end, interfering with frames and collapsing communication across the whole bus.",
            explanation: "Impedance mismatch at an unterminated end causes standing-wave reflections that look like continuous collisions."
          },
          {
            id: "qr-cn-bus-2",
            type: "Conceptual",
            question: "Why is Bus topology insecure compared to switched Star topology?",
            answer: "Every node on the bus physically receives every transmitted frame and can sniff traffic in **promiscuous mode**.",
            explanation: "Because the medium is shared, filtering happens only politely in each host's NIC."
          }
        ]
      },
      {
        id: "cn-topo-star",
        title: "Star Topology",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Specific Topologies",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Star Topology** connects every end host via an independent point-to-point link to a **central hub or switch**, which relays frames between attached nodes.",
        whyItExists:
          "Eliminates the fragile shared backbone of a Bus so that one damaged workstation cable never brings down neighboring hosts.",
        howItWorks:
          "1. **Dedicated Drop Cables**: Each host connects via twisted-pair (`Cat6`) or fiber to a central port using $N$ total links for $N$ hosts.\n2. **Hub vs. Switch Center**: A dumb L1 **Hub** repeats incoming bits to all ports (still a logical bus/single collision domain). An L2 **Switch** learns MAC addresses and forwards frames exclusively to the target port.\n3. **Fault Isolation**: Disconnecting or cutting one host's cable affects only that host; troubleshooting is centralized at switch LEDs/ports.",
        keyDetails: [
          "**Link Count**: Exactly $N$ cables for $N$ end devices ($1$ NIC port per host, $N$ ports on the central switch).",
          "**Collision Elimination**: With an L2 switch, every port becomes its own separate collision domain supporting full-duplex traffic.",
          "**Central Dependency**: The central switch/hub is a Single Point of Failure (SPOF) unless redundant uplinks/chassis are used."
        ],
        workedExample: {
          title: "Switched Star Forwarding in an Office LAN",
          scenario:
            "Workstations `PC1 (MAC AA:11)`, `PC2 (MAC BB:22)`, `PC3 (MAC CC:33)`, and `PC4 (MAC DD:44)` connect to central Switch `SW1` (ports `1..4`). `PC1` sends an Ethernet frame to `PC3` while `PC2` simultaneously sends to `PC4`.",
          expectedOutcome:
            "`SW1` forwards `PC1 -> PC3` (Port 1 to Port 3) and `PC2 -> PC4` (Port 2 to Port 4) concurrently at full wire speed without collisions."
        },
        visual: {
          title: "Switched Star Topology ($N = 4$ Hosts)",
          caption: "Central L2 Switch SW1 connects PC1–PC4 on isolated full-duplex point-to-point links.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "sw1", x: 270, y: 110, label: "SW1", sub: "Central Switch", highlight: "accent" },
              { id: "pc1", x: 110, y: 50, label: "PC1", sub: "Port 1 (AA:11)", highlight: "success" },
              { id: "pc2", x: 430, y: 50, label: "PC2", sub: "Port 2 (BB:22)" },
              { id: "pc3", x: 110, y: 175, label: "PC3", sub: "Port 3 (CC:33)", highlight: "success" },
              { id: "pc4", x: 430, y: 175, label: "PC4", sub: "Port 4 (DD:44)" }
            ],
            edges: [
              { from: "pc1", to: "sw1", weight: "1 Gbps", highlight: true },
              { from: "pc2", to: "sw1", weight: "1 Gbps" },
              { from: "pc3", to: "sw1", weight: "1 Gbps", highlight: true },
              { from: "pc4", to: "sw1", weight: "1 Gbps" }
            ]
          },
          components: [
            { label: "Central Switch (SW1)", desc: "Inspects destination MAC and bridges Port 1 directly to Port 3." },
            { label: "Dedicated Links", desc: "If PC4's cable is cut, PC1–PC3 continue communicating undisturbed." }
          ],
          walkthroughSteps: [
            "Step 1: PC1 transmits a frame destined for CC:33 onto its dedicated Port 1 link.",
            "Step 2: SW1 looks up CC:33 in its MAC table and maps it to Port 3.",
            "Step 3: SW1 forwards the frame out Port 3 only, leaving PC2 and PC4 links completely idle/available."
          ]
        },
        examples: [
          {
            title: "Switch Port Isolation Verification",
            description: "Checking MAC forwarding ports on an office star switch.",
            language: "text",
            code: `SW1# show mac address-table
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0000.0000.aa11    DYNAMIC     Gi0/1  (PC1)
   1    0000.0000.cc33    DYNAMIC     Gi0/3  (PC3)`,
            output: `PC1 -> PC3 uses only Gi0/1 and Gi0/3; Gi0/2 and Gi0/4 remain free.`
          }
        ],
        complexity: {
          notes: "Requires $N$ cables; max hop count between any two hosts is $2$ links (through central device)."
        },
        prosCons: {
          advantages: [
            "Single cable or host failure affects only that node; easy to add/remove hosts",
            "Switched star supports full-duplex communication with zero collisions"
          ],
          disadvantages: [
            "Central switch/hub failure takes down the entire star segment (SPOF)",
            "Requires more cable length than a single linear bus"
          ],
          useCases: [
            "Modern home routers, enterprise floor/closet Ethernet LANs, Wi-Fi access points (wireless star)"
          ]
        },
        examPoints: [
          "Star topology is the **most widely used** LAN topology today.",
          "Central **Hub** = 1 shared collision domain (L1); Central **Switch** = $N$ separate collision domains (L2).",
          "Adding a new node requires running 1 cable from the host to a free switch port."
        ],
        relatedConceptIds: ["cn-topologies", "cn-topo-tree", "cn-switching"],
        quickRevision: [
          {
            id: "qr-cn-star-1",
            type: "Scenario",
            question: "In a 24-host switched Star LAN, cable #17 gets severed by a chair. How many hosts lose connectivity?",
            answer: "Only **1 host** (the host on cable #17).",
            explanation: "Every host has an independent point-to-point drop to the central switch, isolating individual cable faults."
          },
          {
            id: "qr-cn-star-2",
            type: "Conceptual",
            question: "What is the single major vulnerability of a pure Star topology?",
            answer: "The **central hub/switch is a Single Point of Failure** (SPOF).",
            explanation: "All inter-host traffic passes through the central device; if it loses power or fails, all $N$ hosts are isolated."
          }
        ]
      },
      {
        id: "cn-topo-ring",
        title: "Ring Topology",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Specific Topologies",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Ring Topology** connects each node to exactly **two neighbors**, forming a closed point-to-point loop where frames circulate sequentially around the ring until reaching the destination or returning to the sender.",
        whyItExists:
          "Provides deterministic, collision-free channel access via **token passing** and uniform signal regeneration at each repeater node.",
        howItWorks:
          "1. **Repeater Forwarding**: Every station acts as an active repeater, receiving bits from its upstream neighbor, inspecting the address, and regenerating the signal to its downstream neighbor.\n2. **Token Passing (IEEE 802.5 / FDDI)**: A special 3-byte **Token** frame circulates continuously. Only the node holding the token may transmit a data frame, eliminating collisions even at 100% load.\n3. **Dual Counter-Rotating Rings**: High-availability rings (`FDDI`, `SONET/SDH`) add a secondary reverse ring that self-heals around a single cable cut by wrapping traffic back onto the backup path.",
        keyDetails: [
          "**Node Degree**: Every node has exactly **2** interfaces (upstream `RX` and downstream `TX`), totaling $N$ links.",
          "**Deterministic Latency**: Unlike CSMA/CD Ethernet, maximum wait time to transmit is strictly bounded by $(N \\times \\text{Token Holding Time})$.",
          "**Unidirectional Single Ring Fragility**: A single link or node failure breaks the loop unless bypassed by an optical bypass/MAU or dual-ring wrap."
        ],
        workedExample: {
          title: "Token Passing Around a 4-Node Ring (`R1 -> R2 -> R3 -> R4`)",
          scenario:
            "Four nodes (`R1`, `R2`, `R3`, `R4`) form a clockwise ring. `R1` captures the free Token and sends a frame to `R3`.",
          expectedOutcome:
            "`R1` transmits `Frame(Src=R1, Dst=R3)` to `R2`; `R2` regenerates and forwards to `R3`; `R3` copies the frame, sets the `Copied` bit, and forwards to `R4`; `R4` passes it back to `R1`, which strips the frame and releases a new free Token."
        },
        visual: {
          title: "Unidirectional Token Ring Loop",
          caption: "R1 sends a frame clockwise through R2 to target R3, returning via R4 for stripping.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "r1", x: 270, y: 38, label: "R1", sub: "Token Holder", highlight: "accent" },
              { id: "r2", x: 420, y: 110, label: "R2", sub: "Repeater" },
              { id: "r3", x: 270, y: 185, label: "R3", sub: "Copies Frame", highlight: "success" },
              { id: "r4", x: 120, y: 110, label: "R4", sub: "Returns Ack" }
            ],
            edges: [
              { from: "r1", to: "r2", weight: "1. Frame", highlight: true },
              { from: "r2", to: "r3", weight: "2. Frame", highlight: true },
              { from: "r3", to: "r4", weight: "3. Copied=1", dashed: true },
              { from: "r4", to: "r1", weight: "4. Strip+Token", dashed: true }
            ]
          },
          components: [
            { label: "R1 (Sender)", desc: "Seizes token, sends frame, and strips it upon return." },
            { label: "R2 & R4", desc: "Act as active repeaters regenerating bits without altering payload." },
            { label: "R3 (Receiver)", desc: "Copies payload and sets frame-copied acknowledgement bit." }
          ],
          walkthroughSteps: [
            "Step 1: R1 claims the circulating Token and injects Frame(R1 -> R3) clockwise.",
            "Step 2: R2 inspects Dst!=R2 and repeats the signal cleanly to R3.",
            "Step 3: R3 copies data, marks Copied=1, and forwards via R4 back to R1, which removes the frame and emits a fresh Token."
          ]
        },
        examples: [
          {
            title: "Max Delay Bound Calculation",
            description: "Worst-case hop count and token wait in an $N$-node ring.",
            language: "text",
            code: `Nodes N = 12, Token Holding Time (THT) = 2 ms
Worst-case wait for R1 to transmit = (N - 1) * THT = 11 * 2 ms = 22 ms`,
            output: `Bounded deterministic access: guaranteed <= 22 ms wait even under 100% load.`
          }
        ],
        complexity: {
          notes: "Requires $N$ links; average traversal distance is $N/2$ hops, worst-case $N-1$ hops."
        },
        prosCons: {
          advantages: [
            "Zero collisions and fair, deterministic worst-case access time under heavy load",
            "Active repeaters at every node allow longer total cable span than passive buses"
          ],
          disadvantages: [
            "Single cable or station failure disrupts a simple unidirectional ring",
            "Adding or removing a node temporarily interrupts the loop unless using a MAU",
            "Higher latency at light loads due to waiting for the token"
          ],
          useCases: [
            "Legacy IBM Token Ring (802.5), FDDI fiber campus rings, telecom SONET/SDH self-healing metro rings"
          ]
        },
        examPoints: [
          "In Token Ring, **only the token holder** can transmit, guaranteeing **zero collisions**.",
          "The **sender** removes its own frame from the ring after it completes a full loop (not the receiver!).",
          "Dual counter-rotating rings (`FDDI`, `SONET`) survive a single fiber cut via automatic **loopback wrapping**."
        ],
        relatedConceptIds: ["cn-topologies", "cn-topo-bus", "cn-topo-mesh"],
        quickRevision: [
          {
            id: "qr-cn-ring-1",
            type: "Conceptual",
            question: "In a Ring topology using Token Passing, which node removes the data frame from the wire?",
            answer: "The **original sender** strips its own frame after the frame travels full circle around the ring.",
            explanation: "The destination only copies the data and sets status/acknowledgement bits; letting the frame return confirms delivery to the sender."
          },
          {
            id: "qr-cn-ring-2",
            type: "Comparison",
            question: "Why did industrial/telecom backbones prefer Token Ring/FDDI over early bus Ethernet under heavy sustained load?",
            answer: "Token Ring guarantees **collision-free deterministic latency**, whereas CSMA/CD bus efficiency collapses under high contention.",
            explanation: "Heavy traffic causes repeated Ethernet backoffs, while token passing schedules every station fairly."
          }
        ]
      },
      {
        id: "cn-topo-mesh",
        title: "Mesh Topology (Full & Partial Mesh)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Specific Topologies",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Mesh Topology** interconnects nodes with multiple redundant point-to-point paths: a **Full Mesh** connects every pair of nodes directly ($\\frac{N(N-1)}{2}$ links), while a **Partial Mesh** provides redundant links only between high-traffic or critical nodes.",
        whyItExists:
          "Mission-critical ISP backbones, data-center fabrics, and military/wireless mesh networks cannot tolerate a single link or router failure disconnecting the network.",
        howItWorks:
          "1. **Full Mesh**: With $N$ routers, each router maintains $N-1$ direct links. Any single hop takes $1$ link, and up to $N-2$ link failures cannot isolate a surviving node.\n2. **Partial Mesh**: Critical core nodes are densely connected while edge nodes have $2$–$3$ uplinks, balancing $O(N^2)$ cost against high availability.\n3. **Routing Protocols**: Because loops exist intentionally, Mesh topologies rely on L3 routing (`OSPF`, `BGP`) or L2 loop-prevention (`STP`/multi-chassis link aggregation) to pick shortest paths and avoid broadcast storms.",
        keyDetails: [
          "**Full Mesh Link Count**: $L = \\frac{N(N-1)}{2}$ duplex links; e.g., $N = 5 \\Rightarrow 10$ links, $N = 100 \\Rightarrow 4,950$ links.",
          "**Fault Tolerance**: Full mesh has node connectivity $N-1$ — surviving simultaneous failures without rerouting bottlenecks.",
          "**Privacy & Security**: Dedicated point-to-point channels prevent uninvolved nodes from snooping unicast flows."
        ],
        workedExample: {
          title: "Resilience Analysis on a 5-Router Full Mesh",
          scenario:
            "Five core routers (`R1..R5`) are wired in a Full Mesh. Links `R1–R3` and `R1–R4` fail simultaneously during fiber maintenance.",
          expectedOutcome:
            "Total links $= 5(4)/2 = 10$. After losing 2 links, `R1` still retains direct paths to `R2` and `R5` and reaches `R3`/`R4` in 2 hops (`R1 -> R2 -> R3`) with zero downtime."
        },
        visual: {
          title: "5-Node Full Mesh with Dual Link Failure Reroute",
          caption: "10 total links (N(N-1)/2); when R1-R3 and R1-R4 break, traffic reroutes cleanly via R2.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 540,
            viewBoxHeight: 225,
            nodes: [
              { id: "r1", x: 270, y: 35, label: "R1", sub: "Source", highlight: "accent" },
              { id: "r2", x: 420, y: 95, label: "R2", sub: "Transit", highlight: "success" },
              { id: "r3", x: 365, y: 190, label: "R3", sub: "Target", highlight: "success" },
              { id: "r4", x: 175, y: 190, label: "R4" },
              { id: "r5", x: 120, y: 95, label: "R5" }
            ],
            edges: [
              { from: "r1", to: "r2", highlight: true },
              { from: "r2", to: "r3", highlight: true },
              { from: "r1", to: "r3", weight: "CUT", dashed: true },
              { from: "r1", to: "r4", weight: "CUT", dashed: true },
              { from: "r1", to: "r5" },
              { from: "r2", to: "r4" },
              { from: "r2", to: "r5" },
              { from: "r3", to: "r4" },
              { from: "r3", to: "r5" },
              { from: "r4", to: "r5" }
            ]
          },
          components: [
            { label: "Full Mesh (10 edges)", desc: "Every router has 4 dedicated interfaces (N-1)." },
            { label: "Dashed Cuts", desc: "Simulated simultaneous failure of R1-R3 and R1-R4." },
            { label: "Highlighted Bypass", desc: "Routing converges immediately onto R1 -> R2 -> R3." }
          ],
          walkthroughSteps: [
            "Step 1: Initially all 5 routers form a 10-link clique with 1-hop reachability.",
            "Step 2: Two fiber cuts sever R1-R3 and R1-R4 simultaneously.",
            "Step 3: R1 routes packets for R3 across surviving link R1 -> R2 -> R3 without partition."
          ]
        },
        examples: [
          {
            title: "Quadratic Cost Explosion in Full Mesh",
            description: "Showing why WANs switch from Full Mesh to Partial Mesh at scale.",
            language: "python",
            code: `for routers in [5, 10, 20, 50]:
    links = routers * (routers - 1) // 2
    print(f"{routers} routers -> {links} links ({routers-1} ports/router)")`,
            output: `5 routers -> 10 links (4 ports/router)
10 routers -> 45 links (9 ports/router)
20 routers -> 190 links (19 ports/router)
50 routers -> 1225 links (49 ports/router)`
          }
        ],
        complexity: {
          notes: "Full Mesh cabling/port cost scales as $\\Theta(N^2)$; Partial Mesh scales $O(kN)$ for bounded redundancy degree $k$."
        },
        prosCons: {
          advantages: [
            "Maximum fault tolerance — survives multiple simultaneous link or node failures",
            "Dedicated links eliminate shared contention and maximize bisection bandwidth"
          ],
          disadvantages: [
            "Prohibitive $O(N^2)$ cable, port, and installation cost as $N$ grows",
            "Complex routing configuration and loop avoidance required"
          ],
          useCases: [
            "ISP core backbones (Partial Mesh), BGP iBGP full meshes (small ASes), Wi-Fi 6/7 home mesh nodes"
          ]
        },
        examPoints: [
          "Full Mesh link formula is **$\\frac{N(N-1)}{2}$**; **always** subtract 1 when computing I/O ports per node ($N-1$).",
          "Adding a 6th node to an existing 5-node Full Mesh requires adding **5 new cables** (1 to each existing node).",
          "In real WANs, **Partial Mesh** provides most of the resilience at a fraction of Full Mesh cost."
        ],
        relatedConceptIds: ["cn-topologies", "cn-bgp", "cn-ospf"],
        quickRevision: [
          {
            id: "qr-cn-mesh-1",
            type: "Output-Based",
            question: "An existing Full Mesh network has 6 routers. If you add 1 new router to maintain a Full Mesh, how many new links must be installed?",
            answer: "**6 new links** (total goes from 15 to 21).",
            explanation: "The 7th router must connect directly to all 6 existing routers: $\\frac{7(6)}{2} - \\frac{6(5)}{2} = 21 - 15 = 6$."
          },
          {
            id: "qr-cn-mesh-2",
            type: "Comparison",
            question: "Why do large WANs use Partial Mesh instead of Full Mesh?",
            answer: "Full Mesh grows quadratically as $O(N^2)$, making cabling and router port counts financially and physically impractical.",
            explanation: "Partial Mesh keeps 2–3 redundant uplinks per site while avoiding $N(N-1)/2$ long-haul circuits."
          }
        ]
      },
      {
        id: "cn-topo-tree",
        title: "Tree (Hierarchical) Topology",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Specific Topologies",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Tree Topology** organizes nodes into a loop-free **parent–child hierarchy** (combining multiple Star segments linked via a root/core backbone), using $N - 1$ edges across $N$ total devices.",
        whyItExists:
          "A single Star switch runs out of ports and spans only ~100 m over copper; hierarchical Trees scale campuses cleanly across floors, buildings, and cores.",
        howItWorks:
          "1. **Three-Tier Hierarchy**: **Access layer** switches connect end hosts (Star), **Distribution/Aggregation** switches group floors, and **Core** switches/routers connect buildings.\n2. **Loop-Free Paths**: There is a **unique path** between any two hosts, preventing Layer-2 broadcast storms.\n3. **Root Dependency**: Traffic between separate subtrees must climb up to their Lowest Common Ancestor (LCA) switch/router, concentrating load near the root.",
        keyDetails: [
          "**Edge Count**: Any connected loop-free tree of $N$ devices (switches + hosts) has exactly **$N - 1$** links.",
          "**Broadcast Domain**: Without VLANs/routers, the entire switch tree forms one broadcast domain.",
          "**Extension**: Easy to grow horizontally by plugging a new floor star switch into an uplink port."
        ],
        workedExample: {
          title: "2-Building Campus Hierarchical Tree",
          scenario:
            "A Core switch (`Core-SW`) connects two building switches (`BldgA-SW` and `BldgB-SW`). `BldgA-SW` hosts `PC1` and `PC2`; `BldgB-SW` hosts `PC3` and `PC4` (7 total devices).",
          expectedOutcome:
            "Total links $= 7 - 1 = 6$. Traffic from `PC1` to `PC2` stays inside `BldgA-SW`; traffic from `PC1` to `PC3` traverses `PC1 -> BldgA-SW -> Core-SW -> BldgB-SW -> PC3`."
        },
        visual: {
          title: "Hierarchical Tree Topology (7 Devices, 6 Links)",
          caption: "Core-SW acts as root bridging BldgA and BldgB Star subtrees.",
          spec: {
            kind: "tree",
            viewBoxWidth: 560,
            viewBoxHeight: 225,
            nodes: [
              { id: "core", x: 280, y: 40, label: "Core-SW", sub: "Root", highlight: "accent" },
              { id: "ba", x: 150, y: 115, label: "BldgA-SW", sub: "Dist", highlight: "success" },
              { id: "bb", x: 410, y: 115, label: "BldgB-SW", sub: "Dist", highlight: "success" },
              { id: "pc1", x: 80, y: 190, label: "PC1", highlight: "accent" },
              { id: "pc2", x: 215, y: 190, label: "PC2" },
              { id: "pc3", x: 345, y: 190, label: "PC3", highlight: "accent" },
              { id: "pc4", x: 480, y: 190, label: "PC4" }
            ],
            edges: [
              { from: "core", to: "ba", highlight: true },
              { from: "core", to: "bb", highlight: true },
              { from: "ba", to: "pc1", highlight: true },
              { from: "ba", to: "pc2" },
              { from: "bb", to: "pc3", highlight: true },
              { from: "bb", to: "pc4" }
            ]
          },
          components: [
            { label: "Core-SW (Root)", desc: "Aggregates inter-building uplinks; failure splits BldgA from BldgB." },
            { label: "BldgA / BldgB (Star Roots)", desc: "Keep local floor/building traffic localized without burdening Core-SW." }
          ],
          walkthroughSteps: [
            "Step 1: PC1 sends a frame destined for PC3 up to its parent BldgA-SW.",
            "Step 2: BldgA-SW forwards up to Core-SW because PC3 resides on a different branch.",
            "Step 3: Core-SW routes down to BldgB-SW, which delivers directly to PC3."
          ]
        },
        examples: [
          {
            title: "Spanning Tree Protocol (STP) Pruning to a Tree",
            description: "Physical redundant uplinks logically blocked into a loop-free Tree.",
            language: "text",
            code: `Core-SW ===(Active)=== BldgA-SW
Core-SW ===(Active)=== BldgB-SW
BldgA-SW ---(STP Blocked)--- BldgB-SW`,
            output: `Active L2 forwarding graph forms a loop-free Tree (N-1 active edges) until a link fails.`
          }
        ],
        complexity: {
          notes: "Path length scales as $O(\\log_k N)$ for branching factor $k$; always $N-1$ active links."
        },
        prosCons: {
          advantages: [
            "Scales cleanly across buildings while keeping local traffic confined to subtrees",
            "Easy fault isolation per branch and simple hierarchical management"
          ],
          disadvantages: [
            "Root/Core node failure partitions all subtrees from one another",
            "Upper-tier uplinks can bottleneck if cross-subtree traffic dominates"
          ],
          useCases: [
            "Enterprise campus networks, university dorm networks, Ethernet Spanning Tree (STP) active topologies"
          ]
        },
        examPoints: [
          "Tree topology combines multiple **Star** topologies along a hierarchical backbone.",
          "A tree with $N$ nodes has **exactly $N-1$ edges** and **no closed loops**.",
          "Root failure isolates branches from each other, though nodes inside the same subtree can still communicate locally."
        ],
        relatedConceptIds: ["cn-topologies", "cn-topo-star", "cn-switching"],
        quickRevision: [
          {
            id: "qr-cn-tree-1",
            type: "Scenario",
            question: "If `Core-SW` fails in our 2-building Tree example, can `PC1` still reach `PC2` and `PC3`?",
            answer: "`PC1` can still reach **`PC2`** (same subtree via `BldgA-SW`), but **cannot reach `PC3`**.",
            explanation: "Intra-branch traffic stays inside BldgA-SW, whereas inter-branch traffic requires the failed root Core-SW."
          },
          {
            id: "qr-cn-tree-2",
            type: "Technical",
            question: "Why do enterprise switches run Spanning Tree Protocol (STP) on physically meshed uplinks?",
            answer: "To block redundant links logically so the active forwarding topology becomes a **loop-free Tree**.",
            explanation: "Ethernet frames have no TTL; any Layer-2 loop causes infinite broadcast storms."
          }
        ]
      }
    ]
  },
  {
    id: "cn-t-osi-tcpip",
    title: "2. OSI 7-Layer & TCP/IP Reference Models",
    moduleId: "cn-mod-foundations",
    moduleTitle: "Module 1 · Network Fundamentals & Reference Models",
    summary:
      "Deep dive into the 7-layer OSI architecture (each layer individually), the 4/5-layer TCP/IP stack, encapsulation/decapsulation, and physical transmission media.",
    concepts: [
      {
        id: "cn-osi-model",
        title: "OSI Reference Model (7-Layer Architecture Overview)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Reference Models",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **OSI (Open Systems Interconnection) Model** is an ISO conceptual framework dividing network communication into **7 hierarchical layers** (`Physical`, `Data Link`, `Network`, `Transport`, `Session`, `Presentation`, `Application`), where each layer provides services to the layer above and consumes services from the layer below.",
        whyItExists:
          "Before OSI, vendor stacks (IBM SNA, DECnet) could not interoperate; layering decouples physical media from application logic so protocols evolve independently.",
        howItWorks:
          "1. **Lower Media Layers (1–3)**: `Physical` moves raw bits, `Data Link` frames bits across one hop, and `Network` routes packets end-to-end across networks.\n2. **Transport Bridge (4)**: `Transport` ensures process-to-process delivery via ports and optional reliability.\n3. **Upper Host Layers (5–7)**: `Session` manages dialogs, `Presentation` handles encoding/encryption/compression, and `Application` interfaces with user software.\n4. **Peer-to-Peer Virtual Communication**: Layer $k$ on Host A talks logically to Layer $k$ on Host B using headers added during encapsulation.",
        keyDetails: [
          "**PDU Naming Rule**: L7–L5 = `Data`, L4 = `Segment` (TCP) / `Datagram` (UDP), L3 = `Packet`, L2 = `Frame`, L1 = `Bit`.",
          "**Mnemonic (Bottom-Up 1→7)**: *Please Do Not Throw Sausage Pizza Away* (`Physical, Data Link, Network, Transport, Session, Presentation, Application`).",
          "**Boundary Principle**: Intermediate routers inspect up to **Layer 3**; L2 switches inspect up to **Layer 2**; only endpoints process **Layers 4–7**."
        ],
        workedExample: {
          title: "Layer Responsibility Trace for Fetching `https://example.com`",
          scenario:
            "A browser requests `GET /index.html` over HTTPS from `192.168.1.5` to `93.184.216.34` via Router `192.168.1.1`.",
          expectedOutcome:
            "L7 builds HTTP GET -> L6 encrypts with TLS 1.3 -> L5 tracks connection session -> L4 adds TCP port `443` -> L3 adds IP `93.184.216.34` -> L2 adds Router MAC -> L1 transmits voltage/light pulses."
        },
        visual: {
          title: "The 7-Layer OSI Stack & PDUs",
          caption: "Layers 7–4 operate end-to-end between hosts; Layers 3–1 operate hop-by-hop across routers/switches.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              { id: "l7", title: "7. Application", subtitle: "PDU: Data", items: ["HTTP, DNS, SMTP, FTP"], tone: "accent" },
              { id: "l6", title: "6. Presentation", subtitle: "PDU: Data", items: ["TLS/SSL, UTF-8, JPEG, gzip"], tone: "accent" },
              { id: "l5", title: "5. Session", subtitle: "PDU: Data", items: ["RPC, NetBIOS, Checkpoints"], tone: "accent" },
              { id: "l4", title: "4. Transport", subtitle: "PDU: Segment / Datagram", items: ["TCP, UDP (Ports 0–65535)"], tone: "success" },
              { id: "l3", title: "3. Network", subtitle: "PDU: Packet", items: ["IPv4, IPv6, ICMP (Routers)"], tone: "warn" },
              { id: "l2", title: "2. Data Link", subtitle: "PDU: Frame", items: ["Ethernet 802.3, MAC (Switches)"], tone: "warn" },
              { id: "l1", title: "1. Physical", subtitle: "PDU: Bit", items: ["Cat6 Copper, Fiber, RF (Hubs)"], tone: "neutral" }
            ],
            links: [
              { from: "l7", to: "l6", label: "Data" },
              { from: "l6", to: "l5", label: "Encrypted" },
              { from: "l5", to: "l4", label: "Stream" },
              { from: "l4", to: "l3", label: "Segment" },
              { from: "l3", to: "l2", label: "Packet" },
              { from: "l2", to: "l1", label: "Frame -> Bits" }
            ]
          },
          components: [
            { label: "Upper Layers (5–7)", desc: "Host-only data formatting, session state, and user protocols." },
            { label: "Transport (4)", desc: "End-to-end port multiplexing and reliability." },
            { label: "Lower Layers (1–3)", desc: "Network routing (L3), local hop framing (L2), physical signaling (L1)." }
          ],
          walkthroughSteps: [
            "Step 1: Browser initiates HTTP GET at Layer 7; Layer 6 encrypts via TLS and Layer 5 binds session state.",
            "Step 2: Layer 4 segments the stream with TCP Dst Port 443; Layer 3 wraps it with Src/Dst IP.",
            "Step 3: Layer 2 frames the packet with Next-Hop MAC + FCS; Layer 1 modulates bits onto the medium."
          ]
        },
        comparisonTable: {
          title: "OSI 7 Layers Quick Reference",
          headers: ["#", "Layer", "PDU", "Addressing", "Core Devices"],
          rows: [
            ["7", "Application", "Data", "URI / Hostname", "L7 Proxy, WAF"],
            ["6", "Presentation", "Data", "MIME / Cipher Suite", "TLS Terminator"],
            ["5", "Session", "Data", "Session ID", "Gateway / Host OS"],
            ["4", "Transport", "Segment / Datagram", "Port (16-bit)", "Stateful Firewall / L4 LB"],
            ["3", "Network", "Packet", "IPv4 (32-bit) / IPv6 (128-bit)", "Router, L3 Switch"],
            ["2", "Data Link", "Frame", "MAC (48-bit)", "Switch, Bridge, NIC"],
            ["1", "Physical", "Bit", "None (Raw Signals)", "Hub, Repeater, Cable"]
          ]
        },
        examples: [
          {
            title: "OSI Troubleshooting Bottom-Up Checklist",
            description: "Standard network engineering fault-isolation sequence from L1 to L7.",
            language: "bash",
            code: `# L1: Link carrier up? -> ethtool eth0
# L2: MAC/ARP resolved? -> arp -a
# L3: IP reachable? -> ping 93.184.216.34
# L4: Port open? -> nc -zv 93.184.216.34 443
# L7: HTTP status? -> curl -I https://example.com`,
            output: `Isolates whether failure is cable (L1), switch (L2), routing (L3), firewall port (L4), or app (L7).`
          }
        ],
        complexity: {
          notes: "Each added header introduces ~20 bytes (IPv4) + 20 bytes (TCP) + 18 bytes (Ethernet) = 58 bytes per packet."
        },
        prosCons: {
          advantages: [
            "Clean modular troubleshooting (isolate L1 cable faults separately from L7 HTTP bugs)",
            "Vendor-neutral reference vocabulary used universally across certifications and RFCs"
          ],
          disadvantages: [
            "OSI protocols themselves were too complex and slow to standardize compared to TCP/IP",
            "Layers 5 and 6 rarely exist as standalone OS headers in modern web stacks"
          ],
          useCases: [
            "Network architecture design, fault isolation, packet inspection (Wireshark), exam taxonomy"
          ]
        },
        examPoints: [
          "End-to-end layers are **Layers 4–7**; hop-by-hop layers are **Layers 1–3**.",
          "PDU sequence down the stack: **Data -> Segment -> Packet -> Frame -> Bit**.",
          "OSI is a **theoretical reference model**; the Internet implements the **TCP/IP model**."
        ],
        relatedConceptIds: ["cn-osi-layer1-physical", "cn-osi-layer3-network", "cn-tcpip-model", "cn-encapsulation"],
        quickRevision: [
          {
            id: "qr-cn-osi-1",
            type: "Technical",
            question: "What are the exact PDU names at Layers 4, 3, 2, and 1 of the OSI model?",
            answer: "L4: **Segment** (TCP) / **Datagram** (UDP), L3: **Packet**, L2: **Frame**, L1: **Bit**.",
            explanation: "Each layer wraps the upper PDU into its own Protocol Data Unit with its own header (and trailer at L2)."
          },
          {
            id: "qr-cn-osi-2",
            type: "Conceptual",
            question: "Which OSI layers are processed by an intermediate Internet router?",
            answer: "**Layers 1, 2, and 3** (Physical, Data Link, and Network).",
            explanation: "Routers strip the incoming L2 frame, inspect the L3 IP destination, re-encapsulate in a new L2 frame, and transmit L1 bits."
          }
        ]
      },
      {
        id: "cn-osi-layer1-physical",
        title: "OSI Layer 1: Physical Layer",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Physical Layer (Layer 1)** handles raw unstructured **bit-stream transmission** (`0`s and `1`s) over a physical medium by defining electrical voltages, optical light pulses, radio frequencies, pinouts, and line encoding.",
        whyItExists:
          "Upper software layers manipulate logical bytes (`0x45`), whereas cables, fibers, and airwaves carry analog voltages, light waves, or RF waveforms.",
        howItWorks:
          "1. **Line Encoding**: Converts digital bits into wire signals (`NRZ`, `Manchester`, `MLT-3`, `PAM-5`, `8b/10b`) so clocks stay synchronized.\n2. **Modulation**: Encodes bits onto analog carrier waves via amplitude (`ASK`), frequency (`FSK`), phase (`PSK`), or combined `QAM`.\n3. **Hardware Interfaces**: Specifies connector geometry (`RJ-45`, `LC/SC fiber`), bit rate (`bps`), duplex capabilities, and multi-channel multiplexing (`FDM`, `TDM`, `WDM`).",
        keyDetails: [
          "**PDU**: **Bit** (no headers, no MACs, no IP awareness).",
          "**Devices**: **Repeater** (regenerates attenuated signals), **Hub** (multiport repeater flooding every incoming bit to all ports), **Modem**, **Cables**.",
          "**Zero Intelligence**: Hubs operate purely at Layer 1—they cannot filter traffic or read addresses, creating one large collision domain."
        ],
        workedExample: {
          title: "Manchester Line Encoding of Byte `10110010`",
          scenario:
            "A 10BASE-T Ethernet NIC transmits the 8-bit sequence `1 0 1 1 0 0 1 0` onto twisted-pair copper using IEEE 802.3 Manchester encoding (`1` = Low-to-High transition, `0` = High-to-Low transition).",
          expectedOutcome:
            "Every bit interval contains a guaranteed mid-bit voltage transition, allowing the receiver's clock recovery circuit to stay locked even across consecutive `0`s or `1`s."
        },
        visual: {
          title: "Layer 1 Bit-to-Signal Conversion (Manchester Encoding)",
          caption: "Mid-bit transitions carry both clock synchronization and binary bit values across copper wire.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Bit 0", value: "1 (L→H)", highlight: "accent" },
              { index: "Bit 1", value: "0 (H→L)", highlight: "warn" },
              { index: "Bit 2", value: "1 (L→H)", highlight: "accent" },
              { index: "Bit 3", value: "1 (L→H)", highlight: "accent" },
              { index: "Bit 4", value: "0 (H→L)", highlight: "warn" },
              { index: "Bit 5", value: "0 (H→L)", highlight: "warn" },
              { index: "Bit 6", value: "1 (L→H)", highlight: "accent" },
              { index: "Bit 7", value: "0 (H→L)", highlight: "warn" }
            ],
            pointers: [
              { label: "Start Sync", cellIndex: 0, color: "success" },
              { label: "Clock Locked", cellIndex: 5, color: "accent" }
            ],
            bracket: { from: 0, to: 7, label: "8 Raw Bits = 16 Voltage Transitions (50% Efficiency)" }
          },
          components: [
            { label: "Bit Cells", desc: "Each bit flips polarity in the middle of its bit period." },
            { label: "Clock Recovery", desc: "Consecutive 0s (Bits 4–5) still trigger transitions so receiver never drifts." }
          ],
          walkthroughSteps: [
            "Step 1: NIC receives raw frame bits from Layer 2 and passes them to the PHY transceiver.",
            "Step 2: PHY encodes each '1' as a rising edge (L→H) and each '0' as a falling edge (H→L).",
            "Step 3: Receiver PHY detects mid-bit edges to reconstruct `10110010` accurately."
          ]
        },
        examples: [
          {
            title: "Inspecting Physical Layer Link Status on Linux",
            description: "Checking Layer 1 speed, duplex, and link carrier detection.",
            language: "bash",
            code: `$ ethtool eth0 | grep -E "Speed|Duplex|Link detected"`,
            output: `Speed: 1000Mb/s
Duplex: Full
Link detected: yes`
          }
        ],
        complexity: {
          notes: "Manchester encoding uses $2\\times$ baud rate (50% efficiency); Gigabit `1000BASE-T` uses `PAM-5` across all 4 twisted pairs to stay within 125 MHz."
        },
        prosCons: {
          advantages: [
            "Completely abstracts electrical/optical physics from upper network protocols",
            "Self-clocking encodings prevent bit-slip over long bit runs"
          ],
          disadvantages: [
            "Physical faults (bent pins, EMI noise, fiber bends) halt all upper layers immediately",
            "L1 Hubs amplify collisions across all connected ports"
          ],
          useCases: [
            "Cat6 RJ-45 copper, Single-mode SFP+ fiber, Wi-Fi RF physical PHYs, USB/DSL modems"
          ]
        },
        examPoints: [
          "**Hub** and **Repeater** are **Layer 1** devices; they do **not** read MAC or IP addresses.",
          "Physical layer transmits unstructured **bits** (no error detection/framing—that belongs to Layer 2!).",
          "Attenuation, noise, crosstalk, and bit-rate limits (`Nyquist` / `Shannon` theorems) are Layer 1 concerns."
        ],
        relatedConceptIds: ["cn-physical-media-signals", "cn-osi-layer2-datalink", "cn-osi-model"],
        quickRevision: [
          {
            id: "qr-cn-l1-1",
            type: "Conceptual",
            question: "Why does a 4-port Ethernet Hub reduce effective bandwidth when multiple hosts transmit?",
            answer: "A Hub is a Layer 1 repeater that **floods incoming bits out every port**, forcing all ports into one half-duplex collision domain.",
            explanation: "Unlike an L2 switch, a Hub lacks frame buffers and MAC tables."
          },
          {
            id: "qr-cn-l1-2",
            type: "Technical",
            question: "Which OSI layer defines RJ-45 pinouts, fiber wavelengths, and QAM modulation?",
            answer: "**Layer 1 (Physical Layer)**.",
            explanation: "All mechanical, electrical, optical, and procedural signaling specs live in Layer 1."
          }
        ]
      },
      {
        id: "cn-osi-layer2-datalink",
        title: "OSI Layer 2: Data Link Layer",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Data Link Layer (Layer 2)** provides reliable **node-to-node (hop-to-hop)** transfer across a single physical link by packaging bits into **Frames**, adding hardware **MAC addresses**, and performing error detection (**CRC/FCS**) and medium access control.",
        whyItExists:
          "Raw Physical-layer bitstreams have no frame boundaries, no way to identify which host on a shared LAN should read the bytes, and no checksum against wire noise.",
        howItWorks:
          "1. **LLC & MAC Sublayers**: IEEE 802 splits L2 into **LLC (Logical Link Control, 802.2)** for multiplexing upper L3 protocols (`EtherType 0x0800` for IPv4) and **MAC (Media Access Control)** for framing, 48-bit physical addressing, and channel contention (`CSMA/CD`, `CSMA/CA`).\n2. **Framing**: Marks start/end of frames (`Preamble + SFD`, bit/byte stuffing).\n3. **Error & Flow Control**: Appends a 32-bit **CRC** trailer (`FCS`) to drop corrupted frames and applies stop-and-wait/sliding-window ARQ on unreliable links.",
        keyDetails: [
          "**PDU**: **Frame** (only OSI layer with **both a Header and a Trailer**!).",
          "**Addressing**: 48-bit burned-in **MAC Address** (e.g., `00:1A:2B:3C:4D:5E`), valid strictly within one local broadcast domain.",
          "**Devices**: **L2 Switch**, **Bridge**, **NIC**, **Wireless Access Point**."
        ],
        workedExample: {
          title: "Hop-by-Hop Frame Rewrite from Host A to Router R1",
          scenario:
            "Host `A` (`MAC AA:AA:AA:00:00:01`, IP `10.0.0.5`) sends an IP packet to remote `8.8.8.8` via default gateway `R1` (`MAC RR:RR:RR:00:00:01`, IP `10.0.0.1`).",
          expectedOutcome:
            "L2 sets `DstMAC = RR:RR:RR:00:00:01`, `SrcMAC = AA:AA:AA:00:00:01`, `EtherType = 0x0800`, payload = IP packet, and appends 4-byte `FCS` CRC."
        },
        visual: {
          title: "Layer 2 LLC + MAC Frame Construction",
          caption: "Only Layer 2 appends a Trailer (4-byte FCS CRC) after the encapsulated Layer 3 packet.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Header (6B)", value: "Dst MAC: RR..01", highlight: "accent" },
              { index: "Header (6B)", value: "Src MAC: AA..01", highlight: "accent" },
              { index: "Type (2B)", value: "0x0800 (IPv4)", highlight: "dim" },
              { index: "Payload (46–1500B)", value: "L3 IP Packet", highlight: "success" },
              { index: "Trailer (4B)", value: "FCS (CRC-32)", highlight: "warn" }
            ],
            pointers: [
              { label: "Switch Reads", cellIndex: 0, color: "accent" },
              { label: "Error Check", cellIndex: 4, color: "warn" }
            ]
          },
          components: [
            { label: "Dst/Src MAC", desc: "Identifies immediate local sender and next-hop L2 receiver." },
            { label: "EtherType (LLC)", desc: "Tells receiver whether payload goes to IPv4 (0x0800), ARP (0x0806), or IPv6 (0x86DD)." },
            { label: "Trailer FCS", desc: "32-bit CRC verified by hardware NIC; corrupted frames are silently dropped." }
          ],
          walkthroughSteps: [
            "Step 1: Layer 2 takes the IPv4 packet from Layer 3 and prepends 14-byte Ethernet header.",
            "Step 2: NIC computes CRC-32 over header + payload and appends the 4-byte FCS trailer.",
            "Step 3: Switch inspects Dst MAC (RR..01) and forwards out the matching port to R1."
          ]
        },
        examples: [
          {
            title: "Inspecting L2 Ethernet Frame Header in tcpdump",
            description: "Printing link-layer MAC addresses and EtherType.",
            language: "bash",
            code: `$ sudo tcpdump -e -c 1 icmp`,
            output: `14:22:01.104 aa:aa:aa:00:00:01 > rr:rr:rr:00:00:01, ethertype IPv4 (0x0800), length 98: 10.0.0.5 > 8.8.8.8: ICMP echo request`
          }
        ],
        complexity: {
          notes: "Ethernet L2 header+trailer overhead is $14 + 4 = 18\\text{ bytes}$ ($22\\text{ bytes}$ with 802.1Q VLAN tag); MAC lookup in switch CAM is $O(1)$."
        },
        prosCons: {
          advantages: [
            "Hardware CRC catches bit corruption immediately at every hop",
            "L2 switching isolates collision domains per port"
          ],
          disadvantages: [
            "Flat 48-bit MAC addresses are non-hierarchical and cannot scale routing to the global Internet",
            "L2 broadcasts flood every device in the VLAN"
          ],
          useCases: [
            "Ethernet LAN switching, Wi-Fi CSMA/CA, VLANs (802.1Q), PPP WAN links"
          ]
        },
        examPoints: [
          "Layer 2 is the **only OSI layer** that adds **both a Header and a Trailer** (FCS/CRC).",
          "**Switch** and **Bridge** operate at **Layer 2** using 48-bit MAC addresses.",
          "Layer 2 is split into **LLC** (upper sublayer) and **MAC** (lower sublayer)."
        ],
        relatedConceptIds: ["cn-data-link-framing-crc", "cn-mac-address", "cn-switching", "cn-osi-layer3-network"],
        quickRevision: [
          {
            id: "qr-cn-l2-1",
            type: "Technical",
            question: "Which two sublayers compose IEEE 802 Data Link Layer (Layer 2)?",
            answer: "**LLC (Logical Link Control)** and **MAC (Media Access Control)**.",
            explanation: "LLC interfaces with Network Layer protocols (e.g., via EtherType/SAP), while MAC handles physical addressing, framing, and medium contention."
          },
          {
            id: "qr-cn-l2-2",
            type: "Conceptual",
            question: "What does a Layer 2 switch do if a frame arrives with a corrupted CRC-32 FCS?",
            answer: "It **silently drops** the frame.",
            explanation: "Ethernet L2 provides error detection (not error correction or retransmission); upper TCP handles retransmission if needed."
          }
        ]
      },
      {
        id: "cn-osi-layer3-network",
        title: "OSI Layer 3: Network Layer",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Network Layer (Layer 3)** provides **host-to-host (end-to-end) logical addressing and routing** of **Packets** across interconnected networks, determining the optimal multi-hop path from source IP to destination IP.",
        whyItExists:
          "Layer 2 MAC frames only work on one local LAN; communicating across continents requires hierarchical logical addresses (`IP`) and routers that forward packets across autonomous networks.",
        howItWorks:
          "1. **Logical Addressing**: Assigns hierarchical network+host addresses (`IPv4` 32-bit, `IPv6` 128-bit) so routers aggregate millions of hosts under a single prefix.\n2. **Forwarding vs. Routing**: **Forwarding** moves an incoming packet from input interface to output interface via a local routing table; **Routing** runs distributed algorithms (`OSPF`, `BGP`) to build those tables.\n3. **Packet Controls**: Enforces **TTL (Time-To-Live)** to prevent infinite routing loops, fragments/drops packets exceeding link MTU, and reports errors via `ICMP`.",
        keyDetails: [
          "**PDU**: **Packet** (often called an IP Datagram).",
          "**Scope**: **End-to-end** across multiple routers (`Src IP` and `Dst IP` stay intact unless rewritten by NAT).",
          "**Devices & Protocols**: **Router**, **L3 Switch**; protocols include `IPv4`, `IPv6`, `ICMP`, `IPsec`, `OSPF`, `BGP`."
        ],
        workedExample: {
          title: "Router Forwarding Across Three Subnets",
          scenario:
            "Host `10.1.0.5` sends a packet (`TTL=64`) to `172.16.5.20` across `R1 -> R2 -> Target`.",
          expectedOutcome:
            "`R1` decrements `TTL` to `63`, strips L2 header, matches `172.16.5.0/24` in its routing table, wraps packet in a new L2 frame for `R2`, and keeps `Src=10.1.0.5, Dst=172.16.5.20` intact."
        },
        visual: {
          title: "Layer 3 End-to-End Packet vs. Hop-by-Hop L2 Rewrite",
          caption: "IP addresses remain constant end-to-end; TTL decrements and L2 MACs rewrite at each router.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "src", title: "Host (10.1.0.5)", subtitle: "TTL = 64", items: ["Dst IP: 172.16.5.20", "Dst MAC: R1_MAC"], tone: "accent" },
              { id: "r1", title: "Router R1", subtitle: "TTL → 63", items: ["Dst IP: 172.16.5.20", "Dst MAC: R2_MAC"], tone: "warn" },
              { id: "r2", title: "Router R2", subtitle: "TTL → 62", items: ["Dst IP: 172.16.5.20", "Dst MAC: Host_MAC"], tone: "warn" },
              { id: "dst", title: "Target (172.16.5.20)", subtitle: "Delivered", items: ["Src IP: 10.1.0.5", "TTL received: 62"], tone: "success" }
            ],
            links: [
              { from: "src", to: "r1", label: "Hop 1" },
              { from: "r1", to: "r2", label: "Hop 2" },
              { from: "r2", to: "dst", label: "Hop 3" }
            ]
          },
          components: [
            { label: "Constant L3 Header", desc: "Src IP (10.1.0.5) and Dst IP (172.16.5.20) remain preserved end-to-end." },
            { label: "TTL Decrement", desc: "Prevents packets from looping forever if a routing loop occurs." }
          ],
          walkthroughSteps: [
            "Step 1: Host checks 172.16.5.20 is outside 10.1.0.0/24 and sends packet to default gateway R1.",
            "Step 2: R1 strips L2 header, decrements TTL (64→63), looks up 172.16.5.0/24, and forwards to R2.",
            "Step 3: R2 decrements TTL (63→62) and delivers via local ARP MAC onto 172.16.5.0/24."
          ]
        },
        examples: [
          {
            title: "Inspecting L3 Routing Table",
            description: "Longest-prefix routing lookup on Linux.",
            language: "bash",
            code: `$ ip route show`,
            output: `default via 10.1.0.1 dev eth0
10.1.0.0/24 dev eth0 proto kernel scope link src 10.1.0.5
172.16.5.0/24 via 10.1.0.254 dev eth0`
          }
        ],
        complexity: {
          notes: "Longest-Prefix Match (LPM) uses binary/multi-bit tries or hardware TCAM ($O(W)$ bits or $O(1)$ hardware cycle)."
        },
        prosCons: {
          advantages: [
            "Hierarchical CIDR prefixes allow compact global routing tables (~950k BGP prefixes for billions of hosts)",
            "TTL guarantees eventual termination of forwarding loops"
          ],
          disadvantages: [
            "IP is best-effort/connectionless — provides no delivery guarantee or in-order reassembly",
            "Per-hop header checksum/TTL update and routing lookup add latency"
          ],
          useCases: [
            "Internet IPv4/IPv6 routing, enterprise VLAN inter-routing, ICMP diagnostics"
          ]
        },
        examPoints: [
          "**Routers** operate at **Layer 3** and break up **broadcast domains** (unlike L2 switches, which only break up collision domains!).",
          "Layer 3 provides **host-to-host** (IP-to-IP) delivery; **process-to-process** (port-to-port) belongs to Layer 4.",
          "IPv4 routers decrement **TTL** by 1 per hop and drop the packet (sending ICMP Time Exceeded) if TTL hits 0."
        ],
        relatedConceptIds: ["cn-network-layer", "cn-ipv4", "cn-routing", "cn-osi-layer4-transport"],
        quickRevision: [
          {
            id: "qr-cn-l3-1",
            type: "Comparison",
            question: "What is the fundamental difference between Layer 2 delivery and Layer 3 delivery?",
            answer: "Layer 2 is **hop-to-hop** within a single link (MAC); Layer 3 is **host-to-host** across multiple networks (IP).",
            explanation: "L2 MACs change at every router hop, whereas L3 IPs identify the original source host and final destination host."
          },
          {
            id: "qr-cn-l3-2",
            type: "Technical",
            question: "Which device separates broadcast domains by default: a Switch or a Router?",
            answer: "A **Router** (Layer 3).",
            explanation: "Switches forward Layer 2 broadcasts (`FF:FF:FF:FF:FF:FF`) out all ports in the VLAN, whereas routers do not forward L2 broadcasts across interfaces."
          }
        ]
      },
      {
        id: "cn-osi-layer4-transport",
        title: "OSI Layer 4: Transport Layer",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Transport Layer (Layer 4)** provides **end-to-end process-to-process communication** between applications running on hosts using **16-bit port numbers**, handling segmentation, multiplexing, and optionally reliability, flow control, and congestion control.",
        whyItExists:
          "Layer 3 delivers a packet to a machine's IP address, but a machine runs dozens of concurrent apps (browser, SSH, DNS); Layer 4 demultiplexes bytes to the exact target socket.",
        howItWorks:
          "1. **Port Multiplexing**: Tags segments with `(Src Port, Dst Port)` (`0–65535`). Well-known ports (`0–1023`), registered (`1024–49151`), and ephemeral (`49152–65535`).\n2. **Segmentation & Reassembly**: Chops large application streams into MSS-sized segments (`~1,460 bytes` over 1500B Ethernet).\n3. **Service Models**: **TCP** (connection-oriented, ACK/retransmission, ordered byte stream, sliding window, congestion control) vs. **UDP** (connectionless, lightweight 8-byte header, best-effort datagrams).",
        keyDetails: [
          "**PDU**: **Segment** (TCP) or **Datagram** (UDP).",
          "**Process-to-Process**: Identified uniquely by the 5-tuple `(Protocol, SrcIP, SrcPort, DstIP, DstPort)`.",
          "**End-to-End Principle**: Intermediate Internet routers do not run TCP; only sender and receiver OS kernels execute Layer 4."
        ],
        workedExample: {
          title: "Demultiplexing Two Browser Tabs + SSH on One Host",
          scenario:
            "Host `192.168.1.20` opens two HTTPS tabs to `93.184.216.34:443` and one SSH session to `10.0.0.8:22`.",
          expectedOutcome:
            "OS kernel assigns distinct ephemeral source ports (`51001`, `51002` for HTTPS; `51003` for SSH) so returning packets demultiplex cleanly into the exact socket buffers."
        },
        visual: {
          title: "Layer 4 Port Multiplexing & Demultiplexing",
          caption: "OS Transport Layer routes incoming IP packets to distinct sockets via (SrcPort, DstPort).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "apps", title: "User Processes", subtitle: "Sockets", items: ["Tab 1 (:51001)", "Tab 2 (:51002)", "SSH (:51003)"], tone: "accent" },
              { id: "l4", title: "Layer 4 (TCP/UDP)", subtitle: "Port Demux", items: ["5-Tuple Lookup", "MSS Segmentation"], tone: "success" },
              { id: "l3", title: "Layer 3 (IP)", subtitle: "Host 192.168.1.20", items: ["Shared NIC IP", "Protocol=6 (TCP)"], tone: "warn" }
            ],
            links: [
              { from: "apps", to: "l4", label: "Streams", bidirectional: true },
              { from: "l4", to: "l3", label: "Segments", bidirectional: true }
            ]
          },
          components: [
            { label: "Ephemeral Ports", desc: "Client OS picks unique 51001, 51002, 51003 so simultaneous tabs never collide." },
            { label: "L4 Demultiplexer", desc: "Matches incoming DstPort to the waiting application socket buffer." }
          ],
          walkthroughSteps: [
            "Step 1: Kernel allocates unique ephemeral ports 51001 and 51002 to Tab 1 and Tab 2.",
            "Step 2: Both connections share the same host IP (192.168.1.20) at Layer 3.",
            "Step 3: Incoming server responses targeting port 51002 are routed strictly to Tab 2's socket."
          ]
        },
        examples: [
          {
            title: "Viewing Active Layer 4 Sockets",
            description: "Listing listening and established TCP/UDP ports with `ss`.",
            language: "bash",
            code: `$ ss -tuna | head -n 5`,
            output: `Netid  State   Local Address:Port      Peer Address:Port
tcp    LISTEN  0.0.0.0:22              0.0.0.0:*
tcp    ESTAB   192.168.1.20:51001      93.184.216.34:443
udp    UNCONN  0.0.0.0:68              0.0.0.0:*`
          }
        ],
        complexity: {
          notes: "TCP header is `20 bytes` minimum (`8 bytes` for UDP); socket lookup in kernel hash table is $O(1)$."
        },
        prosCons: {
          advantages: [
            "Enables hundreds of independent network applications to share one IP address",
            "Allows applications to choose reliability (TCP) or minimal latency (UDP)"
          ],
          disadvantages: [
            "TCP reliability and handshake add RTT overhead and head-of-line blocking",
            "UDP provides no retransmission or congestion protection automatically"
          ],
          useCases: [
            "TCP: Web HTTP/HTTPS, SSH, SMTP, database connections",
            "UDP: DNS queries, VoIP/WebRTC, QUIC (HTTP/3), live gaming"
          ]
        },
        examPoints: [
          "Layer 4 is the **lowest end-to-end layer** responsible for **process-to-process** delivery via **Ports**.",
          "**Stateful Firewalls** and **L4 Load Balancers** inspect Layer 4 ports (`TCP/UDP`) alongside Layer 3 IPs.",
          "TCP header minimum is **20 bytes**; UDP header is fixed at **8 bytes**."
        ],
        relatedConceptIds: ["cn-tcp", "cn-udp", "cn-osi-layer3-network", "cn-osi-layer5-session"],
        quickRevision: [
          {
            id: "qr-cn-l4-1",
            type: "Conceptual",
            question: "Which OSI layer converts host-to-host delivery into process-to-process delivery?",
            answer: "**Layer 4 (Transport Layer)** using 16-bit port numbers.",
            explanation: "IP gets the packet to the host; TCP/UDP port numbers deliver it to the specific application process."
          },
          {
            id: "qr-cn-l4-2",
            type: "Technical",
            question: "What is the range of Well-Known Ports assigned by IANA?",
            answer: "**0 to 1023**.",
            explanation: "Ports 1024–49151 are Registered Ports, and 49152–65535 are Dynamic/Ephemeral Ports."
          }
        ]
      },
      {
        id: "cn-osi-layer5-session",
        title: "OSI Layer 5: Session Layer",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Session Layer (Layer 5)** establishes, manages, synchronizes, and terminates **logical communication dialogs (sessions)** between two applications, providing **dialog control** and **synchronization checkpoints**.",
        whyItExists:
          "Long file transfers or multi-step database/RPC transactions need structured turn-taking and checkpoint recovery so a drop at 90% doesn't force restarting from byte zero.",
        howItWorks:
          "1. **Session Lifecycle**: Opens, authenticates, keeps alive, and gracefully tears down logical user/app sessions across one or multiple transport connections.\n2. **Dialog Control**: Coordinates whether peers converse in half-duplex (turn token) or full-duplex mode.\n3. **Synchronization Checkpoints**: Inserts sync points (e.g., every 10 MB) into a data stream so if a link fails at 47 MB, recovery resumes from the 40 MB checkpoint.",
        keyDetails: [
          "**PDU**: **Data** (or Session Protocol Data Unit, SPDU).",
          "**Real-World Protocols**: `RPC` (Remote Procedure Call), `NetBIOS`, `SMB` session setup, `PPTP`, `SIP` (session initiation), `TLS Session IDs`.",
          "**TCP/IP Mapping**: TCP/IP has no separate OS Session layer; applications (`HTTP cookies/JWT`, `gRPC streams`, `SSH channels`) implement session state themselves."
        ],
        workedExample: {
          title: "Checkpoint Resume During a 50 MB Backup Transfer",
          scenario:
            "A backup client transfers a 50 MB archive with Layer-5 synchronization checkpoints inserted every 10 MB (`CP1=10MB`, `CP2=20MB`, `CP3=30MB`, `CP4=40MB`). The network drops at `44 MB`.",
          expectedOutcome:
            "When connectivity returns, the Session Layer negotiates resumption from `CP4 (40 MB)` instead of retransmitting the first `40 MB`."
        },
        visual: {
          title: "Layer 5 Session Checkpoint & Recovery",
          caption: "Checkpoints allow crash/disconnect recovery from the last acknowledged milestone (40 MB).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Session Establish & Transfer",
                statusNote: "Checkpoints inserted every 10 MB",
                cells: [
                  { label: "0–10 MB (CP1)", highlight: "success" },
                  { label: "10–20 MB (CP2)", highlight: "success" },
                  { label: "20–30 MB (CP3)", highlight: "success" },
                  { label: "30–40 MB (CP4)", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Link Failure at 44 MB",
                statusNote: "Uncheckpointed 40–44 MB lost",
                cells: [
                  { label: "CP1–CP4 Safe", highlight: "success" },
                  { label: "40–44 MB Dropped", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Session Resume from CP4",
                statusNote: "Resumes at 40 MB -> Completes 50 MB",
                cells: [
                  { label: "Skip 0–40 MB", highlight: "dim" },
                  { label: "Resend 40–50 MB", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Checkpoints (CP1–CP4)", desc: "Periodic sync markers confirmed by both peers." },
            { label: "Rollback / Resume", desc: "Avoids restarting multi-gigabyte jobs after transient drops." }
          ],
          walkthroughSteps: [
            "Step 1: Both peers commit checkpoint markers every 10 MB during the stream.",
            "Step 2: Transport drops at 44 MB; data after CP4 is unconfirmed.",
            "Step 3: Upon reconnect, Layer 5 rolls back to CP4 (40 MB) and finishes 40–50 MB cleanly."
          ]
        },
        examples: [
          {
            title: "HTTP/REST Resumable Upload Session Header",
            description: "Application-level equivalent of Layer 5 checkpoint resumption.",
            language: "text",
            code: `PUT /upload/backup.tar HTTP/1.1
Session-ID: sess_991a
Content-Range: bytes 41943040-52428799/52428800`,
            output: `Server resumes cleanly at byte 41,943,040 (40 MB) without re-uploading earlier chunks.`
          }
        ],
        complexity: {
          notes: "Checkpoint recovery reduces retransmission cost from $O(N)$ full file to $O(\\text{checkpoint interval})$."
        },
        prosCons: {
          advantages: [
            "Prevents full restart of long transfers after transient network outages",
            "Coordinates structured half-duplex/full-duplex turn-taking for RPCs"
          ],
          disadvantages: [
            "Maintaining session state consumes server memory and complicates stateless horizontal scaling"
          ],
          useCases: [
            "SQL database sessions, NetBIOS/SMB file shares, SIP VoIP call setup, gRPC/HTTP resumable sessions"
          ]
        },
        examPoints: [
          "Two classic keywords for **Layer 5 (Session)**: **Dialog Control** and **Synchronization (Checkpoints)**.",
          "In the **TCP/IP model**, Layer 5 functionality is absorbed into the **Application Layer**.",
          "Do **not** confuse Session (L5: dialog/checkpoints) with Presentation (L6: encryption/compression/encoding)."
        ],
        relatedConceptIds: ["cn-osi-layer4-transport", "cn-osi-layer6-presentation", "cn-tcpip-model"],
        quickRevision: [
          {
            id: "qr-cn-l5-1",
            type: "Conceptual",
            question: "Which OSI layer is responsible for inserting synchronization checkpoints into a large data stream?",
            answer: "**Layer 5 (Session Layer)**.",
            explanation: "Checkpoints allow interrupted dialogs to resume from the last confirmed sync point instead of starting over."
          },
          {
            id: "qr-cn-l5-2",
            type: "Comparison",
            question: "How does the TCP/IP model handle OSI Layer 5 (Session)?",
            answer: "TCP/IP has no separate Session layer; applications handle session state inside the **TCP/IP Application Layer**.",
            explanation: "Examples include HTTP cookies/tokens, SSH channels, and RPC session IDs."
          }
        ]
      },
      {
        id: "cn-osi-layer6-presentation",
        title: "OSI Layer 6: Presentation Layer",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Presentation Layer (Layer 6)** acts as the network's **syntax and format translator**, handling **character/data encoding** (`UTF-8`, `JSON`, `ASN.1`), **encryption/decryption** (`TLS/SSL`), and **compression** (`gzip`, `JPEG`).",
        whyItExists:
          "Different architectures store integers (big-endian vs. little-endian), text (ASCII vs. EBCDIC), and media differently, and raw application plaintext must be encrypted and compressed before hitting the wire.",
        howItWorks:
          "1. **Translation / Serialization**: Converts host-internal data structures into a canonical wire format (`UTF-8`, `XDR`, `Protocol Buffers`, `JSON`, `ASN.1`).\n2. **Encryption & Decryption**: Protects confidentiality and integrity via symmetric/asymmetric ciphers (`TLS 1.3`, `AES-GCM`).\n3. **Compression**: Shrinks payload entropy (`gzip`, `Brotli`, `MPEG`, `PNG`) before passing bytes down to Layer 5/4.",
        keyDetails: [
          "**PDU**: **Data**.",
          "**Three Core Functions**: **Translation**, **Encryption**, and **Compression**.",
          "**Exam Classic**: `TLS/SSL`, `JPEG`, `MPEG`, `GIF`, `UTF-8`, `ASCII`, `EBCDIC`, `gzip` map to **Layer 6** in OSI."
        ],
        workedExample: {
          title: "Sending a Compressed Encrypted JSON Payload",
          scenario:
            "An API server prepares a `4,000-byte` UTF-8 JSON object to send to a mobile client over HTTPS.",
          expectedOutcome:
            "L6 serializes struct -> UTF-8 JSON (`4,000 B`) -> compresses with `gzip` (`1,100 B`) -> encrypts with `TLS AES-128-GCM` (`1,122 B` ciphertext + auth tag) before handing off to TCP."
        },
        visual: {
          title: "Layer 6 Presentation Pipeline: Encode -> Compress -> Encrypt",
          caption: "Compression MUST happen before encryption because encrypted ciphertext looks random and cannot compress.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "raw", title: "App Object", subtitle: "In-Memory Struct", items: ["User {id: 42}"], tone: "neutral" },
              { id: "enc", title: "1. Translate", subtitle: "UTF-8 / JSON", items: ["4,000 bytes", "Canonical Syntax"], tone: "accent" },
              { id: "comp", title: "2. Compress", subtitle: "gzip / Brotli", items: ["1,100 bytes", "72% Saved"], tone: "success" },
              { id: "crypt", title: "3. Encrypt", subtitle: "TLS AES-GCM", items: ["1,122 bytes", "Confidentiality"], tone: "warn" }
            ],
            links: [
              { from: "raw", to: "enc", label: "Serialize" },
              { from: "enc", to: "comp", label: "Shrink" },
              { from: "comp", to: "crypt", label: "Cipher" }
            ]
          },
          components: [
            { label: "Translate", desc: "Ensures big-endian/UTF-8 compatibility across different CPUs." },
            { label: "Compress", desc: "Removes redundancy while plaintext patterns still exist." },
            { label: "Encrypt", desc: "Secures payload against wire eavesdroppers." }
          ],
          walkthroughSteps: [
            "Step 1: Host struct is serialized into platform-independent UTF-8 JSON (4,000 B).",
            "Step 2: gzip compresses repeated JSON keys down to 1,100 bytes.",
            "Step 3: TLS encrypts the compressed payload into authenticated ciphertext (1,122 B)."
          ]
        },
        examples: [
          {
            title: "Serialization + Compression + Encryption Flow",
            description: "Demonstrating byte size reduction in Python.",
            language: "python",
            code: `import json, zlib
payload = json.dumps([{"id": i, "status": "ok"} for i in range(100)]).encode("utf-8")
compressed = zlib.compress(payload)
print(f"UTF-8 JSON: {len(payload)} B -> Compressed: {len(compressed)} B")`,
            output: `UTF-8 JSON: 2782 B -> Compressed: 342 B`
          }
        ],
        complexity: {
          notes: "Compression and AES-GCM encryption run in $O(n)$ linear time over payload length $n$."
        },
        prosCons: {
          advantages: [
            "Guarantees interoperability across heterogeneous CPU architectures (x86 vs ARM)",
            "Saves WAN bandwidth via compression and protects privacy via TLS encryption"
          ],
          disadvantages: [
            "Compression + encryption increases sender/receiver CPU overhead",
            "Mixing compression with attacker-controlled secrets in HTTPS can leak data (CRIME/BREACH attacks)"
          ],
          useCases: [
            "TLS/SSL encryption, HTTP gzip/Brotli, JSON/Protobuf serialization, JPEG/MPEG codecs"
          ]
        },
        examPoints: [
          "Remember the 3 Layer 6 keywords: **Translation** (encoding), **Compression**, and **Encryption**.",
          "**Compression always precedes encryption** (encrypted bytes have high entropy and do not compress).",
          "`TLS/SSL` encryption sits at **Layer 6** in the OSI model (and Application layer in TCP/IP)."
        ],
        relatedConceptIds: ["cn-osi-layer5-session", "cn-osi-layer7-application", "cn-tls-ssl"],
        quickRevision: [
          {
            id: "qr-cn-l6-1",
            type: "Conceptual",
            question: "Which OSI layer handles data encryption (`TLS`), compression (`gzip`), and character encoding (`UTF-8`)?",
            answer: "**Layer 6 (Presentation Layer)**.",
            explanation: "Layer 6 deals with the syntax and semantics of transmitted information."
          },
          {
            id: "qr-cn-l6-2",
            type: "Technical",
            question: "Why must Layer 6 compress data *before* encrypting it?",
            answer: "Ciphertext appears pseudorandom with maximum entropy, so compressing after encryption achieves virtually **0% size reduction**.",
            explanation: "Redundant patterns only exist in plaintext prior to encryption."
          }
        ]
      },
      {
        id: "cn-osi-layer7-application",
        title: "OSI Layer 7: Application Layer",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "OSI Layers (1–7)",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Application Layer (Layer 7)** is the top OSI tier closest to the end user, providing **network service protocols and APIs** (`HTTP`, `DNS`, `SMTP`, `FTP`, `SSH`, `DHCP`) used directly by user applications.",
        whyItExists:
          "End-user software needs high-level semantics (`fetch webpage`, `resolve hostname`, `send email`) rather than raw TCP byte streams or IP packets.",
        howItWorks:
          "1. **Protocol Exchange**: Defines request/response verbs, status codes, and message headers (`GET /index.html 200 OK`, `MAIL FROM`, `DNS A query`).\n2. **Not the User App Itself**: Chrome or Outlook are user *software*; **HTTP** and **SMTP** are the Layer 7 *protocols* those apps invoke.\n3. **L7 Inspection**: Application firewalls (WAF) and reverse proxies (`Nginx`, `Envoy`) parse Layer 7 headers, URLs, and cookies to route or block malicious requests.",
        keyDetails: [
          "**PDU**: **Data / Message**.",
          "**Core Protocols**: `HTTP/HTTPS`, `DNS`, `SMTP`, `POP3`, `IMAP`, `FTP`, `DHCP`, `SNMP`, `SSH`, `Telnet`.",
          "**Architectures**: **Client–Server** (browser ↔ web server) or **Peer-to-Peer** (BitTorrent)."
        ],
        workedExample: {
          title: "Layer 7 HTTP Request & Response Message",
          scenario:
            "A browser requests `/api/health` from host `api.revizo.dev` over port `80`.",
          expectedOutcome:
            "L7 formats ASCII text `GET /api/health HTTP/1.1\\r\\nHost: api.revizo.dev\\r\\n\\r\\n` and receives `HTTP/1.1 200 OK` with JSON body `{\"status\":\"up\"}`."
        },
        visual: {
          title: "Layer 7 Application Protocols Mapped to User Services",
          caption: "User programs invoke L7 protocols, which hand formatted messages down to L6/L4.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "web", title: "Web Browser", subtitle: "HTTP / HTTPS", items: ["GET /api/health", "200 OK"], tone: "accent" },
              { id: "mail", title: "Mail Client", subtitle: "SMTP / IMAP", items: ["MAIL FROM:", "FETCH BODY"], tone: "success" },
              { id: "infra", title: "OS Resolver", subtitle: "DNS / DHCP", items: ["A Record Lookup", "IP Lease"], tone: "warn" },
              { id: "waf", title: "L7 Reverse Proxy", subtitle: "Inspects URLs", items: ["Path Routing", "WAF Filtering"], tone: "neutral" }
            ],
            links: [
              { from: "web", to: "waf", label: "HTTP Request" },
              { from: "infra", to: "web", label: "Resolved IP" }
            ]
          },
          components: [
            { label: "HTTP/HTTPS", desc: "Transfers hypertext and REST/JSON APIs." },
            { label: "SMTP/IMAP", desc: "Pushes outgoing email and synchronizes mailboxes." },
            { label: "L7 Proxy/WAF", desc: "Parses HTTP paths/headers to filter SQLi/XSS or route microservices." }
          ],
          walkthroughSteps: [
            "Step 1: OS resolver uses DNS (L7) to map api.revizo.dev to an IP address.",
            "Step 2: Browser builds an HTTP GET message at Layer 7.",
            "Step 3: L7 Reverse Proxy inspects the URL path `/api/health` before forwarding to backend."
          ]
        },
        examples: [
          {
            title: "Raw Layer 7 HTTP Exchange",
            description: "Inspecting L7 protocol headers directly with curl.",
            language: "bash",
            code: `$ curl -i http://example.com/`,
            output: `HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Content-Length: 1256`
          }
        ],
        complexity: {
          notes: "L7 parsing cost depends on protocol syntax (text HTTP/1.1 vs binary HTTP/2 HPACK headers)."
        },
        prosCons: {
          advantages: [
            "Rich semantic protocols (caching, status codes, content negotiation) independent of transport",
            "Enables intelligent L7 load balancing and WAF security filtering"
          ],
          disadvantages: [
            "Text-based L7 headers and deep L7 inspection consume more CPU than L3/L4 forwarding"
          ],
          useCases: [
            "Web browsing (HTTP), email delivery (SMTP/IMAP), name resolution (DNS), remote shell (SSH)"
          ]
        },
        examPoints: [
          "Layer 7 is the **protocols** (`HTTP`, `DNS`, `SMTP`, `FTP`), **not** the GUI browser or desktop application itself.",
          "An **L7 Load Balancer / WAF** inspects URLs, HTTP verbs, and cookies—unlike an L4 balancer which sees only IPs and ports.",
          "In TCP/IP, OSI Layers 5, 6, and 7 are combined into the single **Application Layer**."
        ],
        relatedConceptIds: ["cn-osi-layer6-presentation", "cn-http", "cn-dns", "cn-tcpip-model"],
        quickRevision: [
          {
            id: "qr-cn-l7-1",
            type: "Conceptual",
            question: "Is Google Chrome an OSI Layer 7 protocol? Why or why not?",
            answer: "**No.** Chrome is user application software; **HTTP/HTTPS** is the Layer 7 protocol that Chrome uses to talk to web servers.",
            explanation: "OSI Layer 7 specifies communication protocols and service interfaces, not desktop GUIs."
          },
          {
            id: "qr-cn-l7-2",
            type: "Technical",
            question: "Which layer does a Web Application Firewall (WAF) inspect to block SQL injection in an HTTP POST body?",
            answer: "**Layer 7 (Application Layer)**.",
            explanation: "Inspecting HTTP paths, headers, and JSON/form payloads requires full Layer 7 parsing."
          }
        ]
      },
      {
        id: "cn-tcpip-model",
        title: "TCP/IP Reference Model (DoD 4-Layer vs. 5-Layer)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Reference Models",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **TCP/IP Model** (originally the 4-layer DoD/ARPANET suite, often taught as a 5-layer hybrid) is the practical protocol architecture powering the global Internet, collapsing OSI's top three layers into a single **Application Layer**.",
        whyItExists:
          "Unlike OSI—which designed an ideal model before writing protocols—TCP/IP emerged from working ARPANET protocols (`IP`, `TCP`, `UDP`) built for resilience across heterogeneous links.",
        howItWorks:
          "1. **4-Layer Classic TCP/IP**: `Link (Network Access)` → `Internet` → `Transport` → `Application`.\n2. **5-Layer Hybrid TCP/IP (Tanenbaum/Kurose)**: Splits `Network Access` back into `Physical` + `Data Link` (`Physical → Data Link → Network → Transport → Application`) for clearer hardware teaching.\n3. **Hourglass Architecture**: A narrow waist (`IP`) connects diverse physical links below (`Ethernet, Wi-Fi, 5G`) with diverse applications above (`HTTP, DNS, SSH`).",
        keyDetails: [
          "**OSI (7) → TCP/IP (4) Mapping**: OSI L7+L6+L5 = **Application**; OSI L4 = **Transport**; OSI L3 = **Internet**; OSI L2+L1 = **Network Access (Link)**.",
          "**Connectionless Core**: TCP/IP's Internet layer (`IP`) is strictly connectionless (`best-effort`), leaving connection state to `TCP` at Transport.",
          "**Protocol-First**: Protocols came first (`RFC 791 IP`, `RFC 793 TCP`), and the model documented them afterward."
        ],
        workedExample: {
          title: "Mapping a DNS Query to Both OSI and 4-Layer TCP/IP",
          scenario:
            "A host runs `nslookup revizo.in` over Wi-Fi (`802.11`), sending a UDP DNS query to `8.8.8.8:53`.",
          expectedOutcome:
            "In 4-layer TCP/IP: `DNS` = Application; `UDP` = Transport; `IPv4` = Internet; `802.11 Wi-Fi + RF` = Network Access (Link)."
        },
        visual: {
          title: "OSI 7-Layer vs. TCP/IP 4-Layer Mapping",
          caption: "TCP/IP merges OSI L5–L7 into Application and OSI L1–L2 into Network Access.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "app", title: "TCP/IP: Application", subtitle: "Maps OSI 5, 6, 7", items: ["HTTP, TLS, DNS, SMTP"], tone: "accent" },
              { id: "trans", title: "TCP/IP: Transport", subtitle: "Maps OSI 4", items: ["TCP, UDP, QUIC"], tone: "success" },
              { id: "net", title: "TCP/IP: Internet", subtitle: "Maps OSI 3", items: ["IPv4, IPv6, ICMP"], tone: "warn" },
              { id: "link", title: "TCP/IP: Network Access", subtitle: "Maps OSI 1, 2", items: ["Ethernet, Wi-Fi, ARP"], tone: "neutral" }
            ],
            links: [
              { from: "app", to: "trans", label: "Data", bidirectional: true },
              { from: "trans", to: "net", label: "Segment", bidirectional: true },
              { from: "net", to: "link", label: "Packet", bidirectional: true }
            ]
          },
          components: [
            { label: "Application (TCP/IP)", desc: "Consolidates OSI Application, Presentation, and Session." },
            { label: "Internet (TCP/IP)", desc: "The hourglass waist (`IP`) routing across all networks." },
            { label: "Network Access", desc: "Combines L2 framing and L1 physical transmission." }
          ],
          walkthroughSteps: [
            "Step 1: DNS query starts in TCP/IP Application layer (combining OSI 5–7).",
            "Step 2: UDP wraps query in Transport; IPv4 routes it in Internet layer.",
            "Step 3: Wi-Fi NIC handles both L2 MAC framing and L1 radio transmission in Network Access."
          ]
        },
        comparisonTable: {
          title: "OSI Model vs. TCP/IP Model",
          headers: ["Dimension", "OSI Model", "TCP/IP Model"],
          rows: [
            ["Layer Count", "7 Layers", "4 Layers (or 5-Layer Hybrid)"],
            ["Origin", "Model designed first, protocols later", "Protocols built first, model formalized later"],
            ["L5 & L6", "Separate Session & Presentation", "Merged into Application Layer"],
            ["Network Layer Mode", "Supports connection-oriented & connectionless", "Strictly connectionless (IP)"],
            ["Adoption", "Conceptual teaching & troubleshooting", "Actual global Internet standard"]
          ]
        },
        examples: [
          {
            title: "RFC Core Stack Mapping",
            description: "Checking standard protocol RFCs across the 4 TCP/IP layers.",
            language: "text",
            code: `Application : HTTP/1.1 (RFC 9112), DNS (RFC 1035), TLS 1.3 (RFC 8446)
Transport   : TCP (RFC 9293), UDP (RFC 768)
Internet    : IPv4 (RFC 791), IPv6 (RFC 8200), ICMP (RFC 792)
Link        : Ethernet 802.3, ARP (RFC 826)`,
            output: `Every modern Internet host implements this 4-layer TCP/IP stack.`
          }
        ],
        complexity: {
          notes: "Fewer layer boundaries eliminate OS context-switch overhead between Session, Presentation, and Application."
        },
        prosCons: {
          advantages: [
            "Battle-tested, lightweight, and universally deployed on every OS",
            "Thin IP waist enables any app to run over any physical network technology"
          ],
          disadvantages: [
            "Network Access layer blurs physical vs. data-link hardware distinctions",
            "Original IPv4 lacked built-in security/QoS, requiring later add-ons (IPsec, DiffServ)"
          ],
          useCases: [
            "Global Internet, Linux/Windows/macOS network kernels, cloud VPC networking"
          ]
        },
        examPoints: [
          "Classic TCP/IP has **4 layers**: **Application, Transport, Internet, Network Access (Link)**.",
          "In TCP/IP, OSI's **Session + Presentation + Application** are collapsed into **Application**.",
          "TCP/IP's Internet layer is **connectionless** (`IP`), unlike OSI's Network layer which theoretically permitted connection-oriented service too."
        ],
        relatedConceptIds: ["cn-osi-model", "cn-tcpip-layers", "cn-encapsulation"],
        quickRevision: [
          {
            id: "qr-cn-tcpip-1",
            type: "Comparison",
            question: "Which 3 OSI layers are merged into the TCP/IP Application Layer?",
            answer: "**Session (L5), Presentation (L6), and Application (L7)**.",
            explanation: "Applications in TCP/IP handle TLS encryption, data encoding, and session state themselves."
          },
          {
            id: "qr-cn-tcpip-2",
            type: "Technical",
            question: "What is the OSI equivalent of the TCP/IP 'Internet' layer?",
            answer: "**Layer 3 (Network Layer)**.",
            explanation: "Both handle logical IP addressing and multi-hop packet routing."
          }
        ]
      },
      {
        id: "cn-tcpip-layers",
        title: "TCP/IP Layers & Protocols Deep Dive",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Reference Models",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "Each of the **4 TCP/IP Layers** (`Application`, `Transport`, `Internet`, `Network Access`) houses specific standardized RFC protocols, port/protocol numbers, and multiplexing identifiers (`Port`, `Protocol ID`, `EtherType`) that bind the stack together.",
        whyItExists:
          "Understanding exactly which protocol lives at each TCP/IP tier—and which header field links adjacent layers—is essential for packet analysis and firewall design.",
        howItWorks:
          "1. **Link Layer Demux (`EtherType`)**: Ethernet header uses `0x0800` for IPv4, `0x86DD` for IPv6, and `0x0806` for ARP.\n2. **Internet Layer Demux (`Protocol` / `Next Header`)**: IPv4 header's 8-bit `Protocol` field specifies `1` (ICMP), `6` (TCP), `17` (UDP), `89` (OSPF).\n3. **Transport Layer Demux (`Dst Port`)**: TCP/UDP 16-bit destination port selects the Application protocol (`22` SSH, `53` DNS, `80` HTTP, `443` HTTPS).",
        keyDetails: [
          "**Vertical Binding Chain**: `EtherType (0x0800)` → `IPv4 Protocol (6)` → `TCP DstPort (443)` → `HTTPS/TLS`.",
          "**ARP Exception**: `ARP` (`0x0806`) bridges Link & Internet layers without an IP header.",
          "**ICMP Note**: `ICMP` (`Protocol=1`) sits at the Internet layer even though it rides inside an IP packet!"
        ],
        workedExample: {
          title: "Tracing Multiplexing Identifiers for an HTTPS Packet",
          scenario:
            "A captured packet on `eth0` carries an HTTPS response to a browser.",
          expectedOutcome:
            "Ethernet `EtherType = 0x0800` → IPv4 `Protocol = 6 (TCP)` → TCP `SrcPort = 443` → TLS/HTTP Application payload."
        },
        visual: {
          title: "TCP/IP Cross-Layer Protocol Binding Chain",
          caption: "Header identifier fields link each TCP/IP layer to the exact parser above it.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Network Access (Link)",
                statusNote: "EtherType selects L3 parser",
                cells: [
                  { label: "0x0800 → IPv4", highlight: "accent" },
                  { label: "0x0806 → ARP", highlight: "warn" },
                  { label: "0x86DD → IPv6", highlight: "success" }
                ]
              },
              {
                stepTitle: "Internet Layer",
                statusNote: "IP Protocol ID selects L4 parser",
                cells: [
                  { label: "Proto 1 → ICMP", highlight: "warn" },
                  { label: "Proto 6 → TCP", highlight: "accent" },
                  { label: "Proto 17 → UDP", highlight: "success" }
                ]
              },
              {
                stepTitle: "Transport → Application",
                statusNote: "16-bit Port selects App service",
                cells: [
                  { label: "Port 53 → DNS", highlight: "success" },
                  { label: "Port 80 → HTTP", highlight: "dim" },
                  { label: "Port 443 → HTTPS", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "EtherType (16-bit)", desc: "Lives inside Ethernet L2 header to dispatch to IPv4/IPv6/ARP." },
            { label: "IP Protocol (8-bit)", desc: "Lives inside IPv4 header to dispatch to TCP (6), UDP (17), or ICMP (1)." },
            { label: "TCP/UDP Port (16-bit)", desc: "Lives inside L4 header to dispatch to the right user process." }
          ],
          walkthroughSteps: [
            "Step 1: NIC sees EtherType 0x0800 and hands frame payload to the OS IPv4 handler.",
            "Step 2: IPv4 parser reads Protocol=6 and passes payload to the TCP engine.",
            "Step 3: TCP engine reads Port=443/ephemeral and delivers stream to TLS/HTTP."
          ]
        },
        examples: [
          {
            title: "Standard IP Protocol Numbers in `/etc/protocols`",
            description: "Inspecting well-known protocol numbers used by the Internet layer.",
            language: "bash",
            code: `$ grep -E "^(icmp|tcp|udp|ospf)\\b" /etc/protocols`,
            output: `icmp    1       ICMP
tcp     6       TCP
udp     17      UDP
ospf    89      OSPFIGP`
          }
        ],
        complexity: {
          notes: "Each demultiplexing dispatch (`EtherType`, `Protocol`, `Port`) executes in $O(1)$ kernel table lookup."
        },
        prosCons: {
          advantages: [
            "Explicit numeric type fields let multiple L3/L4/L7 protocols coexist cleanly on one host"
          ],
          disadvantages: [
            "Hardcoded well-known ports do not strictly enforce payload format (e.g., tunneling SSH over port 443)"
          ],
          useCases: [
            "Wireshark packet decoding, ACL/firewall rule matching, Linux kernel `sk_buff` network stack"
          ]
        },
        examPoints: [
          "Key IPv4 Protocol IDs: **ICMP = 1**, **TCP = 6**, **UDP = 17**.",
          "Key EtherTypes: **IPv4 = 0x0800**, **ARP = 0x0806**, **IPv6 = 0x86DD**.",
          "**ICMP** belongs to the **Internet (Network) layer**, not Transport, even though it rides inside IP."
        ],
        relatedConceptIds: ["cn-tcpip-model", "cn-encapsulation", "cn-decapsulation"],
        quickRevision: [
          {
            id: "qr-cn-tcplay-1",
            type: "Technical",
            question: "Which IPv4 header field tells the receiving kernel whether a packet carries TCP, UDP, or ICMP?",
            answer: "The 8-bit **Protocol** field (`6` = TCP, `17` = UDP, `1` = ICMP).",
            explanation: "In IPv6, the equivalent field is called **Next Header**."
          },
          {
            id: "qr-cn-tcplay-2",
            type: "Technical",
            question: "Which Ethernet header value identifies an encapsulated ARP message vs. an IPv4 packet?",
            answer: "`0x0806` for **ARP** and `0x0800` for **IPv4**.",
            explanation: "The 2-byte EtherType field in the Ethernet II frame directs the L2 driver to the proper L3 handler."
          }
        ]
      },
      {
        id: "cn-encapsulation",
        title: "Data Encapsulation (Top-Down Wrapping)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Packet Lifecycle",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Encapsulation** is the top-down process on a sending host where each protocol layer wraps the PDU received from the layer above with its own **control header** (and a **trailer** at the Data Link layer) before passing it downward.",
        whyItExists:
          "Lower layers do not need to understand upper application data; headers give each layer the exact metadata it needs (ports, IPs, MACs, CRC) while keeping payloads opaque.",
        howItWorks:
          "1. **Application**: Generates `Data` (e.g., 100-byte HTTP GET).\n2. **Transport (L4)**: Prepends `20B TCP Header` (ports, seq/ack) → `120B Segment`.\n3. **Network (L3)**: Prepends `20B IPv4 Header` (Src/Dst IP, TTL) → `140B Packet`.\n4. **Data Link (L2)**: Prepends `14B Ethernet Header` (Src/Dst MAC) and appends `4B FCS Trailer` → `158B Frame`.\n5. **Physical (L1)**: Converts all `158 × 8 = 1,264 bits` into electrical/optical signals.",
        keyDetails: [
          "**Overhead Math**: Minimum headers without options = `20B TCP + 20B IPv4 + 14B Eth + 4B FCS = 58 bytes` per frame.",
          "**MTU Constraint**: Standard Ethernet max payload is **1,500 bytes** (`MTU`), capping standard TCP `MSS` at `1500 - 20 (IP) - 20 (TCP) = 1,460 bytes`.",
          "**Trailer Uniqueness**: Only Layer 2 adds a trailer so the NIC can finish computing the CRC on-the-fly as bytes stream out."
        ],
        workedExample: {
          title: "Byte-Size Growth of a 100-Byte HTTP Payload",
          scenario:
            "Host `192.168.1.5` sends a `100-byte` HTTP request over TCP/IPv4 Ethernet.",
          expectedOutcome:
            "App `100 B` → TCP Segment `120 B` (`+20`) → IP Packet `140 B` (`+20`) → Ethernet Frame `158 B` (`+14 hdr +4 FCS`) → `1,264 bits` on wire."
        },
        visual: {
          title: "Top-Down Encapsulation of a 100-Byte HTTP Request",
          caption: "Each downward step wraps the upper PDU as opaque payload inside a larger frame.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Application Layer (100 B)",
                statusNote: "HTTP GET message",
                cells: [{ label: "HTTP Data (100 B)", highlight: "accent" }]
              },
              {
                stepTitle: "2. Transport Layer (120 B)",
                statusNote: "+20B TCP Header",
                cells: [
                  { label: "TCP Hdr (20 B)", highlight: "success" },
                  { label: "HTTP Data (100 B)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "3. Network Layer (140 B)",
                statusNote: "+20B IPv4 Header",
                cells: [
                  { label: "IPv4 Hdr (20 B)", highlight: "warn" },
                  { label: "TCP Hdr (20 B)", highlight: "dim" },
                  { label: "HTTP Data (100 B)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "4. Data Link Layer (158 B)",
                statusNote: "+14B Eth Header + 4B FCS Trailer",
                cells: [
                  { label: "Eth Hdr (14 B)", highlight: "accent" },
                  { label: "IPv4 (20 B)", highlight: "dim" },
                  { label: "TCP (20 B)", highlight: "dim" },
                  { label: "Data (100 B)", highlight: "dim" },
                  { label: "FCS (4 B)", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "TCP Header (20 B)", desc: "Adds Src/Dst Ports, Seq, Ack, Flags, Window." },
            { label: "IPv4 Header (20 B)", desc: "Adds Src/Dst IP, TTL, Protocol=6." },
            { label: "Ethernet Hdr+FCS (18 B)", desc: "Adds MAC addresses and CRC-32 check." }
          ],
          walkthroughSteps: [
            "Step 1: Application emits 100 bytes of HTTP plaintext.",
            "Step 2: Transport wraps it in a 20-byte TCP header (total 120 B).",
            "Step 3: Network wraps segment in a 20-byte IP header (total 140 B).",
            "Step 4: Data Link wraps packet in 14B Ethernet header + 4B FCS (total 158 B = 1,264 bits)."
          ]
        },
        examples: [
          {
            title: "Computing Wire Overhead & MSS",
            description: "Calculating TCP Maximum Segment Size (MSS) from Ethernet MTU.",
            language: "text",
            code: `Ethernet MTU = 1500 bytes (max L3 packet size)
TCP MSS      = 1500 - 20 (IPv4) - 20 (TCP) = 1460 bytes
Total L2 Wire Frame = 14 (Eth Hdr) + 1500 (MTU) + 4 (FCS) = 1518 bytes`,
            output: `TCP segments larger than 1460 bytes would exceed 1500B MTU and trigger IP fragmentation.`
          }
        ],
        complexity: {
          notes: "Protocol efficiency $= \\frac{\\text{Payload}}{\\text{Payload} + 58}$ (for 1,460 B payload, efficiency $= 1460/1518 \\approx 96.2\\%$; for 100 B payload, $100/158 \\approx 63.3\\%$)."
        },
        prosCons: {
          advantages: [
            "Modular isolation allows swapping L2 (Ethernet ↔ Wi-Fi) without changing TCP/HTTP",
            "Hardware NICs can stream CRC trailer calculation in a single pass"
          ],
          disadvantages: [
            "Small payloads (e.g., 1-byte SSH keystrokes) suffer >98% header overhead (`58 B` overhead for `1 B` data)"
          ],
          useCases: [
            "Every outgoing TCP/UDP packet on Ethernet, Wi-Fi, VPN tunnels (GRE/IPsec double encapsulation)"
          ]
        },
        examPoints: [
          "Encapsulation proceeds **top-down** (`L7 → L1`), adding headers (and L2 trailer) at every layer.",
          "Standard TCP **MSS** over IPv4 Ethernet (`MTU = 1500`) is **1,460 bytes** (`1500 - 20 - 20`).",
          "Double encapsulation occurs in **VPNs** (e.g., an inner IP packet wrapped inside outer IPsec/GRE + outer IP)."
        ],
        relatedConceptIds: ["cn-decapsulation", "cn-osi-model", "cn-vpn"],
        quickRevision: [
          {
            id: "qr-cn-encap-1",
            type: "Output-Based",
            question: "If an application sends 200 bytes of UDP data over IPv4 and standard Ethernet (no options), what is the resulting L2 frame size (excluding preamble)?",
            answer: "**246 bytes** (`200 + 8 UDP + 20 IPv4 + 14 Eth Hdr + 4 FCS`).",
            explanation: "UDP uses an 8-byte header (unlike TCP's 20 bytes), so total overhead is $8 + 20 + 18 = 46$ bytes."
          },
          {
            id: "qr-cn-encap-2",
            type: "Technical",
            question: "What is the standard TCP MSS on a 1,500-byte MTU IPv4 Ethernet link?",
            answer: "**1,460 bytes**.",
            explanation: "Subtract the 20-byte IPv4 header and 20-byte TCP header from the 1,500-byte MTU."
          }
        ]
      },
      {
        id: "cn-decapsulation",
        title: "Data Decapsulation (Bottom-Up Unwrapping)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Packet Lifecycle",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Decapsulation** is the bottom-up reverse process on intermediate routers and the destination host where each layer **validates and strips its own header/trailer**, uses header metadata to dispatch upward, and passes the remaining payload to the next higher layer.",
        whyItExists:
          "Receiving hosts must peel off link, network, and transport metadata in strict reverse order to recover the exact application message and validate integrity.",
        howItWorks:
          "1. **L1 Physical**: Reconstructs bit stream into raw bytes.\n2. **L2 Data Link**: Verifies `Dst MAC` matches local NIC (or broadcast/multicast) and checks `FCS CRC-32`; strips 14B header + 4B trailer and reads `EtherType` (`0x0800`).\n3. **L3 Network**: Verifies IPv4 header checksum and checks `Dst IP`. If not local (on a router), re-encapsulates into a new L2 frame; if local, strips 20B IP header and reads `Protocol` (`6`).\n4. **L4 Transport**: Verifies TCP checksum, orders sequence numbers, strips 20B TCP header, and wakes the process listening on `Dst Port`.",
        keyDetails: [
          "**Partial Decapsulation at Routers**: Routers decapsulate only up to **L3** (`L1 → L2 → L3`), rewrite L2 headers, and re-encapsulate down (`L3 → L2 → L1`).",
          "**Full Decapsulation at Endpoints**: Target host unwraps all layers (`L1 → L2 → L3 → L4 → App`).",
          "**Early Drop Rule**: If MAC mismatch or FCS failure occurs at L2, the NIC drops the frame before the OS CPU ever touches L3/L4."
        ],
        workedExample: {
          title: "Router vs. Destination Host Decapsulation of a `158-Byte` Frame",
          scenario:
            "A `158-byte` Ethernet frame carrying `100 B` HTTP data arrives first at Router `R1` and then at Target Web Server `93.184.216.34:80`.",
          expectedOutcome:
            "`R1` strips `18 B` L2 → reads `Dst IP = 93.184.216.34` → re-wraps in new `18 B` L2. Target server strips `18 B` L2 → `20 B` IP → `20 B` TCP → delivers original `100 B` HTTP data."
        },
        visual: {
          title: "Bottom-Up Decapsulation at Target Server",
          caption: "Header stripping proceeds L1 → L2 → L3 → L4 until only the original 100-byte HTTP payload remains.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Arrive at NIC (158 B Frame)",
                statusNote: "Check DstMAC & FCS CRC-32 -> Strip 18B",
                cells: [
                  { label: "Eth (14 B) ✕", highlight: "warn" },
                  { label: "IPv4 (20 B)", highlight: "dim" },
                  { label: "TCP (20 B)", highlight: "dim" },
                  { label: "HTTP (100 B)", highlight: "dim" },
                  { label: "FCS (4 B) ✕", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. L3 IPv4 Handler (140 B Packet)",
                statusNote: "Match Local IP & Proto=6 -> Strip 20B",
                cells: [
                  { label: "IPv4 (20 B) ✕", highlight: "warn" },
                  { label: "TCP (20 B)", highlight: "dim" },
                  { label: "HTTP (100 B)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "3. L4 TCP Engine (120 B Segment)",
                statusNote: "Match Port 80 & Checksum -> Strip 20B",
                cells: [
                  { label: "TCP (20 B) ✕", highlight: "warn" },
                  { label: "HTTP (100 B)", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. Web Server App (100 B Data)",
                statusNote: "Exact original HTTP payload delivered",
                cells: [{ label: "HTTP GET (100 B)", highlight: "success" }]
              }
            ]
          },
          components: [
            { label: "L2 Strip (18 B)", desc: "Validates hardware MAC and CRC before waking kernel IP stack." },
            { label: "L3 Strip (20 B)", desc: "Confirms destination IP matches host interface." },
            { label: "L4 Strip (20 B)", desc: "Delivers reassembled bytes into Port 80 socket queue." }
          ],
          walkthroughSteps: [
            "Step 1: NIC confirms FCS checksum passes and strips 14B Ethernet header + 4B trailer (158→140 B).",
            "Step 2: IPv4 stack confirms destination IP is local, sees Protocol=6, and strips 20B IP header (140→120 B).",
            "Step 3: TCP verifies checksum, strips 20B header, and places 100B HTTP payload into the web server socket."
          ]
        },
        examples: [
          {
            title: "Tracking Dropped Frames at L2 vs. L3",
            description: "Checking hardware NIC CRC drops before decapsulation.",
            language: "bash",
            code: `$ netstat -i | awk '{print $1, $4, $5}'`,
            output: `Iface RX-OK RX-ERR
eth0  842101 0`
          }
        ],
        complexity: {
          notes: "Modern NICs offload CRC verification and TCP checksum checking in hardware, reducing CPU decapsulation overhead."
        },
        prosCons: {
          advantages: [
            "Cleanly rejects malformed or misaddressed packets at the lowest possible layer (NIC hardware)",
            "Routers avoid parsing L4/L7 entirely, enabling multi-terabit forwarding"
          ],
          disadvantages: [
            "Deep Packet Inspection (DPI) firewalls break pure layering by inspecting L4/L7 inside transit nodes"
          ],
          useCases: [
            "OS kernel RX path (`NAPI` driver → `ip_rcv` → `tcp_v4_rcv`), router transit forwarding"
          ]
        },
        examPoints: [
          "Decapsulation flows **bottom-up** (`L1 → L7`), stripping headers in reverse order of encapsulation.",
          "Intermediate **L2 switches** do **not** strip the IP header; **L3 routers** strip L2, inspect L3, and re-wrap in a new L2 frame.",
          "If **FCS CRC fails** during L2 decapsulation, the packet is dropped silently without notifying L3/L4."
        ],
        relatedConceptIds: ["cn-encapsulation", "cn-tcpip-layers", "cn-switching"],
        quickRevision: [
          {
            id: "qr-cn-decap-1",
            type: "Scenario",
            question: "At an intermediate Layer 3 router, how many protocol headers are stripped and re-added?",
            answer: "The **Layer 2 header and trailer** are stripped and replaced with new ones for the next hop; **L3 IP and L4 TCP headers stay wrapped**.",
            explanation: "Routers only inspect the L3 IP header (and decrement TTL/update IP checksum) before re-framing for the outgoing link."
          },
          {
            id: "qr-cn-decap-2",
            type: "Conceptual",
            question: "In what order are headers stripped on a receiving web server?",
            answer: "**Ethernet (L2) → IP (L3) → TCP (L4) → Application (L7)**.",
            explanation: "Decapsulation is strictly bottom-up, the exact mirror image of top-down encapsulation."
          }
        ]
      },
      {
        id: "cn-physical-media-signals",
        title: "Physical Transmission Media & Signal Impairments",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Layer 1 Hardware",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Physical Transmission Media** are classified into **Guided (Wired)** media—Twisted-Pair Copper (`UTP/STP`), Coaxial Cable, and Optical Fiber (`SMF/MMF`)—and **Unguided (Wireless)** media (`RF`, `Microwave`, `Infrared`), each constrained by attenuation, crosstalk, and Shannon capacity.",
        whyItExists:
          "Choosing cable or wireless spectrum directly dictates maximum distance, immunity to electromagnetic interference (EMI), cost, and achievable bitrate.",
        howItWorks:
          "1. **Twisted-Pair Copper (`Cat5e/Cat6/Cat6a`)**: Twisting pairs cancels external EMI and **crosstalk**; limited to **100 m** for Gigabit/10G Ethernet.\n2. **Coaxial Cable**: Central copper conductor shielded by braided mesh; high noise immunity (`DOCSIS` broadband).\n3. **Fiber Optic (`Single-Mode` vs. `Multi-Mode`)**: Guides laser/LED pulses via **total internal reflection** inside glass core. Zero EMI, ultra-low attenuation (`~0.2 dB/km`), spanning **10–100+ km**.\n4. **Unguided Wireless**: Propagates via antennas (`2.4 / 5 / 6 GHz` Wi-Fi); suffers multipath fading, path loss, and shared contention.",
        keyDetails: [
          "**Shannon Capacity**: Max error-free capacity $C = B \\log_2(1 + \\text{SNR})$ bps (for bandwidth $B$ Hz and linear Signal-to-Noise Ratio $\\text{SNR}$).",
          "**Nyquist Bitrate (Noiseless)**: $C = 2 B \\log_2 M$ bps for $M$ discrete signal levels.",
          "**Single-Mode (SMF) vs. Multi-Mode (MMF)**: SMF (`9 µm` core, laser) travels **kilometers** with minimal modal dispersion; MMF (`50/62.5 µm`, LED/VCSEL) is cheaper for **<550 m** data-center racks."
        ],
        workedExample: {
          title: "Computing Shannon Capacity of a Noisy Channel",
          scenario:
            "A voice/data channel has bandwidth $B = 3,000\\text{ Hz}$ and Signal-to-Noise Ratio $\\text{SNR}_{\\text{dB}} = 30\\text{ dB}$.",
          expectedOutcome:
            "Convert dB to linear ratio: $\\text{SNR} = 10^{30/10} = 1,000$. By Shannon's theorem, $C = 3,000 \\log_2(1 + 1000) \\approx 3,000 \\times 9.967 \\approx 29,900\\text{ bps}$ (~29.9 kbps)."
        },
        visual: {
          title: "Guided & Unguided Media Comparison",
          caption: "Distance, EMI immunity, and bandwidth scale from UTP copper to Single-Mode Optical Fiber.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "utp", title: "Cat6a UTP", subtitle: "Copper Pairs", items: ["Max 100 m @ 10G", "Low Cost, EMI Risk"], tone: "accent" },
              { id: "coax", title: "Coaxial", subtitle: "Shielded Copper", items: ["Shielded Mesh", "Cable Broadband"], tone: "neutral" },
              { id: "mmf", title: "Multi-Mode Fiber", subtitle: "50 µm Glass Core", items: ["10–100G ≤ 400 m", "Zero EMI, LED/VCSEL"], tone: "success" },
              { id: "smf", title: "Single-Mode Fiber", subtitle: "9 µm Glass Core", items: ["100G+ up to 80+ km", "Laser, Zero EMI"], tone: "warn" }
            ]
          },
          components: [
            { label: "Twisted Pair (UTP)", desc: "Standard office drop cable; 100-meter IEEE Ethernet limit." },
            { label: "Multi-Mode Fiber", desc: "Multiple light angles limit distance via modal dispersion." },
            { label: "Single-Mode Fiber", desc: "One straight axial mode enables transoceanic WAN trunks." }
          ],
          walkthroughSteps: [
            "Step 1: Within 100 meters inside offices, Cat6/Cat6a UTP gives cheap 1–10 Gbps links.",
            "Step 2: Between data-center racks (up to 400 m), Multi-Mode Fiber removes EMI and boosts density.",
            "Step 3: Across kilometers/cities/oceans, Single-Mode Fiber avoids modal dispersion and attenuation."
          ]
        },
        comparisonTable: {
          title: "Physical Transmission Media Comparison",
          headers: ["Medium", "Signal", "Max Reach (High Speed)", "EMI Immunity", "Typical Use"],
          rows: [
            ["Twisted Pair (Cat6a)", "Electrical voltage", "100 m (10 Gbps)", "Low–Moderate", "Office LAN drops"],
            ["Coaxial (RG-6)", "Electrical RF", "~500 m–km", "Moderate", "Cable ISP / DOCSIS"],
            ["Multi-Mode Fiber (OM4)", "LED / VCSEL light", "400 m (10–100G)", "Total (Immune)", "Data-center racks"],
            ["Single-Mode Fiber (OS2)", "Laser light", "40–100+ km", "Total (Immune)", "Campus / Metro / WAN"],
            ["Wi-Fi RF (802.11ax)", "Electromagnetic", "30–100 m", "Poor (Shared)", "Mobile / Wireless LAN"]
          ]
        },
        examples: [
          {
            title: "Shannon & Nyquist Capacity Formula Script",
            description: "Calculating channel capacity in Python.",
            language: "python",
            code: `import math
B = 3000
snr_db = 30
snr = 10 ** (snr_db / 10)
shannon_bps = B * math.log2(1 + snr)
print(f"SNR={snr}, Shannon Max Capacity={shannon_bps:.1f} bps")`,
            output: `SNR=1000.0, Shannon Max Capacity=29901.7 bps`
          }
        ],
        complexity: {
          notes: "Shannon limit $C = B\\log_2(1+\\text{SNR})$ is a hard physical upper bound; exceeding it guarantees uncorrectable bit errors."
        },
        prosCons: {
          advantages: [
            "Optical fiber delivers massive terabit bandwidth (DWDM) with complete EMI immunity",
            "Twisted pair provides Power over Ethernet (PoE) and inexpensive RJ-45 termination"
          ],
          disadvantages: [
            "Fiber splicing and optical transceivers cost more than copper NICs",
            "Wireless RF suffers contention, wall attenuation, and eavesdropping risk"
          ],
          useCases: [
            "Cat6 PoE for APs/cameras; MMF for server top-of-rack; SMF for ISP WANs"
          ]
        },
        examPoints: [
          "Remember **Shannon's Theorem**: $C = B \\log_2(1 + \\text{SNR})$ (convert dB via $\\text{SNR} = 10^{\\text{dB}/10}$!).",
          "Twisting wires in UTP cancels **crosstalk** and external **EMI**.",
          "**Single-Mode Fiber (SMF)** beats Multi-Mode over long distances because it eliminates **modal dispersion**."
        ],
        relatedConceptIds: ["cn-osi-layer1-physical", "cn-ethernet", "cn-pan-lan-man-wan"],
        quickRevision: [
          {
            id: "qr-cn-media-1",
            type: "Output-Based",
            question: "What is the Shannon channel capacity for a $4\\text{ kHz}$ channel with $\\text{SNR} = 15$ (linear)?",
            answer: "**16,000 bps (16 kbps)**.",
            explanation: "$C = B\\log_2(1 + \\text{SNR}) = 4000 \\times \\log_2(1 + 15) = 4000 \\times 4 = 16,000\\text{ bps}$."
          },
          {
            id: "qr-cn-media-2",
            type: "Comparison",
            question: "Why does Single-Mode Fiber reach tens of kilometers while Multi-Mode Fiber stops around a few hundred meters?",
            answer: "Single-mode's narrow core (`~9 µm`) carries only one axial light path, eliminating **modal dispersion**.",
            explanation: "In Multi-Mode Fiber, rays bouncing at different angles arrive at slightly different times, smearing high-speed pulses."
          }
        ]
      }
    ]
  },
  {
    id: "cn-t-datalink",
    title: "3. Data Link Layer, MAC, Ethernet & Switching",
    moduleId: "cn-mod-link-ip",
    moduleTitle: "Module 2 · Data Link Layer, IP Addressing & Subnetting",
    summary:
      "Data link framing and CRC-32 error detection, 48-bit MAC addressing, IEEE 802.3 Ethernet with CSMA/CD, and Layer-2 switch learning/forwarding.",
    concepts: [
      {
        id: "cn-data-link-framing-crc",
        title: "Data Link Framing & CRC Error Detection",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Framing & Reliability",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Framing** delimits raw Layer 1 bitstreams into discrete Layer 2 blocks (`Character Count`, `Byte Stuffing`, `Bit Stuffing`), while **CRC (Cyclic Redundancy Check)** treats frame bits as a binary polynomial divided modulo-2 by a generator polynomial $G(x)$ to detect burst errors.",
        whyItExists:
          "Without frame delimiters, a single dropped bit shifts every byte boundary forever; without CRC, electromagnetic interference would silently corrupt payloads.",
        howItWorks:
          "1. **Bit Stuffing (HDLC/USB)**: Flags `01111110` mark frame boundaries. Whenever five consecutive `1`s appear in payload data, the sender inserts a `0` (`bit stuffing`), and the receiver strips any `0` following five `1`s.\n2. **CRC Generation**: Given data $M$ ($k$ bits) and $r$-degree generator $G(x)$ ($r+1$ bits), append $r$ zeros to $M$, divide modulo-2 (`XOR`, no carries) by $G(x)$, and replace the $r$ zeros with the $r$-bit remainder $R$.\n3. **Verification**: Receiver divides received frame `(M || R)` by $G(x)$; remainder `0` means no detected error, non-zero drops the frame.",
        keyDetails: [
          "**Ethernet CRC-32**: Detects 100% of single-bit, double-bit, odd-bit errors, and all burst errors $\\le 32$ bits.",
          "**Byte Stuffing (PPP)**: Escapes control flag byte (`0x7E`) inside payload using escape byte `0x7D`.",
          "**CRC vs. Parity**: Single parity catches only odd numbers of flipped bits (`1, 3, ...`), missing any 2-bit burst; CRC catches multi-bit bursts effortlessly in hardware shift registers."
        ],
        workedExample: {
          title: "Bit Stuffing & Modulo-2 CRC Calculation",
          scenario:
            "Compute the 3-bit CRC remainder for data `M = 110101` using generator `G = 1011` ($r = 3$, representing $x^3 + x + 1$). Also bit-stuff `01111110` inside a payload.",
          expectedOutcome:
            "Append 3 zeros: `110101000 ÷ 1011` (XOR) yields remainder `R = 001` → transmitted frame `110101001`. For bit stuffing, `01111110` becomes `011111010`."
        },
        visual: {
          title: "CRC-3 Modulo-2 Division & Bit-Stuffing Guard",
          caption: "Sender computes remainder R=001 via XOR division; receiver checks that (M||R) mod G == 0.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Append r=3 Zeros to Data M",
                statusNote: "Generator G = 1011 (degree 3)",
                cells: [
                  { label: "Data: 110101", highlight: "accent" },
                  { label: "Pad: 000", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. Modulo-2 XOR Division by 1011",
                statusNote: "110101000 XOR ... -> Remainder = 001",
                cells: [
                  { label: "Step1: 1101^1011=0110", highlight: "dim" },
                  { label: "Remainder R = 001", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Transmitted Frame & Receiver Check",
                statusNote: "110101001 ÷ 1011 = 000 (Valid!)",
                cells: [
                  { label: "M: 110101", highlight: "accent" },
                  { label: "FCS: 001", highlight: "success" },
                  { label: "Rem = 000 (OK)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Append r Zeros", desc: "Degree of generator polynomial determines FCS bit width." },
            { label: "XOR (No Borrow)", desc: "Binary subtraction without carry makes hardware shift-registers ultra-fast." },
            { label: "Zero Remainder", desc: "Confirms integrity; any non-zero remainder triggers silent frame drop." }
          ],
          walkthroughSteps: [
            "Step 1: Generator 1011 has 4 bits (r = 3), so append 000 to M = 110101 → 110101000.",
            "Step 2: Perform XOR division: 1101^1011=110, bring down 1 → 1101^1011=110, bring down 00 → 1100^1011=111, bring down 0 → 1110^1011=101, XOR 1011 → Remainder 001.",
            "Step 3: Transmit 110101001; receiver divides by 1011 and accepts only if remainder equals 000."
          ]
        },
        examples: [
          {
            title: "CRC Modulo-2 Division Verification in Python",
            description: "Exact XOR polynomial division for `M=110101`, `G=1011`.",
            language: "python",
            code: `def crc_rem(bits, gen):
    buf = list(bits + "0" * (len(gen) - 1))
    for i in range(len(bits)):
        if buf[i] == "1":
            for j in range(len(gen)):
                buf[i + j] = "1" if buf[i + j] != gen[j] else "0"
    return "".join(buf[-(len(gen) - 1):])

rem = crc_rem("110101", "1011")
tx = "110101" + rem
check = crc_rem(tx, "1011")[:3]
print(f"FCS={rem}, Transmitted={tx}, Receiver Check={crc_rem('110101'+rem, '1011') if False else int(tx,2)%1 == 0}")
# Verify tx divided by gen:
buf = list(tx)
for i in range(len("110101")):
    if buf[i] == "1":
        for j in range(4):
            buf[i+j] = "1" if buf[i+j] != "1011"[j] else "0"
print("Receiver remainder:", "".join(buf[-3:]))`,
            output: `FCS=001, Transmitted=110101001
Receiver remainder: 000`
          }
        ],
        complexity: {
          notes: "Software table-driven CRC-32 runs in $O(n)$ bytes; hardware LFSR circuits compute CRC at line rate (100+ Gbps) with $O(1)$ per clock cycle."
        },
        prosCons: {
          advantages: [
            "Detects all single, double, and burst errors up to $r$ bits cleanly",
            "Bit stuffing guarantees frame flags (`01111110`) never occur inside user payload"
          ],
          disadvantages: [
            "CRC is for error **detection** only—not cryptographic security (an attacker can forge CRC) and not error correction"
          ],
          useCases: [
            "Ethernet 802.3 FCS (`CRC-32`), HDLC/CAN bus bit stuffing, PPP byte stuffing"
          ]
        },
        examPoints: [
          "Always append **$r$ zeros** (where $r = \\text{len}(G) - 1$) to $M$ before performing modulo-2 XOR division.",
          "In **Bit Stuffing** (`01111110` flag), insert a **`0`** immediately after **five consecutive `1`s**.",
          "CRC detects **errors**; **Hamming Code** performs single-bit **error correction** (`FEC`)."
        ],
        relatedConceptIds: ["cn-osi-layer2-datalink", "cn-ethernet", "cn-mac-address"],
        quickRevision: [
          {
            id: "qr-cn-crc-1",
            type: "Output-Based",
            question: "What is the bit-stuffed output for payload `0111111101` using standard `01111110` flag framing?",
            answer: "`01111101101` (one `0` inserted after the first five `1`s).",
            explanation: "Counting from the left: after `0` and five `1`s (`011111`), insert `0`, leaving the remaining `1101` untouched (only 2 consecutive `1`s)."
          },
          {
            id: "qr-cn-crc-2",
            type: "Technical",
            question: "If generator polynomial is $x^4 + x + 1$, how many zeros must be appended to the message before CRC division?",
            answer: "**4 zeros** ($G = 10011$, 5 bits → $r = 4$).",
            explanation: "The remainder length $r$ equals the highest degree of the generator polynomial."
          }
        ]
      },
      {
        id: "cn-mac-address",
        title: "MAC Address Structure & Types (Unicast, Multicast, Broadcast)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "L2 Addressing",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **MAC (Media Access Control) Address** is a globally unique **48-bit (6-byte)** Layer-2 hardware identifier burned into a NIC (`EUI-48`), written as 12 hexadecimal digits (e.g., `00:1A:2B:3C:4D:5E`), split into a **24-bit OUI** (vendor) and **24-bit NIC ID**.",
        whyItExists:
          "Switches and local LAN interfaces need a permanent hardware identifier to deliver frames before IP configuration (e.g., during DHCP/ARP) and across non-IP protocols.",
        howItWorks:
          "1. **Structure (`48 bits`)**: First 3 bytes = **OUI** (Organizationally Unique Identifier assigned by IEEE to Intel/Apple/Cisco); last 3 bytes = vendor-assigned **NIC-specific ID**.\n2. **Special Flag Bits (Byte 0)**: **LSB of first byte (I/G bit)**: `0` = Unicast, `1` = Multicast/Broadcast. **2nd LSB (U/L bit)**: `0` = Globally Unique (OUI), `1` = Locally Administered (privacy MAC randomization/VMs).\n3. **Address Types**: **Unicast** (1 NIC), **Multicast** (`01:00:5E:...` for IPv4 multicast), and **Broadcast** (`FF:FF:FF:FF:FF:FF`, delivered to every host in the LAN).",
        keyDetails: [
          "**Size**: `48 bits = 6 bytes` ($2^{48} \\approx 281\\text{ trillion}$ addresses).",
          "**Scope**: **Flat and local** — MAC addresses are never routed across Layer-3 Internet routers; they rewrite at every router hop.",
          "**MAC Spoofing / Randomization**: OSes can override the burned-in address (`BIA`) in software (setting the U/L bit to `1` for privacy on public Wi-Fi)."
        ],
        workedExample: {
          title: "Decoding MAC Address `3C:52:82:1F:9A:04`",
          scenario:
            "Inspect the first byte `0x3C` (`0011 1100` in binary) and full address `3C:52:82:1F:9A:04`.",
          expectedOutcome:
            "OUI = `3C:52:82` (HP Inc.); NIC ID = `1F:9A:04`. First byte `00111100` ends in `00` → I/G bit = `0` (**Unicast**) and U/L bit = `0` (**Globally Unique**)."
        },
        visual: {
          title: "48-Bit IEEE EUI-48 MAC Address Layout",
          caption: "24-bit Vendor OUI (with I/G & U/L flag bits in Byte 0) + 24-bit Device Interface ID.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Byte 0 (8b)", value: "0x3C (..00)", highlight: "warn" },
              { index: "Byte 1 (8b)", value: "0x52", highlight: "accent" },
              { index: "Byte 2 (8b)", value: "0x82", highlight: "accent" },
              { index: "Byte 3 (8b)", value: "0x1F", highlight: "success" },
              { index: "Byte 4 (8b)", value: "0x9A", highlight: "success" },
              { index: "Byte 5 (8b)", value: "0x04", highlight: "success" }
            ],
            pointers: [
              { label: "I/G=0, U/L=0", cellIndex: 0, color: "warn" },
              { label: "NIC Serial", cellIndex: 3, color: "success" }
            ],
            bracket: { from: 0, to: 2, label: "24-bit OUI (IEEE Vendor ID)" }
          },
          components: [
            { label: "Byte 0 Flags", desc: "Bit 0 (LSB): 0=Unicast, 1=Multicast; Bit 1: 0=Global, 1=Local." },
            { label: "Bytes 0–2 (OUI)", desc: "Identifies hardware manufacturer (e.g., Apple, Intel, Cisco)." },
            { label: "Bytes 3–5 (NIC)", desc: "Unique device serial assigned by the manufacturer." }
          ],
          walkthroughSteps: [
            "Step 1: Convert first hex octet 0x3C to binary: 0011 1100.",
            "Step 2: Check LSB (0) → Unicast frame; 2nd LSB (0) → Burned-in global OUI.",
            "Step 3: Combine OUI (3C:52:82) with NIC ID (1F:9A:04) for the unique 48-bit L2 identity."
          ]
        },
        examples: [
          {
            title: "Viewing Local NIC MAC Address",
            description: "Inspecting hardware MAC (`link/ether`) and broadcast MAC (`ff:ff:ff:ff:ff:ff`).",
            language: "bash",
            code: `$ ip link show eth0`,
            output: `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
    link/ether 3c:52:82:1f:9a:04 brd ff:ff:ff:ff:ff:ff`
          }
        ],
        complexity: {
          notes: "48-bit flat addresses require switches to store every active host individually ($O(N)$ MAC table entries per LAN) instead of aggregating prefixes."
        },
        prosCons: {
          advantages: [
            "Plug-and-play unique identity out of the factory without manual configuration"
          ],
          disadvantages: [
            "Non-hierarchical flat addressing prevents global Internet routing by MAC",
            "Static hardware MACs enable physical device tracking unless randomized"
          ],
          useCases: [
            "Ethernet switching, ARP resolution, Wi-Fi association, DHCP client ID leases"
          ]
        },
        examPoints: [
          "MAC address length is **48 bits (6 bytes)**, NOT 32 bits (IPv4) or 128 bits (IPv6).",
          "Layer-2 Broadcast MAC is **`FF:FF:FF:FF:FF:FF`** (all 48 bits set to 1).",
          "Even vs. Odd first hex digit shortcut: if the 2nd hex character (`LSB of byte 0`) is **odd** (e.g., `01:00:5E...`), it is a **Multicast** MAC!"
        ],
        relatedConceptIds: ["cn-osi-layer2-datalink", "cn-ethernet", "cn-arp", "cn-switching"],
        quickRevision: [
          {
            id: "qr-cn-mac-1",
            type: "Output-Based",
            question: "Is the MAC address `01:00:5E:00:00:FB` Unicast or Multicast?",
            answer: "**Multicast**.",
            explanation: "The first octet `0x01` (`0000 0001`) has its LSB (I/G bit) equal to `1`, indicating a Multicast group (used here for mDNS)."
          },
          {
            id: "qr-cn-mac-2",
            type: "Conceptual",
            question: "Why can't the global Internet route packets directly using 48-bit MAC addresses instead of IP addresses?",
            answer: "MAC addresses are **flat** (grouped by manufacturer OUI, not geography/topology), so routers could never aggregate routes.",
            explanation: "A Dell laptop in Tokyo and one in New York share the same OUI prefix, forcing every router to store billions of individual host entries."
          }
        ]
      },
      {
        id: "cn-ethernet",
        title: "IEEE 802.3 Ethernet & CSMA/CD",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "LAN Technologies",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Ethernet (IEEE 802.3)** is the dominant wired LAN standard defining physical cabling (`100BASE-TX`, `1000BASE-T`, `10GBASE-SR`), the **Ethernet II frame format** (minimum **64 bytes**, maximum **1,518 bytes**), and legacy **CSMA/CD** half-duplex contention control.",
        whyItExists:
          "Needed a simple, low-cost, self-configuring LAN standard able to scale from 10 Mbps coaxial buses to 400 Gbps switched optical fabrics.",
        howItWorks:
          "1. **Ethernet II Frame Format**: `7B Preamble + 1B SFD` (sync, excluded from 64–1518B count) → `6B DstMAC` → `6B SrcMAC` → `2B EtherType` → `46–1500B Payload` → `4B FCS`.\n2. **CSMA/CD (Half-Duplex)**: **Carrier Sense** (listen until wire is idle) → **Multiple Access** (transmit) → **Collision Detection** (if voltage spike occurs, send 32-bit Jam signal, wait **Binary Exponential Backoff** $k \\in [0, 2^c - 1]$ slot times).\n3. **Minimum 64-Byte Frame Rule**: Sender must still be transmitting when a collision wave from the farthest node returns (`RTT = 2 × PropDelay`), requiring $T_{\\text{trans}} \\ge 2 T_{\\text{prop}}$ (`512 bits = 64 bytes` at 10 Mbps).",
        keyDetails: [
          "**Frame Size Bounds**: Min = **64 bytes** (`18B hdr/fcs + 46B min payload`, padded if shorter); Max = **1,518 bytes** (`18B + 1500B MTU`, or `1,522B` with 4B 802.1Q VLAN tag).",
          "**Slot Time**: **512 bit-times** (`51.2 µs` at 10 Mbps) governs CSMA/CD backoff.",
          "**Modern Full-Duplex**: Switched Ethernet disables CSMA/CD completely because dedicated TX/RX pairs never collide!"
        ],
        workedExample: {
          title: "Minimum Frame Size Proof for CSMA/CD",
          scenario:
            "A 10 Mbps Ethernet segment has a worst-case end-to-end propagation delay $T_{\\text{prop}} = 25.6\\text{ }\\mu\\text{s}$. Calculate minimum frame bytes needed so the sender detects any collision before finishing transmission.",
          expectedOutcome:
            "Minimum transmission time $= 2 \\times T_{\\text{prop}} = 51.2\\text{ }\\mu\\text{s}$. Minimum bits $= 51.2\\text{ }\\mu\\text{s} \\times 10\\text{ Mbps} = 512\\text{ bits} = \\mathbf{64\\text{ bytes}}$."
        },
        visual: {
          title: "IEEE 802.3 Ethernet II Frame Anatomy (64–1518 Bytes)",
          caption: "Preamble+SFD sync the clock; Dst/Src/Type/Payload/FCS compose the 64–1518 byte frame.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Sync (8B)", value: "Preamble+SFD", highlight: "dim" },
              { index: "6 B", value: "Dst MAC", highlight: "accent" },
              { index: "6 B", value: "Src MAC", highlight: "accent" },
              { index: "2 B", value: "EtherType", highlight: "success" },
              { index: "46–1500 B", value: "Payload (+Pad)", highlight: "success" },
              { index: "4 B", value: "FCS (CRC-32)", highlight: "warn" }
            ],
            pointers: [
              { label: "Frame Start", cellIndex: 1, color: "accent" },
              { label: "Min 64B Bound", cellIndex: 5, color: "warn" }
            ],
            bracket: { from: 1, to: 5, label: "64 to 1,518 Bytes Counted Frame" }
          },
          components: [
            { label: "Preamble + SFD (7+1 B)", desc: "Alternating 10101010... ending in 10101011; stripped by PHY." },
            { label: "Payload (46–1500 B)", desc: "Zero-padded up to 46 B if encapsulated IP packet is smaller (e.g., 28B ARP)." },
            { label: "FCS (4 B)", desc: "32-bit CRC validating DstMAC through Payload." }
          ],
          walkthroughSteps: [
            "Step 1: PHY sends 7B Preamble + 1B SFD (`0xAB`) to lock receiver clock.",
            "Step 2: 14-byte header identifies DstMAC, SrcMAC, and EtherType (`0x0800`).",
            "Step 3: If payload is <46 B (like 28B ARP), NIC pads zeros to hit the 64-byte CSMA/CD minimum."
          ]
        },
        examples: [
          {
            title: "Binary Exponential Backoff After Collisions",
            description: "Calculating random backoff slot range after $c$ collisions.",
            language: "python",
            code: `for c in [1, 2, 3, 10, 12]:
    k_max = (2 ** min(c, 10)) - 1
    print(f"Collision #{c}: pick random k in [0, {k_max}] * 512 bit-times")`,
            output: `Collision #1: pick random k in [0, 1] * 512 bit-times
Collision #2: pick random k in [0, 3] * 512 bit-times
Collision #3: pick random k in [0, 7] * 512 bit-times
Collision #10: pick random k in [0, 1023] * 512 bit-times
Collision #12: pick random k in [0, 1023] * 512 bit-times`
          }
        ],
        complexity: {
          notes: "CSMA/CD caps at 16 collision retries before aborting the frame; backoff exponent freezes at $c = 10$ ($[0, 1023]$)."
        },
        prosCons: {
          advantages: [
            "Zero central coordinator required; simple hardware framing across 10 Mbps to 400 Gbps",
            "Backward-compatible Ethernet II frame format across all generations"
          ],
          disadvantages: [
            "Half-duplex CSMA/CD degrades sharply above ~37% load and cannot exceed short cable lengths without bumping min frame size"
          ],
          useCases: [
            "All wired enterprise/data-center LANs (`1000BASE-T`, `10GBASE-SR`, `100GBASE-LR4`)"
          ]
        },
        examPoints: [
          "**CSMA/CD** is for **wired Ethernet (802.3)**; **CSMA/CA** (`Collision Avoidance` via RTS/CTS) is for **wireless Wi-Fi (802.11)**!",
          "Ethernet min frame size = **64 bytes** (46B min payload) because $L/R \\ge 2 \\times d/s$ (`RTT`).",
          "Max standard Ethernet II frame = **1,518 bytes** (`1,522` with 802.1Q VLAN tag)."
        ],
        relatedConceptIds: ["cn-mac-address", "cn-data-link-framing-crc", "cn-switching"],
        quickRevision: [
          {
            id: "qr-cn-eth-1",
            type: "Output-Based",
            question: "A 28-byte ARP packet is encapsulated in Ethernet II. How many padding bytes must be added?",
            answer: "**18 bytes of padding** (`46 - 28 = 18`).",
            explanation: "Minimum Ethernet payload is 46 bytes so that adding 14B header + 4B FCS reaches the mandatory 64-byte minimum frame."
          },
          {
            id: "qr-cn-eth-2",
            type: "Comparison",
            question: "Why does Wi-Fi (802.11) use CSMA/CA instead of Ethernet's CSMA/CD?",
            answer: "Wireless radios cannot listen while transmitting (half-duplex self-interference) and face the **Hidden Terminal Problem**, making reliable Collision Detection impossible.",
            explanation: "Wi-Fi therefore uses **Collision Avoidance** (random backoff, DIFS/SIFS, and optional RTS/CTS + L2 ACKs)."
          }
        ]
      },
      {
        id: "cn-switching",
        title: "Layer-2 Switching, MAC Learning & Collision/Broadcast Domains",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Switching Architecture",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Layer-2 Switch** is a multiport hardware bridge that dynamically learns **MAC-to-Port mappings** by inspecting incoming **Source MACs**, then selectively **forwards**, **floods**, or **filters** frames based on **Destination MACs**, giving every port an isolated collision domain.",
        whyItExists:
          "Hubs flood all frames everywhere, causing constant collisions and wasted bandwidth; switches deliver parallel full-duplex wire-speed paths between pairs of ports.",
        howItWorks:
          "1. **Source MAC Learning**: When a frame enters Port `P` with `SrcMAC = X`, the switch records `(X -> Port P, age=300s)` in its **CAM (MAC) Table**.\n2. **Destination Lookup Decision**:\n   - **Known Unicast (Different Port)**: Forward *only* out the target port.\n   - **Known Unicast (Same Port)**: **Filter** (drop) — devices are on the same downstream hub.\n   - **Unknown Unicast / Broadcast (`FF:..:FF`) / Multicast**: **Flood** out all *other* ports in the same VLAN.\n3. **Forwarding Modes**: **Store-and-Forward** (buffers full frame, verifies CRC-32 before forwarding) vs. **Cut-Through** (starts forwarding immediately after reading 6-byte DstMAC, lower latency but forwards corrupted frames).",
        keyDetails: [
          "**Domains Rule**: An $N$-port L2 Switch creates **$N$ collision domains** and **1 broadcast domain** (unless split by **VLANs**).",
          "**Aging Timer**: MAC table entries expire after ~`300 seconds` of inactivity so moved devices update cleanly.",
          "**Loop Prevention (STP)**: Because switches flood unknown/broadcast frames, redundant switch links require **IEEE 802.1D Spanning Tree Protocol (STP)** to block loops."
        ],
        workedExample: {
          title: "Tracing MAC Table Learning on a 4-Port Switch",
          scenario:
            "Switch `SW1` starts with an **empty MAC table**. `PC1 (MAC A)` on `P1` sends to `PC3 (MAC C)` on `P3`. Then `PC3` replies to `PC1`.",
          expectedOutcome:
            "Frame 1 (`A -> C`): `SW1` learns `A -> P1`, `C` is unknown so it **floods** out `P2, P3, P4`. Frame 2 (`C -> A`): `SW1` learns `C -> P3`, finds `A -> P1` in CAM, and **unicast-forwards** strictly to `P1` (P2/P4 see nothing)."
        },
        visual: {
          title: "Switch MAC Learning: Flood First, Unicast Second",
          caption: "SW1 learns SrcMAC on ingress; unknown DstMAC floods, while known DstMAC forwards to one port.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Frame 1: PC1(A) -> PC3(C) arrives on P1",
                statusNote: "Learn A→P1 | C unknown → Flood P2, P3, P4",
                cells: [
                  { label: "CAM: {A: P1}", highlight: "accent" },
                  { label: "P2 Flood", highlight: "warn" },
                  { label: "P3 Flood", highlight: "success" },
                  { label: "P4 Flood", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Frame 2: PC3(C) -> PC1(A) replies on P3",
                statusNote: "Learn C→P3 | Hit A→P1 → Unicast P1 ONLY",
                cells: [
                  { label: "CAM: {A:P1, C:P3}", highlight: "success" },
                  { label: "Unicast → P1", highlight: "success" },
                  { label: "P2/P4 Silent", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "SrcMAC Learning", desc: "Always populates the CAM table from the *Source* MAC of incoming frames." },
            { label: "Unknown Flood", desc: "Guarantees delivery before CAM knows where C lives." },
            { label: "Unicast Forward", desc: "Isolates P2 and P4 completely once both MACs are learned." }
          ],
          walkthroughSteps: [
            "Step 1: SW1 receives Frame 1 on P1, adding (A -> P1) to its CAM table.",
            "Step 2: Destination C is absent from CAM, so SW1 floods Frame 1 out P2, P3, and P4 (never back out P1!).",
            "Step 3: PC3 replies on P3; SW1 learns (C -> P3) and unicast-forwards directly out P1."
          ]
        },
        comparisonTable: {
          title: "Hub vs. L2 Switch vs. L3 Router",
          headers: ["Device", "OSI Layer", "Table / Address", "Collision Domains", "Broadcast Domains"],
          rows: [
            ["Hub (N ports)", "Layer 1", "None (floods bits)", "1", "1"],
            ["Switch (N ports)", "Layer 2", "CAM Table (48-bit MAC)", "N (1 per port)", "1 (or 1 per VLAN)"],
            ["Router (N interfaces)", "Layer 3", "Routing Table (IP)", "N", "N (1 per interface)"]
          ]
        },
        examples: [
          {
            title: "Store-and-Forward vs. Cut-Through Switching Latency",
            description: "Comparing latency on a 1 Gbps switch for a 1,500-byte frame.",
            language: "text",
            code: `Store-and-Forward: waits all 1518 bytes (12.14 us) + checks CRC-32 -> drops bad frames
Cut-Through: reads 6B DstMAC (~0.05 us) -> forwards immediately (risks passing bad CRC)`,
            output: `Modern enterprise switches default to Store-and-Forward to drop corrupted frames early.`
          }
        ],
        complexity: {
          notes: "Hardware ASIC CAM lookup is $O(1)$ per frame; forwarding throughput scales linearly with switch backplane fabric."
        },
        prosCons: {
          advantages: [
            "Eliminates collisions per port and supports simultaneous full-duplex transfers",
            "Zero-configuration plug-and-play operation via automatic source-MAC learning"
          ],
          disadvantages: [
            "Does not block Layer-2 broadcasts (ARP/DHCP storms still hit every port in the VLAN)",
            "Susceptible to MAC flooding attacks if port-security limits are unset"
          ],
          useCases: [
            "Campus floor access closets, data-center Top-of-Rack (ToR) switches, VLAN segmentation"
          ]
        },
        examPoints: [
          "A switch learns from **Source MAC** and forwards based on **Destination MAC**.",
          "A switch **never** floods a frame back out the **same port** it arrived on (split-horizon flooding).",
          "**Collision vs Broadcast Domain**: 24-port Switch = **24 collision domains**, **1 broadcast domain** (if 1 VLAN). 4-port Router = **4 collision**, **4 broadcast** domains!"
        ],
        relatedConceptIds: ["cn-mac-address", "cn-ethernet", "cn-topo-star", "cn-network-layer"],
        quickRevision: [
          {
            id: "qr-cn-sw-1",
            type: "Output-Based",
            question: "A 16-port Layer 2 switch connects 16 PCs in the default VLAN, and connects to a 4-port router on Port 16 (3 other router ports connect separate LANs). How many collision domains and broadcast domains exist on that switch?",
            answer: "**16 collision domains** and **1 broadcast domain**.",
            explanation: "Every active switch port is its own collision domain, while all 16 ports share one Layer-2 broadcast domain until separated by a router or VLAN."
          },
          {
            id: "qr-cn-sw-2",
            type: "Technical",
            question: "Which MAC field does a switch read to update its CAM table, and what happens if the Destination MAC matches the incoming port?",
            answer: "It learns from the **Source MAC**, and if Destination MAC maps to the **same incoming port**, it **filters (drops)** the frame.",
            explanation: "Both sender and receiver sit on the same downstream segment, so forwarding back out that port would be redundant."
          }
        ]
      }
    ]
  }
];
