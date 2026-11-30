import {
  CoreCSSubject,
  CoreCSTopic,
  CoreCSConcept,
  CoreCSRevisionQuestion,
  CoreCSVisualDiagram,
  CoreCSInteractiveType,
  CoreCSNavModule,
  CoreCSSubjectMeta,
  CoreCSConceptLink,
  CoreCSLandingSearchItem,
  CoreCSSubjectCardSummary,
} from "@/types/core-cs";
import { EXAM_SYLLABUS_WEIGHTAGE } from "./syllabus";
import { dsaSubject } from "./dsa";
import { algorithmsSubject } from "./algorithms";
import { osSubject } from "./os";
import { coaSubject } from "./coa";
import { cnSubject } from "./cn";
import { dbmsSubject } from "./dbms";
import { cyberSecuritySubject } from "./cyber-security";
import { SYSTEMS_EXTRA_REVISION_QS, SYSTEMS_EXTRA_TOPICS_CONCEPTS } from "./enrich-systems";
import { DATA_SEC_EXTRA_REVISION_QS, DATA_SEC_EXTRA_TOPICS_CONCEPTS } from "./enrich-data-sec";
import { DSA_VISUALS } from "./visuals-dsa";
import { ALGO_VISUALS } from "./visuals-algo";
import { OS_COA_VISUALS } from "./visuals-os-coa";
import { CN_DBMS_SEC_VISUALS } from "./visuals-cn-dbms-sec";
import { ALL_WORKED_EXAMPLES } from "./worked-examples-all";

export { EXAM_SYLLABUS_WEIGHTAGE };

const ALL_EXTRA_QS: Record<string, CoreCSRevisionQuestion[]> = {
  ...SYSTEMS_EXTRA_REVISION_QS,
  ...DATA_SEC_EXTRA_REVISION_QS,
};

const ALL_EXTRA_TOPICS: Record<string, { newTopics?: CoreCSTopic[] }> = {
  ...SYSTEMS_EXTRA_TOPICS_CONCEPTS,
  ...DATA_SEC_EXTRA_TOPICS_CONCEPTS,
};

const ALL_VISUALS: Record<
  string,
  { visual: CoreCSVisualDiagram; extraVisuals?: CoreCSVisualDiagram[]; interactiveType?: CoreCSInteractiveType }
> = {
  ...DSA_VISUALS,
  ...ALGO_VISUALS,
  ...OS_COA_VISUALS,
  ...CN_DBMS_SEC_VISUALS,
};

function enrichSubject(subject: CoreCSSubject): CoreCSSubject {
  const extraTopics = ALL_EXTRA_TOPICS[subject.slug]?.newTopics ?? [];
  const mergedTopics: CoreCSTopic[] = [...subject.topics, ...extraTopics].map((topic) => ({
    ...topic,
    concepts: topic.concepts.map((concept) => {
      const extraQs = ALL_EXTRA_QS[concept.id];
      const vis = ALL_VISUALS[concept.id];
      const workedExample = ALL_WORKED_EXAMPLES[concept.id];
      return {
        ...concept,
        ...(workedExample ? { workedExample } : {}),
        ...(vis
          ? {
              visual: vis.visual,
              ...(vis.extraVisuals ? { extraVisuals: vis.extraVisuals } : {}),
              interactiveType: vis.interactiveType ?? concept.interactiveType,
            }
          : {}),
        ...(extraQs && extraQs.length > 0
          ? { quickRevision: [...concept.quickRevision, ...extraQs] }
          : {}),
      };
    }),
  }));

  return {
    ...subject,
    topics: mergedTopics,
  };
}

export const coreCSSubjects: CoreCSSubject[] = [
  enrichSubject(dsaSubject),
  enrichSubject(algorithmsSubject),
  enrichSubject(osSubject),
  enrichSubject(coaSubject),
  enrichSubject(cnSubject),
  enrichSubject(dbmsSubject),
  enrichSubject(cyberSecuritySubject),
];

export function getCoreCSSubjectBySlug(slug: string): CoreCSSubject | undefined {
  return coreCSSubjects.find((s) => s.slug === slug);
}

export function getAllCoreCSSubjectSlugs(): string[] {
  return coreCSSubjects.map((s) => s.slug);
}

