import {
  CoreCSSubject,
  CoreCSTopic,
  CoreCSConcept,
  CoreCSNavModule,
  CoreCSSubjectMeta,
  CoreCSConceptLink,
  CoreCSLandingSearchItem,
  CoreCSSubjectCardSummary,
} from "@/types/core-cs";
import { EXAM_SYLLABUS_WEIGHTAGE } from "./syllabus";
import { catalogCoreCSSubjects } from "./catalog";
import {
  SEBI_UNIFIED_SUBJECTS,
  SEBI_WEIGHTAGE_MATRIX,
  SebiRelevanceLevel,
  SebiWeightageRow,
} from "./sebi-unified-syllabus";

export { EXAM_SYLLABUS_WEIGHTAGE };

export const coreCSSubjects: CoreCSSubject[] = catalogCoreCSSubjects;

const LEGACY_CORE_CS_ALIASES: Record<string, string> = {
  dbms: "database-concepts",
  sql: "sql-queries",
  "database-data-systems": "database-concepts",
  "programming-dsa": "programming-concepts",
  "python-r-analytics": "data-analytics",
  "computer-systems": "operating-systems",
  "operating-systems-coa": "operating-systems",
  "linux-unix-shell": "shell-programming",
  "toc-compiler-design": "toc",
};

export function getCoreCSSubjectBySlug(slug: string): CoreCSSubject | undefined {
  const canonical = LEGACY_CORE_CS_ALIASES[slug] ?? slug;
  return coreCSSubjects.find((s) => s.slug === canonical);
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

function getConceptQuestionCount(c: CoreCSConcept): number {
  if (!c.studyUnits?.length) return c.quickRevision.length;
  const ids = new Set<string>();
  for (const q of c.quickRevision) ids.add(q.id);
  for (const u of c.studyUnits) ids.add(u.mcq.id);
  return ids.size;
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
        totalRevisionQuestions += getConceptQuestionCount(c);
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
    phase1Weightage: subject.phase1Weightage,
    phase2Weightage: subject.phase2Weightage,
    examRelevance: subject.examRelevance,
    catalogGroup: subject.catalogGroup || "sebi-11",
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
      mod = {
        id: modId,
        title: modTitle,
        sectionId: topic.sectionId,
        sectionTitle: topic.sectionTitle,
        topics: [],
      };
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
        revisionCount: getConceptQuestionCount(c),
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
        revisionCount += getConceptQuestionCount(c);
      }
    }
    const sectionIds = new Set(navMods.map((m) => m.sectionId).filter(Boolean));
    return {
      ...toSubjectMeta(s),
      sectionCount: sectionIds.size,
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
          revisionCount: getConceptQuestionCount(c),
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

export interface SebiResolvedConceptRef {
  conceptId: string;
  conceptTitle: string;
  subjectSlug: string;
  subjectShortTitle: string;
  topicSlug: string;
  topicTitle: string;
  difficulty: string;
  readMins: number;
  revisionCount: number;
}

export interface SebiResolvedSection {
  id: string;
  code: string;
  title: string;
  phase1Relevance: SebiRelevanceLevel;
  phase2Relevance: SebiRelevanceLevel;
  phase1Weight: string;
  phase2Weight: string;
  focusNote: string;
  concepts: SebiResolvedConceptRef[];
}

export interface SebiResolvedSubject {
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
  sections: SebiResolvedSection[];
}

export interface SebiUnifiedHubProps {
  weightageMatrix: SebiWeightageRow[];
  subjects: SebiResolvedSubject[];
  totalUniqueConcepts: number;
  totalChecks: number;
  missingConceptIds: string[];
}

export function getSebiUnifiedHubProps(): SebiUnifiedHubProps {
  const fullMap = new Map<string, SebiResolvedConceptRef>();
  for (const s of coreCSSubjects) {
    for (const t of s.topics) {
      for (const c of t.concepts) {
        fullMap.set(c.id, {
          conceptId: c.id,
          conceptTitle: c.title,
          subjectSlug: s.slug,
          subjectShortTitle: s.shortTitle,
          topicSlug: t.id,
          topicTitle: t.title,
          difficulty: c.difficulty,
          readMins: c.estimatedReadMins,
          revisionCount: getConceptQuestionCount(c),
        });
      }
    }
  }

  const missingConceptIds: string[] = [];
  const uniqueIds = new Set<string>();
  let totalChecks = 0;

  const subjects: SebiResolvedSubject[] = SEBI_UNIFIED_SUBJECTS.map((subj) => ({
    id: subj.id,
    number: subj.number,
    title: subj.title,
    shortTitle: subj.shortTitle,
    icon: subj.icon,
    color: subj.color,
    canonicalSlug: subj.canonicalSlug,
    phase1Summary: subj.phase1Summary,
    phase2Summary: subj.phase2Summary,
    description: subj.description,
    sections: subj.sections.map((sec) => {
      const concepts: SebiResolvedConceptRef[] = [];
      for (const cid of sec.conceptIds) {
        const ref = fullMap.get(cid);
        if (!ref) {
          missingConceptIds.push(cid);
          continue;
        }
        concepts.push(ref);
        if (!uniqueIds.has(cid)) {
          uniqueIds.add(cid);
          totalChecks += ref.revisionCount;
        }
      }
      return {
        id: sec.id,
        code: sec.code,
        title: sec.title,
        phase1Relevance: sec.phase1Relevance,
        phase2Relevance: sec.phase2Relevance,
        phase1Weight: sec.phase1Weight,
        phase2Weight: sec.phase2Weight,
        focusNote: sec.focusNote,
        concepts,
      };
    }),
  }));

  return {
    weightageMatrix: SEBI_WEIGHTAGE_MATRIX,
    subjects,
    totalUniqueConcepts: uniqueIds.size,
    totalChecks,
    missingConceptIds,
  };
}
