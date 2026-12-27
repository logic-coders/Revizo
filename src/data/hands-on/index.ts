import { HandsOnLab } from "@/types";
import { JAVA_LABS_PART1 } from "./java-labs-part1";
import { JAVA_LABS_PART2 } from "./java-labs-part2";
import { MICROSERVICES_LABS, SPRING_BOOT_LABS } from "./spring-micro-labs";
import {
  KAFKA_LABS,
  PYTHON_LABS,
  REDIS_LABS,
  SQL_LABS,
} from "./data-ops-labs";
import { AIML_LABS } from "./aiml-labs";
import { SYSTEM_DESIGN_LABS_PART1 } from "./systemdesign-labs-part1";
import { SYSTEM_DESIGN_LABS_PART2 } from "./systemdesign-labs-part2";

export const HANDS_ON_LABS_BY_SUBJECT: Record<string, Record<string, HandsOnLab>> = {
  java: { ...JAVA_LABS_PART1, ...JAVA_LABS_PART2 },
  "spring-boot": SPRING_BOOT_LABS,
  microservices: MICROSERVICES_LABS,
  sql: SQL_LABS,
  kafka: KAFKA_LABS,
  redis: REDIS_LABS,
  python: PYTHON_LABS,
  "ai-ml": AIML_LABS,
  "system-design": { ...SYSTEM_DESIGN_LABS_PART1, ...SYSTEM_DESIGN_LABS_PART2 },
};

export function getHandsOnLab(
  subjectSlug: string,
  subTopicId: string
): HandsOnLab | undefined {
  return HANDS_ON_LABS_BY_SUBJECT[subjectSlug]?.[subTopicId];
}