export interface CoreCSConceptRouteParam {
  subjectSlug: string;
  topicSlug: string;
  conceptId: string;
}

export function getAllCoreCSConceptPaths(): CoreCSConceptRouteParam[] {
  const paths: CoreCSConceptRouteParam[] = [];
  for (const subject of coreCSSubjects) {
    for (const topic of subject.topics) {
      for (const concept of topic.concepts) {
        paths.push({
          subjectSlug: subject.slug,
          topicSlug: topic.id,
          conceptId: concept.id,
        });
      }
    }
  }
  return paths;
}

export function getFlatConceptsForSubject(subject: CoreCSSubject): {
  topic: CoreCSTopic;
  concept: CoreCSConcept;
  flatIndex: number;
}[] {
  const list: { topic: CoreCSTopic; concept: CoreCSConcept; flatIndex: number }[] = [];
  for (const topic of subject.topics) {
    for (const concept of topic.concepts) {
      list.push({ topic, concept, flatIndex: list.length });
    }
  }
  return list;
}

export function getCoreCSStats() {
  const totalSubjects = coreCSSubjects.length;
  const moduleIds = new Set<string>();
  let totalTopics = 0;
  let totalConcepts = 0;
  let totalRevisionQuestions = 0;

  for (const s of coreCSSubjects) {
    totalTopics += s.topics.length;
    for (const t of s.topics) {
      moduleIds.add(`${s.slug}:${t.moduleId || t.id}`);
      totalConcepts += t.concepts.length;
      for (const c of t.concepts) {
        totalRevisionQuestions += c.quickRevision.length;
      }
    }
  }
  return {
    totalSubjects,
    totalModules: moduleIds.size,
    totalTopics,
    totalConcepts,
    totalRevisionQuestions,
  };
}

function toSubjectMeta(subject: CoreCSSubject): CoreCSSubjectMeta {
  return {
    id: subject.id,
    slug: subject.slug,
    title: subject.title,
    shortTitle: subject.shortTitle,
    icon: subject.icon,
    color: subject.color,
    gradient: subject.gradient,
    tagline: subject.tagline,
    description: subject.description,
    examWeightage: subject.examWeightage,
  };
}

export function getNavModulesForSubject(subject: CoreCSSubject): CoreCSNavModule[] {
  const modules: CoreCSNavModule[] = [];
  const modMap = new Map<string, CoreCSNavModule>();

  for (const topic of subject.topics) {
    const modId = topic.moduleId || `mod-${topic.id}`;
    const modTitle = topic.moduleTitle || topic.title;
    let mod = modMap.get(modId);
    if (!mod) {
      mod = { id: modId, title: modTitle, topics: [] };
      modMap.set(modId, mod);
      modules.push(mod);
    }
    mod.topics.push({
      id: topic.id,
      title: topic.title,
      moduleId: modId,
      moduleTitle: modTitle,
      summary: topic.summary,
      concepts: topic.concepts.map((c) => ({
        id: c.id,
        title: c.title,
        difficulty: c.difficulty,
        estimatedReadMins: c.estimatedReadMins,
        subtopic: c.subtopic,
        revisionCount: c.quickRevision.length,
        syllabusTags: c.syllabusTags,
      })),
    });
  }
  return modules;
}

export function getCoreCSLandingProps() {
  const stats = getCoreCSStats();
  const subjects: CoreCSSubjectCardSummary[] = coreCSSubjects.map((s) => {
    const navMods = getNavModulesForSubject(s);
    const conceptRefs: { topicId: string; conceptId: string }[] = [];
    let revisionCount = 0;
    for (const t of s.topics) {
      for (const c of t.concepts) {
        conceptRefs.push({ topicId: t.id, conceptId: c.id });
        revisionCount += c.quickRevision.length;
      }
    }
    return {
      ...toSubjectMeta(s),
      moduleCount: navMods.length,
      topicCount: s.topics.length,
      conceptCount: conceptRefs.length,
      revisionCount,
      conceptRefs,
    };
  });

  const searchItems: CoreCSLandingSearchItem[] = [];
  for (const s of coreCSSubjects) {
    for (const t of s.topics) {
      const modTitle = t.moduleTitle || t.title;
      for (const c of t.concepts) {
        searchItems.push({
          subjectSlug: s.slug,
          subjectTitle: s.shortTitle,
          subjectColor: s.color,
          moduleTitle: modTitle,
          topicId: t.id,
          topicTitle: t.title,
          subtopic: c.subtopic,
          conceptId: c.id,
          conceptTitle: c.title,
          difficulty: c.difficulty,
          readMins: c.estimatedReadMins,
          revisionCount: c.quickRevision.length,
          syllabusTags: c.syllabusTags || [],
        });
      }
    }
  }

  return {
    stats,
    subjects,
    searchItems,
  };
}

