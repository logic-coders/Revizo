import { Question } from "@/types";

function lldConcept(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  data: {
    quickAnswer: string;
    mentalModel: string;
    whyItExists: string;
    whatItIs: string;
    internalWorking?: string;
    code: string;
    codeExp: string;
    tradeoffs: string;
    usedInProduction: string;
    takeaways: string[];
    related: { title: string; id: string }[];
  }
): Question {
  return {
    id,
    question: title,
    difficulty,
    frequency: 5,
    lastVerified: "2026-12-15",
    questionType: "Concept",
    answer: {
      quickAnswer: data.quickAnswer,
      mentalModel: data.mentalModel,
      whyItExists: data.whyItExists,
      whatItIs: data.whatItIs,
      internalWorking: data.internalWorking,
      codeDemo: {
        language: "java",
        code: data.code,
        explanation: data.codeExp,
      },
      tradeoffs: data.tradeoffs,
      usedInProduction: data.usedInProduction,
      importantTakeaways: data.takeaways,
      relatedTopics: data.related,
    },
  };
}

export const atomicLldConcepts: Question[] = [
  lldConcept("lld-atomic-classes-objects", "Classes and Objects", "Easy", {
    quickAnswer:
      "A **Class** is the compile-time blueprint defining state (fields) and behavior (methods); an **Object** is a runtime instance created from that blueprint in heap memory with its own identity and field values.",
    mentalModel:
      "An architectural house plan drawn on paper is a Class; each actual house built from that plan with its own address and paint color is an Object.",
    whyItExists:
      "Grouping data and operations into cohesive blueprints prevents global variables and scattered utility functions from mutating unrelated state.",
    whatItIs:
      "1. **Identity:** Unique memory reference (`System.identityHashCode`).\n2. **State:** Instance field values (`balance`, `licensePlate`).\n3. **Behavior:** Public methods that operate on that state.",
    internalWorking:
      "The JVM loads Class metadata into Metaspace once, and each `new` call allocates a separate Object header + instance fields on the Heap.",
    code: `public class ParkingTicket {
    private final String ticketId; // State
    private final long entryTimeMs;

    public ParkingTicket(String ticketId, long entryTimeMs) {
        this.ticketId = ticketId;
        this.entryTimeMs = entryTimeMs;
    }

    public long parkedMinutes(long exitTimeMs) { // Behavior
        return Math.max(1, (exitTimeMs - entryTimeMs) / 60_000);
    }
}`,
    codeExp: "One ParkingTicket class can produce millions of independent ticket objects on the heap.",
    tradeoffs: "Too many tiny anemic objects increase GC pressure; combine tightly coupled values cleanly.",
    usedInProduction: "Domain entities in Spring Boot, Parking Lot, Order Systems, and Game Engines.",
    takeaways: ["Class = template in Metaspace; Object = heap instance.", "Keep constructors validating invariants immediately."],
    related: [
      { title: "Encapsulation", id: "lld-atomic-encapsulation" },
      { title: "Interfaces vs Abstract Classes", id: "sd-lld-theory-oop-2" },
    ],
  }),

  lldConcept("lld-atomic-encapsulation", "Encapsulation", "Easy", {
    quickAnswer:
      "**Encapsulation** bundles data and the methods that modify it inside a class while hiding internal fields (`private`), exposing only controlled methods that protect class invariants.",
    mentalModel:
      "Think of a capsule pill or an ATM machine: you press `withdraw(500)` rather than reaching inside the machine's database to subtract numbers manually.",
    whyItExists:
      "If any caller can set `account.balance = -5000` directly, business rules break everywhere. Encapsulation funnels all state mutations through validated methods.",
    whatItIs:
      "1. Mark fields `private`.\n2. Avoid blind setters on sensitive fields; expose domain methods like `deposit()` or `reserveSeat()`.\n3. Return unmodifiable views (`Collections.unmodifiableList`) for internal collections.",
    code: `public class BankAccount {
    private long balanceCents; // Hidden state

    public void withdraw(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            throw new IllegalArgumentException("Invalid withdrawal");
        }
        balanceCents -= amountCents;
    }

    public long getBalanceCents() { return balanceCents; }
}`,
    codeExp: "Only withdraw() can reduce balanceCents, guaranteeing balance never goes negative.",
    tradeoffs: "Over-generating trivial getters/setters for every field breaks real encapsulation ('anemic domain model').",
    usedInProduction: "Account ledgers, inventory counters, and thread-safe state objects.",
    takeaways: ["Encapsulation = data hiding + invariant protection.", "Never expose mutable internal lists directly via getters."],
    related: [
      { title: "Abstraction", id: "lld-atomic-abstraction" },
      { title: "Classes and Objects", id: "lld-atomic-classes-objects" },
    ],
  }),

  lldConcept("lld-atomic-abstraction", "Abstraction", "Easy", {
    quickAnswer:
      "**Abstraction** exposes *what* an operation does through a clean interface or abstract class while hiding *how* the underlying implementation achieves it.",
    mentalModel:
      "When you turn on a car ignition, you care that the engine starts (abstraction), not about fuel injection timing or spark plug voltage (implementation detail).",
    whyItExists:
      "Business logic shouldn't break whenever you swap PostgreSQL for DynamoDB or Stripe for Razorpay. Abstraction creates stable boundaries around volatile dependencies.",
    whatItIs:
      "- Achieved in Java via **Interfaces** (`PaymentProcessor`) and **Abstract Classes** (`Vehicle`).\n- Lets callers write high-level workflows once and plug in new implementations effortlessly.",
    code: `public interface StorageClient {
    void upload(String key, byte[] bytes);
}

public class S3StorageClient implements StorageClient {
    @Override
    public void upload(String key, byte[] bytes) { /* AWS SDK details hidden */ }
}`,
    codeExp: "Callers invoke StorageClient.upload() without knowing AWS S3 HTTP retries or signing details.",
    tradeoffs: "Adding abstractions where only one implementation will ever exist adds unnecessary extra wrapper layers.",
    usedInProduction: "Java JDBC, SLF4J Logging, and Spring Repository interfaces.",
    takeaways: ["Encapsulation hides data; Abstraction hides implementation complexity.", "Introduce interfaces at boundaries that vary."],
    related: [
      { title: "Interfaces vs Abstract Classes", id: "sd-lld-theory-oop-2" },
      { title: "Dependency Inversion Principle (DIP)", id: "lld-solid-5" },
    ],
  }),

  lldConcept("lld-atomic-inheritance", "Inheritance", "Easy", {
    quickAnswer:
      "**Inheritance** (`extends`) lets a subclass reuse fields and methods from a parent base class to model a strict **IS-A** hierarchy.",
    mentalModel:
      "A `SavingsAccount` IS-A `BankAccount`: it inherits `accountId` and `deposit()`, while adding its own `applyInterest()` method.",
    whyItExists:
      "Eliminates duplicating identical state and shared workflow logic across closely related subtypes.",
    whatItIs:
      "- Java supports single class inheritance (`class Dog extends Animal`) to avoid the Diamond Problem.\n- Subclasses should honor the **Liskov Substitution Principle (LSP)**: anywhere a parent is expected, a child must work without surprises.",
    code: `public abstract class Vehicle {
    protected final String plate;
    protected Vehicle(String plate) { this.plate = plate; }
    public String getPlate() { return plate; }
}

public class Truck extends Vehicle {
    public Truck(String plate) { super(plate); }
}`,
    codeExp: "Truck reuses plate and getPlate() cleanly because a Truck genuinely IS-A Vehicle.",
    tradeoffs: "Deep inheritance trees create tight coupling ('Fragile Base Class Problem'). Prefer Composition when sharing capabilities across unrelated types.",
    usedInProduction: "Java Exception hierarchy, AbstractList/AbstractMap, and Spring base classes.",
    takeaways: ["Use Inheritance only for stable IS-A hierarchies.", "Never use Inheritance just to borrow a utility method."],
    related: [
      { title: "Composition over Inheritance", id: "lld-atomic-composition-vs-inheritance" },
      { title: "Liskov Substitution Principle (LSP)", id: "lld-solid-3" },
    ],
  }),

  lldConcept("lld-atomic-polymorphism", "Polymorphism", "Easy", {
    quickAnswer:
      "**Polymorphism** ('many forms') allows a single interface or parent reference to invoke different implementations at runtime, replacing brittle `if/else` or `switch` chains.",
    mentalModel:
      "You press the universal 'Print' button: a PDF printer, Laser printer, and Thermal receipt printer each respond in their own way to the same `print()` command.",
    whyItExists:
      "Adding a 5th payment method (`UPI`) shouldn't force editing 12 `switch (type)` statements across your codebase.",
    whatItIs:
      "1. **Compile-Time (Static):** Method overloading (same name, different parameter types).\n2. **Runtime (Dynamic):** Method overriding resolved dynamically on the actual heap object via the JVM's vtable.",
    code: `public interface NotificationSender { void send(String msg); }

public class SmsSender implements NotificationSender {
    public void send(String msg) { System.out.println("SMS: " + msg); }
}

public class EmailSender implements NotificationSender {
    public void send(String msg) { System.out.println("Email: " + msg); }
}`,
    codeExp: "Calling sender.send(msg) invokes SmsSender or EmailSender automatically based on the runtime object.",
    tradeoffs: "Slightly harder to jump to the exact runtime target with Ctrl+Click without checking implementations.",
    usedInProduction: "Strategy Pattern, State Pattern, Chess Piece.canMove(), and Payment adapters.",
    takeaways: ["Dynamic dispatch lets new behaviors plug in cleanly (OCP).", "Prefer polymorphism over instanceof / enum switch chains."],
    related: [
      { title: "Open/Closed Principle (OCP)", id: "lld-solid-2" },
      { title: "Strategy Pattern", id: "lld-behav-1" },
    ],
  }),

  lldConcept("lld-atomic-association", "Association", "Easy", {
    quickAnswer:
      "**Association** represents a structural **uses / knows-about** relationship between two independent classes that hold long-lived references to each other, with no ownership of lifecycle.",
    mentalModel:
      "A `Doctor` treats many `Patient`s, and a `Patient` can visit many `Doctor`s — neither object dies if the other is deleted.",
    whyItExists:
      "Models peer-to-peer relationships in domain models (`Customer <-> Order`, `Student <-> Course`) where entities live independently.",
    whatItIs:
      "- Shown in UML as a solid line (`───>` for unidirectional or `───` for bidirectional) with multiplicity (`1`, `0..*`, `*..*`).\n- Prefer **unidirectional** association (`Order -> Customer`) when possible to avoid circular dependencies.",
    code: `public class Doctor {
    private final String name;
    private final List<Patient> patients = new ArrayList<>(); // Association
    public Doctor(String name) { this.name = name; }
    public void assignPatient(Patient p) { patients.add(p); }
}`,
    codeExp: "Doctor holds references to Patient objects created and managed outside Doctor.",
    tradeoffs: "Bidirectional associations double the synchronization work to keep both sides consistent.",
    usedInProduction: "ORM `@ManyToOne` / `@ManyToMany` entity links in Spring Data JPA.",
    takeaways: ["Association = long-lived reference without lifecycle ownership.", "Default to unidirectional association to keep coupling low."],
    related: [
      { title: "Aggregation", id: "lld-atomic-aggregation" },
      { title: "Composition", id: "lld-atomic-composition" },
    ],
  }),

  lldConcept("lld-atomic-aggregation", "Aggregation", "Easy", {
    quickAnswer:
      "**Aggregation** is a weak **HAS-A** whole-part relationship (hollow diamond `◇───`) where a container holds references to child objects, but the children are created externally and survive if the container is destroyed.",
    mentalModel:
      "A `Playlist` HAS-A collection of `Song`s: if you delete the Playlist, the Song files remain safely in your library.",
    whyItExists:
      "Distinguishes shared/reusable parts from strictly owned parts so deletion cascades don't accidentally wipe shared entities.",
    whatItIs:
      "- Child dependencies are passed in via constructor or setter (Dependency Injection).\n- Multiple containers can share the same child instance (`Department` and `ResearchLab` sharing the same `Professor`).",
    code: `public class Playlist {
    private final List<Song> songs; // Aggregated: created outside
    public Playlist(List<Song> songs) {
        this.songs = songs;
    }
}`,
    codeExp: "Deleting Playlist leaves every Song object intact in the catalog.",
    tradeoffs: "Since children can be shared, mutating a shared child affects every container holding it.",
    usedInProduction: "Injected service strategies (`ParkingLot` holding injected `PricingStrategy`), Playlist/Song models.",
    takeaways: ["Hollow diamond ◇─── = weak HAS-A (independent child lifetime).", "Children are passed in from outside, not created with `new` inside the parent."],
    related: [
      { title: "Composition", id: "lld-atomic-composition" },
      { title: "Association", id: "lld-atomic-association" },
    ],
  }),

  lldConcept("lld-atomic-composition", "Composition", "Easy", {
    quickAnswer:
      "**Composition** is a strong **PART-OF** ownership relationship (filled diamond `◆───`) where the parent exclusively creates, owns, and controls the lifetime of its child objects.",
    mentalModel:
      "A `House` owns its `Room`s, or a `ParkingLot` owns its `ParkingFloor`s: if you demolish the House, its Rooms cease to exist.",
    whyItExists:
      "Enforces strict aggregate boundaries in Domain-Driven Design (DDD): external callers cannot bypass the parent to corrupt child entities directly.",
    whatItIs:
      "- Parent constructs and encapsulates child objects inside itself.\n- In databases, deleting the aggregate root cascades to delete owned children.",
    code: `public class ChessBoard {
    private final Square[][] grid = new Square[8][8]; // Composition

    public ChessBoard() {
        for (int r = 0; r < 8; r++)
            for (int c = 0; c < 8; c++)
                grid[r][c] = new Square(r, c); // Parent creates & owns lifetime
    }
}`,
    codeExp: "Squares only exist inside their owning ChessBoard instance.",
    tradeoffs: "Too-strict composition prevents sharing child entities across aggregates.",
    usedInProduction: "Order ◆── OrderLineItem, ParkingLot ◆── ParkingFloor ◆── ParkingSpot.",
    takeaways: ["Filled diamond ◆─── = strong ownership (child dies with parent).", "Use Composition to protect aggregate invariants."],
    related: [
      { title: "Aggregation", id: "lld-atomic-aggregation" },
      { title: "Composition over Inheritance", id: "lld-atomic-composition-vs-inheritance" },
    ],
  }),

  lldConcept("lld-atomic-dependency", "Dependency", "Easy", {
    quickAnswer:
      "**Dependency** (`- - >` dashed arrow in UML) is the weakest relationship: Class A temporarily uses Class B inside a method parameter, return type, or local variable without storing a long-lived field reference.",
    mentalModel:
      "A `Chef` uses a `Knife` only while chopping vegetables inside `prepareDish()`, rather than permanently owning it as part of the Chef.",
    whyItExists:
      "Keeping relationships at Dependency level when a field isn't needed minimizes object memory footprint and coupling.",
    whatItIs:
      "- Appears when Class A accepts `B` as a method parameter: `void park(Vehicle v)`.\n- Changes to `B`'s public method signature affect `A`, but `A` doesn't manage `B`'s lifecycle.",
    code: `public class TicketIssuer {
    // Dependency: Vehicle is only used during issueTicket(), not stored as a field
    public Ticket issueTicket(Vehicle vehicle, ParkingSpot spot) {
        return new Ticket(vehicle.getPlate(), spot.getId());
    }
}`,
    codeExp: "TicketIssuer temporarily reads vehicle.getPlate() and moves on.",
    tradeoffs: "Still depends on the concrete parameter's API — pass interfaces (`FeeCalculator`) when implementations vary.",
    usedInProduction: "Controllers accepting Request DTOs, Factory methods returning constructed products.",
    takeaways: ["Dashed arrow (- - >) = temporary method-level 'USES-A'.", "Weakest coupling relationship in UML."],
    related: [
      { title: "Association", id: "lld-atomic-association" },
      { title: "Coupling vs Cohesion", id: "lld-atomic-coupling-cohesion" },
    ],
  }),

  lldConcept("lld-atomic-coupling-cohesion", "Coupling vs Cohesion", "Medium", {
    quickAnswer:
      "**Cohesion** measures how focused a single class's responsibilities are (**High Cohesion = good**); **Coupling** measures how strongly different classes depend on each other's internals (**Low Coupling = good**).",
    mentalModel:
      "High cohesion is a kitchen where knives, spices, and stoves stay in clean stations; low coupling means replacing the dishwasher doesn't require rewiring the oven.",
    whyItExists:
      "Low cohesion creates 2,000-line God classes; high coupling causes ripple-effect bugs where a 1-line edit breaks 15 unrelated files.",
    whatItIs:
      "- **High Cohesion:** Every field and method in `InvoiceCalculator` serves billing math.\n- **Loose Coupling:** `OrderService` talks to `PaymentGateway` interface instead of `StripeHttpClient` internals.",
    code: `// High Cohesion + Loose Coupling
public class CheckoutService {
    private final PaymentGateway payment; // Interface = low coupling

    public CheckoutService(PaymentGateway payment) { this.payment = payment; }
    public boolean completeOrder(String id, long cents) { return payment.charge(id, cents); }
}`,
    codeExp: "CheckoutService does one job and depends only on an abstract PaymentGateway contract.",
    tradeoffs: "Extreme micro-splitting into hundreds of 5-line classes can hurt readability; balance around cohesive domain boundaries.",
    usedInProduction: "Clean Architecture, Hexagonal Architecture, and Spring Boot layered services.",
    takeaways: ["Target: High Cohesion inside each module, Loose Coupling between modules.", "Coupling drops naturally when classes depend on small interfaces."],
    related: [
      { title: "Single Responsibility Principle (SRP)", id: "lld-solid-1" },
      { title: "Dependency Inversion Principle (DIP)", id: "lld-solid-5" },
    ],
  }),

  lldConcept("lld-atomic-composition-vs-inheritance", "Composition over Inheritance", "Medium", {
    quickAnswer:
      "**Composition over Inheritance** means building complex behaviors by combining pluggable member objects (**HAS-A**) rather than inheriting rigid chains of subclasses (**IS-A**).",
    mentalModel:
      "Instead of welding wings onto a `Car` class (`FlyingCar extends Car`), attach pluggable `MoveBehavior` and `FlyBehavior` modules that can swap at runtime.",
    whyItExists:
      "Deep inheritance causes the **Fragile Base Class Problem** and combinatorial class explosion (`FlyingSwimCar`, `ElectricFlyingCar`...) whenever behaviors combine.",
    whatItIs:
      "- **Inheritance** binds behavior statically at compile time.\n- **Composition** delegates behavior dynamically to injected interfaces (`PricingStrategy`, `EvictionPolicy`).",
    code: `public class ParkingFloor {
    private final SpotAllocationStrategy allocationStrategy; // Composition

    public ParkingFloor(SpotAllocationStrategy strategy) {
        this.allocationStrategy = strategy;
    }

    public ParkingSpot assign(Vehicle v) { return allocationStrategy.findSpot(v); }
}`,
    codeExp: "ParkingFloor changes spot-picking behavior at runtime by swapping SpotAllocationStrategy — no subclasses needed.",
    tradeoffs: "Requires writing thin delegation methods compared to automatic inheritance, which is well worth the flexibility.",
    usedInProduction: "Strategy, Decorator, Bridge Patterns, and Entity-Component-System architectures.",
    takeaways: ["Inheritance = compile-time rigid; Composition = runtime pluggable.", "Use inheritance only for genuine, unchanging IS-A taxonomies."],
    related: [
      { title: "Strategy Pattern", id: "lld-behav-1" },
      { title: "Bridge Pattern", id: "sd-lld-pat-1" },
    ],
  }),

  lldConcept("lld-atomic-uml-sequence", "UML Sequence Diagram", "Medium", {
    quickAnswer:
      "A **UML Sequence Diagram** visualizes **time-ordered runtime interactions** between objects — showing lifelines, synchronous calls, return values, and async events for one specific use case.",
    mentalModel:
      "If a Class Diagram is the cast list of a movie, a Sequence Diagram is the script of Scene 3 showing who speaks to whom and in what exact order.",
    whyItExists:
      "Static Class Diagrams miss locking order, race conditions, and async queue boundaries. Walking through a Sequence Diagram proves your flow actually works end-to-end.",
    whatItIs:
      "- **Vertical Lifelines:** Participating objects (`Gate`, `ParkingLot`, `RedisLock`, `TicketRepo`).\n- **Solid Arrow (`───>`):** Synchronous call.\n- **Dashed Arrow (`- - >`):** Return response or async Kafka event.\n- **Activation Bar:** Shows when an object is actively executing.",
    internalWorking:
      "Read top-to-bottom for chronological time; use `alt` / `opt` frames for conditional error paths like 'Payment Failed -> Release Lock'.",
    code: `// Java sequence reflected in a Parking Sequence Diagram:
// 1. EntryGate -> ParkingLot.parkVehicle(v)
// 2. ParkingLot -> SpotFinder.nextFreeSpot(v)
// 3. ParkingLot -> Spot.occupy(v)
// 4. ParkingLot -> TicketRepo.save(ticket)
// 5. ParkingLot --> EntryGate : Ticket`,
    codeExp: "Every arrow in a Sequence Diagram corresponds 1-to-1 with a method invocation or network call.",
    tradeoffs: "Do not draw Sequence Diagrams for trivial CRUD; draw them for concurrency, sagas, and state-heavy workflows.",
    usedInProduction: "OAuth2 PKCE flows, Payment Checkout Sagas, and Ticket Locking interviews.",
    takeaways: ["Sequence Diagrams show time order and caller/callee flow.", "Great for catching distributed deadlocks and retry loops before coding."],
    related: [
      { title: "UML Class Diagrams", id: "sd-lld-theory-uml-1" },
      { title: "UML State Diagram", id: "lld-atomic-uml-state" },
    ],
  }),

  lldConcept("lld-atomic-uml-activity", "UML Activity Diagram", "Easy", {
    quickAnswer:
      "A **UML Activity Diagram** is a structured workflow flowchart showing sequential steps, conditional branches (`if/else`), and **parallel fork/join execution** across a business process.",
    mentalModel:
      "It is the air-traffic workflow map showing where a checkout flow splits into parallel fraud-check and inventory-reservation branches before joining at payment capture.",
    whyItExists:
      "Sequence Diagrams excel at object-to-object calls, while Activity Diagrams excel at showing parallel fan-out, loops, and multi-service business workflows.",
    whatItIs:
      "- **Initial / Final Nodes:** Solid circle -> bullseye.\n- **Decision Diamond:** Mutually exclusive condition branches (`[stock > 0]` vs `[out of stock]`).\n- **Fork / Join Bars:** Thick bar splitting concurrent parallel tasks (e.g., transcode audio + video in parallel) and waiting for both to finish.",
    code: `// Fork/Join parallelism modeled by an Activity Diagram:
CompletableFuture<Void> reserve = CompletableFuture.runAsync(() -> inventory.reserve(order));
CompletableFuture<Void> fraud = CompletableFuture.runAsync(() -> fraudCheck.verify(order));
CompletableFuture.allOf(reserve, fraud).join(); // Join bar`,
    codeExp: "Fork/Join bars in Activity Diagrams map directly to CompletableFuture.allOf() or DAG pipelines.",
    tradeoffs: "Can clutter quickly if too low-level; keep nodes at service or major domain-step granularity.",
    usedInProduction: "Video transcoding DAGs, CI/CD pipelines, and Order Fulfillment workflows.",
    takeaways: ["Activity Diagrams uniquely highlight parallel Fork/Join execution.", "Use them to model complex business processes and branching pipelines."],
    related: [
      { title: "UML State Diagram", id: "lld-atomic-uml-state" },
      { title: "UML Sequence Diagram", id: "lld-atomic-uml-sequence" },
    ],
  }),

  lldConcept("lld-atomic-uml-state", "UML State Diagram", "Medium", {
    quickAnswer:
      "A **UML State Diagram** models every legal lifecycle state of a single entity (`IDLE -> HAS_MONEY -> DISPENSING`) and the guarded events that trigger transitions between them.",
    mentalModel:
      "A traffic light cannot jump directly from Red to Yellow without passing through Green — a State Diagram formally specifies those legal rules.",
    whyItExists:
      "Financial, order, and hardware systems (Vending Machine, ATM, Payment) fail catastrophically on illegal transitions (e.g., refunding an already-cancelled order).",
    whatItIs:
      "- **States:** Rounded boxes (`CREATED`, `PAID`, `SHIPPED`, `CANCELLED`).\n- **Transitions:** `event [guard] / action` arrows.\n- Directly translates 1-to-1 into the **State Design Pattern** or an enum transition table.",
    code: `public enum PaymentState {
    CREATED, AUTHORIZED, CAPTURED, FAILED, REFUNDED;

    public PaymentState transition(PaymentState next) {
        boolean allowed = switch (this) {
            case CREATED -> next == AUTHORIZED || next == FAILED;
            case AUTHORIZED -> next == CAPTURED || next == FAILED;
            case CAPTURED -> next == REFUNDED;
            case FAILED, REFUNDED -> false;
        };
        if (!allowed) throw new IllegalStateException(this + " -> " + next + " forbidden");
        return next;
    }
}`,
    codeExp: "Enforcing your State Diagram inside code makes illegal state jumps throw immediately.",
    tradeoffs: "Enum transition tables work for simple state machines; use the full State Pattern when each state has rich behavior.",
    usedInProduction: "ATM, Vending Machine, Uber Trip State, and Stripe PaymentIntent lifecycle.",
    takeaways: ["State Diagram = states + legal guarded transitions for ONE entity.", "Pairs directly with the State Design Pattern."],
    related: [
      { title: "State Pattern", id: "lld-behav-3" },
      { title: "UML Sequence Diagram", id: "lld-atomic-uml-sequence" },
    ],
  }),
];
