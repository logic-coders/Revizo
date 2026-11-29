import { Category } from "@/types";

export const resilienceReliabilityCategory: Category = {
  id: "ms-resilience",
  title: "Resilience, Rate Limiting & Reliability",
  icon: "🛡️",
  subTopics: [
    {
      id: "resilience-patterns",
      title: "Circuit Breakers, Retries & Rate Limiting",
      questions: [
        {
          id: "ms-arch-2",
          question: "How does the Circuit Breaker pattern (Resilience4j) work and prevent cascading failures?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "A **Circuit Breaker** protects upstream services when a downstream dependency fails or slows down. It monitors call success/latency continuously; when failures pass a threshold (for example, `50%` over the last 100 calls), it flips **`OPEN`** so calls **fail fast in microseconds** or run a fallback instead of piling up hung threads. After a cooldown wait timer, it enters **`HALF_OPEN`** to test a few probe calls before closing again.",
            mentalModel:
              "• Think of an electrical circuit breaker panel in your home:\n  - Normally, electricity flows smoothly (**`CLOSED`**).\n  - If a broken toaster keeps short-circuiting, the breaker trips **`OPEN`** instantly to stop an electrical fire across the whole house (**protecting upstream thread pools**).\n  - After fixing the toaster, you flip the switch halfway (**`HALF_OPEN`**) to test one bulb safely before restoring full power.",
            whatItIs:
              "**Step-by-Step Lifecycle Across the 3 Circuit Breaker States:**\n1. **Step 1 — `CLOSED` (Normal Operation)**: Calls pass through normally while Resilience4j watches a sliding window (`slidingWindowSize: 100`). If failures stay below threshold, the circuit remains `CLOSED`.\n2. **Step 2 — Trips `OPEN` (Fail Fast Shield)**: Once failure rate reaches `50%` (or slow calls pass `80%`), the circuit flips **`OPEN`** for `waitDurationInOpenState` (e.g., `30s`). Requests skip the dead network call completely and invoke `@CircuitBreaker(fallbackMethod = ...)` in `< 1ms`!\n3. **Step 3 — Transitions to `HALF_OPEN` (Recovery Check)**: Once the `30s` wait finishes, Resilience4j sends `permittedNumberOfCallsInHalfOpenState` (e.g., `10` probe calls):\n   - If those probes succeed -> switches safely back to **`CLOSED`**.\n   - If probes still fail -> immediately trips back to **`OPEN`** for another `30s`.",
            whyItExists:
              "Without a Circuit Breaker, a single crashed payment API holds hundreds of caller threads waiting `10–30s` each until the entire upstream cluster freezes.",
            flowDiagram: {
              title: "Circuit Breaker State Machine (CLOSED -> OPEN -> HALF_OPEN)",
              subtitle: "How Resilience4j protects threads and tests automatic recovery safely",
              steps: [
                {
                  step: 1,
                  icon: "🟢",
                  title: "Step 1: CLOSED State (Monitors Sliding Window of 100 Calls)",
                  desc: "Normal traffic flows while tracking error rate % and slow calls %"
                }
              ],
              branches: {
                condition: "Step 2: Error Rate > 50% OR Slow Calls > Threshold?",
                options: [
                  {
                    label: "Yes -> Trips OPEN (30s Cooldown)",
                    color: "red",
                    badgeText: "🚨 FAIL FAST (< 1ms)",
                    description: "Skips dead downstream completely",
                    steps: [
                      {
                        step: "O1",
                        icon: "⚡",
                        title: "Executes Fallback Method Immediately",
                        desc: "Returns cached data, defaults, or queued HTTP 202 without waiting"
                      }
                    ]
                  },
                  {
                    label: "Wait Expires -> HALF_OPEN Probe",
                    color: "amber",
                    badgeText: "🧪 ALLOW 10 TEST CALLS",
                    description: "Verifies downstream health gradually",
                    steps: [
                      {
                        step: "H1",
                        icon: "🔁",
                        title: "Probes Pass -> CLOSED | Probes Fail -> Back to OPEN",
                        desc: "Prevents flooding a recovering server with full peak load instantly"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER LET CLIENT 4xx INPUT ERRORS TRIP THE BREAKER!",
              terminalDesc: "Configure ignoreExceptions (e.g. BadRequestException) and monitor via /actuator/circuitbreakers"
            },
            comparisonTable: {
              title: "The 3 Circuit Breaker States",
              headers: ["State", "Allows Network Calls?", "Behavior When Triggered", "Next Transition"],
              rows: [
                ["`CLOSED`", "YES (100%)", "Records outcomes in sliding window", "-> `OPEN` when threshold breached"],
                ["`OPEN`", "NO (0%)", "Runs `fallbackMethod` or throws `CallNotPermittedException` in < 1ms", "-> `HALF_OPEN` after cooldown wait timer"],
                ["`HALF_OPEN`", "Limited (e.g. 10 probes)", "Tests whether downstream service recovered", "-> `CLOSED` if healthy, else `OPEN`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class PaymentGatewayProxy {\n    @CircuitBreaker(name = \"payments\", fallbackMethod = \"queuePaymentFallback\")\n    public PaymentResult charge(OrderRequest req) {\n        return paymentClient.charge(req);\n    }\n\n    // Note: must accept original args + Throwable!\n    private PaymentResult queuePaymentFallback(OrderRequest req, Throwable ex) {\n        return PaymentResult.queued(\"Payment queued safely while gateway recovers\");\n    }\n}",
              explanation: "Ignore client validation errors (`ignoreExceptions: [BadRequestException]`) so bad user payloads don't trip your outage breaker for everyone."
            },
            tradeoffs:
              "• **Fallback Design Warning**: Ensure your fallback method is fast and local (cached value or enqueue) — never make another synchronous call to a fragile service inside your fallback!",
            followUpQuestions: [
              {
                "question": "What does `CallNotPermittedException` in application logs mean?",
                "answer": "It means your Circuit Breaker is currently **`OPEN`** and intentionally blocked an outbound network call in microseconds! If you see it unhandled, add or check the signature of your `fallbackMethod`."
              },
              {
                "question": "Contrast **Count-Based** vs **Time-Based Sliding Window** configurations cleanly in Resilience4j Circuit Breakers.",
                "answer": "Count-based (`last 100 calls`) stays quiet cleanly during dead 3 AM low traffic; Time-based (`last 60 seconds` paired with `minimumNumberOfCalls: 20`) reacts sharply during bursts while never falsely tripping on 2 sporadic night blips!"
              }
            ],
            usedInProduction:
              "Resilience4j circuit breakers protecting payment providers, external tax APIs, and ML recommendation engines.",
            relatedTopics: ["Cascading Failures & Bulkheads", "Retries with Jitter", "Slow Service Containment"]
          }
        },
        {
          id: "ms-res-4",
          question: "How do Timeouts, Exponential Backoff, and Random Jitter stop Retry Storms?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Pair strict **Timeouts** (never let threads hang forever) with **Smart Retries**: **only retry transient errors** (`503` / network timeout — NEVER `400` Bad Request) on **idempotent** operations, waiting longer each attempt (**Exponential Backoff**: `500ms -> 1s -> 2s`) plus a **Random Jitter** (`±30%`). Random jitter spreads retries smoothly so 5,000 failed requests don't all hammer the recovering server at the exact same millisecond.",
            mentalModel:
              "• Imagine 2,000 concert fans lose mobile signal at once and everyone hits Redial at the exact same `2.00s` interval — they keep knocking the cell tower down again and again (**Retry Storm / Thundering Herd**).\n• Adding **Exponential Backoff + Jitter** spreads calls out randomly (`1.1s`, `2.7s`, `4.3s`) so the server recovers cleanly!",
            whatItIs:
              "**Why Naive Retries Cause Outages:**\n• If a half-dead database already takes 5 seconds per query and every caller retries 3 times, load triples (**3x Retry Amplification**), turning a minor blip into a total crash!\n\n**4 Essential Rules for Safe Production Retries:**\n1. **Rule 1 — Set Short Explicit Timeouts First**: Always cap connect (`300ms`) and read (`1.5s`) timeouts so threads unlock fast before any retry begins.\n2. **Rule 2 — Retry ONLY Transient Failures**: Retry `IOException`, HTTP `503 Service Unavailable`, and `429 Too Many Requests` (`Retry-After`). **Never retry** `400 Bad Request`, `401 Unauthorized`, or `404 Not Found`.\n3. **Rule 3 — Verify Safety (Idempotency)**:\n  - Retry `GET`, `PUT`, and `DELETE` safely\n  - Only retry `POST` if the backend checks an **`Idempotency-Key`** (never accidentally double-charge cards!).\n4. **Rule 4 — Apply Exponential Backoff + Random Jitter**: Double wait duration each failure (`0.5s -> 1s -> 2s`) with ±30% randomness, and wrap **Circuit Breaker around Retry**.",
            whyItExists:
              "Brief micro-glitches (GC pause or pod rollout) happen daily in cloud networks; disciplined retries fix transient noise while preventing self-DDoS attacks.",
            flowDiagram: {
              title: "Safe Retry Evaluation with Exponential Backoff & Jitter",
              subtitle: "Distinguishing non-retryable client bugs from transient server blips",
              steps: [
                {
                  step: 1,
                  icon: "⏱️",
                  title: "Step 1: Attempt Call With Strict 1500ms Read Timeout",
                  desc: "Frees worker thread quickly if remote socket hangs"
                }
              ],
              branches: {
                condition: "Step 2: Inspect Error Type",
                options: [
                  {
                    label: "4xx Client Bug / Non-Idempotent Action",
                    color: "red",
                    badgeText: "✕ DO NOT RETRY",
                    description: "Failing permanently will always fail again",
                    steps: [
                      {
                        step: "N1",
                        icon: "🛑",
                        title: "Return Error to Caller Immediately",
                        desc: "Avoids wasted load and duplicate billing bugs"
                      }
                    ]
                  },
                  {
                    label: "503 / Timeout on Idempotent Request",
                    color: "green",
                    badgeText: "✓ BACKOFF + RANDOM JITTER",
                    description: "Waits 0.6s -> 1.4s -> 2.7s max 3 attempts",
                    steps: [
                      {
                        step: "R1",
                        icon: "🌊",
                        title: "Staggered Random Retry Succeeds Cleanly",
                        desc: "Respects Retry-After headers without synchronized spikes"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "AVOID MULTI-LAYER RETRIES (GATEWAY + SERVICE A + SERVICE B)",
              terminalDesc: "3 retries across 4 layers multiplies load 3^4 = 81x! Retry mainly at the edge or caller, with retry budgets (< 20%)"
            },
            comparisonTable: {
              title: "Retry Spacing Strategies Compared",
              headers: ["Strategy", "Attempt Wait Pattern", "Prevents Synchronized Spikes?", "Recommended?"],
              rows: [
                ["Immediate Fixed Retry", "`0ms, 0ms, 0ms` or `1s, 1s, 1s`", "NO (causes synchronized Retry Storms!)", "Avoid in prod"],
                ["Exponential Backoff Only", "`1s -> 2s -> 4s`", "Partial (clients that failed together still retry together!)", "Better"],
                ["Exponential Backoff + Full Jitter", "`0.8s -> 2.3s -> 3.9s` randomized", "YES (spreads retries evenly over time!)", "Best industry standard"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Resilience4j Retry with Exponential Backoff + Random Jitter (application.yml):\nresilience4j:\n  retry:\n    instances:\n      inventoryClient:\n        maxAttempts: 3\n        waitDuration: 500ms\n        enableExponentialBackoff: true\n        exponentialBackoffMultiplier: 2   # 500ms -> 1000ms -> 2000ms\n        enableRandomizedWait: true      # Adds jitter so pods don't retry in sync!\n        randomizedWaitFactor: 0.3\n        retryExceptions:\n          - java.io.IOException\n          - org.springframework.web.client.HttpServerErrorException",
              explanation: "Enabling `enableRandomizedWait: true` stops synchronized waves of container retries during downstream slowdowns."
            },
            tradeoffs:
              "• **Deadline Propagation**: If the incoming user HTTP request already has a total `2s` budget and 1.8s elapsed upstream, don't let downstream Service C waste CPU starting three `1s` retries for a user who already timed out!",
            followUpQuestions: [
              {
                "question": "Why should Circuit Breaker wrap Retry in Spring Cloud Resilience4j instead of Retry wrapping Circuit Breaker?",
                "answer": "Wait — carefully check your goal! In Spring Resilience4j's default aspect order, **Retry wraps CircuitBreaker** (`Retry` executes outside), or **CircuitBreaker wraps Retry** (depending on aspect order). Putting Retry *inside* Circuit Breaker prevents 3 retries from hiding an outage — each failed attempt counts toward the breaker, OR put CircuitBreaker outside so when OPEN all retries fail immediately without hammering!"
              },
              {
                "question": "Why does **Full Jitter** (`random_between(0, min(cap, base * 2^attempt))`) outperform plain Equal/Fixed Exponential Backoff?",
                "answer": "Even Exponential Backoff still causes 10,000 clients dying at `t = 0` to synchronize spikes together cleanly at `t = 2s, 4s, 8s` (`Retry Storms!`). **Full Jitter** smears all 10k retries smoothly across time saving recovering DBs!"
              }
            ],
            usedInProduction:
              "AWS SDK Standard Retry Mode (Full Jitter), gRPC retry policies, and Resilience4j HTTP clients.",
            relatedTopics: ["Circuit Breaker Pattern", "Idempotency Keys", "Cascading Failures"]
          }
        },
        {
          id: "ms-res-5",
          question: "How does Distributed Rate Limiting work (Token Bucket, Sliding Window & Redis)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**Rate Limiting** caps how many requests a single user, IP, or API key can send (`returning HTTP 429 Too Many Requests`), protecting backend databases from abusive spikes or buggy client loops. Use **Token Bucket** to allow healthy small bursts cleanly (API Gateways), or **Sliding Window** for accurate per-minute caps — and store shared counters atomically inside **Redis using a Lua script** so 10 gateway pods agree on one limit.",
            mentalModel:
              "• Think of a **Token Bucket**: you have a bucket holding max `20` tokens that refills smoothly at `10 tokens per second`.\n• You can spend a quick burst of `20` clicks immediately (bucket empties), then keep cruising steadily at `10/sec`.\n• Keeping that bucket inside **Redis** means Pod 1 and Pod 2 share one bucket instead of each letting a hacker send 20 requests!",
            whatItIs:
              "**Comparing the 3 Rate Limiting Algorithms:**\n• **Fixed Window Counter**: Increments `count` per clock minute (`12:00`, `12:01`). Simple, but lets someone send **2x burst traffic** right across the boundary (`11:59:59` + `12:00:01`).\n• **Sliding Window Counter**: Combines weighted counts from the previous window and current window to eliminate 2x minute-boundary spikes cleanly.\n• **Token Bucket (Industry Standard at Stripe / AWS / Spring Gateway)**: Maintains steady refill rate (`replenishRate`) plus temporary burst headroom (`burstCapacity`).\n\n**4-Step Atomic Check Across Multiple Gateway Pods (Redis + Lua):**\n1. **Step 1 — Extract Client Key**: Gateway identifies caller by authenticated `userId`, `API-Key`, or client IP.\n2. **Step 2 — Run Atomic Lua Script in Redis**: Instead of separate `GET` + `SET` calls (which race across 10 pods!), Redis executes one Lua script atomically in `< 1ms` to refill tokens and subtract 1.\n3. **Step 3 — Return Allowed vs Rejected**:\n   - Tokens `>= 1`: forwards request with `X-RateLimit-Remaining` header.\n   - Tokens `== 0`: immediately returns **`HTTP 429 Too Many Requests`** + `Retry-After: 1`.\n4. **Step 4 — Fallback Safely if Redis Blinks**: Configure a clear fail-open or per-pod local `Bucket4j` fallback so a brief Redis hiccup doesn't break non-critical reads.",
            whyItExists:
              "One misbehaving customer script or bot can consume 100% of shared database connections and degrade performance for all paying tenants.",
            flowDiagram: {
              title: "Distributed Token Bucket Rate Limiting (API Gateway + Redis Lua)",
              subtitle: "Enforcing one unified limit across 10 stateless Gateway pods in < 1ms",
              steps: [
                {
                  step: 1,
                  icon: "🔑",
                  title: "Step 1: Gateway Extracts Rate Key (`user:42` or `apiKey:xyz`)",
                  desc: "Determines per-tenant bucket key before calling backend microservices"
                },
                {
                  step: 2,
                  icon: "⚡",
                  title: "Step 2: Executes Atomic Redis Lua Token-Bucket Check",
                  desc: "Single-threaded Lua script avoids GET-then-SET race conditions completely",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Token Available in Redis Bucket?",
                options: [
                  {
                    label: "Tokens >= 1 (Allowed)",
                    color: "green",
                    badgeText: "✓ PROCEED + HEADERS",
                    description: "Decrements 1 token atomically",
                    steps: [
                      {
                        step: "A1",
                        icon: "📡",
                        title: "Forward Request -> Backend Service",
                        desc: "Attaches X-RateLimit-Remaining header in response"
                      }
                    ]
                  },
                  {
                    label: "Bucket Empty (Quota Exceeded)",
                    color: "red",
                    badgeText: "🚫 RETURN HTTP 429",
                    description: "Stops traffic safely at edge",
                    steps: [
                      {
                        step: "R1",
                        icon: "🛑",
                        title: "Reject Fast With HTTP 429 + Retry-After",
                        desc: "Saves downstream database and microservice CPU completely"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER USE PLAIN REDIS GET + INCR WITHOUT LUA OR ATOMIC COMMANDS",
              terminalDesc: "Notice: Redis + Lua ensures consistent atomic counting across multiple API Gateway replicas"
            },
            comparisonTable: {
              title: "Fixed Window vs Sliding Window vs Token Bucket",
              headers: ["Algorithm", "Handles Bursts Smoothly?", "Boundary Double-Spike?", "Memory per User Key"],
              rows: [
                ["Fixed Window Counter", "No (drops everything once cap hits)", "YES (2x allowed across 11:59 / 12:00)", "Tiny (1 integer)"],
                ["Sliding Window Counter", "Smooth enforcement", "No (weighted roll-over)", "Tiny (2 integers)"],
                ["Token Bucket", "YES (up to `burstCapacity`)", "No", "Small (token count + timestamp)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Cloud Gateway distributed Redis Token Bucket (application.yml):\nspring:\n  cloud:\n    gateway:\n      routes:\n        - id: orders-rate-limited\n          uri: lb://order-service\n          predicates:\n            - Path=/api/orders/**\n          filters:\n            - name: RequestRateLimiter\n              args:\n                redis-rate-limiter.replenishRate: 10   # Steady 10 req/sec\n                redis-rate-limiter.burstCapacity: 20   # Allow sudden burst up to 20\n                key-resolver: \"#{@userKeyResolver}\"    # Rate limit per user/tenant ID",
              explanation: "Spring Cloud Gateway runs a Redis Lua token-bucket script automatically per matching route and responds with `HTTP 429` cleanly."
            },
            tradeoffs:
              "• **Redis Dependency**: Every Gateway request hits Redis (`+0.5–1ms`). Decide carefully whether each route **fails open** (allows reads through if Redis is down) or **fails closed / falls back to local `Bucket4j`** (protects strict checkout/login limits).",
            followUpQuestions: [
              {
                "question": "How is Rate Limiting different from Load Shedding?",
                "answer": "**Rate Limiting** restricts requests **per individual client/API key** (`HTTP 429` fairness & quotas). **Load Shedding** protects the entire server by dropping excess global requests (`HTTP 503`) once server CPU or thread queues saturate regardless of which user sent them."
              },
              {
                "question": "How do Redis Rate Limiters survive cleanly if the Redis cache cluster momentarily drops (`Fail-Open vs Fail-Closed`)?",
                "answer": "Fail **Open** (`allow traffic through`) on core revenue browsing routes so cache blips never shut down checkout; Fail **Closed** (`falling back onto conservative local in-memory Pod limiters`) on high-risk OTP/login brute-force endpoints!"
              }
            ],
            usedInProduction:
              "Stripe API limits, GitHub API limits, Cloudflare Edge rate limiting, and Spring Cloud Gateway `RedisRateLimiter`.",
            relatedTopics: ["API Gateway & BFF", "Bulkhead Pattern", "Slow Service Containment"]
          }
        },
        {
          id: "ms-res-6",
          question: "How do Timeout Budgeting and Deadline Propagation work across chained Microservices?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "If Gateway has a `2s` user budget, Service A sets `5s`, and Service C sets `10s`, a slow Service C wastes threads doing work long after the user's browser already hung up! **Timeout Budgeting** enforces strictly shrinking inner timeouts (`Gateway 2.0s > Service A 1.5s > Service B 0.8s`), while **Deadline Propagation** passes the exact remaining `deadline` timestamp header so downstream retries cancel automatically when zero time remains.",
            mentalModel:
              "• Think of cooking dinner for a train departing in **15 minutes**:\n  - If slicing vegetables already took **13 minutes**, the oven doesn't start a **10-minute** roast for an empty platform (**Wasted Work**)! Passing the exact **remaining deadline clock (`2 min left`)** stops pointless work immediately across every station!",
            whatItIs:
              "**3-Step Timeout Budget & Deadline Discipline:**\n1. **Step 1 — Never Make Inner Timeouts Longer Than Outer Timeouts**: Notice common misconfiguration: Gateway timeout `3s`, Service B timeout `10s`, Hikari DB query timeout `30s`! Outer fails at `3s`, while inner keeps burning CPU & DB locks for 27 wasted seconds! Make inner timeouts strictly **smaller** than caller timeouts (`plus retry headroom`).\n2. **Step 2 — Propagate Remaining Deadline Headers (`grpc-timeout` / `X-Request-Deadline`)**: Compute remaining `deadlineMs = headerDeadline - now`. Before Service B calls Service C or starts a Retry, check `if (remainingMs <= 50)` -> abort instantly without hitting the network!\n3. **Step 3 — Pair With JDBC Statement Timeouts (`jakarta.persistence.query.timeout`)**: Propagate deadlines all the way into PostgreSQL `SET LOCAL statement_timeout` so slow abandoned queries cancel at the database too!",
            whyItExists:
              "Under heavy outage load, zombie requests whose callers already timed out consume 50%+ of backend DB and worker capacity.",
            flowDiagram: {
              title: "Deadline Propagation Cutting Off Zombie Work Across 4 Hops",
              subtitle: "gRPC propagates remaining deadline natively; REST gateways attach deadline headers",
              steps: [
                {
                  step: 1,
                  icon: "⏱️",
                  title: "Step 1: API Gateway Sets Total Request Budget (`Deadline = now + 2000ms`)",
                  desc: "Attaches deadline / remaining budget header before forwarding"
                },
                {
                  step: 2,
                  icon: "🐢",
                  title: "Step 2: Service A Uses 1600ms -> Calls Service B With Only 400ms Left",
                  desc: "Service B caps its own DB/HTTP timeout automatically at min(default, 400ms)!",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Remaining Budget Inside Service B Before Calling Service C?",
                options: [
                  {
                    label: "Enough Time Left (> 100ms)",
                    color: "green",
                    badgeText: "✓ PROCEED WITH TIGHT CAP",
                    description: "Sets Service C client timeout <= remaining ms",
                    steps: [
                      {
                        step: "O1",
                        icon: "⚡",
                        title: "Calls Service C Safely Within Budget",
                        desc: "Zero zombie threads outliving the user's request"
                      }
                    ]
                  },
                  {
                    label: "Deadline Already Expired (<= 0ms)",
                    color: "red",
                    badgeText: "🛑 CANCEL IMMEDIATELY",
                    description: "Skips Service C call & DB writes completely",
                    steps: [
                      {
                        step: "C1",
                        icon: "💾",
                        title: "Drops Request Before Wasting Downstream CPU",
                        desc: "Protects entire cluster from self-inflicted zombie traffic storms!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER SET DEFAULT HTTP/DB TIMEOUTS TO INFINITY!",
              terminalDesc: "Check RestClient/WebClient/OkHttp AND PostgreSQL `statement_timeout` — set explicit millisecond bounds everywhere!"
            },
            comparisonTable: {
              title: "Static Independent Timeouts vs Cascading Timeout Budgets",
              headers: ["Design", "What Happens Under Slowdown", "Zombie DB Work?"],
              rows: [
                ["Default (`No timeout / 60s` everywhere)", "One hung DB stalls all 200 threads forever", "Massive outage!"],
                ["Inverted (`Gateway 2s -> Svc A 10s -> DB 30s`)", "User sees HTTP 504, backend keeps running 28s!", "High zombie work waste!"],
                ["**Shrinking Budgets + Deadline Header**", "Inner hops stop immediately when budget expires", "**Near zero zombie work**!"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Interceptor shrinking downstream HTTP read timeout dynamically based on remaining deadline:\nlong remainingMs = RequestDeadlineContext.remainingMillis();\nif (remainingMs < 50) {\n    throw new DeadlineExceededException(\"Request deadline expired before calling Service C\");\n}\n// Use per-request timeout <= remaining budget cleanly (e.g. gRPC withDeadlineAfter(remainingMs))!",
              explanation: "Refusing to start expensive network calls or retries when `< 50ms` remains eliminates wasted cascade load during traffic spikes."
            },
            tradeoffs:
              "• **Never Trust Client Clock Wall Timestamps Directly**: Passing absolute timestamps (`expiresAt=1700000100`) fails if Pod A and Pod B's clocks drift by 500ms! Pass **relative remaining duration** (`grpc-timeout: 1400ms`, deducting measured time at each hop) instead.",
            followUpQuestions: [
              {
                "question": "Why should retries count INSIDE the caller's overall timeout budget rather than outside it?",
                "answer": "If a caller waits `2s` total, setting `3` retries each taking `2s` stretches total latency past `6s` — causing the outer Gateway to time out at `3s` cleanly anyway! Set inner attempt timeouts to e.g. `400ms` so `2–3` fast retries finish inside the overall `2s` deadline."
              },
              {
                "question": "Why should internal downstream servers inspect remaining propagated **Deadline Budget (`X-Request-Deadline`)** before starting expensive SQL work?",
                "answer": "If upstream Gateway already timed out waiting at `t = 2000ms`, a downstream Billing DB spending another 4 seconds finalizing queries wastes valuable DB locks & CPU on a dead request (`cancel early cleanly when budget <= 0`!)."
              }
            ],
            usedInProduction:
              "Google SRE Deadline Propagation (`Context.withDeadline` in Go/Java gRPC) and AWS Lambda remaining-time checks.",
            relatedTopics: ["gRPC Deadlines", "Retries with Backoff & Jitter", "Gray Failure Containment"]
          }
        }
      ]
    },
    {
      id: "failure-handling",
      title: "Cascading Failures, Bulkheads & Idempotency",
      questions: [
        {
          id: "ms-res-1",
          question: "Service A calls Service B, which calls Service C. Service C slows or crashes. How do you stop cascading failure?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Stop the cascade inside **Service B** before Service B's thread pool clogs and drags healthy endpoints and Service A down with it. Apply a **4-layer shield at Service B**: **1. Short strict timeouts**, **2. Bulkhead isolation** (cap max concurrent calls allowed to Service C so healthy endpoints keep plenty of threads free), **3. Circuit Breaker**, and **4. Graceful fallback**.",
            mentalModel:
              "• Think of a submarine with sealed **watertight Bulkhead compartments**:\n  - If Compartment C floods (**Service C fails**), shutting Compartment B's bulkhead door keeps the water strictly trapped there.\n  - The rest of the submarine (`Checkout`, `Search`, `Cart` for Service A) stays completely dry and running normally!",
            whatItIs:
              "**How Cascading Failures Happen:**\n• Service C stops replying -> Service B holds threads waiting `30s` per timeout -> all `200` Tomcat threads inside Service B freeze -> even healthy `/health` and `/cart` calls from Service A fail with timeouts!\n\n**4-Step Defense Stack Inside Service B:**\n1. **Step 1 — Short Connect & Read Timeouts**: Set connect (`300ms`) and read (`1.5s`) timeouts so threads don't wait 30–60 seconds on dead sockets.\n2. **Step 2 — Bulkhead Isolation (`Semaphore` or `ThreadPool`)**: Limit calls toward Service C to max `15` concurrent slots. Even during a burst, `185` out of `200` server threads stay completely free for healthy endpoints!\n3. **Step 3 — Circuit Breaker (Resilience4j)**: Trips **`OPEN`** automatically once failures or slow calls pass `50%`, skipping network calls in `< 1ms`.\n4. **Step 4 — Degraded Fallback Response**: For non-critical features (like `Reviews` or `Recommendations`), return an empty list or cached item so Checkout still succeeds with `HTTP 200`.",
            whyItExists:
              "Even with a Circuit Breaker enabled, a sudden burst of 500 concurrent requests can exhaust all shared server threads during the few seconds before the breaker trips!",
            flowDiagram: {
              title: "Stopping Cascading Failures With Bulkheads & Circuit Breakers",
              subtitle: "Service B quarantines failing Service C so healthy endpoints keep working cleanly",
              steps: [
                {
                  step: 1,
                  icon: "🚢",
                  title: "Step 1: Service A Sends Both Critical (Cart) & Optional (Reviews) Calls to Service B",
                  desc: "Service B has a shared pool of 200 worker threads"
                }
              ],
              branches: {
                condition: "Step 2: Bulkhead Partition Inside Service B When Service C Fails",
                options: [
                  {
                    label: "Service C Path (Bulkhead Cap = 15 Slots)",
                    color: "red",
                    badgeText: "🛡️ CONTAINED & ISOLATED",
                    description: "Short timeout -> Circuit OPEN -> Fallback",
                    steps: [
                      {
                        step: "B1",
                        icon: "🔒",
                        title: "Max 15 Threads Ever Touch Service C -> Circuit Opens",
                        desc: "Returns graceful cached/empty fallback immediately (< 1ms)"
                      }
                    ]
                  },
                  {
                    label: "Remaining Endpoints on Service B (185 Threads)",
                    color: "green",
                    badgeText: "✓ 100% HEALTHY & FAST",
                    description: "Checkout, Cart & Auth stay unaffected",
                    steps: [
                      {
                        step: "H1",
                        icon: "⚡",
                        title: "Healthy Features Keep Answering Service A Normally",
                        desc: "Zero cluster-wide crash from one broken downstream dependency"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE SEMAPHORE BULKHEADS WITH VIRTUAL THREADS (JAVA 21+)",
              terminalDesc: "Semaphore caps max concurrency inline with zero extra thread pool memory overhead"
            },
            comparisonTable: {
              title: "Semaphore Bulkhead vs ThreadPool Bulkhead",
              headers: ["Type", "How It Isolates", "Supports Timeouts?", "Best Fit"],
              rows: [
                ["`Semaphore` Bulkhead", "Caps concurrent in-flight callers via atomic counter (`maxConcurrentCalls: 15`)", "No (uses caller thread + HTTP client timeout)", "REST/WebClient/Virtual Threads (zero extra threads!)"],
                ["`ThreadPool` Bulkhead", "Dedicates a separate fixed worker queue/pool (`maxThreadPoolSize: 15`)", "YES (pairs with `@TimeLimiter` cleanly)", "Blocking SDKs needing isolated async thread pools"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class ProductDetailService {\n    // Step 2 + 3 + 4: Bulkhead limits concurrency + CircuitBreaker opens + Fallback degrades cleanly!\n    @Bulkhead(name = \"reviewsApi\", type = Bulkhead.Type.SEMAPHORE, fallbackMethod = \"emptyReviews\")\n    @CircuitBreaker(name = \"reviewsApi\", fallbackMethod = \"emptyReviews\")\n    public List<Review> fetchReviews(String productId) {\n        return reviewsClient.getForProduct(productId);\n    }\n\n    private List<Review> emptyReviews(String productId, Throwable t) {\n        return List.of(); // Product page still loads & lets user buy even if Reviews crashes!\n    }\n}",
              explanation: "Bulkhead limits Service C to a tiny concurrent slice while graceful degradation keeps primary customer revenue flows running."
            },
            tradeoffs:
              "**Over-partitioning Complexity:**\n• Don't create tiny 3-thread pools for every internal method\n• Apply Bulkheads selectively around risky external APIs, slow third parties, and non-critical widgets.",
            followUpQuestions: [
              {
                "question": "With Java 21+ Virtual Threads, should you use `ThreadPool` Bulkhead or `Semaphore` Bulkhead?",
                "answer": "Always use a **`Semaphore` Bulkhead** (`maxConcurrentCalls`)! Never pool Virtual Threads inside `ThreadPool` executors — limiting concurrency via Semaphore lets virtual threads park cheaply without wasting OS carrier memory."
              },
              {
                "question": "What is **Thread-Pool / Semaphore Bulkhead Isolation** in Resilience4j cleanly solving for Service B?",
                "answer": "Allocating separate bounded thread/connection pools per downstream dependency ensures that if Service C hangs, ONLY `10` Checkout->C threads stall cleanly while Service B's main health & Service-D endpoints keep serving 100% healthy traffic!"
              }
            ],
            usedInProduction:
              "Amazon retail product pages (drop Reviews/Recommendations cleanly under load while preserving Buy Now 100%).",
            relatedTopics: ["Circuit Breaker Pattern", "Slow Service Containment", "Retries with Jitter"]
          }
        },
        {
          id: "ms-res-2",
          question: "A customer reports the same payment was processed twice. How do you enforce Idempotency?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Prevent duplicate charges using end-to-end **Idempotency Keys**: **1.** Frontend sends one unique UUID `Idempotency-Key` per checkout click; **2.** Backend inserts `(idempotency_key UNIQUE, payload_hash, status=IN_PROGRESS)` into the database first; **3.** Duplicate/concurrent retries see the existing key and replay the cached result instead of charging again; **4.** Backend forwards the exact same key to Stripe/Adyen.",
            mentalModel:
              "• Think of a subway turnstile coin slot:\n  - Dropping token `#ABC` once unlocks the gate and charges one fare.\n  - Dropping token `#ABC` a second time hits the mechanical guard and shows the existing ticket receipt **without charging another dollar**.",
            whatItIs:
              "**5-Step Atomic Idempotency Implementation:**\n1. **Step 1 — Generate Client Key Once Per User Action**: Frontend generates 1 UUID when the Pay button is clicked. Every retry or poor-Wi-Fi refresh sends the **exact same `Idempotency-Key` header**.\n2. **Step 2 — Atomic DB Reservation Before Charging**: Insert `(idempotency_key PRIMARY KEY, request_hash, status='IN_PROGRESS')` first. The database `UNIQUE` constraint blocks two concurrent clicks atomically.\n3. **Step 3 — Handle Duplicates Safely**:\n   - If the existing row says `COMPLETED` and `request_hash` matches: return the saved JSON response (`HTTP 200`).\n   - If the existing row still says `IN_PROGRESS`: return `HTTP 409 Conflict` (`Request already processing`).\n   - If `request_hash` differs: reject (`HTTP 422` Key reused with different cart amount!).\n4. **Step 4 — Forward Key Downstream to Stripe / Adyen**: Pass the same `Idempotency-Key` to your external payment gateway so if your server crashes after charging Stripe and before saving Postgres, retries don't double-charge either.\n5. **Step 5 — Clean Up Expired Keys**: Prune idempotency rows older than `24–48 hours` with a scheduled cleanup job or table partition.",
            whyItExists:
              "Network timeouts frequently happen *after* a credit card succeeded on the server — safe clients must retry, so APIs must make retries 100% safe.",
            flowDiagram: {
              title: "Atomic Idempotency Key Flow (Zero Double Charges)",
              subtitle: "Preventing race conditions during simultaneous mobile double-taps and retries",
              steps: [
                {
                  step: 1,
                  icon: "🔑",
                  title: "Step 1: Receive POST /pay + Idempotency-Key + SHA-256 Body Hash",
                  desc: "Attempt atomic DB INSERT (key, hash, status=IN_PROGRESS)"
                }
              ],
              branches: {
                condition: "Step 2: Does Unique Key Insert Succeed?",
                options: [
                  {
                    label: "Insert Succeeds (First Time Seen)",
                    color: "green",
                    badgeText: "✓ CHARGE GATEWAY ONCE",
                    description: "Forwards Idempotency-Key to Stripe",
                    steps: [
                      {
                        step: "F1",
                        icon: "💳",
                        title: "Step 3A: Charge Stripe -> Save Response + Mark COMPLETED",
                        desc: "Caches exact JSON reply safely for any future retry"
                      }
                    ]
                  },
                  {
                    label: "Unique Constraint Hit (Duplicate / Race)",
                    color: "amber",
                    badgeText: "🛡️ REPLAY OR 409 CONFLICT",
                    description: "Never touches Stripe a second time!",
                    steps: [
                      {
                        step: "D1",
                        icon: "↩️",
                        title: "Step 3B: COMPLETED -> Replay Saved 200 | IN_PROGRESS -> 409",
                        desc: "Also checks SHA-256 hash -> rejects tampered body with 422!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER CHECK `if (!exists()) charge()` WITHOUT A DB UNIQUE CONSTRAINT",
              terminalDesc: "Two parallel clicks passing check-then-act in the same millisecond will both charge the card unless guarded by UNIQUE!"
            },
            comparisonTable: {
              title: "Idempotency Conflict Decision Table",
              headers: ["Existing DB Row State", "Payload Hash Matches?", "HTTP Status & Action"],
              rows: [
                ["No row found", "N/A", "Insert `IN_PROGRESS` -> execute charge -> save `COMPLETED` (`200`)"],
                ["`COMPLETED`", "YES", "Return cached original response immediately (`200 OK`) — zero charge!"],
                ["`IN_PROGRESS`", "YES", "Return `409 Conflict` (`Concurrent request still in flight, retry briefly`)"],
                ["Any", "NO (Mismatch!)", "Reject `422 Unprocessable Entity` (`Key reused for different amount/order`)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Step 2 & 3: Atomic database reservation prevents double charges even on concurrent clicks:\npublic PaymentResponse chargeSafely(String key, ChargeReq req) {\n    String hash = sha256(req);\n    try {\n        dedupeRepo.saveAndFlush(new IdempotencyRow(key, hash, \"IN_PROGRESS\"));\n    } catch (DataIntegrityViolationException duplicate) {\n        var row = dedupeRepo.findById(key).orElseThrow();\n        if (!row.hash().equals(hash)) throw new PayloadMismatchException();    // 422!\n        if (\"COMPLETED\".equals(row.status())) return row.cachedResponse();      // Replay 200!\n        throw new RequestInProgressException();                                 // 409!\n    }\n    var res = stripeClient.charge(req, key); // Step 4: Forward same key to Stripe!\n    dedupeRepo.markCompleted(key, res);\n    return res;\n}",
              explanation: "Relying on `DataIntegrityViolationException` (`UNIQUE` index) makes concurrent duplicate checks 100% atomic at the database level."
            },
            tradeoffs:
              "• **Storage Growth**: Storing full JSON responses grows database tables fast — keep responses trimmed and drop expired keys (`> 24–48h`) via hourly partitions.",
            followUpQuestions: [
              {
                "question": "Why forward the `Idempotency-Key` to Stripe if we already inserted it into our own Postgres DB?",
                "answer": "Suppose your service charges Stripe successfully, and the pod gets OOM-killed 5 milliseconds **before** marking your own Postgres row `COMPLETED`. When your retry runs, forwarding the exact same key to Stripe ensures Stripe returns its cached charge receipt instead of billing the card twice!"
              },
              {
                "question": "How long should Idempotency Keys live in DB/Redis storage and what breaks if keys expire too early?",
                "answer": "Keep strict financial idempotency keys (`checkout / payouts`) stored cleanly for at least `24h–7d` (`Stripe stores 24h`), backed cleanly by DB `UNIQUE(merchant_id, idem_key)`—expiring at 60s risks duplicate charges when mobile clients reconnect cleanly 5 minutes later!"
              }
            ],
            usedInProduction:
              "Stripe, PayPal, Adyen, Razorpay, and Uber ride payment APIs.",
            relatedTopics: ["Transactional Outbox Pattern", "Saga Pattern", "Retries with Jitter"]
          }
        },
        {
          id: "ms-res-3",
          question: "One microservice becomes slow (Gray Failure) and hurts the whole cluster. How do you contain it?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "A completely crashed server fails in `1ms` (`Connection Refused`) — a **slow degraded server (Gray Failure)** still returns `200 OK` after `15 seconds`, silently holding open threads, sockets, and Hikari connections across the cluster until everything stalls. Contain Gray Failures using **4 techniques**: **1. Slow-Call Circuit Breaking** (`slowCallRateThreshold`), **2. Bounded Timeouts**, **3. Adaptive Load Shedding / Backpressure**, and **4. Moving heavy calls to Async Kafka (`202 Accepted`)**.",
            mentalModel:
              "• A closed store puts up a sign immediately (**takes `1ms`**, customers turn around cleanly).\n• A store with one confused cashier who takes **2 hours per person** causes a line spilling down the block (**Gray Failure**), blocking unrelated shops next door unless security shuts that lane early (**slow-call circuit breaking**).",
            whatItIs:
              "**Why Slow Services Are Deadlier Than Crashed Services:**\n• Classic error-only Circuit Breakers (`5xx` rate) stay **CLOSED forever** during a severe GC pause or DB lock slowdown because calls technically still finish with `HTTP 200` after `12 seconds`!\n\n**4-Step Strategy to Isolate & Contain Slow Services:**\n1. **Step 1 — Add Slow-Call Thresholds to Circuit Breakers**: Configure Resilience4j `slowCallRateThreshold: 40` and `slowCallDurationThreshold: 1500ms`. Now extreme latency trips the breaker **`OPEN`** long before `5xx` errors start!\n2. **Step 2 — Use Hedged Requests on Fast Idempotent Reads**: For critical idempotent `GET` calls, if Replica A hasn't replied past p95 latency (`80ms`), launch backup `GET` #2 to Replica B and take whichever answers first (strictly capped to max `5–10%` of reads!).\n3. **Step 3 — Adaptive Load Shedding & Concurrency Limits**: Reject excess low-priority requests (`HTTP 503`) dynamically whenever queue response times climb (Netflix `concurrency-limits` / AIMD).\n4. **Step 4 — Offload Slow Writes to Async Kafka (`HTTP 202`)**: Stop holding browser HTTP sockets open during PDF generation, webhook delivery, or heavy fraud checks.",
            whyItExists:
              "Real-world distributed brownouts almost always appear first as creeping p99 latency spikes (`200 OK` in `8s`) rather than instant `500` exceptions.",
            flowDiagram: {
              title: "Containing Gray Failures (Slow Services Returning Late HTTP 200s)",
              subtitle: "Why latency-aware Circuit Breakers catch brownouts that error-only breakers miss",
              steps: [
                {
                  step: 1,
                  icon: "🐢",
                  title: "Step 1: Downstream DB Contention Causes 10-Second Latency Spikes",
                  desc: "Still returns HTTP 200, so naive 5xx error monitors stay asleep!"
                }
              ],
              branches: {
                condition: "Step 2: Resilience4j Monitors `slowCallDurationThreshold > 1.5s`",
                options: [
                  {
                    label: "< 40% Slow Calls",
                    color: "green",
                    badgeText: "✓ REMAIN CLOSED (+ HEDGED GETs)",
                    description: "Idempotent slow reads hedged safely",
                    steps: [
                      {
                        step: "H1",
                        icon: "⚡",
                        title: "Optional Second Read to Healthy Replica Beats Tail Spike",
                        desc: "Keeps p99 latency crisp for end users"
                      }
                    ]
                  },
                  {
                    label: ">= 40% Calls Exceed 1.5s",
                    color: "red",
                    badgeText: "🚨 TRIP CIRCUIT OPEN ON LATENCY",
                    description: "Stops holding upstream Tomcat pools",
                    steps: [
                      {
                        step: "S1",
                        icon: "🛡️",
                        title: "Quarantine Slow Dependency & Run Fast Fallback / Async 202",
                        desc: "Frees upstream threads & Hikari DB connections immediately!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "ALWAYS SET BOTH `failureRateThreshold` AND `slowCallRateThreshold`",
              terminalDesc: "Notice: pair with Spring Kafka `consumer.pause()` if downstream databases slow down during stream consumption!"
            },
            comparisonTable: {
              title: "Crashed Service vs Slow Service (Gray Failure)",
              headers: ["Behavior", "Hard Crash (Down)", "Gray Failure (Very Slow)"],
              rows: [
                ["Typical Caller Signal", "`Connection Refused` / `503` in `1ms`", "Holds socket open for `5–30s` returning `200`"],
                ["Caught by Error-Only Breakers?", "YES (immediately)", "NO (stays `CLOSED` while threads exhaust!)"],
                ["Thread Pool Impact", "Low (threads fail & release immediately)", "SEVERE (pins 100% of Tomcat & Hikari pools!)"],
                ["Fix", "Timeout + Retry + Fallback", "`slowCallRateThreshold` + Timeout + Bulkhead + Load Shedding"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Catch Gray Failures cleanly using slowCallRateThreshold in Resilience4j (application.yml):\nresilience4j:\n  circuitbreaker:\n    instances:\n      fraudCheckService:\n        slidingWindowSize: 50\n        failureRateThreshold: 50\n        slowCallDurationThreshold: 1500ms  # Calls > 1.5s count as 'slow' failures!\n        slowCallRateThreshold: 40          # Trip OPEN if >= 40% calls exceed 1.5s!\n        waitDurationInOpenState: 20s",
              explanation: "Tracking `slowCallRateThreshold` flips the breaker `OPEN` on latency brownouts before upstream thread pools starve."
            },
            tradeoffs:
              "• **Hedged Requests Risk**: Launching backup read #2 doubles traffic if the *entire* database cluster is overloaded — guard hedging strictly with a token budget (`max 5–10%` extra read load).",
            followUpQuestions: [
              {
                "question": "How does Backpressure prevent Kafka or WebFlux consumers from crashing when their own database slows down?",
                "answer": "Reactive streams pull only `request(n)` items the consumer has spare capacity to handle, and Spring Kafka can invoke `MessageListenerContainer.pause()` automatically when slowdowns happen — pausing polling without dropping messages or blowing up heap memory!"
              },
              {
                "question": "How do **Slow-Call Rate Thresholds** inside Circuit Breakers detect Gray Failures (`200 OK in 9 seconds`) better than HTTP 5xx checks alone?",
                "answer": "A failing database connection hanging for `10s` still occasionally drips HTTP `200`, starving upstream pools quietly! Setting `slowCallDurationThreshold: 2s` + `slowCallRateThreshold: 50%` trips the breaker cleanly on silent latency degradation!"
              }
            ],
            usedInProduction:
              "Google Tail-at-Scale hedged requests, Netflix adaptive concurrency limiters, and latency-based circuit breakers.",
            relatedTopics: ["Cascading Failures & Bulkheads", "Circuit Breaker Pattern", "Observability Metrics"]
          }
        },
        {
          id: "ms-res-7",
          question: "How do Load Shedding, Priority Queuing & Graceful Degradation keep core checkout online during spikes?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "During 10x traffic surges (**Black Friday / Concert Drops**), trying to serve 100% of requests crashes every pod so **0% succeed**. **Load Shedding** intentionally drops excess traffic at the door (`HTTP 503 Retry-After`) once CPU or active queue limits saturate, **Priority Queuing** keeps critical `Checkout / Payments` alive ahead of `Analytics / Recommendations`, and **Graceful Degradation** turns off heavy optional widgets cleanly.",
            mentalModel:
              "• Think of a hospital ER during a city emergency:\n  - Doctors do **Triage (Priority + Load Shedding)**: treat life-critical patients first (`Checkout / OTP Login`), ask minor checkups to come back later (**HTTP 503 Retry-After**), and turn off cosmetic services cleanly (**Graceful Degradation**) instead of collapsing the whole hospital!",
            whatItIs:
              "**3-Step Survival Strategy Under 10x Spike Overload:**\n1. **Step 1 — Tag Traffic With Priority Tiers (`P0`..`P3`)**: Attach headers or gateway rules: `P0 = Payment / Login`, `P1 = Checkout`, `P2 = Product Search`, `P3 = Reviews / Batch Analytics`.\n2. **Step 2 — Adaptive Load Shedding at Edge & Pod**: Reject `P3` and `P2` calls early at the API Gateway (`HTTP 503` + `Retry-After: 5`) the instant p99 latency or concurrency thresholds cross critical limits — keeping latency flat for accepted `P0/P1` requests (**Little's Law**!).\n3. **Step 3 — Flip Feature Flags for Graceful Degradation**: Disable expensive personalized ML feeds (`fallback to precomputed static top-10 cache` in CDN!) saving 70% of cluster CPU instantly without redeploying!",
            whyItExists:
              "Queues without bounded shedding enter **Metastable Failure** — servers spend 95% of CPU context-switching and timing out old expired requests even after the traffic spike ends!",
            flowDiagram: {
              title: "Priority Triage + Load Shedding Saving Core Checkout Under 10x Surge",
              subtitle: "Dropping low-priority load cleanly instead of letting queues blow p99 latency globally",
              steps: [
                {
                  step: 1,
                  icon: "📈",
                  title: "Step 1: Surge Hits 50,000 RPS (Exceeds Healthy 20,000 RPS Cluster Cap)",
                  desc: "Latency & active concurrency trigger automatic overload state"
                }
              ],
              branches: {
                condition: "Step 2: Priority Classification of Incoming Requests",
                options: [
                  {
                    label: "P0 / P1 Critical (`Checkout`, `Pay`, `OTP`)",
                    color: "green",
                    badgeText: "✓ ADMITTED WITH FULL SPEED",
                    description: "Protected capacity stays crisp (< 100ms)",
                    steps: [
                      {
                        step: "C1",
                        icon: "💳",
                        title: "Processed Cleanly Using Pre-Reserved Capacity",
                        desc: "Revenue-generating payments stay 99.99% successful!"
                      }
                    ]
                  },
                  {
                    label: "P3 Low-Priority (`Recommendations`, `Reports`, `Bots`)",
                    color: "red",
                    badgeText: "✂️ SHED FAST (HTTP 503 / CACHED)",
                    description: "Rejected in < 1ms before hitting databases",
                    steps: [
                      {
                        step: "S1",
                        icon: "🛡️",
                        title: "Serves Static CDN Cache or Immediate HTTP 503",
                        desc: "Saves 60%+ DB CPU and prevents total cluster death spiral!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE LIFO SCHEDULING OR SHORT QUEUES DURING OVERLOAD",
              terminalDesc: "Notice: under heavy backlog, serving newest requests first (CoDel / LIFO) delivers higher valid completion than stale FIFO timeouts!"
            },
            comparisonTable: {
              title: "Rate Limiting vs Load Shedding vs Graceful Degradation",
              headers: ["Defense", "Triggered By", "Focus", "Action Taken"],
              rows: [
                ["**Rate Limiting**", "Individual client/IP exceeds quota", "**Per-Tenant Fairness**", "Rejects noisy tenant (`HTTP 429`) cleanly"],
                ["**Load Shedding**", "Server CPU / concurrency / latency hits saturation", "**Protect Entire Server Survival**", "Rejects lowest-priority global requests (`HTTP 503`) fast"],
                ["**Graceful Degradation**", "Circuit opens OR Emergency feature toggle", "**Maintain Core UX Smoothly**", "Hides non-critical Recommendations / shows cached static page"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Priority Load Shedding Filter checking adaptive concurrency budget + priority tier:\n@Override\npublic void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {\n    String tier = ((HttpServletRequest) req).getHeader(\"X-Request-Priority\"); // P0..P3\n    int active = inFlightCounter.incrementAndGet();\n    try {\n        // Shed P2/P3 low-priority load early when pod reaches 80% capacity so P0 payments keep running!\n        if (active > MAX_SAFE_CONCURRENCY * 0.8 && !\"P0\".equals(tier) && !\"P1\".equals(tier)) {\n            ((HttpServletResponse) res).setStatus(503);\n            ((HttpServletResponse) res).setHeader(\"Retry-After\", \"5\");\n            return;\n        }\n        chain.doFilter(req, res);\n    } finally {\n        inFlightCounter.decrementAndGet();\n    }\n}",
              explanation: "Reserving the top 20% of pod concurrency exclusively for `P0/P1` requests prevents low-priority background browsing from crashing checkout."
            },
            tradeoffs:
              "• **Retry Amplifier Danger**: Returning `HTTP 503` without `Retry-After` makes well-meaning mobile clients retry *immediately*, turning shed traffic into a worse retry loop! Always include `Retry-After` or shed low-priority bots silently.",
            followUpQuestions: [
              {
                "question": "Why does queuing requests in a FIFO backlog for 10 seconds often trigger a Metastable Failure?",
                "answer": "Because every client times out around 3s anyway! By the time a FIFO server finishes working through 10-second-old requests, the callers have long hung up and retried — wasting 100% of server CPU on dead requests cleanly forever until you shed the queue!"
              },
              {
                "question": "Compare **Client-Side Load Shedding** vs **Server LIFO Priority Queueing** during massive brownouts (`CoDel` style).",
                "answer": "Under overload, classic FIFO queues make **100% of users wait 15 seconds and timeout cleanly** (`zero successful checkouts!`). Switching overloaded queues to **LIFO** (`serving fresh newest arrivals immediately while shedding stale timed-out requests`) + shedding `P2` non-critical traffic recovers high completion rate smoothly!"
              }
            ],
            usedInProduction:
              "Amazon Prime Day load shedding & cached fallback pages, Stripe adaptive priority shedding, and Netflix Zuul concurrency limiters.",
            relatedTopics: ["Distributed Rate Limiting", "Gray Failure Containment", "Feature Flags & Dark Launches"]
          }
        }
      ]
    },
    {
      id: "resilience-scenarios",
      title: "Chaos Engineering & Production Scenarios",
      questions: [
        {
          id: "ms-res-8",
          question: "How do Chaos Engineering & Fault Injection Testing work (Chaos Mesh, Toxiproxy & Game Days)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Resilience4j timeouts, circuit breakers, and fallback paths **never get exercised in happy-path unit tests** — teams regularly discover during a real 2 AM outage that a fallback method had a typo or timeout didn't trigger! **Chaos Engineering** proactively injects controlled real failures (`kill pod`, `+3000ms network latency`, `drop DNS`, `100% disk fill`) using **Toxiproxy**, **Chaos Mesh / Litmus**, or Istio fault headers in Staging and controlled **Game Days**.",
            mentalModel:
              "• You don't wait for a real earthquake to test if the building's backup generator switches on cleanly — you run scheduled **fire drills** (**Chaos Game Days**) pulling the main breaker intentionally during daytime while engineers watch calmly!",
            whatItIs:
              "**4-Step Controlled Chaos Experiment Workflow:**\n1. **Step 1 — Define Healthy Baseline Metrics (`Steady State`)**: Know normal `p99 < 250ms` and `Checkout 5xx < 0.05%` before breaking anything.\n2. **Step 2 — Form a Specific Hypothesis**: Example: *If `reviews-service` hangs for 5 seconds, Checkout continues answering under 300ms using empty-review fallback.*\n3. **Step 3 — Inject Small Blast-Radius Fault**: Use **Toxiproxy** in Testcontainers, **Istio HTTP fault injection**, or **Chaos Mesh** (targeting strictly 1 staging namespace or 1% canary pod) with an instant **Abort Button**!\n4. **Step 4 — Inspect Metrics & Fix Silent Gaps**: Check if the Circuit Breaker opened, logs stayed readable (`traceId`), and alerts fired without false alarms — fix discovered bugs immediately!",
            whyItExists:
              "Untested fallback code and misconfigured infinite timeouts break silently in production only when you need them most.",
            flowDiagram: {
              title: "Controlled Chaos Engineering & Fault Injection Loop",
              subtitle: "Testing timeouts, Bulkheads, retries, and DB failovers BEFORE real customers trigger them",
              steps: [
                {
                  step: 1,
                  icon: "📊",
                  title: "Step 1: Verify Normal Baseline (Steady State RED Metrics)",
                  desc: "Check error rate, p99 latency, and thread pool health"
                },
                {
                  step: 2,
                  icon: "💉",
                  title: "Step 2: Inject Controlled Fault (3s Delay / Pod Kill / Blackhole)",
                  desc: "Starts inside small blast radius (1 test pod or staging Toxiproxy)",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "🔧",
                  title: "Step 3: Observe Circuit Breaker, Alerts & Fix Discovered Bugs",
                  desc: "Often reveals missing timeouts, wrong fallback args, or missing `preStop`"
                }
              ],
              terminalTitle: "START CHAOS IN CI TESTCONTAINERS (TOXIPROXY) BEFORE PRODUCTION GAMEDAYS",
              terminalDesc: "Notice: always build an instant Abort Kill Switch so a staging experiment never hurts real traffic!"
            },
            comparisonTable: {
              title: "Fault Injection Tools by Environment",
              headers: ["Tool", "Layer", "Best Used For"],
              rows: [
                ["**Toxiproxy + Testcontainers**", "Local TCP proxy in JUnit CI", "Testing Redis/Postgres 5s hangs, packet cuts & Resilience4j fallbacks deterministically!"],
                ["**Istio Fault Injection**", "Service Mesh Envoy header rule", "Injecting `503` or `3s` delay cleanly *only* on requests carrying header `x-chaos-test: true`!"],
                ["**Chaos Mesh / LitmusChaos**", "Kubernetes cluster CRD", "Killing random pods, dropping DNS, taxing CPU/IO during team Game Days"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Zero-Risk Production Canary Chaos via Istio: inject 4s latency ONLY for internal synthetic test header!\napiVersion: networking.istio.io/v1beta1\nkind: VirtualService\nmetadata:\n  name: reviews-chaos-test\nspec:\n  hosts: [reviews-service]\n  http:\n    - match:\n        - headers:\n            x-chaos-user: { exact: \"qa-bot\" }   # Zero impact on real paying customers!\n      fault:\n        delay:\n          percentage: { value: 100 }\n          fixedDelay: 4s\n      route: [{ destination: { host: reviews-service } }]",
              explanation: "Header-scoped fault injection tests real production timeout & fallback paths safely using synthetic canary traffic without affecting real customers."
            },
            tradeoffs:
              "• **Chaos Without Observability Is Just Damage**: Never run chaos tests unless you already have clean Metrics, Alerts, and a clear Abort Kill Switch configured.",
            followUpQuestions: [
              {
                "question": "How can you run chaos fault tests automatically on every Git pull request in CI?",
                "answer": "Pair **JUnit 5 + Testcontainers + Toxiproxy**! Your JUnit test spins up Postgres/Redis behind a Toxiproxy TCP tunnel, injects a `3,000ms` latency toxic programmatically, calls your `@CircuitBreaker` service, and verifies it fast-falls back within `500ms` cleanly!"
              },
              {
                "question": "What is the **Blast Radius Rule** and automated Abort Condition mandatory in production Chaos Game Days?",
                "answer": "Start experiments cleanly scoped to 1 Canary Pod / 1% non-critical AZ cohort with explicit steady-state hypothesis & automated monitoring kill-switch (`abort instantly if checkout error rate crosses +0.5%`)."
              }
            ],
            usedInProduction:
              "Netflix Simian Army / FIT (Failure Injection Testing), Gremlin, and Amazon GameDays across tier-1 cloud teams.",
            relatedTopics: ["Circuit Breaker Pattern", "Microservices Testing Pyramid", "Cascading Failures"]
          }
        },
        {
          id: "ms-res-9",
          question: "Production Scenario: Checkout requests randomly fail with `504 Gateway Timeout` across 8 services under peak load. How do you debug & fix it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Follow a calm **5-Step Production Triage Runbook**: **1.** Check RED Metrics (`which service latency jumped?`), **2.** Pull a failing `traceId` waterfall (`which exact child Span hit 30s?`), **3.** Inspect DB/Thread pools (`HikariPool exhausted?` / `Tomcat threads maxed?`), **4.** Stop the bleed immediately (`enable Load Shedding`, kill runaway lock queries, check recent Canary rollback), **5.** Add structural fixes (`Timeouts`, `Bulkheads`, `missing Index`, `Retry Jitter`).",
            mentalModel:
              "• Don't randomly restart all 8 microservice pods blindly (**destroys thread/heap evidence AND resets empty cold caches making load worse!**).\n• Follow the exact breadcrumb trail from **API Gateway Metrics -> Failing Trace Span -> Exact Database/Thread Pool Lock**!",
            whatItIs:
              "**Step-by-Step 5-Minute War-Room Investigation Flow:**\n1. **Step 1 — Check Gateway & Edge Metrics First**: Check whether `504` spike hit ALL routes or specifically `POST /checkout` after a recent deploy (`canary metric jump -> instant rollback!`).\n2. **Step 2 — Grab 3 Failing `traceId`s From Tempo / Jaeger**: Look at the flame graph: did `Order` spend 28s waiting on `Inventory`, OR did `Inventory` hang 28s waiting inside `PostgreSQL` (`HikariPool` wait vs slow unindexed SQL)?\n3. **Step 3 — Check Saturation Metrics (`USE`: DB Connections, CPU, GC)**:\n   - Look for **Thread Pool Starvation** (`Tomcat busy threads == 200`), **Hikari Connection Timeout**, or **Frequent Full GC pauses**.\n4. **Step 4 — Immediate Mitigation (Stop Bleeding First!)**: Roll back any fresh deploy, drop `P3` traffic via Load Shedding / feature flags, cancel stuck `pg_stat_activity` DB locks.\n5. **Step 5 — Long-Term Root Fix**: Add missing composite SQL index, cap timeouts (`1.5s`), isolate with Bulkheads, and prevent client Retry Storms (`enableRandomizedWait`).",
            whyItExists:
              "Interviewers specifically test calm real-world production debugging methodology rather than just memorized pattern names.",
            flowDiagram: {
              title: "5-Step `504 Gateway Timeout` Debugging War-Room Runbook",
              subtitle: "Locating the true culprit across 8 microservices cleanly without blind pod restarts",
              steps: [
                {
                  step: 1,
                  icon: "📈",
                  title: "Step 1: Check Recent Deployments & Scope via Gateway RED Metrics",
                  desc: "Notice if errors started right after a rollout -> rollback Canary immediately!"
                },
                {
                  step: 2,
                  icon: "🔍",
                  title: "Step 2: Open Failing `traceId` Flame Graph in Jaeger / Tempo",
                  desc: "Pinpoints the exact slow service span AND whether time waited in HTTP vs SQL vs Lock",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: What Does the Bottleneck Span Reveal?",
                options: [
                  {
                    label: "Hikari / Database Span Hung",
                    color: "amber",
                    badgeText: "🗄️ DB LOCK / MISSING INDEX",
                    description: "Check pg_stat_activity & Hikari pending",
                    steps: [
                      {
                        step: "D1",
                        icon: "🔧",
                        title: "Terminate Blocking Lock / Fix Missing Index / Bound Pool",
                        desc: "Notice: blindly scaling app pods 2x -> 10x crashes Postgres harder!"
                      }
                    ]
                  },
                  {
                    label: "Downstream HTTP Call Hung (No Timeout)",
                    color: "red",
                    badgeText: "🕸️ CASCADING THREAD STARVATION",
                    description: "Missing timeout / retry amplification",
                    steps: [
                      {
                        step: "H1",
                        icon: "🛡️",
                        title: "Shed Low-Priority Load + Add Timeout + Circuit Breaker",
                        desc: "Restores healthy endpoints fast while external partner recovers"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER BLINDLY DOUBLE POD COUNT WHEN POSTGRES IS THE BOTTLENECK!",
              terminalDesc: "Doubling 10 pods -> 20 pods opens 2x more Hikari DB connections and crushes Postgres completely!"
            },
            comparisonTable: {
              title: "Common `504` Culprits & Exact Remedies",
              headers: ["Root Symptom Seen in Trace", "Likely Root Cause", "First Mitigation"],
              rows: [
                ["20s gap *before* SQL executes inside app", "**Hikari Connection Pool Starved** (wait leak / long `@Transactional` over HTTP!)", "Move HTTP calls OUTSIDE `@Transactional`; tune Hikari `20`"],
                ["One `SELECT` takes `18s` cleanly in trace", "Missing DB index OR row lock (`SELECT FOR UPDATE`) contention", "Inspect `EXPLAIN ANALYZE` / `pg_stat_activity`; terminate lock"],
                ["Caller sends 3x bursts right on minute boundary", "No Jitter on Retries + `5xx` Cascade", "Shed non-critical traffic (`503`), roll deploy back, add Jitter"],
                ["Only 1 pod slow with flat `2s` gaps", "JVM GC Stop-The-World pause / Memory Leak", "Capture Heap Dump (`jcmd`) before terminating pod cleanly!"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Instant SRE PostgreSQL triage query during a microservices 504 incident:\nSELECT pid, now() - query_start AS duration, wait_event_type, state, left(query, 80)\nFROM pg_stat_activity\nWHERE state <> 'idle' AND now() - query_start > interval '2 seconds'\nORDER BY duration DESC;\n-- Spot blocking locks immediately with: SELECT pg_blocking_pids(pid);",
              explanation: "Checking active DB durations and `pg_blocking_pids` takes 2 seconds and reveals whether microservice pods are genuinely hanging on a Postgres lock."
            },
            tradeoffs:
              "• **Capture Forensics Before Deleting Stuck Pods**: Don't rush to `kubectl delete pod` if JVM memory leaked — grab a thread dump (`jcmd Thread.print`) or heap snapshot first, or mark unready cleanly.",
            followUpQuestions: [
              {
                "question": "Why does placing a `restClient.post()` call *inside* a Spring `@Transactional` service method quickly cause cluster-wide `504` outages?",
                "answer": "Because Hibernate holds a precious **Hikari database connection open cleanly from entry to exit** of `@Transactional`! Calling a sluggish external HTTP API inside that method pins Postgres connections idle for 5–10 seconds each — exhausting `maximumPoolSize` across the entire app!"
              },
              {
                "question": "Why can HikariCP database pool exhaustion masquerade identically as network timeouts across downstream logs?",
                "answer": "Threads waiting `connectionTimeout (30s)` blocked trying to lease 1 DB connection sit idle holding Tomcat worker threads—causing upstream gateways to throw `504 Gateway Timeout` even though Postgres CPU sits at 5%! Inspect **Pool Pending Threads** first!"
              }
            ],
            usedInProduction:
              "Standard SRE P1 microservice triage runbooks at Stripe, Shopify, and Kubernetes enterprise engineering teams.",
            relatedTopics: ["3 Pillars & RED Method", "Timeout Budgeting", "Cascading Failures & Bulkheads"]
          }
        },
        {
          id: "ms-res-10",
          question: "Production Scenario: One malformed Kafka message (Poison Pill) keeps crashing consumers and triggers Retry Storms. How do you solve it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "When one malformed JSON event crashes `@KafkaListener` repeatedly without error handling, the consumer restarts forever without committing offsets — triggering **Kafka Rebalance Storms** while thousands of valid orders stall! Fix cleanly in 4 steps: **1.** Wrap deserialization with `ErrorHandlingDeserializer`, **2.** Classify non-retryable bugs cleanly (`DeserializationException`, `4xx`) directly to `.DLT`, **3.** Move transient glitches to Non-Blocking Retry Topics, **4.** Monitor `.DLT` spikes and replay idempotently after hotfix.",
            mentalModel:
              "• If one jammed box keeps hitting a factory conveyor scanner every 2 seconds causing an emergency stop (**Pod Crash -> Partition Rebalance**), the entire factory freezes!\n• Put an auto-diverter gate (**`ErrorHandlingDeserializer` + DLT**) at the front so damaged boxes slide cleanly aside onto an inspection tray without ever stopping valid work!",
            whatItIs:
              "**4-Step Recovery & Prevention Plan:**\n1. **Step 1 — Catch Bad Payloads at Deserialization (`ErrorHandlingDeserializer`)**: Without it, Spring crashes inside the Kafka poll thread *before* `@KafkaListener` even runs! Wrapping with `ErrorHandlingDeserializer` captures corrupted bytes safely and delegates cleanly to `@DltHandler`.\n2. **Step 2 — Split Permanent Bugs From Transient Errors**: Configure `NotRetryableException` (`NullPointerException`, `IllegalArgumentException`, schema mismatch) to jump **immediately to `.DLT`** instead of burning 10 wasted retries!\n3. **Step 3 — Enforce Non-Blocking Delayed Retries**: Transient errors (`DB timeout`) shift cleanly to `retry-1m -> retry-5m` topics so healthy customers never wait.\n4. **Step 4 — Safe Production Remediation**: Drain/isolate the Poison Pill in `.DLT` immediately to clear backlog, patch the bug cleanly, and replay those few `.DLT` events cleanly.",
            whyItExists:
              "Poison pills paired with unbounded blocking retries routinely take down entire downstream microservice fleets for hours during deployments or schema bugs.",
            flowDiagram: {
              title: "Handling a Poison Pill Without Rebalance Storms or Lag Backlogs",
              subtitle: "ErrorHandlingDeserializer + NotRetryable classification keeps healthy events flowing",
              steps: [
                {
                  step: 1,
                  icon: "💣",
                  title: "Step 1: Corrupted / Unexpected Message Arrives on Partition 3",
                  desc: "Fails JSON parsing or triggers domain IllegalArgumentException"
                }
              ],
              branches: {
                condition: "Step 2: Consumer Error Handling Configured?",
                options: [
                  {
                    label: "No DLQ / Infinite Retry Loop",
                    color: "red",
                    badgeText: "💥 REBALANCE STORM + BACKLOG",
                    description: "Pod crashes or exceeds max.poll.interval.ms",
                    steps: [
                      {
                        step: "C1",
                        icon: "🚨",
                        title: "Partition 3 Halts Forever -> Consumer Kicked Out",
                        desc: "Rebalance cascades load across remaining healthy consumer pods!"
                      }
                    ]
                  },
                  {
                    label: "ErrorHandlingDeserializer + @RetryableTopic + DLT",
                    color: "green",
                    badgeText: "✓ ISOLATED TO .DLT IN < 5ms",
                    description: "Skips permanent bug -> commits offset safely",
                    steps: [
                      {
                        step: "F1",
                        icon: "🛡️",
                        title: "Routes Poison Pill to `orders.DLT` + Fires Slack Alert",
                        desc: "Healthy Offset #101, #102 keep processing with ZERO stall!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER PUT A BLIND RETRY LOOP INSIDE `@KafkaListener`",
              terminalDesc: "Notice: always check consumer offset lag AND `.DLT` message count in Prometheus alerts!"
            },
            comparisonTable: {
              title: "Handling Different Failure Causes in Event Consumers",
              headers: ["Failure Cause", "Retry on Main Consumer?", "Correct Action"],
              rows: [
                ["Corrupted JSON / Missing required field", "**NO** (`retrying 100x still fails!`)", "Send immediately to **`.DLT`** + alert team"],
                ["Business state violation (`Order already refunded`)", "**NO**", "Log cleanly / audit + commit offset (idempotent no-op)"],
                ["Downstream HTTP `503` / Postgres blip", "Non-blocking **Retry Topic** (`1m -> 5m`)", "Shift aside safely; commit main offset; fall back to `.DLT` after max tries"],
                ["Global DB maintenance outage", "Pause container (`container.pause()`)", "Avoid flooding `.DLT` with 1 million valid events during planned DB restart!"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Protect `@KafkaListener` from crashing permanently BEFORE code runs:\nspring:\n  kafka:\n    consumer:\n      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer\n      properties:\n        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer",
              explanation: "`ErrorHandlingDeserializer` wraps `JsonDeserializer` so bad JSON sends cleanly to the Dead Letter Topic instead of throwing uncaught poll exceptions forever."
            },
            tradeoffs:
              "• **DB Outage vs Poison Pill Trap**: If the *entire Postgres DB goes down for 2 minutes*, sending 500,000 normal events cleanly into `.DLT` creates huge manual replay work! Detect global infra downtime (**Circuit Breaker OPEN -> call `listener.pause()`**) instead of dumping everything into `.DLT`!",
            followUpQuestions: [
              {
                "question": "How do you prevent dumping 500,000 valid messages into the Dead Letter Queue if your database has a brief 2-minute outage?",
                "answer": "Pair a **Circuit Breaker** with your Kafka consumer! When failures cross 50% (`DB offline`), open the circuit and invoke Spring Kafka's **`MessageListenerContainer.pause()`** cleanly — leaving messages safely inside Kafka's main partitions until DB health resumes!"
              },
              {
                "question": "Why does Spring Kafka **`DeadLetterPublishingRecoverer`** require configuring explicit backoff (`FixedBackOff` / `ExponentialBackOff`) before forwarding to `.DLT`?",
                "answer": "Short transient glitches (`brief network hiccup`) resolve cleanly on retry 2—running `3` fast retries before publishing poisoned schema-corrupt payloads onto `.DLT` avoids unnecessary manual DLQ replays cleanly!"
              }
            ],
            usedInProduction:
              "Spring Kafka production resilience patterns, Confluent Poison Pill handling, and LinkedIn paused-consumer failover designs.",
            relatedTopics: ["Async Retries & DLQ", "Backpressure & Kafka Pause", "Kafka Partition Ordering"]
          }
        }
      ]
    }
  ]
};
