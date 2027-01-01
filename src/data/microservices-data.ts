import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import { architecturePatternsCategory } from "./microservices/architecture-patterns";
import { gatewayRoutingCategory } from "./microservices/gateway-routing";
import { communicationTracingCategory } from "./microservices/communication-tracing";
import { dataConsistencyCategory } from "./microservices/data-consistency";
import { securityIdentityCategory } from "./microservices/security-identity";
import { resilienceReliabilityCategory } from "./microservices/resilience-reliability";
import { cloudOpsCategory } from "./microservices/cloud-ops";
import { ecommerceReferenceCategory } from "./microservices/ecommerce-reference";
import {
  msCommunicationAdditions,
  msConsistencyKafkaObsOpsAdditions,
  msDiscoveryAndResilienceAdditions,
  msFundamentalsAdditions,
} from "./microservices/phase1-expansions";
import {
  msAiGatewayAgenticQuestion,
  msGatewayMesh2027Question,
  msVirtualThreadsSpring4Question,
} from "./microservices/modern-2027-trends";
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
  icon: "",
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
  icon: "",
  subTopics: [
    {
      ...extractSubTopic(communicationTracingCategory, "service-communication"),
      questions: [
        ...extractSubTopic(communicationTracingCategory, "service-communication").questions,
        ...msCommunicationAdditions,
        msVirtualThreadsSpring4Question,
      ],
    },
    extractSubTopic(gatewayRoutingCategory, "grpc-pod-patterns"),
  ],
};

// Module 3: Service Discovery & API Gateway
const msModDiscoveryGatewayCat: Category = {
  id: "ms-mod-gateway-cat",
  title: "Service Discovery, API Gateway, Gateway API, Ambient Mesh & AI Gateway",
  icon: "",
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
    {
      id: "modern-gateway-mesh-ai",
      title: "Gateway API, Ambient Mesh & AI Gateway (2026–2027)",
      questions: [msGatewayMesh2027Question, msAiGatewayAgenticQuestion],
    },
  ],
};

// Module 4: Resilience & Fault Tolerance
const msModResilienceCat: Category = {
  id: "ms-mod-resilience-cat",
  title: "Circuit Breakers, Bulkheads, Retries, Rate Limiting & Chaos",
  icon: "",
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
  icon: "",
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
  icon: "",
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
  icon: "",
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
  icon: "",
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
    id: "ms-module-ecommerce",
    title: "ShopKart 5-Service Reference (Start Here)",
    description:
      "One real e-commerce system (User, Cart, Order, Inventory, Payment) with production Java code, failure cases, recovery & tracing",
    icon: "",
    categories: [ecommerceReferenceCategory],
  },
  {
    id: "ms-module-fundamentals",
    title: "Microservices Fundamentals",
    description:
      "Monolith vs Modular Monolith vs SOA vs Microservices, when NOT to distribute, DDD Bounded Contexts, 12-Factor & Strangler Fig",
    icon: "",
    categories: [msModFundamentalsCat],
  },
  {
    id: "ms-module-communication",
    title: "Service Communication",
    description:
      "Sync vs Async, RestClient/WebClient/OpenFeign, Java 25 Virtual Threads + Spring Boot 4.0, gRPC & Contract Testing",
    icon: "",
    categories: [msModCommunicationCat],
  },
  {
    id: "ms-module-discovery-gateway",
    title: "Service Discovery & API Gateway",
    description:
      "Eureka vs K8s DNS, API Gateway, K8s Gateway API (HTTPRoute/GRPCRoute), Istio Ambient Mesh & AI / LLM Gateway",
    icon: "",
    categories: [msModDiscoveryGatewayCat],
  },
  {
    id: "ms-module-resilience",
    title: "Resilience & Fault Tolerance",
    description:
      "Resilience4j Sliding Windows, Semaphore vs ThreadPool Bulkheads, Aspect Ordering, Exponential Backoff + Jitter, Load Shedding & Chaos",
    icon: "",
    categories: [msModResilienceCat],
  },
  {
    id: "ms-module-consistency",
    title: "Distributed Transactions & Data Consistency",
    description:
      "Database per Service, CAP/PACELC, Why Avoid 2PC, Saga Choreography vs Orchestration, Semantic Locks, Outbox + CDC & Redis Fencing",
    icon: "",
    categories: [msModConsistencyCat],
  },
  {
    id: "ms-module-kafka",
    title: "Event-Driven Architecture & Kafka",
    description:
      "Kafka Partitions, ISR Durability, Consumer Rebalancing, At-Least-Once vs Exactly-Once (EOS), DLQ, Event Ordering & Schema Registry",
    icon: "",
    categories: [msModEventKafkaCat],
  },
  {
    id: "ms-module-security",
    title: "Microservices Security",
    description:
      "Edge vs Downstream Auth, JWT Token Relay, OAuth2 M2M Client Credentials, Zero-Trust mTLS & Dynamic Vault Secrets",
    icon: "",
    categories: [securityIdentityCategory],
  },
  {
    id: "ms-module-observability",
    title: "Observability & Monitoring",
    description:
      "Correlation IDs, OpenTelemetry TraceContext, Prometheus + Grafana RED/USE Histograms & Structured ELK Centralized Logging",
    icon: "",
    categories: [msModObservabilityCat],
  },
  {
    id: "ms-module-deployment",
    title: "Deployment & Production Ops",
    description:
      "Docker Distroless Multi-Stage Builds, Kubernetes Probes/HPA/KEDA, Centralized Config & Rolling vs Blue-Green vs Canary Rollouts",
    icon: "",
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
    "10 Modules: 5-Service E-Commerce, Java 25 / Spring Boot 4, K8s Gateway API, Ambient Mesh, AI Gateway, Kafka 4.0 KRaft, Sagas & OTel",
  description:
    "Comprehensive distributed microservices architecture organized into 10 structured modules — starting with one unified 5-service e-commerce checkout (User, Cart, Order, Inventory, Payment) covering real production Java code and API failure recovery, followed by DDD, Java 25 Virtual Threads + Spring Boot 4.0, gRPC, Kubernetes Gateway API, Istio Ambient Mesh, AI / LLM Gateway, Resilience4j, Sagas, Kafka 4.0 KRaft, OAuth2/mTLS, OTel & Canary K8s Ops.",
  icon: "🔗",
  difficulty: "Intermediate to Advanced",
  totalQuestions,
  color: "#06b6d4",
  gradient: "linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)",
  modules: enhancedMicroservicesModules,
  categories,
};
