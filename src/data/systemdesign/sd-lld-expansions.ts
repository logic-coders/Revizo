import { Question } from "@/types";

export const sdLldPatternAdditions: Question[] = [
  {
    id: "sd-lld-pat-1",
    question: "Explain the **Bridge Design Pattern** and how **UML Class Diagrams & Composition** prevent exponential subclass explosions.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "The Bridge pattern splits a class that varies along two independent dimensions into two separate hierarchies connected by composition. Instead of creating M x N combined subclasses, you maintain M + N classes joined by an interface reference.",
      whyItExists:
        "Using inheritance to combine two independent axes—like notification types and delivery channels—triggers a Cartesian-product subclass explosion (`UrgentEmail`, `UrgentSms`, `DigestEmail`, `DigestSms`). Every new channel or alert type forces multiplying subclasses across the codebase.",
      whatItIs:
        "**Shape:** `Notification (Abstraction) ──has-a──▸ DeliveryChannel (Implementor)`\n\n" +
        "### 1. What It Is\n" +
        "Bridge splits a class that grows in **two independent directions** into two separate hierarchies linked by a field (composition) instead of inheritance.\n\n" +
        "### 2. Why You Need It (The Pain Without It)\n" +
        "Suppose you have 4 alert types (`Urgent`, `Digest`, `OTP`, `Promo`) and 5 channels (`Email`, `SMS`, `Push`, `Slack`, `WhatsApp`). Mixing both with inheritance forces **4 × 5 = 20 subclasses** (`UrgentEmail`, `UrgentSms`, …). Adding 1 new channel forces 4 new classes.\n\n" +
        "### 3. How It Is Used (Step-by-Step)\n" +
        "1. Keep alert behavior in `Notification` subclasses (`UrgentAlert`, `WeeklyDigest`).\n" +
        "2. Keep delivery transport in `DeliveryChannel` implementations (`EmailChannel`, `SmsChannel`, `SlackChannel`).\n" +
        "3. Pass `DeliveryChannel` into `Notification`'s constructor (`protected final DeliveryChannel channel`). `alert.send(msg)` formats the message, then calls `channel.deliver(...)`.\n\n" +
        "### 4. Why It Is the Best Fit Here (vs Adapter)\n" +
        "• **Bridge** is planned **upfront** when you own two hierarchies that will both grow (`M + N` classes instead of `M × N`).\n" +
        "• **Adapter** is added **later** to make one existing incompatible third-party SDK match your interface.\n\n" +
        "### 5. Real Impact & What to Say in an Interview\n" +
        "• **Wins:** Class count drops from `M × N` to `M + N`; you can swap channels at runtime without touching alert logic.\n" +
        "• **Watch-Out:** Adds one extra wrapper layer—skip Bridge if only one axis varies.\n" +
        "• **Say it in 1 line:** *\"Bridge turns an M×N inheritance explosion into M+N classes by connecting two independent axes with composition.\"*",
      mentalModel:
        "`Notification` subclasses (`UrgentAlert`, `WeeklyDigest`) hold a `DeliveryChannel` field (`EmailChannel`, `SmsChannel`, `SlackChannel`). Any alert runs over any channel without creating `M × N` combined classes.",
      classDiagram: {
        title: "Bridge Pattern UML (Notification × Channel)",
        subtitle: "Decoupling two independent dimensions with Composition",
        designPatterns: ["Bridge Pattern", "Composition over Inheritance", "Dependency Inversion"],
        classes: [
          {
            name: "Notification",
            stereotype: "abstract",
            description: "Abstraction axis holding Implementor bridge",
            attributes: [{ visibility: "#", name: "channel", type: "DeliveryChannel" }],
            methods: [{ visibility: "+", name: "notifyUser", parameters: "msg: String", returnType: "void" }]
          },
          {
            name: "UrgentNotification",
            stereotype: "class",
            attributes: [],
            methods: [{ visibility: "+", name: "notifyUser", parameters: "msg: String", returnType: "void" }]
          },
          {
            name: "DeliveryChannel",
            stereotype: "interface",
            description: "Implementor axis (independent variation)",
            attributes: [],
            methods: [{ visibility: "+", name: "deliver", parameters: "payload: String", returnType: "void" }]
          },
          {
            name: "SmsChannel",
            stereotype: "class",
            attributes: [],
            methods: [{ visibility: "+", name: "deliver", parameters: "payload: String", returnType: "void" }]
          }
        ],
        relationships: [
          { from: "UrgentNotification", to: "Notification", type: "extends" },
          { from: "Notification", to: "DeliveryChannel", type: "composition", label: "delegates via bridge" },
          { from: "SmsChannel", to: "DeliveryChannel", type: "implements" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `interface DeliveryChannel {
    void deliver(String payload);
}
class EmailChannel implements DeliveryChannel {
    public void deliver(String p) { System.out.println("EMAIL: " + p); }
}
class SmsChannel implements DeliveryChannel {
    public void deliver(String p) { System.out.println("SMS: " + p); }
}

abstract class Notification {
    protected final DeliveryChannel channel; // THE BRIDGE!
    protected Notification(DeliveryChannel channel) { this.channel = channel; }
    abstract void send(String msg);
}
class UrgentAlert extends Notification {
    UrgentAlert(DeliveryChannel c) { super(c); }
    void send(String msg) { channel.deliver("[URGENT] " + msg); }
}`,
        explanation:
          "Adding `SlackChannel` requires 1 new class (not `M` new alert subclasses); adding `WeeklyDigest` requires 1 new class (not `N` channel subclasses)."
      },
      tradeoffs:
        "• **Flexibility vs Extra Layer**: Bridge adds an interface wrapper layer—avoid introducing it upfront if a class only has one dimension of variation.\n• **Clean Composition**: Follows 'favor composition over inheritance', making runtime swapping of implementations trivial.",
      usedInProduction:
        "**SLF4J** (`Logger` abstraction bridged to `Logback`/`Log4j2` bindings) and **JDBC** (`DriverManager` bridged to MySQL/Postgres vendor drivers) are textbook Bridges.",
      importantTakeaways: [
        "Bridge uses **upfront design** to separate two independent dimensions (`M + N` classes instead of `M × N`); Adapter fixes incompatible legacy interfaces **after** the fact."
      ],
      followUpQuestions: [
        {
          "question": "How do you recognize during an LLD interview whether to apply Bridge vs Adapter?",
          "answer": "Use **Bridge upfront** when you have two independent dimensions expected to grow (`ReportType × ExportFormat`); use **Adapter retroactively** to make an incompatible third-party SDK match your domain interface."
        },
        {
          "question": "Does Bridge violate Inheritance principles?",
          "answer": "No—it actively follows **Favor Composition over Inheritance**, replacing combinatorial `extends` subclasses with clean dependency injection."
        }
      ],
      relatedTopics: [
        { title: "Adapter vs Decorator vs Proxy", id: "lld-struct-1" },
        { title: "Composition vs Inheritance", id: "jc-core-1" }
      ]
    }
  },
  {
    id: "sd-lld-pat-2",
    question: "Explain the **Iterator Design Pattern** and how to implement custom thread-safe traversal (`Snapshotting` vs `Fail-Fast`).",
    difficulty: "Easy",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "The Iterator pattern separates traversal logic from a collection's internal storage behind a uniform `hasNext()` and `next()` cursor. This lets multiple callers traverse the same data independently without exposing arrays, trees, or paginated APIs.",
      whyItExists:
        "Exposing raw internal `List` or tree pointers forces callers to know how data is stored and breaks encapsulation when multiple readers iterate concurrently. Without isolated cursor state, paginated feeds, playlists, and concurrent loops either collide on shared indices or throw `ConcurrentModificationException`.",
      whatItIs:
        "**Shape:** `Caller (for-each) → Collection.iterator() → Cursor (hasNext / next)`\n\n" +
        "### 1. What It Is\n" +
        "Iterator hides *how* data is stored (array, tree, graph, paginated DB/S3 API) behind a uniform `hasNext()` / `next()` cursor.\n\n" +
        "### 2. Why You Need It (The Pain Without It)\n" +
        "If callers access your internal `List` or `TreeNode` pointers directly, changing storage later breaks every caller. Worse, storing a single `currentIndex` on the collection makes two simultaneous loops overwrite each other's position.\n\n" +
        "### 3. How It Is Used (Step-by-Step)\n" +
        "1. `PaginatedPlaylist` implements `Iterable<String>` and returns a **brand-new** cursor object per call to `iterator()`.\n" +
        "2. Each cursor owns its own position (`idx`) or traversal stack (for a BST, only the left spine: `O(H)` memory instead of `O(N)`).\n" +
        "3. Choose concurrency mode:\n" +
        "   - **Snapshot (`List.copyOf`):** Copies once at start — zero `ConcurrentModificationException`, lock-free reads.\n" +
        "   - **Fail-Fast (`expectedModCount`):** Throws immediately if another thread mutates the list mid-loop.\n\n" +
        "### 4. Why It Is the Best Fit Here (vs Exposing `getList()`)\n" +
        "Returning `getList()` lets callers mutate internal state and forces loading all DB/S3 pages into RAM upfront. Iterator lets you stream pages lazily behind a standard `for-each` loop.\n\n" +
        "### 5. Real Impact & What to Say in an Interview\n" +
        "• **Wins:** Swappable storage & traversal orders (sequential, shuffled, reverse, lazy DB pages) with zero caller changes.\n" +
        "• **Watch-Out:** Snapshot iterators use `O(N)` memory; fail-fast throws on concurrent mutation.\n" +
        "• **Say it in 1 line:** *\"Iterator puts traversal state in a separate cursor so callers loop safely without knowing if the backing store is an array, a tree, or paginated API calls.\"*",
      internalWorking:
        "1. **Fail-Fast Detection**: Collections like `ArrayList` increment a `modCount` field on every structural add/remove; the iterator saves `expectedModCount` at creation and throws `ConcurrentModificationException` on mismatch.\n2. **Copy-on-Write / Snapshot Trade-Off**: Snapshotting avoids locking during traversal, trading `O(N)` copy memory on writes or iterator construction for lock-free reads.",
      mentalModel:
        "Each call to `playlist.iterator()` returns its own cursor (`idx`), so three concurrent loops or paginated API streams read the exact same `PaginatedPlaylist` independently without colliding or exposing its internal `List`.",
      classDiagram: {
        title: "Iterator Pattern UML Class Diagram",
        subtitle: "Decoupling sequential traversal state from underlying storage structures",
        designPatterns: ["Iterator Pattern", "Single Responsibility"],
        classes: [
          {
            name: "IterableCollection",
            stereotype: "interface",
            attributes: [],
            methods: [{ visibility: "+", name: "iterator", parameters: "", returnType: "Iterator<T>" }]
          },
          {
            name: "PaginatedPlaylist",
            stereotype: "class",
            attributes: [{ visibility: "-", name: "tracks", type: "List<String>" }],
            methods: [{ visibility: "+", name: "iterator", parameters: "", returnType: "Iterator<String>" }]
          },
          {
            name: "SnapshotIterator",
            stereotype: "class",
            attributes: [{ visibility: "-", name: "idx", type: "int" }],
            methods: [
              { visibility: "+", name: "hasNext", parameters: "", returnType: "boolean" },
              { visibility: "+", name: "next", parameters: "", returnType: "String" }
            ]
          }
        ],
        relationships: [
          { from: "PaginatedPlaylist", to: "IterableCollection", type: "implements" },
          { from: "PaginatedPlaylist", to: "SnapshotIterator", type: "dependency", label: "creates fresh cursor" }
        ]
      },
      flowDiagram: {
        title: "Snapshot Iterator vs Fail-Fast Traversal Flow",
        subtitle: "Preventing ConcurrentModificationException across concurrent readers",
        steps: [
          { step: 1, title: "Caller Invokes `collection.iterator()`", desc: "Snapshot mode captures immutable copy; Fail-Fast saves current `expectedModCount`", icon: "" },
          { step: 2, title: "`hasNext()` & `next()` Advance Independent Cursor", desc: "Multiple callers traverse simultaneously without colliding indices", icon: "", highlight: true }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.util.*;

// Custom Paginated Iterator (e.g., streaming S3 or DB pages transparently via for-each!)
public class PaginatedPlaylist implements Iterable<String> {
    private final List<String> tracks;
    public PaginatedPlaylist(List<String> tracks) { this.tracks = List.copyOf(tracks); }

    @Override
    public Iterator<String> iterator() {
        return new Iterator<>() {
            private int idx = 0;
            @Override public boolean hasNext() { return idx < tracks.size(); }
            @Override public String next() {
                if (!hasNext()) throw new NoSuchElementException();
                return tracks.get(idx++);
            }
        };
    }
}`,
        explanation:
          "Storing a defensive `List.copyOf` snapshot inside the iterator prevents `ConcurrentModificationException` while iterating concurrently."
      },
      tradeoffs:
        "• **Snapshot Memory vs Lock Safety**: Snapshot iterators consume `O(N)` copy memory on write or creation, whereas Fail-Fast iterators avoid copying while catching accidental single-thread mutations immediately.\n• **Lazy Pagination**: Cursor iterators fetch DB/API pages on demand, keeping peak RAM bounded.",
      usedInProduction:
        "Java's `Iterable<T>` / `Iterator<T>`, Spring Data `Streamable<T>`, and AWS SDK v2 `SdkIterable` auto-paginators.",
      importantTakeaways: [
        "Never leak raw backing `List` references directly when exposing iteration; return `Iterator<T>` or `Collections.unmodifiableList`."
      ],
      followUpQuestions: [
        {
          "question": "How do you implement an Iterator over a Binary Search Tree with O(H) memory rather than O(N) list flattening?",
          "answer": "Maintain an internal `Deque<TreeNode>` stack pushing the left spine lazily in the constructor and popping/expanding right children incrementally on each `.next()` call."
        },
        {
          "question": "How should a Composite tree + Iterator cleanly traverse folders and files uniformly?",
          "answer": "Implement `Iterable<Node>` on both leaf and composite nodes using a DFS stack inside a custom Iterator so callers walk files uniformly without recursion."
        }
      ],
      relatedTopics: [
        { title: "Iterator vs ListIterator & Fail-Fast", id: "jc-col-8" },
        { title: "Composite Pattern", id: "lld-struct-3" }
      ]
    }
  }
];

export const sdLldMissingCaseStudies: Question[] = [
  {
    id: "sd-lld-case-11",
    question: "Design a **Library Management System** (Catalog Search, Barcode BookItems, Racks, Reservations & Late Fine Engine)",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design a library system by separating `Book` metadata (ISBN, title, author) from physical barcoded `BookItem` copies, backing fast search with indexed maps, and enforcing thread-safe per-copy checkouts with Strategy-based late fines.",
      whyItExists:
        "Combining catalog metadata and loan status into a single `Book` class makes it impossible to track five physical copies of the same ISBN independently. Without per-copy locking, reservation queues, and inverted search indexes, two clerks can lend the last copy simultaneously or scan thousands of books linearly.",
      whatItIs:
        "1. **Core Requirements & Entities**: Support multi-copy book tracking, catalog search by title/author/subject, member checkout quotas (`MAX_BOOKS = 5`), reservation waitlists, and overdue fines. Key classes are `Book` (bibliographic metadata), `BookItem` (physical barcoded copy on a `Rack` with `BookStatus`), `Catalog`, `Member`, `Reservation`, and `FineCalculator`.\n2. **Why Book vs BookItem Matters**: One `Book` ISBN ('Clean Code') can have 10 physical `BookItem`s (`#BC-101`..`#BC-110`), each independently `AVAILABLE`, `LOANED`, or `RESERVED` with its own due date.\n3. **Design Patterns & Search Indexing**:\n• **Inverted Index Maps (`Catalog`)**: Store `Map<String, List<BookItem>>` by title, author, and subject for `O(1)` exact lookup (or a prefix Trie for substring autocomplete).\n• **Strategy Pattern (`FineCalculator`)**: Plugs in daily late fees, flat caps, or student waivers without changing checkout code.\n• **Observer / FIFO Queue (`Reservation`)**: Attaches a waitlist per ISBN so returning the last copy flips it to `RESERVED` and notifies the next waiting member with a 48h pickup window.\n4. **Concurrency & Locking Decisions**: Synchronize `tryCheckout()` on the **individual `BookItem` barcode** rather than the whole `Library` singleton—letting thousands of members borrow different books in parallel while blocking two clerks from issuing the exact same barcode.\n5. **Step-by-Step Request Flow**:\n• Search `Catalog.byTitle(\"Clean Code\")` -> locate an `AVAILABLE` `BookItem(#BC-104)` -> verify member holds `< 5` books -> `tryCheckout()` flips status to `LOANED` atomically.\n• On return, `returnCopy()` computes overdue days via `FineCalculator` and hands the copy to the reservation queue if non-empty.",
      mentalModel:
        "`Book` is the catalog card sharing an ISBN ('Clean Code'), while `BookItem` is physical barcode `#BC-104` sitting on Rack A-3 that one member checks out at a time.",
      classDiagram: {
        title: "Library Management System UML",
        subtitle: "Book vs Physical BookItem + Search Index + Loan & Fine Strategy",
        designPatterns: ["Strategy (Fine Policy)", "Observer (Reservation Ready)", "Catalog Indexing"],
        classes: [
          {
            name: "Book",
            stereotype: "abstract",
            attributes: [
              { visibility: "-", name: "isbn", type: "String" },
              { visibility: "-", name: "title", type: "String" }
            ],
            methods: []
          },
          {
            name: "BookItem",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "barcode", type: "String" },
              { visibility: "-", name: "status", type: "BookStatus" },
              { visibility: "-", name: "rackLocation", type: "String" }
            ],
            methods: [{ visibility: "+", name: "checkout", parameters: "memberId: String", returnType: "boolean" }]
          },
          {
            name: "Catalog",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "byTitle", type: "Map<String, List<BookItem>>" },
              { visibility: "-", name: "byAuthor", type: "Map<String, List<BookItem>>" }
            ],
            methods: [{ visibility: "+", name: "searchByTitle", parameters: "title: String", returnType: "List<BookItem>" }]
          },
          {
            name: "FineCalculator",
            stereotype: "interface",
            attributes: [],
            methods: [{ visibility: "+", name: "computeFine", parameters: "overdueDays: long", returnType: "double" }]
          }
        ],
        relationships: [
          { from: "BookItem", to: "Book", type: "extends" },
          { from: "Catalog", to: "BookItem", type: "aggregation", multiplicity: "1..*" },
          { from: "BookItem", to: "FineCalculator", type: "dependency" }
        ]
      },
      flowDiagram: {
        title: "Book Checkout & Reservation Return Flow",
        subtitle: "Thread-safe barcode claim and waiting-member notification",
        steps: [
          { step: 1, title: "Member Searches Catalog", desc: "Catalog queries inverted index map (`byTitle`/`byAuthor`) in O(1)", icon: "" },
          { step: 2, title: "Synchronized Copy Claim", desc: "Verify member quota (< 5) & lock BookItem; transition AVAILABLE -> LOANED", icon: "", highlight: true },
          { step: 3, title: "Return & Overdue Fine Calc", desc: "Compute overdue fine via FineCalculator; assign to first Reservation queue member if any", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.*;

enum BookStatus { AVAILABLE, LOANED, RESERVED }

class BookItem {
    final String barcode, isbn, title;
    BookStatus status = BookStatus.AVAILABLE;
    LocalDate dueDate;
    String loanedToMemberId;

    BookItem(String barcode, String isbn, String title) {
        this.barcode = barcode; this.isbn = isbn; this.title = title;
    }

    public synchronized boolean tryCheckout(String memberId, int maxDays) {
        if (status != BookStatus.AVAILABLE) return false;
        this.status = BookStatus.LOANED;
        this.loanedToMemberId = memberId;
        this.dueDate = LocalDate.now().plusDays(maxDays);
        return true;
    }

    public synchronized double returnCopy(LocalDate returnedOn) {
        long overdue = ChronoUnit.DAYS.between(dueDate, returnedOn);
        this.status = BookStatus.AVAILABLE;
        this.loanedToMemberId = null;
        return overdue > 0 ? overdue * 1.50 : 0.0;
    }
}`,
        explanation:
          "Synchronizing at the **individual `BookItem` barcode granularity** lets thousands of concurrent checkouts proceed in parallel while blocking two clerks from issuing the exact same copy twice."
      },
      tradeoffs:
        "• **Exact HashMap vs Trie / Inverted Index**: Separate HashMaps per attribute (`title`, `author`, `subject`) give `O(1)` exact lookup with low complexity, whereas substring or fuzzy queries require pairing with a prefix Trie or token index.\n• **Per-Barcode Locking**: Locking on `BookItem` maximizes checkout concurrency while keeping member-quota checks synchronized per member.",
      usedInProduction:
        "Library & inventory asset trackers (barcode SKU vs item instance model used across retail/rental warehouses).",
      importantTakeaways: [
        "Always separate **`Book` (metadata)** from **`BookItem` (physical barcoded copy)**.",
        "Synchronize checkout on the `BookItem` instance (not the whole `Library` singleton!)."
      ],
      followUpQuestions: [
        {
          "question": "How do you notify waiting members cleanly when the last borrowed `BookItem` gets returned?",
          "answer": "Attach a FIFO `Queue<Reservation>` keyed by `Book` ISBN (Observer pattern); `returnBook()` marks the copy `RESERVED` for the first active reservation with a 48h pickup TTL!"
        },
        {
          "question": "How would you extend Search to support partial substring or fuzzy author matching?",
          "answer": "Pair the exact HashMap lookup with a prefix **Trie** or inverted n-gram token index on titles/authors."
        }
      ],
      relatedTopics: [
        { title: "Design Car Rental System (LLD)", id: "sd-lld-case-14" },
        { title: "Strategy Pattern", id: "lld-behav-1" }
      ]
    }
  },
  {
    id: "sd-lld-case-12",
    question: "Design a **Chess Game** (8×8 Board, Polymorphic Piece Movement Rules, Castling/En-Passant/Promotion, Check & Checkmate Validation, Move Undo History)",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design an 8 x 8 Chess engine using an abstract `Piece` hierarchy where each piece defines its own `canMove()` rules, a `Game` controller that simulates moves to prevent self-check, and a `Move` command stack for O(1) undo.",
      whyItExists:
        "Stuffing movement logic for all six piece types into one massive `switch` block turns special rules like knight jumps, blocked sliding paths, castling, and en passant into unmaintainable code. Without simulating King safety before committing moves, pinned pieces could illegally expose their own King.",
      whatItIs:
        "1. **Core Requirements & Entities**: Model an 8×8 `Board` of `Cell`s, alternating `WHITE`/`BLACK` turns, polymorphic movement for 6 piece types (`King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`), special rules (Castling, En Passant, Promotion), Check/Checkmate/Stalemate detection, and `undo()`. Core classes include `Piece`, `Board`, `Cell`, `Move`, `Player`, and `Game`.\n2. **Why These Patterns Were Chosen**:\n• **Polymorphism / Strategy (`Piece.canMove`)**: Each subclass encapsulates its own geometry (`Knight` checks `dr * dc == 2`; `Bishop`/`Rook` verify unobstructed paths), keeping `Board` and `Game` free of piece-type `if/else` trees.\n• **Command / Memento (`Deque<Move>`)**: Recording `from`, `to`, `movedPiece`, `killedPiece`, and special flags (`wasFirstMove`, `castlingRookMove`) lets `undoLastMove()` restore state in `O(1)` without deep-cloning the 8×8 board every turn.\n3. **Concurrency & Turn Integrity**: A single match runs sequentially inside `Game.makeMove()`, validating turn ownership first so stale or out-of-turn requests reject cleanly.\n4. **Step-by-Step Validation Pipeline**:\n• **Step 1**: Verify it is `player`'s turn, source cell holds `player`'s piece, and destination does not hold a friendly piece.\n• **Step 2**: Call `piece.canMove(board, from, to)` to validate piece geometry and clear paths.\n• **Step 3 (King Safety Simulation)**: Temporarily apply the move, call `board.isKingUnderAttack(currentColor)`, and roll back immediately if the move leaves your own King in Check (e.g., moving a pinned Bishop).\n• **Step 4**: Commit the `Move` onto `movesPlayed`, flip turns, and scan opponent pieces: if the opponent has 0 safe moves, declare `CHECKMATE` (if in check) or `STALEMATE` (if not).",
      mentalModel:
        "Each `Piece` knows its own movement geometry, while the `Game` referee tests every candidate move on a scratchpad first to ensure your own King is never left under attack before stamping it into the move log.",
      classDiagram: {
        title: "Chess Game Object Model",
        subtitle: "Polymorphic Pieces + Board 8x8 Grid + Move Command Stack",
        designPatterns: ["Polymorphism / Strategy (Piece Rules)", "Command (Move History & Undo)"],
        classes: [
          {
            name: "Piece",
            stereotype: "abstract",
            attributes: [
              { visibility: "#", name: "color", type: "Color" },
              { visibility: "#", name: "moved", type: "boolean" }
            ],
            methods: [{ visibility: "+", name: "canMove", parameters: "board: Board, start: Cell, end: Cell", returnType: "boolean" }]
          },
          {
            name: "Board",
            stereotype: "class",
            attributes: [{ visibility: "-", name: "boxes", type: "Cell[8][8]" }],
            methods: [
              { visibility: "+", name: "getCell", parameters: "r: int, c: int", returnType: "Cell" },
              { visibility: "+", name: "isKingUnderAttack", parameters: "color: Color", returnType: "boolean" }
            ]
          },
          {
            name: "Game",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "movesPlayed", type: "Deque<Move>" },
              { visibility: "-", name: "status", type: "GameStatus" }
            ],
            methods: [
              { visibility: "+", name: "makeMove", parameters: "p: Player, move: Move", returnType: "boolean" },
              { visibility: "+", name: "undoLastMove", parameters: "", returnType: "void" }
            ]
          }
        ],
        relationships: [
          { from: "Board", to: "Piece", type: "aggregation", multiplicity: "1..32" },
          { from: "Game", to: "Board", type: "composition" }
        ]
      },
      flowDiagram: {
        title: "Chess Legal Move Validation Pipeline",
        subtitle: "Turn ownership -> Piece geometry -> Path clear -> Own-King safety",
        steps: [
          { step: 1, title: "Turn & Ownership Check", desc: "Verify active player owns source piece and destination isn't same color", icon: "" },
          { step: 2, title: "Piece.canMove(board, from, to)", desc: "Polymorphic move geometry + intermediate sliding obstacle check", icon: "" },
          { step: 3, title: "Simulate & Check King Safety", desc: "Temporarily apply move -> reject & rollback if own King is in check!", icon: "", highlight: true },
          { step: 4, title: "Push Move to Undo Stack & Detect Mate", desc: "Record captured piece/special move; test opponent legal moves -> CHECKMATE/STALEMATE", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `enum Color { WHITE, BLACK }
record Pos(int r, int c) {}

abstract class Piece {
    final Color color;
    boolean hasMoved = false;
    Piece(Color c) { this.color = c; }
    abstract boolean canMove(Piece[][] grid, Pos from, Pos to);
}

class Knight extends Piece {
    Knight(Color c) { super(c); }
    @Override
    boolean canMove(Piece[][] grid, Pos from, Pos to) {
        if (grid[to.r()][to.c()] != null && grid[to.r()][to.c()].color == this.color) return false;
        int dr = Math.abs(from.r() - to.r()), dc = Math.abs(from.c() - to.c());
        return dr * dc == 2; // Compact 2x1 L-jump invariant!
    }
}`,
        explanation:
          "Storing a lightweight `Deque<Move>` (containing `from`, `to`, `movedPiece`, `killedPiece`, `wasFirstMove`) enables clean `undo()` in `O(1)` without cloning the whole 8×8 board every turn."
      },
      tradeoffs:
        "• **Command Undo vs Board Snapshots**: Storing lightweight `Move` deltas uses `O(1)` memory per turn and handles special cases (Castling, En Passant, Promotion) via saved flags, whereas cloning `Cell[8][8]` every move wastes allocations.\n• **Checkmate Scan Cost**: Testing all pseudo-legal moves for 0 legal replies is fast on an 8×8 board (`<= 16` friendly pieces), though engines optimize further with bitboards.",
      usedInProduction:
        "Turn-based game engines, puzzle solvers, and undoable workflow editors.",
      importantTakeaways: [
        "Always check **`isKingUnderAttack(currentPlayer)`** after simulating a move—a pinned piece has legal geometry yet ILLEGAL chess move!",
        "`Command` (`Move` stack) gives `O(1)` Undo & PGN replay."
      ],
      followUpQuestions: [
        {
          "question": "How do you detect **Checkmate vs Stalemate** cleanly without exponential game-tree explosion?",
          "answer": "Check if `currentPlayer` has **zero legal moves** across all remaining friendly pieces (filtering moves via own-king safety simulation); if `0` legal moves and King is attacked -> **Checkmate**, else **Stalemate**!"
        },
        {
          "question": "How would `Move` Command cleanly undo a Pawn Promotion or Castling move?",
          "answer": "Store `previousPiece` (Pawn before Queen swap), `rookFrom/rookTo` (for Castling), and `capturedEnPassantPos` inside the `Move` memento snapshot."
        }
      ],
      relatedTopics: [
        { title: "Design Tic-Tac-Toe O(1)", id: "sd-lld-case-3" },
        { title: "Command Design Pattern", id: "lld-behav-4" }
      ]
    }
  },
  {
    id: "sd-lld-case-13",
    question: "Design a **Vending Machine** using the **State Design Pattern** (Coin Insertion, Item Selection, Exact Change Calculation, Cancel Refund & Out-of-Stock Handling)",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Model a Vending Machine using the State pattern (`IdleState`, `HasMoneyState`, `DispenseState`) so every button press delegates to the current state object, and verify stock plus exact coin change before dispensing.",
      whyItExists:
        "Tracking machine stages with nested `if (hasMoney && !dispensing && stock > 0)` flags leads to fragile edge-case bugs like dispensing free snacks or accepting coins mid-vending. Committing a sale without checking available change coins also traps user money when the machine cannot make change.",
      whatItIs:
        "1. **Core Requirements & Entities**: Support coin/cash insertion, item selection by shelf code, stock checks, exact change calculation, user cancellation refunds, and hardware jam handling. Core classes include `VendingMachine`, `VendingState` (`IdleState`, `HasMoneyState`, `DispenseState`), `Inventory`, `ItemShelf`, and `CoinBox`.\n2. **Why the State Pattern Fits**: Giving `VendingState` throwing default methods (`insertCoin`, `selectItem`, `cancel`) means each concrete state only overrides actions valid in that phase. For example, `IdleState` only accepts `insertCoin()`, making it impossible to call `selectItem()` without money.\n3. **Concurrency & Hardware Safety**: Physical kiosks execute one customer action at a time; if an IoT machine supports both mobile payments and physical buttons, synchronize state transitions on the `VendingMachine` context.\n4. **Step-by-Step Request Flow**:\n• **Insert Coin**: User drops `$2.00` (`200` cents) -> `IdleState.insertCoin()` adds balance and transitions to `HasMoneyState`.\n• **Select Item (`A4`, price `150` cents)**: `HasMoneyState` verifies shelf stock `> 0`, `balance >= 150`, and checks whether `CoinBox` can form `50` cents change **before** dispensing.\n• **Dispense & Reset**: Machine confirms motor optical sensor drop, decrements shelf inventory, returns `50` cents change, and resets to `IdleState` (or issues full refund on motor jam).",
      mentalModel:
        "The machine wears a different hat for each phase (`Idle`, `HasMoney`, `Dispensing`): each hat physically disables invalid buttons, and the cashier checks the coin drawer for change before handing over the snack.",
      classDiagram: {
        title: "Vending Machine State Pattern UML",
        subtitle: "State Machine transitions + Inventory Shelf + Coin Denomination Box",
        designPatterns: ["State Pattern", "Single Responsibility"],
        classes: [
          {
            name: "VendingMachine",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "currentState", type: "VendingState" },
              { visibility: "-", name: "insertedAmount", type: "int" },
              { visibility: "-", name: "inventory", type: "Inventory" }
            ],
            methods: [
              { visibility: "+", name: "insertCoin", parameters: "coin: Coin", returnType: "void" },
              { visibility: "+", name: "selectItem", parameters: "code: String", returnType: "void" },
              { visibility: "+", name: "refund", parameters: "", returnType: "List<Coin>" }
            ]
          },
          {
            name: "VendingState",
            stereotype: "interface",
            attributes: [],
            methods: [
              { visibility: "+", name: "insertCoin", parameters: "m: VendingMachine, c: Coin", returnType: "void" },
              { visibility: "+", name: "selectItem", parameters: "m: VendingMachine, code: String", returnType: "void" },
              { visibility: "+", name: "dispense", parameters: "m: VendingMachine, code: String", returnType: "void" }
            ]
          },
          {
            name: "IdleState",
            stereotype: "class",
            attributes: [],
            methods: [{ visibility: "+", name: "insertCoin", parameters: "m: VendingMachine, c: Coin", returnType: "void" }]
          },
          {
            name: "HasMoneyState",
            stereotype: "class",
            attributes: [],
            methods: [{ visibility: "+", name: "selectItem", parameters: "m: VendingMachine, code: String", returnType: "void" }]
          }
        ],
        relationships: [
          { from: "VendingMachine", to: "VendingState", type: "composition" },
          { from: "IdleState", to: "VendingState", type: "implements" },
          { from: "HasMoneyState", to: "VendingState", type: "implements" }
        ]
      },
      flowDiagram: {
        title: "Vending Machine State Transition Lifecycle",
        subtitle: "Idle -> HasMoney -> Verify Funds & Change -> Dispense -> Idle",
        steps: [
          { step: 1, title: "IdleState: insertCoin()", desc: "Accept coin, accumulate balance, switch -> HasMoneyState", icon: "" },
          { step: 2, title: "HasMoneyState: selectItem(code)", desc: "Check stock > 0, funds >= price, AND exact change possible -> DispenseState", icon: "", highlight: true },
          { step: 3, title: "DispenseState: dispense()", desc: "Decrement shelf qty, drop item, dispense change, reset -> IdleState", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `interface VendingState {
    default void insertCoin(VendingMachine m, int cents) { throw new IllegalStateException("Not accepting coins now"); }
    default void selectItem(VendingMachine m, String code) { throw new IllegalStateException("Insert money first"); }
    default void cancel(VendingMachine m) { throw new IllegalStateException("Nothing to refund"); }
}

class IdleState implements VendingState {
    @Override public void insertCoin(VendingMachine m, int cents) {
        m.addBalance(cents);
        m.setState(new HasMoneyState());
    }
}

class HasMoneyState implements VendingState {
    @Override public void insertCoin(VendingMachine m, int cents) { m.addBalance(cents); }
    @Override public void selectItem(VendingMachine m, String code) {
        int price = m.getPrice(code);
        if (m.getBalance() < price) throw new IllegalStateException("Insufficient balance");
        // Verify exact change available BEFORE committing dispensation!
        m.dispenseAndReturnChange(code);
        m.setState(new IdleState());
    }
    @Override public void cancel(VendingMachine m) {
        m.refundAll();
        m.setState(new IdleState());
    }
}

class VendingMachine {
    private VendingState state = new IdleState();
    private int balance = 0;
    void setState(VendingState s) { this.state = s; }
    void addBalance(int c) { this.balance += c; }
    int getBalance() { return balance; }
    int getPrice(String code) { return 150; }
    void dispenseAndReturnChange(String code) { balance = 0; }
    void refundAll() { balance = 0; }
}`,
        explanation:
          "Putting throwing defaults cleanly on `VendingState` keeps each concrete state small—only overriding transitions legal in that state."
      },
      tradeoffs:
        "• **Greedy Change vs Bounded Coin DP**: Greedy descending coin selection breaks rare cases—such as making `$6` when the machine holds `{ $5: 1, $2: 3 }` and zero `$1` coins. Running bounded Coin Change DP over actual cassette counts guarantees exact change checks before vending.\n• **State Classes vs Enum Flags**: Creating state classes adds small boilerplate upfront, but eliminates brittle `switch(state)` regressions as new states like `MaintenanceState` are added.",
      usedInProduction:
        "Embedded kiosk firmware, ATM transaction flows, and payment-terminal state machines.",
      importantTakeaways: [
        "**State Pattern** replaces giant `switch(state)` conditionals cleanly.",
        "Always check **exact change availability** BEFORE dispensing or decrementing inventory!"
      ],
      followUpQuestions: [
        {
          "question": "What coin denomination edge case breaks naive Greedy Change dispensing?",
          "answer": "If the machine holds only `{4, 3}` coins (or ran out of $5 bills leaving `{2, 5}` for $6 change!), greedy picks `5` and fails on `1`—use bounded Coin Change DP checking actual available coin counts before dispensing!"
        },
        {
          "question": "How do you handle a hardware jam after deducting balance in `DispenseState`?",
          "answer": "Wrap physical motor dispense ACK in a transition try/catch: only decrement shelf count on sensor confirmation; otherwise trigger automatic full refund before resetting to `IdleState`."
        }
      ],
      relatedTopics: [
        { title: "Design an ATM State Machine", id: "sd-lld-case-10" },
        { title: "State Design Pattern", id: "lld-behav-3" }
      ]
    }
  },
  {
    id: "sd-lld-case-14",
    question: "Design a **Car Rental System** (Multi-Store Fleet Inventory, Overlapping Date-Range Reservations, Dynamic Pricing & Late-Fee Strategy)",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design a Car Rental system with `Store` branches managing `Vehicle` fleets, atomic time-interval overlap checks (`A.start < B.end && A.end > B.start`) guarded by per-vehicle locks, Strategy pricing, and Decorator add-ons.",
      whyItExists:
        "Booking vehicles without atomic overlap checks across date intervals allows two customers to reserve the exact same car for overlapping dates. Locking the entire store rather than individual vehicles also creates an unnecessary bottleneck during peak travel hours.",
      whatItIs:
        "1. **Core Requirements & Entities**: Support multi-city `Store` branches, vehicle types (`Car`, `SUV`, `Bike`), date-range reservations, dynamic pricing (hourly/daily/weekend), add-on extras (GPS, child seat, insurance), and late-return fees. Core classes include `Store`, `Vehicle`, `Reservation`, `TimeSlot`, `PricingStrategy`, and `RentalSystem`.\n2. **Why These Patterns & Mechanisms**:\n• **Half-Open Interval Overlap Check (`start < newEnd && end > newStart`)**: Using strict `<` and `>` allows `[10:00, 12:00)` and `[12:00, 14:00)` to sit cleanly back-to-back without false collisions, while blocking `[11:00, 13:00)`.\n• **Strategy Pattern (`PricingStrategy`)**: Keeps daily, hourly, weekend, and loyalty pricing independent of reservation locking.\n• **Decorator Pattern (Add-Ons)**: Wraps the base rental bill with `GpsDecorator`, `InsuranceDecorator`, and `ChildSeatDecorator` cleanly without subclass explosions.\n3. **Concurrency & Locking Decisions**: Give each `RentalVehicle` its own `ReentrantLock` rather than locking the entire `Store`, so bookings for Car A and Car B proceed concurrently. In multi-pod clusters, enforce the same guarantee at the database using PostgreSQL `EXCLUDE USING GIST (vehicle_id WITH =, tsrange(start_at, end_at) WITH &&)` or a Redis lock per `vehicleId`.\n4. **Step-by-Step Request Flow**:\n• **Search**: Filter vehicles in the requested city/store whose active `TimeSlot`s do not overlap `[pickup, return)`.\n• **Reserve**: Acquire `vehicle.lock`, re-verify no overlapping booking slipped in, append the `TimeSlot`, compute the quote (`BaseStrategy` + `AddOn` decorators), and confirm.\n5. **Edge Cases**: If a reserved physical car breaks down before pickup, support upgrading the guest automatically to a free higher-tier vehicle at the branch.",
      mentalModel:
        "Every car carries its own appointment calendar. When you reserve `(pickup, dropoff)`, the system locks only that specific car's calendar, verifies the slot is free, and writes in your booking atomically.",
      classDiagram: {
        title: "Car Rental System UML",
        subtitle: "Store Fleet + Vehicle Locking + Overlap Interval Check + Pricing Strategy",
        designPatterns: ["Strategy (Rental Pricing)", "Decorator (Add-On Extras)", "Factory (Vehicle Creation)"],
        classes: [
          {
            name: "Vehicle",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "vehicleId", type: "String" },
              { visibility: "-", name: "type", type: "VehicleType" },
              { visibility: "-", name: "dailyRate", type: "double" }
            ],
            methods: [{ visibility: "+", name: "isAvailable", parameters: "start: LocalDateTime, end: LocalDateTime", returnType: "boolean" }]
          },
          {
            name: "Reservation",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "reservationId", type: "String" },
              { visibility: "-", name: "start", type: "LocalDateTime" },
              { visibility: "-", name: "end", type: "LocalDateTime" },
              { visibility: "-", name: "status", type: "ReservationStatus" }
            ],
            methods: [{ visibility: "+", name: "overlaps", parameters: "s: LocalDateTime, e: LocalDateTime", returnType: "boolean" }]
          },
          {
            name: "RentalSystem",
            stereotype: "class",
            attributes: [{ visibility: "-", name: "stores", type: "Map<String, Store>" }],
            methods: [{ visibility: "+", name: "bookVehicle", parameters: "userId: String, vehicleId: String, s: LocalDateTime, e: LocalDateTime", returnType: "Reservation" }]
          }
        ],
        relationships: [
          { from: "RentalSystem", to: "Vehicle", type: "aggregation", multiplicity: "1..*" },
          { from: "Vehicle", to: "Reservation", type: "composition", multiplicity: "0..*" }
        ]
      },
      flowDiagram: {
        title: "Car Rental Booking & Double-Book Guard",
        subtitle: "Store search -> Vehicle lock -> Overlap check -> Pricing + Bill",
        steps: [
          { step: 1, title: "Filter Store Fleet", desc: "Locate vehicles in city/store matching VehicleType & non-overlapping active bookings", icon: "" },
          { step: 2, title: "Lock Specific Vehicle & Re-Check Overlap", desc: "Per-vehicle ReentrantLock prevents two users booking overlapping dates", icon: "", highlight: true },
          { step: 3, title: "Calculate Quote + Add-On Extras", desc: "Strategy computes daily/hourly base + Decorator adds GPS/Insurance", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.time.*;
import java.util.*;
import java.util.concurrent.locks.*;

record TimeSlot(LocalDateTime start, LocalDateTime end) {
    boolean overlaps(LocalDateTime s, LocalDateTime e) {
        return start.isBefore(e) && end.isAfter(s); // Half-open interval overlap invariant!
    }
}

class RentalVehicle {
    final String id;
    final Lock lock = new ReentrantLock(); // Per-vehicle lock avoids global bottleneck!
    final List<TimeSlot> bookings = new ArrayList<>();

    RentalVehicle(String id) { this.id = id; }

    public boolean tryBook(LocalDateTime from, LocalDateTime to) {
        lock.lock();
        try {
            for (TimeSlot slot : bookings) {
                if (slot.overlaps(from, to)) return false;
            }
            bookings.add(new TimeSlot(from, to));
            return true;
        } finally {
            lock.unlock();
        }
    }
}`,
        explanation:
          "Notice `start.isBefore(e) && end.isAfter(s)` treats `[10:00, 12:00)` and `[12:00, 14:00)` cleanly as non-overlapping back-to-back bookings! (In PostgreSQL, enforce this atomically with `EXCLUDE USING GIST`!)"
      },
      tradeoffs:
        "• **In-Memory Lock vs Distributed DB Constraint**: A per-vehicle `ReentrantLock` works cleanly on a single node, while multi-instance deployments need PostgreSQL `EXCLUDE USING GIST` range constraints or per-`vehicleId` Redis locks.\n• **VIN-Level vs Class-Level Reservation**: Locking a specific VIN works for luxury/specialty cars, whereas booking by `(Branch, VehicleClass)` gives branches flexibility when a car needs maintenance.",
      usedInProduction:
        "Zoomcar, Hertz, Enterprise, and Airbnb date-range reservation engines.",
      importantTakeaways: [
        "Time-interval overlap condition: **`A.start < B.end && A.end > B.start`**.",
        "Lock per **`vehicleId`**, never globally on the whole `Store`."
      ],
      followUpQuestions: [
        {
          "question": "How do you handle dynamic **Odometer / Late-Return Hourly Penalties** cleanly?",
          "answer": "Pass a `ReturnInspection` (actualReturnTime, fuelLevel, damage) into a composed `BillingStrategy` chain (`BaseRental + LateFeeStrategy + DamageFee`)."
        },
        {
          "question": "What if a customer arrives to pick up a reserved vehicle and that physical car just broke down?",
          "answer": "Decouple **Reservation** initially to `(Branch, VehicleClass)` or allow automatic free upgrade reassignment from higher-tier `AVAILABLE` branch fleet!"
        }
      ],
      relatedTopics: [
        { title: "Design Hotel Booking System (LLD)", id: "sd-lld-case-16" },
        { title: "Decorator Pattern", id: "lld-struct-2" }
      ]
    }
  },
  {
    id: "sd-lld-case-15",
    question: "Design a **Food Ordering System (LLD)** (Restaurant Menus, Cart, Coupon/Discount Decorator, Order Lifecycle & Pluggable Rider Dispatch)",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design a Food Ordering system that snapshots cart prices into immutable `OrderLine`s at checkout, guards order progress with an explicit state-transition table, and decouples rider dispatch and notifications via Strategy and Observer.",
      whyItExists:
        "Linking active orders directly to live restaurant menu items breaks receipts whenever a restaurant changes prices mid-delivery. Without an explicit state transition table and atomic rider locking, users can cancel already-delivered orders or two orders can claim the same delivery partner.",
      whatItIs:
        "1. **Core Requirements & Entities**: Support browsing `Restaurant` menus, building a `Cart`, applying stackable coupons, placing an `Order`, assigning a `Rider`, and notifying customers, kitchens, and tracking UIs. Core classes include `Restaurant`, `MenuItem`, `Cart`, `FoodOrder`, `OrderLine`, `DispatchStrategy`, and `OrderObserver`.\n2. **Why These Patterns & Mechanisms**:\n• **Immutable Checkout Snapshot (`OrderLine`)**: At checkout, copy item names and prices into `OrderLine` records so later restaurant menu edits never change a customer's existing receipt.\n• **Explicit State Transition Table (`ALLOWED` map)**: Encoding legal edges (`PLACED -> CONFIRMED -> PREPARING -> PICKED_UP -> DELIVERED`) inside a map makes illegal transitions (cancelling after `PICKED_UP`) fail immediately.\n• **Strategy & Decorator (`DispatchStrategy` & `PriceCalculator`)**: Swap `NearestRider` vs `BatchRouteStrategy` cleanly, and stack discounts (`20% off` + `$5 coupon` + `Free Delivery`) using ordered Decorators.\n• **Observer Pattern (`OrderObserver`)**: Decouples `FoodOrder.transitionTo()` from downstream SMS, push alerts, and kitchen displays.\n3. **Concurrency & Locking Decisions**: Synchronize `FoodOrder.transitionTo()` per order instance, and guard rider assignment with `AtomicReference<RiderStatus>.compareAndSet(AVAILABLE, BUSY)` so two concurrent orders never double-book the same rider.\n4. **Step-by-Step Request Flow**:\n• Customer checks out `Cart` -> system snapshots items into `FoodOrder(PLACED)` and charges payment.\n• Restaurant accepts (`PLACED -> CONFIRMED`), `DispatchStrategy` claims an `AVAILABLE` rider via CAS, and `observers` broadcast live updates at every state change.",
      mentalModel:
        "`Order` is a printed paper receipt created from your shopping `Cart` at checkout—even if the restaurant reprints its menu prices five minutes later, your printed receipt stays locked.",
      classDiagram: {
        title: "Food Ordering System UML",
        subtitle: "Cart -> Order Snapshot + Pricing Strategy + Rider Dispatch + Observers",
        designPatterns: ["Strategy (Rider Dispatch & Coupons)", "Observer (Status Updates)", "State (Order Lifecycle)"],
        classes: [
          {
            name: "Restaurant",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "id", type: "String" },
              { visibility: "-", name: "menu", type: "Map<String, MenuItem>" }
            ],
            methods: [{ visibility: "+", name: "isAcceptingOrders", parameters: "", returnType: "boolean" }]
          },
          {
            name: "Order",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "orderId", type: "String" },
              { visibility: "-", name: "items", type: "List<OrderLine>" },
              { visibility: "-", name: "status", type: "OrderStatus" }
            ],
            methods: [{ visibility: "+", name: "transitionTo", parameters: "next: OrderStatus", returnType: "void" }]
          },
          {
            name: "DispatchStrategy",
            stereotype: "interface",
            attributes: [],
            methods: [{ visibility: "+", name: "assignRider", parameters: "order: Order, pool: List<Rider>", returnType: "Optional<Rider>" }]
          }
        ],
        relationships: [
          { from: "Order", to: "DispatchStrategy", type: "dependency" },
          { from: "Restaurant", to: "Order", type: "aggregation", multiplicity: "1..*" }
        ]
      },
      flowDiagram: {
        title: "Checkout -> Order Snapshot -> Rider Assignment -> Notify",
        subtitle: "Decoupled order processing & delivery matching pipeline",
        steps: [
          { step: 1, title: "Cart Checkout Snapshots Prices", desc: "Locks item prices/taxes into immutable OrderLine items; triggers Payment", icon: "" },
          { step: 2, title: "Order State Machine Validated", desc: "Validates legal transition (e.g. PLACED -> CONFIRMED; rejects cancel after PICKED_UP)", icon: "", highlight: true },
          { step: 3, title: "DispatchStrategy & Observer Fan-Out", desc: "Matches optimal nearby rider & notifies Customer, Restaurant & Tracking UI", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.util.*;

enum OrderStatus { PLACED, CONFIRMED, PREPARING, PICKED_UP, DELIVERED, CANCELLED }

record OrderLine(String itemName, int qty, double snapshotUnitPrice) {}

interface OrderObserver { void onStatusChanged(String orderId, OrderStatus status); }

class FoodOrder {
    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED = Map.of(
        OrderStatus.PLACED, Set.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED),
        OrderStatus.CONFIRMED, Set.of(OrderStatus.PREPARING, OrderStatus.CANCELLED),
        OrderStatus.PREPARING, Set.of(OrderStatus.PICKED_UP),
        OrderStatus.PICKED_UP, Set.of(OrderStatus.DELIVERED)
    );
    final String id;
    private OrderStatus status = OrderStatus.PLACED;
    private final List<OrderObserver> observers = new ArrayList<>();

    FoodOrder(String id) { this.id = id; }
    public synchronized void transitionTo(OrderStatus next) {
        if (!ALLOWED.getOrDefault(status, Set.of()).contains(next))
            throw new IllegalStateException("Illegal transition " + status + " -> " + next);
        this.status = next;
        observers.forEach(o -> o.onStatusChanged(id, next));
    }
}`,
        explanation:
          "Encoding legal state transitions in an explicit transition table guarantees illegal actions (cancelling an already delivered order) throw fast rather than corrupting ledger state."
      },
      tradeoffs:
        "• **Single-Restaurant Carts**: Restricting a `Cart` to one restaurant simplifies kitchen prep and single-rider dispatch, whereas multi-restaurant carts require split sub-orders and coordinated courier batching.\n• **Sync vs Async Observers**: Executing lightweight local listeners inline is simple, while production notification pipelines publish state events to Kafka so slow push gateways never block checkout.",
      usedInProduction:
        "Swiggy, Zomato, DoorDash, and Uber Eats checkout + dispatch core.",
      importantTakeaways: [
        "Copy cart menu items into **price-snapshotted `OrderLine`s** at order placement.",
        "Guard `Order` transitions with a **valid transition table** and push updates via Observers."
      ],
      followUpQuestions: [
        {
          "question": "How do you apply multiple stackable Discounts (`20% off` + `$5 coupon` + `Free Delivery`) cleanly?",
          "answer": "Wrap a `PriceCalculator` interface with the **Decorator Pattern** or ordered `Chain of Responsibility` enforcing min-bill thresholds and max-discount caps!"
        },
        {
          "question": "How do you prevent double-assigning a single Delivery Rider simultaneously?",
          "answer": "Use `AtomicReference<RiderStatus>` (`compareAndSet(AVAILABLE, BUSY)`) or per-rider lock before confirming rider assignment."
        }
      ],
      relatedTopics: [
        { title: "Design Swiggy / Zomato HLD", id: "sd-hld-case-14" },
        { title: "Observer Pattern", id: "lld-behav-2" }
      ]
    }
  },
  {
    id: "sd-lld-case-16",
    question: "Design a **Hotel Booking System** (Multi-Type Room Inventory, Concurrent Date-Range Locking, Seasonal Pricing & Cancellation Policy)",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design a Hotel Booking engine that reserves by room-type inventory or deadlock-free sorted room locks across `[checkIn, checkOut)` intervals, computes nightly rates via Strategy, and handles cancellations cleanly.",
      whyItExists:
        "When two families book overlapping sets of rooms in opposite order (`[101, 102]` vs `[102, 101]`), naive locking triggers circular deadlocks. Multiplying a single flat rate across multi-day stays also misprices bookings that span both quiet weekdays and peak holiday weekends.",
      whatItIs:
        "1. **Core Requirements & Entities**: Support multi-hotel searches, room categories (`DELUXE`, `SUITE`), multi-room reservations over `[checkIn, checkOut)` date ranges, dynamic seasonal/weekend rates, and time-based cancellation refunds. Core classes include `Hotel`, `Room`, `RoomType`, `Booking`, `BookingService`, `NightlyRateStrategy`, and `CancellationStrategy`.\n2. **Why These Patterns & Mechanisms**:\n• **Canonical Lock Ordering (`Comparator.comparing(r -> r.roomId)`)**: Sorting requested `roomIds` ascending before locking (`[101, 102]` for every thread) breaks circular-wait conditions and eliminates multi-room deadlocks.\n• **Half-Open Intervals (`[checkIn, checkOut)`)**: Treating `checkOut` as exclusive lets Guest B check in on the exact same day Guest A checks out.\n• **Strategy Pattern (`NightlyRateStrategy` & `CancellationStrategy`)**: Iterates each night in `[checkIn, checkOut)` so a 5-night stay prices weekdays and holiday weekends accurately, and separates refund rules cleanly.\n3. **Concurrency & Production Persistence**: In-memory designs sort and lock `RentalRoom` objects recursively; database-backed systems track `(hotel_id, room_type, calendar_date, available_count)` with atomic updates (`UPDATE ... SET available = available - 1 WHERE available >= :qty`) and assign physical room numbers at check-in.\n4. **Step-by-Step Request Flow**:\n• Guest selects 2 Deluxe rooms for Dec 24–27 -> `bookMultipleRooms()` sorts IDs `[101, 102]`, acquires locks in order, verifies `[Dec 24, Dec 27)` is free on both, sums 3 nightly rates, and commits the `Booking`.",
      mentalModel:
        "When two families try to book two adjacent rooms at once, sorting the room numbers first (`101` then `102`) ensures both groups walk through the same doors in the same order so neither ever blocks the other in a stalemate.",
      classDiagram: {
        title: "Hotel Booking System UML",
        subtitle: "Hotel Inventory + Ordered Multi-Room Locking + Pricing & Refund Strategies",
        designPatterns: ["Strategy (Dynamic Rates & Refund)", "Deadlock-Free Lock Ordering"],
        classes: [
          {
            name: "Room",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "roomId", type: "String" },
              { visibility: "-", name: "roomType", type: "RoomType" },
              { visibility: "-", name: "basePrice", type: "double" }
            ],
            methods: [{ visibility: "+", name: "isFreeBetween", parameters: "in: LocalDate, out: LocalDate", returnType: "boolean" }]
          },
          {
            name: "BookingService",
            stereotype: "class",
            attributes: [],
            methods: [{ visibility: "+", name: "reserveRooms", parameters: "guestId: String, roomIds: List<String>, in: LocalDate, out: LocalDate", returnType: "Booking" }]
          }
        ],
        relationships: [{ from: "BookingService", to: "Room", type: "dependency" }]
      },
      flowDiagram: {
        title: "Deadlock-Free Multi-Room Booking Flow",
        subtitle: "Sort room IDs -> Acquire locks -> Verify availability -> Confirm payment",
        steps: [
          { step: 1, title: "Sort Requested roomIds Ascending", desc: "Canonical lock ordering guarantees zero circular wait deadlocks", icon: "" },
          { step: 2, title: "Validate Date Ranges Across Locked Rooms", desc: "Verify [checkIn, checkOut) clear for ALL requested rooms atomically", icon: "", highlight: true },
          { step: 3, title: "Compute Seasonal Rate + Emit Confirmation", desc: "Apply weekend multipliers & persist Booking", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.time.LocalDate;
import java.util.*;

// Multi-room atomic booking without deadlock (sort roomIds canonically!):
class HotelBookingCoordinator {
    boolean bookMultipleRooms(List<RentalRoom> rooms, LocalDate in, LocalDate out) {
        List<RentalRoom> ordered = new ArrayList<>(rooms);
        ordered.sort(Comparator.comparing(r -> r.roomId)); // Prevents A->B vs B->A deadlock!
        return lockAndBook(ordered, 0, in, out);
    }

    private boolean lockAndBook(List<RentalRoom> list, int idx, LocalDate in, LocalDate out) {
        if (idx == list.size()) {
            boolean allFree = list.stream().allMatch(r -> r.isFree(in, out));
            if (allFree) list.forEach(r -> r.reserve(in, out));
            return allFree;
        }
        synchronized (list.get(idx)) {
            return lockAndBook(list, idx + 1, in, out);
        }
    }
    static class RentalRoom {
        final String roomId;
        RentalRoom(String id) { this.roomId = id; }
        boolean isFree(LocalDate in, LocalDate out) { return true; }
        void reserve(LocalDate in, LocalDate out) {}
    }
}`,
        explanation:
          "Sorting `rooms` by `roomId` ensures Thread 1 (`[102, 101]`) and Thread 2 (`[101, 102]`) BOTH acquire lock `101` before `102`, completely preventing deadlocks."
      },
      tradeoffs:
        "• **Room-Type Counts vs Pre-Assigned Room IDs**: Selling by `(hotel_id, room_type, date)` count at booking time and assigning physical room numbers at check-in avoids unnecessary room-fragmentation conflicts, whereas luxury villas require locking specific room IDs upfront.\n• **Lock Ordering Overhead**: Sorting a small list of requested rooms adds negligible CPU while completely preventing circular deadlocks.",
      usedInProduction:
        "Booking.com, Expedia, Marriott, and Airbnb multi-night reservation systems.",
      importantTakeaways: [
        "Sort resources canonically whenever acquiring multiple locks simultaneously.",
        "Support `[checkIn, checkOut)` half-open intervals so guest B checks in the same day guest A checks out."
      ],
      followUpQuestions: [
        {
          "question": "How do you price a 5-night stay spanning both normal weekdays and a peak holiday weekend?",
          "answer": "Iterate each calendar night `[checkIn .. checkOut)` passing `(roomType, date)` into a `NightlyRateStrategy` summing exact seasonal/weekend daily rates rather than multiplying one flat average!"
        },
        {
          "question": "Should Room #402 be assigned at booking time or check-in time?",
          "answer": "Assign by **RoomType inventory count per date** at booking time (`availableRooms(Suite, Dec 24) > 0`), and assign physical room numbers at check-in for maximum housekeeping flexibility."
        }
      ],
      relatedTopics: [
        { title: "Design Car Rental System (LLD)", id: "sd-lld-case-14" },
        { title: "Deadlock Prevention & Diagnostics", id: "jc-con-2" }
      ]
    }
  },
  {
    id: "sd-lld-case-17",
    question: "Design a **Notification System (LLD)** (Channel Strategy `Email/SMS/Push`, Template Engine, User Opt-In Preferences & Async Retry Workers)",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design a Notification system that checks user preferences first, routes messages through a Strategy/Factory map of `Email`, `SMS`, and `Push` senders, and wraps delivery in an async queue with Retry Decorators.",
      whyItExists:
        "Calling external SMTP, Twilio, or APNs gateways synchronously inside API request threads spikes latency and causes cascading failures when a third-party provider slows down. Hardcoding `if (channel == EMAIL)` checks across business services also makes adding new channels like WhatsApp painful.",
      whatItIs:
        "1. **Core Requirements & Entities**: Support multiple channels (`EMAIL`, `SMS`, `PUSH`), user opt-out preferences (bypassed only for critical OTP/security alerts), template rendering, async non-blocking delivery, and retry/fallback resilience. Core classes include `NotificationDispatcher`, `NotificationPayload`, `ChannelSender`, `RetrySenderDecorator`, and `UserPreferenceStore`.\n2. **Why These Patterns Were Chosen**:\n• **Strategy + Factory (`Map<ChannelType, ChannelSender>`)**: Decouples the dispatcher from vendor implementations so adding `WhatsAppSender` needs zero edits to `NotificationDispatcher`.\n• **Decorator Pattern (`RetrySenderDecorator`)**: Wraps any `ChannelSender` with exponential backoff retries or metrics logging without modifying the underlying email or SMS code.\n• **Chain of Responsibility (Optional Fallback)**: For critical alerts, chains `Push -> SMS -> Email` so permanent push failures automatically fall back to SMS.\n3. **Concurrency & Backpressure Decisions**: `dispatchAsync()` submits tasks into a **bounded** `BlockingQueue` (`ArrayBlockingQueue` or bounded `LinkedBlockingQueue`) drained by worker threads—ensuring slow external APIs never cause unbounded heap growth (`OOM`) or stall caller threads.\n4. **Step-by-Step Request Flow**:\n• **Example**: Payment service emits an order receipt notification.\n• `PreferenceCheck` verifies the user has not opted out of promotional/order emails (always allowing `critical = true` OTPs).\n• Dispatcher enqueues the rendered payload onto the priority queue; a worker picks it up and invokes `RetrySenderDecorator` (`3` attempts) before routing permanent failures to a Dead Letter Queue.",
      mentalModel:
        "A smart mailroom checks whether the recipient opted out of flyers, prints the letter from a template, drops it into an Urgent or Bulk chute (`BlockingQueue`), and hands it to the right carrier (`Email/SMS/Push`) with automatic re-delivery attempts.",
      classDiagram: {
        title: "Notification System LLD UML",
        subtitle: "Channel Strategy + Factory Registry + Retry Decorator + Async Dispatcher",
        designPatterns: ["Strategy + Factory", "Decorator (Retry / RateLimit)", "Producer-Consumer"],
        classes: [
          {
            name: "NotificationChannel",
            stereotype: "interface",
            attributes: [],
            methods: [{ visibility: "+", name: "send", parameters: "msg: NotificationMessage", returnType: "boolean" }]
          },
          {
            name: "RetryingChannelDecorator",
            stereotype: "class",
            attributes: [{ visibility: "-", name: "delegate", type: "NotificationChannel" }],
            methods: [{ visibility: "+", name: "send", parameters: "msg: NotificationMessage", returnType: "boolean" }]
          },
          {
            name: "NotificationDispatcher",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "channels", type: "Map<ChannelType, NotificationChannel>" },
              { visibility: "-", name: "queue", type: "BlockingQueue<NotificationTask>" }
            ],
            methods: [{ visibility: "+", name: "dispatchAsync", parameters: "req: NotificationRequest", returnType: "void" }]
          }
        ],
        relationships: [
          { from: "RetryingChannelDecorator", to: "NotificationChannel", type: "implements" },
          { from: "NotificationDispatcher", to: "NotificationChannel", type: "aggregation" }
        ]
      },
      flowDiagram: {
        title: "Notification Filtering, Async Queue & Retry Dispatch Flow",
        subtitle: "Preference check -> Template -> Async Priority Queue -> Retry-wrapped Channel",
        steps: [
          { step: 1, title: "Preference & Opt-Out Filter", desc: "Skip MARKETING channels if user opted out; bypass for TRANSACTIONAL/OTP", icon: "" },
          { step: 2, title: "Enqueue in Bounded Async Queue", desc: "Return immediately to API caller; worker threads drain by priority", icon: "", highlight: true },
          { step: 3, title: "Execute RetryingChannelDecorator", desc: "Attempts Email/Push -> retries with backoff -> routes failed permanent errors to DLQ", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.util.*;

enum ChannelType { EMAIL, SMS, PUSH }
record NotificationPayload(String userId, ChannelType channel, String subject, String body, boolean critical) {}

interface ChannelSender {
    boolean send(NotificationPayload payload);
}

class RetrySenderDecorator implements ChannelSender {
    private final ChannelSender next;
    private final int maxAttempts;
    RetrySenderDecorator(ChannelSender next, int maxAttempts) { this.next = next; this.maxAttempts = maxAttempts; }

    @Override
    public boolean send(NotificationPayload payload) {
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            if (next.send(payload)) return true;
        }
        return false; // Route to Dead Letter Queue / Fallback channel
    }
}`,
        explanation:
          "Wrapping raw `EmailSender` inside `RetrySenderDecorator` (and optionally `MetricsSenderDecorator`) adds resilience and observability with zero edits to the core provider implementation."
      },
      tradeoffs:
        "• **Bounded Queue Protection**: Using a bounded queue prevents JVM `OutOfMemoryError` if Twilio or SES goes down for an hour, forcing an explicit choice between dropping low-priority marketing alerts or spilling overflow to Kafka/SQS.\n• **Decorator Layering**: Stacking `MetricsDecorator(RetryDecorator(EmailSender))` keeps concerns isolated at the cost of a small wrapper stack.",
      usedInProduction:
        "Notification gateways inside banks, e-commerce order trackers, and alert managers.",
      importantTakeaways: [
        "Combine **Factory/Strategy** (`Map<ChannelType, ChannelSender>`) with **Decorator** (`Retry` / `RateLimit`) for clean OCP compliance.",
        "Always check **user opt-out preferences** BEFORE formatting & enqueuing bulk messages."
      ],
      followUpQuestions: [
        {
          "question": "How do you enforce per-user rate limits (e.g. max 3 promo pushes/day) cleanly in LLD?",
          "answer": "Insert a `RateLimitFilter` / `PreferenceCheckInterceptor` ahead of queue submission tracking `(userId, channel, dayBucket)` counters."
        },
        {
          "question": "How would you implement automatic Channel Fallback (`Push -> SMS -> Email`) cleanly?",
          "answer": "Use **Chain of Responsibility**: each handler tries delivery and forwards to `nextFallback` only on permanent/timeout failure for critical transactional alerts."
        }
      ],
      relatedTopics: [
        { title: "Design Distributed Notification Service (HLD)", id: "sd-hld-case-10" },
        { title: "Strategy vs Decorator", id: "jc-pat-8" }
      ]
    }
  },
  {
    id: "sd-lld-case-18",
    question: "Design a **Rate Limiter (LLD)** implementing **Token Bucket**, **Sliding Window Log**, and **Sliding Window Counter** with Thread-Safe Concurrency",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Design a thread-safe Rate Limiter behind a `RateLimiter` Strategy interface using a `ConcurrentHashMap` of per-client buckets. Refill Token Buckets lazily with monotonic `System.nanoTime()` and synchronize only on each individual client bucket.",
      whyItExists:
        "A single global lock across all clients serializes unrelated users, while running background timer threads to refill millions of buckets wastes CPU. Using `System.currentTimeMillis()` can also break refill math whenever NTP steps the system clock backward.",
      whatItIs:
        "1. **Core Requirements & Entities**: Expose `boolean allowRequest(String clientId)` behind a pluggable `RateLimiter` interface supporting **Token Bucket** (burst-friendly), **Sliding Window Log** (exact per-timestamp `Deque<Long>`), and **Sliding Window Counter** (`O(1)` weighted-bucket approximation). Core classes include `RateLimiter`, `TokenBucketRateLimiter`, `SlidingWindowLogRateLimiter`, and a per-client `Bucket`.\n2. **Why These Mechanisms Were Chosen**:\n• **Strategy Pattern (`RateLimiter`)**: Lets services swap algorithms or scale out to a Redis Lua implementation behind the same `allowRequest()` contract.\n• **Lazy Refill with `System.nanoTime()`**: Instead of background refill threads, compute `added = (now - lastRefillNanos) * refillPerNano` only when a request arrives. Using `System.nanoTime()` avoids backward NTP wall-clock jumps.\n• **Algorithm Selection**: Token Bucket allows controlled bursts in `O(1)` memory; Sliding Window Log gives 100% accuracy at `O(limit)` timestamps per client; Sliding Window Counter approximates sliding accuracy in `O(1)` memory.\n3. **Concurrency & Locking Decisions**: Store client buckets in `ConcurrentHashMap<String, Bucket>` using `computeIfAbsent()` for atomic initialization, and synchronize **strictly on the per-client `Bucket` (`synchronized boolean tryConsume`)**. Alice's bursts lock only Alice's bucket—Bob's requests proceed in parallel.\n4. **Step-by-Step Request Flow**:\n• Client `user-42` calls `allowRequest(\"user-42\")` -> map retrieves or creates `user-42`'s `Bucket`.\n• `tryConsume()` locks only that bucket, tops up `tokens = min(capacity, tokens + elapsed * rate)` lazily, decrements `1.0` if `tokens >= 1.0` (returning `true`), or rejects with `false` (`HTTP 429`).",
      internalWorking:
        "1. **Avoiding Fixed-Window 2x Spikes**: A Fixed Window counter of `100 req/min` allows `100` requests at `00:59` and `100` more at `01:01`—letting `200` requests pass in 2 seconds. Sliding Window Log, Sliding Window Counter, and Token Bucket all eliminate this boundary burst.\n2. **Preventing Memory Leaks**: Storing millions of one-off client IPs in an unbounded `ConcurrentHashMap` leaks heap memory; production nodes back `clients` with a Caffeine cache (`expireAfterAccess`).",
      mentalModel:
        "Think of giving every user their own piggy bank inside a `ConcurrentHashMap`: when Alice makes a request, you only lock Alice's piggy bank to add coins earned since her last visit and take one out—Bob's piggy bank stays completely unlocked.",
      classDiagram: {
        title: "Rate Limiter LLD UML",
        subtitle: "Per-Client ConcurrentHashMap + Pluggable RateLimiter Algorithms",
        designPatterns: ["Strategy Pattern", "Factory Pattern", "Per-Key Lock Striping"],
        classes: [
          {
            name: "RateLimiter",
            stereotype: "interface",
            attributes: [],
            methods: [{ visibility: "+", name: "allowRequest", parameters: "clientId: String", returnType: "boolean" }]
          },
          {
            name: "TokenBucketRateLimiter",
            stereotype: "class",
            attributes: [
              { visibility: "-", name: "buckets", type: "ConcurrentHashMap<String, TokenBucket>" },
              { visibility: "-", name: "capacity", type: "long" },
              { visibility: "-", name: "refillPerSec", type: "double" }
            ],
            methods: [{ visibility: "+", name: "allowRequest", parameters: "clientId: String", returnType: "boolean" }]
          },
          {
            name: "SlidingWindowLogRateLimiter",
            stereotype: "class",
            attributes: [{ visibility: "-", name: "logs", type: "ConcurrentHashMap<String, Deque<Long>>" }],
            methods: [{ visibility: "+", name: "allowRequest", parameters: "clientId: String", returnType: "boolean" }]
          }
        ],
        relationships: [
          { from: "TokenBucketRateLimiter", to: "RateLimiter", type: "implements" },
          { from: "SlidingWindowLogRateLimiter", to: "RateLimiter", type: "implements" }
        ]
      },
      flowDiagram: {
        title: "Lazy Token Bucket Refill & Consume (Lock-Per-Key)",
        subtitle: "Zero background refill threads needed — computed lazily on request arrival!",
        steps: [
          { step: 1, title: "ConcurrentHashMap.computeIfAbsent(clientId)", desc: "Retrieves or creates isolated Bucket without locking other clients", icon: "" },
          { step: 2, title: "Synchronize ONLY on Client Bucket", desc: "Compute elapsed = nanoTime() - lastRefill; top up min(cap, tokens + elapsed * rate)", icon: "", highlight: true },
          { step: 3, title: "Consume 1 Token or Reject (HTTP 429)", desc: "If tokens >= 1 -> decrement & return true; else return false immediately", icon: "" }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import java.util.concurrent.*;

public class TokenBucketRateLimiter {
    private static final class Bucket {
        double tokens;
        long lastRefillNanos;
        Bucket(double cap) { this.tokens = cap; this.lastRefillNanos = System.nanoTime(); }

        synchronized boolean tryConsume(double capacity, double refillPerNano) {
            long now = System.nanoTime(); // Monotonic! Immune to NTP clock jumps!
            double added = (now - lastRefillNanos) * refillPerNano;
            if (added > 0) {
                tokens = Math.min(capacity, tokens + added);
                lastRefillNanos = now;
            }
            if (tokens >= 1.0) {
                tokens -= 1.0;
                return true;
            }
            return false;
        }
    }

    private final double capacity;
    private final double refillPerNano;
    private final ConcurrentHashMap<String, Bucket> clients = new ConcurrentHashMap<>();

    public TokenBucketRateLimiter(double capacity, double tokensPerSecond) {
        this.capacity = capacity;
        this.refillPerNano = tokensPerSecond / 1_000_000_000.0;
    }

    public boolean allowRequest(String clientId) {
        return clients.computeIfAbsent(clientId, k -> new Bucket(capacity))
                      .tryConsume(capacity, refillPerNano);
    }
}`,
        explanation:
          "Look at two subtle pro touches: (1) **`System.nanoTime()`** (monotonic clock!) instead of `currentTimeMillis()` (wall clock can jump backward on NTP!), and (2) **lazy refill math** needing ZERO background timer threads!"
      },
      tradeoffs:
        "• **Memory vs Accuracy**: Sliding Window Log gives exact enforcement but stores `O(limit)` timestamps per user, whereas Token Bucket and Sliding Window Counter run in `O(1)` memory per client.\n• **Single-JVM vs Cluster Scope**: An in-memory `ConcurrentHashMap` enforces per-pod limits (and needs TTL eviction via Caffeine to stop IP map leaks); cluster-wide limits require Redis atomic Lua scripts with a local fallback circuit breaker.",
      usedInProduction:
        "Bucket4j, Resilience4j RateLimiter, Guava `RateLimiter`, and Envoy local rate filters.",
      importantTakeaways: [
        "Use **lazy elapsed-time token refilling** with **`System.nanoTime()`**—zero background threads, monotonic precision.",
        "Evict stale inactive keys (e.g., Caffeine `expireAfterAccess`) in production to prevent unbounded memory growth."
      ],
      followUpQuestions: [
        {
          "question": "Why does Fixed Window Counter allow **2x burst spikes** at minute boundaries?",
          "answer": "Sending `100` requests at `00:59` plus `100` requests at `01:01` fits both windows separately while bursting **200 requests inside 2 seconds**—solved by **Sliding Window Counter** or **Token Bucket**!"
        },
        {
          "question": "How do you scale this Rate Limiter from 1 JVM `ConcurrentHashMap` to a 50-pod cluster?",
          "answer": "Implement the exact same `RateLimiter` interface backed by **Redis Atomic Lua Scripts** (using Redis `TIME` or server timestamp + `EX` TTL!) behind a Circuit Breaker fallback to local per-pod limits."
        }
      ],
      relatedTopics: [
        { title: "Design a Distributed Rate Limiter (HLD)", id: "sd-hld-case-2" },
        { title: "ConcurrentHashMap Internals", id: "jc-col-2" }
      ]
    }
  }
];
