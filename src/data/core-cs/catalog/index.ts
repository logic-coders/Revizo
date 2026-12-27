/**
 * Core CS Catalog Assembler
 *
 * Imports all granular concept-level topic arrays and assembles them into
 * CoreCSSubject objects ready for use in src/data/core-cs/index.ts.
 */

import { CoreCSSubject } from "@/types/core-cs";

// ── DSA ──────────────────────────────────────────────────────────────────────
import { DSA_ARRAYS_TOPICS } from "./dsa-arrays";
import { DSA_LINKED_LISTS_TOPICS } from "./dsa-linked-lists";
import { DSA_STACK_TOPICS } from "./dsa-stack";
import { DSA_QUEUE_TOPICS } from "./dsa-queue";
import { DSA_TREES_TOPICS } from "./dsa-trees";
import { DSA_GRAPHS_TOPICS } from "./dsa-graphs";
import { DSA_HASHING_PROG_TOPICS } from "./dsa-hashing-prog";

// ── Algorithms ────────────────────────────────────────────────────────────────
import { ALGO_FOUNDATIONS_PARADIGMS_TOPICS } from "./algo-foundations-paradigms";
import { ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS } from "./algo-strings-math-np-analytics";

// ── OS ────────────────────────────────────────────────────────────────────────
import { OS_CORE_SCHED_TOPICS } from "./os-core-sched";
import { OS_SYNC_MEM_DISK_SHELL_TOPICS } from "./os-sync-mem-disk-shell";

// ── COA ───────────────────────────────────────────────────────────────────────
import { COA_NUMBERS_LOGIC_TOPICS } from "./coa-numbers-logic";
import { COA_CPU_MEM_PIPELINE_TOPICS } from "./coa-cpu-mem-pipeline";

// ── Computer Networks ─────────────────────────────────────────────────────────
import { CN_MODELS_LINK_NET_TOPICS } from "./cn-models-link-net";
import { CN_ROUTING_TRANS_APP_TOPICS } from "./cn-routing-trans-app";

// ── DBMS ─────────────────────────────────────────────────────────────────────
import { DBMS_FOUNDATIONS_ER_REL_TOPICS } from "./dbms-foundations-er-rel";
import { DBMS_ALGEBRA_NORM_DWH_TOPICS } from "./dbms-algebra-norm-dwh";
import { DBMS_TRANSACTIONS_TOPICS } from "./dbms-transactions";
import { DBMS_SQL_CORE_TOPICS } from "./dbms-sql-core";
import { DBMS_SQL_GROUPING_JOINS_TOPICS } from "./dbms-sql-grouping-joins";
import { DBMS_SQL_SUBQ_CTE_WIN_TOPICS } from "./dbms-sql-subq-cte-win";
import { DBMS_SQL_VIEWS_PROC_TRIG_OPT_TOPICS } from "./dbms-sql-views-proc-trig-opt";

// ── Security ──────────────────────────────────────────────────────────────────
import { SEC_ACCESS_CRYPTO_TOPICS } from "./sec-access-crypto";
import { SEC_DEFENSE_ATTACKS_OPS_TOPICS } from "./sec-defense-attacks-ops";

// ── Cloud Computing ──────────────────────────────────────────────────────────
import { CLOUD_FOUNDATIONS_TOPICS } from "./cloud-foundations";
import { CLOUD_INFRA_NET_DB_TOPICS } from "./cloud-infra-net-db";
import { CLOUD_SECURITY_OPS_TOPICS } from "./cloud-security-ops";

// ── SEBI Grade A IT Gap Enrichments & 6 Dedicated Standalone Repositories ────
import {
  DBMS_SEBI_GAPS_TOPICS,
  CN_SEBI_GAPS_TOPICS,
  SEC_SEBI_GAPS_TOPICS,
} from "./sebi-gaps-enrichments";
import { PROG_CONCEPTS_TOPICS } from "./prog-concepts-repo";
import { SQL_REPO_TOPICS } from "./sql-repo";
import { PYTHON_R_TOPICS } from "./python-r-repo";
import { DATA_WAREHOUSING_TOPICS } from "./data-warehousing-repo";
import { LINUX_PART1_TOPICS } from "./linux-part1-repo";
import { LINUX_PART2_TOPICS } from "./linux-part2-repo";
import { SHELL_PART1_TOPICS } from "./shell-part1-repo";
import { SHELL_PART2_TOPICS } from "./shell-part2-repo";

