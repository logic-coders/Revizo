import { ComparisonTable, Question } from "@/types";

function deepConcept(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  data: {
    quickAnswer: string;
    mentalModel: string;
    whyItExists: string;
    whatItIs: string;
    internalWorking: string;
    code: string;
    codeLang: string;
    codeExp: string;
    comparisonTable: ComparisonTable;
    tradeoffs: string;
    usedInProduction: string;
    takeaways: string[];
    related: { title: string; id: string }[];
  }
): Question {
  return {
    id,
    question: title,
    difficulty,
    frequency: 5,
    lastVerified: "2026-12-24",
    questionType: "Concept",
    answer: {
      quickAnswer: data.quickAnswer,
      mentalModel: data.mentalModel,
      whyItExists: data.whyItExists,
      whatItIs: data.whatItIs,
      internalWorking: data.internalWorking,
      codeDemo: {
        language: data.codeLang,
        code: data.code,
        explanation: data.codeExp,
      },
      comparisonTable: data.comparisonTable,
      tradeoffs: data.tradeoffs,
      usedInProduction: data.usedInProduction,
      importantTakeaways: data.takeaways,
      relatedTopics: data.related,
    },
  };
}

/**
 * Deep HLD theory topics added specifically to back technical mechanisms referenced
 * inside System Design practice problems (locking, API contracts, double-entry
 * ledgers, virtual waiting rooms, outbox/saga, and partial/GiST/bitmask indexes).
 */
