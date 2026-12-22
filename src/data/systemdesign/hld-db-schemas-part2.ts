/**
 * Principal Architect–grade horizontal-box database schema designs (Part 2).
 * Covers the remaining 14 HLD & distributed persistent LLD systems so all 27
 * distributed/persistent problems render Table A | Table B | Table C + Indexes
 * + 1K -> 100K -> 1M+ evolution boxes inside DatabaseSchemaGrid.
 */
export const hldDbSchemasPart2: Record<string, string> = {
  "sd-hld-case-2": `**Database Choice & Schema Boundary:**
Keep hot counters strictly in **Redis Cluster (\`limiter.*\`)** for sub-2ms atomic checks via Lua scripts, while **PostgreSQL (\`policy.*\`)** stores authoritative rate-limit rules, tenant plans & API key mappings synced via CDC/pub-sub.
• \`limiter.*\` — ephemeral sliding-window / token-bucket counters (Redis RAM only)
• \`policy.*\` — durable tier definitions, per-route quotas & override rules (PostgreSQL)

**Table A: \`limiter.token_bucket\`** (Redis Hash / Key per rule + client)
• \`key\` \`rl:{rule_id}:{client_id}\` (hash-tagged for single-slot Lua execution)
• \`tokens\` \`DOUBLE\` (remaining tokens, fractional refill precision)
• \`last_refill_ms\` \`BIGINT\` (Unix epoch ms from Redis server clock, never app clock)
• \`ttl_sec\` \`INT\` (` + "`ceil(burst / refill_rate) * 2`" + ` — auto-reclaims idle keys)

**Table B: \`policy.rate_limit_rules\`** (PostgreSQL — source of truth)
• \`rule_id\` \`UUID\` **PK**
• \`tenant_id\` \`UUID\` **NOT NULL**
• \`route_pattern\` \`VARCHAR(128)\` **NOT NULL** (e.g. \`POST /v1/orders\`)
• \`algorithm\` \`ENUM('TOKEN_BUCKET','SLIDING_WINDOW_LOG','LEAKY_BUCKET')\`
• \`capacity\` \`INT\` **NOT NULL** (max burst)
• \`refill_per_sec\` \`DOUBLE\` **NOT NULL**
• \`updated_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table C: \`policy.violation_events\`** (ClickHouse / OLAP — async via Kafka)
• \`event_time\` \`DateTime\`
• \`rule_id\` \`UUID\`, \`client_id\` \`String\`, \`edge_pop\` \`LowCardinality(String)\`
• \`action\` \`Enum('ALLOW','THROTTLE_429','FAIL_OPEN')\`

**Indexes (exact query justification):**
• **Redis Hash Slot Tag on A:** \`{rule_id:client_id}\` guarantees atomic Lua read-refill-write on one shard with zero cross-slot errors.
• **Unique Composite Index on B:** \`(tenant_id, route_pattern)\` — O(log N) rule reload and duplicate-rule guard.
• **ClickHouse Sorting Key on C:** \`(rule_id, toStartOfMinute(event_time))\` — instant 429 spike dashboards per tenant.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~1K checks/s):** Single Redis primary + local Envoy/API Gateway memory cache for rules.
• **100,000 Concurrent (~200K checks/s):** **6–12 shard Redis Cluster** with pipelined Lua scripts + **local in-process L1 quota batching** (reserve 10 tokens per round-trip for hot clients).
• **1,000,000+ Concurrent (1M+ checks/s):** **Geo-distributed regional Redis clusters** (eventual global sync via Kafka gossip every 1s) + **L1 edge token cache** at CDN/Envoy PoP + fail-open circuit breaker if Redis p99 > 5ms.`,

  "sd-hld-case-8": `**Database Choice & Schema Boundary:**
A distributed cache separates the **data plane** (in-memory hash table shards holding evicted hot objects) from the **control plane** (strongly consistent cluster topology & slot ownership metadata using Raft/etcd).
• \`dataplane.*\` — volatile RAM shards with TTL + LRU/LFU eviction
• \`control.*\` — cluster membership, 16,384 hash-slot map & epochs (Raft/etcd)

**Table A: \`dataplane.kv_entry\`** (In-Memory Shard Slab / Dict)
• \`key_hash\` \`UINT64\` **PK** (SipHash/CRC16 mod 16384 → slot owner)
• \`key_bytes\` \`BYTE[]\` (inline SDS string ≤ 512 MB cap)
• \`value_bytes\` \`BYTE[]\` (String / Hash / List / ZSet pointer)
• \`expire_at_ms\` \`BIGINT\` **NULL** (passive on-read + active 10 Hz sampling TTL)
• \`lru_lfu_meta\` \`24-bit\` (approximated LRU clock or Morris LFU counter)

**Table B: \`control.slot_topology\`** (Raft / etcd / Gossip Config)
• \`slot_id\` \`SMALLINT\` **PK** (` + "`0..16383`" + `)
• \`primary_node_id\` \`UUID\` **NOT NULL**
• \`replica_node_ids\` \`UUID[]\` **NOT NULL**
• \`config_epoch\` \`BIGINT\` **NOT NULL** (monotonic fencing token for split-brain)
• \`state\` \`ENUM('STABLE','MIGRATING','IMPORTING')\`

**Table C: \`durability.aof_segment\`** (Append-Only Log / RDB Snapshot)
• \`segment_id\` \`BIGINT\` **PK**
• \`node_id\` \`UUID\`, \`base_offset\` \`BIGINT\`
• \`checksum_crc64\` \`UINT64\` **NOT NULL** (corruption check on crash restart)

**Indexes (exact query justification):**
• **Open-Addressed / Chained Hash Table on A:** O(1) lookup with incremental rehashing (2 tables during resize) so tail latency never freezes.
• **Min-Heap / Timing Wheel on A:** tracks expiring keys without scanning millions of entries per tick.
• **Direct Array Lookup on B:** \`slot_map[16384]\` fits in 128 KB CPU L2 cache on every smart client.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~10K ops/s):** Single cache primary + 1 replica for fast failover.
• **100,000 Concurrent (~500K ops/s):** **16–32 primary shards** using **CRC16 consistent hashing** across 16,384 slots + **read-from-replica** for skewed hot keys + **AOF \`everysec\`**.
• **1,000,000+ Concurrent (2M+ ops/s):** **Multi-AZ shard pairs (100+ nodes)** with **client-side L1 near-cache** (invalidation pub/sub), **key salting** for celebrity keys, and zero-downtime live slot resharding.`,

  "sd-hld-case-9": `**Database Choice & Schema Boundary:**
Web crawling mixes fast queue scheduling with petabyte-scale immutable document storage — split into 3 purpose-built tiers:
• \`frontier.*\` — URL deduplication & politeness scheduling (RocksDB/Redis + Kafka)
• \`crawl_meta.*\` — durable URL crawl state & SimHash fingerprints (Cassandra/Bigtable)
• \`blob.*\` — compressed HTML & parsed text snapshots (S3 / GCS Object Storage)

**Table A: \`crawl_meta.url_registry\`** (Cassandra / Bigtable — 10B+ rows)
• \`url_hash\` \`BYTEA(16)\` **Partition Key** (MD5/SHA-256 of canonicalized URL)
• \`normalized_url\` \`TEXT\` **NOT NULL**
• \`domain\` \`VARCHAR(255)\` **NOT NULL** (politeness bucket key)
• \`content_simhash\` \`UINT64\` **NULL** (near-duplicate HTML detection)
• \`last_crawled_at\` \`TIMESTAMPTZ\`, \`next_crawl_at\` \`TIMESTAMPTZ\`
• \`http_status\` \`SMALLINT\`, \`etag\` \`VARCHAR(128)\`

**Table B: \`frontier.host_politeness\`** (PostgreSQL / RocksDB per crawler shard)
• \`host_hash\` \`BIGINT\` **PK** (consistent-hashed to 1 owning fetcher)
• \`domain\` \`VARCHAR(255)\` **UNIQUE NOT NULL**
• \`robots_txt_blob\` \`TEXT\` (cached 24h TTL)
• \`crawl_delay_ms\` \`INT\` **NOT NULL DEFAULT 1000**
• \`next_allowed_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table C: \`blob.page_snapshots\`** (S3 / Object Storage + metadata pointer)
• \`snapshot_id\` \`UUID\` **PK**
• \`url_hash\` \`BYTEA(16)\`, \`fetched_at\` \`TIMESTAMPTZ\`
• \`s3_warczst_uri\` \`TEXT\` (WARC bundle, Zstd compressed ~150 KB/page)

**Indexes (exact query justification):**
• **Primary Key on A:** \`(url_hash)\` — O(1) "already seen?" check after Bloom Filter miss.
• **Priority Min-Heap + Per-Host FIFO on B:** pops next eligible domain in O(log H) while strictly obeying \`robots.txt\` rate limits.
• **SimHash LSH Band Index on A:** splits 64-bit fingerprint into 4×16-bit bands to spot near-duplicate boilerplate pages in milliseconds.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~100 pages/s):** Single frontier queue + PostgreSQL + local DNS cache.
• **100,000 Concurrent (~4K pages/s):** **Dedicated async DNS resolver pool** + **Kafka URL Frontier partitioned by \`domain_hash\`** + **Distributed Bloom Filter** (1.2 GB RAM per 1B URLs at 1% FP) + **Cassandra cluster**.
• **1,000,000+ Concurrent (12K+ pages/s, 10B pages/mo):** **Regional crawler fleets** pinned to host hash rings, **WARC batch compaction** to S3/Glacier, and adaptive recrawl scheduler driven by PageRank/change-frequency.`,

  "sd-hld-case-12": `**Database Choice & Schema Boundary:**
Slack/Discord differs from WhatsApp because **history is persistent, searchable, and multi-tenant per workspace**:
• \`chat.*\` — ordered append-only channel & thread messages (ScyllaDB / Cassandra)
• \`workspace.*\` — strongly consistent workspaces, channels, RBAC & unread watermarks (PostgreSQL)
• \`search.*\` — inverted full-text index fed asynchronously via Kafka (OpenSearch / Elasticsearch)

**Table A: \`chat.messages\`** (Cassandra / ScyllaDB — wide-column)
• \`channel_id\` \`UUID\` **Partition Key**
• \`bucket_month\` \`INT\` **Partition Key** (` + "`YYYYMM`" + ` — bounds partition size < 100 MB)
• \`message_id\` \`BIGINT\` **Clustering Key DESC** (Snowflake ID = time-ordered)
• \`thread_root_id\` \`BIGINT\` **NULL** (non-null for thread replies)
• \`sender_id\` \`UUID\`, \`body_md\` \`TEXT\`, \`edited_at\` \`TIMESTAMPTZ\`

**Table B: \`workspace.channels_members\`** (PostgreSQL — ACID RBAC)
• \`workspace_id\` \`UUID\` **NOT NULL** (tenant shard key)
• \`channel_id\` \`UUID\` **PK (composite)**
• \`user_id\` \`UUID\` **PK (composite)**
• \`role\` \`ENUM('OWNER','ADMIN','MEMBER','GUEST')\`
• \`last_read_msg_id\` \`BIGINT\` **NOT NULL** (drives exact unread badge counts)

**Table C: \`search.message_index\`** (OpenSearch — sharded by \`workspace_id\`)
• \`message_id\` \`BIGINT\` **Doc ID**
• \`workspace_id\` \`UUID\` **Routing Key** (keeps every search 100% single-tenant!)
• \`channel_id\` \`UUID\`, \`sender_id\` \`UUID\`, \`body_tokens\` \`TEXT\`

**Indexes (exact query justification):**
• **Composite PK on A:** \`((channel_id, bucket_month), message_id DESC)\` — latest 50 messages load in **1 sequential SSTable read**.
• **Composite PK on B:** \`(channel_id, user_id)\` — instant membership auth check before joining channel sockets or reading history.
• **Routing Key on C:** \`workspace_id\` guarantees strict tenant isolation and fast scoped search.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~500 events/s):** Single PostgreSQL + 2 WebSocket pods + Redis Pub/Sub.
• **100,000 Concurrent (~100K events/s):** Move messages to **Cassandra/ScyllaDB** with monthly buckets + **Kafka event bus** + **OpenSearch** async indexer + **Redis Presence** (with TTL heartbeats).
• **1,000,000+ Concurrent (500K+ events/s):** **Shard PostgreSQL & OpenSearch by \`workspace_id\`**, split mega-workspaces (100K+ members) into dedicated **hot shards**, and suppress typing-indicator writes from disk completely (ephemeral Redis pub/sub only).`,

  "sd-hld-case-18": `**Database Choice & Schema Boundary:**
Cloud file sync strictly separates **tiny ACID file-tree metadata** from **huge immutable content-addressed 4 MB chunks**:
• \`meta.*\` — hierarchical folders, file versions, ACL shares & sync cursors (PostgreSQL / Spanner)
• \`storage.*\` — deduplicated content-addressed 4 MB encrypted blocks (S3 / GCS + local cold tier)
• \`sync.*\` — ordered per-user delta event journal for multi-device catch-up (Kafka / DynamoDB)

**Table A: \`meta.file_nodes\`** (PostgreSQL — workspace tree)
• \`node_id\` \`UUID\` **PK**
• \`workspace_id\` \`UUID\` **NOT NULL** (shard key)
• \`parent_folder_id\` \`UUID\` **NULL**
• \`name\` \`VARCHAR(255)\`, \`node_type\` \`ENUM('FILE','FOLDER')\`
• \`current_version_id\` \`UUID\` **NULL**, \`is_deleted\` \`BOOLEAN\`

**Table B: \`meta.file_versions\`** (PostgreSQL — immutable version manifest)
• \`version_id\` \`UUID\` **PK**
• \`node_id\` \`UUID\` **FK → meta.file_nodes**
• \`chunk_hashes\` \`CHAR(64)[]\` (ordered SHA-256 list of 4 MB blocks)
• \`total_bytes\` \`BIGINT\`, \`rev_seq\` \`BIGINT\` (optimistic conflict vector)
• \`created_by\` \`UUID\`, \`created_at\` \`TIMESTAMPTZ\`

**Table C: \`storage.chunk_refs\`** (DynamoDB / Cassandra — ref-counted dedup index)
• \`sha256_hash\` \`CHAR(64)\` **PK / Partition Key**
• \`s3_object_key\` \`TEXT\` **NOT NULL**
• \`byte_size\` \`INT\`, \`ref_count\` \`BIGINT\` (GC deletes only when \`ref_count == 0\`)

**Indexes (exact query justification):**
• **Unique Partial Index on A:** \`(parent_folder_id, name) WHERE is_deleted = false\` — prevents duplicate sibling filenames in the same folder.
• **Composite Index on B:** \`(node_id, rev_seq DESC)\` — instant version history & conflict check during concurrent laptop edits.
• **Primary Key on C:** \`(sha256_hash)\` — O(1) instant deduplication check before uploading any 4 MB block!

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~50 sync RPS):** Single PostgreSQL + S3 direct presigned PUT/GET.
• **100,000 Concurrent (~30K metadata RPS):** **Read Replicas** + **Redis hot-folder cache** + **DynamoDB/Cassandra \`chunk_refs\`** + **long-poll/WebSocket notification service** waking devices on delta changes.
• **1,000,000+ Concurrent (120K+ metadata RPS, 100+ PB):** **Shard \`meta.*\` by \`workspace_id\`**, serve **binary chunk uploads directly Client ↔ CDN/S3** (never proxy bytes through app servers!), and run async **mark-and-sweep GC** for orphan chunks.`,

  "sd-hld-case-19": `**Database Choice & Schema Boundary:**
Typeahead has a strict **< 50ms keystroke budget** — never query SQL on a keystroke! Separate the **serving path** (read-only immutable Trie snapshots in RAM) from the **aggregation pipeline** (batch/stream counters in OLAP + Kafka):
• \`serving.*\` — precomputed top-K prefix Trie nodes in memory (custom shard / Redis)
• \`analytics.*\` — raw search logs & exponentially-decayed frequency rollups (Kafka → Flink → Cassandra/HDFS)

**Table A: \`serving.trie_prefix_snapshot\`** (In-Memory Shard Snapshot + Disk Backup)
• \`prefix\` \`VARCHAR(50)\` **PK** (lowercase normalized query prefix)
• \`top_k_json\` \`JSONB / Protobuf\` (top 10 ranked suggestions + scores)
• \`locale\` \`CHAR(5)\` (e.g. \`en-IN\`, \`en-US\`)
• \`snapshot_version\` \`BIGINT\` **NOT NULL** (atomic blue-green swap)

**Table B: \`analytics.query_frequency\`** (Cassandra / ClickHouse — rolled up hourly)
• \`locale\` \`CHAR(5)\` **Partition Key**
• \`hour_bucket\` \`DateTime\` **Partition Key**
• \`normalized_query\` \`TEXT\` **Clustering Key**
• \`raw_count\` \`BIGINT\`, \`decayed_score\` \`DOUBLE\` (recency weight)

**Table C: \`moderation.blocklist\`** (PostgreSQL — small, cached in RAM)
• \`term_hash\` \`CHAR(64)\` **PK**
• \`reason\` \`ENUM('NSFW','PII','LEGAL','SPAM')\`
• \`expires_at\` \`TIMESTAMPTZ\` **NULL**

**Indexes (exact query justification):**
• **Radix / Compressed Trie in RAM on A:** O(L) lookup where \`L ≤ 50\` chars (~0.2ms, zero disk I/O), storing precomputed \`top_k\` right on each node so no DFS happens at query time.
• **Composite PK on B:** \`((locale, hour_bucket), normalized_query)\` — efficient MapReduce/Flink window aggregation.
• **Bloom / HashSet on C:** O(1) instant filtering of unsafe suggestions during snapshot build.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~500 prefix RPS):** Single in-memory Trie process refreshed hourly from PostgreSQL.
• **100,000 Concurrent (~100K prefix RPS):** **Shard Trie by prefix range** (` + "`a-c`, `d-f`, ..." + ` with hot-letter sub-shards like \`sa-sh\`) + **client-side 100ms debounce** + **Browser/CDN caching** (` + "`Cache-Control: max-age=300`" + `).
• **1,000,000+ Concurrent (300K+ prefix RPS):** **Geo-replicated read-only Trie pods per region**, **dual-speed pipeline** (hourly global snapshot + **Flink 1-min trending overlay** for breaking news spikes), and **blue-green atomic pointer swap** so readers never see partial rebuilds.`,

  "sd-hld-case-20": `**Database Choice & Schema Boundary:**
Ranked ML feeds combine **fast graph lookups**, **precomputed user inboxes**, and **low-latency feature stores**:
• \`content.*\` — immutable post records & engagement counters (Cassandra / Vitess MySQL)
• \`social.*\` — directed follow/connection adjacency graph (Redis / Tao-style sharded MySQL)
• \`ml_features.*\` — real-time user/post embedding & affinity vectors (Feast / Redis / DynamoDB)

**Table A: \`content.posts\`** (Sharded MySQL / Cassandra)
• \`post_id\` \`BIGINT\` **PK** (Snowflake ID — sortable by creation time)
• \`author_id\` \`UUID\` **NOT NULL**
• \`media_refs\` \`JSONB\`, \`text_body\` \`TEXT\`, \`topics\` \`TEXT[]\`
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`social.follow_edges\`** (Sharded MySQL / Graph Store)
• \`follower_id\` \`UUID\` **PK (composite)**
• \`followee_id\` \`UUID\` **PK (composite)**
• \`is_celebrity\` \`BOOLEAN\` (routes to pull-on-read instead of push fan-out)
• \`affinity_score\` \`FLOAT\` (updated nightly by ML batch)

**Table C: \`ml_features.user_feed_cache\`** (Redis Sorted Set + Bloom Filter)
• \`key\` \`feed:{user_id}\` (` + "`ZSET` capped at 800 ranked `post_id`s, score = timestamp/ML rank" + `)
• \`seen_key\` \`seen:{user_id}\` (rotating Bloom Filter / Roaring Bitmap — 7-day dedup)

**Indexes (exact query justification):**
• **Composite Index on A:** \`(author_id, post_id DESC)\` — fast pull-on-read for celebrity accounts during hybrid fan-out.
• **Covering PK on B:** \`(follower_id, followee_id)\` + reverse index \`(followee_id, follower_id)\` — serves both "who I follow" and "who to push to" in O(1) index scan.
• **ZSET Range Scan on C:** \`ZREVRANGE feed:{uid} 0 19\` fetches top 20 candidate IDs in < 2ms.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~300 feed RPS):** Pure pull-on-read SQL JOIN over \`posts\` + \`follow_edges\`.
• **100,000 Concurrent (~35K feed RPS):** **Hybrid Push/Pull** (fan-out-on-write to Redis \`ZSET\` for normal users, pull-on-read for accounts > 50K followers) + **Two-Stage ML Scorer** (lightweight candidate ranker → heavy neural scorer on top 200).
• **1,000,000+ Concurrent (120K+ feed RPS):** **Multi-cluster Redis feed ring**, **Feast/DynamoDB online feature store**, **Kafka → GPU Triton inference fleet** with circuit-breaker fallback to chronological cached feed if ML p99 > 80ms.`,

  "sd-hld-case-21": `**Database Choice & Schema Boundary:**
High-contention ticket drops (Ticketmaster / IRCTC) require **strict ACID uniqueness on seats** combined with an **ultra-fast admission layer** that keeps 99% of stampeding bots out of the DB:
• \`queue.*\` — virtual waiting room FIFO tokens & admission leases (Redis Sorted Set)
• \`booking.*\` — venue/train seats, segment bitmasks & confirmed tickets (PostgreSQL)
• \`billing.*\` — separate PCI payment ledger with idempotency keys

**Table A: \`booking.seat_inventory\`** (PostgreSQL — partitioned by \`event_id\`)
• \`event_id\` \`UUID\` **PK (composite)** (shard key!)
• \`seat_id\` \`INT\` **PK (composite)** (e.g. Row-Col or Coach-Berth)
• \`segment_mask\` \`BIGINT\` **NOT NULL DEFAULT 0** (IRCTC bitmask: 1 bit per route leg!)
• \`status\` \`ENUM('AVAILABLE','HELD','BOOKED')\` **NOT NULL**
• \`hold_expires_at\` \`TIMESTAMPTZ\` **NULL**, \`version\` \`INT\` **NOT NULL**

**Table B: \`booking.orders\`** (PostgreSQL — co-located with seats)
• \`order_id\` \`UUID\` **PK**
• \`event_id\` \`UUID\` **NOT NULL** (co-located shard key)
• \`user_id\` \`UUID\` **NOT NULL**, \`seat_ids\` \`INT[]\`
• \`admission_token\` \`UUID\` **UNIQUE NOT NULL** (proves user passed waiting room)
• \`status\` \`ENUM('PENDING_PAYMENT','CONFIRMED','EXPIRED','REFUNDED')\`

**Table C: \`billing.payments\`** (Separate DB schema / PCI boundary)
• \`payment_id\` \`UUID\` **PK**
• \`order_id\` \`UUID\` **NOT NULL**, \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`amount_cents\` \`BIGINT\` **NOT NULL**, \`status\` \`ENUM('PENDING','CAPTURED','REFUNDED')\`

**Indexes (exact query justification):**
• **Composite PK + Partial Index on A:** \`(event_id, seat_id) WHERE status = 'AVAILABLE'\` — instant live seat-map query + conditional \`UPDATE ... WHERE status='AVAILABLE' AND (segment_mask & :req)=0\` guarantees zero double-booking.
• **Unique Index on B:** \`(admission_token)\` — blocks replay of expired queue passes.
• **BRIN / Composite Index on A:** \`(hold_expires_at) WHERE status = 'HELD'\` — sweeper releases abandoned 10-min holds in O(expired).

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~100 TPS):** Single PostgreSQL primary with \`SELECT FOR UPDATE SKIP LOCKED\`.
• **100,000 Concurrent (~5K TPS):** **CDN-cached static seat-map SVGs** + **Redis Virtual Waiting Room** admitting strictly \`N\` users/sec matching DB write ceiling + **Read Replicas** for live availability.
• **1,000,000+ Concurrent (200K+ spike RPS):** **Hash shard PostgreSQL by \`event_id\`** (so hot Taylor Swift / Tatkal trains sit on isolated dedicated shards!), **Redis atomic Lua soft-holds** before DB commit, and **Kafka outbox** for PDF tickets & refunds.`,

  "sd-hld-case-22": `**Database Choice & Schema Boundary:**
Core banking **never mutates account balances blindly** and **never uses floats**. Use **PostgreSQL / CockroachDB / Spanner** with **strict \`SERIALIZABLE\` isolation** (or deterministic lock ordering) and an **immutable append-only double-entry ledger**:
• \`accounts.*\` — account directory & materialized current balance (guarded by version/check)
• \`ledger.*\` — append-only \`DEBIT + CREDIT\` journal entries (sum of every \`tx_id\` ALWAYS = 0)
• \`clearing.*\` — idempotency, fraud holds & external settlement reconciliation

**Table A: \`ledger.journal_entries\`** (Immutable Append-Only — NO UPDATE / DELETE!)
• \`entry_id\` \`UUID\` **PK**
• \`tx_id\` \`UUID\` **NOT NULL** (pairs Debit leg & Credit leg atomically)
• \`account_id\` \`UUID\` **NOT NULL** (shard key at scale)
• \`direction\` \`ENUM('DEBIT','CREDIT')\` **NOT NULL**
• \`amount_cents\` \`BIGINT\` **NOT NULL CHECK (amount_cents > 0)**
• \`currency\` \`CHAR(3)\`, \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`accounts.balances\`** (Materialized fast-read snapshot)
• \`account_id\` \`UUID\` **PK**
• \`available_cents\` \`BIGINT\` **NOT NULL CHECK (available_cents >= 0)**
• \`pending_hold_cents\` \`BIGINT\` **NOT NULL DEFAULT 0**
• \`currency\` \`CHAR(3)\`, \`version\` \`BIGINT\` **NOT NULL**
• \`is_hot_treasury\` \`BOOLEAN\` (routes to sharded sub-accounts!)

**Table C: \`clearing.transfers\`** (Idempotency & audit state machine)
• \`transfer_id\` \`UUID\` **PK**
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL** (exact-once money movement!)
• \`from_account_id\` \`UUID\`, \`to_account_id\` \`UUID\`, \`amount_cents\` \`BIGINT\`
• \`status\` \`ENUM('INITIATED','POSTED','REVERSED','FAILED')\`

**Indexes (exact query justification):**
• **Composite Index on A:** \`(account_id, created_at DESC)\` — powers bank statement pagination in O(log N + page).
• **Index on A:** \`(tx_id)\` — nightly reconciliation job asserts \`SUM(CREDIT) == SUM(DEBIT)\` per transaction!
• **Unique Index on C:** \`(idempotency_key)\` — eliminates double transfers on client network timeouts/retries.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~200 TPS):** Single synchronous-replicated PostgreSQL primary (\`RPO = 0\`), lock accounts in **ascending \`account_id\` order** to prevent deadlocks.
• **100,000 Concurrent (~5K TPS):** **Monthly \`RANGE\` partitioning** on \`ledger.journal_entries\` + **Hot Treasury Account Splitting** (split 1 merchant/settlement account into **64 sub-buckets** summed asynchronously to eliminate row-lock contention!).
• **1,000,000+ Concurrent (25K+ TPS):** **Spanner / CockroachDB (Raft consensus + TrueTime)** across 3 AZs for zero-data-loss multi-region ACID, **Outbox → Kafka** for SMS/statement/fraud ML, and immutable WORM backup to **S3 Object Lock** (7-year compliance).`,

  "sd-hld-case-23": `**Database Choice & Schema Boundary:**
Omnichannel retail inventory separates **truthful warehouse stock counts** (ACID) from **high-throughput storefront ATP reads** (cached eventual view):
• \`inv.*\` — per-SKU × warehouse stock buckets (` + "`on_hand`, `reserved`, `safety_buffer`" + `)
• \`orders.*\` — soft (cart/TTL) vs hard (paid) reservation leases
• \`audit.*\` — immutable stock-movement ledger for ERP cycle-count reconciliation

**Table A: \`inv.warehouse_stock\`** (PostgreSQL — partitioned/sharded by \`sku_id\`)
• \`sku_id\` \`UUID\` **PK (composite)**
• \`warehouse_id\` \`UUID\` **PK (composite)**
• \`on_hand\` \`INT\` **NOT NULL CHECK (on_hand >= 0)**
• \`reserved\` \`INT\` **NOT NULL CHECK (reserved >= 0)**
• \`safety_buffer\` \`INT\` **NOT NULL DEFAULT 0** (` + "`ATP = on_hand - reserved - safety_buffer`" + `)
• \`version\` \`BIGINT\` **NOT NULL**

**Table B: \`orders.reservations\`** (PostgreSQL — soft & hard holds)
• \`reservation_id\` \`UUID\` **PK**
• \`sku_id\` \`UUID\`, \`warehouse_id\` \`UUID\`, \`order_id\` \`UUID\`
• \`qty\` \`INT\` **NOT NULL CHECK (qty > 0)**
• \`kind\` \`ENUM('SOFT_HOLD','HARD_COMMIT','RELEASED','EXPIRED')\`
• \`expires_at\` \`TIMESTAMPTZ\` **NULL** (15-min TTL for soft holds)
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**

**Table C: \`audit.stock_movements\`** (Append-Only Ledger / ClickHouse)
• \`movement_id\` \`UUID\` **PK**
• \`sku_id\` \`UUID\`, \`warehouse_id\` \`UUID\`, \`delta\` \`INT\`
• \`reason\` \`ENUM('RESTOCK','SALE','RETURN','DAMAGE','CYCLE_ADJUST')\`
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Indexes (exact query justification):**
• **Composite PK on A:** \`(sku_id, warehouse_id)\` — atomic conditional update \`SET reserved = reserved + :q WHERE (on_hand - reserved - safety_buffer) >= :q\`.
• **Partial Index on B:** \`(expires_at) WHERE kind = 'SOFT_HOLD'\` — sweeper frees abandoned checkout holds in seconds.
• **Unique Index on B:** \`(idempotency_key)\` — prevents double-deduction during checkout retries.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~200 reserve TPS):** Single PostgreSQL primary with optimistic version checks.
• **100,000 Concurrent (~2K reserve TPS, 15K reads/s):** **Redis ATP Read Cache** (short 2–5s TTL + event invalidation on low stock \`< 10\`!) + **Kafka outbox** syncing Search/Storefront badges.
• **1,000,000+ Concurrent (15K+ reserve TPS, 80K reads/s):** **Shard PostgreSQL by \`sku_id\`**, **sub-bucket hot flash-sale SKUs** (split 10,000 units into 32 random sub-rows to cut lock contention 32×!), and **nightly ERP reconciliation** comparing \`audit.stock_movements\` vs physical warehouse scans.`,

  "sd-hld-case-24": `**Database Choice & Schema Boundary:**
Telemetry ingestion is **99.9% sequential writes** — relational DBs collapse immediately here. Route hot logs, time-series metrics, and alert rules to specialized engines:
• \`logs.*\` — compressed inverted/columnar log chunks (ClickHouse / OpenSearch + S3 cold tier)
• \`metrics.*\` — high-compression time-series Gorilla/delta-of-delta store (TimescaleDB / VictoriaMetrics / M3DB)
• \`alerts.*\` — strongly consistent alert rules & incident state (PostgreSQL)

**Table A: \`logs.events\`** (ClickHouse / OpenSearch — partitioned by day + tenant)
• \`tenant_id\` \`UUID\` **Partition Key**
• \`ts\` \`DateTime64(3)\` **Sorting Key**
• \`service\` \`LowCardinality(String)\`, \`env\` \`LowCardinality(String)\`
• \`level\` \`Enum('DEBUG','INFO','WARN','ERROR','FATAL')\`
• \`trace_id\` \`FixedString(32)\`, \`message\` \`String\` (Zstd compressed)

**Table B: \`metrics.series_points\`** (Time-Series DB — 10s raw → 1m / 1h rollups)
• \`series_id\` \`UINT64\` **Hash of \`(metric_name, sorted_tags)\`**
• \`ts_epoch\` \`BIGINT\` **Delta-of-delta encoded**
• \`value\` \`DOUBLE\` **XOR Gorilla compressed** (~1.37 bytes/sample!)
• \`retention_tier\` \`ENUM('RAW_15D','M1_90D','H1_2Y')\`

**Table C: \`alerts.rules\`** (PostgreSQL — small, ACID config)
• \`rule_id\` \`UUID\` **PK**
• \`tenant_id\` \`UUID\`, \`query_promql\` \`TEXT\`, \`threshold\` \`DOUBLE\`
• \`eval_window_sec\` \`INT\`, \`state\` \`ENUM('OK','PENDING','FIRING')\`
• \`pager_channel\` \`JSONB\` (PagerDuty / Slack webhook)

**Indexes (exact query justification):**
• **Inverted / Bloom Skip Index on A:** \`trace_id\` + \`service\` + \`level\` — fetches all logs for 1 slow trace across 200 TB/day in < 500ms without full scan.
• **Composite Key on B:** \`(series_id, ts_epoch)\` — sequential scan for Grafana/dashboard time ranges.
• **Unique Index on C:** \`(tenant_id, rule_id)\` — fast streaming evaluator reload.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~10K logs/s):** FluentBit agents → single OpenSearch node + Prometheus.
• **100,000 Concurrent (~500K logs/s):** **Agent local ring-buffer + backpressure** → **Kafka ingestion cluster** (absorbs incident storms!) → **ClickHouse/OpenSearch hot-warm nodes** + **pre-aggregated 1m/1h downsampling**.
• **1,000,000+ Concurrent (2.5M+ logs/s, 200 TB/day):** **Dynamic tail-based sampling** (keep 100% ERROR/slow traces, 1–5% healthy INFO), **Hot (NVMe 3d) → Warm (SSD 14d) → Cold (S3 Parquet 1y)** tiering, and **Zstd batch compression** (5:1 disk reduction = ~40 TB/day!).`,

  "sd-lld-case-5": `**Database Choice & Schema Boundary:**
Expense splitting is **financial math** — never store floating-point rupee/dollar amounts and never rewrite balances without an audit trail! Keep **normalized immutable expenses** alongside a **transactional materialized group balance ledger** in **PostgreSQL**:
• \`groups.*\` — memberships, permissions & simplified settlement snapshots
• \`ledger.*\` — immutable expenses, individual splits & debt settlements

**Table A: \`ledger.expenses\`** (PostgreSQL — immutable record; edits write reversals)
• \`expense_id\` \`UUID\` **PK**
• \`group_id\` \`UUID\` **NOT NULL** (co-located shard key!)
• \`paid_by_user_id\` \`UUID\` **NOT NULL**
• \`amount_cents\` \`BIGINT\` **NOT NULL CHECK (amount_cents > 0)**
• \`currency\` \`CHAR(3)\`, \`split_type\` \`ENUM('EQUAL','EXACT','PERCENT','SHARE')\`
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**, \`created_at\` \`TIMESTAMPTZ\`

**Table B: \`ledger.expense_splits\`** (exact per-member share)
• \`expense_id\` \`UUID\` **PK (composite) FK → ledger.expenses**
• \`user_id\` \`UUID\` **PK (composite)**
• \`owed_cents\` \`BIGINT\` **NOT NULL CHECK (owed_cents >= 0)**
• \`note\` \`Invariant: SUM(owed_cents) == expense.amount_cents\`

**Table C: \`groups.pairwise_balances\`** (materialized net edge for O(1) reads)
• \`group_id\` \`UUID\` **PK (composite)**
• \`creditor_id\` \`UUID\` **PK (composite)** (` + "`canonically ordered u1 < u2`" + `)
• \`debtor_id\` \`UUID\` **PK (composite)**
• \`net_cents\` \`BIGINT\` **NOT NULL** (signed; updated atomically in same TX as expense!)

**Indexes (exact query justification):**
• **Composite Index on A:** \`(group_id, created_at DESC)\` — fast paginated group activity feed.
• **Composite Index on C:** \`(creditor_id, group_id)\` & \`(debtor_id, group_id)\` — "Total You Owe / Owed to You" home screen in 1 index scan.
• **Unique Index on A:** \`(idempotency_key)\` — prevents duplicate expense creation when users tap Save twice on spotty trip Wi-Fi.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~100 RPS):** Single PostgreSQL primary; compute debt simplification (min-cash-flow heap) on read for groups < 50 members.
• **100,000 Concurrent (~3K RPS):** **Read Replicas** + **Redis cache** for computed simplified debt graphs (invalidated by \`group_id\` version bump) + **async Kafka worker** for push reminders & email summaries.
• **1,000,000+ Concurrent (25K+ spike RPS):** **Horizontal \`HASH\` sharding by \`group_id\`** so every expense + split + balance update stays strictly **100% single-shard ACID** (zero distributed 2PC needed!), with multi-currency FX snapshots frozen at creation time.`,

  "sd-lld-case-14": `**Database Choice & Schema Boundary:**
Car rentals live or die on **preventing overlapping time-range reservations for the exact same physical vehicle**:
• \`fleet.*\` — branches, vehicle specs, physical VIN units & maintenance windows
• \`booking.*\` — reservations using **PostgreSQL \`tstzrange\` + Exclusion Constraint** (impossible to double-book at DB level!)
• \`billing.*\` — deposits, dynamic pricing quotes & late/damage adjustments

**Table A: \`fleet.vehicles\`** (PostgreSQL — physical cars)
• \`vehicle_id\` \`UUID\` **PK**
• \`store_id\` \`UUID\` **NOT NULL** (current pickup branch / shard key)
• \`vin\` \`CHAR(17)\` **UNIQUE NOT NULL**
• \`category\` \`ENUM('COMPACT','SEDAN','SUV','LUXURY','EV')\`
• \`status\` \`ENUM('AVAILABLE','RENTED','MAINTENANCE','IN_TRANSIT')\`
• \`odometer_km\` \`INT\` **NOT NULL**

**Table B: \`booking.reservations\`** (PostgreSQL — overlap-proof interval lock!)
• \`reservation_id\` \`UUID\` **PK**
• \`vehicle_id\` \`UUID\` **FK → fleet.vehicles**
• \`user_id\` \`UUID\` **NOT NULL**, \`pickup_store_id\` \`UUID\`, \`return_store_id\` \`UUID\`
• \`rental_window\` \`TSTZRANGE\` **NOT NULL** (e.g. \`[2026-12-24 10:00, 2026-12-27 10:00)\`)
• \`total_cents\` \`BIGINT\` **NOT NULL**, \`status\` \`ENUM('HELD','CONFIRMED','PICKED_UP','RETURNED','CANCELLED')\`

**Table C: \`billing.invoices\`** (separate PCI/audit schema)
• \`invoice_id\` \`UUID\` **PK**
• \`reservation_id\` \`UUID\` **NOT NULL**, \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`base_cents\`, \`deposit_cents\`, \`late_fee_cents\`, \`damage_cents\` \`BIGINT\`
• \`status\` \`ENUM('PREAUTH','CAPTURED','REFUNDED')\`

**Indexes (exact query justification):**
• **GiST Exclusion Constraint on B (crown jewel!):** \`EXCLUDE USING gist (vehicle_id WITH =, rental_window WITH &&) WHERE (status IN ('HELD','CONFIRMED','PICKED_UP'))\` — the database engine itself **physically rejects overlapping bookings** even under race conditions!
• **Composite Index on A:** \`(store_id, category, status)\` — fast branch catalog search.
• **Partial Index on B:** \`(rental_window) WHERE status = 'HELD'\` — releases expired 10-min checkout holds automatically.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~200 RPS):** Single PostgreSQL primary with GiST exclusion constraint.
• **100,000 Concurrent (~5K search RPS):** **Elasticsearch / OpenSearch** for geo-radius branch search + **Read Replicas** + **Redis** caching category price quotes & daily availability bitmaps.
• **1,000,000+ Concurrent (30K+ holiday RPS):** **Regional/City sharding by \`pickup_store_id\`** (keep vehicle + branch bookings co-located; use outbox events for rare one-way cross-city drop-offs) + **S3 + CDN** for vehicle photos & damage inspection reports.`,

  "sd-lld-case-16": `**Database Choice & Schema Boundary:**
Unlike cars (individual VINs), hotels sell **pooled inventory by \`(hotel_id, room_type_id, stay_date)\`** — never lock individual room numbers during checkout! Split search/catalog from **per-night atomic inventory**:
• \`inventory.*\` — exact available count per room-type × calendar night (PostgreSQL / MySQL)
• \`booking.*\` — reservations, guest allocations & cancellation policy snapshots
• \`search.*\` — geo, amenities, star rating & cached starting rates (OpenSearch + Redis)

**Table A: \`inventory.room_night_inventory\`** (PostgreSQL — overbooking-proof!)
• \`hotel_id\` \`UUID\` **PK (composite)** (shard key!)
• \`room_type_id\` \`UUID\` **PK (composite)**
• \`stay_date\` \`DATE\` **PK (composite)** (1 row per night of stay!)
• \`total_rooms\` \`INT\` **NOT NULL**
• \`booked_rooms\` \`INT\` **NOT NULL CHECK (booked_rooms <= total_rooms)**
• \`nightly_rate_cents\` \`BIGINT\` **NOT NULL**, \`version\` \`INT\` **NOT NULL**

**Table B: \`booking.reservations\`** (PostgreSQL — co-located with hotel)
• \`reservation_id\` \`UUID\` **PK**
• \`hotel_id\` \`UUID\` **NOT NULL** (co-located shard key)
• \`room_type_id\` \`UUID\`, \`user_id\` \`UUID\`
• \`check_in\` \`DATE\`, \`check_out\` \`DATE\` (nights = \`[check_in, check_out)\`)
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`status\` \`ENUM('PENDING','CONFIRMED','CHECKED_IN','CANCELLED')\`

**Table C: \`booking.rate_policy_snapshots\`** (immutable snapshot at booking time)
• \`snapshot_id\` \`UUID\` **PK**
• \`reservation_id\` \`UUID\` **UNIQUE FK**
• \`free_cancel_until\` \`TIMESTAMPTZ\`, \`penalty_pct\` \`SMALLINT\`
• \`tax_breakdown_json\` \`JSONB\` (never recalculate old invoices from live prices!)

**Indexes (exact query justification):**
• **Composite PK on A:** \`(hotel_id, room_type_id, stay_date)\` — reserves a 4-night stay with 1 atomic conditional \`UPDATE ... WHERE booked_rooms + :qty <= total_rooms\` ordered by \`stay_date ASC\` (zero deadlocks!).
• **Composite Index on B:** \`(user_id, check_in DESC)\` — instant "My Trips" history.
• **Unique Index on B:** \`(idempotency_key)\` — blocks double-bookings when payment gateway retries.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~500 RPS):** Single PostgreSQL primary + basic SQL search.
• **100,000 Concurrent (~15K search RPS):** **OpenSearch + Redis** absorbing 95% browse traffic (5-min rate cache; authoritative DB check only at checkout) + **Read Replicas** + **Kafka** pushing availability updates to OTAs (Booking/Expedia).
• **1,000,000+ Concurrent (80K+ holiday RPS):** **Horizontal shard PostgreSQL by \`hotel_id\`** (every multi-night atomic update stays 100% single-shard!), **yearly partitioning** of \`room_night_inventory\` by \`stay_date\`, and **Saga compensation** releasing nights if payment capture fails.`,
};
