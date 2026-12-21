import { SDVisualDiagram } from "@/types";

export const springBootVisualDiagrams: Record<string, SDVisualDiagram[]> = {
  "sb-bean-lifecycle": [
    {
      kind: "resolution-flow",
      title: "Spring Bean Lifecycle (Instantiation to Destruction)",
      subtitle: "Exact hook execution order inside the Spring IoC Container",
      steps: [
        {
          step: 1,
          actorLabel: "Instantiate & DI",
          actorSub: "Constructor / Setter",
          actorIcon: "🏗️",
          actionTitle: "Creates bean instance and injects dependencies",
          edgeToNextLabel: "Aware Interfaces",
        },
        {
          step: 2,
          actorLabel: "BeanPostProcessor",
          actorSub: "postProcessBeforeInit",
          actorIcon: "🔌",
          actionTitle: "Runs before-init hooks (BeanNameAware, ApplicationContextAware)",
          edgeToNextLabel: "@PostConstruct",
        },
        {
          step: 3,
          actorLabel: "Initialization",
          actorSub: "InitializingBean",
          actorIcon: "🚀",
          actionTitle: "Runs @PostConstruct -> afterPropertiesSet() -> custom initMethod",
          edgeToNextLabel: "AOP Proxy Wrap",
        },
        {
          step: 4,
          actorLabel: "Ready -> Destroy",
          actorSub: "@PreDestroy",
          actorIcon: "🛡️",
          actionTitle: "postProcessAfterInit wraps AOP proxies (@Transactional/@Async); @PreDestroy on shutdown",
        },
      ],
      footerNote: "AOP proxies (CGLIB / JDK Dynamic Proxy) are wrapped during postProcessAfterInitialization.",
    },
  ],

  "sb-boot-run-flow": [
    {
      kind: "resolution-flow",
      title: "`@SpringBootApplication` & `SpringApplication.run()` Boot Flow",
      subtitle: "How Spring Boot discovers auto-configurations and starts embedded Tomcat",
      steps: [
        {
          step: 1,
          actorLabel: "@SpringBootApplication",
          actorSub: "3 Meta-Annotations",
          actorIcon: "🍃",
          actionTitle: "Combines @SpringBootConfiguration + @EnableAutoConfiguration + @ComponentScan",
          edgeToNextLabel: "Environment",
        },
        {
          step: 2,
          actorLabel: "Prepare Environment",
          actorSub: "YAML + Profiles",
          actorIcon: "⚙️",
          actionTitle: "Loads application.yml, active profiles, and env vars",
          edgeToNextLabel: "refresh()",
        },
        {
          step: 3,
          actorLabel: "AutoConfiguration.imports",
          actorSub: "@ConditionalOn*",
          actorIcon: "🧩",
          actionTitle: "Evaluates classpath/bean/property conditions to register default beans",
          edgeToNextLabel: "Web Server",
        },
        {
          step: 4,
          actorLabel: "Embedded Tomcat",
          actorSub: "CommandLineRunner",
          actorIcon: "🌐",
          actionTitle: "Starts servlet container, fires ApplicationReadyEvent, accepts traffic",
        },
      ],
      footerNote: "Spring Boot 3 reads META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports.",
    },
  ],

  "sb-dispatcherservlet-flow": [
    {
      kind: "sequence",
      title: "Spring MVC `DispatcherServlet` Request-Response Pipeline",
      subtitle: "How an incoming HTTP request travels through Filters, HandlerMapping, Validation, and Jackson",
      actors: ["Client", "Servlet Filters", "DispatcherServlet", "@RestController"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "POST /api/orders (JSON + Bearer JWT)",
          note: "Runs SecurityFilterChain & OncePerRequestFilter",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "HandlerMapping + HandlerInterceptor.preHandle()",
          note: "Matches @PostMapping method",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "Jackson @RequestBody + @Valid DTO",
          note: "400 Bad Request via @RestControllerAdvice if validation fails",
          tone: "warn",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "HttpMessageConverter -> JSON 201 Created",
          note: "Skips ViewResolver because @RestController implies @ResponseBody",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "sb-transactional-self-invocation": [
    {
      kind: "dual-topology",
      title: "`@Transactional` AOP Proxy vs Self-Invocation Bypass",
      subtitle: "Why calling `this.saveOrder()` skips Spring's transaction proxy",
      leftPanel: {
        label: "Self-Invocation (BROKEN)",
        badge: "No Transaction!",
        tone: "danger",
        nodes: [
          { id: "c1", label: "Controller", sub: "External Caller", shape: "client", x: 55, y: 115 },
          { id: "p1", label: "AOP Proxy", sub: "Skipped for inner call", shape: "shield", x: 155, y: 115 },
          { id: "t1", label: "placeOrder()", sub: "this.saveOrder()", shape: "server", x: 280, y: 75 },
          { id: "t2", label: "saveOrder()", sub: "@Transactional IGNORED", shape: "db", x: 280, y: 165 },
        ],
        edges: [
          { from: "c1", to: "p1", label: "calls", tone: "accent" },
          { from: "p1", to: "t1", label: "direct", tone: "warn" },
          { from: "t1", to: "t2", label: "this. (bypasses proxy)", tone: "danger" },
        ],
        caption: "Internal `this.` calls never pass through the CGLIB/JDK proxy.",
      },
      rightPanel: {
        label: "Extracted Bean / Self-Inject",
        badge: "Proxy Active",
        tone: "success",
        nodes: [
          { id: "c2", label: "OrderFacade", sub: "Outer Service", shape: "client", x: 65, y: 115 },
          { id: "p2", label: "Tx Proxy", sub: "BEGIN / COMMIT", shape: "shield", x: 185, y: 115 },
          { id: "s2", label: "OrderWriter", sub: "saveOrder() in Tx", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "c2", to: "p2", label: "calls proxy", tone: "success" },
          { from: "p2", to: "s2", label: "opens Tx", tone: "success" },
        ],
        caption: "Extract the @Transactional method into a separate Spring bean.",
      },
    },
  ],

  "sb-n-plus-1-problem": [
    {
      kind: "dual-topology",
      title: "Hibernate N+1 Query Problem vs `JOIN FETCH` / `@EntityGraph`",
      subtitle: "Eliminating 100+ hidden lazy-load SQL round-trips per API call",
      leftPanel: {
        label: "N+1 Queries (Default LAZY)",
        badge: "101 SQL Queries",
        tone: "danger",
        nodes: [
          { id: "svc1", label: "OrderService", sub: "findAll() -> 100 orders", shape: "server", x: 65, y: 115 },
          { id: "q1", label: "1 SELECT orders", sub: "Initial query", shape: "cache", x: 185, y: 70 },
          { id: "qn", label: "+100 SELECT items", sub: "Loop triggers LAZY load", shape: "db", x: 305, y: 145 },
        ],
        edges: [
          { from: "svc1", to: "q1", label: "1 trip", tone: "accent" },
          { from: "svc1", to: "qn", label: "N trips!", tone: "danger" },
        ],
        caption: "Latency explodes as N grows; exhausts HikariCP connections.",
      },
      rightPanel: {
        label: "JOIN FETCH / @EntityGraph",
        badge: "1 SQL Query",
        tone: "success",
        nodes: [
          { id: "svc2", label: "OrderRepository", sub: "@EntityGraph", shape: "server", x: 75, y: 115 },
          { id: "db2", label: "PostgreSQL", sub: "1 LEFT JOIN Query", shape: "db", x: 275, y: 115 },
        ],
        edges: [
          { from: "svc2", to: "db2", label: "1 round-trip", tone: "success" },
        ],
        caption: "For paginated queries, use `@BatchSize` or DTO projections to avoid in-memory pagination.",
      },
    },
  ],

  "sb-security-architecture": [
    {
      kind: "resolution-flow",
      title: "Spring Security 6 Filter Chain Architecture",
      subtitle: "How servlet containers delegate HTTP security to Spring-managed filter chains",
      steps: [
        {
          step: 1,
          actorLabel: "DelegatingFilterProxy",
          actorSub: "Servlet Bridge",
          actorIcon: "🌉",
          actionTitle: "Bridges Tomcat Servlet Filter lifecycle to Spring ApplicationContext",
          edgeToNextLabel: "Delegates",
        },
        {
          step: 2,
          actorLabel: "FilterChainProxy",
          actorSub: "SecurityFilterChain",
          actorIcon: "🔗",
          actionTitle: "Selects matching SecurityFilterChain bean by request URL/matcher",
          edgeToNextLabel: "Auth Filters",
        },
        {
          step: 3,
          actorLabel: "AuthN Filter",
          actorSub: "JWT / OAuth2",
          actorIcon: "🪪",
          actionTitle: "Validates token/credentials via AuthenticationManager -> SecurityContextHolder",
          edgeToNextLabel: "AuthZ Check",
        },
        {
          step: 4,
          actorLabel: "AuthorizationFilter",
          actorSub: "@PreAuthorize",
          actorIcon: "🛡️",
          actionTitle: "Enforces roles/authorities (401 Unauthenticated vs 403 Forbidden)",
        },
      ],
      footerNote: "Spring Security 6 uses SecurityFilterChain @Bean + Lambda DSL (WebSecurityConfigurerAdapter removed).",
    },
  ],

  "sb-jwt-authentication-flow": [
    {
      kind: "sequence",
      title: "Stateless JWT Authentication Filter Pipeline",
      subtitle: "Validating signed Bearer tokens per request with `SessionCreationPolicy.STATELESS`",
      actors: ["Client", "JwtAuthFilter", "JwtService / JWKS", "SecurityContext"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "GET /api/orders (Authorization: Bearer <jwt>)",
          note: "OncePerRequestFilter runs once per request",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "Verify signature (RS256/HS256) + exp + iss",
          note: "Rejects expired/tampered tokens with 401",
          tone: "accent",
        },
        {
          step: 3,
          from: 1,
          to: 3,
          label: "SecurityContextHolder.setAuthentication(token)",
          note: "Populates principal & GrantedAuthorities for this thread",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "Controller runs -> clears context on return",
          note: "Zero server-side HttpSession state",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "sb-caching-redis": [
    {
      kind: "sequence",
      title: "Spring `@Cacheable` + Redis Cache-Aside & Eviction",
      subtitle: "Bypassing expensive DB queries on cache hits and invalidating on writes",
      actors: ["Client", "Cache AOP Proxy", "Redis", "PostgreSQL"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "getProduct(id=42) -> @Cacheable(\"products\")",
          note: "Checks Redis before invoking target method",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "GET products::42",
          note: "Hit -> returns immediately (~1ms)! Miss -> runs method",
          tone: "success",
        },
        {
          step: 3,
          from: 1,
          to: 3,
          label: "On miss: SELECT * FROM products WHERE id=42",
          note: "Writes result to Redis with TTL",
          tone: "warn",
        },
        {
          step: 4,
          from: 0,
          to: 2,
          label: "updateProduct() -> @CacheEvict(\"products\")",
          note: "Deletes stale key so next read fetches fresh DB row",
          tone: "accent",
          dashed: true,
        },
      ],
    },
  ],

  "sb-kubernetes-probes": [
    {
      kind: "dual-topology",
      title: "Kubernetes Liveness vs Readiness Probes (Spring Boot Actuator)",
      subtitle: "Why Liveness must NOT check external databases while Readiness should",
      leftPanel: {
        label: "Liveness (/actuator/health/liveness)",
        badge: "Restarts Pod if Down",
        tone: "warn",
        nodes: [
          { id: "kl", label: "Kubelet", sub: "Liveness Check", shape: "client", x: 65, y: 115 },
          { id: "app1", label: "Spring JVM", sub: "LivenessState", shape: "server", x: 245, y: 115 },
        ],
        edges: [
          { from: "kl", to: "app1", label: "Checks internal JVM", tone: "warn" },
        ],
        caption: "Never tie Liveness to DB/Redis—a brief DB blip would trigger a restart loop!",
      },
      rightPanel: {
        label: "Readiness (/actuator/health/readiness)",
        badge: "Removes from LB",
        tone: "success",
        nodes: [
          { id: "kr", label: "K8s Service", sub: "Traffic Router", shape: "client", x: 65, y: 115 },
          { id: "app2", label: "Spring Boot", sub: "Readiness + Graceful", shape: "server", x: 185, y: 115 },
          { id: "db2", label: "DB / Kafka", sub: "Dependency Check", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "kr", to: "app2", label: "Routes if UP", tone: "success" },
          { from: "app2", to: "db2", label: "Checks health", tone: "accent" },
        ],
        caption: "On SIGTERM, Readiness flips REFUSING_TRAFFIC while in-flight requests drain.",
      },
    },
  ],

  "sb-beanfactory-vs-appcontext": [
    {
      kind: "dual-topology",
      title: "BeanFactory vs ApplicationContext (IoC Containers)",
      subtitle: "Lazy bare-bones bean factory vs eager enterprise container with AOP, i18n, and Events",
      leftPanel: {
        label: "BeanFactory",
        badge: "Lazy Init",
        tone: "warn",
        nodes: [
          { id: "bf1", label: "getBean(\"svc\")", sub: "First Lookup", shape: "client", x: 65, y: 115 },
          { id: "bf2", label: "BeanFactory", sub: "Minimal Registry", shape: "server", x: 245, y: 115 },
        ],
        edges: [
          { from: "bf1", to: "bf2", label: "instantiates on demand", tone: "warn" },
        ],
        caption: "No built-in ApplicationEvents, i18n, or auto BeanPostProcessor registration.",
      },
      rightPanel: {
        label: "ApplicationContext",
        badge: "Spring Boot Default",
        tone: "success",
        nodes: [
          { id: "ac1", label: "Startup refresh()", sub: "Eager Singletons", shape: "server", x: 65, y: 115 },
          { id: "ac2", label: "BeanPostProcessors", sub: "AOP + @Transactional", shape: "shield", x: 185, y: 115 },
          { id: "ac3", label: "Events + Profiles", sub: "i18n + Environment", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "ac1", to: "ac2", label: "auto-registers", tone: "success" },
          { from: "ac2", to: "ac3", label: "publishes", tone: "accent" },
        ],
        caption: "Fail-fast startup catches broken dependencies before live traffic arrives.",
      },
    },
  ],

  "sb-filter-vs-interceptor": [
    {
      kind: "sequence",
      title: "Servlet Filter vs OncePerRequestFilter vs HandlerInterceptor",
      subtitle: "Exact execution order around `DispatcherServlet` and `@RestController`",
      actors: ["Tomcat", "OncePerRequestFilter", "DispatcherServlet", "HandlerInterceptor"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "HTTP Request -> Filter.doFilterInternal()",
          note: "Runs BEFORE DispatcherServlet; ideal for JWT, CORS & MDC TraceId",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "chain.doFilter() -> DispatcherServlet",
          note: "Resolves HandlerMethod (@RestController)",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "preHandle() -> Controller -> postHandle()",
          note: "Has access to HandlerMethod & Spring beans, NOT raw Servlet wrap",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 1,
          label: "afterCompletion() -> Filter finally block (clear MDC!)",
          note: "Always clear ThreadLocal/MDC in Filter finally!",
          tone: "warn",
          dashed: true,
        },
      ],
    },
  ],

  "sb-jpa-entity-lifecycle": [
    {
      kind: "resolution-flow",
      title: "4 JPA Entity Lifecycle States",
      subtitle: "How `EntityManager` tracks objects inside the Persistence Context (L1 Cache)",
      steps: [
        {
          step: 1,
          actorLabel: "Transient",
          actorSub: "new Order()",
          actorIcon: "🆕",
          actionTitle: "Plain Java object; not tracked by EntityManager and no DB row yet",
          edgeToNextLabel: "persist() / save()",
        },
        {
          step: 2,
          actorLabel: "Managed",
          actorSub: "In L1 Cache",
          actorIcon: "🟢",
          actionTitle: "Tracked by Persistence Context; Dirty Checking auto-flushes field edits on commit",
          edgeToNextLabel: "Tx Ends / detach()",
        },
        {
          step: 3,
          actorLabel: "Detached",
          actorSub: "Stale / Outside Tx",
          actorIcon: "🔌",
          actionTitle: "DB row exists, but edits are ignored until merge(); LAZY fields throw LazyInitException",
          edgeToNextLabel: "remove()",
        },
        {
          step: 4,
          actorLabel: "Removed",
          actorSub: "Scheduled DELETE",
          actorIcon: "🗑️",
          actionTitle: "Marked for SQL DELETE on transaction flush/commit",
        },
      ],
    },
  ],

  "sb-transaction-propagation": [
    {
      kind: "dual-topology",
      title: "`Propagation.REQUIRED` vs `Propagation.REQUIRES_NEW`",
      subtitle: "Sharing one rollback boundary vs suspending the outer transaction for independent audit commits",
      leftPanel: {
        label: "REQUIRED (Default)",
        badge: "Shared Physical Tx",
        tone: "accent",
        nodes: [
          { id: "o1", label: "placeOrder()", sub: "Opens Tx #1", shape: "server", x: 65, y: 115 },
          { id: "i1", label: "saveItem()", sub: "Joins Tx #1", shape: "server", x: 185, y: 115 },
          { id: "db1", label: "PostgreSQL", sub: "1 Commit / Rollback", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "o1", to: "i1", label: "same Tx", tone: "accent" },
          { from: "i1", to: "db1", label: "all-or-nothing", tone: "success" },
        ],
        caption: "If inner throws & outer catches, Tx #1 is STILL marked rollback-only!",
      },
      rightPanel: {
        label: "REQUIRES_NEW",
        badge: "2 DB Connections!",
        tone: "warn",
        nodes: [
          { id: "o2", label: "placeOrder()", sub: "Tx #1 Suspended", shape: "server", x: 65, y: 115 },
          { id: "i2", label: "writeAuditLog()", sub: "New Tx #2", shape: "shield", x: 185, y: 115 },
          { id: "db2", label: "PostgreSQL", sub: "Tx #2 Commits!", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "o2", to: "i2", label: "suspends Tx #1", tone: "warn" },
          { from: "i2", to: "db2", label: "commits even if Tx #1 fails", tone: "success" },
        ],
        caption: "Holds 2 HikariCP connections simultaneously—deadlocks pool if pool size is small.",
      },
    },
  ],

  "sb-l1-vs-l2-cache": [
    {
      kind: "dual-topology",
      title: "Hibernate First-Level (Session) vs Second-Level (Cluster) Cache",
      subtitle: "Per-transaction identity map vs cross-request shared entity cache",
      leftPanel: {
        label: "First-Level Cache (L1)",
        badge: "Always ON (Per Tx)",
        tone: "accent",
        nodes: [
          { id: "tx1", label: "Tx / EntityManager", sub: "1 Request Scope", shape: "server", x: 75, y: 115 },
          { id: "l1", label: "L1 Identity Map", sub: "findById(1) x2 -> 1 SQL", shape: "cache", x: 255, y: 115 },
        ],
        edges: [
          { from: "tx1", to: "l1", label: "cleared on Tx end", tone: "accent" },
        ],
        caption: "Prevents duplicate SQL within the same transaction; bulk batch jobs must call clear().",
      },
      rightPanel: {
        label: "Second-Level Cache (L2)",
        badge: "Shared (Ehcache/Redis)",
        tone: "success",
        nodes: [
          { id: "podA", label: "App Pod A", sub: "Tx #1", shape: "server", x: 65, y: 70 },
          { id: "podB", label: "App Pod B", sub: "Tx #2", shape: "server", x: 65, y: 160 },
          { id: "l2", label: "Shared L2 Cache", sub: "Across Requests", shape: "cache", x: 255, y: 115 },
        ],
        edges: [
          { from: "podA", to: "l2", label: "populates", tone: "success" },
          { from: "podB", to: "l2", label: "cache hit!", tone: "success" },
        ],
        caption: "Best for read-heavy reference data; beware stale reads if external jobs bypass JPA.",
      },
    },
  ],

  "sb-spring-cloud-gateway": [
    {
      kind: "resolution-flow",
      title: "Spring Cloud Gateway (WebFlux) Request Routing Pipeline",
      subtitle: "Non-blocking Netty routing through Predicates, GatewayFilters, and Downstream Services",
      steps: [
        {
          step: 1,
          actorLabel: "Netty Event Loop",
          actorSub: "Reactive Non-Blocking",
          actorIcon: "⚡",
          actionTitle: "Accepts high-concurrency HTTP connections without 1-thread-per-request",
          edgeToNextLabel: "Route Predicate",
        },
        {
          step: 2,
          actorLabel: "Route Predicates",
          actorSub: "Path / Header / Host",
          actorIcon: "🧭",
          actionTitle: "Matches `/api/orders/**` to the `order-service` route definition",
          edgeToNextLabel: "Pre-Filters",
        },
        {
          step: 3,
          actorLabel: "Gateway Filters",
          actorSub: "RateLimit + CB",
          actorIcon: "🛡️",
          actionTitle: "Runs Redis RequestRateLimiter, JWT TokenRelay, and Resilience4j CircuitBreaker",
          edgeToNextLabel: "lb://order-service",
        },
        {
          step: 4,
          actorLabel: "Downstream Pod",
          actorSub: "Post-Filters",
          actorIcon: "🌐",
          actionTitle: "Forwards request and executes response-header post-filters on return",
        },
      ],
      footerNote: "Never call blocking JDBC/RestTemplate inside a custom GlobalFilter—it stalls Netty event-loop threads!",
    },
  ],

  "sb-spring-events-applicationlistener": [
    {
      kind: "sequence",
      title: "Spring `@TransactionalEventListener` Safe Event Dispatch",
      subtitle: "Waiting until DB COMMIT succeeds before sending emails or Kafka messages",
      actors: ["OrderService", "PostgreSQL Tx", "EventPublisher", "@Transactional EventListener"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "save(order) inside @Transactional",
          note: "Row is NOT committed yet!",
          tone: "accent",
        },
        {
          step: 2,
          from: 0,
          to: 2,
          label: "publishEvent(new OrderPlacedEvent(id))",
          note: "Registered for AFTER_COMMIT phase",
          tone: "accent",
        },
        {
          step: 3,
          from: 1,
          to: 3,
          label: "DB COMMIT succeeds -> triggers listener",
          note: "If Tx rolls back, listener NEVER fires!",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "@Async sends email / notification",
          note: "Note: new DB writes inside AFTER_COMMIT need Propagation.REQUIRES_NEW!",
          tone: "warn",
          dashed: true,
        },
      ],
    },
  ],
};
