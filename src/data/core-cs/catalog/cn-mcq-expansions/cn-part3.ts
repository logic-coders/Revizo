import type { CoreCSFormulaItem, CoreCSRevisionQuestion } from "@/types/core-cs";

export const CN_MCQ_PART3: Record<string, CoreCSRevisionQuestion[]> = {
  "cn-tcp": [
    {
      id: "exp-cn-tcp-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the minimum and maximum size of a TCP header, and what field determines its actual length?",
      options: [
        "20 bytes to 60 bytes, controlled by the 4-bit Data Offset (HLEN) field in 4-byte words",
        "8 bytes to 64 bytes, controlled by the 4-bit IHL field in 8-byte words",
        "20 bytes to 40 bytes, controlled by the 16-bit Window Size field",
        "24 bytes to 64 bytes, controlled by the 6-bit Flags field in 4-byte words",
      ],
      correctOptionIndex: 0,
      answer:
        "20 bytes to 60 bytes, controlled by the 4-bit Data Offset (HLEN) field in 4-byte words",
      explanation:
        "The mandatory TCP header is 20 bytes (Data Offset = 5). With up to 40 bytes of TCP options, the 4-bit Data Offset field reaches its max value of 15, giving 15 × 4 = 60 bytes.",
    },
    {
      id: "exp-cn-tcp-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "A TCP sender transmits continuously at 1 Gbps (125 × 10^6 bytes/s) without timestamps (PAWS). Roughly how long does it take for the 32-bit sequence number space to wrap around?",
      options: [
        "About 3.4 seconds",
        "About 34.4 seconds",
        "About 5.7 minutes",
        "About 17.2 minutes",
      ],
      correctOptionIndex: 1,
      answer: "About 34.4 seconds",
      explanation:
        "With 2^32 = 4,294,967,296 bytes in the sequence space, wraparound time is 2^32 / (125 × 10^6) ≈ 34.36 seconds. At 10 Gbps it drops to ~3.4 seconds, which is why RFC 7323 Timestamps (PAWS) are used.",
    },
    {
      id: "exp-cn-tcp-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why is TCP described as a byte-stream protocol rather than a message-boundary protocol?",
      options: [
        "It encrypts every application message into a fixed 1,024-byte block before sending.",
        "It refuses to deliver bytes until the sender calls `close()`.",
        "The receiver may read data from `recv()` in chunks whose sizes differ from the sender's `send()` calls.",
        "It numbers individual packets starting at 0 rather than individual bytes.",
      ],
      correctOptionIndex: 2,
      answer:
        "The receiver may read data from `recv()` in chunks whose sizes differ from the sender's `send()` calls.",
      explanation:
        "TCP treats application writes as an unstructured stream of bytes and may coalesce or split them into segments based on MSS and Nagle's algorithm. Applications must add their own framing (e.g., length prefix or delimiter).",
    },
    {
      id: "exp-cn-tcp-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which TCP header option allows an effective receive window larger than 65,535 bytes on high-bandwidth, high-latency links?",
      options: [
        "Maximum Segment Size (MSS) option",
        "Selective Acknowledgment (SACK) permitted option",
        "Timestamps (TSval/TSecr) option",
        "Window Scale (WSopt) option negotiated during the SYN handshake",
      ],
      correctOptionIndex: 3,
      answer:
        "Window Scale (WSopt) option negotiated during the SYN handshake",
      explanation:
        "Because the TCP Window field is only 16 bits (max 65,535 bytes), RFC 7323 Window Scale defines a left-shift factor (0 to 14) sent only in SYN/SYN-ACK segments, scaling the window up to ~1 GiB.",
    },
  ],

  "cn-udp": [
    {
      id: "exp-cn-udp-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "What is the maximum theoretical payload inside a single UDP datagram carried over standard IPv4 (20-byte IP header, no IP options)?",
      options: [
        "65,527 bytes",
        "65,507 bytes",
        "65,535 bytes",
        "1,472 bytes",
      ],
      correctOptionIndex: 1,
      answer: "65,507 bytes",
      explanation:
        "The IPv4 Total Length field is 16 bits (max 65,535 bytes). Subtracting the 20-byte IPv4 header and 8-byte UDP header leaves 65,535 − 20 − 8 = 65,507 bytes of UDP payload (1,472 bytes is the max inside a 1,500-byte Ethernet MTU).",
    },
    {
      id: "exp-cn-udp-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which statement correctly compares the UDP Checksum field in IPv4 versus IPv6?",
      options: [
        "It is optional in both IPv4 and IPv6.",
        "It is mandatory in IPv4 and optional in IPv6.",
        "It is optional in IPv4 (all zeros disables it) and mandatory in IPv6 (with narrow tunnel exceptions).",
        "It uses CRC-32 in IPv6 and SHA-1 in IPv4.",
      ],
      correctOptionIndex: 2,
      answer:
        "It is optional in IPv4 (all zeros disables it) and mandatory in IPv6 (with narrow tunnel exceptions).",
      explanation:
        "IPv4 has its own header checksum, so UDP checksum is optional (0x0000 means omitted; a computed zero is transmitted as 0xFFFF). IPv6 lacks an IP header checksum, so RFC 8200 makes the UDP checksum mandatory.",
    },
    {
      id: "exp-cn-udp-5",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A telemetry sensor sends 32-byte application payloads inside UDP datagrams. What is the UDP header overhead percentage (excluding IP and L2 headers)?",
      options: ["12.5%", "16.7%", "25.0%", "20.0%"],
      correctOptionIndex: 3,
      answer: "20.0%",
      explanation:
        "UDP header size is fixed at 8 bytes. Total UDP datagram length is 8 + 32 = 40 bytes, so header overhead is 8 / 40 = 20.0%.",
    },
    {
      id: "exp-cn-udp-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which transport feature is natively provided by UDP itself?",
      options: [
        "Port-based multiplexing/demultiplexing and message boundary preservation",
        "Guaranteed in-order delivery via sequence numbers",
        "Receiver-driven sliding window flow control",
        "Automatic retransmission on packet loss",
      ],
      correctOptionIndex: 0,
      answer:
        "Port-based multiplexing/demultiplexing and message boundary preservation",
      explanation:
        "UDP preserves exact datagram boundaries (one `sendto` maps to one `recvfrom`) and provides port multiplexing plus an end-to-end checksum. Ordering, reliability, and flow control must be built at the application layer (e.g., QUIC).",
    },
  ],

  "cn-tcp-handshake": [
    {
      id: "exp-cn-tcp-handshake-3",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "During a SYN flood attack, thousands of spoofed SYN packets arrive and the server never receives the final ACK. Which kernel resource gets exhausted, and which defense avoids storing per-connection state before Step 3?",
      options: [
        "The established receive buffer; fixed by disabling Nagle's algorithm",
        "The ephemeral port range; fixed by lowering MSS",
        "The half-open SYN backlog queue; fixed by SYN cookies",
        "The ARP neighbor cache; fixed by enabling Reverse Path Forwarding only",
      ],
      correctOptionIndex: 2,
      answer: "The half-open SYN backlog queue; fixed by SYN cookies",
      explanation:
        "Spoofed SYNs keep entries stuck in `SYN_RECEIVED` until the backlog fills. SYN cookies encode connection parameters cryptographically inside the server's initial sequence number (ISN), allocating socket state only after the valid final ACK returns.",
    },
    {
      id: "exp-cn-tcp-handshake-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "Why does TCP choose a random Initial Sequence Number (ISN) rather than always starting at `0`?",
      options: [
        "To let the receiver distinguish segments from old connections and resist blind TCP spoofing/hijacking",
        "To ensure `Seq` always fits inside a 16-bit header field",
        "To synchronize NTP wall-clock time between client and server",
        "To bypass the need for a 3-way handshake on subsequent connections",
      ],
      correctOptionIndex: 0,
      answer:
        "To let the receiver distinguish segments from old connections and resist blind TCP spoofing/hijacking",
      explanation:
        "Randomized ISNs (RFC 6528) prevent delayed duplicate segments from a previous incarnated connection on the same 4-tuple from corrupting a new session and thwart off-path sequence-number guessing attacks.",
    },
    {
      id: "exp-cn-tcp-handshake-5",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "A client connects to a server with `RTT = 60 ms`. Assuming negligible transmission and processing delays, how long after sending `SYN` does the client receive the first HTTP response bytes (plain HTTP, no TLS)?",
      options: ["60 ms", "90 ms", "180 ms", "120 ms"],
      correctOptionIndex: 3,
      answer: "120 ms",
      explanation:
        "At t = 0 client sends SYN; at t = 30 ms server sends SYN-ACK; at t = 60 ms client sends ACK (piggybacked with HTTP GET); server replies at t = 90 ms; client receives the HTTP response at t = 120 ms = 2 × RTT.",
    },
    {
      id: "exp-cn-tcp-handshake-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Why is a 2-way handshake insufficient for establishing a reliable full-duplex TCP connection?",
      options: [
        "A 2-way handshake cannot carry source or destination port numbers.",
        "A delayed duplicate `SYN` from an earlier connection can leave the server half-open (`ESTABLISHED`) and accepting stale data without the client's consent.",
        "A 2-way handshake forces both hosts to use identical MSS values.",
        "IP routers automatically drop `SYN-ACK` packets unless preceded by three packets.",
      ],
      correctOptionIndex: 1,
      answer:
        "A delayed duplicate `SYN` from an earlier connection can leave the server half-open (`ESTABLISHED`) and accepting stale data without the client's consent.",
      explanation:
        "Without the client's confirming 3rd segment (`ACK` of the server's fresh ISN), the server cannot tell whether an incoming `SYN` is live or a delayed network duplicate, causing wasted state and possible stale-data replay.",
    },
  ],

  "cn-tcp-termination": [
    {
      id: "exp-cn-tcp-termination-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which host enters the `TIME_WAIT` state during a normal TCP 4-way teardown?",
      options: [
        "The passive closer (the host that received the first `FIN`)",
        "The active closer (the host that sent the first `FIN`)",
        "Both hosts always enter `TIME_WAIT` simultaneously",
        "Neither host enters `TIME_WAIT` if `ACK` piggybacks `FIN`",
      ],
      correctOptionIndex: 1,
      answer: "The active closer (the host that sent the first `FIN`)",
      explanation:
        "The active closer initiates teardown, sends the final `ACK` after receiving the peer's `FIN`, and enters `TIME_WAIT` for `2 × MSL`. (In a rare simultaneous close, both sides send `FIN` first and both enter `TIME_WAIT`.)",
    },
    {
      id: "exp-cn-tcp-termination-4",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "If an operating system defines Maximum Segment Lifetime (`MSL`) as 30 seconds, how long does a socket remain in `TIME_WAIT`?",
      options: ["15 seconds", "30 seconds", "90 seconds", "60 seconds"],
      correctOptionIndex: 3,
      answer: "60 seconds",
      explanation:
        "`TIME_WAIT` duration is `2 × MSL`. With `MSL = 30 s`, the socket stays in `TIME_WAIT` for `2 × 30 = 60 seconds` to drain delayed duplicates and allow retransmission of a lost final `ACK`.",
    },
    {
      id: "exp-cn-tcp-termination-5",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "After a server restarts and immediately calls `bind()` on port `8080`, it fails with `EADDRINUSE` because old sockets from its prior run are still in `TIME_WAIT`. Which socket option safely resolves this?",
      options: [
        "`SO_REUSEADDR`",
        "`TCP_NODELAY`",
        "`SO_KEEPALIVE`",
        "`MSG_DONTWAIT`",
      ],
      correctOptionIndex: 0,
      answer: "`SO_REUSEADDR`",
      explanation:
        "`SO_REUSEADDR` allows binding a listening socket to a local address/port whose previous connection is still in `TIME_WAIT` (while TCP sequence checks still guard against stray duplicate segments).",
    },
    {
      id: "exp-cn-tcp-termination-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What does TCP half-close (calling `shutdown(fd, SHUT_WR)`) allow a client to do?",
      options: [
        "Abort the connection immediately by sending an `RST` segment.",
        "Keep sending data while rejecting any further incoming data from the server.",
        "Send a `FIN` to signal end-of-write while continuing to receive the server's remaining response bytes.",
        "Bypass `TIME_WAIT` and transition directly to `CLOSED`.",
      ],
      correctOptionIndex: 2,
      answer:
        "Send a `FIN` to signal end-of-write while continuing to receive the server's remaining response bytes.",
      explanation:
        "Because TCP teardown closes each direction independently, the client sends `FIN` (moving to `FIN_WAIT_1` → `FIN_WAIT_2`) while still reading the server's response until the server sends its own `FIN`.",
    },
  ],

  "cn-flow-control": [
    {
      id: "exp-cn-flow-control-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A sliding-window protocol uses a 4-bit sequence number field (`k = 4`). What are the maximum sender window sizes for Go-Back-N (GBN) and Selective Repeat (SR), respectively?",
      options: [
        "GBN = 16, SR = 8",
        "GBN = 15, SR = 15",
        "GBN = 15, SR = 8",
        "GBN = 8, SR = 4",
      ],
      correctOptionIndex: 2,
      answer: "GBN = 15, SR = 8",
      explanation:
        "GBN requires `W_s ≤ 2^k − 1 = 16 − 1 = 15` (with `W_r = 1`). Selective Repeat requires `W_s + W_r ≤ 2^k`; with symmetric windows `W_s = W_r ≤ 2^(k−1) = 2^3 = 8`.",
    },
    {
      id: "exp-cn-flow-control-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "A link has transmission time `T_trans = 2 ms` per frame and one-way propagation delay `T_prop = 9 ms`. Using Go-Back-N with sender window `W_s = 7`, what is the maximum link utilization?",
      options: ["70%", "55%", "100%", "35%"],
      correctOptionIndex: 0,
      answer: "70%",
      explanation:
        "First compute `a = T_prop / T_trans = 9 / 2 = 4.5`. Then `1 + 2a = 1 + 9 = 10`. Utilization is `min(1, W_s / (1 + 2a)) = min(1, 7 / 10) = 0.70 = 70%`.",
    },
    {
      id: "exp-cn-flow-control-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A TCP sender repeatedly sends 1-byte segments, causing severe 40-byte IP+TCP header overhead on an interactive link. Which combination mitigates this Silly Window Syndrome (SWS) on the sender and receiver sides?",
      options: [
        "Disabling checksums and increasing TTL",
        "Nagle's algorithm on the sender and Clark's solution (delayed window update) on the receiver",
        "Slow Start on the sender and Fast Retransmit on the receiver",
        "Selective Repeat on the sender and RED queue dropping on the receiver",
      ],
      correctOptionIndex: 1,
      answer:
        "Nagle's algorithm on the sender and Clark's solution (delayed window update) on the receiver",
      explanation:
        "Nagle's algorithm holds small outgoing writes until an ACK arrives or a full MSS accumulates. Clark's solution makes the receiver advertise `rwnd = 0` until free buffer space reaches `min(MSS, buffer/2)`.",
    },
    {
      id: "exp-cn-flow-control-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which factor differentiates TCP flow control from TCP congestion control?",
      options: [
        "Flow control uses `cwnd` inferred from losses; congestion control uses `rwnd` from the receiver header.",
        "Flow control runs only in UDP; congestion control runs only in TCP.",
        "Flow control operates at Layer 2 using PAUSE frames; congestion control operates at Layer 1.",
        "Flow control protects the receiver's buffer using advertised `rwnd`; congestion control protects intermediate network queues using sender-maintained `cwnd`.",
      ],
      correctOptionIndex: 3,
      answer:
        "Flow control protects the receiver's buffer using advertised `rwnd`; congestion control protects intermediate network queues using sender-maintained `cwnd`.",
      explanation:
        "The sender caps unacknowledged bytes in flight at `min(cwnd, rwnd)`. `rwnd` is explicitly advertised by the receiver to prevent buffer overflow, whereas `cwnd` is computed by the sender to avoid overwhelming routers.",
    },
  ],

  "cn-congestion-control": [
    {
      id: "exp-cn-congestion-control-3",
      type: "Numerical",
      difficulty: "Beginner",
      question:
        "Starting from `cwnd = 1 MSS` in Slow Start (with `ssthresh = 32 MSS` and no packet loss), what is `cwnd` after 4 full RTTs?",
      options: ["4 MSS", "8 MSS", "16 MSS", "10 MSS"],
      correctOptionIndex: 2,
      answer: "16 MSS",
      explanation:
        "In Slow Start, `cwnd` doubles every RTT (`cwnd = 2^t × MSS`) while below `ssthresh`: RTT 0→1, RTT 1→2, RTT 2→4, RTT 3→8, RTT 4→16 MSS.",
    },
    {
      id: "exp-cn-congestion-control-4",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "Using the Mathis steady-state TCP throughput approximation `Throughput ≈ 1.22 × MSS / (RTT × √p)`, what is the throughput when `MSS = 1,000 bytes` (`8,000 bits`), `RTT = 100 ms`, and packet loss probability `p = 0.01`?",
      options: ["97.6 kbps", "976 kbps", "1.22 Mbps", "488 kbps"],
      correctOptionIndex: 1,
      answer: "976 kbps",
      explanation:
        "Substitute `MSS = 8,000 bits`, `RTT = 0.1 s`, `√p = √0.01 = 0.1`: `1.22 × 8,000 / (0.1 × 0.1) = 9,760 / 0.01 = 976,000 bps = 976 kbps`.",
    },
    {
      id: "exp-cn-congestion-control-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does **TCP Tahoe** differ from **TCP Reno** upon receiving 3 duplicate ACKs?",
      options: [
        "Tahoe halves `cwnd` and enters Fast Recovery, while Reno resets `cwnd` to 1 MSS.",
        "Tahoe ignores duplicate ACKs completely, while Reno resets `cwnd` to `ssthresh`.",
        "Both Tahoe and Reno ignore 3 duplicate ACKs until an RTO fires.",
        "Tahoe resets `cwnd` to 1 MSS (Slow Start), while Reno sets `ssthresh = cwnd / 2` and enters Fast Recovery without dropping to 1 MSS.",
      ],
      correctOptionIndex: 3,
      answer:
        "Tahoe resets `cwnd` to 1 MSS (Slow Start), while Reno sets `ssthresh = cwnd / 2` and enters Fast Recovery without dropping to 1 MSS.",
      explanation:
        "TCP Tahoe treats 3 duplicate ACKs identically to a timeout (resetting `cwnd = 1 MSS`). TCP Reno recognizes that packets are still arriving at the receiver, so it halves `ssthresh` and enters Fast Recovery.",
    },
    {
      id: "exp-cn-congestion-control-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In TCP **Congestion Avoidance** (AIMD), approximately how much does `cwnd` increase for each valid ACK received (ignoring delayed ACKs)?",
      options: [
        "`MSS × (MSS / cwnd)`, yielding roughly `+1 MSS` per RTT",
        "`+1 MSS`, doubling `cwnd` every RTT",
        "`+2 MSS`, tripling `cwnd` every RTT",
        "`cwnd / 2`, capped at `rwnd`",
      ],
      correctOptionIndex: 0,
      answer: "`MSS × (MSS / cwnd)`, yielding roughly `+1 MSS` per RTT",
      explanation:
        "A full window holds `cwnd / MSS` segments. Adding `MSS² / cwnd` bytes per ACK sums to `(cwnd / MSS) × (MSS² / cwnd) = 1 MSS` per RTT, producing linear additive increase.",
    },
  ],

  "cn-dns": [
    {
      id: "exp-cn-dns-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "In DNS resolution, what is the key difference between a **recursive query** and an **iterative query**?",
      options: [
        "Recursive queries always use TCP; iterative queries always use UDP.",
        "In a recursive query the resolver fetches the final answer (or error) on the caller's behalf, whereas in an iterative query a server returns the best referral it knows.",
        "Iterative queries are sent only by clients to their local stub resolver; recursive queries run between root and TLD servers.",
        "Recursive queries bypass TTL caching completely, whereas iterative queries ignore authoritative servers.",
      ],
      correctOptionIndex: 1,
      answer:
        "In a recursive query the resolver fetches the final answer (or error) on the caller's behalf, whereas in an iterative query a server returns the best referral it knows.",
      explanation:
        "Typically the client sends a recursive query to its local DNS resolver, and the local resolver performs iterative queries to Root → TLD → Authoritative servers, following referrals until it resolves the record.",
    },
    {
      id: "exp-cn-dns-4",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which DNS record type maps a hostname to an IPv6 address, and which aliases one domain name to another canonical domain name?",
      options: [
        "`A` for IPv6 and `PTR` for alias",
        "`MX` for IPv6 and `TXT` for alias",
        "`AAAA` for IPv6 and `CNAME` for alias",
        "`NS` for IPv6 and `SOA` for alias",
      ],
      correctOptionIndex: 2,
      answer: "`AAAA` for IPv6 and `CNAME` for alias",
      explanation:
        "`A` maps to 32-bit IPv4; `AAAA` maps to 128-bit IPv6 (4× larger). `CNAME` points an alias hostname to a canonical target hostname (`PTR` does reverse IP→name lookup).",
    },
    {
      id: "exp-cn-dns-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the primary purpose of **DNSSEC**?",
      options: [
        "To encrypt DNS query payloads so ISPs cannot observe visited domain names",
        "To compress zone files by replacing UDP with HTTP/3",
        "To dynamically assign IPv4 addresses when DHCP is unavailable",
        "To cryptographically sign DNS records so resolvers verify origin authenticity and data integrity",
      ],
      correctOptionIndex: 3,
      answer:
        "To cryptographically sign DNS records so resolvers verify origin authenticity and data integrity",
      explanation:
        "DNSSEC prevents cache poisoning/spoofing via RRSIG/DNSKEY/DS signatures. It does NOT encrypt DNS queries—privacy requires DoT (DNS over TLS, port 853) or DoH (DNS over HTTPS, port 443).",
    },
    {
      id: "exp-cn-dns-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "An administrator updates a web server's `A` record from `203.0.113.10` to `203.0.113.20`, yet half of global users still hit `.10` for the next 3 hours. What explains this?",
      options: [
        "The previous `A` record had a high TTL (e.g., 14,400 s) and remains cached in recursive resolvers until it expires.",
        "DNS requires a full BGP table reset before `A` record updates take effect.",
        "IPv4 browsers cache `CNAME` records permanently until OS reboot.",
        "Root nameservers batch `A` record updates once every 24 hours.",
      ],
      correctOptionIndex: 0,
      answer:
        "The previous `A` record had a high TTL (e.g., 14,400 s) and remains cached in recursive resolvers until it expires.",
      explanation:
        "Each DNS record carries a TTL (seconds). Recursive resolvers serve cached responses until TTL reaches zero, which is why engineers lower TTL before planned IP migrations.",
    },
  ],

  "cn-dhcp": [
    {
      id: "exp-cn-dhcp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "At what fractions of its lease duration `T` does a DHCP client normally attempt **unicast renewal (T1)** and **broadcast rebinding (T2)**?",
      options: [
        "T1 = 25% (`0.25T`), T2 = 50% (`0.50T`)",
        "T1 = 75% (`0.75T`), T2 = 90% (`0.90T`)",
        "T1 = 50% (`0.50T`), T2 = 87.5% (`0.875T`)",
        "T1 = 60% (`0.60T`), T2 = 100% (`1.00T`)",
      ],
      correctOptionIndex: 2,
      answer: "T1 = 50% (`0.50T`), T2 = 87.5% (`0.875T`)",
      explanation:
        "At `T1 = 0.5T` the client sends a unicast `DHCPREQUEST` directly to the original leasing server. If unanswered, at `T2 = 0.875T` (7/8 of lease) it broadcasts `DHCPREQUEST` to any DHCP server.",
    },
    {
      id: "exp-cn-dhcp-4",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A campus has 10 VLANs (separate broadcast domains) and wants a single centralized DHCP server in VLAN 100 to assign IPs to all subnets. What must be configured on the Layer-3 router connecting each VLAN?",
      options: [
        "A Layer-2 hub bridging VLAN 100 to every subnet",
        "A DHCP Relay Agent (e.g., `ip helper-address`) that forwards broadcast requests as unicast to the DHCP server",
        "A NAT overload rule rewriting UDP port 67 to TCP port 53",
        "An ARP Proxy entry for `255.255.255.255`",
      ],
      correctOptionIndex: 1,
      answer:
        "A DHCP Relay Agent (e.g., `ip helper-address`) that forwards broadcast requests as unicast to the DHCP server",
      explanation:
        "Routers drop L2/limited broadcasts (`255.255.255.255`). A DHCP relay converts the client's broadcast into a unicast packet stamped with `giaddr` (the client subnet's gateway IP) so the server picks the right address pool.",
    },
    {
      id: "exp-cn-dhcp-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "In the DHCP DORA exchange, what source IP and destination IP does a brand-new client place in its initial `DHCPDISCOVER` IPv4 packet?",
      options: [
        "Source `127.0.0.1`, Destination `224.0.0.1`",
        "Source `169.254.0.1`, Destination `192.168.1.1`",
        "Source `0.0.0.0`, Destination `192.168.1.255`",
        "Source `0.0.0.0`, Destination `255.255.255.255`",
      ],
      correctOptionIndex: 3,
      answer: "Source `0.0.0.0`, Destination `255.255.255.255`",
      explanation:
        "Before obtaining an IP, the client identifies itself with source `0.0.0.0` (and its MAC in `chaddr`) and uses limited broadcast `255.255.255.255` to reach any DHCP server on the local link.",
    },
    {
      id: "exp-cn-dhcp-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A rogue employee plugs a consumer router with DHCP enabled into an office wall jack, handing out fake default gateways. Which Layer-2 switch security feature blocks unauthorized `DHCPOFFER` packets on user ports?",
      options: [
        "DHCP Snooping (marking only the real server uplink as Trusted and access ports as Untrusted)",
        "Spanning Tree PortFast on the rogue port",
        "Disabling IPv6 Router Advertisements only",
        "Configuring static `PTR` records in DNS",
      ],
      correctOptionIndex: 0,
      answer:
        "DHCP Snooping (marking only the real server uplink as Trusted and access ports as Untrusted)",
      explanation:
        "DHCP Snooping drops server-side DHCP messages (`DHCPOFFER`, `DHCPACK`, `DHCPNAK`) arriving on untrusted access ports while maintaining a MAC-IP-port binding table for Dynamic ARP Inspection.",
    },
  ],

  "cn-http": [
    {
      id: "exp-cn-http-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A webpage consists of 1 base HTML file and 4 embedded images on the same server. Ignoring transmission time and using a single serial TCP connection, how many RTTs are needed under **non-persistent HTTP/1.0** vs **persistent non-pipelined HTTP/1.1**?",
      options: [
        "8 RTTs vs 5 RTTs",
        "10 RTTs vs 6 RTTs",
        "10 RTTs vs 5 RTTs",
        "6 RTTs vs 3 RTTs",
      ],
      correctOptionIndex: 1,
      answer: "10 RTTs vs 6 RTTs",
      explanation:
        "Non-persistent HTTP opens a fresh TCP handshake + object fetch (`2 RTT`) for each of the `1 + 4 = 5` objects = `2 × 5 = 10 RTTs`. Persistent non-pipelined uses `1 RTT` handshake + `1 RTT` HTML + `4 × 1 RTT` images = `6 RTTs`.",
    },
    {
      id: "exp-cn-http-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What transport-layer bottleneck did **HTTP/3** solve relative to **HTTP/2**?",
      options: [
        "Lack of header compression in HTTP/2",
        "Inability to support TLS encryption in HTTP/2",
        "TCP head-of-line (HOL) blocking when a single lost packet stalls all multiplexed streams",
        "Inability of HTTP/2 to send POST request bodies",
      ],
      correctOptionIndex: 2,
      answer:
        "TCP head-of-line (HOL) blocking when a single lost packet stalls all multiplexed streams",
      explanation:
        "HTTP/2 eliminated application-layer HTTP/1.1 HOL blocking via multiplexed streams, but still runs over one ordered TCP byte stream. HTTP/3 runs over QUIC (UDP), where each stream recovers independently from packet loss.",
    },
    {
      id: "exp-cn-http-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which HTTP status code indicates a **temporary** redirect where clients should preserve the original HTTP method (e.g., keep `POST` as `POST`), unlike `302`?",
      options: ["`301 Moved Permanently`", "`304 Not Modified`", "`303 See Other`", "`307 Temporary Redirect`"],
      correctOptionIndex: 3,
      answer: "`307 Temporary Redirect`",
      explanation:
        "`307` guarantees the request method and body remain unchanged across the temporary redirect (`308` does the same for permanent redirects). `303` explicitly changes `POST` to `GET`.",
    },
    {
      id: "exp-cn-http-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How do conditional HTTP requests using `ETag` and `If-None-Match` reduce bandwidth?",
      options: [
        "If the server resource is unchanged, it responds with `304 Not Modified` and an empty body so the client reuses its cached copy.",
        "They encrypt the HTTP body with a one-time session key.",
        "They force the server to downgrade HTTP/2 to HTTP/1.0.",
        "They split the response across multiple UDP ports in parallel.",
      ],
      correctOptionIndex: 0,
      answer:
        "If the server resource is unchanged, it responds with `304 Not Modified` and an empty body so the client reuses its cached copy.",
      explanation:
        "The browser sends the cached `ETag` inside `If-None-Match`. Matching validators let the origin or CDN reply with a lightweight `304` header-only response instead of retransmitting the full asset.",
    },
  ],

  "cn-https": [
    {
      id: "exp-cn-https-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Including the TCP 3-way handshake and the first HTTP request/response, how many total RTTs does a cold **HTTPS** fetch take with **TLS 1.2** vs **TLS 1.3** (full handshake, no 0-RTT)?",
      options: [
        "TLS 1.2: 3 RTTs; TLS 1.3: 2 RTTs",
        "TLS 1.2: 4 RTTs; TLS 1.3: 3 RTTs",
        "TLS 1.2: 5 RTTs; TLS 1.3: 2 RTTs",
        "TLS 1.2: 2 RTTs; TLS 1.3: 1 RTT",
      ],
      correctOptionIndex: 1,
      answer: "TLS 1.2: 4 RTTs; TLS 1.3: 3 RTTs",
      explanation:
        "Count `TCP (1 RTT) + TLS + HTTP (1 RTT)`: TLS 1.2 adds `2 RTT` (`1 + 2 + 1 = 4 RTT`), while TLS 1.3 adds `1 RTT` (`1 + 1 + 1 = 3 RTT`).",
    },
    {
      id: "exp-cn-https-4",
      type: "Conceptual",
      difficulty: "Intermediate",
      question:
        "What security mechanism stops an attacker from performing an HTTPS-to-HTTP **SSL stripping** downgrade attack on returning visitors?",
      options: [
        "HTTP Strict Transport Security (`Strict-Transport-Security` / HSTS) header",
        "Enabling `SameSite=Lax` on cookies only",
        "Disabling HTTP/2 compression (HPACK)",
        "Using `robots.txt` to block HTTP crawlers",
      ],
      correctOptionIndex: 0,
      answer:
        "HTTP Strict Transport Security (`Strict-Transport-Security` / HSTS) header",
      explanation:
        "HSTS instructs browsers to rewrite any future `http://` link for that domain to `https://` locally before sending a packet and to refuse click-through on invalid certificates.",
    },
    {
      id: "exp-cn-https-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When an organization serves multiple independent HTTPS domains (e.g., `bank.example` and `shop.example`) from a single IP address and port 443, how does the server know which TLS certificate to send?",
      options: [
        "By reading the HTTP `Host` header before the TLS handshake starts",
        "By performing a reverse DNS (`PTR`) lookup on the client IP",
        "From the Server Name Indication (**SNI**) extension sent inside the plaintext TLS `ClientHello`",
        "By embedding all customer private keys inside the client browser",
      ],
      correctOptionIndex: 2,
      answer:
        "From the Server Name Indication (**SNI**) extension sent inside the plaintext TLS `ClientHello`",
      explanation:
        "HTTP headers are encrypted until TLS finishes. SNI sends the target hostname in the TLS `ClientHello` so the server can select the matching X.509 certificate.",
    },
    {
      id: "exp-cn-https-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which cryptographic verification is performed by the client browser during a standard HTTPS handshake before sending credentials?",
      options: [
        "Sending the user's password hash to the CA to unlock the server certificate",
        "Checking the server's X.509 certificate chain against trusted Root CAs, validity dates, hostname SAN match, and revocation status",
        "Verifying that the server IP address equals the browser's default gateway",
        "Confirming that the site runs on TCP port 80 first",
      ],
      correctOptionIndex: 1,
      answer:
        "Checking the server's X.509 certificate chain against trusted Root CAs, validity dates, hostname SAN match, and revocation status",
      explanation:
        "The browser validates the signature chain up to a trusted root store, checks `NotBefore`/`NotAfter`, verifies the domain matches the certificate's Subject Alternative Name (SAN), and checks OCSP/CRL revocation.",
    },
  ],

  "cn-ftp": [
    {
      id: "exp-cn-ftp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In **Passive (PASV) mode** FTP, who initiates the **data connection**, and which port numbers are used?",
      options: [
        "Server initiates from TCP port 20 to the client's random ephemeral port.",
        "Client initiates from an ephemeral port to TCP port 20 on the server.",
        "Server initiates from a high random port to TCP port 21 on the client.",
        "Client initiates from an ephemeral port to a server-specified high ephemeral port announced in the `PASV` reply.",
      ],
      correctOptionIndex: 3,
      answer:
        "Client initiates from an ephemeral port to a server-specified high ephemeral port announced in the `PASV` reply.",
      explanation:
        "In PASV mode both Control (port 21) and Data (server's high port) connections are opened outbound by the client, which passes smoothly through client-side NAT and stateful firewalls.",
    },
    {
      id: "exp-cn-ftp-4",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "How does **TFTP** (Trivial File Transfer Protocol) differ from **FTP**?",
      options: [
        "TFTP runs over UDP port 69 with no built-in authentication and stop-and-wait 512-byte blocks, whereas FTP runs over TCP ports 21/20.",
        "TFTP encrypts all files using SSH on port 22, whereas FTP uses UDP port 69.",
        "TFTP uses separate control and data TCP sockets, whereas FTP uses a single UDP socket.",
        "TFTP supports directory listing and user roles, whereas FTP only boots diskless clients.",
      ],
      correctOptionIndex: 0,
      answer:
        "TFTP runs over UDP port 69 with no built-in authentication and stop-and-wait 512-byte blocks, whereas FTP runs over TCP ports 21/20.",
      explanation:
        "TFTP is lightweight enough to fit inside NIC boot ROMs (PXE booting and router firmware transfers) over UDP port 69 using simple lock-step acknowledgments.",
    },
    {
      id: "exp-cn-ftp-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "An engineer downloads a compressed `.zip` archive via FTP using **ASCII mode** instead of **Binary (`IMAGE`) mode**, and the file fails to extract. Why?",
      options: [
        "ASCII mode encrypts the file with a temporary password.",
        "ASCII mode translates newline byte sequences (e.g., `LF` ↔ `CRLF`), corrupting arbitrary binary bytes inside the archive.",
        "ASCII mode strips the last 8 bytes of every TCP segment.",
        "ASCII mode switches FTP from TCP port 21 to UDP port 21.",
      ],
      correctOptionIndex: 1,
      answer:
        "ASCII mode translates newline byte sequences (e.g., `LF` ↔ `CRLF`), corrupting arbitrary binary bytes inside the archive.",
      explanation:
        "ASCII transfer mode normalizes end-of-line markers between OS conventions. Executables, images, and archives must use Binary (`TYPE I`) mode to preserve bytes verbatim.",
    },
    {
      id: "exp-cn-ftp-6",
      type: "Conceptual",
      difficulty: "Beginner",
      question:
        "Why is FTP classified as using **out-of-band** control?",
      options: [
        "Because FTP sends credentials over UDP while sending filenames over ICMP.",
        "Because FTP stores file permissions exclusively inside DNS TXT records.",
        "Because commands/replies travel over a persistent control TCP connection (port 21) separate from the per-transfer data TCP connection.",
        "Because FTP requires an administrator to approve every download out of band by phone.",
      ],
      correctOptionIndex: 2,
      answer:
        "Because commands/replies travel over a persistent control TCP connection (port 21) separate from the per-transfer data TCP connection.",
      explanation:
        "Unlike HTTP (in-band, where headers and body share one TCP stream), FTP maintains one control connection for login/commands and opens a fresh data connection for each file or directory listing.",
    },
  ],

  "cn-smtp": [
    {
      id: "exp-cn-smtp-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which TCP ports are standard for **(1) server-to-server SMTP relay**, **(2) authenticated client mail submission with STARTTLS**, and **(3) implicit TLS SMTP submission**?",
      options: [
        "25 (relay), 587 (submission/STARTTLS), 465 (implicit TLS)",
        "110 (relay), 143 (submission), 993 (implicit TLS)",
        "25 (relay), 443 (submission), 587 (implicit TLS)",
        "465 (relay), 25 (submission), 995 (implicit TLS)",
      ],
      correctOptionIndex: 0,
      answer: "25 (relay), 587 (submission/STARTTLS), 465 (implicit TLS)",
      explanation:
        "Port 25 carries MTA-to-MTA relay traffic (often blocked for residential clients to curb spam). Authenticated MUAs submit mail via port 587 (STARTTLS) or port 465 (implicit TLS, RFC 8314).",
    },
    {
      id: "exp-cn-smtp-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When an SMTP server sends `alice@example.org` mail to `bob@corp.net`, which DNS record does the sending MTA look up first to locate `corp.net`'s mail server?",
      options: ["`PTR` record", "`SOA` record", "`MX` record", "`SRV` record"],
      correctOptionIndex: 2,
      answer: "`MX` record",
      explanation:
        "SMTP queries `MX` (Mail Exchanger) records for the recipient domain, picking the lowest preference number first, then resolves that hostname's `A`/`AAAA` record.",
    },
    {
      id: "exp-cn-smtp-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What is the exact role of **SPF**, **DKIM**, and **DMARC** in securing SMTP mail delivery?",
      options: [
        "They encrypt email attachments end-to-end inside the user's mailbox.",
        "SPF authorizes sending IPs, DKIM cryptographically signs headers/body, and DMARC defines policy/alignment checks when SPF/DKIM fail.",
        "They replace SMTP port 25 with IMAP port 993.",
        "They convert 8-bit binary PDFs into 7-bit ASCII text.",
      ],
      correctOptionIndex: 1,
      answer:
        "SPF authorizes sending IPs, DKIM cryptographically signs headers/body, and DMARC defines policy/alignment checks when SPF/DKIM fail.",
      explanation:
        "Plain SMTP does not authenticate the sender's `From:` header. SPF checks DNS-listed IP senders, DKIM verifies a domain's RSA/Ed25519 signature, and DMARC enforces `none`/`quarantine`/`reject` plus reporting.",
    },
    {
      id: "exp-cn-smtp-6",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "In an SMTP dialogue, what does the `DATA` command precede, and how does the client mark the end of the message body?",
      options: [
        "TCP handshake packets, terminated by `FIN`",
        "Attachment checksums, terminated by `QUIT`",
        "MIME version headers only, terminated by a blank line",
        "Message headers and body, terminated by a single line containing only a period (`.` / `<CRLF>.<CRLF>`)",
      ],
      correctOptionIndex: 3,
      answer:
        "Message headers and body, terminated by a single line containing only a period (`.` / `<CRLF>.<CRLF>`)",
      explanation:
        "After `MAIL FROM`, `RCPT TO`, and `DATA` (server replies `354`), the client streams headers and body and terminates the message with `<CRLF>.<CRLF>` (dot-stuffing any leading dots in the body).",
    },
  ],

  "cn-pop3": [
    {
      id: "exp-cn-pop3-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "What are the three sequential states of a standard POP3 session?",
      options: [
        "Authorization → Transaction → Update",
        "Discovery → Offer → Request",
        "Handshaking → Ciphering → Closing",
        "IDLE → FETCH → EXPUNGE",
      ],
      correctOptionIndex: 0,
      answer: "Authorization → Transaction → Update",
      explanation:
        "POP3 starts in Authorization (`USER`/`PASS`), enters Transaction (`STAT`, `LIST`, `RETR`, `DELE`, `RSET`) to read/mark messages, and enters Update only upon receiving `QUIT` to commit deletions.",
    },
    {
      id: "exp-cn-pop3-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which POP3 command undoes any `DELE` deletion marks set during the current Transaction state before `QUIT` is sent?",
      options: ["`UNDO`", "`ABORT`", "`RSET`", "`NOOP`"],
      correctOptionIndex: 2,
      answer: "`RSET`",
      explanation:
        "`RSET` clears all pending deletion flags in the current POP3 session without disconnecting. Once `QUIT` moves the session to Update, marked deletions are applied.",
    },
    {
      id: "exp-cn-pop3-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "Which TCP ports correspond to **plaintext POP3** and **POP3S (implicit TLS)**?",
      options: [
        "143 and 993",
        "110 and 995",
        "25 and 465",
        "110 and 587",
      ],
      correctOptionIndex: 1,
      answer: "110 and 995",
      explanation:
        "Plaintext POP3 (upgradable via `STLS`) uses TCP port 110; implicit TLS POP3S uses TCP port 995. (Ports 143 and 993 belong to IMAP/IMAPS.)",
    },
    {
      id: "exp-cn-pop3-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A user reads emails on a phone, tablet, and laptop and expects deleting or flagging an email on one device to reflect instantly on all others. Why is POP3 poorly suited for this?",
      options: [
        "POP3 cannot download emails larger than 64 KB.",
        "POP3 requires UDP broadcast packets on the LAN.",
        "POP3 only works with plain text and rejects MIME attachments.",
        "POP3 is designed for single-client download-and-delete access and lacks server-side folder and per-message flag synchronization.",
      ],
      correctOptionIndex: 3,
      answer:
        "POP3 is designed for single-client download-and-delete access and lacks server-side folder and per-message flag synchronization.",
      explanation:
        "POP3 treats the server inbox as a flat queue meant to be pulled to one device, lacking synchronized folders and state flags (`\\Seen`, `\\Flagged`) that IMAP natively maintains.",
    },
  ],

  "cn-imap": [
    {
      id: "exp-cn-imap-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which IMAP command extension allows a mail server to notify a connected client of newly arrived mail immediately without constant polling?",
      options: ["`IDLE`", "`STAT`", "`LIST`", "`EHLO`"],
      correctOptionIndex: 0,
      answer: "`IDLE`",
      explanation:
        "IMAP `IDLE` (RFC 2177) keeps the TCP connection open so the server pushes unsolicited `* EXISTS` updates the moment new mail enters the selected mailbox, saving battery and latency.",
    },
    {
      id: "exp-cn-imap-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In IMAP, deleting a message is normally a two-step operation. Which command marks the message for deletion and which permanently removes it?",
      options: [
        "`DELE` marks it; `QUIT` removes it.",
        "`RM` marks it; `FLUSH` removes it.",
        "`STORE ... +FLAGS (\\Deleted)` marks it; `EXPUNGE` permanently removes it.",
        "`FETCH` marks it; `LOGOUT` removes it automatically in every client.",
      ],
      correctOptionIndex: 2,
      answer:
        "`STORE ... +FLAGS (\\Deleted)` marks it; `EXPUNGE` permanently removes it.",
      explanation:
        "IMAP flags messages with `\\Deleted` via `STORE`, leaving them visible until `EXPUNGE` (or `CLOSE`) physically purges them from the folder.",
    },
    {
      id: "exp-cn-imap-5",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "What is the plaintext TCP port for IMAP, and why do modern clients prefer port 993?",
      options: [
        "Port 110; port 993 compresses messages with gzip.",
        "Port 143; port 993 runs IMAPS with implicit TLS from the start, preventing plaintext credential sniffing and downgrade attacks.",
        "Port 143; port 993 uses UDP for faster header fetches.",
        "Port 587; port 993 supports outgoing SMTP relay.",
      ],
      correctOptionIndex: 1,
      answer:
        "Port 143; port 993 runs IMAPS with implicit TLS from the start, preventing plaintext credential sniffing and downgrade attacks.",
      explanation:
        "Port 143 starts unencrypted (requiring `STARTTLS` upgrade), whereas port 993 (RFC 8314) enforces TLS immediately before any IMAP commands or passwords are sent.",
    },
    {
      id: "exp-cn-imap-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A commuter opens a mailbox on a weak 3G signal to read a 20 MB email containing a 19.9 MB video attachment. How does IMAP minimize mobile data usage?",
      options: [
        "It drops the TCP connection and emails a text summary instead.",
        "It splits the email across multiple POP3 accounts.",
        "It forces the sender's SMTP server to re-encode the video at lower resolution.",
        "It lets the client `FETCH` only headers and the small text body part first, downloading the attachment only if requested.",
      ],
      correctOptionIndex: 3,
      answer:
        "It lets the client `FETCH` only headers and the small text body part first, downloading the attachment only if requested.",
      explanation:
        "IMAP parses MIME structure on the server (`BODYSTRUCTURE`), enabling partial fetching of individual message parts without pulling large attachments eagerly.",
    },
  ],

  "cn-tls-ssl": [
    {
      id: "exp-cn-tls-ssl-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which key-exchange mechanism was **removed** from TLS 1.3 precisely because it lacks Perfect Forward Secrecy (PFS)?",
      options: [
        "Static RSA key transport",
        "Ephemeral Elliptic-Curve Diffie-Hellman (ECDHE)",
        "Finite-field Ephemeral Diffie-Hellman (DHE)",
        "AES-GCM authenticated encryption",
      ],
      correctOptionIndex: 0,
      answer: "Static RSA key transport",
      explanation:
        "With static RSA key exchange, leaking the server's long-term private key lets an attacker decrypt all previously captured TLS sessions. TLS 1.3 mandates ephemeral DH (ECDHE/DHE) for PFS.",
    },
    {
      id: "exp-cn-tls-ssl-4",
      type: "Conceptual",
      difficulty: "Advanced",
      question:
        "Why must **TLS 1.3 0-RTT (Early Data)** be restricted strictly to **idempotent** requests (such as safe `GET` reads) and never used for payment transfers?",
      options: [
        "0-RTT traffic is transmitted in plaintext without any cipher suite.",
        "0-RTT data is sent in the first flight without server freshness contribution, making it vulnerable to **replay attacks**.",
        "0-RTT disables X.509 certificate verification permanently.",
        "0-RTT only works over UDP port 53.",
      ],
      correctOptionIndex: 1,
      answer:
        "0-RTT data is sent in the first flight without server freshness contribution, making it vulnerable to **replay attacks**.",
      explanation:
        "An active eavesdropper can capture and resend a client's 0-RTT flight to the server, causing the early request to execute twice. TLS 1.3 explicitly leaves replay mitigation to the application layer.",
    },
    {
      id: "exp-cn-tls-ssl-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which cryptographic primitive class does TLS 1.3 mandate for **Record Layer** bulk traffic encryption?",
      options: [
        "RC4 stream cipher paired with MD5 HMAC",
        "DES-CBC paired with SHA-1",
        "AEAD ciphers (Authenticated Encryption with Associated Data) such as AES-GCM and ChaCha20-Poly1305",
        "Plain RSA-2048 block encryption for every record",
      ],
      correctOptionIndex: 2,
      answer:
        "AEAD ciphers (Authenticated Encryption with Associated Data) such as AES-GCM and ChaCha20-Poly1305",
      explanation:
        "TLS 1.3 removed legacy CBC padding-oracle ciphers, RC4, DES, 3DES, MD5, and SHA-1, allowing only AEAD suites that provide confidentiality and integrity in a single pass.",
    },
    {
      id: "exp-cn-tls-ssl-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "In **Mutual TLS (mTLS)**, how does authentication differ from standard one-way HTTPS?",
      options: [
        "Neither side presents a certificate; authentication uses HTTP cookies only.",
        "Only the client presents a certificate; the server stays anonymous.",
        "The CA mediates every HTTP request after the TCP handshake.",
        "Both the server and the client present X.509 certificates and prove possession of their respective private keys during the handshake.",
      ],
      correctOptionIndex: 3,
      answer:
        "Both the server and the client present X.509 certificates and prove possession of their respective private keys during the handshake.",
      explanation:
        "Standard TLS authenticates only the server. mTLS adds a `CertificateRequest` / client `Certificate` / `CertificateVerify` exchange, widely used in microservices meshes, banking APIs, and B2B gateways.",
    },
  ],

  "cn-firewall": [
    {
      id: "exp-cn-firewall-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "What primary capability does a **Next-Generation Firewall (NGFW)** add beyond a traditional stateful Layer-3/4 firewall?",
      options: [
        "Replacing Ethernet MAC addresses with DNS hostnames on every hop",
        "Deep Packet Inspection (DPI) for application-layer awareness (e.g., blocking Slack uploads vs Slack chat over port 443), IPS, and user-identity policies",
        "Operating exclusively without inspecting TCP/UDP ports",
        "Automatically assigning DHCP leases to wireless clients",
      ],
      correctOptionIndex: 1,
      answer:
        "Deep Packet Inspection (DPI) for application-layer awareness (e.g., blocking Slack uploads vs Slack chat over port 443), IPS, and user-identity policies",
      explanation:
        "Legacy stateful firewalls inspect only IP/port/TCP state (5-tuple). NGFWs inspect Layer-7 payloads (App-ID), integrate IPS signatures, decrypt TLS where permitted, and tie rules to user identities.",
    },
    {
      id: "exp-cn-firewall-4",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "In a classic **DMZ (Demilitarized Zone)** enterprise architecture, where should a public-facing web server reside relative to the external firewall and internal core database server?",
      options: [
        "Directly inside the trusted internal LAN alongside the database",
        "Outside the external firewall with no filtering at all",
        "Inside the isolated DMZ subnet between external and internal rules so a compromised web server cannot freely initiate connections to the internal LAN",
        "On the same host as the organization's Active Directory domain controller",
      ],
      correctOptionIndex: 2,
      answer:
        "Inside the isolated DMZ subnet between external and internal rules so a compromised web server cannot freely initiate connections to the internal LAN",
      explanation:
        "The DMZ acts as a screened buffer zone: Internet users can reach port 443 of the web server, the web server can reach only narrow DB ports inside, and arbitrary lateral movement into internal workstations is blocked.",
    },
    {
      id: "exp-cn-firewall-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which web-specific attack is a **Web Application Firewall (WAF)** primarily engineered to detect and block, unlike a pure L3/L4 packet filter?",
      options: [
        "HTTP-layer threats such as SQL injection, Cross-Site Scripting (XSS), and malformed API payloads over valid port 443",
        "BGP route hijacking between autonomous systems",
        "MAC flooding attacks on an internal L2 switch",
        "Physical fiber tapping in a telecom duct",
      ],
      correctOptionIndex: 0,
      answer:
        "HTTP-layer threats such as SQL injection, Cross-Site Scripting (XSS), and malformed API payloads over valid port 443",
      explanation:
        "An L3/L4 firewall permits valid TCP port 443 traffic blindly. A WAF parses HTTP headers, cookies, URLs, and JSON/form bodies to block OWASP Top 10 application attacks.",
    },
    {
      id: "exp-cn-firewall-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What does the **implicit deny** rule at the bottom of a firewall ACL enforce?",
      options: [
        "All outbound traffic is allowed unless an explicit DENY rule appears.",
        "Traffic matching Rule 1 is evaluated against all remaining rules before acceptance.",
        "Every blocked packet is silently redirected to a public honeypot.",
        "Any packet that does not match an explicit `ALLOW` rule above it is automatically dropped (allowlist/default-deny posture).",
      ],
      correctOptionIndex: 3,
      answer:
        "Any packet that does not match an explicit `ALLOW` rule above it is automatically dropped (allowlist/default-deny posture).",
      explanation:
        "Implicit deny follows the principle of least privilege: only explicitly permitted traffic passes, while unrecognized or newly exposed services are blocked by default.",
    },
  ],

  "cn-proxy": [
    {
      id: "exp-cn-proxy-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which HTTP request header carries the client's original IP address when a request passes through a Reverse Proxy (and optionally intermediate CDNs)?",
      options: [
        "`X-Forwarded-For`",
        "`Content-Location`",
        "`If-Modified-Since`",
        "`Access-Control-Max-Age`",
      ],
      correctOptionIndex: 0,
      answer: "`X-Forwarded-For`",
      explanation:
        "Because the backend sees the proxy's TCP socket IP, reverse proxies append the caller's IP to `X-Forwarded-For` (standardized in `Forwarded` RFC 7239). Apps must trust it only from known proxy hops to prevent spoofing.",
    },
    {
      id: "exp-cn-proxy-4",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Which statement accurately contrasts a **Forward Proxy** with a **Reverse Proxy**?",
      options: [
        "A Forward Proxy encrypts server databases; a Reverse Proxy assigns client IP addresses.",
        "A Forward Proxy acts on behalf of internal clients reaching external servers (hiding client identity/enforcing egress policy); a Reverse Proxy acts on behalf of backend servers (handling ingress TLS, caching, and load balancing).",
        "Forward Proxies only work over FTP; Reverse Proxies only work over SMTP.",
        "Reverse Proxies expose backend server private IPs directly to the browser; Forward Proxies hide the destination domain name from DNS.",
      ],
      correctOptionIndex: 1,
      answer:
        "A Forward Proxy acts on behalf of internal clients reaching external servers (hiding client identity/enforcing egress policy); a Reverse Proxy acts on behalf of backend servers (handling ingress TLS, caching, and load balancing).",
      explanation:
        "Forward proxies protect/control outbound client traffic (e.g., corporate web gateway, Squid); reverse proxies sit in front of origin servers (e.g., Nginx, HAProxy, Cloudflare).",
    },
    {
      id: "exp-cn-proxy-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "How does an explicit HTTP **Forward Proxy** carry end-to-end encrypted HTTPS traffic to an origin server without breaking TLS?",
      options: [
        "By downgrading the origin request to plain HTTP port 80",
        "By sending the client's password inside the `Proxy-Connection` header",
        "By accepting an HTTP `CONNECT host:443` request and relaying an opaque bidirectional TCP tunnel between client and origin",
        "By broadcasting the client TLS handshake over UDP port 53",
      ],
      correctOptionIndex: 2,
      answer:
        "By accepting an HTTP `CONNECT host:443` request and relaying an opaque bidirectional TCP tunnel between client and origin",
      explanation:
        "After replying `200 Connection Established`, the proxy stops parsing HTTP and simply forwards encrypted TLS bytes blindly unless configured for explicit TLS interception with an enterprise root CA.",
    },
    {
      id: "exp-cn-proxy-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "What distinguishes a **Layer-4** load-balancing proxy from a **Layer-7** reverse proxy?",
      options: [
        "A Layer-4 proxy inspects JSON bodies to route `/api/pay` differently from `/static/`.",
        "A Layer-7 proxy cannot terminate TLS certificates.",
        "A Layer-4 proxy modifies browser cookies on every GET response.",
        "A Layer-4 proxy routes based solely on IP/TCP/UDP headers without terminating HTTP, whereas a Layer-7 proxy parses HTTP paths, headers, and cookies to make routing decisions.",
      ],
      correctOptionIndex: 3,
      answer:
        "A Layer-4 proxy routes based solely on IP/TCP/UDP headers without terminating HTTP, whereas a Layer-7 proxy parses HTTP paths, headers, and cookies to make routing decisions.",
      explanation:
        "L4 load balancers (e.g., AWS NLB, IPVS) deliver minimal latency and protocol independence; L7 proxies (e.g., Envoy, Nginx, ALB) enable URL-based routing, header rewriting, caching, and WAF checks.",
    },
  ],

  "cn-nat": [
    {
      id: "exp-cn-nat-3",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Which three address blocks are reserved by **RFC 1918** exclusively for private internal networks (non-routable on the public Internet)?",
      options: [
        "`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`",
        "`10.0.0.0/8`, `172.0.0.0/8`, `192.168.0.0/16`",
        "`11.0.0.0/8`, `169.254.0.0/16`, `192.168.0.0/16`",
        "`10.0.0.0/8`, `127.0.0.0/8`, `192.0.2.0/24`",
      ],
      correctOptionIndex: 0,
      answer: "`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`",
      explanation:
        "`172.16.0.0/12` covers `172.16.0.0` through `172.31.255.255` (NOT all of `172.0.0.0/8`). `169.254.0.0/16` is link-local APIPA, `127.0.0.0/8` is loopback, and `192.0.2.0/24` is TEST-NET-1 documentation space.",
    },
    {
      id: "exp-cn-nat-4",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "Ignoring well-known ports `0..1023`, approximately how many concurrent PAT (NAPT) TCP sessions can a single public IPv4 address sustain to the **exact same** remote `(IP, port)` destination?",
      options: [
        "1,024 sessions",
        "32,768 sessions",
        "64,511 sessions",
        "4,294,967,296 sessions",
      ],
      correctOptionIndex: 2,
      answer: "64,511 sessions",
      explanation:
        "The 16-bit TCP source port spans `0..65,535`. Reserving well-known ports `0..1023` leaves `65,535 − 1,024 = 64,511` usable unique source ports per `(public IP, protocol, remote IP, remote port)` tuple. (Different remote IPs can reuse the same source port.)",
    },
    {
      id: "exp-cn-nat-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Why does standard **PAT/NAPT** break protocols like Active FTP or IPsec AH without special helpers?",
      options: [
        "Because PAT drops all packets larger than 576 bytes.",
        "Because PAT rewrites IP addresses and TCP/UDP ports (invalidating embedded payload IPs in FTP `PORT` commands and breaking AH's cryptographic check over the IP header).",
        "Because PAT forces every LAN host to switch to IPv6.",
        "Because PAT prevents DNS lookups from crossing the router.",
      ],
      correctOptionIndex: 1,
      answer:
        "Because PAT rewrites IP addresses and TCP/UDP ports (invalidating embedded payload IPs in FTP `PORT` commands and breaking AH's cryptographic check over the IP header).",
      explanation:
        "Active FTP embeds private IPs/ports inside the control payload (requiring an ALG helper), and IPsec AH authenticates the immutable IP header fields; IPsec ESP uses UDP port 4500 NAT-T encapsulation to traverse NAT.",
    },
    {
      id: "exp-cn-nat-6",
      type: "Comparison",
      difficulty: "Beginner",
      question:
        "An enterprise hosts an internal email server (`10.0.1.25`) that must always be reachable via the same dedicated public IP (`203.0.113.5`). Which NAT variant provides this permanent 1-to-1 mapping?",
      options: [
        "Dynamic NAT",
        "PAT / NAT Overload",
        "Carrier-Grade NAT (CGNAT)",
        "Static NAT",
      ],
      correctOptionIndex: 3,
      answer: "Static NAT",
      explanation:
        "Static NAT permanently maps one private IP to one public IP so inbound external connections always reach that exact internal server. Dynamic NAT draws from a pool temporarily, and PAT multiplexes many hosts onto one IP via ports.",
    },
  ],

  "cn-vpn": [
    {
      id: "exp-cn-vpn-3",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Within the **IPsec** suite, how does **ESP (Encapsulating Security Payload, IP proto 50)** differ from **AH (Authentication Header, IP proto 51)**?",
      options: [
        "ESP provides confidentiality (encryption) plus integrity/authentication, whereas AH provides integrity/authentication without encryption.",
        "AH encrypts payloads using AES-256, whereas ESP only signs IPv4 headers.",
        "AH traverses NAT routers natively, whereas ESP breaks behind NAT.",
        "ESP operates only at Layer 2, whereas AH operates at Layer 7.",
      ],
      correctOptionIndex: 0,
      answer:
        "ESP provides confidentiality (encryption) plus integrity/authentication, whereas AH provides integrity/authentication without encryption.",
      explanation:
        "Because AH lacks encryption and cannot pass through NAT (it authenticates the outer IP header), real-world IPsec VPNs rely on ESP (often wrapped in UDP 4500 for NAT Traversal).",
    },
    {
      id: "exp-cn-vpn-4",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "Which protocol and UDP port negotiate IPsec Security Associations (SAs) and session keys before encrypted data flows?",
      options: [
        "TLS over TCP port 443",
        "BGP over TCP port 179",
        "IKE (Internet Key Exchange) over UDP port 500 (and UDP 4500 when NAT-T is active)",
        "RADIUS over UDP port 1812",
      ],
      correctOptionIndex: 2,
      answer:
        "IKE (Internet Key Exchange) over UDP port 500 (and UDP 4500 when NAT-T is active)",
      explanation:
        "IKEv2 negotiates symmetric keys via Diffie-Hellman and mutual authentication on UDP 500, shifting to UDP 4500 if a NAT device is detected between the peers.",
    },
    {
      id: "exp-cn-vpn-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "How does **WireGuard** primarily reduce complexity and latency compared with traditional IPsec/IKEv2 + OpenVPN stacks?",
      options: [
        "It omits encryption on internal corporate subnets.",
        "It uses a tiny codebase with fixed modern cryptography (ChaCha20-Poly1305, Curve25519) over UDP and cryptokey routing.",
        "It runs exclusively inside the browser over WebSockets.",
        "It replaces public-key cryptography with static cleartext passwords.",
      ],
      correctOptionIndex: 1,
      answer:
        "It uses a tiny codebase with fixed modern cryptography (ChaCha20-Poly1305, Curve25519) over UDP and cryptokey routing.",
      explanation:
        "By avoiding cipher-suite negotiation sprawl and running statelessly over UDP (~4,000 lines of kernel code), WireGuard delivers fast handshakes, roaming, and high throughput with a smaller attack surface.",
    },
    {
      id: "exp-cn-vpn-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "A remote bank employee accesses the office LAN over a **Full-Tunnel** VPN rather than a **Split-Tunnel** VPN. What is the main security advantage and trade-off?",
      options: [
        "Internet traffic bypasses the corporate firewall, lowering latency and increasing risk.",
        "Only DNS queries traverse the VPN, cutting bandwidth costs to zero.",
        "IPv4 packets are automatically converted into IPv6.",
        "All Internet-bound traffic flows through corporate inspection/DLP (stronger visibility), at the cost of higher VPN gateway load and latency.",
      ],
      correctOptionIndex: 3,
      answer:
        "All Internet-bound traffic flows through corporate inspection/DLP (stronger visibility), at the cost of higher VPN gateway load and latency.",
      explanation:
        "Full tunneling forces every destination (including SaaS and public web) through headquarters security controls, preventing the laptop from bridging compromised public sites directly onto the corporate VPN.",
    },
  ],

  "cn-socket-programming": [
    {
      id: "exp-cn-socket-programming-3",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What is the exact sequence of POSIX system calls executed by a classic iterative **TCP server** to serve one client?",
      options: [
        "`socket()` → `bind()` → `listen()` → `accept()` → `recv()`/`send()` → `close()`",
        "`socket()` → `connect()` → `listen()` → `accept()` → `close()`",
        "`bind()` → `socket()` → `accept()` → `listen()` → `sendto()` → `close()`",
        "`socket()` → `listen()` → `connect()` → `recvfrom()` → `close()`",
      ],
      correctOptionIndex: 0,
      answer:
        "`socket()` → `bind()` → `listen()` → `accept()` → `recv()`/`send()` → `close()`",
      explanation:
        "The server allocates a descriptor (`socket`), binds a local IP:port (`bind`), enters passive listening (`listen`), pops a completed 3-way handshake into a *new* connected descriptor (`accept`), exchanges bytes (`recv`/`send`), and closes.",
    },
    {
      id: "exp-cn-socket-programming-4",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "Why must portable socket programs convert multi-byte port numbers and IPv4 addresses using `htons()` and `htonl()` before placing them in `sockaddr_in`?",
      options: [
        "To compress 32-bit addresses into 16 bits",
        "To convert host byte order (often little-endian on x86/ARM) into standardized big-endian **network byte order**",
        "To encrypt port numbers against passive packet sniffing",
        "To prevent `accept()` from blocking indefinitely",
      ],
      correctOptionIndex: 1,
      answer:
        "To convert host byte order (often little-endian on x86/ARM) into standardized big-endian **network byte order**",
      explanation:
        "TCP/IP headers use big-endian byte order. Without `htons()`/`htonl()` (and `ntohs()`/`ntohl()` on receive), port `80` (`0x0050`) on a little-endian host would be transmitted on the wire as `0x5000` (`20480`).",
    },
    {
      id: "exp-cn-socket-programming-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "When a TCP server invokes `accept(listen_fd, ...)`, what does the returned integer file descriptor represent?",
      options: [
        "The exact same `listen_fd` switched permanently into non-blocking mode",
        "A raw Layer-2 Ethernet socket bypassing IP",
        "A brand-new connected socket representing that specific client 4-tuple while `listen_fd` keeps accepting new clients",
        "The remote client's OS process ID (PID)",
      ],
      correctOptionIndex: 2,
      answer:
        "A brand-new connected socket representing that specific client 4-tuple while `listen_fd` keeps accepting new clients",
      explanation:
        "Separating the listening socket from the returned connected socket lets a server handle thousands of simultaneous client streams concurrently while continuing to accept new incoming SYNs on `listen_fd`.",
    },
    {
      id: "exp-cn-socket-programming-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "In high-concurrency Linux network servers handling 100,000+ idle keep-alive sockets (C10K+ problem), why does `epoll` scale dramatically better than `select()` or `poll()`?",
      options: [
        "`epoll` eliminates TCP handshakes for every connection.",
        "`epoll` automatically spawns one OS kernel thread per socket.",
        "`select()` cannot monitor TCP sockets at all.",
        "`select()`/`poll()` scan the entire descriptor array on every call (`O(n)`), plus `select()` caps `FD_SETSIZE` (often 1,024), whereas `epoll` stores interest in the kernel and returns only ready sockets (`O(ready)`).",
      ],
      correctOptionIndex: 3,
      answer:
        "`select()`/`poll()` scan the entire descriptor array on every call (`O(n)`), plus `select()` caps `FD_SETSIZE` (often 1,024), whereas `epoll` stores interest in the kernel and returns only ready sockets (`O(ready)`).",
      explanation:
        "With `epoll_ctl`, descriptors are registered once in a kernel red-black tree, and `epoll_wait` pops only the events placed on the ready list—avoiding repeated `O(n)` user-to-kernel copies and scans.",
    },
  ],

  // 1 extra MCQ each for the 3 gap concepts (bringing each from 5 → 6 MCQs)
  "cn-gap-lan-overview": [
    {
      id: "exp-cn-gap-lan-overview-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In IEEE 802.3 Ethernet, why is the minimum frame length fixed at **64 bytes (512 bits)** for classic 10 Mbps half-duplex CSMA/CD?",
      options: [
        "Because IPv4 headers are exactly 64 bytes long",
        "So a station is still transmitting its frame when a worst-case collision signal returns after `2 × T_prop` (`T_trans ≥ 2 × T_prop`), guaranteeing reliable collision detection",
        "Because Manchester encoding requires payload sizes to be powers of two",
        "So every Ethernet switch fits the entire frame inside a 48-bit MAC register",
      ],
      correctOptionIndex: 1,
      answer:
        "So a station is still transmitting its frame when a worst-case collision signal returns after `2 × T_prop` (`T_trans ≥ 2 × T_prop`), guaranteeing reliable collision detection",
      explanation:
        "If a sender finishes transmitting before a colliding frame's jam signal returns (`2 × T_prop`), it assumes success and never retransmits. Hence `L_min = 2 × T_prop × B = 512 bits = 64 bytes` at 10 Mbps (51.2 µs slot time).",
    },
  ],

  "cn-gap-token-ring": [
    {
      id: "exp-cn-gap-token-ring-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A 16 Mbps Token Ring carries 1,000-byte frames (`8,000 bits`) over a ring whose total round-trip ring bit-length is `L_ring = 160 bits` with `N = 20` stations. Under **Release After Reception (RAR)**, roughly what is the theoretical maximum ring efficiency `η = 1 / (1 + a + a/N)` where `a = L_ring / L_frame`?",
      options: ["97.9%", "83.3%", "50.0%", "92.5%"],
      correctOptionIndex: 0,
      answer: "97.9%",
      explanation:
        "`a = L_ring / L_frame = 160 / 8,000 = 0.02`. Then `a / N = 0.02 / 20 = 0.001`. Therefore `η = 1 / (1 + 0.02 + 0.001) = 1 / 1.021 ≈ 0.9794 = 97.9%`.",
    },
  ],

  "cn-gap-network-devices": [
    {
      id: "exp-cn-gap-network-devices-6",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "An Ethernet frame arrives at a Layer-2 switch whose **MAC address table** does not yet contain the frame's destination unicast MAC address. What exact action does the switch take?",
      options: [
        "Drops the frame and sends an ICMP Destination Unreachable message back",
        "Forwards the frame only to the default gateway port",
        "Records the source MAC + ingress port, then floods the frame out all other ports in the same VLAN",
        "Converts the frame into an ARP broadcast requesting the destination IP",
      ],
      correctOptionIndex: 2,
      answer:
        "Records the source MAC + ingress port, then floods the frame out all other ports in the same VLAN",
      explanation:
        "Switches always learn from the **source** MAC address. For an unknown unicast destination, they flood within the same VLAN (never back out the ingress port); once the destination replies, its MAC is learned and future frames are forwarded directly.",
    },
  ],
};

