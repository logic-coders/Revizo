export interface HldL5Enrichment {
  apiContracts: string;
  byteMath: string[];
  deepTradeoffsAndFailures: string;
}

/**
 * L5/L6 Principal Architect enrichments (Part 1: 13 systems).
 * Adds exact HTTP/JSON API contracts with error codes + idempotency/pagination,
 * explicit byte-level storage/bandwidth math, and deep rejected-alternative &
 * failure-mode trade-offs.
 */
export const hldL5Part1: Record<string, HldL5Enrichment> = {
  "sd-lld-case-1": {
    apiContracts: `\`\`\`http
POST /v1/garages/{garageId}/tickets
Idempotency-Key: 9b2f7e8a-4d1c-4c3f-9b5a-11d8a3f90c21
Content-Type: application/json

{ "plateNo": "KA01AB1234", "vehicleType": "COMPACT", "entryGateId": "G-NORTH-1" }

→ 201 Created
{ "ticketId": "tkt_88a1", "spotId": "F2-C14", "floor": 2, "entryTime": "2026-12-22T09:12:04Z", "status": "ACTIVE" }

→ 409 Conflict   { "error": "GARAGE_FULL", "vehicleType": "COMPACT", "retryAfterSec": 60 }
→ 422 Unprocessable { "error": "ACTIVE_TICKET_EXISTS", "plateNo": "KA01AB1234", "ticketId": "tkt_77b2" }
→ 429 Too Many Requests { "error": "GATE_RATE_LIMIT" }
\`\`\`
\`\`\`http
POST /v1/tickets/{ticketId}/checkout
Idempotency-Key: 5c1d0b22-21ae-4fa1-8622-0c3f8a7129ee
{ "paymentMethod": "FASTAG", "exitGateId": "G-SOUTH-2" }

→ 200 OK
{ "paymentId": "pay_402", "amountCents": 12000, "durationMinutes": 185, "gateOpenToken": "jwt_30s_exp" }

→ 402 Payment Required { "error": "PSP_DECLINED", "fallback": ["UPI", "CARD"] }
→ 404 Not Found { "error": "TICKET_NOT_FOUND" }
→ 409 Conflict { "error": "ALREADY_PAID", "receiptId": "pay_402" }
→ 503 Service Unavailable { "error": "EDGE_OFFLINE_BUFFERING", "mode": "FAIL_OPEN_MANUAL_SYNC" }
\`\`\``,
    byteMath: [
      "**Ticket row size:** `ticket_id (16B) + garage_id (16B) + spot_id (16B) + plate_no (20B) + timestamps (16B) + status/amount (16B) + PG tuple header/index overhead (~100B) ≈ 200 bytes/row`.",
      "**Annual storage (5M parkers/day):** `200 B/ticket × 5M/day = 1.0 GB/day × 365 = 365 GB/yr` tickets + `180 B × 5M = 328 GB/yr` payments; with `3×` replication + WAL/indexes + ANPR JSON audit → **`~2.1 TB/year`**.",
      "**Peak bandwidth:** `15,000 RPS × 1.5 KB avg payload ≈ 22.5 MB/s ≈ 180 Mbps` (ANPR camera JPEG thumbnails go straight to S3 presigned URLs, not API pods).",
      "**Redis RAM per garage:** `10,000 spots × 64 B ZSET member = 640 KB/garage` → 1,000 garages fit in **`~640 MB RAM`**.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Pessimistic `SELECT ... FOR UPDATE` on top-k rows:** Under stadium exit/entry bursts across 12 gates, locking the lowest floor row serializes all concurrent cars on one lock. We instead pop nearest free spot from a **Redis `ZSET` / Lua script** or use **optimistic `version` CAS + PostgreSQL partial `UNIQUE(spot_id) WHERE status='OCCUPIED'`** so DB invariants hold even if Redis loses state. **Failure Mode — Network Drop Between Gate & Cloud:** Each garage runs a **local SQLite/edge controller** caching active tickets for offline entry/exit and reconciles via Kafka idempotent keys once WAN returns (availability beats global sync for physical barrier arms). **Failure Mode — Stuck Gate Retry Storm:** `Idempotency-Key` on checkout guarantees zero double-charges when a terminal retries a timed-out `FASTAG` capture. **What Breaks at 10× Load:** Single PostgreSQL primary hits WAL write saturation on `tickets` — mitigated by `HASH` sharding on `garage_id` (zero cross-shard transactions) and monthly `RANGE` partition archiving.",
  },

  "sd-hld-case-1": {
    apiContracts: `\`\`\`http
POST /v1/urls
Authorization: Bearer <jwt_optional>
Idempotency-Key: 3a9e11c4-7f32-44aa-9b0d-2f0018a6c40e
{ "longUrl": "https://revizo.app/courses/system-design/whatsapp", "customAlias": "wa-sd", "ttlSeconds": 2592000 }

→ 201 Created
{ "shortCode": "wa-sd", "shortUrl": "https://rvz.io/wa-sd", "expiresAt": "2027-01-21T09:00:00Z" }

→ 400 Bad Request { "error": "INVALID_URL_SCHEME", "allowed": ["http", "https"] }
→ 409 Conflict    { "error": "ALIAS_TAKEN", "customAlias": "wa-sd" }
→ 429 Too Many Requests { "error": "QUOTA_EXCEEDED", "retryAfterSec": 3600 }
\`\`\`
\`\`\`http
GET /{shortCode}
→ 302 Found  (use 302 instead of 301 so clicks ALWAYS hit analytics & expiration checks!)
Location: https://revizo.app/courses/system-design/whatsapp
Cache-Control: public, max-age=60

→ 404 Not Found { "error": "LINK_NOT_FOUND" } (fast-rejected via Bloom Filter!)
→ 410 Gone      { "error": "LINK_EXPIRED" }
\`\`\`
\`\`\`http
GET /v1/urls?cursor=eyJ0cyI6MTc2Njc5fQ&limit=20   (cursor pagination — never OFFSET!)
→ 200 OK { "items": [...], "nextCursor": "eyJ0cyI6MTc2NDIwfQ" }
\`\`\``,
    byteMath: [
      "**URL row size:** `short_code (10B) + long_url avg (320B) + user_id (16B) + timestamps/flags (24B) + NoSQL/index overhead (~130B) ≈ 500 bytes/row`.",
      "**5-year storage (40 writes/s ≈ 3.45M/day):** `500 B × 3.45M/day = 1.73 GB/day × 365 = 630 GB/yr` → `3.15 TB` logical (`~9.5 TB` with `3×` RF across AZs); Base62 7-char keyspace gives `62⁷ = 3.52 trillion` unique codes.",
      "**Redis hot-set RAM (80/20 rule):** Working set of `~2M–8M` active hot codes × `500 B` = **`~1–4 GB RAM`** easily serves >90% cache hit ratio; Bloom Filter for 6B codes at 1% FP ≈ `7.2 GB` across fleet.",
      "**Peak redirect bandwidth:** `12,000 RPS × 600 B HTTP 302 header ≈ 7.2 MB/s ≈ 58 Mbps` (CPU/TCP connection fan-out dominates, not payload bytes).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — `301 Moved Permanently`:** Browsers cache 301 forever, starving your analytics pipeline and making abusive-link revocation or expiry impossible. We choose **`302 Found` with short `Cache-Control: max-age=60`** (or CDN edge purge) for control vs latency balance. **Rejected Alternative — Auto-Increment SQL ID + Random Retry:** Single DB sequence becomes a write bottleneck and leaks link volume (competitor scraping). We allocate **ZK/etcd-leased ID ranges (blocks of 100K)** shuffled via **Feistel cipher / KMS** before Base62 encoding so codes are non-sequential and require zero DB collisions. **Failure Mode — Random 404 Bot Scan (Cache Penetration):** Millions of bogus `GET /zzzz99` bypass Redis and hammer Cassandra. A **Bloom Filter** rejects 99% of nonexistent codes in RAM; remaining 1% cache `\"NULL\"` sentinel for 60s. **Failure Mode — Viral Link Hot Key:** One celebrity tweet sends 50K RPS to a single Redis shard; solved via **local L1 in-process LRU (10s TTL)** on app pods + **Cloudflare/CDN edge caching**. **What Breaks at 10× Load:** Sync click counter updates overwhelm OLTP — decoupled via async **Kafka → ClickHouse** micro-batches.",
  },

  "sd-hld-case-4": {
    apiContracts: `\`\`\`http
POST /v1/videos/init-upload
Authorization: Bearer <jwt>
Idempotency-Key: 7c31bb04-83de-4312-9ac0-d919fe7811aa
{ "title": "Kafka Internals Deep Dive", "mimeType": "video/mp4", "sizeBytes": 1420000000 }

→ 201 Created
{ "videoId": "vid_9f12a", "tusUploadUrl": "https://upload.edge.cdn/tus/u_88a1", "chunkSizeBytes": 8388608, "status": "UPLOADING" }
→ 413 Payload Too Large { "error": "MAX_FILE_SIZE_EXCEEDED", "maxBytes": 268435456000 }
→ 429 Too Many Requests   { "error": "UPLOAD_RATE_LIMIT" }
\`\`\`
\`\`\`http
GET /v1/videos/{videoId}/manifest.m3u8
→ 200 OK (Content-Type: application/vnd.apple.mpegurl, signed CloudFront cookies)
#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360   -> 360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080 -> 1080p/index.m3u8
→ 403 Forbidden { "error": "SIGNED_TOKEN_EXPIRED" }
→ 404 Not Found { "error": "VIDEO_NOT_FOUND_OR_TAKEDOWN" }
\`\`\`
\`\`\`http
POST /v1/videos/{videoId}/watch-progress
{ "positionSec": 412, "quality": "1080p", "bufferStalls": 0 }
→ 204 No Content  |  400 { "error": "INVALID_POSITION" }
\`\`\``,
    byteMath: [
      "**Metadata row size:** `video_id (16B) + owner_id (16B) + title/desc (400B) + codecs/ABR JSON (300B) + timestamps/flags (64B) ≈ 800 bytes/video` → `720K uploads/day × 800 B × 365 ≈ 210 GB/yr` metadata (tiny!).",
      "**Raw + ABR video storage:** `720K videos/day × ~120 MB avg raw = ~86 TB/day`. Transcoding to HLS ladder (`360p/720p/1080p/4K` + H.264/AV1) multiplies `~1.6×` → **`~138 TB/day ≈ 50.4 PB/year`** (S3 Intelligent-Tiering/Glacier after 90d cold tail!).",
      "**Egress bandwidth (the real bill):** `2M concurrent viewers × 3.5 Mbps avg adaptive bitrate = 7 Tbps` sustained (offloaded 95%+ to **CDN ISP Open-Connect / Edge PoPs**).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Progressive Single MP4 Download:** Unusable for seeking, wastes bandwidth when users drop off at 15s, and stalls on mobile 4G flips. **HLS/DASH 4-second ABR segments** allow mid-stream quality switches and partial CDN caching. **Rejected Alternative — Routing Uploads Through App Pods:** One 2 GB upload ties up worker threads and NICs. We use **resumable chunked uploads (`tus` / S3 Multipart)** directly to regional edge ingest with SHA-256 verification. **Failure Mode — Single Transcode Job Timeout on 4-Hour Video:** We **split raw video into GOP-aligned 10s chunks**, fan out parallel stateless FFmpeg workers via Kafka/SQS, and stitch the `.m3u8` manifest — cutting 4K transcode latency from hours to minutes with per-chunk retries. **Failure Mode — Viral Premiere Thundering Herd:** Origin S3 shields behind **tiered CDN Origin Shield** so 2M viewers fetching `seg_0001.ts` trigger exactly **1 origin read per region**. **What Breaks at 10× Load:** Global egress cost & cold-tail storage dominate — solved with **ISP peering caches + AV1 hardware decode** for top 5% videos only.",
  },

  "sd-hld-case-5": {
    apiContracts: `\`\`\`http
POST /v1/flash-sales/{saleId}/reserve
Authorization: Bearer <jwt>
Idempotency-Key: 12fa0c90-771b-4b88-8c11-fa9e7724de09
{ "skuId": "sku_iphone16_blk", "qty": 1, "captchaToken": "tok_turnstile_ok" }

→ 202 Accepted  (queued via virtual waiting room / Redis Lua soft-reserve!)
{ "reservationId": "res_912f", "positionToken": "q_aa821", "expiresInSec": 300, "status": "RESERVED" }

→ 409 Conflict  { "error": "SOLD_OUT", "skuId": "sku_iphone16_blk" }
→ 422 Unprocessable { "error": "PER_USER_LIMIT_EXCEEDED", "maxQty": 1 }
→ 429 Too Many Requests { "error": "QUEUE_GATE_THROTTLED", "retryAfterSec": 2 }
\`\`\`
\`\`\`http
POST /v1/orders/{reservationId}/pay
Idempotency-Key: 88ac19d0-1b21-4090-9f55-12008a7cd119
{ "paymentMethodId": "pm_upi_441" }

→ 200 OK { "orderId": "ord_5512", "status": "CONFIRMED", "amountCents": 7990000 }
→ 410 Gone { "error": "RESERVATION_EXPIRED", "stockReturned": true }
→ 503 Service Unavailable { "error": "PAYMENT_PSP_DEGRADED", "retryAfterSec": 5 }
\`\`\``,
    byteMath: [
      "**Order + reservation row size:** `order_id (16B) + user_id (16B) + sku_id (16B) + price/status/timestamps (80B) + payment ref (64B) + PG overhead (~108B) ≈ 300 bytes/row`.",
      "**Annual storage (steady ~5M rows/day across reserves, orders & audits):** `300 B × 5M/day × 365 = 547 GB/yr`; with `3×` replicas, payment ledger, expired holds & indexes → **`~4–5 TB/year`**.",
      "**Hot SKU RAM:** `10,000 units` counter + `10M` user dedup Bloom/Set (`10M × 12 B ≈ 120 MB` for exact 1-per-user Set) fits on **1 single Redis node** (split into 32 sub-buckets for multi-core throughput).",
      "**Spike ingress bandwidth:** `250,000 RPS × 1.2 KB = 300 MB/s ≈ 2.4 Gbps` — 99% absorbed at **CDN / Waiting Room Edge** before touching core DB!",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Direct DB `UPDATE inventory SET qty = qty - 1 WHERE qty > 0`:** 250,000 RPS hitting 1 single PostgreSQL row creates instant lock-queue pileup, exhausting DB connections in < 2 seconds and taking down the rest of the storefront! We put **CDN + Bot Gate + Redis Lua Atomic Counter** (split across **32 sub-counters** for hot SKUs) strictly in front so **only 10,000 winning requests** ever reach Kafka → Order DB. **Rejected Alternative — Deducting Stock Only After Payment Capture:** Causes massive overselling when 50K users pay simultaneously for 10K units. We use a **2-phase soft reserve (5-min Redis/DB lease) → payment → hard commit**, with an automatic sweeper returning expired holds. **Failure Mode — Redis Primary Crash Mid-Sale:** Pre-warm `AOF always` / synchronous replica AND **reconcile against authoritative DB reservation ledger** on failover; worst case, briefly pause admission (`503`) rather than oversell 10,000 phones. **What Breaks at 10× Load:** Single-SKU Redis key CPU saturates at ~100K ops/s — solved via **multi-bucket shard keys (`sku:{id}:bucket_{0..31}`)** with random picker and fallback drain sweep.",
  },

  "sd-hld-case-6": {
    apiContracts: `\`\`\`http
PUT /v1/drivers/me/location  (WebSocket binary frame preferred; HTTP fallback)
{ "driverId": "drv_881", "lat": 12.9716, "lng": 77.5946, "bearing": 182, "h3Cell": "8961892582fffff", "tsMs": 1766392201120 }
→ 204 No Content  |  429 { "error": "PING_TOO_FREQUENT", "minIntervalMs": 3000 }
\`\`\`
\`\`\`http
POST /v1/rides/request
Idempotency-Key: a712bc40-901a-4de8-a76f-9b810c39022a
{ "pickup": {"lat": 12.9716, "lng": 77.5946}, "dropoff": {"lat": 12.9352, "lng": 77.6245}, "tier": "GO", "quotedFareCents": 24500 }

→ 202 Accepted
{ "rideId": "rid_449a", "status": "MATCHING", "quoteExpiresAt": "2026-12-22T09:15:00Z" }

→ 409 Conflict  { "error": "QUOTE_EXPIRED_SURGE_CHANGED", "newFareCents": 29000 }
→ 422 Unprocessable { "error": "NO_DRIVERS_IN_RADIUS" }
→ 503 Service Unavailable { "error": "DISPATCH_REGION_DEGRADED" }
\`\`\`
\`\`\`http
POST /v1/rides/{rideId}/driver-offer/{offerId}/accept
→ 200 OK { "rideId": "rid_449a", "riderOtp": "4821", "etaSec": 210 }
→ 409 Conflict { "error": "OFFER_TAKEN_OR_EXPIRED" }  (atomic CAS — only 1 driver wins!)
\`\`\``,
    byteMath: [
      "**Active driver GPS footprint (in RAM):** `1M active drivers × (driver_id 16B + lat/lng 16B + H3 cell 8B + heading/status 8B + Redis overhead ~152B) ≈ 200 B/driver` → **`~200 MB–500 MB RAM total`**! (Tiny because only active shift drivers live in Redis Geo/H3.)",
      "**GPS write ingress:** `1M drivers ÷ 4s ping = 250,000 GPS pings/s avg` (`~500K/s peak`) × `~120 B JSON/Protobuf` = **`~60 MB/s (~480 Mbps)`** sustained — never write raw pings to PostgreSQL!",
      "**Trip row storage:** `15M trips/day × ~1.2 KB (route polyline + fare breakdown + audit) = 18 GB/day × 365 = 6.6 TB/yr`; with `3×` replicas + downsampled GPS trace logs → **`~20 TB/year`**.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — PostgreSQL PostGIS for Live Driver Tracking:** Updating 250,000 rows/s creates insane MVCC dead-tuple bloat and vacuum storms. We store **ephemeral driver locations purely in Redis Geo / H3 spatial grid shards in RAM** (TTL = 15s so crashed apps auto-evict) and persist **downsampled 30s route summaries** asynchronously via Kafka → S3/Cassandra. **Rejected Alternative — Static Geohash Boundary Queries:** Geohash cells distort heavily near poles and miss drivers 50m away across a meridian edge. **Uber H3 hexagonal grids** give uniform neighbor rings (always 6 equidistant neighbors via `kRing(1)`). **Failure Mode — Two Drivers Accept Same Offer Simultaneously:** Solved via atomic **conditional state transition (`UPDATE rides SET driver_id=:d, status='ASSIGNED' WHERE ride_id=:r AND status='MATCHING'`)** + Redis lock (`SET NX PX 15000`). **Failure Mode — Split-Region / AZ Outage:** Dispatch shards partition strictly **by city/geofence**, so a Bangalore outage never impacts Mumbai. **What Breaks at 10× Load:** Dispatch matcher ring fan-out in dense rainstorms (surge) saturates — add **batch matching (5s window Hungarian/min-cost bipartite matching)** instead of greedy nearest-driver.",
  },

  "sd-hld-case-7": {
    apiContracts: `\`\`\`http
POST /v1/tweets
Authorization: Bearer <jwt>
Idempotency-Key: 4f11a98c-3b09-4d82-8e7a-a1d8801cb203
{ "text": "Consistent hashing beats modulo sharding every time.", "mediaIds": ["med_77a1"], "replyToId": null }

→ 201 Created
{ "tweetId": "1870492019384012800", "createdAt": "2026-12-22T09:14:00Z", "fanoutMode": "PUSH_ASYNC" }
→ 400 Bad Request { "error": "EXCEEDS_280_CHARS" }
→ 429 Too Many Requests { "error": "TWEET_RATE_LIMIT" }
\`\`\`
\`\`\`http
GET /v1/timeline/home?cursor=1870491900000000000&limit=20
→ 200 OK
{ "tweets": [{ "tweetId": "...", "author": {...}, "text": "...", "likeCount": 1420 }], "nextCursor": "1870489100000000000", "servedFrom": "HYBRID_PUSH_PULL" }
→ 304 Not Modified  (ETag match on idle tab refresh)
→ 503 Service Unavailable { "error": "TIMELINE_DEGRADED", "fallback": "CACHE_ONLY" }
\`\`\``,
    byteMath: [
      "**Tweet text row size:** `tweet_id (8B Snowflake) + author_id (16B) + text avg (200B) + media/reply refs (64B) + metadata (62B) ≈ 350 bytes/row`.",
      "**Annual text storage:** `4,000 tweets/s × 86,400 = 345M tweets/day` × `350 B` = `121 GB/day` → `~44 TB/yr` uncompressed (`~15 TB/yr` Zstd compressed, plus replicas); media (`~10%` with 1 MB photo/video) = **`~35 TB/day` raw on S3/CDN** (or ~5 PB/yr compressed/deduped).",
      "**Home timeline RAM (Redis `LPUSH` inbox):** `200M DAU × 800 tweetIds × 8 B = 1.28 TB RAM` (just IDs! Hydrate tweet bodies from cache/DB at read time — storing full JSON would burn 50+ TB RAM).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Pure Fan-Out-on-Write (Push Only):** When a celebrity with **100M followers** tweets, writing 100M Redis `LPUSH` entries creates a **celebrity fan-out storm** delaying normal users by minutes and wasting RAM on inactive users. **Rejected Alternative — Pure Fan-Out-on-Read (Pull Only):** Merging 500 followed timelines on every `GET /timeline/home` at 150K RPS crushes DBs. **Winning Hybrid Design:** Push-on-write for regular users (`< 50K` followers) + pull-on-read merged at request time for celebrities (`≥ 50K` followers), caching only **8-byte Snowflake IDs** for **active DAU** (evict timelines inactive > 30 days). **Failure Mode — Redis Inbox Shard Crash:** Reconstruct missing user inbox cleanly via pull-on-read SQL fallback (`WHERE author_id IN (...) ORDER BY tweet_id DESC LIMIT 200`) rather than failing requests. **Failure Mode — Engagement Counter Contention (Viral Tweet):** Shard `likes` counter into `K=64` Redis sub-keys flushed asynchronously every 5s. **What Breaks at 10× Load:** Tweet hydration cache misses spike on viral threads — add **local L1 pod cache (5s TTL)** in front of Redis.",
  },

  "sd-hld-case-10": {
    apiContracts: `\`\`\`http
POST /v1/notifications/send
Authorization: Bearer <internal_mtls_service_token>
Idempotency-Key: notif_ord_9912_shipped
{ "userId": "usr_4412", "templateId": "ORDER_SHIPPED", "channels": ["PUSH","EMAIL","SMS"], "priority": "HIGH", "vars": {"orderId": "ORD-9912"}, "dedupKey": "ord_9912_v1" }

→ 202 Accepted
{ "notificationId": "ntf_802a", "acceptedChannels": ["PUSH","EMAIL"], "suppressedChannels": [{"channel": "SMS", "reason": "USER_QUIET_HOURS"}] }

→ 400 Bad Request { "error": "UNKNOWN_TEMPLATE_ID" }
→ 429 Too Many Requests { "error": "USER_FREQUENCY_CAP_HIT", "maxPerHour": 5 }
→ 503 Service Unavailable { "error": "KAFKA_INGEST_THROTTLED" }
\`\`\`
\`\`\`http
PUT /v1/users/{userId}/notification-preferences
{ "quietHours": {"start": "22:00", "end": "08:00", "tz": "Asia/Kolkata"}, "channels": {"marketing": {"push": false, "email": true}} }
→ 200 OK { "updatedAt": "2026-12-22T09:15:00Z" }
\`\`\``,
    byteMath: [
      "**Audit log row size:** `notification_id (16B) + user_id (16B) + channel/status/template (32B) + provider_msg_id (48B) + rendered snippet (88B) ≈ 200 bytes/row`.",
      "**Annual audit storage (1B/day):** `200 B × 1B/day = 200 GB/day` raw; compressed 5:1 in ClickHouse/Cassandra + 90-day hot TTL + S3 Parquet cold archive → **`~10 TB/year` hot tier**.",
      "**Dedup cache RAM (24h sliding):** `1B events/day` dedup hashes (only critical/retry keys ~200M × 32 B) = **`~6.4 GB RAM`** in Redis (or Bloom + Cassandra PK).",
      "**Peak Kafka ingress:** `100,000 events/s × 800 B JSON = 80 MB/s ≈ 640 Mbps` across isolated priority topics.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Single Shared Kafka Queue for All Notifications:** A 50M marketing blast immediately head-of-line blocks **critical 2FA OTP SMS**, blowing the 5-second SLA! We isolate **strict priority topics (`notif.otp`, `notif.transactional`, `notif.marketing`)** with dedicated worker pools and **separate rate limiters**. **Rejected Alternative — Calling APNs/FCM/Twilio Synchronously:** Third-party providers stall or return 5xx constantly. Async Kafka workers retry with **exponential backoff + jitter**, route dead tokens (`Unregistered`) to prune device tables, and fall back to **secondary SMS providers** (Twilio → SNS) when p95 latency spikes. **Failure Mode — Duplicate Deliveries on Worker Crash:** At-least-once Kafka consumption can re-send an SMS after crash before offset commit — guarded by **`dedupKey` Redis `SET NX EX 86400`** before calling external PSP. **What Breaks at 10× Load:** Provider per-second quota caps trigger 429 storms — enforce **per-provider token buckets** inside egress dispatchers and batch FCM payloads (500 tokens/call).",
  },

  "sd-hld-case-11": {
    apiContracts: `\`\`\`http
# Primary path: persistent TLS WebSocket frame (Protobuf — not verbose JSON!)
FRAME type=MSG_SEND
{ "clientMsgId": "c_881a", "chatId": "grp_42", "ciphertextB64": "<signal_e2ee_blob>", "replyTo": null }

← FRAME type=SERVER_ACK  { "clientMsgId": "c_881a", "serverMsgId": "0194f...", "status": "SENT_1_TICK" }
← FRAME type=DELIVERY_ACK { "serverMsgId": "0194f...", "recipientId": "u_99", "status": "DELIVERED_2_TICKS" }
← FRAME type=READ_ACK     { "serverMsgId": "0194f...", "recipientId": "u_99", "status": "READ_BLUE_TICKS" }
\`\`\`
\`\`\`http
POST /v1/media/presign  (E2EE client encrypts blob BEFORE upload!)
{ "sha256": "a3f1...", "sizeBytes": 2400000, "mime": "application/octet-stream" }
→ 200 OK { "uploadUrl": "https://s3.edge/...", "mediaId": "m_771c", "ttlSec": 900 }
→ 401 Unauthorized { "error": "INVALID_DEVICE_JWT" }
→ 413 Payload Too Large { "error": "MEDIA_MAX_100MB" }
→ 429 Too Many Requests { "error": "SPAM_BURST_THROTTLED" }
\`\`\``,
    byteMath: [
      "**Transient inbox row (Cassandra):** `recipient_id (16B) + device_id (2B) + timeuuid (16B) + sender_id (16B) + E2EE ciphertext avg (250B) + overhead (100B) ≈ 400 bytes/msg`.",
      "**Ephemeral queue sizing:** At `100B msgs/day`, ~5% wait offline (~5B × 400 B) = **`~2 TB active SSD/RAM`** (purged via ACK + 30-day TTL — zero permanent server chat history!).",
      "**E2EE media storage (S3):** `~160 TB/day encrypted media × 30 days ≈ ~4.8 PB/month` (`~5 PB/month`) on object storage + CDN (encrypted blobs stored outside Cassandra).",
      "**Stateful WebSocket RAM:** `1B DAU` (~`100M` peak concurrent open sockets across fleet) × `~20 KB kernel/TLS/epoll buffers` = `~2 TB fleet RAM` → ~1,000 gateway nodes × 100K conns/node (`~2 GB` socket buffer/node).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — HTTP Polling / Long-Polling:** Destroys phone battery and multiplies header overhead 100× at 1.2M msgs/s. **Persistent TLS WebSockets (custom binary Protobuf frames)** deliver <50ms latency with tiny framing. **Rejected Alternative — Storing Permanent Chat History on Server (like Slack):** Breaks end-to-end encryption privacy model and costs petabytes of Cassandra storage. WhatsApp keeps **ephemeral store-and-forward inbox only**, deleting rows immediately after `DELIVERY_ACK`. **Failure Mode — Gateway Node Crash Holding 100K Sockets:** Clients reconnect with **exponential backoff + jitter** (avoiding thundering herd on surviving gateways!), Redis session TTL expires stale routes, and offline Cassandra catches up all missed messages via `clientMsgId` idempotency dedup. **Failure Mode — Mega Group Fan-Out (1,024 Members):** Group send writes once to Kafka, fanned out asynchronously per member device; cap groups at 1,024 so worst-case amplification stays bounded. **What Breaks at 10× Load:** Cross-node Presence broadcast (`Last Seen`) becomes O(N²); switch from push-to-all-contacts to **lazy pull/subscribe only while chat screen is open**.",
  },

  "sd-hld-case-13": {
    apiContracts: `\`\`\`http
POST /v1/media/upload-init
Authorization: Bearer <jwt>
Idempotency-Key: 91cd44ab-2001-443f-8b0c-300018a91fe2
{ "kind": "REEL", "bytes": 48000000, "sha256": "9c21..." }

→ 201 Created { "uploadId": "up_120", "presignedPutUrl": "https://s3.edge/...", "expiresInSec": 600 }
→ 415 Unsupported Media Type { "error": "CODEC_NOT_ALLOWED" }
\`\`\`
\`\`\`http
POST /v1/posts
Idempotency-Key: 4c82ff10-1f42-4889-aa11-7e00419e09dd
{ "uploadId": "up_120", "caption": "Golden hour in Hampi", "hashtags": ["travel","india"] }
→ 201 Created { "postId": "pst_8821", "status": "TRANSCODING_ASYNC" }
→ 429 Too Many Requests { "error": "POST_LIMIT_EXCEEDED" }
\`\`\`
\`\`\`http
GET /v1/feed?cursor=eyJ0cyI6MTc2NjM5MDAwfQ&limit=15
→ 200 OK { "items": [{ "postId": "pst_8821", "cdnUrls": {"1080p": "https://cdn/..."}, "likeCount": 8912 }], "nextCursor": "..." }
→ 304 Not Modified | 503 { "error": "RANKER_TIMEOUT_CHRONO_FALLBACK" }
\`\`\``,
    byteMath: [
      "**Post metadata row:** `post_id (8B) + author_id (16B) + caption/hashtags (350B) + media variant URLs (400B) + counts/flags (64B) ≈ 850 bytes/row` → `100M posts/day × 850 B × 365 ≈ 31 TB/yr` metadata.",
      "**Photo & Reel media storage:** `~100M uploads/day × ~1.5 MB blended avg (photos + compressed short reels)` = **`~150 TB/day ≈ 54.8 PB/year`** on S3/CDN (WebP/AV1 saves ~35% egress vs JPEG/H.264).",
      "**Story ring TTL RAM:** 24h ephemeral stories (`500M active stories × ~64 B index entry`) = **`~32 GB RAM`** in Redis, auto-expired via native TTL (zero cleanup cron needed!).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Processing Images/Reels Synchronously on `POST /posts`:** Blocks API threads for 3–15s and collapses under viral spikes. Return `201 TRANSCODING_ASYNC` after S3 PUT; **Kafka → Worker Pool** generates `360p/720p/1080p` + blurhash placeholder. **Rejected Alternative — Pushing Celebrity Reels to 200M Followers:** Blows up Redis memory and delays timeline updates. We use **hybrid push (normal `<50K` followers) + pull (celebrities)** and cache only `post_id` pointers in feed lists. **Failure Mode — Single Hot Viral Post Counter (`likeCount`):** Direct DB `UPDATE likes = likes + 1` serializes at ~2K writes/s; **64-way sharded Redis counters** absorb 100K+ likes/s and flush batched deltas to PostgreSQL/Cassandra every 5s. **Failure Mode — Bad Transcode Worker Corrupts Output:** Workers validate frame checksum before updating `status = READY`; failed jobs retry 3× then DLQ for alerts. **What Breaks at 10× Load:** Global CDN egress bills explode — adopt **adaptive resolution by viewport/network** + AV1 codec + aggressive edge cache TTLs (immutable hashed filenames).",
  },

  "sd-hld-case-14": {
    apiContracts: `\`\`\`http
POST /v1/orders
Authorization: Bearer <jwt>
Idempotency-Key: swg_cart_77a1_attempt_1
{ "restaurantId": "rst_441", "items": [{"skuId": "biryani_1", "qty": 2}], "addressId": "adr_9", "quotedTotalCents": 64000 }

→ 201 Created
{ "orderId": "ord_9012", "state": "AWAITING_PAYMENT", "restaurantEtaMin": 34, "paymentIntentId": "pi_221" }

→ 409 Conflict  { "error": "PRICE_OR_STOCK_CHANGED", "updatedItems": [...] }
→ 422 Unprocessable { "error": "RESTAURANT_CLOSED_OR_OUT_OF_ZONE" }
→ 429 Too Many Requests { "error": "DINNER_RUSH_SHEDDING", "retryAfterSec": 5 }
\`\`\`
\`\`\`http
POST /v1/orders/{orderId}/transition  (internal state-machine guard)
{ "event": "RESTAURANT_ACCEPTED", "prepTimeMin": 18, "version": 2 }
→ 200 OK { "state": "PREPARING", "version": 3 }
→ 409 Conflict { "error": "STALE_VERSION_RETRY" }  (optimistic lock stops double-assign!)
\`\`\`
\`\`\`http
GET /v1/orders/{orderId}/live-tracking  (SSE / WebSocket push)
→ 200 OK { "state": "PICKED_UP", "riderLat": 12.93, "riderLng": 77.62, "etaSec": 480 }
\`\`\``,
    byteMath: [
      "**Order + item rows:** `order (350B) + 3 order_items avg (450B) + state audit events (400B) ≈ 1.2 KB/order` → `20M orders/day × 1.2 KB × 365 = 8.76 TB/yr` (+ replicas & indexes ≈ **`~12 TB/year`**).",
      "**Dinner-rush rider GPS ingest:** `100K active riders/s × ~100 B = 10 MB/s (80 Mbps)` → kept purely in **Redis Geo / H3 RAM** (`500K riders × 200 B ≈ 100 MB RAM` total!).",
      "**Menu catalog read offload:** `95%` of `60,000 dinner-rush RPS` served from **Redis + CDN** (menu JSON ~15 KB compressed → 3–5 GB total RAM for 300K restaurants).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Synchronous Checkout Chaining Payment + Restaurant + Rider Dispatch:** If rider dispatch takes 20s to find a driver, payment HTTP times out and users get charged without orders. We model checkout as an **event-driven Saga state machine (`CREATED → PAID → ACCEPTED → RIDER_ASSIGNED → PICKED_UP → DELIVERED`)** backed by PostgreSQL Transactional Outbox + Kafka. **Rejected Alternative — Querying Live Restaurant DB for `8 PM` Menu Browse:** Dinner rush crushes menu reads; we invalidate **Redis menu cache** only when merchants edit prices/stock. **Failure Mode — Restaurant Ignores Order or Kitchen Closes:** 90-second timer fires an automatic **Saga Compensation** triggering instant refund + SMS apology. **Failure Mode — Duplicate Payment Callback / Cancel Race:** Optimistic `version` check + `Idempotency-Key` guarantee an order cannot simultaneously move to `CANCELLED` and `PICKED_UP`. **What Breaks at 10× Load:** Dispatching riders naively 1-by-1 starves high-density zones; upgrade to **batch order-bundling optimization (30s H3 zone window)** maximizing orders/rider/hr.",
  },

  "sd-hld-case-15": {
    apiContracts: `\`\`\`http
GET /v1/search?q=noise+cancelling+headphones&minPrice=5000&sort=rating&cursor=p2
→ 200 OK { "results": [...], "facets": {"brand": {...}}, "totalApprox": 1420, "nextCursor": "p3" }
→ 503 Service Unavailable { "error": "SEARCH_DEGRADED_FALLBACK_CACHE" }
\`\`\`
\`\`\`http
POST /v1/checkout/orders
Authorization: Bearer <jwt>
Idempotency-Key: amz_chk_4409_18ab
{ "cartId": "crt_21", "addressId": "adr_5", "paymentMethodId": "pm_99", "expectedTotalCents": 1499900 }

→ 201 Created
{ "orderId": "ord_77812", "status": "PENDING_PAYMENT", "reservations": [{"skuId": "sku_4", "warehouseId": "WH-BLR-2", "expiresInSec": 900}] }

→ 409 Conflict  { "error": "OUT_OF_STOCK", "skuId": "sku_4" }
→ 422 Unprocessable { "error": "PRICE_CHANGED", "newTotalCents": 1549900 }
→ 429 Too Many Requests { "error": "CHECKOUT_RATE_LIMIT" }
\`\`\`
\`\`\`http
GET /v1/orders/{orderId}
→ 200 OK { "orderId": "ord_77812", "status": "SHIPPED", "trackingNumber": "TRK-991" }
→ 404 Not Found { "error": "ORDER_NOT_FOUND" }
\`\`\``,
    byteMath: [
      "**Order + fulfillment rows:** `order (400B) + items (600B) + shipment/tracking events (500B) + invoice/ledger (300B) ≈ 1.8 KB/order` → `25M orders/day × 1.8 KB × 365 = 16.4 TB/yr`; with `3×` replication & indexes → **`~50 TB/year`**.",
      "**Product catalog images (S3/CDN):** `100M SKUs × 6 images × 200 KB WebP ≈ 120 TB` (+ transcodes/versions ≈ **PB scale** on CDN/S3).",
      "**Shopping cart RAM/DynamoDB:** `60M DAU × 2 KB avg cart JSON = 120 GB` active working set (TTL 30 days for abandoned carts).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Distributed 2PC Across Cart, Inventory, Payment & Shipping DBs:** One slow warehouse DB stalls locks everywhere, destroying Prime Day availability. We use **Orchestrated Saga + Transactional Outbox** (soft-reserve stock → authorize payment → commit order → emit Kafka shipping event), with **compensating release** on PSP failure. **Rejected Alternative — Running Search Queries on PostgreSQL `ILIKE`:** Completely unscalable for faceted filters/typos; **OpenSearch/Elasticsearch** fed via CDC/Debezium serves 95% of browse RPS asynchronously. **Failure Mode — Recommendation / Review Service Slowdown:** Strict **circuit breakers + 50ms timeouts** degrade gracefully (hide personalized widgets; NEVER block Add-to-Cart or Checkout!). **Failure Mode — Cart Abandonment Holding Stock:** 15-min TTL leases free soft reservations automatically; hard commit happens only post-payment capture. **What Breaks at 10× Load:** Single hot SKU inventory lock and search re-index lag — split **hot SKUs across 32 sub-buckets** and serve **separate read/write OpenSearch clusters**.",
  },

  "sd-hld-case-16": {
    apiContracts: `\`\`\`http
POST /v1/payments/intents
Authorization: Bearer sk_live_***
Idempotency-Key: pay_ord_88921_attempt_1   (MANDATORY — 400 if omitted!)
{ "amountCents": 499900, "currency": "INR", "cardToken": "tok_vault_99a1", "merchantId": "mch_12", "captureMethod": "AUTOMATIC" }

→ 201 Created
{ "paymentId": "pay_104f", "status": "SUCCEEDED", "pspUsed": "HDFC_UPI_PRIMARY", "ledgerTxId": "ltx_882", "netSettledCents": 491900 }

→ 400 Bad Request   { "error": "MISSING_IDEMPOTENCY_KEY" }
→ 402 Payment Required { "error": "INSUFFICIENT_FUNDS", "declineCode": "issuer_declined" }
→ 409 Conflict      { "error": "IDEMPOTENCY_KEY_REUSED_WITH_DIFFERENT_PAYLOAD" }
→ 503 Service Unavailable { "error": "PSP_TIMEOUT_PENDING_RECON", "paymentId": "pay_104f", "status": "PROCESSING" }
\`\`\`
\`\`\`http
POST /v1/payments/{paymentId}/refunds
Idempotency-Key: ref_88921_1
{ "amountCents": 499900, "reason": "REQUESTED_BY_CUSTOMER" }
→ 202 Accepted { "refundId": "ref_77a", "status": "PENDING" }
→ 422 Unprocessable { "error": "EXCEEDS_CAPTURED_AMOUNT" }
\`\`\``,
    byteMath: [
      "**Double-entry ledger rows:** Every payment emits ≥ 2–4 immutable rows (buyer debit, merchant payable credit, fee credit, tax). `~250 B/entry × 3 entries = 750 B/payment` + payment intent/PSP webhook JSON (`~1 KB`) ≈ **`1.75 KB/payment`**.",
      "**Annual storage (~50M payment transactions/day):** `1.75 KB × 50M/day = 87.5 GB/day × 365 = 31.9 TB/yr` immutable append-only ledger (plus 7-year cold WORM compliance archive in S3 Object Lock).",
      "**Peak TPS bandwidth:** `30,000 TPS × 2 KB = 60 MB/s ≈ 480 Mbps` — latency & strong consistency (`RPO = 0`), NOT bandwidth, drive architecture!",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Single `UPDATE merchant SET balance = balance + x`:** Impossible to audit discrepancies and prone to silent drift/lost updates. **Append-only Double-Entry Ledger** guarantees `SUM(DEBIT) == SUM(CREDIT)` on every `tx_id`, making bugs mathematically detectable via nightly reconciliation. **Rejected Alternative — Storing Raw PAN/CVV Inside Core App DB:** Massive PCI-DSS Level-1 blast radius. Isolate a **Tokenization Vault** (HSM-backed envelope encryption) returning opaque `tok_vault_*` tokens to core payment services. **Failure Mode — Network Timeout After PSP Already Charged Card:** **NEVER blindly retry a charge without the same `Idempotency-Key`!** Mark status **`PROCESSING`**, then resolve deterministically via **PSP webhook OR background reconciliation polling**. **Failure Mode — Primary PSP Outage (5xx > 10%):** **Smart PSP Router** with circuit breaker automatically shifts traffic to secondary bank gateway (`HDFC → ICICI/Axis`) per BIN/success-rate metrics. **What Breaks at 10× Load:** Single merchant hot-wallet lock contention (e.g. Amazon flash sale) — shard hot merchant balance into **64 sub-ledger accounts** summed on payout.",
  },

  "sd-hld-case-17": {
    apiContracts: `\`\`\`http
GET /v1/shows/{showId}/seats?format=compact
→ 200 OK
{ "showId": "shw_901", "version": 482, "seats": [{"id": "A1", "tier": "GOLD", "priceCents": 45000, "status": "FREE"}, ...] }
Cache-Control: public, max-age=2   (micro-cached at CDN/Redis during blockbuster drops!)
\`\`\`
\`\`\`http
POST /v1/shows/{showId}/holds
Authorization: Bearer <jwt>
Idempotency-Key: bms_hold_712_aa91
{ "seatIds": ["A1", "A2"] }

→ 201 Created
{ "holdId": "hld_551", "expiresAt": "2026-12-22T09:22:00Z", "totalCents": 90000 }

→ 409 Conflict  { "error": "SEAT_ALREADY_HELD_OR_BOOKED", "conflictingSeats": ["A2"] }
→ 422 Unprocessable { "error": "MAX_10_SEATS_PER_BOOKING" }
→ 429 Too Many Requests { "error": "WAITING_ROOM_REQUIRED", "queueTokenUrl": "/queue/shw_901" }
\`\`\`
\`\`\`http
POST /v1/holds/{holdId}/confirm
Idempotency-Key: bms_conf_712_bb02
{ "paymentIntentId": "pi_991" }
→ 200 OK { "bookingId": "bkg_8821", "qrPayload": "signed_qr_jwt", "status": "CONFIRMED" }
→ 410 Gone { "error": "HOLD_EXPIRED" }
\`\`\``,
    byteMath: [
      "**Show seat row:** `show_id (16B) + seat_id (8B) + status/tier/version (20B) + PG overhead (~84B) ≈ 128 bytes/seat` → 300-seat theater = `38 KB/show`! Even `1M shows/yr × 38 KB = 38 GB/yr` hot seats (plus bookings/ledger/audit logs/indexes ≈ **`~5 TB/year`**).",
      "**Blockbuster seat-map read offload:** `150,000 browse RPS × 25 KB seat-map JSON = 3.75 GB/s (30 Gbps)` — impossible without **2s CDN/Redis micro-caching** (collapses origin reads from 150K/s to ~10/s per show!).",
      "**Locking RAM (Redis Lua soft-locks):** `1M concurrent active seats × 64 B = 64 MB RAM` total!",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — `SERIALIZABLE` DB Transaction Across All 100K Browsers Clicking `A1`:** Connection pool dies immediately. We layer **CDN 2s micro-cache (browse) → Redis atomic multi-key Lua hold (10-min TTL) → PostgreSQL `UNIQUE(show_id, seat_id) WHERE status='BOOKED'`** on final commit. **Rejected Alternative — Allocating Seats One-by-One in Arbitrary Order:** Causes AB-BA deadlocks when User 1 picks `[A1, A2]` and User 2 picks `[A2, A1]`. **Always sort `seatIds` ascending** before locking in both Redis Lua and SQL. **Failure Mode — Payment Succeeds at Minute 10:02 After Hold Expired:** Never issue duplicate tickets! Check DB status inside commit TX — if `A1` was resold, immediately emit **auto-refund Saga event** + apology notification. **Failure Mode — Blockbuster Flash Spike:** Put a **virtual waiting room** specifically on hot `show_id`s so DB write RPS never crosses safe threshold. **What Breaks at 10× Load:** Single show shard saturates — shard PostgreSQL by `theater_id` / `show_id` and offload static venue SVG maps to CDN.",
  },
};
