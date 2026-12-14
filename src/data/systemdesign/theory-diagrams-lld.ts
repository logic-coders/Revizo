import { LLDClassDiagram, SDVisualDiagram, SystemFlowDiagram } from "@/types";

export const lldTheoryClassDiagrams: Record<string, LLDClassDiagram> = {
  "lld-atomic-classes-objects": {
    title: "Class Blueprint vs Heap Objects",
    subtitle: "Click Play to see a ParkingTicket Class instantiate independent runtime Objects",
    designPatterns: ["OOP Class & Instance"],
    classes: [
      {
        name: "ParkingTicket",
        stereotype: "class",
        description: "Blueprint loaded once in JVM Metaspace defining ticketId, entryTimeMs, and parkedMinutes().",
        attributes: [
          { visibility: "-", name: "ticketId", type: "String" },
          { visibility: "-", name: "entryTimeMs", type: "long" },
        ],
        methods: [
          { visibility: "+", name: "parkedMinutes", parameters: "exitTimeMs: long", returnType: "long" },
        ],
      },
      {
        name: "GateTerminal",
        stereotype: "class",
        description: "Instantiates separate runtime ParkingTicket objects for each entering car.",
        attributes: [],
        methods: [{ visibility: "+", name: "issue", parameters: "", returnType: "ParkingTicket" }],
      },
    ],
    relationships: [
      { from: "GateTerminal", to: "ParkingTicket", type: "dependency", label: "instantiates new Object()" },
    ],
  },

  "lld-atomic-encapsulation": {
    title: "Encapsulation: Protecting State Invariants",
    subtitle: "Click Play to see BankAccount guard private balanceCents inside validated domain methods",
    designPatterns: ["Encapsulation"],
    classes: [
      {
        name: "BankAccount",
        stereotype: "class",
        description: "Hides balanceCents behind private visibility and exposes only validated deposit/withdraw methods.",
        attributes: [{ visibility: "-", name: "balanceCents", type: "long" }],
        methods: [
          { visibility: "+", name: "withdraw", parameters: "amountCents: long", returnType: "void" },
          { visibility: "+", name: "getBalanceCents", parameters: "", returnType: "long" },
        ],
      },
      {
        name: "AtmController",
        stereotype: "class",
        description: "Must invoke withdraw() rather than mutating balanceCents directly.",
        attributes: [],
        methods: [{ visibility: "+", name: "processCashOut", parameters: "acct: BankAccount", returnType: "void" }],
      },
    ],
    relationships: [
      { from: "AtmController", to: "BankAccount", type: "dependency", label: "calls withdraw() safely" },
    ],
  },

  "lld-atomic-abstraction": {
    title: "Abstraction: Stable Contract Over Volatile Implementation",
    subtitle: "Click Play to trace CheckoutService calling StorageClient without knowing S3 details",
    designPatterns: ["Abstraction"],
    classes: [
      {
        name: "InvoiceService",
        stereotype: "class",
        description: "Depends strictly on StorageClient contract.",
        attributes: [{ visibility: "-", name: "storage", type: "StorageClient" }],
        methods: [{ visibility: "+", name: "archivePdf", parameters: "bytes: byte[]", returnType: "void" }],
      },
      {
        name: "StorageClient",
        stereotype: "interface",
        description: "Abstracts what storing a file means while hiding SDK/HTTP details.",
        attributes: [],
        methods: [{ visibility: "+", name: "upload", parameters: "key: String, bytes: byte[]", returnType: "void" }],
      },
      {
        name: "S3StorageClient",
        stereotype: "class",
        description: "Concrete AWS S3 implementation hidden behind StorageClient.",
        attributes: [],
        methods: [{ visibility: "+", name: "upload", parameters: "key: String, bytes: byte[]", returnType: "void" }],
      },
    ],
    relationships: [
      { from: "InvoiceService", to: "StorageClient", type: "aggregation", label: "depends on contract" },
      { from: "S3StorageClient", to: "StorageClient", type: "implements", label: "implements details" },
    ],
  },

  "lld-atomic-inheritance": {
    title: "Inheritance: Shared IS-A Base Structure",
    subtitle: "Click Play to see Truck inherit plate state from Vehicle base class",
    designPatterns: ["Inheritance (IS-A)"],
    classes: [
      {
        name: "Vehicle",
        stereotype: "abstract",
        description: "Base class holding shared licensePlate state.",
        attributes: [{ visibility: "#", name: "plate", type: "String" }],
        methods: [{ visibility: "+", name: "getPlate", parameters: "", returnType: "String" }],
      },
      {
        name: "Truck",
        stereotype: "class",
        description: "Reuses plate and adds truck-specific axle rules.",
        attributes: [{ visibility: "-", name: "axles", type: "int" }],
        methods: [{ visibility: "+", name: "getAxles", parameters: "", returnType: "int" }],
      },
    ],
    relationships: [
      { from: "Truck", to: "Vehicle", type: "extends", label: "IS-A Vehicle" },
    ],
  },

  "lld-atomic-polymorphism": {
    title: "Polymorphism: Dynamic Runtime Dispatch",
    subtitle: "Click Play to see AlertService call send() polymorphically on SmsSender & EmailSender",
    designPatterns: ["Polymorphism", "Strategy"],
    classes: [
      {
        name: "AlertService",
        stereotype: "class",
        description: "Calls send() without checking concrete implementation with if/else.",
        attributes: [{ visibility: "-", name: "sender", type: "NotificationSender" }],
        methods: [{ visibility: "+", name: "notifyUser", parameters: "msg: String", returnType: "void" }],
      },
      {
        name: "NotificationSender",
        stereotype: "interface",
        description: "Uniform contract dispatched dynamically at runtime.",
        attributes: [],
        methods: [{ visibility: "+", name: "send", parameters: "msg: String", returnType: "void" }],
      },
      {
        name: "SmsSender",
        stereotype: "class",
        description: "Delivers SMS messages.",
        attributes: [],
        methods: [{ visibility: "+", name: "send", parameters: "msg: String", returnType: "void" }],
      },
      {
        name: "EmailSender",
        stereotype: "class",
        description: "Delivers Email messages.",
        attributes: [],
        methods: [{ visibility: "+", name: "send", parameters: "msg: String", returnType: "void" }],
      },
    ],
    relationships: [
      { from: "AlertService", to: "NotificationSender", type: "aggregation", label: "invokes send()" },
      { from: "SmsSender", to: "NotificationSender", type: "implements", label: "overrides" },
      { from: "EmailSender", to: "NotificationSender", type: "implements", label: "overrides" },
    ],
  },

  "sd-lld-theory-oop-2": {
    title: "Interface (CAN-DO) vs Abstract Class (IS-A)",
    subtitle: "Click Play to compare shared Vehicle state vs Trackable capability interface",
    designPatterns: ["Interface + Abstract Base"],
    classes: [
      {
        name: "Vehicle",
        stereotype: "abstract",
        description: "Holds shared licensePlate field & constructor.",
        attributes: [{ visibility: "#", name: "licensePlate", type: "String" }],
        methods: [{ visibility: "+", name: "calculateParkingFee", parameters: "hours: long", returnType: "double" }],
      },
      {
        name: "Trackable",
        stereotype: "interface",
        description: "Stateless capability contract any class can implement.",
        attributes: [],
        methods: [{ visibility: "+", name: "currentLocation", parameters: "", returnType: "String" }],
      },
      {
        name: "ElectricCar",
        stereotype: "class",
        description: "Extends Vehicle base state AND implements Trackable capability.",
        attributes: [],
        methods: [
          { visibility: "+", name: "calculateParkingFee", parameters: "hours: long", returnType: "double" },
          { visibility: "+", name: "currentLocation", parameters: "", returnType: "String" },
        ],
      },
    ],
    relationships: [
      { from: "ElectricCar", to: "Vehicle", type: "extends", label: "inherits state" },
      { from: "ElectricCar", to: "Trackable", type: "implements", label: "adds capability" },
    ],
  },

  "lld-atomic-association": {
    title: "Association: Independent Peer Reference",
    subtitle: "Click Play to inspect Doctor and Patient existing independently",
    designPatterns: ["Association"],
    classes: [
      {
        name: "Doctor",
        stereotype: "class",
        description: "Holds references to Patients; deleting Doctor leaves Patients intact.",
        attributes: [{ visibility: "-", name: "patients", type: "List<Patient>" }],
        methods: [{ visibility: "+", name: "assignPatient", parameters: "p: Patient", returnType: "void" }],
      },
      {
        name: "Patient",
        stereotype: "class",
        description: "Independent entity with its own lifecycle.",
        attributes: [{ visibility: "-", name: "patientId", type: "String" }],
        methods: [{ visibility: "+", name: "getPatientId", parameters: "", returnType: "String" }],
      },
    ],
    relationships: [
      { from: "Doctor", to: "Patient", type: "aggregation", label: "treats (independent lifetime)", multiplicity: "0..*" },
    ],
  },

  "lld-atomic-aggregation": {
    title: "Aggregation: Weak HAS-A Ownership (Hollow Diamond)",
    subtitle: "Click Play to see Playlist hold externally created Songs",
    designPatterns: ["Aggregation"],
    classes: [
      {
        name: "Playlist",
        stereotype: "class",
        description: "Groups Songs passed in from outside; deleting Playlist keeps Songs.",
        attributes: [{ visibility: "-", name: "songs", type: "List<Song>" }],
        methods: [{ visibility: "+", name: "playAll", parameters: "", returnType: "void" }],
      },
      {
        name: "Song",
        stereotype: "class",
        description: "Exists independently inside the music catalog.",
        attributes: [{ visibility: "-", name: "title", type: "String" }],
        methods: [{ visibility: "+", name: "play", parameters: "", returnType: "void" }],
      },
    ],
    relationships: [
      { from: "Playlist", to: "Song", type: "aggregation", label: "contains shared", multiplicity: "0..*" },
    ],
  },

  "lld-atomic-composition": {
    title: "Composition: Strong Ownership (Filled Diamond)",
    subtitle: "Click Play to see ChessBoard exclusively own its 64 Squares",
    designPatterns: ["Composition"],
    classes: [
      {
        name: "ChessBoard",
        stereotype: "class",
        description: "Constructs and exclusively owns Square objects; they die with ChessBoard.",
        attributes: [{ visibility: "-", name: "grid", type: "Square[][]" }],
        methods: [{ visibility: "+", name: "getSquare", parameters: "r: int, c: int", returnType: "Square" }],
      },
      {
        name: "Square",
        stereotype: "class",
        description: "Owned part that has no meaning outside its ChessBoard.",
        attributes: [
          { visibility: "-", name: "row", type: "int" },
          { visibility: "-", name: "col", type: "int" },
        ],
        methods: [{ visibility: "+", name: "isOccupied", parameters: "", returnType: "boolean" }],
      },
    ],
    relationships: [
      { from: "ChessBoard", to: "Square", type: "composition", label: "owns exclusively", multiplicity: "64" },
    ],
  },

  "lld-atomic-dependency": {
    title: "Dependency: Temporary Method-Level Use",
    subtitle: "Click Play to trace TicketIssuer temporarily using Vehicle & ParkingSpot",
    designPatterns: ["Dependency"],
    classes: [
      {
        name: "TicketIssuer",
        stereotype: "class",
        description: "Accepts Vehicle as a method parameter without storing a field reference.",
        attributes: [],
        methods: [{ visibility: "+", name: "issueTicket", parameters: "v: Vehicle, s: ParkingSpot", returnType: "Ticket" }],
      },
      {
        name: "Vehicle",
        stereotype: "class",
        description: "Passed briefly into issueTicket().",
        attributes: [{ visibility: "-", name: "plate", type: "String" }],
        methods: [{ visibility: "+", name: "getPlate", parameters: "", returnType: "String" }],
      },
    ],
    relationships: [
      { from: "TicketIssuer", to: "Vehicle", type: "dependency", label: "reads temporarily" },
    ],
  },

  "lld-atomic-coupling-cohesion": {
    title: "High Cohesion & Loose Coupling",
    subtitle: "Click Play to trace CheckoutService delegating to PaymentGateway interface",
    designPatterns: ["Loose Coupling"],
    classes: [
      {
        name: "CheckoutService",
        stereotype: "class",
        description: "High cohesion: focuses solely on checkout coordination.",
        attributes: [{ visibility: "-", name: "payment", type: "PaymentGateway" }],
        methods: [{ visibility: "+", name: "completeOrder", parameters: "id: String, cents: long", returnType: "boolean" }],
      },
      {
        name: "PaymentGateway",
        stereotype: "interface",
        description: "Decouples CheckoutService from Stripe/Razorpay internals.",
        attributes: [],
        methods: [{ visibility: "+", name: "charge", parameters: "id: String, cents: long", returnType: "boolean" }],
      },
    ],
    relationships: [
      { from: "CheckoutService", to: "PaymentGateway", type: "aggregation", label: "loose contract" },
    ],
  },

  "lld-atomic-composition-vs-inheritance": {
    title: "Composition Over Inheritance",
    subtitle: "Click Play to see ParkingFloor delegate dynamically to SpotAllocationStrategy",
    designPatterns: ["Composition", "Strategy"],
    classes: [
      {
        name: "ParkingFloor",
        stereotype: "class",
        description: "Composes a swappable strategy instead of subclassing NearestFloor / RandomFloor.",
        attributes: [{ visibility: "-", name: "strategy", type: "SpotAllocationStrategy" }],
        methods: [{ visibility: "+", name: "assign", parameters: "v: Vehicle", returnType: "ParkingSpot" }],
      },
      {
        name: "SpotAllocationStrategy",
        stereotype: "interface",
        description: "Pluggable allocation rule swapped via constructor injection.",
        attributes: [],
        methods: [{ visibility: "+", name: "findSpot", parameters: "v: Vehicle", returnType: "ParkingSpot" }],
      },
    ],
    relationships: [
      { from: "ParkingFloor", to: "SpotAllocationStrategy", type: "composition", label: "delegates dynamically" },
    ],
  },

  "sd-lld-theory-rel-3": {
    title: "Constructor Dependency Injection (DI)",
    subtitle: "Click Play to trace OrderService receiving OrderRepository externally",
    designPatterns: ["Dependency Injection"],
    classes: [
      {
        name: "OrderService",
        stereotype: "class",
        description: "Accepts OrderRepository via constructor — zero `new ConcreteRepo()` calls.",
        attributes: [{ visibility: "-", name: "repository", type: "OrderRepository" }],
        methods: [{ visibility: "+", name: "placeOrder", parameters: "orderId: String", returnType: "void" }],
      },
      {
        name: "OrderRepository",
        stereotype: "interface",
        description: "Allows swapping PostgresOrderRepository with FakeOrderRepository in unit tests.",
        attributes: [],
        methods: [{ visibility: "+", name: "save", parameters: "orderId: String", returnType: "void" }],
      },
    ],
    relationships: [
      { from: "OrderService", to: "OrderRepository", type: "aggregation", label: "injected via constructor" },
    ],
  },
};

