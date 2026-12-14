import { Category } from "@/types";

export const cloudOpsCategory: Category = {
  id: "ms-cloud-ops",
  title: "Observability, Testing & Kubernetes Ops",
  icon: "🚀",
  subTopics: [
    {
      id: "distributed-tracing",
      title: "Tracing, Metrics, Logs & Correlation",
      questions: [
        {
          id: "ms-com-2",
          question: "How does Distributed Tracing work with Trace IDs, Spans, and OpenTelemetry?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Distributed Tracing tracks a single user request across every microservice. The entry point assigns one shared Trace ID, while each hop creates a timed child Span passed via standard `traceparent` headers so timings and logs stitch into one waterfall.",
            mentalModel:
              "• Imagine shipping an international parcel across four airports:\n  - Your **tracking number** stays identical across the entire trip (**`traceId`**).\n  - Every airport sorting scan stamps its own arrival and departure timing (**`spanId`**) so you see immediately which airport delayed the box.",
            whatItIs:
              "**4-Step Lifecycle of One Traced Request:**\n1. **Root Trace Starts at the Gateway**: When a user clicks Checkout, **OpenTelemetry / Micrometer Tracing** generates a new `traceId` (`4bf9...`) and root `spanId` (`spanA`).\n2. **Standard Header Propagation**: The Gateway injects the **W3C `traceparent` HTTP header** (`00-4bf9-spanA-01`) into the outgoing request to `order-service`.\n3. **Child Spans & Automatic Log Correlation**: `order-service` reads `traceparent`, preserves the exact same `traceId` (`4bf9`), opens a child `spanId` (`spanB` with `parentSpanId=spanA`), and writes `[traceId=4bf9, spanB]` into **SLF4J MDC logs** automatically.\n4. **Async Export to a Trace Backend**: Completed spans stream asynchronously in the background to an OpenTelemetry Collector and into **Jaeger or Grafana Tempo**, rendering the full latency flame graph.",
            whyItExists:
              "When one checkout call touches 10 pods and takes 4 seconds, searching scattered container logs without a shared `traceId` makes finding which service or SQL query caused the delay nearly impossible.",
            flowDiagram: {
              title: "How Trace ID and Span ID Flow Across Microservices",
              subtitle: "W3C traceparent headers link Gateway, Order, Payment, and DB queries into one timeline",
              steps: [
                {
                  step: 1,
                  icon: "🚪",
                  title: "Step 1: Gateway Creates Root Trace (traceId=4bf9, spanA)",
                  desc: "Injects HTTP header `traceparent: 00-4bf9-spanA-01`"
                },
                {
                  step: 2,
                  icon: "🧩",
                  title: "Step 2: Order Service Starts Child Span (spanB)",
                  desc: "Logs auto-include `[order-service, 4bf9, spanB]` via MDC",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "💳",
                  title: "Step 3: Payment Service Starts Grandchild Span (spanC) + SQL Span",
                  desc: "All spans merge in Jaeger/Tempo showing exact time per step"
                }
              ],
              terminalTitle: "SEARCH CENTRAL LOGS BY traceId TO SEE ALL SERVICES TOGETHER",
              terminalDesc: "Spring Boot 3 replaced legacy Spring Cloud Sleuth with Micrometer Tracing + OpenTelemetry!"
            },
            comparisonTable: {
              title: "Core Distributed Tracing Terms",
              headers: ["Term", "What It Represents", "Example Value / Usage"],
              rows: [
                ["Trace (`traceId`)", "One complete end-to-end request across all services", "`4bf92f3577b34da6...` (shared across 10 pods)"],
                ["Span (`spanId`)", "One single timed unit of work inside a service", "GET `/payments`, SQL `SELECT`, Redis `GET`"],
                ["`parentSpanId`", "Links child calls back to the caller that triggered them", "Builds the flame graph tree cleanly"],
                ["W3C `traceparent`", "Universal HTTP/Kafka header standard across languages", "Connects Java, Go, Python & Envoy automatically"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Boot 3 Micrometer Tracing + OpenTelemetry setup (application.yml):\nmanagement:\n  tracing:\n    sampling:\n      probability: 0.05  # Trace 5% in busy production (1.0 in local/dev)\n  otlp:\n    tracing:\n      endpoint: http://otel-collector:4318/v1/traces\n\nlogging:\n  pattern:\n    # Automatically prints [app-name, traceId, spanId] on EVERY log line!\n    level: \"%5p [${spring.application.name:},%X{traceId:-},%X{spanId:-}]\"",
              explanation: "Adding `micrometer-tracing-bridge-otel` + injected Spring clients (`RestClient.Builder` / `WebClient.Builder`) instruments HTTP, DB, and logs automatically."
            },
            tradeoffs:
              "• **Advantages**: Gives instant end-to-end latency visibility across polyglot services and links logs directly to slow spans.\n• **Limitations & Pitfalls**: Tracing 100% of traffic at 50,000 RPS creates huge storage bills—run 1–10% baseline sampling in production or pair with Tail-Based Sampling.",
            importantTakeaways: [
              "Always inject Spring-managed `RestClient.Builder` or `WebClient.Builder` so OpenTelemetry propagates `traceparent` headers automatically.",
              "Stamp `[traceId, spanId]` onto every log line via SLF4J MDC so you can jump straight from a trace span to the exact logs.",
              "Sample 1–10% in production (or use Tail-Based Sampling) to control trace storage costs."
            ],
            followUpQuestions: [
              {
                "question": "Why did Spring Boot 3 replace Spring Cloud Sleuth with Micrometer Tracing?",
                "answer": "Spring unified metrics and distributed tracing inside **Micrometer Observability** (`ObservationRegistry`), so one instrumentation API records timers, counters, and OpenTelemetry or Zipkin traces together with zero vendor lock-in."
              },
              {
                "question": "What is the W3C `traceparent` header format and how does baggage differ from trace spans?",
                "answer": "`traceparent: 00-<trace-id>-<span-id>-01` standardizes cross-language trace context across HTTP, gRPC, and Kafka headers. **Baggage** forwards small key-value tags downstream across services—always cap baggage size to prevent header bloat or DoS attacks."
              }
            ],
            usedInProduction:
              "Grafana Tempo, Jaeger, Zipkin, Datadog APM, and AWS X-Ray across distributed Spring Boot platforms.",
            relatedTopics: ["Tracing Async & Tail Sampling", "3 Pillars of Observability", "High-Cardinality Traps"]
          }
        },
        {
          id: "ms-com-3",
          question: "How do you trace requests across 15+ Microservices, Kafka queues & Tail-Based Sampling?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Keep one `traceId` alive across async work by propagating `traceparent` headers through Kafka and copying `ThreadLocal` context across `@Async` thread pools. Use OpenTelemetry Tail-Based Sampling to save 100% of error and slow traces while dropping repetitive fast ones.",
            mentalModel:
              "• **Head-Based Sampling**: Flips a coin right when the user walks in the front door—if ignored at Step 1 and Step 14 crashes, **that error trace is gone forever**.\n• **Tail-Based Sampling**: Buffers spans briefly for ~30 seconds until the 15-service journey finishes, then **saves 100% of any trace that failed (`5xx`) or ran slow (`> 1s`)**.",
            whatItIs:
              "**4-Step Pipeline for Complete Async & Multi-Hop Visibility:**\n1. **Pass Context Inside Kafka Record Headers**: `KafkaTemplate` injects `traceparent` into `ProducerRecord.headers()`, and consumers extract it to start linked child spans seamlessly.\n2. **Fix Async Thread Pools (`@Async` / `CompletableFuture`)**: Trace context lives inside `ThreadLocal`, which worker threads lose by default. Wrap executors with Spring's **`ContextSnapshotFactory` (`TaskDecorator`)** so async logs retain `[traceId, spanId]`.\n3. **Group Spans at an OpenTelemetry Collector Tier**: Pods export spans to local collectors, which route all spans sharing the same `traceId` to one consistent stateful Collector instance.\n4. **Apply Tail-Based Sampling Rules**: Once the trace finishes (after ~15–30s buffer), keep **100%** of `5xx` errors and slow traces (`> 1s`), and keep only `1–5%` of fast `200 OK` calls.",
            whyItExists:
              "Random 1% head-based sampling drops 99% of rare production failures before a request even finishes, while async `@Async` threads and Kafka queues silently lose `traceId` correlation unless context is propagated explicitly.",
            internalWorking:
              "1. **Two-Tier Collector Routing**: Because spans from 15 pods arrive out of order, a stateless load-balancing OTel gateway hashes `traceId` so every span for that trace lands in the *same* stateful Tail-Sampling Collector's RAM buffer.\n2. **Kafka Batch Span Links**: For batch consumers reading 500 events at once, attach `span.addLink(producerContext)` rather than 500 parent spans so the waterfall stays readable.",
            flowDiagram: {
              title: "Async Propagation (HTTP -> Kafka -> Async) + Tail-Based Sampling",
              subtitle: "Capturing 100% of outage traces without drowning storage in healthy traffic",
              steps: [
                {
                  step: 1,
                  icon: "📨",
                  title: "Step 1: Inject `traceparent` Into Kafka Headers & Async Executors",
                  desc: "TaskDecorator copies ThreadLocal context cleanly across background threads"
                },
                {
                  step: 2,
                  icon: "📥",
                  title: "Step 2: OTel Collector Buffers Complete Trace Spans (~30s)",
                  desc: "Inspects final status and latency across all 15+ hops together",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Tail-Sampling Policy Outcome",
                options: [
                  {
                    label: "Error (5xx) OR Slow (> 1s)",
                    color: "red",
                    badgeText: "✓ KEEP 100% ALWAYS",
                    description: "Full visibility on every bug!",
                    steps: [
                      {
                        step: "E1",
                        icon: "🔥",
                        title: "Save Complete 15-Hop Flame Graph to Tempo/Jaeger",
                        desc: "Shows exact failing span, SQL query, or slow queue delay"
                      }
                    ]
                  },
                  {
                    label: "Healthy & Fast (200 OK)",
                    color: "green",
                    badgeText: "⚖️ KEEP ONLY 1%",
                    description: "Saves 99% storage cost",
                    steps: [
                      {
                        step: "H1",
                        icon: "📉",
                        title: "Drop 99% of Repetitive Success Traces",
                        desc: "Metrics still count every healthy request for alerts!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE TRACE-ID HASH ROUTING BETWEEN COLLECTORS",
              terminalDesc: "Every span belonging to the same traceId must reach the same OTel Collector instance before sampling decides"
            },
            comparisonTable: {
              title: "Head-Based Sampling vs Tail-Based Sampling",
              headers: ["Factor", "Head-Based Sampling (In App)", "Tail-Based Sampling (In OTel Collector)"],
              rows: [
                ["When Decision Runs", "At Step 1 (API Gateway arrival)", "After full multi-hop trace completes"],
                ["Catches All Errors / Slow Requests?", "No (misses 95%+ of bugs at 5% rate)", "YES (100% of 5xx & high-latency traces saved!)"],
                ["Collector Setup", "Simple stateless pass-through", "Requires OTel load-balancer routing by `traceId` + RAM buffer"],
                ["Best Fit", "Smaller clusters & baseline costs", "Large production microservice architectures"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Propagate OpenTelemetry traceId + MDC logs across Spring @Async / CompletableFuture threads:\n@Configuration\npublic class AsyncTracingConfig {\n    @Bean\n    public TaskDecorator contextPropagatingDecorator() {\n        // Captures caller ThreadLocal traceId/SecurityContext and restores it inside worker thread!\n        return runnable -> ContextSnapshotFactory.builder().build()\n            .captureAll()\n            .wrap(runnable);\n    }\n}",
              explanation: "Without `ContextSnapshotFactory` (or `ContextExecutorService`), background `@Async` logs silently drop `[traceId, spanId]`."
            },
            tradeoffs:
              "• **Advantages**: Captures 100% of rare production errors and latency outliers while trimming 95%+ of routine trace storage costs.\n• **Limitations & Pitfalls**: Tail-based sampling requires stateful OTel Collectors that buffer spans in RAM for 15–30 seconds and route spans by `traceId` hash.",
            importantTakeaways: [
              "Wrap `@Async` and `CompletableFuture` pools with `ContextSnapshotFactory` (`TaskDecorator`) so worker threads preserve `traceId`.",
              "Use Tail-Based Sampling in the OpenTelemetry Collector to keep 100% of `5xx` errors and slow traces.",
              "For batch Kafka consumers, use OpenTelemetry **Span Links** instead of creating a 500-parent tree."
            ],
            followUpQuestions: [
              {
                "question": "How should a batch Kafka consumer trace 500 messages processed together without creating a messy 500-parent tree?",
                "answer": "Use OpenTelemetry **Span Links (`span.addLink(producerContext)`)** instead of direct parent-child ownership—giving the batch job its own clean trace while remaining linked back to every producer trace."
              },
              {
                "question": "Why does Tail-Based Sampling require stateful trace collector grouping (`loadbalancing` exporter) compared to Head Sampling?",
                "answer": "Head sampling decides at Step 1 before knowing if Step 14 will fail. Tail sampling must buffer *all* child spans belonging to one `traceId` inside the same OTel Collector pod via consistent `traceId` hashing before deciding whether to keep or drop the trace."
              }
            ],
            usedInProduction:
              "Honeycomb, Uber, and Netflix enterprise OpenTelemetry Collector tail-sampling pipelines.",
            relatedTopics: ["OpenTelemetry Basics", "3 Pillars of Observability", "Async Kafka Retries"]
          }
        },
        {
          id: "ms-ops-4",
          question: "What are the 3 Pillars of Observability (Metrics, Logs, Traces) and the RED Method?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Microservices rely on three telemetry pillars: Metrics (`requests/sec`, error %, `p99`) power dashboards and alerts, Distributed Traces pinpoint which service slowed down, and Structured JSON Logs reveal the exact stack trace via a shared `traceId`.",
            mentalModel:
              "• Think of diagnosing a patient in an ER:\n  - **Metrics (Vital Signs Monitor)**: Beeps immediately when heart rate spikes (tells you **WHAT** broke right now).\n  - **Distributed Traces (CT Scan)**: Pinpoints the exact blocked artery across organs (tells you **WHERE** across 10 services it slowed down).\n  - **Structured Logs (Lab Report)**: Prints the exact root cause (`NullPointerException` at line 84 with `traceId=4bf9` -> tells you **WHY** it failed).",
            whatItIs:
              "**How the 3 Pillars Work Together During an Outage:**\n1. **Detect With Metrics (RED Method in Prometheus + Grafana)**: Track **Rate** (requests/sec), **Errors** (`5xx` percentage), and **Duration** (P95/P99 latency) on every service API. PagerDuty fires the instant Checkout `5xx` errors cross `2%`.\n2. **Isolate the Slow Hop With Traces (Tempo / Jaeger)**: Click an exemplar slow trace directly from the Grafana chart—the waterfall shows `API Gateway (5ms)` calling `Order (12ms)` calling `Inventory (4,200ms FAILED)`.\n3. **Diagnose Root Cause With JSON Logs (Loki / ELK)**: Filter centralized logs by `traceId=4bf9` to inspect every pod's exact exception (`HikariPool connection timeout`) for that specific user request.\n\n**Golden Logging Rule:**\nEmit single-line **structured JSON logs** (`timestamp`, `service`, `traceId`, `orderId`, `level`) to `stdout`—multi-line plain text stack traces break across log lines in container collectors.",
            whyItExists:
              "Plain text logs alone cannot drive fast P99 latency alerts, while numeric metrics alone cannot tell you which customer ID or line of code threw an exception. Linking Metrics, Traces, and Logs via `traceId` cuts incident triage from hours to seconds.",
            flowDiagram: {
              title: "3-Step Incident Debugging Workflow (Metrics -> Traces -> Logs)",
              subtitle: "Moving from something is slow to the exact root-cause code line in under 60 seconds",
              steps: [
                {
                  step: 1,
                  icon: "📈",
                  title: "Step 1: Metrics Alert Fires (RED: Error Rate or p99 Latency Spike)",
                  desc: "Prometheus scrapes /actuator/prometheus -> PagerDuty alerts on checkout 5xx > 2%"
                },
                {
                  step: 2,
                  icon: "🔍",
                  title: "Step 2: Trace Waterfall Pinpoints Exact Bottleneck Hop",
                  desc: "OpenTelemetry flame graph highlights Inventory DB query taking 4.2s",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "📜",
                  title: "Step 3: Filter JSON Logs by `traceId` for Exact Exception Context",
                  desc: "Structured Logback JSON reveals exact payload, SQL error & line number"
                }
              ],
              terminalTitle: "MEASURE RED METRICS FOR SERVICES & USE METRICS FOR INFRA",
              terminalDesc: "RED = Rate, Errors, Duration (for APIs); USE = Utilization, Saturation, Errors (for CPU/RAM/DB pools)"
            },
            comparisonTable: {
              title: "Metrics vs Distributed Traces vs Structured Logs",
              headers: ["Pillar", "What Data It Stores", "Best Used For", "Cost at Scale"],
              rows: [
                ["**Metrics** (Prometheus / Micrometer)", "Aggregated numbers over time (`counters`, `histograms`)", "Dashboards & instant threshold alerts (RED)", "Lowest (tiny numeric time-series!)"],
                ["**Traces** (OpenTelemetry / Jaeger / Tempo)", "End-to-end timed span trees linked by `traceId`", "Finding slow/failing hops across 10+ services", "Medium (use 5% or tail-based sampling)"],
                ["**Logs** (JSON -> Loki / ELK / Splunk)", "Detailed timestamped JSON event records", "Reading exact exceptions, stack traces & audit records", "Highest (avoid debug logging every 200 OK!)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Boot 3 Micrometer Prometheus + JSON Logback Observability Setup (application.yml):\nmanagement:\n  endpoints:\n    web:\n      exposure:\n        include: health,prometheus,metrics   # Exposes /actuator/prometheus!\n  metrics:\n    distribution:\n      percentiles-histogram:\n        http.server.requests: true         # Enables accurate p95/p99 latency histograms!\nlogging:\n  structured:\n    format:\n      console: ecs                         # Spring Boot 3.4+ native JSON logs w/ traceId!",
              explanation: "Enabling `percentiles-histogram` allows Prometheus/Grafana to compute accurate cluster-wide p95/p99 RED latency alerts across multiple pods."
            },
            tradeoffs:
              "• **Advantages**: Combines cheap always-on alerting (Metrics), fast bottleneck isolation (Traces), and rich forensic context (Logs).\n• **Limitations & Pitfalls**: Logging full 10KB JSON request bodies on every `200 OK` inflates log storage costs fast—record Metrics on 100% of calls, sample Traces, and keep detailed logs for warnings, errors, and key state transitions.",
            importantTakeaways: [
              "Monitor APIs with **RED** (Rate, Errors, Duration P95/P99) and infrastructure resources with **USE** (Utilization, Saturation, Errors).",
              "Always alert on P95/P99 histogram quantiles rather than averages, which hide severe tail-latency timeouts.",
              "Emit single-line structured JSON logs stamped with `traceId` to container `stdout`."
            ],
            followUpQuestions: [
              {
                "question": "How do RED Metrics differ from USE Metrics cleanly?",
                "answer": "**RED** (Rate, Errors, Duration) measures user-facing request services like APIs and queues. **USE** (Utilization, Saturation, Errors) measures underlying infrastructure resources such as CPU %, Hikari connection pool wait queues, and disk saturation."
              },
              {
                "question": "Why prefer `p95 / p99` histograms (`histogram_quantile`) over plain `AVG()` latency?",
                "answer": "If 99 calls take `10ms` and 1 call hangs for `10 seconds`, the average looks like a calm `109ms`, hiding severe user timeouts—percentile histogram buckets expose tail spikes immediately."
              }
            ],
            usedInProduction:
              "Prometheus + Grafana + Loki/ELK + Tempo/Jaeger stacks across virtually every modern Kubernetes platform.",
            relatedTopics: ["Distributed Tracing Basics", "High-Cardinality Traps", "504 Outage Triage"]
          }
        },
        {
          id: "ms-ops-5",
          question: "What causes High-Cardinality Metric Bombs, and how do Correlation IDs & Audit Trails prevent blind spots?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "A High-Cardinality Metric Bomb crashes Prometheus or spikes Datadog bills when developers add unbounded fields like `userId`, `orderId`, or raw URLs as metric tags—creating millions of time series. Keep metric tags small and bounded, and put unique IDs in Logs and Trace spans.",
            mentalModel:
              "• Think of Prometheus metrics as labeled drawers inside a filing cabinet:\n  - Having drawers for each `endpoint + HTTP status` creates **20 drawers** (fast and tiny).\n  - Creating a brand-new drawer for every `orderId` or `userId` creates **50 million drawers** until the room collapses (**Prometheus OOM**).",
            whatItIs:
              "**3 Rules for Metric Cardinality, Correlation IDs & Audit Trails:**\n1. **Keep Metric Tag Values Strictly Bounded (`< 50` values per tag)**:\n   - **Safe Metric Tags**: `method=POST`, `uri=/api/v1/orders/{id}`, `status=500`, `tier=PRO`.\n   - **Metric Bomb Tags**: `userId`, `orderId`, `email`, `ipAddress`, or unmatched raw 404 bot paths like `/wp-login.php`.\n2. **Put Unbounded IDs in MDC Logs and Trace Span Attributes**:\n   - Attach `orderId` and `correlationId` using `Span.current().setAttribute(\"order.id\", id)` and `MDC.putCloseable(\"orderId\", id)` so engineers can search specific transactions in Tempo or ELK without bloating Prometheus RAM.\n3. **Separate Operational Logs From Financial Audit Trails**:\n   - Operational logs rotate out every 14–30 days to control cost; compliance events (*who changed permissions or transferred funds*) go to an immutable append-only store (Kafka + WORM S3 bucket).",
            whyItExists:
              "One careless `meterRegistry.counter(\"orders\", \"user_id\", userId)` call in production creates a separate time series for every customer, routinely OOM-killing Prometheus servers and triggering huge Datadog custom-metric overage bills.",
            flowDiagram: {
              title: "Where High-Cardinality Data Belongs Across Telemetry Streams",
              subtitle: "Keep Metrics small and aggregated; keep Order/User IDs in Traces and JSON Logs",
              steps: [
                {
                  step: 1,
                  icon: "🏷️",
                  title: "Step 1: Classify Request Metadata by Cardinality",
                  desc: "Check whether field has 10 values (`status`) vs 10 million values (`orderId`)"
                }
              ],
              branches: {
                condition: "Where Does This Field Belong?",
                options: [
                  {
                    label: "Bounded Enum (`status=200`, `tier=VIP`)",
                    color: "green",
                    badgeText: "✓ METRIC TAGS (PROMETHEUS)",
                    description: "Safe for alerts & dashboards",
                    steps: [
                      {
                        step: "M1",
                        icon: "📈",
                        title: "Attach to Micrometer Counter / Timer Tags",
                        desc: "Powers instant Prometheus latency & 5xx threshold alerts"
                      }
                    ]
                  },
                  {
                    label: "Unbounded IDs (`userId`, `orderId`, `txId`)",
                    color: "amber",
                    badgeText: "✓ TRACES + MDC LOGS ONLY!",
                    description: "Never put inside Metric label tags!",
                    steps: [
                      {
                        step: "L1",
                        icon: "📜",
                        title: "Put in Span Attributes & JSON MDC Logs",
                        desc: "Query instantly in Loki/ELK/Tempo without blowing Prometheus RAM"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE `observationRegistry` OR PROMETHEUS `MeterFilter` TO GUARD URL TEMPLATES",
              terminalDesc: "Notice: always ensure unmapped URL paths collapse cleanly (`UNKNOWN`) rather than creating infinite 404 bot metrics!"
            },
            comparisonTable: {
              title: "Safe vs Unsafe Telemetry Tag Placement",
              headers: ["Attribute Example", "Put in Metrics Tag?", "Put in Log / Trace Span?", "Why?"],
              rows: [
                ["HTTP Status (`503`) / Endpoint Template", "**YES**", "YES", "Low fixed cardinality (< 100 values)"],
                ["`orderId` / `userId` / `email`", "**NEVER!**", "**YES**", "Millions of unique IDs crash Metric TSDBs!"],
                ["Unmatched 404 bot paths (`/wp-admin/...`)", "**NEVER!**", "YES (if logged)", "Scanner bots generate millions of unique raw paths!"],
                ["PCI Payment Change / Admin Role Edit", "Count event only (`YES`)", "**Immutable Audit Log**", "Needs 7-year tamper-evident compliance storage"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Good: Low-cardinality metric tag + high-cardinality ID put ONLY on Trace Span + MDC Log!\npublic void processOrder(UUID orderId, String tenantTier) {\n    // 1. Safe bounded Metric tag (only FREE/PRO/ENTERPRISE):\n    meterRegistry.counter(\"orders.processed\", \"tier\", tenantTier).increment();\n\n    // 2. High-cardinality orderId goes strictly into Trace Span + Log MDC (cleaned in finally!):\n    Span.current().setAttribute(\"order.id\", orderId.toString());\n    try (var ignored = MDC.putCloseable(\"orderId\", orderId.toString())) {\n        log.info(\"Order settlement completed\");\n    }\n}",
              explanation: "Using `MDC.putCloseable` automatically clears the thread-local MDC tag cleanly at block exit while keeping `orderId` out of Prometheus tags."
            },
            tradeoffs:
              "• **Advantages**: Keeps Prometheus memory flat and predictable while preserving full per-order searchability in traces and logs.\n• **Limitations & Pitfalls**: Because SLF4J `MDC` uses `ThreadLocal`, asynchronous `CompletableFuture` or `@Async` tasks drop `orderId` and `traceId` unless wrapped with a `TaskDecorator` (`ContextSnapshotFactory`).",
            importantTakeaways: [
              "Never put unbounded IDs (`userId`, `orderId`, `requestId`, or un-templated URLs) into Prometheus metric labels.",
              "Always use `MDC.putCloseable` inside `try-with-resources` so thread-local correlation tags are cleared before thread reuse.",
              "Store compliance and financial audit trails in immutable append-only storage separate from short-lived operational logs."
            ],
            followUpQuestions: [
              {
                "question": "How can malicious 404 web scanners accidentally create a High-Cardinality bomb in Spring Boot Actuator metrics?",
                "answer": "If metrics label raw request URIs (`/wp-login.php`, `/random123`) instead of matched controller templates (`/api/orders/{id}`), bots probing 500,000 random URLs create 500,000 time series. Spring Boot avoids this by collapsing unmatched 404 routes to `UNKNOWN` or `/**`."
              },
              {
                "question": "Give a concrete example of High-Cardinality killing Prometheus/Datadog storage overnight.",
                "answer": "Attaching `user_id`, `request_uuid`, or raw un-templated URLs (`/orders/88192`) directly as Metric labels multiplies time series across every user and crashes TSDB memory—always place unique IDs in Logs and Trace span attributes instead."
              }
            ],
            usedInProduction:
              "Prometheus SRE cardinality guidelines, Datadog tag governance, and Spring Boot Micrometer `MeterFilter` rules.",
            relatedTopics: ["3 Pillars & RED Method", "Distributed Tracing Basics", "Audit & PII Scrubbing"]
          }
        }
      ]
    },
    {
      id: "config-deployments",
      title: "Kubernetes Probes, Rollouts, Testing & Multi-Region",
      questions: [
        {
          id: "ms-ops-2",
          question: "How do Zero-Downtime Deployments (Rolling, Blue-Green, Canary) & Graceful Shutdown work?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Zero-downtime rollouts prevent dropped live requests and `HTTP 502` deploy errors. Choose Rolling Updates for low cost, Blue-Green for instant cutover, or Canary (`5% -> 100%`) to validate metrics early—always paired with a `preStop` wait and graceful shutdown (`SIGTERM`) so pods finish active work.",
            mentalModel:
              "• Never yank the power plug on a cashier's register while they are swiping a customer's card (`SIGKILL -> HTTP 502`).\n• Instead: **1.** Put up a Closed sign (`LB deregister + preStop wait`), **2.** Finish checking out shoppers already in line (`Graceful Shutdown 30s`), and **3.** Turn off the lights cleanly (`JVM Exit 0`).",
            whatItIs:
              "**3 Production Deployment Strategies:**\n• **Rolling Update (Default K8s)**: Replaces old pods in small batches (e.g., 25% at a time). Low extra server cost, while `v1` and `v2` run side-by-side briefly.\n• **Blue-Green Deployment**: Runs a full parallel `v2 Green` stack, passes smoke tests, switches router traffic 100%, and keeps `v1 Blue` warm briefly for instant rollback.\n• **Canary Deployment (Argo Rollouts / Flagger)**: Sends `5%` of live traffic to `v2`, verifies error rates and P99 latency automatically, then promotes `25% -> 50% -> 100%`.\n\n**5-Step Graceful Shutdown Sequence (Zero `502` Errors):**\n1. **Run `preStop` Sleep (`5s`) While LB Deregisters**: Kubernetes sends `SIGTERM` and updates Load Balancer endpoints asynchronously in parallel—`sleep 5` gives `kube-proxy` and ALB time to stop sending new packets before Tomcat closes.\n2. **Reject Brand-New Connections**: Spring Boot (`server.shutdown: graceful`) stops accepting new sockets while keeping active requests alive.\n3. **Drain In-Flight HTTP & Kafka Work**: Wait up to `timeout-per-shutdown-phase: 30s` for active checkouts and commits to finish.\n4. **Close DB & Redis Pools Cleanly**: `HikariDataSource` closes idle database sockets once requests drain.\n5. **Exit Cleanly (`0`)**: Make sure `terminationGracePeriodSeconds` (`45s`) exceeds `preStop (5s) + shutdown timeout (30s)`.",
            whyItExists:
              "Killing containers mid-request during peak-hour deployments drops live user traffic with `HTTP 502 Bad Gateway` errors and interrupts database transactions. Asynchronous endpoint deregistration also sends new requests to dying pods unless `preStop` and graceful drain are configured.",
            internalWorking:
              "1. **Parallel Endpoint Removal Race**: When a pod enters `Terminating`, `kubelet` sends `SIGTERM` at roughly the same moment the EndpointSlice controller removes the pod IP from `iptables` across cluster nodes.\n2. **Why `preStop` Fixes It**: `kubelet` runs the `preStop` hook *before* sending `SIGTERM` to PID 1, giving load balancers 5–10 seconds to drain routing tables while the app still accepts any in-flight stray packets cleanly.",
            flowDiagram: {
              title: "5-Step Kubernetes Zero-Downtime Pod Shutdown Sequence",
              subtitle: "Why `preStop` pause + Spring `server.shutdown: graceful` prevent deploy 502 errors",
              steps: [
                {
                  step: 1,
                  icon: "📦",
                  title: "Step 1: New v2 Pods Pass Startup & Readiness Probes First",
                  desc: "Traffic stays safely on v1 until v2 DB pools and caches finish warming"
                },
                {
                  step: 2,
                  icon: "⏳",
                  title: "Step 2: Old v1 Pod Runs preStop `sleep 5s` While LB Deregisters IP",
                  desc: "Prevents load balancers from sending new packets after Tomcat starts closing",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Inside Spring Boot During `server.shutdown: graceful` (30s Drain Window)",
                options: [
                  {
                    label: "New External Requests",
                    color: "amber",
                    badgeText: "🔀 ROUTE ONLY TO v2",
                    description: "Gateway / LB directs to healthy v2 pods",
                    steps: [
                      {
                        step: "N1",
                        icon: "🛡️",
                        title: "Draining Pod Refuses Brand-New Traffic",
                        desc: "Zero mid-flight connection interruptions"
                      }
                    ]
                  },
                  {
                    label: "Active In-Flight HTTP / Kafka Work",
                    color: "green",
                    badgeText: "✓ FINISHES CLEANLY (<= 30s)",
                    description: "Commits DB work & closes Hikari pool cleanly",
                    steps: [
                      {
                        step: "F1",
                        icon: "✅",
                        title: "Completes Requests -> Closes DB Pools -> Exits 0",
                        desc: "Keep K8s `terminationGracePeriodSeconds` (e.g. 45s) > Spring timeout (30s)!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER RUN BREAKING DB DROPS WHILE v1 AND v2 COEXIST",
              terminalDesc: "Use Expand-and-Contract Flyway migrations so v1 pods keep reading safely during Rolling & Canary deploys"
            },
            comparisonTable: {
              title: "Rolling Update vs Blue-Green vs Canary Deployments",
              headers: ["Strategy", "Rollback Speed", "Extra Server Cost", "Blast Radius if v2 Has a Bug"],
              rows: [
                ["Rolling Update", "Moderate (re-roll v1 pods)", "Low (`~1.25x` temporarily)", "Moderate (subset of traffic)"],
                ["Blue-Green", "Instant (flip router back to Blue)", "High (`2x` capacity temporarily)", "High unless thoroughly smoke-tested first"],
                ["Canary (`5% -> 100%`)", "Fast (auto-abort via error metrics)", "Low–Medium", "Smallest (`1–5%` of traffic only!)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# 1. Spring Boot application.yml — enable graceful shutdown cleanly:\nserver:\n  shutdown: graceful\nspring:\n  lifecycle:\n    timeout-per-shutdown-phase: 30s  # Wait up to 30s for active requests\n\n# 2. Kubernetes Deployment snippet — preStop prevents LB race condition 502s:\n# terminationGracePeriodSeconds: 45  # MUST exceed Spring timeout (30s) + preStop (5s)!\n# lifecycle:\n#   preStop:\n#     exec: { command: [\"sh\", \"-c\", \"sleep 5\"] }",
              explanation: "Always keep Kubernetes `terminationGracePeriodSeconds` larger than `preStop (5s) + Spring shutdown timeout (30s)` so Kubernetes doesn't `SIGKILL` active requests early."
            },
            tradeoffs:
              "• **Advantages**: Eliminates deploy-time `502` errors and matches rollback speed and infra cost to your risk tolerance.\n• **Limitations & Pitfalls**: During Rolling and Canary deployments, `v1` and `v2` query the same database simultaneously—always use Expand-and-Contract schema migrations instead of renaming or dropping columns in one step.",
            importantTakeaways: [
              "Always pair `server.shutdown: graceful` with a `preStop: sleep 5` hook to beat Kubernetes endpoint deregistration races.",
              "Set `terminationGracePeriodSeconds` larger than `preStop + timeout-per-shutdown-phase` so Kubernetes never `SIGKILL`s draining requests.",
              "Keep database migrations backward-compatible across `v1` and `v2` during Rolling and Canary rollouts."
            ],
            followUpQuestions: [
              {
                "question": "Why can you STILL see brief HTTP 502 errors during deploy even when `server.shutdown: graceful` is enabled?",
                "answer": "Kubernetes removes a pod IP from `kube-proxy` and Load Balancer targets *asynchronously in parallel* with sending `SIGTERM`. Without a 5-second `preStop` sleep, Tomcat can stop accepting connections 200ms before the Load Balancer finishes updating its routing table."
              },
              {
                "question": "What causes brief `502 Bad Gateway` errors during Rolling Updates if `preStop` sleep hooks aren't paired with Kubernetes endpoints?",
                "answer": "Because endpoint removal and `SIGTERM` happen concurrently, in-flight Load Balancer requests still routed to the terminating pod hit a closed Tomcat socket unless a `preStop` sleep holds the pod open long enough for routing rules to propagate."
              }
            ],
            usedInProduction:
              "Argo Rollouts Canary automation, AWS ECS/EKS zero-downtime deployments, and Spring Boot microservices.",
            relatedTopics: ["Kubernetes Health Probes", "Progressive Delivery & Drift", "Backward-Compatible Schemas"]
          }
        },
        {
          id: "ms-ops-3",
          question: "How do Kubernetes Startup, Readiness, and Liveness Probes work (and why never put DB in Liveness)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Kubernetes runs three probes in order: Startup shields slow-booting apps from premature kills, Readiness pauses user traffic when Postgres or Redis drops without killing the pod, and Liveness restarts the container only if the JVM itself freezes. Never put DB checks inside Liveness.",
            mentalModel:
              "• **Startup Probe**: Waiting politely while a restaurant unlocks its doors and heats the kitchen ovens.\n• **Readiness Probe**: Flipping the door sign to *Back in 5 Minutes* when the espresso machine blinks—it pauses new customers without tearing down the shop.\n• **Liveness Probe**: An emergency defibrillator to restart the store—use it **only** if the app itself is deadlocked internally.",
            whatItIs:
              "**Step-by-Step Probe Lifecycle Inside Kubernetes:**\n1. **Startup Probe Guards Boot**: Runs while Spring Boot and Flyway initialize. Until Startup passes, Readiness and Liveness stay paused so slow JVM startups aren't killed prematurely.\n2. **Readiness Probe Gates User Traffic (`/actuator/health/readiness`)**: Put external dependency checks (**PostgreSQL, Redis, Kafka**) here. If Readiness returns `503`, Kubernetes pulls the pod IP out of Load Balancer `Endpoints` without killing the container—and resumes traffic automatically once the dependency recovers.\n3. **Liveness Probe Detects Internal Deadlocks (`/actuator/health/liveness`)**: Checks *only* internal JVM health (`livenessState`). If Liveness fails `failureThreshold` times in a row, `kubelet` kills (`SIGKILL`) and restarts the container.\n\n**The #1 Production Outage Trap (DB Check in Liveness):**\nIf Postgres restarts for 5 seconds and 50 app pods include DB checks inside Liveness, Kubernetes sees all 50 pods fail Liveness simultaneously, kills every healthy JVM pod, and triggers a cluster-wide `CrashLoopBackOff` startup storm—crushing the recovering database.",
            whyItExists:
              "Separating whether a pod can serve traffic right now (`Readiness`) from whether its JVM process is deadlocked (`Liveness`) stops a brief database hiccup from wiping out an entire fleet of healthy application pods.",
            internalWorking:
              "1. **Kubelet Polling Loop**: `kubelet` probes each pod every `periodSeconds` (e.g., `10s`) with a `timeoutSeconds` deadline; only after `failureThreshold` consecutive misses (e.g., `3`) does it mark the pod unready or restart it.\n2. **Spring Boot Availability Events**: When Spring Boot receives `SIGTERM` or detects a broken internal state, it updates `AvailabilityChangeEvent` (`ReadinessState.REFUSING_TRAFFIC` or `LivenessState.BROKEN`), flipping `/actuator/health/readiness` or `/liveness` to `503`.",
            flowDiagram: {
              title: "Kubernetes Startup -> Readiness -> Liveness Lifecycle",
              subtitle: "Keep external dependencies STRICTLY inside Readiness — NEVER Liveness!",
              steps: [
                {
                  step: 1,
                  icon: "🚀",
                  title: "Step 1: Startup Probe Allows Slow Boot / Flyway Migrations",
                  desc: "Disables Readiness & Liveness checks until app finishes booting"
                }
              ],
              branches: {
                condition: "Step 2: Ongoing Runtime Health Check Behavior",
                options: [
                  {
                    label: "Readiness Fails (/health/readiness -> 503)",
                    color: "amber",
                    badgeText: "🚦 PULL FROM LOAD BALANCER",
                    description: "Include Postgres / Redis / Kafka checks here!",
                    steps: [
                      {
                        step: "R1",
                        icon: "🛡️",
                        title: "Stops Routing Traffic Without Killing Pod",
                        desc: "Once dependency reconnects cleanly, Kubernetes resumes traffic seamlessly"
                      }
                    ]
                  },
                  {
                    label: "Liveness Fails (/health/liveness -> 503)",
                    color: "red",
                    badgeText: "💥 KILL & RESTART POD",
                    description: "Keep 100% internal to JVM state only!",
                    steps: [
                      {
                        step: "L1",
                        icon: "⚠️",
                        title: "NEVER Wire External Databases Inside Liveness!",
                        desc: "Restarting 50 healthy JVM pods won't fix a slow Postgres server!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "SPRING BOOT SEPARATES /health/liveness & /health/readiness AUTOMATICALLY",
              terminalDesc: "Enable via `management.endpoint.health.probes.enabled: true`"
            },
            comparisonTable: {
              title: "Startup vs Readiness vs Liveness Probes",
              headers: ["Probe", "When It Runs", "If It Fails", "Should It Check External DB / Redis?"],
              rows: [
                ["**Startup Probe**", "Only during initial container boot", "Delays Liveness/Readiness; kills only after max boot timeout", "Optional (only critical initial boot check)"],
                ["**Readiness Probe**", "Continuously after boot", "Removes pod IP from Service Endpoints (`stops traffic safely`)", "**YES** (check DB, Redis, Kafka, warm caches)"],
                ["**Liveness Probe**", "Continuously after boot", "**Restarts container (`Kill & Reboot`)**", "**NEVER!** (JVM/internal state ONLY)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Boot 3 separated Kubernetes Health Probes (application.yml):\nmanagement:\n  endpoint:\n    health:\n      probes:\n        enabled: true                    # Exposes /actuator/health/liveness & /readiness!\n      group:\n        readiness:\n          include: readinessState,db,redis  # External dependencies belong ONLY here!\n        liveness:\n          include: livenessState            # Strict local JVM state ONLY!",
              explanation: "Separating `db` and `redis` exclusively into the `readiness` health group stops traffic safely without crashing pods."
            },
            tradeoffs:
              "• **Advantages**: Prevents premature kills on slow boots, protects traffic from unready pods, and auto-recovers wedged containers.\n• **Limitations & Pitfalls**: Never ping slow third-party HTTP APIs like Stripe inside Readiness—if Stripe slows down, Kubernetes could pull all pods out of rotation even for unrelated healthy endpoints like login.",
            importantTakeaways: [
              "Never put PostgreSQL, Redis, Kafka, or external API checks inside a Kubernetes Liveness probe.",
              "Always configure a Startup probe for Spring Boot apps so Flyway migrations or warmups don't trigger premature Liveness restarts.",
              "Keep Liveness lightweight (`livenessState` only) and give it generous timeouts so brief GC pauses don't cause false restarts."
            ],
            followUpQuestions: [
              {
                "question": "How does Spring Boot mark `ReadinessState = REFUSING_TRAFFIC` during Graceful Shutdown?",
                "answer": "When Spring Boot receives `SIGTERM`, it immediately publishes an `AvailabilityChangeEvent` setting `ReadinessState` to `REFUSING_TRAFFIC`, causing `/actuator/health/readiness` to return `503` while existing in-flight requests finish draining."
              },
              {
                "question": "What happens if an aggressive Liveness Probe timeout (`1s`) fires during a brief JVM GC pause?",
                "answer": "Kubernetes assumes the healthy pod is deadlocked, kills it, and shifts its traffic onto surviving pods—potentially triggering cascading fleet-wide OOM or CPU overload. Keep Liveness trivial (`livenessState` only) with sensible timeouts, and keep DB checks strictly in **Readiness**."
              }
            ],
            usedInProduction:
              "100% of production Kubernetes clusters running Spring Boot 3 microservices.",
            relatedTopics: ["Zero-Downtime Deployments", "3 Pillars of Observability", "Slow Service Containment"]
          }
        },
        {
          id: "ms-ops-6",
          question: "How do you test Microservices cleanly (Testing Pyramid: Unit, Testcontainers, Contract Tests vs E2E)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Avoid relying on slow, flaky all-services staging End-to-End tests. Follow the Microservices Testing Pyramid: fast Domain Unit Tests (70%), Testcontainers plus WireMock for real Postgres and Kafka behavior (20%), Pact Contract Tests (8%), and tiny critical-path smoke tests (2%).",
            mentalModel:
              "• Think of building a commercial airplane:\n  - You stress-test wing rivets (**Unit Tests**), run jet engines inside test stands (**Testcontainers**), verify supplier plug dimensions (**Contract Tests**), and fly only a handful of full test flights (**Minimal E2E**)—instead of crash-testing a whole airliner just to verify one lightbulb.",
            whatItIs:
              "**The 4 Layers of a Fast, Reliable Microservices Testing Strategy:**\n1. **Domain Unit Tests (~70%, Milliseconds)**: Zero Spring context startup and zero Docker. Verify pricing rules, Saga state transitions, and mappers purely with JUnit 5 and Mockito.\n2. **In-Service Integration Tests (~20%, Testcontainers + WireMock)**: Boot real ephemeral PostgreSQL, Redis, and Kafka Docker containers in CI while stubbing external partner HTTP APIs with WireMock or Toxiproxy. This catches real SQL, Flyway, and Jackson bugs that in-memory H2 hides.\n3. **Consumer-Driven Contract Tests (~8%, Pact / Spring Cloud Contract)**: Verify JSON request/response schemas and Kafka event contracts independently in ~2 seconds without spinning up staging environments.\n4. **Lean Critical-Path Smoke Tests (~2%)**: Keep just 3–5 vital end-to-end flows (`Signup -> Browse -> Pay`) plus synthetic production canaries.",
            whyItExists:
              "Spinning up 30 live microservices together on every pull request takes 45 minutes and flakes unpredictably, while using in-memory H2 databases hides real PostgreSQL SQL incompatibilities and breaks production after merge.",
            flowDiagram: {
              title: "Modern Microservices Testing Pyramid (Speed & Real Confidence)",
              subtitle: "Replace slow H2 mocks with Testcontainers & brittle E2E suites with Contract tests",
              steps: [
                {
                  step: 1,
                  icon: "⚡",
                  title: "Step 1: Domain Unit Tests (Zero Spring Boot, Runs in < 2s)",
                  desc: "Covers 70% of pure business logic & edge cases"
                },
                {
                  step: 2,
                  icon: "🐳",
                  title: "Step 2: Service Integration Tests With Real Postgres/Kafka Containers",
                  desc: "Testcontainers + WireMock validates queries & Spring wiring cleanly",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "🤝",
                  title: "Step 3: Pact Contract Verification + 2% Critical E2E Smoke",
                  desc: "Proves cross-service compatibility independently before deploy!"
                }
              ],
              terminalTitle: "NEVER USE IN-MEMORY H2 TO MOCK POSTGRESQL OR KAFKA BEHAVIOR",
              terminalDesc: "Notice: Spring Boot 3.1+ `@ServiceConnection` wires Testcontainers URLs in ONE single line cleanly!"
            },
            comparisonTable: {
              title: "Comparing Test Types in Microservices",
              headers: ["Layer", "External Services?", "Real Postgres/Kafka?", "CI Runtime & Flakiness"],
              rows: [
                ["**Unit Tests**", "Mocked / Pure Java", "No", "< 2 seconds, zero flakiness"],
                ["**Integration (`Testcontainers`)**", "Mocked (`WireMock` / `Toxiproxy`)", "**YES (Real Docker!)**", "10–30 seconds (`reuse` / singleton containers)"],
                ["**Contract Tests (`Pact`)**", "Replayed JSON contracts", "Optional", "2 seconds — eliminates cross-team staging wait!"],
                ["**Full E2E Staging**", "Live staging microservices", "Live staging DBs", "30+ minutes, high flakiness — keep tiny!"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Spring Boot 3.1+ `@ServiceConnection` cleanly injects real Postgres & Kafka containers in CI:\n@SpringBootTest\n@Testcontainers\nclass OrderIntegrationTest {\n    @Container\n    @ServiceConnection // Zero @DynamicPropertySource boilerplate needed!\n    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>(\"postgres:16-alpine\");\n\n    @Autowired OrderService orderService;\n    // Runs real Flyway migrations, JPA queries & Outbox inserts against actual Postgres 16!\n}",
              explanation: "`@ServiceConnection` wires `spring.datasource.url` automatically in Spring Boot 3.1+, testing authentic SQL behavior instead of leaky H2 emulations."
            },
            tradeoffs:
              "• **Advantages**: Catches real PostgreSQL, Flyway, and serialization bugs locally in seconds without needing a shared multi-service staging cluster.\n• **Limitations & Pitfalls**: Testcontainers requires Docker on CI runners and adds ~10–30 seconds of startup overhead unless images are cached and containers declared `static` and reused across test classes.",
            importantTakeaways: [
              "Replace H2 database mocks with Testcontainers (`@ServiceConnection`) so PostgreSQL SQL and migration bugs fail before merge.",
              "Use WireMock to test HTTP serialization, timeouts, and Resilience4j retries over loopback HTTP rather than mocking `RestClient`.",
              "Use Pact contract tests to verify cross-service API compatibility in seconds without a full staging environment."
            ],
            followUpQuestions: [
              {
                "question": "Why test HTTP integrations with WireMock instead of unit-mocking `RestClient`?",
                "answer": "Mocking Java HTTP client interfaces only tests your own assumptions. Running a lightweight **WireMock** server exercises Jackson deserialization, headers, HTTP status mapping, socket timeouts, and Resilience4j retries over real loopback HTTP."
              },
              {
                "question": "How do Testcontainers (`Docker Postgres / Kafka in JUnit`) close the dangerous H2 in-memory testing gap?",
                "answer": "In-memory H2 ignores or fakes PostgreSQL features like `JSONB`, `FOR UPDATE SKIP LOCKED`, and window-frame behavior. Testcontainers boots real ephemeral Postgres and Kafka containers in CI, catching genuine SQL and Flyway migration bugs before merge."
              }
            ],
            usedInProduction:
              "Spring Boot Testcontainers + WireMock + Pact Broker pipelines across Uber, Spotify, and enterprise SaaS teams.",
            relatedTopics: ["Contract Testing (Pact)", "Chaos Engineering (Toxiproxy)", "Progressive Delivery"]
          }
        },
        {
          id: "ms-ops-7",
          question: "How do Feature Flags, Dark Launches & Trunk-Based Development decouple Deploy from Release?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Deployment pushes code onto servers; Release exposes it to users. Wrapping unfinished work in Feature Flags lets teams merge daily onto `main`, verify Dark Launches on live traffic, roll out gradually (`1% -> 100%`), and kill broken features in under a second without redeploying.",
            mentalModel:
              "• Think of building a new coffee bar inside an open store:\n  - Construction finishes cleanly during the week behind a curtain (**Deployment**).\n  - On Friday, baristas make test drinks for staff (**Dark Launch**), then gradually open the curtain (**Release `5% -> 100%`**)—and if an espresso machine jams, you pull the curtain shut in 1 second (**Instant Kill Switch**).",
            whatItIs:
              "**4 High-Value Microservice Feature Flag Patterns:**\n1. **Trunk-Based Daily Merges (`Branch by Abstraction`)**: Wrap incomplete code paths (`NewPricingEngineV2`) behind a boolean flag (`if (flags.isEnabled(\"v2-pricing\", userId))`) so features merge safely to `main` daily while staying hidden in production.\n2. **Dark Launch & Shadow Reads**: Run `v2` silently in the background alongside `v1` for real requests, logging differences and validating latency without returning `v2` results to customers yet.\n3. **Progressive Cohort Rollouts**: Enable flags first for internal staff, then 5% beta users, then 100% globally via the vendor-neutral **OpenFeature** API.\n4. **Operational Kill Switches**: Turn off CPU-heavy optional features (`ai-search-summary`) during traffic spikes in milliseconds with zero CI redeploy.",
            whyItExists:
              "Long-lived Git feature branches accumulate painful merge conflicts over weeks, while bugs tied directly to deployments take 15–25 minutes to roll back through CI/CD. Decoupling deploy from release turns emergency rollbacks into a sub-second toggle.",
            flowDiagram: {
              title: "Decoupling Code Deployment From User Feature Release",
              subtitle: "Trunk merges -> dark launches -> progressive percentage rollouts with < 1s kill switch",
              steps: [
                {
                  step: 1,
                  icon: "🚀",
                  title: "Step 1: Deploy Code Safely to Prod Behind Flag = FALSE (Trunk-Based)",
                  desc: "Zero impact on customers; eliminates giant 3-week merge conflicts"
                },
                {
                  step: 2,
                  icon: "🕵️",
                  title: "Step 2: Flip Flag for Internal Staff / Dark Shadow Reads",
                  desc: "Proves latency, DB load & output accuracy under live production data",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "🎛️",
                  title: "Step 3: Gradual Rollout (`5% -> 50% -> 100%`) OR 1-Sec Kill Switch",
                  desc: "Disable instantly via Flag UI if error metrics blip — zero CI redeploy needed!"
                }
              ],
              terminalTitle: "DELETE STALE FEATURE FLAGS PROMPTLY AFTER 100% LAUNCH!",
              terminalDesc: "Old dead `if/else` flags pile up into unreadable spaghetti — file cleanup tickets automatically upon launch!"
            },
            comparisonTable: {
              title: "Feature Flags vs Long-Lived Branches & Redeploy Rollbacks",
              headers: ["Aspect", "Long Feature Branches + Deploy-Equals-Release", "Feature Flags + Trunk-Based Development"],
              rows: [
                ["Emergency Rollback Speed", "10–25 minutes (re-run CI pipeline + pod roll)", "**< 1 second** (toggle switch via Streaming SDK!)"],
                ["Merge Pain", "Severe conflicts merging 3-week branches", "Small daily PRs merged smoothly"],
                ["Beta / Dark Testing", "Needs dedicated Staging URL per feature", "Test safely inside real Prod with `staff` email rules!"],
                ["Technical Debt Risk", "None after merge", "Must audit & remove finished flags regularly!"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// OpenFeature vendor-neutral standard Java Feature Flag evaluation (works with LaunchDarkly/Unleash):\npublic Money calculateShipping(Order order, Customer user) {\n    var ctx = new MutableContext(user.id().toString()).add(\"country\", user.country());\n\n    // Evaluates cleanly in < 0.01ms from streaming in-memory SDK cache (NO network hop!):\n    if (featureClient.getBooleanValue(\"dynamic-carrier-rates-v2\", false, ctx)) {\n        return carrierRatesV2.quote(order);\n    }\n    return flatRateShipping.quote(order);\n}",
              explanation: "Production Feature Flag SDKs stream updates to an in-memory cache so evaluating a flag adds sub-microsecond latency (`never make synchronous network calls per flag check!`)."
            },
            tradeoffs:
              "• **Advantages**: Ends long-lived branch merge conflicts and gives product and ops teams sub-second kill switches.\n• **Limitations & Pitfalls**: Stale, forgotten feature flags pile up into dead-code spaghetti and can cause severe outages if an old flag is accidentally toggled—always assign expiration dates and delete rollout flags promptly after 100% launch.",
            importantTakeaways: [
              "Decouple Deployment (pushing code) from Release (enabling features for users) to make rollbacks sub-second.",
              "Evaluate feature flags in memory (< 0.01ms) via streaming SSE SDKs—never make synchronous HTTP calls per flag check.",
              "Schedule cleanup of finished rollout flags within 2 weeks of reaching 100% to avoid flag tech debt."
            ],
            followUpQuestions: [
              {
                "question": "How do you avoid network overhead if every microservice API evaluates 5 feature flags per request?",
                "answer": "Production flag platforms (`LaunchDarkly`, `Unleash`, `Split`) stream rule updates via SSE to an in-memory cache inside your pod. Your Java code evaluates rules straight out of JVM RAM in microseconds with zero per-request network calls."
              },
              {
                "question": "How do you avoid 'Feature Flag Tech Debt Spaghetti' lingering years after launches?",
                "answer": "Assign an owner and expiration date to every release toggle, alert on stale flags in CI, and remove old `if/else` branches within ~14 days of reaching 100% rollout."
              }
            ],
            usedInProduction:
              "Meta Gatekeeper, Uber dynamic feature toggles, Netflix A/B flags, and OpenFeature CNCF standards.",
            relatedTopics: ["Zero-Downtime & Canary Deploys", "Load Shedding & Degradation", "Progressive Delivery"]
          }
        },
        {
          id: "ms-ops-8",
          question: "How does Multi-Region Architecture work (`Active-Active` vs `Active-Passive`, `RTO`/`RPO` & Failover)?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Running everything in one cloud region risks total downtime during regional outages. Active-Passive replicates data to a warm standby region for simpler consistency and minute-level recovery, while Active-Active serves live traffic from multiple regions simultaneously with near-instant failover.",
            mentalModel:
              "• **RTO (Recovery Time Objective)**: How long customers wait before the service reopens (for example, max 5 minutes).\n• **RPO (Recovery Point Objective)**: How much recent data can be lost in a disaster (for example, max 10 seconds, or 0 for banking).\n• **Active-Passive**: A fueled backup generator kept ready next door.\n• **Active-Active**: Two open branches running side by side across the globe.",
            whatItIs:
              "**Step-by-Step Multi-Region Architecture Decision:**\n1. **Start With Multi-AZ Inside One Region First**: Spreading pods across 3 isolated **Availability Zones** (`us-east-1a/b/c`) protects against rack, power, and cooling failures with sub-2ms synchronous database replication.\n2. **Choose Multi-Region Mode by Business RTO/RPO**:\n   - **Backup & Restore (`RTO hours`)**: Cheapest—rebuild from Terraform and nightly S3 snapshots.\n   - **Active-Passive / Warm Standby (`RTO minutes`)**: A smaller Region B cluster stays running with an asynchronous Postgres read replica; during a Region A outage, promote the replica to primary and flip DNS.\n   - **Active-Active (`RTO seconds, Global Speed`)**: Geo-DNS or Anycast routes EU users to Frankfurt and US users to Virginia simultaneously.\n3. **Pin Writes to Home Regions to Avoid Cross-Ocean Conflicts**: Instead of slow synchronous cross-Atlantic consensus locks (+80–150ms per write), pin each customer account to a **Home Region** (`EU Tenant DB in Frankfurt`, `US Tenant DB in Virginia`) or use distributed SQL like Spanner/CockroachDB.",
            whyItExists:
              "Regional cloud DNS, power, and fiber outages still occur every year. Without clear `RTO`/`RPO` targets and regular failover drills, standby regions fail silently due to configuration drift or undersized database instances.",
            flowDiagram: {
              title: "Active-Passive vs Active-Active Multi-Region Traffic & Data Replication",
              subtitle: "Balancing latency, failover speed (RTO), zero data loss (RPO), and database sync conflicts",
              steps: [
                {
                  step: 1,
                  icon: "🌍",
                  title: "Step 1: Global Geo-DNS / CloudFront Routes Customer Requests",
                  desc: "Checks regional health endpoints continuously (`Route 53 / Cloudflare`)"
                }
              ],
              branches: {
                condition: "Step 2: Active-Passive vs Active-Active Topology",
                options: [
                  {
                    label: "Active-Passive (Warm Standby)",
                    color: "amber",
                    badgeText: "▸ SIMPLE DATA CONSISTENCY",
                    description: "All writes -> Region A; async stream -> Region B",
                    steps: [
                      {
                        step: "P1",
                        icon: "🔁",
                        title: "Region A Crashes -> Promote Region B Replica -> Flip DNS",
                        desc: "Brief failover RTO (1–10 min); tiny async RPO (seconds) unless sync"
                      }
                    ]
                  },
                  {
                    label: "Active-Active (Multi-Region Live)",
                    color: "green",
                    badgeText: "✓ INSTANT FAILOVER + < 50ms LOCAL",
                    description: "Global Raft (Spanner) OR Tenant Home-Region Pinning",
                    steps: [
                      {
                        step: "A1",
                        icon: "⚡",
                        title: "Both Regions Serve Writes Locally & Sync Safely",
                        desc: "Requires home-region routing or distributed consensus / CRDTs"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "PRACTICE REGULAR REGIONAL EVACUATION DRILLS (`GAME DAYS`)",
              terminalDesc: "Notice: cross-Atlantic synchronous consensus writes add ~80–150ms speed-of-light RTT per transaction!"
            },
            comparisonTable: {
              title: "DR / Multi-Region Topologies Compared",
              headers: ["Strategy", "Typical RTO (Downtime)", "Typical RPO (Data Loss)", "Complexity & Cost"],
              rows: [
                ["Multi-AZ (1 Region)", "< 60s auto-failover", "`0` (synchronous AZ mirror)", "Baseline standard for all production apps!"],
                ["**Active-Passive (Warm Standby)**", "1–15 minutes", "Seconds (`async DB log lag`)", "Medium (~1.2–1.5x cost; zero write conflicts!)"],
                ["**Active-Active (Home-Pinning)**", "**< 10 seconds** (shift healthy Geo-DNS)", "`0–seconds`", "High (routing headers per tenant + replicated metadata)"],
                ["**Active-Active (Global SQL: Spanner/Cockroach)**", "**< 5 seconds**", "**`0`** (Paxos/Raft quorum)", "Highest cost + `+50–100ms` cross-continent RTT on writes"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Geo-Pinned Active-Active Routing Pattern at Edge API Gateway:\n# 1. User JWT contains `homeRegion: eu-central-1` (Frankfurt)\n# 2. If user lands in `us-east-1` edge -> proxy call once cleanly to Frankfurt OR read local CDN!\n# 3. Keeps authoritative ledger writes strictly single-region per user without global write locks!\nspring:\n  cloud:\n    gateway:\n      routes:\n        - id: eu-tenant-forward\n          uri: https://internal-eu.orders.company.internal\n          predicates:\n            - Header=X-Home-Region, eu-central-1",
              explanation: "Pinning each tenant cleanly to a Home Region gives global users low local latency without complex multi-master database conflicts."
            },
            tradeoffs:
              "• **Advantages**: Protects against full cloud-region outages and lowers latency for global users via regional edge routing.\n• **Limitations & Pitfalls**: Cross-ocean synchronous consensus writes add ~70–150ms speed-of-light latency per transaction—use Home-Region pinning or asynchronous conflict resolution unless strict global consensus is mandatory.",
            importantTakeaways: [
              "Always get Multi-AZ redundancy inside one region right before taking on Multi-Region complexity.",
              "Define explicit `RTO` (max downtime) and `RPO` (max acceptable data loss) before choosing Active-Passive vs Active-Active.",
              "Run regular regional evacuation Game Days—untested failover regions fail from drift and undersized standby capacity."
            ],
            followUpQuestions: [
              {
                "question": "Why can an untested Active-Passive failover region secretly fail when you trigger failover during an outage?",
                "answer": "Configuration drift, missing IAM or firewall rules, cold caches, or an undersized standby database (`db.t3.small` vs `db.r6g.4xlarge`) can cause the standby region to collapse under redirected production traffic. Scheduled live failover drills uncover these gaps early."
              },
              {
                "question": "What breaks naive Multi-Region Active-Active databases when identical user records update concurrently across Virginia and Frankfurt?",
                "answer": "Cross-ocean network latency (~70–100ms RTT) causes silent lost updates under Last-Write-Wins or write conflicts unless writes are home-region pinned per tenant or coordinated with CRDTs or distributed consensus."
              }
            ],
            usedInProduction:
              "Netflix Regional Evacuations (Active-Active across AWS regions), Stripe Multi-Region payments, and Slack Workspace region pinning.",
            relatedTopics: ["CAP & PACELC Theorem", "Chaos Engineering", "Progressive Delivery & Drift"]
          }
        },
        {
          id: "ms-ops-9",
          question: "How do Progressive Delivery, Configuration Drift Prevention & Automated Canary Rollbacks work (Argo Rollouts)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Progressive Delivery automates Canary rollouts using live metrics instead of manual guesswork. Argo Rollouts shifts 5% of traffic to `v2`, checks Prometheus error and latency gates every minute, promotes if healthy, or rolls back to 0% automatically—while GitOps prevents configuration drift.",
            mentalModel:
              "• **Traditional CI/CD**: Rolling out a new car model to 100% of highways at once and waiting for customer complaints.\n• **GitOps + Progressive Delivery**: Putting 5 test cars on the road with live dashcam sensors (**Prometheus Analysis**); if engine temperature ticks up even slightly, autopilot pulls them back into the garage in seconds while 95% of drivers remain unaffected.",
            whatItIs:
              "**4-Step GitOps + Automated Canary Progressive Delivery Loop:**\n1. **Git as the Single Source of Truth (Stops Drift)**: Engineers never run manual `kubectl edit` hotfixes in production. A GitOps controller (**ArgoCD / Flux**) continuously reconciles cluster state back to signed Git manifests.\n2. **Shift a Small Canary Slice (`5%` Traffic)**: Argo Rollouts spins up minimal `v2` pods and directs Ingress or Istio to route strictly `5%` of live traffic to `v2`.\n3. **Query Prometheus Metric Gates (`AnalysisTemplate`)**: Every 60 seconds, Argo checks `v2` against baseline `v1` (`http_5xx_rate < 1%` and `p99 < 400ms`).\n4. **Auto-Promote or Auto-Rollback**: If checks pass across multiple windows, traffic steps up (`25% -> 50% -> 100%`). The instant metrics regress, Argo resets Canary weight to `0%` automatically and alerts the team.",
            whyItExists:
              "Human operators rarely catch a subtle 1% error increase within 60 seconds during a Friday deploy, while manual `kubectl edit` hotfixes create Configuration Drift between environments that causes unexpected crashes on future restarts.",
            flowDiagram: {
              title: "GitOps + Automated Canary Verification & Rollback Pipeline",
              subtitle: "Preventing config drift with ArgoCD while protecting live users via Prometheus-gated Canaries",
              steps: [
                {
                  step: 1,
                  icon: "🗂️",
                  title: "Step 1: Merged Git Manifest -> ArgoCD Syncs Desired Cluster State",
                  desc: "Reverts any unauthorized manual prod cluster tweaks automatically (0 drift!)"
                },
                {
                  step: 2,
                  icon: "🧪",
                  title: "Step 2: Argo Rollouts Shifts `5%` Canary -> Evaluates Prometheus RED Metrics",
                  desc: "Checks error % and p99 latency continuously every 60 seconds",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Live Prometheus Canary Metric Check",
                options: [
                  {
                    label: "Metrics Healthy (`5xx < 0.5%`, `p99 OK`)",
                    color: "green",
                    badgeText: "✓ AUTO-PROMOTE (25% -> 100%)",
                    description: "Smoothly scales v2 to full production",
                    steps: [
                      {
                        step: "P1",
                        icon: "🚀",
                        title: "Scales Out v2 Cleanly & Retires Old v1 Pods",
                        desc: "Zero human babysitting required across safe deploys!"
                      }
                    ]
                  },
                  {
                    label: "Anomaly Detected (`5xx > 1%` or High Latency)",
                    color: "red",
                    badgeText: "↩️ AUTO-ABORT & ROLLBACK (0%)",
                    description: "95% of users never noticed the bug!",
                    steps: [
                      {
                        step: "R1",
                        icon: "🛡️",
                        title: "Resets Canary Weight to `0%` Immediately",
                        desc: "Opens alert on PR commit without triggering a P1 global outage"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER SHARE K8s ADMIN ACCESS FOR MANUAL PROD `kubectl edit` CHANGES",
              terminalDesc: "Notice: pair Progressive Delivery with Expand-and-Contract DB changes so v2 rollbacks remain 100% compatible with Postgres!"
            },
            comparisonTable: {
              title: "Manual Scripts vs GitOps + Progressive Delivery",
              headers: ["Practice", "Traditional `kubectl apply` CI", "GitOps (ArgoCD) + Argo Rollouts"],
              rows: [
                ["Cluster vs Git Sync", "Drifts silently via manual hotfixes", "**Reconciles automatically** against Git"],
                ["Catching Subtle Bugs", "Wait for customer complaints", "**Auto-detects 1% metric regression in 60s**"],
                ["Rollback", "Slow manual pipeline revert (`15+ min`)", "**Instant automatic weight flip to 0%**"],
                ["Audit Trail", "Who changed Prod?! Unknown!", "100% Git PR commit history + approval signoff"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Argo Rollouts Automated Canary Steps (`setWeight` + Prometheus `analysis` gate):\napiVersion: argoproj.io/v1alpha1\nkind: Rollout\nspec:\n  strategy:\n    canary:\n      steps:\n        - setWeight: 5                     # Step 1: Expose only 5% real traffic\n        - pause: { duration: 2m }\n        - analysis:\n            templates: [{ templateName: check-red-error-rate }] # Fails -> auto-aborts to 0%!\n        - setWeight: 50\n        - pause: { duration: 5m }\n        - setWeight: 100",
              explanation: "If the `check-red-error-rate` Prometheus query fails at `5%`, Argo Rollouts aborts cleanly before scaling to 50% or 100%."
            },
            tradeoffs:
              "• **Advantages**: Limits blast radius to 5% of traffic, catches subtle regressions automatically, and keeps cluster state auditable in Git.\n• **Limitations & Pitfalls**: Canary Prometheus checks require enough traffic at 5% (`~20–50 req/min`) to avoid noisy false positives—low-volume internal services should rely on synthetic Canary traffic and readiness checks instead.",
            importantTakeaways: [
              "Use GitOps (ArgoCD or Flux) to prevent manual Configuration Drift between Git and live Kubernetes clusters.",
              "Require consecutive metric checks and minimum request volume in Argo Rollouts so a single stray blip doesn't flap rollbacks.",
              "Keep database migrations backward-compatible so automated Canary rollbacks never break against the shared schema."
            ],
            followUpQuestions: [
              {
                "question": "What is Configuration Drift in Kubernetes microservices and how does GitOps solve it?",
                "answer": "Configuration Drift happens when someone manually edits a memory limit or env variable directly in Prod via `kubectl edit` during an incident and forgets to update Git—causing unexpected crashes on the next deploy. **GitOps (ArgoCD / Flux)** watches Git continuously and reverts unauthorized drift automatically."
              },
              {
                "question": "What makes Canary Automated Rollback triggers reliable without flapping on 1 transient error spike?",
                "answer": "Configure multi-window Prometheus analysis in Argo Rollouts (`consecutive failures >= 2` above a minimum request volume threshold) comparing Canary error rates and P99 latency side by side against the live Baseline."
              }
            ],
            usedInProduction:
              "Intuit (creators of ArgoCD/Argo Rollouts), Spotify, Airbnb, and cloud-native CNCF platforms worldwide.",
            relatedTopics: ["Zero-Downtime Deployments", "Externalized Config & Secrets", "Feature Flags"]
          }
        },
        {
          id: "ms-ops-cicd-github-actions",
          question: "How do you design a production Git workflow and CI/CD pipeline with GitHub Actions for Java Microservices?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-12-14",
          answer: {
            quickAnswer:
              "Use Trunk-Based Development with short-lived feature branches and feature flags instead of long-lived GitFlow branches. On every pull request and merge to `main`, GitHub Actions runs Maven/Gradle build, unit tests, SonarQube analysis, Testcontainers integration tests, a multi-stage Docker build, a Trivy CVE scan, and a GitOps Canary rollout.",
            mentalModel:
              "Think of an airport security and boarding line:\n• **Trunk-Based Git**: Passengers check in small carry-ons daily instead of hauling 3-week trunks (`GitFlow`) that jam the gate.\n• **CI Pipeline Gates**: Metal detector (unit tests + SonarQube), baggage X-ray (Testcontainers + Trivy CVE scan), and boarding group 1 (`5%` Canary deploy) before the whole plane boards (`100%`).",
            whatItIs:
              "A reliable microservices CI/CD pipeline pairs a clean Git branching strategy with fast, automated quality and security gates:\n1. **Git Workflow (Trunk-Based vs GitFlow)**:\n   - **Trunk-Based Development** (recommended for microservices): Developers branch off `main` for 1–2 days, merge via PRs with required status checks, and hide unfinished features behind feature flags. Eliminates painful merge conflicts across dozens of services.\n   - **GitFlow** (`develop`, `release/*`, `hotfix/*`): Better suited for versioned desktop/SDK releases, not continuous cloud microservices.\n2. **Stage 1 — Fast PR Checks (Build + Unit Tests + SonarQube)**: Compile Java 21, run JUnit 5 + Mockito tests with Maven/Gradle cache, and enforce a SonarQube Quality Gate (bugs, security hotspots, coverage on new code).\n3. **Stage 2 — Real Integration Tests (Testcontainers)**: Spin up ephemeral PostgreSQL/Kafka Docker containers on the GitHub Actions runner to verify Flyway migrations, JPA queries, and Kafka serialization.\n4. **Stage 3 — Multi-Stage Docker Build + Trivy Security Scan**: Build a slim distroless/JRE image (no Maven/JDK compilers inside) tagged with the Git commit SHA, then run **Trivy** to fail the build if any `CRITICAL` or `HIGH` OS/dependency CVE is found.\n5. **Stage 4 — Push & Canary Deploy (GitOps)**: Push the signed image to ECR/GHCR, update the image tag in the GitOps manifest repo, and let ArgoCD/Argo Rollouts shift traffic `5% -> 50% -> 100%` while watching Prometheus error rates.\n\n**Concrete Example:**\nA PR to `order-service` runs build + unit tests + SonarQube in 90 seconds. Once merged to `main`, GitHub Actions runs Testcontainers, builds `ghcr.io/acme/order-service:sha-8f3a1c`, passes Trivy with 0 critical CVEs, and opens a GitOps commit that rolls out to 5% Canary pods.",
            whyItExists:
              "Without automated CI gates, broken SQL, vulnerable base images, and merge-conflict marathons reach production. Separating fast PR checks from container scanning and Canary rollouts catches bugs early without slowing developers down.",
            flowDiagram: {
              title: "Production GitHub Actions CI/CD Pipeline for Java Microservices",
              subtitle: "Fast PR feedback -> Testcontainers -> Multi-stage Docker + Trivy -> Canary rollout",
              steps: [
                {
                  step: 1,
                  icon: "🌿",
                  title: "Step 1: Short-Lived PR -> `main` (Trunk-Based)",
                  desc: "Build + JUnit 5 Unit Tests + SonarQube Quality Gate (< 2 min)"
                },
                {
                  step: 2,
                  icon: "🐳",
                  title: "Step 2: Testcontainers Integration Suite",
                  desc: "Real Postgres & Kafka containers verify Flyway + serialization"
                },
                {
                  step: 3,
                  icon: "🛡️",
                  title: "Step 3: Multi-Stage Docker Build + Trivy CVE Scan",
                  desc: "Distroless JRE image tagged with Git SHA; blocks CRITICAL CVEs",
                  highlight: true
                },
                {
                  step: 4,
                  icon: "🚀",
                  title: "Step 4: Push Registry + GitOps Canary Deploy (5% -> 100%)",
                  desc: "Argo Rollouts monitors RED metrics & auto-aborts on error spike"
                }
              ],
              terminalTitle: "NEVER TAG PRODUCTION DOCKER IMAGES WITH `:latest`",
              terminalDesc: "Always tag images with immutable Git commit SHAs (`sha-8f3a1c`) so rollbacks and Kubernetes pod audits are 100% deterministic."
            },
            comparisonTable: {
              title: "Trunk-Based Development vs GitFlow for Microservices",
              headers: ["Aspect", "Trunk-Based Development", "GitFlow (`develop` / `release`)"],
              rows: [
                ["Branch Lifespan", "Hours to 1–2 days", "Weeks across `feature` + `release`"],
                ["Merge Conflicts", "Minimal (small daily PRs)", "High when 5 teams touch shared contracts"],
                ["Unfinished Work", "Hidden behind Feature Flags", "Kept isolated on long branches"],
                ["Best Fit", "**Cloud Microservices & Continuous Delivery**", "Versioned libraries, mobile/desktop releases"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# .github/workflows/ci-cd.yml — Java Microservice CI/CD\nname: Order Service CI/CD\non:\n  pull_request: { branches: [main] }\n  push: { branches: [main] }\n\njobs:\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-java@v4\n        with: { distribution: temurin, java-version: '21', cache: maven }\n      - name: Unit Tests & SonarQube Gate\n        run: mvn -B verify -DskipITs sonar:sonar -Dsonar.qualitygate.wait=true\n      - name: Testcontainers Integration Tests\n        run: mvn -B verify -DskipUTs\n\n  package-scan-deploy:\n    needs: build-and-test\n    if: github.ref == 'refs/heads/main'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Build Multi-Stage Docker Image\n        run: docker build -t ghcr.io/acme/order-service:${{ github.sha }} .\n      - name: Trivy Vulnerability Scan (Fail on CRITICAL)\n        uses: aquasecurity/trivy-action@0.28.0\n        with:\n          image-ref: ghcr.io/acme/order-service:${{ github.sha }}\n          severity: CRITICAL,HIGH\n          exit-code: '1'\n      - name: Push Image & Trigger GitOps Canary\n        run: |\n          docker push ghcr.io/acme/order-service:${{ github.sha }}\n          # Update GitOps helm values -> ArgoCD rolls out 5% -> 50% -> 100%",
              explanation: "Splitting `build-and-test` (runs on PRs) from `package-scan-deploy` (runs only after merge to `main`) keeps PR feedback fast while guaranteeing every production image passes Trivy and Testcontainers."
            },
            tradeoffs:
              "• **Advantages**: Catches bugs, code smells, and CVEs before production, eliminates `:latest` tag ambiguity, and pairs seamlessly with GitOps Canary rollouts.\n• **Limitations & Pitfalls**: Testcontainers and Trivy scans add CI minutes—use Maven/Docker layer caching (`actions/cache` / Buildx cache) and run slow E2E or nightly full-image scans asynchronously if PRs exceed ~8 minutes.",
            importantTakeaways: [
              "Prefer Trunk-Based Development + Feature Flags over GitFlow for continuously deployed microservices.",
              "Run fast unit tests + SonarQube on PRs; run Testcontainers, multi-stage Docker builds, and Trivy scans before pushing immutable `sha` images.",
              "Separate CI (building & scanning artifacts) from CD (GitOps updating cluster state with Canary verification)."
            ],
            followUpQuestions: [
              {
                question: "How do you keep GitHub Actions fast when a monorepo has 15 Java microservices?",
                answer: "Use path filters (`paths: ['services/order-service/**']`) or a matrix strategy so only changed services rebuild, enable Maven/Gradle dependency caching, and share a reusable Composite Action or workflow template."
              },
              {
                question: "How do you handle database schema migrations safely in a Canary CI/CD pipeline?",
                answer: "Use the **Expand-and-Contract** pattern with Flyway/Liquibase: deploy backward-compatible additive schema changes first so both v1 (95%) and v2 Canary (5%) pods run cleanly, and drop old columns in a later deploy."
              }
            ],
            usedInProduction:
              "Standard CI/CD blueprint across cloud-native Java engineering teams using GitHub Actions, SonarQube, Trivy, and ArgoCD/Argo Rollouts.",
            relatedTopics: ["ms-ops-2", "ms-ops-6", "ms-ops-9"]
          }
        }
      ]
    }
  ]
};
