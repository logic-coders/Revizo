/**
 * Core CS Catalog Assembler — Separate Single-Subject Architecture (Zero Piling, Zero Duplicates)
 *
 * BAND 1 — Exact 9 Official SEBI Grade A IT Brochure Subjects (1 card per subject):
 *   01. Database Concepts
 *   02. SQL Queries
 *   03. Programming Concepts (Java / C / C++)
 *   04. Data Analytics Languages (Python / R)
 *   05. Algorithms for Problem Solving
 *   06. Networking Concepts
 *   07. Information & Cyber Security Concepts
 *   08. Data Warehousing
 *   09. Shell Programming
 *
 * BAND 2 — 10 Separate Data Structures & Core CS Subjects (zero piling, zero overlap):
 *   10. Data Structures (Phase II: 40%)
 *   11. Operating Systems
 *   12. Computer Organisation & Architecture (COA)
 *   13. Digital Logic Design
 *   14. Linux System Administration
 *   15. Theory of Computation (TOC)
 *   16. Compiler Design
 *   17. Software Engineering
 *   18. Discrete & Engineering Mathematics
 *   19. Cloud Computing & Infrastructure
 *
 * Every concept exists in EXACTLY ONE canonical repository with its original conceptId preserved.
 */

import { CoreCSSubject, CoreCSTopic } from "@/types/core-cs";
import { DSA_DP_PART1_CONCEPTS } from "./dsa-dp-part1";
import { DSA_DP_PART2_CONCEPTS } from "./dsa-dp-part2";
import {
  PYR_CORE_EXTRA_CONCEPTS,
  PYR_ANALYTICS_EXTRA_CONCEPTS,
} from "./python-r-subtopics-part1";
import { PYR_MINING_VIZ_EXTRA_CONCEPTS } from "./python-r-subtopics-part2";
import {
  PYR_CORE_EXTRA2_CONCEPTS,
  PYR_ANALYTICS_EXTRA2_CONCEPTS,
  PYR_MINING_VIZ_EXTRA2_CONCEPTS,
} from "./python-r-subtopics-part3";

import { DBMS_FOUNDATIONS_ER_REL_TOPICS } from "./dbms-foundations-er-rel";
import { DBMS_ALGEBRA_NORM_DWH_TOPICS } from "./dbms-algebra-norm-dwh";
import { DBMS_TRANSACTIONS_TOPICS } from "./dbms-transactions";
import { DBMS_SQL_CORE_TOPICS } from "./dbms-sql-core";
import { DBMS_SQL_GROUPING_JOINS_TOPICS } from "./dbms-sql-grouping-joins";
import { DBMS_SQL_SUBQ_CTE_WIN_TOPICS } from "./dbms-sql-subq-cte-win";
import { DBMS_SQL_VIEWS_PROC_TRIG_OPT_TOPICS } from "./dbms-sql-views-proc-trig-opt";
import { SQL_REPO_TOPICS } from "./sql-repo";

import { PROG_CONCEPTS_TOPICS } from "./prog-concepts-repo";
import { DSA_ARRAYS_TOPICS } from "./dsa-arrays";
import { DSA_LINKED_LISTS_TOPICS } from "./dsa-linked-lists";
import { DSA_STACK_TOPICS } from "./dsa-stack";
import { DSA_QUEUE_TOPICS } from "./dsa-queue";
import { DSA_TREES_TOPICS } from "./dsa-trees";
import { DSA_GRAPHS_TOPICS } from "./dsa-graphs";
import { DSA_HASHING_PROG_TOPICS } from "./dsa-hashing-prog";

import { PYTHON_R_TOPICS } from "./python-r-repo";

import { ALGO_FOUNDATIONS_PARADIGMS_TOPICS } from "./algo-foundations-paradigms";
import { ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS } from "./algo-strings-math-np-analytics";
import { SEBI_SORTING_PART1_CONCEPTS } from "./sebi-sorting-part1";
import { SEBI_SORTING_PART2_CONCEPTS } from "./sebi-sorting-part2";

import { CN_MODELS_LINK_NET_TOPICS } from "./cn-models-link-net";
import { CN_ROUTING_TRANS_APP_TOPICS } from "./cn-routing-trans-app";

import { SEC_ACCESS_CRYPTO_TOPICS } from "./sec-access-crypto";
import { SEC_DEFENSE_ATTACKS_OPS_TOPICS } from "./sec-defense-attacks-ops";

import { DATA_WAREHOUSING_TOPICS } from "./data-warehousing-repo";

import { SHELL_PART1_TOPICS } from "./shell-part1-repo";
import { SHELL_PART2_TOPICS } from "./shell-part2-repo";

import { OS_CORE_SCHED_TOPICS } from "./os-core-sched";
import { OS_SYNC_MEM_DISK_SHELL_TOPICS } from "./os-sync-mem-disk-shell";
import { COA_NUMBERS_LOGIC_TOPICS } from "./coa-numbers-logic";
import { COA_CPU_MEM_PIPELINE_TOPICS } from "./coa-cpu-mem-pipeline";
import { LINUX_PART1_TOPICS } from "./linux-part1-repo";
import { LINUX_PART2_TOPICS } from "./linux-part2-repo";
import { TOC_TOPICS } from "./toc-repo";
import { COMPILER_DESIGN_TOPICS } from "./compiler-design-repo";
import { SOFTWARE_ENG_TOPICS } from "./software-eng-repo";
import { DISCRETE_MATH_TOPICS } from "./discrete-math-repo";
import { CLOUD_FOUNDATIONS_TOPICS } from "./cloud-foundations";
import { CLOUD_INFRA_NET_DB_TOPICS } from "./cloud-infra-net-db";
import { CLOUD_SECURITY_OPS_TOPICS } from "./cloud-security-ops";

