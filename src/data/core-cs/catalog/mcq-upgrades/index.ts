import type { CoreCSSubject, CoreCSTopic, CoreCSRevisionQuestion } from "@/types/core-cs";
import type { McqUpgrade } from "./types";
import { DSA_ARRAYS_EXPANSIONS } from "../dsa-mcq-expansions/arrays-exp";
import { DSA_LINKED_LISTS_EXPANSIONS } from "../dsa-mcq-expansions/linked-lists-exp";
import { DSA_STACK_QUEUE_EXPANSIONS } from "../dsa-mcq-expansions/stack-queue-exp";
import { DSA_TREES_1_EXPANSIONS } from "../dsa-mcq-expansions/trees-1-exp";
import { DSA_TREES_2_EXPANSIONS } from "../dsa-mcq-expansions/trees-2-exp";
import { DSA_GRAPHS_HASHING_EXPANSIONS } from "../dsa-mcq-expansions/graphs-hashing-exp";
import { ALGO_DA_MCQ_EXPANSIONS } from "../python-r-subtopics-part2";
import { DBMS_PART1_EXPANSIONS } from "../dbms-mcq-expansions/dbms-part1-exp";
import { DBMS_PART2_EXPANSIONS } from "../dbms-mcq-expansions/dbms-part2-exp";
import { DBMS_PART3_EXPANSIONS } from "../dbms-mcq-expansions/dbms-part3-exp";
import { DBMS_PART4_EXPANSIONS } from "../dbms-mcq-expansions/dbms-part4-exp";
import { SQL_CORE_EXPANSIONS } from "../sql-mcq-expansions/sql-core-exp";
import { SQL_GROUP_JOIN_EXPANSIONS } from "../sql-mcq-expansions/sql-group-join-exp";
import { SQL_SUBQ_CTE_EXPANSIONS } from "../sql-mcq-expansions/sql-subq-cte-exp";
import { SQL_WINDOWS_EXPANSIONS } from "../sql-mcq-expansions/sql-windows-exp";
import { SQL_VIEWS_PROC_TRIG_EXPANSIONS } from "../sql-mcq-expansions/sql-views-proc-trig-exp";
import { MCQ_UPGRADES_PROG_ALGO_DA } from "./prog-algo-da";
import { MCQ_UPGRADES_DSA_1 } from "./dsa-1";
import { MCQ_UPGRADES_DSA_2 } from "./dsa-2";
import { MCQ_UPGRADES_DSA_3 } from "./dsa-3";
import { MCQ_UPGRADES_DBMS_1 } from "./dbms-1";
import { MCQ_UPGRADES_DBMS_2 } from "./dbms-2";
import { MCQ_UPGRADES_SQL_1 } from "./sql-1";
import { MCQ_UPGRADES_SQL_2 } from "./sql-2";
import { MCQ_UPGRADES_CN } from "./cn";
import { MCQ_UPGRADES_SEC } from "./sec";
import { MCQ_UPGRADES_OS } from "./os";
import { MCQ_UPGRADES_COA_DLD } from "./coa-dld";
import { MCQ_UPGRADES_CLOUD } from "./cloud";

export const ALL_MCQ_UPGRADES: Record<string, McqUpgrade> = {
  ...MCQ_UPGRADES_PROG_ALGO_DA,
  ...MCQ_UPGRADES_DSA_1,
  ...MCQ_UPGRADES_DSA_2,
  ...MCQ_UPGRADES_DSA_3,
  ...MCQ_UPGRADES_DBMS_1,
  ...MCQ_UPGRADES_DBMS_2,
  ...MCQ_UPGRADES_SQL_1,
  ...MCQ_UPGRADES_SQL_2,
  ...MCQ_UPGRADES_CN,
  ...MCQ_UPGRADES_SEC,
  ...MCQ_UPGRADES_OS,
  ...MCQ_UPGRADES_COA_DLD,
  ...MCQ_UPGRADES_CLOUD,
};

export const DSA_MCQ_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  ...DSA_ARRAYS_EXPANSIONS,
  ...DSA_LINKED_LISTS_EXPANSIONS,
  ...DSA_STACK_QUEUE_EXPANSIONS,
  ...DSA_TREES_1_EXPANSIONS,
  ...DSA_TREES_2_EXPANSIONS,
  ...DSA_GRAPHS_HASHING_EXPANSIONS,
  ...ALGO_DA_MCQ_EXPANSIONS,
  ...DBMS_PART1_EXPANSIONS,
  ...DBMS_PART2_EXPANSIONS,
  ...DBMS_PART3_EXPANSIONS,
  ...DBMS_PART4_EXPANSIONS,
  ...SQL_CORE_EXPANSIONS,
  ...SQL_GROUP_JOIN_EXPANSIONS,
  ...SQL_SUBQ_CTE_EXPANSIONS,
  ...SQL_WINDOWS_EXPANSIONS,
  ...SQL_VIEWS_PROC_TRIG_EXPANSIONS,
};

export function applyMcqUpgradesToTopics(topics: CoreCSTopic[]): CoreCSTopic[] {
  return topics.map((t) => ({
    ...t,
    concepts: t.concepts.map((c) => {
      const upgraded = c.quickRevision.map((q) => {
        if (Array.isArray(q.options) && q.options.length >= 2 && typeof q.correctOptionIndex === "number") {
          return q;
        }
        const up = ALL_MCQ_UPGRADES[q.id];
        if (!up) return q;
        return {
          ...q,
          options: up.options,
          correctOptionIndex: up.correctOptionIndex,
          ...(up.optionExplanations ? { optionExplanations: up.optionExplanations } : {}),
        };
      });
      const extra = DSA_MCQ_EXPANSIONS[c.id] ?? [];
      return {
        ...c,
        quickRevision: extra.length > 0 ? [...upgraded, ...extra] : upgraded,
      };
    }),
  }));
}

export function applyMcqUpgradesToSubject(subject: CoreCSSubject): CoreCSSubject {
  return {
    ...subject,
    topics: applyMcqUpgradesToTopics(subject.topics),
  };
}
