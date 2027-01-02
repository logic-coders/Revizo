import type { CoreCSFormulaItem, CoreCSRevisionQuestion } from "@/types/core-cs";

export const CN_MCQ_PART2: Record<string, CoreCSRevisionQuestion[]> = {
  // =========================================================================
  // TOPIC: cn-t-ip-subnetting (12 concepts, 48 MCQs)
  // =========================================================================
  "cn-network-layer": [
    {
      id: "exp-cn-network-layer-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A 3,000-byte IPv4 datagram (20-byte header, 2,980-byte payload) traverses a link with MTU = 576 bytes. How many fragments are created, and what is the Fragment Offset field value of the 4th fragment?",
      options: [
        "6 fragments; Fragment Offset = 207",
        "6 fragments; Fragment Offset = 1,656",
        "5 fragments; Fragment Offset = 207",
        "6 fragments; Fragment Offset = 210",
      ],
      correctOptionIndex: 0,
      answer: "6 fragments; Fragment Offset = 207",
      explanation:
        "Max payload per fragment = floor((576 - 20) / 8) * 8 = 69 * 8 = 552 bytes. Fragment count = ceil(2980 / 552) = 6. The 4th fragment starts at payload byte 3 * 552 = 1656, so Fragment Offset = 1656 / 8 = 207.",
    },
    {
      id: "exp-cn-network-layer-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A router receives a 1,500-byte IPv4 packet with the DF (Don't Fragment) flag set to 1 that must exit via a tunnel with MTU = 1,420 bytes. What action does the router take?",
      options: [
        "Fragments the packet into two pieces and clears the DF bit",
        "Forwards the packet unchanged and lets the switch split it",
        "Drops the packet and returns ICMP Type 3, Code 4 (Fragmentation Needed and DF Set)",
        "Buffers the packet and sends an ICMP Redirect to the source",
      ],
      correctOptionIndex: 2,
      answer: "Drops the packet and returns ICMP Type 3, Code 4 (Fragmentation Needed and DF Set)",
      explanation:
        "When DF = 1 and packet size exceeds the outgoing link MTU, the router must drop the datagram and send ICMP Destination Unreachable (Type 3, Code 4), which enables Path MTU Discovery (PMTUD).",
    },
    {
      id: "exp-cn-network-layer-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which pair of responsibilities defines the core role of the OSI Network Layer (Layer 3)?",
      options: [
        "Physical framing and CRC-based hop-to-hop error detection",
        "Logical addressing (IP) and end-to-end packet routing across multiple networks",
        "Process-to-process port multiplexing and reliable byte-stream delivery",
        "Data encryption, compression, and character-set translation",
      ],
      correctOptionIndex: 1,
      answer: "Logical addressing (IP) and end-to-end packet routing across multiple networks",
      explanation:
        "Layer 3 handles host-to-host delivery across interconnected networks using logical addresses (IPv4/IPv6) and routing/forwarding decisions. Framing/CRC belong to Layer 2, ports to Layer 4, and encryption/encoding to Layer 6.",
    },
    {
      id: "exp-cn-network-layer-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does a datagram packet-switched network (like IP) differ fundamentally from a virtual-circuit network (like MPLS/ATM)?",
      options: [
        "Datagram networks reserve dedicated bandwidth before transmission begins",
        "Virtual-circuit networks route every packet independently using only full destination IP addresses",
        "Datagram networks guarantee in-order packet delivery at Layer 3",
        "Datagram networks forward each packet independently with no connection setup, whereas virtual-circuit networks establish a labeled path beforehand",
      ],
      correctOptionIndex: 3,
      answer:
        "Datagram networks forward each packet independently with no connection setup, whereas virtual-circuit networks establish a labeled path beforehand",
      explanation:
        "Datagram networks are connectionless: routers keep no per-flow state and packets may take different routes and arrive out of order. Virtual-circuit networks run signaling first so packets follow a fixed path using short circuit labels.",
    },
  ],

  "cn-ip-addressing": [
    {
      id: "exp-cn-ip-addressing-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "In classful IPv4 addressing, which class does the address 191.255.12.45 belong to, and what are its leading binary bits?",
      options: [
        "Class A; leading bit 0",
        "Class B; leading bits 10",
        "Class C; leading bits 110",
        "Class D; leading bits 1110",
      ],
      correctOptionIndex: 1,
      answer: "Class B; leading bits 10",
      explanation:
        "Class B spans first octets 128–191 (binary 10000000 to 10111111). Here 191 = 10111111 in binary, so it starts with 10 and belongs to Class B.",
    },
    {
      id: "exp-cn-ip-addressing-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "How many networks and usable host addresses per network are defined in classful Class B addressing?",
      options: [
        "126 networks and 16,777,214 usable hosts per network",
        "2,097,152 networks and 254 usable hosts per network",
        "65,534 networks and 16,384 usable hosts per network",
        "16,384 networks and 65,534 usable hosts per network",
      ],
      correctOptionIndex: 3,
      answer: "16,384 networks and 65,534 usable hosts per network",
      explanation:
        "Class B fixes the first 2 bits as 10, leaving 14 network bits (2^14 = 16,384 networks) and 16 host bits (2^16 - 2 = 65,534 usable hosts after subtracting network and broadcast addresses).",
    },
    {
      id: "exp-cn-ip-addressing-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "What is the special purpose of the IPv4 range 127.0.0.0/8 (most commonly 127.0.0.1)?",
      options: [
        "Loopback testing within the local TCP/IP stack without sending packets onto the physical network",
        "Link-local auto-configuration when a DHCP server is unreachable",
        "Limited broadcast sent to all devices on the local LAN",
        "Experimental addresses reserved for future Internet standards",
      ],
      correctOptionIndex: 0,
      answer:
        "Loopback testing within the local TCP/IP stack without sending packets onto the physical network",
      explanation:
        "127.0.0.0/8 is reserved for loopback addresses: packets sent to them stay inside the host's OS networking stack to test local services and TCP/IP integrity. APIPA uses 169.254.0.0/16 and limited broadcast uses 255.255.255.255.",
    },
    {
      id: "exp-cn-ip-addressing-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "A host inside a classful Class B network 130.50.0.0 wants to send a directed broadcast packet to every host in that network. Which destination IPv4 address should it use?",
      options: [
        "130.50.0.255",
        "130.255.255.255",
        "130.50.255.255",
        "130.50.255.254",
      ],
      correctOptionIndex: 2,
      answer: "130.50.255.255",
      explanation:
        "In a Class B network (/16), the last 16 bits represent the host ID. Setting all host bits to 1 yields the directed broadcast address 130.50.255.255 (130.50.255.254 is the last usable host).",
    },
  ],

  "cn-ipv4": [
    {
      id: "exp-cn-ipv4-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What are the maximum possible IPv4 header length and the maximum possible IPv4 Total Length field value (including header and payload)?",
      options: [
        "Header = 40 bytes; Total Length = 65,536 bytes",
        "Header = 64 bytes; Total Length = 65,535 bytes",
        "Header = 60 bytes; Total Length = 65,535 bytes",
        "Header = 20 bytes; Total Length = 1,500 bytes",
      ],
      correctOptionIndex: 2,
      answer: "Header = 60 bytes; Total Length = 65,535 bytes",
      explanation:
        "IHL is a 4-bit field in 4-byte words, so max header length = 15 * 4 = 60 bytes (40 bytes of options). Total Length is a 16-bit unsigned integer, so max datagram size = 2^16 - 1 = 65,535 bytes.",
    },
    {
      id: "exp-cn-ipv4-4",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "A router receives an IPv4 packet whose TTL (Time To Live) field equals 1, and the destination is on a remote subnet. What happens next?",
      options: [
        "The router decrements TTL to 0, drops the packet, and sends ICMP Time Exceeded (Type 11, Code 0) to the source",
        "The router forwards the packet with TTL = 1 so the final router handles it",
        "The router resets TTL to 64 and forwards the packet",
        "The router fragments the packet to extend its hop limit",
      ],
      correctOptionIndex: 0,
      answer:
        "The router decrements TTL to 0, drops the packet, and sends ICMP Time Exceeded (Type 11, Code 0) to the source",
      explanation:
        "Every router decrements TTL by 1 before forwarding to prevent infinite routing loops. When TTL reaches 0, the datagram is discarded and ICMP Time Exceeded is returned—the mechanism used by traceroute.",
    },
    {
      id: "exp-cn-ipv4-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which IPv4 header Protocol field values correctly identify ICMP, TCP, UDP, and OSPF respectively?",
      options: [
        "ICMP = 6, TCP = 17, UDP = 1, OSPF = 110",
        "ICMP = 2, TCP = 80, UDP = 53, OSPF = 520",
        "ICMP = 1, TCP = 17, UDP = 6, OSPF = 47",
        "ICMP = 1, TCP = 6, UDP = 17, OSPF = 89",
      ],
      correctOptionIndex: 3,
      answer: "ICMP = 1, TCP = 6, UDP = 17, OSPF = 89",
      explanation:
        "Standard IANA IPv4 Protocol numbers: ICMP = 1, IGMP = 2, TCP = 6, UDP = 17, GRE = 47, OSPF = 89. These tell the receiving Layer 3 stack which upper-layer protocol should process the payload.",
    },
    {
      id: "exp-cn-ipv4-6",
      type: "Assertion-Reasoning",
      difficulty: "Intermediate",
      question:
        "Assertion (A): The IPv4 Header Checksum does not detect bit errors occurring inside the TCP/UDP payload. Reason (R): The IPv4 checksum calculation covers only the IPv4 header bytes, leaving payload integrity checks to upper layers or Layer 2 FCS.",
      options: [
        "Both A and R are true, but R is not the correct explanation of A.",
        "Both A and R are true, and R is the correct explanation of A.",
        "A is true, but R is false.",
        "A is false, but R is true.",
      ],
      correctOptionIndex: 1,
      answer: "Both A and R are true, and R is the correct explanation of A.",
      explanation:
        "The IPv4 16-bit one's complement checksum is computed strictly over the IPv4 header (length IHL * 4 bytes) to avoid re-checksumming large payloads at every router when TTL changes.",
    },
  ],

  "cn-ipv6": [
    {
      id: "exp-cn-ipv6-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "What is the shortest valid compressed representation of the IPv6 address 2001:0db8:0000:0000:0000:0000:0000:0001?",
      options: [
        "2001:db8:0::1",
        "2001:0db8::0001",
        "2001::db8::1",
        "2001:db8::1",
      ],
      correctOptionIndex: 3,
      answer: "2001:db8::1",
      explanation:
        "RFC 5952 requires dropping leading zeros in each 16-bit hextet (0db8 -> db8, 0001 -> 1) and compressing the longest run of all-zero hextets once with '::'. Using '::' twice is ambiguous and invalid.",
    },
    {
      id: "exp-cn-ipv6-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which IPv6 header field replaces the IPv4 TTL field, and which replaces the IPv4 Protocol field?",
      options: [
        "Flow Label replaces TTL; Payload Length replaces Protocol",
        "Hop Limit replaces TTL; Next Header replaces Protocol",
        "Traffic Class replaces TTL; Extension Pointer replaces Protocol",
        "Hop Count replaces TTL; Upper Layer ID replaces Protocol",
      ],
      correctOptionIndex: 1,
      answer: "Hop Limit replaces TTL; Next Header replaces Protocol",
      explanation:
        "IPv6 renames TTL to Hop Limit (8 bits) and replaces Protocol with Next Header (8 bits), which points either to the first Extension Header or directly to the Layer 4 protocol (e.g., TCP = 6, UDP = 17, ICMPv6 = 58).",
    },
    {
      id: "exp-cn-ipv6-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which IPv6 address prefixes represent Link-Local unicast addresses and Multicast addresses, respectively?",
      options: [
        "Link-Local = fc00::/7; Multicast = 2000::/3",
        "Link-Local = ::1/128; Multicast = 169.254.0.0/16",
        "Link-Local = fe80::/10; Multicast = ff00::/8",
        "Link-Local = ff00::/8; Multicast = fe80::/10",
      ],
      correctOptionIndex: 2,
      answer: "Link-Local = fe80::/10; Multicast = ff00::/8",
      explanation:
        "fe80::/10 identifies link-local addresses valid only on a single subnet, and ff00::/8 identifies multicast groups (IPv6 eliminates broadcast). fc00::/7 is Unique Local (private) and 2000::/3 is Global Unicast.",
    },
    {
      id: "exp-cn-ipv6-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the minimum MTU that every IPv6-capable link must support, and which device performs fragmentation when an IPv6 packet exceeds the Path MTU?",
      options: [
        "1,280 bytes; only the source host fragments using a Fragment Extension Header",
        "576 bytes; any intermediate router fragments just like IPv4",
        "1,500 bytes; the destination host fragments before reassembly",
        "68 bytes; edge switches fragment at Layer 2",
      ],
      correctOptionIndex: 0,
      answer: "1,280 bytes; only the source host fragments using a Fragment Extension Header",
      explanation:
        "IPv6 mandates a minimum link MTU of 1,280 bytes and prohibits intermediate routers from fragmenting packets. If a packet is too big, the router drops it and sends ICMPv6 Packet Too Big so the source shrinks or fragments it.",
    },
  ],

  "cn-public-vs-private-ip": [
    {
      id: "exp-cn-public-vs-private-ip-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which of the following is the exact RFC 1918 private IPv4 address block starting with 172?",
      options: [
        "172.16.0.0/12 (172.16.0.0 to 172.31.255.255)",
        "172.16.0.0/16 (172.16.0.0 to 172.16.255.255)",
        "172.0.0.0/8 (172.0.0.0 to 172.255.255.255)",
        "172.16.0.0/11 (172.16.0.0 to 172.47.255.255)",
      ],
      correctOptionIndex: 0,
      answer: "172.16.0.0/12 (172.16.0.0 to 172.31.255.255)",
      explanation:
        "RFC 1918 defines three private ranges: 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0–172.31.255.255, covering 16 contiguous /16 blocks), and 192.168.0.0/16.",
    },
    {
      id: "exp-cn-public-vs-private-ip-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why do ISP backbone routers drop packets whose destination IP is an RFC 1918 private address (e.g., 192.168.1.10)?",
      options: [
        "Private IP addresses use an incompatible 48-bit header format",
        "Private IP ranges are excluded from global Internet routing because thousands of organizations reuse them simultaneously",
        "Private IP addresses cannot be carried inside Ethernet frames",
        "NAT automatically encrypts private IP addresses into IPv6",
      ],
      correctOptionIndex: 1,
      answer:
        "Private IP ranges are excluded from global Internet routing because thousands of organizations reuse them simultaneously",
      explanation:
        "Because RFC 1918 addresses are reused across countless private networks, they are globally ambiguous and not advertised in global BGP tables. Edge routers translate them via NAT/PAT to reach public destinations.",
    },
    {
      id: "exp-cn-public-vs-private-ip-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which address range (RFC 6598) is reserved for Carrier-Grade NAT (CGNAT) Shared Address Space used by ISPs between subscriber routers and ISP NAT gateways?",
      options: [
        "198.18.0.0/15",
        "169.254.0.0/16",
        "100.64.0.0/10",
        "192.0.2.0/24",
      ],
      correctOptionIndex: 2,
      answer: "100.64.0.0/10",
      explanation:
        "RFC 6598 reserves 100.64.0.0/10 (100.64.0.0 to 100.127.255.255) for CGNAT so ISP internal pools do not collide with customer RFC 1918 LAN addresses. 169.254.0.0/16 is APIPA and 192.0.2.0/24 is documentation space.",
    },
    {
      id: "exp-cn-public-vs-private-ip-6",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "A small office has 40 employee laptops using private IPs (192.168.10.0/24) and only 1 public IPv4 address assigned by its ISP. Which mechanism allows all 40 laptops to browse the web concurrently?",
      options: [
        "RARP",
        "Subnetting the public IP into /30 blocks",
        "ARP Proxying",
        "PAT (Port Address Translation / NAPT)",
      ],
      correctOptionIndex: 3,
      answer: "PAT (Port Address Translation / NAPT)",
      explanation:
        "PAT (NAT Overload) maps multiple internal private IP:port tuples onto distinct source port numbers of a single public IPv4 address, tracking active translations in a NAT state table.",
    },
  ],

  "cn-static-vs-dynamic-ip": [
    {
      id: "exp-cn-static-vs-dynamic-ip-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "At what percentages of a DHCP lease duration does a client typically attempt unicast renewal (T1) and broadcast rebinding (T2)?",
      options: [
        "T1 = 25% (broadcast); T2 = 75% (unicast)",
        "T1 = 50% (unicast to original server); T2 = 87.5% (broadcast to any server)",
        "T1 = 50% (broadcast); T2 = 100% (unicast)",
        "T1 = 75% (unicast); T2 = 95% (multicast)",
      ],
      correctOptionIndex: 1,
      answer: "T1 = 50% (unicast to original server); T2 = 87.5% (broadcast to any server)",
      explanation:
        "By RFC 2131, the DHCP client unicasts a DHCPREQUEST to renew at T1 = 50% of the lease time. If unanswered, it broadcasts a rebinding DHCPREQUEST at T2 = 87.5% (7/8) of the lease.",
    },
    {
      id: "exp-cn-static-vs-dynamic-ip-4",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which feature combines the predictable address of a Static IP with the centralized administration of a Dynamic IP?",
      options: [
        "APIPA auto-assignment",
        "Manual CLI interface configuration",
        "Gratuitous ARP reply",
        "DHCP Reservation (static lease bound to client MAC address)",
      ],
      correctOptionIndex: 3,
      answer: "DHCP Reservation (static lease bound to client MAC address)",
      explanation:
        "A DHCP reservation maps a device's MAC address to a fixed IPv4 address on the DHCP server. The client still uses DHCP automatically, eliminating manual entry and preventing IP conflicts.",
    },
    {
      id: "exp-cn-static-vs-dynamic-ip-5",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "A university campus Wi-Fi network serves 8,000 roaming student smartphones over a 24-hour day, with at most 2,000 connected simultaneously. Why is Dynamic IP (DHCP) strongly preferred over Static IP?",
      options: [
        "It reclaims and recycles limited IP addresses automatically via short leases with zero manual configuration",
        "Dynamic IPs bypass firewall inspection automatically",
        "Static IPs cannot use DNS servers or default gateways",
        "Dynamic IPs provide higher Ethernet link bandwidth",
      ],
      correctOptionIndex: 0,
      answer:
        "It reclaims and recycles limited IP addresses automatically via short leases with zero manual configuration",
      explanation:
        "DHCP leases expire and return unused addresses to the pool for incoming devices, allowing a smaller subnet (e.g., /20 with 4,094 IPs) to serve 8,000 transient clients efficiently.",
    },
    {
      id: "exp-cn-static-vs-dynamic-ip-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A web server switched from a static IP to a dynamic DHCP lease suddenly becomes unreachable via its DNS A record after a power outage. What is the root cause?",
      options: [
        "DHCP disables TCP port 443 by default",
        "The OS blocked loopback traffic on 127.0.0.1",
        "The server received a new IP from the DHCP pool while the DNS A record still pointed to its old IP",
        "Dynamic IP addresses cannot respond to ARP requests",
      ],
      correctOptionIndex: 2,
      answer:
        "The server received a new IP from the DHCP pool while the DNS A record still pointed to its old IP",
      explanation:
        "Public or internal servers referenced by static DNS A records, firewall rules, or load-balancer backends need a Static IP or DHCP Reservation (or DDNS updates) so their IP does not change on lease expiry or reboot.",
    },
  ],

  "cn-subnetting": [
    {
      id: "exp-cn-subnetting-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Given the host address 192.168.10.130/26, what are its Subnet Address, First Usable Host, Last Usable Host, and Broadcast Address?",
      options: [
        "Network .128, First .129, Last .158, Broadcast .159",
        "Network .64, First .65, Last .190, Broadcast .191",
        "Network .128, First .129, Last .190, Broadcast .191",
        "Network .0, First .1, Last .254, Broadcast .255",
      ],
      correctOptionIndex: 2,
      answer: "Network .128, First .129, Last .190, Broadcast .191",
      explanation:
        "A /26 mask is 255.255.255.192, giving block size 256 - 192 = 64 in the 4th octet (.0, .64, .128, .192). Since 130 falls in .128–.191, Network = 192.168.10.128, usable = .129–.190 (62 hosts), Broadcast = .191.",
    },
    {
      id: "exp-cn-subnetting-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "You subnet the Class B network 172.16.0.0/16 using the mask /20 (255.255.240.0). How many subnets and usable hosts per subnet are created?",
      options: [
        "16 subnets and 4,094 usable hosts per subnet",
        "8 subnets and 8,190 usable hosts per subnet",
        "16 subnets and 4,096 usable hosts per subnet",
        "32 subnets and 2,046 usable hosts per subnet",
      ],
      correctOptionIndex: 0,
      answer: "16 subnets and 4,094 usable hosts per subnet",
      explanation:
        "Borrowed subnet bits s = 20 - 16 = 4, so subnets = 2^4 = 16. Remaining host bits h = 32 - 20 = 12, so usable hosts per subnet = 2^12 - 2 = 4,096 - 2 = 4,094.",
    },
    {
      id: "exp-cn-subnetting-5",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "What are the Network Address and Broadcast Address of the IPv4 address 10.10.42.100/22?",
      options: [
        "10.10.42.0 and 10.10.42.255",
        "10.10.40.0 and 10.10.44.255",
        "10.10.32.0 and 10.10.47.255",
        "10.10.40.0 and 10.10.43.255",
      ],
      correctOptionIndex: 3,
      answer: "10.10.40.0 and 10.10.43.255",
      explanation:
        "Mask /22 is 255.255.252.0, so block size in the 3rd octet is 256 - 252 = 4 (multiples: 0, 4, ..., 40, 44). Thus 42 lies in 40..43, giving Network 10.10.40.0 and Broadcast 10.10.43.255.",
    },
    {
      id: "exp-cn-subnetting-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Under RFC 3021, why is a /31 subnet mask used on modern point-to-point router-to-router links?",
      options: [
        "It increases usable hosts from 2 to 4 per WAN link",
        "It allows both of the 2 IP addresses in a /31 block to be assigned directly to the two router endpoints, cutting address waste in half versus /30",
        "It eliminates the need for IP addresses on serial interfaces",
        "It enables multicast flooding across point-to-point links",
      ],
      correctOptionIndex: 1,
      answer:
        "It allows both of the 2 IP addresses in a /31 block to be assigned directly to the two router endpoints, cutting address waste in half versus /30",
      explanation:
        "A /30 allocates 4 IPs (2 wasted for network and broadcast). On a point-to-point link with only two routers, network/broadcast addresses are unnecessary, so RFC 3021 lets both /31 addresses be usable hosts.",
    },
  ],

  "cn-cidr": [
    {
      id: "exp-cn-cidr-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Which single CIDR supernet exactly aggregates the four contiguous networks 203.0.112.0/24, 203.0.113.0/24, 203.0.114.0/24, and 203.0.115.0/24?",
      options: [
        "203.0.112.0/23",
        "203.0.112.0/21",
        "203.0.112.0/20",
        "203.0.112.0/22",
      ],
      correctOptionIndex: 3,
      answer: "203.0.112.0/22",
      explanation:
        "Combining k = 4 contiguous /24 blocks lowers the prefix by log2(4) = 2 bits to /22. Check alignment: 112 in binary is 01110000 (divisible by 4), so 203.0.112.0/22 covers exactly .112.0 through .115.255.",
    },
    {
      id: "exp-cn-cidr-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A router's forwarding table contains: 10.0.0.0/8 (via R1), 10.20.0.0/16 (via R2), 10.20.30.0/24 (via R3), and 10.20.30.128/25 (via R4). Where is a packet destined for 10.20.30.130 forwarded?",
      options: [
        "R1 (first matching route in table)",
        "R4 (Longest Prefix Match: /25)",
        "R3 (standard Class C boundary /24)",
        "Dropped due to ambiguous overlapping prefixes",
      ],
      correctOptionIndex: 1,
      answer: "R4 (Longest Prefix Match: /25)",
      explanation:
        "10.20.30.130 matches all four prefixes because 130 falls inside .128–.255. CIDR forwarding always applies Longest Prefix Match (LPM), selecting /25 (via R4) because it has the most specific mask.",
    },
    {
      id: "exp-cn-cidr-5",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "How many total IPv4 addresses are in a /19 CIDR block, and how many contiguous /24 blocks does it contain?",
      options: [
        "4,096 total addresses; 16 /24 blocks",
        "16,384 total addresses; 64 /24 blocks",
        "8,192 total addresses; 32 /24 blocks",
        "8,190 total addresses; 30 /24 blocks",
      ],
      correctOptionIndex: 2,
      answer: "8,192 total addresses; 32 /24 blocks",
      explanation:
        "A /19 block has 32 - 19 = 13 host bits, yielding 2^13 = 8,192 total addresses (8,190 usable if used as one subnet). It holds 2^(24 - 19) = 2^5 = 32 contiguous /24 blocks.",
    },
    {
      id: "exp-cn-cidr-6",
      type: "Debugging",
      difficulty: "Advanced",
      question:
        "An engineer tries to aggregate 203.0.114.0/24, 203.0.115.0/24, 203.0.116.0/24, and 203.0.117.0/24 into 203.0.114.0/22. Why is this invalid?",
      options: [
        "114 is not divisible by 4, so the /22 boundary actually covers 203.0.112.0–203.0.115.255 (missing .116–.117 and wrongly including .112–.113)",
        "CIDR aggregation only works on Class A and Class B addresses",
        "Four /24 blocks must be summarized as a /21, not a /22",
        "Contiguous IPv4 blocks cannot share the same third-octet prefix",
      ],
      correctOptionIndex: 0,
      answer:
        "114 is not divisible by 4, so the /22 boundary actually covers 203.0.112.0–203.0.115.255 (missing .116–.117 and wrongly including .112–.113)",
      explanation:
        "Supernetting k = 4 blocks requires the starting third octet to be aligned on a multiple of 4. Because 114 mod 4 = 2, you must announce two /23 routes: 203.0.114.0/23 and 203.0.116.0/23.",
    },
  ],

  "cn-vlsm": [
    {
      id: "exp-cn-vlsm-3",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "Allocating 192.168.50.0/24 via VLSM (largest first) for Dept A (100 hosts), Dept B (50 hosts), Dept C (25 hosts), and WAN link D (2 hosts), which subnet is assigned to Dept C and how many IPs remain unallocated?",
      options: [
        "192.168.50.192/27; 28 IPs remain unallocated",
        "192.168.50.192/27; 32 IPs remain unallocated",
        "192.168.50.160/27; 28 IPs remain unallocated",
        "192.168.50.192/28; 44 IPs remain unallocated",
      ],
      correctOptionIndex: 0,
      answer: "192.168.50.192/27; 28 IPs remain unallocated",
      explanation:
        "A (100) gets /25 (.0–.127, 128 IPs); B (50) gets /26 (.128–.191, 64 IPs); C (25) gets /27 (.192–.223, 32 IPs, 30 usable); D (2) gets /30 (.224–.227, 4 IPs). Total used = 228, leaving 256 - 228 = 28 free IPs (.228–.255).",
    },
    {
      id: "exp-cn-vlsm-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the tightest VLSM prefix length that supports at least 2,000 usable hosts in a single subnet?",
      options: [
        "/22 (1,022 usable hosts)",
        "/20 (4,094 usable hosts)",
        "/21 (2,046 usable hosts)",
        "/19 (8,190 usable hosts)",
      ],
      correctOptionIndex: 2,
      answer: "/21 (2,046 usable hosts)",
      explanation:
        "We need h = ceil(log2(2000 + 2)) = ceil(log2(2002)). Since 2^10 = 1,024 < 2,002 <= 2^11 = 2,048, we need h = 11 host bits, so prefix = 32 - 11 = /21 (2,046 usable hosts).",
    },
    {
      id: "exp-cn-vlsm-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What property must a routing protocol possess in order to advertise and route VLSM subnets correctly?",
      options: [
        "It must use hop count as its only metric",
        "It must be classless, meaning it carries the subnet mask (prefix length) inside routing updates",
        "It must disable Dynamic Host Configuration Protocol (DHCP)",
        "It must operate over TCP port 80",
      ],
      correctOptionIndex: 1,
      answer:
        "It must be classless, meaning it carries the subnet mask (prefix length) inside routing updates",
      explanation:
        "Classless routing protocols (OSPF, EIGRP, RIPv2, IS-IS, BGP) include explicit prefix lengths in every route advertisement, letting routers distinguish different mask sizes within the same major network.",
    },
    {
      id: "exp-cn-vlsm-6",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "How does VLSM improve upon Fixed-Length Subnet Masking (FLSM)?",
      options: [
        "FLSM supports IPv6 while VLSM supports only IPv4",
        "VLSM removes the need for default gateways on LAN hosts",
        "FLSM allows overlapping subnet ranges while VLSM forbids them",
        "VLSM matches each subnet's mask size to its actual host demand, minimizing wasted IP space on small links like WAN point-to-point connections",
      ],
      correctOptionIndex: 3,
      answer:
        "VLSM matches each subnet's mask size to its actual host demand, minimizing wasted IP space on small links like WAN point-to-point connections",
      explanation:
        "FLSM forces every subnet to be as large as the biggest department (e.g., wasting 124 IPs on a 2-host WAN link if using /25). VLSM allocates /25 for 100 hosts and /30 (or /31) for 2-host links.",
    },
  ],

  "cn-arp": [
    {
      id: "exp-cn-arp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which Ethernet EtherType value identifies an ARP frame, and what are the ARP Opcode values for Request and Reply?",
      options: [
        "EtherType 0x0800; Request = 3, Reply = 4",
        "EtherType 0x0806; Request = 1, Reply = 2",
        "EtherType 0x8035; Request = 1, Reply = 2",
        "EtherType 0x86DD; Request = 8, Reply = 0",
      ],
      correctOptionIndex: 1,
      answer: "EtherType 0x0806; Request = 1, Reply = 2",
      explanation:
        "ARP sits directly inside Ethernet frames (no IP header) using EtherType 0x0806, with Opcode 1 = ARP Request and Opcode 2 = ARP Reply. (0x0800 = IPv4, 0x8035 = RARP with opcodes 3/4, 0x86DD = IPv6.)",
    },
    {
      id: "exp-cn-arp-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A newly booted host broadcasts an ARP Request whose Sender IP and Target IP are both set to its own IP address (10.0.5.20). What is this technique called, and why is it sent?",
      options: [
        "Proxy ARP; to reach a host located across an Internet router",
        "Inverse ARP; to discover a Frame Relay DLCI number",
        "RARP; to obtain an IP address from a DHCP server",
        "Gratuitous ARP; to detect duplicate IP conflicts and update neighbors' ARP caches (e.g., during VIP failover)",
      ],
      correctOptionIndex: 3,
      answer:
        "Gratuitous ARP; to detect duplicate IP conflicts and update neighbors' ARP caches (e.g., during VIP failover)",
      explanation:
        "A Gratuitous ARP probes whether another host already owns the IP (if a reply arrives, an IP conflict is logged) and announces a new IP-to-MAC binding to refresh switches and peer caches during failover.",
    },
    {
      id: "exp-cn-arp-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "What is the classic security vulnerability of standard ARP that enables Man-in-the-Middle (MITM) interception on a LAN?",
      options: [
        "ARP is stateless and unauthenticated, so hosts accept forged unsolicited ARP Replies (ARP spoofing/poisoning)",
        "ARP transmits passwords in plaintext inside UDP port 67",
        "ARP broadcasts packets globally across every Internet router",
        "ARP disables Layer 2 Ethernet CRC verification",
      ],
      correctOptionIndex: 0,
      answer:
        "ARP is stateless and unauthenticated, so hosts accept forged unsolicited ARP Replies (ARP spoofing/poisoning)",
      explanation:
        "Hosts update their ARP cache whenever they receive an ARP Reply without verifying whether a request was sent or who sent it. An attacker can map the gateway's IP to its own MAC to intercept traffic; switches defend using Dynamic ARP Inspection (DAI).",
    },
    {
      id: "exp-cn-arp-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When does Proxy ARP occur on a router?",
      options: [
        "When a router translates private IP addresses to a public IP using TCP ports",
        "When a router caches DNS replies for local hosts",
        "When a router answers an ARP Request with its own MAC address on behalf of a target host located in a different subnet",
        "When a Layer 2 switch drops malformed Ethernet frames",
      ],
      correctOptionIndex: 2,
      answer:
        "When a router answers an ARP Request with its own MAC address on behalf of a target host located in a different subnet",
      explanation:
        "If a host lacks a proper subnet mask or default gateway and ARPs directly for an off-subnet IP, a router configured with Proxy ARP replies using its own interface MAC so traffic routes through it.",
    },
  ],

  "cn-rarp": [
    {
      id: "exp-cn-rarp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which Ethernet EtherType and Opcode values identify RARP Request and RARP Reply messages?",
      options: [
        "EtherType 0x0806; Request = 1, Reply = 2",
        "EtherType 0x0800; Request = 8, Reply = 0",
        "EtherType 0x8035; Request = 3, Reply = 4",
        "EtherType 0x8100; Request = 3, Reply = 4",
      ],
      correctOptionIndex: 2,
      answer: "EtherType 0x8035; Request = 3, Reply = 4",
      explanation:
        "RARP (RFC 903) uses EtherType 0x8035 to distinguish reverse lookups from regular ARP (0x0806), with Opcode 3 = RARP Request and Opcode 4 = RARP Reply. (0x8100 is 802.1Q VLAN tagging.)",
    },
    {
      id: "exp-cn-rarp-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why cannot a RARP Request reach a centralized RARP server situated on a different subnet across a router?",
      options: [
        "RARP runs over TCP, which cannot cross subnets before handshake",
        "RARP Requests are Layer 2 broadcasts (FF:FF:FF:FF:FF:FF) with no IP header, so routers do not forward them",
        "RARP uses IPv6 link-local multicast addresses only",
        "Routers encrypt RARP frames with an unknown key",
      ],
      correctOptionIndex: 1,
      answer:
        "RARP Requests are Layer 2 broadcasts (FF:FF:FF:FF:FF:FF) with no IP header, so routers do not forward them",
      explanation:
        "Because RARP operates strictly at Layer 2 using broadcast frames, every physical broadcast domain needed its own RARP server. BOOTP/DHCP solved this using UDP and a DHCP Relay Agent (IP Helper).",
    },
    {
      id: "exp-cn-rarp-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "How does the evolution from RARP to BOOTP to DHCP reflect expanding client-boot requirements?",
      options: [
        "DHCP moved downward from UDP to raw Layer 2 Ethernet frames",
        "BOOTP removed subnet-mask support to reduce header length",
        "RARP introduced dynamic lease expiration while DHCP removed it",
        "RARP returned only an IPv4 address on the local LAN; BOOTP added UDP routing and gateway/mask/boot-file fields; DHCP added dynamic IP pools and timed leases",
      ],
      correctOptionIndex: 3,
      answer:
        "RARP returned only an IPv4 address on the local LAN; BOOTP added UDP routing and gateway/mask/boot-file fields; DHCP added dynamic IP pools and timed leases",
      explanation:
        "RARP gave diskless clients only a statically mapped IPv4 address. BOOTP ran over UDP (relayable across routers) and delivered full boot parameters, while DHCP automated dynamic pool allocation and lease renewal.",
    },
    {
      id: "exp-cn-rarp-6",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "A legacy diskless workstation powers on knowing only its burnt-in 48-bit MAC address. Which frame destination does it place in its RARP Request?",
      options: [
        "Broadcast MAC FF:FF:FF:FF:FF:FF so any RARP server on the LAN receives it",
        "Its own unicast MAC address as both source and destination",
        "The OSPF multicast MAC address",
        "The default gateway IP address directly in the MAC header",
      ],
      correctOptionIndex: 0,
      answer: "Broadcast MAC FF:FF:FF:FF:FF:FF so any RARP server on the LAN receives it",
      explanation:
        "Since the diskless client does not know the RARP server's MAC address (or even its own IP), it broadcasts the RARP Request to FF:FF:FF:FF:FF:FF on the local Ethernet segment.",
    },
  ],

  "cn-icmp": [
    {
      id: "exp-cn-icmp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which ICMP Type/Code pair identifies Echo Request, Echo Reply, and Time Exceeded (TTL expired in transit), respectively?",
      options: [
        "Echo Request = 0/0, Echo Reply = 8/0, Time Exceeded = 3/0",
        "Echo Request = 3/3, Echo Reply = 0/0, Time Exceeded = 5/0",
        "Echo Request = 8/0, Echo Reply = 3/4, Time Exceeded = 11/1",
        "Echo Request = 8/0, Echo Reply = 0/0, Time Exceeded = 11/0",
      ],
      correctOptionIndex: 3,
      answer: "Echo Request = 8/0, Echo Reply = 0/0, Time Exceeded = 11/0",
      explanation:
        "Ping sends Echo Request (Type 8, Code 0) and expects Echo Reply (Type 0, Code 0). Traceroute triggers Time Exceeded (Type 11, Code 0) when TTL hits 0. (Type 11, Code 1 is fragment reassembly timeout.)",
    },
    {
      id: "exp-cn-icmp-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why does RFC 792 prohibit routers from sending an ICMP error message in response to another ICMP error message or a broadcast/multicast packet?",
      options: [
        "ICMP headers cannot carry IPv4 source addresses",
        "To prevent infinite error loops and broadcast amplification storms across the network",
        "Because ICMP uses TCP port 7, which drops broadcast segments",
        "Because only destination hosts, never routers, can generate ICMP packets",
      ],
      correctOptionIndex: 1,
      answer:
        "To prevent infinite error loops and broadcast amplification storms across the network",
      explanation:
        "Without error suppression, a single undeliverable ICMP error or malformed broadcast could trigger cascading ICMP error replies from every host and router, saturating links (error storm).",
    },
    {
      id: "exp-cn-icmp-5",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "How many bytes of the original offending packet's payload (after the original IP header) are required inside an ICMP error message, and why?",
      options: [
        "The entire original packet payload, so the sender can retransmit it immediately",
        "0 bytes; only the offending source IP is included",
        "At least the first 8 bytes (covering source/destination ports in TCP/UDP headers) so the sender can demultiplex the error to the right socket/process",
        "Exactly 64 bytes for Ethernet minimum frame padding",
      ],
      correctOptionIndex: 2,
      answer:
        "At least the first 8 bytes (covering source/destination ports in TCP/UDP headers) so the sender can demultiplex the error to the right socket/process",
      explanation:
        "Including the original IPv4 header plus the first 8 bytes of the datagram payload captures the TCP/UDP source and destination ports (or ICMP query ID/sequence), allowing the source host to notify the affected application.",
    },
    {
      id: "exp-cn-icmp-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A client sends a UDP datagram to port 33434 on a remote host where no process is listening. Which ICMP message does the destination host return?",
      options: [
        "ICMP Destination Unreachable — Port Unreachable (Type 3, Code 3)",
        "ICMP Redirect (Type 5, Code 0)",
        "ICMP Source Quench (Type 4, Code 0)",
        "ICMP Echo Reply (Type 0, Code 0)",
      ],
      correctOptionIndex: 0,
      answer: "ICMP Destination Unreachable — Port Unreachable (Type 3, Code 3)",
      explanation:
        "Unlike TCP (which replies with RST), UDP sends ICMP Type 3, Code 3 (Port Unreachable) when no socket is bound to the destination port. UDP-based traceroute uses this to detect arrival at the final target.",
    },
  ],

  // =========================================================================
  // TOPIC: cn-t-routing (8 concepts, 32 MCQs)
  // =========================================================================
  "cn-routing": [
    {
      id: "exp-cn-routing-3",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A router learns 10.1.2.0/24 via RIP (AD 120), 10.1.2.0/24 via OSPF (AD 110), and 10.1.0.0/16 via a Static route (AD 1). Which route forwards a packet to 10.1.2.55?",
      options: [
        "OSPF 10.1.2.0/24 (LPM picks /24 first, then lowest AD chooses OSPF over RIP)",
        "Static 10.1.0.0/16 (lowest Administrative Distance wins globally)",
        "RIP 10.1.2.0/24 (checked before OSPF in the table)",
        "Traffic is load-balanced equally across RIP and OSPF",
      ],
      correctOptionIndex: 0,
      answer: "OSPF 10.1.2.0/24 (LPM picks /24 first, then lowest AD chooses OSPF over RIP)",
      explanation:
        "Route selection follows strict priority: (1) Longest Prefix Match selects /24 over /16, (2) Administrative Distance breaks ties only between identical prefixes (OSPF 110 beats RIP 120), and (3) Metric breaks ties within the same protocol.",
    },
    {
      id: "exp-cn-routing-4",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which ordering of default Cisco Administrative Distance (AD) values from most trusted (lowest) to least trusted (highest) is correct?",
      options: [
        "Connected (0) < RIP (120) < OSPF (110) < Static (1) < eBGP (20)",
        "Static (1) < Connected (0) < OSPF (110) < eBGP (20) < iBGP (200)",
        "Connected (0) < Static (1) < eBGP (20) < OSPF (110) < RIP (120) < iBGP (200)",
        "eBGP (20) < Connected (0) < Static (1) < iBGP (200) < OSPF (110)",
      ],
      correctOptionIndex: 2,
      answer: "Connected (0) < Static (1) < eBGP (20) < OSPF (110) < RIP (120) < iBGP (200)",
      explanation:
        "Lower AD means higher trustworthiness: Connected = 0, Static = 1, eBGP = 20, EIGRP = 90, OSPF = 110, IS-IS = 115, RIP = 120, iBGP = 200.",
    },
    {
      id: "exp-cn-routing-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does the router's control plane (routing / RIB) differ from its data plane (forwarding / FIB)?",
      options: [
        "The control plane forwards packets line-by-line in ASIC hardware; the data plane runs OSPF",
        "The control plane computes best paths and builds the RIB; the data plane moves each packet from input to output interface using the FIB",
        "Both planes perform identical tasks on separate power supplies",
        "The data plane negotiates BGP sessions while the control plane computes Ethernet CRC",
      ],
      correctOptionIndex: 1,
      answer:
        "The control plane computes best paths and builds the RIB; the data plane moves each packet from input to output interface using the FIB",
      explanation:
        "Routing (control plane) runs protocols like OSPF/BGP on the CPU to populate the Routing Information Base (RIB). Forwarding (data plane) uses a hardware-optimized copy (FIB) to switch each arriving packet at line rate.",
    },
    {
      id: "exp-cn-routing-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A router learns two equal-prefix OSPF routes to 172.20.5.0/24: Path 1 has cost 20 and Path 2 has cost 35. Both have AD = 110. Which value breaks the tie?",
      options: [
        "The router's highest loopback IP address",
        "Random selection between Path 1 and Path 2",
        "A second AD lookup",
        "Protocol metric (cost): Path 1 wins because cost 20 < 35",
      ],
      correctOptionIndex: 3,
      answer: "Protocol metric (cost): Path 1 wins because cost 20 < 35",
      explanation:
        "When identical prefixes come from the same routing protocol (same AD), the router compares the protocol's internal metric (OSPF cost). Lower cost (20) is installed into the RIB/FIB.",
    },
  ],

  "cn-static-routing": [
    {
      id: "exp-cn-static-routing-3",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "What is a major operational advantage of static routing over dynamic routing protocols on small, unchanging topologies?",
      options: [
        "Automatic rerouting around multi-hop fiber cuts without administrator action",
        "Zero routing-protocol bandwidth/CPU overhead, deterministic paths, and reduced route-injection attack surface",
        "Linear scalability across 10,000-router global meshes",
        "Automatic discovery of newly added branch subnets",
      ],
      correctOptionIndex: 1,
      answer:
        "Zero routing-protocol bandwidth/CPU overhead, deterministic paths, and reduced route-injection attack surface",
      explanation:
        "Static routes exchange no hello/update packets, consume minimal CPU/RAM, and cannot be poisoned by rogue routing updates—making them ideal for stub links and security-sensitive paths.",
    },
    {
      id: "exp-cn-static-routing-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In a static route pointing only to a remote next-hop IP (e.g., 192.0.2.1), what additional step must the router perform before forwarding packets?",
      options: [
        "Query a root DNS server for the router's hostname",
        "Run Dijkstra's SPF algorithm over the entire AS",
        "Send a TCP SYN segment to port 179 on the next-hop IP",
        "Perform a recursive routing-table lookup to resolve the exit interface leading to 192.0.2.1",
      ],
      correctOptionIndex: 3,
      answer:
        "Perform a recursive routing-table lookup to resolve the exit interface leading to 192.0.2.1",
      explanation:
        "When only a next-hop IP is specified, the router resolves that IP recursively against the routing table to determine the directly connected egress interface (and next-hop MAC via ARP on Ethernet).",
    },
    {
      id: "exp-cn-static-routing-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "An administrator adds a static route on Router A toward subnet 10.50.0.0/16 on Router B, but pings from a host behind Router A to 10.50.1.5 still time out. What is the most common missing configuration?",
      options: [
        "A return static route on Router B pointing back to Router A's source subnet",
        "Configuring BGP AS_PATH prepending between Router A and B",
        "Enabling RIPv1 broadcast authentication on the hosts",
        "Lowering MTU to 576 bytes on both Ethernet switches",
      ],
      correctOptionIndex: 0,
      answer: "A return static route on Router B pointing back to Router A's source subnet",
      explanation:
        "Routing is unidirectional. Even when Router A delivers the Echo Request to 10.50.1.5, Router B drops the Echo Reply unless it also has a matching return route back to the originating subnet.",
    },
    {
      id: "exp-cn-static-routing-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A static route points to a multi-access Ethernet exit interface (without specifying a next-hop IP) toward a remote subnet. What happens if Proxy ARP is disabled on the peer router?",
      options: [
        "The router silently falls back to RIPv2 updates",
        "The router fragments the packet into 8-byte chunks",
        "Forwarding fails because the router ARPs for every final destination IP instead of the peer router's IP, receiving no reply",
        "The route automatically gets promoted to AD = 0",
      ],
      correctOptionIndex: 2,
      answer:
        "Forwarding fails because the router ARPs for every final destination IP instead of the peer router's IP, receiving no reply",
      explanation:
        "On broadcast multi-access media like Ethernet, specifying only an exit interface treats the destination network as directly connected, causing an ARP broadcast for every remote host IP. Specifying a next-hop IP (or fully specified route) avoids this.",
    },
  ],

  "cn-dynamic-routing": [
    {
      id: "exp-cn-dynamic-routing-3",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which row correctly classifies protocols as Distance Vector, Link-State, and Path Vector?",
      options: [
        "Distance Vector: OSPF; Link-State: BGP; Path Vector: RIP",
        "Distance Vector: BGP; Link-State: RIP; Path Vector: OSPF",
        "Distance Vector: RIP; Link-State: OSPF / IS-IS; Path Vector: BGP",
        "Distance Vector: IS-IS; Link-State: RIPv2; Path Vector: EIGRP",
      ],
      correctOptionIndex: 2,
      answer: "Distance Vector: RIP; Link-State: OSPF / IS-IS; Path Vector: BGP",
      explanation:
        "RIP uses Bellman-Ford (Distance Vector), OSPF and IS-IS run Dijkstra SPF over flooded LSAs (Link-State), and BGP exchanges full AS paths across Autonomous Systems (Path Vector).",
    },
    {
      id: "exp-cn-dynamic-routing-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which of the following is a classful routing protocol, meaning it omits subnet masks from its routing updates?",
      options: [
        "RIPv1",
        "OSPF",
        "RIPv2",
        "BGP-4",
      ],
      correctOptionIndex: 0,
      answer: "RIPv1",
      explanation:
        "RIPv1 (and legacy IGRP) are classful protocols that assume Class A/B/C boundaries and cannot carry VLSM or discontiguous subnet masks. RIPv2, OSPF, IS-IS, EIGRP, and BGP-4 are classless.",
    },
    {
      id: "exp-cn-dynamic-routing-5",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why cannot a router directly compare a RIP metric of 3 hops against an OSPF cost of 20 to decide which route is better?",
      options: [
        "Because RIP metrics are measured in milliseconds while OSPF metrics are in bytes",
        "Because metrics are meaningful only inside the same routing protocol; across different protocols, Administrative Distance arbitrates",
        "Because OSPF always ignores metrics when RIP is running",
        "Because RIP metrics are stored in hexadecimal inside IPv6 headers",
      ],
      correctOptionIndex: 1,
      answer:
        "Because metrics are meaningful only inside the same routing protocol; across different protocols, Administrative Distance arbitrates",
      explanation:
        "Different protocols optimize incompatible units (hop count vs. inverse bandwidth vs. AS_PATH). Comparing them directly is invalid, so the router uses Administrative Distance (OSPF 110 < RIP 120) to choose the source protocol.",
    },
    {
      id: "exp-cn-dynamic-routing-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "During a brief period after a core link fails, Router A updates to a backup path while Router B still holds the old routing table, causing packets to bounce between A and B. What phenomenon is this?",
      options: [
        "ARP cache poisoning",
        "TCP slow-start collapse",
        "Head-of-line blocking in HTTP/1.1",
        "A transient micro-loop occurring before dynamic routing convergence completes",
      ],
      correctOptionIndex: 3,
      answer: "A transient micro-loop occurring before dynamic routing convergence completes",
      explanation:
        "Until all routers recalculate and install consistent forwarding tables (converge), asynchronous updates can temporarily create routing loops until TTL expires or tables finish updating.",
    },
  ],

  "cn-distance-vector": [
    {
      id: "exp-cn-distance-vector-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Router X has direct link costs c(X,A) = 2, c(X,B) = 5, and c(X,C) = 1. Its neighbors advertise distances to destination Z as D_A(Z) = 6, D_B(Z) = 2, and D_C(Z) = 8. Using Bellman-Ford, what are D_X(Z) and the chosen next hop?",
      options: [
        "D_X(Z) = 8 via neighbor A",
        "D_X(Z) = 9 via neighbor C",
        "D_X(Z) = 6 via neighbor A",
        "D_X(Z) = 7 via neighbor B",
      ],
      correctOptionIndex: 3,
      answer: "D_X(Z) = 7 via neighbor B",
      explanation:
        "Evaluate c(X, v) + D_v(Z): via A = 2 + 6 = 8; via B = 5 + 2 = 7; via C = 1 + 8 = 9. Taking the minimum yields D_X(Z) = 7 with next hop B.",
    },
    {
      id: "exp-cn-distance-vector-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why does the classic Distance Vector phrase say 'good news travels fast, bad news travels slowly'?",
      options: [
        "Decreased path costs propagate immediately in one hop per update, while link failures can cause routers to increment stale neighbor paths iteratively (Count-to-Infinity)",
        "Routers transmit new routes over UDP and link failures over slow SMTP email",
        "Good news uses hardware multicast whereas bad news waits for a manual ping",
        "Link failures reset every router's CPU clock to 1 MHz",
      ],
      correctOptionIndex: 0,
      answer:
        "Decreased path costs propagate immediately in one hop per update, while link failures can cause routers to increment stale neighbor paths iteratively (Count-to-Infinity)",
      explanation:
        "When a better link appears, neighbors instantly adopt the smaller cost. When a link fails, two routers can bounce progressively larger costs back and forth (Count-to-Infinity) until hitting the maximum metric.",
    },
    {
      id: "exp-cn-distance-vector-5",
      type: "Debugging",
      difficulty: "Advanced",
      question:
        "A 3-router triangle (A–B–C) runs Distance Vector routing with Split Horizon and Poison Reverse enabled. Why can Count-to-Infinity still happen when a remote link off C fails?",
      options: [
        "Split Horizon only works on IPv6 links",
        "Poison Reverse increases hop count by 10 instead of infinity",
        "Split Horizon with Poison Reverse eliminates 2-node loops, but stale indirect paths circulating around a 3-node (or larger) cycle can still reinforce each other",
        "Distance Vector routers ignore Poison Reverse advertisements with metric 16",
      ],
      correctOptionIndex: 2,
      answer:
        "Split Horizon with Poison Reverse eliminates 2-node loops, but stale indirect paths circulating around a 3-node (or larger) cycle can still reinforce each other",
      explanation:
        "Poison Reverse stops B from routing back through A if B learned the route directly from A (2-node cycle). However, A may still accept a stale route from C that originally passed through B, forming a 3-node loop.",
    },
    {
      id: "exp-cn-distance-vector-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which mechanism pauses a Distance Vector router from accepting a potentially worse alternative route to a recently failed destination for a fixed interval?",
      options: [
        "Longest Prefix Match",
        "Hold-down timer",
        "Three-way handshake",
        "DR/BDR election",
      ],
      correctOptionIndex: 1,
      answer: "Hold-down timer",
      explanation:
        "Once a route is marked unreachable, a hold-down timer prevents the router from adopting equal-or-worse advertisements for that prefix while stale updates drain from neighboring routers.",
    },
  ],

  "cn-link-state": [
    {
      id: "exp-cn-link-state-3",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "In an undirected graph with edges S–A(4), S–B(1), B–A(2), B–C(5), A–C(1), C–D(3), and B–D(10), what is the shortest-path cost and route from S to D computed by Dijkstra's SPF?",
      options: [
        "Cost 8 via S -> A -> C -> D",
        "Cost 9 via S -> B -> C -> D",
        "Cost 7 via S -> B -> A -> C -> D",
        "Cost 11 via S -> B -> D",
      ],
      correctOptionIndex: 2,
      answer: "Cost 7 via S -> B -> A -> C -> D",
      explanation:
        "Dijkstra settles S(0), then B(1) updating A to 3, C to 6, D to 11. Next A(3) relaxes C to 3+1 = 4. Next C(4) relaxes D to 4+3 = 7. Shortest path is S -> B -> A -> C -> D (1+2+1+3 = 7).",
    },
    {
      id: "exp-cn-link-state-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the time complexity of Dijkstra's SPF algorithm using a binary min-heap versus a simple unsorted array?",
      options: [
        "Binary min-heap: O((V + E) log V); Unsorted array: O(V^2)",
        "Binary min-heap: O(V * E); Unsorted array: O(V + E)",
        "Binary min-heap: O(V log V); Unsorted array: O(E^2)",
        "Binary min-heap: O(V^3); Unsorted array: O(V^2 log V)",
      ],
      correctOptionIndex: 0,
      answer: "Binary min-heap: O((V + E) log V); Unsorted array: O(V^2)",
      explanation:
        "With an adjacency list and binary min-heap, up to V extract-min and E decrease-key/push operations run in O((V + E) log V). With a linear array scan, finding the min takes O(V) per vertex, giving O(V^2).",
    },
    {
      id: "exp-cn-link-state-5",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Which critical constraint on edge weights must hold for Dijkstra's algorithm to produce guaranteed shortest paths in Link-State routing?",
      options: [
        "Every edge weight must be equal to 1",
        "Every edge weight must be a prime number",
        "The graph must contain zero cycles",
        "All edge weights must be non-negative",
      ],
      correctOptionIndex: 3,
      answer: "All edge weights must be non-negative",
      explanation:
        "Dijkstra greedily locks in the closest unsettled vertex assuming any future detour can only add >= 0 cost. Negative edge weights invalidate that assumption (Bellman-Ford handles negative weights).",
    },
    {
      id: "exp-cn-link-state-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Why does Link-State routing consume more router memory and CPU than Distance Vector routing, yet converge faster?",
      options: [
        "It uses TCP port 443 to encrypt every packet header",
        "Every router stores the full topology graph (LSDB) and computes SPF locally, avoiding iterative hop-by-hop table rumors",
        "Link-State routers flood full routing tables every 1 second to neighbors",
        "Link-State routers store DNS zone files for every Internet domain",
      ],
      correctOptionIndex: 1,
      answer:
        "Every router stores the full topology graph (LSDB) and computes SPF locally, avoiding iterative hop-by-hop table rumors",
      explanation:
        "Flooding compact LSAs gives every router an identical map (LSDB) of the entire area immediately. Running Dijkstra on that complete map requires more RAM/CPU but avoids Count-to-Infinity delays.",
    },
  ],

  "cn-rip": [
    {
      id: "exp-cn-rip-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which set of features distinguishes RIPv2 from RIPv1?",
      options: [
        "RIPv2 uses TCP port 179 and Dijkstra's algorithm",
        "RIPv2 carries subnet masks (VLSM/CIDR), multicasts updates to 224.0.0.9, and supports authentication",
        "RIPv2 raises maximum hop count to 255 and runs directly over IP protocol 89",
        "RIPv2 removes the 30-second update timer completely",
      ],
      correctOptionIndex: 1,
      answer:
        "RIPv2 carries subnet masks (VLSM/CIDR), multicasts updates to 224.0.0.9, and supports authentication",
      explanation:
        "RIPv2 remains a Distance Vector protocol on UDP port 520 with max hop 15, but adds classless subnet masks, next-hop fields, plaintext/MD5 auth, and multicast 224.0.0.9 instead of RIPv1's broadcast 255.255.255.255.",
    },
    {
      id: "exp-cn-rip-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What are the standard RFC 2453 RIP timer values for periodic Update, Invalid (timeout), and Garbage-Collection/Flush (Cisco Hold-down = 180 s)?",
      options: [
        "Update = 10 s, Invalid = 40 s, Flush = 60 s",
        "Update = 60 s, Invalid = 180 s, Flush = 300 s",
        "Update = 15 s, Invalid = 90 s, Flush = 120 s",
        "Update = 30 s, Invalid = 180 s, Flush = 240 s",
      ],
      correctOptionIndex: 3,
      answer: "Update = 30 s, Invalid = 180 s, Flush = 240 s",
      explanation:
        "RIP broadcasts/multicasts updates every 30 s. If no update arrives for 180 s (6 missed updates), the route becomes invalid (metric 16). Cisco flushes it from the table at 240 s (180 s + 60 s).",
    },
    {
      id: "exp-cn-rip-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which transport protocol, UDP port, and multicast address does RIPng (RIP Next Generation for IPv6) use?",
      options: [
        "UDP port 521 and multicast ff02::9",
        "UDP port 520 and multicast 224.0.0.9",
        "TCP port 521 and multicast ff02::5",
        "IP protocol 89 and multicast ff02::6",
      ],
      correctOptionIndex: 0,
      answer: "UDP port 521 and multicast ff02::9",
      explanation:
        "RIPv2 (IPv4) uses UDP 520 with 224.0.0.9; RIPng (IPv6, RFC 2080) uses UDP port 521 with the link-local multicast address ff02::9.",
    },
    {
      id: "exp-cn-rip-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "An enterprise builds a linear chain of 18 RIPv2 routers (R1 through R18). Why can hosts behind R1 never reach a subnet attached to R18 using RIP?",
      options: [
        "RIPv2 packets exceed the 1,500-byte Ethernet MTU after 10 hops",
        "UDP port 520 drops packets whose IPv4 TTL drops below 200",
        "The destination is 17 hops away, exceeding RIP's maximum valid metric of 15 (16 means unreachable)",
        "RIPv2 forbids more than 16 routers inside a single Autonomous System",
      ],
      correctOptionIndex: 2,
      answer:
        "The destination is 17 hops away, exceeding RIP's maximum valid metric of 15 (16 means unreachable)",
      explanation:
        "RIP intentionally caps hop count at 15 (16 = infinity) to bound Count-to-Infinity loops. Any topology with diameter > 15 hops must use a scalable IGP such as OSPF or IS-IS.",
    },
  ],

  "cn-ospf": [
    {
      id: "exp-cn-ospf-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "An administrator sets OSPF auto-cost reference-bandwidth to 10,000 Mbps (10 Gbps) on every router. What are the OSPF interface costs of a 100 Mbps link, a 1 Gbps link, and a 10 Gbps link?",
      options: [
        "100 Mbps = 1, 1 Gbps = 1, 10 Gbps = 1",
        "100 Mbps = 10, 1 Gbps = 100, 10 Gbps = 1,000",
        "100 Mbps = 100, 1 Gbps = 10, 10 Gbps = 1",
        "100 Mbps = 1,000, 1 Gbps = 100, 10 Gbps = 10",
      ],
      correctOptionIndex: 2,
      answer: "100 Mbps = 100, 1 Gbps = 10, 10 Gbps = 1",
      explanation:
        "OSPF Cost = Reference Bandwidth / Interface Bandwidth. With RefBW = 10,000 Mbps: 10,000 / 100 = 100, 10,000 / 1,000 = 10, and 10,000 / 10,000 = 1.",
    },
    {
      id: "exp-cn-ospf-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In OSPF multi-area design, what role must Area 0 fulfill, and which router connects a regular non-zero area to Area 0?",
      options: [
        "Area 0 is the Backbone Area; an ABR (Area Border Router) connects non-zero areas to Area 0",
        "Area 0 is the external Internet; a DR (Designated Router) injects BGP routes into it",
        "Area 0 is an optional stub area; an ASBR connects all internal LANs",
        "Area 0 runs RIPv2 while non-zero areas run OSPF",
      ],
      correctOptionIndex: 0,
      answer:
        "Area 0 is the Backbone Area; an ABR (Area Border Router) connects non-zero areas to Area 0",
      explanation:
        "Every non-backbone area must connect to Area 0 (directly or via a virtual link) to prevent inter-area loops. An ABR has interfaces in both Area 0 and another area; an ASBR redistributes external routes from other routing domains.",
    },
    {
      id: "exp-cn-ospf-5",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "On a shared Ethernet LAN with n = 10 OSPF routers, how many full adjacencies exist with a DR/BDR elected versus a full mesh of all pairs?",
      options: [
        "DR/BDR: 10 adjacencies; Full mesh: 90 adjacencies",
        "DR/BDR: 18 adjacencies; Full mesh: 100 adjacencies",
        "DR/BDR: 45 adjacencies; Full mesh: 17 adjacencies",
        "DR/BDR: 17 adjacencies (2n - 3); Full mesh: 45 adjacencies (n(n - 1)/2)",
      ],
      correctOptionIndex: 3,
      answer: "DR/BDR: 17 adjacencies (2n - 3); Full mesh: 45 adjacencies (n(n - 1)/2)",
      explanation:
        "Without DR/BDR, n routers form n(n - 1)/2 = 45 full adjacencies. With DR and BDR, the other (n - 2) DROthers peer only with the DR and BDR (2(n - 2)) plus 1 adjacency between DR and BDR, totaling 2n - 3 = 17.",
    },
    {
      id: "exp-cn-ospf-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which two IPv4 multicast addresses are used by OSPF on broadcast multi-access networks, and who listens to each?",
      options: [
        "224.0.0.9 for all OSPF routers; 224.0.0.10 for DR/BDR only",
        "224.0.0.5 for AllSPFRouters; 224.0.0.6 for AllDRouters (DR and BDR)",
        "224.0.0.1 for AllSPFRouters; 224.0.0.2 for ABRs only",
        "224.0.0.6 for DROthers; 224.0.0.5 for ASBRs only",
      ],
      correctOptionIndex: 1,
      answer: "224.0.0.5 for AllSPFRouters; 224.0.0.6 for AllDRouters (DR and BDR)",
      explanation:
        "DROthers send LSA updates to 224.0.0.6 (DR/BDR only). The DR then floods consolidated updates out to all routers on 224.0.0.5 (AllSPFRouters). (224.0.0.9 is RIPv2; 224.0.0.10 is EIGRP.)",
    },
  ],

  "cn-bgp": [
    {
      id: "exp-cn-bgp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In the BGP best-path selection algorithm, which attribute is evaluated FIRST (after next-hop reachability) when comparing routes on a Cisco router?",
      options: [
        "Lowest MED (Multi-Exit Discriminator)",
        "Shortest AS_PATH length",
        "Oldest external BGP route",
        "Highest WEIGHT (locally significant), followed by highest LOCAL_PREF",
      ],
      correctOptionIndex: 3,
      answer: "Highest WEIGHT (locally significant), followed by highest LOCAL_PREF",
      explanation:
        "Cisco BGP path selection checks highest WEIGHT (local to the router) first, then highest LOCAL_PREF (shared across the AS), locally originated, shortest AS_PATH, lowest Origin type, lowest MED, eBGP over iBGP, and lowest IGP metric to next hop.",
    },
    {
      id: "exp-cn-bgp-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why does iBGP enforce the split-horizon rule forbidding a router from re-advertising routes learned from one iBGP peer to another iBGP peer?",
      options: [
        "To prevent routing loops inside an Autonomous System, because AS_PATH does not change across iBGP hops",
        "Because iBGP uses UDP port 179 and cannot flood reliably",
        "Because iBGP ignores prefix lengths longer than /16",
        "To force every internal router to run RIPv2 instead",
      ],
      correctOptionIndex: 0,
      answer:
        "To prevent routing loops inside an Autonomous System, because AS_PATH does not change across iBGP hops",
      explanation:
        "eBGP prevents loops by rejecting updates containing its own AS number in AS_PATH. Since iBGP stays within the same AS, AS_PATH cannot detect internal loops—requiring either a full iBGP mesh, Route Reflectors, or Confederations.",
    },
    {
      id: "exp-cn-bgp-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "How does eBGP differ from iBGP in default Administrative Distance (Cisco) and IP TTL?",
      options: [
        "eBGP: AD 200, TTL 255; iBGP: AD 20, TTL 1",
        "eBGP: AD 110, TTL 64; iBGP: AD 120, TTL 64",
        "eBGP: AD 20, TTL 1; iBGP: AD 200, TTL 255",
        "eBGP: AD 1, TTL 2; iBGP: AD 90, TTL 1",
      ],
      correctOptionIndex: 2,
      answer: "eBGP: AD 20, TTL 1; iBGP: AD 200, TTL 255",
      explanation:
        "eBGP peers are typically directly connected across AS borders, so default TTL = 1 (unless ebgp-multihop is set) and AD = 20. iBGP peers may sit multiple internal hops apart, so TTL = 255 and AD = 200.",
    },
    {
      id: "exp-cn-bgp-6",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "An enterprise dual-homed to ISP-A and ISP-B wants all outbound Internet traffic to prefer ISP-A while advertising its own prefix with 3 repeated copies of its AS number toward ISP-B to discourage inbound traffic via ISP-B. Which two BGP mechanisms are used?",
      options: [
        "OSPF cost tuning for outbound; Split Horizon for inbound",
        "Higher LOCAL_PREF on routes from ISP-A for outbound; AS_PATH prepending toward ISP-B for inbound",
        "Lower MED toward ISP-A for outbound; Higher WEIGHT toward ISP-B for inbound",
        "Shorter TTL toward ISP-A for outbound; Poison Reverse toward ISP-B for inbound",
      ],
      correctOptionIndex: 1,
      answer:
        "Higher LOCAL_PREF on routes from ISP-A for outbound; AS_PATH prepending toward ISP-B for inbound",
      explanation:
        "LOCAL_PREF controls outbound traffic across the entire AS (higher wins). Prepending the enterprise's own ASN multiple times lengthens AS_PATH seen by external ASes, steering inbound traffic away from ISP-B toward ISP-A.",
    },
  ],
};

