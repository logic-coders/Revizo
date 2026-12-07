import { Category, Subject, SubjectModule } from "@/types";
import { sqlTop10Category } from "./sql/top-10-questions";
import { sqlFundamentalsCategory } from "./sql/fundamentals";
import { sqlJoinsAggregationsCategory } from "./sql/joins-aggregations";
import { sqlWindowFunctionsCategory } from "./sql/window-functions";
import { sqlPerformanceIndexingCategory } from "./sql/performance-indexing";
import { sqlTransactionsSchemaCategory } from "./sql/transactions-schema";
import {
  sqlModelingAdditions,
  sqlPerformanceSchemaAdditions,
} from "./sql/phase2-expansions";
import { sqlVisualFlows } from "./sql/visual-flows";

// Deduplicate sql-joins-matrix (already present in sqlTop10Category under sql-q3-joins-matrix)
const cleanedJoinsAggregationsCategory: Category = {
  ...sqlJoinsAggregationsCategory,
  subTopics: [
    ...sqlJoinsAggregationsCategory.subTopics.map((st) =>
      st.id === "sql-joins"
        ? {
            ...st,
            questions: st.questions.filter((q) => q.id !== "sql-joins-matrix"),
          }
        : st
    ),
    {
      id: "sql-modeling-normalization",
      title: "Database Normalization (1NF–BCNF) & Denormalization",
      questions: sqlModelingAdditions.filter((q) => q.id === "sql-phase2-1"),
    },
  ],
};

const cleanedWindowCategory: Category = {
  ...sqlWindowFunctionsCategory,
  subTopics: [
    ...sqlWindowFunctionsCategory.subTopics.map((st) =>
      st.id === "sql-window-advanced"
        ? {
            ...st,
            questions: [
              ...st.questions,
              ...sqlPerformanceSchemaAdditions.filter(
                (q) => q.id === "sql-phase2-5"
              ),
            ],
          }
        : st
    ),
  ],
};

const cleanedPerformanceCategory: Category = {
  ...sqlPerformanceIndexingCategory,
  subTopics: [
    ...sqlPerformanceIndexingCategory.subTopics,
    {
      id: "sql-partitioning-partial-indexes",
      title: "Table Partitioning, Partial Indexes & SQL Injection Defense",
      questions: sqlPerformanceSchemaAdditions.filter((q) =>
        ["sql-phase2-3", "sql-phase2-4"].includes(q.id)
      ),
    },
  ],
};

const cleanedTransactionsCategory: Category = {
  ...sqlTransactionsSchemaCategory,
  subTopics: [
    ...sqlTransactionsSchemaCategory.subTopics,
    {
      id: "sql-views-matviews-procs",
      title: "Views, Materialized Views, Stored Procedures & Triggers",
      questions: sqlModelingAdditions.filter((q) => q.id === "sql-phase2-2"),
    },
  ],
};

export const sqlModules: SubjectModule[] = [
  {
    id: "sql-mod-top10",
    title: "Top 10 Most Asked SQL Questions",
    description:
      "Nth Highest Salary, WHERE vs HAVING, Joins Matrix, DELETE/TRUNCATE/DROP, RANK vs DENSE_RANK, Duplicates, Clustered Indexes, UNION, LAG/LEAD & ACID Isolation",
    icon: "🔥",
    categories: [sqlTop10Category],
  },
  {
    id: "sql-mod-fundamentals",
    title: "SQL Execution & Fundamentals",
    description:
      "Logical Query Processing Order, Keys & Constraints, Three-Valued NULL Logic, NOT IN vs NOT EXISTS & Data Types",
    icon: "📐",
    categories: [sqlFundamentalsCategory],
  },
  {
    id: "sql-mod-joins-modeling",
    title: "Joins, Aggregations & Data Modeling",
    description:
      "Self Joins, Physical Join Algorithms (Hash/Merge/Nested Loop), Semi/Anti Joins, ROLLUP/CUBE, LATERAL, Normalization (1NF–BCNF) & Denormalization",
    icon: "🔗",
    categories: [cleanedJoinsAggregationsCategory],
  },
  {
    id: "sql-mod-windows",
    title: "Window Functions & Analytical Coding",
    description:
      "Running Totals, Window Frames (ROWS vs RANGE), Top-N per Group, Islands & Gaps Streaks, Rolling Retention Cohorts & Pivoting",
    icon: "📊",
    categories: [cleanedWindowCategory],
  },
  {
    id: "sql-mod-performance",
    title: "Indexing, Partitioning & Query Tuning",
    description:
      "B-Tree Leftmost Prefix, SARGable Queries, Covering Indexes, GIN/GiST/BRIN, EXPLAIN ANALYZE, Partial Indexes & Declarative Table Partitioning",
    icon: "⚡",
    categories: [cleanedPerformanceCategory],
  },
  {
    id: "sql-mod-tx-views",
    title: "Transactions, MVCC, Locking & Database Objects",
    description:
      "WAL & ACID, Optimistic vs Pessimistic Locking, Deadlocks, SKIP LOCKED Queues, CTEs vs Temp Tables & Materialized Views",
    icon: "🗄️",
    categories: [cleanedTransactionsCategory],
  },
];

const categories: Category[] = sqlModules.flatMap((m) => m.categories);

categories.forEach((cat) =>
  cat.subTopics.forEach((st) =>
    st.questions.forEach((q) => {
      if (!q.answer.flowDiagram && sqlVisualFlows[q.id]) {
        q.answer.flowDiagram = sqlVisualFlows[q.id];
      }
    })
  )
);

const totalQuestions = categories.reduce(
  (sum, cat) =>
    sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const sqlSubject: Subject = {
  id: "sql",
  slug: "sql",
  title: "SQL",
  tagline:
    "6 Modules: Top 10 Must-Knows, Execution Order, Joins, Window Functions, B-Tree Tuning, Partitioning & MVCC",
  description:
    "Master the complete SQL interview stack across 6 structured modules — from Nth highest salary, Islands & Gaps streaks, and B-Tree leftmost-prefix indexing to PostgreSQL partitioning, Materialized Views, MVCC, and ACID locking.",
  icon: "🗄️",
  difficulty: "Beginner to Advanced",
  totalQuestions,
  color: "#336791",
  gradient: "linear-gradient(135deg, #336791 0%, #205081 50%, #00758f 100%)",
  modules: sqlModules,
  categories,
};
