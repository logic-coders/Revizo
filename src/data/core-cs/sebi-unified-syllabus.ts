/**
 * Unified SEBI Grade A IT (Phase I & Phase II) — Metadata & Canonical Reference Manifest
 *
 * SINGLE SOURCE OF TRUTH:
 * Zero duplicated educational content lives in this file! Every topic/section
 * maps directly to canonical `conceptId`s inside our 10 Core CS domains.
 * Phase I and Phase II weightages are kept STRICTLY INDEPENDENT (never summed).
 */

export type SebiRelevanceLevel =
  | "Highly Relevant"
  | "Relevant"
  | "Supporting"
  | "Not in Phase II";

export interface SebiWeightageRow {
  subject: string;
  phase1: string;
  phase2: string;
  canonicalSubjectSlug: string;
  note?: string;
}

export interface SebiConceptPhaseMeta {
  sebiSubject: string;
  sebiSection: string;
  phase1Relevance: SebiRelevanceLevel;
  phase2Relevance: SebiRelevanceLevel;
  phase1Weight: string;
  phase2Weight: string;
  focusNote?: string;
}

export interface SebiSyllabusSection {
  id: string;
  code: string;
  title: string;
  phase1Relevance: SebiRelevanceLevel;
  phase2Relevance: SebiRelevanceLevel;
  phase1Weight: string;
  phase2Weight: string;
  focusNote: string;
  conceptIds: string[];
}

export interface SebiSyllabusSubject {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  icon: string;
  color: string;
  canonicalSlug: string;
  phase1Summary: string;
  phase2Summary: string;
  description: string;
  sections: SebiSyllabusSection[];
}

/**
 * Official Phase I vs Phase II Weightage Matrix.
 * Phase I total = 100% independently; Phase II total = 100% independently.
 * NEVER add percentages across phases.
 */
export const SEBI_WEIGHTAGE_MATRIX: SebiWeightageRow[] = [
  {
    subject: "Programming Concepts / OOP (C, C++, Java)",
    phase1: "30%",
    phase2: "20%",
    canonicalSubjectSlug: "programming-concepts",
    note: "Core language behavior, scope, binding, OOP, pointers, C++ vs Java & exceptions",
  },
  {
    subject: "Database Concepts",
    phase1: "10%",
    phase2: "—",
    canonicalSubjectSlug: "database-concepts",
  },
  {
    subject: "SQL Queries",
    phase1: "10%",
    phase2: "—",
    canonicalSubjectSlug: "sql-queries",
  },
  {
    subject: "Data Analytics (Python / R)",
    phase1: "10%",
    phase2: "—",
    canonicalSubjectSlug: "data-analytics",
  },
  {
    subject: "Data Structures",
    phase1: "Included in Algorithms / Prog",
    phase2: "40%",
    canonicalSubjectSlug: "dsa",
    note: "Largest explicit Phase II weightage — arrays, lists, stacks, queues, trees, heaps, hashing, JSON",
  },
  {
    subject: "Algorithms",
    phase1: "10%",
    phase2: "30%",
    canonicalSubjectSlug: "algorithms",
    note: "Sorting, searching, trees/graphs, greedy, DP, backtracking, pattern matching",
  },
  {
    subject: "Networking Concepts",
    phase1: "10%",
    phase2: "—",
    canonicalSubjectSlug: "computer-networks",
  },
  {
    subject: "Information & Cyber Security",
    phase1: "10%",
    phase2: "—",
    canonicalSubjectSlug: "cyber-security",
  },
  {
    subject: "Data Warehousing",
    phase1: "5%",
    phase2: "—",
    canonicalSubjectSlug: "data-warehousing",
  },
  {
    subject: "Shell Programming",
    phase1: "5%",
    phase2: "—",
    canonicalSubjectSlug: "shell-programming",
  },
  {
    subject: "String Manipulation",
    phase1: "Covered under Programming",
    phase2: "10%",
    canonicalSubjectSlug: "programming-concepts",
    note: "C char[]/\\0, C++ std::string, Java String/StringBuilder/StringBuffer, regex & pattern search",
  },
];