export function getCoreCSSubjectPageProps(slug: string) {
  const subject = getCoreCSSubjectBySlug(slug);
  if (!subject) return null;
  return {
    subject: toSubjectMeta(subject),
    modules: getNavModulesForSubject(subject),
  };
}

let cachedConceptLookup: Map<string, CoreCSConceptLink> | null = null;
function getConceptLookupMap(): Map<string, CoreCSConceptLink> {
  if (cachedConceptLookup) return cachedConceptLookup;
  const map = new Map<string, CoreCSConceptLink>();
  for (const s of coreCSSubjects) {
    for (const t of s.topics) {
      const modTitle = t.moduleTitle || t.title;
      for (const c of t.concepts) {
        map.set(c.id, {
          subjectSlug: s.slug,
          subjectShortTitle: s.shortTitle,
          topicSlug: t.id,
          topicTitle: t.title,
          moduleTitle: modTitle,
          conceptId: c.id,
          conceptTitle: c.title,
          difficulty: c.difficulty,
        });
      }
    }
  }
  cachedConceptLookup = map;
  return map;
}

export function getCoreCSConceptPageProps(
  subjectSlug: string,
  topicSlug: string,
  conceptId: string
) {
  const subject = getCoreCSSubjectBySlug(subjectSlug);
  if (!subject) return null;
  const flat = getFlatConceptsForSubject(subject);
  const currentIdx = flat.findIndex(
    (e) => e.topic.id === topicSlug && e.concept.id === conceptId
  );
  const resolvedIdx = currentIdx >= 0 ? currentIdx : 0;
  const current = flat[resolvedIdx];
  if (!current) return null;

  const makeLink = (idx: number): CoreCSConceptLink | null => {
    const entry = flat[idx];
    if (!entry) return null;
    return {
      subjectSlug: subject.slug,
      subjectShortTitle: subject.shortTitle,
      topicSlug: entry.topic.id,
      topicTitle: entry.topic.title,
      moduleTitle: entry.topic.moduleTitle || entry.topic.title,
      conceptId: entry.concept.id,
      conceptTitle: entry.concept.title,
      difficulty: entry.concept.difficulty,
    };
  };

  const lookup = getConceptLookupMap();
  const explicitRelated = (current.concept.relatedConceptIds || [])
    .map((id) => lookup.get(id))
    .filter((x): x is CoreCSConceptLink => Boolean(x));

  // Auto-fill up to 4 neighboring/related links if explicit relatedConceptIds are omitted
  const relatedMap = new Map<string, CoreCSConceptLink>();
  for (const link of explicitRelated) {
    if (link.conceptId !== current.concept.id) relatedMap.set(link.conceptId, link);
  }
  for (const sibling of current.topic.concepts) {
    if (relatedMap.size >= 4) break;
    if (sibling.id !== current.concept.id && !relatedMap.has(sibling.id)) {
      const link = lookup.get(sibling.id);
      if (link) relatedMap.set(sibling.id, link);
    }
  }

  return {
    subject: toSubjectMeta(subject),
    modules: getNavModulesForSubject(subject),
    activeModuleId: current.topic.moduleId || `mod-${current.topic.id}`,
    activeModuleTitle: current.topic.moduleTitle || current.topic.title,
    activeTopicId: current.topic.id,
    activeTopicTitle: current.topic.title,
    concept: current.concept,
    conceptIndexInTopic: current.topic.concepts.findIndex((c) => c.id === current.concept.id),
    topicConceptIds: current.topic.concepts.map((c) => c.id),
    flatIndex: current.flatIndex,
    totalSubjectConcepts: flat.length,
    prevConcept: makeLink(resolvedIdx - 1),
    nextConcept: makeLink(resolvedIdx + 1),
    relatedConcepts: Array.from(relatedMap.values()),
  };
}