// =============================================================================
// 1. DATA STRUCTURES & ALGORITHMS
// =============================================================================
export const catalogDSASubject: CoreCSSubject = {
  id: "core-cs-dsa",
  slug: "dsa",
  title: "Data Structures & Algorithms (DSA)",
  shortTitle: "Data Structures",
  icon: "🧱",
  color: "#6366f1",
  gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
  tagline:
    "Memory layouts, arrays/strings, lists, stacks, queues, hashing, trees, heaps, tries, graphs & range structures.",
  description:
    "Master every fundamental data structure from raw memory arrays to self-balancing AVL trees and weighted graphs—covering internal implementation details, algorithmic complexity, Java/C code, and competitive-exam-focused revision.",
  examWeightage: "30% Programming Concepts (Java/C/C++) + 10% Algorithms for Problem Solving",
  topics: [
    ...DSA_ARRAYS_TOPICS,
    ...DSA_LINKED_LISTS_TOPICS,
    ...DSA_STACK_TOPICS,
    ...DSA_QUEUE_TOPICS,
    ...DSA_TREES_TOPICS,
    ...DSA_GRAPHS_TOPICS,
    ...DSA_HASHING_PROG_TOPICS,
  ],
};

// =============================================================================
// 2. ALGORITHMS & PROBLEM SOLVING
// =============================================================================
export const catalogAlgorithmsSubject: CoreCSSubject = {
  id: "core-cs-algorithms",
  slug: "algorithms",
  title: "Algorithms & Problem Solving",
  shortTitle: "Algorithms",
  icon: "🧠",
  color: "#0ea5e9",
  gradient: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
  tagline:
    "Design paradigms, recurrence proofs, searching/sorting, graph optimization, string/math algorithms & NP theory.",
  description:
    "Build rigorous problem-solving skills: asymptotic analysis, Master Theorem, Divide & Conquer, Greedy, Dynamic Programming, Backtracking, Graph algorithms (Dijkstra/Bellman-Ford/Floyd/Kruskal/Prim), NP-completeness, and advanced data-analytics patterns.",
  examWeightage: "10% Algorithms for Problem Solving + 30% Programming Concepts",
  topics: [
    ...ALGO_FOUNDATIONS_PARADIGMS_TOPICS,
    ...ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS,
  ],
};

// =============================================================================
// 3. OPERATING SYSTEMS
// =============================================================================
export const catalogOSSubject: CoreCSSubject = {
  id: "core-cs-os",
  slug: "operating-systems",
  title: "Operating Systems (OS)",
  shortTitle: "Operating Systems",
  icon: "⚙️",
  color: "#10b981",
  gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  tagline:
    "Kernel architecture, processes, CPU scheduling, synchronization, deadlocks, virtual memory, storage & Shell programming.",
  description:
    "Understand how the OS manages every hardware resource: kernel modes & system calls, process/thread lifecycle, CPU scheduling algorithms (FCFS/SJF/Round-Robin/MLFQ), synchronization primitives (mutex/semaphore/monitor), deadlock theory (Banker's Algorithm), paging/segmentation/virtual memory, disk scheduling, file systems, and POSIX shell scripting.",
  examWeightage: null,
  topics: [
    ...OS_CORE_SCHED_TOPICS,
    ...OS_SYNC_MEM_DISK_SHELL_TOPICS,
  ],
};

// =============================================================================
// 4. COMPUTER ORGANIZATION & ARCHITECTURE
// =============================================================================
export const catalogCOASubject: CoreCSSubject = {
  id: "core-cs-coa",
  slug: "coa",
  title: "Computer Organization & Architecture (COA)",
  shortTitle: "COA",
  icon: "🖥️",
  color: "#f59e0b",
  gradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
  tagline:
    "Functional hardware units, digital logic, CPU instruction cycle, addressing modes, cache mapping, pipelining & DMA.",
  description:
    "Explore how silicon executes instructions from the ground up: binary & floating-point representation, Boolean gates, flip-flops, ALU/Control Unit design, cache associativity, pipeline hazards, and interrupt/DMA I/O.",
  examWeightage: null,
  topics: [
    ...COA_NUMBERS_LOGIC_TOPICS,
    ...COA_CPU_MEM_PIPELINE_TOPICS,
  ],
};

