/**
 * Proper API purpose & endpoint-by-endpoint analysis for all 27 distributed/persistent
 * System Design problems. Shown directly above raw HTTP/JSON contracts inside A4 so
 * learners clearly understand WHY the API exists before reading payloads.
 */
export const hldApiPurposes: Record<string, string> = {
  "sd-lld-case-1": `**Why This API Exists:** Decouples physical entry/exit gate terminals and mobile apps from PostgreSQL and Redis — enforcing garage auth, rate limits, **idempotent billing**, and **atomic spot invariants** at a single boundary so flaky 4G terminals never double-book spots or double-charge drivers.
• \`POST /v1/garages/{garageId}/tickets\` — Called by entry gate/ANPR camera; atomically reserves a spot and issues a ticket (\`201\`). Uses \`Idempotency-Key\` so camera retries don't reserve two spots; returns \`409\` when full and \`422\` if plate already has an active ticket.
• \`POST /v1/tickets/{ticketId}/checkout\` — Called by exit gate kiosk/app; calculates integer-cent fee, captures payment, releases spot, and returns a 30s signed barrier-open token. Returns \`402\` on card decline (letting UI switch to UPI/Cash) and \`503\` when offline edge fallback activates.`,

  "sd-hld-case-1": `**Why This API Exists:** Separates slow/authenticated link management writes from ultra-fast public redirect reads, hides Base62/KMS/shard internals, and prevents abusive URL schemes or bot scans from hitting storage.
• \`POST /v1/urls\` — Called by web/app/API clients to create short links; validates scheme (\`400\`), enforces quota (\`429\`), checks custom alias uniqueness (\`409\`), and creates idempotently.
• \`GET /{shortCode}\` — Public redirect hot path; intentionally returns **\`302 Found\`** (not \`301\`) so requests still hit expiration checks and async click analytics. Fast-rejects nonexistent codes via Bloom Filter (\`404\`) or expired links (\`410\`).
• \`GET /v1/urls?cursor=...\` — User link dashboard using **cursor pagination** (\`O(log N)\` index seek) instead of slow \`OFFSET\` scans.`,

  "sd-hld-case-2": `**Why This API Exists:** Provides a sub-millisecond **internal decision boundary** between Envoy/API Gateways and Redis Cluster so services ask *"allow or throttle?"* without embedding Lua scripts or Redis slot routing inside every microservice.
• \`POST /v1/ratelimit/check\` — Called per incoming request (gRPC preferred); atomically refills & consumes tokens via Redis Lua and emits standard \`X-RateLimit-*\` / \`Retry-After\` headers (\`200\` allow vs \`429\` throttle vs \`503\` fail-closed OTP mode).
• \`PUT /v1/admin/rules/{ruleId}\` — Control-plane API for ops/SRE to update burst/refill quotas dynamically with zero gateway redeploys.`,

  "sd-hld-case-4": `**Why This API Exists:** Keeps multi-gigabyte video bytes **off application servers** by issuing signed edge URLs and serving lightweight HLS manifests — separating control-plane metadata from Tbps CDN media egress.
• \`POST /v1/videos/init-upload\` — Negotiates resumable \`tus\` / multipart upload directly to regional edge ingest; enforces max size (\`413\`) and creator quota (\`429\`).
• \`GET /v1/videos/{videoId}/manifest.m3u8\` — Returns ABR quality ladder (\`360p–4K\`) with short-lived signed CDN cookies (\`403\` when expired, \`404\` on takedown).
• \`POST /v1/videos/{videoId}/watch-progress\` — Lightweight telemetry heartbeat powering resume-watching and QoE stall monitoring (\`204\`).`,

  "sd-hld-case-5": `**Why This API Exists:** Absorbs 250K RPS flash stampedes **outside PostgreSQL** using a 2-phase reserve-then-pay contract, separating queue/stock gating from actual payment capture.
• \`POST /v1/flash-sales/{saleId}/reserve\` — Bot-gated admission endpoint returning **\`202 Accepted\`** once Redis Lua soft-reserves 1 unit (5-min lease); rejects sold-out SKUs (\`409\`) and per-user limit abusers (\`422\`) in RAM.
• \`POST /v1/orders/{reservationId}/pay\` — Idempotent payment commit converting a soft lease into a real order (\`200\`), or cleanly rejecting expired leases (\`410 Gone\`).`,

  "sd-hld-case-6": `**Why This API Exists:** Separates **high-frequency ephemeral GPS streams** (250K–500K/s) from **strict transactional ride matching** so driver pings never touch PostgreSQL while ride assignment remains double-assign-proof.
• \`PUT /v1/drivers/me/location\` — Idempotent latest-coordinate overwrite (WebSocket binary frame preferred) updating Redis Geo/H3 RAM; rate-limited against buggy app loops (\`429\`).
• \`POST /v1/rides/request\` — Returns \`202 MATCHING\` while dispatch matches asynchronously; rejects stale surge quotes (\`409\`) so riders are never silently overcharged.
• \`POST /v1/rides/{rideId}/driver-offer/{offerId}/accept\` — Atomic CAS claim where only the first driver wins (\`200\`) and losing drivers immediately receive \`409 OFFER_TAKEN_OR_EXPIRED\`.`,

  "sd-hld-case-7": `**Why This API Exists:** Shields timeline storage and social graphs behind a uniform cursor-paginated feed contract that hides hybrid push/pull assembly and gracefully degrades when ranking or caches stumble.
• \`POST /v1/tweets\` — Validates length (\`400\`), applies anti-spam limits (\`429\`), persists Snowflake-ordered tweet, and triggers async fan-out (\`201\`).
• \`GET /v1/timeline/home?cursor=...\` — Cursor-paginated feed read supporting \`ETag\` / \`304 Not Modified\` to save mobile bandwidth, and explicit degraded cache fallback (\`503\`) instead of blank screens.`,

  "sd-hld-case-8": `**Why This API Exists:** Standardizes distributed key-value operations, slot redirects, and memory guardrails (normally spoken over RESP3/Memcached binary wire protocol; shown as HTTP for clear semantics).
• \`PUT /v1/cache/{namespace}/{key}\` — Supports conditional \`If-None-Match: *\` distributed lock/NX semantics (\`412\`), protects slab memory via max-value limits (\`413\`), and surfaces OOM policies (\`507\`).
• \`GET /v1/cache/{namespace}/{key}\` — Returns cached value + TTL or explicit slot-owner redirect (\`307\` / Redis \`MOVED\`) during live zero-downtime resharding.`,

  "sd-hld-case-9": `**Why This API Exists:** Separates operator seed submission and safe SSRF-guarded URL intake from asynchronous politeness fetchers and petabyte WARC snapshot queries.
• \`POST /v1/frontier/seeds\` — Validates scheme and blocks RFC1918/metadata IPs (\`400\` SSRF guard) before enqueueing URLs (\`202 Accepted\`).
• \`GET /v1/pages/{urlHash}/snapshot\` — Looks up latest crawl metadata and S3 WARC pointer; surfaces \`robots.txt\` / legal takedowns cleanly (\`451\`).`,

  "sd-hld-case-10": `**Why This API Exists:** Decouples internal microservices (Auth, Orders, Marketing) from unreliable third-party providers (APNs/FCM/Twilio/SES) behind a single priority-aware async contract.
• \`POST /v1/notifications/send\` — Internal mTLS endpoint returning \`202 Accepted\` immediately after enqueuing onto isolated priority topics (\`otp\` vs \`marketing\`), enforcing \`dedupKey\` and user frequency caps (\`429\`).
• \`PUT /v1/users/{userId}/notification-preferences\` — Manages quiet hours and channel opt-outs evaluated before dispatch.`,

  "sd-hld-case-11": `**Why This API Exists:** Combines low-overhead **persistent WebSocket binary frames** (chat text & 1/2/blue ticks) with **REST presigned URLs** (encrypted media blobs) so message servers never parse plaintexts or proxy huge photo bytes.
• \`WS MSG_SEND / SERVER_ACK / DELIVERY_ACK / READ_ACK\` — Gives deterministic 3-state delivery receipts and client-deduped retry safety (\`clientMsgId\`).
• \`POST /v1/media/presign\` — Authenticates device JWT (\`401\`), enforces 100 MB cap (\`413\`), and returns a direct S3 PUT URL for E2EE encrypted media.`,

  "sd-hld-case-12": `**Why This API Exists:** Enforces **multi-tenant workspace RBAC** before every channel write, history read, or full-text search so Tenant A can never leak messages into Tenant B.
• \`POST /v1/workspaces/{workspaceId}/channels/{channelId}/messages\` — Verifies membership (\`403\`), limits burst spam (\`429\`), assigns Snowflake ID, and persists idempotently (\`201\`).
• \`GET /v1/channels/{channelId}/messages?before=...\` — Keyset-paginated reverse history read returning exact \`lastReadMsgId\` watermark for unread badges.
• \`GET /v1/workspaces/{workspaceId}/search\` — Scoped OpenSearch query strictly routed by \`workspaceId\`.`,

  "sd-hld-case-13": `**Why This API Exists:** Keeps heavy photo/reel transcoding completely off request threads via direct-to-S3 uploads and async post publishing while serving viewport-matched CDN feeds.
• \`POST /v1/media/upload-init\` — Validates allowed codecs (\`415\`) and grants short-lived S3 presigned upload URL.
• \`POST /v1/posts\` — Registers metadata immediately (\`201 TRANSCODING_ASYNC\`) so creators don't wait 15 seconds for video processing.
• \`GET /v1/feed?cursor=...\` — Cursor-paginated feed with \`304\` ETag support and automatic chronological fallback if ML ranker times out.`,

  "sd-hld-case-14": `**Why This API Exists:** Coordinates 3 actors (Customer, Restaurant, Rider) through explicit **optimistic state transitions** so concurrent taps, kitchen delays, and payment retries never corrupt order state.
• \`POST /v1/orders\` — Validates live menu prices/zone (\`409\` price changed, \`422\` closed), creates idempotent order (\`201\`), and initiates payment.
• \`POST /v1/orders/{orderId}/transition\` — Internal state-machine guard requiring optimistic \`version\` (\`409\` stale retry) so \`CANCELLED\` and \`PICKED_UP\` can never race.
• \`GET /v1/orders/{orderId}/live-tracking\` — Push-based SSE/WebSocket live ETA and rider GPS stream.`,

  "sd-hld-case-15": `**Why This API Exists:** Isolates high-QPS faceted catalog browsing (OpenSearch/CDN) from strict checkout orchestration (Saga reservation + payment authorization).
• \`GET /v1/search\` — Read-only faceted OpenSearch proxy with graceful cache fallback (\`503\`) during index strain.
• \`POST /v1/checkout/orders\` — Idempotent Saga entry validating stock (\`409\`) and live price (\`422\`) before placing 15-min multi-warehouse soft holds.
• \`GET /v1/orders/{orderId}\` — Canonical customer fulfillment & shipment tracking status.`,

  "sd-hld-case-16": `**Why This API Exists:** Enforces **PCI-DSS isolation** (clients pass opaque vault tokens, never raw PAN/CVV), **mandatory idempotency**, and deterministic processing states for external bank networks.
• \`POST /v1/payments/intents\` — Rejects missing \`Idempotency-Key\` (\`400\`) or payload reuse (\`409\`), distinguishes issuer decline (\`402\`) from ambiguous PSP timeouts (\`503 PROCESSING\` reconciled asynchronously).
• \`POST /v1/payments/{paymentId}/refunds\` — Asynchronous refund ledger entry enforcing \`refund <= captured\` (\`422\`).`,

  "sd-hld-case-17": `**Why This API Exists:** Separates micro-cached read browsing (150K RPS blockbuster seat maps) from serialized atomic seat holds and waiting-room admission gates.
• \`GET /v1/shows/{showId}/seats\` — CDN/Redis 2s micro-cached availability view collapsing origin load 10,000×.
• \`POST /v1/shows/{showId}/holds\` — Enforces per-user seat cap (\`422\`), waiting-room gate (\`429\`), and sorted atomic seat holds (\`409\` conflict).
• \`POST /v1/holds/{holdId}/confirm\` — Converts unexpired hold (\`410 Gone\` if expired) into a signed QR ticket.`,

  "sd-hld-case-18": `**Why This API Exists:** Minimizes wasted upload bandwidth via **chunk-hash deduplication** and prevents silent offline overwrites using **optimistic revision vectors**.
• \`POST /v1/files/upload-session\` — Accepts ordered 4 MB SHA-256 hashes and returns **only missing chunks** needing upload to S3 (checks quota \`507\`).
• \`POST /v1/files/upload-session/{sessionId}/commit\` — Verifies \`baseRevSeq\`; forks \`conflicted copy\` (\`409\`) instead of erasing offline edits.
• \`GET /v1/sync/delta?cursor=...\` — Lightweight incremental device catch-up feed.`,

  "sd-hld-case-19": `**Why This API Exists:** Enforces strict **< 50ms keystroke budgets** with CDN cache headers and **silent graceful degradation** so typing UIs never show red error popups.
• \`GET /v1/autocomplete?prefix=...\` — Length-guarded (\`400\`), aggressively cached (\`max-age=300\`), returning empty array on timeout rather than \`500\`.
• \`POST /v1/telemetry/search-events\` — Sampled fire-and-forget \`202 Accepted\` pipeline feeding Flink/hourly Trie builds.`,

  "sd-hld-case-20": `**Why This API Exists:** Abstracts a complex **two-stage ML ranking funnel** behind a fast cursor feed contract with automatic non-ML degradation headers when GPUs lag.
• \`GET /v1/feed/ranked?cursor=...\` — Returns ranked items + ranking explanation; falls back cleanly to \`X-Feed-Mode: CHRONO_DEGRADED\` if GPU scoring misses its 80ms budget.
• \`POST /v1/feed/feedback\` — Async dwell/hide/click event stream (\`202\`) training online embeddings without blocking scroll.`,

  "sd-hld-case-21": `**Why This API Exists:** Forces stampeding crowds through a **signed admission pass** before they can touch seat or rail-segment lock tables, protecting both fairness and DB uptime.
• \`POST /v1/queue/{eventId}/join\` — Bot-checked waiting room entry returning FIFO position & polling interval (\`202\`).
• \`POST /v1/bookings/hold\` — Strictly verifies \`X-Admission-Token\` (\`401\`), ticket cap (\`422\`), and atomic bitmask segment lock (\`409\`).
• \`POST /v1/bookings/{orderId}/confirm\` — Final idempotent ticket issuance (\`200\`) or expired-hold rejection (\`410\`).`,

  "sd-hld-case-22": `**Why This API Exists:** Enforces **zero-loss double-entry invariants**, integer minor units, mTLS/OAuth authorization, and strict idempotency so retries or bad floats can **never** create or destroy money.
• \`POST /v1/transfers\` — Requires \`Idempotency-Key\`, validates positive integer amount (\`400\`), checks balance (\`422\`) and compliance freeze (\`423 Locked\`), and surfaces retryable serialization conflicts (\`503\`).
• \`GET /v1/accounts/{accountId}/statements?cursor=...\` — Keyset-paginated immutable audit statements.`,

  "sd-hld-case-23": `**Why This API Exists:** Clearly separates **eventually consistent ATP browsing** (high read scale) from **strictly consistent reservation commits** (zero oversell).
• \`GET /v1/inventory/{skuId}/atp\` — Serves 5s-cached Available-to-Promise hints for product pages.
• \`POST /v1/inventory/reservations\` — Atomic soft-hold subtracting from \`on_hand - reserved - safety_buffer\` (\`409 INSUFFICIENT_ATP\`).
• \`POST /v1/inventory/reservations/{reservationId}/commit\` — Converts active soft hold to hard deduction (\`410\` if lease expired).`,

  "sd-hld-case-24": `**Why This API Exists:** Isolates production apps from slow indexing clusters using **Zstd-batched async ingestion** and explicit backpressure codes telling collectors when to buffer locally.
• \`POST /v1/ingest/logs\` — Batched compressed log endpoint (\`413\` >5 MB, \`429\` tenant cap, \`503\` Kafka backpressure signal) returning \`202\` without waiting for indexing.
• \`GET /v1/logs/query\` — Bounds hot query windows (\`400\` >24h) and reports \`scannedBytes\` to curb runaway analytical scans.`,

  "sd-lld-case-5": `**Why This API Exists:** Guarantees **exact integer-cent split invariants** and idempotent group writes so flaky trip Wi-Fi never creates duplicate dinner expenses or penny-drift balances.
• \`POST /v1/groups/{groupId}/expenses\` — Verifies membership (\`403\`), asserts \`SUM(splits) == total\` (\`400\`), distributes remainder cents deterministically, and deduplicates via \`Idempotency-Key\` (\`409\`).
• \`GET /v1/groups/{groupId}/simplified-debts\` — Returns versioned min-cash-flow settlement graph cached in Redis.
• \`POST /v1/groups/{groupId}/settle\` — Records an immutable settlement payment.`,

  "sd-lld-case-14": `**Why This API Exists:** Shields physical fleet schedules behind **overlap-proof database constraints** and frozen dynamic-pricing quotes across pickup/return lifecycles.
• \`GET /v1/stores/{storeId}/available-vehicles\` — Validates date window (\`400\`) and returns OpenSearch-backed catalog + signed price quotes.
• \`POST /v1/reservations\` — Relies on PostgreSQL GiST exclusion constraint to reject racing overlaps (\`409\`) and maintenance cars (\`422\`).
• \`POST /v1/reservations/{reservationId}/return\` — Computes final odometer/late/damage invoice atomically.`,

  "sd-lld-case-16": `**Why This API Exists:** Separates cached multi-city rate search from **pooled per-night atomic room locking** and immutable cancellation-policy snapshots.
• \`GET /v1/hotels/search\` — Geo/rate browse endpoint cached 60s at edge/Redis.
• \`POST /v1/hotels/{hotelId}/reservations\` — Reserves every night in sorted date order (\`409 SOLD_OUT_FOR_DATE\` on any sold-out night) and freezes policy snapshot.
• \`POST /v1/reservations/{reservationId}/cancel\` — Applies frozen snapshot rules cleanly (\`409\` if already checked in).`,
};

