import { HLDClarityPatch } from "./hld-clarity-enrichments-part1";

export const hldClarityEnrichmentsPart2: Record<string, HLDClarityPatch> = {
  "sd-lld-case-1": {
    functionalRequirements: [
      "**Multi-Floor & Multi-Gate Entry:** Assign nearest compatible spot (`Motorcycle`, `Compact`, `Large`, `EV`) concurrently across gates.",
      "**Ticket & Fee Calculation:** Issue entry tickets and compute hourly/flat/EV-charging exit fees.",
      "**Live Floor Display:** Show real-time free spot counts per floor and vehicle type.",
    ],
    nonFunctionalRequirements: [
      "**Zero Double-Assigned Spots:** Two gates scanning cars simultaneously must never receive the same spot.",
      "**Sub-100ms Gate Response:** Keep entry/exit barriers snappy even during rush hours.",
      "**Offline Edge Resilience:** Local garage gates must keep operating if cloud internet drops.",
    ],
    components: [
      { name: "IoT Gate Terminal / ANPR", responsibility: "Reads license plate, detects vehicle size, and opens barrier arm." },
      { name: "API Gateway + Load Balancer", responsibility: "Routes multi-garage requests with auth, TLS, and rate limiting." },
      { name: "Parking Allocation Service", responsibility: "Runs spot-finding strategies, ticket issuance, and exit fee billing." },
      { name: "Redis Sorted Set (Free Heaps)", responsibility: "Pops nearest free spot (`ZPOPMIN`) per `(garage, type)` in O(log S) <2ms." },
      { name: "PostgreSQL (`garage_id` Sharded)", responsibility: "Stores durable Tickets, Spots, and Payment records." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST at Gate -> gRPC internal -> Redis `ZPOPMIN` + PostgreSQL ACID.\n\n**Entry & Exit Flow:**\n1. Car arrives at Gate 2 -> ANPR sends `POST /v1/parking/enter`.\n2. Service pops nearest free spot atomically via Redis `ZPOPMIN` and persists `ACTIVE` Ticket in PostgreSQL.\n3. On exit, Service computes fee (Strategy), settles payment, pushes spot back to Redis `ZADD`, and lifts barrier.",
  },

  "sd-lld-case-2": {
    functionalRequirements: [
      "**Hall & Cabin Requests:** Dispatch optimal elevator car for floor buttons (`UP`/`DOWN`) and inside cabin selections.",
      "**Safety & Weight Limits:** Enforce door-interlock safety, overweight alarms, and emergency modes.",
      "**Cloud Fleet Telemetry:** Stream motor health and wait-time analytics to building ops.",
    ],
    nonFunctionalRequirements: [
      "**Deterministic <50ms Local Dispatch:** Hall calls must respond instantaneously even without cloud internet.",
      "**Low Average Wait Time:** Minimize passenger wait & direction reversals via SCAN/LOOK scheduling.",
    ],
    components: [
      { name: "Building Edge Controller", responsibility: "Executes real-time LOOK/SCAN scheduling locally for zero-latency safety." },
      { name: "MQTT / gRPC IoT Gateway", responsibility: "Maintains lightweight persistent telemetry streams from 100K+ cars." },
      { name: "Redis Live Car State", responsibility: "Caches current floor, direction, and load for destination-dispatch kiosks." },
      { name: "Kafka + TimescaleDB", responsibility: "Ingests motor/door telemetry for predictive maintenance alerts." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Local CAN-bus/Edge loop (<10ms) + MQTT/gRPC to Cloud + Kafka.\n\n**Dispatch Flow:**\n1. Passenger presses `Floor 5 UP` -> Edge Controller scores cars moving toward Floor 5 (LOOK algorithm).\n2. Assigns optimal car locally and opens doors on arrival.\n3. Car streams floor & motor telemetry asynchronously via MQTT -> Kafka -> TimescaleDB.",
  },

  "sd-lld-case-3": {
    functionalRequirements: [
      "**N×N Board Moves:** Support arbitrary N×N boards with O(1) win/draw detection per move.",
      "**Matchmaking & Real-Time Play:** Pair players by rating and push opponent moves instantly.",
    ],
    nonFunctionalRequirements: [
      "**O(1) Move Validation:** Never scan the whole N×N board on every move.",
      "**Sub-50ms Turn Push:** Deliver moves over WebSockets without DB round-trips.",
    ],
    components: [
      { name: "L7 Sticky / Hashed Router", responsibility: "Routes both players of a `game_id` to the same authoritative Game Engine pod." },
      { name: "Game Engine Pod", responsibility: "Validates turn ownership and updates row/col/diagonal integer counters in O(1)." },
      { name: "Redis Matchmaking & State", responsibility: "Pairs ELO players via ZSET and checkpoints live board state for failover." },
      { name: "Kafka + PostgreSQL Archive", responsibility: "Persists finished match history and updates leaderboards asynchronously." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Persistent WebSocket (`wss://`) -> Hashed Game Pod -> Redis Checkpoint.\n\n**Move Flow:**\n1. Player X sends `{gameId, row, col}` over WebSocket.\n2. Authoritative pod validates turn, updates `rows[r]`, `cols[c]`, `diag`, `antiDiag` in O(1), and checks `|count| == N`.\n3. Pod checkpoints state to Redis and broadcasts move/win frame to Player O.",
  },

  "sd-lld-case-4": {
    functionalRequirements: [
      "**Configurable Boards & Rules:** Support 100+ squares, custom snakes/ladders, and multi-dice rules.",
      "**Turn-Based Multiplayer:** Enforce strict turn order and server-authoritative dice rolls.",
    ],
    nonFunctionalRequirements: [
      "**Cheat-Proof RNG:** Dice rolls must execute server-side (never trusted from client).",
      "**Real-Time Room Sync:** Broadcast jumps and wins to all room players in <100ms.",
    ],
    components: [
      { name: "WebSocket Game Gateway", responsibility: "Maintains player connections and enforces turn-timeout timers." },
      { name: "Room Engine Service", responsibility: "Rolls CSPRNG dice, applies snake/ladder jump map, and increments `turn_version`." },
      { name: "Redis Room State & Pub/Sub", responsibility: "Stores active room positions and broadcasts moves to room subscribers." },
      { name: "PostgreSQL Match Ledger", responsibility: "Archives finished room outcomes and player rewards." },
    ],
    communicationAndDataFlow:
      "**Protocols:** WebSocket (`wss://`) + Redis Pub/Sub room fanout.\n\n**Turn Flow:**\n1. Active player sends `ROLL_DICE` over WebSocket.\n2. Room Engine rolls CSPRNG `1..6`, applies exact bounce/win and snake/ladder jump, and increments `turn_version`.\n3. Publishes updated board positions via Redis Pub/Sub to all players in the room.",
  },

  "sd-lld-case-5": {
    functionalRequirements: [
      "**Flexible Expense Splits:** Add expenses split Equally, by Exact amounts, or by Percentages.",
      "**Group Balances & Debt Simplification:** Show net `who owes whom` and minimize settlement transfers.",
    ],
    nonFunctionalRequirements: [
      "**Exact Penny Precision:** Use integer minor units (cents/paise) to avoid floating-point drift.",
      "**Fast Group Load (<100ms):** Read precomputed net balances instead of scanning years of receipts.",
    ],
    components: [
      { name: "Expense & Split API", responsibility: "Validates split sums (`sum == total`) using Strategy pattern and integer cents." },
      { name: "Redis Group Balance Cache", responsibility: "Caches simplified min-cash-flow debt graphs per `group_id`." },
      { name: "PostgreSQL (`group_id` Sharded)", responsibility: "Commits expense rows and updates materialized `net_balances` in 1 ACID TX." },
      { name: "Kafka Notification + S3", responsibility: "Sends async expense alerts and stores receipt images on S3/CDN." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST + `Idempotency-Key` -> ACID PostgreSQL -> Redis Cache Invalidation.\n\n**Add Expense Flow:**\n1. User submits expense (`$100`, `EQUAL` among 4 friends) with `Idempotency-Key`.\n2. Service computes exact integer cents split (assigning remainder cent deterministically), writes Expense + updates `net_balances` in PostgreSQL.\n3. Invalidates Redis group cache and emits Kafka alert to group members.",
  },

  "sd-lld-case-7": {
    functionalRequirements: [
      "**Multi-Level Structured Logging:** Support `DEBUG`, `INFO`, `WARN`, `ERROR` with JSON/Pattern formatting.",
      "**Pluggable Sinks:** Route logs simultaneously to Console, Rolling File, and Kafka/HTTP collectors.",
    ],
    nonFunctionalRequirements: [
      "**Non-Blocking App Threads (<100ns):** Business threads must never stall waiting for slow disk/network I/O.",
      "**Backpressure Safety:** Never crash the host JVM with OOM if downstream collectors stall.",
    ],
    components: [
      { name: "Logger Facade + LogLevel Filter", responsibility: "Checks active level atomically (`AtomicReference`) and builds `LogEvent`." },
      { name: "Async Disruptor RingBuffer", responsibility: "Buffers log events lock-free in preallocated RAM slots." },
      { name: "Batched Sink Appenders", responsibility: "Flushes 500-event batches to Rolling File, Console, or FluentBit/Kafka." },
      { name: "Config Watcher (etcd)", responsibility: "Toggles log levels dynamically across pods without restarts." },
    ],
    communicationAndDataFlow:
      "**Protocols:** In-process lock-free RingBuffer -> Batched File/TCP -> Kafka.\n\n**Logging Flow:**\n1. App thread calls `logger.info(...)` -> passes level check -> writes to preallocated RingBuffer slot in nanoseconds.\n2. If buffer is full, backpressure drops `DEBUG/INFO` while preserving `ERROR`.\n3. Background flusher thread formats via `LogFormatter` and writes batches to sinks.",
  },

  "sd-lld-case-8": {
    functionalRequirements: [
      "**O(1) Cache Ops:** Support `get(k)`, `put(k, v, ttl)`, and `delete(k)` with configurable eviction (LRU / LFU).",
      "**Thread-Safe Concurrency:** Handle hundreds of concurrent reader/writer threads safely.",
    ],
    nonFunctionalRequirements: [
      "**Sub-Microsecond Lock Contention:** Stripe locks across independent segments so reads/writes scale across CPU cores.",
      "**Automatic TTL Expiry:** Evict expired keys lazily on read and actively via background timer wheel.",
    ],
    components: [
      { name: "Consistent Hash / Segment Router", responsibility: "Routes keys across 64 independent striped cache segments." },
      { name: "Doubly Linked List + HashMap", responsibility: "Provides O(1) key lookup and O(1) recency/frequency eviction per segment." },
      { name: "W-TinyLFU Admission Filter", responsibility: "Uses Count-Min Sketch to block 1-hit scan queries from evicting hot items." },
      { name: "TTL Wheel & Async Snapshotter", responsibility: "Purges expired entries and writes background recovery snapshots." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Local method / TCP RESP -> Segment Lock -> HashMap + Eviction Policy.\n\n**Get & Put Flow:**\n1. Hash `key` to segment `i` (`hash(key) % 64`) and acquire segment lock.\n2. Check TTL expiry; on `get` hit, promote node (LRU) or increment sketch (LFU).\n3. On capacity full during `put`, evict tail / lowest-frequency victim in O(1).",
  },

  "sd-lld-case-9": {
    functionalRequirements: [
      "**Live Ball-by-Ball Updates:** Scorer enters ball runs, wickets, extras, and commentary.",
      "**Instant Fan Scorecards:** Push live score updates to millions of concurrent cricket fans.",
    ],
    nonFunctionalRequirements: [
      "**Massive Read Fanout (20,000:1):** Survive 10M+ concurrent final-over viewers without DB meltdown.",
      "**Sub-Second Score Push:** Deliver boundary/wicket diffs via SSE/WebSockets + 1s CDN micro-cache.",
    ],
    components: [
      { name: "Scorer Admin API", responsibility: "Accepts authenticated ball-by-ball inputs and updates match state machine." },
      { name: "Redis Match JSON Store", responsibility: "Holds pre-rendered match scorecard JSON for instant O(1) reads." },
      { name: "Kafka Ball-Event Bus", responsibility: "Fans out tiny 200B ball diffs to push gateways and stat aggregators." },
      { name: "Edge CDN (1s Micro-Cache) + SSE", responsibility: "Collapses polling floods to 1 hit/sec and pushes live updates to subscribers." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Scorer HTTPS -> Kafka -> Redis JSON + SSE Push + 1s Edge CDN.\n\n**Ball Update Flow:**\n1. Scorer submits `4 runs` -> Match Engine updates batsman, bowler, and total in PostgreSQL + Redis JSON.\n2. Publishes compact diff event to Kafka -> SSE Edge Gateways push to connected mobile apps.\n3. Polling clients hit 1-second Edge CDN cache, shielding origin completely.",
  },

  "sd-lld-case-10": {
    functionalRequirements: [
      "**Secure Cash Withdrawal & Deposit:** Authenticate card + PIN, check balance, dispense bills, and print receipt.",
      "**Exact Change & Cassette Tracking:** Use greedy/DP denomination matching over $100/$50/$20/$10 cassettes.",
    ],
    nonFunctionalRequirements: [
      "**Strict ACID + Reversal Safety:** Never debit an account if the physical dispenser jams.",
      "**Encrypted Security (HSM):** Validate PIN blocks inside tamper-resistant Hardware Security Modules.",
    ],
    components: [
      { name: "ATM State Machine Terminal", responsibility: "Enforces `IDLE -> CARD_READ -> PIN_OK -> DISPENSE -> RECEIPT` transitions." },
      { name: "HSM PIN Verifier", responsibility: "Validates encrypted ISO-8583 PIN blocks off main app memory." },
      { name: "ATM Switch + Idempotency Gate", responsibility: "Routes transactions via mTLS and prevents double-debit on power/network drops." },
      { name: "Core Ledger DB + Reversal Saga", responsibility: "Holds funds before dispense and commits on sensor ACK (or auto-reverses on jam)." },
    ],
    communicationAndDataFlow:
      "**Protocols:** mTLS ISO-8583 / gRPC -> HSM -> Core Ledger ACID TX.\n\n**Withdrawal Flow:**\n1. User inserts card & PIN -> HSM verifies PIN -> Switch acquires balance `HOLD` in Ledger.\n2. Terminal computes cash notes via Chain of Responsibility (`$100 -> $50 -> $20`) and activates dispenser.\n3. IR cash-out sensor sends ACK -> Ledger finalizes debit; on jam, Reversal Saga restores funds.",
  },

  "sd-lld-case-11": {
    functionalRequirements: [
      "**Catalog Search & Reservation:** Search books by title, author, ISBN, or subject and reserve copies.",
      "**Checkout, Return & Fines:** Track physical barcode loans (`BookItem`), enforce max-loan quotas, and compute late fees.",
    ],
    nonFunctionalRequirements: [
      "**Zero Double-Loaned Physical Copies:** Two kiosks scanning the same book barcode must serialize safely.",
      "**Fast Catalog Search:** Support instant typo-tolerant filtering across millions of titles.",
    ],
    components: [
      { name: "Elasticsearch Catalog Index", responsibility: "Serves fast title/author/ISBN/subject search queries." },
      { name: "Circulation Service", responsibility: "Enforces member quota (e.g., max 5 books) and computes late fines." },
      { name: "PostgreSQL (`branch_id` Sharded)", responsibility: "Locks exact `BookItem` barcode row atomically during checkout/return." },
      { name: "Kafka Waitlist Notifier", responsibility: "Alerts the next waitlisted member immediately when a reserved book is returned." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST -> Elasticsearch reads -> PostgreSQL barcode lock -> Kafka alert.\n\n**Checkout & Return Flow:**\n1. Member searches Elasticsearch -> scans physical `BookItem` barcode at kiosk.\n2. Circulation Service locks `BookItem` in PostgreSQL (`status = AVAILABLE -> LOANED`), increments member loan count.\n3. On return, computes overdue fine and emits Kafka event if a waitlist reservation exists.",
  },

  "sd-lld-case-12": {
    functionalRequirements: [
      "**Full Chess Rules:** Enforce legal piece movements, castling, en passant, promotion, check, and checkmate.",
      "**Authoritative Match Clocks:** Track millisecond bullet/blitz clocks cleanly on the server.",
    ],
    nonFunctionalRequirements: [
      "**Sub-30ms Move & Clock Sync:** Prevent lag-induced flag losses via regional WebSocket routing.",
      "**Spectator Isolation:** 100K tournament spectators must never slow down the two players.",
    ],
    components: [
      { name: "Regional WebSocket Gateway", responsibility: "Routes player moves to their pinned Game Pod and isolates spectator traffic." },
      { name: "In-Memory Chess Engine Pod", responsibility: "Validates moves via polymorphic `Piece` strategies and updates millisecond clocks." },
      { name: "Redis Matchmaking & Pub/Sub", responsibility: "Pairs players by ELO ZSET and fans out moves to Spectator Gateways." },
      { name: "Kafka + PGN Archive DB", responsibility: "Streams completed games for Stockfish anti-cheat analysis and history storage." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Persistent WebSocket (`wss://`) -> In-Memory Game Pod -> Redis Spectator Pub/Sub.\n\n**Move Flow:**\n1. Player sends `{gameId, from, to}` -> pinned Game Pod verifies turn & legal `Piece.canMove()`.\n2. Updates board + deducts elapsed ms from player clock, pushes ACK to both players immediately.\n3. Publishes move asynchronously to Redis Pub/Sub for spectators.",
  },

  "sd-lld-case-13": {
    functionalRequirements: [
      "**Select, Pay & Dispense:** Support coin/card/QR payment, item selection, exact change, and motor dispense.",
      "**IoT Restock Telemetry:** Alert operators when spiral shelves run empty or cooling fails.",
    ],
    nonFunctionalRequirements: [
      "**Safe State Transitions:** State Pattern prevents dispensing unpaid items or accepting coins mid-dispense.",
      "**Zero Lost QR Payments:** Auto-void/refund mobile payments if the optical drop sensor detects a jam.",
    ],
    components: [
      { name: "Machine State Controller", responsibility: "Implements `Idle -> HasMoney -> Dispensing -> Change` states cleanly." },
      { name: "MQTT IoT Gateway", responsibility: "Connects 500K+ machines to cloud for live stock & health heartbeats." },
      { name: "Payment QR & Refund Saga", responsibility: "Holds QR payment in Redis (60s TTL) and voids/refunds automatically on drop jam." },
      { name: "Kafka + TimescaleDB", responsibility: "Routes low-stock truck dispatch alerts and compressor health metrics." },
    ],
    communicationAndDataFlow:
      "**Protocols:** Local Embedded State Loop + MQTT/HTTPS QR Payment + Refund Saga.\n\n**QR Vend Flow:**\n1. Buyer scans screen QR -> Payment Service places authorization hold & notifies machine via MQTT.\n2. Machine transitions to `Dispensing` and turns coil; IR drop sensor confirms item fall.\n3. Sensor ACK finalizes capture; if drop fails, Refund Saga voids hold immediately.",
  },

  "sd-lld-case-14": {
    functionalRequirements: [
      "**Search & Reserve Fleet:** Filter cars by branch, dates, and category (`Sedan`, `SUV`, `EV`) and book.",
      "**Pickup, Return & Billing:** Record mileage/fuel at return and calculate final rental + late fees.",
    ],
    nonFunctionalRequirements: [
      "**Zero Overlapping Bookings:** Enforce strict interval-overlap exclusion per physical vehicle.",
      "**Fast Availability Search:** Keep branch fleet search fast during holiday airport rushes.",
    ],
    components: [
      { name: "Elasticsearch Branch Search", responsibility: "Indexes car classes and branch availability for fast date/location filtering." },
      { name: "Redis Pricing & Quote Cache", responsibility: "Caches seasonal/weekend dynamic daily rates per branch." },
      { name: "PostgreSQL (`gist` Exclusion)", responsibility: "Enforces `EXCLUDE USING gist (vehicle_id WITH =, daterange WITH &&)` atomically." },
      { name: "Kafka Telematics + S3", responsibility: "Ingests odometer/fuel IoT return events and stores inspection photos." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST -> Elasticsearch Search -> PostgreSQL `gist` Booking Commit.\n\n**Rental Flow:**\n1. Traveler searches branch fleet in Elasticsearch -> views dynamic quote from Redis.\n2. Booking commit inserts `[pickup, dropoff]` interval in PostgreSQL (`gist` constraint rejects any overlap).\n3. At return, kiosk/IoT logs mileage & inspection photos to S3 and settles final bill.",
  },

  "sd-lld-case-16": {
    functionalRequirements: [
      "**Search Hotels & Room Types:** Filter hotels by city, check-in/out dates, guests, and amenities.",
      "**Multi-Night Atomic Booking:** Reserve specific room types across all nights of a stay and support cancellations.",
    ],
    nonFunctionalRequirements: [
      "**Zero Overbooking (`available >= 0`):** Every night of a multi-night stay must reserve atomically.",
      "**High Read Scale (30:1):** Absorb heavy travel browsing with Elasticsearch + Redis without locking DB.",
    ],
    components: [
      { name: "Elasticsearch Hotel Search", responsibility: "Powers geo-radius, star-rating, amenity, and price-band filtering." },
      { name: "Redis Availability & Rate Cache", responsibility: "Caches room counts and nightly rates (invalidated via CDC on booking)." },
      { name: "PostgreSQL (`hotel_id` Sharded)", responsibility: "Stores per-night `room_inventory(hotel_id, room_type, night_date, available)`." },
      { name: "Kafka Channel Manager Sync", responsibility: "Syncs room inventory changes with external OTAs (Expedia/Booking.com)." },
    ],
    communicationAndDataFlow:
      "**Protocols:** HTTPS REST -> Elasticsearch/Redis reads -> Single-shard ACID PostgreSQL commit.\n\n**Booking Flow:**\n1. Traveler searches Elasticsearch -> opens hotel page served from Redis + CDN.\n2. Booking Service opens 1 local TX in the hotel's shard and decrements `available` for every `night_date` where `available >= roomsRequested`.\n3. Commits reservation and emits Kafka event to sync external OTAs.",
  },
};
