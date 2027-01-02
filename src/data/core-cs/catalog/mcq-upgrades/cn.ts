import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_CN: Record<string, McqUpgrade> = {
  "qr-cn-fund-1": {
    options: [
      "It drops by half because bits travel twice as fast through the fiber",
      "It doubles because higher bandwidth creates more signal dispersion",
      "It stays unchanged, since propagation delay depends only on distance and signal speed",
      "It drops slightly due to reduced transmission delay in the repeater buffers",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-fund-2": {
    options: [
      "It enables statistical multiplexing, sharing links across bursty traffic without reserving idle bandwidth",
      "It guarantees fixed, zero-jitter latency for every web request across the core network",
      "It removes all protocol header overhead so every byte transmitted carries user payload",
      "It establishes a dedicated physical circuit path for each TCP connection before sending data",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-scope-1": {
    options: [
      "PAN (Personal Area Network)",
      "MAN (Metropolitan Area Network) leased from an ISP",
      "WAN (Wide Area Network)",
      "LAN / CAN (Campus Area Network)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-scope-2": {
    options: [
      "PAN (Personal Area Network)",
      "WAN (Wide Area Network)",
      "CAN (Campus Area Network)",
      "LAN (Local Area Network)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-topo-1": {
    options: [
      "56 cables and 8 ports per router",
      "28 cables and 7 ports per router",
      "28 cables and 8 ports per router",
      "16 cables and 7 ports per router",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-topo-2": {
    options: [
      "Physical topology is only for WANs, while logical topology is only for LANs",
      "Physical topology describes IP subnetting, while logical topology describes MAC addressing",
      "Physical topology is the signal/frame flow path, while logical topology is the cable/hardware layout",
      "Physical topology is the cable/hardware layout, while logical topology is the signal/frame flow path",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-bus-1": {
    options: [
      "Signals reflect off the open end, interfering with frames and collapsing the whole bus",
      "Only the node closest to the missing terminator loses connectivity",
      "The bus automatically switches to a logical ring topology until re-terminated",
      "Transmission speed doubles because impedance drops at the open cable end",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-bus-2": {
    options: [
      "Bus cables cannot carry encrypted TLS or IPsec payloads",
      "Bus terminators broadcast ARP passwords periodically to every host",
      "Every node physically receives every frame and can sniff traffic in promiscuous mode",
      "Bus topology requires every host to run without a firewall or MAC address",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-star-1": {
    options: [
      "Only 1 host (the host on cable #17)",
      "All 24 hosts, because the star acts like an open bus",
      "12 hosts (all ports sharing the same backplane bank)",
      "0 hosts, because switches automatically reroute traffic through neighboring PCs",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-star-2": {
    options: [
      "Adding a new host requires taking down the entire LAN",
      "Every frame must circulate sequentially through every host",
      "A single broken host cable takes down the whole network",
      "The central hub or switch is a Single Point of Failure (SPOF)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-ring-1": {
    options: [
      "The destination node immediately after reading the payload",
      "The original sender after the frame completes a full trip around the ring",
      "The nearest Layer 3 router connected to the ring",
      "The central MAU hub using CSMA/CD jamming",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-ring-2": {
    options: [
      "Token Ring eliminates cabling overhead compared to coaxial bus Ethernet backbones",
      "Token Ring allows unlimited nodes to transmit simultaneously on the same shared ring",
      "Token Ring gives collision-free deterministic latency under load, unlike CSMA/CD",
      "Token Ring eliminates propagation delay completely across multi-kilometer fiber links",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-mesh-1": {
    options: [
      "5 new links (total goes from 15 to 20)",
      "7 new links (total goes from 15 to 22)",
      "6 new links (total goes from 15 to 21)",
      "12 new links (total goes from 15 to 27)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-mesh-2": {
    options: [
      "Full Mesh grows as O(N²), making cabling and port counts impractical at large scale",
      "Full Mesh cannot forward IPv4 packets without Spanning Tree Protocol",
      "Full Mesh reduces fault tolerance compared to a single-ring topology",
      "Full Mesh restricts every router to at most two physical interfaces",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-tree-1": {
    options: [
      "No, PC1 loses connectivity to both PC2 and PC3 immediately",
      "Yes, PC1 reaches both PC2 and PC3 through redundant broadcast flooding",
      "PC1 can reach PC3, but cannot reach PC2",
      "PC1 can reach PC2 (same subtree via BldgA-SW), but cannot reach PC3",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-tree-2": {
    options: [
      "To convert Layer 2 switches into BGP border routers automatically",
      "To block redundant links logically, forming a loop-free Tree topology",
      "To enable CSMA/CD collision detection across full-duplex fiber trunks",
      "To aggregate multiple physical links into a single IPv4 subnet mask",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-osi-1": {
    options: [
      "L4: Packet, L3: Segment/Datagram, L2: Frame, L1: Bit",
      "L4: Segment (TCP) / Datagram (UDP), L3: Packet, L2: Frame, L1: Bit",
      "L4: Segment/Datagram, L3: Frame, L2: Packet, L1: Symbol",
      "L4: Message, L3: Packet, L2: Segment, L1: Bit",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-osi-2": {
    options: [
      "Layers 1 and 2 only",
      "Layers 1 through 4 (including TCP port inspection)",
      "Layers 3 and 4 only",
      "Layers 1, 2, and 3 (Physical, Data Link, and Network)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-l1-1": {
    options: [
      "It is a Layer 1 repeater that floods bits out all ports in one half-duplex collision domain",
      "It splits every port into a separate VLAN, dropping inter-host broadcast frames",
      "It runs CRC-32 checks on every frame and queues valid traffic per destination MAC",
      "It performs NAT translation across all 4 ports using a single shared IP address",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-l1-2": {
    options: [
      "Layer 3 (Network Layer)",
      "Layer 2 (Data Link Layer) MAC sublayer",
      "Layer 1 (Physical Layer)",
      "Layer 4 (Transport Layer)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-l2-1": {
    options: [
      "TCP (Transmission Control) and UDP (User Datagram)",
      "IP (Internet Protocol) and ARP (Address Resolution)",
      "PHY (Physical Medium) and PCS (Physical Coding)",
      "LLC (Logical Link Control) and MAC (Media Access Control)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-l2-2": {
    options: [
      "It silently drops the corrupted frame",
      "It sends an ICMP Destination Unreachable message to the sender",
      "It sends a TCP RST segment to trigger immediate retransmission",
      "It floods the frame out all ports so the destination host can repair the bits",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-l3-1": {
    options: [
      "Layer 2 handles encryption and compression, while Layer 3 handles port multiplexing",
      "Layer 2 is host-to-host across the Internet (IP), while Layer 3 is hop-to-hop (MAC)",
      "Layer 2 is hop-to-hop on a single link (MAC), while Layer 3 is host-to-host across networks (IP)",
      "Layer 2 provides reliable ordered delivery, while Layer 3 delivers raw voltage levels",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-l3-2": {
    options: [
      "A Layer 1 Hub",
      "A Router (Layer 3)",
      "A Layer 2 Switch with all ports in the default VLAN",
      "A passive Ethernet Bridge",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-l4-1": {
    options: [
      "Layer 4 (Transport Layer) using 16-bit port numbers",
      "Layer 3 (Network Layer) using 32-bit IPv4 addresses",
      "Layer 2 (Data Link Layer) using 48-bit MAC addresses",
      "Layer 5 (Session Layer) using TLS session tickets",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-l4-2": {
    options: [
      "1 to 1024",
      "1024 to 49151",
      "0 to 1023",
      "49152 to 65535",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-l5-1": {
    options: [
      "Layer 6 (Presentation Layer)",
      "Layer 4 (Transport Layer)",
      "Layer 7 (Application Layer)",
      "Layer 5 (Session Layer)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-l5-2": {
    options: [
      "It splits Session duties between the Network Access and Internet layers",
      "It omits a separate Session layer; apps manage session state in the Application layer",
      "It relies strictly on TCP sequence numbers as checkpoint markers",
      "It moves Session state into the IPv4 Options header",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-l6-1": {
    options: [
      "Layer 5 (Session Layer)",
      "Layer 6 (Presentation Layer)",
      "Layer 4 (Transport Layer)",
      "Layer 7 (Application Layer)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-l6-2": {
    options: [
      "TLS headers strip gzip magic bytes whenever placed before compression",
      "Compression algorithms require plaintext ASCII delimiters to prevent IP fragmentation",
      "Routers refuse to forward compressed ciphertext across Layer 3 hops",
      "Ciphertext looks pseudorandom with max entropy, so compressing after encryption yields ~0% reduction",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-l7-1": {
    options: [
      "No; Chrome is user software, while HTTP/HTTPS is the Layer 7 protocol it uses",
      "Yes; any GUI program running on port 443 is classified as a Layer 7 protocol",
      "No; web browsers operate at Layer 5 (Session) while HTML operates at Layer 7",
      "Yes; Chrome implements Layers 5 through 7 directly inside the OS kernel",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-l7-2": {
    options: [
      "Layer 3 (Network Layer)",
      "Layer 4 (Transport Layer)",
      "Layer 7 (Application Layer)",
      "Layer 2 (Data Link Layer)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-tcpip-1": {
    options: [
      "Transport (L4), Session (L5), and Presentation (L6)",
      "Network (L3), Transport (L4), and Application (L7)",
      "Session (L5), Presentation (L6), and Application (L7)",
      "Data Link (L2), Presentation (L6), and Application (L7)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-tcpip-2": {
    options: [
      "Layer 3 (Network Layer)",
      "Layer 2 (Data Link Layer)",
      "Layer 4 (Transport Layer)",
      "Layer 5 (Session Layer)",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-tcplay-1": {
    options: [
      "The 16-bit EtherType field",
      "The 4-bit IHL (Internet Header Length) field",
      "The 8-bit DSCP / ToS field",
      "The 8-bit Protocol field (6 = TCP, 17 = UDP, 1 = ICMP)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-tcplay-2": {
    options: [
      "0x0800 for ARP and 0x0806 for IPv4",
      "0x0806 for ARP and 0x0800 for IPv4",
      "0x86DD for ARP and 0x0800 for IPv4",
      "0x8100 for ARP and 0x0806 for IPv4",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-encap-1": {
    options: [
      "242 bytes (omitting the 4-byte FCS trailer)",
      "246 bytes (200 + 8 UDP + 20 IPv4 + 14 Eth Hdr + 4 FCS)",
      "258 bytes (counting a 20-byte TCP header instead of UDP)",
      "254 bytes (including the 8-byte Ethernet preamble and SFD)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-encap-2": {
    options: [
      "1,500 bytes",
      "1,480 bytes",
      "1,472 bytes",
      "1,460 bytes",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-decap-1": {
    options: [
      "Only the L2 header and trailer are stripped and replaced; L3 IP and L4 TCP stay wrapped",
      "L2, L3, and L4 headers are all stripped and freshly regenerated at every hop",
      "Only the L3 IP header is replaced; L2 MAC addresses remain unchanged end-to-end",
      "No headers are modified; routers simply regenerate electrical signal voltage",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-decap-2": {
    options: [
      "Application (L7) → TCP (L4) → IP (L3) → Ethernet (L2)",
      "IP (L3) → Ethernet (L2) → TCP (L4) → Application (L7)",
      "Ethernet (L2) → IP (L3) → TCP (L4) → Application (L7)",
      "Ethernet (L2) → TCP (L4) → IP (L3) → Application (L7)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-media-1": {
    options: [
      "8,000 bps (8 kbps)",
      "60,000 bps (60 kbps)",
      "32,000 bps (32 kbps)",
      "16,000 bps (16 kbps)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-media-2": {
    options: [
      "Single-mode fiber uses copper shielding to eliminate electromagnetic crosstalk",
      "Its narrow ~9 µm core carries one axial light path, eliminating modal dispersion",
      "Single-mode fiber uses cheaper wide-angle LEDs that bounce cleanly at 45°",
      "Multi-mode fiber cannot transmit infrared wavelengths beyond 850 kHz",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-crc-1": {
    options: [
      "01111101101",
      "01111110101",
      "01111011101",
      "01111101100",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-crc-2": {
    options: [
      "3 zeros",
      "5 zeros",
      "4 zeros",
      "6 zeros",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-mac-1": {
    options: [
      "Unicast (the least significant bit of byte 0 is 0)",
      "Multicast (the least significant bit of byte 0 is 1)",
      "Broadcast (reserved IPv4-to-Ethernet flood address)",
      "Anycast (locally administered IEEE OUI)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-mac-2": {
    options: [
      "48-bit MAC addresses provide fewer unique identifiers than 32-bit IPv4",
      "Ethernet switches strip MAC addresses whenever a packet exits a VLAN trunk",
      "MAC addresses change dynamically on every HTTP request sent by a browser",
      "MAC addresses are flat (grouped by OUI, not topology), so routers cannot aggregate routes",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-eth-1": {
    options: [
      "36 bytes of padding",
      "0 bytes of padding",
      "18 bytes of padding",
      "32 bytes of padding",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-eth-2": {
    options: [
      "Radios cannot listen while transmitting and face the Hidden Terminal Problem",
      "Wi-Fi frames lack CRC trailers, so collisions cannot be detected after arrival",
      "802.11 operates exclusively over full-duplex dedicated channels per client",
      "Wi-Fi uses Token Passing instead of contention-based media access",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-sw-1": {
    options: [
      "1 collision domain and 1 broadcast domain",
      "16 collision domains and 4 broadcast domains",
      "1 collision domain and 16 broadcast domains",
      "16 collision domains and 1 broadcast domain",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-sw-2": {
    options: [
      "Learns from Destination MAC; floods back out the incoming port on a match",
      "Learns from Source MAC; filters (drops) if Destination MAC maps to the incoming port",
      "Learns from Source MAC; forwards back out the incoming port as a unicast",
      "Learns from Destination MAC; sends an ARP reply to refresh the sender's cache",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-nl-1": {
    options: [
      "600 bytes",
      "620 bytes",
      "592 bytes",
      "596 bytes",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-nl-2": {
    options: [
      "At the very next Layer 3 router whose outgoing MTU is larger",
      "At the default gateway of the source LAN",
      "Only at the final destination host",
      "At every intermediate switch that performs store-and-forward",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-ipa-1": {
    options: [
      "Class C (192–223), private LAN addressing",
      "Class E (240–255), experimental research",
      "Class D (224–239), Multicast",
      "Class B (128–191), link-local autoconfiguration",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-ipa-2": {
    options: [
      "0.0.0.0/8 (this network) and 127.0.0.0/8 (loopback) are reserved",
      "10.0.0.0/8 (private) and 127.0.0.0/8 (loopback) are excluded from the 128 count",
      "0.0.0.0/8 (this network) and 1.0.0.0/8 (reserved default route) are excluded",
      "Network ID and Broadcast ID occupy two of the 128 Class A prefixes",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-ipv4-1": {
    options: [
      "7 bytes of options and 73 bytes of payload",
      "0 bytes of options and 80 bytes of payload",
      "28 bytes of options and 52 bytes of payload",
      "8 bytes of options and 72 bytes of payload",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-ipv4-2": {
    options: [
      "Because routers append their own IP address to the IPv4 Options field",
      "Because every router decrements TTL by 1, modifying the header bytes",
      "Because routers verify and checksum the encapsulated TCP payload at every hop",
      "Because Ethernet strips the IPv4 checksum whenever a frame crosses a trunk",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-ipv6-1": {
    options: [
      ":: appears twice, making the omitted zero-group count ambiguous",
      "IPv6 prohibits hexadecimal letters like db8 in global unicast addresses",
      "The prefix 2001:: is reserved exclusively for loopback traffic",
      "Leading zeros inside the 0db8 group cannot be omitted",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-ipv6-2": {
    options: [
      "TTL (Hop Limit) and source IP address",
      "Flow Label and Next Header chaining",
      "Header Checksum and intermediate router fragmentation",
      "Unicast prefix aggregation and TCP port numbers",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-pubpriv-1": {
    options: [
      "10.254.1.1",
      "172.31.255.1",
      "192.168.100.5",
      "172.32.0.1",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-pubpriv-2": {
    options: [
      "BGP routes 10.0.0.0/8 using each company's Autonomous System number",
      "10.0.0.0/8 is a private non-routable range isolated behind each company's NAT gateway",
      "DNS automatically rewrites private IPv4 addresses into unique IPv6 addresses",
      "IANA grants overlapping public leases to companies in different continents",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-statdyn-1": {
    options: [
      "DHCP servers refuse to assign IP addresses to non-Windows peripherals",
      "If the printer's IP changes after a power outage, PCs printing to the old IP fail",
      "Dynamic IPs cap TCP throughput below 10 Mbps on office switches",
      "Static IPs encrypt print jobs automatically without needing TLS",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-statdyn-2": {
    options: [
      "Two hosts in different VLANs receiving the same private IP address",
      "A single PC holding both an IPv4 address and an IPv6 link-local address",
      "A switch learning the same MAC address across two redundant STP-blocked ports",
      "A DHCP server leasing an IP that was already manually assigned as Static to another host",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-sub-1": {
    options: [
      "Network = 10.20.55.0, Broadcast = 10.20.55.127",
      "Network = 10.20.55.64, Broadcast = 10.20.55.127",
      "Network = 10.20.55.64, Broadcast = 10.20.55.95",
      "Network = 10.20.55.32, Broadcast = 10.20.55.63",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-sub-2": {
    options: [
      "/27 (255.255.255.224)",
      "/26 (255.255.255.192)",
      "/28 (255.255.255.240)",
      "/25 (255.255.255.128)",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-cidr-1": {
    options: [
      "Neither pair can be aggregated into a /23 block",
      "Both pairs can be aggregated into valid /23 CIDR blocks",
      ".1 and .2 YES (192.168.1.0/23); .2 and .3 NO",
      ".2 and .3 YES (192.168.2.0/23); .1 and .2 NO (not power-of-2 aligned)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-cidr-2": {
    options: [
      "512 total IPs and 510 usable host IPs",
      "1,024 total IPs and 1,022 usable host IPs",
      "2,048 total IPs and 2,046 usable host IPs",
      "1,024 total IPs and 1,020 usable host IPs",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-vlsm-1": {
    options: [
      "No — /26 yields only 62 usable hosts, so you must use /25 (126 usable hosts)",
      "Yes — /26 provides exactly 64 usable host addresses",
      "Yes — /26 provides 63 usable hosts if the broadcast address is skipped",
      "No — you must allocate a full /24 (254 usable hosts) because /25 is reserved",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-vlsm-2": {
    options: [
      "Small subnets automatically incur higher link metric costs inside OSPF areas",
      "DHCP servers only serve address pools ordered from lowest prefix length to highest",
      "Larger blocks need stricter binary alignment; small blocks first fragment aligned slots",
      "Routers evaluate longest-prefix match rules in allocation order instead of bit length",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-arp-1": {
    options: [
      "172.16.50.8 (the remote destination server)",
      "10.0.1.5 (its own source IP address)",
      "10.0.1.1 (the Default Gateway)",
      "255.255.255.255 (the limited broadcast IP)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-arp-2": {
    options: [
      "Request is Broadcast; Reply is Unicast",
      "Request is Unicast; Reply is Broadcast",
      "Both Request and Reply are Broadcast",
      "Request is Multicast; Reply is Broadcast",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-rarp-1": {
    options: [
      "It requires TCP port 67 and encrypts every MAC address with RSA",
      "It broadcasts at Layer 3 using ICMP and omits the DNS hostname only",
      "It only supports IPv6 hosts and cannot assign static leases",
      "It cannot cross L3 routers (pure L2 broadcast) and returns only the IP address",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-rarp-2": {
    options: [
      "ARP (Address Resolution Protocol)",
      "RARP (historically) or DHCP (modern networks)",
      "ICMP (Internet Control Message Protocol)",
      "DNS (Domain Name System)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-icmp-1": {
    options: [
      "ping: Type 3 (Unreachable); traceroute: Type 8 (Echo Request)",
      "ping: Type 8 & Type 0 (Echo Req/Reply); traceroute: Type 11 (Time Exceeded)",
      "ping: Type 11 (Time Exceeded); traceroute: Type 5 (Redirect)",
      "ping: Type 0 & Type 3; traceroute: Type 4 (Source Quench)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-icmp-2": {
    options: [
      "TLS automatically disables TCP port 443 whenever ICMP packets arrive",
      "The server's ARP cache drops requests from hosts without a DNS PTR record",
      "HTTPS runs directly over UDP, which ignores IP-layer routing failures",
      "A firewall blocks ICMP Echo (Type 8/0) while permitting TCP port 443",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-rt-1": {
    options: [
      "The OSPF route (172.16.10.0/24), because longest prefix match beats AD",
      "The Static route (172.16.0.0/16), because AD 1 beats AD 110",
      "Both routes load-balance traffic equally via ECMP",
      "Neither; the router drops the packet as a conflicting prefix loop",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-rt-2": {
    options: [
      "The loopback interface route for local process testing",
      "An unroutable bogon prefix that must be dropped silently",
      "The Default Route (Gateway of Last Resort)",
      "A Class D multicast group for all OSPF routers",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-statrt-1": {
    options: [
      "OSPF cannot advertise private RFC 1918 subnets across dedicated WAN links",
      "Static routes automatically reroute traffic around upstream ISP fiber cuts",
      "OSPF requires TCP port 179, which branch firewalls block by default",
      "One exit uplink leaves no alternate paths, saving CPU, RAM, and bandwidth",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-statrt-2": {
    options: [
      "Assign the static route an AD lower than 110 (e.g., 1)",
      "Assign the static route an AD greater than 110 (e.g., 150 or 200)",
      "Set the static route's subnet mask shorter than /0",
      "Configure the static route with a hop count metric of 16",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-dyn-1": {
    options: [
      "An IGP uses TCP exclusively, while an EGP runs directly over Ethernet Layer 2",
      "An IGP enforces peering policy between ASes, while an EGP finds shortest paths inside one AS",
      "An IGP routes within a single AS by shortest metric; an EGP routes between ASes by peering policy",
      "An IGP supports only static routes, while an EGP supports only Distance Vector updates",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-dyn-2": {
    options: [
      "All routers hold consistent, loop-free routing tables after a topology change",
      "Every router empties its routing table and reverts to 0.0.0.0/0",
      "Two neighboring routers advertise identical hop counts for a failed link",
      "All interfaces finish ARP resolution on a newly powered switch",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-dv-1": {
    options: [
      "It advertises routes learned from neighbor B back to B with a metric of infinity (∞)",
      "It silently omits routes learned from neighbor B when updating neighbor B",
      "It floods local LSAs with sequence numbers to every router in the area",
      "It switches temporarily from Bellman-Ford to Dijkstra's algorithm",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-dv-2": {
    options: [
      "Dijkstra's SPF; updates flooded to all routers in the area",
      "Floyd-Warshall; updates sent only to the Area Border Router",
      "Prim's MST; updates broadcast to every VLAN via Layer 2",
      "Bellman-Ford; updates sent only to directly connected neighbors",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-ls-1": {
    options: [
      "Distance Vector floods local LSAs to all area routers; Link-State sends full tables to direct neighbors",
      "Distance Vector sends full tables to direct neighbors; Link-State floods LSAs to all area routers",
      "Both protocols flood their entire routing table to every router across all Autonomous Systems",
      "Distance Vector advertises next-hop MAC addresses; Link-State advertises BGP AS-PATH attributes",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-ls-2": {
    options: [
      "Bellman-Ford algorithm",
      "Kruskal's Minimum Spanning Tree algorithm",
      "Dijkstra's Shortest Path First (SPF) algorithm",
      "Distance-Vector Split Horizon algorithm",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-rip-1": {
    options: [
      "Max valid hops = 16, Infinity = 17, TCP Port 520",
      "Max valid hops = 15, Infinity = 16, TCP Port 179",
      "Max valid hops = 255, Infinity = 256, IP Protocol 89",
      "Max valid hops = 15, Infinity = 16, UDP Port 520",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-rip-2": {
    options: [
      "RIPv1 relies on Dijkstra's algorithm, which requires fixed /24 masks",
      "RIPv1 omits subnet masks in updates (classful only), whereas RIPv2 includes them",
      "RIPv1 allows a maximum hop count of only 8, preventing VLSM chaining",
      "RIPv1 sends updates over TCP, which strips CIDR prefix bits",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-ospf-1": {
    options: [
      "Neither — runs directly over IP Protocol 89 with its own ACKs",
      "TCP Port 89, providing reliable ordered LSA synchronization across peers",
      "UDP Port 520, broadcasting full routing tables on a 30-second interval",
      "TCP Port 179, sharing persistent keepalives alongside BGP neighbors",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-ospf-2": {
    options: [
      "OSPF ignores link bandwidth completely and measures only router hop count",
      "OSPF caps maximum interface speed at 100 Mbps in its IP Protocol 89 header",
      "Default reference bandwidth is 100 Mbps and minimum cost is capped at 1",
      "OSPF treats 10 Gbps links as backup floating routes with AD 120",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-bgp-1": {
    options: [
      "UDP Port 179; prevents loops using a max hop count of 15",
      "TCP Port 179; drops any route whose AS-PATH already contains its own ASN",
      "IP Protocol 89; prevents loops using Dijkstra's SPF tree",
      "TCP Port 520; prevents loops using Split Horizon with Poison Reverse",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-bgp-2": {
    options: [
      "RIP = TCP 520; OSPF = UDP 89; BGP = IP Protocol 179",
      "RIP = UDP 179; OSPF = TCP 89; BGP = UDP 520",
      "RIP = IP Protocol 89; OSPF = UDP 520; BGP = TCP 179",
      "RIP = UDP 520; OSPF = IP Protocol 89; BGP = TCP 179",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-tcp-1": {
    options: [
      "ACK = 1699",
      "ACK = 1201",
      "ACK = 1700",
      "ACK = 1701",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-tcp-2": {
    options: [
      "RST (Reset)",
      "FIN (Finish)",
      "PSH (Push)",
      "URG (Urgent)",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-udp-1": {
    options: [
      "UDP guarantees in-order packet delivery with lower header checksums than IPv4",
      "TCP cannot carry audio streams encoded at more than 64 kbps",
      "Late packets are useless; TCP retransmissions and Head-of-Line blocking stall live playback",
      "UDP supports encrypted TLS 1.3 natively without any handshake overhead",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-udp-2": {
    options: [
      "Always exactly 8 bytes (4 fields × 2 bytes each)",
      "Minimum 20 bytes, maximum 60 bytes with options",
      "Minimum 8 bytes, maximum 20 bytes when checksum is enabled",
      "Always exactly 16 bytes including source and destination ports",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-hs-1": {
    options: [
      "X = 4500, Y = 4501, Z = 9000",
      "X = 4501, Y = 4500, Z = 9001",
      "X = 4501, Y = 4502, Z = 9001",
      "X = 4501, Y = 4501, Z = 9001",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-hs-2": {
    options: [
      "Because ACK segments carry no IPv4 header when sent during handshake",
      "Because only SYN, FIN, and payload bytes consume sequence space; pure ACKs consume 0",
      "Because TCP resets the sender's sequence counter back to 0 once ESTABLISHED",
      "Because the receiver decrements its advertised window to cancel out the ACK byte",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-term-1": {
    options: [
      "Retransmit a lost final ACK if FIN is resent, and let delayed duplicates expire before reusing the port tuple",
      "Flush the receiver's ARP cache and wait for DNS TTL expiration on the hostname",
      "Let the peer finish sending remaining payload data and renegotiate a smaller MSS",
      "Ensure the sender's cwnd resets slowly to 1 MSS and release kernel socket buffers from CLOSE_WAIT",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-term-2": {
    options: [
      "The remote client, for dropping the final ACK of the teardown handshake",
      "The intermediate NAT gateway, for blocking outbound TCP RST packets",
      "The OS kernel TCP stack, for extending TIME_WAIT well past 2 × MSL",
      "The local Java microservice, for failing to close sockets after FIN",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-flow-1": {
    options: [
      "4,000,000 bytes (4 MB)",
      "500,000 bytes (500 KB)",
      "1,000,000 bytes (1 MB)",
      "250,000 bytes (250 KB)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-flow-2": {
    options: [
      "The receiver periodically broadcasts ICMP Source Quench until buffers clear",
      "The sender immediately resets the connection with RST and opens a new handshake",
      "The sender runs a Persist Timer and sends 1-byte Zero-Window Probes to query rwnd",
      "The sender enters Slow Start and drops ssthresh down to 1 MSS",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-cong-1": {
    options: [
      "ssthresh = 8 KB, cwnd = 1 MSS (restarts Slow Start from 1 KB)",
      "ssthresh = 12 KB, cwnd = 6 KB (halves cwnd without lowering ssthresh)",
      "ssthresh = 6 KB, cwnd = 12 KB (halves previous ssthresh only)",
      "ssthresh = 8 KB, cwnd = 8 KB (11 KB inflated, settling at 8 KB)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-cong-2": {
    options: [
      "ssthresh = 12 KB, cwnd = 8 KB",
      "ssthresh = 8 KB, cwnd = 1 MSS (1 KB)",
      "ssthresh = 8 KB, cwnd = 8 KB",
      "ssthresh = 1 MSS (1 KB), cwnd = 1 MSS (1 KB)",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-dns-1": {
    options: [
      "Whenever a browser requests an AAAA (IPv6) record instead of an A record",
      "During standard single-host recursive lookups smaller than 200 bytes",
      "During Zone Transfers (AXFR) or replies over 512 bytes (TC flag set)",
      "Whenever DNS resolves a domain inside a private RFC 1918 subnet range",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-dns-2": {
    options: [
      "PTR maps IP → hostname; MX maps domain → mail server",
      "CNAME maps IP → hostname; TXT maps domain → mail server",
      "PTR maps hostname → IP; SRV maps domain → mail server",
      "AAAA maps IP → hostname; NS maps domain → mail server",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-dhcp-1": {
    options: [
      "Server = UDP 68, Client = UDP 67; Discover, Offer, Reply, Assign",
      "Server = UDP 67, Client = UDP 68; Discover, Offer, Request, Acknowledge",
      "Server = TCP 67, Client = TCP 68; Discover, Offer, Request, Acknowledge",
      "Server = UDP 53, Client = UDP 68; Dynamic, Option, Relay, Acknowledge",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-dhcp-2": {
    options: [
      "The PC received a conflicting static IP lease from a rogue DNS server",
      "The PC negotiated a valid RFC 1918 private lease over IPv6 SLAAC",
      "The local switch placed the port into a Layer 2 loopback test mode",
      "The PC could not reach a DHCP server and fell back to APIPA (169.254.0.0/16)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-http-1": {
    options: [
      "401 = unauthenticated (bad/missing credentials); 403 = authenticated, lacks permission",
      "401 = resource missing on server; 403 = client hit an IP-based rate-limit threshold",
      "401 = authenticated but lacks permission; 403 = unauthenticated or missing token",
      "401 = invalid server TLS certificate; 403 = blocked browser CORS preflight request",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-http-2": {
    options: [
      "PUT",
      "GET",
      "POST",
      "DELETE",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-https-1": {
    options: [
      "The full URL path /checkout and query parameter card=4111, but not shop.com",
      "Nothing at all — even the destination IP and port 443 are fully hidden",
      "Only shop.com (via DNS/SNI) and IP/Port 443, not /checkout?card=4111",
      "The TLS-decrypted POST body, since public Wi-Fi routers terminate HTTPS",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-https-2": {
    options: [
      "RSA/ECDSA is too slow for bulk data, so it handles key exchange while AES/ChaCha20 encrypts data",
      "RSA cannot encrypt binary payloads like images, fonts, or compressed HTML responses cleanly",
      "Symmetric AES requires exchanging the secret key in plaintext over DNS before TLS starts",
      "RSA keys expire after 1,500 bytes of ciphertext, matching a single standard Ethernet MTU frame",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-ftp-1": {
    options: [
      "Control = TCP 20, Active Data = TCP 21; Active Mode works best behind NAT",
      "Control = TCP 22, Active Data = TCP 21; Passive Mode (PASV) works best behind NAT",
      "Control = UDP 21, Active Data = UDP 20; Active Mode works best behind NAT",
      "Control = TCP 21, Active Data = TCP 20; Passive Mode (PASV) works best behind NAT",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-ftp-2": {
    options: [
      "FTPS runs over SSH port 22, whereas SFTP wraps plain FTP with TLS on ports 21/990",
      "FTPS adds TLS to traditional FTP (ports 21/990), whereas SFTP is an SSH subsystem on TCP port 22",
      "FTPS encrypts only the control channel, whereas SFTP sends credentials in plaintext",
      "Both use TCP port 22, but SFTP supports only binary transfers while FTPS supports only ASCII",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-smtp-1": {
    options: [
      "No — SMTP only pushes/sends mail; downloading requires IMAP or POP3",
      "Yes — SMTP handles both outbound submission and inbox folder sync on port 587",
      "Yes — provided TLS encryption (STARTTLS) is enabled on port 25",
      "No — SMTP only downloads mail; HTTP or IMAP is required to send outbound messages",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-smtp-2": {
    options: [
      "It encrypts mailbox passwords using ephemeral ECDHE keys",
      "It negotiates TCP port 587 dynamically to bypass ISP port 25 blocks",
      "It encodes binary attachments and Unicode into 7-bit ASCII (e.g., Base64) for SMTP",
      "It synchronizes read/unread message flags across multiple IMAP clients",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-pop3-1": {
    options: [
      "POP3 (Port 993) for multi-device sync; IMAP (Port 995) for offline single-device archiving",
      "POP3 (Port 110) for multi-device sync; IMAP (Port 143) for offline single-device archiving",
      "POP3 (Port 587) for single-device archiving; IMAP (Port 465) for multi-device sync",
      "POP3 (Port 995) for single-device offline archive; IMAP (Port 993) for multi-device sync",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-pop3-2": {
    options: [
      "Yes — DELE immediately purges the message from disk in the Transaction state",
      "No — POP3 commits deletions only when QUIT enters the Update state",
      "Yes — unless the client explicitly issues an UNDO command before crashing",
      "No — POP3 only marks messages as read and never deletes messages from the server",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-imap-1": {
    options: [
      "SMTP (Ports 25 / 587)",
      "POP3 (Ports 110 / 995)",
      "IMAP (Ports 143 / 993)",
      "MIME (Ports 143 / 465)",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-imap-2": {
    options: [
      "SMTP = 587 / 465, POP3 = 995, IMAP = 993",
      "SMTP = 587 / 465, POP3 = 993, IMAP = 995",
      "SMTP = 25 / 587, POP3 = 110, IMAP = 143",
      "SMTP = 465 / 993, POP3 = 110, IMAP = 995",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-tls-1": {
    options: [
      "Encrypting HTTP headers before DNS lookup using static RSA-2048 keys",
      "A compromised long-term private key cannot decrypt past traffic, via ephemeral ECDHE",
      "Reusing the same symmetric AES session key across all clients to cut handshake RTTs",
      "Replacing Certificate Authorities with self-signed certificates verified by ICMP",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-tls-2": {
    options: [
      "2 RTTs for TLS 1.3 vs. 1 RTT for TLS 1.2",
      "0 RTTs for TLS 1.3 vs. 1 RTT for TLS 1.2",
      "1 RTT for TLS 1.3 vs. 3 RTTs for TLS 1.2",
      "1 RTT for TLS 1.3 vs. 2 RTTs for TLS 1.2",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-fw-1": {
    options: [
      "Both require an explicit outbound rule allowing ephemeral ports 1024–65535",
      "Stateless ACLs auto-allow return traffic; stateful Security Groups require explicit outbound rules",
      "Stateful Security Groups inspect only Layer 2 MACs; stateless ACLs inspect HTTP bodies",
      "Stateful auto-allows the return HTTPS response; stateless needs an explicit outbound 1024–65535 rule",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-fw-2": {
    options: [
      "No — Line 4 matches first and drops the packet before Line 5 is evaluated",
      "Yes — specific ALLOW rules always override broad DENY rules regardless of line order",
      "Yes — ACLs evaluate rules from the bottom line upward to Line 1",
      "Only for established HTTPS connections initiated from inside the subnet",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-proxy-1": {
    options: [
      "A Forward Proxy",
      "A Layer 2 Transparent Bridge",
      "A Reverse Proxy",
      "A Split-Tunnel VPN Gateway",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-proxy-2": {
    options: [
      "Because HTTPS encrypts the backend's local loopback interface address",
      "Because the proxy opens a new TCP connection using its own IP; read X-Forwarded-For",
      "Because round-robin DNS strips the client's source IP from the IPv4 header",
      "Because the backend ignores TCP port 443 and substitutes 127.0.0.1 automatically",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-nat-1": {
    options: [
      "PAT assigns two distinct public source ports (e.g., 61001 and 61002) in its NAT table",
      "The second host receives an ICMP Port Unreachable error and retries later",
      "PAT drops the first host's TCP session so the newer host can claim port 50000",
      "The router sends both hosts' traffic unmodified and lets the web server demultiplex by MAC",
    ],
    correctOptionIndex: 0,
  },
  "qr-cn-nat-2": {
    options: [
      "Dynamic NAT supports 65,535 concurrent hosts; PAT supports at most 4 hosts",
      "Both Dynamic NAT and PAT cap concurrent hosts at 4 unless BGP is enabled",
      "Dynamic NAT supports 1 host per subnet; PAT supports at most 1,024 sessions",
      "Dynamic NAT supports at most 4 hosts; PAT supports tens of thousands of sessions",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-vpn-1": {
    options: [
      "Transport Mode uses UDP 443 without outer headers; Tunnel Mode runs strictly over TCP 22",
      "Transport encrypts only payload (keeps IP header); Tunnel encrypts whole IP packet in outer header",
      "Transport encrypts the whole original IP packet; Tunnel encrypts only the TCP payload bytes",
      "Transport Mode operates strictly at Layer 2 Ethernet; Tunnel Mode operates at Layer 7 HTTP",
    ],
    correctOptionIndex: 1,
  },
  "qr-cn-vpn-2": {
    options: [
      "The ISP automatically blocks encrypted HTTPS traffic destined for corporate RFC 1918 addresses",
      "DNS resolves youtube.com via the office gateway while SSH bypasses the local VPN adapter",
      "Split tunneling routes only 10.20.0.0/16 via VPN and leaves 0.0.0.0/0 on the local ISP",
      "IPsec Tunnel Mode forwards port 22 over the VPN while excluding port 443 automatically",
    ],
    correctOptionIndex: 2,
  },
  "qr-cn-sock-1": {
    options: [
      "The server moves each accepted client onto its own unique public IP address",
      "TCP assigns every accepted client a separate well-known port below 1024",
      "HTTP/2 collapses all 5,000 clients into one shared kernel file descriptor",
      "Each socket is keyed by (TCP, ServerIP, 443, ClientIP, ClientPort)",
    ],
    correctOptionIndex: 3,
  },
  "qr-cn-sock-2": {
    options: [
      "listen() and accept()",
      "bind() and recvfrom()",
      "socket() and close()",
      "connect() and sendto()",
    ],
    correctOptionIndex: 0,
  },
};