import {
  DBMS_SEBI_GAPS_TOPICS,
  CN_SEBI_GAPS_TOPICS,
  SEC_SEBI_GAPS_TOPICS,
} from "./sebi-gaps-enrichments";
import { SEBI_PROG_CONCEPTS_ENRICHMENT } from "./sebi-prog-algo-enrichment";
import { SEBI_ALGO_DB_ENRICHMENT } from "./sebi-algo-db-enrichment";
import { PROG_OOP_STRINGS_STUDY_UNITS } from "./sebi-study-units/prog-oop-strings";
import { DSA_SQTG_STUDY_UNITS } from "./sebi-study-units/dsa-stack-queue-tree-graph";
import { ALGO_CORE_STUDY_UNITS } from "./sebi-study-units/algo-core";
import { DSA_ARR_LL_HASH_STUDY_UNITS } from "./sebi-study-units/dsa-arr-ll-hash";
import { DSA_SQTG_DEEP_STUDY_UNITS } from "./sebi-study-units/dsa-sqtg-deep";
import { ALGO_SSA_STUDY_UNITS } from "./sebi-study-units/algo-sort-search-analysis";
import { ALGO_PNN_STUDY_UNITS } from "./sebi-study-units/algo-paradigms-nt-np";
import { TREE_EXTRA_1_UNITS } from "./sebi-study-units/tree-extra-1";
import { TREE_EXTRA_2_UNITS } from "./sebi-study-units/tree-extra-2";
import { TREE_EXTRA_3_UNITS } from "./sebi-study-units/tree-extra-3";
import { ALGO_PROS_CONS_BACKFILL } from "./sebi-study-units/proscons-backfill";
import { TREE_TRAVERSAL_SPLIT_CONCEPTS } from "./sebi-study-units/tree-traversal-split";
import { DSA_FORMULAS_TREES_GRAPHS } from "./dsa-formulas/trees-graphs";
import { DSA_FORMULAS_OTHER } from "./dsa-formulas/other-dsa";
import { applyMcqUpgradesToSubject } from "./mcq-upgrades";

const ALL_SEBI_STUDY_UNITS = {
  ...PROG_OOP_STRINGS_STUDY_UNITS,
  ...DSA_SQTG_STUDY_UNITS,
  ...ALGO_CORE_STUDY_UNITS,
  ...DSA_ARR_LL_HASH_STUDY_UNITS,
  ...DSA_SQTG_DEEP_STUDY_UNITS,
  ...ALGO_SSA_STUDY_UNITS,
  ...ALGO_PNN_STUDY_UNITS,
  ...TREE_EXTRA_1_UNITS,
  ...TREE_EXTRA_2_UNITS,
  ...TREE_EXTRA_3_UNITS,
};

const ALL_DSA_FORMULAS = {
  ...DSA_FORMULAS_TREES_GRAPHS,
  ...DSA_FORMULAS_OTHER,
};

function attachStudyUnits(topics: CoreCSTopic[]): CoreCSTopic[] {
  return topics.map((t) => ({
    ...t,
    concepts: t.concepts.map((c) => {
      const units = ALL_SEBI_STUDY_UNITS[c.id];
      const prosCons = c.prosCons ?? ALGO_PROS_CONS_BACKFILL[c.id];
      const formulas = c.formulas ?? ALL_DSA_FORMULAS[c.id];
      if (!units && !prosCons && !formulas) return c;
      return {
        ...c,
        ...(units ? { studyUnits: units } : {}),
        ...(prosCons ? { prosCons } : {}),
        ...(formulas ? { formulas } : {}),
      };
    }),
  }));
}

function applyEnrichments(topics: CoreCSTopic[], skipIds: string[] = []): CoreCSTopic[] {
  const skip = new Set(skipIds);
  return topics.map((t) => {
    if (skip.has(t.id)) return t;
    const extraA = SEBI_PROG_CONCEPTS_ENRICHMENT[t.id] || [];
    const extraB = SEBI_ALGO_DB_ENRICHMENT[t.id] || [];
    if (extraA.length === 0 && extraB.length === 0) return t;
    return { ...t, concepts: [...t.concepts, ...extraA, ...extraB] };
  });
}

const dbmsAlgebraNormOnly = DBMS_ALGEBRA_NORM_DWH_TOPICS.filter(
  (t) => t.id !== "dbms-t-data-warehousing"
);
const dbmsSebiGapsPlaced = DBMS_SEBI_GAPS_TOPICS.map((t) =>
  t.id === "dbms-t-file-organisation"
    ? { ...t, moduleId: "dbms-mod-tx", moduleTitle: "Module 4 · Transactions, Concurrency & Indexing (B / B+ Trees)" }
    : t
);
const dbmsIndexesTopic = DBMS_SQL_VIEWS_PROC_TRIG_OPT_TOPICS.filter(
  (t) => t.id === "dbms-t-indexes-opt"
).map((t) => ({
  ...t,
  moduleId: "dbms-mod-tx",
  moduleTitle: "Module 4 · Transactions, Concurrency & Indexing (B / B+ Trees)",
}));
const sqlViewsProcTrigOnly = DBMS_SQL_VIEWS_PROC_TRIG_OPT_TOPICS.filter(
  (t) => t.id !== "dbms-t-indexes-opt"
).map((t) => ({
  ...t,
  moduleTitle: "Module 2 · Advanced SQL (Subqueries, CTEs, Windows, Views & Triggers)",
}));
const sqlDrillsTopics = SQL_REPO_TOPICS.map((t, idx) => ({
  ...t,
  moduleTitle: `Module ${idx + 3} · Exam Drills: ${t.moduleTitle?.replace(/^Module \d+ ·\s*/, "") || t.title}`,
  title: `Exam Drills: ${t.title.replace(/^\d+\.\s*/, "")}`,
  concepts: t.concepts.map((c) =>
    c.id === "sqlr-inner-join"
      ? { ...c, title: "INNER JOIN (Row-Count Traces & Exam Drills)" }
      : c
  ),
}));

