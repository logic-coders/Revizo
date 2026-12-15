import { UnifiedHldSection } from "@/types";

export type HLDClarityPatch = Partial<
  Pick<
    UnifiedHldSection,
    | "functionalRequirements"
    | "nonFunctionalRequirements"
    | "birdEyeArchitecture"
    | "components"
    | "communicationAndDataFlow"
    | "databaseAndSchema"
    | "cachingAndMessaging"
    | "scalabilityAndReliability"
    | "bottlenecksAndTradeoffs"
    | "futureImprovements"
  >
>;

export const hldClarityEnrichmentsPart1: Record<string, HLDClarityPatch> = {
  "sd-hld-case-1": {
    functionalRequirements: [
      "**Create Short URL:** Given a long URL, generate a unique 7-character Base62 short code (supporting optional custom aliases).",
      "**Fast Redirect:** Redirect any short URL (`GET /{code}`) to the original long URL with HTTP `302` or `301`.",
      "**URL Expiration:** Support configurable TTL expiration so expired links stop redirecting.",
      "**Click Analytics:** Track click counts, timestamps, referrer, and country asynchronously without slowing redirects.",
    ],
    nonFunctionalRequirements: [
      "**Ultra-Low Redirect Latency:** Sub-15ms p99 redirect response using Edge CDN + Redis + L1 local cache.",
      "**High Availability (99.99%):** Redirects must keep working even if the primary write database or analytics pipeline degrades.",
      "**Zero Collisions & Scale:** Handle 100:1 read-to-write ratio (~12K+ peak read RPS) with guaranteed unique short codes.",
    ],
    components: [
      { name: "Edge CDN (Cloudflare)", responsibility: "Caches top viral short links at global PoPs to serve redirects in <5ms." },
      { name: "Redirect & Write API", responsibility: "Handles `POST /v1/urls` shortening and `GET /{code}` redirect lookups." },
      { name: "ZooKeeper Range Allocator", responsibility: "Assigns disjoint 1M integer blocks to each pod so Base62 keys never collide." },
      { name: "Bloom Filter + Redis Cluster", responsibility: "Rejects invalid bot-scanned codes in O(1) and caches hot URLs in RAM." },
      { name: "DynamoDB / Cassandra", responsibility: "Stores durable `short_code -> long_url` mappings partitioned by `short_code`." },
      { name: "Kafka + ClickHouse", responsibility: "Ingests asynchronous click telemetry for analytics without blocking redirects." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST (`POST /v1/urls`, `GET /{code}`) + Redis RESP + Kafka async events.\n\n**Write Path (Shorten):**\n1. Client sends `POST /v1/urls` with `longUrl` and optional `ttl`.\n2. App pod increments its local ZooKeeper-allocated counter and encodes it in Base62.\n3. Pod writes `(short_code, long_url, expires_at)` to DynamoDB, warms Redis, and returns `https://tiny.url/{code}`.\n\n**Read Path (Redirect):**\n1. User clicks link -> Edge CDN checks cache (returns immediately if viral).\n2. On CDN miss, API checks L1 Caffeine -> Bloom Filter -> Redis Cluster.\n3. On Redis miss, API queries DynamoDB, populates Redis (`24h + jitter` TTL), emits a Kafka click event, and returns `302 Location`.",
    databaseAndSchema:
      "**Why NoSQL (DynamoDB / Cassandra) over SQL:** URL lookup is strictly a single-key `O(1)` lookup by `short_code` with zero relational joins and massive horizontal read scale.\n\n• **Table:** `urls(short_code PK, long_url, user_id, created_at, expires_at)` with native TTL auto-deletion.",
    cachingAndMessaging:
      "• **L1 + Redis Cache-Aside:** Top 20% hot links serve 80%+ of traffic from RAM (`24h + random jitter` TTL to prevent avalanche).\n• **Bloom Filter:** Blocks random 404 bot scans from hitting Redis or DynamoDB.\n• **Kafka:** Decouples click analytics from the latency-critical redirect path.",
  },

  "sd-hld-case-2": {
    functionalRequirements: [
      "**Configurable Quota Rules:** Enforce per-user, per-IP, and per-API-key request limits (e.g., 100 req/min).",
      "**Fast Decision Response:** Return `HTTP 200` (allow) or `HTTP 429 Too Many Requests` with `X-RateLimit-Remaining` and `Retry-After` headers.",
      "**Distributed Consistency:** Enforce accurate global limits across all API Gateway instances.",
    ],
    nonFunctionalRequirements: [
      "**Minimal Overhead (<2ms):** Rate-limit checks sit on every API call and must never become a latency bottleneck.",
      "**High Availability (Fail-Open):** If the rate-limit Redis cluster is unreachable, traffic must fail open rather than blocking legitimate users.",
      "**High Throughput:** Support 200K–1M+ checks/sec across multi-region gateways.",
    ],
    components: [
      { name: "API Gateway (Envoy / Kong)", responsibility: "Intercepts every incoming request and runs the rate-limit filter before forwarding." },
      { name: "Rule Config Store (etcd)", responsibility: "Pushes dynamic quota policies to gateway pods via local memory cache." },
      { name: "Redis Cluster + Lua", responsibility: "Executes atomic Token Bucket / Sliding Window checks in a single round-trip." },
      { name: "Kafka Audit Stream", responsibility: "Logs `429` throttling spikes asynchronously for abuse alerts and billing." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS at Edge -> Internal Redis RESP (`EVALSHA` Lua) -> gRPC to backend services.\n\n**Request Check Flow:**\n1. Client sends API call to Envoy/Kong Gateway.\n2. Gateway checks local in-memory rule config (`100 req/min`) and sends `EVALSHA` to Redis shard for `rl:{userId}:{route}`.\n3. Redis Lua atomically refills tokens / prunes expired window entries and returns `{allowed, remaining, resetAt}`.\n4. If allowed, Gateway forwards to backend; if rejected, Gateway returns `HTTP 429` + `Retry-After` and emits an async Kafka audit event.",
  },

  "sd-hld-case-4": {
    functionalRequirements: [
      "**Video Upload & ABR Transcoding:** Creators upload raw videos and get adaptive bitrates (360p, 720p, 1080p, 4K) in HLS/DASH.",
      "**Smooth Adaptive Streaming:** Viewers stream videos with minimal buffering and instant bitrate switching.",
      "**Metadata, Views & Search:** Display titles, thumbnails, view counts, comments, and recommendations.",
    ],
    nonFunctionalRequirements: [
      "**Massive Egress Scale:** Serve multi-Tbps video chunks globally via Edge CDN PoPs.",
      "**Low Startup Latency:** Video playback must start in <1 second via cached initial manifest + first 4s segments.",
      "**High Upload Reliability:** Support resumable chunked uploads over unstable networks.",
    ],
    components: [
      { name: "Edge CDN / ISP Appliances", responsibility: "Caches 95%+ of 4-second HLS/DASH video segments close to viewers." },
      { name: "Upload & Metadata API", responsibility: "Issues pre-signed S3 multipart upload URLs and serves video metadata." },
      { name: "Kafka + FFmpeg DAG Workers", responsibility: "Splits uploaded videos into chunks and transcodes 360p–4K bitrates in parallel." },
      { name: "Redis Cluster", responsibility: "Caches hot video metadata and buffers high-frequency view-count increments." },
      { name: "S3 Object Storage + Vitess/MySQL", responsibility: "Stores durable ABR media chunks in S3 and video metadata/comments in sharded MySQL." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS Multipart Upload -> S3 Event -> Kafka -> HLS/DASH over HTTP/3 CDN.\n\n**Upload Flow:**\n1. Creator requests pre-signed multipart upload URL -> uploads chunks directly to S3.\n2. S3 triggers Kafka job -> DAG scheduler splits video into GOP chunks and transcodes 360p–4K in parallel.\n3. Manifest `.m3u8` is published and pushed to CDN.\n\n**Streaming Flow:**\n1. Player fetches `.m3u8` manifest from API/CDN and requests 4-second chunks from nearest CDN PoP.\n2. Player dynamically switches bitrate based on measured download speed.",
  },

  "sd-hld-case-5": {
    functionalRequirements: [
      "**Flash Sale Countdown & Catalog:** Serve millions of waiting shoppers viewing the sale product page.",
      "**Atomic Inventory Reservation:** Guarantee zero overselling when 250K users click 'Buy Now' for 10K units.",
      "**Order Expiration:** Release reserved unpaid stock back to the pool after 5 minutes.",
    ],
    nonFunctionalRequirements: [
      "**Strict Stock Consistency:** Never sell more units than physical inventory (`stock >= 0`).",
      "**Extreme Spike Survival:** Absorb 250K+ RPS bursts without crashing the checkout database.",
      "**Low Checkout Latency:** Reject sold-out requests in <5ms so users aren't stuck spinning.",
    ],
    components: [
      { name: "CDN + Edge Waiting Room", responsibility: "Serves static sale pages and throttles waiting users into checkout smoothly." },
      { name: "Checkout API Pods", responsibility: "Validates user auth/captcha and calls Redis reservation gate." },
      { name: "Redis Cluster (Bucketed Lua)", responsibility: "Splits SKU stock across 100 Redis sub-buckets and decrements atomically." },
      { name: "Kafka Order Queue", responsibility: "Buffers winning reservations so PostgreSQL commits orders at a steady pace." },
      { name: "PostgreSQL + Payment PSP", responsibility: "Persists ACID orders and settles card/UPI payments with 5-min TTL rollback." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS at Edge -> Redis Lua `EVALSHA` -> Kafka async order queue -> PostgreSQL ACID TX.\n\n**Flash-Sale Flow:**\n1. Static product page loads from Edge CDN (zero origin DB load).\n2. User clicks 'Buy Now' -> Checkout pod runs Redis Lua on a random SKU bucket (`sku_1#0..99`).\n3. If stock == 0, API immediately returns `Sold Out` without touching PostgreSQL.\n4. If stock > 0, Redis decrements, emits a reservation event to Kafka, and worker commits the PostgreSQL order + starts 5-min payment timer.",
  },

  "sd-hld-case-6": {
    functionalRequirements: [
      "**Live Driver GPS Tracking:** Ingest driver `(lat, lng)` pings every 4 seconds across cities.",
      "**Nearby Driver Matching:** Find the closest available drivers within a radius and dispatch ride offers atomically.",
      "**Live Trip & ETA Updates:** Stream driver approach and route progress to the rider.",
    ],
    nonFunctionalRequirements: [
      "**High Write Throughput:** Handle 250K–500K GPS location overwrites/sec without disk bottlenecks.",
      "**Zero Double-Dispatch:** Two drivers must never accept the same ride request.",
      "**Sub-Second Match Latency:** Match rider and driver within 1–2 seconds.",
    ],
    components: [
      { name: "WebSocket Location Gateway", responsibility: "Maintains persistent connections for drivers and riders." },
      { name: "Location & H3 Geo Index", responsibility: "Stores live driver positions in Redis Geo / H3 hexagon RAM cells with 30s TTL." },
      { name: "Dispatch & Matching Service", responsibility: "Queries nearby H3 cells, ranks drivers by ETA, and acquires atomic ride offer lock." },
      { name: "Kafka + Flink Surge Engine", responsibility: "Computes real-time supply/demand per H3 cell and archives GPS breadcrumbs." },
      { name: "PostgreSQL Trips DB", responsibility: "Stores durable ACID trip records, fares, and receipts partitioned by `city_id`." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Persistent WebSocket (`wss://`) for GPS/offers + gRPC internal dispatch + Redis Geo.\n\n**Location & Match Flow:**\n1. Driver phone sends GPS ping every 4s -> Gateway updates H3 cell / Redis Geo in RAM.\n2. Rider requests ride -> Dispatch Service queries current + 6 neighbor H3 cells in RAM.\n3. Dispatch acquires Redis lock (`lock:ride:{id}`) and sends sequential 15s offer to best driver.\n4. On driver ACCEPT, Dispatch updates ride to `MATCHED` in PostgreSQL and streams live ETA to rider.",
  },

  "sd-hld-case-7": {
    functionalRequirements: [
      "**Publish Posts:** Users publish short text/media posts visible to followers.",
      "**Home Timeline:** Load personalized/chronological posts from followed accounts fast.",
      "**Follow Graph & Engagement:** Support following/unfollowing and real-time likes/reposts.",
    ],
    nonFunctionalRequirements: [
      "**Fast Feed Read (<150ms):** Timeline loads must hit RAM cache, never multi-table SQL joins.",
      "**Celebrity Resilience:** A 50M-follower celebrity posting must not stall timeline delivery for everyone else.",
      "**High Availability (AP):** Timeline reads prioritize availability and speed over strict second-level consistency.",
    ],
    components: [
      { name: "Timeline & Post API", responsibility: "Handles post creation, feed hydration, and social graph queries." },
      { name: "Kafka Fanout Bus", responsibility: "Decouples post creation from pushing post IDs to followers' timelines." },
      { name: "Redis Timeline Cache", responsibility: "Stores precomputed `timeline:{userId}` Sorted Sets (top 500 post IDs) + Celebrity post lists." },
      { name: "Cassandra / Sharded Post DB", responsibility: "Persists tweets partitioned by `(user_id, post_id)` for fast batch hydration." },
      { name: "S3 + Edge CDN", responsibility: "Serves images, GIFs, and videos globally." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST -> Kafka async fanout -> Redis `ZADD`/`ZREVRANGE` + `MGET` hydration.\n\n**Hybrid Fanout Flow:**\n1. User posts tweet -> saved in Cassandra -> published to Kafka.\n2. If author has <100K followers, Fanout Workers push `postId` into each follower's Redis timeline ZSET.\n3. If author is a celebrity (>100K followers), skip push fanout and cache in author's own Redis ZSET.\n4. On Home Feed read, Timeline Service merges user's prebuilt Redis ZSET with followed celebrities' ZSETs and hydrates bodies via `MGET`.",
  },

  "sd-hld-case-8": {
    functionalRequirements: [
      "**Core KV API:** Support `GET(key)`, `SET(key, val, ttl)`, and `DEL(key)` in sub-millisecond time.",
      "**Memory Eviction:** Evict cold entries automatically via LRU or W-TinyLFU when RAM fills.",
      "**Cluster Elasticity:** Add or remove cache nodes without wiping out existing cached keys.",
    ],
    nonFunctionalRequirements: [
      "**Sub-Millisecond p99:** Network + lookup overhead <1ms inside the VPC.",
      "**High Throughput:** Scale horizontally to 2M+ ops/sec across partitioned shards.",
      "**High Availability:** Automatic primary failover via replicas + Sentinel/Cluster quorum.",
    ],
    components: [
      { name: "Smart Cluster Client / Proxy", responsibility: "Hashes keys onto a Consistent Hashing Ring (with virtual nodes) to route in 1 hop." },
      { name: "Cache Shard Primaries", responsibility: "Execute single-threaded event loops over HashMap + LRU/LFU + TTL wheel." },
      { name: "Async Replica Nodes", responsibility: "Mirror primary mutations across AZs for instant failover promotion." },
      { name: "S3 Snapshot Backup", responsibility: "Stores periodic RDB/AOF snapshots for warm cluster recovery." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Persistent TCP / RESP3 pipelined connections from app clients to shard primaries.\n\n**Lookup & Failover Flow:**\n1. Client hashes `key` onto Consistent Hashing Ring (16,384 slots) to find owning primary shard.\n2. Primary checks HashMap + TTL; on hit, updates LRU/LFU metadata and returns value in <1ms.\n3. Replicas receive async replication stream; if primary fails quorum heartbeat, replica promotes automatically.",
  },

  "sd-hld-case-9": {
    functionalRequirements: [
      "**Continuous Web Discovery:** Fetch billions of web pages, extract links, and enqueue unseen URLs.",
      "**Politeness & Robots Rules:** Respect `robots.txt` and never overwhelm a single host with concurrent hits.",
      "**Deduplication:** Skip already-crawled URLs and near-duplicate mirror pages.",
    ],
    nonFunctionalRequirements: [
      "**High Crawl Throughput:** Sustain 4,000–12,000 pages/sec continuously.",
      "**Trap & Spam Resilience:** Detect infinite calendar/pagination crawler traps automatically.",
      "**Fault Tolerance:** Checkpoint frontier queues so worker crashes don't lose crawl progress.",
    ],
    components: [
      { name: "Mercator URL Frontier", responsibility: "Combines Priority queues (PageRank/freshness) with Per-Host FIFO queues for politeness." },
      { name: "Async Fetcher Fleet", responsibility: "Fetches HTML pages via non-blocking I/O with cached DNS and `robots.txt`." },
      { name: "Distributed Bloom Filter", responsibility: "Checks in O(1) RAM whether a URL was already crawled." },
      { name: "SimHash Dedup + Kafka", responsibility: "Detects near-duplicate content fingerprints and feeds downstream search indexers." },
      { name: "S3 / HDFS Raw Store", responsibility: "Stores compressed crawled HTML blobs and extracted link graphs." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTP/2 & HTTP/1.1 non-blocking crawl -> Kafka link stream -> S3 compressed storage.\n\n**Crawl Loop:**\n1. Fetcher pulls URL from Mercator host-queue whose `next_allowed_ts <= now`.\n2. Checks cached DNS + `robots.txt`, downloads HTML, and computes 64-bit SimHash.\n3. If unique, saves HTML to S3, parses `<a href>` links, filters via Bloom Filter, and enqueues new URLs into Frontier.",
  },

  "sd-hld-case-10": {
    functionalRequirements: [
      "**Multi-Channel Delivery:** Send Push (APNs/FCM), SMS (Twilio), and Email (SendGrid) through unified APIs.",
      "**Priority Lanes:** Deliver 2FA OTPs in <2s even while millions of promotional emails are queued.",
      "**User Preferences & Throttling:** Respect opt-outs and per-user daily notification caps.",
    ],
    nonFunctionalRequirements: [
      "**At-Least-Once Delivery:** Zero lost OTP/payment alerts via retries and Dead Letter Queues.",
      "**Vendor Failover:** Auto-switch SMS/Email providers if one vendor experiences a 5xx outage.",
      "**Peak Burst Absorption:** Buffer 100K/s breaking-news alerts without crashing downstream vendors.",
    ],
    components: [
      { name: "Notification API + Validator", responsibility: "Authenticates callers, checks user opt-out preferences, and enforces rate caps in Redis." },
      { name: "Priority Kafka Topics", responsibility: "Isolates `p0-otp`, `p1-transactional`, and `p2-bulk` queues to stop head-of-line blocking." },
      { name: "Channel Worker Fleets", responsibility: "Render templates and call APNs, FCM, Twilio, or SES with Circuit Breakers." },
      { name: "Retry Topics + DLQ", responsibility: "Applies exponential backoff on transient failures and isolates poison messages." },
      { name: "Cassandra Audit Ledger", responsibility: "Logs notification delivery status partitioned by `(user_id, created_at)`." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS/gRPC ingest -> Priority Kafka Topics -> Vendor HTTPS APIs.\n\n**Delivery Flow:**\n1. Upstream service sends `POST /v1/notify` with `idempotencyKey`, `priority`, and `channels`.\n2. Validator checks Redis dedup + user preferences, logs `PENDING`, and publishes to `notif-{priority}` Kafka topic.\n3. Channel workers pull, render template, and dispatch to vendor; failures route to Retry Topics -> DLQ or backup provider.",
  },

  "sd-hld-case-12": {
    functionalRequirements: [
      "**Workspace Channels & Threads:** Real-time public/private channels, threaded replies, and file sharing.",
      "**Persistent Searchable History:** Store all workspace messages durably and support instant full-text search.",
      "**Unread Watermarks & Presence:** Track unread badges per channel and workspace online status.",
    ],
    nonFunctionalRequirements: [
      "**Real-Time Fan-Out (<100ms):** Push channel messages instantly to all online workspace members.",
      "**Tenant Isolation & Scale:** Support 50K-member enterprise workspaces without unread-row explosion.",
    ],
    components: [
      { name: "WebSocket Edge Gateway", responsibility: "Maintains persistent client sockets and fans out subscribed channel updates." },
      { name: "Channel Router Service", responsibility: "Verifies RBAC membership and assigns channel-ordered message IDs." },
      { name: "Redis Pub/Sub & Presence", responsibility: "Broadcasts live channel frames across gateways and throttles presence TTLs." },
      { name: "Sharded DB / Cassandra", responsibility: "Stores durable messages partitioned by `(workspace_id, channel_id, bucket)` + `read_cursors`." },
      { name: "Kafka + Elasticsearch", responsibility: "Indexes new messages asynchronously for workspace full-text search." },
    ],
    communicationAndDataFlow:
      "**Protocols:** WSS (`wss://`) for live chat + HTTPS REST for history/search + Kafka.\n\n**Channel Message Flow:**\n1. User posts in `#eng` -> Channel Router validates RBAC and persists message to sharded DB.\n2. Router publishes message to Redis Pub/Sub / Kafka -> Edge Gateways push to online channel subscribers.\n3. Search Indexer consumes from Kafka into workspace-scoped Elasticsearch index.",
  },

  "sd-hld-case-13": {
    functionalRequirements: [
      "**Upload Photos & Reels:** Upload media with filters/captions and transcode thumbnails/ABR videos.",
      "**Home Feed & Explore:** Render personalized feeds of followed creators in <200ms.",
      "**Likes, Comments & Follows:** Support high-volume social interactions and viral like spikes.",
    ],
    nonFunctionalRequirements: [
      "**Global Media Speed:** Serve 95%+ of images and Reels from Edge CDN PoPs.",
      "**100:1 Read-to-Write Ratio:** Handle 350K+ peak feed reads/sec smoothly.",
      "**Viral Hot-Post Protection:** Millions of likes on a celebrity post must not lock one database row.",
    ],
    components: [
      { name: "S3 Presigned + Multi-CDN", responsibility: "Accepts direct client media uploads and caches WebP/HLS globally." },
      { name: "Post & Transcode Pipeline", responsibility: "Kafka triggers async workers to resize images and encode Reel bitrates." },
      { name: "Feed & Hybrid Fanout Service", responsibility: "Pushes normal posts to follower Redis feeds and pull-merges celebrity posts." },
      { name: "Sharded Like Counters (Redis)", responsibility: "Spreads viral post likes across `like:{postId}#0..99` keys before async DB flush." },
      { name: "Cassandra / Sharded Vitess", responsibility: "Stores post metadata, user graphs, and comments partitioned by `user_id`/`post_id`." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST + S3 Direct PUT + Kafka async transcoding/fanout.\n\n**Upload & Feed Flow:**\n1. Client fetches S3 pre-signed URL -> uploads photo/video directly -> notifies Post API.\n2. Kafka triggers transcoding + fans out `postId` to followers' Redis feeds (skipped for celebrities).\n3. On Feed Open, Feed Service merges Redis prebuilt list + followed celebrities and hydrates media URLs from CDN.",
  },

  "sd-hld-case-14": {
    functionalRequirements: [
      "**Restaurant & Menu Search:** Discover nearby restaurants by location, cuisine, and rating.",
      "**Order Checkout & Saga:** Place orders, process payment, notify restaurant, and assign delivery partner.",
      "**Live Order & Rider Tracking:** Stream kitchen status and real-time rider GPS ETA to customer.",
    ],
    nonFunctionalRequirements: [
      "**Dinner-Peak Resilience:** Handle 4× evening bursts (60K+ RPS) cleanly.",
      "**Zero Lost Paid Orders:** Payment success must reliably trigger restaurant + rider dispatch (Outbox Pattern).",
      "**Sub-Second Live ETA:** Stream rider location updates via SSE/WebSocket.",
    ],
    components: [
      { name: "Elasticsearch Geo Search", responsibility: "Indexes restaurants by geo-radius, cuisine, and live open/closed state." },
      { name: "Redis Menu & Geo Rider Cache", responsibility: "Caches hot menus (95%+ hit rate) and tracks live rider H3/Geo coordinates." },
      { name: "Order Service + Outbox", responsibility: "Commits ACID orders in PostgreSQL alongside an Outbox event row." },
      { name: "Kafka Saga Orchestrator", responsibility: "Coordinates Payment -> Restaurant Confirm -> Rider Dispatch -> Notifications." },
      { name: "Live Tracking Gateway (SSE/WS)", responsibility: "Streams order state and rider GPS coordinates to the buyer's map." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST + Transactional Outbox -> Kafka Saga -> SSE/WebSocket live ETA.\n\n**Order & Dispatch Flow:**\n1. User browses Elasticsearch + Redis cached menus.\n2. Checkout commits Order + Outbox in PostgreSQL -> Debezium publishes to Kafka.\n3. Restaurant confirms -> Dispatch queries Redis Geo for nearest idle riders and assigns atomically.\n4. Rider GPS pings stream to Redis Geo and push live ETA updates over SSE.",
  },

  "sd-hld-case-15": {
    functionalRequirements: [
      "**Product Search & Catalog:** Fast faceted search across millions of SKUs with reviews and images.",
      "**Shopping Cart & Checkout:** Persistent cross-device carts and ACID order + payment checkout.",
      "**Inventory & Fulfillment:** Reserve SKU stock during checkout and trigger warehouse shipping.",
    ],
    nonFunctionalRequirements: [
      "**Browse vs Checkout Isolation:** Heavy sale-day browsing must never slow down paying customers.",
      "**Strict Inventory Consistency:** Never oversell physical warehouse units.",
      "**High Availability:** Keep browsing & cart available globally across AZ failures.",
    ],
    components: [
      { name: "CDN + Product Catalog Cache", responsibility: "Serves product images and hot item details from Edge CDN and Redis." },
      { name: "Elasticsearch Search Tier", responsibility: "Handles keyword, brand, price-range, and rating filters (CQRS read side)." },
      { name: "Cart Service (Redis + Dynamo)", responsibility: "Stores fast ephemeral carts in Redis backed by durable DynamoDB." },
      { name: "Order & Inventory DB (SQL)", responsibility: "Commits ACID orders and atomic SKU reservations in sharded PostgreSQL." },
      { name: "Kafka Fulfillment Saga", responsibility: "Triggers payment capture, warehouse picking, and shipping notifications asynchronously." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST -> CQRS Elasticsearch/Redis reads -> ACID PostgreSQL checkout -> Kafka Saga.\n\n**Browse-to-Buy Flow:**\n1. Shopper searches Elasticsearch -> views item cached in Redis + CDN.\n2. Adds to Cart (Redis/Dynamo) -> clicks Checkout.\n3. Order Service reserves inventory in ACID PostgreSQL -> captures payment -> emits Kafka `OrderPlaced` for warehouse fulfillment.",
  },

  "sd-hld-case-16": {
    functionalRequirements: [
      "**Charge & Refund APIs:** Merchants initiate payments, captures, voids, and refunds reliably.",
      "**Idempotent Retries:** Network timeouts retried by mobile/merchant servers must never double-charge.",
      "**Double-Entry Ledger & Webhooks:** Record immutable debit/credit postings and notify merchants asynchronously.",
    ],
    nonFunctionalRequirements: [
      "**Strict Financial Consistency (ACID):** Zero lost money or unbalanced ledger entries.",
      "**99.999% Availability & Multi-PSP Failover:** Route around card-network/PSP brownouts automatically.",
      "**PCI-DSS Compliance:** Isolate raw card numbers inside a tokenized Vault.",
    ],
    components: [
      { name: "API Gateway + Idempotency Gate", responsibility: "Enforces `UNIQUE(merchant_id, idempotency_key)` before executing any charge." },
      { name: "PCI Tokenization Vault", responsibility: "Encrypts and tokenizes PAN/CVV so core services never touch raw card data." },
      { name: "Smart PSP Router", responsibility: "Routes calls across Stripe/Adyen/banks with timeouts, circuit breakers, and failover." },
      { name: "Double-Entry Ledger (Cockroach/SQL)", responsibility: "Commits balanced `DEBIT` + `CREDIT` rows atomically with Outbox events." },
      { name: "Kafka Webhook & Reconciliation", responsibility: "Delivers signed merchant webhooks with retries and reconciles daily PSP settlements." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS + `Idempotency-Key` -> mTLS to Vault/PSP -> ACID Ledger TX -> Kafka Outbox.\n\n**Payment Flow:**\n1. Client tokenizes card in Vault -> Merchant calls `POST /v1/charges` with `Idempotency-Key`.\n2. Ledger writes `PENDING` row -> PSP Router authorizes charge with bank/PSP.\n3. On PSP success, Ledger atomically writes balanced `DEBIT`/`CREDIT` + Outbox row -> Kafka delivers signed webhook to merchant.",
  },

  "sd-hld-case-17": {
    functionalRequirements: [
      "**Browse Movies & Showtimes:** Search cities, theaters, movies, and live seat maps.",
      "**Temporary Seat Hold:** Lock selected seats for 10 minutes while the user completes payment.",
      "**Atomic Booking Confirmation:** Confirm seats on payment success or auto-release on timeout.",
    ],
    nonFunctionalRequirements: [
      "**Zero Double-Booking (CP):** Two users clicking seat D4 simultaneously must never both win.",
      "**Fast Seat-Map Reads:** Cache theater seat layouts in Redis to absorb premiere traffic spikes.",
      "**Automatic Hold Expiry:** Abandoned checkouts must free seats reliably after 10 minutes.",
    ],
    components: [
      { name: "CDN + Catalog Service", responsibility: "Serves movie posters, descriptions, and show schedules from Edge CDN + Redis." },
      { name: "Redis Seat Lock Manager", responsibility: "Executes atomic `SET seat:show1:D4 userId NX EX 600` 10-minute holds." },
      { name: "Booking & Payment Service", responsibility: "Coordinates 10-min checkout, verifies Redis lock ownership, and triggers payment." },
      { name: "PostgreSQL Bookings DB", responsibility: "Commits permanent `BOOKED` rows with optimistic `version` check." },
      { name: "Kafka Ticket & Notification", responsibility: "Generates QR tickets and sends email/WhatsApp confirmations asynchronously." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST -> Redis atomic `SET NX EX` -> Payment Webhook -> PostgreSQL ACID.\n\n**Booking Flow:**\n1. User loads seat map from Redis cache (`1-2s` TTL) and picks seats D4, D5.\n2. Seat Lock Service runs atomic Redis `SET NX EX 600` (fails fast if already held).\n3. User pays -> Booking Service verifies lock ownership, marks `ShowSeat = BOOKED` in PostgreSQL, and emits Kafka ticket event.",
  },

  "sd-hld-case-18": {
    functionalRequirements: [
      "**Upload, Download & Sync:** Sync files and folders seamlessly across desktop, web, and mobile.",
      "**Chunked Delta Sync:** Upload only modified 4 MB chunks instead of re-uploading whole files.",
      "**File Versioning & Sharing:** Maintain revision history and shared folder permissions.",
    ],
    nonFunctionalRequirements: [
      "**Bandwidth Efficiency:** Cut upload traffic by 60–75% via SHA-256 block deduplication.",
      "**High Durability (11 9s):** Never lose committed file revisions.",
      "**Near Real-Time Multi-Device Sync:** Notify linked devices within seconds of a file update.",
    ],
    components: [
      { name: "Chunking Sync Client", responsibility: "Splits files into 4 MB SHA-256 chunks locally and uploads only unseen hashes." },
      { name: "Block Service + S3", responsibility: "Issues pre-signed S3 URLs for encrypted chunk storage and Edge CDN downloads." },
      { name: "Metadata Service (Sharded SQL)", responsibility: "Tracks file trees, chunk manifests, versions, and sharing ACLs partitioned by `user_id`." },
      { name: "Notification Service (WS/Long-Poll)", responsibility: "Pushes lightweight delta-sync wakeups to other online devices." },
      { name: "Kafka Sync & GC Bus", responsibility: "Broadcasts shared-folder updates and garbage-collects unreferenced chunks." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST + Pre-signed S3 Multipart + Long-Poll/WebSocket sync alerts.\n\n**Delta Sync Flow:**\n1. Client edits file -> hashes 4 MB chunks -> asks Metadata Service which SHA-256 hashes are missing.\n2. Client uploads only missing chunks directly to S3 via pre-signed URLs.\n3. Client commits updated chunk manifest to Metadata DB -> Kafka triggers Notification Service -> other devices pull only the new chunks.",
  },

  "sd-hld-case-19": {
    functionalRequirements: [
      "**Prefix Suggestions:** Return top 5–10 ranked query completions as the user types each letter.",
      "**Popularity & Freshness:** Rank suggestions by query frequency and recent trending spikes.",
    ],
    nonFunctionalRequirements: [
      "**Sub-20ms Latency:** Suggestions must appear faster than human typing speed.",
      "**Extreme Read-Heavy Scale:** Handle 100K–300K prefix queries/sec cleanly.",
    ],
    components: [
      { name: "Client Debounce + Edge CDN", responsibility: "Debounces 150ms and caches ultra-hot prefixes (`a`, `ap`, `app`) at Edge PoPs." },
      { name: "Prefix-Sharded Trie Fleet", responsibility: "Holds read-only in-memory Tries sharded by prefix (`a-c`, `d-g`, ...) with precomputed Top-10 lists." },
      { name: "Kafka + Flink/Spark Builder", responsibility: "Aggregates anonymized search logs and builds fresh Trie snapshots every 15–60 mins." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS GET `/suggest?q=sys` -> Edge CDN -> Sharded Trie RAM lookup.\n\n**Query & Rebuild Flow:**\n1. User types -> client debounces 150ms -> CDN checks edge cache -> routes to Trie shard owning prefix.\n2. Trie pod traverses `O(L)` nodes and returns precomputed Top-10 list in <2ms.\n3. Offline/streaming pipeline aggregates search logs from Kafka and swaps new Trie snapshots atomically (blue-green).",
  },

  "sd-hld-case-20": {
    functionalRequirements: [
      "**Personalized Ranked Feed:** Score and rank posts from follows and recommended topics.",
      "**Continuous Learning:** Incorporate real-time clicks, dwell time, and skips into future rankings.",
    ],
    nonFunctionalRequirements: [
      "**Low Latency (<200ms):** Complete retrieval + ML scoring + hydration within 200ms.",
      "**Graceful Degradation:** Fall back to chronological/cached feed if ML inference times out.",
    ],
    components: [
      { name: "Feed Mixer Service", responsibility: "Orchestrates retrieval, ML scoring, diversity rules, and cursor pagination." },
      { name: "Candidate Retrieval (Vector/Redis)", responsibility: "Narrows 100M+ posts down to ~500 relevant candidates in 5ms." },
      { name: "Redis Feature Store", responsibility: "Serves user/author affinity embeddings and counters in <2ms." },
      { name: "ML Ranker Fleet (ONNX/GPU)", responsibility: "Scores the 500 candidates in parallel batches (<40ms)." },
      { name: "Kafka + Flink Feedback Loop", responsibility: "Streams click/skip telemetry to update real-time user features." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS -> gRPC Feed Mixer -> Parallel Retrieval + Redis Features -> Batch ML Inference.\n\n**Ranking Flow:**\n1. Mixer fetches 500 candidates from follow graph + Vector ANN index.\n2. Enriches candidates from Redis Feature Store and runs batched ML scoring.\n3. Caches top-200 ranked IDs for cursor scrolling, hydrates post cards, and logs impressions to Kafka.",
  },

  "sd-hld-case-21": {
    functionalRequirements: [
      "**Virtual Queue & Venue Map:** Handle 1M+ fans waiting for stadium concert ticket drops.",
      "**Atomic Seat Hold & Purchase:** Lock chosen seats for 8 minutes and issue verifiable QR tickets.",
    ],
    nonFunctionalRequirements: [
      "**Zero Overselling (CP):** Strict single-winner locking on every stadium seat.",
      "**Bot & Scalper Defense:** Rate-limit and gate automated scripts at the Edge.",
    ],
    components: [
      { name: "Edge Waiting Room + WAF", responsibility: "Issues FIFO queue tokens and drips users smoothly into booking." },
      { name: "Redis Venue & Hold Cache", responsibility: "Serves static venue SVG/JSON and holds selected seats with 8-min `NX EX` TTL." },
      { name: "Event-Sharded PostgreSQL", responsibility: "Partitions seats/bookings by `event_id` for isolated ACID commits." },
      { name: "Kafka Ticket & Refund Saga", responsibility: "Generates QR tickets asynchronously and auto-refunds expired-hold payments." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS Queue Token -> Redis Seat Hold -> Payment Gateway -> Sharded PostgreSQL.\n\n**Ticket Drop Flow:**\n1. Waiting Room admits batch of 5,000 fans with signed queue JWT.\n2. Fan picks seats -> Redis `SET NX EX 480` locks seats -> Fan pays.\n3. PostgreSQL marks seats `BOOKED` atomically inside `event_id` shard -> Kafka issues QR PDF.",
  },

  "sd-hld-case-22": {
    functionalRequirements: [
      "**Atomic Transfers & Balance Checks:** Execute peer/merchant transfers (`A -> B`) with exact double-entry bookkeeping.",
      "**Statement History & Audit Trail:** Provide immutable, tamper-evident transaction statements.",
    ],
    nonFunctionalRequirements: [
      "**Strict ACID Serializability:** Zero negative balances, zero lost money, zero dirty reads.",
      "**Deadlock-Free Concurrency:** Handle simultaneous `A->B` and `B->A` transfers safely.",
      "**Zero-RPO Multi-AZ Durability:** Survive datacenter failures without losing committed transfers.",
    ],
    components: [
      { name: "API Gateway + Idempotency", responsibility: "Authenticates mTLS/OAuth tokens and deduplicates retried transfer requests." },
      { name: "Ledger Transaction Engine", responsibility: "Orders account locks deterministically (`min(id1, id2)`) and commits balanced entries." },
      { name: "Distributed ACID DB (Cockroach/SQL)", responsibility: "Stores immutable `ledger_entries` with Raft quorum replication." },
      { name: "Read Replicas + Redis", responsibility: "Offloads heavy statement PDF queries from the transactional write primary." },
      { name: "Kafka Fraud & Clearing Outbox", responsibility: "Publishes committed transfers to AML fraud scoring and inter-bank clearing." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS/mTLS + `Idempotency-Key` -> ACID Raft TX -> Outbox -> Kafka.\n\n**Transfer Flow:**\n1. Request arrives with `Idempotency-Key` -> engine locks lower `account_id` then higher `account_id`.\n2. Verifies `balance >= amount`, writes `DEBIT(A)` + `CREDIT(B)` + Outbox row in 1 ACID TX.\n3. Releases locks immediately and streams Outbox event to Kafka for fraud & push alerts.",
  },

  "sd-hld-case-23": {
    functionalRequirements: [
      "**Real-Time Stock Availability:** Show accurate stock counts per warehouse/region.",
      "**Reserve -> Commit / Release:** Hold inventory during checkout and deduct permanently on payment.",
    ],
    nonFunctionalRequirements: [
      "**No Negative Stock:** Concurrent checkouts must never oversell physical warehouse inventory.",
      "**High Read-to-Write Ratio:** Absorb heavy catalog browsing via Redis without locking stock DB.",
    ],
    components: [
      { name: "Redis Stock Cache & Hot-SKU Gate", responsibility: "Serves product-page stock badges and gates flash-sale hot SKUs via Lua." },
      { name: "Inventory Reservation Service", responsibility: "Manages 2-phase `Reserve -> Commit/Release` with TTL expiration." },
      { name: "Warehouse-Sharded PostgreSQL", responsibility: "Persists `(warehouse_id, sku_id, total, reserved)` with atomic checks." },
      { name: "Kafka WMS / ERP Sync", responsibility: "Streams warehouse barcode restocks and order deductions asynchronously." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS/gRPC -> Redis Read Cache -> ACID PostgreSQL Reserve -> Kafka WMS Sync.\n\n**Reservation Flow:**\n1. Product page reads approximate stock from Redis (`available = total - reserved`).\n2. Checkout calls `reserve(sku, qty)` -> PostgreSQL atomically increments `reserved` if `total - reserved >= qty`.\n3. Payment confirm commits deduction; 10-min TTL expiry releases abandoned reservations.",
  },

  "sd-hld-case-24": {
    functionalRequirements: [
      "**High-Volume Log & Trace Ingest:** Collect structured logs and OpenTelemetry traces from thousands of pods.",
      "**Fast Search & Alerting:** Filter logs by `service`, `traceId`, `level`, and time range in seconds.",
    ],
    nonFunctionalRequirements: [
      "**Zero App Impact:** Log agents must never block or OOM host application containers.",
      "**Outage Spike Survival:** Buffer 5× incident log storms without dropping `ERROR` logs.",
      "**Cost-Effective Retention:** Keep 7 days hot searchable, 90+ days cheap compressed cold storage.",
    ],
    components: [
      { name: "FluentBit / Vector Agents", responsibility: "Tail local files, batch 500 logs, Zstd-compress, and ship async." },
      { name: "Kafka Ingest Buffer", responsibility: "Absorbs 2.5M+ logs/sec incident storms and enforces per-tenant rate quotas." },
      { name: "Stream Parser + Tail Sampler", responsibility: "Extracts `traceId` fields and retains 100% of errors while sampling healthy traffic." },
      { name: "ClickHouse / OpenSearch + S3", responsibility: "Stores hot columnar/inverted indices and archives cold Parquet logs to S3." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Compressed gRPC/HTTP batches -> Kafka -> Stream Processor -> ClickHouse + S3.\n\n**Log Pipeline Flow:**\n1. App logs async JSON to stdout -> FluentBit batches & compresses every 100ms.\n2. Collector writes to Kafka -> Flink/Vector parses fields and routes hot logs to ClickHouse.\n3. ILM policy rolls shards >7 days old to S3 Parquet for cheap compliance queries.",
  },
};
