import { Category } from "@/types";
import { normalizeTopicTitle } from "@/lib/topic-title";
import { microservicesVisualDiagrams } from "./ms-visuals";

const MS_TOPIC_TITLE_OVERRIDES: Record<string, string> = {
  "ms-phase1-soa-vs-ms": "Monolith vs Modular Monolith vs SOA vs Microservices",
  "ms-arch-1": "Architecture Selection Guide: Monolith vs Modular Monolith vs Microservices",
  "ms-arch-7": "Domain-Driven Design (DDD) Bounded Contexts & Decomposition",
  "ms-arch-4": "Strangler Fig Pattern & Incremental Migration",
  "ms-arch-8": "Microservices Anti-Patterns (Distributed Monolith, Chatty RPC, Shared DB)",
  "ms-arch-9": "12-Factor App Principles for Cloud-Native Microservices",
  "ms-com-1": "Synchronous (REST / gRPC) vs Asynchronous (Kafka) Communication",
  "ms-phase1-sync-clients": "Spring HTTP Clients: RestClient (@HttpExchange) vs WebClient vs OpenFeign",
  "ms-arch-3": "API Gateway & Backend-for-Frontend (BFF) Pattern",
  "ms-arch-5": "Service Discovery: Client-Side (Eureka) vs Server-Side (Kubernetes DNS)",
  "ms-arch-6": "Service Mesh (Istio / Envoy) vs API Gateway",
  "ms-arch-2": "Circuit Breaker Pattern (Resilience4j) & Cascading Failure Prevention",
  "ms-res-4": "Timeouts, Exponential Backoff & Jitter (Stopping Retry Storms)",
  "ms-res-5": "Distributed Rate Limiting (Token Bucket, Sliding Window & Redis)",
  "ms-res-2": "Idempotency Keys & Exactly-Once Business Operations",
  "ms-data-1": "Database-per-Service Pattern & Cross-Service Queries",
  "ms-data-2": "Two-Phase Commit (2PC) vs Saga Pattern (Choreography & Orchestration)",
  "ms-data-3": "Transactional Outbox Pattern & Debezium CDC",
  "ms-data-4": "CQRS & Event Sourcing Architecture",
  "ms-data-6": "CAP & PACELC Theorems in Microservices",
  "ms-com-4": "API & Schema Evolution (Expand-and-Contract Pattern)",
  "ms-ops-cicd-github-actions": "Microservices Git Workflow & CI/CD Pipeline (GitHub Actions)",
  "ms-phase1-docker-k8s-hpa": "Docker Multi-Stage Layered Images & Kubernetes HPA / KEDA",
  "ms-ops-6": "Microservices Testing Pyramid (Unit, Testcontainers, Contract Tests)",
  "ms-com-3": "End-to-End Distributed Tracing & Tail-Based Sampling",
  "ms-data-10": "Saga Isolation & Semantic Locks (Preventing Dirty Reads & Lost Updates)",
  "ms-modern-gateway-mesh": "Kubernetes Gateway API & Istio Ambient Mesh (vs ingress-nginx)",
  "ms-modern-virtual-threads": "Java 25 Virtual Threads & Spring Boot 4.0 (vs WebFlux)",
  "ms-modern-ai-gateway": "AI / LLM Gateway & Agentic Microservices in Production",
};

export function enhanceMicroservicesCategories(categories: Category[]): Category[] {
  return categories.map((cat) => ({
    ...cat,
    subTopics: cat.subTopics.map((st) => ({
      ...st,
      questions: st.questions.map((q) => ({
        ...q,
        question: normalizeTopicTitle(q.question, MS_TOPIC_TITLE_OVERRIDES, q.id),
        questionType: q.questionType || "Concept",
        answer: {
          ...q.answer,
          visualDiagrams: q.answer.visualDiagrams || microservicesVisualDiagrams[q.id],
        },
      })),
    })),
  }));
}
