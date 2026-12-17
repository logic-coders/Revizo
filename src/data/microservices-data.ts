import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import { architecturePatternsCategory } from "./microservices/architecture-patterns";
import { gatewayRoutingCategory } from "./microservices/gateway-routing";
import { communicationTracingCategory } from "./microservices/communication-tracing";
import { dataConsistencyCategory } from "./microservices/data-consistency";
import { securityIdentityCategory } from "./microservices/security-identity";
import { resilienceReliabilityCategory } from "./microservices/resilience-reliability";
import { cloudOpsCategory } from "./microservices/cloud-ops";
import {
  msCommunicationAdditions,
  msConsistencyKafkaObsOpsAdditions,
  msDiscoveryAndResilienceAdditions,
  msFundamentalsAdditions,
} from "./microservices/phase1-expansions";
import { enhanceMicroservicesCategories } from "./microservices/ms-topic-organizer";

function extractSubTopic(cat: Category, subTopicId: string): SubTopic {
  const found = cat.subTopics.find((st) => st.id === subTopicId);
  if (!found) {
    throw new Error(`Missing subTopic ${subTopicId} in ${cat.id}`);
  }
  return found;
}

// Reorganize 60 existing Microservices questions + 8 Phase I expansions into 9 structured Modules
// while preserving ALL question IDs cleanly and preventing duplicate assignments!

// Module 1: Microservices Fundamentals
const msModFundamentalsCat: Category = {
  id: "ms-mod-fundamentals-cat",
  title: "Architecture, SOA vs Microservices, DDD & Decomposition",
  icon: "🏛️",
  subTopics: [
    {
      ...extractSubTopic(architecturePatternsCategory, "microservices-fundamentals"),
      questions: [
        ...msFundamentalsAdditions,
        ...extractSubTopic(architecturePatternsCategory, "microservices-fundamentals").questions,
      ],
    },
    extractSubTopic(architecturePatternsCategory, "design-principles"),
  ],
};

// Module 2: Service Communication
const msModCommunicationCat: Category = {
  id: "ms-mod-communication-cat",
  title: "Sync vs Async Communication, Clients, gRPC & Contract Testing",
  icon: "📡",
  subTopics: [
    {
      ...extractSubTopic(communicationTracingCategory, "service-communication"),
      questions: [
        ...extractSubTopic(communicationTracingCategory, "service-communication").questions,
        ...msCommunicationAdditions,
      ],
    },
    extractSubTopic(gatewayRoutingCategory, "grpc-pod-patterns"),
  ],
};

// Module 3: Service Discovery & API Gateway
const msModDiscoveryGatewayCat: Category = {
  id: "ms-mod-gateway-cat",
  title: "Service Discovery (Eureka vs K8s), API Gateway & Load Balancing",
  icon: "🚪",
  subTopics: [
    {
      ...extractSubTopic(gatewayRoutingCategory, "discovery-routing"),
      questions: [
        ...extractSubTopic(gatewayRoutingCategory, "discovery-routing").questions,
        ...msDiscoveryAndResilienceAdditions.filter(
          (q) => q.id === "ms-phase1-discovery-internals"
        ),
      ],
    },
  ],
};

// Module 4: Resilience & Fault Tolerance
const msModResilienceCat: Category = {
  id: "ms-mod-resilience-cat",
  title: "Circuit Breakers, Bulkheads, Retries, Rate Limiting & Chaos",
  icon: "🛡️",
  subTopics: [
    {
      ...extractSubTopic(resilienceReliabilityCategory, "resilience-patterns"),
      questions: [
        ...extractSubTopic(resilienceReliabilityCategory, "resilience-patterns").questions,
        ...msDiscoveryAndResilienceAdditions.filter(
          (q) => q.id === "ms-phase1-resilience-bulkhead"
        ),
      ],
    },
    extractSubTopic(resilienceReliabilityCategory, "failure-handling"),
    extractSubTopic(resilienceReliabilityCategory, "resilience-scenarios"),
  ],
};

// Module 5: Distributed Transactions & Data Consistency
const msModConsistencyCat: Category = {
  id: "ms-mod-consistency-cat",
  title: "Database per Service, 2PC vs Saga, Outbox, Locks & CAP/PACELC",
  icon: "🔄",
  subTopics: [
    extractSubTopic(dataConsistencyCategory, "database-patterns"),
    {
      ...extractSubTopic(dataConsistencyCategory, "sagas-consistency"),
      questions: [
        ...extractSubTopic(dataConsistencyCategory, "sagas-consistency").questions,
        ...msConsistencyKafkaObsOpsAdditions.filter(
          (q) => q.id === "ms-phase1-saga-orchestration"
        ),
      ],
    },
  ],
};

// Module 6: Event-Driven Architecture & Kafka
const msModEventKafkaCat: Category = {
  id: "ms-mod-kafka-cat",
  title: "Kafka Internals, Ordering, Delivery Semantics, DLQ & Schema Registry",
  icon: "⚡",
  subTopics: [
    {
      ...extractSubTopic(communicationTracingCategory, "event-patterns"),
      questions: [
        ...msConsistencyKafkaObsOpsAdditions.filter(
          (q) => q.id === "ms-phase1-kafka-internals"
        ),
        ...extractSubTopic(communicationTracingCategory, "event-patterns").questions,
      ],
    },
  ],
};

