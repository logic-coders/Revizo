import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_DBMS_2: Record<string, McqUpgrade> = {
  "qr-ra-inter-1": {
    options: [
      "R - (S - R)",
      "(R - S) ∪ (S - R)",
      "R - (R - S)",
      "(R ∪ S) - (R - S)",
    ],
    correctOptionIndex: 2,
  },
  "qr-ra-inter-2": {
    options: [
      "8",
      "12",
      "20",
      "4",
    ],
    correctOptionIndex: 0,
  },
  "qr-ra-diff-1": {
    options: [
      "Minimum = 0; Maximum = 6",
      "Minimum = 4; Maximum = 10",
      "Minimum = 6; Maximum = 14",
      "Minimum = 6; Maximum = 10",
    ],
    correctOptionIndex: 3,
  },
  "qr-ra-diff-2": {
    options: [
      "NOT IN silently treats NULL as 0 and excludes rows whose key equals 0",
      "A single NULL in the subquery makes x NOT IN (..., NULL) evaluate to UNKNOWN, returning zero rows",
      "NOT IN cannot use indexes and always forces a full Cartesian Product",
      "NOT IN raises a runtime error whenever the subquery returns duplicate values",
    ],
    correctOptionIndex: 1,
  },
  "qr-ra-cart-1": {
    options: [
      "Degree = 12; Cardinality = 70",
      "Degree = 7; Cardinality = 70",
      "Degree = 7; Cardinality = 1,000",
      "Degree = 12; Cardinality = 1,000",
    ],
    correctOptionIndex: 2,
  },
  "qr-ra-cart-2": {
    options: [
      "Joins require indexed foreign keys, whereas Cartesian Product works without schemas",
      "Join requires union-compatible relations, while Cartesian Product removes that rule",
      "Cartesian Product is faster than Join and creates fewer intermediate tuples",
      "Every Join can be expressed using Selection (and Projection for Natural Join) over R × S",
    ],
    correctOptionIndex: 3,
  },
  "qr-ra-ren-1": {
    options: [
      "No; neither Degree nor Cardinality changes, only relation or attribute names change",
      "Yes; it removes duplicate tuples produced by aliasing, reducing Cardinality",
      "Yes; it adds an extra alias column, increasing Degree by 1",
      "Cardinality stays unchanged, but Degree drops to only the renamed columns",
    ],
    correctOptionIndex: 0,
  },
  "qr-ra-ren-2": {
    options: [
      "Relational Algebra forbids numeric inequalities unless columns are renamed",
      "You must pair Emp with itself (e.g., ρ_E1(Emp) × ρ_E2(Emp)) to compare one tuple's salary against another",
      "Set Difference requires both input relations to share the same table name",
      "Selection (σ) cannot operate directly on a base relation without an alias",
    ],
    correctOptionIndex: 1,
  },
  "qr-ra-join-1": {
    options: [
      "An empty relation (0 rows) with Degree 4",
      "A schema mismatch error because at least one shared attribute is required",
      "The Union R ∪ S (Degree 2, Cardinality |R| + |S|)",
      "The Cartesian Product R × S (Degree 4, Cardinality |R| × |S|)",
    ],
    correctOptionIndex: 3,
  },
  "qr-ra-join-2": {
    options: [
      "Equi-Join drops duplicate rows automatically; Natural Join retains duplicates",
      "Equi-Join only supports inequality predicates (<, >); Natural Join uses equality",
      "Equi-Join keeps both matching columns with an explicit equality condition; Natural Join matches all same-named columns and keeps one copy",
      "Equi-Join keeps one copy of matching columns; Natural Join keeps both copies",
    ],
    correctOptionIndex: 2,
  },
  "qr-ra-div-1": {
    options: [
      "Projection (π), Cartesian Product (×), and Set Difference (−)",
      "Selection (σ), Union (∪), and Rename (ρ)",
      "Projection (π), Selection (σ), and Union (∪)",
      "Cartesian Product (×), Selection (σ), and Rename (ρ)",
    ],
    correctOptionIndex: 0,
  },
  "qr-ra-div-2": {
    options: [
      "No; division requires an exact match with no extra values beyond S",
      "Yes; S1 is paired with all 3 courses in S, and extra course C4 does not disqualify it",
      "No; S1 is included only if S also contains C4",
      "Partially; R ÷ S returns (S1, C4) as a remainder tuple",
    ],
    correctOptionIndex: 1,
  },
  "qr-norm-fd-1": {
    options: [
      "Yes, by applying Decomposition to both the left- and right-hand sides",
      "Yes, provided C is a Non-Prime Attribute",
      "No; Armstrong's Axioms only merge attributes and never decompose either side",
      "No; you can decompose the RHS (AB → C, AB → D), but never drop attributes from the LHS",
    ],
    correctOptionIndex: 3,
  },
  "qr-norm-fd-2": {
    options: [
      "Reflexivity, Decomposition, and Union",
      "Augmentation, Pseudo-transitivity, and Symmetry",
      "Reflexivity, Augmentation, and Transitivity",
      "Reflexivity, Symmetry, and Transitivity",
    ],
    correctOptionIndex: 2,
  },
  "qr-norm-clos-1": {
    options: [
      "{A, B, C, D}",
      "{A, B, C}",
      "{A, B}",
      "{B, C}",
    ],
    correctOptionIndex: 1,
  },
  "qr-norm-clos-2": {
    options: [
      "Compute X+ using F − {X → Y}; if Y ⊆ X+, then X → Y is redundant",
      "Compute Y+ using F; if X ⊆ Y+, then X → Y is redundant",
      "Compute X+ using the full set F; if Y ⊆ X+, then X → Y is redundant",
      "Check whether X appears on the RHS of any other FD in F",
    ],
    correctOptionIndex: 0,
  },
  "qr-norm-ckid-1": {
    options: [
      "A and B",
      "C and D",
      "A and D",
      "A only",
    ],
    correctOptionIndex: 2,
  },
  "qr-norm-ckid-2": {
    options: [
      "RHS-only attributes are always nullable and cannot be indexed",
      "RHS-only attributes violate 1NF atomicity if placed inside a key",
      "An RHS-only attribute determines every other attribute by Reflexivity",
      "Removing it from any Super Key leaves its determinant(s) intact, violating minimality",
    ],
    correctOptionIndex: 3,
  },
  "qr-norm-1nf-1": {
    options: [
      "Every attribute domain contains only atomic (indivisible), single-valued values",
      "No Non-Prime Attribute depends on a proper subset of a Candidate Key",
      "Every determinant of a non-trivial FD is a Super Key",
      "No Non-Prime Attribute transitively depends on a Candidate Key",
    ],
    correctOptionIndex: 0,
  },
  "qr-norm-1nf-2": {
    options: [
      "Yes; each column holds a scalar value, so 1NF is fully satisfied",
      "No; numbered columns (item1, item2, item3) form a repeating group, violating 1NF intent",
      "No; it violates 2NF because item2 depends on item1",
      "Yes; repeating groups are only prohibited starting in 4NF",
    ],
    correctOptionIndex: 1,
  },
  "qr-norm-2nf-1": {
    options: [
      "Yes, whenever a non-key attribute determines another non-key attribute",
      "Yes, whenever emp_id contains sequential integer values",
      "No, unless the table also has a Multi-Valued Dependency",
      "No; a single-attribute Candidate Key has no non-empty proper subsets, so Partial Dependencies cannot exist",
    ],
    correctOptionIndex: 3,
  },
  "qr-norm-2nf-2": {
    options: [
      "AB → C (full functional dependency on the key)",
      "Both AB → C and A → D violate 2NF",
      "A → D (partial dependency: Non-Prime D depends on proper subset A)",
      "Neither violates 2NF because D is a Prime Attribute",
    ],
    correctOptionIndex: 2,
  },
  "qr-norm-3nf-1": {
    options: [
      "X is a Super Key, OR A is a Prime Attribute",
      "X is a Candidate Key, OR A is a Non-Prime Attribute",
      "X is a Prime Attribute, OR A is a Super Key",
      "X is a proper subset of a Candidate Key, OR A is atomic",
    ],
    correctOptionIndex: 0,
  },
  "qr-norm-3nf-2": {
    options: [
      "BCNF cannot guarantee a Lossless Join, whereas 3NF always does",
      "3NF eliminates all Multi-Valued Dependencies, whereas BCNF only removes Partial Dependencies",
      "3NF requires fewer joins than BCNF by dropping foreign keys",
      "3NF always guarantees a Lossless and Dependency-Preserving decomposition, whereas BCNF may sacrifice Dependency Preservation",
    ],
    correctOptionIndex: 3,
  },
  "qr-norm-bcnf-1": {
    options: [
      "No, because B is a Non-Prime Attribute",
      "Yes; {A} is a Super Key (every 2-attribute relation is always in BCNF)",
      "No, because it fails 3NF first",
      "Only if B → A also holds",
    ],
    correctOptionIndex: 1,
  },
  "qr-norm-bcnf-2": {
    options: [
      "A non-trivial FD X → A has a Super Key X and a Non-Prime Attribute A",
      "A Non-Prime Attribute transitively determines another Non-Prime Attribute",
      "A non-trivial FD X → A has a non-Super-Key X, passing 3NF only because A is a Prime Attribute",
      "The relation has a composite Candidate Key of two or more attributes",
    ],
    correctOptionIndex: 2,
  },
  "qr-norm-4nf-1": {
    options: [
      "A Non-Prime Attribute transitively depends on the primary key",
      "A Prime Attribute depends on a proper subset of a Candidate Key",
      "It has a cyclic 3-way Join Dependency with no binary split",
      "It combines two or more independent multi-valued attributes, creating a non-trivial Multi-Valued Dependency (MVD)",
    ],
    correctOptionIndex: 3,
  },
  "qr-norm-4nf-2": {
    options: [
      "Y ⊆ X or X ∪ Y = R",
      "X ∩ Y = ∅ and X ∪ Y ≠ R",
      "X is a Candidate Key and Y is a single attribute",
      "X ⊆ Y and Y ≠ R",
    ],
    correctOptionIndex: 0,
  },
  "qr-norm-5nf-1": {
    options: [
      "Multi-Valued Dependencies (MVDs)",
      "Join Dependencies (JDs) involving lossless splits into 3 or more projections",
      "Partial Functional Dependencies",
      "Transitive Functional Dependencies",
    ],
    correctOptionIndex: 1,
  },
  "qr-norm-5nf-2": {
    options: [
      "Original rows are permanently dropped during the Natural Join",
      "The DBMS rejects the projection because B appears in two tables",
      "Joining the three tables back together generates spurious (phantom) tuples",
      "The join reconstructs the exact original relation with no extra rows",
    ],
    correctOptionIndex: 2,
  },
  "qr-norm-loss-1": {
    options: [
      "Yes; R1 ∩ R2 = {C} is non-empty, which suffices for a lossless join",
      "No (Lossy); R1 ∩ R2 = {C}, and {C}+ = {C} determines neither R1 nor R2",
      "Yes; C determines A and B transitively in reverse",
      "Lossless for R1, but lossy for R2",
    ],
    correctOptionIndex: 1,
  },
  "qr-norm-loss-2": {
    options: [
      "Natural Join behaves like an Outer Join and pads unmatched rows with NULLs",
      "Duplicate primary keys are kept instead of deduplicated during projection",
      "Misaligned disk pages cause each original row to be scanned twice",
      "Original rows survive (R ⊆ R1 ⋈ R2), while non-key matches add spurious rows, losing certainty about real tuples",
    ],
    correctOptionIndex: 3,
  },
  "qr-norm-dp-1": {
    options: [
      "Yes; F1 = {A → B} and F2 = {B → C} together imply A → C by Transitivity",
      "No, because A and C never appear together in the same table",
      "No, because B is duplicated across both tables",
      "Only if a third table R3(A, C) is also created",
    ],
    correctOptionIndex: 0,
  },
  "qr-norm-dp-2": {
    options: [
      "Dependency Preservation (constraints matter more than join accuracy)",
      "Neither can ever be sacrificed, even when normalizing to BCNF",
      "Lossless Join (a lossy split corrupts data with spurious tuples)",
      "Either may be sacrificed freely as long as 3NF holds",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-concept-1": {
    options: [
      "Consistency is enforced only during nightly database checkpoints",
      "Consistency only needs to hold at transaction boundaries while Isolation hides intermediate states",
      "Durability automatically repairs inconsistent totals on disk flush",
      "Atomicity prevents any query from seeing A before T1 begins",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-concept-2": {
    options: [
      "Lock(X) and Unlock(X)",
      "Select(X) and Delete(X)",
      "Begin() and Checkpoint()",
      "Read(X) and Write(X)",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-acid-1": {
    options: [
      "Consistency and Isolation",
      "Atomicity and Isolation",
      "Atomicity and Durability",
      "Isolation and Durability",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-acid-2": {
    options: [
      "Durability",
      "Atomicity",
      "Isolation",
      "Consistency",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-states-1": {
    options: [
      "Partially Committed holds all locks; Committed is still executing statements",
      "In Partially Committed the last statement ran in memory; in Committed the commit record is durably flushed to stable storage",
      "Partially Committed can never abort; Committed can still roll back via UNDO",
      "Partially Committed releases locks; Committed waits for the next checkpoint to persist",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-states-2": {
    options: [
      "Promote it to Partially Committed or leave it in Failed indefinitely",
      "Replay its REDO log records or flush its dirty pages to disk",
      "Hold its exclusive locks or merge it into the next checkpoint",
      "Restart it (transient conflict/deadlock) or Kill it (bad input or logic error)",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-ser-1": {
    options: [
      "24 (4!)",
      "16 (4²)",
      "8 (2 × 4)",
      "12 (4 × 3)",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-ser-2": {
    options: [
      "Serial schedules cannot guarantee Atomicity or Durability",
      "Serial execution triggers more deadlocks than concurrent locking",
      "Serial execution leaves CPU/memory idle during slow disk or network waits, destroying throughput",
      "SQL transactions become non-deterministic when run one after another",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-cs-1": {
    options: [
      "Yes, conflict-equivalent to T1 followed by T2",
      "Yes, conflict-equivalent to T2 followed by T1",
      "Yes, because both reads occur before both writes",
      "No, because T1 and T2 form a cycle in the precedence graph",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-cs-2": {
    options: [
      "Same transaction, same data item, and both operations are Writes",
      "Different transactions, same data item, and at least one operation is a Write",
      "Different transactions, different data items, and at least one operation is a Read",
      "Different transactions, same data item, and both operations are Reads",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-vs-1": {
    options: [
      "Identical Initial Reads, identical Reads-From dependencies, and identical Final Writes",
      "Identical lock points, identical commit order, and identical abort counts",
      "Identical operation order, identical precedence graph edges, and identical checkpoints",
      "Identical Final Reads, identical Writes-Before dependencies, and identical Initial Writes",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-vs-2": {
    options: [
      "Yes, because View Serializability accepts all cyclic precedence graphs",
      "Yes, provided the schedule is also Cascadeless",
      "No; without blind writes, View Serializability collapses to Conflict Serializability",
      "Only if transactions run in ascending timestamp order",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-rec-1": {
    options: [
      "Cascadeless allows dirty reads if T1 commits later; Strict forbids dirty reads",
      "Cascadeless forbids reading uncommitted writes; Strict forbids both reading and writing them",
      "Strict forbids only uncommitted reads; Cascadeless forbids both uncommitted reads and writes",
      "Cascadeless guarantees serializability; Strict guarantees only recoverability",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-rec-2": {
    options: [
      "Recoverable: Yes; Cascadeless: Yes",
      "Recoverable: No; Cascadeless: Yes",
      "Recoverable: No; Cascadeless: No",
      "Recoverable: Yes; Cascadeless: No",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-cr-1": {
    options: [
      "READ UNCOMMITTED allows them; READ COMMITTED is the weakest level that forbids them",
      "READ COMMITTED allows them; REPEATABLE READ is the weakest level that forbids them",
      "REPEATABLE READ allows them; SERIALIZABLE is the weakest level that forbids them",
      "READ UNCOMMITTED allows them; REPEATABLE READ is the weakest level that forbids them",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-cr-2": {
    options: [
      "Yes; the DBMS performs a cascading rollback on both T1 and T2",
      "No; it is a Strict schedule because T2 committed cleanly",
      "No; it is worse—a Non-Recoverable schedule, because committed T2 cannot be rolled back",
      "No; it is only a Phantom Read and needs no rollback",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-locks-1": {
    options: [
      "The Lock Manager forbids holding more than one row lock per query",
      "Short lock durations guarantee deadlocks on every read",
      "Early lock release prevents Write-Ahead Logging from flushing undo records",
      "Releasing locks early lets other transactions modify items mid-transaction, causing non-serializable schedules",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-locks-2": {
    options: [
      "Granting incoming S-lock requests immediately while an X-lock writer waits behind active readers",
      "Holding X-locks until commit while readers wait for the writer",
      "Granting S-lock upgrades to X-locks in strict FIFO order",
      "Using row-level locks instead of table-level locks for scans",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-slock-1": {
    options: [
      "Both upgrades succeed concurrently and merge changes safely",
      "Deadlock",
      "T1 is automatically downgraded to READ UNCOMMITTED",
      "The Lock Manager merges T1 and T2 into a single transaction",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-slock-2": {
    options: [
      "Both Read(X) and Write(X)",
      "Only Write(X)",
      "Only Read(X)",
      "Read(X), Write(X), and Delete(X)",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-xlock-1": {
    options: [
      "Up to two lock-X holders, and zero lock-S holders",
      "At most one lock-X holder, and unlimited lock-S holders",
      "Zero lock-X holders while any lock-S waits, unlimited otherwise",
      "At most one lock-X holder, and zero lock-S holders",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-xlock-2": {
    options: [
      "Plain SELECT lets two sessions read the same balance and collide on upgrade/update; FOR UPDATE acquires an X-lock upfront",
      "FOR UPDATE bypasses transaction logging and writes directly to disk",
      "Plain SELECT locks the entire table, whereas FOR UPDATE skips locking",
      "FOR UPDATE automatically lowers isolation to READ UNCOMMITTED",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-2pl-1": {
    options: [
      "Basic 2PL is deadlock-free; Conservative 2PL is cascadeless",
      "Strict 2PL is deadlock-free; Basic 2PL is cascadeless",
      "Conservative (Static) 2PL is deadlock-free; Strict / Rigorous 2PL are cascadeless",
      "Rigorous 2PL is deadlock-free; Conservative 2PL is neither",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-2pl-2": {
    options: [
      "Ordering transactions by their BEGIN timestamps",
      "Ordering transactions strictly by their Lock Points",
      "Ordering transactions by the number of rows modified",
      "Ordering transactions by ascending transaction ID",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-dl-1": {
    options: [
      "T2 (the younger transaction) is wounded and aborts",
      "T1 (the older transaction) aborts immediately and restarts",
      "T1 waits until T2 commits because T2 held the lock first",
      "Neither aborts; both deadlock until a timeout fires",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-dl-2": {
    options: [
      "It grants the restarted transaction a permanent X-lock on every table",
      "It lets the transaction bypass the Lock Manager after its first rollback",
      "Its timestamp resets to infinity, forcing newer transactions to abort forever",
      "It grows relatively older until it is the oldest active transaction and cannot be killed or forced to die",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-to-1": {
    options: [
      "R1(X) succeeds and updates R-TS(X) to 10",
      "T1 is aborted because TS(T1) = 10 < W-TS(X) = 15",
      "R1(X) succeeds and leaves R-TS(X) unchanged at 12",
      "T1 waits until W-TS(X) drops below 10",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-to-2": {
    options: [
      "Basic TO stores timestamps in an append-only array that forbids reuse",
      "Smaller timestamps receive lower CPU priority from the scheduler",
      "Keeping the old timestamp would let the transaction perform blind writes",
      "Reusing the old timestamp would immediately fail the same TS < R-TS or TS < W-TS check again",
    ],
    correctOptionIndex: 3,
  },
  "qr-tx-mvcc-1": {
    options: [
      "Writers never block other writers on the same row",
      "It removes the need for Write-Ahead Logging and recovery",
      "Readers never block writers, and writers never block readers",
      "It stores updates in place with zero version overhead",
    ],
    correctOptionIndex: 2,
  },
  "qr-tx-mvcc-2": {
    options: [
      "Write Skew",
      "Dirty Read",
      "Non-Repeatable Read",
      "Cascading Rollback",
    ],
    correctOptionIndex: 0,
  },
  "qr-tx-recov-1": {
    options: [
      "REDO T1, REDO T2, UNDO T3",
      "Ignore T1, REDO T2, UNDO T3 (X → 10)",
      "Ignore T1, UNDO T2, REDO T3",
      "UNDO T1, Ignore T2, UNDO T3 (X → 25)",
    ],
    correctOptionIndex: 1,
  },
  "qr-tx-recov-2": {
    options: [
      "Dirty pages are compressed and need the log header to decompress",
      "The DBMS must lock the log file before allocating any B+ Tree page",
      "Readers on other sessions need the log to inspect uncommitted values",
      "If a crash happens after overwriting disk, the old value needed to undo the uncommitted write would be lost",
    ],
    correctOptionIndex: 3,
  },
  "qr-idx-1": {
    options: [
      "WHERE name = 'Asha'",
      "WHERE city = 'Pune'",
      "Both queries use the index equally well",
      "Neither query can use a composite index with a single predicate",
    ],
    correctOptionIndex: 0,
  },
  "qr-idx-2": {
    options: [
      "Hash indexes only support string columns, never numeric columns",
      "Hash indexes cannot be used with SELECT * projections",
      "Hash functions scatter adjacent values across unrelated buckets, making range scans impossible",
      "Hash indexes automatically disable themselves when values exceed 100",
    ],
    correctOptionIndex: 2,
  },
  "qr-cnc-1": {
    options: [
      "SQL syntax permits only one index per table to be declared as clustered",
      "A Clustered Index defines the physical storage order of rows on disk, which can only be ordered one way",
      "Clustered indexes can only be built on single-bit boolean columns",
      "Secondary indexes automatically convert into clustered indexes during VACUUM",
    ],
    correctOptionIndex: 1,
  },
  "qr-cnc-2": {
    options: [
      "Replace idx_dept with a Hash Index on salary",
      "Drop idx_dept so the optimizer caches a sequential scan in RAM",
      "Append ORDER BY salary DESC to force an index-only scan on idx_dept",
      "Convert it to a Covering Index: CREATE INDEX idx_dept_cov ON Emp(dept) INCLUDE (salary);",
    ],
    correctOptionIndex: 3,
  },
  "qr-bpt-1": {
    options: [
      "B+ Trees allow duplicate keys in root nodes while B-Trees forbid them globally",
      "B+ Trees never need node splits or rebalancing during INSERT",
      "B+ Trees omit data records from internal nodes (higher fanout, shorter tree) and link leaves for fast range scans",
      "B+ Trees guarantee O(1) lookups without traversing internal nodes",
    ],
    correctOptionIndex: 2,
  },
  "qr-bpt-2": {
    options: [
      "3 levels (200³ = 8,000,000)",
      "2 levels (200² = 40,000)",
      "4 levels (200⁴ = 1,600,000,000)",
      "23 levels (log₂(8,000,000) ≈ 23)",
    ],
    correctOptionIndex: 0,
  },
  "qr-opt-1": {
    options: [
      "EXPLAIN ANALYZE runs in read-only mode, while EXPLAIN executes the DELETE",
      "EXPLAIN only displays the estimated query plan; EXPLAIN ANALYZE actually executes the DELETE",
      "EXPLAIN refreshes table statistics first; EXPLAIN ANALYZE skips statistics",
      "EXPLAIN works only on SELECT statements; EXPLAIN ANALYZE only works on DDL",
    ],
    correctOptionIndex: 1,
  },
  "qr-opt-2": {
    options: [
      "DROP INDEX on all columns of the table",
      "VACUUM FULL <table_name>; to lock the table and disable Nested Loops",
      "ANALYZE <table_name>; to refresh table histograms and row statistics",
      "REINDEX DATABASE; to rebuild hash buckets",
    ],
    correctOptionIndex: 2,
  },
};