export const lldTheoryFlowDiagrams: Record<string, SystemFlowDiagram> = {
  "sd-lld-theory-oop-3": {
    title: "Immutable Value Object Lifecycle & Map Key Safety",
    subtitle: "Step through Object Construction -> Hashing -> Defensive Immutability",
    steps: [
      { step: 1, title: "Constructor Validates Invariants", desc: "Reject negative amounts or blank currencies before allocation completes", icon: "🛡️", highlight: true },
      { step: 2, title: "Fields Stored as private final", desc: "JVM guarantees safe publication across threads once constructor finishes", icon: "🔒" },
      { step: 3, title: "Consistent hashCode() & equals()", desc: "HashMap bucket index never drifts because state cannot mutate after insert", icon: "🗝️" },
      { step: 4, title: "Mutation Returns a New Instance", desc: "money.add(other) allocates a fresh Money record leaving originals untouched", icon: "✨" },
    ],
  },

  "lld-atomic-uml-sequence": {
    title: "UML Sequence Diagram Execution Trace",
    subtitle: "Chronological caller-to-callee message flow across lifelines",
    steps: [
      { step: 1, title: "EntryGate ──> ParkingLot.parkVehicle(v)", desc: "Synchronous call initiates use case on coordinator lifeline", icon: "🚗", highlight: true },
      { step: 2, title: "ParkingLot ──> SpotFinder.nextFreeSpot(v)", desc: "Delegates spot lookup to pluggable allocation strategy", icon: "🧭" },
      { step: 3, title: "ParkingLot ──> Spot.assignVehicle(v)", desc: "Marks selected ParkingSpot occupied under spot-level lock", icon: "🔒" },
      { step: 4, title: "ParkingLot - - > EntryGate : Ticket", desc: "Dashed return arrow delivers newly issued Ticket to caller", icon: "🎟️" },
    ],
  },

  "lld-atomic-uml-activity": {
    title: "UML Activity Diagram: Decision & Parallel Fork/Join",
    subtitle: "Follow sequential validation, branching, and concurrent parallel execution",
    phase1Label: "INITIAL WORKFLOW & DECISION",
    steps: [
      { step: 1, title: "Receive Checkout Request", desc: "Initial node receives Cart + Payment payload", icon: "🛒", highlight: true },
    ],
    branches: {
      condition: "Parallel Fork Bar (Concurrent Tasks)",
      options: [
        {
          label: "Branch A: Reserve Warehouse Stock",
          badgeText: "Thread 1",
          color: "blue",
          steps: [
            { step: 2, title: "Lock SKU Inventory", desc: "Decrement available stock atomically", icon: "📦" },
          ],
        },
        {
          label: "Branch B: Run Fraud Scoring",
          badgeText: "Thread 2",
          color: "amber",
          steps: [
            { step: 2, title: "Evaluate Risk Signals", desc: "Score device fingerprint & velocity", icon: "🛡️" },
          ],
        },
      ],
    },
    postBranchSteps: [
      { step: 3, title: "Join Bar: Capture Payment & Emit Order", desc: "Waits for both parallel forks before charging card", icon: "✅" },
    ],
  },

  "lld-atomic-uml-state": {
    title: "UML State Diagram: Guarded Lifecycle Transitions",
    subtitle: "Every state validates permitted transitions and rejects illegal jumps",
    steps: [
      { step: 1, title: "CREATED State", desc: "Order initialized; accepts pay() -> PAID or cancel() -> CANCELLED", icon: "📝", highlight: true },
      { step: 2, title: "PAID State", desc: "Payment captured; accepts ship() -> SHIPPED or refund() -> CANCELLED", icon: "💳" },
      { step: 3, title: "SHIPPED Terminal Guard", desc: "Attempting cancel() or pay() throws IllegalStateException", icon: "🚫" },
    ],
  },
};

