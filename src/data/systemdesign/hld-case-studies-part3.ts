import { Question } from "@/types";

export const hldCaseStudiesPart3: Question[] = [
  {
    id: "sd-hld-case-18",
    question: "Design **Google Drive / Dropbox (Distributed File Storage & Multi-Device Sync)** (4MB Chunking, SHA-256 Deduplication, Delta Sync & Conflict Resolution)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A distributed file storage and sync platform that splits files into content-addressed chunks for delta uploads and deduplication, stores binary blobs on S3, and tracks folder trees and versions in ACID PostgreSQL.",
      whyItExists:
        "Re-uploading an entire 100 MB presentation after fixing one typo wastes bandwidth and mobile data, while storing large binary files inside a relational database does not scale. Sync engines must also keep multiple laptops consistent and handle offline edits without silently losing user work.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Upload/download large files, automatic multi-device differential sync, version history, folder sharing ACLs, and safe offline conflict handling.\n• **Scale Math:** Serving 50M+ daily active users uploading petabytes of files requires minimizing repeated network transfers via block-level deduplication and delta sync.\n\n2. **Core APIs & Database Selection (Metadata vs Blob Split):**\n• **File Tree Metadata DB (Sharded PostgreSQL / Spanner):** Stores folder hierarchies, share permissions, and ordered chunk manifests (`file_versions(file_id, version, block_hashes[])`) under strict ACID transactions.\n• **Chunk Block Storage (Amazon S3):** Stores immutable, compressed 4 MB binary chunks keyed by their `SHA-256(content)` hash.\n• **Sync Notification Hub (Kafka + Redis + WebSockets/Long-Poll):** Wakes linked devices within seconds when a file version advances.\n\n3. **Step-by-Step Request Flow (Edit -> Delta Upload -> Sync):**\n1. **Client Chunking & Hash Check:** The desktop sync agent detects a file edit, splits the file into ~4 MB chunks, computes each chunk's SHA-256 hash, and asks the Block Metadata API which hashes the server does not already have.\n2. **Delta Upload:** Only missing or modified chunks are compressed and uploaded directly to S3 via pre-signed URLs—identical chunks from copies or prior versions take zero extra upload bytes.\n3. **Atomic Version Commit:** The API commits the new `block_hashes[]` manifest in PostgreSQL using optimistic Compare-And-Swap (`WHERE version = expected_version`).\n4. **Multi-Device Push:** Kafka notifies the Sync Hub, which alerts the user's other online laptops to download only the changed 4 MB chunks from S3/CDN.\n\n4. **Scaling, Chunking & Failure Handling:**\n• **Content-Defined Chunking (Rabin Fingerprinting):** Inserting 100 bytes at the start of a file shifts fixed 4 MB boundaries and invalidates every following hash. Content-defined chunking slices at content-determined anchors so only the first chunk changes.\n• **Offline Edit Conflicts:** If two laptops edit offline and commit against `v3`, the first wins `v4` and the second cleanly saves `report (conflicted copy).pdf` so zero work is lost.\n• **Safe Garbage Collection:** Deleted files move to 30-day Trash retention, and async reference-counting sweeps S3 chunks only when zero manifests reference them.",
      mentalModel:
        "Think of a 100 MB presentation as 25 numbered Lego bricks (`4 MB` SHA-256 chunks). When you fix a typo on Slide 2, you upload only changed brick #2 and send an updated list of brick IDs (`manifest v4`) instead of re-uploading the whole deck.",
      hldNetworkFlow: {
        title: "Google Drive / Dropbox Chunking, Dedup & Sync Pipeline",
        subtitle: "Desktop Client -> Block Dedup Presign -> S3 Blobs -> Metadata ACID DB -> Sync Notification Push",
        scenario: "User edits 200KB inside a 100MB archive and syncs instantly to 2 other laptops",
        nodes: [
          { id: "laptopA", name: "Desktop Sync Agent A", category: "client", icon: "💻", role: "Chunks 4MB blocks & computes SHA-256", tech: "Watcher + SQLite" },
          { id: "api", name: "Block & Metadata API", category: "compute", icon: "⚙️", role: "Checks missing hashes & commits manifest", tech: "gRPC / HTTPS" },
          { id: "meta", name: "File Tree Metadata DB", category: "database", icon: "🗄️", role: "Versions, block_ids[], ACLs", tech: "Sharded Postgres / Spanner" },
          { id: "s3", name: "Chunk Block Storage", category: "storage", icon: "📦", role: "Immutable compressed chunk blobs", tech: "S3 + KMS" },
          { id: "sync", name: "Sync Notification Hub", category: "queue", icon: "🔔", role: "Long-Poll / WS delta push", tech: "Kafka + Redis + WS" }
        ],
        connections: [
          { id: "c1", from: "laptopA", to: "api", label: "Check needed SHA-256 block hashes", protocol: "gRPC", step: 1 },
          { id: "c2", from: "laptopA", to: "s3", label: "Upload ONLY delta missing chunk(s)", protocol: "HTTPS PUT", step: 2, highlight: true },
          { id: "c3", from: "api", to: "meta", label: "CAS update file_version (v3 -> v4)", protocol: "ACID SQL", step: 3 },
          { id: "c4", from: "sync", to: "laptopA", label: "Broadcast delta event to Laptop B/C", protocol: "WSS / LongPoll", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Delta Chunk Verification", action: "Agent hashes changed 4MB blocks; server checks Redis/Meta index and returns upload URLs ONLY for unseen hashes", connectionId: "c1", fromNodeId: "laptopA", toNodeId: "api" },
          { step: 2, title: "Atomic Version Commit", action: "Client commits updated chunk list (`WHERE version = 3`) in Postgres; conflict creates `report (conflicted copy).pdf`!", connectionId: "c3", fromNodeId: "api", toNodeId: "meta" },
          { step: 3, title: "Multi-Device Sync Broadcast", action: "Sync Hub wakes online devices via WebSocket/Long-Poll to pull delta blocks from CDN/S3", connectionId: "c4", fromNodeId: "sync", toNodeId: "laptopA" }
        ]
      },
      flowDiagram: {
        title: "18-Point File Storage & Sync Pillars",
        subtitle: "50M DAU -> 4MB Chunking -> Content-Addressed Dedup -> Optimistic Conflict Forking",
        steps: [
          { step: 1, title: "Metadata vs Blob Split", desc: "Tiny transactional File Manifests live in ACID SQL; Petabytes of compressed chunks live in S3/Cold Storage", icon: "🗂️", highlight: true },
          { step: 2, title: "Content-Addressed Deduplication", desc: "Key chunks by `SHA-256(content)`—re-uploads, copies & identical templates take 0 extra S3 bytes!", icon: "🧬" },
          { step: 3, title: "Optimistic Locking Conflicts", desc: "Compare-And-Swap (`expected_version`) rejects silent overwrites cleanly by saving both branches", icon: "🔀" },
          { step: 4, title: "Garbage Collection Safety", desc: "Never delete S3 chunk immediately on file delete—reference-count asynchronously after 30-day Trash retention", icon: "♻️" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Metadata Schema (Supports Instant Versioning, Snapshots & Delta Resumable Uploads):
CREATE TABLE file_versions (
    file_id UUID,
    version INT,
    block_hashes TEXT[] NOT NULL,  -- Ordered array of 4MB SHA-256 chunk hashes!
    updated_by UUID,
    PRIMARY KEY (file_id, version)
);`,
        explanation:
          "Notice: **Restoring an older version** or **Duplicating a 5GB file** simply writes a new metadata row referencing existing `block_hashes[]` in milliseconds (`O(1)` S3 copy!)."
      },
      tradeoffs:
        "• **Content-Defined Chunking (Rabin Fingerprinting):** Prevents byte-shift cascading across the whole file after small edits, at slightly higher client CPU cost than fixed 4 MB slicing.\n• **Global vs Tenant-Scoped Deduplication:** Cross-tenant dedup saves maximum S3 space, but carries a privacy side-channel probe risk unless scoped per workspace or paired with Convergent Encryption.",
      usedInProduction:
        "Dropbox (Magic Pocket block store), Google Drive, and Restic/Git content-addressed storage engines.",
      importantTakeaways: [
        "Split **Metadata DB (`ACID Postgres/Spanner`)** cleanly from **Encrypted Compressed Block Storage (`S3`)**.",
        "Solve offline concurrent edit conflicts with **Version CAS + Conflicted Copy** (never silently clobber user data!)."
      ],
      followUpQuestions: [
        {
          "question": "Why choose **Content-Defined Chunking (Rabin Fingerprinting)** over naive fixed 4MB offsets?",
          "answer": "Inserting 100 bytes at byte #0 shifts every downstream fixed 4MB boundary, invalidating 100% of hashes; Content-Defined Chunking slices at content-determined anchors so only the first chunk changes!"
        },
        {
          "question": "How do you detect and prevent cross-tenant side-channel leaks on global deduplication?",
          "answer": "Encrypt chunks per-user/workspace (`AES-GCM` with tenant key -> zero cross-tenant dedup leaks) OR only deduplicate encrypted blocks within the same Workspace/Enterprise tenant."
        }
      ],
      relatedTopics: [
        { title: "Push vs Pull CDN & S3 Presigned Uploads", id: "sd-net-1" },
        { title: "CAP & Optimistic Concurrency", id: "dist-cap-1" }
      ]
    }
  },
  {
    id: "sd-hld-case-19",
    question: "Design **Search Autocomplete / Typeahead System** (Sharded Trie, Precomputed Top-K Cache, Sub-50ms Keystroke Latency & Offline Trend Aggregation)",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A sub-50ms prefix suggestion system that serves precomputed Top-K query arrays directly from sharded in-memory Tries and updates trending rankings asynchronously via Kafka, Flink, and atomic Trie swaps.",
      whyItExists:
        "Every keystroke fires a read request expecting ranked suggestions in under 50ms, making runtime sorting across millions of search phrases impossible. Meanwhile, updating a live Trie synchronously on every search click would cause lock contention and overload shards starting with popular letters like 's'.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Return top 5–10 ranked completions per keystroke, adapt smoothly to breaking trends, filter profanity/PII, and support 50-character prefix limits.\n• **Scale Math:** 50M users * 10 searches/day * 5 keystrokes ≈ 2.5B requests/day (~30k avg and 100k+ peak QPS). Caching Top-10 strings inside ~20M popular prefix nodes requires only ~3–5 GB of RAM.\n\n2. **Core APIs & Database Selection:**\n• **Read API:** `GET /suggest?q=sys` (debounced 50–100ms by the browser).\n• **In-Memory Prefix Trie / FST Shards:** A Trie (prefix tree) where every node stores its precomputed `Top-10` ranked strings right inside the node. Serializing the read-only Trie as a contiguous Finite State Transducer (FST) keeps JVM garbage-collection pauses near zero.\n• **Streaming Trend Pipeline (Kafka -> Flink/Spark -> S3):** Aggregates query frequencies offline without touching the live read path.\n\n3. **Step-by-Step Request Flow (Keystroke Lookup vs Trie Rebuild):**\n1. **Read Path:** Browser debounces rapid typing -> Edge CDN serves ultra-hot 1–2 letter prefixes (`'a'`, `'ne'`) directly -> Prefix Router hashes `'sy'` to Shard #4 -> Shard performs an `O(1)` lookup on the precomputed node and returns Top-10 results in <5ms.\n2. **Write/Rebuild Path:** Search queries and clicks stream into Kafka -> Flink/Spark computes exponential time-decay scores (`alpha * recent_15m + (1-alpha) * historical_decayed`), applies profanity blocklists, builds a fresh immutable Trie snapshot on S3 every 15–60 minutes, and triggers an atomic Blue-Green hot-swap across serving pods.\n\n4. **Scaling, Prefix Skew & Failure Handling:**\n• **Smart Frequency-Based Sharding:** Naive A–Z sharding puts 100x more load on `'s'` than `'x'`. Analyze prefix traffic logs to split evenly (for example, `'sa..sm'`, `'sn..sz'`, `'x..z'`).\n• **Real-Time Breaking News Overlay:** When news must surface within 10 seconds rather than 15 minutes, merge a tiny real-time Redis Sorted Set of breaking spikes with the immutable Trie at API runtime.",
      mentalModel:
        "Think of a dictionary that already has the top 10 most popular searches penciled right onto every tab page (`'sys' -> [system design, systemd, system32]`). Looking up suggestions takes zero runtime sorting—just reading the pre-written list.",
      hldNetworkFlow: {
        title: "Typeahead Serving vs Async Trie Rebuild Architecture",
        subtitle: "CDN / Debounced Prefix Query (<20ms) vs Kafka Search Logs -> Flink Trend Builder -> Blue-Green Trie Swap",
        scenario: "User types 'syste...' while 500k search queries/sec continuously update trending scores",
        nodes: [
          { id: "browser", name: "Debounced Search Bar", category: "client", icon: "⌨️", role: "50-100ms debounce + local LRU", tech: "HTTPS GET" },
          { id: "cdn", name: "Edge CDN / LB", category: "edge", icon: "🌍", role: "Caches ultra-hot 1-2 char prefixes", tech: "Cloudflare" },
          { id: "trie", name: "Prefix Shard Servers (RAM)", category: "cache", icon: "🌳", role: "Stores precomputed Top-K Trie nodes", tech: "In-Memory Shard Ring" },
          { id: "kafka", name: "Search Log Stream", category: "queue", icon: "📨", role: "Captures query + click events", tech: "Kafka" },
          { id: "builder", name: "Offline Trie Aggregator", category: "compute", icon: "⚙️", role: "Exponential decay + profanity filter", tech: "Flink / Spark -> S3" }
        ],
        connections: [
          { id: "c1", from: "browser", to: "cdn", label: "GET /suggest?q=sys", protocol: "HTTPS", step: 1, highlight: true },
          { id: "c2", from: "cdn", to: "trie", label: "Route prefix 'sy' to Shard #4", protocol: "gRPC", step: 2 },
          { id: "c3", from: "kafka", to: "builder", label: "Aggregate weighted frequencies", protocol: "Stream", step: 3 },
          { id: "c4", from: "builder", to: "trie", label: "Atomic snapshot pull & swap", protocol: "S3 Pull", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Client Debounce & Edge Hit", action: "Browser debounces rapid bursts (50ms); common 1–2 character prefixes ('a', 'ne') return directly from CDN/Edge Cache", connectionId: "c1", fromNodeId: "browser", toNodeId: "cdn" },
          { step: 2, title: "O(1) Precomputed Trie Lookup", action: "Shard router hashes prefix `'sy'` to in-memory Trie node storing top 10 ranked phrases", connectionId: "c2", fromNodeId: "cdn", toNodeId: "trie" },
          { step: 3, title: "Async Trend Aggregation & Filter", action: "Aggregator decays old counts (`w * 0.9^days`), scrubs profanity/PII, builds new Trie blob, triggers rolling swap", connectionId: "c4", fromNodeId: "builder", toNodeId: "trie" }
        ]
      },
      flowDiagram: {
        title: "18-Point Search Autocomplete Pillars",
        subtitle: "250k Read QPS -> Precomputed Top-K Nodes -> Unskewed Prefix Range Sharding -> Trend Decay",
        steps: [
          { step: 1, title: "Capacity Math", desc: "50M users * 10 searches/day * 5 keystrokes ≈ 2.5B req/day (~30k avg, 100k+ peak QPS); 50-char prefix cap", icon: "🧮" },
          { step: 2, title: "O(L) / O(1) Top-K Storage", desc: "Caching top-10 strings inside EVERY Trie node makes retrieval constant-time (<5ms!) at ~2GB total RAM!", icon: "⚡", highlight: true },
          { step: 3, title: "Smart Prefix Sharding", desc: "Don't hash naive A-Z equally ('S' >> 'X')! Analyze historical prefix distribution to split ('sa..sm', 'sn..sz', 'x..z')", icon: "🧩" },
          { step: 4, title: "Safety & Profanity Filtering", desc: "Apply blocklist rules DURING offline Trie compilation rather than expensive runtime filtering", icon: "🛡️" }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Capacity & Memory Proof:
# Unique popular prefixes (up to 50 chars): ~100M phrases -> ~20M prefixes * 10 strings * 15 bytes ≈ 3–5 GB RAM!
# Entire English Top-K Trie fits cleanly on 1 high-RAM replica (shard horizontally ONLY for geo/QPS & multi-language)!

# Exponential Time-Decay Ranking Formula (Captures breaking news spikes cleanly!):
score(query) = alpha * recent_15m_count + (1 - alpha) * historical_decayed_score`,
        explanation:
          "Storing immutable read-only Trie snapshots serialized as contiguous byte arrays (`mmap` / FST — Finite State Transducer) keeps JVM GC pauses at **0ms**!"
      },
      tradeoffs:
        "• **Offline Batch Rebuild (15–60 min):** Keeps serving Tries completely lock-free and immutable, though breaking events take minutes unless paired with a small real-time Redis ZSET overlay.\n• **Precomputed Top-K per Node:** Makes prefix reads `O(1)` in RAM at the cost of extra memory (~3–5 GB) compared to a leaf-only Trie.",
      usedInProduction:
        "Google Search Typeahead, Amazon Product Suggestions, and Lucene `AnalyzingInfixSuggester` FSTs.",
      importantTakeaways: [
        "Decouple **Read Path (`O(1)` immutable Trie snapshots)** from **Write Path (`Kafka -> Flink -> S3 Rebuild`)**.",
        "Always **debounce** keystrokes client-side, cap prefix length (`<= 50 chars`), and **shard unevenly balanced alphabets dynamically**!"
      ],
      followUpQuestions: [
        {
          "question": "How do you personalize Typeahead suggestions (e.g., Java dev typing `'spring'` sees `'spring boot'` while gardener sees `'spring bulbs'`)?",
          "answer": "Combine global Trie Top-20 candidates with a lightweight **per-user recent history & interest cluster re-ranker** inside the API edge tier under `<10ms`."
        },
        {
          "question": "How do you handle multi-language Unicode / UTF-8 Trie normalization?",
          "answer": "Normalize inputs via NFKC Unicode folding, lowercase, strip redundant whitespace, and optionally include phonetic/typo expansion edges offline when building the Trie."
        }
      ],
      relatedTopics: [
        { title: "Caching Strategies & Hot Key Defenses", id: "sd-cache-extra-1" },
        { title: "Distributed Search Engines (Inverted Index)", id: "dist-search-1" }
      ]
    }
  },
  {
    id: "sd-hld-case-20",
    question: "Design a **News Feed & ML Ranking System (LinkedIn / Facebook)** (Hybrid Push/Pull Assembly, Candidate Generation, Two-Stage ML Scoring & Seen-Post Deduplication)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A multi-stage personalized feed pipeline that gathers ~1,000 candidate posts from social caches and vector indexes, scores engagement probabilities via an ML ranker and Redis Feature Store, and hydrates only the top 20 items.",
      whyItExists:
        "Chronological feeds bury important updates when users follow hundreds of creators and topics. However, running heavy machine-learning models across millions of posts on every feed load is far too slow, requiring a funnel that narrows candidates before expensive ranking and database hydration.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Personalized home feed blending friend posts, followed VIPs, and recommended out-of-network content, with cursor pagination and zero already-seen duplicates.\n• **Latency Budget (<200ms total):** ~20ms candidate retrieval, ~50ms feature lookup and ML scoring, and ~30ms hydrating the top 20 posts (leaving headroom for network transit).\n\n2. **Core APIs & Database Selection:**\n• **Feed API:** `GET /v1/feed?cursor=xyz` returning scored posts and an opaque pagination cursor.\n• **Candidate Sources:** Redis push timelines (friend activity), VIP author caches (pull), and Vector ANN databases (Milvus/FAISS) for topic recommendations.\n• **Online Feature Store (Redis):** Updated continuously by Flink streaming jobs so batch `MGET` calls fetch user/author affinity features in under 5ms.\n\n3. **Step-by-Step Request Flow (Retrieval -> Rank -> Late Hydration):**\n1. **Candidate Retrieval (~1,000 IDs):** The Feed Orchestrator pulls lightweight 8-byte `post_id` candidates in parallel and strips already-seen posts using a per-user Bloom Filter or 7-day Redis Seen-Set.\n2. **Feature Lookup & ML Scoring:** It fetches real-time features from Redis and runs a Two-Tower / GBDT model predicting `P(like)`, `P(comment)`, and `P(dwell_time)`, applying diversity caps (e.g., max 2 posts per author per page).\n3. **Late Hydration:** Only after picking the top 20 winning IDs does the orchestrator fetch full post text, comment counts, and media URLs from cache/DB (cutting database I/O by 50x) and log `FeedImpressed` events to Kafka.\n\n4. **Scaling, Cursor Caching & Graceful Fallbacks:**\n• **Scroll Cursor Cache:** Score ~200 posts on initial load and cache IDs `[20..200]` in short-TTL Redis under the cursor token so Page 2 slices `[20..40]` in 15ms without burning GPU cycles.\n• **ML Circuit Breaker:** If the ML Ranker exceeds an 80ms timeout, fall back immediately to reverse-chronological or pre-cached scores.",
      mentalModel:
        "Think of a busy restaurant kitchen: Stage 1 (Candidate Retrieval) quickly pulls 1,000 promising ingredients from the pantry. Stage 2 (ML Ranker) acts as the head chef scoring those 1,000 items with real-time signals to plate only the top 20 dishes.",
      hldNetworkFlow: {
        title: "Personalized News Feed Candidate Generation & ML Ranking Flow",
        subtitle: "Feed Aggregator -> Social Cache + Vector Retrieval -> Feature Store + ML Ranker -> Post Hydration",
        scenario: "User opens LinkedIn/Facebook home feed needing top 20 personalized stories under 200ms",
        nodes: [
          { id: "client", name: "Web / Mobile Client", category: "client", icon: "📰", role: "Passes opaque feed cursor", tech: "HTTPS" },
          { id: "orch", name: "Feed Orchestrator", category: "compute", icon: "⚙️", role: "Merges sources & orchestrates SLA", tech: "Async Fan-out" },
          { id: "cand", name: "Graph & Vector Candidates", category: "cache", icon: "🎯", role: "Fetches ~1k friend + AI posts", tech: "Redis + Milvus/FAISS" },
          { id: "rank", name: "ML Ranker + Feature Store", category: "compute", icon: "🧠", role: "Batch predicts P(engage) <40ms", tech: "Triton + Redis Features" },
          { id: "hydrate", name: "Post & Author Hydration", category: "database", icon: "🗄️", role: "Fetches text, counts, media URLs", tech: "Cache + Sharded DB" }
        ],
        connections: [
          { id: "c1", from: "client", to: "orch", label: "GET /v1/feed?cursor=xyz", protocol: "HTTPS", step: 1 },
          { id: "c2", from: "orch", to: "cand", label: "Retrieve ~1,000 candidate post_ids", protocol: "gRPC", step: 2 },
          { id: "c3", from: "orch", to: "rank", label: "Score 1,000 IDs using Redis Feature Store", protocol: "gRPC", step: 3, highlight: true },
          { id: "c4", from: "orch", to: "hydrate", label: "Hydrate ONLY Top 20 winning IDs", protocol: "gRPC", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Parallel Candidate Retrieval & Seen Filter", action: "Gathers ~1,000 IDs across Push feed, Pull VIPs, and Vector similarity; filters out already-impressed IDs via Bloom Filter / Redis Set", connectionId: "c2", fromNodeId: "orch", toNodeId: "cand" },
          { step: 2, title: "Feature Store Lookup & ML Scoring", action: "Pulls real-time user/author affinity embeddings from Redis Feature Store -> ML Ranker outputs weighted score; applies author-diversity cap", connectionId: "c3", fromNodeId: "orch", toNodeId: "rank" },
          { step: 3, title: "Top-20 Hydration & Impressions Log", action: "Fetches full text/CDN media ONLY for winning 20 items (cuts DB I/O 50x!); emits Kafka `FeedImpressed` event", connectionId: "c4", fromNodeId: "orch", toNodeId: "hydrate" }
        ]
      },
      flowDiagram: {
        title: "18-Point News Feed & Ranking Architecture",
        subtitle: "Candidate Funnel -> Feature Store -> Late Hydration -> Fallback Graceful Degradation",
        steps: [
          { step: 1, title: "Latency Budget (200ms)", desc: "20ms Candidates + 50ms Feature/ML Score + 30ms Hydrate Top-20 + Network margin", icon: "⏱️" },
          { step: 2, title: "Early vs Late Hydration", desc: "Rank strictly on tiny 8-byte IDs FIRST -> hydrate heavy JSON blobs ONLY for final Top 20!", icon: "💧", highlight: true },
          { step: 3, title: "Online Feature Store", desc: "Flink updates sliding-window user engagement counts into Redis (`< 5ms` batch MGET)", icon: "🧠" },
          { step: 4, title: "Graceful ML Fallback", desc: "If ML Ranker exceeds 80ms timeout -> fallback instantly to reverse-chronological / edge-cached score", icon: "🛡️" }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Cursor Pagination & Diversity Heuristic:
# Do NOT re-run full ML ranking on Scroll Page 2!
# Instead: score 200 items on initial load -> cache remaining 180 scored postIds in short-TTL Redis cursor (sessionId:ranked_list)!
# Page 2 simply slices [20..40] + hydrates in 15ms with zero duplicate items even as new posts arrive!`,
        explanation:
          "Caching the ranked page sequence `[20..200]` under an opaque cursor token ensures deterministic infinite scrolling and avoids burning ML GPU cycles per scroll."
      },
      tradeoffs:
        "• **ML Ranking vs Chronological Simplicity:** Boosts engagement and relevance dramatically, but introduces GPU inference cost, filter-bubble risks (mitigated with author diversity caps), and requires a chronological fallback during ranker outages.\n• **Late Hydration:** Ranking 8-byte IDs first avoids loading 1,000 heavy JSON blobs from DB, though ranking models cannot inspect uncached full post bodies at score time.",
      usedInProduction:
        "LinkedIn FollowFeed, Meta News Feed, TikTok Monolith, and X/Twitter's open-sourced Home Mixer.",
      importantTakeaways: [
        "Always use **Late Hydration** (rank lightweight IDs first, fetch text/images ONLY for Top-K).",
        "Separate **Retrieval (10k -> 1k fast)** from **Precision ML Ranking (1k -> 20 smart)**, with **chronological circuit-breaker fallback**."
      ],
      followUpQuestions: [
        {
          "question": "How do you train & evaluate feed ranking without breaking live user feeds?",
          "answer": "Log exact **`(impression_id, candidate_features_snapshot, position)`** into Kafka -> Data Lake (eliminating **Training-Serving Skew**) and validate models via **Shadow Traffic + Interleaved A/B Experiments**."
        },
        {
          "question": "Why prevent duplicate already-seen posts across mobile app restarts cleanly?",
          "answer": "Persist compact **per-user Bloom Filters / Sliding Seen-Set (last 7 days in Redis)** updated asynchronously as the client confirms viewport dwell impressions."
        }
      ],
      relatedTopics: [
        { title: "Design Instagram", id: "sd-hld-case-13" },
        { title: "Design Social Network Feed (Twitter/X)", id: "sd-hld-case-7" }
      ]
    }
  },
  {
    id: "sd-hld-case-21",
    question: "Design a **Ticket Booking System (Ticketmaster / IRCTC High-Scale Flash Concert & Rail)** (Virtual Waiting Room, Route/Segment Seat Matrix & Flash Stampede Defense)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A flash-sale ticketing platform that absorbs millions of concurrent buyers in an edge virtual waiting room, checks multi-stop rail seat availability with bitwise bitmasks, and commits bookings atomically in sharded PostgreSQL.",
      whyItExists:
        "At 10:00 AM during a blockbuster concert drop or Tatkal rail window, millions of users and scalper bots hammer checkout simultaneously. Without edge admission control, databases crash under connection floods, while multi-stop train routes require checking overlapping route legs without slow table joins.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Fair flash-sale admission control, anti-scalper bot protection, multi-leg train/bus seat sharing (`Delhi -> Agra -> Jhansi -> Bhopal`), and atomic PNR issuance.\n• **Scale Math:** If 1M+ fans arrive at 10:00 AM while the booking database sustains 5,000 TPS, the edge waiting room caps checkout admission to ~3,000 TPS so the database stays fast and crash-free.\n\n2. **Core APIs & Database Selection:**\n• **Edge Virtual Waiting Room (Cloudflare Workers / Redis FIFO Queue):** Issues signed Admission Pass JWTs bound to verified `account_id` + CAPTCHA so refreshing 50 tabs cannot steal 50 queue spots.\n• **Sharded PostgreSQL (`train_date_id` or `event_id, section_id`):** Stores `train_seats` with a compact `segment_bitmap` integer column. A 10-stop route needs just 9 bits per seat.\n• **Kafka Async Fulfillment:** Generates PDF tickets and SMS/email receipts off the critical booking path.\n\n3. **Step-by-Step Request Flow (Queue -> Bitmask Hold -> Ticket):**\n1. **Admission Control:** Buyers enter a pre-sale lobby and receive a queue token. The API Gateway only lets requests holding a valid signed Admission Pass JWT reach the Inventory Service.\n2. **Bitmask Segment Check:** Suppose a train runs `Delhi(0) -> Agra(1) -> Jhansi(2) -> Bhopal(3)` (3 legs: bits 0, 1, 2). Passenger 1 books `Delhi -> Agra` (`mask = 0b001`). Passenger 2 requests `Agra -> Bhopal` (`mask = 0b110`). Because `(0b001 & 0b110) == 0`, one SQL atomic update (`SET segment_bitmap = segment_bitmap | :req_mask WHERE (segment_bitmap & :req_mask) = 0`) books the same seat safely for both.\n3. **Async Fulfillment:** Postgres commits the PNR immediately and emits a `TicketIssued` outbox event to Kafka for PDF rendering and notifications.\n\n4. **Scaling, Scalpers & Failure Handling:**\n• **Payment Failure Rollback:** Track temporary holds with a timeout job (or release bits `segment_bitmap & ~req_mask` on explicit decline) so unpaid seats return quickly.\n• **Live Stock Telemetry:** Expose section `SOLD_OUT` counts directly to waiting-room status polls so queued users stop polling immediately when inventory hits zero.",
      mentalModel:
        "Never let 500,000 fans rush one checkout door at 10:00:00 AM. Put an orderly velvet-rope waiting room outside that lets 2,000 guests in per second, while each train seat tracks its route legs on a tiny 4-bit punch card (`0110`).",
      hldNetworkFlow: {
        title: "Ticketmaster / IRCTC Waiting Room & Partitioned Booking Architecture",
        subtitle: "Edge Queue Gatekeeper -> Stateless Admission Token -> Partitioned Redis/Postgres Inventory -> Async Ticket Issue",
        scenario: "1M concurrent buyers join 10:00 AM sale for 50,000 stadium or train seats",
        nodes: [
          { id: "edge", name: "CDN + Edge Queue Gate", category: "edge", icon: "🚦", role: "Holds 99% spike in FIFO room", tech: "Cloudflare / Waiting Room" },
          { id: "gw", name: "API Gateway", category: "gateway", icon: "🚪", role: "Validates signed Admission JWT", tech: "Envoy" },
          { id: "inv", name: "Partitioned Inventory Svc", category: "compute", icon: "⚙️", role: "Bitmask segment / Redis Lua lock", tech: "Go / Java" },
          { id: "db", name: "Event/Train Sharded DB", category: "database", icon: "🗄️", role: "ACID PNR & seat allocation", tech: "Sharded Postgres" },
          { id: "async", name: "Kafka Ticket & Notification", category: "queue", icon: "🎫", role: "PDF PNR + SMS/Email off path", tech: "Kafka + S3" }
        ],
        connections: [
          { id: "c1", from: "edge", to: "gw", label: "Admit rate-paced users with signed Pass JWT", protocol: "HTTPS", step: 1, highlight: true },
          { id: "c2", from: "gw", to: "inv", label: "Attempt atomic seat hold", protocol: "gRPC", step: 2 },
          { id: "c3", from: "inv", to: "db", label: "Bitwise segment check + COMMIT PNR", protocol: "ACID SQL", step: 3 },
          { id: "c4", from: "db", to: "async", label: "Outbox emit TicketIssued", protocol: "Kafka", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Virtual Waiting Room Shedding", action: "Users enter pre-sale lobby -> randomized/FIFO token issued -> Gateway admits strictly sustainable DB checkout rate", connectionId: "c1", fromNodeId: "edge", toNodeId: "gw" },
          { step: 2, title: "Segment Bitmask / Coach Partition Check", action: "Seat hold tests `(seat_bitmap & requested_route_mask) == 0` and holds atomically", connectionId: "c3", fromNodeId: "inv", toNodeId: "db" },
          { step: 3, title: "Offload Heavy PDF & Email Async", action: "Immediate synchronous confirmation returns PNR fast; heavy PDF rendering runs asynchronously via Kafka", connectionId: "c4", fromNodeId: "db", toNodeId: "async" }
        ]
      },
      flowDiagram: {
        title: "18-Point Ticketmaster/IRCTC Flash-Drop Pillars",
        subtitle: "Token Admission Control -> Segment Bitmasking -> Bot/Scalper Defense -> Async Fulfillment",
        steps: [
          { step: 1, title: "Admission Control Math", desc: "DB sustains 5k TPS max? Cap Waiting Room drip to 3k TPS -> ZERO DB crashes under 1M surge!", icon: "🚦", highlight: true },
          { step: 2, title: "Multi-Leg Bitmask Representation", desc: "10-stop train = 9-bit integer per seat (`(mask & req) == 0` -> FREE!). Scales segment availability cleanly!", icon: "🧮" },
          { step: 3, title: "Anti-Scalper / Bot Shield", desc: "Require phone OTP/Captcha BEFORE Waiting Room token issuance + limit max 4 tickets per verified identity", icon: "🛡️" },
          { step: 4, title: "Coach/Section Partitioning", desc: "Shard writes by `(train_id, travel_date)` or `(event_id, section_id)` spreading contention across DB partitions", icon: "🧩" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Multi-Stop Train/Bus Segment Seat Bitmask Trick:
-- Route Stops: Delhi(0) -> Agra(1) -> Jhansi(2) -> Bhopal(3) (3 segments: bit 0, 1, 2)
-- Passenger 1 books Delhi->Agra (mask = 0b001 = 1); Passenger 2 wants Agra->Bhopal (mask = 0b110 = 6)
-- Bitwise AND: (1 & 6) == 0 -> SAME SEAT IS COMPATIBLE FOR BOTH!
UPDATE train_seats
SET segment_bitmap = segment_bitmap | :req_mask,
    version = version + 1
WHERE train_date_id = :id AND seat_no = :seat
  AND (segment_bitmap & :req_mask) = 0;`,
        explanation:
          "This bitwise bitmask check executes atomically inside one SQL statement—eliminating complex join queries across leg tables!"
      },
      tradeoffs:
        "• **Edge Virtual Waiting Room:** Protects downstream ACID databases from crashing under 1M+ bursts, while requiring clear queue-position UI and phone/OTP verification to block multi-tab bots.\n• **Segment Bitmasks:** Replace complex multi-leg join queries with a single atomic bitwise SQL update, though routes exceeding 64 stops require a byte array instead of a 64-bit integer.",
      usedInProduction:
        "Ticketmaster Queue-it waiting rooms, IRCTC Tatkal partitioned booking shards, and Airline GDS leg-inventory engines.",
      importantTakeaways: [
        "**Virtual Waiting Room** protects downstream ACID DBs by decoupling user arrival bursts from DB commit throughput.",
        "Model multi-stop rail/bus seats cleanly with **Segment Bitmasks** `(occupied & requested) == 0`."
      ],
      followUpQuestions: [
        {
          "question": "How do you guarantee fair FIFO ordering inside the Virtual Waiting Room against multi-tab bots?",
          "answer": "Bind Waiting Room tokens cleanly to **verified logged-in `account_id` + CAPTCHA/device attestation** prior to sale start so refreshing 50 browser tabs can't steal 50 queue positions."
        },
        {
          "question": "What if a Waiting Room user gets admitted right as inventory sells out (`0` tickets remaining)?",
          "answer": "Expose real-time section stock telemetry (`SOLD_OUT`) directly to Edge Queue status polls so queued users receive transparent updates immediately without hammering Checkout DBs."
        }
      ],
      relatedTopics: [
        { title: "Design BookMyShow HLD", id: "sd-hld-case-17" },
        { title: "Design Flash Sale System", id: "sd-hld-case-5" }
      ]
    }
  },
  {
    id: "sd-hld-case-22",
    question: "Design a **Banking Core Transaction System** (Double-Entry Immutable Ledger, Transfers Under `SERIALIZABLE` Isolation, Hot Treasury Contention & Zero-Loss Audit)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A zero-loss financial ledger system that enforces money conservation via append-only double-entry rows, prevents transfer deadlocks with canonical account lock ordering, and shards busy settlement accounts into parallel sub-buckets.",
      whyItExists:
        "Overwriting a mutable `balance` column destroys audit trails and risks silent overdrafts or lost funds under concurrent transfers. Core banking ledgers must guarantee zero data loss (`RPO = 0`), avoid deadlocks when two users transfer to each other at once, and prevent single-row lock queues on busy merchant or fee accounts.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Atomic internal transfers, strict `Idempotency-Key` deduplication, fraud/AML pre-checks, zero-loss regulatory audit logs, and fast statement exports.\n• **Invariants:** Store amounts strictly as integer minor units (cents/paise, never IEEE floats) inside a 3-AZ Raft/Paxos consensus cluster (`RPO = 0`) where `SUM(credits) == SUM(debits)` for every transaction.\n\n2. **Core APIs & Database Selection:**\n• **API:** `POST /transfers` over mTLS with `Idempotency-Key`.\n• **Distributed Ledger DB (CockroachDB / Spanner / Sync-Replicated PostgreSQL):** Holds `accounts` (with `CHECK (balance >= 0)`) and append-only `ledger_entries(entry_id, tx_id, account_id, direction, amount_minor)`. Historical rows are never updated or deleted; corrections append reversing entries.\n\n3. **Step-by-Step Request Flow (Transfer -> Ledger -> Statements):**\n1. **Idempotency & Fraud Check:** The Gateway deduplicates `transfer_id`; the Transfer Orchestrator runs a synchronous 15ms AML/velocity fraud check.\n2. **Canonical Deadlock-Free ACID TX:** Inside a `SERIALIZABLE` (or pessimistic `FOR UPDATE`) transaction, lock both accounts in ascending `account_id` order (`min(src, dst)` before `max(src, dst)`). Verify `src.balance >= amount`, update both balances, and insert balanced `DEBIT` and `CREDIT` ledger rows.\n3. **Outbox CDC:** Debezium streams committed ledger rows to Kafka so downstream read replicas and ClickHouse power alerts and monthly PDF statements without slowing OLTP writes.\n\n4. **Scaling, Hot Treasury Accounts & Cross-Bank Wires:**\n• **Hot Settlement Account Sharding:** If a major merchant or platform fee account receives 50k transfers/sec, split it into 64 virtual sub-accounts (`fee#00..#63`) summed on read to remove single-row lock contention.\n• **Daily Balance Checkpoints:** Store daily closing balance snapshots + hash chains so querying a balance stays `O(1)` instead of summing 10 years of entries.\n• **Inter-Bank Wires (ACH/SWIFT):** Model external bank transfers as a 2-step state machine (`PENDING_OUTBOUND_HOLD` -> Clearing Settlement -> `FINALIZED` or `REVERSED`).",
      mentalModel:
        "Money in a ledger obeys conservation like physics: you never erase a balance number—you append `(-$100 Alice, +$100 Bob)` inside a sealed vault transaction. If Apple's merchant account gets 50,000 payments/sec, split it across 64 sub-drawers (`apple#00..#63`) so transactions run in parallel.",
      hldNetworkFlow: {
        title: "Core Banking Transaction, Fraud & Immutable Double-Entry Ledger",
        subtitle: "Auth & Idempotency -> Fraud Check -> Deadlock-Free Ledger TX -> Outbox Statement/Alerts",
        scenario: "Alice transfers $500 to Bob with strict conservation, fraud screening, and zero data loss",
        nodes: [
          { id: "client", name: "Banking App / Wire API", category: "client", icon: "🏦", role: "Submits signed idempotent transfer", tech: "mTLS + HTTPS" },
          { id: "gw", name: "Edge API + Idempotency", category: "gateway", icon: "🚪", role: "Dedupes transfer_id", tech: "Envoy + PG Key" },
          { id: "tx", name: "Transfer Orchestrator", category: "compute", icon: "⚙️", role: "Fraud screen + canonical lock order", tech: "Java / Go" },
          { id: "ledger", name: "Distributed Ledger DB", category: "database", icon: "📚", role: "3-AZ Paxos/Raft RPO=0 Ledger", tech: "CockroachDB / Postgres" },
          { id: "kafka", name: "Ledger Event Stream", category: "queue", icon: "📨", role: "Feeds Statements, AML, Notifications", tech: "Debezium CDC -> Kafka" }
        ],
        connections: [
          { id: "c1", from: "client", to: "gw", label: "POST /transfers (Idempotency-Key)", protocol: "mTLS", step: 1 },
          { id: "c2", from: "gw", to: "tx", label: "Route authorized request", protocol: "gRPC", step: 2 },
          { id: "c3", from: "tx", to: "ledger", label: "Atomic DEBIT/CREDIT TX (sorted IDs)", protocol: "ACID SQL", step: 3, highlight: true },
          { id: "c4", from: "ledger", to: "kafka", label: "Emit LedgerCommitted via Outbox/CDC", protocol: "Kafka", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Idempotency & AML/Fraud Pre-Check", action: "Validate unique `idempotency_key`; screen velocity/AML rules synchronously within 15ms", connectionId: "c1", fromNodeId: "client", toNodeId: "gw" },
          { step: 2, title: "Canonical Ordered ACID Transaction", action: "Lock `min(src,dst)` then `max(src,dst)`; assert `balance >= amount`; insert immutable DEBIT & CREDIT ledger rows + update cached balances", connectionId: "c3", fromNodeId: "tx", toNodeId: "ledger" },
          { step: 3, title: "Outbox CDC -> Statements & Alerts", action: "Debezium publishes committed journal entry to Push Alerts, Data Warehouse, and Partner Settlement", connectionId: "c4", fromNodeId: "ledger", toNodeId: "kafka" }
        ]
      },
      flowDiagram: {
        title: "18-Point Core Banking Ledger Pillars",
        subtitle: "RPO=0 Consensus -> Canonical Lock Order -> Sharded Hot Accounts -> Snapshots + Checksums",
        steps: [
          { step: 1, title: "Zero Data Loss (`RPO = 0`)", desc: "Synchronous 3-AZ quorum (`Raft`/`Paxos` via Spanner/CockroachDB or PG Sync Replication)", icon: "🛡️", highlight: true },
          { step: 2, title: "Deadlock-Free Dual Locks", desc: "Lock source & destination rows strictly in ascending `account_id` order (`A -> B`)", icon: "🔒" },
          { step: 3, title: "Hot Settlement Account Sharding", desc: "Partition busy platform settlement accounts into `N` virtual sub-accounts to remove single-row bottlenecks", icon: "⚡" },
          { step: 4, title: "Daily Balance Checkpoints", desc: "Checkpoint daily closing balances + cryptographic hash chains so querying balance stays O(1), not summing 10 years of rows!", icon: "📚" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Deadlock-Free Balance Transfer Check inside PostgreSQL:
BEGIN ISOLATION LEVEL SERIALIZABLE;
-- Lock BOTH accounts in canonical ID order to guarantee ZERO deadlocks!
SELECT balance FROM accounts WHERE account_id IN (:src, :dst) ORDER BY account_id FOR UPDATE;
-- Verify :src balance >= :amount (CHECK constraint balance >= 0 enforces invariant as final net!)
UPDATE accounts SET balance = balance - :amount WHERE account_id = :src;
UPDATE accounts SET balance = balance + :amount WHERE account_id = :dst;
INSERT INTO ledger_entries(tx_id, account_id, amount) VALUES (:tx, :src, -:amount), (:tx, :dst, :amount);
COMMIT;`,
        explanation:
          "Adding a DB constraint `CHECK (balance >= 0)` + ascending `ORDER BY account_id FOR UPDATE` gives unbreakable safety at the storage engine level."
      },
      tradeoffs:
        "• **Synchronous 3-AZ Quorum (`RPO = 0`):** Guarantees zero lost money during a datacenter outage, adding ~2–10ms cross-AZ consensus latency per commit.\n• **Sub-Account Sharding:** Eliminates single-row bottlenecks on busy treasury/fee accounts, at the cost of aggregating the `N` sub-buckets when reading total account balance.",
      usedInProduction:
        "TigerBeetle, Formance, Modern Treasury, Nubank, and Stripe's internal financial ledger.",
      importantTakeaways: [
        "Use **Append-Only Double-Entry Ledgers** (`SUM == 0`), **integer minor units**, and **Sub-Account Sharding** for busy treasury/fee accounts.",
        "Always handle external inter-bank settlements asynchronously via **Pending Holds + Clearing Reconciliation**."
      ],
      followUpQuestions: [
        {
          "question": "Why do systems like **TigerBeetle** keep hot double-entry ledgers strictly integer-only & append-only?",
          "answer": "Eliminating floating-point rounding drift and in-place row mutations guarantees mathematically auditable financial proofs (`Assets = Liabilities + Equity`) and deterministic binary consensus replication."
        },
        {
          "question": "How do you run historical monthly statement exports without hurting live transfer OLTP latency?",
          "answer": "Replicate committed ledger events asynchronously via **Debezium CDC -> Kafka** into dedicated read replicas / ClickHouse analytical stores powering statements and regulatory CSVs."
        }
      ],
      relatedTopics: [
        { title: "Design Payment Gateway (Stripe/Razorpay)", id: "sd-hld-case-16" },
        { title: "ACID vs BASE & RPO/RTO", id: "sd-sec-rel-2" }
      ]
    }
  },
  {
    id: "sd-hld-case-23",
    question: "Design an **Inventory Management System (Multi-Warehouse Retail & Omnichannel)** (Available-to-Promise `ATP`, Soft vs Hard Reservations, Hot SKU Partitioning & Cycle Reconciliation)",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A multi-warehouse inventory engine that serves fast approximate stock status from Redis, prevents overselling with split-bucket conditional SQL updates, and reconciles physical shelf shrinkage via an event-sourced stock ledger.",
      whyItExists:
        "Retail inventory spans regional warehouses and shifts continuously through checkouts, restocks, returns, and damaged-item scans. Serving millions of product views while preventing overselling on viral flash drops requires isolating fast storefront reads from contention-free atomic reservations.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Regional Available-to-Promise (`ATP`) lookups, nearest-warehouse routing, soft checkout holds vs hard warehouse allocations, and physical barcode cycle-count reconciliation.\n• **Stock Formula:** Track four states per `(sku_id, warehouse_id)`: `OnHand = Available + Reserved + Damaged`, where `ATP = Available - SafetyBuffer`.\n\n2. **Core APIs & Database Selection:**\n• **Storefront ATP Cache (Redis):** Holds fast approximate status (`IN_STOCK / LOW_STOCK / OUT_OF_STOCK`) synced asynchronously via Debezium CDC.\n• **Sharded PostgreSQL (`inventory_buckets` + `stock_ledger`):** Splits hot SKUs into `K` virtual buckets (`bucket_id 0..19`) and records an append-only audit log of every `+500 RECEIPT`, `-2 RESERVED`, and `-1 DAMAGED` event.\n\n3. **Step-by-Step Request Flow (Browse -> Split Reserve -> Fulfill):**\n1. **Fast Browse Read:** Product pages read approximate regional ATP from Redis without touching SQL.\n2. **Fulfillment Routing & Split-Bucket Reserve:** At checkout, the Fulfillment Router selects the nearest warehouse with stock. The Inventory Service runs an atomic conditional update on a random bucket (`UPDATE inventory_buckets SET available_qty = available_qty - :qty, reserved_qty = reserved_qty + :qty WHERE ... AND bucket_id = :random AND available_qty >= :qty`), retrying another bucket if that one drained.\n3. **Expiry & WMS Pick/Pack:** Unpaid soft holds expire after 10 minutes via a delayed queue/sweeper; paid orders transition to `HARD_ALLOCATED` and trigger warehouse pick-and-pack via Kafka.\n\n4. **Scaling, Hot SKUs & Physical Shrinkage:**\n• **20x Flash Concurrency:** Splitting 1,000 consoles across 20 buckets of 50 units lets 20 database transactions commit in parallel instead of queuing behind one row lock, while a background worker rebalances unevenly drained buckets.\n• **Damaged-Item Re-Sourcing:** If a warehouse picker marks the last unit damaged, a `StockAdjusted(-1)` WMS event automatically re-sources the order to the next nearest warehouse.",
      mentalModel:
        "A warehouse isn't one number—it is four buckets (`Available`, `Reserved`, `Picked`, `Damaged`). When 10,000 shoppers chase 1,000 consoles in Warehouse #1, divide them across 20 checkout drawers of 50 units each so 20 buyers check out concurrently.",
      hldNetworkFlow: {
        title: "Multi-Warehouse Inventory ATP, Reservation & Reconciliation Flow",
        subtitle: "Storefront Cache Read -> Split-Bucket Reservation Engine -> Postgres Stock Ledger -> Warehouse WMS Events",
        scenario: "Omnichannel order routes to nearest warehouse with stock and prevents oversell",
        nodes: [
          { id: "store", name: "Product Detail / Search", category: "client", icon: "🛍️", role: "Reads fast ATP availability", tech: "Redis + CDN" },
          { id: "router", name: "Fulfillment Routing Svc", category: "compute", icon: "🧭", role: "Picks closest warehouse w/ stock", tech: "Stateless gRPC" },
          { id: "inv", name: "Inventory Reservation Svc", category: "compute", icon: "⚙️", role: "Split-bucket CAS & TTL holds", tech: "Spring Boot" },
          { id: "pg", name: "Stock Balance + Movement Log", category: "database", icon: "🗄️", role: "(sku, warehouse, bucket_id) SQL", tech: "Sharded Postgres" },
          { id: "kafka", name: "WMS & Reservation Expiry Bus", category: "queue", icon: "📨", role: "Pick/pack, restock & sync ATP cache", tech: "Kafka + Debezium" }
        ],
        connections: [
          { id: "c1", from: "store", to: "router", label: "Check regional ATP for SKU", protocol: "Redis", step: 1 },
          { id: "c2", from: "router", to: "inv", label: "Reserve qty at Warehouse #4", protocol: "gRPC", step: 2, highlight: true },
          { id: "c3", from: "inv", to: "pg", label: "Atomic UPDATE bucket_id + append stock_ledger", protocol: "ACID SQL", step: 3 },
          { id: "c4", from: "pg", to: "kafka", label: "Update Storefront Redis ATP + Trigger WMS Pick", protocol: "Debezium->Kafka", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Fast Approximate Storefront Read", action: "Redis caches `IN_STOCK / LOW_STOCK / OUT_OF_STOCK` per warehouse region asynchronously via Debezium CDC", connectionId: "c1", fromNodeId: "store", toNodeId: "router" },
          { step: 2, title: "Split-Bucket Atomic Reservation", action: "Randomly hashes request to 1 of K inventory buckets (rebalancing/falling back across neighbors if bucket 0 empties)", connectionId: "c3", fromNodeId: "inv", toNodeId: "pg" },
          { step: 3, title: "WMS Pick/Pack & TTL Expiry Sweeper", action: "Unpaid soft holds expire after 10 min returning stock to `available`; paid orders convert to `HARD_ALLOCATED` -> warehouse ship", connectionId: "c4", fromNodeId: "pg", toNodeId: "kafka" }
        ]
      },
      flowDiagram: {
        title: "18-Point Inventory Management Pillars",
        subtitle: "Available-to-Promise Math -> Split Hot-SKU Shards -> Idempotent Restock -> Cycle Reconciliation",
        steps: [
          { step: 1, title: "ATP & Safety Stock Buffer", desc: "Subtract safety buffer on high-shrink items so storefronts flip 'Out of Stock' cleanly before warehouse counts hit 0", icon: "📦" },
          { step: 2, title: "Hot-SKU Row Splitting", desc: "Split viral SKUs into 16–32 virtual buckets (`bucket_id`) eliminating single-row Postgres lock contention", icon: "🔥", highlight: true },
          { step: 3, title: "Event-Sourced Stock Ledger", desc: "Record every `+500 RECEIPT`, `-2 RESERVED`, `-2 SHIPPED`, `-1 DAMAGED` move for full warehouse audit", icon: "🧾" },
          { step: 4, title: "Cycle Count Reconciliation", desc: "WMS scanner discrepancies emit adjustment ledger events keeping digital ATP aligned with physical shelves", icon: "⚖️" }
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Split-Bucket Hot SKU Atomic Reservation (Kills Row Lock Contention Under Flash Traffic!):
UPDATE inventory_buckets
SET available_qty = available_qty - :qty,
    reserved_qty  = reserved_qty  + :qty
WHERE sku_id = :sku AND warehouse_id = :wh AND bucket_id = :random_bucket
  AND available_qty >= :qty
RETURNING available_qty;
-- If 0 rows returned on random_bucket (e.g. uneven drain), retry next bucket [0..K-1]!`,
        explanation:
          "Splitting 1,000 units of a flash-sale SKU into 20 buckets of 50 units boosts DB commit concurrency by 20x under `READ COMMITTED` without losing strong ACID guarantees."
      },
      tradeoffs:
        "• **Split-Bucket Inventory:** Boosts flash-sale DB write throughput by 20x–32x without losing ACID safety, but requires fallback bucket retries and periodic background rebalancing when buckets drain unevenly.\n• **Safety Stock Buffers:** Subtracting a buffer hides the last few units on high-shrink items to prevent overselling, though it may mark an item Out of Stock slightly early.",
      usedInProduction:
        "Shopify, Amazon Inventory Systems, Walmart Omnichannel WMS, and Flipkart.",
      importantTakeaways: [
        "Store **Read-Only Approximate ATP in Redis** for browsing (`99%` of clicks) and **ACID Conditional Updates in SQL** ONLY at reservation.",
        "Use **Bucket/Sub-Row Splitting** to eliminate hot-row lock queues on popular SKUs."
      ],
      followUpQuestions: [
        {
          "question": "How do you fulfill a single customer cart containing 2 items sitting in DIFFERENT warehouses cleanly?",
          "answer": "The **Fulfillment Optimizer** scores split-shipment cost vs nearest single-warehouse match, creating 1 parent `Order` split into 2 independent child `FulfillmentShipments` tracking each warehouse individually."
        },
        {
          "question": "What happens if physical warehouse pickers mark an item damaged when stock says `1 remaining`?",
          "answer": "Emit a `StockAdjusted(-1, DAMAGED)` WMS event triggering automatic order **re-sourcing** to the next nearest warehouse before escalating to backorder/refund notification."
        }
      ],
      relatedTopics: [
        { title: "Design Amazon E-Commerce HLD", id: "sd-hld-case-15" },
        { title: "Design Flash Sale System", id: "sd-hld-case-5" }
      ]
    }
  },
  {
    id: "sd-hld-case-24",
    question: "Design a **Distributed Logging & Monitoring Platform (Datadog / ELK)** (Agent Buffering & Backpressure, Kafka Ingestion, Time-Series Metrics Downsampling, Log Indexing & Alert Engine)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "A write-heavy observability pipeline that collects telemetry via bounded DaemonSet agents, buffers incident bursts in Kafka, stores metrics in Gorilla-compressed TSDBs and logs in columnar/search clusters, and evaluates alerts in Flink.",
      whyItExists:
        "During production outages, log volume can spike 10x right when engineers need dashboards most. Relational databases collapse under millions of writes per second, and an overloaded monitoring pipeline must never slow down or crash the application services it observes.",
      whatItIs:
        "1. **Problem, Requirements & Scale:**\n• **Core Features:** Non-blocking host log/metric collection, multi-tenant ingestion quotas, long-term metric downsampling, full-text log search with cold tiering, and real-time alerting.\n• **Scale Math:** 10,000 microservices emitting 2M logs/sec (~86 TB/day raw, compressing to ~17 TB/day with ZSTD) and 5M metric points/sec (shrinking to ~1.37 bytes/sample via Gorilla delta-of-delta timestamp and XOR float compression).\n\n2. **Core APIs & Dual Storage Selection:**\n• **Host DaemonSet Agent (FluentBit / OTel Collector):** Tails container `stdout` out-of-process with bounded ring-buffer caps so monitoring outages never crash app pods.\n• **Metrics TSDB (Mimir / ClickHouse):** Stores numeric time series with hierarchical rollups (`1s` raw for 7d -> `1m` for 30d -> `1h` for 1yr) for fast multi-year dashboards.\n• **Log Store (ClickHouse ZSTD or Elasticsearch):** Time-partitioned daily indices with Hot-Warm-Cold tiering (NVMe SSD 3 days -> HDD 14 days -> S3 Parquet 90+ days).\n\n3. **Step-by-Step Request Flow (Agent -> Kafka -> Dual Stores & Alerts):**\n1. **Bounded Collection:** Host agents batch and compress telemetry (`zstd/gzip`), dropping low-priority `DEBUG` logs first if local ring buffers fill up.\n2. **Quota Gate & Kafka Buffer:** The Ingest Gateway enforces per-tenant byte and tag-cardinality limits, then partitions streams by `(tenant_id, service)` into Kafka to absorb deploy or crash storms.\n3. **Split Storage & Streaming Alerts:** Metrics workers write and downsample series in the TSDB; log indexers batch-write into daily shards; Apache Flink evaluates sliding-window SLO rules (requiring sustained breaches and cooldown hysteresis before paging on-call).\n\n4. **Scaling, Cardinality Caps & Tail Sampling:**\n• **High-Cardinality Protection:** Block unbounded tags (like `userId` or `requestId`) at ingestion so millions of unique label combinations never OOM the TSDB.\n• **Tail-Based Trace Sampling:** Route all spans of a `traceId` to the same OTel Collector via consistent hashing so collectors buffer ~15s and keep 100% of error/slow traces while sampling 1% of healthy 200 OKs.",
      mentalModel:
        "Observability must behave like an airplane's black box and smoke detector: never steal fuel from the engines (bounded DaemonSet buffers drop debug noise instead of stalling apps), absorb crash bursts in Kafka, pack numbers tightly in a TSDB, and archive older logs to cheap S3.",
      hldNetworkFlow: {
        title: "Datadog / ELK Telemetry Ingestion, Dual Storage & Alerting Pipeline",
        subtitle: "DaemonSet Agent -> Stateless Ingest -> Kafka -> TSDB Metrics + Log Search Cluster + Flink Alerts",
        scenario: "10,000 microservices emit 2M logs/sec & 5M metric points/sec during a production incident",
        nodes: [
          { id: "agent", name: "Host DaemonSet Collector", category: "client", icon: "📡", role: "Tails stdout + ring-buffer caps", tech: "FluentBit / OTel Agent" },
          { id: "ingest", name: "Telemetry Ingest Gateway", category: "gateway", icon: "🚪", role: "Auth, quota enforce & batch gzip", tech: "Envoy + Go Ingest" },
          { id: "kafka", name: "Buffered Telemetry Bus", category: "queue", icon: "📨", role: "Absorbs 10x incident log storms", tech: "Kafka" },
          { id: "tsdb", name: "Metrics TSDB + Rollup", category: "database", icon: "📈", role: "Gorilla-compressed time series", tech: "Mimir / ClickHouse" },
          { id: "logs", name: "Log Search Index + S3 Cold", category: "storage", icon: "🔍", role: "Hot SSD 7d -> S3 Cold 90d", tech: "Elasticsearch / OpenSearch" },
          { id: "alert", name: "Streaming Alert Engine", category: "compute", icon: "🚨", role: "Flink sliding rules + PagerDuty", tech: "Flink + Redis State" }
        ],
        connections: [
          { id: "c1", from: "agent", to: "ingest", label: "Batch zstd/gzip protobuf streams", protocol: "gRPC", step: 1 },
          { id: "c2", from: "ingest", to: "kafka", label: "Partition by tenant_id + telemetry_type", protocol: "Kafka", step: 2 },
          { id: "c3", from: "kafka", to: "tsdb", label: "Store + Downsample metrics", protocol: "Stream", step: 3, highlight: true },
          { id: "c4", from: "kafka", to: "alert", label: "Evaluate 5-min error SLO windows", protocol: "Flink", step: 4 }
        ],
        flowSteps: [
          { step: 1, title: "Non-Blocking Edge Collection", action: "Agent batches logs asynchronously from container stdout/disk, capping disk buffer and sampling/dropping lowest-priority DEBUG logs if Kafka backs up", connectionId: "c1", fromNodeId: "agent", toNodeId: "ingest" },
          { step: 2, title: "Per-Tenant Ingestion Quotas & Kafka", action: "Gateway enforces per-tenant byte/cardinality quotas so 1 noisy tenant's `while(true) log()` loop cannot drop other tenants' alerts!", connectionId: "c2", fromNodeId: "ingest", toNodeId: "kafka" },
          { step: 3, title: "Split Storage & Real-Time Alerts", action: "Metrics flow into Gorilla-compressed TSDB (`1s->1m->1h` rollups); Logs batch-index into daily shards tiering SSD -> S3; Flink triggers PagerDuty webhooks", connectionId: "c3", fromNodeId: "kafka", toNodeId: "tsdb" }
        ]
      },
      flowDiagram: {
        title: "18-Point Logging & Monitoring Architecture Pillars",
        subtitle: "2M Events/s Capacity -> Noisy Neighbor Quotas -> TSDB Rollups -> Hot/Warm/Cold ILM",
        steps: [
          { step: 1, title: "Scale & Compression Math", desc: "2M logs/s * 500B = 1 GB/s raw (~86 TB/day); ZSTD compresses logs ~5x -> ~17 TB/day; Gorilla cuts metrics to ~1.5 bytes/sample!", icon: "🧮", highlight: true },
          { step: 2, title: "Time-Partitioned ILM Tiers", desc: "Daily Elasticsearch/ClickHouse indices: Hot NVMe (3 days) -> Warm HDD (14 days) -> Frozen S3 Parquet (1 yr)", icon: "❄️" },
          { step: 3, title: "Cardinality Safeguards", desc: "Cap unique `(metric + tags)` series per tenant at ingest so unbounded `userId` tags never crash TSDB RAM", icon: "🛡️" },
          { step: 4, title: "Alert Fatigue Suppression", desc: "Require `for: 3m` sustained breach, hysteresis thresholds & parent-dependency grouping before waking on-call", icon: "🚨" }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Storage Engine Choice by Telemetry Signal:
# 1. Metrics (numeric + timestamp + low-card tags):
#    TSDB (Gorilla delta-of-delta timestamps + XOR float values -> ~1.37 bytes per data point!)
#    + Background Compactor creates 1-minute & 1-hour rollups (min, max, sum, count, t-digest P99)!
# 2. Structured Logs (JSON + traceId + stacktraces):
#    ClickHouse (ZSTD columnar, 5x–10x cheaper than Elasticsearch for analytical logs!) OR OpenSearch (fast full-text grep)!`,
        explanation:
          "Storing 1 year of raw 1-second metrics is hugely wasteful—hierarchical downsampling (`1s` raw for 7d -> `1m` for 30d -> `1h` for 1yr) preserves fast multi-year Grafana dashboards cleanly."
      },
      tradeoffs:
        "• **Elasticsearch vs ClickHouse/Loki:** Elasticsearch delivers fast arbitrary regex and inverted-index text searches at 3–5x higher RAM/storage cost, whereas ClickHouse or Loki indexes only metadata labels + ZSTD blocks to cut observability costs by 70%+.\n• **Non-Blocking Ring Buffers:** Dropping low-priority debug logs during extreme bursts protects production apps, though operators must accept partial debug log loss during massive incidents.",
      usedInProduction:
        "Datadog (Husky), Uber (M3DB + ClickHouse), Grafana LGTM (Loki + Tempo + Mimir), and Cloudflare.",
      importantTakeaways: [
        "Protect the **monitored app FIRST**: agents run out-of-process with bounded buffers + backpressure drop/sampling.",
        "Always implement **Hot-Warm-Cold Time Tiering** (`ILM`), **Per-Tenant Cardinality Caps**, and **Alert Cooldowns**."
      ],
      followUpQuestions: [
        {
          "question": "Why do **OTel Tail-Based Sampling** pipelines require routing all spans of a `traceId` to the SAME Collector?",
          "answer": "You cannot tell whether Span #1 will later result in an HTTP 500 or P99 breach until the whole trace finishes—routing by `ConsistentHash(traceId)` lets collectors buffer ~15s and keep 100% of error/slow traces while sampling 1% of healthy 200 OKs!"
        },
        {
          "question": "How does **Gorilla Time-Series Compression** shrink 100GB of metrics down ~10x?",
          "answer": "Timestamp intervals (`60s, 60s, 60s`) encode via **delta-of-delta** (~1 bit for regular scrapes!) and slowly changing float values use **XOR bit-packing** (~1.37 bytes/point average!)."
        }
      ],
      relatedTopics: [
        { title: "Prometheus, Grafana & ELK Stack", id: "ms-phase1-prom-elk" },
        { title: "B+ Tree vs LSM-Tree Storage Engines", id: "sd-db-extra-1" }
      ]
    }
  }
];