export const CN_FORMULAS_PART3: Record<string, CoreCSFormulaItem[]> = {
  "cn-tcp": [
    {
      id: "cn-tcp-effective-throughput",
      name: "TCP Effective Throughput Bound",
      formula: "\\text{Throughput}_{\\text{max}} \\le \\frac{\\min(\\text{cwnd},\\, \\text{rwnd})}{\\text{RTT}}",
      variables:
        "$\\text{cwnd}$: sender congestion window (bits or bytes), $\\text{rwnd}$: receiver advertised window (bits or bytes), $\\text{RTT}$: round-trip time (seconds).",
      conditions:
        "Assumes steady-state flow with negligible loss and window scaled appropriately (RFC 7323 Window Scale if window > 65,535 bytes). Match units (bits/s or bytes/s).",
      derivation:
        "TCP may keep at most $W = \\min(\\text{cwnd}, \\text{rwnd})$ unacknowledged bytes in flight. Because acknowledgments take one $\\text{RTT}$ to return and advance the window, the maximum sustained sending rate is $W / \\text{RTT}$.",
      example:
        "Given $\\text{cwnd} = 50{,}000\\text{ B}$, $\\text{rwnd} = 80{,}000\\text{ B}$, $\\text{RTT} = 50\\text{ ms} = 0.05\\text{ s}$: $W = 50{,}000\\text{ B} = 400{,}000\\text{ bits}$, so $\\text{Throughput} \\le \\frac{400{,}000}{0.05} = 8\\text{ Mbps}$ (1 MB/s).",
      examApplication:
        "Core GATE/SEBI numerical asking why a 100 Mbps link achieves only a few Mbps when `rwnd` is stuck at 64 KB over a high-RTT WAN path.",
    },
    {
      id: "cn-tcp-seq-wraparound",
      name: "TCP 32-Bit Sequence Number Wraparound Time",
      formula: "T_{\\text{wrap}} = \\frac{2^{32}}{B}",
      variables:
        "$2^{32} = 4{,}294{,}967{,}296$: total byte-sequence numbers in a 32-bit TCP Sequence field; $B$: link transmission rate in **bytes/second** ($\\text{bps} / 8$).",
      conditions:
        "Assumes continuous maximum-rate byte streaming without TCP Timestamps (PAWS). If $T_{\\text{wrap}} < \\text{MSL}$, old duplicate segments can alias new sequence numbers.",
      derivation:
        "TCP numbers every payload byte modulo $2^{32}$. Streaming at $B$ bytes/s consumes the entire $2^{32}$-byte space in $2^{32} / B$ seconds before repeating.",
      example:
        "At $1\\text{ Gbps} = 125 \\times 10^6\\text{ B/s}$: $T_{\\text{wrap}} = \\frac{4{,}294{,}967{,}296}{125{,}000{,}000} \\approx 34.36\\text{ s}$. At $10\\text{ Gbps}$: $T_{\\text{wrap}} \\approx 3.44\\text{ s}$ (well below typical 120 s MSL, requiring PAWS).",
      examApplication:
        "Frequent GATE/NET numerical testing byte-vs-bit conversion (`Gbps ÷ 8`) and explaining why RFC 7323 Timestamps/PAWS exist on high-speed networks.",
    },
  ],

  "cn-udp": [
    {
      id: "cn-udp-header-overhead",
      name: "UDP Header Overhead Ratio",
      formula: "\\text{Overhead}_{\\text{UDP}} = \\frac{8}{8 + P} \\times 100\\%",
      variables:
        "$8$: fixed UDP header length in bytes (`SrcPort 2B + DstPort 2B + Length 2B + Checksum 2B`), $P$: UDP application payload size in bytes.",
      conditions:
        "Measures transport-layer UDP overhead only (excludes 20-byte IPv4 / 40-byte IPv6 header and L2 framing). Max $P$ over standard IPv4 is $65{,}535 - 20 - 8 = 65{,}507\\text{ B}$.",
      derivation:
        "Total UDP datagram length is $8 + P$ bytes, of which 8 bytes are control header, giving fraction $8 / (8 + P)$.",
      example:
        "For $P = 32\\text{ B}$ sensor telemetry: $\\frac{8}{8 + 32} = \\frac{8}{40} = 20\\%$. For $P = 1{,}472\\text{ B}$ (full Ethernet MTU): $\\frac{8}{1{,}480} \\approx 0.54\\%$.",
      examApplication:
        "Compares header efficiency of small-packet UDP (VoIP, DNS, IoT) vs TCP (20-byte minimum header).",
    },
    {
      id: "cn-udp-ones-complement-checksum",
      name: "UDP 1's-Complement Checksum",
      formula: "\\text{Checksum} = \\sim\\!\\left(\\sum_{i} w_i \\pmod{2^{16} - 1}\\right)",
      variables:
        "$w_i$: 16-bit big-endian words covering the IP pseudo-header, UDP header (checksum field set to `0`), and UDP payload (padded with one zero byte if odd length). $\\sim$: bitwise 1's complement.",
      conditions:
        "Carries out of bit 15 wrap around and are added back to bit 0 (end-around carry). Optional in IPv4 (`0x0000` means omitted; computed `0x0000` is transmitted as `0xFFFF`); mandatory in IPv6.",
      derivation:
        "The receiver sums all 16-bit words including the transmitted Checksum using end-around carry; if no error occurred, the sum equals `0xFFFF` (all 1s, whose complement is `0x0000`).",
      example:
        "Sum two words `0xE34F + 0x2396 = 0x106E5`. Wrap carry `1`: `0x06E5 + 0x0001 = 0x06E6`. Flip bits (1's complement): `~0x06E6 = 0xF919`. Check at receiver: `0x06E6 + 0xF919 = 0xFFFF` (valid).",
      examApplication:
        "Classic GATE/university numerical testing end-around carry wrapping, pseudo-header inclusion, and why `0xFFFF` represents a computed zero checksum.",
    },
  ],

  "cn-tcp-handshake": [
    {
      id: "cn-tcp-setup-first-request",
      name: "TCP Connection Setup + First Request Latency",
      formula: "T_{\\text{total}} = 2 \\times \\text{RTT} + T_{\\text{trans}}",
      variables:
        "$\\text{RTT}$: round-trip propagation time between client and server; $T_{\\text{trans}} = L / B$: transmission time of the response payload (often negligible for small responses).",
      conditions:
        "Applies to plain TCP + HTTP (no TLS) assuming the client piggybacks the first request on Step 3 (`ACK + GET`) immediately after receiving `SYN-ACK`. Add $+1\\,\\text{RTT}$ for TLS 1.3 or $+2\\,\\text{RTT}$ for TLS 1.2.",
      derivation:
        "Step 1 (`SYN`) + Step 2 (`SYN-ACK`) consume $1\\,\\text{RTT}$. Step 3 (`ACK` + HTTP request) + server response consume a second $1\\,\\text{RTT}$, yielding $2 \\times \\text{RTT}$ total latency.",
      example:
        "With $\\text{RTT} = 60\\text{ ms}$ and negligible $T_{\\text{trans}}$: client receives the first HTTP response bytes at $2 \\times 60 = 120\\text{ ms}$ after sending `SYN` (compared to $180\\text{ ms}$ with TLS 1.3 or $240\\text{ ms}$ with TLS 1.2).",
      examApplication:
        "Direct exam calculation distinguishing pure handshake overhead (`1 RTT`) from time-to-first-HTTP-response (`2 RTT`).",
    },
  ],

  "cn-tcp-termination": [
    {
      id: "cn-tcp-time-wait",
      name: "TCP TIME_WAIT State Duration",
      formula: "T_{\\text{TIME\\_WAIT}} = 2 \\times \\text{MSL}",
      variables:
        "$\\text{MSL}$: Maximum Segment Lifetime — upper bound on how long any TCP segment may linger in the network (RFC 9293 suggests 2 minutes; Linux hard-codes `TIME_WAIT` to 60 s, i.e., `MSL = 30 s`).",
      conditions:
        "Entered by the active closer (the host sending the first `FIN`) immediately after transmitting the final `ACK` (or both peers during a simultaneous close).",
      derivation:
        "Worst case: the final `ACK` is lost (up to $1\\,\\text{MSL}$), and the peer's retransmitted `FIN` arrives up to $1\\,\\text{MSL}$ later. Waiting $2 \\times \\text{MSL}$ guarantees both directions are drained of stray duplicate segments before the 4-tuple is reused.",
      example:
        "If $\\text{MSL} = 30\\text{ s}$, $T_{\\text{TIME\\_WAIT}} = 2 \\times 30 = 60\\text{ s}$. On a server opening 10,000 short-lived outbound connections/s to one destination, $\\approx 600{,}000$ sockets would pile up—far exceeding 64,511 ephemeral ports unless keep-alive pooling is enabled.",
      examApplication:
        "Frequently tested alongside the two exact reasons for `2 × MSL`, port exhaustion debugging, and `SO_REUSEADDR`.",
    },
  ],

  "cn-flow-control": [
    {
      id: "cn-sliding-window-efficiency",
      name: "Sliding Window Protocol Efficiency",
      formula: "\\eta = \\min\\!\\left(1,\\; \\frac{W_s}{1 + 2a}\\right), \\quad a = \\frac{T_{\\text{prop}}}{T_{\\text{trans}}}",
      variables:
        "$W_s$: sender window size (frames); $a = T_{\\text{prop}} / T_{\\text{trans}}$: propagation-to-transmission delay ratio, where $T_{\\text{prop}} = d / v$ and $T_{\\text{trans}} = L / B$.",
      conditions:
        "Assumes error-free channel and negligible ACK transmission/processing time. For Stop-and-Wait, set $W_s = 1$ to get $\\eta = 1 / (1 + 2a)$. For 100% utilization, require $W_s \\ge 1 + 2a$.",
      derivation:
        "During one round-trip cycle of duration $T_{\\text{trans}} + 2 T_{\\text{prop}} = T_{\\text{trans}}(1 + 2a)$, the sender can push at most $W_s$ frames (spending $W_s \\cdot T_{\\text{trans}}$ busy time), capped at 100% when the pipe stays completely full.",
      example:
        "Given $T_{\\text{trans}} = 2\\text{ ms}$, $T_{\\text{prop}} = 9\\text{ ms}$ ($a = 4.5$, $1 + 2a = 10$), and $W_s = 7$: $\\eta = \\min(1, 7 / 10) = 70\\%$. Increasing $W_s$ to $\\ge 10$ reaches 100%.",
      examApplication:
        "Arguably the single highest-frequency Computer Networks numerical formula in GATE CS, UGC-NET, and SEBI IT.",
    },
    {
      id: "cn-gbn-max-window",
      name: "Go-Back-N (GBN) Maximum Sender Window",
      formula: "W_s \\le 2^k - 1, \\quad W_r = 1",
      variables:
        "$k$: number of bits in the frame sequence number field; $W_s$: sender window size; $W_r$: receiver window size (always 1 in GBN).",
      conditions:
        "Required to avoid sequence-number wraparound ambiguity when an entire window of ACKs is lost and the sender retransmits from frame `0`.",
      derivation:
        "If $W_s = 2^k$, losing all $2^k$ ACKs makes a retransmitted frame `0` indistinguishable from the receiver's newly expected frame `0` after wrapping around. Enforcing $W_s + W_r \\le 2^k$ with $W_r = 1$ yields $W_s \\le 2^k - 1$.",
      example:
        "With a 3-bit sequence number ($k = 3$): $W_s \\le 2^3 - 1 = 7$ frames (`0..6` in flight at once) and $W_r = 1$.",
      examApplication:
        "Direct MCQ trap checking whether students remember the `- 1` vs `2^{k-1}` and minimum bits $k = \\lceil \\log_2(1 + 2a + 1) \\rceil$ for 100% utilization.",
    },
    {
      id: "cn-sr-max-window",
      name: "Selective Repeat (SR) Maximum Window",
      formula: "W_s = W_r \\le 2^{k-1}",
      variables:
        "$k$: bits in the sequence number field; $W_s$: sender window size; $W_r$: receiver buffer window size.",
      conditions:
        "General safety invariant is $W_s + W_r \\le 2^k$. Setting equal sender and receiver windows ($W_s = W_r$) gives $2^{k-1}$.",
      derivation:
        "The receiver window advances upon accepting out-of-order frames. To ensure the old sender window range and the newly shifted receiver window range never overlap in mod-$2^k$ space, their combined span cannot exceed $2^k$.",
      example:
        "With $k = 4$ bits ($2^4 = 16$ sequence numbers): $W_s = W_r \\le 2^{4-1} = 8$ frames. (Contrast with GBN's $W_s \\le 15, W_r = 1$.)",
      examApplication:
        "Appears repeatedly in GATE CS asking for minimum sequence-number bits $k = \\lceil \\log_2(2 \\cdot W_{\\text{opt}}) \\rceil$ to achieve 100% utilization in SR.",
    },
  ],

  "cn-congestion-control": [
    {
      id: "cn-cc-slow-start",
      name: "TCP Slow Start Exponential Growth",
      formula: "\\text{cwnd}(t) = 2^t \\cdot \\text{MSS}",
      variables:
        "$t$: elapsed round-trip times (RTTs) since Slow Start began (starting at `cwnd = 1 MSS`); $\\text{MSS}$: Maximum Segment Size.",
      conditions:
        "Holds while $\\text{cwnd} < \\text{ssthresh}$ and no packet loss occurs (ignoring delayed ACKs, which slow growth slightly to $\\approx 1.5^t$).",
      derivation:
        "Each ACK increases `cwnd` by $+1\\,\\text{MSS}$. Since all segments in the current window are ACKed within 1 RTT, `cwnd` doubles every RTT.",
      example:
        "Starting at $\\text{cwnd} = 1\\,\\text{MSS}$ with $\\text{ssthresh} = 32\\,\\text{MSS}$: after $t = 4$ RTTs, $\\text{cwnd} = 2^4 = 16\\,\\text{MSS}$; at $t = 5$, it reaches `32 MSS` and switches to linear Congestion Avoidance.",
      examApplication:
        "Standard multi-RTT tracing question combining Slow Start doubling up to `ssthresh` followed by linear `+1 MSS/RTT` growth.",
    },
    {
      id: "cn-cc-aimd-linear",
      name: "AIMD Congestion Avoidance Linear Growth",
      formula: "\\text{cwnd}_{\\text{new}} = \\text{cwnd} + \\text{MSS} \\cdot \\frac{\\text{MSS}}{\\text{cwnd}} \\;\\;\\left(\\approx +\\frac{\\text{MSS}}{\\text{RTT}}\\text{ per unit time}\\right)",
      variables:
        "$\\text{cwnd}$: current congestion window (bytes), $\\text{MSS}$: Maximum Segment Size (bytes), $\\text{RTT}$: round-trip time (seconds).",
      conditions:
        "Active when $\\text{cwnd} \\ge \\text{ssthresh}$ during steady-state Congestion Avoidance (additive increase phase of AIMD).",
      derivation:
        "Roughly $\\text{cwnd} / \\text{MSS}$ ACKs arrive each RTT. Adding $\\text{MSS}^2 / \\text{cwnd}$ bytes per ACK totals $\\approx +1\\,\\text{MSS}$ per RTT (a rate of $+\\text{MSS}/\\text{RTT}$ bytes/s).",
      example:
        "At $\\text{cwnd} = 10\\,\\text{MSS}$ (`MSS = 1 KB`), each ACK adds `1/10 MSS = 100 B`; after 10 ACKs (1 RTT), `cwnd` reaches `11 MSS`.",
      examApplication:
        "Exam questions ask for `cwnd` $n$ RTTs after entering Congestion Avoidance or the exact per-ACK increment formula.",
    },
    {
      id: "cn-cc-reno-fast-recovery",
      name: "TCP Reno Multiplicative Decrease (Fast Recovery vs RTO)",
      formula: "\\text{ssthresh} = \\frac{\\text{cwnd}}{2}, \\quad \\text{cwnd}_{\\text{next}} = \\begin{cases} \\text{ssthresh} + 3\\,\\text{MSS} & \\text{(3 dup ACKs)} \\\\ 1\\,\\text{MSS} & \\text{(RTO timeout)} \\end{cases}",
      variables:
        "$\\text{cwnd}$: congestion window at the moment loss is detected; $\\text{ssthresh}$: updated slow-start threshold (floor $2\\,\\text{MSS}$ in RFC 5681).",
      conditions:
        "Applies to **TCP Reno**. In **TCP Tahoe**, *both* 3 duplicate ACKs and RTO timeout reset $\\text{cwnd} = 1\\,\\text{MSS}$ (no Fast Recovery).",
      derivation:
        "3 duplicate ACKs prove subsequent packets still traverse the network, warranting a gentle halving (multiplicative decrease). An RTO timeout signals severe congestion, forcing a full reset to `1 MSS`.",
      example:
        "If `cwnd = 16 KB` (`MSS = 1 KB`) and 3 duplicate ACKs arrive: Reno sets `ssthresh = 8 KB` and enters Fast Recovery (deflating to `8 KB` once the recovery ACK arrives). On RTO, Reno sets `ssthresh = 8 KB` and `cwnd = 1 KB`.",
      examApplication:
        "Classic GATE CS comparison tracing `cwnd` round-by-round across Tahoe vs Reno on duplicate ACKs vs timeouts.",
    },
    {
      id: "cn-cc-mathis-throughput",
      name: "Mathis Steady-State TCP Throughput Formula",
      formula: "\\text{Throughput} \\approx \\frac{1.22 \\cdot \\text{MSS}}{\\text{RTT} \\cdot \\sqrt{p}}",
      variables:
        "$\\text{MSS}$: Maximum Segment Size (bits for bps, bytes for B/s), $\\text{RTT}$: round-trip time (seconds), $p$: random packet loss probability ($0 < p \\le 1$).",
      conditions:
        "Valid for TCP Reno in Congestion Avoidance with low-to-moderate independent loss ($p \\lesssim 0.05$) and no receiver-window (`rwnd`) cap.",
      derivation:
        "In a sawtooth cycle peaking at $W$ and halving to $W/2$, average rate is $\\frac{3}{4} W / \\text{RTT}$ while $\\frac{3}{8} W^2$ packets are sent per loss ($p = \\frac{8}{3 W^2}$), giving $W = \\sqrt{8/(3p)}$ and constant $\\frac{3}{4}\\sqrt{8/3} = \\sqrt{3/2} \\approx 1.22$.",
      example:
        "With $\\text{MSS} = 1{,}000\\text{ B} = 8{,}000\\text{ bits}$, $\\text{RTT} = 0.1\\text{ s}$, $p = 0.01$ ($\\sqrt{p} = 0.1$): $\\frac{1.22 \\times 8{,}000}{0.1 \\times 0.1} = 976{,}000\\text{ bps} = 976\\text{ kbps}$.",
      examApplication:
        "Highlights why quadrupling packet loss halves TCP throughput and why long-distance (high-RTT) TCP connections collapse under even 1% loss.",
    },
  ],

  "cn-http": [
    {
      id: "cn-http-non-persistent-vs-persistent",
      name: "Non-Persistent vs Persistent HTTP Fetch Latency",
      formula: "T_{\\text{non-pers}} = 2\\cdot\\text{RTT}\\cdot(1 + N), \\qquad T_{\\text{pers}} = 2\\cdot\\text{RTT} + N\\cdot\\text{RTT}",
      variables:
        "$N$: number of embedded objects referenced by the base HTML page (so $1 + N$ total objects); $\\text{RTT}$: round-trip time to the origin server.",
      conditions:
        "Assumes one serial TCP connection, same origin server, HTTP/1.x without pipelining, and negligible object transmission time. With persistent **pipelining**, all $N$ embedded objects take just $1\\,\\text{RTT}$ total ($T_{\\text{pipelined}} = 3\\,\\text{RTT}$).",
      derivation:
        "Non-persistent HTTP opens a separate TCP handshake ($1\\,\\text{RTT}$) plus object request ($1\\,\\text{RTT}$) for every single file: $2(1 + N)\\,\\text{RTT}$. Persistent HTTP pays the handshake only once ($1\\,\\text{RTT}$), fetches HTML ($1\\,\\text{RTT}$), then fetches $N$ objects serially ($N\\,\\text{RTT}$).",
      example:
        "For 1 HTML + $N = 4$ images and $\\text{RTT} = 50\\text{ ms}$: non-persistent takes $2 \\times 50 \\times 5 = 500\\text{ ms}$ (`10 RTT`); persistent non-pipelined takes $2(50) + 4(50) = 300\\text{ ms}$ (`6 RTT`); pipelined takes $3 \\times 50 = 150\\text{ ms}$ (`3 RTT`).",
      examApplication:
        "Very common numerical in GATE CS and SEBI IT; watch whether the prompt says 'with $N$ images' (total $1+N$) vs '$N$ total objects'.",
    },
  ],

  "cn-https": [
    {
      id: "cn-https-tls-handshake-overhead",
      name: "HTTPS Handshake Overhead: TLS 1.2 vs TLS 1.3",
      formula: "T_{\\text{TLS1.2}} = 2\\,\\text{RTT} \\;(4\\,\\text{RTT total}), \\qquad T_{\\text{TLS1.3}} = 1\\,\\text{RTT} \\;(3\\,\\text{RTT total})",
      variables:
        "TLS handshake overhead measured **after** TCP 3-way handshake; total cold HTTPS latency adds $+1\\,\\text{RTT}$ for TCP setup and $+1\\,\\text{RTT}$ for the first HTTP request/response.",
      conditions:
        "Full fresh handshake (no session resumption). TLS 1.3 supports optional `0-RTT` resumption for idempotent requests only (replay risk). Over QUIC/HTTP/3, transport + TLS 1.3 merge into `1 RTT` total setup.",
      derivation:
        "TLS 1.2 needs two exchanges (`ClientHello`/`ServerHello+Cert`, then `ClientKeyExchange+Finished`/`ServerFinished`). TLS 1.3 embeds the client's ECDHE key share right inside `ClientHello`, collapsing negotiation to 1 RTT.",
      example:
        "At $\\text{RTT} = 80\\text{ ms}$: cold HTTPS over TLS 1.2 needs $4 \\times 80 = 320\\text{ ms}$ to first response bytes, while TLS 1.3 finishes in $3 \\times 80 = 240\\text{ ms}$ (saving 80 ms per fresh connection).",
      examApplication:
        "Frequently asked directly in networking/security MCQs comparing TLS 1.2 (2-RTT), TLS 1.3 (1-RTT / 0-RTT), and QUIC combined handshakes.",
    },
  ],

  "cn-tls-ssl": [
    {
      id: "cn-tls-ssl-handshake-overhead",
      name: "TLS 1.2 vs TLS 1.3 Handshake Round Trips",
      formula: "T_{\\text{TLS 1.2}} = 2\\,\\text{RTT}, \\qquad T_{\\text{TLS 1.3}} = 1\\,\\text{RTT} \\;\\;(\\text{resumed: } 0\\text{-RTT})",
      variables:
        "$\\text{RTT}$: round-trip time between client and server, excluding the preceding TCP 3-way handshake (`+1 RTT`).",
      conditions:
        "Applies to full cryptographic handshakes using ephemeral Diffie-Hellman (ECDHE/DHE). `0-RTT` early data requires a pre-shared key (PSK) ticket from a prior session and is vulnerable to replay.",
      derivation:
        "TLS 1.3 eliminates separate key-exchange and `ChangeCipherSpec` flights by guessing the preferred DH group and sending `key_share` inside the initial `ClientHello`.",
      example:
        "On a transatlantic link with $\\text{RTT} = 100\\text{ ms}$, upgrading TLS 1.2 → 1.3 cuts pure handshake delay from $200\\text{ ms}$ to $100\\text{ ms}$ (and cuts total TCP + TLS setup from $300\\text{ ms}$ to $200\\text{ ms}$).",
      examApplication:
        "Core security-protocol exam comparison alongside mandatory PFS and AEAD-only cipher suites in TLS 1.3.",
    },
  ],

  "cn-nat": [
    {
      id: "cn-nat-pat-max-sessions",
      name: "Maximum Concurrent PAT (NAPT) Sessions per IP & Destination",
      formula: "N_{\\text{PAT}} \\approx 65{,}535 - 1{,}024 = 64{,}511\\text{ sessions}",
      variables:
        "$65{,}535$: maximum 16-bit TCP/UDP port number (`0..65535`); $1{,}024$: reserved well-known system ports (`0..1023`).",
      conditions:
        "Upper bound **per** `(public IP, L4 protocol, remote IP, remote port)` 5-tuple. Distinct remote destinations can reuse the same translated source port; real OS/cloud NAT gateways often use smaller ephemeral pools (e.g., Linux `32768..60999` or IANA `49152..65535`).",
      derivation:
        "PAT distinguishes concurrent internal hosts sharing one public IP by assigning a unique translated source port from the non-well-known 16-bit space (`1024..65535`).",
      example:
        "With 1 public IP connecting to a single HTTPS API (`203.0.113.10:443`), PAT theoretically sustains ~`64,511` concurrent TCP flows (adding a 2nd public IP doubles capacity to ~`129,022`).",
      examApplication:
        "Classic cloud/networking exam item contrasting Dynamic NAT (capped at pool size $k$ public IPs) with PAT/Overload (~64k ports per public IP per destination).",
    },
  ],

  "cn-gap-token-ring": [
    {
      id: "cn-tr-ring-bit-length",
      name: "Bits on Token Ring (Ring Bit-Length)",
      formula: "L_{\\text{ring}} = \\left(\\frac{d}{v}\\right) \\cdot B + N \\cdot D",
      variables:
        "$d$: ring cable circumference (m), $v$: signal propagation velocity (m/s, typically $2 \\times 10^8\\text{ m/s}$), $B$: ring data rate (bps), $N$: number of active stations, $D$: per-station repeater bit delay (typically 1 bit).",
      conditions:
        "If $L_{\\text{ring}} < 24$ bits (the 3-byte free token size), the Active Monitor must insert $24 - L_{\\text{ring}}$ padding bits. Total ring latency in seconds is $T_{\\text{ring}} = L_{\\text{ring}} / B$.",
      derivation:
        "Bits stored on the ring equal the bits propagating in flight along the wire $(d/v)\\cdot B$ plus the bits buffered across all station repeaters $N \\cdot D$.",
      example:
        "For $d = 1{,}000\\text{ m}$, $v = 2 \\times 10^8\\text{ m/s}$, $B = 16\\text{ Mbps}$, $N = 40$, $D = 1\\text{ bit}$: $L_{\\text{ring}} = (5 \\times 10^{-6})(16 \\times 10^6) + 40 = 80 + 40 = 120\\text{ bits}$ ($T_{\\text{ring}} = 7.5\\,\\mu\\text{s}$).",
      examApplication:
        "Direct GATE/SEBI Token Ring numerical testing unit conversions (`Mbps`, `km`) and the 24-bit Active Monitor minimum buffer check.",
    },
    {
      id: "cn-tr-efficiency",
      name: "Token Ring Channel Efficiency",
      formula: "\\eta_{\\text{RAR}} = \\frac{1}{1 + a + a/N}, \\qquad \\eta_{\\text{RAT}} = \\frac{1}{1 + a/N} \\;\\;\\left(a = \\frac{L_{\\text{ring}}}{L_{\\text{frame}}}\\right)",
      variables:
        "$a = T_{\\text{ring}} / T_{\\text{trans}} = L_{\\text{ring}} / L_{\\text{frame}}$: normalized ring propagation delay; $N$: number of active stations.",
      conditions:
        "**RAR** = Release After Reception (classic 4 Mbps Token Ring waits until the frame returns before releasing the token). **RAT** = Release After Transmission / Early Token Release (16 Mbps releases the free token immediately after the last frame bit).",
      derivation:
        "Per frame sent ($T_{\\text{trans}}$), RAR spends $T_{\\text{ring}}$ waiting for the frame return plus an average walk time $T_{\\text{ring}}/N$ to the next station; RAT drops the $T_{\\text{ring}}$ wait term, keeping only $T_{\\text{ring}}/N$.",
      example:
        "For $L_{\\text{ring}} = 160\\text{ bits}$, $L_{\\text{frame}} = 8{,}000\\text{ bits}$ ($a = 0.02$), $N = 20$: $\\eta_{\\text{RAR}} = \\frac{1}{1 + 0.02 + 0.001} \\approx 97.9\\%$, while $\\eta_{\\text{RAT}} = \\frac{1}{1 + 0.001} \\approx 99.9\\%$.",
      examApplication:
        "Frequently asked GATE CS efficiency comparison explaining why Early Token Release matters most when $a$ is large (high bit rate or long ring).",
    },
  ],

  "cn-gap-network-devices": [
    {
      id: "cn-devices-domain-counting",
      name: "Collision & Broadcast Domain Counting Rules",
      formula: "\\text{CD} = \\sum_{i \\in \\{\\text{L2/L3 ports}\\}} \\text{active}_i, \\qquad \\text{BD} = \\text{active L3 interfaces} \\;(+\\text{ extra VLANs})",
      variables:
        "$\\text{CD}$: total Collision Domains; $\\text{BD}$: total Broadcast Domains across a flat/routed topology containing Repeaters/Hubs (L1), Bridges/Switches (L2), and Routers (L3).",
      conditions:
        "L1 devices (Repeater, Hub) add `0` new CDs and `0` new BDs. Each active port of an L2 Switch/Bridge creates a separate CD while keeping all ports in `1` BD (unless partitioned by VLANs). Each active Router interface splits **both** CD and BD.",
      derivation:
        "Repeaters regenerate bits indiscriminately; L2 devices filter by MAC (isolating collisions per port) but flood L2 broadcasts (`FF:FF:FF:FF:FF:FF`); L3 routers terminate L2 broadcasts completely.",
      example:
        "1 Router (`fa0/0`, `fa0/1`) → `fa0/0` to a Switch with 4 active host/hub links + `fa0/1` to a Bridge with 1 host and 1 Hub: $\\text{BD} = 2$ (two router interfaces); $\\text{CD} = (1 + 4) + (1 + 1) = 7$ distinct collision segments.",
      examApplication:
        "Guaranteed staple diagram MCQ in SEBI IT, RBI IT, and GATE CS—always count edges separated by L2/L3 ports and never increment counts for hubs or repeaters.",
    },
  ],
};
