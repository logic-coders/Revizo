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
            quickAnswer: "Spring Boot Actuator (`spring-boot-starter-actuator`) exposes ready-made production monitoring HTTP endpoints like `/actuator/health`, `/actuator/metrics`, `/actuator/prometheus`, and `/actuator/loggers`. For security, only `/health` is exposed over HTTP by default.",
            mentalModel: "Think of a car dashboard:\n• Your REST APIs are the engine driving users forward.\n• **Actuator** is the cockpit dashboard showing engine temperature (`/health`), speed & RPM (`/prometheus`), and live diagnostics (`/loggers`) without taking the car apart!",
            whatItIs: "**The 6 Essential Production Endpoints:**\n• **`/actuator/health`**: Tells Kubernetes/Load Balancers if app + Postgres + Redis are UP (`200`) or DOWN (`503`).\n• **`/actuator/prometheus`**: Exposes JVM memory, GC, HTTP latencies, and HikariCP metrics for Prometheus/Grafana.\n• **`/actuator/metrics`**: Inspect individual metric values cleanly.\n• **`/actuator/info`**: Shows Git commit hash, branch, and app version.\n• **`/actuator/loggers`**: Change `INFO -> DEBUG` live in production without restarting!\n• **`/actuator/conditions`**: Shows exactly why every Auto-Configuration matched or skipped.",
            whyItExists: "• Before Actuator, every team wrote custom `/ping` health servlets and lacked unified JVM, DB pool, and HTTP latency telemetry.",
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
              explanation: "Putting Actuator on `management.server.port: 8081` lets Prometheus scrape metrics inside the cluster while preventing public internet access."
            },
            tradeoffs: "• **Critical Security Trap**: Never put `management.endpoints.web.exposure.include=*` on a public-facing port — `/heapdump` and `/env` can leak secrets!",
            followUpQuestions: [
              {
                "question": "How does Actuator hide secret values in /actuator/env?",
                "answer": "• In Spring Boot 3, Actuator masks **all** property values in `/env` and `/configprops` by default (`show-values: never`) unless explicitly authorized."
              },
              {
                "question": "Why expose `/actuator/health` publicly on load balancers while isolating `/actuator/env`, `/heapdump`, and `/mappings` strictly to internal management ports?",
                "answer": "`/actuator/env` leaks decrypted properties/hostnames and `/heapdump` exposes live customer PII + JWT secrets in RAM! Isolate via `management.server.port=8081` (blocked externally at Kubernetes Ingress) + strict RBAC."
              }
            ],
            usedInProduction: "• Installed in 100% of production Kubernetes Spring Boot apps to power Prometheus alerts and Kubernetes health probes.",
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
            quickAnswer: "Create a `@Component` implementing `HealthIndicator` and override `health()`. Return `Health.up()` when a dependency check succeeds, or `Health.down().withDetail(\"error\", ...)` when it fails. Spring Boot automatically aggregates every `HealthIndicator` into `/actuator/health`.",
            mentalModel: "Think of a pilot's pre-flight checklist:\n• Spring automatically checks built-in gauges (Postgres, Redis, Disk Space).\n• A custom **`HealthIndicator`** adds your own gauge (e.g., Stripe API reachable?) — if a vital gauge turns RED, `/actuator/health` reports `DOWN` (`503`).",
            whatItIs: "**How Health Aggregation Works:**\n• Spring Boot auto-creates indicators for `DataSource`, `Redis`, `Kafka`, and `DiskSpace`.\n• Registering your own `HealthIndicator` bean adds a new key inside `/actuator/health` (for `StripeHealthIndicator`, key = `stripe`).\n• **Important Probe Rule**: Tie external checks to **Readiness** (`readiness`), NEVER **Liveness** (`liveness`) — otherwise if Stripe goes down for 10 seconds, Kubernetes restarts all your pods unnecessarily!",
            whyItExists: "• Ensures Kubernetes stops routing traffic (`503` on Readiness) to any pod that loses access to an essential downstream dependency.",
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
              explanation: "Always enforce a short timeout (<2s) inside `HealthIndicator` — or cache health status briefly — so slow external endpoints don't stall Kubernetes probes!"
            },
            tradeoffs: "• **Latency Trap**: Calling an external third-party API on every `/health` ping adds external traffic and latency — wrap with a tiny 2s timeout and keep non-critical checks out of `liveness`.",
            followUpQuestions: [
              {
                "question": "What should you implement for WebFlux reactive applications?",
                "answer": "• Implement **`ReactiveHealthIndicator`** returning `Mono<Health>` so health checks never block Netty's event loop."
              },
              {
                "question": "How does a slow external `HealthIndicator` accidentally crash your whole Kubernetes service if queried directly by Liveness Probes?",
                "answer": "Liveness checks run on short `1–3s` timeouts; if Redis pauses cleanly during failover and fails `/health/liveness`, Kubernetes kills and restarts all healthy pods (`CrashLoopBackOff`)! Wire custom dependency health strictly to **`readinessState` / `readiness`** group!"
              }
            ],
            usedInProduction: "• Used in payment gateways and cloud adapters to surface dependency health cleanly in Ops dashboards.",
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
            quickAnswer: "Add `micrometer-registry-prometheus` and inject `MeterRegistry`. Use a **`Counter`** for totals that only go up (orders placed), a **`Gauge`** for numbers that go up and down (queue size, active users), and a **`Timer`** (or `@Timed`) for latency percentiles (p95, p99).",
            mentalModel: "Think of a car dashboard:\n• **`Counter`**: Odometer (total miles driven — only increases).\n• **`Gauge`**: Speedometer / Fuel level (goes up and down right now).\n• **`Timer`**: Lap stopwatch (measures how many laps ran + p95/p99 durations).",
            whatItIs: "**The 3 Essential Metric Types:**\n• **`Counter`**: Monotonically increasing count (`orders.completed.total`). Reset only on pod restart.\n• **`Gauge`**: Instant snapshot value (`inventory.stock.available`, `hikaricp.connections.active`).\n• **`Timer`**: Records BOTH execution count AND duration latency buckets (p50, p95, p99) — great for SLAs!\n• **Prometheus Endpoint**: Micrometer exposes all metrics automatically at `GET /actuator/prometheus`.",
            whyItExists: "• Logs show *why* one request failed; **metrics** tell you 5xx rate crossed 2% across all pods and trigger automated PagerDuty / Grafana alerts.",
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
              explanation: "Enabling `publishPercentiles(0.95, 0.99)` (or `publishPercentileHistogram()`) gives accurate tail-latency Grafana graphs rather than misleading simple averages."
            },
            tradeoffs: "• **High Cardinality Bomb (Critical!)**: NEVER put `userId`, `orderId`, or raw URL IDs (`/users/12345`) into `.tag(...)`!\n• Every unique tag creates a permanent new time-series in Prometheus memory, easily crashing the Prometheus server!",
            followUpQuestions: [
              {
                "question": "How do you avoid high-cardinality metrics explosion in Micrometer?",
                "answer": "• Restrict tags to tiny fixed sets (`status=200/500`, `region=us-east`, `tier=pro`).\n• Put unique IDs (`userId`, `orderId`) into **Logs (`MDC`)** or **Traces**, never into Metric tags!"
              },
              {
                "question": "Why avoid concatenating user IDs (`\"api.calls.\" + userId`) into Micrometer metric names or `.tag(\"userId\", id)`?",
                "answer": "High-cardinality user ID tags explode millions of distinct Prometheus TSDB series exhausting container RAM overnight—keep Micrometer tags strictly bounded (`status=200|500`, `endpoint=/v1/orders`)."
              }
            ],
            usedInProduction: "• Powers production Grafana SLA dashboards and PagerDuty latency/error alerts across every Kubernetes cluster.",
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
            quickAnswer: "Send a `POST /actuator/loggers/{packageName}` request with JSON body `{\"configuredLevel\": \"DEBUG\"}`. Spring Boot switches Logback/Log4j2 immediately in live memory — helping you debug a live bug and then flip right back to `INFO` (`null`) with zero downtime.",
            mentalModel: "Think of adjusting volume on a live radio:\n• Instead of turning the whole radio off and rebuilding it (`redeploying pods`), you simply turn the volume knob up to `DEBUG` for 5 minutes to hear a package clearly, then turn it back down to `INFO`!",
            whatItIs: "**Step-by-Step Live Debugging Without Restarting:**\n1. **Inspect Current Level**: `GET /actuator/loggers/com.company.payment`\n2. **Enable `DEBUG` Temporarily**: `POST` `{\"configuredLevel\": \"DEBUG\"}` to that endpoint.\n3. **Capture Logs -> Reset Immediately**: `POST` `{\"configuredLevel\": null}` to restore inherited default level so disks/logs don't overflow!\n\n**Concrete Incident Trace:**\nWhen `PaymentService` throws vague errors at 2 AM in Kubernetes without recompiling JARs, send `POST /actuator/loggers/com.acme.pay` with `{\"configuredLevel\": \"DEBUG\"}` (`resets back safely cleanly via null` once captured!). Always lock `/actuator/loggers` cleanly behind internal ops admin auth.",
            whyItExists: "• Keeping `DEBUG` enabled permanently floods log storage and hurts latency, yet restarting pods clears live state and misses intermittent bugs.",
            codeDemo: {
              language: "bash",
              code: "# 1. Check current log level for your payment package\ncurl http://localhost:8081/actuator/loggers/com.revizo.payment\n\n# 2. Switch to DEBUG dynamically on running pod (ZERO restart!)\ncurl -X POST http://localhost:8081/actuator/loggers/com.revizo.payment \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"configuredLevel\": \"DEBUG\"}'\n\n# 3. Reset back to default inherited level when done:\ncurl -X POST http://localhost:8081/actuator/loggers/com.revizo.payment \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"configuredLevel\": null}'",
              explanation: "Hit the management port (`8081`) inside the cluster (or via admin auth) and remember to always reset the logger back to `null`/`INFO` once finished."
            },
            tradeoffs: "• **Temporary In-Memory Change**: Dynamic logger edits affect ONLY that pod in RAM — if Kubernetes restarts or scales out a new pod, new pods revert to `application.yml` defaults.",
            followUpQuestions: [
              {
                "question": "How do you secure /actuator/loggers in production?",
                "answer": "• Bind Actuator to internal port `8081` blocked from public ingress AND lock `EndpointRequest.to(\"loggers\").hasRole(\"ADMIN\")` in Spring Security."
              },
              {
                "question": "Are dynamic `/actuator/loggers` changes persisted across Kubernetes pod restarts or cluster-wide?",
                "answer": "They apply strictly in-memory inside the targeted single JVM instance only (`cleared cleanly on pod restart`). For cluster-wide dynamic logging, integrate centralized Spring Cloud Bus or Envoy/gateway feature controls."
              }
            ],
            usedInProduction: "• Essential SRE triage step during P1 incidents to inspect SQL bindings or third-party HTTP debug logs briefly without dropping active user sessions.",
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
            quickAnswer: "Set **`server.shutdown=graceful`** + **`spring.lifecycle.timeout-per-shutdown-phase=30s`**. When Kubernetes sends `SIGTERM`, Tomcat immediately stops taking *new* connections while letting active in-flight HTTP requests finish cleanly before closing HikariCP and exiting — preventing `502 Bad Gateway` errors during deploys.",
            mentalModel: "Think of closing a restaurant at 10 PM:\n• **Abrupt kill**: Flipping the main breaker at 10:00 while customers are mid-bite (**502 errors & partial DB work!**).\n• **Graceful shutdown**: Lock the front door (`stop new requests`), let seated guests finish eating (`up to 30s grace period`), then close the kitchen (`HikariCP & Kafka`)!",
            whatItIs: "**Exact Shutdown Sequence During a Kubernetes Rolling Update:**\n1. Kubernetes marks pod `Terminating` and removes its IP from Load Balancer (`Service` endpoints).\n2. **(Crucial!) `preStop: sleep 5`** waits a few seconds so kube-proxy/Ingress stops forwarding new packets *before* Spring begins shutting down.\n3. Spring receives `SIGTERM` -> embedded Tomcat rejects *new* traffic.\n4. Active in-flight HTTP requests & `@KafkaListener` records finish safely (up to 30s).\n5. Spring destroys beans (`@PreDestroy`), closes HikariCP pool cleanly, and exits with code `0`.",
            whyItExists: "• Kubernetes rolling deployments terminate old pods dozens of times a week — without graceful shutdown, live users mid-checkout see dropped TCP connections (`502 Bad Gateway`).",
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
              explanation: "Always keep Kubernetes `terminationGracePeriodSeconds` (e.g., `45s`) **larger** than `preStop` (`5s`) + `timeout-per-shutdown-phase` (`30s`), otherwise K8s sends hard `SIGKILL` too early!"
            },
            tradeoffs: "• **Hard Timeout Cut**: If a single bad query hangs past `30s`, Spring forces bean shutdown so the deployment isn't stuck forever.",
            followUpQuestions: [
              {
                "question": "Why do you STILL get occasional 502 errors during K8s deploys even with server.shutdown=graceful?",
                "answer": "• Because in Kubernetes, sending `SIGTERM` to your pod and updating Ingress/kube-proxy routing rules happen **in parallel**!\n• Adding a 5-second **`preStop: sleep 5`** lets Ingress drain routes *before* Tomcat rejects connections."
              },
              {
                "question": "Why pair `server.shutdown=graceful` with a Kubernetes `preStop: sleep 5` lifecycle hook?",
                "answer": "Kubernetes removes a terminating Pod's IP from LB endpoints *asynchronously* alongside sending `SIGTERM`; sleeping 5s lets in-flight DNS/LB updates drain safely BEFORE Tomcat rejects brand-new packets cleanly!"
              }
            ],
            usedInProduction: "• Mandatory baseline setting across all production Kubernetes Spring Boot services.",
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
            quickAnswer: "For **100% CPU**: find the busy thread ID (`top -H -p <pid>`), convert it to hex, and capture 3 **Thread Dumps** (`jcmd <pid> Thread.print`) 5 seconds apart to catch tight loops or GC thrashing. For **`OutOfMemoryError`**: run with **`-XX:+HeapDumpOnOutOfMemoryError`** and open the `.hprof` snapshot in **Eclipse MAT** to check the **Dominator Tree** and Leak Suspects.",
            mentalModel: "Think of diagnosing a failing factory:\n• **100% CPU (`Thread Dump`)**: Like taking snapshots of workers running frantically on a broken treadmill -> spots exact Java line stuck in a loop.\n• **OOM (`Heap Dump`)**: Like taking an inventory photo of a warehouse bursting at the ceiling -> **Dominator Tree** highlights the single giant collection holding gigabytes alive!",
            whatItIs: "**Playbook 1 — Troubleshooting 100% CPU:**\n1. Check GC logs (`-Xlog:gc*`): if JVM spends >90% CPU running Full GC continuously, the real cause is an **almost-full Heap**!\n2. Run `top -H -p <pid>` -> grab hottest thread ID -> convert decimal TID to hex (`printf \"%x\"`).\n3. Take 3 Thread Dumps via `jcmd <pid> Thread.print` -> search for `nid=0x...` to pinpoint the exact Java line.\n\n**Playbook 2 — Troubleshooting `OutOfMemoryError`:**\n1. Check exact message: `Java heap space`, `Metaspace` (CGLIB/proxy leak), or `unable to create new native thread`.\n2. Ensure pods always start with `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/heap.hprof`.\n3. Open `.hprof` in **Eclipse MAT** -> check **Leak Suspects** -> trace **Shortest Path to GC Roots** (usually static caches, `findAll()` loading millions of rows, or uncleaned `ThreadLocal`).",
            whyItExists: "• You cannot attach an IDE breakpoint to a live production container — non-invasive Thread/Heap dumps + Java Flight Recorder (JFR) diagnose root causes safely.",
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
              explanation: "Also use **`-XX:MaxRAMPercentage=75.0`** inside Docker containers so JVM leaves 25% of container RAM for Metaspace, thread stacks, and OS buffers (stopping silent Kubernetes OOMKill Exit 137!)."
            },
            tradeoffs: "• **Heap Dump Pause Warning**: Taking a live `/actuator/heapdump` on a 16GB JVM freezes the app for seconds — mount persistent storage for auto-OOM dumps or use low-overhead **Java Flight Recorder (`jcmd <pid> JFR.start`)** (<1% overhead).",
            followUpQuestions: [
              {
                "question": "Why does Kubernetes kill a Java pod with Exit Code 137 even when -Xmx wasn't exceeded?",
                "answer": "• JVM uses **more** memory than just Heap (`-Xmx`): Metaspace + Direct ByteBuffers (Netty) + Native Thread stacks (1MB/thread) add up.\n• Setting `-XX:MaxRAMPercentage=75.0` keeps Heap well inside Kubernetes container `limits.memory`."
              },
              {
                "question": "What flags capture automatic Heap Dumps safely inside Java containers on OOM without triggering infinite crash loops?",
                "answer": "`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/ -XX:+ExitOnOutOfMemoryError` ensuring Kubernetes immediately kills frozen half-dead JVMs cleanly after dumping memory!"
              }
            ],
            usedInProduction: "• Standard SRE incident runbook across cloud Java workloads\n• JFR continuous recording captures spikes automatically without manual intervention.",
            relatedTopics: ["sb-actuator-overview", "sb-hikaricp-connection-pool", "sb-scn-5"]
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
            quickAnswer: "The Spring Boot **Testing Pyramid** balances speed with confidence: **1. Pure Unit Tests (~70%)** use plain JUnit 5 + Mockito with zero Spring context (runs in ms), **2. Slice Tests (~20%)** (`@WebMvcTest`, `@DataJpaTest`) load only 1 architectural layer, and **3. Full Integration Tests (~10%)** (`@SpringBootTest` + **Testcontainers**) test the real app end-to-end against real Postgres/Kafka Docker containers.",
            mentalModel: "Think of testing a car:\n• **Unit Test**: Testing the brakes alone on a bench (`fast, 5ms`).\n• **Slice Test**: Testing just the infotainment API (`@WebMvcTest`) or fuel injector (`@DataJpaTest`).\n• **Full Integration Test**: Driving the real car on an actual track (`@SpringBootTest` + Testcontainers).",
            whatItIs: "**The 3 Layers Side by Side:**\n• **Unit Tests (`@ExtendWith(MockitoExtension.class)`)**: Zero Spring boot! Instant feedback for business calculations and edge cases.\n• **Slice Tests (`@WebMvcTest`, `@DataJpaTest`)**: Boots ONLY web validation/JSON or ONLY JPA entities/SQL in ~1 second.\n• **Full Integration (`@SpringBootTest` + `@Testcontainers`)**: Boots everything + real Postgres/Kafka Docker containers to catch wiring, transaction rollback, and migration bugs.",
            whyItExists: "• Using `@SpringBootTest` for all 500 tests makes CI take 30 minutes; using only Mockito unit tests misses broken SQL queries, JSON bugs, and Security filters!",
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
              explanation: "Keep business calculation rules in pure POJO/Service unit tests and use Slice + Testcontainers specifically for HTTP boundaries, SQL queries, and transactions."
            },
            tradeoffs: "• **Golden rule**: Never use `@SpringBootTest` when a fast Mockito unit test or `@WebMvcTest` / `@DataJpaTest` slice works just as well.",
            followUpQuestions: [
              {
                "question": "How does Spring TestContext caching keep slice & integration suites fast?",
                "answer": "• Spring reuses the same `ApplicationContext` across all test classes sharing the exact same active profiles, properties, and mock beans (`@MockBean`)."
              },
              {
                "question": "Why keep end-to-end `@SpringBootTest` suites lean while scaling fast Mockito Unit Tests + `@WebMvcTest` / `@DataJpaTest` Slices?",
                "answer": "Booting entire Spring ApplicationContexts repeatedly slows CI feedback loops by 5x–10x; fast slices test routing/serialization and SQL cleanly in sub-second feedback loops while `@SpringBootTest` + Testcontainers cover critical happy paths!"
              }
            ],
            usedInProduction: "• CI pipelines enforce fast PR feedback (<3 minutes) by keeping 70% pure unit tests and sharing one singleton Testcontainers Postgres container across integration tests.",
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
            quickAnswer: "**`@SpringBootTest`** boots the **entire** application (all services, repos, security, DB) for end-to-end integration testing. **`@WebMvcTest`** loads **only controllers, filters, and JSON converters** (must mock services with `@MockitoBean` / `@MockBean`). **`@DataJpaTest`** loads **only JPA entities, repositories, and DB** with automatic per-test rollback.",
            mentalModel: "Think of turning on lights in a house:\n• **`@SpringBootTest`**: Flips the master breaker turning on EVERY room in the house.\n• **`@WebMvcTest`**: Switches on ONLY the front lobby (`Controller` + `Validation`).\n• **`@DataJpaTest`**: Switches on ONLY the basement records room (`Repository` + `SQL`).",
            whatItIs: "**Exact Scope & Gotchas:**\n• **`@WebMvcTest(UserController.class)`**: Auto-configures **`MockMvc`**, Jackson, `@RestControllerAdvice`, and Security Filters — ignores `@Service` and `@Repository` (you must provide mocks!).\n• **`@DataJpaTest`**: Auto-configures Entities, Repositories, and `TestEntityManager` (replaces Postgres with H2 by default unless `@AutoConfigureTestDatabase(replace = NONE)` + Testcontainers is used!). Runs each test in a transaction that **rolls back automatically** when finished.\n• **`@SpringBootTest`**: Full app wiring with `WebEnvironment.RANDOM_PORT` + `TestRestTemplate` / `WebTestClient` / `RestClient`.",
            whyItExists: "• Testing whether `@Valid @Email` returns `400 Bad Request` shouldn't have to start Kafka and Hibernate!",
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
              explanation: "Inside `@DataJpaTest`, call `em.flush(); em.clear();` before `findById()` assertions so you actually hit SQL rather than reading Hibernate's L1 cache!"
            },
            tradeoffs: "• **Auto-Rollback Illusion**: `@DataJpaTest` auto-rolls back after each test — meaning lazy-loading errors (`LazyInitializationException`) or constraint checks deferred to commit won't surface unless you call `TestEntityManager.flush()` explicitly.",
            followUpQuestions: [
              {
                "question": "Why might adding @EnableJpaAuditing on your main @SpringBootApplication class break @WebMvcTest?",
                "answer": "• `@WebMvcTest` loads your `@SpringBootApplication` class, which tries to start JPA Auditing even though `@DataJpaTest` JPA beans aren't loaded -> throws **`JPA metamodel must not be empty`**!\n• Always isolate `@EnableJpaAuditing` onto a dedicated `@Configuration class JpaConfig`."
              },
              {
                "question": "Does `@DataJpaTest` roll back each test cleanly by default, and what danger hides inside H2 vs real Postgres tests?",
                "answer": "Yes, `@DataJpaTest` wraps each test method in `@Transactional` auto-rolling back changes cleanly; however running against H2 skips PostgreSQL `JSONB`, window frames, and dialect lock quirks—use Testcontainers Postgres!"
              }
            ],
            usedInProduction: "• Standard slice-testing strategy in fast Spring Boot CI pipelines.",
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
            quickAnswer: "Plain **`@Mock`** is pure Mockito outside Spring (fastest). **`@MockBean`** *(Boot 3.4+: **`@MockitoBean`**)* injects a Mockito mock directly *inside* Spring's `ApplicationContext`, replacing the real bean. **`@SpyBean`** *(@MockitoSpyBean)* wraps the real Spring bean so real methods execute while allowing `verify()` or partial stubbing. Watch out: changing `@MockBean` combinations across tests forces Spring to rebuild the `ApplicationContext`, slowing CI!",
            mentalModel: "Think of a theater play:\n• **`@Mock`**: Practicing alone in a rehearsal room (no stage needed).\n• **`@MockBean`**: Walking onto the live Spring Broadway stage and replacing the lead actor with a stunt double.\n• **`@SpyBean`**: Letting the real lead actor perform, while a watcher verifies every line they spoke!",
            whatItIs: "**Boot 3.4+ Modern Naming Note:**\n• Spring Boot 3.4 / Framework 6.2 deprecated `@MockBean` / `@SpyBean` in favor of **`@MockitoBean`** and **`@MockitoSpyBean`** (cleaner & works better with AOT).\n\n**Why `@MockBean` / `@MockitoBean` Slows Down CI (`Context Pollution`):**\n• Spring caches the booted `ApplicationContext` by its exact bean signature.\n• If TestClass A mocks `PaymentService`, TestClass B mocks `EmailService`, and TestClass C mocks nothing, Spring has to boot **3 separate ApplicationContexts** from scratch!",
            whyItExists: "• Lets integration tests stub out slow external APIs (like Stripe or AWS S3) while testing real Controllers, Filters, and JPA layers.",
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
              explanation: "To keep CI fast, declare shared `@MockBean`s in one `BaseIntegrationTest` superclass so all test classes reuse the exact same cached Spring `ApplicationContext`!"
            },
            tradeoffs: "• **Golden rule**: Never use `@MockBean` on simple unit tests — put unit tests on `@ExtendWith(MockitoExtension.class)` + `@Mock`, and share one base class for integration mocks.",
            followUpQuestions: [
              {
                "question": "How do you prevent @MockBean from rebooting Spring ApplicationContext 20 times in CI?",
                "answer": "• Create a shared `AbstractIntegrationTest` class holding the common `@MockBean` / `@MockitoBean` and Testcontainers definitions so Spring builds the context **once** and reuses it across 50 test classes!"
              },
              {
                "question": "Why did Spring Boot 3.4 deprecate `@MockBean` / `@SpyBean` in favor of `@MockitoBean` / `@MockitoSpyBean`?",
                "answer": "Modern Spring Framework 6.2 moved mock bean overrides cleanly into core `spring-test` (`@MockitoBean`), decoupling mock lifecycle registration cleanly from Boot and optimizing bean override context caching."
              }
            ],
            usedInProduction: "• Teams track `TestContext` boot counts in CI logs (or limit via `@DirtiesContext` bans) to keep Spring Boot test suites under 2 minutes.",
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
            quickAnswer: "**Testcontainers** spins up real temporary **Docker containers** (Postgres, Kafka, Redis) during integration tests instead of fake in-memory H2 databases. In Spring Boot 3.1+, just annotate the container field with **`@ServiceConnection`** — Spring auto-detects the random container port and auto-wires `spring.datasource.url`, user, and password with zero manual `@DynamicPropertySource` code!",
            mentalModel: "Think of batting practice:\n• Testing Postgres apps against in-memory H2 is hitting off a tee (`different SQL dialect, misses real locks & Postgres JSONB`).\n• **Testcontainers + `@ServiceConnection`** spins up the **exact production PostgreSQL Docker engine** in 2 seconds and plugs it in automatically!",
            whatItIs: "**Why `@ServiceConnection` Changed Spring Boot Testing:**\n• Before Boot 3.1: Developers wrote 10 lines of `@DynamicPropertySource` boilerplate to copy `postgres.getJdbcUrl()`.\n• Since Boot 3.1+: One **`@ServiceConnection`** annotation works automatically for Postgres, MySQL, Mongo, Redis, Kafka, and RabbitMQ!\n• **Container Reuse Tip**: Use a `static` singleton container in an abstract base class (without `@Testcontainers` resetting per class!) so Docker starts Postgres **once** for your entire 50-test suite!",
            whyItExists: "• H2 frequently passes tests whose SQL (`JSONB`, `ON CONFLICT`, `FOR UPDATE`, Flyway scripts) fails loudly on real production PostgreSQL/MySQL.",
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
              explanation: "Putting `postgres.start()` inside a `static {}` block of a shared base class avoids restarting Docker containers for every single test class — cutting suite time dramatically!"
            },
            tradeoffs: "• **Requirement**: CI runners (GitHub Actions / GitLab) must have Docker available (or Testcontainers Cloud).\n• **Test Isolation Tip**: Since the singleton container stays up across tests, clean test tables between tests using unique random IDs or `@Sql` cleanup scripts.",
            followUpQuestions: [
              {
                "question": "Can you also use Testcontainers when running the app locally during development?",
                "answer": "• **Yes!** Create a `TestApplication` class in `src/test/java` calling `SpringApplication.from(MyApp::main).with(ContainersConfig.class).run(args)` — Boot auto-starts Postgres & Kafka locally with zero `docker-compose.yml` needed!"
              },
              {
                "question": "How do you stop Testcontainers from booting 10 separate slow PostgreSQL containers across 10 test classes?",
                "answer": "Use **Singleton Container (`static final` + `@ServiceConnection` inside an abstract base class)** or enable `testcontainers.reuse.enable=true` locally so one Postgres container serves the entire test suite cleanly!"
              }
            ],
            usedInProduction: "• Universal enterprise testing standard replacing H2 and embedded Kafka mocks in CI/CD pipelines.",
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
            quickAnswer: "**`MockMvc`** tests your controller endpoints, `@Valid` validation, `@RestControllerAdvice` errors, and Jackson JSON serialization directly inside `DispatcherServlet` — **without starting an embedded Tomcat HTTP port**. Assert results fluently using `status()`, `header()`, and `jsonPath(\"$.field\")`.",
            mentalModel: "Think of an airplane flight simulator:\n• You sit in the exact cockpit (`DispatcherServlet`), push real JSON payloads through filters & Jackson converters, and verify every gauge (`status`, `jsonPath`) — without ever taking off on a real network port.",
            whatItIs: "**Core `MockMvc` Steps (Given / When / Then):**\n1. **Setup (`@WebMvcTest`)**: Inject `@Autowired MockMvc` + `@MockitoBean` / `@MockBean` for the controller's `@Service`.\n2. **Perform Request**: Call `mockMvc.perform(get(...) / post(...).contentType(JSON).content(...))`.\n   - If Spring Security is on, pass `.with(jwt())` or `@WithMockUser`!\n3. **Assert Output**:\n   - `.andExpect(status().isOk())` / `.isCreated()` / `.isBadRequest()`\n   - `.andExpect(jsonPath(\"$.id\").value(42))` (assert JSON fields cleanly!).",
            whyItExists: "• Exercises URL routing, JSON serialization/deserialization, Bean Validation (`400`), and Security filters in milliseconds.",
            codeDemo: {
              language: "java",
              code: "@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n    @Autowired private MockMvc mockMvc;\n    @MockBean private OrderService orderService;\n\n    @Test\n    void returnsOrderJsonCleanly() throws Exception {\n        when(orderService.findById(42L)).thenReturn(new OrderDto(42L, \"PAID\"));\n\n        mockMvc.perform(get(\"/api/v1/orders/{id}\", 42L)\n                .with(jwt()) // Simulates authenticated JWT user cleanly!\n                .accept(MediaType.APPLICATION_JSON))\n            .andExpect(status().isOk())\n            .andExpect(jsonPath(\"$.id\").value(42))\n            .andExpect(jsonPath(\"$.status\").value(\"PAID\"));\n    }\n}",
              explanation: "Using `spring-security-test`'s `.with(jwt())` (or `@WithMockUser`) tests your controller under real Security rules without having to generate real signed JWT tokens!"
            },
            tradeoffs: "• **No Real Network Socket**: `MockMvc` skips Tomcat/Undertow TCP parsing (`HTTP/2`, real network timeouts).\n• **Boot 3.4+ Note**: Spring Boot 3.4 also added **`MockMvcTester`** with fluent AssertJ assertions (`assertThat(mvc.get().uri(...)).hasStatusOk()`).",
            followUpQuestions: [
              {
                "question": "When should you use WebTestClient / TestRestTemplate instead of MockMvc?",
                "answer": "• When writing a WebFlux app (`MockMvc` doesn't support WebFlux!), or testing full end-to-end HTTP network behavior with `@SpringBootTest(webEnvironment = RANDOM_PORT)`."
              },
              {
                "question": "Why might `MockMvc` pass Security tests that fail in real HTTP unless `.apply(springSecurity())` is wired explicitly?",
                "answer": "`@WebMvcTest` registers `SecurityMockMvcConfigurers.springSecurity()` cleanly when Spring Security is on classpath—always test `401 / 403 / Validation 400` contracts alongside happy `200` routes!"
              }
            ],
            usedInProduction: "• Standard controller test tool in 95% of Spring MVC repositories for fast PR checks.",
            relatedTopics: ["sb-springboottest-vs-webmvctest", "sb-bean-validation", "sb-mockbean-vs-spybean"]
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
            quickAnswer: "The 6 biggest Spring Boot 3.0 changes are: **1. Java 17 Minimum** (Java 8/11 dropped), **2. `javax.*` renamed to `jakarta.*`** (Jakarta EE 10 across JPA/Servlet/Validation), **3. Spring Security 6** (`WebSecurityConfigurerAdapter` removed -> `SecurityFilterChain` + Lambda DSL), **4. Trailing slash matching removed** (`/users/` != `/users`), **5. Native AOT / GraalVM**, and **6. Micrometer Tracing** replacing Spring Cloud Sleuth.",
            mentalModel: "Think of upgrading railway tracks across a whole country:\n• Every old `javax.*` train car must switch couplers to **`jakarta.*`**.\n• Java 8/11 engines are retired (`Java 17+` baseline) so modern high-speed electric features (Virtual Threads, Records, GraalVM AOT, OpenTelemetry) run everywhere!",
            whatItIs: "**Exact Migration Checklist (Boot 2.7 -> Boot 3.x):**\n1. **Upgrade JDK to 17 or 21**: Java 8/11 won't compile or run.\n2. **Rename Imports `javax.*` -> `jakarta.*`**: JPA (`jakarta.persistence.*`), Validation (`jakarta.validation.*`), Servlet (`jakarta.servlet.*`). Note: standard JDK `javax.sql.*` / `javax.crypto.*` stays `javax.*`!\n3. **Spring Security 6**: Delete `WebSecurityConfigurerAdapter`, switch to `@Bean SecurityFilterChain`, `authorizeHttpRequests()`, and `requestMatchers()`.\n4. **Trailing Slash URL Change**: `/api/users/` no longer matches `@GetMapping(\"/api/users\")` by default (`404`!). Update clients or routes!\n5. **Auto-Config File Moved**: `spring.factories` replaced by `AutoConfiguration.imports`.\n6. **Observability**: Replace Sleuth with `micrometer-tracing`.",
            whyItExists: "• Oracle moved Java EE to the Eclipse Foundation (`jakarta.*`), and Spring Framework 6 embraced modern Java 17, GraalVM AOT, and OpenTelemetry standards.",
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
              explanation: "Don't rename all imports manually — run **OpenRewrite** (`UpgradeSpringBoot_3_0` Maven/Gradle recipe) to automate 90% of package renames, config properties, and test upgrades!"
            },
            tradeoffs: "• **3rd-Party Dependency Blockers**: Any library still compiled against `javax.servlet` (like old Swagger 2 / Fox / unmaintained SDKs) crashes at runtime with `ClassNotFoundException` — swap Swagger 2 for `springdoc-openapi` v2+.",
            followUpQuestions: [
              {
                "question": "Should every javax import in a Java project be changed to jakarta?",
                "answer": "• **No!** Only Jakarta EE packages (`persistence`, `servlet`, `validation`, `annotation`, `mail`, `transaction`).\n• Core JDK packages like **`javax.sql.DataSource`**, **`javax.crypto.*`**, and **`javax.net.ssl.*`** MUST stay `javax.*`!"
              },
              {
                "question": "Why did Spring Boot 3 drop legacy `javax.*` packages for `jakarta.*` across Entities, Servlets & Validators?",
                "answer": "Oracle transferred Java EE governance to the Eclipse Foundation as **Jakarta EE 9/10**, freezing old `javax.*` namespaces—forcing OpenRewrite/IDE imports across Entities, `HttpServletRequest`, and `@Valid` annotations cleanly to `jakarta.*`."
              }
            ],
            usedInProduction: "• Completed across enterprise engineering orgs since Spring Boot 2.7 reached End of Support (OSS EOL Nov 2023).",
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
            quickAnswer: "Normally, Spring Boot scans classes and creates proxies via reflection **every time it boots**. With **Spring AOT + GraalVM Native Image**, Spring computes wiring at **compile time** and compiles your app into a standalone native executable — cutting startup time from seconds down to **~50ms** and RAM down to **~40–80MB**!",
            mentalModel: "Think of flat-pack vs welded furniture:\n• **Standard JVM**: Delivers flat-pack IKEA boxes — at every boot, the JVM unpacks, scans instructions (`classpath scanning / reflection`), and warms up (`JIT`).\n• **GraalVM Native Image**: Pre-welded solid furniture right out of the factory — turns on instantly (`50ms`) on minimal RAM!",
            whatItIs: "**How It Works & Key Constraints:**\n1. **Build-Time AOT Processing**: Spring AOT analyzes your beans, `@Conditional`s, and proxies during Maven/Gradle build.\n2. **Closed-World Assumption**: GraalVM removes unused bytecode aggressively (cannot dynamically load arbitrary classes at runtime!).\n3. **Reflection / Proxy Hints**: If using dynamic reflection (`Class.forName`) or un-annotated DTOs, register **`RuntimeHintsRegistrar`** (though `@Reflective` / Spring Data / Jackson Records work out of the box!).",
            whyItExists: "• Ideal for serverless AWS Lambda, Google Cloud Run (scale-to-zero), CLI tools, and dense edge Kubernetes pods where 10-second cold starts fail.",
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
              explanation: "Notice `@Profile` is evaluated at **build time** vs runtime caveats and `RuntimeHints` are needed for custom dynamic reflection."
            },
            tradeoffs: "• **Don't blindly switch everything to Native!**: For long-running 24/7 Kubernetes APIs under heavy sustained load, a regular **OpenJDK 21 JVM (with AppCDS)** compiles faster (10s vs 7m), debugs easier, supports all libraries, and often beats Native Image in peak throughput & GC!",
            followUpQuestions: [
              {
                "question": "What is RuntimeHintsRegistrar in Spring AOT?",
                "answer": "• A small config class implementing `RuntimeHintsRegistrar` to tell GraalVM which dynamic reflection classes, resource files (`*.sql`), or JNI proxies must be kept in the native binary."
              },
              {
                "question": "When does standard **JVM + AppCDS + Virtual Threads** still beat GraalVM Native Image cleanly?",
                "answer": "Native images optimize cold serverless AWS Lambda startup (`50ms`), yet lack runtime **C2 JIT speculative warm optimizations** (often giving ~`15–25%` lower peak sustained throughput and tricky reflection configs on persistent K8s pods!)."
              }
            ],
            usedInProduction: "• Used on AWS Lambda / Cloud Run scale-to-zero APIs and Spring CLI tools\n• 24/7 services mostly stay on OpenJDK 21 + AppCDS.",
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
            quickAnswer: "Run `./mvnw spring-boot:build-image` (Paketo Cloud Native Buildpacks) to generate a hardened, production-ready Docker/OCI image **without writing a `Dockerfile`**. Buildpacks auto-split your app into smart **Layered JAR** layers so updating 1 line of Java code only re-uploads a ~2MB layer instead of a 100MB fat JAR!",
            mentalModel: "Think of shipping boxes:\n• **Naive `Dockerfile` (`COPY target/app.jar .`)**: Glues your whole 100MB library stack and 2MB Java code into **one brick** — changing 1 typo forces Docker to push all 100MB again!\n• **Buildpacks + Layered JAR**: Puts libraries on the bottom layer (`cached!`) and your 2MB app classes on top (`fast push`).",
            whatItIs: "**5 Production Benefits Built Into Buildpacks:**\n1. **Zero `Dockerfile` Maintenance**: Automatically installs security-patched OS + tuned Eclipse Temurin OpenJDK.\n2. **Non-Root Container User**: Runs safely as non-root out of the box (passes security scans!).\n3. **Auto Container Memory Tuning (`java-buildpack-memory-calculator`)**: Calculates `-Xmx`, Metaspace, and direct memory automatically from Kubernetes container memory limits!\n4. **Smart Layering**: Separates `dependencies`, `spring-boot-loader`, `snapshot-dependencies`, and `application` classes.\n5. **Zero Local Docker Daemon Option**: Supports reproducible builds + GraalVM Native (`-Pnative`).",
            whyItExists: "• Hand-written Dockerfiles commonly forget non-root users, break layer caching with fat JARs, or leave JVM heap sizes un-tuned inside containers.",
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
              explanation: "If your DevOps team mandates a custom `Dockerfile`, always use `java -Djarmode=tools -jar app.jar extract --layers` inside a multi-stage Dockerfile so you still keep the 4-layer caching benefits!"
            },
            tradeoffs: "• **Custom Linux binaries**: If you need custom OS packages (`ffmpeg`, Chromium, custom fonts), add custom Paketo buildpack bindings or use a multi-stage extracted-layer `Dockerfile`.",
            followUpQuestions: [
              {
                "question": "Why does Paketo Buildpack memory calculator matter in Kubernetes?",
                "answer": "• Unlike simple `-Xmx`, Paketo counts total pod memory, subtracts thread stack count + Metaspace + Direct memory, and sets safe `-Xmx` automatically so Kubernetes doesn't `OOMKill (137)` your pod!"
              },
              {
                "question": "How do Spring Boot **Layered JARs (`spring-boot:build-image`)** speed CI/CD pushes dramatically?",
                "answer": "Ordering unchanging `dependencies` layers (`50MB`) cleanly at bottom and putting tiny changing `application` class bytes (`200KB`) cleanly on top means 99% of container pushes upload tiny kilobyte deltas!"
              }
            ],
            usedInProduction: "• Standard CI container build strategy across enterprise teams using Paketo / Spring Boot Maven & Gradle plugins.",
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
            quickAnswer: "Spring Boot Actuator separates pod health into **`/actuator/health/liveness`** (Is my JVM alive & un-broken? Failure -> **Restart Pod**) and **`/actuator/health/readiness`** (Am I ready for live user requests? Failure -> **Remove from Load Balancer**). Critical rule: NEVER check external Postgres/Kafka in the Liveness probe!",
            mentalModel: "Think of a hospital surgeon:\n• **Liveness (`/health/liveness`)**: Checking if the surgeon has a heartbeat! If broken -> call rescue (`Restart Pod`).\n• **Readiness (`/health/readiness`)**: Checking if the operating room is prepped and sterilized! If still prepping -> hold new patients in the lobby (`No Traffic`) without killing the surgeon!",
            whatItIs: "**Exact Difference Between the 3 Kubernetes Probes:**\n1. **Startup Probe (Slow apps)**:\n  - Runs ONLY during initial boot\n  - Disables Liveness until app finishes starting (prevents premature boot kills).\n2. **Liveness Probe (`/actuator/health/liveness`)**: Checks internal `LivenessState` (`CORRECT` vs `BROKEN`). Keep **100% local** — NO database/Redis/API checks inside Liveness!\n3. **Readiness Probe (`/actuator/health/readiness`)**: Checks `ReadinessState` (`ACCEPTING_TRAFFIC` vs `REFUSING_TRAFFIC`) + database/Redis health checks.",
            whyItExists: "• Putting a DB check in Liveness causes a **catastrophic restart storm**: if Postgres blips for 8 seconds, Kubernetes kills & restarts ALL 50 microservice pods simultaneously, making recovery 10x harder!",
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
              explanation: "Setting `startupProbe` (`20 * 3s = 60s` max startup window) prevents slow Flyway migrations at startup from causing an infinite CrashLoopBackOff."
            },
            tradeoffs: "• **Golden rule**: Never add `db` or `redis` to `management.endpoint.health.group.liveness.include`!",
            followUpQuestions: [
              {
                "question": "How can Java code temporarily stop receiving Kubernetes traffic without shutting down?",
                "answer": "• Publish `AvailabilityChangeEvent.publish(publisher, this, ReadinessState.REFUSING_TRAFFIC)` — `/actuator/health/readiness` returns `503` while Liveness stays `200 UP`!"
              },
              {
                "question": "Why did Spring Boot 2.3+ introduce separate **`startupProbe`** vs `livenessProbe`?",
                "answer": "Slow Hibernate/Flyway boots used to get killed mid-startup by impatient `livenessProbe` timers! Setting `startupProbe` allows up to e.g. 2 minutes cleanly for boot while locking strict `10s` `livenessProbe` detection afterward!"
              }
            ],
            usedInProduction: "• Mandatory Helm/Kubernetes deployment standard across all cloud Spring Boot clusters.",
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
            quickAnswer: "**AppCDS** runs a quick training pass during your Docker build (`-Dspring.context.exit=onRefresh`), saves pre-parsed class metadata into a shared archive file (`.jsa`), and lets production pods **memory-map** those 20,000 classes straight into RAM — cutting JVM Spring Boot startup time by **35–50%** with zero Native Image limitations!",
            mentalModel: "Think of studying a 20,000-word dictionary:\n• **Normal Boot**: Re-reads and parses every page from scratch on every pod restart.\n• **AppCDS**: Takes a pre-indexed photocopy (`app.jsa`) during Docker build — at boot, the JVM opens straight to the parsed memory map instantly!",
            whatItIs: "**3 Simple Ways to Speed Up JVM Spring Boot Startup:**\n1. **AppCDS (Best Balance in Boot 3.3+)**: Extract layered JAR (`java -Djarmode=tools -jar app.jar extract`), generate `app.jsa` during build, start with `-XX:SharedArchiveFile=app.jsa`. Zero compatibility issues + keeps full C2 JIT peak speed!\n2. **Spring AOT Without Native (`-Dspring.aot.enabled=true`)**: Generates source code wiring ahead of time even on standard JVM.\n3. **`-XX:TieredStopAtLevel=1` (Dev / Short CLI only)**: Skips heavy C2 JIT optimization so startup is fast (don't use on 24/7 high-CPU APIs).",
            whyItExists: "• An enterprise Spring Boot service loads ~15,000–25,000 classes on boot — AppCDS cuts cold autoscaling startup delays dramatically without giving up HotSpot JVM observability.",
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
              explanation: "Passing `-Dspring.context.exit=onRefresh` stops right after loading classes & creating bean definitions, generating `application.jsa` safely without needing Postgres or Redis during `docker build`!"
            },
            tradeoffs: "• **Architecture Match Rule**: The `.jsa` archive MUST be built on the exact same OS, CPU (`amd64` vs `arm64`), and exact JDK version as production — always generate it inside the `Dockerfile`!",
            followUpQuestions: [
              {
                "question": "What is Project CRaC (Coordinated Restore at Checkpoint)?",
                "answer": "• **CRaC** pauses a warmed-up JVM in memory and saves its entire snapshot to disk — restoring on boot in **< 50ms** with both fast startup AND already-warmed JIT code!"
              },
              {
                "question": "How does Project Leyden / Java 21+ **AppCDS** work seamlessly with Spring Boot 3.3+ (`-Dspring.context.exit=onRefresh`)?",
                "answer": "Running one dry build-step extracts pre-verified shared class metadata (`application.jsa` archive) mapped via fast OS `mmap` at runtime cleanly slashing cold startup by **`~30–50%`** without AOT reflection limits!"
              }
            ],
            usedInProduction: "• Adopted across Spring Boot 3.3+ Kubernetes workloads wanting fast HPA pod autoscaling without GraalVM Native Image trade-offs.",
            relatedTopics: ["sb-graalvm-aot-native-image", "sb-docker-buildpacks", "sb-scn-1"]
          }
        }
      ]
    }
  ]
};
