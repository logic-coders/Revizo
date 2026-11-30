import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_TRANSACTIONS_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-transactions",
    title: "Transactions, Concurrency Control & Recovery",
    moduleId: "dbms-mod-tx",
    moduleTitle: "Module 4 · Transactions & Concurrency Control",
    summary:
      "Logical units of work, ACID guarantees, transaction state machines, serializability theory, recoverability, lock-based 2PL protocols, deadlock handling, timestamp ordering, MVCC, and WAL checkpoint recovery.",
    concepts: [
      {
        id: "dbms-tx-concept",
        title: "Transaction Fundamentals",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Transaction Model",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Database Transaction** is a single logical unit of work consisting of a sequence of read ($R(X)$) and write ($W(X)$) operations that must execute either completely (**Commit**) or not at all (**Abort/Rollback**).",
        whyItExists:
          "Business actions such as transferring funds between bank accounts require multiple physical updates; if the system crashes midway or another user reads half-updated balances, the database becomes permanently inconsistent.",
        howItWorks:
          "1. A transaction begins explicitly (`BEGIN`) or implicitly with the first DML statement.\n2. Operations run against buffered pages in RAM (`R(A)`, `W(A)`, `R(B)`, `W(B)`), logging before/after images to the Write-Ahead Log.\n3. Upon reaching `COMMIT`, the DBMS flushes commit records to stable storage; upon `ROLLBACK` or failure, it undoes every partial write.",
        keyDetails: [
          "Transactions abstract low-level disk reads/writes into an all-or-nothing **atomic logical boundary**.",
          "Inside a transaction, consistency invariants (e.g., $A + B = \\text{const}$) may be temporarily violated between intermediate writes, provided they hold at `COMMIT`.",
          "The **Transaction Manager** coordinates execution with the **Concurrency Control Manager** and **Recovery Manager**."
        ],
        workedExample: {
          title: "₹5,000 Fund Transfer Between Account A and Account B",
          scenario:
            "Account `A` holds ₹20,000 and `B` holds ₹10,000 (total ₹30,000). Transaction $T_1$ debits ₹5,000 from `A` and credits ₹5,000 to `B`.",
          expectedOutcome:
            "If $T_1$ commits, `A = 15,000` and `B = 15,000` (total ₹30,000). If a power crash strikes right after `W(A)`, recovery rolls back `A` to ₹20,000 so ₹5,000 never vanishes."
        },
        visual: {
          title: "Transaction Execution Pipeline: Fund Transfer T1",
          caption: "Reads and writes operate within a single atomic boundary guarded by COMMIT or ROLLBACK.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. BEGIN T1",
                statusNote: "Initial consistent state",
                cells: [
                  { label: "A = 20,000", highlight: "dim" },
                  { label: "B = 10,000", highlight: "dim" },
                  { label: "Sum = 30,000", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. R(A), A = A - 5000, W(A)",
                statusNote: "Temporary invariant break",
                cells: [
                  { label: "A = 15,000", highlight: "warn" },
                  { label: "B = 10,000", highlight: "dim" },
                  { label: "Sum = 25,000 (!)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. R(B), B = B + 5000, W(B)",
                statusNote: "Invariant restored in memory",
                cells: [
                  { label: "A = 15,000", highlight: "accent" },
                  { label: "B = 15,000", highlight: "accent" },
                  { label: "Sum = 30,000", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. COMMIT (or ROLLBACK on Crash)",
                statusNote: "Durable commit / full undo",
                cells: [
                  { label: "Commit: A=15k, B=15k", highlight: "success" },
                  { label: "Rollback: A=20k, B=10k", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Read/Write Set", desc: "Logical operations `R(X)` and `W(X)` tracked for locking and logging." },
            { label: "Commit Point", desc: "Instant at which all effects become permanent and visible to subsequent transactions." }
          ],
          walkthroughSteps: [
            "**Step 1**: $T_1$ starts with `A + B = 30,000`.",
            "**Step 2**: After `W(A)`, the sum is temporarily `25,000` — hidden from other transactions until commit.",
            "**Step 3–4**: `W(B)` restores `30,000`; `COMMIT` makes the pair durable, whereas an abort restores `A = 20,000`."
          ]
        },
        examples: [
          {
            title: "Explicit Atomic Transfer in SQL",
            description: "Grouping debit and credit updates inside one `BEGIN ... COMMIT` block.",
            language: "sql",
            code: `BEGIN;
UPDATE accounts SET balance = balance - 5000 WHERE acc_id = 'A';
UPDATE accounts SET balance = balance + 5000 WHERE acc_id = 'B';
COMMIT;`,
            output: `COMMIT (Both rows updated atomically; total balance preserved at 30000)`
          }
        ],
        complexity: {
          notes: "Per-transaction overhead includes log buffer appends ($O(k)$ for $k$ modified pages) plus lock/version tracking."
        },
        prosCons: {
          advantages: [
            "Eliminates partial-update corruption across multi-statement business workflows",
            "Simplifies application error handling via single `ROLLBACK`"
          ],
          disadvantages: [
            "Long-running transactions hold locks or old MVCC snapshots, hurting throughput"
          ],
          useCases: [
            "Banking transfers, e-commerce checkout + inventory deduction, flight seat booking"
          ]
        },
        examPoints: [
          "Every transaction must end in exactly one terminal state: **Committed** or **Aborted**.",
          "Read-only queries also form transactions (typically auto-committed) to guarantee snapshot consistency."
        ],
        relatedConceptIds: ["dbms-tx-acid", "dbms-tx-states", "dbms-sql-tcl"],
        quickRevision: [
          {
            id: "qr-tx-concept-1",
            type: "Conceptual",
            question: "Why is a temporary violation of $A + B = 30{,}000$ acceptable right after `W(A)` inside $T_1$?",
            answer: "Because consistency only needs to hold at **transaction boundaries** (`BEGIN` and `COMMIT`), provided isolation hides the intermediate state from other transactions.",
            explanation: "If $T_1$ aborts before `W(B)`, Atomicity undoes `W(A)` so the external database never observes `25,000`."
          },
          {
            id: "qr-tx-concept-2",
            type: "Technical",
            question: "What are the two fundamental abstract operations used to model transactions in concurrency theory?",
            answer: "`Read(X)` (denoted $R_i(X)$) and `Write(X)` (denoted $W_i(X)$).",
            explanation: "Local CPU arithmetic is abstracted away; concurrency conflicts depend solely on the sequence of shared-item reads and writes."
          }
        ]
      },
      {
        id: "dbms-tx-acid",
        title: "ACID Properties",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Core Transaction Model",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**ACID** stands for **Atomicity**, **Consistency**, **Isolation**, and **Durability** — the four foundational guarantees that ensure reliable transaction execution despite concurrency and system crashes.",
        whyItExists:
          "Without formal guarantees, concurrent clients overwrite each other's updates, hardware crashes lose committed records, and integrity constraints silently break.",
        howItWorks:
          "- **Atomicity** (Recovery Manager): All operations succeed or all are undone via undo logs.\n- **Consistency** (App + Constraints): Transforms a valid database state into another valid state satisfying PK/FK/`CHECK` rules.\n- **Isolation** (Concurrency Control): Concurrent transactions execute as if serialized (via 2PL, MVCC, or Timestamping).\n- **Durability** (Recovery Manager + WAL): Once `COMMIT` succeeds, changes survive power loss via disk-flushed Write-Ahead Logs.",
        keyDetails: [
          "**Atomicity & Durability** are enforced by the **Recovery Manager** (Write-Ahead Logging + Checkpoints).",
          "**Isolation** is enforced by the **Concurrency Control Manager** (Locks / MVCC / Timestamps).",
          "**Consistency** is a shared responsibility between DBMS constraints (`NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`) and correct application logic."
        ],
        workedExample: {
          title: "Mapping ACID Failures in an Order Checkout",
          scenario:
            "Two customers buy the last unit of SKU-42 simultaneously while the DB server loses power right after Customer 1 commits.",
          expectedOutcome:
            "Isolation prevents both from decrementing stock from `1` to `-1`; Consistency enforces `stock >= 0`; Atomicity rolls back an interrupted order; Durability preserves Customer 1's committed order across reboot."
        },
        visual: {
          title: "ACID Responsibility Architecture in a DBMS",
          caption: "Each ACID pillar maps to a concrete DBMS subsystem.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "atom",
                title: "A · Atomicity",
                subtitle: "All or Nothing",
                items: ["Undo Log", "Recovery Mgr"],
                tone: "accent"
              },
              {
                id: "cons",
                title: "C · Consistency",
                subtitle: "Valid -> Valid State",
                items: ["CHECK / FK Rules", "App Invariants"],
                tone: "success"
              },
              {
                id: "iso",
                title: "I · Isolation",
                subtitle: "Serial Equivalence",
                items: ["2PL Locks / MVCC", "Concurrency Mgr"],
                tone: "warn"
              },
              {
                id: "dur",
                title: "D · Durability",
                subtitle: "Survives Crashes",
                items: ["WAL Redo Flush", "fsync on Commit"],
                tone: "accent"
              }
            ],
            links: [
              { from: "atom", to: "cons", label: "Rollback preserves" },
              { from: "iso", to: "dur", label: "Commit flushes" }
            ]
          },
          components: [
            { label: "Recovery Manager", desc: "Owns both **Atomicity** (UNDO) and **Durability** (REDO via WAL)." },
            { label: "Concurrency Control", desc: "Owns **Isolation**, preventing dirty reads, lost updates, and phantoms." }
          ],
          walkthroughSteps: [
            "**Step 1 (A)**: If a crash hits pre-commit, UNDO records restore prior values.",
            "**Step 2 (C)**: Constraints reject any commit violating `stock >= 0` or FK rules.",
            "**Step 3 (I & D)**: Isolation orders concurrent access; `fsync` of WAL guarantees Durability after commit."
          ]
        },
        examples: [
          {
            title: "Constraint + Transaction Guarding Stock",
            description: "Schema constraint enforces Consistency while transaction enforces Atomicity and Isolation.",
            language: "sql",
            code: `ALTER TABLE inventory ADD CONSTRAINT chk_nonneg CHECK (qty >= 0);

BEGIN;
UPDATE inventory SET qty = qty - 1 WHERE sku = 'SKU-42';
INSERT INTO orders (sku, buyer) VALUES ('SKU-42', 'u101');
COMMIT;`,
            output: `If qty becomes -1, CHECK fails -> transaction aborts -> order insert is rolled back.`
          }
        ],
        complexity: {
          notes: "Full Serializable Isolation + synchronous `fsync` Durability trade higher latency for zero anomaly risk."
        },
        prosCons: {
          advantages: [
            "Strong correctness guarantees for financial, inventory, and identity workloads"
          ],
          disadvantages: [
            "Strict Isolation (`SERIALIZABLE`) and `fsync` on every commit limit horizontal write throughput compared to eventual-consistency BASE stores"
          ],
          useCases: [
            "OLTP systems: banking, ticketing, order fulfillment, healthcare records"
          ]
        },
        comparisonTable: {
          title: "ACID Property vs Enforcing DBMS Subsystem",
          headers: ["Property", "Guarantee", "Enforced By"],
          rows: [
            ["Atomicity", "All ops commit or all undo", "Recovery Manager (UNDO log)"],
            ["Consistency", "Constraints & invariants hold", "Schema Constraints + App Logic"],
            ["Isolation", "No interference across concurrent tx", "Concurrency Manager (2PL/MVCC)"],
            ["Durability", "Committed data survives crash", "Recovery Manager (WAL fsync)"]
          ]
        },
        examPoints: [
          "Classic GATE trap: **Atomicity** and **Durability** are handled by the **Recovery Manager**; **Isolation** is handled by the **Concurrency Control Manager**.",
          "SQL defines relaxed isolation levels (`READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`) trading strictness for concurrency."
        ],
        relatedConceptIds: ["dbms-tx-concept", "dbms-tx-recovery", "dbms-tx-2pl"],
        quickRevision: [
          {
            id: "qr-tx-acid-1",
            type: "Conceptual",
            question: "Which two ACID properties are primarily maintained by the DBMS **Recovery Manager**?",
            answer: "**Atomicity** and **Durability**.",
            explanation: "The Recovery Manager uses UNDO records for Atomicity (abort/crash rollback) and REDO/WAL flush for Durability (preserving committed writes)."
          },
          {
            id: "qr-tx-acid-2",
            type: "Scenario",
            question: "A committed payment disappears after an unexpected server reboot 20 ms later. Which ACID property failed?",
            answer: "**Durability**.",
            explanation: "Once `COMMIT` returns success to the client, changes must persist across power or OS crashes."
          }
        ]
      },
      {
        id: "dbms-tx-states",
        title: "Transaction States",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Transaction Model",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A transaction moves through a well-defined finite state machine: **Active**, **Partially Committed**, **Committed**, **Failed**, and **Aborted** (plus **Terminated** upon cleanup).",
        whyItExists:
          "Separating execution completion (**Partially Committed**) from durable disk flushing (**Committed**) allows the DBMS to cleanly handle a crash right before log records hit stable storage.",
        howItWorks:
          "1. **Active**: Initial state while `R`/`W` statements execute.\n2. **Partially Committed**: Final statement finishes, but dirty pages or commit log may still reside only in RAM.\n3. **Committed**: Commit log record is flushed to stable disk; cannot be rolled back.\n4. **Failed**: Error, constraint violation, deadlock abort, or crash blocks normal completion.\n5. **Aborted**: All modifications are rolled back; DBMS either **restarts** (transient failure) or **kills** the transaction.",
        keyDetails: [
          "A transaction in **Partially Committed** can still transition to **Failed** if writing the WAL commit record fails or a deferred constraint triggers.",
          "Once **Committed**, undo is impossible — reversing its effect requires a brand-new **compensating transaction**.",
          "From **Aborted**, the DBMS releases all locks and cleans up workspace before reaching **Terminated**."
        ],
        workedExample: {
          title: "Tracing State Transitions During Deferred Constraint Violation",
          scenario:
            "Transaction $T_1$ updates an employee's `dept_id` to `999` with a `DEFERRABLE` foreign key constraint.",
          expectedOutcome:
            "$T_1$ runs in **Active**, reaches **Partially Committed** after the last statement, fails the deferred FK check at commit, enters **Failed**, rolls back to **Aborted**, and finishes in **Terminated**."
        },
        visual: {
          title: "DBMS Transaction State Transition Diagram",
          caption: "Every path terminates cleanly at either Committed or Aborted.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 220,
            nodes: [
              { id: "act", x: 90, y: 110, label: "Active", sub: "R/W executing", highlight: "accent" },
              { id: "part", x: 260, y: 55, label: "Partially Committed", sub: "Last stmt done", highlight: "warn" },
              { id: "com", x: 445, y: 55, label: "Committed", sub: "WAL flushed", highlight: "success" },
              { id: "fail", x: 260, y: 170, label: "Failed", sub: "Error / crash", highlight: "warn" },
              { id: "abrt", x: 445, y: 170, label: "Aborted", sub: "Rolled back", highlight: "accent" }
            ],
            edges: [
              { from: "act", to: "part", weight: "last stmt", highlight: true },
              { from: "part", to: "com", weight: "WAL flush OK", highlight: true },
              { from: "act", to: "fail", weight: "error/abort", dashed: true },
              { from: "part", to: "fail", weight: "flush fail", dashed: true },
              { from: "fail", to: "abrt", weight: "undo writes", highlight: true }
            ]
          },
          components: [
            { label: "Partially Committed", desc: "Final SQL ran, but durable `COMMIT` record is not yet safely on disk." },
            { label: "Failed -> Aborted", desc: "Recovery manager executes UNDO entries before releasing locks." }
          ],
          walkthroughSteps: [
            "**Step 1**: Transaction starts in **Active** while issuing reads and writes.",
            "**Step 2**: After the final statement, it enters **Partially Committed**; successful WAL flush moves it to **Committed**.",
            "**Step 3**: Any runtime fault from **Active** or **Partially Committed** routes to **Failed**, then **Aborted** after rollback."
          ]
        },
        examples: [
          {
            title: "Explicit SAVEPOINT vs Full Abort Transition",
            description: "Partial rollback stays in `Active`, whereas `ROLLBACK` transitions to `Failed -> Aborted`.",
            language: "sql",
            code: `BEGIN;                         -- Active
INSERT INTO log VALUES (1);    -- Active
SAVEPOINT sp1;
INSERT INTO log VALUES (bad);  -- Fails -> ROLLBACK TO sp1 keeps Active
ROLLBACK TO sp1;
COMMIT;                        -- Partially Committed -> Committed`,
            output: `Row (1) committed; invalid statement rolled back to savepoint without aborting T1.`
          }
        ],
        complexity: {
          notes: "State transitions are $O(1)$, except `Failed -> Aborted` which takes $O(u)$ time to undo $u$ logged write operations."
        },
        prosCons: {
          advantages: [
            "Cleanly separates memory execution from durable disk commit"
          ],
          disadvantages: [
            "Rollbacks from `Failed` to `Aborted` can still incur significant I/O for large write sets"
          ],
          useCases: [
            "Transaction manager state tracking, recovery log analysis (identifying uncommitted `Active`/`Failed` transactions)"
          ]
        },
        examPoints: [
          "Can a **Partially Committed** transaction abort? **Yes** — if hardware/disk fails before commit log flush or deferred constraints fail.",
          "Can a **Committed** transaction be rolled back? **No** — only a new compensating transaction can reverse it."
        ],
        relatedConceptIds: ["dbms-tx-concept", "dbms-tx-acid", "dbms-tx-recovery"],
        quickRevision: [
          {
            id: "qr-tx-states-1",
            type: "Conceptual",
            question: "What is the key difference between **Partially Committed** and **Committed** states?",
            answer: "In **Partially Committed**, the last statement has executed in memory, whereas in **Committed**, the commit record is durably flushed to stable storage.",
            explanation: "A power failure in Partially Committed forces rollback on restart; in Committed, durability guarantees redo."
          },
          {
            id: "qr-tx-states-2",
            type: "Technical",
            question: "What two actions can the DBMS take after a transaction reaches the **Aborted** state?",
            answer: "**Restart** the transaction (if caused by hardware/deadlock/transient conflict) or **Kill** it (if caused by bad input or logic error).",
            explanation: "Deadlock victims are commonly auto-restarted or retried by clients; constraint violations are killed."
          }
        ]
      },
      {
        id: "dbms-tx-serial-concurrent",
        title: "Serial vs Concurrent Schedules",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Schedules & Serializability",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Schedule** is a chronological ordering of operations from one or more transactions. A **Serial Schedule** executes transactions strictly one after another with zero interleaving, whereas a **Concurrent Schedule** interleaves operations across transactions to maximize CPU and I/O utilization.",
        whyItExists:
          "Disk/network I/O stalls would leave CPU cores idle in a purely serial system; interleaving lets $T_2$ use CPU cycles while $T_1$ waits on storage, while requiring correctness equivalence to a serial execution.",
        howItWorks:
          "1. For $n$ transactions, there exist $n!$ valid **serial schedules**, every one of which is guaranteed consistent.\n2. **Concurrent schedules** interleave `R`/`W` steps while preserving intra-transaction program order.\n3. Uncontrolled interleaving causes anomalies: **Lost Update** ($W-W$), **Dirty Read** ($W-R$ uncommitted), **Unrepeatable Read** ($R-W-R$), and **Incorrect Summary**.",
        keyDetails: [
          "With $n$ transactions having $k_1, k_2, \\dots, k_n$ operations, total schedules = $\\frac{(k_1+k_2+\\dots+k_n)!}{k_1!k_2!\\dots k_n!}$, of which only $n!$ are serial.",
          "A **Serializable Schedule** is a concurrent schedule whose effect is equivalent to at least one serial schedule.",
          "**Lost Update** occurs when $T_1$ and $T_2$ both read the same initial value `X` and overwrite each other without seeing the other's write."
        ],
        workedExample: {
          title: "Lost Update in an Uncontrolled Concurrent Schedule",
          scenario:
            "Initially `X = 100`. $T_1$ adds 50 (`R(X), X=X+50, W(X)`) and $T_2$ subtracts 20 (`R(X), X=X-20, W(X)`). Schedule: $R_1(X), R_2(X), W_1(X), W_2(X)$.",
          expectedOutcome:
            "Serial execution ($T_1 \\to T_2$ or $T_2 \\to T_1$) gives `X = 130`. The interleaved schedule reads `100` in both, writes `150` then overwrites with `80` — $T_1$'s `+50` update is **lost**!"
        },
        visual: {
          title: "Serial Schedule vs Interleaved Schedule (Lost Update)",
          caption: "Serial execution produces 130; uncontrolled interleaving drops T1's update and leaves 80.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time Steps (t1 -> t6)",
            rows: [
              {
                lane: "Serial (T1 -> T2)",
                segments: [
                  { label: "T1: R(100)->W(150)", startPct: 0, widthPct: 50, tone: "success" },
                  { label: "T2: R(150)->W(130)", startPct: 50, widthPct: 50, tone: "accent" }
                ]
              },
              {
                lane: "Concurrent T1",
                segments: [
                  { label: "R1(X)=100", startPct: 0, widthPct: 22, tone: "accent" },
                  { label: "W1(X)=150", startPct: 45, widthPct: 22, tone: "warn" }
                ]
              },
              {
                lane: "Concurrent T2",
                segments: [
                  { label: "R2(X)=100", startPct: 22, widthPct: 23, tone: "accent" },
                  { label: "W2(X)=80 (Lost +50!)", startPct: 68, widthPct: 32, tone: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "Serial T1 -> T2", desc: "$T_2$ reads the updated `150` from $T_1$ and produces `130`." },
            { label: "Interleaved Anomaly", desc: "Both read stale `100`; $W_2(80)$ blindly clobbers $W_1(150)$." }
          ],
          walkthroughSteps: [
            "**Step 1**: In the serial lane, $T_1$ finishes `W(150)` before $T_2$ starts, yielding `130`.",
            "**Step 2**: In the concurrent lanes, $R_2(X)$ reads `100` before $W_1(X)$ executes.",
            "**Step 3**: $W_2(80)$ overwrites `150` — proving concurrent schedules need serializability control."
          ]
        },
        examples: [
          {
            title: "Schedule Notation Comparison",
            description: "Comparing a serial schedule against an unserializable interleaved schedule.",
            language: "text",
            code: `Serial Schedule S1:     R1(X) W1(X) C1 | R2(X) W2(X) C2   -> X = 130 (Valid)
Non-Serial Schedule S2: R1(X) R2(X) W1(X) W2(X) C1 C2      -> X = 80  (Lost Update!)`,
            output: `S2 is NOT equivalent to T1->T2 or T2->T1 (both yield 130).`
          }
        ],
        complexity: {
          notes: "Serial schedule throughput is bounded by single-transaction latency; concurrent schedules improve throughput up to lock/CPU contention limits."
        },
        prosCons: {
          advantages: [
            "Serial: Zero anomalies, trivial correctness",
            "Concurrent: High throughput, masked I/O wait, low response latency"
          ],
          disadvantages: [
            "Serial: Terrible CPU/disk utilization",
            "Concurrent: Requires concurrency control to prevent anomalies"
          ],
          useCases: [
            "Serial: Embedded single-writer SQLite mode or offline batch dumps",
            "Concurrent: All multi-user OLTP databases"
          ]
        },
        comparisonTable: {
          title: "Concurrency Anomalies in Non-Serializable Schedules",
          headers: ["Anomaly", "Conflict Pattern", "Effect"],
          rows: [
            ["Dirty Read (WR)", "W1(X) ... R2(X) ... Abort1", "T2 uses uncommitted data that vanishes"],
            ["Unrepeatable Read (RW)", "R1(X) ... W2(X) ... R1(X)", "T1 reads two different values for same X"],
            ["Lost Update (WW)", "R1(X), R2(X), W1(X), W2(X)", "Later write silently overwrites earlier write"]
          ]
        },
        examPoints: [
          "With 3 transactions, there are $3! = 6$ possible serial schedules.",
          "Concurrent schedules are **valid** if and only if they are **serializable** (conflict or view equivalent to a serial schedule)."
        ],
        relatedConceptIds: ["dbms-tx-conflict-serial", "dbms-tx-view-serial", "dbms-tx-cascading-rollback"],
        quickRevision: [
          {
            id: "qr-tx-ser-1",
            type: "Technical",
            question: "How many serial schedules exist for 4 concurrent transactions $T_1, T_2, T_3, T_4$?",
            answer: "$4! = 24$ serial schedules.",
            explanation: "Any permutation of the 4 complete transactions forms a valid serial schedule."
          },
          {
            id: "qr-tx-ser-2",
            type: "Comparison",
            question: "Why don't real DBMSs execute transactions purely serially despite guaranteed correctness?",
            answer: "Because serial execution leaves CPU/memory idle during slow disk or network round-trips, destroying multi-user throughput.",
            explanation: "Concurrency control lets I/O-bound and CPU-bound transactions overlap safely."
          }
        ]
      },
      {
        id: "dbms-tx-conflict-serial",
        title: "Conflict Serializability",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Schedules & Serializability",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A schedule $S$ is **Conflict Serializable** if it can be transformed into a serial schedule by swapping adjacent **non-conflicting** operations of different transactions. Equivalently, its **Precedence (Serialization) Graph** has **no cycles (is a DAG)**.",
        whyItExists:
          "Testing general equivalence is NP-hard, whereas checking conflict serializability via a Precedence Graph takes polynomial $O(V + E)$ time, making it practical for DBMS theory and verification.",
        howItWorks:
          "1. Two operations from *different* transactions **conflict** if they access the **same data item** and at least one is a **Write** (`R-W`, `W-R`, or `W-W`; `R-R` never conflicts).\n2. Build a **Precedence Graph**: nodes = transactions $T_1, \\dots, T_n$; add directed edge $T_i \\to T_j$ whenever $T_i$ performs a conflicting operation before $T_j$.\n3. Run cycle detection: **Acyclic $\\implies$ Conflict Serializable** (topological sort yields an equivalent serial order); **Cycle $\\implies$ Not Conflict Serializable**.",
        keyDetails: [
          "Conflicting pairs on same item $X$ ($i \\neq j$): $(R_i(X), W_j(X))$, $(W_i(X), R_j(X))$, $(W_i(X), W_j(X))$.",
          "Operations on **different items** ($X \\neq Y$) or **two Reads** ($R_i(X), R_j(X)$) never conflict and can always be swapped.",
          "Conflict Serializability is a **sufficient** condition for View Serializability ($\\text{CS} \\subsetneq \\text{VS}$)."
        ],
        workedExample: {
          title: "Precedence Graph Cycle Check on Schedule S",
          scenario:
            "Check conflict serializability of $S: R_1(A), R_2(A), W_1(A), W_2(A)$.",
          expectedOutcome:
            "Edges: $R_2(A) \\to W_1(A)$ adds $T_2 \\to T_1$, while $R_1(A) \\to W_2(A)$ and $W_1(A) \\to W_2(A)$ add $T_1 \\to T_2$. Cycle $T_1 \\leftrightarrow T_2$ exists $\\implies$ **Not Conflict Serializable**."
        },
        visual: {
          title: "Precedence Graph: Acyclic (Serializable) vs Cycle (Non-Serializable)",
          caption: "An edge Ti -> Tj locks Ti before Tj in any equivalent serial schedule.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 520,
            viewBoxHeight: 205,
            nodes: [
              { id: "t1", x: 110, y: 65, label: "T1", sub: "R1(A), W1(A)", highlight: "accent" },
              { id: "t2", x: 260, y: 65, label: "T2", sub: "R2(A), W2(A)", highlight: "warn" },
              { id: "t3", x: 185, y: 165, label: "T3", sub: "R3(B) only", highlight: "success" },
              { id: "ok1", x: 380, y: 65, label: "S_ok: T1", sub: "DAG -> T1->T2", highlight: "success" },
              { id: "ok2", x: 470, y: 155, label: "S_ok: T2", sub: "Topological", highlight: "success" }
            ],
            edges: [
              { from: "t1", to: "t2", weight: "R1(A)->W2(A)", highlight: true },
              { from: "t2", to: "t1", weight: "R2(A)->W1(A)", highlight: true },
              { from: "ok1", to: "ok2", weight: "W1(A)->R2(A)", highlight: true }
            ]
          },
          components: [
            { label: "Cycle T1 <-> T2", desc: "Contradictory ordering constraints make swapping into a serial order impossible." },
            { label: "Acyclic DAG (Right)", desc: "Only $T_1 \\to T_2$ exists, so $S_{\\text{ok}}$ is conflict-equivalent to $T_1 \\to T_2$." }
          ],
          walkthroughSteps: [
            "**Step 1**: Scan all pairs $(op_i, op_j)$ on the same data item where at least one is `Write`.",
            "**Step 2**: Left graph: $R_1(A)$ before $W_2(A)$ gives $T_1 \\to T_2$, and $R_2(A)$ before $W_1(A)$ gives $T_2 \\to T_1$ — **Cycle!**",
            "**Step 3**: Right graph has no cycle; topological sort directly outputs valid serial order $T_1, T_2$."
          ]
        },
        examples: [
          {
            title: "Swapping Non-Conflicting Operations to Serialize",
            description: "Transforming $S_{\\text{good}}$ into serial $T_1 \\to T_2$ step by step.",
            language: "text",
            code: `S_good: R1(A) W1(A) R2(A) R1(B) W1(B) W2(B)
Swap R2(A) past R1(B) and W1(B) (different items A vs B!):
->      R1(A) W1(A) R1(B) W1(B) R2(A) W2(B)   == Serial (T1 -> T2)`,
            output: `Precedence graph edges: T1 -> T2 (on A) and T1 -> T2 (on B). No cycle -> Conflict Serializable!`
          }
        ],
        complexity: {
          timeAverage: "$O(n^2)$ or $O(m)$ using last-writer/reader map on $m$ operations",
          space: "$O(V + E)$ for $V$ transactions",
          notes: "Cycle detection via DFS/Kahn's algorithm runs in $O(V + E)$."
        },
        prosCons: {
          advantages: [
            "Fast polynomial-time verification via Precedence Graph",
            "Topological order directly yields a valid equivalent serial schedule"
          ],
          disadvantages: [
            "Slightly conservative — rejects blind-write schedules that are View Serializable"
          ],
          useCases: [
            "Proving correctness of Strict 2PL, GATE schedule serialization questions"
          ]
        },
        examPoints: [
          "Two `Read` operations ($R_1(X), R_2(X)$) **NEVER** conflict!",
          "If a Precedence Graph is acyclic with multiple topological sorts, **every** topological sort is an equivalent serial order."
        ],
        relatedConceptIds: ["dbms-tx-view-serial", "dbms-tx-2pl", "dbms-tx-serial-concurrent"],
        quickRevision: [
          {
            id: "qr-tx-cs-1",
            type: "Output-Based",
            question: "Is $S: R_1(X), R_2(X), W_1(X), W_2(X)$ conflict serializable?",
            answer: "**No**.",
            explanation: "$R_1(X) \\to W_2(X)$ gives $T_1 \\to T_2$ and $R_2(X) \\to W_1(X)$ gives $T_2 \\to T_1$, forming a cycle."
          },
          {
            id: "qr-tx-cs-2",
            type: "Conceptual",
            question: "What are the three rules for two operations in a schedule to conflict?",
            answer: "(1) Different transactions, (2) Same data item, (3) At least one operation is a **Write**.",
            explanation: "Same-transaction operations cannot be reordered anyway; different items or two reads commute freely."
          }
        ]
      },
      {
        id: "dbms-tx-view-serial",
        title: "View Serializability",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Schedules & Serializability",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A schedule $S$ is **View Serializable** if it is **View Equivalent** to some serial schedule $S'$ — meaning both preserve identical **Initial Reads**, **Updated Reads (Reads-From)**, and **Final Writes** for every data item.",
        whyItExists:
          "Some valid concurrent schedules containing **blind writes** (writing without reading first) contain cycles in their precedence graph yet produce the exact same final database state and read values as a serial schedule.",
        howItWorks:
          "Two schedules $S$ and $S'$ over the same transactions are **View Equivalent** if for every item $X$:\n1. **Initial Read**: If $T_i$ reads the initial value of $X$ in $S$, it must also read the initial value of $X$ in $S'$.\n2. **Reads-From**: If $T_i$ reads $X$ written by $T_j$ in $S$, it must read $X$ written by $T_j$ in $S'$.\n3. **Final Write**: The transaction performing the last write on $X$ in $S$ must perform the last write on $X$ in $S'$.",
        keyDetails: [
          "Every **Conflict Serializable** schedule is **View Serializable**, but the converse is false.",
          "If a schedule is **NOT Conflict Serializable** and contains **no blind writes**, it is **guaranteed NOT View Serializable**.",
          "Testing View Serializability in general is **NP-complete** (because polygraph ordering choices grow exponentially)."
        ],
        workedExample: {
          title: "Blind Write Schedule That Is View Serializable but Not Conflict Serializable",
          scenario:
            "Analyze $S: R_1(X), W_2(X), W_1(X), W_3(X)$ (where $W_2(X), W_3(X)$ are blind writes).",
          expectedOutcome:
            "Precedence graph has cycle $T_1 \\leftrightarrow T_2$ ($R_1 \\to W_2$ and $W_2 \\to W_1$), so **not Conflict Serializable**. Yet $T_1$ reads initial $X$, nobody reads $W_2$ or $W_1$, and $T_3$ does the final write — view-equivalent to serial **$T_1 \\to T_2 \\to T_3$**!"
        },
        visual: {
          title: "Set Hierarchy & View Equivalence Rules (T1 -> T2 -> T3)",
          caption: "View Serializability strictly contains Conflict Serializability via blind-write schedules.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "ir",
                title: "1. Initial Read",
                subtitle: "T1 reads initial X",
                items: ["S: R1(X) before writes", "Serial T1->T2->T3: match"],
                tone: "accent"
              },
              {
                id: "rf",
                title: "2. Reads-From",
                subtitle: "Who produced read value",
                items: ["No R after W2/W1", "Vacuously satisfied"],
                tone: "success"
              },
              {
                id: "fw",
                title: "3. Final Write",
                subtitle: "Last W(X) wins",
                items: ["S: W3(X) is last", "Serial T1->T2->T3: W3(X) last"],
                tone: "warn"
              }
            ],
            links: [
              { from: "ir", to: "rf", label: "Check all reads" },
              { from: "rf", to: "fw", label: "Check final state" }
            ]
          },
          components: [
            { label: "Blind Write", desc: "A write $W_i(X)$ executed without a prior $R_i(X)$ — the sole reason View $\\supsetneq$ Conflict." },
            { label: "Thomas Write Rule", desc: "Allows skipping obsolete blind writes to achieve view-serializable schedules." }
          ],
          walkthroughSteps: [
            "**Step 1**: $T_1$ reads initial `X` in $S$, forcing $T_1$ before $T_2$ and $T_3$ (before their writes).",
            "**Step 2**: Check Reads-From — no read follows $W_2(X)$ or $W_1(X)$.",
            "**Step 3**: $W_3(X)$ is the final write, placing $T_3$ last. Serial order $T_1 \\to T_2 \\to T_3$ satisfies all 3 rules!"
          ]
        },
        examples: [
          {
            title: "Quick Shortcut Test for GATE/Exam Schedules",
            description: "Checking blind writes before brute-forcing serial permutations.",
            language: "text",
            code: `Schedule S: R1(X) W2(X) W1(X) W3(X)
1. Conflict Graph: T1 -> T2 (R1->W2), T2 -> T1 (W2->W1) => CYCLE (Not CS)
2. Blind writes present? YES (T2 and T3 never read X)
3. Check serial T1 -> T2 -> T3:
   - Initial read of X: T1 (matches S)
   - Final write of X: T3 (matches S)
   => View Serializable!`,
            output: `Not Conflict Serializable, but View Serializable (equivalent to T1 -> T2 -> T3).`
          }
        ],
        complexity: {
          timeWorst: "NP-complete for arbitrary schedules",
          notes: "Because of NP-completeness, commercial DBMS engines enforce Conflict Serializability (2PL/SSI) rather than general View Serializability."
        },
        prosCons: {
          advantages: [
            "Accepts strictly more safe concurrent schedules than Conflict Serializability"
          ],
          disadvantages: [
            "NP-complete to verify in general; impractical as a runtime scheduler"
          ],
          useCases: [
            "Theoretical serializability bounds, Thomas Write Rule timestamp protocols"
          ]
        },
        comparisonTable: {
          title: "Conflict Serializability vs View Serializability",
          headers: ["Dimension", "Conflict Serializability", "View Serializability"],
          rows: [
            ["Decision Complexity", "Polynomial $O(V + E)$ (DAG check)", "NP-Complete"],
            ["Blind Writes Needed?", "No (handles all ops uniformly)", "Only diverges when blind writes exist"],
            ["Inclusion", "Subset ($\\text{CS} \\subsetneq \\text{VS}$)", "Superset of CS"]
          ]
        },
        examPoints: [
          "**Golden Rule**: If a schedule is NOT Conflict Serializable and has **NO blind writes**, it is immediately **NOT View Serializable**.",
          "If a schedule IS Conflict Serializable, it is automatically View Serializable (skip the 3 checks!)."
        ],
        relatedConceptIds: ["dbms-tx-conflict-serial", "dbms-tx-timestamp-ordering"],
        quickRevision: [
          {
            id: "qr-tx-vs-1",
            type: "Conceptual",
            question: "What are the 3 conditions required for two schedules to be **View Equivalent**?",
            answer: "Identical **Initial Reads**, identical **Reads-From** dependencies, and identical **Final Writes** for every data item.",
            explanation: "These 3 conditions guarantee every transaction sees identical inputs and leaves identical final database values."
          },
          {
            id: "qr-tx-vs-2",
            type: "Technical",
            question: "Suppose schedule $S$ has a cycle in its Precedence Graph and every transaction reads an item before writing it. Can $S$ be View Serializable?",
            answer: "**No**.",
            explanation: "Without blind writes, View Serializability collapses to Conflict Serializability."
          }
        ]
      },
      {
        id: "dbms-tx-recoverability",
        title: "Recoverable & Cascadeless Schedules",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Recoverability & Anomalies",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A schedule is **Recoverable** if whenever transaction $T_j$ reads a value written by $T_i$, $T_i$ commits **before** $T_j$ commits. A schedule is **Cascadeless (ACA)** if $T_j$ can read a value written by $T_i$ only **after** $T_i$ has already committed.",
        whyItExists:
          "Even a conflict-serializable schedule can violate Durability or Atomicity if a transaction commits after reading uncommitted data from another transaction that later aborts!",
        howItWorks:
          "- **Non-Recoverable**: $W_1(X) \\dots R_2(X) \\dots C_2 \\dots \\text{Abort}_1$ ($T_2$ already committed using bogus data from $T_1$, and committed work cannot be rolled back!).\n- **Recoverable**: $T_2$ delays `C_2` until `C_1` completes ($C_1 < C_2$).\n- **Cascadeless (Avoids Cascading Aborts - ACA)**: $T_2$ cannot even execute $R_2(X)$ until $C_1$ completes ($C_1 < R_2(X)$).\n- **Strict Schedule**: $T_2$ can neither **Read** nor **Write** $X$ until $T_1$ commits or aborts ($C_1/A_1 < R_2(X), W_2(X)$).",
        keyDetails: [
          "Strict hierarchy of schedule classes: **Strict $\\subset$ Cascadeless (ACA) $\\subset$ Recoverable $\\subset$ All Schedules**.",
          "Recoverability is **orthogonal** to Serializability — a schedule can be conflict-serializable yet non-recoverable, or recoverable yet non-serializable.",
          "Strict schedules allow trivial recovery by simply restoring before-images of uncommitted writes."
        ],
        workedExample: {
          title: "Comparing Recoverable vs Non-Recoverable Commit Order",
          scenario:
            "Given $W_1(X), R_2(X), W_2(X)$: compare ending with `(a) C2, Abort1` vs `(b) C1, C2` vs `(c) W1(X), C1, R2(X), C2`.",
          expectedOutcome:
            "`(a)` is **Non-Recoverable** (fatal!). `(b)` is **Recoverable** (but risks cascading rollback if $T_1$ aborts). `(c)` is **Cascadeless & Strict** (zero dirty reads)."
        },
        visual: {
          title: "Schedule Safety Hierarchy: Strict ⊂ Cascadeless ⊂ Recoverable",
          caption: "Every Strict schedule is automatically Cascadeless and Recoverable.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "rec",
                title: "Recoverable",
                subtitle: "Commit order: C_writer < C_reader",
                items: ["Allows dirty read", "Delays reader commit"],
                tone: "warn"
              },
              {
                id: "aca",
                title: "Cascadeless (ACA)",
                subtitle: "Read after commit: C_writer < R_reader",
                items: ["Zero dirty reads", "Zero cascading rollbacks"],
                tone: "accent"
              },
              {
                id: "str",
                title: "Strict",
                subtitle: "R/W after end: (C|A)_writer < R/W_reader",
                items: ["Zero dirty reads & writes", "Used by Strict 2PL"],
                tone: "success"
              }
            ],
            links: [
              { from: "str", to: "aca", label: "Implies" },
              { from: "aca", to: "rec", label: "Implies" }
            ]
          },
          components: [
            { label: "Recoverable Rule", desc: "Writer must commit before any dependent reader commits." },
            { label: "Strict Rule", desc: "Locks on written items stay held until commit/abort, guaranteeing trivial undo." }
          ],
          walkthroughSteps: [
            "**Step 1**: Verify every `W_i(X) ... R_j(X)` edge; if $C_j$ precedes $C_i$, immediately reject as **Non-Recoverable**.",
            "**Step 2**: If $C_i$ precedes $R_j(X)$ for all writes-before-reads, the schedule is **Cascadeless**.",
            "**Step 3**: If $C_i$ (or $A_i$) also precedes any $W_j(X)$ after $W_i(X)$, it is **Strict**."
          ]
        },
        examples: [
          {
            title: "Testing 3 Schedules Side-by-Side",
            description: "Classifying schedules by commit placement.",
            language: "text",
            code: `S1: W1(X) R2(X) C2 A1       -> Non-Recoverable (C2 before T1 ends!)
S2: W1(X) R2(X) C1 C2       -> Recoverable, NOT Cascadeless (dirty read!)
S3: W1(X) C1 R2(X) W2(X) C2 -> Strict & Cascadeless & Recoverable`,
            output: `Production DBMSs enforce Strict (via Strict 2PL) or MVCC snapshot reads.`
          }
        ],
        complexity: {
          notes: "Enforcing Strictness costs zero extra graph traversals when implemented via holding X-locks until commit (Strict 2PL)."
        },
        prosCons: {
          advantages: [
            "Cascadeless eliminates expensive chains of aborted transactions",
            "Strict makes crash recovery as simple as overwriting with before-images"
          ],
          disadvantages: [
            "Delaying reads/writes until writer commits reduces concurrency on hot rows"
          ],
          useCases: [
            "Strict 2PL in PostgreSQL/MySQL InnoDB locking; crash-safe WAL recovery"
          ]
        },
        examPoints: [
          "**Non-Recoverable** schedules are NEVER allowed in any sane DBMS.",
          "A schedule with **no reads of another transaction's writes** (e.g., blind overwrites `W1(X) W2(X) C2 C1`) is **Cascadeless**, yet **NOT Strict**!"
        ],
        relatedConceptIds: ["dbms-tx-cascading-rollback", "dbms-tx-2pl", "dbms-tx-conflict-serial"],
        quickRevision: [
          {
            id: "qr-tx-rec-1",
            type: "Comparison",
            question: "What differentiates a **Cascadeless** schedule from a **Strict** schedule?",
            answer: "Cascadeless forbids **reading** uncommitted writes ($W_1(X) \\dots R_2(X)$), whereas Strict forbids both **reading and writing** an item modified by an uncommitted transaction ($W_1(X) \\dots W_2(X)$).",
            explanation: "In `W1(X) W2(X) C2 A1`, no dirty read occurred (Cascadeless!), but aborting $T_1$ overwrites $T_2$'s committed value with $T_1$'s before-image (not Strict!)."
          },
          {
            id: "qr-tx-rec-2",
            type: "Output-Based",
            question: "Is `W1(X) R2(X) C1 C2` recoverable? Is it cascadeless?",
            answer: "**Recoverable: Yes** ($C_1 < C_2$). **Cascadeless: No** ($R_2(X)$ happened before $C_1$).",
            explanation: "If $T_1$ had aborted instead of committing, $T_2$ would suffer a cascading rollback."
          }
        ]
      },
      {
        id: "dbms-tx-cascading-rollback",
        title: "Cascading Rollback & Dirty Read",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Recoverability & Anomalies",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Dirty Read** occurs when transaction $T_2$ reads a data item written by an uncommitted transaction $T_1$. A **Cascading Rollback** occurs when the abort of $T_1$ forces a chain of dependent uncommitted transactions ($T_2, T_3, \\dots$) that read $T_1$'s uncommitted output to also roll back.",
        whyItExists:
          "Understanding dirty reads and cascading rollbacks explains why DBMSs default to `READ COMMITTED` or higher and why **Cascadeless** schedules (or MVCC snapshots) are mandatory in production.",
        howItWorks:
          "1. $T_1$ executes $W_1(X)$, changing `X` from `100` to `200`, without committing.\n2. $T_2$ reads `X = 200` (**Dirty Read**) and computes `Y = X + 50 = 250` ($W_2(Y)$).\n3. $T_3$ reads `Y = 250`.\n4. $T_1$ fails and rolls back `X` to `100` -> $T_2$'s input `200` never existed -> $T_2$ must abort -> $T_3$ must abort (**Domino Effect**).",
        keyDetails: [
          "Every **Cascading Rollback** is triggered by an initial **Dirty Read** (`W1(X) -> R2(X)` before $C_1$).",
          "**Avoids Cascading Aborts (ACA)** completely eliminates both dirty reads and domino rollbacks.",
          "Under SQL `READ UNCOMMITTED`, dirty reads are explicitly permitted for fast approximate reads, sacrificing correctness."
        ],
        workedExample: {
          title: "3-Transaction Domino Rollback Chain",
          scenario:
            "`A = 500`. $T_1$ sets `A = 900` (uncommitted); $T_2$ reads `A = 900` and writes `B = 900`; $T_3$ reads `B = 900`. Then $T_1$ hits a division-by-zero error and aborts.",
          expectedOutcome:
            "Because `A = 900` was rolled back to `500`, both $T_2$ and $T_3$ acted on phantom data and must cascade-abort."
        },
        visual: {
          title: "Dirty Read Triggering a 3-Transaction Cascading Rollback",
          caption: "One uncommitted write read by T2 propagates an abort across T2 and T3.",
          spec: {
            kind: "sequence",
            actors: ["T1 (Writer)", "DB Item A/B", "T2 (Reader 1)", "T3 (Reader 2)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "W1(A = 900) [uncommitted]", tone: "warn" },
              { step: 2, from: 2, to: 1, label: "R2(A) -> 900 (Dirty Read!)", tone: "error" },
              { step: 3, from: 2, to: 1, label: "W2(B = 900)", tone: "warn" },
              { step: 4, from: 3, to: 1, label: "R3(B) -> 900 (Dirty Read!)", tone: "error" },
              { step: 5, from: 0, to: 1, label: "ABORT T1 -> A=500", tone: "error" },
              { step: 6, from: 1, to: 2, label: "Cascade Abort T2 & T3!", note: "Domino undo", tone: "error" }
            ]
          },
          components: [
            { label: "Dirty Read Edge", desc: "Reading `A = 900` before $T_1$ commits links $T_2$'s fate to $T_1$." },
            { label: "Domino Undo", desc: "Rollback work grows linearly with the chain of dependent readers." }
          ],
          walkthroughSteps: [
            "**Step 1–2**: $T_1$ modifies `A` without committing; $T_2$ performs a **Dirty Read** of `900`.",
            "**Step 3–4**: $T_2$ writes `B = 900`, which $T_3$ dirty-reads.",
            "**Step 5–6**: $T_1$ aborts; `A` reverts to `500`, forcing cascading rollbacks of both $T_2$ and $T_3$."
          ]
        },
        examples: [
          {
            title: "Preventing Dirty Reads with SQL Isolation",
            description: "Default `READ COMMITTED` blocks dirty reads.",
            language: "sql",
            code: `-- Session 1
BEGIN; UPDATE accounts SET bal = 900 WHERE id = 1; -- Not committed!

-- Session 2 (READ COMMITTED)
SELECT bal FROM accounts WHERE id = 1; -- Returns old committed 500, NEVER 900!`,
            output: `Session 2 sees 500 (via lock wait in 2PL or old snapshot in MVCC); zero cascading rollback.`
          }
        ],
        complexity: {
          timeWorst: "$O(N \\cdot k)$ cascading undo work if $N$ transactions form a dependency chain",
          notes: "Using Cascadeless schedules reduces rollback blast radius strictly to $O(1)$ transactions (only the failing one)."
        },
        prosCons: {
          advantages: [
            "Disallowing dirty reads (ACA / Strict 2PL) completely prevents cascading aborts"
          ],
          disadvantages: [
            "Readers must wait for uncommitted writers (in locking) or read older snapshots (in MVCC)"
          ],
          useCases: [
            "Explaining SQL isolation levels (`READ UNCOMMITTED` vs `READ COMMITTED`)"
          ]
        },
        examPoints: [
          "A **Dirty Read** is an uncommitted `W -> R` dependency; a **Cascading Rollback** is its consequence when the writer aborts.",
          "**Strict 2PL** prevents both dirty reads and cascading rollbacks because `X`-locks are held until commit/abort."
        ],
        relatedConceptIds: ["dbms-tx-recoverability", "dbms-tx-2pl", "dbms-tx-mvcc"],
        quickRevision: [
          {
            id: "qr-tx-cr-1",
            type: "Conceptual",
            question: "Which SQL isolation level allows **Dirty Reads**, and which level is the weakest one that forbids them?",
            answer: "`READ UNCOMMITTED` allows dirty reads; **`READ COMMITTED`** is the weakest level that forbids them.",
            explanation: "From `READ COMMITTED` upward, transactions only ever observe committed values."
          },
          {
            id: "qr-tx-cr-2",
            type: "Scenario",
            question: "If $T_1$ writes `X`, $T_2$ reads `X`, and then $T_2$ commits BEFORE $T_1$ aborts, is this a cascading rollback?",
            answer: "No — it is **worse**: a **Non-Recoverable** schedule! Committed $T_2$ cannot be rolled back.",
            explanation: "Cascading rollbacks can only salvage **uncommitted** dependent transactions."
          }
        ]
      },
      {
        id: "dbms-tx-locks",
        title: "Lock-Based Protocols Overview",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Lock-Based Concurrency Control",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Lock-Based Protocol** synchronizes concurrent access by requiring transactions to acquire a **lock** on a data item before reading or modifying it, governed by a **Lock Compatibility Matrix** managed by the **Lock Manager**.",
        whyItExists:
          "Without explicit coordination rules, concurrent transactions freely interleave conflicting reads and writes, causing lost updates and unserializable results.",
        howItWorks:
          "1. Before executing `R(X)` or `W(X)`, a transaction requests a **Shared (`S`)** or **Exclusive (`X`)** lock from the Lock Manager.\n2. If the requested lock is **compatible** with all currently held locks on `X`, the Lock Manager grants it and updates the **Lock Table** (hash table keyed by resource ID).\n3. If **incompatible**, the requesting transaction enters a wait queue until conflicting holders execute `UNLOCK(X)`.\n4. **Lock Granularity** spans database $\\to$ table $\\to$ page $\\to$ row (using **Intention Locks `IS`, `IX`, `SIX`** at coarse levels to keep table/row locking fast).",
        keyDetails: [
          "Standard Lock Compatibility: `S + S = Compatible`, while `X` conflicts with both `S` and `X`.",
          "**Lock Table** maintains linked lists of granted holders and waiting requests per locked item.",
          "**Lock Escalation / Granularity**: Row locks give high concurrency but higher memory overhead; table locks have low overhead but block concurrent writers."
        ],
        workedExample: {
          title: "Lock Manager Grant & Wait Queue on Row #42",
          scenario:
            "$T_1$ requests `S(Row42)`, then $T_2$ requests `S(Row42)`, then $T_3$ requests `X(Row42)`.",
          expectedOutcome:
            "$T_1$ and $T_2$ are both granted `S(Row42)` concurrently. $T_3$'s `X` request blocks in the wait queue until *both* $T_1$ and $T_2$ unlock `Row42`."
        },
        visual: {
          title: "Lock Compatibility Matrix & Lock Manager Queue",
          caption: "Multiple readers share S-locks freely, while any X-lock demands sole ownership.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Held: None", "Held: S (Shared)", "Held: X (Exclusive)"],
            colHeaders: ["Req: S", "Req: X"],
            cells: [
              [
                { value: "GRANT (S)", highlight: "success" },
                { value: "GRANT (X)", highlight: "success" }
              ],
              [
                { value: "GRANT (S+S)", highlight: "success" },
                { value: "WAIT (Conflict)", highlight: "warn" }
              ],
              [
                { value: "WAIT (Conflict)", highlight: "warn" },
                { value: "WAIT (Conflict)", highlight: "warn" }
              ]
            ],
            footnote: "Starvation prevention: new S-requests queue behind waiting X-requests."
          },
          components: [
            { label: "Compatible (`S + S`)", desc: "Concurrent reads do not conflict, so sharing boosts read throughput." },
            { label: "Conflict (`S/X + X`)", desc: "Prevents dirty reads and lost updates by serializing writers." }
          ],
          walkthroughSteps: [
            "**Step 1**: `S` + `S` resolves to `GRANT`, letting $T_1$ and $T_2$ read `Row42` simultaneously.",
            "**Step 2**: `X` against existing `S` or `X` resolves to `WAIT`, queuing $T_3$.",
            "**Step 3**: Once $T_1$ and $T_2$ release `S`, Lock Manager wakes $T_3$ and grants `X`."
          ]
        },
        examples: [
          {
            title: "Avoiding Starvation in Lock Grant Order",
            description: "Queuing subsequent `S` requests behind a waiting `X` writer.",
            language: "text",
            code: `Queue on Row42: [Granted: T1(S), T2(S)] -> [Waiting: T3(X)] -> T4 asks S
If T4 jumps ahead of T3 continuously, T3 starves!
Rule: T4 waits behind T3 in FIFO queue until T3(X) finishes.`,
            output: `T3 acquires X after T1 & T2 unlock; T4 proceeds immediately after T3.`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ hash lookup in Lock Table per lock/unlock",
          space: "$O(L)$ memory for $L$ active row/page locks",
          notes: "Excessive row locks trigger **Lock Escalation** to table locks to cap RAM usage."
        },
        prosCons: {
          advantages: [
            "Direct, pessimistic enforcement of mutual exclusion on modified records"
          ],
          disadvantages: [
            "Locking alone does not guarantee serializability (must add 2PL) and introduces deadlocks/blocking"
          ],
          useCases: [
            "Row-level updates (`SELECT ... FOR UPDATE`), DDL metadata locks"
          ]
        },
        examPoints: [
          "Simple locking (unlocking immediately after a single operation) does **NOT** guarantee serializability — **Two-Phase Locking (2PL)** is required!",
          "**Intention Locks (`IS`, `IX`)** are placed on parent tables before acquiring row-level `S` or `X` locks."
        ],
        relatedConceptIds: ["dbms-tx-shared-lock", "dbms-tx-exclusive-lock", "dbms-tx-2pl"],
        quickRevision: [
          {
            id: "qr-tx-locks-1",
            type: "Technical",
            question: "Why isn't acquiring a lock just before each read/write and releasing it immediately after sufficient for serializability?",
            answer: "Because releasing a lock early allows another transaction to modify the item before the first transaction completes, causing **non-serializable** schedules (e.g., lost invariants).",
            explanation: "For example, $T_1$ reads `A`, unlocks `A`, $T_2$ updates `A` and `B`, then $T_1$ reads the *new* `B` — mixing before/after states."
          },
          {
            id: "qr-tx-locks-2",
            type: "Conceptual",
            question: "What causes **writer starvation** in a naive Lock Manager?",
            answer: "Granting incoming `S`-lock requests immediately while an `X`-lock writer is waiting whenever at least one reader still holds `S`.",
            explanation: "A continuous stream of overlapping readers could delay the writer indefinitely unless queued FIFO behind it."
          }
        ]
      },
      {
        id: "dbms-tx-shared-lock",
        title: "Shared Lock (S)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Lock-Based Concurrency Control",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Shared Lock (`lock-S(X)`)** is a read-only lock mode that permits multiple concurrent transactions to **read** data item `X` simultaneously while blocking any transaction from acquiring an Exclusive (`X`) lock to modify `X`.",
        whyItExists:
          "Blocking two harmless readers from viewing the same product catalog row or account balance would cripple read-heavy workloads unnecessarily.",
        howItWorks:
          "1. Before reading `X`, $T_i$ calls `lock-S(X)`.\n2. If no `X`-lock is held (and no writer is waiting ahead), `lock-S(X)` is granted alongside any existing `S`-lock holders.\n3. $T_i$ may execute `R(X)` **only** — attempting `W(X)` under `S` fails unless $T_i$ performs a **Lock Upgrade** (`S -> X`).\n4. While any `S`-lock remains held, incoming `lock-X(X)` requests wait.",
        keyDetails: [
          "Multiple transactions can hold `S(X)` concurrently (`S` is compatible with `S`).",
          "A transaction holding only `S(X)` **cannot write** to `X`.",
          "In SQL, `SELECT ... LOCK IN SHARE MODE` / `SELECT ... FOR SHARE` explicitly requests row-level `S`-locks."
        ],
        workedExample: {
          title: "Three Concurrent Readers Sharing Lock on `product_10`",
          scenario:
            "$T_1$, $T_2$, and $T_3$ run `SELECT price FROM products WHERE id = 10 FOR SHARE` while $T_4$ attempts `UPDATE products SET price = 499 WHERE id = 10`.",
          expectedOutcome:
            "$T_1, T_2, T_3$ all obtain `S(product_10)` immediately and read in parallel; $T_4$ waits until all three release their `S`-locks."
        },
        visual: {
          title: "Shared Lock (S) Fan-Out vs Writer Blocking",
          caption: "Readers coexist under S-locks while any X-lock request blocks cleanly.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "r1", title: "T1: S(Row10)", subtitle: "Reads price", tone: "success" },
              { id: "r2", title: "T2: S(Row10)", subtitle: "Reads price", tone: "success" },
              { id: "row", title: "Row #10", subtitle: "S-Holder Count = 2", items: ["Mode: SHARED"], tone: "accent" },
              { id: "w4", title: "T4: X(Row10)", subtitle: "Blocked in Wait Queue", tone: "warn" }
            ],
            links: [
              { from: "r1", to: "row", label: "Granted" },
              { from: "r2", to: "row", label: "Granted" },
              { from: "w4", to: "row", label: "Waits (X vs S)" }
            ]
          },
          components: [
            { label: "Reference Counter", desc: "Lock manager increments `S`-holder count on grant and decrements on unlock." },
            { label: "Writer Barrier", desc: "$T_4$ wakes only when `S`-holder count drops to `0`." }
          ],
          walkthroughSteps: [
            "**Step 1**: $T_1$ acquires `S(Row10)` (`count = 1`).",
            "**Step 2**: $T_2$ also acquires `S(Row10)` concurrently (`count = 2`).",
            "**Step 3**: $T_4$ requests `X(Row10)` and waits until `count` returns to `0`."
          ]
        },
        examples: [
          {
            title: "Explicit Shared Row Lock in PostgreSQL / MySQL 8+",
            description: "Preventing parent row deletion while inserting a child reference.",
            language: "sql",
            code: `BEGIN;
SELECT id FROM departments WHERE id = 101 FOR SHARE;
-- Guarantees dept 101 isn't deleted before child insert commits
INSERT INTO employees (emp_id, name, dept_id) VALUES (4, 'Neha', 101);
COMMIT;`,
            output: `Other readers can still read dept 101, while DELETE/UPDATE on dept 101 waits.`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ reference counter increment/decrement",
          notes: "Deadlock risk emerges if two transactions holding `S(X)` both attempt to **upgrade** `S(X) -> X(X)` simultaneously."
        },
        prosCons: {
          advantages: [
            "Maximizes read concurrency across shared records",
            "Guarantees repeatable reads while held until commit"
          ],
          disadvantages: [
            "Two `S`-holders upgrading to `X` on the same item immediately deadlock!"
          ],
          useCases: [
            "Foreign key existence checks, read-consistent reporting under locking"
          ]
        },
        examPoints: [
          "**Classic Deadlock Trap**: $T_1$ acquires `S(X)`, $T_2$ acquires `S(X)`, then both try to upgrade `S(X) -> X(X)` $\\implies$ instant deadlock!",
          "`S`-lock allows **read only**; writing requires `X`-lock."
        ],
        relatedConceptIds: ["dbms-tx-exclusive-lock", "dbms-tx-locks", "dbms-tx-deadlock"],
        quickRevision: [
          {
            id: "qr-tx-slock-1",
            type: "Scenario",
            question: "Both $T_1$ and $T_2$ hold `S(A)` and then both request a lock upgrade to `X(A)`. What happens?",
            answer: "**Deadlock**.",
            explanation: "$T_1$ waits for $T_2$ to release `S(A)`, while $T_2$ waits for $T_1$ to release `S(A)`."
          },
          {
            id: "qr-tx-slock-2",
            type: "Conceptual",
            question: "Which operations can a transaction execute on item `X` while holding only `lock-S(X)`?",
            answer: "Only **`Read(X)`**.",
            explanation: "Writing under an `S`-lock would violate isolation because other concurrent `S`-holders could observe half-written changes."
          }
        ]
      },
      {
        id: "dbms-tx-exclusive-lock",
        title: "Exclusive Lock (X)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Lock-Based Concurrency Control",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "An **Exclusive Lock (`lock-X(X)`)** grants a single transaction sole permission to both **read and write** data item `X`, blocking all other `S` and `X` lock requests on `X` until it is released.",
        whyItExists:
          "Any transaction modifying `X` must prevent other transactions from reading uncommitted writes or overwriting the same row concurrently.",
        howItWorks:
          "1. Before writing `X` (or reading with intent to update), $T_i$ calls `lock-X(X)`.\n2. The Lock Manager grants `X` **only when zero other transactions hold `S` or `X` on `X`**.\n3. Under `lock-X(X)`, $T_i$ can perform both `R(X)` and `W(X)`.\n4. All other transactions requesting `S(X)` or `X(X)` block until `unlock(X)` (typically at `COMMIT`/`ABORT` under Strict 2PL).",
        keyDetails: [
          "`X` is **incompatible with both `S` and `X`** — at most **1 transaction** can hold `X(X)` at any instant.",
          "Holding `X(X)` permits **both** reading and writing `X` (an `X`-lock subsumes an `S`-lock).",
          "SQL `UPDATE`, `DELETE`, and `SELECT ... FOR UPDATE` automatically acquire row-level `X`-locks."
        ],
        workedExample: {
          title: "Serializing Concurrent Seat Booking with `FOR UPDATE`",
          scenario:
            "Two users run `SELECT seats FROM flights WHERE id = 7 FOR UPDATE` and decrement `seats` by 1.",
          expectedOutcome:
            "$T_1$ acquires `X(flight_7)`, reads `seats = 1`, updates to `0`, and commits. Only then does $T_2$ acquire `X(flight_7)`, read `seats = 0`, and cleanly reject booking!"
        },
        visual: {
          title: "Exclusive Lock (X) Mutual Exclusion Serialization",
          caption: "T2 cannot read or write flight_7 while T1 holds lock-X.",
          spec: {
            kind: "sequence",
            actors: ["T1 (Updater)", "Lock Mgr", "T2 (Updater)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "lock-X(flight_7)", tone: "accent" },
              { step: 2, from: 1, to: 0, label: "GRANT X (seats=1)", tone: "success" },
              { step: 3, from: 2, to: 1, label: "lock-X(flight_7)", tone: "warn" },
              { step: 4, from: 1, to: 2, label: "BLOCKED (T1 holds X)", tone: "error" },
              { step: 5, from: 0, to: 1, label: "W(seats=0), COMMIT, unlock", tone: "success" },
              { step: 6, from: 1, to: 2, label: "GRANT X (sees seats=0)", tone: "accent" }
            ]
          },
          components: [
            { label: "Sole Ownership", desc: "Guarantees no Lost Update and no Dirty Read while $T_1$ modifies `flight_7`." },
            { label: "Strict Hold", desc: "Releasing `X` only at `COMMIT` ensures $T_2$ never sees uncommitted `seats = 0`." }
          ],
          walkthroughSteps: [
            "**Step 1–2**: $T_1$ requests and receives `X(flight_7)` since no locks exist.",
            "**Step 3–4**: $T_2$ requests `X(flight_7)` and blocks because `X` conflicts with `X`.",
            "**Step 5–6**: $T_1$ writes `0` and commits; $T_2$ wakes up, reads `0`, and avoids overselling."
          ]
        },
        examples: [
          {
            title: "Pessimistic Write Lock via `SELECT ... FOR UPDATE`",
            description: "Acquiring an exclusive row lock before performing conditional stock deduction.",
            language: "sql",
            code: `BEGIN;
SELECT stock FROM products WHERE sku = 'LAP-9' FOR UPDATE; -- Acquires X-lock
UPDATE products SET stock = stock - 1 WHERE sku = 'LAP-9' AND stock > 0;
COMMIT;`,
            output: `Concurrent transactions wait at SELECT ... FOR UPDATE until COMMIT releases X-lock.`
          }
        ],
        complexity: {
          notes: "Lock acquisition is $O(1)$ uncontended; under contention, throughput scales inversely with lock hold duration."
        },
        prosCons: {
          advantages: [
            "Prevents Lost Updates and Write-Write races completely"
          ],
          disadvantages: [
            "Blocks concurrent readers (under pure locking) and increases deadlock probability across multi-row updates"
          ],
          useCases: [
            "Inventory decrement, wallet balance updates, unique sequence allocation"
          ]
        },
        examPoints: [
          "Holding `lock-X(A)` allows a transaction to perform **both** `R(A)` and `W(A)` without additionally requesting `lock-S(A)`.",
          "To prevent **Lost Update** in read-modify-write patterns, request `X`-lock (or `FOR UPDATE`) up front instead of `S`-lock followed by upgrade."
        ],
        relatedConceptIds: ["dbms-tx-shared-lock", "dbms-tx-locks", "dbms-tx-2pl"],
        quickRevision: [
          {
            id: "qr-tx-xlock-1",
            type: "Conceptual",
            question: "How many transactions can simultaneously hold `lock-X` on the same row, and can any `lock-S` holder coexist with it?",
            answer: "At most **one** transaction can hold `lock-X`, and **zero** `lock-S` holders can coexist.",
            explanation: "Exclusive means sole access: `X` conflicts with both `S` and `X`."
          },
          {
            id: "qr-tx-xlock-2",
            type: "Scenario",
            question: "Why is `SELECT ... FOR UPDATE` preferred over plain `SELECT` followed by `UPDATE` in balance transfers?",
            answer: "Plain `SELECT` (or `S`-lock) allows two sessions to read the same balance and collide on upgrade/update; `FOR UPDATE` acquires `X`-lock immediately.",
            explanation: "Acquiring `X` up front avoids both lost updates and `S -> X` upgrade deadlocks."
          }
        ]
      },
      {
        id: "dbms-tx-2pl",
        title: "Two-Phase Locking (2PL)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Lock-Based Concurrency Control",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Two-Phase Locking (2PL)** enforces that every transaction acquires locks only in a **Growing Phase** and releases locks only in a **Shrinking Phase** — once a transaction releases its very first lock, it can **never acquire any new lock**.",
        whyItExists:
          "Ad-hoc locking fails to guarantee serializability. 2PL provides a simple local rule per transaction that **mathematically guarantees Conflict Serializability** globally.",
        howItWorks:
          "- **Growing Phase**: Transaction may acquire new `S`/`X` locks (and upgrade `S -> X`), **cannot release** any lock.\n- **Lock Point**: Exact moment when the transaction holds its maximum lock set (just before first unlock); lock points define an equivalent serial order!\n- **Shrinking Phase**: Transaction may release locks (and downgrade `X -> S`), **cannot acquire** any new lock.\n- **Variants**:\n  - **Basic 2PL**: Guarantees Conflict Serializability, but allows dirty reads / cascading rollbacks.\n  - **Strict 2PL**: Holds all **`X`-locks until Commit/Abort** (Strict + ACA + CS).\n  - **Rigorous 2PL**: Holds **ALL `S` and `X` locks until Commit/Abort** (no shrinking phase before commit!).",
        keyDetails: [
          "2PL guarantees **Conflict Serializability** (acyclic precedence graph ordered by **Lock Points**).",
          "2PL does **NOT** prevent **Deadlocks** — a deadlock prevention or detection scheme is still needed.",
          "**Strict 2PL** is the classic industrial standard because it guarantees **Conflict Serializability + Strictness + Cascadelessness**."
        ],
        workedExample: {
          title: "Lock Point Ordering in Strict 2PL vs Basic 2PL",
          scenario:
            "Compare Basic 2PL releasing `X(A)` early before `COMMIT` versus Strict 2PL holding `X(A)` until `COMMIT`.",
          expectedOutcome:
            "In Basic 2PL, $T_2$ can acquire `S(A)` after $T_1$'s `unlock(A)` and dirty-read before $T_1$ aborts (cascading rollback!). Strict 2PL blocks $T_2$ until $T_1$ commits/aborts, eliminating cascading rollbacks."
        },
        visual: {
          title: "2PL Lock Count Curve: Growing Phase, Lock Point & Shrinking Phase",
          caption: "Basic 2PL shrinks early; Rigorous 2PL drops all locks together at Commit.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Growing Phase",
                statusNote: "Acquire S/X only (No unlocks!)",
                cells: [
                  { label: "lock-S(A)", highlight: "accent" },
                  { label: "lock-X(B)", highlight: "accent" },
                  { label: "Upgrade S(A)->X(A)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. Lock Point (Peak)",
                statusNote: "Determines serial order",
                cells: [
                  { label: "Holds X(A), X(B)", highlight: "success" },
                  { label: "Serial Rank Fixed", highlight: "success" }
                ]
              },
              {
                stepTitle: "3a. Basic 2PL Shrinking",
                statusNote: "Unlocks early -> Cascading risk",
                cells: [
                  { label: "unlock(A) pre-commit", highlight: "warn" },
                  { label: "No new locks allowed!", highlight: "dim" }
                ]
              },
              {
                stepTitle: "3b. Strict / Rigorous 2PL",
                statusNote: "Hold until Commit/Abort",
                cells: [
                  { label: "COMMIT reached", highlight: "success" },
                  { label: "Release X(A), X(B)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Lock Point", desc: "Instant of final lock acquisition; if $T_1$ hits lock point before $T_2$, $T_1$ precedes $T_2$ in serial order." },
            { label: "Strict 2PL", desc: "Collapses X-lock shrinking right onto `COMMIT`/`ABORT` to prevent dirty reads." }
          ],
          walkthroughSteps: [
            "**Step 1**: During Growing, transactions acquire locks and upgrade `S -> X` freely.",
            "**Step 2**: The moment the first `unlock` fires (the **Lock Point**), no further locks can ever be acquired.",
            "**Step 3**: Strict 2PL keeps all `X`-locks until `COMMIT`/`ABORT`, ensuring zero dirty reads."
          ]
        },
        examples: [
          {
            title: "Why Re-Locking Violates 2PL",
            description: "Checking whether a lock sequence obeys Two-Phase Locking.",
            language: "text",
            code: `Valid 2PL:   lock-S(A) -> lock-X(B) -> unlock(A) -> unlock(B)
Invalid 2PL: lock-S(A) -> unlock(A) -> lock-X(B) -> unlock(B)
             (lock-X(B) occurred AFTER unlock(A) -> violates 2PL!)`,
            output: `Invalid 2PL permits non-serializable schedules.`
          }
        ],
        complexity: {
          notes: "Lock Manager overhead is $O(1)$ per lock; Strict/Rigorous 2PL reduces lock churn and prevents cascading aborts at the cost of longer lock hold times."
        },
        prosCons: {
          advantages: [
            "Guarantees Conflict Serializability for every produced schedule",
            "Strict 2PL additionally guarantees Cascadeless and Strict recoverability"
          ],
          disadvantages: [
            "Vulnerable to **deadlocks** (unlike Conservative 2PL, which pre-acquires all locks)",
            "Reduces concurrency on hot rows compared to MVCC"
          ],
          useCases: [
            "Traditional RDBMS pessimistic locking (`SERIALIZABLE` via 2PL, InnoDB row locks)"
          ]
        },
        comparisonTable: {
          title: "Comparing 2PL Variants",
          headers: ["Variant", "When Locks Release", "Conflict Serializable?", "Cascadeless?", "Deadlock-Free?"],
          rows: [
            ["Basic 2PL", "Anytime in shrinking phase", "Yes", "No", "No"],
            ["Conservative 2PL", "Must acquire ALL locks up front", "Yes", "No (unless strict)", "Yes"],
            ["Strict 2PL", "X-locks held until Commit/Abort", "Yes", "Yes (Strict!)", "No"],
            ["Rigorous 2PL", "ALL S & X locks held until Commit/Abort", "Yes", "Yes (Strict!)", "No"]
          ]
        },
        examPoints: [
          "**Most-tested 2PL fact**: Strict 2PL guarantees **Conflict Serializability** and **Strictness**, but is **NOT deadlock-free**!",
          "**Conservative (Static) 2PL** is deadlock-free because transactions acquire all needed locks atomically at the start (aborting/retrying if any is unavailable)."
        ],
        relatedConceptIds: ["dbms-tx-locks", "dbms-tx-deadlock", "dbms-tx-conflict-serial"],
        quickRevision: [
          {
            id: "qr-tx-2pl-1",
            type: "Comparison",
            question: "Which 2PL variant is **deadlock-free**, and which is **cascadeless**?",
            answer: "**Conservative (Static) 2PL** is deadlock-free; **Strict / Rigorous 2PL** are cascadeless (and strict).",
            explanation: "Conservative 2PL acquires all locks before starting (no hold-and-wait); Strict 2PL holds X-locks until commit (no dirty reads)."
          },
          {
            id: "qr-tx-2pl-2",
            type: "Technical",
            question: "In 2PL, what guarantees that the equivalent serial order exists without cycles?",
            answer: "Transactions can be ordered strictly by their **Lock Points**.",
            explanation: "If $T_i$ conflicts with $T_j$ ($T_i \\to T_j$), $T_i$ must unlock before $T_j$ locks, forcing $T_i$'s lock point strictly earlier than $T_j$'s."
          }
        ]
      },
      {
        id: "dbms-tx-deadlock",
        title: "Deadlock in DBMS",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Lock-Based Concurrency Control",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Deadlock** in a DBMS occurs when two or more transactions are permanently blocked, each waiting for a lock held by another transaction in the cycle, so none can ever proceed or release its locks.",
        whyItExists:
          "Pessimistic locking protocols like Strict 2PL hold locks incrementally until commit; whenever two transactions lock rows in opposite orders, they form a circular wait.",
        howItWorks:
          "DBMSs handle deadlocks via two strategies:\n1. **Detection & Recovery**: Maintain a **Wait-For Graph (WFG)** (nodes = active transactions; edge $T_i \\to T_j$ if $T_i$ waits for a lock held by $T_j$). Periodically detect cycles and abort the cheapest **victim** (fewest updates, youngest age, fewest locks).\n2. **Prevention (Timestamp-Based)**: Assign unique timestamps $TS(T_i)$ at start:\n   - **Wait-Die (Non-Preemptive)**: Older waits for younger; younger requesting older **dies** (rolls back with same timestamp).\n   - **Wound-Wait (Preemptive)**: Older **wounds** (aborts) younger; younger waits for older.",
        keyDetails: [
          "In **Wait-For Graph**, a cycle means deadlock; breaking it requires rolling back one victim transaction.",
          "In both **Wait-Die** and **Wound-Wait**, aborted transactions keep their **original timestamp** on restart so they eventually become the oldest and **avoid starvation**.",
          "**Lock Timeout** is a simple heuristic: abort any transaction waiting longer than $T_{\\text{max}}$ seconds."
        ],
        workedExample: {
          title: "Wait-For Graph Cycle & Wait-Die vs Wound-Wait Resolution",
          scenario:
            "$TS(T_1) = 10$ (older) holds `X(A)` and requests `X(B)`. $TS(T_2) = 20$ (younger) holds `X(B)` and requests `X(A)`.",
          expectedOutcome:
            "WFG has cycle $T_1 \\to T_2 \\to T_1$. Under **Wait-Die**, $T_2$ (younger) dies when requesting $T_1$'s `A`. Under **Wound-Wait**, $T_1$ (older) preemptively wounds $T_2$."
        },
        visual: {
          title: "Wait-For Graph Deadlock Cycle & Victim Selection",
          caption: "Deadlock occurs iff the Wait-For Graph contains a directed cycle.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 500,
            viewBoxHeight: 200,
            nodes: [
              { id: "t1", x: 130, y: 100, label: "T1 (TS=10)", sub: "Holds X(A)", highlight: "accent" },
              { id: "t2", x: 350, y: 100, label: "T2 (TS=20)", sub: "Holds X(B)", highlight: "warn" }
            ],
            edges: [
              { from: "t1", to: "t2", weight: "Waits for X(B)", highlight: true },
              { from: "t2", to: "t1", weight: "Waits for X(A)", highlight: true }
            ]
          },
          components: [
            { label: "Cycle T1 <-> T2", desc: "Circular wait guarantees neither transaction can reach commit without intervention." },
            { label: "Victim Rollback", desc: "Aborting $T_2$ releases `X(B)`, immediately unblocking $T_1$." }
          ],
          walkthroughSteps: [
            "**Step 1**: $T_1$ holds `X(A)` and blocks on `X(B)` held by $T_2$ -> edge $T_1 \\to T_2$.",
            "**Step 2**: $T_2$ holds `X(B)` and blocks on `X(A)` held by $T_1$ -> edge $T_2 \\to T_1$.",
            "**Step 3**: Cycle detector picks younger $T_2$ as victim, rolls it back, releases `X(B)`, and lets $T_1$ finish."
          ]
        },
        examples: [
          {
            title: "Classic Opposite-Order Update Deadlock in SQL",
            description: "Two sessions locking rows `(1, 2)` vs `(2, 1)` simultaneously.",
            language: "sql",
            code: `-- Session 1 (T1)                    -- Session 2 (T2)
BEGIN;                               BEGIN;
UPDATE acc SET bal=bal-10 WHERE id=1; UPDATE acc SET bal=bal-10 WHERE id=2;
UPDATE acc SET bal=bal+10 WHERE id=2; UPDATE acc SET bal=bal+10 WHERE id=1;`,
            output: `ERROR 40P01: deadlock detected (Engine aborts one victim; app retries).`
          }
        ],
        complexity: {
          timeAverage: "$O(V + E)$ DFS cycle check on WFG periodically",
          notes: "Ordering lock acquisitions canonically (e.g., always lock smaller `id` first) eliminates circular wait at zero runtime cost."
        },
        prosCons: {
          advantages: [
            "Wait-For detection incurs zero overhead unless a cycle actually forms",
            "Wait-Die / Wound-Wait prevent deadlocks mathematically without scanning graphs"
          ],
          disadvantages: [
            "Wait-Die / Wound-Wait cause unnecessary aborts even when no deadlock cycle exists",
            "Repeatedly picking the same victim causes starvation unless age/rollback count is tracked"
          ],
          useCases: [
            "PostgreSQL/InnoDB background Wait-For Graph cycle detectors"
          ]
        },
        comparisonTable: {
          title: "Wait-Die vs Wound-Wait Deadlock Prevention",
          headers: ["Rule", "Wait-Die (Non-Preemptive)", "Wound-Wait (Preemptive)"],
          rows: [
            ["Older requests Younger's lock", "Older WAITS", "Older WOUNDS (aborts Younger)"],
            ["Younger requests Older's lock", "Younger DIES (aborts self)", "Younger WAITS"],
            ["Edge Direction Allowed", "Only Older -> Younger", "Only Younger -> Older"],
            ["Restart Frequency", "Higher (younger dies repeatedly)", "Lower (older wins immediately)"]
          ]
        },
        examPoints: [
          "Memory hook: **Wait-Die** = older **waits**, younger **dies**; **Wound-Wait** = older **wounds** younger, younger **waits**.",
          "Why must aborted transactions preserve their **old timestamp** upon restart? To guarantee **starvation freedom**!"
        ],
        relatedConceptIds: ["dbms-tx-2pl", "dbms-tx-timestamp-ordering", "dbms-tx-exclusive-lock"],
        quickRevision: [
          {
            id: "qr-tx-dl-1",
            type: "Scenario",
            question: "Under **Wound-Wait**, $T_1$ (`TS=5`) requests a lock held by $T_2$ (`TS=15`). Who aborts?",
            answer: "**$T_2$ (the younger transaction) is wounded and aborts**.",
            explanation: "In Wound-Wait, an older transaction (`TS=5 < 15`) preempts the younger holder."
          },
          {
            id: "qr-tx-dl-2",
            type: "Technical",
            question: "Why does preserving the original timestamp on restart prevent starvation in Wait-Die and Wound-Wait?",
            answer: "Because an aborted transaction grows relatively older over time until it becomes the oldest active transaction and can no longer be killed or forced to die.",
            explanation: "Assigning a fresh timestamp on restart would keep it perpetually youngest."
          }
        ]
      },
      {
        id: "dbms-tx-timestamp-ordering",
        title: "Timestamp Ordering Protocol",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Lock-Free & MVCC Protocols",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "The **Timestamp Ordering (TO) Protocol** assigns each transaction $T_i$ a unique monotonically increasing **Timestamp $TS(T_i)$** upon start and ensures every conflicting read/write respects timestamp order, aborting any transaction that arrives out of order — without using locks.",
        whyItExists:
          "Lock-based protocols risk deadlocks and lock-table contention. Timestamp ordering decides serial order **a priori** at start time, guaranteeing deadlock-free conflict serializability.",
        howItWorks:
          "Each data item $X$ tracks two metadata values:\n- **$R\\text{-}TS(X)$**: Largest timestamp of any transaction that successfully read $X$.\n- **$W\\text{-}TS(X)$**: Largest timestamp of any transaction that successfully wrote $X$.\n\nRules when $T_i$ runs:\n1. **$R_i(X)$**: If $TS(T_i) < W\\text{-}TS(X)$, a younger transaction already overwrote $X$ $\\implies$ **Abort & restart $T_i$**; else execute read and set $R\\text{-}TS(X) = \\max(R\\text{-}TS(X), TS(T_i))$.\n2. **$W_i(X)$**: If $TS(T_i) < R\\text{-}TS(X)$ (younger already read old value) OR $TS(T_i) < W\\text{-}TS(X)$ (younger already overwrote $X$) $\\implies$ **Abort & restart $T_i$**; else execute write and set $W\\text{-}TS(X) = TS(T_i)$.",
        keyDetails: [
          "Basic TO guarantees **Conflict Serializability** (ordered strictly by $TS(T_i)$) and is **100% Deadlock-Free**.",
          "**Thomas Write Rule** optimizes writes: if $TS(T_i) < W\\text{-}TS(X)$ (while $TS(T_i) \\ge R\\text{-}TS(X)$), $T_i$'s write is simply **ignored (skipped)** rather than aborting $T_i$ — producing **View Serializable** schedules!",
          "Basic TO is **not** automatically recoverable/cascadeless unless writes are buffered until commit (Strict TO)."
        ],
        workedExample: {
          title: "Detecting an Out-of-Order Write with $R\\text{-}TS$ and $W\\text{-}TS$",
          scenario:
            "Item `X` starts with `R-TS(X) = 0, W-TS(X) = 0`. $T_1$ (`TS=10`) reads `X`, then $T_2$ (`TS=20`) reads `X`, then $T_1$ (`TS=10`) attempts `W1(X)`.",
          expectedOutcome:
            "After $R_2(X)$, `R-TS(X)` becomes `20`. When $T_1$ attempts `W1(X)`, `TS(T1) = 10 < R-TS(X) = 20` — $T_2$ should have seen $T_1$'s write! Hence $T_1$ is **aborted** and restarted with a new timestamp."
        },
        visual: {
          title: "Timestamp Ordering Check Flow for Read(X) and Write(X)",
          caption: "Operations violating timestamp order abort immediately instead of blocking.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "ts1",
                title: "Step 1: R1(X) [TS=10] & R2(X) [TS=20]",
                items: ["TS >= W-TS(0) -> Both succeed", "R-TS(X) updated: 0 -> 10 -> 20"],
                tone: "success"
              },
              {
                id: "ts2",
                title: "Step 2: W1(X) [TS=10] Arrives Late",
                items: ["Compare TS(10) vs R-TS(20)", "10 < 20 -> Younger T2 already read stale X!"],
                tone: "warn"
              },
              {
                id: "ts3",
                title: "Step 3: Abort T1 & Restart with Fresh TS=30",
                items: ["Zero wait, zero deadlock", "Serial order matches TS order"],
                tone: "error"
              }
            ],
            links: [
              { from: "ts1", to: "ts2", label: "Next op W1(X)" },
              { from: "ts2", to: "ts3", label: "Reject late write" }
            ]
          },
          components: [
            { label: "R-TS(X) & W-TS(X)", desc: "Track the youngest reader and writer timestamps seen on item `X`." },
            { label: "Thomas Write Rule", desc: "If `TS < W-TS(X)` but `TS >= R-TS(X)`, drop the obsolete write instead of aborting." }
          ],
          walkthroughSteps: [
            "**Step 1**: $T_1$ and $T_2$ both read `X`, advancing `R-TS(X)` to `20`.",
            "**Step 2**: $T_1$ (`TS=10`) tries `W_1(X)`, failing `TS >= R-TS(X)` because `10 < 20`.",
            "**Step 3**: $T_1$ aborts cleanly with zero waiting and retries with a brand-new timestamp (`30`)."
          ]
        },
        examples: [
          {
            title: "Thomas Write Rule vs Basic TO",
            description: "Skipping an obsolete write when no younger reader intervened.",
            language: "text",
            code: `Initial: R-TS(X)=5, W-TS(X)=15
T1 (TS=10) attempts W1(X):
- Basic TO:    TS(10) < W-TS(15) => ABORT T1
- Thomas Rule: TS(10) >= R-TS(5) and TS(10) < W-TS(15) => IGNORE W1(X), T1 continues!`,
            output: `Thomas Write Rule treats W1(X) as already overwritten by younger T2(15).`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ comparison per read/write",
          space: "2 timestamps ($R\\text{-}TS, W\\text{-}TS$) stored per active item",
          notes: "Long transactions suffer **starvation** (repeated aborts) under high contention."
        },
        prosCons: {
          advantages: [
            "Completely **deadlock-free** (no waiting for locks)",
            "Ideal for distributed/read-mostly workloads where lock coordination is costly"
          ],
          disadvantages: [
            "Prone to **starvation** for long-running transactions that get repeatedly aborted",
            "High abort rate under write contention"
          ],
          useCases: [
            "Distributed databases, optimistic concurrency theory, foundation for MVCC timestamps"
          ]
        },
        examPoints: [
          "Basic TO is **Conflict Serializable** and **Deadlock-Free**, whereas **Wait-Die/Wound-Wait** prevent deadlocks *inside* 2PL.",
          "With **Thomas Write Rule**, schedules are **View Serializable** (not necessarily Conflict Serializable!)."
        ],
        relatedConceptIds: ["dbms-tx-view-serial", "dbms-tx-mvcc", "dbms-tx-deadlock"],
        quickRevision: [
          {
            id: "qr-tx-to-1",
            type: "Output-Based",
            question: "Given `R-TS(X) = 12` and `W-TS(X) = 15`, what happens under **Basic TO** if $T_1$ (`TS=10`) issues `R1(X)`?",
            answer: "$T_1$ is **aborted** because $TS(T_1) = 10 < W\\text{-}TS(X) = 15$.",
            explanation: "A younger transaction (`TS=15`) already overwrote `X`, so $T_1$ cannot read the overwritten value."
          },
          {
            id: "qr-tx-to-2",
            type: "Comparison",
            question: "Why must a transaction aborted by Basic Timestamp Ordering receive a **new, larger** timestamp on restart (unlike Wait-Die)?",
            answer: "Because restarting with the same old timestamp would immediately fail the exact same `TS < R-TS` or `TS < W-TS` check again!",
            explanation: "In Wait-Die, keeping the old timestamp helps it win locks; in TO, keeping it guarantees an infinite abort loop."
          }
        ]
      },
      {
        id: "dbms-tx-mvcc",
        title: "MVCC (Multi-Version Concurrency Control)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Lock-Free & MVCC Protocols",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Multi-Version Concurrency Control (MVCC)** maintains multiple timestamped physical versions of each row (`xmin`, `xmax` or version chain) so readers observe a consistent **snapshot** without acquiring read locks or blocking concurrent writers.",
        whyItExists:
          "Under Strict 2PL, a long analytical `SELECT` query acquires `S`-locks that block `UPDATE` writers (and vice versa). MVCC achieves the holy grail of OLTP: **readers never block writers, and writers never block readers**.",
        howItWorks:
          "1. Every transaction gets a monotonic transaction ID / snapshot timestamp $TS(T_i)$.\n2. **Writes**: Never overwrite a row in place! An `UPDATE` appends a **new version** tagged with creator `xmin = Ti` (and marks old version `xmax = Ti` or links an undo-log version chain).\n3. **Reads**: Return the latest **committed** version visible as of $T_i$'s snapshot (`xmin <= snapshot` and `xmax` not committed before snapshot).\n4. **Garbage Collection (`VACUUM` / Purge)**: Reclaims obsolete row versions no longer visible to any active transaction.",
        keyDetails: [
          "**Core Guarantee**: Readers never block writers, and writers never block readers (only **write-write** conflicts lock on the same row).",
          "**Snapshot Isolation (SI)** reads from a frozen point-in-time snapshot, eliminating dirty reads, non-repeatable reads, and most phantoms.",
          "Classic SI still allows **Write Skew** (two transactions reading overlapping sets and writing disjoint rows) — fixed by **Serializable Snapshot Isolation (SSI)**."
        ],
        workedExample: {
          title: "Reader Snapshot Coexisting with Uncommitted Writer",
          scenario:
            "Row `emp_1` has committed version `v1 (sal=50k, xmin=10)`. At `TS=15`, $T_{15}$ begins a report (`SELECT`). Simultaneously at `TS=16`, $T_{16}$ updates `sal=80k` (`v2`, uncommitted).",
          expectedOutcome:
            "$T_{15}$ reads `v1 (sal=50k)` with **zero locks and zero blocking**, while $T_{16}$ works on `v2 (sal=80k)`. Even if $T_{16}$ commits at `TS=17`, $T_{15}$'s repeatable snapshot still sees `50k`."
        },
        visual: {
          title: "MVCC Row Version Chain & Snapshot Visibility",
          caption: "Writers append new versions; readers traverse the chain to the latest committed version <= their snapshot.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "v1: sal=50k", subLabel: "xmin=10, xmax=16 (Committed)", highlight: true },
              { value: "v2: sal=80k", subLabel: "xmin=16, xmax=∞ (Uncommitted)", highlight: false },
              { value: "Snapshot T15", subLabel: "Sees v1 (50k) -> Zero Lock!", highlight: true }
            ]
          },
          components: [
            { label: "Version Chain", desc: "PostgreSQL stores tuples inline (`xmin/xmax`) and cleans via `VACUUM`; MySQL InnoDB keeps latest inline + undo-log chain." },
            { label: "Visibility Rule", desc: "Version is visible iff created by a committed transaction in $T_i$'s snapshot and not yet deleted/updated in that snapshot." }
          ],
          walkthroughSteps: [
            "**Step 1**: `v1 (50k)` is committed (`xmin=10`), forming the initial state.",
            "**Step 2**: $T_{16}$ writes `v2 (80k)` as a new version without erasing `v1`.",
            "**Step 3**: Reader $T_{15}$ skips uncommitted/newer `v2` and reads `v1 (50k)` lock-free."
          ]
        },
        examples: [
          {
            title: "PostgreSQL Hidden MVCC Tuple Columns",
            description: "Inspecting physical transaction version tags on live rows.",
            language: "sql",
            code: `SELECT xmin, xmax, emp_id, salary FROM employees WHERE emp_id = 1;`,
            output: `xmin | xmax | emp_id | salary
-----+------+--------+-------
 10  |  0   |   1    | 50000`
          }
        ],
        complexity: {
          timeAverage: "$O(v)$ chain walk for $v$ recent uncommitted/recent versions (usually $v = 1$)",
          space: "Extra storage for old versions until `VACUUM`/purge runs",
          notes: "Write-Write conflicts still acquire row locks (`O(1)`)."
        },
        prosCons: {
          advantages: [
            "Readers never block writers; writers never block readers",
            "Eliminates shared read locks and read-write deadlocks"
          ],
          disadvantages: [
            "Table bloat & background `VACUUM` / undo purge CPU overhead",
            "Snapshot Isolation alone suffers from **Write Skew** anomaly unless upgraded to **SSI**"
          ],
          useCases: [
            "PostgreSQL, MySQL InnoDB, Oracle, CockroachDB — modern OLTP + HTAP engines"
          ]
        },
        examPoints: [
          "Under MVCC, **Read-Only** transactions never block or wait for writers, and never acquire read locks.",
          "**Write Skew** under Snapshot Isolation occurs when $T_1$ and $T_2$ read overlapping invariants and update **disjoint** rows (detected by **SSI** via `rw`-antidependency tracking)."
        ],
        relatedConceptIds: ["dbms-tx-timestamp-ordering", "dbms-tx-2pl", "dbms-tx-acid"],
        quickRevision: [
          {
            id: "qr-tx-mvcc-1",
            type: "Conceptual",
            question: "What is the headline concurrency advantage of MVCC over Strict 2PL?",
            answer: "**Readers never block writers, and writers never block readers**.",
            explanation: "Each reader accesses a consistent past version rather than locking the live row being modified."
          },
          {
            id: "qr-tx-mvcc-2",
            type: "Technical",
            question: "Which concurrency anomaly can still slip through MVCC **Snapshot Isolation (SI)**?",
            answer: "**Write Skew**.",
            explanation: "Because SI only checks write-write conflicts on the *same* row, two transactions updating *different* rows after reading the same constraint invariant can violate global consistency."
          }
        ]
      },
      {
        id: "dbms-tx-recovery",
        title: "Log-Based Recovery & Checkpoints",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Crash Recovery",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Log-Based Recovery** guarantees Atomicity and Durability across crashes using an append-only **Write-Ahead Log (WAL)** recording `<Ti, start>`, `<Ti, X, old_val, new_val>`, `<Ti, commit>`, and `<Ti, abort>`, paired with periodic **Checkpoints** to bound recovery scan time.",
        whyItExists:
          "Flushing random dirty B+ tree pages to disk on every write is painfully slow, while keeping dirty pages only in volatile RAM risks losing committed data or leaving partial writes after a power failure.",
        howItWorks:
          "1. **WAL Rule**: Before a modified data page is written to disk, its undo/redo log records must be flushed to stable storage; before `COMMIT` succeeds, `<Ti, commit>` must hit disk.\n2. **Deferred Modification (No-Undo / Redo)**: Writes buffer until commit $\\implies$ on crash, only `REDO` committed transactions.\n3. **Immediate Modification (Undo / Redo)**: Dirty pages may hit disk early (STEAL/NO-FORCE) $\\implies$ on crash:\n   - **UNDO** (backward): active/uncommitted transactions (no `commit` record) restore `old_val`.\n   - **REDO** (forward): committed transactions whose dirty pages might not be on disk replay `new_val`.\n4. **Checkpoints**: Periodically flush dirty buffers and write `<checkpoint L>` (listing active transactions $L$), letting recovery ignore transactions that committed **before** the checkpoint!",
        keyDetails: [
          "**UNDO** restores Atomicity (`old_val`, scanned backwards); **REDO** restores Durability (`new_val`, scanned forwards).",
          "Without checkpoints, crash recovery would have to scan the entire log from day zero.",
          "**ARIES** recovery uses 3 phases: **Analysis** (find dirty pages + losers) $\\to$ **Redo** (repeat history) $\\to$ **Undo** (roll back losers + write CLRs)."
        ],
        workedExample: {
          title: "Crash Recovery Analysis After a Checkpoint",
          scenario:
            "Log: `<T1 start>, <T1, A, 10, 20>, <T1 commit>, <checkpoint [T2]>, <T2, B, 50, 80>, <T3 start>, <T3, C, 5, 9>, <T2 commit>, [CRASH!]`.",
          expectedOutcome:
            "$T_1$ committed *before* checkpoint $\\implies$ **Ignore**. $T_2$ committed after checkpoint $\\implies$ **REDO** (`B = 80`). $T_3$ never committed $\\implies$ **UNDO** (`C = 5`)."
        },
        visual: {
          title: "WAL Recovery Classification Across Checkpoint & Crash Point",
          caption: "Checkpoints bound how far back recovery scans; Commit presence separates REDO from UNDO.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "WAL Log Timeline -> CRASH",
            rows: [
              {
                lane: "T1 (Pre-Chkpt Commit)",
                segments: [
                  { label: "Start -> W(A) -> Commit", startPct: 0, widthPct: 35, tone: "muted" }
                ]
              },
              {
                lane: "Checkpoint",
                segments: [
                  { label: "<checkpoint [T2]>", startPct: 38, widthPct: 16, tone: "accent" }
                ]
              },
              {
                lane: "T2 (Post-Chkpt Commit)",
                segments: [
                  { label: "Started", startPct: 22, widthPct: 16, tone: "accent" },
                  { label: "W(B) -> Commit -> REDO!", startPct: 54, widthPct: 32, tone: "success" }
                ]
              },
              {
                lane: "T3 (Uncommitted)",
                segments: [
                  { label: "Start -> W(C) -> CRASH (UNDO!)", startPct: 62, widthPct: 38, tone: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "Ignore (T1)", desc: "Committed before checkpoint; dirty pages were already flushed at checkpoint time." },
            { label: "REDO (T2) & UNDO (T3)", desc: "$T_2$ has `<T2 commit>` (REDO); $T_3$ lacks commit (UNDO)." }
          ],
          walkthroughSteps: [
            "**Step 1**: Locate the last `<checkpoint [T2]>` — anything committed earlier ($T_1$) is already safe on disk.",
            "**Step 2**: Scan forward from checkpoint: $T_2$ has a commit record, so **REDO** `B = 80`.",
            "**Step 3**: $T_3$ has no commit record before crash, so **UNDO** `C = 5` and log `<T3 abort>`."
          ]
        },
        examples: [
          {
            title: "ARIES 3-Phase Recovery Summary",
            description: "Repeating history before rolling back uncommitted losers.",
            language: "text",
            code: `Phase 1 (Analysis): Scan forward from last checkpoint -> Active(Losers) = {T3}
Phase 2 (Redo):     Replay ALL logged updates from min RecLSN -> restores crash-time RAM state
Phase 3 (Undo):     Walk backwards undoing {T3}, writing Compensation Log Records (CLRs)`,
            output: `Database restored cleanly; idempotent even if a second crash hits during recovery!`
          }
        ],
        complexity: {
          timeAverage: "$O(M)$ bounded by $M$ log records since the last checkpoint",
          notes: "Sequential WAL appends turn slow random disk updates into fast sequential I/O."
        },
        prosCons: {
          advantages: [
            "Turns expensive random data-page flushes into fast sequential WAL appends",
            "Checkpoints keep restart recovery bounded in seconds"
          ],
          disadvantages: [
            "Heavy checkpoint flushes can create brief I/O spikes (mitigated via **Fuzzy Checkpoints**)"
          ],
          useCases: [
            "PostgreSQL WAL (`pg_wal`), MySQL InnoDB Redo/Undo logs, SQLite WAL mode"
          ]
        },
        comparisonTable: {
          title: "Deferred vs Immediate Database Modification",
          headers: ["Technique", "Writes Before Commit?", "Recovery Actions Needed"],
          rows: [
            ["Deferred Update", "No (buffered until commit)", "REDO only (No-UNDO)"],
            ["Immediate Update", "Yes (STEAL allowed)", "Both UNDO and REDO"]
          ]
        },
        examPoints: [
          "**UNDO** scans **backward** restoring `old_val`; **REDO** scans **forward** applying `new_val`.",
          "Both UNDO and REDO operations must be **idempotent** ($\\text{redo}(\\text{redo}(X)) = \\text{redo}(X)$) in case the DBMS crashes again mid-recovery!"
        ],
        relatedConceptIds: ["dbms-tx-acid", "dbms-tx-states", "dbms-tx-recoverability"],
        quickRevision: [
          {
            id: "qr-tx-recov-1",
            type: "Output-Based",
            question: "At crash time, $T_1$ committed before the last checkpoint, $T_2$ committed after it, and $T_3$ has only `<T3 start>` and `<T3, X, 10, 25>`. Which actions run?",
            answer: "**Ignore $T_1$**, **REDO $T_2$**, and **UNDO $T_3$** (`X -> 10`).",
            explanation: "Checkpoints flush all pre-checkpoint committed dirty pages; post-checkpoint winners are redone and losers are undone."
          },
          {
            id: "qr-tx-recov-2",
            type: "Conceptual",
            question: "Why must Write-Ahead Logging flush the UNDO log record to disk **before** writing the dirty data page to disk?",
            answer: "Because if a crash happens right after the dirty page overwrites disk, the DBMS would lose the old value needed to undo the uncommitted transaction!",
            explanation: "This is the literal **Write-Ahead** invariant enabling Atomicity."
          }
        ]
      }
    ]
  }
];
