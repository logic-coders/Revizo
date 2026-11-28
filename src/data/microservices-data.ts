import { Subject } from "@/types";
import { architecturePatternsCategory } from "./microservices/architecture-patterns";
import { gatewayRoutingCategory } from "./microservices/gateway-routing";
import { communicationTracingCategory } from "./microservices/communication-tracing";
import { dataConsistencyCategory } from "./microservices/data-consistency";
import { securityIdentityCategory } from "./microservices/security-identity";
import { resilienceReliabilityCategory } from "./microservices/resilience-reliability";
import { cloudOpsCategory } from "./microservices/cloud-ops";

const categories = [
  architecturePatternsCategory,
  gatewayRoutingCategory,
  communicationTracingCategory,
  dataConsistencyCategory,
  securityIdentityCategory,
  resilienceReliabilityCategory,
  cloudOpsCategory,
];

const totalQuestions = categories.reduce(
  (sum, cat) => sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const microservicesSubject: Subject = {
  id: "microservices",
  slug: "microservices",
  title: "Microservices",
  tagline: "60 Topic-Wise Patterns: Decomposition, Gateway, Sagas, Locks, Security, Resilience & K8s",
  description:
    "Complete step-by-step backend microservices mastery (60 questions across 7 categories): Bounded Contexts, 12-Factor, Strangler Fig, API Gateway & gRPC, Kafka Ordering & DLQs, Contract Testing, CAP/PACELC, Redis Fencing Locks, Snowflake IDs, Sagas & Outbox, OAuth2/mTLS, Circuit Breakers, Load Shedding, Chaos Engineering, OpenTelemetry & Multi-Region Kubernetes Ops.",
  icon: "🔗",
  difficulty: "Intermediate to Advanced",
  totalQuestions,
  color: "#06b6d4",
  gradient: "linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)",
  categories,
};
