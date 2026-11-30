import { CoreCSSubject } from "@/types/core-cs";

export const cnSubject: CoreCSSubject = {
  id: "core-cs-cn",
  slug: "computer-networks",
  title: "Computer Networks (CN)",
  shortTitle: "Computer Networks",
  icon: "🌐",
  color: "#06b6d4",
  gradient: "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
  tagline: "OSI & TCP/IP layers, Ethernet/MAC, IPv4/IPv6 CIDR subnetting, ARP/ICMP, TCP congestion, DNS/HTTP, and firewalls.",
  description:
    "Master the entire Internet protocol stack end to end—from physical Ethernet framing and L2/L3 routing calculations to reliable TCP transport, core application protocols, and perimeter defense.",
  examWeightage: "10% Networking Concepts (10 Marks)",
  topics: [
    {
      id: "cn-models-lower-layers",
      title: "1. Network Models, Topologies, Physical & Data Link Layers",
      summary: "Topologies, Packet vs Circuit switching, OSI vs TCP/IP encapsulation, Ethernet MAC, and CRC/CSMA-CD.",
      concepts: [
        {
          id: "cn-topologies-osi-tcpip",
          title: "Network Topologies, Switching & OSI vs TCP/IP Models",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "A **Network Topology** defines physical or logical node arrangement (`Star`, `Mesh`, `Bus`, `Ring`, `Tree`). The **7-Layer OSI Model** separates networking into standard conceptual tiers (`Physical -> Data Link -> Network -> Transport -> Session -> Presentation -> Application`), whereas the practical **4/5-Layer TCP/IP Model** powers the real Internet.",
          whyItExists:
            "Standardized layering lets a web browser swap seamlessly between Wi-Fi (`802.11`), Gigabit Ethernet, or 5G fiber without rewriting HTTP/TLS code.",
          howItWorks:
            "- **Encapsulation & PDU Naming**: `App Data -> L4 Segment (TCP)/Datagram (UDP) -> L3 Packet (IP) -> L2 Frame (Ethernet Header + Trailer FCS) -> L1 Bits`.\n\n- **Circuit Switching vs Packet Switching**: **Circuit Switching** reserves an entire fixed dedicated circuit path upfront (guaranteed constant delay, wasted bandwidth during silence — PSTN voice). **Packet Switching** chops messages into tagged packets shared statistically across routers (**Store-and-Forward**, high link efficiency, variable queuing jitter — Internet!).\n\n- **Topologies Wire Count**: Full **Mesh** among $N$ nodes requires **$N(N-1)/2$** links (`fault-tolerant, expensive cabling`), whereas **Star** uses **$N$** links via a central switch (1 hub failure breaks subnet cleanly isolateable!).",
          keyDetails: [
            "**Layer Mapping**: TCP/IP **Application Layer** collapses OSI's top 3 tiers (`Application`, `Presentation` [TLS/Compression/Encoding], `Session` [Dialogs/Checkpoints]).",
            "**Devices by Layer**: Repeater/Hub (**L1**, floods broadcasts blindly), Switch/Bridge (**L2**, forwards via MAC table cleanly), Router (**L3**, forwards via IP routing table across subnets!)."
          ],
          comparisonTable: {
            title: "7-Layer OSI Model Reference Stack",
            headers: ["Layer", "Unit (PDU)", "Core Protocols", "Hardware Device"],
            rows: [
              ["7. Application / 6. Pres / 5. Sess", "Data / Message", "HTTP/3, DNS, SMTP, TLS (Pres.)", "L7 Reverse Proxy / WAF"],
              ["4. Transport", "Segment / Datagram", "TCP, UDP, QUIC (Ports 0–65535)", "Stateful Firewall / L4 LB"],
              ["3. Network", "Packet", "IPv4, IPv6, ICMP, OSPF, BGP", "Router"],
              ["2. Data Link", "Frame", "Ethernet 802.3, Wi-Fi 802.11, ARP", "Switch / NIC"],
              ["1. Physical", "Bit", "Fiber, Cat6 Copper, Wi-Fi RF", "Hub / Repeater / Cables"]
            ]
          },
          examples: [
            {
              title: "Packet Store-and-Forward vs Encapsulation Trace",
              description: "How HTTP GET traverses layers cleanly before hitting wire.",
              language: "text",
              code: `[HTTP GET /] -> [+TCP Src:54321 Dst:443] -> [+IP Src:10.0.1.5 Dst:93.184.216.34]
-> [+Eth SrcMAC:AA.. DstMAC:RouterMAC + FCS] -> Physical 101100... bits`,
              output: `Note: Destination IP remains final server end-to-end, while Destination MAC rewrites AT EVERY ROUTER HOP!`
            }
          ],
          prosCons: {
            advantages: [
              "Modular encapsulation lets protocols evolve per layer independently (e.g., IPv4 -> IPv6 under unchanged HTTP)"
            ],
            disadvantages: [
              "Packet switching without QoS suffers variable queuing delay and packet reordering"
            ],
            useCases: [
              "Enterprise campus LANs (Star switches), ISP cores (Partial Mesh routers), TCP/IP Internet stack"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-osi-1",
              type: "Conceptual",
              question: "As an IP packet travels from your laptop through **3 home/ISP routers** to `google.com`, which addresses change at every hop vs stay constant end-to-end?",
              answer: "**Source/Destination IP addresses** remain constant end-to-end (ignoring NAT), whereas **Source/Destination Ethernet MAC addresses** rewrite cleanly at **every single L3 router hop**!",
              explanation:
                "MAC addresses have purely local link scope on one LAN segment; L3 routers strip the incoming Ethernet header and wrap the unchanged IP packet inside a fresh L2 frame for the next hop."
            }
          ]
        },
        {
          id: "cn-physical-datalink-mac",
          title: "Physical Layer, Data Link Layer, Ethernet & MAC Addressing",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "The **Physical Layer (L1)** transmits raw bit streams over copper, fiber, or wireless media via line coding (`Manchester`, `NRZ`) and multiplexing (`FDM`/`TDM`/`WDM`). The **Data Link Layer (L2)** handles **Framing**, **48-bit MAC Addressing**, **Error Detection (CRC)**, and **Medium Access Control** (`CSMA/CD` on legacy shared Ethernet vs `CSMA/CA` on Wi-Fi).",
          whyItExists:
            "Physical wires flip bits from electromagnetic interference and multiple nodes share broadcast media; L2 turns noisy physical wires into reliable hop-by-hop frame delivery.",
          howItWorks:
            "- **MAC Address (48-bit / 6 bytes, Hex)**: `AA:BB:CC:DD:EE:FF` — First 24 bits = **OUI** (vendor ID), last 24 bits = NIC serial. Broadcast MAC is `FF:FF:FF:FF:FF:FF`.\n\n- **Error Detection (`CRC` vs Checksum vs Parity)**: Parity catches only odd bit flips; **CRC (Cyclic Redundancy Check)** performs modulo-2 polynomial division (`Frame Check Sequence`) detecting burst errors reliably at Ethernet hardware speed; **Hamming Code** additionally *corrects* 1-bit errors (`2^r >= m + r + 1`).\n\n- **CSMA/CD (802.3) vs CSMA/CA (802.11)**: Shared half-duplex Ethernet listened while transmitting and backed off exponentially on collision (`CSMA/CD`, obsolete in modern full-duplex switched Ethernet!). Wireless **Wi-Fi** CANNOT detect collisions mid-air due to hidden nodes, so it uses **CSMA/CA** (`RTS/CTS` reservation + `ACK`)!",
          keyDetails: [
            "**Minimum Ethernet Frame Size (64 Bytes)** & **MTU (1500 Bytes)**: Why 64B minimum? So sender transmits long enough (`>= 2 × Propagation Delay`) to hear collisions before finishing the frame on legacy coaxial/hub segments!"
          ],
          examples: [
            {
              title: "Stop-and-Wait Efficiency & Latency Formula",
              description: "Calculating link utilization from Transmission Time (Tt) vs Propagation Delay (Tp).",
              language: "text",
              code: `Transmission Time Tt = FrameSize_bits / Bandwidth_bps
Propagation Time Tp  = Distance_m / Speed_in_medium (~2 * 10^8 m/s)
Efficiency η (Stop-and-Wait) = 1 / (1 + 2a)   where a = Tp / Tt`,
              output: `When Tp >> Tt on high-speed fiber, Stop-and-Wait wastes >99% bandwidth -> use Sliding Window!`
            }
          ],
          prosCons: {
            advantages: [
              "Full-duplex L2 switches eliminate collisions completely by isolating each port into its own Collision Domain"
            ],
            disadvantages: [
              "Broadcast frames (`ARP`, `DHCP Discover`) still flood across every switch port within the same VLAN (**Broadcast Domain**)"
            ],
            useCases: [
              "Enterprise VLAN switching (802.1Q), Wi-Fi wireless access points (CSMA/CA)"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-l2-1",
              type: "Comparison",
              question: "On a **24-port Gigabit Ethernet Switch** vs a **24-port Legacy Hub**, how many **Collision Domains** and **Broadcast Domains** exist (single default VLAN)?",
              answer: "Hub: **1** Collision Domain, **1** Broadcast Domain. Switch: **24** Collision Domains (1 per port!), **1** Broadcast Domain.",
              explanation:
                "A Hub repeats signals across every wire (L1); a Switch reads L2 MAC destinations and only sends unicast frames out the single target port, isolating collisions per port while still flooding `FF:FF:FF:FF:FF:FF` broadcasts across all 24 ports."
            }
          ]
        }
      ]
    },
    {
      id: "cn-network-layer-ip",
      title: "2. Network Layer: IPv4/IPv6, CIDR Subnetting, ARP/ICMP & Routing",
      summary: "IPv4 vs IPv6 headers, VLSM/CIDR mask math, ARP/RARP, ICMP diagnostics, and RIP/OSPF/BGP routing.",
      concepts: [
        {
          id: "cn-ip-subnetting-cidr",
          title: "IPv4 vs IPv6, Subnetting & CIDR Calculations",
          difficulty: "Intermediate",
          estimatedReadMins: 9,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "**IPv4** uses 32-bit addresses (~4.3 billion total), whereas **IPv6** expands to 128-bit hex addresses ($3.4 \\times 10^{38}$ total) with simplified fixed 40-byte headers. **CIDR (Classless Inter-Domain Routing)** encodes subnet boundaries explicitly as `/prefix` bits (e.g., `192.168.10.0/26`), replacing wasteful legacy Class A/B/C boundaries.",
          whyItExists:
            "Rigid Class A/B/C allocation wasted millions of IPs per mid-size company and bloated internet backbone routing tables. CIDR packs arbitrary power-of-2 subnets tightly and aggregates adjacent routes cleanly (**Supernetting**).",
          howItWorks:
            "- **Subnet Math Formula (`/P`)**: Network bits = $P$, Host bits = $H = 32 - P$. Total IPs = $2^H$; **Usable Host IPs = $2^H - 2$** (reserving first address for **Network ID** and last address for **Directed Broadcast**!).\n\n- **Fast Block-Size Trick**: For `/24../30`, inspect the 4th octet: `Block Size = 256 - MaskOctet`. E.g., `/26` has mask `255.255.255.192` -> block size `256 - 192 = 64` -> subnets start cleanly at `.0`, `.64`, `.128`, `.192`!\n\n- **Private RFC 1918 Ranges (Routed only via NAT)**: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (plus `127.0.0.0/8` loopback & `169.254.0.0/16` link-local APIPA).\n\n- **IPv6 Key Upgrades**: Eliminates NAT need, removes router fragmentation + IPv4 header checksum (handled at L2/L4!), replaces broadcasts with multicast, and uses `SLAAC` auto-configuration.",
          keyDetails: [
            "**`/31` Point-to-Point Links (RFC 3021)**: Router-to-router links save IPs by omitting network/broadcast addresses cleanly (`2` usable endpoints on `/31`).",
            "**Longest Prefix Match**: When multiple CIDR routes match a destination IP (e.g., `10.1.0.0/16` and `10.1.4.0/24`), routers ALWAYS pick the **longest** (`/24`) prefix!"
          ],
          comparisonTable: {
            title: "IPv4 vs IPv6 Architecture",
            headers: ["Feature", "IPv4", "IPv6"],
            rows: [
              ["Address Size", "32-bit dotted decimal (4 octets)", "128-bit colon-hex (`2001:db8::1`)"],
              ["Header Size & Checksum", "20–60 bytes (variable Options) + Checksum", "Fixed 40 bytes; NO header checksum"],
              ["Fragmentation", "Routers AND Sender may fragment", "ONLY Source Host fragments (via Path MTU Discovery)"],
              ["Address Resolution / Auto", "Broadcast ARP + DHCP", "Multicast Neighbor Discovery (NDP) + SLAAC"]
            ]
          },
          examples: [
            {
              title: "Step-by-Step CIDR Breakdown for `172.16.45.130/26`",
              description: "Finding Network ID, Broadcast, First/Last Usable Host in 4 steps.",
              language: "text",
              code: `CIDR /26 => Subnet Mask = 255.255.255.192 (4th octet block size = 256 - 192 = 64)
Multiples of 64: [0..63], [64..127], [128..191], [192..255]
130 falls inside block [128..191]:
  - Network Address : 172.16.45.128
  - First Usable Host: 172.16.45.129
  - Last Usable Host : 172.16.45.190
  - Broadcast Address: 172.16.45.191  (Total usable hosts = 2^6 - 2 = 62)`,
              output: `Block-size arithmetic solves any /P CIDR exam question in < 20 seconds.`
            }
          ],
          prosCons: {
            advantages: [
              "CIDR eliminates Class A/B/C address exhaustion waste and shrinks core BGP tables via supernetting"
            ],
            disadvantages: [
              "IPv4 exhaustion still forces Carrier-Grade NAT (CGNAT) until full dual-stack IPv6 adoption"
            ],
            useCases: [
              "AWS/GCP VPC subnet sizing, corporate VLSM segmentation, BGP prefix aggregation"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-cidr-1",
              type: "Output-Based",
              question: "Given host IP `192.168.10.75/28`, what are its exact **Subnet Mask**, **Network ID**, and **Number of Usable Hosts**?",
              answer: "Mask: `255.255.255.240`; Network ID: `192.168.10.64`; Usable Hosts: **14**.",
              explanation:
                "`/28` leaves 4 host bits (`2^4 - 2 = 14`). Block size = `16` -> subnets `0, 16, 32, 48, 64, 80...` so `.75` sits in `64..79` (Network `.64`, Broadcast `.79`)."
            }
          ]
        },
        {
          id: "cn-arp-icmp-routing",
          title: "ARP, RARP, ICMP & Routing Protocols (RIP, OSPF, BGP)",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "**ARP (Address Resolution Protocol)** dynamically resolves a known **IPv4 address -> unknown L2 MAC address** on the local LAN (**Broadcast Request -> Unicast Reply**). **ICMP** delivers network control diagnostics (`ping` Echo, `traceroute` TTL Exceeded, `Destination Unreachable`). **Routing Protocols** compute optimal inter-network paths (`RIP`, `OSPF`, `BGP`).",
          whyItExists:
            "IP packets cannot cross an Ethernet wire without an Ethernet MAC header; ARP discovers that MAC seamlessly. Likewise, routers across thousands of networks cannot rely on static routes manually edited by humans.",
          howItWorks:
            "- **ARP Resolution Flow**: Host wants to reach `10.0.0.5` -> ARP Table cache miss -> sends **Broadcast** Ethernet frame (`FF:FF:FF:FF:FF:FF`) *'Who has 10.0.0.5?'* -> Owner `10.0.0.5` responds **Unicast** with its MAC -> cached in local ARP table (`arp -a`). (**RARP** did reverse MAC -> IP before **DHCP** replaced it!).\n\n- **Traceroute Mechanism**: Sends UDP/ICMP probes with `TTL = 1`, `TTL = 2`, `TTL = 3`... Each router decrements `TTL` to `0`, drops packet, and returns **ICMP Time Exceeded** exposing every intermediate hop IP!\n\n- **Intra-AS (IGP) vs Inter-AS (EGP) Routing**:\n  - **RIP (Distance-Vector / Bellman-Ford)**: Uses hop count (`max 15 hops`), sends full table every 30s — slow convergence (**Count-to-Infinity** problem).\n  - **OSPF (Link-State / Dijkstra)**: Floods link-state updates (`LSA`), every router builds full topology map and runs **Dijkstra** cleanly (`fast convergence, metric = 1/bandwidth`).\n  - **BGP (Path-Vector)**: Connects Autonomous Systems across the **entire global Internet** over **TCP port 179** using policy & AS-PATH attributes!",
          keyDetails: [
            "**Target Outside Local Subnet (`ARP` Pitfall)**: If destination IP is NOT in our CIDR subnet, ARP does **NOT** query the remote Google IP — it ARPs for the **Default Gateway Router's MAC**!",
            "**MTU Exceeded / Fragmentation Needed**: Uses ICMP Type 3 Code 4 for Path MTU Discovery cleanly."
          ],
          comparisonTable: {
            title: "RIP vs OSPF vs BGP Routing Protocols",
            headers: ["Protocol", "Algorithm & Scope", "Metric", "Transport / Convergence"],
            rows: [
              ["RIP", "Distance-Vector (Bellman-Ford, Intra-AS)", "Hop Count (Max 15)", "UDP 520 · Slow (Count-to-Infinity risk)"],
              ["OSPF", "Link-State (Dijkstra SPF, Intra-AS)", "Bandwidth Cost", "Directly over IP (Proto 89) · Fast"],
              ["BGP-4", "Path-Vector (Inter-AS / Internet Core)", "AS-Path Policies / LocalPref", "Reliable TCP Port 179 · Policy-driven"]
            ]
          },
          examples: [
            {
              title: "ARP Request When Reaching an External Website",
              description: "Step-by-step packet behavior before sending your first TCP SYN to 93.184.216.34.",
              language: "text",
              code: `1. Laptop (192.168.1.10/24) masks 93.184.216.34 -> NOT in 192.168.1.0/24!
2. Routing table says Default Gateway = 192.168.1.1.
3. ARP Broadcast asks: "Who has 192.168.1.1?" -> Home Router replies with MAC_GW.
4. Laptop wraps IP Dst=93.184.216.34 inside Ethernet Dst=MAC_GW!`,
              output: `ARP strictly stays inside local broadcast domain.`
            }
          ],
          prosCons: {
            advantages: [
              "OSPF avoids routing loops cleanly via identical synced Link-State Databases",
              "BGP scales the global multi-homed Internet with granular business peering policies"
            ],
            disadvantages: [
              "Unauthenticated ARP allows LAN **ARP Spoofing** MiTM attacks (mitigated via Dynamic ARP Inspection)"
            ],
            useCases: [
              "Corporate WAN OSPF rings, Cloud & ISP BGP ASN peering, `ping`/`traceroute` outage isolation"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-arp-1",
              type: "Scenario",
              question: "During network debugging, `ping 127.0.0.1` succeeds, `ping 192.168.1.1` (gateway) succeeds, `ping 8.8.8.8` succeeds, yet `ping google.com` fails (`Unknown host`). Which protocol/layer is broken?",
              answer: "**DNS resolution** at the **Application Layer (L7)** — physical, L2 ARP, L3 IP routing, and gateway connectivity are all healthy!",
              explanation:
                "Isolating failures bottom-up (`Loopback -> Default Gateway -> Public IP -> DNS Name`) pinpoints root causes cleanly in seconds."
            }
          ]
        }
      ]
    },
    {
      id: "cn-transport-layer",
      title: "3. Transport Layer: TCP, UDP, Three-Way Handshake & Congestion Control",
      summary: "Connection-oriented vs stateless transport, SYN/ACK state machine, sliding window, and Slow Start / AIMD.",
      concepts: [
        {
          id: "cn-tcp-udp-handshake",
          title: "TCP vs UDP & The TCP Three-Way Handshake",
          difficulty: "Beginner",
          estimatedReadMins: 8,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "The **Transport Layer (L4)** multiplexes application sockets via **16-bit Ports (0–65535)**. **TCP** is a connection-oriented, reliable, ordered byte-stream protocol with flow & congestion control. **UDP** is a lightweight, connectionless, unreliable datagram protocol with minimal 8-byte header and zero handshake delay.",
          whyItExists:
            "IP (L3) is purely best-effort — packets can drop, duplicate, or arrive out of order. File transfers, REST APIs, and databases need TCP's strict reliability, whereas real-time DNS, gaming, and live VoIP video prefer UDP's zero retransmission stalls.",
          howItWorks:
            "- **TCP 3-Way Handshake (`SYN -> SYN-ACK -> ACK`)**:\n  1. Client sends `SYN (seq = x)` -> enters `SYN_SENT`.\n  2. Server allocates state, sends `SYN-ACK (seq = y, ack = x + 1)` -> `SYN_RCVD`.\n  3. Client sends `ACK (ack = y + 1)` -> `ESTABLISHED` (** Piggybacked HTTP data may even ride Packet 3!**).\n\n- **4-Way Graceful Teardown (`FIN -> ACK -> FIN -> ACK`)**: Full-duplex requires closing each direction independently; initiator stays briefly in **`TIME_WAIT` (`2 × MSL`)** so stray delayed network packets don't corrupt a brand-new connection on the same port tuple!",
          keyDetails: [
            "**Well-Known Ports**: `20/21` FTP, `22` SSH, `25` SMTP, `53` DNS (`UDP/TCP`), `67/68` DHCP, `80` HTTP, `110` POP3, `143` IMAP, `443` HTTPS.",
            "**Why 3-Way instead of 2-Way?** Ensures *both* sides synchronize initial sequence numbers (`ISN`) and reject stale delayed duplicate `SYN`s safely."
          ],
          diagram: {
            title: "TCP 3-Way Handshake Timing",
            ascii: `Client                                  Server
  │ ─── SYN (seq = 100) ──────────────────► │  [SYN_RCVD]
  │ ◄── SYN-ACK (seq = 300, ack = 101) ──── │
  │ ─── ACK (seq = 101, ack = 301) ───────► │  [ESTABLISHED]`,
            caption: "Both directions confirm live sequence tracking in 1.5 round-trips."
          },
          comparisonTable: {
            title: "TCP vs UDP Comparison",
            headers: ["Feature", "TCP", "UDP"],
            rows: [
              ["Header Size", "20–60 bytes", "Fixed 8 bytes"],
              ["Reliability & Order", "Guaranteed (ACKs, Seq #, Retransmit)", "Best-effort only (may drop/reorder)"],
              ["Flow / Congestion Control", "Yes (Sliding Window + AIMD)", "None (App handles if needed, e.g., QUIC)"],
              ["Use Cases", "HTTP/1.1/2, DB connections, SSH, SMTP", "DNS, DHCP, VoIP/WebRTC, Online Gaming, QUIC (HTTP/3)"]
            ]
          },
          examples: [
            {
              title: "Byte-Stream Framing Gotcha in TCP",
              description: "Why TCP sockets don't preserve message boundaries like UDP.",
              language: "text",
              code: `Sender calls write("HELLO") then write("WORLD"):
- Over UDP: Receiver gets 2 distinct datagrams ("HELLO", "WORLD").
- Over TCP: Receiver's read() might return "HEL" then "LOWORLD" or "HELLOWORLD"!
-> Solution: Application protocols embed length-prefixes or '\n' delimiters.`,
              output: `Always frame application messages on top of TCP byte streams.`
            }
          ],
          prosCons: {
            advantages: [
              "TCP guarantees clean ordered delivery across messy cellular/Wi-Fi paths automatically",
              "UDP minimizes latency and header overhead cleanly"
            ],
            disadvantages: [
              "TCP suffers Head-of-Line Blocking: 1 lost packet stalls ALL HTTP/2 multiplexed streams sharing that socket (solved by **QUIC / HTTP/3** over UDP!)"
            ],
            useCases: [
              "TCP: REST APIs, banking, SQL replication; UDP: DNS, live video streaming, HTTP/3 QUIC"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-tcp-1",
              type: "Scenario",
              question: "When troubleshooting a high-traffic server (`ss -ant`), you observe thousands of sockets stuck in **`TIME_WAIT`** rather than `ESTABLISHED`. What causes `TIME_WAIT`, and why does TCP wait **`2 × MSL`**?",
              answer: "The endpoint that initiated the active `close()` enters `TIME_WAIT` for `2 × Maximum Segment Lifetime` (`~60–120s`) to ensure (1) its final `ACK` safely reached the peer (allowing clean `FIN` retransmit if lost), and (2) all delayed in-flight packets from the old socket expire before the OS reuses that `(SrcIP, SrcPort, DstIP, DstPort)` tuple!",
              explanation:
                "Fix port exhaustion on outbound proxies cleanly using HTTP Keep-Alive connection pooling rather than opening fresh TCP sockets per request."
            }
          ]
        },
        {
          id: "cn-flow-congestion-control",
          title: "TCP Flow Control (Sliding Window) & Congestion Control",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "**Flow Control** prevents a fast sender from overflowing a slow **receiver's buffer** using the receiver-advertised `rwnd` (**Receive Window**). **Congestion Control** prevents senders from overwhelming **intermediate network routers** using a dynamically adjusted `cwnd` (**Congestion Window**). Actual allowed unacknowledged bytes in flight = $\\min(\\text{cwnd}, \\text{rwnd})$.",
          whyItExists:
            "Without flow control, a gigabit server floods a mobile browser buffer cleanly into packet drops; without congestion control, millions of Internet senders trigger global **Congestion Collapse** where routers drop every packet endlessly.",
          howItWorks:
            "- **Sliding Window (`Go-Back-N` vs `Selective Repeat`)**: Keeps multiple packets in flight (`Window = min(cwnd, rwnd)`). **Go-Back-N** retransmits entire window from the lost packet onward (receiver window = 1); **Selective Repeat** buffers out-of-order frames and resends *only* missing packets.\n\n- **TCP Congestion Phases**:\n  1. **Slow Start**: `cwnd` starts small (`1–10 MSS`) and **doubles every RTT** (exponential growth: `1, 2, 4, 8...`) until reaching threshold `ssthresh`.\n  2. **Congestion Avoidance (AIMD)**: Beyond `ssthresh`, `cwnd` grows **linearly** (`+1 MSS` per RTT) probing gently for spare bandwidth.\n  3. **Packet Loss Reactions**: **3 Duplicate ACKs** (Fast Retransmit/Fast Recovery — milder signal!) halves `ssthresh = cwnd/2, cwnd = ssthresh` (TCP Reno); **RTO Timeout** (severe gridlock!) slams `ssthresh = cwnd/2` and resets **`cwnd = 1 MSS`** cleanly!",
          keyDetails: [
            "**Bandwidth-Delay Product (BDP)**: Maximum pipe capacity = $\\text{Bandwidth} \\times \\text{RTT}$. If TCP window size `< BDP`, high-latency fiber links stay underutilized (solved via TCP Window Scaling option!)."
          ],
          diagram: {
            title: "TCP Sawtooth Congestion Window (Slow Start -> AIMD -> Loss)",
            ascii: `cwnd │         /│  <-- Timeout: crash cwnd = 1 MSS!
     │        / │      (3 Dup ACKs: drop to cwnd/2 cleanly)
ssthr├───────/──┼─────/│
     │      /   │    / │
     │    /     │   /  │
     │   /      │  /   │  <-- Linear AIMD above ssthresh
     │  / Slow  │ /
     │ / Start  │/
     └──────────┴───────────► Time (RTT)`,
            caption: "Exponential ramp up to ssthresh followed by additive linear probing."
          },
          examples: [
            {
              title: "Optimal Window Size Calculation (BDP Rule)",
              description: "Keeping a 100 Mbps, 40 ms RTT fiber link 100% busy.",
              language: "text",
              code: `BDP = Bandwidth × RTT = (100 × 10^6 bps) × (0.040 s) = 4,000,000 bits = 500 KB!
Standard 16-bit TCP max rwnd (64 KB) would saturate only 64/500 = 12.8% of the link!
-> TCP Window Scale option (RFC 7323) expands window up to 1 GB!`,
              output: `Always size Socket Receive Buffers >= BDP for high-bandwidth WAN links.`
            }
          ],
          prosCons: {
            advantages: [
              "Self-stabilizing AIMD shares Internet backbone capacity fairly across competing flows without central coordination"
            ],
            disadvantages: [
              "Loss-based TCP treats random Wi-Fi interference drops identically to router congestion unless modern **BBR** (Bottleneck Bandwidth & RTT pacing) is enabled"
            ],
            useCases: [
              "High-throughput WAN data replication, CDN video streaming (TCP Cubic / BBR)"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-cc-1",
              type: "Comparison",
              question: "In **TCP Reno**, why does receiving **3 Duplicate ACKs** halve `cwnd`, whereas a **Retransmission Timeout (RTO)** resets `cwnd` all the way back to `1 MSS`?",
              answer: "3 Duplicate ACKs prove subsequent packets are still arriving at the receiver successfully (mild single-packet drop -> **Fast Recovery** to `cwnd / 2`), whereas an RTO silence means NO packets are getting through (severe congestion collapse -> slam `cwnd = 1`).",
              explanation:
                "Distinguishing isolated loss from full path blackout preserves throughput smoothly on modern links."
            }
          ]
        }
      ]
    },
    {
      id: "cn-application-security",
      title: "4. Application Protocols, NAT, Proxies & Firewalls",
      summary: "DNS, DHCP, HTTP/HTTPS, FTP/SMTP/POP3/IMAP, NAT, Proxies, and Network Security basics.",
      concepts: [
        {
          id: "cn-application-protocols",
          title: "Core Application Protocols: DNS, DHCP, HTTP/HTTPS, FTP, SMTP, POP3 & IMAP",
          difficulty: "Beginner",
          estimatedReadMins: 8,
          syllabusTags: ["Networking Concepts (10%)"],
          definition:
            "The **Application Layer (L7)** defines human-facing network protocols built on TCP/UDP: **DNS** resolves hostnames to IPs, **DHCP** leases automatic IP configurations (`DORA`), **HTTP/HTTPS** powers the Web, **FTP** transfers files (`20 Data / 21 Control`), and **SMTP**, **POP3**, and **IMAP** handle email sending and inbox retrieval.",
          whyItExists:
            "Without L7 standards, users would type raw IPv6 addresses into browsers, manually configure static IPs on Wi-Fi, and lack universal web & email interoperability.",
          howItWorks:
            "- **DHCP (`DORA` on UDP 67/68)**: **D**iscover (Broadcast) -> **O**ffer -> **R**equest (Broadcast!) -> **A**cknowledge. Client uses `0.0.0.0 -> 255.255.255.255` before obtaining its lease.\n\n- **DNS Resolution Hierarchy (`UDP/TCP 53`)**: Local browser/OS cache -> Recursive ISP Resolver -> **Root Server (`.`)** -> **TLD Server (`.com`)** -> **Authoritative Nameserver (`example.com`)**. Key records: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail exchange), `TXT` (SPF/DKIM).\n\n- **HTTP/1.1 -> HTTP/2 -> HTTP/3**: HTTP/1.1 added persistent Keep-Alive; HTTP/2 added binary header compression (**HPACK**) & single-TCP multiplexing; HTTP/3 runs over **QUIC (UDP)** eliminating TCP Head-of-Line blocking!\n\n- **Email Triad**: **SMTP (`25/587`)** *pushes* outbound mail client-to-server & server-to-server; **POP3 (`110/995`)** downloads & typically deletes from server (1 device); **IMAP (`143/993`)** syncs folders persistently across phone, web, and laptop!",
          keyDetails: [
            "**Why DNS Uses BOTH UDP and TCP**: Small queries fit inside 1 fast UDP packet (`0-RTT` handshake overhead); **Zone Transfers (AXFR)** or responses `> 512 bytes` (DNSSEC) switch automatically to **TCP 53**!",
            "**HTTP Idempotency**: `GET`, `PUT`, `DELETE` are idempotent (`repeating = identical server state`); `POST` is non-idempotent."
          ],
          comparisonTable: {
            title: "Essential Application Protocols Quick Reference",
            headers: ["Protocol", "Transport & Port", "Primary Function"],
            rows: [
              ["DNS", "UDP/TCP 53", "Domain name <-> IP resolution (`A`, `AAAA`, `CNAME`, `MX`)"],
              ["DHCP", "UDP 67 (Srv) / 68 (Cli)", "Dynamic IP, Mask, Gateway, DNS lease (`DORA`)"],
              ["HTTP / HTTPS", "TCP 80 / TCP 443 (+UDP QUIC)", "Stateless Web transfer (`HTTPS` wraps TLS encryption)"],
              ["FTP", "TCP 21 (Ctrl) + 20 (Data)", "File upload/download (use `SFTP` / SSH 22 in production!)"],
              ["SMTP / POP3 / IMAP", "25(587) / 110(995) / 143(993)", "SMTP pushes mail; POP3 pulls offline; IMAP syncs live"]
            ]
          },
          examples: [
            {
              title: "Recursive vs Iterative DNS Query Flow",
              description: "How `api.revizo.dev` resolves cleanly in milliseconds.",
              language: "text",
              code: `Client --(Recursive)--> Local DNS Resolver
Resolver --(Iterative)--> Root "."         ("Ask .dev TLD NS")
Resolver --(Iterative)--> .dev TLD         ("Ask ns1.revizo.dev")
Resolver --(Iterative)--> ns1.revizo.dev   ("A Record = 104.21.X.Y, TTL=300s")`,
              output: `Resolver caches answer for TTL=300s, returning instant hits to neighboring users.`
            }
          ],
          prosCons: {
            advantages: [
              "Hierarchical DNS caching prevents central root servers from melting under global traffic",
              "HTTP/3 QUIC merges TLS + transport handshakes cleanly into 1-RTT / 0-RTT"
            ],
            disadvantages: [
              "Unencrypted legacy HTTP, FTP, Telnet, and plain DNS leak credentials and traffic metadata in clear text"
            ],
            useCases: [
              "Every web app, cloud microservice gateway, enterprise email server, and Wi-Fi onboarding flow"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-app-1",
              type: "Comparison",
              question: "In DHCP's **DORA** handshake, why is the 3rd step (**DHCP Request**) STILL sent as a Broadcast (`255.255.255.255`) even though the client already received a specific server Offer?",
              answer: "Because multiple DHCP servers on the LAN may have sent `DHCP Offer` responses! Broadcasting `DHCP Request` tells the chosen server *'I accept your IP'* while simultaneously letting all losing DHCP servers reclaim their unclaimed offered IPs cleanly.",
              explanation:
                "Without broadcasting `Request`, rejected servers wouldn't know their offered IP stayed unused until lease timeout."
            }
          ]
        },
        {
          id: "cn-firewalls-nat-proxies",
          title: "NAT, Proxy Servers, Firewalls & Network Security Fundamentals",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Networking Concepts (10%)", "Information & Cyber Security (10%)"],
          definition:
            "**NAT (Network Address Translation)** rewrites private RFC 1918 LAN IPs/ports into shared public IPv4 addresses at the edge router. **Forward Proxies** act on behalf of internal clients shielding identity/filtering outbound traffic, while **Reverse Proxies** sit in front of backend servers providing TLS termination, load balancing, and caching. **Firewalls** filter ingress/egress packets using rules across Layers 3–7.",
          whyItExists:
            "IPv4 provides far fewer addresses than connected laptops and IoT sensors (`NAT`/`PAT`), internal services must stay hidden inside private VPC subnets (`Reverse Proxy`), and unauthorized port traffic must drop at the perimeter (`Firewall`).",
          howItWorks:
            "- **PAT (Port Address Translation / NAPT)**: Maps thousands of private sockets (`192.168.1.5:5001`, `192.168.1.9:5001`) onto unique public ports (`203.0.113.10:62001`, `62002`) tracked inside a stateful NAT Translation Table.\n\n- **Stateless vs Stateful vs L7 NGFW Firewalls**:\n  - **Stateless Packet Filter**: Inspects individual packet 5-tuples (`SrcIP, DstIP, Proto, SrcPort, DstPort`) independently — fast, yet requires allowing ephemeral return ports.\n  - **Stateful Inspection**: Tracks active TCP connection states (`ESTABLISHED/RELATED`) automatically rejecting unsolicited inbound packets!\n  - **L7 WAF / Proxy**: Inspects decrypted HTTP URLs, headers, JSON payloads blocking SQLi/XSS.",
          keyDetails: [
            "**DMZ (Demilitarized Zone) Network**: Places public-facing Reverse Proxies/Web servers in an isolated middle subnet between Outer Firewall and Inner DB Firewall so a compromised web server cannot touch internal HR/DB networks directly."
          ],
          comparisonTable: {
            title: "Forward Proxy vs Reverse Proxy",
            headers: ["Aspect", "Forward Proxy", "Reverse Proxy (Nginx / Envoy / Cloudflare)"],
            rows: [
              ["Protects & Represents", "Clients (hides client IP from internet)", "Backend Origin Servers (hides backend IPs from public)"],
              ["Common Roles", "Corporate URL filtering, anonymity, egress cache", "TLS termination, L7 load balancing, WAF, caching"]
            ]
          },
          examples: [
            {
              title: "NAT/PAT Translation Table Trace",
              description: "Two LAN hosts browsing the same external web server (`93.184.216.34:443`) concurrently.",
              language: "text",
              code: `Internal LAN Source         NAT Router Public Port     External Destination
192.168.1.10 : 51000   <->  203.0.113.5 : 40001   ->   93.184.216.34 : 443
192.168.1.22 : 51000   <->  203.0.113.5 : 40002   ->   93.184.216.34 : 443`,
              output: `Returning packet to port 40002 routes cleanly back to 192.168.1.22:51000.`
            }
          ],
          prosCons: {
            advantages: [
              "PAT extended IPv4 survival by decades and isolates internal IPs cleanly",
              "Stateful firewalls & DMZ zones block lateral threat movement automatically"
            ],
            disadvantages: [
              "Symmetric NAT complicates direct peer-to-peer VoIP/WebRTC connectivity (requiring STUN/TURN relays)"
            ],
            useCases: [
              "AWS NAT Gateways, Nginx/Envoy Kubernetes Ingress proxies, DMZ enterprise perimeters"
            ]
          },
          quickRevision: [
            {
              id: "qr-cn-nat-1",
              type: "Comparison",
              question: "How does a **Stateful Firewall** protect a network better than a pure **Stateless Packet Filter** (like raw AWS NACL rules)?",
              answer: "A Stateful Firewall remembers outbound connection handshakes (`SYN -> ESTABLISHED`) and **automatically permits** matching return traffic only for that valid flow, whereas a Stateless filter forces you to manually keep broad inbound ephemeral ports (`1024–65535`) wide open!",
              explanation:
                "Because stateless rules cannot distinguish legitimate reply traffic from arbitrary inbound port scans on high ephemeral ports, stateful tracking drastically shrinks attack surface."
            }
          ]
        }
      ]
    }
  ]
};
