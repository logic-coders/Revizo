import { Subject } from "@/types";
import { kafkaCoreConceptsCategory } from "./kafka/core-concepts";
import { kafkaReliabilityOrderingCategory } from "./kafka/reliability-ordering";
import { kafkaOperationsPerformanceCategory } from "./kafka/operations-performance";

export const kafkaSubject: Subject = {
  id: "kafka",
  slug: "kafka",
  title: "Apache Kafka",
  tagline: "Event streaming architecture, partition mechanics, ordering guarantees, and cluster operations",
  description: "Master enterprise Kafka architectures: consumer groups, partition assignment, duplicate deduplication, message ordering guarantees, consumer lag troubleshooting, and dead letter topic patterns.",
  icon: "🛡️",
  difficulty: "Intermediate to Advanced",
  totalQuestions: 8,
  color: "#e11d48",
  gradient: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
  categories: [
    kafkaCoreConceptsCategory,
    kafkaReliabilityOrderingCategory,
    kafkaOperationsPerformanceCategory,
  ],
};

