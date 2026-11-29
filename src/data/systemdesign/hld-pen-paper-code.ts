import { PenPaperCode } from "@/types";

export const hldPenPaperCode: Record<string, PenPaperCode> = {
  // Case 1: URL Shortener
  "sd-hld-case-1": {
    title: "TinyURL (URL Shortener) Pen & Paper Implementation",
    designPatterns: ["Base62 Encoding", "Snowflake ID Generator", "Repository Pattern"],
    classDiagramAscii: `┌──────────────────────────────────────────────┐
│            UrlShortenerService               │
├──────────────────────────────────────────────┤
│ - idGenerator: SnowflakeIdGenerator          │
│ - urlRepository: UrlRepository               │
│ - cache: CacheService                        │
├──────────────────────────────────────────────┤
│ + shortenUrl(longUrl: String): String        │
│ + getLongUrl(shortKey: String): String       │
└──────────────────────┬───────────────────────┘
                       │ uses
                       ▼
┌──────────────────────────────────────────────┐
│           SnowflakeIdGenerator               │
├──────────────────────────────────────────────┤
│ - epoch: long                                │
│ - datacenterId: long                         │
│ - workerId: long                             │
│ - sequence: long                             │
│ - lastTimestamp: long                        │
├──────────────────────────────────────────────┤
│ + nextId(): synchronized long                │
└──────────────────────────────────────────────┘
                       │ converts
                       ▼
┌──────────────────────────────────────────────┐
│                Base62Encoder                 │
├──────────────────────────────────────────────┤
│ - BASE62: String = "0..9a..zA..Z"            │
├──────────────────────────────────────────────┤
│ + encode(id: long): String                   │
│ + decode(shortKey: String): long             │
└──────────────────────────────────────────────┘`,
    language: "java",
    code: `import java.util.concurrent.ConcurrentHashMap;

// 1. Base62 Bijective Encoding (Converts 64-bit ID to 7-char alphanumeric key)
public class Base62Encoder {
    private static final String BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final int BASE = BASE62.length();

    public static String encode(long id) {
        StringBuilder sb = new StringBuilder();
        while (id > 0) {
            sb.append(BASE62.charAt((int) (id % BASE)));
            id /= BASE;
        }
        return sb.reverse().toString();
    }

    public static long decode(String shortKey) {
        long id = 0;
        for (char c : shortKey.toCharArray()) {
            id = id * BASE + BASE62.indexOf(c);
        }
        return id;
    }
}

// 2. Thread-Safe Monotonic 64-bit Snowflake ID Generator (Zero Collision)
public class SnowflakeIdGenerator {
    private final long workerId;
    private final long datacenterId;
    private long sequence = 0L;
    private long lastTimestamp = -1L;

    public SnowflakeIdGenerator(long workerId, long datacenterId) {
        this.workerId = workerId;
        this.datacenterId = datacenterId;
    }

    public synchronized long nextId() {
        long currentTimestamp = System.currentTimeMillis();
        if (currentTimestamp == lastTimestamp) {
            sequence = (sequence + 1) & 4095; // 12 bits sequence
            if (sequence == 0) {
                while (currentTimestamp <= lastTimestamp) {
                    currentTimestamp = System.currentTimeMillis();
                }
            }
        } else {
            sequence = 0L;
        }
        lastTimestamp = currentTimestamp;

        // 41 bits timestamp | 5 bits datacenter | 5 bits worker | 12 bits sequence
        return ((currentTimestamp - 1700000000000L) << 22)
                | (datacenterId << 17)
                | (workerId << 12)
                | sequence;
    }
}

// 3. Complete URL Shortener Service (with O(1) Cache Lookup)
public class UrlShortenerService {
    private final SnowflakeIdGenerator idGen = new SnowflakeIdGenerator(1, 1);
    private final ConcurrentHashMap<String, String> shortToLongMap = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, String> longToShortCache = new ConcurrentHashMap<>();

    public String shortenUrl(String longUrl) {
        if (longToShortCache.containsKey(longUrl)) {
            return longToShortCache.get(longUrl);
        }
        long uniqueId = idGen.nextId();
        String shortKey = Base62Encoder.encode(uniqueId);

        shortToLongMap.put(shortKey, longUrl);
        longToShortCache.put(longUrl, shortKey);
        return "https://tiny.url/" + shortKey;
    }

    public String getOriginalUrl(String shortKey) {
        return shortToLongMap.get(shortKey); // O(1) lookup
    }
}`,
    explanation: "Combines Twitter Snowflake for collision-free distributed 64-bit sequence IDs with Base62 bijective encoding for 7-character URLs.",
    interviewTalkingPoints: [
      "Explain why MD5/SHA-256 truncation causes hash collisions, whereas Snowflake sequence + Base62 has mathematically zero collisions.",
      "Base62 uses [0-9, a-z, A-Z] (62 characters). 62^7 = 3.52 trillion distinct URLs with zero collisions.",
      "In production, Cassandra/DynamoDB stores the short_key as primary partition key for O(1) lookup, paired with Redis LRU caching."
    ]
  },

  // Case 2: Rate Limiter
  "sd-hld-case-2": {
    title: "Distributed Rate Limiter Pen & Paper Implementation",
    designPatterns: ["Strategy Pattern", "Token Bucket Algorithm", "Lazy Refill Optimization"],
    classDiagramAscii: `┌──────────────────────────────────────────────┐
│               «interface»                    │
│               RateLimiter                    │
├──────────────────────────────────────────────┤
│ + allowRequest(clientId: String): boolean    │
└──────────────────────▲───────────────────────┘
                       │ implements
┌──────────────────────┴───────────────────────┐
│          TokenBucketRateLimiter              │
├──────────────────────────────────────────────┤
│ - buckets: ConcurrentHashMap<String, Bucket> │
│ - defaultCapacity: long                      │
│ - defaultRefillRate: double                  │
├──────────────────────────────────────────────┤
│ + allowRequest(clientId: String): boolean    │
└──────────────────────┬───────────────────────┘
                       │ 1 has many
                       ▼ *
┌──────────────────────────────────────────────┐
│                 TokenBucket                  │
├──────────────────────────────────────────────┤
│ - capacity: long                             │
│ - refillRatePerSec: double                   │
│ - tokens: double                             │
│ - lastRefillTimestamp: long                  │
├──────────────────────────────────────────────┤
│ + tryConsume(tokensRequested: int): boolean  │
│ - refill(): void                             │
└──────────────────────────────────────────────┘`,
    language: "java",
    code: `import java.util.concurrent.ConcurrentHashMap;

// 1. Thread-Safe Token Bucket with Lazy On-Demand Refill
public class TokenBucket {
    private final long capacity;
    private final double refillRatePerSec;
    private double tokens;
    private long lastRefillTimestamp;

    public TokenBucket(long capacity, double refillRatePerSec) {
        this.capacity = capacity;
        this.refillRatePerSec = refillRatePerSec;
        this.tokens = capacity;
        this.lastRefillTimestamp = System.currentTimeMillis();
    }

    // synchronized guarantees atomic token evaluation and deduction
    public synchronized boolean tryConsume(int tokensRequested) {
        refill();

        if (this.tokens >= tokensRequested) {
            this.tokens -= tokensRequested;
            return true; // 200 OK: Allowed through
        }
        return false; // 429 Too Many Requests: Throttled
    }

    // Lazy on-demand calculation: no background timer threads needed!
    private void refill() {
        long now = System.currentTimeMillis();
        double elapsedSeconds = (now - lastRefillTimestamp) / 1000.0;
        double tokensToAdd = elapsedSeconds * refillRatePerSec;

        this.tokens = Math.min(capacity, this.tokens + tokensToAdd);
        this.lastRefillTimestamp = now;
    }
}

// 2. Multi-Client Manager (ConcurrentHashMap for thread-safe tenancy)
public class TokenBucketRateLimiter {
    private final long defaultCapacity;
    private final double defaultRefillRate;
    private final ConcurrentHashMap<String, TokenBucket> clientBuckets = new ConcurrentHashMap<>();

    public TokenBucketRateLimiter(long defaultCapacity, double defaultRefillRate) {
        this.defaultCapacity = defaultCapacity;
        this.defaultRefillRate = defaultRefillRate;
    }

    public boolean allowRequest(String clientId) {
        // computeIfAbsent is atomic: prevents race conditions during bucket instantiation
        TokenBucket bucket = clientBuckets.computeIfAbsent(
            clientId,
            k -> new TokenBucket(defaultCapacity, defaultRefillRate)
        );
        return bucket.tryConsume(1);
    }
}`,
    explanation: "Implements the industry-standard Token Bucket algorithm using on-demand lazy refill math, avoiding JVM thread exhaustion.",
    interviewTalkingPoints: [
      "Lazy Refill Math: We do NOT use timer threads or cron jobs. When a request arrives, we calculate tokens earned: (now - lastRefillTimestamp) * refillRate.",
      "Thread Safety: ConcurrentHashMap.computeIfAbsent prevents duplicate bucket creation; synchronized on tryConsume guarantees atomic token deduction.",
      "Distributed Scaling: When migrating to multi-server Redis, the exact same logic translates into an atomic Redis Lua script (ZREMRANGEBYSCORE + ZADD)."
    ]
  },

  // Case 3: Real-Time Messaging
  "sd-hld-case-3": {
    title: "Real-Time Chat & Session Gateway Pen & Paper Implementation",
    designPatterns: ["Observer Pattern", "Registry Pattern", "Full-Duplex Session Store"],
    classDiagramAscii: `┌──────────────────────────────────────────────┐
│             ChatGatewayService               │
├──────────────────────────────────────────────┤
│ - sessionRegistry: ConcurrentHashMap         │
│ - messageQueue: BlockingQueue<ChatMessage>   │
├──────────────────────────────────────────────┤
│ + onUserConnect(userId: String, conn: Conn)  │
│ + onUserDisconnect(userId: String)           │
│ + sendMessage(msg: ChatMessage): void        │
└──────────────────────────────────────────────┘`,
    language: "java",
    code: `import java.util.concurrent.ConcurrentHashMap;

public class ChatSessionManager {
    public static class ChatMessage {
        public final String msgId;
        public final String fromUser;
        public final String toUser;
        public final String text;
        public final long timestamp;

        public ChatMessage(String msgId, String from, String to, String text) {
            this.msgId = msgId;
            this.fromUser = from;
            this.toUser = to;
            this.text = text;
            this.timestamp = System.currentTimeMillis();
        }
    }

    public interface ClientConnection {
        void send(ChatMessage msg);
        boolean isOpen();
    }

    // Active WebSocket session table: UserId -> Active Connection socket
    private final ConcurrentHashMap<String, ClientConnection> activeSessions = new ConcurrentHashMap<>();

    public void registerUser(String userId, ClientConnection connection) {
        activeSessions.put(userId, connection);
    }

    public void unregisterUser(String userId) {
        activeSessions.remove(userId);
    }

    public boolean dispatchMessage(ChatMessage msg) {
        ClientConnection recipientConn = activeSessions.get(msg.toUser);
        if (recipientConn != null && recipientConn.isOpen()) {
            recipientConn.send(msg); // Instant WebSocket Push
            return true;
        } else {
            // Recipient Offline: Push to Kafka/Cassandra & Trigger APNs / FCM Push Notification
            persistOfflineMessage(msg);
            return false;
        }
    }

    private void persistOfflineMessage(ChatMessage msg) {
        // Writes to Cassandra offline queue and triggers Firebase Cloud Messaging
        System.out.println("Queued offline push notification for: " + msg.toUser);
    }
}`,
    explanation: "Manages persistent TCP/WebSocket connections, routes 1-on-1 messages with zero polling, and falls back to push notifications when offline.",
    interviewTalkingPoints: [
      "Persistent WebSockets eliminate repeated HTTP 3-way handshakes and conserve mobile battery.",
      "Session Registry in production is mapped in Redis (UserId -> GatewayServerIP) using Redis Pub/Sub to route messages across multiple gateway instances.",
      "Cassandra is chosen for message archive storage due to its high write throughput and append-only wide-column schema partitioned by (chat_id, message_id)."
    ]
  },

  // Case 4: Video Streaming
  "sd-hld-case-4": {
    "title": "Video Streaming (YouTube / Netflix) Pen & Paper Implementation",
    "designPatterns": [
      "Pre-Signed Direct Upload",
      "Parallel Chunk Transcode DAG",
      "HLS Adaptive Bitrate"
    ],
    "classDiagramAscii": "┌──────────────────────────────────────────────┐\n│            VideoTranscodePipeline            │\n├──────────────────────────────────────────────┤\n│ - s3Storage: ObjectStorage                   │\n│ - kafkaQueue: MessageQueue                   │\n│ - workers: List<FFmpegWorker>                │\n├──────────────────────────────────────────────┤\n│ + getUploadUrl(userId, meta): String         │\n│ + splitByKeyframes(s3Key): List<VideoChunk>  │\n│ + generateHlsManifest(chunks): String (.m3u8)│\n└──────────────────────────────────────────────┘",
    "language": "java",
    "code": "public class VideoStreamingPipeline {\n    public String requestPreSignedUploadUrl(String videoId, long bytes) {\n        // Bypasses API servers completely so 4K binaries stream directly to S3\n        return s3Signer.generatePutUrl(\"raw-videos/\" + videoId + \".mp4\", Duration.ofMinutes(15));\n    }\n\n    public String buildAdaptiveManifest(String videoId, List<String> resolutions) {\n        StringBuilder m3u8 = new StringBuilder(\"#EXTM3U\\n\");\n        for (String res : resolutions) {\n            int bw = switch (res) {\n                case \"1080p\" -> 5_000_000;\n                case \"720p\" -> 2_800_000;\n                default -> 1_200_000;\n            };\n            m3u8.append(\"#EXT-X-STREAM-INF:BANDWIDTH=\").append(bw).append(\"\\n\");\n            m3u8.append(\"https://cdn.stream.app/\").append(videoId).append(\"/\").append(res).append(\"/index.m3u8\\n\");\n        }\n        return m3u8.toString();\n    }\n}",
    "explanation": "Direct S3 pre-signed URLs protect origin API servers, while HLS multi-bitrate .m3u8 playlists let CDN players switch quality cleanly mid-stream.",
    "interviewTalkingPoints": [
      "Always split raw video along I-frame keyframe boundaries so 4-10 second chunks align without audio/video drift.",
      "Pre-transcode top resolutions immediately and encode rare 4K/AV1 streams lazily once popularity crosses threshold.",
      "Pair CDN Edge PoPs (or Netflix OCA appliances inside ISPs) to serve 95%+ traffic locally at under 15ms."
    ]
  },

  // Case 5: Flash Sale
  "sd-hld-case-5": {
    "title": "Flash Sale Inventory Lock Pen & Paper Implementation",
    "designPatterns": [
      "Atomic Redis Lua Pre-Decrement",
      "Waiting Room Token Gate",
      "Async Order Outbox"
    ],
    "classDiagramAscii": "┌──────────────────────────────────────────────┐\n│           FlashSaleInventoryGuard            │\n├──────────────────────────────────────────────┤\n│ - redis: RedisTemplate                       │\n│ - kafka: KafkaTemplate                       │\n├──────────────────────────────────────────────┤\n│ + tryReserveStock(sku, userId): ReserveStatus│\n│ + releaseExpiredHold(sku, orderId): void     │\n└──────────────────────────────────────────────┘",
    "language": "java",
    "code": "public class FlashSaleInventoryGuard {\n    // Runs atomically inside Redis single-threaded event loop -> 0 oversell!\n    private static final String RESERVE_LUA =\n        \"if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then return -1 end \" +\n        \"local stock = tonumber(redis.call('GET', KEYS[1]) or '0') \" +\n        \"if stock <= 0 then return 0 end \" +\n        \"redis.call('DECR', KEYS[1]) \" +\n        \"redis.call('SADD', KEYS[2], ARGV[1]) \" +\n        \"return 1\";\n\n    public boolean tryReserve(String skuId, String userId) {\n        Long code = redis.execute(RESERVE_LUA, List.of(\"stock:\" + skuId, \"buyers:\" + skuId), userId);\n        if (code != null && code == 1L) {\n            kafka.send(\"flash-winning-orders\", skuId + \":\" + userId);\n            return true;\n        }\n        return false; // Either Sold Out (0) or Duplicate Buyer (-1)\n    }\n}",
    "explanation": "Combining duplicate-buyer dedup and stock check inside one atomic Redis Lua script handles 100k+ requests/sec cleanly while SQL commits only exact winners.",
    "interviewTalkingPoints": [
      "Explain why UPDATE stock = stock - 1 collapses PostgreSQL under row-lock contention during 100x spikes.",
      "Run a 15-minute expiration reaper that returns stock back to Redis if a reservation winner abandons checkout.",
      "Protect the Buy endpoint with CDN Turnstile CAPTCHA and dynamic HMAC sale tokens revealed at launch time."
    ]
  },

  // Case 6: Uber Ride-Hailing
  "sd-hld-case-6": {
    "title": "Ride-Hailing Dispatch (Uber H3) Pen & Paper Implementation",
    "designPatterns": [
      "H3 Hexagonal Grid Index",
      "In-Memory Location TTL",
      "Optimistic Driver Lock"
    ],
    "classDiagramAscii": "┌──────────────────────────────────────────────┐\n│             RideMatchingEngine               │\n├──────────────────────────────────────────────┤\n│ - geoStore: RedisH3Index                     │\n│ - driverLock: DistributedLock                │\n├──────────────────────────────────────────────┤\n│ + updateDriverLocation(id, lat, lng): void   │\n│ + matchNearestDriver(pickupLat, lng): Driver │\n└──────────────────────────────────────────────┘",
    "language": "java",
    "code": "public class RideMatchingEngine {\n    public void updateDriverLocation(String driverId, double lat, double lng) {\n        String h3Cell = H3Encoder.toHexIndex(lat, lng, 8); // Resolution 8 (~0.7 km hex)\n        redis.sadd(\"h3:drivers:\" + h3Cell, driverId);\n        redis.setex(\"driver:pos:\" + driverId, 15, lat + \",\" + lng); // Auto-expire offline drivers\n    }\n\n    public String dispatchClosestDriver(String tripId, double lat, double lng) {\n        String centerCell = H3Encoder.toHexIndex(lat, lng, 8);\n        List<String> searchRing = H3Encoder.kRing(centerCell, 1); // Center + 6 equidistant hex neighbors\n\n        for (String cell : searchRing) {\n            for (String candidateDriver : redis.smembers(\"h3:drivers:\" + cell)) {\n                // Atomic lock prevents two nearby riders matching the exact same driver simultaneously\n                if (Boolean.TRUE.equals(redis.setIfAbsent(\"lock:driver:\" + candidateDriver, tripId, Duration.ofSeconds(15)))) {\n                    return candidateDriver;\n                }\n            }\n        }\n        return null; // Retry or expand k-Ring radius cleanly\n    }\n}",
    "explanation": "Stores 4-second GPS beacons strictly in Redis H3 buckets (never slamming disk DB) and locks candidates atomically during sequential dispatch offers.",
    "interviewTalkingPoints": [
      "Explain why Uber H3 hexagons beat square Geohash grids (all 6 adjacent cells sit at equal distance).",
      "Transient 4-second pings stay strictly in Redis RAM with 15s TTL; only completed trip paths archive to cold storage.",
      "Surge pricing runs via Apache Flink windows computing supply vs demand counts per H3 hexagon every 30s."
    ]
  },

  // Case 7: Social Network Feed
  "sd-hld-case-7": {
    "title": "Social Network Hybrid Feed (Twitter / Instagram) Implementation",
    "designPatterns": [
      "Hybrid Push/Pull Fan-Out",
      "Redis Sorted Feed Cache",
      "K-Way Timeline Merge"
    ],
    "classDiagramAscii": "┌──────────────────────────────────────────────┐\n│             HybridFeedAggregator             │\n├──────────────────────────────────────────────┤\n│ - CELEBRITY_THRESHOLD = 25000                │\n│ - redis: RedisCluster                        │\n├──────────────────────────────────────────────┤\n│ + publishPost(author, postId): void          │\n│ + loadHomeFeed(userId, limit): List<Post>    │\n└──────────────────────────────────────────────┘",
    "language": "java",
    "code": "public class HybridFeedService {\n    private static final int VIP_THRESHOLD = 25_000;\n\n    public void onPostCreated(String authorId, long postId, long ts) {\n        if (followGraph.followerCount(authorId) >= VIP_THRESHOLD) {\n            // Pull model for celebrities: write ONCE to author feed only!\n            redis.zadd(\"author:vip:\" + authorId, ts, String.valueOf(postId));\n            return;\n        }\n        // Push model for regular users: worker fans out asynchronously to active followers\n        for (String followerId : followGraph.getActiveFollowers(authorId)) {\n            redis.zadd(\"timeline:\" + followerId, ts, String.valueOf(postId));\n        }\n    }\n\n    public List<String> getHomeTimeline(String userId, int limit) {\n        Set<String> precomputed = redis.zrevrange(\"timeline:\" + userId, 0, limit - 1);\n        Set<String> vipTweets = new HashSet<>();\n        for (String vipId : followGraph.getFollowedCelebrities(userId)) {\n            vipTweets.addAll(redis.zrevrange(\"author:vip:\" + vipId, 0, 10));\n        }\n        return mergeSortTopK(precomputed, vipTweets, limit);\n    }\n}",
    "explanation": "Combines Push O(1) timeline reads for everyday accounts with Pull read-time merging for viral celebrities.",
    "interviewTalkingPoints": [
      "Pure Fan-out on Write collapses queues when a celebrity with 50M followers posts.",
      "Save Redis RAM by skipping offline users (inactive > 14 days) during async timeline pushes.",
      "For For You algorithmic feeds, follow candidate retrieval with an ML engagement ranker."
    ]
  },

  // Case 8: Distributed Cache (LRU)
  "sd-hld-case-8": {
    title: "Distributed Cache (LRU Eviction) Pen & Paper Implementation",
    designPatterns: ["Doubly Linked List + HashMap", "O(1) Eviction", "Read-Through Cache"],
    classDiagramAscii: `┌──────────────────────────────────────────────┐
│                  LRUCache                    │
├──────────────────────────────────────────────┤
│ - capacity: int                              │
│ - map: HashMap<String, Node>                 │
│ - head: Node (Most Recently Used)            │
│ - tail: Node (Least Recently Used)           │
├──────────────────────────────────────────────┤
│ + get(key: String): String                   │
│ + put(key: String, value: String): void      │
│ - addToHead(node: Node): void                │
│ - removeNode(node: Node): void               │
└──────────────────────────────────────────────┘`,
    language: "java",
    code: `import java.util.HashMap;

public class LRUCache {
    private static class Node {
        String key;
        String val;
        Node prev;
        Node next;
        Node(String k, String v) { this.key = k; this.val = v; }
    }

    private final int capacity;
    private final HashMap<String, Node> map = new HashMap<>();
    private final Node head = new Node("", "");
    private final Node tail = new Node("", "");

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public synchronized String get(String key) {
        Node node = map.get(key);
        if (node == null) return null;
        moveToHead(node); // Accessed: mark as Most Recently Used
        return node.val;
    }

    public synchronized void put(String key, String val) {
        Node node = map.get(key);
        if (node != null) {
            node.val = val;
            moveToHead(node);
        } else {
            if (map.size() >= capacity) {
                // Evict Least Recently Used (tail.prev) in O(1)
                Node lru = tail.prev;
                removeNode(lru);
                map.remove(lru.key);
            }
            Node newNode = new Node(key, val);
            map.put(key, newNode);
            addFirst(newNode);
        }
    }

    private void addFirst(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }

    private void removeNode(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void moveToHead(Node node) {
        removeNode(node);
        addFirst(node);
    }
}`,
    explanation: "Classic Doubly Linked List + HashMap combination providing strict O(1) lookups, insertions, and evictions.",
    interviewTalkingPoints: [
      "Explain why HashMap alone is insufficient (cannot track order) and LinkedList alone is insufficient (O(N) search). Together they achieve O(1) everything.",
      "Sentinel dummy head and tail nodes eliminate null-check edge cases when inserting and removing.",
      "In a distributed cluster, Consistent Hashing distributes keys across Redis nodes with virtual nodes to prevent hot-spotting."
    ]
  },

  // Case 9: Web Crawler
  "sd-hld-case-9": {
    "title": "Distributed Web Crawler (URL Frontier + SimHash) Implementation",
    "designPatterns": [
      "Two-Tier Politeness Frontier",
      "Bloom Filter Seen Check",
      "SimHash Content Dedup"
    ],
    "classDiagramAscii": "┌──────────────────────────────────────────────┐\n│              PoliteUrlFrontier               │\n├──────────────────────────────────────────────┤\n│ - priorityQueues: Queue<UrlTask>[]           │\n│ - hostBackQueues: Map<Host, DelayQueue>      │\n│ - seenUrls: BloomFilter                      │\n├──────────────────────────────────────────────┤\n│ + enqueueIfNew(url, rank): void              │\n│ + nextPoliteUrl(workerId): UrlTask           │\n└──────────────────────────────────────────────┘",
    "language": "java",
    "code": "public class WebCrawlerEngine {\n    public boolean shouldCrawlPage(String url, String rawHtml) {\n        // 1. Fast O(1) seen URL check before opening TCP connection\n        if (bloomSeenUrls.mightContain(url) && rocksDbStore.exists(url)) {\n            return false;\n        }\n        // 2. Near-duplicate page filter (SimHash Hamming distance <= 3)\n        long contentHash = SimHash64.compute(rawHtml);\n        for (long existingHash : nearbyBuckets(contentHash)) {\n            if (Long.bitCount(contentHash ^ existingHash) <= 3) {\n                return false; // Skip identical mirror site!\n            }\n        }\n        rocksDbStore.markSeen(url, contentHash);\n        bloomSeenUrls.put(url);\n        return true;\n    }\n}",
    "explanation": "Decouples crawl importance priority from per-host politeness timers while avoiding duplicate scrapes via Bloom Filter + SimHash.",
    "interviewTalkingPoints": [
      "Split URL Frontier into Front Queues (priority by PageRank) and Back Queues (1 isolated FIFO queue per host domain with 1-2s delay).",
      "Cache robots.txt per host and cap max URL depth/length to escape infinite calendar spider traps.",
      "Run local caching DNS resolvers because standard blocking OS DNS lookups bottleneck crawler workers."
    ]
  },

  // Case 10: Notification Service
  "sd-hld-case-10": {
    "title": "Multi-Channel Notification Engine Pen & Paper Implementation",
    "designPatterns": [
      "Priority Lane Isolation",
      "Idempotent Deduplication",
      "Vendor Circuit Breaker"
    ],
    "classDiagramAscii": "┌──────────────────────────────────────────────┐\n│            NotificationDispatcher            │\n├──────────────────────────────────────────────┤\n│ - redis: RedisTemplate (Dedup + QuietHours)  │\n│ - providers: Map<Channel, VendorAdapter>     │\n├──────────────────────────────────────────────┤\n│ + routeAndEnqueue(event): void               │\n│ + deliverOnce(notificationId, payload): void │\n└──────────────────────────────────────────────┘",
    "language": "java",
    "code": "public class NotificationDispatcher {\n    public void deliverIdempotently(NotificationEvent event) {\n        String stateKey = \"notif:state:\" + event.getUuid();\n        // Verify state != 'SENT' atomically before calling Twilio / APNS / SendGrid\n        Boolean claimed = redis.opsForValue().setIfAbsent(stateKey, \"PROCESSING\", Duration.ofHours(24));\n        if (!Boolean.TRUE.equals(claimed)) {\n            return; // Already sent or in-flight; prevents double push alerts on retries\n        }\n\n        if (event.getPriority() != Priority.CRITICAL && userPrefs.isQuietHours(event.getUserId())) {\n            delayedQueue.scheduleAtUserMorning(event); // Hold marketing until 8:00 AM user time\n            redis.delete(stateKey);\n            return;\n        }\n\n        providers.get(event.getChannel()).sendWithFailover(event);\n        redis.opsForValue().set(stateKey, \"SENT\", Duration.ofDays(7));\n    }\n}",
    "explanation": "Protects critical OTP alerts on dedicated priority queues while preventing duplicate deliveries during worker crashes.",
    "interviewTalkingPoints": [
      "Never mix P0 OTP SMS alerts with bulk P2 newsletter topics—traffic isolation protects login latency.",
      "Wrap third-party vendors (Twilio, APNS, SendGrid) in Circuit Breakers with automatic secondary vendor failover.",
      "Enforce Do Not Disturb timezone quiet hours cleanly on non-critical notifications."
    ]
  }
};