export const SEBI_UNIFIED_SUBJECTS: SebiSyllabusSubject[] = [
  {
    id: "sebi-subj-pdsa",
    number: "01",
    title: "Programming, Data Structures & Algorithms",
    shortTitle: "Prog, DSA & Algos",
    icon: "🧱",
    color: "#6366f1",
    canonicalSlug: "programming-concepts",
    phase1Summary: "30% Prog + 10% Algos",
    phase2Summary: "20% Prog/OOP + 40% DS + 30% Algos + 10% Strings",
    description:
      "Largest unified SEBI IT domain covering both phases at once: Programming Fundamentals, C/C++/Java distinctions, OOP, Data Structures, Sorting/Searching/Graph/Greedy/DP/Backtracking Algorithms, and String Manipulation.",
    sections: [
      {
        id: "sebi-pdsa-a",
        code: "A",
        title: "Programming Fundamentals",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Highly Relevant",
        phase1Weight: "30% (Prog)",
        phase2Weight: "20% (Prog/OOP)",
        focusNote: "Variables, types, operators, casting, scope, binding, parameter passing, recursion, memory, paradigms",
        conceptIds: [
          "sebi-prog-basics-types",
          "prog-c-iter-rec",
          "prog-c-functions",
          "prog-c-var-scope",
          "prog-c-binding",
          "prog-c-param-passing",
          "prog-c-functional",
          "prog-c-logic",
          "prog-c-exceptions",
          "dsa-prog-memory-model",
          "dsa-prog-pass-by",
          "dsa-prog-recursion-stack",
        ],
      },
      {
        id: "sebi-pdsa-b",
        code: "B",
        title: "C, C++ & Java Language-Specific Internals",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Highly Relevant",
        phase1Weight: "30% (Prog)",
        phase2Weight: "20% (Prog/OOP)",
        focusNote: "C storage classes/structs/macros/file I/O/fn-ptrs, pointers, dynamic memory, C++ templates/STL, Java Collections & GC",
        conceptIds: [
          "sebi-c-lang-core",
          "dsa-prog-pointers-c",
          "dsa-prog-dynamic-memory",
          "dsa-prog-collections-stl",
          "dsa-prog-bit-manipulation",
        ],
      },
      {
        id: "sebi-pdsa-c",
        code: "C",
        title: "Object-Oriented Programming (Common + C++ vs Java)",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Highly Relevant",
        phase1Weight: "30% (Prog)",
        phase2Weight: "20% (Prog/OOP)",
        focusNote: "Single OOP core with explicit C++ vs Java virtual dispatch, multiple inheritance, operator overloading, destructors & GC",
        conceptIds: [
          "prog-c-oop",
          "prog-c-classes-objects",
          "prog-c-constructors",
          "prog-c-inheritance",
          "dsa-prog-oop-encap-inherit",
          "dsa-prog-polymorphism-vtable",
          "dsa-prog-interfaces-generics",
          "sebi-cpp-java-oop-diff",
        ],
      },
      {
        id: "sebi-pdsa-d",
        code: "D",
        title: "Data Structures (Arrays, Lists, Stacks, Queues, Trees, Heaps, Hashing & JSON)",
        phase1Relevance: "Relevant",
        phase2Relevance: "Highly Relevant",
        phase1Weight: "Via Prog / Algos",
        phase2Weight: "40% (DS)",
        focusNote: "Canonical single-source DS coverage including B/B+ Trees (linked to DBMS indexing) and JSON objects",
        conceptIds: [
          "dsa-arr-intro",
          "dsa-arr-memory-rep",
          "dsa-arr-2d",
          "dsa-arr-multidim",
          "dsa-arr-dynamic",
          "dsa-arr-prefix-sum",
          "dsa-arr-two-pointer",
          "dsa-arr-sliding-window",
          "dsa-ll-singly",
          "dsa-ll-reverse",
          "dsa-ll-floyd-cycle",
          "dsa-ll-doubly",
          "dsa-ll-circular",
          "dsa-stack-intro",
          "dsa-stack-array-impl",
          "dsa-stack-ll-impl",
          "dsa-stack-infix-to-postfix",
          "dsa-stack-postfix-eval",
          "dsa-stack-balanced-parens",
          "dsa-stack-monotonic",
          "dsa-queue-intro",
          "dsa-queue-circular",
          "dsa-queue-deque",
          "dsa-queue-priority",
          "dsa-tree-terminology",
          "dsa-tree-binary",
          "dsa-tree-complete-binary",
          "dsa-tree-bst",
          "dsa-tree-bst-delete",
          "dsa-tree-avl-rotations",
          "dsa-tree-red-black",
          "dsa-tree-heap",
          "dsa-tree-min-heap",
          "dsa-tree-max-heap",
          "dsa-tree-heapify",
          "dsa-tree-trie",
          "dsa-hash-intro",
          "dsa-hash-functions",
          "dsa-hash-chaining",
          "dsa-hash-open-addressing",
          "dsa-hash-rehashing",
          "sebi-dbms-indexing-types",
          "sebi-dsa-json-objects",
        ],
      },
      {
        id: "sebi-pdsa-e",
        code: "E",
        title: "Algorithms (Sorting, Searching, Trees, Graphs, Greedy, DP & Backtracking)",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Highly Relevant",
        phase1Weight: "10% (Algos)",
        phase2Weight: "30% (Algos)",
        focusNote: "Unified deep coverage: all 8 sorting algorithms, rotated binary search, MST, shortest paths, greedy, DP & backtracking",
        conceptIds: [
          "algo-big-o-omega-theta",
          "algo-best-avg-worst",
          "algo-master-theorem",
          "sort-in-place-vs-out-of-place",
          "sort-stable-vs-unstable",
          "sort-adaptive-internal-external",
          "sort-bubble",
          "sort-selection",
          "sort-insertion",
          "sort-merge",
          "sort-quick",
          "sort-heap",
          "sort-counting",
          "sort-radix",
          "sebi-algo-sorting-complete",
          "algo-sorting-paradigms",
          "algo-merge-vs-quick-sort",
          "dsa-tree-heap-sort",
          "algo-binary-search",
          "sebi-algo-rotated-search",
          "dsa-tree-inorder",
          "dsa-tree-preorder",
          "dsa-tree-postorder",
          "dsa-tree-level-order",
          "dsa-graph-representation",
          "dsa-graph-bfs",
          "dsa-graph-dfs",
          "dsa-graph-disconnected",
          "dsa-graph-mst",
          "dsa-graph-prim",
          "dsa-graph-kruskal",
          "dsa-graph-dsu",
          "dsa-graph-dijkstra",
          "dsa-graph-bellman-ford",
          "dsa-graph-topo-sort",
          "algo-divide-and-conquer",
          "algo-greedy-method",
          "sebi-algo-greedy-classics",
          "algo-dynamic-programming",
          "algo-memoization",
          "algo-tabulation",
          "sebi-algo-dp-classics",
          "algo-backtracking",
          "sebi-algo-backtracking-classics",
        ],
      },
      {
        id: "sebi-pdsa-f",
        code: "F",
        title: "String Manipulation & Pattern Matching",
        phase1Relevance: "Relevant",
        phase2Relevance: "Highly Relevant",
        phase1Weight: "Via Programming",
        phase2Weight: "10% (Strings)",
        focusNote: "Explicit 10% Phase II weightage: C/C++/Java string implementations, immutability, StringBuilder/StringBuffer, regex & KMP/Rabin-Karp",
        conceptIds: [
          "sebi-string-manipulation",
          "algo-string-matching",
          "algo-rabin-karp",
          "algo-kmp",
          "algo-boyer-moore",
        ],
      },
    ],
  },
  {
    id: "sebi-subj-db",
    number: "02",
    title: "Database & Data Management Systems",
    shortTitle: "DBMS, SQL & DW",
    icon: "🗄️",
    color: "#ec4899",
    canonicalSlug: "database-concepts",
    phase1Summary: "10% DBMS + 10% SQL + 5% DW",
    phase2Summary: "Not in specified Phase II distribution",
    description:
      "Single unified database home containing DBMS fundamentals, ER, Relational Algebra/Calculus, Normalization, File Organisation & Indexing, Transactions, SQL Queries, and Data Warehousing/OLAP.",
    sections: [
      {
        id: "sebi-db-a",
        code: "A–C",
        title: "DBMS Architecture, ER Model & Relational Model",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "10% (DBMS)",
        phase2Weight: "—",
        focusNote: "Three-schema architecture, data independence, DBA/users, ER diagrams, weak entities, keys & integrity constraints",
        conceptIds: [
          "dbms-architecture",
          "dbms-three-schema",
          "dbms-data-independence",
          "dbms-er-entity",
          "dbms-er-attributes",
          "dbms-er-relationships",
          "dbms-er-cardinality",
          "dbms-er-participation",
          "dbms-er-weak-entity",
          "dbms-er-diagram",
          "dbms-rel-relation",
          "dbms-rel-tuple",
          "dbms-key-super",
          "dbms-key-candidate",
          "dbms-key-primary",
          "dbms-key-foreign",
          "dbms-rel-constraints",
          "dbms-rel-referential-integrity",
        ],
      },
      {
        id: "sebi-db-d",
        code: "D–E",
        title: "Relational Algebra, Tuple Calculus & Normalization",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "10% (DBMS)",
        phase2Weight: "—",
        focusNote: "RA ops, TRC/DRC, functional dependencies, attribute closure, candidate keys, 1NF–BCNF & lossless join",
        conceptIds: [
          "dbms-ra-selection",
          "dbms-ra-projection",
          "dbms-ra-union",
          "dbms-ra-set-difference",
          "dbms-ra-cartesian-product",
          "dbms-ra-rename",
          "dbms-ra-join-operations",
          "dbms-gap-trc-drc",
          "dbms-norm-fd",
          "dbms-norm-attribute-closure",
          "dbms-norm-candidate-key-id",
          "dbms-norm-1nf",
          "dbms-norm-2nf",
          "dbms-norm-3nf",
          "dbms-norm-bcnf",
          "dbms-norm-lossless-decomp",
        ],
      },
      {
        id: "sebi-db-f",
        code: "F–G",
        title: "File Organisation, Indexing, Transactions & Recovery",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Supporting",
        phase1Weight: "10% (DBMS)",
        phase2Weight: "B/B+ Trees under DS",
        focusNote: "Sequential/heap/hash files, dense/sparse/multilevel/B-Tree/B+ Tree, ACID, serializability, 2PL, deadlocks, timestamps & recovery",
        conceptIds: [
          "dbms-gap-file-org",
          "sebi-dbms-indexing-types",
          "dbms-sql-b-plus-tree",
          "dbms-tx-acid",
          "dbms-tx-states",
          "dbms-tx-conflict-serial",
          "dbms-tx-locks",
          "dbms-tx-2pl",
          "dbms-tx-deadlock",
          "dbms-tx-timestamp-ordering",
          "dbms-tx-recovery",
        ],
      },
      {
        id: "sebi-db-h",
        code: "H",
        title: "SQL Queries (Fundamentals, DDL/DML, Joins, Scalar Functions & Advanced)",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "10% (SQL)",
        phase2Weight: "—",
        focusNote: "Full SQL syntax, NULL traps, joins, scalar string/date/numeric functions, set ops, IN/EXISTS, correlated subqueries & exam drills",
        conceptIds: [
          "sqlr-select-view",
          "sqlr-dml-trunc-del-upd",
          "sqlr-alter",
          "sqlr-inner-join",
          "sqlr-outer-joins",
          "sqlr-aggregates",
          "sebi-sql-scalar-functions",
          "sqlr-set-ops",
          "sqlr-in-exists",
          "sqlr-nested-queries",
          "dbms-sql-distinct",
          "dbms-sql-where",
          "dbms-sql-order-by",
          "dbms-sql-group-by",
          "dbms-sql-having",
          "dbms-sql-limit-offset",
          "dbms-sql-cross-join",
          "dbms-sql-self-join",
          "dbms-sql-any",
          "dbms-sql-all",
          "dbms-sql-correlated-subqueries",
          "dbms-sql-not-exists",
        ],
      },
      {
        id: "sebi-db-i",
        code: "I",
        title: "Data Warehousing, ETL/ELT & OLAP",
        phase1Relevance: "Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "5% (DW)",
        phase2Weight: "—",
        focusNote: "Extraction, cleaning, transformation/SCD, ETL/ELT, metadata, data cube, data mart & Star/Snowflake/Galaxy schemas",
        conceptIds: [
          "dwh-extraction",
          "dwh-cleaning",
          "dwh-transformation",
          "dwh-loading",
          "dwh-metadata",
          "dwh-data-cube",
          "dwh-data-mart",
          "dwh-data-models",
        ],
      },
    ],
  },
  {
    id: "sebi-subj-da",
    number: "03",
    title: "Data Analytics — Python & R",
    shortTitle: "Python & R",
    icon: "📊",
    color: "#14b8a6",
    canonicalSlug: "data-analytics",
    phase1Summary: "10% Data Analytics",
    phase2Summary: "Not in specified Phase II distribution",
    description:
      "Side-by-side Python & R analytics: lists, tuples, dicts/sets, slicing, regex, file I/O, classes/functions, DataFrames, reshaping, import/export, data mining, visualization & EDA statistics.",
    sections: [
      {
        id: "sebi-da-all",
        code: "A–C",
        title: "Python & R Core, Data Handling, Mining, Charts & Statistics",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "10% (Analytics)",
        phase2Weight: "—",
        focusNote: "0-based Python vs 1-based R traps, Pandas vs dplyr, reshaping, Apriori/clustering, Matplotlib/ggplot2 & statistical measures",
        conceptIds: [
          "pyr-lists",
          "pyr-dicts-sets",
          "pyr-slicing",
          "pyr-regex",
          "pyr-files",
          "pyr-classes-funcs",
          "pyr-dataframes",
          "pyr-reshaping",
          "pyr-io",
          "pyr-data-mining",
          "pyr-charts",
          "algo-da-eda-stats",
          "algo-da-distributions",
          "algo-da-correlation-regression",
        ],
      },
    ],
  },
  {
    id: "sebi-subj-cn",
    number: "04",
    title: "Computer Networks",
    shortTitle: "Computer Networks",
    icon: "🌐",
    color: "#0ea5e9",
    canonicalSlug: "computer-networks",
    phase1Summary: "10% Networking",
    phase2Summary: "Not in specified Phase II distribution",
    description:
      "LAN/MAN/WAN, topologies, Client-Server vs P2P, OSI & TCP/IP models, encapsulation, Ethernet, Token Ring, MAC, switching, TCP/UDP/IP, DNS/SMTP/POP/FTP/HTTP, devices & firewalls.",
    sections: [
      {
        id: "sebi-cn-all",
        code: "A",
        title: "Models, LAN/Token Ring, Protocols & Network Devices",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "10% (CN)",
        phase2Weight: "—",
        focusNote: "OSI 7 layers, TCP/IP, Token Ring, Ethernet, Repeater/Hub/Bridge/Switch/Router/Gateway, TCP/UDP/IP & app protocols",
        conceptIds: [
          "cn-fundamentals",
          "sebi-cn-client-server-p2p",
          "cn-pan-lan-man-wan",
          "cn-topologies",
          "cn-osi-model",
          "cn-tcpip-model",
          "cn-encapsulation",
          "cn-decapsulation",
          "cn-ethernet",
          "cn-gap-lan-overview",
          "cn-gap-token-ring",
          "cn-mac-address",
          "cn-switching",
          "cn-tcp",
          "cn-udp",
          "cn-ipv4",
          "cn-ipv6",
          "cn-subnetting",
          "cn-dns",
          "cn-smtp",
          "cn-pop3",
          "cn-ftp",
          "cn-http",
          "cn-gap-network-devices",
          "cn-firewall",
        ],
      },
    ],
  },
  {
    id: "sebi-subj-sec",
    number: "05",
    title: "Information & Cyber Security",
    shortTitle: "Cyber Security",
    icon: "🛡️",
    color: "#ef4444",
    canonicalSlug: "cyber-security",
    phase1Summary: "10% Cyber Security",
    phase2Summary: "Not in specified Phase II distribution",
    description:
      "CIA Triad, AuthN/AuthZ, non-repudiation, malware/ransomware/trojan/phishing/spoofing/DoS/DDoS/MitM, symmetric/asymmetric encryption, hashing, digital signatures, PKI, access control, SSDLC & audits.",
    sections: [
      {
        id: "sebi-sec-all",
        code: "A",
        title: "CIA, Attacks, Cryptography, PKI, Access Control, SSDLC & Audits",
        phase1Relevance: "Highly Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "10% (Security)",
        phase2Weight: "—",
        focusNote: "Includes network audit, systems audit, SSDLC/OWASP & modern attack defenses",
        conceptIds: [
          "sec-cia-triad",
          "sec-authentication",
          "sec-authorization",
          "sec-access-control",
          "sec-rbac",
          "sec-abac",
          "sec-phishing",
          "sec-dns-spoofing",
          "sec-malware",
          "sec-ransomware",
          "sec-trojan",
          "sec-dos",
          "sec-ddos",
          "sec-mitm",
          "sec-symmetric-encryption",
          "sec-asymmetric-encryption",
          "sec-hash-functions",
          "sec-digital-signatures",
          "sec-pki",
          "sec-ssl-tls",
          "sec-network-security",
          "sec-firewalls",
          "sec-gap-ssdlc",
          "sec-gap-network-audit",
          "sec-gap-systems-audit",
        ],
      },
    ],
  },
  {
    id: "sebi-subj-shell",
    number: "06",
    title: "Shell Programming & Basic UNIX Commands",
    shortTitle: "Shell Programming",
    icon: "💲",
    color: "#22c55e",
    canonicalSlug: "shell-programming",
    phase1Summary: "5% Shell Programming",
    phase2Summary: "Not in specified Phase II distribution",
    description:
      "Shell fundamentals, types, variables/env, positional arguments, conditionals, loops, functions/return codes, basic UNIX commands, file permissions, pipes & redirection.",
    sections: [
      {
        id: "sebi-shell-all",
        code: "A",
        title: "POSIX / Bash Scripting, Permissions, Pipes & UNIX Tools",
        phase1Relevance: "Relevant",
        phase2Relevance: "Not in Phase II",
        phase1Weight: "5% (Shell)",
        phase2Weight: "—",
        focusNote: "Canonical Shell concepts paired with Linux file permissions (zero duplicate OS shell module)",
        conceptIds: [
          "shp-fundamentals",
          "shp-types",
          "shp-variables",
          "shp-positional",
          "shp-io",
          "shp-conditionals",
          "shp-loops",
          "shp-functions",
          "shp-exit-codes-core",
          "shp-redir-fds",
          "shp-pipes-subshell",
          "shp-tool-grep",
          "shp-tool-sed",
          "shp-tool-awk",
          "lnx-permissions",
        ],
      },
    ],
  },
];

// Fast O(1) lookup so any canonical concept page renders its exact SEBI Phase I & II badge
const CONCEPT_SEBI_META = new Map<string, SebiConceptPhaseMeta>();
for (const subj of SEBI_UNIFIED_SUBJECTS) {
  for (const sec of subj.sections) {
    for (const cid of sec.conceptIds) {
      if (!CONCEPT_SEBI_META.has(cid)) {
        CONCEPT_SEBI_META.set(cid, {
          sebiSubject: subj.shortTitle,
          sebiSection: `${sec.code}. ${sec.title}`,
          phase1Relevance: sec.phase1Relevance,
          phase2Relevance: sec.phase2Relevance,
          phase1Weight: sec.phase1Weight,
          phase2Weight: sec.phase2Weight,
          focusNote: sec.focusNote,
        });
      }
    }
  }
}

export function getSebiMetaForConcept(conceptId: string): SebiConceptPhaseMeta | undefined {
  return CONCEPT_SEBI_META.get(conceptId);
}

export function getAllSebiCanonicalConceptIds(): string[] {
  return Array.from(CONCEPT_SEBI_META.keys());
}
