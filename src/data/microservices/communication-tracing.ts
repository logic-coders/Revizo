import { Category } from "@/types";

export const communicationTracingCategory: Category = {
  id: "ms-communication",
  title: "Async Communication, Events & Contracts",
  icon: "",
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
              "Use **REST (HTTP/JSON)** for public web and mobile APIs because every client supports it easily. Use **gRPC** for fast internal service-to-service calls, and **Kafka** for asynchronous events when callers do not need an immediate reply.",
            mentalModel:
              "• **REST**: Postal mail in plain readable letters—a bit heavier to unpack, but anyone in the world can read it.\n• **gRPC**: A private high-speed fiber intercom between internal control rooms sending compact binary messages.\n• **Kafka**: A durable bulletin board where `OrderService` posts `OrderPlaced` and walks away immediately, while Email, Analytics, and Loyalty read it at their own pace.",
            whatItIs:
              "Pick the right transport protocol in three clear steps:\n\n1. **Does the caller need an immediate reply before moving on?**\n   - If **no** (sending receipts, updating search indexes, audit logging): choose **Kafka** so the caller never blocks.\n   - If **yes** (checking stock availability or validating a coupon right now): go to Step 2.\n2. **Is the caller an external browser, mobile app, or third-party partner?**\n   - If **yes**: expose **REST (HTTP + JSON)** through your API Gateway for universal compatibility and easy debugging.\n3. **Is it an internal backend-to-backend call needing low latency?**\n   - Choose **gRPC (HTTP/2 + Protobuf)** for `5–10x` smaller binary payloads, strict `.proto` contracts, and built-in timeout deadlines.",
            whyItExists:
              "Chaining synchronous REST calls everywhere (`A -> B -> C -> D`) lowers availability and adds latency, while forcing Kafka onto simple real-time lookups overcomplicates read queries. Production systems combine all three purposefully.",
            flowDiagram: {
              title: "Choosing Between REST, gRPC, and Kafka",
              subtitle: "Step-by-step protocol decision based on timing and caller location",
              steps: [
                {
                  step: 1,
                  icon: "",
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
                        icon: "",
                        title: "API Gateway Exposes Versioned REST JSON",
                        desc: "Universally compatible, easy curl debugging, HTTP caching"
                      }
                    ]
                  },
                  {
                    label: "Internal Sync RPC -> gRPC",
                    color: "amber",
                    badgeText: "HTTP/2 + PROTOBUF",
                    description: "Fast internal service-to-service hops",
                    steps: [
                      {
                        step: "G1",
                        icon: "",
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
                        icon: "",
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
              "• **Availability Chain Math**: Calling 5 synchronous REST or gRPC services in a row means if each is `99.9%` available, combined availability drops to `0.999^5 = 99.5%` (over 3.6 hours of downtime per month). Break long chains with async Kafka events.\n• **Operational Balance**: Kafka adds eventual consistency and consumer lag monitoring, while gRPC requires proxies (`gRPC-Web` or REST Gateways) for browser clients.",
            followUpQuestions: [
              {
                "question": "Why can't browsers call gRPC services directly without a proxy?",
                "answer": "Standard browsers do not expose the low-level HTTP/2 framing control required by native gRPC trailers. You either put a REST/BFF layer at the API Gateway or translate via `gRPC-Web` (Envoy)."
              },
              {
                "question": "How does HTTP/2 multiplexing make gRPC faster than JSON/REST for internal service calls?",
                "answer": "gRPC sends compact binary Protobuf payloads (`~5x` smaller and faster to parse than text JSON) multiplexed concurrently over a single persistent HTTP/2 TCP connection, avoiding repeated handshakes and supporting built-in streaming and deadlines."
              }
            ],
            usedInProduction:
              "Uber uses REST at the mobile edge, internal gRPC for pricing/dispatch speed, and Kafka for real-time trip events.",
            importantTakeaways: [
              "Expose REST/JSON at the external edge, use gRPC for fast internal RPCs, and use Kafka for decoupled async fan-out.",
              "Every synchronous hop multiplies failure probability—use async events to keep checkout paths short.",
              "Keep gRPC behind an API Gateway or gRPC-Web proxy since browsers cannot call raw gRPC natively."
            ],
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
              "Evolve microservice APIs without breaking callers by keeping updates **additive** (only adding optional fields), using **Tolerant Readers** that ignore unknown keys, and running the three-step **Expand-and-Contract** workflow for breaking renames.",
            mentalModel:
              "Think of upgrading power outlets in a busy hotel. You do not rip out every two-prong outlet overnight while guests still need to charge phones. You install dual adapters supporting **both** old and new plugs first (**Expand**), wait until everyone switches over, and only remove the old plug later (**Contract**).",
            whatItIs:
              "Follow the three-step **Expand-and-Contract** workflow whenever you must rename or reshape an active field:\n\n1. **Expand (Dual Support)**: Update the producer API or database to emit **both** the old field (`fullName`) and the new fields (`firstName`, `lastName`) together.\n2. **Migrate & Verify Consumers**: Update each downstream consumer (`billing`, `shipping`, mobile apps) to read `firstName` and `lastName`. Monitor logs and metrics until usage of `fullName` drops to zero.\n3. **Contract (Safe Removal)**: Delete the deprecated `fullName` field in a final cleanup deployment.\n\n**Automated Guardrails in CI:**\n• **Tolerant Reader**: Configure JSON deserializers (`@JsonIgnoreProperties(ignoreUnknown = true)`) to ignore unfamiliar fields so producers can add new optional attributes anytime.\n• **Schema Registry (`BACKWARD` mode)**: Automatically blocks commits that remove required fields or add fields without defaults in Avro/Protobuf.\n• **Pact Contract Tests**: Verify exact producer/consumer compatibility in seconds without a full staging cluster.",
            whyItExists:
              "If deploying a change in `OrderService` breaks `BillingService` in production and forces both teams to coordinate midnight releases, microservices lose their primary benefit of independent deployment.",
            flowDiagram: {
              title: "3-Step Expand-and-Contract Zero-Downtime Schema Evolution",
              subtitle: "Renaming `fullName` -> `firstName + lastName` safely across live microservices",
              steps: [
                {
                  step: 1,
                  icon: "",
                  title: "Step 1 (Expand): Emit BOTH Old fullName AND New firstName/lastName",
                  desc: "Old consumers keep reading fullName safely while new consumers read firstName",
                  highlight: true
                },
                {
                  step: 2,
                  icon: "",
                  title: "Step 2 (Migrate): Upgrade Consumers Gradually (Check 0% Legacy Usage)",
                  desc: "Always upgrade Kafka consumers BEFORE producers under BACKWARD mode"
                },
                {
                  step: 3,
                  icon: "",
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
              code: "// 1. Tolerant Reader in Spring / Jackson: never fail when producers add new JSON fields!\n@JsonIgnoreProperties(ignoreUnknown = true)\npublic record OrderEvent(\n    UUID orderId,\n    BigDecimal totalAmount\n) {}\n\n// 2. Protobuf Golden Rule: never reuse deleted field tag numbers!\n// message Order {\n// reserved 3; // Was old `full_name` — prevents binary corruption!\n// string first_name = 4;\n// }",
              explanation: "`@JsonIgnoreProperties(ignoreUnknown = true)` lets producers add fields safely; reserving Protobuf tags stops binary decoding bugs."
            },
            tradeoffs:
              "• **Advantages**: Eliminates coordinated big-bang deployments across teams and lets consumers upgrade on their own schedule.\n• **Temporary Mapping Overhead**: Carrying both old and new fields briefly adds small mapping logic during transitions—mark old fields `@Deprecated`, emit `Sunset` headers, and track usage metrics so you clean them up promptly.",
            followUpQuestions: [
              {
                "question": "When adding a new optional field to a Kafka topic (`BACKWARD` compatibility), why upgrade Consumers BEFORE Producers?",
                "answer": "Under **BACKWARD** mode, new consumers can read both old and new events safely (falling back to a default if the new field is absent). Upgrading consumers first ensures no old consumer misses or rejects new event behavior once producers start sending it."
              },
              {
                "question": "How does Expand-and-Contract apply to zero-downtime database column renames (`full_name -> first_name, last_name`)?",
                "answer": "Run three separate deploys: (1) **Expand** by adding the new nullable columns and dual-writing in app code or a trigger, (2) **Backfill** historical rows and switch reads to the new columns, and (3) **Contract** by dropping the old column only after every old pod has shut down."
              }
            ],
            usedInProduction:
              "Stripe additive API versioning, Confluent Schema Registry governance, and Pact CI pipelines across microservices teams.",
            importantTakeaways: [
              "Prefer additive-only changes with Tolerant Readers (@JsonIgnoreProperties(ignoreUnknown = true)) whenever possible.",
              "Use Expand -> Migrate -> Contract in three separate deploys for breaking field renames across APIs, events, or DB columns.",
              "Never reuse deleted Protobuf field tag numbers—mark them reserved to prevent silent wire corruption."
            ],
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
              "Never retry a failing Kafka message in a blocking loop on the main topic—one bad message (**Poison Pill**) stalls thousands of healthy events behind it. Route transient failures to **Delayed Retry Topics** and move permanent failures to a **Dead Letter Queue (DLQ)**.",
            mentalModel:
              "Think of a grocery checkout belt: if one item has a scratched barcode (**Poison Pill**), you do not freeze the entire store line for 30 minutes retrying the scanner. You move that one cart aside to Customer Service (**Retry Topic / DLQ**) so the next 500 shoppers check out smoothly.",
            whatItIs:
              "Handle failed async events without blocking healthy partitions in five steps:\n\n1. **Process on the Main Topic (`orders`)**: The consumer reads an event and runs business logic.\n2. **Try Brief Immediate Retries (Optional)**: Retry 1–2 times over a few milliseconds for tiny network blips.\n3. **Forward Transient Failures to Non-Blocking Retry Topics**: If a downstream database or API is still timing out, publish the event to a delayed retry topic (`orders.retry-1m -> orders.retry-5m -> orders.retry-30m`) and **commit the main offset** so healthy messages keep flowing.\n4. **Send Permanent Errors to the Dead Letter Topic (`orders.DLT`)**: When retries exhaust—or immediately for unrecoverable bugs like `DeserializationException`—move the event to `.DLT` with the original payload and stack-trace headers.\n5. **Alert, Fix & Replay Safely**: Trigger SRE alerts on `.DLT` growth, deploy the bug fix, and replay `.DLT` messages back through an **idempotent** consumer.",
            whyItExists:
              "Without a Dead Letter Queue, a single malformed JSON payload or invalid customer ID sends consumer pods into an infinite crash-restart loop and backs up millions of healthy events in the same partition.",
            flowDiagram: {
              title: "Non-Blocking Retry Topics + Dead Letter Queue (DLQ) Pipeline",
              subtitle: "Keeping main Kafka partitions moving even when bad messages arrive",
              steps: [
                {
                  step: 1,
                  icon: "",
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
                    badgeText: "RETRY TOPICS (1m -> 5m)",
                    description: "Non-blocking delayed retry topics",
                    steps: [
                      {
                        step: "R1",
                        icon: "",
                        title: "Forwards to `orders-retry-1` & Unblocks Main Belt",
                        desc: "Next customer orders keep processing with zero delay!"
                      }
                    ]
                  },
                  {
                    label: "Permanent Error (Poison Pill)",
                    color: "red",
                    badgeText: "MOVE TO DEAD LETTER QUEUE",
                    description: "Skips retries immediately on Deserialization/4xx error",
                    steps: [
                      {
                        step: "D1",
                        icon: "",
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
              "• **Advantages**: Keeps main partitions moving at full speed even when downstream dependencies blip or Poison Pills arrive.\n• **Ordering Nuance**: Moving failed event `#5` to a retry topic lets healthy event `#6` process first. If strict per-key order matters (`OrderCancelled` after `OrderCreated` for `order-99`), guard state transitions using entity timestamps or version numbers inside your consumer.",
            followUpQuestions: [
              {
                "question": "Why can blocking `Thread.sleep(60_000)` retries inside `@KafkaListener` cause Consumer Group rebalance storms?",
                "answer": "If sleeping and retrying takes longer than `max.poll.interval.ms` (default 5 minutes), the Kafka broker assumes the consumer died, kicks it out of the group, and triggers a cluster-wide rebalance—repeating the failure on the next pod. Delayed retry topics keep `poll()` fast and heartbeats healthy."
              },
              {
                "question": "Which exceptions should skip retry topics and jump straight to the Dead Letter Topic?",
                "answer": "Non-transient errors like `DeserializationException`, schema validation errors, or `IllegalArgumentException` will never succeed on retry—exclude them so they move directly to `.DLT` without wasting retry cycles."
              }
            ],
            usedInProduction:
              "Uber tiered non-blocking Kafka retry/DLQ pipelines and Spring Kafka `@RetryableTopic` consumers.",
            importantTakeaways: [
              "Never block a Kafka partition with long Thread.sleep() retries—use non-blocking delayed retry topics instead.",
              "Skip retries for non-transient Poison Pills (deserialization or validation errors) and route straight to the DLQ.",
              "Always pair DLQ replay tooling with idempotent consumers so replayed events never double-apply side effects."
            ],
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
              "Spinning up 25 microservices in one shared staging environment is slow and flaky. **Consumer-Driven Contract Testing (Pact)** lets each consumer publish its expected API schema to a **Pact Broker**, and each provider verifies it locally in CI in seconds.",
            mentalModel:
              "**Full End-to-End Staging** is like flying 25 musicians to London in one hall just to check if the violinist's sheet music matches the pianist's key. **Contract Testing** lets the violinist mail a single signed sheet of expected notes (**Contract File**) to a locker (**Pact Broker**), and the pianist verifies in 5 seconds inside their own room that their chords match.",
            whatItIs:
              "Run Consumer-Driven Contract Testing (Pact) in four steps:\n\n1. **Consumer Generates the Contract**: `order-service` runs a fast JUnit test against Pact's local mock server asserting `GET /users/42` returns `{ id, tier }`. Pact writes `order-service-user-service.json`.\n2. **Consumer Publishes to the Pact Broker**: CI uploads the JSON contract tagged with its commit version.\n3. **Provider Verifies Independently**: In `user-service`'s own CI pipeline (with **zero** `order-service` running), Pact replays the saved request against `UserController` and checks the status code and JSON types.\n4. **Gate Production Deploys (`can-i-deploy`)**: Before deploying either service, CI queries the Pact Broker (`can-i-deploy`) to confirm every deployed consumer and provider still agrees.",
            whyItExists:
              "Shared end-to-end staging environments turn into congested bottlenecks when ten teams deploy unrelated changes simultaneously, causing flaky test failures and slow releases.",
            flowDiagram: {
              title: "4-Step Consumer-Driven Contract Testing Flow (Pact Broker)",
              subtitle: "Catching breaking API changes in seconds without running all 25 microservices",
              steps: [
                {
                  step: 1,
                  icon: "",
                  title: "Step 1: Consumer (`order-svc`) Runs Unit Test vs Mock Server",
                  desc: "Generates exact JSON Contract (`GET /users/42` -> `{ id, tier }`) in 1s"
                },
                {
                  step: 2,
                  icon: "",
                  title: "Step 2: Uploads Contract File to Central Pact Broker",
                  desc: "Tracks compatibility matrix across dev, staging & prod commits",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "",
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
              "• **Advantages**: Catches breaking API renames in seconds per service with zero shared staging dependencies.\n• **Discipline Required**: Test **field types and shapes** (`stringType`), never brittle hardcoded values (`tier == GOLD`), and wire Pact Broker webhooks so provider pipelines verify newly published consumer contracts promptly.",
            followUpQuestions: [
              {
                "question": "Can Pact or Spring Cloud Contract also verify asynchronous Kafka message schemas, not just REST APIs?",
                "answer": "Yes. Both **Pact Message** and **Spring Cloud Contract Messaging** generate and verify JSON or Avro event contracts locally, ensuring `order-service` emits every field `notification-service` expects without needing a live Kafka broker in unit CI."
              },
              {
                "question": "What does a Pact Broker `can-i-deploy` check verify before releasing a microservice?",
                "answer": "It checks the compatibility matrix in the broker to confirm that the exact version you are about to deploy is verified against every partner service version currently running in Production."
              }
            ],
            usedInProduction:
              "Atlassian, SoundCloud, GOV.UK, and enterprise financial microservices running 100+ services with zero staging bottleneck.",
            importantTakeaways: [
              "Contract testing replaces brittle multi-service staging suites with fast, isolated CI verification.",
              "Check API structure and data types in contracts—keep business-logic assertions inside unit and Testcontainers tests.",
              "Use Pact Broker can-i-deploy gates before rolling out producer or consumer updates to production."
            ],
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
              "**Event Notification** emits a tiny ID-only event (`OrderPlaced { orderId }`) so interested services can call back for details. **Event-Carried State Transfer (ECST)** embeds the full data snapshot inside the event so consumers never need to call back.",
            mentalModel:
              "**Event Notification** is like leaving a sticky note saying 'Package #42 arrived'—if you need to know what is inside, you call Reception. **Event-Carried State Transfer** puts a complete copy of the invoice inside the envelope so Shipping, Loyalty, and Email already have everything locally.",
            whatItIs:
              "Compare the three communication styles by coupling and callback traffic:\n\n1. **Synchronous Request-Reply (`REST / gRPC`)**: The caller waits for a live response (for example, verifying a fraud score before charging a card). Tight runtime coupling.\n2. **Event Notification (Thin Event)**: The producer publishes `OrderPlaced(orderId: 99)` with only IDs. Downstream consumers needing email or shipping details call `GET /orders/99` back.\n   - Keeps messages tiny and avoids exposing extra fields, but still hits the producer's API during traffic spikes.\n3. **Event-Carried State Transfer (ECST — Rich Snapshot)**: The producer includes the full snapshot (`customer`, `items`, `total`) inside the Kafka event.\n   - Consumers store local read copies and keep running at full speed even if `OrderService` restarts.",
            whyItExists:
              "Publishing thin ID-only events over Kafka (`orderId` only) often creates accidental DDoS callback storms when five or six downstream consumers all call `GET /orders/{id}` at the exact same moment.",
            flowDiagram: {
              title: "Thin Event Notification vs Event-Carried State Transfer (ECST)",
              subtitle: "Eliminating callback HTTP spikes when 5 downstream services react to 1 event",
              steps: [
                {
                  step: 1,
                  icon: "",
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
                    badgeText: "TRIGGERS 5 HTTP CALLBACKS",
                    description: "Tiny message -> 5x GET /orders/99 calls",
                    steps: [
                      {
                        step: "N1",
                        icon: "",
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
                        icon: "",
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
              "• **Advantages of ECST**: Eliminates callback HTTP storms and keeps downstream consumers online even during producer maintenance.\n• **Payload Size & PII Governance**: Avoid embedding huge blobs or unnecessary sensitive PII in Kafka events, and enforce strict schema versioning since more consumers depend on those snapshot fields.",
            followUpQuestions: [
              {
                "question": "When consumers maintain local snapshots via ECST, what happens if an event arrives out of order (`Updated` before `Created`)?",
                "answer": "Include a monotonic `version` number or `updatedAt` timestamp in every ECST event. Consumers apply conditional writes (`WHERE entity_version < incoming.version`) so a delayed older event never overwrites fresher state."
              },
              {
                "question": "When is thin Event Notification still better than Event-Carried State Transfer?",
                "answer": "Choose thin **Event Notification** when payloads contain sensitive data (like bank details or health records) that only one authorized consumer is allowed to fetch over a secured API, or when snapshots are huge and rarely needed."
              }
            ],
            usedInProduction:
              "Martin Fowler's canonical Event-Driven Architecture patterns powering Netflix, Shopify, and Uber async platforms.",
            importantTakeaways: [
              "Use Event-Carried State Transfer (ECST) for high-fan-out topics so consumers never DDoS the producer with GET callbacks.",
              "Keep thin Event Notifications for sensitive data where only specific consumers should fetch details via authenticated APIs.",
              "Always include a monotonic entity version or timestamp in ECST events so out-of-order updates cannot overwrite newer state."
            ],
            relatedTopics: ["Database-per-Service", "CQRS & Event Sourcing", "Schema Evolution"]
          }
        },
        {
          id: "ms-com-9",
          question: "How do Kafka Partition Keys, Ordering Guarantees & Cooperative Rebalancing work in Microservices?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "Kafka guarantees strict ordering **only within a single partition**, not across an entire topic. Set the message key to your entity ID (`key = orderId`) so related events land in one partition, and use **Cooperative Sticky Rebalancing** to avoid cluster pauses.",
            mentalModel:
              "Sending events without a partition key is like tossing pages of Book #42 onto six random supermarket conveyor belts—Page 3 reaches the cashier before Page 1. Keying by `bookId` puts every page of Book #42 into Lane #2 in strict order while Book #99 moves in parallel down Lane #5.",
            whatItIs:
              "Protect event ordering and rollout stability across Kafka microservices with four rules:\n\n1. **Partition by Business Entity Key (`orderId`, `accountId`)**: Kafka hashes `murmur2(key) % numPartitions`, routing every event for `ord-42` into the exact same partition in FIFO order.\n2. **Keep Consumer Processing Sequential Per Partition**: Inside one consumer group, a single partition is read by at most **one** consumer thread at a time. Never hand off partition events to an unkeyed background thread pool, or `OrderCancelled` can race ahead of `OrderCreated`.\n3. **Use Cooperative Sticky Rebalancing**: Classic eager rebalancing stops *every* consumer pod (**Stop-The-World pause**) whenever one Kubernetes pod scales or restarts. `CooperativeStickyAssignor` moves only the partitions owned by the restarting pod while 95% of traffic continues uninterrupted.\n4. **Enable Idempotent Producers & KRaft Mode**: Set `enable.idempotence=true` (default in Kafka 3+/4.0+) so producer network retries never duplicate or reorder in-flight batches. Also run **Kafka 4.0+ KRaft mode** — Apache ZooKeeper was completely removed in Kafka 4.0 (March 2025), and KIP-848 brings an even faster server-side consumer rebalance protocol.",
            whyItExists:
              "Random partition keys or naive multi-threaded consumer pools cause `OrderShipped` or `OrderCancelled` to execute before `OrderCreated`, silently corrupting microservice state.",
            internalWorking:
              "Why does `CooperativeStickyAssignor` avoid global pauses? Under legacy eager rebalancing (`RangeAssignor`), every consumer revokes all partitions at once, waits for a group sync barrier, and reassigns from scratch. Cooperative rebalancing runs in two incremental rounds—keeping unaffected partition assignments active while only transferring the specific partitions moving to or from the changed pod.",
            flowDiagram: {
              title: "How Partition Keys Guarantee Per-Order Sequential Delivery",
              subtitle: "Parallelism across different orders + strict FIFO ordering for the same orderId",
              steps: [
                {
                  step: 1,
                  icon: "",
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
                        icon: "",
                        title: "Processed Sequentially Offset 10 -> 11 -> 12",
                        desc: "Never processes Shipped before Created!"
                      }
                    ]
                  },
                  {
                    label: "Partition 0 & 2 -> Pods A & C",
                    color: "blue",
                    badgeText: "PARALLEL SCALE",
                    description: "Handle ord-88 & ord-91 simultaneously",
                    steps: [
                      {
                        step: "P2",
                        icon: "",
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
              code: "// Step 1: Always pass aggregate ID (`orderId`) as the Kafka message key!\npublic void publishOrderEvent(OrderEvent ev) {\n    kafkaTemplate.send(\"orders.events\", ev.orderId().toString(), ev);\n}\n\n// application.yml — Cooperative Sticky Rebalance (no full cluster freeze during Kubernetes deploys!):\n// spring.kafka.consumer.properties.partition.assignment.strategy:\n// org.apache.kafka.clients.consumer.CooperativeStickyAssignor",
              explanation: "Keying by `orderId` preserves exact event sequence per order while `CooperativeStickyAssignor` keeps Kubernetes rolling updates smooth."
            },
            tradeoffs:
              "• **Advantages**: Combines strict per-entity FIFO ordering with horizontal scaling across partitions.\n• **Hot Partition Skew**: If one VIP merchant generates 40% of all site orders and you key strictly by `merchantId`, that single partition bottlenecks one pod—key by finer-grained `orderId` or add sub-sharding keys where needed.",
            followUpQuestions: [
              {
                "question": "If you have a Kafka topic with 6 partitions and scale your Kubernetes deployment from 6 pods to 12 pods, what happens?",
                "answer": "Inside one consumer group, each partition can only be assigned to **one consumer thread** at a time. Pods 7 through 12 will sit completely idle unless you increase the topic's partition count or offload slow work into keyed worker queues."
              },
              {
                "question": "How does `CooperativeStickyAssignor` prevent cluster-wide pauses during rolling Kubernetes deployments?",
                "answer": "Instead of revoking every partition from every consumer pod simultaneously (eager stop-the-world rebalance), cooperative sticky rebalancing revokes and reassigns only the minimal partitions moving to or from the restarting pod."
              }
            ],
            usedInProduction:
              "Every fintech, e-commerce order pipeline, and CDC Debezium stream using aggregate-key partitioning.",
            importantTakeaways: [
              "Always key Kafka messages by aggregate ID (orderId, accountId) to guarantee per-entity FIFO ordering.",
              "Max parallel consumer instances in a consumer group equals the number of topic partitions.",
              "Configure CooperativeStickyAssignor so Kubernetes rolling deployments never pause healthy partitions."
            ],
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
              "**Backpressure** stops fast upstream producers from drowning slower consumers or databases in out-of-memory crashes. Consumers regulate incoming speed using **bounded queues** (`HTTP 429/503`), **Reactive pull (`request(n)`)**, or **Kafka `pause()` / `max.poll.records`**.",
            mentalModel:
              "Imagine a fast cookie conveyor belt feeding a slower box packer. Without backpressure, the belt keeps dumping 500 cookies a minute until they spill all over the floor (**JVM `OutOfMemoryError`**). With backpressure, the packer signals 'Send me **8 cookies**' (`request(8)`) or briefly pauses the belt while catching up (**Kafka `.pause()`**).",
            whatItIs:
              "Apply backpressure at three layers across microservices:\n\n1. **Bounded Queues + Explicit Rejection (`HTTP 429 / 503`)**: Never create unbounded in-memory queues (`new LinkedBlockingQueue()` without capacity). Cap thread-pool queues and reject excess traffic early at the edge.\n2. **Reactive Demand Pull (`Project Reactor / gRPC / RSocket`)**: Consumers pull small batches (`limitRate(32)` / `request(n)`), propagating TCP window backpressure upstream without buffering millions of objects in heap.\n3. **Kafka Consumer Pacing (`max.poll.records` & `.pause()`)**:\n   - Lower `max.poll.records` (for example, `50`) when per-event DB writes are heavy.\n   - If a downstream database stalls, call `listenerContainer.pause()` to stop fetching new records while keeping heartbeats alive—leaving excess lag safely on Kafka's disk instead of JVM RAM.",
            whyItExists:
              "When a downstream database slows down under load, unbounded in-memory queues buffer millions of incoming requests until microservice pods crash with `OutOfMemoryError` (`OOMKilled`).",
            internalWorking:
              "Why is `consumer.pause()` better than `Thread.sleep()` during downstream slowdowns? Calling `Thread.sleep()` blocks the poll loop and exceeds `max.poll.interval.ms` (default 5 minutes), causing Kafka to kick the consumer out and trigger a rebalance storm. Calling `.pause(partitions)` lets the loop keep calling `poll()` cleanly (returning 0 records and preserving group membership) until the database recovers and `.resume(partitions)` runs.",
            flowDiagram: {
              title: "Reactive Pull & Kafka Consumer Backpressure Strategies",
              subtitle: "Protecting memory & database pools when consumers are slower than producers",
              steps: [
                {
                  step: 1,
                  icon: "",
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
                        icon: "",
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
                        icon: "",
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
              "• **Advantages**: Prevents `OutOfMemoryError` crashes and keeps tail latency bounded under traffic surges.\n• **Reactive vs Java 21 Virtual Threads**: Do not adopt full-stack WebFlux Reactive streams solely for concurrency if your team uses Java 21 Virtual Threads—bounded `Semaphore` limits plus Kafka/HTTP `429`/`503` backpressure are much simpler to debug unless you run high-volume streaming (`SSE` / `RSocket`).",
            followUpQuestions: [
              {
                "question": "In Kafka, what happens if slow DB processing stops a consumer from calling `poll()` longer than `max.poll.interval.ms`?",
                "answer": "Kafka assumes the consumer hung, evicts it from the consumer group, and triggers a **Rebalance**—handing the exact same uncommitted messages to another pod that also slows down. Fix this by lowering `max.poll.records` (e.g., `50`) or calling `consumer.pause()` while downstream work catches up."
              },
              {
                "question": "What is load shedding and how does it complement backpressure at an API Gateway?",
                "answer": "When backpressure signals show every downstream pod is saturated, **load shedding** drops low-priority requests immediately at the edge with `HTTP 429` or `503` + `Retry-After` so critical endpoints (like checkout) stay responsive."
              }
            ],
            usedInProduction:
              "Envoy / Spring Cloud Gateway backpressure, Project Reactor Netty streams, Spring Kafka paused consumers, and AWS SQS visibility timeouts.",
            importantTakeaways: [
              "Never use unbounded in-memory queues; bound every executor queue and reject excess load early.",
              "In Reactive streams, pull bounded chunks (limitRate) and cap concurrent in-flight downstream calls.",
              "In Kafka, tune max.poll.records and use .pause()/.resume() so slow DBs never trigger rebalance storms."
            ],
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
              "Never hold an HTTP POST open for 45 seconds waiting on slow reports or video jobs—gateways will time out. Return **`HTTP 202 Accepted`** with a `jobId` immediately, run the job asynchronously, and deliver updates via **Polling**, **SSE**, **WebSockets**, or **Webhooks**.",
            mentalModel:
              "Ordering custom eyeglasses works the same way: you do not stand at the counter for three days waiting (**Synchronous HTTP Timeout**). You get a claim ticket right away (**`HTTP 202` + `Location: /jobs/99`**) and either check back (**Polling**), watch a live status tracker (**SSE**), or get a text message once ready (**Webhook**).",
            whatItIs:
              "Implement long-running microservice commands cleanly in three steps:\n\n1. **Accept & Persist Immediately (`HTTP 202`)**: The POST endpoint saves `Job(status = PENDING)` plus an Outbox/Kafka event in under `30ms`, then returns **`HTTP 202 Accepted`** with `Location: /api/jobs/{id}` and `Retry-After: 3`.\n2. **Process Asynchronously in Workers**: Background Kafka workers execute the slow report, video transcode, or bank transfer with retries and DLQs, then mark the job `COMPLETED`.\n3. **Deliver the Result Using the Right Channel**:\n   - **Short Polling (`GET /jobs/{id}` + `ETag`)**: Simplest and 100% stateless for web/mobile apps.\n   - **Server-Sent Events (`SSE`)**: Best lightweight one-way push (`server -> browser`) over plain HTTP for progress bars or AI streaming.\n   - **WebSockets**: Full two-way live connections for chat or collaborative editing.\n   - **Webhooks (with HMAC + Retries)**: Best server-to-server callback for B2B partner APIs.",
            whyItExists:
              "API Gateways and load balancers enforce strict 30-to-60 second timeouts. Blocking HTTP threads on long workflows exhausts server connection pools and fails mobile requests on flaky cellular links.",
            flowDiagram: {
              title: "Asynchronous HTTP 202 Workflow & Result Delivery Options",
              subtitle: "Decoupling slow multi-second jobs cleanly from API Gateway HTTP timeouts",
              steps: [
                {
                  step: 1,
                  icon: "",
                  title: "Step 1: POST /exports -> Saves Job & Returns HTTP 202 (`Location: /jobs/99`)",
                  desc: "Frees browser HTTP thread in < 30ms; pushes job onto Kafka cleanly"
                },
                {
                  step: 2,
                  icon: "",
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
                        icon: "",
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
                        icon: "",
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
              "• **Advantages**: Frees API threads in milliseconds and eliminates `504 Gateway Timeout` errors.\n• **Stateful Socket Scaling**: Long-lived SSE and WebSocket streams pin open connections to specific pods—scale them across multiple pods using a **Redis Pub/Sub or Kafka fan-out** layer and configure generous Gateway idle timeouts.",
            followUpQuestions: [
              {
                "question": "Why do most LLM AI apps and live progress trackers choose Server-Sent Events (SSE) over WebSockets?",
                "answer": "Because AI token streaming and job progress updates only push data **one way (server -> browser)**. SSE runs over standard HTTP/2, passes through corporate proxies easily, reconnects automatically in `EventSource`, and needs far less infrastructure than WebSockets."
              },
              {
                "question": "Why must Webhook receivers verify cryptographic HMAC signatures (`X-Signature-256`) and timestamps?",
                "answer": "Without verifying an HMAC-SHA256 signature and a tight timestamp window (for example, `< 5 minutes`), anyone who discovers your webhook URL can forge fake `'PAYMENT_SUCCEEDED'` requests and credit accounts for free."
              }
            ],
            usedInProduction:
              "Stripe/Shopify Webhooks, OpenAI SSE streaming, GitHub Actions job polling, and AWS asynchronous APIs.",
            importantTakeaways: [
              "Return HTTP 202 Accepted with Location and Retry-After headers for any operation exceeding a few seconds.",
              "Start with stateless Polling or one-way SSE before taking on stateful WebSocket scaling.",
              "Always sign outbound Webhooks with HMAC-SHA256 + timestamp replay checks and retry deliveries with backoff."
            ],
            relatedTopics: ["M2M Webhooks & HMAC", "Backpressure & Flow Control", "Async DLQ Retries"]
          }
        }
      ]
    }
  ]
};
