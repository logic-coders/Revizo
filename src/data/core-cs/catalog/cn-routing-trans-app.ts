import { CoreCSTopic } from "@/types/core-cs";

export const CN_ROUTING_TRANS_APP_TOPICS: CoreCSTopic[] = [
  {
    id: "cn-t-ip-subnetting",
    title: "4. Network Layer, IPv4/IPv6, CIDR Subnetting, ARP & ICMP",
    moduleId: "cn-mod-link-ip",
    moduleTitle: "Module 2 · Data Link Layer, IP Addressing & Subnetting",
    summary:
      "Network layer forwarding and fragmentation, IPv4/IPv6 headers, public vs. private space, classful vs. CIDR/VLSM subnetting math, ARP/RARP resolution, and ICMP diagnostics.",
    concepts: [
      {
        id: "cn-network-layer",
        title: "Network Layer Functions: Forwarding, Routing & Fragmentation",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Network Layer Architecture",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **Network Layer** executes two distinct planes: the **Data Plane (Forwarding)**, which moves individual packets from an input router interface to the next-hop output interface via **Longest-Prefix Match**, and the **Control Plane (Routing)**, which computes end-to-end paths.",
        whyItExists:
          "Separating per-packet hardware forwarding from slower topology computation lets routers switch millions of packets per second while gracefully adapting to link outages.",
        howItWorks:
          "1. **Longest-Prefix Match (LPM)**: When a destination IP matches multiple routing entries (e.g., `10.1.0.0/16` and `10.1.4.0/24`), the router picks the entry with the **longest network mask** (`/24`).\n2. **IPv4 Fragmentation (When Packet > Outgoing MTU)**: If a `3,000 B` packet hits a `1,500 B` MTU link (`DF=0`), the router splits it into fragments whose payload lengths are **multiples of 8 bytes**, tagging identical `Identification`, `MF` (More Fragments), and `Fragment Offset` (in 8-byte units). Only the **final destination host** reassembles fragments!\n3. **IPv6 Difference**: IPv6 forbids mid-path router fragmentation—routers drop oversized packets and send `ICMPv6 Packet Too Big` for **Path MTU Discovery**.",
        keyDetails: [
          "**Data Plane vs. Control Plane**: Forwarding = nanoseconds in ASIC/TCAM; Routing = milliseconds in control CPU (`OSPF/BGP`).",
          "**8-Byte Offset Rule**: IPv4 `Fragment Offset` is 13 bits counting **8-byte blocks**, so every non-final fragment payload must be divisible by `8` (e.g., `1480 B`, since `1480 / 8 = 185`).",
          "**DF Flag (`Don't Fragment`)**: If `DF=1` and packet > MTU, router drops the packet and returns `ICMP Type 3 Code 4` (Fragmentation Needed)."
        ],
        workedExample: {
          title: "Fragmenting a 2,400-Byte IPv4 Datagram Over a 1,000-Byte MTU Link",
          scenario:
            "A `2,400-byte` IPv4 packet (`20 B header + 2,380 B payload`, `ID=421`, `DF=0`) arrives at a router whose outgoing link has `MTU = 1,000 bytes`.",
          expectedOutcome:
            "Max payload per fragment $= 1000 - 20 = 980$, rounded down to multiple of 8 → **`976 bytes`** (`122 × 8`). Frag 1: `976 B`, `Offset=0`, `MF=1`. Frag 2: `976 B`, `Offset=122`, `MF=1`. Frag 3: `428 B`, `Offset=244`, `MF=0`."
        },
        visual: {
          title: "IPv4 Fragmentation Across MTU = 1,000 Bytes",
          caption: "2,380 payload bytes split on 8-byte boundaries; destination reassembles using (ID=421, Offset, MF).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Incoming Packet (2,400 B total)",
                statusNote: "20B IP Hdr + 2,380B Payload | ID=421",
                cells: [
                  { label: "Hdr (20B)", highlight: "dim" },
                  { label: "2,380 B Payload", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Fragment 1 (996 B) & Fragment 2 (996 B)",
                statusNote: "Max 980 -> floor(980/8)*8 = 976 B payload",
                cells: [
                  { label: "F1: 976B Off=0 MF=1", highlight: "success" },
                  { label: "F2: 976B Off=122 MF=1", highlight: "success" }
                ]
              },
              {
                stepTitle: "Fragment 3 (448 B)",
                statusNote: "Remaining 2380 - 1952 = 428 B | MF=0",
                cells: [
                  { label: "F3: 428B Off=244 MF=0", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Offset Units (8 B)", desc: "976 / 8 = 122, so Frag 2 starts at Offset 122 and Frag 3 at 244." },
            { label: "MF Flag", desc: "More Fragments = 1 for all fragments except the final one (MF=0)." }
          ],
          walkthroughSteps: [
            "Step 1: Subtract 20B IP header from 1,000B MTU → 980B raw max payload.",
            "Step 2: Round down to largest multiple of 8: floor(980/8)*8 = 976 bytes per full fragment.",
            "Step 3: Emit Frag 1 (976B, Off=0, MF=1), Frag 2 (976B, Off=122, MF=1), Frag 3 (428B, Off=244, MF=0)."
          ]
        },
        examples: [
          {
            title: "IPv4 Fragmentation Calculator",
            description: "Computing fragment sizes, offsets, and MF flags in Python.",
            language: "python",
            code: `total, hdr, mtu = 2400, 20, 1000
payload = total - hdr
max_frag = ((mtu - hdr) // 8) * 8
offset = 0
while payload > 0:
    chunk = min(payload, max_frag)
    mf = 1 if payload - chunk > 0 else 0
    print(f"Total={chunk+hdr}B, Payload={chunk}B, Offset={offset//8}, MF={mf}")
    payload -= chunk
    offset += chunk`,
            output: `Total=996B, Payload=976B, Offset=0, MF=1
Total=996B, Payload=976B, Offset=122, MF=1
Total=448B, Payload=428B, Offset=244, MF=0`
          }
        ],
        complexity: {
          notes: "Hardware Longest-Prefix Match runs in $O(1)$ TCAM cycles; fragmentation increases loss amplification (losing 1 fragment forces TCP to retransmit the whole original segment)."
        },
        prosCons: {
          advantages: [
            "IPv4 fragmentation allowed traversing legacy low-MTU links (X.25, PPPoE) transparently"
          ],
          disadvantages: [
            "Fragment reassembly consumes destination RAM and increases packet drop probability",
            "Only the first fragment carries TCP/UDP port numbers, complicating stateless firewall filtering"
          ],
          useCases: [
            "Router LPM forwarding, Path MTU Discovery (`PMTUD`), IPv6 zero-fragmentation transit"
          ]
        },
        examPoints: [
          "IPv4 fragments are reassembled **ONLY at the final destination host**, never at intermediate routers!",
          "Always divide non-final fragment payload by **8** to compute `Fragment Offset`, and ensure payload size is divisible by **8**.",
          "In **Longest-Prefix Match**, `/26` always beats `/24`, which always beats `/16` and `0.0.0.0/0`."
        ],
        relatedConceptIds: ["cn-ipv4", "cn-ipv6", "cn-routing", "cn-icmp"],
        quickRevision: [
          {
            id: "qr-cn-nl-1",
            type: "Output-Based",
            question: "A 1,500-byte IPv4 packet (20B header) enters a link with `MTU = 620 bytes`. What is the maximum payload size of the first fragment?",
            answer: "**600 bytes** (`620 - 20 = 600`, which is divisible by 8: `600 / 8 = 75`).",
            explanation: "If `MTU - 20` were `590`, we would round down to `584`, but `600` is already an exact multiple of 8."
          },
          {
            id: "qr-cn-nl-2",
            type: "Technical",
            question: "Where are IPv4 fragments reassembled back into the original datagram?",
            answer: "Only at the **final destination host**.",
            explanation: "Intermediate routers might send fragments along different paths, so routers never reassemble transit fragments."
          }
        ]
      },
      {
        id: "cn-ip-addressing",
        title: "IP Addressing Fundamentals & Classful Legacy (Classes A–E)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "IP Addressing",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "An **IP Address** is a hierarchical logical identifier split into a **Network Prefix** (identifying the subnet) and a **Host ID** (identifying the interface), originally partitioned into fixed **Classful boundaries (Classes A, B, C, D, E)** before CIDR replaced them.",
        whyItExists:
          "Hierarchical network+host prefixes let routers keep one table entry per subnet instead of billions of entries per individual device.",
        howItWorks:
          "1. **Two-Part Split**: Bitwise `IP & SubnetMask` extracts the **Network Address**; inverting the mask extracts the **Host ID**.\n2. **Special Reserved Host Values**: Host bits **all `0`s** = **Network ID** (identifies subnet itself, unassignable); Host bits **all `1`s** = **Directed Broadcast Address** (reaches all hosts in subnet, unassignable).\n3. **Legacy Classful Rules (First Octet)**:\n   - **Class A (`0xxx`, `1–126`)**: `/8` (`255.0.0.0`), $2^{24}-2$ hosts (`16.7M`). (`127.0.0.0/8` = Loopback!).\n   - **Class B (`10xx`, `128–191`)**: `/16` (`255.255.0.0`), $2^{16}-2 = 65,534$ hosts.\n   - **Class C (`110x`, `192–223`)**: `/24` (`255.255.255.0`), $2^8 - 2 = 254$ hosts.\n   - **Class D (`1110`, `224–239`)**: IPv4 **Multicast**; **Class E (`1111`, `240–255`)**: Experimental.",
        keyDetails: [
          "**Usable Hosts Formula**: For $h$ host bits, usable host IPs $= 2^h - 2$ (subtracting Network ID and Broadcast ID; exception: `/31` point-to-point RFC 3021 links).",
          "**Loopback (`127.0.0.1`)**: Entire `127.0.0.0/8` block loops back inside the host OS kernel without touching any physical NIC.",
          "**APIPA (`169.254.0.0/16`)**: Self-assigned link-local IPv4 when DHCP fails."
        ],
        workedExample: {
          title: "Extracting Network, Broadcast, and Usable Range for `172.16.45.200` (Class B)",
          scenario:
            "Given IP `172.16.45.200` with default Class B mask `255.255.0.0` (`/16`), compute its Class, Network ID, Directed Broadcast, and usable host count.",
          expectedOutcome:
            "First octet `172` (`10101100` starts with `10`) → **Class B**; Network ID = `172.16.0.0`; Broadcast = `172.16.255.255`; Usable hosts $= 2^{16} - 2 = 65,534$ (`172.16.0.1`–`172.16.255.254`)."
        },
        visual: {
          title: "Legacy IPv4 Classful Address Bit Prefixes (A–E)",
          caption: "Leading bits of Octet 1 fixed the network/host boundary before classless CIDR.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Class A (1–126)", value: "0 | 7b Net | 24b Host", highlight: "accent" },
              { index: "Class B (128–191)", value: "10 | 14b Net | 16b Host", highlight: "success" },
              { index: "Class C (192–223)", value: "110 | 21b Net | 8b Host", highlight: "warn" },
              { index: "Class D (224–239)", value: "1110 | Multicast", highlight: "dim" },
              { index: "Class E (240–255)", value: "1111 | Reserved", highlight: "dim" }
            ],
            pointers: [
              { label: "127.x Loopback", cellIndex: 0, color: "warn" },
              { label: "254 Hosts/Net", cellIndex: 2, color: "accent" }
            ]
          },
          components: [
            { label: "Leading Bits", desc: "0→A, 10→B, 110→C, 1110→D, 1111→E uniquely partition 0..255." },
            { label: "Usable Hosts", desc: "Always subtract 2 (all-0s Network ID and all-1s Broadcast)." }
          ],
          walkthroughSteps: [
            "Step 1: Inspect the leading bits of the first octet (172 = 10101100 → starts with `10`, Class B).",
            "Step 2: Apply the /16 boundary: keep first 16 bits (`172.16`) as Network Prefix.",
            "Step 3: Zero last 16 bits for Network ID (`172.16.0.0`) and set all 1s for Broadcast (`172.16.255.255`)."
          ]
        },
        comparisonTable: {
          title: "Classful IPv4 Summary",
          headers: ["Class", "Leading Bits", "First Octet Range", "Default Mask", "Usable Hosts / Network"],
          rows: [
            ["A", "0...", "1 – 126 (127 Loopback)", "/8 (255.0.0.0)", "16,777,214"],
            ["B", "10...", "128 – 191", "/16 (255.255.0.0)", "65,534"],
            ["C", "110...", "192 – 223", "/24 (255.255.255.0)", "254"],
            ["D", "1110...", "224 – 239", "N/A (Multicast)", "Group addresses"],
            ["E", "1111...", "240 – 255", "N/A (Experimental)", "Reserved"]
          ]
        },
        examples: [
          {
            title: "Bitwise Network & Broadcast Extraction",
            description: "Computing Network ID and Broadcast in Python.",
            language: "python",
            code: `import ipaddress
net = ipaddress.IPv4Interface("172.16.45.200/16").network
print("Network:", net.network_address, "Broadcast:", net.broadcast_address, "Usable:", net.num_addresses - 2)`,
            output: `Network: 172.16.0.0 Broadcast: 172.16.255.255 Usable: 65534`
          }
        ],
        complexity: {
          notes: "Classful addressing wasted >90% of IPv4 space (e.g., an org with 300 hosts jumped from Class C 254 to Class B 65,534), motivating CIDR."
        },
        prosCons: {
          advantages: [
            "Trivial class detection from just the first 1–4 bits without transmitting a mask"
          ],
          disadvantages: [
            "Rigid `/8`, `/16`, `/24` sizes caused massive IPv4 exhaustion and routing table bloat"
          ],
          useCases: [
            "Understanding legacy subnet terminology, multicast (`224.0.0.0/4`), and loopback (`127.0.0.0/8`)"
          ]
        },
        examPoints: [
          "`127.x.x.x` is reserved for **Loopback** (never belongs to usable Class A hosts, hence Class A has **126** usable networks: `1..126`, minus `0` and `127`).",
          "`0.0.0.0` = unspecified/default route; `255.255.255.255` = **Limited Broadcast** (never forwarded by routers).",
          "In modern networks, **CIDR** replaced classful boundaries entirely—never assume a `10.x` IP uses `/8` unless specified!"
        ],
        relatedConceptIds: ["cn-ipv4", "cn-subnetting", "cn-cidr", "cn-public-vs-private-ip"],
        quickRevision: [
          {
            id: "qr-cn-ipa-1",
            type: "Technical",
            question: "Which IPv4 class does `224.0.0.5` (used by OSPF) belong to, and what is it used for?",
            answer: "**Class D** (`224–239`), reserved for **Multicast**.",
            explanation: "Class D addresses represent multicast host groups rather than individual unicast interfaces and have no subnet mask."
          },
          {
            id: "qr-cn-ipa-2",
            type: "Output-Based",
            question: "Why are there `126` usable Class A network IDs (`1..126`) instead of `128` (`2^7`)?",
            answer: "`0.0.0.0/8` (this network) and `127.0.0.0/8` (loopback) are reserved.",
            explanation: "Subtracting those two special `/8` blocks leaves `128 - 2 = 126` assignable Class A networks."
          }
        ]
      },
      {
        id: "cn-ipv4",
        title: "IPv4 Protocol & 20-Byte Header Anatomy",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "IP Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**IPv4 (Internet Protocol Version 4, RFC 791)** is a connectionless, best-effort Layer-3 protocol using **32-bit addresses** ($\\approx 4.29 \\times 10^9$ addresses in dotted-decimal `A.B.C.D`) and a variable-length **20–60 byte header**.",
        whyItExists:
          "Provides universal end-to-end packet framing across heterogeneous L2 links with built-in fragmentation, loop protection (`TTL`), and header checksum verification.",
        howItWorks:
          "1. **Fixed 20-Byte Core + Options**: `IHL` (Internet Header Length, 4 bits in **32-bit word units**, min `5` → `20 B`, max `15` → `60 B`).\n2. **Key Control Fields**: `Total Length` (16 bits, max `65,535 B`), `Identification / Flags (DF, MF) / Fragment Offset` (fragmentation), `TTL` (8 bits, decremented by 1 per router hop), `Protocol` (8 bits: `1=ICMP, 6=TCP, 17=UDP`), and `Header Checksum` (recomputed at **every router** because `TTL` changes!).\n3. **Addresses**: `32-bit Source IP` and `32-bit Destination IP`.",
        keyDetails: [
          "**IHL Scaling Trap**: `IHL = 5` means `5 × 4 = 20 bytes` (no options); `IHL = 8` means `8 × 4 = 32 bytes` (`12 bytes` of options).",
          "**Header Checksum Scope**: Covers **only the 20–60B IPv4 header** (NOT the payload!) and MUST be recalculated at every router hop due to `TTL` decrement.",
          "**Total Address Space**: $2^{32} = 4,294,967,296$ addresses—exhausted publicly, motivating NAT and IPv6."
        ],
        workedExample: {
          title: "Decoding an IPv4 Header Hex Prefix (`45 00 00 3C 1C 46 40 00 40 06 ...`)",
          scenario:
            "Inspect the first 10 bytes of a captured IPv4 packet: `45 00 00 3C 1C 46 40 00 40 06`.",
          expectedOutcome:
            "`4` = Version 4; `5` = IHL (`5 × 4 = 20 B`); `003C` = Total Length `60 B`; `4000` = `DF=1` (`Don't Fragment`); `40` = `TTL = 64`; `06` = `Protocol 6 (TCP)`."
        },
        visual: {
          title: "IPv4 20-Byte Header Field Layout (5 × 32-bit Rows)",
          caption: "Header spans 20 bytes (IHL=5) up to 60 bytes (IHL=15); routers update TTL & Header Checksum per hop.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "W0 (0–3B)", value: "Ver(4)|IHL(5)|DSCP|Len", highlight: "accent" },
              { index: "W1 (4–7B)", value: "ID | Flags(DF,MF) | FragOff", highlight: "warn" },
              { index: "W2 (8–11B)", value: "TTL(64)|Proto(6)|Checksum", highlight: "success" },
              { index: "W3 (12–15B)", value: "Source IP (32-bit)", highlight: "accent" },
              { index: "W4 (16–19B)", value: "Destination IP (32-bit)", highlight: "accent" }
            ],
            pointers: [
              { label: "Min 20 Bytes", cellIndex: 0, color: "accent" },
              { label: "Mutates/Hop", cellIndex: 2, color: "success" }
            ]
          },
          components: [
            { label: "Word 0 (Ver/IHL/Len)", desc: "IHL measures header length in 4-byte words (5..15)." },
            { label: "Word 1 (Fragmentation)", desc: "ID, 3-bit Flags (0, DF, MF), and 13-bit Offset (×8 bytes)." },
            { label: "Word 2 (TTL/Proto/Csum)", desc: "TTL prevents routing loops; Checksum verifies IP header only." }
          ],
          walkthroughSteps: [
            "Step 1: Router verifies Version=4 and computes 16-bit one's complement Header Checksum.",
            "Step 2: Router decrements TTL (64 → 63) and incrementally updates Header Checksum.",
            "Step 3: Router matches 32-bit Destination IP against routing table and checks outgoing MTU vs. DF flag."
          ]
        },
        examples: [
          {
            title: "Decoding IPv4 Header Fields in Python",
            description: "Parsing raw hex bytes of the worked example.",
            language: "python",
            code: `raw = bytes.fromhex("4500003c1c4640004006")
ver, ihl = raw[0] >> 4, (raw[0] & 0x0F) * 4
total_len = int.from_bytes(raw[2:4], "big")
df = (raw[6] >> 6) & 1
ttl, proto = raw[8], raw[9]
print(f"IPv{ver}, Hdr={ihl}B, Total={total_len}B, DF={df}, TTL={ttl}, Proto={proto}")`,
            output: `IPv4, Hdr=20B, Total=60B, DF=1, TTL=64, Proto=6`
          }
        ],
        complexity: {
          notes: "Variable-length IPv4 options and per-hop Header Checksum recalculation slowed early ASIC routers (both removed in IPv6!)."
        },
        prosCons: {
          advantages: [
            "Compact 20-byte minimum header and universal support across every OS and device"
          ],
          disadvantages: [
            "Only $2^{32}$ (~4.3B) addresses—exhausted globally",
            "Per-hop header checksum recomputation and variable header options complicate hardware forwarding"
          ],
          useCases: [
            "Legacy & enterprise LANs, dual-stack Internet hosts, private RFC 1918 VPCs"
          ]
        },
        examPoints: [
          "IPv4 Header Checksum validates **ONLY the IPv4 header** (NOT the TCP/UDP payload) and changes at **every router hop**.",
          "`IHL` is measured in **32-bit (4-byte) words**, whereas `Total Length` is in **bytes**, and `Fragment Offset` is in **8-byte units**!",
          "Default initial `TTL` values: `64` (Linux/macOS), `128` (Windows)."
        ],
        relatedConceptIds: ["cn-ipv6", "cn-network-layer", "cn-ip-addressing", "cn-nat"],
        quickRevision: [
          {
            id: "qr-cn-ipv4-1",
            type: "Output-Based",
            question: "An IPv4 header starts with byte `0x47` and has `Total Length = 100`. How many bytes of options and how many bytes of payload (data after IP header) does it contain?",
            answer: "**8 bytes of options** and **72 bytes of payload**.",
            explanation: "`IHL = 7` means header is $7 \\times 4 = 28\\text{ bytes}$ ($20\\text{ B base} + 8\\text{ B options}$); payload is $100 - 28 = 72\\text{ bytes}$."
          },
          {
            id: "qr-cn-ipv4-2",
            type: "Technical",
            question: "Why must every router recompute the IPv4 Header Checksum even if the source/destination IPs stay identical?",
            answer: "Because every router decrements **TTL by 1**, modifying the header bytes.",
            explanation: "IPv6 dropped the header checksum completely because L2 Ethernet FCS and L4 TCP/UDP checksums already protect data."
          }
        ]
      },
      {
        id: "cn-ipv6",
        title: "IPv6 Protocol, 128-Bit Addressing & Fixed 40-Byte Header",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "IP Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**IPv6 (RFC 8200)** is the next-generation Network Layer protocol expanding addresses to **128 bits** ($3.4 \\times 10^{38}$ addresses, written as 8 colon-separated 16-bit hex groups) with a **fixed 40-byte header**, built-in stateless autoconfiguration (**SLAAC**), and **zero router fragmentation**.",
        whyItExists:
          "Solves IPv4 address exhaustion, eliminates complex NAT workarounds, and streamlines router ASIC forwarding by removing header checksums and variable options.",
        howItWorks:
          "1. **Compression Rules**: Leading zeros in any 16-bit group may be dropped (`0db8` → `db8`), and **at most ONE** contiguous run of all-zero groups may be replaced with `::`.\n2. **Streamlined 40-Byte Fixed Header**: Drops `IHL`, `Header Checksum`, and `Fragmentation` fields! Uses `Next Header` (replaces IPv4 `Protocol` and chains optional Extension Headers like Hop-by-Hop or IPsec) and `Hop Limit` (replaces `TTL`).\n3. **Key Address Prefixes**: `::1/128` = Loopback; `fe80::/10` = **Link-Local** (auto-configured on every IPv6 NIC, non-routable); `fc00::/7` (`fd00::/8`) = **Unique Local (ULA)**; `2000::/3` = **Global Unicast**; `ff00::/8` = **Multicast** (IPv6 has **NO broadcast**!).",
        keyDetails: [
          "**Address Size**: `128 bits = 16 bytes` ($2^{128} \\approx 3.4 \\times 10^{38}$). Standard LAN subnet is `/64` (`64b network + 64b Interface ID`).",
          "**No Broadcast, No ARP**: IPv6 replaces broadcast ARP with **ICMPv6 Neighbor Discovery Protocol (NDP)** over solicited-node multicast (`ff02::1:ff...`).",
          "**Header Simplicity**: Fixed **40 bytes** (double IPv4's min 20B, yet faster for routers to process!)."
        ],
        workedExample: {
          title: "Compressing `2001:0db8:0000:0000:0000:ff00:0042:8329`",
          scenario:
            "Compress the full 128-bit IPv6 address `2001:0db8:0000:0000:0000:ff00:0042:8329` to canonical RFC 5952 form.",
          expectedOutcome:
            "Strip leading zeros per group → `2001:db8:0:0:0:ff00:42:8329` → collapse longest zero run with `::` → **`2001:db8::ff00:42:8329`**."
        },
        visual: {
          title: "IPv6 Fixed 40-Byte Header vs. IPv4 Comparison",
          caption: "No Header Checksum, no IHL, no Fragmentation fields — streamlined 40-byte fixed structure.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0–3 B", value: "Ver(6) | Class | FlowLabel(20b)", highlight: "accent" },
              { index: "4–7 B", value: "PayloadLen(16b)|NextHdr|HopLimit", highlight: "success" },
              { index: "8–23 B", value: "Source IPv6 Address (128-bit)", highlight: "warn" },
              { index: "24–39 B", value: "Destination IPv6 Address (128-bit)", highlight: "warn" }
            ],
            pointers: [
              { label: "Always 40B", cellIndex: 0, color: "accent" },
              { label: "Replaces TTL", cellIndex: 1, color: "success" }
            ]
          },
          components: [
            { label: "Flow Label (20-bit)", desc: "Identifies packets belonging to the same real-time flow for ECMP/QoS." },
            { label: "Next Header", desc: "Points to TCP (6), UDP (17), ICMPv6 (58), or chained Extension Header." },
            { label: "Hop Limit", desc: "Equivalent of IPv4 TTL; decremented by 1 per router hop." }
          ],
          walkthroughSteps: [
            "Step 1: Router reads fixed 40-byte header directly without checking IHL or recalculating a header checksum.",
            "Step 2: Decrements Hop Limit; if Hop Limit hits 0, sends ICMPv6 Time Exceeded.",
            "Step 3: If packet > outgoing MTU, drops packet and returns ICMPv6 Packet Too Big (source shrinks packets)."
          ]
        },
        comparisonTable: {
          title: "IPv4 vs. IPv6 Key Differences",
          headers: ["Feature", "IPv4", "IPv6"],
          rows: [
            ["Address Size", "32 bits (4 bytes)", "128 bits (16 bytes)"],
            ["Header Size", "20–60 bytes (variable)", "40 bytes (fixed)"],
            ["Header Checksum", "Yes (recomputed every hop)", "None (removed)"],
            ["Router Fragmentation", "Allowed (if DF=0)", "Forbidden (Source PMTUD only)"],
            ["Broadcast / ARP", "Broadcast + ARP", "No Broadcast! Uses Multicast + ICMPv6 NDP"],
            ["Loopback", "127.0.0.0/8 (127.0.0.1)", "::1/128"]
          ]
        },
        examples: [
          {
            title: "IPv6 Address Compression & Expansion in Python",
            description: "Verifying valid single `::` compression.",
            language: "python",
            code: `import ipaddress
addr = ipaddress.IPv6Address("2001:0db8:0000:0000:0000:ff00:0042:8329")
print("Compressed:", addr.compressed)
print("Exploded:  ", addr.exploded)
print("Loopback:  ", ipaddress.IPv6Address("::1").exploded)`,
            output: `Compressed: 2001:db8::ff00:42:8329
Exploded:   2001:0db8:0000:0000:0000:ff00:0042:8329
Loopback:   0000:0000:0000:0000:0000:0000:0000:0001`
          }
        ],
        complexity: {
          notes: "Fixed 40B header + no checksum recalculation speeds up router forwarding; Dual-Stack and Tunneling (`6in4`, `NAT64`) ease IPv4→IPv6 migration."
        },
        prosCons: {
          advantages: [
            "Virtually inexhaustible 128-bit address space eliminating mandatory carrier NAT",
            "Simpler fixed 40B header, SLAAC plug-and-play autoconfiguration, and mandatory IPsec support"
          ],
          disadvantages: [
            "Not directly backward-compatible with IPv4 (requires Dual-Stack or NAT64 translation)",
            "Larger 40B base header increases overhead slightly on tiny IoT packets"
          ],
          useCases: [
            "Modern mobile LTE/5G networks, cloud/ISP backbones, IoT deployments, Kubernetes dual-stack"
          ]
        },
        examPoints: [
          "IPv6 allows **`::` AT MOST ONCE** in an address (using `::` twice makes zero counts ambiguous!).",
          "IPv6 has **NO Broadcast** address and **NO ARP** — it uses **Multicast** and **ICMPv6 NDP**.",
          "IPv6 header is **fixed at 40 bytes** with **no Header Checksum** and **no intermediate router fragmentation**."
        ],
        relatedConceptIds: ["cn-ipv4", "cn-arp", "cn-icmp", "cn-nat"],
        quickRevision: [
          {
            id: "qr-cn-ipv6-1",
            type: "Output-Based",
            question: "Why is `2001::db8::1` an INVALID IPv6 address?",
            answer: "Because **`::` appears twice**.",
            explanation: "A double colon `::` can expand to any number of all-zero 16-bit groups; using it more than once makes expansion ambiguous."
          },
          {
            id: "qr-cn-ipv6-2",
            type: "Comparison",
            question: "Which two IPv4 mechanisms were completely removed in IPv6 to simplify routers?",
            answer: "**Header Checksum** and **intermediate router fragmentation** (plus Broadcast/ARP).",
            explanation: "Removing the header checksum avoids recomputation on every Hop Limit decrement; source hosts handle PMTUD."
          }
        ]
      },
      {
        id: "cn-public-vs-private-ip",
        title: "Public vs. Private IP Addresses (RFC 1918 & Special Ranges)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "IP Addressing",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Public IP Addresses** are globally unique, IANA/RIR-allocated addresses routable across the public Internet, whereas **Private IP Addresses (RFC 1918)** are non-Internet-routable ranges reserved for internal LANs/VPCs that reach the Internet through **NAT**.",
        whyItExists:
          "Giving every internal printer, phone, and container a unique global IPv4 address would have exhausted IPv4 in the 1990s; private ranges allow infinite internal reuse across organizations.",
        howItWorks:
          "1. **RFC 1918 Private Blocks**:\n   - `10.0.0.0/8` (`10.0.0.0 – 10.255.255.255`, 16.7M IPs)\n   - `172.16.0.0/12` (`172.16.0.0 – 172.31.255.255`, 1.04M IPs — watch the `/12`, NOT `/16`!)\n   - `192.168.0.0/16` (`192.168.0.0 – 192.168.255.255`, 65,536 IPs)\n2. **Internet Filtering**: ISP edge routers drop packets with RFC 1918 source or destination IPs (`bogon filtering`).\n3. **Carrier-Grade NAT (`RFC 6598`)**: ISPs also use `100.64.0.0/10` (`100.64.0.0 – 100.127.255.255`) for shared residential NAT.",
        keyDetails: [
          "**172.16.0.0/12 Trap**: Only `172.16.x.x` through `172.31.x.x` are private! `172.15.x.x` and `172.32.x.x` are **PUBLIC** IPs!",
          "**Reuse**: Millions of homes simultaneously use `192.168.1.0/24` behind their own NAT routers without conflict.",
          "**IPv6 Equivalent**: `fc00::/7` (`fd00::/8` Unique Local Addresses) and `fe80::/10` (Link-Local)."
        ],
        workedExample: {
          title: "Classifying Four Observed IPv4 Addresses",
          scenario:
            "Classify `10.42.0.5`, `172.32.1.10`, `172.20.5.1`, and `192.168.0.100` as Public or Private.",
          expectedOutcome:
            "`10.42.0.5` = Private (`10/8`); `172.32.1.10` = **PUBLIC** (outside `172.16–172.31`!); `172.20.5.1` = Private (`172.16/12`); `192.168.0.100` = Private (`192.168/16`)."
        },
        visual: {
          title: "Private LAN (RFC 1918) Bridging to Public Internet via NAT",
          caption: "Internal hosts reuse 192.168.1.x privately; edge NAT router translates to global public IP 203.0.113.5.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "priv", title: "Private LAN", subtitle: "RFC 1918", items: ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"], tone: "accent" },
              { id: "nat", title: "Edge NAT Router", subtitle: "Boundary", items: ["In: 192.168.1.10", "Out: 203.0.113.5"], tone: "warn" },
              { id: "pub", title: "Public Internet", subtitle: "BGP Routable", items: ["8.8.8.8 (Google)", "Drops RFC 1918"], tone: "success" }
            ],
            links: [
              { from: "priv", to: "nat", label: "Private Src" },
              { from: "nat", to: "pub", label: "Public Src" }
            ]
          },
          components: [
            { label: "RFC 1918 Private", desc: "Free to use inside any LAN/cloud VPC without registering with IANA." },
            { label: "Edge NAT", desc: "Rewrites private source IP into ISP-assigned public IP." },
            { label: "Public Internet", desc: "Routes globally unique public prefixes only." }
          ],
          walkthroughSteps: [
            "Step 1: Office PC is assigned private IP 192.168.1.10 via local DHCP.",
            "Step 2: Packet hits edge router, which translates SrcIP 192.168.1.10 → Public 203.0.113.5.",
            "Step 3: Internet routers deliver packet to 8.8.8.8 and return replies to 203.0.113.5."
          ]
        },
        examples: [
          {
            title: "Checking Public vs. Private in Python `ipaddress`",
            description: "Programmatically testing RFC 1918 ranges.",
            language: "python",
            code: `import ipaddress
for ip in ["10.42.0.5", "172.32.1.10", "172.20.5.1", "192.168.0.100"]:
    obj = ipaddress.IPv4Address(ip)
    print(f"{ip:15} -> private={obj.is_private}, global={obj.is_global}")`,
            output: `10.42.0.5       -> private=True, global=False
172.32.1.10     -> private=False, global=True
172.20.5.1      -> private=True, global=False
192.168.0.100   -> private=True, global=False`
          }
        ],
        complexity: {
          notes: "RFC 1918 saved IPv4 for decades, though overlapping `192.168.1.0/24` ranges collide when merging corporate VPNs."
        },
        prosCons: {
          advantages: [
            "Free unlimited internal address space without paying RIRs",
            "Provides implicit perimeter isolation (external hosts cannot directly initiate connections to un-forwarded private IPs)"
          ],
          disadvantages: [
            "Requires NAT/PAT for Internet access, breaking end-to-end IP reachability",
            "Overlapping private subnets (`10.0.0.0/8`) complicate site-to-site VPN peering"
          ],
          useCases: [
            "Home Wi-Fi (`192.168.x.x`), AWS/GCP VPCs (`10.x` / `172.16.x`), Docker bridge networks"
          ]
        },
        examPoints: [
          "Memorize the 3 RFC 1918 Private Ranges: **`10.0.0.0/8`**, **`172.16.0.0/12` (`172.16`–`172.31`)**, and **`192.168.0.0/16`**.",
          "`172.16.0.0/12` spans **16 Class-B blocks** (`172.16` to `172.31`)—`172.32.0.1` is **Public**!",
          "Private IPs are **not routable** on the public Internet and require **NAT** to reach public servers."
        ],
        relatedConceptIds: ["cn-ip-addressing", "cn-nat", "cn-static-vs-dynamic-ip"],
        quickRevision: [
          {
            id: "qr-cn-pubpriv-1",
            type: "Output-Based",
            question: "Which of these is a PUBLIC IPv4 address: `10.254.1.1`, `172.31.255.1`, `172.32.0.1`, or `192.168.100.5`?",
            answer: "**`172.32.0.1`**.",
            explanation: "The RFC 1918 `172.16.0.0/12` private range stops at `172.31.255.255`; `172.32.0.1` is globally routable public space."
          },
          {
            id: "qr-cn-pubpriv-2",
            type: "Conceptual",
            question: "How can two separate companies both assign `10.0.1.5` to their internal servers without breaking the Internet?",
            answer: "Because `10.0.0.0/8` is a **private non-routable** range kept behind each company's **NAT** gateway.",
            explanation: "Public Internet routers never see `10.0.1.5`; they only see each company's unique public NAT IP."
          }
        ]
      },
      {
        id: "cn-static-vs-dynamic-ip",
        title: "Static vs. Dynamic IP Assignment",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "IP Allocation",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Static IP** is manually or permanently bound to a device/interface so its address never changes across reboots, whereas a **Dynamic IP** is leased temporarily from a pool via **DHCP** (or IPv6 SLAAC) for a finite **lease time**.",
        whyItExists:
          "Servers, routers, and DNS endpoints require predictable unchanging addresses, while thousands of transient laptops and phones require automated zero-touch configuration and IP recycling.",
        howItWorks:
          "1. **Static Configuration**: Admin hardcodes `(IP, Mask, Gateway, DNS)` in host config (or sets a **DHCP Reservation** mapping `MAC -> Fixed IP`).\n2. **Dynamic DHCP Lease**: Client requests an IP via DHCP (`DORA`), receives a temporary lease (e.g., `24 hours`), and renews at **T1 (`50%` lease)** (`12 hours`).\n3. **IP Recycling**: When a cafe visitor leaves, the expired dynamic IP returns to the pool for the next customer.",
        keyDetails: [
          "**Static Use**: DNS servers, web/DB servers, printers, router interfaces, firewall NAT rules.",
          "**Dynamic Use**: Employee laptops, smartphones, guest Wi-Fi, residential ISP modems.",
          "**DHCP Reservation**: Gives the predictability of a static IP with the centralized manageability of DHCP!"
        ],
        workedExample: {
          title: "Office Subnet Allocation (`192.168.50.0/24`)",
          scenario:
            "An office assigns `192.168.50.1` (Router) and `192.168.50.10–.20` (Printers/NAS) as **Static**, and puts `192.168.50.100–.250` in a **Dynamic DHCP Pool** with an 8-hour lease.",
          expectedOutcome:
            "Staff phones seamlessly grab `.100+` and recycle them when leaving, while the NAS stays reachable forever at `.15` without IP conflicts."
        },
        visual: {
          title: "Static vs. Dynamic Address Pool Partitioning",
          caption: "Splitting 192.168.50.0/24 cleanly prevents static/dynamic IP collisions.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: ".1", value: "Gateway (Static)", highlight: "warn" },
              { index: ".10–.20", value: "Servers/Printers (Static)", highlight: "accent" },
              { index: ".21–.99", value: "Reserved Buffer", highlight: "dim" },
              { index: ".100–.250", value: "DHCP Dynamic Pool", highlight: "success" }
            ],
            pointers: [
              { label: "Never Changes", cellIndex: 1, color: "accent" },
              { label: "8h Lease", cellIndex: 3, color: "success" }
            ]
          },
          components: [
            { label: "Static Block (.1–.20)", desc: "Excluded from DHCP pool so dynamic clients never steal server IPs." },
            { label: "DHCP Pool (.100–.250)", desc: "Automatically leased and reclaimed on lease expiry." }
          ],
          walkthroughSteps: [
            "Step 1: Admin statically sets Gateway (.1) and File Server (.15) outside the DHCP range.",
            "Step 2: DHCP server is configured with pool .100–.250 and 8-hour lease.",
            "Step 3: Laptop joins Wi-Fi, receives .104 dynamically, and renews at hour 4 (50% T1)."
          ]
        },
        comparisonTable: {
          title: "Static IP vs. Dynamic IP",
          headers: ["Property", "Static IP", "Dynamic IP (DHCP)"],
          rows: [
            ["Assignment", "Manual or MAC reservation", "Automatic lease from pool"],
            ["Persistence", "Permanent across reboots", "Temporary (can change after lease expiry)"],
            ["Admin Effort", "High at scale (error-prone)", "Zero-touch automated"],
            ["IP Utilization", "Wastes IPs when devices offline", "High (recycles idle leases)"],
            ["Best For", "Servers, routers, VPN endpoints", "End-user clients, Wi-Fi, ISPs"]
          ]
        },
        examples: [
          {
            title: "Static vs. DHCP Linux Interface Config (`netplan`)",
            description: "YAML showing static server config vs. DHCP client config.",
            language: "text",
            code: `# Server (Static)
eth0: { dhcp4: false, addresses: [192.168.50.15/24], routes: [{to: default, via: 192.168.50.1}] }
# Laptop (Dynamic)
wlan0: { dhcp4: true }`,
            output: `Server keeps 192.168.50.15 permanently; laptop leases dynamically.`
          }
        ],
        complexity: {
          notes: "Static config requires $O(N)$ manual tracking; DHCP automates $N$ hosts in $O(1)$ admin effort."
        },
        prosCons: {
          advantages: [
            "Static: Reliable DNS/firewall anchoring and uninterrupted remote access",
            "Dynamic: Eliminates duplicate IP typos and maximizes scarce IP pool reuse"
          ],
          disadvantages: [
            "Static: Prone to manual IP conflicts and wastes unused addresses",
            "Dynamic: Unsuitable for hosting public services without Dynamic DNS (DDNS)"
          ],
          useCases: [
            "Static for web servers/gateways; Dynamic for campus Wi-Fi and residential broadband"
          ]
        },
        examPoints: [
          "Always **exclude** statically assigned IPs from the **DHCP address pool** to avoid duplicate-IP conflicts.",
          "A **DHCP Reservation** binds a device's **MAC address** to a fixed IP centrally—combining DHCP automation with static predictability.",
          "DHCP clients attempt renewal at **50% (T1)** of the lease duration."
        ],
        relatedConceptIds: ["cn-dhcp", "cn-public-vs-private-ip", "cn-dns"],
        quickRevision: [
          {
            id: "qr-cn-statdyn-1",
            type: "Scenario",
            question: "Why should a company printer use a Static IP or DHCP Reservation instead of a standard Dynamic IP?",
            answer: "Because if the printer's IP changes after a power outage, user PCs configured to print to its old IP will fail.",
            explanation: "Shared network resources require stable, predictable addresses."
          },
          {
            id: "qr-cn-statdyn-2",
            type: "Technical",
            question: "What causes an 'IP Address Conflict' on a LAN when mixing Static and Dynamic IPs?",
            answer: "A DHCP server leasing an IP to a new host that was already manually configured as Static on another host.",
            explanation: "Admins must exclude static ranges from the DHCP scope."
          }
        ]
      },
      {
        id: "cn-subnetting",
        title: "IPv4 Subnetting (Fixed-Length Mask Calculation)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Subnetting & CIDR",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Subnetting** borrows $s$ high-order bits from the **Host ID** portion of an IPv4 network to create $2^s$ smaller logical **subnetworks**, isolating broadcast domains and matching network size to actual host requirements.",
        whyItExists:
          "Giving a 50-PC department an entire `/24` or `/16` wastes addresses and forces thousands of hosts to share one noisy ARP/DHCP broadcast domain.",
        howItWorks:
          "1. **Borrowing Bits ($s$)**: Borrowing $s$ host bits yields **$2^s$ subnets** and leaves $h$ remaining host bits, providing **$2^h - 2$ usable hosts** per subnet.\n2. **Block Size Shortcut**: Look at the **interesting octet** (the octet where the mask is neither `255` nor `0`). **Block Size** $= 256 - \\text{MaskOctet}$ (also equals $2^{\text{remaining host bits in that octet}}$).\n3. **5 Values Per Subnet**:\n   - **Network ID**: Multiple of Block Size.\n   - **First Usable**: `Network + 1`.\n   - **Last Usable**: `Broadcast - 1`.\n   - **Broadcast**: `Next Network - 1`.",
        keyDetails: [
          "**Subnet Mask Math**: `/26` = `11111111.11111111.11111111.11000000` = `255.255.255.192` → Block Size $= 256 - 192 = 64$.",
          "**Subnets vs. Hosts**: `/26` splits a `/24` into $2^2 = 4$ subnets (`0, 64, 128, 192`), each with $2^6 - 2 = 62$ usable hosts.",
          "**Point-to-Point `/30`**: Mask `255.255.255.252` leaves 2 host bits → $2^2 - 2 = 2$ usable IPs (ideal for router-to-router serial/Ethernet links)."
        ],
        workedExample: {
          title: "Subnets & Host Range of `192.168.10.145/26`",
          scenario:
            "Determine the **Subnet Mask**, **Network ID**, **First/Last Usable IP**, and **Broadcast Address** for host `192.168.10.145/26`.",
          expectedOutcome:
            "Mask = `255.255.255.192`; Block Size $= 256 - 192 = 64$. Multiples of 64: `0, 64, 128, 192`. Since `145` lies in `[128, 191]`: **Network = `192.168.10.128`**, **First = `.129`**, **Last = `.190`**, **Broadcast = `.191`** (`62` usable hosts)."
        },
        visual: {
          title: "Splitting `192.168.10.0/24` into 4 × `/26` Subnets (Block Size = 64)",
          caption: "Borrowing 2 host bits creates 4 equal blocks of 64 addresses; .145 falls inside Subnet #2 (.128–.191).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Subnet 0", value: ".0 – .63 (Net .0)", highlight: "dim" },
              { index: "Subnet 1", value: ".64 – .127 (Net .64)", highlight: "dim" },
              { index: "Subnet 2", value: ".128 – .191 (Host .145)", highlight: "accent" },
              { index: "Subnet 3", value: ".192 – .255 (Net .192)", highlight: "dim" }
            ],
            pointers: [
              { label: "192.168.10.145", cellIndex: 2, color: "success" }
            ],
            bracket: { from: 0, to: 3, label: "4 Subnets × 64 Total (62 Usable) = 256 IPs" }
          },
          components: [
            { label: "Block Size (64)", desc: "256 - 192 = 64; subnet boundaries are 0, 64, 128, 192." },
            { label: "Subnet 2 Bounds", desc: ".128 = Network ID, .129–.190 = Usable Hosts, .191 = Broadcast." }
          ],
          walkthroughSteps: [
            "Step 1: /26 borrows 2 bits from the 4th octet: binary mask 11000000 = 192 (255.255.255.192).",
            "Step 2: Block size = 256 - 192 = 64, yielding subnets .0, .64, .128, .192.",
            "Step 3: 145 sits between 128 and 191 → Network .128, Broadcast .191, Usable .129–.190."
          ]
        },
        comparisonTable: {
          title: "Essential IPv4 Subnet Mask Cheat Sheet (/24 to /32)",
          headers: ["CIDR", "4th Octet Mask", "Block Size", "Subnets in /24", "Usable Hosts"],
          rows: [
            ["/24", "255.255.255.0", "256", "1", "254"],
            ["/25", "255.255.255.128", "128", "2", "126"],
            ["/26", "255.255.255.192", "64", "4", "62"],
            ["/27", "255.255.255.224", "32", "8", "30"],
            ["/28", "255.255.255.240", "16", "16", "14"],
            ["/29", "255.255.255.248", "8", "32", "6"],
            ["/30", "255.255.255.252", "4", "64", "2"]
          ]
        },
        examples: [
          {
            title: "Subnet Verification in Python",
            description: "Checking subnet parameters for `192.168.10.145/26`.",
            language: "python",
            code: `import ipaddress
iface = ipaddress.IPv4Interface("192.168.10.145/26")
net = iface.network
hosts = list(net.hosts())
print(f"Mask={net.netmask}, Net={net.network_address}, First={hosts[0]}, Last={hosts[-1]}, Bcast={net.broadcast_address}")`,
            output: `Mask=255.255.255.192, Net=192.168.10.128, First=192.168.10.129, Last=192.168.10.190, Bcast=192.168.10.191`
          }
        ],
        complexity: {
          notes: "Bitwise `IP & Mask` determines whether two hosts sit on the same LAN in $O(1)$ CPU instructions."
        },
        prosCons: {
          advantages: [
            "Shrinks broadcast domains and isolates departments cleanly via router ACLs",
            "Reduces wasted IP space compared to unsubnetted classful blocks"
          ],
          disadvantages: [
            "Fixed-length subnetting (FLSM) still wastes IPs if departments vary drastically in size (e.g., 50 hosts vs. 2-host WAN link)"
          ],
          useCases: [
            "Enterprise VLAN segmentation, campus department subnets, `/30` WAN point-to-point links"
          ]
        },
        examPoints: [
          "**Never** assign the **Network ID** or **Broadcast Address** to a host interface!",
          "To check if two IPs (`A` and `B`) are on the **same subnet**, compute `A & Mask == B & Mask`.",
          "A `/31` (`255.255.255.254`) has $2^1 - 2 = 0$ hosts normally, EXCEPT RFC 3021 allows `/31` on **point-to-point router links** using both IPs."
        ],
        relatedConceptIds: ["cn-cidr", "cn-vlsm", "cn-ip-addressing", "cn-arp"],
        quickRevision: [
          {
            id: "qr-cn-sub-1",
            type: "Output-Based",
            question: "What are the Network Address and Broadcast Address of `10.20.55.70/27`?",
            answer: "Network = **`10.20.55.64`**, Broadcast = **`10.20.55.95`**.",
            explanation: "`/27` has mask `.224`, block size $256 - 224 = 32$. Multiples of 32: `0, 32, 64, 96`. `70` lies in `[64, 95]`."
          },
          {
            id: "qr-cn-sub-2",
            type: "Scenario",
            question: "You need at least **5 subnets** of at least **25 usable hosts** each from `192.168.1.0/24`. Which mask should you choose?",
            answer: "**`/27` (`255.255.255.224`)**.",
            explanation: "Borrowing 3 bits gives $2^3 = 8$ subnets ($\ge 5$) and leaves 5 host bits giving $2^5 - 2 = 30$ usable hosts ($\ge 25$)."
          }
        ]
      },
      {
        id: "cn-cidr",
        title: "CIDR (Classless Inter-Domain Routing) & Supernetting",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Subnetting & CIDR",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**CIDR (RFC 4632)** eliminates rigid Class A/B/C boundaries by pairing every IP prefix with an explicit **`/prefix-length`** (`192.168.0.0/22`), supporting both arbitrary **classless subnetting** and **Route Aggregation (Supernetting)**.",
        whyItExists:
          "Before CIDR, mid-sized companies needing 1,000 IPs took a whole `/16` Class B (wasting 64,500 IPs) or 4 separate `/24`s (bloating global BGP routing tables 4×).",
        howItWorks:
          "1. **Slash Notation (`/n`)**: First $n$ bits are the network prefix; remaining $32 - n$ bits are host bits.\n2. **Route Aggregation (Supernetting)**: Contiguous aligned networks can be collapsed into one shorter-prefix summary route (e.g., four `/24`s combined into one `/22`).\n3. **Alignment Rule for Aggregation**: To merge $2^k$ contiguous blocks of size $S$, the starting address must be divisible by $(2^k \\times S)$—so all blocks share the exact same first $(n - k)$ binary bits!",
        keyDetails: [
          "**Prefix Growth**: Moving `/24 → /23` doubles capacity (`512 IPs`); `/24 → /22` quadruples (`1,024 IPs`).",
          "**Longest-Prefix Match Dependency**: CIDR requires routers to compare all matching routes and choose the **most specific** (longest `/n`) prefix.",
          "**BGP Efficiency**: Supernetting slashed Internet backbone table growth by collapsing regional ISP `/24` blocks into `/16`–`/20` announcements."
        ],
        workedExample: {
          title: "Aggregating 4 Contiguous `/24` Blocks into One CIDR Supernet",
          scenario:
            "An ISP owns `198.51.100.0/24`, `198.51.101.0/24`, `198.51.102.0/24`, and `198.51.103.0/24`. Summarize them into a single CIDR route.",
          expectedOutcome:
            "Convert 3rd octets to binary: `100=01100100`, `101=01100101`, `102=01100110`, `103=01100111`. First 6 bits (`011001`) are identical across all 4 (`8 + 8 + 6 = 22` bits) → **`198.51.100.0/22`**!"
        },
        visual: {
          title: "CIDR Supernetting: Collapsing 4 × `/24` into `198.51.100.0/22`",
          caption: "Bits 0–21 match across .100–.103 while bits 22–23 span 00, 01, 10, 11.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: ".100/24", value: "011001 | 00", highlight: "accent" },
              { index: ".101/24", value: "011001 | 01", highlight: "accent" },
              { index: ".102/24", value: "011001 | 10", highlight: "accent" },
              { index: ".103/24", value: "011001 | 11", highlight: "accent" }
            ],
            pointers: [
              { label: "Start (÷4)", cellIndex: 0, color: "success" },
              { label: "Summary /22", cellIndex: 3, color: "warn" }
            ],
            bracket: { from: 0, to: 3, label: "Single Aggregate Route: 198.51.100.0/22 (1,024 IPs)" }
          },
          components: [
            { label: "Shared 22 Bits", desc: "198.51 + top 6 bits (011001) never change across .100–.103." },
            { label: "Aligned Start (.100)", desc: "100 is divisible by 4 (100 = 25 × 4), making clean /22 aggregation valid." }
          ],
          walkthroughSteps: [
            "Step 1: Write the 3rd octets (100, 101, 102, 103) in 8-bit binary.",
            "Step 2: Find the longest common prefix: 198 (8b) + 51 (8b) + 011001 (6b) = 22 bits.",
            "Step 3: Advertise single summary 198.51.100.0/22 instead of 4 separate BGP routes."
          ]
        },
        examples: [
          {
            title: "CIDR Route Summarization in Python",
            description: "Collapsing `/24` networks automatically using `collapse_addresses`.",
            language: "python",
            code: `import ipaddress
nets = [ipaddress.IPv4Network(f"198.51.{x}.0/24") for x in (100, 101, 102, 103)]
print(list(ipaddress.collapse_addresses(nets)))`,
            output: `[IPv4Network('198.51.100.0/22')]`
          }
        ],
        complexity: {
          notes: "Aggregating $2^k$ prefixes shrinks routing table size by $2^k\\times$, speeding up BGP convergence and reducing router TCAM cost."
        },
        prosCons: {
          advantages: [
            "Dramatically slows IPv4 exhaustion by granting exact power-of-two blocks (`/22`, `/21`)",
            "Supernetting shrinks global BGP routing tables via hierarchical aggregation"
          ],
          disadvantages: [
            "Non-aligned or discontinuous blocks (e.g., `.101` and `.102` alone) cannot collapse into one clean CIDR block"
          ],
          useCases: [
            "Internet BGP prefix announcements, AWS VPC CIDR blocks (`10.0.0.0/16`), ISP customer allocations"
          ]
        },
        examPoints: [
          "To aggregate $N = 2^k$ identical `/m` blocks into `/(m-k)`, the starting block **MUST be aligned** (divisible by $2^k$)! E.g., `192.168.1.0/24` + `192.168.2.0/24` **cannot** merge into `/23` (`1` is odd!).",
          "CIDR uses **Longest-Prefix Match**, so a `/25` route overrides an overlapping `/22` summary route.",
          "Total addresses in a `/n` block = **$2^{32-n}$** (usable hosts = $2^{32-n} - 2$)."
        ],
        relatedConceptIds: ["cn-subnetting", "cn-vlsm", "cn-bgp"],
        quickRevision: [
          {
            id: "qr-cn-cidr-1",
            type: "Output-Based",
            question: "Can `192.168.2.0/24` and `192.168.3.0/24` be aggregated into a single `/23` CIDR block? What about `.1.0/24` and `.2.0/24`?",
            answer: "`.2` and `.3` **YES** (`192.168.2.0/23`); `.1` and `.2` **NO** (not power-of-2 aligned).",
            explanation: "`2` (`00000010`) and `3` (`00000011`) share the first 7 bits (`0000001`), whereas `1` (`00000001`) and `2` (`00000010`) differ in bit 6 and cannot form a single `/23`."
          },
          {
            id: "qr-cn-cidr-2",
            type: "Technical",
            question: "How many total IP addresses (and usable hosts) exist in a `/22` CIDR block?",
            answer: "**1,024 total IPs** and **1,022 usable host IPs**.",
            explanation: "$2^{32-22} = 2^{10} = 1,024$; subtract 2 for Network ID and Broadcast."
          }
        ]
      },
      {
        id: "cn-vlsm",
        title: "VLSM (Variable-Length Subnet Masking)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Subnetting & CIDR",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**VLSM (Variable-Length Subnet Masking)** subdivides an IP address block into **differently sized subnets** matched closely to each segment's host count, eliminating the address waste of fixed-length subnetting.",
        whyItExists:
          "If you allocate `/26` (62 hosts) to a 2-router WAN link just because your largest LAN needs 50 hosts, you throw away 60 IPs on every WAN link.",
        howItWorks:
          "1. **Largest-First Allocation Rule**: Always sort all required subnets in **descending order of host count** (`Largest -> Smallest`) before carving.\n2. **Find Tightest Mask**: For each need $H$, find smallest $h$ where $2^h - 2 \\ge H$; assign prefix `/(32 - h)`.\n3. **Sequential Aligned Placement**: Because largest blocks are placed first on wide boundaries, subsequent smaller subnets fit cleanly into remaining space with **zero overlap**.",
        keyDetails: [
          "**Golden Rule of VLSM**: **ALWAYS allocate Largest Subnet First!** Allocating a `/30` first at `.0` fragments `.4` and causes alignment pain or overlap later.",
          "**Zero Overlap**: Every assigned subnet must have disjoint `[Network, Broadcast]` intervals.",
          "**Routing Requirement**: Requires classless routing protocols (`OSPF`, `EIGRP`, `RIPv2`, `BGP`) that advertise subnet masks in updates."
        ],
        workedExample: {
          title: "Carving `192.168.1.0/24` for 100 Hosts, 25 Hosts, and a 2-Host WAN Link",
          scenario:
            "Allocate subnets from `192.168.1.0/24` for: Dept A (`100 hosts`), Dept B (`25 hosts`), and Router-to-Router WAN (`2 hosts`).",
          expectedOutcome:
            "1) **Dept A (100)** → `/25` (`126 usable`): `192.168.1.0/25` (`.0–.127`).\n2) **Dept B (25)** → `/27` (`30 usable`): `192.168.1.128/27` (`.128–.159`).\n3) **WAN (2)** → `/30` (`2 usable`): `192.168.1.160/30` (`.160–.163`). Remaining `.164–.255` stays free!"
        },
        visual: {
          title: "VLSM Largest-First Carving of `192.168.1.0/24`",
          caption: "Carving /25 (128 IPs), then /27 (32 IPs), then /30 (4 IPs) leaves 92 IPs unallocated for growth.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: ".0 – .127", value: "Dept A: /25 (126 hosts)", highlight: "accent" },
              { index: ".128 – .159", value: "Dept B: /27 (30 hosts)", highlight: "success" },
              { index: ".160 – .163", value: "WAN: /30 (2 hosts)", highlight: "warn" },
              { index: ".164 – .255", value: "92 IPs Free", highlight: "dim" }
            ],
            pointers: [
              { label: "Largest 1st", cellIndex: 0, color: "accent" },
              { label: "Smallest Last", cellIndex: 2, color: "warn" }
            ]
          },
          components: [
            { label: "Dept A (.0/25)", desc: "Satisfies 100 hosts (needs 2^7 - 2 = 126); consumes .0 through .127." },
            { label: "Dept B (.128/27)", desc: "Next free boundary .128 aligns cleanly on /27 (32-block: .128–.159)." },
            { label: "WAN (.160/30)", desc: "Next free boundary .160 aligns cleanly on /30 (4-block: .160–.163)." }
          ],
          walkthroughSteps: [
            "Step 1: Sort demands descending: 100 → 25 → 2 hosts.",
            "Step 2: Allocate Dept A (/25) at .0–.127; next available address is .128.",
            "Step 3: Allocate Dept B (/27) at .128–.159; then WAN (/30) at .160–.163, saving 92 IPs!"
          ]
        },
        examples: [
          {
            title: "VLSM Allocation Verification",
            description: "Confirming disjointness and capacities in Python.",
            language: "python",
            code: `import ipaddress
allocs = ["192.168.1.0/25", "192.168.1.128/27", "192.168.1.160/30"]
for a in allocs:
    n = ipaddress.IPv4Network(a)
    print(f"{str(n):18} Range: {n.network_address} - {n.broadcast_address} | Usable={n.num_addresses-2}")`,
            output: `192.168.1.0/25     Range: 192.168.1.0 - 192.168.1.127 | Usable=126
192.168.1.128/27   Range: 192.168.1.128 - 192.168.1.159 | Usable=30
192.168.1.160/30   Range: 192.168.1.160 - 192.168.1.163 | Usable=2`
          }
        ],
        complexity: {
          notes: "Greedy largest-first bin packing aligns every power-of-two subnet on its natural boundary with zero internal gaps."
        },
        prosCons: {
          advantages: [
            "Maximizes IPv4 utilization by sizing every subnet tightly to actual demand",
            "Leaves contiguous unallocated space free for future growth"
          ],
          disadvantages: [
            "Incompatible with legacy classful routing protocols (`RIPv1`)"
          ],
          useCases: [
            "All real-world enterprise networks, ISP subscriber pools, cloud VPC subnet layouts"
          ]
        },
        examPoints: [
          "In any VLSM exam question, **ALWAYS sort subnet host requirements from LARGEST to SMALLEST** first!",
          "Never forget to add `+2` (Network + Broadcast) before selecting the power of 2 (e.g., `62 hosts` fits in `/26` = 64 IPs, but **`63 hosts`** forces `/25` = 128 IPs!).",
          "Check that each subnet's Network ID is an exact **multiple of its block size** (`160 % 4 == 0`, `128 % 32 == 0`)."
        ],
        relatedConceptIds: ["cn-subnetting", "cn-cidr", "cn-ospf"],
        quickRevision: [
          {
            id: "qr-cn-vlsm-1",
            type: "Scenario",
            question: "You need a VLSM subnet for exactly **63 usable employee laptops**. Can you use `/26`?",
            answer: "**No** — you must use **`/25`** (126 usable hosts).",
            explanation: "`/26` provides $2^6 - 2 = 62$ usable host IPs (Network and Broadcast consume 2), which is 1 short of 63."
          },
          {
            id: "qr-cn-vlsm-2",
            type: "Technical",
            question: "Why must VLSM allocations proceed from largest subnet to smallest subnet?",
            answer: "Because larger blocks require stricter binary alignment (e.g., `/25` must start at `.0` or `.128`), so placing small blocks first blocks aligned slots.",
            explanation: "Largest-first guarantees every subsequent smaller block starts on an automatically valid multiple of its size."
          }
        ]
      },
      {
        id: "cn-arp",
        title: "ARP (Address Resolution Protocol)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "L2–L3 Resolution",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**ARP (RFC 826)** dynamically maps a known **32-bit IPv4 address** on the local LAN to its unknown **48-bit Ethernet MAC address** using a **Layer-2 Broadcast Request** and a **Layer-2 Unicast Reply**.",
        whyItExists:
          "Applications and IP headers know the target's IP address, but Ethernet switches and NICs can only deliver frames using 48-bit MAC addresses.",
        howItWorks:
          "1. **Check Local ARP Cache**: Host A looks up target IP (or Default Gateway IP if destination is on a remote subnet!). If cached, use it immediately.\n2. **ARP Request (Broadcast)**: If missing, Host A broadcasts an Ethernet frame (`DstMAC = FF:FF:FF:FF:FF:FF`, `EtherType = 0x0806`): *\"Who has IP X? Tell IP A / MAC A\"*.\n3. **ARP Reply (Unicast)**: Only the host owning IP X responds directly to `MAC A` with *\"IP X is at MAC X\"*.\n4. **Cache Update**: Host A stores `(IP X -> MAC X)` in its ARP table (typically expires in `60s–20m`); neighboring hosts may also cache `(IP A -> MAC A)`.",
        keyDetails: [
          "**Request = Broadcast, Reply = Unicast**: Classic exam distinction!",
          "**Remote Destination Rule**: If Host A (`10.0.0.5/24`) sends to `8.8.8.8`, it ARPs for its **Default Gateway (`10.0.0.1`)**, NEVER for `8.8.8.8` directly (ARP broadcasts never cross routers!).",
          "**Security Risk (`ARP Spoofing`)**: ARP is stateless and unauthenticated; a rogue host can send fake **Gratuitous ARP** replies to perform a Man-in-the-Middle attack (defended by Dynamic ARP Inspection)."
        ],
        workedExample: {
          title: "Host A (`192.168.1.5`) Resolving Gateway `192.168.1.1`",
          scenario:
            "`Host A` (`192.168.1.5`, `MAC AA:11`) wants to ping `8.8.8.8` via its default gateway `R1` (`192.168.1.1`, `MAC RR:99`), and its ARP cache is empty.",
          expectedOutcome:
            "`Host A` broadcasts `ARP Request: Who has 192.168.1.1? Tell 192.168.1.5` (`DstMAC = FF:FF:FF:FF:FF:FF`). `R1` sends unicast `ARP Reply: 192.168.1.1 is at RR:99` (`DstMAC = AA:11`)."
        },
        visual: {
          title: "ARP Broadcast Request & Unicast Reply Sequence",
          caption: "Host A resolves gateway 192.168.1.1 before sending packets toward 8.8.8.8.",
          spec: {
            kind: "sequence",
            actors: ["Host A (192.168.1.5)", "Host B (.1.9)", "Gateway R1 (.1.1)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "ARP Req (Bcast FF:..:FF): Who has .1.1?", note: "Ignored by Host B", tone: "warn" },
              { step: 2, from: 0, to: 2, label: "ARP Req (Bcast): Who has .1.1?", note: "Matches R1 IP!", tone: "accent" },
              { step: 3, from: 2, to: 0, label: "ARP Reply (Unicast AA:11): .1.1 is RR:99", note: "Cached in ARP table", tone: "success" },
              { step: 4, from: 0, to: 2, label: "ICMP Echo -> 8.8.8.8 (DstMAC=RR:99)", tone: "accent" }
            ]
          },
          components: [
            { label: "Broadcast Request", desc: "Flooded to every L2 port on the LAN (`FF:FF:FF:FF:FF:FF`)." },
            { label: "Unicast Reply", desc: "Sent directly back to Host A's MAC (`AA:11`) using the source MAC from the request." }
          ],
          walkthroughSteps: [
            "Step 1: Host A checks 8.8.8.8 is outside 192.168.1.0/24, so it must resolve Gateway 192.168.1.1.",
            "Step 2: Host A broadcasts an ARP Request; Host B drops it, while R1 matches 192.168.1.1.",
            "Step 3: R1 replies unicast with RR:99; Host A caches (.1.1 -> RR:99) and transmits its IP packet."
          ]
        },
        examples: [
          {
            title: "Inspecting the Local ARP Table",
            description: "Viewing cached IP-to-MAC mappings on Linux/macOS/Windows.",
            language: "bash",
            code: `$ arp -n`,
            output: `Address          HWtype  HWaddress           Iface
192.168.1.1      ether   rr:rr:rr:00:99:99   eth0
192.168.1.9      ether   bb:bb:bb:00:22:22   eth0`
          }
        ],
        complexity: {
          notes: "ARP cache lookup is $O(1)$; an ARP broadcast hits all $N$ hosts in the VLAN (`O(N)` frame copies)."
        },
        prosCons: {
          advantages: [
            "Zero manual IP-to-MAC mapping needed; handles replaced NICs transparently"
          ],
          disadvantages: [
            "Broadcast traffic scales poorly on huge flat VLANs",
            "Lack of cryptographic authentication allows ARP cache poisoning (MITM)"
          ],
          useCases: [
            "Every IPv4 Ethernet/Wi-Fi LAN (`arp -a`), Proxy ARP, Gratuitous ARP duplicate-IP checks"
          ]
        },
        examPoints: [
          "ARP Request = **Broadcast (`FF:FF:FF:FF:FF:FF`)**; ARP Reply = **Unicast**.",
          "ARP resolves **IP → MAC**; it operates across **L2/L3 boundary** (`EtherType 0x0806`) without an IP header.",
          "When sending to a **remote subnet**, a host ARPs for its **Default Gateway's IP**, NOT the remote destination IP!"
        ],
        relatedConceptIds: ["cn-rarp", "cn-mac-address", "cn-ipv6", "cn-switching"],
        quickRevision: [
          {
            id: "qr-cn-arp-1",
            type: "Scenario",
            question: "PC1 (`10.0.1.5/24`) sends a packet to server `172.16.50.8` via gateway `10.0.1.1`. Which IP address does PC1 put in its ARP Request?",
            answer: "**`10.0.1.1`** (the Default Gateway).",
            explanation: "ARP only works on the local Layer-2 LAN; PC1 needs the gateway's MAC address so the router can forward the packet onward."
          },
          {
            id: "qr-cn-arp-2",
            type: "Technical",
            question: "Are ARP Request and ARP Reply packets sent via Broadcast or Unicast?",
            answer: "Request is **Broadcast**; Reply is **Unicast**.",
            explanation: "The requester doesn't yet know the target's MAC (hence broadcast), whereas the responder already received the requester's MAC inside the request (hence unicast)."
          }
        ]
      },
      {
        id: "cn-rarp",
        title: "RARP (Reverse ARP) & Evolution to BOOTP / DHCP",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "L2–L3 Resolution",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**RARP (Reverse Address Resolution Protocol, RFC 903)** is a legacy Layer-2 protocol that allows a diskless workstation knowing only its own **48-bit MAC address** to broadcast and learn its assigned **32-bit IPv4 address** from a local RARP server.",
        whyItExists:
          "Early diskless workstations had no hard drive to store a static IP file; on boot, they only knew the burned-in MAC address on their NIC ROM.",
        howItWorks:
          "1. **RARP Request (Broadcast)**: Booting host broadcasts (`EtherType = 0x8035`, `DstMAC = FF:FF:FF:FF:FF:FF`) *\"My MAC is AA:11 — what is my IP?\"*.\n2. **RARP Server Lookup**: A RARP server on the **same broadcast domain** checks a static `MAC -> IP` table.\n3. **RARP Reply (Unicast)**: Server responds with the client's IPv4 address.\n4. **Why RARP Was Replaced**: RARP operates purely at Layer 2 (cannot cross routers via relay), delivers **only an IP** (no subnet mask, gateway, or DNS), and requires static per-MAC server entries—leading to **BOOTP** and modern **DHCP**.",
        keyDetails: [
          "**Direction**: ARP = `IP → MAC`; RARP = `MAC → IP`.",
          "**EtherType**: `0x8035` (vs. `0x0806` for ARP).",
          "**Obsolete Status**: Completely superseded by **DHCP** (which runs over UDP/IP, crosses routers via Relay Agents, and supplies mask + gateway + DNS!)."
        ],
        workedExample: {
          title: "Diskless Terminal Booting via RARP vs. DHCP",
          scenario:
            "A diskless lab terminal (`MAC 00:AA:11:22:33:44`) powers on without local configuration.",
          expectedOutcome:
            "Under legacy **RARP**, it broadcasts `0x8035` and receives *only* `192.168.1.50` (must sit on same LAN as RARP server). Under **DHCP**, it receives `192.168.1.50/24`, Gateway `192.168.1.1`, and DNS `8.8.8.8`, even across a router."
        },
        visual: {
          title: "RARP Reverse Resolution & Why DHCP Replaced It",
          caption: "RARP maps MAC → IP only on one LAN; modern DHCP operates over UDP/IP and returns full config.",
          spec: {
            kind: "sequence",
            actors: ["Diskless Client (MAC AA:11)", "Local RARP Server"],
            messages: [
              { step: 1, from: 0, to: 1, label: "RARP Req (Bcast 0x8035): MAC AA:11 -> IP?", tone: "warn" },
              { step: 2, from: 1, to: 0, label: "RARP Reply (Unicast): IP = 192.168.1.50", note: "No Mask / No Gateway / No DNS!", tone: "success" }
            ]
          },
          components: [
            { label: "RARP Request (0x8035)", desc: "Broadcast L2 frame; routers block it, forcing one RARP server per subnet." },
            { label: "Limited Reply", desc: "Supplies only a 32-bit IP—useless for complex routed networks without DHCP." }
          ],
          walkthroughSteps: [
            "Step 1: Diskless host boots, reads its own MAC AA:11 from NIC, and broadcasts RARP Request.",
            "Step 2: Local RARP server consults static MAC->IP table and replies unicast with 192.168.1.50."
          ]
        },
        comparisonTable: {
          title: "ARP vs. RARP vs. DHCP",
          headers: ["Protocol", "Known Input", "Resolved Output", "Crosses Routers?", "Status"],
          rows: [
            ["ARP", "IP Address", "MAC Address", "No (L2 Broadcast)", "Active & Essential"],
            ["RARP", "MAC Address", "IP Address ONLY", "No (L2 Broadcast)", "Obsolete"],
            ["DHCP", "Client MAC", "IP + Mask + GW + DNS", "Yes (DHCP Relay)", "Current Standard"]
          ]
        },
        examples: [
          {
            title: "RARP vs. DHCP Frame Encapsulation Contrast",
            description: "Why RARP couldn't cross routers while DHCP can.",
            language: "text",
            code: `RARP: [Eth Hdr (0x8035)] [RARP Payload]            -> Pure L2, dropped by routers
DHCP: [Eth (0x0800)] [IP] [UDP 68->67] [DHCP]      -> L3/L4 UDP, forwardable via IP Helper`,
            output: `DHCP Relay agents forward UDP broadcasts across subnets to a central DHCP server.`
          }
        ],
        complexity: {
          notes: "Required $O(S)$ RARP servers across $S$ subnets due to L2-only reachability."
        },
        prosCons: {
          advantages: [
            "Simple bootstrap mechanism for early diskless Sun/Unix workstations"
          ],
          disadvantages: [
            "Cannot cross L3 routers (requires a server on every subnet)",
            "Provides only IP address—no subnet mask, default gateway, or DNS"
          ],
          useCases: [
            "Historical diskless booting; exam comparisons against ARP and DHCP"
          ]
        },
        examPoints: [
          "**ARP** maps `IP → MAC`; **RARP** maps `MAC → IP`.",
          "RARP was replaced by **BOOTP** and then **DHCP** because RARP cannot deliver subnet mask/gateway/DNS and cannot cross routers.",
          "Both ARP (`0x0806`) and RARP (`0x8035`) operate directly inside Ethernet frames without an IP header."
        ],
        relatedConceptIds: ["cn-arp", "cn-dhcp", "cn-mac-address"],
        quickRevision: [
          {
            id: "qr-cn-rarp-1",
            type: "Comparison",
            question: "State two major limitations of RARP that led to DHCP replacing it.",
            answer: "1) RARP cannot **cross L3 routers** (pure L2 broadcast), and 2) it returns **only the IP address** (no subnet mask, default gateway, or DNS).",
            explanation: "DHCP uses UDP/IP (`67/68`) so relay agents can forward requests centrally and return complete network parameters."
          },
          {
            id: "qr-cn-rarp-2",
            type: "Conceptual",
            question: "Which protocol maps a known MAC address to an unknown IP address?",
            answer: "**RARP** (historically) or **DHCP** (modern networks).",
            explanation: "ARP does the opposite: known IP → unknown MAC."
          }
        ]
      },
      {
        id: "cn-icmp",
        title: "ICMP (Internet Control Message Protocol), Ping & Traceroute",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Network Diagnostics",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**ICMP (RFC 792, IPv4 Protocol 1)** is a Network Layer control and error-reporting protocol carried inside IP datagrams to report unreachable destinations, TTL expirations, and echo diagnostics powering **`ping`** and **`traceroute`**.",
        whyItExists:
          "IP is best-effort and silent when dropping packets; hosts and admins need diagnostic feedback (`Host Unreachable`, `TTL Expired`, `Packet Too Big`) to troubleshoot failures.",
        howItWorks:
          "1. **ICMP Message Types**:\n   - **Type 8 / Type 0**: `Echo Request` / `Echo Reply` (used by **`ping`**).\n   - **Type 3**: `Destination Unreachable` (Code `0`=Net, `1`=Host, `3`=Port, `4`=Fragmentation Needed / PMTUD).\n   - **Type 11**: `Time Exceeded` (`TTL` reached `0` in transit — basis of **`traceroute`**!).\n2. **How `traceroute` Works**: Sends probes with `TTL = 1`, then `TTL = 2`, `TTL = 3`... Each router $k$ decrements TTL to `0`, drops the packet, and sends back `ICMP Type 11 (Time Exceeded)` revealing its IP and RTT, until the target replies (`Port Unreachable` or `Echo Reply`).\n3. **Loop Suppression Rule**: Routers **never** send ICMP error messages *about* an ICMP error message or broadcast/multicast packet (preventing storm amplification).",
        keyDetails: [
          "**Layer Classification**: **Network Layer (Layer 3)** (`IP Protocol = 1`; IPv6 = **ICMPv6**, `Next Header = 58`).",
          "**No Ports**: ICMP has **Type** and **Code** fields—no TCP/UDP port numbers!",
          "**ICMPv6 Criticality**: Never block all ICMPv6 on IPv6 networks; ICMPv6 handles Neighbor Discovery (ARP replacement) and Path MTU Discovery (`Packet Too Big`)."
        ],
        workedExample: {
          title: "Tracing a 3-Hop Path via Incremental TTL Probes",
          scenario:
            "Host A (`10.0.0.5`) runs `traceroute` to Server S (`93.184.216.34`) across routers `R1` and `R2`.",
          expectedOutcome:
            "`TTL=1` expires at `R1` → `R1` sends `Type 11`. `TTL=2` expires at `R2` → `R2` sends `Type 11`. `TTL=3` reaches `S` → `S` replies `Type 3 Code 3 (Port Unreachable)` (or `Echo Reply`), completing the trace."
        },
        visual: {
          title: "How Traceroute Discovers R1 → R2 → Server Using ICMP TTL=0",
          caption: "Incremental TTL probes force each hop router to identify itself with ICMP Type 11 Time Exceeded.",
          spec: {
            kind: "sequence",
            actors: ["Host A", "Router R1", "Router R2", "Server S"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Probe 1 (TTL=1)", note: "R1 decrements TTL→0", tone: "warn" },
              { step: 2, from: 1, to: 0, label: "ICMP Type 11 (Time Exceeded)", note: "Reveals R1 IP", tone: "accent" },
              { step: 3, from: 0, to: 2, label: "Probe 2 (TTL=2)", note: "R1(2→1), R2(1→0)", tone: "warn" },
              { step: 4, from: 2, to: 0, label: "ICMP Type 11 (Time Exceeded)", note: "Reveals R2 IP", tone: "accent" },
              { step: 5, from: 0, to: 3, label: "Probe 3 (TTL=3)", note: "Arrives at Target!", tone: "success" },
              { step: 6, from: 3, to: 0, label: "ICMP Port Unreachable / Echo Reply", tone: "success" }
            ]
          },
          components: [
            { label: "TTL=1, 2, 3...", desc: "Controls exact hop depth before triggering router expiration." },
            { label: "Type 11 Time Exceeded", desc: "Intermediate router reports its own source IP and round-trip latency." },
            { label: "Target Reply", desc: "Server returns Port Unreachable (UDP traceroute) or Echo Reply (ICMP ping)." }
          ],
          walkthroughSteps: [
            "Step 1: Host A sends Probe 1 with TTL=1; R1 drops it at TTL=0 and returns ICMP Type 11.",
            "Step 2: Host A sends Probe 2 with TTL=2; R1 forwards (TTL=1), R2 drops (TTL=0) and returns Type 11.",
            "Step 3: Probe 3 with TTL=3 reaches Server S, which responds and ends traceroute."
          ]
        },
        examples: [
          {
            title: "Ping and Traceroute CLI Usage",
            description: "Testing reachability (`Type 8/0`) and hop latency (`Type 11`).",
            language: "bash",
            code: `$ ping -c 2 8.8.8.8`,
            output: `PING 8.8.8.8 (8.8.8.8): 56 data bytes
64 bytes from 8.8.8.8: icmp_seq=0 ttl=118 time=12.4 ms
64 bytes from 8.8.8.8: icmp_seq=1 ttl=118 time=12.1 ms`
          }
        ],
        complexity: {
          notes: "Traceroute sends $O(H)$ probes (typically 3 probes per hop) for a path of $H$ hops."
        },
        prosCons: {
          advantages: [
            "Essential lightweight diagnostic visibility for latency, packet loss, and Path MTU",
            "Stops routing loops gracefully via TTL Exceeded reporting"
          ],
          disadvantages: [
            "Firewalls often rate-limit or drop ICMP Echo, masking reachable servers",
            "Historically abused for Ping Floods / Smurf amplification attacks"
          ],
          useCases: [
            "`ping`, `traceroute`/`tracert`, Path MTU Discovery (`DF=1` + `Type 3 Code 4`), IPv6 NDP"
          ]
        },
        examPoints: [
          "ICMP is a **Layer 3 (Network Layer)** protocol (`Protocol = 1`), even though it is encapsulated inside an IP packet.",
          "**`ping`** uses **Type 8** (Echo Request) & **Type 0** (Echo Reply); **`traceroute`** relies on **Type 11** (Time Exceeded).",
          "Blocking `ICMP Type 3 Code 4` (`Fragmentation Needed`) breaks **Path MTU Discovery**, causing mysterious TLS/HTTP hangs!"
        ],
        relatedConceptIds: ["cn-network-layer", "cn-ipv4", "cn-ipv6", "cn-routing"],
        quickRevision: [
          {
            id: "qr-cn-icmp-1",
            type: "Technical",
            question: "Which ICMP message types power `ping` vs. `traceroute`?",
            answer: "`ping` uses **Type 8 (Echo Request) & Type 0 (Echo Reply)**; `traceroute` triggers **Type 11 (Time Exceeded)** at each intermediate router.",
            explanation: "Incrementing TTL from 1 upward causes each successive router to drop the probe at TTL=0 and emit Type 11."
          },
          {
            id: "qr-cn-icmp-2",
            type: "Scenario",
            question: "Why does `ping` fail on a target server that still serves HTTPS webpages on port 443?",
            answer: "A firewall along the path is **blocking ICMP Echo (Type 8/0)** while permitting **TCP port 443**.",
            explanation: "ICMP is a separate protocol (`Protocol 1`) from TCP (`Protocol 6`), so firewall rules filter them independently."
          }
        ]
      }
    ]
  },
  {
    id: "cn-t-routing",
    title: "5. IP Routing, Distance Vector & Link-State Protocols",
    moduleId: "cn-mod-routing-trans",
    moduleTitle: "Module 3 · Routing & Transport Protocols",
    summary:
      "Routing tables and Longest-Prefix Match, Static vs. Dynamic routing, Distance Vector (Bellman-Ford, RIP) vs. Link-State (Dijkstra, OSPF), and Inter-AS BGP.",
    concepts: [
      {
        id: "cn-routing",
        title: "IP Routing Concepts, Administrative Distance & Longest-Prefix Match",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Routing Core",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**IP Routing** is the Layer-3 process by which routers select optimal end-to-end paths using a **Routing Table (RIB)** populated by connected interfaces, static routes, or dynamic protocols, resolving ties first by **Longest-Prefix Match**, then **Administrative Distance**, then **Metric**.",
        whyItExists:
          "Large interconnected networks offer multiple paths between subnets; routers need deterministic tie-breaking rules to avoid forwarding loops and route through fastest/cheapest paths.",
        howItWorks:
          "1. **Step 1 — Longest-Prefix Match (Most Specific Wins)**: Always overrides AD and Metric! E.g., `/26` beats `/24`, which beats default route `0.0.0.0/0`.\n2. **Step 2 — Administrative Distance (Trustworthiness)**: If two protocols advertise the **exact same prefix** (e.g., `10.1.0.0/24`), router picks lowest AD (`Connected = 0`, `Static = 1`, `eBGP = 20`, `OSPF = 110`, `RIP = 120`).\n3. **Step 3 — Metric (Cost)**: Inside the *same* protocol, pick lowest metric (hops for RIP, bandwidth cost for OSPF).",
        keyDetails: [
          "**Decision Precedence**: `1. Longest Prefix` → `2. Lowest AD` → `3. Lowest Metric`.",
          "**Default Gateway (`0.0.0.0/0`)**: Shortest possible prefix (`0` bits), acting as the last-resort catch-all route.",
          "**IGP vs. EGP**: **IGPs** (`RIP`, `OSPF`, `EIGRP`) route *inside* one Autonomous System (AS); **EGPs** (`BGP`) route *between* separate ASes."
        ],
        workedExample: {
          title: "Router Lookup for `10.20.4.55` Against 3 Competing Routes",
          scenario:
            "A router's table contains: (A) `0.0.0.0/0` via `192.0.2.1` (Static, AD=1), (B) `10.20.0.0/16` via `10.0.0.2` (Static, AD=1), and (C) `10.20.4.0/24` via `10.0.0.9` (RIP, AD=120). A packet arrives for `10.20.4.55`.",
          expectedOutcome:
            "All 3 match! Even though RIP has worst AD (`120` vs `1`), **Longest-Prefix Match (`/24` > `/16` > `/0`)** wins first → packet forwards to **`10.0.0.9`**!"
        },
        visual: {
          title: "3-Stage Router Tie-Breaking Pipeline",
          caption: "Prefix length always supersedes Administrative Distance and Protocol Metric.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "lpm", title: "1. Longest Prefix", subtitle: "Most Specific Mask", items: ["/24 beats /16", "/16 beats /0"], tone: "accent" },
              { id: "ad", title: "2. Lowest AD", subtitle: "Same Prefix Tie", items: ["Static(1) < OSPF(110)", "OSPF(110) < RIP(120)"], tone: "success" },
              { id: "met", title: "3. Lowest Metric", subtitle: "Same Protocol Tie", items: ["OSPF Cost 10 < 20", "RIP 2 Hops < 5 Hops"], tone: "warn" }
            ],
            links: [
              { from: "lpm", to: "ad", label: "If Prefix Tied" },
              { from: "ad", to: "met", label: "If AD Tied" }
            ]
          },
          components: [
            { label: "Longest Prefix Match", desc: "Filters candidate routes to the most specific subnet mask." },
            { label: "Administrative Distance", desc: "Ranks source reliability (`0` Connected, `1` Static, `110` OSPF, `120` RIP)." },
            { label: "Metric", desc: "Compares path cost within the winning routing protocol." }
          ],
          walkthroughSteps: [
            "Step 1: Compare candidate masks for 10.20.4.55: /24 matches 24 bits vs /16 and /0.",
            "Step 2: /24 wins outright without ever checking AD (120 vs 1).",
            "Step 3: AD and Metric are consulted only when two routes have identical `/24` prefix lengths."
          ]
        },
        comparisonTable: {
          title: "Standard Administrative Distances (Cisco / Industry Convention)",
          headers: ["Route Source", "Default AD", "Scope"],
          rows: [
            ["Connected Interface", "0", "Local Subnet"],
            ["Static Route", "1", "Manual"],
            ["eBGP (External BGP)", "20", "Inter-AS"],
            ["OSPF", "110", "Intra-AS (IGP)"],
            ["RIP", "120", "Intra-AS (IGP)"]
          ]
        },
        examples: [
          {
            title: "Longest-Prefix Match Simulation in Python",
            description: "Showing `/24` RIP beating `/16` Static.",
            language: "python",
            code: `import ipaddress
dst = ipaddress.IPv4Address("10.20.4.55")
routes = [("0.0.0.0/0", "Static", "192.0.2.1"), ("10.20.0.0/16", "Static", "10.0.0.2"), ("10.20.4.0/24", "RIP", "10.0.0.9")]
matches = [r for r in routes if dst in ipaddress.IPv4Network(r[0])]
winner = max(matches, key=lambda r: ipaddress.IPv4Network(r[0]).prefixlen)
print("Winner:", winner)`,
            output: `Winner: ('10.20.4.0/24', 'RIP', '10.0.0.9')`
          }
        ],
        complexity: {
          notes: "Hardware TCAM evaluates LPM across all routes in $O(1)$ clock cycle; software radix tries run in $O(32)$ for IPv4."
        },
        prosCons: {
          advantages: [
            "Longest-Prefix Match allows clean exception routing alongside aggregated summary blocks"
          ],
          disadvantages: [
            "Misconfigured AD or missing summary routes can cause suboptimal paths or blackholes"
          ],
          useCases: [
            "Every Layer-3 router, Linux kernel routing table, cloud VPC route tables"
          ]
        },
        examPoints: [
          "**Longest-Prefix Match ALWAYS beats Administrative Distance**! A `/25` RIP route beats a `/24` Static route.",
          "Default AD values to memorize: **Connected = 0**, **Static = 1**, **OSPF = 110**, **RIP = 120**.",
          "If **no route** matches (and no `0.0.0.0/0` default exists), the router drops the packet and returns **ICMP Network Unreachable**."
        ],
        relatedConceptIds: ["cn-static-routing", "cn-dynamic-routing", "cn-ospf", "cn-bgp"],
        quickRevision: [
          {
            id: "qr-cn-rt-1",
            type: "Output-Based",
            question: "A router has an OSPF route (AD=110) for `172.16.10.0/24` and a Static route (AD=1) for `172.16.0.0/16`. Which route forwards `172.16.10.5`?",
            answer: "The **OSPF route (`172.16.10.0/24`)**.",
            explanation: "Longest-Prefix Match (`/24` > `/16`) is evaluated *before* Administrative Distance."
          },
          {
            id: "qr-cn-rt-2",
            type: "Technical",
            question: "What does `0.0.0.0/0` represent in a routing table?",
            answer: "The **Default Route** (Gateway of Last Resort).",
            explanation: "It matches every IPv4 address with 0 prefix bits, catching traffic when no more-specific route exists."
          }
        ]
      },
      {
        id: "cn-static-routing",
        title: "Static Routing",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Routing Modes",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Static Routing** manually configures fixed network prefixes and next-hop gateways (`ip route <prefix> <mask> <next-hop>`) directly in a router's table without running automated neighbor discovery or topology updates.",
        whyItExists:
          "Simple stub networks, default gateways, and security-sensitive perimeters do not need complex dynamic protocol overhead or neighbor trust relationships.",
        howItWorks:
          "1. **Manual Entry**: Administrator enters exact destination prefix + next-hop IP or exit interface (`AD = 1`).\n2. **No Periodic Hellos**: Zero control-plane CPU or link bandwidth spent on routing updates.\n3. **Floating Static Backup**: Setting a higher AD (e.g., `AD = 200` > `OSPF 110`) creates a dormant backup route that activates automatically only if the primary OSPF route fails.",
        keyDetails: [
          "**Default AD**: `1` (trusted over all dynamic protocols unless overridden).",
          "**Failure Behavior**: If an upstream link two hops away fails, static routes remain blind unless paired with IP SLA tracking.",
          "**Ideal Scope**: Stub branch routers with only one uplink (`0.0.0.0/0 via ISP_GW`)."
        ],
        workedExample: {
          title: "Configuring a Default Static Route & Floating Backup",
          scenario:
            "Branch Router `BR1` reaches HQ (`10.0.0.0/8`) via primary fiber `192.168.1.1` (OSPF AD 110) and has an LTE backup gateway `192.168.2.1`.",
          expectedOutcome:
            "Configure `ip route 0.0.0.0/0 192.168.2.1 200` (floating static, AD=200). Normally OSPF (AD 110) wins; if fiber drops, OSPF disappears and the `AD=200` static route takes over automatically."
        },
        visual: {
          title: "Primary Route vs. Floating Static Failover (AD 110 vs AD 200)",
          caption: "Lower AD (110) dominates while fiber is up; static backup (AD 200) stays dormant until fiber fails.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "br1", title: "Branch BR1", subtitle: "Stub Router", items: ["Dst: 10.0.0.0/8", "Evaluates Lowest AD"], tone: "accent" },
              { id: "fiber", title: "Primary Fiber", subtitle: "OSPF (AD = 110)", items: ["Next-Hop: .1.1", "ACTIVE"], tone: "success" },
              { id: "lte", title: "Backup LTE", subtitle: "Floating Static (AD=200)", items: ["Next-Hop: .2.1", "STANDBY"], tone: "warn" }
            ],
            links: [
              { from: "br1", to: "fiber", label: "AD 110 Wins" },
              { from: "br1", to: "lte", label: "Failover AD 200" }
            ]
          },
          components: [
            { label: "Primary (AD 110)", desc: "Used exclusively while OSPF neighbor is alive." },
            { label: "Floating Static (AD 200)", desc: "Installed into active RIB only when primary route vanishes." }
          ],
          walkthroughSteps: [
            "Step 1: Both OSPF (AD 110) and Static Backup (AD 200) target HQ.",
            "Step 2: Router installs OSPF route (110 < 200) and forwards over Primary Fiber.",
            "Step 3: If fiber cuts, OSPF route flushes and Static AD 200 immediately becomes active."
          ]
        },
        examples: [
          {
            title: "Adding Static Routes on Linux",
            description: "Installing a static prefix route and default gateway.",
            language: "bash",
            code: `# Route 10.50.0.0/16 via 192.168.1.254
$ sudo ip route add 10.50.0.0/16 via 192.168.1.254
# Default gateway
$ sudo ip route add default via 192.168.1.1`,
            output: `Routes installed immediately with zero control-plane packet overhead.`
          }
        ],
        complexity: {
          notes: "Admin configuration effort scales as $O(R \\times N)$ across $R$ routers and $N$ subnets, becoming unmanageable beyond ~10 routers."
        },
        prosCons: {
          advantages: [
            "Zero CPU, memory, or bandwidth overhead for routing protocol chatter",
            "Deterministic paths and higher security (attackers cannot inject rogue route updates)"
          ],
          disadvantages: [
            "Does not automatically reroute around remote upstream link failures",
            "Error-prone manual maintenance as network size grows"
          ],
          useCases: [
            "Home/branch default gateways (`0.0.0.0/0`), floating backup routes, stub networks"
          ]
        },
        examPoints: [
          "Default Administrative Distance of a static route is **`1`**.",
          "A **Floating Static Route** uses a manually raised AD (e.g., `200`) higher than OSPF (`110`) to act as an automatic backup.",
          "Static routing consumes **zero protocol bandwidth**, unlike dynamic protocols."
        ],
        relatedConceptIds: ["cn-routing", "cn-dynamic-routing", "cn-ospf"],
        quickRevision: [
          {
            id: "qr-cn-statrt-1",
            type: "Scenario",
            question: "Why would an enterprise configure a static default route on a single-uplink branch office instead of running OSPF?",
            answer: "A stub branch with only **one exit uplink** has no alternate paths to compute, so static routing saves CPU, RAM, and WAN bandwidth.",
            explanation: "Dynamic routing only pays off when redundant paths or changing topologies exist."
          },
          {
            id: "qr-cn-statrt-2",
            type: "Technical",
            question: "How do you configure a Floating Static Route to back up OSPF (AD 110)?",
            answer: "Assign the static route an **Administrative Distance greater than 110** (e.g., `150` or `200`).",
            explanation: "As long as OSPF is up (`110 < 200`), OSPF stays in the active table; when OSPF fails, the static route activates."
          }
        ]
      },
      {
        id: "cn-dynamic-routing",
        title: "Dynamic Routing Protocols (IGP vs. EGP Overview)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Routing Modes",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Dynamic Routing** uses distributed routing protocols where routers automatically exchange reachability updates, detect topology failures via keepalive timers, and recompute optimal loop-free forwarding tables (**convergence**).",
        whyItExists:
          "Manually updating static routes across hundreds of meshed routers whenever a fiber link flaps is impossible; dynamic routing heals failures in milliseconds to seconds.",
        howItWorks:
          "1. **Neighbor Discovery**: Routers exchange periodic `Hello` packets to form adjacencies.\n2. **Information Exchange**: Peers share either **Distance Vectors** (`RIP`: hop counts to neighbors) or **Link-State Advertisements** (`OSPF`: full topology map) or **Path Vectors** (`BGP`: AS-path policies).\n3. **Convergence**: When a link fails, routers flood/propagate the change and run Bellman-Ford or Dijkstra's SPF until every router agrees on loop-free paths.",
        keyDetails: [
          "**IGP (Interior Gateway Protocol)**: Routes *within* a single organization/Autonomous System (`RIP`, `OSPF`, `IS-IS`, `EIGRP`).",
          "**EGP (Exterior Gateway Protocol)**: Routes *between* independent Autonomous Systems across the Internet (`BGP`).",
          "**Convergence Time**: How quickly all routers reach consistent routing tables after a link up/down event."
        ],
        workedExample: {
          title: "Automatic Failover in a 4-Router Dynamic Ring",
          scenario:
            "Routers `R1–R4` run dynamic routing. Primary link `R1–R2` (`cost 10`) goes down; alternate path `R1 -> R3 -> R4 -> R2` (`cost 30`) exists.",
          expectedOutcome:
            "`R1` detects loss of `R1–R2` via missed Hellos/link-down interrupt, triggers convergence, and installs next-hop `R3` automatically without admin intervention."
        },
        visual: {
          title: "IGP (Intra-AS) vs. EGP (Inter-AS) Dynamic Routing Scope",
          caption: "OSPF/RIP optimize shortest paths inside AS 65001 and AS 65002; BGP connects ASes globally.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "as1", title: "AS 65001 (Org A)", subtitle: "IGP: OSPF / RIP", items: ["Shortest Path", "Internal Subnets"], tone: "accent" },
              { id: "bgp", title: "Border BGP", subtitle: "EGP: AS-Path", items: ["Policy Routing", "Global Prefixes"], tone: "warn" },
              { id: "as2", title: "AS 65002 (ISP)", subtitle: "IGP: OSPF / IS-IS", items: ["Backbone Mesh", "Fast Convergence"], tone: "success" }
            ],
            links: [
              { from: "as1", to: "bgp", label: "Redistribute" },
              { from: "bgp", to: "as2", label: "eBGP Peering", bidirectional: true }
            ]
          },
          components: [
            { label: "IGP (OSPF / RIP)", desc: "Optimizes technical metrics (hops, bandwidth) inside one admin domain." },
            { label: "EGP (BGP)", desc: "Enforces business/peering policies between separate organizations." }
          ],
          walkthroughSteps: [
            "Step 1: Inside AS 65001, OSPF discovers internal links and computes shortest paths.",
            "Step 2: Border router uses BGP (EGP) to announce AS 65001's public CIDR block to ISP AS 65002.",
            "Step 3: If an internal link fails inside AS 65001, OSPF reconverges locally without disturbing global BGP."
          ]
        },
        comparisonTable: {
          title: "Static vs. Dynamic Routing",
          headers: ["Feature", "Static Routing", "Dynamic Routing"],
          rows: [
            ["Configuration", "Manual per router", "Automated protocol exchange"],
            ["Failure Recovery", "Manual (unless SLA/floating)", "Automatic convergence"],
            ["CPU / Bandwidth Cost", "Zero", "Moderate (Hellos, SPF/Updates)"],
            ["Scalability", "Small / Stub networks", "Medium to Global Internet"]
          ]
        },
        examples: [
          {
            title: "Routing Protocol Classification Hierarchy",
            description: "Grouping the major routing algorithms.",
            language: "text",
            code: `Dynamic Routing
 ├── IGP (Intra-AS)
 │    ├── Distance Vector : RIP (Bellman-Ford, Metric = Hop Count)
 │    └── Link-State      : OSPF, IS-IS (Dijkstra SPF, Metric = Bandwidth Cost)
 └── EGP (Inter-AS)
      └── Path Vector     : BGP-4 (AS-PATH + Policy Attributes)`,
            output: `OSPF dominates enterprise IGPs; BGP-4 runs the entire public Internet.`
          }
        ],
        complexity: {
          notes: "Control-plane CPU/bandwidth trades off against automatic fault recovery and $O(1)$ per-subnet incremental scaling."
        },
        prosCons: {
          advantages: [
            "Self-healing failover and automated route propagation across large topologies",
            "Supports Equal-Cost Multi-Path (ECMP) load balancing"
          ],
          disadvantages: [
            "Consumes router CPU, RAM, and periodic link bandwidth",
            "Misconfigurations or buggy updates can propagate loops or outages widely"
          ],
          useCases: [
            "Enterprise cores (OSPF), multi-homed ISP edges (BGP), campus backbones"
          ]
        },
        examPoints: [
          "**IGP** = inside one AS (`RIP`, `OSPF`, `IS-IS`, `EIGRP`); **EGP** = between ASes (`BGP`).",
          "Classic protocol-to-algorithm pairing: **RIP → Bellman-Ford**; **OSPF → Dijkstra**; **BGP → Path Vector**.",
          "Routing protocol security relies on **MD5/SHA authentication** so rogue routers cannot inject fake routes."
        ],
        relatedConceptIds: ["cn-static-routing", "cn-distance-vector", "cn-link-state", "cn-bgp"],
        quickRevision: [
          {
            id: "qr-cn-dyn-1",
            type: "Conceptual",
            question: "What is the key architectural difference between an IGP (like OSPF) and an EGP (like BGP)?",
            answer: "An **IGP** routes *within* a single Autonomous System optimizing shortest metrics, while an **EGP** routes *between* separate Autonomous Systems enforcing peering policy.",
            explanation: "Independent organizations do not share internal topology maps across competitors—they use BGP to exchange summary prefixes and AS-paths."
          },
          {
            id: "qr-cn-dyn-2",
            type: "Technical",
            question: "What does 'convergence' mean in dynamic routing?",
            answer: "The state where all routers have updated their tables to a consistent, **loop-free** view after a topology change.",
            explanation: "Slow convergence causes temporary blackholes or routing loops."
          }
        ]
      },
      {
        id: "cn-distance-vector",
        title: "Distance Vector Routing (Bellman-Ford & Count-to-Infinity)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Routing Algorithms",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Distance Vector Routing** is a distributed **Bellman-Ford** algorithm where each router maintains only a 1D vector of `(Destination, Distance, Next-Hop)` and periodically shares its **entire routing table** exclusively with **direct neighbors** (\"routing by rumor\").",
        whyItExists:
          "Early routers had tiny RAM and slow CPUs; Distance Vector avoided storing a complete network graph by having neighbors simply tell each other how far away destinations are.",
        howItWorks:
          "1. **Bellman-Ford Equation**: $D_x(y) = \\min_v \\{ c(x,v) + D_v(y) \\}$ over all direct neighbors $v$.\n2. **Periodic Neighbor Broadcasts**: Every $T$ seconds (e.g., 30s in RIP), each router sends its distance vector to direct neighbors only.\n3. **Count-to-Infinity Problem**: When a destination link breaks, neighbors holding stale paths can bounce increasing costs (`2 → 3 → 4 → ... → ∞`) back and forth!\n4. **Mitigations**: **Split Horizon** (never advertise a route back out the interface you learned it from), **Poison Reverse** (advertise it back with cost $\\infty$), **Hold-Down Timers**, and **Triggered Updates**.",
        keyDetails: [
          "**Visibility**: Routers know **only neighbor vectors**, NOT the global graph topology.",
          "**Good News Travels Fast, Bad News Travels Slowly**: Link improvements propagate in 1 update per hop, whereas link failures risk **Count-to-Infinity** loops.",
          "**Split Horizon vs. Poison Reverse**: Split Horizon *omits* the route back to its source; Poison Reverse explicitly sends `metric = ∞` (`16` in RIP)."
        ],
        workedExample: {
          title: "Count-to-Infinity Bug on `A — B — NetX` Without Split Horizon",
          scenario:
            "`A` connects to `B` (`cost 1`), and `B` connects to `NetX` (`cost 1`). Initially `B` knows `NetX = 1` and tells `A`, so `A` records `(NetX, cost=2, via B)`. Now `B–NetX` fails!",
          expectedOutcome:
            "Without Split Horizon: `B` sets `NetX = ∞`, *then* receives `A`'s periodic update claiming `NetX = 2`! `B` believes `A` has an alternate path and sets `NetX = 2 + 1 = 3` → tells `A` → `A` updates to `4` → loops until $\\infty$ (`16` in RIP)!"
        },
        visual: {
          title: "Count-to-Infinity Loop vs. Split Horizon Fix",
          caption: "Without Split Horizon, B mistakenly trusts A's stale route back to itself; Split Horizon blocks A from advertising via-B routes back to B.",
          spec: {
            kind: "sequence",
            actors: ["Router A", "Router B", "NetX"],
            messages: [
              { step: 1, from: 1, to: 2, label: "Link B—NetX FAILS (B sets ∞)", tone: "error" },
              { step: 2, from: 0, to: 1, label: "BAD: A tells B 'NetX=2'", note: "Stale rumor! B updates to 3", tone: "warn" },
              { step: 3, from: 1, to: 0, label: "BAD: B tells A 'NetX=3'", note: "Count-to-Infinity 3→4→5...", tone: "error" },
              { step: 4, from: 0, to: 1, label: "FIX (Split Horizon): A suppresses NetX to B", note: "B stays ∞, converges fast!", tone: "success" }
            ]
          },
          components: [
            { label: "Stale Rumor", desc: "A doesn't know its path of cost 2 actually goes *through* B." },
            { label: "Split Horizon", desc: "Forbids A from advertising any route learned from B back to B." }
          ],
          walkthroughSteps: [
            "Step 1: B loses direct link to NetX and sets its local distance to infinity.",
            "Step 2: Before B's update arrives, A broadcasts its old vector claiming NetX is distance 2.",
            "Step 3: Without Split Horizon, B adopts A's route (cost 3) creating a 2-node forwarding loop; with Split Horizon, A never tells B about a route learned from B."
          ]
        },
        examples: [
          {
            title: "Bellman-Ford Relaxation Step",
            description: "Updating router $X$'s distance table from neighbor $V$'s vector.",
            language: "python",
            code: `cost_x_to_v = {"B": 1, "C": 4}
dv_from_b = {"NetX": 2, "NetY": 5}
dv_from_c = {"NetX": 1, "NetY": 1}

for dest in ["NetX", "NetY"]:
    via_b = cost_x_to_v["B"] + dv_from_b[dest]
    via_c = cost_x_to_v["C"] + dv_from_c[dest]
    best = min((via_b, "B"), (via_c, "C"))
    print(f"Best to {dest}: cost={best[0]} via {best[1]}")`,
            output: `Best to NetX: cost=3 via B
Best to NetY: cost=5 via C`
          }
        ],
        complexity: {
          timeAverage: "O(V · E) Bellman-Ford per node",
          space: "O(V) table entries",
          notes: "Message size is $O(V)$ sent every 30s to neighbors; convergence is slow ($O(\\text{diameter})$ rounds or worse under Count-to-Infinity)."
        },
        prosCons: {
          advantages: [
            "Tiny memory footprint and trivial configuration — no global graph DB needed"
          ],
          disadvantages: [
            "Slow convergence and vulnerability to **Count-to-Infinity** loops (Split Horizon fails on 3-router triangles!)",
            "Periodic full-table broadcasts waste link bandwidth"
          ],
          useCases: [
            "Legacy small LANs (`RIPv1/v2`), foundational distributed Bellman-Ford theory"
          ]
        },
        examPoints: [
          "Distance Vector uses the **Bellman-Ford** algorithm (`routing by rumor`: talk ONLY to direct neighbors).",
          "**Count-to-Infinity** happens because bad news travels slowly when stale paths bounce back.",
          "**Split Horizon** eliminates 2-node loops (`A ↔ B`), though **3-node loops (`A–B–C`)** can still occur and need hold-down timers or bounded infinity (`16`)."
        ],
        relatedConceptIds: ["cn-rip", "cn-link-state", "cn-dynamic-routing"],
        quickRevision: [
          {
            id: "qr-cn-dv-1",
            type: "Conceptual",
            question: "How does **Split Horizon with Poison Reverse** mitigate Count-to-Infinity?",
            answer: "A router advertises routes learned from neighbor B back to B with a **metric of infinity ($\infty$)** instead of omitting or advertising the real cost.",
            explanation: "Advertising $\\infty$ explicitly tells B that this neighbor has no independent path to the failed destination."
          },
          {
            id: "qr-cn-dv-2",
            type: "Technical",
            question: "Which algorithm underlies Distance Vector routing, and who do routers exchange updates with?",
            answer: "**Bellman-Ford** algorithm; updates are sent **only to directly connected neighbors**.",
            explanation: "Unlike Link-State, Distance Vector routers never flood topology updates across the whole network."
          }
        ]
      },
      {
        id: "cn-link-state",
        title: "Link-State Routing (Dijkstra SPF & LSDB Flooding)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Routing Algorithms",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**Link-State Routing** floods compact **Link-State Advertisements (LSAs)** describing each router's own local links to **every router in the area**, giving every node an identical **Link-State Database (LSDB)** graph on which it independently runs **Dijkstra's Shortest Path First (SPF)** algorithm.",
        whyItExists:
          "Distance Vector suffers slow convergence and Count-to-Infinity loops because routers lack a full topology map; Link-State gives every router the exact same map for fast, loop-free convergence.",
        howItWorks:
          "1. **Neighbor Discovery**: Exchange `Hello` packets to verify bidirectional adjacency.\n2. **LSA Creation**: Each router builds a small LSA listing *only its own* directly attached links and costs.\n3. **Reliable Flooding**: LSAs are flooded across the entire area (with **Sequence Numbers** to drop duplicates) so every router builds an identical **LSDB** graph.\n4. **Dijkstra SPF Calculation**: Each router puts itself as root and computes shortest paths to every node in $O((V+E)\\log V)$ using a min-heap priority queue.\n5. **Event-Driven Updates**: No full-table dumps every 30s—LSAs are flooded immediately only when a link changes (plus slow 30-min refresh).",
        keyDetails: [
          "**Global Map, Local Computation**: Every router owns the *entire* topology map (`LSDB`) and runs Dijkstra independently.",
          "**Zero Count-to-Infinity**: Because everyone knows the exact edges rather than second-hand rumors, Count-to-Infinity cannot occur.",
          "**Sequence Numbers**: Prevent infinite LSA flooding loops and ensure stale LSAs are overwritten by newer ones."
        ],
        workedExample: {
          title: "Dijkstra SPF from Router `A` Across a 4-Router Mesh",
          scenario:
            "Links: `A–B (2)`, `A–C (5)`, `B–C (1)`, `B–D (6)`, `C–D (2)`. Compute Router `A`'s shortest paths via Link-State SPF.",
          expectedOutcome:
            "1) Visit `A(0)` → relax `B=2`, `C=5`. 2) Pop min `B(2)` → relax `C = min(5, 2+1) = 3` (via `B`), `D = 2+6 = 8`. 3) Pop `C(3)` → relax `D = min(8, 3+2) = 5` (via `B->C`). Final tree from `A`: `B=2 (via B)`, `C=3 (via B)`, `D=5 (via B)`!"
        },
        visual: {
          title: "Link-State Graph & Dijkstra Shortest-Path Tree from A",
          caption: "Every router floods LSAs to learn this exact graph, then runs Dijkstra locally (A→B→C→D cost 5).",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "a", x: 90, y: 110, label: "A", sub: "Root (0)", highlight: "accent" },
              { id: "b", x: 230, y: 45, label: "B", sub: "dist=2", highlight: "success" },
              { id: "c", x: 230, y: 175, label: "C", sub: "dist=3", highlight: "success" },
              { id: "d", x: 420, y: 110, label: "D", sub: "dist=5", highlight: "success" }
            ],
            edges: [
              { from: "a", to: "b", weight: "2", highlight: true },
              { from: "a", to: "c", weight: "5", dashed: true },
              { from: "b", to: "c", weight: "1", highlight: true },
              { from: "b", to: "d", weight: "6", dashed: true },
              { from: "c", to: "d", weight: "2", highlight: true }
            ]
          },
          components: [
            { label: "LSDB Map", desc: "All 4 routers flood their local edge weights so everyone sees the same graph." },
            { label: "Highlighted SPF Tree", desc: "A reaches C (3) and D (5) via B rather than direct A–C (5) or B–D (6)." }
          ],
          walkthroughSteps: [
            "Step 1: A, B, C, D flood their incident edge LSAs until all 4 LSDBs match.",
            "Step 2: A runs Dijkstra: pops B(2), updates C from 5 down to 2+1=3.",
            "Step 3: A pops C(3), updates D from 8 down to 3+2=5; next-hop for all B,C,D is interface to B."
          ]
        },
        comparisonTable: {
          title: "Distance Vector vs. Link-State Routing",
          headers: ["Dimension", "Distance Vector (e.g., RIP)", "Link-State (e.g., OSPF)"],
          rows: [
            ["Algorithm", "Bellman-Ford", "Dijkstra SPF"],
            ["What is Shared", "Full distance vector (paths)", "Own direct link statuses (LSAs)"],
            ["Who Receives Updates", "Direct neighbors only", "Flooded to ALL routers in area"],
            ["Convergence Speed", "Slow (Count-to-Infinity risk)", "Fast (event-driven flooding + SPF)"],
            ["CPU / RAM Usage", "Low", "Higher (LSDB graph + SPF heap)"]
          ]
        },
        examples: [
          {
            title: "Dijkstra SPF Computation in Python",
            description: "Running SPF on the 4-router Link-State graph.",
            language: "python",
            code: `import heapq
adj = {"A": [("B", 2), ("C", 5)], "B": [("A", 2), ("C", 1), ("D", 6)], "C": [("A", 5), ("B", 1), ("D", 2)], "D": [("B", 6), ("C", 2)]}
dist = {"A": 0}
pq = [(0, "A")]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]: continue
    for v, w in adj[u]:
        if d + w < dist.get(v, 1e9):
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))
print(dist)`,
            output: `{'A': 0, 'B': 2, 'C': 3, 'D': 5}`
          }
        ],
        complexity: {
          timeAverage: "O((V + E) log V) Dijkstra SPF",
          space: "O(V + E) LSDB graph",
          notes: "Hierarchical Areas (e.g., OSPF Area 0) keep $V$ and $E$ bounded so SPF runs in a few milliseconds."
        },
        prosCons: {
          advantages: [
            "Fast convergence, zero Count-to-Infinity loops, and bandwidth-aware cost metrics",
            "Triggered flooding sends only tiny changed LSAs instead of full tables every 30s"
          ],
          disadvantages: [
            "Higher RAM (storing full LSDB) and CPU (running SPF)",
            "Temporary transient micro-loops possible if one router runs SPF slightly before another"
          ],
          useCases: [
            "Enterprise campus/data-center IGPs (`OSPF`, `IS-IS`)"
          ]
        },
        examPoints: [
          "Link-State routers share **ONLY their own directly connected links (LSAs)**, flooded to **ALL** routers in the area (opposite of Distance Vector: share *full table* to *neighbors only*!).",
          "Link-State uses **Dijkstra's Shortest Path First (SPF)** algorithm.",
          "**Sequence Numbers** and **Age timers** inside LSAs stop infinite flooding loops."
        ],
        relatedConceptIds: ["cn-ospf", "cn-distance-vector", "cn-dynamic-routing"],
        quickRevision: [
          {
            id: "qr-cn-ls-1",
            type: "Comparison",
            question: "Contrast *what* is sent and *to whom* in Distance Vector vs. Link-State routing.",
            answer: "**Distance Vector** sends its **entire routing table** to **direct neighbors only**; **Link-State** floods **only its local link states (LSAs)** to **all routers** in the area.",
            explanation: "Because every Link-State router collects all LSAs, each builds the identical full topology graph independently."
          },
          {
            id: "qr-cn-ls-2",
            type: "Technical",
            question: "Which graph algorithm does every Link-State router execute on its LSDB?",
            answer: "**Dijkstra's Shortest Path First (SPF)** algorithm.",
            explanation: "Each router runs Dijkstra with itself as the source root node."
          }
        ]
      },
      {
        id: "cn-rip",
        title: "RIP (Routing Information Protocol v1 & v2)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "IGP Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**RIP (Routing Information Protocol)** is a classic Distance Vector IGP (AD = **120**) using **Hop Count** as its sole metric (maximum **15 hops**; **`16 = infinity/unreachable`**), running over **UDP port 520** with updates every **30 seconds**.",
        whyItExists:
          "Provided the earliest turnkey dynamic routing protocol for small campuses before high-speed WAN links made hop-count-only routing obsolete.",
        howItWorks:
          "1. **Hop Count Metric**: Every router crossed adds `+1` hop regardless of whether the link is 10 Gbps fiber or 56 kbps dial-up.\n2. **15-Hop Diameter Limit**: `16` signifies infinity/unreachable—both bounding Count-to-Infinity and capping network diameter at 15 routers.\n3. **Timers**: **Update** = `30s`, **Invalid** = `180s` (route marked suspect if unheard for 6 updates), **Hold-down** = `180s`, **Flush** = `240s`.\n4. **RIPv1 vs. RIPv2**: `RIPv1` is **classful** (broadcasts `255.255.255.255`, no subnet mask, no VLSM, no auth). `RIPv2` is **classless** (multicasts `224.0.0.9`, includes subnet mask for CIDR/VLSM, and supports MD5 authentication).",
        keyDetails: [
          "**Transport**: **UDP Port 520** (unlike OSPF which runs directly over IP Protocol 89!).",
          "**Infinity = 16**: Any path requiring 16 hops is immediately discarded as unreachable.",
          "**AD = 120**: Less preferred than Static (1), eBGP (20), and OSPF (110)."
        ],
        workedExample: {
          title: "RIP Choosing a Slow 1-Hop Link Over a Fast 2-Hop Fiber Path",
          scenario:
            "Router `R1` can reach `10.5.0.0/24` either directly across a congested `1 Mbps` DSL link (1 hop) or via `R2 -> R3` over two `10 Gbps` fiber links (2 hops).",
          expectedOutcome:
            "RIP ignores link bandwidth completely and chooses the **1 Mbps DSL link** (`1 hop < 2 hops`), illustrating why enterprises replace RIP with OSPF!"
        },
        visual: {
          title: "RIP Hop-Count Trap & 16-Hop Infinity Ceiling",
          caption: "RIP selects 1-hop slow DSL over 2-hop 10G fiber and drops any route reaching 16 hops.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 540,
            viewBoxHeight: 205,
            nodes: [
              { id: "r1", x: 90, y: 110, label: "R1", sub: "Source", highlight: "accent" },
              { id: "r2", x: 270, y: 45, label: "R2", sub: "10G Core" },
              { id: "r3", x: 450, y: 110, label: "R3", sub: "10.5.0.0/24", highlight: "success" }
            ],
            edges: [
              { from: "r1", to: "r3", weight: "1 Hop (1 Mbps DSL) ★", highlight: true },
              { from: "r1", to: "r2", weight: "10 Gbps", dashed: true },
              { from: "r2", to: "r3", weight: "10 Gbps (2 Hops)", dashed: true }
            ]
          },
          components: [
            { label: "Direct DSL (1 Hop)", desc: "RIP picks this path purely because 1 < 2, ignoring 10,000× slower speed." },
            { label: "10G Fiber Path (2 Hops)", desc: "Ignored by RIP; would easily win under OSPF bandwidth cost." }
          ],
          walkthroughSteps: [
            "Step 1: R3 advertises 10.5.0.0/24 with hop=1 over DSL and hop=1 to R2.",
            "Step 2: R2 relays it to R1 with hop=2.",
            "Step 3: R1 compares 1 hop vs 2 hops and installs the slow 1 Mbps DSL route."
          ]
        },
        examples: [
          {
            title: "RIPv1 vs. RIPv2 Comparison",
            description: "Key differences tested in exams.",
            language: "text",
            code: `RIPv1: Classful | Broadcast 255.255.255.255 | No Subnet Mask | No VLSM | No Auth
RIPv2: Classless| Multicast 224.0.0.9       | Sends Mask     | VLSM OK | MD5 Auth`,
            output: `Both share UDP port 520, 30s update timer, AD=120, and max 15 hops (16=infinity).`
          }
        ],
        complexity: {
          notes: "30s full-table updates and 180s invalidation timer yield slow 1–3 minute convergence."
        },
        prosCons: {
          advantages: [
            "Extremely easy to configure on tiny stub routers with minimal RAM/CPU"
          ],
          disadvantages: [
            "15-hop limit restricts network size; ignores link speed (10 Mbps vs 100 Gbps look identical)",
            "Slow convergence (180s invalid timer) and periodic 30s broadcasts"
          ],
          useCases: [
            "Small legacy lab networks, simple edge stub topologies (`RIPng` for IPv6)"
          ]
        },
        examPoints: [
          "RIP uses **UDP Port 520**, **AD = 120**, **Metric = Hop Count**, and **Infinity = 16** (max usable hops = **15**).",
          "**RIPv2** uses multicast **`224.0.0.9`** and supports **VLSM/CIDR**, whereas **RIPv1** is classful.",
          "RIP's biggest flaw: **it ignores link bandwidth** and cannot scale beyond 15 hops."
        ],
        relatedConceptIds: ["cn-distance-vector", "cn-ospf", "cn-routing"],
        quickRevision: [
          {
            id: "qr-cn-rip-1",
            type: "Technical",
            question: "What is the maximum valid hop count in RIP, what value represents infinity, and which transport port does RIP use?",
            answer: "Max valid hops = **15**, Infinity = **16**, Transport = **UDP Port 520**.",
            explanation: "Bounding infinity to 16 prevents Count-to-Infinity from running forever, at the cost of capping network diameter at 15 routers."
          },
          {
            id: "qr-cn-rip-2",
            type: "Comparison",
            question: "Why can you NOT deploy VLSM subnets using RIPv1?",
            answer: "RIPv1 packets **do not include subnet masks** in routing updates (classful only), whereas **RIPv2** carries subnet masks.",
            explanation: "Without masks in updates, RIPv1 summarizes everything to legacy `/8`, `/16`, or `/24` class boundaries."
          }
        ]
      },
      {
        id: "cn-ospf",
        title: "OSPF (Open Shortest Path First)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "IGP Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**OSPF (RFC 2328)** is the industry-standard **Link-State IGP** (AD = **110**, IP Protocol **89**) that runs **Dijkstra's SPF** over **bandwidth-based link costs** (`Reference BW / Interface BW`), scaling large enterprise networks through **hierarchical Areas** anchored to **Area 0 (Backbone)**.",
        whyItExists:
          "Enterprise networks outgrew RIP's 15-hop limit and slow convergence, needing fast sub-second recovery, VLSM/CIDR support, and link-speed-aware routing.",
        howItWorks:
          "1. **Protocol Transport**: Runs directly atop IPv4 (`Protocol = 89`, no TCP/UDP) using multicast `224.0.0.5` (All OSPF Routers) and `224.0.0.6` (All DR/BDRs).\n2. **Cost Metric**: $\\text{Cost} = \\frac{100\\text{ Mbps}}{\\text{Link Bandwidth}}$ (default 100 Mbps reference; 100M=1, 10M=10; adjusted to 10/100 Gbps on modern cores).\n3. **Adjacency States & DR/BDR**: On broadcast Ethernet LANs, routers elect a **DR (Designated Router)** and **BDR** to avoid an $O(N^2)$ LSA flooding storm.\n4. **Multi-Area Hierarchy**: **Area 0** is the mandatory backbone; all other areas (`Area 1`, `Area 2`) must connect to Area 0 via **ABRs (Area Border Routers)** to keep LSDB size small.",
        keyDetails: [
          "**Key Numbers**: **AD = 110**, **IP Protocol = 89**, **Hello/Dead = 10s / 40s** (broadcast LAN), Multicast **`224.0.0.5` / `224.0.0.6`**.",
          "**No Hop Limit**: Scales cleanly across hundreds of routers via Areas (vs. RIP's 15-hop wall).",
          "**Classless**: Fully supports CIDR, VLSM, route summarization at ABRs, and ECMP load balancing."
        ],
        workedExample: {
          title: "OSPF Picking 2-Hop 100 Mbps Fiber Over 1-Hop 10 Mbps Link",
          scenario:
            "With default OSPF Reference Bandwidth $= 100\\text{ Mbps}$: Link `R1–R3` is `10 Mbps` (`cost = 100/10 = 10`), while `R1–R2` (`100 Mbps`, `cost = 1`) + `R2–R3` (`100 Mbps`, `cost = 1`) form a 2-hop path.",
          expectedOutcome:
            "Direct `R1–R3` cost $= 10$; `R1 -> R2 -> R3` total cost $= 1 + 1 = \\mathbf{2}$. OSPF installs **`R1 -> R2 -> R3`** (`cost 2 < 10`), fixing RIP's flaw!"
        },
        visual: {
          title: "OSPF Hierarchical Two-Area Architecture (Area 0 Backbone + ABRs)",
          caption: "Area 1 and Area 2 exchange summarized LSAs through ABRs attached to mandatory Backbone Area 0.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "a1", title: "Area 1", subtitle: "Campus West", items: ["Internal LSDB", "Local SPF Only"], tone: "accent" },
              { id: "abr1", title: "ABR-1", subtitle: "Area Border", items: ["Summarizes Area 1", "Connects to Area 0"], tone: "warn" },
              { id: "a0", title: "Area 0 (Backbone)", subtitle: "Mandatory Core", items: ["224.0.0.5 / Proto 89", "AD = 110"], tone: "success" },
              { id: "abr2", title: "ABR-2", subtitle: "Area Border", items: ["Summarizes Area 2", "Connects to Area 0"], tone: "warn" },
              { id: "a2", title: "Area 2", subtitle: "Data Center", items: ["Internal LSDB", "Local SPF Only"], tone: "accent" }
            ],
            links: [
              { from: "a1", to: "abr1", label: "Type-1/2 LSA", bidirectional: true },
              { from: "abr1", to: "a0", label: "Type-3 Summary", bidirectional: true },
              { from: "a0", to: "abr2", label: "Type-3 Summary", bidirectional: true },
              { from: "abr2", to: "a2", label: "Type-1/2 LSA", bidirectional: true }
            ]
          },
          components: [
            { label: "Area 0 (Backbone)", desc: "All inter-area traffic must transit Area 0 to prevent inter-area loops." },
            { label: "ABR (Area Border Router)", desc: "Runs separate LSDBs per attached area and injects summary routes." }
          ],
          walkthroughSteps: [
            "Step 1: Routers inside Area 1 elect a DR/BDR and flood Type-1/2 LSAs locally.",
            "Step 2: ABR-1 computes Area 1 SPF and summarizes prefixes into Area 0 as Type-3 LSAs.",
            "Step 3: ABR-2 propagates summary routes into Area 2 without forcing Area 2 to rerun SPF when an Area 1 switch flaps."
          ]
        },
        examples: [
          {
            title: "OSPF Cost Calculation Formula",
            description: "Calculating link costs under default (100M) vs. tuned (10G) reference bandwidth.",
            language: "python",
            code: `def ospf_cost(ref_mbps, link_mbps):
    return max(1, int(ref_mbps / link_mbps))

for speed in [10, 100, 1000, 10000]:
    print(f"{speed:5} Mbps -> Default(100M) Cost={ospf_cost(100, speed)} | Tuned(10G) Cost={ospf_cost(10000, speed)}")`,
            output: `   10 Mbps -> Default(100M) Cost=10 | Tuned(10G) Cost=1000
  100 Mbps -> Default(100M) Cost=1 | Tuned(10G) Cost=100
 1000 Mbps -> Default(100M) Cost=1 | Tuned(10G) Cost=10
10000 Mbps -> Default(100M) Cost=1 | Tuned(10G) Cost=1`
          }
        ],
        complexity: {
          notes: "SPF runs in $O((V+E)\\log V)$ within an area; multi-area OSPF limits $V,E$ per area."
        },
        prosCons: {
          advantages: [
            "Open vendor-neutral standard with sub-second convergence and bandwidth-based costs",
            "Hierarchical Areas isolate topology churn and scale to large enterprises"
          ],
          disadvantages: [
            "More complex to design/troubleshoot than RIP (Hello timers, MTU, and Area IDs must match on neighbors)",
            "Default 100 Mbps reference bandwidth treats 100M, 1G, and 10G equally (`cost=1`) unless raised!"
          ],
          useCases: [
            "Enterprise campus cores, ISP internal IGPs (alongside IS-IS), multi-building LANs"
          ]
        },
        examPoints: [
          "OSPF specs: **Link-State**, **Dijkstra SPF**, **AD = 110**, **IP Protocol = 89** (not TCP/UDP!), Metric = **Cost** (Bandwidth).",
          "All non-backbone OSPF areas **MUST connect to Area 0** (directly or via Virtual Link).",
          "Default broadcast **Hello = 10s**, **Dead = 40s**; both sides must match Hello/Dead timers, Area ID, and Subnet Mask to form adjacency!"
        ],
        relatedConceptIds: ["cn-link-state", "cn-rip", "cn-bgp", "cn-vlsm"],
        quickRevision: [
          {
            id: "qr-cn-ospf-1",
            type: "Technical",
            question: "Which transport protocol (TCP or UDP) does OSPF use to exchange LSAs?",
            answer: "**Neither!** OSPF runs directly over **IP Protocol 89** with its own built-in reliable ACK mechanism.",
            explanation: "Contrast with RIP (UDP 520) and BGP (TCP 179)."
          },
          {
            id: "qr-cn-ospf-2",
            type: "Scenario",
            question: "Why do OSPF routers fail to distinguish between a 100 Mbps link and a 10 Gbps link under default settings?",
            answer: "Because the default reference bandwidth is **100 Mbps** and OSPF caps minimum cost at **1** (`max(1, 100/10000) = 1`).",
            explanation: "Admins fix this by setting `auto-cost reference-bandwidth 100000` (100 Gbps) consistently across all routers."
          }
        ]
      },
      {
        id: "cn-bgp",
        title: "BGP (Border Gateway Protocol — Inter-AS Path Vector)",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "EGP & Internet Backbone",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**BGP-4 (Border Gateway Protocol, RFC 4271)** is the sole **Exterior Gateway Protocol (EGP)** powering the global Internet, using **Path Vector routing** over **TCP port 179** to exchange CIDR prefixes and **policy attributes (`AS-PATH`, `LOCAL_PREF`, `MED`)** between **Autonomous Systems (ASes)**.",
        whyItExists:
          "ISPs and cloud providers are competing businesses, not one company—they cannot expose internal topologies (like OSPF) and must route based on commercial peering agreements and loop-free AS paths.",
        howItWorks:
          "1. **TCP Transport**: Peers form persistent **TCP Port 179** sessions (`eBGP` between different ASes, AD=**20**; `iBGP` inside the same AS, AD=**200**) and send incremental updates.\n2. **Path Vector Loop Prevention (`AS-PATH`)**: Every AS forwarding a prefix prepends its own AS number (e.g., `65003 65002 65001`). If a router sees **its own ASN** inside `AS-PATH`, it drops the route immediately — guaranteeing loop freedom!\n3. **Policy-First Selection**: BGP does **not** just pick shortest hops/bandwidth; its decision pipeline evaluates `Weight` → **`LOCAL_PREF`** (highest preferred outbound) → **`AS-PATH` length** (shortest) → `MED` (lowest preferred inbound) → `eBGP > iBGP`.",
        keyDetails: [
          "**Transport & AD**: **TCP Port 179**; `eBGP` AD = **20**, `iBGP` AD = **200**.",
          "**AS-PATH**: Prevents inter-domain routing loops globally without sharing link-state maps.",
          "**Scale**: Carries the entire Internet's ~`950,000+` IPv4 prefixes (and ~`200,000+` IPv6 prefixes)."
        ],
        workedExample: {
          title: "BGP AS-PATH Loop Rejection & Policy Selection",
          scenario:
            "AS `65001` originates `203.0.113.0/24` and advertises it to `AS 65002` and `AS 65004`. `AS 65003` receives two paths: Path 1 `AS-PATH = [65002, 65001]` (LOCAL_PREF=100) and Path 2 `AS-PATH = [65004, 65005, 65001]` (LOCAL_PREF=200). Also, `AS 65001` receives a reflected route with `AS-PATH = [65002, 65001]`.",
          expectedOutcome:
            "`AS 65003` selects **Path 2** (even though it has 3 AS hops vs 2!) because **`LOCAL_PREF (200 > 100)` outranks `AS-PATH` length**! Meanwhile, `AS 65001` **drops** the reflected update because `65001` already appears in `AS-PATH`."
        },
        visual: {
          title: "BGP Path Vector Peering Across Autonomous Systems",
          caption: "AS 65003 chooses Path 2 via LOCAL_PREF=200 over shorter AS-PATH; AS 65001 drops loops containing 65001.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 540,
            viewBoxHeight: 220,
            nodes: [
              { id: "as1", x: 85, y: 110, label: "AS 65001", sub: "203.0.113.0/24", highlight: "accent" },
              { id: "as2", x: 250, y: 45, label: "AS 65002", sub: "LP=100" },
              { id: "as4", x: 215, y: 180, label: "AS 65004", sub: "Transit", highlight: "success" },
              { id: "as5", x: 345, y: 180, label: "AS 65005", sub: "LP=200", highlight: "success" },
              { id: "as3", x: 455, y: 110, label: "AS 65003", sub: "Picks LP=200", highlight: "warn" }
            ],
            edges: [
              { from: "as1", to: "as2", weight: "[65001]", dashed: true },
              { from: "as2", to: "as3", weight: "[65002,65001]", dashed: true },
              { from: "as1", to: "as4", weight: "[65001]", highlight: true },
              { from: "as4", to: "as5", weight: "[65004,65001]", highlight: true },
              { from: "as5", to: "as3", weight: "[65005,65004,65001]", highlight: true }
            ]
          },
          components: [
            { label: "AS-PATH Prepends", desc: "Each AS adds its ASN upon advertising outbound, recording exact AS chain." },
            { label: "Policy Override (LP=200)", desc: "Commercial peering/LOCAL_PREF overrides raw hop counts." }
          ],
          walkthroughSteps: [
            "Step 1: AS 65001 originates 203.0.113.0/24 over TCP 179 to AS 65002 and AS 65004.",
            "Step 2: AS 65003 compares [65002, 65001] (LP=100) vs [65005, 65004, 65001] (LP=200) and picks LP=200.",
            "Step 3: Any update returning to AS 65001 containing '65001' in AS-PATH is immediately rejected."
          ]
        },
        comparisonTable: {
          title: "RIP vs. OSPF vs. BGP Summary",
          headers: ["Protocol", "Type", "Algorithm", "Transport / Port", "Default AD", "Primary Metric"],
          rows: [
            ["RIPv2", "IGP", "Distance Vector (Bellman-Ford)", "UDP / 520", "120", "Hop Count (max 15)"],
            ["OSPF", "IGP", "Link-State (Dijkstra SPF)", "IP Protocol 89", "110", "Bandwidth Cost"],
            ["BGP-4", "EGP", "Path Vector", "TCP / 179", "20 (eBGP) / 200 (iBGP)", "Policy (LP, AS-PATH, MED)"]
          ]
        },
        examples: [
          {
            title: "Simplified BGP Best-Path Selection Order",
            description: "The classic policy tie-breaker chain.",
            language: "text",
            code: `1. Highest Weight (Cisco local)
2. Highest LOCAL_PREF (outbound preference inside AS)
3. Shortest AS-PATH length
4. Lowest Origin type (IGP < EGP < Incomplete)
5. Lowest MED (inbound hint to neighbor AS)
6. eBGP over iBGP`,
            output: `LOCAL_PREF beats AS-PATH length, allowing ISPs to prefer cheap peering over shorter paid transit.`
          }
        ],
        complexity: {
          notes: "Incremental updates over TCP 179 avoid periodic 30s dumps; global BGP convergence can take tens of seconds due to `MRAI` flap-damping timers."
        },
        prosCons: {
          advantages: [
            "Scales to ~1M global prefixes and expresses arbitrary business peering policies",
            "Guaranteed loop-free inter-AS routing via `AS-PATH` inspection"
          ],
          disadvantages: [
            "Slowest convergence among dynamic protocols; vulnerable to accidental route hijacks without RPKI"
          ],
          useCases: [
            "ISP peering, multi-homed enterprise Internet edges, cloud Direct Connect / VPNs"
          ]
        },
        examPoints: [
          "BGP is a **Path Vector** EGP running over **TCP Port 179** (ONLY major routing protocol using TCP!).",
          "`eBGP` connects **different ASes** (`AD = 20`); `iBGP` distributes external routes **inside the same AS** (`AD = 200`).",
          "BGP rejects routing loops by dropping any advertisement whose **`AS-PATH` already contains its own AS number**."
        ],
        relatedConceptIds: ["cn-ospf", "cn-dynamic-routing", "cn-cidr"],
        quickRevision: [
          {
            id: "qr-cn-bgp-1",
            type: "Technical",
            question: "Which transport protocol and port does BGP use, and how does it prevent inter-AS routing loops?",
            answer: "**TCP Port 179**, preventing loops by dropping any route whose **`AS-PATH`** already includes the router's own ASN.",
            explanation: "Because BGP shares summarized paths rather than raw link graphs, AS-PATH acts as a distributed loop detector."
          },
          {
            id: "qr-cn-bgp-2",
            type: "Comparison",
            question: "Compare the transport mechanisms of RIP, OSPF, and BGP.",
            answer: "**RIP** = UDP 520; **OSPF** = directly over IP (Protocol 89); **BGP** = TCP 179.",
            explanation: "This transport distinction is a classic competitive exam favorite."
          }
        ]
      }
    ]
  }
  ,
  {
    id: "cn-t-transport",
    title: "6. Transport Layer: TCP, UDP, Handshakes & Congestion Control",
    moduleId: "cn-mod-routing-trans",
    moduleTitle: "Module 3 · Routing & Transport Protocols",
    summary:
      "TCP reliable byte-stream architecture vs. lightweight UDP datagrams, 3-way SYN handshake, 4-way FIN termination, sliding-window flow control, and Slow Start / AIMD congestion control.",
    concepts: [
      {
        id: "cn-tcp",
        title: "TCP (Transmission Control Protocol) & 20-Byte Header",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Transport Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**TCP (RFC 9293)** is a **connection-oriented, full-duplex, reliable byte-stream** Transport Layer protocol (`IP Protocol 6`) that guarantees **in-order, loss-free, non-duplicated delivery** via sequence/acknowledgement numbers, checksums, retransmissions, and windowing.",
        whyItExists:
          "IP drops, duplicates, and reorders packets arbitrarily; applications like web browsers, SSH, and databases need an abstraction of an error-free ordered pipe.",
        howItWorks:
          "1. **Byte-Stream Numbering**: TCP numbers **every byte** (not packets!). If `seq=1000` carries `500 bytes`, the receiver acknowledges `ack=1500` (next expected byte).\n2. **20-Byte Minimum Header**: `SrcPort (16b)`, `DstPort (16b)`, `Sequence Number (32b)`, `Ack Number (32b)`, `Data Offset (4b × 4B)`, **6 Core Flags (`URG, ACK, PSH, RST, SYN, FIN`)**, `Receive Window (16b rwnd)`, `Checksum (16b)`, `Urgent Ptr`.\n3. **Reliability & Fast Retransmit**: Sender starts a retransmission timer (`RTO`); if lost, timer fires or **3 Duplicate ACKs** trigger **Fast Retransmit** without waiting for timeout.",
        keyDetails: [
          "**Header Size**: `20 bytes` minimum (`Data Offset = 5`) up to `60 bytes` (`Options` like MSS, Window Scale, SACK).",
          "**Full-Duplex**: Both sides maintain independent `seq` and `ack` counters simultaneously.",
          "**No Message Boundaries**: TCP is an unstructured byte stream—two `send()` calls of 100B may arrive in one `recv()` of 200B."
        ],
        workedExample: {
          title: "Byte-Stream Sequence & Cumulative ACK Tracking",
          scenario:
            "Client sends two segments to Server: Seg 1 (`seq=1001`, `400 bytes`) and Seg 2 (`seq=1401`, `600 bytes`). Seg 1 arrives, Seg 2 arrives.",
          expectedOutcome:
            "After Seg 1, Server returns `ack=1401` (expecting byte 1401). After Seg 2, Server returns `ack=2001` (cumulative confirmation of bytes `1001..2000`). If Seg 1 were lost and Seg 2 arrived, Server would return `ack=1001` (`duplicate ACK`)."
        },
        visual: {
          title: "TCP 20-Byte Header Structure (5 × 32-bit Rows)",
          caption: "Sequence/Ack numbers track byte offsets; Flags coordinate handshake/teardown; Window drives flow control.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0–3 B", value: "SrcPort(16) | DstPort(16)", highlight: "accent" },
              { index: "4–7 B", value: "Sequence Number (32-bit)", highlight: "success" },
              { index: "8–11 B", value: "Acknowledgement Number (32-bit)", highlight: "success" },
              { index: "12–15 B", value: "Off|Flags(SYN,ACK,FIN,RST)|rwnd", highlight: "warn" },
              { index: "16–19 B", value: "Checksum(16) | UrgentPtr(16)", highlight: "dim" }
            ],
            pointers: [
              { label: "Byte Stream ID", cellIndex: 1, color: "success" },
              { label: "Flow Window", cellIndex: 3, color: "warn" }
            ]
          },
          components: [
            { label: "Seq / Ack (32-bit)", desc: "Tracks byte offsets (cumulative ACK = next expected byte)." },
            { label: "Control Flags", desc: "SYN (sync), ACK (valid ack), FIN (close), RST (abort), PSH (flush), URG." },
            { label: "Window Size (16-bit)", desc: "Advertises receiver buffer space (`rwnd`), scalable via Window Scale option." }
          ],
          walkthroughSteps: [
            "Step 1: Ports (0–3B) route segment to exact client/server sockets.",
            "Step 2: Seq (1001) + len (400) informs receiver which byte slice arrived.",
            "Step 3: Receiver sets ACK flag=1 and AckNum=1401 alongside its available rwnd."
          ]
        },
        examples: [
          {
            title: "Tracing TCP Seq/Ack Math",
            description: "Simulating cumulative ACK and out-of-order segment buffering.",
            language: "text",
            code: `Client -> Server: Seq=1001, Len=400  (bytes 1001..1400) -> Server ACK=1401
Client -> Server: Seq=1401, Len=600  (LOST in network!)
Client -> Server: Seq=2001, Len=300  (bytes 2001..2300) -> Server ACK=1401 (Dup ACK #1!)`,
            output: `Server holds 2001..2300 in out-of-order buffer but keeps sending ACK=1401 until 1401..2000 arrives.`
          }
        ],
        complexity: {
          notes: "Minimum `20 B` TCP header + `20 B` IPv4 = `40 B` per segment; 16-bit Window max `65,535 B` scales up to `1 GB` via `Window Scale (RFC 7323)`."
        },
        prosCons: {
          advantages: [
            "Guaranteed lossless, ordered delivery without app-level retry logic",
            "Built-in flow control (`rwnd`) and congestion control (`cwnd`) prevent overwhelming receivers or routers"
          ],
          disadvantages: [
            "1-RTT handshake setup delay and **Head-of-Line (HoL) Blocking** (1 lost packet stalls subsequent buffered bytes)",
            "Larger 20-byte header and kernel state per connection"
          ],
          useCases: [
            "HTTP/1.1 & HTTP/2, HTTPS/TLS, SSH, SMTP, FTP, PostgreSQL/MySQL connections"
          ]
        },
        examPoints: [
          "TCP Sequence and Acknowledgement numbers count **BYTES**, not packets! (`ACK = Seq + PayloadLength`).",
          "TCP ACK is **cumulative**: `ACK=1401` confirms every byte up through `1400`.",
          "TCP **Header Checksum** covers TCP header + TCP payload + a **12-byte IP pseudo-header** (unlike IPv4's header-only checksum!)."
        ],
        relatedConceptIds: ["cn-udp", "cn-tcp-handshake", "cn-tcp-termination", "cn-flow-control"],
        quickRevision: [
          {
            id: "qr-cn-tcp-1",
            type: "Output-Based",
            question: "Host A sends a TCP segment with `Seq = 500` carrying `1,200 bytes` of data. Assuming no loss, what `ACK` number does Host B send back?",
            answer: "**`ACK = 1700`** (`500 + 1200`).",
            explanation: "TCP ACKs specify the **next expected byte** sequence number."
          },
          {
            id: "qr-cn-tcp-2",
            type: "Technical",
            question: "Which TCP control flag immediately tears down a connection due to an unexpected port or fatal error without a 4-way handshake?",
            answer: "**`RST` (Reset)**.",
            explanation: "Sending `RST` aborts the TCP session unilaterally (e.g., connecting to a closed port)."
          }
        ]
      },
      {
        id: "cn-udp",
        title: "UDP (User Datagram Protocol) & 8-Byte Header",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Transport Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**UDP (RFC 768, IP Protocol 17)** is a **connectionless, unreliable, message-oriented** Transport Layer protocol with a minimal **8-byte header** (`SrcPort, DstPort, Length, Checksum`), providing fast zero-handshake datagram delivery without retransmissions or congestion control.",
        whyItExists:
          "Real-time media (VoIP, live video, gaming) and tiny request-reply lookups (`DNS`, `DHCP`) prefer dropping a stale frame over stalling behind TCP handshakes and Head-of-Line retransmission delays.",
        howItWorks:
          "1. **Zero Handshake**: Application calls `sendto()` and the datagram hits the wire immediately (`0-RTT`).\n2. **Preserves Message Boundaries**: Unlike TCP's byte stream, one `sendto(200B)` arrives as one discrete `200B` datagram (or is dropped entirely).\n3. **8-Byte Fixed Header**: `SrcPort (2B)`, `DstPort (2B)`, `UDP Length (2B, header+data, min 8)`, `Checksum (2B, optional in IPv4, **mandatory in IPv6**!)`.\n4. **Multicast/Broadcast Ready**: Supports one-to-many LAN broadcasts (`DHCP`) and multicast (`mDNS`, `RTP`), which TCP cannot do.",
        keyDetails: [
          "**Header Size**: Fixed **8 bytes** (`60%` smaller than TCP's 20-byte minimum).",
          "**Best-Effort Delivery**: Datagrams can be lost, duplicated, or arrive out of order; if reliability is desired (e.g., `QUIC / HTTP/3`), the application implements it atop UDP.",
          "**No Congestion Control**: Naive UDP apps flooding links can starve polite TCP flows unless app-paced."
        ],
        workedExample: {
          title: "DNS Query Overhead: UDP vs. TCP",
          scenario:
            "A client sends a `35-byte` DNS query to `8.8.8.8:53` (`RTT = 20 ms`). Compare total packets and latency before receiving the DNS answer under UDP vs. TCP.",
          expectedOutcome:
            "**UDP**: `1` packet sent (`35 + 8 = 43 B` UDP), `1` reply received in **1 RTT (`20 ms`)**. **TCP**: needs `3-way handshake` (`20 ms`) + query/reply (`20 ms`) + `4-way FIN` = **≥ 40 ms** and `~9` packets!"
        },
        visual: {
          title: "UDP 8-Byte Fixed Header Layout",
          caption: "Only four 16-bit fields—zero sequence numbers, zero ACK state, zero window fields.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0–1 B", value: "Src Port (16-bit)", highlight: "accent" },
              { index: "2–3 B", value: "Dst Port (16-bit)", highlight: "accent" },
              { index: "4–5 B", value: "UDP Length (≥ 8 B)", highlight: "success" },
              { index: "6–7 B", value: "UDP Checksum (16-bit)", highlight: "warn" },
              { index: "8..N B", value: "App Datagram Payload", highlight: "dim" }
            ],
            pointers: [
              { label: "Fixed 8 Bytes", cellIndex: 0, color: "accent" },
              { label: "Mandatory IPv6", cellIndex: 3, color: "warn" }
            ]
          },
          components: [
            { label: "Src/Dst Ports", desc: "Multiplexes datagrams to local socket (SrcPort optional = 0 if one-way)." },
            { label: "Length (16-bit)", desc: "Includes 8-byte UDP header + payload bytes." },
            { label: "Checksum", desc: "Optional (0x0000) in IPv4, mandatory in IPv6." }
          ],
          walkthroughSteps: [
            "Step 1: Application writes a 35-byte DNS query into a UDP socket.",
            "Step 2: OS prepends 8-byte header (Length = 8 + 35 = 43) with zero connection handshake.",
            "Step 3: Datagram transmits immediately; server replies in 1 RTT."
          ]
        },
        comparisonTable: {
          title: "TCP vs. UDP Head-to-Head",
          headers: ["Feature", "TCP", "UDP"],
          rows: [
            ["Connection Type", "Connection-oriented (3-way handshake)", "Connectionless (0-RTT)"],
            ["Header Size", "20–60 bytes", "Fixed 8 bytes"],
            ["Reliability / Order", "Guaranteed (ACK, Retransmit, Seq)", "Best-effort (may drop/reorder)"],
            ["Boundaries", "Unstructured byte stream", "Preserves datagram boundaries"],
            ["Flow / Congestion Control", "Yes (Sliding Window + AIMD)", "None built-in"],
            ["Broadcast / Multicast", "No (Unicast 1-to-1 only)", "Yes"],
            ["Use Cases", "HTTP/1-2, SSH, SMTP, FTP", "DNS, DHCP, VoIP, Gaming, QUIC/HTTP3"]
          ]
        },
        examples: [
          {
            title: "Minimal UDP Echo Client in Python",
            description: "Sending a single connectionless datagram without `connect()`.",
            language: "python",
            code: `import socket
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.sendto(b"PING", ("127.0.0.1", 9999))
# Header size added by OS: 8 bytes UDP + 20 bytes IPv4 = 28 bytes total overhead`,
            output: `Datagram dispatched immediately with zero SYN handshake.`
          }
        ],
        complexity: {
          notes: "Fixed `8 B` header overhead; $O(1)$ per-packet stateless kernel dispatch."
        },
        prosCons: {
          advantages: [
            "Zero connection setup delay and minimal 8-byte header overhead",
            "No Head-of-Line blocking for real-time audio/video/gaming; supports broadcast/multicast"
          ],
          disadvantages: [
            "No built-in loss recovery, ordering, or congestion avoidance",
            "Spoofed source IPs enable **UDP Reflection/Amplification DDoS** attacks (`DNS`, `NTP`, `Memcached`)"
          ],
          useCases: [
            "DNS (53), DHCP (67/68), SNMP (161), VoIP/RTP, Online FPS Gaming, QUIC/HTTP3 (443)"
          ]
        },
        examPoints: [
          "UDP header is fixed at **8 bytes** (TCP min is **20 bytes**).",
          "UDP Checksum is **optional in IPv4** (all zeros) but **MANDATORY in IPv6**!",
          "**HTTP/3 (QUIC)** runs over **UDP**, implementing custom per-stream reliability in user space to defeat TCP Head-of-Line blocking."
        ],
        relatedConceptIds: ["cn-tcp", "cn-dns", "cn-dhcp", "cn-socket-programming"],
        quickRevision: [
          {
            id: "qr-cn-udp-1",
            type: "Comparison",
            question: "Why does live VoIP/WebRTC video calling use UDP instead of TCP?",
            answer: "In real-time audio/video, **late packets are useless**—TCP's retransmission stalls and Head-of-Line blocking cause jarring audio freezes, whereas UDP keeps playback smooth by skipping lost frames.",
            explanation: "Dropping 1% of 20 ms voice frames is barely audible, while pausing 300 ms for a TCP retransmission breaks conversation."
          },
          {
            id: "qr-cn-udp-2",
            type: "Technical",
            question: "What is the minimum and maximum size of a UDP header?",
            answer: "**Always exactly 8 bytes** (4 fields × 2 bytes each: SrcPort, DstPort, Length, Checksum).",
            explanation: "UDP has no options field, unlike TCP (20–60 B) or IPv4 (20–60 B)."
          }
        ]
      },
      {
        id: "cn-tcp-handshake",
        title: "TCP 3-Way Handshake (SYN → SYN-ACK → ACK)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "TCP Lifecycle",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "The **TCP 3-Way Handshake** (`SYN` → `SYN-ACK` → `ACK`) establishes a bidirectional TCP connection by synchronizing both peers' **Initial Sequence Numbers (ISNs)** and negotiating options (`MSS`, `Window Scale`, `SACK`) before any application payload flows.",
        whyItExists:
          "Both client and server must agree on randomized starting byte numbers (preventing stale segments from previous crashed connections or blind spoofing) and verify two-way reachability.",
        howItWorks:
          "1. **Step 1 (`SYN`)**: Client transitions `CLOSED → SYN_SENT` and sends `SYN` flag=1 with randomized `seq=100` (consumes **1 phantom sequence number**).\n2. **Step 2 (`SYN-ACK`)**: Server (`LISTEN → SYN_RCVD`) allocates TCB state, picks its own ISN `seq=300`, sets `SYN=1, ACK=1`, and acknowledges `ack=101` (`100 + 1`).\n3. **Step 3 (`ACK`)**: Client (`SYN_SENT → ESTABLISHED`) sends `ACK=1` with `seq=101, ack=301` (`300 + 1`). Server enters `ESTABLISHED`. (Client may piggyback HTTP data right on Step 3!).",
        keyDetails: [
          "**Phantom Seq Consumption**: Both `SYN` and `FIN` consume **1 sequence number** even when carrying `0` payload bytes!",
          "**Why 3 Steps (Not 2)?**: A 2-way handshake cannot verify that the *client* actually received the server's `ISN` (`seq=300`) or prevent delayed duplicate `SYN`s from leaving half-open zombie connections.",
          "**SYN Flood Attack**: Flooding Step 1 (`SYN`) with spoofed IPs fills the server's `SYN_RCVD` backlog; defended by **SYN Cookies**."
        ],
        workedExample: {
          title: "Establishing Client (`ISN=100`) ↔ Server (`ISN=300`) Connection",
          scenario:
            "Client starts with `ISN = 100` and initiates TCP connection to Server (`ISN = 300`).",
          expectedOutcome:
            "1) Client → Server: `SYN seq=100`. 2) Server → Client: `SYN-ACK seq=300 ack=101`. 3) Client → Server: `ACK seq=101 ack=301`. Next data byte sent by Client starts at `seq=101`; Server at `seq=301`."
        },
        visual: {
          title: "TCP 3-Way Handshake Sequence Diagram",
          caption: "SYN and SYN-ACK each consume 1 sequence number (100→101 and 300→301) before ESTABLISHED.",
          spec: {
            kind: "sequence",
            actors: ["Client (ISN=100)", "Server (ISN=300)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "SYN seq=100", note: "Client: SYN_SENT", tone: "accent" },
              { step: 2, from: 1, to: 0, label: "SYN-ACK seq=300 ack=101", note: "Server: SYN_RCVD", tone: "warn" },
              { step: 3, from: 0, to: 1, label: "ACK seq=101 ack=301", note: "Both: ESTABLISHED", tone: "success" }
            ]
          },
          components: [
            { label: "SYN seq=100", desc: "Client advertises ISN=100 and MSS/Window options; enters SYN_SENT." },
            { label: "SYN-ACK seq=300 ack=101", desc: "Server confirms receipt of 100 (+1=101) and declares its own ISN=300." },
            { label: "ACK seq=101 ack=301", desc: "Client confirms server ISN=300 (+1=301); connection is now ESTABLISHED." }
          ],
          walkthroughSteps: [
            "Step 1: Client sends SYN seq=100; server reserves backlog slot and moves LISTEN → SYN_RCVD.",
            "Step 2: Server replies SYN-ACK seq=300 ack=101, proving client→server reachability and sending server ISN.",
            "Step 3: Client replies ACK seq=101 ack=301, proving server→client reachability; both enter ESTABLISHED."
          ]
        },
        examples: [
          {
            title: "Observing 3-Way Handshake in `tcpdump`",
            description: "Flags `[S]`, `[S.]`, and `[.]` in real packet capture.",
            language: "text",
            code: `10:00:01.000 IP 10.0.0.5.54321 > 93.184.216.34.80: Flags [S], seq 100, win 64240
10:00:01.020 IP 93.184.216.34.80 > 10.0.0.5.54321: Flags [S.], seq 300, ack 101, win 65160
10:00:01.021 IP 10.0.0.5.54321 > 93.184.216.34.80: Flags [.], seq 101, ack 301, win 502`,
            output: `[S] = SYN, [S.] = SYN-ACK, [.] = ACK. Setup cost = 1 RTT (20 ms) before data.`
          }
        ],
        complexity: {
          notes: "Connection establishment costs `1 RTT` (1.5 RTTs before server sees Step 3 ACK; client can send data immediately on Step 3 in `1 RTT`)."
        },
        prosCons: {
          advantages: [
            "Synchronizes bidirectional ISNs and negotiates MSS/SACK/Window Scale cleanly",
            "Protects against delayed duplicate SYN packets from old sessions"
          ],
          disadvantages: [
            "Adds 1 full RTT latency before short HTTP/TLS transactions can begin (1 RTT TCP + 1–2 RTT TLS)",
            "Stateful `SYN_RCVD` allocation enables SYN Flood DoS attacks unless SYN Cookies are enabled"
          ],
          useCases: [
            "Every TCP connection (`HTTP/HTTPS`, `SSH`, `DB`, `SMTP`)"
          ]
        },
        examPoints: [
          "Even though `SYN` carries **0 bytes** of user data, it consumes **1 sequence number** (`ack = seq + 1`).",
          "Server state during Step 2 is **`SYN_RCVD`**; **SYN Cookies** defend against SYN Floods by encoding state into the server ISN (`seq`) instead of allocating RAM.",
          "Client enters **`ESTABLISHED`** right after sending the 3rd `ACK`."
        ],
        relatedConceptIds: ["cn-tcp", "cn-tcp-termination", "cn-tls-ssl"],
        quickRevision: [
          {
            id: "qr-cn-hs-1",
            type: "Output-Based",
            question: "During a TCP 3-way handshake, Client sends `SYN seq=4500`, Server sends `SYN-ACK seq=9000 ack=X`, and Client sends `ACK seq=Y ack=Z`. Find `X, Y, Z`.",
            answer: "**`X = 4501`, `Y = 4501`, `Z = 9001`**.",
            explanation: "Both `SYN` flags consume 1 sequence number (`4500+1=4501`, `9000+1=9001`)."
          },
          {
            id: "qr-cn-hs-2",
            type: "Conceptual",
            question: "Why does a pure `ACK` (Step 3) with 0 payload bytes NOT increment the sequence number on the next data packet?",
            answer: "Only `SYN`, `FIN`, and actual payload bytes consume sequence space; **pure ACKs consume 0 sequence numbers**.",
            explanation: "So after sending `ACK seq=101 ack=301`, the client's first payload segment still begins at `seq=101`."
          }
        ]
      },
      {
        id: "cn-tcp-termination",
        title: "TCP 4-Way Connection Termination (FIN-ACK & TIME_WAIT)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "TCP Lifecycle",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**TCP 4-Way Termination** gracefully closes a full-duplex TCP session independently in each direction (`FIN` → `ACK`, then `FIN` → `ACK`), ensuring all in-flight segments are delivered before the active closer enters **`TIME_WAIT`** (`2 × MSL`).",
        whyItExists:
          "Because TCP is full-duplex, one side (`Client`) may finish sending data while the other (`Server`) still has response bytes to flush (**half-close**), requiring separate `FIN` closures for each direction.",
        howItWorks:
          "1. **Step 1 (`FIN` from Active Closer)**: Client sends `FIN seq=500` (`ESTABLISHED → FIN_WAIT_1`).\n2. **Step 2 (`ACK` from Passive Closer)**: Server confirms `ACK ack=501` (`ESTABLISHED → CLOSE_WAIT`). Client moves `FIN_WAIT_1 → FIN_WAIT_2`. **Half-close state**: Server can still send remaining data!\n3. **Step 3 (`FIN` from Passive Closer)**: When Server finishes sending, it sends `FIN seq=900 ack=501` (`CLOSE_WAIT → LAST_ACK`).\n4. **Step 4 (`ACK` & `TIME_WAIT`)**: Client confirms `ACK seq=501 ack=901` and enters **`TIME_WAIT`** for **`2 × MSL`** (Maximum Segment Lifetime, ~60–120s) before `CLOSED`, while Server enters `CLOSED` immediately upon receiving Step 4.",
        keyDetails: [
          "**Why 4 Steps (vs 3)?**: `FIN` only closes *outbound* writing; Server's `ACK` (Step 2) and Server's own `FIN` (Step 3) are separate unless Server has zero remaining data to send (piggybacked 3-way `FIN-ACK`).",
          "**Why `TIME_WAIT` (`2 × MSL`) Exists**: 1) Ensures the final `ACK` isn't lost (if lost, Server resends `FIN`), and 2) lets stray old packets expire from the network before reusing the same 4-tuple port!",
          "**`CLOSE_WAIT` Leak Bug**: Seeing thousands of sockets stuck in `CLOSE_WAIT` means application code forgot to call `socket.close()`!"
        ],
        workedExample: {
          title: "Graceful 4-Way Teardown (`Client seq=500`, `Server seq=900`)",
          scenario:
            "Client has sent bytes up to `499` (next `seq=500`) and calls `close()`. Server's next `seq=900`.",
          expectedOutcome:
            "1) Client → Server: `FIN seq=500` (`FIN_WAIT_1`). 2) Server → Client: `ACK ack=501` (`CLOSE_WAIT` / `FIN_WAIT_2`). 3) Server → Client: `FIN seq=900 ack=501` (`LAST_ACK`). 4) Client → Server: `ACK seq=501 ack=901` (Client enters `TIME_WAIT` 2×MSL; Server `CLOSED`)."
        },
        visual: {
          title: "TCP 4-Way FIN-ACK Connection Termination Sequence",
          caption: "Active closer (Client) finishes in TIME_WAIT (2×MSL); Passive closer (Server) passes through CLOSE_WAIT.",
          spec: {
            kind: "sequence",
            actors: ["Client (Active Closer)", "Server (Passive Closer)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "FIN seq=500", note: "Client: FIN_WAIT_1", tone: "warn" },
              { step: 2, from: 1, to: 0, label: "ACK ack=501", note: "Server: CLOSE_WAIT | Client: FIN_WAIT_2", tone: "accent" },
              { step: 3, from: 1, to: 0, label: "FIN seq=900 ack=501", note: "Server: LAST_ACK", tone: "warn" },
              { step: 4, from: 0, to: 1, label: "ACK seq=501 ack=901", note: "Client: TIME_WAIT (2×MSL) → CLOSED", tone: "success" }
            ]
          },
          components: [
            { label: "Half-Close (Steps 2–3)", desc: "Client stops sending, while Server flushes any remaining buffered data." },
            { label: "TIME_WAIT (2×MSL)", desc: "Held by the side that sent the FIRST FIN (active closer)." }
          ],
          walkthroughSteps: [
            "Step 1: Client initiates close with FIN seq=500 (consumes 1 sequence number).",
            "Step 2: Server ACKs 501 (entering CLOSE_WAIT); Client enters FIN_WAIT_2 awaiting server's FIN.",
            "Step 3: Server finishes writing and sends FIN seq=900 ack=501 (LAST_ACK).",
            "Step 4: Client sends ACK ack=901 and waits 2×MSL in TIME_WAIT so stray packets expire and lost ACKs can be retransmitted."
          ]
        },
        examples: [
          {
            title: "Diagnosing `TIME_WAIT` vs. `CLOSE_WAIT` in Production",
            description: "Counting TCP socket states via `ss`.",
            language: "bash",
            code: `$ ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c`,
            output: `  142 TIME-WAIT    # Normal active-close sockets expiring after 2*MSL
    0 CLOSE-WAIT   # Non-zero growing count indicates app forgot socket.close()!`
          }
        ],
        complexity: {
          notes: "Costs `2 RTTs` (or `1.5 RTTs` before active close completes) plus `2 × MSL` (`~60s` on Linux) port hold on the active closer."
        },
        prosCons: {
          advantages: [
            "Zero data loss on teardown; supports clean half-close semantics (`shutdown(SHUT_WR)`)",
            "`TIME_WAIT` protects new connections on the same port from zombie packets"
          ],
          disadvantages: [
            "High-churn servers doing active closes can exhaust ephemeral ports in `TIME_WAIT` without `SO_REUSEADDR`"
          ],
          useCases: [
            "Graceful HTTP/1.1 connection close, database connection pool teardown"
          ]
        },
        examPoints: [
          "Like `SYN`, **`FIN` consumes 1 sequence number** (`FIN seq=500` → `ACK=501`).",
          "Which side enters **`TIME_WAIT`**? The **active closer** (whichever peer sent the **first `FIN`**), for **`2 × MSL`**!",
          "Sockets stuck in **`CLOSE_WAIT`** indicate a local application bug (OS received remote `FIN`, waiting for local app to call `close()`)."
        ],
        relatedConceptIds: ["cn-tcp-handshake", "cn-tcp", "cn-socket-programming"],
        quickRevision: [
          {
            id: "qr-cn-term-1",
            type: "Technical",
            question: "Give the two exact reasons TCP enforces a `2 × MSL` `TIME_WAIT` state after sending the final `ACK`.",
            answer: "1) To retransmit the final `ACK` if it gets lost and the peer resends `FIN`; 2) to ensure all delayed duplicate segments from the old connection expire before the port tuple is reused.",
            explanation: "Both protect data integrity across consecutive connections on the same 4-tuple."
          },
          {
            id: "qr-cn-term-2",
            type: "Scenario",
            question: "A Java microservice logs `Too many open files` and `ss` shows 15,000 sockets in `CLOSE_WAIT`. Whose fault is it: the remote client or the Java microservice?",
            answer: "The **local Java microservice**.",
            explanation: "`CLOSE_WAIT` means the remote peer already sent `FIN` and the OS is waiting for the local Java process to call `.close()` on those sockets."
          }
        ]
      },
      {
        id: "cn-flow-control",
        title: "TCP Flow Control & Sliding Window (`rwnd`)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Windowing & Throughput",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**TCP Flow Control** prevents a fast sender from overflowing a slow receiver's finite OS socket buffer by having the receiver advertise its remaining free buffer space (**`rwnd`**, Receive Window) in every ACK, restricting **unacknowledged bytes in flight** via a **Sliding Window**.",
        whyItExists:
          "Without flow control (or with Stop-and-Wait sending 1 packet per RTT), either the receiver drops packets from buffer overflow or bandwidth utilization collapses to a tiny fraction on high-latency links.",
        howItWorks:
          "1. **Stop-and-Wait vs. Sliding Window**: Stop-and-Wait sends 1 packet per RTT (utilization $\\frac{T_{\\text{trans}}}{T_{\\text{trans}} + 2 T_{\\text{prop}}}$). Sliding Window pipelines up to $W$ bytes continuously (`UnACKed Bytes = LastByteSent - LastByteAcked <= rwnd`).\n2. **Dynamic `rwnd` Feedback**: $\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteReadByApp})$.\n3. **Window Slides Forward**: When an ACK arrives advancing `LastByteAcked` and reporting new `rwnd`, the window's left edge slides right, freeing new send capacity.\n4. **Zero-Window Probing**: If `rwnd = 0` (app stopped reading), sender pauses and sends tiny **1-byte Zero-Window Probes** periodically so deadlocks cannot occur if the later `rwnd > 0` update is lost.",
        keyDetails: [
          "**Flow Control vs. Congestion Control**: Flow Control (`rwnd`) protects the **receiver's RAM buffer**; Congestion Control (`cwnd`) protects **intermediate routers/links**! Effective send limit $= \\min(\\text{cwnd}, \\text{rwnd})$.",
          "**Bandwidth-Delay Product (BDP)**: To saturate a link of rate $R$ and round-trip time $\\text{RTT}$, window must satisfy $W \\ge R \\times \\text{RTT}$!",
          "**Window Scaling (`RFC 7323`)**: Standard 16-bit `rwnd` caps at `65,535 B` (~64 KB); Window Scale shifts it up to `1 GB` for high-speed WANs."
        ],
        workedExample: {
          title: "Sliding Window Progression & Bandwidth-Delay Product",
          scenario:
            "Receiver has a `4,000-byte` buffer (`rwnd = 4000`, `MSS = 1000 B`). Sender transmits Seg 1 (`seq=1..1000`), Seg 2 (`1001..2000`), Seg 3 (`2001..3000`). Receiver's app hasn't read yet, so it ACKs `ack=2001` (`Seg 1` only) with `rwnd = 2000` (buffer holds Seg 2 & 3 = 2000B? Wait: if Seg 1 is ACKed and buffered unread, free buffer = `4000 - 3000 = 1000`, or if Seg 1 read, `rwnd=2000`). Suppose app read Seg 1 (`1000 B`), while Seg 2 & 3 sit buffered (`2000 B`): `rwnd = 2000`.",
          expectedOutcome:
            "UnACKed in-flight after Seg 1 ACKed is `2000 B` (Seg 2 & 3). Since `rwnd = 2000` allows `2000 B` *past* `ack=2001`, effective ceiling is byte `2001 + 2000 - 1 = 4000` — Sender may send nothing further until `ack` advances or `rwnd` grows! Wait: `LastByteSent (3000) - LastByteAcked (2000) = 1000`... Let's keep byte math crystal clear: `ack=2001` means bytes `1..2000` are ACKed (`LastByteAcked = 2000`). Only Seg 3 (`2001..3000`, `1000 B`) is unACKed! With `rwnd = 2000`, sender can immediately transmit Seg 4 (`3001..4000`), bringing unACKed to `2000 B <= rwnd`."
        },
        visual: {
          title: "TCP Sliding Window & `rwnd` Buffer Mechanics",
          caption: "Left edge slides forward on ACK (ack=2001); allowed send ceiling = LastByteAcked + rwnd.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "1–1000", value: "ACKed & Read", highlight: "dim" },
              { index: "1001–2000", value: "ACKed (1000B)", highlight: "success" },
              { index: "2001–3000", value: "Sent, UnACKed", highlight: "warn" },
              { index: "3001–4000", value: "Allowed (rwnd=2000)", highlight: "accent" },
              { index: "4001–5000", value: "Blocked (> rwnd)", highlight: "dim" }
            ],
            pointers: [
              { label: "ack=2001", cellIndex: 2, color: "success" },
              { label: "Window End", cellIndex: 3, color: "accent" }
            ],
            bracket: { from: 2, to: 3, label: "Usable Sliding Window = 2,000 Bytes (rwnd)" }
          },
          components: [
            { label: "ACKed Bytes (1–2000)", desc: "Confirmed received; left window edge moved past 2000." },
            { label: "In-Flight UnACKed (2001–3000)", desc: "Consumes 1,000 B of the 2,000 B advertised rwnd." },
            { label: "Remaining Send Credit (3001–4000)", desc: "Sender can transmit 1,000 more bytes immediately." }
          ],
          walkthroughSteps: [
            "Step 1: Bytes 1–2000 are acknowledged (ack=2001), sliding the window's left edge to byte 2001.",
            "Step 2: Bytes 2001–3000 are already sent and in flight (1,000 B unacknowledged).",
            "Step 3: Receiver advertises rwnd=2000, giving ceiling 2000+2000=4000; sender sends 3001–4000 and stops at 4000."
          ]
        },
        examples: [
          {
            title: "Bandwidth-Delay Product (BDP) Window Sizing",
            description: "Why 64 KB default TCP window throttles a 1 Gbps transcontinental link.",
            language: "python",
            code: `bw_bps = 1_000_000_000  # 1 Gbps
rtt_s = 0.080           # 80 ms RTT
bdp_bytes = (bw_bps * rtt_s) / 8
max_64k_throughput_mbps = (65535 * 8 / rtt_s) / 1e6
print(f"Required Window (BDP) = {bdp_bytes/1e6:.2f} MB")
print(f"Without Window Scaling (64KB cap): {max_64k_throughput_mbps:.2f} Mbps!")`,
            output: `Required Window (BDP) = 10.00 MB
Without Window Scaling (64KB cap): 6.55 Mbps!`
          }
        ],
        complexity: {
          notes: "Optimal pipelining requires $W \\ge \\text{BDP} = R \\times \\text{RTT}$; link utilization $= \\min\\left(1, \\frac{W}{R \\cdot (\\text{RTT} + L/R)}\\right)$."
        },
        prosCons: {
          advantages: [
            "Pipelining achieves up to 100% link utilization even across high-latency WANs",
            "Guarantees slow receivers never drop segments due to socket buffer overflow"
          ],
          disadvantages: [
            "Silly Window Syndrome (sending tiny 1-byte segments) if Nagle/Clark algorithms aren't applied"
          ],
          useCases: [
            "All TCP streams, high-throughput file/video transfers requiring TCP Window Scaling"
          ]
        },
        examPoints: [
          "**Flow Control (`rwnd`)** = **end-to-end** protection of the **receiver's buffer**; **Congestion Control (`cwnd`)** = protection of the **network/routers**.",
          "Maximum unacknowledged data in flight $= \\min(\\mathbf{cwnd}, \\mathbf{rwnd})$.",
          "**Bandwidth-Delay Product (`BDP = Bandwidth × RTT`)** determines the minimum window size needed for 100% link utilization."
        ],
        relatedConceptIds: ["cn-congestion-control", "cn-tcp", "cn-data-link-framing-crc"],
        quickRevision: [
          {
            id: "qr-cn-flow-1",
            type: "Output-Based",
            question: "A 100 Mbps link has `RTT = 40 ms`. What is the minimum TCP window size (in bytes) required to achieve 100% link utilization?",
            answer: "**500,000 bytes (500 KB)**.",
            explanation: "$\\text{BDP} = 100 \\times 10^6\\text{ bps} \\times 0.04\\text{ s} = 4,000,000\\text{ bits} = 500,000\\text{ bytes}$."
          },
          {
            id: "qr-cn-flow-2",
            type: "Comparison",
            question: "How does TCP avoid deadlock if a receiver advertises `rwnd = 0` and its later `rwnd = 4096` update packet gets dropped?",
            answer: "The sender runs a **Persist Timer** and periodically sends **1-byte Zero-Window Probes** forcing the receiver to reply with its current `rwnd`.",
            explanation: "Pure ACKs aren't acknowledged in TCP, so without probes an updated window packet loss would hang forever."
          }
        ]
      },
      {
        id: "cn-congestion-control",
        title: "TCP Congestion Control (Slow Start, AIMD & Fast Recovery)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Congestion Control",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**TCP Congestion Control** dynamically probes available network bottleneck capacity via a sender-maintained **Congestion Window (`cwnd`)** and **Slow Start Threshold (`ssthresh`)**, doubling `cwnd` exponentially during **Slow Start**, growing linearly during **Congestion Avoidance (AIMD)**, and backing off on packet loss.",
        whyItExists:
          "Even if the receiver has a huge `rwnd`, thousands of senders blasting at full line rate would overflow intermediate router queues, causing massive packet loss and **congestion collapse**.",
        howItWorks:
          "1. **Slow Start (`cwnd < ssthresh`)**: Starts small (`cwnd = 1–10 MSS`) and increases `cwnd` by `+1 MSS` for *every ACK received* → **doubles `cwnd` every RTT** (exponential growth: `1 → 2 → 4 → 8 ...`).\n2. **Congestion Avoidance / AIMD (`cwnd >= ssthresh`)**: Switches to linear **Additive Increase**: `+1 MSS` per full **RTT** (`cwnd += MSS * (MSS / cwnd)` per ACK).\n3. **Loss Reaction (Multiplicative Decrease)**:\n   - **Severe Loss (RTO Timeout)**: Set `ssthresh = cwnd / 2`, crash `cwnd = 1 MSS`, restart **Slow Start**!\n   - **Mild Loss (3 Duplicate ACKs — TCP Reno)**: **Fast Retransmit + Fast Recovery**: set `ssthresh = cwnd / 2`, set `cwnd = ssthresh` (halved, NOT reset to 1!), and continue linear AIMD!",
        keyDetails: [
          "**Sawtooth Pattern**: AIMD (`Additive Increase, Multiplicative Decrease`) produces the classic TCP throughput sawtooth.",
          "**Tahoe vs. Reno**: **TCP Tahoe** drops `cwnd = 1` on *both* Timeout and 3-Dup-ACK; **TCP Reno** drops `cwnd = cwnd/2` on 3-Dup-ACK (Fast Recovery) and `cwnd = 1` only on Timeout.",
          "**Modern Algorithms**: Linux uses **CUBIC** (cubic growth for high-BDP links) and **BBR** (model-based pacing RTT/bottleneck bandwidth rather than loss)."
        ],
        workedExample: {
          title: "Tracing TCP Reno `cwnd` Across 10 RTTs (`ssthresh=8`, Loss at RTT 6)",
          scenario:
            "Initial `cwnd = 1 MSS`, `ssthresh = 8 MSS`. Suppose **3 Duplicate ACKs** occur when `cwnd = 10 MSS` (RTT 6).",
          expectedOutcome:
            "RTT 1: `1` → RTT 2: `2` → RTT 3: `4` → RTT 4: `8` (hits `ssthresh` → enters AIMD!) → RTT 5: `9` → RTT 6: `10` (3 Dup ACKs!). Reno sets `ssthresh = 10/2 = 5`, `cwnd = 5` (Fast Recovery) → RTT 7: `6` → RTT 8: `7`..."
        },
        visual: {
          title: "TCP Reno Congestion Window (`cwnd`) Phases: Slow Start → AIMD → Fast Recovery",
          caption: "Exponential Slow Start up to ssthresh=8, linear AIMD to 10, then halving to 5 on 3 Duplicate ACKs.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Slow Start (RTT 1–4): Exponential 2×/RTT",
                statusNote: "cwnd < ssthresh (8 MSS)",
                cells: [
                  { label: "RTT1: 1", highlight: "accent" },
                  { label: "RTT2: 2", highlight: "accent" },
                  { label: "RTT3: 4", highlight: "accent" },
                  { label: "RTT4: 8 (=ssthresh)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Congestion Avoidance / AIMD (RTT 5–6): +1/RTT",
                statusNote: "Linear probing until 3 Dup ACKs at cwnd=10",
                cells: [
                  { label: "RTT5: 9", highlight: "success" },
                  { label: "RTT6: 10 (3-Dup-ACK!)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Fast Recovery (TCP Reno) → Linear Resume",
                statusNote: "ssthresh = 10/2 = 5 | cwnd = 5 (NOT 1!)",
                cells: [
                  { label: "Recover: 5", highlight: "accent" },
                  { label: "RTT7: 6", highlight: "success" },
                  { label: "RTT8: 7", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Slow Start (1→2→4→8)", desc: "Actually doubles rapidly every RTT until reaching ssthresh." },
            { label: "AIMD (8→9→10)", desc: "Carefully probes +1 MSS per RTT once near capacity." },
            { label: "3-Dup-ACK vs Timeout", desc: "3-Dup-ACK halves cwnd (Reno); Timeout crashes cwnd back to 1!" }
          ],
          walkthroughSteps: [
            "Step 1: cwnd doubles each RTT (1, 2, 4, 8) during Slow Start until hitting ssthresh=8.",
            "Step 2: Above ssthresh, AIMD adds +1 MSS per RTT (9, 10) until 3 Duplicate ACKs signal a mild packet drop.",
            "Step 3: TCP Reno halves ssthresh=5 and cwnd=5 (avoiding Slow Start), resuming linear +1/RTT growth."
          ]
        },
        comparisonTable: {
          title: "TCP Tahoe vs. TCP Reno Reaction to Loss",
          headers: ["Loss Signal", "TCP Tahoe", "TCP Reno"],
          rows: [
            ["3 Duplicate ACKs (Mild Loss)", "ssthresh = cwnd/2, cwnd = 1 (Slow Start)", "ssthresh = cwnd/2, cwnd = ssthresh (Fast Recovery)"],
            ["RTO Timeout (Severe Loss)", "ssthresh = cwnd/2, cwnd = 1 (Slow Start)", "ssthresh = cwnd/2, cwnd = 1 (Slow Start)"]
          ]
        },
        examples: [
          {
            title: "Simulating TCP Reno vs. Tahoe Window Evolution",
            description: "Printing `cwnd` across RTTs with a 3-Dup-ACK event.",
            language: "python",
            code: `cwnd, ssthresh = 1, 8
for rtt in range(1, 9):
    print(f"RTT {rtt}: cwnd={cwnd}, ssthresh={ssthresh}")
    if rtt == 6:  # 3 Dup ACKs at cwnd=10
        ssthresh = max(2, cwnd // 2)
        cwnd = ssthresh  # Reno Fast Recovery
    elif cwnd < ssthresh:
        cwnd *= 2
    else:
        cwnd += 1`,
            output: `RTT 1: cwnd=1, ssthresh=8
RTT 2: cwnd=2, ssthresh=8
RTT 3: cwnd=4, ssthresh=8
RTT 4: cwnd=8, ssthresh=8
RTT 5: cwnd=9, ssthresh=8
RTT 6: cwnd=10, ssthresh=8
RTT 7: cwnd=5, ssthresh=5
RTT 8: cwnd=6, ssthresh=5`
          }
        ],
        complexity: {
          notes: "AIMD converges to **max-min fairness** across competing flows sharing a bottleneck link."
        },
        prosCons: {
          advantages: [
            "Distributed self-regulation prevents Internet-wide congestion collapse without router signaling",
            "AIMD shares bottleneck bandwidth fairly among competing TCP connections"
          ],
          disadvantages: [
            "Loss-based TCP fills router buffers until drop (**Bufferbloat**), spiking latency",
            "Wireless bit-errors look like congestion loss, falsely halving TCP throughput"
          ],
          useCases: [
            "All Internet TCP traffic (Reno, CUBIC, BBR) and QUIC congestion controllers"
          ]
        },
        examPoints: [
          "Despite its name, **Slow Start** grows **exponentially** (`2×` per RTT), whereas **Congestion Avoidance** grows **linearly** (`+1 MSS` per RTT).",
          "**Timeout** → `cwnd = 1 MSS` (both Tahoe and Reno). **3 Duplicate ACKs** → `cwnd = cwnd / 2` in **Reno**, vs. `cwnd = 1` in **Tahoe**!",
          "Effective transmission window is always **`min(cwnd, rwnd)`**."
        ],
        relatedConceptIds: ["cn-flow-control", "cn-tcp", "cn-tcp-handshake"],
        quickRevision: [
          {
            id: "qr-cn-cong-1",
            type: "Output-Based",
            question: "A TCP **Reno** sender has `cwnd = 16 KB` (`MSS = 1 KB`, `ssthresh = 12 KB`) when **3 Duplicate ACKs** arrive. What are the new `ssthresh` and `cwnd`?",
            answer: "`ssthresh = 8 KB`, `cwnd = 8 KB` (or `8 + 3 = 11 KB` during dup-ACK inflation, settling at `8 KB` upon new ACK).",
            explanation: "In Reno Fast Recovery, `ssthresh` is halved to `16/2 = 8 KB` and `cwnd` drops to `ssthresh` (`8 KB`), skipping Slow Start."
          },
          {
            id: "qr-cn-cong-2",
            type: "Output-Based",
            question: "What if an **RTO Timeout** occurs instead at `cwnd = 16 KB`?",
            answer: "`ssthresh = 8 KB`, **`cwnd = 1 MSS (1 KB)`**.",
            explanation: "A timeout implies severe congestion (no ACKs arriving at all), resetting `cwnd` all the way to `1 MSS` to restart Slow Start."
          }
        ]
      }
    ]
  },
  {
    id: "cn-t-app-security",
    title: "7. Application Protocols, Network Defense & Socket Programming",
    moduleId: "cn-mod-app",
    moduleTitle: "Module 4 · Application Protocols, Network Defense & Sockets",
    summary:
      "DNS name resolution, DHCP DORA leases, HTTP/HTTPS, FTP dual-channel, SMTP/POP3/IMAP email, TLS 1.3 security, Firewalls, Proxies, NAT/PAT, VPN tunnels, and POSIX Socket lifecycle.",
    concepts: [
      {
        id: "cn-dns",
        title: "DNS (Domain Name System — Recursive & Iterative Resolution)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Core Network Services",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**DNS (Port 53)** is a globally distributed hierarchical naming database that translates human-readable domain names (`www.revizo.in`) into IP addresses (`A` for IPv4, `AAAA` for IPv6) and service records (`MX`, `CNAME`, `TXT`, `NS`) via cached **Recursive** and **Iterative** lookups.",
        whyItExists:
          "Memorizing 32-bit IPv4 or 128-bit IPv6 addresses is impossible for humans, and a single flat `hosts.txt` file could never scale to billions of domains.",
        howItWorks:
          "1. **UDP vs. TCP Port 53**: Standard DNS queries/replies use fast **UDP Port 53**; **TCP Port 53** is used when responses exceed `512 B` (or EDNS0 limit) and for **Zone Transfers (`AXFR`)**.\n2. **Resolution Walk**: Browser checks OS cache → sends **Recursive Query** to ISP/Resolver (`8.8.8.8`). If uncached, Resolver performs **Iterative Queries**: Root (`.`) → TLD (`.com`) → Authoritative Name Server (`example.com`), returning referrals (`NS`) until the Authoritative server returns the IP.\n3. **Caching & TTL**: Every DNS record carries a **TTL** (e.g., `300s`); resolvers cache answers locally so repeated lookups return in `<1 ms`.",
        keyDetails: [
          "**Key Record Types**: **`A`** (IPv4), **`AAAA`** (IPv6), **`CNAME`** (Alias → Canonical Name), **`MX`** (Mail Server), **`NS`** (Name Server), **`PTR`** (Reverse IP → Hostname), **`TXT`** (SPF/DKIM verification).",
          "**Recursive vs. Iterative**: Stub client → Local Resolver = **Recursive** (resolver must fetch final answer); Resolver → Root/TLD/Auth = **Iterative** (each returns a referral if it doesn't own the zone).",
          "**13 Root Server Clusters**: Named `a.root-servers.net` through `m.root-servers.net` (anycasted globally across hundreds of sites)."
        ],
        workedExample: {
          title: "Resolving `api.example.com` From Scratch (Cold Cache)",
          scenario:
            "Laptop queries its local Recursive Resolver (`1.1.1.1`) for `api.example.com` (`A` record) with empty caches.",
          expectedOutcome:
            "1) Client → Resolver (Recursive). 2) Resolver → Root `.` (returns `.com` TLD NS). 3) Resolver → `.com` TLD (returns `ns1.example.com`). 4) Resolver → `ns1.example.com` (returns `93.184.216.34`, `TTL=300s`). 5) Resolver caches & replies to Client."
        },
        visual: {
          title: "DNS Recursive (Client→Resolver) & Iterative (Resolver→Hierarchy) Lookup",
          caption: "Client delegates full resolution to 1.1.1.1, which walks Root → .com TLD → Authoritative server.",
          spec: {
            kind: "sequence",
            actors: ["Client", "Resolver (1.1.1.1)", "Root (.)", ".com TLD", "Auth (example.com)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Recursive: api.example.com?", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "Iterative: api.example.com?", tone: "warn" },
              { step: 3, from: 2, to: 1, label: "Referral: ask .com TLD", tone: "dim" },
              { step: 4, from: 1, to: 3, label: "Iterative: api.example.com?", tone: "warn" },
              { step: 5, from: 3, to: 1, label: "Referral: ask ns1.example.com", tone: "dim" },
              { step: 6, from: 1, to: 4, label: "Iterative: api.example.com?", tone: "accent" },
              { step: 7, from: 4, to: 1, label: "Answer: A = 93.184.216.34 (TTL=300)", tone: "success" },
              { step: 8, from: 1, to: 0, label: "Answer: 93.184.216.34", tone: "success" }
            ]
          },
          components: [
            { label: "Recursive Stub Query", desc: "Client waits passively for the final IP answer." },
            { label: "Iterative Hierarchy", desc: "Root and TLD point downward via NS referrals without doing extra work." },
            { label: "TTL Cache", desc: "Resolver stores `.com` NS and `93.184.216.34` for subsequent clients." }
          ],
          walkthroughSteps: [
            "Step 1: Browser asks configured Recursive Resolver 1.1.1.1 for api.example.com.",
            "Step 2: On cache miss, 1.1.1.1 queries Root (.), gets .com referral, queries .com TLD, gets Authoritative referral.",
            "Step 3: Authoritative server returns A=93.184.216.34; resolver caches it for TTL=300s and answers Client."
          ]
        },
        examples: [
          {
            title: "Querying DNS Records with `dig`",
            description: "Inspecting A, AAAA, and MX records.",
            language: "bash",
            code: `$ dig +short example.com A
$ dig +short example.com AAAA`,
            output: `93.184.216.34
2606:2800:21f:cb07:6820:80da:af6b:8b2c`
          }
        ],
        complexity: {
          notes: "Cold resolution takes $O(\\text{depth}) \\approx 3\\text{–}4$ RTTs; cached hits resolve in $O(1)$ (<1 ms local or 1 RTT to ISP)."
        },
        prosCons: {
          advantages: [
            "Decentralized zone delegation scales to hundreds of millions of domains with aggressive TTL caching"
          ],
          disadvantages: [
            "Plaintext DNS leaks browsing history and can be spoofed without **DNSSEC** or **DoH/DoT** (DNS over HTTPS/TLS)",
            "TTL propagation delays stale updates during emergency failovers"
          ],
          useCases: [
            "Every web request, email routing (`MX`), service discovery (`SRV`), CDN geo-routing"
          ]
        },
        examPoints: [
          "DNS runs on **Port 53**: **UDP** for standard queries, **TCP** for large replies (`>512 B`) and **Zone Transfers (`AXFR`)**.",
          "**`A`** = IPv4, **`AAAA`** = IPv6, **`CNAME`** = alias, **`MX`** = mail server, **`PTR`** = reverse lookup (`IP → Name`).",
          "Host → Local DNS is **Recursive**; Local DNS → Root/TLD/Auth is **Iterative**."
        ],
        relatedConceptIds: ["cn-udp", "cn-http", "cn-https", "cn-smtp"],
        quickRevision: [
          {
            id: "qr-cn-dns-1",
            type: "Technical",
            question: "When does DNS switch from UDP Port 53 to TCP Port 53?",
            answer: "During **Zone Transfers (`AXFR`)** or when a DNS response exceeds the UDP payload limit (classic `512 bytes`, indicated by the `TC` Truncated flag).",
            explanation: "TCP handles arbitrary multi-packet responses reliably for large DNSSEC/TXT payloads and database replication."
          },
          {
            id: "qr-cn-dns-2",
            type: "Technical",
            question: "Which DNS record maps an IP address back to a hostname, and which maps a domain to its mail server?",
            answer: "**`PTR`** maps IP → hostname (reverse lookup); **`MX`** maps domain → mail server.",
            explanation: "Reverse DNS (`in-addr.arpa`) uses `PTR`, while SMTP checks `MX` records."
          }
        ]
      },
      {
        id: "cn-dhcp",
        title: "DHCP (Dynamic Host Configuration Protocol — DORA)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Network Services",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**DHCP (RFC 2131)** automates IP host provisioning over **UDP ports 67 (server) and 68 (client)** using a 4-step **DORA** (`Discover → Offer → Request → Acknowledge`) handshake to lease an IPv4 address, Subnet Mask, Default Gateway, and DNS servers.",
        whyItExists:
          "Manually typing IPs, masks, and gateways on every roaming laptop or phone across coffee shops and offices is error-prone and unscalable.",
        howItWorks:
          "1. **D — `DHCPDISCOVER` (Broadcast)**: Client has no IP yet (`Src: 0.0.0.0:68`, `Dst: 255.255.255.255:67`) and broadcasts looking for any DHCP server.\n2. **O — `DHCPOFFER`**: Server(s) reply offering an available pool IP (e.g., `192.168.1.50/24`) + lease time.\n3. **R — `DHCPREQUEST` (Broadcast)**: Client accepts ONE offer via broadcast (so unselected servers immediately reclaim their unchosen offers!).\n4. **A — `DHCPACK`**: Chosen server commits the lease (`IP, Mask, GW, DNS, Lease=24h`) and client binds the interface.\n5. **Renewal & Relay**: Client renews via unicast at **T1 (`50%` lease)** (`12h`). Across routed subnets, a router **DHCP Relay Agent (`ip helper-address`)** forwards broadcasts as unicast to a central DHCP server.",
        keyDetails: [
          "**Ports**: Server listens on **UDP 67**; Client uses **UDP 68**.",
          "**Broadcast `0.0.0.0 → 255.255.255.255`**: Used in Discover & Request because the client has no bound IP yet.",
          "**APIPA Fallback (`169.254.0.0/16`)**: If no DHCP server responds, OSes self-assign a link-local `169.254.x.x` IP."
        ],
        workedExample: {
          title: "DORA Lease Exchange for New Laptop (`MAC AA:11:22:33:44:55`)",
          scenario:
            "A laptop joins an office subnet served by DHCP Server `192.168.1.1` (pool `.50–.200`, lease `8h`).",
          expectedOutcome:
            "1) `Discover` (`0.0.0.0:68 → 255.255.255.255:67`). 2) `Offer` (`192.168.1.50`). 3) `Request` (confirms `.50`). 4) `ACK` (assigns `192.168.1.50/24`, GW `.1.1`, DNS `8.8.8.8`, Lease `8h`, T1 renewal at `4h`)."
        },
        visual: {
          title: "DHCP 4-Step DORA Sequence Diagram",
          caption: "Discover and Request are broadcast so competing DHCP servers know which offer the client accepted.",
          spec: {
            kind: "sequence",
            actors: ["Client (0.0.0.0:68)", "DHCP Server (.1.1:67)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "D: DHCPDISCOVER (Bcast 255.255.255.255)", tone: "warn" },
              { step: 2, from: 1, to: 0, label: "O: DHCPOFFER (192.168.1.50/24)", tone: "accent" },
              { step: 3, from: 0, to: 1, label: "R: DHCPREQUEST (Bcast accepting .1.50)", tone: "warn" },
              { step: 4, from: 1, to: 0, label: "A: DHCPACK (Mask, GW, DNS, Lease=8h)", tone: "success" }
            ]
          },
          components: [
            { label: "DORA Steps", desc: "Discover → Offer → Request → Acknowledge over UDP 67/68." },
            { label: "T1 / T2 Timers", desc: "Unicast renewal at 50% (T1); broadcast rebind at 87.5% (T2) if T1 fails." }
          ],
          walkthroughSteps: [
            "Step 1: Booting client broadcasts DHCPDISCOVER from 0.0.0.0:68 to 255.255.255.255:67.",
            "Step 2: DHCP Server reserves 192.168.1.50 briefly and sends DHCPOFFER.",
            "Step 3: Client broadcasts DHCPREQUEST to accept .1.50 (implicitly declining any rival servers).",
            "Step 4: Server returns DHCPACK locking in IP, subnet mask, gateway, DNS, and 8-hour lease."
          ]
        },
        examples: [
          {
            title: "Triggering & Inspecting DHCP Lease on Linux",
            description: "Releasing and renewing a DHCP lease.",
            language: "bash",
            code: `$ sudo dhclient -r eth0 && sudo dhclient -v eth0`,
            output: `DHCPDISCOVER on eth0 to 255.255.255.255 port 67
DHCPOFFER of 192.168.1.50 from 192.168.1.1
DHCPREQUEST for 192.168.1.50 on eth0 to 255.255.255.255 port 67
DHCPACK of 192.168.1.50 from 192.168.1.1 (bound for 28800s)`
          }
        ],
        complexity: {
          notes: "Costs 2 RTTs (`4 UDP messages`) on initial join; 1 RTT unicast renewal at 50% lease."
        },
        prosCons: {
          advantages: [
            "Zero-touch automated network configuration across thousands of roaming hosts",
            "Reclaims IP addresses automatically when leases expire"
          ],
          disadvantages: [
            "Rogue DHCP servers on an unsecured LAN can hand out fake gateways/DNS (defended via **DHCP Snooping**)"
          ],
          useCases: [
            "Enterprise Wi-Fi, home broadband routers, cloud VPC boot provisioning"
          ]
        },
        examPoints: [
          "Memorize **DORA**: **Discover → Offer → Request → Acknowledge** over **UDP Ports 67 (Server) & 68 (Client)**.",
          "Why is `DHCPREQUEST` (Step 3) also **broadcast**? To inform **other** DHCP servers that their offers were declined!",
          "If a client gets `169.254.x.x` (**APIPA**), it means **DHCP failed** to respond."
        ],
        relatedConceptIds: ["cn-static-vs-dynamic-ip", "cn-rarp", "cn-udp"],
        quickRevision: [
          {
            id: "qr-cn-dhcp-1",
            type: "Technical",
            question: "Which UDP ports do DHCP servers and clients use, and what does the acronym DORA stand for?",
            answer: "Server = **UDP 67**, Client = **UDP 68**; **Discover, Offer, Request, Acknowledge**.",
            explanation: "Both use UDP because the client has no IP address yet for a TCP handshake."
          },
          {
            id: "qr-cn-dhcp-2",
            type: "Scenario",
            question: "A Windows PC shows IP `169.254.88.14` with no gateway and cannot reach the Internet. What happened?",
            answer: "The PC could not reach a **DHCP server** and fell back to **APIPA** (`169.254.0.0/16`).",
            explanation: "Check physical link, VLAN assignment, or DHCP Relay (`ip helper-address`) on the router."
          }
        ]
      },
      {
        id: "cn-http",
        title: "HTTP (Hypertext Transfer Protocol — Stateless Web & Versions)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Web Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**HTTP (Port 80)** is a stateless Application Layer client–server protocol built on **request methods** (`GET, POST, PUT, DELETE`), **headers**, and **3-digit status codes** (`2xx, 3xx, 4xx, 5xx`), evolving from **HTTP/1.1** (persistent TCP) to **HTTP/2** (multiplexed streams) and **HTTP/3** (QUIC over UDP).",
        whyItExists:
          "Standardized hypertext, REST APIs, and caching semantics across every browser and backend server regardless of OS or database.",
        howItWorks:
          "1. **Stateless Request/Response**: Server stores no memory between requests unless **Cookies**, **Sessions**, or **JWT Tokens** are attached.\n2. **Methods & Idempotency**: `GET` (safe & idempotent), `HEAD`, `POST` (not idempotent — creates resource), `PUT` (idempotent full replace), `DELETE` (idempotent).\n3. **Status Classes**: `1xx` Info, `2xx` Success (`200 OK`, `201 Created`), `3xx` Redirect (`301 Permanent`, `304 Not Modified`), `4xx` Client Error (`400`, `401 Unauth`, `403 Forbidden`, `404 Not Found`), `5xx` Server Error (`500`, `502 Bad Gateway`, `503`).\n4. **Version Evolution**: `HTTP/1.0` opened 1 TCP connection per object; `HTTP/1.1` added **Keep-Alive** persistent TCP; `HTTP/2` added **binary stream multiplexing** & **HPACK header compression**; `HTTP/3` moved to **QUIC (UDP)** removing TCP Head-of-Line blocking!",
        keyDetails: [
          "**Default Port**: **TCP Port 80** (`HTTP/1.1` & `HTTP/2`); **UDP Port 443** (`HTTP/3 QUIC`).",
          "**Plaintext Danger**: HTTP sends headers, passwords, and cookies unencrypted—use **HTTPS** everywhere.",
          "**Caching Headers**: `Cache-Control`, `ETag`, and `If-None-Match` (`304 Not Modified`) cut redundant downloads."
        ],
        workedExample: {
          title: "HTTP/1.1 Persistent Keep-Alive Request/Response",
          scenario:
            "Browser sends `GET /users/42` to `api.revizo.in:80` reusing an existing Keep-Alive TCP connection.",
          expectedOutcome:
            "Request `GET /users/42 HTTP/1.1\\r\\nHost: api.revizo.in\\r\\n\\r\\n` returns `HTTP/1.1 200 OK` with `Content-Type: application/json` and keeps TCP open for the next asset."
        },
        visual: {
          title: "HTTP Evolution: HTTP/1.1 vs. HTTP/2 vs. HTTP/3 (QUIC)",
          caption: "HTTP/2 multiplexes parallel streams over one TCP connection; HTTP/3 eliminates TCP HoL blocking over UDP.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "h10", title: "HTTP/1.0", subtitle: "TCP Port 80", items: ["1 Conn / Object", "High Handshake Cost"], tone: "dim" },
              { id: "h11", title: "HTTP/1.1", subtitle: "Persistent TCP", items: ["Keep-Alive Reuse", "Serial HoL Stall"], tone: "warn" },
              { id: "h2", title: "HTTP/2", subtitle: "Binary Frames", items: ["Stream Multiplexing", "HPACK Compression"], tone: "accent" },
              { id: "h3", title: "HTTP/3", subtitle: "QUIC over UDP 443", items: ["0-RTT / 1-RTT Setup", "Zero TCP HoL Block"], tone: "success" }
            ],
            links: [
              { from: "h10", to: "h11", label: "Keep-Alive" },
              { from: "h11", to: "h2", label: "Multiplex" },
              { from: "h2", to: "h3", label: "UDP/QUIC" }
            ]
          },
          components: [
            { label: "HTTP/1.1 Keep-Alive", desc: "Reuses one TCP socket sequentially, eliminating repeated 3-way handshakes." },
            { label: "HTTP/2 Multiplexing", desc: "Interleaves CSS, JS, and API JSON frames concurrently on 1 TCP stream." },
            { label: "HTTP/3 QUIC", desc: "Runs independent reliable streams atop UDP so losing 1 packet doesn't stall others." }
          ],
          walkthroughSteps: [
            "Step 1: Client opens persistent connection and sends `GET /users/42` with `Host` header.",
            "Step 2: In HTTP/1.1, response 2 must wait behind response 1; in HTTP/2, frames interleave concurrently.",
            "Step 3: HTTP/3 isolates packet loss per stream inside QUIC over UDP."
          ]
        },
        examples: [
          {
            title: "Raw HTTP/1.1 Request & Response",
            description: "Inspecting status code `200 OK` and `Host` header (mandatory in HTTP/1.1).",
            language: "text",
            code: `> GET /users/42 HTTP/1.1
> Host: api.revizo.in
> Connection: keep-alive

< HTTP/1.1 200 OK
< Content-Type: application/json
< Content-Length: 27
{"id":42,"role":"student"}`,
            output: `HTTP/1.1 mandates the Host header so multiple domains can share one IP (virtual hosting).`
          }
        ],
        complexity: {
          notes: "Persistent connections reduce latency from $O(N \\cdot \\text{RTT})$ to $O(1 \\cdot \\text{RTT})$ pipelined."
        },
        prosCons: {
          advantages: [
            "Stateless design enables effortless horizontal load-balancing across web servers",
            "Rich caching (`ETag`, `304`), content negotiation, and human-debuggable REST semantics"
          ],
          disadvantages: [
            "Plain HTTP has zero confidentiality or integrity against MITM tampering",
            "Statelessness requires Cookies/Tokens to maintain user login state"
          ],
          useCases: [
            "Web pages, REST/GraphQL APIs, CDN caching, microservice RPCs"
          ]
        },
        examPoints: [
          "HTTP is **stateless** (`Cookies`/`Sessions` add state at the application tier) and defaults to **TCP Port 80**.",
          "**Idempotent methods**: `GET`, `PUT`, `DELETE`, `HEAD` (calling 5× leaves same server state as 1×). **`POST` is NOT idempotent**!",
          "**`401 Unauthorized`** = missing/invalid authentication; **`403 Forbidden`** = authenticated, but lacking permission."
        ],
        relatedConceptIds: ["cn-https", "cn-dns", "cn-tcp", "cn-proxy"],
        quickRevision: [
          {
            id: "qr-cn-http-1",
            type: "Comparison",
            question: "What is the difference between HTTP status codes `401` and `403`?",
            answer: "**`401 Unauthorized`** means the client is **unauthenticated** (missing/bad credentials); **`403 Forbidden`** means the server knows who you are, but you **lack permission**.",
            explanation: "Re-authenticating can fix `401`, whereas `403` denies access regardless of re-login."
          },
          {
            id: "qr-cn-http-2",
            type: "Technical",
            question: "Which HTTP method is NOT idempotent among `GET`, `PUT`, `POST`, and `DELETE`?",
            answer: "**`POST`**.",
            explanation: "Submitting `POST /orders` twice creates two separate orders, whereas `PUT` or `DELETE` on `/orders/5` converges to the same final state."
          }
        ]
      },
      {
        id: "cn-https",
        title: "HTTPS (HTTP over TLS — Encrypted Web Transport)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Web Security",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**HTTPS (Port 443)** layers standard **HTTP** semantics directly inside a **TLS (Transport Layer Security)** encrypted channel, guaranteeing **Confidentiality** (symmetric encryption), **Integrity** (AEAD tags), and **Server Authentication** (X.509 PKI certificates).",
        whyItExists:
          "Plain HTTP on Port 80 exposes passwords, session cookies, and API tokens in plaintext to Wi-Fi sniffers and malicious ISPs who can also inject ads or malware.",
        howItWorks:
          "1. **TCP + TLS Setup**: Client connects to **TCP Port 443** (1 RTT), performs **TLS 1.3 Handshake** (1 RTT) verifying the server's **X.509 Certificate** signed by a trusted **Certificate Authority (CA)** (`Root -> Intermediate -> Leaf`).\n2. **SNI (Server Name Indication)**: Sent unencrypted during `ClientHello` so one IP can serve the right TLS certificate for `revizo.in` vs `example.com`.\n3. **Encrypted HTTP Tunnel**: Once the symmetric session key (`AES-GCM` / `ChaCha20-Poly1305`) is derived via **ECDHE**, every HTTP method, URL path, header, cookie, and JSON body travels encrypted—routers see only IP + Port 443 + SNI.",
        keyDetails: [
          "**Default Port**: **Port 443** (`TCP` for HTTP/1.1 & HTTP/2; `UDP` for HTTP/3 QUIC).",
          "**What Remains Visible**: Source/Dest **IP**, **Port 443**, **DNS query** (unless DoH), and **SNI hostname**—NOT the URL path (`/login`), query params, or cookies!",
          "**HSTS (`Strict-Transport-Security`)**: Forces browsers to auto-upgrade `http://` to `https://` before sending a single insecure byte."
        ],
        workedExample: {
          title: "What a Sniffer Sees on `https://bank.example.com/transfer?amt=500`",
          scenario:
            "A user submits a transfer request over HTTPS on public airport Wi-Fi while an attacker captures packets.",
          expectedOutcome:
            "Attacker sees `DstIP`, `Port 443`, and `SNI = bank.example.com`. Attacker **cannot** read `/transfer?amt=500`, authorization cookies, or the server's HTML response, nor inject malicious JS without breaking AEAD authentication."
        },
        visual: {
          title: "HTTPS Protocol Stack: HTTP Wrapped Inside TLS 1.3",
          caption: "TLS encrypts HTTP headers, URL path, cookies, and body before handing ciphertext to TCP Port 443.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "http", title: "HTTP Layer", subtitle: "Confidential", items: ["GET /transfer?amt=500", "Cookie: sid=xyz"], tone: "accent" },
              { id: "tls", title: "TLS 1.3 Layer", subtitle: "Auth + AEAD", items: ["X.509 CA Verify", "AES-256-GCM Cipher"], tone: "success" },
              { id: "tcp", title: "TCP Port 443", subtitle: "Wire Visible", items: ["IP + Port 443", "SNI: bank.example.com"], tone: "warn" }
            ],
            links: [
              { from: "http", to: "tls", label: "Encrypt + MAC" },
              { from: "tls", to: "tcp", label: "Ciphertext" }
            ]
          },
          components: [
            { label: "Encrypted HTTP", desc: "URL paths, query strings, headers, and bodies are completely hidden." },
            { label: "X.509 PKI", desc: "Prevents impersonation by verifying domain ownership against OS trusted Root CAs." }
          ],
          walkthroughSteps: [
            "Step 1: Client opens TCP Port 443 and sends TLS ClientHello with SNI=bank.example.com.",
            "Step 2: Server presents X.509 certificate; client validates CA signature + domain match + expiry.",
            "Step 3: Both derive ECDHE symmetric keys and tunnel encrypted HTTP GET/POST inside TLS records."
          ]
        },
        examples: [
          {
            title: "Inspecting HTTPS Certificate & TLS Version with `curl`",
            description: "Viewing TLS handshake negotiation.",
            language: "bash",
            code: `$ curl -vI https://example.com 2>&1 | grep -E "SSL connection|subject:|issuer:"`,
            output: `* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384
*  subject: CN=www.example.org
*  issuer: C=US; O=DigiCert Inc; CN=DigiCert Global G2 TLS RSA SHA256 2020 CA1`
          }
        ],
        complexity: {
          notes: "TLS 1.3 adds `1 RTT` setup (`0-RTT` on session resumption); symmetric AES-NI hardware decryption runs at multi-Gbps line speed."
        },
        prosCons: {
          advantages: [
            "Protects confidentiality, integrity, and server identity end-to-end against passive sniffers and active MITMs",
            "Required by browsers for HTTP/2, HTTP/3, Service Workers, and geolocation APIs"
          ],
          disadvantages: [
            "Expired or misconfigured certificates break access immediately with browser warnings",
            "Corporate DPI proxies must install custom root CAs to inspect HTTPS payloads"
          ],
          useCases: [
            "All modern websites, REST APIs, login portals, banking, e-commerce"
          ]
        },
        examPoints: [
          "HTTPS runs on **Port 443** (HTTP runs on **Port 80**).",
          "HTTPS provides **3 security guarantees**: **Confidentiality** (encryption), **Integrity** (AEAD/HMAC), and **Authentication** (CA-signed X.509 cert).",
          "In HTTPS, the **domain name** (`SNI` + DNS) is visible to observers, while the **URL path (`/login`) and query parameters** are **encrypted**!"
        ],
        relatedConceptIds: ["cn-http", "cn-tls-ssl", "cn-proxy"],
        quickRevision: [
          {
            id: "qr-cn-https-1",
            type: "Scenario",
            question: "On a public Wi-Fi network, an eavesdropper sniffs your HTTPS request to `https://shop.com/checkout?card=4111`. Which parts can the eavesdropper read?",
            answer: "Only **`shop.com`** (via DNS/SNI) and IP/Port 443—they **cannot** read `/checkout?card=4111`.",
            explanation: "Everything inside the HTTP request line, path, query string, headers, and body is encrypted inside the TLS tunnel."
          },
          {
            id: "qr-cn-https-2",
            type: "Technical",
            question: "Why doesn't HTTPS encrypt bulk webpage data using RSA public-key encryption directly?",
            answer: "Asymmetric RSA/ECDSA is orders of magnitude **too slow** for bulk streaming; HTTPS uses asymmetric crypto only for **authentication/key exchange** and **symmetric AES/ChaCha20** for bulk data.",
            explanation: "Hybrid encryption combines asymmetric trust with fast symmetric throughput."
          }
        ]
      },
      {
        id: "cn-ftp",
        title: "FTP (File Transfer Protocol — Dual Control & Data Channels)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "File & Mail Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**FTP (RFC 959)** is a stateful Application Layer file-transfer protocol that uniquely separates communication into two **TCP connections**: an out-of-band **Control Connection (Port 21)** for commands/auth and a separate **Data Connection (Port 20 in Active mode, or ephemeral port in Passive mode)** for file bytes.",
        whyItExists:
          "Keeping commands out-of-band on Port 21 lets clients abort, list directories, or monitor progress cleanly while gigabytes of binary file data stream over a separate socket.",
        howItWorks:
          "1. **Control Connection (`TCP Port 21`)**: Persistent throughout the session (`USER`, `PASS`, `LIST`, `RETR`, `STOR`, `QUIT`).\n2. **Active Mode (`PORT`)**: Client listens on an ephemeral port `P` and tells server; **Server initiates** the data connection *from* **`Port 20`** *to* Client port `P` (often blocked by client NAT/firewalls!).\n3. **Passive Mode (`PASV`)**: Client sends `PASV`; Server opens an ephemeral port `S_data` and tells client; **Client initiates** the data connection to `S_data` (NAT/firewall friendly!).",
        keyDetails: [
          "**Two Ports**: **21 = Control** (`commands`), **20 = Data** (Active mode outbound from server).",
          "**Plaintext Risk**: Classic FTP sends usernames, passwords, and files **unencrypted**! Use **`SFTP`** (SSH File Transfer Protocol over **TCP Port 22**) or **`FTPS`** (FTP over TLS).",
          "**TFTP (Trivial FTP)**: Uses **UDP Port 69** (no auth, tiny boot/PXE firmware images)."
        ],
        workedExample: {
          title: "Active FTP vs. Passive FTP Through a Client NAT Firewall",
          scenario:
            "A user behind a home NAT router (`firewall blocks unsolicited inbound connections`) downloads `report.pdf` from an FTP server.",
          expectedOutcome:
            "In **Active Mode**, the server tries to connect inbound from `Port 20` to the client's port `51200` and gets **blocked by NAT**! Switching to **Passive Mode (`PASV`)** makes the client initiate *both* Control (`Port 21`) and Data (`Port 40005`), succeeding cleanly."
        },
        visual: {
          title: "FTP Dual Connections: Active (Port 20) vs. Passive (PASV) Mode",
          caption: "Control stays on TCP 21; Passive mode avoids firewall blocks by letting the client open the data socket.",
          spec: {
            kind: "sequence",
            actors: ["FTP Client (Behind NAT)", "FTP Server (:21)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "TCP Control Conn -> Port 21 (USER/PASS)", tone: "accent" },
              { step: 2, from: 0, to: 1, label: "Active Mode: PORT 51200", note: "Server:20 -> Client:51200", tone: "warn" },
              { step: 3, from: 1, to: 0, label: "Active Blocked by Client NAT/Firewall!", tone: "error" },
              { step: 4, from: 0, to: 1, label: "Passive Fix: PASV -> Server opens :40005", tone: "accent" },
              { step: 5, from: 0, to: 1, label: "Client -> Server:40005 (Data Transfer OK)", tone: "success" }
            ]
          },
          components: [
            { label: "Control (Port 21)", desc: "Stays open all session carrying ASCII commands (`RETR`, `STOR`)." },
            { label: "Active Data (Port 20)", desc: "Server connects *back* to client—breaks behind client NAT." },
            { label: "Passive Data (PASV)", desc: "Client connects *out* to server's advertised ephemeral port." }
          ],
          walkthroughSteps: [
            "Step 1: Client opens persistent Control connection to Server TCP Port 21.",
            "Step 2: In Active mode, Server tries connecting from Port 20 inbound to Client and hits NAT firewall.",
            "Step 3: Client sends PASV; Server replies with port 40005 and Client initiates outbound Data connection cleanly."
          ]
        },
        comparisonTable: {
          title: "FTP vs. FTPS vs. SFTP vs. TFTP",
          headers: ["Protocol", "Transport / Ports", "Encrypted?", "Auth / Notes"],
          rows: [
            ["FTP", "TCP 21 (Ctrl), 20/Ephemeral (Data)", "No (Plaintext)", "Dual-channel Active/Passive"],
            ["FTPS", "TCP 21 / 990 + Data", "Yes (TLS)", "FTP wrapped in TLS certificates"],
            ["SFTP", "TCP 22 (Single SSH conn)", "Yes (SSH)", "Completely different protocol over SSH"],
            ["TFTP", "UDP 69", "No", "Lightweight, no auth (PXE network boot)"]
          ]
        },
        examples: [
          {
            title: "FTP Control Session Commands",
            description: "Raw ASCII commands sent over TCP Port 21.",
            language: "text",
            code: `C: USER alice
S: 331 Password required
C: PASS secret123      # Plaintext on wire!
S: 230 Login successful
C: PASV
S: 227 Entering Passive Mode (198,51,100,10,156,69)  # Port = 156*256+69 = 40005
C: RETR report.pdf`,
            output: `Data arrives over separate TCP socket to 198.51.100.10:40005.`
          }
        ],
        complexity: {
          notes: "Control connection stays stateful (`CWD`, `TYPE I`), contrasting with stateless HTTP."
        },
        prosCons: {
          advantages: [
            "Out-of-band control channel simplifies pausing/aborting large multi-GB transfers"
          ],
          disadvantages: [
            "Unencrypted plaintext passwords and payloads; complex dual-socket NAT traversal",
            "Largely superseded by **SFTP** (SSH port 22) and **HTTPS** object storage"
          ],
          useCases: [
            "Legacy public mirror downloads; SFTP/FTPS for secure enterprise batch file drops"
          ]
        },
        examPoints: [
          "FTP uses **two separate TCP ports**: **Port 21 (Control)** and **Port 20 (Data in Active Mode)**.",
          "**Active FTP**: Server initiates data connection from Port 20 to client; **Passive FTP (`PASV`)**: Client initiates data connection to server.",
          "**SFTP** runs over **SSH (TCP Port 22)**—it is NOT FTP over SSL (that's **FTPS**)!"
        ],
        relatedConceptIds: ["cn-tcp", "cn-nat", "cn-http"],
        quickRevision: [
          {
            id: "qr-cn-ftp-1",
            type: "Technical",
            question: "Which FTP ports are used for Control vs. Active-mode Data, and which mode works best behind client NAT firewalls?",
            answer: "Control = **TCP 21**, Active Data = **TCP 20**; **Passive Mode (`PASV`)** works best behind client NAT.",
            explanation: "In Passive mode, the client initiates both connections outbound, avoiding inbound NAT firewall blocks."
          },
          {
            id: "qr-cn-ftp-2",
            type: "Comparison",
            question: "What is the difference between **FTPS** and **SFTP**?",
            answer: "**FTPS** adds **TLS** encryption to traditional FTP (ports 21/990), whereas **SFTP** is an SSH subsystem running cleanly over a single **TCP Port 22** connection.",
            explanation: "SFTP avoids FTP's dual-port firewall headaches altogether."
          }
        ]
      },
      {
        id: "cn-smtp",
        title: "SMTP (Simple Mail Transfer Protocol — Push Email Delivery)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "File & Mail Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**SMTP (RFC 5321)** is a **push-based** TCP Application Layer protocol (**Port 25** server-to-server relay, **Port 587** authenticated client submission) used to send and relay email messages from sender client → sender MTA → recipient MTA.",
        whyItExists:
          "Email must cross organizational boundaries reliably even when the recipient's laptop is offline, using intermediate store-and-forward Mail Transfer Agents (MTAs).",
        howItWorks:
          "1. **Submission (`Port 587` with STARTTLS / `465` SMTPS)**: User's mail app authenticates and pushes the message to its outgoing mail server (`smtp.sender.com`).\n2. **MX Lookup & Server Relay (`Port 25`)**: Sender MTA queries DNS **`MX`** for `recipient.com`, opens **TCP Port 25** to `mx.recipient.com`, and executes ASCII commands (`HELO/EHLO`, `MAIL FROM:`, `RCPT TO:`, `DATA`, `.`).\n3. **Push vs. Pull Boundary**: SMTP **pushes** mail into the recipient server's mailbox spool; the recipient later **pulls** it down using **IMAP** or **POP3**!",
        keyDetails: [
          "**Ports**: **25** (MTA-to-MTA relay), **587** (modern authenticated Submission + STARTTLS), **465** (SMTPS implicit TLS).",
          "**MIME Extension**: Core SMTP originally supported 7-bit ASCII only; **MIME** headers encode binary attachments (`Base64`) and UTF-8.",
          "**Anti-Spam Auth**: Modern SMTP relies on **SPF** (authorized sender IP in DNS TXT), **DKIM** (cryptographic signature), and **DMARC**."
        ],
        workedExample: {
          title: "End-to-End Email Flow: `alice@a.com` → `bob@b.com`",
          scenario:
            "Alice sends an email to Bob. Trace protocols from Alice's phone to Bob's inbox.",
          expectedOutcome:
            "1) Alice's app **pushes** via **SMTP (587)** to `a.com` MTA. 2) `a.com` MTA resolves `MX` of `b.com` and **pushes** via **SMTP (25)** to `b.com` MTA. 3) Bob's app **pulls** from `b.com` via **IMAP (993)** or **POP3 (995)**."
        },
        visual: {
          title: "Email Push–Pull Architecture: SMTP + DNS MX + IMAP/POP3",
          caption: "SMTP pushes mail to the recipient's mail server; IMAP or POP3 pulls it to the recipient's device.",
          spec: {
            kind: "sequence",
            actors: ["Alice App", "MTA (a.com)", "MTA (b.com)", "Bob App"],
            messages: [
              { step: 1, from: 0, to: 1, label: "SMTP Push (Port 587 + TLS)", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "DNS MX -> SMTP Relay (Port 25)", note: "HELO, MAIL FROM, RCPT TO, DATA", tone: "warn" },
              { step: 3, from: 3, to: 2, label: "IMAP (993) / POP3 (995) Pull", note: "Bob reads inbox", tone: "success" }
            ]
          },
          components: [
            { label: "SMTP (Push: 587 / 25)", desc: "Transfers outbound mail from client to server and server to server." },
            { label: "DNS MX Record", desc: "Tells a.com MTA the exact hostname of b.com's incoming mail server." },
            { label: "IMAP / POP3 (Pull)", desc: "Retrieves stored mail from b.com down to Bob's device." }
          ],
          walkthroughSteps: [
            "Step 1: Alice submits her email over authenticated SMTP Port 587 to her domain MTA (a.com).",
            "Step 2: a.com queries DNS for b.com's MX record and pushes the message over SMTP Port 25.",
            "Step 3: b.com stores the email in Bob's mailbox; Bob fetches it later using IMAP or POP3."
          ]
        },
        examples: [
          {
            title: "Raw SMTP Handshake Transcript",
            description: "Core ASCII commands between MTAs on Port 25.",
            language: "text",
            code: `S: 220 mx.b.com ESMTP ready
C: EHLO mail.a.com
S: 250-STARTTLS
C: MAIL FROM:<alice@a.com>
S: 250 OK
C: RCPT TO:<bob@b.com>
S: 250 OK
C: DATA
C: Subject: Exam Notes\r\n\r\nHello Bob!\r\n.
S: 250 Queued`,
            output: `A single dot "." on its own line terminates the DATA message block.`
          }
        ],
        complexity: {
          notes: "Store-and-forward queuing handles temporary recipient server downtime (retrying for up to 3–5 days)."
        },
        prosCons: {
          advantages: [
            "Decoupled asynchronous store-and-forward works even if recipient devices are offline"
          ],
          disadvantages: [
            "Original SMTP lacked sender authentication, requiring add-ons (SPF, DKIM, DMARC) to fight spoofing/phishing"
          ],
          useCases: [
            "All Internet email delivery (`Gmail`, `Outlook`, transactional app notifications)"
          ]
        },
        examPoints: [
          "SMTP is a **PUSH** protocol (sender → server, server → server); **POP3** and **IMAP** are **PULL** protocols (server → recipient).",
          "SMTP Ports: **25** (relay), **587** (modern client submission), **465** (SMTPS).",
          "SMTP uses **DNS `MX` records** to locate the recipient domain's mail server and **MIME** to carry non-ASCII attachments."
        ],
        relatedConceptIds: ["cn-pop3", "cn-imap", "cn-dns"],
        quickRevision: [
          {
            id: "qr-cn-smtp-1",
            type: "Conceptual",
            question: "Can Bob's email client use SMTP to *download* unread emails from his inbox?",
            answer: "**No.** SMTP only **pushes/sends** email; downloading from the inbox requires **IMAP** or **POP3**.",
            explanation: "A single email journey uses SMTP for sending/relaying and IMAP/POP3 for retrieval."
          },
          {
            id: "qr-cn-smtp-2",
            type: "Technical",
            question: "What role does **MIME** play alongside SMTP?",
            answer: "**MIME (Multipurpose Internet Mail Extensions)** encodes images, PDFs, and Unicode text into 7-bit ASCII (e.g., Base64) so SMTP can transport rich attachments.",
            explanation: "Classic SMTP was designed strictly for 7-bit US-ASCII text."
          }
        ]
      },
      {
        id: "cn-pop3",
        title: "POP3 (Post Office Protocol v3 — Download & Delete)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "File & Mail Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**POP3 (RFC 1939)** is a simple **pull-based** email retrieval protocol (**Port 110** plaintext, **Port 995** POP3S over TLS) designed to **download messages to one local client and typically delete them from the server**.",
        whyItExists:
          "In the dial-up era, users connected briefly to fetch their mail locally and disconnect, saving expensive ISP server disk space.",
        howItWorks:
          "1. **Authorization State**: Client connects to TCP Port `110` (or `995` TLS) and sends `USER` + `PASS`.\n2. **Transaction State**: Client runs `LIST` (view message sizes), `RETR n` (download full message), and `DELE n` (mark for deletion).\n3. **Update State (`QUIT`)**: Server commits `DELE` markers, permanently removing downloaded mail from the server.\n4. **Single-Device Nature**: Folders (`Sent`, `Drafts`, `Read/Unread` flags) are stored locally—they **do not sync** across phone and laptop.",
        keyDetails: [
          "**Ports**: **110** (plaintext), **995** (POP3 over TLS/SSL).",
          "**Download-and-Delete Default**: Frees server storage, enabling full offline reading on one PC.",
          "**No Multi-Device Sync**: Reading an email on your phone won't mark it read on your desktop (use **IMAP** for sync!)."
        ],
        workedExample: {
          title: "Fetching and Deleting 2 Emails via POP3 Session",
          scenario:
            "Bob's desktop client logs into `pop.b.com:995` where 2 emails await (`Msg 1: 4 KB`, `Msg 2: 12 KB`).",
          expectedOutcome:
            "`STAT` → `+OK 2 16384` → `RETR 1`, `RETR 2` → `DELE 1`, `DELE 2` → `QUIT` removes both messages from `pop.b.com`, storing them solely on Bob's desktop drive."
        },
        visual: {
          title: "POP3 Download-and-Delete Workflow (Port 110 / 995)",
          caption: "Messages move permanently from mail server spool onto one client PC upon QUIT.",
          spec: {
            kind: "sequence",
            actors: ["Desktop Client", "POP3 Server (:995)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "USER bob / PASS *** (TLS)", tone: "accent" },
              { step: 2, from: 0, to: 1, label: "STAT / LIST -> 2 msgs (16 KB)", tone: "dim" },
              { step: 3, from: 1, to: 0, label: "RETR 1, RETR 2 (Full Downloads)", tone: "success" },
              { step: 4, from: 0, to: 1, label: "DELE 1, DELE 2 -> QUIT", note: "Deleted from server!", tone: "warn" }
            ]
          },
          components: [
            { label: "Full Download (RETR)", desc: "Fetches entire message + attachments upfront." },
            { label: "DELE + QUIT", desc: "Purges server copy, leaving local PC as the sole archive." }
          ],
          walkthroughSteps: [
            "Step 1: Client authenticates over TLS Port 995 into Authorization state.",
            "Step 2: Client lists mailbox and downloads full message bodies via RETR 1 and RETR 2.",
            "Step 3: Client issues DELE and QUIT, wiping the server copies."
          ]
        },
        examples: [
          {
            title: "POP3 Session Commands",
            description: "Authorization, Transaction, and Update states.",
            language: "text",
            code: `C: USER bob
S: +OK
C: PASS secret
S: +OK Logged in
C: LIST
S: 1 4096\r\n2 12288\r\n.
C: RETR 1
C: DELE 1
C: QUIT    # Server actually deletes Msg 1 only now!`,
            output: `If TCP drops before QUIT, POP3 rolls back DELE marks and preserves Msg 1.`
          }
        ],
        complexity: {
          notes: "Minimal server RAM/disk usage ($O(1)$ per user once mail is pulled and deleted)."
        },
        prosCons: {
          advantages: [
            "Minimal server storage required and full offline access to downloaded mail",
            "Simple protocol with low server CPU overhead"
          ],
          disadvantages: [
            "Does not synchronize read/unread flags, folders, or deleted state across multiple devices",
            "Losing the local PC without backup loses all email history"
          ],
          useCases: [
            "Single-PC offline email archiving, lightweight automated mailbox ingestion scripts"
          ]
        },
        examPoints: [
          "POP3 Ports: **110** (plaintext) and **995** (secure TLS).",
          "POP3 defaults to **download-and-delete** with **no multi-device state sync** (unlike IMAP).",
          "POP3 deletes messages permanently only upon clean **`QUIT`** (Update state)."
        ],
        relatedConceptIds: ["cn-imap", "cn-smtp", "cn-tls-ssl"],
        quickRevision: [
          {
            id: "qr-cn-pop3-1",
            type: "Comparison",
            question: "When would you choose POP3 over IMAP, and what are the exact ports for both secure versions?",
            answer: "Choose **POP3** (`Port 995`) only when one device archives mail offline freeing server space; choose **IMAP** (`Port 993`) for **multi-device synchronization**.",
            explanation: "Plaintext ports are POP3=110 and IMAP=143; TLS ports are POP3S=995 and IMAPS=993."
          },
          {
            id: "qr-cn-pop3-2",
            type: "Technical",
            question: "If a POP3 client sends `DELE 1` and then crashes before sending `QUIT`, is Message 1 deleted on the server?",
            answer: "**No** — POP3 commits deletions only when `QUIT` transitions the session into the **Update state**.",
            explanation: "This prevents accidental data loss if a connection drops mid-download."
          }
        ]
      },
      {
        id: "cn-imap",
        title: "IMAP (Internet Message Access Protocol — Server-Synced Mail)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "File & Mail Protocols",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**IMAP (RFC 9051, v4)** is a stateful **pull-based** email access protocol (**Port 143** plaintext/STARTTLS, **Port 993** IMAPS over TLS) that keeps all emails, folders, and read/flag states **on the mail server** so multiple devices stay seamlessly synchronized.",
        whyItExists:
          "Modern users read the same inbox on a smartphone, laptop, and webmail simultaneously and cannot lose messages or read-states if one device fails.",
        howItWorks:
          "1. **Server-Side Source of Truth**: Messages stay stored on the server across hierarchical folders (`INBOX`, `Sent`, `Archive`).\n2. **Selective / Partial Fetching**: Client fetches headers (`FETCH 1:* (FLAGS ENVELOPE)`) first and downloads heavy 15 MB PDF attachments **on demand** only when clicked!\n3. **Bidirectional State Sync**: Marking an email `\\Seen` or moving it to `Work` on a phone pushes via `IMAP IDLE` (real-time push notifications) to the laptop immediately.",
        keyDetails: [
          "**Ports**: **143** (STARTTLS/plain), **993** (IMAPS over TLS).",
          "**Partial Download**: Saves mobile bandwidth by downloading subject/sender headers without attachments until opened.",
          "**Server Search**: Clients can run `SEARCH` directly on the server without downloading the entire 10 GB mailbox."
        ],
        workedExample: {
          title: "Multi-Device Read Synchronization via IMAP (`Port 993`)",
          scenario:
            "Bob checks `INBOX` on his phone (opens Msg #12) and later opens his laptop (`imap.b.com:993`).",
          expectedOutcome:
            "Phone fetches only headers first, requests `BODY[1]` of Msg #12, and server sets `\\Seen` flag. When Laptop connects (or wakes via `IDLE`), Msg #12 immediately displays as **Read** with all folders identical."
        },
        visual: {
          title: "IMAP Multi-Device Server-Side Synchronization (Port 993)",
          caption: "Server acts as single source of truth; headers fetch fast while attachments fetch on demand.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "phone", title: "Phone Mail", subtitle: "IMAPS :993", items: ["Reads Msg #12", "Sets \\Seen Flag"], tone: "accent" },
              { id: "srv", title: "IMAP Server", subtitle: "Central Storage", items: ["INBOX / Sent / Work", "Push via IDLE"], tone: "success" },
              { id: "laptop", title: "Laptop Mail", subtitle: "IMAPS :993", items: ["Sees Msg #12 Read", "Fetches Headers Only"], tone: "warn" }
            ],
            links: [
              { from: "phone", to: "srv", label: "STORE +FLAGS \\Seen", bidirectional: true },
              { from: "srv", to: "laptop", label: "Synced State (IDLE)", bidirectional: true }
            ]
          },
          components: [
            { label: "Central Server Store", desc: "Retains full folder tree and message flags (`\\Seen`, `\\Flagged`)." },
            { label: "Partial Fetch", desc: "Downloads body/attachments lazily on click." }
          ],
          walkthroughSteps: [
            "Step 1: Phone opens IMAPS Port 993 and fetches message envelopes (headers only).",
            "Step 2: User taps Msg #12; phone downloads body and sets server flag \\Seen.",
            "Step 3: Laptop receives updated \\Seen status via IMAP IDLE so both devices stay in sync."
          ]
        },
        comparisonTable: {
          title: "SMTP vs. POP3 vs. IMAP",
          headers: ["Protocol", "Direction", "Port (Plain / TLS)", "Server Storage", "Multi-Device Sync"],
          rows: [
            ["SMTP", "Push (Send/Relay)", "25, 587 / 465", "Transient queue", "N/A"],
            ["POP3", "Pull (Retrieve)", "110 / 995", "Deletes after download", "No (Single device)"],
            ["IMAP", "Pull (Sync)", "143 / 993", "Persistent folders & flags", "Yes (Full sync)"]
          ]
        },
        examples: [
          {
            title: "IMAP Header Fetch & Flag Update",
            description: "Fetching headers without downloading a 10 MB attachment.",
            language: "text",
            code: `C: A1 LOGIN bob secret
S: A1 OK Logged in
C: A2 SELECT INBOX
C: A3 FETCH 12 (FLAGS BODY[HEADER.FIELDS (FROM SUBJECT)])
C: A4 STORE 12 +FLAGS (\\Seen)`,
            output: `Tags (A1, A2, A3) let IMAP pipeline multiple commands concurrently!`
          }
        ],
        complexity: {
          notes: "Requires higher server storage ($O(\\text{total mailbox size})$ per user) and persistent `IDLE` TCP sockets."
        },
        prosCons: {
          advantages: [
            "Seamless multi-device sync of folders, read status, and drafts",
            "Partial header-only fetching and server-side search save mobile data"
          ],
          disadvantages: [
            "Consumes significant server disk space and continuous socket state"
          ],
          useCases: [
            "Modern multi-device email (`Apple Mail`, `Thunderbird`, `Outlook`) across phone, tablet, and desktop"
          ]
        },
        examPoints: [
          "IMAP Ports: **143** (plain/STARTTLS) and **993** (IMAPS over TLS).",
          "Exam contrast: **POP3** = download & delete (single device); **IMAP** = store on server & sync across **multiple devices**.",
          "IMAP lets clients fetch **headers only** and download large attachments on demand."
        ],
        relatedConceptIds: ["cn-pop3", "cn-smtp", "cn-tls-ssl"],
        quickRevision: [
          {
            id: "qr-cn-imap-1",
            type: "Comparison",
            question: "Which email retrieval protocol supports server-side folders, partial attachment fetching, and multi-device read synchronization?",
            answer: "**IMAP** (Ports `143` / `993`).",
            explanation: "POP3 only supports a flat `INBOX` pull and does not sync folder hierarchies or `\\Seen` flags across devices."
          },
          {
            id: "qr-cn-imap-2",
            type: "Technical",
            question: "What are the secure TLS port numbers for SMTP submission, POP3, and IMAP?",
            answer: "SMTP = **587** (STARTTLS) / **465** (SMTPS), POP3 = **995**, IMAP = **993**.",
            explanation: "Classic plaintext ports are 25, 110, and 143 respectively."
          }
        ]
      },
      {
        id: "cn-tls-ssl",
        title: "TLS / SSL Handshake, PKI Certificates & Session Keys",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Transport Security",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**TLS (Transport Layer Security)** (successor to deprecated **SSL**) is a cryptographic protocol layered atop TCP that authenticates endpoints via **X.509 Public Key Infrastructure (PKI)** certificates, negotiates ephemeral **ECDHE** keys for **Perfect Forward Secrecy**, and encrypts streams with fast symmetric AEAD ciphers.",
        whyItExists:
          "TCP transmits raw plaintext across untrusted routers; TLS guarantees no passive eavesdropper can read data and no active MITM can impersonate a server or alter bytes undetected.",
        howItWorks:
          "1. **TLS 1.3 Handshake (1 RTT)**:\n   - **`ClientHello`**: Client sends supported TLS versions, cipher suites, `SNI`, and its ephemeral **ECDHE public key share**.\n   - **`ServerHello + Cert + Finished`**: Server picks suite (`TLS_AES_256_GCM_SHA384`), sends its **ECDHE key share**, **X.509 Certificate chain**, **CertificateVerify** signature (proving it owns the private key), and `Finished` MAC.\n2. **Certificate Verification**: Client verifies CA chain signature up to a trusted OS Root CA, checks hostname (`SAN`), and checks expiry/revocation.\n3. **Symmetric Encryption**: Both compute identical shared **session keys** from ECDHE and switch to `AES-GCM` or `ChaCha20-Poly1305`.\n4. **Forward Secrecy (PFS)**: Because ECDHE keys are ephemeral and discarded after the session, stealing the server's long-term RSA/ECDSA private key later **cannot** decrypt past recorded traffic!",
        keyDetails: [
          "**TLS 1.2 vs. TLS 1.3**: TLS 1.2 took **2 RTTs** and allowed weak static RSA key exchange (no PFS); TLS 1.3 cuts handshake to **1 RTT** (`0-RTT` on resume) and mandates **ECDHE Forward Secrecy** + AEAD ciphers.",
          "**SSLv2/v3 & TLS 1.0/1.1**: All deprecated/insecure (`POODLE`, `BEAST`); only **TLS 1.2 & TLS 1.3** are safe today.",
          "**Hybrid Cryptography**: Asymmetric (`ECDHE + ECDSA/RSA`) establishes trust & shared secret; Symmetric (`AES-GCM`) encrypts bulk payload."
        ],
        workedExample: {
          title: "1-RTT TLS 1.3 Handshake Securing Port 443",
          scenario:
            "After TCP 3-way handshake finishes, Browser connects to `api.revizo.in` using TLS 1.3.",
          expectedOutcome:
            "1) `ClientHello` (TLS 1.3 + ECDHE share `g^a`). 2) `ServerHello` (`g^b`) + Encrypted `{Cert, CertVerify, Finished}`. 3) Client validates CA chain, derives `K = (g^b)^a`, sends `Finished` + encrypted HTTP `GET /` simultaneously in **1 RTT**!"
        },
        visual: {
          title: "TLS 1.3 1-RTT Handshake Sequence",
          caption: "Client piggybacks ECDHE key share in ClientHello, enabling encrypted application data after 1 RTT.",
          spec: {
            kind: "sequence",
            actors: ["Client (Browser)", "Server (api.revizo.in)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "ClientHello (SNI + ECDHE Key Share g^a)", tone: "accent" },
              { step: 2, from: 1, to: 0, label: "ServerHello (g^b) + [Cert, CertVerify, Finished]", note: "Derives Session Key K!", tone: "warn" },
              { step: 3, from: 0, to: 1, label: "Client Finished + Encrypted HTTP GET /", note: "1-RTT Setup Complete", tone: "success" }
            ]
          },
          components: [
            { label: "ECDHE Key Shares", desc: "Ephemeral Diffie-Hellman guarantees Perfect Forward Secrecy." },
            { label: "Cert + CertVerify", desc: "CA-signed X.509 cert + private-key signature authenticate server identity." },
            { label: "AEAD Session Key", desc: "AES-256-GCM provides both confidentiality and tamper-proof integrity." }
          ],
          walkthroughSteps: [
            "Step 1: Client proactively sends its ECDHE public share (g^a) inside ClientHello.",
            "Step 2: Server returns g^b, computes shared secret immediately, and encrypts its X.509 Certificate + Finished.",
            "Step 3: Client verifies the CA certificate chain, derives identical key K, and sends encrypted HTTP data right away."
          ]
        },
        examples: [
          {
            title: "Testing TLS 1.3 & Cipher Negotiation via OpenSSL",
            description: "Inspecting negotiated TLS protocol, cipher, and Forward Secrecy.",
            language: "bash",
            code: `$ openssl s_client -connect example.com:443 -tls1_3 </dev/null 2>/dev/null | grep -E "Protocol|Cipher|Server Temp Key"`,
            output: `Protocol  : TLSv1.3
Cipher    : TLS_AES_256_GCM_SHA384
Server Temp Key: X25519, 253 bits`
          }
        ],
        complexity: {
          notes: "TLS 1.3 reduces handshake from `2 RTT` (TLS 1.2) to `1 RTT` (`0-RTT` PSK resumption)."
        },
        prosCons: {
          advantages: [
            "End-to-end encryption, tamper detection, and Perfect Forward Secrecy",
            "1-RTT TLS 1.3 handshake cuts HTTPS connection latency in half"
          ],
          disadvantages: [
            "CA compromise or self-signed cert warnings require strict PKI hygiene (`Let's Encrypt` automation)",
            "0-RTT early data is vulnerable to replay attacks unless restricted to idempotent `GET`s"
          ],
          useCases: [
            "HTTPS (443), SMTPS/STARTTLS (587), IMAPS (993), DoT (853), mTLS zero-trust microservices"
          ]
        },
        examPoints: [
          "TLS 1.3 takes **1 RTT** (TLS 1.2 took **2 RTTs**) and removed static RSA key exchange so **Forward Secrecy (ECDHE)** is mandatory.",
          "Asymmetric crypto is used **only during the handshake** (for authentication & key agreement); bulk traffic uses **symmetric AEAD (`AES-GCM` / `ChaCha20`)**.",
          "**Mutual TLS (mTLS)** requires **both** server and client to present X.509 certificates."
        ],
        relatedConceptIds: ["cn-https", "cn-osi-layer6-presentation", "cn-vpn"],
        quickRevision: [
          {
            id: "qr-cn-tls-1",
            type: "Technical",
            question: "What is **Perfect Forward Secrecy (PFS)** in TLS, and which algorithm provides it?",
            answer: "PFS ensures that compromising a server's long-term private key **cannot decrypt previously captured traffic**, achieved via ephemeral **ECDHE** key exchange.",
            explanation: "Session keys depend on temporary random Diffie-Hellman secrets discarded as soon as the connection closes."
          },
          {
            id: "qr-cn-tls-2",
            type: "Comparison",
            question: "How many RTTs does a standard TLS 1.3 handshake take compared to TLS 1.2 (after TCP 3-way handshake)?",
            answer: "**1 RTT** for TLS 1.3 vs. **2 RTTs** for TLS 1.2.",
            explanation: "TLS 1.3 sends key shares immediately inside `ClientHello` instead of waiting for an extra round trip."
          }
        ]
      },
      {
        id: "cn-firewall",
        title: "Firewalls (Stateless Packet Filter, Stateful & NGFW/WAF)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Network Defense",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Firewall** is a network security barrier placed between trust zones that enforces **Allow / Deny** policies on packets based on IP/port headers (**Stateless Packet Filter**), active connection state (**Stateful Firewall**), or full Layer-7 payload inspection (**NGFW / WAF**).",
        whyItExists:
          "Exposed services need perimeter defense so attackers cannot probe internal admin ports (`22`, `3306`, `3389`) or exploit web applications.",
        howItWorks:
          "1. **Stateless Packet Filter (L3/L4 ACL)**: Inspects each packet individually (`SrcIP, DstIP, Protocol, SrcPort, DstPort`) against ordered rules with **Implicit Deny** at the bottom. Cannot tell if an inbound TCP packet is an authentic reply or a spoofed probe!\n2. **Stateful Inspection Firewall (L4)**: Tracks active connections in a **State Table** (`ESTABLISHED, RELATED`). Automatically permits returning traffic for valid outbound sessions while blocking unsolicited inbound packets.\n3. **Application / NGFW & WAF (L7)**: Decrypts/parses HTTP, DNS, or SQL payloads to block SQL injection, XSS, and unauthorized apps regardless of port.",
        keyDetails: [
          "**Rule Order Matters**: Firewalls evaluate rules **top-to-bottom (First Match Wins)** and end with an **Implicit Deny All**!",
          "**DMZ (Demilitarized Zone)**: Semi-trusted subnet hosting public web/mail servers isolated from both the Internet and the internal LAN.",
          "**Network Firewall vs. Host Firewall**: Perimeter appliance (`pfSense`, `AWS NACL/SG`) vs. local OS daemon (`iptables/nftables`, `ufw`, Windows Defender Firewall)."
        ],
        workedExample: {
          title: "Stateless ACL Failure vs. Stateful Return Tracking",
          scenario:
            "An internal PC (`10.0.1.5:54321`) requests HTTPS (`93.184.216.34:443`). The server sends a reply packet (`SrcPort=443 -> DstPort=54321`).",
          expectedOutcome:
            "A **Stateless ACL** requires blindly opening *all* inbound `SrcPort=443 -> DstPort>=1024` (allowing spoofed attacks!). A **Stateful Firewall** logs `(10.0.1.5:54321 <-> 93.184.216.34:443)` on outbound `SYN` and permits *only* that exact matching return flow."
        },
        visual: {
          title: "Firewall Generations: Stateless ACL vs. Stateful Table vs. L7 WAF",
          caption: "Inspection depth progresses from isolated L3/L4 packet headers to connection state tables and L7 payloads.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "stateless", title: "1. Stateless Filter", subtitle: "L3/L4 Headers", items: ["No Connection Memory", "Top-Down + Implicit Deny"], tone: "warn" },
              { id: "stateful", title: "2. Stateful Firewall", subtitle: "Tracks State Table", items: ["Allows Return Replies", "Blocks Unsolicited SYN"], tone: "accent" },
              { id: "waf", title: "3. NGFW / L7 WAF", subtitle: "Deep Inspection", items: ["Inspects HTTP/URLs", "Blocks SQLi / XSS"], tone: "success" }
            ],
            links: [
              { from: "stateless", to: "stateful", label: "+State Table" },
              { from: "stateful", to: "waf", label: "+L7 DPI" }
            ]
          },
          components: [
            { label: "Stateless ACL", desc: "Ultra-fast per-packet check; blind to TCP state." },
            { label: "Stateful Table", desc: "Remembers outbound sessions so return replies need no broad open ports." },
            { label: "WAF (L7)", desc: "Inspects HTTP body/headers to catch app-layer exploits on allowed Port 443." }
          ],
          walkthroughSteps: [
            "Step 1: Outbound HTTPS SYN from 10.0.1.5:54321 hits firewall rule allowing TCP/443 outbound.",
            "Step 2: Stateful firewall inserts active tuple into its State Table.",
            "Step 3: Return traffic from 93.184.216.34:443 matches ESTABLISHED state and passes; unsolicited inbound probes hit Implicit Deny."
          ]
        },
        examples: [
          {
            title: "Linux `iptables` Stateful Rule Ordering",
            description: "First-match-wins with `ESTABLISHED,RELATED` and `DROP` policy.",
            language: "bash",
            code: `# 1. Allow return traffic for existing outbound/permitted sessions
$ iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
# 2. Allow inbound HTTPS on port 443
$ iptables -A INPUT -p tcp --dport 443 -j ACCEPT
# 3. Implicit / Explicit Deny everything else
$ iptables -P INPUT DROP`,
            output: `Blocks port scans on SSH/DB ports while permitting valid HTTPS and return replies.`
          }
        ],
        complexity: {
          notes: "Stateless ACLs run at wire speed ($O(1)$ TCAM); Stateful tracking uses $O(1)$ hash-table lookups per packet; L7 WAF adds higher CPU parsing cost."
        },
        prosCons: {
          advantages: [
            "Enforces least-privilege network segmentation (`DMZ` vs. `Internal DB`)",
            "Stateful firewalls stop unsolicited port scanning automatically"
          ],
          disadvantages: [
            "L3/L4 firewalls **cannot** stop SQL injection or XSS riding inside allowed HTTPS Port 443 (requires L7 WAF)",
            "Misordered rules (`DENY ALL` placed above `ALLOW 443`) silently blackhole services"
          ],
          useCases: [
            "Enterprise perimeter gateways, AWS Security Groups (stateful) vs. Network ACLs (stateless), Kubernetes NetworkPolicies"
          ]
        },
        examPoints: [
          "Firewall rules are processed **top-to-bottom (First Match)** and always end with an **Implicit Deny All**.",
          "A **Stateless** firewall inspects every packet in isolation; a **Stateful** firewall remembers connection tuples (`SYN → ESTABLISHED`) to allow return traffic safely.",
          "**L3/L4 Firewalls** cannot detect **SQL Injection** over Port 443—that requires a **Layer-7 WAF**."
        ],
        relatedConceptIds: ["cn-proxy", "cn-nat", "cn-vpn", "cn-osi-layer7-application"],
        quickRevision: [
          {
            id: "qr-cn-fw-1",
            type: "Comparison",
            question: "Compare **AWS Security Groups** (Stateful) vs. **Network ACLs** (Stateless) when allowing inbound HTTPS (Port 443).",
            answer: "A **Stateful** firewall automatically permits the outbound HTTPS response to the client's ephemeral port; a **Stateless** ACL requires an explicit outbound rule permitting `1024–65535`.",
            explanation: "Stateless filters treat inbound and outbound directions completely independently."
          },
          {
            id: "qr-cn-fw-2",
            type: "Scenario",
            question: "An admin adds `ALLOW TCP 443` at Line 5 of an ACL, after `DENY IP ANY ANY` at Line 4. Will HTTPS traffic pass?",
            answer: "**No.** Line 4 matches first and drops the packet before Line 5 is ever evaluated.",
            explanation: "ACLs follow strict top-down First-Match evaluation."
          }
        ]
      },
      {
        id: "cn-proxy",
        title: "Forward Proxy vs. Reverse Proxy (Caching, LB & TLS Termination)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Network Defense",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Proxy Server** acts as an application-layer intermediary terminating client TCP connections and opening new ones on their behalf: a **Forward Proxy** sits in front of **clients** (outbound filtering, anonymity), whereas a **Reverse Proxy** sits in front of **backend servers** (load balancing, TLS termination, caching).",
        whyItExists:
          "Directly exposing internal web clients or backend microservices creates security, scalability, and management headaches solved cleanly by an intelligent L7 middlebox.",
        howItWorks:
          "1. **Forward Proxy (Client-Side)**: Clients explicitly configure proxy (`10.0.0.10:3128`). Proxy intercepts outbound requests, enforces corporate URL filtering/caching, hides the client's real IP from external sites, and handles `CONNECT` tunnels for HTTPS.\n2. **Reverse Proxy (Server-Side — `Nginx`, `HAProxy`, `Cloudflare`)**: External clients believe they are talking directly to `api.revizo.in` (the Reverse Proxy's IP). The proxy terminates TLS, caches static assets, scrubs bad requests (WAF), and distributes traffic across backend pools (`10.0.2.10:8080`, `.11:8080`).",
        keyDetails: [
          "**Who It Protects**: **Forward Proxy** protects/controls **Clients**; **Reverse Proxy** protects/scales **Servers**!",
          "**Dual TCP Connections**: Unlike L3 routers/NAT (which forward the same TCP connection), a proxy **terminates** Client↔Proxy TCP and initiates a **separate** Proxy↔Server TCP session.",
          "**X-Forwarded-For**: Reverse proxies attach the HTTP header `X-Forwarded-For` so backends still learn the real client IP."
        ],
        workedExample: {
          title: "Nginx Reverse Proxy Serving 3 Node.js Backends",
          scenario:
            "Browser visits `https://revizo.in/api` (`203.0.113.50:443`, Nginx Reverse Proxy) fronting internal servers `10.0.2.10:8080` and `10.0.2.11:8080`.",
          expectedOutcome:
            "Client completes TLS 1.3 handshake with **Nginx** (`203.0.113.50`). Nginx decrypts, checks cache, attaches `X-Forwarded-For: <ClientIP>`, and forwards plain/internal HTTP to `10.0.2.10:8080`—clients never learn or directly reach `.10` or `.11`."
        },
        visual: {
          title: "Forward Proxy (Protects Clients) vs. Reverse Proxy (Protects Servers)",
          caption: "Forward Proxy hides internal clients from the Internet; Reverse Proxy hides internal backend servers from clients.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "cli", title: "Internal Clients", subtitle: "10.0.1.x", items: ["Office Laptops"], tone: "accent" },
              { id: "fwd", title: "Forward Proxy", subtitle: "Squid :3128", items: ["URL Blocklist", "Hides Client IP"], tone: "warn" },
              { id: "net", title: "Public Internet", subtitle: "Untrusted", items: ["Port 443"], tone: "neutral" },
              { id: "rev", title: "Reverse Proxy", subtitle: "Nginx / CDN", items: ["TLS Offload", "Load Balancing"], tone: "success" },
              { id: "srv", title: "Backend Pool", subtitle: "10.0.2.10–11", items: ["Hidden App Nodes"], tone: "accent" }
            ],
            links: [
              { from: "cli", to: "fwd", label: "Proxy Req" },
              { from: "fwd", to: "net", label: "Src=ProxyIP" },
              { from: "net", to: "rev", label: "HTTPS :443" },
              { from: "rev", to: "srv", label: "LB HTTP :8080" }
            ]
          },
          components: [
            { label: "Forward Proxy", desc: "Acts on behalf of internal clients (outbound URL filtering, anonymity)." },
            { label: "Reverse Proxy", desc: "Acts on behalf of origin servers (TLS termination, caching, WAF, load balancing)." }
          ],
          walkthroughSteps: [
            "Step 1: Office client sends outbound request via Forward Proxy, which filters allowed URLs and masks client IP.",
            "Step 2: Request crosses Internet to target domain's Reverse Proxy (Nginx/Cloudflare).",
            "Step 3: Reverse Proxy terminates TLS and routes the request to healthy hidden backend 10.0.2.10:8080."
          ]
        },
        comparisonTable: {
          title: "Forward Proxy vs. Reverse Proxy",
          headers: ["Feature", "Forward Proxy", "Reverse Proxy"],
          rows: [
            ["Sits In Front Of", "Clients (outbound edge)", "Servers (inbound edge)"],
            ["Whose Identity is Hidden", "Client IPs hidden from Internet", "Backend server IPs hidden from clients"],
            ["Client Awareness", "Client explicitly configured for proxy", "Transparent—client thinks proxy IS the server"],
            ["Primary Goals", "Egress filtering, bypass blocks, client anonymity", "Load balancing, TLS offload, CDN cache, WAF"]
          ]
        },
        examples: [
          {
            title: "Nginx Reverse Proxy Configuration Snippet",
            description: "Terminating HTTPS and forwarding to an internal upstream pool.",
            language: "text",
            code: `upstream app_pool { server 10.0.2.10:8080; server 10.0.2.11:8080; }
server {
  listen 443 ssl;
  location /api {
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_pass http://app_pool;
  }
}`,
            output: `Clients connect only to port 443; backend nodes remain unreachable directly.`
          }
        ],
        complexity: {
          notes: "Terminating TLS and parsing HTTP adds a small microservice hop (~0.2–1 ms), easily offset by connection pooling and L7 caching."
        },
        prosCons: {
          advantages: [
            "Centralizes SSL/TLS certificates, DDoS absorption, gzip compression, and zero-downtime server swaps",
            "Forward proxies enforce enterprise acceptable-use policies and cache repeated downloads"
          ],
          disadvantages: [
            "Single reverse proxy becomes a bottleneck/SPOF unless clustered with VIP/anycast",
            "Proxy terminates TLS, meaning admins must trust proxy logs/keys"
          ],
          useCases: [
            "Forward: Corporate Squid proxy, VPN egress gateway; Reverse: Nginx, Envoy, Cloudflare CDN, AWS ALB"
          ]
        },
        examPoints: [
          "Classic distinction: **Forward Proxy** protects/filters **Clients**; **Reverse Proxy** protects/load-balances **Servers**!",
          "A **CDN (Cloudflare/Akamai)** and **Application Load Balancer** are specialized **Reverse Proxies**.",
          "Reverse proxies inject **`X-Forwarded-For`** so backend logs record the real client IP instead of the proxy's local IP."
        ],
        relatedConceptIds: ["cn-firewall", "cn-nat", "cn-https", "cn-http"],
        quickRevision: [
          {
            id: "qr-cn-proxy-1",
            type: "Comparison",
            question: "You deploy Nginx in front of 4 Python API servers to handle TLS termination and round-robin load balancing. Is Nginx a Forward or Reverse Proxy?",
            answer: "A **Reverse Proxy**.",
            explanation: "It sits in front of the servers on the server's side, hiding backend topology from external clients."
          },
          {
            id: "qr-cn-proxy-2",
            type: "Technical",
            question: "Why do web apps behind a Reverse Proxy often log `127.0.0.1` or `10.0.0.2` for every visitor unless configured properly?",
            answer: "Because the reverse proxy opens a **new TCP connection** to the backend using its own IP; the backend must read the **`X-Forwarded-For`** HTTP header.",
            explanation: "Unlike NAT/routers, an L7 proxy terminates the client's TCP socket and initiates a separate backend socket."
          }
        ]
      },
      {
        id: "cn-nat",
        title: "NAT & PAT (Network Address / Port Address Translation)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Address Translation",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**NAT (Network Address Translation, RFC 3022)** rewrites private RFC 1918 IP addresses into public IPv4 addresses at an edge router, while **PAT (Port Address Translation / NAT Overload)** also rewrites **TCP/UDP Source Ports** so **thousands of private hosts share a single public IP**.",
        whyItExists:
          "IPv4 provides only 4.3 billion addresses, far too few for every home laptop, smartphone, and IoT sensor; PAT allowed the Internet to keep scaling before IPv6 adoption.",
        howItWorks:
          "1. **Static NAT (`1-to-1`)**: Permanently maps one private IP (`10.0.1.10`) ↔ one dedicated public IP (`203.0.113.10`).\n2. **Dynamic NAT (`N-to-M`)**: Maps private IPs dynamically from a smaller pool of public IPs (exhausts once all pool IPs are busy).\n3. **PAT / NAT Overload (`Many-to-1`)**: Home/office routers map `(192.168.1.5:51001)` → `(203.0.113.5:60001)` and `(192.168.1.9:51001)` → `(203.0.113.5:60002)` in a **NAT Translation Table**!\n4. **Checksum Updates**: Because NAT alters IP and TCP/UDP headers, the router must recalculate both the **IPv4 Header Checksum** and **TCP/UDP Checksum**.",
        keyDetails: [
          "**PAT Capacity**: Up to `~65,000` concurrent flows per destination per public IP (limited by 16-bit port numbers).",
          "**Port Forwarding (`DNAT`)**: Hosting a server behind NAT requires static Destination NAT (e.g., Public `:80` → Private `192.168.1.50:80`).",
          "**Breakage**: NAT breaks IPsec AH (which hashes IP headers) and peer-to-peer inbound discovery (requiring **STUN/TURN**)."
        ],
        workedExample: {
          title: "PAT Disambiguating Two Laptops Using Identical Source Port `51001`",
          scenario:
            "`Laptop A` (`192.168.1.5:51001`) and `Laptop B` (`192.168.1.9:51001`) simultaneously connect to `93.184.216.34:443` through a NAT router owning one public IP `203.0.113.5`.",
          expectedOutcome:
            "PAT rewrites `A` to `203.0.113.5:60001` and `B` to `203.0.113.5:60002`. When replies hit `203.0.113.5:60002`, the NAT table restores `DstIP=192.168.1.9, DstPort=51001` cleanly!"
        },
        visual: {
          title: "PAT (Many-to-One NAT Overload) Translation Table",
          caption: "Unique translated source ports (60001 vs 60002) let Laptop A and B share one public IP 203.0.113.5.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Private LAN Packets (Duplicate Port 51001)",
            beforeHeaders: ["Host", "Inside Src IP:Port", "Dst IP:Port"],
            beforeRows: [
              ["Laptop A", "192.168.1.5 : 51001", "93.184.216.34:443"],
              ["Laptop B", "192.168.1.9 : 51001", "93.184.216.34:443"]
            ],
            afterTitle: "After Edge PAT Translation (1 Public IP)",
            afterTables: [
              {
                name: "NAT Translation Table (Public 203.0.113.5)",
                headers: ["Outside Public IP:Port", "Mapped Private IP:Port"],
                rows: [
                  ["203.0.113.5 : 60001", "192.168.1.5 : 51001"],
                  ["203.0.113.5 : 60002", "192.168.1.9 : 51001"]
                ]
              }
            ]
          },
          components: [
            { label: "Inside Local IP:Port", desc: "Private RFC 1918 address + client's chosen ephemeral port." },
            { label: "Outside Global IP:Port", desc: "Router's single public IP + newly allocated unique port (60001/60002)." }
          ],
          walkthroughSteps: [
            "Step 1: Laptop A sends packet from 192.168.1.5:51001; router assigns public port 60001 and logs table row.",
            "Step 2: Laptop B also happens to pick port 51001; router detects collision and allocates unique port 60002.",
            "Step 3: Return packet arriving at 203.0.113.5:60002 translates backward cleanly to 192.168.1.9:51001."
          ]
        },
        examples: [
          {
            title: "Linux Masquerade (PAT) Rule",
            description: "Standard outbound PAT overload rule on Linux routers.",
            language: "bash",
            code: `$ iptables -t nat -A POSTROUTING -o eth_wan -j MASQUERADE`,
            output: `Automatically translates all internal private source IPs+ports to eth_wan's public IP.`
          }
        ],
        complexity: {
          notes: "Per-packet NAT table lookup is $O(1)$ hash lookup; requires stateful connection table memory on the router."
        },
        prosCons: {
          advantages: [
            "Extends IPv4 lifespan massively by letting millions of devices share scarce public IPs",
            "Provides accidental perimeter obscurity against unsolicited inbound scans"
          ],
          disadvantages: [
            "Breaks end-to-end IP principle, complicates peer-to-peer/VoIP (`SIP/FTP`), and requires Port Forwarding for internal servers",
            "Rewriting Layer 3/4 headers adds router state and prevents pure stateless failover"
          ],
          useCases: [
            "Every home Wi-Fi router, corporate Internet egress (`NAT Gateway`), Carrier-Grade NAT (`CGNAT`)"
          ]
        },
        examPoints: [
          "**PAT (NAT Overload)** uses **Port Numbers** (`Many-to-1`), whereas basic **Static/Dynamic NAT** maps **IP-to-IP only** (`1-to-1` / `N-to-M`).",
          "ICMP has no TCP/UDP ports, so PAT tracks ICMP using its **Identifier** field.",
          "Remember **NAT is NOT a security firewall substitute**—use explicit firewall rules alongside NAT, and remember IPv6 eliminates the need for NAT!"
        ],
        relatedConceptIds: ["cn-public-vs-private-ip", "cn-ipv4", "cn-firewall"],
        quickRevision: [
          {
            id: "qr-cn-nat-1",
            type: "Technical",
            question: "What happens if two LAN hosts behind a PAT router simultaneously choose the exact same ephemeral source port (`50000`) to visit the same website?",
            answer: "The PAT router assigns **two distinct public source ports** (e.g., `61001` and `61002`) in its NAT table so return packets never collide.",
            explanation: "PAT translates both the source IP *and* the source port when needed."
          },
          {
            id: "qr-cn-nat-2",
            type: "Comparison",
            question: "How many internal hosts can access the Internet concurrently through Dynamic NAT with 4 public IPs vs. PAT with 1 public IP?",
            answer: "Dynamic NAT (without PAT) supports at most **4 concurrent hosts**; **PAT** with 1 public IP supports **tens of thousands** of concurrent sessions.",
            explanation: "Dynamic NAT maps 1 public IP per active host; PAT multiplexes via ~65,000 ports."
          }
        ]
      },
      {
        id: "cn-vpn",
        title: "VPN (Virtual Private Network — IPsec Tunnel & WireGuard/TLS)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Tunneling & Privacy",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "**A VPN (Virtual Private Network)** creates an encrypted **virtual point-to-point tunnel** across an untrusted public network (the Internet), encapsulating original private packets inside encrypted outer packets so remote users or branch offices communicate securely as if directly wired to the private LAN.",
        whyItExists:
          "Leasing dedicated private fiber lines across cities or countries costs fortunes; VPNs turn cheap public Internet connections into authenticated, confidential enterprise links.",
        howItWorks:
          "1. **Tunnel Encapsulation**: Inner private IP packet (`Src: 10.1.0.5 -> Dst: 10.2.0.10`) is **encrypted + authenticated**, then wrapped inside a brand-new **outer IP header** (`Src: 203.0.113.1 -> Dst: 198.51.100.2`) routable across the public Internet.\n2. **IPsec (L3 Standard — `ESP` Protocol 50)**:\n   - **Transport Mode**: Encrypts L4 payload only, keeping original IP header (host-to-host).\n   - **Tunnel Mode**: Encrypts the **entire inner IP packet** and prepends a new outer IP header (used for Site-to-Site & Remote-Access VPNs!).\n3. **Modern Alternatives**: **WireGuard** (lean UDP kernel crypto, Curve25519 + ChaCha20) and **SSL/TLS VPNs** (`OpenVPN` over UDP/TCP 443, piercing strict hotel firewalls).",
        keyDetails: [
          "**MTU Overhead Trap**: Adding outer IP + ESP/UDP headers (~50–80 bytes) shrinks effective tunnel MTU to `~1,420 bytes` (`MSS clamping` avoids fragmentation).",
          "**Full Tunnel vs. Split Tunnel**: **Full Tunnel** routes *all* Internet traffic (`0.0.0.0/0`) through the corporate VPN; **Split Tunnel** routes only corporate subnets (`10.0.0.0/8`) via VPN and sends YouTube/Zoom direct.",
          "**IPsec Protocols**: **AH (Proto 51)** = integrity only (breaks NAT!); **ESP (Proto 50)** = encryption + integrity (supports NAT-T on **UDP 4500**)."
        ],
        workedExample: {
          title: "Site-to-Site IPsec Tunnel Mode Packet Anatomy",
          scenario:
            "Branch host `10.1.0.5` sends a packet to HQ server `10.2.0.10` across Branch Gateway (`203.0.113.1`) ↔ HQ Gateway (`198.51.100.2`).",
          expectedOutcome:
            "On the public wire, sniffers see `[Outer IP: 203.0.113.1 -> 198.51.100.2] [ESP Encrypted: {Inner IP: 10.1.0.5 -> 10.2.0.10 | TCP | Data}]`—internal IPs and payloads are completely invisible!"
        },
        visual: {
          title: "IPsec Tunnel Mode Double-Encapsulation",
          caption: "The entire inner private IP packet (10.1→10.2) is encrypted inside ESP and wrapped in a public outer IP header.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Outer L2", value: "ISP MACs", highlight: "dim" },
              { index: "Outer IP", value: "203.0.113.1 → 198.51.100.2", highlight: "warn" },
              { index: "ESP Hdr", value: "SPI | Seq#", highlight: "accent" },
              { index: "Encrypted", value: "[Inner IP 10.1→10.2 + TCP + Data]", highlight: "success" },
              { index: "ESP Auth", value: "Integrity Tag", highlight: "accent" }
            ],
            pointers: [
              { label: "Internet Reads", cellIndex: 1, color: "warn" },
              { label: "Ciphertext", cellIndex: 3, color: "success" }
            ],
            bracket: { from: 3, to: 3, label: "Protected by AES-GCM / ChaCha20" }
          },
          components: [
            { label: "Outer Public IP", desc: "Allows ISP routers to forward packet between branch and HQ public gateways." },
            { label: "Encrypted Inner Packet", desc: "Hides private 10.x endpoints, ports, and payload from ISPs." }
          ],
          walkthroughSteps: [
            "Step 1: Host 10.1.0.5 sends normal private packet toward 10.2.0.10 to Branch Gateway.",
            "Step 2: Branch Gateway encrypts the entire inner packet inside ESP and prepends Outer IP 203.0.113.1 → 198.51.100.2.",
            "Step 3: HQ Gateway decrypts ESP, strips Outer IP, and forwards original 10.1.0.5 → 10.2.0.10 packet into HQ LAN."
          ]
        },
        comparisonTable: {
          title: "VPN Technologies Comparison",
          headers: ["VPN Type", "OSI Layer", "Transport / Ports", "Key Strength"],
          rows: [
            ["IPsec (IKEv2 + ESP)", "Layer 3", "UDP 500/4500, IP Proto 50", "Hardware-accelerated Site-to-Site standard"],
            ["WireGuard", "Layer 3", "UDP (e.g., 51820)", "Ultra-fast minimal codebase, instant roaming"],
            ["TLS / SSL VPN (OpenVPN)", "Layer 4/7", "TCP/UDP 443 or 1194", "Traverses restrictive Port-443-only firewalls"]
          ]
        },
        examples: [
          {
            title: "WireGuard Interface Verification",
            description: "Inspecting peer public key, endpoint, and allowed private subnets.",
            language: "bash",
            code: `$ sudo wg show`,
            output: `interface: wg0
  listening port: 51820
peer: xTIBA5rboUvnH4htodjb6e697QjLERt1NAB4mZqp8Dg=
  endpoint: 198.51.100.2:51820
  allowed ips: 10.2.0.0/16`
          }
        ],
        complexity: {
          notes: "Double headers lower effective MTU by `~50–80 bytes`; kernel-space WireGuard/IPsec hits multi-Gbps speeds."
        },
        prosCons: {
          advantages: [
            "Secures private corporate subnets across untrusted public Wi-Fi and cheap ISP broadband",
            "Supports both Site-to-Site branch links and Remote-Access employee laptops"
          ],
          disadvantages: [
            "Encryption overhead + hairpinned full-tunnel routing increases latency",
            "Adds MTU overhead that drops oversized packets if PMTUD/MSS clamping is misconfigured"
          ],
          useCases: [
            "Remote employee access to internal dashboards, cloud VPC site-to-site tunnels, public Wi-Fi protection"
          ]
        },
        examPoints: [
          "**IPsec Tunnel Mode** encrypts the **entire inner IP packet** (used by gateways); **Transport Mode** encrypts only the payload (used host-to-host).",
          "**ESP (Protocol 50)** provides **encryption + integrity**; **AH (Protocol 51)** provides integrity only (no encryption).",
          "**Split Tunneling** sends only private corporate routes over the VPN, reducing gateway bandwidth load compared to **Full Tunneling**."
        ],
        relatedConceptIds: ["cn-encapsulation", "cn-tls-ssl", "cn-nat", "cn-firewall"],
        quickRevision: [
          {
            id: "qr-cn-vpn-1",
            type: "Comparison",
            question: "What is the key difference between **IPsec Transport Mode** and **IPsec Tunnel Mode**?",
            answer: "**Transport Mode** encrypts only the payload keeping the original IP header; **Tunnel Mode** encrypts the **entire original IP packet** and wraps it inside a new outer IP header.",
            explanation: "Gateway-to-gateway Site-to-Site VPNs require Tunnel Mode so private RFC 1918 inner headers are hidden on the public Internet."
          },
          {
            id: "qr-cn-vpn-2",
            type: "Scenario",
            question: "Why does HTTPS over a Split-Tunnel VPN reach `youtube.com` directly while SSH to `10.20.0.5` goes through the office VPN?",
            answer: "Split tunneling routes **only specific corporate CIDR prefixes (`10.20.0.0/16`)** through the virtual VPN interface, leaving `0.0.0.0/0` on the local ISP.",
            explanation: "This avoids congesting corporate headquarters' Internet pipe with streaming video."
          }
        ]
      },
      {
        id: "cn-socket-programming",
        title: "Socket Programming (TCP/UDP Client-Server API Lifecycle)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Network Programming",
        syllabusTags: ["Networking Concepts (10%)"],
        definition:
          "A **Socket** is an OS kernel communication endpoint uniquely identified by `(Protocol, LocalIP, LocalPort)`—and for connected TCP sockets, the full **5-tuple** `(Proto, LocalIP, LocalPort, RemoteIP, RemotePort)`—exposing the standard **BSD/POSIX Socket API** (`socket → bind → listen → accept / connect → send/recv → close`).",
        whyItExists:
          "Applications written in Python, C, Java, or Go need a uniform file-descriptor abstraction to drive the OS kernel's TCP/IP stack without touching raw NIC drivers.",
        howItWorks:
          "1. **Server Lifecycle (TCP)**:\n   - `socket()`: Allocates socket descriptor (`AF_INET`, `SOCK_STREAM` for TCP or `SOCK_DGRAM` for UDP).\n   - `bind(IP, Port)`: Claims a local port (e.g., `0.0.0.0:8080`).\n   - `listen(backlog)`: Marks socket passive (`LISTEN`) and creates SYN/accept queues.\n   - `accept()`: Blocks until a client completes the 3-way handshake, returning a **brand-new connected socket** for that client while the listening socket stays ready for the next client!\n2. **Client Lifecycle (TCP)**: `socket()` → `connect(serverIP, 8080)` (triggers OS 3-way handshake!) → `send()/recv()` → `close()` (triggers `FIN`).\n3. **UDP Difference**: Connectionless UDP servers call `socket()` → `bind()` → `recvfrom()/sendto()`, skipping `listen()` and `accept()` entirely.",
        keyDetails: [
          "**`accept()` Returns a NEW Socket**: Crucial detail! A web server on Port `8080` uses 1 `listening_sock` plus $N$ connected `client_sock` descriptors—all sharing local port `8080` (`distinguished by remote IP:Port`)!",
          "**`SOCK_STREAM` vs. `SOCK_DGRAM`**: `SOCK_STREAM` = TCP; `SOCK_DGRAM` = UDP.",
          "**Scalable I/O Multiplexing**: Handling 10,000+ concurrent sockets uses non-blocking `epoll` (Linux) / `kqueue` (macOS) instead of spawning 10,000 OS threads."
        ],
        workedExample: {
          title: "Tracing a TCP Client Connecting to an Echo Server on Port `8080`",
          scenario:
            "Server binds `0.0.0.0:8080` (`fd=3`) and calls `listen(128)` + `accept()`. Client (`10.0.0.5`) calls `connect('10.0.0.10', 8080)`.",
          expectedOutcome:
            "Kernel runs 3-way handshake; `accept()` unblocks returning **`conn_fd=4`** representing `(TCP, 10.0.0.10:8080, 10.0.0.5:54321)`. Server reads `"
            + "`\"hello\"` from `fd=4`, writes `"
            + "`\"hello\"` back, while `fd=3` keeps listening on `8080`."
        },
        visual: {
          title: "POSIX TCP Server vs. Client Socket API Sequence",
          caption: "connect() triggers the 3-way handshake; accept() returns a dedicated client socket while listen() remains active.",
          spec: {
            kind: "sequence",
            actors: ["TCP Server", "TCP Client"],
            messages: [
              { step: 1, from: 0, to: 0, label: "socket() → bind(:8080) → listen() → accept() blocks", tone: "dim" },
              { step: 2, from: 1, to: 0, label: "socket() → connect(:8080) [3-Way SYN/SYN-ACK/ACK]", tone: "accent" },
              { step: 3, from: 0, to: 1, label: "accept() returns new conn_fd; send()/recv() loop", tone: "success" },
              { step: 4, from: 1, to: 0, label: "close() [4-Way FIN-ACK teardown]", tone: "warn" }
            ]
          },
          components: [
            { label: "listen_fd (Port 8080)", desc: "Passive socket only accepts incoming handshakes; never carries user bytes." },
            { label: "conn_fd (5-Tuple)", desc: "Dedicated per-client file descriptor returned by accept()." }
          ],
          walkthroughSteps: [
            "Step 1: Server runs socket(), bind(:8080), listen(), and blocks in accept().",
            "Step 2: Client calls connect(), causing kernel to complete the TCP 3-way handshake.",
            "Step 3: Server's accept() returns a dedicated conn_fd for send()/recv(); close() triggers FIN teardown."
          ]
        },
        examples: [
          {
            title: "Minimal Python TCP Echo Server & Client",
            description: "Illustrating `SOCK_STREAM`, `bind`, `listen`, `accept`, and `connect`.",
            language: "python",
            code: `# Server
import socket
srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
srv.bind(("0.0.0.0", 8080))
srv.listen(5)
conn, addr = srv.accept()   # New connected socket!
data = conn.recv(1024)
conn.sendall(data)
conn.close(); srv.close()`,
            output: `accept() returns (conn, ('10.0.0.5', 54321)) — srv stays on :8080 while conn exchanges data.`
          }
        ],
        complexity: {
          notes: "Thread-per-connection costs $O(N)$ MB stack RAM; event-driven `epoll` handles $100\\text{k}+$ concurrent sockets in $O(1)$ per active event."
        },
        prosCons: {
          advantages: [
            "Universal cross-OS abstraction (`POSIX` / `Winsock`) for TCP, UDP, and Unix domain IPC",
            "Non-blocking I/O (`epoll`) scales to tens of thousands of simultaneous clients (`C10K+`)"
          ],
          disadvantages: [
            "Blocking `accept()`/`recv()` freezes threads unless pooled or multiplexed asynchronously",
            "Raw TCP `recv(1024)` may return partial messages (app framing required!)"
          ],
          useCases: [
            "Web servers (`Nginx`, `Node.js`, `FastAPI`), game servers, database drivers, Redis/Kafka"
          ]
        },
        examPoints: [
          "Exact TCP Server call order: **`socket() → bind() → listen() → accept() → recv()/send() → close()`**.",
          "Can 10,000 clients connect simultaneously to a single server's **Port 8080**? **YES** — TCP identifies sockets by the full **5-tuple** `(Proto, SrcIP, SrcPort, DstIP, DstPort)`!",
          "UDP skips `listen()` and `accept()`, using `recvfrom()` / `sendto()` directly on the bound `SOCK_DGRAM` socket."
        ],
        relatedConceptIds: ["cn-tcp-handshake", "cn-tcp-termination", "cn-tcp", "cn-udp"],
        quickRevision: [
          {
            id: "qr-cn-sock-1",
            type: "Technical",
            question: "Why can a web server accept 5,000 simultaneous connections all targeting local **Port 443** without port conflicts?",
            answer: "Because each connected socket returned by `accept()` is uniquely keyed by the **full 5-tuple** `(TCP, ServerIP, 443, ClientIP, ClientPort)`.",
            explanation: "Even two tabs from the same client IP have distinct ephemeral `ClientPort` numbers."
          },
          {
            id: "qr-cn-sock-2",
            type: "Technical",
            question: "Which two POSIX system calls are present in a TCP server's setup flow but **omitted** in a UDP server?",
            answer: "**`listen()`** and **`accept()`**.",
            explanation: "UDP is connectionless, so there is no handshake backlog (`listen`) or per-client connected socket (`accept`)."
          }
        ]
      }
    ]
  }
];