const dsaOnlyHashingTopics = DSA_HASHING_PROG_TOPICS.filter((t) => t.id !== "dsa-t-prog-concepts");
const dsaProgMemoryTopics = DSA_HASHING_PROG_TOPICS.filter((t) => t.id === "dsa-t-prog-concepts").map(
  (t) => ({
    ...t,
    title: "C, C++ & Java Memory, Pointers, STL & Bit Manipulation",
    moduleTitle: "Module 4 · C, C++ & Java Memory, Pointers & STL",
  })
);

const algoSearchSortStringsTopic = ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS.find(
  (t) => t.id === "algo-t-search-sort-strings"
)!;
const existingSortExtras = [
  ...(SEBI_ALGO_DB_ENRICHMENT["algo-t-search-sort-strings"] || []).filter(
    (c) => c.id === "sebi-algo-sorting-complete"
  ),
  ...algoSearchSortStringsTopic.concepts.filter(
    (c) => c.id === "algo-sorting-paradigms" || c.id === "algo-merge-vs-quick-sort"
  ),
];
const dedicatedSortingTopic: CoreCSTopic = {
  id: "sebi-t-sorting",
  title: "Sorting: In-Place, Stable, Adaptive & All 8 Algorithms",
  summary:
    "Standalone concepts for In-Place vs Out-of-Place, Stable vs Unstable, Adaptive/External/Online, Bubble, Selection, Insertion, Merge, Quick, Heap, Counting & Radix Sort.",
  moduleId: "sebi-mod-sorting",
  moduleTitle: "Module 1 · Sorting (In-Place, Stable, Adaptive & All 8)",
  concepts: [
    ...SEBI_SORTING_PART1_CONCEPTS,
    ...SEBI_SORTING_PART2_CONCEPTS,
    ...existingSortExtras,
  ],
};

const dedicatedStringsTopic: CoreCSTopic = {
  id: "sebi-t-strings",
  title: "String Manipulation (C / C++ / Java) & Pattern Matching",
  summary:
    "String immutability, String Pool, StringBuilder/StringBuffer, C null terminators, regex, Naive, Rabin-Karp, KMP & Boyer-Moore.",
  moduleId: "sebi-mod-strings",
  moduleTitle: "Module 5 · String Manipulation (Phase II: 10%)",
  concepts: [
    ...(SEBI_PROG_CONCEPTS_ENRICHMENT["algo-t-search-sort-strings"] || []).filter(
      (c) => c.id === "sebi-string-manipulation"
    ),
    ...algoSearchSortStringsTopic.concepts.filter((c) =>
      ["algo-string-matching", "algo-rabin-karp", "algo-kmp", "algo-boyer-moore"].includes(c.id)
    ),
  ],
};

const searchOnlyTopic: CoreCSTopic = {
  ...algoSearchSortStringsTopic,
  title: "Searching & Binary Search Variations",
  moduleId: "algo-mod-search",
  moduleTitle: "Module 2 · Searching & Rotated Array Variations",
  concepts: [
    ...algoSearchSortStringsTopic.concepts.filter((c) => c.id === "algo-binary-search"),
    ...(SEBI_ALGO_DB_ENRICHMENT["algo-t-search-sort-strings"] || []).filter(
      (c) => c.id === "sebi-algo-rotated-search"
    ),
  ],
};

const algoOtherTopics = ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS.filter(
  (t) => t.id !== "algo-t-data-analytics" && t.id !== "algo-t-search-sort-strings"
).map((t) => {
  if (t.id === "algo-t-graph-number-theory") {
    return { ...t, moduleTitle: "Module 5 · Graph Algorithms & Number Theory" };
  }
  if (t.id === "algo-t-np-complexity") {
    return { ...t, moduleTitle: "Module 6 · Complexity Theory (P vs NP)" };
  }
  return t;
});
const algoAnalyticsTopics = ALGO_STRINGS_MATH_NP_ANALYTICS_TOPICS.filter(
  (t) => t.id === "algo-t-data-analytics"
).map((t) => ({
  ...t,
  moduleTitle: "Module 4 · Exploratory Statistics, Distributions & Regression",
}));

const osWithoutDuplicateShell = OS_SYNC_MEM_DISK_SHELL_TOPICS.filter((t) => t.id !== "os-t-shell");
const dldNumberTopics = COA_NUMBERS_LOGIC_TOPICS.filter((t) => t.id === "coa-t-num-systems");
const dldLogicTopics = COA_NUMBERS_LOGIC_TOPICS.filter((t) => t.id === "coa-t-digital-logic");

export const catalogDatabaseConceptsSubject: CoreCSSubject = {
  id: "core-cs-database-concepts",
  slug: "database-concepts",
  title: "Database Concepts",
  shortTitle: "Database Concepts",
  icon: "🗄️",
  color: "#ec4899",
  gradient: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  tagline:
    "ER-model, relational model, relational algebra, tuple calculus, integrity constraints, normal forms, file organization, indexing (B / B+ trees), transactions & concurrency control.",
  description:
    "Pure DBMS theory matching SEBI Brochure Topic #1 — kept separate from SQL Queries and Data Warehousing.",
  examWeightage: "Phase I: 10%",
  phase1Weightage: "10%",
  phase2Weightage: "— (B/B+ Trees under DS)",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "10% official Phase I Database Concepts" },
    { exam: "GATE", priority: "High", note: "Core DBMS theory paper" },
    { exam: "RBI", priority: "High", note: "Normal forms, ACID & indexing" },
    { exam: "TRE", priority: "High", note: "Core DBMS fundamentals" },
  ],
  topics: applyEnrichments([
    ...DBMS_FOUNDATIONS_ER_REL_TOPICS,
    ...dbmsAlgebraNormOnly,
    ...dbmsSebiGapsPlaced,
    ...DBMS_TRANSACTIONS_TOPICS.map((t) => ({
      ...t,
      moduleTitle: "Module 4 · Transactions, Concurrency & Indexing (B / B+ Trees)",
    })),
    ...dbmsIndexesTopic,
  ]),
};

