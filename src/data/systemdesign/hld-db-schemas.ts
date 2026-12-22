/**
 * Principal Architect–grade vertical database schema designs for System Design problems.
 * Format:
 * - Database & Schema Boundary (same DB with logical schemas vs separate service DBs)
 * - Vertical Table Definitions (Table A, Table B, Table C...) with PK/FK & constraints
 * - Vertical Index Strategy (exact columns + query rationale)
 * - Partitioning, Sharding & 1K -> 100K -> 1M+ Evolution
 */
export const hldDbSchemaUpgrades: Record<string, string> = {
  "sd-lld-case-1": `**Database Choice & Schema Boundary:**
Use **PostgreSQL** (strict ACID transactions guarantee zero double-booking and accurate billing). Keep two **logical schemas** inside the same cluster at launch so you get atomic cross-table transactions today AND a clean microservice split later:
• \`parking.*\` — physical capacity & active occupancy (owned by Parking Service)
• \`billing.*\` — immutable money ledger & receipts (owned by Payment Service)

**Table A: \`parking.parking_spots\`** (physical slots per garage)
• \`spot_id\` \`UUID\` **PK**
• \`garage_id\` \`UUID\` **NOT NULL** (tenant / shard key)
• \`floor\` \`SMALLINT\` **NOT NULL**
• \`gate_zone\` \`VARCHAR(16)\` **NOT NULL** (nearest entry gate hint)
• \`spot_type\` \`ENUM('BIKE','COMPACT','LARGE','EV')\` **NOT NULL**
• \`status\` \`ENUM('FREE','OCCUPIED','MAINTENANCE')\` **NOT NULL**
• \`version\` \`INT\` **NOT NULL DEFAULT 0** (optimistic lock against concurrent gates)

**Table B: \`parking.tickets\`** (active & historical sessions)
• \`ticket_id\` \`UUID\` **PK**
• \`garage_id\` \`UUID\` **NOT NULL** (co-located shard key)
• \`spot_id\` \`UUID\` **FK → parking.parking_spots(spot_id)**
• \`plate_no\` \`VARCHAR(20)\` **NOT NULL**
• \`entry_time\` \`TIMESTAMPTZ\` **NOT NULL**
• \`exit_time\` \`TIMESTAMPTZ\` **NULL**
• \`status\` \`ENUM('ACTIVE','PAID','LOST_RESOLVED')\` **NOT NULL**
• \`amount_cents\` \`BIGINT\` **NULL** (always integer minor units, never float)

**Table C: \`billing.payments\`** (separate schema for PCI/audit boundary)
• \`payment_id\` \`UUID\` **PK**
• \`ticket_id\` \`UUID\` **NOT NULL** (logical FK to \`parking.tickets\`)
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL** (prevents double-charge on gate retry)
• \`method\` \`ENUM('UPI','CARD','FASTAG','CASH')\` **NOT NULL**
• \`amount_cents\` \`BIGINT\` **NOT NULL**
• \`status\` \`ENUM('PENDING','CAPTURED','FAILED')\` **NOT NULL**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL DEFAULT now()**

**Indexes (exact query justification):**
• **Partial Unique Index on A:** \`UNIQUE (spot_id) WHERE status = 'OCCUPIED'\` — DB itself makes double-booking physically impossible.
• **Composite Partial Index on B:** \`(garage_id, plate_no) WHERE status = 'ACTIVE'\` — sub-millisecond lost-ticket lookup across active parkers only (tiny index even with 100M old rows).
• **Composite Index on B:** \`(garage_id, entry_time DESC)\` — powers live garage occupancy dashboards and reconciliation.
• **Unique Index on C:** \`(idempotency_key)\` — blocks duplicate charges when gate terminals retry on flaky 4G.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~50 RPS):** Single PostgreSQL primary + local B-Tree indexes. No sharding, no replicas needed.
• **100,000 Concurrent (~5K RPS):** Add **1–2 Read Replicas** for availability dashboards + **Redis \`ZSET\`** per gate for O(log S) nearest-spot pops + **monthly \`RANGE\` partitioning** on \`parking.tickets\` and \`billing.payments\` by \`entry_time\` / \`created_at\` (fast partition drop/archive).
• **1,000,000+ Concurrent (15K+ RPS):** **Horizontal \`HASH\` sharding by \`garage_id\`** (Citus / Vitess / app shard router). Every garage's spot allocation and ticket writes stay 100% single-shard — zero cross-shard joins! Split \`billing.*\` into its own database cluster + Kafka outbox sync, and archive closed tickets > 12 months to **S3 Parquet**.`,

  "sd-hld-case-1": `**Database Choice & Schema Boundary:**
Single-key lookups (\`short_code → long_url\`) with zero relational joins make a wide-column / KV NoSQL store (**DynamoDB / Cassandra**) ideal for the hot redirect mapping, while **PostgreSQL** (separate \`accounts.*\` schema) owns user accounts & billing.

**Table A: \`core.urls\`** (DynamoDB / Cassandra — hot read/write path)
• \`short_code\` \`VARCHAR(10)\` **PK / Partition Key** (Base62 encoded)
• \`long_url\` \`TEXT\` **NOT NULL**
• \`user_id\` \`UUID\` **NULL** (nullable for anonymous links)
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**
• \`expires_at\` \`TIMESTAMPTZ\` **NULL** (native TTL auto-deletion)
• \`is_active\` \`BOOLEAN\` **NOT NULL DEFAULT true**

**Table B: \`accounts.users\`** (PostgreSQL — relational schema)
• \`user_id\` \`UUID\` **PK**
• \`email\` \`VARCHAR(255)\` **UNIQUE NOT NULL**
• \`plan_tier\` \`ENUM('FREE','PRO','ENTERPRISE')\` **NOT NULL**
• \`monthly_quota\` \`INT\` **NOT NULL**

**Table C: \`analytics.click_events\`** (ClickHouse / OLAP — never mix with OLTP!)
• \`short_code\` \`VARCHAR(10)\`
• \`clicked_at\` \`DateTime\`
• \`country\`, \`device_type\`, \`referrer\`

**Indexes:**
• **Primary Key on A:** \`(short_code)\` — O(1) direct shard lookup for redirects.
• **GSI / Secondary Index on A:** \`(user_id, created_at DESC)\` — powers a user's "My Links" dashboard without scanning the cluster.
• **Unique Index on B:** \`(email)\` — login and duplicate-account guard.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~20 RPS):** Single PostgreSQL table for both \`urls\` and \`users\` is plenty.
• **100,000 Concurrent (~10K RPS):** Introduce **Redis Cache-Aside** (80/20 rule serves hot links from RAM) + **Bloom Filter** to reject random 404 bot scans + **Read Replicas**.
• **1,000,000+ Concurrent (100K+ RPS):** **Consistent-hash shard \`core.urls\` by \`short_code\`** (zero cross-shard queries) + **Global CDN edge caching** for viral links + **Kafka → ClickHouse** pipeline for click telemetry.`,

  "sd-hld-case-11": `**Database Choice & Schema Boundary:**
Separate storage by access pattern instead of forcing chat into one DB:
• **Cassandra / ScyllaDB (\`messaging.*\`)** — massive write-heavy append-only transient inbox & group metadata.
• **PostgreSQL (\`identity.*\`)** — strongly consistent user profiles, phone verification & contact directory.

**Table A: \`messaging.undelivered_inbox\`** (Cassandra — ephemeral until ACK)
• \`recipient_id\` \`UUID\` **Partition Key**
• \`device_id\` \`SMALLINT\` **Partition Key** (multi-device support)
• \`msg_id\` \`TIMEUUID\` **Clustering Key ASC** (exact chronological order)
• \`sender_id\` \`UUID\` **NOT NULL**
• \`ciphertext\` \`BLOB\` **NOT NULL** (E2EE Signal payload — server cannot read)
• \`ttl\` **30 days** (auto-purged on delivery ACK or expiry)

**Table B: \`messaging.groups\`** (Cassandra)
• \`group_id\` \`UUID\` **Partition Key**
• \`member_id\` \`UUID\` **Clustering Key** (capped at 512–1024 members)
• \`role\` \`ENUM('ADMIN','MEMBER')\`
• \`joined_at\` \`TIMESTAMPTZ\`

**Table C: \`identity.users\`** (PostgreSQL)
• \`user_id\` \`UUID\` **PK**
• \`phone_e164\` \`VARCHAR(20)\` **UNIQUE NOT NULL**
• \`public_identity_key\` \`BYTEA\` **NOT NULL**
• \`last_seen_at\` \`TIMESTAMPTZ\`

**Indexes:**
• **Composite PK on A:** \`((recipient_id, device_id), msg_id ASC)\` — fetches all queued messages for a reconnecting phone in **1 sequential disk read**.
• **Unique Index on C:** \`(phone_e164)\` — instant contact discovery and login.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~50 msg/s):** 1–2 WebSocket nodes + single PostgreSQL primary.
• **100,000 Concurrent (~15K msg/s):** Add **Redis Session Registry** (\`userId → gatewayPodId\`) + **Kafka** cross-node message routing + **Cassandra 3-node cluster**.
• **1,000,000+ Concurrent (1M+ msg/s):** **Shard Cassandra by \`(recipient_id, device_id)\`**, keep **S3 + CDN** strictly for E2EE media blobs (never store photos in Cassandra!), and cap group fan-out via async Kafka workers.`,

  "sd-hld-case-13": `**Database Choice & Schema Boundary:**
Split metadata from graph edges and blob storage:
• **PostgreSQL (\`social.*\`)** — strongly consistent users, posts & comments.
• **S3 Object Storage + CDN** — raw photos/Reels + HLS video chunks (never inside DB).
• **Redis** — pre-computed home-feed sorted sets (\`ZSET\`).

**Table A: \`social.posts\`**
• \`post_id\` \`BIGINT\` **PK** (Snowflake ID — time-sortable!)
• \`user_id\` \`UUID\` **NOT NULL** (shard key for creator profile grids)
• \`media_url\` \`TEXT\` **NOT NULL** (CDN path, not bytes)
• \`caption\` \`TEXT\`
• \`like_count\` \`INT\` **DEFAULT 0** (updated asynchronously to avoid hot-row locks)
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`social.follows\`** (adjacency graph)
• \`follower_id\` \`UUID\` **PK (part 1)**
• \`followee_id\` \`UUID\` **PK (part 2)**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table C: \`social.likes\`**
• \`post_id\` \`BIGINT\` **PK (part 1)**
• \`user_id\` \`UUID\` **PK (part 2)** (prevents double-likes atomically)
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Indexes:**
• **Composite Index on A:** \`(user_id, post_id DESC)\` — instant cursor pagination on profile pages.
• **Reverse Index on B:** \`(followee_id, follower_id)\` — fast follower lookup during feed fan-out.
• **PK on C:** \`(post_id, user_id)\` — O(1) "did I already like this post?" check.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single PostgreSQL + direct S3 upload.
• **100,000 Concurrent:** Add **CDN edge PoPs** + **Redis feed cache** + **Read Replicas** + **Kafka FFmpeg transcoding workers**.
• **1,000,000+ Concurrent:** **Shard \`posts\` by \`user_id\`** (or Snowflake \`post_id\`), shard \`likes\` by \`post_id\`, and use **hybrid fan-out** (skip push fan-out for celebrities > 100K followers; merge at read time).`,

  "sd-hld-case-14": `**Database Choice & Schema Boundary:**
Use **PostgreSQL** with three clean logical schemas so each team can later split into an independent microservice database:
• \`catalog.*\` — restaurants & menu items (read-heavy)
• \`orders.*\` — customer orders & items (ACID writes)
• \`delivery.*\` — rider assignments & live state

**Table A: \`orders.orders\`**
• \`order_id\` \`UUID\` **PK**
• \`user_id\` \`UUID\` **NOT NULL**
• \`restaurant_id\` \`UUID\` **NOT NULL**
• \`city_id\` \`VARCHAR(16)\` **NOT NULL** (geographic shard key!)
• \`status\` \`ENUM('PLACED','ACCEPTED','PREPARING','PICKED_UP','DELIVERED','CANCELLED')\`
• \`total_cents\` \`BIGINT\` **NOT NULL**
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`catalog.menu_items\`**
• \`item_id\` \`UUID\` **PK**
• \`restaurant_id\` \`UUID\` **FK**
• \`name\` \`VARCHAR(120)\` **NOT NULL**
• \`price_cents\` \`BIGINT\` **NOT NULL**
• \`is_available\` \`BOOLEAN\` **NOT NULL**

**Table C: \`delivery.assignments\`**
• \`assignment_id\` \`UUID\` **PK**
• \`order_id\` \`UUID\` **UNIQUE NOT NULL** (1 active rider per order)
• \`rider_id\` \`UUID\` **NOT NULL**
• \`eta_seconds\` \`INT\`

**Indexes:**
• **Composite Index on A:** \`(user_id, created_at DESC)\` — fast order history.
• **Composite Partial Index on A:** \`(restaurant_id, created_at) WHERE status IN ('PLACED','PREPARING')\` — kitchen live board.
• **Composite Index on B:** \`(restaurant_id, is_available)\` — menu load with zero wasted rows.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent (~30 RPS):** Single PostgreSQL primary with 3 logical schemas.
• **100,000 Concurrent (~10K RPS):** **Redis menu cache** (\`menu:r42 · TTL 60s\`) + **Read Replicas** + **monthly \`RANGE\` partition** on \`orders.orders\` by \`created_at\`.
• **1,000,000+ Concurrent (50K+ RPS peak lunch/dinner):** **Shard \`orders.*\` and \`delivery.*\` by \`city_id\`** (riders, restaurants, and diners rarely cross cities!) + **Redis Geo** for live rider GPS + **Kafka** for order status fan-out.`,

  "sd-hld-case-15": `**Database Choice & Schema Boundary:**
Polyglot persistence matched to workload:
• **PostgreSQL (\`orders.*\`, \`inventory.*\`)** — strict ACID checkout & stock decrement.
• **OpenSearch** — full-text catalog search & faceted filters.
• **DynamoDB (\`cart.*\`)** — ultra-fast key-value shopping carts with TTL.

**Table A: \`inventory.stock\`**
• \`sku_id\` \`UUID\` **PK**
• \`warehouse_id\` \`UUID\` **PK**
• \`available_qty\` \`INT\` **NOT NULL CHECK (available_qty >= 0)**
• \`reserved_qty\` \`INT\` **NOT NULL DEFAULT 0**
• \`version\` \`INT\` **NOT NULL**

**Table B: \`orders.orders\`**
• \`order_id\` \`UUID\` **PK**
• \`user_id\` \`UUID\` **NOT NULL**
• \`status\` \`ENUM('PENDING','CONFIRMED','SHIPPED','CANCELLED')\`
• \`total_cents\` \`BIGINT\` **NOT NULL**
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table C: \`orders.order_items\`**
• \`order_id\` \`UUID\` **FK → orders.orders**
• \`sku_id\` \`UUID\` **NOT NULL**
• \`qty\` \`INT\` **NOT NULL**
• \`unit_price_cents\` \`BIGINT\` **NOT NULL** (snapshot price at checkout!)

**Indexes:**
• **PK on A:** \`(sku_id, warehouse_id)\` — atomic conditional decrement: \`UPDATE inventory.stock SET available_qty = available_qty - :q WHERE sku_id = :s AND available_qty >= :q\`.
• **Composite Index on B:** \`(user_id, created_at DESC)\` — order history cursor pagination.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single PostgreSQL + basic SQL \`ILIKE\`.
• **100,000 Concurrent:** Offload search to **OpenSearch**, cache PDPs in **Redis + CDN**, add **Read Replicas**.
• **1,000,000+ Concurrent:** **Shard \`orders.*\` by \`order_id\`/\`user_id\`**, **shard \`inventory.stock\` by \`sku_id\`** (split hot flash-sale SKUs into virtual buckets), and sync OpenSearch asynchronously via **Kafka + Outbox**.`,

  "sd-hld-case-16": `**Database Choice & Schema Boundary:**
**PostgreSQL** with strict **Serializable / Read-Committed + Double-Entry Ledger** — never trust floating-point math or eventually consistent stores for money!
• \`payments.*\` — charge lifecycle & idempotency
• \`ledger.*\` — immutable append-only double-entry journal (zero \`UPDATE\`/\`DELETE\`)

**Table A: \`payments.charges\`**
• \`charge_id\` \`UUID\` **PK**
• \`merchant_id\` \`UUID\` **NOT NULL** (shard key)
• \`idempotency_key\` \`UUID\` **NOT NULL**
• \`request_hash\` \`CHAR(64)\` **NOT NULL** (reject payload mismatch with \`422\`)
• \`amount_cents\` \`BIGINT\` **NOT NULL**
• \`currency\` \`CHAR(3)\` **NOT NULL**
• \`status\` \`ENUM('INITIATED','AUTHORIZED','CAPTURED','FAILED','REFUNDED')\`
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`ledger.journal_entries\`** (immutable append-only!)
• \`entry_id\` \`UUID\` **PK**
• \`charge_id\` \`UUID\` **NOT NULL**
• \`account_id\` \`UUID\` **NOT NULL** (merchant wallet / fee / escrow)
• \`direction\` \`ENUM('DEBIT','CREDIT')\` **NOT NULL**
• \`amount_cents\` \`BIGINT\` **NOT NULL CHECK (amount_cents > 0)**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table C: \`payments.outbox_events\`** (same ACID commit as charge!)
• \`event_id\` \`UUID\` **PK**
• \`aggregate_id\` \`UUID\` **NOT NULL**
• \`payload\` \`JSONB\` **NOT NULL**
• \`published_at\` \`TIMESTAMPTZ\` **NULL**

**Indexes:**
• **Unique Index on A:** \`UNIQUE (merchant_id, idempotency_key)\` — hard guarantee against duplicate charges.
• **Composite Index on B:** \`(account_id, created_at DESC)\` — fast statement & reconciliation audits.
• **Partial Index on C:** \`(created_at) WHERE published_at IS NULL\` — keeps Debezium/relay polling tiny.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single Multi-AZ synchronous PostgreSQL primary + standby (RPO = 0).
• **100,000 Concurrent:** **PgBouncer** connection pooling + **monthly \`RANGE\` partitioning** on \`ledger.journal_entries\` + async Kafka webhooks.
• **1,000,000+ Concurrent:** **Shard \`payments.*\` & \`ledger.*\` by \`merchant_id\`** (every merchant's debit+credit pair stays single-shard!), archive audit records to **S3 WORM (Object Lock)** for PCI compliance.`,

  "sd-hld-case-17": `**Database Choice & Schema Boundary:**
**PostgreSQL** (strong consistency ensures zero double-booked seats) paired with **Redis** for 7-minute temporary holds.
• \`cinema.*\` — theaters, screens, seats & shows
• \`booking.*\` — seat locks, bookings & payments

**Table A: \`booking.show_seats\`** (1 row per seat per show)
• \`show_id\` \`UUID\` **PK (part 1)** (shard key!)
• \`seat_id\` \`VARCHAR(10)\` **PK (part 2)** (e.g., \`A4\`)
• \`status\` \`ENUM('AVAILABLE','HELD','BOOKED')\` **NOT NULL**
• \`held_by_user\` \`UUID\` **NULL**
• \`hold_expires_at\` \`TIMESTAMPTZ\` **NULL**
• \`version\` \`INT\` **NOT NULL DEFAULT 0**

**Table B: \`booking.bookings\`**
• \`booking_id\` \`UUID\` **PK**
• \`show_id\` \`UUID\` **NOT NULL**
• \`user_id\` \`UUID\` **NOT NULL**
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`total_cents\` \`BIGINT\` **NOT NULL**
• \`status\` \`ENUM('PENDING_PAYMENT','CONFIRMED','EXPIRED','REFUNDED')\`
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Indexes:**
• **PK on A:** \`(show_id, seat_id)\` — exact seat lock check & atomic update.
• **Partial Index on A:** \`(hold_expires_at) WHERE status = 'HELD'\` — background sweeper finds expired holds in milliseconds.
• **Composite Index on B:** \`(user_id, created_at DESC)\` — "My Tickets" history.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single PostgreSQL row-level \`SELECT ... FOR UPDATE\`.
• **100,000 Concurrent:** Add **Redis \`SET NX PX 420000\`** seat-hold layer + **Redis cached seat maps** (5s TTL) + **Virtual Waiting Room** for blockbuster launches.
• **1,000,000+ Concurrent:** **Shard \`booking.*\` strictly by \`show_id\`** (every seat of one movie show lives on 1 shard, zero cross-shard booking locks!) + **Kafka/Delay Queue** for hold expiry & async QR PDF generation.`,

  "sd-hld-case-6": `**Database Choice & Schema Boundary:**
Split ephemeral high-frequency GPS pings from durable trip & billing records:
• **Redis Geo (\`geo:*\`)** — live driver coordinates (overwritten every 4s, never slammed into SQL!)
• **PostgreSQL (\`trips.*\`, \`billing.*\`)** — strongly consistent trip state machine & fares.

**Table A: \`trips.rides\`**
• \`ride_id\` \`UUID\` **PK**
• \`city_id\` \`VARCHAR(16)\` **NOT NULL** (geographic shard key)
• \`rider_id\` \`UUID\` **NOT NULL**
• \`driver_id\` \`UUID\` **NULL** (assigned on accept)
• \`pickup_geohash\` \`VARCHAR(10)\` **NOT NULL**
• \`status\` \`ENUM('REQUESTED','MATCHED','IN_PROGRESS','COMPLETED','CANCELLED')\`
• \`fare_cents\` \`BIGINT\` **NULL**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`billing.receipts\`**
• \`receipt_id\` \`UUID\` **PK**
• \`ride_id\` \`UUID\` **UNIQUE NOT NULL**
• \`idempotency_key\` \`UUID\` **UNIQUE NOT NULL**
• \`amount_cents\` \`BIGINT\` **NOT NULL**

**Indexes:**
• **Composite Index on A:** \`(rider_id, created_at DESC)\` and \`(driver_id, created_at DESC)\` — ride history feeds.
• **Partial Index on A:** \`(city_id, status) WHERE status IN ('REQUESTED','MATCHED','IN_PROGRESS')\` — active dispatch monitoring.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single PostgreSQL + PostGIS/in-memory nearby driver scan.
• **100,000 Concurrent:** Move live driver locations into **Redis Geo** (TTL 30s) + **Read Replicas** for trip history.
• **1,000,000+ Concurrent (500K GPS pings/s):** **Shard \`trips.*\` and Redis Geo strictly by \`city_id\` / S2 cell** + **Kafka → ClickHouse/S3** for historical GPS breadcrumb archives.`,

  "sd-hld-case-4": `**Database Choice & Schema Boundary:**
Store video bytes strictly in **S3 + CDN/OCA edge nodes**; store metadata & watch progress in sharded **PostgreSQL / Vitess** + **Redis**.

**Table A: \`catalog.videos\`**
• \`video_id\` \`BIGINT\` **PK** (Snowflake ID, shard key)
• \`channel_id\` \`UUID\` **NOT NULL**
• \`title\` \`VARCHAR(200)\` **NOT NULL**
• \`manifest_url\` \`TEXT\` **NOT NULL** (HLS/DASH master playlist on CDN)
• \`duration_sec\` \`INT\` **NOT NULL**
• \`status\` \`ENUM('UPLOADING','TRANSCODING','READY','BLOCKED')\`
• \`view_count\` \`BIGINT\` **DEFAULT 0** (batched async increments)

**Table B: \`playback.watch_history\`**
• \`user_id\` \`UUID\` **PK (part 1)**
• \`video_id\` \`BIGINT\` **PK (part 2)**
• \`position_sec\` \`INT\` **NOT NULL** (resume-watch timestamp)
• \`updated_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Indexes:**
• **Composite Index on A:** \`(channel_id, video_id DESC)\` — channel upload feed.
• **Composite Index on B:** \`(user_id, updated_at DESC)\` — "Continue Watching" carousel.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single PostgreSQL + S3 direct links.
• **100,000 Concurrent:** **Global CDN** serves 95%+ of bytes + **Redis** caches video metadata & resume timestamps.
• **1,000,000+ Concurrent (multi-Tbps):** **Shard \`catalog.videos\` by \`video_id\`**, **shard \`watch_history\` by \`user_id\`**, buffer view-count increments through **Kafka → Flink/ClickHouse** (zero hot-row writes!).`,

  "sd-hld-case-10": `**Database Choice & Schema Boundary:**
Separate user preferences (read-heavy) from delivery audit logs (massive write-heavy append):
• **PostgreSQL (\`prefs.*\`)** — templates, opt-out flags & channel rules.
• **Cassandra / ScyllaDB (\`delivery.*\`)** — high-write notification logs & retries.

**Table A: \`prefs.user_preferences\`** (PostgreSQL)
• \`user_id\` \`UUID\` **PK**
• \`email_enabled\`, \`sms_enabled\`, \`push_enabled\` \`BOOLEAN\`
• \`quiet_hours_tz\` \`VARCHAR(40)\`

**Table B: \`delivery.notification_logs\`** (Cassandra)
• \`tenant_id\` \`UUID\` **Partition Key**
• \`notif_id\` \`TIMEUUID\` **Clustering Key DESC**
• \`dedup_key\` \`VARCHAR(100)\` **NOT NULL**
• \`channel\` \`ENUM('OTP','SMS','EMAIL','PUSH')\`
• \`status\` \`ENUM('QUEUED','SENT','DELIVERED','BOUNCED','DLQ')\`

**Indexes:**
• **PK on A:** \`(user_id)\` — cached in Redis (\`TTL 10m\`) on every send.
• **Composite PK on B:** \`(tenant_id, notif_id DESC)\` — fast tenant delivery history & SLA debugging.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Single PostgreSQL + synchronous SMTP/SMS worker.
• **100,000 Concurrent:** **Separate Kafka priority topics** (\`otp\`, \`transactional\`, \`promo\`) + **Redis dedup & rate-limit caps**.
• **1,000,000+ Concurrent:** **Partition Cassandra logs by \`(tenant_id, week_bucket)\`** with TTL auto-expiry + multi-vendor circuit-broken failover (Twilio ↔ SNS).`,

  "sd-hld-case-7": `**Database Choice & Schema Boundary:**
Keep durable tweets in sharded SQL/Vitess (\`tweets.*\`), social graph in sharded adjacency store (\`graph.*\`), and pre-computed home timelines in **Redis Sorted Sets (\`tl:<user_id>\`)**.

**Table A: \`tweets.posts\`**
• \`tweet_id\` \`BIGINT\` **PK** (time-sortable Snowflake ID — shard key!)
• \`author_id\` \`UUID\` **NOT NULL**
• \`body\` \`VARCHAR(280)\` **NOT NULL**
• \`media_ids\` \`TEXT[]\` **NULL**
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`graph.follows\`**
• \`follower_id\` \`UUID\` **PK (part 1)**
• \`followee_id\` \`UUID\` **PK (part 2)**

**Indexes:**
• **Composite Index on A:** \`(author_id, tweet_id DESC)\` — profile timeline cursor pagination.
• **Reverse Index on B:** \`(followee_id, follower_id)\` — push fan-out list lookup.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** SQL \`JOIN\` pull timeline works instantly.
• **100,000 Concurrent:** Add **Redis Home Timeline (\`ZSET\`, cap 800 IDs)** + **Kafka async push fan-out workers**.
• **1,000,000+ Concurrent:** **Shard \`tweets\` by \`tweet_id\`** + **Hybrid Fan-Out** (push normal users to Redis; pull celebrity accounts > 100K followers at read time to eliminate thundering-herd fan-out spikes).`,

  "sd-hld-case-5": `**Database Choice & Schema Boundary:**
Protect **PostgreSQL** from flash-sale spikes by placing **Redis atomic Lua** directly in front of inventory reservation:
• **Redis (\`stock:{sku}\`)** — absorbs 200K+ RPS atomic decrements in RAM.
• **PostgreSQL (\`orders.*\`)** — durable winning orders & payment ledger.

**Table A: \`orders.flash_orders\`**
• \`order_id\` \`UUID\` **PK**
• \`sale_id\` \`UUID\` **NOT NULL**
• \`user_id\` \`UUID\` **NOT NULL**
• \`sku_id\` \`UUID\` **NOT NULL**
• \`status\` \`ENUM('RESERVED','PAID','EXPIRED','CANCELLED')\`
• \`created_at\` \`TIMESTAMPTZ\` **NOT NULL**

**Table B: \`orders.outbox_events\`**
• \`event_id\` \`UUID\` **PK**
• \`order_id\` \`UUID\` **NOT NULL**
• \`published_at\` \`TIMESTAMPTZ\` **NULL**

**Indexes:**
• **Unique Constraint on A:** \`UNIQUE (sale_id, user_id, sku_id)\` — enforces "1 unit per buyer" even under bot floods.
• **Partial Index on B:** \`(created_at) WHERE published_at IS NULL\` — fast CDC outbox relay.

**Traffic Evolution — Partitioning & Sharding:**
• **1,000 Concurrent:** Direct PostgreSQL atomic \`UPDATE stock SET qty = qty - 1 WHERE qty > 0\`.
• **100,000 Concurrent:** Add **Virtual Waiting Room + Rate Limiter** + **Redis Lua stock counter** draining winners into **Kafka**.
• **1,000,000+ Concurrent (200K RPS drop):** Split ultra-hot SKUs across **virtual Redis sub-buckets** (\`sku:phone:0..15\`) and **shard \`orders.*\` by \`order_id\`** so DB commits stay flat and smooth with zero oversell.`,
};
