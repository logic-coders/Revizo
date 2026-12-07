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
        "Split files client-side into **4MB content-addressed blocks** hashed with **SHA-256** (`Content-Defined Chunking` handles mid-file edits cleanly without re-uploading trailing megabytes!). Check chunk hashes against the **Block Metadata API** first (**Deduplication + Delta Sync** skips uploading blocks already stored on **S3**!). Keep file/folder tree hierarchy, version numbers, and share ACLs inside strongly consistent **ACID PostgreSQL/Spanner Metadata DB** (sharded by `workspace_id/user_id`). Push near-instant file-change notifications across linked laptops using **Notification Long-Poll / WebSocket Service + Kafka**, resolving concurrent offline edits via explicit **Last-Writer-Wins + Conflicted Copy Fork** so zero user work is silently lost!",
      whyItExists:
        "Tests bandwidth optimization (`Chunking + Compression + Delta Upload + Global Dedup`) alongside strict metadata consistency (`Postgres`) vs massive binary blob storage (`S3`).",
      whatItIs:
        "Cloud storage and real-time differential multi-device sync engine separating block blobs from relational tree metadata.",
      mentalModel:
        "Don't upload a whole 100MB PowerPoint every time you fix 1 typo on Slide #2: chop the deck into 25 numbered Lego bricks (`4MB SHA-256 blocks`), upload ONLY changed brick #2, and send a tiny updated brick list (`manifest v4`)!",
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
        "**Content-Defined Chunking (Rabin Fingerprinting)** detects shifted byte offsets when inserting 10 bytes at the top of a file (fixed 4MB slicing would miss-align every single subsequent chunk!). Cross-tenant deduplication carries a subtle privacy side-channel probe risk unless scoped per-tenant or combined with Convergent Encryption.",
      usedInProduction:
        "Dropbox (**Magic Pocket** chunk block store), Google Drive, and Git/Restic backup engines.",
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
        "Every keystroke (`'s'`, `'sy'`, `'sys'`) triggers a read-heavy lookup that MUST return the top 5–10 ranked completions within **`< 50ms`**. Never traverse/sort millions of Trie leaves at runtime! Instead, **cache precomputed `Top-10` ranked query arrays right inside each Trie prefix node** (in RAM across **Redis / Trie Servers** sharded by 1–2 letter prefixes `'aa'..'zz'` + **CDN/Browser HTTP Caching**). Never update the serving Trie synchronously on every search click—stream query logs into **Kafka -> Flink/MapReduce Trend Aggregator**, build an **immutable fresh Trie snapshot** offline (every 15m/hourly using time-decay weights), and **atomically hot-swap** serving nodes via Zookeeper/S3!",
      whyItExists:
        "Tests strict **Read/Write Path Decoupling** (`O(1)` precomputed prefix lookup vs batch analytics pipeline), Client-side debouncing, and prefix hot-shard balancing (why `'s'` gets 100x more traffic than `'xz'`).",
      whatItIs:
        "Ultra-low-latency prefix retrieval service backed by an asynchronous streaming frequency-ranking & Trie-rebuild pipeline.",
      mentalModel:
        "A dictionary with the Top-10 most popular searches already penciled on every tab page (`'sys' -> [system design, systemd, system32...]`)—looking it up requires zero runtime sorting!",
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
        "Offline batch Trie rebuild (`15–60m` cadence) serves 99% of cases cleanly without lock contention; overlay a tiny **Real-Time Redis Breaking-News ZSET** merged at API runtime ONLY if breaking news must surface within 10 seconds.",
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
        "Unlike pure reverse-chronological Twitter feeds, modern **Ranked News Feeds** run a multi-stage **Retrieval -> ML Ranking -> Hydration** pipeline per feed load: **(1) Candidate Retrieval**: pull ~1,000 candidates combining **Push-Cached Friend Activity** (Redis), **Pull-Merged Influencer/Group Posts**, and **Vector/Trending Out-of-Network Content**; **(2) Seen-Post Bloom Filter**: strip already-viewed posts; **(3) Heavyweight ML Ranker (Two-Tower / GBDT + Feature Store in Redis)** scoring `P(like)`, `P(comment)`, `P(dwell_time)` alongside diversity/freshness heuristics; **(4) Post Hydration & Pagination Token** returning top 20 rendered cards cleanly under `200ms`!",
      whyItExists:
        "Distinguishes basic chronological Push/Pull timeline assembly from modern **Two-Stage ML Ranking & Feature Store** architectures.",
      whatItIs:
        "Real-time personalized candidate funnel combining graph caches, low-latency ML Feature Stores, and cursor pagination.",
      mentalModel:
        "Stage 1 (**Candidate Generator**) grabs 1,000 promising ingredients fast from cheap indexes. Stage 2 (**ML Ranker**) acts as head chef scoring those 1,000 plates precisely using Feature Store signals to plate the top 20.",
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
        "ML ranking introduces compute cost and filter-bubble risks—balance engagement weights with explicit **author diversity caps** (max 2 posts from same creator per page) and chronological fallbacks during outages.",
      usedInProduction:
        "LinkedIn **FollowFeed**, Meta News Feed, TikTok **Monolith**, and X/Twitter open-sourced **Home Mixer**.",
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
        "Solve **10M users hitting '10:00 AM Tatkal / Coldplay Drop'** without melting downstream Postgres: **(1) Edge Virtual Waiting Room**: Queue excess traffic at the edge (Cloudflare Workers / Redis Sorted Set FIFO token queue issuing signed **Booking Pass JWTs** admitting e.g., `2,000 users/sec` steadily into checkout!); **(2) Rail Segment Inventory Modeling** (`A -> B -> C -> D`): represent seat availability across `N-1` hops via compact **Bitmasks** (`001` = Leg A->B booked, Legs B->C & C->D FREE!) so segment intersection checks execute via single bitwise `&` without N² table scans; **(3) Redis Lua Temporary Lock -> Sharded ACID DB Checkout + Async Ticket PDF Generation**.",
      whyItExists:
        "Elevates standard booking designs with **Virtual Waiting Rooms (Thundering Herd Admission Control)** AND **Rail Segment Bitmask Overlap** (unique to IRCTC/Eurostar!).",
      whatItIs:
        "Shock-absorber admission queue + segment bitmask inventory + ACID Saga ticket issuer.",
      mentalModel:
        "Never let 500,000 concert fans rush into one database checkout door at 10:00:00 AM. Put an orderly **velvet-rope queue (`Virtual Waiting Room`)** outside the club letting 2,000 guests in per second, while each train seat tracks its A->B->C->D legs on a 4-bit punch card (`0110`)!",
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
        "If `Payment` fails or times out, explicitly release `segment_bitmap = segment_bitmap & ~req_mask` (only if not re-assigned) or maintain temporary `seat_holds` rows expired cleanly by timeout jobs.",
      usedInProduction:
        "Ticketmaster Queue-it waiting rooms, IRCTC Tatkal partitioned booking shards, and Airline GDS leg-inventory systems.",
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
        "Financial cores enforce **strict ACID conservation of money** (`Sum of all debits == Sum of all credits` at all times): (1) **Append-Only Double-Entry Ledger** (`journal_entries`) + materialized `account_balances` updated inside the same ACID transaction; (2) **Canonical Account Lock Ordering** (`min(fromId, toId)` locked before `max(fromId, toId)`) or **PostgreSQL `SERIALIZABLE` / CockroachDB Spanner** to prevent transfer deadlocks & phantom overdrafts; (3) **Hot Merchant/Fee Sub-Account Sharding** (splitting 1 busy Fee/Settlement account into 32 parallel buckets aggregated on read so global locks don't serialize the entire bank!); (4) **Synchronous Multi-AZ Raft/Paxos Quorum (`RPO = 0`) + Idempotency Keys + Fraud Rules Engine**.",
      whyItExists:
        "Distinguishes generic CRUD balances (`UPDATE balance = balance - 50`) from institutional Core Banking (`Append-only Double-Entry`, **Hot Account Lock Contention**, `Deadlock Ordering`, `RPO=0`).",
      whatItIs:
        "Zero-loss double-entry ledger engine with deadlock-free concurrent transfers, hot-account sharding, and regulatory auditability.",
      mentalModel:
        "Every dollar is conserved like physics: you NEVER erase or overwrite a bank account number—you append `(-$100 Alice, +$100 Bob)` inside an atomic sealed ledger transaction. And if Apple's incoming merchant account gets 50,000 transfers/sec, split it across 64 sub-drawers (`apple#00..#63`) so transactions run 64x parallel!",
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
        "Inter-bank wires (**ACH / SWIFT / NEFT**) cannot share one synchronous ACID DB lock across two distinct banks—model cross-bank transfers as a durable **2-Step Ledger State (`PENDING_OUTBOUND_HOLD` -> Clearing Settlement -> `FINALIZED` or `REVERSED`)**.",
      usedInProduction:
        "**TigerBeetle**, Formance, Modern Treasury, Nubank (Datomic/Kafka), and Stripe's Ledger.",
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
        "Model inventory cleanly across 4 real-time buckets per `(sku_id, warehouse_id)`: **`OnHand = Available + Reserved + Damaged`** (`ATP = Available - SafetyBuffer`). Distinguish **Soft Cart/Checkout Reservations** (short Redis/SQL TTL `10m` preventing overselling without permanently stalling stock) from **Hard Warehouse Allocations** (committed post-payment before pick-and-pack!). Mitigate viral flash SKUs (`PS5` drop) by **Partitioned Inventory Buckets** (`sku#1..sku#32` splitting row contention 32x!), and treat physical shelf counts via an **Event-Sourced Stock Movement Log** + periodic barcode Cycle-Count reconciliation.",
      whyItExists:
        "Tests real warehouse logistics invariants (`ATP`, multi-warehouse nearest-fulfillment routing, hot-row splitting, and physical-vs-digital shrinkage).",
      whatItIs:
        "Multi-warehouse event-sourced inventory engine balancing fast storefront ATP reads with strict zero-oversell reservation mutations.",
      mentalModel:
        "A warehouse isn't one number—it's 4 buckets (`Available`, `Reserved for Paid Checkout`, `Picked/Packing`, `Damaged`). If 10,000 buyers chase 1,000 PS5 consoles in Warehouse #1, divide them across 20 checkout drawers (`50` each) so 20 DB transactions commit concurrently!",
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
        "Bucket splitting adds slight retry logic when one bucket empties before siblings (`rebalance` background worker redistributes remainder periodically cleanly).",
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
        "Handle **millions of telemetry events/sec** cleanly without taking down monitored apps: **(1) Lightweight DaemonSet Agent** (`FluentBit`/`Vector`/`OTel Collector`) tails container `stdout` + scrapes local stats with **ring-buffer disk/memory caps & drop policies** so monitoring outages NEVER crash business pods! **(2) High-Throughput Ingest Tier**: Stateless collector -> **Kafka** partitioned by `(tenant_id, service)` buffering massive deploy/incident log storms. **(3) Dual Storage Engines**: Route structured **Time-Series Metrics** into columnar **TSDB (Prometheus/Mimir/ClickHouse)** with **hierarchical rollups (`1s -> 1m -> 1h` min/max/avg/histograms)** and **Full-Text Logs** into **Elasticsearch / ClickHouse** partitioned by time + hot-warm-cold S3 tiering (`ILM`). **(4) Streaming Alert Evaluator (Flink / Rule Worker)** evaluates sliding-window thresholds continuously with **dedup + Flap/Cooldown dampening**!",
      whyItExists:
        "Classic **Write-Heavy Observability HLD**: explains why relational DBs collapse here, why Metrics (`TSDB + Gorilla delta compression`) and Logs (`Inverted Index` vs `ClickHouse ZSTD columnar`) need separate engines, and how to prevent monitoring storms from DDoS'ing your own ingest pipeline!",
      whatItIs:
        "Multi-tenant write-heavy telemetry ingestion, dual metrics/logs storage tiering, and real-time sliding-window alerting engine.",
      mentalModel:
        "Observability must behave like an airplane **Black Box + Smoke Detector**: never steal jet fuel from the engines (**Zero App Backpressure via DaemonSet ring buffers**), absorb turbulent crash log bursts cleanly via **Kafka**, compress numeric metrics tiny into a **TSDB**, and downsample older data seamlessly to cheap S3!",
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
        "**Elasticsearch** excels at arbitrary full-text inverted regex searches at steep RAM/heap cost (~3–5x storage overhead for inverted indexes), whereas **ClickHouse / Grafana Loki** indexes only metadata labels + streams ZSTD blocks—slashing observability TCO by 70%+!",
      usedInProduction:
        "Datadog (**Husky**), Uber (**M3DB** + ClickHouse), Grafana **LGTM** (Loki + Tempo + Mimir), and Cloudflare.",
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
