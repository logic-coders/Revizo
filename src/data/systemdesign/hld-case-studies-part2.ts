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
        "A real-time encrypted messaging service that routes messages over persistent WebSocket connections using a Redis session registry and buffers offline messages in ScyllaDB until the recipient's device confirms delivery.",
      whyItExists:
        "Traditional HTTP polling drains mobile batteries and adds noticeable delay, while storing decades of plaintext chat history on central servers drives massive storage costs and privacy risk. Building WhatsApp requires routing millions of concurrent sockets across unreliable cellular links without losing messages or breaking end-to-end encryption.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** 1-to-1 and group chat (up to 1,024 members), delivery status ticks (sent, delivered, read), online/last-seen presence, encrypted media attachments, and multi-device sync.\n• **Scale Math:** Serving 1B+ daily active users sending ~100 messages/day generates ~100B messages/day (~1.2M avg and ~3.5M peak messages/sec) across ~200M concurrent WebSockets (~3,100 Gateway pods at 65k sockets each).\n\n2. **Core APIs & Database Selection:**\n• **Transport & Media APIs:** Persistent WebSocket frames (`SEND` with client UUIDv7 `msg_id` and `ciphertext`, plus `ACK` frames) for text; `POST /v1/media/presign` for encrypted media uploads.\n• **Redis Session Registry:** Maps `userId -> gatewayNodeId` in sub-millisecond memory so relays know which edge server holds a recipient's open socket.\n• **ScyllaDB / Cassandra (LSM-Tree):** Stores only undelivered offline messages partitioned by `(recipient_id, device_id)` and ordered by `TIMEUUID`. An LSM-Tree (Log-Structured Merge-Tree) appends writes sequentially to disk, handling millions of inserts/sec far better than B-Tree relational tables.\n\n3. **Step-by-Step Request Flow (Alice -> Bob):**\n1. Alice encrypts the message locally using the Signal Double Ratchet protocol and sends it over her persistent WebSocket to Chat Gateway A.\n2. The Message Relay Service records the frame, returns a **Single Grey Tick** (server received) to Alice, and queries Redis for Bob's active gateway.\n3. If Bob is online on Gateway B, the relay pushes the encrypted payload immediately; if Bob is offline, it writes the payload to ScyllaDB's `offline_inbox`.\n4. Once Bob's phone receives and decrypts the message, it sends an ACK back. The server pushes a **Double Grey Tick** to Alice and deletes the temporary message from ScyllaDB (followed by a **Blue Tick** on read).\n\n4. **Scaling, Media Offload & Failure Handling:**\n• **Encrypted Media Offload:** Alice encrypts photos locally with a one-time AES-256 key, uploads the encrypted blob directly to S3 via a pre-signed URL, and sends the URL + AES key inside the E2EE chat message so S3 and CDNs never see plaintext.\n• **Group Fan-Out & Multi-Device:** Groups use **Signal Sender Keys**—the sender distributes one group key once, then uploads a single encrypted copy that Gateways fan out to up to 1,024 members. Linked devices maintain their own identity keys on the Key Server.\n• **Presence Dampening:** Heartbeats update Redis every 30 seconds (`TTL 60s`), and last-seen status is fetched lazily when opening a chat instead of broadcasting every disconnect to hundreds of contacts.",
      mentalModel:
        "Think of WhatsApp as a sealed-envelope postal sorting station rather than a permanent filing cabinet. Once your phone receives the encrypted letter and sends back a signed receipt, the station shreds its temporary copy instead of archiving years of your mail.",
      hldNetworkFlow: {
        title: "WhatsApp E2EE Real-Time Routing & Offline Inbox Architecture",
        subtitle: "Client -> L4 NLB -> Chat Gateway -> Redis Sessions -> Kafka / Gateway B -> Cassandra Offline Inbox -> FCM/APNs & S3+CDN",
        scenario: "Alice sends an E2EE text or media message to Bob (online on Gateway B or offline with push wake-up)",
        nodes: [
          { id: "alice", name: "Client A (Signal E2EE)", category: "client", icon: "📱", role: "Encrypts locally & keeps WSS socket open", tech: "WebSocket TLS 1.3" },
          { id: "nlb", name: "L4 Load Balancer (NLB)", category: "gateway", icon: "⚖️", role: "Distributes long-lived TCP/WSS sockets", tech: "AWS NLB / Envoy L4" },
          { id: "gwA", name: "Chat Gateway A", category: "gateway", icon: "🚪", role: "Holds stateful WebSockets & validates auth", tech: "Netty / Spring WebSocket" },
          { id: "router", name: "Message Router Service", category: "compute", icon: "⚙️", role: "Deduplicates UUID, assigns seqId & routes", tech: "Stateless gRPC / Java" },
          { id: "gwB", name: "Chat Gateway B (Bob)", category: "compute", icon: "📡", role: "Pushes real-time frame to online Recipient B", tech: "WebSocket Push Node" },
          { id: "redis", name: "Session Registry (Redis)", category: "cache", icon: "⚡", role: "Maps userId -> gatewayId, TTL & SETNX dedup", tech: "Redis Cluster" },
          { id: "kafka", name: "Message Broker (Kafka)", category: "queue", icon: "📨", role: "Cross-node forwarding & group fan-out (512)", tech: "Apache Kafka" },
          { id: "scylla", name: "Offline Inbox (Cassandra)", category: "database", icon: "🗄️", role: "Persists undelivered msgs until ACK_DELIVERED", tech: "ScyllaDB / Cassandra" },
          { id: "push_cdn", name: "Push (APNs/FCM) & S3 CDN", category: "storage", icon: "📦", role: "Wakes offline phones; hosts AES-encrypted media", tech: "APNs/FCM + S3 + CDN" }
        ],
        connections: [
          { id: "c1", from: "alice", to: "nlb", label: "WSS SEND {msgId, cipher}", protocol: "WSS / TLS 1.3", step: 1, highlight: true },
          { id: "c2", from: "nlb", to: "gwA", label: "Pin TCP socket", protocol: "TCP Pass-Through", step: 2 },
          { id: "c3", from: "gwA", to: "router", label: "Route + ACK_SENT", protocol: "gRPC", step: 3 },
          { id: "c4", from: "router", to: "redis", label: "Lookup userB node & SETNX", protocol: "Redis RESP", step: 4 },
          { id: "c5", from: "router", to: "kafka", label: "Cross-node / Group fan-out", protocol: "Kafka", step: 5 },
          { id: "c6", from: "kafka", to: "gwB", label: "Deliver to Bob's socket", protocol: "WSS Push", step: 6 },
          { id: "c7", from: "router", to: "scylla", label: "Store if offline (30d TTL)", protocol: "CQL", step: 7 },
          { id: "c8", from: "scylla", to: "push_cdn", label: "Wake device / Fetch CDN media", protocol: "HTTPS / APNs", step: 8 }
        ],
        flowSteps: [
          { step: 1, title: "Client Sends Encrypted Frame", action: "Client A encrypts text locally with Signal Double Ratchet and sends {msgId, to: userB, ciphertext} over WSS.", connectionId: "c1", fromNodeId: "alice", toNodeId: "nlb" },
          { step: 2, title: "L4 Load Balancer Pins Socket", action: "L4 NLB forwards the persistent TCP/WSS stream to Chat Gateway A without terminating WebSocket state.", connectionId: "c2", fromNodeId: "nlb", toNodeId: "gwA" },
          { step: 3, title: "Gateway A & Message Router", action: "Router checks idempotency, assigns monotonic sequenceId, and returns ACK_SENT (1 grey tick) to Alice.", connectionId: "c3", fromNodeId: "gwA", toNodeId: "router" },
          { step: 4, title: "Redis Session Lookup", action: "Router queries Redis (`GET user:bob:node`) to discover if Bob is online on Gateway B or offline.", connectionId: "c4", fromNodeId: "router", toNodeId: "redis" },
          { step: 5, title: "Kafka Cross-Node / Group Fan-Out", action: "For remote gateways or 512-member groups, Router publishes to Kafka topic partitioned by node or groupId.", connectionId: "c5", fromNodeId: "router", toNodeId: "kafka" },
          { step: 6, title: "Real-Time Push to Bob", action: "Gateway B pushes the frame down Bob's open WebSocket. Bob's app replies ACK_DELIVERED (2 grey ticks).", connectionId: "c6", fromNodeId: "kafka", toNodeId: "gwB" },
          { step: 7, title: "Offline Inbox Persistence", action: "If Bob is offline, Router writes to Cassandra `offline_inbox` partitioned by `(recipient_id, device_id)`.", connectionId: "c7", fromNodeId: "router", toNodeId: "scylla" },
          { step: 8, title: "Push Wake-Up & Encrypted Media CDN", action: "APNs/FCM wakes Bob's offline phone; encrypted photos/videos download via pre-signed S3 + Edge CDN URLs.", connectionId: "c8", fromNodeId: "scylla", toNodeId: "push_cdn" }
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
        "• **Transient Server Queue (WhatsApp):** Purging delivered messages saves petabytes of database storage and strengthens privacy, but requires local SQLite plus cloud backups (iCloud/Google Drive) for chat history recovery.\n• **Sender-Key Group Encryption:** Avoids encrypting 1,000 separate payloads per group message, though rotating the shared sender key is required whenever a member leaves the group.",
      usedInProduction:
        "Meta WhatsApp runs Erlang/BEAM edge gateways holding millions of sockets per host, paired with the Signal Double Ratchet protocol and transient Mnesia/ScyllaDB-style queues.",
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
        "A persistent team chat architecture that stores multi-year channel history in time-bucketed partitions, tracks unread messages using lightweight read watermarks, and streams live events through Kafka to WebSocket gateways and Elasticsearch.",
      whyItExists:
        "Unlike ephemeral chat apps, team workspaces must keep years of searchable history across channels with tens of thousands of members. Without time-bucketing and compact unread tracking, busy channels create massive single-partition bottlenecks and overwhelm databases whenever a single message is posted.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Multi-tenant workspaces, persistent channel history, inline thread replies, unread badges, and full-text search.\n• **Scale Math:** Supporting 50M+ daily active users and channels with 100k+ members requires <150ms live message fan-out and bounded partition sizes across trillions of stored messages.\n\n2. **Core APIs & Database Selection:**\n• **Message Store (ScyllaDB / Sharded Vitess MySQL):** Keyed by `((channel_id, 10_day_bucket), message_id)` where `message_id` is a 64-bit time-ordered Snowflake ID. Adding a 10-day time bucket to the partition key caps each partition's size on disk so active channels never grow into multi-gigabyte hot spots.\n• **Unread Watermark Table:** Stores one small row per `(user_id, channel_id)` holding `last_read_msg_id` and `mention_count`, rather than writing a separate `is_read` row for 50,000 members on every message.\n• **Search (Elasticsearch):** Sharded by `workspace_id` so full-text queries stay scoped to a single workspace.\n\n3. **Step-by-Step Request Flow (Channel Message & Search):**\n1. A user sends a message over their WebSocket connection to the Edge Socket Gateway.\n2. The Channel Message Service checks workspace permissions, generates a monotonic 64-bit Snowflake ID, and writes the message into the current `(channel_id, bucket)` partition.\n3. It publishes a `MessageCreated` event to Apache Kafka.\n4. Downstream consumers fan out the message through Edge Gateways to online subscribers in that channel and asynchronously index the message body into Elasticsearch.\n\n4. **Scaling, Threads & Failure Handling:**\n• **Request Coalescing:** When thousands of users open a viral channel at once, intermediate data services coalesce identical cache/DB reads into a single backend query (Discord's Rust Data Service pattern).\n• **Inline Threads:** Store thread replies in a dedicated sub-partition keyed by `(channel_id, parent_thread_id)` and keep `reply_count` rollups on the parent message so loading the main channel stays fast.\n• **Lazy Workspace Bootstrap:** On app startup, download only recent channel metadata and unread watermarks rather than megabytes of inactive channel history.",
      mentalModel:
        "Instead of stamping 'read' on 50,000 separate sheets of paper every time someone opens a channel, place a single bookmark (`last_read_msg_id`) at the last message they saw. Everything newer than that bookmark is unread.",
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
        "• **Time-Bucketed Partitions:** Keeps storage shards small and fast, though scrolling far back into older months requires querying consecutive 10-day buckets.\n• **Lazy Channel Hydration:** Cuts initial workspace load payloads from megabytes to kilobytes, at the cost of a quick API fetch when a user scrolls an inactive channel.",
      usedInProduction:
        "Discord uses ScyllaDB with Elixir gateways and Rust request coalescing; Slack shards MySQL via Vitess per `workspace_id` paired with its Flannel edge metadata cache.",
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
        "A media-first social platform that offloads photo and video uploads directly to object storage and CDNs, assembles home feeds using a hybrid push-and-pull model, and buffers viral like counts in sharded Redis counters.",
      whyItExists:
        "Social feeds experience extreme read-to-write imbalance and the celebrity fan-out problem: pushing one post from a star with 100 million followers into every follower's feed cache creates massive write storms, while querying the follow graph from scratch on every app open is far too slow.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Photo and Reel upload/transcoding, follower-based home feed, 24-hour Stories, and high-volume likes/comments.\n• **Scale Math:** 500M daily active users uploading ~100M photos/videos per day (~200 TB/day across transcoded sizes on S3) and driving ~60k+ peak feed reads/sec.\n\n2. **Core APIs & Database Selection:**\n• **Media Storage (S3 + Multi-CDN):** Clients upload media directly via pre-signed S3 URLs so binary bytes never bottleneck API servers.\n• **Metadata & Graph DB (Sharded PostgreSQL / MySQL):** Stores users, follows, and `posts` keyed by a 64-bit time-embedded Snowflake ID (`41-bit timestamp + shardId + sequence`), which gives chronological sorting without secondary timestamp indexes.\n• **Timeline & Ephemeral Cache (Redis):** Stores precomputed 800-ID user home feeds in Sorted Sets (`ZSET`), sharded like counters, and 24-hour Stories (`TTL = 86,400s`) that auto-expire without expensive SQL delete scans.\n\n3. **Step-by-Step Request Flow (Upload & Hybrid Feed):**\n1. **Upload:** The app uploads media straight to S3, then commits post metadata to the Post Service, which saves the row and emits a `PostCreated` event to Kafka.\n2. **Transcode & Fan-Out:** Media workers resize images (WebP) and transcode Reels (HLS) asynchronously. Feed workers check follower count: for normal creators (`< 10k` followers), they **push** the `post_id` into followers' Redis feed lists (`ZADD`); for celebrities (`> 10k`), they skip pushing.\n3. **Feed Read:** When a user opens Instagram, the Feed Service grabs their prebuilt Redis timeline, **pulls** recent posts from any celebrities they follow, merges and sorts the top IDs, hydrates post metadata, and lets the app download media from the nearest Edge CDN.\n\n4. **Scaling, Engagement Counters & Failure Handling:**\n• **Sharded Like Buffers:** A viral post getting 50k likes/sec would lock a single SQL row. Buffer increments in Redis (`HINCRBY`) or split across 10 shards (`like:postId#0..9`) and flush batches to SQL every 5 seconds.\n• **Dynamic VIP Promotion:** If an account crosses 10k followers mid-week, flipping `is_celebrity = true` switches future posts to read-time pull automatically.",
      mentalModel:
        "Regular users drop a postcard straight into their 200 friends' mailboxes when they post (push). Celebrities with 100 million followers pin their post on a public billboard (pull) so active readers pick it up only when they open their feed.",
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
        "• **Hybrid Fan-Out:** Eliminates 100M-write celebrity storms while keeping normal feed reads under 50ms, at the cost of slightly more complex feed-merging logic on read.\n• **Sharding Posts by `user_id`:** Makes profile grids a fast single-shard query, while home timelines rely on Redis feed caches plus batched `post_id` hydration.",
      usedInProduction:
        "Instagram pioneered 64-bit Snowflake-variant PostgreSQL sharding, Meta's TAO social graph cache, and hybrid celebrity timeline assembly.",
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
        "A three-sided hyperlocal delivery platform that indexes restaurants with H3 hexagonal grids for fast ETA discovery, protects checkout orders in ACID PostgreSQL, and streams rider GPS pings through Kafka and Redis GEO.",
      whyItExists:
        "Food delivery platforms spike sharply during lunch and dinner hours and combine three conflicting workloads: fast location-based restaurant search, strict payment and kitchen consistency, and hundreds of thousands of ephemeral rider GPS pings per second that would crash a relational database.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Nearby open-restaurant discovery with accurate delivery ETA, live menus, atomic checkout, optimal rider dispatch, and real-time map tracking.\n• **Scale Math:** 10M orders/day with 60% concentrated around 1 PM and 8 PM peaks, plus 1M active riders sending 1 GPS ping every 4 seconds (~250,000 location writes/sec).\n\n2. **Core APIs & Database Selection:**\n• **Geospatial Search (Uber H3 + Elasticsearch + Redis):** Divide cities into H3 hexagonal cells (each hex has 6 equidistant neighbors, avoiding corner distortion). Cache restaurant availability, delivery radius, and surge multipliers per hex cell in Redis/Elasticsearch.\n• **Order & Payment Store (PostgreSQL):** Enforces ACID state transitions (`CREATED -> CONFIRMED -> RIDER_ASSIGNED -> DELIVERED`), protected by `Idempotency-Key` headers and the Transactional Outbox pattern.\n• **Live Rider Location (Redis GEO):** Holds ephemeral rider coordinates strictly in RAM with a 30-second TTL, while downsampled breadcrumbs archive asynchronously to ClickHouse/S3.\n\n3. **Step-by-Step Request Flow (Browse -> Checkout -> Track):**\n1. **Discovery:** Customer coordinates map to an H3 cell and its neighbor rings; the Discovery Service fetches open kitchens and applies ML prep-plus-traffic ETA.\n2. **Checkout:** `POST /v1/orders` locks cart prices in PostgreSQL, captures payment, and writes an `OrderConfirmed` outbox event to Kafka for the Restaurant KDS tablet and Dispatch Engine.\n3. **Dispatch & Live Map:** Rider GPS pings flow through Kafka into Redis GEO. Every 15–30 seconds, the Dispatch Engine matches batches of pending orders and nearby idle riders, then streams the assigned rider's live coordinates to the customer over WebSockets or SSE.\n\n4. **Scaling, Dispatch Batching & Failure Handling:**\n• **Batched vs Greedy Matching:** Waiting 15–30 seconds to run bipartite matching across a batch of orders finds globally better routes (and batches two orders going the same way) than greedily grabbing the closest rider.\n• **Spotty Kitchen Wi-Fi & Tunnel GPS:** Pair WebSocket/MQTT alerts on restaurant tablets with automated phone/SMS fallback after 45 seconds unacknowledged, and smooth stale rider GPS with 30s TTL expiration.",
      mentalModel:
        "Split the platform by how data behaves: browsing uses a fast hexagonal neighborhood map and cached menus, checkout locks money and kitchen tickets inside an ACID vault, and live scooter tracking streams across an in-memory radar board without touching the order database.",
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
        "• **Batched Bipartite Dispatch (15–30s):** Significantly improves fleet efficiency and multi-order batching compared to greedy nearest-rider assignment, at the cost of a brief dispatch delay.\n• **In-Memory GPS State:** Sustains 250k location writes/sec in Redis without disk bottlenecks, while periodic 30s sampling to ClickHouse preserves route history for analytics.",
      usedInProduction:
        "Swiggy, Zomato, DoorDash, and Uber Eats (pioneers of the Uber H3 hexagonal grid).",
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
        "A polyglot e-commerce architecture separating fast Elasticsearch catalog discovery and high-availability DynamoDB carts from strict ACID PostgreSQL inventory holds and a durable Saga orchestrator for checkout.",
      whyItExists:
        "No single database fits every e-commerce workload: product search requires flexible attributes and faceted filters, shopping carts must stay available even during network hiccups, and checkout must strictly prevent overselling the last unit in a warehouse under heavy concurrency.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Faceted catalog search, persistent carts with guest-to-user login merge, multi-warehouse stock holds, and reliable checkout and fulfillment.\n• **Scale Math:** Extreme read skew (1000:1 browse-to-buy) paired with strict zero-oversell consistency during peak sales like Prime Day.\n\n2. **Core APIs & Polyglot Database Selection:**\n• **Catalog & Search (Document DB + Elasticsearch):** Stores flexible product specs (shoe sizes vs laptop RAM) and powers typo-tolerant search plus faceted filters (`Brand`, `16GB RAM`). Debezium CDC streams catalog updates into Elasticsearch in under a second.\n• **Shopping Cart (DynamoDB + Redis):** High-availability key-value store keyed by `(user_id or guest_id, sku)`.\n• **Inventory & Orders (Sharded PostgreSQL):** Holds `warehouse_inventory(sku_id, warehouse_id, total_qty, reserved_qty)` for atomic ACID stock updates.\n\n3. **Step-by-Step Request Flow (Search -> Cart -> Checkout Saga):**\n1. **Browse:** `GET /search?q=laptop` queries Elasticsearch for matching SKUs and hydrates live pricing and stock status from Redis.\n2. **Cart:** `PUT /cart/items` writes to DynamoDB without locking warehouse inventory (so bots cannot empty a store simply by adding items to carts).\n3. **Checkout Saga:** `POST /checkout` (with `Idempotency-Key`) triggers a durable Saga (e.g., Temporal): first run an atomic conditional SQL update (`SET reserved_qty = reserved_qty + qty WHERE total_qty - reserved_qty >= qty`), then authorize payment, then commit the order and emit a shipment event to Kafka. If payment fails, the Saga runs a compensating transaction to release `reserved_qty`.\n\n4. **Scaling, Soft Holds & Failure Handling:**\n• **Abandonment TTL:** Soft checkout reservations carry a 10-minute expiration (`expires_at`) so delayed Kafka jobs or sweepers return abandoned stock to the pool.\n• **Hot Deal SKUs:** Isolate viral deal items into partitioned Redis/SQL inventory buckets so thousands of buyers do not serialize on one database row.",
      mentalModel:
        "Browse and Cart operate like an open supermarket floor optimized for fast discovery and high availability, while Checkout steps up to a bank teller window that atomically locks the warehouse ledger before taking payment.",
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
        "• **Eventual Catalog vs ACID Checkout:** Allowing catalog prices and search results a sub-second CDC lag keeps browsing fast, while final checkout always reads authoritative price and stock from SQL.\n• **Checkout-Only Stock Holds:** Reserving stock only when entering checkout (with a 10-min TTL) stops cart-hoarding bots, though a popular item in your cart can sell out before you click Pay.",
      usedInProduction:
        "Amazon retail combines DynamoDB (Cart/Session), OpenSearch/Elasticsearch, Aurora/Oracle (Inventory/Orders), and durable Saga workflow engines.",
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
        "A fault-tolerant payment platform that isolates raw card numbers in a PCI-DSS token vault, prevents duplicate charges with idempotency keys, records balanced double-entry ledgers in ACID SQL, and routes dynamically across banks.",
      whyItExists:
        "Financial systems cannot tolerate lost pennies, double charges when a user's mobile connection retries, or raw credit card leaks. Even a 10-second timeout from an acquiring bank leaves payment status unknown unless backed by strict idempotency, immutable accounting, and automated reconciliation.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Card tokenization, idempotent payment execution, multi-processor smart routing, signed merchant webhooks, and daily bank reconciliation.\n• **Scale Math & Invariants:** Zero data loss (`RPO = 0`), zero duplicate charges, and all money stored as integer minor units (cents or paise, never floating-point numbers) with every transaction balancing to zero (`SUM(credits) == SUM(debits)`).\n\n2. **Core APIs & Database Selection:**\n• **PCI-DSS Card Vault:** An isolated security zone that encrypts raw card numbers (PANs) using KMS keys and returns an opaque token (`tok_9x`) so core application servers never touch sensitive card data.\n• **Idempotency & Ledger DB (PostgreSQL / Spanner):** Enforces a unique index on `(merchant_id, idempotency_key)` and stores an append-only `ledger_entries` table where every payment writes balanced `DEBIT` and `CREDIT` rows (reversals append new rows instead of mutating history).\n\n3. **Step-by-Step Request Flow (Card Pay -> Ledger -> Webhook):**\n1. The checkout iframe sends the raw card directly to the isolated PCI Vault and receives `tok_9x`.\n2. The client calls `POST /v1/charges` with an `Idempotency-Key`. The Gateway checks the idempotency table (`IN_PROGRESS` rejects parallel duplicates with 409; `COMPLETED` replays the saved JSON response).\n3. The Orchestrator commits a `PENDING` payment state in 1ms (never holding a DB lock open during external network calls!), selects the healthiest acquiring bank via a smart PSP router, and executes the charge.\n4. Once captured, it commits balanced `DEBIT` (customer/clearing) and `CREDIT` (merchant + platform fee) ledger rows and sends an HMAC-SHA256 signed webhook to the merchant.\n\n4. **Scaling, Timeouts & Reconciliation:**\n• **Ambiguous Bank Timeouts:** If an external bank times out after 10 seconds, never assume failure or blindly retry. Mark the payment `PENDING_RECON`, query the bank's status inquiry API, and verify via webhooks.\n• **T+1 Settlement Reconciliation:** Daily batch jobs cross-check internal `ledger_entries` against external bank CSV/ISO settlement files to alert on any 1-cent drift.",
      mentalModel:
        "Think of an armored bank clearinghouse: card numbers stay sealed inside an isolated vault room (`tok_123`), every cent moved leaves balanced permanent ink (`DEBIT Alice -$100`, `CREDIT Merchant +$97`, `CREDIT Fee +$3`), and nightly accountants cross-check every bank settlement sheet.",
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
        "• **Out-of-Band Bank Calls:** Recording `PENDING` before calling the bank avoids holding database locks across slow 500ms+ network calls, requiring a reconciliation state machine for ambiguous timeouts.\n• **Append-Only Ledger:** Never updating or deleting ledger rows guarantees an immutable audit trail for banking regulators, though reading current balances requires maintaining a synchronized balance snapshot.",
      usedInProduction:
        "Stripe's Ledger/Documenter architecture, Razorpay, Adyen, and Square financial engines.",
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
        "A high-contention seat booking engine that serves movie listings from CDN and Redis, places 10-minute atomic multi-seat holds in Redis Lua backed by PostgreSQL locks, and smooths concert surges with an edge waiting room.",
      whyItExists:
        "Blockbuster premieres and concert drops send hundreds of thousands of fans clicking the exact same seats at once. Without atomic multi-seat locking, edge queuing, and careful handling of late payment webhooks vs expired locks, seats get double-booked or stuck unavailable.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Browse cities/movies/showtimes, view live seat maps, lock multiple adjacent seats atomically for 10 minutes during checkout, and confirm bookings via payment webhooks.\n• **Scale Math:** ~95% read traffic for browsing listings, contrasted with extreme write contention on 200–500 seats per show (or 50k+ stadium seats during flash concert drops).\n\n2. **Core APIs & Database Selection:**\n• **CDN + Redis Browse Cache:** Serves theater layouts and showtimes in milliseconds.\n• **Redis Cluster (Lua Scripts):** Holds short-lived multi-seat locks (`lock:show:{showId}:seat:{seatId}`) with a 600-second TTL. A single-threaded Lua script checks and locks all requested seats together so a user never ends up holding 2 of 4 seats.\n• **Sharded PostgreSQL (`show_id` shard key):** Stores the authoritative `show_seats(show_id, seat_id, status, booking_id, locked_until, version)` table so single shows never span shards.\n\n3. **Step-by-Step Request Flow (Browse -> Lock -> Confirm):**\n1. **Browse:** Users load cached theater layouts; live seat status updates stream over SSE/WebSockets via Redis Pub/Sub batched every 200ms.\n2. **Waiting Room & Seat Lock:** For flash concerts, an Edge Virtual Waiting Room admits users at a steady rate. When a user picks `[G12, G13]`, the Booking Service runs the Redis Lua script (`EX 600`) and mirrors `status = 'LOCKED', locked_until = NOW() + 10m` in Postgres.\n3. **Checkout & Confirm:** After payment succeeds, Postgres atomically verifies ownership (`WHERE booking_id = :id AND status = 'LOCKED'`) and transitions seats to `BOOKED`.\n\n4. **Scaling, Late Webhooks & Failure Handling:**\n• **Late-Webhook vs Expired-Lock Race:** If a bank webhook arrives at 10m05s after the lock expired, Postgres checks whether the seats are still free—if another buyer already claimed them, it automatically triggers an instant refund.\n• **Redis Failover Safety:** Writing `locked_until` into Postgres right after the Redis Lua lock ensures zero double-bookings even if a Redis node crashes.",
      mentalModel:
        "Picking seat `G12` starts a 10-minute stopwatch in Redis (`SET NX EX 600`). Nobody else can click `G12` while you pay—and if your card fails or 10 minutes run out, the stopwatch expires and `G12` turns green again.",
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
        "• **Redis Lua + Postgres Mirroring:** Keeps rapid seat-click checks at sub-millisecond speed in Redis while guaranteeing ACID durability in Postgres even across Redis failovers.\n• **Edge Virtual Waiting Room:** Adds a queue screen during blockbuster drops, but prevents 100k+ browsers from crashing checkout databases.",
      usedInProduction:
        "BookMyShow, Ticketmaster (Virtual Waiting Room), and Airline GDS reservation platforms.",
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
