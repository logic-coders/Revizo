import { Category } from "@/types";

export const springBootActuatorTestingCategory: Category = {
  id: "sb-actuator-testing",
  title: "Actuator, Testing & Cloud-Native",
  icon: "📊",
  subTopics: [
    {
      id: "actuator-metrics-observability",
      title: "Actuator, Metrics & Troubleshooting",
      questions: [
        {
          id: "sb-actuator-overview",
          question: "What is Spring Boot Actuator and what are its key production endpoints?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Boot Actuator adds production-ready monitoring endpoints such as `/actuator/health`, `/actuator/metrics`, `/actuator/prometheus`, and `/actuator/loggers`. For safety, only `/actuator/health` is exposed over HTTP by default.",
            mentalModel: "Think of a car dashboard:\n• Your REST controllers are the engine driving customer features.\n• **Actuator** is the instrument cluster showing engine health (`/health`), RPM and memory (`/prometheus`), and live diagnostics (`/loggers`) without opening the hood.",
            whatItIs: "Adding `spring-boot-starter-actuator` gives every service standardized operations endpoints:\n1. **`/actuator/health`**: Reports `UP` (`200`) or `DOWN` (`503`) by checking database, Redis, Kafka, and disk status.\n2. **`/actuator/prometheus`**: Exposes Micrometer metrics (JVM GC, HikariCP pool usage, HTTP p95/p99 latency) in Prometheus scrape format.\n3. **`/actuator/metrics`**: Lets you query individual metric names and tags over JSON.\n4. **`/actuator/info`**: Displays build version, Git commit hash, and branch metadata.\n5. **`/actuator/loggers`**: Changes package log levels (`INFO` -> `DEBUG`) in memory without restarting the JVM.\n6. **`/actuator/conditions`**: Shows exactly why every auto-configuration class matched or was skipped.\n\n**Concrete Example:**\nOn port `8081`, Kubernetes hits `GET :8081/actuator/health/readiness` every 5 seconds while Prometheus scrapes `GET :8081/actuator/prometheus` every 15 seconds.",
            whyItExists: "Without Actuator, every team builds inconsistent `/ping` endpoints and lacks standardized visibility into JVM memory, connection pools, and HTTP error rates during production incidents.",
            comparisonTable: {
              title: "Key Spring Boot Actuator Endpoints",
              headers: ["Endpoint", "Purpose", "Expose Publicly?"],
              rows: [
                ["`/actuator/health`", "K8s readiness/liveness & DB status", "✅ Yes (hide `show-details` from public)"],
                ["`/actuator/prometheus`", "Metrics scrape for Prometheus/Grafana", "Internal port `8081` only"],
                ["`/actuator/loggers`", "Live log-level switching (`DEBUG`/`INFO`)", "🔒 Internal port + Admin auth only"],
                ["`/actuator/env` & `/heapdump`", "Config properties & full memory snapshot", "🔒 Strictly locked / Admin only"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml — Safe Production Actuator Setup\nmanagement:\n  server:\n    port: 8081 # Separate internal management port (blocked from public ingress!)\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics,prometheus,loggers\n  endpoint:\n    health:\n      probes:\n        enabled: true # Enables /health/liveness & /health/readiness for K8s",
              explanation: "Binding Actuator to `management.server.port: 8081` lets Kubernetes and Prometheus query probes internally while blocking public internet ingress."
            },
            tradeoffs: "**Advantages:**\n• Zero-boilerplate health probes, JVM metrics, and live operational diagnostics.\n• Clean port isolation keeps public API traffic separate from management traffic.\n\n**Limitations & Pitfalls:**\n• Never set `management.endpoints.web.exposure.include=*` on a public port—`/heapdump` downloads full JVM RAM (secrets and PII) and `/env` exposes configuration keys.",
            followUpQuestions: [
              {
                "question": "How does Actuator hide secret values in /actuator/env?",
                "answer": "In Spring Boot 3, Actuator masks every property value in `/env` and `/configprops` by default (`show-values: never`) unless you explicitly grant authorized access."
              },
              {
                "question": "Why expose `/actuator/health` publicly on load balancers while isolating `/actuator/env`, `/heapdump`, and `/mappings` strictly to internal management ports?",
                "answer": "`/actuator/env` leaks configuration structure and `/heapdump` exposes live customer PII, database passwords, and JWT secrets in RAM. Isolating management endpoints on `management.server.port=8081` plus RBAC prevents public internet exposure."
              }
            ],
            importantTakeaways: [
              "Only `/health` is exposed over HTTP by default; explicitly allow only safe endpoints like `health,info,metrics,prometheus`.",
              "Isolate Actuator on an internal port (`management.server.port=8081`) blocked from public ingress.",
              "Never expose `/heapdump` or `/env` publicly."
            ],
            usedInProduction: "Installed across production Kubernetes Spring Boot workloads to power Prometheus/Grafana alerts and Kubernetes probes.",
            relatedTopics: ["sb-secure-actuator-endpoints", "sb-custom-health-indicator", "sb-micrometer-prometheus"]
          }
        },
        {
          id: "sb-custom-health-indicator",
          question: "How do you implement a custom HealthIndicator in Spring Boot for external dependencies?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Implement the `HealthIndicator` interface on a `@Component` bean and override `health()`. Return `Health.up()` when a dependency responds, or `Health.down()` with error details when it fails, and Spring Boot aggregates it into `/actuator/health`.",
            mentalModel: "Think of a pilot's pre-flight checklist:\n• Spring Boot automatically checks built-in gauges like PostgreSQL, Redis, and disk space.\n• A custom **`HealthIndicator`** adds your own gauge (for example, whether Stripe is reachable)—if a required gauge turns red, `/actuator/health` reports `DOWN` (`503`).",
            whatItIs: "Custom `HealthIndicator` beans plug directly into Actuator's health aggregator:\n1. **Auto-Aggregation**: Spring Boot collects all `HealthIndicator` beans (including built-in `DataSource`, `Redis`, and `DiskSpace` indicators) and returns `200 UP` only if every component in the probe group is `UP`.\n2. **Bean Naming**: Naming `@Component(\"paymentGateway\")` publishes its status under `components.paymentGateway` in `/actuator/health`.\n3. **Readiness vs Liveness Rule**: Wire external dependency checks strictly into the **Readiness** group (`readiness`) and never into **Liveness** (`liveness`), otherwise a 10-second Stripe outage causes Kubernetes to restart every pod.\n\n**Concrete Example:**\n`PaymentGatewayHealthIndicator` sends a fast `GET /health` ping with a 1.5-second timeout. If Stripe times out, `/actuator/health/readiness` returns `503` so Kubernetes stops routing new checkout traffic to that pod until Stripe recovers.",
            whyItExists: "Built-in indicators only verify infrastructure like JDBC and Redis. Without custom health indicators, a pod that cannot reach a critical payment gateway or partner API keeps receiving live traffic and failing user requests.",
            flowDiagram: {
              title: "How Custom HealthIndicator Protects Traffic Routing",
              subtitle: "Aggregating built-in + custom dependency health checks",
              steps: [
                { step: 1, title: "Kubernetes Polls GET /actuator/health/readiness", desc: "Triggered every 5–10 seconds", icon: "💓" },
                { step: 2, title: "Spring Runs DataSource + Custom HealthIndicators", desc: "Short 1–2s ping to Stripe / internal partner API", icon: "🔍", highlight: true }
              ],
              branches: {
                condition: "Did All Required HealthIndicators Return UP?",
                options: [
                  {
                    label: "All Dependencies UP",
                    badgeText: "✓ 200 UP (RECEIVE TRAFFIC)",
                    description: "Pod remains healthy in Service endpoints",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Returns HTTP 200 {\"status\": \"UP\"}", desc: "Load balancer routes live traffic to pod", icon: "🟢" }
                    ]
                  },
                  {
                    label: "Critical Dependency DOWN",
                    badgeText: "⚠️ 503 OUT_OF_SERVICE",
                    description: "Stops traffic WITHOUT killing the pod",
                    color: "amber",
                    steps: [
                      { step: "3b", title: "Returns HTTP 503 {\"status\": \"DOWN\"}", desc: "K8s removes pod from rotation until dependency recovers", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Component(\"paymentGateway\")\npublic class PaymentGatewayHealthIndicator implements HealthIndicator {\n    private final RestClient client;\n\n    public PaymentGatewayHealthIndicator(RestClient.Builder builder) {\n        this.client = builder.baseUrl(\"https://api.stripe.com\").build();\n    }\n\n    @Override\n    public Health health() {\n        try {\n            client.get().uri(\"/health\").retrieve().toBodilessEntity();\n            return Health.up().withDetail(\"provider\", \"Stripe\").build();\n        } catch (Exception ex) {\n            return Health.down().withDetail(\"error\", ex.getMessage()).build();\n        }\n    }\n}",
              explanation: "Enforce a short timeout (under 2 seconds) or cache the check briefly so a hanging external API never stalls Kubernetes probe threads."
            },
            tradeoffs: "**Advantages:**\n• Integrates custom downstream checks cleanly into standard `/actuator/health/readiness` routing.\n• Surfaces exact failing component details to authorized ops dashboards.\n\n**Limitations & Pitfalls:**\n• Calling an external third-party API on every 5-second Kubernetes probe adds extra outbound traffic and latency.\n• Putting an external check in `liveness` instead of `readiness` triggers cascading pod restarts during brief partner outages.",
            followUpQuestions: [
              {
                "question": "What should you implement for WebFlux reactive applications?",
                "answer": "Implement `ReactiveHealthIndicator` returning `Mono<Health>` so health checks stay non-blocking and never stall Netty's event loop."
              },
              {
                "question": "How does a slow external `HealthIndicator` accidentally crash your whole Kubernetes service if queried directly by Liveness Probes?",
                "answer": "Liveness probes run with tight 1–3 second timeouts. If Redis or a third-party API pauses during failover and causes `/health/liveness` to fail or time out, Kubernetes kills and restarts all healthy pods into `CrashLoopBackOff`. Wire external checks strictly to the `readiness` group."
              }
            ],
            importantTakeaways: [
              "Implement `HealthIndicator` (or `ReactiveHealthIndicator` for WebFlux) to track custom dependencies.",
              "Include external dependency indicators only in `readiness`, never in `liveness`.",
              "Always set short timeouts (<2s) or brief caching inside external health checks."
            ],
            usedInProduction: "Used in payment gateways, shipping adapters, and cloud integration services to surface dependency health cleanly to Ops dashboards and load balancers.",
            relatedTopics: ["sb-actuator-overview", "sb-kubernetes-probes"]
          }
        },
        {
          id: "sb-micrometer-prometheus",
          question: "How do you record custom application metrics in Spring Boot using Micrometer (Counters, Gauges, Timers)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `micrometer-registry-prometheus` and inject `MeterRegistry`. Use a `Counter` for cumulative totals, a `Gauge` for current values that rise and fall, and a `Timer` to measure execution latency percentiles like p95 and p99.",
            mentalModel: "Think of a car instrument panel:\n• **`Counter`**: The odometer—total miles driven, which only goes up.\n• **`Gauge`**: The speedometer or fuel tank—goes up and down right now.\n• **`Timer`**: A lap stopwatch—counts how many laps ran plus the p95 and p99 lap times.",
            whatItIs: "Micrometer acts as a vendor-neutral facade (like SLF4J for metrics) exporting data to `/actuator/prometheus`:\n1. **`Counter`**: Tracks monotonically increasing events (`orders.completed`), resetting only when the pod restarts.\n2. **`Gauge`**: Measures an instantaneous value that fluctuates up and down (active WebSocket sessions, queue depth, HikariCP active connections).\n3. **`Timer`**: Records both invocation count and duration histograms (`p50`, `p95`, `p99`), which is essential for tracking SLA tail latencies.\n\n**Concrete Example:**\n`CheckoutMetrics` creates a `Counter` named `orders.completed` with tag `channel=web` and a `Timer` named `orders.checkout.duration` publishing 0.95 and 0.99 percentiles for Grafana.",
            whyItExists: "Application logs explain why a single request failed, but they cannot easily trigger automated alerts when 5xx error rates cross 2% or p99 checkout latency spikes above 800ms across 20 pods.",
            comparisonTable: {
              title: "Micrometer Counter vs Gauge vs Timer",
              headers: ["Metric Type", "Behavior", "Example Use Case"],
              rows: [
                ["**`Counter`**", "Only goes up (`+1`)", "Orders placed, payment failures, login attempts"],
                ["**`Gauge`**", "Goes up & down dynamically", "Active WebSocket users, cache item count, queue depth"],
                ["**`Timer`**", "Count + Duration + Percentiles", "Checkout latency (p95, p99), DB query time"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class CheckoutMetrics {\n    private final Counter successCounter;\n    private final Timer checkoutTimer;\n\n    public CheckoutMetrics(MeterRegistry registry) {\n        this.successCounter = Counter.builder(\"orders.completed\")\n            .tag(\"channel\", \"web\") // Low cardinality tag ONLY!\n            .register(registry);\n\n        this.checkoutTimer = Timer.builder(\"orders.checkout.duration\")\n            .publishPercentiles(0.5, 0.95, 0.99)\n            .register(registry);\n    }\n\n    public void track(Runnable action) {\n        checkoutTimer.record(action);\n        successCounter.increment();\n    }\n}",
              explanation: "Calling `publishPercentiles(0.5, 0.95, 0.99)` (or `publishPercentileHistogram()`) gives accurate tail-latency graphs in Grafana instead of misleading simple averages."
            },
            tradeoffs: "**Advantages:**\n• Vendor-neutral instrumentation exports to Prometheus, Datadog, or CloudWatch without rewriting code.\n• Built-in timers and histograms make SLA latency alerting straightforward.\n\n**Limitations & Pitfalls:**\n• **High-cardinality bomb**: Never put unbounded values like `userId`, `orderId`, or raw URL paths (`/users/12345`) into `.tag(...)`. Every unique tag combination allocates a permanent time-series in Prometheus memory and can crash your monitoring server.",
            followUpQuestions: [
              {
                "question": "How do you avoid high-cardinality metrics explosion in Micrometer?",
                "answer": "Restrict metric tags to small, bounded sets like `status=200|500`, `region=us-east`, or `tier=pro`. Keep unique identifiers like `userId` and `orderId` inside logs (`MDC`) and distributed traces instead."
              },
              {
                "question": "Why avoid concatenating user IDs (`\"api.calls.\" + userId`) into Micrometer metric names or `.tag(\"userId\", id)`?",
                "answer": "Unbounded user ID tags create millions of separate time-series entries in Prometheus TSDB, exhausting memory overnight. Keep Micrometer tags strictly low-cardinality (`status`, `channel`, `endpoint`)."
              }
            ],
            importantTakeaways: [
              "`Counter` only increases; `Gauge` goes up and down; `Timer` tracks count plus latency percentiles.",
              "Export metrics to Prometheus via `micrometer-registry-prometheus` at `/actuator/prometheus`.",
              "Never put unbounded IDs (`userId`, `orderId`) into Micrometer metric names or tags."
            ],
            usedInProduction: "Powers Grafana SLA dashboards and automated PagerDuty error-budget alerts across Kubernetes microservice clusters.",
            relatedTopics: ["sb-actuator-overview", "sb-distributed-tracing-micrometer", "sb-hikaricp-connection-pool"]
          }
        },
        {
          id: "sb-dynamic-logging-actuator",
          question: "How do you change logging levels dynamically in production using /actuator/loggers without restarting the application?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Send a `POST /actuator/loggers/{packageName}` request with JSON `{\"configuredLevel\": \"DEBUG\"}`. Spring Boot updates Logback or Log4j2 in memory immediately so you can capture diagnostics and revert back to `null` with zero pod restarts.",
            mentalModel: "Think of turning up the volume on a live radio:\n• Instead of shutting off the whole stereo and rewiring it (redeploying pods), you briefly turn the knob up to `DEBUG` for five minutes to hear one package clearly, then turn it back down to `INFO`.",
            whatItIs: "Actuator's `loggers` endpoint modifies `LoggingSystem` levels at runtime in three quick steps:\n1. **Inspect Current Level**: Send `GET /actuator/loggers/com.revizo.payment` to view both `configuredLevel` and `effectiveLevel`.\n2. **Enable `DEBUG` Live**: `POST` `{\"configuredLevel\": \"DEBUG\"}` to trace SQL bindings or HTTP debug output on the running pod.\n3. **Revert Safely**: `POST` `{\"configuredLevel\": null}` to clear the override and restore the inherited default level so logs do not flood disk or billing quotas.\n\n**Concrete Incident Trace:**\nAt 2 AM, `PaymentService` begins failing with vague gateway errors. You hit `POST :8081/actuator/loggers/com.revizo.payment` with `{\"configuredLevel\": \"DEBUG\"}`, inspect the request payload in logs within 30 seconds, and immediately reset it back to `null`.",
            whyItExists: "Keeping `DEBUG` logging enabled permanently fills log storage and adds I/O latency, while restarting a pod with an updated config clears live reproduction state and misses intermittent bugs.",
            codeDemo: {
              language: "bash",
              code: "# 1. Check current log level for your payment package\ncurl http://localhost:8081/actuator/loggers/com.revizo.payment\n\n# 2. Switch to DEBUG dynamically on running pod (ZERO restart!)\ncurl -X POST http://localhost:8081/actuator/loggers/com.revizo.payment \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"configuredLevel\": \"DEBUG\"}'\n\n# 3. Reset back to default inherited level when done:\ncurl -X POST http://localhost:8081/actuator/loggers/com.revizo.payment \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"configuredLevel\": null}'",
              explanation: "Send requests to the internal management port (`8081`) behind admin authorization, and always reset `configuredLevel` back to `null` once debugging finishes."
            },
            tradeoffs: "**Advantages:**\n• Instant diagnostic visibility with zero downtime or JVM restarts.\n• Scoped down to an exact class or package so unrelated logs stay quiet.\n\n**Limitations & Pitfalls:**\n• Changes live strictly inside the targeted pod's RAM—if Kubernetes restarts the pod or scales up a new replica, new pods revert to `application.yml` defaults.\n• Leaving `DEBUG` enabled too long can overwhelm log ingestion pipelines.",
            followUpQuestions: [
              {
                "question": "How do you secure /actuator/loggers in production?",
                "answer": "Bind Actuator to an internal management port (`8081`) blocked from public ingress and restrict `EndpointRequest.to(\"loggers\").hasRole(\"ADMIN\")` in Spring Security."
              },
              {
                "question": "Are dynamic `/actuator/loggers` changes persisted across Kubernetes pod restarts or cluster-wide?",
                "answer": "No—they apply only in memory on the single pod that handled the HTTP `POST` and vanish on restart. For cluster-wide dynamic logging, broadcast changes via Spring Cloud Bus or use centralized config management."
              }
            ],
            importantTakeaways: [
              "`POST /actuator/loggers/{pkg}` with `{\"configuredLevel\": \"DEBUG\"}` switches log levels live.",
              "Send `{\"configuredLevel\": null}` afterward to restore the inherited default.",
              "Changes affect only that pod's memory and require internal port + admin security."
            ],
            usedInProduction: "Standard SRE triage step during P1 incidents to inspect SQL bindings or third-party HTTP debug logs briefly without dropping user sessions.",
            relatedTopics: ["sb-actuator-overview", "sb-secure-actuator-endpoints"]
          }
        },
        {
          id: "sb-graceful-shutdown",
          question: "How does Graceful Shutdown work in Spring Boot and why is it essential for zero-downtime deployments in Kubernetes?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Enable `server.shutdown=graceful` and set `spring.lifecycle.timeout-per-shutdown-phase=30s`. On `SIGTERM`, embedded Tomcat stops accepting new requests while allowing active in-flight requests to finish before closing HikariCP and exiting.",
            mentalModel: "Think of closing a restaurant at 10 PM:\n• **Abrupt kill**: Flipping the main power breaker at 10:00 while guests are still eating—orders fail mid-bite (`502 Bad Gateway`).\n• **Graceful shutdown**: Lock the front door (`reject new requests`), let seated guests finish their meal (`30s` grace window), then shut down the kitchen (`HikariCP` and `Kafka`) cleanly.",
            whatItIs: "Zero-downtime Kubernetes rolling deployments require coordination between Kubernetes and Spring Boot:\n1. **Pod Marked Terminating**: Kubernetes removes the pod IP from Service endpoints and sends `SIGTERM` asynchronously.\n2. **`preStop` Propagation Buffer**: A `preStop: sleep 5` hook gives Ingress and `kube-proxy` a few seconds to stop sending new packets before Tomcat stops accepting connections.\n3. **Drain In-Flight Requests**: With `server.shutdown=graceful`, `GracefulShutdown` pauses embedded Tomcat/Netty so active HTTP requests and `@KafkaListener` batches complete cleanly up to `timeout-per-shutdown-phase` (`30s`).\n4. **Clean Bean Teardown**: Spring shuts down Kafka consumers, destroys `@PreDestroy` hooks, closes the HikariCP pool, and exits with code `0`.\n\n**Concrete Example:**\nA user submits `POST /checkout` 200ms before a rolling deploy starts. Because `preStop` delays `SIGTERM` by 5s and `timeout-per-shutdown-phase=30s` lets Tomcat finish the 1.2s DB commit, the user gets `200 OK` instead of `502 Bad Gateway`.",
            whyItExists: "Kubernetes rolling updates terminate old pods constantly. Without graceful shutdown, abrupt `SIGTERM` kills sever open TCP sockets mid-request, causing `502` errors and partially processed transactions.",
            internalWorking: "1. On `SIGTERM`, Spring publishes `ContextClosedEvent` and runs `SmartLifecycle` beans in reverse phase order.\n2. `WebServerGracefulShutdownLifecycle` invokes Tomcat's `shutDownGracefully()`, closing idle keep-alive sockets and refusing new requests while keeping active request threads alive.\n3. Once active requests drop to zero (or `30s` expires), Spring closes `ExecutorService` beans, `KafkaListenerEndpointRegistry`, and `HikariDataSource`.",
            flowDiagram: {
              title: "Zero-Downtime Kubernetes Graceful Shutdown Sequence",
              subtitle: "Combining K8s preStop hook + Spring Boot server.shutdown=graceful",
              phase1Label: "ROLLING DEPLOYMENT TERMINATION FLOW",
              terminalTitle: "JVM EXITED CLEANLY (CODE 0)",
              terminalDesc: "Zero dropped client connections & zero mid-flight payment cuts",
              steps: [
                { step: 1, title: "K8s Starts Rolling Deploy & Removes Pod IP from LB", desc: "preStop: sleep 5 gives Ingress time to propagate update", icon: "☸️" },
                { step: 2, title: "SIGTERM Sent -> Tomcat Stops Accepting New Requests", desc: "Configured via server.shutdown=graceful", icon: "🛑", highlight: true },
                { step: 3, title: "Waits up to 30s for Active Requests to Finish", desc: "spring.lifecycle.timeout-per-shutdown-phase=30s", icon: "⏳" },
                { step: 4, title: "Closes Kafka Consumers, HikariCP Pool & @PreDestroy", desc: "Clean JVM exit with zero 502 Bad Gateway errors!", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# 1. application.yml\nserver:\n  shutdown: graceful\nspring:\n  lifecycle:\n    timeout-per-shutdown-phase: 30s # Must be < Kubernetes terminationGracePeriodSeconds (e.g., 45s)\n\n# 2. Kubernetes Deployment lifecycle hook\n# terminationGracePeriodSeconds: 45\n# lifecycle:\n#   preStop:\n#     exec:\n#       command: [\"sh\", \"-c\", \"sleep 5\"]",
              explanation: "Keep Kubernetes `terminationGracePeriodSeconds` (such as `45s`) strictly larger than `preStop` (`5s`) plus `timeout-per-shutdown-phase` (`30s`), otherwise Kubernetes sends a hard `SIGKILL` before draining completes."
            },
            tradeoffs: "**Advantages:**\n• Eliminates `502 Bad Gateway` errors and mid-flight transaction cuts during rolling deploys.\n• Gives Kafka consumers and thread pools time to commit clean checkpoints.\n\n**Limitations & Pitfalls:**\n• If a single hung query exceeds `timeout-per-shutdown-phase`, Spring forces bean shutdown so deployments do not stall indefinitely.\n• Without a `preStop` sleep, Kubernetes networking updates can lag behind `SIGTERM` and still route a few packets to a closing socket.",
            followUpQuestions: [
              {
                "question": "Why do you STILL get occasional 502 errors during K8s deploys even with server.shutdown=graceful?",
                "answer": "In Kubernetes, sending `SIGTERM` to your container and updating Ingress/kube-proxy routing rules happen asynchronously in parallel. Adding a `preStop: sleep 5` lifecycle hook lets load balancers drain routes before Tomcat stops accepting connections."
              },
              {
                "question": "Why pair `server.shutdown=graceful` with a Kubernetes `preStop: sleep 5` lifecycle hook?",
                "answer": "Because Kubernetes removes a terminating pod's IP from load-balancer endpoints asynchronously at the same time it sends `SIGTERM`. Sleeping 5 seconds lets network rules propagate cleanly before Tomcat closes its listening socket."
              }
            ],
            importantTakeaways: [
              "Set `server.shutdown=graceful` and `spring.lifecycle.timeout-per-shutdown-phase=30s`.",
              "Add `preStop: sleep 5` in Kubernetes so Ingress/kube-proxy drains routes before `SIGTERM`.",
              "Ensure `terminationGracePeriodSeconds` > `preStop` + `timeout-per-shutdown-phase`."
            ],
            usedInProduction: "Mandatory baseline configuration across production Kubernetes Spring Boot deployments.",
            relatedTopics: ["sb-kubernetes-probes", "sb-embedded-containers", "sb-bean-lifecycle"]
          }
        },
        {
          id: "sb-memory-cpu-troubleshooting",
          question: "How do you troubleshoot 100% CPU usage and OutOfMemoryError in a production Spring Boot application?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "For 100% CPU, find the hot Linux thread via `top -H -p <pid>`, convert its ID to hex, and match it across 3 thread dumps (`jcmd <pid> Thread.print`). For `OutOfMemoryError`, enable `-XX:+HeapDumpOnOutOfMemoryError` and inspect the `.hprof` Dominator Tree in Eclipse MAT.",
            mentalModel: "Think of diagnosing a failing factory:\n• **100% CPU (Thread Dump)**: Taking snapshots of workers sprinting in place on a stuck conveyor belt—highlights the exact Java line caught in a loop or GC spin.\n• **OOM (Heap Dump)**: Taking an inventory photo of a warehouse bursting at the ceiling—the **Dominator Tree** points directly to the single collection retaining gigabytes of RAM.",
            whatItIs: "Match the diagnostic tool to the failure symptom before restarting the pod:\n1. **Playbook A — 100% CPU Spike**:\n   - First check GC logs (`-Xlog:gc*`): if the JVM spends >90% CPU in Full GC, the root cause is an almost-full heap rather than an infinite loop.\n   - Run `top -H -p <pid>` to grab the busiest decimal thread ID (`TID`), convert it to hex (`printf \"0x%x\" <TID>`), and capture 3 thread dumps 5 seconds apart via `jcmd <pid> Thread.print`.\n   - Search for `nid=0x...` across all 3 dumps to spot the exact `RUNNABLE` stack trace stuck in a loop, bad regex, or lock contention.\n2. **Playbook B — `OutOfMemoryError` (`OOM`)**:\n   - Identify the subtype: `Java heap space` (object retention), `Metaspace` (dynamic proxy/classloader leak), or `unable to create new native thread`.\n   - Boot pods with `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/heap.hprof`.\n   - Open `.hprof` in Eclipse MAT -> **Leak Suspects** / **Dominator Tree** -> trace **Shortest Path to GC Roots** (commonly unbounded static caches, `findAll()` loading millions of rows, or uncleaned `ThreadLocal`s).\n\n**Concrete Example:**\n`top -H -p 101` shows thread `1042` at 98% CPU. `printf \"0x%x\" 1042` outputs `0x412`, and `jcmd 101 Thread.print` shows `nid=0x412` stuck inside `RegexValidator.match()`. ",
            whyItExists: "You cannot attach an interactive IDE debugger to a live production container. Non-invasive thread dumps, heap dumps, and Java Flight Recorder (`JFR`) capture root-cause evidence before Kubernetes kills and wipes the pod.",
            internalWorking: "1. `jcmd <pid> Thread.print` triggers a lightweight JVM safepoint to snapshot every thread's call stack and lock monitors.\n2. `-XX:+HeapDumpOnOutOfMemoryError` pauses the JVM on fatal allocation failure, writes all reachable heap objects and GC root references to `.hprof`, and works best paired with `-XX:+ExitOnOutOfMemoryError` so Kubernetes replaces the broken pod immediately.\n3. `-XX:MaxRAMPercentage=75.0` reserves 25% of container RAM for non-heap memory (Metaspace, thread stacks, Netty direct buffers) to prevent silent `OOMKill (Exit Code 137)`.",
            flowDiagram: {
              title: "Production Triage: 100% CPU vs OutOfMemoryError",
              subtitle: "Picking the right diagnostic artifact first before restarting the pod!",
              steps: [
                { step: 1, title: "Alert Fires: Pod CPU 100% OR Exit Code 137 / OOM", desc: "Capture diagnostic evidence BEFORE killing pod!", icon: "🚨" }
              ],
              branches: {
                condition: "Which Symptom Are You Seeing?",
                options: [
                  {
                    label: "100% CPU Spike",
                    badgeText: "🧵 THREAD DUMP + JFR",
                    description: "Find hot runnable thread stack",
                    color: "amber",
                    steps: [
                      { step: "2a", title: "top -H -> Hex NID -> jcmd Thread.print", desc: "Finds infinite loops, bad regex, or GC spin", icon: "🔍" }
                    ]
                  },
                  {
                    label: "OutOfMemoryError",
                    badgeText: "💾 HEAP DUMP (.hprof)",
                    description: "Find what objects retain GBs of RAM",
                    color: "red",
                    steps: [
                      { step: "2b", title: "-XX:+HeapDumpOnOutOfMemoryError -> Eclipse MAT", desc: "Dominator Tree pinpoints unbounded cache / findAll()", icon: "📊" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "bash",
              code: "# 1. Mandatory Production JVM Flags (save dump before K8s restarts pod!)\njava -XX:MaxRAMPercentage=75.0 \\\n     -XX:+HeapDumpOnOutOfMemoryError \\\n     -XX:HeapDumpPath=/var/dumps/heap.hprof \\\n     -jar app.jar\n\n# 2. On running pod with 100% CPU:\ntop -H -p <PID>                   # Grab busy Linux thread ID (e.g., 1042)\nprintf \"0x%x\\n\" 1042              # Convert to hex -> 0x412\njcmd <PID> Thread.print > td.txt  # Search for nid=0x412 in td.txt!",
              explanation: "Setting `-XX:MaxRAMPercentage=75.0` inside containers reserves 25% of container RAM for Metaspace, thread stacks, and OS/Netty off-heap buffers, preventing silent Kubernetes `OOMKill` (`Exit Code 137`)."
            },
            tradeoffs: "**Advantages:**\n• Pinpoints exact code lines and retaining objects without an IDE debugger.\n• Java Flight Recorder (`jcmd <pid> JFR.start`) captures continuous CPU and allocation profiles at <1% overhead.\n\n**Limitations & Pitfalls:**\n• Triggering `/actuator/heapdump` on a large 16GB JVM freezes the application for several seconds while writing the snapshot—prefer auto-dump on OOM to a mounted volume or use JFR during live traffic.",
            followUpQuestions: [
              {
                "question": "Why does Kubernetes kill a Java pod with Exit Code 137 even when -Xmx wasn't exceeded?",
                "answer": "JVM memory includes more than Java Heap (`-Xmx`): Metaspace, Netty direct byte buffers, native thread stacks (~1MB per thread), and GC structures all count toward the container's cgroup memory limit. Setting `-XX:MaxRAMPercentage=75.0` leaves safe headroom."
              },
              {
                "question": "What flags capture automatic Heap Dumps safely inside Java containers on OOM without triggering infinite crash loops?",
                "answer": "Pair `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/` with `-XX:+ExitOnOutOfMemoryError` (mounted to persistent storage) so the JVM writes the snapshot and exits cleanly for Kubernetes to restart a fresh pod."
              }
            ],
            importantTakeaways: [
              "100% CPU: `top -H` -> hex `TID` -> match `nid=0x...` across 3 `jcmd Thread.print` dumps.",
              "OOM: inspect `-XX:+HeapDumpOnOutOfMemoryError` `.hprof` Dominator Tree in Eclipse MAT.",
              "Set `-XX:MaxRAMPercentage=75.0` in containers to leave headroom for Metaspace and off-heap memory."
            ],
            usedInProduction: "Standard SRE incident runbook for containerized Java workloads, often paired with continuous Java Flight Recorder (JFR) profiling.",
            relatedTopics: ["sb-actuator-overview", "sb-hikaricp-connection-pool", "sb-scn-5"]
          }
        },
        {
          id: "sb-logging-slf4j-sonarqube",
          question: "How do SLF4J, Logback structured logging, MDC correlation, and SonarQube quality gates keep Spring Boot services maintainable?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-12-14",
          answer: {
            quickAnswer: "SLF4J + Logback give you lazy parameterized logging (`{}`) and structured JSON output, MDC attaches a request's `traceId` or `orderId` to every log line on that thread, and SonarQube blocks merges in CI when bugs, security hotspots, or high cognitive complexity slip in.",
            mentalModel: "Think of an airplane's black box and pre-flight inspection:\n• **SLF4J + Logback JSON** is the standardized flight recorder that writes machine-readable events without slowing down the engine.\n• **MDC** stamps every event with the same flight number (`traceId`), even when work hops to background threads via `TaskDecorator`.\n• **SonarQube** is the automated pre-flight inspector that refuses takeoff if someone leaves tangled logic, resource leaks, or uncovered critical code.",
            whatItIs: "Production Spring Boot observability and code quality rely on four layers working together:\n1. **SLF4J `{}` Parameterized Logging**: Always write `log.debug(\"Charging user {} amount {}\", userId, amount)` instead of string concatenation (`+`). With `{}`, SLF4J checks whether `DEBUG` is enabled *before* formatting strings or calling `.toString()`—saving CPU and heap allocations in production.\n2. **Logback Structured JSON Logging**: In Kubernetes, plain text multi-line logs break log parsers. Configuring Logback's JSON encoder (or Spring Boot 3.4+'s built-in `logging.structured.format.console=ecs` / `logstash`) emits single-line JSON with `timestamp`, `level`, `logger`, `traceId`, and `stack_trace` fields that ELK, Loki, or Datadog index automatically.\n3. **MDC Correlation + `TaskDecorator` Cleanup**: **MDC** (Mapped Diagnostic Context) is a thread-local map (`MDC.put(\"orderId\", id)`) that Logback prints on every log line during that request. Because MDC is `ThreadLocal`, you **must** clear it in a `finally` block (to avoid leaking IDs on reused Tomcat threads) and propagate it across `@Async` threads using a `TaskDecorator`.\n4. **SonarQube Quality Gates**: SonarQube runs static analysis on every PR to catch NullPointer risks, unclosed streams, SQL injection, duplicate blocks, and **Cognitive Complexity** (deeply nested `if/for` loops). A Quality Gate fails the CI build if new code drops below coverage (e.g., `< 80%`) or introduces blocker issues.\n\n**Concrete Example:**\nAn HTTP request arrives at `OrderFilter`, sets `MDC.put(\"requestId\", \"req-9f2\")`, hands off email sending to `@Async` (where `MdcTaskDecorator` copies and clears the map), and emits JSON logs searchable by `requestId` in Grafana Loki.",
            whyItExists: "Without parameterized logging, disabled `DEBUG` logs still allocate millions of throwaway strings under load; without MDC cleanup and propagation, concurrent requests mix up user IDs or lose correlation across async threads; and without SonarQube gates, subtle bugs and unmaintainable methods accumulate in production.",
            comparisonTable: {
              title: "Logging & Static Analysis Best Practices",
              headers: ["Concern", "Anti-Pattern (Avoid)", "Production Standard"],
              rows: [
                ["Log Formatting", "`log.debug(\"User \" + id + \" paid\")`", "`log.debug(\"User {} paid\", id)` (lazy `{}` evaluation)"],
                ["Log Output Format", "Unstructured multi-line text", "Single-line JSON (`logstash` / `ecs` format)"],
                ["Request Context", "Passing `requestId` into every method", "`MDC.put(...)` + `finally { MDC.clear(); }` + `TaskDecorator`"],
                ["Code Maintainability", "Manual PR nitpicks only", "Automated **SonarQube Quality Gate** blocking merge"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. SLF4J lazy parameterized logging + MDC correlation in a Servlet Filter\n@Slf4j\n@Component\npublic class RequestMdcFilter extends OncePerRequestFilter {\n    @Override\n    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,\n                                    FilterChain chain) throws ServletException, IOException {\n        String reqId = Optional.ofNullable(req.getHeader(\"X-Request-Id\"))\n                               .orElseGet(() -> UUID.randomUUID().toString());\n        MDC.put(\"requestId\", reqId);\n        try {\n            // Lazy {}: arguments are NOT formatted unless DEBUG is enabled!\n            log.debug(\"Incoming {} request to {}\", req.getMethod(), req.getRequestURI());\n            chain.doFilter(req, res);\n        } finally {\n            MDC.clear(); // Crucial: prevents leaking requestId onto reused Tomcat threads!\n        }\n    }\n}\n\n// 2. Propagate MDC safely across @Async thread pools\npublic class MdcTaskDecorator implements TaskDecorator {\n    @Override\n    public Runnable decorate(Runnable runnable) {\n        Map<String, String> parentContext = MDC.getCopyOfContextMap();\n        return () -> {\n            if (parentContext != null) MDC.setContextMap(parentContext);\n            try {\n                runnable.run();\n            } finally {\n                MDC.clear(); // Clean worker thread before returning it to the pool\n            }\n        };\n    }\n}",
              explanation: "Clearing `MDC` in `finally` on both Tomcat request threads and `@Async` worker threads prevents stale `requestId` values from bleeding into unrelated future requests."
            },
            tradeoffs: "**Advantages:**\n• Zero-cost skipped `DEBUG` logs, instant log correlation across sync and async execution, and consistent code quality enforcement before human review.\n\n**Limitations & Pitfalls:**\n• Passing an expensive method call inside `{}` (`log.debug(\"Payload: {}\", heavySerialize(obj))`) still runs `heavySerialize` before SLF4J checks the log level—guard expensive calls with `if (log.isDebugEnabled())` or lambda suppliers (`log.atDebug().addArgument(() -> heavySerialize(obj))`).\n• Overly strict SonarQube rules on legacy code can slow teams down; apply strict Quality Gates on **New Code** (`Clean as You Code`).",
            followUpQuestions: [
              {
                question: "Why does `log.debug(\"Data: {}\", expensiveToJson(obj))` still hurt performance even when DEBUG is off?",
                answer: "Java evaluates method arguments *before* calling `log.debug(...)`. Use `if (log.isDebugEnabled())` or SLF4J 2.0's fluent `log.atDebug().log(\"Data: {}\", () -> expensiveToJson(obj))` so the supplier only runs when `DEBUG` is active."
              },
              {
                question: "What is Cognitive Complexity in SonarQube and how does it differ from Cyclomatic Complexity?",
                answer: "Cyclomatic complexity counts total execution paths equally, while **Cognitive Complexity** penalizes *nested* control structures (`if` inside `for` inside `try`) heavily—measuring how hard the code is for a human developer to read and maintain."
              }
            ],
            importantTakeaways: [
              "Use SLF4J `{}` placeholders (and SLF4J 2.0 `() ->` suppliers for expensive calls) instead of string concatenation.",
              "Always pair `MDC.put()` with `finally { MDC.clear(); }` and a `TaskDecorator` for `@Async` thread pools.",
              "Enforce SonarQube Quality Gates on New Code in CI to catch bugs, vulnerabilities, and high cognitive complexity early."
            ],
            usedInProduction: "Standard across enterprise Spring Boot microservices shipping structured JSON logs to ELK/Loki and gating pull requests with SonarQube.",
            relatedTopics: ["sb-actuator-overview", "sb-micrometer-prometheus", "sb-prod-debugging-cpu-oom"]
          }
        }
      ]
    },
    {
      id: "testing-strategies",
      title: "Testing Slices & Testcontainers",
      questions: [
        {
          id: "sb-testing-overview",
          question: "What is the Testing Pyramid in Spring Boot and how do Unit Tests, Slice Tests, and Full Integration Tests differ?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The Spring Boot Testing Pyramid balances speed and confidence across three layers: fast pure JUnit 5 + Mockito unit tests (~70%), focused slice tests like `@WebMvcTest` and `@DataJpaTest` (~20%), and full `@SpringBootTest` + Testcontainers integration tests (~10%).",
            mentalModel: "Think of testing a car:\n• **Unit Test**: Testing the brake caliper alone on a workbench (milliseconds).\n• **Slice Test**: Testing only the dashboard electronics (`@WebMvcTest`) or fuel pump (`@DataJpaTest`).\n• **Full Integration Test**: Driving the assembled car on a real track (`@SpringBootTest` + Testcontainers).",
            whatItIs: "Each tier in the pyramid trades startup speed for real-world integration coverage:\n1. **Unit Tests (`~70%`, `<50ms`)**: Annotated with `@ExtendWith(MockitoExtension.class)`. Zero Spring `ApplicationContext` boots; ideal for pricing formulas, state machines, and edge cases.\n2. **Slice Tests (`~20%`, `~1–2s`)**: `@WebMvcTest` loads only controllers, validation, Jackson, and security filters; `@DataJpaTest` loads only JPA entities, repositories, and SQL.\n3. **Integration Tests (`~10%`, `~3–8s`)**: `@SpringBootTest` + `@Testcontainers` boots the full application against real PostgreSQL, Redis, or Kafka containers to verify Flyway migrations, transaction boundaries, and end-to-end flows.\n\n**Concrete Example:**\nA `DiscountCalculator` gets 15 fast Mockito unit tests (`30ms`), `OrderController` gets a `@WebMvcTest` checking `@Valid` `400` responses (`1s`), and `OrderE2ETest` runs one `@SpringBootTest` against Testcontainers Postgres verifying rollback (`4s`).",
            whyItExists: "Running `@SpringBootTest` for all 500 tests stretches CI builds to 20–30 minutes, whereas relying purely on Mockito unit tests misses broken SQL queries, Jackson mapping errors, and Spring Security misconfigurations.",
            comparisonTable: {
              title: "Spring Boot Testing Pyramid",
              headers: ["Layer", "Share", "Boots Spring?", "Speed", "Catches"],
              rows: [
                ["Unit Tests (JUnit 5 + Mockito)", "~70%", "❌ No", "<50ms", "Business logic, edge cases"],
                ["Slice Tests (`@WebMvcTest` / `@DataJpaTest`)", "~20%", "Partial slice only", "~1–2s", "JSON, `@Valid`, JPQL queries"],
                ["Integration (`@SpringBootTest` + Testcontainers)", "~10%", "✅ Full Context", "~3–8s", "End-to-end flows, rollback, Flyway, Kafka"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Pure Unit Test — instant, zero Spring!\n@ExtendWith(MockitoExtension.class)\nclass DiscountCalculatorTest {\n    @Mock private TaxService taxService;\n    @InjectMocks private DiscountCalculator calculator;\n    @Test void calculatesTenPercentDiscount() { ... }\n}\n\n// 2. Slice Test — Web layer only\n@WebMvcTest(OrderController.class)\nclass OrderControllerTest { /* MockMvc + @MockBean OrderService */ }\n\n// 3. End-to-End Integration Test — Real Postgres container!\n@SpringBootTest @Testcontainers\nclass OrderE2ETest { /* Real HTTP + Real DB */ }",
              explanation: "Keep business rules in fast Mockito unit tests, and reserve Slice and Testcontainers suites for HTTP contracts, SQL queries, and full transactional wiring."
            },
            tradeoffs: "**Advantages:**\n• Fast local and PR feedback loops (<3 minutes) without sacrificing real database or HTTP confidence.\n• Spring TestContext caching reuses booted contexts across classes sharing the same configuration.\n\n**Limitations & Pitfalls:**\n• Misusing `@SpringBootTest` everywhere or adding `@DirtiesContext` / varied `@MockBean` sets destroys TestContext caching and makes CI painfully slow.",
            followUpQuestions: [
              {
                "question": "How does Spring TestContext caching keep slice & integration suites fast?",
                "answer": "Spring caches the booted `ApplicationContext` by its configuration key (active profiles, properties, and mock beans) and reuses that same context across every test class with an identical signature."
              },
              {
                "question": "Why keep end-to-end `@SpringBootTest` suites lean while scaling fast Mockito Unit Tests + `@WebMvcTest` / `@DataJpaTest` Slices?",
                "answer": "Repeatedly booting full Spring contexts slows CI suites by 5x–10x. Fast unit and slice tests catch business logic, validation, serialization, and SQL bugs in milliseconds to seconds, leaving `@SpringBootTest` + Testcontainers focused on critical end-to-end workflows."
              }
            ],
            importantTakeaways: [
              "Follow ~70% pure Unit Tests, ~20% Slice Tests, and ~10% `@SpringBootTest` + Testcontainers.",
              "Never boot Spring when plain JUnit 5 + Mockito covers the logic.",
              "Preserve Spring TestContext caching by sharing common test configurations."
            ],
            usedInProduction: "CI pipelines enforce fast pull-request feedback (<3 minutes) using pure unit tests plus a shared singleton Testcontainers Postgres instance for integration coverage.",
            relatedTopics: ["sb-springboottest-vs-webmvctest", "sb-mockbean-vs-spybean", "sb-testcontainers-integration"]
          }
        },
        {
          id: "sb-springboottest-vs-webmvctest",
          question: "What is the difference between @SpringBootTest, @WebMvcTest, and @DataJpaTest?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@SpringBootTest` loads the entire application context for end-to-end tests. `@WebMvcTest` loads only the web layer (controllers, filters, Jackson) and requires mocking services, while `@DataJpaTest` loads only JPA entities and repositories with automatic per-test rollback.",
            mentalModel: "Think of turning on lights in a house:\n• **`@SpringBootTest`**: Flips the main breaker so every room in the house boots up.\n• **`@WebMvcTest`**: Turns on only the front lobby (`Controller`, validation, JSON, and Security filters).\n• **`@DataJpaTest`**: Turns on only the basement archive room (`Entity`, `Repository`, and SQL).",
            whatItIs: "Test slices boot a tiny, fast subset of Spring Boot auto-configuration tailored to one layer:\n1. **`@WebMvcTest(OrderController.class)` (Web Slice)**:\n   - Loads controllers, `@RestControllerAdvice`, Jackson converters, `@Valid` Bean Validation, and Spring Security filters, and auto-configures `MockMvc`.\n   - Ignores `@Service` and `@Repository` beans, so you must supply mocks (`@MockitoBean` in Boot 3.4+ / `@MockBean`).\n2. **`@DataJpaTest` (Persistence Slice)**:\n   - Loads `@Entity` classes, Spring Data JPA repositories, Hibernate, and `TestEntityManager`.\n   - Replaces your database with in-memory H2 by default unless you add `@AutoConfigureTestDatabase(replace = NONE)` + Testcontainers.\n   - Wraps every test in `@Transactional` and rolls back automatically afterward.\n3. **`@SpringBootTest` (Full Context)**:\n   - Boots all layers end-to-end; use `WebEnvironment.RANDOM_PORT` with `TestRestTemplate`, `WebTestClient`, or `RestClient` for real HTTP testing.\n\n**Concrete Example:**\nChecking whether `POST /api/v1/orders` with `{\"amount\": -5}` returns `400 Bad Request` takes ~1s with `@WebMvcTest` because neither Hibernate nor Kafka starts.",
            whyItExists: "Testing HTTP validation rules or custom JPQL queries should not require booting Kafka consumers, Redis pools, and the entire service graph for every test class.",
            internalWorking: "1. `@WebMvcTest` and `@DataJpaTest` use `@TypeExcludeFilters` and `@ImportAutoConfiguration` to include only web MVC or JPA auto-configurations.\n2. `@DataJpaTest` attaches Spring Test's `TransactionalTestExecutionListener`, starting a transaction before `@Test` and rolling it back in `@AfterEach`.\n3. Because Hibernate buffers SQL inside its L1 persistence context until flush, calling `TestEntityManager.flush()` and `.clear()` forces real SQL execution and verifies database constraints.",
            comparisonTable: {
              title: "@SpringBootTest vs @WebMvcTest vs @DataJpaTest",
              headers: ["Annotation", "Beans Loaded", "HTTP Tool", "DB Rollback?"],
              rows: [
                ["`@SpringBootTest`", "**ALL** beans (`@Service`, `@Repository`, etc.)", "`TestRestTemplate` / `WebTestClient` / `MockMvc`", "No auto-rollback by default"],
                ["`@WebMvcTest`", "Controllers, Advice, Security Filters only", "**`MockMvc`** (no DB/Services loaded)", "No DB"],
                ["`@DataJpaTest`", "Entities + Repositories + `EntityManager`", "None", "**Yes (auto-rolls back each test!)**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@WebMvcTest(OrderController.class)\nclass OrderControllerSliceTest {\n    @Autowired MockMvc mockMvc;\n    @MockBean OrderService orderService; // Required because @Service isn't loaded!\n\n    @Test\n    void rejectsNegativeAmount() throws Exception {\n        mockMvc.perform(post(\"/api/v1/orders\")\n                .contentType(MediaType.APPLICATION_JSON)\n                .content(\"{\\\"amount\\\": -5}\"))\n            .andExpect(status().isBadRequest());\n    }\n}\n\n@DataJpaTest\n@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE) // Keep Postgres!\nclass OrderRepoTest {\n    @Autowired OrderRepository repo;\n    @Autowired TestEntityManager em;\n    // Write repo queries & call em.flush(); em.clear(); before assertions!\n}",
              explanation: "Inside `@DataJpaTest`, call `em.flush(); em.clear();` before assertions so Hibernate actually executes SQL and reads fresh rows from the database rather than returning cached L1 objects."
            },
            tradeoffs: "**Advantages:**\n• Slice tests boot in ~1–2 seconds by skipping unrelated infrastructure beans.\n• `@DataJpaTest` keeps tests isolated via automatic rollback.\n\n**Limitations & Pitfalls:**\n• **Auto-rollback illusion**: Because `@DataJpaTest` rolls back instead of committing, deferred constraints or `LazyInitializationException` bugs can stay hidden unless you call `TestEntityManager.flush()` and `.clear()`.\n• Running `@DataJpaTest` on default H2 misses real PostgreSQL behavior (`JSONB`, `ON CONFLICT`, dialect locks).",
            followUpQuestions: [
              {
                "question": "Why might adding @EnableJpaAuditing on your main @SpringBootApplication class break @WebMvcTest?",
                "answer": "`@WebMvcTest` still scans your `@SpringBootApplication` class. If `@EnableJpaAuditing` is placed there, Spring tries to initialize JPA auditing without JPA beans loaded and fails with `JPA metamodel must not be empty`. Move `@EnableJpaAuditing` onto a separate `@Configuration class JpaConfig`."
              },
              {
                "question": "Does `@DataJpaTest` roll back each test cleanly by default, and what danger hides inside H2 vs real Postgres tests?",
                "answer": "Yes—`@DataJpaTest` wraps each test in `@Transactional` and rolls it back after execution. However, running against H2 skips PostgreSQL-specific SQL like `JSONB`, window functions, and locking semantics, so use `@AutoConfigureTestDatabase(replace = NONE)` with Testcontainers Postgres."
              }
            ],
            importantTakeaways: [
              "Use `@WebMvcTest` for controller routing, `@Valid`, Jackson, and security filter slices.",
              "Use `@DataJpaTest` for entities/queries, and call `em.flush(); em.clear()` to test real SQL.",
              "Keep `@EnableJpaAuditing` on a separate `@Configuration` class so `@WebMvcTest` stays unbroken."
            ],
            usedInProduction: "Standard slice-testing pattern across fast Spring Boot CI pipelines.",
            relatedTopics: ["sb-testing-overview", "sb-mockbean-vs-spybean", "sb-mockmvc-testing"]
          }
        },
        {
          id: "sb-mockbean-vs-spybean",
          question: "What is the difference between @MockBean, @SpyBean, and plain Mockito @Mock, and how does @MockBean pollute context caching?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@Mock` creates a plain Mockito mock outside Spring for fast unit tests. `@MockBean` (`@MockitoBean` in Boot 3.4+) replaces a bean inside Spring's `ApplicationContext`, while `@SpyBean` (`@MockitoSpyBean`) wraps the real Spring bean so real methods run and can be verified.",
            mentalModel: "Think of a theater production:\n• **`@Mock`**: Rehearsing lines alone in a practice room—no stage or lighting needed.\n• **`@MockBean`**: Stepping onto the live Spring stage and swapping the lead actor with a stunt double.\n• **`@SpyBean`**: Letting the real lead actor perform on stage while a stagehand logs every line they deliver (`verify()`).",
            whatItIs: "Choose the mock annotation based on whether you need Spring's container and watch out for context cache splits:\n1. **`@Mock` (Pure Mockito)**: Used with `@ExtendWith(MockitoExtension.class)`. Zero Spring startup, fastest execution.\n2. **`@MockBean` / `@MockitoBean`**: Replaces the real bean inside Spring's `ApplicationContext` with a Mockito stub—useful for isolating external dependencies like `StripeClient` during integration tests.\n3. **`@SpyBean` / `@MockitoSpyBean`**: Wraps the real Spring bean so real business logic executes unless you stub a specific method, while still letting you run `verify(auditService).logSuccess(...)`.\n4. **Context Cache Pollution**: Spring Boot 3.4 introduced `@MockitoBean` and `@MockitoSpyBean` in `spring-test` to replace `@MockBean`/`@SpyBean`. Regardless of name, every unique set of mocked beans creates a **separate cache key**, forcing Spring to reboot a brand-new `ApplicationContext`.\n\n**Concrete Example:**\nIf `OrderIT` uses `@MockBean StripeClient`, `UserIT` uses `@MockBean EmailClient`, and `CartIT` mocks nothing, Spring boots 3 full `ApplicationContext`s instead of reusing 1.",
            whyItExists: "Integration tests often need to exercise real Spring wiring, security filters, and Postgres transactions while stubbing out external HTTP providers like Stripe or Twilio. Understanding context caching prevents CI build times from ballooning.",
            comparisonTable: {
              title: "@Mock vs @MockBean (@MockitoBean) vs @SpyBean",
              headers: ["Annotation", "Uses Spring Context?", "Calls Real Methods?", "CI Speed Impact"],
              rows: [
                ["`@Mock` (Mockito)", "❌ No (pure unit)", "❌ No (returns `null`/0)", "**Instant** (zero context)"],
                ["`@MockBean` / `@MockitoBean`", "✅ Replaces bean in Context", "❌ No (unless stubbed)", "⚠️ Splits context cache if abused"],
                ["`@SpyBean` / `@MockitoSpyBean`", "✅ Wraps real Spring bean", "✅ **Yes** (tracks calls cleanly)", "⚠️ Splits context cache"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@SpringBootTest\nclass CheckoutIntegrationTest {\n    @Autowired CheckoutService checkoutService;\n\n    // Replaces real StripeClient bean inside Spring Context (use @MockitoBean in Boot 3.4+):\n    @MockBean private StripeClient stripeClient;\n\n    // Runs real AuditService code, while still letting us assert with verify():\n    @SpyBean private AuditService auditService;\n\n    @Test\n    void chargesCardAndLogsAudit() {\n        when(stripeClient.charge(any())).thenReturn(Receipt.OK);\n        checkoutService.checkout(orderId);\n        verify(auditService).logSuccess(orderId);\n    }\n}",
              explanation: "Declare shared `@MockBean` / `@MockitoBean` fields in a single `BaseIntegrationTest` superclass so all integration test classes share the exact same cached Spring `ApplicationContext`."
            },
            tradeoffs: "**Advantages:**\n• `@MockBean` and `@SpyBean` let integration tests isolate external APIs without changing production `@Service` code.\n• Boot 3.4+ `@MockitoBean` improves AOT compatibility and standardizes bean overrides.\n\n**Limitations & Pitfalls:**\n• Varying `@MockBean` definitions across test classes silently multiplies full Spring context startups in CI.\n• Overusing `@SpyBean` can mask bad separation of concerns if you rely on verifying internal calls instead of testing observable state.",
            followUpQuestions: [
              {
                "question": "How do you prevent @MockBean from rebooting Spring ApplicationContext 20 times in CI?",
                "answer": "Define shared `@MockBean` / `@MockitoBean` fields and Testcontainers setup on one common `AbstractIntegrationTest` base class so Spring builds and caches a single `ApplicationContext` across your entire integration suite."
              },
              {
                "question": "Why did Spring Boot 3.4 deprecate `@MockBean` / `@SpyBean` in favor of `@MockitoBean` / `@MockitoSpyBean`?",
                "answer": "Spring Framework 6.2 introduced a core `BeanOverride` mechanism directly in `spring-test`. Moving to `@MockitoBean` and `@MockitoSpyBean` decoupled Mockito overrides from Spring Boot, improved AOT support, and unified override lifecycle handling."
              }
            ],
            importantTakeaways: [
              "Use plain `@Mock` for fast unit tests; reserve `@MockitoBean` (`@MockBean`) for Spring integration tests.",
              "`@MockitoSpyBean` (`@SpyBean`) wraps the real Spring bean so real methods run while supporting `verify()`.",
              "Keep `@MockitoBean` declarations on a shared base class to preserve Spring TestContext caching."
            ],
            usedInProduction: "Teams monitor `TestContext` boot counts in CI logs (and ban unnecessary `@DirtiesContext`) to keep Spring Boot test suites under two minutes.",
            relatedTopics: ["sb-testing-overview", "sb-springboottest-vs-webmvctest", "sb-testcontainers-integration"]
          }
        },
        {
          id: "sb-testcontainers-integration",
          question: "How do you use Testcontainers in Spring Boot 3 with @ServiceConnection for real database integration testing?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Testcontainers launches real temporary Docker containers (PostgreSQL, Redis, Kafka) during integration tests instead of fake H2 databases. In Boot 3.1+, `@ServiceConnection` auto-wires JDBC URLs and credentials with zero `@DynamicPropertySource` code.",
            mentalModel: "Think of batting practice:\n• Testing a Postgres app against in-memory H2 is hitting off a tee—it hides dialect mismatches, `JSONB` errors, and real row locking.\n• **Testcontainers + `@ServiceConnection`** spins up the exact PostgreSQL Docker engine used in production and wires it into Spring automatically.",
            whatItIs: "Testcontainers eliminates \"works in H2, fails in Postgres\" surprises in three steps:\n1. **Real Engines**: Spins up actual Docker images (`postgres:16-alpine`, `redis:7`, `confluentinc/cp-kafka`) on random free host ports so parallel CI builds never collide.\n2. **Zero-Config `@ServiceConnection` (Boot 3.1+)**: Replaces manual `@DynamicPropertySource` methods—Spring inspects the running container and injects `spring.datasource.*`, `spring.data.redis.*`, or `spring.kafka.bootstrap-servers` automatically.\n3. **Singleton Container Pattern**: Declare the container `static final` in a shared `BaseIntegrationTest` and start it in a `static {}` block (without `@Testcontainers` resetting per class) so Postgres boots **once** for all 50 test classes.\n\n**Concrete Example:**\n`BaseIntegrationTest` starts `postgres:16-alpine` once; `OrderRepoIT` and `FlywayMigrationIT` reuse that single container and run real PostgreSQL `INSERT ... ON CONFLICT DO NOTHING` and `FOR UPDATE` queries.",
            whyItExists: "In-memory H2 databases pass tests whose Flyway SQL scripts, PostgreSQL `JSONB` columns, or locking queries crash immediately against real production databases.",
            internalWorking: "1. The `static {}` block pulls/starts the Docker container mapped to an ephemeral port (e.g., `localhost:54321 -> 5432`) and launches the Testcontainers **Ryuk** sidecar container to clean up on JVM exit.\n2. `ServiceConnectionContextCustomizer` inspects the `@ServiceConnection` field, builds a `JdbcConnectionDetails` bean from the container's runtime port/credentials, and overrides `DataSourceProperties`.\n3. Flyway/Liquibase runs real migrations against that container before `@Test` methods execute.",
            flowDiagram: {
              title: "How Testcontainers + @ServiceConnection Works at Test Boot",
              subtitle: "Zero @DynamicPropertySource boilerplate in Spring Boot 3.1+",
              steps: [
                { step: 1, title: "JUnit Starts -> Launches Docker PostgreSQL 16 Container", desc: "Binds an ephemeral random host port cleanly", icon: "🐳" },
                { step: 2, title: "@ServiceConnection Inspects Running Container", desc: "Auto-injects JDBC URL, credentials & Kafka bootstrap servers", icon: "⚡", highlight: true },
                { step: 3, title: "Flyway Runs Real Postgres Migrations + App Context Boots", desc: "Tests execute against identical DB engine used in Prod!", icon: "🗄️" },
                { step: 4, title: "Ryuk Sidecar Auto-Destroys Containers When JVM Exits", desc: "Leaves zero orphaned Docker containers behind", icon: "🧹" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Singleton Container pattern -> starts ONCE across ALL integration test classes!\n@SpringBootTest\npublic abstract class BaseIntegrationTest {\n\n    @ServiceConnection // Replaces @DynamicPropertySource completely in Boot 3.1+!\n    static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>(\"postgres:16-alpine\");\n\n    static {\n        postgres.start(); // Keeps container alive cleanly across the entire test suite\n    }\n}",
              explanation: "Starting `postgres` once inside a `static {}` block on a shared abstract base class prevents Docker from restarting a fresh database for every test class, cutting integration suite time dramatically."
            },
            tradeoffs: "**Advantages:**\n• Runs Flyway migrations, vendor SQL dialects, and locking behavior against the exact production database engine.\n• Ephemeral ports plus `@ServiceConnection` remove port conflicts and boilerplate.\n\n**Limitations & Pitfalls:**\n• Requires a Docker runtime (or Testcontainers Cloud) on developer laptops and CI runners.\n• Because a singleton container stays running across all test classes, isolate tests using unique random IDs, `@Transactional` rollbacks, or `@Sql` cleanup scripts.",
            followUpQuestions: [
              {
                "question": "Can you also use Testcontainers when running the app locally during development?",
                "answer": "Yes. Create a `TestApplication` class in `src/test/java` calling `SpringApplication.from(MyApp::main).with(ContainersConfig.class).run(args)` so Spring Boot auto-starts Postgres and Kafka locally with no `docker-compose.yml` needed."
              },
              {
                "question": "How do you stop Testcontainers from booting 10 separate slow PostgreSQL containers across 10 test classes?",
                "answer": "Use the Singleton Container pattern—declare a `static final` `@ServiceConnection` container started in a `static {}` block inside a shared abstract base class—or enable `testcontainers.reuse.enable=true` locally so one container serves the entire test suite."
              }
            ],
            importantTakeaways: [
              "Replace H2 mocks with Testcontainers + `@ServiceConnection` (Spring Boot 3.1+) to test real SQL and migrations.",
              "Use a `static` singleton container in a shared base class so Docker boots Postgres once per suite.",
              "Clean up or randomize test data between tests since the singleton container persists across classes."
            ],
            usedInProduction: "Industry standard for integration testing PostgreSQL, Kafka, and Redis in CI/CD pipelines.",
            relatedTopics: ["sb-testing-overview", "sb-database-migrations-flyway", "sb-mockbean-vs-spybean"]
          }
        },
        {
          id: "sb-mockmvc-testing",
          question: "How do you test REST controllers with MockMvc and assert status codes, headers, and JSONPath responses?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`MockMvc` tests Spring MVC controllers, `@Valid` validation, `@RestControllerAdvice` error handlers, and Jackson JSON serialization inside `DispatcherServlet` without opening a real Tomcat HTTP port. You simulate requests and assert responses with `status()` and `jsonPath()`.",
            mentalModel: "Think of an airplane flight simulator:\n• You sit in the real cockpit (`DispatcherServlet`), send realistic JSON requests through security filters and Jackson converters, and verify every instrument (`status`, `header`, `jsonPath`)—without burning fuel on a real runway (`Tomcat TCP port`).",
            whatItIs: "`MockMvc` exercises the full Spring MVC pipeline in-process in three steps:\n1. **Boot the Web Slice**: Annotate the test with `@WebMvcTest(OrderController.class)` and mock the controller's `@Service` dependency with `@MockitoBean` / `@MockBean`.\n2. **Dispatch Simulated Request**: Call `mockMvc.perform(get(...).with(jwt()))` or `post(...).contentType(APPLICATION_JSON).content(...)`. `spring-security-test` helpers like `.with(jwt())` or `@WithMockUser` simulate authenticated users cleanly.\n3. **Assert Status & JSON**: Chain `.andExpect(status().isOk())` and `.andExpect(jsonPath(\"$.status\").value(\"PAID\"))` to verify HTTP codes, headers, and serialized JSON fields.\n\n**Concrete Example:**\nStub `orderService.findById(42L)` to return `OrderDto(42L, \"PAID\")`, perform `GET /api/v1/orders/42` with `.with(jwt())`, and verify `200 OK` plus `$.status == \"PAID\"` in under 50ms.",
            whyItExists: "Pure unit tests calling `controller.getOrder(42L)` directly skip URL path mapping, `@Valid` request validation, Jackson date/enum serialization, and `@RestControllerAdvice` exception mapping—all of which `MockMvc` catches fast.",
            codeDemo: {
              language: "java",
              code: "@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n    @Autowired private MockMvc mockMvc;\n    @MockBean private OrderService orderService;\n\n    @Test\n    void returnsOrderJsonCleanly() throws Exception {\n        when(orderService.findById(42L)).thenReturn(new OrderDto(42L, \"PAID\"));\n\n        mockMvc.perform(get(\"/api/v1/orders/{id}\", 42L)\n                .with(jwt()) // Simulates authenticated JWT user cleanly!\n                .accept(MediaType.APPLICATION_JSON))\n            .andExpect(status().isOk())\n            .andExpect(jsonPath(\"$.id\").value(42))\n            .andExpect(jsonPath(\"$.status\").value(\"PAID\"));\n    }\n}",
              explanation: "Using `spring-security-test`'s `.with(jwt())` (or `@WithMockUser`) exercises your controller under real Spring Security filter rules without having to mint and sign real JWT tokens in tests."
            },
            tradeoffs: "**Advantages:**\n• Tests routing, Jackson serialization, `@Valid` errors, and security filters in milliseconds.\n• Spring Boot 3.4+ adds `MockMvcTester` for fluent AssertJ assertions (`assertThat(mvc.get().uri(...)).hasStatusOk()`).\n\n**Limitations & Pitfalls:**\n• `MockMvc` mocks the servlet container and does not open a real TCP socket—it cannot test HTTP/2, Tomcat connection timeouts, or WebFlux reactive controllers (use `WebTestClient` for WebFlux or `RANDOM_PORT` tests).",
            followUpQuestions: [
              {
                "question": "When should you use WebTestClient / TestRestTemplate instead of MockMvc?",
                "answer": "Use `WebTestClient` for Spring WebFlux reactive apps (`MockMvc` only supports Servlet MVC), or use `WebTestClient` / `TestRestTemplate` with `@SpringBootTest(webEnvironment = RANDOM_PORT)` when you need end-to-end testing over a real HTTP socket."
              },
              {
                "question": "Why might `MockMvc` pass Security tests that fail in real HTTP unless `.apply(springSecurity())` is wired explicitly?",
                "answer": "`@WebMvcTest` registers `SecurityMockMvcConfigurers.springSecurity()` automatically when Spring Security is on the classpath, whereas standalone `MockMvcBuilders` setups skip security filters unless you call `.apply(springSecurity())`. Always write explicit tests for `401`, `403`, and `400` validation responses."
              }
            ],
            importantTakeaways: [
              "`MockMvc` tests `DispatcherServlet`, routing, Jackson JSON, `@Valid`, and security filters without starting Tomcat.",
              "Use `.with(jwt())` or `@WithMockUser` from `spring-security-test` to test protected endpoints.",
              "Switch to `WebTestClient` or `TestRestTemplate` for WebFlux or real-port end-to-end HTTP tests."
            ],
            usedInProduction: "Standard controller testing tool across Spring MVC codebases for fast pull-request verification.",
            relatedTopics: ["sb-springboottest-vs-webmvctest", "sb-bean-validation", "sb-mockbean-vs-spybean"]
          }
        },
        {
          id: "sb-testing-mocks-vs-stubs",
          question: "Compare Mocks vs Stubs vs Spies vs Fakes in JUnit 5 and Mockito, and explain when to use @Mock vs @MockitoBean (@MockBean).",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-12-14",
          answer: {
            quickAnswer: "Stubs return canned data, Mocks verify that specific interactions happened, Spies wrap a real object to run real methods while recording calls, and Fakes are lightweight working implementations (like an in-memory map repository). Use plain `@Mock` for fast unit tests without Spring, and `@MockitoBean` (`@MockBean`) only when replacing a bean inside a Spring `ApplicationContext`.",
            mentalModel: "Think of testing a movie stunt scene:\n• **Stub**: A cardboard cutout that always gives the same scripted reply (`when(...).thenReturn(...)`).\n• **Mock**: A stunt double whose choreography you grade afterward (`verify(repo).save(...)`).\n• **Spy**: The real actor performing on set while a camera records every move (`@Spy`).\n• **Fake**: A working practice stage (like an in-memory `HashMap` store) that behaves like the real database without network I/O.",
            whatItIs: "Understanding the four test doubles and where Spring's annotations fit keeps tests fast and reliable:\n1. **Stub (State Verification)**: Returns pre-programmed values so the class under test can proceed. You assert on the **return value or resulting state**, not on how many times the stub was called.\n2. **Mock (Behavior Verification)**: A programmable test double where you assert **interactions**—for example, `verify(emailClient, times(1)).sendReceipt(orderId)`.\n3. **Spy (Partial Real Object)**: Wraps a **real** instance (`@Spy` or `Mockito.spy(realObj)`). Real methods execute unless you explicitly override one with `doReturn(...).when(spy).method(...)`.\n4. **Fake (Working Lightweight Implementation)**: A real Java class implementing the same interface (e.g., `InMemoryOrderRepository` backed by `ConcurrentHashMap`)—faster than a database and less brittle than mocking 10 repository methods.\n5. **`@Mock` vs `@MockitoBean` (`@MockBean`)**:\n   - Use **`@Mock`** with `@ExtendWith(MockitoExtension.class)` for pure unit tests—zero Spring context boots, running in milliseconds.\n   - Use **`@MockitoBean`** (introduced in Spring Boot 3.4 to replace `@MockBean`) only in `@WebMvcTest` or `@SpringBootTest` when you need Spring's container to inject a mock into real Spring-wired beans.\n\n**Concrete Example:**\nTesting `OrderService` directly? Use `@Mock PaymentGateway` + `@InjectMocks OrderService` (runs in 15ms). Testing `OrderController` validation and JSON serialization? Use `@WebMvcTest(OrderController.class)` with `@MockitoBean OrderService`.",
            whyItExists: "Teams often reach for `@MockBean` / `@SpringBootTest` everywhere, slowing CI builds by 10x, or overuse Mocks to assert every internal method call—making tests break whenever you refactor private implementation details.",
            comparisonTable: {
              title: "Mocks vs Stubs vs Spies vs Fakes (and Spring Annotations)",
              headers: ["Test Double / Annotation", "Runs Real Code?", "Primary Purpose", "Spring Context Needed?"],
              rows: [
                ["**Stub** (`when().thenReturn()`)", "❌ No", "Provide canned return values for state assertions", "❌ No"],
                ["**Mock** (`@Mock` + `verify()`)", "❌ No", "Verify specific method calls & arguments", "❌ No"],
                ["**Spy** (`@Spy`)", "✅ Yes (unless stubbed)", "Run real object while spying/overriding one method", "❌ No"],
                ["**Fake** (`InMemoryRepo`)", "✅ Yes (simplified)", "Working in-memory substitute for DB/queue", "❌ No"],
                ["**`@MockitoBean`** (`@MockBean`)", "❌ No", "Replace a real bean inside Spring `ApplicationContext`", "✅ Yes (`@WebMvcTest` / `@SpringBootTest`)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Pure Unit Test: @Mock + @Spy (Zero Spring Context, runs in milliseconds)\n@ExtendWith(MockitoExtension.class)\nclass OrderServiceUnitTest {\n    @Mock private PaymentGateway paymentGateway; // Stub + Mock\n    @Spy  private PriceCalculator calculator = new PriceCalculator(); // Real logic!\n    @InjectMocks private OrderService orderService;\n\n    @Test\n    void chargesAndVerifiesInteraction() {\n        // Stubbing: return canned response\n        when(paymentGateway.charge(any())).thenReturn(Receipt.approved(\"tx-1\"));\n\n        OrderResult result = orderService.placeOrder(new OrderRequest(\"SKU-1\", 2));\n\n        assertThat(result.status()).isEqualTo(\"PAID\");        // State check\n        verify(calculator).applyTax(any());                     // Spy ran real code + verified\n        verify(paymentGateway, times(1)).charge(any());         // Mock interaction check\n    }\n}\n\n// 2. Web Slice Test: @MockitoBean (Boot 3.4+ replacement for @MockBean)\n@WebMvcTest(OrderController.class)\nclass OrderControllerSliceTest {\n    @Autowired private MockMvc mockMvc;\n    @MockitoBean private OrderService orderService; // Replaces bean in Spring Context\n\n    @Test\n    void returns200WhenOrderExists() throws Exception {\n        when(orderService.findById(42L)).thenReturn(new OrderDto(42L, \"PAID\"));\n        mockMvc.perform(get(\"/api/v1/orders/42\")).andExpect(status().isOk());\n    }\n}",
              explanation: "Notice the rule of thumb: with `@Spy`, prefer `doReturn(...).when(spy).method()` when overriding a method so the real method isn't accidentally invoked during stubbing."
            },
            tradeoffs: "**Advantages:**\n• Pure `@Mock` / `@Spy` / Fake unit tests keep feedback loops under a second.\n• `@MockitoBean` isolates external HTTP or messaging beans inside `@WebMvcTest` and `@SpringBootTest`.\n\n**Limitations & Pitfalls:**\n• Mocking everything with `verify()` couples tests to internal implementation details—prefer asserting return values and using Fakes for complex repositories.\n• Declaring different `@MockitoBean` sets across `@SpringBootTest` classes breaks Spring TestContext caching and forces repeated context startups.",
            followUpQuestions: [
              {
                question: "Why should you use `doReturn(val).when(spy).method()` instead of `when(spy.method()).thenReturn(val)` on a Spy?",
                answer: "In `when(spy.method())`, Java actually invokes `spy.method()` *before* Mockito intercepts it—which can trigger side effects or `NullPointerException`s. `doReturn(val).when(spy).method()` tells Mockito to stub the call without executing the real method."
              },
              {
                question: "When is a Fake better than a Mockito Mock?",
                answer: "When you have a stateful dependency like a repository or cache used across dozens of tests. An `InMemoryUserRepository` Fake enforces real contract behavior (e.g., unique email checks, `Optional` returns) without repeating brittle `when(...).thenReturn(...)` boilerplate."
              }
            ],
            importantTakeaways: [
              "Stubs supply canned answers; Mocks verify interactions; Spies wrap real objects; Fakes provide lightweight working implementations.",
              "Default to `@Mock` (`@ExtendWith(MockitoExtension.class)`) for unit tests—zero Spring startup overhead.",
              "Reserve `@MockitoBean` (`@MockBean` before Boot 3.4) for Spring slice/integration tests, and share definitions on a base class to keep context caching intact."
            ],
            usedInProduction: "Used across Java/Spring Boot codebases to keep 70%+ of the test suite running in under 5 seconds locally and in CI.",
            relatedTopics: ["sb-testing-overview", "sb-mockbean-vs-spybean", "sb-phase1-junit-mockito"]
          }
        }
      ]
    },
    {
      id: "spring-boot-3-cloud-native",
      title: "Spring Boot 3, GraalVM & Kubernetes",
      questions: [
        {
          id: "sb-spring-boot-3-migration",
          question: "What are the major architectural breaking changes in Spring Boot 3.0 that developers must know?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Boot 3 requires Java 17+, renames Jakarta EE packages from `javax.*` to `jakarta.*`, upgrades to Spring Security 6 (`SecurityFilterChain` Lambda DSL), drops automatic trailing-slash matching (`/users/` != `/users`), and replaces Sleuth with Micrometer Tracing.",
            mentalModel: "Think of upgrading a country's railway network:\n• Every old `javax.*` train car has to switch couplers to **`jakarta.*`**.\n• Java 8/11 engines are retired in favor of a `Java 17+` baseline so modern high-speed features—Virtual Threads, Records, GraalVM AOT, and OpenTelemetry—run natively everywhere.",
            whatItIs: "Upgrading from Spring Boot 2.7 to Spring Boot 3.x centers on six breaking changes:\n1. **Java 17+ Baseline**: Java 8 and 11 are no longer supported (Java 21 LTS is ideal for Virtual Threads).\n2. **`javax.*` -> `jakarta.*`**: Jakarta EE 10 renames `javax.persistence`, `javax.validation`, and `javax.servlet` to `jakarta.*`. Core JDK packages like `javax.sql.*` and `javax.crypto.*` stay `javax.*`.\n3. **Spring Security 6**: Remove `WebSecurityConfigurerAdapter` and switch to `@Bean SecurityFilterChain`, `authorizeHttpRequests()`, `requestMatchers()`, and Lambda DSL.\n4. **Strict Trailing-Slash Matching**: `GET /users/` no longer matches `@GetMapping(\"/users\")` automatically—it returns `404` unless mapped explicitly.\n5. **Auto-Configuration Discovery**: `META-INF/spring.factories` is replaced by `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.\n6. **Observability**: Spring Cloud Sleuth is replaced by Micrometer Tracing with OpenTelemetry or Zipkin bridges.\n\n**Concrete Example:**\nAn existing `@Entity` using `javax.persistence.Entity` and `@GetMapping(\"/users\")` fails compilation and breaks `/users/` calls until OpenRewrite migrates `jakarta.persistence.Entity` and routes are aligned.",
            whyItExists: "Oracle transferred Java EE governance to the Eclipse Foundation as Jakarta EE (`jakarta.*`), and Spring Framework 6 adopted modern Java 17, GraalVM AOT, and OpenTelemetry standards across the entire ecosystem.",
            comparisonTable: {
              title: "Spring Boot 2.x vs Spring Boot 3.x Breaking Changes",
              headers: ["Area", "Spring Boot 2.x", "Spring Boot 3.x"],
              rows: [
                ["Minimum Java", "Java 8 / 11", "**Java 17+** (Java 21 recommended)"],
                ["EE Package Namespace", "`javax.persistence.*`, `javax.servlet.*`", "**`jakarta.persistence.*`**, **`jakarta.servlet.*`**"],
                ["Security Config", "`WebSecurityConfigurerAdapter`", "**`@Bean SecurityFilterChain` + Lambda DSL**"],
                ["Auto-Config File", "`META-INF/spring.factories`", "`AutoConfiguration.imports`"],
                ["Trailing Slash (`/users/`)", "Matched `/users` automatically", "**Returns `404` unless explicitly mapped**"],
                ["Distributed Tracing", "Spring Cloud Sleuth", "**Micrometer Tracing (OTel)**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Boot 2.x -> Boot 3.x import update:\n// ❌ import javax.persistence.Entity;\n// ❌ import javax.validation.constraints.NotBlank;\nimport jakarta.persistence.Entity;\nimport jakarta.validation.constraints.NotBlank;\n\n// Trailing slash fix on Controller:\n@GetMapping({\"/users\", \"/users/\"}) // Explicit instead of global deprecated flag!\npublic List<UserDto> listUsers() { return userService.findAll(); }",
              explanation: "Automate 90% of `javax.*` -> `jakarta.*` renames, property updates, and JUnit/Security upgrades by running the OpenRewrite `UpgradeSpringBoot_3_0` Maven or Gradle recipe instead of editing files by hand."
            },
            tradeoffs: "**Advantages:**\n• Unlocks Java 21 Virtual Threads, Micrometer OpenTelemetry tracing, `@HttpExchange`, and GraalVM AOT.\n• OpenRewrite automates most mechanical code and YAML changes.\n\n**Limitations & Pitfalls:**\n• Any third-party library still compiled against `javax.servlet` (such as legacy Springfox Swagger 2) throws `ClassNotFoundException` at runtime—migrate to `springdoc-openapi` v2+.",
            followUpQuestions: [
              {
                "question": "Should every javax import in a Java project be changed to jakarta?",
                "answer": "No. Only Jakarta EE packages (`persistence`, `servlet`, `validation`, `annotation`, `mail`, `transaction`) moved to `jakarta.*`. Core JDK packages like `javax.sql.DataSource`, `javax.crypto.*`, and `javax.net.ssl.*` remain `javax.*`."
              },
              {
                "question": "Why did Spring Boot 3 drop legacy `javax.*` packages for `jakarta.*` across Entities, Servlets & Validators?",
                "answer": "Oracle transferred Java EE to the Eclipse Foundation under the Jakarta EE name (`jakarta.*`) and froze the `javax.*` trademarked namespace for enterprise APIs, requiring entities, servlets, and `@Valid` annotations to migrate to `jakarta.*`."
              }
            ],
            importantTakeaways: [
              "Spring Boot 3 requires Java 17+, `jakarta.*` EE imports, and Spring Security 6 Lambda DSL.",
              "Trailing slashes (`/users/`) no longer match `/users` automatically.",
              "Keep JDK packages (`javax.sql.*`, `javax.crypto.*`) as `javax.*`, and use OpenRewrite to automate migration."
            ],
            usedInProduction: "Completed across enterprise Java organizations since Spring Boot 2.7 reached open-source End of Support in November 2023.",
            relatedTopics: ["sb-security-filter-chain-dsl", "sb-auto-how-it-works", "sb-graalvm-aot-native-image"]
          }
        },
        {
          id: "sb-graalvm-aot-native-image",
          question: "How does GraalVM Ahead-Of-Time (AOT) Native Image work in Spring Boot 3, and what are its pros and cons?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Standard JVM apps scan classes and build proxies via reflection on every startup. Spring AOT + GraalVM Native Image shifts bean wiring to compile time and compiles a standalone binary—cutting startup to ~50ms and idle RAM to ~40–100MB, at the cost of slower builds and lower peak JIT throughput.",
            mentalModel: "Think of flat-pack versus pre-welded furniture:\n• **Standard JVM**: Ships a flat-pack kit—every time a pod boots, the JVM unpacks boxes, reads instructions (`classpath scanning`), and warms up (`JIT`).\n• **GraalVM Native Image**: Ships pre-welded from the factory—boots in `~50ms` using minimal memory.",
            whatItIs: "GraalVM Native Image trades runtime dynamism for instant cold starts through three rules:\n1. **Build-Time AOT Wiring**: During `./mvnw -Pnative`, Spring AOT evaluates `@Conditional` rules, bean definitions, and AOP proxies at compile time and generates explicit Java factory code.\n2. **Closed-World Assumption**: GraalVM analyzes reachable code statically and strips unused classes—dynamic runtime class loading and unregistered reflection will fail unless declared.\n3. **Runtime Hints**: Dynamic reflection (`Class.forName`), JDK proxies, or SQL resource files require a `RuntimeHintsRegistrar` (though Spring Data, Jackson Records, and `@Reflective` handle most cases automatically).\n\n**Concrete Example:**\nA Spring Boot REST service compiled with `./mvnw -Pnative native:compile` drops from a 3.2-second startup and 320MB RSS on HotSpot to a 45ms startup and 65MB RSS binary—ideal for scale-to-zero Cloud Run or AWS Lambda.",
            whyItExists: "Serverless functions (AWS Lambda, Cloud Run) and bursty edge workloads cannot tolerate 5–15 second JVM cold starts or 400MB baseline memory footprints per tiny container.",
            internalWorking: "1. `spring-boot:process-aot` boots an offline `GenericApplicationContext`, resolves `@Profile`/`@Conditional` metadata, and generates `*__BeanDefinitions` Java source files.\n2. GraalVM `native-image` performs static points-to reachability analysis across the app, Spring, and JDK libraries.\n3. It compiles reachable methods ahead-of-time into machine code with SubstrateVM (a lightweight runtime and GC) and writes a single OS executable.",
            comparisonTable: {
              title: "Standard JVM (HotSpot) vs GraalVM Native Image",
              headers: ["Aspect", "Standard JVM (OpenJDK 21)", "GraalVM Native Image (AOT)"],
              rows: [
                ["Cold Startup Time", "2 – 15 seconds", "**30 – 100 milliseconds!**"],
                ["Idle Memory Footprint", "250MB – 600MB", "**40MB – 100MB**"],
                ["Peak Long-Run Throughput", "**Highest** (C2 JIT optimizes hot loops)", "Slightly lower (~5–15%) under steady heavy load"],
                ["Build Time", "Fast (~10 seconds)", "Slow (**3–10 minutes** + 8GB+ build RAM)"],
                ["Best For", "Long-running high-throughput microservices", "AWS Lambda, scale-to-zero containers, CLI tools"]
              ]
            },
            flowDiagram: {
              title: "JVM Runtime Boot vs GraalVM Compile-Time AOT Native Build",
              subtitle: "Moving bean discovery and proxy generation from runtime to build time",
              steps: [
                { step: 1, title: "Standard Maven/Gradle Code + @SpringBootApplication", desc: "Normal Spring Boot 3 application", icon: "☕" }
              ],
              branches: {
                condition: "Which Packaging Mode Do You Choose?",
                options: [
                  {
                    label: "Standard JVM JAR (Recommended Default)",
                    badgeText: "🔥 PEAK JIT THROUGHPUT",
                    description: "Fast 10s build, great sustained RPS",
                    color: "blue",
                    steps: [
                      { step: "2a", title: "Scans & Proxies at Runtime (Or AppCDS)", desc: "2–5s boot; C2 JIT reaches top peak CPU speed", icon: "⚙️" }
                    ]
                  },
                  {
                    label: "GraalVM Native Image (-Pnative)",
                    badgeText: "⚡ 50ms INSTANT BOOT",
                    description: "Spring AOT pre-wires everything at build time",
                    color: "green",
                    steps: [
                      { step: "2b", title: "Generates Native OS Binary (~60MB RAM)", desc: "Ideal for AWS Lambda / serverless cold starts!", icon: "🚀" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "bash",
              code: "# 1. Build native Docker OCI image via Buildpacks (no local GraalVM needed!)\n./mvnw -Pnative spring-boot:build-image\n\n# 2. Or compile local native binary (with GraalVM installed):\n./mvnw -Pnative native:compile\n./target/order-service\n# -> Started OrderService in 0.045 seconds!",
              explanation: "Remember that AOT evaluates `@Profile` and classpath conditions at build time, and any custom dynamic reflection or resource loading requires `RuntimeHints`."
            },
            tradeoffs: "**Advantages:**\n• ~30–100ms cold startup and 40–100MB memory footprint for serverless and scale-to-zero workloads.\n• Smaller attack surface with unused code stripped.\n\n**Limitations & Pitfalls:**\n• Slow build times (3–10 minutes) needing 8GB+ build RAM.\n• Missing runtime C2 JIT speculative optimizations often yields lower peak sustained throughput (~15–25% lower) and stricter library compatibility than a standard OpenJDK 21 JVM with AppCDS.",
            followUpQuestions: [
              {
                "question": "What is RuntimeHintsRegistrar in Spring AOT?",
                "answer": "It is a configuration interface you implement to tell GraalVM which dynamic reflection classes, resource files (such as `*.sql` or templates), or serialization proxies must be preserved in the native executable."
              },
              {
                "question": "When does standard **JVM + AppCDS + Virtual Threads** still beat GraalVM Native Image cleanly?",
                "answer": "For long-running 24/7 Kubernetes APIs under heavy traffic, standard HotSpot JVM with AppCDS and Virtual Threads compiles in seconds, supports every Java agent/library, and uses runtime C2 JIT optimizations to deliver higher peak throughput than Native Image."
              }
            ],
            importantTakeaways: [
              "Spring AOT + GraalVM moves bean wiring to build time for ~50ms startups and ~50MB RAM.",
              "Best suited for AWS Lambda, Cloud Run scale-to-zero, and CLI tools.",
              "Keep 24/7 high-throughput microservices on OpenJDK 21 + AppCDS for faster builds and peak C2 JIT throughput."
            ],
            usedInProduction: "Used on AWS Lambda, Google Cloud Run scale-to-zero services, and Spring CLI tools; persistent 24/7 services largely stay on OpenJDK 21 + AppCDS.",
            relatedTopics: ["sb-startup-optimization-cds", "sb-docker-buildpacks", "sb-spring-boot-3-migration"]
          }
        },
        {
          id: "sb-docker-buildpacks",
          question: "How do Cloud Native Buildpacks work in Spring Boot and why are they preferred over custom Dockerfiles?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Cloud Native Buildpacks (`./mvnw spring-boot:build-image`) build hardened, non-root OCI container images without a custom `Dockerfile`. They split your Layered JAR into cached dependency layers and a tiny top application layer so code-only changes upload megabytes instead of a 100MB fat JAR.",
            mentalModel: "Think of shipping nested boxes:\n• **Naive `Dockerfile` (`COPY app.jar .`)**: Glues 90MB of third-party JARs and 2MB of your code into one solid block—every typo fix forces Docker to push all 92MB again.\n• **Buildpacks + Layered JAR**: Places libraries on lower cached layers and puts your 2MB app classes on the top layer so daily pushes are tiny.",
            whatItIs: "Paketo Cloud Native Buildpacks bake five production container best practices in automatically:\n1. **Zero `Dockerfile` Maintenance**: Pulls security-patched OS bases and tuned Eclipse Temurin OpenJDK images automatically.\n2. **Non-Root Security**: Configures an unprivileged non-root container user by default to pass Kubernetes pod security policies.\n3. **Automatic Container Memory Calculator**: Computes `-Xmx`, Metaspace, thread stacks, and direct memory from the pod's cgroup memory limit to prevent silent `OOMKill`.\n4. **Smart Layered JAR Caching**: Splits the image into `dependencies`, `spring-boot-loader`, `snapshot-dependencies`, and `application` layers.\n5. **GraalVM & Reproducible Builds**: Supports switching to native OCI images via `-Pnative`.\n\n**Concrete Example:**\nYou edit one controller method and run `./mvnw spring-boot:build-image`. Docker skips pushing the 85MB `dependencies` layer and uploads only the ~200KB `application` layer to your registry.",
            whyItExists: "Hand-written `Dockerfile`s frequently run as `root`, break Docker layer caching by copying a single fat JAR, or omit JVM container memory flags.",
            flowDiagram: {
              title: "How Spring Boot Layered JAR & Buildpacks Optimize Docker Builds",
              subtitle: "Smart caching across 5 OCI layers (bottom stays cached; only top layer rebuilds)",
              steps: [
                { step: 1, title: "Layer 1 & 2: OS Base + Security-Patched OpenJDK Runtime", desc: "Cached across builds; tuned memory flags auto-applied", icon: "🐧" },
                { step: 2, title: "Layer 3: Third-Party Dependencies (~85MB — Cached!)", desc: "Reused completely whenever pom.xml didn't change", icon: "📦" },
                { step: 3, title: "Layer 4: Spring Boot Loader + Snapshot Deps", desc: "Thin stable framework launcher", icon: "⚙️" },
                { step: 4, title: "Layer 5: Your Application Classes (~2MB Only!)", desc: "Only this tiny top layer pushes on daily code deploys!", icon: "🚀", highlight: true }
              ]
            },
            codeDemo: {
              language: "bash",
              code: "# Build hardened layered OCI container directly with zero Dockerfile:\n./mvnw spring-boot:build-image \\\n  -Dspring-boot.build-image.imageName=ghcr.io/revizo/order-api:1.2.0\n\n# Or extract layers manually if your org mandates custom Dockerfiles:\n# java -Djarmode=tools -jar app.jar extract --layers --launcher",
              explanation: "If your organization requires a custom `Dockerfile`, extract layers with `java -Djarmode=tools -jar app.jar extract --layers` inside a multi-stage build so you still preserve the 4-layer cache split."
            },
            tradeoffs: "**Advantages:**\n• Zero `Dockerfile` boilerplate, non-root defaults, automatic JVM memory sizing, and fast incremental layer pushes.\n• Uniform security patching across all microservices.\n\n**Limitations & Pitfalls:**\n• Adding custom OS packages (`ffmpeg`, headless Chromium, custom fonts) requires extra Paketo buildpack bindings or falling back to a custom multi-stage `Dockerfile` using extracted JAR layers.",
            followUpQuestions: [
              {
                "question": "Why does Paketo Buildpack memory calculator matter in Kubernetes?",
                "answer": "Instead of guessing `-Xmx`, Paketo's memory calculator reads the container's cgroup memory limit, subtracts thread stacks, Metaspace, code cache, and direct memory, and sets a safe `-Xmx` automatically so Kubernetes does not `OOMKill (137)` the pod."
              },
              {
                "question": "How do Spring Boot **Layered JARs (`spring-boot:build-image`)** speed CI/CD pushes dramatically?",
                "answer": "By placing rarely changing third-party `dependencies` (~50–85MB) in bottom layers and fast-changing `application` classes (~200KB–2MB) on top, 99% of daily CI pushes only upload tiny top-layer deltas."
              }
            ],
            importantTakeaways: [
              "`spring-boot:build-image` creates non-root, memory-tuned OCI containers with zero `Dockerfile`.",
              "Layered JARs isolate dependencies from application code for fast CI/CD image pushes.",
              "Use `jarmode=tools` `extract --layers` if your org requires custom `Dockerfile`s."
            ],
            usedInProduction: "Standard container build pipeline across enterprise teams using Spring Boot Maven or Gradle plugins with Paketo Buildpacks.",
            relatedTopics: ["sb-graalvm-aot-native-image", "sb-startup-optimization-cds", "sb-memory-cpu-troubleshooting"]
          }
        },
        {
          id: "sb-kubernetes-probes",
          question: "How do Kubernetes Liveness and Readiness Probes integrate with Spring Boot Actuator?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Boot Actuator splits Kubernetes health into `/actuator/health/liveness` (is the JVM state intact? Failure restarts the pod) and `/actuator/health/readiness` (can it serve traffic? Failure removes it from the load balancer). Never include external databases or Redis in Liveness.",
            mentalModel: "Think of a hospital operating room:\n• **Liveness (`/health/liveness`)**: Checking the surgeon's pulse—if broken, call emergency recovery (restart the pod).\n• **Readiness (`/health/readiness`)**: Checking whether the operating room is stocked and sterilized—if not ready yet, keep patients waiting in the lobby (pause traffic) without firing the surgeon.",
            whatItIs: "Kubernetes manages pod lifecycles using three distinct probes:\n1. **Startup Probe**: Runs only while the container boots (e.g., up to `60s` for slow Flyway migrations) and suppresses Liveness checks until startup completes.\n2. **Liveness Probe (`/actuator/health/liveness`)**: Checks internal `LivenessState` (`CORRECT` vs `BROKEN`). Keep it 100% local to the JVM—never check Postgres, Redis, or Kafka here.\n3. **Readiness Probe (`/actuator/health/readiness`)**: Checks `ReadinessState` (`ACCEPTING_TRAFFIC` vs `REFUSING_TRAFFIC`) plus essential dependencies like `db` and `redis`. Failing Readiness removes the pod IP from Service endpoints without restarting it.\n\n**Concrete Example:**\nPostgreSQL undergoes a 10-second primary failover. `/health/readiness` returns `503` so Kubernetes stops sending traffic to pods temporarily, while `/health/liveness` stays `200 UP`—preventing a 50-pod restart storm.",
            whyItExists: "Wiring a database check into Kubernetes Liveness turns a brief 8-second Postgres or Redis blip into a catastrophic cluster-wide restart storm, killing every microservice pod at the exact moment recovery starts.",
            comparisonTable: {
              title: "Kubernetes Liveness vs Readiness vs Startup Probes",
              headers: ["Probe", "Actuator URL", "Action on Failure", "Check DB / Redis Inside?"],
              rows: [
                ["**Startup**", "`/actuator/health/liveness`", "Waits until `failureThreshold` expires before enabling Liveness", "❌ No"],
                ["**Liveness**", "`/actuator/health/liveness`", "**Restarts container (`Kill`)**", "❌ **NEVER!**"],
                ["**Readiness**", "`/actuator/health/readiness`", "**Removes pod IP from Load Balancer** (keeps alive)", "✅ **Yes (DB / Redis / Critical APIs)**"]
              ]
            },
            flowDiagram: {
              title: "Kubernetes Liveness vs Readiness Probe Behavior",
              subtitle: "Why DB outages must trip Readiness (pause traffic) — NEVER Liveness (restart storm)!",
              steps: [
                { step: 1, title: "Kubernetes Kubelet Polls Actuator Health Probes", desc: "Runs periodically over internal port 8081", icon: "☸️" }
              ],
              branches: {
                condition: "Which Probe Fails & What Does K8s Do?",
                options: [
                  {
                    label: "Readiness Fails (/health/readiness)",
                    badgeText: "⚠️ PAUSE TRAFFIC (SAFE)",
                    description: "e.g., Database / Redis temporarily down or warming up",
                    color: "amber",
                    steps: [
                      { step: "2a", title: "K8s Removes Pod from Load Balancer Endpoints", desc: "Pod stays running & recovers immediately when DB returns!", icon: "⏸️" }
                    ]
                  },
                  {
                    label: "Liveness Fails (/health/liveness)",
                    badgeText: "🔄 RESTART POD",
                    description: "JVM internal state corrupted / deadlocked",
                    color: "red",
                    steps: [
                      { step: "2b", title: "K8s Terminates & Restarts Container Cleanly", desc: "Only triggered by broken JVM state (never by DB blips!)", icon: "♻️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml — Include DB/Redis ONLY in Readiness group!\nmanagement:\n  endpoint:\n    health:\n      probes:\n        enabled: true\n      group:\n        readiness:\n          include: readinessState,db,redis # Liveness keeps livenessState ONLY!\n\n# Kubernetes Pod YAML:\n# startupProbe: { httpGet: { path: /actuator/health/liveness, port: 8081 }, failureThreshold: 20, periodSeconds: 3 }\n# readinessProbe: { httpGet: { path: /actuator/health/readiness, port: 8081 }, periodSeconds: 5 }\n# livenessProbe:  { httpGet: { path: /actuator/health/liveness,  port: 8081 }, periodSeconds: 10 }",
              explanation: "Adding a `startupProbe` (`20 * 3s = 60s` startup window) prevents slow Hibernate initialization or Flyway migrations from triggering an infinite `CrashLoopBackOff`."
            },
            tradeoffs: "**Advantages:**\n• Prevents cascading pod restart storms when downstream databases or caches hiccup.\n• `startupProbe` protects slow-booting apps while keeping steady-state `livenessProbe` detection fast.\n\n**Limitations & Pitfalls:**\n• Never add `db`, `redis`, or external APIs to `management.endpoint.health.group.liveness.include`.\n• When moving Actuator to `management.server.port=8081`, remember to update all three probe ports in Kubernetes YAML to `8081`.",
            followUpQuestions: [
              {
                "question": "How can Java code temporarily stop receiving Kubernetes traffic without shutting down?",
                "answer": "Publish `AvailabilityChangeEvent.publish(publisher, this, ReadinessState.REFUSING_TRAFFIC)`. Actuator's `/actuator/health/readiness` immediately returns `503` so Kubernetes drains traffic while `/health/liveness` remains `200 UP`."
              },
              {
                "question": "Why did Spring Boot 2.3+ introduce separate **`startupProbe`** vs `livenessProbe`?",
                "answer": "Apps with slow Hibernate metadata building or Flyway migrations used to get killed mid-boot by short `livenessProbe` timeouts. A `startupProbe` grants a generous boot window (such as 60–120 seconds) before handing over to a tight 10-second `livenessProbe`."
              }
            ],
            importantTakeaways: [
              "Liveness failure restarts the pod; Readiness failure only removes it from load balancing.",
              "Include `db`/`redis` only in `readiness`—never in `liveness`.",
              "Use `startupProbe` for slow Hibernate/Flyway boots so Kubernetes doesn't kill pods prematurely."
            ],
            usedInProduction: "Standard Kubernetes Helm deployment configuration across cloud-native Spring Boot platforms.",
            relatedTopics: ["sb-graceful-shutdown", "sb-custom-health-indicator", "sb-actuator-overview"]
          }
        },
        {
          id: "sb-startup-optimization-cds",
          question: "How do you optimize Spring Boot startup time using Application Class Data Sharing (AppCDS) and JVM tuning?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "AppCDS (Application Class Data Sharing) runs a quick training pass during your Docker build (`-Dspring.context.exit=onRefresh`), saves pre-parsed class metadata to a `.jsa` archive, and memory-maps it at runtime—cutting JVM startup by 35–50% without GraalVM Native Image limitations.",
            mentalModel: "Think of referencing a 20,000-word dictionary:\n• **Normal JVM Boot**: Reads, verifies, and parses every class file from scratch on every pod restart.\n• **AppCDS**: Generates a pre-indexed memory snapshot (`application.jsa`) during `docker build` so production pods `mmap` it straight into RAM instantly.",
            whatItIs: "Three practical techniques speed up standard JVM Spring Boot startup without switching to Native Image:\n1. **AppCDS (Best All-Rounder in Boot 3.3+)**: Extract the layered JAR with `jarmode=tools`, run one training pass with `-XX:ArchiveClassesAtExit=application.jsa` and `-Dspring.context.exit=onRefresh`, then boot production with `-XX:SharedArchiveFile=application.jsa`.\n2. **Spring AOT on Standard JVM (`-Dspring.aot.enabled=true`)**: Pre-generates bean wiring code at build time while keeping full HotSpot JVM libraries and debuggers.\n3. **`-XX:TieredStopAtLevel=1` (Local Dev / Short CLI Only)**: Disables heavy C2 JIT compilation to boot faster, though you should never use it on sustained high-CPU production APIs.\n\n**Concrete Example:**\nA Spring Boot 3.3 service loading 18,000 classes boots in 4.2 seconds normally; after generating `application.jsa` during the Docker build, cold pod startup drops to ~2.3 seconds while retaining full C2 JIT peak throughput.",
            whyItExists: "Enterprise Spring Boot services load 15,000–25,000 classes on boot. AppCDS speeds up Kubernetes autoscaling cold starts significantly while avoiding GraalVM Native Image's slow builds, reflection hints, and lower peak throughput.",
            internalWorking: "1. `-Dspring.context.exit=onRefresh` boots Spring just far enough to load classes, register bean definitions, and exit cleanly *before* opening Tomcat ports or database connections.\n2. `-XX:ArchiveClassesAtExit=application.jsa` writes the JVM's internal `Klass` metadata structures into a binary CDS archive.\n3. In production, `-XX:SharedArchiveFile=application.jsa` uses OS `mmap` to map pre-verified class metadata straight into memory (and even shares read-only pages across processes), skipping bytecode verification and parsing.",
            flowDiagram: {
              title: "How AppCDS Accelerates Spring Boot Container Startup",
              subtitle: "Training once during Docker build -> instant mmap on every Kubernetes boot",
              steps: [
                { step: 1, title: "During Docker Build: Extract & Run CDS Training", desc: "java -XX:ArchiveClassesAtExit=app.jsa -Dspring.context.exit=onRefresh", icon: "🏗️" },
                { step: 2, title: "JVM Saves Pre-Parsed Class Metadata -> app.jsa", desc: "Exits right before starting Tomcat/DB connections!", icon: "💾" },
                { step: 3, title: "Pod Starts in Prod: -XX:SharedArchiveFile=app.jsa", desc: "OS memory-maps pre-verified classes straight into RAM", icon: "⚡", highlight: true },
                { step: 4, title: "35%–50% Faster Boot + Full Peak JIT Performance", desc: "Retains full Java ecosystem compatibility & debuggers!", icon: "🚀" }
              ]
            },
            codeDemo: {
              language: "bash",
              code: "# Spring Boot 3.3+ Automated CDS Build Steps (inside Dockerfile):\njava -Djarmode=tools -jar target/app.jar extract --destination app\ncd app\n\n# 1. Training run (does NOT connect to DB or open HTTP port — exits on refresh!):\njava -XX:ArchiveClassesAtExit=application.jsa -Dspring.context.exit=onRefresh -jar app.jar\n\n# 2. Production ENTRYPOINT command:\njava -XX:SharedArchiveFile=application.jsa -jar app.jar",
              explanation: "Passing `-Dspring.context.exit=onRefresh` exits right after loading classes and bean definitions, generating `application.jsa` safely during `docker build` without needing live Postgres or Redis connections."
            },
            tradeoffs: "**Advantages:**\n• Cuts cold JVM startup by ~35–50% with zero reflection hints or library restrictions.\n• Keeps full HotSpot C2 JIT peak throughput, JFR profiling, and standard debugging.\n\n**Limitations & Pitfalls:**\n• **Strict environment match**: The `.jsa` archive must be generated on the exact same OS, CPU architecture (`amd64` vs `arm64`), and JDK version as production—always generate it inside the `Dockerfile` build stage.",
            followUpQuestions: [
              {
                "question": "What is Project CRaC (Coordinated Restore at Checkpoint)?",
                "answer": "Project CRaC checkpoints a warmed-up JVM in memory and saves its state to disk, allowing new containers to restore in under 50ms with both instant startup and already-warmed JIT machine code."
              },
              {
                "question": "How does Project Leyden / Java 21+ **AppCDS** work seamlessly with Spring Boot 3.3+ (`-Dspring.context.exit=onRefresh`)?",
                "answer": "A single dry-run training pass during `docker build` exits before opening sockets and writes pre-verified class metadata to `application.jsa`. At runtime, the JVM memory-maps that archive via OS `mmap`, cutting cold startup by ~30–50% with zero AOT reflection limits."
              }
            ],
            importantTakeaways: [
              "AppCDS (`-Dspring.context.exit=onRefresh` + `.jsa`) cuts JVM startup ~35–50% with full HotSpot compatibility.",
              "Always build `application.jsa` inside the target Docker stage so OS, CPU arch, and JDK match exactly.",
              "Prefer AppCDS + OpenJDK 21 over Native Image for long-running high-throughput Kubernetes pods."
            ],
            usedInProduction: "Adopted on Spring Boot 3.3+ Kubernetes workloads that want faster HPA pod autoscaling without GraalVM Native Image trade-offs.",
            relatedTopics: ["sb-graalvm-aot-native-image", "sb-docker-buildpacks", "sb-scn-1"]
          }
        }
      ]
    }
  ]
};
