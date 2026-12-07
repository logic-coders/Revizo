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
        "**SOA (Service-Oriented Architecture)** broke monoliths into coarse enterprise services communicating mostly via heavy centralized **ESBs (Enterprise Service Bus)** carrying orchestration logic and often sharing one massive database ('smart pipes, dumb endpoints'). **Microservices** adopt decentralized **bounded contexts** (`smart endpoints, dumb pipes`) over lightweight HTTP/gRPC/Kafka with **strict Database-per-Service ownership** and independent CI/CD deployments. Avoid Microservices when you have a small team (< 15 devs), evolving unstabilized domain boundaries, or lack automated DevOps/observability—start with a **Modular Monolith**.",
      whyItExists:
        "Interviewers explicitly test architectural maturity ('premature distribution'): moving from 1 clean Modular Monolith to 12 premature microservices swaps simple in-process calls for network latency, distributed transactions, and 10x operational toil.",
      whatItIs:
        "Evolutionary trade-off spectrum across deployment coupling, data ownership, team scale (`Conway's Law`), and network overhead.",
      mentalModel:
        "Monolith = single busy chef's kitchen. Modular Monolith = clearly taped prep stations sharing one roof (zero shipping trucks!). SOA = regional branches wired through a central postal sorting warehouse (`ESB`) controlling business routing. Microservices = autonomous food trucks owning their own kitchens and talking via standardized walkie-talkies/Kafka.",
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
        "Microservices unlock independent team autonomy, fault isolation, and polyglot scaling (e.g., Python ML + Java Payment), at the cost of eventual consistency, tail-latency amplification, and mandatory Kubernetes/OTel investment.",
      usedInProduction:
        "Amazon, Shopify (Modular Monolith at massive scale!), and Uber use strict service-vs-modulith sizing rules tied to team independence and asymmetric throughput needs.",
      importantTakeaways: [
        "SOA relies on smart middleware (`ESB`) + shared data; Microservices rely on **smart endpoints, dumb pipes** + isolated DBs.",
        "Start with a **Modular Monolith** unless you already face team-merge bottlenecks, compliance isolation (PCI), or divergent scaling profiles."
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
        "**OpenFeign** is declarative (`@FeignClient`), integrates nicely with Resilience4j, yet wraps blocking I/O and enters maintenance mode as Spring 6 shifts to native **HTTP Interface (`@HttpExchange`)** backed by **`RestClient`** (modern fluent synchronous client—perfect with **Java 21 Virtual Threads**) or **`WebClient`** (Netty non-blocking reactive client). Crucial production rule: **NEVER leave default timeouts (`infinite`!) or unpooled HTTP connections**—configure explicit `connectTimeout`, `readTimeout` (smaller than upstream deadline = **Timeout Budgeting**), and bounded Apache HttpClient 5 / Reactor Netty connection pools.",
      whyItExists:
        "One downstream hanging socket without a `readTimeout` ties up Tomcat/Virtual-Thread pools and cascades into a site-wide 504 outage.",
      whatItIs:
        "Modern Spring Boot 3 HTTP client selection, connection pooling mechanics, and cascaded deadline propagation.",
      mentalModel:
        "If Service A allows a `1500ms` user budget and waits `200ms` locally, calling Service B with a `3000ms` socket timeout is absurd—B can finish after A already aborted! Timeout Budgeting passes remaining `deadline` downstream (`grpc-timeout` / `X-Request-Deadline`).",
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
        "Pooled HTTP/1.1 keep-alive connections sitting behind AWS ALBs/NAT gateways reset silently after 60s idle—always set `keepAlive` shorter than proxy idle timeout (e.g., 50s) and `evictIdleConnections`.",
      usedInProduction:
        "Google & gRPC natively attach `grpc-timeout` deadlines onto every RPC frame so downstream DB queries cancel immediately once a caller disconnects or exceeds budget.",
      importantTakeaways: [
        "Set ALL three HTTP timeouts: **pool acquisition timeout**, **TCP connect timeout**, and **socket read/response timeout**.",
        "Total downstream timeout MUST stay strictly **less than** upstream caller timeout (`A_timeout > B_timeout * retries`)."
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
        "In **Client-Side Discovery** (Netflix Eureka + Spring Cloud LoadBalancer), services register & send heartbeats every 30s to Eureka; callers cache the instance list locally and pick IPs in-process (zero extra proxy hop, survives registry blip). Under **Eureka Self-Preservation Mode**, if >15% of instances miss heartbeats simultaneously (network partition), Eureka halts eviction so transient blips don't wipe healthy routes! In **Server-Side Discovery** (Kubernetes), callers send requests to a virtual ClusterIP/Service name (`http://order-svc:8080`), and kube-proxy/eBPF (`Cilium`) load-balances across healthy Pods—zero Eureka library needed!",
      whyItExists:
        "Explains why legacy Spring Cloud Eureka is largely replaced by Kubernetes Services/CoreDNS—and catches the subtle **JVM DNS Caching & HTTP/2 single-connection pinning** trap inside Kubernetes!",
      whatItIs:
        "Service registration, health eviction, and L4/L7 routing internals comparing Spring Cloud vs Kubernetes native infrastructure.",
      mentalModel:
        "Client-Side Discovery = every driver downloads a local phonebook every 30s and picks a destination branch directly. Server-Side Discovery = everyone dials one VIP 800-number (`kube-proxy`) which silently connects you to a healthy agent.",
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
        "Eureka offers Eventual Consistency by AP design (AP in CAP—returning stale IPs cleanly while surviving partitions via Self-Preservation), whereas Consul/ZooKeeper are CP and reject stale reads during quorum loss.",
      usedInProduction:
        "Modern K8s clusters eliminate Eureka entirely—relying on K8s `Service` + `readinessProbe` for REST and Envoy/Linkerd or headless DNS for gRPC.",
      importantTakeaways: [
        "Eureka **Self-Preservation Mode** prevents catastrophic self-eviction during network partitions (never disable it casually in prod).",
        "Always check **gRPC/HTTP/2 L4 pinning** behind Kubernetes `ClusterIP` Services!"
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
        "Resilience4j tracks Circuit Breaker failure/slow-call rates using lock-free ring buffers over **Count-Based** (last N calls) or **Time-Based** (last N seconds) sliding windows. **Bulkheads** isolate failure blast radii so one slow partner API can't starve Tomcat's shared pool: **`SemaphoreBulkhead`** (default, lightweight `Semaphore.tryAcquire`) caps concurrent callers on the **caller thread** (ideal with Spring MVC/Virtual Threads & fast timeouts), while **`ThreadPoolBulkhead`** offloads work to a bounded dedicated `ThreadPoolExecutor` queue returning `CompletableFuture`. Crucially, Resilience4j chains aspects **outside-in** in order: **`Bulkhead -> TimeLimiter -> RateLimiter -> CircuitBreaker -> Retry`**!",
      whyItExists:
        "Getting aspect order backward (`CircuitBreaker` wrapping `Retry` instead of `Retry` wrapping `CircuitBreaker`) records 3 failed retries as 1 or 3 twisted metrics—or lets retries bypass CircuitBreaker OPEN state!",
      whatItIs:
        "Exact ring-buffer state machines, concurrency isolation models, and Spring AOP `@Order` aspect stacking.",
      mentalModel:
        "Bulkhead = watertight compartments inside a ship hull (Titanic didn't seal all compartments high enough, so 1 puncture flooded all). In Resilience4j, **`Retry` wraps OUTSIDE `CircuitBreaker`** so if 1st attempt fails, CB counts it; if CB trips OPEN mid-retry, Retry fails fast immediately (unless configured otherwise).",
      flowDiagram: {
        title: "Resilience4j Default Aspect Execution Order (Outer -> Inner)",
        subtitle: "Execution path in `resilience4j-spring-boot3` default precedence",
        steps: [
          { step: 1, title: "Retry (Outermost Default in Boot: order MAX_VALUE-3)", desc: "Retries inner failures cleanly—aborts fast on CallNotPermittedException!", icon: "🔁" },
          { step: 2, title: "CircuitBreaker", desc: "Checks CLOSED / OPEN / HALF_OPEN sliding-window metrics", icon: "⚡", highlight: true },
          { step: 3, title: "RateLimiter", desc: "Enforces TPS permission quota", icon: "🚦" },
          { step: 4, title: "TimeLimiter & Bulkhead (Innermost)", desc: "Caps max concurrency slots & async execution deadline", icon: "🛡️" }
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
        "`ThreadPoolBulkhead` breaks Spring `ThreadLocal` context (`SecurityContext`, `MDC` trace IDs) unless you plug in `ContextPropagatingTaskDecorator` / Micrometer Context Propagation.",
      usedInProduction:
        "Separating critical checkout endpoints vs non-critical recommendations using `SemaphoreBulkhead` guarantees that slow recommendation DB queries NEVER take down checkout.",
      importantTakeaways: [
        "Always tune **`slowCallDurationThreshold`** in Circuit Breakers—silent hangs exhaust threads worse than fast 500 errors.",
        "`SemaphoreBulkhead` works cleanly with `ThreadLocal` and Virtual Threads; `ThreadPoolBulkhead` isolates synchronous blocking timeouts."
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
        "**2PC** locks rows across multiple services while waiting for a central coordinator's `PREPARE -> COMMIT` round-trips—killing throughput (`O(RTT)` lock hold) and blocking completely if the coordinator crashes mid-commit (**blocking protocol**, breaks Microservice autonomy across REST/SaaS APIs). **Sagas** replace distributed ACID locks with local atomic transactions + compensating rollback steps: **Choreography** (event-driven pub/sub; simple for 2–4 steps, turns into spaghetti cycles at 8+ steps) vs **Orchestration** (central Saga Coordinator/Temporal state machine invoking steps & compensations; clear visibility, easy timeouts/audit). Because Sagas drop **Isolation (`I`)** (intermediate uncommitted states are visible!), prevent dirty anomalies using **Semantic Locks** (`PENDING` flags), **Commutative Updates**, and **Pivot Transactions**.",
      whyItExists:
        "Senior system/microservice interviews almost always probe the **lack of Isolation in Sagas** (e.g., User B cancels while Step 2 reserved inventory).",
      whatItIs:
        "Distributed consistency trade-offs moving from synchronous locking (2PC) to compensating workflows (`ACD` Sagas + countermeasures).",
      mentalModel:
        "Booking a vacation (`Flight + Hotel + Car`): Airlines and Hotels never hold an internet-wide XA database lock (`2PC`). Travel booking runs a **Saga**—book non-final/pending (`Semantic Lock`), then confirm all (`Pivot`) or trigger cancel/refund bookings (`Compensation`).",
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
        "Compensating actions MUST be **idempotent and cannot easily fail cleanly** (e.g., email cannot be unsent -> delay irreversible notifications until AFTER the Pivot transaction!).",
      usedInProduction:
        "Uber, Netflix, and Stripe run mission-critical Sagas on **Temporal.io** / durable workflow engines paired with Transactional Outbox.",
      importantTakeaways: [
        "Sagas guarantee **Atomicity (eventual), Consistency, Durability**, NOT **Isolation**!",
        "Use **Semantic Locks** (`PENDING` states), **Pivot Transactions**, and **Idempotent Compensations** to tame concurrent Saga anomalies."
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
        "A Kafka Topic splits into parallel ordered append-only log **Partitions**; each Partition is assigned to **at most ONE Consumer** inside a **Consumer Group** (scaling concurrency up to `N = partitionCount`). Leaders replicate writes to **In-Sync Replicas (`ISR`)** (`acks=all` + `min.insync.replicas=2` ensures zero data loss). Delivery guarantees: **At-Most-Once** (commit offset before processing -> possible drop), **At-Least-Once** (commit after processing -> duplicates on crash -> pair with **Idempotent Consumer**), **Exactly-Once (EOS)** (Idempotent Producer `enable.idempotence=true` + Kafka Transactions for consume-transform-produce). Always back payloads with **Schema Registry (Avro/Protobuf)** checking backward/forward compatibility so V2 producers never crash V1 consumers.",
      whyItExists:
        "Solves the top real-world Kafka failures: partition imbalance, Stop-The-World rebalancing freezes, silent message loss (`acks=1`), and breaking JSON schema changes.",
      whatItIs:
        "Kafka distributed log storage, consumer group protocol, durability tuning, and schema governance.",
      mentalModel:
        "A Topic is a multi-lane highway (`Partitions`). A Consumer Group is a crew of toll-booths: you can't put two agents in the exact same lane (partition), and extra agents past the lane count sit idle!",
      flowDiagram: {
        title: "Kafka Producer Durability & Consumer Group Delivery",
        subtitle: "Zero-loss `acks=all` + Partition-to-Consumer 1:1 ownership",
        steps: [
          { step: 1, title: "Producer (acks=all, idempotence=true)", desc: "Key hashes to Partition P; retries never duplicate via PID + Sequence#", icon: "📤" },
          { step: 2, title: "Partition Leader + ISR Followers", desc: "Broker acks ONLY once min.insync.replicas (e.g. 2) fsync/acknowledge", icon: "🗄️", highlight: true },
          { step: 3, title: "Consumer Group Cooperative Sticky Rebalance", desc: "Max active consumers = Partition count; commits offsets manually AFTER DB tx", icon: "👥" }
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
        "True Kafka EOS (`transactional.id`) ONLY spans Kafka-to-Kafka streams—when writing to PostgreSQL + producing/consuming, still enforce **Idempotent Consumers** + **Transactional Outbox**!",
      usedInProduction:
        "Every high-throughput fintech/commerce pipeline sets `acks=all`, `min.insync.replicas=2` (`replication-factor=3`), `CooperativeStickyAssignor`, and Avro + Confluent Schema Registry (`BACKWARD_TRANSITIVE`).",
      importantTakeaways: [
        "Max consumers doing parallel work in 1 group = **Partition count**.",
        "Always disable `enable.auto.commit` and commit AFTER idempotent business processing (or send poison pills to a Dead Letter Topic `DLT`).",
        "Zero-loss formula: `replication.factor = 3`, `min.insync.replicas = 2`, producer `acks = all`."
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
        "Three complementary pillars: **(1) Metrics (Prometheus Pull + Grafana)**: Prometheus periodically scrapes `/actuator/prometheus` over HTTP storing time-series **Counters, Gauges, and Histograms**; Grafana graphs **RED metrics** (Rate, Errors, Duration P95/P99 via `histogram_quantile`) and alerts via Alertmanager. **(2) Centralized Logs (ELK: Elasticsearch + Logstash/FluentBit + Kibana)**: microservices log **structured JSON** to `stdout` stamped with `traceId`/`spanId` via Micrometer/MDC; lightweight daemon FluentBit ships logs asynchronously to Elasticsearch for full-text Kibana search. **(3) Distributed Traces (OpenTelemetry -> Tempo/Jaeger)**: stitches cross-service RPC latency waterfalls via W3C `traceparent` headers.",
      whyItExists:
        "Writing directly from Spring Boot to Elasticsearch over HTTP slows apps under log spikes; decoupled `stdout JSON -> DaemonSet agent -> Elastic` prevents app backpressure.",
      whatItIs:
        "End-to-end production telemetry architecture uniting Metrics, Logs, and Traces via shared `traceId` correlation.",
      mentalModel:
        "Metrics (**Prometheus/Grafana**) is your car dashboard warning gauge ('Engine latency P99 hit 4s!'). Traces (**OTel/Tempo**) point straight to the slow piston ('Inventory DB took 3.8s'). Logs (**ELK**) print the mechanic's exact error message with `traceId`!",
      flowDiagram: {
        title: "Unified Telemetry Pipeline (Prometheus Pull + ELK Push + OTel Trace Correlation)",
        subtitle: "Correlating Metrics, Logs, and Traces via shared traceId without blocking app threads",
        steps: [
          { step: 1, title: "Service Handles Request (Injects traceId)", desc: "Exposes `/actuator/prometheus` & logs structured JSON to `stdout`", icon: "📡" },
          { step: 2, title: "Prometheus Scrapes RED Metrics | FluentBit Ships Logs", desc: "Out-of-process DaemonSet forwards logs to Elasticsearch; Prometheus stores Histograms + Exemplars", icon: "📊", highlight: true },
          { step: 3, title: "Grafana Alert -> Click OTel Trace -> Correlated Kibana Logs", desc: "Jump seamlessly from a P99 latency spike straight to the failing SQL span and exact log entry", icon: "🔭" }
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
        "High-cardinality Prometheus tags (`tags('userId', id)`) crash Prometheus OOM swiftly; keep metric tags strictly low-cardinality (`status`, `method`, `uri_template`) and push detailed IDs into JSON Logs + OTel Trace spans.",
      usedInProduction:
        "Grafana LGTM stack (Loki/ELK + Grafana + Tempo + Mimir/Prometheus) enables clicking from a P99 spike directly into the exact OTel Trace and correlated logs in one click.",
      importantTakeaways: [
        "Prometheus **pulls** (`/actuator/prometheus`); never let high-cardinality IDs leak into Prometheus metric tags.",
        "Always log structured JSON to container `stdout` and let FluentBit/Vector forward asynchronously—never log directly over blocking TCP to Logstash from app threads!"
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
        "**Docker**: Use **Multi-Stage builds** (or Cloud Native Buildpacks / Jib) pairing a slim JRE Distroless/Alpine runtime (`~180MB` vs `900MB` JDK!) and Spring Boot **layered JARs** (`dependencies` cached in lower immutable layers so tiny code edits upload ~100KB, not 80MB!). **K8s HPA**: Scales Pods based on CPU/Memory utilization *or* custom metrics like Kafka consumer lag (via **KEDA**)—paired with accurate `requests`/`limits`, `minReadySeconds`, and `PreStop + graceful shutdown` (`30s` drain!). **Deployments**: **Rolling** (zero-cost gradual pod swap; requires **Expand-and-Contract** DB schemas), **Blue-Green** (2x capacity instant router cutover & instant rollback), **Canary** (route 5% -> 25% -> 100% live traffic while monitoring error/P99 budgets).",
      whyItExists:
        "Naive `FROM openjdk:17` `COPY target/app.jar` builds bloat CI, skip K8s graceful termination (`502` errors on deploys!), and ignore backward-compatible schema rollouts.",
      whatItIs:
        "Production cloud-native packaging, elastic pod scaling, and zero-downtime deployment patterns.",
      mentalModel:
        "Layered Docker images = changing only the car's bumper without re-manufacturing the engine block every commit. Canary deployment = sending 5% of drivers onto the newly paved lane with sensors before merging the whole highway.",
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
        "Setting Kubernetes CPU `limits` too low triggers Linux CFS **CPU throttling** causing mysterious P99 latency stalls during JIT/GC—many teams omit strict CPU `limits` (keep `requests == limits` on **Memory** only to guarantee Guaranteed QoS against OOMKill!).",
      usedInProduction:
        "**KEDA** triggers HPA scale-up directly on Kafka topic lag (`lag > 1000`), while **Argo Rollouts** automates Canary traffic shifting with Prometheus SLO gates.",
      importantTakeaways: [
        "Always pair container builds with **`-XX:MaxRAMPercentage=75.0`** and non-root minimal/distroless base images.",
        "Rolling & Canary mean **v1 and v2 share the same database simultaneously**—always practice **Expand-and-Contract** migrations (never drop/rename a column in 1 step!)."
      ],
      followUpQuestions: [
        {
          "question": "Why does Kubernetes `readinessProbe` need to run `PreStop` sleep + `server.shutdown=graceful` cleanly?",
          "answer": "K8s removes a terminating Pod from Endpoints *asynchronously* while simultaneously sending `SIGTERM`; sleeping 5–10s in `preStop` lets kube-proxy/Ingress flush routes before Tomcat closes existing HTTP keep-alive connections!"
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
