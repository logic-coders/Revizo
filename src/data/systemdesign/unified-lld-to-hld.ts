import {
  HLDArchitectureNetwork,
  HLDNetworkConnection,
  HLDNetworkNode,
  HLDPipelineStage,
  HLDRequestFlowStep,
  UnifiedHldSection,
  UnifiedLldSection,
} from "@/types";

export interface UnifiedPracticePatch {
  hldNetworkFlow: HLDArchitectureNetwork;
  unifiedHld: UnifiedHldSection;
  unifiedLld: UnifiedLldSection;
}

function makeNet(
  title: string,
  subtitle: string,
  scenario: string,
  steps: { id: string; label: string; icon: string; tech: string; role: string; action: string; protocol?: string; latency?: string }[]
): HLDArchitectureNetwork {
  const nodes: HLDNetworkNode[] = steps.map((s, idx) => ({
    id: s.id,
    name: s.label,
    category:
      idx === 0
        ? "client"
        : idx === 1
        ? "gateway"
        : idx === steps.length - 1
        ? "database"
        : "compute",
    icon: s.icon,
    role: s.role,
    tech: s.tech,
  }));

  const connections: HLDNetworkConnection[] = steps.slice(0, -1).map((s, idx) => ({
    id: `conn-${idx + 1}`,
    from: s.id,
    to: steps[idx + 1].id,
    label: s.protocol || "HTTP/gRPC",
    protocol: s.protocol || "HTTP/gRPC",
    step: idx + 1,
    highlight: idx === 0,
  }));

  const flowSteps: HLDRequestFlowStep[] = steps.slice(0, -1).map((s, idx) => ({
    step: idx + 1,
    title: `${s.label} → ${steps[idx + 1].label}`,
    action: s.action,
    connectionId: `conn-${idx + 1}`,
    fromNodeId: s.id,
    toNodeId: steps[idx + 1].id,
  }));

  const pipelineStages: HLDPipelineStage[] = steps.map((s, idx) => ({
    step: idx + 1,
    nodeId: s.id,
    name: s.label,
    category: nodes[idx].category,
    icon: s.icon,
    tech: s.tech,
    role: s.role,
    action: s.action,
    protocolToNext: idx < steps.length - 1 ? s.protocol || "HTTPS / gRPC" : undefined,
    arrowLabel: idx < steps.length - 1 ? s.protocol || "Call" : undefined,
    latency: s.latency || "~3ms",
  }));

  return { title, subtitle, scenario, nodes, connections, flowSteps, pipelineStages };
}