// =============================================================================
// 5. COMPUTER NETWORKS
// =============================================================================
export const catalogCNSubject: CoreCSSubject = {
  id: "core-cs-cn",
  slug: "computer-networks",
  title: "Computer Networks (CN)",
  shortTitle: "Computer Networks",
  icon: "🌐",
  color: "#06b6d4",
  gradient: "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
  tagline:
    "OSI & TCP/IP layers, Ethernet/MAC, IPv4/IPv6 CIDR subnetting, ARP/ICMP, TCP congestion, DNS/HTTP, and firewalls.",
  description:
    "Build a complete mental model of data networking: physical/data-link encoding & MAC, IPv4/IPv6 addressing, subnetting, routing (RIP/OSPF/BGP), TCP/UDP transport, DNS resolution, HTTP/1.1 vs HTTP/2, TLS handshake, and network security (firewalls, IDS/IPS, VPN).",
  examWeightage: "10% Networking Concepts (10 Marks)",
  phaseAlignment: "Phase I",
  topics: [
    ...CN_MODELS_LINK_NET_TOPICS,
    ...CN_ROUTING_TRANS_APP_TOPICS,
    ...CN_SEBI_GAPS_TOPICS,
  ],
};

// =============================================================================
// 6. DATABASE MANAGEMENT SYSTEM
// =============================================================================
export const catalogDBMSSubject: CoreCSSubject = {
  id: "core-cs-dbms",
  slug: "dbms",
  title: "Database Management System (DBMS), SQL & Data Warehousing",
  shortTitle: "DBMS & SQL",
  icon: "🗄️",
  color: "#ec4899",
  gradient: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  tagline:
    "Relational theory, ER modeling, 1NF–BCNF normalization, ACID, 2PL, B+ trees, SQL queries, and Data Warehousing.",
  description:
    "Master databases end-to-end: ER diagrams, relational algebra, normalization (1NF→BCNF), ACID properties, concurrency control (2PL/MVCC), indexing (B+ trees, hashing), all SQL constructs (joins/GROUP BY/window functions/CTEs), stored procedures, triggers, and Data Warehousing (OLAP/ETL/Star schema).",
  examWeightage: "10% Database Concepts + 10% SQL Queries + 5% Data Warehousing",
  phaseAlignment: "Phase I",
  topics: [
    ...DBMS_FOUNDATIONS_ER_REL_TOPICS,
    ...DBMS_ALGEBRA_NORM_DWH_TOPICS,
    ...DBMS_SEBI_GAPS_TOPICS,
    ...DBMS_TRANSACTIONS_TOPICS,
    ...DBMS_SQL_CORE_TOPICS,
    ...DBMS_SQL_GROUPING_JOINS_TOPICS,
    ...DBMS_SQL_SUBQ_CTE_WIN_TOPICS,
    ...DBMS_SQL_VIEWS_PROC_TRIG_OPT_TOPICS,
  ],
};

// =============================================================================
// 7. INFORMATION TECHNOLOGY & CYBER SECURITY
// =============================================================================
export const catalogSecuritySubject: CoreCSSubject = {
  id: "core-cs-cyber-security",
  slug: "cyber-security",
  title: "Information Technology & Cyber Security",
  shortTitle: "Cyber Security",
  icon: "🛡️",
  color: "#ef4444",
  gradient: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
  tagline:
    "CIA triad, access control (RBAC/ABAC), cryptography, PKI & TLS, IDS/IPS/VPN, OWASP attacks, VAPT & disaster recovery.",
  description:
    "Understand defence-in-depth from first principles: CIA triad, DAC/MAC/RBAC/ABAC access control, symmetric/asymmetric cryptography, PKI & certificate chains, SSL/TLS handshake, IDS/IPS/VPN, OWASP Top 10 (SQLi/XSS/CSRF/SSRF), penetration testing methodology, and incident response.",
  examWeightage: "10% Information & Cyber Security (10 Marks)",
  phaseAlignment: "Phase I",
  topics: [
    ...SEC_ACCESS_CRYPTO_TOPICS,
    ...SEC_DEFENSE_ATTACKS_OPS_TOPICS,
    ...SEC_SEBI_GAPS_TOPICS,
  ],
};

