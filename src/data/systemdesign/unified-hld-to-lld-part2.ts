import { HldToLldPatch } from "./unified-hld-to-lld-part1";

export const hldToLldPart2: Record<string, HldToLldPatch> = {
  "sd-hld-case-13": {
    unifiedHld: {
      functionalRequirements: [
        "Upload photos/Reels, transcode/resize media, view home feed & 24h Stories, and track likes/comments at celebrity scale.",
      ],
      nonFunctionalRequirements: [
        "Fast feed loads (< 200ms), CDN-first media delivery, and sharded engagement counters without hot-row locks.",
      ],
      capacityEstimation:
        "500M DAU, 100M photos/day (~15 TB/day media), 500k+ feed read RPS.",
      birdEyeArchitecture:
        "Media uploads go directly to **S3** -> **Kafka** triggers image/video resizing -> **Hybrid Fan-Out** pushes post IDs to followers' **Redis** feeds -> **Sharded Counters** aggregate likes asynchronously.",
      components: [
        { name: "Media Upload & CDN", responsibility: "Pre-signed S3 uploads, WebP/HLS transcoding, edge delivery." },
        { name: "Hybrid Feed Service", responsibility: "Push for regular users, pull-merge for mega-celebrities." },
        { name: "Sharded Counter Service", responsibility: "Splits viral post like counters across N Redis shards." },
      ],
      communicationAndDataFlow:
        "Upload -> S3 -> Kafka -> Resize -> Post DB + Feed Fan-out -> Reader fetches feed IDs + hydrates CDN URLs.",
      databaseAndSchema:
        "Cassandra/Vitess for `posts`, `follows`, `stories(ttl=24h)`; Redis for feeds and sharded counters.",
      cachingAndMessaging:
        "Multi-CDN for images/Reels; Kafka for fan-out and counter aggregation.",
      scalabilityAndReliability:
        "Sharded counters (`like:{postId}#0..99`) eliminate single-key bottlenecks on viral posts.",
      bottlenecksAndTradeoffs:
        "Updating one SQL row `likes = likes + 1` on a celebrity post causes lock contention; sharded Redis + periodic DB flush solves it.",
      futureImprovements:
        "Reels vector similarity recommendations.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Media & Engagement services run `PostService`, `MediaProcessor`, `ShardedCounter`, and `Story` (with 24h TTL).",
      solidPrinciplesApplied: [
        "SRP: MediaProcessor handles resizing; ShardedCounter handles viral increments.",
        "OCP: Add CarouselPost or ReelPost cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Sharded Counter / Strategy", justification: "Distributes viral writes across N buckets and sums on read." },
        { pattern: "Observer", justification: "Notifies follower feed builders on new posts." },
      ],
      executionFlow:
        "`PostService.like(postId, userId)` -> hashes `userId % shards` -> increments `ShardedCounter` -> `getLikes()` sums shard buckets.",
      extensibilityAndTradeoffs:
        "Sharded counters trade slightly higher read cost (summing K buckets, cached 5s) for 100x write throughput.",
    },
    classDiagram: {
      title: "Instagram Feed & Sharded Counter LLD",
      subtitle: "Click Play to trace PostService -> ShardedCounter -> FeedBuilder",
      designPatterns: ["Strategy", "Observer"],
      classes: [
        {
          name: "PostService",
          stereotype: "class",
          description: "Publishes media posts and delegates viral likes to ShardedCounter.",
          attributes: [{ visibility: "-", name: "counter", type: "ShardedCounter" }],
          methods: [{ visibility: "+", name: "likePost", parameters: "postId: String, userId: String", returnType: "void" }],
        },
        {
          name: "ShardedCounter",
          stereotype: "class",
          description: "Spreads increments across N atomic buckets to avoid hot-key contention.",
          attributes: [{ visibility: "-", name: "shards", type: "int" }],
          methods: [
            { visibility: "+", name: "increment", parameters: "key: String, actorId: String", returnType: "void" },
            { visibility: "+", name: "getTotal", parameters: "key: String", returnType: "long" },
          ],
        },
      ],
      relationships: [
        { from: "PostService", to: "ShardedCounter", type: "aggregation", label: "records likes" },
      ],
    },
    javaCode: {
      code: `public class ShardedCounter {
    private final int numShards;
    private final ConcurrentHashMap<String, AtomicLongArray> counters = new ConcurrentHashMap<>();

    public ShardedCounter(int numShards) { this.numShards = numShards; }

    public void increment(String postId, String userId) {
        AtomicLongArray buckets = counters.computeIfAbsent(postId, k -> new AtomicLongArray(numShards));
        int bucket = Math.floorMod(userId.hashCode(), numShards);
        buckets.incrementAndGet(bucket);
    }

    public long getCount(String postId) {
        AtomicLongArray buckets = counters.get(postId);
        if (buckets == null) return 0;
        long sum = 0;
        for (int i = 0; i < numShards; i++) sum += buckets.get(i);
        return sum;
    }
}`,
      explanation: "ShardedCounter eliminates single-slot CAS contention on viral celebrity posts.",
    },
  },

  "sd-hld-case-14": {
    unifiedHld: {
      functionalRequirements: [
        "Discover nearby restaurants, browse menus, place orders, process payments, and dispatch delivery riders with live GPS tracking.",
      ],
      nonFunctionalRequirements: [
        "Fast geospatial search (< 100ms), reliable order state saga, and real-time rider tracking.",
      ],
      capacityEstimation:
        "5M orders/day (~60 avg / ~500 peak orders/sec), 500k active riders sending GPS every 4s (~125k GPS/sec).",
      birdEyeArchitecture:
        "**Elasticsearch Geo** powers restaurant search; **Order Saga Service** coordinates payment + restaurant acceptance + **Rider Dispatch Engine** (Redis Geo/H3) over **Kafka**.",
      components: [
        { name: "Restaurant & Menu Service", responsibility: "Geospatial discovery and cached menu/pricing." },
        { name: "Order Saga Orchestrator", responsibility: "Manages Payment -> Restaurant -> Rider state transitions." },
        { name: "Rider Dispatch & Tracking", responsibility: "Matches nearest riders and streams live GPS via WSS/SSE." },
      ],
      communicationAndDataFlow:
        "Checkout -> Payment Auth -> OrderCreated (Kafka) -> Restaurant Accepts -> Dispatch locks Rider -> Live GPS stream to customer.",
      databaseAndSchema:
        "PostgreSQL for `orders`, `menus`; Redis Geo for live rider coordinates; Elasticsearch for restaurant discovery.",
      cachingAndMessaging:
        "Redis caches hot menus; Kafka orchestrates order state transitions.",
      scalabilityAndReliability:
        "Partition dispatch & restaurant caches by City / Zone.",
      bottlenecksAndTradeoffs:
        "Synchronous rider matching during checkout blocks HTTP threads; async Kafka dispatch with WSS updates keeps checkout fast.",
      futureImprovements:
        "Batched multi-order delivery routing.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Order & Dispatch services run `OrderService`, `Cart`, `DiscountDecorator`, `OrderStatus` State, and `RiderDispatchStrategy`.",
      solidPrinciplesApplied: [
        "SRP: Cart computes items; DiscountDecorator stacks coupons; RiderDispatchStrategy picks riders.",
        "OCP: Add new coupons or dispatch rules without editing OrderService.",
      ],
      designPatternsUsed: [
        { pattern: "Decorator", justification: "Stacks coupon, surge, and packaging fee modifiers cleanly." },
        { pattern: "Strategy", justification: "NearestRider vs HighestRatedRider dispatch." },
      ],
      executionFlow:
        "`OrderService.placeOrder(cart)` -> applies `DiscountDecorator` -> creates `Order` -> triggers `RiderDispatchStrategy.assign()`.",
      extensibilityAndTradeoffs:
        "Decorator pattern prevents combinatorial explosion of coupon + delivery fee subclasses.",
    },
  },

  "sd-hld-case-15": {
    unifiedHld: {
      functionalRequirements: [
        "Browse/search product catalog, manage shopping cart, reserve multi-warehouse inventory, and complete checkout saga.",
      ],
      nonFunctionalRequirements: [
        "Zero overselling on checkout, < 100ms product search, and 99.99% cart/checkout availability.",
      ],
      capacityEstimation:
        "100M products, 50M DAU, 10M orders/day (~120 avg / ~5k peak TPS).",
      birdEyeArchitecture:
        "**Elasticsearch** serves catalog search; **Redis** holds shopping carts; **Checkout Saga** reserves warehouse stock in **PostgreSQL**, charges **Payment Service**, and emits **Kafka** fulfillment events.",
      components: [
        { name: "Catalog & Search Service", responsibility: "Elasticsearch + CDN product pages." },
        { name: "Cart Service", responsibility: "Low-latency Redis-backed cart with DB sync." },
        { name: "Inventory & Checkout Saga", responsibility: "Soft/hard stock reservation across warehouses." },
      ],
      communicationAndDataFlow:
        "Checkout -> Reserve Warehouse Stock -> Charge Payment -> Confirm Order (or release stock on payment failure).",
      databaseAndSchema:
        "PostgreSQL for `orders`, `inventory(sku, warehouse_id, available, reserved)`; DynamoDB/Redis for `carts`.",
      cachingAndMessaging:
        "CDN + Redis for product pages; Kafka for order fulfillment & email.",
      scalabilityAndReliability:
        "Outbox pattern guarantees order DB commit and Kafka event stay consistent.",
      bottlenecksAndTradeoffs:
        "Two-Phase Commit across Payment & Inventory locks rows too long; Saga + Outbox scales cleanly.",
      futureImprovements:
        "Personalized ML recommendations and 1-click checkout.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Cart & Checkout services run `ShoppingCart`, `Order`, `InventoryReservation`, `PricingDecorator`, and `CheckoutSaga`.",
      solidPrinciplesApplied: [
        "SRP: Cart manages items; InventoryService manages reservations; CheckoutOrchestrator runs saga.",
        "DIP: Payment and Inventory dependencies are injected via interfaces.",
      ],
      designPatternsUsed: [
        { pattern: "Saga / State", justification: "Tracks CREATED -> STOCK_RESERVED -> PAID -> CONFIRMED / COMPENSATED." },
        { pattern: "Strategy", justification: "WarehouseSelectionStrategy picks closest warehouse with stock." },
      ],
      executionFlow:
        "`CheckoutService.checkout(cart)` -> `WarehouseStrategy.reserve()` -> `PaymentGateway.charge()` -> on fail, `compensate()` releases stock.",
      extensibilityAndTradeoffs:
        "Explicit compensation steps keep distributed checkout safe without 2PC.",
    },
    classDiagram: {
      title: "Amazon Checkout & Inventory LLD",
      subtitle: "Click Play to trace CheckoutSaga -> WarehouseInventory -> PaymentGateway",
      designPatterns: ["Strategy", "Saga"],
      classes: [
        {
          name: "CheckoutService",
          stereotype: "class",
          description: "Orchestrates inventory reservation, payment, and compensation.",
          attributes: [
            { visibility: "-", name: "inventory", type: "InventoryService" },
            { visibility: "-", name: "payment", type: "PaymentGateway" },
          ],
          methods: [{ visibility: "+", name: "checkout", parameters: "cart: ShoppingCart", returnType: "Order" }],
        },
        {
          name: "InventoryService",
          stereotype: "interface",
          description: "Reserves and releases SKU quantities across warehouses.",
          attributes: [],
          methods: [
            { visibility: "+", name: "reserve", parameters: "sku: String, qty: int", returnType: "boolean" },
            { visibility: "+", name: "release", parameters: "sku: String, qty: int", returnType: "void" },
          ],
        },
        {
          name: "PaymentGateway",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Executes idempotent payment capture.",
          attributes: [],
          methods: [{ visibility: "+", name: "charge", parameters: "orderId: String, amount: long", returnType: "boolean" }],
        },
      ],
      relationships: [
        { from: "CheckoutService", to: "InventoryService", type: "aggregation", label: "reserves/releases" },
        { from: "CheckoutService", to: "PaymentGateway", type: "aggregation", label: "charges" },
      ],
    },
    javaCode: {
      code: `public class CheckoutService {
    private final InventoryService inventory;
    private final PaymentGateway payment;

    public CheckoutService(InventoryService inventory, PaymentGateway payment) {
        this.inventory = inventory;
        this.payment = payment;
    }

    public boolean checkout(String orderId, String sku, int qty, long amountCents) {
        if (!inventory.reserve(sku, qty)) return false;
        try {
            if (!payment.charge(orderId, amountCents)) {
                inventory.release(sku, qty);
                return false;
            }
            return true;
        } catch (RuntimeException ex) {
            inventory.release(sku, qty);
            throw ex;
        }
    }
}`,
      explanation: "Try-reserve-charge with deterministic compensation guarantees zero leaked stock on payment failure.",
    },
  },

  "sd-hld-case-16": {
    unifiedHld: {
      functionalRequirements: [
        "Tokenize cards in a PCI-DSS vault, process idempotent payments across multiple PSPs, maintain a double-entry ledger, and reconcile settlements.",
      ],
      nonFunctionalRequirements: [
        "Zero double-charges (strict idempotency), immutable double-entry auditability, and 99.999% uptime via multi-PSP failover.",
      ],
      capacityEstimation:
        "50M tx/day (~600 avg / ~10k peak TPS). Immutable ledger grows ~50 GB/day.",
      birdEyeArchitecture:
        "**API Gateway** enforces **Idempotency Keys** (Redis + DB unique constraint) -> **Payment Orchestrator** routes via **Smart PSP Router** (Circuit Breaker) -> **Double-Entry Ledger (PostgreSQL)** + **Async Reconciliation**.",
      components: [
        { name: "PCI Tokenization Vault", responsibility: "Isolates raw PANs and issues scoped tokens." },
        { name: "Smart PSP Router", responsibility: "Routes to Stripe/Adyen/Razorpay with circuit-breaker failover." },
        { name: "Double-Entry Ledger", responsibility: "Records balanced debit/credit entries atomically." },
      ],
      communicationAndDataFlow:
        "`POST /v1/charges` (Idempotency-Key) -> Ledger `PENDING` -> PSP call -> Ledger `CAPTURED` -> Webhook + Kafka reconciliation.",
      databaseAndSchema:
        "PostgreSQL: `payments(id, idempotency_key UNIQUE, amount, status)`, `ledger_entries(tx_id, account_id, debit, credit)`.",
      cachingAndMessaging:
        "Redis caches idempotency states briefly; Kafka drives webhooks and T+1 bank settlement reconciliation.",
      scalabilityAndReliability:
        "Circuit breakers auto-shift traffic when a PSP's success rate drops below 95%.",
      bottlenecksAndTradeoffs:
        "Never store mutable balance columns alone; append-only double-entry rows prevent silent accounting drift.",
      futureImprovements:
        "ML fraud scoring inline before PSP routing.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Payment Orchestrator runs `PaymentService`, `IdempotencyStore`, `PspAdapter` (Adapter + Strategy), and `DoubleEntryLedger`.",
      solidPrinciplesApplied: [
        "SRP: IdempotencyStore guards retries; PspAdapter translates vendor APIs; Ledger records balanced entries.",
        "OCP: Add a new PSP by implementing PspAdapter without touching PaymentService.",
      ],
      designPatternsUsed: [
        { pattern: "Adapter", justification: "Normalizes Stripe, Adyen, and Razorpay SDKs behind PspAdapter." },
        { pattern: "State", justification: "Payment transitions CREATED -> AUTHORIZED -> CAPTURED / FAILED." },
      ],
      executionFlow:
        "`charge(idempotencyKey, req)` -> check `IdempotencyStore` -> `PspRouter.select().charge()` -> `Ledger.recordDoubleEntry()`.",
      extensibilityAndTradeoffs:
        "Adapter pattern isolates external PSP schema changes from core domain logic.",
    },
    classDiagram: {
      title: "Payment Gateway & Ledger LLD",
      subtitle: "Click Play to trace PaymentService -> PspAdapter -> DoubleEntryLedger",
      designPatterns: ["Adapter", "Strategy", "State"],
      classes: [
        {
          name: "PaymentService",
          stereotype: "class",
          description: "Enforces idempotency, invokes PSP, and writes double-entry ledger.",
          attributes: [
            { visibility: "-", name: "psp", type: "PspAdapter" },
            { visibility: "-", name: "ledger", type: "DoubleEntryLedger" },
          ],
          methods: [{ visibility: "+", name: "charge", parameters: "key: String, amount: long", returnType: "PaymentResult" }],
        },
        {
          name: "PspAdapter",
          stereotype: "interface",
          patternTag: "Adapter",
          description: "Unified contract over Stripe / Razorpay / Adyen.",
          attributes: [],
          methods: [{ visibility: "+", name: "executeCharge", parameters: "txId: String, amount: long", returnType: "boolean" }],
        },
        {
          name: "DoubleEntryLedger",
          stereotype: "class",
          description: "Appends balanced debit + credit entries per transaction.",
          attributes: [],
          methods: [{ visibility: "+", name: "post", parameters: "txId: String, fromAcct: String, toAcct: String, amount: long", returnType: "void" }],
        },
      ],
      relationships: [
        { from: "PaymentService", to: "PspAdapter", type: "aggregation", label: "delegates charge" },
        { from: "PaymentService", to: "DoubleEntryLedger", type: "aggregation", label: "records entries" },
      ],
    },
    javaCode: {
      code: `public interface PspAdapter {
    boolean executeCharge(String txId, long amountCents);
}

public class PaymentService {
    private final ConcurrentHashMap<String, Boolean> idempotency = new ConcurrentHashMap<>();
    private final PspAdapter psp;

    public PaymentService(PspAdapter psp) { this.psp = psp; }

    public boolean charge(String idempotencyKey, long amountCents) {
        return idempotency.computeIfAbsent(idempotencyKey, k -> psp.executeCharge(k, amountCents));
    }
}`,
      explanation: "Idempotency key deduplication ensures mobile retries never double-charge a customer.",
    },
  },

  "sd-hld-case-17": {
    unifiedHld: {
      functionalRequirements: [
        "Browse movies/shows/theaters, view live seat maps, temporarily lock seats for 10 minutes, and confirm bookings after payment.",
      ],
      nonFunctionalRequirements: [
        "Zero double-booking of the same seat under flash premiere traffic; automatic seat release on payment timeout.",
      ],
      capacityEstimation:
        "10M MAU, 100k+ concurrent seat-map requests during blockbuster launches.",
      birdEyeArchitecture:
        "**CDN/Redis** caches static movie/theater metadata -> **Seat Lock Service** uses **Redis Distributed Locks (`SET NX EX 600`)** for 10-min holds -> **PostgreSQL** (`version` optimistic lock / `UNIQUE(show_id, seat_id)`) commits final bookings.",
      components: [
        { name: "Catalog & Show Service", responsibility: "Serves movies, theaters, and cached seat layouts." },
        { name: "Seat Lock Service (Redis)", responsibility: "Holds 10-min TTL locks per (showId, seatId)." },
        { name: "Booking & Payment Service", responsibility: "Confirms DB booking atomically and releases lock on fail." },
      ],
      communicationAndDataFlow:
        "Select seats -> Redis `SETNX` 10-min lock -> Checkout Payment -> PostgreSQL `BOOKED` -> release/commit.",
      databaseAndSchema:
        "PostgreSQL: `show_seats(show_id, seat_id, status, booking_id, version)` with unique `(show_id, seat_id)`.",
      cachingAndMessaging:
        "Redis TTL locks + Pub/Sub to push live seat-map updates; Kafka for ticket PDF & email.",
      scalabilityAndReliability:
        "Shard by `city_id` / `show_id`; virtual waiting room protects blockbuster premieres.",
      bottlenecksAndTradeoffs:
        "Long DB row locks during 10-minute user checkout exhaust connection pools; Redis TTL holds keep DB transactions <20ms.",
      futureImprovements:
        "Dynamic seat pricing and group split-pay.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Booking & Seat Lock Services run `BookingController`, `Show`, `ShowSeat`, `SeatLockProvider` (Redis/In-Memory), and `PaymentService`.",
      solidPrinciplesApplied: [
        "SRP: SeatLockProvider manages TTL holds; ShowSeat manages persistent status; BookingService coordinates.",
        "DIP: SeatLockProvider interface swaps InMemory vs Redis cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy / Provider", justification: "SeatLockProvider abstracts Redis vs in-memory locks." },
        { pattern: "State", justification: "ShowSeat transitions AVAILABLE -> LOCKED -> BOOKED." },
      ],
      executionFlow:
        "`lockSeats(user, show, seats)` -> atomic lock check -> `confirmBooking(bookingId)` -> verifies lock owner -> marks `BOOKED`.",
      extensibilityAndTradeoffs:
        "Separating transient `SeatLock` (TTL) from durable `Booking` prevents orphaned DB locks.",
    },
  },

  "sd-hld-case-18": {
    unifiedHld: {
      functionalRequirements: [
        "Upload/download large files, deduplicate 4MB chunks via SHA-256, sync deltas across devices, and resolve edit conflicts.",
      ],
      nonFunctionalRequirements: [
        "99.999999999% file durability, minimal bandwidth via delta chunking, and real-time sync notifications.",
      ],
      capacityEstimation:
        "100M users, 10M DAU, 1B files, ~100 PB blob storage across S3.",
      birdEyeArchitecture:
        "Desktop/mobile **Sync Client** splits files into **4MB chunks**, hashes them (SHA-256), uploads only missing chunks to **S3**, updates **Metadata DB (PostgreSQL/Vitess)**, and notifies other devices via **Long-Poll/WSS Sync Service**.",
      components: [
        { name: "Chunker & Deduplication Client", responsibility: "Splits files into 4MB blocks and skips already-uploaded SHA-256 hashes." },
        { name: "Block Storage (S3)", responsibility: "Stores immutable encrypted content-addressed chunks." },
        { name: "Metadata & Notification Service", responsibility: "Tracks file versions/block-lists and pushes delta alerts." },
      ],
      communicationAndDataFlow:
        "Edit file -> compute chunk hashes -> query `/chunks/exists` -> upload delta chunks to S3 -> commit new `file_version` -> notify devices.",
      databaseAndSchema:
        "PostgreSQL: `files(id, folder_id, name, latest_version)`, `file_versions(file_id, version, chunk_hashes[])`.",
      cachingAndMessaging:
        "Redis caches workspace metadata; Kafka + WSS pushes sync notifications to online devices.",
      scalabilityAndReliability:
        "Content-addressed chunks are immutable, making caching and deduplication trivial.",
      bottlenecksAndTradeoffs:
        "Re-uploading a 2GB file for a 1KB edit wastes bandwidth; 4MB chunking uploads only 1 chunk.",
      futureImprovements:
        "Operational Transformation / CRDTs for live collaborative docs.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Sync Engine runs `FileSyncService`, `Chunker`, `BlockStore`, and `ConflictResolver`.",
      solidPrinciplesApplied: [
        "SRP: Chunker splits bytes; BlockStore stores hashes; ConflictResolver handles version forks.",
        "OCP: Add CompressionFilter or EncryptionFilter in the chunk pipeline.",
      ],
      designPatternsUsed: [
        { pattern: "Composite", justification: "Folder and File implement a unified FileSystemNode." },
        { pattern: "Strategy", justification: "ConflictResolutionStrategy (LastWriteWins vs ForkConflictedCopy)." },
      ],
      executionFlow:
        "`sync(file, baseVersion)` -> `chunker.split()` -> filter missing hashes -> `blockStore.put()` -> `metadata.commit(baseVersion)` (forks copy on conflict).",
      extensibilityAndTradeoffs:
        "Optimistic concurrency check on `baseVersion` prevents silent overwrites.",
    },
    classDiagram: {
      title: "Google Drive Chunking & Sync LLD",
      subtitle: "Click Play to trace FileSyncService -> Chunker -> BlockStore -> MetadataRepo",
      designPatterns: ["Composite", "Strategy"],
      classes: [
        {
          name: "FileSyncService",
          stereotype: "class",
          description: "Orchestrates delta chunk upload and optimistic version commit.",
          attributes: [
            { visibility: "-", name: "chunker", type: "Chunker" },
            { visibility: "-", name: "blockStore", type: "BlockStore" },
          ],
          methods: [{ visibility: "+", name: "uploadVersion", parameters: "fileId: String, bytes: byte[], baseVer: int", returnType: "int" }],
        },
        {
          name: "Chunker",
          stereotype: "class",
          description: "Splits byte streams into 4MB SHA-256 addressed chunks.",
          attributes: [{ visibility: "-", name: "chunkSize", type: "int" }],
          methods: [{ visibility: "+", name: "splitAndHash", parameters: "data: byte[]", returnType: "List<Chunk>" }],
        },
        {
          name: "BlockStore",
          stereotype: "interface",
          description: "Content-addressed blob storage (S3).",
          attributes: [],
          methods: [
            { visibility: "+", name: "exists", parameters: "hash: String", returnType: "boolean" },
            { visibility: "+", name: "put", parameters: "hash: String, data: byte[]", returnType: "void" },
          ],
        },
      ],
      relationships: [
        { from: "FileSyncService", to: "Chunker", type: "aggregation", label: "splits & hashes" },
        { from: "FileSyncService", to: "BlockStore", type: "aggregation", label: "dedups & uploads" },
      ],
    },
    javaCode: {
      code: `public class FileSyncService {
    private final BlockStore blockStore;

    public FileSyncService(BlockStore blockStore) { this.blockStore = blockStore; }

    public List<String> uploadDelta(List<byte[]> chunks, Function<byte[], String> sha256) {
        List<String> hashes = new ArrayList<>();
        for (byte[] chunk : chunks) {
            String hash = sha256.apply(chunk);
            if (!blockStore.exists(hash)) {
                blockStore.put(hash, chunk); // Upload only missing chunks
            }
            hashes.add(hash);
        }
        return hashes;
    }
}`,
      explanation: "Content-addressed deduplication skips uploading unchanged 4MB blocks.",
    },
  },

  "sd-hld-case-19": {
    unifiedHld: {
      functionalRequirements: [
        "Return top-K ranked autocomplete suggestions for every keystroke prefix.",
        "Update suggestion popularity continuously from search logs without slowing reads.",
      ],
      nonFunctionalRequirements: [
        "Sub-50ms p99 end-to-end latency; handle 100k+ QPS across global users.",
      ],
      capacityEstimation:
        "5B searches/day (~60k avg / ~200k peak QPS). Top-K Trie for 100M phrases fits in ~20 GB RAM.",
      birdEyeArchitecture:
        "**Browser Debounce** -> **CDN/Edge** -> **Sharded Trie Query Servers** (each Trie node pre-caches its `topK` list for O(prefix_len) reads) <- **Offline Spark/Flink Aggregator** rebuilds & swaps Trie snapshots hourly.",
      components: [
        { name: "Trie Query Service", responsibility: "Serves precomputed top-K suggestions in O(L) memory lookup." },
        { name: "Query Log Aggregator", responsibility: "Streams search logs via Kafka -> Flink/Spark to recompute weighted frequencies." },
      ],
      communicationAndDataFlow:
        "Keystroke -> Debounce 150ms -> `GET /suggest?q=sys` -> Trie node `s->y->s` returns cached `top10` -> <10ms.",
      databaseAndSchema:
        "In-memory Sharded Trie (partitioned by 1st/2nd char) + S3/RocksDB snapshots.",
      cachingAndMessaging:
        "Browser + CDN cache popular 1–3 char prefixes; Kafka ingests search logs.",
      scalabilityAndReliability:
        "Double-buffered Trie swap: build new Trie offline, atomically swap pointer with zero read pauses.",
      bottlenecksAndTradeoffs:
        "Updating Trie nodes in-place on every search causes lock contention; offline batch/micro-batch rebuild + atomic pointer swap keeps reads lock-free.",
      futureImprovements:
        "Personalized prefix boosting and typo-tolerant fuzzy matching.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each Trie Query Server hosts `AutocompleteTrie`, `TrieNode` (with precomputed `topK`), and `RankingStrategy`.",
      solidPrinciplesApplied: [
        "SRP: TrieNode stores children & topK; AutocompleteService handles prefix lookup & filtering.",
        "OCP: RankingStrategy swaps frequency-only vs recency-decayed scoring.",
      ],
      designPatternsUsed: [
        { pattern: "Trie + Precomputed Cache", justification: "Stores top-K list at every node for O(prefixLength) reads." },
        { pattern: "Snapshot / Double-Buffer", justification: "AtomicReference<AutocompleteTrie> swaps rebuilt tries lock-free." },
      ],
      executionFlow:
        "`suggest(prefix)` -> traverse `TrieNode`s for each char -> return `node.getTopK()` in O(L).",
      extensibilityAndTradeoffs:
        "Precomputing `topK` at every node trades slightly more RAM for O(L) zero-DFS query speed.",
    },
    classDiagram: {
      title: "Search Autocomplete Trie LLD",
      subtitle: "Click Play to trace AutocompleteService -> TrieNode -> TopK Cache",
      designPatterns: ["Trie", "Double-Buffer"],
      classes: [
        {
          name: "AutocompleteService",
          stereotype: "class",
          description: "Serves lock-free prefix queries and swaps rebuilt Trie snapshots.",
          attributes: [{ visibility: "-", name: "activeTrie", type: "AtomicReference<AutocompleteTrie>" }],
          methods: [{ visibility: "+", name: "suggest", parameters: "prefix: String", returnType: "List<String>" }],
        },
        {
          name: "AutocompleteTrie",
          stereotype: "class",
          description: "Prefix tree where each node caches top-K weighted terms.",
          attributes: [{ visibility: "-", name: "root", type: "TrieNode" }],
          methods: [{ visibility: "+", name: "searchPrefix", parameters: "prefix: String", returnType: "List<String>" }],
        },
        {
          name: "TrieNode",
          stereotype: "class",
          description: "Holds child map and precomputed top-K list.",
          attributes: [
            { visibility: "-", name: "children", type: "Map<Character, TrieNode>" },
            { visibility: "-", name: "topK", type: "List<String>" },
          ],
          methods: [{ visibility: "+", name: "getTopK", parameters: "", returnType: "List<String>" }],
        },
      ],
      relationships: [
        { from: "AutocompleteService", to: "AutocompleteTrie", type: "aggregation", label: "queries & swaps" },
        { from: "AutocompleteTrie", to: "TrieNode", type: "composition", label: "root & nodes" },
      ],
    },
    javaCode: {
      code: `public class AutocompleteTrie {
    static class TrieNode {
        final Map<Character, TrieNode> children = new HashMap<>();
        List<String> topK = List.of();
    }

    private final TrieNode root = new TrieNode();

    public List<String> searchPrefix(String prefix) {
        TrieNode cur = root;
        for (char c : prefix.toLowerCase().toCharArray()) {
            cur = cur.children.get(c);
            if (cur == null) return List.of();
        }
        return cur.topK; // O(prefix.length) without DFS!
    }
}`,
      explanation: "Precomputed topK at each TrieNode guarantees O(L) read latency under heavy QPS.",
    },
  },

  "sd-hld-case-20": {
    unifiedHld: {
      functionalRequirements: [
        "Assemble personalized News Feed from connections + out-of-network candidates, score with Two-Stage ML ranking, and deduplicate seen posts.",
      ],
      nonFunctionalRequirements: [
        "Sub-250ms p99 feed generation, fresh updates within seconds, and graceful fallback to chronological if ML times out.",
      ],
      capacityEstimation:
        "300M DAU, 100k+ feed RPS; scores ~1,000 candidates per request down to top 20.",
      birdEyeArchitecture:
        "**Feed Orchestrator** runs **Candidate Generation** (Redis Push + Pull + Graph) -> **Bloom/Redis Seen Filter** -> **Two-Stage ML Ranker** (Lightweight L1 -> Heavy Deep L2) -> **Hydration**.",
      components: [
        { name: "Candidate Generator", responsibility: "Fetches ~1,000 post IDs from follows and interests." },
        { name: "Two-Stage ML Ranker", responsibility: "Prunes 1,000 -> 100 (L1) -> 20 (L2) within 100ms budget." },
        { name: "Seen-Post Filter", responsibility: "Filters already-viewed posts using Redis/Bloom." },
      ],
      communicationAndDataFlow:
        "GetFeed -> Gather Candidates -> Filter Seen -> L1 Rank -> L2 Rank -> Hydrate Post JSON -> Return.",
      databaseAndSchema:
        "Feature Store (Redis/Feast) for user/post embeddings; Cassandra/HBase for posts.",
      cachingAndMessaging:
        "Redis caches ranked feed pages and user features; Kafka logs impressions for online training.",
      scalabilityAndReliability:
        "Strict 100ms timeout on ML Ranker with fallback to heuristic recency sort.",
      bottlenecksAndTradeoffs:
        "Running heavy Deep Neural Net on 5,000 candidates blows latency budget; Two-Stage funnel solves it.",
      futureImprovements:
        "Diversity re-ranking (avoid 5 consecutive posts from same author).",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Feed Orchestrator implements `FeedPipeline`, `CandidateSource`, `RankingStage`, and `PostFilter`.",
      solidPrinciplesApplied: [
        "SRP: CandidateSource fetches, Filter removes seen, Ranker scores.",
        "OCP: Add DiversityFilter or AdInjector without rewriting the pipeline.",
      ],
      designPatternsUsed: [
        { pattern: "Chain of Responsibility / Pipeline", justification: "Candidates -> SeenFilter -> L1Ranker -> L2Ranker -> Hydrator." },
        { pattern: "Strategy", justification: "Pluggable RankingStrategy with HeuristicFallback." },
      ],
      executionFlow:
        "`pipeline.generate(userId)` -> `gatherCandidates()` -> `seenFilter.apply()` -> `ranker.score()` -> `hydrator.hydrate()`.",
      extensibilityAndTradeoffs:
        "Pipeline stages run with strict per-stage deadlines so one slow ML model never hangs the feed.",
    },
    classDiagram: {
      title: "ML News Feed Ranking Pipeline LLD",
      subtitle: "Click Play to trace FeedPipeline -> CandidateSource -> Ranker -> Filter",
      designPatterns: ["Pipeline", "Strategy"],
      classes: [
        {
          name: "FeedPipeline",
          stereotype: "class",
          description: "Coordinates candidate generation, filtering, ranking, and hydration.",
          attributes: [
            { visibility: "-", name: "ranker", type: "RankingStrategy" },
            { visibility: "-", name: "seenFilter", type: "PostFilter" },
          ],
          methods: [{ visibility: "+", name: "buildFeed", parameters: "userId: String", returnType: "List<FeedItem>" }],
        },
        {
          name: "RankingStrategy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Scores candidate posts (ML L1/L2 or Heuristic fallback).",
          attributes: [],
          methods: [{ visibility: "+", name: "rank", parameters: "userId: String, ids: List<Long>", returnType: "List<Long>" }],
        },
        {
          name: "PostFilter",
          stereotype: "interface",
          description: "Removes seen, blocked, or muted posts.",
          attributes: [],
          methods: [{ visibility: "+", name: "filter", parameters: "userId: String, ids: List<Long>", returnType: "List<Long>" }],
        },
      ],
      relationships: [
        { from: "FeedPipeline", to: "PostFilter", type: "aggregation", label: "deduplicates" },
        { from: "FeedPipeline", to: "RankingStrategy", type: "aggregation", label: "scores & orders" },
      ],
    },
    javaCode: {
      code: `public interface RankingStrategy {
    List<Long> rank(String userId, List<Long> candidateIds);
}

public class ResilientFeedPipeline {
    private final RankingStrategy primaryMl;
    private final RankingStrategy fallbackHeuristic;

    public ResilientFeedPipeline(RankingStrategy primaryMl, RankingStrategy fallbackHeuristic) {
        this.primaryMl = primaryMl;
        this.fallbackHeuristic = fallbackHeuristic;
    }

    public List<Long> rankWithFallback(String userId, List<Long> candidates) {
        try {
            return primaryMl.rank(userId, candidates);
        } catch (RuntimeException ex) {
            return fallbackHeuristic.rank(userId, candidates);
        }
    }
}`,
      explanation: "Graceful degradation to heuristic ranking ensures feed availability if ML inference times out.",
    },
  },

  "sd-hld-case-21": {
    unifiedHld: {
      functionalRequirements: [
        "Handle massive flash concert/rail bookings (1M+ users for 50k seats) with Virtual Waiting Room, segment-based rail seat matrix, and zero double-booking.",
      ],
      nonFunctionalRequirements: [
        "Fair FIFO queueing, zero overselling, and graceful backpressure under 1M+ RPS.",
      ],
      capacityEstimation:
        "2M concurrent users, 1M+ RPS at sale open, 50k seats sold in <3 minutes.",
      birdEyeArchitecture:
        "**Edge Virtual Waiting Room** issues signed JWT queue tokens -> **Seat Matrix Service** checks segment bitmasks in **Redis/PostgreSQL** -> **Checkout Saga** confirms payment.",
      components: [
        { name: "Virtual Waiting Room", responsibility: "Meters users into checkout at sustainable DB/Redis rate." },
        { name: "Segment Seat Matrix", responsibility: "Models rail legs (A->B->C) via bitmasks so non-overlapping legs share a seat." },
        { name: "Booking Saga", responsibility: "Holds seat with TTL, charges payment, commits DB." },
      ],
      communicationAndDataFlow:
        "Waiting Room -> Admit Token -> Lock Seat/Segment in Redis -> Payment -> Commit PostgreSQL -> Release Token.",
      databaseAndSchema:
        "PostgreSQL `seat_allocations(train_id, seat_no, occupied_leg_mask INT)` + `bookings`.",
      cachingAndMessaging:
        "Redis holds queue positions and seat locks; Kafka processes ticket generation.",
      scalabilityAndReliability:
        "Edge waiting room shields origin DB from 99% of stampede traffic.",
      bottlenecksAndTradeoffs:
        "Bitmask `(currentMask & requestedMask) == 0` checks multi-station rail availability in one CPU instruction.",
      futureImprovements:
        "Automated waitlist promotion on cancellations.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Seat Matrix Service implements `SeatMatrix`, `SegmentMask`, `QueueAdmissionGate`, and `TicketBookingService`.",
      solidPrinciplesApplied: [
        "SRP: QueueGate controls admission; SeatMatrix manages bitmask conflicts; BookingService handles payment.",
        "OCP: Swap SeatAllocationStrategy cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Bitmask / Flyweight", justification: "Compact integer bitmask checks overlapping rail route segments in O(1)." },
        { pattern: "State", justification: "Booking transitions QUEUED -> LOCKED -> CONFIRMED -> CANCELLED." },
      ],
      executionFlow:
        "`tryLockSegment(seatNo, fromIdx, toIdx)` -> computes `reqMask` -> checks `(seatMask & reqMask) == 0` -> atomically ORs `seatMask |= reqMask`.",
      extensibilityAndTradeoffs:
        "Bitmask segment checks avoid scanning N booking rows per seat.",
    },
    classDiagram: {
      title: "Flash Ticket & Segment Seat Matrix LLD",
      subtitle: "Click Play to trace TicketBookingService -> SegmentSeatMatrix -> Payment",
      designPatterns: ["Bitmask", "State"],
      classes: [
        {
          name: "TicketBookingService",
          stereotype: "class",
          description: "Validates admission token, locks segment seat, and confirms booking.",
          attributes: [{ visibility: "-", name: "matrix", type: "SegmentSeatMatrix" }],
          methods: [{ visibility: "+", name: "bookSegment", parameters: "seatNo: int, from: int, to: int", returnType: "boolean" }],
        },
        {
          name: "SegmentSeatMatrix",
          stereotype: "class",
          description: "Uses bitmasks per seat to allow non-overlapping A->B and B->C bookings.",
          attributes: [{ visibility: "-", name: "seatMasks", type: "AtomicIntegerArray" }],
          methods: [{ visibility: "+", name: "tryReserve", parameters: "seatNo: int, reqMask: int", returnType: "boolean" }],
        },
      ],
      relationships: [
        { from: "TicketBookingService", to: "SegmentSeatMatrix", type: "aggregation", label: "reserves leg" },
      ],
    },
    javaCode: {
      code: `public class SegmentSeatMatrix {
    private final AtomicIntegerArray seatMasks;

    public SegmentSeatMatrix(int totalSeats) {
        this.seatMasks = new AtomicIntegerArray(totalSeats);
    }

    public boolean tryReserve(int seatIdx, int fromStation, int toStation) {
        int reqMask = ((1 << (toStation - fromStation)) - 1) << fromStation;
        while (true) {
            int cur = seatMasks.get(seatIdx);
            if ((cur & reqMask) != 0) return false; // Overlapping leg already booked
            if (seatMasks.compareAndSet(seatIdx, cur, cur | reqMask)) return true;
        }
    }
}`,
      explanation: "Lock-free CAS bitmask reservation supports non-overlapping rail segments in O(1).",
    },
  },

  "sd-hld-case-22": {
    unifiedHld: {
      functionalRequirements: [
        "Execute atomic fund transfers, enforce double-entry accounting, prevent deadlocks on concurrent transfers, and maintain immutable audit logs.",
      ],
      nonFunctionalRequirements: [
        "Zero money creation/loss (ACID `SERIALIZABLE` / ordered locks), idempotency, and zero-loss audit trail.",
      ],
      capacityEstimation:
        "100M accounts, 50M transfers/day (~600 avg / ~5k peak TPS).",
      birdEyeArchitecture:
        "**API Gateway** -> **Transfer Service** (Idempotency Key + Ordered Account Locking `min(from, to)` first) -> **Multi-AZ PostgreSQL** (`SERIALIZABLE` / row locks) -> **Kafka CDC** to Audit & Fraud.",
      components: [
        { name: "Transfer Orchestrator", responsibility: "Validates idempotency and acquires account locks in deterministic ID order." },
        { name: "Double-Entry Ledger DB", responsibility: "Commits balanced DEBIT + CREDIT rows atomically." },
        { name: "Hot Treasury Sub-Account Router", responsibility: "Shards hot merchant/treasury accounts into N sub-accounts." },
      ],
      communicationAndDataFlow:
        "`POST /transfers` -> lock `min(A,B)` then `max(A,B)` -> verify `balance >= amount` -> insert DEBIT + CREDIT -> `COMMIT`.",
      databaseAndSchema:
        "PostgreSQL: `accounts(id, balance_cents)`, `ledger_entries(tx_id, account_id, amount_cents, direction)`.",
      cachingAndMessaging:
        "No write-behind cache on balances; Kafka CDC streams immutable ledger events.",
      scalabilityAndReliability:
        "Shard hot corporate treasury accounts into K sub-accounts to avoid row-lock serialization.",
      bottlenecksAndTradeoffs:
        "Locking `from` then `to` deadlocks when A->B and B->A run concurrently; ordering locks by `accountId` eliminates deadlocks.",
      futureImprovements:
        "Cross-border FX settlement and real-time AML screening.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Transfer Orchestrator runs `TransferService`, `AccountLockOrderer`, `Account`, and `LedgerEntry`.",
      solidPrinciplesApplied: [
        "SRP: Account holds balance; TransferService enforces lock ordering & double-entry.",
        "OCP: Add FeePolicy or LimitValidator cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Command / Transaction", justification: "Encapsulates Transfer(id, from, to, amount) for idempotency & audit." },
        { pattern: "Deterministic Lock Ordering", justification: "Always locks smaller accountId first to prevent circular deadlocks." },
      ],
      executionFlow:
        "`transfer(from, to, amt)` -> lock `min(from, to)` -> lock `max(from, to)` -> `from.debit(amt)` -> `to.credit(amt)` -> record two `LedgerEntry` rows.",
      extensibilityAndTradeoffs:
        "Ordered locking prevents deadlocks without needing a global lock.",
    },
    classDiagram: {
      title: "Core Banking Transfer & Ledger LLD",
      subtitle: "Click Play to trace TransferService -> Ordered Account Locks -> LedgerEntry",
      designPatterns: ["Command", "Ordered Locking"],
      classes: [
        {
          name: "TransferService",
          stereotype: "class",
          description: "Acquires ordered account locks and executes atomic double-entry transfer.",
          attributes: [{ visibility: "-", name: "ledger", type: "LedgerRepository" }],
          methods: [{ visibility: "+", name: "transfer", parameters: "txId: String, from: Account, to: Account, amt: long", returnType: "void" }],
        },
        {
          name: "Account",
          stereotype: "class",
          description: "Holds balance in minor units (cents) and ReentrantLock.",
          attributes: [
            { visibility: "-", name: "id", type: "String" },
            { visibility: "-", name: "balanceCents", type: "long" },
          ],
          methods: [
            { visibility: "+", name: "debit", parameters: "amt: long", returnType: "void" },
            { visibility: "+", name: "credit", parameters: "amt: long", returnType: "void" },
          ],
        },
        {
          name: "LedgerEntry",
          stereotype: "class",
          description: "Immutable debit/credit audit record.",
          attributes: [
            { visibility: "-", name: "txId", type: "String" },
            { visibility: "-", name: "deltaCents", type: "long" },
          ],
          methods: [],
        },
      ],
      relationships: [
        { from: "TransferService", to: "Account", type: "aggregation", label: "locks in ID order" },
        { from: "TransferService", to: "LedgerEntry", type: "dependency", label: "writes pair" },
      ],
    },
    javaCode: {
      code: `public class Account {
    public final String id;
    public final ReentrantLock lock = new ReentrantLock();
    private long balanceCents;

    public Account(String id, long balanceCents) { this.id = id; this.balanceCents = balanceCents; }
    public void debit(long amt) {
        if (balanceCents < amt) throw new IllegalStateException("Insufficient funds");
        balanceCents -= amt;
    }
    public void credit(long amt) { balanceCents += amt; }
}

public class TransferService {
    public void transfer(Account a, Account b, long amt) {
        Account first = a.id.compareTo(b.id) < 0 ? a : b;
        Account second = first == a ? b : a;
        first.lock.lock();
        second.lock.lock();
        try {
            a.debit(amt);
            b.credit(amt);
        } finally {
            second.lock.unlock();
            first.lock.unlock();
        }
    }
}`,
      explanation: "Ordering locks by account ID guarantees deadlock-free concurrent transfers (A->B and B->A).",
    },
  },

  "sd-hld-case-23": {
    unifiedHld: {
      functionalRequirements: [
        "Track multi-warehouse Available-to-Promise (ATP) stock, handle soft vs hard reservations, and reconcile physical cycle counts.",
      ],
      nonFunctionalRequirements: [
        "Zero overselling on hard reservations; fast ATP read checks (< 20ms) on product pages.",
      ],
      capacityEstimation:
        "50M SKUs × 50 warehouses = 2.5B inventory rows; 50k ATP reads/sec, 5k reserve writes/sec.",
      birdEyeArchitecture:
        "**Redis** serves cached ATP counts for product pages; **Inventory Service** executes atomic `available >= qty` updates in sharded **PostgreSQL** (`sku_id`), and **Kafka** syncs warehouse WMS cycle counts.",
      components: [
        { name: "ATP Query Service", responsibility: "Computes `on_hand - reserved - safety_stock` from Redis/replicas." },
        { name: "Reservation Service", responsibility: "Handles TTL soft holds and order-confirmed hard commits." },
      ],
      communicationAndDataFlow:
        "Soft Reserve -> TTL hold -> Hard Commit on Payment -> Warehouse Pick/Pack -> Deduct `on_hand`.",
      databaseAndSchema:
        "PostgreSQL sharded by `sku_id`: `warehouse_stock(sku_id, warehouse_id, on_hand, reserved, safety_stock)`.",
      cachingAndMessaging:
        "Redis caches ATP; Kafka syncs WMS physical stock adjustments.",
      scalabilityAndReliability:
        "Split ultra-hot SKU rows across virtual warehouse buckets to scale writes.",
      bottlenecksAndTradeoffs:
        "Single row for a viral iPhone SKU serializes checkout; bucket-splitting + Redis Lua solves it.",
      futureImprovements:
        "Predictive ML stock rebalancing across regional warehouses.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Inventory & Reservation Services run `InventoryManager`, `WarehouseStock`, `StockReservation`, and `AllocationStrategy`.",
      solidPrinciplesApplied: [
        "SRP: WarehouseStock tracks onHand/reserved; AllocationStrategy selects optimal warehouse.",
        "OCP: Add NearestWarehouse vs SplitShipmentAllocation cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "WarehouseAllocationStrategy (LowestShippingCost vs FastestDelivery)." },
        { pattern: "State", justification: "Reservation transitions SOFT_HOLD -> HARD_COMMITTED -> RELEASED." },
      ],
      executionFlow:
        "`reserve(sku, qty, dest)` -> `AllocationStrategy.pickWarehouses()` -> `WarehouseStock.tryReserve(qty)` -> emits `StockReservation`.",
      extensibilityAndTradeoffs:
        "Separating `onHand` from `reserved` keeps physical warehouse counts accurate while orders are in flight.",
    },
    classDiagram: {
      title: "Multi-Warehouse Inventory LLD",
      subtitle: "Click Play to trace InventoryManager -> AllocationStrategy -> WarehouseStock",
      designPatterns: ["Strategy", "State"],
      classes: [
        {
          name: "InventoryManager",
          stereotype: "class",
          description: "Coordinates ATP queries, soft holds, and hard commits across warehouses.",
          attributes: [{ visibility: "-", name: "allocator", type: "AllocationStrategy" }],
          methods: [{ visibility: "+", name: "reserve", parameters: "sku: String, qty: int", returnType: "boolean" }],
        },
        {
          name: "AllocationStrategy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Selects warehouse(s) to fulfill an order.",
          attributes: [],
          methods: [{ visibility: "+", name: "selectWarehouse", parameters: "sku: String, qty: int", returnType: "WarehouseStock" }],
        },
        {
          name: "WarehouseStock",
          stereotype: "class",
          description: "Maintains thread-safe onHand, reserved, and ATP invariant.",
          attributes: [
            { visibility: "-", name: "onHand", type: "int" },
            { visibility: "-", name: "reserved", type: "int" },
          ],
          methods: [{ visibility: "+", name: "availableToPromise", parameters: "", returnType: "int" }],
        },
      ],
      relationships: [
        { from: "InventoryManager", to: "AllocationStrategy", type: "aggregation", label: "picks warehouse" },
        { from: "AllocationStrategy", to: "WarehouseStock", type: "dependency", label: "inspects ATP" },
      ],
    },
    javaCode: {
      code: `public class WarehouseStock {
    private int onHand;
    private int reserved;

    public WarehouseStock(int onHand) { this.onHand = onHand; }

    public synchronized int availableToPromise() { return onHand - reserved; }

    public synchronized boolean trySoftReserve(int qty) {
        if (availableToPromise() < qty) return false;
        reserved += qty;
        return true;
    }

    public synchronized void commitShipped(int qty) {
        reserved -= qty;
        onHand -= qty;
    }
}`,
      explanation: "Separating onHand and reserved preserves true Available-to-Promise (ATP) inventory.",
    },
  },

  "sd-hld-case-24": {
    unifiedHld: {
      functionalRequirements: [
        "Collect logs and time-series metrics from thousands of hosts, index logs for full-text search, downsample metrics, and fire threshold/anomaly alerts.",
      ],
      nonFunctionalRequirements: [
        "Zero impact on host apps (bounded agent buffers + backpressure), high ingestion throughput (1M+ events/sec).",
      ],
      capacityEstimation:
        "10k hosts × 100 metrics/s + 500 logs/s = 1M metrics/s + 5M logs/s (~2.5 GB/s raw).",
      birdEyeArchitecture:
        "**Host Agents (FluentBit/OTel)** buffer & batch -> **Kafka Ingestion Tier** -> **Flink/Stream Consumers** split into **Time-Series DB (Metrics)** and **OpenSearch + S3 (Logs)** -> **Alert Evaluator**.",
      components: [
        { name: "Host Collector Agent", responsibility: "Tails logs, scrapes metrics, compresses & applies backpressure." },
        { name: "Kafka Ingestion Bus", responsibility: "Absorbs cluster-wide logging spikes." },
        { name: "TSDB + Log Indexer + Alerter", responsibility: "Stores metrics/logs and evaluates SLO rules." },
      ],
      communicationAndDataFlow:
        "Agent -> Kafka -> Stream Router -> TSDB (1m/5m rollups) + OpenSearch (hot 14d) + S3 (cold) -> Alertmanager.",
      databaseAndSchema:
        "TSDB (Prometheus/ClickHouse) for metrics; OpenSearch daily indices for logs.",
      cachingAndMessaging:
        "Agent ring buffer + Kafka for multi-tier buffering.",
      scalabilityAndReliability:
        "Downsample old metrics (10s -> 1m -> 1h) to keep multi-year storage tiny.",
      bottlenecksAndTradeoffs:
        "High-cardinality metric labels (like `user_id`) explode TSDB memory; enforce label cardinality limits at ingestion.",
      futureImprovements:
        "eBPF zero-instrumentation tracing and log anomaly clustering.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Host Collector & Alert Engine implement `TelemetryAgent`, `RingBuffer`, `MetricAggregator`, `LogSink`, and `AlertRule`.",
      solidPrinciplesApplied: [
        "SRP: RingBuffer buffers, Sink ships, AlertRule evaluates thresholds.",
        "OCP: Add ThresholdAlert vs AnomalyAlert rules without touching evaluator.",
      ],
      designPatternsUsed: [
        { pattern: "Observer / Strategy", justification: "AlertRules observe metric windows and trigger NotificationChannels." },
        { pattern: "Producer-Consumer", justification: "Bounded RingBuffer decouples app emission from network shipping." },
      ],
      executionFlow:
        "`agent.emit(event)` -> `ringBuffer.offer()` (drops debug on full) -> background shipper flushes batch -> `AlertEvaluator.check(window)`.",
      extensibilityAndTradeoffs:
        "Bounded ring buffer with drop-lowest-priority shedding guarantees telemetry never OOMs the host app.",
    },
    classDiagram: {
      title: "Logging & Monitoring Agent/Alert LLD",
      subtitle: "Click Play to trace TelemetryAgent -> BoundedBuffer -> AlertEvaluator",
      designPatterns: ["Producer-Consumer", "Strategy"],
      classes: [
        {
          name: "TelemetryAgent",
          stereotype: "class",
          description: "Buffers metrics/logs locally and flushes compressed batches.",
          attributes: [{ visibility: "-", name: "buffer", type: "BlockingQueue<TelemetryEvent>" }],
          methods: [{ visibility: "+", name: "record", parameters: "event: TelemetryEvent", returnType: "boolean" }],
        },
        {
          name: "AlertRule",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Evaluates sliding metric windows against SLO thresholds.",
          attributes: [],
          methods: [{ visibility: "+", name: "isTriggered", parameters: "windowValues: List<Double>", returnType: "boolean" }],
        },
        {
          name: "ThresholdAlertRule",
          stereotype: "class",
          description: "Fires when p99 or error rate breaches threshold.",
          attributes: [{ visibility: "-", name: "threshold", type: "double" }],
          methods: [{ visibility: "+", name: "isTriggered", parameters: "windowValues: List<Double>", returnType: "boolean" }],
        },
      ],
      relationships: [
        { from: "ThresholdAlertRule", to: "AlertRule", type: "implements", label: "realizes" },
        { from: "TelemetryAgent", to: "AlertRule", type: "dependency", label: "feeds metrics" },
      ],
    },
    javaCode: {
      code: `public interface AlertRule {
    boolean isTriggered(double observedValue);
}

public class TelemetryAgent {
    private final BlockingQueue<String> buffer;

    public TelemetryAgent(int capacity) {
        this.buffer = new ArrayBlockingQueue<>(capacity);
    }

    public boolean emit(String event) {
        return buffer.offer(event); // Non-blocking backpressure: never stalls app threads
    }
}`,
      explanation: "Non-blocking ArrayBlockingQueue.offer() protects host applications from telemetry backpressure.",
    },
  },
};
