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
            quickAnswer: "Services register their dynamic IP and port with a Service Registry (Eureka or Consul) and send heartbeats. Callers annotate `RestClient.Builder` with `@LoadBalanced` so Spring Cloud LoadBalancer resolves names like `http://PAYMENT-SERVICE` across healthy pods.",
            mentalModel: "Think of dialing a company's main support number instead of memorizing employees' personal cell phones:\n• Container IPs change constantly during autoscaling.\n• **Eureka** acts as the live phone directory, and **Spring Cloud LoadBalancer** picks an active instance automatically via Round-Robin.",
            whatItIs: "Service Discovery and client-side load balancing eliminate hardcoded hostnames in four steps:\n1. **Register on Startup**: When `payment-service` boots, its Eureka client registers `PAYMENT-SERVICE -> 10.2.1.8:8080`.\n2. **Heartbeats & Eviction**: Every 30 seconds, each instance renews its lease. If heartbeats stop past the timeout, Eureka evicts that dead IP.\n3. **Local Registry Cache**: `order-service` caches the active instance list locally in memory (surviving brief Eureka blips).\n4. **Client-Side Load Balancing**: Spring Cloud LoadBalancer (which replaced legacy Netflix Ribbon in Boot 3) intercepts `http://PAYMENT-SERVICE/pay` on `@LoadBalanced RestClient` and distributes requests Round-Robin across healthy pods.\n\n**Concrete Example:**\nTwo `payment-service` instances run at `10.0.1.5:8080` and `10.0.1.9:8080`. `order-service` calls `http://PAYMENT-SERVICE/charge`—Spring Cloud LoadBalancer alternates requests directly to each pod IP with no extra proxy hop.",
            whyItExists: "In cloud and Kubernetes environments, containers scale up, crash, and reschedule with new IPs every day. Hardcoding static URLs or IPs breaks immediately when pods move or autoscale.",
            internalWorking: "1. `@LoadBalanced` attaches a `LoadBalancerInterceptor` (or `ReactorLoadBalancerExchangeFilterFunction` for `WebClient`) to your HTTP client builder.\n2. On each call to `http://PAYMENT-SERVICE/...`, the interceptor passes the service ID to `ReactiveLoadBalancer` (`RoundRobinLoadBalancer` by default).\n3. `ServiceInstanceListSupplier` fetches cached healthy instances from `DiscoveryClient` and rewrites the URI host/port to a concrete pod IP before opening the HTTP socket.",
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
              explanation: "Adding `@LoadBalanced` to `RestClient.Builder` intercepts logical hosts like `http://PAYMENT-SERVICE` and resolves them dynamically to healthy instance IPs from Eureka or Consul."
            },
            tradeoffs: "**Advantages:**\n• Eliminates hardcoded IP configuration and avoids an extra central load-balancer hop.\n• Local instance caching lets callers keep routing even if the Eureka server blinks.\n\n**Limitations & Pitfalls:**\n• **Not needed inside pure Kubernetes**: Kubernetes already provides native DNS (`http://payment-service:8080`), Readiness endpoint pruning, and `kube-proxy`/Envoy load balancing—running Eureka inside Kubernetes duplicates infrastructure unnecessarily.",
            followUpQuestions: [
              {
                "question": "What is Eureka's Self-Preservation Mode?",
                "answer": "If more than 15% of registered instances suddenly miss heartbeats (typically due to a temporary network partition rather than every server crashing), Eureka enters Self-Preservation Mode and stops evicting instances so traffic routing does not collapse."
              },
              {
                "question": "When deploying Spring Boot cleanly inside Kubernetes (`EKS/GKE`), should you drop Netflix Eureka entirely?",
                "answer": "Yes. Kubernetes natively provides Service DNS (`svc.cluster.local`), Readiness-based endpoint pruning, and `kube-proxy`/Cilium/Envoy load balancing, making a separate Eureka cluster redundant in pure Kubernetes setups."
              }
            ],
            importantTakeaways: [
              "Eureka/Consul maintains a dynamic directory of healthy service instances via 30s heartbeats.",
              "Spring Cloud LoadBalancer (`@LoadBalanced`) replaced Netflix Ribbon in modern Spring Boot.",
              "Inside Kubernetes, prefer native Kubernetes `Service` DNS over running Eureka."
            ],
            usedInProduction: "Common in VM, AWS ECS, and hybrid Spring Cloud deployments; pure Kubernetes clusters prefer native `Service` DNS.",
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
            quickAnswer: "Spring Cloud Gateway is a non-blocking API Gateway built on WebFlux and Netty. It uses Route Predicates to decide which downstream service matches an incoming request, and Gateway Filters to transform headers, enforce rate limits, or validate JWTs along the way.",
            mentalModel: "Think of airport security and boarding gates:\n• **Route Predicates** are the directional signs: Flights matching `Path=/api/orders/**` and `Method=GET` go to Lane 1.\n• **Gateway Filters** are the checkpoints along that lane—verifying your passport (`JWT`), pacing the crowd (`RateLimiter`), and stamping a tracking header before forwarding you to the plane.",
            whatItIs: "Spring Cloud Gateway replaced the blocking Netflix Zuul 1 proxy with an asynchronous Netty pipeline made of three parts:\n1. **Route**: The destination target (`lb://ORDER-SERVICE` or `http://orders:8080`).\n2. **Route Predicate**: A boolean check on path, HTTP method, headers, query params, or host that decides *whether* a route matches.\n3. **`GatewayFilter` vs `GlobalFilter`**: `GatewayFilter` transforms requests/responses for specific routes (`RewritePath`, `AddRequestHeader`, `RequestRateLimiter`), whereas `GlobalFilter` runs on *every* request (such as injecting trace IDs or validating OAuth2 tokens).\n\n**Concrete Example:**\n`GET /api/v1/orders/42` matches `Path=/api/v1/orders/**`, passes through `RequestRateLimiter` (Redis Token Bucket) and `RewritePath` (`/orders/42`), and streams asynchronously to `ORDER-SERVICE`.",
            whyItExists: "Exposing 25 internal microservices directly forces frontend clients to manage 25 URLs and CORS policies while duplicating JWT verification, SSL termination, and rate limiting in every service.",
            internalWorking: "1. Netty receives the HTTP request on an event-loop thread and hands it to `FilteringWebHandler`.\n2. `RoutePredicateHandlerMapping` evaluates predicates across configured routes in order and picks the first match.\n3. The Gateway chains matching `GlobalFilter`s and route-specific `GatewayFilter`s (pre-phase -> `NettyRoutingFilter` proxy call -> post-phase) using reactive `Mono<Void>` without blocking OS threads.",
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
              explanation: "Because `spring-cloud-starter-gateway` runs on reactive WebFlux/Netty, never include `spring-boot-starter-web` (Tomcat) in the Gateway's dependencies or startup will fail."
            },
            tradeoffs: "**Advantages:**\n• High concurrency on small CPU/memory footprints via non-blocking Netty event loops.\n• Centralizes auth, rate limiting, path rewriting, and circuit breaking at the edge.\n\n**Limitations & Pitfalls:**\n• **Never block Netty threads**: Calling JDBC, `.block()`, or `Thread.sleep()` inside a custom Gateway filter stalls the tiny Netty event loop and freezes throughput across the entire gateway.\n• `spring-boot-starter-web` conflicts with reactive Gateway (Boot 3.2+ offers a separate `spring-cloud-starter-gateway-mvc` if you explicitly want Servlet/Virtual Threads).",
            followUpQuestions: [
              {
                "question": "Why won't Spring Cloud Gateway start if spring-boot-starter-web is on the classpath?",
                "answer": "Reactive `spring-cloud-starter-gateway` requires WebFlux on Netty, whereas `spring-boot-starter-web` pulls in blocking Servlet Tomcat. Spring detects the conflict and fails fast on boot (for servlet/Virtual Thread apps, Boot 3.2+ offers `spring-cloud-starter-gateway-mvc` separately)."
              },
              {
                "question": "Why does putting a blocking `Thread.sleep()` or JDBC `JpaRepository` lookup inside a Spring Cloud Gateway Filter freeze throughput?",
                "answer": "Spring Cloud Gateway runs on a tiny Netty event-loop thread pool (typically one thread per CPU core). Blocking any of those threads stalls thousands of concurrent proxied requests at once—always use non-blocking `WebClient` or `ReactiveRedisTemplate` inside Gateway filters."
              }
            ],
            importantTakeaways: [
              "Predicates decide *which* route matches; `GatewayFilter`/`GlobalFilter` modify requests and responses.",
              "Reactive Gateway uses WebFlux/Netty—never mix `spring-boot-starter-web` into its classpath.",
              "Never run blocking JDBC or `.block()` calls inside custom Gateway filters."
            ],
            usedInProduction: "Serves as the edge API gateway and Backend-for-Frontend (BFF) in Spring Cloud platforms for OAuth2 token relay, Redis rate limiting, and canary routing.",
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
            quickAnswer: "Micrometer Tracing (replacing Sleuth in Boot 3) assigns a shared `traceId` per request and a `spanId` per hop. Spring injects both into logs (`MDC`) and propagates W3C `traceparent` headers across HTTP and Kafka to Zipkin, Jaeger, or Tempo.",
            mentalModel: "Think of tracking an international parcel:\n• **`traceId`**: Your single tracking number from checkout to delivery across every country.\n• **`spanId`**: Each individual warehouse scan along the route (Gateway -> Order -> Payment -> Kafka) showing exact milliseconds spent at every stop.",
            whatItIs: "Distributed tracing connects logs and latency timelines across independent microservices:\n1. **Replaced Spring Cloud Sleuth**: Spring Boot 3 uses `io.micrometer:micrometer-tracing` paired with OpenTelemetry (`micrometer-tracing-bridge-otel`) or Brave/Zipkin.\n2. **Automatic Context Propagation**: When you inject Spring-managed `RestClient.Builder`, `WebClient.Builder`, or `KafkaTemplate`, Spring automatically injects and extracts standard W3C `traceparent` headers across HTTP and Kafka.\n3. **Unified Log Correlation**: Logging `%X{traceId}` and `%X{spanId}` in SLF4J MDC lets you search one `traceId` in Kibana or Loki and read every log line emitted across 10 services.\n\n**Concrete Example:**\nGateway creates `traceId=abc123, spanId=s1` -> `OrderService` receives `traceparent: ...-abc123-s1` and logs `[order-svc, abc123, s2]` -> `PaymentConsumer` reads Kafka headers and continues with `[payment-svc, abc123, s3]`.",
            whyItExists: "When a single checkout request crosses 12 microservices and fails after 4 seconds, searching unlinked logs across separate servers makes it nearly impossible to tell which downstream hop timed out.",
            internalWorking: "1. Spring Boot's `ServerHttpObservationFilter` wraps each incoming request in a Micrometer `Observation`.\n2. The OTel tracer bridge extracts any incoming `traceparent` header (or mints a new 128-bit `traceId`), creates a child `spanId`, and binds both into SLF4J `MDC`.\n3. Outgoing `RestClient` / `WebClient` interceptors and `KafkaTemplate` producers automatically write `traceparent` into outbound headers and export finished spans asynchronously via OTLP/Zipkin.",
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
              explanation: "Set `sampling.probability` to `1.0` (100%) in dev/staging, but reduce it to `0.05`–`0.10` (5–10%) in high-volume production so trace exporters do not overwhelm collectors."
            },
            tradeoffs: "**Advantages:**\n• Vendor-neutral OpenTelemetry traces plus automatic `traceId`/`spanId` MDC log correlation.\n• Flamegraphs pinpoint exact slow SQL or downstream HTTP spans immediately.\n\n**Limitations & Pitfalls:**\n• Creating clients manually with `RestClient.create()` or spawning raw `new Thread(...)` bypasses Spring's observation instrumentation and drops `traceId` propagation—always inject `RestClient.Builder` and configure `TaskDecorator` / Micrometer `ContextSnapshot`.",
            followUpQuestions: [
              {
                "question": "What is Baggage in Micrometer Tracing?",
                "answer": "Baggage lets you attach small business key-value pairs (such as `tenantId` or `region`) to the trace context so they propagate automatically across HTTP and Kafka hops without changing controller or service method signatures."
              },
              {
                "question": "How do logs in Logback automatically include `[traceId, spanId]` in Spring Boot 3 without manually passing MDC everywhere?",
                "answer": "`micrometer-tracing-bridge-otel` automatically populates SLF4J MDC fields `traceId` and `spanId` on servlet request threads; for reactive WebFlux or async threads, enable `Hooks.enableAutomaticContextPropagation()` or wrap task executors with Micrometer's `ContextPropagatingTaskDecorator`."
              }
            ],
            importantTakeaways: [
              "Micrometer Tracing + OpenTelemetry replaced Spring Cloud Sleuth in Spring Boot 3.",
              "`traceId` tracks the full end-to-end journey; `spanId` tracks each individual service/DB hop.",
              "Always inject `RestClient.Builder` / `WebClient.Builder`—calling `RestClient.create()` drops trace headers."
            ],
            usedInProduction: "Backbone of production observability in Grafana Tempo, Jaeger, Datadog APM, and AWS X-Ray across microservice architectures.",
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
            quickAnswer: "Spring Cloud Config Server serves centralized configuration for all microservices from Git or Vault. Services import settings via `spring.config.import=configserver:...`, and `@RefreshScope` beans reload updated values live on `POST /actuator/refresh`.",
            mentalModel: "Think of digital menu boards across a restaurant chain:\n• Instead of closing 50 stores to reprint paper menus (redeploying 50 pods), headquarters updates one file in Git.\n• Sending `/actuator/refresh` (or `/busrefresh`) updates the live digital boards (`@RefreshScope` beans) immediately.",
            whatItIs: "Centralized configuration keeps environment settings consistent across dozens of services:\n1. **Git-Backed Config Server**: Stores shared `application.yml` and per-service `order-service-prod.yml` files with full Git audit history and instant rollback.\n2. **Config Client Startup**: Microservices set `spring.config.import=configserver:http://config-server:8888` to pull their environment configuration at boot.\n3. **Live `@RefreshScope` Reloads**: Annotating a controller or properties bean with `@RefreshScope` wraps it in a reloadable proxy—when `/actuator/refresh` runs, Spring refreshes `Environment` and lazily recreates that bean with the new values on the next call.\n\n**Concrete Example:**\nYou change `features.express-pay: true` in the config Git repo and trigger `POST /actuator/busrefresh`. All 10 pods of `order-service` flip the feature flag live with zero container restarts.",
            whyItExists: "Copying shared partner URLs, timeouts, and feature toggles across 40 separate microservice repositories leads to configuration drift and requires full CI/CD redeployments for simple threshold tweaks.",
            internalWorking: "1. `@RefreshScope` registers beans under a custom `RefreshScope` (similar to `request` or `session` scope) backed by a CGLIB proxy.\n2. Calling `POST /actuator/refresh` fetches updated properties from Config Server, updates `ConfigurableEnvironment`, and clears `RefreshScope`'s bean cache.\n3. On the next method call through the proxy, Spring instantiates a fresh bean instance with newly injected `@Value` or `@ConfigurationProperties` values.",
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
              explanation: "In multi-pod Kubernetes clusters, pair Config Server with Spring Cloud Bus (`POST /actuator/busrefresh` over Kafka or RabbitMQ) so every pod reloads at once instead of hitting only one pod."
            },
            tradeoffs: "**Advantages:**\n• Git-versioned audit trail for every configuration change across all microservices.\n• Live reload for feature flags and timeouts without rebuilding JARs.\n\n**Limitations & Pitfalls:**\n• **Single-pod trap**: Calling `/actuator/refresh` only hits one pod behind the load balancer unless broadcast via Spring Cloud Bus.\n• **Kubernetes alternative**: Many teams prefer Kubernetes `ConfigMap`s + `spring.config.import=kubernetes:` (or rolling restarts) to avoid running a separate Config Server.",
            followUpQuestions: [
              {
                "question": "Why isn't /actuator/refresh enough on a 20-pod Kubernetes deployment?",
                "answer": "Sending `POST /actuator/refresh` through a load balancer only reaches one random pod out of 20. Add Spring Cloud Bus (`POST /actuator/busrefresh` over Kafka or RabbitMQ) so every pod receives the refresh event simultaneously."
              },
              {
                "question": "Why does **`@RefreshScope`** break or require care on `@Scheduled` cron jobs or stateful DB `HikariDataSource` beans?",
                "answer": "`@RefreshScope` destroys and lazily recreates proxies when refreshed—which can interrupt active `HikariDataSource` connection pools or miss re-registering `@Scheduled` triggers. Restrict `@RefreshScope` to stateless config/feature holders, or use Kubernetes rolling restarts for infrastructure changes."
              }
            ],
            importantTakeaways: [
              "Config Server centralizes properties in Git/Vault; clients load them via `spring.config.import`.",
              "`@RefreshScope` recreates beans lazily on `/actuator/refresh` without pod restarts.",
              "Use Spring Cloud Bus (`/actuator/busrefresh`) to broadcast reloads across all pods, and keep `@RefreshScope` off `DataSource`s."
            ],
            usedInProduction: "Used for dynamic feature toggles, partner timeouts, and rate thresholds across Spring Cloud enterprise platforms.",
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
            quickAnswer: "The four REST API versioning strategies are URI Path (`/api/v1/orders`), Custom Header (`X-API-Version: 2`), Media Type (`Accept`), and Query Parameter (`?version=2`). URI Path versioning is preferred because it is explicit, browser-friendly, and CDN-cacheable.",
            mentalModel: "Think of storefront editions:\n• **URI Path (`/v1/`, `/v2/`)**: Clear V1 and V2 signs on separate doors—impossible to confuse in logs, gateways, or caches.\n• **Header / Accept**: One shared door where clients whisper a version header to receive the newer format.",
            whatItIs: "Choose an API versioning strategy based on caching, gateway routing, and client visibility:\n1. **URI Path Versioning (`/api/v1/orders`) — Recommended Default**: Obvious in browser bars, Nginx/Gateway route predicates, Swagger docs, and CDN caches.\n2. **Custom Header (`X-API-Version: 2`)**: Keeps resource URLs unchanged, but requires configuring `Vary: X-API-Version` on CDNs and makes quick browser testing harder.\n3. **Accept Media Type (`produces = \"application/vnd.app.v2+json\"`)**: True REST content negotiation (used by GitHub), though verbose for mobile/frontend teams.\n4. **Query Parameter (`/orders?version=2`)**: Simple to test, but mixes versioning with business filter parameters.\n\n**Concrete Example:**\nWhen `totalCents` replaces `price` in an Order DTO (a breaking field rename), expose `@GetMapping(\"/api/v2/orders/{id}\")` alongside `/api/v1/orders/{id}` while adding an optional `loyaltyPoints` field safely inside `/v1/`.",
            whyItExists: "Mobile apps and external B2B integrations stay on older releases for months. Versioning lets you evolve breaking response contracts safely without breaking existing live clients.",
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
              explanation: "Only bump the API version on breaking changes—such as removing or renaming fields or changing types—never just for adding backward-compatible optional fields."
            },
            tradeoffs: "**Advantages:**\n• URI Path versioning works effortlessly with API gateways, CDNs, browser links, and OpenAPI docs.\n• Prevents breaking old mobile releases during continuous backend deployments.\n\n**Limitations & Pitfalls:**\n• Maintaining too many active versions multiplies test and support overhead—always publish a deprecation schedule (`Deprecation` and `Sunset` HTTP headers) and retire old versions cleanly.",
            followUpQuestions: [
              {
                "question": "When should you create /v2/ vs updating /v1/ in place?",
                "answer": "Update `/v1/` in place for additive, backward-compatible changes like adding optional response fields or optional query parameters. Bump to `/v2/` when renaming or deleting fields, changing data types, or altering required validation/auth behavior."
              },
              {
                "question": "How should OpenAPI / Swagger docs manage simultaneous support for `/v1` and `/v2` endpoints cleanly?",
                "answer": "Configure SpringDoc `GroupedOpenApi` beans to split `@RequestMapping(\"/api/v1/**\")` and `\"/api/v2/**\"` into clean UI tabs, and mark retiring `/v1` endpoints with `@Deprecated` alongside `Deprecation` and `Sunset` HTTP response headers."
              }
            ],
            importantTakeaways: [
              "Prefer URI Path versioning (`/api/v1/`) for clarity, gateway routing, and CDN caching.",
              "Only introduce `/v2/` on breaking contract changes, not additive optional fields.",
              "Pair old versions with `Deprecation` and `Sunset` headers and split Swagger docs via `GroupedOpenApi`."
            ],
            usedInProduction: "Public developer APIs (Stripe, Twilio, AWS) overwhelmingly use URI Path versioning (`/v1/`) for simplicity and gateway routing.",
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
            quickAnswer: "Declarative HTTP clients let you call remote APIs by defining a Java interface instead of writing manual client code. OpenFeign was Spring Cloud's standard, while Spring Boot 3 introduced built-in `@HttpExchange` interfaces backed by `RestClient` or `WebClient`.",
            mentalModel: "Think of Spring Data JPA, but for REST APIs:\n• For databases, you write a `UserRepository` interface and Spring generates the SQL queries.\n• With `@HttpExchange` or OpenFeign, you write an `InventoryClient` interface and Spring generates all HTTP requests and JSON serialization behind a proxy.",
            whatItIs: "Both tools eliminate manual `RestTemplate` boilerplate, but `@HttpExchange` is the modern Spring Framework 6 standard:\n1. **Spring Cloud OpenFeign**: Uses Spring MVC annotations (`@GetMapping`), requires `spring-cloud-starter-openfeign`, supports blocking calls only (no WebFlux `Mono`/`Flux`), and has limited GraalVM Native support.\n2. **Spring 6 `@HttpExchange` (Built into Boot 3+)**:\n   - Zero extra Spring Cloud dependency—use `@GetExchange` / `@PostExchange` on a clean interface.\n   - `HttpServiceProxyFactory` wires it to either blocking `RestClient` (great with Java 21 Virtual Threads) or reactive `WebClient`.\n   - First-class support for GraalVM AOT Native Images and Micrometer Tracing.\n\n**Concrete Example:**\n`OrderService` injects `InventoryClient` and calls `inventoryClient.getStock(\"SKU-99\")`. Under the hood, `HttpServiceProxyFactory` translates `@GetExchange(\"/{sku}\")` into `GET http://inventory-service:8080/api/v1/inventory/SKU-99`, propagates `traceparent`, and deserializes `StockDto`.",
            whyItExists: "Hand-writing URL builders, headers, and Jackson parsing across 15 microservice calls clutters domain services and causes inconsistent error handling.",
            internalWorking: "1. `HttpServiceProxyFactory` inspects `@HttpExchange`, `@GetExchange`, `@PathVariable`, and `@RequestBody` annotations on your interface and builds a JDK dynamic proxy.\n2. Each method invocation maps arguments into an `HttpRequestValues` descriptor.\n3. `RestClientAdapter` (or `WebClientAdapter`) executes the request through your injected `RestClient.Builder`—automatically preserving Micrometer `traceId` propagation, `@LoadBalanced` resolution, and Jackson converters.",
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
              explanation: "Pass Spring's injected `RestClient.Builder` into `RestClientAdapter` so Micrometer tracing headers, `@LoadBalanced` routing, and Jackson settings apply automatically."
            },
            tradeoffs: "**Advantages:**\n• Clean, testable typed interfaces without HTTP boilerplate in business services.\n• `@HttpExchange` supports both sync (`RestClient`) and reactive (`WebClient`) clients plus GraalVM AOT.\n\n**Limitations & Pitfalls:**\n• Always configure explicit connect/read timeouts and `.defaultStatusHandler(...)` on `RestClient.Builder` so downstream `404`/`409` responses map cleanly to domain exceptions and hanging sockets do not exhaust threads.",
            followUpQuestions: [
              {
                "question": "Why did the Spring team introduce @HttpExchange instead of keeping OpenFeign?",
                "answer": "OpenFeign was blocking-only (unable to return `Mono`/`Flux`), tied to Spring Cloud release trains, and lacked smooth GraalVM AOT support. Spring 6 `@HttpExchange` builds declarative clients directly into core Spring Framework atop `RestClient` and `WebClient`."
              },
              {
                "question": "What advantage do Spring Boot 3.x **`@HttpExchange` HTTP Interfaces** have over third-party Netflix OpenFeign?",
                "answer": "Built-in `@HttpExchange` requires no external Spring Cloud starter, supports both synchronous `RestClient` (with Virtual Threads) and reactive `WebClient`, and compiles cleanly with GraalVM AOT Native Images."
              }
            ],
            importantTakeaways: [
              "Prefer Spring 6 `@HttpExchange` (`RestClient` or `WebClient`) over OpenFeign for new Spring Boot 3+ apps.",
              "Pass Spring's injected `RestClient.Builder` into `HttpServiceProxyFactory` to preserve tracing and load balancing.",
              "Always configure connect/read timeouts and status error handlers on the underlying client."
            ],
            usedInProduction: "Spring Boot 3.2+ microservices pair `@HttpExchange` with `RestClient` and Resilience4j `@CircuitBreaker` cleanly on client interfaces.",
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
            quickAnswer: "Resilience4j's Circuit Breaker stops a failing downstream API from exhausting caller threads. It transitions across three states: `CLOSED` (normal flow), `OPEN` (failures tripped threshold, calls fail fast to fallback), and `HALF-OPEN` (trial calls probe recovery).",
            mentalModel: "Think of your home electrical breaker box:\n• Normally the breaker stays **`CLOSED`** and power flows normally.\n• When a short circuit occurs (**50%+ failed calls**), the breaker trips **`OPEN`** immediately so wires don't overheat—protecting your Tomcat thread pool.\n• After a cooldown (`10s`), it shifts to **`HALF-OPEN`** to test a few probe calls: if they succeed, it snaps back to **`CLOSED`**.",
            whatItIs: "Resilience4j (which replaced retired Netflix Hystrix) tracks downstream call outcomes in a sliding window and manages three states:\n1. **`CLOSED` (Normal Operation)**: Requests flow to the downstream API while Resilience4j records the last `slidingWindowSize` calls (e.g., 20 calls). If failures exceed `failureRateThreshold` (e.g., 50%), it trips to `OPEN`.\n2. **`OPEN` (Fail Fast)**: Rejects every call in under 1ms with `CallNotPermittedException` and triggers `fallbackMethod` immediately without opening a network socket to the dead service.\n3. **`HALF-OPEN` (Recovery Probe)**: After `waitDurationInOpenState` (e.g., 10s), it allows a small batch (`permittedNumberOfCallsInHalfOpenState: 5`) through. If failures stay below threshold, it closes; otherwise it trips back to `OPEN`.\n\n**Concrete Example:**\nOut of 20 calls to `bankApi`, 11 time out (`55% >= 50%`). The breaker trips `OPEN` for 10 seconds—immediately returning `QUEUED_FOR_RETRY` via `paymentFallback` in <1ms instead of hanging 200 Tomcat threads.",
            whyItExists: "Without a Circuit Breaker, a stalled downstream API causes every calling thread to wait 30 seconds for a TCP timeout—exhausting Tomcat's thread pool and cascading a single dependency outage into a total platform crash.",
            internalWorking: "1. `@CircuitBreaker` wraps the bean method with a Spring AOP `CircuitBreakerAspect`.\n2. It tracks outcomes in a lock-free `AtomicReference<State>` and a ring-buffer sliding window (count-based or time-based) plus optional slow-call duration thresholds.\n3. When `failureRate` or `slowCallRate` crosses the configured threshold, it atomically transitions to `OPEN` and emits state-change metrics to Micrometer.",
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
              explanation: "Ignore client `4xx` validation errors (`ignoreExceptions`) so bad user input never counts as a downstream outage and accidentally trips the Circuit Breaker `OPEN`."
            },
            tradeoffs: "**Advantages:**\n• Stops cascading thread exhaustion and gives failing downstream services breathing room to recover.\n• Lightweight functional library (no Hystrix thread-pool overhead unless paired with Bulkhead).\n\n**Limitations & Pitfalls:**\n• **4xx trip hazard**: Put `HttpClientErrorException` (`400`/`404`) in `ignoreExceptions` so invalid user input never trips the breaker.\n• **Missing timeouts**: A Circuit Breaker without tight HTTP connect/read timeouts cannot trip quickly if sockets hang indefinitely.",
            followUpQuestions: [
              {
                "question": "Why should business exceptions (like 400 Bad Request) be in ignoreExceptions?",
                "answer": "A `400 Bad Request` or `404 Not Found` means the caller sent invalid data, not that the downstream server is broken. Counting `4xx` responses as failures would trip the circuit `OPEN` and block valid traffic for everyone."
              },
              {
                "question": "Why must a Circuit Breaker ALWAYS pair with a tight downstream **Timeout** (`connectTimeout` + `readTimeout`)?",
                "answer": "If downstream TCP sockets hang without a read timeout, calling threads stay blocked indefinitely and never return an exception or finish. The Circuit Breaker's sliding window never records failures, so it never trips `OPEN`."
              }
            ],
            importantTakeaways: [
              "`CLOSED` (normal) -> `OPEN` (fail fast via fallback) -> `HALF-OPEN` (probe recovery).",
              "Always pair Circuit Breakers with tight `connectTimeout` and `readTimeout` values.",
              "Add `4xx` client errors to `ignoreExceptions` so bad inputs never trip the circuit."
            ],
            usedInProduction: "Protects payment gateway integrations, shipping APIs, SMS/email providers, and recommendation services across Spring Boot platforms.",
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
            quickAnswer: "Use Resilience4j `@Retry` with Exponential Backoff (multiplying wait delays like `0.5s -> 1s -> 2s`) plus random Jitter so thousands of failing clients don't retry at the exact same millisecond and cause a Thundering Herd.",
            mentalModel: "Think of knocking on a busy office door:\n• If 100 people knock in unison every 1 second, the person inside can never finish catching up.\n• **Exponential Backoff + Jitter** spreads retries out (`0.5s + random`, `1s + random`, `2s + random`), giving the recovering server breathing room.",
            whatItIs: "Safe distributed retries follow four engineering rules:\n1. **Exponential Backoff**: Double the wait interval after each failure (`500ms -> 1s -> 2s`) instead of hammering a struggling service at a fixed cadence.\n2. **Random Jitter (`enableRandomizedWait: true`)**: Adds random variance (`+/-50%`) to each delay so 5,000 pods do not synchronize into retry waves.\n3. **Retry Transient Failures Only**: Retry `IOException`, socket timeouts, and `503 Service Unavailable`. Never retry deterministic client errors (`400`, `401`, `403`, `404`).\n4. **Require Idempotency**: Safe for `GET` reads; for `POST` writes (like `/charge`), only retry if the server enforces an `Idempotency-Key`.\n\n**Concrete Example:**\nA `shippingClient` call hits a brief `503` during a pod restart. Attempt 2 waits `~620ms` (`500ms + jitter`), Attempt 3 waits `~1140ms`, and the call succeeds transparently on Attempt 3.",
            whyItExists: "Brief network blips, DNS refreshes, and rolling pod restarts cause occasional transient 503 or timeout errors; smart backoff turns fleeting glitches into seamless successes without overwhelming recovering servers.",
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
              explanation: "Putting `HttpClientErrorException` in `ignore-exceptions` ensures deterministic `4xx` errors (`400 Bad Request`, `401 Unauthorized`) fail immediately without wasting retries."
            },
            tradeoffs: "**Advantages:**\n• Absorbs transient network hiccups automatically and prevents synchronized Thundering Herd spikes.\n• Declarative YAML configuration per client.\n\n**Limitations & Pitfalls:**\n• **Aspect ordering**: By default in Resilience4j, `@Retry` wraps *outside* `@CircuitBreaker`, which means if Retry succeeds on attempt 2 the Circuit Breaker stays `CLOSED`, while if the circuit is already `OPEN`, `CallNotPermittedException` shouldn't be retried—keep `CallNotPermittedException` out of `retry-exceptions`.\n• Synchronous retries hold the caller thread across backoff sleeps.",
            followUpQuestions: [
              {
                "question": "Why should you NEVER retry non-idempotent POST requests without an Idempotency-Key?",
                "answer": "If the downstream payment server actually charged the card and the HTTP response timed out on the return trip, blindly retrying `POST /charge` will double-charge the customer."
              },
              {
                "question": "Why MUST `Retry` sit *outside* `CircuitBreaker` (or strictly retry idempotent GET / keyed POST calls)?",
                "answer": "If `Retry` keeps hammering an already-broken service synchronously while ignoring an `OPEN` circuit, it multiplies traffic storms across a struggling dependency. Retry only transient `IOException`/`503` errors, never retry `4xx` or `CallNotPermittedException`, and verify order with `resilience4j.*.aspect-order`."
              }
            ],
            importantTakeaways: [
              "Always pair Exponential Backoff with Jitter (`enableRandomizedWait: true`) to avoid Thundering Herds.",
              "Retry only transient errors (`IOException`, `503`), never `4xx` client errors.",
              "Only retry mutating `POST` requests when backed by an `Idempotency-Key`."
            ],
            usedInProduction: "Standard protection for object storage uploads, webhook dispatchers, optimistic locking retries, and internal REST/gRPC clients.",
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
            quickAnswer: "RateLimiter caps how many calls can occur within a time window (such as 50 calls per second to protect an API quota). Bulkhead caps how many calls can run concurrently at the exact same instant (such as 5 parallel threads), preventing one slow feature from exhausting Tomcat's thread pool.",
            mentalModel: "Think of a stadium turnstile versus ship compartments:\n• **RateLimiter**: A stadium turnstile letting at most **50 people per minute** enter.\n• **Bulkhead**: Watertight compartments inside a ship's hull—if one slow PDF export floods with blocked threads, watertight doors isolate it so `/login` and `/checkout` stay afloat.",
            whatItIs: "Resilience4j provides both limits with distinct jobs:\n1. **`RateLimiter` (Throughput Over Time)**: Limits requests per refresh period (e.g., `50` calls per `1s`). Excess calls wait up to `timeoutDuration` or throw `RequestNotPermitted`.\n2. **`Bulkhead` (Parallel Concurrency Right Now)**:\n   - **`SEMAPHORE` Bulkhead (Default)**: Caps concurrent in-flight executions (`maxConcurrentCalls: 5`) on the caller thread using a lightweight semaphore.\n   - **`THREADPOOL` Bulkhead**: Isolates calls into a dedicated bounded thread pool + queue (used with `CompletableFuture`), completely isolating Tomcat request threads.\n\n**Concrete Example:**\nA partner API allows `100 req/s` (enforce with `RateLimiter`), while your heavy PDF invoice generator is capped at `5` concurrent calls via `@Bulkhead` so 200 users exporting PDFs cannot starve `/checkout` threads.",
            whyItExists: "If a slow third-party report service takes 20 seconds to respond, 200 concurrent callers waiting on it will consume all 200 Tomcat threads and bring down unrelated `/health` and `/login` endpoints.",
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
              explanation: "If six users click Export PDF simultaneously, five proceed and the sixth fails fast via `busyFallback` instead of tying up threads needed by `/login` or `/checkout`."
            },
            tradeoffs: "**Advantages:**\n• Bulkheads isolate slow dependencies so unrelated endpoints stay fast under load.\n• RateLimiter protects outbound vendor quotas from `429` penalties.\n\n**Limitations & Pitfalls:**\n• **`THREADPOOL` context loss**: Because `ThreadPoolBulkhead` hops to a different thread, SLF4J `MDC` trace IDs and `SecurityContext` do not carry over unless you wrap the executor.\n• **Per-JVM scope**: Resilience4j's `RateLimiter` counts per pod—use Redis + Bucket4j or your API Gateway for cluster-wide API quotas.\n• **Annotation order**: Default execution order is `Retry (outer) -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead (inner)`.",
            followUpQuestions: [
              {
                "question": "When would you use ThreadPoolBulkhead over SemaphoreBulkhead?",
                "answer": "Use `ThreadPoolBulkhead` with `CompletableFuture` when calling an untrusted slow external dependency where you want a strict `TimeLimiter` timeout and an isolated queue completely separate from Tomcat's HTTP threads."
              },
              {
                "question": "Why isn't Resilience4j's in-memory `RateLimiter` sufficient for global API quota throttling across 12 Kubernetes Pods?",
                "answer": "Resilience4j's `RateLimiter` tracks permits strictly inside each pod's local JVM memory—so 12 pods each allowing 100 req/s let 1,200 req/s through globally. Enforce cluster-wide quotas at the API Gateway or with Redis-backed Bucket4j."
              }
            ],
            importantTakeaways: [
              "`RateLimiter` bounds calls per time window; `Bulkhead` bounds simultaneous concurrent calls.",
              "Use `Semaphore` Bulkhead for lightweight limits or `ThreadPoolBulkhead` for full thread isolation.",
              "Resilience4j `RateLimiter` is per-JVM; use Redis/Bucket4j for global cluster quotas."
            ],
            usedInProduction: "E-commerce and SaaS platforms wrap heavy PDF/CSV exports and slow shipping-rate partner calls in Bulkheads so core checkout remains responsive.",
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
            quickAnswer: "Four common microservice fallback strategies are Stale Cache (serve recent Redis data), Graceful Degradation (hide non-essential widgets while keeping core flows up), Static Defaults, and Async Deferral (queue writes into an Outbox or Kafka and return `202 Accepted`).",
            mentalModel: "Think of a streaming homepage when the personalization engine goes down:\n• Instead of crashing the whole app with a `500` error page, the app silently swaps \"Picked for You\" with a cached **Top 10 Today** list—you still press Play without noticing.",
            whatItIs: "Choosing the right fallback depends on whether the call is a read or a mutating write:\n1. **Stale Cache Fallback (Reads)**: Maintain a backup copy in Redis or Caffeine and serve slightly stale data when the live service times out.\n2. **Graceful Degradation (Optional UI)**: Skip non-critical widgets (reviews, loyalty previews, recommendations) so core `/checkout` keeps working at 100%.\n3. **Static / Default Value (Reads)**: Return curated top sellers or an empty list `[]` instead of propagating an exception.\n4. **Async Defer / Fail Honestly (Writes)**: Never fake success for a payment or stock reservation. Either queue the write safely into a Transactional Outbox / Kafka topic and return `202 Accepted`, or fail cleanly with `503 Service Unavailable`.\n\n**Concrete Example:**\n`RecommendationService` fails when calling `recClient`. `fallbackRecommendations` checks Redis key `rec:user42` and falls back to `staticTrendingProducts()` so the product page still renders `200 OK`.",
            whyItExists: "When a single storefront page aggregates data from 15–20 microservices, even one non-critical service lacking a fallback turns an isolated hiccup into a full-page outage.",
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
              explanation: "If the personalization microservice goes down or its circuit opens, users still see cached recommendations or global trending items with zero visible error."
            },
            tradeoffs: "**Advantages:**\n• Keeps user-facing core journeys online when optional subsystems fail.\n• Stale cache reads protect both UX and downstream databases.\n\n**Limitations & Pitfalls:**\n• **Never fake write success**: Returning a silent stub or empty `[]` on payments, inventory reservations, or auth checks corrupts business state—fail loudly (`503`) or queue reliably into a Transactional Outbox.",
            followUpQuestions: [
              {
                "question": "Why must a fallback method check Throwable parameter carefully?",
                "answer": "In Resilience4j `@CircuitBreaker`, you can overload fallback methods with specific exception types—for example, one handler for `CallNotPermittedException` (circuit open) and another for general `Throwable`—so different failure modes get tailored responses or logging."
              },
              {
                "question": "Why must you NEVER return a stale cached `500 -> fallback empty list []` silently on critical Write/Payment mutations?",
                "answer": "Cached or static fallbacks work well for read-only UX features, but returning a silent fallback on writes (`placeOrder`, `chargeCard`) misleads users into thinking an action succeeded when nothing was persisted. Fail fast (`503`) or persist to a durable Outbox/queue (`202 Accepted`)."
              }
            ],
            importantTakeaways: [
              "Use Stale Cache, Graceful Degradation, or Static Defaults for non-critical read paths.",
              "Never fake success on critical writes—fail explicitly (`503`) or queue reliably (`202` + Outbox).",
              "Match fallback method parameters to the target method plus a trailing `Throwable` (or specific exception)."
            ],
            usedInProduction: "Used across e-commerce product pages, streaming homepages, and ride-share ETA displays to keep non-critical outages invisible to users.",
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
            quickAnswer: "CQRS separates writes (Commands) from reads (Queries) into distinct models or databases. Commands update a normalized ACID database like PostgreSQL and emit Kafka events, which asynchronously update a fast denormalized read store like Elasticsearch or Redis.",
            mentalModel: "Think of writing versus searching a textbook:\n• Authors edit structured, normalized chapters in a master manuscript (**Command / Write DB**).\n• Readers look up topics instantly in a pre-built, denormalized index (**Query / Read DB**), synced whenever new chapters publish.",
            whatItIs: "Separating write and read paths lets each side optimize for opposing workloads:\n1. **Command Side (`OrderCommandService`)**: Validates business rules, takes locks, and writes to normalized PostgreSQL tables inside ACID transactions, emitting `OrderCreatedEvent` via an Outbox.\n2. **Query Side (`OrderQueryService`)**: Consumes Kafka events to maintain pre-joined documents in Elasticsearch, MongoDB, or Redis—serving full-text search and dashboard aggregations in <5ms with zero SQL joins.\n3. **Eventual Consistency**: Read views lag slightly behind writes (typically 10–200ms) while asynchronous projections catch up.\n\n**Concrete Example:**\n`POST /orders` saves an order to normalized Postgres tables (`orders`, `order_items`) and writes an outbox event; `GET /orders/search?q=laptop` queries a single denormalized document in Elasticsearch in 4ms.",
            whyItExists: "In read-heavy applications (often 100 reads per write), heavy search queries with `LIKE '%...%'`, aggregations, and 8-table joins lock rows and degrade write database throughput.",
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
              explanation: "`OrderCommandService` stays strictly transactional against PostgreSQL, while `OrderQueryService` queries a pre-joined Elasticsearch index with zero relational joins."
            },
            tradeoffs: "**Advantages:**\n• Write schemas stay clean and strongly consistent while read stores achieve sub-10ms search and independent read scaling.\n• Each side can use the best-fit storage engine (Postgres for ACID, Elasticsearch for text search).\n\n**Limitations & Pitfalls:**\n• **Overkill for simple CRUD**: Do not introduce CQRS and dual databases when a single Postgres primary with Read Replicas and DTO projections suffices.\n• **Eventual consistency lag**: Return the created ID/DTO directly from the Command response or use optimistic UI updates instead of immediately querying the async read store.",
            followUpQuestions: [
              {
                "question": "How is Event Sourcing different from CQRS?",
                "answer": "CQRS only separates the Read model from the Write model—your write database can still store normal current-state rows. Event Sourcing goes further by storing every state change as an append-only log of immutable events (`MoneyDeposited`, `MoneyWithdrawn`) and deriving current state by replaying them."
              },
              {
                "question": "How do Spring Boot UI apps solve the awkward 500ms **Eventual Consistency Lag** after saving a Command in CQRS?",
                "answer": "Return the created DTO or ID directly in the `201 Created` Command response for optimistic UI rendering, track a projection version/offset token before polling, or serve short read-your-own-writes directly from the primary write store."
              }
            ],
            importantTakeaways: [
              "CQRS separates ACID writes (Commands) from fast, denormalized reads (Queries) synced asynchronously.",
              "CQRS does not require Event Sourcing, though they pair well.",
              "Avoid CQRS for simple CRUD apps—start with Read Replicas and DTO projections until search/join load demands it."
            ],
            usedInProduction: "Powers e-commerce search catalogs (PostgreSQL -> Debezium/Kafka -> Elasticsearch) and high-volume financial activity feeds.",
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
            quickAnswer: "Writing to PostgreSQL and calling `kafkaTemplate.send()` separately causes Dual-Write data loss on crashes. The Outbox Pattern saves your entity and an `outbox` row inside the same DB transaction, and a Debezium CDC relay or poller publishes them to Kafka.",
            mentalModel: "Think of mailing an invoice:\n• **Dual-Write Risk**: Writing the bill in your ledger and immediately driving to the post office—if your car breaks down halfway, the ledger says billed but the mail never went out.\n• **Outbox Pattern**: Place the letter in your desk's **Outgoing Tray** (`outbox` table) in the same atomic step as signing the ledger, and let a reliable courier (`Debezium CDC`) guarantee delivery to Kafka.",
            whatItIs: "The Outbox Pattern achieves atomic DB-plus-event reliability without slow distributed two-phase commits:\n1. **Single Local Transaction**: Inside `@Transactional`, save your `Order` row and insert an `OutboxMessage` row into PostgreSQL. Either both commit together or both roll back together.\n2. **Asynchronous Relay to Kafka**:\n   - **Debezium CDC (Preferred at Scale)**: Tails PostgreSQL's Write-Ahead Log (WAL) directly and streams `outbox` inserts to Kafka in milliseconds with zero polling load.\n   - **Scheduled Poller (Simple Start)**: A `@Scheduled` job (protected by ShedLock or `SELECT ... FOR UPDATE SKIP LOCKED`) polls unpublished rows and emits them to Kafka.\n3. **At-Least-Once + Idempotency**: Because a relay can crash after publishing to Kafka before marking `published = true`, consumers must still be idempotent.\n\n**Concrete Example:**\n`OrderService.createOrder()` commits row `#101` in `orders` and event `UUID-abc` in `outbox_messages` in one commit. Debezium reads the WAL entry 5ms later and publishes `ORDER_CREATED` to Kafka.",
            whyItExists: "PostgreSQL and Kafka do not share an ACID transaction. Calling `kafkaTemplate.send()` inside `@Transactional` can still publish ghost events before a DB rollback or lose events when a pod crashes right after DB commit.",
            internalWorking: "1. JPA flushes both `Order` and `OutboxMessage` within one JDBC transaction.\n2. With Debezium's `Outbox Event Router` SMT, Debezium reads the PostgreSQL logical replication slot (`pgoutput`), transforms the WAL record into the target topic/key/payload, and skips table polling entirely.\n3. You can even delete `outbox` rows immediately or truncate partitions periodically because Debezium captures the `INSERT` directly from the WAL.",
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
              explanation: "Notice `createOrder()` never calls `kafkaTemplate.send()` inside `@Transactional`; Debezium CDC or an outbox poller relays the committed `outbox` row asynchronously."
            },
            tradeoffs: "**Advantages:**\n• Eliminates dual-write inconsistency without distributed 2PC locks.\n• Preserves exact database commit order when paired with Debezium WAL CDC.\n\n**Limitations & Pitfalls:**\n• **Table bloat**: Clean up or partition published `outbox` rows regularly (with Debezium WAL CDC you can delete rows right after insert or purge old partitions).\n• **At-least-once duplicates**: Downstream Kafka consumers must still deduplicate by `eventId`.",
            followUpQuestions: [
              {
                "question": "Why is Debezium CDC preferred over a @Scheduled SQL poller on the outbox table?",
                "answer": "Debezium tails the database transaction log (WAL / Binlog) directly instead of running repetitive `SELECT * FROM outbox` polling queries every 500ms, giving sub-10ms latency, zero polling DB load, and strict commit ordering."
              },
              {
                "question": "Compare **Outbox Scheduled Poller** (`@Scheduled`) vs **Debezium Log-Mining CDC** inside Spring Boot.",
                "answer": "A `@Scheduled` poller using `SELECT ... FOR UPDATE SKIP LOCKED` takes minimal setup with no extra Kafka Connect cluster and works well up to ~1k events/s. Debezium WAL CDC removes DB polling overhead completely and scales cleanly to 20k+ events/s."
              }
            ],
            importantTakeaways: [
              "Never mix DB writes and `kafkaTemplate.send()` directly without an Outbox—that is the Dual-Write bug.",
              "Write business state + `outbox` row inside the exact same `@Transactional` commit.",
              "Relay via Debezium CDC (best at scale) or a locked poller, and keep consumers idempotent."
            ],
            usedInProduction: "Standard reliability pattern across fintech, e-commerce, and logistics microservices (Uber, Airbnb, Shopify) for guaranteed event publishing.",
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
            quickAnswer: "With `spring-kafka`, produce events via `KafkaTemplate.send(topic, key, payload)` using an entity ID key to preserve partition order, and consume with `@KafkaListener`. Use `AckMode.MANUAL_IMMEDIATE` so offsets commit only after DB processing succeeds.",
            mentalModel: "Think of an append-only multi-lane conveyor belt:\n• **`KafkaTemplate`** routes parcels onto consistent lanes (**Partitions**) using `orderId` as the key so `Created`, `Paid`, and `Shipped` stay in order.\n• **`@KafkaListener`** processes parcels one by one and moves a bookmark (**Offset**) forward only after saving to PostgreSQL (`ack.acknowledge()`).",
            whatItIs: "Reliable Spring Kafka pipelines rely on three core practices:\n1. **Always Pass a Partition Key**: Calling `kafkaTemplate.send(\"orders\", event.orderId(), event)` hashes the key consistently so every event for the same order lands in the exact same partition and stays strictly ordered.\n2. **Use `AckMode.MANUAL_IMMEDIATE` for Critical Flows**: Default `AckMode.BATCH` commits offsets automatically across a polled batch. With `MANUAL_IMMEDIATE` and `Acknowledgment ack`, your listener commits the offset only *after* business logic and DB writes succeed.\n3. **Match Concurrency to Partitions**: Setting `@KafkaListener(concurrency = \"3\")` spins up 3 consumer threads—remember that total active threads in a consumer group can never exceed the topic's partition count.\n\n**Concrete Example:**\nA topic `order-events` has 6 partitions. Running 2 pods with `concurrency = \"3\"` gives 6 active consumer threads (1 partition each), and `InventoryConsumer` calls `ack.acknowledge()` only after `service.reserveStock(event)` commits.",
            whyItExists: "Synchronous REST chains break when downstream services slow down or spike. Kafka buffers traffic spikes durably, lets multiple independent teams react to the same event, and retains history for replay.",
            internalWorking: "1. `KafkaTemplate.send(topic, key, data)` serializes key/value and hashes `key` via `DefaultPartitioner` (`murmur2`) to choose a target partition.\n2. `ConcurrentMessageListenerContainer` spawns `concurrency` `KafkaMessageListenerContainer` threads, each polling Kafka via `KafkaConsumer.poll()`.\n3. With `enable.auto.commit=false` and `AckMode.MANUAL_IMMEDIATE`, `ack.acknowledge()` sends an immediate synchronous/queued `OffsetCommitRequest` for that record's partition+offset right after the listener method returns cleanly.",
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
              explanation: "Never swallow exceptions inside a `try/catch` that still calls `ack.acknowledge()`—let failures propagate to Spring Kafka's `DefaultErrorHandler` so configured retries and Dead Letter Topics trigger properly."
            },
            tradeoffs: "**Advantages:**\n• High-throughput partitioned ordering with durable replay and decoupled consumer groups.\n• `MANUAL_IMMEDIATE` prevents committing offsets for unprocessed messages during pod crashes.\n\n**Limitations & Pitfalls:**\n• **Partition ceiling**: If a topic has 6 partitions, running 10 consumer threads leaves 4 threads completely idle.\n• **Consumer group rebalancing**: Slow batch processing exceeding `max.poll.interval.ms` kicks a consumer out of the group and triggers partition rebalances.",
            followUpQuestions: [
              {
                "question": "What causes Kafka Consumer Group Rebalancing, and how do you avoid long pauses?",
                "answer": "Rebalancing triggers when pods scale up, restart, or take longer than `max.poll.interval.ms` (default 5 minutes) between `poll()` calls. Keep `max.poll.records` modest (such as `50`), offload heavy work asynchronously, and configure `CooperativeStickyAssignor` so unaffected partitions stay online during rebalances."
              },
              {
                "question": "Why set **`spring.kafka.listener.ack-mode=MANUAL_IMMEDIATE`** vs automatic batch offsets cleanly in high-integrity listeners?",
                "answer": "Paired with `enable.auto.commit=false`, `MANUAL_IMMEDIATE` commits the Kafka offset strictly *after* your database transaction succeeds, preventing silent message loss on mid-batch crashes (while still pairing with consumer idempotency for duplicate redeliveries)."
              }
            ],
            importantTakeaways: [
              "Always send an entity ID partition key (`orderId`) when per-entity ordering matters.",
              "Use `AckMode.MANUAL_IMMEDIATE` on critical listeners and let failures reach `DefaultErrorHandler`.",
              "Max active consumers per group equals the topic's partition count."
            ],
            usedInProduction: "Powers high-throughput event pipelines (payments, order fulfillment, clickstreams, CDC streams) across Spring Boot microservices.",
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
            quickAnswer: "Use `DefaultErrorHandler` with a `BackOff` policy and `DeadLetterPublishingRecoverer`, or `@RetryableTopic` for non-blocking delayed retries. Transient errors retry automatically, while poison pills and exhausted failures move to a `.DLT` topic without blocking the partition.",
            mentalModel: "Think of airport baggage scanning:\n• If one suitcase has a smudged barcode, the scanner retries three times.\n• If the tag is unreadable (**Poison Pill**), a diverter arm pushes that single bag onto a side inspection belt (`orders.DLT`) so the 10,000 bags behind it keep moving.",
            whatItIs: "Without error handling, a single malformed message creates an infinite crash loop that stalls every message behind it on that partition. Spring Kafka offers two clean solutions:\n1. **`DefaultErrorHandler` + `DeadLetterPublishingRecoverer` (Blocking In-Place Retries)**: Retries quickly in memory (e.g., 3 x 1s), then publishes failed records to `<topic>-dlt` / `.DLT` and commits the main offset. Mark `DeserializationException` as non-retryable so bad payloads move straight to DLT.\n2. **`@RetryableTopic` (Non-Blocking Retry Topics)**: Routes failing records to delayed side topics (`orders-retry-1000`, `orders-retry-2000`, `orders-dlt`) so normal traffic on the main partition never pauses during backoff delays.\n\n**Concrete Example:**\nA corrupt JSON event lands on `orders`. `ErrorHandlingDeserializer` wraps `JsonDeserializer`, forwards the `DeserializationException` to `@RetryableTopic` (which excludes it from retries), and routes it directly to `@DltHandler` on `orders-dlt`.",
            whyItExists: "In Kafka, a consumer cannot skip past an uncommitted poison pill on its own. Without a Dead Letter Topic and `ErrorHandlingDeserializer`, one bad JSON message halts an entire partition indefinitely.",
            internalWorking: "1. `ErrorHandlingDeserializer` catches JSON/Avro deserialization failures before `@KafkaListener` is invoked and stores the exception in a Kafka record header (`springDeserializerExceptionValue`).\n2. `DefaultErrorHandler` checks whether the exception is classified as fatal/non-retryable; if retryable, it waits per `BackOff` (`ExponentialBackOff` or `FixedBackOff`) and seeks the partition back to re-deliver.\n3. Once `maxAttempts` is exhausted, `DeadLetterPublishingRecoverer` sends the original payload plus exception stacktrace headers to the `.DLT` topic and advances the main consumer offset.",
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
              explanation: "Always wrap `JsonDeserializer` with `ErrorHandlingDeserializer` in `application.yml` so malformed JSON routes cleanly into your DLT handler instead of crashing the consumer poll loop."
            },
            tradeoffs: "**Advantages:**\n• Eliminates partition-stalling poison-pill loops while preserving failed payloads and exception headers for inspection and replay.\n• `@RetryableTopic` prevents long backoff delays from blocking healthy records on the same partition.\n\n**Limitations & Pitfalls:**\n• **Ordering trade-off**: Diverting a failing record to a DLT or non-blocking `@RetryableTopic` lets newer events for the same key process ahead of it—avoid non-blocking retries if strict per-key FIFO ordering is mandatory.",
            followUpQuestions: [
              {
                "question": "How do you prevent broken JSON from crashing a Kafka consumer BEFORE @KafkaListener even runs?",
                "answer": "Configure `ErrorHandlingDeserializer` wrapping `JsonDeserializer` (`spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.ErrorHandlingDeserializer`) so deserialization failures are forwarded cleanly into `DefaultErrorHandler` and routed to the DLT."
              },
              {
                "question": "What happens immediately if a non-deserializable corrupt JSON string (`SerializationException`) hits `@KafkaListener` without `ErrorHandlingDeserializer`?",
                "answer": "Without `ErrorHandlingDeserializer`, the consumer fails during `poll()` deserialization before `DefaultErrorHandler` or `@KafkaListener` ever receives the record—putting the polling container into an endless crash loop."
              }
            ],
            importantTakeaways: [
              "Pair `DefaultErrorHandler` + `DeadLetterPublishingRecoverer` (or `@RetryableTopic`) to isolate poison pills.",
              "Always wrap `JsonDeserializer` in `ErrorHandlingDeserializer`.",
              "Be aware that non-blocking retries and DLTs relax strict per-key FIFO ordering."
            ],
            usedInProduction: "Standard fault-tolerance pattern in Kafka microservices, paired with SRE alerts on `.DLT` consumer lag and replay tooling.",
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
            quickAnswer: "Kafka's at-least-once delivery means duplicates happen during restarts or rebalances. Make consumers idempotent by inserting each unique `eventId` into a primary-keyed `processed_events` table inside the same `@Transactional` commit as your business update.",
            mentalModel: "Think of mobile check deposit:\n• If your Wi-Fi drops mid-upload and you tap Deposit twice, the bank checks the **unique check serial number** in its ledger.\n• Seeing that check `#9981` was already deposited, it safely ignores the second tap without crediting your account twice.",
            whatItIs: "True idempotency requires shared atomic storage rather than in-memory checks:\n1. **Avoid Local RAM (`HashMap` / `Set`)**: Pods restart and Kubernetes runs multiple replicas, so in-memory caches forget processed IDs immediately.\n2. **Atomic Database Deduplication (Strongest)**: Give every event a stable `UUID eventId` at creation time. Inside `@Transactional`, run `INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT DO NOTHING` (or catch `DataIntegrityViolationException`) in the *same* database transaction as `walletService.creditAccount(...)`.\n3. **High-Throughput Redis Option**: When avoiding DB hits on read/cache pipelines, use atomic `SETNX eventId 1 EX 86400` in Redis.\n\n**Concrete Example:**\nPod A credits `$50` for `eventId=uuid-1` and commits Postgres, then crashes before `ack.acknowledge()`. Pod B receives the redelivered `uuid-1`, runs `insertIfAbsent(uuid-1)` which returns `0` rows inserted, skips `creditAccount`, and calls `ack.acknowledge()`.",
            whyItExists: "Even with `enable.idempotence=true` on the Kafka producer, a consumer that crashes after committing to PostgreSQL but before committing the Kafka offset will re-read the exact same record on restart—causing double payments without consumer deduplication.",
            internalWorking: "1. The producer (or Outbox table) generates a deterministic/stable `eventId` once before publishing, never regenerating a new UUID on retries.\n2. The consumer opens a single JDBC `@Transactional` boundary and executes `INSERT INTO processed_events(event_id) VALUES (:id) ON CONFLICT DO NOTHING`.\n3. PostgreSQL enforces the primary-key uniqueness lock atomically across concurrent threads/pods—only the winning transaction gets row count `1` and proceeds to update business tables.",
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
              explanation: "Using an atomic `INSERT INTO processed_events ... ON CONFLICT DO NOTHING` (`insertIfAbsent`) inside the same transaction eliminates race conditions completely under parallel consumers."
            },
            tradeoffs: "**Advantages:**\n• Guarantees exact-once business effects even over at-least-once Kafka delivery.\n• Zero check-then-act race conditions because database primary keys serialize duplicate inserts atomically.\n\n**Limitations & Pitfalls:**\n• **Table growth**: Schedule a periodic cleanup job (`DELETE WHERE created_at < NOW() - INTERVAL '7 days'`) or use date-partitioned tables so `processed_events` does not grow unboundedly.\n• **Stable IDs**: Always mint `eventId` once at event creation—never generate a new UUID during retries.",
            followUpQuestions: [
              {
                "question": "Does setting enable.idempotence=true on KafkaProducer solve consumer duplicates?",
                "answer": "No. `enable.idempotence=true` (enabled by default in modern Kafka) only prevents duplicate writes between the Producer and the Kafka Broker. Redeliveries between the Broker and Consumers during restarts or rebalances still require consumer-side idempotency."
              },
              {
                "question": "How do you prevent race conditions cleanly when two consumer threads receive duplicate redeliveries at the exact same millisecond?",
                "answer": "Avoid check-then-act `if (!repo.existsById(id))` in Java—two threads can both see `false` simultaneously. Instead, execute an atomic database `INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT DO NOTHING` inside the same `@Transactional` boundary so the database enforces uniqueness."
              }
            ],
            importantTakeaways: [
              "Producer `enable.idempotence=true` does not stop consumer-side duplicate deliveries.",
              "Insert `eventId` into a unique-constrained `processed_events` table in the same `@Transactional` commit.",
              "Avoid `existsById()` check-then-act races and purge old `processed_events` rows periodically."
            ],
            usedInProduction: "Mandatory safeguard in fintech wallets, billing processors, and order fulfillment Kafka consumers.",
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
            quickAnswer: "Publish in-process domain events via `ApplicationEventPublisher` and handle them with listeners. Because plain `@EventListener` runs before the database commits, use `@TransactionalEventListener(phase = AFTER_COMMIT)` so emails or async jobs only fire after commit.",
            mentalModel: "Think of mailing wedding invitations:\n• **`@EventListener`**: Drops invitations in the mailbox the moment you walk into the courthouse—if the paperwork gets rejected (`Transaction Rollback`), guests arrive for a wedding that never happened.\n• **`@TransactionalEventListener(AFTER_COMMIT)`**: Waits until the marriage certificate is officially signed (`DB Commit`) before mailing a single card.",
            whatItIs: "Using `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` prevents two classic Spring bugs:\n1. **No Ghost Side-Effects**: If `placeOrder()` throws a validation or payment error right after `publishEvent(...)` and rolls back PostgreSQL, Spring discards the `AFTER_COMMIT` listener instead of sending a fake confirmation email.\n2. **No Async Read-Before-Commit Races**: When an `@Async @EventListener` runs on a background thread while the caller's transaction is still open, `orderRepo.findById(event.orderId())` fails to see the uncommitted row. `AFTER_COMMIT` delays dispatch until the database commit finishes.\n3. **Extra DB Writes Inside `AFTER_COMMIT`**: Because the original transaction is already closed when `AFTER_COMMIT` fires, any new JPA `save()` inside the listener needs `@Transactional(propagation = Propagation.REQUIRES_NEW)` (or `@Async @Transactional`).\n\n**Concrete Example:**\n`OrderService.placeOrder()` saves an order and publishes `OrderPlacedEvent`. If stock reservation throws an exception 2 lines later, the DB rolls back and `OrderNotificationListener` never sends the confirmation email.",
            whyItExists: "Domain services need a clean way to trigger secondary actions (emails, audit logs, cache eviction) without tight coupling or circular dependencies—yet running side-effects before commit causes phantom notifications and async race conditions.",
            internalWorking: "1. When `ApplicationEventPublisher.publishEvent()` runs inside an active transaction, `TransactionalApplicationListenerMethodAdapter` sees `TransactionSynchronizationManager.isSynchronizationActive()` is `true` and registers a `TransactionSynchronization` callback instead of invoking the listener immediately.\n2. If the transaction rolls back, the callback is dropped (unless `phase = AFTER_ROLLBACK` or `AFTER_COMPLETION` is chosen).\n3. Once the physical JDBC `commit()` succeeds, Spring invokes `afterCommit()`, dispatching the listener safely.",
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
              explanation: "If the `AFTER_COMMIT` listener itself writes new rows to the database, annotate it with `@Transactional(propagation = Propagation.REQUIRES_NEW)` because the triggering transaction has already committed and closed."
            },
            tradeoffs: "**Advantages:**\n• Decouples domain modules cleanly inside a single app without external broker overhead.\n• Prevents ghost notifications and async read-before-commit bugs.\n\n**Limitations & Pitfalls:**\n• **Closed transaction trap**: Calling `repo.save()` inside `AFTER_COMMIT` without `REQUIRES_NEW` fails to start a new writable commit.\n• **Single-JVM scope**: Application events live only in RAM—if the pod crashes right after DB commit before the listener finishes, the event is lost (use the Outbox Pattern for mission-critical durability).",
            followUpQuestions: [
              {
                "question": "Why would a DB write inside @TransactionalEventListener(AFTER_COMMIT) fail to save?",
                "answer": "Because the original transaction has already committed and closed, Spring does not bind a fresh active transaction by default. Add `@Transactional(propagation = Propagation.REQUIRES_NEW)` (or run the DB write in an `@Async @Transactional` method)."
              },
              {
                "question": "What sneaky bug happens if a listener annotated with **`@TransactionalEventListener(phase = AFTER_COMMIT)`** saves a NEW JPA entity inside that listener?",
                "answer": "Because `AFTER_COMMIT` runs after the originating physical JDBC transaction has already committed, calling `repo.save()` inside it silently lacks a new active commit boundary unless you annotate the listener with `@Transactional(propagation = Propagation.REQUIRES_NEW)`."
              }
            ],
            importantTakeaways: [
              "Use `@TransactionalEventListener(phase = AFTER_COMMIT)` for emails, cache evictions, and `@Async` listeners.",
              "Add `@Transactional(propagation = REQUIRES_NEW)` if an `AFTER_COMMIT` listener needs to write to the DB.",
              "In-process events are not crash-durable—use the Transactional Outbox Pattern when delivery must survive pod crashes."
            ],
            usedInProduction: "Cleanly decouples emails, audit records, and cache invalidations inside modular monoliths and DDD Spring Boot services.",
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
            quickAnswer: "Choose RabbitMQ for task queues and flexible routing (Topic/Headers exchanges, priority queues, and TTL where messages delete after ack). Choose Apache Kafka for high-throughput event streaming and replayable logs read independently by multiple consumer groups.",
            mentalModel: "Think of a Post Office versus a Public Library:\n• **RabbitMQ (Smart Broker, Dumb Consumer)**: A sorting hub that routes each parcel to a worker's queue using flexible rules and removes it once acknowledged.\n• **Kafka (Dumb Broker, Smart Consumer)**: An append-only chronological logbook—five independent teams can read the exact same history (`replay`) at completely different speeds.",
            whatItIs: "Pick the broker based on routing complexity, retention, and throughput:\n1. **Choose RabbitMQ (`spring-boot-starter-amqp`) When**:\n   - You need rich routing exchanges (Direct, Fanout, Topic wildcards like `orders.eu.*.created`, Headers).\n   - You need per-message Priority Queues (1–10) or built-in delayed/TTL dead-letter queues.\n   - Workers process background jobs and delete each message once acknowledged.\n2. **Choose Apache Kafka (`spring-kafka`) When**:\n   - You ingest 100k+ events/sec (telemetry, order streams, CDC pipelines, clickstreams).\n   - Multiple independent consumer groups (`billing`, `search`, `analytics`) consume the same stream without interfering with one another.\n   - You need **offset replay**—rewinding a consumer group back three days to fix a bug or rebuild an Elasticsearch index.\n\n**Concrete Example:**\nAn invoice-rendering worker pool with VIP priority jobs fits RabbitMQ's priority queue cleanly, whereas `order-events` consumed independently by Billing, Fraud, and Analytics (plus 7-day replay) fits Kafka.",
            whyItExists: "Forcing RabbitMQ to retain millions of historical events fills broker memory and bottlenecks queues, while forcing Kafka to emulate dynamic per-message priorities or complex wildcard routing adds awkward partitioning workarounds.",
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
              explanation: "Spring Boot integrates both smoothly through `spring-boot-starter-amqp` (`RabbitTemplate`) and `spring-kafka` (`KafkaTemplate`)."
            },
            tradeoffs: "**Advantages:**\n• RabbitMQ excels at complex routing, priority jobs, and low-latency task distribution.\n• Kafka excels at massive horizontal throughput, multi-consumer fan-out, and time-travel replay.\n\n**Limitations & Pitfalls:**\n• **Scaling difference**: RabbitMQ scales by adding competing consumers to one shared queue; Kafka scaling is bounded by the topic's partition count.\n• Classic RabbitMQ queues remove messages once acked (use RabbitMQ Streams only if log replay is specifically needed on RabbitMQ).",
            followUpQuestions: [
              {
                "question": "Can multiple Spring Boot services read the same message independently in Kafka vs RabbitMQ?",
                "answer": "In Kafka, each microservice simply uses a distinct `groupId` to read the full topic independently at its own offset. In RabbitMQ, you publish to a Fanout or Topic Exchange bound to separate dedicated queues per microservice."
              },
              {
                "question": "Why does RabbitMQ outperform Kafka cleanly on complex routing patterns (`Topic exchanges, Dead-Letter TTL priority queues`) at < 30k msg/s?",
                "answer": "RabbitMQ pushes messages through smart broker exchanges with native wildcard bindings, per-message priority queues, and per-message TTL routing. Kafka strips out broker-side routing in favor of a sequential partitioned disk log to sustain millions of messages per second and multi-day replay."
              }
            ],
            importantTakeaways: [
              "RabbitMQ = smart broker for job queues, wildcard routing, per-message TTL, and priority queues.",
              "Kafka = durable partitioned log for high throughput, multi-group fan-out, and offset replay.",
              "In Kafka, consumer scaling per group is capped by partition count."
            ],
            usedInProduction: "Many platforms run RabbitMQ for background task/priority jobs and Kafka for event streaming, replayable audit logs, and cross-service analytics.",
            relatedTopics: ["sb-kafka-spring-boot", "sb-outbox-pattern", "sb-cqrs-event-sourcing"]
          }
        }
      ]
    }
  ]
};
