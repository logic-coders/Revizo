import { Subject } from "@/types";
import { architecturePatternsCategory } from "./microservices/architecture-patterns";
import { communicationTracingCategory } from "./microservices/communication-tracing";
import { resilienceReliabilityCategory } from "./microservices/resilience-reliability";
import { kafkaCoreConceptsCategory } from "./kafka/core-concepts";
import { kafkaReliabilityOrderingCategory } from "./kafka/reliability-ordering";
import { kafkaOperationsPerformanceCategory } from "./kafka/operations-performance";

export const microservicesSubject: Subject = {
  id: "microservices",
  slug: "microservices",
  title: "Microservices",
  tagline: "Distributed systems patterns, resilience, communication, and event streaming",
  description: "Master distributed backend architecture: circuit breakers (Resilience4j), bulkhead isolation, distributed tracing with OpenTelemetry, REST vs gRPC vs Kafka trade-offs, idempotency patterns, and Kafka operations.",
  icon: "🔗",
  difficulty: "Intermediate to Advanced",
  totalQuestions: 17,
  color: "#3b82f6",
  gradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
  categories: [
    architecturePatternsCategory,
    communicationTracingCategory,
    resilienceReliabilityCategory,
    kafkaCoreConceptsCategory,
    kafkaReliabilityOrderingCategory,
    kafkaOperationsPerformanceCategory,
  ],
};