// =============================================================================
// 8. CLOUD COMPUTING & ARCHITECTURE
// =============================================================================
export const catalogCloudSubject: CoreCSSubject = {
  id: "core-cs-cloud",
  slug: "cloud",
  title: "Cloud Computing & Architecture (AWS / Azure / GCP)",
  shortTitle: "Cloud Computing",
  icon: "☁️",
  color: "#0ea5e9",
  gradient: "linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)",
  tagline:
    "Cloud fundamentals, IaaS/PaaS/SaaS, virtualization & hypervisors, containers, VPC networking, IAM, HA/DR, CI/CD, IaC & Kubernetes.",
  description:
    "Master cloud engineering from first principles to production architecture: NIST cloud characteristics, IaaS/PaaS/SaaS/FaaS, deployment models, Type 1/2 hypervisors, full vs paravirtualization, Docker containers, VPC networking, load balancing, managed databases, IAM & KMS encryption, RPO/RTO disaster recovery, FinOps, Terraform, Kubernetes, and AWS vs Azure vs GCP comparisons.",
  examWeightage: null,
  topics: [
    ...CLOUD_FOUNDATIONS_TOPICS,
    ...CLOUD_INFRA_NET_DB_TOPICS,
    ...CLOUD_SECURITY_OPS_TOPICS,
  ],
};

// =============================================================================
// 9. PROGRAMMING CONCEPTS (SEBI STANDALONE REPOSITORY)
// =============================================================================
export const catalogProgConceptsSubject: CoreCSSubject = {
  id: "core-cs-programming-concepts",
  slug: "programming-concepts",
  title: "Programming Concepts (Java, C++, FP & Logic)",
  shortTitle: "Programming Concepts",
  icon: "💻",
  color: "#8b5cf6",
  gradient: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
  tagline:
    "Iteration/recursion, functions, scope, binding, parameter passing, functional & logic paradigms, OOP, inheritance, constructors & exceptions.",
  description:
    "Complete language-independent + Java/C++ foundation covering stack frames, lexical vs dynamic scope, static vs dynamic binding, parameter passing modes, functional & Prolog logic programming, OOP pillars, diamond inheritance, copy constructors, and exception handling with interactive tracing MCQs.",
  examWeightage: "30% Programming Concepts (Phase I & Phase II Core)",
  phaseAlignment: "Both",
  topics: PROG_CONCEPTS_TOPICS,
};

// =============================================================================
// 10. SQL (SEBI DEDICATED REPOSITORY)
// =============================================================================
export const catalogSQLSubject: CoreCSSubject = {
  id: "core-cs-sql",
  slug: "sql",
  title: "SQL Queries & Relational Operations",
  shortTitle: "SQL",
  icon: "🧾",
  color: "#f43f5e",
  gradient: "linear-gradient(135deg, #e11d48 0%, #fb7185 100%)",
  tagline:
    "SELECT & VIEW, TRUNCATE/DELETE/UPDATE, ALTER, INNER/OUTER JOINs, aggregates, UNION/INTERSECT/EXCEPT, IN/EXISTS & nested queries.",
  description:
    "Dedicated exam-grade SQL repository using a consistent financial schema (`departments`, `employees`, `trades`, `orders`) with row-level `table-transform` visuals, NULL-trap proofs, join row-count math, and interactive output/debugging MCQs.",
  examWeightage: "10% SQL Queries (Phase I)",
  phaseAlignment: "Phase I",
  topics: SQL_REPO_TOPICS,
};

// =============================================================================
// 11. PYTHON & R – DATA ANALYTICS (SEBI DEDICATED REPOSITORY)
// =============================================================================
export const catalogPythonRSubject: CoreCSSubject = {
  id: "core-cs-python-r",
  slug: "python-r-analytics",
  title: "Python & R — Data Analytics",
  shortTitle: "Python & R",
  icon: "📊",
  color: "#14b8a6",
  gradient: "linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)",
  tagline:
    "Lists, dicts/sets, slicing, regex, file handling, classes/functions, DataFrames, reshaping, import/export, data mining & charts.",
  description:
    "Side-by-side Python (Pandas/NumPy/Matplotlib) and R (dplyr/tidyr/ggplot2) analytics repository covering every prescribed topic, 0-based vs 1-based indexing traps, Apriori/confusion-matrix numericals, and interactive code-tracing MCQs.",
  examWeightage: "10% Data Analytics — Python / R (Phase I)",
  phaseAlignment: "Phase I",
  topics: PYTHON_R_TOPICS,
};

