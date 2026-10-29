import { Category } from "@/types";

export const communicationTracingCategory: Category = {
  id: "ms-communication",
  title: "Communication & Tracing",
  icon: "📡",
  subTopics: [
    {
      id: "service-communication",
      title: "Service Communication",
      questions: [
        {
          id: "ms-com-1",
          question: "One microservice must communicate with another. Would you choose REST, Kafka, or gRPC? Why?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Choose REST for public-facing client-to-service APIs where universal HTTP/JSON compatibility is required; choose gRPC for low-latency, high-throughput internal synchronous service-to-service communication; choose Kafka for asynchronous event-driven decoupling, command-query separation, and publish-subscribe streaming.",
            mentalModel: "REST is like sending a registered letter via standard postal service — understood everywhere, human-readable, but carries paper envelope overhead. gRPC is a dedicated fiber-optic intercom between internal control rooms — ultra-compact, binary encoded, near-instant. Kafka is a public bulletin board with a loudspeaker — one department pins an announcement, and twenty other departments read and react whenever they are ready without blocking the announcer.",
            whatItIs: "Architectural comparison across the three protocols:\n\n1. **REST (Representational State Transfer over HTTP/1.1 or HTTP/2)**:\n   - Format: JSON/XML (text-based).\n   - Model: Request/Response synchronous.\n   - Strengths: Universally understood by web browsers, mobile apps, third-party partners; great caching (HTTP headers); easy debugging via curl/Postman.\n   - Weaknesses: Heavy JSON serialization overhead; text framing; head-of-line blocking on HTTP/1.1.\n\n2. **gRPC (Google Remote Procedure Call over HTTP/2)**:\n   - Format: Protocol Buffers (Protobuf binary format).\n   - Model: Synchronous or bidirectional streaming.\n   - Strengths: 5x to 10x faster serialization than JSON; HTTP/2 multiplexing (multiple calls over a single TCP socket); strict schema contracts (`.proto` files) with compile-time client/server code generation; built-in deadline and cancellation propagation.\n   - Weaknesses: Incompatible with direct browser calls without gRPC-Web proxy; binary payloads require tooling for debugging.\n\n3. **Kafka (Distributed Event Streaming)**:\n   - Format: Avro, Protobuf, or JSON over TCP.\n   - Model: Asynchronous Publish/Subscribe.\n   - Strengths: Total temporal decoupling (producers and consumers don't need to be online at the same time); message durability and replayability; handles huge traffic bursts by buffering; fan-out to multiple consumers.\n   - Weaknesses: Eventual consistency; higher infrastructure complexity; no immediate synchronous return value (requires asynchronous callbacks or websockets to notify clients).",
            whyItExists: "No single communication pattern fits all distributed system requirements. Using REST for everything creates brittle synchronous dependency chains. Using Kafka for everything introduces latency for immediate reads. Modern enterprise architectures use a hybrid approach.",
            codeDemo: {
              language: "java",
              code: "// Hybrid Microservices Communication Architecture:\n\n// 1. Client to Gateway -> REST (HTTP/JSON)\n// @GetMapping(\"/api/v1/orders/{id}\")\n\n// 2. OrderService to PaymentService -> gRPC (Synchronous, Low Latency)\n// OrderService -> PaymentGrpc.PaymentBlockingStub.charge(ChargeRequest)\n\n// 3. OrderService to Inventory & Notification -> Kafka (Asynchronous Events)\n@Service\npublic class OrderEventPublisher {\n    private final KafkaTemplate<String, OrderPlacedEvent> kafkaTemplate;\n\n    public void publishOrderPlaced(Order order) {\n        OrderPlacedEvent event = new OrderPlacedEvent(order.getId(), order.getTotal());\n        // Asynchronous fire-and-forget: does not block checkout response!\n        kafkaTemplate.send(\"order-events\", order.getId(), event);\n    }\n}",
              explanation: "Illustrates the standard enterprise hybrid pattern: gRPC for tight internal sync RPC, Kafka for async event broadcasting."
            },
            tradeoffs: "REST: Universal compatibility but highest latency and CPU serialization cost. gRPC: Minimal latency and strict contracts, but difficult client-side browser integration. Kafka: Maximum fault tolerance and throughput, but eventual consistency and complex operational overhead.",
            comparisonTable: {
              title: "REST vs gRPC vs Kafka Comparison",
              headers: ["Dimension", "REST (HTTP/JSON)", "gRPC (HTTP/2 + Protobuf)", "Kafka (Event Streaming)"],
              rows: [
                ["Interaction Style", "Synchronous Request/Response", "Synchronous / Streaming RPC", "Asynchronous Pub/Sub"],
                ["Payload Format", "JSON / XML (Text)", "Protocol Buffers (Binary)", "Avro / Protobuf / JSON (Binary)"],
                ["Performance", "Baseline", "Up to 7-10x faster than REST", "Massive throughput (millions msg/s)"],
                ["Coupling", "High (both online)", "High (both online)", "Loose (time & space decoupled)"],
                ["Best Use Case", "External client APIs, Gateway", "Internal East-West microservices", "Event-driven notifications, audit, analytics"]
              ]
            },
            followUpQuestions: [
              {
                question: "How do you achieve synchronous response semantics when using Kafka?",
                answer: "Use the Request-Reply pattern: Producer sends a record with a `correlationId` and `replyTopic` header. The consumer processes the message and publishes the reply to `replyTopic`. The producer listens on `replyTopic` and matches the response via `correlationId` using Spring Kafka's `ReplyingKafkaTemplate`."
              },
              {
                question: "What is the N+1 network call problem in microservices and how does gRPC help?",
                answer: "When a service calls multiple downstream services sequentially to aggregate an object. gRPC multiplexing over a single HTTP/2 connection eliminates TCP handshake overhead, and gRPC streaming allows streaming multiple child entities in a single persistent connection."
              }
            ],
            usedInProduction: "Uber uses gRPC for east-west internal microservices (thousands of services), Kafka for event dispatching (driver location pings), and REST for external mobile app ingestion.",
            relatedTopics: ["Protocol Buffers", "HTTP/2 Multiplexing", "Event-Driven Architecture", "ReplyingKafkaTemplate"]
          }
        }
      ]
    },
    {
      id: "distributed-tracing",
      title: "Distributed Tracing",
      questions: [
        {
          id: "ms-com-2",
          question: "How do you implement distributed tracing across microservices?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Distributed tracing tracks requests through microservices using a unique Trace ID across the entire transaction and Span IDs for individual service operations, propagated via HTTP headers (W3C Trace Context standard `traceparent`). In modern Spring Boot 3, implement it using Micrometer Tracing with OpenTelemetry or Brave, exporting data to Jaeger, Zipkin, or AWS X-Ray.",
            mentalModel: "Think of a courier shipping a package internationally: The master tracking number (Trace ID) stays on the package from origin to destination. Every airline, customs checkpoint, and local delivery van that handles the package creates a leg stamp (Span ID) referencing that master tracking number so you can pinpoint the exact customs warehouse where the package sat delayed for 3 days.",
            whatItIs: "Core concepts and modern implementation:\n\n1. **Core Terminology**:\n   - **Trace**: The complete end-to-end journey of a single user request across all services. Represented by a 64-bit or 128-bit `traceId`.\n   - **Span**: A single unit of work within a service (e.g., executing an HTTP call, a DB query, or a Kafka message produce). Contains `spanId`, `parentSpanId`, timestamps, tags, and logs.\n\n2. **Context Propagation (W3C Trace Context)**:\n   - Tracing headers are injected into outgoing requests and extracted from incoming requests.\n   - Standard header: `traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01` (`version-traceId-parentSpanId-traceFlags`).\n\n3. **Modern Spring Boot 3 Architecture**:\n   - **Spring Cloud Sleuth** is deprecated in Spring Boot 3!\n   - Replaced by **Micrometer Tracing**, a vendor-neutral facade.\n   - Bridge options: `micrometer-tracing-bridge-otel` (OpenTelemetry) or `micrometer-tracing-bridge-brave` (Zipkin).\n   - Automatically hooks into `RestTemplate`, `WebClient`, `KafkaTemplate`, and Spring MVC filters to inject/extract headers transparently.\n\n4. **Log Correlation**:\n   - Micrometer automatically injects `[traceId, spanId]` into SLF4J MDC (Mapped Diagnostic Context).\n   - Centralized logging tools (ELK, Datadog) can query all logs across 10 services with a single query: `traceId: 4bf92f35...`.\n\n5. **Sampling**:\n   - Production systems receive billions of requests. Tracing 100% generates excessive storage costs. Configure sampling rate (e.g., `management.tracing.sampling.probability=0.05` for 5% of requests).",
            whyItExists: "In a monolith, diagnosing a failure involves searching one log file for an exception. In a 20-service distributed system, a single user click triggers 30 network calls across different hosts; without distributed tracing, identifying which service timed out or caused a 500 error is nearly impossible.",
            codeDemo: {
              language: "java",
              code: "// application.yml (Spring Boot 3 + OpenTelemetry + Zipkin/Jaeger)\n// management:\n//   tracing:\n//     sampling:\n//       probability: 1.0 # 100% in staging, 0.05 in prod\n//   zipkin:\n//     tracing:\n//       endpoint: \"http://jaeger-collector:9411/api/v2/spans\"\n\n// Logback pattern for automatic traceId injection via MDC:\n// logging.pattern.level: \"%5p [${spring.application.name:},%X{traceId:-},%X{spanId:-}]\"\n\n// Manual custom span creation using Micrometer Tracer:\n@Service\npublic class PaymentProcessor {\n    private final Tracer tracer;\n\n    public PaymentProcessor(Tracer tracer) {\n        this.tracer = tracer;\n    }\n\n    public void executeFraudCheck(String orderId) {\n        // Creates a child span for this specific computation\n        Span newSpan = tracer.nextSpan().name(\"fraud-algorithm-evaluation\").start();\n        try (Tracer.SpanInScope ws = tracer.withSpan(newSpan.start())) {\n            newSpan.tag(\"order.id\", orderId);\n            // Run intensive calculation...\n        } finally {\n            newSpan.end();\n        }\n    }\n}",
              explanation: "Configures Spring Boot 3 Micrometer Tracing with MDC log formatting and demonstrates custom in-code Span creation."
            },
            tradeoffs: "Provides instant root-cause identification and latency flame graphs, but adds network/CPU overhead for span export and requires substantial backend storage (Elasticsearch/ClickHouse) for trace telemetry.",
            followUpQuestions: [
              {
                question: "What happened to Spring Cloud Sleuth in Spring Boot 3?",
                answer: "Spring Cloud Sleuth was retired in Spring Boot 3 and moved to the Micrometer project as 'Micrometer Tracing'. This decoupled tracing from Spring Cloud and aligned it with OpenTelemetry industry standards."
              },
              {
                question: "How do you propagate trace context across asynchronous thread pools in Java?",
                answer: "Use `ContextExecutorService` from Micrometer or decorate your `Executor` with `TaskDecorator` in Spring so that the parent thread's MDC and trace context are copied to the child worker thread before task execution."
              }
            ],
            usedInProduction: "Ubiquitous in production environments at Amazon, Netflix, and Shopify to power Jaeger and Honeycomb distributed latency flamegraphs.",
            relatedTopics: ["OpenTelemetry Standard", "W3C Trace Context", "Micrometer Tracing", "MDC (Mapped Diagnostic Context)"]
          }
        },
        {
          id: "ms-com-3",
          question: "How would you trace a request across 15 microservices?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Implement an end-to-end observability pipeline: (1) Generate a root Trace ID at the API Gateway or ingress controller; (2) Automatically propagate W3C `traceparent` headers across all 15 services via OpenTelemetry auto-instrumentation or Micrometer Tracing; (3) Correlate logs by injecting `traceId` into MDC; (4) Collect spans asynchronously via OpenTelemetry Collector into Jaeger/Tempo to visualize the entire waterfall flame graph.",
            mentalModel: "Think of an assembly line with 15 specialized stations. When raw material enters the factory gate, a barcode is laser-engraved onto the chassis. Every workstation scans the barcode before and after performing work. If station 11 jams, the floor manager searches the barcode on a monitor and instantly sees the exact timestamps and station operator responsible for the slowdown.",
            whatItIs: "A production-grade architecture to trace across 15 microservices:\n\n1. **Edge Ingress / API Gateway**:\n   - When an external HTTP request arrives at Kong, Spring Cloud Gateway, or AWS ALB, check for an existing `traceparent` header.\n   - If absent, generate a new root `traceId` and start the root span.\n\n2. **Protocol Propagation Strategy**:\n   - **HTTP/REST calls**: Inject `traceparent` into HTTP request headers.\n   - **Kafka messages**: Inject `traceparent` into Kafka record headers (`ProducerRecord.headers().add(\"traceparent\", ...)`). The consuming service extracts this header to make downstream spans children of the producer's span.\n   - **gRPC calls**: Propagate context via gRPC Metadata (client and server interceptors).\n   - **Async Thread Pools**: Use `TraceableExecutorService` so spawned background threads don't lose the parent trace context.\n\n3. **Centralized Telemetry Pipeline**:\n   - Run an **OpenTelemetry Collector** as a DaemonSet in Kubernetes.\n   - Services send spans locally via gRPC (port 4317) using minimal CPU.\n   - OTel Collector batches, samples, and exports traces to Grafana Tempo, Jaeger, or Datadog.\n\n4. **Waterfall Latency Graph & Alerting**:\n   - The APM UI renders a directed acyclic graph (DAG) showing all 15 services, the chronological waterfall timeline, and highlights the slowest span in red (critical path).\n   - Configure latency anomaly alerts on root traces that exceed p99 SLA.",
            whyItExists: "When an API spanning 15 hops degrades from 200ms to 4 seconds, inspecting 15 individual server logs manually is impossible. Distributed tracing isolates the culprit service in seconds.",
            codeDemo: {
              language: "java",
              code: "// Propagating Trace Context through Kafka Record Headers:\n\n@Component\npublic class TracedKafkaProducer {\n    private final KafkaTemplate<String, String> kafkaTemplate;\n    private final Tracer tracer;\n\n    public TracedKafkaProducer(KafkaTemplate<String, String> kafkaTemplate, Tracer tracer) {\n        this.kafkaTemplate = kafkaTemplate;\n        this.tracer = tracer;\n    }\n\n    public void sendOrderEvent(String orderId, String payload) {\n        ProducerRecord<String, String> record = new ProducerRecord<>(\"orders\", orderId, payload);\n        \n        // Spring Kafka + Micrometer Tracing auto-injects traceparent into record headers!\n        // Under the hood, it executes:\n        // String traceParent = \"00-\" + tracer.currentTraceContext().context().traceId() + \"-...-01\";\n        // record.headers().add(\"traceparent\", traceParent.getBytes(StandardCharsets.UTF_8));\n        \n        kafkaTemplate.send(record);\n    }\n}",
              explanation: "Shows how trace context is injected into message headers to maintain end-to-end tracing through message brokers like Kafka."
            },
            tradeoffs: "High tracing volume across 15 hops produces immense telemetry data. Employ adaptive tail-based sampling (sample 100% of failed/slow traces, but only 1% of normal 200 OK traces) to optimize storage costs.",
            followUpQuestions: [
              {
                question: "What is Tail-based Sampling vs Head-based Sampling?",
                answer: "Head-based sampling decides whether to sample a trace at the start of the request (e.g., 5% random). If an unsampled request later errors at service 14, you have no trace! Tail-based sampling collects all spans in memory at the OpenTelemetry collector until the trace finishes, then saves 100% of traces that had errors or high latency while dropping successful mundane traces."
              },
              {
                question: "How do Service Meshes (like Istio) handle distributed tracing?",
                answer: "Istio sidecar proxies (Envoy) automatically generate and capture spans for incoming and outgoing network traffic. However, the application code must still forward the incoming tracing headers (`x-request-id`, `traceparent`) to its outgoing requests, otherwise the trace chain breaks."
              }
            ],
            usedInProduction: "Standard distributed tracing deployment across Netflix's 1000+ microservices mesh using OpenTelemetry and Zipkin, handling over 2 billion traces daily.",
            relatedTopics: ["OpenTelemetry Collector", "Tail-Based Sampling", "Istio Service Mesh", "Jaeger Flame Graphs"]
          }
        }
      ]
    }
  ]
};

