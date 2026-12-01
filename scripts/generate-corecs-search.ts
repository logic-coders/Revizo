import fs from "fs";
import path from "path";
import { coreCSSubjects } from "../src/data/core-cs";
import type { SearchableItem } from "../src/types";

const items: SearchableItem[] = [];

for (const subject of coreCSSubjects) {
  for (const topic of subject.topics) {
    const moduleTitle = topic.moduleTitle || topic.title;
    for (const concept of topic.concepts) {
      items.push({
        type: "core-cs-concept",
        subjectSlug: subject.slug,
        subjectTitle: subject.shortTitle,
        categoryId: topic.moduleId || topic.id,
        categoryTitle: moduleTitle,
        subTopicId: topic.id,
        subTopicTitle: topic.title,
        questionId: concept.id,
        questionText: concept.title,
        difficulty: concept.difficulty,
        href: `/core-cs/${subject.slug}/${topic.id}/${concept.id}/`,
        text: `${subject.shortTitle} ${moduleTitle} ${topic.title} ${concept.subtopic || ""} ${concept.title} ${(concept.syllabusTags || []).join(" ")}`.trim(),
      });
    }
  }
}

const outPath = path.join(process.cwd(), "public", "core-cs-search.json");
fs.writeFileSync(outPath, JSON.stringify(items), "utf-8");
console.log(`Generated ${items.length} Core CS search items -> ${outPath}`);