export const catalogSQLQueriesSubject: CoreCSSubject = {
  id: "core-cs-sql-queries",
  slug: "sql-queries",
  title: "SQL",
  shortTitle: "SQL",
  icon: "🧾",
  color: "#f43f5e",
  gradient: "linear-gradient(135deg, #e11d48 0%, #fb7185 100%)",
  tagline:
    "SELECT, VIEW, TRUNCATE, DELETE, UPDATE, ALTER, INNER JOIN, OUTER JOINs, aggregate functions, UNION, INTERSECT, EXCEPT, IN & EXISTS clauses, nested queries & scalar functions.",
  description:
    "Dedicated SQL Queries repository matching SEBI Brochure Topic #2 — kept separate from DBMS Theory and Data Warehousing.",
  examWeightage: "Phase I: 10%",
  phase1Weightage: "10%",
  phase2Weightage: "—",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "10% official Phase I SQL Queries" },
    { exam: "GATE", priority: "High", note: "Nested SQL, joins, NULL & aggregates" },
    { exam: "RBI", priority: "High", note: "Query output & clause MCQs" },
    { exam: "TRE", priority: "High", note: "SQL syntax & joins" },
  ],
  topics: applyEnrichments([
    ...DBMS_SQL_CORE_TOPICS.map((t, idx) => ({
      ...t,
      title: /^\d+\./.test(t.title) ? t.title : `${idx + 1}. ${t.title}`,
      moduleTitle: "Module 1 · SQL Core, Grouping & Joins",
    })),
    ...DBMS_SQL_GROUPING_JOINS_TOPICS.map((t, idx) => ({
      ...t,
      title: /^\d+\./.test(t.title) ? t.title : `${DBMS_SQL_CORE_TOPICS.length + idx + 1}. ${t.title}`,
      moduleTitle: "Module 1 · SQL Core, Grouping & Joins",
    })),
    ...DBMS_SQL_SUBQ_CTE_WIN_TOPICS.map((t) => ({
      ...t,
      moduleTitle: "Module 2 · Advanced SQL (Subqueries, CTEs, Windows, Views & Triggers)",
    })),
    ...sqlViewsProcTrigOnly,
    ...sqlDrillsTopics,
  ]),
};

export const catalogProgrammingConceptsSubject: CoreCSSubject = {
  id: "core-cs-programming-concepts",
  slug: "programming-concepts",
  title: "Programming (C / C++ / Java)",
  shortTitle: "Programming (C/C++/Java)",
  icon: "💻",
  color: "#6366f1",
  gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
  tagline:
    "Program control (iteration, recursion, functions), scope, binding, parameter passing, functional & logic programming, OOP, inheritance, classes/objects, constructors, exception handling & string manipulation.",
  description:
    "Dedicated Programming Concepts repository matching SEBI Brochure Topic #3 (including C/C++/Java comparisons & String Manipulation) — kept separate from Data Structures and Algorithms.",
  examWeightage: "Phase I: 30% · Phase II: 20% OOP + 10% Strings",
  phase1Weightage: "30%",
  phase2Weightage: "20% OOP + 10% Strings",
  phaseAlignment: "Both",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "Phase I: 30% | Phase II: 20% + 10% Strings" },
    { exam: "GATE", priority: "High", note: "C programming, pointers & recursion" },
    { exam: "RBI", priority: "High", note: "OOP, Java & C++ fundamentals" },
    { exam: "TRE", priority: "High", note: "Core language & OOP concepts" },
  ],
  topics: attachStudyUnits(
    applyEnrichments(
      [...PROG_CONCEPTS_TOPICS, ...dsaProgMemoryTopics, dedicatedStringsTopic],
      ["algo-t-search-sort-strings"]
    )
  ),
};

