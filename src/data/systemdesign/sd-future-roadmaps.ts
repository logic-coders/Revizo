/**
 * Crisp 3-bullet Future Improvements roadmaps across all 37 System Design problems.
 * Preserves every original roadmap idea while breaking single-line sentences into
 * scannable Near-Term / Mid-Term / Long-Term interview talking points.
 */
export const sdFutureRoadmaps: Record<string, string> = {
  "sd-lld-case-1": `• **Near-Term (UX):** Add pre-booked reservation holds with TTL and dynamic grace-period extensions.
• **Mid-Term (IoT & Revenue):** Integrate EV charger occupancy telemetry and dynamic surge pricing per zone.
• **Long-Term (Scale):** Predictive occupancy forecasting and autonomous valet/barrier orchestration.`,

  "sd-lld-case-2": `• **Near-Term (Efficiency):** Destination Dispatch (lobby keypad grouping passengers heading to identical floors).
• **Mid-Term (Intelligence):** Peak-hour AI car staging (pre-positioning idle lifts at ground floor at 9 AM).
• **Long-Term (Ops):** Predictive maintenance alerts from motor vibration/current telemetry.`,

  "sd-hld-case-1": `• **Near-Term (Safety & UX):** Safe-browsing malware scans on write plus instant QR code generation.
• **Mid-Term (Enterprise):** Custom branded enterprise domains with automated TLS cert provisioning.
• **Long-Term (Analytics):** Geo/device cohort funnels and anomaly-based link-abuse auto-takedown.`,

  "sd-hld-case-2": `• **Near-Term (Resilience):** Adaptive concurrency limiting driven dynamically by downstream p99 latency.
• **Mid-Term (Fairness):** Tenant-weighted burst borrowing so idle capacity helps legitimate spikes.
• **Long-Term (Global):** Decentralized eBPF / edge PoP shadow rate counters with sub-second gossip.`,

  "sd-hld-case-4": `• **Near-Term (Bandwidth):** Adopt AV1 codec ladder for top 5% videos (cuts egress ~30–40%).
• **Mid-Term (UX):** AI-generated chapters, captions, and automated scene-preview thumbnails.
• **Long-Term (Scale):** Deeper ISP Open-Connect peering caches and low-latency live CMAF streaming.`,

  "sd-hld-case-5": `• **Near-Term (Security):** Edge bot/CAPTCHA scoring and device fingerprinting before queue entry.
• **Mid-Term (Fairness):** Randomized lottery admission for hyper-viral drops to neutralize fast bots.
• **Long-Term (Scale):** Multi-region active-active flash shards with regional stock quota partitioning.`,

  "sd-hld-case-6": `• **Near-Term (Dispatch):** Batched bipartite matching (every 2s) instead of greedy 1-by-1 matching.
• **Mid-Term (Accuracy):** Traffic-aware ML ETA predictions incorporating real-time road closures.
• **Long-Term (Efficiency):** Dynamic pooled ride routing and driver heat-map repositioning nudges.`,

  "sd-hld-case-7": `• **Near-Term (Relevance):** Two-stage ML ranking pass over top 500 candidate posts instead of pure chronology.
• **Mid-Term (Safety):** Real-time spam/bot suppression and seen-post Bloom deduplication.
• **Long-Term (Scale):** Personalized topic embeddings and low-cost cold-user lazy timeline assembly.`,

  "sd-hld-case-8": `• **Near-Term (Latency):** Client-side L1 near-cache with pub/sub key invalidation tracking.
• **Mid-Term (Cost):** Tiered NVMe/SSD spill-over for warm objects (cuts pure DRAM bill 3–5×).
• **Long-Term (Ops):** Automated hot-key detection with dynamic read-replica scaling and key salting.`,

  "sd-hld-case-9": `• **Near-Term (Coverage):** Headless Chromium worker pool strictly routed for JS-rendered SPAs.
• **Mid-Term (Freshness):** ML change-frequency predictor optimizing recrawl intervals per URL.
• **Long-Term (Efficiency):** Distributed WARC deduplication and near-duplicate LSH clustering at ingest.`,

  "sd-hld-case-10": `• **Near-Term (UX):** Digest batching (group 10 social pings into 1 summary) to reduce alert fatigue.
• **Mid-Term (Engagement):** ML send-time optimization predicting each user's highest-open window.
• **Long-Term (Resilience):** Automated multi-provider SMS/email failover driven by live delivery-rate SLIs.`,

  "sd-hld-case-11": `• **Near-Term (Security):** End-to-End Encryption (Signal Protocol Double Ratchet + Sender Keys for groups).
• **Mid-Term (Sync):** Independent multi-device fan-out tracking active \`deviceIds\` per \`userId\` in Redis.
• **Long-Term (Scale):** Ephemeral voice/video calling over TURN/WebRTC SFU and adaptive bandwidth codecs.`,

  "sd-hld-case-12": `• **Near-Term (Collab):** Huddles powered by WebRTC SFU for instant low-latency voice/screen sharing.
• **Mid-Term (Enterprise):** Slack Connect cross-organization channel federation with isolated RBAC.
• **Long-Term (AI):** Thread summarization and permission-aware semantic workspace search.`,

  "sd-hld-case-13": `• **Near-Term (Discovery):** Reels vector similarity recommendations and audio-trend clustering.
• **Mid-Term (Quality):** Per-viewport adaptive AV1/WebP transcoding saving mobile data and egress.
• **Long-Term (Safety):** Real-time on-upload CSAM/abuse vision classifiers before public fan-out.`,

  "sd-hld-case-14": `• **Near-Term (Efficiency):** Batched multi-order delivery routing maximizing orders per rider per hour.
• **Mid-Term (Accuracy):** Dynamic kitchen prep-time ML models syncing rider arrival with food ready.
• **Long-Term (UX):** Demand-driven cloud-kitchen positioning and weather/surge ETA calibration.`,

  "sd-hld-case-15": `• **Near-Term (Conversion):** 1-click checkout with pre-saved payment intents and address tokens.
• **Mid-Term (Personalization):** Real-time vector search + personalized ML product recommendations.
• **Long-Term (Fulfillment):** Predictive regional warehouse stock pre-positioning before festive peaks.`,

  "sd-hld-case-16": `• **Near-Term (Risk):** Inline ML fraud scoring (<30ms) executed before PSP bank authorization.
• **Mid-Term (Authorization):** Network-tokenization + smart BIN-level PSP retries lifting success rate 2–4%.
• **Long-Term (Global):** Multi-currency automated cross-border settlement and instant merchant payouts.`,

  "sd-hld-case-17": `• **Near-Term (Revenue):** Dynamic seat pricing tied to real-time show velocity and time-to-curtain.
• **Mid-Term (UX):** Group split-pay links holding seats safely while friends complete shares.
• **Long-Term (Scale):** Edge waiting-room automation activated dynamically by per-show spike detectors.`,

  "sd-hld-case-18": `• **Near-Term (Collab):** Operational Transformation / CRDTs for live multi-user collaborative docs.
• **Mid-Term (Storage):** Variable-size content-defined chunking (Rabin fingerprinting) for better dedup.
• **Long-Term (Performance):** Smart offline sync selectively caching only hot/starred files locally.`,

  "sd-hld-case-19": `• **Near-Term (Relevance):** Personalized prefix boosting weighted by user locale and search history.
• **Mid-Term (UX):** Typo-tolerant fuzzy matching via edit-distance / phonetic n-gram fallback.
• **Long-Term (Scale):** Zero-downtime vector/semantic query suggestions for voice & long-tail prompts.`,

  "sd-hld-case-20": `• **Near-Term (Quality):** Diversity re-ranking preventing 5 consecutive posts from the same author.
• **Mid-Term (Freshness):** Exploration slot injection (5% fresh creators) to avoid filter bubbles.
• **Long-Term (Compute):** Quantized INT8 GPU serving and online distillation cutting inference cost.`,

  "sd-hld-case-21": `• **Near-Term (Fairness):** Automated waitlist promotion atomically offering cancelled seats in FIFO order.
• **Mid-Term (Anti-Scalping):** Rotating dynamic QR tickets bound to device keys to defeat screenshots.
• **Long-Term (Scale):** Multi-region event shard pre-warming ahead of announced stadium drops.`,

  "sd-hld-case-22": `• **Near-Term (Compliance):** Real-time AML / sanctions screening integrated inline before posting transfers.
• **Mid-Term (Global):** Cross-border multi-currency FX settlement with locked rate windows.
• **Long-Term (Resilience):** Multi-region Raft/Spanner quorum drills verifying RPO=0 failover quarterly.`,

  "sd-hld-case-23": `• **Near-Term (Accuracy):** Automated cycle-count discrepancy alerts reconciling ERP vs live ledger.
• **Mid-Term (Optimization):** Predictive ML stock rebalancing across regional warehouses pre-season.
• **Long-Term (Fulfillment):** Real-time omnichannel ship-from-store routing minimizing split shipments.`,

  "sd-hld-case-24": `• **Near-Term (Observability):** eBPF zero-instrumentation kernel tracing for automatic service maps.
• **Mid-Term (AI Ops):** Automated log anomaly clustering and root-cause correlation cutting alert noise.
• **Long-Term (Cost):** Dynamic tail-sampling tuning keeping hot NVMe storage strictly inside budget.`,

  "sd-lld-case-5": `• **Near-Term (UX):** Frozen multi-currency FX rates captured at exact expense timestamp.
• **Mid-Term (Automation):** OCR receipt scanning auto-populating line items and uneven tax/tip splits.
• **Long-Term (Payments):** In-app UPI/ACH 1-tap settlement closing balances directly via webhook.`,

  "sd-lld-case-7": `• **Near-Term (Security):** Automatic regex/token PII masking filter scrubbing keys, emails, and cards.
• **Mid-Term (Cost):** Dynamic adaptive sampling throttling repetitive noisy endpoints during floods.
• **Long-Term (Performance):** Lock-free per-thread ring buffers feeding structured OpenTelemetry OTLP.`,

  "sd-lld-case-8": `• **Near-Term (Hit Rate):** W-TinyLFU eviction defending hot keys against sequential cold scans.
• **Mid-Term (Coherence):** Pub/sub cross-node invalidation keeping distributed L1 caches aligned.
• **Long-Term (Memory):** Off-heap slab allocation eliminating JVM GC pause spikes on multi-GB caches.`,

  "sd-lld-case-9": `• **Near-Term (Engagement):** Live win-probability ML ticker recomputed ball-by-ball asynchronously.
• **Mid-Term (Reach):** Localized multi-language commentary fan-out via edge CDN snapshots.
• **Long-Term (Media):** Synchronized low-latency video highlights clipped automatically per wicket/six.`,

  "sd-lld-case-10": `• **Near-Term (UX):** Cardless UPI/QR ATM cash withdrawal eliminating physical skimming risk.
• **Mid-Term (Ops):** Predictive cash-van replenishment driven by branch withdrawal forecasts.
• **Long-Term (Security):** Biometric/anomaly fraud checks with instant automated jam-reversal reconciliation.`,

  "sd-lld-case-11": `• **Near-Term (Access):** E-book / audiobook DRM time-bound licensing sharing the same reservation queue.
• **Mid-Term (Automation):** Self-checkout RFID gates paired with optimistic loan-state guards.
• **Long-Term (Discovery):** Full-text OpenSearch recommendations across inter-library consortium catalogs.`,

  "sd-lld-case-12": `• **Near-Term (UX):** Premove queuing and server-side lag compensation for bullet/blitz games.
• **Mid-Term (Learning):** Interactive puzzle trainer and instant post-game blunder analysis.
• **Long-Term (Broadcast):** Scalable live Stockfish evaluation bars fanned out to 100K+ spectators.`,

  "sd-lld-case-13": `• **Near-Term (Payments):** Touchless QR / NFC mobile checkout alongside physical coins & bills.
• **Mid-Term (Revenue):** Dynamic expiry-based discounting for perishable food/drink slots.
• **Long-Term (Fleet Ops):** IoT stock alerts scheduling optimized route-level restocking.`,

  "sd-lld-case-14": `• **Near-Term (UX):** Keyless Bluetooth/app vehicle unlock after verified KYC and pre-auth capture.
• **Mid-Term (Billing):** Telematics OBD-II mileage/fuel auto-invoicing and harsh-driving risk flags.
• **Long-Term (Fleet):** AI fleet rebalancing pricing one-way rentals to move idle cars automatically.`,

  "sd-lld-case-16": `• **Near-Term (Revenue):** Controlled overbooking (1–2% airline-style) modeled from historical no-shows.
• **Mid-Term (Pricing):** Dynamic ML yield pricing reacting to local events, weather, and competitor rates.
• **Long-Term (UX):** Digital mobile check-in with automated upgrade allocation reducing desk queues.`,

  "sd-lld-case-3": `• **Near-Term (Gameplay):** AI bot opponent powered by Minimax with alpha-beta pruning.
• **Mid-Term (Social):** Live spectator rooms fanned out via lightweight WebSocket channels.
• **Long-Term (Platform):** ELO matchmaking ladder and deterministic move-replay timelines.`,

  "sd-lld-case-4": `• **Near-Term (Engagement):** Custom themed boards, multi-dice power-ups, and DAG cycle validation.
• **Mid-Term (UX):** Deterministic match replay timeline and shareable invite rooms.
• **Long-Term (Scale):** Stateless Redis match state supporting 100K+ concurrent casual lobbies.`,
};
