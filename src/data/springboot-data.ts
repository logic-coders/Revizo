import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import { springBootCoreCategory } from "./springboot/core-config";
import { springBootWebCategory } from "./springboot/web-rest";
import { springBootDataCategory } from "./springboot/data-access";
import { springBootSecurityCategory } from "./springboot/security";
import { springBootMicroservicesCategory } from "./springboot/microservices";
import { springBootActuatorTestingCategory } from "./springboot/actuator-testing";
import { springBootScenariosCategory } from "./springboot/production-scenarios";
import {
  sbFrameworkAdditions,
  sbJpaAdditions,
  sbRestAdditions,
  sbSecurityAndOpsAdditions,
} from "./springboot/phase1-expansions";
import { springBootVisualFlows } from "./springboot/visual-flows";

function extractSubTopic(cat: Category, subTopicId: string): SubTopic {
  const found = cat.subTopics.find((st) => st.id === subTopicId);
  if (!found) {
    throw new Error(`Missing subTopic ${subTopicId} in ${cat.id}`);
  }
  return found;
}

// Reorganize existing 117 questions + 11 Phase I expansion questions into the 6 structured Modules
// while preserving ALL existing question IDs and avoiding duplicates!

// Module 1: Spring Framework Fundamentals
const sbFrameworkIocCat: Category = {
  id: "sb-mod1-ioc-core",
  title: "Spring IoC Container, Beans, DI & AOP Proxies",
  icon: "🌱",
  subTopics: [
    {
      id: "sb-framework-vs-boot-core",
      title: "Spring Framework vs Boot, Configuration Modes & BeanPostProcessor",
      questions: sbFrameworkAdditions.filter((q) => q.id === "sb-phase1-fw-vs-boot"),
    },
    extractSubTopic(springBootCoreCategory, "ioc-dependency-injection"),
  ],
};

// Module 2: Spring Boot Fundamentals
const sbBootAutoConfigSub: SubTopic = {
  ...extractSubTopic(springBootCoreCategory, "auto-config-starters"),
  questions: [
    ...extractSubTopic(springBootCoreCategory, "auto-config-starters").questions,
    ...sbFrameworkAdditions.filter((q) => q.id === "sb-phase1-startup-events"),
  ],
};

const sbBootFundamentalsCat: Category = {
  id: "sb-mod2-boot-internals",
  title: "Auto-Configuration, Starters, Properties, Profiles & Scheduling",
  icon: "🚀",
  subTopics: [
    sbBootAutoConfigSub,
    extractSubTopic(springBootCoreCategory, "configuration-properties"),
  ],
};

// Module 3: REST API Development
const sbRestControllersSub: SubTopic = {
  ...extractSubTopic(springBootWebCategory, "rest-controllers-mvc"),
  questions: [
    ...extractSubTopic(springBootWebCategory, "rest-controllers-mvc").questions,
    ...sbRestAdditions,
  ],
};

const sbRestCat: Category = {
  id: "sb-mod3-rest-apis",
  title: "REST APIs, DispatcherServlet, Validation & Reactive Web",
  icon: "🌐",
  subTopics: [
    sbRestControllersSub,
    extractSubTopic(springBootWebCategory, "validation-exception-handling"),
    extractSubTopic(springBootWebCategory, "async-reactive-web"),
  ],
};

// Module 4: Spring Data JPA & Hibernate
const sbJpaReposSub: SubTopic = {
  ...extractSubTopic(springBootDataCategory, "spring-data-jpa-repositories"),
  questions: [
    ...extractSubTopic(springBootDataCategory, "spring-data-jpa-repositories").questions,
    ...sbJpaAdditions.filter((q) =>
      ["sb-phase1-jpa-ids", "sb-phase1-jpa-rels", "sb-phase1-jpa-ctx"].includes(q.id)
    ),
  ],
};

const sbTxMgmtSub: SubTopic = {
  ...extractSubTopic(springBootDataCategory, "transaction-management"),
  questions: [
    ...extractSubTopic(springBootDataCategory, "transaction-management").questions,
    ...sbJpaAdditions.filter((q) => q.id === "sb-phase1-jpa-tx"),
  ],
};

const sbDataCat: Category = {
  id: "sb-mod4-data-jpa",
  title: "Spring Data JPA, Entity Lifecycle, Transactions & Hibernate Tuning",
  icon: "🗄️",
  subTopics: [
    sbJpaReposSub,
    sbTxMgmtSub,
    extractSubTopic(springBootDataCategory, "hibernate-performance-tuning"),
  ],
};

// Module 5: Spring Security
const sbJwtOauthSub: SubTopic = {
  ...extractSubTopic(springBootSecurityCategory, "jwt-oauth2-microservices"),
  questions: [
    ...extractSubTopic(springBootSecurityCategory, "jwt-oauth2-microservices").questions,
    ...sbSecurityAndOpsAdditions.filter((q) => q.id === "sb-phase1-sec-pwd"),
  ],
};