export const catalogDataAnalyticsSubject: CoreCSSubject = {
  id: "core-cs-data-analytics",
  slug: "data-analytics",
  title: "Data Analytics (Python & R)",
  shortTitle: "Data Analytics",
  icon: "📊",
  color: "#14b8a6",
  gradient: "linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)",
  tagline:
    "Regex, slicing, data reshaping, DataFrames, dictionaries & sets, file management, classes & functions, data mining, lists, importing/exporting data, charts & graphs + statistics.",
  description:
    "Dedicated Python & R Data Analytics repository matching SEBI Brochure Topic #4 side-by-side.",
  examWeightage: "Phase I: 10%",
  phase1Weightage: "10%",
  phase2Weightage: "—",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "10% official Phase I Data Analytics (Python/R)" },
    { exam: "RBI", priority: "Moderate", note: "Analytics & stats basics" },
    { exam: "TRE", priority: "Moderate", note: "Python data structures" },
    { exam: "GATE", priority: "Low", note: "Minimal direct Python/R syntax" },
  ],
  topics: [
    ...PYTHON_R_TOPICS.map((t) => {
      if (t.id === "pyr-t-core") {
        const next = [...t.concepts];
        const allCoreExtras = [...PYR_CORE_EXTRA_CONCEPTS, ...PYR_CORE_EXTRA2_CONCEPTS];
        const insertAfter = (id: string, itemId: string) => {
          const item = allCoreExtras.find((c) => c.id === itemId);
          const idx = next.findIndex((c) => c.id === id);
          if (item && idx !== -1 && !next.some((c) => c.id === itemId)) {
            next.splice(idx + 1, 0, item);
          }
        };
        insertAfter("pyr-lists", "pyr-r-vectors-lists");
        insertAfter("pyr-dicts-sets", "pyr-sets");
        insertAfter("pyr-slicing", "pyr-r-indexing");
        insertAfter("pyr-regex", "pyr-regex-groups");
        insertAfter("pyr-classes-funcs", "pyr-oop-classes");
        return { ...t, concepts: next };
      }
      if (t.id === "pyr-t-analytics") {
        const next = [...t.concepts];
        const allAnalyticsExtras = [...PYR_ANALYTICS_EXTRA_CONCEPTS, ...PYR_ANALYTICS_EXTRA2_CONCEPTS];
        const insertAfter = (id: string, itemIds: string[]) => {
          const idx = next.findIndex((c) => c.id === id);
          if (idx === -1) return;
          const items = itemIds
            .filter((iid) => !next.some((c) => c.id === iid))
            .map((iid) => allAnalyticsExtras.find((c) => c.id === iid)!)
            .filter(Boolean);
          if (items.length > 0) next.splice(idx + 1, 0, ...items);
        };
        insertAfter("pyr-dataframes", ["pyr-r-dplyr", "pyr-df-groupby-merge", "pyr-df-missing-clean"]);
        insertAfter("pyr-reshaping", ["pyr-pivot-stack"]);
        insertAfter("pyr-io", ["pyr-io-sql-parquet"]);
        return { ...t, concepts: next };
      }
      if (t.id === "pyr-t-mining-viz") {
        const next = [...t.concepts];
        const allMiningExtras = [...PYR_MINING_VIZ_EXTRA_CONCEPTS, ...PYR_MINING_VIZ_EXTRA2_CONCEPTS];
        const insertAfter = (id: string, itemIds: string[]) => {
          const idx = next.findIndex((c) => c.id === id);
          if (idx === -1) return;
          const items = itemIds
            .filter((iid) => !next.some((c) => c.id === iid))
            .map((iid) => allMiningExtras.find((c) => c.id === iid)!)
            .filter(Boolean);
          if (items.length > 0) next.splice(idx + 1, 0, ...items);
        };
        insertAfter("pyr-data-mining", ["pyr-clustering-apriori", "pyr-eval-metrics"]);
        insertAfter("pyr-charts", ["pyr-charts-relational", "pyr-ggplot2"]);
        return { ...t, concepts: next };
      }
      return t;
    }),
    ...algoAnalyticsTopics,
  ],
};

export const catalogAlgorithmsSubject: CoreCSSubject = {
  id: "core-cs-algorithms",
  slug: "algorithms",
  title: "Algorithms",
  shortTitle: "Algorithms",
  icon: "🧠",
  color: "#8b5cf6",
  gradient: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
  tagline:
    "Sorting (In-Place, Stable, Adaptive + all 8 algorithms), searching, greedy, dynamic programming, backtracking, divide & conquer, MST, shortest paths, traversals & complexity.",
  description:
    "Dedicated Algorithms repository matching SEBI Brochure Topic #5 — includes standalone concept pages for In-Place vs Out-of-Place, Stable vs Unstable, Adaptive, Bubble, Selection, Insertion, Merge, Quick, Heap, Counting & Radix Sort.",
  examWeightage: "Phase I: 10% · Phase II: 30%",
  phase1Weightage: "10%",
  phase2Weightage: "30%",
  phaseAlignment: "Both",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "Phase I: 10% | Phase II: 30%" },
    { exam: "GATE", priority: "High", note: "Dedicated GATE Algorithms paper" },
    { exam: "RBI", priority: "High", note: "Sorting, searching & complexity" },
    { exam: "TRE", priority: "High", note: "Core algorithmic problem solving" },
  ],
  topics: attachStudyUnits(
    applyEnrichments(
      [
        dedicatedSortingTopic,
        searchOnlyTopic,
        ...ALGO_FOUNDATIONS_PARADIGMS_TOPICS.map((t) =>
          t.id === "algo-t-analysis"
            ? { ...t, moduleTitle: "Module 3 · Algorithm Design & Complexity Analysis" }
            : t.id === "algo-t-paradigms"
            ? { ...t, moduleTitle: "Module 4 · Problem-Solving Paradigms (Greedy, DP & Backtracking)" }
            : t
        ),
        ...algoOtherTopics,
      ],
      ["algo-t-search-sort-strings"]
    )
  ),
};

export const catalogCNSubject: CoreCSSubject = {
  id: "core-cs-computer-networks",
  slug: "computer-networks",
  title: "Networking",
  shortTitle: "Networking",
  icon: "🌐",
  color: "#0ea5e9",
  gradient: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
  tagline:
    "ISO/OSI stack, LAN technologies (Ethernet, Token Ring), TCP/UDP, IP, switches, gateways & routers, application protocols (DNS, SMTP, POP, FTP, HTTP) & firewalls.",
  description: "Dedicated Networking Concepts repository matching SEBI Brochure Topic #6.",
  examWeightage: "Phase I: 10%",
  phase1Weightage: "10%",
  phase2Weightage: "—",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "10% official Phase I Networking Concepts" },
    { exam: "GATE", priority: "High", note: "Dedicated GATE Computer Networks paper" },
    { exam: "RBI", priority: "High", note: "Protocols & networking devices" },
    { exam: "TRE", priority: "High", note: "OSI, TCP/IP & LAN technologies" },
  ],
  topics: applyEnrichments([
    ...CN_MODELS_LINK_NET_TOPICS,
    ...CN_ROUTING_TRANS_APP_TOPICS,
    ...CN_SEBI_GAPS_TOPICS,
  ]),
};

