import { Category } from "@/types";
import { normalizeTopicTitle } from "@/lib/topic-title";
import { springBootVisualFlows } from "./visual-flows";
import { springBootVisualDiagrams } from "./sb-visuals";

const SB_TOPIC_TITLE_OVERRIDES: Record<string, string> = {
  "sb-phase1-fw-vs-boot": "Spring Framework vs Spring Boot, @Configuration Proxy Modes & BeanPostProcessor",
  "sb-beanfactory-vs-appcontext": "BeanFactory vs ApplicationContext (IoC Containers)",
  "sb-bean-lifecycle": "Spring Bean Lifecycle (Instantiation to Destruction)",
  "sb-boot-run-flow": "@SpringBootApplication & SpringApplication.run() Internals",
  "sb-phase1-startup-events": "Spring Boot Startup Lifecycle Events",
  "sb-dispatcherservlet-flow": "DispatcherServlet & Spring MVC Request Pipeline",
  "sb-filter-vs-interceptor": "Servlet Filter vs OncePerRequestFilter vs HandlerInterceptor",
  "sb-jpa-entity-lifecycle": "JPA Entity Lifecycle States (Transient, Managed, Detached, Removed)",
  "sb-phase1-jpa-ctx": "JPA Persistence Context (L1 Cache), Dirty Checking & EntityManager",
  "sb-transactional-1": "@Transactional Rollback Rules & Common Pitfalls",
  "sb-transaction-propagation": "@Transactional Propagation Types (REQUIRED, REQUIRES_NEW, NESTED)",
  "sb-transactional-self-invocation": "@Transactional Self-Invocation Trap & AOP Proxy Bypass",
  "sb-transaction-readonly": "@Transactional(readOnly = true) Under the Hood",
  "sb-n-plus-1-problem": "Hibernate N+1 Query Problem & Solutions (JOIN FETCH, @EntityGraph, BatchSize)",
  "sb-l1-vs-l2-cache": "Hibernate First-Level vs Second-Level Cache",
  "sb-security-architecture": "Spring Security 6 Architecture (DelegatingFilterProxy & SecurityFilterChain)",
  "sb-jwt-authentication-flow": "Stateless JWT Authentication Filter Architecture",
  "sb-oauth2-resource-server": "Spring Boot OAuth2 Resource Server & JWT Verification",
  "sb-caching-redis": "Spring Caching (@EnableCaching, @Cacheable, @CacheEvict) with Redis",
  "sb-actuator-overview": "Spring Boot Actuator & Production Observability Endpoints",
  "sb-kubernetes-probes": "Kubernetes Liveness & Readiness Probes with Spring Boot Actuator",
};

export function enhanceSpringBootCategories(categories: Category[]): Category[] {
  return categories.map((cat) => ({
    ...cat,
    subTopics: cat.subTopics.map((st) => ({
      ...st,
      questions: st.questions.map((q) => ({
        ...q,
        question: normalizeTopicTitle(q.question, SB_TOPIC_TITLE_OVERRIDES, q.id),
        questionType: q.questionType || "Concept",
        answer: {
          ...q.answer,
          flowDiagram: q.answer.flowDiagram || springBootVisualFlows[q.id],
          visualDiagrams: q.answer.visualDiagrams || springBootVisualDiagrams[q.id],
        },
      })),
    })),
  }));
}