const sbSecurityCat: Category = {
  id: "sb-mod5-security",
  title: "Spring Security 6 Filter Chain, JWT, OAuth2/OIDC & Hardening",
  icon: "🔐",
  subTopics: [
    extractSubTopic(springBootSecurityCategory, "security-architecture-filters"),
    sbJwtOauthSub,
    extractSubTopic(springBootSecurityCategory, "security-best-practices"),
  ],
};

// Module 6: Spring Boot Advanced, Cloud, Testing & Production Ops
const sbTestingBatchSub: SubTopic = {
  ...extractSubTopic(springBootActuatorTestingCategory, "testing-strategies"),
  questions: [
    ...extractSubTopic(springBootActuatorTestingCategory, "testing-strategies").questions,
    ...sbSecurityAndOpsAdditions.filter((q) =>
      ["sb-phase1-spring-batch", "sb-phase1-junit-mockito"].includes(q.id)
    ),
  ],
};

const sbActuatorCloudCat: Category = {
  id: "sb-mod6-actuator-testing-cloud",
  title: "Actuator, Spring Batch, Testing Slices, GraalVM & Cloud-Native Ops",
  icon: "☁️",
  subTopics: [
    extractSubTopic(springBootActuatorTestingCategory, "actuator-metrics-observability"),
    sbTestingBatchSub,
    extractSubTopic(springBootActuatorTestingCategory, "spring-boot-3-cloud-native"),
  ],
};

export const springBootModules: SubjectModule[] = [
  {
    id: "sb-module-framework",
    title: "Spring Framework Fundamentals",
    description:
      "IoC Container, BeanFactory vs ApplicationContext, DI Patterns, Configuration Proxies, Bean Lifecycle, BeanPostProcessor & AOP",
    icon: "🌱",
    categories: [sbFrameworkIocCat],
  },
  {
    id: "sb-module-boot",
    title: "Spring Boot Fundamentals",
    description:
      "Auto-Configuration, Starters, Startup Lifecycle Events, @Conditional*, Profiles, @ConfigurationProperties, Caching & ShedLock",
    icon: "🚀",
    categories: [sbBootFundamentalsCat],
  },
  {
    id: "sb-module-rest",
    title: "REST API Development",
    description:
      "REST Principles, HTTP Methods/Idempotency, DispatcherServlet, Filters/Interceptors, Validation, RFC 7807 ProblemDetails, Keyset Pagination & WebFlux",
    icon: "🌐",
    categories: [sbRestCat],
  },
  {
    id: "sb-module-jpa",
    title: "Spring Data JPA & Hibernate",
    description:
      "ID Generation (IDENTITY vs SEQUENCE vs UUIDv7), Relationships, Persistence Context & Dirty Checking, @Transactional Rollbacks, N+1, Locking & HikariCP",
    icon: "🗄️",
    categories: [sbDataCat],
  },
  {
    id: "sb-module-security",
    title: "Spring Security",
    description:
      "SecurityFilterChain DSL, AuthenticationProvider, BCrypt, JWT & Refresh Token Rotation, OAuth2 vs OIDC, CORS/CSRF & Hardening",
    icon: "🔐",
    categories: [sbSecurityCat],
  },
  {
    id: "sb-module-advanced-ops",
    title: "Spring Boot Advanced, Cloud Integration & Production Scenarios",
    description:
      "Actuator & Prometheus, Spring Batch, JUnit 5/Mockito/Testcontainers, GraalVM AOT, Spring Cloud/Kafka/Resilience4j & Real Production Triage",
    icon: "☁️",
    categories: [
      sbActuatorCloudCat,
      springBootMicroservicesCategory,
      springBootScenariosCategory,
    ],
  },
];

const springBootCategories: Category[] = springBootModules.flatMap(
  (m) => m.categories
);

springBootCategories.forEach((cat) =>
  cat.subTopics.forEach((st) =>
    st.questions.forEach((q) => {
      if (!q.answer.flowDiagram && springBootVisualFlows[q.id]) {
        q.answer.flowDiagram = springBootVisualFlows[q.id];
      }
    })
  )
);

export const springBootSubject: Subject = {
  id: "spring-boot",
  slug: "spring-boot",
  title: "Spring Boot",
  tagline:
    "IoC/AOP Internals, Auto-Configuration, REST APIs, JPA/Hibernate, Security 6, Batch, Testing & Production Ops",
  description:
    "Master modern Spring Boot 3 across 6 structured modules — from IoC, `@Configuration` proxy modes, and Hibernate dirty checking to Spring Security 6 OIDC, Spring Batch, Resilience4j, and live production debugging.",
  icon: "🍃",
  difficulty: "Intermediate to Advanced",
  totalQuestions: springBootCategories.reduce(
    (sum, cat) =>
      sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
    0
  ),
  color: "#6db33f",
  gradient: "linear-gradient(135deg, #6db33f 0%, #4a8c2a 100%)",
  modules: springBootModules,
  categories: springBootCategories,
};
