import type { CoreCSFormulaItem, CoreCSRevisionQuestion } from "@/types/core-cs";

export const CN_MCQ_PART1: Record<string, CoreCSRevisionQuestion[]> = {
  // 1. cn-t-fundamentals (8 concepts)
  "cn-fundamentals": [
    {
      id: "exp-cn-fund-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A host sends a 2,000-byte packet over an 8 Mbps point-to-point link of length 600 km with signal speed 2 x 10^8 m/s. Assuming zero queuing and processing delay, what is the total one-way latency?",
      options: ["2 ms", "5 ms", "3.25 ms", "6 ms"],
      correctOptionIndex: 1,
      answer: "5 ms",
      explanation:
        "Packet size L = 2,000 x 8 = 16,000 bits, so transmission delay T_t = 16,000 / (8 x 10^6) = 2 ms. Propagation delay T_p = (6 x 10^5) / (2 x 10^8) = 3 ms. Total latency = 2 + 3 = 5 ms.",
    },
    {
      id: "exp-cn-fund-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which transmission mode allows two stations to communicate in both directions, but only one station may transmit at any given instant?",
      options: ["Simplex", "Full-Duplex", "Broadcast", "Half-Duplex"],
      correctOptionIndex: 3,
      answer: "Half-Duplex",
      explanation:
        "Half-duplex supports bidirectional communication by taking turns on a shared channel (such as a walkie-talkie or legacy hub-based Ethernet), whereas full-duplex transmits and receives simultaneously.",
    },
    {
      id: "exp-cn-fund-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "A 100 Mbps fiber link has a one-way propagation delay of 10 ms. What is its Bandwidth-Delay Product (BDP) in bytes?",
      options: ["125,000 bytes", "1,000,000 bytes", "12,500 bytes", "250,000 bytes"],
      correctOptionIndex: 0,
      answer: "125,000 bytes",
      explanation:
        "BDP = B x T_p = (100 x 10^6 bps) x (0.01 s) = 1,000,000 bits. Dividing by 8 bits/byte gives 125,000 bytes in flight on the wire.",
    },
    {
      id: "exp-cn-fund-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which statement accurately contrasts circuit switching with packet switching?",
      options: [
        "Circuit switching uses statistical multiplexing to maximize utilization for bursty web traffic.",
        "Packet switching reserves a dedicated physical channel during a call-setup phase.",
        "Circuit switching guarantees fixed path delay once established, whereas packet switching shares links dynamically and may incur queuing jitter.",
        "Packet switching cannot reorder or drop packets at intermediate routers.",
      ],
      correctOptionIndex: 2,
      answer:
        "Circuit switching guarantees fixed path delay once established, whereas packet switching shares links dynamically and may incur queuing jitter.",
      explanation:
        "Circuit switching pre-allocates dedicated resources for deterministic delay (at the cost of idle waste), while packet switching shares capacity statistically across bursty flows, introducing variable queuing delay.",
    },
  ],

  "cn-pan-lan-man-wan": [
    {
      id: "exp-cn-scope-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "A smartwatch syncing heart-rate telemetry with a nearby smartphone over Bluetooth within a 5-meter radius forms which network type?",
      options: ["LAN", "MAN", "PAN", "WAN"],
      correctOptionIndex: 2,
      answer: "PAN",
      explanation:
        "A Personal Area Network (PAN) interconnects personal devices within roughly 1 to 10 meters around an individual using technologies such as Bluetooth, Zigbee, or NFC.",
    },
    {
      id: "exp-cn-scope-4",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which ordering correctly arranges network scopes from smallest to largest typical geographic coverage?",
      options: [
        "PAN < LAN < MAN < WAN",
        "LAN < PAN < MAN < WAN",
        "PAN < MAN < LAN < WAN",
        "PAN < LAN < WAN < MAN",
      ],
      correctOptionIndex: 0,
      answer: "PAN < LAN < MAN < WAN",
      explanation:
        "PAN spans a few meters around a person, LAN covers a room/building/campus, MAN spans a city, and WAN interconnects cities, countries, or continents.",
    },
    {
      id: "exp-cn-scope-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A municipal cable operator deploys a fiber ring spanning 30 km across a metropolitan city to link municipal offices and cable headends. Which scope does this best represent?",
      options: ["PAN", "CAN", "LAN", "MAN"],
      correctOptionIndex: 3,
      answer: "MAN",
      explanation:
        "A Metropolitan Area Network (MAN) typically covers roughly 5 to 50 km across a city or town, linking multiple local networks over high-speed fiber or Metro Ethernet.",
    },
    {
      id: "exp-cn-scope-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why do LANs typically achieve much lower bit-error rates and latency than WANs?",
      options: [
        "LANs always use IPv6 routing tables instead of MAC addresses.",
        "LANs operate over short, privately managed high-quality media with few hops and minimal propagation delay.",
        "LANs disable error detection entirely to accelerate switching.",
        "LANs rely exclusively on circuit-switched satellite trunks.",
      ],
      correctOptionIndex: 1,
      answer:
        "LANs operate over short, privately managed high-quality media with few hops and minimal propagation delay.",
      explanation:
        "Because LAN cabling is short, privately owned, and traverses minimal hops, both signal attenuation and propagation/queuing delays remain much lower than across leased global WAN infrastructure.",
    },
  ],

  "cn-topologies": [
    {
      id: "exp-cn-topo-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "A network wired to a central Ethernet switch behaves logically like which topology in a classic switched LAN?",
      options: [
        "Token-passing ring",
        "Multi-drop shared coaxial bus",
        "Unconnected mesh",
        "Point-to-point star (separate collision domain per port)",
      ],
      correctOptionIndex: 3,
      answer: "Point-to-point star (separate collision domain per port)",
      explanation:
        "Unlike a legacy hub (which acts logically as a shared bus inside a star chassis), a switch establishes dedicated point-to-point paths per port, making both physical and logical behavior star-like.",
    },
    {
      id: "exp-cn-topo-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which topology provides the highest fault tolerance against individual link failures, and which requires the fewest cables for connecting n hosts to a single passive backbone?",
      options: [
        "Ring (highest fault tolerance); Star (fewest cables)",
        "Full Mesh (highest fault tolerance); Bus (1 backbone + n drop cables)",
        "Tree (highest fault tolerance); Full Mesh (fewest cables)",
        "Star (highest fault tolerance); Ring (fewest cables)",
      ],
      correctOptionIndex: 1,
      answer: "Full Mesh (highest fault tolerance); Bus (1 backbone + n drop cables)",
      explanation:
        "Full Mesh provides n - 1 independent links per node for maximum redundancy, while Bus requires only a single shared backbone cable with short drops (lowest total cable length).",
    },
    {
      id: "exp-cn-topo-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Sixteen PCs are plugged into a central 24-port repeater hub using twisted-pair cables. What are the physical and logical topologies?",
      options: [
        "Physical Ring, Logical Star",
        "Physical Bus, Logical Star",
        "Physical Star, Logical Bus",
        "Physical Mesh, Logical Ring",
      ],
      correctOptionIndex: 2,
      answer: "Physical Star, Logical Bus",
      explanation:
        "Physically all cables radiate from the hub (Star), but internally the hub broadcasts every incoming bit to all ports, forming a single shared collision domain (Logical Bus).",
    },
    {
      id: "exp-cn-topo-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "For n = 7 nodes, which topology link count is INCORRECT?",
      options: [
        "Full Mesh: 28 links",
        "Star: 7 links",
        "Ring: 7 links",
        "Tree: 6 links",
      ],
      correctOptionIndex: 0,
      answer: "Full Mesh: 28 links",
      explanation:
        "A Full Mesh of n = 7 nodes requires n(n - 1)/2 = 7 x 6 / 2 = 21 links, not 28 (28 is for n = 8).",
    },
  ],

  "cn-topo-bus": [
    {
      id: "exp-cn-bus-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "What is the primary purpose of the 50-ohm resistor terminators placed at both ends of a classic coaxial Bus LAN?",
      options: [
        "To absorb electrical signals at the cable ends and prevent reflections",
        "To amplify weak signals for long-distance propagation",
        "To translate Ethernet frames into IP packets",
        "To assign unique IP addresses to attached hosts",
      ],
      correctOptionIndex: 0,
      answer: "To absorb electrical signals at the cable ends and prevent reflections",
      explanation:
        "Matched resistive terminators dissipate signal energy arriving at the ends of the backbone; without them, signals reflect back, interfere with transmissions, and disrupt the entire bus.",
    },
    {
      id: "exp-cn-bus-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "In a 12-node coaxial Bus network, the main backbone cable snaps cleanly between node 5 and node 6. What happens to the network?",
      options: [
        "Only node 5 and node 6 lose connectivity.",
        "Traffic automatically reroutes around the break in the opposite direction.",
        "Both segments lose proper termination and signal reflections bring down communication across the entire bus.",
        "Nodes 1 to 5 form a healthy gigabit ring.",
      ],
      correctOptionIndex: 2,
      answer:
        "Both segments lose proper termination and signal reflections bring down communication across the entire bus.",
      explanation:
        "A severed bus backbone leaves each half unterminated at the break, causing reflections that corrupt transmissions and make the bus a single point of failure.",
    },
    {
      id: "exp-cn-bus-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which hardware component connects an individual host's drop cable to the shared coaxial backbone in a Bus topology?",
      options: ["Router", "Tap (or BNC T-connector)", "Layer-3 switch", "Patch panel"],
      correctOptionIndex: 1,
      answer: "Tap (or BNC T-connector)",
      explanation:
        "A vampire tap or BNC T-connector bridges the host drop cable (or NIC) onto the shared coaxial backbone line.",
    },
    {
      id: "exp-cn-bus-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "As more workstations are tapped onto a classic shared Bus topology, how does network performance behave?",
      options: [
        "Per-host bandwidth stays constant because taps amplify signals.",
        "Collisions disappear completely once more than 10 hosts join.",
        "Latency drops monotonically due to shorter hops.",
        "Performance degrades because all hosts contend for the same shared medium and taps introduce signal attenuation.",
      ],
      correctOptionIndex: 3,
      answer:
        "Performance degrades because all hosts contend for the same shared medium and taps introduce signal attenuation.",
      explanation:
        "Every attached station shares one collision domain and adds tap insertion loss, raising collision probability and limiting total distance and station count.",
    },
  ],

  "cn-topo-star": [
    {
      id: "exp-cn-star-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "How many dedicated cables and switch ports are needed to connect 18 workstations in a simple single-switch Star topology?",
      options: [
        "17 cables and 17 ports",
        "18 cables and 18 ports",
        "153 cables and 17 ports per node",
        "19 cables and 18 ports",
      ],
      correctOptionIndex: 1,
      answer: "18 cables and 18 ports",
      explanation:
        "Each of the n = 18 hosts requires one point-to-point cable to its own port on the central switch, giving n = 18 cables and n = 18 switch ports (plus any optional uplink).",
    },
    {
      id: "exp-cn-star-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Why is fault isolation significantly easier in a Star topology than in a Bus topology?",
      options: [
        "Each host has an independent point-to-point link to the central device, so one bad cable affects only that host.",
        "Star topologies require no central device at all.",
        "Star topologies automatically reroute failed links through neighbor PCs.",
        "Star topologies use fewer total meters of cable than Bus.",
      ],
      correctOptionIndex: 0,
      answer:
        "Each host has an independent point-to-point link to the central device, so one bad cable affects only that host.",
      explanation:
        "Isolating faults is straightforward because link LEDs and individual cable runs localize failures to a single host port without disrupting the rest of the LAN.",
    },
    {
      id: "exp-cn-star-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "How many I/O ports are required on each host NIC in a pure Star topology connecting 50 computers?",
      options: ["49 ports", "50 ports", "2 ports", "1 port"],
      correctOptionIndex: 3,
      answer: "1 port",
      explanation:
        "Every peripheral node in a Star topology connects solely to the central hub or switch, so each end host needs only 1 network interface port.",
    },
    {
      id: "exp-cn-star-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Compared with a Bus topology, what is the main trade-off of deploying a Star topology?",
      options: [
        "Star cannot support twisted-pair Ethernet cabling.",
        "Star prevents adding new hosts without taking down the whole LAN.",
        "Star uses more total cabling and introduces the central hub/switch as a single point of failure.",
        "Star suffers from reflections if an end host powers off.",
      ],
      correctOptionIndex: 2,
      answer:
        "Star uses more total cabling and introduces the central hub/switch as a single point of failure.",
      explanation:
        "Every node needs a dedicated cable back to the center (higher cabling and switch cost), and if the central switch fails without redundancy, the entire LAN loses connectivity.",
    },
  ],

  "cn-topo-ring": [
    {
      id: "exp-cn-ring-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "In a bidirectional Ring topology of 9 nodes, what is the maximum number of hops between any two nodes along the shortest path?",
      options: ["8 hops", "9 hops", "4 hops", "5 hops"],
      correctOptionIndex: 2,
      answer: "4 hops",
      explanation:
        "In a bidirectional ring of n nodes, shortest-path hops are at most floor(n / 2) = floor(9 / 2) = 4 hops (versus n - 1 = 8 in a unidirectional ring).",
    },
    {
      id: "exp-cn-ring-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How does each node behave toward an incoming signal in a classic active Ring topology?",
      options: [
        "It passively absorbs the signal without retransmitting.",
        "It sends the signal directly to a central switch only.",
        "It drops every frame unless its MAC matches the source.",
        "It acts as a repeater, regenerating and forwarding bits to the next neighbor in the ring.",
      ],
      correctOptionIndex: 3,
      answer:
        "It acts as a repeater, regenerating and forwarding bits to the next neighbor in the ring.",
      explanation:
        "Each station in a classic active ring includes a repeater that regenerates the signal and forwards frames around the loop, which also means a failed node breaks a single-ring path unless bypassed.",
    },
    {
      id: "exp-cn-ring-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does Dual-Ring FDDI improve reliability over a single unidirectional Ring?",
      options: [
        "A secondary counter-rotating ring can wrap around a cable cut or failed node to keep the ring intact.",
        "It doubles the number of required terminators at each station.",
        "It replaces fiber with coaxial bus segments.",
        "It eliminates the need for any token or media-access rule.",
      ],
      correctOptionIndex: 0,
      answer:
        "A secondary counter-rotating ring can wrap around a cable cut or failed node to keep the ring intact.",
      explanation:
        "If one fiber link fails in a dual counter-rotating ring (like FDDI), adjacent stations loop traffic onto the backup ring (self-healing wrap) so all stations stay reachable.",
    },
    {
      id: "exp-cn-ring-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "In a unidirectional Ring of 6 stations labeled A-B-C-D-E-F clockwise, how many hops are required for A to send a frame to F?",
      options: ["1 hop", "5 hops", "3 hops", "6 hops"],
      correctOptionIndex: 1,
      answer: "5 hops",
      explanation:
        "Because transmission travels in only one direction (clockwise), the frame must traverse A->B->C->D->E->F, taking n - 1 = 5 hops.",
    },
  ],

  "cn-topo-mesh": [
    {
      id: "exp-cn-mesh-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A data center deploys a Full Mesh of 10 core spine routers with duplex point-to-point links. How many total links and ports per router are required?",
      options: [
        "10 links, 10 ports per router",
        "90 links, 10 ports per router",
        "55 links, 9 ports per router",
        "45 links, 9 ports per router",
      ],
      correctOptionIndex: 3,
      answer: "45 links, 9 ports per router",
      explanation:
        "A Full Mesh of n = 10 nodes requires n(n - 1)/2 = 10 x 9 / 2 = 45 duplex links, and each node connects to the other n - 1 = 9 nodes.",
    },
    {
      id: "exp-cn-mesh-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "If a Full Mesh requires 66 duplex point-to-point links, how many nodes are in the network?",
      options: ["11 nodes", "13 nodes", "12 nodes", "6 nodes"],
      correctOptionIndex: 2,
      answer: "12 nodes",
      explanation:
        "Solving n(n - 1)/2 = 66 gives n(n - 1) = 132. Since 12 x 11 = 132, the network has n = 12 nodes.",
    },
    {
      id: "exp-cn-mesh-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which property is a defining security and privacy advantage of a point-to-point Full Mesh topology?",
      options: [
        "Lowest cable count among all topologies",
        "Every pair of nodes communicates over a dedicated link, so unrelated nodes cannot eavesdrop on shared traffic.",
        "Zero configuration needed regardless of link count",
        "Automatic broadcast delivery without loops",
      ],
      correctOptionIndex: 1,
      answer:
        "Every pair of nodes communicates over a dedicated link, so unrelated nodes cannot eavesdrop on shared traffic.",
      explanation:
        "Because each link carries only traffic between its two endpoints, frames do not traverse unrelated hosts on a shared medium, improving privacy and eliminating congestion from third parties.",
    },
    {
      id: "exp-cn-mesh-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What is the asymptotic growth rate of links required as node count n grows in a Full Mesh topology?",
      options: ["O(n^2)", "O(n)", "O(log n)", "O(n log n)"],
      correctOptionIndex: 0,
      answer: "O(n^2)",
      explanation:
        "Because links = n(n - 1)/2 = (n^2 - n)/2, cabling and port costs grow quadratically, making full mesh impractical for large node counts.",
    },
  ],

  "cn-topo-tree": [
    {
      id: "exp-cn-tree-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A corporate campus wires 25 switches in a strict loop-free Tree topology. Exactly how many inter-switch links exist?",
      options: ["24 links", "25 links", "50 links", "300 links"],
      correctOptionIndex: 0,
      answer: "24 links",
      explanation:
        "Any connected acyclic graph (tree) with n nodes contains exactly n - 1 edges, so 25 switches are linked by 25 - 1 = 24 inter-switch links.",
    },
    {
      id: "exp-cn-tree-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which architectural pattern correctly describes the standard enterprise Tree (hierarchical) LAN design?",
      options: [
        "Hub -> Repeater -> Terminator",
        "Bus -> Ring -> Mesh",
        "Physical Coax -> Token -> Firewall",
        "Core -> Distribution (Aggregation) -> Access",
      ],
      correctOptionIndex: 3,
      answer: "Core -> Distribution (Aggregation) -> Access",
      explanation:
        "Enterprise campus networks organize switches hierarchically into Core (high-speed backbone), Distribution (routing/policy), and Access (end-host ports) layers.",
    },
    {
      id: "exp-cn-tree-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How many unique simple paths exist between any two distinct nodes in a strict Tree topology?",
      options: [
        "Zero if they are on different branches",
        "At least two",
        "Exactly one",
        "n - 1 paths",
      ],
      correctOptionIndex: 2,
      answer: "Exactly one",
      explanation:
        "A fundamental property of trees is that every pair of nodes is connected by exactly one simple path—meaning no loops, but also no alternate path if an ancestor link fails.",
    },
    {
      id: "exp-cn-tree-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What happens to connectivity in a Tree topology if a single non-leaf edge is severed?",
      options: [
        "All nodes remain reachable because trees are self-healing.",
        "The network partitions into two disconnected components.",
        "Only the root node disconnects while all children still reach each other.",
        "Broadcast storms immediately saturate both halves.",
      ],
      correctOptionIndex: 1,
      answer: "The network partitions into two disconnected components.",
      explanation:
        "Every edge in a tree is a bridge (cut-edge); removing any link splits the tree into two separate subtrees unable to communicate until redundancy (e.g., dual uplinks with STP) is added.",
    },
  ],

  // 2. cn-t-osi-tcpip (13 concepts)
  "cn-osi-model": [
    {
      id: "exp-cn-osi-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which option lists the seven OSI layers strictly from Layer 1 (bottom) to Layer 7 (top)?",
      options: [
        "Physical, Network, Data Link, Transport, Session, Presentation, Application",
        "Physical, Data Link, Transport, Network, Session, Presentation, Application",
        "Physical, Data Link, Network, Transport, Session, Presentation, Application",
        "Data Link, Physical, Network, Transport, Presentation, Session, Application",
      ],
      correctOptionIndex: 2,
      answer:
        "Physical, Data Link, Network, Transport, Session, Presentation, Application",
      explanation:
        "The OSI stack from bottom to top is L1 Physical, L2 Data Link, L3 Network, L4 Transport, L5 Session, L6 Presentation, L7 Application.",
    },
    {
      id: "exp-cn-osi-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In the OSI model, which layer provides a logical peer-to-peer service directly to the Application layer while relying on Session below it?",
      options: ["Transport Layer", "Presentation Layer", "Network Layer", "Data Link Layer"],
      correctOptionIndex: 1,
      answer: "Presentation Layer",
      explanation:
        "Layer N+1 consumes services from Layer N through a Service Access Point (SAP). Presentation (L6) directly serves Application (L7) while using Session (L5) beneath it.",
    },
    {
      id: "exp-cn-osi-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which statement correctly distinguishes a Service from a Protocol in layered network architectures?",
      options: [
        "A service is a vertical contract specifying what a layer provides to the layer above, while a protocol is a horizontal rule set between peer layers on different hosts.",
        "A service runs horizontally between routers, while a protocol runs vertically inside one host.",
        "Services exist only at Layer 7, while protocols exist only at Layers 1 to 3.",
        "Service and protocol are interchangeable terms for the exact same specification.",
      ],
      correctOptionIndex: 0,
      answer:
        "A service is a vertical contract specifying what a layer provides to the layer above, while a protocol is a horizontal rule set between peer layers on different hosts.",
      explanation:
        "Layers communicate vertically via interfaces/services inside the same machine and logically horizontally with equal-level peers using protocol rules.",
    },
    {
      id: "exp-cn-osi-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "When sending an HTTPS request across a Layer-2 switch and a Layer-3 router, which devices inspect the Layer-4 (TCP) header?",
      options: [
        "Both the Layer-2 switch and the Layer-3 router",
        "The Layer-3 router only",
        "The Layer-2 switch only",
        "Only the communicating end hosts (unless a stateful firewall/NAT/LB inspects L4)",
      ],
      correctOptionIndex: 3,
      answer:
        "Only the communicating end hosts (unless a stateful firewall/NAT/LB inspects L4)",
      explanation:
        "A pure L2 switch stops at Data Link (L2) and a pure L3 router stops at Network (L3); Transport (L4) is end-to-end between source and destination hosts.",
    },
  ],

  "cn-osi-layer1-physical": [
    {
      id: "exp-cn-l1-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which pair of devices operates strictly at OSI Layer 1 (Physical Layer)?",
      options: [
        "Bridge and Switch",
        "Repeater and Passive/Active Hub",
        "Router and Gateway",
        "Proxy Server and Firewall",
      ],
      correctOptionIndex: 1,
      answer: "Repeater and Passive/Active Hub",
      explanation:
        "Repeaters and hubs operate solely on raw electrical/optical bits—regenerating and flooding signals without examining MAC or IP addresses.",
    },
    {
      id: "exp-cn-l1-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which responsibility belongs to the Physical Layer rather than the Data Link Layer?",
      options: [
        "MAC address learning",
        "Frame delimiting with flags",
        "Bit synchronization, line coding (e.g., Manchester), and modulation",
        "CRC-32 error detection over frames",
      ],
      correctOptionIndex: 2,
      answer: "Bit synchronization, line coding (e.g., Manchester), and modulation",
      explanation:
        "Layer 1 governs bit representation, clocking/synchronization, signaling voltage/light levels, connectors, and transmission mode; framing, MAC addressing, and CRC belong to Layer 2.",
    },
    {
      id: "exp-cn-l1-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does a Layer-1 repeater differ from an analog amplifier?",
      options: [
        "A repeater boosts both signal and noise linearly.",
        "An amplifier converts fiber optics into Ethernet frames.",
        "A repeater buffers IP packets for routing.",
        "A repeater regenerates clean digital 0s and 1s, discarding accumulated noise instead of amplifying it.",
      ],
      correctOptionIndex: 3,
      answer:
        "A repeater regenerates clean digital 0s and 1s, discarding accumulated noise instead of amplifying it.",
      explanation:
        "Analog amplifiers magnify both the original signal and added noise; digital repeaters decode the thresholded bit pattern and transmit a freshly shaped waveform.",
    },
    {
      id: "exp-cn-l1-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why does Manchester encoding never suffer from loss of clock synchronization during long runs of consecutive 0s or 1s?",
      options: [
        "Every single bit period contains a guaranteed mid-bit voltage transition.",
        "It appends a 32-bit CRC after every byte.",
        "It doubles channel bandwidth using QAM-256.",
        "It removes the need for a receiver altogether.",
      ],
      correctOptionIndex: 0,
      answer: "Every single bit period contains a guaranteed mid-bit voltage transition.",
      explanation:
        "Manchester encoding is self-clocking because each bit transitions at the center of the bit interval (high-to-low or low-to-high), at the cost of requiring twice the signaling baud rate of NRZ.",
    },
  ],

  "cn-osi-layer2-datalink": [
    {
      id: "exp-cn-l2-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which sublayer of the IEEE 802 Data Link Layer handles multiplexing protocols above it (such as IPv4 vs IPv6) and optionally flow/error control?",
      options: [
        "MAC (Media Access Control)",
        "PHY (Physical Coding)",
        "UDP (User Datagram Protocol)",
        "LLC (Logical Link Control — IEEE 802.2)",
      ],
      correctOptionIndex: 3,
      answer: "LLC (Logical Link Control — IEEE 802.2)",
      explanation:
        "IEEE 802 splits Layer 2 into LLC (upper sublayer bridging to Network layer protocols) and MAC (lower sublayer handling hardware addressing and channel access).",
    },
    {
      id: "exp-cn-l2-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which type of delivery is provided directly by the Data Link Layer (Layer 2)?",
      options: [
        "Node-to-node (hop-to-hop) delivery across a single link",
        "Process-to-process delivery across the Internet",
        "Host-to-host delivery across multiple routers",
        "User-to-application message formatting",
      ],
      correctOptionIndex: 0,
      answer: "Node-to-node (hop-to-hop) delivery across a single link",
      explanation:
        "Layer 2 delivers frames only between adjacent nodes sharing a physical link; end-to-end host delivery belongs to Layer 3, and process-to-process delivery belongs to Layer 4.",
    },
    {
      id: "exp-cn-l2-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A link-layer frame carries a 1,480-byte payload with a 16-byte header and a 4-byte FCS trailer. What is the framing efficiency?",
      options: ["96.5%", "98.67%", "97.2%", "99.1%"],
      correctOptionIndex: 1,
      answer: "98.67%",
      explanation:
        "Framing efficiency eta = P / (P + H + T) = 1480 / (1480 + 16 + 4) = 1480 / 1500 = 0.9867, or 98.67%.",
    },
    {
      id: "exp-cn-l2-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "When an Ethernet frame fails CRC verification at a Layer-2 switch, what happens to the frame?",
      options: [
        "The switch flips the bad bit using Hamming recovery and forwards it.",
        "The switch returns an ICMP Destination Unreachable packet.",
        "The switch silently drops the frame without sending a retransmission request.",
        "The switch floods the frame out all ports to notify neighbors.",
      ],
      correctOptionIndex: 2,
      answer:
        "The switch silently drops the frame without sending a retransmission request.",
      explanation:
        "Ethernet implements error detection (not hop-by-hop ARQ recovery). Corrupted frames are discarded silently; upper protocols like TCP handle retransmission if required.",
    },
  ],

  "cn-osi-layer3-network": [
    {
      id: "exp-cn-l3-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which function is uniquely a core responsibility of OSI Layer 3 (Network Layer)?",
      options: [
        "Logical addressing (IP), routing, and packet forwarding across heterogeneous networks",
        "Port-number multiplexing between browser tabs",
        "MAC-layer CSMA/CD contention control",
        "Character encoding conversion between ASCII and UTF-8",
      ],
      correctOptionIndex: 0,
      answer:
        "Logical addressing (IP), routing, and packet forwarding across heterogeneous networks",
      explanation:
        "Layer 3 provides logical host addresses, computes end-to-end routes (via routing protocols), forwards packets across routers, and handles fragmentation when needed.",
    },
    {
      id: "exp-cn-l3-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which statement accurately contrasts forwarding and routing at Layer 3?",
      options: [
        "Forwarding builds routing tables using OSPF/BGP; routing moves packets from input port to output port.",
        "Forwarding is the local per-packet action of moving a packet to the next-hop interface using the FIB, while routing is the network-wide process of computing paths.",
        "Forwarding operates at Layer 7 while routing operates at Layer 2.",
        "Both terms mean the exact same table lookup executed inside a switch.",
      ],
      correctOptionIndex: 1,
      answer:
        "Forwarding is the local per-packet action of moving a packet to the next-hop interface using the FIB, while routing is the network-wide process of computing paths.",
      explanation:
        "Forwarding is data-plane packet movement inside a single router (nanoseconds); routing is control-plane path computation across the topology (OSPF, BGP, RIP).",
    },
    {
      id: "exp-cn-l3-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "Host A sends an IP packet to Host B through 3 intermediate routers (R1, R2, R3). Assuming no NAT, how do the source/destination IP and MAC addresses change?",
      options: [
        "Both IP and MAC addresses change at every router.",
        "Both IP and MAC addresses remain unchanged end-to-end.",
        "MAC addresses change at every hop while IP addresses change only at the last router.",
        "IP addresses stay the same end-to-end while source and destination MAC addresses are rewritten at every hop.",
      ],
      correctOptionIndex: 3,
      answer:
        "IP addresses stay the same end-to-end while source and destination MAC addresses are rewritten at every hop.",
      explanation:
        "Logical IP addresses identify the end hosts across the whole journey (absent NAT), whereas Layer-2 MAC headers only address the immediate link and are replaced by each router.",
    },
    {
      id: "exp-cn-l3-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why does Layer 3 include a TTL (Time To Live) / Hop Limit field in IP headers?",
      options: [
        "To measure exact round-trip latency in milliseconds",
        "To encrypt the transport payload",
        "To prevent packets trapped in routing loops from circulating indefinitely",
        "To reserve switch buffer memory",
      ],
      correctOptionIndex: 2,
      answer:
        "To prevent packets trapped in routing loops from circulating indefinitely",
      explanation:
        "Each router decrements TTL by 1 and drops the packet (returning ICMP Time Exceeded) when TTL reaches 0, bounding packet lifetime during transient routing loops.",
    },
  ],

  "cn-osi-layer4-transport": [
    {
      id: "exp-cn-l4-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which tuple uniquely identifies a TCP socket connection on a host stack?",
      options: [
        "(Source MAC, Destination MAC)",
        "(Destination IP, Protocol)",
        "(Source IP, Source Port, Destination IP, Destination Port)",
        "(VLAN ID, TTL, Port Number)",
      ],
      correctOptionIndex: 2,
      answer: "(Source IP, Source Port, Destination IP, Destination Port)",
      explanation:
        "TCP demultiplexes incoming segments using the 4-tuple of source/destination IP addresses and source/destination ports, allowing many concurrent connections to the same server port.",
    },
    {
      id: "exp-cn-l4-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does Transport-layer flow control differ from congestion control?",
      options: [
        "Flow control handles routing loops; congestion control compresses HTTP payloads.",
        "Both terms refer strictly to CRC checksum verification.",
        "Flow control throttles the entire ISP backbone; congestion control protects only one receiver buffer.",
        "Flow control prevents a fast sender from overwhelming a slow receiver's buffer, while congestion control prevents senders from overwhelming the network itself.",
      ],
      correctOptionIndex: 3,
      answer:
        "Flow control prevents a fast sender from overwhelming a slow receiver's buffer, while congestion control prevents senders from overwhelming the network itself.",
      explanation:
        "In TCP, the advertised receive window (rwnd) implements end-to-end flow control, while the congestion window (cwnd) regulates traffic against intermediate router buffer exhaustion.",
    },
    {
      id: "exp-cn-l4-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which IANA port range is designated as Registered (User) Ports?",
      options: ["0 to 1,023", "1,024 to 49,151", "49,152 to 65,535", "1 to 65,000"],
      correctOptionIndex: 1,
      answer: "1,024 to 49,151",
      explanation:
        "IANA defines 0-1,023 as Well-Known (System) Ports, 1,024-49,151 as Registered (User) Ports, and 49,152-65,535 as Dynamic/Ephemeral (Private) Ports.",
    },
    {
      id: "exp-cn-l4-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A real-time multiplayer game prefers delivering fresh positional updates immediately rather than stalling for lost old packets. Which Layer-4 protocol fits best?",
      options: ["UDP", "TCP", "ICMP", "ARP"],
      correctOptionIndex: 0,
      answer: "UDP",
      explanation:
        "UDP avoids connection setup, retransmission delays, and head-of-line blocking, making it ideal for low-latency streams where outdated packets lose value.",
    },
  ],

  "cn-osi-layer5-session": [
    {
      id: "exp-cn-l5-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which mechanism allows two endpoints to coordinate whether communication proceeds in half-duplex or full-duplex turns at OSI Layer 5?",
      options: ["Error framing", "Dialog control", "ARP resolution", "Path routing"],
      correctOptionIndex: 1,
      answer: "Dialog control",
      explanation:
        "Session layer (Layer 5) manages dialog control—deciding which side transmits when in half-duplex exchanges or enabling simultaneous full-duplex sessions—alongside session setup, maintenance, and teardown.",
    },
    {
      id: "exp-cn-l5-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A 10 GB database backup drops at 7.2 GB due to a network outage and resumes cleanly from the 7 GB checkpoint without resending earlier blocks. Which OSI layer models this checkpointing capability?",
      options: [
        "Physical Layer (L1)",
        "Network Layer (L3)",
        "Data Link Layer (L2)",
        "Session Layer (L5)",
      ],
      correctOptionIndex: 3,
      answer: "Session Layer (L5)",
      explanation:
        "Synchronization (adding major/minor recovery checkpoints inside a dialog stream) is a classic OSI Layer-5 Session function, though modern TCP/IP apps implement it at the application layer.",
    },
    {
      id: "exp-cn-l5-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which of the following protocols/APIs is commonly mapped to OSI Layer 5 (Session)?",
      options: [
        "IEEE 802.3 Ethernet",
        "IPv6 ICMP",
        "NetBIOS / RPC session management (PPTP, SIP)",
        "JPEG compression",
      ],
      correctOptionIndex: 2,
      answer: "NetBIOS / RPC session management (PPTP, SIP)",
      explanation:
        "Classic examples cited for Session-layer functionality include NetBIOS sessions, RPC session bindings, PPTP control sessions, and SIP call dialogs.",
    },
    {
      id: "exp-cn-l5-6",
      type: "Assertion-Reasoning",
      difficulty: "Intermediate",
      question:
        "Assertion (A): In modern web applications over TCP/IP, session tracking is handled by protocols like TLS session IDs, cookies, or RPC libraries rather than a separate OS Session header. Reason (R): The TCP/IP model omits distinct Session and Presentation layers, folding them into the Application layer.",
      options: [
        "Both A and R are true, and R is the correct explanation of A.",
        "Both A and R are true, but R is not the correct explanation of A.",
        "A is true, but R is false.",
        "A is false, but R is true.",
      ],
      correctOptionIndex: 0,
      answer: "Both A and R are true, and R is the correct explanation of A.",
      explanation:
        "TCP/IP merges OSI Layers 5, 6, and 7 into its Application layer, so session state and checkpoints live in application-layer protocols or user-space libraries.",
    },
  ],

  "cn-osi-layer6-presentation": [
    {
      id: "exp-cn-l6-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which triad of functions uniquely defines OSI Layer 6 (Presentation Layer)?",
      options: [
        "Translation (encoding/syntax), Encryption/Decryption, and Compression",
        "Routing, Fragmentation, and Congestion Control",
        "Framing, MAC Addressing, and CRC Detection",
        "Token Passing, Cabling, and Signal Modulation",
      ],
      correctOptionIndex: 0,
      answer: "Translation (encoding/syntax), Encryption/Decryption, and Compression",
      explanation:
        "Layer 6 ensures interoperability of data representation across systems via translation (ASCII/EBCDIC/UTF-8, ASN.1, endianness), cryptographic confidentiality, and compression.",
    },
    {
      id: "exp-cn-l6-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why does Layer 6 resolve differences such as big-endian vs. little-endian byte order and ASCII vs. EBCDIC encoding?",
      options: [
        "To shorten Layer-2 switch MAC tables",
        "To lower copper cable attenuation",
        "To guarantee heterogeneous sender and receiver hosts interpret the same abstract data syntax identically",
        "To prevent Ethernet collision detection timeouts",
      ],
      correctOptionIndex: 2,
      answer:
        "To guarantee heterogeneous sender and receiver hosts interpret the same abstract data syntax identically",
      explanation:
        "Translation converts machine-specific formats into a canonical wire syntax (such as network byte order or ASN.1/JSON/UTF-8) so differing CPU architectures agree on meaning.",
    },
    {
      id: "exp-cn-l6-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A developer encrypts a 10 MB JSON response with AES-256 and then runs gzip on the ciphertext, observing the output size barely shrinks (or slightly grows). Why?",
      options: [
        "gzip only works on binary images, not encrypted bytes.",
        "AES-256 automatically doubles file size before gzip runs.",
        "JSON files cannot be compressed by any algorithm.",
        "Strong ciphertext resembles high-entropy random data with virtually no statistical redundancy left to compress.",
      ],
      correctOptionIndex: 3,
      answer:
        "Strong ciphertext resembles high-entropy random data with virtually no statistical redundancy left to compress.",
      explanation:
        "Proper encryption maximizes entropy and removes repeatable patterns, so compression must happen before encryption (taking care regarding side-channel leaks like CRIME in TLS).",
    },
    {
      id: "exp-cn-l6-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which example represents Presentation-layer formatting rather than Session-layer or Transport-layer functionality?",
      options: [
        "TCP three-way handshake (SYN, SYN-ACK, ACK)",
        "Serializing a structured object into ASN.1 / UTF-8 JSON representation",
        "Inserting recovery sync points mid-transfer",
        "Assigning ephemeral client port 51432",
      ],
      correctOptionIndex: 1,
      answer: "Serializing a structured object into ASN.1 / UTF-8 JSON representation",
      explanation:
        "Data serialization, character encoding, compression, and encryption represent syntax/format (Layer 6), while handshakes/ports are Layer 4 and sync points are Layer 5.",
    },
  ],

  "cn-osi-layer7-application": [
    {
      id: "exp-cn-l7-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which protocol pair operates strictly at OSI Layer 7 (Application Layer)?",
      options: [
        "IP and ICMP",
        "TCP and UDP",
        "ARP and Ethernet",
        "DNS and SMTP",
      ],
      correctOptionIndex: 3,
      answer: "DNS and SMTP",
      explanation:
        "DNS (domain resolution) and SMTP (email transfer) are application-layer protocols directly providing network services to user applications; IP/ICMP are L3, TCP/UDP are L4, and Ethernet is L2.",
    },
    {
      id: "exp-cn-l7-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which architectural pair distinguishes a client-server email/web model from a peer-to-peer (P2P) file-sharing model?",
      options: [
        "P2P requires dedicated always-on data center servers for every file block.",
        "In client-server, always-on servers listen for client requests; in P2P, end hosts act simultaneously as clients and servers.",
        "Client-server networks cannot run over TCP.",
        "P2P bypasses the IP and Ethernet layers completely.",
      ],
      correctOptionIndex: 1,
      answer:
        "In client-server, always-on servers listen for client requests; in P2P, end hosts act simultaneously as clients and servers.",
      explanation:
        "Client-server separates fixed, well-known servers from requesting clients, whereas P2P peers both upload and download resources directly with one another (e.g., BitTorrent).",
    },
    {
      id: "exp-cn-l7-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which standard Application-layer protocol is used to dynamically lease IP addresses, subnet masks, and default gateways to LAN clients?",
      options: ["DHCP", "FTP", "SSH", "SNMP"],
      correctOptionIndex: 0,
      answer: "DHCP",
      explanation:
        "DHCP (Dynamic Host Configuration Protocol, UDP ports 67/68) automates host IP configuration using the DORA exchange (Discover, Offer, Request, Acknowledge).",
    },
    {
      id: "exp-cn-l7-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A network engineer needs to poll router interface counters and receive trap alerts when a fiber link goes down. Which Layer-7 protocol is specifically built for this?",
      options: ["POP3", "Telnet", "SNMP", "NTP"],
      correctOptionIndex: 2,
      answer: "SNMP",
      explanation:
        "SNMP (Simple Network Management Protocol, UDP 161/162) monitors and manages network devices via MIB objects, polling queries, and asynchronous trap alerts.",
    },
  ],

  "cn-tcpip-model": [
    {
      id: "exp-cn-tcpip-3",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which historical statement accurately compares the development order of the OSI and TCP/IP models?",
      options: [
        "OSI protocols were deployed globally first, and TCP/IP replaced them purely as an academic model.",
        "TCP/IP grew from real ARPANET protocols first and formalized the model later; OSI defined the reference model before protocols were standardized.",
        "Both models were created simultaneously by IEEE in 1995.",
        "TCP/IP contains 7 layers while OSI contains 4 layers.",
      ],
      correctOptionIndex: 1,
      answer:
        "TCP/IP grew from real ARPANET protocols first and formalized the model later; OSI defined the reference model before protocols were standardized.",
      explanation:
        "TCP/IP evolved pragmatically from working DARPA/ARPANET implementations (protocol-first), whereas ISO designed the 7-layer OSI framework before developing protocols (model-first).",
    },
    {
      id: "exp-cn-tcpip-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In the classic 4-layer DoD TCP/IP model, which two OSI layers are combined into the single 'Network Access' (Link) layer?",
      options: [
        "Physical and Data Link",
        "Data Link and Network",
        "Network and Transport",
        "Session and Presentation",
      ],
      correctOptionIndex: 0,
      answer: "Physical and Data Link",
      explanation:
        "The original 4-layer DoD model merges OSI L1 (Physical) and L2 (Data Link) into Network Access (Link), while the 5-layer textbook model separates them back out.",
    },
    {
      id: "exp-cn-tcpip-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why is the Internet architecture often described as having an 'hourglass' shape centered on IP?",
      options: [
        "Because only two application protocols exist over IP.",
        "Because Ethernet frames are wider at the header than at the payload.",
        "Because many diverse application protocols above and many link technologies below all converge onto one narrow IP waist.",
        "Because TCP timers count down like sand in an hourglass.",
      ],
      correctOptionIndex: 2,
      answer:
        "Because many diverse application protocols above and many link technologies below all converge onto one narrow IP waist.",
      explanation:
        "IP acts as the universal interoperability waist, allowing arbitrary applications (HTTP, DNS, SSH) to traverse arbitrary links (Ethernet, Wi-Fi, LTE, fiber) seamlessly.",
    },
    {
      id: "exp-cn-tcpip-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "In the OSI model, the Network layer offers both connection-oriented and connectionless modes. How does standard TCP/IP handle this?",
      options: [
        "IP is connection-oriented, and both TCP and UDP are connectionless.",
        "TCP/IP requires connection-oriented circuits at every layer.",
        "TCP/IP supports no connection-oriented protocol anywhere in the stack.",
        "IP at the Internet layer is strictly connectionless (best-effort), while Transport offers both connection-oriented (TCP) and connectionless (UDP).",
      ],
      correctOptionIndex: 3,
      answer:
        "IP at the Internet layer is strictly connectionless (best-effort), while Transport offers both connection-oriented (TCP) and connectionless (UDP).",
      explanation:
        "Standard IPv4/IPv6 forwards independent datagrams without setup state; reliability and connection state reside primarily at Layer 4 via TCP.",
    },
  ],

  "cn-tcpip-layers": [
    {
      id: "exp-cn-tcplay-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which IPv4 'Protocol' field values correctly identify ICMP, TCP, and UDP payloads?",
      options: [
        "TCP=1, UDP=6, ICMP=17",
        "ICMP=17, TCP=1, UDP=6",
        "ICMP=1, TCP=6, UDP=17",
        "ICMP=6, TCP=17, UDP=1",
      ],
      correctOptionIndex: 2,
      answer: "ICMP=1, TCP=6, UDP=17",
      explanation:
        "IANA assigns IPv4 Protocol numbers 1 to ICMP, 6 to TCP, and 17 to UDP (and IPv6 uses the Next Header field with the exact same numbers).",
    },
    {
      id: "exp-cn-tcplay-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which EtherType hex values in an Ethernet II header distinguish IPv4, ARP, and IPv6?",
      options: [
        "IPv4: 0x0800, ARP: 0x0806, IPv6: 0x86DD",
        "IPv4: 0x0806, ARP: 0x0800, IPv6: 0x8100",
        "IPv4: 0x0001, ARP: 0x0006, IPv6: 0x0011",
        "IPv4: 0x86DD, ARP: 0x0806, IPv6: 0x0800",
      ],
      correctOptionIndex: 0,
      answer: "IPv4: 0x0800, ARP: 0x0806, IPv6: 0x86DD",
      explanation:
        "The 2-byte EtherType field demultiplexes L2 payloads: 0x0800 = IPv4, 0x0806 = ARP, 0x86DD = IPv6 (and 0x8100 marks an 802.1Q VLAN tag).",
    },
    {
      id: "exp-cn-tcplay-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Where is the ICMP protocol conceptually placed within the TCP/IP suite?",
      options: [
        "Application layer alongside FTP",
        "Physical layer inside fiber transceivers",
        "Link layer inside Ethernet FCS",
        "Internet (Network) layer—carried inside IP datagrams to report errors and diagnostics",
      ],
      correctOptionIndex: 3,
      answer:
        "Internet (Network) layer—carried inside IP datagrams to report errors and diagnostics",
      explanation:
        "Even though ICMP messages are encapsulated within IP packets (Protocol 1), ICMP provides core IP control/diagnostic signaling (echo, TTL exceeded, unreachable) and belongs conceptually to the Internet layer.",
    },
    {
      id: "exp-cn-tcplay-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which TCP/IP layer performs protocol demultiplexing via destination port numbers (e.g., 443 for HTTPS, 53 for DNS)?",
      options: [
        "Internet Layer",
        "Transport Layer",
        "Link / Network Access Layer",
        "Physical Layer",
      ],
      correctOptionIndex: 1,
      answer: "Transport Layer",
      explanation:
        "Demultiplexing works hierarchically: EtherType selects L3 (IP), IP Protocol selects L4 (TCP/UDP), and L4 port numbers deliver payloads to the correct L7 process/socket.",
    },
  ],

  "cn-encapsulation": [
    {
      id: "exp-cn-encap-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "An application sends 100 bytes of HTTP data over TCP (20-byte header), IPv4 (20-byte header), and standard Ethernet II (14-byte header + 4-byte FCS, no VLAN tag, no preamble). What is the total Ethernet frame size?",
      options: ["140 bytes", "146 bytes", "154 bytes", "158 bytes"],
      correctOptionIndex: 3,
      answer: "158 bytes",
      explanation:
        "Total frame size = 100 (data) + 20 (TCP) + 20 (IPv4) + 14 (Ethernet header) + 4 (FCS) = 158 bytes (well above Ethernet's 64-byte minimum, so zero padding is needed).",
    },
    {
      id: "exp-cn-encap-4",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which layer adds BOTH a header AND a trailer during standard top-down encapsulation?",
      options: [
        "Application Layer",
        "Transport Layer",
        "Data Link Layer",
        "Network Layer",
      ],
      correctOptionIndex: 2,
      answer: "Data Link Layer",
      explanation:
        "TCP, IP, and typical application protocols prepend headers only, while Data Link protocols (like Ethernet) add both a header and an FCS/CRC trailer for frame error checking.",
    },
    {
      id: "exp-cn-encap-5",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "An application sends 1,460 bytes of TCP payload inside a 20-byte TCP header, 20-byte IPv4 header, and 18-byte Ethernet II header+FCS (excluding L1 preamble/IFG). Approximately what percentage of the L2 frame is pure application goodput?",
      options: ["96.18%", "94.93%", "98.81%", "91.25%"],
      correctOptionIndex: 0,
      answer: "96.18%",
      explanation:
        "Total L2 frame = 1460 + 20 + 20 + 18 = 1518 bytes. Header efficiency (goodput ratio) = 1460 / 1518 = 0.9618, or 96.18%.",
    },
    {
      id: "exp-cn-encap-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the maximum payload size (MSS) for TCP when running over IPv6 (40-byte fixed header, no extension headers) and TCP (20-byte header) on a 1,500-byte MTU link?",
      options: ["1,460 bytes", "1,440 bytes", "1,420 bytes", "1,480 bytes"],
      correctOptionIndex: 1,
      answer: "1,440 bytes",
      explanation:
        "IPv6 uses a 40-byte header instead of IPv4's 20 bytes, so MSS = MTU - IPv6 header - TCP header = 1500 - 40 - 20 = 1,440 bytes.",
    },
  ],

  "cn-decapsulation": [
    {
      id: "exp-cn-decap-3",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "During bottom-up decapsulation at the receiving host, what happens to each layer's header after the layer validates and reads its control fields?",
      options: [
        "It is stripped off before the remaining SDU (payload) is passed upward to the next layer.",
        "It is forwarded intact to the web browser for display.",
        "It is appended to the end of the application message as a trailer.",
        "It is broadcast back onto the LAN for confirmation.",
      ],
      correctOptionIndex: 0,
      answer:
        "It is stripped off before the remaining SDU (payload) is passed upward to the next layer.",
      explanation:
        "Decapsulation reverses encapsulation step by step: each layer verifies/processes its own header (and trailer at L2), removes it, and hands the inner payload upward via demultiplexing.",
    },
    {
      id: "exp-cn-decap-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A packet arrives at a receiving host with a valid Ethernet FCS and matching destination MAC, but an unallocated UDP destination port where no process is listening. At which layer is the packet rejected?",
      options: [
        "Data Link Layer (L2)",
        "Transport Layer (L4)",
        "Physical Layer (L1)",
        "Presentation Layer (L6)",
      ],
      correctOptionIndex: 1,
      answer: "Transport Layer (L4)",
      explanation:
        "Layers 1, 2, and 3 succeed and strip their headers; Layer 4 checks the UDP destination port, finds no bound socket, drops the datagram, and typically triggers ICMP Port Unreachable.",
    },
    {
      id: "exp-cn-decap-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When an Ethernet frame arrives at a host NIC whose destination MAC is neither the NIC's burned-in MAC, broadcast, nor a subscribed multicast address (and promiscuous mode is off), what occurs?",
      options: [
        "TCP sends a RST segment to the sender.",
        "The IP layer routes the packet to the default gateway.",
        "The NIC discards the frame at Layer 2 without passing it upward to the IP stack.",
        "The OS strips the Ethernet header and passes the packet to DNS.",
      ],
      correctOptionIndex: 2,
      answer:
        "The NIC discards the frame at Layer 2 without passing it upward to the IP stack.",
      explanation:
        "Hardware MAC filtering prevents wasting CPU interrupts; non-matching unicast frames are silently dropped inside the NIC before reaching Layer 3.",
    },
    {
      id: "exp-cn-decap-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Compare the number of headers stripped during packet processing by a pure L2 switch, a pure L3 router, and the final destination host.",
      options: [
        "Switch: 2, Router: 3, Host: 7",
        "Switch: 0, Router: 1, Host: 2",
        "Switch: 1, Router: 1, Host: 4",
        "Switch: inspects L2 only (no re-encap unless VLAN tag rewrite), Router: strips/rebuilds L2 (keeps L3/L4), Host: strips L2 -> L3 -> L4 up to app.",
      ],
      correctOptionIndex: 3,
      answer:
        "Switch: inspects L2 only (no re-encap unless VLAN tag rewrite), Router: strips/rebuilds L2 (keeps L3/L4), Host: strips L2 -> L3 -> L4 up to app.",
      explanation:
        "Intermediate devices peel only up to the layer they operate on: L2 switches forward frames, L3 routers strip old L2 and build a new L2 frame for the next hop (decrementing TTL and updating IP checksum), and only the endpoint decapsulates all layers.",
    },
  ],

  "cn-physical-media-signals": [
    {
      id: "exp-cn-media-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A noiseless channel has a bandwidth of 3 kHz and transmits signals with 16 discrete voltage levels. By Nyquist's theorem, what is the maximum bitrate?",
      options: ["12 kbps", "48 kbps", "24 kbps", "6 kbps"],
      correctOptionIndex: 2,
      answer: "24 kbps",
      explanation:
        "Nyquist formula: C = 2B log_2(L) = 2 x 3,000 x log_2(16) = 6,000 x 4 = 24,000 bps = 24 kbps.",
    },
    {
      id: "exp-cn-media-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A noisy channel has bandwidth B = 20 kHz and SNR_dB = 30 dB. Using Shannon's capacity formula, which value is closest to the theoretical maximum bitrate?",
      options: ["60 kbps", "200 kbps", "100 kbps", "600 kbps"],
      correctOptionIndex: 1,
      answer: "200 kbps",
      explanation:
        "SNR_dB = 30 dB corresponds to linear SNR = 10^(30/10) = 1,000. C = B log_2(1 + 1000) = 20,000 x log_2(1001) ≈ 20,000 x 9.967 ≈ 199.3 kbps (~200 kbps).",
    },
    {
      id: "exp-cn-media-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In twisted-pair copper cabling (such as Cat6), what is the primary physical reason pairs of wires are twisted together?",
      options: [
        "To eliminate the need for outer insulation jackets",
        "To increase total conductor resistance",
        "To prevent light dispersion inside copper",
        "To cancel out electromagnetic interference (EMI) and crosstalk across the two wires",
      ],
      correctOptionIndex: 3,
      answer:
        "To cancel out electromagnetic interference (EMI) and crosstalk across the two wires",
      explanation:
        "Twisting keeps both conductors equally exposed to external EMI so induced noise affects both wires nearly identically and cancels at the differential receiver.",
    },
    {
      id: "exp-cn-media-6",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which impairment specifically refers to higher-frequency components of a signal traveling at different speeds than lower-frequency components (or light rays taking paths of varying lengths in fiber)?",
      options: ["Dispersion / Distortion", "Attenuation", "Thermal noise", "Crosstalk"],
      correctOptionIndex: 0,
      answer: "Dispersion / Distortion",
      explanation:
        "Dispersion (modal/chromatic in fiber) and phase distortion spread pulses over time, causing inter-symbol interference (ISI) at high bitrates; attenuation is amplitude loss.",
    },
  ],

  // 3. cn-t-datalink (4 concepts)
  "cn-data-link-framing-crc": [
    {
      id: "exp-cn-crc-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Using standard Hamming single-bit error-correcting code, what is the minimum number of parity (redundant) bits r required to protect an m = 8-bit data word?",
      options: ["3 bits", "4 bits", "5 bits", "8 bits"],
      correctOptionIndex: 1,
      answer: "4 bits",
      explanation:
        "Hamming inequality: 2^r >= m + r + 1. For m = 8: r = 3 gives 8 >= 12 (false); r = 4 gives 16 >= 13 (true). Thus 4 parity bits are needed (12-bit codeword).",
    },
    {
      id: "exp-cn-crc-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A Stop-and-Wait link has transmission delay T_t = 1 ms and one-way propagation delay T_p = 2 ms. What is the link utilization (efficiency)?",
      options: ["20%", "33.3%", "50%", "25%"],
      correctOptionIndex: 0,
      answer: "20%",
      explanation:
        "Normalized propagation parameter a = T_p / T_t = 2 / 1 = 2. Stop-and-Wait efficiency eta = 1 / (1 + 2a) = 1 / (1 + 4) = 1/5 = 20%.",
    },
    {
      id: "exp-cn-crc-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "In CRC error detection, why does polynomial division use XOR (modulo-2 arithmetic) instead of ordinary binary subtraction with borrows?",
      options: [
        "Modulo-2 XOR ensures every codeword is encrypted.",
        "Regular subtraction produces negative numbers that cannot be stored in Ethernet.",
        "XOR only works when the payload length is a power of 2.",
        "Modulo-2 addition and subtraction are identical and carry/borrow-free, making hardware shift-register implementations fast and exact over GF(2).",
      ],
      correctOptionIndex: 3,
      answer:
        "Modulo-2 addition and subtraction are identical and carry/borrow-free, making hardware shift-register implementations fast and exact over GF(2).",
      explanation:
        "CRC operates over the finite field GF(2) where addition and subtraction both reduce to bitwise XOR, enabling simple LFSR circuits and strong algebraic burst-error guarantees.",
    },
    {
      id: "exp-cn-crc-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "If a CRC generator polynomial G(x) has degree r (for example x^5 + x^2 + 1 has degree 5), how many bits are in the binary divisor and what is the longest burst error guaranteed to be detected?",
      options: [
        "5-bit divisor; guarantees up to 4-bit burst",
        "4-bit divisor; guarantees up to 5-bit burst",
        "6-bit divisor; guarantees up to 5-bit burst",
        "6-bit divisor; guarantees up to 6-bit burst",
      ],
      correctOptionIndex: 2,
      answer: "6-bit divisor; guarantees up to 5-bit burst",
      explanation:
        "A degree-r polynomial produces an (r + 1)-bit divisor (6 bits for degree 5), appends r = 5 check bits, and catches 100% of burst errors of length <= r (up to 5 bits).",
    },
  ],

  "cn-mac-address": [
    {
      id: "exp-cn-mac-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Out of the total 2^48 possible EUI-48 MAC addresses, how many are globally unique unicast addresses (I/G = 0 and U/L = 0)?",
      options: ["2^48", "2^47", "2^24", "2^46"],
      correctOptionIndex: 3,
      answer: "2^46",
      explanation:
        "Fixing the first octet's LSB (I/G = 0 for unicast) and second-LSB (U/L = 0 for globally unique OUI) removes 2 bits from the 48-bit space, leaving 2^46 globally unique unicast addresses.",
    },
    {
      id: "exp-cn-mac-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which description correctly classifies the MAC address `02:1A:2B:3C:4D:5E`?",
      options: [
        "Globally unique multicast address",
        "Locally administered unicast address",
        "Globally unique unicast address",
        "Layer-2 broadcast address",
      ],
      correctOptionIndex: 1,
      answer: "Locally administered unicast address",
      explanation:
        "The first octet 0x02 is binary 0000 0010. Its LSB (I/G bit) is 0 (unicast), and its second-LSB (U/L bit) is 1 (locally administered, common in VMs and randomized phone MACs).",
    },
    {
      id: "exp-cn-mac-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "In a 48-bit IEEE 802 MAC address, what do the first 24 bits (first 3 bytes) represent?",
      options: [
        "The subnet prefix assigned by DHCP",
        "The CRC-32 checksum of the vendor name",
        "The Organizationally Unique Identifier (OUI) assigned by IEEE",
        "The host's TCP well-known port range",
      ],
      correctOptionIndex: 2,
      answer: "The Organizationally Unique Identifier (OUI) assigned by IEEE",
      explanation:
        "IEEE assigns the leading 24-bit OUI to hardware manufacturers; the manufacturer allocates the trailing 24-bit NIC-specific identifier uniquely per interface.",
    },
    {
      id: "exp-cn-mac-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the Layer-2 Ethernet broadcast MAC address?",
      options: [
        "FF:FF:FF:FF:FF:FF",
        "00:00:00:00:00:00",
        "01:00:5E:00:00:01",
        "255.255.255.255",
      ],
      correctOptionIndex: 0,
      answer: "FF:FF:FF:FF:FF:FF",
      explanation:
        "Setting all 48 bits to 1 yields FF:FF:FF:FF:FF:FF (broadcast within the local L2 broadcast domain); 255.255.255.255 is the Layer-3 IPv4 limited broadcast address.",
    },
  ],

  "cn-ethernet": [
    {
      id: "exp-cn-eth-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A CSMA/CD LAN operates at 100 Mbps with a one-way propagation delay of 5 us. What is the theoretical minimum frame size needed to guarantee collision detection before transmission ends?",
      options: ["125 bytes", "64 bytes", "250 bytes", "500 bytes"],
      correctOptionIndex: 0,
      answer: "125 bytes",
      explanation:
        "Minimum frame size L_min >= 2 x B x T_p = 2 x (100 x 10^6 bps) x (5 x 10^-6 s) = 1,000 bits = 125 bytes.",
    },
    {
      id: "exp-cn-eth-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "In IEEE 802.3 CSMA/CD binary exponential backoff, a station experiences its 4th consecutive collision (k = 4). From which set of integer slot multiples does it choose uniformly at random?",
      options: ["{0, 1, ..., 7}", "{0, 1, ..., 31}", "{0, 1, ..., 1023}", "{0, 1, ..., 15}"],
      correctOptionIndex: 3,
      answer: "{0, 1, ..., 15}",
      explanation:
        "After collision k, the backoff factor r is chosen uniformly from [0, 2^min(k, 10) - 1]. For k = 4, 2^4 - 1 = 15, so r is in {0, 1, ..., 15}.",
    },
    {
      id: "exp-cn-eth-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why does CSMA/CD cap the exponential backoff exponent at k = 10 and abort the frame after k = 16 consecutive collisions?",
      options: [
        "Because Ethernet frames only have a 10-bit retry field",
        "To bound maximum backoff delay (at 1,023 slot times) and stop wasting bandwidth on a permanently congested or broken medium",
        "To convert the link automatically from half-duplex to Wi-Fi",
        "To trigger IPv4 fragmentation at the switch",
      ],
      correctOptionIndex: 1,
      answer:
        "To bound maximum backoff delay (at 1,023 slot times) and stop wasting bandwidth on a permanently congested or broken medium",
      explanation:
        "Capping the exponent at 10 freezes the contention window at [0, 1023] slot times to avoid unbounded latency, and giving up at attempt 16 reports an error upward instead of stalling forever.",
    },
    {
      id: "exp-cn-eth-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Why is CSMA/CD effectively unused on modern full-duplex switched Ethernet links?",
      options: [
        "Modern Ethernet uses 64-byte maximum frames.",
        "Switches encrypt MAC headers so collisions cannot be heard.",
        "Dedicated send and receive channels per switch port prevent simultaneous competing transmissions on a shared medium, eliminating collisions.",
        "TCP replaces CSMA/CD with OSPF routing.",
      ],
      correctOptionIndex: 2,
      answer:
        "Dedicated send and receive channels per switch port prevent simultaneous competing transmissions on a shared medium, eliminating collisions.",
      explanation:
        "In full-duplex switched Ethernet, each NIC has an isolated point-to-point link with separate TX/RX paths, so collisions cannot occur and CSMA/CD is disabled.",
    },
  ],

  "cn-switching": [
    {
      id: "exp-cn-sw-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "An isolated network uses an 8-port Layer-1 Hub connecting 8 PCs. How many collision domains and broadcast domains exist?",
      options: [
        "8 collision domains, 1 broadcast domain",
        "8 collision domains, 8 broadcast domains",
        "1 collision domain, 1 broadcast domain",
        "1 collision domain, 8 broadcast domains",
      ],
      correctOptionIndex: 2,
      answer: "1 collision domain, 1 broadcast domain",
      explanation:
        "A hub operates strictly at Layer 1 and repeats every signal to all other ports, leaving all attached devices in 1 shared collision domain and 1 broadcast domain.",
    },
    {
      id: "exp-cn-sw-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A 24-port Layer-2 switch is configured with 3 distinct VLANs (all 24 ports assigned to host PCs, no router connected). How many collision domains and broadcast domains exist?",
      options: [
        "3 collision domains, 24 broadcast domains",
        "1 collision domain, 3 broadcast domains",
        "24 collision domains, 1 broadcast domain",
        "24 collision domains, 3 broadcast domains",
      ],
      correctOptionIndex: 3,
      answer: "24 collision domains, 3 broadcast domains",
      explanation:
        "Every switch port forms its own collision domain (24), and each VLAN partitions the switch into an independent Layer-2 broadcast domain (3).",
    },
    {
      id: "exp-cn-sw-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When a Layer-2 switch receives a unicast frame whose Destination MAC address is NOT yet in its CAM (MAC address) table, what action does it take?",
      options: [
        "Floods the frame out all ports in the same VLAN except the incoming port (unknown unicast flooding)",
        "Drops the frame silently and sends an ICMP error",
        "Broadcasts an ARP query on behalf of the sender",
        "Sends the frame only back out the incoming port",
      ],
      correctOptionIndex: 0,
      answer:
        "Floods the frame out all ports in the same VLAN except the incoming port (unknown unicast flooding)",
      explanation:
        "A switch learns the Source MAC against the ingress port, and on a Destination MAC miss it performs unknown unicast flooding across all other ports in that VLAN.",
    },
    {
      id: "exp-cn-sw-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does Cut-Through switching compare with Store-and-Forward switching?",
      options: [
        "Cut-through validates the full CRC-32 FCS before forwarding, lowering errors.",
        "Cut-through forwards immediately after reading the destination MAC (lower latency, can propagate runt/corrupted frames), whereas Store-and-Forward buffers and checks FCS first.",
        "Store-and-Forward inspects only Layer-1 voltages without checking MAC addresses.",
        "Cut-through operates exclusively at Layer 3 routers.",
      ],
      correctOptionIndex: 1,
      answer:
        "Cut-through forwards immediately after reading the destination MAC (lower latency, can propagate runt/corrupted frames), whereas Store-and-Forward buffers and checks FCS first.",
      explanation:
        "Store-and-Forward receives the whole frame and drops bad CRC frames before transmitting; Cut-Through minimizes latency by starting transmission as soon as the destination MAC is parsed.",
    },
  ],
};

