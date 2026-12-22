import type { HldL5Enrichment } from "./hld-l5-part1";

/**
 * L5/L6 Principal Architect enrichments (Part 2: 14 systems).
 * Completes exact API contracts, byte-level math, and deep failure/trade-off
 * analysis across all 27 distributed/persistent System Design problems.
 */
export const hldL5Part2: Record<string, HldL5Enrichment> = {
  "sd-hld-case-2": {
    apiContracts: `\`\`\`http
POST /v1/ratelimit/check  (internal Envoy ext_authz / gRPC preferred <1ms!)
{ "ruleId": "api_orders_write", "clientKey": "user_9912", "cost": 1 }

→ 200 OK
Headers: X-RateLimit-Limit: 100 | X-RateLimit-Remaining: 73 | X-RateLimit-Reset: 1766392260
{ "allowed": true, "remaining": 73, "retryAfterMs": 0 }

→ 429 Too Many Requests
Headers: Retry-After: 4
{ "allowed": false, "remaining": 0, "retryAfterMs": 3800, "reason": "TOKEN_BUCKET_EMPTY" }

→ 503 Service Unavailable (only in FAIL_CLOSED auth/OTP mode)
{ "allowed": false, "reason": "LIMITER_STORE_UNREACHABLE" }
\`\`\`
\`\`\`http
PUT /v1/admin/rules/{ruleId}
Authorization: Bearer <admin_jwt>
{ "algorithm": "TOKEN_BUCKET", "capacity": 200, "refillPerSec": 50, "failMode": "FAIL_OPEN" }
→ 200 OK { "ruleId": "api_orders_write", "version": 14, "propagatedSec": 1 }
→ 400 Bad Request { "error": "INVALID_REFILL_RATE" }
\`\`\``,
    byteMath: [
      "**Redis key footprint:** `rl:{rule}:{client}` (~50 B key) + hash fields `tokens` + `last_refill_ms` (~64 B) + Redis dict/SDS/jemalloc overhead (~186 B–386 B) ≈ **`300–500 bytes/key`**.",
      "**Active cluster RAM:** `100M active clients × 500 B = 50 GB RAM` (with TTL eviction of idle buckets in 2× refill window — 99% of registered users aren't active in the same minute!).",
      "**Cluster throughput math:** Single Redis shard handles ~100K Lua eval/s → `1M peak checks/s ÷ 100K = 10 primary shards` (+10 replicas = **20 Redis nodes**, ~15 shards with 50% headroom).",
      "**Internal network bandwidth:** `1M RPS × 250 B gRPC check = 250 MB/s ≈ 2 Gbps` aggregate across Envoy sidecars.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Fixed Window Counter:** Allows **2× traffic burst across window boundaries** (100 req at `00:59` + 100 req at `01:00`). **Token Bucket** (or Sliding Window Counter approximation) bounds bursts smoothly in O(1) memory — avoiding Sliding Window Log's huge sorted-set RAM cost. **Rejected Alternative — App-Server System Clock for Refills:** NTP clock skew between pods lets clients reset or double-spend tokens; always read **`redis.call('TIME')`** inside the atomic Lua script. **Failure Mode — Redis Shard Outage / Timeout (>5ms):** For public browsing APIs, **Fail-Open** (allow traffic + emit alert) so a limiter outage never causes a 100% site outage! For login/OTP/payment APIs, **Fail-Closed** with a tiny local in-process fallback cap to block credential stuffing. **Failure Mode — Hot Key (Single Enterprise Tenant / DDoS IP):** One key saturates 1 Redis shard; **L1 local token batching** (Envoy fetches 10–50 tokens per remote call) cuts Redis QPS 10–50×! **What Breaks at 10× Load:** Global multi-region strong consistency adds 100ms+ RTT — switch to **regional Redis counters + async 1s gossip sync**.",
  },

  "sd-hld-case-8": {
    apiContracts: `\`\`\`http
# Binary RESP3 / Memcached wire protocol (HTTP shown for contract clarity)
PUT /v1/cache/{namespace}/{key}
If-None-Match: *   (optional NX semantics)
{ "valueB64": "eyJ1aWQiOjQyfQ==", "ttlSec": 300 }
→ 200 OK { "stored": true, "slot": 12182, "node": "cache-shard-07" }
→ 412 Precondition Failed { "error": "KEY_ALREADY_EXISTS" }
→ 413 Payload Too Large { "error": "VALUE_EXCEEDS_1MB_LIMIT" }
→ 507 Insufficient Storage { "error": "OOM_NOEVICTION_POLICY" }
\`\`\`
\`\`\`http
GET /v1/cache/{namespace}/{key}
→ 200 OK { "valueB64": "eyJ1aWQiOjQyfQ==", "ttlRemainingSec": 214, "servedBy": "replica-07b" }
→ 307 Temporary Redirect  (MOVED / ASK slot redirect during live resharding!)
Headers: X-Cluster-Moved: 12182 10.4.2.19:6379
→ 404 Not Found { "error": "CACHE_MISS" }
\`\`\``,
    byteMath: [
      "**Per-entry memory overhead:** `dictEntry (24B) + key SDS (32B) + robj (16B) + value avg (256B) + expires dict (32B) + allocator/fragmentation (~20%) ≈ 430 bytes/entry`.",
      "**1 TB–10 TB RAM sizing:** At `500 B/entry`, **1 TB usable RAM holds ~2B keys**; with `2×` replica parity + 25% headroom for fork/COW snapshots during BGSAVE, provision **`~2.5 TB physical RAM`** (e.g. 40× `64 GB` shards).",
      "**Network saturation check:** `2M ops/s × 1 KB avg value = 2 GB/s ≈ 16 Gbps` across fleet (`~400 Mbps/shard` on 40 shards — well under 10 Gbps NICs).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Consistent Hashing Without Virtual Nodes:** Skewed ring gaps overload 1 node while neighbors sit idle; **200+ vnodes/node** or **Redis's 16,384 fixed hash slots** guarantee <5% skew and deterministic O(1) client routing. **Rejected Alternative — Strict Linked-List LRU Without Approximation:** Extra pointers burn 16 B/key and hurt concurrency; **sampled LRU (5–10 random keys)** matches true LRU hit rate within 1% at zero pointer cost (**TinyLFU/LFU** wins for Zipfian hot-spot workloads). **Failure Mode — Cache Stampede (Hot Key Expires):** 50K concurrent misses hammer the DB simultaneously — mitigate with **singleflight / mutex lease + probabilistic early refresh (XFetch)**. **Failure Mode — Split-Brain Network Partition:** Old isolated primary keeps accepting writes after minority disconnect; require **quorum epoch (`min-replicas-to-write`) + Raft/Sentinel majority** so stale primaries stop accepting writes within seconds. **What Breaks at 10× Load:** Single-threaded event loop CPU pins on hot keys or `KEYS *` / giant `HGETALL` O(N) commands — enforce **command banlists, read-from-replica, and client L1 near-cache**.",
  },

  "sd-hld-case-9": {
    apiContracts: `\`\`\`http
POST /v1/frontier/seeds
Authorization: Bearer <ops_jwt>
Idempotency-Key: seed_batch_20261222_01
{ "urls": ["https://docs.oracle.com/javase/21/"], "priority": "HIGH", "recrawlIntervalHours": 24 }
→ 202 Accepted { "accepted": 1, "skippedDuplicate": 0 }
→ 400 Bad Request { "error": "DISALLOWED_SCHEME_OR_PRIVATE_IP" }  (SSRF guard!)
→ 429 Too Many Requests { "error": "SEED_QUOTA_EXCEEDED" }
\`\`\`
\`\`\`http
GET /v1/pages/{urlHash}/snapshot
→ 200 OK { "url": "https://docs.oracle.com/...", "httpStatus": 200, "simhash": "0x8a92...", "warcUri": "s3://crawl-warc/2026-12/b44.warc.zst", "fetchedAt": "2026-12-22T08:11:00Z" }
→ 404 Not Found { "error": "URL_NOT_CRAWLED" }
→ 451 Unavailable For Legal Reasons { "error": "ROBOTS_OR_TAKEDOWN_BLOCKED" }
\`\`\``,
    byteMath: [
      "**Monthly HTML WARC storage:** `10B pages/month × ~150 KB Zstd-compressed HTML+headers (avg ~600 KB raw, 4:1 ratio)` = **`1.5 PB/month`** on S3/GCS (cold tier after 90 days).",
      "**Seen-URL Bloom Filter RAM:** `10B URLs` at `1%` false-positive rate needs `~9.6 bits/element ≈ 12 GB RAM` (sharded cleanly across crawler nodes; `0.1%` FP ≈ 18 GB).",
      "**Crawl bandwidth (4,000 pages/s avg, 12K peak):** `12,000 pages/s × 600 KB uncompressed wire download = 7.2 GB/s ≈ 57.6 Gbps` peak egress/ingress across global PoPs.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Shared Single FIFO Queue (BFS Only):** One huge news domain floods the queue and either triggers an accidental DDoS ban or stalls every other domain. **Per-Host Politeness Queues (Mercator design)** with **domain consistent-hashing** guarantee strictly 1 request per `crawl_delay_ms` per host. **Rejected Alternative — Synchronous OS `getaddrinfo()` DNS:** Blocks fetcher threads for 50–500ms on bad domains; use an **async custom UDP/DNS resolver pool + 1h TTL cache**. **Failure Mode — Spider Traps (Infinite Calendar / Query-Param Loops):** Cap URL path depth (`≤ 10`), drop high-entropy query loops, and stop following links from identical **64-bit SimHash near-duplicates**. **Failure Mode — SSRF Against Internal Cloud Metadata (`169.254.169.254`):** Validate **resolved IP post-DNS** (defends DNS rebinding!) against RFC1918/link-local deny lists before opening any socket. **What Breaks at 10× Load:** Single URL-registry DB lookup per link (50 links/page × 12K pages/s = 600K checks/s!) — mitigated via **in-memory Bloom Filter + batch RocksDB/Cassandra `IN` checks**.",
  },

  "sd-hld-case-12": {
    apiContracts: `\`\`\`http
POST /v1/workspaces/{workspaceId}/channels/{channelId}/messages
Authorization: Bearer <jwt>
Idempotency-Key: slk_c91_8821a
{ "bodyMd": "Deploying payment hotfix to prod-in-1", "threadRootId": null, "mentions": ["u_44"] }

→ 201 Created
{ "messageId": "1870492901122", "channelId": "ch_ops", "createdAt": "2026-12-22T09:20:00Z" }
→ 403 Forbidden { "error": "NOT_CHANNEL_MEMBER" }
→ 429 Too Many Requests { "error": "CHANNEL_BURST_LIMIT" }
\`\`\`
\`\`\`http
GET /v1/channels/{channelId}/messages?before=1870492901122&limit=50
→ 200 OK { "messages": [...], "hasMore": true, "lastReadMsgId": "1870491000000" }
\`\`\`
\`\`\`http
GET /v1/workspaces/{workspaceId}/search?q=hotfix+in:ops&cursor=c_20
→ 200 OK { "hits": [{"messageId": "1870492901122", "snippet": "...<em>hotfix</em>..."}], "nextCursor": "c_70" }
→ 503 Service Unavailable { "error": "SEARCH_CLUSTER_DEGRADED" }
\`\`\``,
    byteMath: [
      "**Message row size (Cassandra):** `channel_id (16B) + bucket_month (4B) + snowflake_id (8B) + sender (16B) + markdown body avg (240B) + thread/meta (66B) ≈ 350 bytes/row`.",
      "**Annual storage (~300M persisted msgs/day):** `350 B × 300M/day = 105 GB/day × 365 = 38.3 TB/yr` (+ OpenSearch inverted index `~0.4×` → **`~50 TB/year`**; typing/presence events NEVER hit disk!).",
      "**WebSocket presence fan-out RAM:** `30M DAU (~5M peak concurrent)` × `~20 KB socket state = 100 GB fleet RAM` across ~100 gateway pods.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Single Cassandra Partition per Channel Forever:** High-traffic `#general` channels grow unbounded past 100 MB–10 GB, causing massive compaction pauses and GC crashes! **Time-bucketed partition keys `(channel_id, YYYYMM)`** keep every partition small and predictable. **Rejected Alternative — Broadcasting Every Keystroke/Presence Event to All 100K Members of a Mega-Server:** Causes O(N²) socket fan-out storms; **lazy subscription** broadcasts presence only to members currently viewing that channel/DM, and suppresses typing events above 250 members. **Failure Mode — Search Indexing Lag or Crash:** Writes commit strictly to **Cassandra + Kafka outbox** first (messages never lost); OpenSearch consumers catch up asynchronously while UI flags partial search freshness. **Failure Mode — Unread Badge COUNT(*) Queries:** Never `COUNT(*)` messages! Compare monotonic Snowflake `last_msg_id` vs per-user `last_read_msg_id` watermark (`Redis` + `PostgreSQL`). **What Breaks at 10× Load:** Single workspace tenant outgrows one OpenSearch shard — route enterprise tenants (`>100K` seats) to **dedicated isolated shards/clusters**.",
  },

  "sd-hld-case-18": {
    apiContracts: `\`\`\`http
POST /v1/files/upload-session
Authorization: Bearer <jwt>
Idempotency-Key: drv_up_4412a
{ "parentFolderId": "fld_root", "fileName": "architecture.pdf", "totalBytes": 16777216, "chunkHashes": ["sha256_c1","sha256_c2","sha256_c3","sha256_c4"] }

→ 200 OK  (instant dedup skips chunks already in storage.chunk_refs!)
{ "sessionId": "ses_91", "missingChunks": [{"hash": "sha256_c3", "presignedPutUrl": "https://s3.edge/..."}], "dedupSavedBytes": 12582912 }
→ 409 Conflict { "error": "NAME_CONFLICT_IN_FOLDER", "suggestedName": "architecture (1).pdf" }
→ 507 Insufficient Storage { "error": "USER_QUOTA_EXCEEDED" }
\`\`\`
\`\`\`http
POST /v1/files/upload-session/{sessionId}/commit
{ "baseRevSeq": 4 }
→ 201 Created { "nodeId": "f_881", "versionId": "v_5", "revSeq": 5, "syncCursor": "cur_9012" }
→ 409 Conflict { "error": "SYNC_CONFLICT_FORKED", "conflictCopyNodeId": "f_881_conflict_mac" }
\`\`\`
\`\`\`http
GET /v1/sync/delta?cursor=cur_8800&limit=100
→ 200 OK { "changes": [...], "nextCursor": "cur_9012", "hasMore": false }
\`\`\``,
    byteMath: [
      "**File chunk math (4 MB fixed/CDC blocks):** Editing 10 KB in a 400 MB video only uploads **1 modified 4 MB block (99% bandwidth saved!)**; average ~100+ PB deduplicated blob pool in S3 after cross-user SHA-256 dedup.",
      "**Metadata row size:** `file_node (~200B) + file_version manifest (10 chunks × 32B binary SHA-256 = 320B) ≈ 600 bytes/version` → `50M versions/day × 600 B × 365 = 10.95 TB/yr` (`~11 TB/yr` metadata).",
      "**Dedup chunk index (DynamoDB):** `100 PB ÷ 4 MB = 25B unique chunks × 120 B index row ≈ 3 TB` DynamoDB/Cassandra metadata!",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Uploading Whole Files Through App Servers:** A single 200 MB edit wastes NICs and duplicates identical blocks across millions of shared PDFs. **Client-side 4 MB chunking + SHA-256 deduplication + direct S3 presigned URLs** keep app servers strictly on tiny metadata JSON. **Rejected Alternative — Last-Write-Wins Overwriting Offline Edits:** Silently destroys user work when laptop + phone edit offline! Use **optimistic `baseRevSeq` vectors**: if server `revSeq != baseRevSeq`, save the losing edit cleanly as **`filename (conflicted copy).ext`** so zero bytes are ever lost. **Failure Mode — Race Between GC & Concurrent Dedup Upload:** If chunk `ref_count` hits `0` right as User B uploads the same SHA-256, GC could delete User B's block! Solve via **2-phase soft-delete tombstone (7-day grace period)** before physical S3 delete. **Failure Mode — Security Risk of Cross-User Dedup Oracle:** Do not let attackers probe whether a secret file exists via dedup responses; scope dedup or use **HMAC proof-of-ownership challenges** (or per-tenant encryption keys). **What Breaks at 10× Load:** Sync polling across 100M clients floods DB — push **tiny wake-up pings over long-poll/WebSocket**, then fetch deltas from read replicas.",
  },

  "sd-hld-case-19": {
    apiContracts: `\`\`\`http
GET /v1/autocomplete?prefix=sys+des&locale=en-IN&limit=8
→ 200 OK
Cache-Control: public, max-age=300, stale-while-revalidate=600
{ "prefix": "sys des", "suggestions": ["system design interview", "system design primer", "system design roadmap"], "version": "snap_20261222_09" }

→ 400 Bad Request { "error": "PREFIX_TOO_LONG", "maxChars": 50 }
→ 429 Too Many Requests { "error": "KEYSTROKE_FLOOD" }
→ 200 OK (graceful empty list on backend timeout — NEVER show red error popups while typing!)
{ "prefix": "sys des", "suggestions": [], "degraded": true }
\`\`\`
\`\`\`http
POST /v1/telemetry/search-events  (sampled 1–10%, async fire-and-forget!)
{ "query": "system design interview", "locale": "en-IN", "tsMs": 1766392201000 }
→ 202 Accepted
\`\`\``,
    byteMath: [
      "**In-memory Trie snapshot size:** `~10M unique popular queries × avg 20 chars` compressed into Radix Trie nodes (each hot node stores `top-10` strings × 25 B ≈ 250 B) ≈ **`~3–5 GB RAM per full locale replica`**; global multi-locale snapshots across shards ≈ **`~50 GB RAM`**.",
      "**Keystroke traffic reduction:** Without client debounce, typing 12 chars fires 12 calls! Adding **100ms debounce + local prefix cache** drops backend RPS ~60% (300K peak → ~120K origin-bound, 70%+ absorbed by CDN edge!).",
      "**Bandwidth:** `300,000 RPS × 400 B JSON = 120 MB/s ≈ 960 Mbps` aggregate (served mostly by edge PoPs <25ms away).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — SQL `WHERE query LIKE 'sys%' ORDER BY count DESC LIMIT 10`:** Scans millions of index rows per keystroke, blowing the 50ms budget instantly. **Precomputed Top-K Radix Trie in RAM** turns every lookup into O(L) pointer hops (`L ≤ 50`, ~0.2ms). **Rejected Alternative — Updating Trie Counts Synchronously on Every Search:** Causes lock contention on root nodes and mixes spam/typos instantly into suggestions. Build **immutable Trie snapshots offline hourly (Spark/Flink) + 1-min trending overlay**, swapped via **atomic pointer flip**. **Failure Mode — Breaking News / Viral Event Missing From Hourly Snapshot:** Real-time **Flink 60s tumbling window** merges top spike terms into the top 2 slots without rebuilding the whole Trie. **Failure Mode — Malicious / NSFW / Legal Takedown Terms:** Instant **Bloom/HashSet blocklist overlay** checked at response serialization removes banned strings in <1s without waiting for next hourly build. **What Breaks at 10× Load:** Single-letter prefix shards (`s*`, `a*`) become hot — split shards **by prefix-frequency histograms** (`sa–sh` separate from `xz`) rather than equal alphabet ranges.",
  },

  "sd-hld-case-20": {
    apiContracts: `\`\`\`http
GET /v1/feed/ranked?cursor=eyJzY29yZSI6MC44MTIsImlkIjo5OTAxfQ&limit=20
Authorization: Bearer <jwt>
→ 200 OK
{ "items": [{"postId": "p_9912", "score": 0.91, "reason": "NETWORK_ENGAGEMENT", "snippet": "..."}], "nextCursor": "...", "rankingTier": "TWO_STAGE_ML" }

→ 304 Not Modified
→ 429 Too Many Requests { "error": "FEED_RATE_LIMIT" }
→ 200 OK (fallback header X-Feed-Mode: CHRONO_DEGRADED if ML GPU cluster > 80ms!)
\`\`\`
\`\`\`http
POST /v1/feed/feedback  (async click/impression/hide telemetry → Kafka)
{ "postId": "p_9912", "action": "DWELL_MS", "value": 8400, "position": 1 }
→ 202 Accepted
\`\`\``,
    byteMath: [
      "**Feed candidate cache (Redis ZSET):** `150M DAU × 800 ranked post IDs × 16 B (8B ID + 8B float score) = 1.92 TB RAM` (evict inactive > 14d).",
      "**Seen-post deduplication bitmap/Bloom:** `150M DAU × 1 KB rotating 7-day Bloom Filter ≈ 150 GB RAM` (stops users seeing the same viral post twice!).",
      "**Feature store + post metadata:** `100 TB` total across Feast/DynamoDB online user-embedding vectors (`150M × 512 dims × 2B FP16 ≈ 153 GB` hot vectors) + historical interaction features.",
      "**ML scoring compute math:** Scoring 5,000 candidates with a heavy neural model at 120K RPS = 600M inferences/s (impossible!). **Two-stage funnel:** lightweight candidate gen (`5,000 → 200`) → heavy GPU ranker (`200 → 20`) cuts compute **25×**!",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Single-Stage Heavy Neural Ranking:** Blows p99 past 500ms and burns millions in GPUs. **Two-Stage Retrieval → Heavy Ranker + Diversity Re-Ranker** keeps p99 under 120ms while optimizing long-term engagement (preventing author clustering). **Rejected Alternative — Pure Push Fan-Out for LinkedIn/FB Influencers:** Creates giant write bursts across millions of follower caches; **Hybrid Push + Pull** merges viral/celebrity posts at request time. **Failure Mode — GPU Inference Cluster Latency Spike (>80ms):** Strict deadline triggers **circuit breaker falling back to pre-scored Redis ZSET chronological cache** (`X-Feed-Mode: CHRONO_DEGRADED`) — feed always loads! **Failure Mode — Seen-Post Loop / Filter Bubble:** Apply a **seen Bloom Filter + exploration epsilon (5% fresh topics)** so feed stays novel. **What Breaks at 10× Load:** Online feature fetch fan-out creates tail amplification — **co-locate user embeddings in local memory shards** and use **batched gRPC multi-get**.",
  },

  "sd-hld-case-21": {
    apiContracts: `\`\`\`http
POST /v1/queue/{eventId}/join
Authorization: Bearer <jwt>
{ "captchaToken": "tok_ok" }
→ 202 Accepted { "queueId": "q_88a1", "position": 14210, "estWaitSec": 180, "pollAfterSec": 5 }
→ 429 Too Many Requests { "error": "BOT_DETECTED" }
\`\`\`
\`\`\`http
POST /v1/bookings/hold
Authorization: Bearer <jwt>
X-Admission-Token: adm_jwt_valid_10m   (REQUIRED — blocks queue bypassers!)
Idempotency-Key: tkm_991a_hold
{ "eventId": "ev_taylor_mum", "seatIds": [104, 105], "legMask": 15 }

→ 201 Created { "orderId": "ord_4412", "expiresAt": "2026-12-22T09:28:00Z", "totalCents": 2400000 }
→ 401 Unauthorized { "error": "ADMISSION_TOKEN_EXPIRED" }
→ 409 Conflict     { "error": "SEAT_OR_SEGMENT_CONFLICT", "conflictSeats": [105] }
→ 422 Unprocessable { "error": "TICKET_LIMIT_4_EXCEEDED" }
\`\`\`
\`\`\`http
POST /v1/bookings/{orderId}/confirm
Idempotency-Key: tkm_991a_confirm
{ "paymentIntentId": "pi_332" }
→ 200 OK { "ticketIds": ["tk_1","tk_2"], "status": "CONFIRMED" }
→ 410 Gone { "error": "HOLD_EXPIRED_SEATS_RELEASED" }
\`\`\``,
    byteMath: [
      "**Segment bitmask row savings (IRCTC/rail):** Instead of 1 row per `(seat × station_pair)` (`30² = 900 rows/seat`), **1 `BIGINT` 64-bit mask** represents up to 64 route legs in **8 bytes** — **`100×` smaller storage & 1 atomic bitwise AND check**!",
      "**Annual booking storage (~5M ticket/audit rows/day):** `5M/day × 400 B × 365 = 730 GB/yr` raw; with `3×` replicas, payment ledger & event logs → **`~2.2–8 TB/year`**.",
      "**Waiting room RAM (Redis ZSET):** `2M queued fans × 64 B = 128 MB RAM` (absorbs 200K RPS spikes effortlessly!).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Letting 200K Users Hit Seat Selection Simultaneously:** Even with Redis locks, 98% fail payment-hold races and retry constantly (amplifying load 5×!). **Virtual Waiting Room** smooths 200K RPS into a steady **500–2,000 admitted buyers/sec** matching exact DB capacity. **Rejected Alternative — Storing Separate Availability Rows per Origin-Destination Pair:** Explodes O(S²) for 40-station trains and risks partial-overlap double-booking. **Bitmask `segment_mask & :req == 0`** solves overlap atomically in 1 row update. **Failure Mode — User Closes Browser Holding Seats:** 10-min hold sweeper frees `status='HELD'` rows automatically back to `AVAILABLE` and admits the next queue member. **Failure Mode — Admission Token Sharing/Scalping:** Sign `X-Admission-Token` JWT bound to `user_id + device_fingerprint` with `UNIQUE(admission_token)` in DB. **What Breaks at 10× Load:** Single hot concert/Tatkal train shard hits DB write ceiling — pin each **mega-event to its own isolated PostgreSQL shard** ahead of on-sale.",
  },

  "sd-hld-case-22": {
    apiContracts: `\`\`\`http
POST /v1/transfers
Authorization: Bearer <mtls_or_oauth_scoped>
Idempotency-Key: bnk_tx_7a91e4f0-2218-4d9c-a12f-9004e581ab21   (REQUIRED!)
{ "fromAccountId": "acc_1002", "toAccountId": "acc_2049", "amountCents": 150000, "currency": "INR", "memo": "Rent Dec" }

→ 201 Created
{ "transferId": "trf_9921", "ledgerTxId": "ltx_4412", "status": "POSTED", "fromAvailableCents": 850000, "postedAt": "2026-12-22T09:15:02Z" }

→ 400 Bad Request   { "error": "INVALID_AMOUNT_MUST_BE_POSITIVE_INT" }
→ 409 Conflict      { "error": "IDEMPOTENCY_PAYLOAD_MISMATCH" }
→ 422 Unprocessable { "error": "INSUFFICIENT_FUNDS", "availableCents": 10000 }
→ 423 Locked        { "error": "ACCOUNT_FROZEN_COMPLIANCE_HOLD" }
→ 503 Service Unavailable { "error": "SERIALIZATION_RETRY_EXHAUSTED" }
\`\`\`
\`\`\`http
GET /v1/accounts/{accountId}/statements?cursor=eyJ0cyI6MTc2NjM5MDAwfQ&limit=50
→ 200 OK { "entries": [...], "closingBalanceCents": 850000, "nextCursor": "..." }
\`\`\``,
    byteMath: [
      "**Immutable journal entry row:** `entry_id (16B) + tx_id (16B) + account_id (16B) + dir/currency/amount (12B) + timestamp/meta (40B) + PG/index overhead (~100B) ≈ 200 bytes/entry` (`2 entries = 400 B/transfer`).",
      "**Annual ledger storage (~50M transfers/day):** `400 B × 50M/day = 20 GB/day × 365 = 7.3 TB/yr`; with `3×` synchronous AZ replicas, secondary indexes & audit metadata → **`~30–40 TB/year`** (archived immutable to S3 Object Lock for 7-year compliance).",
      "**Zero-loss quorum write latency:** 3-AZ synchronous Raft/Paxos (`RPO = 0`) adds `~2–8ms` intra-region RTT — completely acceptable for money movement!",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — `READ COMMITTED` + Floating-Point Balances:** Lost-update race conditions allow two simultaneous ₹5,000 withdrawals from a ₹6,000 balance (double-spend!), and IEEE-754 floats introduce rounding pennies. We mandate **`BIGINT` integer minor units (cents/paise)** + **`SERIALIZABLE` isolation** (or deterministic `account_id` ascending lock order + `CHECK (available_cents >= 0)`). **Rejected Alternative — Asynchronous Replication (`RPO > 0`):** If the primary dies after returning `201 Created`, posted money vanishes — catastrophic for banking! Use **synchronous quorum replication across 3 AZs (`RPO = 0`)**. **Failure Mode — Hot Treasury / Merchant Settlement Account:** 5,000 transfers/sec all crediting `acc_MERCHANT_X` serialize on 1 row lock! **Split hot accounts into 64 sub-buckets (`acc_X#00..#63`)**, randomly crediting one and summing asynchronously for reporting. **Failure Mode — Retry After Ambiguous Network Drop:** `UNIQUE(idempotency_key)` returns the exact original `201` result rather than moving money twice. **What Breaks at 10× Load:** Single Postgres primary write ceiling — move to **CockroachDB/Spanner range-sharded Raft** with co-located intra-region leases.",
  },

  "sd-hld-case-23": {
    apiContracts: `\`\`\`http
GET /v1/inventory/{skuId}/atp?pincode=560001
→ 200 OK
{ "skuId": "sku_991", "availableToPromise": 42, "promiseDate": "2026-12-24", "sourceWarehouse": "WH-BLR-2", "asOf": "2026-12-22T09:14:58Z" }
Cache-Control: public, max-age=5
\`\`\`
\`\`\`http
POST /v1/inventory/reservations
Idempotency-Key: inv_ord_4421_r1
{ "orderId": "ord_4421", "lines": [{"skuId": "sku_991", "warehouseId": "WH-BLR-2", "qty": 2}], "kind": "SOFT_HOLD", "ttlSec": 900 }

→ 201 Created { "reservationId": "rsv_881", "expiresAt": "2026-12-22T09:30:00Z", "status": "SOFT_HOLD" }
→ 409 Conflict { "error": "INSUFFICIENT_ATP", "skuId": "sku_991", "requested": 2, "available": 1 }
→ 422 Unprocessable { "error": "INVALID_WAREHOUSE_FOR_SKU" }
\`\`\`
\`\`\`http
POST /v1/inventory/reservations/{reservationId}/commit
Idempotency-Key: inv_ord_4421_c1
→ 200 OK { "status": "HARD_COMMIT", "newReserved": 2 }
→ 410 Gone { "error": "SOFT_HOLD_EXPIRED" }
\`\`\``,
    byteMath: [
      "**Stock + movement row size:** `warehouse_stock (~128 B/SKU×WH)` + `stock_movements (~200 B/event)`. With `10M SKUs × 20 warehouses = 200M stock rows ≈ 26 GB` hot working set (fits entirely in DB RAM buffer pool!).",
      "**Annual movement ledger:** `2,000 updates/s` (peak bursts blended `~30–40M movements/day`) × `200 B × 365 = ~2.9 TB/yr`; with `3×` replicas + reservation history + indexes → **`~10 TB/year`**.",
      "**ATP read cache offload:** `80,000 peak reads/s` served 95% from **Redis ATP cache (2–5s TTL)** → DB only sees ~4K reads/s + checkout writes.",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Strict Real-Time DB Query on Every Product Page View:** 80K reads/s hits the same rows writers lock during checkout, killing throughput. **Serve slightly stale ATP (`2–5s` Redis cache)** on browse pages (with safety buffer `safety_buffer = 2..5` units absorbing shrinkage/damaged boxes!), and enforce **strict ACID conditional update strictly at checkout**. **Rejected Alternative — Hard-Deducting Stock Immediately on Add-to-Cart:** Malicious bots empty the entire store without paying. Use **2-tier `SOFT_HOLD` (15-min TTL lease at Checkout) → `HARD_COMMIT` (post-payment)**. **Failure Mode — Oversell When Last 1 Unit Hits Cache Staleness:** Event-invalidate Redis immediately whenever `ATP < 10`; DB `CHECK (on_hand - reserved >= 0)` remains the final authoritative gate returning clean `409 INSUFFICIENT_ATP`. **Failure Mode — Physical vs Digital Drift (Theft/Miscount):** Append-only `stock_movements` + **daily cycle-count reconciliation** emits `CYCLE_ADJUST` events — never blindly overwrite `on_hand`! **What Breaks at 10× Load:** Flash-sale hot SKU serializes on 1 row — split **hot SKUs into 32 sub-bucket rows** (picked randomly on reserve, swept when depleted).",
  },

  "sd-hld-case-24": {
    apiContracts: `\`\`\`http
POST /v1/ingest/logs   (batch gzip/Zstd payload from FluentBit / OpenTelemetry collector)
X-API-Key: ing_key_***
Content-Encoding: zstd
[{ "ts": "2026-12-22T09:14:01.211Z", "service": "payment-api", "level": "ERROR", "traceId": "4bf92f3577b34da6a3ce929d0e0e4736", "msg": "PSP timeout after 3000ms" }]

→ 202 Accepted  { "accepted": 1, "dropped": 0 }
→ 413 Payload Too Large { "error": "BATCH_EXCEEDS_5MB" }
→ 429 Too Many Requests { "error": "TENANT_INGEST_CAP_EXCEEDED", "retryAfterSec": 5 }
→ 503 Service Unavailable { "error": "KAFKA_BACKPRESSURE_BUFFER_LOCALLY" }
\`\`\`
\`\`\`http
GET /v1/logs/query?service=payment-api&level=ERROR&traceId=4bf92f35...&from=1766390000&to=1766393600&limit=100
→ 200 OK { "rows": [...], "scannedBytes": 4194304, "elapsedMs": 112 }
→ 400 Bad Request { "error": "TIME_RANGE_MAX_24H_FOR_HOT_QUERY" }
\`\`\``,
    byteMath: [
      "**Log compression math (massive cost lever):** `200 TB/day raw JSON logs` compressed **5:1 with Zstd** → **`~40 TB/day` disk** (`1.2 PB/month` → hot NVMe 3d = `120 TB`, warm SSD 14d = `560 TB`, cold S3 Parquet 1y = `14.6 PB`).",
      "**Metrics Gorilla compression:** `10M active time-series ÷ 10s scrape = 1M points/s × 86,400 = 86.4B pts/day`; at `~1.37 B/sample` Gorilla/delta-of-delta → **`~118 GB/day`** (orders of magnitude cheaper than logs!).",
      "**Peak Kafka ingress storm:** `2.5M events/s × ~800 B raw = 2 GB/s` (Zstd batched 4:1 over wire ≈ **`500 MB/s ≈ 4 Gbps`** across ingest brokers).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Writing Logs Synchronously to Elasticsearch Directly From App Pods:** An incident storm (`10×` error logs) chokes Elasticsearch → app threads block → **observability takes down production!** Put **non-blocking local ring buffers + Kafka shock absorber** between apps and indexing engines. **Rejected Alternative — Indexing 100% of Verbose `INFO` Logs at Full Cost:** Unaffordable at 200 TB/day. Use **tail-based sampling** (keep **100% `ERROR`/slow traces**, sample **1–5% healthy `INFO`**) + **cardinality caps** on metric tags (ban raw `user_id` or `request_id` as Prometheus labels — prevents TSDB OOM!). **Failure Mode — Cascading Alert Storm (1 DB Crash Fires 500 Alerts):** Apply **grouping, suppression & topology correlation** in Alertmanager so engineers get 1 root-cause page instead of 500. **What Breaks at 10× Load:** Inverted-index shard merges stall queries — switch from Elasticsearch full-text indexes to **ClickHouse columnar + Bloom skip indexes** (3–5× cheaper disk & faster aggregations).",
  },

  "sd-lld-case-5": {
    apiContracts: `\`\`\`http
POST /v1/groups/{groupId}/expenses
Authorization: Bearer <jwt>
Idempotency-Key: spl_exp_991a_01
{ "paidByUserId": "u_1", "amountCents": 10000, "currency": "INR", "splitType": "EQUAL", "participants": ["u_1","u_2","u_3"], "description": "Dinner" }

→ 201 Created  (deterministic remainder penny distribution: 3334, 3333, 3333!)
{ "expenseId": "exp_441", "splits": [{"userId":"u_1","owedCents":3334},{"userId":"u_2","owedCents":3333},{"userId":"u_3","owedCents":3333}] }

→ 400 Bad Request { "error": "SPLITS_DO_NOT_SUM_TO_TOTAL", "expectedCents": 10000, "gotCents": 9999 }
→ 403 Forbidden   { "error": "NON_MEMBER_PARTICIPANT" }
→ 409 Conflict    { "error": "DUPLICATE_EXPENSE_IDEMPOTENCY_KEY" }
\`\`\`
\`\`\`http
GET /v1/groups/{groupId}/simplified-debts
→ 200 OK
{ "groupId": "grp_goa", "version": 18, "transactions": [{"from": "u_2", "to": "u_1", "amountCents": 3333}, {"from": "u_3", "to": "u_1", "amountCents": 3333}] }
\`\`\`
\`\`\`http
POST /v1/groups/{groupId}/settle
Idempotency-Key: spl_set_221b
{ "fromUserId": "u_2", "toUserId": "u_1", "amountCents": 3333 }
→ 200 OK { "settlementId": "stl_91", "remainingDebtCents": 0 }
\`\`\``,
    byteMath: [
      "**Expense + split rows:** `expense (~220B) + avg 4 participant splits (4 × 80B = 320B) + index/PG overhead (~200B) ≈ 740 bytes/expense`.",
      "**Annual storage (~20M expenses & settlements/day):** `740 B × 20M/day = 14.8 GB/day × 365 = 5.4 TB/yr` (+ audit backups & FX snapshots ≈ **`~6 TB/year`**).",
      "**Simplified graph cache (Redis):** `50M active groups × 512 B JSON = 25 GB` max (hot 20% = **`~5 GB RAM`**).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Floating-Point Splits (`100 / 3 = 33.33`):** Loses `₹0.01` on every 3-way split, breaking accounting invariants forever! Store **`BIGINT` integer minor units** and distribute exact remainder `total % n` (`+1` cent deterministically to sorted first `r` members) verifying `SUM(owed_cents) == amount_cents`. **Rejected Alternative — Deleting/Overwriting Expenses Directly:** Destroys audit history and confuses friends. Treat `expenses` as **immutable**; edits insert a reversal + new entry and atomically update `groups.pairwise_balances`. **Failure Mode — NP-Hard Optimal Debt Simplification:** Finding absolute minimum edge count is subset-sum NP-complete; for groups `>20` members use the **greedy Max-Creditor ↔ Max-Debtor priority-queue heuristic** (O(N log N), ≤ N-1 edges) cached by `group_version`. **Failure Mode — Double-Tap Save on Flaky Trip 4G:** Enforced by `UNIQUE(idempotency_key)`. **What Breaks at 10× Load:** Global cross-group balance query fans out across shards — maintain a **per-user materialized summary table updated async via Kafka**.",
  },

  "sd-lld-case-14": {
    apiContracts: `\`\`\`http
GET /v1/stores/{storeId}/available-vehicles?pickup=2026-12-24T10:00Z&return=2026-12-27T10:00Z&category=SUV
→ 200 OK { "vehicles": [{"vehicleId": "veh_22", "model": "XUV700", "dailyRateCents": 450000, "quoteTotalCents": 1350000}] }
→ 400 Bad Request { "error": "RETURN_BEFORE_PICKUP" }
\`\`\`
\`\`\`http
POST /v1/reservations
Authorization: Bearer <jwt>
Idempotency-Key: car_res_882a_01
{ "vehicleId": "veh_22", "pickupStoreId": "st_blr_ap", "returnStoreId": "st_blr_ap", "pickupAt": "2026-12-24T10:00Z", "returnAt": "2026-12-27T10:00Z", "quotedTotalCents": 1350000 }

→ 201 Created { "reservationId": "res_771", "status": "HELD", "holdExpiresAt": "2026-12-22T09:25:00Z" }
→ 409 Conflict { "error": "OVERLAPPING_RESERVATION", "vehicleId": "veh_22" }  (caught by PG GiST EXCLUDE!)
→ 422 Unprocessable { "error": "VEHICLE_IN_MAINTENANCE" }
\`\`\`
\`\`\`http
POST /v1/reservations/{reservationId}/return
{ "odometerKm": 42150, "damageNotes": [], "actualReturnAt": "2026-12-27T12:30Z" }
→ 200 OK { "invoiceId": "inv_99", "lateFeeCents": 150000, "depositRefundedCents": 350000 }
\`\`\``,
    byteMath: [
      "**Reservation + invoice rows:** `reservation (~300B) + invoice (~200B) + inspection/audit log (~500B) ≈ 1 KB/booking`.",
      "**Annual storage (~3M rentals & inspection updates/day):** `1 KB × 3M/day = 3 GB/day × 365 = 1.1 TB/yr` DB rows; photos & damage JPEGs (~2 MB × 1M returns) go to **S3** (`~4–5 TB/year` total).",
      "**GiST range index overhead:** `~100 B/active reservation` — `10M active future bookings × 100 B ≈ 1 GB RAM` (fits cleanly in Postgres `shared_buffers`!).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Application-Level `SELECT COUNT(*) WHERE start < :end AND end > :start` Check:** Classic TOCTOU race condition! Under holiday rush, two users both see `0` and insert overlapping bookings for the same SUV. **PostgreSQL `EXCLUDE USING gist (vehicle_id WITH =, rental_window WITH &&)`** enforces zero overlaps directly inside the storage engine atomically! **Rejected Alternative — Tight Coupling of Dynamic Pricing Inside Reservation DB:** Makes adding weekend/seasonal/holiday rules risky. Isolate a **Strategy Pricing Engine** returning a signed `quoteTotalCents` frozen on `billing.invoices`. **Failure Mode — Previous Renter Returns 3 Hours Late:** Buffer a **2-hour turnaround gap** into `rental_window` (`return + 2h` cleaning/buffer) or trigger auto-upgrade reallocation to another `AVAILABLE` car of same/higher tier. **Failure Mode — One-Way Drop-Off Cross-Shard:** Keep booking anchored on `pickup_store_id` shard; update target branch fleet asynchronously via **Kafka Outbox**. **What Breaks at 10× Load:** Geo-radius search hits PostgreSQL — offload read search completely to **OpenSearch + Redis**, keeping PG solely for authoritative checkout.",
  },

  "sd-lld-case-16": {
    apiContracts: `\`\`\`http
GET /v1/hotels/search?city=Goa&checkIn=2026-12-24&checkOut=2026-12-28&guests=2&cursor=c2
→ 200 OK { "hotels": [{"hotelId": "htl_401", "minNightlyCents": 650000, "roomsLeftHint": 3}], "nextCursor": "c3" }
Cache-Control: public, max-age=60
\`\`\`
\`\`\`http
POST /v1/hotels/{hotelId}/reservations
Authorization: Bearer <jwt>
Idempotency-Key: htl_bkg_229a_01
{ "roomTypeId": "rt_deluxe", "checkIn": "2026-12-24", "checkOut": "2026-12-28", "qty": 1, "guestCount": 2, "quotedTotalCents": 2600000 }

→ 201 Created { "reservationId": "bkg_5512", "status": "PENDING_PAYMENT", "expiresInSec": 900, "ratePolicySnapshotId": "rps_91" }
→ 409 Conflict { "error": "SOLD_OUT_FOR_DATE", "soldOutDate": "2026-12-26" }
→ 422 Unprocessable { "error": "GUEST_CAPACITY_EXCEEDED" }
\`\`\`
\`\`\`http
POST /v1/reservations/{reservationId}/cancel
Idempotency-Key: htl_can_229a
→ 200 OK { "status": "CANCELLED", "refundCents": 2600000, "policyApplied": "FREE_CANCEL_BEFORE_24H" }
→ 409 Conflict { "error": "NON_REFUNDABLE_CHECKED_IN" }
\`\`\``,
    byteMath: [
      "**Room-night inventory table:** `1M hotels × 5 room types × 365 days = 1.82B rows` × `~96 B/row (incl. PK/index) ≈ 175 GB` total active 1-year calendar (sharded cleanly across ~8–16 Postgres nodes = ~15–20 GB/shard, 100% RAM-resident!).",
      "**Reservation + snapshot rows:** `~5M bookings/day × ~1.5 KB (booking + tax + policy JSON) × 365 × 3× RF` ≈ **`~8–15 TB/year`** including historical expired inventory partitions.",
      "**Search offload:** `80,000 peak search RPS` absorbed >95% by **OpenSearch + Redis** (`~3–4K/s` checkout/availability checks reach PG).",
    ],
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Pre-Assigning Specific Room #302 at Booking Time:** Causes severe **calendar fragmentation** (Room 302 booked Tue–Wed, Room 305 booked Thu–Fri blocks a new Tue–Fri guest even though a room is free every night!). **Pooled inventory per `(hotel_id, room_type_id, stay_date)`** maximizes occupancy and defers room-number assignment to check-in desk. **Rejected Alternative — Calculating Refunds From Live Hotel Policy:** Hotels change cancellation rules constantly; freeze an **immutable `rate_policy_snapshots` row** at booking time to eliminate billing disputes. **Failure Mode — Deadlock on Concurrent Multi-Night Bookings:** Always execute conditional updates **`WHERE stay_date IN (...) ORDER BY stay_date ASC`** with `CHECK (booked_rooms <= total_rooms)` — guarantees deadlock freedom! **Failure Mode — External OTA (Expedia/Booking.com) Double-Sell Race:** Push availability deltas over Kafka webhooks; handle rare overbooking with **automated walk/upgrade compensation workflow**. **What Breaks at 10× Load:** Single popular resort chain saturates a shard — keep `shard key = hotel_id` so every multi-night TX stays single-shard, and micro-cache hot resort search results 30–60s.",
  },
};