export const hldDeepConcepts: Question[] = [
  deepConcept(
    "hld-deep-locking",
    "Optimistic vs Pessimistic Concurrent Locking",
    "Hard",
    {
      quickAnswer:
        "**Optimistic locking** assumes conflicts are rare: it reads without holding DB locks and checks a `version` column at `UPDATE` time (`0` rows updated = retry). **Pessimistic locking** assumes conflicts are frequent: it acquires an exclusive row lock (`SELECT ... FOR UPDATE`) before reading so competing transactions wait in line.",
      mentalModel:
        "Optimistic locking is **Google Docs edit conflict detection** (edit freely, reconcile only if someone saved before you). Pessimistic locking is **one physical key to a fitting room** (wait outside until the person inside hands the key back).",
      whyItExists:
        "• Without concurrency control, two requests reading `status = 'FREE'` or `balance = 100` at the same millisecond both succeed and **overwrite each other (lost update / double-booking)**.\n• In Parking Lots, BookMyShow, Banking, and Inventory, silent double-allocation breaks core business correctness.",
      whatItIs:
        "1. **Optimistic Locking (CAS / Version Check):** Every row carries `version INT`. Updates append `WHERE id = :id AND version = :expected` and bump `version = version + 1`. Zero lock wait while user thinks/calls APIs.\n2. **Pessimistic Locking (`SELECT ... FOR UPDATE`):** Database locks target rows inside an open transaction until `COMMIT`/`ROLLBACK`.\n3. **`SKIP LOCKED`:** Variant for job queues and spot pickers — competing workers skip already-locked rows instead of blocking.\n4. **Deterministic Lock Ordering:** When locking multiple rows (e.g., bank transfer `A → B` or booking seats `[A1, A2]`), ALWAYS lock in ascending ID order to make **AB-BA deadlocks mathematically impossible**.",
      internalWorking:
        "1. **Optimistic Step-by-Step:**\n   • Gate 1 and Gate 2 both read `spot_id = F2-C14, status = FREE, version = 7`.\n   • Gate 1 runs `UPDATE parking_spots SET status='OCCUPIED', version=8 WHERE spot_id='F2-C14' AND status='FREE' AND version=7` → **`1 row affected`** (wins!).\n   • Gate 2 runs the same query with `version = 7` → **`0 rows affected`** (stale version!) → app fetches the next free spot and retries.\n2. **Why It Scales Better Than Pessimistic Under HTTP Flows:** Never hold a DB row lock across slow network calls (like UPI/card payment APIs taking 2–5 seconds). Holding locks across external HTTP stalls the entire connection pool!\n3. **DB Guardrail (Defense in Depth):** Always back optimistic locking with a hard DB constraint such as `UNIQUE(spot_id) WHERE status = 'OCCUPIED'` or `CHECK (booked_rooms <= total_rooms)` so even a buggy service cannot corrupt data.",
      code: `-- 1) Optimistic Locking (CAS with version column — best for low/medium contention)
UPDATE parking.parking_spots
SET status = 'OCCUPIED', version = version + 1
WHERE spot_id = $1
  AND status = 'FREE'
  AND version = $2;
-- If affectedRows == 0 -> another gate took it first! Pick next spot & retry (max 3x).

-- 2) Pessimistic Locking with SKIP LOCKED (no blocking on hot seat/job queues)
BEGIN;
SELECT spot_id
FROM parking.parking_spots
WHERE garage_id = $1 AND spot_type = 'COMPACT' AND status = 'FREE'
ORDER BY floor ASC, spot_id ASC
LIMIT 1
FOR UPDATE SKIP LOCKED;

UPDATE parking.parking_spots SET status = 'OCCUPIED' WHERE spot_id = $picked;
COMMIT;

-- 3) Deadlock-Free Multi-Row Lock Ordering (banking / multi-seat checkout)
SELECT account_id, available_cents
FROM accounts.balances
WHERE account_id IN ($1, $2)
ORDER BY account_id ASC   -- CRITICAL: always lock smaller ID first!
FOR UPDATE;`,
      codeLang: "sql",
      codeExp:
        "Use `version` CAS for API flows and low-contention rows, `FOR UPDATE SKIP LOCKED` for FIFO allocation/worker queues, and ascending `ORDER BY` whenever locking multiple rows.",
      comparisonTable: {
        title: "Optimistic vs Pessimistic Locking",
        headers: ["Dimension", "Optimistic Locking", "Pessimistic Locking"],
        rows: [
          ["Best When", "Low/medium contention, read-heavy", "High contention (hot seats/wallets)"],
          ["DB Lock Held", "Only during the final UPDATE (µs)", "From SELECT until COMMIT (ms–s)"],
          ["Conflict Handling", "0 rows affected → retry in app", "Competing TX waits (or skips)"],
          ["Deadlock Risk", "Near zero (single-row CAS)", "Real if lock order isn't sorted"],
          ["Throughput Under Storm", "Drops if retry rate > 30%", "Predictable queue; risk of pool exhaustion"],
        ],
      },
      tradeoffs:
        "• Optimistic locking collapses under **extreme single-row contention** (e.g., 10,000 users clicking seat `A1` cause 9,999 wasted retries).\n• Combine **Redis atomic Lua soft-lock** or **hot-row sub-bucketing** at the front with **PostgreSQL constraints / pessimistic locks** strictly on the narrowed winner path.",
      usedInProduction:
        "Parking Lot spot assignment, BookMyShow / Ticketmaster seat holds, Spring Data JPA `@Version`, Banking balance transfers, E-Commerce inventory deduction, and Hotel multi-night reservations.",
      takeaways: [
        "Optimistic = read freely, verify `version` on write, retry on 0 rows updated.",
        "Pessimistic = `SELECT ... FOR UPDATE`; NEVER hold it across external HTTP calls.",
        "Always sort IDs ascending before locking 2+ rows to prevent AB-BA deadlocks.",
        "Back app-level locking with DB constraints (`UNIQUE` partial index / `CHECK`).",
      ],
      related: [
        { title: "Write Skew & Serializable Snapshot Isolation (SSI)", id: "dist-lock-6" },
        { title: "Distributed Locking (Redis Redlock vs ZooKeeper)", id: "dist-lock-1" },
        { title: "Partial Indexes, GiST Range Exclusion & Bitmask Locking", id: "hld-deep-advanced-sql-indexes" },
      ],
    }
  ),

  deepConcept(
    "hld-deep-api-design",
    "API Design, REST Contracts, Status Codes & Pagination",
    "Medium",
    {
      quickAnswer:
        "An **API** is the **stable contract boundary** between untrusted clients (web, mobile, IoT gates) and your internal databases/services. Proper API design hides internal schema details, enforces **auth, validation, rate limits, and idempotency**, communicates failures deterministically via HTTP status codes, and scales list reads with **cursor pagination**.",
      mentalModel:
        "An API is a **restaurant menu + waiter**: diners order dishes (`POST /orders`), never walk straight into the kitchen fridge (`PostgreSQL`). If the kitchen rearranges ovens (`DB sharding`), the menu stays unchanged.",
      whyItExists:
        "Exposing internal tables directly or returning vague `200 OK { \"success\": false }` errors breaks mobile retries, allows duplicate payments, leaks internal PII/IDs, and forces breaking client updates every time backend tables evolve.",
      whatItIs:
        "1. **Proper Use of an API Boundary:**\n   • **Abstraction:** Clients never know about shard keys, Redis, or Kafka.\n   • **Safety & Validation:** Reject bad inputs (`400`/`422`) and unauthorized calls (`401`/`403`) before touching DBs.\n   • **Retry Safety:** Non-idempotent writes (`POST /payments`, `POST /tickets`) require an `Idempotency-Key` header.\n   • **Traffic Protection:** Return `429 Too Many Requests` + `Retry-After` before DBs saturate.\n2. **Why Each Status Code Exists:** `201 Created` (new resource), `202 Accepted` (async Kafka job queued), `400` (malformed JSON/header), `401` (unauthenticated), `403` (forbidden), `404` (not found), `409 Conflict` (stale version / alias taken / seat already booked), `410 Gone` (expired link/hold), `422` (valid JSON, violated business rule), `429` (rate limit), `503` (transient downstream outage).\n3. **Cursor vs Offset Pagination:** `OFFSET 100000` forces the DB to scan & discard 100,000 rows (`O(N)`) and skips/duplicates items when new rows arrive! **Cursor pagination** (`WHERE id < :last_seen ORDER BY id DESC LIMIT 20`) uses the index directly in **`O(log N)`**.",
      internalWorking:
        "1. **Client Retry Flow With `Idempotency-Key`:** Client sends `POST /v1/payments` with `Idempotency-Key: uuid-123`. If 4G drops before the `201` response arrives, the client safely retries with the **same key**. Server looks up `uuid-123` in DB/Redis → returns the saved `201` receipt instead of charging twice!\n2. **Payload Rules:** Use **integer minor units** (`amountCents: 12000`, never float `120.0`), **ISO-8601 UTC timestamps**, **opaque IDs/cursors**, and **explicit versioning** (`/v1/...`) so older iOS/Android builds never crash.\n3. **Protocol Selection:** Use **REST/HTTPS** for public edge contracts, **gRPC (Protobuf/HTTP2)** for fast typed service-to-service hops, **WebSockets** for bidirectional real-time chat/GPS, and **presigned S3 URLs** for large media/video bytes (never proxy GB files through API pods!).",
      code: `POST /v1/payments/intents HTTP/1.1
Host: api.revizo.app
Authorization: Bearer <jwt>
Idempotency-Key: 9b2f7e8a-4d1c-4c3f-9b5a-11d8a3f90c21
Content-Type: application/json

{ "amountCents": 12000, "currency": "INR", "orderId": "ord_901" }

-- First call succeeds:
HTTP/1.1 201 Created
{ "paymentId": "pay_402", "status": "CAPTURED" }

-- Business conflict (do NOT return 200 or 500!):
HTTP/1.1 409 Conflict
{ "error": "ORDER_ALREADY_PAID", "receiptId": "pay_402" }

-- Cursor pagination (never OFFSET on large feeds!):
GET /v1/orders?cursor=eyJ0cyI6MTc2NjM5MDAwfQ&limit=20
HTTP/1.1 200 OK
{ "items": [...], "nextCursor": "eyJ0cyI6MTc2NjM4MTAwfQ" }`,
      codeLang: "http",
      codeExp:
        "Clear HTTP verbs, exact status codes, integer money units, `Idempotency-Key` headers, and opaque cursor pagination make APIs safe for retries and mobile clients at scale.",
      comparisonTable: {
        title: "HTTP Verbs & Idempotency",
        headers: ["Verb", "Idempotent?", "Typical Use & Key Guard"],
        rows: [
          ["GET", "Yes (Safe)", "Read resources, lists (`cursor`), health checks; cacheable"],
          ["POST", "No (Needs Key!)", "Create ticket/order/payment — ALWAYS require `Idempotency-Key`"],
          ["PUT", "Yes", "Full replacement of resource (e.g., driver GPS coordinate)"],
          ["PATCH", "Usually", "Partial field update with `version` optimistic lock check"],
          ["DELETE", "Yes", "Soft/hard delete returning `204 No Content` or `404`"],
        ],
      },
      tradeoffs:
        "REST JSON is universal and easy to debug, but verbose for 1M msg/s chat or high-frequency microservices — switch internal hot paths to **gRPC/Protobuf** and mobile chat frames to **binary WebSockets** while keeping REST strictly at the public edge.",
      usedInProduction:
        "Stripe API (gold standard for `Idempotency-Key`, error codes, and cursor pagination), Twilio, GitHub REST API, and every multi-client microservice backend.",
      takeaways: [
        "An API is a contract boundary protecting DBs, enforcing auth/rate limits, and hiding storage internals.",
        "Return exact HTTP status codes (`409` conflict, `422` rule error, `429` throttle, `503` retryable).",
        "Never use `OFFSET` pagination on high-growth tables — always use keyset/cursor pagination.",
        "Require `Idempotency-Key` on every state-changing `POST` involving money, tickets, or bookings.",
      ],
      related: [
        { title: "REST vs gRPC vs GraphQL", id: "hld-queue-3" },
        { title: "Idempotent Consumers & Idempotency Keys", id: "hld-queue-4" },
        { title: "API Gateway", id: "hld-atomic-api-gateway" },
      ],
    }
  ),

  deepConcept(
    "hld-deep-double-entry",
    "Double-Entry Immutable Ledger & Hot-Account Sub-Bucketing",
    "Hard",
    {
      quickAnswer:
        "A **Double-Entry Immutable Ledger** never overwrites a balance with `UPDATE balance = balance + 100`. Instead, every money movement appends **at least two immutable journal rows (`DEBIT` + `CREDIT`)** sharing one `tx_id` whose sum ALWAYS equals **`0`** — making silent bugs, lost updates, and fraud mathematically detectable.",
      mentalModel:
        "Like a **pen-and-ink bank passbook**: if you make a mistake, you never erase an old line with white-out — you write a new reversal line underneath so the full audit story stays intact forever.",
      whyItExists:
        "• Mutable `balance` columns lose audit history, drift silently on crashes/retries, and suffer IEEE-754 float bugs (`0.1 + 0.2 = 0.30000000000000004`).\n• On flash sales, crediting **one merchant treasury row** at 5,000 TPS serializes every buyer on a single DB lock.",
      whatItIs:
        "1. **Integer Minor Units:** Store money as **`BIGINT`** cents/paise (`$12.50 = 1250`), NEVER `FLOAT`/`DOUBLE`.\n2. **Zero-Sum Journal Entries:** Every `tx_id` writes balanced `DEBIT` and `CREDIT` legs (`SUM(CREDIT) - SUM(DEBIT) == 0`).\n3. **Immutable Append-Only:** Zero `UPDATE`/`DELETE` on `ledger.journal_entries`; refunds and fixes insert compensating entries.\n4. **Hot-Account Sub-Bucketing (Account Splitting):** Split a hot merchant/settlement account into **`K = 64` sub-accounts** (`mch_amazon#00..#63`). Incoming payments randomly credit one sub-bucket (**64× lower lock contention!**), and payouts sum all 64 buckets asynchronously.",
      internalWorking:
        "1. Transfer ₹1,500 from Alice (`acc_1`) to Bob (`acc_2`) with `Idempotency-Key`:\n   • Check `UNIQUE(idempotency_key)` inside the TX.\n   • Lock `balances` rows for `[acc_1, acc_2]` ordered by `account_id ASC` (`CHECK available_cents >= 0`).\n   • Insert Row 1: `(tx_id, acc_1, DEBIT, 150000)`.\n   • Insert Row 2: `(tx_id, acc_2, CREDIT, 150000)`.\n   • Update materialized snapshot `balances` atomically in the **same DB transaction**.\n2. **Nightly Reconciliation:** Batch job asserts `SUM(CREDIT) == SUM(DEBIT)` per `tx_id`, checks `SUM(journal_entries) == materialized balance`, and matches against bank settlement CSVs.",
      code: `-- Immutable append-only journal (NO UPDATE / DELETE permitted!)
CREATE TABLE ledger.journal_entries (
  entry_id      UUID PRIMARY KEY,
  tx_id         UUID NOT NULL,
  account_id    UUID NOT NULL,
  direction     TEXT CHECK (direction IN ('DEBIT', 'CREDIT')),
  amount_cents  BIGINT NOT NULL CHECK (amount_cents > 0),
  currency      CHAR(3) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Transfer ₹1,500 (150000 paise) in a single ACID transaction:
-- 1. DEBIT Alice  150000  (or random hot-merchant sub-bucket 0..63 on CREDIT!)
-- 2. CREDIT Bob   150000
-- Invariant checked nightly: SUM(CREDIT) == SUM(DEBIT) for every tx_id.`,
      codeLang: "sql",
      codeExp:
        "Always store minor integer units (`BIGINT`), append balanced immutable rows, maintain a fast materialized `balances` table in the same TX, and shard hot treasury accounts across 64 sub-buckets.",
      comparisonTable: {
        title: "Mutable Balance vs Double-Entry Ledger",
        headers: ["Aspect", "Single Mutable Balance", "Double-Entry Immutable Ledger"],
        rows: [
          ["Auditability", "Overwritten — no history", "100% immutable trail (compliance-ready)"],
          ["Bug Detection", "Silent money creation/loss", "Zero-sum invariant catches drift immediately"],
          ["Hot Merchant Scaling", "1 row lock bottlenecks TPS", "64 sub-buckets give 64× write throughput"],
          ["Storage Cost", "Tiny (1 row/user)", "Larger — partition monthly & archive to S3 WORM"],
        ],
      },
      tradeoffs:
        "Double-entry adds extra write rows (`2–4×` storage) and requires periodic partitioning + WORM archival (7-year compliance). That cost is non-negotiable for fintech, payments, banking, wallets, and expense splitting.",
      usedInProduction:
        "Stripe Ledger, Razorpay, Square Books, Uber/Swiggy driver wallets, Splitwise settlements, and core banking platforms.",
      takeaways: [
        "Never use `FLOAT`/`DOUBLE` for money — always `BIGINT` minor units.",
        "Every transaction creates balanced `DEBIT` + `CREDIT` immutable rows (`sum = 0`).",
        "Split hot merchant/treasury accounts into 32–64 sub-buckets to eliminate row-lock storms.",
      ],
      related: [
        { title: "Optimistic vs Pessimistic Concurrent Locking", id: "hld-deep-locking" },
        { title: "Write Skew & Serializable Snapshot Isolation (SSI)", id: "dist-lock-6" },
        { title: "API Design, REST Contracts, Status Codes & Pagination", id: "hld-deep-api-design" },
      ],
    }
  ),

  deepConcept(
    "hld-deep-waiting-room",
    "Virtual Waiting Room & High-Contention Flash Admission",
    "Medium",
    {
      quickAnswer:
        "A **Virtual Waiting Room** protects databases during extreme flash spikes (Taylor Swift tickets, IRCTC Tatkal, Prime Day) by placing excess visitors in a **Redis FIFO queue** at the edge and admitting **strictly `N` users/second** with short-lived signed `X-Admission-Token` passes matching the DB's exact safe write throughput.",
      mentalModel:
        "Like a **velvet-rope queue outside a concert venue**: instead of letting 100,000 fans rush 4 ticket counters at once (crushing the doors), security lets 50 people enter every second so counters stay fast and zero orders fail.",
      whyItExists:
        "Standard rate limiters (`429`) cause frustrated users to smash Refresh, multiplying traffic 5×. During flash drops where **200,000 users chase 10,000 seats**, letting everyone hit PostgreSQL simultaneously creates lock-queue pileup, exhausts connection pools, and crashes the entire site!",
      whatItIs:
        "1. **Admission Control (Different From Rate Limiting):** Rate limiting protects against abusers per IP/user; a Waiting Room shapes **legitimate global demand** to match downstream capacity.\n2. **Redis Sorted Set Queue:** `ZADD queue:{eventId} <unix_ms> <userId>` holds millions of waiting users in tiny RAM (~64 B/user → 2M fans ≈ 128 MB RAM!).\n3. **Signed Admission Pass:** Admitted users receive a 10-min JWT `X-Admission-Token` bound to `user_id + device_id` and marked `UNIQUE` in DB on checkout so passes cannot be shared or replayed.\n4. **Multi-Bucket Hot-SKU Counters:** For single-item flash sales, split `10,000` units across `32` Redis keys (`sku:{id}:b0..b31`) so Lua decrements fan across CPU cores without pinning one shard.",
      internalWorking:
        "1. User hits `POST /queue/{eventId}/join` (gated by Turnstile/CAPTCHA bot check).\n2. Edge places user in `ZSET` and returns `position + estWaitSec`.\n3. Background drainer pops top `K` users/sec (tuned from DB p95 & pool saturation — **adaptive backpressure!**) and mints signed `X-Admission-Token`.\n4. Only requests carrying a valid `X-Admission-Token` can invoke `POST /bookings/hold` — blocking 99% of excess traffic before it ever touches PostgreSQL!\n5. Abandoned holds expire after 5–10 min via TTL sweeper, releasing seats and pulling the next user from the queue.",
      code: `-- Atomic Redis Lua soft-reserve across 1 of 32 hot-SKU sub-buckets:
local key = KEYS[1]          -- e.g. sku:iphone16:bucket_14
local qty = tonumber(ARGV[1])
local avail = tonumber(redis.call('GET', key) or '0')
if avail < qty then
  return -1                  -- try next non-empty bucket or return 409 SOLD_OUT
end
redis.call('DECRBY', key, qty)
return avail - qty           -- winner emits async Kafka -> DB order creation!`,
      codeLang: "lua",
      codeExp:
        "Redis holds both the waiting-room FIFO queue and multi-bucket atomic stock counters so only winning buyers ever touch PostgreSQL.",
      comparisonTable: {
        title: "Rate Limiter vs Virtual Waiting Room",
        headers: ["Goal", "Rate Limiter (429)", "Virtual Waiting Room"],
        rows: [
          ["Protects Against", "Abusive/noisy individual clients", "Legitimate flash crowd spikes"],
          ["User Experience", "Hard error — triggers F5 retry storms", "Shows live queue position & ETA"],
          ["Guarantees Fairness", "No (random retries win)", "Yes (FIFO / randomized drop lottery)"],
          ["DB Load Profile", "Still spiky under global bursts", "Flat, predictable `N` admitted/sec"],
        ],
      },
      tradeoffs:
        "Adds friction and a brief wait screen — **only turn it on dynamically for hot `event_id`s / flash SKUs**, leaving normal everyday catalog browsing completely unqueued.",
      usedInProduction:
        "Ticketmaster Smart Queue, BookMyShow blockbuster drops, IRCTC Tatkal surge control, Nike SNKRS launches, and Flipkart Big Billion Days / Amazon Prime Day.",
      takeaways: [
        "Shape global flash demand to DB write ceiling instead of letting 200K users fight 1 DB lock.",
        "Store the queue in Redis `ZSET` (2M users ≈ 128 MB RAM) and mint signed `X-Admission-Token` passes.",
        "Split single hot-SKU stock counters into 16–32 Redis sub-buckets to avoid single-key bottlenecks.",
      ],
      related: [
        { title: "Load Shedding, Concurrency Limits & Backpressure", id: "dist-resil-2" },
        { title: "Distributed Rate Limiting (Redis & Lua)", id: "dist-lock-5" },
        { title: "Optimistic vs Pessimistic Concurrent Locking", id: "hld-deep-locking" },
      ],
    }
  ),

  deepConcept(
    "hld-deep-outbox-saga",
    "Saga Pattern & Transactional Outbox (CDC)",
    "Hard",
    {
      quickAnswer:
        "In microservices, writing to PostgreSQL AND publishing to Kafka in two separate calls causes **dual-write inconsistency** if the pod crashes in between. The **Transactional Outbox** saves the domain row + event row in **one local ACID transaction**, while a CDC relay (Debezium) streams it reliably to Kafka. **Sagas** chain multi-service transactions using local TXs + **compensating rollback actions** instead of slow 2PC locks.",
      mentalModel:
        "Think of **booking a trip** (Flight + Hotel + Car): instead of holding locks on all three airlines and hotels simultaneously (2PC), you book one by one — and if the hotel fails, you **automatically cancel the flight (compensation)**.",
      whyItExists:
        "Two-Phase Commit (2PC) blocks database locks across slow network calls — if one microservice stalls or crashes, every other service freezes. Conversely, naive fire-and-forget `db.save(); kafka.send();` loses events whenever the network hiccups or container restarts between those two lines!",
      whatItIs:
        "1. **Transactional Outbox:** Add an `outbox_events(id, aggregate_id, event_type, payload, created_at)` table inside the **same DB** as your orders/payments. Both writes commit atomically or roll back together.\n2. **CDC Relay (Debezium):** Tails PostgreSQL WAL / MySQL Binlog (zero DB polling!) and publishes committed outbox rows to Kafka with **at-least-once delivery**.\n3. **Saga Choreography vs Orchestration:** Choreography = services react to Kafka events (decoupled, harder to trace). Orchestration = one central state-machine coordinator drives each step and invokes compensations on failure (easier to debug & audit!).\n4. **Semantic Locks:** Mark in-flight Saga rows `status = 'PENDING_PAYMENT'` so concurrent readers don't treat uncommitted money/orders as final.",
      internalWorking:
        "1. `BEGIN TX`: insert `orders(ord_99, PENDING)` + insert `outbox_events(OrderCreated, ord_99)`. `COMMIT`!\n2. Debezium reads the committed WAL entry and publishes `OrderCreated` to Kafka.\n3. Consumers (Inventory, Payment, Notification) MUST be **idempotent** (dedup `event_id` in Redis/DB) because CDC guarantees **at-least-once**, not exactly-once!\n4. On payment failure, Saga Orchestrator emits `ReleaseInventory` + marks `orders.status = CANCELLED` (**compensating transaction**, never a destructive hard delete).",
      code: `-- Single local ACID transaction — eliminates dual-write bugs forever!
BEGIN;
  INSERT INTO orders (order_id, user_id, status, amount_cents)
  VALUES ('ord_991', 'usr_42', 'PENDING_PAYMENT', 64000);

  INSERT INTO outbox_events (event_id, aggregate_id, topic, payload_json)
  VALUES ('evt_771', 'ord_991', 'orders.events', '{"orderId":"ord_991","total":64000}');
COMMIT;
-- Debezium tails Postgres WAL -> publishes evt_771 to Kafka reliably.`,
      codeLang: "sql",
      codeExp:
        "DB state and event emission succeed or fail together in one ACID commit; Debezium handles durable Kafka delivery without app-level dual-write races.",
      comparisonTable: {
        title: "2PC vs Saga Choreography vs Saga Orchestration",
        headers: ["Dimension", "Two-Phase Commit (2PC)", "Saga Choreography", "Saga Orchestration"],
        rows: [
          ["Coupling / Locks", "Global locks across DBs (slow!)", "Low (event-driven)", "Central coordinator (no global DB locks)"],
          ["Visibility / Debug", "Coordinator lock table", "Hard across 6+ hops", "Easy — 1 explicit state machine"],
          ["Rollback Style", "Native DB abort", "Compensating events", "Orchestrator calls undo endpoints"],
          ["Best Fit", "Same-cluster DB only", "2–3 simple async reactions", "Checkout, Payments, Food Delivery"],
        ],
      },
      tradeoffs:
        "Sagas trade strict global ACID isolation for **high availability & eventual consistency**: you must handle **dirty reads / intermediate states** via explicit statuses (`PENDING`, `RESERVING`) and design every consumer to be **100% idempotent**.",
      usedInProduction:
        "Amazon Checkout, Swiggy/Zomato order fulfillment, Uber trip billing, Razorpay webhooks, and almost every Kafka-backed microservice architecture.",
      takeaways: [
        "Never do `db.save(); kafka.send();` without an Outbox — crashes silently drop events.",
        "Use Orchestrated Sagas for complex multi-step flows (payments, orders, food delivery).",
        "Pair CDC Outbox (at-least-once) with idempotent consumers (`event_id` dedup).",
      ],
      related: [
        { title: "Idempotent Consumers & Idempotency Keys", id: "hld-queue-4" },
        { title: "At-Most-Once, At-Least-Once & Exactly-Once Delivery", id: "hld-queue-2" },
        { title: "Write-Ahead Logging (WAL) & ARIES", id: "dist-search-3" },
      ],
    }
  ),

  deepConcept(
    "hld-deep-advanced-sql-indexes",
    "Partial Indexes, GiST Range Exclusion & Bitmask Locking",
    "Hard",
    {
      quickAnswer:
        "Beyond plain B-Trees, senior database architects use **Partial Indexes** (`WHERE status = 'ACTIVE'`) to shrink index RAM 100×, **GiST Range Exclusion Constraints** (`EXCLUDE USING gist`) to make overlapping date/time bookings physically impossible, and **64-bit `BIGINT` Bitmasks** to lock multi-stop rail/route segments in a single atomic row update.",
      mentalModel:
        "A **Partial Index** is bookmarking only **currently checked-out library books** instead of indexing 50 million returned books. A **GiST Exclusion** is a smart calendar that physically refuses to let two meetings overlap in the same conference room.",
      whyItExists:
        "Indexing 100 million historical `CLOSED` tickets wastes gigabytes of RAM and slows down every `INSERT`. Likewise, checking booking overlaps via app code (`SELECT COUNT(*) ...; INSERT ...`) suffers classic **TOCTOU race conditions** under concurrent holiday bookings!",
      whatItIs:
        "1. **Partial Index (`WHERE` filter):** Indexes ONLY the tiny hot subset (e.g., `status = 'ACTIVE'` or `status = 'OCCUPIED'`). Doubles as a **Partial Unique Index** enforcing `UNIQUE(spot_id) WHERE status = 'OCCUPIED'` while letting the same spot have unlimited historical `PAID` rows!\n2. **Composite Index Leftmost Prefix Rule:** Index `(garage_id, plate_no)` speeds up `WHERE garage_id=?` AND `WHERE garage_id=? AND plate_no=?`, but NOT `WHERE plate_no=?` alone.\n3. **GiST Range Exclusion Constraint:** PostgreSQL `TSTZRANGE` + `EXCLUDE USING gist (vehicle_id WITH =, rental_window WITH &&)` rejects overlapping `[pickup, return)` intervals atomically inside the storage engine.\n4. **Segment Bitmask (`BIGINT`):** For a 40-station train, assign 1 bit per track leg. Booking stations `2 → 5` sets bits `0b011100` (`28`). Check availability in **1 CPU instruction**: `(segment_mask & :req) = 0` — replacing `O(S²)` rows per seat with **8 bytes**!",
      internalWorking:
        "1. **Partial Unique Index Example:** Parking spot `F2-C14` can appear 10,000 times with `status = 'PAID'`, but **at most ONCE** with `status = 'OCCUPIED'`. Two gates racing to insert active tickets trigger a deterministic DB unique-violation error on the loser!\n2. **GiST Overlap Check:** `&&` tests range intersection inside an R-Tree-like bounding tree in `O(log N)` without locking the entire `vehicles` table.\n3. **Bitmask Update (IRCTC / Transit):** Atomic `UPDATE seats SET segment_mask = segment_mask | $req WHERE seat_id = $id AND (segment_mask & $req) = 0` lets Passenger A ride `Mumbai→Pune` and Passenger B ride `Pune→Hyderabad` on the **exact same berth** with zero double-booking!",
      code: `-- 1) Partial Unique Index: prevents active double-booking while keeping history
CREATE UNIQUE INDEX idx_active_spot
  ON parking.parking_spots (spot_id)
  WHERE status = 'OCCUPIED';

-- 2) GiST Range Exclusion: overlap-proof car / meeting-room bookings
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE booking.reservations
  ADD CONSTRAINT no_overlapping_rental
  EXCLUDE USING gist (vehicle_id WITH =, rental_window WITH &&)
  WHERE (status IN ('HELD', 'CONFIRMED', 'PICKED_UP'));

-- 3) Atomic 64-bit Route-Segment Bitmask (rail/bus seat locking)
UPDATE booking.seat_inventory
SET segment_mask = segment_mask | $1
WHERE event_id = $2 AND seat_id = $3
  AND (segment_mask & $1) = 0;`,
      codeLang: "sql",
      codeExp:
        "Move critical correctness invariants directly into PostgreSQL indexes and atomic bitwise checks so race conditions fail safely at the storage boundary.",
      comparisonTable: {
        title: "Specialized DB Correctness Primitives",
        headers: ["Technique", "Problem Solved", "Key Savings / Guarantee"],
        rows: [
          ["Partial Index (`WHERE`)", "Huge historical tables bloat RAM", "10–100× smaller index + active-only uniqueness"],
          ["GiST Exclusion (`&&`)", "Overlapping time-range race conditions", "Atomic overlap rejection inside PG engine"],
          ["64-bit Segment Bitmask", "O(S²) origin-destination seat rows", "100× less storage + single bitwise AND lock"],
          ["Composite Leftmost", "Multi-column hot filter + sort", "Index-only scan without random table lookups"],
        ],
      },
      tradeoffs:
        "GiST indexes have higher write overhead than B-Trees (fine for bookings at 500–5K TPS; avoid on 500K/s raw logs!). Bitmasks cap cleanly at 64 legs per `BIGINT` — use a byte array or `VARBIT` for ultra-long routes.",
      usedInProduction:
        "Parking garages, Car rentals (Zoomcar/Hertz), Meeting room schedulers, IRCTC / Amtrak rail seating, and high-throughput PostgreSQL SaaS platforms.",
      takeaways: [
        "Use `WHERE status = 'ACTIVE'` partial indexes to keep indexes RAM-resident even at 100M+ rows.",
        "Use `EXCLUDE USING gist` instead of `SELECT COUNT(*)` for overlapping time-range bookings.",
        "Use `BIGINT` bitmasks `(mask & req) = 0` to model multi-leg seat availability cleanly.",
      ],
      related: [
        { title: "Database Indexing & Composite Index Rules", id: "hld-atomic-indexing" },
        { title: "Optimistic vs Pessimistic Concurrent Locking", id: "hld-deep-locking" },
        { title: "B+ Trees vs LSM-Tree Storage Engines", id: "hld-db-4" },
      ],
    }
  ),
];