// =============================================================================
// 12. DATA WAREHOUSING (SEPARATE REPOSITORY — NOT MERGED INTO DBMS)
// =============================================================================
export const catalogDataWarehousingSubject: CoreCSSubject = {
  id: "core-cs-data-warehousing",
  slug: "data-warehousing",
  title: "Data Warehousing & OLAP",
  shortTitle: "Data Warehousing",
  icon: "🏢",
  color: "#d946ef",
  gradient: "linear-gradient(135deg, #c026d3 0%, #e879f9 100%)",
  tagline:
    "Extraction/CDC, cleaning, transformation & SCD 0–6, ETL/ELT loading, metadata & lineage, OLAP data cubes, data marts & Star/Snowflake/Galaxy schemas.",
  description:
    "Independent Data Warehousing repository built around capital-market regulatory reporting: full ETL/ELT pipeline design, SCD Type 2 growth math, `2^n` cuboid lattice numericals, Kimball vs Inmon marts, and Star/Snowflake/Fact Constellation modeling.",
  examWeightage: "5% Data Warehousing (Phase I)",
  phaseAlignment: "Phase I",
  topics: DATA_WAREHOUSING_TOPICS,
};

// =============================================================================
// 13. LINUX (SEPARATE SUPPORTING REPOSITORY — NOT COMBINED WITH SHELL)
// =============================================================================
export const catalogLinuxSubject: CoreCSSubject = {
  id: "core-cs-linux",
  slug: "linux",
  title: "Linux System Administration & Internals",
  shortTitle: "Linux",
  icon: "🐧",
  color: "#eab308",
  gradient: "linear-gradient(135deg, #ca8a04 0%, #facc15 100%)",
  tagline:
    "Architecture, kernel/shell, FHS, permissions/umask/SUID, users, processes, memory, packages, systemd, logs, networking, disks/LVM, SSH, cron & troubleshooting.",
  description:
    "Dedicated 18-topic Linux administration & internals repository with real commands, flags, terminal outputs, failure diagnostics, and interactive MCQs. Clearly tagged as additional supporting knowledge alongside the official Shell Programming syllabus.",
  examWeightage: null,
  phaseAlignment: "Supporting",
  topics: [...LINUX_PART1_TOPICS, ...LINUX_PART2_TOPICS],
};

// =============================================================================
// 14. SHELL PROGRAMMING (SEPARATE REPOSITORY — NOT COMBINED WITH LINUX)
// =============================================================================
export const catalogShellSubject: CoreCSSubject = {
  id: "core-cs-shell-programming",
  slug: "shell-programming",
  title: "Shell Programming (POSIX, Bash & UNIX Commands)",
  shortTitle: "Shell Programming",
  icon: "💲",
  color: "#22c55e",
  gradient: "linear-gradient(135deg, #16a34a 0%, #4ade80 100%)",
  tagline:
    "Basic UNIX commands, shell types, variables/quoting, positional params, I/O, conditionals, loops, functions, arrays, strings, arithmetic, exit codes, grep/sed/awk & scripts.",
  description:
    "Dedicated 20-topic Shell Programming repository covering POSIX & Bash scripting end-to-end with verified runnable scripts, subshell/exit-code/quoting trap traces, deep `grep`/`sed`/`awk` pipelines, and 160+ interactive exam MCQs.",
  examWeightage: "5% Shell Programming (Phase I)",
  phaseAlignment: "Phase I",
  topics: [...SHELL_PART1_TOPICS, ...SHELL_PART2_TOPICS],
};

// =============================================================================
// All 14 assembled subjects (SEBI 10 core sections first, then supporting CS)
// =============================================================================
export const catalogCoreCSSubjects: CoreCSSubject[] = [
  catalogProgConceptsSubject,
  catalogDBMSSubject,
  catalogSQLSubject,
  catalogPythonRSubject,
  catalogAlgorithmsSubject,
  catalogCNSubject,
  catalogSecuritySubject,
  catalogDataWarehousingSubject,
  catalogLinuxSubject,
  catalogShellSubject,
  catalogDSASubject,
  catalogOSSubject,
  catalogCOASubject,
  catalogCloudSubject,
];
