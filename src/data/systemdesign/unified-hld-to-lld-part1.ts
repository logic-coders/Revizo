import { CodeFileItem, LLDClassDiagram, UnifiedHldSection, UnifiedLldSection } from "@/types";

export interface HldToLldPatch {
  unifiedHld: UnifiedHldSection;
  unifiedLld: UnifiedLldSection;
  classDiagram?: LLDClassDiagram;
  javaCode?: { code: string; explanation: string };
  codeFiles?: CodeFileItem[];
}

export const hldToLldPart1: Record<string, HldToLldPatch> = {
  "sd-hld-case-1": {
    unifiedHld: {
      functionalRequirements: [
        "Given a long URL, generate a unique 7-character Base62 short URL (with optional custom alias and TTL).",
        "Redirect short URLs to the original URL in < 15ms and emit click analytics asynchronously.",
      ],
      nonFunctionalRequirements: [
        "100:1 read-to-write ratio (~12k+ read QPS peak), high availability (99.99%), and zero hash collisions.",
      ],
      capacityEstimation:
        "100M new URLs/month (~40 avg / 120 peak write QPS), 10B redirects/month (~4k avg / 12k+ peak read QPS), ~3 TB storage over 5 years.",
      birdEyeArchitecture:
        "Stateless **URL Shortener Pods** pre-allocate 1M counter ranges from **ZooKeeper**, encode IDs in **Base62**, store mappings in **DynamoDB/Cassandra**, cache hot URLs in **Redis** behind a **Bloom Filter**, and stream click events to **Kafka -> ClickHouse**.",
      components: [
        { name: "Redirect / Write API", responsibility: "Serves 302/301 redirects and creates Base62 short codes." },
        { name: "ZooKeeper Range Allocator", responsibility: "Assigns disjoint 1M integer ranges to pods for zero-collision keys." },
        { name: "Redis + Bloom Filter", responsibility: "Caches hot URLs and rejects invalid bot-scanned codes in O(1)." },
        { name: "Kafka + ClickHouse", responsibility: "Ingests async click events for geo/device analytics." },
      ],
      communicationAndDataFlow:
        "**Write:** `POST /v1/urls` -> increment pod counter -> Base62 encode -> write DynamoDB + warm Redis.\n**Read:** `GET /{code}` -> CDN -> Bloom Filter -> Redis -> fallback DynamoDB -> return `302 Location` + async Kafka event.",
      databaseAndSchema:
        "DynamoDB / Cassandra table `urls(short_code PK, long_url, user_id, created_at, expires_at)` with native TTL cleanup.",
      cachingAndMessaging:
        "Redis cluster with 24h TTL + jitter; local L1 Caffeine cache (10s TTL) for viral hot links; Kafka for click telemetry.",
      scalabilityAndReliability:
        "Consistent partitioning by `short_code`; counter-range allocation avoids DB uniqueness checks.",
      bottlenecksAndTradeoffs:
        "301 caches in browser (cuts server load but loses click analytics); 302 hits server for accurate analytics.",
      futureImprovements:
        "QR code generation, safe-browsing malware scan on write, and custom enterprise domains.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The **Redirect / Write API** pods execute `UrlShortenerService`, `KeyGenerator` (Base62 / Snowflake), `UrlRepository`, and `CacheStore` interfaces.",
      solidPrinciplesApplied: [
        "SRP: KeyGenerator only creates Base62 codes; UrlShortenerService orchestrates cache + DB.",
        "DIP: Service depends on UrlRepository and CacheStore interfaces for easy testing.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "KeyGenerationStrategy swaps RangeCounterBase62 vs RandomAlias." },
        { pattern: "Cache-Aside / Proxy", justification: "CachedUrlRepository wraps DB reads with BloomFilter + Redis." },
      ],
      executionFlow:
        "`shorten(longUrl)` -> `KeyGenerator.nextCode()` -> `UrlMapping` created -> `repository.save()` -> `cache.put()`. `resolve(code)` -> `bloomFilter.mightContain()` -> `cache.get()` -> fallback `repository.find()`.",
      extensibilityAndTradeoffs:
        "Base62 counter encoding guarantees zero collisions without DB round-trips, unlike MD5 truncation.",
    },
    classDiagram: {
      title: "URL Shortener LLD Class Diagram",
      subtitle: "Click Play to trace shorten() and resolve() across Service, KeyGenerator, Cache & Repository",
      designPatterns: ["Strategy", "Cache-Aside", "Repository"],
      classes: [
        {
          name: "UrlShortenerService",
          stereotype: "class",
          patternTag: "Facade",
          description: "Orchestrates shortening, validation, cache-aside lookup, and analytics.",
          attributes: [
            { visibility: "-", name: "keyGen", type: "KeyGenerator" },
            { visibility: "-", name: "repo", type: "UrlRepository" },
            { visibility: "-", name: "cache", type: "CacheStore" },
          ],
          methods: [
            { visibility: "+", name: "shorten", parameters: "longUrl: String", returnType: "String" },
            { visibility: "+", name: "resolve", parameters: "shortCode: String", returnType: "String" },
          ],
        },
        {
          name: "KeyGenerator",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Generates unique short codes.",
          attributes: [],
          methods: [{ visibility: "+", name: "nextCode", parameters: "", returnType: "String" }],
        },
        {
          name: "Base62RangeGenerator",
          stereotype: "class",
          description: "Encodes ZooKeeper-allocated counter ranges into 7-char Base62 strings.",
          attributes: [{ visibility: "-", name: "counter", type: "AtomicLong" }],
          methods: [{ visibility: "+", name: "nextCode", parameters: "", returnType: "String" }],
        },
        {
          name: "UrlRepository",
          stereotype: "interface",
          description: "Persistence abstraction over DynamoDB / Cassandra.",
          attributes: [],
          methods: [
            { visibility: "+", name: "save", parameters: "mapping: UrlMapping", returnType: "void" },
            { visibility: "+", name: "findByCode", parameters: "code: String", returnType: "UrlMapping" },
          ],
        },
        {
          name: "CacheStore",
          stereotype: "interface",
          description: "Redis + BloomFilter read-through/cache-aside layer.",
          attributes: [],
          methods: [
            { visibility: "+", name: "get", parameters: "code: String", returnType: "String" },
            { visibility: "+", name: "put", parameters: "code: String, url: String", returnType: "void" },
          ],
        },
      ],
      relationships: [
        { from: "UrlShortenerService", to: "KeyGenerator", type: "aggregation", label: "generates key" },
        { from: "Base62RangeGenerator", to: "KeyGenerator", type: "implements", label: "realizes" },
        { from: "UrlShortenerService", to: "CacheStore", type: "aggregation", label: "checks cache" },
        { from: "UrlShortenerService", to: "UrlRepository", type: "aggregation", label: "persists/loads" },
      ],
    },
    javaCode: {
      code: `public interface KeyGenerator { String nextCode(); }

public class Base62RangeGenerator implements KeyGenerator {
    private static final String ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private final AtomicLong counter;
    private final long maxRange;

    public Base62RangeGenerator(long start, long maxRange) {
        this.counter = new AtomicLong(start);
        this.maxRange = maxRange;
    }

    @Override
    public String nextCode() {
        long id = counter.getAndIncrement();
        if (id >= maxRange) throw new IllegalStateException("Range exhausted; fetch next block");
        StringBuilder sb = new StringBuilder();
        while (id > 0) {
            sb.append(ALPHABET.charAt((int) (id % 62)));
            id /= 62;
        }
        return sb.reverse().toString();
    }
}`,
      explanation: "Base62RangeGenerator produces collision-free short codes in O(1) memory without DB round-trips.",
    },
  },

  "sd-hld-case-2": {
    unifiedHld: {
      functionalRequirements: [
        "Throttle API requests per user/IP/API-key using configurable rules (Token Bucket / Sliding Window).",
        "Return `429 Too Many Requests` with `Retry-After` and `X-RateLimit-Remaining` headers.",
      ],
      nonFunctionalRequirements: [
        "Sub-2ms overhead per API call, thread-safe atomic counters, and fail-open resilience if Redis lags.",
      ],
      capacityEstimation:
        "1M RPS at API Gateway; ~100 bytes per active user bucket -> 10M active users = ~1 GB RAM in Redis Cluster.",
      birdEyeArchitecture:
        "**API Gateway (Envoy)** intercepts every request and invokes an atomic **Redis Lua** rate-limiter script (Token Bucket or Sliding Window Counter) with local L1 fallback if Redis is unreachable.",
      components: [
        { name: "API Gateway Middleware", responsibility: "Extracts client key, applies rule, injects X-RateLimit-* headers." },
        { name: "Redis Cluster + Lua", responsibility: "Executes atomic read-refill-decrement without race conditions." },
        { name: "Config Control Plane", responsibility: "Pushes dynamic rate rules via etcd/ZooKeeper." },
      ],
      communicationAndDataFlow:
        "Request arrives at Gateway -> matches rule -> executes Redis Lua script `EVALSHA` -> if allowed (`remaining >= 0`) forwards upstream; else returns `429`.",
      databaseAndSchema:
        "Redis Hash `rl:{user}:{endpoint}` storing `{tokens, last_refill_ms}` with TTL = window.",
      cachingAndMessaging:
        "Local in-memory token buffer batches non-strict counters to cut Redis calls by 10x.",
      scalabilityAndReliability:
        "Consistent hashing across Redis Cluster shards; fail-open circuit breaker prevents Redis outage from blocking all traffic.",
      bottlenecksAndTradeoffs:
        "Token Bucket allows short bursts; Fixed Window suffers 2x boundary spikes; Sliding Window Counter balances accuracy and O(1) memory.",
      futureImprovements:
        "Adaptive concurrency limiting based on downstream p99 latency.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Gateway Middleware and local fallback limiter implement the `RateLimiter` interface, `TokenBucketRateLimiter`, `SlidingWindowCounterRateLimiter`, and `RateLimiterFactory` below.",
      solidPrinciplesApplied: [
        "SRP: Each algorithm class encapsulates only its bucket/window math.",
        "OCP: Add LeakyBucket without changing Gateway filter code.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Swaps TokenBucket, SlidingWindowLog, and SlidingWindowCounter." },
        { pattern: "Factory", justification: "Instantiates per-rule RateLimiter from config." },
      ],
      executionFlow:
        "`RateLimiterFilter.allow(clientId)` -> `RateLimiter.allowRequest(clientId)` -> atomic `synchronized` / `AtomicReference` or Redis Lua refill + decrement.",
      extensibilityAndTradeoffs:
        "Sliding Window Counter uses O(1) memory (two counters) vs O(N) timestamps in Sliding Window Log.",
    },
  },

  "sd-hld-case-4": {
    unifiedHld: {
      functionalRequirements: [
        "Upload raw videos, transcode into adaptive HLS/DASH bitrates (360p–4K), and stream smoothly worldwide.",
        "Support video search, view counters, and resume playback position.",
      ],
      nonFunctionalRequirements: [
        "Zero buffering via Adaptive Bitrate (ABR), < 2s video startup, 99.99% availability.",
      ],
      capacityEstimation:
        "500 hours uploaded/min; 5B views/day. CDN serves 95%+ of segment bytes (~hundreds of Tbps).",
      birdEyeArchitecture:
        "Creators upload chunks directly to **S3** via pre-signed URLs -> **Kafka** triggers **DAG Transcoding Workers** (FFmpeg splitting GOPs into HLS `.ts`/`.m4s` segments) -> **Multi-CDN** serves segments globally.",
      components: [
        { name: "Upload & Presigned URL Service", responsibility: "Direct-to-S3 resumable multipart uploads." },
        { name: "Transcoding DAG Pipeline", responsibility: "Splits video into chunks and encodes 360p/720p/1080p/4K in parallel." },
        { name: "CDN Edge Network", responsibility: "Caches hot video segments at ISP POPs." },
      ],
      communicationAndDataFlow:
        "Upload -> S3 -> Kafka -> FFmpeg Workers -> S3 HLS Manifest + Segments -> CDN -> ABR Player switches quality per bandwidth.",
      databaseAndSchema:
        "PostgreSQL/Vitess for `videos(id, title, owner_id, manifest_url, status)`; Redis + Cassandra for view counts & watch history.",
      cachingAndMessaging:
        "Multi-CDN edge cache for video segments; Kafka buffers transcoding jobs.",
      scalabilityAndReliability:
        "Parallel chunk transcoding cuts 1-hour 4K encoding from hours to minutes; multi-CDN failover.",
      bottlenecksAndTradeoffs:
        "Encoding whole files on one worker is too slow; GOP-aligned chunk splitting scales horizontally.",
      futureImprovements:
        "AV1 codec adoption and AI-generated chapters/captions.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Transcoding Pipeline & Player backend models `Video`, `TranscodeJob`, `EncodingProfile`, `VideoEncoder` Strategy, and `ABRManifestBuilder`.",
      solidPrinciplesApplied: [
        "SRP: ChunkSplitter, VideoEncoder, and ManifestBuilder each have one job.",
        "OCP: Add AV1Encoder or 8K profile by adding a new EncodingProfile.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "H264Encoder, VP9Encoder, AV1Encoder implement VideoEncoder." },
        { pattern: "Pipeline / Chain", justification: "Ingest -> Split -> Transcode -> Package -> Publish stages." },
      ],
      executionFlow:
        "`UploadController.completeUpload()` -> creates `TranscodeJob` -> `ChunkSplitter.split()` -> parallel `VideoEncoder.encode(profile)` -> `ManifestBuilder.buildHls()`.",
      extensibilityAndTradeoffs:
        "Separating `EncodingProfile` value objects from `VideoEncoder` makes adding new resolutions trivial.",
    },
    classDiagram: {
      title: "Video Streaming & Transcoding LLD",
      subtitle: "Click Play to trace Upload -> ChunkSplit -> Transcode -> HLS Manifest",
      designPatterns: ["Strategy", "Pipeline"],
      classes: [
        {
          name: "TranscodeOrchestrator",
          stereotype: "class",
          description: "Coordinates chunk splitting, parallel encoding, and manifest generation.",
          attributes: [{ visibility: "-", name: "encoder", type: "VideoEncoder" }],
          methods: [{ visibility: "+", name: "process", parameters: "video: Video", returnType: "HlsManifest" }],
        },
        {
          name: "VideoEncoder",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Encodes a video chunk into a target bitrate/codec.",
          attributes: [],
          methods: [{ visibility: "+", name: "encode", parameters: "chunk: VideoChunk, p: EncodingProfile", returnType: "EncodedSegment" }],
        },
        {
          name: "H264Encoder",
          stereotype: "class",
          description: "FFmpeg-backed H.264 encoder implementation.",
          attributes: [],
          methods: [{ visibility: "+", name: "encode", parameters: "chunk: VideoChunk, p: EncodingProfile", returnType: "EncodedSegment" }],
        },
        {
          name: "HlsManifestBuilder",
          stereotype: "class",
          patternTag: "Builder",
          description: "Assembles master.m3u8 playlist from encoded bitrate variants.",
          attributes: [{ visibility: "-", name: "segments", type: "List<EncodedSegment>" }],
          methods: [{ visibility: "+", name: "build", parameters: "", returnType: "HlsManifest" }],
        },
      ],
      relationships: [
        { from: "TranscodeOrchestrator", to: "VideoEncoder", type: "aggregation", label: "encodes chunks" },
        { from: "H264Encoder", to: "VideoEncoder", type: "implements", label: "realizes" },
        { from: "TranscodeOrchestrator", to: "HlsManifestBuilder", type: "dependency", label: "packages manifest" },
      ],
    },
    javaCode: {
      code: `public record EncodingProfile(String label, int height, int bitrateKbps) {}

public interface VideoEncoder {
    String encode(String chunkPath, EncodingProfile profile);
}

public class H264Encoder implements VideoEncoder {
    @Override
    public String encode(String chunkPath, EncodingProfile p) {
        return chunkPath + "_" + p.label() + ".m4s";
    }
}

public class TranscodeOrchestrator {
    private final VideoEncoder encoder;
    public TranscodeOrchestrator(VideoEncoder encoder) { this.encoder = encoder; }

    public List<String> process(List<String> chunks, List<EncodingProfile> profiles) {
        return chunks.parallelStream()
            .flatMap(c -> profiles.stream().map(p -> encoder.encode(c, p)))
            .toList();
    }
}`,
      explanation: "Parallel chunk encoding across EncodingProfiles maps directly to the HLD transcoding DAG.",
    },
  },

  "sd-hld-case-5": {
    unifiedHld: {
      functionalRequirements: [
        "Handle massive flash-sale checkout spikes (e.g. 100k items sold in seconds) with zero overselling.",
        "Reserve stock with TTL, process payment, and release unpaid reservations automatically.",
      ],
      nonFunctionalRequirements: [
        "Strict inventory accuracy (never sell stock < 0) while absorbing 500k+ RPS.",
      ],
      capacityEstimation:
        "10M concurrent users, 500k RPS on flash launch, 100k inventory units.",
      birdEyeArchitecture:
        "**CDN + Virtual Waiting Room** smooths traffic -> **Redis Lua** atomically decrements hot SKU stock -> **Kafka** buffers checkout orders -> **Order/Payment Saga** commits to **PostgreSQL**.",
      components: [
        { name: "Virtual Waiting Room", responsibility: "Queues excess traffic with signed queue tokens." },
        { name: "Redis Inventory Guard", responsibility: "Atomic Lua DECRBY with >= 0 check and reservation TTL." },
        { name: "Order & Payment Saga", responsibility: "Confirms payment or compensates stock back to Redis." },
      ],
      communicationAndDataFlow:
        "`POST /flash/reserve` -> Redis Lua `DECRBY` -> create 5-min hold -> `POST /checkout` -> Payment -> Kafka `OrderConfirmed` -> PostgreSQL.",
      databaseAndSchema:
        "Redis `stock:{sku}` + PostgreSQL `orders(id, user_id, sku_id, status)` with unique `(user_id, flash_sale_id)` limit.",
      cachingAndMessaging:
        "CDN caches product page; Redis handles atomic stock; Kafka decouples DB writes.",
      scalabilityAndReliability:
        "Split hot SKU inventory across N Redis shards (`sku_1#0..9`) if a single shard saturates.",
      bottlenecksAndTradeoffs:
        "SQL `SELECT FOR UPDATE` on 1 hot SKU row collapses DB connections; Redis Lua + split buckets handles 100k+ TPS.",
      futureImprovements:
        "Bot/CAPTCHA scoring at edge gateway before entering queue.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Flash Sale backend uses `FlashSaleService`, `InventoryLockStrategy` (Redis Lua vs Optimistic), `Reservation`, and `OrderSaga`.",
      solidPrinciplesApplied: [
        "SRP: InventoryGuard only handles atomic stock holds; OrderService manages checkout state.",
        "DIP: FlashSaleService depends on InventoryStore interface.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Swaps RedisAtomicStock vs ShardedBucketStock." },
        { pattern: "State / Saga", justification: "RESERVED -> PAID -> CONFIRMED or EXPIRED_RELEASED." },
      ],
      executionFlow:
        "`reserve(userId, skuId)` -> `inventory.tryDecrement(skuId, 1)` -> creates `Reservation(expiresAt)` -> on payment timeout, `release(reservation)` increments stock back.",
      extensibilityAndTradeoffs:
        "Idempotency key per `(userId, skuId)` prevents one user from draining stock via parallel tabs.",
    },
    classDiagram: {
      title: "Flash Sale Inventory & Checkout LLD",
      subtitle: "Click Play to trace atomic reservation, payment, and compensation",
      designPatterns: ["Strategy", "State"],
      classes: [
        {
          name: "FlashSaleService",
          stereotype: "class",
          description: "Coordinates reservation, user purchase limits, and checkout.",
          attributes: [{ visibility: "-", name: "inventory", type: "InventoryGuard" }],
          methods: [{ visibility: "+", name: "reserveItem", parameters: "userId: String, skuId: String", returnType: "Reservation" }],
        },
        {
          name: "InventoryGuard",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Atomic stock decrement and release contract.",
          attributes: [],
          methods: [
            { visibility: "+", name: "tryReserve", parameters: "skuId: String, qty: int", returnType: "boolean" },
            { visibility: "+", name: "release", parameters: "skuId: String, qty: int", returnType: "void" },
          ],
        },
        {
          name: "RedisLuaInventoryGuard",
          stereotype: "class",
          description: "Executes atomic Lua stock check-and-decrement.",
          attributes: [],
          methods: [
            { visibility: "+", name: "tryReserve", parameters: "skuId: String, qty: int", returnType: "boolean" },
            { visibility: "+", name: "release", parameters: "skuId: String, qty: int", returnType: "void" },
          ],
        },
        {
          name: "Reservation",
          stereotype: "class",
          description: "Holds TTL-bound stock claim until payment completes.",
          attributes: [
            { visibility: "-", name: "id", type: "String" },
            { visibility: "-", name: "expiresAt", type: "Instant" },
          ],
          methods: [{ visibility: "+", name: "isExpired", parameters: "", returnType: "boolean" }],
        },
      ],
      relationships: [
        { from: "FlashSaleService", to: "InventoryGuard", type: "aggregation", label: "atomic reserve" },
        { from: "RedisLuaInventoryGuard", to: "InventoryGuard", type: "implements", label: "realizes" },
        { from: "FlashSaleService", to: "Reservation", type: "dependency", label: "creates" },
      ],
    },
    javaCode: {
      code: `public interface InventoryGuard {
    boolean tryReserve(String skuId, int qty);
    void release(String skuId, int qty);
}

public class InMemoryAtomicInventoryGuard implements InventoryGuard {
    private final ConcurrentHashMap<String, AtomicInteger> stock = new ConcurrentHashMap<>();

    public void seed(String skuId, int qty) { stock.put(skuId, new AtomicInteger(qty)); }

    @Override
    public boolean tryReserve(String skuId, int qty) {
        AtomicInteger counter = stock.get(skuId);
        if (counter == null) return false;
        while (true) {
            int cur = counter.get();
            if (cur < qty) return false;
            if (counter.compareAndSet(cur, cur - qty)) return true;
        }
    }

    @Override
    public void release(String skuId, int qty) {
        stock.computeIfPresent(skuId, (k, v) -> { v.addAndGet(qty); return v; });
    }
}`,
      explanation: "CAS loop guarantees zero overselling under contention without coarse locks, mirroring Redis Lua atomicity.",
    },
  },

  "sd-hld-case-6": {
    unifiedHld: {
      functionalRequirements: [
        "Drivers stream live GPS coordinates every 4 seconds; riders request rides and get matched to nearby drivers.",
        "Track trip lifecycle (REQUESTED -> ACCEPTED -> STARTED -> COMPLETED) and compute surge + fare.",
      ],
      nonFunctionalRequirements: [
        "Sub-second nearby driver search across millions of moving drivers.",
        "Strict lock so one driver cannot accept two rides simultaneously.",
      ],
      capacityEstimation:
        "5M active drivers sending GPS every 4s = 1.25M location writes/sec; 20M trips/day.",
      birdEyeArchitecture:
        "Drivers stream GPS over **WSS/gRPC** -> **Location Ingestion** updates **Redis Geo / H3 Index** -> **Dispatch Service** queries nearby H3 cells, ranks drivers, and sends time-boxed offers.",
      components: [
        { name: "Location Ingestion Service", responsibility: "Updates driver H3 cell index in Redis every 4s." },
        { name: "Dispatch & Matching Engine", responsibility: "Finds nearby drivers and locks driver during offer window." },
        { name: "Trip & Pricing Service", responsibility: "Calculates upfront ETA/fare with surge and manages trip state." },
      ],
      communicationAndDataFlow:
        "Driver GPS -> Redis H3/Geo -> Rider requests trip -> Dispatch locks top driver in Redis (`SETNX`) -> WSS offer -> Driver accepts -> Trip `ACTIVE`.",
      databaseAndSchema:
        "Redis Geo/H3 for ephemeral locations; PostgreSQL/Cassandra for `trips(trip_id, rider_id, driver_id, fare, status)`.",
      cachingAndMessaging:
        "Kafka streams GPS pings for ETA ML models and trip route replay.",
      scalabilityAndReliability:
        "Shard dispatch & location indices by City / H3 resolution-4 region.",
      bottlenecksAndTradeoffs:
        "Writing 1.25M GPS pings/sec to SQL fails; keeping live coordinates in Redis/memory with async Kafka archiving scales cleanly.",
      futureImprovements:
        "Batched bipartite matching (every 2s) instead of greedy 1-by-1 matching.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Dispatch & Trip Services run `TripManager`, `DriverMatchingStrategy`, `PricingStrategy`, `Trip`, and `Location`.",
      solidPrinciplesApplied: [
        "SRP: MatchingStrategy finds drivers; PricingStrategy computes surge fare; Trip tracks state.",
        "OCP: Swap NearestDriver vs LeastWaitMatching without changing TripManager.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "DriverMatchingStrategy and SurgePricingStrategy." },
        { pattern: "State", justification: "Trip transitions REQUESTED -> MATCHED -> IN_PROGRESS -> COMPLETED." },
      ],
      executionFlow:
        "`TripManager.requestRide(rider, pickup, drop)` -> `PricingStrategy.estimate()` -> `MatchingStrategy.findDriver(pickup)` -> `Trip.assignDriver()`.",
      extensibilityAndTradeoffs:
        "Hexagonal H3 cells avoid boundary distortion at poles compared to rectangular Geohash.",
    },
    classDiagram: {
      title: "Uber Ride-Hailing LLD Class Diagram",
      subtitle: "Click Play to trace RideRequest -> MatchingStrategy -> PricingStrategy -> Trip",
      designPatterns: ["Strategy", "State"],
      classes: [
        {
          name: "TripManager",
          stereotype: "class",
          description: "Coordinates ride matching, driver locking, and trip lifecycle.",
          attributes: [
            { visibility: "-", name: "matcher", type: "DriverMatchingStrategy" },
            { visibility: "-", name: "pricing", type: "PricingStrategy" },
          ],
          methods: [{ visibility: "+", name: "createTrip", parameters: "rider: Rider, src: Location, dst: Location", returnType: "Trip" }],
        },
        {
          name: "DriverMatchingStrategy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Selects optimal available driver near pickup.",
          attributes: [],
          methods: [{ visibility: "+", name: "findDriver", parameters: "pickup: Location", returnType: "Driver" }],
        },
        {
          name: "PricingStrategy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Computes trip fare with distance and surge multiplier.",
          attributes: [],
          methods: [{ visibility: "+", name: "calculateFare", parameters: "km: double, surge: double", returnType: "double" }],
        },
        {
          name: "Trip",
          stereotype: "class",
          description: "Tracks rider, driver, route, and state transitions.",
          attributes: [
            { visibility: "-", name: "tripId", type: "String" },
            { visibility: "-", name: "status", type: "TripStatus" },
          ],
          methods: [{ visibility: "+", name: "start", parameters: "", returnType: "void" }],
        },
      ],
      relationships: [
        { from: "TripManager", to: "DriverMatchingStrategy", type: "aggregation", label: "matches driver" },
        { from: "TripManager", to: "PricingStrategy", type: "aggregation", label: "estimates fare" },
        { from: "TripManager", to: "Trip", type: "dependency", label: "creates & updates" },
      ],
    },
    javaCode: {
      code: `public interface DriverMatchingStrategy {
    Optional<String> findDriver(double lat, double lng);
}

public interface PricingStrategy {
    double calculateFare(double distanceKm, double surgeMultiplier);
}

public class TripManager {
    private final DriverMatchingStrategy matcher;
    private final PricingStrategy pricing;

    public TripManager(DriverMatchingStrategy matcher, PricingStrategy pricing) {
        this.matcher = matcher;
        this.pricing = pricing;
    }

    public String requestRide(String riderId, double lat, double lng, double km, double surge) {
        String driverId = matcher.findDriver(lat, lng)
            .orElseThrow(() -> new IllegalStateException("No drivers nearby"));
        double fare = pricing.calculateFare(km, surge);
        return "Trip[rider=" + riderId + ", driver=" + driverId + ", fare=" + fare + "]";
    }
}`,
      explanation: "Pluggable matching and pricing strategies keep TripManager clean and testable.",
    },
  },

  "sd-hld-case-7": {
    unifiedHld: {
      functionalRequirements: [
        "Users publish posts (text/media), follow/unfollow accounts, and view a chronological/ranked Home Timeline.",
      ],
      nonFunctionalRequirements: [
        "Sub-200ms Home Timeline read latency; handle celebrities with 50M+ followers.",
      ],
      capacityEstimation:
        "300M MAU, 150M DAU, 500M tweets/day (~6k avg / 30k peak write RPS), 300k+ timeline read RPS.",
      birdEyeArchitecture:
        "**Hybrid Fan-Out**: Normal users fan-out-on-write via **Kafka** into followers' **Redis Timeline Lists**; celebrities (>100k followers) use **Fan-Out-on-Read** merged at query time.",
      components: [
        { name: "Tweet Write Service", responsibility: "Persists tweet and emits TweetCreated to Kafka." },
        { name: "Fan-Out Workers", responsibility: "Pushes tweetId to followers' Redis lists for non-celebrities." },
        { name: "Timeline Read Service", responsibility: "Merges Redis precomputed list + celebrity tweets + hydrates metadata." },
      ],
      communicationAndDataFlow:
        "Post -> DB + Kafka -> Fan-out Worker pushes `tweetId` to Redis `timeline:{followerId}` -> Reader merges Redis + followed celebrities.",
      databaseAndSchema:
        "Cassandra/MySQL for `tweets(id, author_id, text, created_at)` and `follows(follower_id, followee_id)`; Redis Lists for `timeline:{userId}` (capped at 800 IDs).",
      cachingAndMessaging:
        "Redis caches timelines & hydrated tweet objects; Kafka absorbs fan-out bursts.",
      scalabilityAndReliability:
        "Hybrid push/pull prevents 50M Redis writes when a celebrity posts.",
      bottlenecksAndTradeoffs:
        "Pure push fails for celebrities; pure pull is too slow for users following 2,000 accounts.",
      futureImprovements:
        "ML ranking pass over top 500 candidate posts.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Timeline & Fan-Out services implement `FeedService`, `FanOutStrategy` (`PushFanOut` vs `PullFanOut`), `Post`, and `TimelineCache`.",
      solidPrinciplesApplied: [
        "SRP: FanOutStrategy routes post IDs; FeedService merges and hydrates posts.",
        "OCP: Add RankedFeedMerger without changing FanOutStrategy.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "PushFanOutStrategy vs PullFanOutStrategy based on follower threshold." },
        { pattern: "Observer / Pub-Sub", justification: "Followers subscribe to author post streams." },
      ],
      executionFlow:
        "`publish(user, content)` -> `postRepo.save()` -> `fanOutRouter.choose(user.followersCount).distribute(post)` -> `getFeed(user)` merges k-sorted lists via min-heap.",
      extensibilityAndTradeoffs:
        "Storing only `tweetId` (8 bytes) in Redis timelines instead of full JSON saves 50x RAM.",
    },
    classDiagram: {
      title: "Social Feed Hybrid Fan-Out LLD",
      subtitle: "Click Play to trace publish -> Push/Pull FanOutStrategy -> K-way Feed Merge",
      designPatterns: ["Strategy", "Repository"],
      classes: [
        {
          name: "FeedService",
          stereotype: "class",
          description: "Publishes posts and merges push + celebrity pull timelines.",
          attributes: [
            { visibility: "-", name: "pushStrategy", type: "FanOutStrategy" },
            { visibility: "-", name: "pullStrategy", type: "FanOutStrategy" },
          ],
          methods: [
            { visibility: "+", name: "publishPost", parameters: "authorId: String, text: String", returnType: "Post" },
            { visibility: "+", name: "getHomeTimeline", parameters: "userId: String", returnType: "List<Post>" },
          ],
        },
        {
          name: "FanOutStrategy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Distributes post references to followers.",
          attributes: [],
          methods: [{ visibility: "+", name: "distribute", parameters: "post: Post", returnType: "void" }],
        },
        {
          name: "PushFanOutStrategy",
          stereotype: "class",
          description: "Writes postId into each follower's Redis timeline.",
          attributes: [],
          methods: [{ visibility: "+", name: "distribute", parameters: "post: Post", returnType: "void" }],
        },
        {
          name: "Post",
          stereotype: "class",
          description: "Immutable post entity with Snowflake ID.",
          attributes: [
            { visibility: "-", name: "id", type: "long" },
            { visibility: "-", name: "authorId", type: "String" },
          ],
          methods: [{ visibility: "+", name: "getId", parameters: "", returnType: "long" }],
        },
      ],
      relationships: [
        { from: "FeedService", to: "FanOutStrategy", type: "aggregation", label: "routes fan-out" },
        { from: "PushFanOutStrategy", to: "FanOutStrategy", type: "implements", label: "realizes" },
        { from: "FeedService", to: "Post", type: "dependency", label: "creates & returns" },
      ],
    },
    javaCode: {
      code: `public interface FanOutStrategy {
    void distribute(long postId, String authorId);
}

public class HybridFeedService {
    private static final int CELEBRITY_THRESHOLD = 100_000;
    private final FanOutStrategy push;
    private final FanOutStrategy pull;

    public HybridFeedService(FanOutStrategy push, FanOutStrategy pull) {
        this.push = push;
        this.pull = pull;
    }

    public void onPostCreated(long postId, String authorId, int followerCount) {
        FanOutStrategy chosen = followerCount >= CELEBRITY_THRESHOLD ? pull : push;
        chosen.distribute(postId, authorId);
    }
}`,
      explanation: "Hybrid routing prevents celebrity fan-out storms while keeping normal timelines precomputed.",
    },
  },

  "sd-hld-case-8": {
    unifiedHld: {
      functionalRequirements: [
        "Distributed key-value cache supporting `GET`, `SET`, `DEL`, TTL expiration, and LRU/LFU eviction.",
      ],
      nonFunctionalRequirements: [
        "Sub-millisecond latency, horizontal sharding via Consistent Hashing, and automatic replica failover.",
      ],
      capacityEstimation:
        "1 TB hot cache across 32 nodes (32 GB/node + 32 replicas); 2M+ ops/sec.",
      birdEyeArchitecture:
        "Smart clients hash keys onto a **Consistent Hash Ring** (with 16,384 slots / vnodes) to hit primary **Cache Shards** directly, backed by async replicas and Sentinel/Cluster gossip.",
      components: [
        { name: "Consistent Hash Ring", responsibility: "Routes keys to shards with minimal key movement on scale." },
        { name: "Cache Shard Engine", responsibility: "Single-threaded or striped O(1) HashMap + LRU/LFU." },
        { name: "Gossip / Failover Coordinator", responsibility: "Detects dead primaries and promotes replicas." },
      ],
      communicationAndDataFlow:
        "Client computes `CRC16(key) % 16384` -> connects to owning primary -> primary updates memory & streams to replica.",
      databaseAndSchema:
        "In-memory hash table + DLL/LFU buckets + AOF/RDB persistence snapshots.",
      cachingAndMessaging:
        "Active random-sample TTL cleanup + lazy expiration on GET.",
      scalabilityAndReliability:
        "Add shards by migrating slot ranges without downtime.",
      bottlenecksAndTradeoffs:
        "Single hot key hits one shard; mitigate with local L1 cache or key salting (`key#0..N`).",
      futureImprovements:
        "Client-side tracking invalidation and tiered NVMe spill-over.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each Cache Shard runs `CacheShard`, `EvictionPolicy` (LRU/LFU), and `ConsistentHashRing`.",
      solidPrinciplesApplied: [
        "SRP: ConsistentHashRing maps keys to nodes; CacheShard manages local eviction & TTL.",
        "OCP: EvictionPolicy lets you plug LRU or LFU cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Swaps LRU vs LFU eviction policies." },
        { pattern: "Proxy", justification: "ConsistentHashRouter forwards calls to the owning shard." },
      ],
      executionFlow:
        "`router.get(key)` -> `ring.getNode(key)` -> `shard.get(key)` -> checks TTL -> updates recency -> returns value.",
      extensibilityAndTradeoffs:
        "Virtual nodes (e.g., 150 vnodes per physical node) keep key distribution variance under 5%.",
    },
    classDiagram: {
      title: "Distributed Cache Cluster LLD",
      subtitle: "Click Play to trace ConsistentHashRing -> CacheShard -> EvictionPolicy",
      designPatterns: ["Strategy", "Proxy"],
      classes: [
        {
          name: "ConsistentHashRing",
          stereotype: "class",
          patternTag: "Router",
          description: "TreeMap-based hash ring with virtual nodes.",
          attributes: [{ visibility: "-", name: "ring", type: "TreeMap<Integer, CacheNode>" }],
          methods: [{ visibility: "+", name: "getNode", parameters: "key: String", returnType: "CacheNode" }],
        },
        {
          name: "CacheNode",
          stereotype: "class",
          description: "Owns local key-value storage and eviction policy.",
          attributes: [{ visibility: "-", name: "policy", type: "EvictionPolicy" }],
          methods: [
            { visibility: "+", name: "get", parameters: "key: String", returnType: "String" },
            { visibility: "+", name: "put", parameters: "key: String, val: String", returnType: "void" },
          ],
        },
        {
          name: "EvictionPolicy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Tracks key access and selects eviction victim.",
          attributes: [],
          methods: [
            { visibility: "+", name: "keyAccessed", parameters: "key: String", returnType: "void" },
            { visibility: "+", name: "evict", parameters: "", returnType: "String" },
          ],
        },
      ],
      relationships: [
        { from: "ConsistentHashRing", to: "CacheNode", type: "aggregation", label: "routes keys to" },
        { from: "CacheNode", to: "EvictionPolicy", type: "composition", label: "evicts via" },
      ],
    },
    javaCode: {
      code: `public class ConsistentHashRing {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    private final int vnodes;

    public ConsistentHashRing(int vnodes) { this.vnodes = vnodes; }

    public void addNode(String nodeId) {
        for (int i = 0; i < vnodes; i++) {
            ring.put((nodeId + "#" + i).hashCode(), nodeId);
        }
    }

    public String getNode(String key) {
        if (ring.isEmpty()) throw new IllegalStateException("No nodes");
        int hash = key.hashCode();
        Map.Entry<Integer, String> entry = ring.ceilingEntry(hash);
        return (entry != null ? entry : ring.firstEntry()).getValue();
    }
}`,
      explanation: "TreeMap.ceilingEntry() resolves the owning shard in O(log V) time.",
    },
  },

  "sd-hld-case-9": {
    unifiedHld: {
      functionalRequirements: [
        "Crawl billions of web pages starting from seed URLs, extract links, avoid duplicates, and respect `robots.txt` politeness.",
      ],
      nonFunctionalRequirements: [
        "High throughput (thousands of pages/sec), politeness per domain, and resilience to spider traps.",
      ],
      capacityEstimation:
        "1B pages/month (~400 pages/sec avg, ~2,000 peak). ~500 KB/page -> ~500 TB/month.",
      birdEyeArchitecture:
        "**URL Frontier** (Priority + Per-Host Politeness Queues) feeds **Fetcher Workers** (async DNS + HTTP) -> **Content/URL Dedup** (Bloom Filter + SimHash) -> **S3** + **Link Extractor**.",
      components: [
        { name: "URL Frontier", responsibility: "Separates priority queues from per-domain politeness queues." },
        { name: "Fetcher Workers", responsibility: "Checks robots.txt, fetches HTML with timeouts, handles redirects." },
        { name: "Dedup & Parser", responsibility: "Bloom Filter for seen URLs, SimHash for near-duplicate pages." },
      ],
      communicationAndDataFlow:
        "Frontier dispatches URL -> Fetcher downloads HTML -> Parser extracts links -> Bloom Filter drops seen URLs -> new URLs re-enter Frontier.",
      databaseAndSchema:
        "S3/Blob for raw HTML; RocksDB/Cassandra for URL metadata & crawl timestamps.",
      cachingAndMessaging:
        "Local DNS cache per worker + Redis/RocksDB for `robots.txt` TTLs; Kafka between Parser and Frontier.",
      scalabilityAndReliability:
        "Hash domain to Frontier shard so only one queue schedules hits to `example.com`.",
      bottlenecksAndTradeoffs:
        "Unbounded DNS lookups stall threads; use async non-blocking DNS resolvers.",
      futureImprovements:
        "Headless browser pool for JS-rendered SPAs.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Fetcher & Frontier workers run `CrawlerEngine`, `UrlFrontier`, `PolitenessScheduler`, and `Deduplicator`.",
      solidPrinciplesApplied: [
        "SRP: Frontier schedules, Fetcher downloads, Parser extracts, Deduplicator filters.",
        "OCP: Add SimHashDeduplicator or JsRendererFetcher cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Producer-Consumer", justification: "Frontier queues decouple link discovery from HTTP fetching." },
        { pattern: "Strategy", justification: "Deduplicator (BloomFilter vs SimHash) and PolitenessPolicy." },
      ],
      executionFlow:
        "`frontier.nextUrl()` -> `robotsChecker.isAllowed()` -> `fetcher.fetch()` -> `dedup.isSeen()` -> `parser.extractLinks()` -> `frontier.enqueue()`.",
      extensibilityAndTradeoffs:
        "Two-stage Frontier (front queues = priority, back queues = per-host delay) prevents hammering any single domain.",
    },
    classDiagram: {
      title: "Distributed Web Crawler LLD",
      subtitle: "Click Play to trace UrlFrontier -> Fetcher -> Deduplicator -> LinkParser",
      designPatterns: ["Producer-Consumer", "Strategy"],
      classes: [
        {
          name: "CrawlerWorker",
          stereotype: "class",
          description: "Polls frontier, fetches HTML, and enqueues unseen links.",
          attributes: [
            { visibility: "-", name: "frontier", type: "UrlFrontier" },
            { visibility: "-", name: "dedup", type: "Deduplicator" },
          ],
          methods: [{ visibility: "+", name: "crawlNext", parameters: "", returnType: "void" }],
        },
        {
          name: "UrlFrontier",
          stereotype: "interface",
          description: "Priority + per-domain politeness queue.",
          attributes: [],
          methods: [
            { visibility: "+", name: "nextReadyUrl", parameters: "", returnType: "String" },
            { visibility: "+", name: "enqueue", parameters: "url: String, priority: int", returnType: "void" },
          ],
        },
        {
          name: "Deduplicator",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Checks URL or content similarity.",
          attributes: [],
          methods: [{ visibility: "+", name: "markIfUnseen", parameters: "key: String", returnType: "boolean" }],
        },
      ],
      relationships: [
        { from: "CrawlerWorker", to: "UrlFrontier", type: "aggregation", label: "polls & enqueues" },
        { from: "CrawlerWorker", to: "Deduplicator", type: "aggregation", label: "filters seen" },
      ],
    },
    javaCode: {
      code: `public interface Deduplicator {
    boolean markIfUnseen(String url);
}

public class CrawlerWorker {
    private final Set<String> seen = ConcurrentHashMap.newKeySet();
    private final BlockingQueue<String> frontier = new LinkedBlockingQueue<>();

    public void submitSeed(String url) {
        if (seen.add(url)) frontier.offer(url);
    }

    public List<String> processNext(Function<String, List<String>> fetchAndParse) throws InterruptedException {
        String url = frontier.take();
        List<String> discovered = fetchAndParse.apply(url);
        for (String link : discovered) {
            if (seen.add(link)) frontier.offer(link);
        }
        return discovered;
    }
}`,
      explanation: "ConcurrentHashMap.newKeySet().add() atomically deduplicates discovered links.",
    },
  },

  "sd-hld-case-10": {
    unifiedHld: {
      functionalRequirements: [
        "Send multi-channel notifications (Push, SMS, Email) with templates, user opt-in preferences, rate limits, and retries.",
      ],
      nonFunctionalRequirements: [
        "High throughput (10M+ notifications/min), at-least-once delivery with idempotency, and priority lanes (OTP vs Marketing).",
      ],
      capacityEstimation:
        "1B notifications/day (~12k avg, ~100k+ peak during promos/OTP bursts).",
      birdEyeArchitecture:
        "Producers call **Notification API** -> validates preferences & deduplicates -> routes to priority **Kafka topics** (`otp`, `transactional`, `marketing`) -> **Channel Workers** call APNS/FCM/Twilio/SES with retry + DLQ.",
      components: [
        { name: "Notification API & Preference Guard", responsibility: "Checks opt-outs, dedup keys, and templates." },
        { name: "Priority Kafka Topics", responsibility: "Isolates critical OTPs from bulk marketing traffic." },
        { name: "Channel Delivery Workers", responsibility: "Executes vendor HTTP calls with exponential backoff & DLQ." },
      ],
      communicationAndDataFlow:
        "Service -> Notification API -> Preference check -> Kafka (`otp`) -> Push/SMS Worker -> FCM/Twilio -> Delivery Status Webhook.",
      databaseAndSchema:
        "PostgreSQL for `user_preferences`; Cassandra/DynamoDB for `notification_logs(id, user_id, channel, status)`.",
      cachingAndMessaging:
        "Redis caches user preferences & templates; Kafka + DLQ for retries.",
      scalabilityAndReliability:
        "Separate Kafka consumer groups per priority prevent marketing blasts from delaying OTPs.",
      bottlenecksAndTradeoffs:
        "Vendor rate limits (Twilio/FCM); use token buckets per vendor + fallback secondary vendor.",
      futureImprovements:
        "Digest batching and ML send-time optimization.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Notification API and Channel Workers run `NotificationService`, `NotificationChannel` Strategy (`Email`, `SMS`, `Push`), `TemplateEngine`, and `PreferenceService`.",
      solidPrinciplesApplied: [
        "SRP: TemplateEngine renders, PreferenceService filters, Channel sends.",
        "OCP: Add WhatsAppChannel without modifying NotificationService.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "EmailChannel, SmsChannel, PushChannel implement NotificationChannel." },
        { pattern: "Factory", justification: "ChannelFactory selects the channel implementation." },
      ],
      executionFlow:
        "`send(req)` -> check `PreferenceService.isOptedIn()` -> `TemplateEngine.render()` -> `ChannelFactory.get(channel).send()` -> retry on transient failure.",
      extensibilityAndTradeoffs:
        "Idempotency key prevents duplicate SMS/emails when Kafka consumers rebalance.",
    },
  },

  "sd-hld-case-11": {
    unifiedHld: {
      functionalRequirements: [
        "**1:1 Real-Time Chat:** Instant bidirectional message delivery between two users.",
        "**Group Chat:** Send messages to groups (up to 512–1,024 members) without stalling the sender.",
        "**Message Status Receipts:** Track `SENT` (1 grey tick), `DELIVERED` (2 grey ticks), and `READ` (2 blue ticks).",
        "**Online & Last-Seen Presence:** Show whether a contact is online or when they were last active.",
        "**Offline Sync & Encrypted Media:** Queue messages for offline users, push immediately on reconnect, and share photos/videos via S3 + CDN.",
      ],
      nonFunctionalRequirements: [
        "**Low Latency:** Sub-200ms end-to-end delivery for online users.",
        "**High Availability:** Users can always send messages even if individual gateway nodes crash.",
        "**At-Least-Once Delivery:** Zero message loss, paired with client-UUID deduplication so retries never create duplicates.",
        "**Transient Server Storage & Privacy:** Messages are purged from server queues once delivered to cut storage costs and protect privacy (E2EE).",
      ],
      capacityEstimation:
        "2B registered users, 1B DAU, ~200M concurrent WebSockets across ~3,100 gateway pods (~65K sockets/pod), ~100B messages/day (~1.16M avg / ~3.5M peak msg/s).",
      birdEyeArchitecture:
        "Instead of slow HTTP polling, clients hold **persistent WebSockets (`wss://`)** behind a **Layer-4 Load Balancer (NLB)** to stateful **Chat Gateways**. A **Redis Session Registry** tracks `userId -> gatewayNodeId` in sub-millisecond memory. Online messages jump Gateway-to-Gateway via **Kafka / internal gRPC**; offline messages buffer in **Cassandra / ScyllaDB** and trigger **APNs/FCM** push notifications until delivered and purged. Photos/videos upload directly to **S3 + CDN** using pre-signed URLs.",
      components: [
        { name: "L4 Load Balancer (NLB)", responsibility: "Distributes long-lived TCP/WebSocket connections across Chat Gateways without breaking socket state." },
        { name: "Chat Gateway Servers (Stateful)", responsibility: "Maintain persistent WebSocket connections, handle heartbeats, and push frames to connected devices." },
        { name: "Session Registry (Redis)", responsibility: "Stores `userId -> gatewayNodeId` mappings, last-seen heartbeats, monotonic sequence IDs, and `SETNX` dedup keys." },
        { name: "Message Broker (Kafka)", responsibility: "Handles cross-node message forwarding and asynchronous 512-member group fan-out without blocking sender threads." },
        { name: "Transient Inbox (Cassandra)", responsibility: "High-write LSM-tree store holding undelivered messages partitioned by `(recipient_id, device_id)` with 30-day TTL." },
        { name: "Push & Media (APNs/FCM + S3/CDN)", responsibility: "Wakes offline devices via Apple/Google push and serves AES-encrypted media blobs via Edge CDN." },
      ],
      communicationAndDataFlow:
        "**Protocols:**\n• **Client ↔ Chat Gateway:** Persistent WebSocket (`wss://`) for real-time JSON/Protobuf frames.\n• **Client ↔ Auth / Media APIs:** HTTPS REST for login and fetching pre-signed S3 upload URLs.\n• **Gateway ↔ Gateway:** Kafka node-forwarding topics or internal gRPC.\n\n**Online 1:1 Flow:**\n1. Client A sends `{msgId, to: userB, ciphertext}` over WebSocket to Gateway 1.\n2. Gateway 1 checks Redis `SETNX` (idempotency), generates `sequenceId`, and returns `ACK_SENT` (1 grey tick) to Client A.\n3. Gateway 1 queries Redis for `userB`'s node (`Gateway 2`) and forwards the frame via Kafka/gRPC.\n4. Gateway 2 pushes the frame down Client B's WebSocket. Client B replies `ACK_DELIVERED` (2 grey ticks) and later `ACK_READ` (2 blue ticks).\n\n**Offline Flow:**\n1. If Redis returns `null` (Bob is offline), the router writes the message to Cassandra `offline_inbox` and triggers APNs/FCM push.\n2. When Bob reconnects, his Gateway drains `offline_inbox` in order and deletes rows upon `ACK_DELIVERED`.",
      databaseAndSchema:
        "**Why Cassandra / ScyllaDB (LSM-Tree) over PostgreSQL:** Messaging workloads are overwhelmingly write- and delete-heavy (insert on send, delete on `ACK_DELIVERED`). LSM-trees append sequentially to disk and handle high write throughput + TTL auto-purges far better than B-tree relational tables.\n\n• **Table:** `offline_inbox(recipient_id UUID, device_id INT, msg_id TIMEUUID, sender_id UUID, payload BLOB, PRIMARY KEY ((recipient_id, device_id), msg_id))` with `default_time_to_live = 2592000` (30 days).",
      cachingAndMessaging:
        "• **Redis:** Stores `userId -> gatewayNodeId`, online heartbeat TTLs, `nextSequenceId(chatId)`, and `SETNX` idempotency keys.\n• **Kafka:** Decouples 512-member group fan-out (`group-fanout` partitioned by `group_id`) and cross-gateway routing.\n• **S3 + Edge CDN:** Caches client-encrypted media blobs using pre-signed URLs so heavy video/image bytes never touch WebSocket memory.",
      scalabilityAndReliability:
        "• **Horizontal Gateway Scaling:** Each tuned Linux gateway holds ~50K–100K sockets; add gateways behind L4 NLB as concurrent sockets grow.\n• **Node Crash Recovery:** If Gateway 1 crashes, clients reconnect with exponential backoff to Gateway 2 and refresh Redis with their new node.\n• **Cassandra Partitioning & Replication:** Partitioned by `recipient_id` (sequential single-partition drain on reconnect) with `RF=3` across 3 AZs.",
      bottlenecksAndTradeoffs:
        "• **Presence Broadcast Storms:** Pushing 'Online' to 500 contacts every time a user opens the app creates huge fan-out spikes. **Fix:** Lazy pull-on-demand presence only when a chat window opens.\n• **Media Bandwidth Saturation:** Sending images/videos over WebSockets chokes socket RAM. **Fix:** Direct-to-S3 pre-signed upload + send only the CDN URL inside the E2EE packet.\n• **Transient vs Server History:** Purging delivered messages cuts storage by orders of magnitude, trading off instant history sync on brand-new devices without a local/cloud backup.",
      futureImprovements:
        "• **End-to-End Encryption (Signal Protocol):** Public pre-keys on Key Server let clients encrypt locally using Double Ratchet + Sender Keys for groups.\n• **Multi-Device Sync:** Store active `deviceIds` per `userId` in Redis and fan out messages to linked Web/Desktop clients independently.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each **Chat Gateway** pod is split into focused components:\n• `ChatWebSocketHandler` — WebSocket entry point receiving & emitting frames.\n• `ConnectionManager` — maintains the local active socket map.\n• `MessageRouter` — orchestrates dedup, sequencing, and routing.\n• `DeliveryStrategy` — picks local push, remote Kafka forward, or offline Cassandra queue.\n• `ChatStorageRepository` — abstracts Redis session lookup and Cassandra persistence.",
      solidPrinciplesApplied: [
        "**Single Responsibility (SRP):** `ConnectionManager` manages local WebSocket sessions; `MessageRouter` orchestrates routing/ACKs; `ChatStorageRepository` isolates Redis/Cassandra access.",
        "**Open/Closed (OCP):** Adding a new delivery channel (e.g., WebPush or Multi-Device Fanout) only adds a new `DeliveryStrategy` bean without modifying `MessageRouter`.",
        "**Dependency Inversion (DIP):** `MessageRouter` depends on `ChatStorageRepository` and `DeliveryStrategy` interfaces rather than concrete database or network drivers.",
      ],
      designPatternsUsed: [
        {
          pattern: "Strategy",
          problemWithoutPattern: "Nested `if (local) ... else if (remote) ... else ...` blocks inside `MessageRouter` make routing brittle and hard to test.",
          justification: "`LocalDeliveryStrategy`, `RemoteNodeDeliveryStrategy`, and `OfflineDeliveryStrategy` cleanly encapsulate how a packet reaches a user based on connection state.",
        },
        {
          pattern: "Builder",
          problemWithoutPattern: "Telescoping constructors for `MessagePacket` when `ACK` frames don't need text payloads.",
          justification: "`MessagePacket.builder()` constructs clean, readable packets with only the relevant fields.",
        },
        {
          pattern: "Singleton (Spring Beans)",
          justification: "`ConnectionManager` and `MessageRouter` are singletons per Gateway pod so all Netty/Tomcat threads share one `ConcurrentHashMap` of live sockets.",
        },
      ],
      executionFlow:
        "1. On connect, `ChatWebSocketHandler.afterConnectionEstablished()` registers the socket in `ConnectionManager`, updates Redis (`userId -> currentNodeId`), and drains pending messages from `offline_inbox`.\n2. When `handleTextMessage()` receives a frame, `MessageRouter.routeIncoming()` checks `HEARTBEAT` or `ACK_DELIVERED`/`ACK_READ` (deleting from Cassandra on delivery ACK), checks `isDuplicate()`, assigns `sequenceId`, sends `ACK_SENT`, and picks the matching `DeliveryStrategy`.",
      extensibilityAndTradeoffs:
        "Synchronizing per `WebSocketSession` inside `ConnectionManager.sendLocal()` prevents concurrent WebSocket frame corruption under Spring WebSocket while keeping other users' writes lock-free. Abstracting `ChatStorageRepository` allows unit-testing routing with an in-memory mock.",
    },
    classDiagram: {
      title: "WhatsApp Gateway & Message Router LLD Class Diagram",
      subtitle: "Press Play to trace WebSocket receive -> Idempotency -> DeliveryStrategy selection -> Local/Remote/Offline delivery",
      designPatterns: ["Strategy", "Builder", "Dependency Inversion", "Singleton"],
      classes: [
        {
          name: "ChatWebSocketHandler",
          stereotype: "class",
          patternTag: "Entry Point",
          description: "Handles WebSocket connect, incoming text frames, and disconnect cleanup.",
          attributes: [
            { visibility: "-", name: "connectionManager", type: "ConnectionManager" },
            { visibility: "-", name: "messageRouter", type: "MessageRouter" },
            { visibility: "-", name: "storageRepo", type: "ChatStorageRepository" },
          ],
          methods: [
            { visibility: "+", name: "afterConnectionEstablished", parameters: "session: WebSocketSession", returnType: "void" },
            { visibility: "+", name: "handleTextMessage", parameters: "session, message", returnType: "void" },
            { visibility: "+", name: "afterConnectionClosed", parameters: "session, status", returnType: "void" },
          ],
        },
        {
          name: "ConnectionManager",
          stereotype: "class",
          patternTag: "Singleton",
          description: "Tracks live WebSocketSession objects in local pod RAM with thread-safe writes.",
          attributes: [
            { visibility: "-", name: "activeSessions", type: "ConcurrentHashMap<String, WebSocketSession>" },
          ],
          methods: [
            { visibility: "+", name: "register", parameters: "userId: String, session", returnType: "void" },
            { visibility: "+", name: "remove", parameters: "userId: String", returnType: "void" },
            { visibility: "+", name: "sendLocal", parameters: "userId: String, json: String", returnType: "boolean" },
          ],
        },
        {
          name: "MessageRouter",
          stereotype: "class",
          patternTag: "Orchestrator",
          description: "Checks deduplication, assigns sequenceId, emits ACK_SENT, and delegates to DeliveryStrategy.",
          attributes: [
            { visibility: "-", name: "storageRepo", type: "ChatStorageRepository" },
            { visibility: "-", name: "strategies", type: "List<DeliveryStrategy>" },
            { visibility: "-", name: "currentNodeId", type: "String" },
          ],
          methods: [
            { visibility: "+", name: "routeIncoming", parameters: "packet: MessagePacket", returnType: "void" },
            { visibility: "+", name: "deliverToUser", parameters: "userId: String, packet", returnType: "void" },
          ],
        },
        {
          name: "DeliveryStrategy",
          stereotype: "interface",
          patternTag: "Strategy",
          description: "Selects Local, RemoteNode (Kafka), or Offline (Cassandra) delivery based on user node.",
          attributes: [],
          methods: [
            { visibility: "+", name: "supports", parameters: "targetNode: String, currentNode: String", returnType: "boolean" },
            { visibility: "+", name: "deliver", parameters: "userId, targetNode, packet", returnType: "void" },
          ],
        },
        {
          name: "ChatStorageRepository",
          stereotype: "interface",
          patternTag: "DIP Boundary",
          description: "Abstracts Redis session/dedup lookups and Cassandra offline_inbox persistence.",
          attributes: [],
          methods: [
            { visibility: "+", name: "isDuplicate", parameters: "messageId: String", returnType: "boolean" },
            { visibility: "+", name: "nextSequenceId", parameters: "chatId: String", returnType: "long" },
            { visibility: "+", name: "getUserNode", parameters: "userId: String", returnType: "String" },
            { visibility: "+", name: "saveOfflineMessage", parameters: "userId, packet", returnType: "void" },
          ],
        },
        {
          name: "MessagePacket",
          stereotype: "class",
          patternTag: "Builder",
          description: "Payload carrying messageId, conversationId, sender/recipient, PacketType, and sequenceId.",
          attributes: [
            { visibility: "-", name: "messageId", type: "String" },
            { visibility: "-", name: "type", type: "PacketType" },
            { visibility: "-", name: "sequenceId", type: "long" },
          ],
          methods: [],
        },
      ],
      relationships: [
        { from: "ChatWebSocketHandler", to: "ConnectionManager", type: "aggregation", label: "registers & closes" },
        { from: "ChatWebSocketHandler", to: "MessageRouter", type: "aggregation", label: "routes frames" },
        { from: "MessageRouter", to: "DeliveryStrategy", type: "dependency", label: "picks strategy" },
        { from: "MessageRouter", to: "ChatStorageRepository", type: "dependency", label: "dedup & node lookup" },
        { from: "MessageRouter", to: "MessagePacket", type: "dependency", label: "sequences & ACKs" },
      ],
    },
    javaCode: {
      code: `public enum PacketType {
    TEXT, ACK_SENT, ACK_DELIVERED, ACK_READ, HEARTBEAT
}

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class MessagePacket {
    private String messageId;
    private String conversationId;
    private String senderId;
    private String recipientId;
    private boolean isGroup;
    private PacketType type;
    private String payload;
    private long sequenceId;
    private long timestamp;
}

public interface ChatStorageRepository {
    boolean isDuplicate(String messageId);
    long nextSequenceId(String conversationId);
    void registerUserNode(String userId, String nodeId);
    void removeUserNode(String userId);
    String getUserNode(String userId);
    void saveOfflineMessage(String recipientId, MessagePacket packet);
    void deleteOfflineMessage(String recipientId, long sequenceId);
    List<MessagePacket> fetchAndClearOfflineInbox(String userId);
}

@Component
public class ConnectionManager {
    private final ConcurrentHashMap<String, WebSocketSession> activeSessions = new ConcurrentHashMap<>();

    public void register(String userId, WebSocketSession session) { activeSessions.put(userId, session); }
    public void remove(String userId) { activeSessions.remove(userId); }

    public boolean sendLocal(String userId, String jsonPayload) {
        WebSocketSession session = activeSessions.get(userId);
        if (session == null || !session.isOpen()) return false;
        try {
            // Synchronize per session so concurrent threads never interleave WebSocket frames
            synchronized (session) {
                session.sendMessage(new TextMessage(jsonPayload));
            }
            return true;
        } catch (IOException e) {
            remove(userId);
            return false;
        }
    }
}

public interface DeliveryStrategy {
    boolean supports(String targetNode, String currentNode);
    void deliver(String targetUserId, String targetNode, MessagePacket packet) throws Exception;
}

@Component @RequiredArgsConstructor
public class LocalDeliveryStrategy implements DeliveryStrategy {
    private final ConnectionManager connectionManager;
    private final ChatStorageRepository storageRepo;
    private final ObjectMapper objectMapper;

    @Override
    public boolean supports(String targetNode, String currentNode) {
        return currentNode.equals(targetNode);
    }

    @Override
    public void deliver(String targetUserId, String targetNode, MessagePacket packet) throws Exception {
        boolean sent = connectionManager.sendLocal(targetUserId, objectMapper.writeValueAsString(packet));
        if (!sent && packet.getType() == PacketType.TEXT) {
            storageRepo.saveOfflineMessage(targetUserId, packet); // Fallback if socket closed mid-flight
        }
    }
}

@Component @RequiredArgsConstructor
public class RemoteNodeDeliveryStrategy implements DeliveryStrategy {
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    @Override
    public boolean supports(String targetNode, String currentNode) {
        return targetNode != null && !currentNode.equals(targetNode);
    }

    @Override
    public void deliver(String targetUserId, String targetNode, MessagePacket packet) throws Exception {
        kafkaTemplate.send("node-forward-" + targetNode, targetUserId, objectMapper.writeValueAsString(packet));
    }
}

@Component @RequiredArgsConstructor
public class OfflineDeliveryStrategy implements DeliveryStrategy {
    private final ChatStorageRepository storageRepo;

    @Override
    public boolean supports(String targetNode, String currentNode) { return targetNode == null; }

    @Override
    public void deliver(String targetUserId, String targetNode, MessagePacket packet) {
        if (packet.getType() == PacketType.TEXT) {
            storageRepo.saveOfflineMessage(targetUserId, packet); // Triggers async APNs/FCM push
        }
    }
}

@Service @RequiredArgsConstructor
public class MessageRouter {
    private final ChatStorageRepository storageRepo;
    private final ConnectionManager connectionManager;
    private final List<DeliveryStrategy> deliveryStrategies;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    @Value("\${chat.node.id}") private String currentNodeId;

    public void routeIncoming(MessagePacket packet) throws Exception {
        if (packet.getType() == PacketType.HEARTBEAT) {
            storageRepo.registerUserNode(packet.getSenderId(), currentNodeId);
            return;
        }
        if (packet.getType() == PacketType.ACK_DELIVERED || packet.getType() == PacketType.ACK_READ) {
            if (packet.getType() == PacketType.ACK_DELIVERED) {
                storageRepo.deleteOfflineMessage(packet.getSenderId(), packet.getSequenceId());
            }
            deliverToUser(packet.getRecipientId(), packet);
            return;
        }
        if (storageRepo.isDuplicate(packet.getMessageId())) {
            sendSentAck(packet); // Idempotent retry
            return;
        }
        packet.setSequenceId(storageRepo.nextSequenceId(packet.getConversationId()));
        packet.setTimestamp(System.currentTimeMillis());
        sendSentAck(packet);

        if (packet.isGroup()) {
            kafkaTemplate.send("group-fanout", packet.getConversationId(), objectMapper.writeValueAsString(packet));
        } else {
            deliverToUser(packet.getRecipientId(), packet);
        }
    }

    public void deliverToUser(String targetUserId, MessagePacket packet) throws Exception {
        String targetNode = storageRepo.getUserNode(targetUserId);
        for (DeliveryStrategy strategy : deliveryStrategies) {
            if (strategy.supports(targetNode, currentNodeId)) {
                strategy.deliver(targetUserId, targetNode, packet);
                return;
            }
        }
    }

    private void sendSentAck(MessagePacket original) throws Exception {
        MessagePacket ack = MessagePacket.builder()
            .messageId(original.getMessageId())
            .conversationId(original.getConversationId())
            .senderId("SERVER").recipientId(original.getSenderId())
            .type(PacketType.ACK_SENT).sequenceId(original.getSequenceId())
            .timestamp(System.currentTimeMillis()).build();
        connectionManager.sendLocal(original.getSenderId(), objectMapper.writeValueAsString(ack));
    }
}

@Component @RequiredArgsConstructor
public class ChatWebSocketHandler extends TextWebSocketHandler {
    private final ConnectionManager connectionManager;
    private final ChatStorageRepository storageRepo;
    private final MessageRouter messageRouter;
    private final ObjectMapper objectMapper;
    @Value("\${chat.node.id}") private String currentNodeId;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String userId = (String) session.getAttributes().get("userId");
        connectionManager.register(userId, session);
        storageRepo.registerUserNode(userId, currentNodeId);
        for (MessagePacket pending : storageRepo.fetchAndClearOfflineInbox(userId)) {
            connectionManager.sendLocal(userId, objectMapper.writeValueAsString(pending));
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        MessagePacket packet = objectMapper.readValue(message.getPayload(), MessagePacket.class);
        packet.setSenderId((String) session.getAttributes().get("userId"));
        messageRouter.routeIncoming(packet);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String userId = (String) session.getAttributes().get("userId");
        if (userId != null) {
            connectionManager.remove(userId);
            storageRepo.removeUserNode(userId);
        }
    }
}`,
      explanation: "Strategy Pattern cleanly separates local WebSocket push, cross-node Kafka forwarding, and offline Cassandra queuing, while per-session synchronization prevents concurrent frame corruption.",
    },
    codeFiles: [
      {
        fileName: "PacketType.java",
        role: "Enum defining frame types: TEXT, ACK_SENT, ACK_DELIVERED, ACK_READ, HEARTBEAT.",
        code: `public enum PacketType {
    TEXT, ACK_SENT, ACK_DELIVERED, ACK_READ, HEARTBEAT
}`,
      },
      {
        fileName: "MessagePacket.java",
        role: "Builder-based payload carrying messageId, conversationId, sender/recipient, type, and monotonic sequenceId.",
        code: `@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessagePacket {
    private String messageId;
    private String conversationId;
    private String senderId;
    private String recipientId;
    private boolean isGroup;
    private PacketType type;
    private String payload;
    private long sequenceId;
    private long timestamp;
}`,
      },
      {
        fileName: "ChatStorageRepository.java",
        role: "DIP interface abstracting Redis (sessions, dedup, sequence) and Cassandra (offline_inbox).",
        code: `public interface ChatStorageRepository {
    boolean isDuplicate(String messageId);
    long nextSequenceId(String conversationId);
    void registerUserNode(String userId, String nodeId);
    void removeUserNode(String userId);
    String getUserNode(String userId);
    void saveOfflineMessage(String recipientId, MessagePacket packet);
    void deleteOfflineMessage(String recipientId, long sequenceId);
    List<MessagePacket> fetchAndClearOfflineInbox(String userId);
}`,
      },
      {
        fileName: "ConnectionManager.java",
        role: "Singleton per Gateway node managing active WebSocketSession objects with per-session thread safety.",
        code: `@Component
public class ConnectionManager {
    private final ConcurrentHashMap<String, WebSocketSession> activeSessions = new ConcurrentHashMap<>();

    public void register(String userId, WebSocketSession session) {
        activeSessions.put(userId, session);
    }

    public void remove(String userId) {
        activeSessions.remove(userId);
    }

    public boolean sendLocal(String userId, String jsonPayload) {
        WebSocketSession session = activeSessions.get(userId);
        if (session == null || !session.isOpen()) return false;
        try {
            // Synchronize per session so concurrent threads never interleave WebSocket frames
            synchronized (session) {
                session.sendMessage(new TextMessage(jsonPayload));
            }
            return true;
        } catch (IOException e) {
            remove(userId);
            return false;
        }
    }
}`,
      },
      {
        fileName: "DeliveryStrategy.java",
        role: "Strategy interface + Local, RemoteNode (Kafka), and Offline (Cassandra) implementations.",
        code: `public interface DeliveryStrategy {
    boolean supports(String targetNode, String currentNode);
    void deliver(String targetUserId, String targetNode, MessagePacket packet) throws Exception;
}

@Component
@RequiredArgsConstructor
public class LocalDeliveryStrategy implements DeliveryStrategy {
    private final ConnectionManager connectionManager;
    private final ChatStorageRepository storageRepo;
    private final ObjectMapper objectMapper;

    @Override
    public boolean supports(String targetNode, String currentNode) {
        return currentNode.equals(targetNode);
    }

    @Override
    public void deliver(String targetUserId, String targetNode, MessagePacket packet) throws Exception {
        boolean sent = connectionManager.sendLocal(targetUserId, objectMapper.writeValueAsString(packet));
        if (!sent && packet.getType() == PacketType.TEXT) {
            storageRepo.saveOfflineMessage(targetUserId, packet);
        }
    }
}

@Component
@RequiredArgsConstructor
public class RemoteNodeDeliveryStrategy implements DeliveryStrategy {
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    @Override
    public boolean supports(String targetNode, String currentNode) {
        return targetNode != null && !currentNode.equals(targetNode);
    }

    @Override
    public void deliver(String targetUserId, String targetNode, MessagePacket packet) throws Exception {
        kafkaTemplate.send("node-forward-" + targetNode, targetUserId, objectMapper.writeValueAsString(packet));
    }
}

@Component
@RequiredArgsConstructor
public class OfflineDeliveryStrategy implements DeliveryStrategy {
    private final ChatStorageRepository storageRepo;

    @Override
    public boolean supports(String targetNode, String currentNode) {
        return targetNode == null;
    }

    @Override
    public void deliver(String targetUserId, String targetNode, MessagePacket packet) {
        if (packet.getType() == PacketType.TEXT) {
            storageRepo.saveOfflineMessage(targetUserId, packet);
        }
    }
}`,
      },
      {
        fileName: "MessageRouter.java",
        role: "Orchestrates deduplication, sequence generation, SENT/DELIVERED/READ ACKs, and Strategy dispatch.",
        code: `@Service
@RequiredArgsConstructor
public class MessageRouter {
    private final ChatStorageRepository storageRepo;
    private final ConnectionManager connectionManager;
    private final List<DeliveryStrategy> deliveryStrategies;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    @Value("\${chat.node.id}") private String currentNodeId;

    public void routeIncoming(MessagePacket packet) throws Exception {
        if (packet.getType() == PacketType.HEARTBEAT) {
            storageRepo.registerUserNode(packet.getSenderId(), currentNodeId);
            return;
        }
        if (packet.getType() == PacketType.ACK_DELIVERED || packet.getType() == PacketType.ACK_READ) {
            if (packet.getType() == PacketType.ACK_DELIVERED) {
                storageRepo.deleteOfflineMessage(packet.getSenderId(), packet.getSequenceId());
            }
            deliverToUser(packet.getRecipientId(), packet);
            return;
        }
        if (storageRepo.isDuplicate(packet.getMessageId())) {
            sendSentAck(packet);
            return;
        }
        packet.setSequenceId(storageRepo.nextSequenceId(packet.getConversationId()));
        packet.setTimestamp(System.currentTimeMillis());
        sendSentAck(packet);

        if (packet.isGroup()) {
            kafkaTemplate.send("group-fanout", packet.getConversationId(), objectMapper.writeValueAsString(packet));
        } else {
            deliverToUser(packet.getRecipientId(), packet);
        }
    }

    public void deliverToUser(String targetUserId, MessagePacket packet) throws Exception {
        String targetNode = storageRepo.getUserNode(targetUserId);
        for (DeliveryStrategy strategy : deliveryStrategies) {
            if (strategy.supports(targetNode, currentNodeId)) {
                strategy.deliver(targetUserId, targetNode, packet);
                return;
            }
        }
    }

    private void sendSentAck(MessagePacket original) throws Exception {
        MessagePacket ack = MessagePacket.builder()
            .messageId(original.getMessageId())
            .conversationId(original.getConversationId())
            .senderId("SERVER").recipientId(original.getSenderId())
            .type(PacketType.ACK_SENT).sequenceId(original.getSequenceId())
            .timestamp(System.currentTimeMillis()).build();
        connectionManager.sendLocal(original.getSenderId(), objectMapper.writeValueAsString(ack));
    }
}`,
      },
      {
        fileName: "ChatWebSocketHandler.java",
        role: "Spring WebSocket entry point: registers sessions, drains offline inbox on connect, and routes frames.",
        code: `@Component
@RequiredArgsConstructor
public class ChatWebSocketHandler extends TextWebSocketHandler {
    private final ConnectionManager connectionManager;
    private final ChatStorageRepository storageRepo;
    private final MessageRouter messageRouter;
    private final ObjectMapper objectMapper;
    @Value("\${chat.node.id}") private String currentNodeId;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String userId = (String) session.getAttributes().get("userId");
        connectionManager.register(userId, session);
        storageRepo.registerUserNode(userId, currentNodeId);
        for (MessagePacket pending : storageRepo.fetchAndClearOfflineInbox(userId)) {
            connectionManager.sendLocal(userId, objectMapper.writeValueAsString(pending));
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        MessagePacket packet = objectMapper.readValue(message.getPayload(), MessagePacket.class);
        packet.setSenderId((String) session.getAttributes().get("userId"));
        messageRouter.routeIncoming(packet);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String userId = (String) session.getAttributes().get("userId");
        if (userId != null) {
            connectionManager.remove(userId);
            storageRepo.removeUserNode(userId);
        }
    }
}`,
      },
    ],
  },

  "sd-hld-case-12": {
    unifiedHld: {
      functionalRequirements: [
        "Multi-tenant workspaces with public/private channels, threaded replies, persistent history, unread watermarks, and full-text search.",
      ],
      nonFunctionalRequirements: [
        "Real-time WebSocket fan-out (< 100ms), durable searchable history, and tenant isolation.",
      ],
      capacityEstimation:
        "50M DAU, 1B messages/day (~12k avg / ~60k peak msg/sec), ~2 TB/day text + search index.",
      birdEyeArchitecture:
        "**WebSocket Edge Gateways** connect to **Channel Router Pods** -> persist messages in **Vitess/PostgreSQL** (sharded by `workspace_id`), index in **Elasticsearch**, and fan out via **Kafka / Redis PubSub**.",
      components: [
        { name: "Channel Router", responsibility: "Validates RBAC membership and persists channel messages." },
        { name: "Unread Watermark Service", responsibility: "Tracks `last_read_ts` per `(user_id, channel_id)` instead of per-message flags." },
        { name: "Search Indexer", responsibility: "Consumes Kafka messages into tenant-scoped Elasticsearch indices." },
      ],
      communicationAndDataFlow:
        "User posts in `#eng` -> Channel Router writes DB + Kafka -> Edge Gateways push to active channel subscribers -> Search worker indexes.",
      databaseAndSchema:
        "Sharded SQL `messages(workspace_id, channel_id, msg_id, thread_id, body)` + `read_cursors(user_id, channel_id, last_read_msg_id)`.",
      cachingAndMessaging:
        "Redis caches recent 100 messages per hot channel and user channel memberships; Kafka fans out events.",
      scalabilityAndReliability:
        "Shard by `workspace_id`; store unread count as a single cursor timestamp rather than N×M per-message rows.",
      bottlenecksAndTradeoffs:
        "Per-message read receipts explode to billions of rows in 10k-member channels; cursor watermarks keep writes O(1).",
      futureImprovements:
        "Huddles (WebRTC SFU) and Slack Connect cross-org federation.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Channel Router & Unread Service implement `Workspace`, `Channel`, `Thread`, `ChannelMessage`, and `ReadWatermark`.",
      solidPrinciplesApplied: [
        "SRP: Channel manages membership & messages; ReadWatermark tracks unread counts.",
        "OCP: Add Reaction or FileAttachment decorators cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Observer", justification: "Connected workspace members subscribe to Channel events." },
        { pattern: "Composite", justification: "ChannelMessage can contain nested Thread replies uniformly." },
      ],
      executionFlow:
        "`Channel.postMessage(user, text, parentId)` -> checks `hasAccess(user)` -> persists `ChannelMessage` -> notifies `ChannelObserver`s -> updates author's `ReadWatermark`.",
      extensibilityAndTradeoffs:
        "Modeling threads as `parentMessageId` on `ChannelMessage` avoids duplicating storage tables.",
    },
    classDiagram: {
      title: "Slack / Discord Channel LLD",
      subtitle: "Click Play to trace Channel.postMessage -> ReadWatermark -> Observer broadcast",
      designPatterns: ["Observer", "Composite"],
      classes: [
        {
          name: "Channel",
          stereotype: "class",
          description: "Manages members, messages, and real-time subscriber notifications.",
          attributes: [
            { visibility: "-", name: "channelId", type: "String" },
            { visibility: "-", name: "members", type: "Set<String>" },
          ],
          methods: [{ visibility: "+", name: "postMessage", parameters: "userId: String, body: String", returnType: "ChannelMessage" }],
        },
        {
          name: "ChannelMessage",
          stereotype: "class",
          description: "Supports top-level messages and threaded replies via parentId.",
          attributes: [
            { visibility: "-", name: "id", type: "long" },
            { visibility: "-", name: "parentId", type: "Long" },
          ],
          methods: [{ visibility: "+", name: "isThreadReply", parameters: "", returnType: "boolean" }],
        },
        {
          name: "ReadWatermarkStore",
          stereotype: "class",
          description: "Tracks lastReadMessageId per (userId, channelId) in O(1).",
          attributes: [],
          methods: [{ visibility: "+", name: "markRead", parameters: "userId: String, channelId: String, msgId: long", returnType: "void" }],
        },
      ],
      relationships: [
        { from: "Channel", to: "ChannelMessage", type: "composition", label: "contains", multiplicity: "0..*" },
        { from: "Channel", to: "ReadWatermarkStore", type: "dependency", label: "updates cursor" },
      ],
    },
    javaCode: {
      code: `public class ReadWatermarkStore {
    private final ConcurrentHashMap<String, Long> cursors = new ConcurrentHashMap<>();

    public void markRead(String userId, String channelId, long msgId) {
        String key = userId + ":" + channelId;
        cursors.merge(key, msgId, Math::max);
    }

    public long getLastRead(String userId, String channelId) {
        return cursors.getOrDefault(userId + ":" + channelId, 0L);
    }
}`,
      explanation: "Math::max in ConcurrentHashMap.merge() guarantees monotonic unread watermarks.",
    },
  },
};
