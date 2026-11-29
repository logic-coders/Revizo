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
              "Distributed Tracing tracks one single user click across all microservices. The entry point assigns one shared **Trace ID** for the whole request, while each hop (HTTP call, SQL query, Kafka publish) creates a timed child **Span** (`spanId`, `parentSpanId`, duration). Microservices pass these IDs over standard **`traceparent` HTTP headers** so logs and timing waterfalls stitch together cleanly in Jaeger or Grafana Tempo.",
            mentalModel:
              "• Imagine shipping an international parcel across 4 airports:\n  - Your **tracking number** stays the exact same across the entire trip (**`traceId`**).\n  - Every airport sorting scan logs its own arrival/departure timestamp (**`spanId`**) so you can instantly see which airport delayed the box!",
            whatItIs:
              "**4-Step Lifecycle of One Traced Request:**\n1. **Step 1 — Root Trace Starts at Gateway**: When a user hits the API Gateway, **OpenTelemetry / Micrometer Tracing** creates a brand-new `traceId` (`4bf9...`) and root `spanId` (`spanA`).\n2. **Step 2 — Standard Header Propagation**: The Gateway injects the **W3C `traceparent` header** (`00-4bf9-spanA-01`) into the outgoing call to `order-service`.\n3. **Step 3 — Child Spans & Automatic Log Correlation**: `order-service` reads `traceparent`, keeps the exact same `traceId` (`4bf9`), opens a child `spanId` (`spanB`, with `parentSpanId=spanA`), and writes `[traceId=4bf9, spanB]` into **SLF4J MDC logs** automatically!\n4. **Step 4 — Async Export to Collector**: Completed spans stream silently in the background to an OpenTelemetry Collector -> **Jaeger / Grafana Tempo / Zipkin** waterfall UI.",
            whyItExists:
              "When one checkout call touches 10 pods and takes 4 seconds, searching scattered container logs without a shared `traceId` makes finding the slow service nearly impossible.",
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
              "• **Cost of 100% Tracing**: Tracing `100%` of traffic at `50,000 RPS` floods storage costs — run `1–10%` baseline sampling in production unless paired with smart tail-based sampling.",
            followUpQuestions: [
              {
                "question": "Why did Spring Boot 3 replace Spring Cloud Sleuth with Micrometer Tracing?",
                "answer": "Spring centralized metrics AND tracing inside **Micrometer Observability** so one unified API (`ObservationRegistry`) records timers, counters, and OpenTelemetry/Zipkin traces together with zero vendor lock-in!"
              },
              {
                "question": "What is W3C `traceparent` header format and how does baggage differ cleanly from trace spans?",
                "answer": "`traceparent: 00-<trace-id>-<span-id>-01` standardizes cross-vendor trace context across HTTP/gRPC/Kafka headers; `baggage` forwards lightweight key-value routing tags downstream (`always guard size to block header DoS!`)."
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
              "To keep one `traceId` alive across async threads and Kafka queues: **1. Propagate `traceparent` inside HTTP, gRPC, Kafka Record Headers**, **2. Copy `ThreadLocal` context across `@Async` / `CompletableFuture` executors**, and **3. Use OpenTelemetry Collector Tail-Based Sampling** so you store **100% of slow or failed traces** while sampling only `1–5%` of healthy fast requests.",
            mentalModel:
              "• **Head-Based Sampling**: Flips a coin right when the user enters the door — if ignored at Step 1 and Step 14 crashes, **you lost the error trace forever**!\n• **Tail-Based Sampling**: Records temporarily in memory for ~30 seconds, waits until the 15-service journey finishes, and **always saves 100%** of any request that crashed (`5xx`) or ran slowly (`> 1s`)!",
            whatItIs:
              "**4-Step Pipeline for Complete Async & Multi-Hop Visibility:**\n1. **Pass Context Into Kafka Headers**:\n  - `KafkaTemplate` injects `traceparent` automatically into `ProducerRecord.headers()`\n  - Consumers extract it to link child spans seamlessly.\n2. **Fix Async Thread Pools (`@Async` / `CompletableFuture`)**: Because trace context lives inside `ThreadLocal`, wrap thread pools with Spring's **`ContextSnapshotFactory` (`TaskDecorator`)** so worker threads keep the exact same `traceId` in logs!\n3. **Route All Spans Through an OpenTelemetry Collector**: Pods export traces locally -> Collector removes PII and routes all spans sharing a `traceId` to the same Collector node.\n4. **Apply Tail-Based Sampling Policies**: Wait briefly (`~30s`) until the trace finishes -> save `100%` of errors and slow traces (`> 1s`), and keep only `1–5%` of fast healthy `200 OK` calls.",
            whyItExists:
              "Random 1% head-sampling misses 99% of rare production failures when debugging complex asynchronous microservice architectures.",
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
              "• **Stateful Collector Scaling**: Tail-based sampling holds in-flight traces in collector RAM for ~15–30s and requires a two-tier OTel Collector gateway hashing spans by `traceId`.",
            followUpQuestions: [
              {
                "question": "How should a batch Kafka consumer trace 500 messages processed together without creating a messy 500-parent tree?",
                "answer": "Use OpenTelemetry **Span Links (`span.addLink(producerContext)`)** instead of direct parent-child ownership — letting the batch job have its own clean trace while remaining linked back to each producer trace!"
              },
              {
                "question": "Why does **Tail-Based Sampling** require stateful trace collector grouping (`load-balancing exporter`) compared to Head Sampling?",
                "answer": "Head sampling flips coins upfront (`1%`) blindly before knowing whether the request succeeds or errors 4 seconds later! Tail sampling must buffer ALL child spans belonging to one `trace_id` inside the SAME OTel collector pod cleanly via consistent `trace_id` hashing to keep 100% of slow & failing traces!"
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
              "Microservices depend on **3 Pillars working together**: **1. Metrics** (lightweight numbers like `requests/sec`, error %, `p99 latency` powering dashboards and PagerDuty alerts), **2. Distributed Traces** (flame graphs showing *which* microservice slowed down across 10 hops), and **3. Structured Logs** (searchable JSON details stamped with `[traceId]` showing the exact stack trace). Follow the **RED Method** (**Rate, Errors, Duration**) for every API dashboard.",
            mentalModel:
              "• Think of diagnosing a patient in an ER:\n  - **Metrics (Vital Signs Monitor)**: Beeps immediately when heart rate spikes (**tells you WHAT broke right now**).\n  - **Distributed Traces (X-Ray / CT Scan)**: Pinpoints the exact blocked artery across organs (**tells you WHERE inside 10 services it slowed down**).\n  - **Structured Logs (Detailed Lab Report)**: Prints the exact root-cause line of code (`NullPointerException` at line 84 with `traceId=4bf9` -> **tells you WHY it failed**).",
            whatItIs:
              "**How the 3 Pillars Work Together Step-by-Step During an Outage:**\n1. **Step 1 — Alert Fires via Metrics (Prometheus + Grafana)**: Track the **RED Method** on every service (**Rate** of RPS, **Errors** 5xx %, **Duration** p95/p99 latency). Alert triggers instantly when Checkout 5xx errors cross `2%`.\n2. **Step 2 — Pinpoint the Broken Service via Distributed Trace (Tempo / Jaeger)**: Click an exemplar slow trace from the Grafana chart -> waterfall view shows `API Gateway (5ms) -> Order (12ms) -> Inventory (4,200ms FAILED!)`.\n3. **Step 3 — Jump Straight to Logs by `traceId` (Loki / ELK / Datadog)**: Copy `traceId=4bf9` into centralized JSON logs -> reveals every pod's exact error message (`HikariPool connection timeout`) for that exact customer click in seconds!\n\n**Golden Logging Rule for Microservices:**\n• Emit **single-line structured JSON logs** containing `timestamp`, `service`, `traceId`, `spanId`, `orderId`, and `level` — multi-line plain text stack traces shatter inside centralized collectors unless JSON formatted!",
            whyItExists:
              "Logging only text lines can't easily alert on latency graphs; tracking only numbers can't tell you which customer ID failed on line 84. You need Metrics -> Traces -> Logs linked together.",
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
              "• **Cost Balance**: Emit Metrics on 100% of calls, sample Traces intelligently (`5%` or tail-based), and restrict detailed JSON Logs to warnings/errors (`never log full 10KB JSON bodies on happy GET 200s!`).",
            followUpQuestions: [
              {
                "question": "How do RED Metrics differ from USE Metrics cleanly?",
                "answer": "**RED** (**Rate, Errors, Duration**) measures user-facing request services (APIs/Queues). **USE** (**Utilization, Saturation, Errors**) measures underlying hardware resources (`CPU %`, `Hikari Connection Pool wait queue`, `Disk saturation`)!"
              },
              {
                "question": "Why prefer `p95 / p99` histograms (`Prometheus histogram_quantile`) over plain `AVG()` latency?",
                "answer": "If 99 calls take `10ms` and 1 call hangs `10 seconds`, average shows a calm `'109ms'` hiding severe timeouts—percentile buckets (`le=...`) expose tail spikes immediately!"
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
              "A **High-Cardinality Metric Bomb** crashes Prometheus/Datadog when developers accidentally add unbounded fields (`userId`, `orderId`, `rawUrl` with `/users/98123` instead of template `/users/{id}`) as **Metric Labels/Tags** — generating millions of distinct time-series in RAM! Put high-cardinality IDs (`userId`, `orderId`, `Correlation-Id`) strictly inside **Logs**, **Trace Span Attributes**, and **OpenTelemetry Baggage**, keeping Metric tags small and bounded (`status=200`, `tier=GOLD`).",
            mentalModel:
              "• Think of Prometheus metrics as dedicated folders inside a physical filing cabinet:\n  - Keeping folders per `endpoint + HTTP status` creates **20 folders** (tiny, instant).\n  - Putting a brand-new folder for every `orderId` or `customerEmail` creates **50 million folders** until the filing room collapses (**Prometheus OOM!**).",
            whatItIs:
              "**3 Strict Rules for Safe Metric Tags, Correlation IDs & Audit Trails:**\n1. **Step 1 — Keep Metric Label Cardinality Strictly Bounded (`< 50` values/tag)**:\n   - **Safe Metric Tags**: `method=POST`, `uri=/api/v1/orders/{id}`, `status=500`, `region=us-east`.\n   - **Dangerous Bomb Tags**: `userId`, `orderId`, `email`, `ipAddress`, dynamic query strings!\n2. **Step 2 — Use W3C `traceparent` + Business Correlation IDs Inside MDC Logs & Spans**:\n   - Stamp `correlationId` / `orderId` inside **SLF4J MDC** (`MDC.put(\"orderId\", id)`) and `Span.current().setAttribute(\"order.id\", id)` cleanly in `try/finally`.\n3. **Step 3 — Separate Operational Logs From Immutable Financial Audit Trails**:\n   - Operational logs rotate/expire every 14–30 days to save cost. Write compliance audit events (`Who changed permission/transferred funds when`) cleanly into an append-only topic/WORM S3 bucket!",
            whyItExists:
              "A single naive `meterRegistry.counter(\"orders\", \"user_id\", userId)` line in production regularly OOM-kills company Prometheus clusters and triggers surprise $50,000 Datadog custom-metric overage bills!",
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
              "• **Missing Correlation Between Threads**: Remember `MDC` uses `ThreadLocal` — without a `TaskDecorator` (`ContextSnapshotFactory`), logging inside `CompletableFuture.supplyAsync` drops `orderId` and `traceId`!",
            followUpQuestions: [
              {
                "question": "How can malicious 404 web scanners accidentally create a High-Cardinality bomb in Spring Boot Actuator metrics?",
                "answer": "If metrics label raw request URIs (`/wp-login.php`, `/random123`) instead of matched MVC controller patterns (`/api/orders/{id}`), bots probing 500,000 random URLs create 500,000 time-series! Spring Boot prevents this by using `UNKNOWN` / `/**` templates for unmatched 404 routes."
              },
              {
                "question": "Give a concrete example of High-Cardinality killing Prometheus/Datadog storage overnight.",
                "answer": "Adding `user_id`, `request_uuid`, or raw un-templated URL paths (`/orders/88192`) directly as Metric Labels generates millions of unique time series exhausting TSDB RAM! Always put unique IDs strictly inside **Logs / Traces**, never Metric Tags!"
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
              "Zero-downtime rollouts prevent dropped live requests and `HTTP 502` deploy errors. Choose **Rolling Update** for cheap gradual replacement, **Blue-Green** for instant traffic switch and fast rollback, or **Canary (`5% -> 100%`)** to verify metrics on a tiny user slice first. Critically, enable **Graceful Shutdown (`SIGTERM`)** + Kubernetes `preStop` wait so pods finish active HTTP/Kafka requests before stopping.",
            mentalModel:
              "• Never unplug a cashier's register while they are literally swiping someone's credit card (`SIGKILL -> HTTP 502`).\n• Instead: **1.** Put up a Closed sign (**LB deregister + `preStop` wait**), **2.** Finish checking out customers currently in line (**Graceful Shutdown `30s`**), **3.** Only then shut off the lights (**JVM Exit `0`**)!",
            whatItIs:
              "**3 Production Deployment Strategies:**\n**Rolling Update (Default K8s):**\n• Replaces old pods in small batches (`25%` at a time). Low extra server cost\n• Old and new versions run briefly together.\n• **Blue-Green Deployment**: Runs a complete parallel `v2 Green` environment, checks smoke tests, switches router traffic `100%` cleanly, and keeps `v1 Blue` warm briefly for instant rollback.\n• **Canary Deployment (Argo Rollouts / Istio / Flagger)**: Sends `5%` of real traffic to `v2`, watches p99 latency and error rates automatically, and promotes `25% -> 50% -> 100%` (or auto-aborts safely!).\n\n**5-Step Graceful Shutdown Sequence (No Dropped Requests):**\n1. **Step 1 — Remove Pod IP + Run `preStop` Wait (`5s`)**: Kubernetes sends `SIGTERM` AND updates Load Balancer endpoints asynchronously at the same time — `sleep 5` ensures `kube-proxy`/ALB stops routing new requests before Tomcat closes.\n2. **Step 2 — Stop Accepting New Connections**: Spring Boot (`server.shutdown: graceful`) immediately rejects brand-new sockets while keeping active requests alive.\n3. **Step 3 — Drain Active HTTP Requests & Kafka Consumers**: JVM waits up to `timeout-per-shutdown-phase` (e.g., `30s`) for in-flight checkouts and DB commits to finish cleanly.\n4. **Step 4 — Close DB & Redis Pools Safely**: Once active work finishes, `HikariDataSource` closes idle database sockets cleanly.\n5. **Step 5 — Exit Cleanly (`Code 0`)**: Must complete *before* Kubernetes `terminationGracePeriodSeconds` forces `SIGKILL`!",
            whyItExists:
              "Killing containers mid-request during deploys during peak hours causes immediate `HTTP 502 Bad Gateway` errors and interrupted database transactions.",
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
              "• **Mixed Version Database Rule**: During Rolling and Canary deployments, `v1` and `v2` hit the same database together — never rename or drop columns needed by `v1` in the same deploy!",
            followUpQuestions: [
              {
                "question": "Why can you STILL see brief HTTP 502 errors during deploy even when `server.shutdown: graceful` is enabled?",
                "answer": "Because Kubernetes removes a pod's IP from `kube-proxy` / Load Balancer routing rules *at the exact same time* as it sends `SIGTERM` — without a `5s` `preStop` sleep, Tomcat can stop listening 200ms *before* the Load Balancer finishes removing the pod IP!"
              },
              {
                "question": "What causes brief `502 Bad Gateway` errors during Rolling Updates if `preStop` sleep hooks aren't paired cleanly with Kubernetes endpoints?",
                "answer": "Kubernetes deletes the Pod IP from `kube-proxy`/ALB targets *asynchronously in parallel* with sending `SIGTERM`—without a `5–10s preStop: sleep 5` grace pause before Tomcat drains requests, in-flight LB traffic hits an already-closing socket!"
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
              "Kubernetes runs three probes in strict lifecycle order: **1. Startup Probe** shields slow-starting apps from premature kills during boot; **2. Readiness Probe** (`/actuator/health/readiness`) pauses sending user traffic temporarily if Postgres/Redis drops (`without killing the pod`); **3. Liveness Probe** (`/actuator/health/liveness`) **restarts the container** if the JVM deadlocks internally. **Never include external database checks inside Liveness**, or a 5-second Postgres hiccup puts every pod into an infinite CrashLoopBackOff storm!",
            mentalModel:
              "• **Startup Probe**: Waiting politely while a restaurant unlocks doors and warms up the kitchen ovens.\n• **Readiness Probe**: Flipping the door sign to Back in 5 Minutes when your espresso machine blinks (`stops new customers temporarily without burning down the store!`).\n• **Liveness Probe**: Emergency defibrillator to restart the shop (`use ONLY if the app itself is completely frozen/deadlocked internally!`).",
            whatItIs:
              "**Step-by-Step Probe Lifecycle Inside Kubernetes:**\n1. **Step 1 — Startup Probe Guards Boot**: Runs repeatedly while Spring/Flyway initializes. Until Startup passes, Readiness and Liveness stay **paused** so slow JVM boots aren't killed prematurely.\n2. **Step 2 — Readiness Probe Gates User Traffic (`/actuator/health/readiness`)**:\n  - Put external dependency checks (**PostgreSQL, Redis, Kafka**) here! If Readiness fails (`503`), Kubernetes removes the pod from the Load Balancer without killing it\n  - Once Postgres recovers, traffic automatically resumes.\n3. **Step 3 — Liveness Probe Detects Internal Freeze (`/actuator/health/liveness`)**: Checks **only** whether the JVM process itself is alive and responsive (`LivenessState`). If Liveness fails repeatedly, Kubernetes **`SIGKILL` restarts the entire container**.\n\n**The #1 Production Outage Trap (DB Check in Liveness):**\n• If your Postgres primary restarts for 5 seconds and 50 app pods include Postgres in Liveness, all 50 pods fail Liveness simultaneously, get killed by Kubernetes, and enter a massive `CrashLoopBackOff` startup storm — crushing the recovering DB even harder!",
            whyItExists:
              "Separating whether I can serve traffic right now (`Readiness`) from whether my process is deadlocked (`Liveness`) stops minor dependency blips from wiping out whole clusters.",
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
              "• **Don't Ping Slow External APIs in Readiness**: If downstream `Stripe` slows down and your Readiness probe takes `4s` per pod check, you risk hiding pods even for unrelated healthy endpoints — keep Readiness focused on your own critical backing stores.",
            followUpQuestions: [
              {
                "question": "How does Spring Boot mark `ReadinessState = REFUSING_TRAFFIC` during Graceful Shutdown?",
                "answer": "When Spring receives `SIGTERM`, it automatically flips `AvailabilityChangeEvent` to `REFUSING_TRAFFIC` immediately, making `/actuator/health/readiness` return `503` while finishing active in-flight calls!"
              },
              {
                "question": "What happens if an aggressive Liveness Probe timeout (`1s`) fires under a brief JVM GC pause?",
                "answer": "Kubernetes thinks the healthy pod is deadlocked, kills it (`CrashLoopBackOff`), shifting traffic load onto surviving pods and triggering cascading fleet-wide OOM/CPU death—keep Liveness trivial (`process alive only!`) and put DB checks strictly in **Readiness**!"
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
              "Avoid the **Inverted Ice-Cream Cone anti-pattern** (relying on slow, flaky all-services staging End-to-End tests). Follow the modern **Microservices Testing Pyramid**: **1. Fast Unit Tests** (`70%` — test domain rules in milliseconds), **2. Service Integration Tests with Testcontainers + WireMock** (`20%` — real Postgres, Kafka & mocked HTTP partners inside Docker), **3. Consumer-Driven Contract Tests (`Pact`)** (`8%` — verify boundaries fast cleanly), and **4. Minimal Critical-Path Smoke Tests (`2%`)**.",
            mentalModel:
              "• Think of building a commercial airplane:\n  - You stress-test wing rivets (`Unit Tests`), test jet engines inside real test stands (`Testcontainers`), verify plug dimensions match suppliers (`Contract Tests`), and run only a handful of full test flights (`Minimal E2E`) rather than trying to crash-test the entire airline just to check one lightbulb!",
            whatItIs:
              "**The 4 Layers of a Fast Reliable Microservices Testing Strategy:**\n1. **Layer 1 — Domain Unit Tests (`Milliseconds`)**: Zero Spring Boot startup, zero Docker — verify pricing discounts, Sagas state logic, and mappers purely with JUnit 5 + Mockito.\n2. **Layer 2 — In-Service Integration Tests (`Testcontainers + WireMock`)**: Spin up **real ephemeral PostgreSQL, Redis & Kafka Docker containers** cleanly inside CI while mocking *external partner HTTP APIs* with WireMock/Toxiproxy — catches real SQL/Liquibase/Jackson bugs without H2 incompatibilities!\n3. **Layer 3 — Consumer-Driven Contract Tests (`Pact / Spring Cloud Contract`)**: Verify REST/Kafka shapes against every consumer/provider independently in seconds.\n4. **Layer 4 — Lean E2E + Production Synthetic Canaries (`2%`)**: Keep strictly 3–5 vital happy-path checks (`Signup -> Browse -> Pay`) plus safe hourly canary checks in production.",
            whyItExists:
              "Spinning up 30 live microservices together in CI takes 45 minutes, flakes unpredictably, and breaks every team's merge queue.",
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
              "• **CI Docker Runner Speed**: Testcontainers needs Docker/Podman running on CI runners and can add `10–30s` cold pull time unless images are cached and containers declared `static` per test suite (`shared across classes`).",
            followUpQuestions: [
              {
                "question": "Why do senior engineers say Never mock what you don't own directly — or test HTTP integrations with WireMock instead of unit-mocking RestClient?",
                "answer": "Unit-mocking Java HTTP client internals verifies only your own assumptions! Running a real lightweight **WireMock** stub lets Jackson deserialization, headers, HTTP status handling, timeouts, and Resilience4j retries execute authentically over loopback localhost."
              },
              {
                "question": "How do Testcontainers (`Docker Postgres / Kafka in JUnit`) close the dangerous H2 in-memory testing lie?",
                "answer": "H2 ignores PostgreSQL `JSONB`, `FOR UPDATE SKIP LOCKED`, and window-frame quirks cleanly—Testcontainers boots genuine lightweight Postgres/Kafka containers ephemerally in CI catching real SQL & migration bugs pre-merge!"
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
              "**Deployment** is pushing compiled containers onto servers; **Release** is letting real customers use the feature! Wrapping unfinished work in **Feature Flags** (`LaunchDarkly`, `Unleash`, `FF4J`) lets teams merge code continuously onto `main` (**Trunk-Based Development**, ending painful long-lived merge-conflict branches), **Dark-Launch** silent shadow reads to verify performance at scale, and flip features ON (`1% -> 10% -> 100%`) or **OFF in `< 1 second`** with zero rollback redeploy!",
            mentalModel:
              "• Think of building a new coffee bar inside an existing store:\n  - Construction finishes cleanly during the week behind a neat curtain (**Deployment**).\n  - On Friday, you test making coffees quietly for staff (**Dark Launch / Internal Beta**), then slowly open the curtain (**Release `5% -> 100%`**) — and if a grinder jams, just pull the curtain shut in 1 second without tearing down the shop (**Instant Kill Switch**).",
            whatItIs:
              "**4 High-Value Microservice Feature Flag Patterns:**\n1. **Step 1 — Merge Daily via Trunk-Based Branches (`Branch by Abstraction`)**: Put new code paths (`NewPricingEngineV2`) behind a boolean flag (`if (flags.isEnabled(\"v2-pricing\", userId))`) so incomplete features sit safely dark in production until ready.\n2. **Step 2 — Dark Launch & Shadow Testing**: Run `v2` silently in the background alongside `v1` for 100% real traffic, compare outputs & log parity differences without showing `v2` results to customers yet.\n3. **Step 3 — Targeted Canary Cohort Rollout**: Enable flags strictly for internal employees -> `5%` US Beta users -> `100%` globally (`OpenFeature` standard API).\n4. **Step 4 — Circuit/Emergency Kill Switches**: Disable expensive features (`ai-search-summary`) dynamically during Black Friday spikes to shed CPU cleanly in milliseconds!",
            whyItExists:
              "Long-lived Git feature branches (`3 weeks isolated`) explode into broken merge conflicts, while broken production features normally take 15+ minutes to roll back via CI/CD.",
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
              "• **Flag Debt Explosion (Knight Capital Lesson!)**: Stale, forgotten feature flags eventually break production when an old flag ID is accidentally flipped! Enforce strict expiration dates and delete every rollout flag once 100% stable.",
            followUpQuestions: [
              {
                "question": "How do you avoid network overhead if every microservice API evaluates 5 feature flags per request?",
                "answer": "Production flag platforms (`LaunchDarkly`, `Unleash`, `Split`) use **Streaming SSE + Local In-Memory Evaluation** inside your pod! Your Java code reads rules straight out of JVM RAM in microseconds while a single background connection receives flag changes instantly."
              },
              {
                "question": "How do you avoid `'Feature Flag Tech Debt Spaghetti'` lingering years after launches?",
                "answer": "Attach expiration owners and CI stale-flag alerts onto every feature toggle, deleting dead `if/else` release branches strictly cleanly within 14 days of reaching 100% rollout."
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
              "Running all pods inside one AWS region (`us-east-1`) risks total company downtime during cloud outages. **Active-Passive** runs live traffic in Region A while syncing snapshots/DB replicas quietly to standby Region B (`cheaper & strongly consistent, slower minutes failover`). **Active-Active** serves live read/write traffic from multiple regions simultaneously (`sub-50ms local global latency & instant DNS failover`, at high cost + cross-region data conflict complexity). Always define explicit **`RTO`** (recovery time) and **`RPO`** (acceptable data loss).",
            mentalModel:
              "• **RTO (`Recovery Time Objective`)**: How long customers wait before the store reopens (`e.g. max 5 minutes`).\n• **RPO (`Recovery Point Objective`)**: How many minutes of recent orders can be lost in a disaster (`e.g. max 10 seconds`, or `0` for banking).\n• **Active-Passive**: A standby backup generator kept fueled next door.\n• **Active-Active**: Two open branches running side-by-side simultaneously around the globe.",
            whatItIs:
              "**Step-by-Step Multi-Region Architecture Decision:**\n1. **Step 1 — Start With Multi-AZ Inside ONE Region First**: Deploying across 3 isolated **Availability Zones** (`us-east-1a/b/c`) protects against hardware/power failures cleanly with `< 2ms` synchronous DB replication!\n2. **Step 2 — Pick Multi-Region Mode by Business Criticality**:\n   - **Backup & Restore (`RTO hours`)**: Cheapest — cold Terraform scripts + nightly S3 backups.\n**Warm Standby / Active-Passive (`RTO minutes`):**\n• Small Region B cluster stays running with asynchronous Postgres read-replica syncing\n• Promote Replica -> Primary on Region A disaster.\n   - **Active-Active Multi-Region (`RTO seconds, Global Speed`)**: Geo-DNS / Anycast sends EU users to Frankfurt and US users to Virginia (`local writes + CRDTs / CockroachDB / Spanner / Home-Region pinning`)!\n3. **Step 3 — Pin Users to Home Regions or Partition Writes Cleanly**: Avoid dual-write cross-ocean conflicts by pinning each customer account cleanly (`EU Tenant DB in Frankfurt`, `US Tenant DB in Virginia`)!",
            whyItExists:
              "Regional DNS, power, or cloud provider failures happen every year; without planned multi-region failover drills, standby replicas fail silently due to drift.",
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
              "• **Split-Brain & Physics Limits**: You cannot beat the speed of light (~70ms NY <-> London) — cross-ocean Active-Active synchronous quorum slows writes visibly unless users are pinned per region or use asynchronous conflict resolution.",
            followUpQuestions: [
              {
                "question": "Why can an untested Active-Passive failover region secretly fail when you actually trigger failover during an outage?",
                "answer": "Because **Configuration Drift**, missing IAM firewall rules, un-warmed Hikari/JVM caches, or smaller standby database instance sizes (`db.t3.small` vs `db.r6g.4xlarge`) crash under full redirected production load! Only scheduled live failover tests uncover those silent gaps."
              },
              {
                "question": "What breaks naive Multi-Region Active-Active databases when identical user records update concurrently across Virginia and Frankfurt?",
                "answer": "Network speed-of-light (`~70–100ms` RTT) causes Last-Write-Wins (`LWW`) silent lost updates or write conflicts unless writes are home-region pinned (`Geo-partitioning per user`) or resolved via CRDTs/consensus!"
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
              "**Progressive Delivery** automates Canary deployments cleanly using live telemetry instead of crossing your fingers after hitting Deploy. With **Argo Rollouts / Flagger**, Kubernetes shifts `5%` of live traffic to `v2`, queries **Prometheus metrics** (`error rate`, `p99 latency`) every minute automatically, promotes smoothly (`5% -> 25% -> 50% -> 100%`) if healthy, and **auto-rolls back in seconds** if `v2` breaks anything. Prevent **Configuration Drift** cleanly via **GitOps (ArgoCD / Flux)** so nobody ever runs ad-hoc `kubectl edit` manually in Prod!",
            mentalModel:
              "• **Traditional CI/CD**: Pushing a brand-new car model out to 100% of highways simultaneously and waiting for phone calls (**Manual Rollback**).\n• **GitOps + Progressive Delivery**: Putting 5 test cars on the road with live dashcam sensors (**Prometheus Analysis**); if engine temperature spikes even 1 degree, autopilot immediately pulls those 5 cars back into the garage in seconds while keeping 95% untouched!",
            whatItIs:
              "**4-Step GitOps + Automated Canary Progressive Delivery Loop:**\n1. **Step 1 — Git Is the Single Source of Truth (Stops Config Drift)**: Developers never run `kubectl apply` or edit prod YAML by hand (`Configuration Drift`). GitOps agent **ArgoCD / Flux** continuously reconciles Kubernetes clusters against signed Git manifests.\n2. **Step 2 — Launch Small Canary (`5%` Traffic Weight)**: Argo Rollouts spins up minimal `v2` pods and instructs Ingress/Istio to send strictly `5%` of live traffic to `v2`.\n3. **Step 3 — Continuous Automated Metric Analysis (`AnalysisTemplate`)**: Every 60s, Argo queries Prometheus comparing `v2` vs baseline `v1` (`http_5xx_rate < 1%` and `p99 < 400ms`).\n4. **Step 4 — Auto-Promote OR Instant Auto-Rollback**: If metrics pass across 5 windows, weight climbs to `25% -> 50% -> 100%`. The instant metrics fail, traffic drops straight back to `0%` on `v2` with PagerDuty alert!",
            whyItExists:
              "Human operators rarely catch a subtle `0.8%` checkout spike within 60 seconds during a Friday rollout; manual config edits across Staging vs Prod cause bizarre environment-only failures.",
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
              "• **Metric Volume Requirements**: Canary Prometheus checks need sufficient traffic at `5%` (`> 20–50 req/min`) to compute meaningful percentages — low-volume internal admin services should use synthetic Canary traffic + readiness tests instead.",
            followUpQuestions: [
              {
                "question": "What is Configuration Drift in Kubernetes microservices and how does GitOps solve it?",
                "answer": "**Configuration Drift** happens when someone manually edits a memory limit or env variable directly in Prod via `kubectl edit` during an incident and forgets to update Git — later causing random crashes when redeployed! **GitOps (ArgoCD/Flux)** watches Git continuously and blocks/reverts manual drift automatically."
              },
              {
                "question": "What makes Canary Automated Rollback triggers reliable without flapping on 1 transient error spike?",
                "answer": "Configure multi-window Prometheus analysis in Argo Rollouts (`consecutive failures >= 2` across minimum volume thresholds comparing Canary vs Baseline error rate & p99 latency side by side!)."
              }
            ],
            usedInProduction:
              "Intuit (creators of ArgoCD/Argo Rollouts), Spotify, Airbnb, and cloud-native CNCF platforms worldwide.",
            relatedTopics: ["Zero-Downtime Deployments", "Externalized Config & Secrets", "Feature Flags"]
          }
        }
      ]
    }
  ]
};
