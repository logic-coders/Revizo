import { Category } from "@/types";

export const hldCaseStudiesCategory: Category = {
  id: "sd-hld-case-studies",
  title: "Top 10 High-Level Design (HLD) Interview Problems",
  subTopics: [
    {
      id: "sd-hld-core-cases",
      title: "Production System Case Studies",
      questions: [
        {
          id: "sd-hld-case-1",
          question: "Design a URL Shortener (TinyURL / Bitly)",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A read-heavy URL shortening service that maps long URLs to unique 7-character Base62 keys and executes HTTP 301/302 redirects in under 15ms using edge caches and Redis.",
            mentalModel: "Think of a coat-check ticket at a theater: you hand over a bulky winter coat (a 200-character URL) and receive a tiny numbered token (tinyurl.com/a8B9z1). Later, presenting that token instantly retrieves your coat.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Auto-generate 7-character Base62 short codes, support optional custom aliases and link expiration TTLs, redirect visitors in `< 15ms`, and record click analytics asynchronously.\n• **Scale Math:** 100M new URLs/month (~40 avg / 120 peak write QPS) with a `100:1` read-to-write ratio yields ~4,000 avg and ~12,000+ peak read QPS, requiring ~3 TB of storage over 5 years.\n\n2. **Core APIs & Database Selection:**\n• **APIs:** `POST /v1/urls` (`{ longUrl, customAlias?, expiresAt? }`) returns `201 { shortUrl, shortCode }`; `GET /{shortCode}` returns `302 Found` (or `301`) with a `Location` header.\n• **Database (DynamoDB / Cassandra):** Partitioned by `short_code` because 100% of reads are `O(1)` key-value lookups requiring zero SQL joins.\n• **Redis Cache + Bloom Filter:** Redis caches hot URLs (`url:{short_code} -> long_url`, 24h TTL + jitter), while an in-memory Bloom Filter rejects nonexistent bot-scanned codes before hitting Redis or the DB.\n\n3. **Step-by-Step Request Flow (Shorten & Redirect):**\n1. **Write Path:** To avoid hash collisions from MD5/SHA-256 truncation, each app server pre-allocates 1M integer ranges from ZooKeeper (Server 1 gets `1M–2M`). On a write, the server increments its local counter and encodes the integer in Base62 (`[0-9, a-z, A-Z]`, e.g. `11157 -> \"2TX\"`), giving 3.5 trillion unique 7-char codes with zero collision retries. It persists the mapping to DynamoDB and warms Redis.\n2. **Read Path:** A click checks the CDN edge cache first, then the Bloom Filter, then Redis (`< 1ms`), returning `302 Location: longUrl`. Redirect events emit asynchronously to Kafka and ClickHouse for geo/device analytics without slowing the redirect.\n\n4. **Scaling, Hot Keys & Failure Handling:**\n• **Viral Link Hot Keys:** If one short link goes viral on social media, replicate reads across Redis read replicas and add a tiny local L1 cache (Caffeine, 10s TTL) inside app servers.\n• **Expired Link Cleanup:** Use native DynamoDB TTL expiration instead of heavy `DELETE` table scans, and accept small unused counter gaps when an app pod restarts.",
            whyItExists: "Long URLs break across SMS character limits, look messy in social posts, cannot be typed easily from billboards, and prevent teams from tracking click volume and geographic analytics.",
            comparisonTable: {
              "title": "URL Shortener Core Design Choices",
              "headers": [
                "Decision",
                "Option A",
                "Option B",
                "Winner & When"
              ],
              "rows": [
                [
                  "Key Generation",
                  "MD5/SHA256 Truncate (check DB collision)",
                  "Counter Range / Snowflake + Base62",
                  "Base62 Range Counter — 0 DB collision checks needed"
                ],
                [
                  "HTTP Redirect",
                  "301 Permanent (cached in browser)",
                  "302 Temporary (hits server every click)",
                  "302 for click analytics; 301 to cut server bandwidth"
                ],
                [
                  "Storage Engine",
                  "Sharded PostgreSQL / MySQL",
                  "DynamoDB / Cassandra (`key -> url`)",
                  "NoSQL / DynamoDB fits `O(1)` lookup scale effortlessly"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: TINYURL

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Given a long URL, system returns a unique short URL (e.g. https://tiny.url/aZ81k9q).
  2. Given a short URL, system redirects the client to original long URL in < 15ms.
  3. Optional custom alias support (e.g. https://tiny.url/my-portfolio).
  4. Configurable link expiration TTL (default 2 years).
* Non-Functional Requirements:
  1. High Availability (99.999%): Redirection must never fail; a broken link loses revenue.
  2. Ultra-Low Latency: p99 read redirection latency < 15ms.
  3. Read-Heavy Profile: 100:1 read-to-write ratio.
* Out-of-Scope:
  - User billing, link analytics dashboards, real-time click heatmaps.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Traffic Estimation:
  - New URLs created: 100 Million / month ≈ 40 writes / sec.
  - Redirections: 10 Billion / month ≈ 4,000 reads / sec.
  - Peak Read QPS: 4,000 * 2.5x ≈ 10,000 QPS.
* Storage Estimation (5 Years):
  - Total records = 100M * 12 * 5 = 6 Billion URLs.
  - Per record size ≈ 500 bytes (Short key: 7B, Long URL: 450B, UserID, CreatedAt, TTL).
  - Total Storage = 6 Billion * 500 bytes = 3 Terabytes (fits easily on a small database cluster!).
* Bandwidth Estimation:
  - Ingress: 40 writes/s * 500 B = 20 KB/s.
  - Egress: 4,000 reads/s * 500 B = 2 MB/s.
* Memory Cache Estimation (80/20 Pareto Rule):
  - 20% of hot URLs generate 80% of traffic.
  - Daily reads = 10 Billion / 30 = 333 Million reads / day.
  - Hot cache capacity = 333M * 0.20 * 500 bytes ≈ 33 GB RAM.
  - Sizing: A single AWS r6g.xlarge Redis node (32 GB) handles the entire active cache!

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* REST API Endpoints:
  1. POST /api/v1/urls
     Headers: Authorization: Bearer <token>, Content-Type: application/json
     Request:  { "long_url": "https://example.com/very/long/path", "custom_alias": "promo26", "expire_days": 30 }
     Response: 201 Created -> { "short_url": "https://tiny.url/promo26", "expires_at": 1730000000 }
  2. GET /{shortKey}
     Response: 301 Moved Permanently (or 302 Found)
     Headers: Location: https://example.com/very/long/path

* Data Model & Database Choice:
  Table: url_mapping
  - short_key VARCHAR(7) PRIMARY KEY (Partition Key)
  - original_url VARCHAR(2048) NOT NULL
  - user_id UUID
  - created_at TIMESTAMP
  - expires_at TIMESTAMP
  Database Selection: NoSQL Key-Value Store (Amazon DynamoDB / ScyllaDB) because query patterns are 100% primary-key lookups (O(1)), requiring no JOINs and zero multi-table transactions.

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Architectural Diagram:
  [Client Browser / Mobile]
         │ GET /aZ81k9q
         ▼
  [Cloudflare CDN / Edge Cache] <── (Serves 80% of redirects directly at the edge!)
         │ Cache Miss
         ▼
  [Load Balancer / Reverse Proxy (Envoy / NGINX)]
         │
         ▼
  [URL Redirection Microservice]
         │
         ├──> [Redis Cluster] (Sub-millisecond memory lookup for hot 33GB keys)
         │       │ (Cache Miss)
         └───> [DynamoDB Primary Table] (Partition Key: short_key)

* Core Request Flows:
  - Write Path: Client sends long URL -> App server acquires unique 64-bit ID from Snowflake Ticket Generator -> Encodes ID to Base62 (7 characters) -> Inserts into DynamoDB -> Writes to Redis cache -> Returns short URL.
  - Read Path: Client hits Cloudflare CDN edge -> Edge checks cache -> On miss, hits App Server -> Checks Redis -> Checks DynamoDB -> Returns HTTP 302 redirect.

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Short Key Generation (Base62 vs Hash):
  - Base62 characters: [0-9, a-z, A-Z] = 62 possibilities.
  - A 7-character string gives: 62^7 = 3.52 Trillion unique URLs!
  - Why NOT MD5 / SHA-256? MD5 produces 128-bit hash. Taking first 7 characters causes frequent hash collisions, forcing expensive DB read-before-write checks.
  - Best Pattern: Range-Based Ticket Server (Flickr model) or Twitter Snowflake:
    * Maintain a distributed counter service allocating 1,000,000 ID ranges to app servers (Server 1: 1M-2M, Server 2: 2M-3M).
    * When Server 1 receives a URL, it increments its local in-memory counter and converts the integer directly to Base62:
      ID 11157 -> Base62 -> "2TX". Collision probability is mathematically ZERO!
* 2. HTTP 301 vs 302 Redirection:
  - 301 Moved Permanently: Browser caches the redirect locally. Subsequent clicks bypass your servers completely (lowest server load, but loses click analytics).
  - 302 Found (Temporary): Browser always queries your server before redirecting. Enables real-time click tracking, geolocation analytics, and bot detection.
  - Recommendation: Use 302 Found for commercial tracking; use 301 if absolute lowest infrastructure cost is the goal.

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Bottlenecks & SPOFs:
  - Hot Keys: A viral tweet with a short URL can hammer a single Redis shard. Mitigate with local in-memory L1 cache (Caffeine) inside the app server with a 10s TTL.
  - Database Crash: DynamoDB multi-AZ replication guarantees single-digit ms automated failover.
* Expired Links Cleanup:
  - Never run heavy SQL DELETE scans. Use DynamoDB TTL feature: DynamoDB scans partitions in the background and purges expired records at zero compute cost.
* Observability & SRE:
  - Monitor p99 redirection latency SLI (< 15ms target) and Redis Cache Hit Ratio (> 90%).`,
              explanation: "Base62 conversion of a range-partitioned 64-bit ID guarantees zero collisions, predictable 7-character lengths, and high write throughput."
            },
            tradeoffs: "• **302 Temporary Redirect:** Sends every click through origin for accurate analytics and bot filtering at higher origin server traffic\n• **301 Permanent Redirect:** Lets browsers and CDNs cache redirects aggressively to slash origin load, though blind to repeat click stats",
            importantTakeaways: [
              "Generate **7-character Base62 keys** (`62^7 ≈ 3.5T` combinations) from distributed counter ranges or Snowflake IDs to guarantee zero collisions without DB uniqueness checks.",
              "Cache hot short-to-long mappings in **Edge CDNs and Redis** (cache-aside) so 100:1 read-heavy redirects resolve in `< 15ms`.",
              "Choose **HTTP 302** when click analytics or bot filtering matter, and **HTTP 301** when minimizing origin load via browser/CDN caching is the priority.",
              "Protect writes with URL safety/blocklist checks and decide upfront whether identical long URLs share a canonical short key or get unique per-user keys."
            ],
            followUpQuestions: [
              {
                question: "How do you prevent malicious users from short-linking phishing sites or malware?",
                answer: "Integrate Google Safe Browsing API or an asynchronous ML pipeline that scans uploaded URLs against malware blocklists and quarantines suspicious URLs."
              },
              {
                question: "What if two users submit the exact same long URL?",
                answer: "Options: (1) Return the same short key (saves storage, but prevents separate user deletion), or (2) Salt the URL with the user_id to generate independent short URLs."
              }
            ],
            usedInProduction: "Bitly, TinyURL, t.co (Twitter), lnkd.in (LinkedIn).",
            relatedTopics: ["Base62 Encoding", "Distributed Counter", "Redis Caching", "HTTP 301 vs 302"]
          }
        },
        {
          id: "sd-hld-case-2",
          question: "Design a Distributed Rate Limiter",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A distributed traffic throttler that enforces request quotas by IP, user ID, or API key at the API gateway using atomic Redis Lua scripts to protect backend services from overload and abuse.",
            mentalModel: "Think of a nightclub bouncer at the velvet rope: the venue allows at most 50 guests per hour. The bouncer checks a shared counter on each arrival—if the quota is full, new arrivals are asked to wait outside (`HTTP 429 Too Many Requests`).",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Enforce configurable quotas per `API_Key`, `user_id`, or `IP` (such as 100 requests/min), reload rules dynamically without restarting servers, and return standard `HTTP 429` + `Retry-After` headers.\n• **Scale Math:** Must handle 500k–1M+ QPS across stateless API gateways while adding `< 2ms` p99 latency. Storing ~10M active user keys at ~32 bytes each uses only ~320 MB of Redis RAM.\n\n2. **Core APIs & Storage Design:**\n• **Gateway Filter Contract:** `check(clientKey, ruleConfig)` returns `{ allowed, remaining, resetAt }`, emitting `X-RateLimit-Remaining` on allowed calls or `429 Too Many Requests` (`Retry-After: 12`) when blocked.\n• **Redis Counter Keys:** `rl:{ruleId}:{clientKey}:{windowTs}` with a TTL (`PEXPIRE`) of twice the window size, plus a rule config table cached in gateway RAM (refreshed every 30s from etcd/Redis).\n\n3. **Step-by-Step Request Flow (Why Atomic Lua Matters):**\n1. **Why Separate Commands Fail:** Running `GET` followed by `INCR` from 100 parallel gateway pods creates a race condition—two concurrent requests both read `99`, both pass, and both increment past a limit of `100`.\n2. **Atomic Redis Lua Execution:** The API Gateway routes `hash(clientKey)` to its Redis shard and runs a single Lua script (`EVALSHA`). Because Redis executes Lua scripts atomically on a single thread, checking the window count, pruning expired timestamps, and incrementing happens as one unbreakable step in `< 1ms`.\n3. **Algorithm Choice:** Prefer **Token Bucket** (allows bounded bursts) or **Sliding Window Counter** (weights the previous and current window using just 2 integer counters for ~99.5% accuracy in `O(1)` memory).\n\n4. **Scaling, Multi-Region & Failure Handling:**\n• **Fail-Open vs Fail-Closed:** If Redis goes down, fail **open** on normal browsing endpoints so a cache blip does not take down revenue, but fail **closed** (or fall back to local per-pod Token Buckets) on sensitive login/OTP routes.\n• **Multi-Region Latency:** Avoid cross-ocean Redis sync on every request; allocate proportional regional quotas (e.g., 60% US-East, 40% EU-West) or sync counts asynchronously.",
            whyItExists: "Without rate limiting, a single rogue script loop, web scraping crawler, or credential-stuffing botnet can saturate backend database connections and trigger cascading system-wide outages.",
            comparisonTable: {
              "title": "Rate Limiting Algorithms & Trade-offs",
              "headers": [
                "Algorithm",
                "Memory per Client",
                "Burst Handling",
                "Precision"
              ],
              "rows": [
                [
                  "Token Bucket",
                  "O(1) (`tokens + lastRefill`)",
                  "Permits bounded burst spikes smoothly",
                  "High — AWS & Stripe default"
                ],
                [
                  "Fixed Window Counter",
                  "O(1) single counter",
                  "Double burst leak at minute boundary",
                  "Low"
                ],
                [
                  "Sliding Window Log (ZSET)",
                  "O(N timestamps)",
                  "Zero boundary leak",
                  "100% Exact (heavy RAM cost)"
                ],
                [
                  "Sliding Window Counter",
                  "O(1) 2 bucket counts",
                  "Minimal edge leak (`99.5%` accurate)",
                  "Best scale-vs-accuracy balance"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: DISTRIBUTED RATE LIMITER

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Throttles requests based on Client IP, Authenticated User ID, or API Key.
  2. Configurable multi-tier limits (e.g. Free Tier: 60 req/min; Pro Tier: 10,000 req/min).
  3. When limit is breached, returns HTTP 429 (Too Many Requests) with Retry-After header.
* Non-Functional Requirements:
  1. Ultra-Low Latency: Adds < 2ms overhead to the request path.
  2. Fault Tolerance: If rate limiter fails, decide Fail-Open vs Fail-Closed (typically Fail-Open).
  3. High Scalability: Supports 500,000+ total QPS across multi-region server clusters.
* Out-of-Scope:
  - Deep packet inspection (WAF), billing charge calculation per request.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Scale Numbers:
  - Total System Ingress: 100,000 requests / second.
  - Active Users: 10 Million Daily Active Users.
  - Rate Limiter Record Size ≈ 32 bytes (Key: "ratelimit:usr_123:min", Value: Counter int, TTL).
* Memory Estimation:
  - 10M active keys * 32 bytes ≈ 320 MB of RAM (Trivially fits in a small Redis cluster!).
* Latency Target:
  - Total overhead: < 2ms at p99. Network hops must be minimized to local regional cache.

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* Standard Response Headers (RFC 6585):
  HTTP/1.1 429 Too Many Requests
  X-RateLimit-Limit: 100
  X-RateLimit-Remaining: 0
  X-RateLimit-Reset: 1730000060
  Retry-After: 42

* Data Store & Key Structure:
  Redis Key: "rl:{tenant_id}:{user_id}:{window_epoch}"
  Data Structure: Redis Sorted Set (ZSET) or Hash Counter with EXPIRE.

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Architecture Diagram:
  [Client Device]
         │ HTTPS Request
         ▼
  [Cloudflare / AWS CloudFront] (L3/L4 DDoS Mitigation)
         │
         ▼
  [API Gateway (Envoy / Kong)]
         │ (Rate Limiter Filter Interceptor)
         ├───> [Redis Cluster] (Sub-millisecond Lua Script execution)
         │
     Allowed?
     ├── YES ──> [Downstream Microservices (Order, Payment, Catalog)]
     └── NO  ──> [HTTP 429 (Too Many Requests) returned instantly]

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Algorithm Comparison:
  - Token Bucket: Refills tokens at constant rate. Allows bursts up to bucket capacity. Simple, memory-efficient. (AWS / Stripe standard).
  - Leaky Bucket: Smooths traffic into a steady constant stream. Drops excess.
  - Fixed Window Counter: Divides time into 1-minute blocks. Vulnerable to 2x burst at window edges!
  - Sliding Window Log: Logs request timestamps in Redis ZSET. 100% accurate, but high RAM cost.
  - Sliding Window Counter (Best Balance): Approximates current count by weighting previous window.

* 2. Atomic Execution via Redis Lua Script:
  Executing multiple Redis commands (GET -> INCR -> EXPIRE) causes race conditions in distributed clusters. Lua scripts execute atomically inside Redis:

-- Sliding Window Counter Lua Script
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local current_time = tonumber(ARGV[2])
local window = tonumber(ARGV[3]) -- e.g. 60s

-- Step 1: Remove timestamps older than current_time - window
redis.call('ZREMRANGEBYSCORE', key, 0, current_time - window)
local current_requests = redis.call('ZCARD', key)

-- Step 2: Check quota
if current_requests < limit then
    redis.call('ZADD', key, current_time, current_time)
    redis.call('EXPIRE', key, window)
    return 1 -- ALLOWED
else
    return 0 -- BLOCKED (429)
end

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Multi-Region Synchronization:
  - Cross-ocean replication (100ms RTT) destroys rate limiter latency.
  - Solution: Local Rate Limiting per region with proportional quotas (e.g. US-East gets 60% of quota, EU-West gets 40%), or asynchronous batch token reservations.
* Fail-Open vs Fail-Closed:
  - If Redis cluster crashes: Fail-Open to allow user traffic through while triggering high-priority SRE pager alarms.
* Client Fingerprint Spoofing:
  - Malicious bots spoof 'X-Forwarded-For' IP. Combine TLS JA3 fingerprints, authenticated session cookies, and API tokens.`,
              explanation: "Using an atomic Redis Lua script ensures complete thread-safety across distributed API Gateway instances without distributed locks."
            },
            tradeoffs: "• **Sliding Window Log (`ZSET`):** Delivers 100% exact timestamp accuracy but consumes `O(N)` RAM per user burst\n• **Sliding Window Counter:** Achieves ~99.5% precision using `O(1)` memory per user key (two integer counters)",
            importantTakeaways: [
              "Execute rate-limit checks and increments inside an **atomic Redis Lua script** at the API Gateway to eliminate read-then-write race conditions in a single round-trip.",
              "Pick **Token Bucket** for controlled burstiness or **Sliding Window Counter** for `~99.5%` accuracy in `O(1)` memory per key.",
              "Explicitly choose **Fail-Open** (preserve availability during Redis outages) vs **Fail-Closed** (enforce strict security/billing) per endpoint.",
              "Key limits on **User ID, API Key, or composite fingerprints** (not just IP) to defeat rotating-IP botnets, and return `HTTP 429` with `Retry-After`."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between Fail-Open and Fail-Closed?",
                answer: "Fail-Open allows traffic through when the rate limiter is down (prioritizes user experience); Fail-Closed blocks traffic to protect fragile databases from collapsing."
              },
              {
                question: "How do you rate limit distributed botnets with rotating IP addresses?",
                answer: "Apply behavioral rate limiting: analyze request path patterns, request frequency per user session cookie, and challenge suspicious IP ranges with CAPTCHA."
              }
            ],
            usedInProduction: "Stripe API, Cloudflare WAF, GitHub REST API, Kong API Gateway.",
            relatedTopics: ["Token Bucket", "Redis Lua Scripts", "Sliding Window Counter", "HTTP 429"]
          }
        },
        {
          id: "sd-hld-case-3",
          question: "Design a Real-Time Messaging Platform (WhatsApp / Slack / Messenger)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A low-latency bidirectional messaging system that delivers 1-on-1 and small group chats in under 100ms using persistent WebSockets, a Redis session registry, and append-optimized Cassandra storage.",
            mentalModel: "Think of an air traffic control network: airplanes (chat apps) keep an open radio channel (WebSocket) with regional control towers (Chat Gateways). When Plane A wants to message Plane B, the tower checks which tower holds Plane B's channel and relays the message immediately.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Instant 1-on-1 chat, small-to-medium groups (up to 500 members), Sent/Delivered/Read receipts, online presence, and offline push alerts.\n• **Scale Math:** 500M–1B daily active users sending ~40B messages/day (~400k avg and ~1M peak writes/sec) across 50M–100M persistent WebSocket connections (~250+ gateway servers).\n\n2. **Core APIs & Database Selection:**\n• **WebSocket & Sync APIs:** Bidirectional WebSocket frames (`SEND_MSG { clientMsgId, chatId, body }` -> `SENT` ack) for real-time delivery, plus `GET /v1/chats/{chatId}/messages?afterMsgId=...` for offline history catch-up.\n• **Redis Session Registry:** Maps `ws_route:{userId} -> gatewayIp` and `presence:{userId}` (`TTL 60s`).\n• **Cassandra / ScyllaDB (Wide-Column LSM-Tree):** Stores `messages` partitioned by `conversation_id` and clustered by monotonic `TIMEUUID` or 64-bit Snowflake ID. Unlike B-Tree relational tables that slow down under random inserts, LSM-Trees append writes sequentially to disk, easily sustaining 1M writes/sec.\n\n3. **Step-by-Step Request Flow (Alice -> Bob):**\n1. Alice sends `'Hey'` over her persistent WebSocket to Chat Gateway 4. The Chat Service assigns a time-ordered Snowflake/TIMEUUID ID, appends the row to Cassandra, and returns a `SENT` ack to Alice.\n2. The gateway checks Redis for Bob's connection. If Bob is connected to Gateway 12, it forwards the message via Kafka/Pub-Sub to Gateway 12, which pushes it down Bob's socket and triggers a `DELIVERED` receipt.\n3. If Bob is offline, the message stays queued for APNS/FCM push notification; when Bob reconnects, his app fetches all messages after its `lastSeenId`.\n\n4. **Scaling, Presence & Failure Handling:**\n• **Presence Heartbeat Storms:** Instead of broadcasting every online/offline heartbeat to 500 contacts, refresh `presence:{userId}` every 30 seconds and fetch status lazily only when someone opens a chat thread.\n• **Flaky Cellular Networks:** Mobile apps store outgoing texts in a local SQLite Outbox keyed by `clientMsgId` UUID so retries never create duplicate messages.",
            whyItExists: "Traditional HTTP request-response polling causes excessive mobile battery drain, bandwidth waste on repeated TCP/TLS handshakes, and unacceptable latency for conversational messaging.",
            comparisonTable: {
              "title": "Real-Time Chat Transport Protocols",
              "headers": [
                "Mechanism",
                "Latency & Overhead",
                "Direction",
                "Best Fit"
              ],
              "rows": [
                [
                  "Short / Long Polling",
                  "High header overhead / battery drain",
                  "Client pulls repeatedly",
                  "Legacy fallback only"
                ],
                [
                  "Server-Sent Events (SSE)",
                  "Low HTTP overhead",
                  "Server -> Client 1-way",
                  "AI text streaming, live feeds"
                ],
                [
                  "WebSockets",
                  "Sub-10ms tiny framing bytes",
                  "Full-duplex bidirectional",
                  "Real-time WhatsApp / Slack chat"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: WHATSAPP / SLACK

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. 1-on-1 instant messaging with real-time delivery (< 100ms).
  2. Small-to-medium group chats (up to 500 members).
  3. Delivery and Read Receipts (Sent, Delivered, Read ticks).
  4. Online / Offline presence indicators and last seen timestamps.
  5. Push notifications for offline users (APNS / FCM).
* Non-Functional Requirements:
  1. Ultra-Low Latency: Message transit < 100ms worldwide.
  2. High Availability (99.999%): Service must not drop connection sessions.
  3. Zero Message Loss: Messages must be durably stored.
  4. Strict Chronological Ordering within conversations.
* Out-of-Scope:
  - Video calling, VoIP audio streaming, end-to-end signal protocol key exchange.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Traffic Estimation:
  - 1 Billion Daily Active Users (DAU).
  - Daily Messages = 1B * 40 msgs/day = 40 Billion messages / day.
  - Average Message QPS = 40B / 100,000s = 400,000 msgs / sec.
  - Peak Message QPS = 400,000 * 2.5x = 1,000,000 msgs / sec.
* Storage Estimation (5 Years):
  - Average text payload = 100 bytes.
  - Daily storage = 40B * 100 B = 4 Terabytes / day.
  - 5-Year storage = 4 TB * 365 * 5 ≈ 7.3 Petabytes (with 3x replication ≈ 22 PB).
* Concurrent Connections:
  - 100 Million concurrent users active at any second = 100M open WebSocket connections.

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* Communication Protocol:
  - WebSockets (RFC 6455): Full-duplex persistent TCP connections. Minimal 2-byte framing overhead.

* Database Schema (Apache Cassandra / ScyllaDB):
  Why Cassandra? High write throughput (LSM-tree), linear horizontal scaling, excellent for chronological time-series appends.

  CREATE TABLE messages (
      conversation_id UUID,
      message_id TIMEUUID, -- Snowflake or TimeUUID guarantees monotonic chronological sorting!
      sender_id UUID,
      message_body TEXT,
      media_url TEXT,
      status VARCHAR(10), -- SENT, DELIVERED, READ
      PRIMARY KEY (conversation_id, message_id)
  ) WITH CLUSTERING ORDER BY (message_id ASC);

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Architecture Diagram:
  [Alice (Client)]
         │ WebSocket: SendMessage(Recipient: Bob, Text: "Hey")
         ▼
  [Chat Gateway Server 4]
         │ (Lookup Bob's active connection server)
         ▼
  [Session Registry (Redis Cluster)]
         │ (Bob is connected to Chat Gateway Server 12)
         ▼
  [Kafka / Redis PubSub Message Bus]
         │ (Publish message to channel: gateway-node-12)
         ▼
  [Chat Gateway Server 12]
         ├── (Bob is Online) ──> WebSocket Push to Bob (Delivered!)
         └── (Bob is Offline) ──> Enqueue to APNS / FCM Push Notification Service
         │
         ▼ (Async write to disk)
  [Cassandra Message Store Cluster]

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Message Ordering & ID Generation:
  - Standard auto-increment cannot scale across distributed database nodes.
  - Wall-clock timestamps ('System.currentTimeMillis()') skew due to NTP clock drift.
  - Solution: 64-bit Snowflake IDs or Cassandra TimeUUID. Message IDs are composed of:
    [41-bit Epoch Timestamp | 10-bit Machine ID | 12-bit Monotonic Sequence Number].
    Guarantees strict global ordering within any conversation.
* 2. Online Presence & Heartbeat Engine:
  - Clients send heartbeat ping every 30 seconds over the existing WebSocket.
  - Redis Key: "presence:{user_id}" -> EXPIRE 60s.
  - If a client disconnects abruptly (tunnel, dead battery), the key expires in 60s without manual cleanup.
* 3. Group Chat Optimization:
  - Small Groups (< 100 members): Fan-out on send. Gateway queries group members and pushes to each member's inbox.
  - Large Channels (Slack #general with 50,000 members): Do NOT duplicate messages 50,000 times! Store 1 single message in Cassandra, and broadcast via Redis Pub/Sub to actively connected channel listeners.

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Bottlenecks & SPOFs:
  - Chat Gateway Node Crash: If Gateway 4 dies, 100,000 WebSockets drop. Clients reconnect with exponential backoff and jitter to prevent a thundering herd on surviving gateway nodes.
  - Out-of-Order Delivery over Flaky Cellular Networks: Client maintains local sequence numbers; if sequence gap is detected, client requests missing range.
* WhatsApp Ephemeral Storage Trade-off:
  - WhatsApp stores messages on server disk ONLY until delivered, then purges them (End-to-End encrypted on client SQLite). Saves petabytes of cloud storage costs!`,
              explanation: "Partitioning Cassandra by `conversation_id` with `message_id TIMEUUID` clustering ensures sequential disk reads when loading chat history."
            },
            tradeoffs: "• **Permanent Cloud History (Slack/Telegram):** Simplifies multi-device browser sync at significant petabyte storage cost\n• **Delivery-Purge Storage (WhatsApp):** Deletes server copy after client ACK to slash storage cost while shifting backup to user iCloud/Drive",
            importantTakeaways: [
              "Use persistent **WebSockets** for `< 100ms` bidirectional delivery and a **Redis session registry** (`userId -> gatewayNode`) to route messages across edge servers.",
              "Store chat history in **append-optimized Cassandra/ScyllaDB** partitioned by `(channel_id, time_bucket)`—or purge after ACK (WhatsApp model) for minimal server storage.",
              "Handle offline users and spotty networks with **client-side sequence IDs, local outbox retries, and APNS/FCM push fallback**.",
              "Debounce **presence (`online`/`last_seen`)** on active chat views instead of eagerly broadcasting every disconnect to hundreds of contacts."
            ],
            followUpQuestions: [
              {
                question: "How do you handle end-to-end encryption (E2EE) at scale?",
                answer: "Use the Signal Protocol (Double Ratchet Algorithm). The server acts only as a blind courier relaying encrypted ciphertext without holding the private decryption keys."
              },
              {
                question: "What happens if a user is in poor cellular coverage and sends 10 messages?",
                answer: "The mobile app writes messages to a local SQLite Outbox table with client UUIDs; once network reconnects, it flushes them sequentially with idempotency keys."
              }
            ],
            usedInProduction: "WhatsApp (Erlang/FreeBSD), Slack (WebSockets + Envoy), Discord (Elixir + ScyllaDB).",
            relatedTopics: ["WebSockets", "Cassandra Data Modeling", "Redis Pub/Sub", "Presence Heartbeats"]
          }
        },
        {
          id: "sd-hld-case-4",
          question: "Design a Video Streaming Platform (YouTube / Netflix)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A scalable video platform that ingests multi-GB uploads directly into object storage, transcodes segmented chunks in parallel, and streams globally via Edge CDNs using Adaptive Bitrate (HLS/DASH).",
            mentalModel: "Think of a global publishing company: authors submit huge raw manuscripts. Translators chop each book into chapters and translate them in parallel into different reading levels, then stock regional bookstores (CDNs) so readers get instant local copies.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Resumable multi-GB uploads, automated multi-resolution encoding (`360p` to `4K`), smooth Adaptive Bitrate playback, and title search.\n• **Scale Math:** 500 hours of video uploaded every minute (~4.3 PB/day raw) and 1B daily views (~75 PB/day egress). Because origin servers cannot push 75 PB/day, 99%+ of video segments must be served directly by Edge CDNs.\n\n2. **Core APIs & Storage Selection:**\n• **APIs:** `POST /v1/videos/upload-init` returns pre-signed S3 multipart upload URLs; `GET /v1/videos/{videoId}/master.m3u8` returns the HLS manifest listing available bitrates.\n• **Object Storage (S3) + Pull CDN:** Stores raw uploads and encoded `.ts`/`.m4s` chunks with 11-nines durability.\n• **PostgreSQL + Elasticsearch:** PostgreSQL tracks `videos(video_id, creator_id, status, master_m3u8_url)`, while Elasticsearch indexes titles and tags for search.\n\n3. **Step-by-Step Request Flow (Upload -> Transcode -> Stream):**\n1. **Direct Multipart Upload:** The creator's browser uploads 5 MB parts directly to S3 via pre-signed URLs so API servers never buffer gigabytes of video. If Wi-Fi drops, only missing 5 MB parts retry using their ETags.\n2. **Parallel Transcoding DAG:** An S3 upload event triggers Kafka and a workflow DAG (Temporal/Step Functions). A splitter cuts the video at keyframe boundaries into 4–10 second chunks, and parallel GPU workers encode `1080p`, `720p`, and `480p` segments simultaneously.\n3. **Adaptive Playback:** The viewer's player fetches `master.m3u8` from the Edge CDN, starts playback in `< 500ms` with a small `480p` chunk, and upgrades seamlessly to `1080p` once it measures fast bandwidth.\n\n4. **Scaling, View Counters & Cost Optimization:**\n• **Demand-Driven Encoding:** Encode fast `480p/720p` immediately so creators publish in seconds, and defer expensive `4K/AV1` transcoding until a video earns real views.\n• **Buffered View Counts:** Running `UPDATE videos SET views = views + 1` on viral videos locks SQL rows. Buffer increments in Redis (`HINCRBY video:views {id} 1`) and flush batches to PostgreSQL every 10 seconds.",
            whyItExists: "Raw video files are gigabytes in size. Attempting to stream raw MP4 files causes long initial buffering times, constant pauses on mobile data, and overwhelms application servers.",
            comparisonTable: {
              "title": "Streaming Media Protocols & Storage",
              "headers": [
                "Layer",
                "Technology Choice",
                "Why Chosen Over Alternative"
              ],
              "rows": [
                [
                  "Large Upload",
                  "S3 Pre-Signed Multipart Upload",
                  "Bypasses app gateways cleanly & supports resume per 5MB part"
                ],
                [
                  "Streaming Protocol",
                  "HLS (`.m3u8`) / MPEG-DASH",
                  "Works over HTTP/CDNs with seamless adaptive bitrate switching"
                ],
                [
                  "Edge Delivery",
                  "Tiered Pull CDN / ISP Appliances",
                  "Eliminates 80%+ long-haul origin egress cost"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: YOUTUBE / NETFLIX

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Content creators upload high-resolution videos (up to 4K).
  2. Distributed transcoding into multiple resolutions (1080p, 720p, 480p, 360p).
  3. Viewers stream videos smoothly with Adaptive Bitrate Streaming (ABR).
  4. Real-time view count tracking, likes, and comment threads.
* Non-Functional Requirements:
  1. Highly Reliable Playback: Re-buffering ratio < 1%.
  2. Low Playback Start Latency: First frame rendered in < 500ms.
  3. Video Durability: 99.999999999% (11 9s) durability for uploaded content.
  4. Scalability: Support 1 Billion video views per day.
* Out-of-Scope:
  - Live streaming ingestion (Twitch/YouTube Live), video copyright fingerprinting (Content ID).

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Upload Scale:
  - 500 hours of video uploaded every minute!
  - Daily Ingestion = 500 hrs * 60 mins * 100 MB/min ≈ 3 TB / minute ≈ 4.3 Petabytes / day!
* Streaming Egress Scale:
  - 1 Billion views / day. Average view duration = 5 minutes @ 720p (2 Mbps) ≈ 75 MB.
  - Daily Egress Bandwidth = 1B * 75 MB ≈ 75 Petabytes / day ≈ 7 Gbps egress!
  - Crucial Finding: 99%+ of video chunks MUST be served directly by CDN edge caches (Cloudflare, Akamai, or Netflix Open Connect appliances). Origin servers cannot handle 75 PB/day egress.

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* Core API Endpoints:
  1. POST /api/v1/videos/upload-url
     Request:  { "filename": "tutorial.mp4", "filesize": 524288000 }
     Response: 200 OK -> { "upload_url": "https://s3.amazonaws.com/raw-bucket?signature=...", "video_id": "v_123" }
  2. GET /api/v1/videos/{videoId}/master.m3u8
     Response: 200 OK (HLS Master Playlist file containing links to 1080p, 720p, 480p streams).

* Database Schema (Metadata Store - PostgreSQL / CockroachDB):
  Table: videos
  - id UUID PRIMARY KEY
  - creator_id UUID NOT NULL
  - title VARCHAR(255)
  - duration_seconds INT
  - status VARCHAR(20) -- UPLOADING, PROCESSING, READY, FAILED
  - cdn_url VARCHAR(500)
  - view_count BIGINT DEFAULT 0

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Write Path (Ingestion & Transcoding Pipeline):
  [Creator Client]
         │ 1. Request Pre-Signed Multipart S3 URL
         ▼
  [API Gateway]
         │ 2. Direct S3 Upload (Bypasses app servers completely!)
         ▼
  [S3 Bucket: raw-uploads]
         │ 3. S3 Event Notification -> Kafka Queue
         ▼
  [Transcoding DAG Engine (Temporal / AWS Step Functions)]
         │ 4. Video Chunker: splits video into 10-second segments (.ts)
         ├── Worker Pool 1: Transcode 1080p (4.5 Mbps H.264/AV1)
         ├── Worker Pool 2: Transcode 720p (2.2 Mbps)
         ├── Worker Pool 3: Transcode 480p (800 Kbps)
         └── Master Playlist Generator (.m3u8 index file)
         ▼
  [S3 Bucket: processed-videos]

* Read Path (Streaming):
  [Viewer Client Player]
         │ 1. GET /videos/{id}/master.m3u8
         ▼
  [CDN Edge Server (Cloudflare / Netflix Open Connect)]
         │ 2. Player measures network bandwidth continuously
         │ 3. Requests 10s chunks (.ts) matching current Wi-Fi/4G speed (ABR)
         ▼
  [Origin S3 Storage] (Only contacted on CDN edge cache misses)

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Adaptive Bitrate Streaming (ABR - HLS / DASH):
  - Video is chopped into 10-second immutable chunks (.ts files) across multiple bitrates.
  - The client player requests Chunk 1 at 480p for instant playback (< 300ms start).
  - Once the player buffers 3 chunks and detects fast Wi-Fi, it seamlessly requests Chunk 4 at 1080p without stuttering.
* 2. High-Throughput Distributed View Counter:
  - 1 Billion views / day = 12,000 views / sec (viral videos receive 100,000+ views/sec).
  - Running direct SQL 'UPDATE videos SET view_count = view_count + 1' serializes on row locks and crashes the DB.
  - Solution: In-Memory Redis Hash Buffer:
    'HINCRBY video:views:buffer {videoId} 1'
    A scheduled background daemon flushes aggregated batches to PostgreSQL every 10 seconds.

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Bottlenecks & Optimizations:
  - Resuming Failed 10GB Uploads: Use S3 Multipart Upload API. Chunks are uploaded in 5MB blocks with individual ETags; failed uploads only retransmit missing 5MB blocks.
  - ISP Origin Congestion: Netflix installs custom hardware caching appliances (Open Connect Appliances - OCAs) directly inside global ISP datacenters, pre-seeding popular movies overnight.
* Trade-offs:
  - Pre-transcoding into 20 different bitrate/codec combinations consumes massive compute. YouTube pre-transcodes top resolutions immediately, and defers 4K/AV1 transcoding until a video gains viral traction.`,
              explanation: "Direct S3 multipart pre-signed uploads eliminate app server memory bottlenecks, while HLS ABR ensures zero buffering across flaky cellular connections."
            },
            tradeoffs: "• **Eager Pre-Transcoding (Netflix):** Encodes dozens of codec/device variants upfront for huge studio catalogs\n• **Demand-Driven Encoding (YouTube):** Publishes fast low/medium tiers first and only encodes heavy `4K/AV1` streams on popular videos",
            importantTakeaways: [
              "Upload multi-GB videos directly to **S3 via Pre-Signed URLs** using resumable multipart chunks so raw video bytes never bottleneck API servers.",
              "Split videos into short segments, **transcode in parallel** via a worker DAG into multiple resolutions/codecs, and serve **HLS/DASH** manifests for Adaptive Bitrate (ABR) playback.",
              "Offload `90%+` of global egress to **Edge CDNs** (or ISP-embedded Open Connect Appliances) close to viewers.",
              "Balance cost and latency: publish fast lower-resolution tiers immediately and trigger heavy `4K/AV1` encodes only on popular videos."
            ],
            followUpQuestions: [
              {
                question: "How does Netflix Open Connect (OCA) work?",
                answer: "Netflix builds custom hardware storage appliances (OCAs) and installs them directly inside Internet Service Provider (ISP) datacenters worldwide, pre-loading popular movies during overnight off-peak hours."
              },
              {
                question: "How do you resume an interrupted 10GB video upload?",
                answer: "Use S3 Multipart Upload API. The client uploads 5MB parts independently with individual ETags and tracks uploaded parts in local storage; on network failure, only unuploaded 5MB parts are re-transmitted."
              }
            ],
            usedInProduction: "YouTube Video Architecture, Netflix Open Connect Appliance (OCA), Twitch Live HLS.",
            relatedTopics: ["HLS / DASH", "Adaptive Bitrate Streaming", "CDN Edge Caching", "Pre-Signed URLs"]
          }
        },
        {
          id: "sd-hld-case-5",
          question: "Design an E-Commerce Flash Sale System (Amazon Prime Day / Flipkart BBD)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A high-concurrency checkout platform that offloads browsing to CDNs, smooths launch spikes with a waiting room, and claims limited inventory atomically in Redis Lua before writing orders asynchronously.",
            mentalModel: "Think of a stadium selling 10,000 concert tickets to 1 million arriving fans: guards hold the crowd in an orderly waiting lawn outside, hand numbered vouchers to the first 10,000 through the turnstile, and let only voucher holders walk calmly into the box office to pay.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Sell 10,000 promotional units at an exact launch second, enforce a strict 1-per-user purchase limit, hold claimed stock for 10–15 minutes during payment, and reclaim unpaid stock automatically.\n• **Scale Math:** 1,000,000 concurrent buyers clicking 'Buy Now' within 2 seconds generates ~500,000 QPS—roughly 100x more write concurrency than a PostgreSQL primary (~5,000 write QPS) can survive directly.\n\n2. **Core APIs & Storage Design:**\n• **APIs:** `GET /v1/flash/{skuId}` (static CDN product page) and `POST /v1/flash/{skuId}/buy` with `Idempotency-Key` and a signed HMAC launch token (`202 RESERVED` or `410 SOLD_OUT`).\n• **Redis Cluster (In-Memory Stock Gate):** Holds `stock:{sku}` (`10000`), `buyers:{sku}` (Redis Set for 1-per-user deduplication), and `hold:{resId}` (`TTL 600–900s`).\n• **PostgreSQL + Kafka:** Stores durable `flash_orders` with `UNIQUE(sku_id, user_id)` fed smoothly from Kafka.\n\n3. **Step-by-Step Request Flow (Browse -> Claim -> Pay):**\n1. **Edge Shield:** Cloudflare CDN serves 100% of countdown page refreshes with zero origin hits. At launch, Turnstile CAPTCHA and a Virtual Waiting Room pace incoming requests.\n2. **Atomic Redis Lua Claim:** Instead of hitting SQL row locks, each buy request runs one single-threaded Redis Lua script (`SISMEMBER` checks if the user already bought, then `DECR` decrements `stock:{sku}` if `> 0`) in under 1ms.\n3. **Async Order Creation:** Only the 10,000 winning tokens enter Kafka. Database workers consume them at a calm 500 orders/sec to insert PostgreSQL records and redirect winners to payment.\n\n4. **Scaling, Unpaid Holds & Failure Handling:**\n• **Abandoned Cart Reclamation:** A delayed timer / reconciliation sweeper checks expired unpaid holds after 10–15 minutes, marks them `EXPIRED`, and runs `INCR stock:{sku}` so units return to sale.\n• **Redis Failover Safety:** Use Multi-AZ Redis Sentinel/Cluster with synchronous `WAIT` replication so winning stock decrements are never rolled back on node crash.",
            whyItExists: "If 100,000 concurrent requests hit PostgreSQL with `UPDATE inventory SET stock = stock - 1 WHERE item_id = 1`, database row locks serialize, thread pools exhaust, latency jumps to 30s, and the site crashes with negative inventory.",
            comparisonTable: {
              "title": "Inventory Decrement Under 100k RPS Spike",
              "headers": [
                "Approach",
                "Max Concurrency",
                "Oversell Risk",
                "Trade-off"
              ],
              "rows": [
                [
                  "Naive SQL `stock = stock - 1`",
                  "~1k–3k TPS before row-lock collapse",
                  "Low if `CHECK(stock >= 0)`",
                  "Cascading DB timeout outage under 100x burst"
                ],
                [
                  "Optimistic Locking (`@Version`)",
                  "Collapses under high retry failures",
                  "None",
                  "99% threads waste CPU retrying failed commits"
                ],
                [
                  "Redis Atomic Lua + Kafka Outbox",
                  "100,000+ atomic checks/sec",
                  "None",
                  "Needs Redis Cluster HA (`WAIT`) + unpaid-cart release reaper"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: FLASH SALE SYSTEM

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Users view flash sale product catalog with live countdown timer.
  2. Users click 'Buy Now' to claim a limited-stock item (e.g. 10,000 units).
  3. System strictly prevents over-selling (Inventory >= 0 at all times).
  4. Item is temporarily reserved for 10 minutes for payment; returned if abandoned.
* Non-Functional Requirements:
  1. Extreme Concurrency: 1,000,000 users clicking 'Buy Now' in the first second.
  2. Strict Consistency: Zero overselling, zero duplicate inventory assignment.
  3. Low Latency: Instant feedback (won or sold-out) in < 200ms.
* Out-of-Scope:
  - Recommendation engine, warehouse logistics routing, customer reviews.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Traffic Estimation:
  - Flash sale stock: 10,000 units.
  - Active users at countdown 00:00:00 = 1,000,000 concurrent users.
  - Peak Write QPS: 1,000,000 requests in 2 seconds = 500,000 QPS!
* Database Capacity Reality Check:
  - PostgreSQL handles ~5,000 write QPS on high-end NVMe hardware.
  - Attempting 500,000 write QPS directly against SQL causes immediate crash.
  - Decision: 100% of stock reservation MUST happen in-memory in Redis!

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* API Contracts:
  POST /api/v1/flash-sale/orders
  Headers: Authorization: Bearer <token>, Idempotency-Key: <uuid>
  Request:  { "item_id": "item_iphone16", "quantity": 1 }
  Response:
    - 200 OK: { "status": "RESERVED", "order_token": "ord_8129", "expires_in_seconds": 600 }
    - 409 Conflict: { "status": "SOLD_OUT", "message": "All items have been claimed." }

* Redis In-Memory State:
  Key 1: "flash_sale:stock:{itemId}" -> String integer (e.g. 10000)
  Key 2: "flash_sale:users_bought:{itemId}" -> Redis Set (for deduplication)

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Multi-Tier Traffic Shield Architecture:
  Tier 1: CDN Edge Caching (Cloudflare)
  - Product page HTML, images, price are 100% static assets served from CDN.
  - Origin receives ZERO traffic for page browsing or countdown timers.

  Tier 2: Virtual Waiting Room (Cloudflare Waiting Room / Envoy Queue)
  - Regulates traffic into the checkout backend to the exact capacity the system can absorb.

  Tier 3: In-Memory Redis Lua Engine:
  - Pre-warms Redis with stock: SET flash_sale:stock:iphone16 10000.
  - Executes atomic reservation Lua script.

  Tier 4: Asynchronous Queue Decoupling (Apache Kafka):
  - Winning requests (10,000 only!) enqueued into Kafka 'order-processing-topic'.
  - Database worker pool consumes from Kafka at a smooth, steady rate of 500 orders/sec.

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Atomic Redis Lua Script (Zero Race Conditions):
  -- Atomic Flash Sale Stock Claim
  local stock_key = KEYS[1]
  local user_bought_key = KEYS[2]
  local user_id = ARGV[1]

  -- 1. Prevent duplicate purchase by same user
  if redis.call('SISMEMBER', user_bought_key, user_id) == 1 then
      return -1 -- ALREADY_PURCHASED
  end

  -- 2. Atomically check and decrement stock
  local current_stock = tonumber(redis.call('GET', stock_key) or 0)
  if current_stock > 0 then
      redis.call('DECR', stock_key)
      redis.call('SADD', user_bought_key, user_id)
      return 1 -- SUCCESS (Stock Reserved!)
  else
      return 0 -- SOLD OUT
  end

* 2. Payment Expiration & Stock Rollback:
  - When an order is reserved, an expiration timer (10 mins) is registered in Redis.
  - If customer completes payment within 10 mins: Order status -> 'CONFIRMED'.
  - If customer abandons payment after 10 mins:
    Order status -> 'EXPIRED'.
    System executes: 'redis.call('INCR', stock_key)' to return the stock back to the pool!

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Anti-Bot & Fraud Defense:
  - Tokenize the 'Buy Now' URL with an HMAC signature revealed only at the exact sale second.
  - Integrate Cloudflare Turnstile CAPTCHA and rate limit by device fingerprint.
* Single Point of Failure (SPOF) Defense:
  - Redis Sentinel / Redis Cluster with multi-AZ read replicas and synchronous replication (WAIT command) ensures zero lost stock counts during node failover.`,
              explanation: "By handling 99% of requests in-memory via Redis Lua script, the database never experiences more than the exact 10,000 winning order inserts."
            },
            tradeoffs: "• **Redis Pre-Decrement:** Handles `100k+ QPS` cleanly with zero DB lock crashes\n• **Phantom Sold-Out Side Effect:** Requires reliable background reconciliation jobs to restock units abandoned mid-payment",
            importantTakeaways: [
              "Serve static product pages from **CDNs** and smooth launch-second spikes with a **Virtual Waiting Room** before requests touch checkout.",
              "Claim limited inventory atomically in **Redis via Lua scripts** (`100k+ QPS`) so hot rows never crash the relational database with lock contention.",
              "Persist confirmed orders **asynchronously via Kafka** to Postgres using **idempotency keys** to prevent duplicate charges.",
              "Run **TTL reconciliation jobs** to restock inventory abandoned mid-payment, and enforce per-user quotas/CAPTCHA against bot scripts."
            ],
            followUpQuestions: [
              {
                question: "How do you prevent bot scripts and auto-clickers from cleaning out inventory?",
                answer: "Enforce dynamic CAPTCHA (Cloudflare Turnstile), tokenize the Buy Now URL with an HMAC key revealed only at the exact sale second, and rate limit per device fingerprint."
              },
              {
                question: "What if the primary Redis node crashes mid-sale?",
                answer: "Use Redis Sentinel / Redis Cluster with synchronous replication (WAIT command) or a distributed consensus key-value store (etcd/Dragonfly) to prevent stock count rollbacks."
              }
            ],
            usedInProduction: "Alibaba Singles' Day, Flipkart Big Billion Days, Xiaomi Flash Sales, Amazon Lightning Deals.",
            relatedTopics: ["Redis Lua Scripts", "Virtual Waiting Rooms", "Optimistic Locking", "Inventory Concurrency"]
          }
        },
        {
          id: "sd-hld-case-6",
          question: "Design a Ride-Hailing Service (Uber / Lyft / Grab)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A real-time geospatial dispatch platform that ingests driver GPS pings every 4 seconds into an in-memory Uber H3 hexagon grid, matches nearby drivers in under 100ms, and prevents double-booking with atomic locks.",
            mentalModel: "Think of an air traffic radar divided into honeycomb cells: every 4 seconds each car broadcasts its position into its honeycomb cell. When a rider requests a pickup in Cell X, the dispatcher scans only Cell X and its 6 immediate neighboring cells to find the closest driver.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Ingest live driver GPS coordinates every 4 seconds, find available drivers within ~3–5 km, send sequential 15-second trip offers, track trips live, and compute dynamic surge pricing.\n• **Scale Math:** 1,000,000 active drivers pinging every 4 seconds generates **250,000 location writes/sec**, alongside ~20 avg / 100 peak ride-match requests/sec (`< 100ms` lookup).\n\n2. **Core APIs & Database Selection:**\n• **APIs:** Persistent WebSocket beacon (`{ driverId, lat, lng, bearing, status }`) for telemetry; `POST /v1/trips` (guarded by `Idempotency-Key`) for ride requests.\n• **Redis In-Memory H3 Grid:** Running 250k writes/sec or SQL `ST_Distance()` table scans on PostgreSQL would exhaust disk IOPS. Store ephemeral positions strictly in Redis RAM indexed by **Uber H3 hexagons** (`h3:cell:{hexId} -> Set<driverId>` with a 15-second TTL). Unlike rectangular Geohashes that distort near the poles, hexagons give 6 equidistant neighbors for accurate radial search.\n• **PostgreSQL + Cassandra:** PostgreSQL stores ACID `trips` state (`REQUESTED -> MATCHING -> ACCEPTED -> IN_TRIP -> COMPLETED` with optimistic `version` locking); Cassandra/S3 archives completed trip breadcrumbs cheaply.\n\n3. **Step-by-Step Request Flow (Ping -> Match -> Accept):**\n1. **Driver Telemetry:** Every 4 seconds, the driver app sends GPS coordinates over WebSocket. Location workers convert `(lat, lng)` to an H3 Resolution-8 cell (~460m) and refresh Redis in RAM without touching SQL.\n2. **Rider Match:** When a rider requests a pickup, the Dispatch Engine queries the pickup H3 cell plus its neighbor rings (`H3.kRing(hex, 2)` — 19 cells covering ~2.5 km) in `< 1ms` and ranks top candidates via an ETA routing engine (OSRM).\n3. **Atomic Dispatch:** It acquires a 15-second Redis lock (`SET lock:driver:{id} tripId NX EX 15`) so two riders never book the same driver simultaneously, and offers the ride to Driver #1 (stepping to #2 if declined or timed out).\n\n4. **Scaling, Surge & Failure Handling:**\n• **Dynamic Surge Pricing:** Apache Flink aggregates ride demand vs available drivers per H3 hexagon every 30 seconds and adjusts local surge multipliers.\n• **Driver Tunnel Disconnects:** If a driver loses cellular signal, the 15-second Redis TTL automatically removes them from the active grid so dispatchers never assign unreachable drivers.",
            whyItExists: "Calculating Cartesian distance between millions of riders and drivers using standard SQL `ST_Distance` on every ping causes quadratic CPU exhaustion and database lockouts.",
            comparisonTable: {
              "title": "Geospatial Indexing Options for Ride-Hailing",
              "headers": [
                "Spatial Index",
                "Grid Cell Shape",
                "Boundary Behavior",
                "Production Match UX"
              ],
              "rows": [
                [
                  "SQL `ST_Distance` Scan",
                  "Full 2D calculation",
                  "None, very slow O(N) CPU",
                  "Fails above a few thousand drivers"
                ],
                [
                  "Geohash Strings",
                  "Rectangles (Z-Order)",
                  "Distorted near poles + 8 box neighbors needed",
                  "Good for static nearby restaurants (`Redis GEO`)"
                ],
                [
                  "Uber H3",
                  "Equidistant Hexagons",
                  "Uniform 6 equidistant neighbors",
                  "Gold standard for surge grids & driver ETAs"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: UBER / LYFT

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Drivers broadcast GPS coordinates every 4 seconds.
  2. Riders request a ride with pickup and destination coordinates.
  3. System queries and matches the closest available drivers within 5km radius.
  4. Driver accepts/declines ride within 15 seconds.
  5. Live map tracking of driver approaching pickup location.
* Non-Functional Requirements:
  1. High Availability (99.999%): Service must not fail during peak commuting hours.
  2. Low Latency Matching: Driver match dispatched in < 5 seconds.
  3. Low Latency Location Ingestion: Location ping p99 latency < 200ms.
  4. Strong Consistency for Trip State: A driver must never be booked twice simultaneously.
* Out-of-Scope:
  - Driver background checks, airport queue geofencing, carpool split fares.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Scale Calculations:
  - 1 Million concurrent active drivers worldwide.
  - Driver sends GPS ping every 4 seconds:
    Ingress QPS = 1,000,000 / 4s = 250,000 Location Pings / sec!
  - 10 Million Daily Active Riders.
  - Ride Requests: 1 Million rides / day ≈ 20 requests / sec (Peak: 100 QPS).
* Storage Reality:
  - Writing 250,000 location updates/sec directly to persistent disk crashes any database.
  - Solution: Real-time driver locations are transient and held purely in-memory (Redis); only completed trip breadcrumbs are persisted to cold Cassandra storage.

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* Core APIs:
  1. WebSocket Location Telemetry:
     Driver -> Server: { "driver_id": "d_123", "lat": 37.7749, "lng": -122.4194, "bearing": 180, "status": "AVAILABLE" }
  2. POST /api/v1/rides/request
     Request:  { "rider_id": "r_999", "pickup": [37.7749, -122.4194], "dropoff": [37.7833, -122.4167] }
     Response: 201 Created -> { "trip_id": "trip_001", "status": "MATCHING" }

* Data Model (PostgreSQL - Strong ACID for Trips):
  Table: trips
  - id UUID PRIMARY KEY
  - rider_id UUID NOT NULL
  - driver_id UUID
  - status VARCHAR(20) -- REQUESTED, MATCHING, ACCEPTED, ARRIVED, IN_TRIP, COMPLETED
  - pickup_geom GEOMETRY(Point, 4326)
  - fare DECIMAL(10, 2)
  - version INT DEFAULT 1 (For Optimistic Locking!)

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Location Ingestion & Matching Pipeline:
  [1 Million Active Drivers]
         │ (Every 4s sends: {driver_id, lat, lng, bearing, status})
         ▼
  [Netty / WebSocket Gateway Cluster]
         │
         ├──> [Kafka: driver-location-updates]
         │       │
         │       ▼
         │    [Location Service Workers]
         │       │ Update in-memory spatial index (Uber H3 Resolution 8 ≈ 460m)
         │       ▼
         └──> [Redis In-Memory Geospatial Grid / H3 Ring Sets]
              Key: "h3:{cell_index}" -> Set of available driver IDs

  [Rider App: Request Ride]
         │
         ▼
  [Dispatch & Matching Engine]
         │ 1. Convert pickup GPS to H3 Cell Index: H3.geoToH3(lat, lng, 8)
         │ 2. Find neighboring rings: cells = H3.kRing(h3_index, 2) (Covers ~2.5km)
         │ 3. Query Redis for available drivers in those 19 cells (Sub-ms lookup!)
         │ 4. Filter top candidate driver by ETA routing engine (OSRM)
         │ 5. Lock candidate driver with Redis Distributed Lock
         ▼
  [Push Notification to Driver App] ("Incoming Ride: 15s to accept")

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Geospatial Indexing (Why Uber H3 Hexagons?):
  - Geohash: Interleaves latitude and longitude into base32 string. Disadvantage: Rectangular cells with severe edge boundary distortion at poles.
  - Uber H3 (Hexagonal Hierarchical Spatial Index):
    * Every hexagon has exactly 6 neighbors with identical distance between centers!
    * Unlike squares where diagonal neighbors are sqrt(2) further than adjacent neighbors, hexagons model smooth radial movement and circular search radius accurately.
* 2. Trip State Machine & Concurrency:
  - If two riders request a ride in the same street simultaneously, prevent double-booking using Optimistic Locking:
    UPDATE trips SET status = 'ACCEPTED', driver_id = 'd_123', version = version + 1
    WHERE id = 'trip_001' AND status = 'MATCHING' AND version = 1;

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Dynamic Surge Pricing:
  - Apache Flink streaming job aggregates ride requests (demand) vs available drivers (supply) in each H3 hexagon every 30 seconds; applies surge multiplier when ratio exceeds threshold.
* Driver Network Disconnect:
  - If a driver loses cellular connection in a tunnel, Redis TTL (15s) automatically removes the driver from the active spatial index, preventing dispatchers from assigning unreachable drivers.`,
              explanation: "Using Uber H3 hexagons ensures uniform neighbor distances, while Redis in-memory spatial sets provide sub-millisecond driver lookups."
            },
            tradeoffs: "• **Ephemeral Location State (Redis H3):** Sustains `250k writes/sec` completely in memory without disk IOPS collapse\n• **Cold Breadcrumb Archive (Cassandra/S3):** Persists finished trip routes asynchronously for billing audits and ML ETA training",
            importantTakeaways: [
              "Keep live driver GPS pings (~4s cadence) in an **in-memory Uber H3 hexagon index / Redis GEO** to sustain `250k+ writes/sec` without disk IOPS collapse.",
              "Match riders to nearby drivers in `< 100ms` via **k-ring H3 cell lookups** ranked by real-time road ETA rather than straight-line distance.",
              "Prevent double-booking a driver during concurrent requests using **atomic distributed locks (`SET NX`) or optimistic versioning**.",
              "Archive completed trip breadcrumbs asynchronously to **Cassandra/S3** for fare audits, surge pricing heatmaps, and ML ETA models."
            ],
            followUpQuestions: [
              {
                question: "How does Dynamic Surge Pricing work?",
                answer: "Aggregates ride requests (demand) vs available drivers (supply) in each H3 hexagon every 30 seconds using Apache Flink streaming analytics; when ratio exceeds threshold, a surge multiplier is applied."
              },
              {
                question: "What happens if two riders request the same closest driver simultaneously?",
                answer: "A Redis distributed lock or database conditional update `WHERE driver_status = 'AVAILABLE'` ensures only the first request claims the driver; the second request seamlessly falls through to candidate #2."
              }
            ],
            usedInProduction: "Uber H3 Spatial Index, Lyft dispatch platform, Grab real-time matching.",
            relatedTopics: ["Uber H3 Hexagons", "Geospatial Indexing", "Redis GEOADD", "Optimistic Locking"]
          }
        },
        {
          id: "sd-hld-case-7",
          question: "Design a Social Network Feed (Twitter / X / Instagram Timeline)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A high-throughput timeline system that uses a Hybrid Fan-Out model—pushing normal users' posts into followers' Redis feeds on write while merging celebrity posts on read—to render feeds in under 50ms.",
            mentalModel: "Think of office memos: when an intern writes a memo for 5 teammates, they drop a copy on each desk (Fan-out on Write). When the CEO writes a memo for 100,000 employees, they pin one copy on the lobby bulletin board so staff read it when they walk by (Fan-out on Read).",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Publish short posts with media links, follow/unfollow accounts, view cursor-paginated Home and User timelines, and propagate post deletions.\n• **Scale Math:** 300M daily active users generating ~600M tweets/day (~6,000 avg / 25,000 peak writes/sec) and ~15B feed views/day (~150k avg / 300k+ peak reads/sec). Storing 800 post IDs per active user in Redis takes ~1.9 TB of RAM across a cluster.\n\n2. **Core APIs & Database Selection:**\n• **APIs:** `POST /v1/posts` (`{ text, mediaS3Key? }`) and `GET /v1/timeline/home?cursor=lastPostId&limit=20` (keyset cursor pagination avoids SQL `OFFSET` drift and duplicate posts).\n• **Sharded MySQL / Cassandra:** Stores `posts` keyed by 64-bit time-ordered Snowflake IDs and `follows(follower_id, followee_id)`.\n• **Redis Sorted Sets (`ZSET`):** Caches `timeline:{userId}` (score = timestamp, value = `post_id`) capped at 800 IDs for instant reverse-chronological reads.\n\n3. **Step-by-Step Request Flow (Hybrid Push + Pull):**\n1. **Publish & Hybrid Fan-Out:** A post saves to the database with a Snowflake ID and emits a `POST_CREATED` event to Kafka. If the author is a normal user (`< 25k` followers), async workers **push** the `post_id` into every active follower's Redis `ZSET`.\n2. **Skip Celebrity Storms:** If the author is a celebrity (`> 25k` followers, like 50M followers), workers do NOT write 50M Redis entries; the post stays solely in the celebrity's User Timeline.\n3. **Read & Merge:** When a user opens their Home Feed, the Feed Aggregator reads their precomputed Redis `ZSET` (`2ms`), pulls recent posts from any followed VIPs, merges and sorts the top 20 IDs in memory, and hydrates post text and media URLs.\n\n4. **Scaling, Inactive Users & Deletions:**\n• **Inactive User RAM Savings:** Skip Redis fan-out for users inactive for 14+ days; if they return, rebuild their timeline lazily from their followees.\n• **Dynamic VIP Promotion & Deletes:** Automatically switch accounts to VIP pull mode once they pass 25k followers, and publish `TweetDeleted` events to Kafka so workers purge deleted IDs from follower Redis lists.",
            whyItExists: "Naive queries like `SELECT * FROM tweets WHERE user_id IN (SELECT followee_id FROM follows WHERE user_id = 123) ORDER BY created_at DESC LIMIT 20` perform massive relational JOINs and collapse at scale.",
            comparisonTable: {
              "title": "Feed Generation: Push vs Pull vs Hybrid",
              "headers": [
                "Model",
                "Feed Read Speed",
                "Celebrity Write Spike",
                "Best Used For"
              ],
              "rows": [
                [
                  "Pure Fan-Out on Write (Push)",
                  "Sub-10ms `O(1)` Redis read",
                  "Severe queue lag (`100M` writes per celebrity post)",
                  "Small-graph networks (private circles)"
                ],
                [
                  "Pure Fan-Out on Read (Pull)",
                  "Slow scatter-gather across 1,000+ followed users",
                  "Zero (`O(1)` write)",
                  "Rarely used alone at massive read scale"
                ],
                [
                  "Hybrid (Push Normal + Pull VIP)",
                  "Fast `< 50ms` precomputed + tiny VIP merge",
                  "Eliminated cleanly",
                  "Twitter/X, Instagram, LinkedIn production feeds"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: TWITTER / X NEWS FEED

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Users publish tweets (text, media).
  2. Users follow / unfollow other users.
  3. Users view their Home Timeline (feed of tweets from followees sorted chronologically or ranked).
  4. Users view a User Timeline (tweets published by a specific user).
* Non-Functional Requirements:
  1. Read-Heavy Profile: 100:1 to 500:1 read-to-write ratio.
  2. Fast Feed Rendering: Home timeline load p99 < 100ms.
  3. Eventual Consistency: A tweet appearing in a follower's feed 2-3 seconds later is acceptable.
  4. High Availability (99.999%): Browsing feeds must never fail.
* Out-of-Scope:
  - Direct messaging, trending hashtags ranking algorithm, ads insertion engine.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Traffic Estimation:
  - 300 Million Daily Active Users (DAU).
  - Reads: 300M * 50 timeline views/day = 15 Billion views / day ≈ 150,000 Read QPS.
  - Writes: 300M * 2 tweets/day = 600 Million tweets / day ≈ 6,000 Write QPS.
  - Read:Write Ratio = 150,000 : 6,000 = 25:1.
* Storage Estimation:
  - 600M tweets * 300 bytes metadata = 180 GB / day ≈ 65 TB / year (fits on Cassandra).
* Memory Cache Sizing (Home Timelines in Redis):
  - Precompute timelines for 300M users. Store top 800 tweet IDs per active user (800 * 8 bytes ≈ 6.4 KB).
  - 300M * 6.4 KB ≈ 1.9 Terabytes of RAM (distributed across a 32-node Redis cluster).

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* REST API Endpoints:
  1. POST /api/v1/tweets
     Request:  { "content": "Designing distributed systems!", "media_ids": [] }
     Response: 201 Created -> { "tweet_id": "tw_8912", "created_at": 1730000000 }
  2. GET /api/v1/timeline/home?limit=20&cursor=tw_8912
     Response: 200 OK -> { "tweets": [ ... ], "next_cursor": "tw_8890", "has_more": true }

* Redis Data Structure for Timelines:
  Key: "timeline:{userId}"
  Data Structure: Redis Sorted Set (ZSET)
  Score: Tweet Timestamp (epoch milliseconds)
  Value: Tweet ID (64-bit int)
  Command: 'ZREVRANGEBYSCORE timeline:usr_123 +inf -inf LIMIT 0 20'

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* The Hybrid Fan-Out Architecture:
  [Client Posts Tweet]
         │
         ▼
  [Tweet Ingestion Service]
         │ Writes tweet to PostgreSQL / Cassandra
         ▼
  [Kafka Topic: tweet-events]
         │
         ▼
  [Fan-Out Workers]
         │ Checks author's follower count:
         │
         ├── Followers < 25,000 (Regular User):
         │   PUSH (Fan-Out on Write)
         │   -> Worker pushes Tweet ID into each follower's Redis ZSET.
         │
         └── Followers > 25,000 (Celebrity / VIP like Elon Musk):
             PULL (Fan-Out on Read)
             -> Do NOT fan out to 100M followers! System would freeze.
             -> Stores tweet in author's User Timeline only.

  [Client Reads Home Feed]
         │
         ▼
  [Feed Aggregator Service]
         │ 1. Fetches precomputed timeline from user's Redis ZSET (Fast!).
         │ 2. Queries recent tweets of celebrity accounts the user follows.
         │ 3. Merges and sorts top 20 tweets in memory in < 25ms!

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Solving the Celebrity Problem (Hot Partitions):
  - In pure Push systems, a celebrity with 100M followers posting a tweet triggers 100,000,000 Redis write operations, creating huge queue backpressure.
  - The Hybrid solution completely eliminates write amplification for celebrities while keeping read latency sub-50ms for normal users.
* 2. Inactive User Optimization:
  - Do NOT precompute or update timelines for users who haven't logged in for 14+ days.
  - When an inactive user opens the app, trigger a Cold-Start Rebuild: fetch tweets from their followees and populate their Redis ZSET on the fly.

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Pagination Strategy:
  - Never use SQL OFFSET / LIMIT (causes quadratic B-Tree scan and skips items as new tweets arrive).
  - Use Keyset / Cursor Pagination ('WHERE tweet_id < cursor LIMIT 20').
* Handling Tweet Deletions:
  - Publish 'TweetDeleted' event to Kafka. Client hides it optimistically; asynchronous workers remove the ID from Redis ZSETs; database sets 'is_deleted = true'.`,
              explanation: "The Hybrid Fan-out model protects write infrastructure from celebrity storms while maintaining sub-50ms read latency for 99% of users."
            },
            tradeoffs: "• **Hybrid Fan-Out:** Prevents 50M-follower thundering-herd write storms while keeping regular reads under `50ms`\n• **Aggregator Complexity:** Read service must merge precomputed Redis lists with live VIP pulls and resolve ranking weights dynamically",
            importantTakeaways: [
              "Adopt **Hybrid Fan-Out**: push regular users' posts into followers' **Redis Sorted Set** timelines on write (`< 50ms` reads), while pulling celebrity posts on read.",
              "Merge precomputed Redis timelines with live VIP posts and **ML ranking signals** in a stateless Read Aggregator service.",
              "Handle post deletions and blocks cleanly via **async fan-out tombstones** paired with read-time visibility filtering.",
              "Shard the social graph and timeline caches by `userId` to isolate hot partitions."
            ],
            followUpQuestions: [
              {
                question: "How do you implement algorithmic ranked feeds (like For You page) instead of reverse-chronological?",
                answer: "Candidate Generation filters recent tweets from followees and topics via embedding retrieval, followed by a Heavy Ranker (Machine Learning model scoring engagement probability: P(like), P(retweet), P(reply)) before final rendering."
              },
              {
                question: "How do you handle tweet deletions?",
                answer: "Publish a `TweetDeleted` event to Kafka. Clients remove it from UI, Redis workers asynchronously delete the ID from follower ZSETs, and the relational database marks it `is_deleted = true`."
              }
            ],
            usedInProduction: "Twitter Timeline (Early Fanout + Search Mixer), Instagram Feed Service, LinkedIn Feed.",
            relatedTopics: ["Fan-out on Write vs Read", "Redis Sorted Sets", "Social Graph Sharding", "Hybrid Timeline Architecture"]
          }
        },
        {
          id: "sd-hld-case-8",
          question: "Design a Distributed In-Memory Cache (Redis Cluster / Memcached)",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A partitioned in-memory cache cluster delivering sub-millisecond reads and writes at 1M+ QPS using 16,384 deterministic hash slots, Gossip-based replica failover, and approximated LRU eviction.",
            mentalModel: "Think of a circular luggage carousel with 16,384 numbered bins split across 6 handlers (servers). A bag's barcode always maps to the same bin number—and if Handler #3 steps away, only their assigned bins transfer smoothly to their backup handler.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** `GET`, `SET`, and `DEL` with per-key TTL expiration, LRU/LFU eviction when RAM fills, horizontal scaling without cache stampedes, and automatic primary-to-replica failover.\n• **Scale Math:** 500 GB hot working set at 1,000,000+ QPS with `< 1ms` p99 latency fits across 8 Primary nodes + 8 Standby Replicas (64 GB RAM instances each).\n\n2. **Core APIs & Cluster Partitioning:**\n• **Smart Client Protocol (RESP):** `GET key`, `SET key val EX sec`, `DEL key`. Clients compute `CRC16(key) % 16384` locally to map any key to one of 16,384 fixed **Hash Slots** and connect directly to the owning Primary in a single hop (returning `MOVED slot ip` during live resharding).\n• **Why Not `hash(key) % N`?** Simple modulo hashing reshuffles ~90%+ of keys whenever one node is added or removed, triggering massive origin DB cache stampedes. Fixed hash slots or Consistent Hashing move only the migrated slot range (`~1/N` keys).\n\n3. **Step-by-Step Request Flow (Read/Write, Eviction & Failover):**\n1. **Single-Hop Operation:** The client hashes `user:42`, sees Slot `9120` lives on Primary 2, and sends `SET` directly there. Primary 2 executes the command on its single-threaded `epoll` event loop in microseconds (zero lock contention) and replicates asynchronously to Replica 2.\n2. **Memory Eviction:** Maintaining a true doubly-linked LRU list across all keys wastes 16–24 bytes per key in pointers. Instead, **Approximated LRU** samples 5 random keys when `maxmemory` is reached and evicts the oldest one—matching 99% of true LRU accuracy with zero pointer RAM.\n3. **Gossip Failover:** Nodes ping every 100ms. If Primary 2 misses heartbeats for 5s, peers mark it `PFAIL -> FAIL`, and Replica 2 wins a majority vote to take over Slots `5461–10922` in `< 6s`.\n\n4. **Scaling, Hot Keys & Persistence:**\n• **Hot Celebrity Keys:** Replicate viral keys into app-local L1 Caffeine caches (`10s` TTL) or enable replica reads, and ban blocking `KEYS *` scans in favor of cursor `SCAN`.\n• **Persistence & Stampedes:** Combine compact RDB snapshots with AOF (`fsync` every 1s) for fast restarts, and guard cache misses with mutex locks or probabilistic early expiration (XFetch).",
            whyItExists: "Single-node caches hit memory capacity and CPU networking limits. Distributed caching provides horizontal scale and shields origin databases from being crushed by read traffic.",
            comparisonTable: {
              "title": "Cluster Partitioning: Modulo vs Consistent Ring vs Hash Slots",
              "headers": [
                "Partitioning Model",
                "Keys Moved on Resize",
                "Coordinator Dependency",
                "Industry Example"
              ],
              "rows": [
                [
                  "Simple `hash(key) % N`",
                  "~90–100% cache stampede miss storm",
                  "None",
                  "Broken in multi-node dynamic clusters"
                ],
                [
                  "Consistent Hashing + Vnodes",
                  "`~K/N` keys only",
                  "Gossip / client ring",
                  "DynamoDB, Cassandra, Memcached"
                ],
                [
                  "Fixed `16,384` Hash Slots",
                  "Explicit clean slot migration ranges",
                  "Embedded Gossip cluster bus",
                  "Redis Cluster standard"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: DISTRIBUTED CACHE CLUSTER

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Put(key, value, ttl) & Get(key) with sub-millisecond latency.
  2. Support multiple cache eviction strategies (LRU, LFU, volatile-ttl).
  3. Support data persistence snapshots (RDB / AOF).
* Non-Functional Requirements:
  1. Ultra-High Throughput: 1,000,000+ QPS.
  2. High Availability: Automated master-replica failover in < 5 seconds.
  3. Elastic Scalability: Add or remove nodes with minimal data redistribution.
* Out-of-Scope:
  - Multi-datacenter active-active cross-WAN replication, ACID transactions.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Scale Numbers:
  - Target Throughput: 1,000,000 QPS.
  - Total Memory Capacity: 500 Gigabytes of RAM.
  - Node Sizing: Standard AWS r6g.2xlarge instances (64 GB RAM each).
  - Number of Master Nodes = 500 GB / 64 GB ≈ 8 Master Nodes (+ 8 Replicas for HA = 16 instances total).

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* Protocol & Commands:
  - Binary or RESP (REdis Serialization Protocol):
    GET key
    SET key value EX seconds
    DEL key
    EXPIRE key seconds

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Partitioning Strategy: Redis Hash Slots:
  - Redis Cluster divides the entire keyspace into 16,384 fixed hash slots:
    Hash Slot = CRC16(key) % 16384
  - Master Node 1: Owns Slots 0 - 5460
  - Master Node 2: Owns Slots 5461 - 10922
  - Master Node 3: Owns Slots 10923 - 16383
* Cluster Topology:
  Master 1 (Slots 0-5460)     <---> Replica 1 (Warm standby)
  Master 2 (Slots 5461-10922) <---> Replica 2
  Master 3 (Slots 10923-16383)<---> Replica 3

* Client Smart Routing:
  - Client library (Jedis / Lettuce) maintains a local slot cache.
  - Hashes key -> determines target master node -> connects directly to that node in O(1) time without central proxy overhead!

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Node Failure Detection via Gossip Protocol:
  - Nodes continuously ping each other every 100ms over internal cluster bus.
  - If Master 2 fails to respond for 'node_timeout' (5s), surviving masters flag it as PFAIL (Possible Failure).
  - When majority of masters agree, state transitions to FAIL.
  - Replica 2 initiates election, votes itself new Master, and takes over slots 5461-10922 in < 6 seconds!
* 2. Approximated LRU Eviction:
  - True LRU requires maintaining pointers for every single key in a linked list, wasting 16-24 bytes per key.
  - Redis uses Approximated LRU: samples 5 random keys and evicts the oldest among that random sample. Achieves 99% accuracy of true LRU with zero memory overhead!

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Persistence Options:
  - RDB (Snapshot): Fast restart, compact file, but risks losing last 5 minutes of data on sudden power failure.
  - AOF (Append-Only File): Fsync every second, near-zero data loss, larger disk footprint.
  - Recommended: Hybrid RDB + AOF preamble.
* Cache Invalidation:
  - Avoid Cache Stampede by applying Mutex Locking or Probabilistic Early Expiration (XFetch algorithm).`,
              explanation: "Fixed 16,384 hash slots make cluster resharding deterministic and eliminate the need for complex distributed coordinators like ZooKeeper."
            },
            tradeoffs: "• **Single-Threaded Command Core:** Completely eliminates mutex lock contention and context-switch overhead\n• **Multi-Threaded Socket I/O (Redis 6+):** Offloads TLS decryption and socket read/write parsing to I/O threads while keeping command execution serialized",
            importantTakeaways: [
              "Partition keys across **16,384 deterministic CRC16 hash slots** (or Consistent Hashing) so clients route directly and resharding moves minimal data.",
              "Keep command execution **single-threaded** to avoid mutex contention, while offloading TLS and socket parsing to **I/O threads (Redis 6+)**.",
              "Use **approximated LRU/LFU** (random key sampling) to evict cold keys without the memory overhead of a global doubly linked list.",
              "Rely on **Gossip heartbeats** for automatic replica failover, and configure `min-replicas-to-write` to limit split-brain data loss."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between Redis and Memcached?",
                answer: "Memcached is multi-threaded and purely key-value strings; Redis is single-threaded for commands, supports rich data structures (Hashes, Sets, ZSETs, Streams), persistence (RDB/AOF), and native replication/clustering."
              },
              {
                question: "How does Redis approximate LRU without wasting memory on pointers?",
                answer: "Redis does not maintain a true linked list of all keys. Instead, it uses an Approximated LRU algorithm: it samples 5 random keys and evicts the oldest among that random sample, achieving 99% of true LRU efficiency with zero memory overhead."
              }
            ],
            usedInProduction: "Redis Cluster, AWS ElastiCache, Memcached, Aerospike.",
            relatedTopics: ["Consistent Hashing", "Redis Hash Slots", "LRU Cache Eviction", "Gossip Protocol Failover"]
          }
        },
        {
          id: "sd-hld-case-9",
          question: "Design a Distributed Web Crawler (Googlebot / Bingbot)",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A distributed, polite web crawler that schedules billions of URLs through per-domain rate-limited queues, eliminates duplicate downloads with Bloom Filters and SimHash, and archives HTML into object storage.",
            mentalModel: "Think of an army of librarians charting a vast library: each librarian reads a book, writes down footnotes (outbound URLs), checks a master log to skip books already scanned, and waits politely before pulling another book from the same small study room.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Crawl billions of pages from seed URLs, parse HTML and extract links, obey `robots.txt` and per-host politeness delays, and deduplicate mirror pages.\n• **Scale Math:** 1B pages/month averages ~400 pages/sec (1,000+ peak). At ~500 KB per page, raw ingestion hits ~200 MB/sec and ~500 TB/month (~100 TB/month compressed in S3).\n\n2. **Core Components & Storage Design:**\n• **Two-Stage URL Frontier:** Separates **Front Queues** (prioritizing high-authority pages like news sites) from **Back Queues** (one FIFO queue per hostname like `cnn.com`, enforcing at least a 1–2 second delay between consecutive hits to the same server).\n• **Visited URL Dedup (Bloom Filter + RocksDB):** A RAM `HashSet` for 10B URLs would need ~500 GB of memory. A Bloom Filter with 0.1% false positives shrinks that footprint to ~18 GB of RAM, backed by RocksDB on SSD.\n• **S3 + Redis:** S3 stores compressed WARC HTML batches; Redis caches per-domain `robots.txt` rules (`24h` TTL).\n\n3. **Step-by-Step Request Flow (Schedule -> Fetch -> Deduplicate):**\n1. A Fetcher worker leases a ready URL from a Back Queue whose host cooldown timer has expired.\n2. It resolves the IP via a dedicated **local caching DNS resolver** (so slow OS DNS lookups never block threads), verifies `robots.txt`, and downloads the HTML.\n3. The Content Parser computes a **64-bit SimHash** (a locality-sensitive fingerprint where near-identical pages have Hamming distance `<= 3`). If unique, it archives the HTML to S3, extracts links, normalizes URLs, checks the Bloom Filter, and feeds unvisited URLs back into the Frontier.\n\n4. **Scaling, Spider Traps & Failure Handling:**\n• **Spider Traps & Infinite Calendars:** Defend against infinite loops (`/2026/01/02/...` or `/a/b/a/b`) by capping URL length (`255–2048` chars), limiting directory depth, and setting per-domain page budgets.\n• **Politeness & Broken Hosts:** Track host error rates and exponential timeouts so unresponsive sites do not stall worker pools.",
            whyItExists: "Search engines and AI foundational models need an up-to-date, comprehensive repository of global web content to answer search queries and train language models.",
            comparisonTable: {
              "title": "Web Crawler Deduplication & Politeness Safeguards",
              "headers": [
                "Challenge",
                "Naive Problem",
                "Production Fix"
              ],
              "rows": [
                [
                  "Crawling Same Host Too Fast",
                  "IP bans & accidental DDoS on small blogs",
                  "Split Back-Queue per hostname with `1-2s` next-crawl timer"
                ],
                [
                  "Billions of Seen URLs in RAM",
                  "HashSet OOM crash at 500M+ URLs",
                  "Sharded RocksDB + in-memory Bloom Filter"
                ],
                [
                  "Same Article Under 10 Query URLs",
                  "Wastes crawl bandwidth & search index",
                  "64-bit Content **SimHash** near-duplicate fingerprint"
                ],
                [
                  "Infinite Calendar / Dynamic Loops",
                  "Spider trap crawls `/2026/01/02/...` forever",
                  "URL max length cap, repeating path check & per-domain page budget"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: DISTRIBUTED WEB CRAWLER

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Crawl web pages starting from seed URLs.
  2. Parse HTML, extract hyperlinks, and feed unvisited URLs into the crawl queue.
  3. Store raw HTML page content for search indexers.
  4. Adhere strictly to robots.txt rules and polite rate limits per website.
* Non-Functional Requirements:
  1. Scalability: Crawl 1 Billion pages / month.
  2. Politeness: Never overwhelm any web server with concurrent requests.
  3. Extensibility: Support HTML, PDFs, and images.
  4. Robustness: Gracefully handle spider traps, broken links, and HTTP tarpits.
* Out-of-Scope:
  - PageRank scoring algorithm, search query execution, JavaScript rendering (Puppeteer).

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Scale Numbers:
  - 1 Billion pages / month ≈ 400 pages / sec.
  - Average page size = 500 KB (HTML + metadata).
  - Storage / month = 1 Billion * 500 KB = 500 Terabytes / month (6 Petabytes / year).
  - Network Ingress Bandwidth = 400 pages/s * 500 KB = 200 MB/s (1.6 Gbps).

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* Internal Data Structures:
  - Raw Page Storage: Amazon S3 / Ceph Object Store (Bucket key: hash(url)).
  - Visited URLs Filter: In-Memory Bloom Filter backed by RocksDB.
  - Host Delay Table: Redis Hash (Key: hostname -> Value: last_crawl_timestamp).

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Architecture & URL Frontier Flow:
  [Seed URLs]
      │
      ▼
  [URL Frontier] (Politeness + Prioritization Queues)
      │
      ▼
  [Fetcher Workers (Worker Pool)]
      ├──> [DNS Resolver Cache] (Fast local IP lookups)
      ├──> [Robots.txt Cache] (Checks allow/disallow paths)
      └──> [HTTP Downloader]
              │
              ▼
  [Content Parser & Link Extractor]
      │
      ├── (Raw HTML) ──> [Object Storage (S3 / HDFS)]
      │
      └── (Extracted Links)
              │
              ▼
  [URL Deduplication (Bloom Filter)]
      ├── If Visited: Discard
      └── If New: Feed back into URL Frontier!

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Two-Stage URL Frontier (Politeness + Priority):
  - Stage 1: Priority Queues (Importance):
    URLs prioritized by PageRank / Domain Authority into K Priority Queues. High-value pages sampled more frequently.
  - Stage 2: Politeness Manager (Host Affinity):
    Maps each hostname to a dedicated FIFO queue (e.g., all 'cnn.com' URLs go to Queue 1).
    Queue Selector checks: '(current_time - last_download_time_for_host) >= 1000ms'.
    Ensures at least 1 second gap between requests to the same server!
* 2. URL Deduplication via Bloom Filter:
  - Storing 10 Billion URLs in a hash set consumes ~500 GB of RAM.
  - A Bloom filter storing 10 Billion items with 0.1% false-positive rate requires only ~18 GB of RAM!
  - If Bloom filter returns 'NO', URL is 100% unvisited -> Enqueue.

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Spider Traps & Tarpits:
  - Websites with infinite dynamic calendars or circular redirects ('/a/b/a/b/a...') crash crawlers.
  - Defense: Cap maximum URL length to 255 chars, limit directory depth to 6, and restrict max pages per domain.
* Near-Duplicate Content Detection:
  - Many URLs host identical content. Compute 64-bit SimHash (Locality-Sensitive Hashing); if Hamming distance <= 3, skip storage.`,
              explanation: "The two-stage queue architecture elegantly decouples web importance scoring from per-domain politeness throttling."
            },
            tradeoffs: "• **Aggressive Scheduling:** Indexes breaking news faster at the cost of IP blacklists and accidental host DDoS\n• **Strict Politeness Back Queues:** Keeps crawlers welcome across hosts while requiring millions of per-domain timer queues in frontier memory",
            importantTakeaways: [
              "Split the **URL Frontier** into Priority queues (freshness/importance) and per-host **Politeness back-queues** so one crawler never overwhelms a single domain.",
              "Deduplicate billions of seen URLs in RAM with **Bloom Filters** and catch near-duplicate page content using **SimHash**.",
              "Respect cached **`robots.txt`** rules and escape **Spider Traps** (infinite dynamic URLs) via max path depth, cycle checks, and per-host crawl budgets.",
              "Decouple fetching from HTML parsing and archive raw pages into compressed **object storage / Bigtable**."
            ],
            followUpQuestions: [
              {
                question: "How do you detect and escape Spider Traps (infinite dynamic URL generation)?",
                answer: "Enforce maximum URL length, limit directory depth (/a/b/c/d/e...), detect repetitive query parameters, and cap the maximum number of pages crawled per domain."
              },
              {
                question: "How do you avoid downloading duplicate identical pages hosted on different URLs?",
                answer: "Compute a 64-bit SimHash (Locality-Sensitive Hashing) or MinHash of the document content; if the Hamming distance between two document hashes is <= 3, they are near-duplicates and can be skipped."
              }
            ],
            usedInProduction: "Googlebot, Apache Nutch, Common Crawl, Scrapy Cluster.",
            relatedTopics: ["URL Frontier", "Bloom Filters", "SimHash Near-Duplicate Detection", "Robots.txt"]
          }
        },
        {
          id: "sd-hld-case-10",
          question: "Design a Distributed Notification Service (Apple APNS / Google FCM / Twilio / SendGrid)",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-29",
          answer: {
            quickAnswer: "A multi-channel notification platform delivering Push, SMS, and Email alerts via priority-isolated Kafka queues, user opt-out and quiet-hour filters, Redis deduplication, and vendor circuit breakers.",
            mentalModel: "Think of an international postal sorting hub: urgent air mail (2FA OTP SMS) goes straight into express lanes while bulk parcels (marketing emails) take standard vans. Sorters check each recipient's delivery preferences and hand packages to backup carriers if one carrier is down.",
            whatItIs: "1. **Problem, Requirements & Scale:**\n• **Core Features:** Multi-channel delivery (APNS/FCM Push, Twilio SMS, SendGrid Email), strict priority lanes (`P0` login OTPs vs `P2` promotional blasts), user opt-out and timezone quiet hours, and idempotent retries with Dead Letter Queues (DLQ).\n• **Scale Math:** ~130M daily notifications (~1,500 avg and ~50,000 peak campaign bursts/sec), with a `< 2–5s` end-to-end SLA for critical OTP messages.\n\n2. **Core APIs & Storage Design:**\n• **API:** `POST /v1/notifications` with `Idempotency-Key`, `{ recipientId, channel, priority, templateId, params }`, returning `202 Accepted`.\n• **Priority-Isolated Kafka Topics:** Separate `otp-sms-high-priority`, `transactional-push`, and `marketing-email-bulk`. Sharing one queue would let a 10M-email promo campaign delay login OTPs by 45 minutes.\n• **PostgreSQL & Redis:** PostgreSQL holds `user_notification_settings` (channel opt-ins, timezone) and device tokens; Redis holds `notif:dedup:{uuid}` (`PROCESSING -> SENT`, 5m–7d TTL) to stop duplicate spam.\n\n3. **Step-by-Step Request Flow (Ingest -> Filter -> Dispatch):**\n1. **Ingest & Deduplicate:** The Notification Gateway validates the schema and checks Redis `SETNX notif:dedup:{hash}` so accidental duplicate API calls drop immediately.\n2. **Priority Enqueue & Worker Checks:** The event routes to its priority Kafka topic. Workers verify user opt-in flags, per-user rate limits (e.g., max 5 promos/hour), and timezone quiet hours (delaying non-critical `P2` alerts between 10 PM and 8 AM until morning).\n3. **Template Render & Dispatch:** Workers format the localized template, verify `state != 'SENT'` in Redis, call APNS/FCM/Twilio/SendGrid, stamp `SENT`, and log analytics to ClickHouse.\n\n4. **Scaling, Retries & Vendor Outages:**\n• **Exponential Backoff & DLQ:** On 5xx vendor errors, retry with exponential backoff plus jitter (`1s, 5s, 30s, 5m`); after 4 failures, route to a Dead Letter Queue so broken messages never block healthy traffic.\n• **Multi-Vendor Circuit Breakers:** Wrap Twilio/SendGrid in circuit breakers with automatic failover (e.g., Twilio -> AWS SNS) so a vendor outage never breaks login OTPs.",
            whyItExists: "Third-party APIs (Twilio, SendGrid, APNS) have strict rate limits, regional latency, and periodic outages. Individual microservices calling them synchronously experience cascading timeouts.",
            comparisonTable: {
              "title": "Notification Channels & Traffic Isolation",
              "headers": [
                "Channel / Priority",
                "Latency SLA",
                "Protocol / Vendor",
                "Key Safeguard"
              ],
              "rows": [
                [
                  "P0 Critical (OTP / Fraud Alert)",
                  "< 2–5 seconds",
                  "Twilio SMS / APNS / FCM",
                  "Dedicated priority Kafka topic + hot multi-vendor failover"
                ],
                [
                  "P1 Transactional (Receipt / Booking)",
                  "< 30 seconds",
                  "SendGrid SES / APNS",
                  "Idempotency UUID stops double emails on worker crashes"
                ],
                [
                  "P2 Bulk Marketing / Digest",
                  "Minutes ok",
                  "Throttled SES batch workers",
                  "Strict per-domain rate throttling + user opt-out & quiet hours"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-MINUTE SYSTEM DESIGN ROADMAP: NOTIFICATION PLATFORM

=============================================================================
Step 1: Clarify requirements (5 min)
=============================================================================
* Functional Requirements:
  1. Multi-channel support: Mobile Push (APNS/FCM), SMS (Twilio), Email (SendGrid).
  2. Priority routing: Critical (OTP, fraud alerts) vs Non-Critical (promotions).
  3. User Preferences: Users can toggle channel settings (e.g. Email: OFF, Push: ON).
  4. Deduplication: Prevent sending duplicate alerts within a 5-minute window.
* Non-Functional Requirements:
  1. High Throughput: 50,000 notifications / second.
  2. Low Latency for OTP: SMS delivered in < 5 seconds worldwide.
  3. High Reliability: Zero message loss for transactional notifications.
* Out-of-Scope:
  - In-app notification center UI, rich media marketing campaign builder.

=============================================================================
Step 2: Estimate scale (5 min)
=============================================================================
* Scale Numbers:
  - 500 Million registered users.
  - Daily Notifications: 100 Million push alerts, 20 Million emails, 10 Million SMS.
  - Total Volume = 130 Million / day ≈ 1,500 notifications / sec.
  - Peak Burst (Flash sale / breaking news) = 50,000 notifications / sec.

=============================================================================
Step 3: API + data model (5 min)
=============================================================================
* REST API Endpoint:
  POST /api/v1/notifications
  Headers: Authorization: Bearer <token>, Idempotency-Key: <uuid>
  Request:
  {
    "recipient_id": "usr_991",
    "channel": "SMS",
    "priority": "HIGH",
    "template_id": "tpl_otp_code",
    "params": { "code": "819204" }
  }
  Response: 202 Accepted -> { "notification_id": "notif_001", "status": "QUEUED" }

* Data Schema (PostgreSQL):
  Table: user_notification_settings (user_id UUID, channel VARCHAR, is_opted_in BOOLEAN)
  Table: user_devices (user_id UUID, device_token VARCHAR, platform VARCHAR, last_seen TIMESTAMP)

=============================================================================
Step 4: High-level design (10 min)
=============================================================================
* Pipeline Architecture:
  [Client Microservices (Auth, Order, Billing)]
         │ POST /api/v1/notifications
         ▼
  [Notification Ingestion Gateway]
         │ 1. Validate Schema & Idempotency Key
         │ 2. Check Deduplication Cache (Redis SETNX: "notif:dedup:{hash}" TTL 5m)
         ▼
  [Kafka Message Bus - Partitioned by Priority & Channel]
         ├── Topic: otp-sms-high-priority (Dedicated workers, SLA < 2s)
         ├── Topic: transactional-push (Medium priority)
         └── Topic: marketing-email-bulk (Low priority, batched)

  [Worker Pool]
         │ Step 1: User Preference Filter (Checks user opt-in status)
         │ Step 2: Rate Limiter (Max 5 push alerts / user / hour)
         │ Step 3: Localized Template Formatter
         │ Step 4: Dispatcher
         ├── Push   ──> Apple APNS / Google FCM (HTTP/2 persistent socket)
         ├── SMS    ──> Twilio / MessageBird (with auto-fallback to AWS SNS)
         └── Email  ──> SendGrid / Amazon SES
         │
         ├── Success ──> Log to ClickHouse Analytics
         └── Failure (5xx) ──> Enqueue to Delayed Retry Queue -> Dead Letter Queue (DLQ)

=============================================================================
Step 5: Deep dive on key components (15 min)
=============================================================================
* 1. Priority-Partitioned Queues:
  - If a company sends 10,000,000 promotional marketing emails, single-queue architectures cause critical OTP login codes to sit in the queue for 45 minutes!
  - Isolating Kafka into dedicated high-priority OTP topics guarantees login codes skip bulk marketing traffic entirely.
* 2. Retry Logic & Dead Letter Queues (DLQ):
  - On third-party network failure: retry with Exponential Backoff + Full Jitter (1s, 5s, 30s, 5m).
  - After 4 failed attempts, push message to Dead Letter Queue (DLQ) for human SRE investigation without blocking the queue.

=============================================================================
Step 6: Bottlenecks, trade-offs, wrap-up (5 min)
=============================================================================
* Third-Party Vendor Outages:
  - If Twilio suffers an outage, implement automated Circuit Breaker pattern with multi-vendor fallback to AWS SNS.
* Quiet Hours (Do Not Disturb):
  - Inspect user's timezone; if current local time is 11 PM - 7 AM and priority is non-critical, delay enqueueing until 8:00 AM local time.`,
              explanation: "Separating Kafka topics into high-priority OTP and low-priority marketing prevents bulk promotional campaigns from delaying critical two-factor authentication codes."
            },
            tradeoffs: "• **Single Vendor Simplicity:** Lower integration work upfront but leaves critical 2FA login flows completely vulnerable to vendor downtime\n• **Multi-Vendor Circuit Failover:** Adds adapter maintenance cost while guaranteeing `< 3s` P0 OTP delivery during Twilio/SendGrid outages",
            importantTakeaways: [
              "Isolate traffic into **priority Kafka queues** (P0 2FA/OTP vs P2 marketing blasts) so bulk campaigns never delay critical alerts.",
              "Enforce **user opt-outs, quiet-hour scheduling, and Redis deduplication/idempotency** before any message hits a vendor adapter.",
              "Use **multi-vendor circuit breakers** (e.g., Twilio + secondary SMS provider) and persistent HTTP/2 pools for APNS/FCM to guarantee `< 3s` P0 delivery.",
              "Retry transient failures with **exponential backoff + Dead Letter Queues (DLQ)** and ingest delivery receipts via idempotent webhooks."
            ],
            followUpQuestions: [
              {
                "question": "How do you prevent sending duplicate push notifications when a worker crashes mid-delivery?",
                "answer": "Maintain delivery state in Redis or database keyed by a unique notification UUID; before dispatching to APNS/Twilio, verify `state != 'SENT'` and record provider message ID."
              },
              {
                "question": "How do you handle Do Not Disturb quiet hours (e.g. 10 PM - 8 AM)?",
                "answer": "Inspect the recipient's timezone from their profile. If current time is within quiet hours and priority is non-critical, delay enqueueing by setting execution time to 8:00 AM local time via a delayed task queue."
              }
            ],
            usedInProduction: "Uber Push Notification Platform, Netflix Notification Service (Zuul/Hermes), Airbnb Delivery Service.",
            relatedTopics: ["APNS / FCM HTTP/2", "Priority Queues", "Dead Letter Queues", "Idempotent Webhooks"]
          }
        }
      ]
    }
  ]
};
