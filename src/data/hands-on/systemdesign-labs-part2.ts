import type { HandsOnLab } from "@/types";

export const SYSTEM_DESIGN_LABS_PART2: Record<string, HandsOnLab> = {
  // ── 67–87: Distributed Systems, Security, Reliability, Observability, Cloud & Batch ──

  "gossip-protocol": {
    title: "Fix False-Positive Node Eviction in a SWIM Gossip Detector",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "During a brief 300ms GC pause on `node-3`, your cluster evicted it immediately after a single missed UDP ping, triggering an unnecessary shard rebalance storm. Refactor the failure detector to use indirect `ping-req` probes, a `SUSPECT` state with a suspicion timeout, and monotonic `incarnation` numbers so a live node can refute stale suspicion.",
    language: "java",
    starterCode: `enum MemberState { ALIVE, DEAD }

class GossipDetector {
    record Member(String id, MemberState state, long lastSeenMs) {}

    void onPingTimeout(Member target, List<Member> peers) {
        // BUG 1: Single direct ping timeout marks node DEAD immediately!
        // BUG 2: No indirect ping-req probes through k random peers
        // BUG 3: No SUSPECT grace window or incarnation refutation
        markState(target.id(), MemberState.DEAD);
        broadcastMembership(target.id(), MemberState.DEAD);
    }

    void markState(String id, MemberState s) { /* update table */ }
    void broadcastMembership(String id, MemberState s) { /* gossip */ }
}`,
    tasks: [
      "Add a `SUSPECT` state and `incarnation` number to `Member` so nodes only transition `ALIVE -> SUSPECT -> DEAD` after a suspicion timeout.",
      "On a direct ping timeout, send indirect `ping-req` probes to `k = 3` random healthy peers before suspecting the target.",
      "Implement `refuteSuspicion(selfId)` to increment `incarnation` and broadcast `ALIVE` when a live node hears itself marked `SUSPECT`.",
    ],
    hints: [
      "Replace the binary enum with `enum MemberState { ALIVE, SUSPECT, DEAD }` and track `int incarnation` on each member entry.",
      "Accept a remote `SUSPECT`/`ALIVE` update only if `incoming.incarnation > current.incarnation` (or equal incarnation with higher state severity: `DEAD > SUSPECT > ALIVE`).",
    ],
    checks: [
      { label: "Introduces SUSPECT state alongside ALIVE and DEAD", pattern: "\\bSUSPECT\\b" },
      { label: "Sends indirect ping-req probes to peers on timeout", pattern: "ping[-_]?req|sendIndirectPing" },
      { label: "Uses monotonic incarnation numbers to refute stale gossip", pattern: "incarnation" },
      { label: "Applies a suspicion timeout before declaring DEAD", pattern: "suspectTimeout|SUSPICION_TIMEOUT|graceMs|schedule" },
    ],
    solutionCode: `import java.util.*;

enum MemberState { ALIVE, SUSPECT, DEAD }

class GossipDetector {
    record Member(String id, MemberState state, int incarnation, long suspectSinceMs) {}

    private static final int INDIRECT_K = 3;
    private static final long SUSPICION_TIMEOUT_MS = 3_000L;
    private final Map<String, Member> table = new HashMap<>();

    void onPingTimeout(Member target, List<Member> peers, long nowMs) {
        List<Member> probes = selectRandomPeers(peers, target.id(), INDIRECT_K);
        boolean acked = probes.stream().anyMatch(p -> sendPingReq(p.id(), target.id()));
        if (acked) {
            return; // transient local link flap; target is still reachable
        }
        if (target.state() == MemberState.ALIVE) {
            Member suspect = new Member(target.id(), MemberState.SUSPECT, target.incarnation(), nowMs);
            table.put(target.id(), suspect);
            gossipUpdate(suspect);
        } else if (target.state() == MemberState.SUSPECT
                && nowMs - target.suspectSinceMs() >= SUSPICION_TIMEOUT_MS) {
            Member dead = new Member(target.id(), MemberState.DEAD, target.incarnation(), nowMs);
            table.put(target.id(), dead);
            gossipUpdate(dead);
        }
    }

    void onGossipUpdate(Member incoming, String selfId) {
        if (incoming.id().equals(selfId) && incoming.state() == MemberState.SUSPECT) {
            refuteSuspicion(selfId, incoming.incarnation());
            return;
        }
        Member current = table.get(incoming.id());
        if (current == null
                || incoming.incarnation() > current.incarnation()
                || (incoming.incarnation() == current.incarnation()
                    && incoming.state().ordinal() > current.state().ordinal())) {
            table.put(incoming.id(), incoming);
        }
    }

    private void refuteSuspicion(String selfId, int heardIncarnation) {
        Member self = new Member(selfId, MemberState.ALIVE, heardIncarnation + 1, 0L);
        table.put(selfId, self);
        gossipUpdate(self);
    }

    private List<Member> selectRandomPeers(List<Member> peers, String excludeId, int k) {
        List<Member> pool = new ArrayList<>(peers.stream()
                .filter(p -> !p.id().equals(excludeId) && p.state() == MemberState.ALIVE).toList());
        Collections.shuffle(pool);
        return pool.subList(0, Math.min(k, pool.size()));
    }

    boolean sendPingReq(String relayId, String targetId) { return false; }
    void gossipUpdate(Member m) { /* piggyback onto next UDP ping/ack */ }
}`,
    solutionExplanation:
      "SWIM decouples failure detection from network blips by bouncing `ping-req` through `k` random peers, buffering uncertainty in `SUSPECT`, and piggybacking updates over normal pings in O(1) bandwidth per node. Incarnation numbers let a falsely suspected node override stale gossip deterministically without a central coordinator.",
    expectedOutput:
      "node-3 GC pause 300ms -> relay ping-req ACKed -> stays ALIVE; unreachable node -> SUSPECT (t=0s) -> DEAD (t=3s)",
    runLocally: "javac GossipDetector.java && java GossipDetector",
  },

  "distributed-rate-limiting": {
    title: "Make a Redis Token Bucket Rate Limiter Atomic with Lua",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Under burst traffic, your Java API gateway allows 4× the configured 10 req/s limit because it runs separate `HMGET` and `HMSET` calls across 12 pods (classic TOCTOU race). Replace the non-atomic read-modify-write with a single atomic Redis Lua script returning `{allowed, remaining, retryAfterMs}`.",
    language: "text",
    starterCode: `-- BROKEN: Gateway does HMGET in app code, computes refill, then HMSET.
-- Under concurrency, 20 pods all read tokens=1 and all allow the request!
-- TODO: Write a single atomic Redis Lua script executed via EVALSHA.
-- KEYS[1] = rate limit key (e.g. rl:tenant:acme)
-- ARGV[1] = capacity, ARGV[2] = refill_per_sec, ARGV[3] = now_ms, ARGV[4] = cost

local tokens = redis.call('HGET', KEYS[1], 'tokens')
return {1, tokens, 0}`,
    tasks: [
      "Read `tokens` and `last_ms` inside one Lua script using `HMGET` and initialize to `capacity` on first sight.",
      "Compute elapsed time `math.max(0, now - last_ms)`, refill up to `capacity`, and atomically decrement `tokens` only when `tokens >= cost`.",
      "Write updated hash fields with `HSET`, set a safe `PEXPIRE` TTL so idle keys don't leak memory, and return `{allowed, tokens, retry_after_ms}`.",
    ],
    hints: [
      "Redis executes a Lua script single-threaded from start to finish with zero interleaving between commands.",
      "Compute `retry_ms = math.ceil((cost - tokens) / (refill_per_sec / 1000.0))` when denied, and use `PEXPIRE` equal to roughly `2x` full-refill duration.",
    ],
    checks: [
      { label: "Reads bucket state atomically via HMGET/HGET inside Lua", pattern: "HMGET|HGET" },
      { label: "Clamps elapsed refill time and caps tokens at capacity", pattern: "math\\.min\\s*\\(\\s*capacity" },
      { label: "Updates hash fields and sets PEXPIRE TTL to prevent memory leaks", pattern: "PEXPIRE" },
      { label: "Returns allowed flag, remaining tokens, and retry_after", pattern: "return\\s*\\{\\s*(1|0|allowed)" },
    ],
    solutionCode: `-- Atomic Redis Token Bucket (execute via EVALSHA)
-- KEYS[1] = rl:{tenant_id}:{route}
-- ARGV[1] = capacity (e.g. 20)
-- ARGV[2] = refill_per_sec (e.g. 10)
-- ARGV[3] = now_ms (server epoch millis)
-- ARGV[4] = cost (default 1)

local key        = KEYS[1]
local capacity   = tonumber(ARGV[1])
local refill_sec = tonumber(ARGV[2])
local now_ms     = tonumber(ARGV[3])
local cost       = tonumber(ARGV[4])

local data    = redis.call('HMGET', key, 'tokens', 'last_ms')
local tokens  = tonumber(data[1])
local last_ms = tonumber(data[2])

if tokens == nil then
  tokens  = capacity
  last_ms = now_ms
end

local elapsed_ms = math.max(0, now_ms - last_ms)
local refill     = (elapsed_ms / 1000.0) * refill_sec
tokens = math.min(capacity, tokens + refill)

local allowed = 0
local retry_after_ms = 0
if tokens >= cost then
  tokens = tokens - cost
  allowed = 1
else
  retry_after_ms = math.ceil(((cost - tokens) / refill_sec) * 1000.0)
end

local ttl_ms = math.ceil((capacity / refill_sec) * 2000.0)
redis.call('HSET', key, 'tokens', tokens, 'last_ms', now_ms)
redis.call('PEXPIRE', key, ttl_ms)

return { allowed, math.floor(tokens), retry_after_ms }`,
    solutionExplanation:
      "Because Redis executes each Lua script atomically on its single event-loop thread, concurrent pods cannot read stale token counts. Pass `now_ms` (or call `redis.call('TIME')`) so clock skew across app servers stays minimal, and set `PEXPIRE` so inactive tenant keys self-evict. Using `{tenant_id}` hash tags ensures key locality in Redis Cluster.",
    expectedOutput:
      "EVALSHA <sha> 1 rl:{acme}:orders 10 5 1735276800000 1 -> [1, 9, 0] (allowed); burst #11 -> [0, 0, 200]",
    runLocally: "redis-cli --eval token_bucket.lua rl:{acme}:orders , 10 5 $(date +%s)000 1",
  },

  "write-skew-ssi": {
    title: "Prevent Doctor On-Call Write Skew in PostgreSQL",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Under default `READ COMMITTED` / `REPEATABLE READ` (snapshot isolation), Alice and Bob simultaneously query `COUNT(*) WHERE on_call = true` (sees 2), and both update their own row to `false`, leaving zero doctors on call! Fix the transaction to eliminate write skew cleanly.",
    language: "sql",
    starterCode: `-- BUG: Two concurrent transactions read count=2 and update DIFFERENT rows.
-- Neither row conflicts under Snapshot Isolation -> 0 doctors on call!
BEGIN;

SELECT COUNT(*) FROM on_call_shifts
WHERE shift_date = '2026-12-27' AND is_on_call = TRUE;

-- App checks count >= 2, then runs:
UPDATE on_call_shifts
SET is_on_call = FALSE
WHERE doctor_id = 101 AND shift_date = '2026-12-27';

COMMIT;`,
    tasks: [
      "Upgrade the transaction isolation level to `SERIALIZABLE` (SSI) OR lock the full shift row set with `SELECT ... FOR UPDATE` before counting.",
      "Do NOT rely on bare `COUNT(*)` under `READ COMMITTED` or `REPEATABLE READ`.",
      "Handle serialization conflict `SQLSTATE 40001` cleanly with a retry comment/guard in the caller.",
    ],
    hints: [
      "In PostgreSQL, `BEGIN ISOLATION LEVEL SERIALIZABLE;` enables predicate locking (SIREAD locks) so one of the two concurrent commits aborts with `40001 serialization_failure`.",
      "Alternatively, `SELECT doctor_id FROM on_call_shifts WHERE shift_date = '2026-12-27' AND is_on_call = TRUE FOR UPDATE;` materializes a row-level lock across all on-call doctors on that shift.",
    ],
    checks: [
      { label: "Sets SERIALIZABLE isolation or locks rows FOR UPDATE", pattern: "(ISOLATION\\s+LEVEL\\s+SERIALIZABLE|FOR\\s+UPDATE)" },
      { label: "Reads the shift rows/count inside the same BEGIN..COMMIT transaction", pattern: "BEGIN[\\s\\S]*SELECT[\\s\\S]*UPDATE[\\s\\S]*COMMIT" },
      { label: "Documents retry on serialization_failure (40001) or atomic predicate", pattern: "(40001|serialization_failure|retry)" },
    ],
    solutionCode: `-- Option A (Recommended when contention is low): Serializable Snapshot Isolation (SSI)
-- Caller MUST retry the whole transaction on SQLSTATE 40001 (serialization_failure).
BEGIN ISOLATION LEVEL SERIALIZABLE;

-- Predicate read (SIREAD lock covers shift_date='2026-12-27' AND is_on_call=TRUE)
SELECT doctor_id
FROM on_call_shifts
WHERE shift_date = '2026-12-27' AND is_on_call = TRUE;

-- App verifies count >= 2 before proceeding
UPDATE on_call_shifts
SET is_on_call = FALSE
WHERE doctor_id = 101 AND shift_date = '2026-12-27';

COMMIT;

-- Option B (Zero retries under high contention): Materialize row locks
-- BEGIN;
-- SELECT doctor_id FROM on_call_shifts
-- WHERE shift_date = '2026-12-27' AND is_on_call = TRUE
-- FOR UPDATE; -- Note: cannot combine FOR UPDATE directly with COUNT(*)
-- UPDATE on_call_shifts SET is_on_call = FALSE WHERE doctor_id = 101 AND shift_date = '2026-12-27';
-- COMMIT;`,
    solutionExplanation:
      "Write skew happens because two transactions read overlapping rows and modify disjoint rows, escaping standard write-write conflict checks. PostgreSQL SSI tracks rw-antidependencies via SIREAD predicate locks and aborts the second committer with `40001`, ensuring the invariant holds without blocking readers. Note that `SELECT COUNT(*) FOR UPDATE` is illegal in Postgres—select `doctor_id` rows instead.",
    expectedOutput:
      "Tx1 (Alice): COMMIT | Tx2 (Bob): ERROR: could not serialize access due to read/write dependencies (SQLSTATE 40001) -> retry sees count=1 -> aborts cleanly",
  },

  "multi-region-replication": {
    title: "Resolve Multi-Region Active-Active Cart Conflicts Safely",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Users in US-EAST and EU-WEST edit the same shared shopping cart during a cross-Atlantic link partition. Your current replication blindly applies Last-Write-Wins (LWW) using local server wall clocks, silently deleting items added in EU-WEST. Redesign the merge using dotted version vectors / per-item HLC metadata and an OR-Set merge rule.",
    language: "java",
    starterCode: `class CartSyncService {
    record CartSnapshot(long localWallClockMs, Set<String> items) {}

    // BUG: Relies on unsynchronized wall clocks and drops concurrent additions!
    CartSnapshot merge(CartSnapshot us, CartSnapshot eu) {
        return us.localWallClockMs() >= eu.localWallClockMs() ? us : eu;
    }
}`,
    tasks: [
      "Replace raw wall-clock LWW with a `Map<String, Long> versionVector` (per-region monotonic counters) and `regionId` tie-breaker.",
      "Model items with add-wins semantics (union of active tags/IDs minus observed tombstones) so concurrent adds from US and EU both survive.",
      "Handle causal dominance (`us` strictly ahead vs `eu` strictly ahead) vs true concurrent conflict cleanly.",
    ],
    hints: [
      "Compare `us.vector` and `eu.vector`: if every entry in A >= B and at least one is >, A causally supersedes B.",
      "Store `(itemId -> uniqueAddTag)` and a `tombstones` set; during merge, keep any `(itemId, tag)` not in the union of tombstones (Add-Wins OR-Set).",
    ],
    checks: [
      { label: "Tracks per-region version vector instead of wall-clock LWW", pattern: "versionVector|vectorClock" },
      { label: "Uses add-wins OR-Set tags and tombstones to preserve concurrent adds", pattern: "tombstone" },
      { label: "Merges both regions' vectors element-wise via Math.max / Math::max", pattern: "Math(::|\\.)max" },
      { label: "Drops naive localWallClockMs winner-takes-all overwrite", forbidPattern: "localWallClockMs\\(\\)\\s*>=" },
    ],
    solutionCode: `import java.util.*;

class CartSyncService {
    record ItemTag(String itemId, String tag) {} // tag = regionId + ":" + counter
    record CartState(
        Map<String, Long> versionVector,
        Set<ItemTag> adds,
        Set<ItemTag> tombstones
    ) {
        Set<String> visibleItems() {
            Set<String> live = new LinkedHashSet<>();
            for (ItemTag a : adds) {
                if (!tombstones.contains(a)) live.add(a.itemId());
            }
            return live;
        }
    }

    CartState merge(CartState us, CartState eu) {
        Map<String, Long> mergedVec = new HashMap<>(us.versionVector());
        eu.versionVector().forEach((region, seq) ->
            mergedVec.merge(region, seq, Math::max)
        );

        // Add-Wins Observed-Remove Set (OR-Set CRDT):
        // A concurrent remove only tombstones tags it has actually observed.
        Set<ItemTag> allAdds = new HashSet<>(us.adds());
        allAdds.addAll(eu.adds());

        Set<ItemTag> allTombs = new HashSet<>(us.tombstones());
        allTombs.addAll(eu.tombstones());

        // Garbage-collect shadowed adds once tombstoned (compact after ack window)
        allAdds.removeAll(allTombs);

        return new CartState(mergedVec, allAdds, allTombs);
    }
}`,
    solutionExplanation:
      "Physical clock LWW loses writes whenever NTP drifts or concurrent edits overlap across regions. Merging per-region version vectors element-wise with `Math.max` preserves causal history, while unique `(itemId, region:counter)` tags plus tombstones guarantee add-wins convergence regardless of replication order or duplicate delivery.",
    expectedOutput:
      "US adds {milk:us-1}, EU adds {eggs:eu-1}, EU removes old {bread:us-0} -> merged visibleItems = [milk, eggs]",
  },

  "inverted-index": {
    title: "Tune an Elasticsearch Inverted Index Mapping & BM25 Query",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your e-commerce product search returns poor relevance and burns 3× extra heap because `sku` is analyzed with the `standard` analyzer (splitting `PRO-402` into tokens) and `title` lacks exact-match boosting or prefix autocomplete. Fix the index mapping and search query JSON.",
    language: "json",
    starterCode: `{
  "mappings": {
    "properties": {
      "sku":   { "type": "text" },
      "title": { "type": "text" },
      "price": { "type": "text" }
    }
  },
  "query": {
    "match": {
      "title": "wireless headphones"
    }
  }
}`,
    tasks: [
      "Change `sku` to `keyword` (exact match / aggregations, no tokenization) and `price` to numeric `scaled_float` or `integer`.",
      "Add a `keyword` subfield or `standard` + `english` analyzer config on `title` and keep filter clauses in non-scoring `bool.filter`.",
      "Rewrite the query using `bool` with `must` (`multi_match` boosting `title^3`) and `filter` (`term` on `in_stock` / `range` on `price`) to leverage the bitset filter cache.",
    ],
    hints: [
      "`bool.filter` runs in filter context: zero BM25 scoring cost and automatically cached as Roaring Bitsets.",
      "Use `\"type\": \"keyword\"` for exact IDs/SKUs and `\"type\": \"double\"` / `\"integer\"` / `\"scaled_float\"` for range queries on price.",
    ],
    checks: [
      { label: "Maps sku as keyword to avoid splitting codes", pattern: "\"sku\"\\s*:\\s*\\{\\s*\"type\"\\s*:\\s*\"keyword\"" },
      { label: "Maps price as numeric (integer/double/scaled_float)", pattern: "\"price\"\\s*:\\s*\\{\\s*\"type\"\\s*:\\s*\"(integer|long|double|float|scaled_float)\"" },
      { label: "Uses bool.filter so non-scoring filters hit the bitset cache", pattern: "\"filter\"\\s*:" },
      { label: "Boosts title field in multi_match BM25 query", pattern: "\"title\\^\\d+\"" },
    ],
    solutionCode: `{
  "settings": {
    "number_of_shards": 6,
    "number_of_replicas": 1
  },
  "mappings": {
    "properties": {
      "sku":      { "type": "keyword" },
      "title":    {
        "type": "text",
        "analyzer": "english",
        "fields": { "raw": { "type": "keyword" } }
      },
      "brand":    { "type": "keyword" },
      "in_stock": { "type": "boolean" },
      "price":    { "type": "scaled_float", "scaling_factor": 100 }
    }
  },
  "query": {
    "bool": {
      "must": [
        {
          "multi_match": {
            "query": "wireless headphones",
            "fields": ["title^3", "brand^2", "sku"]
          }
        }
      ],
      "filter": [
        { "term": { "in_stock": true } },
        { "range": { "price": { "lte": 199.99 } } }
      ]
    }
  }
}`,
    solutionExplanation:
      "Inverted indexes excel at token lookup (`text`), while doc-values (`keyword`, numeric, `boolean`) power exact matching, range queries, and aggregations without bloating the term dictionary. Putting `in_stock` and `price` in `bool.filter` skips BM25 math and caches matching segment bitsets across queries.",
    expectedOutput:
      "Query 'PRO-402' hits exact SKU term; 'wireless headphones' scores title matches 3x higher with cached price <= 199.99 filter",
  },

  "spatial-indexing-geohash-h3": {
    title: "Fix Geohash Boundary Blind Spots in Nearby Driver Search",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Riders standing 150 meters from a driver at a geohash cell boundary see \"No drivers available\" because the service queries only the rider's exact 6-character geohash cell (`tdr1y2`). Update the lookup to query the center cell plus its 8 neighboring cells (or H3 `grid_disk`), then filter and sort by exact Haversine distance.",
    language: "python",
    starterCode: `def find_nearby_drivers(lat: float, lon: float, radius_km: float = 3.0) -> list[str]:
    # BUG 1: Only checks rider's own cell -> misses drivers 100m across cell border!
    # BUG 2: Never computes exact Haversine distance or sorts nearest-first
    cell = geohash_encode(lat, lon, precision=6)
    return redis_smembers(f"drivers:{cell}")`,
    tasks: [
      "Compute candidate cells containing the center geohash AND all 8 adjacent neighbors (or `h3.grid_disk(cell, k=1)`).",
      "Fetch candidate driver IDs across all cells in one pipelined batch to avoid N+1 Redis round-trips.",
      "Filter candidates with exact `haversine_km(...) <= radius_km` and return them sorted nearest-first.",
    ],
    hints: [
      "Every 2D grid cell (Geohash or H3) has boundary discontinuities—expanding by 1 ring (9 Geohash cells or 7 H3 hexagons) eliminates edge misses.",
      "Use `redis.pipeline()` to batch `SMEMBERS` calls, then filter by exact great-circle distance (`haversine_km`).",
    ],
    checks: [
      { label: "Queries center cell plus neighboring cells / grid_disk", pattern: "(neighbors|grid_disk|k_ring)" },
      { label: "Batches cell lookups via pipeline instead of N+1 round trips", pattern: "pipeline" },
      { label: "Filters by exact haversine distance <= radius_km", pattern: "haversine" },
      { label: "Sorts matching drivers nearest-first", pattern: "sorted\\(|\\.sort\\(" },
    ],
    solutionCode: `import math

def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))

def find_nearby_drivers(lat: float, lon: float, radius_km: float = 3.0) -> list[str]:
    # Geohash precision 6 (~1.2km x 0.6km); expand to 3x3 ring (9 cells) to cross borders
    center = geohash_encode(lat, lon, precision=6)
    cells = [center] + geohash_neighbors(center)  # or list(h3.grid_disk(h3_cell, k=1))

    pipe = redis_client.pipeline(transaction=False)
    for cell in cells:
        pipe.smembers(f"drivers:{cell}")
    buckets = pipe.execute()

    candidate_ids = {driver_id for bucket in buckets for driver_id in bucket}
    coords = fetch_driver_coords(list(candidate_ids))

    matches = []
    for driver_id, (d_lat, d_lon) in coords.items():
        dist = haversine_km(lat, lon, d_lat, d_lon)
        if dist <= radius_km:
            matches.append((dist, driver_id))

    matches.sort(key=lambda item: item[0])
    return [driver_id for _, driver_id in matches]`,
    solutionExplanation:
      "Prefix-based Geohash misses points separated by mere meters across a Z-order seam. Querying the 3×3 neighborhood (or H3 `grid_disk` where all 6 neighbors are equidistant) in a single Redis pipeline bounds latency to 1 RTT, and exact Haversine post-filtering removes rectangular corner false positives.",
    expectedOutput:
      "9 cells fetched in 1 pipeline RTT -> driver 140m across border included -> sorted [d_42 (0.14km), d_19 (1.02km)]",
    runLocally: "python3 -c 'import math; print(round(6371*2*math.asin(math.sqrt(math.sin(0.0005)**2)), 3), \"km\")'",
  },

  "bloom-vs-cuckoo-filters": {
    title: "Support Safe Deletions with Sizing Math for Probabilistic Filters",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your username/session revocation cache used a classic Bloom filter, which cannot delete entries without breaking other keys. Compute optimal Bloom sizing `(m, k)` for a target false-positive rate `p` AND design a Counting Bloom / Cuckoo filter interface that supports safe `delete()`.",
    language: "java",
    starterCode: `class ProbabilisticFilterLab {
    // TODO 1: Compute optimal bit count m and hash count k for (n, falsePositiveRate)
    static int[] bloomParams(long n, double p) {
        return new int[]{0, 0};
    }

    // TODO 2: Implement delete-safe CountingBloomFilter (or CuckooFilter fingerprint table)
    static class CountingBloomFilter {
        void add(String key) {}
        boolean mightContain(String key) { return false; }
        void delete(String key) {} // decrement counters safely (>= 0)
    }
}`,
    tasks: [
      "Implement `bloomParams(n, p)` using `m = -(n * ln(p)) / (ln(2)^2)` and `k = round((m / n) * ln(2))`.",
      "Replace single bits with integer counters (`byte[]` / `int[]`) in `CountingBloomFilter` so `delete(key)` decrements without creating false negatives.",
      "Guard `delete(key)` by checking `mightContain(key)` and capping decrements at `0` (and prevent counter overflow on `add`).",
    ],
    hints: [
      "`Math.log(p)` is natural log; `Math.pow(Math.log(2), 2)` is `(ln 2)^2` (~0.48045).",
      "For a production memory-tight alternative, Cuckoo filters store short fingerprints in 2 candidate buckets and support `delete()` with ~25–30% less RAM than Counting Bloom.",
    ],
    checks: [
      { label: "Computes optimal m using -n * ln(p) / (ln 2)^2", pattern: "Math\\.log\\s*\\(\\s*p\\s*\\)" },
      { label: "Computes optimal hash count k using ln(2)", pattern: "Math\\.log\\s*\\(\\s*2\\s*\\)" },
      { label: "Uses counters array supporting delete without false negatives", pattern: "(byte|int|short)\\s*\\[\\s*\\]\\s*counters" },
      { label: "Guards counter underflow/overflow on add and delete", pattern: "counters\\[.*\\]\\s*(>\\s*0|<\\s*127|<\\s*Byte\\.MAX_VALUE)" },
    ],
    solutionCode: `class ProbabilisticFilterLab {
    static int[] bloomParams(long n, double p) {
        double ln2 = Math.log(2);
        int m = (int) Math.ceil(-(n * Math.log(p)) / (ln2 * ln2));
        int k = Math.max(1, (int) Math.round(((double) m / n) * ln2));
        return new int[]{m, k};
    }

    static class CountingBloomFilter {
        private final byte[] counters;
        private final int k;

        CountingBloomFilter(int m, int k) {
            this.counters = new byte[m];
            this.k = k;
        }

        private int index(String key, int seed) {
            int h = key.hashCode() ^ (seed * 0x5bd1e995);
            return Math.floorMod(h, counters.length);
        }

        void add(String key) {
            for (int i = 0; i < k; i++) {
                int idx = index(key, i + 1);
                if (counters[idx] < Byte.MAX_VALUE) {
                    counters[idx]++;
                }
            }
        }

        boolean mightContain(String key) {
            for (int i = 0; i < k; i++) {
                if (counters[index(key, i + 1)] == 0) return false;
            }
            return true;
        }

        void delete(String key) {
            if (!mightContain(key)) return; // never corrupt unrelated keys
            for (int i = 0; i < k; i++) {
                int idx = index(key, i + 1);
                if (counters[idx] > 0) counters[idx]--;
            }
        }
    }
}`,
    solutionExplanation:
      "At `p = 1%`, a standard Bloom filter needs ~9.6 bits per key and `k = 7` hashes. Deleting a bit in a classic Bloom filter creates false negatives for colliding keys. A 4-bit/8-bit Counting Bloom filter solves deletion at 4×–8× RAM cost; when memory is tight, prefer a Cuckoo filter (stores compact fingerprints in two buckets, supporting `delete()` and higher lookup locality).",
    expectedOutput:
      "n=1,000,000, p=0.01 -> m=9,585,059 bits (~1.14 MB), k=7 hashes; add/delete preserves colliding keys",
  },

  "api-security-oauth-jwt": {
    title: "Close Critical JWT Verification Holes (alg:none, aud, iss, exp)",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "A pen-test found your microservice accepts forged JWTs signed with `alg: \"none\"`, accepts tokens minted for a different internal service (`aud` unchecked), and trusts the caller's `kid` URL directly (SSRF). Harden the verifier using RS256 pinning, issuer/audience checks, and strict JWKS lookup.",
    language: "java",
    starterCode: `class JwtAuthFilter {
    Claims verify(String token) {
        // BUG 1: Reads alg from untrusted header (allows "none" or HS256 confusion!)
        String alg = parseHeaderAlg(token);
        // BUG 2: Fetches public key from untrusted header jku URL
        PublicKey key = fetchFromHeaderJku(token);
        // BUG 3: Never validates iss, aud, or exp with small clock skew
        return parseAndVerify(token, alg, key);
    }

    String parseHeaderAlg(String t) { return ""; }
    PublicKey fetchFromHeaderJku(String t) { return null; }
    Claims parseAndVerify(String t, String alg, PublicKey k) { return null; }
}`,
    tasks: [
      "Reject any token whose algorithm is not pinned to `RS256` (defeat `alg: none` and RS256→HS256 key confusion).",
      "Look up signing keys strictly from a trusted, pre-configured JWKS cache by `kid` (never trust `jku`/`x5u` from the token).",
      "Enforce exact `iss`, expected `aud`, and `exp` (+ small clock skew) checks before returning claims.",
    ],
    hints: [
      "Hardcode `ALLOWED_ALG = \"RS256\"` and throw `SecurityException` if the header differs.",
      "Store allowed `kid -> PublicKey` mappings from your identity provider's static `JWKS_URI` with periodic refresh.",
    ],
    checks: [
      { label: "Pins algorithm strictly to RS256 (blocks alg:none / HS256)", pattern: "RS256" },
      { label: "Fetches key from trusted JWKS cache by kid (no jku SSRF)", pattern: "jwks", forbidPattern: "fetchFromHeaderJku" },
      { label: "Validates issuer (iss), audience (aud), and expiration (exp)", pattern: "(getIssuer|expectedIssuer|iss)[\\s\\S]*(getAudience|expectedAudience|aud)[\\s\\S]*(exp|expiresAt)" },
    ],
    solutionCode: `import java.security.PublicKey;
import java.time.Instant;
import java.util.Map;

class JwtAuthFilter {
    private static final String ALLOWED_ALG = "RS256";
    private static final long MAX_SKEW_SECONDS = 30L;

    private final String expectedIssuer;
    private final String expectedAudience;
    private final Map<String, PublicKey> trustedJwksByKid; // refreshed only from pinned JWKS URI

    JwtAuthFilter(String expectedIssuer, String expectedAudience, Map<String, PublicKey> trustedJwksByKid) {
        this.expectedIssuer = expectedIssuer;
        this.expectedAudience = expectedAudience;
        this.trustedJwksByKid = trustedJwksByKid;
    }

    Claims verify(String token) {
        String alg = parseHeaderAlg(token);
        if (!ALLOWED_ALG.equals(alg)) {
            throw new SecurityException("Rejected JWT algorithm: " + alg);
        }
        String kid = parseHeaderKid(token);
        PublicKey key = trustedJwksByKid.get(kid);
        if (key == null) {
            throw new SecurityException("Unknown signing kid: " + kid);
        }

        Claims claims = verifySignature(token, ALLOWED_ALG, key);
        if (!expectedIssuer.equals(claims.iss())) {
            throw new SecurityException("Invalid issuer");
        }
        if (!claims.aud().contains(expectedAudience)) {
            throw new SecurityException("Invalid audience");
        }
        long now = Instant.now().getEpochSecond();
        if (claims.exp() + MAX_SKEW_SECONDS < now) {
            throw new SecurityException("Token expired");
        }
        return claims;
    }

    record Claims(String sub, String iss, java.util.Set<String> aud, long exp) {}
    String parseHeaderAlg(String t) { return ""; }
    String parseHeaderKid(String t) { return ""; }
    Claims verifySignature(String t, String alg, PublicKey k) { return null; }
}`,
    solutionExplanation:
      "Never let an untrusted JWT dictate its verification algorithm or key location. Pinning `RS256` kills `alg:none` and asymmetric-to-symmetric confusion; resolving `kid` exclusively against a pre-configured JWKS cache eliminates SSRF; verifying `iss`, `aud`, and `exp` blocks cross-service token replay.",
    expectedOutput:
      "alg=none -> SecurityException; wrong aud -> SecurityException; valid RS256 token from trusted kid -> Claims returned",
  },

  "ddos-protection": {
    title: "Configure Edge WAF & L7 Flood Defense Rules",
    mode: "cli-lab",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A botnet is hammering `POST /api/login` and `/api/search` at 80k req/s from rotating residential IPs, saturating origin database pools. Author an edge defense configuration combining per-IP rate limiting, strict request timeouts, body size caps, and origin shielding / bot challenge.",
    language: "yaml",
    starterCode: `# TODO: Add L7 edge defense rules before traffic hits origin pods
edge_policy:
  route_rules:
    - path: /api/login
      action: allow
    - path: /api/search
      action: allow`,
    tasks: [
      "Enforce tight per-IP sliding/token rate limits on `/api/login` (e.g., 10 rps, burst 20) returning HTTP `429` with `Retry-After`.",
      "Apply a JS/managed bot challenge or WAF block rule when suspicious user-agent/ASN rates spike.",
      "Set strict `max_body_bytes` and `read_timeout_ms` to blunt Slowloris attacks and protect origin via a health/circuit check.",
    ],
    hints: [
      "Differentiate cheap cached static routes from expensive uncached routes like `/api/login` and `/api/search`.",
      "Add `origin_shield` / `allowlist_edge_cidrs` so attackers cannot bypass the CDN/WAF by hitting origin IPs directly.",
    ],
    checks: [
      { label: "Configures per-IP rate limit returning HTTP 429", pattern: "429" },
      { label: "Sets request body size and timeout caps against Slowloris", pattern: "(max_body|read_timeout)" },
      { label: "Adds bot challenge or WAF rule for abusive traffic", pattern: "(challenge|waf|bot)" },
      { label: "Locks down origin behind CDN/edge CIDR shielding", pattern: "(origin_shield|allow_only_edge|cidr)" },
    ],
    solutionCode: `edge_policy:
  ddos_l3_l4:
    anycast_scrubbing: true
    syn_flood_cookies: true
  origin_shield:
    enabled: true
    allow_only_edge_cidrs:
      - "103.21.244.0/22"
      - "198.41.128.0/17"
  http_hardening:
    max_body_bytes: 65536
    header_read_timeout_ms: 3000
    body_read_timeout_ms: 5000
  route_rules:
    - path: /api/login
      rate_limit:
        key: client_ip
        rps: 5
        burst: 10
        status_code: 429
        retry_after_sec: 10
      waf:
        bot_score_below: 30
        action: managed_challenge
    - path: /api/search
      rate_limit:
        key: client_ip
        rps: 20
        burst: 40
        status_code: 429
      cache_edge_ttl_sec: 15`,
    solutionExplanation:
      "Layered defense drops volumetric floods at the Anycast L3/L4 edge, blocks Slowloris with tight header/body timeouts, sheds abusive L7 login/search traffic with `429` + bot challenges, and closes the backdoor via origin IP allowlisting so attackers can never bypass the WAF.",
    expectedOutput:
      "Attack traffic absorbed at edge (429 / challenge); direct-to-origin packets dropped; origin DB CPU stays < 30%",
  },

  "encryption-secrets": {
    title: "Implement Envelope Encryption (DEK/KEK) with Zero Plaintext Secrets",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your service encrypts customer SSNs using a single hardcoded AES key committed in `application.yml` and uses ECB mode (identical plaintexts produce identical ciphertexts). Refactor to envelope encryption with a fresh per-record AES-GCM Data Encryption Key (DEK) wrapped by a KMS Key Encryption Key (KEK).",
    language: "java",
    starterCode: `class PiiVault {
    // CRITICAL BUG 1: Hardcoded key in source code!
    // CRITICAL BUG 2: AES/ECB leaks equality and has no authentication tag
    private static final String KEY = "1234567890123456";

    String encryptSsn(String ssn) throws Exception {
        Cipher c = Cipher.getInstance("AES/ECB/PKCS5Padding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(KEY.getBytes(), "AES"));
        return Base64.getEncoder().encodeToString(c.doFinal(ssn.getBytes()));
    }
}`,
    tasks: [
      "Generate a fresh random 256-bit DEK and random 12-byte IV/nonce per record (or request from KMS `generateDataKey`).",
      "Encrypt plaintext with authenticated encryption `AES/GCM/NoPadding` (`GCMParameterSpec(128, iv)`).",
      "Store `encryptedDek`, `iv`, `ciphertext`, and `kekVersion` together — never persist the plaintext DEK or hardcode keys.",
    ],
    hints: [
      "With GCM, reusing an IV with the same key breaks confidentiality catastrophically—use `SecureRandom` for a fresh 12-byte IV.",
      "Wrap the DEK via `kmsClient.wrapKey(kekAlias, rawDek)` and zero out the raw byte array (`Arrays.fill(rawDek, (byte) 0)`) right after encrypting.",
    ],
    checks: [
      { label: "Uses authenticated AES/GCM/NoPadding instead of ECB", pattern: "AES/GCM/NoPadding", forbidPattern: "AES/ECB" },
      { label: "Generates fresh 12-byte nonce via SecureRandom", pattern: "SecureRandom" },
      { label: "Wraps per-record DEK via KMS (envelope encryption)", pattern: "(wrapKey|generateDataKey|kms)" },
      { label: "Removes hardcoded secret key string literal", forbidPattern: "1234567890123456" },
    ],
    solutionCode: `import javax.crypto.*;
import javax.crypto.spec.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;

class PiiVault {
    record EncryptedEnvelope(String kekId, byte[] encryptedDek, byte[] iv, byte[] ciphertext) {}

    interface KmsClient {
        byte[] wrapKey(String kekId, byte[] rawDek);
        byte[] unwrapKey(String kekId, byte[] encryptedDek);
    }

    private final KmsClient kms;
    private final String activeKekId;
    private final SecureRandom rng = new SecureRandom();

    PiiVault(KmsClient kms, String activeKekId) {
        this.kms = kms;
        this.activeKekId = activeKekId;
    }

    EncryptedEnvelope encryptSsn(String ssn) throws Exception {
        byte[] rawDek = new byte[32]; // 256-bit per-record DEK
        byte[] iv = new byte[12];     // 96-bit GCM nonce
        rng.nextBytes(rawDek);
        rng.nextBytes(iv);

        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(rawDek, "AES"), new GCMParameterSpec(128, iv));
            byte[] ciphertext = cipher.doFinal(ssn.getBytes(StandardCharsets.UTF_8));
            byte[] wrappedDek = kms.wrapKey(activeKekId, rawDek);
            return new EncryptedEnvelope(activeKekId, wrappedDek, iv, ciphertext);
        } finally {
            Arrays.fill(rawDek, (byte) 0); // scrub plaintext DEK from heap promptly
        }
    }
}`,
    solutionExplanation:
      "Envelope encryption keeps KEKs safely inside an HSM/KMS while encrypting bulky records locally at AES-NI speed. Rotating a KEK only re-wraps the tiny 32-byte DEKs instead of re-encrypting terabytes of rows. `AES/GCM/NoPadding` provides both confidentiality and integrity via a 128-bit auth tag.",
    expectedOutput:
      "EncryptedEnvelope{kekId='arn:aws:kms:key/v3', encryptedDek=[...], iv=[12 random bytes], ciphertext=[...tag]}",
  },

  "ha-disaster-recovery": {
    title: "Design Warm-Standby Multi-Region Failover with Split-Brain Guard",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Your primary region (`us-east-1`) suffered a full AZ + control-plane outage. Your current DNS failover config flaps between regions every 15 seconds and never verifies that the old primary stopped accepting writes before promoting `us-west-2`. Fix the DR failover runbook config.",
    language: "yaml",
    starterCode: `# BROKEN DR CONFIG:
# - TTL=600s delays cutover 10+ minutes
# - Flaps automatically on 1 failed probe
# - No write fencing on old primary during promotion
failover:
  primary: us-east-1
  secondary: us-west-2
  dns_ttl_sec: 600
  health_check_threshold: 1`,
    tasks: [
      "Lower DNS TTL (`<= 30s`) and require consecutive multi-vantage health failures (`>= 3`) before triggering failover.",
      "Revoke/fence writes on the old primary (read-only / revoke lease / epoch bump) before promoting `us-west-2` DB replica.",
      "Define explicit `warm_standby` replica lag threshold and reverse-replication recovery steps after primary returns.",
    ],
    hints: [
      "An asymmetric network blip shouldn't split-brain your database—require quorum/multi-region health probes and manual or epoch-fenced promotion.",
      "Use short Route53/DNS TTL (10–30s) paired with a global accelerator or Anycast IP when client DNS caching ignores low TTLs.",
    ],
    checks: [
      { label: "Lowers DNS TTL to 30 seconds or less for fast cutover", pattern: "dns_ttl_sec:\\s*([1-9]|[12][0-9]|30)\\b" },
      { label: "Requires multiple consecutive health failures before failover", pattern: "health_check_threshold:\\s*([3-9]|1[0-9])" },
      { label: "Fences writes on old primary before promoting secondary", pattern: "(fence|fencing|read_only|revoke_writes)" },
      { label: "Specifies replica lag check / warm standby promotion flow", pattern: "(lag_sec|warm_standby|promote)" },
    ],
    solutionCode: `failover:
  strategy: warm_standby
  primary: us-east-1
  secondary: us-west-2
  dns_ttl_sec: 15
  health_check:
    vantage_points: 5
    interval_sec: 10
    health_check_threshold: 3
    endpoint: /health/ready
  promotion_gate:
    fence_old_primary: true
    fence_action: revoke_writes_and_bump_epoch
    max_replica_lag_sec: 5
    promote_db_command: "rds promote-read-replica --db-instance-identifier orders-west"
  scale_up_secondary:
    min_pods: 40
    target_pods: 120
  failback:
    mode: manual_after_resync
    resync_method: rebuild_primary_as_replica_then_planned_switchover`,
    solutionExplanation:
      "Warm standby keeps scaled-down compute and a streaming DB replica running in `us-west-2`, cutting cost versus full active-active while achieving ~5–15 min RTO. Fencing writes on the old primary prevents split-brain dual primaries, and manual failback ensures you only switch back once the recovered region catches up cleanly.",
    expectedOutput:
      "Primary down for 30s (3 probes) -> fence epoch bumped -> us-west-2 DB promoted -> pods scaled 40->120 -> DNS shifts in ~15s",
  },

  "rpo-vs-rto": {
    title: "Map Business Tiers to Concrete RPO/RTO Backup & Replication Configs",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Leadership promised customers \"zero data loss\" on Payments and \"<15 min recovery\" on Orders, yet the only backup job is a nightly 02:00 UTC `pg_dump` (RPO = 24h!). Fix the recovery tier policy so every workload's replication and restore automation actually satisfies its RPO and RTO.",
    language: "yaml",
    starterCode: `tiers:
  payments_ledger:
    target_rpo: "0s"
    target_rto: "60s"
    backup: nightly_pg_dump_02_00_utc # BUG: RPO is 24h!
  orders_core:
    target_rpo: "30s"
    target_rto: "15m"
    backup: nightly_pg_dump_02_00_utc
  analytics_warehouse:
    target_rpo: "24h"
    target_rto: "8h"
    backup: nightly_snapshot`,
    tasks: [
      "Assign `synchronous` multi-AZ replication (quorum commit) with automated failover for `payments_ledger` to achieve `RPO = 0s` and `RTO <= 60s`.",
      "Assign `asynchronous` cross-region streaming + continuous WAL archiving (PITR) for `orders_core` so `RPO <= 30s` and `RTO <= 15m`.",
      "Include an automated `restore_drill_cadence` because untested backups are wishful thinking.",
    ],
    hints: [
      "Remember: RPO = maximum tolerable data loss (time since last committed/replicated write); RTO = maximum tolerable downtime until traffic flows again.",
      "Continuous WAL archiving (`archive_command` to S3) enables Point-in-Time Recovery (PITR) down to seconds without synchronous latency tax.",
    ],
    checks: [
      { label: "Uses synchronous replication for RPO = 0s payments tier", pattern: "sync(hronous)?(_multi_az)?" },
      { label: "Uses continuous WAL / PITR for seconds-level orders RPO", pattern: "(wal|pitr)" },
      { label: "Schedules periodic restore drills to verify RTO", pattern: "restore_drill" },
      { label: "Replaces nightly pg_dump on payments & orders tiers", forbidPattern: "payments_ledger:[\\s\\S]{0,120}nightly_pg_dump" },
    ],
    solutionCode: `tiers:
  payments_ledger:
    target_rpo: "0s"
    target_rto: "60s"
    replication: synchronous_multi_az
    failover: automated_quorum_standby
    backup: continuous_wal_to_s3_pitr
    restore_drill_cadence: monthly
  orders_core:
    target_rpo: "30s"
    target_rto: "15m"
    replication: async_cross_region_replica
    failover: warm_standby_promoted
    backup: continuous_wal_to_s3_pitr
    restore_drill_cadence: quarterly
  analytics_warehouse:
    target_rpo: "24h"
    target_rto: "8h"
    replication: none
    failover: backup_and_restore
    backup: nightly_incremental_snapshot
    restore_drill_cadence: semi_annual`,
    solutionExplanation:
      "Nightly dumps guarantee up to 24 hours of data loss, violating financial and transactional SLAs. True `RPO = 0` requires synchronous replication before returning `200 OK` to the client; `RPO = 30s` matches async streaming + WAL PITR; and scheduled restore drills prove your RTO number holds under real pressure.",
    expectedOutput:
      "Payments: RPO=0s (sync AZ), Orders: RPO<=30s (WAL PITR + warm standby), Analytics: RPO=24h (cost-optimized nightly snapshot)",
  },

  "load-shedding-backpressure": {
    title: "Add Priority Load Shedding & Bounded Concurrency to Prevent Collapse",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "During a traffic spike, an unbounded `LinkedBlockingQueue` absorbs 500k requests until GC thrashes and every pod OOMs—even critical `CHECKOUT` calls time out behind low-priority `ANALYTICS` calls. Replace it with a bounded concurrency gate, priority shedding, and fast `503` + `Retry-After` responses.",
    language: "java",
    starterCode: `class RequestGate {
    // BUG: Unbounded queue causes OOM + tail-latency death spiral!
    private final BlockingQueue<Runnable> queue = new LinkedBlockingQueue<>();

    int handle(String tier, Runnable work) {
        queue.add(work);
        return 202;
    }
}`,
    tasks: [
      "Enforce a bounded capacity limit (`maxInFlight`) using `Semaphore` (or bounded queue) instead of unbounded `LinkedBlockingQueue`.",
      "Shed `LOW` / `ANALYTICS` traffic earlier (e.g., at 70% utilization) while reserving headroom for `CRITICAL` (`CHECKOUT`) requests.",
      "Drop expired/overloaded requests immediately returning HTTP `503` (never silently block forever) and record shed metrics.",
    ],
    hints: [
      "Check `inFlight.get()` against `0.7 * maxInFlight` for `LOW` tier; reserve the top 30% exclusively for `CRITICAL` tier.",
      "Call `semaphore.tryAcquire()` (non-blocking!) and always release inside a `finally` block so exceptions never leak permits.",
    ],
    checks: [
      { label: "Bounds concurrency with Semaphore or fixed capacity", pattern: "(Semaphore|maxInFlight|AtomicInteger)" },
      { label: "Sheds low-priority traffic before full saturation", pattern: "(LOW|ANALYTICS)[\\s\\S]{0,160}503" },
      { label: "Releases acquired slot inside finally block", pattern: "finally" },
      { label: "Removes unbounded LinkedBlockingQueue", forbidPattern: "new\\s+LinkedBlockingQueue\\s*\\(\\s*\\)" },
    ],
    solutionCode: `import java.util.concurrent.atomic.AtomicInteger;

class RequestGate {
    enum Tier { CRITICAL, NORMAL, LOW }

    record Response(int status, Integer retryAfterSec, String reason) {}

    private final int maxInFlight;
    private final AtomicInteger inFlight = new AtomicInteger(0);

    RequestGate(int maxInFlight) {
        this.maxInFlight = maxInFlight;
    }

    Response handle(Tier tier, long deadlineMs, long nowMs, Runnable work) {
        if (nowMs >= deadlineMs) {
            return new Response(503, 1, "deadline_already_expired");
        }
        int current = inFlight.incrementAndGet();
        try {
            double util = (double) current / maxInFlight;
            if (tier == Tier.LOW && util > 0.70) {
                return new Response(503, 5, "shed_low_priority");
            }
            if (tier == Tier.NORMAL && util > 0.90) {
                return new Response(503, 2, "shed_normal_priority");
            }
            if (current > maxInFlight) {
                return new Response(503, 2, "max_concurrency_reached");
            }
            work.run();
            return new Response(200, null, "ok");
        } finally {
            inFlight.decrementAndGet();
        }
    }
}`,
    solutionExplanation:
      "Unbounded queues turn brief overloads into multi-minute latency spikes where clients time out and retry, amplifying load until pods OOM. Priority shedding preserves checkout availability by failing low-priority requests fast with `503` + `Retry-After` (CoDel/deadline checks also skip work whose caller already timed out).",
    expectedOutput:
      "At 75% load: LOW -> 503 Retry-After:5, NORMAL -> 200, CRITICAL -> 200; at 100%: fast 503, zero OOM",
  },

  "virtual-waiting-room": {
    title: "Build a Flash-Sale Virtual Waiting Room with Redis ZSET + Lease",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "When 200k fans hit `POST /checkout` simultaneously for 5,000 concert tickets, direct DB traffic melts down. Design the admission controller using a Redis sorted-set waiting queue (`ZADD`), periodic batch admission (`ZPOPMIN`), and a short-lived signed admission pass checked at checkout.",
    language: "python",
    starterCode: `def enter_checkout(user_id: str, event_id: str) -> dict:
    # BUG: Sends all 200k users directly to the PostgreSQL booking transaction!
    return reserve_seat_in_postgres(user_id, event_id)`,
    tasks: [
      "Enqueue arriving users atomically into a Redis `ZSET` keyed by `event_id` with arrival timestamp score (`NX` so refreshes keep original place).",
      "Admit batches of `batch_size` users into an active admission hash/set with a short TTL (`lease_sec = 300`).",
      "Check admission pass (`active` set/signed token) before allowing checkout; otherwise return queue position & poll jitter.",
    ],
    hints: [
      "`redis.zadd(q_key, {user_id: now_ms}, nx=True)` prevents impatient users spamming F5 from losing or cheating their spot.",
      "Use `redis.zpopmin(q_key, batch_size)` in a single scheduled drainer worker aligned with your DB's sustainable checkout RPS.",
    ],
    checks: [
      { label: "Enqueues users fairly with Redis ZADD NX", pattern: "zadd\\(.*nx\\s*=\\s*True" },
      { label: "Drains bounded batches with ZPOPMIN", pattern: "zpopmin" },
      { label: "Issues a TTL-bounded admission lease/pass", pattern: "(setex|ex\\s*=|pexpire|expire)" },
      { label: "Returns queue rank / position when not yet admitted", pattern: "zrank" },
    ],
    solutionCode: `import time, random, secrets

LEASE_TTL_SEC = 300  # 5 minutes to pick seat & pay

def enqueue_or_status(r, event_id: str, user_id: str) -> dict:
    pass_key = f"vwr:pass:{event_id}:{user_id}"
    token = r.get(pass_key)
    if token:
        return {"status": "ADMITTED", "admission_token": token, "ttl_sec": r.ttl(pass_key)}

    q_key = f"vwr:queue:{event_id}"
    now_ms = int(time.time() * 1000)
    r.zadd(q_key, {user_id: now_ms}, nx=True)  # idempotent: refresh keeps place
    rank = r.zrank(q_key, user_id)
    poll_sec = 3 + random.randint(0, 3)  # jitter prevents thundering-herd polling
    return {"status": "WAITING", "position": (rank or 0) + 1, "poll_after_sec": poll_sec}

def admit_next_batch(r, event_id: str, batch_size: int = 200) -> int:
    q_key = f"vwr:queue:{event_id}"
    popped = r.zpopmin(q_key, batch_size)
    pipe = r.pipeline(transaction=False)
    for user_id, _score in popped:
        token = secrets.token_urlsafe(24)
        pipe.setex(f"vwr:pass:{event_id}:{user_id}", LEASE_TTL_SEC, token)
    pipe.execute()
    return len(popped)`,
    solutionExplanation:
      "A Virtual Waiting Room shapes unpredictable 200k-user bursts down to the database's steady checkout rate. `ZADD ... NX` gives FIFO fairness and safe browser refreshes; jittered polling keeps status reads smooth; and `SETEX` admission leases automatically reclaim abandoned seats if a user closes the tab.",
    expectedOutput:
      "User #4821 -> {status:'WAITING', position:4821, poll_after_sec:5}; after batch drain -> {status:'ADMITTED', ttl_sec:300}",
  },

  "bft-vs-cft": {
    title: "Size Quorum Fault Tolerance Correctly for CFT (Raft) vs BFT (PBFT)",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your architect proposed running a 4-node Raft cluster to tolerate `f = 2` crashed nodes and claimed it also stops a hacked validator from sending conflicting votes. Fix the quorum math, failure model, and deployment sizing for both CFT and BFT.",
    language: "text",
    starterCode: `# BROKEN DESIGN SPEC:
# 1) Raft cluster nodes = 4, claimed max crash failures f = 2 (WRONG!)
# 2) Claims Raft blocks malicious/equivocating leaders (WRONG!)
# 3) PBFT validator nodes = 5, claimed max Byzantine failures f = 2 (WRONG!)`,
    tasks: [
      "Compute exact minimum nodes `N` and quorum `Q` for Crash Fault Tolerance (Raft/Paxos) tolerating `f = 2` crashes.",
      "Compute exact minimum nodes `N` and quorum `Q` for Byzantine Fault Tolerance (PBFT) tolerating `f = 2` malicious nodes.",
      "State clearly which model fits an internal trusted microservices cluster vs a multi-org ledger.",
    ],
    hints: [
      "CFT needs `N = 2f + 1` nodes and quorum `Q = f + 1` (overlap >= 1 honest alive node).",
      "BFT needs `N = 3f + 1` nodes and quorum `Q = 2f + 1` so any two quorums intersect in at least `f + 1` nodes (at least 1 non-Byzantine node!).",
    ],
    checks: [
      { label: "Fixes CFT (Raft) sizing to N = 5 (2f+1) and quorum Q = 3", pattern: "2f\\s*\\+\\s*1|N\\s*=\\s*5" },
      { label: "Fixes BFT (PBFT) sizing to N = 7 (3f+1) and quorum Q = 5", pattern: "3f\\s*\\+\\s*1|N\\s*=\\s*7" },
      { label: "Explains intersection guarantees / equivocation defense", pattern: "(malicious|equivocat|byzantine)" },
    ],
    solutionCode: `CFT (Crash Fault Tolerance — Raft / Paxos / ZooKeeper / etcd):
- Fault assumption : Nodes fail only by crashing or dropping messages (no lies).
- Formula          : N = 2f + 1   |   Quorum Q = f + 1
- For f = 2 crashes: N = 5 nodes  |   Quorum Q = 3
- Intersection     : Any two quorums share >= 1 honest node.
- Network cost     : O(N) messages per commit round (low latency, single-org).
- Note on equivocation: Raft does NOT protect against a compromised/malicious leader.

BFT (Byzantine Fault Tolerance — PBFT / HotStuff / Tendermint):
- Fault assumption : Up to f nodes may lie, forge, drop selectively, or equivocate.
- Formula          : N = 3f + 1   |   Quorum Q = 2f + 1
- For f = 2 faults : N = 7 nodes  |   Quorum Q = 5
- Intersection     : Any two quorums share >= f + 1 nodes (>= 1 guaranteed honest).
- Network cost     : O(N^2) in classic PBFT (O(N) threshold-sig in HotStuff).

Selection Guide:
- Internal bank/SaaS microservices -> CFT (Raft) + TLS/mTLS + IAM hardening.
- Cross-org clearing/blockchain    -> BFT (HotStuff/PBFT) across independent operators.`,
    solutionExplanation:
      "A 4-node Raft cluster only tolerates `f = 1` crash (losing 2 nodes breaks majority `Q = 3`, identical fault tolerance to 3 nodes with extra latency!). Tolerating `f = 2` Byzantine traitors requires `3f + 1 = 7` nodes so that even if `f` nodes withhold votes and `f` nodes lie, the remaining honest quorum still dominates.",
    expectedOutput:
      "f=2 -> CFT: N=5, Q=3 (crash only) | BFT: N=7, Q=5 (stops equivocating traitors)",
  },

  "chaos-engineering": {
    title: "Author a Safe Chaos Experiment with Steady-State & Abort Guard",
    mode: "cli-lab",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your team wants to run a chaos test injecting 500ms latency into `inventory-service` in production, but the draft YAML has no steady-state baseline, no blast-radius cap, and no automatic rollback/abort condition. Harden it before running on real customers.",
    language: "yaml",
    starterCode: `# UNSAFE: Hits 100% of pods forever with no abort criteria!
chaos_experiment:
  name: inject-inventory-latency
  target: inventory-service
  percent: 100
  fault:
    latency_ms: 500`,
    tasks: [
      "Define a quantitative `steady_state` hypothesis (checkout success rate & p99 latency) measured before and during injection.",
      "Limit blast radius (`percent <= 10`, single canary/AZ or shadow cohort, bounded `duration_sec`).",
      "Configure automated `abort_conditions` (kill switch) and verified fallback expectation (graceful cache/degrade).",
    ],
    hints: [
      "Chaos engineering validates a specific resilience hypothesis—never run \"break random things\" without an automated stop condition.",
      "Pair `abort_conditions` with your alert thresholds (e.g., error rate > 1% or p99 > 800ms stops the fault immediately).",
    ],
    checks: [
      { label: "Defines measurable steady_state hypothesis", pattern: "steady_state" },
      { label: "Caps blast radius to <= 20% of pods with bounded duration", pattern: "(duration_sec|duration:)" },
      { label: "Includes automated abort_conditions kill switch", pattern: "abort_condition" },
      { label: "Eliminates 100% blast radius", forbidPattern: "percent:\\s*100\\b" },
    ],
    solutionCode: `chaos_experiment:
  name: inject-inventory-latency-az-a
  hypothesis: "When inventory-service adds 500ms latency on 10% of pods, circuit breaker trips and checkout stays >= 99.5% success using cached stock."
  steady_state:
    checkout_success_rate_gte: 0.995
    checkout_p99_ms_lte: 600
  blast_radius:
    target: inventory-service
    az: us-east-1a
    percent: 10
    duration_sec: 180
  fault:
    type: http_latency
    latency_ms: 500
    jitter_ms: 50
  abort_conditions:
    - metric: checkout_5xx_rate
      operator: ">"
      threshold: 0.01
      window_sec: 30
    - metric: checkout_p99_ms
      operator: ">"
      threshold: 900
      window_sec: 30
  rollback:
    auto_revert_on_abort: true
    oncall_channel: "#checkout-game-day"`,
    solutionExplanation:
      "Controlled fault injection proves fallback paths (timeouts, circuit breakers, cached stock) actually work before a real outage hits. Bounding blast radius to 10% of one AZ for 3 minutes plus strict automated abort triggers keeps customer impact minimal.",
    expectedOutput:
      "Hypothesis verified: CB opens at 150ms timeout -> checkout p99=340ms (<=600ms), success=99.7% -> experiment passes cleanly",
  },

  "monitoring-metrics-slos": {
    title: "Write a Multi-Window SLO Error-Budget Burn-Rate Alert (PromQL)",
    mode: "cli-lab",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Your on-call team gets paged 40 times/week by a noisy alert `error_rate > 0.1% for 5m`. Replace it with a Google SRE-style multi-window, multi-burn-rate Prometheus alert targeting a **99.9% monthly SLO** (0.1% error budget) so pages fire only on real budget-threatening outages.",
    language: "yaml",
    starterCode: `# NOISY ALERT: Fires on tiny 2-request blips and ignores SLO error budget!
groups:
  - name: checkout-alerts
    rules:
      - alert: CheckoutHighErrors
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.001
        for: 5m`,
    tasks: [
      "Compute error ratio against the `0.001` error budget (`1 - 0.999`) for a fast burn rate (`14.4x` burns 2% of monthly budget in 1 hour!).",
      "Combine a long window (`1h`) AND a short window (`5m`) with `and` so resolved incidents stop paging quickly.",
      "Set `severity: page` and include runbook/dashboard annotations.",
    ],
    hints: [
      "With a 99.9% SLO, `error_budget = 0.001`. A `14.4x` burn rate corresponds to error ratio `> 14.4 * 0.001 = 0.0144`.",
      "ANDing `[1h] > 14.4 * 0.001` with `[5m] > 14.4 * 0.001` catches sudden outages in minutes AND clears the page fast when traffic recovers.",
    ],
    checks: [
      { label: "Uses 14.4x burn rate threshold against 0.001 SLO budget", pattern: "14\\.4\\s*\\*\\s*0\\.001|0\\.0144" },
      { label: "Combines long [1h] and short [5m] evaluation windows with AND", pattern: "\\[1h\\][\\s\\S]*and[\\s\\S]*\\[5m\\]" },
      { label: "Attaches severity and runbook annotations", pattern: "runbook" },
    ],
    solutionCode: `groups:
  - name: checkout-slo-alerts
    rules:
      - alert: CheckoutFastErrorBudgetBurn
        expr: |
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[1h]))
            /
            sum(rate(http_requests_total{service="checkout"}[1h]))
            > (14.4 * 0.001)
          )
          and
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[5m]))
            /
            sum(rate(http_requests_total{service="checkout"}[5m]))
            > (14.4 * 0.001)
          )
        for: 2m
        labels:
          severity: page
          slo: "99.9"
        annotations:
          summary: "Checkout burning 2% of 30d error budget per hour (14.4x)"
          runbook: "https://wiki.internal/runbooks/checkout-5xx"`,
    solutionExplanation:
      "Multi-window multi-burn-rate alerts directly tie paging to customer-facing SLO math instead of arbitrary percentages. At 99.9% availability, burning 14.4× the budget exhausts 2% in 1 hour (entire month in ~50 hours), so it warrants an immediate page; requiring both `1h` and `5m` windows slashes false positives and auto-resolves promptly after mitigation.",
    expectedOutput:
      "5-min blip of 2 errors -> NO page; sustained 1.5% 5xx -> fires CheckoutFastErrorBudgetBurn (severity=page) with runbook link",
  },

  "centralized-logging-tracing": {
    title: "Propagate W3C traceparent & Structured JSON Logs Across Services",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A single failed checkout hops through `api-gateway -> order-svc -> payment-svc`, yet engineers spend 45 minutes grepping plain-text logs with zero shared correlation ID. Refactor the HTTP client & logging setup to emit structured JSON logs with `trace_id`/`span_id` and forward W3C `traceparent` headers.",
    language: "java",
    starterCode: `class OrderClient {
    void chargePayment(String orderId, long cents) {
        // BUG 1: Unstructured string log, missing trace_id & span_id
        System.out.println("Charging order " + orderId + " amount " + cents);
        // BUG 2: Outbound HTTP call drops trace context header!
        httpPost("http://payment-svc/charge", orderId);
    }

    void httpPost(String url, String body, String... headers) {}
}`,
    tasks: [
      "Inject the W3C Trace Context `traceparent` header (`00-<traceId>-<spanId>-01`) on outbound HTTP calls.",
      "Replace `System.out.println` with structured JSON/MDC logging including `trace_id`, `span_id`, `service`, and `order_id`.",
      "Never log raw PII or PAN/card numbers inside log fields.",
    ],
    hints: [
      "W3C `traceparent` format is `version(00)-traceId(32 hex)-spanId(16 hex)-flags(01)`.",
      "Bind `trace_id` and `span_id` into SLF4J `MDC` inside a `try { ... } finally { MDC.clear(); }` scope to avoid leaking context across pooled threads.",
    ],
    checks: [
      { label: "Propagates W3C traceparent header outbound", pattern: "traceparent" },
      { label: "Attaches trace_id and span_id via MDC structured logging", pattern: "MDC\\.put\\s*\\(\\s*\"trace_id\"" },
      { label: "Clears MDC in finally block to prevent pooled-thread leak", pattern: "MDC\\.clear|MDC\\.remove" },
      { label: "Removes raw System.out.println logging", forbidPattern: "System\\.out\\.println" },
    ],
    solutionCode: `import org.slf4j.*;

class OrderClient {
    private static final Logger log = LoggerFactory.getLogger(OrderClient.class);

    void chargePayment(String orderId, long cents, String traceId, String parentSpanId) {
        String traceparent = "00-" + traceId + "-" + parentSpanId + "-01";
        MDC.put("trace_id", traceId);
        MDC.put("span_id", parentSpanId);
        MDC.put("order_id", orderId);
        try {
            log.info("event=payment_charge_started amount_cents={}", cents);
            httpPost("http://payment-svc/charge", orderId, "traceparent", traceparent);
        } finally {
            MDC.clear(); // critical: Tomcat/Netty worker threads are reused!
        }
    }

    void httpPost(String url, String body, String headerName, String headerValue) {}
}`,
    solutionExplanation:
      "Passing the W3C `traceparent` header binds spans across microservices into one distributed flame graph in Jaeger/Tempo, while structured MDC fields let Loki/OpenSearch filter logs instantly by `trace_id`. Clearing MDC in `finally` prevents stale trace IDs from bleeding onto the next unrelated request on the same thread.",
    expectedOutput:
      "{\"ts\":\"2026-12-27T05:30:00Z\",\"level\":\"INFO\",\"trace_id\":\"4bf92f35...\",\"span_id\":\"00f067aa...\",\"order_id\":\"ord-91\",\"event\":\"payment_charge_started\",\"amount_cents\":4999}",
  },

  "cloud-deployment-strategies": {
    title: "Configure a Progressive Canary Rollout with Auto-Rollback",
    mode: "cli-lab",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your last big-bang deploy pushed a null-pointer bug to 100% of users simultaneously, causing 18 minutes of downtime. Write a Canary deployment spec (Argo Rollouts style) that ramps `5% -> 25% -> 50% -> 100%` gated by automated error-rate and latency analysis.",
    language: "yaml",
    starterCode: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: order-api
spec:
  replicas: 20
  strategy:
    # TODO: Replace rolling update with progressive canary + analysis + rollback
    canary:
      steps: []`,
    tasks: [
      "Define progressive traffic weight steps (`5%`, `25%`, `50%`) separated by `pause` windows and an `analysis` gate.",
      "Specify automated rollback trigger criteria (`successRate >= 0.99` and `p99LatencyMs <= 400`).",
      "Include `abortScaleDownDelaySeconds` or `autoRollback` so bad pods never linger taking traffic.",
    ],
    hints: [
      "Combine `setWeight: 5`, `pause: { duration: 2m }`, and `analysis: { templates: [...] }` before bumping weight further.",
      "Always pair progressive traffic shifting with backward-compatible DB migrations (expand-and-contract) so rollback stays safe!",
    ],
    checks: [
      { label: "Defines gradual setWeight canary steps (e.g. 5 -> 25 -> 50)", pattern: "setWeight:\\s*5\\b[\\s\\S]*setWeight:\\s*25" },
      { label: "Pauses between steps to collect real production metrics", pattern: "pause:" },
      { label: "Gates promotion with automated analysis / metric checks", pattern: "analysis:" },
      { label: "Triggers rollback on elevated errors or latency regression", pattern: "(success|failure|rollback|abort)" },
    ],
    solutionCode: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: order-api
spec:
  replicas: 20
  revisionHistoryLimit: 3
  strategy:
    canary:
      autoRollback: true
      steps:
        - setWeight: 5
        - pause: { duration: 2m }
        - analysis:
            templates:
              - templateName: checkout-slo-gate
        - setWeight: 25
        - pause: { duration: 5m }
        - analysis:
            templates:
              - templateName: checkout-slo-gate
        - setWeight: 50
        - pause: { duration: 5m }
        - analysis:
            templates:
              - templateName: checkout-slo-gate
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: checkout-slo-gate
spec:
  metrics:
    - name: success-rate
      interval: 1m
      failureLimit: 1
      successCondition: result[0] >= 0.995
      provider:
        prometheus:
          query: 1 - (sum(rate(http_requests_total{app="order-api",status=~"5.."}[2m])) / sum(rate(http_requests_total{app="order-api"}[2m])))`,
    solutionExplanation:
      "Canary rollouts cap blast radius at 5% of real traffic while verifying business and SLO metrics automatically. Unlike Blue-Green (which keeps 2× idle capacity and cuts 100% at once), Canary blends seamlessly—just ensure schema changes follow expand-and-contract so v1 and v2 coexist safely.",
    expectedOutput:
      "v2 ships to 5% -> success_rate=0.982 (<0.995) -> autoRollback shifts 100% back to v1 in <60s (95% users unaffected)",
  },

  "cloud-cost-optimization": {
    title: "Cut Cloud Bill 45% with FinOps Rightsizing, Spot & S3 Tiering",
    mode: "cli-lab",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A monthly AWS bill jumped 2× because stateless workers reserve 8 CPU / 32 GiB while using 1.2 CPU / 4 GiB on On-Demand instances, and 40 TB of compliance logs stay in S3 Standard forever. Optimize the workload sizing and storage lifecycle YAML.",
    language: "yaml",
    starterCode: `worker_pool:
  capacity_type: on_demand
  min_replicas: 30
  requests: { cpu: "8", memory: "32Gi" }
  limits:   { cpu: "8", memory: "32Gi" }
log_bucket:
  storage_class: STANDARD
  retention: forever`,
    tasks: [
      "Rightsize worker requests close to observed p95 usage (`cpu: 2`, `memory: 6Gi`) and add HPA autoscaling (`minReplicas: 6`, `maxReplicas: 40`).",
      "Use Spot/Preemptible capacity with an On-Demand fallback base and graceful `terminationGracePeriodSeconds`.",
      "Add an S3 lifecycle policy transitioning logs `STANDARD -> STANDARD_IA (30d) -> GLACIER (90d) -> expire (365d)`.",
    ],
    hints: [
      "Keep a small On-Demand baseline for availability and push burst stateless workers onto Spot instances (~60–75% discount).",
      "In Kubernetes, setting `requests` accurately prevents over-provisioning entire nodes (bin-packing efficiency).",
    ],
    checks: [
      { label: "Rightsizes CPU/memory requests and configures autoscaling", pattern: "(max_replicas|maxReplicas)" },
      { label: "Moves stateless workers to Spot with On-Demand fallback", pattern: "spot" },
      { label: "Adds S3 lifecycle tiering to IA / Glacier", pattern: "GLACIER" },
      { label: "Removes permanent S3 STANDARD retention forever", forbidPattern: "retention:\\s*forever" },
    ],
    solutionCode: `worker_pool:
  capacity_mix:
    on_demand_base: 4
    spot_percent: 80
  autoscaling:
    min_replicas: 6
    max_replicas: 40
    target_cpu_utilization: 65
  terminationGracePeriodSeconds: 60
  requests: { cpu: "2", memory: "6Gi" }
  limits:   { cpu: "4", memory: "8Gi" }
log_bucket:
  storage_class: STANDARD
  lifecycle_rules:
    - transition_days: 30
      target_class: STANDARD_IA
    - transition_days: 90
      target_class: GLACIER
    - expire_days: 365`,
    solutionExplanation:
      "FinOps savings come from three big levers: eliminating slack (`8→2` vCPU requests), matching elastic capacity to actual traffic via HPA + Spot instances (with graceful 60s drain on interruption notices), and tiering cold data automatically out of hot S3 Standard storage.",
    expectedOutput:
      "Estimated monthly spend: $42,800 -> $22,900 (-46%): compute -51%, log storage -68%",
  },

  "mapreduce-shuffling": {
    title: "Eliminate Spark Shuffle OOM & Hot-Key Skew with Salting + Map-Side Combine",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Your nightly PySpark aggregation stalls at 99% on reducer #17 and throws `FetchFailedException / OOM` because `groupByKey()` ships every raw event across the network AND 40% of events share one hot `merchant_id = \"AMAZON\"`. Fix it using `reduceByKey` plus two-phase key salting.",
    language: "python",
    starterCode: `def total_revenue_by_merchant(events_rdd):
    # BUG 1: groupByKey shuffles ALL raw values across network -> OOM!
    # BUG 2: Single hot merchant_id creates massive reducer skew (99% stuck task)
    return (
        events_rdd
        .map(lambda e: (e["merchant_id"], e["amount_cents"]))
        .groupByKey()
        .mapValues(lambda vals: sum(vals))
    )`,
    tasks: [
      "Replace `groupByKey().mapValues(sum)` with `reduceByKey(...)` so Spark performs map-side partial aggregation (combiner) before shuffling.",
      "Add a random salt suffix (`0..SALT_BUCKETS-1`) for phase-1 aggregation so the hot merchant spreads evenly across executors.",
      "Strip the salt in phase 2 and run a final `reduceByKey` to produce exact per-merchant totals.",
    ],
    hints: [
      "Use `salt = random.randint(0, SALT_BUCKETS - 1)` in phase 1 with composite key `((merchant_id, salt), amount_cents)`.",
      "Phase 2 simply maps `((merchant_id, _salt), partial_sum) -> (merchant_id, partial_sum)` and reduces once more.",
    ],
    checks: [
      { label: "Replaces groupByKey with map-side combining reduceByKey", pattern: "reduceByKey", forbidPattern: "groupByKey" },
      { label: "Salts keys in phase 1 to break hot-key reducer skew", pattern: "salt" },
      { label: "Strips salt and aggregates again in phase 2", pattern: "reduceByKey[\\s\\S]*reduceByKey" },
    ],
    solutionCode: `import random

SALT_BUCKETS = 32

def total_revenue_by_merchant(events_rdd):
    # Phase 1: Salted map-side combine spreads hot keys (e.g. "AMAZON") across 32 reducers
    partial = (
        events_rdd
        .map(lambda e: ((e["merchant_id"], random.randint(0, SALT_BUCKETS - 1)), e["amount_cents"]))
        .reduceByKey(lambda a, b: a + b)
    )

    # Phase 2: Strip salt and combine the tiny 32 partial sums per merchant
    return (
        partial
        .map(lambda kv: (kv[0][0], kv[1]))
        .reduceByKey(lambda a, b: a + b)
    )`,
    solutionExplanation:
      "`groupByKey()` bypasses map-side combiners and transfers gigabytes of raw rows over the network. `reduceByKey()` collapses values locally in each mapper first, cutting shuffle bytes by orders of magnitude, while 2-phase salting breaks skew so the hot merchant finishes in parallel across 32 executors instead of crashing one reducer.",
    expectedOutput:
      "Shuffle write: 48 GB -> 42 MB | Straggler task runtime: 47m (OOM) -> 1m 18s (all 32 buckets balanced)",
  },

  // ── 88–111: OOP, Relationships, SOLID, Law of Demeter & UML ──

  "classes-and-objects": {
    title: "Turn an Anemic Data Bag into a Cohesive Domain Class",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Your `WalletData` class exposes raw public fields while pricing and debit rules leak across 6 different controllers. Refactor it into a proper domain class that bundles identity, state, validation invariants, and behavior together.",
    language: "java",
    starterCode: `public class WalletData {
    // BUG: Public fields allow negative balance and duplicate debit checks everywhere
    public String ownerId;
    public long balanceCents;
}`,
    tasks: [
      "Make fields `private` (and `ownerId` `final`), enforcing non-null and non-negative invariants in the constructor.",
      "Move domain behavior (`deposit`, `debit`) into the class with explicit checks against non-positive amounts and overdraft.",
      "Expose read-only getters (no blind public setter for `balanceCents`).",
    ],
    hints: [
      "Throw `IllegalArgumentException` when `amountCents <= 0` and `IllegalStateException` when debit exceeds balance.",
      "Instantiate two independent objects (`new Wallet(...)`) to verify each owns isolated state.",
    ],
    checks: [
      { label: "Encapsulates state as private fields", pattern: "private\\s+(final\\s+)?(String|long)" },
      { label: "Enforces constructor invariants for ownerId / balance", pattern: "IllegalArgumentException|Objects\\.requireNonNull" },
      { label: "Implements domain debit() method guarding overdraft", pattern: "void\\s+debit\\s*\\(" },
      { label: "Removes exposed public mutable balanceCents field", forbidPattern: "public\\s+long\\s+balanceCents" },
    ],
    solutionCode: `import java.util.Objects;

public class Wallet {
    private final String ownerId;
    private long balanceCents;

    public Wallet(String ownerId, long initialBalanceCents) {
        this.ownerId = Objects.requireNonNull(ownerId, "ownerId required");
        if (initialBalanceCents < 0) {
            throw new IllegalArgumentException("Initial balance cannot be negative");
        }
        this.balanceCents = initialBalanceCents;
    }

    public void deposit(long amountCents) {
        if (amountCents <= 0) throw new IllegalArgumentException("Deposit must be positive");
        this.balanceCents += amountCents;
    }

    public void debit(long amountCents) {
        if (amountCents <= 0) throw new IllegalArgumentException("Debit must be positive");
        if (amountCents > balanceCents) throw new IllegalStateException("Insufficient funds");
        this.balanceCents -= amountCents;
    }

    public String getOwnerId() { return ownerId; }
    public long getBalanceCents() { return balanceCents; }
}`,
    solutionExplanation:
      "A class is a cohesive blueprint pairing data with the behaviors that govern its invariants. Every `Wallet` object instance owns its own heap state and guarantees balance can never go negative regardless of which caller invokes `debit()`.",
    expectedOutput:
      "wallet.deposit(500) -> 500; wallet.debit(700) -> IllegalStateException: Insufficient funds",
  },

  "encapsulation": {
    title: "Plug Mutable List Leakage in an Order Class",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "A bug in QA allowed a caller to call `order.getItems().clear()` AFTER checkout completed, wiping invoice line items while keeping `totalCents = $249`! Close every encapsulation leak via defensive copying and controlled mutations.",
    language: "java",
    starterCode: `class Order {
    private final List<String> items = new ArrayList<>();
    private boolean paid = false;

    public List<String> getItems() {
        // BUG: Exposes internal mutable List reference directly!
        return items;
    }

    public void setPaid(boolean paid) {
        this.paid = paid; // BUG: Allows flipping paid true -> false arbitrarily!
    }
}`,
    tasks: [
      "Return an unmodifiable copy (`List.copyOf(items)` or `Collections.unmodifiableList`) from `getItems()`.",
      "Remove the raw `setPaid(boolean)` setter and replace it with a one-way `markPaid()` transition.",
      "Add an `addItem(String sku)` method that rejects mutations once `paid == true`.",
    ],
    hints: [
      "`Collections.unmodifiableList(items)` still reflects internal mutations later; `List.copyOf(items)` returns a true immutable snapshot.",
      "Guard `addItem` with `if (paid) throw new IllegalStateException(...)` so the invariant lives inside `Order`.",
    ],
    checks: [
      { label: "Returns immutable snapshot via List.copyOf / unmodifiableList", pattern: "(List\\.copyOf|unmodifiableList)" },
      { label: "Replaces blind setPaid setter with domain markPaid() method", pattern: "markPaid\\s*\\(", forbidPattern: "setPaid\\s*\\(" },
      { label: "Prevents adding items after order is paid", pattern: "if\\s*\\(\\s*paid\\s*\\)" },
    ],
    solutionCode: `import java.util.*;

class Order {
    private final List<String> items = new ArrayList<>();
    private boolean paid = false;

    public void addItem(String sku) {
        if (paid) {
            throw new IllegalStateException("Cannot modify items on a paid order");
        }
        items.add(Objects.requireNonNull(sku, "sku required"));
    }

    public void markPaid() {
        if (items.isEmpty()) {
            throw new IllegalStateException("Cannot pay an empty order");
        }
        this.paid = true;
    }

    public List<String> getItems() {
        return List.copyOf(items); // defensive immutable snapshot
    }

    public boolean isPaid() { return paid; }
}`,
    solutionExplanation:
      "True encapsulation isn't just typing `private`—if a getter returns a mutable collection or a setter flips state unconditionally, external code breaks class invariants. Defensive snapshots and domain verbs (`addItem`, `markPaid`) protect state transitions centrally.",
    expectedOutput:
      "order.getItems().clear() -> UnsupportedOperationException; order.addItem('X') after markPaid -> IllegalStateException",
  },

  "abstraction": {
    title: "Hide Third-Party SMS Vendor Plumbing Behind a Clean Interface",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Your `AuthService` imports Twilio SDK DTOs, builds retry headers, and checks HTTP 201 codes directly—switching to AWS SNS requires editing 14 files. Introduce a crisp `OtpNotifier` abstraction so callers express *what* they need, not *how* it's sent.",
    language: "java",
    starterCode: `class AuthService {
    void sendLoginOtp(String phone, String code) {
        // BUG: Caller knows Twilio URL, auth token, JSON shape, and status code!
        String json = "{\\"to\\":\\"" + phone + "\\",\\"body\\":\\"OTP: " + code + "\\"}";
        TwilioHttp.post("https://api.twilio.com/v2/Messages", "Bearer sk_live", json);
    }
}`,
    tasks: [
      "Define an `OtpNotifier` interface exposing only `sendOtp(String phone, String code)` (zero Twilio types).",
      "Move vendor HTTP formatting into a concrete `TwilioOtpNotifier` implementation.",
      "Inject `OtpNotifier` into `AuthService` via its constructor so tests and future providers swap cleanly.",
    ],
    hints: [
      "Ask: 'If I swap Twilio for AWS SNS tomorrow, would `AuthService.java` change even one line?'",
      "Keep implementation details (base URL, Bearer token, JSON payload) strictly inside `TwilioOtpNotifier`.",
    ],
    checks: [
      { label: "Defines clean OtpNotifier interface hiding vendor types", pattern: "interface\\s+OtpNotifier" },
      { label: "Moves Twilio HTTP call into concrete implementation", pattern: "class\\s+TwilioOtpNotifier\\s+implements\\s+OtpNotifier" },
      { label: "AuthService depends only on OtpNotifier abstraction", pattern: "private\\s+final\\s+OtpNotifier" },
    ],
    solutionCode: `interface OtpNotifier {
    void sendOtp(String phone, String code);
}

class TwilioOtpNotifier implements OtpNotifier {
    private final String endpoint;
    private final String apiToken;

    TwilioOtpNotifier(String endpoint, String apiToken) {
        this.endpoint = endpoint;
        this.apiToken = apiToken;
    }

    @Override
    public void sendOtp(String phone, String code) {
        String json = "{\\"to\\":\\"" + phone + "\\",\\"body\\":\\"OTP: " + code + "\\"}";
        TwilioHttp.post(endpoint, "Bearer " + apiToken, json);
    }
}

class AuthService {
    private final OtpNotifier notifier;

    AuthService(OtpNotifier notifier) {
        this.notifier = notifier;
    }

    void sendLoginOtp(String phone, String code) {
        notifier.sendOtp(phone, code);
    }
}`,
    solutionExplanation:
      "Encapsulation hides *data* inside a class; abstraction hides *complexity and vendor mechanics* behind a minimal contract. `AuthService` can now be unit-tested with a 1-line lambda and migrated to AWS SNS without touching business logic.",
    expectedOutput:
      "AuthService(fakeNotifier).sendLoginOtp('+1555', '482910') -> zero network call, easy test verification",
  },

  "inheritance": {
    title: "Fix Fragile Multi-Level Inheritance with Shared Base Contract",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Your `SavingsAccount` and `CheckingAccount` classes duplicate balance, deposit, and audit logging code verbatim. Extract a clean `BankAccount` base class reusing common mechanics while specializing `withdraw()` cleanly without breaking `super` invariants.",
    language: "java",
    starterCode: `class SavingsAccount {
    String id;
    long balanceCents;
    void deposit(long amt) { balanceCents += amt; }
    void withdraw(long amt) { if (amt > balanceCents) throw new IllegalStateException(); balanceCents -= amt; }
}
class CheckingAccount {
    String id;
    long balanceCents;
    long overdraftLimitCents;
    void deposit(long amt) { balanceCents += amt; }
    void withdraw(long amt) { if (amt > balanceCents + overdraftLimitCents) throw new IllegalStateException(); balanceCents -= amt; }
}`,
    tasks: [
      "Extract shared `id`, `balanceCents`, `deposit()`, and audit hook into an `abstract class BankAccount`.",
      "Let `SavingsAccount` and `CheckingAccount` extend `BankAccount` and override `canWithdraw(long amt)` (or `withdraw`).",
      "Use `protected` helper methods sparingly so subclasses cannot bypass positive-amount validation.",
    ],
    hints: [
      "Keep `deposit()` and `withdraw()` `final` in `BankAccount` if you want subclasses to customize only `canWithdraw(long amount)`.",
      "Always call `super(id, initialBalance)` in subclass constructors to guarantee base initialization.",
    ],
    checks: [
      { label: "Extracts shared abstract BankAccount base class", pattern: "abstract\\s+class\\s+BankAccount" },
      { label: "Both account types extend BankAccount via super()", pattern: "extends\\s+BankAccount[\\s\\S]*super\\(" },
      { label: "Specializes withdrawal rule via @Override", pattern: "@Override" },
    ],
    solutionCode: `abstract class BankAccount {
    private final String id;
    protected long balanceCents;

    protected BankAccount(String id, long initialBalanceCents) {
        this.id = id;
        this.balanceCents = initialBalanceCents;
    }

    public final void deposit(long amountCents) {
        if (amountCents <= 0) throw new IllegalArgumentException("Positive deposit required");
        balanceCents += amountCents;
    }

    public final void withdraw(long amountCents) {
        if (amountCents <= 0) throw new IllegalArgumentException("Positive withdraw required");
        if (!canWithdraw(amountCents)) throw new IllegalStateException("Limit exceeded for " + id);
        balanceCents -= amountCents;
    }

    protected abstract boolean canWithdraw(long amountCents);
}

class SavingsAccount extends BankAccount {
    SavingsAccount(String id, long initial) { super(id, initial); }

    @Override
    protected boolean canWithdraw(long amountCents) {
        return amountCents <= balanceCents;
    }
}

class CheckingAccount extends BankAccount {
    private final long overdraftLimitCents;

    CheckingAccount(String id, long initial, long overdraftLimitCents) {
        super(id, initial);
        this.overdraftLimitCents = overdraftLimitCents;
    }

    @Override
    protected boolean canWithdraw(long amountCents) {
        return amountCents <= balanceCents + overdraftLimitCents;
    }
}`,
    solutionExplanation:
      "Using inheritance for true *is-a* specialization eliminates duplicated validation and keeps common invariants (`final deposit/withdraw`) impossible for subclasses to accidentally weaken. Prefer shallow hierarchies (1–2 levels) over deep trees.",
    expectedOutput:
      "Checking(bal=100, overdraft=500).withdraw(400) -> ok (bal=-300); Savings(bal=100).withdraw(400) -> IllegalStateException",
  },

  "polymorphism": {
    title: "Replace instanceof Chains with Runtime Polymorphic Dispatch",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Every time finance adds a new tax region or discount rule, engineers add another `else if (discount instanceof ...)` branch inside `CheckoutService`. Refactor to dynamic polymorphism so `CheckoutService` simply calls `rule.apply(subtotalCents)`.",
    language: "java",
    starterCode: `class CheckoutService {
    long total(long subtotalCents, Object discount) {
        // BUG: instanceof ladder forces editing CheckoutService for every new discount!
        if (discount instanceof FlatOff f) return Math.max(0, subtotalCents - f.cents);
        if (discount instanceof PercentOff p) return subtotalCents * (100 - p.pct) / 100;
        return subtotalCents;
    }
    record FlatOff(long cents) {}
    record PercentOff(int pct) {}
}`,
    tasks: [
      "Declare a `DiscountRule` interface with `long apply(long subtotalCents)`.",
      "Have `FlatOff`, `PercentOff`, and a new `NoDiscount` (Null Object!) implement `DiscountRule`.",
      "Simplify `CheckoutService.total(...)` to a single polymorphic call with zero `instanceof` checks.",
    ],
    hints: [
      "Returning `subtotalCents` inside `NoDiscount` eliminates `null` checks in callers too.",
      "Virtual method dispatch resolves the concrete `apply()` at runtime from the object's class vtable.",
    ],
    checks: [
      { label: "Defines DiscountRule interface with apply()", pattern: "interface\\s+DiscountRule" },
      { label: "Implements polymorphic DiscountRule variants", pattern: "implements\\s+DiscountRule" },
      { label: "Removes instanceof branching from CheckoutService", pattern: "discount\\.apply\\s*\\(", forbidPattern: "instanceof" },
    ],
    solutionCode: `interface DiscountRule {
    long apply(long subtotalCents);
}

record FlatOff(long cents) implements DiscountRule {
    @Override
    public long apply(long subtotalCents) {
        return Math.max(0, subtotalCents - cents);
    }
}

record PercentOff(int pct) implements DiscountRule {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * (100 - pct) / 100;
    }
}

record NoDiscount() implements DiscountRule {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents;
    }
}

class CheckoutService {
    long total(long subtotalCents, DiscountRule discount) {
        return discount.apply(subtotalCents);
    }
}`,
    solutionExplanation:
      "Runtime polymorphism moves type-specific behavior onto the types themselves. `CheckoutService` stays identical whether you have 2 discount types or 20, making the design naturally open for extension.",
    expectedOutput:
      "total(1000, new FlatOff(200)) -> 800 | total(1000, new PercentOff(15)) -> 850 | total(1000, new NoDiscount()) -> 1000",
  },

  "interfaces-vs-abstract-classes": {
    title: "Split Capability Interface from Shared Abstract Base Class",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An abstract `PaymentInstrument` class forces `GiftCard` to implement `chargeInterest()` and `refundToBank()` even though gift cards don't have banks or interest! Split shared state/template logic into an abstract class and optional capabilities into focused interfaces.",
    language: "java",
    starterCode: `abstract class PaymentInstrument {
    String id;
    abstract void authorize(long cents);
    abstract void chargeInterest();    // GiftCard does NOT support interest!
    abstract void refundToBank(long c); // GiftCard is closed-loop!
}`,
    tasks: [
      "Keep shared identity (`id`, `createdAt`) and common `authorize()` contract in `abstract class PaymentInstrument`.",
      "Extract optional capabilities into separate interfaces: `Refundable` and `InterestBearing`.",
      "Make `CreditCard` implement both interfaces while `GiftCard` only extends `PaymentInstrument`.",
    ],
    hints: [
      "Use **abstract class** for shared state + constructor + common *is-a* lifecycle; use **interface** for *can-do* capabilities across unrelated classes.",
      "Remember Java allows implementing multiple interfaces but extending only one class.",
    ],
    checks: [
      { label: "Keeps shared state in abstract PaymentInstrument", pattern: "abstract\\s+class\\s+PaymentInstrument" },
      { label: "Extracts Refundable and InterestBearing interfaces", pattern: "interface\\s+Refundable[\\s\\S]*interface\\s+InterestBearing|interface\\s+InterestBearing[\\s\\S]*interface\\s+Refundable" },
      { label: "CreditCard implements capabilities while GiftCard stays minimal", pattern: "class\\s+CreditCard\\s+extends\\s+PaymentInstrument\\s+implements" },
    ],
    solutionCode: `import java.time.Instant;

abstract class PaymentInstrument {
    protected final String id;
    protected final Instant createdAt = Instant.now();

    protected PaymentInstrument(String id) { this.id = id; }
    public String getId() { return id; }
    public abstract void authorize(long cents);
}

interface Refundable {
    void refundToBank(long cents);
}

interface InterestBearing {
    void chargeInterest();
}

class CreditCard extends PaymentInstrument implements Refundable, InterestBearing {
    CreditCard(String id) { super(id); }
    @Override public void authorize(long cents) { /* reserve credit line */ }
    @Override public void refundToBank(long cents) { /* credit statement */ }
    @Override public void chargeInterest() { /* monthly APR cycle */ }
}

class GiftCard extends PaymentInstrument {
    GiftCard(String id) { super(id); }
    @Override public void authorize(long cents) { /* decrement prepaid balance */ }
}`,
    solutionExplanation:
      "Abstract classes share *identity, fields, and base lifecycle* (`is-a`); interfaces declare *composable capabilities* (`can-do`) even across unrelated hierarchies. Separating them stops forced stub overrides and keeps polymorphism honest.",
    expectedOutput:
      "CreditCard is PaymentInstrument + Refundable + InterestBearing; GiftCard never throws UnsupportedOperationException",
  },

  "object-lifecycle-immutability": {
    title: "Fix Lost HashMap Keys Caused by Mutable Key & Missing hashCode()",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A caching service puts `TenantKey(tenantId, region)` into a `HashMap`, yet `cache.get(new TenantKey(\"acme\", \"us\"))` returns `null` AND mutating `region` orphans entries forever (memory leak!). Make `TenantKey` strictly immutable with matching `equals()` and `hashCode()`.",
    language: "java",
    starterCode: `class TenantKey {
    public String tenantId;
    public String region;
    // BUG 1: Mutable fields corrupt HashMap bucket after insertion!
    // BUG 2: Overrides equals() without hashCode() -> breaks HashMap contract!
    public boolean equals(Object o) {
        return o instanceof TenantKey k && tenantId.equals(k.tenantId);
    }
}`,
    tasks: [
      "Declare the class `final` with `private final` fields (or a Java `record`) and reject `null` arguments in constructor.",
      "Include ALL fields (`tenantId` and `region`) consistently in BOTH `equals()` and `hashCode()`.",
      "Verify two distinct instances with equal fields map to identical hash buckets and lookups succeed.",
    ],
    hints: [
      "In Java, `a.equals(b) == true` MUST imply `a.hashCode() == b.hashCode()`.",
      "`Objects.equals(...)` and `Objects.hash(tenantId, region)` or a `public record TenantKey(...)` guarantee contract parity cleanly.",
    ],
    checks: [
      { label: "Makes key class immutable (final class/fields or record)", pattern: "(final\\s+class\\s+TenantKey|record\\s+TenantKey)" },
      { label: "Overrides both equals() and hashCode() using all fields", pattern: "hashCode\\s*\\(|record\\s+TenantKey" },
      { label: "Validates non-null key components", pattern: "requireNonNull|Objects\\.equals" },
    ],
    solutionCode: `import java.util.Objects;

public final class TenantKey {
    private final String tenantId;
    private final String region;

    public TenantKey(String tenantId, String region) {
        this.tenantId = Objects.requireNonNull(tenantId, "tenantId required");
        this.region = Objects.requireNonNull(region, "region required");
    }

    public String tenantId() { return tenantId; }
    public String region() { return region; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TenantKey other)) return false;
        return tenantId.equals(other.tenantId) && region.equals(other.region);
    }

    @Override
    public int hashCode() {
        return Objects.hash(tenantId, region);
    }
}
// In Java 17+, this is equivalent to:
// public record TenantKey(String tenantId, String region) {
//     public TenantKey { Objects.requireNonNull(tenantId); Objects.requireNonNull(region); }
// }`,
    solutionExplanation:
      "Mutable `HashMap` keys shift buckets silently when modified, causing phantom cache misses and uncollectable entries. Making keys `final` with identical fields in `equals()` and `hashCode()` guarantees deterministic bucket placement and safe thread-sharing.",
    expectedOutput:
      "map.put(new TenantKey('acme','us'), 99); map.get(new TenantKey('acme','us')) -> 99",
  },

  "association": {
    title: "Model Bidirectional Doctor-Patient Association Without Infinite Loops",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "A clinic app tracks which `Doctor` treats which `Patient` (many-to-many *uses/knows* with independent lifecycles). The naive `addPatient` / `addDoctor` methods trigger `StackOverflowError` via infinite mutual recursion and lose symmetry when called from one side. Fix the association.",
    language: "java",
    starterCode: `class Doctor {
    List<Patient> patients = new ArrayList<>();
    void assign(Patient p) {
        patients.add(p);
        p.assign(this); // BUG: Infinite recursion -> StackOverflowError!
    }
}
class Patient {
    List<Doctor> doctors = new ArrayList<>();
    void assign(Doctor d) {
        doctors.add(d);
        d.assign(this);
    }
}`,
    tasks: [
      "Store peers in `Set` (no duplicates) and guard mutual updates with `if (patients.add(p))` so recursion terminates cleanly.",
      "Keep both objects independently constructible (neither owns or deletes the other's lifecycle).",
      "Expose unmodifiable views via `Set.copyOf(...)`.",
    ],
    hints: [
      "`Set.add(x)` returns `true` ONLY when `x` was not already present—perfect recursion guard for bidirectional links!",
      "Remember: Association means 'knows-a' / independent lifetime (unlike composition).",
    ],
    checks: [
      { label: "Uses Set to avoid duplicate links", pattern: "Set<" },
      { label: "Guards bidirectional sync with add() check to break recursion", pattern: "if\\s*\\(\\s*(patients|doctors)\\.add\\(" },
      { label: "Returns immutable copy from getters", pattern: "(Set\\.copyOf|unmodifiableSet)" },
    ],
    solutionCode: `import java.util.*;

class Doctor {
    private final String id;
    private final Set<Patient> patients = new HashSet<>();

    Doctor(String id) { this.id = id; }

    public void assign(Patient p) {
        if (patients.add(p)) {
            p.assign(this); // terminates because second call returns false
        }
    }

    public Set<Patient> getPatients() { return Set.copyOf(patients); }
    public String getId() { return id; }
}

class Patient {
    private final String id;
    private final Set<Doctor> doctors = new HashSet<>();

    Patient(String id) { this.id = id; }

    public void assign(Doctor d) {
        if (doctors.add(d)) {
            d.assign(this);
        }
    }

    public Set<Doctor> getDoctors() { return Set.copyOf(doctors); }
    public String getId() { return id; }
}`,
    solutionExplanation:
      "Association connects independent domain entities (`Doctor` and `Patient` exist before and after treatment). Guarding reciprocal updates with `Set.add()` preserves referential consistency without `StackOverflowError` or duplicate references.",
    expectedOutput:
      "dr.assign(p1) -> dr.getPatients()=[p1], p1.getDoctors()=[dr] (no StackOverflowError)",
  },

  "aggregation": {
    title: "Model Department-Employee Aggregation with Independent Lifetimes",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "When a `Team` is disbanded in your HR system, employees are mistakenly constructed *inside* `Team` and garbage-collected/deleted with it! Model true **Aggregation** (weak *has-a*): `Employee` objects are injected from outside and survive if `Team` is removed.",
    language: "java",
    starterCode: `class Team {
    // BUG: Creating Employee internally models strong Composition, not Aggregation!
    private final List<Employee> members = new ArrayList<>();
    void hire(String name) { members.add(new Employee(name)); }
    void disband() { members.forEach(Employee::terminate); members.clear(); }
}`,
    tasks: [
      "Inject existing `Employee` instances via `addMember(Employee e)` instead of `new Employee(...)` inside `Team`.",
      "Ensure `disband()` detaches references from `Team` (`members.clear()`) without terminating `Employee` records.",
      "Support moving the same `Employee` object cleanly into another `Team`.",
    ],
    hints: [
      "In UML, Aggregation is a hollow diamond (`o--`): container references shared parts created externally.",
      "After `teamA.disband()`, `emp.isActive()` must remain `true` and `teamB.addMember(emp)` must succeed.",
    ],
    checks: [
      { label: "Accepts externally created Employee instances (aggregation)", pattern: "addMember\\s*\\(\\s*Employee" },
      { label: "Does NOT instantiate Employee inside Team", forbidPattern: "new\\s+Employee\\s*\\(" },
      { label: "Disband detaches references without terminating employees", pattern: "members\\.clear\\s*\\(", forbidPattern: "terminate" },
    ],
    solutionCode: `import java.util.*;

class Employee {
    private final String id;
    private boolean active = true;

    Employee(String id) { this.id = id; }
    public String getId() { return id; }
    public boolean isActive() { return active; }
}

class Team {
    private final String name;
    private final List<Employee> members = new ArrayList<>();

    Team(String name) { this.name = name; }

    public void addMember(Employee employee) {
        Objects.requireNonNull(employee);
        if (!members.contains(employee)) members.add(employee);
    }

    public void removeMember(Employee employee) {
        members.remove(employee);
    }

    public void disband() {
        members.clear(); // Team ends; Employee instances remain alive for reassignment
    }

    public List<Employee> getMembers() { return List.copyOf(members); }
}`,
    solutionExplanation:
      "Aggregation (`Team o-- Employee`) represents a weak whole-part link where parts have independent lifecycles. Injecting pre-built `Employee` references means reorganizing or deleting a `Team` never destroys the underlying people.",
    expectedOutput:
      "teamA.disband() -> teamA.members=[] | emp1.isActive()=true | teamB.addMember(emp1) succeeds",
  },

  "composition": {
    title: "Enforce Exclusive Ownership in House-Room Composition",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "In a booking/floorplan app, the same `Room` instance was accidentally shared across two `HotelFloor` objects, so renovating floor 2 corrupted floor 3! Enforce **Composition** (strong *part-of* ownership) where rooms are constructed strictly inside `Order`/`Floor` and never leak mutable ownership.",
    language: "java",
    starterCode: `class Invoice {
    // BUG: Callers pass external mutable LineItem list shared by other Invoices!
    public List<LineItem> items;
    Invoice(List<LineItem> items) { this.items = items; }
}
class LineItem { public String sku; public long cents; }`,
    tasks: [
      "Make `LineItem` an immutable value type created inside `Invoice.addLineItem(sku, cents)` so no external reference can mutate or share it.",
      "Make `items` `private final` with no constructor accepting a shared mutable `List`.",
      "Ensure deleting/discarding the `Invoice` leaves zero orphaned references to its `LineItem`s.",
    ],
    hints: [
      "UML Composition is a filled diamond (`*--`): the part cannot meaningfully exist outside its owning parent.",
      "Declaring `LineItem` as a `public record` (or private static class) returned only inside `List.copyOf(items)` guarantees exclusive ownership.",
    ],
    checks: [
      { label: "Creates LineItem exclusively inside Invoice owner", pattern: "new\\s+LineItem\\s*\\(" },
      { label: "Makes LineItem immutable (record or final fields)", pattern: "record\\s+LineItem" },
      { label: "Keeps items list private final and returns copy", pattern: "private\\s+final\\s+List<LineItem>[\\s\\S]*List\\.copyOf" },
    ],
    solutionCode: `import java.util.*;

class Invoice {
    public record LineItem(String sku, long cents) {}

    private final String invoiceId;
    private final List<LineItem> items = new ArrayList<>();

    Invoice(String invoiceId) {
        this.invoiceId = Objects.requireNonNull(invoiceId);
    }

    public void addLineItem(String sku, long cents) {
        if (cents < 0) throw new IllegalArgumentException("Negative amount");
        items.add(new LineItem(Objects.requireNonNull(sku), cents)); // owned exclusively here
    }

    public long totalCents() {
        return items.stream().mapToLong(LineItem::cents).sum();
    }

    public List<LineItem> getItems() {
        return List.copyOf(items);
    }

    public String getInvoiceId() { return invoiceId; }
}`,
    solutionExplanation:
      "Composition ties the part's lifetime strictly to its owning whole: when `Invoice` is garbage-collected, its private `LineItem` records go with it. Unlike aggregation, parts are never shared across two parents.",
    expectedOutput:
      "invoice.addLineItem('PRO-PLAN', 4900) -> totalCents=4900; no shared LineItem list exists outside Invoice",
  },

  "dependency": {
    title: "Keep Short-Lived Utility Dependency Out of Entity State",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 7,
    scenario:
      "A `Report` entity holds a heavy `PdfExporter` as a permanent instance field even though it's only needed during a one-off `export()` call—blocking serialization and wasting memory. Demote it to a method-parameter **Dependency** (`uses-a`).",
    language: "java",
    starterCode: `class Report {
    private final String title;
    // BUG: Storing stateless helper/exporter as permanent state bloats entity & breaks serialization!
    private final PdfExporter exporter = new PdfExporter();

    Report(String title) { this.title = title; }
    byte[] export() { return exporter.render(title); }
}`,
    tasks: [
      "Remove the `PdfExporter` field from `Report` so `Report` only stores pure domain data (`title`, `body`).",
      "Pass `ReportExporter` (interface) as a method parameter to `export(ReportExporter exporter)`.",
      "Demonstrate calling the same `Report` with different exporters (PDF, CSV) without modifying `Report`.",
    ],
    hints: [
      "In UML, Dependency is a dashed arrow (`..>`) — transient usage during a method call, not a persistent field.",
      "Notice how passing `ReportExporter` as a parameter keeps `Report` lightweight, immutable, and trivially serializable.",
    ],
    checks: [
      { label: "Removes persistent PdfExporter field from Report", forbidPattern: "private\\s+final\\s+PdfExporter\\s+exporter" },
      { label: "Accepts exporter transiently as a method parameter", pattern: "export\\s*\\(\\s*ReportExporter" },
      { label: "Introduces ReportExporter interface", pattern: "interface\\s+ReportExporter" },
    ],
    solutionCode: `interface ReportExporter {
    byte[] render(String title, String body);
}

class Report {
    private final String title;
    private final String body;

    Report(String title, String body) {
        this.title = title;
        this.body = body;
    }

    // Transient method-parameter dependency (UML: Report ..> ReportExporter)
    byte[] export(ReportExporter exporter) {
        return exporter.render(title, body);
    }
}`,
    solutionExplanation:
      "Dependency is the weakest, cleanest UML relationship: `Report` temporarily borrows `ReportExporter` inside `export()` and forgets it immediately after return. Save fields for true state/association; keep one-off collaborators as parameters.",
    expectedOutput:
      "report.export(pdfExporter) -> PDF bytes; report.export(csvExporter) -> CSV bytes",
  },

  "coupling-vs-cohesion": {
    title: "Decompose a God Class into High-Cohesion, Low-Coupling Collaborators",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your `OrderManager` class directly queries JDBC, charges Stripe, renders PDF receipts, and sends SMTP emails—changing the email subject requires retesting payment logic! Split it into focused, high-cohesion components wired via narrow interfaces.",
    language: "java",
    starterCode: `class OrderManager {
    // BUG: Low cohesion (4 unrelated jobs) + tight coupling to concrete SDKs!
    void placeOrder(String userId, long cents) {
        DriverManager.getConnection("jdbc:postgresql://prod/db");
        new StripeSdk("sk_live").charge(cents);
        new PdfGenerator().buildReceipt(userId, cents);
        new SmtpClient("smtp.internal").send(userId, "Thanks!");
    }
}`,
    tasks: [
      "Extract three focused interfaces: `OrderRepository`, `PaymentGateway`, and `ReceiptNotifier` (high cohesion—one reason to change each).",
      "Have `OrderService` orchestrate only the checkout workflow via constructor-injected interfaces (zero JDBC/Stripe/SMTP imports).",
      "Keep each collaborator cohesive so swapping Stripe for Razorpay touches zero lines in `OrderService`.",
    ],
    hints: [
      "Measure cohesion with the question: 'Do all methods in this class change for the same actor/reason?'",
      "Keep `OrderService` strictly focused on coordination: persist -> charge -> notify.",
    ],
    checks: [
      { label: "Separates OrderRepository, PaymentGateway, and ReceiptNotifier interfaces", pattern: "interface\\s+OrderRepository[\\s\\S]*interface\\s+PaymentGateway[\\s\\S]*interface\\s+ReceiptNotifier" },
      { label: "Wires collaborators via constructor injection in OrderService", pattern: "OrderService\\s*\\(\\s*OrderRepository" },
      { label: "Removes direct JDBC / StripeSdk / SmtpClient coupling", forbidPattern: "(DriverManager|new\\s+StripeSdk|new\\s+SmtpClient)" },
    ],
    solutionCode: `interface OrderRepository {
    String savePending(String userId, long cents);
    void markPaid(String orderId);
}

interface PaymentGateway {
    void charge(String orderId, long cents);
}

interface ReceiptNotifier {
    void sendReceipt(String userId, String orderId, long cents);
}

class OrderService {
    private final OrderRepository orders;
    private final PaymentGateway payments;
    private final ReceiptNotifier notifier;

    OrderService(OrderRepository orders, PaymentGateway payments, ReceiptNotifier notifier) {
        this.orders = orders;
        this.payments = payments;
        this.notifier = notifier;
    }

    String placeOrder(String userId, long cents) {
        String orderId = orders.savePending(userId, cents);
        payments.charge(orderId, cents);
        orders.markPaid(orderId);
        notifier.sendReceipt(userId, orderId, cents);
        return orderId;
    }
}`,
    solutionExplanation:
      "The architectural sweet spot is **high cohesion** (each unit does one clear job well) and **low coupling** (units communicate only across minimal interfaces). Changes to receipt formatting, gateway SDKs, or SQL schema stay strictly isolated.",
    expectedOutput:
      "Unit tests swap in-memory fakes for all 3 ports -> checkout flow verified in <2ms without DB or SMTP",
  },

  "composition-over-inheritance": {
    title: "Collapse a Subclass Explosion Using Composable Behaviors",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Adding compression and encryption to file writers spawned `EncryptedFileWriter`, `CompressedFileWriter`, `CompressedEncryptedFileWriter`, and `EncryptedCompressedFileWriter` (2^N explosion!). Replace inheritance with composed `WriteTransform` pipelines.",
    language: "java",
    starterCode: `// BUG: Every new combination of (Compress, Encrypt, Sign) doubles subclass count!
class FileWriter { byte[] write(byte[] data) { return data; } }
class EncryptedFileWriter extends FileWriter {}
class CompressedFileWriter extends FileWriter {}
class CompressedEncryptedFileWriter extends FileWriter {}`,
    tasks: [
      "Define a `DataTransform` interface with `byte[] apply(byte[] input)`.",
      "Implement `CompressTransform` and `EncryptTransform` as independent, single-purpose strategies.",
      "Compose an ordered `List<DataTransform>` inside `PipelineWriter` so any combination works at runtime without new subclasses.",
    ],
    hints: [
      "Loop `for (DataTransform t : transforms) payload = t.apply(payload);` inside `PipelineWriter.write()`.",
      "Notice how composition turns `2^N` classes into `N` small composable transforms.",
    ],
    checks: [
      { label: "Defines composable DataTransform interface", pattern: "interface\\s+DataTransform" },
      { label: "Composes ordered List<DataTransform> inside writer", pattern: "List<DataTransform>" },
      { label: "Eliminates combinatorial subclasses", forbidPattern: "CompressedEncryptedFileWriter" },
    ],
    solutionCode: `import java.util.List;

interface DataTransform {
    byte[] apply(byte[] input);
}

class CompressTransform implements DataTransform {
    @Override public byte[] apply(byte[] input) { return input; /* gzip/zstd */ }
}

class EncryptTransform implements DataTransform {
    @Override public byte[] apply(byte[] input) { return input; /* AES-GCM */ }
}

class PipelineWriter {
    private final List<DataTransform> transforms;

    PipelineWriter(List<DataTransform> transforms) {
        this.transforms = List.copyOf(transforms);
    }

    byte[] write(byte[] raw) {
        byte[] current = raw;
        for (DataTransform transform : transforms) {
            current = transform.apply(current);
        }
        return current;
    }
}`,
    solutionExplanation:
      "Deep or combinatorial inheritance locks combinations at compile time and forces fragile overrides. Composing small pluggable transforms reduces `2^N` subclasses to `N` cohesive modules and lets callers reorder steps (compress *before* encrypt!) at runtime.",
    expectedOutput:
      "new PipelineWriter(List.of(new CompressTransform(), new EncryptTransform())).write(bytes)",
  },

  "dependency-injection-loose-coupling": {
    title: "Refactor Hard-Wired Static Singletons to Constructor Injection",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "`PricingService` calls `new PostgresTaxRepo()` and `ExchangeRateClient.getInstance()` directly inside `calculate()`, making offline unit testing impossible and hiding its real dependencies. Switch to explicit constructor injection.",
    language: "java",
    starterCode: `class PricingService {
    long calculate(long amountCents, String country) {
        // BUG: Hidden static singleton + \`new\` prevents unit testing & swapping!
        double tax = new PostgresTaxRepo().rateFor(country);
        double fx = ExchangeRateClient.getInstance().usdTo(country);
        return Math.round(amountCents * (1 + tax) * fx);
    }
}`,
    tasks: [
      "Introduce `TaxRepository` and `FxRateProvider` interfaces.",
      "Accept both interfaces as `final` constructor arguments in `PricingService` (validated non-null).",
      "Eliminate `new PostgresTaxRepo()` and `ExchangeRateClient.getInstance()` from `PricingService`.",
    ],
    hints: [
      "Constructor injection makes required dependencies explicit at compile time—no half-initialized objects.",
      "Pass fake lambdas in tests (`(c) -> 0.1`, `(c) -> 1.0`) to prove zero network/DB requirement.",
    ],
    checks: [
      { label: "Injects TaxRepository and FxRateProvider via constructor", pattern: "PricingService\\s*\\(\\s*TaxRepository.*FxRateProvider" },
      { label: "Validates injected dependencies are non-null", pattern: "requireNonNull" },
      { label: "Eliminates hidden new / getInstance() calls", forbidPattern: "(new\\s+PostgresTaxRepo|getInstance\\(\\))" },
    ],
    solutionCode: `import java.util.Objects;

interface TaxRepository { double rateFor(String country); }
interface FxRateProvider { double usdTo(String country); }

class PricingService {
    private final TaxRepository taxRepo;
    private final FxRateProvider fxProvider;

    PricingService(TaxRepository taxRepo, FxRateProvider fxProvider) {
        this.taxRepo = Objects.requireNonNull(taxRepo, "taxRepo required");
        this.fxProvider = Objects.requireNonNull(fxProvider, "fxProvider required");
    }

    long calculate(long amountCents, String country) {
        double tax = taxRepo.rateFor(country);
        double fx = fxProvider.usdTo(country);
        return Math.round(amountCents * (1 + tax) * fx);
    }
}`,
    solutionExplanation:
      "Constructor injection is the cleanest form of DI: dependencies are immutable, mandatory, visible in the signature, and easy to wire with Spring/Guice or plain `new` in unit tests without reflection or mocking frameworks.",
    expectedOutput:
      "new PricingService(c -> 0.10, c -> 1.0).calculate(1000, 'US') -> 1100",
  },

  "solid-srp": {
    title: "Refactor a Multi-Responsibility Invoice Class (SRP)",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Your `Invoice` class mixes subtotal/tax math (Finance), SQL persistence (DBA), and HTML email formatting (Marketing). Three teams constantly cause merge conflicts on the same file. Split it so every class has **one reason to change**.",
    language: "java",
    starterCode: `class Invoice {
    long subtotalCents;
    long calculateTotalWithTax() { return Math.round(subtotalCents * 1.18); } // Finance
    void saveToPostgres() { /* SQL INSERT INTO invoices ... */ }             // Persistence
    String renderHtmlEmail() { return "<h1>Total: " + subtotalCents + "</h1>"; } // Presentation
}`,
    tasks: [
      "Keep pure pricing calculation inside `Invoice` (or `InvoiceCalculator`).",
      "Move persistence into `InvoiceRepository`.",
      "Move HTML email rendering into `InvoiceFormatter` (zero SQL or HTML inside `Invoice`).",
    ],
    hints: [
      "Ask: 'If tax rate changes, should the SQL class or HTML formatter be touched?' No!",
      "Each class gets one cohesive responsibility—easy to read, review, and test independently.",
    ],
    checks: [
      { label: "Separates InvoiceRepository for persistence", pattern: "class\\s+InvoiceRepository|interface\\s+InvoiceRepository" },
      { label: "Separates InvoiceFormatter/Renderer for HTML output", pattern: "class\\s+Invoice(Formatter|Renderer)" },
      { label: "Removes saveToPostgres & renderHtmlEmail from Invoice class", forbidPattern: "class\\s+Invoice\\s*\\{[^}]*(saveToPostgres|renderHtmlEmail)" },
    ],
    solutionCode: `class Invoice {
    private final String id;
    private final long subtotalCents;

    Invoice(String id, long subtotalCents) {
        this.id = id;
        this.subtotalCents = subtotalCents;
    }

    String id() { return id; }
    long totalWithTax(double taxRate) {
        return Math.round(subtotalCents * (1.0 + taxRate));
    }
}

class InvoiceRepository {
    void save(Invoice invoice, long totalCents) {
        // INSERT INTO invoices(id, total_cents) VALUES (?, ?)
    }
}

class InvoiceFormatter {
    String renderHtmlEmail(Invoice invoice, long totalCents) {
        return "<h1>Invoice " + invoice.id() + ": $" + (totalCents / 100.0) + "</h1>";
    }
}`,
    solutionExplanation:
      "SRP states a class should have only one *actor / reason to change*. Separating domain pricing, persistence, and rendering eliminates unrelated merge conflicts and makes Finance rules testable with zero DB or template engine.",
    expectedOutput:
      "Invoice computes total -> InvoiceRepository persists -> InvoiceFormatter renders email (3 independent classes)",
  },

  "solid-ocp": {
    title: "Make Shipping Fee Calculation Open for Extension, Closed for Modification (OCP)",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 9,
    scenario:
      "Every time Logistics adds a new shipping tier (`EXPRESS`, `SAME_DAY`, `DRONE`), engineers edit a fragile `switch(tier)` in `ShippingCalculator`, risking regressions in tested `STANDARD` pricing. Refactor to satisfy OCP.",
    language: "java",
    starterCode: `class ShippingCalculator {
    long fee(String tier, double weightKg) {
        // BUG: Must modify this tested method for every new shipping tier!
        return switch (tier) {
            case "STANDARD" -> Math.round(500 + weightKg * 100);
            case "EXPRESS"  -> Math.round(1200 + weightKg * 250);
            default -> throw new IllegalArgumentException("Unknown: " + tier);
        };
    }
}`,
    tasks: [
      "Define a `ShippingPolicy` interface returning the fee for `weightKg`.",
      "Implement `StandardShipping` and `ExpressShipping` as separate classes.",
      "Look up the policy via a `Map<String, ShippingPolicy>` (or injected `ShippingPolicy`) so adding `DroneShipping` modifies ZERO lines of `ShippingCalculator`.",
    ],
    hints: [
      "Injecting `Map<String, ShippingPolicy>` lets Spring auto-discover new `@Component` beans with zero edits to the calculator.",
      "Remove the hardcoded `switch (tier)` completely.",
    ],
    checks: [
      { label: "Defines ShippingPolicy interface", pattern: "interface\\s+ShippingPolicy" },
      { label: "Adds concrete Standard & Express policy implementations", pattern: "implements\\s+ShippingPolicy" },
      { label: "Dispatches via policy map/reference with no switch statement", pattern: "Map<String,\\s*ShippingPolicy>|policies\\.get", forbidPattern: "switch\\s*\\(\\s*tier\\s*\\)" },
    ],
    solutionCode: `import java.util.Map;

interface ShippingPolicy {
    String code();
    long calculateFee(double weightKg);
}

class StandardShipping implements ShippingPolicy {
    @Override public String code() { return "STANDARD"; }
    @Override public long calculateFee(double weightKg) { return Math.round(500 + weightKg * 100); }
}

class ExpressShipping implements ShippingPolicy {
    @Override public String code() { return "EXPRESS"; }
    @Override public long calculateFee(double weightKg) { return Math.round(1200 + weightKg * 250); }
}

class ShippingCalculator {
    private final Map<String, ShippingPolicy> policies;

    ShippingCalculator(Map<String, ShippingPolicy> policies) {
        this.policies = Map.copyOf(policies);
    }

    long fee(String tier, double weightKg) {
        ShippingPolicy policy = policies.get(tier);
        if (policy == null) throw new IllegalArgumentException("Unsupported tier: " + tier);
        return policy.calculateFee(weightKg);
    }
}`,
    solutionExplanation:
      "OCP lets new business rules ship as *new classes* rather than edits to heavily tested core code. Combined with constructor-injected strategy registries (e.g., Spring `List<ShippingPolicy>`), adding `DroneShipping` requires touching zero existing files.",
    expectedOutput:
      "Adding DroneShipping implements ShippingPolicy registers cleanly with zero edits to ShippingCalculator",
  },

  "solid-lsp": {
    title: "Fix Liskov Substitution Violation in ReadOnlyFile / Account Hierarchy",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A batch backup job calls `storage.save(bytes)` on every `DocumentStore`, crashing in production with `UnsupportedOperationException` when passed a `ReadOnlyArchiveStore` subclass! Refactor the hierarchy so every subtype honors its parent's full contract.",
    language: "java",
    starterCode: `interface DocumentStore {
    byte[] load(String id);
    void save(String id, byte[] data);
}

class ReadOnlyArchiveStore implements DocumentStore {
    public byte[] load(String id) { return new byte[0]; }
    // BUG: Violates LSP! Callers expect save() to work on every DocumentStore.
    public void save(String id, byte[] data) {
        throw new UnsupportedOperationException("Archive is read-only!");
    }
}`,
    tasks: [
      "Split `DocumentStore` into `ReadableStore` (`load`) and `WritableStore extends ReadableStore` (`save`).",
      "Make `ReadOnlyArchiveStore` implement only `ReadableStore` (never throwing `UnsupportedOperationException`!).",
      "Type backup/writer jobs strictly against `WritableStore` so illegal calls fail at **compile time** instead of prod runtime.",
    ],
    hints: [
      "Throwing `UnsupportedOperationException` on an inherited method is the #1 real-world LSP smell.",
      "Subtypes must never strengthen preconditions or weaken postconditions promised by the base type.",
    ],
    checks: [
      { label: "Separates ReadableStore and WritableStore contracts", pattern: "interface\\s+ReadableStore[\\s\\S]*interface\\s+WritableStore" },
      { label: "ReadOnlyArchiveStore only implements ReadableStore", pattern: "class\\s+ReadOnlyArchiveStore\\s+implements\\s+ReadableStore" },
      { label: "Removes UnsupportedOperationException LSP trap", forbidPattern: "UnsupportedOperationException" },
    ],
    solutionCode: `interface ReadableStore {
    byte[] load(String id);
}

interface WritableStore extends ReadableStore {
    void save(String id, byte[] data);
}

class ReadOnlyArchiveStore implements ReadableStore {
    @Override
    public byte[] load(String id) {
        return new byte[0]; // cold S3 Glacier object read
    }
}

class S3BucketStore implements WritableStore {
    @Override
    public byte[] load(String id) { return new byte[0]; }

    @Override
    public void save(String id, byte[] data) { /* PUT object */ }
}

class BackupJob {
    void backup(WritableStore target, String id, byte[] bytes) {
        target.save(id, bytes); // compile-time guarantee: never receives ReadOnlyArchiveStore
    }
}`,
    solutionExplanation:
      "LSP ensures any subtype can stand in for its supertype without surprises. Converting a runtime `UnsupportedOperationException` into a compile-time interface mismatch eliminates whole classes of production crashes.",
    expectedOutput:
      "backup(new ReadOnlyArchiveStore(), ...) -> COMPILE ERROR (caught before deploy, zero prod crash)",
  },

  "solid-isp": {
    title: "Break Up a Fat Worker Interface into Role-Specific Interfaces (ISP)",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Your fat `MediaPlayer` interface forces `AudioOnlyPlayer` to declare empty/throwing stubs for `renderVideo()` and `toggleSubtitles()`. Segregate it into small client-focused interfaces.",
    language: "java",
    starterCode: `interface MediaPlayer {
    void playAudio(String track);
    void renderVideo(String stream);    // BUG: Audio player doesn't have video!
    void toggleSubtitles(boolean on);   // BUG: Audio player has no subtitles!
}

class AudioOnlyPlayer implements MediaPlayer {
    public void playAudio(String track) {}
    public void renderVideo(String stream) { throw new UnsupportedOperationException(); }
    public void toggleSubtitles(boolean on) { throw new UnsupportedOperationException(); }
}`,
    tasks: [
      "Split `MediaPlayer` into `AudioPlayable`, `VideoRenderable`, and `SubtitleControllable`.",
      "Have `AudioOnlyPlayer` implement only `AudioPlayable` (zero dummy/throwing stubs).",
      "Have `FullVideoPlayer` implement all three role interfaces.",
    ],
    hints: [
      "Clients shouldn't be forced to depend on methods they never call.",
      "ISP and LSP work hand-in-hand: smaller interfaces eliminate dummy `UnsupportedOperationException` methods.",
    ],
    checks: [
      { label: "Defines narrow AudioPlayable and VideoRenderable interfaces", pattern: "interface\\s+AudioPlayable[\\s\\S]*interface\\s+VideoRenderable" },
      { label: "AudioOnlyPlayer implements only AudioPlayable", pattern: "class\\s+AudioOnlyPlayer\\s+implements\\s+AudioPlayable\\b" },
      { label: "Eliminates UnsupportedOperationException stubs", forbidPattern: "UnsupportedOperationException" },
    ],
    solutionCode: `interface AudioPlayable {
    void playAudio(String track);
}

interface VideoRenderable {
    void renderVideo(String stream);
}

interface SubtitleControllable {
    void toggleSubtitles(boolean on);
}

class AudioOnlyPlayer implements AudioPlayable {
    @Override
    public void playAudio(String track) { /* decode MP3/AAC */ }
}

class FullVideoPlayer implements AudioPlayable, VideoRenderable, SubtitleControllable {
    @Override public void playAudio(String track) { /* audio sink */ }
    @Override public void renderVideo(String stream) { /* GPU surface */ }
    @Override public void toggleSubtitles(boolean on) { /* overlay captions */ }
}`,
    solutionExplanation:
      "ISP keeps interfaces tiny and client-tailored. Now `AudioOnlyPlayer` compiles cleanly without dead methods, and changing subtitle APIs never triggers recompilation or retesting of audio-only clients.",
    expectedOutput:
      "AudioOnlyPlayer implements AudioPlayable only (zero dummy methods); FullVideoPlayer composes all 3",
  },

  "solid-dip": {
    title: "Invert High-Level Alerting Dependency Away from Low-Level Kafka/Slack SDKs (DIP)",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 9,
    scenario:
      "Your high-level domain class `FraudAlertService` directly instantiates `SlackWebhookClient` (low-level I/O detail), inverting the dependency arrow and blocking reuse over PagerDuty or Kafka. Apply DIP so both layers depend on an abstraction.",
    language: "java",
    starterCode: `class FraudAlertService {
    private final SlackWebhookClient slack = new SlackWebhookClient("https://hooks.slack/...");

    void flagTransaction(String txId, long amountCents) {
        if (amountCents > 500_000) {
            slack.postJson("{\\"text\\":\\"Fraud tx " + txId + "\\"}");
        }
    }
}`,
    tasks: [
      "Define an `AlertChannel` interface owned by the domain layer (`sendAlert(String txId, long amountCents)`).",
      "Inject `AlertChannel` into `FraudAlertService` via constructor.",
      "Have `SlackAlertAdapter` (low-level detail) implement `AlertChannel` — inverting the dependency direction.",
    ],
    hints: [
      "High-level policy (`FraudAlertService`) defines *what* an alert means; low-level plugins (`SlackAlertAdapter`, `PagerDutyAdapter`) conform to it.",
      "Eliminate `new SlackWebhookClient(...)` and raw Slack JSON strings from `FraudAlertService`.",
    ],
    checks: [
      { label: "Declares domain-level AlertChannel abstraction", pattern: "interface\\s+AlertChannel" },
      { label: "FraudAlertService depends only on AlertChannel", pattern: "private\\s+final\\s+AlertChannel" },
      { label: "Low-level Slack adapter implements AlertChannel", pattern: "implements\\s+AlertChannel" },
      { label: "Removes direct SlackWebhookClient instantiation from domain", forbidPattern: "new\\s+SlackWebhookClient" },
    ],
    solutionCode: `interface AlertChannel {
    void sendAlert(String txId, long amountCents);
}

class FraudAlertService {
    private final AlertChannel channel;

    FraudAlertService(AlertChannel channel) {
        this.channel = channel;
    }

    void flagTransaction(String txId, long amountCents) {
        if (amountCents > 500_000) {
            channel.sendAlert(txId, amountCents);
        }
    }
}

class SlackAlertAdapter implements AlertChannel {
    private final SlackWebhookClient client;

    SlackAlertAdapter(SlackWebhookClient client) {
        this.client = client;
    }

    @Override
    public void sendAlert(String txId, long amountCents) {
        client.postJson("{\\"text\\":\\"Fraud tx " + txId + " ($" + (amountCents / 100) + ")\\"}");
    }
}`,
    solutionExplanation:
      "DIP puts the domain policy in charge: `FraudAlertService` owns `AlertChannel`, and volatile infrastructure adapters depend *inward* on that interface. Testing fraud rules requires zero HTTP stubs and swapping Slack for PagerDuty needs zero domain edits.",
    expectedOutput:
      "High-level FraudAlertService -> AlertChannel <- SlackAlertAdapter (dependency points inward)",
  },

  "law-of-demeter": {
    title: "Eliminate Train-Wreck Object Navigation (Law of Demeter)",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "`ShippingService` reaches 4 levels deep into `order.getCustomer().getAddress().getPostalCode().substring(0, 3)`—throwing `NullPointerException` on guest orders and breaking whenever `Customer` restructures its address model. Apply *Tell, Don't Ask*.",
    language: "java",
    starterCode: `class ShippingService {
    String zoneFor(Order order) {
        // BUG: Train wreck violates Law of Demeter & risks NPE at 3 hops!
        return order.getCustomer().getAddress().getPostalCode().substring(0, 3);
    }
}`,
    tasks: [
      "Add a direct delegation method `shippingZipPrefix()` on `Order` (and `postalPrefix()` on `Customer` / `Address`).",
      "Handle missing guest customer/address cleanly via `Optional` inside the owning classes.",
      "Make `ShippingService.zoneFor(order)` talk strictly to its immediate friend `order` (one dot!).",
    ],
    hints: [
      "Rule of thumb: 'Only talk to your immediate friends—avoid strangers returned by getter chains.'",
      "Replace `a.getB().getC().getD()` with `a.shippingZonePrefix()`.",
    ],
    checks: [
      { label: "Adds direct delegation method on Order", pattern: "shipping(Zone|Zip)Prefix\\s*\\(" },
      { label: "ShippingService calls only Order without deep getter chaining", forbidPattern: "getCustomer\\(\\)\\.getAddress\\(\\)" },
      { label: "Guards nullable guest address safely with Optional", pattern: "Optional" },
    ],
    solutionCode: `import java.util.Optional;

record Address(String postalCode) {
    Optional<String> zipPrefix() {
        return Optional.ofNullable(postalCode)
                .filter(p -> p.length() >= 3)
                .map(p -> p.substring(0, 3));
    }
}

class Customer {
    private final Address address;
    Customer(Address address) { this.address = address; }
    Optional<String> shippingZipPrefix() {
        return Optional.ofNullable(address).flatMap(Address::zipPrefix);
    }
}

class Order {
    private final Customer customer;
    Order(Customer customer) { this.customer = customer; }
    Optional<String> shippingZipPrefix() {
        return Optional.ofNullable(customer).flatMap(Customer::shippingZipPrefix);
    }
}

class ShippingService {
    String zoneFor(Order order) {
        return order.shippingZipPrefix().orElse("UNKNOWN");
    }
}`,
    solutionExplanation:
      "Chaining getters couples `ShippingService` to 4 internal types at once. Delegating through `Tell, Don't Ask` shields `ShippingService` if `Address` becomes a list or moves to an external profile service tomorrow.",
    expectedOutput:
      "zoneFor(guestOrder) -> 'UNKNOWN' (no NPE); zoneFor(order94107) -> '941'",
  },

  "uml-class-diagram": {
    title: "Fix Relationship Arrows & Multiplicity in a Parking Lot UML Diagram",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "A candidate's Mermaid UML class diagram drew solid inheritance arrows for `interface PaymentStrategy`, hollow aggregation for `ParkingFloor -> ParkingSpot` (rooms/spots can't exist without their floor!), and omitted multiplicity. Correct every relationship.",
    language: "text",
    starterCode: `classDiagram
  class PaymentStrategy
  class CardPayment
  class ParkingLot
  class ParkingFloor
  class ParkingSpot
  %% BUGS: wrong arrows for implements, composition, and missing multiplicity!
  PaymentStrategy <|-- CardPayment
  ParkingFloor o-- ParkingSpot
  ParkingLot o-- ParkingFloor`,
    tasks: [
      "Mark `PaymentStrategy` with `<<interface>>` and fix `CardPayment` to use realization dashed arrow (`<|..`).",
      "Fix `ParkingLot *-- \"1..*\" ParkingFloor` and `ParkingFloor *-- \"1..*\" ParkingSpot` (strong composition!).",
      "Add visibility markers (`+` public, `-` private) and key attributes/methods so the diagram translates directly to Java.",
    ],
    hints: [
      "UML Mermaid arrows: `<|--` extends class, `<|..` implements interface, `*--` composition (filled diamond), `o--` aggregation (hollow diamond), `..>` dependency.",
      "Ask: 'If ParkingFloor is demolished, do its ParkingSpots survive?' No -> `*--` composition.",
    ],
    checks: [
      { label: "Uses realization arrow (<|..) for <<interface>> PaymentStrategy", pattern: "interface|<<interface>>[\\s\\S]*<\\|\\.\\." },
      { label: "Uses strong composition (*--) for Lot->Floor->Spot", pattern: "ParkingFloor\\s+(\"[^\"]*\"\\s*)?\\*--" },
      { label: "Annotates multiplicities (e.g. \"1..*\") on associations", pattern: "1\\.\\.\\*|0\\.\\.\\*" },
    ],
    solutionCode: `classDiagram
  class PaymentStrategy {
    <<interface>>
    +pay(amountCents: long) bool
  }
  class CardPayment {
    -gatewayUrl: String
    +pay(amountCents: long) bool
  }
  class ParkingLot {
    -name: String
    +park(v: Vehicle) Ticket
    +unpark(t: Ticket) Receipt
  }
  class ParkingFloor {
    -floorNumber: int
    +findFreeSpot(type: SpotType) ParkingSpot
  }
  class ParkingSpot {
    -spotId: String
    -occupied: bool
    +assign(v: Vehicle) bool
    +release() void
  }

  PaymentStrategy <|.. CardPayment : implements
  ParkingLot "1" *-- "1..*" ParkingFloor : owns
  ParkingFloor "1" *-- "1..*" ParkingSpot : contains
  ParkingLot ..> PaymentStrategy : uses at exit`,
    solutionExplanation:
      "Getting UML arrows right signals real OOP fluency in LLD rounds: dashed `<|..` distinguishes interface realization from class inheritance, filled `*--` captures lifecycle ownership (spots die with floors), and `..>` documents transient strategy usage without permanent coupling.",
    expectedOutput:
      "Accurate Mermaid classDiagram with <<interface>>, <|.., *--, ..>, visibility (+/-), and 1..* multiplicities",
  },

  "uml-sequence-diagram": {
    title: "Model Idempotent Checkout + Async Fallback in a UML Sequence Diagram",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your checkout sequence diagram only draws the happy path (`Client -> API -> Payment`), omitting the `Idempotency-Key` check, the failure `alt` branch (declined card), and the async Kafka event emit. Complete the Mermaid sequence diagram.",
    language: "text",
    starterCode: `sequenceDiagram
  actor Client
  participant API
  participant Payment
  %% BUG: Missing Redis idempotency check, alt success/decline branch, and async event!
  Client->>API: POST /checkout
  API->>Payment: charge()
  Payment-->>API: ok
  API-->>Client: 200 OK`,
    tasks: [
      "Add participants `Redis`, `OrderDB`, and `Kafka` and check `Idempotency-Key` in Redis before charging.",
      "Model both `alt` outcomes (cached replay / card approved vs card declined releasing the reservation).",
      "Use async arrow (`-)`) or clearly labeled fire-and-forget emit to `Kafka` for email receipts off the critical path.",
    ],
    hints: [
      "Mermaid `sequenceDiagram` uses `alt ... else ... end` for mutually exclusive branches and `opt ... end` for optional checks.",
      "Return HTTP `200`/`402` explicitly on return dashed arrows (`-->>`).",
    ],
    checks: [
      { label: "Checks Idempotency-Key in Redis before charging", pattern: "Idempotency" },
      { label: "Models success and decline paths with alt / else / end", pattern: "\\balt\\b[\\s\\S]*\\belse\\b[\\s\\S]*\\bend\\b" },
      { label: "Emits async event to Kafka/Queue off critical path", pattern: "Kafka|Queue" },
    ],
    solutionCode: `sequenceDiagram
  actor Client
  participant API
  participant Redis
  participant OrderDB
  participant Payment
  participant Kafka

  Client->>API: POST /checkout (Idempotency-Key: k1)
  API->>Redis: SET idem:k1 IN_PROGRESS NX EX 300
  alt Duplicate Key Exists
    Redis-->>API: cached_response
    API-->>Client: 200 OK (replay, no double charge)
  else Fresh Request
    API->>OrderDB: INSERT order (PENDING)
    API->>Payment: charge(amount, key=k1)
    alt Payment Approved
      Payment-->>API: 200 Approved (tx_id)
      API->>OrderDB: UPDATE order SET status=PAID
      API-)Kafka: publish OrderPaidEvent (async)
      API->>Redis: SET idem:k1 200_PAID EX 86400
      API-->>Client: 200 OK (order_id, tx_id)
    else Payment Declined
      Payment-->>API: 402 Declined
      API->>OrderDB: UPDATE order SET status=FAILED
      API-->>Client: 402 Payment Required
    end
  end`,
    solutionExplanation:
      "Interview-grade sequence diagrams expose failure semantics, concurrency guards (`Idempotency-Key` `SET NX`), and sync vs async boundaries (`-)` Kafka event). Reviewers instantly spot whether you thought about double-charging retries.",
    expectedOutput:
      "Complete Mermaid sequenceDiagram covering replay, approved+async Kafka, and declined rollback paths",
  },

  "uml-activity-diagram": {
    title: "Add Parallel Fork/Join & Exception Guard to an Order Activity Diagram",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Your fulfillment workflow runs inventory check, fraud check, and tax calculation *sequentially* (adding 3× latency!) and has no decision node for insufficient stock or out-of-fraud rejection. Refactor it into a parallel fork/join Mermaid flowchart/activity spec.",
    language: "text",
    starterCode: `flowchart TD
  Start([Order Placed]) --> Inv[Reserve Stock]
  Inv --> Fraud[Check Fraud]
  Fraud --> Tax[Calculate Tax]
  Tax --> Ship[Create Shipment]`,
    tasks: [
      "Introduce a parallel `fork` node fanning out to `Reserve Stock`, `Fraud Check`, and `Tax Calc`, converging at a `join` barrier.",
      "Add decision diamonds `{All Checks Passed?}` routing failures to a compensating `Cancel & Release Stock` branch.",
      "Mark explicit terminal states (`Order Shipped` vs `Order Cancelled`).",
    ],
    hints: [
      "In Mermaid flowcharts, use `fork[[Fork]]` / `join[[Join]]` and `{Condition?}` decision nodes with `-->|Yes|` and `-->|No|` edge labels.",
      "Compensating actions (releasing reserved stock when fraud fails!) show strong distributed systems thinking.",
    ],
    checks: [
      { label: "Models parallel fork and join concurrency barrier", pattern: "fork[\\s\\S]*join" },
      { label: "Includes decision diamond checking pass/fail", pattern: "\\{[^}]+\\?\\}" },
      { label: "Compensates / releases reserved stock on failure branch", pattern: "(release|cancel|compensat)" },
    ],
    solutionCode: `flowchart TD
  Start([Order Placed]) --> Fork[[Fork: Parallel Validation]]
  Fork --> Inv[Reserve Inventory]
  Fork --> Fraud[Score Fraud Risk]
  Fork --> Tax[Calculate Tax]
  Inv --> Join[[Join: Await All]]
  Fraud --> Join
  Tax --> Join
  Join --> Check{All Checks Passed?}
  Check -->|Yes| Pay[Capture Payment]
  Pay --> Ship[Create Shipment]
  Ship --> Done([Order Shipped])
  Check -->|No| Compensate[Release Reserved Stock & Alert]
  Compensate --> Fail([Order Cancelled])`,
    solutionExplanation:
      "Activity diagrams capture *workflow parallelism and compensation*. Forking independent I/O checks cuts total latency from `t1 + t2 + t3` to `max(t1, t2, t3)`, while explicit compensating steps prevent leaked stock when fraud rejects an order.",
    expectedOutput:
      "Parallel Fork/Join activity flow with {All Checks Passed?} diamond and stock-release compensation",
  },

  "uml-state-diagram": {
    title: "Prevent Illegal State Jumps in an Order Lifecycle State Diagram",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "A support tool let an operator transition a `DELIVERED` order straight back to `PENDING`, triggering a duplicate shipment and refund! Draw a valid Mermaid `stateDiagram-v2` enforcing legal transitions, guards, and terminal states.",
    language: "text",
    starterCode: `stateDiagram-v2
  [*] --> PENDING
  PENDING --> DELIVERED
  DELIVERED --> PENDING
  %% BUG: Allows skipping PAID/SHIPPED and resurrecting DELIVERED orders!`,
    tasks: [
      "Model the full legal lifecycle: `[*] -> PENDING -> PAID -> PACKED -> SHIPPED -> DELIVERED`.",
      "Add guard conditions (e.g., `[paymentAuthorized]`, `[within30Days]`) and side-effect states (`CANCELLED`, `REFUNDED`).",
      "Terminate `CANCELLED` and `REFUNDED` cleanly at `[*]` with NO outgoing edge back to `PENDING`.",
    ],
    hints: [
      "In Mermaid `stateDiagram-v2`, label transitions as `A --> B : event [guard]`.",
      "Every state should answer: 'Which exact events can leave this state, and which transitions are forbidden?'",
    ],
    checks: [
      { label: "Uses stateDiagram-v2 covering PENDING -> PAID -> SHIPPED -> DELIVERED", pattern: "PENDING[\\s\\S]*PAID[\\s\\S]*SHIPPED[\\s\\S]*DELIVERED" },
      { label: "Includes guard conditions on transitions", pattern: "\\[.+\\]" },
      { label: "Removes illegal DELIVERED -> PENDING regression", forbidPattern: "DELIVERED\\s*-->\\s*PENDING" },
    ],
    solutionCode: `stateDiagram-v2
  [*] --> PENDING
  PENDING --> PAID : charge [paymentAuthorized]
  PENDING --> CANCELLED : cancel [timeoutOrUserRequest]
  PAID --> SHIPPED : dispatch [stockPacked]
  PAID --> REFUNDED : refund [beforeDispatch]
  SHIPPED --> DELIVERED : confirmDelivery [carrierPod]
  DELIVERED --> RETURN_REQUESTED : requestReturn [within30Days]
  RETURN_REQUESTED --> REFUNDED : approveReturn [itemInspected]
  DELIVERED --> [*] : closeWindow [after30Days]
  CANCELLED --> [*]
  REFUNDED --> [*]`,
    solutionExplanation:
      "A crisp state diagram translates 1-to-1 into an `OrderState` enum transition table or the GoF State pattern. Explicitly disallowing `DELIVERED -> PENDING` eliminates zombie re-shipments and double refunds.",
    expectedOutput:
      "Monotonic order state machine with [guards], CANCELLED/REFUNDED terminals, zero illegal reverse jumps",
  },

  // ── 112–132: GoF & Concurrency Design Patterns (Java) ──

  "pattern-singleton": {
    title: "Fix Race Condition & Reflection Leaks in a Config Singleton",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Under startup traffic, your lazy `ConfigRegistry.getInstance()` created 2 separate instances (missing `volatile` double-checked locking!), causing two different DB pool configs in memory. Make it 100% thread-safe and immune to reordering, reflection, and deserialization.",
    language: "java",
    starterCode: `class ConfigRegistry {
    private static ConfigRegistry instance; // BUG: non-volatile, unsynchronized!
    private ConfigRegistry() {}

    public static ConfigRegistry getInstance() {
        if (instance == null) {
            instance = new ConfigRegistry();
        }
        return instance;
    }
}`,
    tasks: [
      "Implement lazy thread-safe Singleton using either **Bill Pugh static holder** OR **`volatile` double-checked locking** (or `enum` Singleton).",
      "Keep the constructor `private` (and guard against reflection if class-based).",
      "Ensure only one instance is ever created under 100 concurrent caller threads.",
    ],
    hints: [
      "Without `volatile`, JVM instruction reordering lets Thread B observe a non-null *half-constructed* object reference.",
      "The Bill Pugh `private static class Holder { static final ConfigRegistry INSTANCE = new ConfigRegistry(); }` idiom is lock-free and guaranteed lazy by the JLS.",
    ],
    checks: [
      { label: "Uses thread-safe holder class, enum, or volatile DCL", pattern: "(static\\s+class\\s+Holder|volatile\\s+ConfigRegistry|enum\\s+ConfigRegistry)" },
      { label: "Prevents external construction via private constructor", pattern: "private\\s+ConfigRegistry\\s*\\(" },
      { label: "Guards against reflection instantiation or uses enum", pattern: "(throw\\s+new\\s+IllegalStateException|enum\\s+ConfigRegistry)" },
    ],
    solutionCode: `final class ConfigRegistry {
    private final String env;

    private ConfigRegistry() {
        if (Holder.INITIALIZED) {
            throw new IllegalStateException("Singleton already initialized");
        }
        this.env = System.getProperty("app.env", "prod");
    }

    private static class Holder {
        private static final ConfigRegistry INSTANCE = new ConfigRegistry();
        private static final boolean INITIALIZED = true;
    }

    public static ConfigRegistry getInstance() {
        return Holder.INSTANCE; // JVM class-init lock guarantees lazy thread-safety
    }

    public String env() { return env; }
}
// Even simpler & reflection/serialization-proof by JVM spec:
// enum ConfigRegistryEnum { INSTANCE; final String env = "prod"; }`,
    solutionExplanation:
      "The static holder idiom defers allocation until `getInstance()` is first called and relies on the JVM's class-initialization lock—zero synchronization overhead on reads. When serialization/reflection safety matters most, prefer a single-element `enum` (or DI-managed singleton bean in Spring).",
    expectedOutput:
      "100 parallel calls to ConfigRegistry.getInstance() -> identical System.identityHashCode()",
  },

  "pattern-factory-method": {
    title: "Decouple Notification Creation with Factory Method",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Your `AlertDispatcher` scatters `new EmailSender()`, `new SmsSender()`, and `new PushSender()` inside a giant `if-else` chain across 4 services. Refactor using the **Factory Method** pattern so adding `SlackSender` isolates instantiation in one subclass/creator.",
    language: "java",
    starterCode: `class AlertDispatcher {
    void dispatch(String channel, String msg) {
        if ("EMAIL".equals(channel)) new EmailSender().send(msg);
        else if ("SMS".equals(channel)) new SmsSender().send(msg);
        // BUG: Closed to extension; every new channel modifies AlertDispatcher!
    }
}`,
    tasks: [
      "Declare a `NotificationSender` product interface with `send(String msg)`.",
      "Create an `abstract class NotificationCreator` with an abstract factory method `createSender()` and reusable `notifyUser(String msg)` flow.",
      "Implement concrete creators (`EmailCreator`, `SmsCreator`) returning the matching sender.",
    ],
    hints: [
      "The creator base class contains the shared workflow (`validate -> createSender() -> send()`), deferring concrete `new` to subclasses.",
      "Subclasses decide *which* concrete product to instantiate without changing `notifyUser()`.",
    ],
    checks: [
      { label: "Defines NotificationSender product interface", pattern: "interface\\s+NotificationSender" },
      { label: "Declares abstract factory method createSender()", pattern: "abstract\\s+NotificationSender\\s+createSender" },
      { label: "Implements concrete creator subclasses overriding createSender()", pattern: "extends\\s+NotificationCreator[\\s\\S]*createSender" },
    ],
    solutionCode: `interface NotificationSender {
    void send(String message);
}

class EmailSender implements NotificationSender {
    @Override public void send(String message) { /* SMTP */ }
}

class SmsSender implements NotificationSender {
    @Override public void send(String message) { /* Twilio */ }
}

abstract class NotificationCreator {
    // Factory Method deferred to subclasses
    protected abstract NotificationSender createSender();

    public void notifyUser(String message) {
        NotificationSender sender = createSender();
        sender.send("[Alert] " + message);
    }
}

class EmailCreator extends NotificationCreator {
    @Override protected NotificationSender createSender() { return new EmailSender(); }
}

class SmsCreator extends NotificationCreator {
    @Override protected NotificationSender createSender() { return new SmsSender(); }
}`,
    solutionExplanation:
      "Factory Method pushes object instantiation (`new`) behind an overridable method, keeping orchestration code (`notifyUser`) strictly coupled to the `NotificationSender` interface. Ideal when a base workflow operates on a product whose exact type varies by subclass.",
    expectedOutput:
      "NotificationCreator c = new SmsCreator(); c.notifyUser('OTP 4412');",
  },

  "pattern-abstract-factory": {
    title: "Enforce Matching Cloud Provider Families with Abstract Factory",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A misconfiguration mixed `AwsS3Storage` with `GcpPubSubQueue` inside the same regional deployment, causing cross-cloud egress bills and IAM auth failures! Use **Abstract Factory** to guarantee matching families of cloud resources.",
    language: "java",
    starterCode: `class CloudDeployer {
    // BUG: Caller constructs storage and queue separately -> mismatched AWS/GCP pairs!
    void deploy(String cloud) {
        Object storage = cloud.equals("AWS") ? new AwsS3Storage() : new GcpGcsStorage();
        Object queue = new GcpPubSubQueue(); // accidental mismatch!
    }
}`,
    tasks: [
      "Define product interfaces (`BlobStorage`, `EventQueue`) and an `interface CloudFactory` creating both.",
      "Implement cohesive concrete families: `AwsCloudFactory` (S3 + SQS) and `GcpCloudFactory` (GCS + Pub/Sub).",
      "Inject `CloudFactory` into `CloudDeployer` so mismatched provider objects become impossible.",
    ],
    hints: [
      "Factory Method creates *one* product via inheritance; Abstract Factory creates a *coordinated family* of products via composition.",
      "Inside `CloudDeployer`, call `factory.createStorage()` and `factory.createQueue()` from the same factory instance.",
    ],
    checks: [
      { label: "Defines CloudFactory interface producing storage and queue", pattern: "interface\\s+CloudFactory[\\s\\S]*createStorage[\\s\\S]*createQueue" },
      { label: "Implements AwsCloudFactory and GcpCloudFactory families", pattern: "class\\s+AwsCloudFactory\\s+implements\\s+CloudFactory[\\s\\S]*class\\s+GcpCloudFactory\\s+implements\\s+CloudFactory" },
      { label: "CloudDeployer consumes only CloudFactory abstraction", pattern: "CloudDeployer\\s*\\(\\s*CloudFactory" },
    ],
    solutionCode: `interface BlobStorage { void put(String key, byte[] bytes); }
interface EventQueue { void publish(String topic, String payload); }

interface CloudFactory {
    BlobStorage createStorage();
    EventQueue createQueue();
}

class AwsCloudFactory implements CloudFactory {
    @Override public BlobStorage createStorage() { return (k, b) -> { /* S3 */ }; }
    @Override public EventQueue createQueue() { return (t, p) -> { /* SQS */ }; }
}

class GcpCloudFactory implements CloudFactory {
    @Override public BlobStorage createStorage() { return (k, b) -> { /* GCS */ }; }
    @Override public EventQueue createQueue() { return (t, p) -> { /* Pub/Sub */ }; }
}

class CloudDeployer {
    private final BlobStorage storage;
    private final EventQueue queue;

    CloudDeployer(CloudFactory factory) {
        this.storage = factory.createStorage();
        this.queue = factory.createQueue();
    }

    void saveAndNotify(String key, byte[] data) {
        storage.put(key, data);
        queue.publish("uploads", key);
    }
}`,
    solutionExplanation:
      "Abstract Factory locks compatible product families together at the seam: once `AwsCloudFactory` is injected, every storage and queue instance guaranteed belongs to AWS (S3 + SQS), preventing subtle cross-vendor bugs.",
    expectedOutput:
      "new CloudDeployer(new AwsCloudFactory()) -> S3 + SQS guaranteed consistent pair",
  },

  "pattern-builder": {
    title: "Replace Telescoping Constructors with an Immutable Fluent Builder",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Callers construct `new HttpRequest(\"POST\", url, null, null, 3000, 5000, true, false, 3)`—swapping two adjacent `int` or `boolean` arguments silently disables TLS! Refactor using the **Builder** pattern with validation in `build()`.",
    language: "java",
    starterCode: `class HttpRequest {
    // BUG: Telescoping constructor with confusing positional ints/booleans!
    HttpRequest(String method, String url, String body, Map<String, String> headers,
                int connectMs, int readMs, boolean verifyTls, boolean followRedirects, int retries) {}
}`,
    tasks: [
      "Keep all `HttpRequest` fields `private final` with a `private` constructor accepting the `Builder`.",
      "Require mandatory fields (`method`, `url`) in `Builder`'s constructor; offer fluent optional setters with safe defaults (`verifyTls = true`, `connectMs = 2000`).",
      "Validate invariants inside `build()` (e.g., `retries >= 0`, `url` starts with `https://` when `verifyTls` is true) and defensively copy `headers`.",
    ],
    hints: [
      "Every fluent setter on `Builder` returns `this` so calls chain cleanly.",
      "Return `Map.copyOf(headers)` in `HttpRequest` so mutating the builder afterward cannot mutate built requests.",
    ],
    checks: [
      { label: "Declares static nested Builder with fluent setters returning Builder", pattern: "static\\s+(final\\s+)?class\\s+Builder" },
      { label: "Enforces mandatory fields and validates invariants in build()", pattern: "HttpRequest\\s+build\\s*\\(" },
      { label: "Makes target HttpRequest fields private final and copies headers", pattern: "Map\\.copyOf" },
    ],
    solutionCode: `import java.util.*;

final class HttpRequest {
    private final String method;
    private final String url;
    private final String body;
    private final Map<String, String> headers;
    private final int connectMs;
    private final int readMs;
    private final boolean verifyTls;
    private final int retries;

    private HttpRequest(Builder b) {
        this.method = b.method;
        this.url = b.url;
        this.body = b.body;
        this.headers = Map.copyOf(b.headers);
        this.connectMs = b.connectMs;
        this.readMs = b.readMs;
        this.verifyTls = b.verifyTls;
        this.retries = b.retries;
    }

    static final class Builder {
        private final String method;
        private final String url;
        private String body = "";
        private final Map<String, String> headers = new HashMap<>();
        private int connectMs = 2_000;
        private int readMs = 5_000;
        private boolean verifyTls = true;
        private int retries = 2;

        Builder(String method, String url) {
            this.method = Objects.requireNonNull(method, "method required");
            this.url = Objects.requireNonNull(url, "url required");
        }

        Builder body(String body) { this.body = body; return this; }
        Builder header(String k, String v) { this.headers.put(k, v); return this; }
        Builder timeouts(int connectMs, int readMs) { this.connectMs = connectMs; this.readMs = readMs; return this; }
        Builder verifyTls(boolean verify) { this.verifyTls = verify; return this; }
        Builder retries(int retries) { this.retries = retries; return this; }

        HttpRequest build() {
            if (connectMs <= 0 || readMs <= 0) throw new IllegalStateException("Timeouts must be > 0");
            if (retries < 0) throw new IllegalStateException("Retries cannot be negative");
            return new HttpRequest(this);
        }
    }
}`,
    solutionExplanation:
      "Builder eliminates unreadable positional constructors and keeps the resulting object strictly immutable—validated once atomically inside `build()`. Safe defaults (`verifyTls = true`) prevent accidental security regressions.",
    expectedOutput:
      "new HttpRequest.Builder('POST', 'https://api.acme.io/orders').header('Idempotency-Key','k1').retries(3).build()",
  },

  "pattern-prototype": {
    title: "Fix Shallow-Copy Corruption with Deep Prototype Cloning",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 9,
    scenario:
      "Cloning a base `ReportTemplate` via default `super.clone()` shares the inner mutable `List<String> sections` and `Map<String, String> styles`! Editing the cloned Q4 report accidentally mutates the global template for every user. Implement a safe deep copy constructor / `copy()`.",
    language: "java",
    starterCode: `class ReportTemplate implements Cloneable {
    String title;
    List<String> sections = new ArrayList<>();
    Map<String, String> styles = new HashMap<>();

    // BUG: super.clone() copies references only (shallow copy)!
    public ReportTemplate clone() throws CloneNotSupportedException {
        return (ReportTemplate) super.clone();
    }
}`,
    tasks: [
      "Replace fragile `Cloneable`/`super.clone()` with an explicit copy constructor `ReportTemplate(ReportTemplate source)` and `copy()` method.",
      "Deep-copy mutable collections (`new ArrayList<>(source.sections)` and `new HashMap<>(source.styles)`).",
      "Verify mutating `cloned.sections` leaves `template.sections` completely unchanged.",
    ],
    hints: [
      "Joshua Bloch (*Effective Java* Item 13) recommends copy constructors over Java's broken `Cloneable` interface.",
      "Deep copy every mutable nested object/collection, not just the top-level fields.",
    ],
    checks: [
      { label: "Implements copy constructor / explicit copy() prototype method", pattern: "ReportTemplate\\s*\\(\\s*ReportTemplate" },
      { label: "Deep-copies mutable List and Map collections", pattern: "new\\s+ArrayList<>\\s*\\([^)]*sections\\)[\\s\\S]*new\\s+HashMap<>\\s*\\([^)]*styles\\)" },
      { label: "Removes fragile super.clone() shallow copy", forbidPattern: "super\\.clone\\(\\)" },
    ],
    solutionCode: `import java.util.*;

class ReportTemplate {
    private String title;
    private final List<String> sections;
    private final Map<String, String> styles;

    ReportTemplate(String title, List<String> sections, Map<String, String> styles) {
        this.title = title;
        this.sections = new ArrayList<>(sections);
        this.styles = new HashMap<>(styles);
    }

    // Deep copy constructor (safer than Java Cloneable)
    ReportTemplate(ReportTemplate source) {
        this.title = source.title;
        this.sections = new ArrayList<>(source.sections);
        this.styles = new HashMap<>(source.styles);
    }

    public ReportTemplate copy() {
        return new ReportTemplate(this);
    }

    public void addSection(String section) { sections.add(section); }
    public List<String> sections() { return List.copyOf(sections); }
}`,
    solutionExplanation:
      "Prototype shines when constructing an object from scratch is expensive (loading parsed templates, game NPC configs, ML feature schemas). Deep-copying via a copy constructor guarantees total state isolation while avoiding `Cloneable`'s checked exceptions and shallow-reference traps.",
    expectedOutput:
      "q4 = base.copy(); q4.addSection('Forecast') -> base.sections unchanged, q4 has 'Forecast'",
  },

  "pattern-object-pool": {
    title: "Build a Bounded, Thread-Safe Connection Object Pool",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Creating a fresh TCP/TLS connection per request adds 45ms handshake latency and blows past DB connection limits. Implement a minimal bounded `ConnectionPool` using `BlockingQueue` with timed `borrow()` and safe `release()`.",
    language: "java",
    starterCode: `class ConnectionPool {
    // BUG: Opens unlimited new connections and never reuses or times out!
    DbConn borrow() { return new DbConn(); }
    void release(DbConn conn) { conn.close(); }
    static class DbConn { void reset() {} void close() {} boolean isHealthy() { return true; } }
}`,
    tasks: [
      "Pre-allocate/bound `maxSize` slots using an `ArrayBlockingQueue<DbConn>`.",
      "Use timed `pool.poll(timeoutMs, TimeUnit.MILLISECONDS)` in `borrow()` so callers fail fast under exhaustion instead of hanging forever.",
      "Reset session state and check `isHealthy()` in `release(DbConn)` (replacing dead connections instead of poisoning the pool).",
    ],
    hints: [
      "Always sanitize/reset connection state (rollback open tx, clear temp vars) before returning a resource to the pool!",
      "Track or recreate dead connections when `!conn.isHealthy()` so pool capacity doesn't shrink permanently.",
    ],
    checks: [
      { label: "Bounds capacity with BlockingQueue (e.g. ArrayBlockingQueue)", pattern: "(ArrayBlockingQueue|LinkedBlockingQueue\\s*\\(\\s*maxSize)" },
      { label: "Uses timed poll() to avoid infinite blocking", pattern: "\\.poll\\s*\\(" },
      { label: "Validates health and resets connection state on release", pattern: "isHealthy[\\s\\S]*reset|reset[\\s\\S]*isHealthy" },
    ],
    solutionCode: `import java.util.concurrent.*;

class ConnectionPool {
    static class DbConn {
        void reset() { /* rollback stray tx, clear session state */ }
        boolean isHealthy() { return true; }
        void close() {}
    }

    private final BlockingQueue<DbConn> idle;

    ConnectionPool(int maxSize) {
        this.idle = new ArrayBlockingQueue<>(maxSize);
        for (int i = 0; i < maxSize; i++) {
            idle.offer(new DbConn());
        }
    }

    DbConn borrow(long timeoutMs) throws InterruptedException {
        DbConn conn = idle.poll(timeoutMs, TimeUnit.MILLISECONDS);
        if (conn == null) {
            throw new IllegalStateException("Connection pool exhausted after " + timeoutMs + "ms");
        }
        return conn;
    }

    void release(DbConn conn) {
        if (conn == null) return;
        if (conn.isHealthy()) {
            conn.reset();
            idle.offer(conn);
        } else {
            conn.close();
            idle.offer(new DbConn()); // keep pool size constant
        }
    }
}`,
    solutionExplanation:
      "Object Pooling amortizes expensive setup (JDBC sockets, HTTP/2 channels, off-heap byte buffers) and caps downstream load naturally. Always pair timed `borrow()` with `try/finally release()`, state reset, and health replacement so poisoned connections never leak back.",
    expectedOutput:
      "Pool(maxSize=2): 3rd concurrent borrow times out cleanly after 200ms; dead conn replaced on release",
  },

  "pattern-adapter": {
    title: "Wrap a Legacy XML Payment SDK Behind a Modern JSON Interface (Adapter)",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Your checkout expects `PaymentProcessor.charge(orderId, cents)`, but a newly acquired bank only ships `LegacySoapClient.submitXmlPayment(String xml)` expecting dollar strings! Write an **Object Adapter** bridging the two without modifying either side.",
    language: "java",
    starterCode: `interface PaymentProcessor {
    boolean charge(String orderId, long amountCents);
}

class LegacySoapClient {
    String submitXmlPayment(String xmlPayload) { return "<status>OK</status>"; }
}

// TODO: Implement LegacySoapAdapter implementing PaymentProcessor`,
    tasks: [
      "Create `LegacySoapAdapter implements PaymentProcessor` wrapping `LegacySoapClient` via composition (Object Adapter).",
      "Translate `orderId` and `amountCents` into the legacy XML dollar format (avoid floating-point rounding drift using `BigDecimal` or integer division).",
      "Translate `<status>OK</status>` response back into a boolean return value.",
    ],
    hints: [
      "Prefer Object Adapter (holding a reference to `LegacySoapClient`) over Class Adapter (extending it)—works even when the legacy class is `final`.",
      "Use `BigDecimal.valueOf(amountCents, 2)` for exact cent-to-dollar formatting.",
    ],
    checks: [
      { label: "Adapter implements target PaymentProcessor interface", pattern: "class\\s+\\w+Adapter\\s+implements\\s+PaymentProcessor" },
      { label: "Composes LegacySoapClient via constructor injection", pattern: "private\\s+final\\s+LegacySoapClient" },
      { label: "Translates cents safely to XML and parses status response", pattern: "submitXmlPayment" },
    ],
    solutionCode: `import java.math.BigDecimal;

interface PaymentProcessor {
    boolean charge(String orderId, long amountCents);
}

class LegacySoapClient {
    String submitXmlPayment(String xmlPayload) { return "<status>OK</status>"; }
}

class LegacySoapAdapter implements PaymentProcessor {
    private final LegacySoapClient adaptee;

    LegacySoapAdapter(LegacySoapClient adaptee) {
        this.adaptee = adaptee;
    }

    @Override
    public boolean charge(String orderId, long amountCents) {
        String dollars = BigDecimal.valueOf(amountCents, 2).toPlainString();
        String xml = "<payment><order>" + orderId + "</order><amount>" + dollars + "</amount></payment>";
        String response = adaptee.submitXmlPayment(xml);
        return response != null && response.contains("<status>OK</status>");
    }
}`,
    solutionExplanation:
      "Adapter converts an incompatible legacy/vendor API into the interface your domain already expects—keeping ugly XML formatting and status parsing contained in one single boundary class.",
    expectedOutput:
      "adapter.charge('ord-7', 1995) -> sends '<amount>19.95</amount>' -> returns true",
  },

  "pattern-decorator": {
    title: "Stack Logging, Retry & Compression Dynamically with Decorator",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Some clients need plain HTTP calls, others need retries + logging, and large uploads need retries + compression + logging. Use the **Decorator** pattern to stack behaviors transparently around a `MessageSender` interface without subclass explosion.",
    language: "java",
    starterCode: `interface MessageSender {
    void send(String payload);
}
class HttpSender implements MessageSender {
    public void send(String payload) { /* HTTP POST */ }
}
// TODO: Add RetrySenderDecorator and LoggingSenderDecorator implementing MessageSender`,
    tasks: [
      "Define an abstract `SenderDecorator implements MessageSender` holding `protected final MessageSender delegate`.",
      "Implement `LoggingSenderDecorator` (logs before/after) and `RetrySenderDecorator` (retries up to `maxAttempts` on runtime failure).",
      "Show stacking them transparently: `new LoggingSenderDecorator(new RetrySenderDecorator(new HttpSender(), 3))`.",
    ],
    hints: [
      "Decorator shares the *exact same interface* as the wrapped object, so callers never know how many layers are stacked.",
      "Distinguish Decorator (adds composable behavior) from Proxy (controls access/caching/lazy loading).",
    ],
    checks: [
      { label: "Wraps MessageSender inside abstract SenderDecorator", pattern: "class\\s+SenderDecorator\\s+implements\\s+MessageSender" },
      { label: "Implements RetrySenderDecorator with retry loop", pattern: "class\\s+RetrySenderDecorator" },
      { label: "Implements LoggingSenderDecorator delegating send()", pattern: "class\\s+LoggingSenderDecorator" },
    ],
    solutionCode: `interface MessageSender {
    void send(String payload);
}

class HttpSender implements MessageSender {
    @Override public void send(String payload) { /* HTTP POST */ }
}

abstract class SenderDecorator implements MessageSender {
    protected final MessageSender delegate;
    SenderDecorator(MessageSender delegate) { this.delegate = delegate; }
}

class LoggingSenderDecorator extends SenderDecorator {
    LoggingSenderDecorator(MessageSender delegate) { super(delegate); }

    @Override
    public void send(String payload) {
        long t0 = System.nanoTime();
        delegate.send(payload);
        long ms = (System.nanoTime() - t0) / 1_000_000;
        System.out.println("Sent " + payload.length() + " chars in " + ms + "ms");
    }
}

class RetrySenderDecorator extends SenderDecorator {
    private final int maxAttempts;

    RetrySenderDecorator(MessageSender delegate, int maxAttempts) {
        super(delegate);
        this.maxAttempts = maxAttempts;
    }

    @Override
    public void send(String payload) {
        RuntimeException last = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try { delegate.send(payload); return; }
            catch (RuntimeException ex) { last = ex; }
        }
        throw last;
    }
}`,
    solutionExplanation:
      "Decorator attaches responsibilities dynamically like Russian nesting dolls (classic example: Java `BufferedInputStream(GZIPInputStream(FileInputStream))`). Order matters: wrapping Logging *outside* Retry logs total latency once; wrapping *inside* logs every individual retry attempt.",
    expectedOutput:
      "new LoggingSenderDecorator(new RetrySenderDecorator(new HttpSender(), 3)).send(json)",
  },

  "pattern-proxy": {
    title: "Add Caching & Role-Based Protection Proxy for a Slow Report Service",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Every dashboard refresh hits a heavy 4-second DB query (`RealReportService`), and non-admin callers can read executive payroll reports! Wrap it with a **Proxy** enforcing RBAC access control and short-TTL result caching.",
    language: "java",
    starterCode: `interface ReportService {
    String getPayrollReport(String role, String quarter);
}
class RealReportService implements ReportService {
    public String getPayrollReport(String role, String quarter) {
        return "PAYROLL_DATA_" + quarter; // pretend 4-second DB aggregation
    }
}`,
    tasks: [
      "Implement `ReportServiceProxy implements ReportService` controlling access to `RealReportService`.",
      "Reject callers whose `role` is not `\"ADMIN\"` or `\"FINANCE\"` with `SecurityException` before touching the DB.",
      "Cache allowed responses by `quarter` so repeated reads avoid the 4-second real call.",
    ],
    hints: [
      "Unlike Decorator (caller chooses behaviors to stack), Proxy manages *access, lazy init, or caching* behind the exact same interface transparently.",
      "Use `ConcurrentHashMap` + `computeIfAbsent` for thread-safe caching.",
    ],
    checks: [
      { label: "Proxy implements ReportService and wraps RealReportService", pattern: "class\\s+ReportServiceProxy\\s+implements\\s+ReportService" },
      { label: "Enforces role-based authorization before delegating", pattern: "SecurityException" },
      { label: "Caches expensive report results by quarter", pattern: "ConcurrentHashMap|cache" },
    ],
    solutionCode: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

interface ReportService {
    String getPayrollReport(String role, String quarter);
}

class RealReportService implements ReportService {
    @Override
    public String getPayrollReport(String role, String quarter) {
        return "PAYROLL_DATA_" + quarter; // 4-second DB aggregation
    }
}

class ReportServiceProxy implements ReportService {
    private final RealReportService target;
    private final Map<String, String> cache = new ConcurrentHashMap<>();

    ReportServiceProxy(RealReportService target) {
        this.target = target;
    }

    @Override
    public String getPayrollReport(String role, String quarter) {
        if (!"ADMIN".equals(role) && !"FINANCE".equals(role)) {
            throw new SecurityException("Role " + role + " denied payroll report access");
        }
        return cache.computeIfAbsent(quarter, q -> target.getPayrollReport(role, q));
    }
}`,
    solutionExplanation:
      "Protection Proxy (`Spring @PreAuthorize` / `@Transactional` AOP proxies) and Caching Proxy (`@Cacheable`) sit transparently in front of the real subject to gate access, defer expensive initialization, or short-circuit duplicate work.",
    expectedOutput:
      "getPayrollReport('USER','Q4') -> SecurityException; 2nd FINANCE call hits cache in <1ms",
  },

  "pattern-facade": {
    title: "Simplify Multi-Service Video Upload Behind a Clean Facade",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "Every mobile endpoint manually orchestrates 5 subsystems in the exact right order (`VirusScanner`, `VideoTranscoder`, `S3Uploader`, `MetadataDb`, `FeedNotifier`), causing inconsistent partial states. Wrap the orchestration in a **Facade**.",
    language: "java",
    starterCode: `// Caller currently calls all 5 low-level subsystems directly:
// scanner.scan(file); transcoder.encode(file); s3.put(key, mp4); db.save(id); notifier.notify(id);
class VideoController {
    void upload(byte[] file) { /* messy 5-service choreography */ }
}`,
    tasks: [
      "Create `VideoPublishFacade` exposing one crisp method: `String publish(String userId, byte[] rawVideo)`.",
      "Orchestrate scan -> transcode -> upload -> persist -> notify inside `publish()`, aborting early if malware scan fails.",
      "Keep all underlying subsystem classes accessible for advanced callers (Facade simplifies, never locks them away).",
    ],
    hints: [
      "Facade provides a simple *front door* over a complex subsystem—unlike Adapter, it doesn't convert an incompatible interface.",
      "Verify `VideoController` depends only on `VideoPublishFacade`.",
    ],
    checks: [
      { label: "Defines VideoPublishFacade with single publish() entry point", pattern: "class\\s+VideoPublishFacade[\\s\\S]*publish\\s*\\(" },
      { label: "Guards workflow by running virus scan before upload", pattern: "scan" },
      { label: "Coordinates transcoder, storage, DB, and notifier behind facade", pattern: "transcode[\\s\\S]*upload|encode[\\s\\S]*put" },
    ],
    solutionCode: `interface VirusScanner { boolean isClean(byte[] raw); }
interface VideoTranscoder { byte[] encodeHls(byte[] raw); }
interface ObjectStore { String put(byte[] video); }
interface VideoRepo { String save(String userId, String storageUrl); }
interface FeedNotifier { void publishUploaded(String videoId); }

class VideoPublishFacade {
    private final VirusScanner scanner;
    private final VideoTranscoder transcoder;
    private final ObjectStore store;
    private final VideoRepo repo;
    private final FeedNotifier notifier;

    VideoPublishFacade(VirusScanner s, VideoTranscoder t, ObjectStore o, VideoRepo r, FeedNotifier n) {
        this.scanner = s; this.transcoder = t; this.store = o; this.repo = r; this.notifier = n;
    }

    public String publish(String userId, byte[] rawVideo) {
        if (!scanner.isClean(rawVideo)) {
            throw new SecurityException("Malicious file rejected");
        }
        byte[] hls = transcoder.encodeHls(rawVideo);
        String url = store.put(hls);
        String videoId = repo.save(userId, url);
        notifier.publishUploaded(videoId);
        return videoId;
    }
}`,
    solutionExplanation:
      "Facade cuts caller coupling from 5 subsystem dependencies down to 1 cohesive workflow method while enforcing invariants (virus scan always runs before storage upload!).",
    expectedOutput:
      "facade.publish('u-42', rawBytes) -> scans, transcodes HLS, uploads, saves row, notifies -> returns videoId",
  },

  "pattern-composite": {
    title: "Compute Nested File-System Sizes Uniformly with Composite",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 9,
    scenario:
      "Your disk-usage analyzer uses `if (node instanceof File) ... else if (node instanceof Folder) ...` recursively in 3 places. Refactor using the **Composite** pattern so callers treat leaf files and nested folders identically.",
    language: "java",
    starterCode: `class FileItem { long bytes; }
class Folder { List<Object> children = new ArrayList<>(); } // BUG: untyped Object + instanceof!`,
    tasks: [
      "Declare a common `FsNode` interface exposing `String name()` and `long sizeBytes()`.",
      "Implement `FileLeaf implements FsNode` and `Directory implements FsNode` containing `List<FsNode>` children.",
      "Compute `Directory.sizeBytes()` recursively with zero `instanceof` checks.",
    ],
    hints: [
      "In Java: `children.stream().mapToLong(FsNode::sizeBytes).sum()` works for arbitrary nesting depth.",
      "Composite models *part-whole trees* (DOM nodes, org charts, nested UI panels, nested folders).",
    ],
    checks: [
      { label: "Defines uniform FsNode component interface", pattern: "interface\\s+FsNode" },
      { label: "Implements leaf and composite Directory holding List<FsNode>", pattern: "List<FsNode>" },
      { label: "Sums child sizes recursively with zero instanceof checks", pattern: "mapToLong\\s*\\(\\s*FsNode::sizeBytes\\s*\\)", forbidPattern: "instanceof" },
    ],
    solutionCode: `import java.util.*;

interface FsNode {
    String name();
    long sizeBytes();
}

record FileLeaf(String name, long sizeBytes) implements FsNode {}

class Directory implements FsNode {
    private final String name;
    private final List<FsNode> children = new ArrayList<>();

    Directory(String name) { this.name = name; }
    void add(FsNode node) { children.add(Objects.requireNonNull(node)); }

    @Override public String name() { return name; }

    @Override
    public long sizeBytes() {
        return children.stream().mapToLong(FsNode::sizeBytes).sum();
    }
}`,
    solutionExplanation:
      "Composite flattens tree traversal into pure polymorphism: asking a single file or a 10-level directory tree for `sizeBytes()` uses the exact same contract, eliminating brittle type-checking loops.",
    expectedOutput:
      "root(/assets[2MB, 3MB], /index.html[50KB]).sizeBytes() -> 5,294,080 bytes",
  },

  "pattern-flyweight": {
    title: "Slash Map Pin Heap Usage 95% with Flyweight Sharing",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Rendering 1,000,000 delivery map pins exhausts 2.4 GB of JVM heap because every pin duplicates its heavy 2 KB icon sprite and color style! Extract shared **intrinsic** state into a cached **Flyweight** and keep unique coordinates **extrinsic**.",
    language: "java",
    starterCode: `class MapPin {
    // BUG: Duplicates identical 2KB icon bytes 1,000,000 times!
    final double lat, lon;
    final String type;
    final byte[] iconBytes = loadSprite(2048);
    MapPin(double lat, double lon, String type) { this.lat = lat; this.lon = lon; this.type = type; }
    static byte[] loadSprite(int n) { return new byte[n]; }
}`,
    tasks: [
      "Separate immutable **intrinsic** state (`PinStyle`: type + iconBytes) from unique **extrinsic** state (`lat`, `lon` per pin).",
      "Create a `PinStyleFactory` caching shared `PinStyle` instances in a `Map<String, PinStyle>` (`computeIfAbsent`).",
      "Store only a tiny reference to `PinStyle` inside each `MapPin`.",
    ],
    hints: [
      "Flyweight works only when intrinsic state is **strictly immutable**—never let one pin mutate a shared `PinStyle`!",
      "1M pins × 2 KB = 2 GB -> 5 shared styles × 2 KB = 10 KB!",
    ],
    checks: [
      { label: "Extracts immutable intrinsic PinStyle flyweight", pattern: "(record\\s+PinStyle|final\\s+class\\s+PinStyle)" },
      { label: "Caches shared flyweights via factory computeIfAbsent", pattern: "computeIfAbsent" },
      { label: "MapPin keeps coordinates extrinsic and references shared PinStyle", pattern: "private\\s+final\\s+PinStyle" },
    ],
    solutionCode: `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

final class PinStyle { // immutable intrinsic state shared across millions of pins
    private final String type;
    private final byte[] iconBytes;

    PinStyle(String type, byte[] iconBytes) {
        this.type = type;
        this.iconBytes = iconBytes.clone();
    }
    String type() { return type; }
    int iconSize() { return iconBytes.length; }
}

class PinStyleFactory {
    private final Map<String, PinStyle> cache = new ConcurrentHashMap<>();

    PinStyle get(String type) {
        return cache.computeIfAbsent(type, t -> new PinStyle(t, new byte[2048]));
    }
}

class MapPin {
    private final double lat, lon;   // extrinsic (unique per pin)
    private final PinStyle style;    // shared flyweight pointer

    MapPin(double lat, double lon, PinStyle style) {
        this.lat = lat; this.lon = lon; this.style = style;
    }
}`,
    solutionExplanation:
      "Flyweight cuts RAM dramatically when millions of objects share a small set of immutable properties (like Java `Integer.valueOf(-128..127)`, font glyphs, map sprites, or game trees). Extrinsic state stays lightweight on each instance or is passed at render time.",
    expectedOutput:
      "1,000,000 pins across 4 types -> 4 PinStyle objects cached (heap drops ~2.0 GB -> ~32 MB)",
  },

  "pattern-bridge": {
    title: "Decouple Notification Type × Delivery Channel via Bridge (Avoid M×N Classes)",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Combining 3 alert types (`Urgent`, `Digest`, `Marketing`) with 4 channels (`Email`, `Sms`, `Push`, `Slack`) spawned 12 subclasses (`UrgentSmsAlert`, `DigestSlackAlert`...). Separate the two orthogonal dimensions with the **Bridge** pattern (`M + N` classes!).",
    language: "java",
    starterCode: `// BUG: M * N subclass matrix!
class UrgentEmailAlert {}
class UrgentSmsAlert {}
class DigestEmailAlert {}
class DigestSmsAlert {}`,
    tasks: [
      "Extract the delivery-channel implementor hierarchy (`interface ChannelSender` with `EmailSender`, `SmsSender`).",
      "Create the abstraction hierarchy (`abstract class Alert` holding `protected final ChannelSender sender`).",
      "Implement `UrgentAlert` and `DigestAlert` extending `Alert`, delegating delivery across the bridge.",
    ],
    hints: [
      "Bridge composes *two independently varying hierarchies* (What you send vs How you send it) so adding `WhatsAppSender` adds **1** class instead of **M**.",
      "Compare Bridge (upfront architectural split of 2 hierarchies) vs Adapter (retrofitting an incompatible legacy class).",
    ],
    checks: [
      { label: "Defines independent ChannelSender implementor interface", pattern: "interface\\s+ChannelSender" },
      { label: "Abstract Alert bridges to ChannelSender via composition", pattern: "protected\\s+final\\s+ChannelSender" },
      { label: "Extends Alert with UrgentAlert / DigestAlert independently", pattern: "extends\\s+Alert" },
    ],
    solutionCode: `interface ChannelSender {
    void deliver(String formattedBody);
}

class EmailChannel implements ChannelSender {
    @Override public void deliver(String body) { /* SMTP */ }
}

class SmsChannel implements ChannelSender {
    @Override public void deliver(String body) { /* Twilio */ }
}

abstract class Alert {
    protected final ChannelSender sender; // the bridge!
    protected Alert(ChannelSender sender) { this.sender = sender; }
    abstract void send(String msg);
}

class UrgentAlert extends Alert {
    UrgentAlert(ChannelSender sender) { super(sender); }
    @Override void send(String msg) { sender.deliver("[URGENT] " + msg); }
}

class DigestAlert extends Alert {
    DigestAlert(ChannelSender sender) { super(sender); }
    @Override void send(String msg) { sender.deliver("[DAILY] " + msg); }
}`,
    solutionExplanation:
      "Bridge prevents Cartesian `M × N` class explosions by connecting two orthogonal hierarchies via composition. Adding a 5th channel or 4th alert urgency adds exactly **1** new class instead of multiplying the whole tree.",
    expectedOutput:
      "new UrgentAlert(new SmsChannel()).send('DB down') -> '[URGENT] DB down' (M+N = 5 classes, not 12)",
  },

  "pattern-strategy": {
    title: "Swap Ride-Surge & Surge-Free Pricing Algorithms at Runtime (Strategy)",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Your ride-hailing `FareCalculator` embeds peak-hour surge, airport flat-fee, and promo pricing inside tangled `if-else` branches. Extract interchangeable **Strategy** objects swappable at runtime.",
    language: "java",
    starterCode: `class FareCalculator {
    long compute(double km, String mode) {
        if ("SURGE".equals(mode)) return Math.round(km * 250 * 1.8);
        if ("AIRPORT".equals(mode)) return 3500;
        return Math.round(km * 250);
    }
}`,
    tasks: [
      "Declare `interface PricingStrategy { long calculate(double distanceKm); }`.",
      "Implement `StandardPricing`, `SurgePricing(multiplier)`, and `FlatAirportPricing(flatCents)`.",
      "Inject/swap `PricingStrategy` in `FareCalculator` with zero `if-else` mode switches.",
    ],
    hints: [
      "In modern Java, single-method Strategy interfaces are `@FunctionalInterface`, so tests can also pass lambdas.",
      "Strategy chooses *one interchangeable algorithm* at runtime (unlike State, where states automatically trigger transitions to each other).",
    ],
    checks: [
      { label: "Defines PricingStrategy interface", pattern: "interface\\s+PricingStrategy" },
      { label: "Implements concrete strategy classes", pattern: "implements\\s+PricingStrategy" },
      { label: "Delegates calculation without if-else mode switching", pattern: "strategy\\.calculate\\s*\\(", forbidPattern: "\"SURGE\"\\.equals" },
    ],
    solutionCode: `@FunctionalInterface
interface PricingStrategy {
    long calculate(double distanceKm);
}

class StandardPricing implements PricingStrategy {
    @Override public long calculate(double distanceKm) { return Math.round(distanceKm * 250); }
}

class SurgePricing implements PricingStrategy {
    private final double multiplier;
    SurgePricing(double multiplier) { this.multiplier = multiplier; }
    @Override public long calculate(double distanceKm) { return Math.round(distanceKm * 250 * multiplier); }
}

class FlatAirportPricing implements PricingStrategy {
    private final long flatCents;
    FlatAirportPricing(long flatCents) { this.flatCents = flatCents; }
    @Override public long calculate(double distanceKm) { return flatCents; }
}

class FareCalculator {
    private PricingStrategy strategy;
    FareCalculator(PricingStrategy strategy) { this.strategy = strategy; }
    void setStrategy(PricingStrategy strategy) { this.strategy = strategy; }
    long quote(double distanceKm) { return strategy.calculate(distanceKm); }
}`,
    solutionExplanation:
      "Strategy encapsulates varying algorithms behind one interface so pricing, route-matching, or parking-fee rules can be tested individually and swapped dynamically without modifying `FareCalculator`.",
    expectedOutput:
      "calc = new FareCalculator(new SurgePricing(1.8)); calc.quote(10) -> 4500 cents",
  },

  "pattern-observer": {
    title: "Decouple Live Match Scoreboard Subscribers with Thread-Safe Observer",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "When a cricket wicket falls, `MatchEngine` calls `webUi.refresh()`, `pushSvc.send()`, and `fantasySvc.recalc()` directly—and iterating a plain `ArrayList` throws `ConcurrentModificationException` when subscribers unsubscribe mid-ball! Refactor to a thread-safe **Observer**.",
    language: "java",
    starterCode: `class MatchEngine {
    // BUG 1: Tightly coupled to concrete consumers
    // BUG 2: ArrayList throws ConcurrentModificationException under concurrent subscribe/unsubscribe!
    private final List<ScoreListener> listeners = new ArrayList<>();
    void onBall(String event) {
        for (ScoreListener l : listeners) l.onUpdate(event);
    }
    interface ScoreListener { void onUpdate(String event); }
}`,
    tasks: [
      "Replace `ArrayList` with `CopyOnWriteArrayList` so iterating listeners while another thread registers/unregisters is safe.",
      "Add `subscribe(ScoreListener)` and `unsubscribe(ScoreListener)` methods.",
      "Isolate per-listener exceptions inside `onBall()` so one broken consumer never blocks remaining observers.",
    ],
    hints: [
      "`CopyOnWriteArrayList` shines for read-heavy, write-rare pub/sub listener registries.",
      "Wrap `l.onUpdate(event)` in a `try { ... } catch (RuntimeException ex)` so a failing fantasy-league webhook can't stall the scoreboard.",
    ],
    checks: [
      { label: "Uses thread-safe CopyOnWriteArrayList for listeners", pattern: "CopyOnWriteArrayList" },
      { label: "Provides subscribe and unsubscribe lifecycle methods", pattern: "subscribe\\s*\\([\\s\\S]*unsubscribe\\s*\\(" },
      { label: "Isolates failing observer exceptions during broadcast", pattern: "catch\\s*\\(" },
    ],
    solutionCode: `import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

interface ScoreListener {
    void onUpdate(String matchEvent);
}

class MatchEngine {
    private final List<ScoreListener> listeners = new CopyOnWriteArrayList<>();

    void subscribe(ScoreListener listener) { listeners.add(listener); }
    void unsubscribe(ScoreListener listener) { listeners.remove(listener); }

    void onBall(String matchEvent) {
        for (ScoreListener listener : listeners) {
            try {
                listener.onUpdate(matchEvent);
            } catch (RuntimeException ex) {
                // log & isolate faulty observer so healthy subscribers still receive updates
            }
        }
    }
}`,
    solutionExplanation:
      "Observer decouples event producers (`MatchEngine`) from any number of consumers (WebSocket fanout, push alerts, analytics). Using `CopyOnWriteArrayList` prevents `ConcurrentModificationException`, and isolating listener exceptions stops one buggy subscriber from blackholing everyone else.",
    expectedOutput:
      "WICKET! -> webUi updated, buggy observer logged, pushSvc still delivered cleanly",
  },

  "pattern-state": {
    title: "Replace Giant Vending Machine Switch with the State Pattern",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 11,
    scenario:
      "Your `VendingMachine` has nested `switch (state)` blocks in `insertCoin()`, `selectItem()`, and `dispense()`, already leaking a bug where inserting a coin during `DISPENSING` credits free snacks! Refactor to clean **State** objects.",
    language: "java",
    starterCode: `class VendingMachine {
    String state = "IDLE";
    void insertCoin(int cents) {
        if ("IDLE".equals(state)) { state = "HAS_MONEY"; }
        // BUG: Scattered conditionals across every action method!
    }
    void selectItem(String sku) {}
    void dispense() {}
}`,
    tasks: [
      "Define `interface MachineState` with `insertCoin`, `selectItem`, and `dispense` accepting `VendingMachine context`.",
      "Implement `IdleState`, `HasMoneyState`, and `DispensingState` encapsulating legal actions and calling `context.setState(...)`.",
      "Delegate all public methods on `VendingMachine` straight to `currentState` (zero `switch`/`if` state flags!).",
    ],
    hints: [
      "Each concrete state owns *only* the rules valid inside that exact state—illegal actions throw `IllegalStateException` immediately.",
      "Notice how adding a `MaintenanceState` touches zero lines inside `IdleState` or `HasMoneyState`.",
    ],
    checks: [
      { label: "Defines MachineState interface taking VendingMachine context", pattern: "interface\\s+MachineState" },
      { label: "Implements IdleState, HasMoneyState, and DispensingState", pattern: "class\\s+IdleState[\\s\\S]*class\\s+HasMoneyState[\\s\\S]*class\\s+DispensingState" },
      { label: "Delegates calls cleanly via currentState instead of string flags", pattern: "currentState\\.(insertCoin|selectItem|dispense)", forbidPattern: "\"IDLE\"\\.equals" },
    ],
    solutionCode: `interface MachineState {
    void insertCoin(VendingMachine ctx, int cents);
    void selectItem(VendingMachine ctx, String sku);
    void dispense(VendingMachine ctx);
}

class IdleState implements MachineState {
    @Override public void insertCoin(VendingMachine ctx, int cents) {
        ctx.addCredit(cents);
        ctx.setState(new HasMoneyState());
    }
    @Override public void selectItem(VendingMachine ctx, String sku) { throw new IllegalStateException("Insert coin first"); }
    @Override public void dispense(VendingMachine ctx) { throw new IllegalStateException("No selection"); }
}

class HasMoneyState implements MachineState {
    @Override public void insertCoin(VendingMachine ctx, int cents) { ctx.addCredit(cents); }
    @Override public void selectItem(VendingMachine ctx, String sku) { ctx.setState(new DispensingState()); }
    @Override public void dispense(VendingMachine ctx) { throw new IllegalStateException("Select item first"); }
}

class DispensingState implements MachineState {
    @Override public void insertCoin(VendingMachine ctx, int cents) { throw new IllegalStateException("Busy dispensing"); }
    @Override public void selectItem(VendingMachine ctx, String sku) { throw new IllegalStateException("Already dispensing"); }
    @Override public void dispense(VendingMachine ctx) {
        ctx.clearCredit();
        ctx.setState(new IdleState());
    }
}

class VendingMachine {
    private MachineState currentState = new IdleState();
    private int creditCents = 0;

    void setState(MachineState next) { this.currentState = next; }
    void addCredit(int cents) { this.creditCents += cents; }
    void clearCredit() { this.creditCents = 0; }

    public void insertCoin(int cents) { currentState.insertCoin(this, cents); }
    public void selectItem(String sku) { currentState.selectItem(this, sku); }
    public void dispense() { currentState.dispense(this); }
}`,
    solutionExplanation:
      "State eliminates duplicated `if (state == ...)` checks across methods by turning each lifecycle phase into an object owning its own transitions. Illegal events (inserting coin mid-dispense) become impossible to forget in one branch.",
    expectedOutput:
      "insertCoin(100) -> HAS_MONEY -> selectItem('A1') -> DISPENSING -> insertCoin throws -> dispense -> IDLE",
  },

  "pattern-command": {
    title: "Implement Undoable Document Edits with the Command Pattern",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your collaborative text editor mutates a `StringBuilder` directly with no way to undo, redo, or replay operations from a queue! Encapsulate mutations as **Command** objects tracked on an undo/redo stack.",
    language: "java",
    starterCode: `class TextEditor {
    private final StringBuilder doc = new StringBuilder();
    // BUG: Direct mutation loses history — cannot undo()!
    void append(String text) { doc.append(text); }
    String content() { return doc.toString(); }
}`,
    tasks: [
      "Declare `interface EditorCommand { void execute(); void undo(); }`.",
      "Implement `AppendCommand` remembering the appended length so `undo()` cleanly deletes exactly those characters.",
      "Track executed commands in a `Deque<EditorCommand> undoStack` inside `CommandInvoker` (clearing `redoStack` on fresh edits).",
    ],
    hints: [
      "Use `ArrayDeque` as a stack (`push`/`pop`), never legacy synchronized `java.util.Stack`.",
      "Save `int startIdx = doc.length()` right before appending so `undo()` can call `doc.delete(startIdx, startIdx + text.length())`.",
    ],
    checks: [
      { label: "Defines EditorCommand interface with execute() and undo()", pattern: "interface\\s+EditorCommand[\\s\\S]*execute\\s*\\([\\s\\S]*undo\\s*\\(" },
      { label: "Encapsulates reversible AppendCommand storing delta offset", pattern: "class\\s+AppendCommand\\s+implements\\s+EditorCommand" },
      { label: "Manages history with Deque undo/redo stacks", pattern: "Deque<EditorCommand>" },
    ],
    solutionCode: `import java.util.*;

interface EditorCommand {
    void execute();
    void undo();
}

class AppendCommand implements EditorCommand {
    private final StringBuilder doc;
    private final String text;
    private int startIdx;

    AppendCommand(StringBuilder doc, String text) {
        this.doc = doc;
        this.text = text;
    }

    @Override
    public void execute() {
        startIdx = doc.length();
        doc.append(text);
    }

    @Override
    public void undo() {
        doc.delete(startIdx, startIdx + text.length());
    }
}

class CommandInvoker {
    private final Deque<EditorCommand> undoStack = new ArrayDeque<>();
    private final Deque<EditorCommand> redoStack = new ArrayDeque<>();

    void run(EditorCommand cmd) {
        cmd.execute();
        undoStack.push(cmd);
        redoStack.clear();
    }

    void undo() {
        if (undoStack.isEmpty()) return;
        EditorCommand cmd = undoStack.pop();
        cmd.undo();
        redoStack.push(cmd);
    }
}`,
    solutionExplanation:
      "Turning actions into first-class objects unlocks undo/redo stacks, macro batching, audit logging, and queued retry execution (think job queues and database transaction logs).",
    expectedOutput:
      "run('Hello '), run('World') -> 'Hello World' | undo() -> 'Hello '",
  },

  "pattern-chain-of-responsibility": {
    title: "Build a Composable API Auth/RateLimit/Validation Middleware Chain",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Every REST controller duplicates auth token checking, rate-limit checking, and payload sanitization in copy-pasted nested `if` blocks. Build a **Chain of Responsibility** pipeline mirroring Servlet Filters / Netty `ChannelPipeline`.",
    language: "java",
    starterCode: `record Request(String token, boolean withinLimit, String body) {}
class Controller {
    String handle(Request req) {
        // BUG: Hardcoded monolithic pipeline impossible to reorder or reuse!
        if (req.token() == null) return "401";
        if (!req.withinLimit()) return "429";
        if (req.body().isBlank()) return "400";
        return "200 OK";
    }
}`,
    tasks: [
      "Create an abstract `RequestHandler` with `setNext(RequestHandler next)` and `protected String passNext(Request req)`.",
      "Implement `AuthHandler` (`401`), `RateLimitHandler` (`429`), and `ValidationHandler` (`400`) short-circuiting immediately on failure.",
      "Wire the chain cleanly (`auth.setNext(limit).setNext(validate)`) returning `\"200 OK\"` when the end is reached.",
    ],
    hints: [
      "Have `setNext(RequestHandler next)` return `next` so fluent chaining works: `auth.setNext(rateLimit).setNext(validator)`.",
      "In `passNext(req)`, return `next == null ? \"200 OK\" : next.handle(req)`.",
    ],
    checks: [
      { label: "Defines abstract RequestHandler with next link & setNext()", pattern: "setNext\\s*\\(\\s*RequestHandler" },
      { label: "Implements separate Auth, RateLimit, and Validation handlers", pattern: "class\\s+AuthHandler[\\s\\S]*class\\s+RateLimitHandler[\\s\\S]*class\\s+ValidationHandler" },
      { label: "Short-circuits 401/429/400 before forwarding down chain", pattern: "passNext|next\\.handle" },
    ],
    solutionCode: `record Request(String token, boolean withinLimit, String body) {}

abstract class RequestHandler {
    private RequestHandler next;

    public RequestHandler setNext(RequestHandler next) {
        this.next = next;
        return next; // allows fluent chaining
    }

    public abstract String handle(Request req);

    protected String passNext(Request req) {
        return next == null ? "200 OK" : next.handle(req);
    }
}

class AuthHandler extends RequestHandler {
    @Override public String handle(Request req) {
        return (req.token() == null || req.token().isBlank()) ? "401 Unauthorized" : passNext(req);
    }
}

class RateLimitHandler extends RequestHandler {
    @Override public String handle(Request req) {
        return !req.withinLimit() ? "429 Too Many Requests" : passNext(req);
    }
}

class ValidationHandler extends RequestHandler {
    @Override public String handle(Request req) {
        return (req.body() == null || req.body().isBlank()) ? "400 Bad Request" : passNext(req);
    }
}`,
    solutionExplanation:
      "Chain of Responsibility decouples request senders from the ordered sequence of guards/handlers. Just like Spring Security's `FilterChain` or Express middleware, teams can reorder, test, or insert a new `CsrfHandler` without touching existing handlers.",
    expectedOutput:
      "auth.setNext(rate).setNext(val): missing token -> 401; over limit -> 429; valid -> 200 OK",
  },

  "pattern-template-method": {
    title: "Lock Down an ETL Export Skeleton with Template Method",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 9,
    scenario:
      "Both `CsvExporter` and `JsonExporter` copy-paste identical header validation, metrics timing, and audit logging around different formatting steps—and someone forgot audit logging in `JsonExporter`! Enforce the invariant order with a `final` **Template Method**.",
    language: "java",
    starterCode: `class CsvExporter {
    void export(List<String> rows) {
        if (rows.isEmpty()) throw new IllegalArgumentException();
        // format CSV
        audit("CSV");
    }
    void audit(String t) {}
}
class JsonExporter {
    void export(List<String> rows) { /* BUG: Forgot empty check & audit logging! */ }
}`,
    tasks: [
      "Create `abstract class DataExporter` with a `public final void export(List<String> rows)` template method.",
      "Perform validation and audit logging in the base class while declaring `protected abstract String format(List<String> rows)` and `protected abstract String formatName()`.",
      "Implement `CsvExporter` and `JsonExporter` overriding only the format hooks.",
    ],
    hints: [
      "Marking `export()` **`final`** guarantees subclasses can customize *steps*, never skip validation or auditing!",
      "Hollywood Principle: 'Don't call us, we'll call you' — the base class orchestrates the subclass hooks.",
    ],
    checks: [
      { label: "Marks template method export() as final in abstract DataExporter", pattern: "final\\s+(String|void)\\s+export\\s*\\(" },
      { label: "Declares abstract format() hook for subclasses", pattern: "protected\\s+abstract\\s+String\\s+format\\s*\\(" },
      { label: "CsvExporter and JsonExporter extend DataExporter", pattern: "class\\s+CsvExporter\\s+extends\\s+DataExporter[\\s\\S]*class\\s+JsonExporter\\s+extends\\s+DataExporter" },
    ],
    solutionCode: `import java.util.List;

abstract class DataExporter {
    public final String export(List<String> rows) {
        if (rows == null || rows.isEmpty()) {
            throw new IllegalArgumentException("Rows cannot be empty");
        }
        String output = format(rows); // subclass hook
        audit(formatName(), rows.size());
        return output;
    }

    protected abstract String format(List<String> rows);
    protected abstract String formatName();
    private void audit(String type, int count) { /* immutable audit log */ }
}

class CsvExporter extends DataExporter {
    @Override protected String format(List<String> rows) { return String.join("\\n", rows); }
    @Override protected String formatName() { return "CSV"; }
}

class JsonExporter extends DataExporter {
    @Override protected String format(List<String> rows) { return "[" + String.join(",", rows) + "]"; }
    @Override protected String formatName() { return "JSON"; }
}`,
    solutionExplanation:
      "Template Method guarantees an invariant execution skeleton (`validate -> format -> audit`) via a `final` base method while letting subclasses customize isolated hooks. For runtime-swappable algorithms without inheritance, prefer Strategy.",
    expectedOutput:
      "new JsonExporter().export(List.of()) -> IllegalArgumentException (impossible to bypass validation or audit)",
  },

  "pattern-iterator": {
    title: "Stream Paginated API Records Lazily with a Custom Iterator",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Calling `loadAllUsers()` pulls 5,000,000 DB rows into an `ArrayList`, OOMing your worker! Hide cursor-based page fetching behind `Iterable<User>` / `Iterator<User>` so callers use a simple `for (User u : repo)` loop with O(pageSize) memory.",
    language: "java",
    starterCode: `class UserPager {
    // BUG: Loads EVERY page into memory before returning!
    List<String> loadAll() {
        List<String> all = new ArrayList<>();
        String cursor = null;
        do {
            Page p = fetchPage(cursor);
            all.addAll(p.items());
            cursor = p.nextCursor();
        } while (cursor != null);
        return all;
    }
    record Page(List<String> items, String nextCursor) {}
    Page fetchPage(String cursor) { return new Page(List.of(), null); }
}`,
    tasks: [
      "Implement `Iterable<String>` returning a lazy `Iterator<String>` holding only the current page buffer (`Deque` or index) and `nextCursor`.",
      "Fetch the next page inside `hasNext()` strictly when the current buffer is exhausted and `nextCursor != null`.",
      "Throw `NoSuchElementException` from `next()` if `!hasNext()` (strict Java `Iterator` contract!).",
    ],
    hints: [
      "Stop fetching on the first iteration when `cursor == null && started == true` so you don't loop forever!",
      "Call `if (!hasNext()) throw new NoSuchElementException();` at the top of `next()`.",
    ],
    checks: [
      { label: "Implements Iterable / Iterator for lazy cursor traversal", pattern: "implements\\s+Iterable<String>[\\s\\S]*Iterator<String>" },
      { label: "Fetches next page lazily inside hasNext() when buffer empties", pattern: "hasNext\\s*\\([\\s\\S]*fetchPage" },
      { label: "Throws NoSuchElementException when exhausted", pattern: "NoSuchElementException" },
    ],
    solutionCode: `import java.util.*;

class UserPager implements Iterable<String> {
    record Page(List<String> items, String nextCursor) {}

    Page fetchPage(String cursor) { return new Page(List.of(), null); }

    @Override
    public Iterator<String> iterator() {
        return new Iterator<>() {
            private final Deque<String> buffer = new ArrayDeque<>();
            private String nextCursor = null;
            private boolean started = false;

            @Override
            public boolean hasNext() {
                while (buffer.isEmpty() && (!started || nextCursor != null)) {
                    started = true;
                    Page page = fetchPage(nextCursor);
                    buffer.addAll(page.items());
                    nextCursor = page.nextCursor();
                }
                return !buffer.isEmpty();
            }

            @Override
            public String next() {
                if (!hasNext()) throw new NoSuchElementException();
                return buffer.removeFirst();
            }
        };
    }
}`,
    solutionExplanation:
      "Iterator hides cursor pagination mechanics behind Java's native enhanced-for loop. Memory stays bounded to a single page (`O(pageSize)`) even across billions of rows, and breaking early stops fetching remaining pages immediately.",
    expectedOutput:
      "for (String user : new UserPager()) { if (found) break; } -> fetches only page 1 (zero OOM)",
  },

  "pattern-producer-consumer": {
    title: "Build a Bounded Producer-Consumer Pipeline with Graceful Poison-Pill Shutdown",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Your log-shipper uses manual `synchronized` + `wait()` + `if (queue.isEmpty())` (classic spurious wakeup bug!) with an unbounded queue and hangs forever on SIGTERM. Refactor using `ArrayBlockingQueue` and a clean poison-pill shutdown.",
    language: "java",
    starterCode: `class LogPipeline {
    // BUG: Unbounded list, wrong if instead of while, lost notifications, no graceful drain!
    private final List<String> q = new LinkedList<>();
    synchronized void produce(String msg) { q.add(msg); notify(); }
    synchronized String consume() throws InterruptedException {
        if (q.isEmpty()) wait();
        return q.remove(0);
    }
}`,
    tasks: [
      "Replace manual `wait()/notify()` with a bounded `ArrayBlockingQueue<String>(capacity)` providing automatic backpressure via `put()` / `take()`.",
      "Define a sentinel `POISON_PILL` (or shutdown flag + drain) pushed once per consumer worker for clean termination.",
      "Restore the thread interrupt status (`Thread.currentThread().interrupt()`) when catching `InterruptedException`.",
    ],
    hints: [
      "`queue.put()` blocks producers cleanly when full (backpressure!); `queue.take()` blocks consumers when empty—zero hand-rolled `wait/notify` bugs.",
      "With `W` consumer threads, enqueue `W` poison pills so every worker exits cleanly after draining prior events.",
    ],
    checks: [
      { label: "Uses bounded BlockingQueue (ArrayBlockingQueue) for backpressure", pattern: "ArrayBlockingQueue" },
      { label: "Uses blocking put() and take() instead of raw wait/notify", pattern: "\\.put\\s*\\([\\s\\S]*\\.take\\s*\\(", forbidPattern: "\\bwait\\s*\\(\\s*\\)" },
      { label: "Supports poison-pill shutdown and restores interrupt flag", pattern: "POISON[\\s\\S]*interrupt\\s*\\(\\)" },
    ],
    solutionCode: `import java.util.concurrent.*;

class LogPipeline {
    private static final String POISON_PILL = "__SHUTDOWN__";
    private final BlockingQueue<String> queue;

    LogPipeline(int capacity) {
        this.queue = new ArrayBlockingQueue<>(capacity);
    }

    void produce(String logLine) {
        try {
            queue.put(logLine); // blocks when full -> natural backpressure
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    void shutdown(int consumerCount) {
        for (int i = 0; i < consumerCount; i++) {
            produce(POISON_PILL);
        }
    }

    void runConsumer(java.util.function.Consumer<String> sink) {
        try {
            while (true) {
                String item = queue.take();
                if (POISON_PILL.equals(item)) break; // clean drain exit
                sink.accept(item);
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }
}`,
    solutionExplanation:
      "`ArrayBlockingQueue` encapsulates lock + `notEmpty`/`notFull` conditions properly (avoiding spurious wakeups and lost `notify()` signals). Enqueueing one poison pill per worker guarantees all queued logs drain cleanly before workers exit.",
    expectedOutput:
      "Producer blocks cleanly at capacity=1000; shutdown(4) drains pending logs and terminates all 4 workers",
  },

  // ── 133: Unified HLD → LLD Capstone Blueprint Across All 37 Practice Problems ──

  "sd-practice-all-problems": {
    title: "HLD → LLD Blueprint Drill: Unify Booking, Ledger, Feed & Rate-Limit Primitives",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 20,
    scenario:
      "Across all 37 System Design problems (Parking Lot, Elevator, URL Shortener, WhatsApp, Instagram, BookMyShow, Splitwise, Payment Gateway, Amazon, Notification, Uber, Twitter, Flash Sale, IRCTC, Banking), senior interviewers judge the **exact same 5 core production primitives**: API contract with `Idempotency-Key`, sharded/unique DB schema, atomic Redis seat-hold/lock, async Kafka fanout/outbox, and clean LLD service interface. Draft the unified blueprint snippet below.",
    language: "text",
    starterCode: `# TODO: Complete the 5 reusable HLD + LLD building blocks across the 37 case studies:
# 1) API Contract: POST /bookings (missing Idempotency-Key header & 409/429 responses)
# 2) DB Schema: seats/inventory/bookings + unique double-booking guard + shard key
# 3) Redis Atomic Hold / Lock: SET key token NX EX ttl (missing Lua release guard!)
# 4) Async Messaging: Outbox table -> Kafka topic (prevents dual-write loss)
# 5) LLD Core Interface: Strategy / State / Locking seam in Java`,
    tasks: [
      "Specify `POST /bookings` with `Idempotency-Key` header, cursor pagination (`GET /feed?cursor=...`), and proper `409 Conflict` / `429 Too Many Requests` status codes.",
      "Write the SQL schema invariant preventing double-booking (`UNIQUE (show_id, seat_id)` + optimistic `version` or `PENDING_HOLD` TTL) plus an `outbox_events` table for reliable Kafka publishing.",
      "Write the atomic Redis lock acquire (`SET ... NX PX`) + safe compare-and-delete Lua release and a clean Java Strategy/Lock interface.",
    ],
    hints: [
      "Never execute `DB commit` + `Kafka send` separately without a transactional outbox — a crash between them loses notifications/ledger events forever.",
      "Always pair a Redis lock's random `owner_token` with a Lua `GET == ARGV[1] then DEL` release so an expired holder can never unlock someone else's seat!",
    ],
    checks: [
      { label: "Enforces Idempotency-Key header with 409/429 HTTP semantics", pattern: "Idempotency-Key[\\s\\S]*(409|429)" },
      { label: "Prevents double-booking with UNIQUE constraint + outbox_events table", pattern: "UNIQUE[\\s\\S]*outbox" },
      { label: "Acquires Redis hold lock with NX + PX/EX TTL and token check", pattern: "SET\\s+\\S+\\s+\\S+\\s+NX\\s+(EX|PX)" },
      { label: "Defines extensible LLD Java interface (Strategy/Repository/Lock)", pattern: "interface\\s+\\w+(Strategy|Allocator|Pricing|Lock|Repository)" },
    ],
    solutionCode: `=== 1. API CONTRACT (BookMyShow / Payment / Uber / Amazon) ===
POST /v1/bookings
Headers: Idempotency-Key: <uuid-v4>, Authorization: Bearer <rs256-jwt>
Body:    { "show_id": "sh_91", "seat_ids": ["A12", "A13"], "user_id": "u_42" }
Responses:
  201 Created   -> { "booking_id": "bk_7", "status": "HELD", "expires_at": "..." }
  409 Conflict  -> seat already held/booked (never double-allocate)
  429 Too Many  -> Retry-After: 2 (Redis Lua token bucket shed)

GET /v1/feed?cursor=1735276800_9912&limit=20  (Twitter/Instagram cursor pagination)

=== 2. DATABASE SCHEMA + TRANSACTIONAL OUTBOX (Postgres / Sharded by show_id or user_id) ===
CREATE TABLE show_seats (
  show_id    BIGINT NOT NULL,
  seat_id    VARCHAR(16) NOT NULL,
  status     VARCHAR(16) NOT NULL CHECK (status IN ('FREE','HELD','BOOKED')),
  version    INT NOT NULL DEFAULT 0,   -- optimistic locking guard
  PRIMARY KEY (show_id, seat_id)
);

CREATE TABLE bookings (
  booking_id      BIGINT PRIMARY KEY,  -- Snowflake 64-bit / Base62 for URL Shortener
  idempotency_key VARCHAR(64) UNIQUE NOT NULL,
  show_id         BIGINT NOT NULL,
  seat_id         VARCHAR(16) NOT NULL,
  status          VARCHAR(16) NOT NULL,
  UNIQUE (show_id, seat_id)            -- final DB backstop against double booking
);

CREATE TABLE outbox_events (
  event_id    BIGINT PRIMARY KEY,
  topic       VARCHAR(64) NOT NULL,    -- e.g. booking.confirmed -> Kafka -> Notifications
  payload     JSONB NOT NULL,
  published   BOOLEAN NOT NULL DEFAULT FALSE
);

=== 3. ATOMIC REDIS SEAT HOLD / DISTRIBUTED LOCK ===
Acquire: SET lock:seat:sh_91:A12 <owner_token> NX EX 300
Release (Lua — owner-safe):
  if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) else return 0 end

=== 4. LLD CORE EXTENSION SEAM (Java — Parking Lot / Elevator / Splitwise / Pricing) ===
interface AllocationStrategy {
    String assignResource(String requestKey, List<String> candidates);
}
// Swap NearestSpotAllocator, ScanElevatorScheduler, or MinCashFlowSettler cleanly!`,
    solutionExplanation:
      "Every one of the 37 practice designs composes these exact primitives: `Idempotency-Key` kills duplicate retries (Payments/Orders); `UNIQUE` + optimistic `version` stops race double-bookings (BookMyShow/IRCTC/Hotel); `SET NX EX` + owner-checked Lua absorbs hot bursts (Flash Sale/Parking/Car Rental); Transactional Outbox guarantees Kafka fanout (WhatsApp/Feed/Notifications); and clean Java interfaces keep the LLD extensible (Elevator/Chess/Vending/Splitwise).",
    expectedOutput:
      "Complete HLD->LLD checklist covering API (Idempotency-Key, 409/429), SQL (UNIQUE + outbox), Redis (NX EX + Lua), and Java Strategy seam",
  },
};