// Module 8: Observability & Monitoring
const msModObservabilityCat: Category = {
  id: "ms-mod-observability-cat",
  title: "OpenTelemetry Tracing, Prometheus/Grafana Metrics & ELK Stack",
  icon: "🔭",
  subTopics: [
    {
      ...extractSubTopic(cloudOpsCategory, "distributed-tracing"),
      questions: [
        ...extractSubTopic(cloudOpsCategory, "distributed-tracing").questions,
        ...msConsistencyKafkaObsOpsAdditions.filter(
          (q) => q.id === "ms-phase1-prom-elk"
        ),
      ],
    },
  ],
};

// Module 9: Deployment & Production Ops
const msModDeployOpsCat: Category = {
  id: "ms-mod-deploy-ops-cat",
  title: "Docker Multi-Stage, Kubernetes Probes/HPA, Config & Rollouts",
  icon: "☸️",
  subTopics: [
    {
      ...extractSubTopic(cloudOpsCategory, "config-deployments"),
      questions: [
        ...extractSubTopic(cloudOpsCategory, "config-deployments").questions,
        ...msConsistencyKafkaObsOpsAdditions.filter(
          (q) => q.id === "ms-phase1-docker-k8s-hpa"
        ),
      ],
    },
  ],
};

export const microservicesModules: SubjectModule[] = [
  {
    id: "ms-module-fundamentals",
    title: "Microservices Fundamentals",
    description:
      "Monolith vs Modular Monolith vs SOA vs Microservices, when NOT to distribute, DDD Bounded Contexts, 12-Factor & Strangler Fig",
    icon: "🏛️",
    categories: [msModFundamentalsCat],
  },
  {
    id: "ms-module-communication",
    title: "Service Communication",
    description:
      "Sync vs Async, RestClient/WebClient/OpenFeign, gRPC & Protobuf, Connection Pooling, Timeout Budgeting & Contract Testing",
    icon: "📡",
    categories: [msModCommunicationCat],
  },
  {
    id: "ms-module-discovery-gateway",
    title: "Service Discovery & API Gateway",
    description:
      "Client-Side (Eureka) vs Server-Side (K8s DNS), Self-Preservation, Spring Cloud Gateway, API Versioning & Edge Rate Limiting",
    icon: "🚪",
    categories: [msModDiscoveryGatewayCat],
  },
  {
    id: "ms-module-resilience",
    title: "Resilience & Fault Tolerance",
    description:
      "Resilience4j Sliding Windows, Semaphore vs ThreadPool Bulkheads, Aspect Ordering, Exponential Backoff + Jitter, Load Shedding & Chaos",
    icon: "🛡️",
    categories: [msModResilienceCat],
  },
  {
    id: "ms-module-consistency",
    title: "Distributed Transactions & Data Consistency",
    description:
      "Database per Service, CAP/PACELC, Why Avoid 2PC, Saga Choreography vs Orchestration, Semantic Locks, Outbox + CDC & Redis Fencing",
    icon: "🔄",
    categories: [msModConsistencyCat],
  },
  {
    id: "ms-module-kafka",
    title: "Event-Driven Architecture & Kafka",
    description:
      "Kafka Partitions, ISR Durability, Consumer Rebalancing, At-Least-Once vs Exactly-Once (EOS), DLQ, Event Ordering & Schema Registry",
    icon: "⚡",
    categories: [msModEventKafkaCat],
  },
  {
    id: "ms-module-security",
    title: "Microservices Security",
    description:
      "Edge vs Downstream Auth, JWT Token Relay, OAuth2 M2M Client Credentials, Zero-Trust mTLS & Dynamic Vault Secrets",
    icon: "🔐",
    categories: [securityIdentityCategory],
  },
  {
    id: "ms-module-observability",
    title: "Observability & Monitoring",
    description:
      "Correlation IDs, OpenTelemetry TraceContext, Prometheus + Grafana RED/USE Histograms & Structured ELK Centralized Logging",
    icon: "🔭",
    categories: [msModObservabilityCat],
  },
  {
    id: "ms-module-deployment",
    title: "Deployment & Production Ops",
    description:
      "Docker Distroless Multi-Stage Builds, Kubernetes Probes/HPA/KEDA, Centralized Config & Rolling vs Blue-Green vs Canary Rollouts",
    icon: "☸️",
    categories: [msModDeployOpsCat],
  },
];

const categories: Category[] = enhanceMicroservicesCategories(
  microservicesModules.flatMap((m) => m.categories)
);

const enhancedMicroservicesModules: SubjectModule[] = microservicesModules.map((m) => ({
  ...m,
  categories: enhanceMicroservicesCategories(m.categories),
}));

const totalQuestions = categories.reduce(
  (sum, cat) =>
    sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const microservicesSubject: Subject = {
  id: "microservices",
  slug: "microservices",
  title: "Microservices",
  tagline:
    "9 Modules: Decomposition, HTTP/gRPC Clients, Gateway, Resilience4j, Sagas, Kafka EOS, mTLS, OTel & K8s Ops",
  description:
    "Comprehensive distributed microservices architecture organized into 9 structured modules: DDD Bounded Contexts, RestClient/WebClient/gRPC, Eureka vs K8s DNS, Resilience4j Bulkheads, 2PC vs Sagas & Semantic Locks, Kafka ISR & Schema Registry, OAuth2/mTLS, Prometheus/ELK/OTel & Canary Kubernetes Operations.",
  icon: "🔗",
  difficulty: "Intermediate to Advanced",
  totalQuestions,
  color: "#06b6d4",
  gradient: "linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)",
  modules: enhancedMicroservicesModules,
  categories,
};
