import type { CoreCSSubject, CoreCSTopic } from "@/types/core-cs";
import type { McqUpgrade } from "./types";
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

export function applyMcqUpgradesToTopics(topics: CoreCSTopic[]): CoreCSTopic[] {
  return topics.map((t) => ({
    ...t,
    concepts: t.concepts.map((c) => ({
      ...c,
      quickRevision: c.quickRevision.map((q) => {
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
      }),
    })),
  }));
}

export function applyMcqUpgradesToSubject(subject: CoreCSSubject): CoreCSSubject {
  return {
    ...subject,
    topics: applyMcqUpgradesToTopics(subject.topics),
  };
}
