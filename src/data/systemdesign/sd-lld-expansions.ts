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
        "The **Bridge Pattern** splits a monolithic class hierarchy with two orthogonal axes of variation (e.g., `NotificationType` × `ChannelProvider`, or `Shape` × `Renderer`) into **Abstraction** (`Notification`) holding a **composition bridge reference** (`HAS-A`) to **Implementor** (`MessageChannel`). Instead of `M × N` concrete subclasses (`UrgentEmail`, `UrgentSms`, `DigestEmail`, `DigestSms`...), you maintain `M + N` cleanly independent hierarchies connected via dependency injection.",
      whyItExists:
        "Interviewers ask how to eliminate Cartesian-product class explosions (`RemoteControl × Device` or `PaymentFlow × Gateway`) cleanly using UML Composition.",
      whatItIs:
        "Structural pattern decoupling abstraction hierarchy from implementation hierarchy via composition.",
      mentalModel:
        "Bridge is separating **what remote control** you hold (BasicRemote, VoiceRemote) from **which TV brand** sits on the wall (Sony, LG)—any remote pairs with any TV via one `Device` interface plug.",
      classDiagram: {
        title: "Bridge Pattern UML (Notification × Channel)",
        subtitle: "Decoupling two orthogonal dimensions with Composition",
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
            description: "Implementor axis (orthogonal variation)",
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
        "Adds an interface indirection layer; don't introduce Bridge upfront when only one implementation axis is ever expected.",
      usedInProduction:
        "**SLF4J** (`Logger` abstraction bridged to `Logback`/`Log4j2` bindings) and **JDBC** (`DriverManager` bridged to MySQL/Postgres vendor drivers) are textbook Bridges.",
      importantTakeaways: [
        "Bridge uses **upfront design** to separate two orthogonal dimensions (`M + N` classes instead of `M × N`); Adapter fixes incompatible legacy interfaces **after** the fact."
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
        "The **Iterator Pattern** decouples sequential traversal logic from a container's internal data layout (Array, Linked List, B-Tree, Cursor API pagination) behind a uniform cursor (`hasNext()`, `next()`). This allows multiple concurrent traversals at independent positions and enables lazy streaming over paginated DB/API cursors without exposing internal structures.",
      whyItExists:
        "Crucial for LLD problems with paginated feeds, playlist cursors (Shuffle vs Sequential Iterator), and tree/graph DFS/BFS iterators.",
      whatItIs:
        "Behavioral cursor abstraction isolating traversal state outside the aggregate collection.",
      mentalModel:
        "A bookmark inside a book: 3 readers can keep 3 independent bookmarks (`Iterator` instances) inside the exact same book without mutating the book pages.",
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
          { step: 1, title: "Caller Invokes `collection.iterator()`", desc: "Snapshot mode captures immutable copy; Fail-Fast saves current `expectedModCount`", icon: "🔖" },
          { step: 2, title: "`hasNext()` & `next()` Advance Independent Cursor", desc: "Multiple callers traverse simultaneously without colliding indices", icon: "🔁", highlight: true }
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
        "Snapshot iterators consume O(N) memory copy on write/construction; Fail-Fast (`modCount`) avoids copying cost while failing loudly on single-thread mutation bugs.",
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
        "Model clear separation between **`Book` (bibliographic metadata: ISBN, title, author)** and **`BookItem` (physical barcoded copy on a `Rack` with `BookStatus`: AVAILABLE, LOANED, RESERVED)** so multiple copies track independent loan lifecycles. Expose O(1) catalog search indexes (`Map<Title, List<BookItem>>`, `Author`, `Subject`), enforce member max-checkout limits (`MAX_BOOKS = 5`), schedule reservation holds, and plug in a Strategy-based **`FineCalculator`** on return.",
      whyItExists:
        "Tests Book-vs-BookItem domain separation (the #1 rookie LLD mistake!) plus multi-index search, reservation handoff, and concurrency on last available copy.",
      whatItIs:
        "Modular Object-Oriented Design combining Index Catalog Lookup, Reservation Queues, Loan Lifecycle, and Fine Strategy.",
      mentalModel:
        "`Book` = ISBN metadata card ('Clean Code'). `BookItem` = barcode `#BC-104` sitting on `Rack A-3` currently checked out by `Member #9`.",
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
          { step: 1, title: "Member Searches Catalog", desc: "Catalog queries inverted index map (`byTitle`/`byAuthor`) in O(1)", icon: "🔍" },
          { step: 2, title: "Synchronized Copy Claim", desc: "Verify member quota (< 5) & lock BookItem; transition AVAILABLE -> LOANED", icon: "🔒", highlight: true },
          { step: 3, title: "Return & Overdue Fine Calc", desc: "Compute overdue fine via FineCalculator; assign to first Reservation queue member if any", icon: "💰" }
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
        "Maintaining separate in-memory HashMaps per search dimension (`title`, `author`, `subject`) gives O(1) exact lookup cleanly; for substring/fuzzy searches, back `Catalog` with a Trie or inverted token index.",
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
        "Use **Template/Strategy Polymorphism** on an abstract `Piece` hierarchy (`King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`) where each subclass defines `canMove(Board, from, to)`. A **`Game` Orchestrator** enforces alternating `Color` turns, simulates candidate moves on a board snapshot to verify the player's **own King is NOT left in Check**, checks Checkmate/Stalemate (`0` legal moves left), and logs rich **`Move` Command objects** (storing captured piece + previous castling/en-passant flags) to support full **`undo()`**.",
      whyItExists:
        "Gold-standard OOD test evaluating polymorphism (`Piece.canMove`), Command undo history, and self-check simulation invariants without messy giant `switch(pieceType)` blocks.",
      whatItIs:
        "Extensible 2-player turn-based engine combining Polymorphic Piece rules, Command undo history, and Check-safety simulation.",
      mentalModel:
        "Each `Piece` knows its own geometry rules (`Knight` jumps L-shape; `Bishop` slides diagonally unobstructed). The `Game` arbiter verifies 'Does this move leave your King attacked?' before committing it onto the `Move` history stack.",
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
          { step: 1, title: "Turn & Ownership Check", desc: "Verify active player owns source piece and destination isn't same color", icon: "♟️" },
          { step: 2, title: "Piece.canMove(board, from, to)", desc: "Polymorphic move geometry + intermediate sliding obstacle check", icon: "📐" },
          { step: 3, title: "Simulate & Check King Safety", desc: "Temporarily apply move -> reject & rollback if own King is in check!", icon: "🛡️", highlight: true },
          { step: 4, title: "Push Move to Undo Stack & Detect Mate", desc: "Record captured piece/special move; test opponent legal moves -> CHECKMATE/STALEMATE", icon: "🏁" }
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
        "Handling edge rules cleanly (`Castling` passes through non-attacked squares, `En Passant` uses last `Move`, `Pawn Promotion` replaces Pawn with chosen Piece) cleanly sits inside `Game.makeMove` orchestrating specialized Move handlers.",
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
        "Model Vending Machine phases cleanly using the **State Design Pattern** (`IdleState -> HasMoneyState -> DispenseState`): every action (`insertCoin`, `selectProduct`, `dispense`, `cancelRefund`) delegates to the active `MachineState` object—completely eliminating fragile nested `if (state == ...)` flags! Back inventory with a map of `ItemShelf(code, item, qty)` and compute change safely using machine-held coin denominations (`TreeMap` descending greedy or DP fallback) **before** committing dispensation so you never trap user cash without change.",
      whyItExists:
        "Classic canonical showcase of the **State Pattern** paired with atomic inventory decrement + coin change rollback.",
      whatItIs:
        "Finite-state machine design encapsulating valid state transitions and change-inventory constraints.",
      mentalModel:
        "You cannot dispense soda in `IdleState` or insert extra coins while motors are actively spinning in `DispenseState`—the active State object naturally enforces legal operations.",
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
          { step: 1, title: "IdleState: insertCoin()", desc: "Accept coin, accumulate balance, switch -> HasMoneyState", icon: "🪙" },
          { step: 2, title: "HasMoneyState: selectItem(code)", desc: "Check stock > 0, funds >= price, AND exact change possible -> DispenseState", icon: "🧃", highlight: true },
          { step: 3, title: "DispenseState: dispense()", desc: "Decrement shelf qty, drop item, dispense change, reset -> IdleState", icon: "🎁" }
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
        "Single-machine physical panel is naturally sequential; if an IoT vending machine accepts both mobile UPI/App taps and physical buttons concurrently, synchronize transitions on `VendingMachine`.",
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
        "Model **`Vehicle` (Car/SUV/Bike) belonging to a `Store` branch**, **`Reservation` (`vehicleId`, `pickupTime`, `returnTime`, `status`)**, and a **`ReservationService`** guaranteeing **zero double-booking** via time-interval overlap checks (`existing.start < newEnd && existing.end > newStart`) guarded by vehicle-level synchronization or DB range exclusion locks. Decouple **Hourly/Daily/Weekend/Loyalty pricing** using a pluggable `PricingStrategy` and support optional add-ons (GPS, ChildSeat, Insurance) with the **Decorator Pattern**.",
      whyItExists:
        "Evaluates temporal interval overlap logic (`[start, end)`), multi-branch search filtering, and vehicle-level booking thread safety.",
      whatItIs:
        "Time-range scheduling + Strategy Pricing + Decorator Add-ons architecture for fleet rental.",
      mentalModel:
        "Every vehicle carries an appointment calendar. Reserving `(pickup, dropoff)` acquires a lock on that **individual vehicle**, scans for any active overlap, and inserts the reservation atomically.",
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
          { step: 1, title: "Filter Store Fleet", desc: "Locate vehicles in city/store matching VehicleType & non-overlapping active bookings", icon: "🚗" },
          { step: 2, title: "Lock Specific Vehicle & Re-Check Overlap", desc: "Per-vehicle ReentrantLock prevents two users booking overlapping dates", icon: "🔒", highlight: true },
          { step: 3, title: "Calculate Quote + Add-On Extras", desc: "Strategy computes daily/hourly base + Decorator adds GPS/Insurance", icon: "🧾" }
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
        "In-memory per-vehicle `ReentrantLock` works cleanly on 1 node; multi-instance systems shift the overlap lock to PostgreSQL `EXCLUDE USING GIST (vehicle_id WITH =, tsrange(start_at, end_at) WITH &&)` or Redis distributed lock per `vehicleId`.",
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
        "Split responsibilities across **Catalog/Restaurant**, **Cart**, **Order State Machine (`PLACED -> PREPARING -> PICKED_UP -> DELIVERED` / `CANCELLED`)**, **Pricing Chain** (`Tax + DeliveryFee + CouponStrategy`), and **DeliveryDispatchStrategy** (`NearestRider`, `LowestLoadRider`, `BatchRouteStrategy`). Use **Observer Pattern** (`OrderStatusListener`) so User SMS/Push, Restaurant KDS tablet, and Analytics react cleanly whenever order state transitions without tight coupling.",
      whyItExists:
        "Evaluates multi-actor separation (Customer, Restaurant, Rider) plus clean pricing extensibility and event notifications.",
      whatItIs:
        "Multi-actor domain architecture combining State Machine transitions, Pricing Strategies, and Observer alerts.",
      mentalModel:
        "`Order` is the central immutable-snapshot receipt created from `Cart` at checkout—so later Restaurant menu price edits NEVER retroactively alter an active order total!",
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
          { step: 1, title: "Cart Checkout Snapshots Prices", desc: "Locks item prices/taxes into immutable OrderLine items; triggers Payment", icon: "🛒" },
          { step: 2, title: "Order State Machine Validated", desc: "Validates legal transition (e.g. PLACED -> CONFIRMED; rejects cancel after PICKED_UP)", icon: "🔄", highlight: true },
          { step: 3, title: "DispatchStrategy & Observer Fan-Out", desc: "Matches optimal nearby rider & notifies Customer, Restaurant & Tracking UI", icon: "🛵" }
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
        "Restricting cross-restaurant items inside one Cart prevents awkward multi-pickup dispatch bugs in v1.",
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
        "Unlike specific car-VIN picking, hotel users pick **Room Types (`DELUXE`, `SUITE`)** first and concrete room numbers at check-in (though conflict-free allocation still requires per-night inventory or room-level overlap locking). Store **`Hotel -> RoomType -> PhysicalRoom[]`**, guard concurrent date reservations with **ordered per-room locking (preventing deadlocks when booking 2 rooms together!)**, apply dynamic **`PricingStrategy` (Weekday/Weekend/Surge)**, and support **`CancellationStrategy`** refunds based on check-in proximity.",
      whyItExists:
        "Tests multi-room deadlocks (booking Room A + Room B simultaneously in ascending room-ID lock order!) and inventory-type vs physical-room distinction.",
      whatItIs:
        "Temporal room-inventory reservation engine with deadlock-free multi-room locking and dynamic rate rules.",
      mentalModel:
        "Booking 3 adjacent Deluxe rooms for a family? Always sort `roomIds` ascending before locking `[Room101 -> Room102 -> Room105]` so concurrent family bookings NEVER deadlock!",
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
          { step: 1, title: "Sort Requested roomIds Ascending", desc: "Canonical lock ordering guarantees zero circular wait deadlocks", icon: "🔢" },
          { step: 2, title: "Validate Date Ranges Across Locked Rooms", desc: "Verify [checkIn, checkOut) clear for ALL requested rooms atomically", icon: "🔒", highlight: true },
          { step: 3, title: "Compute Seasonal Rate + Emit Confirmation", desc: "Apply weekend multipliers & persist Booking", icon: "🏨" }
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
        "In database-backed bookings, model `(hotel_id, room_type, calendar_date, available_count)` with optimistic version (`UPDATE ... SET available = available - 1 WHERE available >= :qty`) rather than locking individual physical rooms during search.",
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
        "Decouple **`NotificationDispatcher`** from specific senders via a **`ChannelFactory` + `NotificationChannel` Strategy** (`EmailChannel`, `SmsChannel`, `PushChannel`). Check **`UserPreferenceStore`** before dispatch (respecting channel opt-outs except mandatory `SECURITY_OTP` alerts!), render message templates safely, enqueue into a priority **`ExecutorService` / BlockingQueue** so slow SMTP calls never block callers, and plug in **Decorator/Retry** wrappers for exponential backoff & fallback (`Push fails -> fallback SMS`).",
      whyItExists:
        "Tests clean SOLID extensibility (adding WhatsApp channel changes zero dispatcher code), Decorator retries, and non-blocking producer-consumer decoupling.",
      whatItIs:
        "Modular extensible dispatch pipeline separating Preferences, Formatting, Async Queuing, and Pluggable Channel Senders.",
      mentalModel:
        "Postal dispatcher checks 'Does user allow Email?' (`Preferences`), prints template (`Formatter`), drops letter in Urgent vs Bulk chute (`PriorityBlockingQueue`), and hands it to the right carrier (`Email/SMS/Push` Strategy).",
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
          { step: 1, title: "Preference & Opt-Out Filter", desc: "Skip MARKETING channels if user opted out; bypass for TRANSACTIONAL/OTP", icon: "🎛️" },
          { step: 2, title: "Enqueue in Bounded Async Queue", desc: "Return immediately to API caller; worker threads drain by priority", icon: "⚡", highlight: true },
          { step: 3, title: "Execute RetryingChannelDecorator", desc: "Attempts Email/Push -> retries with backoff -> routes failed permanent errors to DLQ", icon: "📨" }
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
        "Use bounded queues (`ArrayBlockingQueue` / `LinkedBlockingQueue(cap)`) so downstream Twilio/SES outages don't trigger JVM Heap OOM.",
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
        "Design a pluggable **`RateLimiter` interface (`boolean allowRequest(String clientId)`)** backed by **`ConcurrentHashMap<String, BucketState>`** so per-client state initializes lazily and atomically via `computeIfAbsent`. Implement **Token Bucket** (refills continuously by `(nowNanos - lastRefillNanos) * refillRate`, permits controlled bursts up to `capacity`), **Sliding Window Log** (`Deque<Long>` timestamps—100% accurate, higher memory `O(limit)`), and **Sliding Window Counter** (weighted previous + current fixed bucket approximation—O(1) RAM!). Synchronize strictly on the **per-client bucket object** (`synchronized (bucket)`), NEVER on the whole `RateLimiter` map!",
      whyItExists:
        "Frequently asked live machine-coding problem testing concurrency granularity, nanosecond clock safety (`System.nanoTime()` vs wall clock!), and Strategy extensibility.",
      whatItIs:
        "Thread-safe O(1) Token Bucket & Sliding Window algorithms behind a clean Strategy contract.",
      mentalModel:
        "Give every user their own piggy bank (`Bucket`) in a `ConcurrentHashMap`: only lock **Alice's** piggy bank while refilling/taking 1 token so **Bob's** requests run completely lock-free in parallel!",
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
          { step: 1, title: "ConcurrentHashMap.computeIfAbsent(clientId)", desc: "Retrieves or creates isolated Bucket without locking other clients", icon: "🗺️" },
          { step: 2, title: "Synchronize ONLY on Client Bucket", desc: "Compute elapsed = nanoTime() - lastRefill; top up min(cap, tokens + elapsed * rate)", icon: "⏱️", highlight: true },
          { step: 3, title: "Consume 1 Token or Reject (HTTP 429)", desc: "If tokens >= 1 -> decrement & return true; else return false immediately", icon: "🚦" }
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
        "Long-running processes with millions of transient IPs will leak keys in `clients` unless backed by an LRU/Caffeine cache with `expireAfterAccess` (`TTL`).",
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
