import { SDVisualDiagram } from "@/types";

export const sdRichVisualsPart2: Record<string, SDVisualDiagram[]> = {
  // =========================================================================
  // 5. MESSAGE QUEUES & EVENT-DRIVEN ARCHITECTURE (6)
  // =========================================================================
  "hld-queue-1": [
    {
      kind: "dual-topology",
      title: "Message Queue (RabbitMQ) vs Append-Only Event Log (Kafka)",
      subtitle: "Smart Broker deleting delivered messages vs Partitioned Log replayed by offsets",
      leftPanel: {
        label: "RabbitMQ (Task Queue)",
        badge: "Push & Delete",
        tone: "warn",
        nodes: [
          { id: "ex", label: "Topic Exchange", sub: "Routing Keys", shape: "shield", x: 65, y: 112 },
          { id: "q", label: "Task Queue", sub: "Deletes on ACK", shape: "queue", x: 185, y: 112 },
          { id: "w", label: "Worker Pool", sub: "Per-Msg Retry", shape: "server", x: 305, y: 112 },
        ],
        edges: [
          { from: "ex", to: "q", label: "Route Key", tone: "warn" },
          { from: "q", to: "w", label: "Push + ACK", tone: "success" },
        ],
        caption: "Best for complex routing exchanges & per-message task retries.",
      },
      rightPanel: {
        label: "Apache Kafka (Event Log)",
        badge: "Pull + Replay",
        tone: "success",
        nodes: [
          { id: "p", label: "Event Topic", sub: "Partition Log", shape: "queue", x: 65, y: 112 },
          { id: "g1", label: "Billing Grp", sub: "Offset = 940", shape: "server", x: 245, y: 50 },
          { id: "g2", label: "Audit Grp", sub: "Replay Day 1", shape: "db", x: 245, y: 165 },
        ],
        edges: [
          { from: "p", to: "g1", label: "Pull Batch", tone: "success" },
          { from: "p", to: "g2", label: "Independent", dashed: true, tone: "accent" },
        ],
        caption: "Best for multi-consumer event streaming, replay & millions/sec.",
      },
    },
  ],

  "hld-atomic-msg-ordering": [
    {
      kind: "topology",
      title: "Per-Entity Partition Key Ordering in Kafka",
      subtitle: "All events with the same Partition Key land on the same partition in strict FIFO order",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "p", label: "Order Producer", sub: "key = order_42", shape: "server", x: 115, y: 165, tone: "accent" },
        { id: "p0", label: "Partition 0", sub: "ord_19, ord_71", shape: "queue", x: 410, y: 75, tone: "neutral" },
        { id: "p1", label: "Partition 1", sub: "Create->Pay->Ship", shape: "queue", x: 410, y: 245, tone: "success" },
        { id: "c1", label: "Consumer 1", sub: "1 thread / part", shape: "server", x: 685, y: 245, tone: "success" },
      ],
      edges: [
        { from: "p", to: "p0", label: "Other keys", dashed: true, tone: "neutral" },
        { from: "p", to: "p1", label: "hash(order_42) = 1", tone: "success" },
        { from: "p1", to: "c1", label: "Strict FIFO", tone: "success" },
      ],
    },
  ],

  "hld-queue-2": [
    {
      kind: "sequence",
      title: "Delivery Semantics: At-Most-Once vs At-Least-Once (+ Idempotency)",
      subtitle: "When a consumer commits its Kafka offset decides whether crashes lose or duplicate events",
      actors: ["Kafka Log", "Worker Pod", "Payment DB"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Poll Offset #84", note: "At-Most-Once commits offset BEFORE work", tone: "warn" },
        { step: 2, from: 1, to: 0, label: "At-Most: Crash Drops #84!", note: "Early commit causes permanent message loss on crash", tone: "danger" },
        { step: 3, from: 1, to: 2, label: "At-Least: DB TX + Idemp Key", note: "Persist UNIQUE(event_id) before committing offset", tone: "success" },
        { step: 4, from: 1, to: 0, label: "Commit Offset After TX", note: "Restart retries are safely deduplicated in DB", tone: "success", dashed: true },
      ],
    },
  ],

  "hld-queue-4": [
    {
      kind: "resolution-flow",
      title: "Idempotent API & Consumer Request Flow",
      subtitle: "Repeated retries with the same Idempotency-Key return the saved result without re-charging",
      steps: [
        { step: 1, actorIcon: "📱", actorLabel: "Client Retry", actorSub: "Header Key: k9", actionTitle: "POST /charges (Key: k9)", edgeToNextLabel: "Check key store" },
        { step: 2, actorIcon: "🔑", actorLabel: "Idempotency DB", actorSub: "UNIQUE(key)", actionTitle: "Key Already Processed?", edgeToNextLabel: "First attempt -> Charge" },
        { step: 3, actorIcon: "💳", actorLabel: "Payment + DB", actorSub: "Atomic Commit", actionTitle: "Charge & Save Response", edgeToNextLabel: "Store saved result" },
        { step: 4, actorIcon: "✅", actorLabel: "HTTP 200 OK", actorSub: "Safe Result", actionTitle: "Return Response" },
      ],
      bypassPaths: [
        { fromStep: 2, toStep: 4, label: "Duplicate -> Return Saved", tone: "success" },
      ],
    },
  ],

  "hld-queue-6": [
    {
      kind: "topology",
      title: "Retry Topics, Exponential Backoff & Dead Letter Queue (DLQ)",
      subtitle: "Isolate poison-pill messages so valid events never stall behind broken records",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "main", label: "Main Topic", sub: "Incoming stream", shape: "queue", x: 115, y: 165, tone: "accent" },
        { id: "wrk", label: "Worker", sub: "Fails 5xx / JSON", shape: "server", x: 375, y: 165, tone: "warn" },
        { id: "ret", label: "Retry Topic", sub: "10s -> 1m -> 5m", shape: "queue", x: 660, y: 75, tone: "warn" },
        { id: "dlq", label: "Dead Letter Q", sub: "Alert + Ops Fix", shape: "shield", x: 660, y: 245, tone: "danger" },
      ],
      edges: [
        { from: "main", to: "wrk", label: "Poll batch", tone: "accent" },
        { from: "wrk", to: "ret", label: "Transient < N", tone: "warn" },
        { from: "wrk", to: "dlq", label: "Poison pill -> DLQ", tone: "danger" },
      ],
    },
  ],

  "hld-queue-5": [
    {
      kind: "sequence",
      title: "Distributed Tracing Context Across Microservices & Kafka",
      subtitle: "Propagate W3C traceparent header over HTTP and Kafka record headers",
      actors: ["API Gateway", "Order Service", "Kafka Log", "Inventory Worker"],
      messages: [
        { step: 1, from: 0, to: 1, label: "HTTP + traceparent: abc9-span1", note: "Root span generated at edge", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Produce + Header traceparent", note: "Trace survives async Kafka hop", tone: "success" },
        { step: 3, from: 2, to: 3, label: "Consumer Starts Child span3", note: "All 3 hops correlate in Jaeger/Tempo", tone: "warn" },
      ],
    },
  ],

  // =========================================================================
  // 6. DISTRIBUTED SYSTEMS
  // =========================================================================
  "hld-atomic-cap": [
    {
      kind: "topology",
      title: "CAP Theorem: Partition Split Forces CP vs AP Choice",
      subtitle: "Press Play to trace how a fiber split forces nodes to either reject writes (CP) or diverge (AP)",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "nA", label: "Node A (Side 1)", sub: "Primary Cluster", shape: "db", x: 135, y: 165, tone: "accent" },
        { id: "cp", label: "CP Mode", sub: "Reject B writes", shape: "shield", x: 400, y: 68, tone: "accent" },
        { id: "ap", label: "AP Mode", sub: "Serve & merge", shape: "cache", x: 400, y: 262, tone: "success" },
        { id: "nB", label: "Node B (Split)", sub: "Isolated by P", shape: "db", x: 665, y: 165, tone: "danger" },
      ],
      edges: [
        { from: "nA", to: "nB", label: "✕ Fiber Cut (Partition P)", dashed: true, tone: "danger" },
        { from: "nA", to: "cp", label: "Linearizable", tone: "accent" },
        { from: "nB", to: "ap", label: "Available", tone: "success" },
      ],
    },
  ],

  "hld-atomic-pacelc": [
    {
      kind: "topology",
      title: "PACELC Decision Tree (Partition P vs Else Normal E)",
      subtitle: "Press Play to compare failure-time (PA vs PC) and normal-operation latency (EL vs EC)",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "in", label: "Incoming Write", sub: "Cluster Check", shape: "client", x: 115, y: 165, tone: "accent" },
        { id: "p", label: "If Partition (P)", sub: "CAP Split!", shape: "shield", x: 390, y: 75, tone: "danger" },
        { id: "e", label: "Else Healthy (E)", sub: "99.9% Uptime", shape: "server", x: 390, y: 250, tone: "success" },
        { id: "capOut", label: "PA vs PC", sub: "Dynamo vs Spanner", shape: "db", x: 665, y: 75, tone: "warn" },
        { id: "latOut", label: "EL vs EC", sub: "Fast vs Quorum ACK", shape: "cache", x: 665, y: 250, tone: "accent" },
      ],
      edges: [
        { from: "in", to: "p", label: "Network Split", dashed: true, tone: "danger" },
        { from: "p", to: "capOut", label: "Trade A vs C", tone: "warn" },
        { from: "in", to: "e", label: "Healthy Cluster", tone: "success" },
        { from: "e", to: "latOut", label: "Trade Latency vs C", tone: "accent" },
      ],
    },
  ],

  "dist-cap-2": [
    {
      kind: "topology",
      title: "Raft Quorum Consensus & Leader Heartbeats",
      subtitle: "Majority quorum (3 of 5) prevents isolated minority nodes from committing diverging writes",
      viewBoxWidth: 800,
      viewBoxHeight: 350,
      nodes: [
        { id: "l", label: "Raft Leader", sub: "Term 4 (3/5)", shape: "server", x: 140, y: 175, tone: "success" },
        { id: "f1", label: "Follower 1", sub: "Ack OK", shape: "db", x: 635, y: 55, tone: "success" },
        { id: "f2", label: "Follower 2", sub: "Ack OK", shape: "db", x: 635, y: 175, tone: "success" },
        { id: "iso", label: "Minority Node", sub: "Rejected (2<3)", shape: "db", x: 635, y: 290, tone: "danger" },
      ],
      edges: [
        { from: "l", to: "f1", label: "AppendEntries", tone: "success" },
        { from: "l", to: "f2", label: "Majority Commit", tone: "success" },
        { from: "l", to: "iso", label: "✕ Cannot commit", dashed: true, tone: "danger" },
      ],
    },
  ],

  "dist-cap-3": [
    {
      kind: "sequence",
      title: "ZooKeeper / etcd Ephemeral Lease Leader Election",
      subtitle: "Herd-free predecessor watch promotes standby cleanly when leader crashes",
      actors: ["Node A (Leader)", "ZooKeeper / etcd", "Node B (Follower)"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Create /leader/ephem-001", note: "Lowest sequence becomes Leader", tone: "success" },
        { step: 2, from: 2, to: 1, label: "Create -002 + Watch -001", note: "Watches predecessor only (no herd)", tone: "accent" },
        { step: 3, from: 1, to: 2, label: "A Crashes -> Watch Fires!", note: "Node B promotes safely", tone: "warn" },
      ],
    },
  ],

  "dist-cap-4": [
    {
      kind: "topology",
      title: "Dynamo Quorum Overlap (N=3, W=2, R=2 -> R + W > N)",
      subtitle: "At least 1 replica overlaps between every write quorum and read quorum",
      viewBoxWidth: 800,
      viewBoxHeight: 350,
      nodes: [
        { id: "coord", label: "Coordinator", shape: "shield", x: 130, y: 175, tone: "accent" },
        { id: "n1", label: "Node 1", sub: "Write + Read", shape: "db", x: 635, y: 55, tone: "accent" },
        { id: "n2", label: "Node 2 (Overlap)", sub: "Holds Latest v5", shape: "db", x: 635, y: 175, tone: "success" },
        { id: "n3", label: "Node 3", sub: "Stale v4 Repaired", shape: "db", x: 635, y: 290, tone: "warn" },
      ],
      edges: [
        { from: "coord", to: "n1", label: "W=2 commit", tone: "accent" },
        { from: "coord", to: "n2", label: "Overlap node", tone: "success" },
        { from: "coord", to: "n3", label: "Async Read-Repair", dashed: true, tone: "warn" },
      ],
    },
  ],

  "dist-cap-5": [
    {
      kind: "sequence",
      title: "Vector Clocks Detecting Concurrent Write Conflicts",
      subtitle: "Incomparable causal vectors preserve both offline edits instead of silently dropping data",
      actors: ["Replica A", "Replica B", "Client Reader"],
      messages: [
        { step: 1, from: 2, to: 0, label: "Write Item X -> [A:1, B:0]", note: "Increment Replica A counter", tone: "accent" },
        { step: 2, from: 2, to: 1, label: "Concurrent Y -> [A:0, B:1]", note: "Network split blocks sync with A", tone: "warn" },
        { step: 3, from: 0, to: 2, label: "Return Siblings -> Merge X ∪ Y", note: "Neither dominates -> conflict caught!", tone: "success" },
      ],
    },
  ],

  "dist-cap-6": [
    {
      kind: "sequence",
      title: "Google Spanner TrueTime Commit-Wait",
      subtitle: "Bounded GPS/Atomic clock uncertainty (±7ms) enforces global external consistency",
      actors: ["Client", "Spanner Coord", "TrueTime Clock"],
      messages: [
        { step: 1, from: 1, to: 2, label: "TT.now() -> [earliest, latest]", note: "Real time bounded within ±7ms", tone: "accent" },
        { step: 2, from: 1, to: 1, label: "Commit-Wait until real > latest", note: "Ensures later global TX sees timestamp > s", tone: "warn" },
        { step: 3, from: 1, to: 0, label: "Linearizable ACID Commit", note: "Global external consistency", tone: "success" },
      ],
    },
  ],

  "dist-resil-5": [
    {
      kind: "sequence",
      title: "Preventing Split-Brain Locks with Fencing Tokens",
      subtitle: "Storage rejects writes carrying an older monotonic token after a client GC pause",
      actors: ["Client 1", "Lock Service", "Storage Server", "Client 2"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Acquire Lock -> Token = 33", note: "Client 1 enters 15s GC pause!", tone: "warn" },
        { step: 2, from: 3, to: 1, label: "Lease Expires -> Token = 34", note: "Monotonically higher token issued", tone: "success" },
        { step: 3, from: 3, to: 2, label: "Write Data (Token = 34)", note: "Storage records maxToken = 34", tone: "success" },
        { step: 4, from: 0, to: 2, label: "Wakes Up -> Send Token = 33", note: "REJECTED (33 < 34)! Zero corruption", tone: "danger" },
      ],
    },
  ],

  "dist-lock-1": [
    {
      kind: "dual-topology",
      title: "Distributed Locking: Redis Redlock (Best-Effort) vs ZooKeeper (CP)",
      subtitle: "Compare lease-based Redis locks against session-watched ZNode locks + fencing tokens",
      leftPanel: {
        label: "Redis / Redlock (Speed)",
        badge: "Time TTL",
        tone: "warn",
        nodes: [
          { id: "w", label: "Worker #1", sub: "SET NX PX 10s", shape: "server", x: 65, y: 150 },
          { id: "r", label: "Redis Lease", sub: "Expires in 10s", shape: "cache", x: 185, y: 54 },
          { id: "st", label: "Storage DB", sub: "No Fence Token", shape: "db", x: 305, y: 150 },
        ],
        edges: [
          { from: "w", to: "r", label: "1ms Acquire", tone: "warn" },
          { from: "w", to: "st", label: "GC Pause Risk!", tone: "danger" },
        ],
        caption: "Great for deduplication; GC pauses can expire locks without fencing.",
      },
      rightPanel: {
        label: "ZooKeeper / etcd (CP)",
        badge: "CP + Fencing",
        tone: "success",
        nodes: [
          { id: "w", label: "Worker + Lease", sub: "Token #34", shape: "server", x: 65, y: 150 },
          { id: "zk", label: "ZK / etcd CP", sub: "Ephemeral Seq", shape: "shield", x: 185, y: 54 },
          { id: "st", label: "Fenced DB", sub: "Drops Token <34", shape: "db", x: 305, y: 150 },
        ],
        edges: [
          { from: "w", to: "zk", label: "Quorum Lock", tone: "success" },
          { from: "w", to: "st", label: "Verify Token", tone: "success" },
        ],
        caption: "Mandatory when locks protect financial/metadata correctness.",
      },
    },
  ],

  "dist-lock-2": [
    {
      kind: "bit-ring",
      title: "Twitter Snowflake 64-Bit Distributed ID Structure",
      subtitle: "Press Play to inspect every bit segment generating 4,096 sortable IDs/ms per worker",
      mode: "bits",
      segments: [
        { label: "Sign", value: "1 Bit (0)", sub: "Positive signed 64-bit", tone: "accent" },
        { label: "Timestamp", value: "41 Bits", sub: "~69 yrs (ms K-sorted)", tone: "success" },
        { label: "Machine ID", value: "10 Bits", sub: "1,024 generator nodes", tone: "warn" },
        { label: "Sequence", value: "12 Bits", sub: "4,096 IDs/ms/node", tone: "danger" },
      ],
    },
  ],

  "dist-lock-3": [
    {
      kind: "topology",
      title: "CRDT Eventual Convergence Without Central Locks",
      subtitle: "Associative, commutative, idempotent merges converge replicas in any delivery order",
      viewBoxWidth: 780,
      viewBoxHeight: 330,
      nodes: [
        { id: "a", label: "User A", sub: "Insert 'Hello'", shape: "client", x: 135, y: 72, tone: "accent" },
        { id: "b", label: "User B", sub: "Offline '!'", shape: "client", x: 135, y: 245, tone: "warn" },
        { id: "m", label: "CRDT Merge", sub: "'Hello!' Converged", shape: "server", x: 600, y: 158, tone: "success" },
      ],
      edges: [
        { from: "a", to: "m", label: "Delta A", tone: "accent" },
        { from: "b", to: "m", label: "Async Delta B", tone: "warn" },
      ],
      callout: "Merge(A, B) == Merge(B, A): Zero lock waits across offline devices.",
    },
  ],

  "dist-lock-4": [
    {
      kind: "topology",
      title: "Gossip Protocol Peer-to-Peer Membership",
      subtitle: "Press Play to watch heartbeats spread across peers and detect Node 4 failure",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "n1", label: "Node 1", sub: "Heartbeats [1,2,3]", shape: "server", x: 120, y: 165, tone: "success" },
        { id: "n2", label: "Node 2", sub: "Peer", shape: "server", x: 400, y: 68, tone: "accent" },
        { id: "n3", label: "Node 3", sub: "Peer", shape: "server", x: 400, y: 255, tone: "accent" },
        { id: "n4", label: "Node 4", sub: "Suspect Down", shape: "server", x: 680, y: 165, tone: "danger" },
      ],
      edges: [
        { from: "n1", to: "n2", bidirectional: true, label: "Gossip 1s", tone: "success" },
        { from: "n1", to: "n3", bidirectional: true, label: "Gossip 1s", tone: "accent" },
        { from: "n2", to: "n4", dashed: true, label: "Timeout", tone: "danger" },
        { from: "n3", to: "n4", dashed: true, label: "Confirm down", tone: "danger" },
      ],
    },
  ],

  "dist-lock-5": [
    {
      kind: "resolution-flow",
      title: "Sliding Window Counter Rate Limiting via Redis Lua",
      subtitle: "Single atomic script checks quota across previous + current windows",
      steps: [
        { step: 1, actorIcon: "🛡️", actorLabel: "API Gateway", actorSub: "user:42 -> /search", actionTitle: "Extract Client Rate Key", edgeToNextLabel: "Run Lua EVALSHA" },
        { step: 2, actorIcon: "⚡", actorLabel: "Redis Lua SHA", actorSub: "Atomic Single Thread", actionTitle: "Check Sliding Quota", edgeToNextLabel: "count < limit -> allow" },
        { step: 3, actorIcon: "🟢", actorLabel: "Upstream Svc", actorSub: "200 OK", actionTitle: "Forward with Headers" },
      ],
      bypassPaths: [
        { fromStep: 2, toStep: 3, label: "Over Limit -> 429!", tone: "warn" },
      ],
    },
  ],

  "dist-lock-6": [
    {
      kind: "sequence",
      title: "Write Skew Anomaly Prevented by Serializable Snapshot (SSI)",
      subtitle: "Two TXs read the same snapshot invariant and update different rows -> SSI catches it",
      actors: ["Doctor A TX", "DB Snapshot", "Doctor B TX"],
      messages: [
        { step: 1, from: 0, to: 1, label: "SELECT COUNT(on_call) -> 2", note: "Reads initial snapshot", tone: "accent" },
        { step: 2, from: 2, to: 1, label: "SELECT COUNT(on_call) -> 2", note: "Reads identical snapshot", tone: "accent" },
        { step: 3, from: 0, to: 1, label: "UPDATE DocA = false", note: "Passes regular Snapshot Isolation", tone: "warn" },
        { step: 4, from: 2, to: 1, label: "UPDATE DocB -> SSI Aborts B", note: "Detects RW cycle & keeps invariant!", tone: "danger" },
      ],
    },
  ],

  "dist-search-6": [
    {
      kind: "topology",
      title: "Multi-Region Active-Active Replication (EU + US)",
      subtitle: "Local writes complete in <15ms; async WAN replication converges both continents",
      viewBoxWidth: 800,
      viewBoxHeight: 280,
      nodes: [
        { id: "euU", label: "EU User", shape: "client", x: 95, y: 135, tone: "accent" },
        { id: "euDb", label: "EU Primary", sub: "Frankfurt", shape: "db", x: 300, y: 135, tone: "success" },
        { id: "usDb", label: "US Primary", sub: "Virginia", shape: "db", x: 510, y: 135, tone: "success" },
        { id: "usU", label: "US User", shape: "client", x: 705, y: 135, tone: "accent" },
      ],
      edges: [
        { from: "euU", to: "euDb", label: "<15ms", tone: "success" },
        { from: "euDb", to: "usDb", bidirectional: true, dashed: true, label: "Async WAN ~80ms", tone: "warn" },
        { from: "usU", to: "usDb", label: "<15ms", tone: "success" },
      ],
    },
  ],

  "dist-search-1": [
    {
      kind: "bit-ring",
      title: "Inverted Index Mapping Tokens -> Document Posting Lists",
      subtitle: "Press Play to see how multi-keyword search intersects sorted DocID lists",
      mode: "bits",
      segments: [
        { label: "Token: 'distributed'", value: "[Doc 2, 7, 19]", sub: "Sorted posting list", tone: "accent" },
        { label: "Token: 'cache'", value: "[Doc 1, 7, 19]", sub: "Sorted posting list", tone: "success" },
        { label: "AND Intersect", value: "→ [Doc 7, 19]", sub: "Two-pointer merge O(list)", tone: "warn" },
      ],
    },
  ],

  "dist-search-2": [
    {
      kind: "topology",
      title: "Spatial Indexing: 2D Lat/Lng -> 1D H3 Hex Cell + 6 Neighbors",
      subtitle: "Replace slow SQL bounding-box scans with O(1) Redis Set lookups by H3 cell",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "gps", label: "Rider (lat,lng)", shape: "client", x: 115, y: 135, tone: "accent" },
        { id: "h3", label: "Center Hex H3", sub: "drivers:{cell}", shape: "shield", x: 390, y: 135, tone: "success" },
        { id: "ring", label: "6 Neighbors", sub: "kRing(h3, 1)", shape: "cache", x: 665, y: 135, tone: "accent" },
      ],
      edges: [
        { from: "gps", to: "h3", label: "latLngToCell()", tone: "success" },
        { from: "h3", to: "ring", label: "SMEMBERS (7 cells)", tone: "accent" },
      ],
    },
  ],

  "dist-search-4": [
    {
      kind: "bit-ring",
      title: "Bloom Filter k-Hash Bit Array (Zero False Negatives)",
      subtitle: "Press Play to inspect bit slots: any 0 skips the DB; all 1s verifies storage",
      mode: "bits",
      segments: [
        { label: "Bits[0..2]", value: "[ 1 | 0 | 1 ]", sub: "h1('shortX') = 0 (Hit 1)", tone: "accent" },
        { label: "Bits[3..5]", value: "[ 0 | 1 | 1 ]", sub: "h2('shortX') = 3 (Bit=0!)", tone: "danger" },
        { label: "Verdict", value: "Absent 100%", sub: "Zero DB round-trip needed", tone: "success" },
      ],
    },
  ],

  // =========================================================================
  // 7. SECURITY, RELIABILITY, OBSERVABILITY & CLOUD
  // =========================================================================
  "hld-atomic-api-security": [
    {
      kind: "sequence",
      title: "OAuth 2.0 Login + Stateless Gateway JWT Verification",
      subtitle: "Gateway verifies asymmetric RS256 signature locally using cached JWKS public keys",
      actors: ["Client App", "Auth IdP", "API Gateway", "Order Service"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Authenticate (OIDC PKCE)", note: "Issues 15m Access JWT + Refresh Cookie", tone: "accent" },
        { step: 2, from: 0, to: 2, label: "API Call + Bearer JWT", note: "Verifies RS256 signature & scopes locally", tone: "success" },
        { step: 3, from: 2, to: 3, label: "Forward Verified User (sub)", note: "Service checks resource ownership", tone: "success" },
      ],
    },
  ],

  "hld-atomic-ddos": [
    {
      kind: "topology",
      title: "Layered Edge DDoS Scrubbing & Origin Isolation",
      subtitle: "Press Play to see L3/L4 floods & L7 bots dropped at the edge while clean users pass",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "bot", label: "Botnet / Flood", shape: "client", x: 115, y: 75, tone: "danger" },
        { id: "usr", label: "Valid User", shape: "client", x: 115, y: 245, tone: "success" },
        { id: "edge", label: "Anycast Scrub", sub: "SYN + WAF + RL", shape: "shield", x: 400, y: 160, tone: "warn" },
        { id: "orig", label: "VPC Origin", sub: "Edge IP Allowlist", shape: "server", x: 675, y: 245, tone: "success" },
      ],
      edges: [
        { from: "bot", to: "edge", label: "Dropped at Edge", dashed: true, tone: "danger" },
        { from: "usr", to: "edge", label: "Clean HTTPS", tone: "success" },
        { from: "edge", to: "orig", label: "Allowed Only", tone: "success" },
      ],
    },
  ],

  "hld-atomic-encryption-secrets": [
    {
      kind: "topology",
      title: "Envelope Encryption (Cloud KMS + App DEK) & TLS In Transit",
      subtitle: "Encrypt payloads locally with fast Data Keys (DEKs) wrapped by a central KMS Master Key",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "c", label: "Client (TLS 1.3)", shape: "client", x: 115, y: 215, tone: "accent" },
        { id: "kms", label: "KMS / Vault", sub: "Master Key", shape: "shield", x: 390, y: 65, tone: "warn" },
        { id: "app", label: "Service Pod", sub: "Unwraps DEK", shape: "server", x: 390, y: 215, tone: "success" },
        { id: "db", label: "Encrypted DB", sub: "AES-256 Rest", shape: "db", x: 675, y: 215, tone: "accent" },
      ],
      edges: [
        { from: "c", to: "app", label: "HTTPS TLS 1.3", tone: "accent" },
        { from: "kms", to: "app", label: "Unwraps DEK", dashed: true, tone: "warn" },
        { from: "app", to: "db", label: "Ciphertext stored", tone: "success" },
      ],
    },
  ],

  "sd-sec-rel-2": [
    {
      kind: "topology",
      title: "Multi-AZ Synchronicity vs Multi-Region Disaster Recovery",
      subtitle: "Survive AZ blackouts with ~0 data loss and whole-region outages via GeoDNS failover",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "dns", label: "GeoDNS Failover", shape: "cloud", x: 115, y: 165, tone: "accent" },
        { id: "az1", label: "Region A: AZ-1", sub: "Active Primary", shape: "server", x: 395, y: 72, tone: "success" },
        { id: "az2", label: "Region A: AZ-2", sub: "Sync Standby", shape: "db", x: 665, y: 72, tone: "success" },
        { id: "dr", label: "Region B (DR)", sub: "Warm Pilot-Light", shape: "db", x: 470, y: 245, tone: "warn" },
      ],
      edges: [
        { from: "dns", to: "az1", label: "Primary active", tone: "success" },
        { from: "az1", to: "az2", label: "Sync WAL (RPO≈0)", tone: "success" },
        { from: "dns", to: "dr", dashed: true, label: "DR Failover", tone: "warn" },
      ],
    },
  ],

  "dist-resil-3": [
    {
      kind: "bit-ring",
      title: "Disaster Recovery Timeline: RPO (Data Loss) vs RTO (Downtime)",
      subtitle: "Press Play to walk through Backup Window (RPO), Outage T0, and Failover (RTO)",
      mode: "bits",
      segments: [
        { label: "Last Snapshot", value: "T0 - RPO", sub: "Sync AZ -> ~0 RPO", tone: "warn" },
        { label: "Disaster Strikes", value: "Time T0", sub: "Crash / Region blackout", tone: "danger" },
        { label: "Failover Steps", value: "RTO Window", sub: "Promote standby & DNS", tone: "accent" },
        { label: "System Online", value: "T0 + RTO", sub: "Traffic restored", tone: "success" },
      ],
    },
  ],

  "dist-resil-2": [
    {
      kind: "resolution-flow",
      title: "Load Shedding & Backpressure Protection",
      subtitle: "Shed non-critical work under overload so core checkout stays fast at <50ms",
      steps: [
        { step: 1, actorIcon: "📈", actorLabel: "5× Traffic Surge", actorSub: "Queue Depth Rising", actionTitle: "Monitor Concurrency Limit", edgeToNextLabel: "Classify priority" },
        { step: 2, actorIcon: "🚦", actorLabel: "Priority Gate", actorSub: "Core vs Optional", actionTitle: "Admit Critical Checkout", edgeToNextLabel: "Protected compute" },
        { step: 3, actorIcon: "✅", actorLabel: "Core Pipeline", actorSub: "Stable Latency", actionTitle: "Complete Core (<50ms)" },
      ],
      bypassPaths: [
        { fromStep: 2, toStep: 3, label: "Shed Extras -> 503 Fast", tone: "warn" },
      ],
    },
  ],

  "dist-resil-1": [
    {
      kind: "dual-topology",
      title: "Crash Fault Tolerance (CFT) vs Byzantine Fault Tolerance (BFT)",
      subtitle: "Majority quorum handles crashed nodes vs 3f+1 cryptographic voting handles lying nodes",
      leftPanel: {
        label: "CFT (Raft / Paxos — 2f + 1)",
        badge: "Cloud VPC",
        tone: "accent",
        nodes: [
          { id: "l", label: "Raft Leader", sub: "Trusted VPC", shape: "server", x: 65, y: 112 },
          { id: "ok", label: "2 Healthy", sub: "Majority (3/5)", shape: "db", x: 245, y: 50 },
          { id: "down", label: "2 Crashed", sub: "Stopped Silent", shape: "server", x: 245, y: 165 },
        ],
        edges: [
          { from: "l", to: "ok", label: "Quorum Commit", tone: "success" },
          { from: "l", to: "down", label: "Offline OK", dashed: true, tone: "warn" },
        ],
        caption: "Used in etcd, ZooKeeper, CockroachDB & Kafka KRaft.",
      },
      rightPanel: {
        label: "BFT (PBFT — 3f + 1)",
        badge: "Untrusted Peers",
        tone: "warn",
        nodes: [
          { id: "p", label: "Proposer", sub: "Signed Vote", shape: "shield", x: 65, y: 112 },
          { id: "hon", label: "2f+1 Honest", sub: "Validates Sig", shape: "server", x: 245, y: 50 },
          { id: "mal", label: "f Malicious", sub: "Forged Vote!", shape: "client", x: 245, y: 165 },
        ],
        edges: [
          { from: "p", to: "hon", label: "3f+1 Quorum", tone: "success" },
          { from: "p", to: "mal", label: "Reject Lie", tone: "danger" },
        ],
        caption: "Required in public blockchains & adversarial multi-org networks.",
      },
    },
  ],

  "dist-resil-4": [
    {
      kind: "topology",
      title: "Chaos Engineering Controlled Fault Injection Loop",
      subtitle: "Test failover hypotheses continuously before 3 AM outages strike",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "slo", label: "1. Baseline SLO", sub: "Error < 0.1%", shape: "shield", x: 115, y: 135, tone: "accent" },
        { id: "inj", label: "2. Inject Fault", sub: "Kill Pod / +200ms", shape: "server", x: 390, y: 135, tone: "warn" },
        { id: "ver", label: "3. Verify Failover", sub: "Fix Gaps Early", shape: "server", x: 665, y: 135, tone: "success" },
      ],
      edges: [
        { from: "slo", to: "inj", label: "Tiny blast radius", tone: "warn" },
        { from: "inj", to: "ver", label: "Abort if SLO drops", tone: "success" },
      ],
    },
  ],

  "hld-atomic-monitoring-slos": [
    {
      kind: "topology",
      title: "Observability: Metrics -> SLIs -> SLO Error Budget Alerting",
      subtitle: "Alert on rapid customer error-budget burn instead of noisy CPU thresholds",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "svc", label: "App Services", sub: "RED Metrics", shape: "server", x: 115, y: 135, tone: "accent" },
        { id: "prom", label: "Prometheus", sub: "p99 & 5xx Ratio", shape: "db", x: 390, y: 135, tone: "success" },
        { id: "alrt", label: "SLO Alerter", sub: "Burn Rate Page", shape: "shield", x: 665, y: 135, tone: "warn" },
      ],
      edges: [
        { from: "svc", to: "prom", label: "Scrape (low-card labels)", tone: "accent" },
        { from: "prom", to: "alrt", label: "Budget Burn Trigger", tone: "warn" },
      ],
    },
  ],

  "hld-atomic-logging-tracing": [
    {
      kind: "topology",
      title: "Centralized Logs + OTel Spans + Long-Term S3",
      subtitle: "Bounded async agents ship logs & sampled traces carrying shared W3C traceId",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "app", label: "Microservices", sub: "{traceId, spanId}", shape: "server", x: 115, y: 165, tone: "accent" },
        { id: "agt", label: "OTel / Fluent", sub: "Bounded Sample", shape: "queue", x: 390, y: 165, tone: "warn" },
        { id: "os", label: "OpenSearch (14d)", sub: "Log Search", shape: "db", x: 665, y: 75, tone: "success" },
        { id: "ja", label: "Jaeger / Tempo", sub: "1% + 100% Errs", shape: "server", x: 665, y: 245, tone: "accent" },
      ],
      edges: [
        { from: "app", to: "agt", label: "Async IPC", tone: "accent" },
        { from: "agt", to: "os", label: "JSON Logs", tone: "success" },
        { from: "agt", to: "ja", label: "Tail spans", tone: "warn" },
      ],
    },
  ],

  "hld-atomic-cloud-deployment": [
    {
      kind: "topology",
      title: "Progressive Canary Rollout with Automated SLO Rollback",
      subtitle: "Shift 5% -> 25% -> 100% onto new pods and abort instantly if p99 or 5xx spikes",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "lb", label: "Ingress / LB", sub: "95% v1 | 5% v2", shape: "shield", x: 115, y: 165, tone: "accent" },
        { id: "v1", label: "Stable v1", sub: "95% Traffic", shape: "server", x: 400, y: 72, tone: "success" },
        { id: "v2", label: "Canary v2", sub: "5% -> Checks", shape: "server", x: 400, y: 245, tone: "warn" },
        { id: "mon", label: "SLO Gate", sub: "Promote / Abort", shape: "cache", x: 665, y: 245, tone: "success" },
      ],
      edges: [
        { from: "lb", to: "v1", label: "95% Safe", tone: "success" },
        { from: "lb", to: "v2", label: "5% Canary", tone: "warn" },
        { from: "v2", to: "mon", label: "Healthy -> 100%", tone: "success" },
      ],
    },
  ],

  "dist-resil-6": [
    {
      kind: "topology",
      title: "Map -> Shuffle -> Reduce Distributed Batch Pipeline",
      subtitle: "Minimizing network transfer during the all-to-all Shuffle stage is the #1 optimization",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "m", label: "Map Workers", sub: "Local Split Reads", shape: "server", x: 115, y: 135, tone: "accent" },
        { id: "sh", label: "Shuffle", sub: "Group Same Key", shape: "queue", x: 390, y: 135, tone: "warn" },
        { id: "r", label: "Reduce Workers", sub: "Aggregate -> S3", shape: "db", x: 665, y: 135, tone: "success" },
      ],
      edges: [
        { from: "m", to: "sh", label: "Combiner pre-agg", tone: "warn" },
        { from: "sh", to: "r", label: "Sorted key groups", tone: "success" },
      ],
    },
  ],
};
