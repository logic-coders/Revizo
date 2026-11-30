import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_FOUNDATIONS_ER_REL_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-fundamentals",
    title: "1. Database Fundamentals & Architectures",
    moduleId: "dbms-mod-foundations",
    moduleTitle: "Module 1 · Database Fundamentals",
    summary:
      "Core DBMS principles, file-system limitations, client-server & 3-schema architectures, data independence, and classical to NoSQL data models.",
    concepts: [
      {
        id: "dbms-intro",
        title: "Introduction to DBMS",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Concepts",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Database Management System (DBMS)** is specialized system software that creates, stores, retrieves, updates, and administers an organized collection of interrelated data (**database**) while enforcing consistency, concurrency, and security.",
        whyItExists:
          "Applications need a shared, reliable layer to persist structured data across crashes and simultaneous users without every program re-implementing storage layouts, locking, and recovery logic.",
        howItWorks:
          "- **Data Definition Language (DDL)**: Declares schemas, tables, data types, and integrity constraints in the system catalog.\n\n- **Data Manipulation Language (DML)**: Executes `SELECT`, `INSERT`, `UPDATE`, and `DELETE` operations through a declarative query processor.\n\n- **Storage & Transaction Engine**: Maps logical requests to disk pages via buffer pools, B+ tree indexes, Write-Ahead Logging (WAL), and lock/MVCC managers.",
        keyDetails: [
          "**Self-Describing Catalog**: A DBMS stores metadata (table schemas, types, constraints, statistics) alongside user data.",
          "**ACID Guarantees**: Transactions execute atomically and durably even under concurrent access or power failures.",
          "**Declarative Abstraction**: Users specify *what* data they want in SQL, while the query optimizer chooses *how* to fetch it."
        ],
        workedExample: {
          title: "University Course Registration Portal",
          scenario:
            "Two students simultaneously attempt to enroll in the last remaining seat of course `CS-301` (capacity 60, enrolled 59).",
          expectedOutcome:
            "The DBMS serializes updates via row-level locks or MVCC, commits Student A (`enrolled = 60`), and rejects Student B via a `CHECK (enrolled <= capacity)` constraint."
        },
        visual: {
          title: "DBMS Internal Subsystems Pipeline",
          caption: "Requests flow from applications through query compilation down to transactional disk storage.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "apps",
                title: "Users & Applications",
                items: ["SQL Queries (DML)", "Schema Definitions (DDL)"],
                tone: "accent",
              },
              {
                id: "qp",
                title: "Query Processor",
                items: ["Parser & Validator", "Cost-Based Optimizer", "Execution Engine"],
                tone: "success",
              },
              {
                id: "tm",
                title: "Storage & Transaction Manager",
                items: ["Buffer Pool & B+ Trees", "Lock / MVCC Manager", "Write-Ahead Log (WAL)"],
                tone: "warn",
              },
            ],
            links: [
              { from: "apps", to: "qp", label: "SQL Request" },
              { from: "qp", to: "tm", label: "Execution Plan" },
            ],
          },
          components: [
            { label: "Query Processor", desc: "Parses SQL, validates against catalog metadata, and picks the lowest-cost physical plan." },
            { label: "Transaction Manager", desc: "Guarantees Atomicity, Consistency, Isolation, and Durability across concurrent sessions." },
          ],
          walkthroughSteps: [
            "An application submits `UPDATE courses SET enrolled = enrolled + 1 WHERE code = 'CS-301'`.",
            "The Query Processor verifies `CS-301` and `enrolled` types in the Data Dictionary and builds an index-seek plan.",
            "The Storage Manager acquires an exclusive row lock, logs the before/after image to WAL, updates the buffer page, and enforces `CHECK` constraints."
          ],
        },
        examples: [
          {
            title: "Defining and Querying a Managed Table",
            description: "DDL creates schema constraints while DML manipulates records safely.",
            language: "sql",
            code: `CREATE TABLE courses (
  code VARCHAR(10) PRIMARY KEY,
  enrolled INT NOT NULL CHECK (enrolled <= 60)
);

INSERT INTO courses VALUES ('CS-301', 59);
UPDATE courses SET enrolled = enrolled + 1 WHERE code = 'CS-301';`,
            output: `UPDATE 1 (enrolled is now 60; a second +1 fails CHECK constraint)`
          }
        ],
        complexity: {
          notes: "Query latency depends on access path: $O(\\log_B N)$ disk I/Os via B+ tree index vs $O(N)$ full table scan."
        },
        prosCons: {
          advantages: [
            "Centralized integrity enforcement, crash recovery, and multi-user concurrency control",
            "Role-based access control (RBAC) and standardized declarative SQL interface"
          ],
          disadvantages: [
            "Higher memory, CPU, and licensing/operational overhead than simple flat files",
            "Requires upfront schema design and periodic DBA tuning"
          ],
          useCases: [
            "Banking ledgers, airline reservations, university ERPs, and e-commerce order systems"
          ]
        },
        examPoints: [
          "Metadata (data about data) lives in the **System Catalog / Data Dictionary**, making a DBMS self-describing.",
          "DML comes in two flavors: **Procedural** (e.g., Relational Algebra) and **Non-Procedural / Declarative** (e.g., SQL).",
          "A database is the *collection of data*; the DBMS is the *software system* managing it."
        ],
        relatedConceptIds: ["dbms-file-vs-dbms", "dbms-architecture", "dbms-three-schema"],
        quickRevision: [
          {
            id: "qr-dbms-intro-1",
            type: "Conceptual",
            question: "What makes a DBMS 'self-describing' compared to raw OS files?",
            answer: "Its **System Catalog (Data Dictionary)** stores table definitions, data types, constraints, and indexes internally.",
            explanation: "In flat files, applications must hardcode byte offsets and field formats; in a DBMS, the engine reads schema metadata dynamically from the catalog."
          },
          {
            id: "qr-dbms-intro-2",
            type: "Technical",
            question: "Which DBMS subsystem ensures that a committed transfer survives a sudden power outage?",
            answer: "The **Recovery / Transaction Manager** using **Write-Ahead Logging (WAL)**.",
            explanation: "WAL flushes log records to durable non-volatile storage before acknowledging `COMMIT`, allowing Redo/Undo recovery after restarts."
          }
        ]
      },
      {
        id: "dbms-file-vs-dbms",
        title: "File System vs DBMS",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Concepts",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "Comparing **Traditional File Processing Systems** (where application programs read/write OS flat files directly) against a **DBMS** (which centralizes storage, concurrency, integrity, and recovery behind a unified engine).",
        whyItExists:
          "Understanding why organizations migrated away from isolated COBOL/C flat-file programs clarifies the core problems—redundancy, update anomalies, and concurrency corruption—that every DBMS feature solves.",
        howItWorks:
          "- **File System Approach**: Separate departments maintain independent files (`students.csv`, `library.dat`). Each program embeds file paths, record offsets, and manual file-level locks.\n\n- **DBMS Approach**: All departments share normalized relations under a single schema. Indexes speed lookups, row locks/MVCC isolate concurrent writers, and WAL prevents half-written corrupt records.",
        keyDetails: [
          "**Data Redundancy & Inconsistency**: Duplicating a student's address across three department files causes stale mismatches when only one file is updated.",
          "**Program-Data Dependence**: Adding a new field in a flat file breaks every binary reading fixed byte offsets.",
          "**Atomicity & Concurrency**: OS file systems lack multi-record transaction rollback and fine-grained row isolation."
        ],
        workedExample: {
          title: "Address Update Across Campus Records",
          scenario:
            "Student `S104` changes her hostel room from `B-12` to `C-04`. In a file system, `Hostel.txt`, `Library.txt`, and `Exam.txt` each store her room independently.",
          expectedOutcome:
            "If `Exam.txt` fails to update due to a crash, the file system enters an inconsistent state. In a DBMS, `room` is stored once in `Students` and updated atomically."
        },
        visual: {
          title: "File System Redundancy vs Normalized DBMS Storage",
          caption: "Eliminating duplicate copies across department files prevents update anomalies.",
          spec: {
            kind: "table-transform",
            beforeTitle: "File System: Isolated Department Files (Redundant)",
            beforeHeaders: ["File", "StudentID", "Name", "Room (Duplicated!)"],
            beforeRows: [
              ["Hostel.txt", "S104", "Meera", "C-04 (Updated)"],
              ["Library.txt", "S104", "Meera", "B-12 (Stale!)"],
              ["Exam.txt", "S104", "Meera", "B-12 (Stale!)"],
            ],
            afterTitle: "DBMS: Single Source of Truth + Foreign Keys",
            afterTables: [
              {
                name: "Students (PK: StudentID)",
                headers: ["StudentID", "Name", "Room"],
                rows: [["S104", "Meera", "C-04"]],
              },
              {
                name: "LibraryLoans (FK: StudentID)",
                headers: ["LoanID", "StudentID", "BookID"],
                rows: [["L88", "S104", "BK-209"]],
              },
            ],
          },
          components: [
            { label: "Isolated Flat Files", desc: "Repeat `Name` and `Room` per department, drifting out of sync on partial updates." },
            { label: "Normalized DBMS Tables", desc: "Store `Room` once in `Students`; `LibraryLoans` references `StudentID` via FK." },
          ],
          walkthroughSteps: [
            "In flat files, updating `Hostel.txt` leaves `Library.txt` and `Exam.txt` holding stale room `B-12`.",
            "In a DBMS, `Room` lives exclusively in `Students` while other tables hold only `StudentID`.",
            "A single `UPDATE Students SET room = 'C-04' WHERE student_id = 'S104'` keeps every department consistent."
          ],
        },
        comparisonTable: {
          title: "File System vs DBMS Comparison",
          headers: ["Dimension", "Traditional File System", "DBMS"],
          rows: [
            ["Redundancy", "High; uncontrolled duplication", "Controlled via normalization"],
            ["Data Independence", "Low; code tied to record layout", "High; Physical & Logical independence"],
            ["Concurrency Control", "Coarse file locks or race conditions", "Row-level locking / MVCC"],
            ["Crash Recovery", "Manual backups; partial writes corrupt", "Automatic WAL Redo/Undo"],
            ["Security", "OS file-level permissions only", "Table, column, row, and view RBAC"],
          ],
        },
        examples: [
          {
            title: "Atomic Multi-Step Operation Unavailable in Plain Files",
            description: "DBMS wraps debit and credit inside an all-or-nothing transaction.",
            language: "sql",
            code: `BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE acct_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE acct_id = 2;
COMMIT;`,
            output: `COMMIT (both updates succeed together or both roll back on crash)`
          }
        ],
        complexity: {
          notes: "File scans are $O(N)$ sequentially; DBMS B+ tree lookups reduce point queries to $O(\\log N)$ at the cost of index maintenance on writes."
        },
        prosCons: {
          advantages: [
            "DBMS eliminates update anomalies, enforces constraints declaratively, and supports ad-hoc SQL queries"
          ],
          disadvantages: [
            "Plain files remain faster and simpler for single-user static assets, logs, or tiny embedded configs"
          ],
          useCases: [
            "Choose a DBMS for multi-user transactional data; choose OS files for blobs, media, and append-only logs"
          ]
        },
        examPoints: [
          "Top exam trap: A DBMS reduces redundancy to **controlled redundancy** (e.g., Foreign Keys still repeat key IDs), not zero redundancy.",
          "File systems suffer from **Data Isolation**: writing a new report across two separate file formats requires custom parsing code."
        ],
        relatedConceptIds: ["dbms-intro", "dbms-data-independence", "dbms-three-schema"],
        quickRevision: [
          {
            id: "qr-file-vs-dbms-1",
            type: "Comparison",
            question: "Why does a DBMS allow *controlled* redundancy instead of eliminating all duplicate values?",
            answer: "Foreign Keys duplicate Primary Key values across tables to link relations, and denormalized indexes/materialized views trade space for query speed.",
            explanation: "Unlike uncontrolled file duplication, DBMS-managed redundancy is tracked via integrity constraints or automated index maintenance."
          },
          {
            id: "qr-file-vs-dbms-2",
            type: "Scenario",
            question: "A legacy C program crashes halfway while rewriting a fixed-width `.dat` customer file. What DBMS feature prevents this corruption?",
            answer: "**Atomicity via Write-Ahead Logging (WAL)**.",
            explanation: "A DBMS logs undo/redo records before modifying data pages, rolling back incomplete transactions automatically on restart."
          }
        ]
      },
      {
        id: "dbms-architecture",
        title: "DBMS Architecture",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Architecture",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**DBMS Architecture** defines how clients, application logic, and the database server are physically partitioned across tiers—most commonly **1-Tier**, **2-Tier**, and **3-Tier** architectures.",
        whyItExists:
          "Deploying a single-user embedded database differs drastically from serving thousands of concurrent web users; choosing the right tier isolates business rules, secures credentials, and scales connection pools.",
        howItWorks:
          "- **1-Tier Architecture**: User interacts directly with the DBMS on the same machine (e.g., SQLite or local DBA console). Zero network hop, minimal isolation.\n\n- **2-Tier Architecture**: Client applications communicate directly with the DBMS server via ODBC/JDBC drivers (`Client -> DB Server`). Works for internal desktop tools but exposes DB endpoints and struggles with thousands of open sockets.\n\n- **3-Tier Architecture**: Inserts an **Application Server** (`Presentation Tier -> Application/Business Tier -> Database Tier`). Clients send HTTP/REST calls to the app server, which enforces auth, caches hot reads, and multiplexes connection pools to the DBMS.",
        keyDetails: [
          "**1-Tier**: Best for local development, mobile embedded storage (SQLite), and DBA administration.",
          "**2-Tier**: Fat client holds UI + business logic; tight coupling to DB schema.",
          "**3-Tier**: Standard web/cloud architecture; thin browser client never opens a direct TCP socket to the database."
        ],
        workedExample: {
          title: "E-Commerce Checkout Under 3-Tier Architecture",
          scenario:
            "5,000 mobile shoppers click 'Place Order' simultaneously during a flash sale.",
          expectedOutcome:
            "Web/App servers terminate TLS, validate cart rules, and funnel requests through a bounded 100-connection pool (e.g., PgBouncer) into PostgreSQL without exhausting DB memory."
        },
        visual: {
          title: "2-Tier vs 3-Tier DBMS Deployment Architecture",
          caption: "Adding an Application Server tier decouples clients from direct database connections and pools sockets.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "t1",
                title: "Presentation Tier",
                subtitle: "Browser / Mobile UI",
                items: ["Renders HTML/JSON", "Zero SQL / DB creds"],
                tone: "accent",
              },
              {
                id: "t2",
                title: "Application Tier",
                subtitle: "API & Business Logic",
                items: ["Auth & Validation", "Connection Pooling", "Redis Cache"],
                tone: "success",
              },
              {
                id: "t3",
                title: "Database Tier",
                subtitle: "RDBMS Server",
                items: ["Query Execution", "ACID Storage Engine"],
                tone: "warn",
              },
            ],
            links: [
              { from: "t1", to: "t2", label: "HTTPS / REST", bidirectional: true },
              { from: "t2", to: "t3", label: "Pooled JDBC / TCP", bidirectional: true },
            ],
          },
          components: [
            { label: "Presentation Tier", desc: "Thin client UI that never sees database credentials or raw SQL." },
            { label: "Application Tier", desc: "Stateless servers scaling horizontally while reusing pooled DB connections." },
            { label: "Database Tier", desc: "Authoritative persistent store isolated inside a private subnet." },
          ],
          walkthroughSteps: [
            "User submits a checkout request over HTTPS to the Presentation-to-Application boundary.",
            "The Application Server verifies JWT auth, computes discounts, and borrows an idle connection from the DB pool.",
            "The Database Tier executes the ACID order transaction and returns the committed order ID upward."
          ],
        },
        comparisonTable: {
          title: "1-Tier vs 2-Tier vs 3-Tier DBMS Architecture",
          headers: ["Tier Model", "Data Flow", "Security & Scalability", "Typical Example"],
          rows: [
            ["1-Tier", "User -> Local DBMS", "Single user; no network overhead", "SQLite in mobile app / local MySQL CLI"],
            ["2-Tier", "Client (ODBC/JDBC) -> DB Server", "Moderate; direct DB port exposed", "Internal university admin desktop tool"],
            ["3-Tier", "Client -> App Server -> DB Server", "High; pooled connections + hidden DB", "Modern web/microservices SaaS"],
          ],
        },
        examples: [
          {
            title: "3-Tier Parameterized Query via Application Server",
            description: "App tier binds user input safely instead of letting browsers send raw SQL.",
            language: "sql",
            code: `-- Executed by App Server over pooled connection ($1 bound safely)
SELECT order_id, total_amount, status
FROM orders
WHERE user_id = $1
ORDER BY created_at DESC
LIMIT 10;`,
            output: `Returns 10 recent orders as JSON via App Server to Presentation UI`
          }
        ],
        complexity: {
          notes: "Each extra network tier adds ~$0.5\\text{–}5\\text{ ms}$ LAN latency, offset by connection pooling saving costly TCP+TLS handshakes per query."
        },
        prosCons: {
          advantages: [
            "3-Tier protects the database behind a private network and scales stateless app servers independently"
          ],
          disadvantages: [
            "More infrastructure components to deploy, monitor, and debug than 1-Tier or 2-Tier setups"
          ],
          useCases: [
            "1-Tier for embedded/offline apps; 2-Tier for LAN tools; 3-Tier for public web and mobile backends"
          ]
        },
        examPoints: [
          "Do not confuse **3-Tier Architecture** (physical deployment: Client / App Server / DB Server) with **Three-Schema Architecture** (logical abstraction: External / Conceptual / Internal).",
          "In 2-Tier architecture, clients talk directly to the DBMS via **API standards like ODBC or JDBC**."
        ],
        relatedConceptIds: ["dbms-three-schema", "dbms-intro", "dbms-data-independence"],
        quickRevision: [
          {
            id: "qr-dbms-arch-tier-1",
            type: "Comparison",
            question: "How does **3-Tier Architecture** differ from **Three-Schema Architecture**?",
            answer: "3-Tier is a *physical/deployment* separation (Client, App Server, DB Server), whereas Three-Schema is a *logical data-abstraction* separation (External, Conceptual, Internal).",
            explanation: "A single DBMS server sitting in the 3rd tier of a 3-Tier web stack internally implements all three levels of the ANSI/SPARC Three-Schema architecture."
          },
          {
            id: "qr-dbms-arch-tier-2",
            type: "Scenario",
            question: "Why do high-traffic web apps avoid 2-Tier direct browser-to-PostgreSQL connections?",
            answer: "Exposing the DB port leaks credentials/attack surface and causes thousands of client sockets to exhaust DB RAM.",
            explanation: "A middle Application Tier enforces authentication, prevents arbitrary SQL injection, and multiplexes requests over a small connection pool."
          }
        ]
      },
      {
        id: "dbms-three-schema",
        title: "Three-Schema Architecture",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Architecture",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "The **ANSI/SPARC Three-Schema Architecture** separates a database system into three abstraction layers—**External (View) Level**, **Conceptual (Logical) Level**, and **Internal (Physical) Level**—to insulate user applications from physical storage details.",
        whyItExists:
          "Without schema separation, moving data to a faster index or splitting a table would break every user report and application query across an organization.",
        howItWorks:
          "- **External Level (View Schema)**: Multiple customized user views hiding sensitive or irrelevant columns (e.g., an advisor view omits student billing cards).\n\n- **Conceptual Level (Logical Schema)**: One unified description of all entities, attributes, relationships, and integrity constraints across the enterprise.\n\n- **Internal Level (Physical Schema)**: Describes low-level disk storage: heap files, B+ tree pages, hash buckets, compression, and byte offsets.\n\n- **Mappings**: The DBMS translates requests from External -> Conceptual -> Internal using catalog mappings.",
        keyDetails: [
          "**Multiplicity**: Many External Views, exactly **one** Conceptual Schema, and **one** Internal Schema per database.",
          "**Only Internal Data is Physically Stored**: External and Conceptual levels are metadata abstractions mapped at query time.",
          "**Foundation for Data Independence**: The two mapping boundaries directly enable Logical and Physical Data Independence."
        ],
        workedExample: {
          title: "Hospital Patient Database Views",
          scenario:
            "A hospital stores `Patients(patient_id, name, ssn, diagnosis, room_no)` inside a 10 GB B+ tree file.",
          expectedOutcome:
            "The Reception View exposes `(patient_id, name, room_no)`, the Doctor View exposes `(patient_id, name, diagnosis)`, the Conceptual Schema defines all 5 attributes + PK, and the Internal Schema specifies page size and B+ tree index on `patient_id`."
        },
        visual: {
          title: "ANSI/SPARC Three-Schema Architecture",
          caption: "Many External Views map onto one Conceptual Schema, which maps onto one Internal Physical Schema.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "ext",
                title: "External Level (View 1: Reception | View 2: Doctor)",
                subtitle: "Customized user subsets & security masking",
                items: ["Reception: (patient_id, name, room_no)", "Doctor: (patient_id, name, diagnosis)"],
                tone: "accent",
              },
              {
                id: "con",
                title: "Conceptual Level (Global Logical Schema)",
                subtitle: "Single unified relational design",
                items: ["Patients(patient_id PK, name, ssn, diagnosis, room_no)"],
                tone: "success",
              },
              {
                id: "int",
                title: "Internal Level (Physical Storage Schema)",
                subtitle: "Actual disk pages & access structures",
                items: ["8 KB Heap Pages + Clustered B+ Tree on patient_id"],
                tone: "warn",
              },
            ],
            links: [
              { from: "ext", to: "con", label: "External / Conceptual Mapping", bidirectional: true },
              { from: "con", to: "int", label: "Conceptual / Internal Mapping", bidirectional: true },
            ],
          },
          components: [
            { label: "External / Conceptual Mapping", desc: "Translates view queries into global table operations (Logical Independence)." },
            { label: "Conceptual / Internal Mapping", desc: "Resolves table columns onto disk pages and indexes (Physical Independence)." },
          ],
          walkthroughSteps: [
            "A receptionist queries `SELECT name, room_no FROM v_reception` at the External Level.",
            "The DBMS rewrites `v_reception` against the Conceptual `Patients` table, omitting `ssn` and `diagnosis`.",
            "The Internal mapping locates matching tuples via the clustered B+ tree index on disk."
          ],
        },
        examples: [
          {
            title: "Creating External Views Over a Conceptual Table",
            description: "Different roles see tailored projections without duplicating underlying physical storage.",
            language: "sql",
            code: `-- Conceptual Schema
CREATE TABLE patients (
  patient_id INT PRIMARY KEY,
  name VARCHAR(80),
  ssn CHAR(11),
  diagnosis TEXT,
  room_no VARCHAR(10)
);

-- External Views
CREATE VIEW v_reception AS SELECT patient_id, name, room_no FROM patients;
CREATE VIEW v_doctor    AS SELECT patient_id, name, diagnosis FROM patients;`,
            output: `Views created; physical bytes stored only once at the Internal level`
          }
        ],
        complexity: {
          notes: "View expansion adds negligible compile-time overhead ($O(1)$ query rewrite) unless views involve unindexed aggregations."
        },
        prosCons: {
          advantages: [
            "Enforces least-privilege column/row visibility per role",
            "Allows physical storage tuning without rewriting application SQL"
          ],
          disadvantages: [
            "Mapping overhead and view-update restrictions (not all join/aggregate views are updatable)"
          ],
          useCases: [
            "Multi-tenant SaaS, healthcare HIPAA role isolation, and enterprise reporting views"
          ]
        },
        examPoints: [
          "Key ratio rule: **Many** External Schemas : **1** Conceptual Schema : **1** Internal Schema.",
          "The **Conceptual Schema** focuses on *what* data and constraints exist, completely ignoring disk blocks or pointers.",
          "ANSI/SPARC stands for the 1975 three-level standard architecture."
        ],
        relatedConceptIds: ["dbms-data-independence", "dbms-architecture", "dbms-intro"],
        quickRevision: [
          {
            id: "qr-three-schema-1",
            type: "Conceptual",
            question: "Which level of the Three-Schema Architecture is closest to physical disk storage, and which is closest to end users?",
            answer: "**Internal Level** is closest to physical storage; **External Level** is closest to end users.",
            explanation: "The Conceptual Level sits in the middle, unifying all entities and constraints across the organization."
          },
          {
            id: "qr-three-schema-2",
            type: "Technical",
            question: "How many Conceptual Schemas and External Schemas can a single database have?",
            answer: "Exactly **one Conceptual Schema** and **zero or more (many) External Schemas**.",
            explanation: "Each user group can have a tailored External View, all mapped onto the single global Conceptual Schema."
          }
        ]
      },
      {
        id: "dbms-data-independence",
        title: "Data Independence",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Architecture",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Data Independence** is the capacity to modify the schema at one level of the Three-Schema Architecture without requiring changes to the schema at the next higher level or to existing application programs.",
        whyItExists:
          "Databases evolve over years—hardware upgrades, index additions, and table normalizations must happen continuously in production without breaking deployed client applications.",
        howItWorks:
          "- **Physical Data Independence**: Modifying the **Internal Schema** (e.g., adding a B+ tree index, changing file organization from heap to hashed, moving partitions to SSD, compressing pages) leaves the **Conceptual Schema** and application queries untouched.\n\n- **Logical Data Independence**: Modifying the **Conceptual Schema** (e.g., adding a new column, splitting one table into two 3NF tables, renaming internal tables) leaves **External Views** and user applications untouched by updating the External-Conceptual view mapping.",
        keyDetails: [
          "**Physical Data Independence is easier** to achieve because physical storage structures are strictly hidden behind the query optimizer.",
          "**Logical Data Independence is harder** because applications depend closely on logical entity names, types, and relationships.",
          "**Mechanism**: Achieved by altering the *mappings* between adjacent schema tiers rather than rewriting user queries."
        ],
        workedExample: {
          title: "Adding an Index vs Splitting a Table",
          scenario:
            "A DBA (1) creates a composite index on `orders(customer_id, order_date)` and (2) splits `employees(emp_id, name, dept_name)` into `employees` + `departments`.",
          expectedOutcome:
            "(1) demonstrates **Physical Data Independence** (zero conceptual/SQL change); (2) demonstrates **Logical Data Independence** when a view `v_employees` preserves the original columns for legacy apps."
        },
        visual: {
          title: "Logical vs Physical Data Independence Boundaries",
          caption: "Each independence boundary absorbs changes below it via catalog mapping updates.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "ext",
                title: "External Level (App Queries & Views)",
                items: ["SELECT emp_id, name, dept_name FROM v_employees"],
                tone: "accent",
              },
              {
                id: "con",
                title: "Logical Data Independence Boundary",
                subtitle: "Conceptual Schema Changes Absorbed Here",
                items: ["Split Employees -> Employees + Departments", "Add nullable column 'phone'"],
                tone: "success",
              },
              {
                id: "int",
                title: "Physical Data Independence Boundary",
                subtitle: "Internal Schema Changes Absorbed Here",
                items: ["Add B+ Tree / Hash Index", "Enable ZSTD compression or SSD tablespace"],
                tone: "warn",
              },
            ],
            links: [
              { from: "ext", to: "con", label: "Logical Independence (Harder)" },
              { from: "con", to: "int", label: "Physical Independence (Easier)" },
            ],
          },
          components: [
            { label: "Logical Independence", desc: "Absorbs Conceptual table splits/additions via updated External View definitions." },
            { label: "Physical Independence", desc: "Absorbs Internal storage/index changes via updated Conceptual-Internal mappings." },
          ],
          walkthroughSteps: [
            "DBA adds a B+ tree index at the Internal Level; the optimizer starts using it automatically without touching SQL queries (**Physical**).",
            "Architect splits a Conceptual table into two normalized tables (**Conceptual change**).",
            "Updating the External View `v_employees` with a `JOIN` keeps legacy client code running unmodified (**Logical**)."
          ],
        },
        comparisonTable: {
          title: "Physical vs Logical Data Independence",
          headers: ["Property", "Physical Data Independence", "Logical Data Independence"],
          rows: [
            ["Boundary", "Between Conceptual and Internal schemas", "Between External and Conceptual schemas"],
            ["Examples of Changes", "Adding indexes, compression, SSD migration", "Adding columns, splitting/merging tables"],
            ["Difficulty to Achieve", "Easier (handled by storage/query engine)", "Harder (apps rely on logical semantics)"],
            ["Impact on Higher Tier", "Conceptual schema & SQL stay unchanged", "External views & app code stay unchanged"],
          ],
        },
        examples: [
          {
            title: "Preserving Logical Independence After Normalization",
            description: "A view reconstructs the pre-split logical shape for legacy callers.",
            language: "sql",
            code: `-- Conceptual schema split into employees & departments
CREATE VIEW v_employees AS
SELECT e.emp_id, e.name, d.dept_name
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id;`,
            output: `Legacy query SELECT name, dept_name FROM v_employees continues working`
          }
        ],
        complexity: {
          notes: "Logical independence implemented via non-materialized views incurs runtime `JOIN` cost unless backed by a materialized view."
        },
        prosCons: {
          advantages: [
            "Decouples storage performance tuning from application release cycles",
            "Reduces maintenance cost during long-term schema refactoring"
          ],
          disadvantages: [
            "Logical independence via complex join views may prevent direct `INSERT`/`UPDATE` through the view"
          ],
          useCases: [
            "Zero-downtime index tuning, storage engine migrations, and backward-compatible API views"
          ]
        },
        examPoints: [
          "Classic exam MCQ: **Which is harder to achieve—Logical or Physical Data Independence?** Answer: **Logical Data Independence**.",
          "Creating an **index** or changing **hashing/B+ tree** layout ALWAYS tests **Physical Data Independence**.",
          "Adding a **new attribute** or **splitting a table** without breaking user apps tests **Logical Data Independence**."
        ],
        relatedConceptIds: ["dbms-three-schema", "dbms-file-vs-dbms", "dbms-architecture"],
        quickRevision: [
          {
            id: "qr-data-indep-1",
            type: "Conceptual",
            question: "Why is **Logical Data Independence** harder to achieve than **Physical Data Independence**?",
            answer: "Applications are tightly coupled to the logical structure (column names, keys, relationships), whereas physical byte layouts and indexes are completely hidden by the query optimizer.",
            explanation: "Splitting or deleting attributes in the Conceptual Schema often breaks view updatability or business semantics unless carefully bridged."
          },
          {
            id: "qr-data-indep-2",
            type: "Scenario",
            question: "A DBA converts a heap-organized `Logs` table into a range-partitioned table by month without editing any application query. Which independence is this?",
            answer: "**Physical Data Independence**.",
            explanation: "Partitioning and file reorganization modify only the **Internal Schema**, leaving the Conceptual table signature unchanged."
          }
        ]
      },
      {
        id: "dbms-data-models",
        title: "Data Models",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Data Models",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Data Model** is a collection of conceptual tools and notations for describing data, data relationships, data semantics, and consistency constraints—spanning **Conceptual (ER)**, **Representational (Relational, Hierarchical, Network, NoSQL)**, and **Physical** models.",
        whyItExists:
          "Software teams need different levels of abstraction: business stakeholders reason about real-world entities (ER), developers write queries against logical structures (Relational/Document), and engines optimize disk bytes (Physical).",
        howItWorks:
          "- **High-Level / Conceptual Models**: Focus on how users perceive data (e.g., **Entity-Relationship (ER) Model** using entities, attributes, relationships).\n\n- **Representational / Implementation Models**: Hide physical bytes while giving programmers concrete structures (**Relational** tables, **Hierarchical** trees, **Network** graphs, **NoSQL** JSON/key-value/columnar).\n\n- **Low-Level / Physical Models**: Describe record formats, block sizes, page headers, and access paths (B+ trees, hash indexes).",
        keyDetails: [
          "**3-Category Classification**: Conceptual (High-level), Representational (Logical), and Physical (Low-level).",
          "**Historical Progression**: Hierarchical (1960s) -> Network (1970s) -> Relational (1970+, Codd) -> Object-Relational & NoSQL (2000s+).",
          "**Constraint Richness**: Modern relational models pair structure with declarative PK, FK, UNIQUE, and CHECK rules."
        ],
        workedExample: {
          title: "Modeling an E-Commerce Order Across Three Model Levels",
          scenario:
            "An architect models `Customer places Order` from whiteboard design down to PostgreSQL storage.",
          expectedOutcome:
            "Conceptual (ER): `Customer` —(places 1:N)— `Order`; Representational (Relational): `orders(order_id PK, customer_id FK)`; Physical: 8 KB heap pages + B+ tree index on `customer_id`."
        },
        visual: {
          title: "Taxonomy & Evolution of Database Data Models",
          caption: "Data models span abstraction tiers from business concepts down to physical storage and across structural paradigms.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 200,
            nodes: [
              { id: "root", x: 270, y: 32, label: "Data Models", sub: "Abstraction & Structure", highlight: "accent" },
              { id: "conc", x: 100, y: 105, label: "Conceptual", sub: "ER / EER Diagrams", highlight: "success" },
              { id: "rep", x: 270, y: 105, label: "Representational", sub: "Logical Schemas", highlight: "warn" },
              { id: "phys", x: 440, y: 105, label: "Physical", sub: "B+ Tree / Heap Pages" },
              { id: "rel", x: 185, y: 175, label: "Relational", sub: "Tables (SQL)", highlight: "success" },
              { id: "leg", x: 280, y: 175, label: "Hier. / Net.", sub: "Trees / Graphs" },
              { id: "nosql", x: 375, y: 175, label: "NoSQL", sub: "Doc / KV / Graph", highlight: "accent" },
            ],
            edges: [
              { from: "root", to: "conc" },
              { from: "root", to: "rep", highlight: true },
              { from: "root", to: "phys" },
              { from: "rep", to: "rel", highlight: true },
              { from: "rep", to: "leg" },
              { from: "rep", to: "nosql", highlight: true },
            ],
          },
          components: [
            { label: "Conceptual Models", desc: "Capture domain rules (`ER Model`) independent of any vendor engine." },
            { label: "Representational Models", desc: "Relational tables, legacy Hierarchical/Network pointers, and NoSQL aggregates." },
          ],
          walkthroughSteps: [
            "Start at the **Conceptual** tier (`ER Model`) to agree on entities and cardinalities with domain experts.",
            "Map the ER diagram into a **Representational** model (typically Relational SQL tables, or Document NoSQL).",
            "Compile the logical schema onto a **Physical** model of disk blocks, pages, and B+ tree indexes."
          ],
        },
        examples: [
          {
            title: "Same Relationship in Relational vs Document Model",
            description: "Relational splits normalized tables; Document embeds child arrays.",
            language: "sql",
            code: `-- Relational (Representational)
CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT REFERENCES customers(customer_id),
  total NUMERIC(10,2)
);`,
            output: `Order linked cleanly to Customer via declarative Foreign Key`
          }
        ],
        complexity: {
          notes: "Hierarchical/Network models rely on $O(1)$ physical pointers but require $O(N)$ manual navigation if an alternate path lacks a pointer."
        },
        prosCons: {
          advantages: [
            "Provides a shared vocabulary across business analysts, DBAs, and backend engineers"
          ],
          disadvantages: [
            "Impedance mismatch occurs when object-oriented code maps onto flat relational tables without an ORM or careful DTOs"
          ],
          useCases: [
            "ER for initial schema design, Relational for ACID OLTP, NoSQL for flexible/distributed workloads"
          ]
        },
        examPoints: [
          "The **ER Model** is a *Conceptual (High-Level)* data model; the **Relational Model** is a *Representational (Record-Based)* data model.",
          "Classical record-based models are **Hierarchical**, **Network**, and **Relational**."
        ],
        relatedConceptIds: ["dbms-relational-model-intro", "dbms-hierarchical-model", "dbms-network-model", "dbms-nosql-fundamentals"],
        quickRevision: [
          {
            id: "qr-data-models-1",
            type: "Conceptual",
            question: "Which category of data model does the **Entity-Relationship (ER) Model** belong to vs the **Relational Model**?",
            answer: "ER is a **Conceptual (High-Level)** data model; Relational is a **Representational (Record-Based / Implementation)** data model.",
            explanation: "ER models real-world entities and relationships abstractly before translating them into relational tables and foreign keys."
          },
          {
            id: "qr-data-models-2",
            type: "Comparison",
            question: "Name the three classical record-based representational data models in chronological order.",
            answer: "**Hierarchical Model** -> **Network Model** -> **Relational Model**.",
            explanation: "Hierarchical used strict trees, Network generalized to directed graphs (M:N), and Relational replaced pointer navigation with declarative tables and set theory."
          }
        ]
      },
      {
        id: "dbms-relational-model-intro",
        title: "Relational Model Overview",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Data Models",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "Proposed by **E. F. Codd (1970)**, the **Relational Model** represents all data as mathematical **relations** (2D tables of rows/**tuples** and columns/**attributes**) manipulated via declarative set-based operations rather than physical pointers.",
        whyItExists:
          "Earlier hierarchical and network databases forced programmers to write brittle pointer-chasing code tied to disk links; Codd's mathematical model unlocked physical data independence and declarative SQL.",
        howItWorks:
          "- **Mathematical Foundation**: A relation $R$ on domains $D_1, D_2, \\dots, D_n$ is a subset of the Cartesian product $D_1 \\times D_2 \\times \\dots \\times D_n$.\n\n- **Value-Based Linking**: Relationships are expressed via matching data values (**Foreign Keys** referencing **Primary Keys**), never hidden disk addresses.\n\n- **Set-Oriented Querying**: Operations take relations as input and return a relation as output (**closure property**), enabling arbitrarily nested queries and cost-based optimization.",
        keyDetails: [
          "**No Ordering Guarantee**: Rows (tuples) form a mathematical *set*—there is no intrinsic top-to-bottom order without `ORDER BY`.",
          "**Atomic Values**: Every cell holds a single indivisible value (First Normal Form baseline).",
          "**Closure Property**: Because every relational operator outputs a relation, queries compose cleanly."
        ],
        workedExample: {
          title: "Value-Based Join Between Employees and Departments",
          scenario:
            "Find the department name for employee `E02 (Bob, dept_id = 'D1')` without following any physical memory pointers.",
          expectedOutcome:
            "The engine matches `Employees.dept_id = 'D1'` against `Departments.dept_id = 'D1'` by value, returning `(Bob, Engineering)`."
        },
        visual: {
          title: "Relational Model: Value-Based Links vs Physical Pointers",
          caption: "Tables link strictly through matching key values (PK -> FK), keeping physical storage completely abstracted.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Base Relations (Linked by Value: dept_id)",
            beforeHeaders: ["EmpID (PK)", "Name", "dept_id (FK)"],
            beforeRows: [
              ["E01", "Alice", "D2"],
              ["E02", "Bob", "D1"],
            ],
            afterTitle: "Departments Table & Joined Result Relation",
            afterTables: [
              {
                name: "Departments (PK: dept_id)",
                headers: ["dept_id", "dept_name"],
                rows: [["D1", "Engineering"], ["D2", "Finance"]],
              },
              {
                name: "Result Relation (Employees ⋈ Departments)",
                headers: ["EmpID", "Name", "dept_name"],
                rows: [["E01", "Alice", "Finance"], ["E02", "Bob", "Engineering"]],
              },
            ],
          },
          components: [
            { label: "Value-Based Foreign Key", desc: "`dept_id` connects rows purely via matching values, independent of disk location." },
            { label: "Relational Closure", desc: "Joining two relations yields a new valid relation ready for further filtering/projection." },
          ],
          walkthroughSteps: [
            "`Employees` stores `dept_id = 'D1'` as an ordinary attribute value—no disk pointer is embedded.",
            "`Departments` identifies `'D1'` uniquely as its Primary Key.",
            "Relational join pairs matching `dept_id` values to produce a new result relation."
          ],
        },
        examples: [
          {
            title: "Declarative Set-Based Query in SQL",
            description: "Specifies what rows are desired without specifying loop order or indexes.",
            language: "sql",
            code: `SELECT e.emp_id, e.name, d.dept_name
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
WHERE d.dept_name = 'Engineering';`,
            output: `E02 | Bob | Engineering`
          }
        ],
        complexity: {
          notes: "Query optimizer dynamically picks nested-loop $O(|R|\\cdot|S|)$, hash join $O(|R|+|S|)$, or sort-merge join depending on statistics."
        },
        prosCons: {
          advantages: [
            "Strong mathematical foundation (set theory & predicate logic) enabling query optimization",
            "Complete physical data independence and declarative SQL querying"
          ],
          disadvantages: [
            "Multi-table joins can become expensive for deeply nested hierarchies or graph traversals"
          ],
          useCases: [
            "General-purpose OLTP backends, financial accounting, ERP, and structured enterprise data"
          ]
        },
        examPoints: [
          "**E. F. Codd (1970)** introduced the Relational Model based on **set theory** and **first-order predicate logic**.",
          "In a pure mathematical relation, **duplicate tuples are forbidden** and **tuple order is irrelevant**."
        ],
        relatedConceptIds: ["dbms-rel-relation", "dbms-rel-tuple", "dbms-key-foreign", "dbms-hierarchical-model"],
        quickRevision: [
          {
            id: "qr-rel-intro-1",
            type: "Conceptual",
            question: "How do relationships work in the Relational Model compared to Hierarchical/Network models?",
            answer: "Through **matching attribute values (Primary Key / Foreign Key)** rather than physical record pointers.",
            explanation: "Value-based referencing allows the DBMS to move or re-index rows on disk without breaking any logical links."
          },
          {
            id: "qr-rel-intro-2",
            type: "Technical",
            question: "What does the *closure property* mean in the Relational Model?",
            answer: "Every relational operation takes one or more relations and outputs another **relation**, allowing operations to nest arbitrarily.",
            explanation: "Because `σ(R)` or `R ⋈ S` produces a valid table, you can immediately apply `π` or another `⋈` on top of it."
          }
        ]
      },
      {
        id: "dbms-hierarchical-model",
        title: "Hierarchical Model",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Data Models",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "The **Hierarchical Data Model** organizes records into an upside-down **tree structure** of parent and child record types linked by physical pointers, where every child node has **at most one parent** (strict `1:N` hierarchy).",
        whyItExists:
          "Developed in the 1960s (most famously **IBM IMS** for the Apollo space program) to map naturally nested parent-child manufacturing bills of materials onto fast magnetic disk pointers.",
        howItWorks:
          "- **Root & Segments**: A single root record type sits at the top, branching downward into child segments connected via physical disk pointers.\n\n- **1:N Constraint**: A parent can have zero or more children, but a child cannot have multiple parents.\n\n- **Navigational Access**: Programs traverse top-down (`GET UNIQUE`, `GET NEXT`) from root to leaf; querying a child directly without walking from its parent is inefficient or unsupported.",
        keyDetails: [
          "**Strict Tree Structure**: Cycles and multiple parents per child are prohibited.",
          "**M:N Representation Problem**: Expressing Many-to-Many (e.g., Students <-> Courses) forces duplicating child records under multiple parents, reintroducing redundancy.",
          "**Insertion/Deletion Anomaly**: A child segment generally cannot exist independently without being attached to a parent."
        ],
        workedExample: {
          title: "University Department Tree in Hierarchical Model",
          scenario:
            "Model `University -> Department -> Professor` and `Course` in a strict tree.",
          expectedOutcome:
            "`CS Dept` is a child of `University`, and `Prof. Rao` is a child of `CS Dept`. If `Prof. Rao` teaches in two departments, his record must be duplicated under both branches."
        },
        visual: {
          title: "Hierarchical Tree Structure (Strict Single-Parent Rule)",
          caption: "Every child has exactly one parent; cross-branch sharing requires duplicating records.",
          spec: {
            kind: "tree",
            viewBoxWidth: 500,
            viewBoxHeight: 200,
            nodes: [
              { id: "uni", x: 250, y: 32, label: "University", sub: "Root Segment", highlight: "accent" },
              { id: "cs", x: 140, y: 105, label: "CS Dept", sub: "1:N Child", highlight: "success" },
              { id: "ee", x: 360, y: 105, label: "EE Dept", sub: "1:N Child", highlight: "success" },
              { id: "p1", x: 80, y: 175, label: "Prof. Rao", sub: "Leaf" },
              { id: "p2", x: 200, y: 175, label: "Course CS101", sub: "Leaf" },
              { id: "p3", x: 360, y: 175, label: "Prof. Rao (Dup!)", sub: "M:N Redundancy", highlight: "warn" },
            ],
            edges: [
              { from: "uni", to: "cs", highlight: true },
              { from: "uni", to: "ee" },
              { from: "cs", to: "p1", highlight: true },
              { from: "cs", to: "p2" },
              { from: "ee", to: "p3" },
            ],
          },
          components: [
            { label: "Root Segment (University)", desc: "Mandatory entry point for top-down tree traversal." },
            { label: "Duplicated Leaf (`Prof. Rao`)", desc: "Illustrates how M:N relationships force data duplication under strict single-parent trees." },
          ],
          walkthroughSteps: [
            "Traversal begins at the `University` root segment.",
            "Pointers navigate downward to `CS Dept`, then to `Prof. Rao` and `Course CS101`.",
            "Because `Prof. Rao` cannot point back up to both `CS` and `EE`, his record is duplicated under `EE Dept`."
          ],
        },
        examples: [
          {
            title: "Navigational Pseudocode (IBM IMS Style)",
            description: "Procedural pointer navigation from root down to child segments.",
            language: "text",
            code: `GU  UNIVERSITY (NAME = 'TechU')
GN  DEPARTMENT (DEPT_ID = 'CS')
GNP PROFESSOR  (ALL)   // Get Next within Parent`,
            output: `Cursor walks University -> CS Dept -> Prof. Rao sequentially`
          }
        ],
        complexity: {
          notes: "Top-down parent-to-child traversal is $O(1)$ per pointer hop, while ad-hoc reverse/leaf lookups degrade to $O(N)$ full tree scan."
        },
        prosCons: {
          advantages: [
            "Blazing fast top-down reads for naturally tree-shaped data (e.g., XML, org charts, BOM)",
            "Simple conceptual structure with automatic parent-to-child referential link"
          ],
          disadvantages: [
            "Cannot represent M:N relationships cleanly without record duplication",
            "Zero structural/physical independence; re-nesting the tree breaks navigational application code"
          ],
          useCases: [
            "Legacy IBM IMS banking/airline mainframes, Windows Registry, XML/JSON nested trees"
          ]
        },
        examPoints: [
          "Hierarchical model supports only **1:1 and 1:N** relationships natively; **M:N requires redundancy** (or virtual pointers).",
          "**IBM IMS** is the canonical example of a Hierarchical DBMS."
        ],
        relatedConceptIds: ["dbms-network-model", "dbms-data-models", "dbms-relational-model-intro"],
        quickRevision: [
          {
            id: "qr-hier-1",
            type: "Conceptual",
            question: "What structural constraint defines the Hierarchical Data Model?",
            answer: "A **tree** where every child record type can have **at most one parent**.",
            explanation: "This strict single-parent rule prevents direct M:N modeling without duplicating child records."
          },
          {
            id: "qr-hier-2",
            type: "Technical",
            question: "What happens in a pure Hierarchical DBMS if you try to delete a parent segment that has child segments?",
            answer: "All dependent **child segments are deleted (cascaded)** or deletion is blocked, because orphaned nodes cannot float outside the tree.",
            explanation: "Child records depend on parent pointers for reachability from the root."
          }
        ]
      },
      {
        id: "dbms-network-model",
        title: "Network Model",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Data Models",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "The **Network Data Model** (standardized by **CODASYL DBTG**) generalizes the hierarchical model into a **directed graph** of **owner** and **member** record types, allowing a member record to have **multiple owners** and representing M:N relationships directly.",
        whyItExists:
          "To overcome the Hierarchical Model's inability to handle Many-to-Many relationships without duplicating child records, while retaining fast pointer-based traversal.",
        howItWorks:
          "- **Sets (Owner-Member Links)**: Data is modeled using named `1:N` *set types* connecting an **Owner** record type to a **Member** record type.\n\n- **Multiple Owners (M:N)**: By linking an intersection/junction record type as a Member of two different Owners (e.g., `Student` owns `Enrollment` and `Course` owns `Enrollment`), M:N relationships work without redundancy.\n\n- **Navigational DML**: Applications maintain currency pointers and step through linked rings (`FIND FIRST`, `FIND NEXT WITHIN SET`, `FIND OWNER`).",
        keyDetails: [
          "**Graph vs Tree**: Relaxes the single-parent restriction of the Hierarchical model.",
          "**CODASYL Standard**: Formalized in 1969/1971 by the Conference on Data Systems Languages.",
          "**Navigational Burden**: Still procedural—developers manually traverse pointer chains and manage currency indicators."
        ],
        workedExample: {
          title: "Professor Teaching Multiple Departments Without Duplication",
          scenario:
            "`Prof. Rao` belongs to both `CS Dept` and `EE Dept` in a Network database.",
          expectedOutcome:
            "`CS Dept` and `EE Dept` each act as Owners of separate `Dept-Faculty` set occurrences pointing to a single shared `Prof. Rao` member/junction record."
        },
        visual: {
          title: "Network Data Model Graph (Multiple Owners per Node)",
          caption: "Unlike a strict tree, a member/junction node can have incoming edges from multiple parent owners.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 500,
            viewBoxHeight: 200,
            nodes: [
              { id: "cs", x: 130, y: 45, label: "CS Dept", sub: "Owner 1", highlight: "accent" },
              { id: "ee", x: 370, y: 45, label: "EE Dept", sub: "Owner 2", highlight: "accent" },
              { id: "enr", x: 250, y: 120, label: "Assignment", sub: "Shared Member", highlight: "success" },
              { id: "rao", x: 250, y: 180, label: "Prof. Rao", sub: "Single Record!", highlight: "warn" },
            ],
            edges: [
              { from: "cs", to: "enr", weight: "Set: CS-Assign", highlight: true },
              { from: "ee", to: "enr", weight: "Set: EE-Assign", highlight: true },
              { from: "rao", to: "enr", weight: "Set: Fac-Assign" },
            ],
          },
          components: [
            { label: "Owner Nodes (CS, EE)", desc: "Multiple distinct parents point to the shared intersection record." },
            { label: "Shared Member (`Assignment`)", desc: "Eliminates duplicating `Prof. Rao` while representing M:N links cleanly." },
          ],
          walkthroughSteps: [
            "`CS Dept` owns an `Assignment` link record pointing to `Prof. Rao`.",
            "`EE Dept` owns a second `Assignment` link record pointing to the *exact same* `Prof. Rao` record.",
            "Navigational code walks `FIND NEXT` within the `CS-Assign` or `EE-Assign` pointer ring."
          ],
        },
        examples: [
          {
            title: "CODASYL Navigational Traversal",
            description: "Walking pointer sets using currency indicators.",
            language: "text",
            code: `FIND FIRST DEPARTMENT WHERE DEPT_ID = 'CS';
FIND FIRST ASSIGNMENT WITHIN CS-ASSIGN;
FIND OWNER WITHIN FAC-ASSIGN;  // Jumps to Prof. Rao`,
            output: `Retrieves Prof. Rao without duplicating faculty records`
          }
        ],
        complexity: {
          notes: "Pointer-chain traversal is $O(1)$ per hop along pre-defined sets, but queries lacking a pre-built set link require $O(N)$ record scans."
        },
        prosCons: {
          advantages: [
            "Models M:N relationships naturally without duplicating entity records",
            "Fast pointer-based navigation on predefined access paths"
          ],
          disadvantages: [
            "Complex pointer schemas make restructuring hard (low structural/physical independence)",
            "Procedural navigation is error-prone compared to declarative SQL"
          ],
          useCases: [
            "Legacy telecom/manufacturing mainframes (CA-IDMS); conceptually succeeded by modern Graph DBs for connected traversals"
          ]
        },
        examPoints: [
          "The Network Model represents data as a **graph** (specifically, records connected by **1:N CODASYL sets**) allowing **multiple parents**.",
          "Both Hierarchical and Network models are **navigational (procedural)**, whereas Relational is **declarative**."
        ],
        relatedConceptIds: ["dbms-hierarchical-model", "dbms-relational-model-intro", "dbms-data-models"],
        quickRevision: [
          {
            id: "qr-network-1",
            type: "Comparison",
            question: "What key limitation of the Hierarchical Model did the Network Model solve?",
            answer: "It allowed a child (member) record to have **multiple parents (owners)**, enabling **M:N relationships** without record duplication.",
            explanation: "Generalizing the tree into a directed graph eliminated the single-parent bottleneck."
          },
          {
            id: "qr-network-2",
            type: "Technical",
            question: "Why did the Relational Model eventually replace the CODASYL Network Model for most business applications?",
            answer: "CODASYL required complex **manual pointer navigation** and lacked **physical data independence** when schema links changed.",
            explanation: "SQL let developers query any relationship declaratively by value without maintaining disk pointer chains."
          }
        ]
      },
      {
        id: "dbms-nosql-fundamentals",
        title: "NoSQL Fundamentals",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Data Models",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**NoSQL ('Not Only SQL')** encompasses non-relational, horizontally scalable database systems designed for schema-flexible, high-throughput, or deeply connected workloads across four main models: **Key-Value**, **Document**, **Wide-Column**, and **Graph**.",
        whyItExists:
          "Web-scale apps storing semi-structured JSON, millions of concurrent session lookups, or multi-hop social graphs often hit vertical scaling limits or excessive `JOIN` overhead in strict single-node RDBMSs.",
        howItWorks:
          "- **Four Core Models**: (1) **Key-Value** (Redis, DynamoDB) maps opaque keys to blobs in $O(1)$; (2) **Document** (MongoDB) stores self-describing JSON/BSON aggregates; (3) **Wide-Column** (Cassandra, HBase) partitions sparse column families by row key; (4) **Graph** (Neo4j) stores nodes and edges natively for index-free adjacency.\n\n- **Sharding & Replication**: Data is horizontally partitioned (**sharded**) across commodity nodes using consistent hashing.\n\n- **CAP & BASE**: Under network partitions (**P**), distributed NoSQL stores often favor Availability (**AP** + **BASE**: Basically Available, Soft state, Eventual consistency) over strict single-copy ACID.",
        keyDetails: [
          "**Schema-on-Read**: Document/KV stores validate structure in app code at read time rather than enforcing rigid DDL upfront.",
          "**Aggregate Orientation**: Pre-joining related sub-items inside one document avoids expensive distributed joins.",
          "**Trade-off**: Faster horizontal writes and flexible schemas at the cost of weaker cross-document transactions (unless explicitly enabled) and potential duplication."
        ],
        workedExample: {
          title: "Choosing a NoSQL Model for an E-Commerce Platform",
          scenario:
            "An e-commerce backend needs: (a) 1 ms shopping cart lookups, (b) variable product specs (laptop RAM vs shirt size), and (c) 'friends who bought this' recommendations.",
          expectedOutcome:
            "Use **Key-Value (Redis)** for carts, **Document (MongoDB)** for variable product catalogs, and **Graph (Neo4j)** for multi-hop user-product recommendations."
        },
        visual: {
          title: "The Four NoSQL Data Models & CAP/Sharding Architecture",
          caption: "Each NoSQL family optimizes a distinct access pattern using horizontal sharding.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "kv",
                title: "Key-Value",
                subtitle: "Redis / DynamoDB",
                items: ["key -> value blob", "O(1) hash lookup", "Carts & sessions"],
                tone: "accent",
              },
              {
                id: "doc",
                title: "Document",
                subtitle: "MongoDB",
                items: ["Nested JSON/BSON", "Schema-flexible", "Product catalogs"],
                tone: "success",
              },
              {
                id: "col",
                title: "Wide-Column",
                subtitle: "Cassandra / HBase",
                items: ["RowKey -> Col Families", "High write throughput", "IoT / Time-series"],
                tone: "warn",
              },
              {
                id: "graph",
                title: "Graph",
                subtitle: "Neo4j",
                items: ["Nodes + Typed Edges", "Index-free traversal", "Fraud / Social net"],
                tone: "neutral",
              },
            ],
          },
          components: [
            { label: "Key-Value & Wide-Column", desc: "Maximize horizontal partitioning and write/lookup throughput via partition keys." },
            { label: "Document & Graph", desc: "Model rich nested aggregates (JSON) or arbitrary multi-hop relationships natively." },
          ],
          walkthroughSteps: [
            "Identify the dominant access pattern instead of normalizing first: lookup by ID, nested object, write-heavy time-series, or graph hops.",
            "Map shopping-cart key lookups to Key-Value and polymorphic product attributes to Document JSON.",
            "Distribute shards across cluster nodes using consistent hashing and tune replication factor (`N/W/R` quorums)."
          ],
        },
        comparisonTable: {
          title: "Relational (SQL) vs NoSQL Paradigms",
          headers: ["Dimension", "Relational (RDBMS)", "NoSQL"],
          rows: [
            ["Data Structure", "Normalized 2D tables + FKs", "KV, Document (JSON), Wide-Column, Graph"],
            ["Schema", "Schema-on-Write (strict DDL)", "Schema-on-Read (flexible)"],
            ["Scaling", "Primarily vertical (horizontal sharding is complex)", "Built-in horizontal sharding"],
            ["Consistency Model", "Strict ACID by default", "Often BASE / Tunable Eventual Consistency"],
          ],
        },
        examples: [
          {
            title: "Document Embedding vs Relational Normalization",
            description: "A MongoDB document embeds line items directly inside the order aggregate.",
            language: "text",
            code: `// MongoDB Document (Orders Collection)
{
  "_id": "ORD-901",
  "customer_id": "C-42",
  "items": [
    { "sku": "LAP-15", "qty": 1, "price": 1200 },
    { "sku": "MOU-02", "qty": 2, "price": 25 }
  ]
}`,
            output: `Single disk read fetches order + all line items with zero JOINs`
          }
        ],
        complexity: {
          notes: "Key-value and shard-key lookups run in $O(1)$ network hops via consistent hashing; multi-hop graph traversals scale with visited edges $O(d^k)$ rather than total table size."
        },
        prosCons: {
          advantages: [
            "Elastic horizontal scaling across commodity servers",
            "Rapid iteration on evolving, semi-structured JSON payloads"
          ],
          disadvantages: [
            "Cross-partition joins and multi-record ACID transactions add complexity or latency",
            "Denormalized embedding requires app-level updates when duplicated fields change"
          ],
          useCases: [
            "Session caches, real-time IoT telemetry, content catalogs, social graphs, and leaderboards"
          ]
        },
        examPoints: [
          "**BASE** stands for **Basically Available, Soft state, Eventual consistency**—contrasted with RDBMS **ACID**.",
          "Under **CAP Theorem**, when a network Partition (**P**) occurs, a distributed store must choose between Consistency (**CP**) and Availability (**AP**).",
          "**Graph databases** use **index-free adjacency** so each node physically references its neighbors in $O(1)$."
        ],
        relatedConceptIds: ["dbms-data-models", "dbms-relational-model-intro", "dbms-network-model"],
        quickRevision: [
          {
            id: "qr-nosql-1",
            type: "Comparison",
            question: "Which of the 4 NoSQL models is best suited for fraud-ring detection requiring 5-hop relationship traversals?",
            answer: "A **Graph Database** (e.g., Neo4j).",
            explanation: "Graph engines traverse edges via index-free adjacency in $O(1)$ per hop instead of executing 5 expensive self-joins."
          },
          {
            id: "qr-nosql-2",
            type: "Conceptual",
            question: "What does **Schema-on-Read** mean in a Document database?",
            answer: "The database accepts heterogeneous documents without a rigid upfront `CREATE TABLE` schema; the application interprets fields when reading them.",
            explanation: "This accelerates agile schema evolution, though applications must handle missing or newly added fields defensively."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-er-model",
    title: "2. Entity-Relationship (ER) Modeling",
    moduleId: "dbms-mod-modeling",
    moduleTitle: "Module 2 · ER & Relational Modeling",
    summary:
      "Conceptual database design using entities, attribute taxonomies, relationships, cardinality ratios, participation constraints, weak entities, and complete ER diagrams.",
    concepts: [
      {
        id: "dbms-er-entity",
        title: "Entity",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Entities",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "An **Entity** is a distinct, identifiable real-world object or concept (tangible like a `Student` or intangible like a `Course` or `BankLoan`) about which data is stored in the database.",
        whyItExists:
          "Before creating tables or SQL columns, analysts must isolate the fundamental nouns of the problem domain so every piece of data attaches to a coherent subject.",
        howItWorks:
          "- **Physical vs Conceptual**: An entity may be physical (an employee, a book copy, a sensor) or abstract/event-based (a flight booking, a department, a medical appointment).\n\n- **Identity & State**: Each entity has an independent existence and a set of attribute-value pairs describing its current state (e.g., `{emp_id: 101, name: 'Asha', role: 'DBA'}`).\n\n- **Mapping to Relational Model**: An individual entity instance eventually maps to a **row (tuple)** inside a relational table.",
        keyDetails: [
          "**Instance vs Type**: A specific student (`Alice, #402`) is an *entity instance*; the abstract category (`STUDENT`) is the *entity type*.",
          "**Attributes Describe Entities**: Without attributes, an entity has no stored properties.",
          "**Not Every Noun is an Entity**: A property with only one atomic value (like `age` or `color`) is an *attribute*, not an entity."
        ],
        workedExample: {
          title: "Isolating Entities in a Library Domain",
          scenario:
            "Requirement statement: 'A library tracks books (ISBN, title), members (member_id, name), and physical shelf locations.'",
          expectedOutcome:
            "`Book` (ISBN `978-0131103627`, 'C Programming') and `Member` (`M-19`, 'Karan') are concrete entities; `title` and `name` are attributes of those entities."
        },
        visual: {
          title: "Entity Instances vs Entity Type & Relational Row",
          caption: "An Entity represents a single distinguishable domain object described by attribute values.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "e1",
                title: "Entity: Book #1",
                subtitle: "Tangible Object",
                items: ["isbn: 978-0131103627", "title: C Programming", "year: 1988"],
                tone: "accent",
              },
              {
                id: "e2",
                title: "Entity: Loan #L88",
                subtitle: "Conceptual Event",
                items: ["loan_id: L88", "due_date: 2026-12-01", "status: ACTIVE"],
                tone: "success",
              },
              {
                id: "row",
                title: "Relational Equivalent",
                subtitle: "1 Entity = 1 Tuple",
                items: ["Books Row ('978-...', 'C Programming', 1988)"],
                tone: "warn",
              },
            ],
            links: [
              { from: "e1", to: "row", label: "Maps to Tuple" },
            ],
          },
          components: [
            { label: "Tangible Entity", desc: "Physical item (`Book #1`) distinguishable from every other book." },
            { label: "Conceptual Entity", desc: "Abstract event (`Loan #L88`) that still has independent identity and attributes." },
          ],
          walkthroughSteps: [
            "Extract key domain nouns (`Book`, `Member`, `Loan`) from business requirements.",
            "Attach descriptive properties (`isbn`, `title`) as attributes rather than separate entities.",
            "Map each entity instance to a unique row (tuple) when converting the ER model to SQL tables."
          ],
        },
        examples: [
          {
            title: "Representing Entity Instances as SQL Rows",
            description: "Each `INSERT` creates one distinct entity instance in the `books` table.",
            language: "sql",
            code: `CREATE TABLE books (
  isbn VARCHAR(17) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  pub_year INT
);
INSERT INTO books VALUES ('978-0131103627', 'The C Programming Language', 1988);`,
            output: `1 entity instance stored as 1 tuple in books`
          }
        ],
        complexity: {
          notes: "Identifying entities happens during conceptual modeling; runtime entity lookup is $O(1)$ hash or $O(\\log N)$ B+ tree via its key attribute."
        },
        prosCons: {
          advantages: [
            "Gives stakeholders an intuitive, technology-neutral way to agree on core business objects"
          ],
          disadvantages: [
            "Ambiguity arises when deciding whether a concept (like `Address` or `JobTitle`) should be an attribute or its own entity"
          ],
          useCases: [
            "Early-stage domain modeling and requirements analysis before writing DDL"
          ]
        },
        examPoints: [
          "An **Entity** can be either **tangible/physical** (Car, Student) or **intangible/conceptual** (Bank Account, Project, Course).",
          "In relational conversion, an entity instance corresponds to a **tuple (row)**."
        ],
        relatedConceptIds: ["dbms-er-entity-set", "dbms-er-attributes", "dbms-rel-tuple"],
        quickRevision: [
          {
            id: "qr-er-entity-1",
            type: "Conceptual",
            question: "Can an abstract event like a `FlightReservation` or `BankTransaction` be an Entity in an ER diagram?",
            answer: "**Yes.** Entities include both physical objects and conceptual/abstract events that have independent existence and attributes.",
            explanation: "As long as instances are distinguishable and carry properties (e.g., `pnr`, `seat`, `date`), they qualify as entities."
          },
          {
            id: "qr-er-entity-2",
            type: "Comparison",
            question: "How do you decide whether `Department` should be an attribute of `Employee` or a separate Entity?",
            answer: "Make `Department` a separate **Entity** if it has its own attributes (like `budget`, `location`, `manager`) or exists even with zero employees.",
            explanation: "If only a simple label string were needed with no extra properties, an attribute would suffice."
          }
        ]
      },
      {
        id: "dbms-er-entity-set",
        title: "Entity Set",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Entities",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "An **Entity Set** (or **Entity Type** extension) is a collection of similar entities that share the exact same set of attributes and properties—represented as a **rectangle** in Chen's ER notation.",
        whyItExists:
          "Databases store thousands or millions of similar records; defining schemas at the Entity Set level lets us declare attributes, keys, and relationships once for all member entities.",
        howItWorks:
          "- **Intension vs Extension**: The *Entity Type* is the schema definition (`STUDENT(roll_no, name, branch)`), whereas the *Entity Set* is the actual collection of student entities currently in the database at time $t$.\n\n- **Disjoint vs Overlapping Sets**: Entity sets need not be mutually exclusive (e.g., an individual can belong to both `EMPLOYEE` and `ALUMNUS` entity sets).\n\n- **Relational Mapping**: Each strong Entity Set maps to a **Relation (Table)** whose columns are its attributes.",
        keyDetails: [
          "**Notation**: Drawn as a **single rectangle** (strong) or **double rectangle** (weak) with the uppercase singular/plural name inside.",
          "**Uniform Schema**: Every entity in the set shares the same attribute definitions (though values may be `NULL` for optional attributes).",
          "**Key Requirement**: A strong entity set has at least one key attribute uniquely distinguishing its members."
        ],
        workedExample: {
          title: "STUDENT Entity Set in a College DB",
          scenario:
            "3,000 students are enrolled, each possessing `(roll_no, name, gpa)`.",
          expectedOutcome:
            "All 3,000 students form one `STUDENT` Entity Set (single rectangle), which translates to one `Students` SQL table with 3,000 rows."
        },
        visual: {
          title: "Entity Set (`STUDENT`) & Contained Entity Instances",
          caption: "The Entity Set defines the shared schema (rectangle) housing individual entity instances.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "es",
                title: "Entity Set: STUDENT [Rectangle]",
                subtitle: "Shared Attributes: {roll_no (Key), name, gpa}",
                items: [
                  "e1: (101, 'Aarav', 8.9)",
                  "e2: (102, 'Diya', 9.3)",
                  "e3: (103, 'Kabir', 8.1)",
                ],
                tone: "accent",
              },
              {
                id: "tbl",
                title: "Mapped SQL Relation: students",
                items: ["Each entity inside the Entity Set becomes 1 row in the table"],
                tone: "success",
              },
            ],
            links: [
              { from: "es", to: "tbl", label: "ER-to-Relational Mapping" },
            ],
          },
          components: [
            { label: "Entity Type (Schema)", desc: "The structural template `{roll_no, name, gpa}` shared by all members." },
            { label: "Entity Set (Extension)", desc: "The live set `{e1, e2, e3, ...}` currently stored in the database." },
          ],
          walkthroughSteps: [
            "Group all individual student objects sharing `{roll_no, name, gpa}` into the `STUDENT` Entity Set.",
            "Draw `STUDENT` as a single rectangle in the ER diagram with `roll_no` underlined as its key.",
            "Translate the `STUDENT` Entity Set directly into `CREATE TABLE students (...)`."
          ],
        },
        examples: [
          {
            title: "Mapping an Entity Set to a Table",
            description: "The entity set becomes the table; entities become rows.",
            language: "sql",
            code: `CREATE TABLE students (
  roll_no INT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  gpa DECIMAL(3,2)
);`,
            output: `Relation schema created for the STUDENT entity set`
          }
        ],
        complexity: {
          notes: "Membership checks in a strong entity set run in $O(1)$ or $O(\\log N)$ using its primary key index."
        },
        prosCons: {
          advantages: [
            "Defines schema structure once for millions of uniform entity instances"
          ],
          disadvantages: [
            "Struggles when members within the same set need wildly varying attributes (unless using EER subclasses or JSON)"
          ],
          useCases: [
            "Grouping homogeneous objects such as `Customer`, `Product`, `Invoice`, or `Employee`"
          ]
        },
        examPoints: [
          "Exam distinction: **Entity Type** = schema/intension; **Entity Set** = current collection/extension of entities (though texts often use the terms interchangeably).",
          "In ER diagrams, an **Entity Set** is drawn as a **Rectangle**; an individual entity instance is *never* drawn as a separate box."
        ],
        relatedConceptIds: ["dbms-er-entity", "dbms-er-strong-entity", "dbms-rel-relation"],
        quickRevision: [
          {
            id: "qr-er-es-1",
            type: "Conceptual",
            question: "What is the difference between an **Entity Type** and an **Entity Set**?",
            answer: "**Entity Type** is the schema/template (attributes & key), while **Entity Set** is the collection of all entity instances of that type at a given instant.",
            explanation: "Analogous to a class definition vs the set of instantiated objects currently in memory."
          },
          {
            id: "qr-er-es-2",
            type: "Technical",
            question: "What shape represents a regular (strong) Entity Set in Chen's ER notation?",
            answer: "A **single rectangle**.",
            explanation: "Ovals represent attributes, diamonds represent relationships, and double rectangles represent weak entity sets."
          }
        ]
      },
      {
        id: "dbms-er-attributes",
        title: "Attributes",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Attributes",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Attributes** are the descriptive properties or characteristics that define an entity set or a relationship set—drawn as **ovals (ellipses)** connected to their parent rectangle or diamond in Chen's ER notation.",
        whyItExists:
          "Entities without attributes would be empty identifiers; attributes capture the actual facts (names, timestamps, quantities, keys) that queries filter, project, and aggregate.",
        howItWorks:
          "- **Domain Constraint**: Each attribute draws values from a well-defined **Domain** (e.g., `age ∈ [0, 150]`, `email ∈ String`).\n\n- **Key Attributes**: An attribute (or minimal set) whose value uniquely identifies each entity in the set is shown with an **underlined** label inside its oval.\n\n- **Relationship Attributes**: Even relationships can carry descriptive attributes (e.g., `since_date` on `WORKS_IN`, or `grade` on `ENROLLS_IN`).",
        keyDetails: [
          "**Taxonomy**: Attributes are classified along three axes: Simple vs Composite, Single-Valued vs Multi-Valued, and Stored vs Derived.",
          "**Key Attribute Notation**: Underlined text inside the oval (`<u>emp_id</u>`) marks uniqueness.",
          "**Nullability**: Optional attributes may take `NULL` when inapplicable or unknown."
        ],
        workedExample: {
          title: "Classifying Attributes of `EMPLOYEE`",
          scenario:
            "An `EMPLOYEE` has `emp_id`, `full_name (first, last)`, `phone_numbers`, `dob`, and `age`.",
          expectedOutcome:
            "`emp_id` is a Key + Simple + Single-Valued attribute; `full_name` is Composite; `phone_numbers` is Multi-Valued; `age` is Derived from `dob`."
        },
        visual: {
          title: "ER Attribute Notation Taxonomy (Chen's Ovals)",
          caption: "Different oval borders and underlines encode key, multi-valued, derived, and composite semantics.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 200,
            nodes: [
              { id: "emp", x: 260, y: 100, label: "[ EMPLOYEE ]", sub: "Entity Set", highlight: "accent" },
              { id: "id", x: 95, y: 40, label: "emp_id (Key)", sub: "Underlined Oval", highlight: "success" },
              { id: "name", x: 425, y: 40, label: "full_name", sub: "Composite Tree", highlight: "warn" },
              { id: "ph", x: 95, y: 165, label: "(( phone_nos ))", sub: "Double Oval" },
              { id: "age", x: 425, y: 165, label: "( age )", sub: "Dashed Oval" },
            ],
            edges: [
              { from: "emp", to: "id", highlight: true },
              { from: "emp", to: "name" },
              { from: "emp", to: "ph" },
              { from: "emp", to: "age", dashed: true },
            ],
          },
          components: [
            { label: "Key Attribute (`emp_id`)", desc: "Underlined oval; uniquely identifies each entity." },
            { label: "Multi-Valued (`phone_nos`)", desc: "Double-bordered oval; holds 0, 1, or many values per entity." },
            { label: "Derived (`age`)", desc: "Dashed oval; computed dynamically from stored `dob`." },
          ],
          walkthroughSteps: [
            "Attach `emp_id` as an underlined key oval directly to `[EMPLOYEE]`.",
            "Represent composite `full_name` with branching sub-ovals (`first_name`, `last_name`).",
            "Use double oval for `phone_nos` (multi-valued) and dashed oval for `age` (derived from `dob`)."
          ],
        },
        examples: [
          {
            title: "Descriptive Attribute on a Relationship",
            description: "`grade` belongs to the `ENROLLS` relationship, not solely to Student or Course.",
            language: "sql",
            code: `CREATE TABLE enrollments (
  student_id INT REFERENCES students(student_id),
  course_id VARCHAR(10) REFERENCES courses(course_id),
  grade CHAR(2), -- Relationship attribute!
  PRIMARY KEY (student_id, course_id)
);`,
            output: `Relationship attribute grade stored inside M:N junction table`
          }
        ],
        complexity: {
          notes: "Attribute count per table affects tuple width (bytes/row), directly impacting how many rows fit per 8 KB disk page."
        },
        prosCons: {
          advantages: [
            "Rich visual taxonomy expresses structural constraints clearly before writing SQL"
          ],
          disadvantages: [
            "Large ER diagrams become visually cluttered if every entity has 20+ oval nodes (Crow's Foot lists attributes inside the box instead)"
          ],
          useCases: [
            "Schema design reviews, normalization planning, and mapping domain rules to SQL types"
          ]
        },
        examPoints: [
          "Can a **Relationship** have attributes? **Yes!** For example, `enroll_date` or `grade` on `Student — ENROLLS — Course`.",
          "Know the 4 Chen oval styles: **Solid** (simple), **Underlined** (key), **Double** (multi-valued), **Dashed** (derived)."
        ],
        relatedConceptIds: ["dbms-er-simple-composite", "dbms-er-single-multivalued", "dbms-er-derived-attributes", "dbms-rel-attribute"],
        quickRevision: [
          {
            id: "qr-er-attr-1",
            type: "Technical",
            question: "What do a **double oval**, a **dashed oval**, and an **underlined label** mean in Chen's ER diagram?",
            answer: "**Double oval** = Multi-valued attribute; **Dashed oval** = Derived attribute; **Underlined label** = Key attribute.",
            explanation: "These visual cues directly dictate how the attribute maps to SQL tables (separate table, view/expression, or UNIQUE/PK constraint)."
          },
          {
            id: "qr-er-attr-2",
            type: "Conceptual",
            question: "Where is the attribute `hours_worked` placed if an employee works on multiple projects?",
            answer: "On the **`WORKS_ON` M:N relationship** connecting `Employee` and `Project`.",
            explanation: "It depends on the pair `(emp_id, proj_id)`, not on Employee alone or Project alone."
          }
        ]
      },
      {
        id: "dbms-er-simple-composite",
        title: "Simple and Composite Attributes",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Attributes",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Simple (Atomic) Attribute** cannot be subdivided into smaller meaningful components (e.g., `gender`, `salary`), whereas a **Composite Attribute** can be decomposed into finer independent sub-attributes forming a hierarchy (e.g., `Address -> Street, City, Zip`).",
        whyItExists:
          "Choosing between storing a field monolithically vs splitting it into parts determines whether queries can efficiently filter, index, or sort by sub-components like `city` or `last_name`.",
        howItWorks:
          "- **Simple Attribute**: Treated as a single indivisible value; maps directly to one scalar SQL column.\n\n- **Composite Attribute**: Modeled in ER as a parent oval connected to child ovals (which themselves can be composite, e.g., `Street -> HouseNo, StreetName`).\n\n- **Relational Mapping Rule**: Because relational **1NF forbids nested structs** in standard columns, a composite attribute is **flattened** into its simple leaf columns (`addr_street`, `addr_city`, `addr_zip`) inside the table.",
        keyDetails: [
          "**Flattening on SQL Conversion**: Only the *leaf simple components* become columns in the relational table; the composite parent name is discarded or used as a prefix.",
          "**Rule of Thumb**: Make an attribute composite only if applications actually query or validate its individual subparts (e.g., filtering users `WHERE city = 'Pune'`)."
        ],
        workedExample: {
          title: "Flattening `Address` Composite Attribute",
          scenario:
            "`CUSTOMER` has composite attribute `address(street, city, pin_code)` and simple attribute `cust_id`.",
          expectedOutcome:
            "Converting to a 1NF Relational table drops the composite node `address` and creates flat columns `(cust_id, street, city, pin_code)`."
        },
        visual: {
          title: "Composite Attribute Tree & 1NF Relational Flattening",
          caption: "Composite attributes branch hierarchically in ER diagrams and flatten into atomic columns in SQL.",
          spec: {
            kind: "tree",
            viewBoxWidth: 500,
            viewBoxHeight: 200,
            nodes: [
              { id: "cust", x: 250, y: 32, label: "[ CUSTOMER ]", sub: "Entity Set", highlight: "accent" },
              { id: "cid", x: 110, y: 105, label: "cust_id", sub: "Simple (Atomic)", highlight: "success" },
              { id: "addr", x: 340, y: 105, label: "address", sub: "Composite", highlight: "warn" },
              { id: "st", x: 230, y: 175, label: "street", sub: "Leaf Column" },
              { id: "ct", x: 340, y: 175, label: "city", sub: "Leaf Column" },
              { id: "zip", x: 450, y: 175, label: "pin_code", sub: "Leaf Column" },
            ],
            edges: [
              { from: "cust", to: "cid", highlight: true },
              { from: "cust", to: "addr", highlight: true },
              { from: "addr", to: "st" },
              { from: "addr", to: "ct" },
              { from: "addr", to: "zip" },
            ],
          },
          components: [
            { label: "Simple Attribute (`cust_id`)", desc: "Indivisible scalar; maps 1-to-1 to a SQL column." },
            { label: "Composite (`address`)", desc: "Hierarchically decomposes into `street`, `city`, `pin_code` so queries can filter by `city`." },
          ],
          walkthroughSteps: [
            "Model `address` as a composite parent oval branching to `street`, `city`, and `pin_code`.",
            "Keep `cust_id` as a simple atomic oval directly under `CUSTOMER`.",
            "When generating `CREATE TABLE customers`, include only leaf columns `(cust_id, street, city, pin_code)` to obey 1NF."
          ],
        },
        examples: [
          {
            title: "Flattened SQL Columns from Composite Attribute",
            description: "Enables indexed lookups on `city` or `pin_code` without string parsing.",
            language: "sql",
            code: `CREATE TABLE customers (
  cust_id INT PRIMARY KEY,
  street VARCHAR(100),
  city VARCHAR(50),
  pin_code CHAR(6)
);
SELECT cust_id FROM customers WHERE city = 'Bengaluru';`,
            output: `Uses B+ tree index on city directly instead of LIKE '%Bengaluru%'`
          }
        ],
        complexity: {
          notes: "Querying a flattened `city` column takes $O(\\log N)$ with an index vs $O(N)$ full-scan string matching on an unsplit blob."
        },
        prosCons: {
          advantages: [
            "Enables independent indexing, validation, and sorting on subparts like `last_name` or `city`"
          ],
          disadvantages: [
            "Over-splitting fields you never query separately (e.g., splitting a phone number into country/area/line unnecessarily) bloats schemas"
          ],
          useCases: [
            "Names (`first`, `middle`, `last`), postal addresses (`street`, `city`, `state`, `zip`), geo-coordinates"
          ]
        },
        examPoints: [
          "During ER-to-Relational mapping, **only the simple leaf components** of a composite attribute become columns in the resulting table.",
          "A **Simple** attribute is also called an **Atomic** attribute."
        ],
        relatedConceptIds: ["dbms-er-attributes", "dbms-er-single-multivalued", "dbms-norm-1nf"],
        quickRevision: [
          {
            id: "qr-er-sc-1",
            type: "Technical",
            question: "How is a Composite Attribute like `FullName(First, Middle, Last)` converted into a Relational Table?",
            answer: "It is **flattened** into separate atomic columns: `first_name`, `middle_name`, `last_name`.",
            explanation: "Relational First Normal Form (1NF) requires each attribute value to be atomic, so nested composite structures are broken into leaf columns."
          },
          {
            id: "qr-er-sc-2",
            type: "Conceptual",
            question: "Give an example where `DateOfBirth` can be treated as Simple vs Composite.",
            answer: "**Simple** when stored as a single `DATE` column; **Composite** if modeled as separate `(day, month, year)` sub-attributes.",
            explanation: "Granularity depends on whether the application needs separate sub-attributes at the conceptual level."
          }
        ]
      },
      {
        id: "dbms-er-single-multivalued",
        title: "Single-Valued and Multi-Valued Attributes",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Attributes",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Single-Valued Attribute** holds at most one value for a given entity (e.g., `date_of_birth`), whereas a **Multi-Valued Attribute** can hold zero, one, or multiple distinct values simultaneously for a single entity (e.g., `phone_numbers`, `skills`), drawn as a **double oval**.",
        whyItExists:
          "Real-world entities frequently have lists of values (multiple degrees, multiple phone numbers), yet relational tables forbid storing comma-separated lists or variable-length arrays in 1NF columns.",
        howItWorks:
          "- **Single-Valued**: Maps directly to a standard column in the entity's table.\n\n- **Multi-Valued**: Cannot sit inside the parent table without violating **1NF** (or creating ugly `phone1, phone2, phone3` columns).\n\n- **Relational Mapping Rule**: Every Multi-Valued Attribute $A$ of entity $E$ becomes its **own separate relation** $R_A$ containing `(E_PK, A)` with a **Composite Primary Key `(E_PK, A)`** and a Foreign Key referencing $E$.",
        keyDetails: [
          "**Double Oval Notation**: Multi-valued attributes are drawn with concentric double ellipses.",
          "**Always Spawns a New Table**: 1 entity table + 1 child table per multi-valued attribute during relational conversion.",
          "**No `phone1, phone2` Anti-Pattern**: Separate rows allow arbitrary cardinality without wasted `NULL` columns."
        ],
        workedExample: {
          title: "Mapping `EMPLOYEE.skills` to a Normalized Table",
          scenario:
            "Employee `E101 (Asha)` has skills `{'SQL', 'Python', 'Go'}`; `E102 (Vikram)` has `{'Java'}`.",
          expectedOutcome:
            "Create `Employees(emp_id PK, name)` and a second table `EmployeeSkills(emp_id FK, skill)` with Composite PK `(emp_id, skill)` storing 4 rows cleanly."
        },
        visual: {
          title: "Multi-Valued Attribute Conversion to 1NF Child Table",
          caption: "Storing multiple values in one cell violates 1NF; splitting into `(PK, Value)` preserves normalization.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Non-1NF Representation (Multi-Valued Cell Violation)",
            beforeHeaders: ["emp_id", "name", "skills (Multi-Valued!)"],
            beforeRows: [
              ["E101", "Asha", "SQL, Python, Go"],
              ["E102", "Vikram", "Java"],
            ],
            afterTitle: "1NF Relational Conversion (2 Tables)",
            afterTables: [
              {
                name: "Employees (PK: emp_id)",
                headers: ["emp_id", "name"],
                rows: [["E101", "Asha"], ["E102", "Vikram"]],
              },
              {
                name: "EmployeeSkills (PK: emp_id, skill)",
                headers: ["emp_id (FK)", "skill"],
                rows: [
                  ["E101", "SQL"],
                  ["E101", "Python"],
                  ["E101", "Go"],
                  ["E102", "Java"],
                ],
              },
            ],
          },
          components: [
            { label: "Parent Table (`Employees`)", desc: "Retains all single-valued attributes (`emp_id`, `name`)." },
            { label: "Child Table (`EmployeeSkills`)", desc: "Composite PK `(emp_id, skill)` prevents duplicate skill entries per employee." },
          ],
          walkthroughSteps: [
            "Spot the double oval `skills` on `EMPLOYEE` during ER-to-Relational conversion.",
            "Keep single-valued `emp_id` and `name` in `Employees`.",
            "Create `EmployeeSkills(emp_id, skill)` with `emp_id` referencing `Employees` and PK `(emp_id, skill)`."
          ],
        },
        examples: [
          {
            title: "SQL DDL for Multi-Valued Attribute",
            description: "Cascade deletes automatically clean up skill rows if an employee is removed.",
            language: "sql",
            code: `CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  name VARCHAR(80) NOT NULL
);

CREATE TABLE employee_skills (
  emp_id INT REFERENCES employees(emp_id) ON DELETE CASCADE,
  skill VARCHAR(40),
  PRIMARY KEY (emp_id, skill)
);`,
            output: `Clean 1NF representation supporting 0 to N skills per employee`
          }
        ],
        complexity: {
          notes: "Querying an employee's skills requires an indexed `JOIN` or lookup on `emp_id` in $O(\\log N + k)$ where $k$ is the number of skills."
        },
        prosCons: {
          advantages: [
            "Supports unlimited values per entity with zero wasted NULL columns",
            "Satisfies First Normal Form (1NF) and enables fast `WHERE skill = 'SQL'` indexing"
          ],
          disadvantages: [
            "Requires a `JOIN` to reconstruct the full entity profile with all its skills"
          ],
          useCases: [
            "User phone numbers, employee certifications, product tags, email aliases"
          ]
        },
        examPoints: [
          "Classic ER-to-Table count question: An entity set with **2 multi-valued attributes** produces **$1 + 2 = 3$ relational tables**!",
          "The Primary Key of the spawned table is **`(Parent_PK, MultiValued_Attr)`** (assuming the attribute values themselves are atomic)."
        ],
        relatedConceptIds: ["dbms-er-attributes", "dbms-norm-1nf", "dbms-key-composite"],
        quickRevision: [
          {
            id: "qr-er-smv-1",
            type: "Output-Based",
            question: "An ER diagram has 1 strong entity `Student` with 3 simple attributes and 2 multi-valued attributes (`phones`, `hobbies`). How many tables are created in a relational schema?",
            answer: "**3 tables**: `Students`, `StudentPhones`, and `StudentHobbies`.",
            explanation: "Each multi-valued attribute spawns a dedicated 1NF table keyed by `(student_id, attribute_value)`."
          },
          {
            id: "qr-er-smv-2",
            type: "Technical",
            question: "Why not just store `phones` as `'9811..., 9822...'` inside one `VARCHAR` column?",
            answer: "It violates **1NF**, breaks Foreign Key/type validation, and forces slow full-table substring scans instead of indexed equality lookups.",
            explanation: "Relational operators expect one atomic value per column cell."
          }
        ]
      },
      {
        id: "dbms-er-derived-attributes",
        title: "Derived Attributes",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Attributes",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Derived Attribute** is an attribute whose value is not stored permanently on disk, because it can be dynamically computed from other stored attributes or related entities (e.g., `age` from `dob`, or `total_employees` from `COUNT(*)`)—drawn as a **dashed oval**.",
        whyItExists:
          "Storing values that change over time (like `age`) or summarize child rows (like `order_total`) creates stale data risks and unnecessary write amplification if duplicated on disk.",
        howItWorks:
          "- **Stored vs Derived**: The base attribute (`dob`) is **Stored**; the dependent attribute (`age`) is **Derived**.\n\n- **ER-to-Relational Mapping**: Derived attributes are **excluded from base table columns** by default and implemented instead as SQL expressions, **Views**, or **`GENERATED ALWAYS AS`** virtual columns.\n\n- **Materialization Exception**: For expensive aggregations (`account_balance` across 10M ledger rows), engineers may intentionally cache/materialize the derived value using triggers or scheduled batch updates.",
        keyDetails: [
          "**Dashed Oval Notation**: Indicates a computed property rather than raw stored data.",
          "**Zero Table Count Impact**: Derived attributes do NOT create extra tables or stored columns in standard normalization.",
          "**Staleness Prevention**: Computing `age` from `CURRENT_DATE - dob` guarantees it is always accurate on birthdays."
        ],
        workedExample: {
          title: "Computing `age` and `line_total` Dynamically",
          scenario:
            "An entity `PERSON` stores `dob = '2002-05-10'` and derives `age`; an `ORDER_ITEM` stores `(qty = 3, unit_price = 450)` and derives `line_total`.",
          expectedOutcome:
            "Neither `age` nor `line_total` needs manual `UPDATE` jobs; SQL Views or virtual generated columns compute `1350` and current age accurately on read."
        },
        visual: {
          title: "Stored Base Attributes vs Derived Dashed Attribute",
          caption: "Derived attributes compute dynamically from stored columns rather than occupying mutable disk state.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "stored",
                title: "Stored Attributes (Solid Ovals)",
                items: ["dob = '2002-05-10'", "qty = 3, unit_price = 450"],
                tone: "accent",
              },
              {
                id: "fn",
                title: "Derivation Formula (SQL View / Expr)",
                items: ["EXTRACT(YEAR FROM AGE(dob))", "qty * unit_price"],
                tone: "warn",
              },
              {
                id: "der",
                title: "Derived Attributes (Dashed Ovals)",
                items: ["age = 24 (Always Fresh!)", "line_total = 1350"],
                tone: "success",
              },
            ],
            links: [
              { from: "stored", to: "fn", label: "Read Base" },
              { from: "fn", to: "der", label: "Compute" },
            ],
          },
          components: [
            { label: "Stored Base Columns", desc: "Persisted on disk inside the table (`dob`, `qty`, `unit_price`)." },
            { label: "Derivation Expression", desc: "Evaluated on query read via a View or `GENERATED` virtual column." },
          ],
          walkthroughSteps: [
            "Store immutable facts (`dob`, `qty`, `unit_price`) as regular columns in the table.",
            "Omit `age` and `line_total` from base `INSERT` statements so they cannot drift out of sync.",
            "Expose the derived fields cleanly through a SQL `VIEW` or `GENERATED ALWAYS AS` expression."
          ],
        },
        examples: [
          {
            title: "Derived Attributes via Generated Column & View",
            description: "Modern SQL computes derived columns automatically without manual maintenance.",
            language: "sql",
            code: `CREATE TABLE order_items (
  item_id INT PRIMARY KEY,
  qty INT NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(12,2) GENERATED ALWAYS AS (qty * unit_price) VIRTUAL
);

CREATE VIEW v_persons AS
SELECT person_id, name, AGE(CURRENT_DATE, dob) AS age FROM persons;`,
            output: `line_total and age stay 100% consistent with base values`
          }
        ],
        complexity: {
          notes: "Virtual derived columns add $O(1)$ CPU arithmetic per row read while saving disk storage and write I/O."
        },
        prosCons: {
          advantages: [
            "Eliminates update anomalies and stale time-dependent fields",
            "Saves storage space by avoiding redundant summary columns"
          ],
          disadvantages: [
            "Aggregate derived attributes (like `total_spent` over millions of orders) can be slow if recomputed on every read without caching/indexing"
          ],
          useCases: [
            "Age from DOB, GPA from course grades, order subtotals, duration from `end_time - start_time`"
          ]
        },
        examPoints: [
          "**Dashed oval** in Chen's ER notation = **Derived Attribute**.",
          "In standard ER-to-Relational mapping, derived attributes are **not stored** as base columns (unless intentionally denormalized for read performance)."
        ],
        relatedConceptIds: ["dbms-er-attributes", "dbms-er-simple-composite", "dbms-three-schema"],
        quickRevision: [
          {
            id: "qr-er-der-1",
            type: "Conceptual",
            question: "Why should `age` be modeled as a Derived Attribute instead of a Stored Attribute in an employee table?",
            answer: "Because `age` changes every year and would become stale unless updated daily, whereas `dob` is immutable and yields exact `age` anytime.",
            explanation: "Storing `dob` and deriving `age` prevents silent staleness and saves unnecessary nightly `UPDATE` writes."
          },
          {
            id: "qr-er-der-2",
            type: "Technical",
            question: "When might a DBA intentionally materialize (store) a derived attribute like `order_total`?",
            answer: "When computing it on the fly requires scanning/summing thousands of child rows on high-traffic read endpoints.",
            explanation: "This is a deliberate denormalization trade-off protected by transactions or triggers."
          }
        ]
      },
      {
        id: "dbms-er-relationships",
        title: "Relationships",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Relationships",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Relationship** is an association among two or more entities, while a **Relationship Set** groups associations of the same type—represented as a **diamond** in Chen's ER notation and characterized by its **degree** (unary, binary, ternary).",
        whyItExists:
          "Isolated entity tables cannot answer business questions like *who enrolled in which course* or *which supplier shipped which part to which project*; relationships capture these structural connections.",
        howItWorks:
          "- **Degree of a Relationship**: Number of participating entity roles: **Unary/Recursive** (degree 1, e.g., `Employee SUPERVISES Employee`), **Binary** (degree 2, most common, e.g., `Student ENROLLS Course`), **Ternary** (degree 3, e.g., `Supplier SUPPLIES Part TO Project`).\n\n- **Role Names**: Essential on recursive relationships to distinguish roles (`manager` vs `subordinate`).\n\n- **Relational Mapping**: Binary `1:1` or `1:N` relationships embed a Foreign Key on the `N`-side table; `M:N` or ternary relationships create a dedicated **junction (associative) table**.",
        keyDetails: [
          "**Diamond Notation**: Connects participating entity rectangles via lines.",
          "**Binary Dominance**: Most domain interactions decompose cleanly into binary relationships, though true ternary semantics cannot always be split into three binary links without losing information.",
          "**Associative Attributes**: Relationships can own attributes (e.g., `quantity` on `SUPPLIES`)."
        ],
        workedExample: {
          title: "Recursive (`SUPERVISES`) vs Ternary (`SUPPLIES`) Relationships",
          scenario:
            "Model: (1) an employee supervising other employees, and (2) a supplier delivering a specific part to a specific project.",
          expectedOutcome:
            "(1) uses a **Unary (Recursive)** relationship on `EMPLOYEE` with roles `supervisor` and `subordinate`; (2) uses a **Ternary** diamond linking `Supplier`, `Part`, and `Project`."
        },
        visual: {
          title: "Relationship Degrees: Unary (Recursive), Binary & Ternary",
          caption: "Degree counts the participating entity roles connected to the relationship diamond.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 530,
            viewBoxHeight: 205,
            nodes: [
              { id: "e1", x: 95, y: 50, label: "[ EMPLOYEE ]", sub: "Unary Entity", highlight: "accent" },
              { id: "r1", x: 95, y: 150, label: "< SUPERVISES >", sub: "Degree 1", highlight: "warn" },
              { id: "s", x: 255, y: 45, label: "[ Supplier ]", highlight: "success" },
              { id: "r3", x: 350, y: 120, label: "< SUPPLIES >", sub: "Degree 3 (Ternary)", highlight: "warn" },
              { id: "p", x: 445, y: 45, label: "[ Part ]", highlight: "success" },
              { id: "pr", x: 350, y: 185, label: "[ Project ]", highlight: "success" },
            ],
            edges: [
              { from: "e1", to: "r1", weight: "supervisor", highlight: true },
              { from: "e1", to: "r1", weight: "subordinate", dashed: true },
              { from: "s", to: "r3", highlight: true },
              { from: "p", to: "r3", highlight: true },
              { from: "r3", to: "pr", highlight: true },
            ],
          },
          components: [
            { label: "Unary `<SUPERVISES>`", desc: "Connects `EMPLOYEE` back to itself using explicit role labels." },
            { label: "Ternary `<SUPPLIES>`", desc: "Binds `(Supplier, Part, Project)` simultaneously as a single 3-way fact." },
          ],
          walkthroughSteps: [
            "For self-referential hierarchies, connect `EMPLOYEE` twice to `<SUPERVISES>` with roles `supervisor` and `subordinate`.",
            "In SQL, implement `<SUPERVISES>` via a self-referencing Foreign Key `manager_id REFERENCES employees(emp_id)`.",
            "For ternary `<SUPPLIES>`, create a junction table `Supplies(supplier_id, part_id, project_id, qty)`."
          ],
        },
        examples: [
          {
            title: "Implementing Unary & Ternary Relationships in SQL",
            description: "Self-referencing FK handles unary; 3-FK junction handles ternary.",
            language: "sql",
            code: `-- Unary (Recursive) Relationship
CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  name VARCHAR(80),
  manager_id INT REFERENCES employees(emp_id)
);

-- Ternary Relationship
CREATE TABLE supplies (
  supplier_id INT,
  part_id INT,
  project_id INT,
  qty INT NOT NULL,
  PRIMARY KEY (supplier_id, part_id, project_id)
);`,
            output: `Both recursive supervision and 3-way supply links enforced via keys`
          }
        ],
        complexity: {
          notes: "Recursive SQL queries (`WITH RECURSIVE`) traverse an $h$-level management tree in $O(h)$ iterations."
        },
        prosCons: {
          advantages: [
            "Accurately captures domain associations of any degree before choosing SQL foreign-key layouts"
          ],
          disadvantages: [
            "Replacing a true ternary relationship with 3 binary relationships can cause a **connection trap** (false implied triplets)"
          ],
          useCases: [
            "Org charts (unary), enrollments (binary), multi-party contracts or prescriptions (ternary)"
          ]
        },
        examPoints: [
          "**Degree** of a relationship = number of participating entity sets (1 = Unary, 2 = Binary, 3 = Ternary).",
          "A **Ternary** relationship is NOT equivalent to three Binary relationships—splitting it loses which specific 3-tuple `(S, P, J)` occurred together."
        ],
        relatedConceptIds: ["dbms-er-cardinality", "dbms-er-participation", "dbms-er-diagram"],
        quickRevision: [
          {
            id: "qr-er-rel-1",
            type: "Conceptual",
            question: "What is a **Recursive (Unary) Relationship**, and why does it require **role names**?",
            answer: "A relationship where the **same entity set participates more than once** in different roles (e.g., `Employee` as `manager` and `subordinate`).",
            explanation: "Role names disambiguate the two edges connecting the single rectangle to the diamond."
          },
          {
            id: "qr-er-rel-2",
            type: "Technical",
            question: "How does a Ternary relationship `Doctor — PRESCRIBES — Patient & Medicine` map to relational tables?",
            answer: "Into a **single junction table** `Prescriptions(doctor_id, patient_id, med_id, ...)` referencing all three entity tables.",
            explanation: "Using three separate binary tables cannot tell which doctor prescribed which medicine to which patient."
          }
        ]
      },
      {
        id: "dbms-er-cardinality",
        title: "Cardinality",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Constraints",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Mapping Cardinality (Cardinality Ratio)** specifies the maximum number of entities to which another entity can be associated via a relationship set—categorized for binary relationships as **1:1**, **1:N**, **N:1**, and **M:N**.",
        whyItExists:
          "Cardinality directly dictates **Foreign Key placement** and **table count** when translating an ER diagram into a normalized relational database.",
        howItWorks:
          "- **One-to-One (1:1)**: Each entity in $A$ links to at most one entity in $B$, and vice versa (e.g., `Person — Passport`). Merge tables or place FK + `UNIQUE` on either side (prefer total-participation side).\n\n- **One-to-Many (1:N) / Many-to-One (N:1)**: One entity in $A$ links to many in $B$, while each in $B$ links to at most one in $A$ (e.g., `Department 1:N Employee`). **Rule**: Place the Foreign Key of the `1`-side inside the **`N`-side** table.\n\n- **Many-to-Many (M:N)**: Entities on both sides can link to many on the opposite side (e.g., `Student M:N Course`). **Rule**: Create a separate **Junction Table** holding FKs to both sides.",
        keyDetails: [
          "**1:N FK Placement Rule**: Always put `Dept_ID` inside `Employees` (the `N` side), NEVER a comma list of employee IDs inside `Departments`.",
          "**M:N Junction Rule**: An `M:N` relationship *always* produces a third relational table whose PK is `(A_PK, B_PK)`.",
          "**Arrow vs Number Notation**: In textbook Chen diagrams, an arrow (`->`) toward an entity means `'at most 1'` (`1` side); a plain line means `'many'` (`N` side)."
        ],
        workedExample: {
          title: "Converting `1:N` vs `M:N` into SQL Tables",
          scenario:
            "Convert `Department (1) — EMPLOYS — (N) Employee` and `Student (M) — TAKES — (N) Course`.",
          expectedOutcome:
            "`Department 1:N Employee` needs only **2 tables** (`Departments`, `Employees(dept_id FK)`); `Student M:N Course` requires **3 tables** (`Students`, `Courses`, `Enrollments(student_id, course_id)`)."
        },
        visual: {
          title: "Cardinality Ratio Mapping Rules (`1:1`, `1:N`, `M:N`)",
          caption: "Cardinality determines whether a Foreign Key sits in an existing table or requires a new junction table.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "c11",
                title: "1 : 1 (Person — Passport)",
                items: ["Place FK + UNIQUE on one side (ideally Total Participation side)", "Tables needed: 2 (or merged into 1)"],
                tone: "accent",
              },
              {
                id: "c1n",
                title: "1 : N (Department — Employee)",
                items: ["Embed 1-side PK (dept_id) as FK inside N-side table (Employees)", "Tables needed: 2"],
                tone: "success",
              },
              {
                id: "cmn",
                title: "M : N (Student — Course)",
                items: ["Create Junction Table Enrollments(student_id FK, course_id FK)", "Tables needed: 3"],
                tone: "warn",
              },
            ],
          },
          components: [
            { label: "1:N Rule", desc: "Foreign Key always migrates from the `1` side into the `N` side." },
            { label: "M:N Rule", desc: "Always creates an associative junction table with Composite PK `(PK_A, PK_B)`." },
          ],
          walkthroughSteps: [
            "Check maximum associations on both sides of the relationship diamond.",
            "For `1:1`, add `UNIQUE` on the Foreign Key column so no two rows point to the same parent.",
            "For `1:N`, put the parent FK on the `N` side; for `M:N`, generate a third junction table."
          ],
        },
        examples: [
          {
            title: "Enforcing 1:1 vs 1:N in SQL DDL",
            description: "Adding `UNIQUE` on a Foreign Key turns a `1:N` link into `1:1`.",
            language: "sql",
            code: `-- 1:N (Multiple employees can share dept_id)
CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  dept_id INT REFERENCES departments(dept_id)
);

-- 1:1 (At most one passport per citizen)
CREATE TABLE passports (
  passport_no VARCHAR(20) PRIMARY KEY,
  citizen_id INT UNIQUE NOT NULL REFERENCES citizens(citizen_id)
);`,
            output: `UNIQUE + FK enforces strict 1:1 cardinality at the database engine level`
          }
        ],
        complexity: {
          notes: "`1:N` joins require 1 join step; `M:N` requires 2 joins (`Students ⋈ Enrollments ⋈ Courses`)."
        },
        prosCons: {
          advantages: [
            "Mechanical, unambiguous rules convert ER cardinalities into 3NF-ready SQL schemas"
          ],
          disadvantages: [
            "Changing `1:N` to `M:N` later in production requires migrating the embedded FK into a new junction table"
          ],
          useCases: [
            "Every relational database schema design from ER diagrams"
          ]
        },
        examPoints: [
          "**Exam Favorite**: A `1:N` binary relationship requires **2 tables** (with FK on the `N`-side); an `M:N` binary relationship requires **3 tables**.",
          "In **1:1**, if one side has **Total Participation** and the other Partial, put the Foreign Key on the **Total Participation side** to avoid `NULL`s!"
        ],
        relatedConceptIds: ["dbms-er-participation", "dbms-er-relationships", "dbms-key-foreign"],
        quickRevision: [
          {
            id: "qr-er-card-1",
            type: "Technical",
            question: "In a `1:N` relationship between `Publisher (1)` and `Book (N)`, which table gets the Foreign Key?",
            answer: "The **`Book` table (the `N` side)** gets `publisher_id` as a Foreign Key.",
            explanation: "Each book has at most one publisher, so storing `publisher_id` in `Book` keeps every column atomic (1NF)."
          },
          {
            id: "qr-er-card-2",
            type: "Output-Based",
            question: "How is a `1:1` relationship enforced in SQL so two rows in Table B cannot reference the same row in Table A?",
            answer: "Add a **`UNIQUE`** constraint on the Foreign Key column in Table B.",
            explanation: "A regular Foreign Key allows duplicates (`1:N`); `FK + UNIQUE` restricts each parent key to at most one child (`1:1`)."
          }
        ]
      },
      {
        id: "dbms-er-participation",
        title: "Participation Constraints",
        difficulty: "Intermediate",
        estimatedReadMins: 4,
        subtopic: "Constraints",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Participation Constraints** specify the *minimum* number of relationship instances an entity must participate in: **Total Participation (Mandatory)** means *every* entity in the set must participate (`min >= 1`, **double line**), whereas **Partial Participation (Optional)** allows some entities to remain unlinked (`min = 0`, **single line**).",
        whyItExists:
          "Cardinality (`1:1`, `1:N`) only specifies the *maximum* links; without participation constraints, you cannot enforce business rules like *'every order must belong to a customer'* or *'every department must have a manager'*.",
        howItWorks:
          "- **Total Participation (`min = 1`)**: Drawn as a **double line** between the entity rectangle and the relationship diamond. For example, every `Loan` entity must be linked to at least one `Customer`.\n\n- **Partial Participation (`min = 0`)**: Drawn as a **single line**. A `Customer` may exist in the database without currently holding any `Loan`.\n\n- **SQL Translation**: When the `N` side (or FK holder) has Total Participation in a `1:N` or `1:1` relationship, mark its Foreign Key column **`NOT NULL`**! Conversely, Total Participation on the `1` side (e.g., *every department has at least one employee*) cannot be enforced by `NOT NULL` alone—it requires triggers or assertions.",
        keyDetails: [
          "**Min-Max Notation `(min, max)`**: Combines Participation (`min`) and Cardinality (`max`) in one pair, e.g., `(1, 1)` = Total & at-most-one; `(0, N)` = Partial & many.",
          "**Weak Entities Always Have Total Participation**: A weak entity cannot exist without its identifying owner (`double line`).",
          "**NOT NULL Rule**: `FK NOT NULL` enforces Total Participation on the table holding the Foreign Key."
        ],
        workedExample: {
          title: "`Department (Partial) — EMPLOYS — Employee (Total)`",
          scenario:
            "Every employee must belong to 1 department, while a newly created department might initially have 0 employees.",
          expectedOutcome:
            "`Employee` has **Total Participation** `(1, 1)` (double line -> `dept_id INT NOT NULL REFERENCES departments`), while `Department` has **Partial Participation** `(0, N)` (single line)."
        },
        visual: {
          title: "Total (Double Line) vs Partial (Single Line) Participation",
          caption: "Total participation requires every entity in the set to connect to at least one relationship edge.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 500,
            viewBoxHeight: 190,
            nodes: [
              { id: "d", x: 105, y: 95, label: "[ Department ]", sub: "Partial (0, N)", highlight: "accent" },
              { id: "rel", x: 255, y: 95, label: "< EMPLOYS >", sub: "1 : N", highlight: "warn" },
              { id: "e", x: 405, y: 95, label: "[ Employee ]", sub: "Total (1, 1)", highlight: "success" },
            ],
            edges: [
              { from: "d", to: "rel", weight: "Single Line (0..N)", dashed: true },
              { from: "rel", to: "e", weight: "Double Line (1..1)", highlight: true },
            ],
          },
          components: [
            { label: "Partial (`Department`)", desc: "Single line `(0, N)`: a new department may have 0 employees." },
            { label: "Total (`Employee`)", desc: "Double line `(1, 1)`: every employee MUST reference a valid department (`dept_id NOT NULL`)." },
          ],
          walkthroughSteps: [
            "Determine minimum participation: Can a department exist with 0 employees? Yes -> Partial (`0`).",
            "Can an employee exist without a department? No -> Total (`1`).",
            "Enforce `Employee`'s total participation in SQL with `dept_id INT NOT NULL REFERENCES departments(dept_id)`."
          ],
        },
        examples: [
          {
            title: "Enforcing Total Participation via `NOT NULL` Foreign Key",
            description: "Prevents inserting an orphan employee lacking a department.",
            language: "sql",
            code: `CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(60) NOT NULL
);

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  dept_id INT NOT NULL REFERENCES departments(dept_id) -- Total participation!
);`,
            output: `INSERT INTO employees(emp_id, name, dept_id) VALUES (1, 'Asha', NULL) -> ERROR!`
          }
        ],
        complexity: {
          notes: "`NOT NULL` check on insert is $O(1)$, plus $O(\\log N)$ FK index probe in parent table."
        },
        prosCons: {
          advantages: [
            "Prevents orphan business records directly at the database integrity layer"
          ],
          disadvantages: [
            "Enforcing Total Participation on the `1`-side (e.g., every department must have $\\ge 1$ employee) causes chicken-and-egg insert cycles unless using `DEFERRABLE` constraints or triggers"
          ],
          useCases: [
            "Mandatory parent links: InvoiceLine -> Invoice, Order -> Customer, Weak Entity -> Owner"
          ]
        },
        examPoints: [
          "**Double line** = **Total Participation** (every entity participates, $min \\ge 1$); **Single line** = **Partial Participation** ($min = 0$).",
          "If a `1:1` relationship has Total Participation on side `B` and Partial on side `A`, placing the FK (`NOT NULL UNIQUE`) inside `B` guarantees zero `NULL` values and lets `A` merge or stay clean."
        ],
        relatedConceptIds: ["dbms-er-cardinality", "dbms-er-weak-entity", "dbms-rel-constraints"],
        quickRevision: [
          {
            id: "qr-er-part-1",
            type: "Technical",
            question: "How is **Total Participation** on the `N` side of a `1:N` relationship enforced in SQL DDL?",
            answer: "By adding **`NOT NULL`** to the Foreign Key column in the `N`-side table.",
            explanation: "Because each row on the `N` side holds the FK, forbidding `NULL` forces every entity to reference an existing parent row."
          },
          {
            id: "qr-er-part-2",
            type: "Conceptual",
            question: "In `(min, max)` notation, what does `(1, 1)` on an entity mean?",
            answer: "**Total Participation** (`min = 1`) and **at-most-one cardinality** (`max = 1`) — every entity participates in *exactly one* relationship instance.",
            explanation: "Every instance must have at least 1 and at most 1 link."
          }
        ]
      },
      {
        id: "dbms-er-weak-entity",
        title: "Weak Entity",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Entities",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Weak Entity Set** is an entity set that lacks sufficient attributes to form a Primary Key of its own and depends for its existence and identification on an **Identifying (Owner) Strong Entity Set**—drawn as a **double rectangle** linked via a **double diamond**.",
        whyItExists:
          "Sub-items like `Dependent(name, relation)` of an Employee or `Room(room_no)` inside a `Building` often reuse numbers/names across different parents, so they only become unique when paired with their owner's key.",
        howItWorks:
          "- **Partial Key (Discriminator)**: A weak entity has a *partial key* (drawn with a **dashed underline**, e.g., `dep_name` or `room_no`) that distinguishes siblings *within the same owner*.\n\n- **Total Participation**: Every weak entity must participate in the **Identifying Relationship** (double diamond + double line) with its owner.\n\n- **Primary Key Construction**: When mapped to a relational table, the weak entity's Primary Key is **`(Owner_PK, Partial_Key)`** with `ON DELETE CASCADE` on the owner's Foreign Key.",
        keyDetails: [
          "**Visual Checklist**: Double rectangle (Weak Entity) + Double diamond (Identifying Relationship) + Double line (Total Participation) + Dashed underline (Partial Key).",
          "**Existence Dependency**: Deleting the owner automatically deletes all its weak entities.",
          "**Not Every Existence Dependency is Weak**: A child with its own globally unique surrogate ID (e.g., `order_item_id`) can be modeled as a strong entity even if existence-dependent."
        ],
        workedExample: {
          title: "`EMPLOYEE` (Owner) and `DEPENDENT` (Weak Entity)",
          scenario:
            "Employee `E101` has dependent `Riya (Daughter)`; Employee `E102` also has a dependent named `Riya (Spouse)`.",
          expectedOutcome:
            "`dep_name = 'Riya'` cannot be a Primary Key alone. Combining `emp_id` + `dep_name` forms Composite PK `(emp_id, dep_name)` in `Dependents`."
        },
        visual: {
          title: "Weak Entity (`DEPENDENT`) & Identifying Relationship",
          caption: "Combining Owner PK (`emp_id`) with Partial Key (`dep_name`) creates a globally unique Composite PK.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 520,
            viewBoxHeight: 200,
            nodes: [
              { id: "own", x: 95, y: 100, label: "[ EMPLOYEE ]", sub: "Strong Owner (PK: emp_id)", highlight: "accent" },
              { id: "rel", x: 255, y: 100, label: "<< HAS_DEP >>", sub: "Double Diamond (1:N)", highlight: "warn" },
              { id: "wk", x: 420, y: 100, label: "[[ DEPENDENT ]]", sub: "Double Rect (Weak)", highlight: "success" },
              { id: "pk", x: 420, y: 175, label: "dep_name (Dashed)", sub: "Partial Key" },
            ],
            edges: [
              { from: "own", to: "rel", weight: "Partial (0..N)" },
              { from: "rel", to: "wk", weight: "Total (Double Line)", highlight: true },
              { from: "wk", to: "pk", dashed: true },
            ],
          },
          components: [
            { label: "Owner (`EMPLOYEE`)", desc: "Strong entity providing `emp_id` for identification." },
            { label: "Identifying Relationship (`<<HAS_DEP>>`)", desc: "Double diamond always `1:N` (or `1:1`) from owner to weak entity." },
            { label: "Partial Key (`dep_name`)", desc: "Dashed underline; unique only when prefixed by `emp_id`." },
          ],
          walkthroughSteps: [
            "Check if `DEPENDENT` has a globally unique attribute of its own—it does not (`dep_name` repeats across employees).",
            "Draw `DEPENDENT` as a double rectangle, `HAS_DEP` as a double diamond, and total participation (double line) on `DEPENDENT`.",
            "Map to SQL table `dependents(emp_id, dep_name, relation)` with `PRIMARY KEY (emp_id, dep_name)` and `ON DELETE CASCADE`."
          ],
        },
        examples: [
          {
            title: "SQL Mapping of a Weak Entity Set",
            description: "Composite PK combines Owner FK + Partial Key with cascading deletion.",
            language: "sql",
            code: `CREATE TABLE dependents (
  emp_id INT REFERENCES employees(emp_id) ON DELETE CASCADE,
  dep_name VARCHAR(60),
  relationship VARCHAR(30),
  PRIMARY KEY (emp_id, dep_name)
);`,
            output: `(101, 'Riya') and (102, 'Riya') coexist uniquely; deleting emp 101 removes its dependents`
          }
        ],
        complexity: {
          notes: "B+ tree clustered on `(emp_id, dep_name)` keeps all dependents of an employee physically adjacent on disk for $O(\\log N)$ range fetch."
        },
        prosCons: {
          advantages: [
            "Eliminates artificial surrogate IDs for tightly scoped child sub-records",
            "Enforces automatic lifecycle cleanup via `ON DELETE CASCADE`"
          ],
          disadvantages: [
            "Requires carrying composite keys downward if another entity references the weak entity"
          ],
          useCases: [
            "Building -> Rooms, Employee -> Dependents, Course -> Sections, BankBranch -> LoanPayments"
          ]
        },
        examPoints: [
          "A weak entity set **always** has **Total Participation** in its identifying relationship.",
          "A weak entity's key is called a **Partial Key (or Discriminator)** and is marked with a **dashed underline**.",
          "In relational conversion, a weak entity requires **NO extra junction table**—it gets its own table whose PK is `(Owner_PK, Partial_Key)`."
        ],
        relatedConceptIds: ["dbms-er-strong-entity", "dbms-er-participation", "dbms-key-composite"],
        quickRevision: [
          {
            id: "qr-er-weak-1",
            type: "Conceptual",
            question: "Can a Weak Entity have Partial Participation in its identifying relationship?",
            answer: "**No.** A weak entity *must* have **Total Participation** in its identifying relationship.",
            explanation: "Because a weak entity has no Primary Key of its own, it cannot be uniquely identified or exist without an owner entity."
          },
          {
            id: "qr-er-weak-2",
            type: "Technical",
            question: "What is the Primary Key of a mapped Weak Entity table if the Owner PK is `building_id` and the Partial Key is `room_no`?",
            answer: "The composite key **`(building_id, room_no)`**.",
            explanation: "`building_id` is a Foreign Key referencing `Buildings` and `room_no` is the discriminator."
          }
        ]
      },
      {
        id: "dbms-er-strong-entity",
        title: "Strong Entity",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Entities",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Strong (Regular) Entity Set** is an entity set that possesses a **Primary Key** of its own, enabling every member entity to be uniquely identified independently without borrowing keys from any other entity set.",
        whyItExists:
          "Strong entities form the independent structural anchors of a schema—parent tables like `Customers`, `Products`, and `Employees` that exist on their own and anchor foreign-key references.",
        howItWorks:
          "- **Self-Contained Key**: Has at least one key attribute (underlined solid oval, e.g., `student_id` or `isbn`).\n\n- **Optional Participation**: Usually participates partially or totally in relationships, without depending on another entity for identity.\n\n- **ER Notation & Mapping**: Drawn as a **single rectangle**; maps directly to an independent relational table with its own standalone Primary Key.",
        keyDetails: [
          "**Single Rectangle**: Standard Chen ER symbol for strong entities.",
          "**Independent Existence**: Deleting a related entity (like an `Order`) does not force deletion of the strong `Customer` entity.",
          "**Anchor for Weak Entities**: Every weak entity must ultimately trace back to a strong owner entity."
        ],
        workedExample: {
          title: "`CUSTOMER` vs `PAYMENT` (Strong vs Weak)",
          scenario:
            "A bank tracks `CUSTOMER(cust_id, name)` and `LOAN_PAYMENT(payment_no, amount, date)` where `payment_no` restarts at `1` for every loan.",
          expectedOutcome:
            "`CUSTOMER` is a **Strong Entity** (has global PK `cust_id`), whereas `LOAN_PAYMENT` is a **Weak Entity** needing `loan_id + payment_no`."
        },
        visual: {
          title: "Strong Entity vs Weak Entity Structural Comparison",
          caption: "Strong entities carry their own Primary Key; weak entities borrow an owner's Primary Key.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "strong",
                title: "Strong Entity: [ CUSTOMER ]",
                subtitle: "Single Rectangle",
                items: ["Independent PK: cust_id", "Solid Underlined Key Oval", "Can exist without relationships"],
                tone: "success",
              },
              {
                id: "weak",
                title: "Weak Entity: [[ LOAN_PAYMENT ]]",
                subtitle: "Double Rectangle",
                items: ["No standalone PK (Partial: payment_no)", "Dashed Underlined Oval", "Requires Owner FK + Total Participation"],
                tone: "warn",
              },
            ],
          },
          components: [
            { label: "Strong Entity (`CUSTOMER`)", desc: "Stands alone in `CREATE TABLE customers (cust_id INT PRIMARY KEY, ...)`." },
            { label: "Weak Entity (`LOAN_PAYMENT`)", desc: "Needs `(loan_id, payment_no)` as its composite PK." },
          ],
          walkthroughSteps: [
            "Check if the entity set possesses an attribute (or set) uniquely identifying all instances globally.",
            "If yes (`cust_id`), classify as a **Strong Entity** (single rectangle, solid underline on key).",
            "If no (`payment_no` only unique per loan), classify as a **Weak Entity** (double rectangle)."
          ],
        },
        comparisonTable: {
          title: "Strong Entity vs Weak Entity",
          headers: ["Feature", "Strong Entity", "Weak Entity"],
          rows: [
            ["Primary Key", "Has its own Primary Key", "Has only a Partial Key (Discriminator)"],
            ["ER Shape", "Single rectangle", "Double rectangle"],
            ["Relationship Symbol", "Single diamond", "Double diamond (Identifying)"],
            ["Participation", "May be Partial or Total", "Always Total toward Owner"],
            ["Existence", "Independent", "Dependent on Owner entity"],
          ],
        },
        examples: [
          {
            title: "Standalone Strong Entity Table",
            description: "Independent Primary Key with no required parent Foreign Key.",
            language: "sql",
            code: `CREATE TABLE customers (
  cust_id INT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE
);`,
            output: `Strong entity table created; rows exist independently`
          }
        ],
        complexity: {
          notes: "Direct Primary Key index lookup runs in $O(\\log N)$ without needing a composite owner prefix."
        },
        prosCons: {
          advantages: [
            "Simple standalone Primary Key simplifies Foreign Key references across the schema"
          ],
          disadvantages: [
            "Introducing artificial surrogate IDs on truly dependent sub-records can hide natural parent-scoped uniqueness unless a unique constraint is also added"
          ],
          useCases: [
            "Core domain anchors: Users, Products, Accounts, Departments, Courses"
          ]
        },
        examPoints: [
          "A Strong Entity is also called a **Regular Entity** or **Owner/Parent Entity** when paired with a weak entity.",
          "If you assign an artificial global ID like `payment_id` to `LOAN_PAYMENT`, it becomes a **Strong Entity** in the ER model."
        ],
        relatedConceptIds: ["dbms-er-weak-entity", "dbms-er-entity-set", "dbms-key-primary"],
        quickRevision: [
          {
            id: "qr-er-strong-1",
            type: "Comparison",
            question: "What is the fundamental criterion distinguishing a Strong Entity from a Weak Entity?",
            answer: "A **Strong Entity** has enough attributes to form its own **Primary Key**, whereas a Weak Entity does not and borrows its Owner's key.",
            explanation: "This key independence also gives the strong entity independent existence."
          },
          {
            id: "qr-er-strong-2",
            type: "Conceptual",
            question: "Must a Strong Entity always have Partial Participation in relationships?",
            answer: "**No.** A Strong Entity can have either Partial or Total participation (e.g., every `Employee` must belong to a `Department`).",
            explanation: "Participation depends on business rules; only *Weak Entities* are strictly forced to have Total Participation in their identifying relationship."
          }
        ]
      },
      {
        id: "dbms-er-diagram",
        title: "ER Diagram",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Complete Design & Mapping",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "An **Entity-Relationship Diagram (ERD)** is the complete graphical blueprint of a conceptual database schema—combining **Entity Sets**, **Attributes**, **Relationships**, **Cardinalities**, **Participation Constraints**, and **Weak Entities** into a single visual model ready for relational conversion.",
        whyItExists:
          "An ERD catches missing keys, ambiguous many-to-many links, and redundant attributes *on paper* before expensive SQL migrations and production data backfills occur.",
        howItWorks:
          "- **Chen's Notation**: Uses rectangles (entities), ovals (attributes), diamonds (relationships), double lines (total participation), and numbers/arrows (cardinality).\n\n- **Crow's Foot (IE) Notation**: Popular in industry tools—lists attributes inside entity boxes and uses `|`, `O`, and `<` crow's-foot prongs on connecting lines to show `(min, max)` cardinality compactly.\n\n- **7-Step ER-to-Relational Reduction**: (1) Strong entities -> tables; (2) Weak entities -> tables with `(Owner_PK, PartialKey)`; (3) `1:1` -> FK+UNIQUE on total side; (4) `1:N` -> FK on `N` side; (5) `M:N` -> junction table; (6) Multi-valued attributes -> separate tables; (7) N-ary relationships -> N-key junction table.",
        keyDetails: [
          "**Table Count Formula**: Strong Entities + Weak Entities + M:N/N-ary Relationships + Multi-Valued Attributes = Total Relational Tables (assuming 1:1/1:N merge FKs cleanly).",
          "**Composite Attributes Flatten**: Only leaf attributes appear as columns.",
          "**Derived Attributes Excluded**: Computed via SQL Views/expressions rather than stored."
        ],
        workedExample: {
          title: "Complete University ERD to Relational Schema",
          scenario:
            "Design an ERD with `Department(dept_id, name)`, `Student(roll_no, name, phones*)`, `Course(c_id, title)` where `Department 1:N Student` (Total on Student) and `Student M:N Course` with `grade`.",
          expectedOutcome:
            "3 strong entities + 1 M:N (`ENROLLS`) + 1 multi-valued (`phones`) = **5 relational tables**: `Departments`, `Students(dept_id FK NOT NULL)`, `Courses`, `Enrollments(roll_no, c_id, grade)`, and `StudentPhones(roll_no, phone)`."
        },
        visual: {
          title: "Complete University ER Diagram (Entities, Relationships & Constraints)",
          caption: "Combines strong entities, 1:N total participation, M:N relationship attribute, and multi-valued attribute.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 530,
            viewBoxHeight: 205,
            nodes: [
              { id: "dept", x: 90, y: 50, label: "[ Department ]", sub: "PK: dept_id", highlight: "accent" },
              { id: "r1", x: 90, y: 125, label: "< BELONGS >", sub: "1 : N", highlight: "warn" },
              { id: "stu", x: 245, y: 125, label: "[ Student ]", sub: "PK: roll_no", highlight: "success" },
              { id: "ph", x: 245, y: 40, label: "(( phones ))", sub: "Multi-Valued" },
              { id: "r2", x: 390, y: 125, label: "< ENROLLS >", sub: "M:N (grade)", highlight: "warn" },
              { id: "crs", x: 475, y: 50, label: "[ Course ]", sub: "PK: c_id", highlight: "accent" },
            ],
            edges: [
              { from: "dept", to: "r1", weight: "Partial (1)" },
              { from: "r1", to: "stu", weight: "Total (N)", highlight: true },
              { from: "stu", to: "ph", dashed: true },
              { from: "stu", to: "r2", weight: "M", highlight: true },
              { from: "r2", to: "crs", weight: "N", highlight: true },
            ],
          },
          components: [
            { label: "1:N (`BELONGS`)", desc: "Total on `Student`: puts `dept_id NOT NULL FK` inside `Students`." },
            { label: "M:N (`ENROLLS`)", desc: "Creates `Enrollments(roll_no, c_id, grade)` junction table." },
            { label: "Multi-Valued (`phones`)", desc: "Creates `StudentPhones(roll_no, phone)` table." },
          ],
          walkthroughSteps: [
            "Create tables for the 3 strong entities: `Departments`, `Students`, and `Courses`.",
            "Embed `dept_id NOT NULL` inside `Students` for `1:N BELONGS` (no extra table).",
            "Create `Enrollments` for `M:N ENROLLS` (carrying `grade`) and `StudentPhones` for `((phones))` -> 5 tables total."
          ],
        },
        examples: [
          {
            title: "Complete SQL DDL Generated from the University ERD",
            description: "The 5 resulting tables preserve every key, cardinality, and participation constraint.",
            language: "sql",
            code: `CREATE TABLE departments (dept_id INT PRIMARY KEY, name VARCHAR(60));
CREATE TABLE students (
  roll_no INT PRIMARY KEY,
  name VARCHAR(80),
  dept_id INT NOT NULL REFERENCES departments(dept_id)
);
CREATE TABLE courses (c_id VARCHAR(10) PRIMARY KEY, title VARCHAR(80));
CREATE TABLE enrollments (
  roll_no INT REFERENCES students(roll_no),
  c_id VARCHAR(10) REFERENCES courses(c_id),
  grade CHAR(2),
  PRIMARY KEY (roll_no, c_id)
);
CREATE TABLE student_phones (
  roll_no INT REFERENCES students(roll_no),
  phone VARCHAR(15),
  PRIMARY KEY (roll_no, phone)
);`,
            output: `5 normalized SQL tables matching the ERD 1-for-1`
          }
        ],
        complexity: {
          notes: "Minimizing table count by embedding `1:1` and `1:N` FKs avoids unnecessary joins while keeping the schema in 3NF/BCNF."
        },
        prosCons: {
          advantages: [
            "Visual blueprint aligns business stakeholders and DBAs before DDL deployment",
            "Deterministic 7-step reduction guarantees clean normalized starting tables"
          ],
          disadvantages: [
            "Static ERDs do not model temporal queries, indexing choices, or transaction isolation levels"
          ],
          useCases: [
            "System design interviews, database coursework, and production schema architecture docs"
          ]
        },
        examPoints: [
          "High-yield exam calculation: **Minimum tables needed** = Strong Entities + Weak Entities + M:N/Ternary Relationships + Multi-Valued Attributes (`1:N` merges into `N`-side; `1:1` merges into Total-side!).",
          "If a `1:1` relationship has **Total Participation on BOTH sides**, both entity sets can even be merged into **1 combined table**."
        ],
        relatedConceptIds: ["dbms-er-cardinality", "dbms-er-participation", "dbms-er-weak-entity", "dbms-rel-relation"],
        quickRevision: [
          {
            id: "qr-er-diag-1",
            type: "Output-Based",
            question: "An ERD has 2 Strong Entities (`A`, `B`), 1 Weak Entity (`W` owned by `A`), a `1:N` link between `A` and `B`, and 1 multi-valued attribute on `B`. What is the minimum number of relational tables?",
            answer: "**4 tables**: `A`, `B` (holds `A`'s FK), `W` (holds `(A_PK, W_partial)`), and `B_MultiAttr`.",
            explanation: "`1:N` merges into `B` (0 extra tables), while Weak Entity `W` and the multi-valued attribute each require 1 table."
          },
          {
            id: "qr-er-diag-2",
            type: "Comparison",
            question: "How does **Crow's Foot** notation differ visually from **Chen's** ER notation?",
            answer: "Chen uses ovals for attributes and diamonds for relationships; Crow's Foot puts attributes inside entity boxes and draws `|`, `O`, `<` prongs directly on connecting lines.",
            explanation: "Crow's Foot scales better for large enterprise schemas with dozens of tables and columns."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-relational-model",
    title: "3. Relational Model, Keys & Integrity Constraints",
    moduleId: "dbms-mod-modeling",
    moduleTitle: "Module 2 · ER & Relational Modeling",
    summary:
      "Formal relational structure (relations, tuples, attributes, domains), complete key hierarchy (Super, Candidate, Primary, Alternate, Foreign, Composite), and integrity constraints.",
    concepts: [
      {
        id: "dbms-rel-relation",
        title: "Relation",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Relational Structure",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Relation** is a two-dimensional table consisting of a **Relation Schema** (name + fixed set of typed attributes $R(A_1, A_2, \\dots, A_n)$) and a **Relation Instance** (a finite mathematical set of tuples $r \\subseteq D_1 \\times \\dots \\times D_n$).",
        whyItExists:
          "Defining tables mathematically as relations enforces strict uniformity—every row conforms to the exact same column signature, enabling set-based relational algebra and SQL.",
        howItWorks:
          "- **Degree (Arity)**: The number of attributes (columns) in the relation schema $n$.\n\n- **Cardinality**: The number of tuples (rows) currently in the relation instance $|r|$.\n\n- **4 Formal Properties of a Relation**: (1) Every cell value is atomic; (2) All values in a column belong to the same domain; (3) Column names are distinct, and column order is mathematically irrelevant; (4) Duplicate tuples do not exist, and row order is irrelevant.",
        keyDetails: [
          "**Schema (Intension) vs Instance (Extension)**: Schema is relatively static (`CREATE TABLE`); Instance changes on every `INSERT`/`UPDATE`/`DELETE`.",
          "**Degree vs Cardinality**: Columns = **Degree**; Rows = **Cardinality** (never swap these in exams!).",
          "**SQL Nuance**: Real SQL tables are *multisets (bags)* unless a `PRIMARY KEY` or `UNIQUE` constraint forbids duplicate rows."
        ],
        workedExample: {
          title: "Measuring Degree & Cardinality of `Students`",
          scenario:
            "Table `Students(roll_no, name, branch, gpa)` currently holds 3 student rows.",
          expectedOutcome:
            "Schema = `Students(roll_no, name, branch, gpa)`, **Degree = 4**, **Cardinality = 3**."
        },
        visual: {
          title: "Anatomy of a Relation: Schema, Degree & Cardinality",
          caption: "Degree counts columns (attributes); Cardinality counts rows (tuples).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Relation Schema: Students(roll_no, name, branch, gpa) -> Degree = 4",
            beforeHeaders: ["roll_no (Dom: INT)", "name (Dom: STR)", "branch (Dom: STR)", "gpa (Dom: DEC)"],
            beforeRows: [
              ["101", "Asha", "CSE", "9.1"],
              ["102", "Rohan", "ECE", "8.4"],
              ["103", "Meera", "CSE", "9.5"],
            ],
            afterTitle: "Mathematical Properties Verified",
            afterTables: [
              {
                name: "Relation Summary",
                headers: ["Metric", "Value", "Meaning"],
                rows: [
                  ["Degree (Arity)", "4", "Number of attributes/columns"],
                  ["Cardinality", "3", "Number of tuples/rows"],
                  ["Duplicate Tuples", "0", "Set property enforced by PK"],
                ],
              },
            ],
          },
          components: [
            { label: "Relation Schema", desc: "Fixed header `Students(roll_no, name, branch, gpa)`." },
            { label: "Relation Instance", desc: "Current set of 3 tuples; Cardinality = 3, Degree = 4." },
          ],
          walkthroughSteps: [
            "Count the attributes in the header: `roll_no`, `name`, `branch`, `gpa` -> **Degree = 4**.",
            "Count the current data tuples: 3 rows -> **Cardinality = 3**.",
            "Confirm every cell holds one atomic value from its column's domain and no two rows are identical."
          ],
        },
        examples: [
          {
            title: "Inspecting Relation Schema vs Instance",
            description: "DDL defines the relation schema; DML populates the instance.",
            language: "sql",
            code: `-- Schema (Degree = 4)
CREATE TABLE students (
  roll_no INT PRIMARY KEY,
  name VARCHAR(60),
  branch VARCHAR(10),
  gpa DECIMAL(3,2)
);
-- Instance (Cardinality = 2 after inserts)
INSERT INTO students VALUES (101, 'Asha', 'CSE', 9.10), (102, 'Rohan', 'ECE', 8.40);`,
            output: `Relation Students: Degree = 4, Cardinality = 2`
          }
        ],
        complexity: {
          notes: "Space occupied by a relation scales linearly as $O(\\text{Cardinality} \\times \\text{TupleWidth})$."
        },
        prosCons: {
          advantages: [
            "Uniform row-and-column structure makes query execution and algebraic optimization simple"
          ],
          disadvantages: [
            "Sparse schemas where most attributes are `NULL` waste metadata/null-bitmap overhead compared to wide-column stores"
          ],
          useCases: [
            "All SQL tables, intermediate query results, and relational algebra operands"
          ]
        },
        examPoints: [
          "**Degree** = Number of **Attributes (Columns)**; **Cardinality** = Number of **Tuples (Rows)**.",
          "In a pure mathematical relation, **no two tuples can be identical**, and **row/column order does not matter**."
        ],
        relatedConceptIds: ["dbms-rel-tuple", "dbms-rel-attribute", "dbms-rel-domain"],
        quickRevision: [
          {
            id: "qr-rel-rel-1",
            type: "Output-Based",
            question: "If a relation `Orders` has 6 columns and 250 rows, what are its **Degree** and **Cardinality**?",
            answer: "**Degree = 6**, **Cardinality = 250**.",
            explanation: "Degree counts columns (attributes); Cardinality counts rows (tuples)."
          },
          {
            id: "qr-rel-rel-2",
            type: "Conceptual",
            question: "How does a SQL table differ subtly from a pure mathematical Relation?",
            answer: "A SQL table allows **duplicate rows (bag/multiset semantics)** if no `PRIMARY KEY` or `UNIQUE` constraint is defined, and preserves column order in `SELECT *`.",
            explanation: "A mathematical relation is strictly a set (zero duplicate tuples)."
          }
        ]
      },
      {
        id: "dbms-rel-tuple",
        title: "Tuple",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Relational Structure",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Tuple** is a single ordered record (row) in a relation representing one entity instance or relationship occurrence—formally an $n$-tuple $t = (v_1, v_2, \\dots, v_n)$ where each $v_i \\in \\text{dom}(A_i) \\cup \\{\\text{NULL}\\}$.",
        whyItExists:
          "While a relation defines the schema for a whole collection, individual operations (`INSERT`, `UPDATE`, `DELETE`, index lookup) act on specific tuples representing concrete entities.",
        howItWorks:
          "- **Mapping Function View**: Formally, a tuple $t$ can be viewed as a mapping from attribute names to domain values, $t[A_i] = v_i$, which makes attribute order irrelevant.\n\n- **Uniqueness**: Within a valid relation with a Primary Key, every tuple is distinguishable from all other tuples.\n\n- **Physical Storage (Slotted Pages)**: Inside an RDBMS page (e.g., PostgreSQL 8 KB page), each tuple is stored with a tuple header (MVCC transaction IDs, null-bitmap) followed by column bytes.",
        keyDetails: [
          "**1 Tuple = 1 Row = 1 Entity/Relationship Instance**.",
          "**Tuple Order is Unordered**: Without `ORDER BY`, SQL engines may return tuples in heap, index, or parallel scan order.",
          "**Tuple Projection $t[X]$**: Denotes restricting tuple $t$ to the subset of attributes $X$."
        ],
        workedExample: {
          title: "Tuple Projection Notation on a Student Row",
          scenario:
            "Given tuple $t = (101, \\text{'Asha'}, \\text{'CSE'}, 9.1)$ in `Students(roll_no, name, branch, gpa)`.",
          expectedOutcome:
            "$t[\\text{name}] = \\text{'Asha'}$ and $t[\\text{roll\\_no}, \\text{gpa}] = (101, 9.1)$."
        },
        visual: {
          title: "Tuple Structure & Physical Row Layout",
          caption: "Logically a tuple maps attributes to atomic values; physically it carries a header + null bitmap + data.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Header", value: "TxID / NullMap", highlight: "dim" },
              { index: "roll_no", value: "101", highlight: "accent" },
              { index: "name", value: "'Asha'", highlight: "success" },
              { index: "branch", value: "'CSE'", highlight: "success" },
              { index: "gpa", value: "9.10", highlight: "warn" },
            ],
            pointers: [
              { label: "Key Attribute t[roll_no]", cellIndex: 1, color: "accent" },
              { label: "Atomic Data Cells", cellIndex: 2, color: "success" },
            ],
          },
          components: [
            { label: "Tuple Header", desc: "Stores visibility metadata (MVCC) and a bitmap marking which columns are `NULL`." },
            { label: "Attribute Values", desc: "Ordered/mapped atomic values belonging to each column's domain." },
          ],
          walkthroughSteps: [
            "Each row inserted into `Students` creates one complete tuple $t$ across all 4 attributes.",
            "The DBMS prepends internal visibility/null metadata before writing $t$ onto an 8 KB data page.",
            "Queries access fields via attribute mapping $t[\\text{name}]$ without relying on physical byte positions."
          ],
        },
        examples: [
          {
            title: "Inserting & Updating a Single Tuple",
            description: "Tuple-level DML targets a single row via its key.",
            language: "sql",
            code: `INSERT INTO students (roll_no, name, branch, gpa)
VALUES (101, 'Asha', 'CSE', 9.10);

UPDATE students SET gpa = 9.25 WHERE roll_no = 101;`,
            output: `1 tuple inserted, then 1 tuple updated`
          }
        ],
        complexity: {
          notes: "Accessing a single tuple by Primary Key index takes $O(\\log N)$ I/Os; scanning all tuples in a relation takes $O(N)$."
        },
        prosCons: {
          advantages: [
            "Encapsulates all properties of a single entity instance together on a page for fast row retrieval"
          ],
          disadvantages: [
            "Analytical queries reading only 1 column out of 50 still load full row tuples in row-oriented OLTP engines"
          ],
          useCases: [
            "OLTP point reads/writes (`SELECT * FROM users WHERE id = 42`)"
          ]
        },
        examPoints: [
          "**Tuple** = **Row / Record**; **Attribute** = **Column / Field**; **Relation** = **Table**.",
          "In tuple calculus and normalization proofs, $t_1[X] = t_2[X]$ means tuples $t_1$ and $t_2$ have equal values across attribute subset $X$."
        ],
        relatedConceptIds: ["dbms-rel-relation", "dbms-rel-attribute", "dbms-er-entity"],
        quickRevision: [
          {
            id: "qr-rel-tuple-1",
            type: "Conceptual",
            question: "What does the notation $t_1[A, B] = t_2[A, B]$ mean in relational theory?",
            answer: "Tuples $t_1$ and $t_2$ share the **exact same values** for attributes $A$ and $B$.",
            explanation: "This notation is used directly in the formal definition of Functional Dependencies ($X \\to Y$)."
          },
          {
            id: "qr-rel-tuple-2",
            type: "Technical",
            question: "Is the first tuple inserted into a relation guaranteed to be returned first by `SELECT * FROM R`?",
            answer: "**No.** Relations are unordered sets; only `ORDER BY` guarantees output row order.",
            explanation: "Updates, vacuums, parallel scans, or index scans can return rows in any physical order."
          }
        ]
      },
      {
        id: "dbms-rel-attribute",
        title: "Attribute",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Relational Structure",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "In the Relational Model, an **Attribute** is a named column of a relation representing a single atomic property of the relation's tuples, bound to a specific **Domain** of permissible values.",
        whyItExists:
          "Attributes give structure and meaning to raw tuple positions—so `101` is understood as `roll_no` (an integer ID) and `9.1` as `gpa` (a bounded decimal) rather than unlabeled array offsets.",
        howItWorks:
          "- **Unique Names per Relation**: Every attribute within a single relation $R$ must have a distinct name (though different relations can share attribute names like `dept_id`).\n\n- **Atomicity (1NF)**: Unlike ER attributes (which can be composite or multi-valued), relational attributes are strictly **single-valued and atomic**.\n\n- **Prime vs Non-Prime**: An attribute belonging to at least one **Candidate Key** is a **Prime Attribute**; all others are **Non-Prime Attributes** (crucial for 2NF/3NF!).",
        keyDetails: [
          "**Prime Attribute**: Member of *any* Candidate Key (not just the chosen Primary Key!).",
          "**Non-Prime Attribute**: Appears in zero Candidate Keys.",
          "**Degree**: Total count of attributes in the relation."
        ],
        workedExample: {
          title: "Identifying Prime vs Non-Prime Attributes",
          scenario:
            "Relation `Employees(emp_id, email, name, salary)` has Candidate Keys `{emp_id}` and `{email}`.",
          expectedOutcome:
            "Even if `emp_id` is chosen as the Primary Key, **both `emp_id` and `email` are Prime Attributes**; `name` and `salary` are **Non-Prime Attributes**."
        },
        visual: {
          title: "Relational Attributes: Prime vs Non-Prime Classification",
          caption: "Classification into Prime vs Non-Prime depends on ALL Candidate Keys and drives 2NF/3NF rules.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Col 1", value: "emp_id (PK)", highlight: "accent" },
              { index: "Col 2", value: "email (Alt Key)", highlight: "accent" },
              { index: "Col 3", value: "name", highlight: "dim" },
              { index: "Col 4", value: "salary", highlight: "dim" },
            ],
            pointers: [
              { label: "Prime Attributes", cellIndex: 1, color: "accent" },
              { label: "Non-Prime Attributes", cellIndex: 3, color: "warn" },
            ],
          },
          components: [
            { label: "Prime Attributes (`emp_id`, `email`)", desc: "Part of at least one Candidate Key." },
            { label: "Non-Prime Attributes (`name`, `salary`)", desc: "Not part of any Candidate Key." },
          ],
          walkthroughSteps: [
            "Find *all* Candidate Keys of the relation (`{emp_id}` and `{email}`).",
            "Take the union of all Candidate Keys: `{emp_id, email}` -> **Prime Attributes**.",
            "All remaining columns (`{name, salary}`) are **Non-Prime Attributes**."
          ],
        },
        examples: [
          {
            title: "Declaring Typed Relational Attributes",
            description: "Each attribute binds a unique column name to a strict domain type.",
            language: "sql",
            code: `CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  email VARCHAR(120) UNIQUE NOT NULL,
  name VARCHAR(80) NOT NULL,
  salary NUMERIC(10,2) CHECK (salary > 0)
);`,
            output: `4 relational attributes created; emp_id and email are Prime`
          }
        ],
        complexity: {
          notes: "Column projection $\\pi_{A_1, A_2}(R)$ scans $O(N)$ tuples unless covered entirely by an index-only scan."
        },
        prosCons: {
          advantages: [
            "Self-documenting named columns allow querying by name (`SELECT salary`) regardless of column position"
          ],
          disadvantages: [
            "Altering attribute types on billion-row tables can require expensive table rewrites"
          ],
          useCases: [
            "Every SQL schema definition, projection query, and normalization proof"
          ]
        },
        examPoints: [
          "**Huge Exam Trap**: A **Prime Attribute** is an attribute that is part of **ANY Candidate Key**, NOT just the Primary Key!",
          "In the Relational Model, **all attributes must be atomic** (no composite or multi-valued attributes)."
        ],
        relatedConceptIds: ["dbms-rel-domain", "dbms-key-candidate", "dbms-norm-2nf"],
        quickRevision: [
          {
            id: "qr-rel-attr-1",
            type: "Technical",
            question: "If a table `R(A, B, C, D)` has Candidate Keys `{A, B}` and `{B, C}`, which attributes are **Prime** and which are **Non-Prime**?",
            answer: "**Prime**: `{A, B, C}` (union of all Candidate Keys). **Non-Prime**: `{D}`.",
            explanation: "Any attribute appearing in at least one Candidate Key is Prime."
          },
          {
            id: "qr-rel-attr-2",
            type: "Conceptual",
            question: "What happens to ER composite or multi-valued attributes when represented as Relational Attributes?",
            answer: "Composite attributes flatten into atomic columns, and multi-valued attributes move to separate tables—because relational attributes must be **atomic and single-valued**.",
            explanation: "This satisfies the baseline relational 1NF property."
          }
        ]
      },
      {
        id: "dbms-rel-domain",
        title: "Domain",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Relational Structure",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Domain** $D$ is the finite or infinite set of **atomic, legal values** allowed for an attribute—defined by both a physical data type (e.g., `INT`, `VARCHAR`) and logical format/range restrictions (e.g., `GPA ∈ [0.00, 10.00]`).",
        whyItExists:
          "Without domains, meaningless data—like negative ages, `'abc'` in a salary field, or comparing a `student_id` to a `phone_number`—would silently corrupt queries and joins.",
        howItWorks:
          "- **Domain Constraint**: Every tuple's value $t[A_i]$ must belong to $\\text{dom}(A_i)$ (or be `NULL` if permitted).\n\n- **SQL Realization**: Implemented via built-in column types (`INT`, `DATE`, `DECIMAL`), `CHECK` constraints, `ENUM` types, or explicit `CREATE DOMAIN` declarations.\n\n- **Semantic Comparison**: Two attributes are **union-compatible** or meaningfully joinable only when they share compatible domains.",
        keyDetails: [
          "**Atomicity Rule**: Domain elements are considered indivisible by the relational model.",
          "**Domain vs Data Type**: Data type is the storage representation (`INT`); Domain adds business bounds (`age BETWEEN 18 AND 65`).",
          "**`NULL` Membership**: `NULL` is a special marker representing *unknown* or *not applicable*, outside normal domain values."
        ],
        workedExample: {
          title: "Enforcing a GPA Domain Constraint",
          scenario:
            "Attribute `gpa` has domain `{x ∈ DECIMAL(3,2) | 0.00 <= x <= 10.00}`.",
          expectedOutcome:
            "Inserting `9.45` succeeds; inserting `11.50` or `'A+'` is immediately rejected by the **Domain Constraint**."
        },
        visual: {
          title: "Domain Enforcement Gate on Attribute Values",
          caption: "Every incoming attribute value must satisfy both base type and logical domain bounds before entering a tuple.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "in",
                title: "Incoming Values for `gpa`",
                items: ["9.45", "11.50", "'A+'"],
                tone: "accent",
              },
              {
                id: "gate",
                title: "Domain Check",
                subtitle: "DECIMAL(3,2) & [0.00..10.00]",
                items: ["Type valid?", "Range valid?"],
                tone: "warn",
              },
              {
                id: "out",
                title: "Result",
                items: ["9.45 -> ACCEPTED", "11.50 -> REJECTED", "'A+' -> REJECTED"],
                tone: "success",
              },
            ],
            links: [
              { from: "in", to: "gate", label: "Validate" },
              { from: "gate", to: "out", label: "Filter" },
            ],
          },
          components: [
            { label: "Physical Type", desc: "`DECIMAL(3,2)` rejects non-numeric strings like `'A+'`." },
            { label: "Logical Range", desc: "`CHECK (gpa BETWEEN 0 AND 10)` rejects out-of-bounds `11.50`." },
          ],
          walkthroughSteps: [
            "Attempt to insert three candidate values for `gpa`: `9.45`, `11.50`, and `'A+'`.",
            "Type validation rejects `'A+'` immediately; `CHECK` constraint rejects `11.50`.",
            "Only `9.45` belongs to $\\text{dom}(\\text{gpa})$ and enters the relation."
          ],
        },
        examples: [
          {
            title: "Custom SQL `CREATE DOMAIN` & `CHECK`",
            description: "PostgreSQL supports reusable named domains across multiple tables.",
            language: "sql",
            code: `CREATE DOMAIN gpa_score AS NUMERIC(4,2)
  CHECK (VALUE >= 0.00 AND VALUE <= 10.00);

CREATE TABLE transcripts (
  roll_no INT PRIMARY KEY,
  cgpa gpa_score NOT NULL
);`,
            output: `Reusable domain enforces [0.00, 10.00] across all referencing columns`
          }
        ],
        complexity: {
          notes: "Domain validation runs in $O(1)$ per attribute value during `INSERT` and `UPDATE`."
        },
        prosCons: {
          advantages: [
            "Centralizes validation rules in the DBMS instead of duplicating checks across microservices"
          ],
          disadvantages: [
            "Not all SQL engines support standalone `CREATE DOMAIN` syntax (MySQL uses column-level `CHECK`/`ENUM` instead)"
          ],
          useCases: [
            "Bounded percentages, ISO country/currency codes, positive prices, valid email/status enums"
          ]
        },
        examPoints: [
          "A **Domain Constraint** is the most basic integrity constraint: every attribute value $t[A]$ must be an atomic value from $\\text{dom}(A)$.",
          "In Relational Algebra, **Union ($\cup$), Intersection ($\cap$), and Set Difference ($-$)** require pairs of corresponding columns to have **compatible domains**."
        ],
        relatedConceptIds: ["dbms-rel-attribute", "dbms-rel-constraints", "dbms-ra-union"],
        quickRevision: [
          {
            id: "qr-rel-dom-1",
            type: "Conceptual",
            question: "How is a **Domain** richer than a raw programming data type like `INT`?",
            answer: "A Domain combines the base type with **semantic format/range restrictions** (e.g., `INT` restricted to `18..65` for employee age).",
            explanation: "It defines the exact logical set of valid values, not merely bit width."
          },
          {
            id: "qr-rel-dom-2",
            type: "Technical",
            question: "Which relational constraint is violated if someone tries to insert `'1999-02-30'` into a `DATE` column?",
            answer: "The **Domain Constraint**.",
            explanation: "`February 30` is not a valid element of the `DATE` domain."
          }
        ]
      },
      {
        id: "dbms-key-super",
        title: "Super Key",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Keys Hierarchy",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Super Key** is any set of one or more attributes $K \\subseteq R$ whose values uniquely identify every tuple in a relation—formally, for any two distinct tuples $t_1 \\neq t_2$, $t_1[K] \\neq t_2[K]$, meaning $K^+ = R$.",
        whyItExists:
          "Before finding minimal keys, we start with the formal notion of uniqueness: any attribute combination capable of distinguishing rows—even if it includes redundant extra columns—is a Super Key.",
        howItWorks:
          "- **Uniqueness Only (No Minimality)**: If $K$ is a Super Key and $A$ is *any* attribute in $R$, then $K \\cup \\{A\\}$ is **also a Super Key** (the entire relation $R$ itself is always the maximal Super Key).\n\n- **Counting Super Keys**: If a relation $R$ of $n$ attributes has a single Candidate Key of size $k$, it has $2^{n-k}$ Super Keys (every subset formed by adding any of the remaining $n-k$ attributes).\n\n- **Inclusion-Exclusion**: With multiple overlapping Candidate Keys $CK_1, CK_2$, total Super Keys = $|SK(CK_1)| + |SK(CK_2)| - |SK(CK_1 \\cup CK_2)|$.",
        keyDetails: [
          "**Every Candidate Key is a Super Key**, but a Super Key need NOT be minimal.",
          "**All Attributes Together**: The full attribute set $R$ is always a Super Key in a valid set-semantic relation.",
          "**Functional Dependency Test**: $K$ is a Super Key iff $K^+ = R$ (closure of $K$ covers all attributes)."
        ],
        workedExample: {
          title: "Counting Super Keys in `Students(roll_no, email, name, branch)`",
          scenario:
            "`Students` has 4 attributes and Candidate Keys `{roll_no}` and `{email}`.",
          expectedOutcome:
            "Super keys containing `roll_no` = $2^3 = 8$; containing `email` = $2^3 = 8$; containing both `{roll_no, email}` = $2^2 = 4$. Total Super Keys = $8 + 8 - 4 = 12$."
        },
        visual: {
          title: "Super Key Lattice (`Students` with Candidate Keys `{roll_no}` & `{email}`)",
          caption: "Any superset of a Candidate Key retains uniqueness and is a valid Super Key.",
          spec: {
            kind: "tree",
            viewBoxWidth: 520,
            viewBoxHeight: 200,
            nodes: [
              { id: "all", x: 260, y: 32, label: "{roll_no, email, name, branch}", sub: "Maximal Super Key", highlight: "accent" },
              { id: "rn", x: 140, y: 110, label: "{roll_no, name}", sub: "Super Key (Redundant)", highlight: "warn" },
              { id: "em", x: 380, y: 110, label: "{email, branch}", sub: "Super Key (Redundant)", highlight: "warn" },
              { id: "ck1", x: 140, y: 175, label: "{roll_no}", sub: "Minimal -> Candidate Key", highlight: "success" },
              { id: "ck2", x: 380, y: 175, label: "{email}", sub: "Minimal -> Candidate Key", highlight: "success" },
            ],
            edges: [
              { from: "all", to: "rn" },
              { from: "all", to: "em" },
              { from: "rn", to: "ck1", highlight: true },
              { from: "em", to: "ck2", highlight: true },
            ],
          },
          components: [
            { label: "Super Keys (Yellow/Blue)", desc: "Identify rows uniquely, even with extra redundant attributes like `name` or `branch`." },
            { label: "Minimal Super Keys (Green)", desc: "Cannot drop any attribute without losing uniqueness—these are Candidate Keys." },
          ],
          walkthroughSteps: [
            "Start with Candidate Keys `{roll_no}` and `{email}` where $K^+ = R$.",
            "Add any subset of remaining attributes (`name`, `branch`)—uniqueness still holds, yielding Super Keys.",
            "Apply Inclusion-Exclusion: $2^{4-1} + 2^{4-1} - 2^{4-2} = 8 + 8 - 4 = 12$ Super Keys."
          ],
        },
        examples: [
          {
            title: "Super Key Index vs Minimal Key",
            description: "Creating a composite UNIQUE constraint on `(roll_no, name)` enforces a Super Key, though `{roll_no}` alone suffices.",
            language: "sql",
            code: `-- Minimal key is roll_no; (roll_no, name) is a redundant Super Key
ALTER TABLE students ADD CONSTRAINT uq_superkey UNIQUE (roll_no, name);`,
            output: `Valid uniqueness constraint, though wider index than needed`
          }
        ],
        complexity: {
          notes: "Verifying if $K$ is a Super Key via Attribute Closure $K^+$ takes $O(|F| \\cdot |R|)$ time."
        },
        prosCons: {
          advantages: [
            "Provides the mathematical foundation for defining Candidate Keys, BCNF (`X -> Y` where `X` is a superkey), and lossless joins"
          ],
          disadvantages: [
            "Using non-minimal Super Keys as Primary Keys wastes index memory and weakens Foreign Key references"
          ],
          useCases: [
            "Checking BCNF/3NF compliance (`LHS` of an FD must be a Super Key) and lossless decomposition tests"
          ]
        },
        examPoints: [
          "**Classic GATE/Exam Formula**: For $R$ with $n$ attributes and a single Candidate Key of size $k$, number of Super Keys = **$2^{n-k}$**.",
          "With two disjoint Candidate Keys of size 1 (`A` and `B`) in an $n$-attribute relation, Super Keys = **$2^{n-1} + 2^{n-1} - 2^{n-2} = 3 \\cdot 2^{n-2}$**.",
          "Note: In **BCNF**, the left-hand side of every non-trivial FD $X \\to Y$ must be a **Super Key** (not just a Candidate Key!)."
        ],
        relatedConceptIds: ["dbms-key-candidate", "dbms-norm-attribute-closure", "dbms-norm-bcnf"],
        quickRevision: [
          {
            id: "qr-key-super-1",
            type: "Output-Based",
            question: "Relation `R(A, B, C, D, E)` has only one Candidate Key `{A, B}`. How many Super Keys does `R` have?",
            answer: "**$2^{5-2} = 2^3 = 8$ Super Keys**.",
            explanation: "Every Super Key must contain `{A, B}`, and can independently include or exclude each of the remaining 3 attributes `{C, D, E}`."
          },
          {
            id: "qr-key-super-2",
            type: "Conceptual",
            question: "Is `{roll_no, name}` a Super Key if `{roll_no}` already uniquely identifies every student?",
            answer: "**Yes.** Any superset of a unique key still uniquely identifies every tuple.",
            explanation: "Super Keys only require uniqueness, not minimality."
          }
        ]
      },
      {
        id: "dbms-key-candidate",
        title: "Candidate Key",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Keys Hierarchy",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Candidate Key** is a **minimal Super Key**—a set of attributes $K$ that uniquely identifies every tuple ($K^+ = R$) such that **no proper subset** of $K$ is a Super Key (irreducibility).",
        whyItExists:
          "Storing redundant attributes in a key (like `(roll_no, dob)`) bloats B+ tree indexes and allows invalid semantic duplicates (`(101, 2001)` and `(101, 2002)`). Candidate Keys isolate the leanest possible unique identifiers.",
        howItWorks:
          "- **Two Necessary Conditions**: (1) **Uniqueness**: $K^+ = R$ across all valid instances; (2) **Minimality (Irreducibility)**: Removing *any* single attribute $a \\in K$ breaks uniqueness, i.e., $(K - \\{a\\})^+ \\neq R$.\n\n- **Multiplicity**: A relation can have **one or more** Candidate Keys (at least one always exists in a true relation without duplicate rows).\n\n- **Role in Normalization**: Candidate Keys determine **Prime Attributes** and serve as the pool from which one **Primary Key** is chosen.",
        keyDetails: [
          "**Every Candidate Key is a Super Key**, and the smallest Super Keys are Candidate Keys.",
          "**Different Sizes Allowed**: One Candidate Key may have 1 attribute (`emp_id`) while another in the same table has 2 (`(dept_id, badge_no)`).",
          "**Nullability**: In pure relational theory, Candidate Keys should not contain `NULL` (though SQL `UNIQUE` permits `NULL`s unless `NOT NULL` is added)."
        ],
        workedExample: {
          title: "Testing Minimality on `{roll_no, email}` vs `{dept_id, badge_no}`",
          scenario:
            "In `Staff(emp_id, email, dept_id, badge_no, name)`, `emp_id` is globally unique, `email` is globally unique, and `badge_no` is unique *within* each `dept_id`.",
          expectedOutcome:
            "`{emp_id}`, `{email}`, and `{dept_id, badge_no}` are all **Candidate Keys** (3 total). `{emp_id, email}` is a Super Key but *not* a Candidate Key because dropping `email` still leaves a key."
        },
        visual: {
          title: "Super Keys -> Candidate Keys -> Primary & Alternate Keys",
          caption: "Minimality filters Super Keys down to Candidate Keys; the DBA picks one as Primary Key.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "sk",
                title: "All Super Keys (Unique)",
                items: ["{emp_id, name}", "{emp_id, email}", "{emp_id}", "{email}", "{dept_id, badge_no}"],
                tone: "neutral",
              },
              {
                id: "ck",
                title: "Candidate Keys (Unique + Minimal)",
                items: ["CK1: {emp_id}", "CK2: {email}", "CK3: {dept_id, badge_no}"],
                tone: "accent",
              },
              {
                id: "split",
                title: "DBA Selection",
                items: ["Primary Key: {emp_id}", "Alternate Keys: {email}, {dept_id, badge_no}"],
                tone: "success",
              },
            ],
            links: [
              { from: "sk", to: "ck", label: "Drop Redundant Attributes" },
              { from: "ck", to: "split", label: "Pick 1 Primary Key" },
            ],
          },
          components: [
            { label: "Minimality Filter", desc: "Removes `{emp_id, name}` and `{emp_id, email}` because `{emp_id}` alone already identifies rows." },
            { label: "Pool of Candidate Keys", desc: "All 3 surviving keys (`CK1`, `CK2`, `CK3`) are eligible to become the Primary Key." },
          ],
          walkthroughSteps: [
            "Start with all attribute combinations that uniquely determine all rows (Super Keys).",
            "Drop any key from which an attribute can be removed without losing uniqueness.",
            "Keep `{emp_id}`, `{email}`, and `{dept_id, badge_no}` as Candidate Keys; pick `{emp_id}` as Primary Key."
          ],
        },
        examples: [
          {
            title: "Enforcing Multiple Candidate Keys in SQL",
            description: "One Candidate Key becomes `PRIMARY KEY`; remaining Candidate Keys get `UNIQUE NOT NULL`.",
            language: "sql",
            code: `CREATE TABLE staff (
  emp_id INT PRIMARY KEY,                -- Candidate Key 1 (chosen as PK)
  email VARCHAR(120) UNIQUE NOT NULL,    -- Candidate Key 2 (Alternate)
  dept_id INT NOT NULL,
  badge_no INT NOT NULL,
  name VARCHAR(80),
  UNIQUE (dept_id, badge_no)             -- Candidate Key 3 (Alternate)
);`,
            output: `All 3 minimal uniqueness constraints enforced by B+ tree indexes`
          }
        ],
        complexity: {
          notes: "Finding all Candidate Keys in an arbitrary FD set can take exponential time in the worst case because there can be $O(\\binom{n}{n/2})$ keys."
        },
        prosCons: {
          advantages: [
            "Prevents redundant composite constraints and defines exact Prime Attributes for normalization"
          ],
          disadvantages: [
            "Maintaining indexes for many Candidate Keys slows down write (`INSERT`/`UPDATE`) throughput"
          ],
          useCases: [
            "Natural identifiers (`SSN`, `email`, `ISBN`) alongside surrogate IDs (`user_id`)"
          ]
        },
        examPoints: [
          "Can a relation have **Candidate Keys of different lengths**? **Yes!** (e.g., `{emp_id}` has length 1, `{dept_id, badge_no}` has length 2).",
          "A relation always has **at least 1 Candidate Key** (if nothing smaller works, the entire attribute set $R$ is the lone Candidate Key)."
        ],
        relatedConceptIds: ["dbms-key-super", "dbms-key-primary", "dbms-key-alternate", "dbms-norm-candidate-key-id"],
        quickRevision: [
          {
            id: "qr-key-cand-1",
            type: "Conceptual",
            question: "What two properties define a **Candidate Key**?",
            answer: "**Uniqueness** (identifies every tuple) and **Minimality / Irreducibility** (no proper subset is also unique).",
            explanation: "Without minimality, any superset would qualify—which is only a Super Key."
          },
          {
            id: "qr-key-cand-2",
            type: "Technical",
            question: "If `R(A, B, C)` has no non-trivial Functional Dependencies at all, what is its Candidate Key?",
            answer: "The entire attribute set **`{A, B, C}`**.",
            explanation: "Because no smaller subset determines all attributes, `{A, B, C}` is the unique minimal Super Key."
          }
        ]
      },
      {
        id: "dbms-key-primary",
        title: "Primary Key",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Keys Hierarchy",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Primary Key (PK)** is the single **Candidate Key** explicitly selected by the database designer as the principal unique, **non-null** identifier for tuples in a relation and the default target for Foreign Key references.",
        whyItExists:
          "When multiple Candidate Keys exist (e.g., `emp_id`, `pan_number`, `email`), systems need one canonical, immutable, compact identifier for clustered storage and child table references.",
        howItWorks:
          "- **Entity Integrity Rule**: No attribute of a Primary Key is ever allowed to be **`NULL`** (`PRIMARY KEY` implies `UNIQUE + NOT NULL`).\n\n- **Single PK per Table**: A table can have **at most one** Primary Key (though that PK may itself be composite across multiple columns).\n\n- **Physical Storage Role**: In engines like InnoDB (MySQL) and SQL Server, the Primary Key automatically dictates the **Clustered B+ Tree Index** ordering rows physically on disk.",
        keyDetails: [
          "**Immutability Best Practice**: Prefer short, immutable keys (e.g., `INT`/`BIGINT`/`UUID`) over mutable fields like `email` or `phone`.",
          "**Strict Uniqueness + Non-Null**: Duplicate or `NULL` PK values trigger an immediate Entity Integrity error.",
          "**Surrogate vs Natural PK**: Surrogate keys (`id SERIAL`) carry no business meaning and never change; Natural keys (`isbn`) carry domain meaning."
        ],
        workedExample: {
          title: "Choosing Primary Key for `Users`",
          scenario:
            "`Users` has Candidate Keys `{user_id}` (auto-increment `BIGINT`) and `{email}` (mutable string).",
          expectedOutcome:
            "Select `user_id` as the **Primary Key** (compact 8-byte integer, never changes if user updates email) and keep `email` as a `UNIQUE NOT NULL` Alternate Key."
        },
        visual: {
          title: "Primary Key Clustered Index & Entity Integrity Guard",
          caption: "The Primary Key rejects NULLs/duplicates and serves as the canonical anchor for child Foreign Keys.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "pk",
                title: "Primary Key: user_id",
                subtitle: "UNIQUE + NOT NULL",
                items: ["101 -> Alice", "102 -> Bob", "NULL -> BLOCKED!", "101 -> BLOCKED!"],
                tone: "accent",
              },
              {
                id: "fk1",
                title: "Orders (Child 1)",
                items: ["order_id PK", "user_id FK -> 101"],
                tone: "success",
              },
              {
                id: "fk2",
                title: "Sessions (Child 2)",
                items: ["sess_id PK", "user_id FK -> 101"],
                tone: "warn",
              },
            ],
            links: [
              { from: "pk", to: "fk1", label: "Referenced by" },
              { from: "pk", to: "fk2", label: "Referenced by" },
            ],
          },
          components: [
            { label: "Entity Integrity Guard", desc: "Blocks duplicate `101` and `NULL` values on `user_id`." },
            { label: "Stable FK Target", desc: "Child tables (`Orders`, `Sessions`) store compact 8-byte `user_id` instead of mutable strings." },
          ],
          walkthroughSteps: [
            "Pick one minimal Candidate Key (`user_id`) as the table's single Primary Key.",
            "Engine creates a unique B+ tree index and enforces `NOT NULL` on every PK column.",
            "Child tables reference `user_id`, remaining unaffected even when Alice changes her email."
          ],
        },
        examples: [
          {
            title: "Declaring a Surrogate Primary Key in SQL",
            description: "`IDENTITY` / `SERIAL` generates compact, sequential integer Primary Keys.",
            language: "sql",
            code: `CREATE TABLE users (
  user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email VARCHAR(120) UNIQUE NOT NULL,
  full_name VARCHAR(80) NOT NULL
);`,
            output: `Entity Integrity enforced on user_id; email remains an Alternate Key`
          }
        ],
        complexity: {
          notes: "Clustered PK point lookup retrieves the entire row in a single B+ tree traversal $O(\\log_B N)$ without a secondary heap lookup."
        },
        prosCons: {
          advantages: [
            "Compact integer PKs shrink every secondary index and Foreign Key column across the database"
          ],
          disadvantages: [
            "Using a poor mutable PK (like `email`) forces cascading updates across dozens of child tables"
          ],
          useCases: [
            "Canonical identifier for every entity table in relational databases"
          ]
        },
        examPoints: [
          "A table can have **multiple Candidate Keys**, **multiple Alternate Keys**, and **multiple Foreign Keys**, but **only ONE Primary Key**.",
          "**Entity Integrity Constraint** states that *no attribute of a Primary Key can be `NULL`*."
        ],
        relatedConceptIds: ["dbms-key-candidate", "dbms-key-alternate", "dbms-rel-constraints"],
        quickRevision: [
          {
            id: "qr-key-pk-1",
            type: "Conceptual",
            question: "What happens in SQL if you declare `PRIMARY KEY (a, b)` and attempt to insert `(1, NULL)`?",
            answer: "The DBMS **rejects** the insert with a `NOT NULL` / Entity Integrity violation.",
            explanation: "Every component column of a Primary Key (even in a composite PK) must be non-null."
          },
          {
            id: "qr-key-pk-2",
            type: "Comparison",
            question: "Why are integer surrogate Primary Keys preferred over natural keys like `email` in large schemas?",
            answer: "Integers are fixed-size (4–8 bytes), sequential for B+ tree locality, and immutable—whereas emails are long and users change them.",
            explanation: "Remember to still place a `UNIQUE` constraint on `email` so business uniqueness is preserved."
          }
        ]
      },
      {
        id: "dbms-key-alternate",
        title: "Alternate Key",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Keys Hierarchy",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "An **Alternate Key** (or **Secondary Key** in relational key theory) is any **Candidate Key** that was **not chosen** to be the table's Primary Key—expressed mathematically as $\\text{Alternate Keys} = \\text{Candidate Keys} - \\{\\text{Primary Key}\\}$.",
        whyItExists:
          "Even after picking one Primary Key, other minimal unique identifiers (like `aadhaar_no`, `email`, or `license_plate`) must still have uniqueness enforced so duplicate entities cannot sneak into the table.",
        howItWorks:
          "- **Selection Partition**: Suppose a relation has $m$ Candidate Keys. Exactly $1$ becomes the **Primary Key**, and the remaining $m - 1$ automatically become **Alternate Keys**.\n\n- **SQL Enforcement**: Implemented using the **`UNIQUE`** (and usually `NOT NULL`) constraint, which builds a supporting unique B+ tree index.\n\n- **Foreign Key Targetability**: SQL allows a Foreign Key in a child table to reference an Alternate Key (`UNIQUE`) as well as a Primary Key.",
        keyDetails: [
          "**Formula**: $\\text{Count(Alternate Keys)} = \\text{Count(Candidate Keys)} - 1$.",
          "**Zero Alternate Keys**: If a table has only **1** Candidate Key, it has **0** Alternate Keys.",
          "**SQL `UNIQUE` vs `PRIMARY KEY`**: A table can have many `UNIQUE` (Alternate) keys, and SQL permits `NULL`s in `UNIQUE` columns unless `NOT NULL` is also specified."
        ],
        workedExample: {
          title: "Alternate Keys in a Vehicle Registry",
          scenario:
            "`Vehicles(vehicle_id, vin, plate_no, owner_name)` has 3 Candidate Keys: `{vehicle_id}`, `{vin}`, and `{plate_no}`.",
          expectedOutcome:
            "If `vehicle_id` is chosen as the **Primary Key**, then **`{vin}` and `{plate_no}` are the 2 Alternate Keys** enforced via `UNIQUE` constraints."
        },
        visual: {
          title: "Partitioning Candidate Keys into Primary + Alternate Keys",
          caption: "Alternate Keys are simply the unchosen Candidate Keys still enforced via UNIQUE indexes.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "ck",
                title: "Candidate Keys (3 Total)",
                items: ["{vehicle_id}", "{vin}", "{plate_no}"],
                tone: "accent",
              },
              {
                id: "pk",
                title: "Primary Key (1)",
                items: ["vehicle_id (PK)"],
                tone: "success",
              },
              {
                id: "ak",
                title: "Alternate Keys (2)",
                items: ["vin (UNIQUE NOT NULL)", "plate_no (UNIQUE NOT NULL)"],
                tone: "warn",
              },
            ],
            links: [
              { from: "ck", to: "pk", label: "Chosen (1)" },
              { from: "ck", to: "ak", label: "Remaining (m - 1)" },
            ],
          },
          components: [
            { label: "Primary Key", desc: "The single selected Candidate Key (`vehicle_id`)." },
            { label: "Alternate Keys", desc: "Remaining Candidate Keys (`vin`, `plate_no`) protected by `UNIQUE` constraints." },
          ],
          walkthroughSteps: [
            "Enumerate all minimal Candidate Keys: `{vehicle_id}`, `{vin}`, `{plate_no}` ($m = 3$).",
            "Designate `{vehicle_id}` as the Primary Key.",
            "Enforce the remaining $3 - 1 = 2$ Alternate Keys with `UNIQUE` constraints in SQL."
          ],
        },
        examples: [
          {
            title: "Declaring Alternate Keys with `UNIQUE`",
            description: "Prevents duplicate VINs or license plates even when using a surrogate PK.",
            language: "sql",
            code: `CREATE TABLE vehicles (
  vehicle_id INT PRIMARY KEY,
  vin CHAR(17) UNIQUE NOT NULL,       -- Alternate Key 1
  plate_no VARCHAR(15) UNIQUE NOT NULL, -- Alternate Key 2
  owner_name VARCHAR(80)
);`,
            output: `1 Primary Key + 2 Alternate Keys enforced`
          }
        ],
        complexity: {
          notes: "Looking up a row by an Alternate Key uses its supporting unique B+ tree index in $O(\\log N)$ plus 1 heap/PK lookup if non-clustered."
        },
        prosCons: {
          advantages: [
            "Enforces multiple natural uniqueness rules alongside a clean surrogate Primary Key"
          ],
          disadvantages: [
            "Each extra `UNIQUE` constraint creates a B+ tree index that must be updated on every write"
          ],
          useCases: [
            "`email` / `username` alongside `user_id`; `ISBN` alongside `book_id`; `PAN` alongside `emp_id`"
          ]
        },
        examPoints: [
          "If a relation has **1 Candidate Key**, how many Alternate Keys does it have? **Zero (0)**.",
          "Every Alternate Key is a Candidate Key (and therefore also a Super Key)."
        ],
        relatedConceptIds: ["dbms-key-candidate", "dbms-key-primary", "dbms-key-super"],
        quickRevision: [
          {
            id: "qr-key-alt-1",
            type: "Output-Based",
            question: "A table has 4 Candidate Keys. How many Primary Keys and Alternate Keys does it have?",
            answer: "**1 Primary Key** and **3 Alternate Keys**.",
            explanation: "Exactly one Candidate Key is promoted to Primary Key; the remaining $4 - 1 = 3$ become Alternate Keys."
          },
          {
            id: "qr-key-alt-2",
            type: "Technical",
            question: "Which SQL constraint keyword implements an Alternate Key?",
            answer: "**`UNIQUE`** (typically paired with `NOT NULL`).",
            explanation: "It guarantees no two rows can share the same value in that Candidate Key column."
          }
        ]
      },
      {
        id: "dbms-key-foreign",
        title: "Foreign Key",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Keys Hierarchy",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Foreign Key (FK)** is an attribute (or set of attributes) in a **referencing (child) relation** $R_1$ whose non-null values must match an existing **Primary Key** or **Unique Alternate Key** value in a **referenced (parent) relation** $R_2$.",
        whyItExists:
          "Because the Relational Model has no physical pointers, Foreign Keys are the sole mechanism linking normalized tables together while guaranteeing no child record points to a non-existent parent.",
        howItWorks:
          "- **Value Matching Rule**: For every tuple $t_1 \\in R_1$, either $t_1[FK]$ is `NULL` (if allowed) or $\\exists t_2 \\in R_2$ such that $t_1[FK] = t_2[PK]$.\n\n- **Self-Referencing FK**: $R_1$ and $R_2$ can be the *same* table (e.g., `Employees.manager_id` referencing `Employees.emp_id`).\n\n- **Properties**: Unlike Primary Keys, Foreign Keys **can contain duplicate values** (modeling `1:N`) and **can be `NULL`** (modeling partial participation).",
        keyDetails: [
          "**Duplicates Allowed**: Many `Orders` rows can carry `customer_id = 42` (`1:N`).",
          "**NULLs Allowed**: Unless `NOT NULL` is declared, an FK can be `NULL` (e.g., CEO has `manager_id = NULL`).",
          "**Automatic Index Tip**: Most SQL engines automatically index Primary Keys, NOT Foreign Keys—DBAs often index FKs manually to speed up joins and parent deletes!"
        ],
        workedExample: {
          title: "Foreign Key Between `Orders` and `Customers`",
          scenario:
            "`Customers` contains IDs `{10, 20}`. An application tries to insert `Order(ord_id=501, cust_id=10)` and `Order(ord_id=502, cust_id=99)`.",
          expectedOutcome:
            "`(501, 10)` succeeds (multiple orders can share `cust_id=10`); `(502, 99)` is **rejected** because `99` does not exist in `Customers`."
        },
        visual: {
          title: "Foreign Key Link: Referencing (Child) -> Referenced (Parent)",
          caption: "Foreign Keys permit duplicates and optional NULLs on the child side while matching existing parent keys.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Referenced Parent Table: Customers (PK: cust_id)",
            beforeHeaders: ["cust_id (PK)", "name"],
            beforeRows: [
              ["10", "Asha"],
              ["20", "Vikram"],
            ],
            afterTitle: "Referencing Child Table: Orders (FK: cust_id)",
            afterTables: [
              {
                name: "Orders (PK: order_id, FK: cust_id -> Customers)",
                headers: ["order_id", "cust_id (FK)", "status"],
                rows: [
                  ["501", "10", "Valid (Matches Asha)"],
                  ["503", "10", "Valid (Duplicate FK OK!)"],
                  ["502", "99", "BLOCKED! (99 not in Customers)"],
                ],
              },
            ],
          },
          components: [
            { label: "Parent PK (`Customers.cust_id`)", desc: "Authoritative set of valid customer IDs `{10, 20}`." },
            { label: "Child FK (`Orders.cust_id`)", desc: "Allows duplicate `10`s (`1:N`), but rejects dangling value `99`." },
          ],
          walkthroughSteps: [
            "Check `cust_id = 10` on Order `501` and Order `503` against `Customers` PK index -> Found!",
            "Check `cust_id = 99` on Order `502` against `Customers` -> Missing!",
            "DBMS aborts Order `502` immediately, preserving Referential Integrity."
          ],
        },
        examples: [
          {
            title: "Declaring a Foreign Key & Index in SQL",
            description: "Creates the constraint and indexes the child FK column for fast joins.",
            language: "sql",
            code: `CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  cust_id INT REFERENCES customers(cust_id),
  total NUMERIC(10,2)
);
CREATE INDEX idx_orders_cust ON orders(cust_id);`,
            output: `Referential link enforced; joins on cust_id run via index`
          }
        ],
        complexity: {
          notes: "Every `INSERT` into `Orders` performs an $O(\\log N)$ lookup in `Customers.cust_id` PK index; deleting from `Customers` scans `Orders.cust_id` ($O(M)$ without an FK index, $O(\\log M)$ with one)."
        },
        prosCons: {
          advantages: [
            "Prevents orphan child records and invalid cross-table references automatically"
          ],
          disadvantages: [
            "Adds a parent-index lookup on every child write and requires ordering bulk loads (parent before child)"
          ],
          useCases: [
            "Linking all normalized parent-child and M:N junction tables in relational schemas"
          ]
        },
        examPoints: [
          "Can a Foreign Key accept **`NULL`** and **duplicate values**? **Yes to both!** (unless restricted by `NOT NULL` or `UNIQUE`).",
          "Can a Foreign Key reference a **`UNIQUE` Alternate Key** instead of a Primary Key? **Yes**, in SQL standard any `PRIMARY KEY` or `UNIQUE` key can be referenced."
        ],
        relatedConceptIds: ["dbms-rel-referential-integrity", "dbms-key-primary", "dbms-er-cardinality"],
        quickRevision: [
          {
            id: "qr-key-fk-1",
            type: "Conceptual",
            question: "Does a Foreign Key have to be unique or non-null in the child table?",
            answer: "**No.** By default a Foreign Key allows both **duplicate values** (representing `1:N`) and **`NULL` values** (representing optional participation).",
            explanation: "Adding `NOT NULL` enforces Total Participation; adding `UNIQUE` enforces `1:1` cardinality."
          },
          {
            id: "qr-key-fk-2",
            type: "Technical",
            question: "Can a Foreign Key point back to the *same* table it is defined in?",
            answer: "**Yes.** This is a **Self-Referencing Foreign Key** (e.g., `employees.manager_id REFERENCES employees(emp_id)`).",
            explanation: "It implements unary/recursive relationships such as org charts or category trees."
          }
        ]
      },
      {
        id: "dbms-key-composite",
        title: "Composite Key",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Keys Hierarchy",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Composite Key** (or **Compound Key**) is any key (Candidate Key, Primary Key, or Foreign Key) formed by combining **two or more attributes** together to uniquely identify tuples when no single attribute alone is sufficient.",
        whyItExists:
          "Junction tables (`Enrollments`), weak entities (`Dependents`), and scoped identifiers (`(dept_id, section_no)`) naturally require multiple columns together to achieve uniqueness.",
        howItWorks:
          "- **Multi-Column Uniqueness**: Individually, `student_id` repeats across courses and `course_id` repeats across students; **together**, `(student_id, course_id)` is unique.\n\n- **Column Order Matters for Indexes**: A B+ tree index on `(A, B)` accelerates lookups on `(A)` and `(A, B)`, **not** standalone queries on `(B)` (leftmost prefix rule!).\n\n- **Partial Key vs Composite Key**: A weak entity's partial key (`dep_name`) combines with its owner's PK (`emp_id`) to produce a Composite Primary Key `(emp_id, dep_name)`.",
        keyDetails: [
          "**Size >= 2 Attributes**: A single-attribute key is a *Simple Key*; $\\ge 2$ attributes = *Composite Key*.",
          "**Not Automatically Redundant**: A Composite Candidate Key is still **minimal** if *neither* column alone uniquely identifies rows.",
          "**Leftmost Prefix Rule**: Put the higher-selectivity or more frequently solo-queried column first in `PRIMARY KEY (col1, col2)`."
        ],
        workedExample: {
          title: "Composite Key in `Enrollments(student_id, course_id, grade)`",
          scenario:
            "Student `S1` takes `CS101` and `MA102`; Student `S2` also takes `CS101`.",
          expectedOutcome:
            "Neither `student_id` nor `course_id` alone is unique, so `(student_id, course_id)` forms a minimal **Composite Primary Key** preventing duplicate enrollment in the same course."
        },
        visual: {
          title: "Composite Primary Key `(student_id, course_id)` Uniqueness",
          caption: "Individual columns repeat across rows, while the combined pair `(student_id, course_id)` is strictly unique.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Individual Columns (Neither is Unique Alone!)",
            beforeHeaders: ["student_id (Repeats!)", "course_id (Repeats!)", "grade"],
            beforeRows: [
              ["S1", "CS101", "A"],
              ["S1", "MA102", "B+"],
              ["S2", "CS101", "A-"],
            ],
            afterTitle: "Combined Composite Primary Key (Unique Pairs)",
            afterTables: [
              {
                name: "PK: (student_id, course_id)",
                headers: ["Composite Key Pair", "Unique?"],
                rows: [
                  ["(S1, CS101)", "Unique"],
                  ["(S1, MA102)", "Unique"],
                  ["(S2, CS101)", "Unique"],
                  ["(S1, CS101) again", "BLOCKED!"],
                ],
              },
            ],
          },
          components: [
            { label: "Individual Columns", desc: "`S1` appears twice; `CS101` appears twice—neither is a key solo." },
            { label: "Combined Pair", desc: "`(S1, CS101)` appears once, enforcing minimal composite uniqueness." },
          ],
          walkthroughSteps: [
            "Observe `S1` enrolling in two courses (`CS101`, `MA102`) -> `student_id` alone fails uniqueness.",
            "Observe `CS101` containing two students (`S1`, `S2`) -> `course_id` alone fails uniqueness.",
            "Combine both into `PRIMARY KEY (student_id, course_id)` so a student cannot enroll twice in the same course."
          ],
        },
        examples: [
          {
            title: "Composite Primary Key & Composite Foreign Key",
            description: "Order of columns in a composite PK governs B+ tree leftmost-prefix lookups.",
            language: "sql",
            code: `CREATE TABLE enrollments (
  student_id INT REFERENCES students(student_id),
  course_id VARCHAR(10) REFERENCES courses(course_id),
  grade CHAR(2),
  PRIMARY KEY (student_id, course_id)
);
-- Uses leftmost prefix (student_id) cleanly:
SELECT course_id FROM enrollments WHERE student_id = 101;`,
            output: `Composite PK index satisfies WHERE student_id = 101 in O(log N)`
          }
        ],
        complexity: {
          notes: "Composite B+ tree `(A, B)` answers `A = x` or `(A = x AND B = y)` in $O(\\log N)$, whereas `B = y` alone requires an index scan or secondary index on `(B)`."
        },
        prosCons: {
          advantages: [
            "Enforces natural multi-column uniqueness without needing an extra surrogate ID column"
          ],
          disadvantages: [
            "Creates wider child Foreign Keys if another table references a 3- or 4-column composite PK"
          ],
          useCases: [
            "M:N junction tables, weak entity tables, time-series `(sensor_id, timestamp)`"
          ]
        },
        examPoints: [
          "A **Composite Key** can be a **minimal Candidate Key**—do NOT confuse *composite* (2+ columns) with *non-minimal Super Key* (has redundant columns)!",
          "In **2NF**, partial dependencies can ONLY exist when a relation has a **Composite Candidate Key** (size $\\ge 2$)."
        ],
        relatedConceptIds: ["dbms-key-candidate", "dbms-er-weak-entity", "dbms-norm-2nf"],
        quickRevision: [
          {
            id: "qr-key-comp-1",
            type: "Conceptual",
            question: "Can a Composite Key be a Candidate Key, or are all Composite Keys just Super Keys?",
            answer: "A Composite Key **can be a Candidate Key** if *every* attribute in the combination is necessary for uniqueness (minimal).",
            explanation: "For example, `(student_id, course_id)` in `Enrollments` is minimal because neither column alone identifies a row."
          },
          {
            id: "qr-key-comp-2",
            type: "Technical",
            question: "Why does column order matter in `PRIMARY KEY (student_id, course_id)`?",
            answer: "B+ tree indexes follow the **leftmost prefix rule**: queries filtering by `student_id` use the PK index directly, while queries filtering *only* by `course_id` generally cannot.",
            explanation: "If you frequently look up rosters by `course_id`, add a secondary index on `(course_id)`."
          }
        ]
      },
      {
        id: "dbms-rel-constraints",
        title: "Integrity Constraints",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Constraints",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Integrity Constraints** are declarative rules enforced automatically by the DBMS on every `INSERT`, `UPDATE`, and `DELETE` to ensure stored data remains valid, accurate, and consistent—comprising **Domain**, **Key**, **Entity Integrity**, and **Referential Integrity** constraints.",
        whyItExists:
          "Relying solely on application code to validate data fails when multiple scripts, microservices, or ad-hoc SQL consoles write to the database; enforcing constraints inside the DBMS guarantees invariants universally.",
        howItWorks:
          "- **Domain Constraint**: Attribute values must come from the column's declared domain (`type`, `CHECK`, `NOT NULL`).\n\n- **Key Constraint (`UNIQUE`)**: No two tuples may share identical values in a Candidate Key.\n\n- **Entity Integrity Constraint**: No attribute of a **Primary Key** may be `NULL`.\n\n- **Referential Integrity Constraint**: Non-null Foreign Key values must match an existing Primary/Unique key in the referenced relation.\n\n- **Semantic / Tuple Checks**: Multi-column `CHECK (end_date >= start_date)` or `TRIGGER` rules.",
        keyDetails: [
          "**Four Classical Relational Constraints**: Domain, Key, Entity Integrity, Referential Integrity.",
          "**Declarative & Automatic**: Rejected transactions roll back cleanly without leaving corrupt rows.",
          "**`NULL` Caveat in `CHECK`**: A `CHECK (salary > 0)` passes if `salary` is `NULL` (SQL 3-valued logic evaluates `UNKNOWN` as not false!)—add `NOT NULL` explicitly."
        ],
        workedExample: {
          title: "Testing the 4 Constraints on `Projects`",
          scenario:
            "`Projects(proj_id PK, code UNIQUE, budget CHECK (budget > 0), dept_id FK -> Departments)`.",
          expectedOutcome:
            "Inserting `proj_id = NULL` violates **Entity Integrity**; duplicate `code` violates **Key**; `budget = -500` violates **Domain/Check**; nonexistent `dept_id = 999` violates **Referential Integrity**."
        },
        visual: {
          title: "The 4 Pillars of Relational Integrity Constraints",
          caption: "Every write must pass all four validation gates before the DBMS commits the tuple.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "dom",
                title: "1. Domain",
                items: ["Valid type & range", "budget > 0"],
                tone: "accent",
              },
              {
                id: "key",
                title: "2. Key (UNIQUE)",
                items: ["No duplicate keys", "Unique code"],
                tone: "success",
              },
              {
                id: "ent",
                title: "3. Entity Integrity",
                items: ["PK != NULL", "Identifiable rows"],
                tone: "warn",
              },
              {
                id: "ref",
                title: "4. Referential",
                items: ["FK matches Parent PK", "No orphan refs"],
                tone: "error",
              },
            ],
            links: [
              { from: "dom", to: "key", label: "Pass" },
              { from: "key", to: "ent", label: "Pass" },
              { from: "ent", to: "ref", label: "Commit!" },
            ],
          },
          components: [
            { label: "Domain & Key", desc: "Validate individual column types/ranges and Candidate Key uniqueness." },
            { label: "Entity & Referential", desc: "Forbid `NULL` Primary Keys and dangling Foreign Keys across tables." },
          ],
          walkthroughSteps: [
            "Check each column value against its Domain (`budget > 0`, valid `INT`/`VARCHAR`).",
            "Check Candidate Key indexes to reject duplicate PK or `UNIQUE` values.",
            "Verify PK is non-null (Entity Integrity) and non-null FKs exist in parent tables (Referential Integrity)."
          ],
        },
        examples: [
          {
            title: "All 4 Integrity Constraints in One SQL Table",
            description: "Combines Domain, Key, Entity, and Referential integrity declaratively.",
            language: "sql",
            code: `CREATE TABLE projects (
  proj_id INT PRIMARY KEY,                        -- Entity + Key Integrity
  code VARCHAR(12) UNIQUE NOT NULL,               -- Key + Domain (NOT NULL)
  budget NUMERIC(12,2) NOT NULL CHECK (budget > 0), -- Domain Constraint
  dept_id INT REFERENCES departments(dept_id),    -- Referential Integrity
  start_date DATE,
  end_date DATE,
  CHECK (end_date >= start_date)                  -- Tuple-level Constraint
);`,
            output: `All 4 relational integrity pillars enforced on every write`
          }
        ],
        complexity: {
          notes: "Domain and `NOT NULL` checks are $O(1)$ CPU checks; Key and Referential Integrity checks run in $O(\\log N)$ via B+ tree indexes."
        },
        prosCons: {
          advantages: [
            "Single source of truth guarantees data hygiene across all clients and batch jobs"
          ],
          disadvantages: [
            "Cross-table assertions (`ASSERTION`) are rarely implemented directly in commercial engines, requiring triggers instead"
          ],
          useCases: [
            "Financial invariants, inventory non-negativity, valid date ranges, and schema safety"
          ]
        },
        examPoints: [
          "**Entity Integrity** specifically governs the **Primary Key** (cannot be `NULL`), whereas **Referential Integrity** governs **Foreign Keys**.",
          "SQL `CHECK` constraints pass on `NULL` because `NULL > 0` evaluates to `UNKNOWN`, and SQL `CHECK` only fails when the predicate evaluates to `FALSE`!"
        ],
        relatedConceptIds: ["dbms-rel-referential-integrity", "dbms-rel-domain", "dbms-key-primary"],
        quickRevision: [
          {
            id: "qr-rel-cons-1",
            type: "Comparison",
            question: "Distinguish **Entity Integrity** from **Referential Integrity** in one sentence each.",
            answer: "**Entity Integrity** forbids `NULL` in any Primary Key column; **Referential Integrity** requires every non-null Foreign Key to match an existing parent key.",
            explanation: "One protects identity within a single table; the other protects consistency between two tables."
          },
          {
            id: "qr-rel-cons-2",
            type: "Output-Based",
            question: "In SQL, if a column has `CHECK (age >= 18)` (without `NOT NULL`), what happens when you insert `age = NULL`?",
            answer: "The insert **succeeds**.",
            explanation: "In SQL 3-valued logic, `NULL >= 18` is `UNKNOWN` (not `FALSE`), so `CHECK` lets the row pass."
          }
        ]
      },
      {
        id: "dbms-rel-referential-integrity",
        title: "Referential Integrity",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Constraints",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Referential Integrity** is an inter-relation constraint requiring that a tuple in a referencing (child) relation $R_1$ referring via a Foreign Key to a referenced (parent) relation $R_2$ must point to an **actually existing tuple** in $R_2$ (or hold `NULL`).",
        whyItExists:
          "Without referential integrity, deleting a customer or department leaves behind orphaned orders or employees pointing to nonexistent IDs—breaking joins, billing totals, and reports.",
        howItWorks:
          "- **Triggers for Violation**: Violated on (1) child `INSERT` with unknown FK, (2) child `UPDATE` of FK to unknown value, (3) parent `DELETE` of a referenced row, or (4) parent `UPDATE` of a referenced PK.\n\n- **4 Parent Delete/Update Actions**:\n  1. **`RESTRICT` / `NO ACTION`** (default): Reject parent delete/update if any child rows still reference it.\n  2. **`CASCADE`**: Automatically delete (or update) all matching child rows.\n  3. **`SET NULL`**: Set child FK columns to `NULL` (requires nullable FK).\n  4. **`SET DEFAULT`**: Reset child FK to a predefined default value.",
        keyDetails: [
          "**`RESTRICT` vs `NO ACTION`**: `RESTRICT` checks immediately; `NO ACTION` (in PostgreSQL/standard SQL) can be deferred until transaction `COMMIT`.",
          "**Dangerous `CASCADE`**: `ON DELETE CASCADE` on `Customers -> Orders` can wipe out financial history if a customer is deleted—use `RESTRICT` for audit-critical records!",
          "**Insert Ordering**: Always insert Parent rows before Child rows (unless FK is `NULL` or `DEFERRABLE`)."
        ],
        workedExample: {
          title: "Deleting Department `D1` with Active Employees",
          scenario:
            "`Departments` has `D1 (CSE)`; `Employees` has `(E1, 'Asha', D1)` and `(E2, 'Bob', D1)`. A user runs `DELETE FROM departments WHERE dept_id = 'D1'`.",
          expectedOutcome:
            "Under `RESTRICT`, the `DELETE` aborts; under `SET NULL`, Asha & Bob get `dept_id = NULL`; under `CASCADE`, both Asha & Bob are deleted too."
        },
        visual: {
          title: "Referential Integrity Actions on Parent Delete (`DELETE D1`)",
          caption: "Comparing RESTRICT, SET NULL, and CASCADE when deleting a parent row referenced by children.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "par",
                title: "Parent Action",
                subtitle: "DELETE FROM Dept WHERE id='D1'",
                items: ["Child rows exist:", "(E1, Asha, D1)", "(E2, Bob, D1)"],
                tone: "accent",
              },
              {
                id: "res",
                title: "RESTRICT (Default)",
                items: ["ABORT DELETE!", "D1 & Employees untouched"],
                tone: "error",
              },
              {
                id: "sn",
                title: "ON DELETE SET NULL",
                items: ["D1 deleted", "(E1, Asha, NULL)", "(E2, Bob, NULL)"],
                tone: "warn",
              },
              {
                id: "cas",
                title: "ON DELETE CASCADE",
                items: ["D1 deleted", "E1 & E2 ALSO deleted!"],
                tone: "success",
              },
            ],
            links: [
              { from: "par", to: "res", label: "Safe Default" },
              { from: "par", to: "sn", label: "Orphan-Free Null" },
              { from: "par", to: "cas", label: "Propagate" },
            ],
          },
          components: [
            { label: "RESTRICT", desc: "Safest default for financial/core entities; prevents accidental mass deletion." },
            { label: "SET NULL / CASCADE", desc: "Resolves dangling pointers by nullifying child FKs or deleting dependent rows." },
          ],
          walkthroughSteps: [
            "User attempts to delete parent `D1` while two employees still reference `D1`.",
            "DBMS probes `Employees(dept_id)` to detect referencing child rows.",
            "Depending on the FK clause, DBMS aborts (`RESTRICT`), sets FKs to `NULL` (`SET NULL`), or deletes children (`CASCADE`)."
          ],
        },
        examples: [
          {
            title: "Configuring Referential Actions in SQL DDL",
            description: "Use `RESTRICT` for invoices and `CASCADE` for tight child line-items.",
            language: "sql",
            code: `CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  cust_id INT REFERENCES customers(cust_id) ON DELETE RESTRICT
);

CREATE TABLE order_items (
  order_id INT REFERENCES orders(order_id) ON DELETE CASCADE,
  item_no INT,
  PRIMARY KEY (order_id, item_no)
);`,
            output: `Protects orders from accidental customer deletion while cascading line items`
          }
        ],
        complexity: {
          notes: "Without an index on the child's FK column, checking referential integrity on a parent `DELETE` triggers an $O(M)$ full scan of the child table!"
        },
        prosCons: {
          advantages: [
            "Eliminates dangling pointers and keeps multi-table joins 100% consistent"
          ],
          disadvantages: [
            "`ON DELETE CASCADE` can trigger huge unexpected transaction locks and data loss if misapplied on top-level parents"
          ],
          useCases: [
            "`RESTRICT` on `Customer -> Order`; `CASCADE` on `Order -> OrderItems` or `Weak Entity -> Owner`; `SET NULL` on `Employee -> Manager`"
          ]
        },
        examPoints: [
          "**Which operations can violate Referential Integrity?** `INSERT` into child, `UPDATE` of child FK, `DELETE` from parent, `UPDATE` of parent PK. (**Never** `DELETE` from child or `INSERT` into parent!)",
          "If child FK has `NOT NULL`, `ON DELETE SET NULL` will fail at runtime when a parent is deleted."
        ],
        relatedConceptIds: ["dbms-key-foreign", "dbms-rel-constraints", "dbms-er-weak-entity"],
        quickRevision: [
          {
            id: "qr-rel-ref-1",
            type: "Output-Based",
            question: "Which single DML operation among (`INSERT into Parent`, `DELETE from Child`, `DELETE from Parent`, `INSERT into Child`) can **never** violate Referential Integrity?",
            answer: "Both **`INSERT into Parent`** and **`DELETE from Child`** can never violate Referential Integrity!",
            explanation: "Adding a new parent never breaks existing child links, and deleting a child only removes a reference rather than leaving a dangling pointer."
          },
          {
            id: "qr-rel-ref-2",
            type: "Scenario",
            question: "When should you use `ON DELETE RESTRICT` instead of `ON DELETE CASCADE`?",
            answer: "When child rows hold **independent historical/audit value** (like `Orders` or `Payments` under `Customer`) that must not vanish silently.",
            explanation: "Use `CASCADE` only for tightly owned sub-components like `OrderItems` or `Dependents`."
          }
        ]
      }
    ]
  }
];
