import type {
  DSACodingProblem,
  DSADashboardStats,
  DSAModuleMeta,
  DSAProblemSummary,
  DSATopicMeta,
} from "@/types/dsa";
import { DSA_MODULES } from "./manifest";
import { ALL_DSA_PROBLEMS } from "./batches";
import { VERIFIED_DSA_LINKS } from "./verified-links";

export { DSA_MODULES };

const problemsById = new Map<string, DSACodingProblem>(
  ALL_DSA_PROBLEMS.map((p) => [p.id, p])
);

function buildOrderedProblems(): DSACodingProblem[] {
  const ordered: DSACodingProblem[] = [];
  const seen = new Set<string>();

  for (const mod of DSA_MODULES) {
    for (const topic of mod.topics) {
      for (const pid of topic.problemIds) {
        const problem = problemsById.get(pid);
        if (problem && !seen.has(problem.id)) {
          ordered.push(problem);
          seen.add(problem.id);
        }
      }
    }
  }

  for (const problem of ALL_DSA_PROBLEMS) {
    if (!seen.has(problem.id)) {
      ordered.push(problem);
      seen.add(problem.id);
    }
  }

  // Normalize sequential numbering (1..N) starting from Step 1: Sorting
  return ordered.map((p, idx) => ({
    ...p,
    sequenceNumber: idx + 1,
  }));
}

const ORDERED_DSA_PROBLEMS: DSACodingProblem[] = buildOrderedProblems();

export function getAllDSAProblems(): DSACodingProblem[] {
  return ORDERED_DSA_PROBLEMS;
}

function resolveVerifiedLinks(p: DSACodingProblem): {
  leetcodeUrl?: string;
  gfgUrl?: string;
} {
  const verified = VERIFIED_DSA_LINKS[p.id];
  if (verified) return verified;
  return {
    leetcodeUrl: p.source.leetcodeUrl,
    gfgUrl: p.source.gfgUrl,
  };
}

export function toDSAProblemSummary(p: DSACodingProblem): DSAProblemSummary {
  const links = resolveVerifiedLinks(p);
  return {
    id: p.id,
    sequenceNumber: p.sequenceNumber,
    title: p.title,
    difficulty: p.difficulty,
    moduleSlug: p.moduleSlug,
    moduleTitle: p.moduleTitle,
    topicId: p.topicId,
    topicTitle: p.topicTitle,
    leetcodeUrl: links.leetcodeUrl,
    gfgUrl: links.gfgUrl,
    patternTags: p.patternTags,
  };
}

const ORDERED_SUMMARIES: DSAProblemSummary[] = ORDERED_DSA_PROBLEMS.map(toDSAProblemSummary);
const SUMMARY_BY_ID = new Map<string, DSAProblemSummary>(
  ORDERED_SUMMARIES.map((s) => [s.id, s])
);

export function getDSAProblemSummaries(): DSAProblemSummary[] {
  return ORDERED_SUMMARIES;
}

export function getDSAStats(): DSADashboardStats {
  const problems = ORDERED_DSA_PROBLEMS;
  return {
    totalModules: DSA_MODULES.length,
    totalTopics: DSA_MODULES.reduce((acc, m) => acc + m.topics.length, 0),
    totalProblems: problems.length,
    basicCount: problems.filter((p) => p.difficulty === "Basic").length,
    coreCount: problems.filter((p) => p.difficulty === "Core").length,
    proCount: problems.filter((p) => p.difficulty === "Pro").length,
    unspecifiedCount: problems.filter((p) => p.difficulty === "Unspecified").length,
  };
}

export function getDSADashboardProps(): {
  stats: DSADashboardStats;
  modules: DSAModuleMeta[];
  summaries: DSAProblemSummary[];
} {
  return {
    stats: getDSAStats(),
    modules: DSA_MODULES,
    summaries: ORDERED_SUMMARIES,
  };
}

export function getAllDSAPaths(): { topicId: string; questionId: string }[] {
  return ORDERED_DSA_PROBLEMS.map((p) => ({
    topicId: p.topicId,
    questionId: p.id,
  }));
}

