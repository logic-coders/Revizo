import { Question } from "@/types";

export const msFundamentalsAdditions: Question[] = [
  {
    id: "ms-phase1-soa-vs-ms",
    question: "Compare **Monolith vs Modular Monolith vs SOA vs Microservices**—and explain exact criteria for when NOT to adopt Microservices.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "A Modular Monolith keeps one deployable unit with strict internal module walls. SOA connects coarse services via a central message bus, while Microservices own separate databases and talk over lightweight APIs. Split into microservices only when team size or scaling requires it.",
      whyItExists:
        "Jumping straight from a small codebase to a dozen microservices trades fast in-memory method calls for network latency, distributed failures, and heavy operational overhead. Understanding these trade-offs prevents teams from over-engineering early products into slow, fragile systems.",
      whatItIs:
        "**How the Four Architectures Compare Step-by-Step:**\n1. **Classic Monolith**: All features share one codebase, one deployment unit, and one database with unrestricted cross-module imports. Easy to start, but turns into tangled spaghetti as teams grow.\n2. **Modular Monolith (Best Starting Point)**: Still deploys as one unit, but enforces strict package boundaries (for example, `orders` can only call `inventory`'s public API or publish in-process events, never query `inventory` tables directly).\n3. **SOA (Service-Oriented Architecture)**: Splits an enterprise into large coarse-grained services connected via a central **ESB (Enterprise Service Bus)**—middleware that holds routing, XML transformation, and business rules (*smart pipes, dumb endpoints*), often still sharing one central database.\n4. **Microservices**: Autonomous services aligned to business **bounded contexts** (*smart endpoints, dumb pipes*). Each service owns its own private database, scales independently, and talks over lightweight HTTP, gRPC, or Kafka.\n\n**When NOT to Adopt Microservices (Stick to a Modular Monolith):**\n• Engineering org has fewer than ~15–20 developers (coordination overhead outweighs independence).\n• Domain boundaries are still shifting weekly (wrong service splits are 10x harder to refactor across network APIs).\n• Your team lacks automated CI/CD, centralized logging, and container orchestration.",
      mentalModel:
        "Think of a restaurant operation. A Classic Monolith is one open kitchen where every cook grabs from any pot. A Modular Monolith keeps one roof, but tapes off dedicated prep stations so teams only pass finished plates through a window. SOA routes every order through a central head-office dispatcher (`ESB`), while Microservices are independent food trucks owning their own kitchens and talking directly over simple radio calls.",
      comparisonTable: {
        title: "Monolith vs Modular Monolith vs SOA vs Microservices",
        headers: ["Dimension", "Modular Monolith", "SOA", "Microservices"],
        rows: [
          ["Database Ownership", "1 shared DB (logical module schemas)", "Often shared enterprise database", "Strict Database per Service"],
          ["Communication", "In-process JVM method calls (< 1µs)", "Heavy ESB (SOAP/XML/WS-* rules)", "Lightweight HTTP/REST, gRPC, Kafka (`dumb pipes`)"],
          ["Deployment Unit", "Single JAR / container", "Coarse coarse-grained EAR/WAR suites", "Fully independent service pipelines"],
          ["Org Sweet Spot", "2–30 engineers, early/mid product", "Legacy enterprise EAI integration", "30+ engineers, distinct bounded scaling teams"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `// Modular Monolith Pattern (Spring Modulith):
// Enforce strict package boundaries AT COMPILE/TEST TIME before ever splitting networks!
package com.revizo.orders.api;
public interface OrderPlacedEvent { String orderId(); long cents(); }

// Spring Modulith verifies that com.revizo.inventory NEVER directly imports
// com.revizo.orders.internal.OrderRepository — only public API & events!`,
        explanation:
          "Starting as a **Spring Modulith** lets you draw clean DDD module walls with zero network hops—making future extraction of a hot module into its own Microservice trivial when traffic demands it."
      },
      tradeoffs:
        "• **Advantages**: Microservices unlock independent deployments, isolated fault boundaries, and tailored scaling (for example, scaling a Python ML service separately from a Java payment service).\n• **Limitations & Pitfalls**: Splitting too early introduces network tail latency, eventual consistency complexity, and steep Kubernetes and observability costs.",
      usedInProduction:
        "Shopify processes massive peak checkout traffic on a disciplined Modular Monolith, while Amazon and Uber extract dedicated microservices only when team autonomy or asymmetric throughput justifies it.",
      importantTakeaways: [
        "SOA relies on smart middleware (`ESB`) and often shared databases; Microservices rely on smart endpoints, dumb pipes, and database-per-service.",
        "Start with a Modular Monolith enforced by compile-time module rules unless team bottlenecks, compliance isolation (PCI), or divergent scaling demand splitting.",
        "Splitting along unstable domain boundaries creates a Distributed Monolith—all the network cost with none of the independence."
      ],
      followUpQuestions: [
        {
          "question": "What is a 'Distributed Monolith' and how do you spot it early?",
          "answer": "Services split across processes yet sharing one database schema OR requiring lock-step synchronized releases across 5 repos for every feature—all network cost of Microservices with none of the independence."
        },
        {
          "question": "How does Spring Modulith validate boundaries without splitting into microservices?",
          "answer": "It inspects Java package/module dependencies at test time (`ApplicationModules.of(...).verify()`), ensuring module internals aren't bypassed while emitting clean domain events."
        }
      ],
      relatedTopics: [
        { title: "Monolith vs Microservices & DDD Bounded Contexts", id: "ms-arch-1" },
        { title: "Strangler Fig Migration Pattern", id: "ms-arch-7" }
      ]
    }
  }
];

export const msCommunicationAdditions: Question[] = [
  {
    id: "ms-phase1-sync-clients",
    question: "Compare **OpenFeign vs `WebClient` vs Spring 6 `RestClient` (`@HttpExchange`)**, Connection Pooling, and Timeout Budgeting across service hops.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Spring 6's `RestClient` with `@HttpExchange` is the modern default for synchronous calls (scaling easily on Java 21 Virtual Threads), while `WebClient` suits reactive streaming. Always configure connection pools and shrinking downstream timeouts so hanging sockets cannot freeze your service.",
      whyItExists:
        "Default HTTP clients often ship with infinite read timeouts and no connection pooling, meaning one unresponsive partner API can hold worker threads open forever. Without strict timeout budgets across hops, a single slow dependency exhausts server pools and triggers a site-wide 504 outage.",
      whatItIs:
        "**1. Choosing the Right Spring Boot 3 HTTP Client:**\n• **`RestClient` + `@HttpExchange` (Default for Spring MVC)**: Fluent synchronous API that lets you declare clean Java interfaces (`@GetExchange`) without adding OpenFeign. Paired with Java 21 Virtual Threads, blocking calls park cheaply without tying up OS threads.\n• **`WebClient` (Reactive / Streaming)**: Non-blocking client powered by Netty's event loop. Keep it for Spring Cloud Gateway, Server-Sent Events, or high-concurrency parallel scatter-gather calls.\n• **`OpenFeign`**: Declarative Spring Cloud client now in maintenance mode; migrate new Spring 6+ services to `@HttpExchange`.\n\n**2. Why Connection Pooling Matters:**\nOpening a fresh TCP + TLS connection on every call adds ~50–150ms of handshake latency. Swap the JDK's basic `HttpURLConnection` for **Apache HttpClient 5** or **Reactor Netty** to reuse persistent keep-alive sockets and cap max connections per downstream host.\n\n**3. How Timeout Budgeting Works (Concrete Trace):**\n1. User hits API Gateway with a **`2,000ms`** overall budget.\n2. Gateway forwards to `order-service`, which spends **`200ms`** locally—leaving **`1,800ms`**.\n3. `order-service` calls `inventory-service` with a **`500ms`** read timeout (allowing 1 retry = `1,000ms` total), never `3,000ms`—so downstream never keeps burning CPU after the user has already timed out.",
      mentalModel:
        "Imagine catching a train that leaves in 15 minutes. If your cab ride takes 13 minutes, starting a 10-minute sit-down order at the station makes no sense—the train will already be gone. Timeout budgeting works the same way: each downstream service receives only the time remaining on the caller's clock.",
      internalWorking:
        "1. **Three Distinct Timeouts**: Set `connectionRequestTimeout` (max wait to borrow an idle socket from the local pool), `connectTimeout` (TCP handshake wait), and `socketTimeout` / `readTimeout` (max gap between response packets).\n2. **Keep-Alive Eviction**: Configure client pool idle eviction (e.g., `30–45s`) strictly shorter than AWS ALB or Envoy idle timeouts (`60s`) so the client never picks a half-closed socket.\n3. **Deadline Propagation**: Attach remaining time headers (`grpc-timeout` or `X-Request-Deadline`) so deep services abort immediately when `remaining <= 0`.",
      comparisonTable: {
        title: "Spring Boot 3 Inter-Service HTTP Clients",
        headers: ["Client", "Style & Paradigm", "Thread Model", "Recommendation (Spring Boot 3.2+)"],
        rows: [
          ["RestClient + @HttpExchange", "Fluent sync OR declarative interface", "Blocking (scales effortlessly on Virtual Threads)", "DEFAULT choice for clean Spring MVC microservices"],
          ["WebClient", "Reactive (`Mono`/`Flux`)", "Non-blocking Netty Event Loop", "Best for WebFlux streaming, Gateway & massive parallel fan-outs"],
          ["OpenFeign", "Declarative `@FeignClient`", "Blocking (Spring Cloud)", "Existing Spring Cloud projects; migrating to `@HttpExchange`"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `import org.springframework.web.client.RestClient;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.web.service.annotation.*;
import java.time.Duration;

// Modern Spring 6 Declarative HTTP Client (Zero OpenFeign dependency needed!)
@HttpExchange("/api/v1/inventory")
public interface InventoryClient {
    @GetExchange("/{sku}")
    StockDto checkStock(@org.springframework.web.bind.annotation.PathVariable String sku);
}

// Configure Pooled HttpClient5 + Strict Connect/Socket Timeouts!
class HttpClientConfig {
    RestClient pooledRestClient() {
        var factory = new HttpComponentsClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(500));
        factory.setConnectionRequestTimeout(Duration.ofMillis(300));
        // Always set socket readTimeout in HttpClient RequestConfig too!
        return RestClient.builder().baseUrl("http://inventory-svc").requestFactory(factory).build();
    }
}
record StockDto(String sku, int available) {}`,
        explanation:
          "JDK's simple default `HttpURLConnection` lacks fine pool eviction controls—swap in **Apache HttpClient 5** or **Netty** for keep-alive limits, stale-connection eviction, and strict timeouts."
      },
      tradeoffs:
        "• **Advantages**: Pooled HTTP/1.1 keep-alive sockets cut per-call TLS handshake overhead by 10x, and shrinking timeouts stop zombie work early.\n• **Limitations & Pitfalls**: If your pool's keep-alive outlives an upstream AWS ALB or NAT gateway's 60-second idle timeout, clients hit sudden `NoHttpResponseException` errors unless stale-connection eviction is enabled.",
      usedInProduction:
        "Google and gRPC propagate `grpc-timeout` deadlines natively on every RPC frame so downstream database queries cancel immediately once a caller disconnects.",
      importantTakeaways: [
        "Set all three HTTP timeouts explicitly: pool acquisition timeout, TCP connect timeout, and socket read timeout.",
        "Downstream timeout budgets (including retries) must stay strictly smaller than the upstream caller's timeout.",
        "Evict idle pooled HTTP connections before cloud load balancers close them silently."
      ],
      followUpQuestions: [
        {
          "question": "Why do Spring Boot HTTP/1.1 connection pools sometimes throw `NoHttpResponseException` behind AWS ALB / Envoy?",
          "answer": "If the ALB's idle connection timeout (`60s`) matches or is shorter than the client pool's keep-alive eviction, ALB closes the socket just as the client reuses it—fix by setting client pool `maxIdleTime = 30s–45s` + retry idempotent GETs."
        },
        {
          "question": "Should `@HttpExchange` / `RestClient` replace `WebClient` completely?",
          "answer": "For standard MVC services on Java 21 Virtual Threads, `RestClient` + `@HttpExchange` is simpler and equally scalable; keep `WebClient` for Spring Cloud Gateway, WebFlux SSE streaming, or reactive pipelines."
        }
      ],
      relatedTopics: [
        { title: "REST vs gRPC vs WebClient", id: "ms-com-1" },
        { title: "Timeout Budgeting & Retry Storms", id: "ms-res-4" }
      ]
    }
  }
];

export const msDiscoveryAndResilienceAdditions: Question[] = [
  {
    id: "ms-phase1-discovery-internals",
    question: "Compare **Client-Side Discovery (Eureka + LoadBalancer) vs Server-Side Discovery (Kubernetes Service / CoreDNS)**—including Eureka Self-Preservation & K8s DNS gotchas.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "In client-side discovery like Eureka, apps cache pod IPs and pick one themselves; in server-side discovery like Kubernetes Services, callers hit one virtual address and `kube-proxy` routes to healthy pods. Eureka preserves routes during splits, while Kubernetes drops unready pods automatically.",
      whyItExists:
        "Containers start, crash, and change IP addresses constantly, so hardcoding hostnames breaks immediately. Teams also run into silent production imbalances when JVM DNS caching or persistent HTTP/2 connections pin all traffic onto a single pod even after Kubernetes scales out.",
      whatItIs:
        "**How Both Discovery Models Work Step-by-Step:**\n1. **Client-Side Discovery (Netflix Eureka + Spring Cloud LoadBalancer)**:\n   - On startup, each microservice registers its IP and port with the **Eureka Server** and sends a heartbeat every **30 seconds**.\n   - Callers download the registry locally every 30s and pick a healthy IP in-process using round-robin.\n   - **Self-Preservation Mode**: If more than **15%** of registered instances stop sending heartbeats at once, Eureka assumes a network partition occurred rather than simultaneous crashes—so it freezes evictions to keep existing routes alive.\n2. **Server-Side Discovery (Kubernetes `Service` + CoreDNS)**:\n   - Callers send requests to one stable DNS name like `http://order-svc:8080`, which resolves to a virtual **ClusterIP**.\n   - Kubernetes runs each pod's `readinessProbe`; unready pods are pulled out of the `Endpoints` list automatically.\n   - `kube-proxy` (or eBPF like Cilium) intercepts packets to the ClusterIP and distributes new connections across healthy pod IPs—zero discovery SDK required in your Java code.\n3. **The Kubernetes gRPC / HTTP/2 Pinning Gotcha**:\n   - Because `kube-proxy` balances at the **TCP connection (L4)** level, a persistent HTTP/2 or gRPC channel opens *one* TCP socket to Pod 1 and sends 100% of RPCs there even after HPA scales to 10 pods. Fix this using a **Headless Service** (`clusterIP: None`) with client-side balancing, or an L7 service mesh like Envoy/Linkerd.",
      mentalModel:
        "Client-side discovery is like every driver downloading an updated branch phonebook every 30 seconds and driving straight to a store. Server-side discovery is like dialing one toll-free 800 number (`kube-proxy`), where the switchboard connects you to an available agent behind the scenes.",
      internalWorking:
        "1. **Eureka 3-Tier Cache**: Eureka writes registrations into a `registry` map, invalidates a `readWriteCacheMap`, and syncs a `readOnlyCacheMap` every 30s (so changes can take up to ~90s to propagate).\n2. **K8s Endpoints Loop**: `kubelet` runs each pod's `readinessProbe`; the EndpointSlice controller updates cluster nodes' `iptables`/IPVS/eBPF NAT rules whenever pod readiness flips.\n3. **JVM DNS TTL**: By default, some JVM configurations cache DNS lookups longer than pod lifetimes—set `-Dsun.net.inetaddr.ttl=5` when relying on headless DNS A-records.",
      comparisonTable: {
        title: "Client-Side (Eureka) vs Server-Side (Kubernetes)",
        headers: ["Dimension", "Client-Side (Eureka)", "Server-Side (Kubernetes Service + CoreDNS)"],
        rows: [
          ["Lookup Actor", "Client SDK fetches registry every 30s", "OS DNS + `kube-proxy` iptables/IPVS or eBPF"],
          ["Extra Network Hop?", "None (client talks straight to pod IP)", "1 virtual ClusterIP translation (or Envoy sidecar in Istio)"],
          ["Health Check", "Push heartbeats (30s) + Self-Preservation safeguard", "Pull `readinessProbe` removes unready Pod from Endpoints"],
          ["Language Independence", "Requires language-specific Eureka client", "100% polyglot (`curl http://order-svc` just works!)"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Crucial Kubernetes gotcha for Java HTTP/2 or gRPC clients:
# K8s ClusterIP load-balances at TCP CONNECTION setup (L4)!
# With HTTP/2 or gRPC persistent single TCP connection:
# ALL 10,000 RPS pin to ONE single Pod even after HPA scales 1 -> 10 Pods!
# FIX:
# 1. Use Headless Service (clusterIP: None) + Client-Side LB (gRPC round_robin), OR
# 2. Use L7 Service Mesh (Istio / Linkerd / Envoy) splitting streams per RPC!
# 3. Also tune JVM DNS TTL if relying on DNS A-records: -Dsun.net.inetaddr.ttl=5`,
        explanation:
          "Because L4 `kube-proxy` only routes NEW TCP connections, multiplexed HTTP/2/gRPC connections stay pinned to the first Pod unless you use L7 Envoy/Istio or a K8s Headless Service."
      },
      tradeoffs:
        "• **Advantages**: Eureka favors Availability (`AP` in CAP), surviving brief registry outages via local caches and Self-Preservation; Kubernetes Services work identically across Java, Go, and Python with zero client libraries.\n• **Limitations & Pitfalls**: Eureka can serve stale IPs for up to ~90s, while Kubernetes `ClusterIP` L4 balancing silently starves new pods when clients hold long-lived HTTP/2 or gRPC sockets.",
      usedInProduction:
        "Modern Kubernetes platforms replace Eureka with native `Service` + `readinessProbe` for REST, and pair Headless Services or Envoy/Linkerd L7 proxies for gRPC.",
      importantTakeaways: [
        "Eureka Self-Preservation halts mass eviction during network splits—keep it enabled in production.",
        "Kubernetes `ClusterIP` only load-balances new TCP connections, not individual HTTP/2 or gRPC streams.",
        "Keep JVM DNS caching short (`-Dsun.net.inetaddr.ttl=5`) when using Headless Services."
      ],
      followUpQuestions: [
        {
          "question": "Why does a Kubernetes `Service` (`ClusterIP`) break round-robin load balancing for long-lived gRPC connections?",
          "answer": "Because `kube-proxy` operates at **L4 TCP connection setup**—a client opening 1 persistent HTTP/2 channel sends 100% of RPCs to a single Pod unless using L7 Envoy/Istio or a Headless Service with client-side gRPC balancing."
        },
        {
          "question": "How can stale JVM DNS caches delay Kubernetes failover?",
          "answer": "Ensure `-Dsun.net.inetaddr.ttl` (or `networkaddress.cache.ttl` in `java.security`) is kept short (e.g., `5–30` seconds) rather than caching DNS IPs forever."
        }
      ],
      relatedTopics: [
        { title: "Service Discovery & API Gateway Architecture", id: "ms-arch-3" },
        { title: "Kubernetes Readiness/Liveness Probes & Autoscaling", id: "ms-phase1-docker-k8s-hpa" }
      ]
    }
  },
  {
    id: "ms-phase1-resilience-bulkhead",
    question: "Master **Resilience4j Internals**: Sliding Windows, **Semaphore vs ThreadPool Bulkhead**, and the exact **Aspect Decorator Order**!",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Resilience4j tracks failure and slow-call rates using sliding windows to trip Circuit Breakers before dependencies collapse. Bulkheads isolate slow calls with either a lightweight `Semaphore` or a dedicated `ThreadPool`, and Spring AOP executes `Retry` outside `CircuitBreaker` by default.",
      whyItExists:
        "One sluggish partner API can hold every shared Tomcat thread hostage, taking down unrelated healthy endpoints like login or cart. Getting the decorator order backward also skews failure metrics or lets retries keep hammering a service whose circuit is already open.",
      whatItIs:
        "**How Resilience4j Internals Work Step-by-Step:**\n1. **Sliding Windows (`COUNT_BASED` vs `TIME_BASED`)**:\n   - **Count-Based** keeps a circular array of the last `N` calls (e.g., 100 calls). It stays quiet during low-traffic 3 AM hours until `minimumNumberOfCalls` finish.\n   - **Time-Based** aggregates calls into 1-second buckets over the last `N` seconds (e.g., 20s). Enabling `slowCallRateThreshold` (say, 70% over `2s`) trips the breaker on silent latency brownouts before explicit `500` errors appear.\n2. **Bulkhead Isolation (`Semaphore` vs `ThreadPool`)**:\n   - **`SemaphoreBulkhead` (Default)**: Wraps an atomic `Semaphore(25)` around calls on the **caller thread**. If 25 threads are busy calling `paymentApi`, the 26th fails fast—leaving the remaining 175 Tomcat threads free for healthy endpoints. Ideal for Spring MVC and Java 21 Virtual Threads.\n   - **`ThreadPoolBulkhead`**: Submits work to a bounded dedicated `ThreadPoolExecutor` and returns a `CompletableFuture`, letting a `TimeLimiter` cancel hung legacy blocking calls.\n3. **Aspect Decorator Order (Outer to Inner)**:\n   - By default in `resilience4j-spring-boot3`, aspects wrap outside-in as: **`Retry` -> `CircuitBreaker` -> `RateLimiter` -> `TimeLimiter` -> `Bulkhead`**.\n   - Because `Retry` is outermost, each attempt passes through `CircuitBreaker`: if attempt 1 fails, the breaker records it; if the breaker flips `OPEN`, attempt 2 immediately hits `CallNotPermittedException` instead of calling the dead server.",
      mentalModel:
        "A bulkhead is a watertight wall inside a ship's hull: if one compartment floods, closing that door keeps the rest of the vessel floating. Placing `Retry` outside `CircuitBreaker` acts like a cautious assistant who checks whether the circuit lock has engaged before knocking again.",
      internalWorking:
        "1. **Lock-Free Ring Buffers**: `FixedSizeSlidingWindowMetrics` updates counters atomically via CAS (`AtomicReference` / bitsets) without blocking caller threads.\n2. **AOP `@Order` Precedence**: Spring executes lower `@Order` values first on entry—`Retry` sits at `Ordered.LOWEST_PRECEDENCE - 3` (outermost), while `CircuitBreaker` sits at `LOWEST_PRECEDENCE - 2`.\n3. **Context Loss**: `ThreadPoolBulkhead` switches worker threads, dropping `ThreadLocal` data (`SecurityContext`, `MDC` trace IDs) unless wrapped with Micrometer Context Propagation.",
      flowDiagram: {
        title: "Resilience4j Default Aspect Execution Order (Outer -> Inner)",
        subtitle: "Execution path in `resilience4j-spring-boot3` default precedence",
        steps: [
          { step: 1, title: "Retry (Outermost Default in Boot: order MAX_VALUE-3)", desc: "Retries inner failures cleanly—aborts fast on CallNotPermittedException!", icon: "" },
          { step: 2, title: "CircuitBreaker", desc: "Checks CLOSED / OPEN / HALF_OPEN sliding-window metrics", icon: "", highlight: true },
          { step: 3, title: "RateLimiter", desc: "Enforces TPS permission quota", icon: "" },
          { step: 4, title: "TimeLimiter & Bulkhead (Innermost)", desc: "Caps max concurrency slots & async execution deadline", icon: "" }
        ]
      },
      codeDemo: {
        language: "yaml",
        code: `resilience4j:
  circuitbreaker:
    instances:
      paymentApi:
        slidingWindowType: TIME_BASED
        slidingWindowSize: 20          # Last 20 seconds
        minimumNumberOfCalls: 10
        failureRateThreshold: 50       # Open if >= 50% fail
        slowCallRateThreshold: 70      # Also trip on slow degradation BEFORE hard 500s!
        slowCallDurationThreshold: 2s
        waitDurationInOpenState: 15s
        permittedNumberOfCallsInHalfOpenState: 3
  bulkhead:
    instances:
      paymentApi:
        maxConcurrentCalls: 25         # Semaphore cap: 175 other Tomcat threads stay free!
        maxWaitDuration: 50ms`,
        explanation:
          "Enabling `slowCallRateThreshold` is vital: downstream thread exhaustion shows up as 10-second hangs long before explicit HTTP 500s start firing."
      },
      tradeoffs:
        "• **Advantages**: Ring-buffer metrics add negligible latency (< 10µs), and `SemaphoreBulkhead` isolates noisy dependencies without creating extra OS threads.\n• **Limitations & Pitfalls**: `ThreadPoolBulkhead` breaks Spring `ThreadLocal` context (`SecurityContext`, `MDC` trace IDs) unless you configure `ContextPropagatingTaskDecorator`, and un-tuned retries inside wrong aspect orders can amplify outages.",
      usedInProduction:
        "E-commerce platforms wrap non-critical recommendations and third-party tax APIs in `SemaphoreBulkhead` + `CircuitBreaker` so slow partners never starve checkout threads.",
      importantTakeaways: [
        "Always configure `slowCallDurationThreshold` in Circuit Breakers—silent 10-second hangs exhaust threads faster than crisp 500 errors.",
        "Use `SemaphoreBulkhead` for MVC and Virtual Threads; reserve `ThreadPoolBulkhead` for stubborn legacy SDKs ignoring socket timeouts.",
        "Verify Spring AOP decorator order so `Retry` wraps outside `CircuitBreaker` (or intentionally re-order if you want retries invisible to breaker metrics)."
      ],
      followUpQuestions: [
        {
          "question": "What happens if `CircuitBreaker` is placed OUTSIDE `Retry` instead of INSIDE `Retry`?",
          "answer": "If `CircuitBreaker` wraps `Retry`, 3 failed attempts count as only **1** failure inside CB metrics AND retries might execute ignoring an OPEN trip mid-flight! Resilience4j's default places **`Retry` outside `CircuitBreaker`**."
        },
        {
          "question": "When should `ThreadPoolBulkhead` be chosen over `SemaphoreBulkhead`?",
          "answer": "When calling a genuinely slow blocking legacy client that doesn't honor socket/interrupt timeouts reliably—isolating callers asynchronously with `TimeLimiter` cancellation on `CompletableFuture`."
        }
      ],
      relatedTopics: [
        { title: "Circuit Breaker Patterns & State Machine", id: "ms-arch-2" },
        { title: "Bulkheads, Load Shedding & Cascading Failures", id: "ms-res-1" }
      ]
    }
  }
];

export const msConsistencyKafkaObsOpsAdditions: Question[] = [
  {
    id: "ms-phase1-saga-orchestration",
    question: "Why avoid **Two-Phase Commit (2PC)** in Microservices, compare **Saga Choreography vs Orchestration**, and handle **Lack of Isolation (Dirty Reads / Semantic Locks)**?",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Two-Phase Commit holds cross-service DB locks over network calls, hurting throughput and blocking if the coordinator crashes. Sagas instead chain local transactions with undo steps via Choreography or an Orchestrator, using semantic locks to manage concurrent reads.",
      whyItExists:
        "Holding distributed database locks across separate microservices and external payment APIs collapses availability and fails whenever a partner lacks XA support. Yet moving to Sagas sacrifices ACID isolation, allowing concurrent users to observe half-finished state unless you add explicit safeguards.",
      whatItIs:
        "**1. Why Microservices Avoid Two-Phase Commit (2PC):**\n• In 2PC, a coordinator asks every service to **Prepare** (locking rows across databases) and then **Commit**.\n• Locks stay held over network round-trips, cutting throughput drastically. Worse, if the coordinator crashes after `PREPARE`, participants stay stuck holding locks indefinitely (*blocking protocol*), and external SaaS APIs like Stripe do not support XA locks.\n\n**2. Saga Choreography vs Orchestration:**\n• **Choreography (Pub/Sub Events)**: `OrderService` emits `OrderCreated`, `PaymentService` listens and emits `PaymentCaptured`, `InventoryService` reserves stock. Clean for 2–3 steps, but becomes tangled and hard to trace at 8+ steps.\n• **Orchestration (Central Coordinator / Temporal)**: A dedicated Saga state machine explicitly commands Step A, then B, then C, and drives compensating rollbacks (`refundPayment`, `releaseStock`) in reverse order on failure. Ideal for complex multi-step workflows with SLA timeouts.\n\n**3. Handling Lack of Isolation (Dirty Reads & Lost Updates):**\nBecause Step 1 commits locally before Step 3 finishes, another user can read intermediate state! Fix this using:\n1. **Semantic Locks**: Mark rows as `PENDING_RESERVATION` until the Saga finalizes.\n2. **Pivot Transaction**: Structure steps as *Compensatable* (before payment capture) -> *Pivot* (payment capture) -> *Retryable* (send receipt, ship).\n3. **Commutative & Idempotent Updates**: Make `debit`/`credit` adjustments order-independent and safe on redelivery.",
      mentalModel:
        "Booking a trip (flight, hotel, rental car) never locks three companies' databases at once. Instead, a travel agent runs a Saga: each booking starts as `PENDING` (a semantic lock), and once your payment clears (the pivot step), reservations confirm—or trigger cancellation refunds if a leg fails.",
      comparisonTable: {
        title: "Saga Choreography vs Saga Orchestration",
        headers: ["Dimension", "Choreography (Kafka Events)", "Orchestration (Temporal / State Machine)"],
        rows: [
          ["Coordination", "Decentralized: each service reacts & emits next event", "Central orchestrator commands step A -> B -> C"],
          ["Cyclic Coupling", "Risk of cyclic event loops & scattered flow visibility", "Single clear state-machine trace & timeout handler"],
          ["Best Fit", "2–3 loosely coupled domain notifications", "4+ step complex checkout, payments, retries & SLA timeouts"],
          ["Single Point Risk", "No single orchestrator SPOF (broker only)", "Orchestrator must run HA / persistent event log (Temporal/DB)"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `// Countermeasure against Lack of Isolation in Sagas: Semantic Lock + Re-read Version Check!
public void reserveWithSemanticLock(String orderId, String sku, int qty) {
    // Step 1: Mark reservation row status = PENDING_RESERVATION (Semantic Lock!)
    // Other concurrent workflows see PENDING_RESERVATION and block/warn instead of double-spending!
    // Step 2 (Pivot): Payment Captured -> transition reservation -> CONFIRMED!
    // Step 3 (Compensate on failure): transition PENDING_RESERVATION -> RELEASED!
}`,
        explanation:
          "Ordering steps intentionally (**Retryable** updates AFTER the **Pivot Transaction**, **Compensatable** steps BEFORE the Pivot) guarantees deterministic recovery—everything after Payment Capture simply retries until succeeded!"
      },
      tradeoffs:
        "• **Advantages**: Services stay loosely coupled and highly available without cross-database locks.\n• **Limitations & Pitfalls**: Compensating steps must be idempotent and cannot easily undo external side effects—always defer irreversible actions like sending confirmation emails until after the Pivot transaction succeeds.",
      usedInProduction:
        "Uber, Netflix, and Stripe orchestrate critical payment and fulfillment Sagas on durable workflow engines like **Temporal.io** paired with the Transactional Outbox.",
      importantTakeaways: [
        "Sagas provide Atomicity (via compensations), Consistency, and Durability—but NOT Isolation.",
        "Use Semantic Locks (`PENDING` states) and version re-reads to prevent dirty-read anomalies across concurrent Sagas.",
        "Put Compensatable steps before the Pivot transaction and Retryable steps after it."
      ],
      followUpQuestions: [
        {
          "question": "How does a **Pivot Transaction** simplify Saga error recovery?",
          "answer": "Steps *before* the Pivot are **Compensatable**; the Pivot is the go/no-go point (e.g., Payment Captured); steps *after* the Pivot are **Retryable** until guaranteed completion (`Send Receipt`, `Ship`)."
        },
        {
          "question": "Why must Compensating Transactions be Idempotent and Commutative?",
          "answer": "Network timeouts or broker redeliveries can invoke `refundInventory(txId)` twice—or execute cancel BEFORE reserve arrives out-of-order—so compensations must safely handle retries and missing prior state."
        }
      ],
      relatedTopics: [
        { title: "Saga Pattern & Transactional Outbox", id: "ms-data-2" },
        { title: "Distributed Locks & Fencing Tokens", id: "ms-data-4" }
      ]
    }
  },
  {
    id: "ms-phase1-kafka-internals",
    question: "Explain **Kafka Microservice Internals**: Partitions, Consumer Groups & Rebalancing, Replication/ISR, Delivery Semantics (`Exactly-Once`), and **Schema Registry**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Kafka splits topics into ordered log partitions, assigning each partition to at most one consumer per group for parallel scaling. Setting `acks=all` and `min.insync.replicas=2` prevents data loss, while idempotent consumers and a Schema Registry guard against duplicates and breaking changes.",
      whyItExists:
        "Misconfigured Kafka pipelines suffer silent message loss during broker restarts, stop-the-world consumer freezes during deployments, or crashes when a v2 producer changes a JSON field. Understanding partitions, replication, and delivery semantics stops dropped orders and runaway duplicates.",
      whatItIs:
        "**How Kafka Internals Power Reliable Microservices:**\n1. **Partitions & Consumer Groups (Parallelism Limit)**:\n   - A Topic is split into `N` ordered append-only log files (**Partitions**). Events with the same key (like `orderId`) hash to the same partition, preserving per-order ordering.\n   - Inside one **Consumer Group**, each partition is owned by **at most 1 consumer thread**. If a topic has 6 partitions and you deploy 8 pods, 2 pods sit idle!\n2. **Rebalancing Without Freezes**:\n   - Legacy eager rebalances pause *all* consumers whenever 1 pod restarts. `CooperativeStickyAssignor` revokes only the partitions moving to the new pod, keeping healthy traffic flowing.\n3. **Replication & Zero-Loss Durability (`ISR`)**:\n   - Each partition has 1 Leader and Follower replicas. Followers caught up with the leader form the **In-Sync Replicas (`ISR`)**.\n   - Production zero-loss formula: `replication.factor=3`, `min.insync.replicas=2`, and producer `acks=all` (the broker acknowledges only after at least 2 replicas persist the record).\n4. **Delivery Semantics & Schema Registry**:\n   - **At-Most-Once** commits offsets before processing (risks loss on crash). **At-Least-Once** commits manually *after* DB processing (safe when paired with an **Idempotent Consumer**). **Exactly-Once (EOS)** spans Kafka-to-Kafka pipelines using `enable.idempotence=true` and `read_committed`.\n   - **Schema Registry (Avro/Protobuf)** enforces `BACKWARD` compatibility at publish time so v2 producers never break v1 consumers.",
      mentalModel:
        "Think of a Kafka topic as a 6-lane highway (`Partitions`), and a consumer group as toll-booth agents. Only one agent can staff each lane at a time to keep cars in strict order, so hiring 8 agents for 6 lanes leaves 2 workers standing idle.",
      internalWorking:
        "1. **Idempotent Producer (`enable.idempotence=true`)**: Tags every batch with a Producer ID (`PID`) and monotonic sequence number so broker retries deduplicate automatically.\n2. **High Watermark (HWM)**: Consumers can only read up to the highest offset replicated across all `ISR` nodes, preventing dirty reads if a leader crashes.\n3. **Manual Offset Commit**: Disabling `enable-auto-commit` ensures offsets commit only after your local database transaction (and idempotency check) succeeds.",
      flowDiagram: {
        title: "Kafka Producer Durability & Consumer Group Delivery",
        subtitle: "Zero-loss `acks=all` + Partition-to-Consumer 1:1 ownership",
        steps: [
          { step: 1, title: "Producer (acks=all, idempotence=true)", desc: "Key hashes to Partition P; retries never duplicate via PID + Sequence#", icon: "" },
          { step: 2, title: "Partition Leader + ISR Followers", desc: "Broker acks ONLY once min.insync.replicas (e.g. 2) fsync/acknowledge", icon: "", highlight: true },
          { step: 3, title: "Consumer Group Cooperative Sticky Rebalance", desc: "Max active consumers = Partition count; commits offsets manually AFTER DB tx", icon: "" }
        ]
      },
      codeDemo: {
        language: "yaml",
        code: `spring:
  kafka:
    producer:
      acks: all
      properties:
        enable.idempotence: true          # Prevents duplicate writes on network retry!
    consumer:
      enable-auto-commit: false           # NEVER auto-commit blindly before processing succeeds!
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        isolation.level: read_committed   # Required when consuming transactional EOS topics`,
        explanation:
          "`CooperativeStickyAssignor` eliminates 'Stop-The-World' rebalancing pauses by revoking ONLY partitions moving to new pods rather than pausing every consumer."
      },
      tradeoffs:
        "• **Advantages**: Partitioned append-only logs deliver massive throughput with strict per-key ordering and durable replayability.\n• **Limitations & Pitfalls**: Kafka's built-in Exactly-Once (`transactional.id`) only covers Kafka-to-Kafka streams—when writing to PostgreSQL, you still need an Idempotent Consumer or Transactional Outbox.",
      usedInProduction:
        "High-throughput fintech and commerce pipelines run `replication.factor=3`, `min.insync.replicas=2`, `acks=all`, `CooperativeStickyAssignor`, and Avro with Confluent Schema Registry.",
      importantTakeaways: [
        "Maximum parallel consumers in one group equals the topic's partition count.",
        "Always disable `enable-auto-commit` and commit offsets only after idempotent processing completes (or route poison pills to a Dead Letter Topic).",
        "Zero-loss durability requires `replication.factor=3`, `min.insync.replicas=2`, and producer `acks=all`."
      ],
      followUpQuestions: [
        {
          "question": "Why does increasing Kafka consumer threads beyond the Topic's partition count leave extra pods idle?",
          "answer": "Kafka's Group Protocol enforces **at most 1 active consumer per partition** inside a given Consumer Group to preserve partition message ordering—scale partitions alongside max expected consumer parallelism."
        },
        {
          "question": "What happens if `min.insync.replicas = 2` on a 3-broker topic and 2 brokers go down while producer sets `acks = all`?",
          "answer": "The broker immediately rejects writes (`NotEnoughReplicasException`) rather than accepting un-replicated data that could silently vanish—explicitly prioritizing Durability/Consistency (`CP`) over Availability."
        }
      ],
      relatedTopics: [
        { title: "Kafka Event Ordering, DLQ & Backpressure", id: "ms-com-8" },
        { title: "Idempotent Kafka Consumers", id: "sb-kafka-idempotent-consumer" }
      ]
    }
  },
  {
    id: "ms-phase1-prom-elk",
    question: "Explain Microservices Observability Stacks: **Prometheus + Grafana (RED/USE Metrics)** vs **ELK / OpenSearch Centralized Logging** vs **OpenTelemetry Tracing**.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Prometheus scrapes numeric metrics to power Grafana dashboards and latency alerts, while ELK collects structured JSON logs for full-text error search. Pairing both with OpenTelemetry traces lets you jump directly from a P99 latency spike to the exact failing SQL span and log line.",
      whyItExists:
        "Sending logs straight from application threads to Elasticsearch over the network slows down user requests during traffic or error spikes. Relying on average response times also masks severe tail-latency timeouts, leaving engineers guessing which service failed during an outage.",
      whatItIs:
        "**How the Three Observability Stacks Fit Together:**\n1. **Metrics (Prometheus Pull + Grafana)**:\n   - Services expose numeric Counters, Gauges, and Histograms on `/actuator/prometheus`. Prometheus scrapes pods periodically so apps never block waiting on telemetry.\n   - Grafana queries **RED metrics** (Rate, Errors, Duration via `histogram_quantile(0.99, ...)`) to trigger Alertmanager notifications the instant checkout latency or 5xx errors climb.\n2. **Centralized Logging (ELK / OpenSearch + FluentBit)**:\n   - Apps write single-line **structured JSON logs** to `stdout` stamped with `traceId` and `spanId`.\n   - A lightweight DaemonSet agent (`FluentBit` or `Vector`) ships logs asynchronously to Elasticsearch for Kibana search, keeping log spikes from slowing Java worker threads.\n3. **Distributed Tracing (OpenTelemetry -> Tempo / Jaeger)**:\n   - Services pass W3C `traceparent` headers across HTTP and Kafka hops, recording timed span waterfalls.\n   - **Exemplars** link a Prometheus histogram spike straight to a sample `traceId`, letting engineers jump from a Grafana alert to the slow SQL span and correlated Kibana logs in one click.",
      mentalModel:
        "Prometheus and Grafana act like your car's dashboard gauges, warning you when engine temperature spikes. OpenTelemetry traces act like a diagnostic scan pointing to the exact slow piston, while ELK logs provide the mechanic's detailed written error report stamped with the same `traceId`.",
      flowDiagram: {
        title: "Unified Telemetry Pipeline (Prometheus Pull + ELK Push + OTel Trace Correlation)",
        subtitle: "Correlating Metrics, Logs, and Traces via shared traceId without blocking app threads",
        steps: [
          { step: 1, title: "Service Handles Request (Injects traceId)", desc: "Exposes `/actuator/prometheus` & logs structured JSON to `stdout`", icon: "" },
          { step: 2, title: "Prometheus Scrapes RED Metrics | FluentBit Ships Logs", desc: "Out-of-process DaemonSet forwards logs to Elasticsearch; Prometheus stores Histograms + Exemplars", icon: "", highlight: true },
          { step: 3, title: "Grafana Alert -> Click OTel Trace -> Correlated Kibana Logs", desc: "Jump seamlessly from a P99 latency spike straight to the failing SQL span and exact log entry", icon: "" }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Typical PromQL P99 Latency Alert Query in Grafana:
histogram_quantile(0.99,
  sum(rate(http_server_requests_seconds_bucket{service="checkout"}[5m])) by (le, uri)
)

# Logback JSON output line shipped cleanly to FluentBit -> Elasticsearch -> Kibana:
# {"ts":"2026-12-07T18:10:00Z","level":"ERROR","service":"checkout","traceId":"4bf92f3577b34da6","orderId":"ORD-99","msg":"Payment gateway timeout"}`,
        explanation:
          "Never include unbounded high-cardinality labels like `userId` or `orderId` inside Prometheus metric tags (explodes RAM with millions of time series!)—put IDs in **Logs/Traces** instead."
      },
      tradeoffs:
        "• **Advantages**: Decoupled metric scraping and `stdout` log shipping keep observability overhead off critical request paths while unifying debugging via `traceId`.\n• **Limitations & Pitfalls**: Adding unbounded tags like `userId` or `orderId` to Prometheus metrics creates millions of time series and crashes Prometheus OOM—keep unique IDs strictly in JSON logs and trace spans.",
      usedInProduction:
        "Teams run Grafana's LGTM stack (Loki or ELK + Grafana + Tempo + Mimir/Prometheus) to jump from a P99 latency alert straight into the offending OTel trace and correlated logs.",
      importantTakeaways: [
        "Prometheus pulls metrics asynchronously (`/actuator/prometheus`); never put high-cardinality IDs like `userId` into metric tags.",
        "Log structured JSON to container `stdout` and let FluentBit ship logs asynchronously—never block app threads talking directly to Logstash.",
        "Use OpenTelemetry Exemplars and shared `traceId` fields to link Metrics, Traces, and Logs together."
      ],
      followUpQuestions: [
        {
          "question": "Why should Prometheus metrics avoid `histogram` buckets with 50 distinct labels like `uri + clientId`?",
          "answer": "Time-series count explodes multiplicatively (`buckets × labels × instances`), crashing Prometheus OOM! Keep tags strictly bounded (`uri_template`, `status_family`, `method`) and put `userId` / `requestId` in Traces and Logs."
        },
        {
          "question": "How do users jump straight from a Grafana latency spike to the slow SQL span?",
          "answer": "OpenTelemetry **Exemplars** embed sample `traceId` metadata right onto Prometheus histogram buckets—allowing one-click drilldown from Grafana charts straight into Tempo/Jaeger!"
        }
      ],
      relatedTopics: [
        { title: "Logs, Metrics, Traces & Correlation IDs", id: "ms-com-2" },
        { title: "Micrometer & Prometheus in Spring Boot", id: "sb-micrometer-prometheus" }
      ]
    }
  },
  {
    id: "ms-phase1-docker-k8s-hpa",
    question: "How do you optimize **Docker Multi-Stage / Layered Images** for Java Microservices, configure **Kubernetes HPA Autoscaling**, and choose **Rolling vs Blue-Green vs Canary Deployments**?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Multi-stage Docker builds with layered JARs shrink Java images and cache dependencies separately so small code edits push fast. Kubernetes HPA scales pods on CPU or Kafka lag via KEDA, while Rolling, Blue-Green, or Canary rollouts deploy safely with graceful shutdown.",
      whyItExists:
        "Copying a fat JAR onto a full JDK image creates bloated containers with unnecessary shell tools and slow CI pushes. Without container-aware JVM memory limits, graceful shutdown hooks, and backward-compatible database migrations, routine deploys and traffic spikes drop live requests with `502` errors.",
      whatItIs:
        "**1. Optimizing Java Docker Images (Multi-Stage + Layered JARs):**\n• **Multi-Stage + Distroless**: Compile or extract layers in a builder stage, then copy artifacts into a minimal non-root JRE runtime (`~180MB` vs `900MB` JDK) with no shell or `curl` inside production containers.\n• **Spring Boot Layered JARs**: Extract `dependencies`, `spring-boot-loader`, `snapshot-dependencies`, and `application` into separate Docker layers. Because third-party JARs rarely change, Docker reuses the cached dependency layers and pushes only ~100KB on code edits.\n• **Container Memory Sizing**: Use `-XX:MaxRAMPercentage=75.0` so the JVM adapts automatically to Kubernetes pod memory limits.\n\n**2. Kubernetes HPA & KEDA Autoscaling:**\n• **HPA** adds pods when CPU/Memory crosses target utilization (e.g., 70%). For Kafka or SQS workers whose CPU stays low while waiting on databases, **KEDA** scales pods directly from consumer queue lag.\n\n**3. Zero-Downtime Deployment Strategies:**\n• **Rolling Update**: Replaces pods gradually (`1x` cost) while `v1` and `v2` share the database—requiring backward-compatible **Expand-and-Contract** migrations.\n• **Blue-Green**: Runs two full environments (`2x` cost) for instant router cutover and rollback.\n• **Canary (`5% -> 25% -> 100%`)**: Shifts a tiny traffic slice to `v2` first, verifying error and latency budgets before full rollout—always paired with a `preStop` wait and `server.shutdown=graceful`.",
      mentalModel:
        "A layered Docker image is like swapping only a car's bumper instead of rebuilding the engine block for every minor tweak. A Canary rollout is like letting 5% of drivers test a newly paved lane with speed sensors before opening it to the whole highway.",
      comparisonTable: {
        title: "Zero-Downtime Deployment Strategies",
        headers: ["Strategy", "Infra Cost", "Rollback Speed", "Blast Radius & DB Rule"],
        rows: [
          ["Rolling Update", "1x (+1 Pod surge)", "Medium (roll backward)", "Mixed v1 & v2 live concurrently -> Backward-compatible API/DB required!"],
          ["Blue-Green", "2x (two full envs)", "Instant (LB flip back to Blue)", "100% cutover; verify Blue schema compatibility if rollback hits same DB"],
          ["Canary (Argo Rollouts)", "1x + tiny canary slice", "Automatic on P99/5xx breach", "Smallest blast radius (1–5% users) with automated SLO verification"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Multi-stage Spring Boot Layered Dockerfile (Minimal attack surface + tiny deltas)
FROM eclipse-temurin:21-jdk-jammy AS builder
WORKDIR /app
COPY target/*.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination extracted

FROM gcr.io/distroless/java21-debian12:nonroot
WORKDIR /app
COPY --from=builder /app/extracted/dependencies/ ./
COPY --from=builder /app/extracted/spring-boot-loader/ ./
COPY --from=builder /app/extracted/snapshot-dependencies/ ./
COPY --from=builder /app/extracted/application/ ./
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]`,
        explanation:
          "Notice `-XX:MaxRAMPercentage=75.0` (never hardcode `-Xmx` blindly inside dynamic containers!) and Distroless `:nonroot` (no shell/curl inside prod containers for defense-in-depth)."
      },
      tradeoffs:
        "• **Advantages**: Layered Distroless images cut pull times and attack surface, while KEDA and Canary rollouts align scaling and releases with real traffic.\n• **Limitations & Pitfalls**: Setting strict Kubernetes CPU `limits` too low triggers Linux CFS throttling and mysterious P99 stalls during JIT/GC—many teams set `requests == limits` on Memory for OOM protection while leaving CPU limits burst-friendly.",
      usedInProduction:
        "Platform teams combine **KEDA** to scale Kafka consumers on message lag with **Argo Rollouts** to automate Canary promotions against Prometheus SLO gates.",
      importantTakeaways: [
        "Use multi-stage Distroless non-root images, Spring layered JARs, and `-XX:MaxRAMPercentage=75.0`.",
        "Pair Rolling and Canary deployments with Expand-and-Contract DB migrations because `v1` and `v2` share the database concurrently.",
        "Combine a `preStop` sleep (`5–10s`) with `server.shutdown=graceful` so load balancers drop pod IPs before Tomcat stops accepting connections."
      ],
      followUpQuestions: [
        {
          "question": "Why does Kubernetes `readinessProbe` need to run `PreStop` sleep + `server.shutdown=graceful` cleanly?",
          "answer": "K8s removes a terminating Pod from Endpoints *asynchronously* while simultaneously sending `SIGTERM`; sleeping 5–10s in `preStop` lets kube-proxy and your Gateway API (`HTTPRoute`) / load balancer flush routes before Tomcat closes existing HTTP keep-alive connections!"
        },
        {
          "question": "When should **KEDA** replace default CPU-based HPA?",
          "answer": "For async Kafka/SQS workers—CPU stays low while waiting on downstream DB/APIs even though queue lag piles up; KEDA autoscales cleanly off real **Kafka Consumer Lag**!"
        }
      ],
      relatedTopics: [
        { title: "Kubernetes Probes, Config & Zero-Downtime Rollouts", id: "ms-ops-2" },
        { title: "Graceful Shutdown & Drain Mechanics", id: "sb-graceful-shutdown" }
      ]
    }
  }
];
