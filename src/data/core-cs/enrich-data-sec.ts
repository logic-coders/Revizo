import { CoreCSRevisionQuestion, CoreCSTopic } from "@/types/core-cs";

export const DATA_SEC_EXTRA_REVISION_QS: Record<string, CoreCSRevisionQuestion[]> = {
  // ===== DBMS =====
  "dbms-architecture-models": [
    {
      id: "qr-dbms-arch-2",
      type: "Comparison",
      question: "Contrast **Logical Data Independence** vs **Physical Data Independence** — which is harder to preserve and why?",
      answer: "**Logical Data Independence** protects external Views/Apps when Conceptual tables split or rename; **Physical** protects Conceptual schemas when storage/indexes change. Logical is harder because application queries directly name columns and relationships!",
      explanation: "Views and stored-procedure abstraction boundaries help isolate conceptual changes."
    },
    {
      id: "qr-dbms-arch-3",
      type: "Conceptual",
      question: "Which **Three-Schema Architecture** layer handles physical **B+ Tree page allocation** and disk block compression?",
      answer: "The **Internal (Physical) Schema** level!",
      explanation: "External = User Views; Conceptual = Entities/Constraints; Internal = Storage layout."
    }
  ],
  "dbms-er-keys-relational": [
    {
      id: "qr-dbms-key-2",
      type: "Scenario",
      question: "How many minimum relational tables are needed to represent two Strong Entities `Employee` and `Project` linked by a **Many-to-Many (`M:N`)** `Works_On` relationship with attribute `hours`?",
      answer: "**3 tables** (`Employee`, `Project`, and junction table `Works_On(emp_id, proj_id, hours)` with composite PK `(emp_id, proj_id)`).",
      explanation: "M:N relationships can NEVER be folded cleanly into either entity table without violating 1NF atomicity."
    },
    {
      id: "qr-dbms-key-3",
      type: "Technical",
      question: "Differentiate **`ON DELETE CASCADE`** vs **`ON DELETE RESTRICT`** vs **`ON DELETE SET NULL`** on a Foreign Key constraint.",
      answer: "`CASCADE` automatically deletes child rows when parent deletes; `RESTRICT` blocks parent deletion cleanly if children exist; `SET NULL` clears the child's FK column to `NULL`.",
      explanation: "Never use `CASCADE` carelessly on deep audit/billing hierarchies."
    }
  ],
  "dbms-relational-algebra-calculus": [
    {
      id: "qr-dbms-ra-2",
      type: "Comparison",
      question: "Why does `SELECT dept_id FROM employees;` return duplicate values in SQL while $\\pi_{\\text{dept\\_id}}(\\text{Employees})$ in Relational Algebra removes duplicates automatically?",
      answer: "Relational Algebra operates on mathematical **Sets** (no duplicates allowed), whereas real SQL engines operate on **Multisets / Bags** (`SELECT DISTINCT` required to mimic pure $\\pi$!).",
      explanation: "Avoiding automatic `DISTINCT` saves expensive $O(n \\log n)$ sort/hash deduplication when duplicates don't hurt."
    },
    {
      id: "qr-dbms-ra-3",
      type: "Technical",
      question: "Which Relational Algebra operator directly answers universal quantifier queries like *'Find customers who bought EVERY product in the Promotions table'*?",
      answer: "**Relational Division (`R ÷ S`)**!",
      explanation: "Equivalent in SQL using `NOT EXISTS (Promotions EXCEPT CustomerPurchases)` or `HAVING COUNT(DISTINCT prod) = (SELECT COUNT(*) FROM Promotions)`."
    }
  ],
  "dbms-normalization-bcnf": [
    {
      id: "qr-dbms-norm-2",
      type: "Output-Based",
      question: "Relation `R(A, B, C, D)` has FDs `A -> B` and `B -> C`. What is its **Candidate Key**, and what **Normal Form** is violated?",
      answer: "Candidate Key is **`AD`** (`(AD)+ = ABCD`, since `D` never appears on any RHS!). `A -> B` is a **Partial Dependency** (`A` is a proper subset of `AD` -> fails **2NF**, sitting cleanly in **1NF**!).",
      explanation: "Notice any attribute missing from ALL right-hand sides (`D`) MUST belong to every Candidate Key!"
    },
    {
      id: "qr-dbms-norm-3",
      type: "Technical",
      question: "What are the two strict mathematical requirements a Decomposition $R \\to (R_1, R_2)$ must satisfy so joining $R_1 \\bowtie R_2$ NEVER manufactures **Spurious Tuples**?",
      answer: "**Lossless Join Property**: `(R1 ∩ R2) -> R1` OR `(R1 ∩ R2) -> R2` (their common shared attributes MUST be a Super Key of at least one decomposed table!).",
      explanation: "Lossy decomposition corrupts data irreparably on rejoin."
    }
  ],
  "dbms-indexing-btree-opt": [
    {
      id: "qr-dbms-idx-2",
      type: "Comparison",
      question: "Compare a **Clustered Index** vs a **Non-Clustered (Secondary) Index** on disk layout and count per table.",
      answer: "Only **1 Clustered Index** can exist per table (MySQL InnoDB Primary Key physically orders actual table data rows inside its B+ Tree leaf pages); **Non-Clustered Indexes** store `(Key, PK Pointer)` in separate B+ trees requiring a secondary PK lookup unless covered (`Covering Index`)!",
      explanation: "Always keep Clustered Primary Keys compact (`BIGINT`/UUIDv7 sequential) to avoid bloating every secondary index."
    },
    {
      id: "qr-dbms-idx-3",
      type: "Technical",
      question: "Why does `WHERE email LIKE '%@gmail.com'` bypass a standard B+ Tree index on `email`, whereas `'alice%'` uses an Index Range Scan cleanly?",
      answer: "A B+ Tree sorts lexicographically from the **leftmost character**! With a leading `%` wildcard, matches can begin with `'a'`, `'m'`, or `'z'`, forcing a full scan (solved via **Trigram GIN** or reversed-string index!).",
      explanation: "Only fixed prefix predicates (`'alice%'`) narrow contiguous B+ tree leaf ranges."
    }
  ],
  "dbms-transactions-acid-serializability": [
    {
      id: "qr-dbms-acid-2",
      type: "Comparison",
      question: "Differentiate between a **Non-Repeatable Read** and a **Phantom Read**.",
      answer: "**Non-Repeatable Read** re-reads the **exact same existing row** (`id = 5`) and sees modified/deleted values committed by another Tx; **Phantom Read** re-runs a **`WHERE` range filter** and sees **brand-new rows inserted/deleted** matching that range!",
      explanation: "Row locks alone stop Non-Repeatable Reads; Range/Next-Key locks or MVCC Snapshot Isolation stop Phantoms."
    },
    {
      id: "qr-dbms-acid-3",
      type: "Technical",
      question: "When is a schedule **View Serializable** without being **Conflict Serializable**?",
      answer: "When it contains a **Blind Write** (`W(X)` without a prior `R(X)` in that transaction) allowing identical final writes & reads-from mapping despite a cycle in its conflict precedence graph!",
      explanation: "Checking View Serializability in general is **NP-Complete**, so real DBs enforce Conflict Serializability via 2PL or SSI."
    }
  ],
  "dbms-locks-recovery-distributed": [
    {
      id: "qr-dbms-rec-2",
      type: "Conceptual",
      question: "How does **MVCC (Multi-Version Concurrency Control)** allow `SELECT` reporting queries to run alongside `UPDATE` transactions with ZERO read locks?",
      answer: "Each write creates a **new row version** stamped with transaction ID (`xmin`/`xmax`) instead of overwriting in place; each reader sees a consistent point-in-time snapshot (`<= snapshotTxId`) completely lock-free!",
      explanation: "PostgreSQL vacuums dead old row versions later (`VACUUM`); InnoDB reads older versions from the Undo Log."
    },
    {
      id: "qr-dbms-rec-3",
      type: "Technical",
      question: "Why do distributed transactions avoid **Two-Phase Commit (2PC)** across loosely coupled microservices despite ACID guarantees?",
      answer: "If the 2PC **Coordinator crashes** right after participants reply `YES` to `PREPARE`, participants must hold local row locks **indefinitely** blocking all other traffic until recovery (**Blocking Protocol**) — microservices prefer asynchronous **Saga / Outbox** patterns!",
      explanation: "3PC attempts non-blocking timeouts yet fails under asynchronous network partitions (FLP/CAP)."
    }
  ],
  "dbms-sql-queries-complete": [
    {
      id: "qr-dbms-sql-2",
      type: "Output-Based",
      question: "Given `employees` (`5` rows, where `salary` values are `[100, 100, 90, NULL, NULL]`): what do **`COUNT(*)`**, **`COUNT(salary)`**, and **`COUNT(DISTINCT salary)`** return?",
      answer: "`COUNT(*) =` **`5`**, `COUNT(salary) =` **`3`** (skips NULLs!), `COUNT(DISTINCT salary) =` **`2`** (`100` & `90`).",
      explanation: "Aggregate functions (`SUM`, `AVG`, `COUNT(col)`) ignore `NULL`s (`AVG` divides by `3`, NOT `5`!)."
    },
    {
      id: "qr-dbms-sql-3",
      type: "Scenario",
      question: "Why does writing `SELECT d.name, o.id FROM dept d LEFT JOIN orders o ON d.id = o.dept_id WHERE o.status = 'SHIPPED'` drop departments that have ZERO orders?",
      answer: "Unmatched departments produce `o.status = NULL`, and the trailing **`WHERE o.status = 'SHIPPED'`** filters `NULL` out (`UNKNOWN`), silently turning the `LEFT JOIN` into an **`INNER JOIN`**!",
      explanation: "Move `AND o.status = 'SHIPPED'` cleanly inside the `ON` join condition instead."
    }
  ],
  "dbms-data-warehousing-olap": [
    {
      id: "qr-dbms-dw-2",
      type: "Technical",
      question: "Explain **Slowly Changing Dimension (SCD) Type 1 vs Type 2** when a customer moves from Delhi to Bengaluru.",
      answer: "**Type 1** overwrites `city = 'Bengaluru'` (erases history — breaking past regional reports!); **Type 2** closes the old row (`valid_to = today, is_current = false`) and inserts a brand-new row cleanly preserving full historical accuracy!",
      explanation: "SCD Type 2 uses a surrogate `customer_sk` key in Fact joins."
    },
    {
      id: "qr-dbms-dw-3",
      type: "Comparison",
      question: "How does **Columnar Storage** (Parquet / Snowflake / BigQuery) compress data better AND scan queries faster than row-oriented PostgreSQL pages?",
      answer: "Columns share uniform types & high repetition (e.g., `country = 'IN'` repeated 10M times -> **Run-Length / Dictionary Encoding** achieves 10× compression!), AND analytical `SUM(amount)` queries read **only 1 column file**, skipping 50 unrelated columns completely!",
      explanation: "Row stores win OLTP point writes (`INSERT 1 row`); Columnar stores dominate OLAP aggregations."
    }
  ],

  // ===== CYBER SECURITY =====
  "sec-cia-triad-principles": [
    {
      id: "qr-sec-cia-2",
      type: "Conceptual",
      question: "Contrast **Vulnerability**, **Threat**, and **Exploit** cleanly using a web app SQLi example.",
      answer: "**Vulnerability** = unsanitized string SQL query in code; **Threat** = malicious internet botnet targeting DB leak; **Exploit** = sending payload `' OR 1=1 --` to extract passwords!",
      explanation: "Zero-Day vulnerability means vendors haven't released a patch yet."
    },
    {
      id: "qr-sec-cia-3",
      type: "Technical",
      question: "What does the **AAA** framework stand for in network/cloud security?",
      answer: "**Authentication** (verify identity), **Authorization** (enforce permissions), and **Accounting / Auditing** (immutable logging of actions for forensics/compliance).",
      explanation: "Implemented in RADIUS/TACACS+, Cloud IAM/CloudTrail."
    }
  ],
  "sec-authn-authz-models": [
    {
      id: "qr-sec-ac-2",
      type: "Comparison",
      question: "Contrast **Mandatory Access Control (MAC)** vs **Discretionary Access Control (DAC)** on Linux/military servers.",
      answer: "In **DAC**, the file creator/owner freely grants `chmod` permissions to others; in **MAC** (`SELinux`/`AppArmor` clearance labels), central kernel policy restricts access strictly regardless of what the file owner wants!",
      explanation: "MAC stops compromised web-server daemons even running as privileged users from reading `/etc/shadow`."
    },
    {
      id: "qr-sec-ac-3",
      type: "Scenario",
      question: "Why does **OAuth 2.0** alone authorize delegated API scopes rather than prove user authentication, and what layer adds identity authentication cleanly?",
      answer: "Raw OAuth 2.0 issues opaque **Access Tokens** for API permissions (**Authorization**); **OpenID Connect (OIDC)** sits directly atop OAuth 2.0 issuing a signed **`ID Token` (JWT)** proving user identity (**Authentication**)!",
      explanation: "Use **PKCE** alongside Authorization Code flow for SPAs and mobile apps."
    }
  ],
  "sec-cryptography-hashing": [
    {
      id: "qr-sec-cry-2",
      type: "Technical",
      question: "Contrast a raw **SHA-256 Digest** with an **HMAC-SHA256** for API webhook verification.",
      answer: "Anyone knowing public payload JSON can recompute raw `SHA-256(msg)` after tampering! **`HMAC(secretKey, msg)`** mixes a shared secret key cleanly so only peers holding the secret can forge valid tags — also immune to length-extension attacks!",
      explanation: "Stripe/GitHub webhooks verify `X-Signature-256` with constant-time `HMAC` compare."
    },
    {
      id: "qr-sec-cry-3",
      type: "Conceptual",
      question: "Why must password verification (`Argon2id` / `bcrypt` / `HMAC`) use **Constant-Time Equality (`MessageDigest.isEqual`)** rather than `String.equals()`?",
      answer: "Standard `String.equals()` exits on the **very first mismatching byte** (`nanoseconds faster`), letting attackers deduce secret HMAC/token bytes one character at a time via **Timing Side-Channel Attacks**!",
      explanation: "Constant-time XOR comparison always inspects all bytes identically."
    }
  ],
  "sec-signatures-pki-tls": [
    {
      id: "qr-sec-tls-2",
      type: "Technical",
      question: "How does **OCSP Stapling** improve both **privacy** and **speed** over checking a CA's Certificate Revocation List (CRL) directly during TLS?",
      answer: "Instead of downloading multi-MB CRL lists or letting the CA observe every domain you visit via live OCSP queries, the web server attaches (**staples**) a recent CA-signed timestamped OCSP proof directly inside the TLS handshake!",
      explanation: "Saves 1 external network round-trip cleanly."
    },
    {
      id: "qr-sec-tls-3",
      type: "Comparison",
      question: "What is **Mutual TLS (mTLS)** and where is it typically enforced instead of standard 1-way browser HTTPS?",
      answer: "In standard HTTPS only the server shows a certificate; in **mTLS**, the **client MUST also present a signed X.509 certificate** — widely used for backend microservice-to-microservice Zero Trust meshes (`Istio`, B2B banking APIs)!",
      explanation: "Eliminates shared static API keys across internal services."
    }
  ],
  "sec-ids-ips-vpn": [
    {
      id: "qr-sec-ids-2",
      type: "Comparison",
      question: "Why are **Signature-Based IDS/IPS** rules blind to **Zero-Day** attacks, and how do **Behavioral/Anomaly** engines catch them?",
      answer: "Signatures match exact known exploit byte patterns (0% false alarms on known CVEs, blind to unseen exploits); **Anomaly Detection** profiles normal traffic baselines (ports, request entropy, beacon timing) flagging novel deviations cleanly.",
      explanation: "Modern EDR/NDR platforms combine deterministic signatures + ML anomaly scoring."
    },
    {
      id: "qr-sec-ids-3",
      type: "Technical",
      question: "Contrast **IPsec Transport Mode** vs **Tunnel Mode**.",
      answer: "**Transport Mode** encrypts ONLY the IP payload leaving the original IP header intact (end-to-end host communication); **Tunnel Mode** encrypts the **entire original IP packet** inside a brand-new outer IP header (site-to-site corporate VPN gateways!).",
      explanation: "Tunnel Mode hides internal private source/destination IPs across the public Internet."
    }
  ],
  "sec-malware-social-eng": [
    {
      id: "qr-sec-mal-2",
      type: "Comparison",
      question: "How does a **Trojan Horse** differ cleanly from a **Virus** and a **Worm**?",
      answer: "A **Trojan** disguises itself as desirable software to trick users into running it and **does NOT self-replicate** automatically (unlike a **Virus** injecting into host binaries or a **Worm** scanning network ports autonomously!).",
      explanation: "Remote Access Trojans (RATs) establish covert reverse shells."
    },
    {
      id: "qr-sec-mal-3",
      type: "Scenario",
      question: "How do **SPF, DKIM, and DMARC** DNS TXT records stop attackers from sending fake phishing emails pretending to be `@yourbank.com`?",
      answer: "**SPF** lists authorized sender IP ranges; **DKIM** signs headers/body cryptographically with domain private key; **DMARC** enforces alignment and instructs receivers to `reject`/`quarantine` spoofed failures!",
      explanation: "Without DMARC `p=reject`, attackers easily forge the visible `From:` email header."
    }
  ],
  "sec-web-attacks-ddos": [
    {
      id: "qr-sec-web-2",
      type: "Comparison",
      question: "Compare **Stored XSS** vs **Reflected XSS** vs **DOM-Based XSS**.",
      answer: "**Stored XSS** saves `<script>` permanently inside the DB (hits every viewer — highest severity!); **Reflected XSS** bounces malicious script straight from a URL query link; **DOM-Based XSS** executes client-side via unsafe JS sinks (`innerHTML = location.hash`) without even hitting the server!",
      explanation: "Context-aware encoding + avoiding `innerHTML`/`dangerouslySetInnerHTML` + strict `CSP` neutralize all three."
    },
    {
      id: "qr-sec-web-3",
      type: "Technical",
      question: "How do **SYN Cookies** prevent TCP **SYN Flood DoS** attacks from exhausting a server's `SYN_RCVD` backlog queue?",
      answer: "Instead of allocating a kernel socket PCB on receiving `SYN`, the server encodes client IP/port/MSS + cryptographic secret hash directly inside the **`SYN-ACK` Initial Sequence Number (`ISN`)**, allocating memory ONLY after the real client completes packet 3 (`ACK`)!",
      explanation: "Spoofed botnet source IPs never return valid ACKs, wasting ZERO server RAM."
    }
  ],
  "sec-vapt-audit-dr": [
    {
      id: "qr-sec-dr-2",
      type: "Comparison",
      question: "Compare **Black-Box**, **Grey-Box**, and **White-Box Penetration Testing**.",
      answer: "**Black-Box** tests with zero insider info (external attacker view); **White-Box** inspects full source code/architecture diagrams (deepest logic coverage); **Grey-Box** gives partial credentials/role access (balances realistic speed & depth — simulates compromised employee/user!).",
      explanation: "Pair SAST (White-Box static code analysis) in CI with periodic Grey/Black-Box Pentests."
    },
    {
      id: "qr-sec-dr-3",
      type: "Technical",
      question: "Differentiate **Full**, **Incremental**, and **Differential** backups on restore speed vs nightly storage.",
      answer: "**Full** copies everything (slowest backup, fastest 1-step restore); **Incremental** saves changes since *last backup of any kind* (smallest daily backup, slowest restore needing Full + ALL daily increments cleanly!); **Differential** saves changes since *last Full* (needs only Full + latest Diff!).",
      explanation: "Corrupting even ONE intermediate Incremental tape breaks all subsequent days — Immutable Differential or snapshot chains mitigate this."
    }
  ]
};