export const CN_FORMULAS_PART2: Record<string, CoreCSFormulaItem[]> = {
  "cn-network-layer": [
    {
      id: "formula-cn-frag-max-payload",
      name: "IPv4 Fragmentation Max Payload",
      formula: "P_{\\max} = \\left\\lfloor \\frac{\\text{MTU} - H}{8} \\right\\rfloor \\times 8",
      variables:
        "$P_{\\max}$: maximum payload bytes per non-final IPv4 fragment; $\\text{MTU}$: outgoing link Maximum Transmission Unit (bytes); $H$: IPv4 header length in bytes ($20$ bytes when no options are present).",
      conditions:
        "Applies to IPv4 packets with $\\text{DF} = 0$ and total length $L > \\text{MTU}$. Every non-final fragment's payload must be a multiple of $8$ bytes.",
      derivation:
        "IPv4 stores the Fragment Offset in $13$ bits scaled in $8$-byte blocks. Rounding $(\\text{MTU} - H) / 8$ down via the floor function gives the largest whole number of $8$-byte units that fits inside the link MTU.",
      example:
        "For $\\text{MTU} = 576$ bytes and $H = 20$ bytes: $P_{\\max} = \\lfloor (576 - 20) / 8 \\rfloor \\times 8 = \\lfloor 69.5 \\rfloor \\times 8 = 69 \\times 8 = 552$ bytes.",
      examApplication:
        "Very frequent GATE/SEBI numerical trap: using $556$ bytes directly instead of rounding down to $552$ (a multiple of $8$) makes every subsequent fragment offset wrong.",
    },
    {
      id: "formula-cn-frag-count",
      name: "IPv4 Fragment Count",
      formula: "N_{\\text{frag}} = \\left\\lceil \\frac{L - 20}{P_{\\max}} \\right\\rceil",
      variables:
        "$N_{\\text{frag}}$: total number of IPv4 fragments produced; $L$: original IPv4 datagram total length (bytes, including $20$-byte base header); $P_{\\max}$: maximum payload per fragment (multiple of $8$).",
      conditions:
        "Assumes standard $20$-byte IPv4 header (replace $20$ with $H$ if options exist) and $\\text{DF} = 0$. The last fragment carries the remainder payload and sets $\\text{MF} = 0$; all earlier fragments set $\\text{MF} = 1$.",
      derivation:
        "Total original payload is $L - 20$ bytes. Dividing by the maximum payload $P_{\\max}$ and rounding up ensures any leftover bytes form one final smaller fragment.",
      example:
        "For $L = 3000$ bytes over $\\text{MTU} = 576$ bytes ($P_{\\max} = 552$): $N_{\\text{frag}} = \\lceil 2980 / 552 \\rceil = \\lceil 5.398 \\rceil = 6$ fragments (last fragment has $2980 - 5 \\times 552 = 220$ payload bytes, total $240$ bytes).",
      examApplication:
        "Classic GATE question: also note total transmitted bytes across all links increase by $(N_{\\text{frag}} - 1) \\times 20$ bytes of extra duplicated IPv4 headers.",
    },
    {
      id: "formula-cn-frag-offset",
      name: "IPv4 Fragment Offset",
      formula: "\\text{Offset}_k = \\frac{\\text{byteStart}_k}{8} = \\frac{(k - 1) \\cdot P_{\\max}}{8}",
      variables:
        "$\\text{Offset}_k$: 13-bit Fragment Offset field value for the $k$-th fragment ($1$-indexed); $\\text{byteStart}_k$: zero-based starting byte index of that fragment's payload within the original datagram payload.",
      conditions:
        "Applies during initial fragmentation (and re-fragmentation using $\\text{byteStart}_k$ relative to the original datagram). Must be an exact integer because $\\text{byteStart}_k$ is always divisible by $8$.",
      derivation:
        "A $13$-bit field cannot directly encode byte positions up to $65,535$ ($16$ bits). Scaling positions by $2^3 = 8$ maps $0\\ldots 65,528$ bytes into $0\\ldots 8,191$.",
      example:
        "With $P_{\\max} = 552$ bytes, the 4th fragment starts at payload byte $3 \\times 552 = 1656$, giving $\\text{Offset}_4 = 1656 / 8 = 207$.",
      examApplication:
        "Exam MCQs often give fragment sizes and ask for `(Offset, MF)` pairs or ask you to reconstruct original payload byte range `[Offset*8, Offset*8 + payload - 1]`.",
    },
  ],

  "cn-ip-addressing": [
    {
      id: "formula-cn-classful-hosts",
      name: "Classful Usable Host Count",
      formula: "H_{\\text{usable}} = 2^{32 - \\text{netBits}} - 2",
      variables:
        "$H_{\\text{usable}}$: usable host IPv4 addresses per network; $\\text{netBits}$: fixed network prefix length ($8$ for Class A, $16$ for Class B, $24$ for Class C).",
      conditions:
        "Applies to classful unicast Classes A, B, and C. Classes D (multicast) and E (reserved) do not define network/host splits.",
      derivation:
        "Out of $32$ IPv4 bits, $(32 - \\text{netBits})$ bits identify hosts within one network, giving $2^{32 - \\text{netBits}}$ total addresses. Subtracting $2$ removes the all-zeros network address and all-ones directed broadcast address.",
      example:
        "Class A ($\\text{netBits} = 8$): $2^{24} - 2 = 16,777,214$ hosts. Class B ($16$): $2^{16} - 2 = 65,534$ hosts. Class C ($24$): $2^8 - 2 = 254$ hosts.",
      examApplication:
        "Tested alongside classful network counts: Class A $= 2^7 - 2 = 126$ usable nets (`0` and `127` reserved), Class B $= 2^{14} = 16,384$, Class C $= 2^{21} = 2,097,152$.",
    },
  ],

  "cn-ipv4": [
    {
      id: "formula-cn-ipv4-ihl",
      name: "IPv4 Header Length from IHL",
      formula: "H_{\\text{IPv4}} = \\text{IHL} \\times 4 \\text{ bytes}",
      variables:
        "$H_{\\text{IPv4}}$: total IPv4 header length in bytes; $\\text{IHL}$: 4-bit Internet Header Length field value ($5 \\le \\text{IHL} \\le 15$).",
      conditions:
        "Valid IPv4 headers require $\\text{IHL} \\ge 5$ (minimum $20$ bytes). Values $0\\text{–}4$ are malformed and dropped; Options occupy $(\\text{IHL} - 5) \\times 4$ bytes (up to $40$ bytes).",
      derivation:
        "The IPv4 header is aligned to $32$-bit ($4$-byte) words. Multiplying the $4$-bit word count $\\text{IHL}$ by $4$ yields the byte offset where the payload begins.",
      example:
        "If the first header byte is `0x47`, Version $= 4$ and $\\text{IHL} = 7$, so $H_{\\text{IPv4}} = 7 \\times 4 = 28$ bytes ($20$-byte base header + $8$ bytes of options).",
      examApplication:
        "Direct GATE/SEBI question: decode the first hex byte (e.g., `0x45` = 20B, `0x4F` = 60B) and subtract $H_{\\text{IPv4}}$ from Total Length to find exact payload bytes.",
    },
    {
      id: "formula-cn-ipv4-addr-space",
      name: "IPv4 Total Address Space",
      formula: "|A_{\\text{IPv4}}| = 2^{32} = 4,294,967,296",
      variables:
        "$|A_{\\text{IPv4}}|$: total number of theoretically representable 32-bit IPv4 addresses.",
      conditions:
        "Includes special-use, private (RFC 1918), loopback, link-local, multicast, and reserved ranges; publicly routable unicast addresses are strictly fewer.",
      derivation:
        "Each IPv4 address is a binary string of $32$ bits, yielding $2^{32} = 4 \\times 2^{30} \\approx 4.29 \\times 10^9$ unique bit patterns.",
      example:
        "Subtracting `10.0.0.0/8` ($2^{24}$), `172.16.0.0/12` ($2^{20}$), and `192.168.0.0/16` ($2^{16}$) removes $17,891,328$ RFC 1918 private addresses from public allocation.",
      examApplication:
        "Used as the baseline comparison against IPv6 ($2^{128}$) and to explain why CIDR, VLSM, and NAT became essential.",
    },
  ],

  "cn-ipv6": [
    {
      id: "formula-cn-ipv6-addr-space",
      name: "IPv6 Total Address Space",
      formula: "|A_{\\text{IPv6}}| = 2^{128} \\approx 3.4 \\times 10^{38}",
      variables:
        "$|A_{\\text{IPv6}}|$: total unique 128-bit IPv6 addresses (written as eight 16-bit hexadecimal hextets).",
      conditions:
        "IPv6 expands address length by $4\\times$ in bits ($128$ vs $32$), which multiplies address space by $2^{128 - 32} = 2^{96} \\approx 7.9 \\times 10^{28}$ times.",
      derivation:
        "Each bit doubles the address count, so $128$ bits yield $2^{128} = (2^{32})^4 \\approx 3.4028 \\times 10^{38}$ addresses.",
      example:
        "A single standard IPv6 LAN subnet (`/64`) contains $2^{64} \\approx 1.84 \\times 10^{19}$ addresses—over $4$ billion times the entire IPv4 Internet.",
      examApplication:
        "Watch the classic MCQ trap: IPv6 address space is NOT $4\\times$ IPv4; it is $2^{96}\\times$ larger than IPv4 ($4\\times$ longer in bits).",
    },
    {
      id: "formula-cn-ipv6-overhead",
      name: "IPv6 Header Overhead Ratio",
      formula: "\\eta_{\\text{IPv6}} = \\frac{40}{40 + P} \\quad \\text{vs.} \\quad \\eta_{\\text{IPv4}} = \\frac{20}{20 + P}",
      variables:
        "$\\eta$: Layer 3 header overhead fraction (excluding Extension Headers/Options and L2/L4 headers); $P$: payload size in bytes after the base IP header ($40$ bytes fixed in IPv6, $20$ bytes base in IPv4).",
      conditions:
        "Assumes zero IPv6 Extension Headers and zero IPv4 Options. Extension Headers add multiples of $8$ bytes to the IPv6 numerator.",
      derivation:
        "Header overhead equals header bytes divided by total IP packet bytes (header + payload). IPv6 doubles the fixed base header ($40$ vs $20$ bytes) to store $128$-bit addresses.",
      example:
        "For $P = 100$ bytes: $\\eta_{\\text{IPv6}} = 40/140 \\approx 28.57\\%$ vs $\\eta_{\\text{IPv4}} = 20/120 \\approx 16.67\\%$. For $P = 1460$ bytes: $\\eta_{\\text{IPv6}} = 40/1500 \\approx 2.67\\%$ vs $\\eta_{\\text{IPv4}} = 20/1480 \\approx 1.35\\%$.",
      examApplication:
        "Tests why small-payload protocols (VoIP, IoT sensors) suffer higher IPv6 header overhead unless header compression (e.g., 6LoWPAN) is applied.",
    },
  ],

  "cn-subnetting": [
    {
      id: "formula-cn-subnet-count",
      name: "Number of Subnets",
      formula: "N_{\\text{subnets}} = 2^s",
      variables:
        "$N_{\\text{subnets}}$: total equal-sized subnets created; $s = p_{\\text{new}} - p_{\\text{base}}$: number of bits borrowed from the host portion.",
      conditions:
        "Applies to modern CIDR/classless subnetting (all-zeros and all-ones subnets allowed under RFC 1878). Legacy exams explicitly forbidding subnet-zero subtract $2$ ($2^s - 2$).",
      derivation:
        "Each borrowed bit doubles the number of distinct subnet identifiers, so $s$ bits produce $2^s$ equal subnets.",
      example:
        "Borrowing $s = 3$ bits from a `/24` to create `/27` subnets yields $2^3 = 8$ subnets.",
      examApplication:
        "To satisfy at least $K$ required subnets, pick the smallest $s$ such that $2^s \\ge K$, i.e., $s = \\lceil \\log_2 K \\rceil$.",
    },
    {
      id: "formula-cn-subnet-hosts",
      name: "Usable Hosts per Subnet",
      formula: "H_{\\text{usable}} = 2^h - 2",
      variables:
        "$H_{\\text{usable}}$: assignable host IPv4 addresses per subnet; $h = 32 - p$: number of remaining host bits for prefix `/p`.",
      conditions:
        "Valid for $p \\le 30$ ($h \\ge 2$). Special exceptions: `/31` point-to-point links have $2$ usable addresses (RFC 3021), and `/32` host routes represent $1$ address.",
      derivation:
        "There are $2^h$ total addresses in the subnet block; reserving the first (network ID) and last (directed broadcast) leaves $2^h - 2$ usable host IPs.",
      example:
        "A `/26` subnet has $h = 32 - 26 = 6$ host bits, giving $2^6 - 2 = 62$ usable hosts.",
      examApplication:
        "Always check whether a question asks for *total IP addresses* ($2^h$) or *usable hosts* ($2^h - 2$).",
    },
    {
      id: "formula-cn-subnet-block-size",
      name: "Subnet Block Size (Magic Number)",
      formula: "B = 256 - \\text{maskOctet}",
      variables:
        "$B$: stride/increment between consecutive subnet IDs in the *interesting octet* (the first octet whose mask value is neither $255$ nor $0$); $\\text{maskOctet}$: decimal value of that mask octet.",
      conditions:
        "Works for every IPv4 mask from `/1` to `/32`. Subnet IDs in that octet are always exact integer multiples of $B$ ($0, B, 2B, \\dots$).",
      derivation:
        "If the mask octet has $k$ host bits remaining as $0$s, $\\text{maskOctet} = 256 - 2^k$, so $256 - \\text{maskOctet} = 2^k = B$.",
      example:
        "For `/22` (`255.255.252.0`), the interesting octet is the 3rd with mask `252`, so $B = 256 - 252 = 4$ (subnets start at `.0`, `.4`, `.8`, ..., `.40`, `.44`).",
      examApplication:
        "Fastest exam shortcut to locate the network ID and broadcast address of any arbitrary IP/prefix in under 10 seconds without binary conversion.",
    },
  ],

  "cn-cidr": [
    {
      id: "formula-cn-cidr-prefix-size",
      name: "CIDR Prefix Block Size",
      formula: "S = 2^{32 - p}",
      variables:
        "$S$: total number of IPv4 addresses contained in a `/p` CIDR block; $p$: network prefix length ($0 \\le p \\le 32$).",
      conditions:
        "For IPv6 prefix `/p`, the block size is $2^{128 - p}$. A `/0` matches all $2^{32}$ IPv4 addresses (default route `0.0.0.0/0`).",
      derivation:
        "Fixing the first $p$ bits leaves $(32 - p)$ variable bits spanning $2^{32 - p}$ contiguous addresses.",
      example:
        "A `/22` block contains $2^{32 - 22} = 2^{10} = 1,024$ total addresses (equivalent to four `/24` blocks). A `/19` contains $2^{13} = 8,192$ addresses.",
      examApplication:
        "Used in ISP allocation questions, e.g., counting how many `/26` subnets fit inside a `/21` block: $2^{26 - 21} = 2^5 = 32$.",
    },
    {
      id: "formula-cn-cidr-supernet",
      name: "CIDR Supernetting Prefix",
      formula: "p_{\\text{super}} = p - \\log_2 k",
      variables:
        "$p_{\\text{super}}$: aggregated supernet prefix length; $p$: common prefix length of each constituent block; $k$: number of contiguous `/p` blocks being merged.",
      conditions:
        "All three conditions MUST hold: (1) $k$ is a power of $2$, (2) all $k$ blocks are contiguous, and (3) the starting block address is evenly divisible by $k \\times 2^{32 - p}$ (trailing $\\log_2 k$ bits of the block index are $0$).",
      derivation:
        "Grouping $k = 2^m$ aligned `/p` blocks frees $m = \\log_2 k$ network bits into the host portion, shortening the prefix from $p$ to $p - m$.",
      example:
        "Merging $k = 4$ aligned `/24` blocks `203.0.112.0/24`–`203.0.115.0/24` ($112 \\bmod 4 = 0$): $p_{\\text{super}} = 24 - \\log_2 4 = 22$, giving `203.0.112.0/22`.",
      examApplication:
        "GATE favorite trap: test whether students remember the alignment rule—`203.0.114.0` to `203.0.117.0` cannot form one `/22` despite being 4 contiguous `/24` blocks.",
    },
  ],

  "cn-vlsm": [
    {
      id: "formula-cn-vlsm-host-bits",
      name: "Minimum Host Bits for H Usable Hosts",
      formula: "h = \\left\\lceil \\log_2(H + 2) \\right\\rceil",
      variables:
        "$h$: minimum number of host bits required; $H$: required usable host addresses in the subnet.",
      conditions:
        "Applies to standard IPv4 subnets reserving network and broadcast addresses ($H \\ge 1$). For point-to-point RFC 3021 links ($H = 2$), `/31` ($h = 1$) may be used instead.",
      derivation:
        "We require $2^h - 2 \\ge H \\iff 2^h \\ge H + 2$. Taking base-2 logarithms and rounding up guarantees the smallest integer $h$ satisfying the inequality.",
      example:
        "For $H = 62$: $h = \\lceil \\log_2(64) \\rceil = 6$. For $H = 63$: $h = \\lceil \\log_2(65) \\rceil = 7$ (a `/26` falls 1 host short!).",
      examApplication:
        "Boundary values like $H = 30, 31, 62, 63, 126, 127, 254, 255$ are classic exam traps where forgetting $+2$ causes an off-by-one prefix error.",
    },
    {
      id: "formula-cn-vlsm-prefix",
      name: "Optimal VLSM Prefix Length",
      formula: "p_{\\text{opt}} = 32 - h = 32 - \\left\\lceil \\log_2(H + 2) \\right\\rceil",
      variables:
        "$p_{\\text{opt}}$: tightest CIDR prefix length for the subnet; $h$: minimum host bits; $H$: required usable hosts.",
      conditions:
        "Allocations MUST be assigned in descending order of $H$ (largest subnet first) to guarantee every block lands on its natural power-of-2 boundary without overlap or fragmentation.",
      derivation:
        "IPv4 prefixes and host bits partition the $32$-bit address ($p + h = 32$), so minimizing $h$ maximizes prefix length $p_{\\text{opt}}$ and minimizes wasted addresses.",
      example:
        "For $H = 2,000$ hosts: $h = \\lceil \\log_2(2002) \\rceil = 11$, so $p_{\\text{opt}} = 32 - 11 = /21$ ($2,046$ usable hosts, $46$ spare).",
      examApplication:
        "Used in multi-department VLSM design problems asking for the exact subnet ranges and total remaining unallocated IP addresses.",
    },
  ],

  "cn-distance-vector": [
    {
      id: "formula-cn-bellman-ford",
      name: "Bellman-Ford Relaxation Equation",
      formula: "D_x(y) = \\min_{v \\in N(x)} \\left[ c(x, v) + D_v(y) \\right]",
      variables:
        "$D_x(y)$: router $x$'s estimated least-path cost to destination $y$; $N(x)$: set of directly attached neighbors of $x$; $c(x, v)$: direct link cost from $x$ to neighbor $v$; $D_v(y)$: neighbor $v$'s advertised distance to $y$.",
      conditions:
        "Requires no negative-cost cycles for convergence. Each router knows only direct link costs and vectors advertised by immediate neighbors.",
      derivation:
        "By optimal substructure, any shortest path from $x$ to $y$ starts with one edge $(x, v)$ to some neighbor $v$, followed by the shortest path from $v$ to $y$. Taking the minimum over all $v \\in N(x)$ yields the least cost.",
      example:
        "Given $c(X,A)=2, c(X,B)=5, c(X,C)=1$ and $D_A(Z)=6, D_B(Z)=2, D_C(Z)=8$: $D_X(Z) = \\min(2+6, 5+2, 1+8) = \\min(8, 7, 9) = 7$ via next hop $B$.",
      examApplication:
        "Direct GATE/SEBI numerical question where you update a router's distance table after receiving neighbor distance vectors or after a link cost changes.",
    },
  ],

  "cn-link-state": [
    {
      id: "formula-cn-dijkstra-complexity",
      name: "Dijkstra SPF Time Complexity",
      formula: "T_{\\text{heap}} = O((V + E) \\log V), \\qquad T_{\\text{array}} = O(V^2)",
      variables:
        "$V$: number of vertices (routers) in the LSDB topology graph; $E$: number of edges (links).",
      conditions:
        "Valid strictly for graphs with non-negative edge weights ($w(u, v) \\ge 0$). Note: using a Fibonacci heap reduces asymptotic time to $O(E + V \\log V)$.",
      derivation:
        "Each vertex is extracted from the priority queue once ($V \\log V$) and each edge triggers at most one relaxation/key-decrease ($E \\log V$). A linear array scans $V$ entries $V$ times ($O(V^2)$), which is faster only for very dense graphs ($E \\approx V^2$).",
      example:
        "For a sparse network with $V = 1,000$ routers and $E = 3,000$ links, binary heap runs roughly $4,000 \\times 10 = 40,000$ operations vs. $10^6$ for an array scan.",
      examApplication:
        "Frequently asked in both CN (OSPF SPF scaling) and Algorithms sections; distinguish sparse (binary heap) vs. dense (array) efficiency.",
    },
  ],

  "cn-rip": [
    {
      id: "formula-cn-rip-max-hop",
      name: "RIP Maximum Hop Metric",
      formula: "1 \\le \\text{metric} \\le 15, \\qquad \\text{metric} = 16 \\equiv \\infty",
      variables:
        "$\\text{metric}$: hop count stored in a RIP route entry (number of routers to traverse to reach the destination network).",
      conditions:
        "Applies to RIPv1, RIPv2 (RFC 2453), and RIPng (RFC 2080). Any advertised route reaching $16$ is marked unreachable and poisoned.",
      derivation:
        "RIP intentionally chose a tiny infinity threshold ($16$) so Count-to-Infinity loops terminate instead of counting upward indefinitely.",
      example:
        "In a linear chain of $18$ routers, R1 to R18 is $17$ hops away; since $17 > 15$, R18's LAN is unreachable under RIP.",
      examApplication:
        "Direct factual question in SEBI IT/GATE/UGC-NET alongside UDP port `520` (RIPv1/v2) and `521` (RIPng).",
    },
    {
      id: "formula-cn-rip-convergence",
      name: "RIP Worst-Case Count-to-Infinity Bound",
      formula: "T_{\\text{conv,max}} \\approx (16 - d) \\times T_{\\text{update}} \\le 16 \\times 30\\,\\text{s} = 480\\,\\text{s}",
      variables:
        "$T_{\\text{conv,max}}$: worst-case periodic-update convergence time (seconds) without triggered updates; $d$: initial hop metric before link failure; $T_{\\text{update}} = 30\\,\\text{s}$: periodic update interval.",
      conditions:
        "Illustrates unmitigated periodic Count-to-Infinity. Actual RFC 2453 recovery uses Triggered Updates, Invalid timer ($180\\,\\text{s}$), Hold-down ($180\\,\\text{s}$ Cisco), and Flush timer ($240\\,\\text{s}$).",
      derivation:
        "If each $30$-second periodic update increments the stale metric by $1$ across a loop until reaching infinity ($16$), up to $16$ intervals ($480\\,\\text{s} = 8$ min) elapse.",
      example:
        "If a failed link originally had metric $d = 2$ and counts up by $1$ every $30\\,\\text{s}$ update cycle, reaching metric $16$ takes roughly $(16 - 2) \\times 30 = 420\\,\\text{s}$ ($7$ minutes).",
      examApplication:
        "Explains quantitatively why RIP is unacceptable for modern mission-critical enterprise WANs compared to sub-second OSPF/IS-IS convergence.",
    },
  ],

  "cn-ospf": [
    {
      id: "formula-cn-ospf-cost",
      name: "OSPF Interface Cost",
      formula: "\\text{Cost} = \\max\\!\\left(1,\\; \\left\\lfloor \\frac{\\text{RefBW}}{\\text{InterfaceBW}} \\right\\rfloor\\right)",
      variables:
        "$\\text{RefBW}$: OSPF auto-cost reference bandwidth (default $100\\text{ Mbps} = 10^8\\text{ bps}$); $\\text{InterfaceBW}$: link bandwidth in the same units.",
      conditions:
        "Cost is a positive integer ($1$ to $65,535$ per interface); values below $1$ round to $1$. Path cost equals the sum of outgoing interface costs along the route toward the destination. RefBW must be set consistently on all OSPF routers.",
      derivation:
        "Inverse-bandwidth scaling assigns lower costs to faster links so Dijkstra's SPF prefers higher-throughput paths rather than fewest hops.",
      example:
        "With default $\\text{RefBW} = 100\\text{ Mbps}$: $10\\text{ Mbps} \\to 10$, $100\\text{ Mbps} \\to 1$, $1\\text{ Gbps} \\to 1$, $10\\text{ Gbps} \\to 1$ (tie!). Raising $\\text{RefBW}$ to $10,000\\text{ Mbps}$ yields $100\\text{ Mbps} \\to 100$, $1\\text{ Gbps} \\to 10$, $10\\text{ Gbps} \\to 1$.",
      examApplication:
        "High-frequency exam question asking why default OSPF cannot distinguish Gigabit from 10-Gigabit links and how `auto-cost reference-bandwidth` fixes it.",
    },
  ],
};
