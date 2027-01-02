import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_DBMS_1: Record<string, McqUpgrade> = {
  "qr-dbms-intro-1": {
    options: [
      "It automatically translates natural-language queries into optimized disk reads",
      "It compresses table rows with embedded headers inside every raw data block",
      "Its System Catalog stores schema definitions, types, constraints, and indexes",
      "It compiles application source code directly into binary file parsers at runtime",
    ],
    correctOptionIndex: 2,
  },
  "qr-dbms-intro-2": {
    options: [
      "Recovery / Transaction Manager using Write-Ahead Logging (WAL)",
      "Query Optimizer using cost-based histogram statistics",
      "Authorization Manager using role-based access control lists",
      "Buffer Pool Manager using LRU page eviction policies",
    ],
    correctOptionIndex: 0,
  },
  "qr-file-vs-dbms-1": {
    options: [
      "To let independent applications keep unsynchronized copies of the same entity",
      "To avoid enforcing Primary Key and UNIQUE constraints during bulk inserts",
      "Because relational algebra cannot join two tables without full tuple duplication",
      "Foreign Keys link tables, and indexes/materialized views trade space for speed",
    ],
    correctOptionIndex: 3,
  },
  "qr-file-vs-dbms-2": {
    options: [
      "Logical Data Independence via external views",
      "Atomicity via Write-Ahead Logging (WAL)",
      "Serializability via Two-Phase Locking (2PL)",
      "Domain enforcement via CHECK constraints",
    ],
    correctOptionIndex: 1,
  },
  "qr-dbms-arch-tier-1": {
    options: [
      "3-Tier is physical deployment (Client, App Server, DB Server); Three-Schema is logical abstraction (External, Conceptual, Internal)",
      "3-Tier defines SQL security roles; Three-Schema defines horizontal sharding across database nodes",
      "3-Tier is logical abstraction (External, Conceptual, Internal); Three-Schema is physical deployment (Client, App Server, DB Server)",
      "3-Tier applies only to NoSQL databases; Three-Schema applies only to relational databases",
    ],
    correctOptionIndex: 0,
  },
  "qr-dbms-arch-tier-2": {
    options: [
      "SQL joins and transactions cannot execute over TCP/IP sockets",
      "PostgreSQL rejects connections from clients that do not run a JVM",
      "Exposing the DB port leaks credentials and client sockets exhaust DB RAM",
      "Browsers cannot parse UTF-8 strings returned directly from a relational engine",
    ],
    correctOptionIndex: 2,
  },
  "qr-three-schema-1": {
    options: [
      "Conceptual Level is closest to storage; Internal Level is closest to end users",
      "External Level is closest to storage; Internal Level is closest to end users",
      "External Level is closest to storage; Conceptual Level is closest to end users",
      "Internal Level is closest to storage; External Level is closest to end users",
    ],
    correctOptionIndex: 3,
  },
  "qr-three-schema-2": {
    options: [
      "Zero or more Conceptual Schemas and exactly one External Schema",
      "Exactly one Conceptual Schema and zero or more External Schemas",
      "Exactly one Conceptual Schema and at most one External Schema",
      "One Conceptual Schema per table and one External Schema per disk page",
    ],
    correctOptionIndex: 1,
  },
  "qr-data-indep-1": {
    options: [
      "Physical changes always require dropping and recreating every user account",
      "Query optimizers ignore physical indexes whenever external views are queried",
      "Apps couple to logical schema names; physical layouts are hidden by the optimizer",
      "Relational databases lack any mapping mechanism between Conceptual and External levels",
    ],
    correctOptionIndex: 2,
  },
  "qr-data-indep-2": {
    options: [
      "Physical Data Independence",
      "Logical Data Independence",
      "View Independence",
      "Referential Independence",
    ],
    correctOptionIndex: 0,
  },
  "qr-data-models-1": {
    options: [
      "ER is Physical (Low-Level); Relational is Conceptual (High-Level)",
      "Both ER and Relational are Physical (Low-Level) storage models",
      "ER is Representational (Record-Based); Relational is Conceptual (High-Level)",
      "ER is Conceptual (High-Level); Relational is Representational (Record-Based)",
    ],
    correctOptionIndex: 3,
  },
  "qr-data-models-2": {
    options: [
      "Network -> Hierarchical -> Relational",
      "Hierarchical -> Network -> Relational",
      "Hierarchical -> Relational -> Network",
      "Relational -> Network -> Hierarchical",
    ],
    correctOptionIndex: 1,
  },
  "qr-rel-intro-1": {
    options: [
      "Through doubly linked physical disk-address chains between parent and child pages",
      "Through fixed-offset array indices maintained inside the OS inode table",
      "Through matching attribute values (Primary Key / Foreign Key) rather than physical pointers",
      "Through embedded nested JSON documents stored inside every tuple",
    ],
    correctOptionIndex: 2,
  },
  "qr-rel-intro-2": {
    options: [
      "Every relational operation takes relation(s) and returns a relation, allowing arbitrary nesting",
      "Every transaction must close all open cursors before acquiring a shared read lock",
      "Foreign keys must always reference a closed set of enumerated integer values",
      "Deleting a tuple automatically removes every table that shares an attribute name with it",
    ],
    correctOptionIndex: 0,
  },
  "qr-hier-1": {
    options: [
      "A directed cyclic graph where any record can link to any other record",
      "A flat set of unrelated tables linked solely by matching column names",
      "A DAG where every child record type must have at least two parent records",
      "A tree where every child record type can have at most one parent",
    ],
    correctOptionIndex: 3,
  },
  "qr-hier-2": {
    options: [
      "Child segments automatically convert into independent root records",
      "Children are cascade-deleted or deletion is blocked (no orphans allowed)",
      "Child segments remain in place with their parent pointer set to NULL",
      "The DBMS promotes the first child segment to replace the deleted parent",
    ],
    correctOptionIndex: 1,
  },
  "qr-network-1": {
    options: [
      "It let child records have multiple owners, supporting M:N without duplication",
      "It eliminated the need for schemas by adopting schema-on-read document storage",
      "It replaced all database pointers with declarative SQL SELECT queries",
      "It prevented child records from ever having a parent, simplifying orphan cleanup",
    ],
    correctOptionIndex: 0,
  },
  "qr-network-2": {
    options: [
      "CODASYL could not represent 1:N or M:N relationships between record types",
      "CODASYL banned indexing and forced linear scans for every primary-key lookup",
      "CODASYL allowed only a single user connection to read the database at a time",
      "Manual pointer navigation and poor physical data independence on link changes",
    ],
    correctOptionIndex: 3,
  },
  "qr-nosql-1": {
    options: [
      "Key-Value Store",
      "Document Store",
      "Graph Database",
      "Wide-Column Store",
    ],
    correctOptionIndex: 2,
  },
  "qr-nosql-2": {
    options: [
      "The database rejects reads unless a strict DDL schema file is compiled first",
      "Documents need no upfront schema; the app interprets fields on read",
      "Every document is forced into identical fixed-width columns when a query executes",
      "Indexes are rebuilt from scratch every time a SELECT statement runs",
    ],
    correctOptionIndex: 1,
  },
  "qr-er-entity-1": {
    options: [
      "Yes, both physical objects and abstract events with attributes qualify",
      "No, only tangible physical objects like Person or Car can be modeled as entities",
      "No, events must always be modeled as derived attributes on a physical entity",
      "Yes, but only if the event has no attributes of its own",
    ],
    correctOptionIndex: 0,
  },
  "qr-er-entity-2": {
    options: [
      "Make it an attribute whenever it participates in a 1:N relationship",
      "Make it a weak entity whenever employees have a foreign key to it",
      "If it has its own attributes or can exist with zero employees",
      "Always keep it as a composite attribute inside Employee to avoid extra tables",
    ],
    correctOptionIndex: 2,
  },
  "qr-er-es-1": {
    options: [
      "Entity Type is a weak entity; Entity Set is a strong entity",
      "Entity Type stores live rows; Entity Set defines the column constraints",
      "Entity Type refers to relationships; Entity Set refers only to attributes",
      "Entity Type is the schema; Entity Set is its current instances",
    ],
    correctOptionIndex: 3,
  },
  "qr-er-es-2": {
    options: [
      "Double rectangle",
      "Single rectangle",
      "Diamond",
      "Double oval",
    ],
    correctOptionIndex: 1,
  },
  "qr-er-attr-1": {
    options: [
      "Multi-valued attribute, Derived attribute, Key attribute",
      "Derived attribute, Multi-valued attribute, Composite attribute",
      "Composite attribute, Weak partial key, Foreign key attribute",
      "Key attribute, Multi-valued attribute, Derived attribute",
    ],
    correctOptionIndex: 0,
  },
  "qr-er-attr-2": {
    options: [
      "As a derived attribute on Employee",
      "As a unique key attribute on Project",
      "As a multi-valued attribute duplicated on both Employee and Project",
      "On the WORKS_ON M:N relationship connecting Employee and Project",
    ],
    correctOptionIndex: 3,
  },
  "qr-er-sc-1": {
    options: [
      "Moved into a separate child table linked by a foreign key",
      "Flattened into separate atomic columns: first_name, middle_name, last_name",
      "Concatenated into a single comma-delimited VARCHAR column",
      "Omitted from the relational schema and computed via a trigger",
    ],
    correctOptionIndex: 1,
  },
  "qr-er-sc-2": {
    options: [
      "Simple as (day, month, year) columns; Composite as a single DATE column",
      "Simple when nullable; Composite when declared NOT NULL",
      "Simple as a single DATE column; Composite as separate (day, month, year) sub-attributes",
      "Simple when indexed by a B+ tree; Composite when stored in a separate lookup table",
    ],
    correctOptionIndex: 2,
  },
  "qr-er-smv-1": {
    options: [
      "3 tables (Students, StudentPhones, StudentHobbies)",
      "1 table (Students with comma-separated columns)",
      "2 tables (Students and StudentMultiAttrs)",
      "5 tables (one table per simple or multi-valued attribute)",
    ],
    correctOptionIndex: 0,
  },
  "qr-er-smv-2": {
    options: [
      "VARCHAR columns cannot store numeric digit characters in SQL",
      "It violates 3NF solely due to transitive dependency on the primary key",
      "It breaks 1NF, FK/type checks, and forces substring scans",
      "It prevents creating any B+ tree index on the Student table's primary key",
    ],
    correctOptionIndex: 2,
  },
  "qr-er-der-1": {
    options: [
      "SQL forbids storing integer columns next to DATE columns",
      "A stored age column would violate First Normal Form (1NF)",
      "Derived columns automatically receive a UNIQUE constraint in every DBMS",
      "age goes stale yearly; dob is immutable and computes exact age",
    ],
    correctOptionIndex: 3,
  },
  "qr-er-der-2": {
    options: [
      "When order_total changes independently of its line items",
      "When summing many child rows hurts hot read endpoints",
      "When the table has fewer than 100 rows and is rarely read",
      "When SQL lacks aggregate functions like SUM() for numeric columns",
    ],
    correctOptionIndex: 1,
  },
  "qr-er-rel-1": {
    options: [
      "A relationship linking three distinct entity sets that must share identical primary keys",
      "A relationship that repeats once for every derived attribute on an entity",
      "The same entity participates in multiple roles (e.g., manager/subordinate)",
      "A relationship between a weak entity and an external view defined on itself",
    ],
    correctOptionIndex: 2,
  },
  "qr-er-rel-2": {
    options: [
      "One junction table Prescriptions(doctor_id, patient_id, med_id, ...)",
      "Adding patient_id and med_id directly as columns inside the Doctor table",
      "Splitting strictly into two separate tables without referencing all three keys together",
      "Creating one combined table merging all attributes of Doctor, Patient, and Medicine",
    ],
    correctOptionIndex: 0,
  },
  "qr-er-card-1": {
    options: [
      "The Publisher table (the 1 side) gets book_id",
      "Neither table gets a foreign key; a third junction table is mandatory",
      "Both Publisher and Book must store each other's primary key",
      "The Book table (the N side) gets publisher_id as a Foreign Key",
    ],
    correctOptionIndex: 3,
  },
  "qr-er-card-2": {
    options: [
      "Add a NOT NULL constraint on the Foreign Key column in Table B",
      "Add a UNIQUE constraint on the Foreign Key column in Table B",
      "Add a CHECK constraint requiring Table B's FK to be greater than zero",
      "Add ON DELETE CASCADE to the Foreign Key definition in Table B",
    ],
    correctOptionIndex: 1,
  },
  "qr-er-part-1": {
    options: [
      "Add NOT NULL to the Foreign Key column in the N-side table",
      "Add UNIQUE to the Foreign Key column in the N-side table",
      "Add DEFAULT NULL to the Primary Key column in the 1-side table",
      "Add ON DELETE SET NULL to the Foreign Key in the N-side table",
    ],
    correctOptionIndex: 0,
  },
  "qr-er-part-2": {
    options: [
      "Partial Participation and at-most-one cardinality",
      "Total Participation and unbounded (many) cardinality",
      "Total Participation (min = 1) and at-most-one cardinality (max = 1)",
      "Partial Participation and mandatory multi-valued attribute",
    ],
    correctOptionIndex: 2,
  },
  "qr-er-weak-1": {
    options: [
      "Yes, as long as its partial key is globally unique",
      "No, it requires Total Participation in its identifying relationship",
      "Yes, whenever its owner entity has Partial Participation",
      "No, unless the weak entity uses a composite primary key",
    ],
    correctOptionIndex: 1,
  },
  "qr-er-weak-2": {
    options: [
      "Only room_no",
      "Only building_id",
      "A mandatory newly invented surrogate column weak_uuid",
      "The composite key (building_id, room_no)",
    ],
    correctOptionIndex: 3,
  },
  "qr-er-strong-1": {
    options: [
      "A Strong Entity has enough attributes to form its own Primary Key; a Weak Entity borrows its Owner's key",
      "A Strong Entity cannot have multi-valued attributes; a Weak Entity always has at least one",
      "A Strong Entity must have Total Participation; a Weak Entity always has Partial Participation",
      "A Strong Entity represents physical objects; a Weak Entity represents abstract events",
    ],
    correctOptionIndex: 0,
  },
  "qr-er-strong-2": {
    options: [
      "Yes, Total Participation is reserved exclusively for Weak Entities",
      "Yes, otherwise it would violate Entity Integrity during inserts",
      "No, a Strong Entity can have either Partial or Total participation",
      "No, a Strong Entity must always have Total Participation in every relationship",
    ],
    correctOptionIndex: 2,
  },
  "qr-er-diag-1": {
    options: [
      "3 tables",
      "6 tables",
      "5 tables",
      "4 tables",
    ],
    correctOptionIndex: 3,
  },
  "qr-er-diag-2": {
    options: [
      "Chen omits relationship names; Crow's Foot draws diamonds for every foreign key",
      "Chen uses ovals/diamonds; Crow's Foot uses boxes and |, O, < line prongs",
      "Chen is only for NoSQL schemas; Crow's Foot is only for relational schemas",
      "Chen supports weak entities; Crow's Foot cannot represent 1:N or optional participation",
    ],
    correctOptionIndex: 1,
  },
  "qr-rel-rel-1": {
    options: [
      "Degree = 250, Cardinality = 6",
      "Degree = 6, Cardinality = 1500",
      "Degree = 6, Cardinality = 250",
      "Degree = 5, Cardinality = 250",
    ],
    correctOptionIndex: 2,
  },
  "qr-rel-rel-2": {
    options: [
      "SQL allows duplicate rows (without PK/UNIQUE) and keeps column order",
      "SQL tables forbid NULL values everywhere, whereas mathematical relations require them",
      "SQL tables forbid foreign keys, whereas mathematical relations enforce them natively",
      "SQL tables cannot have more than one candidate key, whereas mathematical relations can",
    ],
    correctOptionIndex: 0,
  },
  "qr-rel-tuple-1": {
    options: [
      "Tuples t1 and t2 are duplicates across every column in the entire relation",
      "Attributes A and B are guaranteed to form a Candidate Key for the relation",
      "Tuple t1 contains the attributes of t2 ordered alphabetically from A to B",
      "Tuples t1 and t2 share the exact same values for attributes A and B",
    ],
    correctOptionIndex: 3,
  },
  "qr-rel-tuple-2": {
    options: [
      "Yes, SQL mandates strict FIFO physical storage order for all heap tables",
      "No, relations are unordered sets and only ORDER BY guarantees output row order",
      "Yes, whenever the table defines a Primary Key without an explicit index",
      "No, SELECT * always returns rows sorted in descending insertion order",
    ],
    correctOptionIndex: 1,
  },
  "qr-rel-attr-1": {
    options: [
      "Prime: {A, B, C}; Non-Prime: {D}",
      "Prime: {B}; Non-Prime: {A, C, D}",
      "Prime: {A, B}; Non-Prime: {C, D}",
      "Prime: {A, B, C, D}; Non-Prime: {}",
    ],
    correctOptionIndex: 0,
  },
  "qr-rel-attr-2": {
    options: [
      "Composite attributes become JSON arrays; multi-valued attributes are dropped",
      "Both remain nested inside the same column as structured tuples",
      "Composite flatten to atomic columns; multi-valued become separate tables",
      "Composite move to separate tables; multi-valued flatten into fixed NULL-padded columns",
    ],
    correctOptionIndex: 2,
  },
  "qr-rel-dom-1": {
    options: [
      "A Domain automatically builds a clustered B+ tree index on the column",
      "A Domain allows a single cell to hold multiple distinct data types at once",
      "A Domain guarantees values are unique across every row in the table",
      "It pairs a base type with semantic format or range limits",
    ],
    correctOptionIndex: 3,
  },
  "qr-rel-dom-2": {
    options: [
      "Entity Integrity Constraint",
      "Domain Constraint",
      "Referential Integrity Constraint",
      "Key Uniqueness Constraint",
    ],
    correctOptionIndex: 1,
  },
  "qr-key-super-1": {
    options: [
      "6",
      "16",
      "8",
      "32",
    ],
    correctOptionIndex: 2,
  },
  "qr-key-super-2": {
    options: [
      "Yes, any superset of a unique key stays unique",
      "No, because name is not unique by itself",
      "No, a Super Key cannot contain more than one attribute",
      "Yes, and it is also automatically a Candidate Key",
    ],
    correctOptionIndex: 0,
  },
  "qr-key-cand-1": {
    options: [
      "Atomicity and Consistency",
      "Uniqueness and Sequential Ordering",
      "Non-nullability and Single-Column Width",
      "Uniqueness and Minimality",
    ],
    correctOptionIndex: 3,
  },
  "qr-key-cand-2": {
    options: [
      "There is no Candidate Key",
      "The entire attribute set {A, B, C}",
      "Each individual attribute {A}, {B}, and {C}",
      "The empty set {}",
    ],
    correctOptionIndex: 1,
  },
  "qr-key-pk-1": {
    options: [
      "Rejected with a NOT NULL / Entity Integrity violation",
      "Accepted because only a must be non-null in a composite Primary Key",
      "Accepted as long as no other row has (1, NULL)",
      "Accepted after coercing NULL to 0 or an empty string",
    ],
    correctOptionIndex: 0,
  },
  "qr-key-pk-2": {
    options: [
      "Natural keys cannot be indexed by B+ trees in relational databases",
      "Integer keys automatically enforce Referential Integrity without foreign keys",
      "Fixed 4-8 byte width, B+ tree locality, and immutability",
      "SQL prohibits VARCHAR columns from serving as a Primary Key",
    ],
    correctOptionIndex: 2,
  },
  "qr-key-alt-1": {
    options: [
      "1 Primary Key and 4 Alternate Keys",
      "2 Primary Keys and 2 Alternate Keys",
      "4 Primary Keys and 0 Alternate Keys",
      "1 Primary Key and 3 Alternate Keys",
    ],
    correctOptionIndex: 3,
  },
  "qr-key-alt-2": {
    options: [
      "CHECK",
      "UNIQUE",
      "REFERENCES",
      "DEFAULT",
    ],
    correctOptionIndex: 1,
  },
  "qr-key-fk-1": {
    options: [
      "Yes, both unique and non-null just like a Primary Key",
      "It must be unique, though NULL values are allowed",
      "No; it allows duplicates and NULLs by default",
      "It must be non-null, though duplicate values are allowed",
    ],
    correctOptionIndex: 2,
  },
  "qr-key-fk-2": {
    options: [
      "Yes, this is a Self-Referencing Foreign Key (e.g., manager_id referencing emp_id)",
      "No, foreign keys must reference a different table to prevent circular locks",
      "No, unless the database disables Referential Integrity checks",
      "Yes, but only when the referenced column is nullable and non-unique",
    ],
    correctOptionIndex: 0,
  },
  "qr-key-comp-1": {
    options: [
      "No, Candidate Keys must always consist of a single attribute",
      "Yes, every Composite Key is automatically a Candidate Key",
      "No, all Composite Keys are strictly non-minimal Super Keys",
      "Yes, if every attribute is required for uniqueness",
    ],
    correctOptionIndex: 3,
  },
  "qr-key-comp-2": {
    options: [
      "SQL executes WHERE clauses strictly in the textual order columns appear in CREATE TABLE",
      "B+ tree leftmost prefix rule favors student_id-first lookups over course_id-only",
      "Composite keys only enforce uniqueness on the first column listed",
      "The second column in a Primary Key is excluded from disk storage inside leaf pages",
    ],
    correctOptionIndex: 1,
  },
  "qr-rel-cons-1": {
    options: [
      "Entity Integrity forbids NULL in PKs; Referential Integrity checks non-null FKs",
      "Entity Integrity validates column data types; Referential Integrity forbids duplicate rows in a table",
      "Entity Integrity requires non-null FKs to match a parent key; Referential Integrity forbids NULL in any PK column",
      "Entity Integrity prevents parent deletions; Referential Integrity enforces CHECK predicates on inserts",
    ],
    correctOptionIndex: 0,
  },
  "qr-rel-cons-2": {
    options: [
      "It fails with a CHECK constraint violation",
      "It fails with a NOT NULL constraint violation",
      "It succeeds because SQL CHECK treats UNKNOWN as passing",
      "It coerces NULL to 18 using the constraint bound",
    ],
    correctOptionIndex: 2,
  },
  "qr-rel-ref-1": {
    options: [
      "Only INSERT into Parent",
      "Only DELETE from Child",
      "Both DELETE from Parent and INSERT into Child",
      "Both INSERT into Parent and DELETE from Child",
    ],
    correctOptionIndex: 3,
  },
  "qr-rel-ref-2": {
    options: [
      "When child rows are ephemeral caches that should disappear whenever a parent is deleted",
      "When child rows hold independent historical or audit value that must not vanish silently",
      "When the child table uses a self-referencing foreign key",
      "When the parent table has no Primary Key constraint defined",
    ],
    correctOptionIndex: 1,
  },
  "qr-ra-sel-1": {
    options: [
      "SELECT",
      "HAVING",
      "WHERE",
      "FROM",
    ],
    correctOptionIndex: 2,
  },
  "qr-ra-sel-2": {
    options: [
      "5 (unchanged)",
      "4 (one fewer because A is filtered)",
      "100",
      "Depends on how many rows satisfy A > 10",
    ],
    correctOptionIndex: 0,
  },
  "qr-ra-proj-1": {
    options: [
      "3 rows: (5), (5), and (7)",
      "1 row: (5)",
      "3 rows: (1, 5), (2, 5), and (3, 7)",
      "2 rows: (5) and (7)",
    ],
    correctOptionIndex: 3,
  },
  "qr-ra-proj-2": {
    options: [
      "Valid only when B ⊆ A, and it equals π_B(R)",
      "Valid only when A ⊆ B, and it equals π_A(R)",
      "Valid for any A and B, and it equals π_{A ∪ B}(R)",
      "Valid only when A ∩ B = ∅, and it equals π_A(R)",
    ],
    correctOptionIndex: 1,
  },
  "qr-ra-union-1": {
    options: [
      "Same degree and compatible domains for each column",
      "Identical row counts and identical column names",
      "Same degree and identical Primary Key constraints on every column",
      "Matching attribute names in any order and at least one shared tuple",
    ],
    correctOptionIndex: 0,
  },
  "qr-ra-union-2": {
    options: [
      "Minimum = 8; Maximum = 20",
      "Minimum = 0; Maximum = 12",
      "Minimum = 12; Maximum = 20",
      "Minimum = 12; Maximum = 96",
    ],
    correctOptionIndex: 2,
  },
};
