import { Category } from "@/types";

export const communicationTracingCategory: Category = {
  id: "ms-communication",
  title: "Async Communication, Events & Contracts",
  icon: "📡",
  subTopics: [
    {
      id: "service-communication",
      title: "REST, gRPC, Kafka & Contract Testing",
      questions: [
        {
          id: "ms-com-1",
          question: "One microservice must communicate with another. Would you choose REST, gRPC, or Kafka? Why?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Use **REST (HTTP/JSON)** for public web/mobile/partner APIs because every client understands it easily. Use **gRPC (HTTP/2 + Protobuf)** for fast internal synchronous calls between your own services. Use **Apache Kafka** for asynchronous events when the caller does not need to wait right now, when multiple services must react to the same event, or when traffic spikes need buffering.",
            mentalModel:
              "• **REST**: Postal mail in plain readable letters — slower to unpack, but anyone in the world can read it.\n• **gRPC**: A private high-speed fiber intercom between internal control rooms — compact binary messages at maximum speed.\n• **Kafka**: A durable public bulletin board — the Order team posts `OrderPlaced` and walks away immediately, while Email, Analytics, and Loyalty read it at their own speed (even after a restart!).",
            whatItIs:
              "**3-Step Decision Process for Picking Transport Protocol:**\n1. **Ask: Does the caller need an answer immediately before moving on?**\n   - If **NO** (send email receipt, update search index, audit log, analytics): choose **Kafka** (asynchronous event).\n   - If **YES** (check stock availability or validate coupon right now): go to Step 2.\n2. **Ask: Is the caller an external browser, mobile app, or partner?**\n   - If **YES**: choose **REST (HTTP + JSON)** through your API Gateway.\n3. **If it is an internal backend-to-backend synchronous call needing low latency**:\n   - Choose **gRPC (HTTP/2 + Protobuf)** — `5–10x` smaller binary payloads, strict `.proto` contracts, and built-in timeout deadlines.",
            whyItExists:
              "Using synchronous REST chains everywhere (`A -> B -> C -> D`) hurts speed and availability; using Kafka for everything breaks simple immediate read queries. Real systems combine all three.",
            flowDiagram: {
              title: "Choosing Between REST, gRPC, and Kafka",
              subtitle: "Step-by-step protocol decision based on timing and caller location",
              steps: [
                {
                  step: 1,
                  icon: "📡",
                  title: "Step 1: Check Whether Caller Needs Immediate Reply",
                  desc: "Avoid synchronous waits whenever work can happen safely in the background"
                }
              ],
              branches: {
                condition: "Step 2: Pick Protocol by Use Case",
                options: [
                  {
                    label: "External / Public API -> REST",
                    color: "blue",
                    badgeText: "▸ HTTP + JSON",
                    description: "Mobile apps, React/Next.js, partners",
                    steps: [
                      {
                        step: "R1",
                        icon: "🌐",
                        title: "API Gateway Exposes Versioned REST JSON",
                        desc: "Universally compatible, easy curl debugging, HTTP caching"
                      }
                    ]
                  },
                  {
                    label: "Internal Sync RPC -> gRPC",
                    color: "amber",
                    badgeText: "⚡ HTTP/2 + PROTOBUF",
                    description: "Fast internal service-to-service hops",
                    steps: [
                      {
                        step: "G1",
                        icon: "🚀",
                        title: "Compact Binary Protobuf + HTTP/2 Streams",
                        desc: "5–10x lower serialization CPU cost and strong contract codegen"
                      }
                    ]
                  },
                  {
                    label: "Async Events -> Kafka",
                    color: "green",
                    badgeText: "✓ DECOUPLED & REPLAYABLE",
                    description: "Notifications, Search sync, Sagas, Analytics",
                    steps: [
                      {
                        step: "K1",
                        icon: "📨",
                        title: "Durable Event Log Buffers Spikes Safely",
                        desc: "Email service crashing never stops Order checkout!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE KAFKA TO BREAK LONG SYNCHRONOUS CHAINS",
              terminalDesc: "Edge REST -> Internal gRPC (only when instant reply needed) -> Kafka Events (via Outbox)"
            },
            comparisonTable: {
              title: "REST vs gRPC vs Kafka Comparison",
              headers: ["Feature", "REST (HTTP/JSON)", "gRPC (HTTP/2 + Protobuf)", "Kafka (Event Streaming)"],
              rows: [
                ["Coupling", "Synchronous (both services must be up)", "Synchronous (both services must be up)", "Asynchronous (consumers can lag or restart)"],
                ["Payload Format", "Text JSON", "Binary Protocol Buffers", "Avro / Protobuf / JSON"],
                ["Performance", "Standard baseline", "5–10x smaller & faster serialization", "Millions of buffered messages/sec"],
                ["Best Use Case", "Public & BFF APIs", "Fast East-West internal RPC", "Multi-consumer events, buffering & Sagas"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Real-world hybrid service: instant sync check only when needed, async Kafka for everything else!\npublic OrderResult checkout(CheckoutRequest req) {\n    // Step 1: Must know price & fraud check immediately before charging\n    var quote = pricingGrpcClient.calculateTotal(req.items()); // Fast internal gRPC\n\n    // Step 2: Save Order + Outbox row -> Email/Warehouse/Analytics react asynchronously via Kafka!\n    return orderService.saveAndEmitOutbox(req, quote);\n}",
              explanation: "Keep synchronous calls short and strictly necessary; offload notifications, receipts, and analytics onto Kafka asynchronously."
            },
            tradeoffs:
              "• **Availability Chain Math**: Calling 5 synchronous REST/gRPC services in a row means if each is `99.9%` available, total availability drops to `0.999^5 = 99.5%` (over 3.6 hours downtime per month). Break long chains with async Kafka events!",
            followUpQuestions: [
              {
                "question": "Why can't browsers call gRPC services directly without a proxy?",
                "answer": "Standard browsers don't expose raw HTTP/2 framing control needed by native gRPC trailers. You either put REST/BFF in front at the API Gateway or translate via `gRPC-Web` (Envoy)."
              },
              {
                "question": "How does HTTP/2 multiplexing make **gRPC** vastly faster than JSON/REST for tight internal microservice meshes?",
                "answer": "gRPC transmits binary Protobuf payloads (`~5x` smaller/faster to parse than text JSON) multiplexed concurrently over single persistent HTTP/2 TCP streams (`zero handshake overhead + native streaming + strict deadlines`)."
              }
            ],
            usedInProduction:
              "Uber uses REST at the mobile edge, internal gRPC for pricing/dispatch speed, and Kafka for real-time trip events.",
            relatedTopics: ["API Gateway & BFF", "Transactional Outbox", "Async DLQ Retries"]
          }
        },
        {
          id: "ms-com-4",
          question: "How do you evolve APIs and schemas without breaking existing consumers (Expand & Contract)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Allow teams to deploy independently without coordination freezes using four rules: **1. Make additive-only changes** (only add optional fields, never rename/remove live fields abruptly), **2. Use Tolerant Readers** (ignore unknown JSON/Protobuf fields), **3. Follow the 3-step Expand-and-Contract pattern** for breaking updates, and **4. Enforce Kafka Schema Registry (`BACKWARD` compatibility) + Pact contract tests** in CI.",
            mentalModel:
              "• Think of changing power outlets in a hotel:\n  - You don't rip out every existing two-prong plug overnight while guests still have chargers (**Breaking Change**).\n  - You install dual adapters supporting **both** old and new plugs first (**Expand**), wait for everyone to switch, and only remove the old plug later (**Contract**).",
            whatItIs:
              "**3-Step Expand & Contract Pattern (For Breaking Field Changes):**\n1. **Step 1 — Expand (Dual Support)**: Update the producer API or database to emit **both** the old field (`fullName`) and the new fields (`firstName`, `lastName`) together.\n2. **Step 2 — Migrate & Verify Consumers**: Update every downstream consumer service (`billing`, `shipping`, mobile apps) to read `firstName`/`lastName`. Monitor logs until traffic using `fullName` drops to zero.\n3. **Step 3 — Contract (Safe Removal)**: Delete the deprecated `fullName` field in a final cleanup deployment.\n\n**How Schema Registry & Contract Tests Guard CI:**\n• **Confluent Schema Registry**: Checks Avro/Protobuf schemas automatically (`BACKWARD` compatibility rule: new schemas must have defaults for newly added fields and never drop required fields).\n• **Contract Testing (Pact / Spring Cloud Contract)**: Lets producer and consumer test exact JSON contracts in CI in milliseconds without spinning up 15 microservices!",
            whyItExists:
              "If deploying Service A breaks Service B in production and forces both teams to deploy together at midnight, you lose the biggest benefit of microservices.",
            flowDiagram: {
              title: "3-Step Expand-and-Contract Zero-Downtime Schema Evolution",
              subtitle: "Renaming `fullName` -> `firstName + lastName` safely across live microservices",
              steps: [
                {
                  step: 1,
                  icon: "➕",
                  title: "Step 1 (Expand): Emit BOTH Old fullName AND New firstName/lastName",
                  desc: "Old consumers keep reading fullName safely while new consumers read firstName",
                  highlight: true
                },
                {
                  step: 2,
                  icon: "🔄",
                  title: "Step 2 (Migrate): Upgrade Consumers Gradually (Check 0% Legacy Usage)",
                  desc: "Always upgrade Kafka consumers BEFORE producers under BACKWARD mode"
                },
                {
                  step: 3,
                  icon: "✂️",
                  title: "Step 3 (Contract): Remove Deprecated fullName Safely",
                  desc: "Zero downtime and zero coordinated all-hands deploys required!"
                }
              ],
              terminalTitle: "TOLERANT READER: ALWAYS IGNORE UNKNOWN FIELDS",
              terminalDesc: "With Jackson @JsonIgnoreProperties(ignoreUnknown = true), producers can safely add new fields anytime"
            },
            comparisonTable: {
              title: "Safe vs Breaking API / Event Schema Changes",
              headers: ["Change Type", "Safe (Non-Breaking)?", "How to Handle Safely"],
              rows: [
                ["Add a new optional response field", "YES", "Consumers using Tolerant Reader ignore unknown keys"],
                ["Add a new required request field", "NO (Breaking!)", "Provide a default value or deploy new `/v2/` endpoint"],
                ["Rename or delete an active field", "NO (Breaking!)", "Run 3-step Expand -> Migrate -> Contract"],
                ["Change field type (`int` -> `string`)", "NO (Breaking!)", "Add a new field name instead of mutating types"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Tolerant Reader in Spring / Jackson: never fail when producers add new JSON fields!\n@JsonIgnoreProperties(ignoreUnknown = true)\npublic record OrderEvent(\n    UUID orderId,\n    BigDecimal totalAmount\n) {}\n\n// 2. Protobuf Golden Rule: never reuse deleted field tag numbers!\n// message Order {\n//   reserved 3; // Was old `full_name` — prevents binary corruption!\n//   string first_name = 4;\n// }",
              explanation: "`@JsonIgnoreProperties(ignoreUnknown = true)` lets producers add fields safely; reserving Protobuf tags stops binary decoding bugs."
            },
            tradeoffs:
              "• Keeping both old and new fields temporarily adds a bit of mapping code during transitions — mark old fields `@Deprecated`, emit `Sunset` headers, and track consumer metrics so you clean them up promptly.",
            followUpQuestions: [
              {
                "question": "When adding a new optional field to a Kafka topic (`BACKWARD` compatibility), why upgrade Consumers BEFORE Producers?",
                "answer": "Under **BACKWARD** mode, new consumers know how to read both old and new events safely (using a default if the new field is missing). If you upgrade producers first, old consumers reading the brand-new field might reject or ignore crucial new behavior!"
              },
              {
                "question": "During Expand-and-Contract DB column renames (`full_name -> first_name, last_name`), how many separate zero-downtime deploys are cleanly needed?",
                "answer": "Three decoupled steps: (1) **Expand** (`add new nullable cols + trigger/dual-write in v1.1`), (2) **Backfill + Switch Reads** cleanly in v1.2, (3) **Contract** (`drop old column only after 100% old pods shut down`)."
              }
            ],
            usedInProduction:
              "Stripe additive API versioning, Confluent Schema Registry governance, and Pact CI pipelines across microservices teams.",
            relatedTopics: ["Zero-Downtime Deployments", "Consumer Contract Testing", "API Versioning"]
          }
        },
        {
          id: "ms-com-6",
          question: "How do Async Retries and Dead Letter Queues (DLQ) handle failed microservice events?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Never retry a failing Kafka message in an infinite loop on the main consumer — one bad message (**Poison Pill**) blocks thousands of healthy messages behind it in that partition! Instead, use **Non-Blocking Retry Topics** (`orders.retry-1m`, `orders.retry-10m`) for temporary glitches, and route permanently failing messages into a **Dead Letter Queue (DLQ / DLT)** with alerts and safe replay tooling.",
            mentalModel:
              "• Think of a grocery checkout belt:\n  - If one item has a damaged barcode (**Poison Pill**), you don't freeze the entire store line for 30 minutes retrying the scanner.\n  - You move that one cart aside to Customer Service (**Retry Topic / DLQ**) so the next 500 shoppers check out smoothly!",
            whatItIs:
              "**Step-by-Step Non-Blocking Event Error Handling:**\n1. **Fast Initial Processing**: Consumer reads an event from the main topic (`orders`) and validates/processes it.\n2. **Immediate Brief Retry (Milliseconds)**: For tiny transient blips, retry 1–2 times briefly in memory.\n3. **Route to Non-Blocking Retry Topics (`1m -> 5m -> 30m`)**: If the downstream DB or API is still failing, forward the failed event onto a separate retry topic with a delay and **commit the main offset** so healthy traffic keeps flowing!\n4. **Send Exhausted Events to the Dead Letter Topic (`orders.DLT`)**: If retries still fail (e.g., corrupted JSON or business violation), move the message to `.DLT` along with the original error stack trace headers.\n5. **Alert, Fix Bug & Replay Safely**:\n  - PagerDuty/Slack alerts SREs on `.DLT` spikes\n  - After deploying a fix, replay `.DLT` events back through an **idempotent** consumer.",
            whyItExists:
              "A single malformed JSON event or bad customer ID without a DLQ crashes and restarts consumer pods forever, backing up millions of healthy events behind it.",
            flowDiagram: {
              title: "Non-Blocking Retry Topics + Dead Letter Queue (DLQ) Pipeline",
              subtitle: "Keeping main Kafka partitions moving even when bad messages arrive",
              steps: [
                {
                  step: 1,
                  icon: "📨",
                  title: "Step 1: Main Consumer Reads Event from `orders` Topic",
                  desc: "Normal happy-path events complete and commit offsets cleanly"
                }
              ],
              branches: {
                condition: "Step 2: Does Event Processing Fail?",
                options: [
                  {
                    label: "Transient Glitch (DB Timeout)",
                    color: "amber",
                    badgeText: "⏳ RETRY TOPICS (1m -> 5m)",
                    description: "Non-blocking delayed retry topics",
                    steps: [
                      {
                        step: "R1",
                        icon: "🔁",
                        title: "Forwards to `orders-retry-1` & Unblocks Main Belt",
                        desc: "Next customer orders keep processing with zero delay!"
                      }
                    ]
                  },
                  {
                    label: "Permanent Error (Poison Pill)",
                    color: "red",
                    badgeText: "🪦 MOVE TO DEAD LETTER QUEUE",
                    description: "Skips retries immediately on Deserialization/4xx error",
                    steps: [
                      {
                        step: "D1",
                        icon: "🚨",
                        title: "Send to `orders.DLT` + Fire SRE Alert",
                        desc: "Preserves payload + exception stack headers for bug fix & replay"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "ALWAYS PAIR DLT REPLAY WITH IDEMPOTENT CONSUMERS",
              terminalDesc: "Check `NotRetryable` exceptions (e.g. validation errors) to jump directly to DLT without wasting retry cycles"
            },
            comparisonTable: {
              title: "In-Memory Blocking Retry vs Non-Blocking Retry Topics + DLQ",
              headers: ["Strategy", "Partition Blocked?", "Handles 10-Min Outage?", "Poison Pill Behavior"],
              rows: [
                ["Blocking Loop on Main Topic", "YES (freezes whole partition!)", "No (triggers consumer rebalance!)", "Crashes consumer forever"],
                ["Direct Main -> DLQ (no retry topic)", "No", "Requires manual DLQ replay for transient blips", "Safe, isolates bad events fast"],
                ["Non-Blocking Retry Topics + DLQ", "No (main belt keeps moving!)", "YES (`1m -> 10m -> 30m` delays)", "Safe isolation + alerts + stack trace"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Spring Kafka built-in Non-Blocking Retry Topics + Automatic Dead Letter Topic:\n@RetryableTopic(\n    attempts = \"4\", // 1 main attempt + 3 delayed retry topics (1s -> 4s -> 16s)\n    backoff = @Backoff(delay = 1000, multiplier = 4.0),\n    dltStrategy = DltStrategy.FAIL_ON_ERROR,\n    exclude = { DeserializationException.class, IllegalArgumentException.class } // Jump straight to DLT!\n)\n@KafkaListener(topics = \"orders\")\npublic void onOrder(OrderEvent event) {\n    inventoryService.reserve(event);\n}\n\n@DltHandler // Runs cleanly when retries exhaust (or Poison Pill excluded):\npublic void handleDeadLetter(OrderEvent event, @Header(KafkaHeaders.EXCEPTION_MESSAGE) String err) {\n    alertService.notifyDlt(\"orders.DLT\", event.orderId(), err);\n}",
              explanation: "`@RetryableTopic` creates delayed retry topics and a `.DLT` handler automatically in Spring Kafka, preventing Partition stalls."
            },
            tradeoffs:
              "• **Ordering Nuance**: Moving failed event #5 to a side retry topic lets healthy event #6 process first! If strict per-key sequence matters (`OrderCancelled` after `OrderCreated` for `order-99`), check entity timestamps/version numbers inside your consumer.",
            followUpQuestions: [
              {
                "question": "Why can blocking `Thread.sleep(60_000)` retries inside `@KafkaListener` cause Kafka Consumer Group Rebalancing storms?",
                "answer": "Because if processing/sleeping takes longer than `max.poll.interval.ms` (default 5 minutes), the Kafka broker assumes your consumer crashed, kicks it out, and rebalances the entire consumer group repeatedly!"
              },
              {
                "question": "Why should retry consumers wait via Delayed Retry Topics (`retry-5s`, `retry-1m`, `retry-15m`) instead of `Thread.sleep()` inside Kafka pollers?",
                "answer": "`Thread.sleep(60000)` blocks the entire partition consumer thread holding heartbeat stalls -> triggers `max.poll.interval.ms` crash-loop rebalancing! Publishing to tiered delayed retry topics frees healthy partition traffic immediately!"
              }
            ],
            usedInProduction:
              "Uber tiered non-blocking Kafka retry/DLQ pipelines and Spring Kafka `@RetryableTopic` consumers.",
            relatedTopics: ["Kafka Ordering & Rebalancing", "Idempotency Keys", "Saga Pattern"]
          }
        },
        {
          id: "ms-com-7",
          question: "How does Consumer-Driven Contract Testing (Pact) replace slow brittle End-to-End Staging Suites?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Deploying 25 microservices together into one shared staging environment to test integration breaks constantly and runs painfully slow. **Consumer-Driven Contract Testing (Pact / Spring Cloud Contract)** lets the **Consumer** write a fast local unit test verifying what JSON fields it expects, publishes that JSON **Contract** to a Pact Broker, and lets the **Provider** replay that exact contract against itself independently in `< 2 seconds` in CI!",
            mentalModel:
              "• **Full End-to-End Staging**: Flying 25 musicians to London in one hall just to check if the violinist's sheet music matches the pianist's key!\n• **Contract Testing (Pact)**: The violinist mails a single signed sheet of expected notes (**Contract File**) to a music locker (**Pact Broker**), and the pianist checks independently in 5 seconds inside their own room whether their chords match!",
            whatItIs:
              "**4-Step Consumer-Driven Contract Testing Workflow (Pact):**\n1. **Step 1 — Consumer Writes Test & Generates Pact Contract**: `order-service` runs a JUnit test against Pact's mock HTTP server asserting `GET /users/42` returns `{ id, tier }` -> Pact generates `order-service-user-service.json`.\n2. **Step 2 — Consumer Publishes Contract to Pact Broker**: CI uploads the JSON contract tagged with `version` (`and checks can-i-deploy?`).\n3. **Step 3 — Provider Verifies Against Real Controller**: In `user-service`'s own CI pipeline (with NO real `order-service` running!), Pact replays the saved request directly against `UserController` and checks response status + fields.\n4. **Step 4 — Safe Independent Deploy Gate (`can-i-deploy`)**: Before deploying either service to Production, CI asks the Pact Broker `can-i-deploy` — catching field renames cleanly before shipping!",
            whyItExists:
              "End-to-end staging environments turn into congested flaky bottlenecks when 10 teams update unrelated services at once.",
            flowDiagram: {
              title: "4-Step Consumer-Driven Contract Testing Flow (Pact Broker)",
              subtitle: "Catching breaking API changes in seconds without running all 25 microservices",
              steps: [
                {
                  step: 1,
                  icon: "📝",
                  title: "Step 1: Consumer (`order-svc`) Runs Unit Test vs Mock Server",
                  desc: "Generates exact JSON Contract (`GET /users/42` -> `{ id, tier }`) in 1s"
                },
                {
                  step: 2,
                  icon: "📦",
                  title: "Step 2: Uploads Contract File to Central Pact Broker",
                  desc: "Tracks compatibility matrix across dev, staging & prod commits",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "✅",
                  title: "Step 3: Provider (`user-svc`) Verifies Contract Locally in Own CI",
                  desc: "Fails build immediately if provider renames `tier` -> `membershipTier`!"
                }
              ],
              terminalTitle: "USE CONTRACTS ONLY FOR API SHAPE & SCHEMA — NOT BUSINESS LOGIC",
              terminalDesc: "Test internal business behavior with fast Unit Tests + Testcontainers inside each service!"
            },
            comparisonTable: {
              title: "End-to-End Staging Tests vs Consumer-Driven Contract Tests",
              headers: ["Attribute", "Full E2E Staging Environment", "Consumer-Driven Contract Tests (Pact)"],
              rows: [
                ["Execution Speed", "30–60+ minutes", "**Seconds** per service CI build!"],
                ["Dependencies Needed", "Must spin up 15+ services & test DBs", "**Zero** external services required in CI!"],
                ["Flakiness", "High (network blips, dirty staging test data)", "Near zero (deterministic local replay)"],
                ["Best Role", "Keep tiny (2–5 critical checkout smoke tests)", "Primary compatibility gate between services"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Step 1: Consumer side Pact test in `order-service` (generates JSON contract cleanly):\n@Pact(consumer = \"order-service\")\npublic V4Pact userTierPact(PactDslWithProvider builder) {\n    return builder\n        .uponReceiving(\"A request for user membership tier\")\n            .path(\"/api/users/42\")\n            .method(\"GET\")\n        .willRespondWith()\n            .status(200)\n            .body(new PactDslJsonBody().stringType(\"id\", \"42\").stringType(\"tier\", \"GOLD\"))\n        .toPact(V4Pact.class);\n}",
              explanation: "When `user-service` tries renaming `tier` to `level`, its own CI fails automatically against this Pact contract before reaching staging!"
            },
            tradeoffs:
              "**Wait Time for Provider Sync:**\n• Consumers publish contracts first\n• Providers must have a Pact Broker webhook or scheduled pipeline verifying new contracts smoothly. Also **never encode concrete field values (`tier == GOLD`)** — check **types/structure** cleanly (`stringType`).",
            followUpQuestions: [
              {
                "question": "Can Pact / Spring Cloud Contract also verify asynchronous Kafka message schemas, not just REST APIs?",
                "answer": "Yes! Both **Pact Message** and **Spring Cloud Contract Messaging** generate and verify JSON/Avro event contracts cleanly — ensuring `order-service` publishes every event attribute `notification-service` reads without running a real Kafka broker!"
              },
              {
                "question": "What does a **Pact Broker `can-i-deploy`** gate verify before releasing a Producer microservice update?",
                "answer": "Verifies mathematically that the Producer's new branch satisfies *every* active Consumer Pact contract currently deployed in `Production` before Kubernetes CI approves rollout!"
              }
            ],
            usedInProduction:
              "Atlassian, SoundCloud, GOV.UK, and enterprise financial microservices running 100+ services with zero staging bottleneck.",
            relatedTopics: ["Microservices Testing Pyramid", "Schema Evolution (Expand & Contract)", "Backward Compatibility"]
          }
        }
      ]
    },
    {
      id: "event-patterns",
      title: "Event Ordering, Backpressure & Async APIs",
      questions: [
        {
          id: "ms-com-8",
          question: "Sync Request-Reply vs Event Notification vs Event-Carried State Transfer — how do they differ?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Microservices use three distinct event communication patterns: **1. Event Notification** emits a tiny event (`OrderPlaced { orderId }`) and lets consumers query back if interested (**thin event, lowest coupling**); **2. Event-Carried State Transfer (ECST)** includes the full data snapshot (`OrderPlaced { orderId, email, total, items }`) so listeners **never need to call back**; **3. Event Sourcing** treats events as the authoritative system of record.",
            mentalModel:
              "• **Event Notification**: Leaving a sticky note saying Package #42 arrived — if you care what's inside, call Reception to check.\n• **Event-Carried State Transfer**: Sending a complete copy of the receipt right inside the envelope so Shipping, Loyalty, and Email already have everything locally and never have to call Orders back!",
            whatItIs:
              "**Compare the 3 Patterns Step by Step:**\n1. **Synchronous Request-Reply (`REST / gRPC`)**: Caller blocks waiting for a direct answer (`VerifyFraudScore`). Tight temporal coupling.\n2. **Event Notification (Thin Event)**: Producer announces `OrderPlaced(orderId: 99)` with minimal IDs. Any consumer needing address details calls `GET /orders/99` back.\n   - Pro: Tiny Kafka messages, avoids leaking unwanted fields.\n   - Con: Consumer callback still hits Producer DB under spikes!\n3. **Event-Carried State Transfer (Rich Event)**: Producer attaches full snapshot (`userName`, `email`, `items`, `address`) cleanly inside the Kafka event.\n   - Consumers store local read replicas and work at **100% speed even if Order Service is down**!",
            whyItExists:
              "Sending only thin IDs over Kafka (`orderId` only) often creates accidental DDoS callback storms when 6 downstream consumers all call `GET /orders/{id}` simultaneously!",
            flowDiagram: {
              title: "Thin Event Notification vs Event-Carried State Transfer (ECST)",
              subtitle: "Eliminating callback HTTP spikes when 5 downstream services react to 1 event",
              steps: [
                {
                  step: 1,
                  icon: "🛒",
                  title: "Step 1: Order Service Commits Order #99 & Publishes Kafka Event",
                  desc: "5 downstream services consume the same topic simultaneously"
                }
              ],
              branches: {
                condition: "Step 2: Event Payload Strategy",
                options: [
                  {
                    label: "Event Notification (ID Only)",
                    color: "amber",
                    badgeText: "⚠️ TRIGGERS 5 HTTP CALLBACKS",
                    description: "Tiny message -> 5x GET /orders/99 calls",
                    steps: [
                      {
                        step: "N1",
                        icon: "📞",
                        title: "Email, Search, Billing & Loyalty Call Order Service Back",
                        desc: "Order DB gets hammered 5x on Black Friday spikes!"
                      }
                    ]
                  },
                  {
                    label: "Event-Carried State Transfer (ECST)",
                    color: "green",
                    badgeText: "✓ ZERO CALLBACK NETWORK HOPS",
                    description: "Snapshot included -> 100% autonomous",
                    steps: [
                      {
                        step: "E1",
                        icon: "💾",
                        title: "Consumers Process Locally Without Calling Order Service",
                        desc: "Zero runtime coupling — consumers work even if Order restarts!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE EVENT-CARRIED STATE TRANSFER FOR HIGH-FAN-OUT PIPELINES",
              terminalDesc: "Caution: check schema size & PII rules before putting sensitive user fields into Kafka events!"
            },
            comparisonTable: {
              title: "Event Communication Patterns Compared",
              headers: ["Pattern", "Payload Contents", "Downstream Calls Back?", "Best Fit"],
              rows: [
                ["**Sync Request-Reply**", "Direct request & full response", "Direct call", "Real-time reads, stock locks & instant validations"],
                ["**Event Notification**", "Minimal IDs (`orderId` only)", "YES (calls producer GET endpoint)", "Security-sensitive data where caller only notifies triggers"],
                ["**Event-Carried State Transfer**", "Complete entity snapshot needed by readers", "**NO (0 callbacks!)**", "Search indexing, CQRS read views, Email/Push notifications"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Event-Carried State Transfer (ECST): includes snapshot fields so consumers NEVER call back!\npublic record OrderPlacedEvent(\n    UUID eventId,\n    UUID orderId,\n    Instant occurredAt,\n    CustomerSnapshot customer,   // Email + name snapshot for Notification & Billing!\n    List<LineItemSnapshot> items // SKU + qty snapshot for Warehouse & Analytics!\n) {}",
              explanation: "Including `CustomerSnapshot` and `LineItemSnapshot` eliminates 4+ HTTP callbacks during checkout spikes while keeping `Order` decoupled."
            },
            tradeoffs:
              "• **Event Size & Data Ownership**: Avoid putting huge binary arrays or unneeded sensitive PII inside ECST Kafka events, and enforce strict schema evolution rules since more services depend on those snapshot fields.",
            followUpQuestions: [
              {
                "question": "When consumers maintain local snapshots via ECST, what happens if an event arrives out of order (`Updated` before `Created`)?",
                "answer": "Include a monotonic `version` number or `updatedAt` timestamp in every ECST event! Consumers run conditional updates (`WHERE entity_version < incoming.version`) so an older delayed retry never overwrites fresher data."
              },
              {
                "question": "What fatal flaw occurs if you publish slim **Event Notification** pings (`OrderCreated(id=42)`) under sudden massive consumer spikes?",
                "answer": "If 1M notifications hit, all downstream consumers simultaneously callback `GET /orders/42` hammering the Orders DB—whereas **Event-Carried State Transfer** embeds full snapshot fields cleanly (`total, currency, items`) eliminating callback storms!"
              }
            ],
            usedInProduction:
              "Martin Fowler's canonical Event-Driven Architecture patterns powering Netflix, Shopify, and Uber async platforms.",
            relatedTopics: ["Database-per-Service", "CQRS & Event Sourcing", "Schema Evolution"]
          }
        },
        {
          id: "ms-com-9",
          question: "How do Kafka Partition Keys, Ordering Guarantees & Cooperative Rebalancing work in Microservices?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Kafka guarantees strict event ordering **only within a single partition** (not globally across an entire topic!). Always set your message key cleanly to the aggregate entity ID (`key = orderId`) so `OrderCreated -> OrderPaid -> OrderShipped` all hash into the **exact same partition** and process sequentially. Use **Cooperative Sticky Rebalancing** (`CooperativeStickyAssignor`) to prevent whole-cluster consumer pauses during Kubernetes pod deployments.",
            mentalModel:
              "• **Topic Without Partition Keys**: Putting pages of Book #42 onto 6 random checkout conveyor belts — Page 3 arrives before Page 1!\n• **With Partition Key (`key = bookId`)**: Every page for Book #42 always enters Lane #2 in strict sequential order, while Book #99 moves independently in parallel down Lane #5!",
            whatItIs:
              "**3 Rules for Event Ordering Across Microservices:**\n1. **Step 1 — Partition by Business Key (`orderId`, `accountId`)**: Kafka computes `murmur2(key) % numPartitions`. Every event for `order-42` lands on the exact same partition in FIFO order.\n2. **Step 2 — Keep Concurrency Safe Inside Each Consumer Pod**: Notice 1 partition maps to at most **1 consumer thread** inside a consumer group! Never spin up an asynchronous multi-threaded pool *inside* a single partition listener unless tasks preserve per-key ordering (`key % queueCount`).\n3. **Step 3 — Enable Cooperative Sticky Assignment During Rollouts**: Classic eager rebalancing stops *every* pod (**Stop-The-World pause**) whenever 1 Kubernetes pod restarts. `CooperativeStickyAssignor` only moves partitions owned by the restarting pod — keeping 95% of partitions flowing uninterrupted!\n\n**4. Guard Producers Against Out-of-Order Retries:**\n• Enable `enable.idempotence=true` (default in modern Kafka 3+), ensuring producer network retries never swap sequence numbers (`max.in.flight.requests.per.connection <= 5` safely).",
            whyItExists:
              "Random keys or naive async consumer threads cause `OrderShipped` or `OrderCancelled` to execute *before* `OrderCreated`, corrupting microservice state.",
            flowDiagram: {
              title: "How Partition Keys Guarantee Per-Order Sequential Delivery",
              subtitle: "Parallelism across different orders + strict FIFO ordering for the same orderId",
              steps: [
                {
                  step: 1,
                  icon: "🔑",
                  title: "Step 1: Producer Sends Events With Key = orderId (`ord-42`)",
                  desc: "hash(ord-42) % 3 always routes to Partition 1 cleanly"
                }
              ],
              branches: {
                condition: "Step 2: Kafka Broker Partition Routing & Consumer Consumption",
                options: [
                  {
                    label: "Partition 1 -> Consumer Pod B",
                    color: "green",
                    badgeText: "✓ STRICT ORDER GUARANTEED",
                    description: "Reads ord-42 Created -> Paid -> Shipped",
                    steps: [
                      {
                        step: "P1",
                        icon: "📦",
                        title: "Processed Sequentially Offset 10 -> 11 -> 12",
                        desc: "Never processes Shipped before Created!"
                      }
                    ]
                  },
                  {
                    label: "Partition 0 & 2 -> Pods A & C",
                    color: "blue",
                    badgeText: "⚡ PARALLEL SCALE",
                    description: "Handle ord-88 & ord-91 simultaneously",
                    steps: [
                      {
                        step: "P2",
                        icon: "🚀",
                        title: "Scales Horizontally Up to Partition Count",
                        desc: "CooperativeStickyAssignor avoids cluster stalls during pod scaling"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER SPIN UP BLIND THREAD POOLS INSIDE A KAFKA PARTITION LISTENER",
              terminalDesc: "Notice: max parallel consumer pods for a topic == number of partitions on that topic!"
            },
            comparisonTable: {
              title: "Eager Rebalancing vs Cooperative Sticky Rebalancing",
              headers: ["Strategy", "When 1 Pod Deploys / Scales", "Cluster Stop-The-World Pause?", "Recommended?"],
              rows: [
                ["Range / RoundRobin (Legacy Eager)", "Revokes ALL partitions from ALL consumers first", "**YES** (whole consumer group freezes briefly!)", "No (legacy default)"],
                ["**CooperativeStickyAssignor**", "Incrementally moves ONLY partitions leaving old pod", "**NO** (other pods keep consuming seamlessly!)", "**YES (Modern Production Standard)**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Step 1: Always pass aggregate ID (`orderId`) as the Kafka message key!\npublic void publishOrderEvent(OrderEvent ev) {\n    kafkaTemplate.send(\"orders.events\", ev.orderId().toString(), ev);\n}\n\n// application.yml — Cooperative Sticky Rebalance (no full cluster freeze during Kubernetes deploys!):\n// spring.kafka.consumer.properties.partition.assignment.strategy:\n//   org.apache.kafka.clients.consumer.CooperativeStickyAssignor",
              explanation: "Keying by `orderId` preserves exact event sequence per order while `CooperativeStickyAssignor` keeps Kubernetes rolling updates smooth."
            },
            tradeoffs:
              "• **Hot Partition Key Skew**: If 1 VIP merchant generates 40% of all site orders and you key strictly by `merchantId`, that single partition bottlenecks 1 pod! Key instead by finer-grained `orderId` or add sub-sharding keys where needed.",
            followUpQuestions: [
              {
                "question": "If you have a Kafka topic with 6 partitions and scale Kubernetes deployment from 6 pods to 12 pods, what happens?",
                "answer": "In one consumer group, a single partition can ONLY be read by **one consumer thread** at a time! Pods 7 through 12 will sit **100% idle** unless you either increase partition count or push slow DB work into keyed worker pools carefully."
              },
              {
                "question": "How does `CooperativeStickyAssignor` in modern Kafka prevent global consumer fleet pauses during rolling deploys?",
                "answer": "Eager rebalancing revokes ALL partitions from ALL consumers globally (`stop-the-world pause!`), whereas Cooperative rebalancing revokes ONLY the minimal partitions shifting to new pods cleanly!"
              }
            ],
            usedInProduction:
              "Every fintech, e-commerce order pipeline, and CDC Debezium stream using aggregate-key partitioning.",
            relatedTopics: ["Async Retries & DLQ", "Transactional Outbox", "Schema Evolution"]
          }
        },
        {
          id: "ms-com-10",
          question: "How do Backpressure & Flow Control work in Reactive Systems and Kafka Consumers?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**Backpressure** stops fast upstream producers from drowning slower downstream consumers or databases in memory overflow (`OutOfMemoryError`). Instead of pushing blindly at max speed, consumers signal **how much work they can safely accept right now**: **1. Bounded Queues** + `HTTP 429 / 503` at API edges, **2. Reactive Streams Pull (`request(n)`)** in Project Reactor/WebFlux/RSocket, and **3. Kafka Consumer `pause()` / `max.poll.records`**. ",
            mentalModel:
              "• Imagine a fast cookie conveyor belt feeding a slower box-packer:\n  - **Without Backpressure**: The belt keeps dumping 500 cookies/min until cookies crash onto the floor (**JVM Heap OOM / Dropped Requests**).\n  - **With Backpressure**: The packer taps a button saying Send me **8 cookies cleanly** (**`request(8)`**), or pauses the belt briefly while catching up (**Kafka `pause()` / HTTP `429`**)!",
            whatItIs:
              "**3 Layers of Microservice Backpressure & Flow Control:**\n1. **Layer 1 — Bounded Queues + Explicit Rejection (`HTTP 503` / `CallerRuns`)**: Never use unbounded in-memory queues (`new LinkedBlockingQueue()` without capacity!). Cap queue size and shed/reject excess cleanly early.\n2. **Layer 2 — Reactive Pull Protocol (`Flux` / RSocket / gRPC Flow Control)**: Reactive consumers pull dynamically (`subscription.request(16)`), so downstream sockets apply TCP window backpressure all the way upstream automatically.\n3. **Layer 3 — Kafka Consumer Pacing (`max.poll.records` + `.pause()`)**:\n  - Reduce batch fetch size when per-message processing is heavy\n  - If downstream Postgres stalls, call `listenerContainer.pause()` to stop fetching records while keeping heartbeats alive (avoiding consumer group rebalance!).",
            whyItExists:
              "When downstream databases slow down cleanly under load, unbounded fast producers quickly blow JVM memory (`OOMKilled`) if there is no backpressure signal.",
            flowDiagram: {
              title: "Reactive Pull & Kafka Consumer Backpressure Strategies",
              subtitle: "Protecting memory & database pools when consumers are slower than producers",
              steps: [
                {
                  step: 1,
                  icon: "🌊",
                  title: "Step 1: Downstream DB or Consumer Slows Down",
                  desc: "Cannot sustain full 5,000 events/sec producer burst speed"
                }
              ],
              branches: {
                condition: "Step 2: Flow Control Strategy Applied",
                options: [
                  {
                    label: "Reactive / gRPC (`request(n)`)",
                    color: "green",
                    badgeText: "✓ DEMAND-DRIVEN PULL",
                    description: "WebFlux / Reactor / RSocket",
                    steps: [
                      {
                        step: "R1",
                        icon: "🧲",
                        title: "Consumer Signals Capacity -> Upstream Emits Strictly `n` Items",
                        desc: "Zero unbounded heap queues buffering millions of objects"
                      }
                    ]
                  },
                  {
                    label: "Kafka Consumer (`max.poll.records` / `pause`)",
                    color: "blue",
                    badgeText: "✓ KEEPS OFFSET STABLE ON DISK",
                    description: "Kafka broker acts as durable disk buffer",
                    steps: [
                      {
                        step: "K1",
                        icon: "⏸️",
                        title: "Pauses Partition Fetch Safely (Keeps Group Heartbeat Alive!)",
                        desc: "Resumes automatically cleanly once DB latency normalizes"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "BOUND EVERY INTERNAL IN-MEMORY QUEUE — USE KAFKA FOR DURABLE BUFFERING",
              terminalDesc: "Unbounded in-memory queues turn transient slowdowns into sudden JVM OutOfMemoryError crashes!"
            },
            comparisonTable: {
              title: "Backpressure Options Across Protocols",
              headers: ["Mechanism", "How Backpressure Propagates", "What Happens on Overload"],
              rows: [
                ["**Bounded Thread Pool + Queue**", "Queue fills -> runs `RejectedExecutionHandler`", "Sheds excess with `503` or `CallerRuns` backpressure"],
                ["**Reactive (`WebFlux` / RSocket)**", "Async `request(n)` demand signals + TCP window", "Upstream pauses emission naturally without blocking threads"],
                ["**Kafka Consumer Pacing**", "Polls finite `max.poll.records` / calls `.pause()`", "Lag accumulates **safely on Kafka disk** instead of JVM RAM!"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Project Reactor Backpressure buffering/limiting + Spring Kafka controlled polling:\nFlux.fromIterable(events)\n    .limitRate(32)                          // Requests small 32-item chunks dynamically!\n    .onBackpressureBuffer(1000,             // Hard RAM cap — never unbounded!\n        dropped -> log.warn(\"Backpressure drop: {}\", dropped),\n        BufferOverflowStrategy.DROP_OLDEST)\n    .flatMap(ev -> webClient.post().bodyValue(ev).retrieve().toBodilessEntity(), 8) // Max 8 in-flight!\n    .subscribe();",
              explanation: "Pairing `.limitRate(32)` + `.flatMap(..., concurrency=8)` caps both memory growth and concurrent downstream sockets simultaneously."
            },
            tradeoffs:
              "• **Reactive vs Virtual Threads**: Don't adopt complex full-stack WebFlux Reactive streams *just* for concurrency if your team runs Java 21 Virtual Threads — use simple bounded `Semaphore` + Kafka/HTTP `429`/`503` backpressure unless doing massive streaming (`SSE`/`RSocket`).",
            followUpQuestions: [
              {
                "question": "In Kafka, what happens if slow DB processing stops a consumer from calling `poll()` for 6 minutes (longer than `max.poll.interval.ms`)?",
                "answer": "Kafka kicks the slow consumer out of the consumer group and triggers a **Rebalance**, handing the exact same uncommitted messages to another pod which also slows down! Fix this cleanly by reducing `max.poll.records` (`e.g. 50`) OR calling `consumer.pause()` while processing slows."
              },
              {
                "question": "In Kafka consumers (`max.poll.records`), how do you prevent memory OOM or rebalance drops when processing slow batches?",
                "answer": "Keep `max.poll.records` tuned modestly (`e.g. 50–100`) OR use `.pause(partitions)`/`resume()` flow control whenever downstream async executor queues back up (`keeping poll() alive without losing partition ownership!`)."
              }
            ],
            usedInProduction:
              "Netflix Zuul / Project Reactor Netty streams, Spring Kafka paused consumers, and AWS SQS visibility timeouts.",
            relatedTopics: ["Slow Service Containment", "Load Shedding & Priority", "Kafka Partition Ordering"]
          }
        },
        {
          id: "ms-com-11",
          question: "How do Long-Running Async Microservice Workflows notify clients (`202 Accepted` Polling vs Webhooks vs SSE / WebSockets)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Never hold a client HTTP POST connection open for 45 seconds waiting on video encoding, PDF reports, or third-party bank clearing — gateways timeout (`HTTP 504`) and threads exhaust! Return **`HTTP 202 Accepted`** with a `jobId` immediately, process via Kafka in the background, and let clients receive results cleanly using **Status Polling** (`GET /jobs/{id}`), **Server-Sent Events (`SSE`)**, **WebSockets**, or **Signed Webhooks** (for server-to-server partners).",
            mentalModel:
              "• Think of ordering custom glasses:\n  - You don't stand silently at the optician's counter for 3 days waiting (**Synchronous HTTP Timeout**).\n  - You get a receipt ticket immediately (**`HTTP 202` + `Location: /jobs/99`**) and either call back (`Polling`), get a live store tracker (`SSE`), or receive an SMS callback once ready (**Webhook**).",
            whatItIs:
              "**4-Step Asynchronous Command API Flow (`HTTP 202`):**\n1. **Step 1 — Validate & Persist Job Immediately**: Endpoint saves `Job(status=PENDING)` + Outbox/Kafka event -> returns **`HTTP 202 Accepted`** in `< 30ms` along with header `Location: /api/jobs/ord-99` (`and Retry-After: 5`).\n2. **Step 2 — Background Workers Process Async**: Kafka workers generate the report / execute Saga cleanly with retries and DLQs.\n3. **Step 3 — Deliver Result Using Client-Appropriate Pattern**:\n   - **Short Polling (`GET /jobs/{id}` + `ETag`)**: Simplest for SPAs/mobile (every 2–5s with exponential backoff).\n   - **Server-Sent Events (`SSE`)**: Best lightweight one-way server->browser progress push (`Processing 60% -> Ready!`) over plain HTTP.\n   - **WebSockets**: Full two-way live bi-directional chat/trading dashboards.\n   - **Webhooks (with HMAC Signature + Retries)**: Best server-to-server push for B2B partner APIs (Stripe/Twilio style!).",
            whyItExists:
              "API Gateways and Load Balancers enforce strict `30–60s` timeouts; synchronous waiting on slow workflows burns Tomcat/DB connections and breaks mobile UX.",
            flowDiagram: {
              title: "Asynchronous HTTP 202 Workflow & Result Delivery Options",
              subtitle: "Decoupling slow multi-second jobs cleanly from API Gateway HTTP timeouts",
              steps: [
                {
                  step: 1,
                  icon: "⚡",
                  title: "Step 1: POST /exports -> Saves Job & Returns HTTP 202 (`Location: /jobs/99`)",
                  desc: "Frees browser HTTP thread in < 30ms; pushes job onto Kafka cleanly"
                },
                {
                  step: 2,
                  icon: "⚙️",
                  title: "Step 2: Async Worker Completes Work & Stores Output (`COMPLETED`)",
                  desc: "Uploads finished report/artifact to S3 or Postgres status table",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: How Does Client Learn Job Finished?",
                options: [
                  {
                    label: "Browser / Mobile (Polling OR SSE)",
                    color: "green",
                    badgeText: "✓ SIMPLE HTTP & PROXY SAFE",
                    description: "SSE for live bars; Polling + 304 ETag for simple APIs",
                    steps: [
                      {
                        step: "B1",
                        icon: "📱",
                        title: "Client Reads `GET /jobs/99` or Subscribes to `text/event-stream`",
                        desc: "Downloads completed output via Presigned S3 URL!"
                      }
                    ]
                  },
                  {
                    label: "B2B Server Partner (Webhook Callback)",
                    color: "blue",
                    badgeText: "▸ SIGNED HTTP PUSH + RETRY",
                    description: "POST partner URL with HMAC header",
                    steps: [
                      {
                        step: "W1",
                        icon: "🔗",
                        title: "Calls Partner Callback URL With Exponential Backoff",
                        desc: "Includes Idempotency event_id + HMAC-SHA256 verification header!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER PUSH DIRECTLY OVER ONE STATELESS POD CONNECTION WITHOUT REDIS PUBSUB",
              terminalDesc: "Notice: for multi-pod SSE/WebSockets, Worker publishes completion event to Redis Pub/Sub so ANY connected user pod emits it!"
            },
            comparisonTable: {
              title: "Async Notification Mechanisms Compared",
              headers: ["Mechanism", "Direction", "Infra Complexity", "Best Use Case"],
              rows: [
                ["**Short Polling (`GET /jobs/{id}`)**", "Client -> Server", "Lowest (100% stateless REST!)", "Reports, file processing, 5–60s workflows"],
                ["**Server-Sent Events (`SSE`)**", "Server -> Client (HTTP stream)", "Low (auto-reconnects natively in browsers!)", "AI token streaming, live checkout/progress bars"],
                ["**WebSockets**", "Bi-directional full duplex", "High (sticky connections + Redis Pub/Sub)", "Live chat, collaborative editing, multiplayer state"],
                ["**Webhooks**", "Server -> Partner Server", "Medium (needs HMAC signing, retries & DLQ)", "Stripe payments, GitHub CI events, external B2B APIs"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Clean Spring Boot HTTP 202 Async Command Pattern:\n@PostMapping(\"/api/v1/reports\")\npublic ResponseEntity<JobStatusDto> startExport(@RequestBody ReportReq req) {\n    UUID jobId = reportService.enqueueJob(req); // Saves PENDING + Outbox -> Kafka in < 20ms!\n\n    return ResponseEntity.accepted()\n        .header(\"Location\", \"/api/v1/jobs/\" + jobId)\n        .header(\"Retry-After\", \"3\") // Hint client when to poll!\n        .body(new JobStatusDto(jobId, \"PENDING\", null));\n}",
              explanation: "Returning `HTTP 202 Accepted` alongside `Location` and `Retry-After` keeps APIs fast, RESTful, and resilient against gateway timeouts."
            },
            tradeoffs:
              "• **Stateful Socket Scaling**: Long-lived SSE and WebSocket streams tie open sockets to specific pods — scale them across pods via a shared **Redis Pub/Sub / Kafka fan-out** layer and configure generous API Gateway idle timeouts.",
            followUpQuestions: [
              {
                "question": "Why do most LLM AI apps and live progress tickers choose Server-Sent Events (SSE) over WebSockets?",
                "answer": "Because AI streaming and job progress updates only push data **one way (server -> browser)**! SSE works over standard HTTP/2, traverses corporate firewalls easily, auto-reconnects out of the box in `EventSource`, and needs far less plumbing than WebSockets."
              },
              {
                "question": "Why must Webhook receivers verify cryptographic HMAC signatures (`X-Signature-256`) + timestamps cleanly?",
                "answer": "Without verifying HMAC-SHA256 payloads + tight timestamp replay checks (`< 5m`), any internet scanner discovering your callback URL can forge fake `'PAYMENT_SUCCEEDED'` webhooks crediting accounts cleanly for free!"
              }
            ],
            usedInProduction:
              "Stripe/Shopify Webhooks, OpenAI SSE streaming, GitHub Actions job polling, and AWS asynchronous APIs.",
            relatedTopics: ["M2M Webhooks & HMAC", "Backpressure & Flow Control", "Async DLQ Retries"]
          }
        }
      ]
    }
  ]
};
