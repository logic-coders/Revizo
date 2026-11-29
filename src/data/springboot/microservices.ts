import { Category } from "@/types";

export const springBootMicroservicesCategory: Category = {
  id: "sb-microservices",
  title: "Microservices, Resilience & Kafka",
  icon: "☁️",
  subTopics: [
    {
      id: "service-discovery-gateway",
      title: "Discovery, Gateway, Config & Clients",
      questions: [
        {
          id: "sb-service-discovery-eureka",
          question: "How does Service Discovery (Eureka / Consul) work, and how does client-side load balancing work with Spring Cloud LoadBalancer?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Microservices register their dynamic IP/port with a **Service Registry** (Eureka/Consul) at startup and send heartbeats every 30s. Callers use **`@LoadBalanced` `RestClient` / `WebClient`** with **Spring Cloud LoadBalancer** to look up healthy instances for a logical name (like `http://PAYMENT-SERVICE`) and pick one via Round-Robin.",
            mentalModel: "Think of calling a company support line instead of memorizing employee cell numbers:\n• Microservices' IP addresses constantly change in the cloud as containers scale up/down.\n• **Eureka** is the live phonebook directory; **Spring Cloud LoadBalancer** picks an active instance cleanly without hardcoding IPs.",
            whatItIs: "**Step-by-Step How It Works:**\n1. **Register**: When `payment-service` boots, it registers `payment-service -> 10.2.1.8:8080` in Eureka.\n2. **Heartbeat**: Sends a heartbeat every 30s (`OK`). If silent too long, Eureka removes it.\n3. **Local Cache + LoadBalancer**: `order-service` caches the active instance list locally and uses `@LoadBalanced RestClient.Builder` to resolve `http://PAYMENT-SERVICE/pay` to a real IP via Round-Robin.\n• **Note**: Spring Cloud LoadBalancer replaced legacy **Netflix Ribbon** in modern Spring Boot 3!",
            whyItExists: "• Cloud/Kubernetes containers spin up and shut down constantly with dynamic IPs — hardcoding `localhost:8081` or static IPs breaks immediately on autoscaling.",
            flowDiagram: {
              title: "Service Discovery & Client-Side Load Balancing Flow",
              subtitle: "How OrderService finds & calls dynamic PaymentService pods",
              steps: [
                { step: 1, title: "Payment Pods Register IPs in Eureka Registry", desc: "Pod A (10.0.1.5) & Pod B (10.0.1.9) send 30s heartbeats", icon: "📒" },
                { step: 2, title: "OrderService Syncs Local Instance Registry Cache", desc: "Knows healthy IPs even if Eureka briefly blinks", icon: "💾" },
                { step: 3, title: "@LoadBalanced RestClient Resolves PAYMENT-SERVICE", desc: "Spring Cloud LoadBalancer picks Pod A or Pod B (Round-Robin)", icon: "⚖️", highlight: true },
                { step: 4, title: "Direct HTTP Call Sent to Selected Pod IP", desc: "Zero extra middleman hop!", icon: "🚀" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\npublic class HttpClientConfig {\n    @Bean\n    @LoadBalanced // Hooks Spring Cloud LoadBalancer into RestClient!\n    public RestClient.Builder loadBalancedRestClientBuilder() {\n        return RestClient.builder();\n    }\n}\n\n@Service\npublic class OrderService {\n    private final RestClient paymentClient;\n\n    public OrderService(@LoadBalanced RestClient.Builder builder) {\n        // Uses logical Eureka service ID instead of hardcoded IP!\n        this.paymentClient = builder.baseUrl(\"http://PAYMENT-SERVICE\").build();\n    }\n}",
              explanation: "Putting `@LoadBalanced` on `RestClient.Builder` intercepts `http://PAYMENT-SERVICE` and translates it dynamically using live instances from Eureka/Consul."
            },
            tradeoffs: "• **Do you still need Eureka in Kubernetes?** Usually **NO**! Kubernetes built-in `Service` DNS (`http://payment-service:8080`) + kube-proxy/Ingress handles service discovery and load balancing natively without managing Eureka servers.",
            followUpQuestions: [
              {
                "question": "What is Eureka's Self-Preservation Mode?",
                "answer": "• If >15% of instances suddenly miss heartbeats (usually a brief network glitch rather than all servers dying), Eureka stops deleting instances from the registry so traffic doesn't collapse completely."
              },
              {
                "question": "When deploying Spring Boot cleanly inside Kubernetes (`EKS/GKE`), should you drop Netflix Eureka entirely?",
                "answer": "YES—Kubernetes already provides native DNS (`svc.cluster.local`), `kube-proxy`/Cilium/Envoy L7 load balancing, and Readiness Endpoint pruning natively; maintaining separate Eureka clusters inside K8s duplicates infrastructure needlessly!"
              }
            ],
            usedInProduction: "• Widely used in VMs/AWS ECS/hybrid Spring Cloud setups\n• Pure Kubernetes clusters prefer native K8s `Service` DNS.",
            relatedTopics: ["sb-spring-cloud-gateway", "sb-openfeign-http-exchange", "sb-circuit-breaker-resilience4j"]
          }
        },
        {
          id: "sb-spring-cloud-gateway",
          question: "How does Spring Cloud Gateway work and how do Route Predicates and Gateway Filters differ?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Spring Cloud Gateway** is a non-blocking API Gateway built on **WebFlux & Netty**. Every incoming request is matched using **Route Predicates** (checks URL path, HTTP method, headers -> *which service should handle this?*), modified by **Gateway Filters** (JWT validation, rate limiting, header injection, path rewrite), and routed downstream.",
            mentalModel: "Think of airport immigration:\n• **Route Predicates** are the directional signs: Flights A–M -> Gate 1 (`Path=/api/orders/**`, `Method=GET`).\n• **Gateway Filters** are the officers along that lane inspecting passports (JWT Auth), counting passengers (Rate Limit), and stamping headers before passing you through.",
            whatItIs: "**The 3 Building Blocks of a Route:**\n1. **Route**: Destination service URI (`lb://ORDER-SERVICE` or `http://orders:8080`).\n2. **Predicate**: Condition (`true`/`false`) testing Path, Method, Header, Query param, or Time to select the route.\n3. **Filter**: Modifies request *before* forwarding or response *after* returning (`AddRequestHeader`, `RewritePath`, `RequestRateLimiter`, `CircuitBreaker`).\n**Replaced Netflix Zuul 1:**\n• Zuul 1 was thread-blocking\n• Spring Cloud Gateway is fully async non-blocking (Netty).",
            whyItExists: "• Clients shouldn't know 25 internal microservice URLs, handle 25 CORS configs, or deal with cross-cutting auth/rate-limiting on every service.",
            comparisonTable: {
              title: "Route Predicate vs GatewayFilter vs GlobalFilter",
              headers: ["Component", "Role", "Scope"],
              rows: [
                ["**Route Predicate**", "Decides *whether* a request matches a route (`true`/`false`)", "Per route"],
                ["**`GatewayFilter`**", "Transforms request/response (strip prefix, rate limit)", "Specific configured route(s)"],
                ["**`GlobalFilter`**", "Runs on **every** request (Tracing ID, JWT verification)", "All routes globally"]
              ]
            },
            flowDiagram: {
              title: "Spring Cloud Gateway Routing & Filter Pipeline",
              subtitle: "Non-blocking Netty processing before forwarding to downstream services",
              steps: [
                { step: 1, title: "Client Sends GET /api/v1/orders/42", desc: "Hits Netty non-blocking event loop", icon: "🌐" },
                { step: 2, title: "GlobalFilters Execute (JWT Check + TraceId)", desc: "Runs across all incoming requests", icon: "🛡️" },
                { step: 3, title: "Route Predicates Match Path=/api/v1/orders/**", desc: "Selects target route -> lb://ORDER-SERVICE", icon: "🗺️", highlight: true },
                { step: 4, title: "Route Filters Run (RewritePath, RateLimit, AddHeader)", desc: "Forwards non-blocking request to OrderService & streams back response", icon: "⚡" }
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml — Spring Cloud Gateway Route Example\nspring:\n  cloud:\n    gateway:\n      routes:\n        - id: order-service\n          uri: lb://ORDER-SERVICE # Dynamic load-balanced target\n          predicates:\n            - Path=/api/v1/orders/**\n            - Method=GET,POST\n          filters:\n            - RewritePath=/api/v1/(?<segment>.*), /$\\{segment}\n            - AddRequestHeader=X-Gateway-Verified, true\n            - name: RequestRateLimiter # Uses Redis Token Bucket!",
              explanation: "Notice `spring-cloud-starter-gateway` runs on **WebFlux/Netty** — NEVER add `spring-boot-starter-web` (Tomcat) into the Gateway `pom.xml`, or it refuses to boot!"
            },
            tradeoffs: "• **Golden Non-Blocking Rule**: NEVER run blocking code (`JDBC`, `.block()`, `Thread.sleep()`) inside a custom Gateway Filter — blocking Netty's tiny event loop stalls **all traffic across your entire app**!\n• **Dependency clash**: Keep `spring-boot-starter-web` out of the Gateway module.",
            followUpQuestions: [
              {
                "question": "Why won't Spring Cloud Gateway start if spring-boot-starter-web is on the classpath?",
                "answer": "• Spring Cloud Gateway requires WebFlux (`Netty`), while `starter-web` brings Servlet Tomcat (`spring-cloud-starter-gateway` fails fast with a clear conflict message — note Boot 3.2+ also introduced separate `spring-cloud-starter-gateway-mvc` for servlet/Virtual Thread setups)."
              },
              {
                "question": "Why does putting a blocking `Thread.sleep()` or JDBC `JpaRepository` lookup inside a Spring Cloud Gateway Filter freeze throughput?",
                "answer": "Spring Cloud Gateway builds cleanly atop **Netty Reactive WebFlux (`event loop threads = CPU cores`)**—blocking event loop threads freezes thousands of concurrent routed HTTP proxies instantaneously (`always use non-blocking WebClient/ReactiveRedis in Gateway Filters!`)."
              }
            ],
            usedInProduction: "• Serves as the single BFF / edge API gateway in Spring Cloud platforms handling SSL, rate limiting, OAuth2 token relay, and canary routing.",
            relatedTopics: ["sb-spring-webflux-reactive", "sb-rate-limiting-bucket4j", "sb-distributed-tracing-micrometer"]
          }
        },
        {
          id: "sb-distributed-tracing-micrometer",
          question: "How does Distributed Tracing work in Spring Boot 3 with Micrometer Tracing, OpenTelemetry, and Zipkin?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Micrometer Tracing** (replacing Spring Cloud Sleuth in Boot 3) automatically attaches a shared **`traceId`** (whole request across 10 services) and per-hop **`spanId`** to logs (`MDC`) and propagates them via standard **W3C `traceparent` HTTP/Kafka headers** to Zipkin, Jaeger, or Grafana Tempo.",
            mentalModel: "Think of tracking an international parcel:\n• **`traceId`** is your single customer tracking number from checkout to doorstep across every country.\n• **`spanId`** is each individual warehouse scan along the journey (Gateway -> Order -> Payment -> Kafka) showing exact milliseconds spent at each stop!",
            whatItIs: "**How Spring Boot 3 Instruments Everything Automatically:**\n1. **Replaced Spring Cloud Sleuth**: Boot 3 uses `io.micrometer:micrometer-tracing` + `bridge-otel` (OpenTelemetry).\n2. **Automatic Header Propagation**: As long as you inject Spring's **`RestClient.Builder`**, **`WebClient.Builder`**, or `KafkaTemplate`, Spring auto-injects `traceparent` HTTP/Kafka headers!\n3. **Unified Logs**: `%X{traceId}` and `%X{spanId}` print in every microservice's console log so searching 1 `traceId` in Kibana/Loki shows the whole journey.",
            whyItExists: "• When one checkout hits 12 microservices and times out after 4 seconds, grep logs without a shared `traceId` cannot link which service stalled.",
            flowDiagram: {
              title: "How TraceId & SpanId Flow Across Microservices",
              subtitle: "Micrometer Tracing + OpenTelemetry W3C Header Propagation",
              steps: [
                { step: 1, title: "API Gateway Generates traceId=abc123, spanId=s1", desc: "Logs [gateway, abc123, s1]", icon: "🌐" },
                { step: 2, title: "Calls OrderService with Header traceparent: abc123", desc: "OrderService keeps traceId=abc123, creates new spanId=s2", icon: "📦", highlight: true },
                { step: 3, title: "Publishes Kafka Event with traceparent Header", desc: "PaymentConsumer resumes traceId=abc123, spanId=s3!", icon: "📨" },
                { step: 4, title: "All Spans Exported to Zipkin / Jaeger / Grafana Tempo", desc: "Visual flamegraph shows exact latency of each hop", icon: "📊" }
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# pom.xml dependencies:\n# - org.springframework.boot:spring-boot-starter-actuator\n# - io.micrometer:micrometer-tracing-bridge-otel\n# - io.opentelemetry:opentelemetry-exporter-otlp (or zipkin)\n\n# application.yml\nmanagement:\n  tracing:\n    sampling:\n      probability: 0.10 # Trace 10% in high-volume prod (1.0 in local dev!)\nlogging:\n  pattern:\n    level: \"%5p [${spring.application.name:},%X{traceId:-},%X{spanId:-}]\"",
              explanation: "Keep sampling at `1.0` (100%) in dev/staging, **but drop to `0.05`–`0.10` (5–10%)** in high-traffic prod so telemetry traffic doesn't flood collectors."
            },
            tradeoffs: "• **Manual `new RestClient` Trap**: Calling `RestClient.create()` or `new Thread(...)` manually **breaks** `traceId` propagation! Always use injected `RestClient.Builder` and Spring's `TaskDecorator` / Micrometer `ContextSnapshot`.",
            followUpQuestions: [
              {
                "question": "What is Baggage in Micrometer Tracing?",
                "answer": "• Custom business keys (like `tenantId` or `region`) attached to the trace context so they travel automatically across HTTP and Kafka hops without editing API signatures."
              },
              {
                "question": "How do logs in Logback automatically include `[traceId, spanId]` in Spring Boot 3 without manually passing MDC everywhere?",
                "answer": "`micrometer-tracing-bridge-otel` automatically populates SLF4J MDC fields `traceId` & `spanId` cleanly on request threads (plus `Hooks.enableAutomaticContextPropagation()` for Reactor/Async threads!)."
              }
            ],
            usedInProduction: "• Backbone of production debugging in Grafana Tempo, Datadog APM, AWS X-Ray, and Jaeger across microservice clouds.",
            relatedTopics: ["sb-micrometer-prometheus", "sb-async-task-executor", "sb-kafka-spring-boot"]
          }
        },
        {
          id: "sb-centralized-config-server",
          question: "How does Spring Cloud Config Server work and how do you achieve dynamic property reload with @RefreshScope?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Spring Cloud Config Server** serves shared configuration files for all microservices from one central **Git repository** (or Vault). Microservices pull config on startup via `spring.config.import=configserver:...`. Annotating beans with **`@RefreshScope`** lets them pick up updated settings live when `POST /actuator/refresh` is called — no pod restart needed!",
            mentalModel: "Think of digital price boards at a grocery chain:\n• Instead of shutting down 50 stores to reprint menus (`redeploying 50 Docker pods`), corporate edits one Git file.\n• Calling `/actuator/refresh` (or `/busrefresh`) updates the live display boards (`@RefreshScope` beans) instantly.",
            whatItIs: "**How It Works:**\n1. **Central Git Repo**: Stores `application.yml`, `order-service-prod.yml`, etc. with full Git version history & rollback!\n2. **Config Client Boot**: Microservices set `spring.config.import=configserver:http://config-server:8888`.\n3. **`@RefreshScope` Proxy**: Wraps target bean in a lazy reloadable proxy. On `/actuator/refresh`, Spring destroys the old bean instance and recreates it cleanly with updated values on next call.",
            whyItExists: "• Prevents copying identical timeouts, feature flags, and queue names across 40 Git repositories.",
            flowDiagram: {
              title: "Centralized Config + Live @RefreshScope Reload",
              subtitle: "Updating microservice settings without restarting Kubernetes pods",
              steps: [
                { step: 1, title: "Dev Pushes New Property to Central Config Git Repo", desc: "e.g., features.new-checkout=true", icon: "📝" },
                { step: 2, title: "Spring Cloud Config Server Serves Updated Properties", desc: "Reads latest commit from Git / Vault", icon: "⚙️" },
                { step: 3, title: "POST /actuator/refresh (or /actuator/busrefresh)", desc: "Triggers Environment update + clears @RefreshScope proxy cache", icon: "🔄", highlight: true },
                { step: 4, title: "Next Call Re-creates @RefreshScope Bean Fresh", desc: "Feature flag flips instantly with ZERO downtime!", icon: "🚀" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// application.yml in microservice:\n// spring.config.import: optional:configserver:http://config-server:8888\n// management.endpoints.web.exposure.include: health,refresh\n\n@RestController\n@RefreshScope // Proxy swaps instance when /actuator/refresh runs!\npublic class CheckoutFlagController {\n    @Value(\"${features.express-pay:false}\")\n    private boolean expressPay;\n\n    @GetMapping(\"/flags\")\n    public boolean isExpressEnabled() { return expressPay; }\n}",
              explanation: "In a multi-pod Kubernetes cluster, use **Spring Cloud Bus** (`POST /actuator/busrefresh`) with Kafka/RabbitMQ to refresh **every** pod at once instead of hitting 1 pod at a time."
            },
            tradeoffs: "• **Kubernetes Alternative**: Many K8s teams use **Kubernetes ConfigMaps** + `spring.config.import=kubernetes:` (or Stakater Reloader) so pods stay self-contained without needing a separate Config Server.",
            followUpQuestions: [
              {
                "question": "Why isn't /actuator/refresh enough on a 20-pod Kubernetes deployment?",
                "answer": "• Hitting `/actuator/refresh` only reaches the **1 random pod** routed by the load balancer!\n• Use **Spring Cloud Bus** (`/actuator/busrefresh` over Kafka/RabbitMQ) to broadcast the reload to all 20 pods at once."
              },
              {
                "question": "Why does **`@RefreshScope`** break or require care on `@Scheduled` cron jobs or stateful DB `HikariDataSource` beans?",
                "answer": "`@RefreshScope` destroys and lazily recreates proxies on `/actuator/refresh` (`interrupting active pools if placed blindly on DataSources`). Reserve it strictly for stateless config/feature holders (`or use K8s rolling restarts for immutable 12-factor configs!`)."
              }
            ],
            usedInProduction: "• Used for live feature toggles, partner timeouts, and dynamic rate thresholds across Spring Cloud enterprise estates.",
            relatedTopics: ["sb-profiles-external-config", "sb-value-vs-configprops", "sb-actuator-overview"]
          }
        },
        {
          id: "sb-api-versioning",
          question: "What are the 4 main API Versioning strategies in Spring Boot and which is recommended?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The 4 strategies are: **1. URI Path** (`/api/v1/orders` — industry standard!), **2. Request Header** (`X-API-Version: 2`), **3. Media Type / Content Negotiation** (`Accept: application/vnd.company.v2+json`), and **4. Query Parameter** (`/orders?version=2`). **URI Path versioning** wins for public APIs because it is clear, browser-testable, and CDN-cache-friendly.",
            mentalModel: "Think of software editions:\n• **URI Path (`/v1/`, `/v2/`)**: Clear V1 and V2 labels right on the storefront door — impossible to miss.\n• **Header / Accept**: Same door, but clients whisper a secret version header to get the new layout.",
            whatItIs: "**The 4 Approaches Compared Simply:**\n1. **URI Path Versioning (`/api/v1/orders`) — Recommended**: Clear in logs, gateways, Swagger docs, and CDN caches.\n2. **Custom Header (`X-API-Version: 2`)**: Keeps clean resource URLs, harder to test in browsers and needs `Vary` cache headers.\n3. **Accept Header / Media Type (`produces = \"application/vnd.app.v2+json\"`)**: Pure REST style (GitHub API uses this).\n4. **Query Param (`?v=2`)**: Easy to test, pollutes filter parameters.",
            whyItExists: "• Mobile apps can sit on old versions for 6+ months — versioning lets you evolve API schemas safely without breaking existing users.",
            comparisonTable: {
              title: "4 REST API Versioning Strategies",
              headers: ["Strategy", "Example", "Browser/CDN Friendly", "Industry Users"],
              rows: [
                ["**URI Path** (Recommended)", "`GET /api/v1/orders`", "✅ **Best**", "Stripe, Twilio, AWS"],
                ["**Custom Header**", "`X-API-Version: 2`", "❌ Needs `Vary` headers", "Internal enterprise APIs"],
                ["**Accept Media Type**", "`Accept: application/vnd.v2+json`", "❌ Needs `Vary: Accept`", "GitHub API"],
                ["**Query Param**", "`GET /orders?version=2`", "⚠️ Mixes with filters", "Legacy REST integrations"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@RestController\npublic class OrderController {\n    // ✅ 1. URI Path Versioning (Most explicit & cache-friendly)\n    @GetMapping(\"/api/v1/orders/{id}\")\n    public OrderV1 getV1(@PathVariable Long id) { return service.getV1(id); }\n\n    @GetMapping(\"/api/v2/orders/{id}\")\n    public OrderV2 getV2(@PathVariable Long id) { return service.getV2(id); }\n\n    // 2. Custom Header Versioning\n    @GetMapping(value = \"/api/orders/{id}\", headers = \"X-API-VERSION=2\")\n    public OrderV2 getHeaderV2(@PathVariable Long id) { return service.getV2(id); }\n}",
              explanation: "Add a version bump **only** on breaking changes (removing/renaming fields or altering types) — never version up just for adding a safe optional field."
            },
            tradeoffs: "• **Deprecation Rule**: Always support old versions for an announced sunset window (e.g., 6 months) and include HTTP `Deprecation` and `Sunset` headers on v1 responses.",
            followUpQuestions: [
              {
                "question": "When should you create /v2/ vs updating /v1/ in place?",
                "answer": "• **Safe in `/v1/`**: Adding optional new fields to JSON response or optional query filters.\n• **Needs `/v2/`**: Renaming/deleting fields, changing field types (`int` -> `object`), or changing auth/validation contracts."
              },
              {
                "question": "How should OpenAPI / Swagger docs manage simultaneous support for `/v1` and `/v2` endpoints cleanly?",
                "answer": "Use SpringDoc `GroupedOpenApi` slices grouping `@RequestMapping(\"/api/v1/**\")` vs `\"/api/v2/**\"`, marking `/v1` operations `@Deprecated` alongside clear `Sunset` HTTP response headers!"
              }
            ],
            usedInProduction: "• Public developer platforms (Stripe, Twilio) almost universally use URI Path versioning (`/v1/`) for simplicity and gateway routing.",
            relatedTopics: ["sb-rest-1", "sb-content-negotiation", "sb-scn-7"]
          }
        },
        {
          id: "sb-openfeign-http-exchange",
          question: "How do declarative HTTP clients work in Spring Boot (OpenFeign vs @HttpExchange HTTP Interfaces)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Declarative HTTP clients let you call another microservice just by writing a clean Java **interface** (like calling a JPA repository!) — zero `RestTemplate` boilerplate. **`OpenFeign`** was Spring Cloud's standard for years, while Spring Boot 3+ introduced built-in **`@HttpExchange`** interfaces powered natively by `RestClient` or `WebClient` (works with Virtual Threads & GraalVM Native Image!).",
            mentalModel: "Think of Spring Data JPA, but for REST APIs:\n• For databases, you write an interface (`UserRepo`) and Spring writes the SQL code.\n• With `@HttpExchange` / OpenFeign, you write a Java interface (`PaymentApi`) and Spring writes all the HTTP client + JSON serialization code automatically!",
            whatItIs: "**OpenFeign vs Modern `@HttpExchange`:**\n• **Spring Cloud OpenFeign**: Uses Spring MVC annotations (`@GetMapping`), extra Spring Cloud dependency, **no built-in WebFlux support**.\n• **Spring 6 `@HttpExchange` HTTP Interfaces (Boot 3+ Native)**:\n  - Built straight into Spring Framework (zero extra Spring Cloud JAR needed!).\n  - Write `@GetExchange`, `@PostExchange`, `@PathVariable`, `@RequestBody` on a clean interface.\n  - Backed at runtime by **`RestClient`** (sync / Virtual Threads) or **`WebClient`** (reactive `Mono`/`Flux`).\n  - Fully compatible with **GraalVM AOT Native Images**.",
            whyItExists: "• Writing manual URL formatting, headers, and error parsing for 15 downstream microservice calls clutters service classes.",
            comparisonTable: {
              title: "OpenFeign vs Spring 6 @HttpExchange",
              headers: ["Feature", "Spring Cloud OpenFeign", "Spring 6 `@HttpExchange`"],
              rows: [
                ["Extra Dependencies", "Needs `spring-cloud-starter-openfeign`", "**Built into Spring Boot 3**"],
                ["Reactive (`Mono`/`Flux`)", "❌ Blocking only", "✅ Supports both Sync & Reactive"],
                ["GraalVM Native Support", "Limited", "✅ First-class AOT support"],
                ["Recommendation (Boot 3+)", "Legacy Spring Cloud apps", "**Recommended for new Boot 3+ apps**"]
              ]
            },
            flowDiagram: {
              title: "How @HttpExchange Interface Calls Another Microservice",
              subtitle: "Spring generates a runtime proxy backed by RestClient / WebClient",
              steps: [
                { step: 1, title: "OrderService Calls inventoryClient.checkStock(sku)", desc: "Simple typed Java method call — looks like a local service!", icon: "☕" },
                { step: 2, title: "HttpServiceProxyFactory Intercepts Call", desc: "Reads @GetExchange(\"/stock/{sku}\") metadata", icon: "🔌", highlight: true },
                { step: 3, title: "Delegates to RestClient (with Tracing + LoadBalancer)", desc: "Adds W3C traceparent header + calls remote HTTP endpoint", icon: "🌐" },
                { step: 4, title: "Jackson Parses Response -> Returns StockDto", desc: "Zero boilerplate HTTP parsing in business service!", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Declare clean interface (Spring Boot 3+ built-in!)\n@HttpExchange(\"/api/v1/inventory\")\npublic interface InventoryClient {\n    @GetExchange(\"/{sku}\")\n    StockDto getStock(@PathVariable String sku);\n\n    @PostExchange(\"/reserve\")\n    void reserve(@RequestBody ReserveRequest req);\n}\n\n// 2. Wire it up using RestClient.Builder\n@Configuration\npublic class ClientsConfig {\n    @Bean\n    public InventoryClient inventoryClient(RestClient.Builder builder) {\n        RestClient restClient = builder.baseUrl(\"http://inventory-service:8080\").build();\n        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient))\n            .build().createClient(InventoryClient.class);\n    }\n}",
              explanation: "Pass your injected `RestClient.Builder` into `RestClientAdapter` so Micrometer tracing, Jackson, and Resilience4j keep working seamlessly."
            },
            tradeoffs: "• **Exception Mapping**: Remember to configure `.defaultStatusHandler(HttpStatusCode::is4xxClientError, ...)` on `RestClient.Builder` if you want to translate downstream 404/409 responses into clean domain exceptions.\n• **Timeouts always required**: Always configure connect/read timeouts on downstream HTTP clients!",
            followUpQuestions: [
              {
                "question": "Why did the Spring team introduce @HttpExchange instead of keeping OpenFeign?",
                "answer": "• OpenFeign was blocking-only (couldn't return `Mono`/`Flux`), depended on Spring Cloud release trains, and struggled with AOT/GraalVM Native Images — Spring 6 `@HttpExchange` unifies sync (`RestClient`) and reactive (`WebClient`) natively."
              },
              {
                "question": "What advantage do Spring Boot 3.x **`@HttpExchange` HTTP Interfaces** have over third-party Netflix OpenFeign?",
                "answer": "Native `@HttpExchange` runs built directly inside core Spring Framework 6—supporting sync `RestClient`, reactive `WebClient`, virtual threads, and **GraalVM AOT Native Images** seamlessly cleanly without external Feign starter maintenance!"
              }
            ],
            usedInProduction: "• Modern Spring Boot 3.2+ microservices use `@HttpExchange` + `RestClient` + `@CircuitBreaker` cleanly on interface methods.",
            relatedTopics: ["sb-resttemplate-vs-webclient", "sb-circuit-breaker-resilience4j", "sb-service-discovery-eureka"]
          }
        }
      ]
    },
    {
      id: "resilience-fault-tolerance",
      title: "Resilience, Circuit Breakers & Outbox Pattern",
      questions: [
        {
          id: "sb-circuit-breaker-resilience4j",
          question: "How does the Circuit Breaker pattern work in Resilience4j and what are the 3 core state transitions?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Resilience4j **Circuit Breaker** stops one dead downstream service from hanging all threads across your app. It switches between 3 states: **1. `CLOSED`** (normal traffic flows), **2. `OPEN`** (failure rate exceeded e.g. 50% -> calls fail-fast into fallback without waiting!), and **3. `HALF-OPEN`** (after wait timer, sends a few trial calls to see if recovery succeeded).",
            mentalModel: "Think of your home electrical breaker box:\n• Normally the switch stays **`CLOSED`** and electricity flows.\n• If a wire shorts (**50%+ failures**), the breaker trips **`OPEN`** instantly so the house doesn't burn down (**saves your Tomcat thread pool**).\n• After 10 seconds, you test **`HALF-OPEN`** — if the first 5 calls succeed, it snaps back to **`CLOSED`**!",
            whatItIs: "**Exact State Machine Transitions:**\n1. **`CLOSED` (Healthy)**: Tracks last `slidingWindowSize` (e.g. 20) calls. If failures > `failureRateThreshold` (e.g. 50%) -> trips to `OPEN`.\n2. **`OPEN` (Failing Fast)**: Rejects all requests in **< 1ms** with `CallNotPermittedException` -> invokes your `fallbackMethod` immediately without hitting the dead service!\n3. **`HALF-OPEN` (Recovery Check)**:\n  - After `waitDurationInOpenState` (e.g. 10s), permits `5` trial requests. If they succeed -> `CLOSED`\n  - If they fail -> back to `OPEN`!",
            whyItExists: "• Without a Circuit Breaker, a dead downstream service makes every calling thread wait 30s for a TCP timeout — freezing all Tomcat threads and causing a total platform outage.",
            flowDiagram: {
              title: "Resilience4j Circuit Breaker 3-State Machine",
              subtitle: "Preventing cascading failure across microservices",
              phase1Label: "CIRCUIT BREAKER STATE EVALUATION",
              steps: [
                { step: 1, title: "CLOSED State (Healthy Normal Flow)", desc: "Tracks failure % across sliding window (e.g. last 20 calls)", icon: "🟢" }
              ],
              branches: {
                condition: "Did Failure Rate Exceed Threshold (e.g. >= 50%)?",
                options: [
                  {
                    label: "Below Threshold (Healthy)",
                    badgeText: "✓ STAY CLOSED",
                    description: "Calls downstream REST/gRPC API normally",
                    color: "green",
                    steps: [
                      { step: "2a", title: "Normal Downstream Responses Returned", desc: "System stays healthy", icon: "✅" }
                    ]
                  },
                  {
                    label: ">= 50% Failed (Circuit Trips!)",
                    badgeText: "⚡ TRIPS TO OPEN -> HALF-OPEN",
                    description: "Fails fast in <1ms via fallbackMethod",
                    color: "red",
                    steps: [
                      { step: "2b", title: "OPEN: Instant Fallback (Zero Wait!)", desc: "Does NOT waste threads hitting dead dependency", icon: "🛑" },
                      { step: "3b", title: "After 10s -> HALF-OPEN Probe", desc: "Allows 5 test calls: Pass -> CLOSED | Fail -> OPEN", icon: "🔄" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class PaymentGatewayClient {\n    private final RestClient restClient;\n    public PaymentGatewayClient(RestClient restClient) { this.restClient = restClient; }\n\n    @CircuitBreaker(name = \"bankApi\", fallbackMethod = \"paymentFallback\")\n    public PaymentDto charge(PaymentReq req) {\n        return restClient.post().uri(\"/charge\").body(req).retrieve().body(PaymentDto.class);\n    }\n\n    // Fallback MUST match arguments + add Throwable at the end!\n    public PaymentDto paymentFallback(PaymentReq req, Throwable ex) {\n        return new PaymentDto(req.orderId(), \"QUEUED_FOR_RETRY\");\n    }\n}\n\n// application.yml: failureRateThreshold: 50, slidingWindowSize: 20, waitDurationInOpenState: 10s",
              explanation: "Don't forget to ignore HTTP `4xx` client errors (`ignoreExceptions`) so bad user input never accidentally trips the Circuit Breaker open!"
            },
            tradeoffs: "• **4xx Trap**: If a downstream returns `400 Bad Request` or `404 Not Found` because users sent invalid data, configure `ignoreExceptions` — only `5xx` and timeouts should trip a Circuit Breaker!\n• **Hystrix note**: Netflix Hystrix was retired years ago — **Resilience4j** is the official Spring Cloud standard.",
            followUpQuestions: [
              {
                "question": "Why should business exceptions (like 400 Bad Request) be in ignoreExceptions?",
                "answer": "• A `400` means the *caller* passed bad data, not that the downstream server is broken — tripping the Circuit Breaker to `OPEN` would take down valid requests for everyone!"
              },
              {
                "question": "Why must a Circuit Breaker ALWAYS pair with a tight downstream **Timeout** (`connectTimeout` + `readTimeout`)?",
                "answer": "If downstream TCP sockets hang infinitely (`readTimeout = 0`), threads stay stuck forever never returning exceptions or completing calls—so the Circuit Breaker's error/duration ring buffer **never records failures** cleanly to trip OPEN!"
              }
            ],
            usedInProduction: "• Protects every payment bank integration, SMS/email provider, and recommendation call in modern Spring Boot platforms.",
            relatedTopics: ["sb-retry-backoff-pattern", "sb-rate-limiter-resilience4j", "sb-fallback-mechanisms"]
          }
        },
        {
          id: "sb-retry-backoff-pattern",
          question: "How do you implement Retry with Exponential Backoff and Jitter in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use Resilience4j **`@Retry(name = \"...\")`** (or Spring Retry `@Retryable`). Multiply wait delays on every retry (**Exponential Backoff**: `0.5s -> 1s -> 2s`) and add random noise (**Jitter**) so 5,000 failing pods don't retry at the exact same millisecond (**Thundering Herd**).",
            mentalModel: "Think of knocking on a busy door:\n• If 100 people knock every 1 second together, the person inside can never recover.\n• **Exponential Backoff + Jitter** waits `1s + random`, then `2s + random`, then `4s + random`, giving the recovering server breathing room!",
            whatItIs: "**4 Best Practices for Retries:**\n1. **Exponential Backoff**: Double wait time each attempt (`500ms -> 1s -> 2s`).\n2. **Add Jitter (`enableRandomizedWait: true`)**: Randomizes wait duration (`+/-50%`) to avoid synchronized retry waves.\n3. **Retry ONLY Safe Transient Errors**: Retry network timeouts (`IOException`, `ResourceAccessException`) and HTTP `503` — **NEVER retry `400`/`401`/`403`/`404`**!\n4. **Ensure Idempotency**: Only retry `POST` mutations if an `Idempotency-Key` is passed so retries don't double-charge!",
            whyItExists: "• Brief network blips and Kubernetes pod restarts cause ~0.5s hiccups; smart retries turn transient glitches into seamless success.",
            flowDiagram: {
              title: "Retry with Exponential Backoff & Jitter Flow",
              subtitle: "Recovering cleanly from transient 503 / SocketTimeout glitches",
              steps: [
                { step: 1, title: "Attempt 1 Fails (Transient 503 / Timeout)", desc: "Checks retryExceptions — skips retry immediately on 400 Bad Request!", icon: "⚠️" },
                { step: 2, title: "Wait ~500ms + Random Jitter -> Attempt 2", desc: "Jitter prevents all clients from hitting server together", icon: "⏳" },
                { step: 3, title: "If Still Failing -> Wait ~1000ms + Jitter -> Attempt 3", desc: "Exponential multiplier (2.0x) backs off gracefully", icon: "🔄", highlight: true },
                { step: 4, title: "Pass on Attempt 3 OR Trigger Fallback Method", desc: "Never loops infinitely; caps at maxAttempts: 3", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml — Resilience4j Retry Config\nresilience4j:\n  retry:\n    instances:\n      shippingClient:\n        max-attempts: 3\n        wait-duration: 500ms\n        enable-exponential-backoff: true\n        exponential-backoff-multiplier: 2.0 # 500ms -> 1s -> 2s\n        enable-randomized-wait: true        # Jitter!\n        retry-exceptions:\n          - java.io.IOException\n          - org.springframework.web.client.HttpServerErrorException\n        ignore-exceptions:\n          - org.springframework.web.client.HttpClientErrorException # Never retry 4xx!",
              explanation: "Notice `ignore-exceptions` excludes `HttpClientErrorException` (`4xx` errors) — retrying a `400 Bad Request` or `401 Unauthorized` wastes time and hits rate limits."
            },
            tradeoffs: "• **Stacking Trap**: If you put both `@CircuitBreaker` and `@Retry` on one method, make sure `@CircuitBreaker` runs **outer** or **inner** intentionally! By default in Resilience4j, `Retry` wraps `CircuitBreaker` — meaning if Retry succeeds on attempt 2, CircuitBreaker stays clean unless all attempts fail (configurable via `retryAspectOrder`).",
            followUpQuestions: [
              {
                "question": "Why should you NEVER retry non-idempotent POST requests without an Idempotency-Key?",
                "answer": "• If the server charged the customer's card and the response timed out right on the way back, retrying `POST /charge` blindly would **double-charge the customer**!"
              },
              {
                "question": "Why MUST `Retry` sit *outside* `CircuitBreaker` (or strictly retry idempotent GET / keyed POST calls)?",
                "answer": "If `Retry` keeps hammering an already `OPEN` failing service 3x synchronously, it multiplies traffic storms cleanly (`always check predicate: retry IOException/503 ONLY, never retry 400/401/409, and order annotations via resilience4j.aspect-order!`)."
              }
            ],
            usedInProduction: "• Standard protection on S3 uploads, webhook dispatchers, optimistic locking conflicts, and internal gRPC/REST clients.",
            relatedTopics: ["sb-circuit-breaker-resilience4j", "sb-kafka-error-handling-dlt", "sb-fallback-mechanisms"]
          }
        },
        {
          id: "sb-rate-limiter-resilience4j",
          question: "What is the difference between Resilience4j RateLimiter and Bulkhead?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**RateLimiter** caps how many calls happen **over a time period** (e.g., max 50 calls/second to respect a partner API quota). **Bulkhead** caps how many calls run **at the exact same moment in parallel** (e.g., max 5 concurrent threads), stopping one slow PDF/report endpoint from stealing every Tomcat thread and crashing the rest of the app.",
            mentalModel: "Think of a ship vs a stadium turnstile:\n• **RateLimiter**: A stadium turnstile allowing max **50 people per minute** through.\n• **Bulkhead**: Watertight compartments inside a ship's hull — if one slow feature floods with blocked threads, watertight doors isolate it so the rest of the app stays afloat!",
            whatItIs: "**The Two Resilience4j Bulkhead Modes:**\n• **`SEMAPHORE` Bulkhead (Lightweight Default)**: Limits simultaneous calls (`maxConcurrentCalls: 10`) on current threads using a semaphore.\n• **`THREADPOOL` Bulkhead**: Gives slow tasks a separate dedicated bounded thread pool + queue (works nicely with `CompletableFuture`, totally isolates Tomcat threads!).\n\n**Concrete Contrast Example (`Checkout -> PaymentGateway`):**\n• **RateLimiter:** Caps calls at `100 requests/sec` protecting downstream SLA quotas cleanly regardless of speed\n• **Bulkhead:** Caps strictly `20 concurrent active in-flight calls` so if `PaymentGateway` hangs for 10s, Tomcat's remaining 180 threads stay 100% free for product browsing!",
            whyItExists: "• If a third-party PDF service takes 20s to respond, just 200 concurrent users waiting on it would exhaust all 200 Tomcat threads and bring down your `/health` and `/login` endpoints too!",
            comparisonTable: {
              title: "Resilience4j RateLimiter vs Bulkhead",
              headers: ["Dimension", "RateLimiter", "Bulkhead"],
              rows: [
                ["What It Limits", "**Speed over time** (50 req / 1s)", "**Concurrency right now** (max 10 threads)"],
                ["Exception Thrown", "`RequestNotPermitted`", "`BulkheadFullException`"],
                ["Primary Protection", "Stops hitting external vendor quotas (429)", "Stops 1 slow endpoint from draining all threads"],
                ["Best For", "Calling rate-capped Google/Stripe APIs", "Isolating slow legacy mainframes / heavy exports"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class ExportService {\n    // Only 5 heavy PDF exports can run concurrently — protects rest of app!\n    @Bulkhead(name = \"pdfExport\", type = Bulkhead.Type.SEMAPHORE, fallbackMethod = \"busyFallback\")\n    public byte[] generatePdf(ExportReq req) {\n        return pdfEngine.render(req);\n    }\n\n    public byte[] busyFallback(ExportReq req, BulkheadFullException ex) {\n        throw new ServiceBusyException(\"Export queue full — retry in a few seconds\");\n    }\n}\n\n// application.yml: resilience4j.bulkhead.instances.pdfExport.maxConcurrentCalls=5",
              explanation: "If 6 users click Export PDF at once, 5 run cleanly and the 6th gets a graceful `busyFallback` instead of stalling `/login` or `/checkout`."
            },
            tradeoffs: "• **`THREADPOOL` Bulkhead Gotcha**: Runs in a separate thread pool — so `MDC` logging traceId and `SecurityContext` won't carry over automatically unless decorated.\n• **Annotation Execution Order**: When stacking Resilience4j annotations on one method, default order is: `Retry (outer) -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead (inner)`.",
            followUpQuestions: [
              {
                "question": "When would you use ThreadPoolBulkhead over SemaphoreBulkhead?",
                "answer": "• When calling a completely untrusted slow external API with async `CompletableFuture` where you want a strict hard timeout (`TimeLimiter`) + isolated queue separate from Tomcat's request pool."
              },
              {
                "question": "Why isn't Resilience4j's in-memory `RateLimiter` sufficient for global API quota throttling across 12 Kubernetes Pods?",
                "answer": "Resilience4j counts permits solely *per local JVM heap* (`12 pods * 100/s = 1,200/s total leaked!`). Enforce distributed global API quotas at the Edge Gateway backed cleanly by atomic Redis Lua / Bucket4j counters!"
              }
            ],
            usedInProduction: "• E-commerce apps wrap heavy PDF invoice exports and slow shipping-rate partner integrations inside Bulkheads so core checkout always stays fast.",
            relatedTopics: ["sb-circuit-breaker-resilience4j", "sb-rate-limiting-bucket4j", "sb-async-task-executor"]
          }
        },
        {
          id: "sb-fallback-mechanisms",
          question: "What are the common Fallback Strategies in microservices when downstream calls fail?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The 4 proven fallback patterns are: **1. Stale Cache Fallback** (serve slightly old Redis data), **2. Graceful Degradation** (hide non-critical widgets like Recommended Items while letting users still buy!), **3. Default/Static Value** (return curated top sellers), and **4. Async Queue / Outbox** (save write to DB/Kafka for later retry and return `202 Accepted`).",
            mentalModel: "Think of Netflix when personalization crashes:\n• Instead of showing a giant `500 Internal Server Error` screen, Netflix silently swaps Picked for You with a cached generic **Top 10 Today** list — you still hit Play happily!",
            whatItIs: "**Choosing the Right Fallback:**\n1. **Cached Data Fallback (Reads)**: Keep a backup copy in Redis (`rec:user:42`) or Caffeine local cache and serve stale data if the live service drops.\n2. **Graceful Degradation (Non-Critical UI)**: Skip optional features (product reviews, loyalty points preview) so core `/checkout` keeps running at 100%.\n3. **Default Static Response**: Return empty `[]` or curated defaults instead of throwing exceptions.\n4. **Async Defer / Outbox (Writes)**: Never fake a Payment Success fallback! Queue the mutation into a DB Outbox / Kafka retry topic and tell the client `202 Accepted (Processing)`.",
            whyItExists: "• On a modern webpage assembled from 20 microservices, if even 1 non-critical service has 99.9% uptime and fails without a fallback, the entire page breaks.",
            flowDiagram: {
              title: "Graceful Microservice Fallback Decision Tree",
              subtitle: "How to degrade gracefully when a Circuit Breaker opens",
              steps: [
                { step: 1, title: "Downstream Microservice Fails / Circuit OPEN", desc: "Resilience4j redirects to fallbackMethod", icon: "⚡" }
              ],
              branches: {
                condition: "Is the Operation a Read Query or a Write Mutation?",
                options: [
                  {
                    label: "Read Operation (Recommendations, Reviews)",
                    badgeText: "✓ CACHE / DEGRADED READ",
                    description: "Serve stale Redis cache or static top-10 list",
                    color: "green",
                    steps: [
                      { step: "2a", title: "Return Stale Redis Cache / Default List", desc: "Page still loads seamlessly with 200 OK!", icon: "✨" }
                    ]
                  },
                  {
                    label: "Write Mutation (Billing, Webhook, Email)",
                    badgeText: "📥 ASYNC QUEUE / FAIL HONESTLY",
                    description: "NEVER fake success on payments!",
                    color: "amber",
                    steps: [
                      { step: "2b", title: "Queue in Outbox / Kafka -> HTTP 202 (or 503)", desc: "Retried safely in background or returns clear retryable error", icon: "🗄️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class RecommendationService {\n    private final RedisTemplate<String, List<ProductDto>> redis;\n\n    @CircuitBreaker(name = \"recService\", fallbackMethod = \"fallbackRecommendations\")\n    public List<ProductDto> getPersonalized(String userId) {\n        return recClient.fetchPersonalized(userId);\n    }\n\n    public List<ProductDto> fallbackRecommendations(String userId, Throwable ex) {\n        List<ProductDto> cached = redis.opsForValue().get(\"rec:\" + userId);\n        return (cached != null) ? cached : staticTrendingProducts();\n    }\n}",
              explanation: "If the personalization microservice goes down, users still see their last cached suggestions or global trending products with zero error banners."
            },
            tradeoffs: "• **Critical Financial Rule**: NEVER write a silent stub fallback for money debits, stock reservations, or auth checks — fail loudly (`503`) or queue safely into an async **Transactional Outbox**!",
            followUpQuestions: [
              {
                "question": "Why must a fallback method check Throwable parameter carefully?",
                "answer": "• With Resilience4j `@CircuitBreaker`, you can declare multiple overloaded fallback methods (e.g., one for `CallNotPermittedException` and one for general `Throwable`) so distinct failure causes get tailored handling."
              },
              {
                "question": "Why must you NEVER return a stale cached `500 -> fallback empty list []` silently on critical Write/Payment mutations?",
                "answer": "Fallbacks (`cached stale reads`, `default recommendations`) work safely cleanly for Read UX—on Writes (`placeOrder`, `chargeCard`), silently returning success fallbacks misleads customers (`fail fast or queue reliably to Outbox/DLQ!`)."
              }
            ],
            usedInProduction: "• Used across Amazon product pages, Netflix home screens, and Uber surge/ETA displays so minor subsystem outages stay invisible to users.",
            relatedTopics: ["sb-circuit-breaker-resilience4j", "sb-outbox-pattern", "sb-caching-redis"]
          }
        },
        {
          id: "sb-cqrs-event-sourcing",
          question: "What is the CQRS (Command Query Responsibility Segregation) pattern in Spring Boot microservices?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**CQRS** splits writes (**Commands**) and reads (**Queries**) into separate models/databases. Writes go to a strict relational DB (**PostgreSQL**) for ACID safety and emit a **Kafka event**; reads hit a fast, denormalized read store (**Elasticsearch / Redis / Mongo**) updated asynchronously from those events.",
            mentalModel: "Think of editing vs reading a textbook:\n• Authors edit clean, normalized chapters in a master manuscript (**Write/Command DB**).\n• Readers search a pre-built, hyper-fast keyword index & summary sheets (**Read/Query DB**), updated automatically whenever chapters are published.",
            whatItIs: "**Why Separate Writes from Reads:**\n• **Write Side (`OrderCommandService`)**: Handles rules, locking, validation, normalized 3NF PostgreSQL tables -> emits `OrderCreatedEvent`.\n• **Read Side (`OrderQueryService`)**: Serves complex search, dashboard aggregations, and full-text filtering in <5ms from Elasticsearch/Mongo without heavy 8-table SQL joins.\n• **Eventual Consistency**: Read views lag behind writes by ~10–100 milliseconds while Kafka syncs them.",
            whyItExists: "• In read-heavy apps (100 reads per 1 write), complex UI search queries with `LIKE '%...%'` and 10 joins destroy write database performance.",
            comparisonTable: {
              title: "Command (Write) Side vs Query (Read) Side",
              headers: ["Aspect", "Command Side (Writes)", "Query Side (Reads)"],
              rows: [
                ["Database", "PostgreSQL / MySQL (Normalized 3NF)", "Elasticsearch / MongoDB / Redis (Denormalized)"],
                ["Optimizes For", "Data integrity, ACID, locking", "Sub-10ms search, filtering, zero joins"],
                ["Scaling", "Scaled via sharding / queues", "Scaled easily via replicas"]
              ]
            },
            flowDiagram: {
              title: "CQRS Dual-Model Sync Architecture in Spring Boot",
              subtitle: "Separating transactional PostgreSQL writes from blazing-fast Elasticsearch reads",
              steps: [
                { step: 1, title: "Client Sends POST /orders (Write Command)", desc: "Handled by OrderCommandService -> Validates rules", icon: "✍️" },
                { step: 2, title: "Saves Normalized Tables in PostgreSQL + Outbox", desc: "ACID transaction guarantees consistency", icon: "🗄️" },
                { step: 3, title: "Kafka Broadcasts OrderCreatedEvent", desc: "Decoupled async sync to read side", icon: "📨", highlight: true },
                { step: 4, title: "Query Projector Updates Elasticsearch Index", desc: "GET /orders/search reads pre-joined document in <5ms!", icon: "⚡" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Write / Command Service (PostgreSQL)\n@Service\npublic class OrderCommandService {\n    @Transactional\n    public UUID createOrder(CreateOrderCmd cmd) {\n        Order order = orderRepo.save(new Order(cmd));\n        outboxRepo.save(OutboxEvent.of(\"ORDER_CREATED\", order)); // Syncs via Kafka\n        return order.getId();\n    }\n}\n\n// 2. Read / Query Service (Elasticsearch — zero SQL joins!)\n@Service\npublic class OrderQueryService {\n    public Page<OrderView> searchOrders(String text, Pageable page) {\n        return elasticOrderRepo.findByFullText(text, page);\n    }\n}",
              explanation: "Notice `OrderCommandService` stays strictly transactional on Postgres while `OrderQueryService` hits Elasticsearch with zero heavy relational joins."
            },
            tradeoffs: "• **Not for simple CRUD!**: Don't add CQRS + two databases if a single Postgres table with Read Replicas and DTO Projections works fine — CQRS adds **eventual consistency** and operational complexity.\n• **UI staleness tip**: After a user submits a POST write, return the created ID/DTO immediately from the command or show optimistic UI updates instead of refreshing the read index 5ms later.",
            followUpQuestions: [
              {
                "question": "How is Event Sourcing different from CQRS?",
                "answer": "• **CQRS**: Just splits Read model vs Write model (your write DB can still be normal current-state tables).\n• **Event Sourcing**: Stores **every change as an immutable event log** (`MoneyDeposited`, `MoneyWithdrawn`) instead of overwriting a balance column — current balance is derived by replaying events."
              },
              {
                "question": "How do Spring Boot UI apps solve the awkward 500ms **Eventual Consistency Lag** after saving a Command in CQRS?",
                "answer": "1. Return saved entity DTO/ID immediately in Command `201 Created` (`optimistic UI`). 2. Track read-model offset (`Wait until read-projection catches up to seq #42`). 3. Route short read-your-own-writes straight to primary!"
              }
            ],
            usedInProduction: "• Powers e-commerce product search catalogs (Postgres master -> Debezium/Kafka -> Elasticsearch) and bank transaction feeds.",
            relatedTopics: ["sb-outbox-pattern", "sb-kafka-spring-boot", "sb-transaction-readonly"]
          }
        },
        {
          id: "sb-outbox-pattern",
          question: "What is the Transactional Outbox Pattern and how does it prevent dual-write data inconsistency?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Saving to PostgreSQL **and** calling `kafkaTemplate.send()` separately is the **Dual-Write Problem** — if one succeeds and the app crashes before the other, data becomes corrupted! The **Outbox Pattern** writes the business entity AND an `outbox_events` row inside the **same local DB transaction**; a separate **Debezium CDC** or poller then safely publishes those outbox rows to Kafka.",
            mentalModel: "Think of mailing an invoice:\n• **Dual-Write Risk**: Writing the bill in your ledger and immediately driving to the post office — if your car breaks down halfway, the customer never gets billed!\n• **Outbox Pattern**: Drop the stamped letter into your desk **Outgoing Mail Tray** (`outbox` table) right as you sign the ledger (`1 ACID transaction`). A reliable mail courier (`Debezium CDC`) guarantees it reaches Kafka!",
            whatItIs: "**Step-by-Step How Outbox Guarantees Zero Lost Events:**\n1. **Single ACID Transaction**: Inside `@Transactional`, save your `Order` row **AND** insert an `OutboxEvent` JSON row into Postgres.\n   - If anything fails, **BOTH roll back together** — never a partial update!\n2. **Relay to Kafka (2 Ways)**:\n   - **Option A — Debezium CDC (Best)**: Watches Postgres Write-Ahead Log (WAL) continuously and streams new `outbox` rows straight to Kafka in milliseconds.\n   - **Option B — Scheduled Poller (Simple)**: A `@Scheduled` + ShedLock job polls `WHERE published = false` every 1–5s and emits to Kafka.\n3. **Idempotent Consumers**: Outbox guarantees **at-least-once** publishing (if relay crashes right before marking `published = true`, it may resend once), so consumers stay idempotent!",
            whyItExists: "• Kafka and PostgreSQL don't share transactions — calling `kafkaTemplate.send()` inside `@Transactional` still lets DB commit succeed while Kafka fails (or Kafka send succeed right before DB rolls back!).",
            flowDiagram: {
              title: "Transactional Outbox Pattern (Solving Dual-Write)",
              subtitle: "100% atomic DB write + guaranteed asynchronous Kafka delivery",
              steps: [
                { step: 1, title: "OrderService Opens ONE Local @Transactional", desc: "Zero distributed 2PC locks across Kafka & Postgres", icon: "🔐" },
                { step: 2, title: "Saves Row to `orders` AND Row to `outbox` Table", desc: "Either BOTH commit together or BOTH roll back together!", icon: "🗄️", highlight: true },
                { step: 3, title: "Debezium CDC Reads Postgres Transaction Log (WAL)", desc: "No heavy polling queries on production tables", icon: "📡" },
                { step: 4, title: "Publishes Event to Kafka Topic Cleanly", desc: "Guaranteed At-Least-Once event delivery!", icon: "📨" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class OrderService {\n    private final OrderRepository orderRepo;\n    private final OutboxRepository outboxRepo;\n\n    @Transactional(rollbackFor = Exception.class)\n    public Order createOrder(OrderRequest req) {\n        Order saved = orderRepo.save(new Order(req));\n\n        // Written atomically in the EXACT SAME DB transaction — no direct kafkaTemplate call!\n        outboxRepo.save(new OutboxMessage(\n            UUID.randomUUID(), \"Order\", saved.getId().toString(),\n            \"ORDER_CREATED\", toJson(saved)\n        ));\n        return saved;\n    }\n}",
              explanation: "Notice we do NOT call `kafkaTemplate.send()` inside `@Transactional` — Debezium CDC (or an outbox poller) picks up `outbox` rows asynchronously after commit."
            },
            tradeoffs: "• **Table Bloat Warning**: Delete or partition old published `outbox` rows regularly (Debezium even reads deletes from the WAL if configured with `Outbox Event Router`, so rows can be deleted immediately after insert!).\n• **Consumers must be idempotent**: Outbox delivers at-least-once (duplicates possible during restarts).",
            followUpQuestions: [
              {
                "question": "Why is Debezium CDC preferred over a @Scheduled SQL poller on the outbox table?",
                "answer": "• **Zero polling DB load**: Debezium reads the database transaction log (WAL / Binlog) directly instead of hitting `SELECT * FROM outbox` every 500ms.\n• **Sub-10ms latency** and preserves exact database commit ordering."
              },
              {
                "question": "Compare **Outbox Scheduled Poller** (`@Scheduled`) vs **Debezium Log-Mining CDC** inside Spring Boot.",
                "answer": "A simple 500ms `@Scheduled SELECT ... FOR UPDATE SKIP LOCKED` poller takes 15 minutes with zero extra Kafka Connect infra cleanly up to ~1k events/sec; **Debezium WAL CDC** eliminates DB polling locks completely at extreme high throughput (`20k+ events/s`)."
              }
            ],
            usedInProduction: "• Standard architecture pattern at Uber, Airbnb, and Shopify for reliable order & payment microservice event publishing.",
            relatedTopics: ["sb-kafka-idempotent-consumer", "sb-distributed-transactions-saga", "sb-kafka-spring-boot"]
          }
        }
      ]
    },
    {
      id: "messaging-async-events",
      title: "Messaging, Kafka & Event Architecture",
      questions: [
        {
          id: "sb-kafka-spring-boot",
          question: "How do you integrate Apache Kafka in Spring Boot with @KafkaListener, KafkaTemplate, and consumer offset commits?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `spring-kafka`, produce events using **`KafkaTemplate.send(topic, key, payload)`** (pass entity ID as **key** so related events stay ordered in the same partition!), and consume events using **`@KafkaListener(topics = ..., groupId = ...)`**. Switch critical financial consumers to **`AckMode.MANUAL_IMMEDIATE`** so offsets commit only *after* business processing succeeds.",
            mentalModel: "Think of an append-only assembly conveyor belt:\n• **`KafkaTemplate`** puts numbered parcels onto specific lanes (**Partitions**) based on `orderId` key.\n• **`@KafkaListener`** reads boxes one by one and moves a bookmark (**Offset**) forward only after successfully saving to Postgres (`ack.acknowledge()`).",
            whatItIs: "**Core Spring Kafka Rules for Production:**\n• **Always Use a Partition Key**: `kafkaTemplate.send(\"orders\", event.orderId(), event)` keeps `Created -> Paid -> Shipped` for the same order in **strict order** inside one partition!\n• **Manual Offset Commits**: Default `AckMode.BATCH` auto-commits after polling batches. Use `AckMode.MANUAL_IMMEDIATE` + `Acknowledgment ack` on payments so crashes mid-processing re-read safely.\n• **Scale Concurrency Smartly**: Set `@KafkaListener(concurrency = \"3\")` — max useful total threads across all pods equals the topic's **partition count**!",
            whyItExists: "• Kafka buffers spikes cleanly, survives downstream outages, lets multiple independent services react to events (`Order -> Billing, Email, Analytics`), and retains history for replay.",
            flowDiagram: {
              title: "Spring Boot Kafka Producer & Manual-Ack Consumer Flow",
              subtitle: "Partition key ordering + safe offset commitment",
              steps: [
                { step: 1, title: "Producer Calls kafkaTemplate.send(topic, orderId, event)", desc: "Hashes orderId to pick consistent Partition # (keeps order!)", icon: "📤" },
                { step: 2, title: "Kafka Broker Appends Event to Partition Log", desc: "Stored durably on disk with sequential offset", icon: "📚" },
                { step: 3, title: "@KafkaListener Consumes Record & Processes in DB", desc: "Consumer Group ensures each partition goes to 1 consumer", icon: "⚙️", highlight: true },
                { step: 4, title: "Calls ack.acknowledge() (MANUAL_IMMEDIATE)", desc: "Commits consumer offset ONLY AFTER DB commit succeeds!", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Component\npublic class InventoryConsumer {\n    private final InventoryService service;\n    public InventoryConsumer(InventoryService service) { this.service = service; }\n\n    // application.yml -> spring.kafka.listener.ack-mode: manual_immediate\n    @KafkaListener(topics = \"order-events\", groupId = \"inventory-svc\", concurrency = \"3\")\n    public void onOrderEvent(OrderEvent event, Acknowledgment ack) {\n        service.reserveStock(event); // Throws on DB error -> prevents ack -> triggers retry/DLT!\n        ack.acknowledge();           // Committed ONLY on success!\n    }\n}",
              explanation: "Never wrap the whole listener in a blind `try/catch` that calls `ack.acknowledge()` on error — let failures reach Spring Kafka's `DefaultErrorHandler` so retries or DLT work!"
            },
            tradeoffs: "• **Concurrency Cap**: If a topic has 6 partitions, running 10 consumer threads leaves 4 threads sitting idle — always match partition counts to max desired consumer concurrency.",
            followUpQuestions: [
              {
                "question": "What causes Kafka Consumer Group Rebalancing, and how do you avoid long pauses?",
                "answer": "• Rebalancing happens when a pod scales up, restarts, or takes longer than `max.poll.interval.ms` (5m) to process a batch.\n• Keep batches small (`max-poll-records: 50`), offload slow work, and enable **CooperativeStickyAssignor** to avoid stop-the-world pauses across all partitions!"
              },
              {
                "question": "Why set **`spring.kafka.listener.ack-mode=MANUAL_IMMEDIATE`** vs automatic batch offsets cleanly in high-integrity listeners?",
                "answer": "Paired cleanly with `enable.auto.commit=false`, manual acking commits consumer offsets strictly *after* your DB business logic succeeds cleanly—avoiding losing unpersisted messages during sudden pod crashes (`still enforce idempotency on duplicates!`)."
              }
            ],
            usedInProduction: "• Powers high-throughput event pipelines (clicks, payments, orders, CDC events) across Spring Boot enterprise microservices.",
            relatedTopics: ["sb-kafka-error-handling-dlt", "sb-kafka-idempotent-consumer", "sb-outbox-pattern"]
          }
        },
        {
          id: "sb-kafka-error-handling-dlt",
          question: "How do you handle Kafka consumer errors using Retries and Dead Letter Topics (DLT) in Spring Boot?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Configure Spring Kafka's **`DefaultErrorHandler`** with a **`BackOff`** policy and a **`DeadLetterPublishingRecoverer`** (or use **`@RetryableTopic`** for non-blocking retry topics). Transient failures retry 3 times; corrupt poison pill messages (or exhausted retries) automatically move to a **`.DLT` topic** so the main partition never gets blocked.",
            mentalModel: "Think of airport luggage scanning:\n• If one suitcase has a jammed tag, the belt retries scanning 3 times.\n• If it's completely broken (`Poison Pill`), a mechanical arm pushes it onto a **side inspection lane (`orders.DLT`)** so the 10,000 suitcases behind it keep moving!",
            whatItIs: "**Why Poison Pills Freeze Kafka Without a DLT:**\n• If a consumer crashes forever on 1 malformed JSON message, it keeps re-reading that exact offset in an infinite crash loop — **blocking every single message behind it on that partition**!\n\n**2 Clean Ways to Handle Failures in Spring Kafka:**\n1. **`DefaultErrorHandler` + `DeadLetterPublishingRecoverer` (Blocking Retries)**: Fast simple retries (e.g., 3 x 1s), then moves failed message to `<topic>-dlt` / `<topic>.DLT`. Mark `DeserializationException` as **not retryable** (skip straight to DLT!).\n2. **`@RetryableTopic` (Non-Blocking Retry Topics)**: Automatically routes failures to delayed side topics (`orders-retry-1000`, `orders-retry-5000`, `orders-dlt`) so normal partition traffic doesn't even pause during backoffs!",
            whyItExists: "• Guarantees zero silent data loss while keeping Kafka partitions flowing continuously during bad payloads or downstream blips.",
            flowDiagram: {
              title: "Kafka Retry & Dead Letter Topic (DLT) Error Flow",
              subtitle: "Stopping corrupt Poison Pill messages from stalling an entire partition",
              steps: [
                { step: 1, title: "@KafkaListener Fails Processing Message", desc: "DB blip or corrupt JSON payload", icon: "⚠️" },
                { step: 2, title: "DefaultErrorHandler Checks Exception Type", desc: "Skip retries immediately for DeserializationException", icon: "🔍" }
              ],
              branches: {
                condition: "Retry Attempts Remaining (e.g. 3 Attempts)?",
                options: [
                  {
                    label: "Transient Error (Retries Left)",
                    badgeText: "🔄 BACKOFF RETRY",
                    description: "Retries after BackOff delay",
                    color: "amber",
                    steps: [
                      { step: "3a", title: "Wait BackOff (1s / Exponential) & Re-try", desc: "If downstream recovers -> acks cleanly!", icon: "⏳" }
                    ]
                  },
                  {
                    label: "Retries Exhausted / Poison Pill",
                    badgeText: "📥 SEND TO .DLT TOPIC",
                    description: "Unblocks partition immediately",
                    color: "red",
                    steps: [
                      { step: "3b", title: "DeadLetterPublishingRecoverer -> order-events.DLT", desc: "Alerts ops team; partition moves forward to next record!", icon: "🚑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// Non-blocking Retry Topics + DLT in ONE Annotation (Spring Kafka 2.7+ / Boot 3)!\n@Component\npublic class OrderConsumer {\n    @RetryableTopic(\n        attempts = \"4\", // 1 initial + 3 non-blocking retries\n        backoff = @Backoff(delay = 1000, multiplier = 2.0),\n        exclude = {IllegalArgumentException.class, DeserializationException.class}\n    )\n    @KafkaListener(topics = \"orders\", groupId = \"billing-group\")\n    public void processOrder(OrderEvent event) { /* ... */ }\n\n    @DltHandler // Automatically catches exhausted / excluded poison pills!\n    public void handleDlt(OrderEvent event, @Header(KafkaHeaders.EXCEPTION_MESSAGE) String err) {\n        log.error(\"Sent to DLT! Order: {}, Reason: {}\", event.orderId(), err);\n    }\n}",
              explanation: "Also remember to wrap `JsonDeserializer` with `ErrorHandlingDeserializer` in `application.yml` so broken JSON triggers DLT cleanly instead of infinite deserializer exceptions!"
            },
            tradeoffs: "• **Ordering Trade-off**: Moving a failing message to a DLT or non-blocking `@RetryableTopic` allows **newer messages for the same customer** to skip ahead — never use DLT/non-blocking retry if strict per-key FIFO ordering cannot tolerate out-of-order updates.",
            followUpQuestions: [
              {
                "question": "How do you prevent broken JSON from crashing a Kafka consumer BEFORE @KafkaListener even runs?",
                "answer": "• Configure **`ErrorHandlingDeserializer`** wrapping `JsonDeserializer` (`spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.ErrorHandlingDeserializer`) so bad JSON is forwarded cleanly into `DefaultErrorHandler` -> DLT."
              },
              {
                "question": "What happens immediately if a non-deserializable corrupt JSON string (`SerializationException`) hits `@KafkaListener` without `ErrorHandlingDeserializer`?",
                "answer": "Without wrapping JSON deserializers inside Spring Kafka's **`ErrorHandlingDeserializer`**, the poison pill fails BEFORE entering your listener or `DefaultErrorHandler`—crashing the consumer polling thread in an endless crash loop forever!"
              }
            ],
            usedInProduction: "• Standard resilience pattern in every Kafka microservice\n• SRE teams set alerts on `.DLT` consumer lag and replay fixed messages from DLT back to the main topic.",
            relatedTopics: ["sb-kafka-spring-boot", "sb-kafka-idempotent-consumer", "sb-retry-backoff-pattern"]
          }
        },
        {
          id: "sb-kafka-idempotent-consumer",
          question: "How do you guarantee Idempotent Message Consumption in Spring Boot Kafka consumers?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Kafka guarantees **At-Least-Once** delivery, meaning duplicate messages WILL happen during consumer restarts or rebalances. Make consumers idempotent (`running twice == running once`) by attaching a unique **`eventId` / `idempotencyKey`**, checking/inserting it into a shared **`processed_events` database table with a `PRIMARY KEY`**, and updating business tables in the **same `@Transactional` DB commit**.",
            mentalModel: "Think of mobile check deposit:\n• If your Wi-Fi drops mid-upload and you tap Deposit twice, the bank checks the **unique check serial number** in its database.\n• Seeing that check #9981 was already deposited, it ignores the duplicate safely without paying you twice!",
            whatItIs: "**Why DB Unique Constraint Beats Check-Then-Act & In-Memory Maps:**\n1. **Never use `HashMap` / local RAM**: Pods restart and Kubernetes runs multiple pods — local RAM forgets what was processed!\n2. **Atomic DB Deduplication (Strongest)**: Insert `eventId` into `processed_events(event_id PK)` inside the **exact same `@Transactional`** block as the business update.\n   - If two pods process the exact same duplicate at the same millisecond, Postgres throws `DataIntegrityViolationException` on the duplicate insert and safely rolls back!\n3. **High-Throughput Alternative**: Redis `SETNX eventId 1 EX 86400` for high-speed deduplication when zero DB hits are desired.",
            whyItExists: "• Even with `enable.idempotence=true` on the Producer, Consumer restarts right *after* saving to DB but *before* `ack.acknowledge()` re-deliver the exact same message — only Consumer-side deduplication prevents double charges!",
            flowDiagram: {
              title: "Atomic Idempotent Kafka Consumer Pattern",
              subtitle: "Preventing double-payments on Kafka rebalances or duplicate deliveries",
              steps: [
                { step: 1, title: "@KafkaListener Receives Event (eventId = UUID)", desc: "Opens single Postgres @Transactional boundary", icon: "📨" },
                { step: 2, title: "INSERT INTO processed_events(event_id) VALUES (:id)", desc: "Protected by Primary Key / Unique Constraint in Postgres!", icon: "🔑", highlight: true }
              ],
              branches: {
                condition: "Did Event ID Already Exist in DB?",
                options: [
                  {
                    label: "New Event ID (Inserted)",
                    badgeText: "✓ PROCESS & COMMIT",
                    description: "Atomic write of business state + eventId",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Execute Business Update & Commit Tx", desc: "Calls ack.acknowledge() cleanly", icon: "✅" }
                    ]
                  },
                  {
                    label: "Duplicate Event ID (PK Conflict)",
                    badgeText: "🛡️ SKIP SAFELY (NO-OP)",
                    description: "Ignore duplicate without charging twice",
                    color: "blue",
                    steps: [
                      { step: "3b", title: "Log Duplicate & Commit Kafka Offset (ack)", desc: "Zero side effects — 100% idempotent!", icon: "🔁" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Component\npublic class IdempotentPaymentConsumer {\n    private final ProcessedEventRepo dedupRepo;\n    private final WalletService walletService;\n\n    @KafkaListener(topics = \"wallet-credits\")\n    @Transactional\n    public void consume(CreditEvent event, Acknowledgment ack) {\n        // Atomic check-and-insert via DB Unique Key (processed_events.event_id):\n        if (dedupRepo.insertIfAbsent(event.eventId()) == 0) {\n            log.info(\"Duplicate event skipped: {}\", event.eventId());\n            ack.acknowledge();\n            return;\n        }\n\n        walletService.creditAccount(event.accountId(), event.amount());\n        ack.acknowledge(); // DB commits dedup + balance atomically first!\n    }\n}",
              explanation: "Using `INSERT INTO processed_events ... ON CONFLICT DO NOTHING` (`insertIfAbsent`) eliminates race conditions completely even under parallel consumers."
            },
            tradeoffs: "• **Table Growth Management**: Remember to run a nightly cleanup job (`DELETE WHERE created_at < NOW() - INTERVAL '7 days'`) or partition `processed_events` by date so the deduplication table doesn't grow forever.\n• **Always attach `eventId`**: Producers (and Outbox tables) must generate a stable `UUID eventId` once before publishing, never during retry!",
            followUpQuestions: [
              {
                "question": "Does setting enable.idempotence=true on KafkaProducer solve consumer duplicates?",
                "answer": "• **No!** `enable.idempotence=true` (default in modern Kafka) only stops duplicates between **Producer -> Broker**.\n• Duplicates between **Broker -> Consumer** (during rebalances or restarts) STILL require consumer-side idempotency."
              },
              {
                "question": "How do you prevent race conditions cleanly when two consumer threads receive duplicate redeliveries at the exact same millisecond?",
                "answer": "Don't check `existsById()` in Java memory first (`check-then-act race!`)! Simply execute Postgres **`INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT DO NOTHING`** inside the SAME `@Transactional` boundary (`checks uniqueness atomically inside DB!`)."
              }
            ],
            usedInProduction: "• Mandatory in every fintech wallet, billing, and order fulfillment Kafka consumer.",
            relatedTopics: ["sb-kafka-spring-boot", "sb-outbox-pattern", "sb-kafka-error-handling-dlt"]
          }
        },
        {
          id: "sb-spring-events-applicationlistener",
          question: "How do Spring Application Events work and how does @TransactionalEventListener solve race conditions?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Publish in-process domain events via **`ApplicationEventPublisher.publishEvent(...)`** and listen with `@EventListener`. However, a normal `@EventListener` runs immediately *inside* an uncommitted database transaction — switch to **`@TransactionalEventListener(phase = AFTER_COMMIT)`** so emails or Kafka messages ONLY fire **after** Postgres actually commits successfully!",
            mentalModel: "Think of mailing wedding invitations:\n• **`@EventListener`**: Sends invitations right as you step into city hall — if the paperwork falls through (`Transaction Rollback`), guests arrive for a wedding that doesn't exist!\n• **`@TransactionalEventListener(AFTER_COMMIT)`**: Waits until the certificate is officially signed (`DB Commit`) before dropping invitations in the mailbox!",
            whatItIs: "**Why `@TransactionalEventListener` Fixes Two Classic Bugs:**\n1. **Ghost Side-Effects**: Never sends Order Confirmed! emails if an error later rolls back the `Order` transaction.\n2. **Async Race Conditions**: If an `@Async @EventListener` reads `orderRepo.findById(event.id())` on a background thread *before* the main transaction commits, Postgres hides the uncommitted row (**NotFound bug**!). `AFTER_COMMIT` waits until the row is truly visible to other threads!",
            whyItExists: "• Decouples core domain services from side-effects (emails, audit logs, cache eviction, circular dependency breaks) without adding Kafka overhead inside a single app.",
            flowDiagram: {
              title: "@EventListener vs @TransactionalEventListener(AFTER_COMMIT)",
              subtitle: "Preventing ghost emails and async DB read-before-commit race conditions",
              steps: [
                { step: 1, title: "OrderService (@Transactional) Saves Order & Calls publishEvent()", desc: "Order row inserted in Postgres, NOT committed yet!", icon: "📦" }
              ],
              branches: {
                condition: "Which Listener Annotation Handles the Event?",
                options: [
                  {
                    label: "Plain @EventListener (Risky inside Tx)",
                    badgeText: "⚠️ RUNS BEFORE COMMIT",
                    description: "Fires even if DB transaction rolls back 2ms later!",
                    color: "amber",
                    steps: [
                      { step: "2a", title: "Sends Email / Async Fails Reading Row", desc: "Ghost confirmation email or ObjectNotFound bug!", icon: "🐛" }
                    ]
                  },
                  {
                    label: "@TransactionalEventListener(AFTER_COMMIT)",
                    badgeText: "✓ FIRES ONLY ON DB COMMIT",
                    description: "Discarded automatically if main Tx rolls back",
                    color: "green",
                    steps: [
                      { step: "2b", title: "DB Commits Cleanly -> Listener Sends Email / Evicts Cache", desc: "Safe! Other @Async threads can also read new row!", icon: "🚀" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "public record OrderPlacedEvent(UUID orderId, String email) {}\n\n@Service\npublic class OrderService {\n    private final ApplicationEventPublisher publisher;\n    public OrderService(ApplicationEventPublisher publisher) { this.publisher = publisher; }\n\n    @Transactional\n    public void placeOrder(Order order) {\n        orderRepo.save(order);\n        publisher.publishEvent(new OrderPlacedEvent(order.getId(), order.getEmail()));\n    }\n}\n\n@Component\npublic class OrderNotificationListener {\n    @Async\n    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT) // Waits for commit!\n    public void onOrderPlaced(OrderPlacedEvent event) {\n        emailService.sendConfirmation(event.email(), event.orderId());\n    }\n}",
              explanation: "If the listener itself needs to write a new DB row inside `AFTER_COMMIT`, annotate it with `@Transactional(propagation = Propagation.REQUIRES_NEW)` because the original transaction already closed!"
            },
            tradeoffs: "• **DB Write Trap inside `AFTER_COMMIT`**: The outer transaction is already committed and closed — any JPA `save()` directly inside `AFTER_COMMIT` won't commit unless you add `@Transactional(propagation = Propagation.REQUIRES_NEW)`!\n• **In-process only**: Remember Spring Application Events stay inside **this single JVM** (unlike Kafka, they are lost if the pod crashes right after DB commit — use Outbox Pattern for mission-critical guarantees).",
            followUpQuestions: [
              {
                "question": "Why would a DB write inside @TransactionalEventListener(AFTER_COMMIT) fail to save?",
                "answer": "• Because the triggering transaction is already finished/committed, Spring doesn't bind a fresh writable transaction by default — add **`@Transactional(propagation = Propagation.REQUIRES_NEW)`** (or use `@Async @Transactional`)."
              },
              {
                "question": "What sneaky bug happens if a listener annotated with **`@TransactionalEventListener(phase = AFTER_COMMIT)`** saves a NEW JPA entity inside that listener?",
                "answer": "Because `AFTER_COMMIT` executes *after* the original physical transaction ALREADY committed, running new `repo.save()` inside it uses an inactive/already-committed session silently unless annotated with **`@Transactional(propagation = REQUIRES_NEW)`** (or `@Async`)!"
              }
            ],
            usedInProduction: "• Cleanly decouples email notifications, cache evictions, and secondary updates inside modular monoliths / DDD Spring Boot apps.",
            relatedTopics: ["sb-circular-dependencies", "sb-async-task-executor", "sb-outbox-pattern"]
          }
        },
        {
          id: "sb-rabbitmq-vs-kafka",
          question: "When should you choose RabbitMQ vs Apache Kafka in a Spring Boot microservice architecture?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Pick **RabbitMQ** for **task queues & smart routing** (complex exchanges, per-message priority/TTL, job queues where messages delete after completion). Pick **Apache Kafka** for **high-volume event streaming & replayability** (immutable partitioned log kept for days/weeks, multiple independent consumer groups reading at different speeds).",
            mentalModel: "Think of a Post Office vs a Public Library:\n• **RabbitMQ (Smart Broker, Dumb Consumer)**: Sorting hub routes each envelope to one worker's box and deletes it once delivered.\n• **Kafka (Dumb Broker, Smart Consumer)**: Permanent chronological bookshelf — 5 different teams can read the exact same event log anytime (`replay`!) at their own pace.",
            whatItIs: "**Simple Decision Matrix:**\n• **Choose RabbitMQ When**:\n  - You need complex routing rules (Direct, Topic, Headers exchanges).\n  - You need per-message Priority Queues or delayed retries out-of-the-box.\n  - Workers just grab tasks, finish them, and delete the message.\n• **Choose Apache Kafka When**:\n  - You handle 100k+ events/sec (telemetry, order streams, clickstreams).\n  - Multiple downstream teams (Billing, Search, Analytics) consume the same event independently.\n  - You need **message replay** (rewind consumer offsets back 3 days to fix a bug or rebuild Elasticsearch!).",
            whyItExists: "• Using RabbitMQ as an event store fills RAM and bottlenecks; using Kafka as a dynamic priority job queue adds unnecessary partition management.",
            comparisonTable: {
              title: "RabbitMQ vs Apache Kafka in Spring Boot",
              headers: ["Feature", "RabbitMQ (AMQP)", "Apache Kafka"],
              rows: [
                ["Core Design", "Smart Broker (push to consumer)", "Log Store (consumer pulls via offset)"],
                ["After Message Read", "**Deleted** on Ack", "**Retained** for days/weeks (Replayable!)"],
                ["Replay History?", "❌ No (without Streams plugin)", "✅ Yes (`seek()` back to any offset!)"],
                ["Routing Power", "Rich (Direct, Fanout, Topic, Headers)", "Simple partition key (`hash(key)`)"],
                ["Priority Queues", "✅ Native support (1–10)", "❌ FIFO per partition only"],
                ["Throughput Ceiling", "Medium (~10k–50k msg/s)", "**Massive (Millions msg/s)**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// RabbitMQ: Rich wildcard TopicExchange routing\n@Bean\npublic Binding orderEuBinding(Queue euQueue, TopicExchange exchange) {\n    return BindingBuilder.bind(euQueue).to(exchange).with(\"orders.eu.*.created\");\n}\n\n// Kafka: Partition-ordered event stream listener\n@KafkaListener(topics = \"orders-stream\", groupId = \"analytics-group\")\npublic void onOrderEvent(OrderEvent event) { /* Multiple consumer groups read independently! */ }",
              explanation: "Spring Boot integrates both cleanly via `spring-boot-starter-amqp` (`RabbitTemplate`) and `spring-kafka` (`KafkaTemplate`)."
            },
            tradeoffs: "• **Scaling difference**: Scaling RabbitMQ means adding workers racing on one shared queue. Scaling Kafka requires having **enough Topic Partitions** (cannot have more active consumer instances in one group than partition count).",
            followUpQuestions: [
              {
                "question": "Can multiple Spring Boot services read the same message independently in Kafka vs RabbitMQ?",
                "answer": "• **Kafka**: Trivial — give each microservice its own `groupId` and all of them read the full topic independently.\n• **RabbitMQ**: Publish to a **Fanout/Topic Exchange** bound to a separate dedicated queue per microservice."
              },
              {
                "question": "Why does RabbitMQ outperform Kafka cleanly on complex routing patterns (`Topic exchanges, Dead-Letter TTL priority queues`) at < 30k msg/s?",
                "answer": "RabbitMQ pushes messages smartly via per-message routing exchanges (`wildcard binding, per-message priority & native delayed TTL`), whereas Kafka acts as an ultra-fast dumb segmented log sacrificing fancy routing for `1M+ msg/s` multi-day replay durability."
              }
            ],
            usedInProduction: "• Many architectures run **both** or pick **Kafka** when event replay, analytics, and multi-consumer decoupling matter most.",
            relatedTopics: ["sb-kafka-spring-boot", "sb-outbox-pattern", "sb-cqrs-event-sourcing"]
          }
        }
      ]
    }
  ]
};