export const lldToHldEnrichments: Record<string, UnifiedPracticePatch> = {
  "sd-lld-case-1": {
    hldNetworkFlow: makeNet(
      "Multi-Garage Parking System HLD",
      "Parallel Gate Terminals -> API Gateway -> Spot Allocation Service -> Redis + PostgreSQL",
      "Car arrives at Gate 2 while 3 other gates process vehicles concurrently",
      [
        { id: "gate", label: "Gate Terminal", icon: "🚧", tech: "IoT Scanner / ANPR", role: "Reads plate & vehicle type", action: "Captures license plate and sends POST /v1/parking/enter", protocol: "HTTPS", latency: "12ms" },
        { id: "gw", label: "API Gateway", icon: "🛡️", tech: "Envoy / Kong", role: "Auth, TLS & rate limiting", action: "Routes request to nearest regional Parking Service pod", protocol: "gRPC", latency: "4ms" },
        { id: "svc", label: "Parking Service", icon: "🅿️", tech: "Stateless Java Pods", role: "Spot allocation & billing", action: "Claims nearest spot atomically and issues ticket", protocol: "Lua / RESP", latency: "3ms" },
        { id: "redis", label: "Redis Cluster", icon: "⚡", tech: "Redis Sorted Sets / Lua", role: "Live free-spot heaps", action: "Pops lowest-distance available spot ID atomically", protocol: "JDBC", latency: "2ms" },
        { id: "db", label: "PostgreSQL", icon: "🗄️", tech: "Primary + Read Replica", role: "Durable tickets & payments", action: "Persists active Ticket row and payment ledger", latency: "6ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Support multi-floor parking lots with multiple parallel entry and exit gates.",
        "Assign the nearest compatible spot for Motorcycle, Car, Truck, and EV vehicles.",
        "Generate an entry ticket and compute dynamic exit fees (hourly, weekend, EV charging).",
        "Support license-plate lookup if a physical ticket is lost.",
      ],
      nonFunctionalRequirements: [
        "Zero double-booking of the same spot under concurrent gate arrivals.",
        "Low entry/exit latency (< 150ms p99) even if cloud connectivity degrades briefly.",
        "High availability (99.99%) and durable financial payment/ticket records.",
      ],
      capacityEstimation:
        "1,000 garages × 2,000 spots = 2M total spots. Peak 500 entries/sec across all garages (~1 KB/ticket -> ~43M rows/month, ~43 GB/month).",
      birdEyeArchitecture:
        "Gate IoT terminals (ANPR camera + barrier controller) communicate over HTTPS to an API Gateway, which routes to stateless **Parking Service** instances. Live spot availability per floor/gate is served from **Redis** (atomic Lua pop) while durable tickets, spots, and payment records live in **PostgreSQL** partitioned by `garage_id`.",
      components: [
        { name: "Gate Terminal / Edge Agent", responsibility: "Reads ANPR/QR, triggers physical barrier, caches offline fallback tickets." },
        { name: "API Gateway", responsibility: "TLS termination, mTLS for gate devices, request routing, rate limiting." },
        { name: "Parking Allocation Service", responsibility: "Coordinates spot selection, ticket issuance, and exit fee calculation." },
        { name: "Payment Service", responsibility: "Integrates with PSPs (card/UPI) with idempotency keys before freeing spots." },
      ],
      communicationAndDataFlow:
        "**Entry:** `POST /v1/garages/{id}/enter` -> Parking Service pops nearest compatible spot from Redis -> writes `Ticket(ACTIVE)` to PostgreSQL -> returns spot location to gate display.\n**Exit:** `POST /v1/garages/{id}/exit` -> computes fee -> charges payment -> marks ticket `PAID` -> returns spot ID to Redis free-spot set.",
      databaseAndSchema:
        "**PostgreSQL** (ACID guarantees for billing & occupancy): `parking_spots(spot_id, garage_id, floor, type, status, version)` and `tickets(ticket_id, garage_id, spot_id, plate_no, entry_time, exit_time, amount, status)`. Index on `(garage_id, plate_no)` for lost-ticket recovery.",
      cachingAndMessaging:
        "**Redis** stores per-gate `ZSET`s of available spots scored by distance from that gate for `O(log S)` nearest-spot lookup. **Kafka** receives `TicketPaidEvent` asynchronously for analytics, occupancy dashboards, and revenue reporting.",
      scalabilityAndReliability:
        "Shard data by `garage_id` since garages never share spots. Each garage's local edge controller can buffer offline entries in SQLite and reconcile when WAN recovers.",
      bottlenecksAndTradeoffs:
        "A single global DB lock on `parking_spots` serializes gates. Offloading free-spot selection to per-gate Redis ZSETs + optimistic locking (`version`) eliminates contention.",
      futureImprovements:
        "Add pre-booked reservation holds with TTL, EV charger telemetry integration, and dynamic surge pricing.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The HLD **Parking Allocation Service** runs the `ParkingLot` facade, `ParkingFloor` and `ParkingSpot` domain entities, and `PricingStrategy` / `SpotSelectionStrategy` implementations shown below.",
      solidPrinciplesApplied: [
        "SRP: Spot tracks occupancy, Ticket tracks time/billing, ParkingLot orchestrates entry/exit.",
        "OCP: New PricingStrategy or VehicleType requires zero changes to ParkingLot.",
        "DIP: ParkingLot depends on PricingStrategy and PaymentProcessor interfaces, not concrete classes.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Swaps Hourly, Weekend, and EV PricingStrategy at runtime." },
        { pattern: "Facade", justification: "ParkingLot exposes simple parkVehicle() and exitVehicle() APIs." },
        { pattern: "Factory", justification: "Creates compatible Vehicle and Ticket instances cleanly." },
      ],
      executionFlow:
        "Gate calls `ParkingLot.parkVehicle(vehicle)` -> `ParkingFloor` polls nearest free `ParkingSpot` -> `ParkingSpot.assignVehicle(vehicle)` marks occupied atomically -> `Ticket` is created and returned.",
      extensibilityAndTradeoffs:
        "Spot-level synchronization (or per-gate min-heaps) avoids coarse-grained locking on ParkingLot while keeping the in-memory model simple to persist to PostgreSQL.",
    },
  },

  "sd-lld-case-2": {
    hldNetworkFlow: makeNet(
      "Smart Building Elevator Control HLD",
      "Floor Panels -> Edge Controller -> Elevator Dispatch Engine -> Motor PLC + Telemetry DB",
      "User presses Floor 8 UP while Car B is ascending past Floor 5",
      [
        { id: "panel", label: "Hall / Car Panel", icon: "🔘", tech: "Embedded IoT", role: "Captures hall & cabin requests", action: "Publishes HallCall(floor=8, dir=UP) over local bus", protocol: "MQTT / CAN", latency: "5ms" },
        { id: "gw", label: "Building Edge Hub", icon: "🏢", tech: "Local K3s / Edge", role: "Low-latency local dispatch", action: "Forwards call to Dispatch Engine without cloud round-trip", protocol: "gRPC", latency: "2ms" },
        { id: "disp", label: "Dispatch Service", icon: "🛗", tech: "Java State Engine", role: "Runs LOOK / SCAN scheduler", action: "Scores all cars and assigns Car B to stop at Floor 8", protocol: "WebSocket", latency: "3ms" },
        { id: "plc", label: "Elevator PLC", icon: "⚙️", tech: "Motor Controller", role: "Executes safe door/motor ops", action: "Updates Car B target queue and acknowledges floor stop", protocol: "Kafka", latency: "4ms" },
        { id: "tsdb", label: "TimescaleDB", icon: "📊", tech: "Telemetry & Audit", role: "Predictive maintenance logs", action: "Records wait times, trip counts, and motor health", latency: "5ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Handle external hall calls (UP/DOWN) and internal cabin destination buttons across N floors and M elevators.",
        "Minimize average passenger wait time and avoid starvation using directional scheduling.",
        "Support emergency stop, maintenance mode, and overweight safety sensors.",
      ],
      nonFunctionalRequirements: [
        "Sub-20ms local dispatch decision latency (must work even if internet drops).",
        "Safety-critical determinism: doors never open between floors or while moving.",
        "High reliability (99.999%) with hardware watchdog fail-safes.",
      ],
      capacityEstimation:
        "100-floor skyscraper × 20 elevators. Peak 200 button events/sec. Telemetry at 10Hz/car = 200 metrics/sec (~20 KB/sec -> ~1.7 GB/day in TimescaleDB).",
      birdEyeArchitecture:
        "Dispatch runs on an **on-premise Edge Controller** inside the building (never dependent on WAN latency). Hall/cabin panels talk via CAN/MQTT to the Edge Hub, which runs the **Elevator Dispatch Service** and sends movement commands to each car's hardware PLC while streaming telemetry to cloud **TimescaleDB**.",
      components: [
        { name: "Hall & Cabin Panels", responsibility: "Emit button presses and render current floor/direction indicators." },
        { name: "Edge Dispatch Service", responsibility: "Assigns hall calls to optimal elevator using LOOK/Destination-Dispatch algorithms." },
        { name: "Hardware Safety PLC", responsibility: "Enforces physical interlocks (door closed, weight limit, brake)." },
        { name: "Cloud Telemetry Pipeline", responsibility: "Aggregates trip metrics in Kafka -> TimescaleDB for predictive maintenance." },
      ],
      communicationAndDataFlow:
        "Panel emits `HallCall(floor, dir)` -> Dispatch Service computes ETA cost for all `IDLE` or same-direction cars -> pushes stop into chosen car's `TreeSet` -> PLC drives motor and emits `FloorReached` events.",
      databaseAndSchema:
        "Live elevator states (`car_id, current_floor, direction, state, stops[]`) stay in **in-memory state + local Redis/WAL** for instant recovery; historical trips and fault logs go to **TimescaleDB**.",
      cachingAndMessaging:
        "Local **MQTT / CAN bus** for deterministic hardware messaging; **Kafka** for asynchronous cloud analytics.",
      scalabilityAndReliability:
        "Dual active-standby Edge Controllers with heartbeat failover; hardware PLC always retains final safety override.",
      bottlenecksAndTradeoffs:
        "Cloud-hosted dispatch adds 50–150ms WAN jitter and fails on ISP outages; running dispatch at the building edge solves both.",
      futureImprovements:
        "Destination Dispatch (keypad in lobby grouping passengers by target floor) and peak-hour AI staging.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Edge Dispatch Service directly hosts `ElevatorController`, `ElevatorCar`, `SchedulingStrategy` (LOOK/SCAN), and `Door`/`Display` domain objects.",
      solidPrinciplesApplied: [
        "SRP: ElevatorCar manages movement/stops; ElevatorController runs dispatch scoring.",
        "OCP: Swap FCFS, SCAN, or LOOK algorithms via SchedulingStrategy without touching ElevatorCar.",
        "LSP: MaintenanceCar or FreightCar can extend/implement car contracts safely.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Pluggable SchedulingStrategy (LOOK vs Destination Dispatch)." },
        { pattern: "State", justification: "Models IDLE, MOVING_UP, MOVING_DOWN, MAINTENANCE states cleanly." },
        { pattern: "Observer", justification: "Floor displays and hall panels subscribe to FloorChanged events." },
      ],
      executionFlow:
        "`ElevatorController.requestElevator(floor, dir)` -> `SchedulingStrategy.selectCar()` -> `ElevatorCar.addStop(floor)` inserts into directional `TreeSet` -> `step()` advances floor and notifies `Observer` displays.",
      extensibilityAndTradeoffs:
        "Using two `TreeSet`s (upStops min-order, downStops max-order) per car gives O(log F) stop insertion and natural directional sweep without re-sorting.",
    },
  },

  "sd-lld-case-3": {
    hldNetworkFlow: makeNet(
      "Multiplayer Tic-Tac-Toe & Matchmaking HLD",
      "Clients -> WebSocket Gateway -> Matchmaking & Game Room Service -> Redis + PostgreSQL",
      "Two players join a ranked N x N room and play moves in real time",
      [
        { id: "client", label: "Player Clients", icon: "🎮", tech: "Web / Mobile", role: "Sends move(r, c)", action: "Sends WebSocket MOVE frame", protocol: "WSS", latency: "15ms" },
        { id: "wsgw", label: "WebSocket Gateway", icon: "🔌", tech: "Netty / Envoy", role: "Maintains sticky sessions", action: "Routes move to shard owning roomId", protocol: "gRPC", latency: "3ms" },
        { id: "game", label: "Game Room Service", icon: "⚔️", tech: "Stateful Actor Pods", role: "Validates turns & O(1) win", action: "Applies move, checks O(1) row/col/diag counters", protocol: "RESP", latency: "1ms" },
        { id: "redis", label: "Redis", icon: "⚡", tech: "Match Queue + State", role: "Active board snapshots", action: "Checkpoints board state for reconnects", protocol: "JDBC", latency: "2ms" },
        { id: "pg", label: "PostgreSQL", icon: "🏆", tech: "Matches & ELO", role: "Durable match history", action: "Saves completed match result & updates ELO", latency: "6ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Support configurable N × N boards and K players.",
        "Matchmake players, enforce turn order, detect win/draw in O(1), and support undo/replay.",
        "Broadcast moves in real time and persist match history & leaderboards.",
      ],
      nonFunctionalRequirements: [
        "Sub-50ms move broadcast latency.",
        "Authoritative server validation so clients cannot spoof turns or overwrite cells.",
        "Horizontal scaling to 100k+ concurrent rooms.",
      ],
      capacityEstimation:
        "100k concurrent games × 2 players = 200k WebSocket connections. ~10k moves/sec (~500 bytes/move -> 5 MB/s).",
      birdEyeArchitecture:
        "Players connect via **WebSocket Gateway** to **Stateful Game Room Services** partitioned by `roomId` (consistent hashing). Active boards are checkpointed in **Redis**; finished games write to **PostgreSQL**.",
      components: [
        { name: "Matchmaking Service", responsibility: "Pairs queued players by ELO into a new roomId." },
        { name: "Game Room Service", responsibility: "Authoritative turn & O(1) win-check engine." },
        { name: "Leaderboard Service", responsibility: "Maintains top-K rankings via Redis Sorted Sets." },
      ],
      communicationAndDataFlow:
        "Client sends `MOVE(roomId, r, c)` over WSS -> Room Service validates turn & cell -> updates O(1) counters -> broadcasts `BOARD_UPDATED` or `GAME_OVER` to all room subscribers.",
      databaseAndSchema:
        "Redis hash `room:{id}` for active state (TTL 1h); PostgreSQL `matches(match_id, board_size, winner_id, moves_json, created_at)`.",
      cachingAndMessaging:
        "Redis Pub/Sub fans out moves if players are connected to different WebSocket gateway pods; Kafka streams finished games to leaderboard/analytics.",
      scalabilityAndReliability:
        "Consistent hashing routes all moves for a `roomId` to one actor pod; Redis state snapshot allows instant recovery if a pod restarts.",
      bottlenecksAndTradeoffs:
        "Polling HTTP wastes bandwidth; WebSockets + Redis snapshots keep latency minimal.",
      futureImprovements:
        "Add AI Bot opponent (Minimax with alpha-beta pruning) and spectator mode.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each Game Room Service pod runs an in-memory `Game` instance containing `Board`, `Player`s, `PlayingPiece`, and `WinStrategy`.",
      solidPrinciplesApplied: [
        "SRP: Board manages grid & O(1) counters; Game manages turn queue & state.",
        "OCP: WinStrategy allows standard N×N or custom 4-in-a-row rules.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Pluggable WinStrategy (O(1) counter-based vs custom)." },
        { pattern: "Factory", justification: "Creates HumanPlayer or BotPlayer cleanly." },
      ],
      executionFlow:
        "`Game.makeMove(player, r, c)` -> validates turn -> `Board.placePiece(r, c, piece)` -> updates `rowCount[r]`, `colCount[c]`, `diagCount` -> returns `WIN`/`DRAW`/`IN_PROGRESS`.",
      extensibilityAndTradeoffs:
        "O(1) integer arrays per player (`rows[n]`, `cols[n]`, `diag`, `antiDiag`) avoid O(N²) board scans on every move.",
    },
  },

  "sd-lld-case-4": {
    hldNetworkFlow: makeNet(
      "Online Snake and Ladder Room HLD",
      "Players -> WebSocket Gateway -> Room Service -> Redis State + PostgreSQL History",
      "4 players roll dice in a shared real-time game room",
      [
        { id: "p", label: "Player App", icon: "🎲", tech: "Web / Mobile", role: "Triggers ROLL_DICE", action: "Sends roll request over WebSocket", protocol: "WSS", latency: "15ms" },
        { id: "gw", label: "WS Gateway", icon: "🔌", tech: "Envoy / Netty", role: "Routes by roomId", action: "Forwards to authoritative Game Room", protocol: "gRPC", latency: "3ms" },
        { id: "svc", label: "Room Service", icon: "🐍", tech: "Java Game Engine", role: "Server-side RNG & jumps", action: "Rolls dice, applies snake/ladder jump, advances turn", protocol: "RESP", latency: "2ms" },
        { id: "redis", label: "Redis", icon: "⚡", tech: "Room Snapshot", role: "Stores positions & turn", action: "Persists turn state for reconnects", protocol: "JDBC", latency: "2ms" },
        { id: "db", label: "PostgreSQL", icon: "🗄️", tech: "Match Archive", role: "Winner & stats", action: "Writes final rankings on game completion", latency: "5ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Create N-cell boards with configurable Snakes and Ladders.",
        "Support 2–4 players, server-authoritative dice rolls, exact-finish rule, and winner ranking.",
      ],
      nonFunctionalRequirements: [
        "Cheat-proof server-side RNG (`SecureRandom`).",
        "Sub-50ms state broadcast and graceful handling of disconnected players (turn timeout).",
      ],
      capacityEstimation:
        "50k concurrent rooms × 4 players = 200k WSS connections; ~25k dice rolls/sec.",
      birdEyeArchitecture:
        "Stateless WebSocket gateways forward `ROLL_DICE` events to sharded **Room Services** that execute deterministic board jumps and publish updates via Redis Pub/Sub.",
      components: [
        { name: "Room Service", responsibility: "Owns board configuration, turn timer, and SecureRandom dice." },
        { name: "Redis Store", responsibility: "Stores active room state and turn timeout keys." },
      ],
      communicationAndDataFlow:
        "Player sends `ROLL_DICE` -> Room Service verifies `currentTurn == playerId` -> computes `nextPos = board.applyJump(pos + roll)` -> broadcasts `TURN_RESULT`.",
      databaseAndSchema:
        "Redis JSON/Hash per `roomId`; PostgreSQL `game_results(room_id, players_json, winner_id, duration_sec)`.",
      cachingAndMessaging:
        "Redis Pub/Sub for multi-gateway broadcast; Kafka for player win/loss stats.",
      scalabilityAndReliability:
        "Partition rooms by `roomId`; turn timeout worker auto-skips AFK players.",
      bottlenecksAndTradeoffs:
        "Client-side dice rolling allows cheating; server-side RNG + authoritative state prevents tampering.",
      futureImprovements:
        "Custom board themes, multi-dice powerups, and replay timeline.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each Room Service instance wraps one `Game` object managing `Board`, `Dice`, `Jump` (Snakes/Ladders), and a `Deque<Player>` turn queue.",
      solidPrinciplesApplied: [
        "SRP: Board only maps cells & jumps; Dice only generates rolls; Game coordinates turns.",
        "OCP: DiceStrategy allows 1-die, 2-dice, or crooked-dice variants.",
      ],
      designPatternsUsed: [
        { pattern: "Unified Jump Abstraction", justification: "Both Snake and Ladder are modeled as a single Jump(start, end) entity." },
        { pattern: "Strategy", justification: "Pluggable Dice and WinningRule strategies." },
      ],
      executionFlow:
        "`Game.playTurn()` -> `Deque.pollFirst()` -> `Dice.roll()` -> `Board.resolvePosition(pos + roll)` (follows Jump if present) -> checks `pos == size` -> re-queues player.",
      extensibilityAndTradeoffs:
        "Storing Jumps in a `Map<Integer, Jump>` gives O(1) snake/ladder lookup instead of scanning lists.",
    },
  },

  "sd-lld-case-5": {
    hldNetworkFlow: makeNet(
      "Splitwise Expense Sharing HLD",
      "Mobile App -> API Gateway -> Expense & Ledger Service -> PostgreSQL + Redis + Kafka",
      "User adds a ₹3,000 dinner split among 4 friends and runs debt simplification",
      [
        { id: "app", label: "Mobile Client", icon: "📱", tech: "iOS / Android", role: "Submits expense & settles", action: "Sends POST /v1/expenses with Idempotency-Key", protocol: "HTTPS", latency: "20ms" },
        { id: "gw", label: "API Gateway", icon: "🛡️", tech: "Kong / Envoy", role: "JWT Auth & Rate Limit", action: "Validates user token and routes to Expense Service", protocol: "gRPC", latency: "4ms" },
        { id: "exp", label: "Expense Service", icon: "💸", tech: "Java / Spring Boot", role: "Validates splits & balances", action: "Computes net deltas and runs ACID balance update", protocol: "JDBC", latency: "8ms" },
        { id: "pg", label: "PostgreSQL", icon: "🗄️", tech: "Sharded by group_id", role: "Immutable ledger & balances", action: "Writes Expense, Splits, and NetBalances atomically", protocol: "Kafka", latency: "6ms" },
        { id: "notif", label: "Notification Worker", icon: "🔔", tech: "Kafka Consumer", role: "Async push/email alerts", action: "Pushes 'You owe Alice ₹750' notification", latency: "15ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Create groups, add expenses with Equal, Exact, or Percentage splits.",
        "View net balances per user/group and simplify group debts to minimum transactions.",
        "Record settlements and preserve immutable expense audit history.",
      ],
      nonFunctionalRequirements: [
        "100% financial accuracy (use integer minor units / `BigDecimal`, never floating-point `double`).",
        "Idempotent expense creation so mobile retries never double-charge.",
        "High read performance for group balance dashboards.",
      ],
      capacityEstimation:
        "50M users, 5M DAU, 10M expenses/day (~115 avg / ~500 peak writes/sec). ~2 KB/expense -> ~20 GB/day (~7.3 TB/year).",
      birdEyeArchitecture:
        "Clients send idempotent requests through an **API Gateway** to the **Expense Service**, which validates split sums, persists `expenses` + `expense_splits` + materialized `group_balances` in **PostgreSQL** within one ACID transaction, and emits events to **Kafka** for push notifications.",
      components: [
        { name: "Expense Service", responsibility: "Validates split invariants, updates balances, and runs debt simplification." },
        { name: "Balance & Settlement Service", responsibility: "Maintains materialized pairwise/net balances and records payments." },
        { name: "Notification Worker", responsibility: "Consumes Kafka `ExpenseAdded` events to send push/email alerts." },
      ],
      communicationAndDataFlow:
        "`POST /v1/groups/{id}/expenses` -> validate `sum(splits) == totalAmount` -> `BEGIN TX` -> insert `expenses`, `splits`, update `net_balances` -> `COMMIT` -> publish to Kafka.",
      databaseAndSchema:
        "**PostgreSQL** partitioned by `group_id`: `expenses(id, group_id, paid_by, amount_cents)`, `expense_splits(expense_id, user_id, owed_cents)`, `net_balances(group_id, user_id, net_cents)`.",
      cachingAndMessaging:
        "**Redis** caches simplified debt graphs per `group_id` (invalidated on new expense/settlement). **Kafka** decouples push notifications.",
      scalabilityAndReliability:
        "Shard by `group_id` so all expenses and balances for a group live on one shard, enabling fast local ACID transactions.",
      bottlenecksAndTradeoffs:
        "Recomputing balances by scanning all historical expenses is O(E) and too slow; maintaining materialized `net_balances` makes reads O(users in group).",
      futureImprovements:
        "Multi-currency FX conversion at expense timestamp and OCR receipt splitting.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Expense Service executes `SplitStrategy` (`Equal`, `Exact`, `Percent`), `ExpenseValidator`, and the greedy `DebtSimplifier` algorithm shown in the UML diagram.",
      solidPrinciplesApplied: [
        "SRP: SplitStrategy computes shares; DebtSimplifier minimizes transactions; ExpenseService persists.",
        "OCP: Add Share-based or Itemized splits by implementing SplitStrategy.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "EqualSplit, ExactSplit, and PercentSplit implement SplitStrategy." },
        { pattern: "Factory", justification: "SplitFactory returns the right SplitStrategy from SplitType." },
      ],
      executionFlow:
        "`ExpenseService.addExpense()` -> `SplitStrategy.validateAndCompute()` -> updates `BalanceSheet` -> `DebtSimplifier.simplify()` pairs max creditor with max debtor via two heaps.",
      extensibilityAndTradeoffs:
        "Greedy min/max heap matching minimizes cash transfers in O(U log U) time for typical groups; exact NP-hard subset-sum optimization is only needed for tiny N.",
    },
  },

  "sd-lld-case-7": {
    hldNetworkFlow: makeNet(
      "Logging Framework & Centralized Log Pipeline HLD",
      "App Logger (Async RingBuffer) -> FluentBit Agent -> Kafka -> OpenSearch / S3",
      "Application logs 50k events/sec without blocking request threads",
      [
        { id: "app", label: "App Thread", icon: "📝", tech: "Java SLF4J/Log4j2", role: "Emits structured log", action: "Pushes LogEvent to lock-free LMAX Disruptor buffer", protocol: "In-Memory", latency: "<1µs" },
        { id: "sink", label: "Async Appender", icon: "📤", tech: "Background Flusher", role: "Formats & batches to disk", action: "Serializes JSON and writes to rotating local log file", protocol: "File Tail", latency: "1ms" },
        { id: "agent", label: "FluentBit Agent", icon: "🚚", tech: "DaemonSet", role: "Tails files & adds k8s meta", action: "Streams compressed log batches to Kafka", protocol: "TCP / TLS", latency: "5ms" },
        { id: "kafka", label: "Kafka", icon: "📨", tech: "Log Ingestion Topic", role: "Buffers traffic spikes", action: "Absorbs bursty logs with backpressure control", protocol: "Consumer", latency: "4ms" },
        { id: "os", label: "OpenSearch + S3", icon: "🔍", tech: "Hot Index + Cold Archive", role: "Full-text search & audit", action: "Indexes 14 days hot logs and archives older to S3", latency: "15ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Support hierarchical log levels (`TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`), structured JSON formatting, and multiple appenders (Console, File, Kafka/HTTP).",
        "Never block business request threads when disk or network I/O slows down.",
      ],
      nonFunctionalRequirements: [
        "Sub-microsecond caller latency on hot paths.",
        "Thread-safe singleton configuration with hot log-level reload.",
      ],
      capacityEstimation:
        "1,000 microservices × 1,000 logs/sec = 1M logs/sec (~500 bytes/log -> 500 MB/sec -> ~43 TB/day raw, ~8 TB/day zstd-compressed).",
      birdEyeArchitecture:
        "In-process **Async Logger** writes to a bounded ring buffer -> background flusher writes local rotating files -> **FluentBit** tails files into **Kafka** -> **OpenSearch** (hot search) + **S3** (cold compliance).",
      components: [
        { name: "In-Process Async Logger", responsibility: "Filters by level and enqueues events without blocking caller threads." },
        { name: "Log Shipper (FluentBit)", responsibility: "Tails local files with checkpoint offsets so pod restarts don't lose logs." },
        { name: "Kafka + OpenSearch", responsibility: "Decouples ingestion bursts from search indexing." },
      ],
      communicationAndDataFlow:
        "Caller invokes `logger.info(...)` -> level check -> enqueue to RingBuffer -> background thread formats via `LogFormatter` and writes to `LogAppender`s -> shipped to Kafka/OpenSearch.",
      databaseAndSchema:
        "Time-partitioned OpenSearch indices (`logs-YYYY-MM-DD`) + Parquet/JSONL objects in S3.",
      cachingAndMessaging:
        "RingBuffer in memory + Kafka on cluster provide two-tier buffering against downstream slowdowns.",
      scalabilityAndReliability:
        "Drop `DEBUG`/`INFO` under extreme buffer saturation (shedding) while preserving `ERROR` logs.",
      bottlenecksAndTradeoffs:
        "Synchronous disk I/O per log line destroys p99 API latency; async batching solves it at the risk of losing a few milliseconds of buffered logs on sudden `SIGKILL`.",
      futureImprovements:
        "Automatic PII masking filter and dynamic sampling for noisy endpoints.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The in-process **Async Logger** shown in Part A is implemented directly by the `Logger`, `LogLevel`, `LogAppender`, `LogFormatter`, and `LoggerConfig` classes below.",
      solidPrinciplesApplied: [
        "SRP: Logger filters, Formatter serializes, Appender writes to destination.",
        "OCP: Add ConsoleAppender, FileAppender, or KafkaAppender without modifying Logger.",
      ],
      designPatternsUsed: [
        { pattern: "Singleton", justification: "Centralizes LoggerConfig and prevents duplicate file handles." },
        { pattern: "Chain of Responsibility", justification: "Routes/filters logs across level handlers." },
        { pattern: "Observer / Strategy", justification: "Multiple LogAppenders subscribe to LogEvents and use pluggable LogFormatters." },
      ],
      executionFlow:
        "`Logger.log(level, msg)` -> checks `level >= config.minLevel` -> builds `LogMessage` -> notifies attached `LogAppender`s -> each appender formats via `LogFormatter` and writes asynchronously.",
      extensibilityAndTradeoffs:
        "Using `BlockingQueue` or LMAX Disruptor inside `AsyncAppender` isolates slow network sinks from caller threads.",
    },
  },

  "sd-lld-case-8": {
    hldNetworkFlow: makeNet(
      "In-Memory KV Store & Distributed Cache Cluster HLD",
      "Clients -> Smart Client (Consistent Hash Ring) -> Cache Shard Nodes -> AOF/Snapshot",
      "Application reads/writes hot keys with O(1) LRU eviction and TTL",
      [
        { id: "cli", label: "App Client", icon: "💻", tech: "Smart Cache SDK", role: "Hashes key on ring", action: "Computes MurmurHash(key) to pick owning shard", protocol: "TCP / RESP", latency: "1ms" },
        { id: "node", label: "Cache Node", icon: "⚡", tech: "Single-Threaded Event Loop", role: "O(1) HashMap + DLL LRU", action: "Executes GET/SET and evicts LRU tail if full", protocol: "Async", latency: "<1ms" },
        { id: "rep", label: "Replica Node", icon: "🪞", tech: "Async Replication", role: "Warm standby failover", action: "Applies replication stream from primary shard", protocol: "Disk", latency: "2ms" },
        { id: "snap", label: "AOF / RDB", icon: "💾", tech: "NVMe Snapshot", role: "Crash recovery", action: "Periodically persists snapshot for fast warm-up", latency: "5ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Support `get(key)`, `put(key, value, ttl)`, and `delete(key)` in O(1) time.",
        "Evict least-recently-used entries when memory capacity is reached, and expire TTL keys lazily + periodically.",
      ],
      nonFunctionalRequirements: [
        "Sub-millisecond p99 read/write latency.",
        "Thread-safe concurrent access with minimal lock contention (shard striping).",
      ],
      capacityEstimation:
        "100 GB total cache across 10 nodes (10 GB/node). ~500k ops/sec cluster-wide.",
      birdEyeArchitecture:
        "Clients route keys via **Consistent Hashing** to partitioned **Cache Nodes**. Each node runs an in-memory **Striped/Concurrent LRU Engine** with async replication and periodic RDB/AOF snapshots.",
      components: [
        { name: "Consistent Hash Router", responsibility: "Maps keys to cache shards with virtual nodes to prevent hot-spots." },
        { name: "In-Memory Eviction Engine", responsibility: "O(1) HashMap + Doubly Linked List with TTL expiration." },
        { name: "Replication & Snapshotter", responsibility: "Streams writes to replicas and checkpoints memory to disk." },
      ],
      communicationAndDataFlow:
        "Client hashes `key` -> connects directly to primary shard -> node acquires segment lock -> checks TTL -> promotes node to DLL head -> returns value.",
      databaseAndSchema:
        "In-memory hash table (`key -> Node{val, expiresAt, prev, next}`) + optional AOF append log.",
      cachingAndMessaging:
        "Active expiration samples random keys every 100ms; lazy expiration deletes expired keys on `get()`.",
      scalabilityAndReliability:
        "Virtual nodes keep key distribution balanced when adding/removing nodes; primary-replica pairs provide HA.",
      bottlenecksAndTradeoffs:
        "A single global `ReentrantLock` on one 10GB cache serializes all cores; **Lock Striping** (e.g., 16/64 independent LRU segments) scales linearly across CPU cores.",
      futureImprovements:
        "Support W-TinyLFU eviction for scan-resistant workloads and pub/sub invalidation.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each Cache Node (or striped segment) runs the `LRUCache<K, V>`, `DoublyLinkedList`, `Node`, and `EvictionPolicy` classes designed in Part B.",
      solidPrinciplesApplied: [
        "SRP: HashMap handles O(1) lookup; DoublyLinkedList handles O(1) recency ordering.",
        "OCP: EvictionPolicy interface lets you swap LRU, LFU, or FIFO cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Pluggable EvictionPolicy (LRU, LFU, FIFO)." },
        { pattern: "Proxy / Striped Lock", justification: "ThreadSafeCache wraps segments with ReadWrite/Segment locks." },
      ],
      executionFlow:
        "`get(key)` -> map lookup -> if expired, remove & return null -> `dll.moveToHead(node)` -> return value. `put(key, val)` -> if full, evict `dll.tail` -> insert at head.",
      extensibilityAndTradeoffs:
        "HashMap + custom Doubly Linked List guarantees true O(1) remove/moveToHead (unlike `java.util.LinkedList` which is O(N) to remove an arbitrary node).",
    },
  },

  "sd-lld-case-9": {
    hldNetworkFlow: makeNet(
      "Cricbuzz Live Cricket Scoreboard HLD",
      "Scorer Console -> Match Ingestion API -> Kafka -> Score Processor -> Redis + WebSocket/SSE",
      "Live ball-by-ball commentary pushed to 5M concurrent fans",
      [
        { id: "sc", label: "Match Scorer", icon: "🏏", tech: "Official Console", role: "Inputs ball outcome", action: "Submits BallEvent(runs=6, bowler, batter)", protocol: "HTTPS", latency: "15ms" },
        { id: "ing", label: "Ingestion Service", icon: "📥", tech: "Spring Boot", role: "Validates & persists ball", action: "Writes authoritative ball row and emits to Kafka", protocol: "Kafka", latency: "6ms" },
        { id: "proc", label: "Score Processor", icon: "⚙️", tech: "Stream Consumer", role: "Computes run rate & stats", action: "Updates live scorecard snapshot in Redis", protocol: "RESP", latency: "3ms" },
        { id: "edge", label: "Edge SSE / CDN", icon: "📡", tech: "Cloudflare / Akamai + WSS", role: "Fans out to 5M viewers", action: "Pushes live ball delta to millions of subscribers", protocol: "SSE / WSS", latency: "10ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Ingest live ball-by-ball events (runs, wickets, extras, commentary).",
        "Compute live scorecards, run rates, strike rates, and push updates to millions of concurrent viewers.",
      ],
      nonFunctionalRequirements: [
        "Sub-second fan-out latency from scorer click to 5M+ viewers.",
        "Extreme read-to-write asymmetry (1 write/15s vs 5M+ concurrent reads).",
      ],
      capacityEstimation:
        "5M concurrent viewers polling/streaming every 2s = 2.5M RPS if polled, OR 5M open SSE/WSS connections receiving 1 tiny 1KB push every 15s (~330 MB/s outbound at edge).",
      birdEyeArchitecture:
        "Scorer sends `BallEvent` -> **Ingestion Service** writes to PostgreSQL and **Kafka** -> **Score Processor** updates **Redis** scorecard snapshot -> **CDN / Edge SSE Push Tier** fans out deltas to 5M+ clients.",
      components: [
        { name: "Match Ingestion Service", responsibility: "Validates scorer auth and ball sequence idempotency." },
        { name: "Scorecard Aggregator", responsibility: "Computes batting/bowling stats and commentary text." },
        { name: "Edge Fan-Out Tier", responsibility: "Coalesces edge caches (1s TTL) or SSE push streams so origin sees constant tiny load." },
      ],
      communicationAndDataFlow:
        "Scorer submits ball -> Kafka -> Score Processor updates Redis -> Edge Push/CDN serves millions without hitting origin DB.",
      databaseAndSchema:
        "PostgreSQL for `matches`, `innings`, `ball_by_ball(match_id, over, ball, runs, wicket)`; Redis for hot `scorecard:{matchId}` JSON.",
      cachingAndMessaging:
        "CDN micro-caching (1–2s TTL) + Redis Pub/Sub -> Edge SSE gateways.",
      scalabilityAndReliability:
        "Edge fan-out absorbs 5M viewers; origin only serves ~100 edge POPs.",
      bottlenecksAndTradeoffs:
        "Letting 5M clients hit origin REST APIs melts the DB; edge coalescing / SSE push keeps origin load flat.",
      futureImprovements:
        "Win-probability ML ticker and localized multi-language commentary.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Score Processor runs the `Match`, `Innings`, `Over`, `Ball`, and `Observer` (`ScorecardDisplay`, `CommentaryFeed`) domain objects.",
      solidPrinciplesApplied: [
        "SRP: Ball captures event data; Innings aggregates totals; Observers format views.",
        "OCP: Add FantasyPointsObserver or WinPredictorObserver without modifying Match.",
      ],
      designPatternsUsed: [
        { pattern: "Observer", justification: "Scorecard, Commentary, and Push Notification subscribers react to each BallEvent." },
        { pattern: "Composite / Hierarchy", justification: "Match -> Innings -> Over -> Ball models cricket cleanly." },
      ],
      executionFlow:
        "`Match.addBall(ball)` -> updates `Innings` & `PlayerStats` -> `notifyObservers(ball)` -> `ScoreboardObserver` & `CommentaryObserver` refresh views.",
      extensibilityAndTradeoffs:
        "Storing immutable `Ball` events lets you reconstruct or correct any scorer undo cleanly.",
    },
  },

  "sd-lld-case-10": {
    hldNetworkFlow: makeNet(
      "ATM Banking & Cash Dispenser HLD",
      "ATM Terminal -> Bank Switch / API Gateway -> Core Ledger + Fraud Check -> Account DB",
      "Customer inserts card, enters PIN, and withdraws ₹5,000",
      [
        { id: "atm", label: "ATM Terminal", icon: "🏧", tech: "Hardware + Cash Dispenser", role: "Runs local ATM FSM", action: "Reads EMV chip, encrypts PIN block, sends request", protocol: "ISO-8583 / TLS", latency: "15ms" },
        { id: "sw", label: "Bank Switch / GW", icon: "🔀", tech: "mTLS Gateway", role: "Routes to issuing bank", action: "Validates HSM PIN block and routes to Core Banking", protocol: "gRPC", latency: "8ms" },
        { id: "core", label: "Core Banking Svc", icon: "🏦", tech: "ACID Ledger", role: "Checks balance & debits", action: "Debits account with idempotencyKey in SERIALIZABLE TX", protocol: "JDBC", latency: "12ms" },
        { id: "db", label: "Ledger DB", icon: "🗄️", tech: "Synchronous Multi-AZ", role: "Double-entry ledger", action: "Commits debit + ATM cash-cassette audit record", latency: "8ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Authenticate card + PIN, check balance, withdraw cash with greedy/DP denomination dispensing, and deposit.",
        "Never dispense cash if debit fails, and auto-reverse debit if hardware dispenser jams.",
      ],
      nonFunctionalRequirements: [
        "Strict ACID consistency (zero double-spending or phantom debits).",
        "End-to-end HSM PIN encryption and PCI-DSS compliance.",
      ],
      capacityEstimation:
        "100k ATMs × 200 tx/day = 20M tx/day (~230 avg / ~1,500 peak TPS).",
      birdEyeArchitecture:
        "Physical **ATM Terminal** runs a hardware-safe State Machine and communicates via mTLS **ISO-8583 / gRPC** through the **Bank Switch** to **Core Banking Ledger** (PostgreSQL Multi-AZ synchronous replication).",
      components: [
        { name: "ATM Terminal Controller", responsibility: "Manages card reader, PIN pad, receipt printer, and cash dispenser." },
        { name: "HSM & Bank Switch", responsibility: "Verifies encrypted PIN blocks and routes inter-bank transactions." },
        { name: "Core Banking Ledger", responsibility: "Executes atomic double-entry debits and reversal compensations." },
      ],
      communicationAndDataFlow:
        "ATM sends `WithdrawReq(txId, card, encryptedPin, amount)` -> Core Banking debits account -> ATM dispenses notes -> sends `DispenseAck(txId)` (or `ReversalReq` if dispenser jams).",
      databaseAndSchema:
        "PostgreSQL: `accounts(id, balance_cents, version)`, `ledger_entries(tx_id, account_id, delta_cents, status)`.",
      cachingAndMessaging:
        "No write-behind caching for balances! Synchronous DB commits + Kafka audit trail for fraud/reconciliation.",
      scalabilityAndReliability:
        "Idempotency key (`tx_id`) prevents duplicate debits on ATM network retries; automatic reversal saga handles mechanical cash jams.",
      bottlenecksAndTradeoffs:
        "Optimistic vs Pessimistic locking on hot accounts; ATM withdrawals are per-card so row-level `SELECT FOR UPDATE` has zero cross-user contention.",
      futureImprovements:
        "Cardless UPI/QR ATM withdrawal and predictive cash-van replenishment.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The ATM Terminal Controller executes the `ATMState` State Machine and `CashDispenser` Chain of Responsibility shown below.",
      solidPrinciplesApplied: [
        "SRP: Each ATMState handles only actions valid in that phase.",
        "OCP: Add ₹200 or ₹100 cassette handlers to CashDispenser chain without changing ATM.",
      ],
      designPatternsUsed: [
        { pattern: "State", justification: "IdleState, HasCardState, PinVerifiedState, DispenseState eliminate nested if/else." },
        { pattern: "Chain of Responsibility", justification: "₹2000 -> ₹500 -> ₹100 dispensers fulfill cash denominations cleanly." },
      ],
      executionFlow:
        "`atm.insertCard()` -> `HasCardState` -> `enterPin()` -> `PinVerifiedState` -> `withdraw(amount)` -> `CashDispenser` chain checks cassette counts -> dispenses & transitions back to `IdleState`.",
      extensibilityAndTradeoffs:
        "State pattern guarantees illegal operations (like dispensing cash before PIN verification) are rejected cleanly at each state.",
    },
  },

  "sd-lld-case-11": {
    hldNetworkFlow: makeNet(
      "Multi-Branch Library Management HLD",
      "Librarian / Kiosk -> API Gateway -> Catalog & Circulation Service -> Elasticsearch + PostgreSQL",
      "Member searches books, borrows a barcode copy, and receives due-date reminders",
      [
        { id: "ui", label: "Kiosk / Web App", icon: "📚", tech: "React / Scanner", role: "Barcode scan & search", action: "Sends checkout(memberId, barcode)", protocol: "HTTPS", latency: "15ms" },
        { id: "gw", label: "API Gateway", icon: "🛡️", tech: "Envoy / Kong", role: "Auth & routing", action: "Routes search to Catalog and loans to Circulation", protocol: "gRPC", latency: "4ms" },
        { id: "circ", label: "Circulation Service", icon: "🔖", tech: "Spring Boot", role: "Loans, holds & fines", action: "Locks BookItem row and creates Loan record", protocol: "JDBC", latency: "7ms" },
        { id: "pg", label: "PostgreSQL", icon: "🗄️", tech: "ACID DB", role: "BookItems, Loans, Fines", action: "Updates BookItem status=LOANED atomically", protocol: "Kafka", latency: "5ms" },
        { id: "es", label: "Elasticsearch", icon: "🔍", tech: "Catalog Index", role: "Title/Author/ISBN search", action: "Serves full-text catalog search in <20ms", latency: "8ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Search books by title, author, subject, or ISBN across branches.",
        "Checkout/return physical `BookItem` barcodes, enforce max-loan limits, reserve checked-out books, and calculate late fines.",
      ],
      nonFunctionalRequirements: [
        "Strong consistency on physical copy checkout (two members cannot borrow the same barcode).",
        "Fast full-text catalog search (< 50ms).",
      ],
      capacityEstimation:
        "10M books, 50M physical BookItems, 1M active members, ~500 checkouts/sec peak.",
      birdEyeArchitecture:
        "**Catalog Search** uses **Elasticsearch** synced via CDC/Kafka; **Circulation Service** uses **PostgreSQL** ACID transactions to manage barcode loans, reservations, and fines.",
      components: [
        { name: "Catalog Search Service", responsibility: "Queries Elasticsearch by title, author, and branch availability." },
        { name: "Circulation & Fine Service", responsibility: "Handles checkout, return, reservation queue, and late fine calculation." },
        { name: "Reminder Scheduler", responsibility: "Runs daily cron/Kafka jobs for due-date and reserved-book-available alerts." },
      ],
      communicationAndDataFlow:
        "`POST /v1/loans` -> lock `book_item` (`AVAILABLE` -> `LOANED`) -> verify member quota -> create `Loan` -> emit `LoanCreated`.",
      databaseAndSchema:
        "PostgreSQL: `books(isbn, title, author)`, `book_items(barcode, isbn, rack_id, status)`, `loans(id, barcode, member_id, due_at, returned_at)`.",
      cachingAndMessaging:
        "Redis caches popular catalog metadata; Kafka drives overdue reminders and reservation notifications.",
      scalabilityAndReliability:
        "Read replicas + Elasticsearch handle 95% read traffic; PostgreSQL row locks protect barcode checkout.",
      bottlenecksAndTradeoffs:
        "Using `SELECT ... LIKE '%term%'` in SQL causes full table scans; Elasticsearch inverted index keeps search sub-20ms.",
      futureImprovements:
        "E-book DRM licensing and self-checkout RFID gates.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Circulation Service operates on `Book` vs `BookItem` (barcode), `Member`, `BookLending`, `Reservation`, and `FineCalculator`.",
      solidPrinciplesApplied: [
        "SRP: Book holds bibliographic metadata; BookItem tracks physical barcode & Rack location.",
        "OCP: FineStrategy allows flat daily fines or tiered escalation.",
      ],
      designPatternsUsed: [
        { pattern: "Decorator / Strategy", justification: "CatalogSearch filters & FineCalculationStrategy." },
        { pattern: "Observer", justification: "Notifies next waiting Member when a reserved BookItem is returned." },
      ],
      executionFlow:
        "`LibraryService.checkout(member, barcode)` -> checks `member.canBorrow()` & `bookItem.isAvailable()` -> `bookItem.markLoaned()` -> creates `BookLending`.",
      extensibilityAndTradeoffs:
        "Separating `Book` (abstract title) from `BookItem` (physical copy with barcode) is the key modeling insight.",
    },
  },

  "sd-lld-case-12": {
    hldNetworkFlow: makeNet(
      "Online Chess Platform (Chess.com / Lichess) HLD",
      "Players -> WebSocket Gateway -> Stateful Game Engine -> Redis + PostgreSQL",
      "Two players play a blitz 5+0 chess match with server-validated moves and clocks",
      [
        { id: "p", label: "Player Client", icon: "♟️", tech: "Web / Mobile", role: "Submits move(from, to)", action: "Sends move over WebSocket with client timestamp", protocol: "WSS", latency: "15ms" },
        { id: "gw", label: "WS Gateway", icon: "🔌", tech: "Envoy / Netty", role: "Routes to game shard", action: "Forwards move to authoritative Game pod", protocol: "gRPC", latency: "3ms" },
        { id: "eng", label: "Chess Engine Pod", icon: "👑", tech: "Java Game Actor", role: "Validates legal moves & clock", action: "Validates piece rule, check/mate, updates clock", protocol: "RESP", latency: "2ms" },
        { id: "redis", label: "Redis", icon: "⚡", tech: "Active Board + Clock", role: "Live FEN & move list", action: "Stores FEN snapshot for instant reconnect", protocol: "JDBC", latency: "2ms" },
        { id: "pg", label: "PostgreSQL", icon: "🗄️", tech: "PGN Archive", role: "Game history & ELO", action: "Persists PGN moves and updates Glicko-2 ratings", latency: "6ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Enforce all legal chess moves (castling, en-passant, promotion), check, checkmate, stalemate, and draw rules.",
        "Track server-authoritative blitz/bullet clocks, move history (PGN), and ELO/Glicko ratings.",
      ],
      nonFunctionalRequirements: [
        "Sub-30ms move validation & broadcast for bullet chess.",
        "Zero client-side trust (server rejects illegal moves and lag-cheating).",
      ],
      capacityEstimation:
        "500k concurrent games = 1M WSS connections; ~250k moves/sec peak (~200 bytes/move -> 50 MB/s).",
      birdEyeArchitecture:
        "Players hold persistent **WebSocket** connections to **Stateful Chess Game Pods** sharded by `gameId`. Active games snapshot FEN + remaining clock ms in **Redis**; finished games write PGN to **PostgreSQL** and trigger async cheat-detection via **Kafka**.",
      components: [
        { name: "Chess Game Actor", responsibility: "Validates moves, tracks clocks, detects checkmate/draw." },
        { name: "Matchmaking & Rating Service", responsibility: "Pairs players by rating and updates Glicko-2." },
        { name: "Anti-Cheat Analyzer", responsibility: "Async Kafka consumer comparing move accuracy against Stockfish." },
      ],
      communicationAndDataFlow:
        "Player sends `MOVE(e2, e4)` -> Game Actor validates -> updates board & clock -> broadcasts `MOVE_APPLIED` to opponent and spectators.",
      databaseAndSchema:
        "Redis for active FEN & clocks; PostgreSQL `games(id, white_id, black_id, pgn, result, created_at)`.",
      cachingAndMessaging:
        "Redis Pub/Sub for spectators; Kafka for post-game Stockfish analysis.",
      scalabilityAndReliability:
        "Games are completely independent, so sharding by `gameId` scales horizontally without limit.",
      bottlenecksAndTradeoffs:
        "Persisting every move synchronously to SQL slows bullet games; buffering active moves in Redis and flushing PGN once at game-end keeps move latency <5ms.",
      futureImprovements:
        "Premove queuing, puzzle trainer, and live Stockfish eval bar for spectators.",
    },
    unifiedLld: {
      hldToLldBridge:
        "Each Chess Game Actor runs the `Game`, `Board`, `Spot`, polymorphic `Piece` subclasses (`King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`), and `Move` history.",
      solidPrinciplesApplied: [
        "SRP: Each Piece subclass encapsulates only its movement geometry.",
        "OCP / LSP: Board and Game treat all Piece subclasses uniformly via canMove().",
      ],
      designPatternsUsed: [
        { pattern: "Polymorphism / Strategy", justification: "Each Piece subclass implements its own canMove(board, start, end)." },
        { pattern: "Command", justification: "Encapsulates Move(start, end, pieceMoved, pieceKilled) for clean undo/PGN replay." },
      ],
      executionFlow:
        "`Game.makeMove(player, from, to)` -> `piece.canMove()` -> simulate on board to ensure own King is not in check -> commit move -> check opponent checkmate/stalemate.",
      extensibilityAndTradeoffs:
        "Command objects store captured pieces and castling/promotion flags so undo and PGN export remain trivial.",
    },
  },

  "sd-lld-case-13": {
    hldNetworkFlow: makeNet(
      "Smart IoT Vending Machine Fleet HLD",
      "Vending Kiosk -> IoT Gateway -> Inventory & Payment Service -> PostgreSQL + Kafka",
      "Customer selects snack B4, pays via UPI/card, and machine dispenses item",
      [
        { id: "kiosk", label: "Vending Kiosk", icon: "🥤", tech: "Embedded Linux + Coil", role: "Runs local State Machine", action: "Accepts selection/payment and drives dispenser motor", protocol: "MQTT / HTTPS", latency: "15ms" },
        { id: "gw", label: "IoT API Gateway", icon: "🛡️", tech: "AWS IoT / Envoy", role: "mTLS device auth", action: "Forwards payment auth & telemetry", protocol: "gRPC", latency: "5ms" },
        { id: "pay", label: "Payment & Fleet Svc", icon: "💳", tech: "Spring Boot", role: "PSP charge & stock sync", action: "Authorizes UPI/card and decrements rack inventory", protocol: "JDBC", latency: "12ms" },
        { id: "db", label: "PostgreSQL + Kafka", icon: "🗄️", tech: "Fleet Inventory", role: "Sales & restock alerts", action: "Logs sale and triggers restock alert if rack < 20%", latency: "6ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Accept cash/coins or digital UPI/card payment, select item code, dispense product, and return exact change.",
        "Handle out-of-stock, insufficient funds, cancellation refunds, and remote fleet restock alerts.",
      ],
      nonFunctionalRequirements: [
        "Local hardware resilience (must dispense cash purchases even if internet drops).",
        "Zero unrefunded charges if physical coil fails to drop item (optical drop sensor).",
      ],
      capacityEstimation:
        "50k vending machines × 100 sales/day = 5M tx/day (~60 avg / ~300 peak TPS).",
      birdEyeArchitecture:
        "Each kiosk runs an **embedded State Machine** locally. Digital payments hit the cloud **Payment Service** with idempotency keys; optical drop-sensor confirmation commits the charge or triggers auto-refund. Telemetry streams over **MQTT/Kafka** to Fleet Ops.",
      components: [
        { name: "Kiosk Controller", responsibility: "Drives UI, coin acceptor, optical drop sensor, and coil motor." },
        { name: "Fleet & Restock Service", responsibility: "Tracks per-rack inventory across 50k machines and schedules refill routes." },
      ],
      communicationAndDataFlow:
        "User picks `B4` -> Payment hold -> coil turns -> optical sensor confirms drop -> capture payment + emit `StockDecremented`.",
      databaseAndSchema:
        "PostgreSQL: `machines(id, location)`, `racks(machine_id, code, sku_id, qty)`, `vending_tx(tx_id, machine_id, code, amount, status)`.",
      cachingAndMessaging:
        "MQTT for bidirectional kiosk telemetry; Kafka for automated warehouse restock dispatching.",
      scalabilityAndReliability:
        "Pre-auth + capture-on-drop pattern guarantees customers are never charged for jammed coils.",
      bottlenecksAndTradeoffs:
        "Local cash state is authoritative on the kiosk; cloud syncs asynchronously via outbox.",
      futureImprovements:
        "Dynamic expiry-based discounting and touchless QR mobile checkout.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Kiosk Controller runs the `VendingMachine` context and `VendingState` State Machine shown in Part B.",
      solidPrinciplesApplied: [
        "SRP: Each VendingState handles only operations valid in that state.",
        "OCP: Add DigitalPayState without altering Coin/Dispense logic.",
      ],
      designPatternsUsed: [
        { pattern: "State", justification: "IdleState, HasMoneyState, SelectionState, DispenseState prevent invalid sequences." },
      ],
      executionFlow:
        "`insertCoin()` (Idle -> HasMoney) -> `selectProduct(code)` (validates stock & price) -> `dispense()` (decrements inventory, calculates change, returns to Idle).",
      extensibilityAndTradeoffs:
        "State pattern eliminates brittle `if (state == ...)` conditionals across every button handler.",
    },
  },

  "sd-lld-case-14": {
    hldNetworkFlow: makeNet(
      "Car Rental Platform (Zoomcar / Hertz) HLD",
      "Customer App -> API Gateway -> Fleet & Reservation Service -> PostgreSQL + Redis + Kafka",
      "Customer searches available SUVs for Oct 10-14 and reserves one atomically",
      [
        { id: "app", label: "Customer App", icon: "🚗", tech: "Web / Mobile", role: "Searches & books vehicles", action: "Sends GET /cars?city=BLR&from=...&to=...", protocol: "HTTPS", latency: "15ms" },
        { id: "gw", label: "API Gateway", icon: "🛡️", tech: "Kong / Envoy", role: "Auth & routing", action: "Routes search and booking calls", protocol: "gRPC", latency: "4ms" },
        { id: "res", label: "Reservation Service", icon: "📅", tech: "Spring Boot", role: "Prevents double-booking", action: "Uses PostgreSQL exclusion constraint on date range", protocol: "JDBC", latency: "9ms" },
        { id: "pg", label: "PostgreSQL", icon: "🗄️", tech: "GiST Range Index", role: "Vehicles & bookings", action: "Enforces non-overlapping [start, end) per vehicle_id", protocol: "Kafka", latency: "7ms" },
        { id: "notif", label: "Reminder Worker", icon: "🔔", tech: "Kafka Consumer", role: "Pickup & late-fee alerts", action: "Sends booking confirmation & return reminders", latency: "10ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Search available vehicles by store/city, category, and date range.",
        "Reserve a vehicle without overlapping bookings, calculate dynamic rental + late fees, and handle pickup/return.",
      ],
      nonFunctionalRequirements: [
        "Zero overlapping reservations for the same physical vehicle.",
        "Fast availability search (< 100ms).",
      ],
      capacityEstimation:
        "500k vehicles, 2M bookings/month (~100 search QPS, ~10 booking TPS average, ~200 peak).",
      birdEyeArchitecture:
        "**Search** reads from **Elasticsearch / Redis** indexed by store and vehicle type; **Reservation Service** writes to **PostgreSQL** using `EXCLUDE USING gist` on `daterange` to guarantee zero overlapping bookings.",
      components: [
        { name: "Fleet Search Service", responsibility: "Filters available vehicles by store, category, and date window." },
        { name: "Reservation Service", responsibility: "Atomically books date ranges and calculates pricing/late fees." },
      ],
      communicationAndDataFlow:
        "`POST /v1/reservations` -> `BEGIN TX` -> insert reservation with PostgreSQL range exclusion check -> charge deposit -> `COMMIT`.",
      databaseAndSchema:
        "PostgreSQL: `vehicles(id, store_id, type, daily_rate)`, `reservations(id, vehicle_id, user_id, period TSRANGE, status)` with `EXCLUDE USING gist (vehicle_id WITH =, period WITH &&)`.",
      cachingAndMessaging:
        "Redis caches store catalogs; Kafka triggers pickup reminders and billing invoices.",
      scalabilityAndReliability:
        "Shard by `store_id` / `region_id`; PostgreSQL GiST exclusion constraint prevents race conditions even across multiple app pods.",
      bottlenecksAndTradeoffs:
        "App-level `SELECT` then `INSERT` fails under concurrent bookings; DB `EXCLUDE USING gist` makes overlap physically impossible.",
      futureImprovements:
        "Keyless Bluetooth vehicle unlock and telematics mileage billing.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Reservation Service coordinates `RentalStore`, `Vehicle`, `Reservation`, `DateRange`, and `PricingStrategy`.",
      solidPrinciplesApplied: [
        "SRP: Vehicle stores specs; Reservation owns booking window & state; PricingStrategy computes fees.",
        "OCP: Add WeekendPricing or LateReturnPenaltyStrategy cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "Pluggable PricingStrategy (Daily, Hourly, Surge, LateFee)." },
        { pattern: "Factory", justification: "Constructs Car/SUV/Bike vehicle types." },
      ],
      executionFlow:
        "`RentalSystem.reserve(user, store, type, range)` -> finds vehicle with no overlapping `Reservation` -> creates `Reservation(CONFIRMED)` -> calculates quote via `PricingStrategy`.",
      extensibilityAndTradeoffs:
        "Interval overlap check `a.start < b.end && b.start < a.end` is clean and maps directly to PostgreSQL `TSRANGE`.",
    },
  },

  "sd-lld-case-16": {
    hldNetworkFlow: makeNet(
      "Hotel Booking System (Airbnb / Booking) HLD",
      "Traveler App -> API Gateway -> Inventory & Booking Service -> PostgreSQL + Redis + Kafka",
      "Guest searches rooms for Dec 20-23 and books a Deluxe Suite",
      [
        { id: "app", label: "Traveler App", icon: "🏨", tech: "Web / Mobile", role: "Searches & books rooms", action: "Sends GET /hotels/search and POST /bookings", protocol: "HTTPS", latency: "18ms" },
        { id: "gw", label: "API Gateway", icon: "🛡️", tech: "Envoy / Kong", role: "Auth & rate limiting", action: "Routes search and checkout requests", protocol: "gRPC", latency: "4ms" },
        { id: "bk", label: "Booking Service", icon: "🛎️", tech: "Spring Boot", role: "Inventory lock & payment", action: "Decrements nightly room_type inventory atomically", protocol: "JDBC", latency: "9ms" },
        { id: "pg", label: "PostgreSQL", icon: "🗄️", tech: "Sharded by hotel_id", role: "Nightly inventory & bookings", action: "Updates room_inventory(hotel_id, type, date) >= 1", protocol: "Kafka", latency: "7ms" },
        { id: "es", label: "Elasticsearch", icon: "🔍", tech: "Geo + Filter Search", role: "Hotel discovery", action: "Serves city/price/amenity search queries", latency: "10ms" },
      ]
    ),
    unifiedHld: {
      functionalRequirements: [
        "Search hotels by city, dates, guest count, and room type.",
        "Book rooms across multi-night date ranges without overbooking, apply seasonal pricing, and handle cancellations.",
      ],
      nonFunctionalRequirements: [
        "Zero double-booking of room inventory under flash holiday demand.",
        "Fast geo/filter search (< 100ms) across millions of properties.",
      ],
      capacityEstimation:
        "1M hotels × 10M rooms. 50M searches/day (~600 QPS, ~5k peak); 500k bookings/day (~6 TPS avg, ~100 peak).",
      birdEyeArchitecture:
        "**Elasticsearch** powers discovery queries; **Booking Service** manages per-night `room_type_inventory` rows in **PostgreSQL** (`available_count >= requested`) so multi-night bookings succeed or roll back atomically.",
      components: [
        { name: "Hotel Search Service", responsibility: "Queries Elasticsearch with geo-bounding box, price, and availability cache." },
        { name: "Inventory & Booking Service", responsibility: "Atomically decrements nightly inventory rows across `[checkIn, checkOut)`." },
        { name: "Pricing & Cancellation Engine", responsibility: "Computes seasonal rates and refund tiers." },
      ],
      communicationAndDataFlow:
        "`POST /v1/bookings` -> `BEGIN TX` -> `UPDATE room_inventory SET available = available - 1 WHERE hotel_id=? AND room_type=? AND date BETWEEN check_in AND check_out - 1 AND available >= 1` -> verify affected rows == nights -> insert booking -> `COMMIT`.",
      databaseAndSchema:
        "PostgreSQL: `room_inventory(hotel_id, room_type, stay_date, total_count, available_count)` (PK on `(hotel_id, room_type, stay_date)`), `bookings(id, user_id, hotel_id, check_in, check_out, total_amount, status)`.",
      cachingAndMessaging:
        "Redis caches hotel details and search availability; Kafka syncs inventory changes to Elasticsearch and sends confirmation emails.",
      scalabilityAndReliability:
        "Shard PostgreSQL by `hotel_id` so all nights for a hotel live on one shard; lock rows in deterministic date order to prevent deadlocks.",
      bottlenecksAndTradeoffs:
        "Checking individual physical room numbers during search doesn't scale; booking by `(room_type, stay_date)` count and assigning physical room at check-in is standard.",
      futureImprovements:
        "Controlled overbooking (1–2% airline-style) and dynamic ML yield pricing.",
    },
    unifiedLld: {
      hldToLldBridge:
        "The Booking Service runs `Hotel`, `RoomTypeInventory`, `Reservation`, `PricingStrategy`, and `CancellationPolicy`.",
      solidPrinciplesApplied: [
        "SRP: RoomInventory manages per-date availability; Reservation manages lifecycle; PricingStrategy computes nightly totals.",
        "OCP: Add SeasonalPricing or RefundPolicy implementations cleanly.",
      ],
      designPatternsUsed: [
        { pattern: "Strategy", justification: "SeasonalPricingStrategy and CancellationPolicyStrategy." },
        { pattern: "State / Saga", justification: "Reservation transitions: PENDING_PAYMENT -> CONFIRMED -> CHECKED_IN -> CANCELLED." },
      ],
      executionFlow:
        "`BookingService.book(hotel, type, checkIn, checkOut)` -> locks inventory dates in sorted order -> checks availability -> computes price -> creates `Reservation`.",
      extensibilityAndTradeoffs:
        "Locking date rows in ascending `LocalDate` order eliminates circular deadlocks between concurrent overlapping bookings.",
    },
  },
};
