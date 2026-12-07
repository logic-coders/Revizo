import { Question } from "@/types";

export const hldCaseStudiesPart2: Question[] = [
  {
    id: "sd-hld-case-11",
    question: "Design **WhatsApp** (1-to-1 & Group Encrypted Chat, Delivery Ticks, Last Seen Presence, Media Attachments & Multi-Device Sync)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Maintain persistent bidirectional **WebSocket** (or lightweight Erlang/TCP) connections at stateful **Chat Edge Gateways** mapped in a low-latency **Redis Session Registry (`userId -> gatewayNodeId`)**. Messages route via a **Messaging Service** persisted temporarily in an offline **Inbox Queue (Cassandra / ScyllaDB LSM-Tree)** until delivered (`single tick -> server ACK`, `double tick -> recipient ACK`, `blue tick -> read receipt`)—then **purged after client E2EE Signal Protocol receipt**! Scale Group Chats (`<= 1,024` members) via Gateway pub/sub fan-out; offload encrypted media blobs to **S3 + CDN**; isolate **Last Seen / Presence** behind debounced heartbeats (`30s` intervals) to avoid thundering status broadcasts.",
      whyItExists:
        "Tests stateful WebSocket gateway routing, **E2EE multi-device key fan-out** (Signal Protocol Sender Keys), offline durability without turning servers into permanent chat archives, and Presence fan-out dampening.",
      whatItIs:
        "Low-latency stateful real-time messaging architecture optimized for 2B+ mobile users and unreliable cellular networks.",
      mentalModel:
        "WhatsApp is a transient encrypted postal sorting station: once your phone receives and ACKs an encrypted envelope, WhatsApp deletes it from server queues rather than storing years of plaintext like Slack.",
      hldNetworkFlow: {
        title: "WhatsApp E2EE Message Routing & Offline Inbox Pipeline",
        subtitle: "WebSocket Edge -> Redis Session Lookup -> Relay or ScyllaDB Offline Queue -> Encrypted Media S3/CDN",
        scenario: "Alice sends an E2EE message & photo to Bob across flaky cellular links",
        nodes: [
          { id: "alice", name: "Alice Mobile (Signal E2EE)", category: "client", icon: "📱", role: "Encrypts locally with Double Ratchet", tech: "WebSocket TLS 1.3" },
          { id: "gwA", name: "Chat Gateway A", category: "gateway", icon: "🚪", role: "Terminates long-lived sockets", tech: "Netty / Erlang BEAM" },
          { id: "redis", name: "Session & Presence Cache", category: "cache", icon: "⚡", role: "Maps userId -> Gateway Node", tech: "Redis Cluster" },
          { id: "msg", name: "Message Relay Service", category: "compute", icon: "⚙️", role: "Routes packets & ACKs ticks", tech: "Stateless gRPC" },
          { id: "scylla", name: "Offline Undelivered Store", category: "database", icon: "🗄️", role: "Buffers messages until ACK", tech: "Cassandra / ScyllaDB (LSM)" },
          { id: "cdn", name: "Encrypted Media Blob + CDN", category: "storage", icon: "📦", role: "Stores AES-encrypted media", tech: "S3 + CloudFront" }
        ],
        connections: [
          { id: "c1", from: "alice", to: "gwA", label: "Send encrypted frame", protocol: "WebSocket", step: 1, highlight: true },
          { id: "c2", from: "gwA", to: "msg", label: "Dispatch + Server Tick", protocol: "gRPC", step: 2 },
          { id: "c3", from: "msg", to: "redis", label: "Lookup Bob's Gateway", protocol: "Redis", step: 3 },
          { id: "c4", from: "msg", to: "scylla", label: "Persist if offline / unacked", protocol: "CQL", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Edge Send & Server ACK", action: "Gateway A receives frame -> Message Service sends Single Grey Tick back to Alice", connectionId: "c1", fromNodeId: "alice", toNodeId: "gwA" },
          { step: 2, title: "Online Relay or Offline Buffer", action: "If Bob is connected to Gateway B -> push directly; if offline -> append to ScyllaDB `(recipient_id, msg_id)`", connectionId: "c3", fromNodeId: "msg", toNodeId: "redis" },
          { step: 3, title: "Delivery & Purge", action: "Bob ACKs receipt -> Double Tick pushed to Alice -> Server deletes transient payload", connectionId: "c4", fromNodeId: "msg", toNodeId: "scylla" }
        ]
      },
      flowDiagram: {
        title: "18-Point WhatsApp HLD: Core Request & Delivery State Flow",
        subtitle: "Requirements -> 20M Msg/s Capacity -> E2EE Keys -> Transient ScyllaDB Queue -> CDN Media",
        steps: [
          { step: 1, title: "FR & NFR Scope", desc: "1:1 & Group chat, E2EE, Delivery Ticks, Last Seen, Media | 2B MAU, <100ms P99, 99.99% HA", icon: "📐" },
          { step: 2, title: "Capacity Math", desc: "100B msgs/day ≈ 1.2M avg (4M peak) msg/s; 200M concurrent sockets; Media ~100 TB/day", icon: "🧮" },
          { step: 3, title: "Multi-Device & Group Fan-Out", desc: "Signal Sender-Key broadcast encrypts once per group; linked devices receive per-device ratchet copies", icon: "🔐", highlight: true },
          { step: 4, title: "Bottlenecks & Security", desc: "Viral group floods capped at 1,024; Presence debounced every 30s; Pre-Keys rotate on Key Server", icon: "🛡️" }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# 1. Capacity Estimation:
DAU = 1B · 100 msgs/user/day = 100B msgs/day -> ~1.16M msg/sec avg (~3.5M peak msg/s)
Active Connections: 200M concurrent WebSockets -> ~65k sockets/pod * 3,100 Gateway Pods (L4 NLB!)

# 2. Core APIs (Over Persistent WebSocket Binary Frames / HTTP Media Upload):
WS SEND   { msg_id (UUIDv7), chat_id, sender_device_id, ciphertext, media_hash? }
WS ACK    { msg_id, status: DELIVERED | READ, timestamp }
POST /v1/media/presign  -> returns S3 upload URL; sender encrypts media locally with random AES-256 key!

# 3. ScyllaDB Offline Queue Table (Partitioned by recipient_id, clustered by timeuuid msg_id):
CREATE TABLE offline_inbox (
    recipient_id UUID, device_id INT, msg_id TIMEUUID, sender_id UUID, payload BLOB,
    PRIMARY KEY ((recipient_id, device_id), msg_id)
) WITH CLUSTERING ORDER BY (msg_id ASC) AND default_time_to_live = 2592000;`,
        explanation:
          "WhatsApp stores media encrypted on S3 with client-generated AES keys transmitted INSIDE the E2EE chat message—so not even CDN or S3 engineers can read photos!"
      },
      tradeoffs:
        "Deleting delivered messages from servers saves massive DB costs (`petabytes!`) and strengthens privacy, while requiring local SQLite backup/iCloud encrypted export for chat history recovery.",
      usedInProduction:
        "Meta WhatsApp runs Erlang/BEAM edge nodes holding millions of sockets per host + Signal Double Ratchet E2EE + ScyllaDB/Mnesia-style transient queues.",
      importantTakeaways: [
        "Decouple **Control/Text frames** (WebSocket Gateway -> ScyllaDB queue) from **Heavy Media Blobs** (Pre-signed HTTPS upload -> S3 -> Pull CDN).",
        "Debounce Presence (`online`/`last_seen`) on lazy opens/active-chat views—NEVER broadcast every user's disconnect to 500 contacts eagerly!"
      ],
      followUpQuestions: [
        {
          "question": "How does WhatsApp implement **Multi-Device E2EE** cleanly even when the primary phone is powered off?",
          "answer": "Each linked device (`Web`, `Desktop`, `iPad`) registers its own identity public key pair on the Key Server; senders run **Client-Side Fan-Out** encrypting individual Signal ratchet copies for up to ~4 recipient devices."
        },
        {
          "question": "How do you handle a Group Chat growing to 1,000 members without sending 1,000 separate E2EE payloads per message?",
          "answer": "Use **Signal Sender Keys**: each sender distributes ONE group symmetric chain key once via pairwise E2EE, then uploads a single symmetric ciphertext fanned out by server Gateways!"
        }
      ],
      relatedTopics: [
        { title: "Design Chat App (Slack Multi-Tenant)", id: "sd-hld-case-12" },
        { title: "WebSockets vs SSE vs Long Polling", id: "sd-net-4" }
      ]
    }
  },
  {
    id: "sd-hld-case-12",
    question: "Design a **Chat Application (Slack / Discord)** (Multi-Tenant Workspaces, Persistent Channel History, Threads, Full-Text Search & Unread Watermarks)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Unlike ephemeral WhatsApp, Slack/Discord keep **permanent cloud channel history**, requiring partitioned **time-bucketed storage** (`(channel_id, 10day_bucket)` in ScyllaDB/Vitess) so hot active channels fit cleanly in RAM/SSTables without creating unbounded multi-gigabyte hot partitions! Route live events via **Kafka -> Edge WebSocket Gateway** partitioned by `workspace_id/channel_id`; maintain **Unread Counters** compactly via **Read Watermark timestamps (`last_read_msg_id`)** per `(user_id, channel_id)` instead of scanning millions of messages; index messages asynchronously via Kafka into **Elasticsearch** for full-text search.",
      whyItExists:
        "Discord's famous engineering case study proved why unbucketed Cassandra `(channel_id, msg_id)` hit massive partition stalls—solved by **10-day time buckets** + **ScyllaDB + Rust Data Service Coalescing**!",
      whatItIs:
        "Cloud-persistent team chat supporting multi-tenant permissions, unread watermarks, search indexing, and viral mega-server fan-outs.",
      mentalModel:
        "Track unread counts with a single **bookmark timestamp (`last_read_id`)**, NOT per-message `is_read` booleans (writing 50,000 `is_read=true` rows in a 50k Discord channel would melt any database!).",
      hldNetworkFlow: {
        title: "Slack / Discord Persistent Channel Message & Search Architecture",
        subtitle: "Gateway -> Message Service -> Bucketed ScyllaDB + Kafka Fan-Out -> WebSocket & Elasticsearch",
        scenario: "User posts inside a 10,000-member channel with real-time fan-out & search indexing",
        nodes: [
          { id: "client", name: "Desktop / Web / Mobile", category: "client", icon: "💻", role: "Maintains 1 WS per workspace", tech: "WebSocket + HTTP/2" },
          { id: "gw", name: "Edge Socket Gateway", category: "gateway", icon: "🚪", role: "Pub/Sub channel fan-out", tech: "Elixir / Go / Netty" },
          { id: "chat", name: "Channel Message Service", category: "compute", icon: "⚙️", role: "Snowflake ID + AuthZ + Write", tech: "Sharded Compute" },
          { id: "db", name: "Message Store (Bucketed)", category: "database", icon: "🗄️", role: "(channel_id, bucket) rows", tech: "ScyllaDB / Vitess" },
          { id: "kafka", name: "Event Bus", category: "queue", icon: "📨", role: "Decouples Push, Search, Mentions", tech: "Apache Kafka" },
          { id: "es", name: "Search Index Cluster", category: "cache", icon: "🔍", role: "Full-text channel search", tech: "Elasticsearch (Sharded)" }
        ],
        connections: [
          { id: "c1", from: "client", to: "gw", label: "Post message + channel_id", protocol: "WSS", step: 1 },
          { id: "c2", from: "gw", to: "chat", label: "Validate membership & assign Snowflake ID", protocol: "gRPC", step: 2, highlight: true },
          { id: "c3", from: "chat", to: "db", label: "Persist in 10-day bucket", protocol: "CQL", step: 3 },
          { id: "c4", from: "chat", to: "kafka", label: "Publish MessageCreated event", protocol: "Kafka", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Authorize & Generate Snowflake ID", action: "Assigns monotonically ordered 64-bit Snowflake ID so pagination requires zero COUNT/OFFSET", connectionId: "c2", fromNodeId: "gw", toNodeId: "chat" },
          { step: 2, title: "Persist + Kafka Fan-Out", action: "Saves to `(channel_id, day_bucket)` ScyllaDB partition and emits event to Kafka", connectionId: "c3", fromNodeId: "chat", toNodeId: "db" },
          { step: 3, title: "Async Index & WebSocket Delivery", action: "Search consumer updates ES per workspace shard; Socket Gateways push to online channel subscribers", connectionId: "c4", fromNodeId: "chat", toNodeId: "kafka" }
        ]
      },
      flowDiagram: {
        title: "18-Point Slack/Discord Architecture Pillars",
        subtitle: "Time-Bucketed Partitions -> Watermark Unreads -> Workspace Search Shards",
        steps: [
          { step: 1, title: "Capacity & NFRs", desc: "50M DAU, 100k-member channels, <150ms fan-out, persistent multi-year search", icon: "📊" },
          { step: 2, title: "Composite Bucket Key", desc: "Partition Key = `(channel_id, 10_day_bucket)` prevents huge single partitions", icon: "🧱", highlight: true },
          { step: 3, title: "Read State Watermarks", desc: "Store `(user_id, channel_id, last_read_msg_id)` once instead of N per-message rows", icon: "🔖" },
          { step: 4, title: "Mega-Channel Presence Isolation", desc: "Lazy-load member lists via sorted shards (`Guilds` process in Elixir/Rust)", icon: "🛡️" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Composite Time-Bucketed Partition Key + Snowflake Clustering ID:
CREATE TABLE messages (
    channel_id BIGINT,
    bucket INT,              -- e.g. epoch_days / 10 (caps max partition size cleanly!)
    message_id BIGINT,       -- 64-bit Snowflake ID -> strictly time-ordered!
    author_id BIGINT,
    parent_thread_id BIGINT, -- Nullable for inline thread replies
    body TEXT,
    PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);

-- Unread Watermark State (1 small row per user per channel!):
CREATE TABLE read_watermarks (
    user_id BIGINT, channel_id BIGINT, last_read_msg_id BIGINT, mention_count INT,
    PRIMARY KEY (user_id, channel_id)
);`,
        explanation:
          "Encoding **bucket ID directly into the partition key** keeps every ScyllaDB partition fast and bounded while older buckets migrate cheaply to colder storage."
      },
      tradeoffs:
        "Lazy-loading inactive channels on client scroll minimizes initial `BOOTSTRAP` Slack workspace startup payloads from megabytes down to just recent channel metadata + unread flags.",
      usedInProduction:
        "Discord uses ScyllaDB + Elixir/Rust request coalescing (collapsing duplicate queries for viral rooms); Slack shards MySQL via **Vitess** per `workspace_id` + **Flannel** edge metadata cache.",
      importantTakeaways: [
        "Always add a **time bucket** into partition keys for unbounded chat streams (`(channel_id, bucket)`).",
        "Model unread tracking as **`last_read_message_id` watermarks**, never per-recipient message rows!"
      ],
      followUpQuestions: [
        {
          "question": "Why did Discord migrate trillion-row message partitions from Cassandra to ScyllaDB + Request Coalescing?",
          "answer": "Heavy JVM GC pauses under giant Cassandra SSTable compactions caused P99 stalls; moving to C++ shared-nothing **ScyllaDB** + **Rust Data Services coalescing duplicate viral channel reads** eliminated latency spikes cleanly."
        },
        {
          "question": "How do **Channel Thread Replies** stay fast without loading the entire main channel?",
          "answer": "Link `parent_thread_id` in a dedicated indexed sub-partition (`(channel_id, parent_thread_id), message_id`) and store lightweight `reply_count` + `last_reply_at` rollups directly on the parent message."
        }
      ],
      relatedTopics: [
        { title: "Design WhatsApp E2EE", id: "sd-hld-case-11" },
        { title: "Snowflake Unique IDs", id: "dist-lock-2" }
      ]
    }
  },
  {
    id: "sd-hld-case-13",
    question: "Design **Instagram** (Photo/Reel Upload & CDN Transcoding, Hybrid Celebrity Feed Fan-Out, 24h Stories & Sharded Engagement Counters)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Store raw/transcoded JPEG/WebP/HLS videos on **S3 + Multi-CDN** (resizing to exact mobile breakpoints asynchronously via Kafka workers); store user graph & metadata in **PostgreSQL / TAO-style sharded MySQL (`post_id` / `user_id`)**. Build home timelines with **Hybrid Fan-Out**: push post IDs via **Fan-Out-on-Write** into followers' **Redis Timeline Lists** for normal users (`< 10k followers`), while **Fan-Out-on-Read** merges celebrity posts at read time (preventing 100M writes on one Cristiano Ronaldo upload!). Isolate viral **Like/Comment burst writes** using **Sharded / Buffered Redis Write-Back Counters**.",
      whyItExists:
        "Classic demonstration of asymmetric Read vs Write traffic (2,000x read-heavy), Celebrity **Hot Key Fan-Out** problem, and CDN media optimization.",
      whatItIs:
        "Media-heavy social network combining async transcoding, Hybrid Feed Assembly, TTL-bounded Stories, and buffered engagement counters.",
      mentalModel:
        "Normal users put newsletters straight into their 200 friends' mailboxes (**Push**). Celebrities with 100M followers leave their post on a billboard (**Pull**) so active readers grab it on feed open instead of flooding 100M mailboxes!",
      hldNetworkFlow: {
        title: "Instagram Upload, Hybrid Feed & Sharded Counters Architecture",
        subtitle: "Direct Media Upload -> Async Transcoding -> Hybrid Timeline Service + Redis Buffers",
        scenario: "Creator uploads Reel/Photo; 50M followers open home feed & press Like",
        nodes: [
          { id: "client", name: "Mobile App", category: "client", icon: "📸", role: "Uploads chunks + pulls CDN", tech: "HTTP/3 QUIC" },
          { id: "cdn", name: "Edge Image/Video CDN", category: "edge", icon: "🌍", role: "Serves WebP/HLS at <20ms", tech: "CloudFront / Fastly" },
          { id: "postSvc", name: "Post & Media Service", category: "compute", icon: "⚙️", role: "Persists post metadata & URL", tech: "Go / Java" },
          { id: "kafka", name: "Media & Fanout Bus", category: "queue", icon: "📨", role: "Triggers resize & fanout jobs", tech: "Kafka" },
          { id: "redis", name: "Timeline + Counter Cache", category: "cache", icon: "⚡", role: "800-ID user feeds + like buffers", tech: "Redis Cluster" },
          { id: "db", name: "Sharded Post/Graph DB", category: "database", icon: "🗄️", role: "Users, Follows, Posts, Comments", tech: "Sharded MySQL / Postgres" }
        ],
        connections: [
          { id: "c1", from: "client", to: "postSvc", label: "Upload metadata + presigned S3 upload", protocol: "HTTPS", step: 1 },
          { id: "c2", from: "postSvc", to: "db", label: "Commit post record", protocol: "SQL", step: 2 },
          { id: "c3", from: "postSvc", to: "kafka", label: "PostCreated event", protocol: "Kafka", step: 3, highlight: true },
          { id: "c4", from: "kafka", to: "redis", label: "Push postId to non-celebrity feeds", protocol: "Redis", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Upload & Transcode Async", action: "Client uploads directly to S3 via presigned URL; Kafka workers generate 1080p/720p/thumbnail variants", connectionId: "c1", fromNodeId: "client", toNodeId: "postSvc" },
          { step: 2, title: "Hybrid Feed Fan-Out", action: "Push to Redis Sorted Sets (`ZADD`) for regular accounts; skip celebrities -> merge at read time", connectionId: "c3", fromNodeId: "postSvc", toNodeId: "kafka" },
          { step: 3, title: "Render Feed & Pull CDN", action: "Feed Service merges Redis prebuilt feed + followed celebrities, hydrates from Cache/DB, client fetches media from CDN", connectionId: "c4", fromNodeId: "kafka", toNodeId: "redis" }
        ]
      },
      flowDiagram: {
        title: "18-Point Instagram System Design Blueprint",
        subtitle: "500M DAU Sizing -> Hybrid Fanout -> Redis Write-Back Likes -> Stories 24h TTL",
        steps: [
          { step: 1, title: "Sizing & Storage", desc: "500M DAU, 100M photos/day (~200 TB/day raw+variants on S3), 60k Read QPS feed peak", icon: "📊" },
          { step: 2, title: "Hybrid Feed Fan-Out", desc: "Push-on-Write (<10k followers) + Pull-on-Read (Celebrities >10k) caps write amplification", icon: "🔀", highlight: true },
          { step: 3, title: "Stories TTL Architecture", desc: "Dedicated Redis/Cassandra TTL=86400s store auto-expires ephemeral stories without delete storms", icon: "⏳" },
          { step: 4, title: "Sharded Like Counters", desc: "Shard hot post likes (`like:postId#0..9`) or batch Redis -> DB every 5s to stop row-lock contention", icon: "❤️" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Sharding Posts & Follows cleanly by user_id vs post_id:
CREATE TABLE posts (
    post_id BIGINT PRIMARY KEY,   -- Snowflake ID: embeds timestamp! Natural chronological sort!
    user_id BIGINT NOT NULL,
    media_urls JSONB,
    caption TEXT,
    created_at TIMESTAMP
);
-- Stories expire cleanly via TTL in Cassandra/Redis without expensive DELETE FROM table scans!
-- Engagement Like uniqueness guarded by (post_id, user_id) composite PK in Likes shard!`,
        explanation:
          "Embedding timestamp into `post_id` (Instagram's classic 64-bit ID: 41-bit epoch ms + 13-bit shardId + 10-bit seq) means sorting timeline feeds comes free from IDs!"
      },
      tradeoffs:
        "Sharding `Posts` by `user_id` accelerates profile grids (`1` shard hit!), whereas a separate `FeedCache` + `PostId` lookup serves home timelines (`N` followed authors).",
      usedInProduction:
        "Instagram pioneered 64-bit Snowflake-variant PostgreSQL sharding, **TAO** social graph caching, and hybrid celebrity timeline assembly.",
      importantTakeaways: [
        "Always choose **Hybrid Fan-Out** on social feeds to crush Celebrity write amplification.",
        "Use **Presigned S3 Uploads + Async Media Transcoding** so app servers never proxy multi-MB video bytes."
      ],
      followUpQuestions: [
        {
          "question": "How do you handle a sudden viral spike when a user transitions from 5,000 to 5M followers?",
          "answer": "Maintain a dynamic `is_celebrity` threshold flag (`followers > 10k`) on User Profile—crossing it stops pushing future posts into fan-out queues and marks the user for read-time timeline merge!"
        },
        {
          "question": "How do **Instagram Explore** personalized grids work vs your Following Home Feed?",
          "answer": "Explore uses out-of-network **Vector Embeddings / Two-Tower ANN Search (FAISS/ScaNN)** seeded from accounts you liked/saved, followed by heavy ML ranking—decoupled from follower graphs."
        }
      ],
      relatedTopics: [
        { title: "Design News Feed & Ranking System", id: "sd-hld-case-20" },
        { title: "Design Social Feed (Twitter/X)", id: "sd-hld-case-7" }
      ]
    }
  },
  {
    id: "sd-hld-case-14",
    question: "Design **Swiggy / Zomato** (Geospatial Restaurant Discovery, Live Menu/Cart, Order State Saga, Rider Dispatch & Real-Time GPS Tracking)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Index restaurants spatially using **Google S2 / Uber H3 Hexagons** (or Redis `GEO` / Elasticsearch `geo_point`) so discovery filters open kitchens within dynamic delivery radius + ETA accurately. Cache hot city menus in **Redis** (`< 10ms`) while persisting checkout carts and orders in **PostgreSQL** (`ACID` + Payment Gateway Webhook Idempotency + Transactional Outbox). Stream live Rider GPS pings every `3–5s` into **Kafka -> Flink/Stateful Location Cache (Redis GEO)** feeding **Order Dispatch (Hungarian/Batch-Matching)** and **Customer Live Tracking via SSE/WebSockets**.",
      whyItExists:
        "Unites **3 distinct system design domains** cleanly: Geospatial ETA Search (`H3`/`QuadTree`), High-Consistency Payment/Order Saga, and High-Frequency Rider GPS Streaming.",
      whatItIs:
        "3-sided hyperlocal marketplace orchestrating Customer ordering, Kitchen KDS acceptance, and Nearest-Rider ETA matching.",
      mentalModel:
        "Split the platform cleanly: **Browse Path** optimizes read speed via H3 Hexagons + Redis Menu Cache; **Checkout Path** locks ACID correctness in Postgres; **Tracking Path** streams ephemeral GPS ticks over Kafka + Redis GEO without hammering SQL!",
      hldNetworkFlow: {
        title: "Swiggy / Zomato Hyperlocal Discovery, Checkout & Live Rider Tracking",
        subtitle: "H3 Geo Search + ACID Order Saga + Kafka Rider GPS Stream -> Live Customer SSE/WS",
        scenario: "Customer searches nearby restaurants, places order, and tracks rider live on map",
        nodes: [
          { id: "cust", name: "Customer App", category: "client", icon: "🍔", role: "Browses, pays & tracks map", tech: "HTTPS + WebSocket/SSE" },
          { id: "geo", name: "Geo & Restaurant Discovery", category: "compute", icon: "📍", role: "H3 hexagon + ETA filter", tech: "Elasticsearch + Redis" },
          { id: "order", name: "Order & Payment Saga", category: "compute", icon: "🧾", role: "ACID state machine + Outbox", tech: "Spring Boot + Postgres" },
          { id: "kafka", name: "Location & Order Bus", category: "queue", icon: "📨", role: "Ingests 500k GPS ticks/sec", tech: "Apache Kafka" },
          { id: "locCache", name: "Live Rider Location Cache", category: "cache", icon: "🛵", role: "In-memory H3/Redis GEO index", tech: "Redis GEO (TTL=30s)" },
          { id: "dispatch", name: "Rider Dispatch Engine", category: "compute", icon: "🧠", role: "Batched K-nearest ETA match", tech: "Stateful Matcher" }
        ],
        connections: [
          { id: "c1", from: "cust", to: "geo", label: "Search nearby open menus", protocol: "REST/gRPC", step: 1 },
          { id: "c2", from: "cust", to: "order", label: "Place Order + Idempotency-Key", protocol: "HTTPS", step: 2, highlight: true },
          { id: "c3", from: "order", to: "kafka", label: "Emit OrderConfirmed event", protocol: "Outbox->Kafka", step: 3 },
          { id: "c4", from: "kafka", to: "locCache", label: "Update Rider H3 cell", protocol: "Kafka->Redis", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Discovery & Dynamic ETA", action: "Compute user H3 hexagon + neighbors, fetch open restaurants, apply ML prep+traffic ETA", connectionId: "c1", fromNodeId: "cust", toNodeId: "geo" },
          { step: 2, title: "Checkout & Payment Webhook", action: "Lock prices into Postgres order snapshot; Payment capture emits Outbox event to Restaurant KDS & Dispatch", connectionId: "c2", fromNodeId: "cust", toNodeId: "order" },
          { step: 3, title: "Rider Dispatch & Live Map Push", action: "Batch rider assignment every 30s minimizing global wait; push rider coords via Edge WS/SSE to Customer", connectionId: "c4", fromNodeId: "kafka", toNodeId: "locCache" }
        ]
      },
      flowDiagram: {
        title: "18-Point Swiggy/Zomato Engineering Pillars",
        subtitle: "Lunch/Dinner Peak Spikes -> H3 Geospatial -> Non-Blocking GPS Pipeline -> Dispatch Batching",
        steps: [
          { step: 1, title: "Peaks & Sizing", desc: "10M orders/day skewed 60% into Lunch(1PM) & Dinner(8PM); 1M active riders @ 1 ping/4s = 250k GPS RPS", icon: "🍽️" },
          { step: 2, title: "Geospatial Indexing (H3/S2)", desc: "Map lat/lng to H3 Resolution-8 hex cells; cache restaurant coverage + surge multipliers per cell", icon: "🗺️", highlight: true },
          { step: 3, title: "Rider Location Write Isolation", desc: "Write GPS to Redis GEO / Memory Grid (NOT Postgres!) + sample every 30s to S3/ClickHouse analytics", icon: "🛵" },
          { step: 4, title: "Batched Rider Assignment", desc: "Run 30s bipartite matching across pending orders & idle riders + optimistic lock claim (stop dual-assign)", icon: "🔒" }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Capacity & Rider GPS Math:
1M active riders * 1 location ping / 4 sec = 250,000 Location Write QPS!
# Storing 250k updates/sec in PostgreSQL crashes WAL/Vacuum immediately!
# FIX: Ingest via UDP/gRPC Gateway -> Kafka (partitioned by city_id) -> Redis GEOADD city:riders lng lat rider_id (100% RAM!)

# Core State Machine + Idempotency:
POST /v1/orders   Header: Idempotency-Key: <uuid>
State: CREATED -> PAYMENT_PENDING -> CONFIRMED_BY_RESTAURANT -> RIDER_ASSIGNED -> PICKED_UP -> DELIVERED`,
        explanation:
          "Storing ephemeral Rider coordinates solely in Redis GEO / H3 in-memory state while archiving downsampled breadcrumb paths asynchronously to Parquet/ClickHouse keeps Postgres exclusively focused on transactional orders."
      },
      tradeoffs:
        "Greedy nearest-rider assignment degrades global fleet efficiency—**batched 15–30s bipartite matching** solves global assignment optimality (pairing two orders heading along the same route!) at the cost of a small ~15s dispatch wait.",
      usedInProduction:
        "Swiggy, Zomato, Uber Eats (**Uber H3** hexagonal grids), and DoorDash.",
      importantTakeaways: [
        "Separate **Hot Transactional Order Postgres** from **250k RPS Ephemeral Rider GPS RAM/Redis**.",
        "Always check **Surge / Kitchen Capacity Rate Limiting** during IPL finals or rain storms (`Circuit Breaker` temporarily pauses overloaded kitchens)."
      ],
      followUpQuestions: [
        {
          "question": "How do you prevent **False ETA / Phantom Surge** if GPS tunnels temporarily disconnect 200 riders?",
          "answer": "Treat location freshness (`TTL = 30s`) with **exponential recency confidence** + Kalman/map-matching filters so stalled riders aren't dispatched and surge multipliers smooth over sliding 2-min windows."
        },
        {
          "question": "How should Restaurant KDS tablets maintain real-time connection reliability on spotty kitchen Wi-Fi?",
          "answer": "Pair persistent **MQTT/WebSocket heartbeats** with automatic **SMS/IVR automated phone fallback** if an `OrderPlaced` alert goes unacknowledged past 45 seconds!"
        }
      ],
      relatedTopics: [
        { title: "Design Ride-Hailing (Uber)", id: "sd-hld-case-6" },
        { title: "Design Food Ordering LLD", id: "sd-lld-case-15" }
      ]
    }
  },
  {
    id: "sd-hld-case-15",
    question: "Design **Amazon E-Commerce Platform** (Catalog Search, Personalized Cart, Multi-Warehouse Inventory Reservation, Checkout Saga & Order Tracking)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Divide into **bounded services**: (1) **Product Catalog** (Document DB/DynamoDB + **Elasticsearch** synced via CDC for faceted search, filters & reviews); (2) **Shopping Cart** (low-latency DynamoDB/Redis key-value backed by guest-to-user merge on login); (3) **Inventory Service** (ACID PostgreSQL/CockroachDB with **`available = total - reserved`** atomic row checks & TTL soft holds during checkout); (4) **Order & Payment Orchestrator** running a durable **Temporal / Outbox Saga** (Reserve Inventory -> Authorize Payment -> Confirm Allocation -> Emit Shipment Label, or Compensate Inventory if payment declines).",
      whyItExists:
        "Breadth-and-depth ecommerce classic probing Catalog (`NoSQL`) vs Order/Inventory (`ACID SQL`), Search Faceting, and Cart-to-Checkout atomic inventory handoff.",
      whatItIs:
        "Full end-to-end polyglot e-commerce architecture spanning Browse, Search, Cart, Checkout Saga, and Fulfillment.",
      mentalModel:
        "Browse is an eventually consistent superstore catalog (`Elasticsearch + CDN`); Checkout is a strict bank vault (`Postgres/Saga`) ensuring you NEVER oversell the last iPhone!",
      hldNetworkFlow: {
        title: "Amazon E-Commerce Polyglot Search, Cart & Checkout Saga",
        subtitle: "CDN/Gateway -> Elasticsearch Catalog -> DynamoDB Cart -> Postgres Inventory & Checkout Saga",
        scenario: "Customer searches laptops, adds to cart, checks out atomically",
        nodes: [
          { id: "cdn", name: "Edge CDN + WAF", category: "edge", icon: "🌍", role: "Caches static catalog images", tech: "CloudFront + S3" },
          { id: "gw", name: "API Gateway / BFF", category: "gateway", icon: "🚪", role: "Aggregates product page modules", tech: "Envoy / GraphQL BFF" },
          { id: "search", name: "Catalog Search Service", category: "cache", icon: "🔍", role: "Faceted search & autocomplete", tech: "Elasticsearch" },
          { id: "cart", name: "Cart Service", category: "database", icon: "🛒", role: "High-availability KV cart", tech: "DynamoDB + Redis" },
          { id: "inv", name: "Inventory Reservation DB", category: "database", icon: "📦", role: "ACID atomic stock holds", tech: "Sharded Postgres" },
          { id: "saga", name: "Order & Payment Saga", category: "compute", icon: "💳", role: "Temporal / Outbox orchestration", tech: "Temporal + Kafka" }
        ],
        connections: [
          { id: "c1", from: "gw", to: "search", label: "GET /search?q=laptop&brand=apple", protocol: "gRPC", step: 1 },
          { id: "c2", from: "gw", to: "cart", label: "PUT /cart/items", protocol: "gRPC", step: 2 },
          { id: "c3", from: "gw", to: "saga", label: "POST /checkout (Idempotency-Key)", protocol: "HTTPS", step: 3, highlight: true },
          { id: "c4", from: "saga", to: "inv", label: "Conditional Reserve + Payment", protocol: "SQL/gRPC", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Fast Faceted Catalog Search", action: "Elasticsearch returns scored SKUs; Product Service hydrates live price & warehouse availability", connectionId: "c1", fromNodeId: "gw", toNodeId: "search" },
          { step: 2, title: "Cart Mutation", action: "DynamoDB stores sparse user cart items cleanly (`PK=userId`, `SK=sku`)", connectionId: "c2", fromNodeId: "gw", toNodeId: "cart" },
          { step: 3, title: "Atomic Checkout Saga", action: "1. Reserve SKU (`UPDATE inventory SET reserved=reserved+1 WHERE available-reserved >= 1`); 2. Capture Payment; 3. Commit Order + Kafka Shipping event", connectionId: "c3", fromNodeId: "gw", toNodeId: "saga" }
        ]
      },
      flowDiagram: {
        title: "18-Point Amazon E-Commerce Architecture Pillars",
        subtitle: "Polyglot DB Selection -> Inventory TTL Reservations -> Debezium Catalog Sync",
        steps: [
          { step: 1, title: "Polyglot Persistence", desc: "Catalog = Document/Search (flexible attributes); Cart = DynamoDB (HA); Inventory/Orders = SQL ACID", icon: "🗄️", highlight: true },
          { step: 2, title: "Soft Inventory Hold TTL", desc: "10-min reservation row (`expires_at`); cron/Delayed-Kafka auto-releases abandoned checkouts!", icon: "⏱️" },
          { step: 3, title: "CDC Search Synchronization", desc: "Debezium streams Catalog DB updates into Elasticsearch within <1s without dual-write bugs", icon: "🔄" },
          { step: 4, title: "Hot SKU Protection", desc: "Prime Day deals isolate hot SKUs in Redis LUA / partitioned inventory buckets (from Flash Sale HLD)", icon: "🔥" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Oversell-Proof Conditional Inventory Reserve (No Pessimistic SELECT FOR UPDATE wait queues!):
UPDATE warehouse_inventory
SET reserved_qty = reserved_qty + :qty,
    version = version + 1
WHERE sku_id = :sku AND warehouse_id = :wh
  AND (total_qty - reserved_qty) >= :qty;
-- Check rowsAffected == 1; if 0 -> OutOfStock! Never relies on stale Java-side IF checks!`,
        explanation:
          "Single-statement atomic conditional `UPDATE` pushes stock validation straight into PostgreSQL's row lock cleanly, avoiding read-modify-write oversell races."
      },
      tradeoffs:
        "Adding an item to `Cart` MUST NOT lock Inventory (otherwise bots empty a store just adding items to carts)—only reserve stock when user enters Checkout Payment (`10-min TTL`).",
      usedInProduction:
        "Amazon retail uses DynamoDB (`Cart`/`Session`), Elastic/OpenSearch, Aurora/Oracle (`Inventory`/`Payments`), and step-function/Saga workflows.",
      importantTakeaways: [
        "Use **Polyglot Persistence**: don't cram nested product specs into rigid SQL columns, and don't put ACID inventory deductions into eventually consistent NoSQL!",
        "Guard checkout retries strictly via **Idempotency-Key** + conditional DB stock `UPDATE`s."
      ],
      followUpQuestions: [
        {
          "question": "How do you smoothly merge an anonymous guest's shopping cart when they log into their account?",
          "answer": "Read guest cart (`guest_session_id` cookie) + user cart (`user_id`), union SKUs deterministically (`sum` or `max` quantities up to per-item limit), commit into `user_id` partition, and delete guest key."
        },
        {
          "question": "Why use **Elasticsearch** for Catalog discovery instead of PostgreSQL `LIKE '%laptop%'`?",
          "answer": "Postgres `LIKE '%...'` triggers full scans and lacks typo tolerance, synonym stemming, and fast faceted aggregation buckets (`Brand (42)`, `RAM 16GB (18)`), which Elasticsearch inverted + doc-values indexes solve natively."
        }
      ],
      relatedTopics: [
        { title: "Design Flash Sale E-Commerce", id: "sd-hld-case-5" },
        { title: "Design Inventory Management System", id: "sd-hld-case-23" }
      ]
    }
  },
  {
    id: "sd-hld-case-16",
    question: "Design a **Payment Gateway (Stripe / Razorpay)** (PCI-DSS Tokenization Vault, Idempotency Keys, Double-Entry Ledger, Smart PSP Routing & Reconciliation)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Enforce **zero duplicate charges and zero lost pennies** across 4 pillars: (1) **PCI-DSS Vault Isolation** (Browser tokenizes card directly with isolated Vault -> app servers see only `tok_xyz`, never raw PANs!); (2) **Strict Idempotency Layer** (`idempotency_key` unique DB index storing status + cached JSON response for safe network retries); (3) **Immutable Double-Entry Ledger** (every transaction writes balanced `DEBIT` + `CREDIT` rows inside `SERIALIZABLE` / pessimistic ACID PostgreSQL transactions, NEVER blindly mutating a balance column); (4) **Smart Multi-PSP Router + Async Reconciliation** (routes Visa/UPI dynamically across Adyen/Chase/HDFC on error rates/fees, verifies signed HMAC Webhooks, and runs daily settlement-file batch reconciliation).",
      whyItExists:
        "Fintech/FANG favorite: tests absolute correctness (`Double-Entry Accounting`, `Idempotency`, `PCI Scope minimization`, `Reconciliation`) where eventual consistency is unacceptable.",
      whatItIs:
        "Mission-critical financial transaction orchestrator combining Vault tokenization, ACID Double-Entry Ledgers, and multi-processor fault tolerance.",
      mentalModel:
        "Like an armored bank clearinghouse: card numbers stay sealed inside the isolated Vault room (`tok_123`), every cent moved leaves balanced immutable ink (`DEBIT Alice -100`, `CREDIT Merchant +97`, `CREDIT Fee +3`), and every night accountants cross-check card-network settlement files (`Reconciliation`).",
      hldNetworkFlow: {
        title: "Stripe / Razorpay PCI-Isolated Payment Processing & Ledger Flow",
        subtitle: "Direct Browser Vault Tokenization -> Idempotent Payment Orchestrator -> Double-Entry Ledger -> Smart PSP Router",
        scenario: "Customer pays $100 merchant invoice safely across transient mobile & PSP failures",
        nodes: [
          { id: "sdk", name: "Checkout iframe / SDK", category: "client", icon: "💳", role: "Collects raw PAN safely", tech: "HTTPS TLS 1.3" },
          { id: "vault", name: "PCI-DSS Card Vault", category: "storage", icon: "🔐", role: "Encrypts PAN -> tok_xxx (KMS)", tech: "Isolated PCI Zone" },
          { id: "gw", name: "Payment API + Idempotency", category: "gateway", icon: "🚪", role: "Dedupes retries via key", tech: "Envoy + Redis/PG" },
          { id: "orch", name: "Payment Orchestrator", category: "compute", icon: "⚙️", role: "State machine + Smart PSP router", tech: "Java + Postgres" },
          { id: "ledger", name: "Double-Entry Ledger DB", category: "database", icon: "📚", role: "Immutable DEBIT/CREDIT rows", tech: "Postgres / Spanner (ACID)" },
          { id: "psp", name: "External PSPs (Banks/Visa)", category: "compute", icon: "🏦", role: "Capture via Circuit Breaker", tech: "ISO-8583 / REST" }
        ],
        connections: [
          { id: "c1", from: "sdk", to: "vault", label: "Tokenize Card -> tok_9x", protocol: "HTTPS", step: 1 },
          { id: "c2", from: "sdk", to: "gw", label: "POST /v1/charges (Idempotency-Key)", protocol: "HTTPS", step: 2, highlight: true },
          { id: "c3", from: "orch", to: "ledger", label: "Insert balanced DEBIT/CREDIT entries", protocol: "ACID SQL", step: 3 },
          { id: "c4", from: "orch", to: "psp", label: "Route to healthiest acquiring bank", protocol: "mTLS/HTTPS", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Zero-PCI Backend Tokenization", action: "Browser iframe sends PAN straight to PCI Vault; Merchant API receives opaque `tok_9x`", connectionId: "c1", fromNodeId: "sdk", toNodeId: "vault" },
          { step: 2, title: "Idempotent Intent & State Machine", action: "Unique `(merchant_id, idempotency_key)` prevents concurrent duplicate charges (409 IN_PROGRESS or cached replay)", connectionId: "c2", fromNodeId: "sdk", toNodeId: "gw" },
          { step: 3, title: "PSP Routing, Ledger & Async Webhooks", action: "Picks highest-success acquiring bank, commits balanced Ledger entries on settlement, fires HMAC-signed Webhook to merchant", connectionId: "c3", fromNodeId: "orch", toNodeId: "ledger" }
        ]
      },
      flowDiagram: {
        title: "18-Point Payment Gateway Architecture Pillars",
        subtitle: "PCI Vault -> Idempotency States -> Double-Entry Integrity -> T+1 Settlement Recon",
        steps: [
          { step: 1, title: "Strict Consistency & Math", desc: "Always store integer minor units (`cents`/`paise`, NEVER IEEE floats!); `SUM(entries) == 0` invariant", icon: "💰", highlight: true },
          { step: 2, title: "Idempotency Concurrency", desc: "Record `IN_PROGRESS` lock before calling PSP so parallel identical retries never charge twice", icon: "🔒" },
          { step: 3, title: "Smart PSP Fallback", desc: "Sliding-window health monitors fail over Visa traffic from Bank A -> Bank B seamlessly", icon: "🔀" },
          { step: 4, title: "T+1 Batch Reconciliation", desc: "Reconciles internal Ledger against external Bank CSV/ISO settlement reports alerting any 1-cent drift", icon: "🧾" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Immutable Double-Entry Ledger Table (Never UPDATE historical ledger rows — append reversals!):
CREATE TABLE ledger_entries (
    entry_id UUID PRIMARY KEY,
    tx_id UUID NOT NULL,
    account_id UUID NOT NULL,
    direction VARCHAR(6) CHECK (direction IN ('DEBIT', 'CREDIT')),
    amount_minor BIGINT NOT NULL CHECK (amount_minor > 0), -- Cents/Paise ONLY!
    currency CHAR(3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Constraint verified per tx_id: SUM(CASE WHEN direction='CREDIT' THEN amount_minor ELSE -amount_minor END) == 0!`,
        explanation:
          "Appending a reversing journal entry instead of `UPDATE` / `DELETE` gives an unalterable audit trail compliant with SOX/PCI/RBI banking audits."
      },
      tradeoffs:
        "Do NOT hold an open database transaction open across the slow external network call to Visa/HDFC! Step 1: Commit `INITIATED` in DB (`1ms`); Step 2: Call PSP over HTTP (`500ms`); Step 3: Commit `CAPTURED` + Ledger rows cleanly.",
      usedInProduction:
        "Stripe's **Ledger / Documenter**, Razorpay, Adyen, and Square financial engines.",
      importantTakeaways: [
        "**Never hold a DB lock open during external bank/PSP HTTP calls**—record `PENDING`, call bank with idempotency key, then finalize.",
        "Store money strictly in integer minor units (`BIGINT cents`) and enforce balanced **Double-Entry Ledgers**."
      ],
      followUpQuestions: [
        {
          "question": "What happens if an external Bank (`PSP`) times out cleanly after 10 seconds—did it charge the customer or NOT?",
          "answer": "Never blindly assume `timeout == failed`! Mark payment **`AMBIGUOUS / PENDING_RECON`**, query the Bank's idempotent **Status Inquiry API (`GET /tx/{id}`)**, and rely on webhooks + T+1 reconciliation rather than triggering double charges."
        },
        {
          "question": "How do you verify incoming Payment Gateway Webhooks aren't forged by attackers?",
          "answer": "Sign every webhook payload with a per-merchant secret using **HMAC-SHA256** (`X-Signature` header) + timestamp replay window (`<= 5 min`), verified via constant-time comparison."
        }
      ],
      relatedTopics: [
        { title: "Design Banking Core Ledger System", id: "sd-hld-case-22" },
        { title: "Idempotent Payment Execution Pipeline", id: "jc-scn-2" }
      ]
    }
  },
  {
    id: "sd-hld-case-17",
    question: "Design **BookMyShow (HLD)** (Distributed Seat Locking, Flash Premiere Queues, Concurrency-Safe Checkout & Theater Inventory)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Handle **100k+ users fighting for 300 seats** via 2-tier architecture: (1) **Read Browse Path** (`Cities -> Movies -> Shows`) aggressively cached in **CDN + Redis**; (2) **Seat Locking & Booking Path**: hold temporary seat reservations (`10 min`) in **Redis Atomic Lua / `SET NX EX 600`** keyed by `lock:show:{showId}:seat:{seatId}` **backed by PostgreSQL `SELECT ... FOR UPDATE SKIP LOCKED` / Optimistic Versioned `show_seats` table** as ultimate source of truth! Guard mega-events (Coldplay/Taylor Swift/Avengers) with an **Edge Virtual Waiting Room Queue (Redis/Token Bucket)** throttling active checkout load cleanly.",
      whyItExists:
        "Differentiates LLD (`synchronized Seat` in one JVM) from HLD (**Redis TTL distributed holds** + DB transactional status upgrade `AVAILABLE -> LOCKED -> BOOKED` + Payment Webhook race handling!).",
      whatItIs:
        "High-contention finite inventory booking engine pairing short-TTL distributed holds with ACID payment confirmation.",
      mentalModel:
        "Picking seat `G12` puts a 10-minute **Redis stopwatch (`SET NX EX 600`)** on `G12`. Nobody else can click `G12` while you pay—if your card fails or 10 minutes elapse, Redis auto-expires the key so `G12` returns cleanly to green!",
      hldNetworkFlow: {
        title: "BookMyShow Distributed Seat Lock & Booking Pipeline",
        subtitle: "CDN Show Browse -> Waiting Room -> Redis Seat Lock TTL -> Postgres Confirm + Webhook",
        scenario: "Two concurrent fans attempt to lock Seat G12 for the same 7PM IMAX Show",
        nodes: [
          { id: "users", name: "Concurrent Moviegoers", category: "client", icon: "🎟️", role: "Click seats & checkout", tech: "HTTPS / SSE Seat Map" },
          { id: "queue", name: "Waiting Room / Rate Limit", category: "gateway", icon: "🚦", role: "Smooths Coldplay flash spikes", tech: "Edge Queue + Envoy" },
          { id: "booking", name: "Booking & Lock Service", category: "compute", icon: "⚙️", role: "Atomic multi-seat lock check", tech: "Spring Boot / Go" },
          { id: "redis", name: "Redis Distributed Seat Lock", category: "cache", icon: "⏱️", role: "10-min TTL temporary holds", tech: "Redis Cluster (Lua)" },
          { id: "pg", name: "Show & Booking Ledger DB", category: "database", icon: "🗄️", role: "Final BOOKED ACID persistence", tech: "Sharded Postgres" },
          { id: "pay", name: "Payment Gateway", category: "compute", icon: "💳", role: "Razorpay/Stripe + Webhook", tech: "HTTPS Callback" }
        ],
        connections: [
          { id: "c1", from: "users", to: "queue", label: "Enter Show + Live Seat Map (SSE)", protocol: "HTTPS", step: 1 },
          { id: "c2", from: "booking", to: "redis", label: "Atomic Lua MSETNX [G12, G13] EX 600", protocol: "Redis", step: 2, highlight: true },
          { id: "c3", from: "booking", to: "pg", label: "Verify & Persist BOOKED post-payment", protocol: "ACID SQL", step: 3 }
        ],
        flowSteps: [
          { step: 1, title: "Cached Layout & Live Map", action: "CDN/Redis serve Theater layouts; show seat statuses fetched dynamically (SSE pushes newly locked seats gray live)", connectionId: "c1", fromNodeId: "users", toNodeId: "queue" },
          { step: 2, title: "All-or-Nothing Multi-Seat Lock", action: "Redis Lua script atomically locks ALL requested seats (`[G12, G13]`) with `EX 600` ONLY if zero are already held or booked", connectionId: "c2", fromNodeId: "booking", toNodeId: "redis" },
          { step: 3, title: "Payment Capture vs Expiry Race", action: "Before Postgres transitions `LOCKED -> BOOKED`, confirm Redis lock still belongs to `bookingId` (or gracefully auto-refund if expired!)", connectionId: "c3", fromNodeId: "booking", toNodeId: "pg" }
        ]
      },
      flowDiagram: {
        title: "18-Point BookMyShow HLD Blueprint",
        subtitle: "Multi-Seat Atomicity -> Waiting Room -> Expiry vs Webhook Race Guard",
        steps: [
          { step: 1, title: "Read vs Write Isolation", desc: "95% browse traffic hits Redis/CDN (`showId` layout); writes touch ONLY specific `(show_id, seat_id)` locks", icon: "🎬" },
          { step: 2, title: "Atomic Multi-Seat Lua", desc: "Locking 4 seats together MUST succeed atomically or release all 4 (never leave user holding 2 of 4!)", icon: "🔒", highlight: true },
          { step: 3, title: "Expiry vs Slow Payment Race", desc: "If bank webhook arrives at 10m:05s after lock expired, check DB seat availability: assign or trigger instant auto-refund!", icon: "⚖️" },
          { step: 4, title: "Sharding Strategy", desc: "Shard Postgres cleanly by `show_id` (or `city_id` + `show_id`)—single show never spans shards!", icon: "🧩" }
        ]
      },
      codeDemo: {
        language: "lua",
        code: `-- Atomic All-or-Nothing Multi-Seat Lock in Redis Lua (Executes single-threaded atomically!):
-- KEYS = ["lock:show42:G12", "lock:show42:G13"], ARGV[1] = userBookingId, ARGV[2] = "600"
for i, key in ipairs(KEYS) do
    if redis.call("EXISTS", key) == 1 then return 0 end -- Someone already holds one!
end
for i, key in ipairs(KEYS) do
    redis.call("SET", key, ARGV[1], "EX", tonumber(ARGV[2]))
end
return 1`,
        explanation:
          "Pairing Redis Lua atomic locks with an explicit `show_seats(show_id, seat_id, status, booking_id, version)` SQL uniqueness check (`status = 'AVAILABLE' OR locked_until < NOW()`) guarantees zero double-bookings even across Redis failovers!"
      },
      tradeoffs:
        "Pure Redis locks lose state on hard un-replicated node crash -> **PostgreSQL partial uniqueness / `locked_until` fallback** protects correctness; Virtual Waiting Room at Edge protects Postgres during concert drops.",
      usedInProduction:
        "BookMyShow, Ticketmaster (**Virtual Waiting Room**), and Airline GDS booking platforms.",
      importantTakeaways: [
        "Always lock **multi-seat selections atomically** (all or nothing) with bounded **10-min TTL**.",
        "Explicitly design the **Late-Webhook vs Expired-Lock Race** (auto-refund cleanly if another user already bought the released seat!)."
      ],
      followUpQuestions: [
        {
          "question": "How do you push live greyed-out seat changes cleanly to 50,000 viewers on one concert page without overloading DB?",
          "answer": "Edge-broadcast lightweight delta bitsets (`seat_id -> LOCKED/BOOKED`) via **SSE / WebSocket Gateway fed by Redis Pub/Sub** (rate-batched every 200ms rather than 1 DB poll per user per second!)."
        },
        {
          "question": "What happens if Redis crashes cleanly losing active 10-min seat locks before Postgres confirms?",
          "answer": "Store matching `status='LOCKED', locked_until=NOW()+10m` directly on `show_seats` in Postgres right after Lua lock—so Postgres remains unbreakable even across total Redis failover!"
        }
      ],
      relatedTopics: [
        { title: "Design Ticket Booking (Ticketmaster/IRCTC)", id: "sd-hld-case-21" },
        { title: "Design BookMyShow (LLD)", id: "sd-lld-case-6" }
      ]
    }
  }
];