export const lldRichVisuals: Record<string, SDVisualDiagram[]> = {
  "sd-lld-theory-oop-3": [
    {
      kind: "dual-topology",
      title: "Mutable Map Key Bug vs Immutable Value Object Safety",
      subtitle: "Why HashMap keys must have invariant hashCode() and defensive final fields",
      leftPanel: {
        label: "Mutable Key Hazard",
        badge: "Bucket Lost!",
        tone: "danger",
        nodes: [
          { id: "put", label: "put(key, val)", sub: "hash() = #3", shape: "server", x: 65, y: 112 },
          { id: "mut", label: "setAmount(99)", sub: "Mutates Key!", shape: "shield", x: 185, y: 112 },
          { id: "get", label: "get(key) -> null", sub: "Looks in #9!", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "put", to: "mut", label: "Later Change", tone: "warn" },
          { from: "mut", to: "get", label: "Wrong Bucket!", tone: "danger" },
        ],
        caption: "Breaks thread-safety and orphans entries inside HashMap/HashSet.",
      },
      rightPanel: {
        label: "Immutable Java record / final",
        badge: "Thread-Safe Key",
        tone: "success",
        nodes: [
          { id: "rec", label: "final record", sub: "Validated Copy", shape: "shield", x: 65, y: 112 },
          { id: "hash", label: "Invariant Hash", sub: "Always Bucket #3", shape: "cache", x: 185, y: 112 },
          { id: "ok", label: "Safe Map Hit", sub: "Returns New Copy", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "rec", to: "hash", label: "Never Mutates", tone: "success" },
          { from: "hash", to: "ok", label: "Zero Locks!", tone: "success" },
        ],
        caption: "Zero stale map lookups and effortless concurrent caching.",
      },
    },
  ],

  "lld-atomic-uml-sequence": [
    {
      kind: "sequence",
      title: "UML Sequence Diagram: Vehicle Entry & Spot Reservation",
      subtitle: "Interactive time-ordered message trace across EntryGate, ParkingLot, SpotFinder, and TicketRepo",
      actors: ["EntryGate", "ParkingLot", "SpotFinder", "TicketRepo"],
      messages: [
        { step: 1, from: 0, to: 1, label: "parkVehicle(vehicle)", note: "Synchronous entry call", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "findNearestFreeSpot(car)", note: "Returns Spot B-14 in O(log S)", tone: "accent" },
        { step: 3, from: 1, to: 3, label: "save(ACTIVE Ticket)", note: "Persists entry timestamp", tone: "success" },
        { step: 4, from: 1, to: 0, label: "return Ticket B-14", note: "Dashed reply bar opens gate arm", tone: "success", dashed: true },
      ],
    },
  ],

  "lld-atomic-uml-activity": [
    {
      kind: "topology",
      title: "UML Activity Diagram: Decision Diamond & Parallel Fork/Join",
      subtitle: "Branching, parallel thread execution (Reserve Stock || Fraud Check), and barrier Join",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "start", label: "Start Order", shape: "client", x: 110, y: 165, tone: "accent" },
        { id: "inv", label: "Reserve Stock", sub: "Parallel Thread 1", shape: "db", x: 390, y: 72, tone: "accent" },
        { id: "frd", label: "Fraud Check", sub: "Parallel Thread 2", shape: "shield", x: 390, y: 245, tone: "warn" },
        { id: "join", label: "Join & Pay", sub: "CompletableFuture.allOf", shape: "server", x: 675, y: 165, tone: "success" },
      ],
      edges: [
        { from: "start", to: "inv", label: "Fork Branch A", tone: "accent" },
        { from: "start", to: "frd", label: "Fork Branch B", tone: "warn" },
        { from: "inv", to: "join", label: "Done A", tone: "success" },
        { from: "frd", to: "join", label: "Done B", tone: "success" },
      ],
      callout: "Activity diagrams show parallel execution bars; Sequence diagrams show object call ordering.",
    },
  ],

  "lld-atomic-uml-state": [
    {
      kind: "topology",
      title: "UML State Machine: Valid vs Forbidden Transitions",
      subtitle: "Enforces CREATED -> AUTHORIZED -> CAPTURED -> REFUNDED and blocks illegal shortcuts",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "cr", label: "CREATED", shape: "client", x: 105, y: 165, tone: "accent" },
        { id: "au", label: "AUTHORIZED", shape: "shield", x: 310, y: 75, tone: "warn" },
        { id: "cap", label: "CAPTURED", shape: "server", x: 505, y: 75, tone: "success" },
        { id: "ref", label: "REFUNDED", shape: "queue", x: 670, y: 245, tone: "neutral" },
      ],
      edges: [
        { from: "cr", to: "au", label: "authorize()", tone: "warn" },
        { from: "au", to: "cap", label: "capture()", tone: "success" },
        { from: "cap", to: "ref", label: "refund()", tone: "accent" },
        { from: "cr", to: "ref", label: "✕ Forbidden!", dashed: true, tone: "danger" },
      ],
    },
  ],
};
