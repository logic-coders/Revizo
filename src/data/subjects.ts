import { Subject, SubjectModule } from "@/types";
import { javaSubject } from "./java-data";
import { springBootSubject } from "./springboot-data";
import { microservicesSubject } from "./microservices-data";
import { systemDesignSubject } from "./systemdesign-data";
import { sqlSubject } from "./sql-data";
import { kafkaSubject } from "./kafka-data";
import { aiMlSubject } from "./aiml-data";
import { pythonSubject } from "./python-data";
import { redisSubject } from "./redis-data";
import { applyCompanySourceTags } from "./company-interviews/source-tags";

export const subjects: Subject[] = applyCompanySourceTags([
  javaSubject,
  springBootSubject,
  microservicesSubject,
  systemDesignSubject,
  sqlSubject,
  kafkaSubject,
  aiMlSubject,
  pythonSubject,
  redisSubject,
]);

const LEGACY_SUBJECT_ALIASES: Record<string, string> = {
  "java-core": "java",
  "java-8": "java",
  "java-17": "java",
};

export function getSubjectModules(subject: Subject): SubjectModule[] {
  if (subject.modules && subject.modules.length > 0) {
    return subject.modules;
  }
  return [
    {
      id: `${subject.slug}-module`,
      title: subject.title,
      categories: subject.categories,
    },
  ];
}

export function getSubjectBySlug(slug: string): Subject | undefined {
  const canonicalSlug = LEGACY_SUBJECT_ALIASES[slug] ?? slug;
  return subjects.find((s) => s.slug === canonicalSlug);
}

export function getCanonicalSubjectSlugs(): string[] {
  return subjects.map((s) => s.slug);
}

export function getAllSubjectSlugs(): string[] {
  return Array.from(new Set([...subjects.map((s) => s.slug), ...Object.keys(LEGACY_SUBJECT_ALIASES)]));
}

export function getSearchableItems(): import("@/types").SearchableItem[] {
  const items: import("@/types").SearchableItem[] = [];
  for (const subject of subjects) {
    const modules = getSubjectModules(subject);
    for (const mod of modules) {
      for (const category of mod.categories) {
        for (const subTopic of category.subTopics) {
          items.push({
            type: "subtopic",
            subjectSlug: subject.slug,
            subjectTitle: subject.title,
            moduleId: mod.id,
            moduleTitle: mod.title,
            categoryId: category.id,
            categoryTitle: category.title,
            subTopicId: subTopic.id,
            subTopicTitle: subTopic.title,
            questionId: subTopic.questions[0]?.id,
            text: `${subject.title} ${mod.title} ${category.title} ${subTopic.title}`,
          });
          for (const question of subTopic.questions) {
            items.push({
              type: "question",
              subjectSlug: subject.slug,
              subjectTitle: subject.title,
              moduleId: mod.id,
              moduleTitle: mod.title,
              categoryId: category.id,
              categoryTitle: category.title,
              subTopicId: subTopic.id,
              subTopicTitle: subTopic.title,
              questionId: question.id,
              questionText: question.question,
              difficulty: question.difficulty,
              text: `${subject.title} ${mod.title} ${category.title} ${subTopic.title} ${question.question}`,
            });
          }
        }
      }
    }
  }
  return items;
}