export const catalogCyberSecuritySubject: CoreCSSubject = {
  id: "core-cs-cyber-security",
  slug: "cyber-security",
  title: "Information & Cyber Security",
  shortTitle: "Cyber Security",
  icon: "🛡️",
  color: "#ef4444",
  gradient: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
  tagline:
    "Cyber attacks, software development security (SSDLC), network security, authentication, CIA triad, cryptography, PKI, network audit & systems audit.",
  description:
    "Dedicated Information & Cyber Security repository matching SEBI Brochure Topic #7.",
  examWeightage: "Phase I: 10%",
  phase1Weightage: "10%",
  phase2Weightage: "—",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "10% official Phase I Cyber Security" },
    { exam: "RBI", priority: "High", note: "Crypto, attacks & security audits" },
    { exam: "TRE", priority: "Moderate", note: "Cyber safety & cryptography" },
    { exam: "GATE", priority: "Low", note: "Light overlap via CN security" },
  ],
  topics: [
    ...SEC_ACCESS_CRYPTO_TOPICS,
    ...SEC_DEFENSE_ATTACKS_OPS_TOPICS,
    ...SEC_SEBI_GAPS_TOPICS,
  ],
};

export const catalogDataWarehousingSubject: CoreCSSubject = {
  id: "core-cs-data-warehousing",
  slug: "data-warehousing",
  title: "Data Warehouse",
  shortTitle: "Data Warehouse",
  icon: "🏢",
  color: "#d946ef",
  gradient: "linear-gradient(135deg, #c026d3 0%, #e879f9 100%)",
  tagline:
    "Data extraction, data cleaning, data transformation (SCD 0–6), data loading (ETL/ELT), metadata, data cube (OLAP), data mart & data models (Star, Snowflake, Galaxy).",
  description:
    "Dedicated Data Warehousing repository matching SEBI Brochure Topic #8 — kept completely separate from Database Concepts and SQL Queries.",
  examWeightage: "Phase I: 5%",
  phase1Weightage: "5%",
  phase2Weightage: "—",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "5% official Phase I Data Warehousing" },
    { exam: "RBI", priority: "Moderate", note: "OLAP vs OLTP & Star/Snowflake" },
    { exam: "TRE", priority: "Low", note: "Occasional warehousing basics" },
    { exam: "GATE", priority: "Low", note: "Outside core GATE syllabus" },
  ],
  topics: DATA_WAREHOUSING_TOPICS,
};

export const catalogShellProgrammingSubject: CoreCSSubject = {
  id: "core-cs-shell-programming",
  slug: "shell-programming",
  title: "Shell Programming",
  shortTitle: "Shell",
  icon: "💲",
  color: "#22c55e",
  gradient: "linear-gradient(135deg, #16a34a 0%, #4ade80 100%)",
  tagline:
    "Shell scripting basics, shell variables, script arguments, if statement, loops, functions/return codes, pipes, redirection, grep/sed/awk & basic UNIX commands.",
  description:
    "Dedicated Shell Programming repository matching SEBI Brochure Topic #9 — kept separate from Linux System Administration.",
  examWeightage: "Phase I: 5%",
  phase1Weightage: "5%",
  phase2Weightage: "—",
  phaseAlignment: "Phase I",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "5% official Phase I Shell Programming" },
    { exam: "RBI", priority: "Moderate", note: "UNIX commands & shell basics" },
    { exam: "TRE", priority: "Moderate", note: "Basic UNIX/shell MCQs" },
    { exam: "GATE", priority: "Low", note: "Not a separate GATE section" },
  ],
  topics: [...SHELL_PART1_TOPICS, ...SHELL_PART2_TOPICS].map((t) =>
    t.moduleTitle && /^\d+\.\s+/.test(t.moduleTitle)
      ? { ...t, moduleTitle: t.moduleTitle.replace(/^(\d+)\.\s+/, "Module $1 · ") }
      : t
  ),
};

export const catalogDSASubject: CoreCSSubject = {
  id: "core-cs-dsa",
  slug: "dsa",
  title: "Data Structures",
  shortTitle: "Data Structures",
  icon: "🧱",
  color: "#4f46e5",
  gradient: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
  tagline:
    "Arrays, linked lists, stacks, queues, circular queue, deque, priority queue, trees, BST, AVL, Red-Black, heaps, tries, graphs, hashing & Dynamic Programming.",
  description:
    "Dedicated Data Structures repository covering Phase II's 40% Data Structures weightage plus GATE/RBI/TRE — kept cleanly separate from Programming Concepts and Algorithms.",
  examWeightage: "Phase II: 40% (Data Structures)",
  phase1Weightage: "Via Algos / Prog",
  phase2Weightage: "40%",
  phaseAlignment: "Both",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "High", note: "40% explicit Phase II Data Structures!" },
    { exam: "GATE", priority: "High", note: "Dedicated Data Structures section" },
    { exam: "RBI", priority: "High", note: "Trees, stacks, queues, heaps & hashing" },
    { exam: "TRE", priority: "High", note: "Core CS exam pillar" },
  ],
  topics: attachStudyUnits(
    applyEnrichments([
      ...DSA_ARRAYS_TOPICS,
      ...DSA_LINKED_LISTS_TOPICS,
      ...DSA_STACK_TOPICS,
      ...DSA_QUEUE_TOPICS,
      ...DSA_TREES_TOPICS.map((t) => {
        if (t.id !== "dsa-t-trees") return t;
        const lvlIdx = t.concepts.findIndex((c) => c.id === "dsa-tree-level-order");
        if (lvlIdx === -1 || t.concepts.some((c) => c.id === "dsa-tree-pre-post-bst")) {
          return t;
        }
        const next = [...t.concepts];
        next.splice(lvlIdx + 1, 0, ...TREE_TRAVERSAL_SPLIT_CONCEPTS);
        return { ...t, concepts: next };
      }),
      ...DSA_GRAPHS_TOPICS,
      ...dsaOnlyHashingTopics,
      {
        id: "dsa-t-dp",
        title: "7. Dynamic Programming (DP)",
        moduleId: "dsa-mod-dp",
        moduleTitle: "Module 7 · Dynamic Programming",
        summary:
          "Overlapping subproblems, optimal substructure, memoization vs tabulation, 1D DP, 0/1 & Unbounded Knapsack, Coin Change, LCS, Edit Distance, LIS, 2D Grid DP, and Matrix Chain Multiplication.",
        concepts: [...DSA_DP_PART1_CONCEPTS, ...DSA_DP_PART2_CONCEPTS],
      },
    ])
  ),
};