export const DATA_SEC_EXTRA_TOPICS_CONCEPTS: Record<
  string,
  { newTopics?: CoreCSTopic[] }
> = {
  dbms: {
    newTopics: [
      {
        id: "dbms-data-analytics-python-r",
        title: "5. Data Analytics Foundations (Python / R Exam Focus: 10%)",
        summary: "Exploratory analysis, vectorization, missing-value imputation, distributions, correlation & cleaning.",
        concepts: [
          {
            id: "dbms-analytics-python-r-core",
            title: "Data Analytics (Python & R): DataFrames, Cleaning, Aggregations & Statistics (Exam: 10%)",
            difficulty: "Beginner",
            estimatedReadMins: 8,
            syllabusTags: ["Data Analytics (Python/R - 10%)", "SQL Queries (10%)"],
            definition:
              "**Data Analytics** transforms raw noisy tabular datasets into actionable statistical insights using **DataFrames** (`pandas`/`polars` in Python, `data.frame`/`dplyr` in R), covering **Data Cleaning** (missing values, duplicates, outliers), **Group-Aggregate-Transform** pipelines, and **Descriptive & Inferential Statistics**.",
            whyItExists:
              "Real business logs contain missing nulls, mixed date strings, and skewed outliers (`mean` distorted by billionaires vs robust `median`); Data Analytics carries **10% (10 Marks)** directly on the competitive syllabus!",
            howItWorks:
              "- **Vectorized Operations vs Python Loops**: NumPy/pandas execute operations over contiguous C memory arrays (`df['tax'] = df['price'] * 0.18` runs ~100× faster than `iterrows()`!).\n\n- **Central Tendency & Skewness**: **Mean** is sensitive to extreme outliers; **Median** & **IQR (`Q3 - Q1`)** resist skewed distributions (`income`/`latency p99`!). Right-skewed data obeys **`Mode < Median < Mean`**.\n\n- **Missing Data (`NaN` / `NA`) Handling**: Drop sparse columns (`> 60%` null), impute numerical nulls with **Median** (or group mean computed *strictly on training split* cleanly avoiding leakage!), and flag missingness.\n\n- **Correlation (`r`) vs Causation**: Pearson $r \\in [-1, +1]$ measures **linear** co-movement ONLY ($r = 0$ can still hold a strong U-shaped quadratic relationship like $y = x^2$!).",
            keyDetails: [
              "**R vs Python Indexing Gotcha (Classic Exam Trap!)**: **R** is **1-indexed** (`vec[1]` is the first item, `c(10, 20, 30)` slices inclusive `vec[1:2] = 10, 20`), whereas **Python** is **0-indexed** (`arr[0]` first, exclusive end slice `arr[0:2]`)!",
              "**Pandas `.loc` vs `.iloc`**: `.loc[row_label, col_label]` uses **label inclusive bounds**; `.iloc[pos]` uses **0-based integer exclusive bounds** cleanly."
            ],
            comparisonTable: {
              title: "Python (`pandas`) vs R (`dplyr`) Analytical Syntax",
              headers: ["Operation", "Python (`pandas`)", "R (`dplyr` / Base R)"],
              rows: [
                ["Filter Rows", "`df[df['age'] > 25]`", "`df %>% filter(age > 25)`"],
                ["Group & Mean", "`df.groupby('dept')['sal'].mean()`", "`df %>% group_by(dept) %>% summarize(mean(sal))`"],
                ["Missing Value Token", "`np.nan` / `pd.NA` (`df.isna()`)", "`NA` (`is.na(df)` — 1-indexed vectors!)"]
              ]
            },
            examples: [
              {
                title: "Clean Vectorized Group-Aggregate Pipeline in Python (`pandas`) & R",
                description: "Imputing missing salary by department median cleanly without loops.",
                language: "python",
                code: `import pandas as pd

# Group-wise median imputation + Top department metrics
df["salary"] = df["salary"].fillna(df.groupby("dept")["salary"].transform("median"))
summary = (
    df.query("active == True")
      .groupby("dept", as_index=False)
      .agg(headcount=("emp_id", "count"), p50_sal=("salary", "median"))
      .sort_values("p50_sal", ascending=False)
)`,
                output: `Computes group-level aggregates cleanly in vectorized C speed.`
              }
            ],
            prosCons: {
              advantages: ["Vectorized C/Arrow backends process millions of rows smoothly on single nodes"],
              disadvantages: ["Eager pandas loads full CSVs into RAM (switch to DuckDB/Polars/Spark above RAM limits)"],
              useCases: ["Exploratory Data Analysis (EDA), feature pipelines, cohort churn reporting"]
            },
            quickRevision: [
              {
                id: "qr-dbms-ana-1",
                type: "Output-Based",
                question: "In **R**, given `v <- c(10, 20, 30, 40)`, what does `v[2:3]` return vs Python `v[2:3]`?",
                answer: "**R** returns **`20 30`** (1-indexed & **both ends inclusive**); **Python** returns **`[30]`** (0-indexed & end-exclusive)!",
                explanation: "R uses 1-based inclusive indexing everywhere."
              },
              {
                id: "qr-dbms-ana-2",
                type: "Conceptual",
                question: "A company's 99 engineers earn `₹10–25 LPA` while 1 CEO earns `₹500 Cr`. Which metric accurately reports typical engineer pay, and why is **`Mean > Median`**?",
                answer: "**Median** cleanly ignores the single extreme upper outlier! Heavy **right-tail skew** pulls Mean sharply upward while Median remains anchored near the middle.",
                explanation: "Similarly, server SLA targets track `p50`/`p95`/`p99` percentiles rather than mean latency."
              },
              {
                id: "qr-dbms-ana-3",
                type: "Scenario",
                question: "Pearson correlation between `x` and `y` calculates to **`0.00`**. Does that prove `x` and `y` are statistically independent?",
                answer: "**No!** Pearson $r$ ONLY detects **linear** trends (`y = x^2` on `[-2..+2]` yields `r = 0.0` despite exact deterministic dependence!).",
                explanation: "Use scatter plots, Spearman rank correlation, or Mutual Information for non-linear relationships."
              }
            ]
          }
        ]
      }
    ]
  },
  "cyber-security": {
    newTopics: [
      {
        id: "sec-social-ddos-dedicated",
        title: "5. Phishing, Social Engineering & DDoS Protection Deep Dive",
        summary: "Human attack vectors, BEC/Phishing mitigations, and Volumetric vs Protocol vs L7 DDoS defense.",
        concepts: [
          {
            id: "sec-ddos-mitigation-layers",
            title: "Denial of Service (DoS/DDoS) Attack Vectors & Multi-Layer Mitigation",
            difficulty: "Intermediate",
            estimatedReadMins: 7,
            syllabusTags: ["Information & Cyber Security (10%)", "Networking Concepts (10%)"],
            definition:
              "**DoS / DDoS (Distributed Denial of Service)** overwhelms target network links, OS socket tables, or application CPU using coordinated botnets across three vectors: **Volumetric (L3/4 Gbps floods)**, **Protocol Exhaustion (SYN Flood)**, and **Application Layer (`L7` slow/heavy HTTP floods)**.",
            whyItExists:
              "Attackers rent cheap botnets (`NTP/DNS Reflection Amplification`) multiplying 1 Gbps upload traffic into 50 Gbps victim floods knocking public APIs completely offline.",
            howItWorks:
              "- **Volumetric Amplification**: Spoofs victim IP sending tiny 60-byte DNS `ANY` / NTP queries to misconfigured open resolvers, amplifying 50× traffic straight at victim (**Mitigation**: Edge **Anycast BGP Scrubbing** + upstream ISP blackholing + **BCP 38** source-IP validation!).\n\n- **Protocol Attacks (`SYN Flood` / `Slowloris`)**: Holds half-open server state (`SYN Cookies` fix SYN Flood cleanly; short header/read timeouts fix Slowloris!).\n\n- **Application `L7` Attacks**: Floods expensive endpoints like `GET /search?q=random` using real completed TLS handshakes (**Mitigation**: CDN Caching + **WAF Rate Limiting** + JS/Bot challenges).",
            keyDetails: [
              "**Amplification Factor**: Open Memcached UDP servers once yielded **50,000×** bandwidth amplification before UDP port 11211 hardening!"
            ],
            examples: [
              {
                title: "Multi-Tier Cloud DDoS Mitigation Architecture",
                description: "Absorbing floods globally before origin servers ever feel packet load.",
                language: "text",
                code: `Botnet Flood -> [Anycast CDN Edge (Absorbs L3/4 Tbps + Scrubbing)]
             -> [L7 WAF + Token-Bucket Rate Limit + Cache]
             -> [Origin VPC behind Private Gateway / Auto-Scaling]`,
                output: `Never expose raw origin EC2/VM public IPs in DNS A records directly behind a CDN!`
              }
            ],
            prosCons: {
              advantages: ["Anycast edge + SYN cookies + WAF absorb multi-hundred Gbps spikes seamlessly"],
              disadvantages: ["Exposing raw origin IP via old DNS history or email headers lets attackers bypass CDN directly!"],
              useCases: ["Cloudflare/AWS Shield protection, API Gateway rate limiting, gaming anti-DDoS"]
            },
            quickRevision: [
              {
                id: "qr-sec-ddos-1",
                type: "Technical",
                question: "Why does **UDP Amplification** (`DNS`/`NTP`) work easily for DDoS reflection attacks while **TCP** cannot easily reflect amplified packets at an innocent third-party IP?",
                answer: "UDP is **stateless** so an attacker spoofing `SrcIP = VictimIP` tricks open UDP servers into blasting huge responses straight to Victim; TCP requires completing the **3-Way Handshake** (`SYN-ACK` goes to Victim, so attacker never completes Packet 3 `ACK`)!",
                explanation: "Enforcing **BCP 38 (Ingress Filtering)** at ISPs stops source-IP spoofing at the root."
              },
              {
                id: "qr-sec-ddos-2",
                type: "Comparison",
                question: "Compare a **SYN Flood** against an **Application-Layer (`L7`) HTTP Search Flood** — why doesn't `SYN Cookies` stop the `L7` flood?",
                answer: "SYN Cookies stop half-open TCP table exhaustion; an **L7 Flood** completes valid TCP + TLS handshakes legitimately and then hammers expensive DB endpoints (`GET /search`), requiring **WAF Rate Limiting + Edge Caching**!",
                explanation: "Each layer requires matching layer-appropriate defenses."
              },
              {
                id: "qr-sec-ddos-3",
                type: "Scenario",
                question: "You put Cloudflare WAF/CDN in front of `api.example.com`, yet an attacker STILL knocks your backend server offline via direct IP flooding. How did they bypass Cloudflare?",
                answer: "Your origin server had its raw public IP leaked (via historical DNS logs, MX/SPF records on the same VM, or missing firewall allow-listing) and failed to **block all non-CDN ingress IPs** in the cloud Security Group!",
                explanation: "Always restrict origin port `443` strictly to trusted CDN/LB CIDR IP ranges."
              }
            ]
          }
        ]
      }
    ]
  }
};
