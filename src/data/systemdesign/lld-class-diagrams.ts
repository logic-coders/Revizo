import { LLDClassDiagram } from "@/types";

export const lldClassDiagrams: Record<string, LLDClassDiagram> = {
  // ============================================================================
  // PART 1: TOP 10 LLD & MACHINE CODING CASE STUDIES (Aligned 1-to-1 with IDs)
  // ============================================================================

  "sd-lld-case-1": {
    title: "Parking Lot System UML Class Architecture",
    subtitle: "Singleton Lot Coordinator, Strategy Spot Allocation & Polymorphic Vehicles/Spots",
    designPatterns: ["Singleton Pattern", "Strategy Pattern", "Factory Pattern"],
    classes: [
      {
        name: "ParkingLot",
        stereotype: "class",
        patternTag: "Singleton Coordinator",
        description: "Manages floors, entry/exit panels, spot allocation strategy, and active tickets",
        attributes: [
          { visibility: "-", name: "floors", type: "List<ParkingFloor>" },
          { visibility: "-", name: "parkingStrategy", type: "ParkingStrategy" },
          { visibility: "-", name: "pricingStrategy", type: "PricingStrategy" }
        ],
        methods: [
          { visibility: "+", name: "parkVehicle", parameters: "vehicle: Vehicle", returnType: "Ticket" },
          { visibility: "+", name: "unparkVehicle", parameters: "ticket: Ticket", returnType: "double" }
        ]
      },
      {
        name: "ParkingStrategy",
        stereotype: "interface",
        patternTag: "Strategy Interface",
        description: "Pluggable algorithm picking nearest or best-fit vacant spot",
        attributes: [],
        methods: [
          { visibility: "+", name: "findSpot", parameters: "floors: List<ParkingFloor>, v: Vehicle", returnType: "ParkingSpot" }
        ]
      },
      {
        name: "NearestEntranceStrategy",
        stereotype: "class",
        patternTag: "Concrete Strategy",
        description: "Uses per-gate min-heap to return closest vacant compatible bay in O(log N)",
        attributes: [],
        methods: [
          { visibility: "+", name: "findSpot", parameters: "floors: List<ParkingFloor>, v: Vehicle", returnType: "ParkingSpot" }
        ]
      },
      {
        name: "ParkingFloor",
        stereotype: "class",
        description: "Partitions spots per floor to avoid global lock contention across gates",
        attributes: [
          { visibility: "-", name: "floorNumber", type: "int" },
          { visibility: "-", name: "spots", type: "Map<SpotType, Queue<ParkingSpot>>" }
        ],
        methods: [
          { visibility: "+", name: "getAvailableSpot", parameters: "type: SpotType", returnType: "ParkingSpot" }
        ]
      },
      {
        name: "ParkingSpot",
        stereotype: "abstract",
        description: "Abstract bay holding spot occupancy and distance weights",
        attributes: [
          { visibility: "#", name: "spotId", type: "String" },
          { visibility: "#", name: "isOccupied", type: "boolean" },
          { visibility: "#", name: "currentVehicle", type: "Vehicle" }
        ],
        methods: [
          { visibility: "+", name: "assignVehicle", parameters: "v: Vehicle", returnType: "boolean" },
          { visibility: "+", name: "vacateSpot", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "Vehicle",
        stereotype: "abstract",
        description: "Base vehicle carrying license plate and required size category",
        attributes: [
          { visibility: "#", name: "licensePlate", type: "String" },
          { visibility: "#", name: "type", type: "VehicleType" }
        ],
        methods: [
          { visibility: "+", name: "getType", parameters: "", returnType: "VehicleType" }
        ]
      },
      {
        name: "Ticket",
        stereotype: "class",
        description: "Entry timestamp receipt bound to allocated bay and vehicle",
        attributes: [
          { visibility: "-", name: "ticketId", type: "String" },
          { visibility: "-", name: "entryTime", type: "long" },
          { visibility: "-", name: "allocatedSpot", type: "ParkingSpot" }
        ],
        methods: [
          { visibility: "+", name: "calculateDuration", parameters: "", returnType: "long" }
        ]
      }
    ],
    relationships: [
      { from: "ParkingLot", to: "ParkingFloor", type: "composition", label: "owns floors", multiplicity: "1..*" },
      { from: "ParkingLot", to: "ParkingStrategy", type: "aggregation", label: "uses strategy", multiplicity: "1" },
      { from: "NearestEntranceStrategy", to: "ParkingStrategy", type: "implements", label: "implements" },
      { from: "ParkingFloor", to: "ParkingSpot", type: "composition", label: "contains spots", multiplicity: "1..*" },
      { from: "ParkingSpot", to: "Vehicle", type: "aggregation", label: "parks", multiplicity: "0..1" },
      { from: "Ticket", to: "ParkingSpot", type: "aggregation", label: "references", multiplicity: "1" }
    ]
  },

  "sd-lld-case-2": {
    title: "Elevator Management System UML Class Architecture",
    subtitle: "Controller Mediator, Strategy LOOK/SCAN Dispatcher & Elevator State Machine",
    designPatterns: ["State Pattern", "Strategy Pattern", "Observer Pattern"],
    classes: [
      {
        name: "ElevatorController",
        stereotype: "class",
        patternTag: "Controller / Mediator",
        description: "Central dispatcher picking optimal elevator car for inbound hall calls",
        attributes: [
          { visibility: "-", name: "elevatorCars", type: "List<ElevatorCar>" },
          { visibility: "-", name: "dispatcherStrategy", type: "DispatcherStrategy" }
        ],
        methods: [
          { visibility: "+", name: "submitExternalRequest", parameters: "floor: int, dir: Direction", returnType: "void" },
          { visibility: "+", name: "step", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "DispatcherStrategy",
        stereotype: "interface",
        patternTag: "Strategy Pattern",
        description: "Selects optimal elevator car via proximity + direction mismatch cost",
        attributes: [],
        methods: [
          { visibility: "+", name: "selectCar", parameters: "cars: List<ElevatorCar>, req: Request", returnType: "ElevatorCar" }
        ]
      },
      {
        name: "LookDispatcherStrategy",
        stereotype: "class",
        patternTag: "Concrete Strategy",
        description: "Schedules same-direction stops greedily before reversing without starvation",
        attributes: [],
        methods: [
          { visibility: "+", name: "selectCar", parameters: "cars: List<ElevatorCar>, req: Request", returnType: "ElevatorCar" }
        ]
      },
      {
        name: "ElevatorCar",
        stereotype: "class",
        description: "Car tracking current floor, active state, and sorted TreeSet stop queues",
        attributes: [
          { visibility: "-", name: "id", type: "int" },
          { visibility: "-", name: "currentFloor", type: "int" },
          { visibility: "-", name: "state", type: "ElevatorState" },
          { visibility: "-", name: "upStops", type: "TreeSet<Integer>" },
          { visibility: "-", name: "downStops", type: "TreeSet<Integer>" }
        ],
        methods: [
          { visibility: "+", name: "moveNextFloor", parameters: "", returnType: "void" },
          { visibility: "+", name: "addInternalRequest", parameters: "floor: int", returnType: "void" }
        ]
      },
      {
        name: "ElevatorState",
        stereotype: "interface",
        patternTag: "State Pattern",
        description: "Encapsulates MovingUp, MovingDown, Idle, and Emergency fire-override transitions",
        attributes: [],
        methods: [
          { visibility: "+", name: "move", parameters: "car: ElevatorCar", returnType: "void" },
          { visibility: "+", name: "triggerEmergency", parameters: "car: ElevatorCar", returnType: "void" }
        ]
      },
      {
        name: "Request",
        stereotype: "class",
        description: "Encapsulates source/destination floors and UP/DOWN request direction",
        attributes: [
          { visibility: "-", name: "floor", type: "int" },
          { visibility: "-", name: "direction", type: "Direction" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "ElevatorController", to: "ElevatorCar", type: "composition", label: "coordinates cars", multiplicity: "1..*" },
      { from: "ElevatorController", to: "DispatcherStrategy", type: "aggregation", label: "delegates dispatch", multiplicity: "1" },
      { from: "LookDispatcherStrategy", to: "DispatcherStrategy", type: "implements", label: "implements" },
      { from: "ElevatorCar", to: "ElevatorState", type: "composition", label: "holds state", multiplicity: "1" },
      { from: "ElevatorController", to: "Request", type: "dependency", label: "routes request" }
    ]
  },

  "sd-lld-case-3": {
    title: "N x N Tic-Tac-Toe UML Class Architecture",
    subtitle: "O(1) Row/Col/Diagonal Counter Arrays & Command Pattern Move Undo History",
    designPatterns: ["Command Pattern", "Strategy Pattern"],
    classes: [
      {
        name: "TicTacToeGame",
        stereotype: "class",
        patternTag: "Game Controller",
        description: "Coordinates turn Deque, executes moves, and tracks undo history stack",
        attributes: [
          { visibility: "-", name: "board", type: "Board" },
          { visibility: "-", name: "players", type: "Deque<Player>" },
          { visibility: "-", name: "moveHistory", type: "Deque<MoveCommand>" }
        ],
        methods: [
          { visibility: "+", name: "makeMove", parameters: "row: int, col: int", returnType: "boolean" },
          { visibility: "+", name: "undoLastMove", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "Board",
        stereotype: "class",
        description: "NxN grid keeping row/col/diagonal counters for O(1) winner checks",
        attributes: [
          { visibility: "-", name: "size", type: "int" },
          { visibility: "-", name: "grid", type: "PlayingPiece[][]" },
          { visibility: "-", name: "rowSums", type: "int[]" },
          { visibility: "-", name: "colSums", type: "int[]" }
        ],
        methods: [
          { visibility: "+", name: "placePiece", parameters: "r: int, c: int, playerVal: int", returnType: "boolean" },
          { visibility: "+", name: "isWin", parameters: "r: int, c: int", returnType: "boolean" }
        ]
      },
      {
        name: "Player",
        stereotype: "class",
        description: "Holds player identity, signed weight (+1 / -1), and PlayingPiece",
        attributes: [
          { visibility: "-", name: "name", type: "String" },
          { visibility: "-", name: "piece", type: "PlayingPiece" }
        ],
        methods: []
      },
      {
        name: "PlayingPiece",
        stereotype: "abstract",
        description: "Extensible symbol abstraction (X, O, Triangle, etc.)",
        attributes: [
          { visibility: "#", name: "pieceType", type: "PieceType" }
        ],
        methods: [
          { visibility: "+", name: "getPieceType", parameters: "", returnType: "PieceType" }
        ]
      },
      {
        name: "MoveCommand",
        stereotype: "class",
        patternTag: "Command Pattern",
        description: "Records move coordinates so Board counters decrement cleanly on Undo",
        attributes: [
          { visibility: "-", name: "row", type: "int" },
          { visibility: "-", name: "col", type: "int" },
          { visibility: "-", name: "player", type: "Player" }
        ],
        methods: [
          { visibility: "+", name: "execute", parameters: "", returnType: "void" },
          { visibility: "+", name: "undo", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "TicTacToeGame", to: "Board", type: "composition", label: "owns board", multiplicity: "1" },
      { from: "TicTacToeGame", to: "Player", type: "aggregation", label: "manages turns", multiplicity: "2..*" },
      { from: "TicTacToeGame", to: "MoveCommand", type: "composition", label: "pushes undo stack", multiplicity: "*" },
      { from: "Board", to: "PlayingPiece", type: "aggregation", label: "stores pieces", multiplicity: "N*N" },
      { from: "Player", to: "PlayingPiece", type: "composition", label: "plays symbol", multiplicity: "1" }
    ]
  },

  "sd-lld-case-4": {
    title: "Snake & Ladder Board Game UML Class Architecture",
    subtitle: "Unified Jumper Portal Model, Pluggable Dice Strategy & FIFO Turn Queue",
    designPatterns: ["Strategy Pattern", "Game Loop Pattern"],
    classes: [
      {
        name: "GameEngine",
        stereotype: "class",
        patternTag: "Game Controller",
        description: "Manages FIFO player turns, dice rolls, jumper hops, and win conditions",
        attributes: [
          { visibility: "-", name: "board", type: "Board" },
          { visibility: "-", name: "players", type: "Deque<Player>" },
          { visibility: "-", name: "dice", type: "DiceStrategy" }
        ],
        methods: [
          { visibility: "+", name: "startGame", parameters: "", returnType: "void" },
          { visibility: "+", name: "playTurn", parameters: "p: Player", returnType: "boolean" }
        ]
      },
      {
        name: "DiceStrategy",
        stereotype: "interface",
        patternTag: "Strategy Interface",
        description: "Allows swapping 1-die, N-dice sum, or loaded bonus dice rules cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "roll", parameters: "", returnType: "int" }
        ]
      },
      {
        name: "StandardDice",
        stereotype: "class",
        patternTag: "Concrete Strategy",
        description: "Generates uniform 1..6 steps across configured dice count",
        attributes: [
          { visibility: "-", name: "diceCount", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "roll", parameters: "", returnType: "int" }
        ]
      },
      {
        name: "Board",
        stereotype: "class",
        description: "NxN numbered board storing fast cell-to-Jumper portal mappings",
        attributes: [
          { visibility: "-", name: "size", type: "int" },
          { visibility: "-", name: "jumpers", type: "Map<Integer, Jumper>" }
        ],
        methods: [
          { visibility: "+", name: "resolvePosition", parameters: "pos: int", returnType: "int" }
        ]
      },
      {
        name: "Jumper",
        stereotype: "class",
        patternTag: "Unified DRY Abstraction",
        description: "Models both Ladder (start < end) and Snake (start > end) in one entity",
        attributes: [
          { visibility: "-", name: "start", type: "int" },
          { visibility: "-", name: "end", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "isLadder", parameters: "", returnType: "boolean" }
        ]
      },
      {
        name: "Player",
        stereotype: "class",
        description: "Tracks current square coordinate and consecutive roll-6 streaks",
        attributes: [
          { visibility: "-", name: "name", type: "String" },
          { visibility: "-", name: "position", type: "int" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "GameEngine", to: "Board", type: "composition", label: "owns board", multiplicity: "1" },
      { from: "GameEngine", to: "DiceStrategy", type: "aggregation", label: "rolls via", multiplicity: "1" },
      { from: "GameEngine", to: "Player", type: "aggregation", label: "rotates turns", multiplicity: "2..*" },
      { from: "StandardDice", to: "DiceStrategy", type: "implements", label: "implements" },
      { from: "Board", to: "Jumper", type: "composition", label: "maps portals", multiplicity: "*" }
    ]
  },

  "sd-lld-case-5": {
    title: "Splitwise Expense Sharing System UML Class Architecture",
    subtitle: "Factory/Strategy Splits (Equal, Exact, Percent) & Greedy Min-Cash-Flow Heaps",
    designPatterns: ["Factory Pattern", "Strategy Pattern", "Observer Pattern"],
    classes: [
      {
        name: "ExpenseManager",
        stereotype: "class",
        patternTag: "Facade / Service",
        description: "Creates group expenses, validates splits, and maintains pairwise ledger",
        attributes: [
          { visibility: "-", name: "userMap", type: "Map<String, User>" },
          { visibility: "-", name: "balanceSheet", type: "Map<String, BigDecimal>" },
          { visibility: "-", name: "simplifier", type: "DebtSimplifier" }
        ],
        methods: [
          { visibility: "+", name: "addExpense", parameters: "req: ExpenseRequest", returnType: "Expense" },
          { visibility: "+", name: "settleGroupDebts", parameters: "groupId: String", returnType: "List<Transaction>" }
        ]
      },
      {
        name: "Expense",
        stereotype: "abstract",
        description: "Abstract financial expense carrying payer, BigDecimal total, and splits",
        attributes: [
          { visibility: "#", name: "id", type: "String" },
          { visibility: "#", name: "amountCents", type: "long" },
          { visibility: "#", name: "paidBy", type: "User" },
          { visibility: "#", name: "splits", type: "List<Split>" }
        ],
        methods: [
          { visibility: "+", name: "validate", parameters: "", returnType: "boolean" }
        ]
      },
      {
        name: "EqualExpense",
        stereotype: "class",
        patternTag: "Concrete Expense",
        description: "Divides cents evenly and assigns remainder pennies fairly",
        attributes: [],
        methods: [
          { visibility: "+", name: "validate", parameters: "", returnType: "boolean" }
        ]
      },
      {
        name: "Split",
        stereotype: "class",
        description: "Represents an individual participant owe share within an expense",
        attributes: [
          { visibility: "-", name: "user", type: "User" },
          { visibility: "-", name: "amountCents", type: "long" }
        ],
        methods: [
          { visibility: "+", name: "getAmountCents", parameters: "", returnType: "long" }
        ]
      },
      {
        name: "DebtSimplifier",
        stereotype: "class",
        patternTag: "Greedy Dual-Heap Algorithm",
        description: "Uses Max-Creditor and Max-Debtor heaps to settle balances in <= N-1 transfers",
        attributes: [],
        methods: [
          { visibility: "+", name: "simplify", parameters: "netBalances: Map<String, Long>", returnType: "List<Transaction>" }
        ]
      },
      {
        name: "User",
        stereotype: "class",
        description: "Member participating across shared expenses and settlement groups",
        attributes: [
          { visibility: "-", name: "userId", type: "String" },
          { visibility: "-", name: "name", type: "String" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "ExpenseManager", to: "Expense", type: "composition", label: "creates & stores", multiplicity: "*" },
      { from: "ExpenseManager", to: "DebtSimplifier", type: "dependency", label: "delegates graph settle" },
      { from: "EqualExpense", to: "Expense", type: "extends", label: "extends" },
      { from: "Expense", to: "Split", type: "composition", label: "splits into", multiplicity: "1..*" },
      { from: "Split", to: "User", type: "aggregation", label: "belongs to", multiplicity: "1" }
    ]
  },

  "sd-lld-case-6": {
    title: "BookMyShow Ticket Booking UML Class Architecture",
    subtitle: "Two-Phase Seat TTL Locking, Deadlock-Free Sorting & Booking State Machine",
    designPatterns: ["State Pattern", "Strategy Pattern", "Distributed Lock"],
    classes: [
      {
        name: "BookingService",
        stereotype: "class",
        patternTag: "Orchestrator Service",
        description: "Coordinates sorted seat locking, dynamic pricing, and atomic confirmation",
        attributes: [
          { visibility: "-", name: "seatLockProvider", type: "SeatLockProvider" },
          { visibility: "-", name: "pricingStrategy", type: "PricingStrategy" }
        ],
        methods: [
          { visibility: "+", name: "lockAndCreateBooking", parameters: "showId: String, seatIds: List<String>, user: User", returnType: "Booking" },
          { visibility: "+", name: "confirmBooking", parameters: "bookingId: String, paymentId: String", returnType: "Booking" }
        ]
      },
      {
        name: "SeatLockProvider",
        stereotype: "interface",
        patternTag: "Concurrency Lock Contract",
        description: "Acquires 10-minute temporary TTL holds atomically in sorted order",
        attributes: [],
        methods: [
          { visibility: "+", name: "lockSeats", parameters: "show: Show, seats: List<ShowSeat>, user: User", returnType: "void" },
          { visibility: "+", name: "unlockSeats", parameters: "show: Show, seats: List<ShowSeat>", returnType: "void" }
        ]
      },
      {
        name: "RedisSeatLockProvider",
        stereotype: "class",
        patternTag: "Distributed Redis Implementation",
        description: "Sorts seat IDs ascending (preventing deadlocks) and runs SET NX TTL locks",
        attributes: [
          { visibility: "-", name: "lockTimeoutSeconds", type: "long" }
        ],
        methods: [
          { visibility: "+", name: "lockSeats", parameters: "show: Show, seats: List<ShowSeat>, user: User", returnType: "void" }
        ]
      },
      {
        name: "Show",
        stereotype: "class",
        description: "Specific movie screening inside a Cinema Screen holding ShowSeat statuses",
        attributes: [
          { visibility: "-", name: "showId", type: "String" },
          { visibility: "-", name: "movie", type: "Movie" },
          { visibility: "-", name: "seats", type: "List<ShowSeat>" }
        ],
        methods: [
          { visibility: "+", name: "getAvailableSeats", parameters: "", returnType: "List<ShowSeat>" }
        ]
      },
      {
        name: "ShowSeat",
        stereotype: "class",
        description: "Per-show inventory unit with tier (VIP/Gold/Silver) and status",
        attributes: [
          { visibility: "-", name: "seatId", type: "String" },
          { visibility: "-", name: "tier", type: "SeatTier" },
          { visibility: "-", name: "status", type: "SeatStatus" }
        ],
        methods: []
      },
      {
        name: "Booking",
        stereotype: "class",
        patternTag: "FSM Entity (Created -> Confirmed / Expired)",
        description: "Tracks reserved ShowSeats, payment status, and expiration lifecycle",
        attributes: [
          { visibility: "-", name: "bookingId", type: "String" },
          { visibility: "-", name: "bookedSeats", type: "List<ShowSeat>" },
          { visibility: "-", name: "status", type: "BookingStatus" }
        ],
        methods: [
          { visibility: "+", name: "confirm", parameters: "", returnType: "void" },
          { visibility: "+", name: "expire", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "BookingService", to: "SeatLockProvider", type: "aggregation", label: "acquires TTL lock", multiplicity: "1" },
      { from: "RedisSeatLockProvider", to: "SeatLockProvider", type: "implements", label: "implements" },
      { from: "BookingService", to: "Booking", type: "dependency", label: "creates & confirms" },
      { from: "Show", to: "ShowSeat", type: "composition", label: "tracks inventory", multiplicity: "1..*" },
      { from: "Booking", to: "ShowSeat", type: "aggregation", label: "reserves seats", multiplicity: "1..*" }
    ]
  },

  "sd-lld-case-7": {
    title: "Async Logging Framework (Log4j / SLF4J) UML Class Architecture",
    subtitle: "Chain of Responsibility (Severity Levels), Async RingBuffer Queue & Appender Sinks",
    designPatterns: ["Singleton Pattern", "Chain of Responsibility", "Observer / Strategy"],
    classes: [
      {
        name: "LogManager",
        stereotype: "class",
        patternTag: "Singleton Factory",
        description: "Configures logger hierarchy, root severity thresholds, and shared async dispatcher",
        attributes: [
          { visibility: "-", name: "registry", type: "ConcurrentHashMap<String, Logger>" }
        ],
        methods: [
          { visibility: "+", name: "getLogger", parameters: "name: String", returnType: "Logger" }
        ]
      },
      {
        name: "Logger",
        stereotype: "class",
        description: "App thread entry point building LogMessage and pushing non-blockingly",
        attributes: [
          { visibility: "-", name: "minLevel", type: "LogLevel" },
          { visibility: "-", name: "dispatcher", type: "AsyncLogDispatcher" }
        ],
        methods: [
          { visibility: "+", name: "log", parameters: "level: LogLevel, msg: String", returnType: "void" },
          { visibility: "+", name: "error", parameters: "msg: String, ex: Throwable", returnType: "void" }
        ]
      },
      {
        name: "AsyncLogDispatcher",
        stereotype: "class",
        patternTag: "Producer-Consumer Queue",
        description: "Pre-allocated RingBuffer / BlockingQueue draining events cleanly on daemon thread",
        attributes: [
          { visibility: "-", name: "queue", type: "BlockingQueue<LogMessage>" },
          { visibility: "-", name: "appenders", type: "List<LogAppender>" }
        ],
        methods: [
          { visibility: "+", name: "offer", parameters: "event: LogMessage", returnType: "boolean" },
          { visibility: "-", name: "flushLoop", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "LogAppender",
        stereotype: "interface",
        patternTag: "Sink Strategy",
        description: "Destination contract formatting and writing messages out-of-band",
        attributes: [],
        methods: [
          { visibility: "+", name: "append", parameters: "event: LogMessage", returnType: "void" }
        ]
      },
      {
        name: "ConsoleAppender",
        stereotype: "class",
        patternTag: "Concrete Appender",
        description: "Writes formatted structured JSON/ANSI lines to stdout",
        attributes: [],
        methods: [
          { visibility: "+", name: "append", parameters: "event: LogMessage", returnType: "void" }
        ]
      },
      {
        name: "RollingFileAppender",
        stereotype: "class",
        patternTag: "Concrete Appender",
        description: "Rotates files past 50MB and compresses historical archives with GZIP",
        attributes: [
          { visibility: "-", name: "maxFileBytes", type: "long" },
          { visibility: "-", name: "filePath", type: "Path" }
        ],
        methods: [
          { visibility: "+", name: "append", parameters: "event: LogMessage", returnType: "void" },
          { visibility: "-", name: "rotateAndCompress", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "LogMessage",
        stereotype: "class",
        description: "Immutable event payload stamped with timestamp, thread name, and level",
        attributes: [
          { visibility: "-", name: "level", type: "LogLevel" },
          { visibility: "-", name: "timestamp", type: "long" },
          { visibility: "-", name: "threadName", type: "String" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "LogManager", to: "Logger", type: "dependency", label: "creates & caches" },
      { from: "Logger", to: "AsyncLogDispatcher", type: "aggregation", label: "enqueues non-blocking", multiplicity: "1" },
      { from: "Logger", to: "LogMessage", type: "dependency", label: "builds event" },
      { from: "AsyncLogDispatcher", to: "LogAppender", type: "aggregation", label: "fans out to sinks", multiplicity: "1..*" },
      { from: "ConsoleAppender", to: "LogAppender", type: "implements", label: "implements" },
      { from: "RollingFileAppender", to: "LogAppender", type: "implements", label: "implements" }
    ]
  },

  "sd-lld-case-8": {
    title: "Thread-Safe In-Memory LRU Cache UML Class Architecture",
    subtitle: "O(1) HashMap + Sentinel Doubly Linked List with Pluggable Eviction & Striped Locking",
    designPatterns: ["Strategy Pattern", "Striped Concurrency", "Sentinel Pattern"],
    classes: [
      {
        name: "Cache",
        stereotype: "interface",
        patternTag: "Core Cache Contract",
        description: "Public cache contract supporting O(1) lookups, TTL expiry, and writes",
        attributes: [],
        methods: [
          { visibility: "+", name: "get", parameters: "key: K", returnType: "V" },
          { visibility: "+", name: "put", parameters: "key: K, val: V, ttlMs: long", returnType: "void" }
        ]
      },
      {
        name: "LRUCache",
        stereotype: "class",
        patternTag: "Concrete Implementation",
        description: "Coordinates HashMap O(1) indexing with DLL ordering and striped ReentrantLocks",
        attributes: [
          { visibility: "-", name: "capacity", type: "int" },
          { visibility: "-", name: "map", type: "Map<K, CacheNode<K,V>>" },
          { visibility: "-", name: "dll", type: "DoublyLinkedList<K,V>" },
          { visibility: "-", name: "lock", type: "ReentrantLock" }
        ],
        methods: [
          { visibility: "+", name: "get", parameters: "key: K", returnType: "V" },
          { visibility: "+", name: "put", parameters: "key: K, val: V, ttlMs: long", returnType: "void" }
        ]
      },
      {
        name: "DoublyLinkedList",
        stereotype: "class",
        patternTag: "Sentinel Head/Tail Structure",
        description: "Dummy head/tail nodes eliminate null checks on promote-to-head and tail eviction",
        attributes: [
          { visibility: "-", name: "head", type: "CacheNode<K,V>" },
          { visibility: "-", name: "tail", type: "CacheNode<K,V>" }
        ],
        methods: [
          { visibility: "+", name: "moveToFront", parameters: "node: CacheNode<K,V>", returnType: "void" },
          { visibility: "+", name: "removeTail", parameters: "", returnType: "CacheNode<K,V>" }
        ]
      },
      {
        name: "CacheNode",
        stereotype: "class",
        description: "Stores entry key, value, prev/next pointers, and expiresAt epoch millis",
        attributes: [
          { visibility: "-", name: "key", type: "K" },
          { visibility: "-", name: "value", type: "V" },
          { visibility: "-", name: "expiresAt", type: "long" }
        ],
        methods: [
          { visibility: "+", name: "isExpired", parameters: "", returnType: "boolean" }
        ]
      },
      {
        name: "EvictionPolicy",
        stereotype: "interface",
        patternTag: "Strategy Interface",
        description: "Optional pluggable hook swapping LRU, LFU, or FIFO key eviction policies",
        attributes: [],
        methods: [
          { visibility: "+", name: "recordAccess", parameters: "key: K", returnType: "void" },
          { visibility: "+", name: "evictKey", parameters: "", returnType: "K" }
        ]
      }
    ],
    relationships: [
      { from: "LRUCache", to: "Cache", type: "implements", label: "implements" },
      { from: "LRUCache", to: "DoublyLinkedList", type: "composition", label: "orders recency", multiplicity: "1" },
      { from: "LRUCache", to: "EvictionPolicy", type: "aggregation", label: "delegates policy", multiplicity: "1" },
      { from: "DoublyLinkedList", to: "CacheNode", type: "composition", label: "links nodes O(1)", multiplicity: "0..*" }
    ]
  },

  "sd-lld-case-9": {
    title: "Cricbuzz Live Cricket Scoreboard UML Class Architecture",
    subtitle: "Observer Broadcast (Ball-by-Ball Events), Command Undo & DLS Target Strategy",
    designPatterns: ["Observer Pattern", "Command Pattern", "Strategy Pattern"],
    classes: [
      {
        name: "MatchSubject",
        stereotype: "interface",
        patternTag: "Subject (Observer Pattern)",
        description: "Registers live scorecard, commentary, and push notification observers",
        attributes: [],
        methods: [
          { visibility: "+", name: "registerObserver", parameters: "obs: ScoreObserver", returnType: "void" },
          { visibility: "+", name: "notifyObservers", parameters: "event: BallEvent", returnType: "void" }
        ]
      },
      {
        name: "Match",
        stereotype: "class",
        patternTag: "Concrete Subject",
        description: "Maintains innings, overs, teams, and emits immutable BallEvents on each delivery",
        attributes: [
          { visibility: "-", name: "matchId", type: "String" },
          { visibility: "-", name: "innings", type: "List<Inning>" },
          { visibility: "-", name: "observers", type: "List<ScoreObserver>" },
          { visibility: "-", name: "targetStrategy", type: "TargetStrategy" }
        ],
        methods: [
          { visibility: "+", name: "recordBall", parameters: "ball: BallEvent", returnType: "void" },
          { visibility: "+", name: "undoBall", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "ScoreObserver",
        stereotype: "interface",
        patternTag: "Observer Interface",
        description: "Subscriber contract triggered on runs, wickets, extras, and over ends",
        attributes: [],
        methods: [
          { visibility: "+", name: "onBallUpdate", parameters: "event: BallEvent", returnType: "void" }
        ]
      },
      {
        name: "CommentaryService",
        stereotype: "class",
        patternTag: "Concrete Observer",
        description: "Translates raw BallEvent metadata into rich localized text commentary",
        attributes: [
          { visibility: "-", name: "feed", type: "List<String>" }
        ],
        methods: [
          { visibility: "+", name: "onBallUpdate", parameters: "event: BallEvent", returnType: "void" }
        ]
      },
      {
        name: "ScorecardDisplay",
        stereotype: "class",
        patternTag: "Concrete Observer",
        description: "Rotates batter strike on odd runs/over completion and pushes UI updates",
        attributes: [],
        methods: [
          { visibility: "+", name: "onBallUpdate", parameters: "event: BallEvent", returnType: "void" }
        ]
      },
      {
        name: "TargetStrategy",
        stereotype: "interface",
        patternTag: "Strategy Pattern (Standard vs DLS)",
        description: "Computes par target dynamically during standard vs rain-interrupted matches",
        attributes: [],
        methods: [
          { visibility: "+", name: "calculateTarget", parameters: "match: Match", returnType: "int" }
        ]
      },
      {
        name: "BallEvent",
        stereotype: "class",
        description: "Immutable ball outcome record (runs, extra type, wicket flag, striker)",
        attributes: [
          { visibility: "-", name: "runs", type: "int" },
          { visibility: "-", name: "isWideOrNoBall", type: "boolean" },
          { visibility: "-", name: "wicket", type: "Wicket" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "Match", to: "MatchSubject", type: "implements", label: "implements" },
      { from: "Match", to: "ScoreObserver", type: "aggregation", label: "notifies async", multiplicity: "*" },
      { from: "Match", to: "TargetStrategy", type: "aggregation", label: "computes DLS target", multiplicity: "1" },
      { from: "Match", to: "BallEvent", type: "dependency", label: "records & emits" },
      { from: "CommentaryService", to: "ScoreObserver", type: "implements", label: "implements" },
      { from: "ScorecardDisplay", to: "ScoreObserver", type: "implements", label: "implements" }
    ]
  },

  "sd-lld-case-10": {
    title: "ATM Controller UML Class Architecture",
    subtitle: "State Machine Pattern (Lifecycle Transitions) & Chain of Responsibility (Cash Dispenser)",
    designPatterns: ["State Pattern", "Chain of Responsibility Pattern", "Singleton Pattern"],
    classes: [
      {
        name: "ATMController",
        stereotype: "class",
        patternTag: "Context (State Pattern)",
        description: "Central orchestrator maintaining current ATM state, inventory, and hardware",
        attributes: [
          { visibility: "-", name: "currentState", type: "ATMState" },
          { visibility: "-", name: "cashDispenser", type: "CashDispenser" },
          { visibility: "-", name: "atmBalance", type: "double" },
          { visibility: "-", name: "insertedCard", type: "Card" }
        ],
        methods: [
          { visibility: "+", name: "changeState", parameters: "newState: ATMState", returnType: "void" },
          { visibility: "+", name: "insertCard", parameters: "card: Card", returnType: "void" },
          { visibility: "+", name: "authenticatePin", parameters: "pin: int", returnType: "boolean" },
          { visibility: "+", name: "withdrawCash", parameters: "amount: double", returnType: "void" }
        ]
      },
      {
        name: "ATMState",
        stereotype: "interface",
        patternTag: "State Interface",
        description: "Defines contracts for all allowable user actions across lifecycle phases",
        attributes: [],
        methods: [
          { visibility: "+", name: "insertCard", parameters: "atm: ATMController, card: Card", returnType: "void" },
          { visibility: "+", name: "authenticatePin", parameters: "atm: ATMController, pin: int", returnType: "boolean" },
          { visibility: "+", name: "withdrawCash", parameters: "atm: ATMController, amount: double", returnType: "void" }
        ]
      },
      {
        name: "IdleState",
        stereotype: "class",
        patternTag: "Concrete State",
        description: "Default state waiting for card insertion; rejects PIN/cash withdrawals",
        attributes: [],
        methods: [
          { visibility: "+", name: "insertCard", parameters: "atm: ATMController, card: Card", returnType: "void" }
        ]
      },
      {
        name: "HasCardState",
        stereotype: "class",
        patternTag: "Concrete State",
        description: "Card inserted; prompts PIN and enforces max 3 failed attempts",
        attributes: [
          { visibility: "-", name: "failedAttempts", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "authenticatePin", parameters: "atm: ATMController, pin: int", returnType: "boolean" }
        ]
      },
      {
        name: "DispensingState",
        stereotype: "class",
        patternTag: "Concrete State",
        description: "Triggers physical bill dispensing via Chain of Responsibility handlers",
        attributes: [],
        methods: [
          { visibility: "+", name: "withdrawCash", parameters: "atm: ATMController, amount: double", returnType: "void" }
        ]
      },
      {
        name: "CashDispenser",
        stereotype: "abstract",
        patternTag: "Chain Handler",
        description: "Dispenses notes of specific denomination and delegates remainder downstream",
        attributes: [
          { visibility: "#", name: "nextDispenser", type: "CashDispenser" },
          { visibility: "#", name: "denominationValue", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "setNextDispenser", parameters: "next: CashDispenser", returnType: "void" },
          { visibility: "+", name: "dispense", parameters: "amount: int", returnType: "void" }
        ]
      },
      {
        name: "HundredDollarDispenser",
        stereotype: "class",
        patternTag: "Concrete Handler ($100)",
        description: "Dispenses $100 bills first, then forwards remainder to $50/$20 dispensers",
        attributes: [
          { visibility: "-", name: "availableNotes", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "dispense", parameters: "amount: int", returnType: "void" }
        ]
      },
      {
        name: "Card",
        stereotype: "class",
        description: "Plastic card carrying card metadata linked to customer BankAccount",
        attributes: [
          { visibility: "-", name: "cardNumber", type: "String" },
          { visibility: "-", name: "bankAccount", type: "BankAccount" }
        ],
        methods: [
          { visibility: "+", name: "validatePin", parameters: "pin: int", returnType: "boolean" }
        ]
      }
    ],
    relationships: [
      { from: "ATMController", to: "ATMState", type: "composition", label: "maintains state", multiplicity: "1" },
      { from: "ATMController", to: "CashDispenser", type: "composition", label: "runs chain", multiplicity: "1" },
      { from: "IdleState", to: "ATMState", type: "implements", label: "implements" },
      { from: "HasCardState", to: "ATMState", type: "implements", label: "implements" },
      { from: "DispensingState", to: "ATMState", type: "implements", label: "implements" },
      { from: "HundredDollarDispenser", to: "CashDispenser", type: "extends", label: "extends" },
      { from: "CashDispenser", to: "CashDispenser", type: "aggregation", label: "next in chain", multiplicity: "0..1" },
      { from: "ATMController", to: "Card", type: "aggregation", label: "holds inserted", multiplicity: "0..1" }
    ]
  },

  // ============================================================================
  // PART 2: ALL 25 LLD DESIGN PATTERNS & SOLID PRINCIPLES
  // ============================================================================

  "lld-solid-1": {
    title: "Single Responsibility Principle (SRP) Refactoring UML",
    subtitle: "Breaking a Monolithic God Class into Cohesive Collaborators",
    designPatterns: ["Single Responsibility (SRP)", "Separation of Concerns"],
    classes: [
      {
        name: "InvoiceFacade",
        stereotype: "class",
        patternTag: "Thin Orchestrator",
        description: "Coordinates tax math, persistence, and notification without owning their logic",
        attributes: [
          { visibility: "-", name: "calculator", type: "InvoiceCalculator" },
          { visibility: "-", name: "repository", type: "InvoiceRepository" },
          { visibility: "-", name: "notifier", type: "InvoiceNotifier" }
        ],
        methods: [
          { visibility: "+", name: "process", parameters: "inv: Invoice", returnType: "void" }
        ]
      },
      {
        name: "InvoiceCalculator",
        stereotype: "class",
        patternTag: "Domain Logic Only",
        description: "Changes ONLY when finance/tax calculation rules evolve",
        attributes: [],
        methods: [
          { visibility: "+", name: "calculateTotal", parameters: "inv: Invoice", returnType: "BigDecimal" }
        ]
      },
      {
        name: "InvoiceRepository",
        stereotype: "class",
        patternTag: "Persistence Only",
        description: "Changes ONLY when database schema or SQL storage engine changes",
        attributes: [],
        methods: [
          { visibility: "+", name: "save", parameters: "inv: Invoice", returnType: "void" }
        ]
      },
      {
        name: "InvoiceNotifier",
        stereotype: "class",
        patternTag: "Messaging Only",
        description: "Changes ONLY when email templates or delivery channels change",
        attributes: [],
        methods: [
          { visibility: "+", name: "sendNotification", parameters: "inv: Invoice", returnType: "void" }
        ]
      },
      {
        name: "Invoice",
        stereotype: "class",
        description: "Core domain entity holding line items and calculated totals",
        attributes: [
          { visibility: "-", name: "id", type: "String" },
          { visibility: "-", name: "total", type: "BigDecimal" }
        ],
        methods: []
      }
    ],
    relationships: [
      { from: "InvoiceFacade", to: "InvoiceCalculator", type: "aggregation", label: "delegates pricing", multiplicity: "1" },
      { from: "InvoiceFacade", to: "InvoiceRepository", type: "aggregation", label: "persists via", multiplicity: "1" },
      { from: "InvoiceFacade", to: "InvoiceNotifier", type: "aggregation", label: "notifies via", multiplicity: "1" },
      { from: "InvoiceCalculator", to: "Invoice", type: "dependency", label: "computes on" }
    ]
  },

  "lld-solid-2": {
    title: "Open/Closed Principle (OCP) via Strategy UML",
    subtitle: "Extending Behavior by Adding Classes Rather Than Editing Existing Switch Statements",
    designPatterns: ["Open/Closed Principle (OCP)", "Strategy Pattern"],
    classes: [
      {
        name: "PaymentService",
        stereotype: "class",
        patternTag: "Closed for Modification",
        description: "Receives auto-wired strategy map; adding new payment methods needs 0 edits here",
        attributes: [
          { visibility: "-", name: "strategies", type: "Map<String, PaymentStrategy>" }
        ],
        methods: [
          { visibility: "+", name: "execute", parameters: "type: String, amount: double", returnType: "void" }
        ]
      },
      {
        name: "PaymentStrategy",
        stereotype: "interface",
        patternTag: "Extension Seam",
        description: "Stable contract implemented by every payment mechanism",
        attributes: [],
        methods: [
          { visibility: "+", name: "pay", parameters: "amount: double", returnType: "void" }
        ]
      },
      {
        name: "CreditCardPayment",
        stereotype: "class",
        patternTag: "Open Extension",
        description: "Encapsulates card authorization and 3DS processing cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "pay", parameters: "amount: double", returnType: "void" }
        ]
      },
      {
        name: "CryptoPayment",
        stereotype: "class",
        patternTag: "Open Extension",
        description: "Encapsulates blockchain wallet settlement cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "pay", parameters: "amount: double", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "PaymentService", to: "PaymentStrategy", type: "aggregation", label: "invokes by key", multiplicity: "1..*" },
      { from: "CreditCardPayment", to: "PaymentStrategy", type: "implements", label: "implements" },
      { from: "CryptoPayment", to: "PaymentStrategy", type: "implements", label: "implements" }
    ]
  },

  "lld-solid-3": {
    title: "Liskov Substitution Principle (LSP) Fix UML",
    subtitle: "Replacing Broken Square-Extends-Rectangle Inheritance with a Shared Shape Contract",
    designPatterns: ["Liskov Substitution (LSP)", "Composition over Inheritance"],
    classes: [
      {
        name: "ShapeCalculator",
        stereotype: "class",
        description: "Calls getArea() safely on any Shape without hidden setter side-effect bugs",
        attributes: [],
        methods: [
          { visibility: "+", name: "sumAreas", parameters: "shapes: List<Shape>", returnType: "int" }
        ]
      },
      {
        name: "Shape",
        stereotype: "interface",
        patternTag: "Behavioral Contract",
        description: "Immutable behavioral contract fulfilled honestly by all geometries",
        attributes: [],
        methods: [
          { visibility: "+", name: "getArea", parameters: "", returnType: "int" }
        ]
      },
      {
        name: "Rectangle",
        stereotype: "class",
        patternTag: "Independent Shape",
        description: "Maintains independent immutable width and height fields",
        attributes: [
          { visibility: "-", name: "width", type: "int" },
          { visibility: "-", name: "height", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "getArea", parameters: "", returnType: "int" }
        ]
      },
      {
        name: "Square",
        stereotype: "class",
        patternTag: "Independent Shape",
        description: "Maintains single side field without breaking Rectangle's width/height invariant",
        attributes: [
          { visibility: "-", name: "side", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "getArea", parameters: "", returnType: "int" }
        ]
      }
    ],
    relationships: [
      { from: "ShapeCalculator", to: "Shape", type: "dependency", label: "substitutes safely" },
      { from: "Rectangle", to: "Shape", type: "implements", label: "implements" },
      { from: "Square", to: "Shape", type: "implements", label: "implements" }
    ]
  },

  "lld-solid-4": {
    title: "Interface Segregation Principle (ISP) UML",
    subtitle: "Splitting a Bloated Fat Interface into Role-Specific Contracts",
    designPatterns: ["Interface Segregation (ISP)", "Role Interfaces"],
    classes: [
      {
        name: "Workable",
        stereotype: "interface",
        patternTag: "Role Interface 1",
        description: "Contains ONLY task execution contract",
        attributes: [],
        methods: [
          { visibility: "+", name: "work", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "Feedable",
        stereotype: "interface",
        patternTag: "Role Interface 2",
        description: "Separated break/meal contract so robots aren't forced to implement it",
        attributes: [],
        methods: [
          { visibility: "+", name: "eat", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "HumanWorker",
        stereotype: "class",
        description: "Implements both Workable and Feedable cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "work", parameters: "", returnType: "void" },
          { visibility: "+", name: "eat", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "RobotWorker",
        stereotype: "class",
        description: "Implements ONLY Workable — zero dummy UnsupportedOperationException stubs!",
        attributes: [],
        methods: [
          { visibility: "+", name: "work", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "HumanWorker", to: "Workable", type: "implements", label: "implements" },
      { from: "HumanWorker", to: "Feedable", type: "implements", label: "implements" },
      { from: "RobotWorker", to: "Workable", type: "implements", label: "implements only needed" }
    ]
  },

  "lld-solid-5": {
    title: "Dependency Inversion Principle (DIP) & DI UML",
    subtitle: "High-Level Business Logic Owns the Interface; Infrastructure Plugs Into It",
    designPatterns: ["Dependency Inversion (DIP)", "Constructor DI"],
    classes: [
      {
        name: "NotificationService",
        stereotype: "class",
        patternTag: "High-Level Domain Policy",
        description: "Depends strictly on UserRepository port rather than concrete SQL drivers",
        attributes: [
          { visibility: "-", name: "userRepo", type: "UserRepository" }
        ],
        methods: [
          { visibility: "+", name: "sendWelcome", parameters: "id: UUID", returnType: "void" }
        ]
      },
      {
        name: "UserRepository",
        stereotype: "interface",
        patternTag: "Domain Port (Owned by Core)",
        description: "Abstraction defining persistence needs without leaking JDBC/JPA types",
        attributes: [],
        methods: [
          { visibility: "+", name: "findById", parameters: "id: UUID", returnType: "User" }
        ]
      },
      {
        name: "PostgresUserRepository",
        stereotype: "class",
        patternTag: "Low-Level Infrastructure Adapter",
        description: "Inverted dependency: concrete infrastructure implements the domain contract",
        attributes: [],
        methods: [
          { visibility: "+", name: "findById", parameters: "id: UUID", returnType: "User" }
        ]
      },
      {
        name: "MockUserRepository",
        stereotype: "class",
        patternTag: "Fast Unit Test Double",
        description: "Dropped seamlessly via constructor injection without spinning up a DB",
        attributes: [],
        methods: [
          { visibility: "+", name: "findById", parameters: "id: UUID", returnType: "User" }
        ]
      }
    ],
    relationships: [
      { from: "NotificationService", to: "UserRepository", type: "aggregation", label: "injected via ctor", multiplicity: "1" },
      { from: "PostgresUserRepository", to: "UserRepository", type: "implements", label: "implements (inverted)" },
      { from: "MockUserRepository", to: "UserRepository", type: "implements", label: "implements in tests" }
    ]
  },

  "lld-solid-6": {
    title: "Law of Demeter (Tell, Don't Ask) Delegation UML",
    subtitle: "Eliminating Brittle order.getCustomer().getAddress().getCity() Chaining",
    designPatterns: ["Law of Demeter", "Tell Don't Ask"],
    classes: [
      {
        name: "ShippingClient",
        stereotype: "class",
        description: "Talks ONLY to its immediate friend Order via order.getCustomerCity()",
        attributes: [],
        methods: [
          { visibility: "+", name: "printLabel", parameters: "order: Order", returnType: "void" }
        ]
      },
      {
        name: "Order",
        stereotype: "class",
        patternTag: "Delegation Boundary",
        description: "Encapsulates Customer reference and delegates getCustomerCity() cleanly",
        attributes: [
          { visibility: "-", name: "customer", type: "Customer" }
        ],
        methods: [
          { visibility: "+", name: "getCustomerCity", parameters: "", returnType: "String" }
        ]
      },
      {
        name: "Customer",
        stereotype: "class",
        patternTag: "Encapsulated Internal Friend",
        description: "Owns Address internal representation; shields callers if schema changes",
        attributes: [
          { visibility: "-", name: "address", type: "Address" }
        ],
        methods: [
          { visibility: "+", name: "getCity", parameters: "", returnType: "String" }
        ]
      },
      {
        name: "Address",
        stereotype: "class",
        description: "Hidden leaf value object unknown to ShippingClient",
        attributes: [
          { visibility: "-", name: "city", type: "String" }
        ],
        methods: [
          { visibility: "+", name: "getCity", parameters: "", returnType: "String" }
        ]
      }
    ],
    relationships: [
      { from: "ShippingClient", to: "Order", type: "dependency", label: "asks immediate friend only" },
      { from: "Order", to: "Customer", type: "aggregation", label: "delegates cleanly", multiplicity: "1" },
      { from: "Customer", to: "Address", type: "composition", label: "hides internals", multiplicity: "1" }
    ]
  },

  "lld-create-1": {
    title: "Thread-Safe Singleton Variants UML",
    subtitle: "Double-Checked Locking (volatile), Bill Pugh Static Holder & Enum Singleton",
    designPatterns: ["Singleton Pattern", "Lazy Holder", "Thread Safety"],
    classes: [
      {
        name: "ServiceConsumer",
        stereotype: "class",
        description: "Accesses global coordinator via static getInstance() or Enum.INSTANCE",
        attributes: [],
        methods: [
          { visibility: "+", name: "run", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "DclSingleton",
        stereotype: "class",
        patternTag: "Double-Checked + volatile",
        description: "Locks once on first call; volatile prevents instruction reordering bugs",
        attributes: [
          { visibility: "-", name: "instance", type: "volatile DclSingleton" }
        ],
        methods: [
          { visibility: "-", name: "DclSingleton", parameters: "", returnType: "ctor" },
          { visibility: "+", name: "getInstance", parameters: "", returnType: "DclSingleton" }
        ]
      },
      {
        name: "BillPughSingleton",
        stereotype: "class",
        patternTag: "Zero-Lock ClassLoader Lazy",
        description: "Relies on JVM class-loading guarantees inside static inner Holder",
        attributes: [],
        methods: [
          { visibility: "-", name: "BillPughSingleton", parameters: "", returnType: "ctor" },
          { visibility: "+", name: "getInstance", parameters: "", returnType: "BillPughSingleton" }
        ]
      },
      {
        name: "SingletonHolder",
        stereotype: "class",
        patternTag: "Static Inner Class",
        description: "Loaded lazily by JVM only when getInstance() is invoked",
        attributes: [
          { visibility: "-", name: "INSTANCE", type: "static final BillPughSingleton" }
        ],
        methods: []
      },
      {
        name: "EnumSingleton",
        stereotype: "enum",
        patternTag: "Effective Java Gold Standard",
        description: "Naturally serialization-safe & immune to reflection attacks",
        attributes: [
          { visibility: "+", name: "INSTANCE", type: "EnumSingleton" }
        ],
        methods: [
          { visibility: "+", name: "doWork", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "ServiceConsumer", to: "DclSingleton", type: "dependency", label: "calls getInstance()" },
      { from: "ServiceConsumer", to: "EnumSingleton", type: "dependency", label: "uses INSTANCE" },
      { from: "BillPughSingleton", to: "SingletonHolder", type: "composition", label: "loads lazily", multiplicity: "1" },
      { from: "ServiceConsumer", to: "BillPughSingleton", type: "dependency", label: "calls getInstance()" }
    ]
  },

  "lld-create-2": {
    title: "Factory Method Pattern UML Architecture",
    subtitle: "Decoupling Callers From Concrete Constructors via Factory Abstraction",
    designPatterns: ["Factory Method Pattern", "Open/Closed Principle"],
    classes: [
      {
        name: "AlertService",
        stereotype: "class",
        patternTag: "Client",
        description: "Depends ONLY on Notification interface — never uses new EmailNotification()",
        attributes: [
          { visibility: "-", name: "factory", type: "NotificationFactory" }
        ],
        methods: [
          { visibility: "+", name: "notifyUser", parameters: "channel: String, msg: String", returnType: "void" }
        ]
      },
      {
        name: "NotificationFactory",
        stereotype: "class",
        patternTag: "Factory Creator",
        description: "Centralizes object creation and channel selection switch cleanly in one spot",
        attributes: [],
        methods: [
          { visibility: "+", name: "createNotification", parameters: "channel: String", returnType: "Notification" }
        ]
      },
      {
        name: "Notification",
        stereotype: "interface",
        patternTag: "Product Interface",
        description: "Uniform sending contract shared across delivery implementations",
        attributes: [],
        methods: [
          { visibility: "+", name: "send", parameters: "message: String", returnType: "void" }
        ]
      },
      {
        name: "EmailNotification",
        stereotype: "class",
        patternTag: "Concrete Product",
        description: "Dispatches SMTP / SendGrid alert emails",
        attributes: [],
        methods: [
          { visibility: "+", name: "send", parameters: "message: String", returnType: "void" }
        ]
      },
      {
        name: "SmsNotification",
        stereotype: "class",
        patternTag: "Concrete Product",
        description: "Dispatches Twilio SMS text messages",
        attributes: [],
        methods: [
          { visibility: "+", name: "send", parameters: "message: String", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "AlertService", to: "NotificationFactory", type: "aggregation", label: "asks factory", multiplicity: "1" },
      { from: "AlertService", to: "Notification", type: "dependency", label: "invokes interface" },
      { from: "NotificationFactory", to: "Notification", type: "dependency", label: "instantiates" },
      { from: "EmailNotification", to: "Notification", type: "implements", label: "implements" },
      { from: "SmsNotification", to: "Notification", type: "implements", label: "implements" }
    ]
  },

  "lld-create-3": {
    title: "Builder Pattern (Immutability & Validation) UML",
    subtitle: "Eliminating Telescoping Constructors with Fluent Step-by-Step Construction",
    designPatterns: ["Builder Pattern", "Immutable Object"],
    classes: [
      {
        name: "RegistrationController",
        stereotype: "class",
        patternTag: "Director / Caller",
        description: "Chains fluent Builder setters cleanly before calling validating build()",
        attributes: [],
        methods: [
          { visibility: "+", name: "register", parameters: "dto: UserDto", returnType: "UserProfile" }
        ]
      },
      {
        name: "UserProfile",
        stereotype: "class",
        patternTag: "Immutable Product",
        description: "Final fields & private constructor accepting Builder ensure safe thread sharing",
        attributes: [
          { visibility: "-", name: "username", type: "final String" },
          { visibility: "-", name: "email", type: "final String" },
          { visibility: "-", name: "age", type: "final int" }
        ],
        methods: [
          { visibility: "-", name: "UserProfile", parameters: "builder: Builder", returnType: "ctor" },
          { visibility: "+", name: "getUsername", parameters: "", returnType: "String" }
        ]
      },
      {
        name: "UserProfileBuilder",
        stereotype: "class",
        patternTag: "Static Inner Builder",
        description: "Collects optional args fluently and enforces cross-field validation inside build()",
        attributes: [
          { visibility: "-", name: "username", type: "String" },
          { visibility: "-", name: "email", type: "String" },
          { visibility: "-", name: "age", type: "int" }
        ],
        methods: [
          { visibility: "+", name: "username", parameters: "u: String", returnType: "Builder" },
          { visibility: "+", name: "email", parameters: "e: String", returnType: "Builder" },
          { visibility: "+", name: "age", parameters: "a: int", returnType: "Builder" },
          { visibility: "+", name: "build", parameters: "", returnType: "UserProfile" }
        ]
      }
    ],
    relationships: [
      { from: "RegistrationController", to: "UserProfileBuilder", type: "dependency", label: "chains fluent setters" },
      { from: "UserProfileBuilder", to: "UserProfile", type: "dependency", label: "validates & constructs" }
    ]
  },

  "lld-create-4": {
    title: "Prototype Pattern (Cloud VM Template Deep Copy) UML",
    subtitle: "Cloning Golden VM Templates Safely Without Sharing Mutable Firewall Rule Lists",
    designPatterns: ["Prototype Pattern", "Copy Constructor"],
    classes: [
      {
        name: "VmAutoscaler",
        stereotype: "class",
        patternTag: "Prototype Registry",
        description: "Caches hardened golden VM templates and launches isolated VM clones fast",
        attributes: [
          { visibility: "-", name: "templates", type: "Map<String, VmTemplate>" }
        ],
        methods: [
          { visibility: "+", name: "launchFrom", parameters: "profile: String", returnType: "VmTemplate" }
        ]
      },
      {
        name: "VmTemplate",
        stereotype: "class",
        patternTag: "Concrete Prototype",
        description: "Deep copy constructor duplicates List<FirewallRule> so VMs never share mutable rules",
        attributes: [
          { visibility: "-", name: "osImage", type: "final String" },
          { visibility: "-", name: "firewallRules", type: "List<FirewallRule>" }
        ],
        methods: [
          { visibility: "+", name: "VmTemplate", parameters: "source: VmTemplate", returnType: "ctor" },
          { visibility: "+", name: "allowPort", parameters: "port: int, cidr: String", returnType: "void" }
        ]
      },
      {
        name: "FirewallRule",
        stereotype: "class",
        description: "Mutable rule entry copied individually so editing one VM never opens ports on others",
        attributes: [
          { visibility: "-", name: "port", type: "int" },
          { visibility: "-", name: "cidr", type: "String" }
        ],
        methods: [
          { visibility: "+", name: "FirewallRule", parameters: "other: FirewallRule", returnType: "ctor" }
        ]
      }
    ],
    relationships: [
      { from: "VmAutoscaler", to: "VmTemplate", type: "aggregation", label: "caches golden templates", multiplicity: "*" },
      { from: "VmTemplate", to: "FirewallRule", type: "composition", label: "deep-copies rules", multiplicity: "*" }
    ]
  },

  "lld-create-5": {
    title: "Object Pool Pattern UML Architecture",
    subtitle: "Pre-Warming and Thread-Safe Borrowing via Bounded BlockingQueue",
    designPatterns: ["Object Pool Pattern", "Producer-Consumer Reuse"],
    classes: [
      {
        name: "WorkerService",
        stereotype: "class",
        patternTag: "Pool Borrower",
        description: "Borrows warm socket handles and strictly returns them inside try/finally",
        attributes: [
          { visibility: "-", name: "pool", type: "GenericObjectPool<T>" }
        ],
        methods: [
          { visibility: "+", name: "executeQuery", parameters: "sql: String", returnType: "void" }
        ]
      },
      {
        name: "GenericObjectPool",
        stereotype: "class",
        patternTag: "Resource Pool Manager",
        description: "Manages bounded BlockingQueue of pre-warmed reusable instances",
        attributes: [
          { visibility: "-", name: "pool", type: "BlockingQueue<T>" },
          { visibility: "-", name: "creator", type: "Supplier<T>" }
        ],
        methods: [
          { visibility: "+", name: "acquire", parameters: "", returnType: "T" },
          { visibility: "+", name: "release", parameters: "object: T", returnType: "void" }
        ]
      },
      {
        name: "PooledConnection",
        stereotype: "class",
        patternTag: "Reusable Heavy Resource",
        description: "Expensive TCP/TLS handle reused indefinitely instead of 50ms reconnects",
        attributes: [
          { visibility: "-", name: "socketId", type: "String" },
          { visibility: "-", name: "lastUsedMs", type: "long" }
        ],
        methods: [
          { visibility: "+", name: "resetState", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "WorkerService", to: "GenericObjectPool", type: "aggregation", label: "acquire / release", multiplicity: "1" },
      { from: "GenericObjectPool", to: "PooledConnection", type: "composition", label: "pre-warms & caches", multiplicity: "1..*" }
    ]
  },

  "lld-create-6": {
    title: "Abstract Factory Pattern UML Architecture",
    subtitle: "Factory of Factories Guaranteeing Matching Cross-Product Families (Mac vs Windows)",
    designPatterns: ["Abstract Factory Pattern", "Dependency Inversion"],
    classes: [
      {
        name: "ApplicationUI",
        stereotype: "class",
        patternTag: "Client",
        description: "Renders matched controls purely against interfaces — blind to concrete OS",
        attributes: [
          { visibility: "-", name: "factory", type: "GUIFactory" }
        ],
        methods: [
          { visibility: "+", name: "renderScreen", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "GUIFactory",
        stereotype: "interface",
        patternTag: "Abstract Factory",
        description: "Declares factory methods for every co-dependent member of a UI family",
        attributes: [],
        methods: [
          { visibility: "+", name: "createButton", parameters: "", returnType: "Button" },
          { visibility: "+", name: "createCheckbox", parameters: "", returnType: "Checkbox" }
        ]
      },
      {
        name: "MacFactory",
        stereotype: "class",
        patternTag: "Concrete Family Factory",
        description: "Guarantees MacButton and MacCheckbox are always instantiated together",
        attributes: [],
        methods: [
          { visibility: "+", name: "createButton", parameters: "", returnType: "Button" },
          { visibility: "+", name: "createCheckbox", parameters: "", returnType: "Checkbox" }
        ]
      },
      {
        name: "WindowsFactory",
        stereotype: "class",
        patternTag: "Concrete Family Factory",
        description: "Guarantees WinButton and WinCheckbox never mix with macOS widgets",
        attributes: [],
        methods: [
          { visibility: "+", name: "createButton", parameters: "", returnType: "Button" },
          { visibility: "+", name: "createCheckbox", parameters: "", returnType: "Checkbox" }
        ]
      },
      {
        name: "Button",
        stereotype: "interface",
        patternTag: "Abstract Product A",
        description: "Cross-platform button widget contract",
        attributes: [],
        methods: [
          { visibility: "+", name: "render", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "Checkbox",
        stereotype: "interface",
        patternTag: "Abstract Product B",
        description: "Cross-platform checkbox widget contract",
        attributes: [],
        methods: [
          { visibility: "+", name: "render", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "ApplicationUI", to: "GUIFactory", type: "aggregation", label: "builds via family", multiplicity: "1" },
      { from: "ApplicationUI", to: "Button", type: "dependency", label: "renders" },
      { from: "ApplicationUI", to: "Checkbox", type: "dependency", label: "renders" },
      { from: "MacFactory", to: "GUIFactory", type: "implements", label: "implements" },
      { from: "WindowsFactory", to: "GUIFactory", type: "implements", label: "implements" },
      { from: "MacFactory", to: "Button", type: "dependency", label: "creates MacButton" },
      { from: "WindowsFactory", to: "Checkbox", type: "dependency", label: "creates WinCheckbox" }
    ]
  },

  "lld-struct-1": {
    title: "Adapter Pattern UML Architecture",
    subtitle: "Wrapping Incompatible Third-Party Vendor SDKs Behind Clean Domain Interfaces",
    designPatterns: ["Object Adapter Pattern", "Ports & Adapters"],
    classes: [
      {
        name: "CheckoutService",
        stereotype: "class",
        patternTag: "Domain Client",
        description: "Calls unified BigDecimal PaymentGateway without touching Stripe cents types",
        attributes: [
          { visibility: "-", name: "gateway", type: "PaymentGateway" }
        ],
        methods: [
          { visibility: "+", name: "payOrder", parameters: "cust: String, amt: BigDecimal", returnType: "void" }
        ]
      },
      {
        name: "PaymentGateway",
        stereotype: "interface",
        patternTag: "Target Domain Interface",
        description: "Clean internal payment contract owned by the application",
        attributes: [],
        methods: [
          { visibility: "+", name: "charge", parameters: "customerId: String, amount: BigDecimal", returnType: "void" }
        ]
      },
      {
        name: "StripePaymentAdapter",
        stereotype: "class",
        patternTag: "Object Adapter Wrapper",
        description: "Translates BigDecimal dollars to Stripe long cents cleanly via composition",
        attributes: [
          { visibility: "-", name: "stripeApi", type: "StripeApi" }
        ],
        methods: [
          { visibility: "+", name: "charge", parameters: "customerId: String, amount: BigDecimal", returnType: "void" }
        ]
      },
      {
        name: "StripeApi",
        stereotype: "class",
        patternTag: "Incompatible Adaptee SDK",
        description: "External vendor API expecting proprietary token & integer cents format",
        attributes: [],
        methods: [
          { visibility: "+", name: "makePayment", parameters: "stripeToken: String, cents: long", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "CheckoutService", to: "PaymentGateway", type: "aggregation", label: "calls target contract", multiplicity: "1" },
      { from: "StripePaymentAdapter", to: "PaymentGateway", type: "implements", label: "implements target" },
      { from: "StripePaymentAdapter", to: "StripeApi", type: "composition", label: "wraps & translates", multiplicity: "1" }
    ]
  },

  "lld-struct-2": {
    title: "Decorator Pattern (Cloud Storage Writer Pipeline) UML",
    subtitle: "Layering Encryption & Compression Dynamically Over S3DataWriter Without Subclass Explosion",
    designPatterns: ["Decorator Pattern", "Open/Closed Principle"],
    classes: [
      {
        name: "DataWriter",
        stereotype: "interface",
        patternTag: "Base Component",
        description: "Shared contract implemented by both S3DataWriter and every wrapper layer",
        attributes: [],
        methods: [
          { visibility: "+", name: "write", parameters: "key: String, bytes: byte[]", returnType: "void" }
        ]
      },
      {
        name: "S3DataWriter",
        stereotype: "class",
        patternTag: "Concrete Component",
        description: "Base writer that uploads raw bytes straight to object storage",
        attributes: [],
        methods: [
          { visibility: "+", name: "write", parameters: "key: String, bytes: byte[]", returnType: "void" }
        ]
      },
      {
        name: "DataWriterDecorator",
        stereotype: "abstract",
        patternTag: "Base Decorator Wrapper",
        description: "Both implements DataWriter AND wraps another DataWriter instance",
        attributes: [
          { visibility: "#", name: "wrapped", type: "DataWriter" }
        ],
        methods: [
          { visibility: "+", name: "write", parameters: "key: String, bytes: byte[]", returnType: "void" }
        ]
      },
      {
        name: "CompressedWriter",
        stereotype: "class",
        patternTag: "Concrete Decorator",
        description: "GZIP-compresses payload bytes before delegating to wrapped writer",
        attributes: [],
        methods: [
          { visibility: "+", name: "write", parameters: "key: String, bytes: byte[]", returnType: "void" }
        ]
      },
      {
        name: "EncryptedWriter",
        stereotype: "class",
        patternTag: "Concrete Decorator",
        description: "AES-256 encrypts payload bytes before delegating to wrapped writer",
        attributes: [],
        methods: [
          { visibility: "+", name: "write", parameters: "key: String, bytes: byte[]", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "S3DataWriter", to: "DataWriter", type: "implements", label: "implements" },
      { from: "DataWriterDecorator", to: "DataWriter", type: "implements", label: "implements" },
      { from: "DataWriterDecorator", to: "DataWriter", type: "aggregation", label: "wraps writer", multiplicity: "1" },
      { from: "CompressedWriter", to: "DataWriterDecorator", type: "extends", label: "extends" },
      { from: "EncryptedWriter", to: "DataWriterDecorator", type: "extends", label: "extends" }
    ]
  },

  "lld-struct-3": {
    title: "Proxy Pattern (Virtual Lazy-Loading Proxy) UML",
    subtitle: "Controlling & Deferring Access to Heavy Resources Behind Identical Interface",
    designPatterns: ["Virtual Proxy Pattern", "Lazy Initialization"],
    classes: [
      {
        name: "GalleryViewer",
        stereotype: "class",
        patternTag: "Client",
        description: "Holds lightweight ProxyImage placeholder references smoothly until display()",
        attributes: [],
        methods: [
          { visibility: "+", name: "renderThumbnail", parameters: "img: Image", returnType: "void" }
        ]
      },
      {
        name: "Image",
        stereotype: "interface",
        patternTag: "Subject Interface",
        description: "Shared interface hiding whether target is real object or lazy gatekeeper",
        attributes: [],
        methods: [
          { visibility: "+", name: "display", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "ProxyImage",
        stereotype: "class",
        patternTag: "Virtual Proxy Gatekeeper",
        description: "Defers expensive RealImage disk/network allocation until first display() call",
        attributes: [
          { visibility: "-", name: "filename", type: "String" },
          { visibility: "-", name: "realImage", type: "RealImage" }
        ],
        methods: [
          { visibility: "+", name: "display", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "RealImage",
        stereotype: "class",
        patternTag: "Heavy Real Subject",
        description: "Allocates 50MB decoded image bitmap from disk inside constructor",
        attributes: [
          { visibility: "-", name: "filename", type: "String" }
        ],
        methods: [
          { visibility: "-", name: "loadFromDisk", parameters: "", returnType: "void" },
          { visibility: "+", name: "display", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "GalleryViewer", to: "Image", type: "dependency", label: "calls display()" },
      { from: "ProxyImage", to: "Image", type: "implements", label: "implements" },
      { from: "RealImage", to: "Image", type: "implements", label: "implements" },
      { from: "ProxyImage", to: "RealImage", type: "composition", label: "lazy-creates & delegates", multiplicity: "0..1" }
    ]
  },

  "lld-struct-4": {
    title: "Facade Pattern (CheckoutFacade Orchestration) UML",
    subtitle: "Hiding Fraud Check, Inventory Lock, Rollback, Payment, DB & Email Behind One Call",
    designPatterns: ["Facade Pattern", "Least Knowledge"],
    classes: [
      {
        name: "CheckoutController",
        stereotype: "class",
        patternTag: "Caller (Web / Mobile / Cron)",
        description: "Calls one clean placeOrder() API without knowing the 5-step subsystem order",
        attributes: [
          { visibility: "-", name: "facade", type: "CheckoutFacade" }
        ],
        methods: [
          { visibility: "+", name: "submit", parameters: "userId: String, sku: String, qty: int, cents: long", returnType: "String" }
        ]
      },
      {
        name: "CheckoutFacade",
        stereotype: "class",
        patternTag: "Unified Checkout Facade",
        description: "Runs fraud → reserve → charge (release on failure) → save → email in exact order",
        attributes: [
          { visibility: "-", name: "fraud", type: "FraudService" },
          { visibility: "-", name: "inventory", type: "InventoryService" },
          { visibility: "-", name: "payment", type: "PaymentService" },
          { visibility: "-", name: "orders", type: "OrderRepo" },
          { visibility: "-", name: "emails", type: "EmailService" }
        ],
        methods: [
          { visibility: "+", name: "placeOrder", parameters: "userId: String, sku: String, qty: int, cents: long", returnType: "String" }
        ]
      },
      {
        name: "FraudService",
        stereotype: "class",
        patternTag: "Step 1 · Subsystem",
        description: "Screens order risk before locking inventory or charging cards",
        attributes: [],
        methods: [
          { visibility: "+", name: "isSafe", parameters: "userId: String, cents: long", returnType: "boolean" }
        ]
      },
      {
        name: "InventoryService",
        stereotype: "class",
        patternTag: "Step 2 · Subsystem",
        description: "Locks stock and exposes compensating release() on payment failure",
        attributes: [],
        methods: [
          { visibility: "+", name: "reserve", parameters: "sku: String, qty: int", returnType: "void" },
          { visibility: "+", name: "release", parameters: "sku: String, qty: int", returnType: "void" }
        ]
      },
      {
        name: "PaymentService",
        stereotype: "class",
        patternTag: "Step 3 · Subsystem",
        description: "Charges customer card and returns gateway transaction ID",
        attributes: [],
        methods: [
          { visibility: "+", name: "charge", parameters: "userId: String, cents: long", returnType: "String" }
        ]
      },
      {
        name: "OrderRepo",
        stereotype: "class",
        patternTag: "Step 4 · Subsystem",
        description: "Persists confirmed order record linked to txId",
        attributes: [],
        methods: [
          { visibility: "+", name: "save", parameters: "userId: String, txId: String", returnType: "String" }
        ]
      },
      {
        name: "EmailService",
        stereotype: "class",
        patternTag: "Step 5 · Subsystem",
        description: "Dispatches confirmation receipt asynchronously after commit",
        attributes: [],
        methods: [
          { visibility: "+", name: "sendReceipt", parameters: "userId: String, orderId: String", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "CheckoutController", to: "CheckoutFacade", type: "dependency", label: "single call: placeOrder()" },
      { from: "CheckoutFacade", to: "FraudService", type: "composition", label: "1. screen risk", multiplicity: "1" },
      { from: "CheckoutFacade", to: "InventoryService", type: "composition", label: "2. reserve / release", multiplicity: "1" },
      { from: "CheckoutFacade", to: "PaymentService", type: "composition", label: "3. charge card", multiplicity: "1" },
      { from: "CheckoutFacade", to: "OrderRepo", type: "composition", label: "4. save order", multiplicity: "1" },
      { from: "CheckoutFacade", to: "EmailService", type: "composition", label: "5. send receipt", multiplicity: "1" }
    ]
  },

  "lld-struct-5": {
    title: "Composite Pattern (Recursive Tree Hierarchy) UML",
    subtitle: "Treating Leaf Files and Nested Directories Uniformly Through FileSystemItem",
    designPatterns: ["Composite Pattern", "Recursive Polymorphism"],
    classes: [
      {
        name: "FileExplorer",
        stereotype: "class",
        patternTag: "Uniform Client",
        description: "Calls getSize() transparently on single files or giant folder trees",
        attributes: [],
        methods: [
          { visibility: "+", name: "renderSize", parameters: "node: FileSystemItem", returnType: "long" }
        ]
      },
      {
        name: "FileSystemItem",
        stereotype: "interface",
        patternTag: "Component Interface",
        description: "Common tree contract shared by both Leaves and Composite containers",
        attributes: [],
        methods: [
          { visibility: "+", name: "getSize", parameters: "", returnType: "long" },
          { visibility: "+", name: "print", parameters: "indent: String", returnType: "void" }
        ]
      },
      {
        name: "FileItem",
        stereotype: "class",
        patternTag: "Leaf Node",
        description: "Terminal tree node returning its own byte size directly",
        attributes: [
          { visibility: "-", name: "name", type: "String" },
          { visibility: "-", name: "size", type: "long" }
        ],
        methods: [
          { visibility: "+", name: "getSize", parameters: "", returnType: "long" },
          { visibility: "+", name: "print", parameters: "indent: String", returnType: "void" }
        ]
      },
      {
        name: "DirectoryItem",
        stereotype: "class",
        patternTag: "Composite Container",
        description: "Holds List<FileSystemItem> children and recursively sums/prints subtrees",
        attributes: [
          { visibility: "-", name: "name", type: "String" },
          { visibility: "-", name: "children", type: "List<FileSystemItem>" }
        ],
        methods: [
          { visibility: "+", name: "add", parameters: "item: FileSystemItem", returnType: "void" },
          { visibility: "+", name: "getSize", parameters: "", returnType: "long" }
        ]
      }
    ],
    relationships: [
      { from: "FileExplorer", to: "FileSystemItem", type: "dependency", label: "treats uniformly" },
      { from: "FileItem", to: "FileSystemItem", type: "implements", label: "implements" },
      { from: "DirectoryItem", to: "FileSystemItem", type: "implements", label: "implements" },
      { from: "DirectoryItem", to: "FileSystemItem", type: "composition", label: "contains children", multiplicity: "0..*" }
    ]
  },

  "lld-struct-6": {
    title: "Flyweight Pattern (Map Pin Renderer Memory Optimization) UML",
    subtitle: "Sharing Immutable MapPinType Icons Across 1,000,000 Lightweight (lat, lng) MapPin Objects",
    designPatterns: ["Flyweight Pattern", "Factory Cache"],
    classes: [
      {
        name: "PinTypeFactory",
        stereotype: "class",
        patternTag: "Flyweight Cache Factory",
        description: "Caches one immutable MapPinType per category (Restaurant, EV, ATM)",
        attributes: [
          { visibility: "-", name: "cache", type: "static Map<String, MapPinType>" }
        ],
        methods: [
          { visibility: "+", name: "getPinType", parameters: "category: String, color: String, iconSvg: byte[]", returnType: "MapPinType" }
        ]
      },
      {
        name: "MapPinType",
        stereotype: "class",
        patternTag: "Shared Intrinsic Flyweight",
        description: "Heavy immutable icon bytes + style shared by hundreds of thousands of map pins",
        attributes: [
          { visibility: "-", name: "category", type: "final String" },
          { visibility: "-", name: "colorHex", type: "final String" },
          { visibility: "-", name: "iconSvg", type: "final byte[]" }
        ],
        methods: [
          { visibility: "+", name: "renderAt", parameters: "lat: double, lng: double, placeId: String", returnType: "void" }
        ]
      },
      {
        name: "MapPin",
        stereotype: "class",
        patternTag: "Extrinsic Context Object",
        description: "Tiny per-place record holding only (lat, lng, placeId) + shared MapPinType ref",
        attributes: [
          { visibility: "-", name: "lat", type: "double" },
          { visibility: "-", name: "lng", type: "double" },
          { visibility: "-", name: "placeId", type: "String" },
          { visibility: "-", name: "type", type: "MapPinType" }
        ],
        methods: [
          { visibility: "+", name: "draw", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "PinTypeFactory", to: "MapPinType", type: "composition", label: "caches & shares", multiplicity: "1..*" },
      { from: "MapPin", to: "MapPinType", type: "aggregation", label: "shares flyweight ref", multiplicity: "1" },
      { from: "MapPin", to: "PinTypeFactory", type: "dependency", label: "fetches shared type" }
    ]
  },

  "lld-behav-1": {
    title: "Strategy Pattern UML Architecture",
    subtitle: "Injecting & Swapping Independent Algorithms at Runtime Inside Navigator Context",
    designPatterns: ["Strategy Pattern", "Open/Closed Principle"],
    classes: [
      {
        name: "Navigator",
        stereotype: "class",
        patternTag: "Context",
        description: "Maintains interchangeable strategy reference chosen dynamically by client",
        attributes: [
          { visibility: "-", name: "strategy", type: "RouteStrategy" }
        ],
        methods: [
          { visibility: "+", name: "setStrategy", parameters: "s: RouteStrategy", returnType: "void" },
          { visibility: "+", name: "calculate", parameters: "a: Point, b: Point", returnType: "Route" }
        ]
      },
      {
        name: "RouteStrategy",
        stereotype: "interface",
        patternTag: "Strategy Interface",
        description: "Uniform contract implemented independently by routing modes",
        attributes: [],
        methods: [
          { visibility: "+", name: "buildRoute", parameters: "start: Point, end: Point", returnType: "Route" }
        ]
      },
      {
        name: "WalkingRouteStrategy",
        stereotype: "class",
        patternTag: "Concrete Strategy",
        description: "Optimizes footpaths and crosswalk segments",
        attributes: [],
        methods: [
          { visibility: "+", name: "buildRoute", parameters: "start: Point, end: Point", returnType: "Route" }
        ]
      },
      {
        name: "DrivingRouteStrategy",
        stereotype: "class",
        patternTag: "Concrete Strategy",
        description: "Optimizes live highway speeds & turn restrictions",
        attributes: [],
        methods: [
          { visibility: "+", name: "buildRoute", parameters: "start: Point, end: Point", returnType: "Route" }
        ]
      },
      {
        name: "PublicTransitRouteStrategy",
        stereotype: "class",
        patternTag: "Concrete Strategy",
        description: "Coordinates bus/metro schedules cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "buildRoute", parameters: "start: Point, end: Point", returnType: "Route" }
        ]
      }
    ],
    relationships: [
      { from: "Navigator", to: "RouteStrategy", type: "aggregation", label: "delegates algorithm", multiplicity: "1" },
      { from: "WalkingRouteStrategy", to: "RouteStrategy", type: "implements", label: "implements" },
      { from: "DrivingRouteStrategy", to: "RouteStrategy", type: "implements", label: "implements" },
      { from: "PublicTransitRouteStrategy", to: "RouteStrategy", type: "implements", label: "implements" }
    ]
  },

  "lld-behav-2": {
    title: "Observer Pattern & Leak-Free Pub-Sub UML",
    subtitle: "Decoupled Publisher Subscriptions Guarded Against Lapsed Listener Leaks",
    designPatterns: ["Observer Pattern", "WeakReference Leak Prevention"],
    classes: [
      {
        name: "StockTicker",
        stereotype: "class",
        patternTag: "Concrete Subject",
        description: "Maintains thread-safe/weak observer registry and broadcasts price updates",
        attributes: [
          { visibility: "-", name: "observers", type: "List<StockObserver>" }
        ],
        methods: [
          { visibility: "+", name: "register", parameters: "o: StockObserver", returnType: "void" },
          { visibility: "+", name: "unregister", parameters: "o: StockObserver", returnType: "void" },
          { visibility: "+", name: "updatePrice", parameters: "stock: String, price: double", returnType: "void" }
        ]
      },
      {
        name: "StockObserver",
        stereotype: "interface",
        patternTag: "Observer Contract",
        description: "Decoupled callback invoked whenever monitored stock price changes",
        attributes: [],
        methods: [
          { visibility: "+", name: "onPriceUpdate", parameters: "stock: String, price: double", returnType: "void" }
        ]
      },
      {
        name: "MobileAlertObserver",
        stereotype: "class",
        patternTag: "Concrete Observer",
        description: "Pushes threshold alerts to mobile devices asynchronously",
        attributes: [],
        methods: [
          { visibility: "+", name: "onPriceUpdate", parameters: "stock: String, price: double", returnType: "void" }
        ]
      },
      {
        name: "TradingDashboard",
        stereotype: "class",
        patternTag: "Concrete Observer (Unsubscribes on Close)",
        description: "Updates UI chart live and calls unregister() to avoid memory leaks",
        attributes: [],
        methods: [
          { visibility: "+", name: "onPriceUpdate", parameters: "stock: String, price: double", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "StockTicker", to: "StockObserver", type: "aggregation", label: "notifies on change", multiplicity: "*" },
      { from: "MobileAlertObserver", to: "StockObserver", type: "implements", label: "implements" },
      { from: "TradingDashboard", to: "StockObserver", type: "implements", label: "implements" }
    ]
  },

  "lld-behav-3": {
    title: "State Pattern (Finite State Machine) UML",
    subtitle: "Encapsulating Per-State Behavior & Allowed Transitions Without Huge Switch Blocks",
    designPatterns: ["State Pattern", "Finite State Machine"],
    classes: [
      {
        name: "OrderContext",
        stereotype: "class",
        patternTag: "Context",
        description: "Delegates pay/ship/cancel operations directly to current OrderState instance",
        attributes: [
          { visibility: "-", name: "state", type: "OrderState" }
        ],
        methods: [
          { visibility: "+", name: "setState", parameters: "next: OrderState", returnType: "void" },
          { visibility: "+", name: "pay", parameters: "", returnType: "void" },
          { visibility: "+", name: "ship", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "OrderState",
        stereotype: "interface",
        patternTag: "State Contract",
        description: "Defines valid & rejected lifecycle actions across order stages",
        attributes: [],
        methods: [
          { visibility: "+", name: "pay", parameters: "ctx: OrderContext", returnType: "void" },
          { visibility: "+", name: "ship", parameters: "ctx: OrderContext", returnType: "void" },
          { visibility: "+", name: "cancel", parameters: "ctx: OrderContext", returnType: "void" }
        ]
      },
      {
        name: "CreatedState",
        stereotype: "class",
        patternTag: "Concrete State",
        description: "Allows pay() -> transitions to PaidState; throws on premature ship()",
        attributes: [],
        methods: [
          { visibility: "+", name: "pay", parameters: "ctx: OrderContext", returnType: "void" },
          { visibility: "+", name: "ship", parameters: "ctx: OrderContext", returnType: "void" }
        ]
      },
      {
        name: "PaidState",
        stereotype: "class",
        patternTag: "Concrete State",
        description: "Rejects duplicate pay(); promotes order cleanly on ship() to ShippedState",
        attributes: [],
        methods: [
          { visibility: "+", name: "ship", parameters: "ctx: OrderContext", returnType: "void" },
          { visibility: "+", name: "cancel", parameters: "ctx: OrderContext", returnType: "void" }
        ]
      },
      {
        name: "ShippedState",
        stereotype: "class",
        patternTag: "Concrete State",
        description: "Final post-dispatch state governing returns cleanly",
        attributes: [],
        methods: [
          { visibility: "+", name: "cancel", parameters: "ctx: OrderContext", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "OrderContext", to: "OrderState", type: "composition", label: "delegates & swaps state", multiplicity: "1" },
      { from: "CreatedState", to: "OrderState", type: "implements", label: "implements" },
      { from: "PaidState", to: "OrderState", type: "implements", label: "implements" },
      { from: "ShippedState", to: "OrderState", type: "implements", label: "implements" },
      { from: "CreatedState", to: "OrderContext", type: "dependency", label: "transitions via setState" }
    ]
  },

  "lld-behav-4": {
    title: "Command Pattern & Undo/Redo Stack UML",
    subtitle: "Reifying Operations as Objects with Inverse State Restoration on TextEditor",
    designPatterns: ["Command Pattern", "Memento Snapshot"],
    classes: [
      {
        name: "CommandManager",
        stereotype: "class",
        patternTag: "Invoker",
        description: "Executes Commands and maintains LIFO history stack for reversible Undo",
        attributes: [
          { visibility: "-", name: "history", type: "Deque<Command>" }
        ],
        methods: [
          { visibility: "+", name: "executeCommand", parameters: "c: Command", returnType: "void" },
          { visibility: "+", name: "undo", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "Command",
        stereotype: "interface",
        patternTag: "Command Interface",
        description: "Uniform contract pairing forward execution and inverse rollback",
        attributes: [],
        methods: [
          { visibility: "+", name: "execute", parameters: "", returnType: "void" },
          { visibility: "+", name: "undo", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "BoldCommand",
        stereotype: "class",
        patternTag: "Concrete Command",
        description: "Captures previousState snapshot before mutation to revert cleanly on undo()",
        attributes: [
          { visibility: "-", name: "editor", type: "TextEditor" },
          { visibility: "-", name: "previousState", type: "String" }
        ],
        methods: [
          { visibility: "+", name: "execute", parameters: "", returnType: "void" },
          { visibility: "+", name: "undo", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "TextEditor",
        stereotype: "class",
        patternTag: "Receiver",
        description: "Document target holding actual mutable text buffer",
        attributes: [
          { visibility: "-", name: "text", type: "String" }
        ],
        methods: [
          { visibility: "+", name: "getText", parameters: "", returnType: "String" },
          { visibility: "+", name: "setText", parameters: "t: String", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "CommandManager", to: "Command", type: "composition", label: "pushes history stack", multiplicity: "*" },
      { from: "BoldCommand", to: "Command", type: "implements", label: "implements" },
      { from: "BoldCommand", to: "TextEditor", type: "aggregation", label: "mutates & reverts", multiplicity: "1" }
    ]
  },

  "lld-behav-5": {
    title: "Chain of Responsibility (Middleware Pipeline) UML",
    subtitle: "Sequential Intercepting Handlers With Self-Linked Next Reference & Early Reject",
    designPatterns: ["Chain of Responsibility Pattern", "Middleware Pipeline"],
    classes: [
      {
        name: "SecurityPipeline",
        stereotype: "class",
        patternTag: "Chain Client",
        description: "Builds ordered Middleware chain and invokes head.check(user, role)",
        attributes: [
          { visibility: "-", name: "head", type: "Middleware" }
        ],
        methods: [
          { visibility: "+", name: "handleRequest", parameters: "user: String, role: String", returnType: "boolean" }
        ]
      },
      {
        name: "Middleware",
        stereotype: "abstract",
        patternTag: "Abstract Chain Handler",
        description: "Maintains next link pointer and checkNext() forwarding helper",
        attributes: [
          { visibility: "-", name: "next", type: "Middleware" }
        ],
        methods: [
          { visibility: "+", name: "link", parameters: "first: Middleware, chain: Middleware...", returnType: "Middleware" },
          { visibility: "+", name: "check", parameters: "user: String, role: String", returnType: "boolean" },
          { visibility: "#", name: "checkNext", parameters: "user: String, role: String", returnType: "boolean" }
        ]
      },
      {
        name: "RateLimitMiddleware",
        stereotype: "class",
        patternTag: "Concrete Handler 1",
        description: "Short-circuits abusive callers early before forwarding down the chain",
        attributes: [],
        methods: [
          { visibility: "+", name: "check", parameters: "user: String, role: String", returnType: "boolean" }
        ]
      },
      {
        name: "RoleCheckMiddleware",
        stereotype: "class",
        patternTag: "Concrete Handler 2",
        description: "Verifies user authorization before reaching controller logic",
        attributes: [],
        methods: [
          { visibility: "+", name: "check", parameters: "user: String, role: String", returnType: "boolean" }
        ]
      }
    ],
    relationships: [
      { from: "SecurityPipeline", to: "Middleware", type: "aggregation", label: "invokes head handler", multiplicity: "1" },
      { from: "Middleware", to: "Middleware", type: "aggregation", label: "links next handler", multiplicity: "0..1" },
      { from: "RateLimitMiddleware", to: "Middleware", type: "extends", label: "extends" },
      { from: "RoleCheckMiddleware", to: "Middleware", type: "extends", label: "extends" }
    ]
  },

  "lld-behav-6": {
    title: "Producer-Consumer Bounded BlockingQueue UML",
    subtitle: "ReentrantLock Split Into Dual Conditions (notFull / notEmpty) Over Circular Ring",
    designPatterns: ["Producer-Consumer Pattern", "Monitor Dual Condition"],
    classes: [
      {
        name: "ProducerWorker",
        stereotype: "class",
        patternTag: "Producer Thread",
        description: "Produces work items and blocks cleanly when buffer reaches capacity",
        attributes: [
          { visibility: "-", name: "queue", type: "CustomBlockingQueue<T>" }
        ],
        methods: [
          { visibility: "+", name: "run", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "ConsumerWorker",
        stereotype: "class",
        patternTag: "Consumer Thread",
        description: "Takes items safely and signals waiting producers on slot release",
        attributes: [
          { visibility: "-", name: "queue", type: "CustomBlockingQueue<T>" }
        ],
        methods: [
          { visibility: "+", name: "run", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "CustomBlockingQueue",
        stereotype: "class",
        patternTag: "Thread-Safe Circular Buffer",
        description: "Uses ReentrantLock + while loops on notFull & notEmpty Conditions",
        attributes: [
          { visibility: "-", name: "items", type: "Object[]" },
          { visibility: "-", name: "lock", type: "ReentrantLock" },
          { visibility: "-", name: "notEmpty", type: "Condition" },
          { visibility: "-", name: "notFull", type: "Condition" }
        ],
        methods: [
          { visibility: "+", name: "put", parameters: "item: T", returnType: "void" },
          { visibility: "+", name: "take", parameters: "", returnType: "T" }
        ]
      },
      {
        name: "ReentrantLock",
        stereotype: "class",
        patternTag: "JUC Concurrency Lock",
        description: "Provides mutual exclusion & spawns multiple independent wait Conditions",
        attributes: [],
        methods: [
          { visibility: "+", name: "lock", parameters: "", returnType: "void" },
          { visibility: "+", name: "newCondition", parameters: "", returnType: "Condition" },
          { visibility: "+", name: "unlock", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "ProducerWorker", to: "CustomBlockingQueue", type: "dependency", label: "calls put(item)" },
      { from: "ConsumerWorker", to: "CustomBlockingQueue", type: "dependency", label: "calls take()" },
      { from: "CustomBlockingQueue", to: "ReentrantLock", type: "composition", label: "synchronizes via", multiplicity: "1" }
    ]
  },

  "lld-behav-7": {
    title: "Template Method Pattern UML Architecture",
    subtitle: "Locking Step Order in final Parent Method While Deferring Hook Parse Steps",
    designPatterns: ["Template Method Pattern", "Hollywood Principle"],
    classes: [
      {
        name: "EtlRunner",
        stereotype: "class",
        patternTag: "Caller",
        description: "Invokes final processData() on abstract DataParserTemplate seamlessly",
        attributes: [],
        methods: [
          { visibility: "+", name: "ingestFile", parameters: "parser: DataParserTemplate", returnType: "void" }
        ]
      },
      {
        name: "DataParserTemplate",
        stereotype: "abstract",
        patternTag: "Invariant Skeleton Parent",
        description: "Locks fixed pipeline sequence inside final processData(); calls subclass parse()",
        attributes: [],
        methods: [
          { visibility: "+", name: "processData", parameters: "", returnType: "final void" },
          { visibility: "#", name: "parse", parameters: "", returnType: "abstract void" },
          { visibility: "-", name: "readRawData", parameters: "", returnType: "void" },
          { visibility: "-", name: "saveToDatabase", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "CsvParser",
        stereotype: "class",
        patternTag: "Concrete Subclass",
        description: "Provides CSV comma-splitting logic inside parse() hook only",
        attributes: [],
        methods: [
          { visibility: "#", name: "parse", parameters: "", returnType: "void" }
        ]
      },
      {
        name: "JsonParser",
        stereotype: "class",
        patternTag: "Concrete Subclass",
        description: "Provides Jackson JSON node extraction inside parse() hook only",
        attributes: [],
        methods: [
          { visibility: "#", name: "parse", parameters: "", returnType: "void" }
        ]
      }
    ],
    relationships: [
      { from: "EtlRunner", to: "DataParserTemplate", type: "dependency", label: "calls final template" },
      { from: "CsvParser", to: "DataParserTemplate", type: "extends", label: "overrides parse()" },
      { from: "JsonParser", to: "DataParserTemplate", type: "extends", label: "overrides parse()" }
    ]
  }
};
