export interface MentorEnrichment {
  clarifyingQuestions: { question: string; impact: string }[];
  nfrAchievementTable: { requirement: string; howAchieved: string }[];
  requestFlowSteps: string[];
  capAndConsistencyDecision: string;
}

export const unifiedMentorEnrichments: Record<string, MentorEnrichment> = {
  "sd-lld-case-1": {
    clarifyingQuestions: [
      { question: "How many floors, spots, and parallel entry/exit gates exist?", impact: "Multiple parallel gates require per-spot or per-gate locking instead of a single global ParkingLot lock." },
      { question: "Which vehicle types (Motorcycle, Car, Truck, EV) and spot rules apply?", impact: "Determines polymorphic compatibility (can a Motorcycle fit in a Compact spot?) and EV charger pricing." },
      { question: "Should we assign the nearest spot to each entrance gate or any free spot?", impact: "Nearest-spot UX requires per-gate Min-Heaps (O(log S)) rather than a simple FIFO queue." },
      { question: "Do we need offline resilience if cloud internet drops at a basement garage?", impact: "Requires an edge controller or local SQLite buffer for gate barriers." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Double-Booking", howAchieved: "Atomic Redis Lua pop + PostgreSQL optimistic version check on ParkingSpot." },
      { requirement: "Low Gate Latency (<150ms)", howAchieved: "Per-gate Redis Sorted Sets (ZSET) avoid O(F*S) full-lot scans." },
      { requirement: "High Availability", howAchieved: "Stateless Parking Service pods behind L7 LB + local gate fallback." },
      { requirement: "Payment Durability", howAchieved: "Charge payment gateway with idempotency key BEFORE freeing the spot." },
    ],
    requestFlowSteps: [
      "Car arrives at Gate 2; ANPR camera reads plate and sends POST /v1/parking/enter.",
      "Load Balancer routes to a stateless Parking Service pod.",
      "Parking Service pops the lowest-distance compatible spot from Gate 2's Redis ZSET.",
      "Parking Service persists an ACTIVE Ticket in PostgreSQL and opens the barrier.",
      "On exit, terminal scans ticket, PricingStrategy computes fee, payment is charged first, and spot returns to Redis.",
    ],
    capAndConsistencyDecision:
      "**CP (Strong Consistency)** for spot assignment and ticket payment: we never want two cars assigned the same physical bay. PostgreSQL ACID + atomic Redis Lua ensures strict single-occupancy.",
  },

  "sd-lld-case-2": {
    clarifyingQuestions: [
      { question: "How many floors and elevator cars, and is this single-shaft or multi-bank?", impact: "Multi-car banks need a central Dispatch Scheduler scoring ETAs across all cars." },
      { question: "Do we use standard UP/DOWN hall buttons or Destination Dispatch keypads?", impact: "Destination Dispatch groups riders going to the same floor, changing the scheduling algorithm." },
      { question: "What happens if cloud internet disconnects?", impact: "Safety-critical dispatch MUST run on a local building Edge Controller, never over WAN." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-20ms Dispatch", howAchieved: "On-premise Edge Controller communicates over local CAN/MQTT bus." },
      { requirement: "Safety Determinism", howAchieved: "Hardware PLC interlocks prevent door opening while moving or overweight." },
      { requirement: "Zero Starvation", howAchieved: "LOOK/SCAN directional scheduling serves all stops in one sweep before reversing." },
    ],
    requestFlowSteps: [
      "Passenger presses UP on Floor 8 hall panel.",
      "Panel emits HallCall(floor=8, UP) over local bus to Building Edge Hub.",
      "ElevatorController runs LOOK SchedulingStrategy across all cars' states and TreeSets.",
      "Best car adds Floor 8 to its upStops TreeSet and hardware PLC drives the motor.",
      "Upon arrival, car notifies Observer floor displays and opens doors.",
    ],
    capAndConsistencyDecision:
      "**Local Single-Leader State (Edge CP)** with active-standby failover: elevator stop queues are authoritative on the local Edge Controller; telemetry syncs asynchronously to cloud TimescaleDB.",
  },

  "sd-hld-case-1": {
    clarifyingQuestions: [
      { question: "What is the expected write QPS vs read (redirect) QPS?", impact: "100:1 read-heavy ratio (~12k+ read QPS) drives a CDN + Redis + Bloom Filter read path." },
      { question: "Should short URLs support custom aliases and expiration TTLs?", impact: "Custom aliases require uniqueness checks; TTLs favor native DB TTL expiry over batch deletes." },
      { question: "Do we need click analytics (counts, geo, referrer) and HTTP 301 vs 302?", impact: "301 caches in browsers (cuts server load but hides clicks); 302 hits our server so analytics stay accurate." },
      { question: "How long should the short code be?", impact: "7 Base62 chars (62^7 = 3.5 trillion) covers 100M/month for ~3,000 years." },
    ],
    nfrAchievementTable: [
      { requirement: "Low Redirect Latency (<15ms)", howAchieved: "CDN edge cache + Bloom Filter + Redis Cluster in-memory lookup." },
      { requirement: "Zero Hash Collisions", howAchieved: "ZooKeeper-allocated 1M counter ranges encoded in Base62 (no MD5 retry)." },
      { requirement: "High Availability (99.99%)", howAchieved: "Stateless app pods + multi-AZ DynamoDB/Cassandra + Redis replicas." },
      { requirement: "Bot/404 Flood Protection", howAchieved: "In-memory Bloom Filter rejects nonexistent short codes before hitting Redis/DB." },
    ],
    requestFlowSteps: [
      "Write: Client sends POST /v1/urls with longUrl -> Load Balancer -> App Server.",
      "App Server increments its ZooKeeper-leased counter and Base62-encodes it into a 7-char key.",
      "App Server writes (shortCode -> longUrl) to DynamoDB and warms Redis.",
      "Read: Visitor clicks short URL -> DNS resolves -> CDN checks edge cache -> Load Balancer -> App Server.",
      "App Server checks Bloom Filter -> Redis (hit returns 302 Location immediately; miss queries DynamoDB) -> emits click event to Kafka.",
    ],
    capAndConsistencyDecision:
      "**AP (Availability + Partition Tolerance)** on reads: slightly stale analytics or a 1-second cache propagation delay is fine, whereas redirect downtime breaks links globally. DynamoDB/Cassandra with local Redis replicas favors fast available reads.",
  },

  "sd-hld-case-11": {
    clarifyingQuestions: [
      { question: "Do we need 1-to-1 chat, group chat (max group size?), and media attachments?", impact: "Groups up to 1,000 members require async fan-out; media goes to S3+CDN, never through chat DB." },
      { question: "Should messages be stored permanently on servers or deleted after delivery?", impact: "WhatsApp deletes messages from server queues once delivered to save storage; multi-device requires short retention." },
      { question: "Do we need Sent / Delivered / Read ticks and Last Seen presence?", impact: "Requires monotonic receipt state updates and lightweight Redis heartbeat TTLs." },
    ],
    nfrAchievementTable: [
      { requirement: "Real-Time Delivery (<100ms)", howAchieved: "Persistent WebSockets to Chat Gateways + Redis session registry." },
      { requirement: "Strict Message Ordering", howAchieved: "Per-chat Snowflake/lamport sequence IDs + single-chat partition in ScyllaDB." },
      { requirement: "Offline Reliability", howAchieved: "Undelivered messages persist in ScyllaDB inbox until client ACK." },
      { requirement: "Media Scalability", howAchieved: "Direct-to-S3 encrypted blob upload + CDN download URLs." },
    ],
    requestFlowSteps: [
      "1. Client A encrypts the message locally and sends `{msgId, to: userB, ciphertext}` over its persistent WebSocket (`wss://`) to Chat Gateway A.",
      "2. Gateway A checks idempotency (`SETNX` in Redis), generates a monotonic `sequenceId`, and immediately returns `ACK_SENT` (1 grey tick) to Client A.",
      "3. Message Router queries Redis (`GET user:userB:node`) to find which gateway holds Bob's open WebSocket.",
      "4. **If Bob is online (on Gateway B):** Gateway A forwards the packet via Kafka/gRPC to Gateway B, which pushes it down Bob's socket.",
      "5. **If Bob is offline:** Router persists the message in Cassandra `offline_inbox` (30-day TTL) and triggers APNs/FCM push notification to wake Bob's phone.",
      "6. When Bob's app receives the frame, it replies with `ACK_DELIVERED` -> server forwards 2 grey ticks to Alice and deletes the temporary message from Cassandra.",
      "7. When Bob opens the chat, his app sends `ACK_READ` -> server forwards 2 blue ticks to Alice.",
    ],
    capAndConsistencyDecision:
      "**AP with Causal Per-Chat Ordering**: During a partition, gateways keep accepting messages and queue them in ScyllaDB (`W=quorum` or `local_quorum`), delivering in sequence once reconnected.",
  },

  "sd-hld-case-13": {
    clarifyingQuestions: [
      { question: "What is the DAU and daily photo/Reel upload volume?", impact: "500M DAU and 100M uploads/day dictate S3 + multi-CDN for media and sharded feeds." },
      { question: "How do we handle celebrities with 50M+ followers?", impact: "Pure push fan-out melts Redis; Hybrid Fan-Out (push for regular users, pull-merge for celebrities) is mandatory." },
      { question: "Do viral posts get millions of likes per minute?", impact: "Yes -> requires Sharded Like Counters instead of updating one DB row." },
    ],
    nfrAchievementTable: [
      { requirement: "Fast Feed Load (<200ms)", howAchieved: "Precomputed Redis feed lists for regular follows + parallel celebrity pull." },
      { requirement: "Global Media Speed", howAchieved: "S3 origin + multi-CDN edge caching of WebP images and HLS Reels." },
      { requirement: "Viral Like Throughput", howAchieved: "Sharded Redis counters (`like:{postId}#0..99`) flushed asynchronously to DB." },
    ],
    requestFlowSteps: [
      "Upload: Client gets pre-signed S3 URL -> uploads media -> Kafka triggers resize/transcode workers.",
      "Post metadata saves to Cassandra/Vitess; non-celebrity posts fan-out postId to followers' Redis feeds.",
      "Read: Client requests Home Feed -> Feed Service reads Redis list + merges followed celebrities -> hydrates from cache/CDN.",
    ],
    capAndConsistencyDecision:
      "**AP (Eventual Consistency)**: If a new post takes 1–2 seconds to appear in a follower's feed or a like count lags by 3 seconds, user experience remains smooth without blocking writes.",
  },

  "sd-hld-case-17": {
    clarifyingQuestions: [
      { question: "How long should selected seats be locked during checkout?", impact: "A 10-minute hold must use Redis TTL locks (`SET NX EX 600`), not long-lived SQL row locks." },
      { question: "Do we expect flash traffic on blockbuster movie premieres?", impact: "Yes -> needs CDN for static theater/movie pages and Virtual Waiting Room for premiere spikes." },
      { question: "What if two users click the exact same seat at the same millisecond?", impact: "Redis atomic `SETNX` + PostgreSQL `UNIQUE(show_id, seat_id)` guarantees only one wins." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Double-Booking", howAchieved: "Redis atomic lock for 10-min hold + PostgreSQL ACID commit with optimistic version." },
      { requirement: "Auto-Release Abandoned Seats", howAchieved: "Redis TTL expiration automatically frees seats if payment is not completed." },
      { requirement: "Fast Catalog Browsing", howAchieved: "CDN + Redis cache for city, movie, and showtime listings." },
    ],
    requestFlowSteps: [
      "User browses movies/shows served from CDN and Redis catalog cache.",
      "User selects seats D4, D5 -> Seat Lock Service runs atomic Redis lock (TTL 10m).",
      "User completes payment -> Booking Service verifies lock ownership, marks ShowSeat BOOKED in PostgreSQL, and issues ticket.",
      "If payment fails or TTL expires, seats become AVAILABLE immediately.",
    ],
    capAndConsistencyDecision:
      "**CP (Strong Consistency)** for seat reservation and booking confirmation: never sell the same seat twice. **AP** for browsing movie listings and theater schedules.",
  },

  "sd-lld-case-5": {
    clarifyingQuestions: [
      { question: "Which split types (Equal, Exact, Percentage) and currencies are required?", impact: "Requires Strategy Pattern for split calculation and integer minor units (cents/paise) to avoid float rounding bugs." },
      { question: "Do users need group-level debt simplification (minimum transactions)?", impact: "Requires greedy min/max heap matching over net group balances." },
      { question: "How fast must group balance dashboards load?", impact: "Materialized `net_balances` table makes dashboard reads O(members) instead of O(all historical expenses)." },
    ],
    nfrAchievementTable: [
      { requirement: "100% Penny Accuracy", howAchieved: "Store all amounts in integer minor units (cents/paise); distribute remainder deterministically." },
      { requirement: "Idempotent Writes", howAchieved: "Client Idempotency-Key prevents duplicate expenses on mobile retries." },
      { requirement: "Fast Balance Reads", howAchieved: "Materialized `net_balances` updated inside the same PostgreSQL ACID transaction." },
    ],
    requestFlowSteps: [
      "User submits POST /v1/groups/{id}/expenses with Idempotency-Key.",
      "API Gateway authenticates JWT and routes to Expense Service.",
      "SplitStrategy validates sum(splits) == totalAmount.",
      "PostgreSQL transaction inserts Expense + Splits and updates net_balances atomically; Kafka sends push alerts.",
    ],
    capAndConsistencyDecision:
      "**CP (ACID Consistency)** on expense creation and settlements sharded by `group_id`, ensuring group balances always sum to zero.",
  },

  "sd-hld-case-16": {
    clarifyingQuestions: [
      { question: "Will we store raw card numbers (PAN) directly?", impact: "Must isolate raw PANs inside a PCI-DSS Tokenization Vault; core services only see tokens." },
      { question: "What happens if a merchant or mobile app retries a payment request due to timeout?", impact: "Mandatory Idempotency-Key checked atomically so the customer is never charged twice." },
      { question: "What if our primary PSP (e.g., Stripe) goes down?", impact: "Smart PSP Router with circuit breakers fails over to a secondary PSP (Adyen/Razorpay)." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Double-Charges", howAchieved: "Idempotency-Key enforced via Redis + PostgreSQL UNIQUE constraint." },
      { requirement: "Zero Financial Drift", howAchieved: "Immutable Double-Entry Ledger (every tx writes balanced DEBIT + CREDIT)." },
      { requirement: "99.999% Availability", howAchieved: "Multi-PSP Smart Router with circuit breakers and automatic failover." },
    ],
    requestFlowSteps: [
      "Checkout sends POST /v1/charges with Idempotency-Key and tokenized card.",
      "PaymentService checks IdempotencyStore; if new, writes PENDING ledger entry.",
      "Smart PSP Router picks healthiest PSP via PspAdapter and executes charge.",
      "Ledger updates to CAPTURED, webhook fires via Kafka, and T+1 reconciliation verifies bank settlement.",
    ],
    capAndConsistencyDecision:
      "**CP (Strict ACID)** for ledger and idempotency state (`SERIALIZABLE` / row locks in Multi-AZ PostgreSQL): financial accuracy always beats accepting unverified writes.",
  },

  "sd-hld-case-15": {
    clarifyingQuestions: [
      { question: "What is the read-to-write ratio (browsing catalog vs placing orders)?", impact: "100:1 read-heavy browsing uses CDN + Elasticsearch + Redis; checkout uses ACID inventory." },
      { question: "How do we avoid overselling when 1,000 users checkout the last 5 units?", impact: "Atomic warehouse inventory reservation (`available >= qty`) with TTL before payment capture." },
      { question: "Should checkout use Two-Phase Commit (2PC) across Inventory and Payment?", impact: "No — 2PC locks rows across external PSPs; Saga + Outbox Pattern scales without distributed locks." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-100ms Search", howAchieved: "Elasticsearch inverted index + Redis product detail cache + CDN images." },
      { requirement: "Zero Overselling", howAchieved: "Atomic PostgreSQL stock reservation + deterministic Saga compensation on payment failure." },
      { requirement: "Reliable Event Delivery", howAchieved: "Transactional Outbox Pattern guarantees DB order commit and Kafka event stay in sync." },
    ],
    requestFlowSteps: [
      "User searches catalog via Elasticsearch and views cached product page.",
      "CheckoutService reserves warehouse stock atomically in PostgreSQL.",
      "PaymentGateway charges customer; on failure, CheckoutService compensates by releasing stock.",
      "Order commits with Outbox row -> Kafka triggers warehouse fulfillment and notifications.",
    ],
    capAndConsistencyDecision:
      "**AP** for product catalog & cart browsing; **CP** for inventory reservation and order payment commitment.",
  },

  "sd-hld-case-10": {
    clarifyingQuestions: [
      { question: "Which channels (Push, SMS, Email) and priority tiers (OTP vs Marketing) are needed?", impact: "OTPs cannot wait behind 10M promo emails -> separate priority Kafka topics." },
      { question: "How do we respect user opt-outs and avoid spamming duplicate alerts?", impact: "Preference Guard + Redis deduplication key before enqueuing." },
      { question: "What if Twilio or FCM throttles or returns 5xx?", impact: "Per-vendor token buckets, exponential backoff retries, and Dead Letter Queues (DLQ)." },
    ],
    nfrAchievementTable: [
      { requirement: "OTP Latency (<2s)", howAchieved: "Dedicated high-priority `otp` Kafka topic isolated from bulk marketing." },
      { requirement: "No Duplicate Spam", howAchieved: "Idempotency/dedup key in Redis with short TTL." },
      { requirement: "Fault Isolation", howAchieved: "Separate Channel Workers + DLQ so an SMS outage never blocks Push/Email." },
    ],
    requestFlowSteps: [
      "Upstream service calls Notification API with recipient, templateId, channel, and dedupKey.",
      "PreferenceService verifies user opt-in; TemplateEngine renders payload.",
      "Message publishes to priority Kafka topic (`otp` / `transactional` / `marketing`).",
      "Channel Worker calls APNS/FCM/Twilio/SES and logs delivery status.",
    ],
    capAndConsistencyDecision:
      "**AP with At-Least-Once Delivery**: Kafka + retries ensure notifications are not lost, while idempotency keys guard against duplicate sends.",
  },

  "sd-hld-case-14": {
    clarifyingQuestions: [
      { question: "How frequently do delivery riders send GPS updates?", impact: "500k riders × every 4s = 125k GPS writes/sec -> Redis Geo/H3, never SQL." },
      { question: "How do we handle menu/price changes while a user is checking out?", impact: "Checkout re-validates authoritative restaurant prices and item availability before charging." },
      { question: "What happens if no rider accepts within 60 seconds?", impact: "Dispatch retries with expanded radius or raises surge/incentive asynchronously." },
    ],
    nfrAchievementTable: [
      { requirement: "Fast Restaurant Discovery", howAchieved: "Elasticsearch Geo queries + Redis menu cache partitioned by city." },
      { requirement: "Reliable Order Lifecycle", howAchieved: "Kafka-backed Order Saga (Payment -> Restaurant -> Rider Dispatch)." },
      { requirement: "Live GPS Tracking", howAchieved: "Rider coordinates stored in Redis Geo/H3 and streamed via WSS/SSE to customer." },
    ],
    requestFlowSteps: [
      "Customer searches nearby restaurants via Elasticsearch Geo.",
      "Customer builds Cart (with DiscountDecorator coupons) and pays -> Order Saga starts.",
      "Restaurant confirms prep -> Dispatch Engine queries Redis Geo/H3 for nearest riders.",
      "Assigned rider streams GPS every 4s -> Customer watches live map via WebSocket/SSE.",
    ],
    capAndConsistencyDecision:
      "**AP** for live rider GPS and restaurant browsing; **CP** for order payment and single-rider assignment lock.",
  },

  "sd-hld-case-2": {
    clarifyingQuestions: [
      { question: "Should rate limiting happen at the API Gateway or inside each microservice?", impact: "At the API Gateway (Envoy/Kong) so abusive traffic is rejected before wasting backend compute." },
      { question: "Which algorithm: Token Bucket, Fixed Window, or Sliding Window Counter?", impact: "Token Bucket allows controlled bursts; Sliding Window Counter prevents 2x boundary spikes in O(1) memory." },
      { question: "What if Redis goes down or slows down?", impact: "Fail-open with local in-memory fallback so a cache glitch never causes a total API outage." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-2ms Overhead", howAchieved: "Single-round-trip Redis Lua script (`EVALSHA`) co-located in-region." },
      { requirement: "Race-Free Counting", howAchieved: "Redis executes Lua atomically on single-threaded shard event loop." },
      { requirement: "Resilience on Redis Fail", howAchieved: "Circuit breaker fails open (or falls back to local pod token bucket)." },
    ],
    requestFlowSteps: [
      "Client sends API request -> hits API Gateway middleware.",
      "Gateway extracts client key (userId / IP / API key) and matching rate rule.",
      "Gateway runs atomic Redis Lua script to check & decrement quota.",
      "If allowed, forwards upstream with `X-RateLimit-Remaining`; else returns `429 Too Many Requests`.",
    ],
    capAndConsistencyDecision:
      "**AP (Availability over Strict Global Precision)**: Brief eventual sync or failing open during a Redis partition is preferred over dropping 100% of legitimate customer traffic.",
  },

  "sd-hld-case-6": {
    clarifyingQuestions: [
      { question: "How many active drivers and how often do they ping GPS?", impact: "5M drivers every 4s = 1.25M writes/sec -> requires Redis Geo/H3 partitioned by city." },
      { question: "How do we prevent two riders from being matched to the same driver?", impact: "Distributed lock (`SETNX` with 15s offer TTL) on `driver:{id}` during dispatch." },
      { question: "Why H3 hexagonal cells over simple lat/lng SQL queries?", impact: "Hexagons have uniform neighbor distances and O(1) cell-ID lookups in Redis." },
    ],
    nfrAchievementTable: [
      { requirement: "1.25M GPS Writes/Sec", howAchieved: "In-memory Redis Geo/H3 sharded by city; historical routes archived via Kafka." },
      { requirement: "Zero Double-Dispatch", howAchieved: "Atomic Redis lock on driver during 15-second ride offer window." },
      { requirement: "Low Matching Latency", howAchieved: "Query only K-ring neighboring H3 cells around pickup point." },
    ],
    requestFlowSteps: [
      "Drivers stream GPS every 4s over WSS -> Location Service updates Redis H3 index.",
      "Rider requests ride -> PricingStrategy computes upfront fare with surge.",
      "Dispatch queries nearby H3 cells, locks top driver, and sends push offer.",
      "Driver accepts -> Trip transitions to IN_PROGRESS and streams live route.",
    ],
    capAndConsistencyDecision:
      "**AP** for continuous GPS ingestion; **CP** for driver offer locking and trip state transitions.",
  },

  "sd-hld-case-7": {
    clarifyingQuestions: [
      { question: "What is the follower distribution (normal users vs mega-celebrities)?", impact: "Mega-celebrities (50M followers) break pure fan-out-on-write -> Hybrid Push/Pull is required." },
      { question: "Should Home Timeline be strictly chronological or ML-ranked?", impact: "Chronological can be served directly from Redis ID lists; ranked merges and scores top candidates." },
      { question: "How fast must a new post appear in followers' feeds?", impact: "Within 1–5 seconds via Kafka fan-out workers." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-200ms Timeline Read", howAchieved: "Precomputed Redis `timeline:{userId}` lists (800 post IDs) + object cache." },
      { requirement: "No Celebrity Fan-Out Storm", howAchieved: "Skip write fan-out above 100k followers; merge celebrity posts at read time." },
      { requirement: "Memory Efficiency", howAchieved: "Store only 8-byte Snowflake post IDs in Redis lists, hydrating full JSON from cache." },
    ],
    requestFlowSteps: [
      "Author posts -> Tweet Service saves to Cassandra/MySQL and emits to Kafka.",
      "If followers < 100k, Fan-Out Workers push postId to followers' Redis timelines.",
      "Reader requests Home Timeline -> Service reads Redis list + pulls followed celebrities' latest posts -> hydrates & returns.",
    ],
    capAndConsistencyDecision:
      "**AP (Eventual Consistency)**: High availability and <200ms timeline reads matter far more than instantaneous global visibility of a tweet.",
  },

  "sd-hld-case-4": {
    clarifyingQuestions: [
      { question: "What video resolutions and adaptive streaming protocols are needed?", impact: "360p to 4K via HLS/DASH Adaptive Bitrate (ABR) chunks so players switch quality smoothly." },
      { question: "How do we make 1-hour 4K uploads playable in minutes?", impact: "GOP-aligned chunk splitting + parallel FFmpeg DAG transcoding workers." },
      { question: "How do we serve billions of views without melting origin servers?", impact: "Multi-CDN edge POPs cache 95%+ of immutable video segments." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Buffering", howAchieved: "HLS/DASH ABR segments + Multi-CDN edge delivery close to ISPs." },
      { requirement: "Fast Transcoding", howAchieved: "Split raw video into GOP chunks and encode bitrates in parallel via Kafka DAG." },
      { requirement: "High Upload Durability", howAchieved: "Direct-to-S3 resumable multipart uploads." },
    ],
    requestFlowSteps: [
      "Creator uploads raw video chunks directly to S3 via pre-signed URLs.",
      "S3 event triggers Kafka -> Transcoding DAG splits GOPs and encodes 360p/720p/1080p/4K.",
      "ManifestBuilder writes `master.m3u8` and segments back to S3.",
      "Viewer clicks Play -> CDN streams nearest-POP segments; ABR player adapts bitrate dynamically.",
    ],
    capAndConsistencyDecision:
      "**AP** for video playback and view counts; **Strong Consistency** for video metadata ownership and monetization state.",
  },

  "sd-hld-case-12": {
    clarifyingQuestions: [
      { question: "Are channels public, private, and supporting threaded replies + full-text search?", impact: "Requires workspace RBAC checks, `parent_id` threading, and Elasticsearch indexing." },
      { question: "How do we track unread counts across 10k-member channels without N×M rows?", impact: "Store one `last_read_msg_id` watermark per `(user_id, channel_id)`." },
    ],
    nfrAchievementTable: [
      { requirement: "Real-Time Broadcast (<100ms)", howAchieved: "WebSocket Gateways + Redis Pub/Sub channel fan-out." },
      { requirement: "O(1) Unread Tracking", howAchieved: "Single `read_cursors` watermark row instead of per-message read flags." },
      { requirement: "Tenant Isolation & Scale", howAchieved: "Shard SQL messages and search indices by `workspace_id`." },
    ],
    requestFlowSteps: [
      "User posts message in `#backend` over WebSocket.",
      "Channel Router validates workspace membership and persists message in sharded PostgreSQL/Vitess.",
      "Event publishes to Kafka -> Edge Gateways push to online channel members; Search worker indexes in Elasticsearch.",
    ],
    capAndConsistencyDecision:
      "**AP with Monotonic Per-Channel Ordering**: Partitioning by `(workspace_id, channel_id)` keeps channel history ordered and fast.",
  },

  "sd-hld-case-5": {
    clarifyingQuestions: [
      { question: "How many concurrent users hit the sale at launch vs actual stock?", impact: "10M users for 100k items = 100:1 contention -> needs Virtual Waiting Room + Redis Lua." },
      { question: "Can one user buy multiple units?", impact: "Enforce per-user purchase cap via unique `(user_id, flash_sale_id)` constraint." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Overselling", howAchieved: "Atomic Redis Lua `DECRBY` (>= 0 check) + PostgreSQL unique order guard." },
      { requirement: "Survive 500k+ RPS", howAchieved: "CDN static sale pages + Edge Virtual Waiting Room + sharded Redis stock." },
      { requirement: "Reclaim Unpaid Stock", howAchieved: "5-minute reservation TTL releases stock automatically if payment fails." },
    ],
    requestFlowSteps: [
      "Users enter Virtual Waiting Room; admitted users receive signed queue tokens.",
      "Admitted user clicks Buy -> Redis Lua atomically decrements SKU stock and creates 5-min Reservation.",
      "User pays -> Kafka `OrderConfirmed` persists final Order in PostgreSQL.",
    ],
    capAndConsistencyDecision:
      "**CP** for inventory decrement (never sell < 0); **AP** at the CDN/waiting-room layer to shed excess load gracefully.",
  },

  "sd-hld-case-8": {
    clarifyingQuestions: [
      { question: "What eviction policy and TTL semantics are required?", impact: "O(1) HashMap + Doubly Linked List for LRU (or W-TinyLFU) + lazy & active TTL." },
      { question: "How do clients know which shard owns a key when nodes scale?", impact: "Consistent Hash Ring with virtual nodes (or 16,384 slots) minimizes key movement." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-ms Latency", howAchieved: "In-memory O(1) HashMap + DLL with direct smart-client routing." },
      { requirement: "Balanced Sharding", howAchieved: "Consistent Hashing with 150+ virtual nodes per physical node." },
      { requirement: "High Availability", howAchieved: "Primary-Replica shard pairs with Gossip/Sentinel automatic failover." },
    ],
    requestFlowSteps: [
      "Smart client hashes key onto Consistent Hash Ring to locate primary shard.",
      "Primary executes GET/SET in O(1), updates LRU recency, and streams write to replica.",
      "Periodic RDB/AOF snapshots enable fast crash recovery.",
    ],
    capAndConsistencyDecision:
      "**AP by default** (async primary->replica replication for sub-ms writes), with optional `WAIT` for stronger durability.",
  },

  "sd-lld-case-8": {
    clarifyingQuestions: [
      { question: "Must GET and PUT both run in strict O(1) time under concurrent threads?", impact: "HashMap + custom Doubly Linked List + Lock Striping across segments." },
      { question: "How should expired TTL keys be cleaned up?", impact: "Lazy deletion on `get()` + periodic background sampling." },
    ],
    nfrAchievementTable: [
      { requirement: "O(1) GET & PUT", howAchieved: "HashMap<K, Node> paired with custom DoublyLinkedList." },
      { requirement: "Multi-Core Scalability", howAchieved: "Lock Striping (16/64 independent LRU segments) avoids global lock." },
      { requirement: "Pluggable Eviction", howAchieved: "EvictionPolicy interface cleanly swaps LRU, LFU, or FIFO." },
    ],
    requestFlowSteps: [
      "Client hashes key to select segment lock.",
      "On GET: check map -> if expired, remove & return null; else move node to DLL head.",
      "On PUT: if at capacity, evict DLL tail -> insert new node at DLL head.",
    ],
    capAndConsistencyDecision:
      "**Strong Per-Node Linearizability** via segment-level `ReentrantLock`s in memory.",
  },

  "sd-hld-case-9": {
    clarifyingQuestions: [
      { question: "How do we avoid DDoS-ing a single website while crawling at 2,000 pages/sec?", impact: "Two-stage URL Frontier: front priority queues + back per-host politeness queues." },
      { question: "How do we detect duplicate URLs and near-duplicate web pages?", impact: "Bloom Filter for seen URLs; SimHash fingerprints for content deduplication." },
    ],
    nfrAchievementTable: [
      { requirement: "Domain Politeness", howAchieved: "Per-domain back-queues enforce crawl delay and `robots.txt` rules." },
      { requirement: "High Fetch Throughput", howAchieved: "Async non-blocking HTTP/DNS fetchers decoupled via Kafka." },
      { requirement: "Dedup at Billion Scale", howAchieved: "Compact Bloom Filter + SimHash avoids storing raw seen-URL tables in RAM." },
    ],
    requestFlowSteps: [
      "URL Frontier dispatches next ready URL respecting domain politeness delay.",
      "Fetcher checks `robots.txt`, downloads HTML, and stores raw content in S3.",
      "Parser extracts links -> Bloom Filter drops seen URLs -> new URLs re-enter Frontier.",
    ],
    capAndConsistencyDecision:
      "**AP (Best-Effort Eventual Crawl)**: Crawling a rare duplicate page during a partition is acceptable compared to stalling the frontier.",
  },

  "sd-hld-case-18": {
    clarifyingQuestions: [
      { question: "Do we re-upload a whole 2GB video when only 1KB changes?", impact: "No — split files into 4MB chunks, SHA-256 hash them, and upload only changed blocks." },
      { question: "How do we handle two devices editing the same file offline?", impact: "Optimistic version check (`baseVersion`) forks a conflicted copy instead of silent overwrite." },
    ],
    nfrAchievementTable: [
      { requirement: "Minimal Bandwidth", howAchieved: "4MB chunking + SHA-256 content-addressed deduplication." },
      { requirement: "11-Nines Durability", howAchieved: "Immutable encrypted chunks stored in S3 with cross-AZ replication." },
      { requirement: "Instant Multi-Device Sync", howAchieved: "WebSocket/Long-Poll notification service pushes delta metadata." },
    ],
    requestFlowSteps: [
      "Sync client splits modified file into 4MB chunks and computes SHA-256 hashes.",
      "Client asks Metadata Service `/chunks/exists` which hashes are missing.",
      "Client uploads only delta chunks to S3 and commits new `file_version` in PostgreSQL.",
      "Notification Service pushes delta alert to user's other online devices.",
    ],
    capAndConsistencyDecision:
      "**CP** on metadata version commits (optimistic locking prevents lost updates); **AP** on immutable S3 block reads.",
  },

  "sd-hld-case-19": {
    clarifyingQuestions: [
      { question: "What is the maximum acceptable latency per keystroke?", impact: "Must stay under 50ms -> requires in-memory Trie with precomputed `topK` at every node." },
      { question: "Should we update the Trie on every single search query?", impact: "No — updating in-place locks reads. Rebuild Trie offline hourly and swap atomically." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-50ms Keystroke Latency", howAchieved: "O(L) Trie lookup with precomputed `topK` + CDN/browser prefix caching + 150ms debounce." },
      { requirement: "Lock-Free Reads", howAchieved: "Double-buffered `AtomicReference<AutocompleteTrie>` swaps rebuilt snapshots." },
      { requirement: "Horizontal Scale", howAchieved: "Shard Trie by 1st/2nd character across memory nodes." },
    ],
    requestFlowSteps: [
      "Client debounces typing (150ms) and sends GET /suggest?q=sys.",
      "CDN/Edge serves popular 1–3 char prefixes; misses hit Sharded Trie Server.",
      "Trie Server traverses `s -> y -> s` and returns precomputed `topK` list in <5ms.",
      "Offline Kafka -> Spark/Flink job aggregates search logs and swaps fresh Trie hourly.",
    ],
    capAndConsistencyDecision:
      "**AP (Eventual Freshness)**: Search trends updating hourly/every 15 minutes is ideal; read availability and <50ms speed are paramount.",
  },

  "sd-hld-case-20": {
    clarifyingQuestions: [
      { question: "How do we run heavy ML ranking without exceeding a 250ms latency budget?", impact: "Two-Stage Ranking Funnel: fast L1 model prunes 1,000 -> 100; heavy L2 scores top 100 -> 20." },
      { question: "What happens if the ML inference cluster times out?", impact: "Graceful fallback to heuristic recency/engagement sorting with a 100ms circuit breaker." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-250ms Feed Assembly", howAchieved: "Parallel candidate fetch + Two-Stage ML funnel + Redis feature store." },
      { requirement: "No Repeated Posts", howAchieved: "Redis/Bloom seen-post filter removes already-viewed items." },
      { requirement: "Resilience on ML Timeout", howAchieved: "Strict 100ms deadline with fallback to HeuristicRankingStrategy." },
    ],
    requestFlowSteps: [
      "FeedPipeline gathers ~1,000 candidates from follows, groups, and interests.",
      "SeenFilter strips already-viewed post IDs.",
      "L1 Ranker prunes to 100 -> L2 Deep Ranker scores top 20 -> Hydrator fetches post content.",
    ],
    capAndConsistencyDecision:
      "**AP (Best-Effort Personalized Ranking)**: Always return a fast, relevant feed even if feature stores or ML rankers degrade.",
  },

  "sd-hld-case-21": {
    clarifyingQuestions: [
      { question: "How do we survive 1M+ users hitting 'Book' at the exact second a concert/rail ticket opens?", impact: "Edge Virtual Waiting Room meters admitted users to protect Redis & DB." },
      { question: "For rail routes (A -> B -> C -> D), how do we allow A->B and B->C on the same seat?", impact: "Represent each seat's leg occupancy as an integer bitmask (`(curMask & reqMask) == 0`)." },
    ],
    nfrAchievementTable: [
      { requirement: "Survive 1M+ RPS Stampede", howAchieved: "Edge Virtual Waiting Room issues signed admission tokens at sustainable rate." },
      { requirement: "O(1) Rail Leg Availability", howAchieved: "Atomic integer bitmask per seat checks multi-station overlap in one instruction." },
      { requirement: "Zero Double-Booking", howAchieved: "CAS bitmask / PostgreSQL ACID commit on checkout." },
    ],
    requestFlowSteps: [
      "User enters Virtual Waiting Room and receives a signed admission token when at front.",
      "SegmentSeatMatrix checks `(seatMask & reqMask) == 0` atomically.",
      "Payment completes -> PostgreSQL commits booking -> ticket issued via Kafka.",
    ],
    capAndConsistencyDecision:
      "**CP** for seat segment locking and ticket issuance; **AP** for static train/concert schedule browsing.",
  },

  "sd-hld-case-22": {
    clarifyingQuestions: [
      { question: "How do we prevent deadlocks when A transfers to B while B transfers to A?", impact: "Acquire account locks in deterministic ID order (`min(from, to)` first)." },
      { question: "What if a hot corporate treasury account receives 5,000 transfers/sec?", impact: "Shard hot treasury accounts into N sub-accounts and aggregate asynchronously." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Money Creation/Loss", howAchieved: "Multi-AZ PostgreSQL SERIALIZABLE transactions + Double-Entry Ledger." },
      { requirement: "Deadlock-Free Transfers", howAchieved: "Deterministic lock ordering by `accountId`." },
      { requirement: "Idempotent Retries", howAchieved: "Unique `tx_id` idempotency guard rejects duplicate transfer calls." },
    ],
    requestFlowSteps: [
      "Client submits POST /v1/transfers with unique `txId`.",
      "TransferService locks `min(from, to)` then `max(from, to)`.",
      "Verifies balance >= amount, debits `from`, credits `to`, and writes two immutable LedgerEntry rows.",
      "Commits transaction and streams CDC event to Kafka for audit & fraud checks.",
    ],
    capAndConsistencyDecision:
      "**Strict CP (ACID Linearizability)**: A core banking ledger must reject writes during a split rather than risk double-spending.",
  },

  "sd-hld-case-23": {
    clarifyingQuestions: [
      { question: "What is the difference between On-Hand, Reserved, and Available-to-Promise (ATP)?", impact: "`ATP = on_hand - reserved - safety_stock`; separates physical warehouse count from in-flight orders." },
      { question: "How do we handle a single viral SKU sold across 50 warehouses?", impact: "Shard by `sku_id` and split ultra-hot SKUs across virtual stock buckets." },
    ],
    nfrAchievementTable: [
      { requirement: "Fast ATP Checks (<20ms)", howAchieved: "Redis caches ATP counts for product listing pages." },
      { requirement: "Zero Overselling", howAchieved: "Atomic PostgreSQL `available >= qty` update for soft/hard reservations." },
      { requirement: "WMS Sync Accuracy", howAchieved: "Kafka event stream reconciles physical warehouse cycle counts." },
    ],
    requestFlowSteps: [
      "Product page reads cached ATP from Redis.",
      "Checkout picks optimal warehouse via AllocationStrategy and creates SOFT_HOLD.",
      "Payment confirmation upgrades hold to HARD_COMMIT; shipping deducts `onHand`.",
    ],
    capAndConsistencyDecision:
      "**AP** for product-page ATP display; **CP** for hard inventory reservation at checkout.",
  },

  "sd-hld-case-24": {
    clarifyingQuestions: [
      { question: "What happens if the central logging cluster slows down — can it stall host apps?", impact: "Never! Host agents use bounded ring buffers and drop low-priority DEBUG logs under backpressure." },
      { question: "How do we keep 1-year metric storage affordable?", impact: "Downsample raw 10s metrics into 1m and 1h rollups in TSDB." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Host App Impact", howAchieved: "Non-blocking ArrayBlockingQueue/RingBuffer with priority shedding." },
      { requirement: "1M+ Events/Sec Ingestion", howAchieved: "Kafka ingestion bus decouples bursts from OpenSearch/TSDB indexing." },
      { requirement: "Cost-Effective Retention", howAchieved: "Hot 14-day OpenSearch + cold S3 archive + TSDB downsampling." },
    ],
    requestFlowSteps: [
      "Host services emit metrics/logs to local TelemetryAgent bounded buffer.",
      "Agent compresses and ships batches to Kafka Ingestion Bus.",
      "Stream consumers route metrics to TSDB and logs to OpenSearch + S3; AlertEvaluator checks SLO thresholds.",
    ],
    capAndConsistencyDecision:
      "**AP (Best-Effort High-Throughput Ingestion)**: Dropping a debug log under extreme overload is far better than crashing production services.",
  },

  "sd-lld-case-7": {
    clarifyingQuestions: [
      { question: "Must `logger.info()` return in microseconds even when writing to slow disk or network?", impact: "Yes — requires an AsyncAppender with a bounded queue/RingBuffer flushing on a background thread." },
      { question: "Should log levels (INFO -> WARN) be changeable at runtime without restarting?", impact: "Yes — centralized volatile/AtomicReference LoggerConfig." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-µs Caller Latency", howAchieved: "AsyncAppender enqueues LogEvent into non-blocking buffer." },
      { requirement: "Extensible Sinks", howAchieved: "LogAppender & LogFormatter interfaces add File/Kafka/JSON sinks cleanly." },
      { requirement: "Consistent Config", howAchieved: "Thread-safe Singleton LoggerConfig." },
    ],
    requestFlowSteps: [
      "App thread calls `logger.info(msg)`.",
      "Logger checks `level >= config.minLevel` in O(1).",
      "LogEvent pushes to AsyncAppender buffer -> background worker formats via LogFormatter and writes to sinks.",
    ],
    capAndConsistencyDecision:
      "**AP / Non-Blocking Local Buffering**: Never block business request threads for logging I/O.",
  },

  "sd-lld-case-9": {
    clarifyingQuestions: [
      { question: "How do we serve 5M concurrent fans watching 1 ball update every 15 seconds?", impact: "Edge SSE / CDN 1-second micro-caching absorbs all 5M reads so origin sees minimal load." },
      { question: "What if the official scorer undoes a ball entry (e.g., wide/no-ball correction)?", impact: "Store immutable Ball events per Over so stats can be recomputed cleanly." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-Second Fan-Out", howAchieved: "Kafka -> Score Processor -> Redis -> Edge SSE/CDN push." },
      { requirement: "5M+ Concurrent Viewers", howAchieved: "Edge coalescing serves millions from POPs without hitting origin DB." },
    ],
    requestFlowSteps: [
      "Scorer submits BallEvent -> Ingestion Service persists and publishes to Kafka.",
      "Score Processor updates Match/Innings/Over aggregates in Redis.",
      "Observer displays and Edge SSE gateways push updated scorecard to fans.",
    ],
    capAndConsistencyDecision:
      "**AP with Edge Fan-Out**: Sub-second eventual push to 5M viewers with authoritative single-scorer writes.",
  },

  "sd-lld-case-10": {
    clarifyingQuestions: [
      { question: "How do we guarantee cash is never dispensed if account debit fails, and vice versa?", impact: "Debit account first via Core Banking, dispense cash, and send auto-reversal if hardware jams." },
      { question: "How do we calculate exact currency note denominations?", impact: "Chain of Responsibility across ₹2000 -> ₹500 -> ₹100 cassette handlers checking physical note counts." },
    ],
    nfrAchievementTable: [
      { requirement: "Strict Financial ACID", howAchieved: "Core Banking Multi-AZ PostgreSQL SERIALIZABLE debit + idempotency `txId`." },
      { requirement: "Hardware Jam Safety", howAchieved: "Automatic compensation reversal if optical sensor reports dispenser jam." },
      { requirement: "Clean Lifecycle Guard", howAchieved: "State Pattern blocks dispense actions before PIN verification." },
    ],
    requestFlowSteps: [
      "Customer inserts card (`HasCardState`) and enters PIN (`PinVerifiedState`).",
      "ATM sends encrypted PIN block + amount over mTLS to Bank Switch -> Core Banking debits account.",
      "CashDispenser Chain of Responsibility dispenses notes and transitions ATM back to `IdleState`.",
    ],
    capAndConsistencyDecision:
      "**Strict CP**: Every ATM withdrawal requires synchronous Core Banking authorization.",
  },

  "sd-lld-case-11": {
    clarifyingQuestions: [
      { question: "What is the difference between a Book and a physical copy?", impact: "One `Book` (ISBN/title) maps to many physical `BookItem`s (unique barcodes on racks)." },
      { question: "How do we prevent two members from borrowing the same physical barcode?", impact: "Row-level ACID lock on `book_items` during checkout." },
    ],
    nfrAchievementTable: [
      { requirement: "Fast Catalog Search (<50ms)", howAchieved: "Elasticsearch inverted index by title, author, and ISBN." },
      { requirement: "Zero Double-Checkout", howAchieved: "PostgreSQL transaction marks `book_item.status = LOANED` atomically." },
    ],
    requestFlowSteps: [
      "Member searches catalog via Elasticsearch.",
      "Kiosk scans BookItem barcode -> Circulation Service locks row in PostgreSQL.",
      "Checks member quota -> creates Loan record; on return, computes FineStrategy and notifies waiting reservations.",
    ],
    capAndConsistencyDecision:
      "**CP** for physical barcode checkout/return; **AP** for catalog search.",
  },

  "sd-lld-case-12": {
    clarifyingQuestions: [
      { question: "Must move validation and clocks be authoritative on the server?", impact: "Yes — prevents client tampering and lag-cheating in blitz/bullet chess." },
      { question: "How do we support Undo/PGN replay and special rules (castling, en-passant)?", impact: "Command Pattern (`Move`) captures captured pieces and special flags." },
    ],
    nfrAchievementTable: [
      { requirement: "Sub-30ms Move Broadcast", howAchieved: "Stateful Game Actor pods in memory + WebSocket Gateway + Redis FEN snapshots." },
      { requirement: "Clean Piece Extensibility", howAchieved: "Polymorphic `Piece.canMove()` eliminates giant switch statements." },
    ],
    requestFlowSteps: [
      "Player sends MOVE(from, to) over WebSocket to Game Actor pod.",
      "Piece.canMove() validates geometry; Board simulates move to verify King is not in check.",
      "Move commits, clock updates in Redis, and opponent receives MOVE_APPLIED.",
    ],
    capAndConsistencyDecision:
      "**Single-Actor Authoritative State**: Consistent hashing routes each `gameId` to one pod with Redis failover snapshots.",
  },

  "sd-lld-case-13": {
    clarifyingQuestions: [
      { question: "What if the physical coil jams and the item doesn't drop?", impact: "Optical drop sensor triggers auto-refund/payment reversal." },
      { question: "How do we prevent invalid sequences like pressing Dispense before paying?", impact: "State Design Pattern enforces Idle -> HasMoney -> Selection -> Dispense." },
    ],
    nfrAchievementTable: [
      { requirement: "Hardware Fault Safety", howAchieved: "Pre-auth + capture-on-drop optical sensor verification." },
      { requirement: "Offline Cash Support", howAchieved: "Local embedded State Machine operates independently of cloud WAN." },
    ],
    requestFlowSteps: [
      "User inserts coins or taps UPI (`HasMoneyState`) and selects rack code (`SelectionState`).",
      "Machine validates stock & balance, drives coil motor (`DispenseState`), and confirms drop.",
      "Exact change returns and telemetry syncs to Fleet Ops via MQTT/Kafka.",
    ],
    capAndConsistencyDecision:
      "**Local Embedded State** on kiosk for cash; **Idempotent Cloud Sync** for digital payments and restock telemetry.",
  },

  "sd-lld-case-14": {
    clarifyingQuestions: [
      { question: "How do we guarantee two customers never reserve the same car for overlapping dates?", impact: "PostgreSQL `EXCLUDE USING gist (vehicle_id WITH =, period WITH &&)` makes overlaps impossible." },
      { question: "How are late fees and seasonal pricing handled?", impact: "Pluggable `PricingStrategy` decoupled from `Reservation`." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Overlapping Bookings", howAchieved: "PostgreSQL `TSRANGE` GiST exclusion constraint." },
      { requirement: "Fast Fleet Discovery", howAchieved: "Elasticsearch / Redis cache filtered by store and vehicle category." },
    ],
    requestFlowSteps: [
      "Customer searches available SUVs for [Oct 10, Oct 14).",
      "Reservation Service starts PostgreSQL TX and inserts Reservation (GiST enforces no overlap).",
      "PricingStrategy computes quote; Kafka schedules pickup/return reminders.",
    ],
    capAndConsistencyDecision:
      "**CP** for vehicle date-range booking; **AP** for fleet catalog browsing.",
  },

  "sd-lld-case-16": {
    clarifyingQuestions: [
      { question: "Should we lock physical room #204 at booking time or room-type nightly inventory?", impact: "Lock `(hotel_id, room_type, stay_date)` counts at booking time; assign physical room at check-in." },
      { question: "How do we avoid deadlocks when two users book overlapping date ranges?", impact: "Lock nightly inventory rows in deterministic ascending `stay_date` order." },
    ],
    nfrAchievementTable: [
      { requirement: "Zero Overbooking", howAchieved: "Atomic `available_count >= 1` update across all nights in one PostgreSQL TX." },
      { requirement: "Deadlock-Free Concurrency", howAchieved: "Sorted ascending `stay_date` row locking." },
    ],
    requestFlowSteps: [
      "Traveler searches hotels via Elasticsearch Geo + Redis availability cache.",
      "Booking Service locks `(hotel_id, room_type, date)` rows in sorted date order and decrements `available_count`.",
      "PricingStrategy computes nightly total; Reservation commits and triggers confirmation via Kafka.",
    ],
    capAndConsistencyDecision:
      "**CP** on nightly room inventory commits; **AP** on hotel search and reviews.",
  },

  "sd-lld-case-3": {
    clarifyingQuestions: [
      { question: "How do we validate wins on an N × N board without scanning O(N²) cells every turn?", impact: "Maintain per-player integer counters for `rows[N]`, `cols[N]`, `diag`, and `antiDiag` for O(1) win checks." },
    ],
    nfrAchievementTable: [
      { requirement: "O(1) Win Detection", howAchieved: "Row, column, and diagonal counters updated in constant time per move." },
      { requirement: "Sub-50ms Multiplayer Sync", howAchieved: "WebSocket Gateway + consistent-hashed Game Room pod + Redis snapshot." },
    ],
    requestFlowSteps: [
      "Player sends MOVE(r, c) over WebSocket.",
      "Game validates turn and empty cell, places piece, and updates O(1) counters.",
      "Room broadcasts BOARD_UPDATED or GAME_OVER and persists match to PostgreSQL.",
    ],
    capAndConsistencyDecision:
      "**Authoritative Room Actor** with Redis state checkpoints for seamless reconnects.",
  },

  "sd-lld-case-4": {
    clarifyingQuestions: [
      { question: "How do we prevent clients from faking dice rolls?", impact: "Server-authoritative `SecureRandom` dice inside the Room Service." },
      { question: "How do we model Snakes and Ladders cleanly without duplicate classes?", impact: "Unified `Jump(start, end)` abstraction stored in a `Map<Integer, Jump>` for O(1) lookup." },
    ],
    nfrAchievementTable: [
      { requirement: "Cheat-Proof RNG", howAchieved: "Server-side `SecureRandom` dice inside authoritative Room Service." },
      { requirement: "O(1) Board Jumps", howAchieved: "HashMap lookup for Snakes and Ladders at landing position." },
    ],
    requestFlowSteps: [
      "Active player triggers ROLL_DICE over WebSocket.",
      "Room Service rolls dice, computes `nextPos`, applies any `Jump`, and checks exact-finish win.",
      "Broadcasts TURN_RESULT to all room players and updates Redis snapshot.",
    ],
    capAndConsistencyDecision:
      "**Authoritative Room Actor** partitioned by `roomId` with turn-timeout auto-skip.",
  },
};