export const catalogOSSubject: CoreCSSubject = {
  id: "core-cs-os",
  slug: "operating-systems",
  title: "Operating Systems",
  shortTitle: "Operating Systems",
  icon: "⚙️",
  color: "#10b981",
  gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  tagline:
    "Kernel architecture, processes, threads, CPU scheduling, synchronization, deadlocks, paging, virtual memory, file systems & disk scheduling.",
  description:
    "Standalone Operating Systems repository (duplicate shell module removed — canonical lives in Shell Programming).",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "GATE", priority: "High", note: "Dedicated GATE OS paper" },
    { exam: "RBI", priority: "High", note: "Scheduling, deadlocks & paging" },
    { exam: "TRE", priority: "High", note: "Core OS fundamentals" },
    { exam: "SEBI", priority: "Low", note: "Supporting background" },
  ],
  topics: [...OS_CORE_SCHED_TOPICS, ...osWithoutDuplicateShell],
};

export const catalogCOASubject: CoreCSSubject = {
  id: "core-cs-coa",
  slug: "coa",
  title: "Computer Organisation & Architecture (COA)",
  shortTitle: "COA",
  icon: "🖥️",
  color: "#f59e0b",
  gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
  tagline:
    "CPU organisation, ISA, addressing modes, ALU, control unit, cache memory mapping, pipelining, hazards & DMA.",
  description:
    "Standalone COA repository (number systems & digital logic live cleanly in Digital Logic Design).",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "GATE", priority: "High", note: "Dedicated GATE COA paper" },
    { exam: "TRE", priority: "High", note: "Cache, pipelining & addressing modes" },
    { exam: "RBI", priority: "Moderate", note: "Architecture fundamentals" },
    { exam: "SEBI", priority: "Low", note: "Supporting background" },
  ],
  topics: COA_CPU_MEM_PIPELINE_TOPICS,
};

export const catalogDigitalLogicSubject: CoreCSSubject = {
  id: "core-cs-digital-logic",
  slug: "digital-logic",
  title: "Digital Logic Design",
  shortTitle: "Digital Logic",
  icon: "🔌",
  color: "#fb923c",
  gradient: "linear-gradient(135deg, #ea580c 0%, #fb923c 100%)",
  tagline:
    "Number systems, signed binary & IEEE-754, Boolean algebra, logic gates, combinational & sequential circuits, flip-flops, registers & counters.",
  description: "Standalone Digital Logic Design repository.",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "GATE", priority: "High", note: "Dedicated GATE Digital Logic paper" },
    { exam: "TRE", priority: "High", note: "Gates, flip-flops & K-maps" },
    { exam: "RBI", priority: "Moderate", note: "Binary arithmetic & logic" },
    { exam: "SEBI", priority: "Low", note: "Indirect via bit operations" },
  ],
  topics: [...dldNumberTopics, ...dldLogicTopics],
};

export const catalogLinuxSubject: CoreCSSubject = {
  id: "core-cs-linux",
  slug: "linux",
  title: "Linux",
  shortTitle: "Linux",
  icon: "🐧",
  color: "#eab308",
  gradient: "linear-gradient(135deg, #ca8a04 0%, #facc15 100%)",
  tagline:
    "Linux architecture, FHS, permissions, users/groups, processes, memory, packages, systemd, logs, networking, disks/LVM, SSH, cron & troubleshooting.",
  description:
    "Standalone 18-topic Linux administration repository — kept completely separate from Shell Programming.",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "sebi-11",
  examRelevance: [
    { exam: "SEBI", priority: "Moderate", note: "Supporting ops context for Shell (5%)" },
    { exam: "RBI", priority: "Moderate", note: "Linux admin & permissions" },
    { exam: "TRE", priority: "Moderate", note: "Basic Linux commands" },
    { exam: "GATE", priority: "Low", note: "Not a separate GATE section" },
  ],
  topics: [...LINUX_PART1_TOPICS, ...LINUX_PART2_TOPICS],
};

export const catalogTOCSubject: CoreCSSubject = {
  id: "core-cs-toc",
  slug: "toc",
  title: "Theory of Computation (TOC)",
  shortTitle: "TOC",
  icon: "🔁",
  color: "#a855f7",
  gradient: "linear-gradient(135deg, #9333ea 0%, #c084fc 100%)",
  tagline:
    "DFA, NFA, regular expressions, Pumping Lemma, CFG, PDA, Turing machines, decidability, halting problem & Chomsky hierarchy.",
  description: "Standalone Theory of Computation repository (55 exam-pattern MCQs).",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "GATE", priority: "High", note: "Dedicated GATE TOC paper" },
    { exam: "TRE", priority: "Moderate", note: "Automata & grammars" },
    { exam: "SEBI", priority: "Low", note: "Light regex overlap" },
    { exam: "RBI", priority: "Low", note: "Rare conceptual questions" },
  ],
  topics: TOC_TOPICS,
};

