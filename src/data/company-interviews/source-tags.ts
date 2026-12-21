import { Subject } from "@/types";

/**
 * Centralized mapping from existing Question ID -> company interview source tags.
 * Keeps existing subject data files clean and avoids duplicating question content.
 */
export const QUESTION_SOURCE_TAGS: Record<string, string[]> = {
  // Core Java (Deloitte Q1–Q6)
  "jc-col-1": ["Deloitte Interview"],
  "java-17-c-coll-2": ["Deloitte Interview"],
  "jc-core-3": ["Deloitte Interview"],
  "java-oop-6": ["Deloitte Interview"],
  "jc-jvm-1": ["Deloitte Interview"],
  "j8-async-1": ["Deloitte Interview"],

  // Spring Boot (Deloitte Q7–Q13)
  "sb-auto-how-it-works": ["Deloitte Interview"],
  "sb-bean-lifecycle": ["Deloitte Interview"],
  "sb-transactional-self-invocation": ["Deloitte Interview"],
  "sb-primary-qualifier": ["Deloitte Interview"],
  "sb-filter-vs-interceptor": ["Deloitte Interview"],
  "sb-jwt-authentication-flow": ["Deloitte Interview"],
  "sb-hikaricp-connection-pool": ["Deloitte Interview"],

  // Microservices (Deloitte Q14–Q18)
  "ms-res-1": ["Deloitte Interview"],
  "ms-arch-2": ["Deloitte Interview"],
  "ms-data-2": ["Deloitte Interview"],
  "ms-res-2": ["Deloitte Interview"],
  "sb-kafka-idempotent-consumer": ["Deloitte Interview"],

  // SQL & Hibernate (Deloitte Q19–Q21)
  "sb-n-plus-1-problem": ["Deloitte Interview"],
  "sb-optimistic-vs-pessimistic-locking": ["Deloitte Interview"],
  "sql-sargable-queries": ["Deloitte Interview"],

  // Coding Questions — Java 8 Streams (Deloitte Q22–Q24)
  "j8-code-3": ["Deloitte Interview"],
  "j8-code-5": ["Deloitte Interview"],
  "j8-code-9": ["Deloitte Interview"],

  // Scenario-Based Questions (Deloitte Q25–Q27)
  "ms-data-7": ["Deloitte Interview"],
  "sb-memory-cpu-troubleshooting": ["Deloitte Interview"],
  "kf-phase2-4": ["Deloitte Interview"],
};

export function applyCompanySourceTags(subjects: Subject[]): Subject[] {
  const tagQuestion = (q: Subject["categories"][number]["subTopics"][number]["questions"][number]) => {
    const tags = QUESTION_SOURCE_TAGS[q.id];
    if (!tags || tags.length === 0) return q;
    const merged = Array.from(new Set([...(q.sourceTags ?? []), ...tags]));
    return { ...q, sourceTags: merged };
  };

  return subjects.map((subject) => ({
    ...subject,
    categories: subject.categories.map((cat) => ({
      ...cat,
      subTopics: cat.subTopics.map((st) => ({
        ...st,
        questions: st.questions.map(tagQuestion),
      })),
    })),
    modules: subject.modules?.map((mod) => ({
      ...mod,
      categories: mod.categories.map((cat) => ({
        ...cat,
        subTopics: cat.subTopics.map((st) => ({
          ...st,
          questions: st.questions.map(tagQuestion),
        })),
      })),
    })),
  }));
}