export const CN_FORMULAS_PART1: Record<string, CoreCSFormulaItem[]> = {
  "cn-fundamentals": [
    {
      id: "cn-fund-tt",
      name: "Transmission Delay (Serialization Delay)",
      formula: "T_t = \\frac{L}{B}",
      variables:
        "$L$: packet/frame length in bits (convert bytes to bits via $\\times 8$), $B$: link bandwidth (transmission rate) in bits per second (`bps`).",
      conditions:
        "Depends only on packet size $L$ and link bitrate $B$. Independent of physical cable length or propagation speed.",
      derivation:
        "Pushing $L$ bits sequentially onto a link capable of accepting $B$ bits every second takes exactly $L / B$ seconds from first bit out to last bit out.",
      example:
        "For a $1,500$-byte ($12,000$-bit) packet on a $10\\text{ Mbps}$ ($10^7\\text{ bps}$) link: $T_t = 12,000 / 10^7 = 1.2\\text{ ms}$.",
      examApplication:
        "Core GATE/SEBI calculation paired with propagation delay, Stop-and-Wait efficiency, and packet-pipelining numericals.",
    },
    {
      id: "cn-fund-tp",
      name: "Propagation Delay",
      formula: "T_p = \\frac{d}{s}",
      variables:
        "$d$: physical distance between sender and receiver in meters, $s$: electromagnetic/optical signal propagation speed in meters per second (typically $2 \\times 10^8\\text{ m/s}$ in fiber/copper, $3 \\times 10^8\\text{ m/s}$ in vacuum/air).",
      conditions:
        "Depends only on distance $d$ and medium speed $s$. Completely independent of packet size $L$ and link bandwidth $B$.",
      derivation:
        "Distance divided by wave velocity yields the travel time for a single bit from transmitter to receiver.",
      example:
        "Over $d = 2,000\\text{ km} = 2 \\times 10^6\\text{ m}$ of fiber ($s = 2 \\times 10^8\\text{ m/s}$): $T_p = (2 \\times 10^6) / (2 \\times 10^8) = 10\\text{ ms}$.",
      examApplication:
        "Classic trap question: doubling link bandwidth leaves $T_p$ completely unchanged.",
    },
    {
      id: "cn-fund-total-latency",
      name: "Total End-to-End Nodal Latency",
      formula: "T_{\\text{total}} = T_t + T_p + T_{\\text{queue}} + T_{\\text{proc}}",
      variables:
        "$T_t$: transmission delay, $T_p$: propagation delay, $T_{\\text{queue}}$: router buffer wait time, $T_{\\text{proc}}$: header inspection/checksum time.",
      conditions:
        "Single-hop one-way delay. For a multi-hop store-and-forward path with $k$ identical links and 1 packet, $T = k(T_t + T_p)$ ignoring queuing/processing.",
      derivation:
        "Each delay component occurs sequentially as a packet is processed, buffered, serialized onto the wire, and propagated to the receiver.",
      example:
        "With $T_t = 1.2\\text{ ms}$, $T_p = 10\\text{ ms}$, $T_{\\text{queue}} = 0.5\\text{ ms}$, $T_{\\text{proc}} = 0.3\\text{ ms}$: $T_{\\text{total}} = 12.0\\text{ ms}$.",
      examApplication:
        "Frequently asked to find the arrival time of the last bit of the $m$-th pipelined packet across $k$ equal links: $(k + m - 1)T_t + k T_p$.",
    },
    {
      id: "cn-fund-bdp",
      name: "Bandwidth-Delay Product (BDP)",
      formula: "\\text{BDP} = B \\times T_p",
      variables:
        "$B$: link bandwidth in `bps`, $T_p$: one-way propagation delay in seconds. (Use $\\text{RTT} = 2T_p$ for round-trip window sizing.)",
      conditions:
        "Measures the maximum number of unacknowledged bits that can reside in transit simultaneously on a one-way link.",
      derivation:
        "At rate $B$, after $T_p$ seconds the first bit just reaches the receiver, so the channel holds $B \\times T_p$ bits in flight.",
      example:
        "A $100\\text{ Mbps}$ link with $T_p = 10\\text{ ms}$ holds $\\text{BDP} = 10^8 \\times 0.01 = 10^6\\text{ bits} = 125,000\\text{ bytes}$ in flight.",
      examApplication:
        "Used directly to compute optimal TCP receive window size ($B \\times \\text{RTT}$) and sliding-window sequence-number counts.",
    },
  ],

  "cn-topologies": [
    {
      id: "cn-topo-link-comparison",
      name: "Topology Link Count Comparison",
      formula: "\\text{Mesh}: \\frac{n(n-1)}{2},\\; \\text{Star/Ring}: n,\\; \\text{Tree}: n-1,\\; \\text{Bus}: 1 + n\\text{ drops}",
      variables:
        "$n$: total number of attached host/router nodes ($n \\ge 2$).",
      conditions:
        "Assumes standard point-to-point full-duplex links for Mesh, Star, Ring, and Tree, and a single shared coaxial backbone for Bus.",
      derivation:
        "Full Mesh pairs every node with every other node ($C(n, 2)$); Star attaches each of $n$ hosts to one hub; Ring closes an $n$-edge cycle; Tree is a connected acyclic graph ($n - 1$ edges).",
      example:
        "For $n = 6$ nodes: Full Mesh $= 15$ links, Star $= 6$, Ring $= 6$, Tree $= 5$, Bus $= 1$ backbone $+ 6$ drop cables.",
      examApplication:
        "Rapid elimination benchmark in SEBI/GATE MCQs comparing cabling cost and redundancy across topologies.",
    },
  ],

  "cn-topo-bus": [
    {
      id: "cn-bus-links",
      name: "Bus Topology Links & Terminators",
      formula: "L_{\\text{bus}} = 1\\text{ backbone} + n\\text{ drop cables},\\; N_{\\text{term}} = 2",
      variables:
        "$n$: number of attached stations, $N_{\\text{term}}$: impedance-matched terminators (one at each end of the backbone, typically $50\\,\\Omega$).",
      conditions:
        "Applies to a single linear shared coaxial Bus segment (e.g., legacy 10BASE2/10BASE5 Ethernet).",
      derivation:
        "All nodes tap onto one common trunk cable; exactly two physical open ends exist and must be terminated to absorb wave reflections.",
      example:
        "Connecting $10$ hosts uses $1$ shared backbone cable, $10$ tap/drop connections, and $2$ end terminators.",
      examApplication:
        "Directly tests why removing even 1 terminator or breaking the backbone disables the entire Bus LAN.",
    },
  ],

  "cn-topo-star": [
    {
      id: "cn-star-links-ports",
      name: "Star Topology Links & Central Ports",
      formula: "L_{\\text{star}} = n,\\; P_{\\text{hub}} = n,\\; P_{\\text{host}} = 1",
      variables:
        "$n$: number of end hosts, $P_{\\text{hub}}$: ports required on the central switch/hub, $P_{\\text{host}}$: NIC ports per host.",
      conditions:
        "Single-tier Star topology with no redundant backup hub or upstream router uplink.",
      derivation:
        "Each host runs one dedicated point-to-point cable directly to its own port on the central device.",
      example:
        "For $24$ PCs on one access switch: $24$ cables, $24$ switch ports, and $1$ NIC port per PC.",
      examApplication:
        "Contrasted with Full Mesh ($n - 1$ ports per host) in hardware cost and port-count MCQs.",
    },
  ],

  "cn-topo-ring": [
    {
      id: "cn-ring-links",
      name: "Ring Topology Links & Ports",
      formula: "L_{\\text{ring}} = n,\\; P_{\\text{node}} = 2",
      variables:
        "$n$: number of stations in a single ring ($n \\ge 3$), $P_{\\text{node}}$: neighbor links per station (in-link + out-link).",
      conditions:
        "Single physical ring; a dual counter-rotating ring (e.g., FDDI) doubles links to $2n$ and ports per node to $4$.",
      derivation:
        "Connecting $n$ nodes in a closed cycle assigns degree 2 to every vertex, yielding $(2n)/2 = n$ edges.",
      example:
        "An $8$-station single ring requires $8$ links and $2$ ports per station.",
      examApplication:
        "Often tested alongside adding/removing nodes and dual-ring fault-tolerance comparisons.",
    },
    {
      id: "cn-ring-max-hops",
      name: "Ring Maximum Hop Count",
      formula: "H_{\\text{uni}} = n - 1,\\; H_{\\text{bi}} = \\lfloor \\frac{n}{2} \\rfloor",
      variables:
        "$n$: number of nodes in the ring, $H_{\\text{uni}}$: worst-case hops in a unidirectional ring, $H_{\\text{bi}}$: worst-case shortest-path hops in a bidirectional ring.",
      conditions:
        "Assumes direct node-to-node forwarding around the ring perimeter with $n \\ge 3$.",
      derivation:
        "One-way traversal must cross up to $n - 1$ links to reach the immediate predecessor; two-way traversal picks the shorter arc, never exceeding half the ring.",
      example:
        "For $n = 9$: $H_{\\text{uni}} = 8$ hops and $H_{\\text{bi}} = \\lfloor 9/2 \\rfloor = 4$ hops.",
      examApplication:
        "Direct numerical question in SEBI IT and PSU CS papers distinguishing unidirectional vs. bidirectional rings.",
    },
  ],

  "cn-topo-mesh": [
    {
      id: "cn-mesh-links",
      name: "Full Mesh Link Count",
      formula: "L_{\\text{mesh}} = \\frac{n(n - 1)}{2}",
      variables:
        "$n$: number of nodes, $L_{\\text{mesh}}$: total bidirectional (duplex) point-to-point links.",
      conditions:
        "Every distinct node pair connects directly. If counting unidirectional simplex channels separately, total links $= n(n - 1)$.",
      derivation:
        "Equal to the binomial coefficient $C(n, 2)$—each of $n$ nodes pairs with $n - 1$ others, dividing by 2 to avoid double-counting undirected duplex cables.",
      example:
        "For $n = 8$ routers: $L_{\\text{mesh}} = 8 \\times 7 / 2 = 28$ duplex links. Adding a 9th router requires $8$ new links ($36$ total).",
      examApplication:
        "The single most frequently asked topology formula in GATE, SEBI, and RBI IT exams.",
    },
    {
      id: "cn-mesh-ports",
      name: "Full Mesh Ports per Node",
      formula: "P_{\\text{node}} = n - 1",
      variables:
        "$n$: total number of nodes in the full mesh, $P_{\\text{node}}$: dedicated I/O ports required on every node.",
      conditions:
        "Assumes duplex point-to-point interfaces (one port serves both send and receive per link).",
      derivation:
        "Each node connects directly to all $n - 1$ remaining peers excluding itself.",
      example:
        "In a $10$-router full mesh, every router requires $10 - 1 = 9$ WAN ports.",
      examApplication:
        "Exams often give total links (e.g., $66$) and ask for both $n$ ($12$) and ports per node ($11$).",
    },
  ],

  "cn-topo-tree": [
    {
      id: "cn-tree-edges",
      name: "Tree Topology Edge Count",
      formula: "E_{\\text{tree}} = n - 1",
      variables:
        "$n$: total nodes (root, intermediate switches, and leaf hosts), $E_{\\text{tree}}$: total links connecting the hierarchy.",
      conditions:
        "Applies strictly to a connected, loop-free tree graph (no backup cross-links or dual uplinks).",
      derivation:
        "Every node except the root has exactly one parent link, yielding $n - 1$ total edges and exactly one simple path between any pair of nodes.",
      example:
        "A campus tree of $25$ switches contains exactly $25 - 1 = 24$ inter-switch links.",
      examApplication:
        "Used in topology edge counting and Spanning Tree Protocol (STP) questions asking how many links remain active among $n$ switches.",
    },
  ],

  "cn-physical-media-signals": [
    {
      id: "cn-phys-nyquist",
      name: "Nyquist Bitrate (Noiseless Channel)",
      formula: "C = 2B \\log_2 L",
      variables:
        "$C$: maximum noiseless bitrate (`bps`), $B$: channel bandwidth (`Hz`), $L$: number of discrete signal/voltage levels.",
      conditions:
        "Ideal noiseless low-pass channel. Increasing $L$ indefinitely is capped in practice by noise and receiver precision.",
      derivation:
        "Nyquist limits symbol rate to $2B$ baud to avoid inter-symbol interference, and each symbol carries $\\log_2 L$ bits.",
      example:
        "With $B = 3\\text{ kHz}$ and $L = 16$ levels: $C = 2 \\times 3,000 \\times \\log_2(16) = 24,000\\text{ bps} = 24\\text{ kbps}$.",
      examApplication:
        "Paired with Shannon's theorem to find the maximum practical signal levels $L$ allowed on a noisy channel.",
    },
    {
      id: "cn-phys-shannon",
      name: "Shannon Capacity (Noisy Channel)",
      formula: "C = B \\log_2(1 + \\text{SNR})",
      variables:
        "$C$: theoretical upper-bound channel capacity (`bps`), $B$: channel bandwidth (`Hz`), $\\text{SNR}$: linear (unitless) Signal-to-Noise power ratio.",
      conditions:
        "Applies to channels with additive white Gaussian noise (AWGN). Always plug in linear $\\text{SNR}$, never raw dB.",
      derivation:
        "Information-theoretic bound showing maximum error-free transmission rate achievable given thermal noise floor relative to signal power.",
      example:
        "With $B = 4\\text{ kHz}$ and linear $\\text{SNR} = 15$: $C = 4,000 \\times \\log_2(16) = 16\\text{ kbps}$.",
      examApplication:
        "Top GATE/SEBI physical-layer numerical; often combines dB-to-linear conversion first and compares against Nyquist.",
    },
    {
      id: "cn-phys-snr-db",
      name: "SNR Decibel (dB) Conversion",
      formula: "\\text{SNR}_{\\text{dB}} = 10 \\log_{10}(\\text{SNR}),\\; \\text{SNR} = 10^{\\text{SNR}_{\\text{dB}}/10}",
      variables:
        "$\\text{SNR} = P_{\\text{signal}} / P_{\\text{noise}}$: linear power ratio, $\\text{SNR}_{\\text{dB}}$: signal-to-noise ratio in decibels.",
      conditions:
        "Power ratio uses factor $10$ (whereas voltage/amplitude ratio uses $20 \\log_{10}(V_s / V_n)$).",
      derivation:
        "Logarithmic decibel scale compresses multi-decade power ratios into manageable additive values.",
      example:
        "$\\text{SNR}_{\\text{dB}} = 30\\text{ dB} \\Rightarrow \\text{SNR} = 10^{30/10} = 10^3 = 1,000$.",
      examApplication:
        "Essential pre-step in Shannon problems whenever exams state SNR in `dB` rather than as a linear ratio.",
    },
  ],

  "cn-osi-layer2-datalink": [
    {
      id: "cn-l2-framing-eff",
      name: "Data Link Framing Efficiency",
      formula: "\\eta = \\frac{P}{P + H + T}",
      variables:
        "$P$: payload size in bytes (bits), $H$: Layer-2 header overhead, $T$: Layer-2 trailer (e.g., CRC FCS) overhead.",
      conditions:
        "Measures single-layer framing efficiency ignoring physical preamble/IFG gaps, retransmissions, and propagation delay.",
      derivation:
        "Fraction of transmitted Layer-2 frame bytes carrying actual Network-layer payload rather than link framing overhead.",
      example:
        "Standard Ethernet II with $P = 1,500$, $H = 14$, $T = 4$: $\\eta = 1,500 / 1,518 \\approx 98.81\\%$.",
      examApplication:
        "Evaluates overhead trade-offs when choosing small frames (low latency, low efficiency) vs. jumbo frames (high efficiency).",
    },
  ],

  "cn-encapsulation": [
    {
      id: "cn-encap-goodput",
      name: "Effective Goodput After Multi-Layer Headers",
      formula: "G_{\\text{eff}} = B \\times \\frac{P}{P + H_{\\text{L4}} + H_{\\text{L3}} + H_{\\text{L2}} + T_{\\text{L2}}}",
      variables:
        "$B$: link bitrate, $P$: application payload bytes, $H_{\\text{L4}}, H_{\\text{L3}}, H_{\\text{L2}}$: Transport, Network, and Data Link headers, $T_{\\text{L2}}$: Data Link trailer.",
      conditions:
        "Assumes full-sized frames, zero packet loss, and excludes Layer-1 framing gaps (or add preamble+SFD+IFG $= 20$ bytes for Ethernet wire-level goodput).",
      derivation:
        "Multiply raw line rate by the fraction of bytes remaining after stripping all nested encapsulation headers and trailers.",
      example:
        "With $B = 100\\text{ Mbps}$, $P = 1,460$ B, TCP $20$ B, IPv4 $20$ B, Ethernet $14+4=18$ B: $G_{\\text{eff}} = 100 \\times (1,460 / 1,518) \\approx 96.18\\text{ Mbps}$.",
      examApplication:
        "Tests cumulative overhead reasoning in TCP/IP encapsulation numericals and MSS sizing.",
    },
  ],

  "cn-data-link-framing-crc": [
    {
      id: "cn-crc-bits",
      name: "CRC Redundant Check Bits",
      formula: "r = deg(G(x)),\\; |\\text{divisor}| = r + 1",
      variables:
        "$G(x)$: generator polynomial over $\\text{GF}(2)$, $r$: degree of $G(x)$ (number of appended `0`s and transmitted FCS check bits).",
      conditions:
        "Sender appends $r$ zero bits to an $m$-bit message, divides modulo-2 by the $(r+1)$-bit divisor, and sends total $m + r$ bits.",
      derivation:
        "The remainder of polynomial division by degree $r$ has degree at most $r - 1$, fitting in exactly $r$ check bits.",
      example:
        "For $G(x) = x^4 + x + 1$: $r = 4$ check bits appended and divisor is `10011` ($5$ bits). Catches all burst errors up to $4$ bits.",
      examApplication:
        "Common GATE/SEBI MCQ asking how many zeros to append, divisor bit-string, or guaranteed burst-error detection length.",
    },
    {
      id: "cn-hamming-bits",
      name: "Hamming Single-Bit Error Correction Bound",
      formula: "2^r \\ge m + r + 1",
      variables:
        "$m$: number of data bits, $r$: minimum number of parity (redundant) bits placed at positions $1, 2, 4, 8, \\dots$",
      conditions:
        "Single-error-correcting (SEC) Hamming code. Total codeword length is $n = m + r$.",
      derivation:
        "An $r$-bit syndrome represents $2^r$ states: $1$ state means 'no error', and $m + r$ states pinpoint each single-bit position.",
      example:
        "For $m = 8$ data bits: $r = 3 \\Rightarrow 8 < 12$ (fails); $r = 4 \\Rightarrow 16 \\ge 13$ (holds). Requires $r = 4$ parity bits ($12$-bit codeword).",
      examApplication:
        "Direct MCQ computing minimum redundant bits for $m$-bit payloads (e.g., $m = 4 \\to r = 3$, $m = 7 \\to r = 4$, $m = 11 \\to r = 4$).",
    },
    {
      id: "cn-saw-efficiency",
      name: "Stop-and-Wait ARQ Efficiency",
      formula: "\\eta = \\frac{1}{1 + 2a},\\; a = \\frac{T_p}{T_t}",
      variables:
        "$T_t = L/B$: frame transmission delay, $T_p = d/s$: one-way propagation delay, $a = T_p / T_t$: normalized propagation ratio.",
      conditions:
        "Error-free channel, negligible ACK transmission time and processing delay. Effective throughput $= \\eta \\times B$.",
      derivation:
        "Sender spends $T_t$ actively transmitting and waits $2T_p$ for the frame and ACK round-trip, giving cycle time $T_t + 2T_p = T_t(1 + 2a)$.",
      example:
        "With $T_t = 1\\text{ ms}$ and $T_p = 2\\text{ ms}$: $a = 2$, so $\\eta = 1 / (1 + 4) = 20\\%$. On a $1\\text{ Mbps}$ link, throughput $= 200\\text{ kbps}$.",
      examApplication:
        "One of the highest-frequency GATE CS numerical formulas; often extended to Go-Back-N and Selective Repeat window size $W = 1 + 2a$.",
    },
  ],

  "cn-mac-address": [
    {
      id: "cn-mac-space",
      name: "EUI-48 MAC Address Space",
      formula: "N_{\\text{total}} = 2^{48},\\; N_{\\text{unicast}} = 2^{47},\\; N_{\\text{global-uni}} = 2^{46}",
      variables:
        "$N_{\\text{total}}$: all 48-bit addresses ($\\approx 2.81 \\times 10^{14}$), $N_{\\text{unicast}}$: `I/G = 0`, $N_{\\text{global-uni}}$: `I/G = 0` and `U/L = 0`.",
      conditions:
        "IEEE EUI-48 format (6 octets). Bit 0 (LSB of first octet) is I/G (`0` = unicast, `1` = multicast); bit 1 is U/L (`0` = globally unique OUI, `1` = locally administered).",
      derivation:
        "Each constrained flag bit halves the available address space from $2^{48}$ to $2^{47}$ (unicast) and $2^{46}$ (globally unique unicast).",
      example:
        "In `02:1A:2B:3C:4D:5E`, first octet `0x02 = 0000 0010` has `I/G = 0` (unicast) and `U/L = 1` (locally administered).",
      examApplication:
        "Tests bit-level identification of unicast vs. multicast and OUI vs. locally administered MACs in networking MCQs.",
    },
  ],

  "cn-ethernet": [
    {
      id: "cn-eth-min-frame",
      name: "CSMA/CD Minimum Frame Size",
      formula: "L_{\\min} \\ge 2 \\cdot B \\cdot T_p = 2 \\cdot B \\cdot \\frac{d}{s}",
      variables:
        "$L_{\\min}$: minimum frame length in bits, $B$: channel bandwidth (`bps`), $T_p$: maximum one-way propagation delay (`s`), $d$: max cable span (`m`), $s$: propagation speed (`m/s`).",
      conditions:
        "Required on half-duplex shared CSMA/CD media so the sender is still transmitting when the worst-case collision signal returns.",
      derivation:
        "For collision detection, transmission time must cover at least one round-trip propagation time: $T_t \\ge 2T_p \\Rightarrow L / B \\ge 2T_p$.",
      example:
        "At $B = 100\\text{ Mbps}$ and $T_p = 5\\,\\mu\\text{s}$: $L_{\\min} \\ge 2 \\times 10^8 \\times 5 \\times 10^{-6} = 1,000\\text{ bits} = 125\\text{ bytes}$. (Legacy 10BASE Ethernet fixes slot time at $51.2\\,\\mu\\text{s} \\Rightarrow 64\\text{ bytes}$.)",
      examApplication:
        "Top GATE CN numerical: doubling bandwidth or cable distance doubles $L_{\\min}$ (or halves max allowed cable span for fixed frame size).",
    },
    {
      id: "cn-eth-backoff",
      name: "CSMA/CD Binary Exponential Backoff Window",
      formula: "r \\in [0,\\; 2^{\\min(k, 10)} - 1],\\; T_{\\text{wait}} = r \\times T_{\\text{slot}}",
      variables:
        "$k$: consecutive collision count ($1 \\le k \\le 15$; abort at $k = 16$), $r$: uniformly chosen random integer, $T_{\\text{slot}}$: slot time ($51.2\\,\\mu\\text{s}$ at $10\\text{ Mbps}$).",
      conditions:
        "Standard IEEE 802.3 half-duplex collision recovery; caps window growth at $k = 10$ ($[0, 1023]$).",
      derivation:
        "Doubling the contention range after each collision spreads contending stations exponentially to relieve congestion while bounding max wait at $1023 \\cdot T_{\\text{slot}}$.",
      example:
        "After the $k = 4$-th collision, $r$ is picked uniformly from $[0, 15]$, so max wait at $10\\text{ Mbps}$ is $15 \\times 51.2\\,\\mu\\text{s} = 768\\,\\mu\\text{s}$.",
      examApplication:
        "Classic GATE probability question asking the chance two stations pick the same backoff slot or expected wait after $k$ collisions.",
    },
  ],

  "cn-switching": [
    {
      id: "cn-sw-domains",
      name: "Collision & Broadcast Domains by Device",
      formula: "\\text{Hub}: (1,\\, 1),\\; \\text{Switch}: (N,\\, V),\\; \\text{Router}: (N,\\, N)",
      variables:
        "Tuple format `(Collision Domains, Broadcast Domains)` for an isolated $N$-port device; $V$ is the number of active VLANs on the switch ($V = 1$ by default).",
      conditions:
        "Assumes each port attaches a distinct LAN segment/host. A bridge behaves like a small switch (1 CD per port, 1 BD overall).",
      derivation:
        "L1 hubs repeat signals everywhere (no separation). L2 switches isolate collisions per port and broadcasts per VLAN. L3 routers terminate both collisions and L2 broadcasts at every interface.",
      example:
        "A $16$-port L2 switch with $1$ default VLAN gives $16$ collision domains and $1$ broadcast domain; configuring $4$ VLANs yields $16$ collision domains and $4$ broadcast domains.",
      examApplication:
        "Perennial SEBI/RBI/GATE diagram question counting total collision and broadcast domains across chained hubs, switches, VLANs, and routers.",
    },
  ],
};