export const catalogCompilerDesignSubject: CoreCSSubject = {
  id: "core-cs-compiler-design",
  slug: "compiler-design",
  title: "Compiler Design",
  shortTitle: "Compiler Design",
  icon: "🛠️",
  color: "#c084fc",
  gradient: "linear-gradient(135deg, #7e22ce 0%, #a855f7 100%)",
  tagline:
    "Compiler phases, lexical analysis, FIRST/FOLLOW, LL(1), LR/SLR/CLR/LALR parsing, SDT, three-address code, optimization & code generation.",
  description: "Standalone Compiler Design repository (50 exam-pattern MCQs).",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "GATE", priority: "High", note: "Dedicated GATE Compiler Design paper" },
    { exam: "TRE", priority: "Moderate", note: "Phases, parsing & optimization" },
    { exam: "SEBI", priority: "Low", note: "Supporting CS background" },
    { exam: "RBI", priority: "Low", note: "Rare conceptual questions" },
  ],
  topics: COMPILER_DESIGN_TOPICS,
};

export const catalogSoftwareEngSubject: CoreCSSubject = {
  id: "core-cs-software-engineering",
  slug: "software-engineering",
  title: "Software Engineering",
  shortTitle: "Software Engg",
  icon: "📐",
  color: "#06b6d4",
  gradient: "linear-gradient(135deg, #0891b2 0%, #22d3ee 100%)",
  tagline:
    "SDLC, Waterfall/Spiral/Agile/Scrum, requirements, cohesion/coupling, UML, testing/QA, maintenance & COCOMO.",
  description: "Standalone Software Engineering repository (50 exam-pattern MCQs).",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "RBI", priority: "High", note: "SDLC, Agile, testing & COCOMO" },
    { exam: "TRE", priority: "High", note: "Frequently tested in teacher exams" },
    { exam: "SEBI", priority: "Moderate", note: "Overlaps with SSDLC" },
    { exam: "GATE", priority: "Low", note: "Outside current GATE CS" },
  ],
  topics: SOFTWARE_ENG_TOPICS,
};

export const catalogDiscreteMathSubject: CoreCSSubject = {
  id: "core-cs-discrete-math",
  slug: "discrete-math",
  title: "Discrete & Engineering Mathematics",
  shortTitle: "Discrete Math",
  icon: "∑",
  color: "#64748b",
  gradient: "linear-gradient(135deg, #475569 0%, #94a3b8 100%)",
  tagline:
    "Set theory, relations, posets, logic, Boolean axioms, combinatorics, recurrences, graph theory, probability, linear algebra & numerical methods.",
  description: "Standalone Discrete & Engineering Mathematics repository (50 exam-pattern MCQs).",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "GATE", priority: "High", note: "High-weight GATE math section" },
    { exam: "TRE", priority: "Moderate", note: "Sets, logic, graphs & matrices" },
    { exam: "RBI", priority: "Low", note: "Basic stats/probability" },
    { exam: "SEBI", priority: "Low", note: "Supporting background" },
  ],
  topics: DISCRETE_MATH_TOPICS,
};

export const catalogCloudSubject: CoreCSSubject = {
  id: "core-cs-cloud",
  slug: "cloud",
  title: "Cloud Computing & Infrastructure",
  shortTitle: "Cloud Computing",
  icon: "☁️",
  color: "#0284c7",
  gradient: "linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)",
  tagline:
    "AWS/Azure/GCP, IaaS/PaaS/SaaS, virtualization, containers, VPC networking, IAM, HA/DR, CI/CD, IaC & Kubernetes.",
  description: "Standalone Cloud Computing & Infrastructure repository.",
  examWeightage: null,
  phaseAlignment: "Supporting",
  catalogGroup: "core-cs",
  examRelevance: [
    { exam: "RBI", priority: "Moderate", note: "Cloud deployment & security" },
    { exam: "SEBI", priority: "Moderate", note: "Cloud & DR context" },
    { exam: "TRE", priority: "Low", note: "Service model definitions" },
    { exam: "GATE", priority: "Low", note: "Outside core GATE CS" },
  ],
  topics: [
    ...CLOUD_FOUNDATIONS_TOPICS,
    ...CLOUD_INFRA_NET_DB_TOPICS,
    ...CLOUD_SECURITY_OPS_TOPICS,
  ],
};

export const catalogCoreCSSubjects: CoreCSSubject[] = [
  // Band 1: SEBI Grade A IT (Exact 11 requested order)
  catalogProgrammingConceptsSubject,
  catalogDSASubject,
  catalogAlgorithmsSubject,
  catalogDataAnalyticsSubject,
  catalogDatabaseConceptsSubject,
  catalogSQLQueriesSubject,
  catalogCNSubject,
  catalogCyberSecuritySubject,
  catalogDataWarehousingSubject,
  catalogLinuxSubject,
  catalogShellProgrammingSubject,
  // Band 2: Core CS Subjects (8 remaining standalone subjects)
  catalogOSSubject,
  catalogCOASubject,
  catalogDigitalLogicSubject,
  catalogTOCSubject,
  catalogCompilerDesignSubject,
  catalogSoftwareEngSubject,
  catalogDiscreteMathSubject,
  catalogCloudSubject,
].map(applyMcqUpgradesToSubject);