/**
 * Short, scannable top-left titles shown inside each API contract box
 * (keeps full explanations cleanly in the API Analysis section above).
 */
export const hldApiCardTitles: Record<string, string[]> = {
  "sd-lld-case-1": ["Book Ticket & Assign Spot", "Checkout, Pay & Open Gate"],
  "sd-hld-case-1": ["Create Short URL", "Redirect Short URL", "List User Links"],
  "sd-hld-case-2": ["Check Rate Limit", "Update Limit Rule"],
  "sd-hld-case-4": ["Init Resumable Upload", "Fetch HLS Manifest", "Save Watch Progress"],
  "sd-hld-case-5": ["Reserve Flash SKU", "Pay & Confirm Order"],
  "sd-hld-case-6": ["Update Driver GPS", "Request a Ride", "Driver Accept Offer"],
  "sd-hld-case-7": ["Publish Tweet", "Load Home Timeline"],
  "sd-hld-case-8": ["Write Cache Entry", "Read Cache Entry"],
  "sd-hld-case-9": ["Submit Seed URLs", "Fetch Page Snapshot"],
  "sd-hld-case-10": ["Send Notification", "Update User Preferences"],
  "sd-hld-case-11": ["Send Chat & Receipts (WS)", "Presign Encrypted Media"],
  "sd-hld-case-12": ["Post Channel Message", "Fetch Channel History", "Search Workspace"],
  "sd-hld-case-13": ["Init Media Upload", "Publish Post / Reel", "Load Home Feed"],
  "sd-hld-case-14": ["Place Food Order", "Transition Order State", "Live Rider Tracking"],
  "sd-hld-case-15": ["Search Catalog", "Checkout & Reserve Stock", "Track Order Status"],
  "sd-hld-case-16": ["Charge Payment Intent", "Issue Refund"],
  "sd-hld-case-17": ["Browse Show Seats", "Hold Selected Seats", "Confirm & Issue Ticket"],
  "sd-hld-case-18": ["Start Chunk Upload", "Commit File Version", "Pull Sync Deltas"],
  "sd-hld-case-19": ["Get Prefix Suggestions", "Log Search Event"],
  "sd-hld-case-20": ["Fetch Ranked Feed", "Send Engagement Signal"],
  "sd-hld-case-21": ["Join Waiting Room", "Hold Seats / Segment", "Confirm Booking"],
  "sd-hld-case-22": ["Execute Transfer", "Fetch Account Statements"],
  "sd-hld-case-23": ["Check Available Stock", "Soft-Reserve Stock", "Commit Reservation"],
  "sd-hld-case-24": ["Ingest Compressed Logs", "Query Trace Logs"],
  "sd-lld-case-5": ["Add Group Expense", "Get Simplified Debts", "Settle Balance"],
  "sd-lld-case-14": ["Search Available Cars", "Reserve Vehicle", "Return & Invoice"],
  "sd-lld-case-16": ["Search Hotels & Rates", "Book Room Nights", "Cancel Reservation"],
};