export interface DSAWorkspaceProps {
  problem: DSACodingProblem;
  modules: DSAModuleMeta[];
  summaries: DSAProblemSummary[];
  activeModule: DSAModuleMeta;
  activeTopic: DSATopicMeta;
  flatIndex: number;
  indexInTopic: number;
  topicProblemIds: string[];
  prevSummary: DSAProblemSummary | null;
  nextSummary: DSAProblemSummary | null;
  relatedSummaries: DSAProblemSummary[];
}

export function getDSAWorkspaceProps(
  topicId: string,
  questionId: string
): DSAWorkspaceProps | null {
  const idx = ORDERED_DSA_PROBLEMS.findIndex(
    (p) => p.id === questionId && (p.topicId === topicId || !topicId)
  );
  const problem =
    idx >= 0 ? ORDERED_DSA_PROBLEMS[idx] : problemsById.get(questionId);
  if (!problem) return null;

  const flatIndex = ORDERED_DSA_PROBLEMS.findIndex((p) => p.id === problem.id);
  const activeModule =
    DSA_MODULES.find((m) => m.slug === problem.moduleSlug) ?? DSA_MODULES[0];
  const activeTopic =
    activeModule.topics.find((t) => t.id === problem.topicId) ??
    activeModule.topics[0];

  const topicProblems = ORDERED_DSA_PROBLEMS.filter(
    (p) => p.topicId === problem.topicId
  );
  const indexInTopic = Math.max(
    0,
    topicProblems.findIndex((p) => p.id === problem.id)
  );

  const prevSummary = flatIndex > 0 ? ORDERED_SUMMARIES[flatIndex - 1] : null;
  const nextSummary =
    flatIndex >= 0 && flatIndex < ORDERED_SUMMARIES.length - 1
      ? ORDERED_SUMMARIES[flatIndex + 1]
      : null;

  const relatedSummaries = problem.takeaways.relatedProblemIds
    .map((id) => SUMMARY_BY_ID.get(id))
    .filter((s): s is DSAProblemSummary => Boolean(s && s.id !== problem.id));

  const verified = resolveVerifiedLinks(problem);
  const problemWithVerifiedLinks: DSACodingProblem = {
    ...problem,
    source: {
      leetcodeUrl: verified.leetcodeUrl,
      gfgUrl: verified.gfgUrl,
    },
  };

  return {
    problem: problemWithVerifiedLinks,
    modules: DSA_MODULES,
    summaries: ORDERED_SUMMARIES,
    activeModule,
    activeTopic,
    flatIndex,
    indexInTopic,
    topicProblemIds: topicProblems.map((p) => p.id),
    prevSummary,
    nextSummary,
    relatedSummaries,
  };
}

export function getDSASearchItems(): import("@/types").SearchableItem[] {
  const items: import("@/types").SearchableItem[] = [];
  for (const mod of DSA_MODULES) {
    for (const topic of mod.topics) {
      const firstId = topic.problemIds.find((pid) => problemsById.has(pid));
      if (firstId) {
        items.push({
          type: "subtopic",
          subjectSlug: "dsa",
          subjectTitle: "DSA (Striver A2Z)",
          categoryId: mod.slug,
          categoryTitle: mod.title,
          subTopicId: topic.id,
          subTopicTitle: topic.title,
          questionId: firstId,
          href: `/subjects/dsa/${topic.id}/${firstId}/`,
          text: `DSA Striver A2Z ${mod.title} ${topic.title}`,
        });
      }
      for (const pid of topic.problemIds) {
        const p = problemsById.get(pid);
        if (!p) continue;
        items.push({
          type: "question",
          subjectSlug: "dsa",
          subjectTitle: "DSA (Striver A2Z)",
          categoryId: mod.slug,
          categoryTitle: mod.title,
          subTopicId: topic.id,
          subTopicTitle: topic.title,
          questionId: p.id,
          questionText: p.title,
          difficulty: p.difficulty,
          href: `/subjects/dsa/${topic.id}/${p.id}/`,
          text: `DSA Striver A2Z ${mod.title} ${topic.title} ${p.title} ${p.patternTags.join(" ")}`,
        });
      }
    }
  }
  return items;
}
