import { Category } from "@/types";

export const architecturePatternsCategory: Category = {
  id: "ms-architecture",
  title: "Architecture & Service Decomposition",
  icon: "🏛️",
  subTopics: [
    {
      id: "microservices-fundamentals",
      title: "Monolith, Decomposition & Migration",
      questions: [
        {
          id: "ms-arch-1",
          question: "Monolith vs Modular Monolith vs Microservices — when should you choose each?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Start with a **Modular Monolith** when your team is small (`under 15 engineers`) or your product rules are still changing — you get fast local debugging, simple ACID database transactions, and one easy deployment. Move to **Microservices** only when multiple independent teams need to deploy separately, scale specific features independently, and isolate crashes across services.",
            mentalModel:
              "• **Classic Monolith**: One giant house where everyone shares one open room — cheap to build, hard to renovate later.\n• **Modular Monolith**: A well-planned apartment building with separate locked rooms (**strict module boundaries**) sharing one foundation (**1 database**).\n• **Microservices**: Separate houses across a city — any house can rebuild cleanly on its own, but talking across houses needs roads, traffic lights, and delivery tracking (**network + tracing + retries**).",
            whatItIs:
              "**Compare the 3 Architectures Clearly:**\n• **Classic Monolith**: One single codebase and one database where any class can call any table freely. Easy to start, but turns into messy tightly coupled spaghetti as teams grow.\n• **Modular Monolith (Best Default Start)**: Runs inside **one deployable JAR** and **one database**, but separates code into strict modules (`orders`, `billing`, `inventory`) with private tables and clean internal Java interfaces.\n• **Microservices**: Splits each business domain into an **independent process** with its **own CI/CD pipeline** and **own private database**.\n\n**4-Step Decision Guide Before Splitting into Microservices:**\n1. **Check team size**: Do you have 3+ autonomous teams stepping on each other's Git pull requests?\n2. **Check scaling needs**: Does one hot feature (`search`) need 20 pods while `billing` only needs 2 pods?\n3. **Check deployment speed**: Are teams blocked waiting for a risky all-in-one weekly release train?\n4. **Check operational readiness**: Do you already have centralized logs, distributed tracing, automated CI/CD, and Kubernetes/container ops?",
            whyItExists:
              "Choosing microservices too early crushes small teams with network bugs and DevOps overhead; staying in an unstructured monolith forever slows down large engineering organizations.",
            flowDiagram: {
              title: "Architecture Decision Guide: Modular Monolith vs Microservices",
              subtitle: "Follow a clear step-by-step decision instead of splitting prematurely",
              steps: [
                {
                  step: 1,
                  icon: "📐",
                  title: "Step 1: Evaluate Team Count, Domain Stability & Scaling Needs",
                  desc: "Ask if domain boundaries are clear and whether independent deploys actually solve a bottleneck"
                }
              ],
              branches: {
                condition: "Small/Evolving Team OR Multi-Team Independent Scale?",
                options: [
                  {
                    label: "Modular Monolith",
                    color: "green",
                    badgeText: "✓ BEST STARTING DEFAULT",
                    description: "Strict modules inside 1 deployable app",
                    steps: [
                      {
                        step: "M1",
                        icon: "🏠",
                        title: "Fast In-Memory Calls + Single ACID Database",
                        desc: "Zero network retries or distributed Sagas; extract any hot module cleanly later"
                      }
                    ]
                  },
                  {
                    label: "Microservices Architecture",
                    color: "blue",
                    badgeText: "▸ AUTONOMOUS TEAMS & SCALE",
                    description: "Separate processes with private databases",
                    steps: [
                      {
                        step: "S1",
                        icon: "🔗",
                        title: "Independent Pipelines, Scaling & Fault Isolation",
                        desc: "Supported by API Gateway, Distributed Tracing, Circuit Breakers & Sagas"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "AVOID THE DISTRIBUTED MONOLITH TRAP",
              terminalDesc: "Microservices that share one database or must deploy together suffer the pain of both architectures!"
            },
            comparisonTable: {
              title: "Classic Monolith vs Modular Monolith vs Microservices",
              headers: ["Dimension", "Classic Monolith", "Modular Monolith", "Microservices"],
              rows: [
                ["Deploy Units", "1 single JAR / WAR", "1 modular JAR (e.g. Spring Modulith)", "1 separate service per domain"],
                ["Cross-Module Calls", "Direct Java method calls", "Public module interfaces only", "Network calls (REST, gRPC, Kafka)"],
                ["Transactions", "Simple local `@Transactional`", "Simple local `@Transactional`", "Eventual consistency (Saga / Outbox)"],
                ["Scaling", "Scale entire application", "Scale entire application", "Scale hot services independently"],
                ["Operational Effort", "Low (1 pipeline, 1 DB)", "Low (clean module tests)", "High (Gateway, Tracing, CI/CD, K8s)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// In a Modular Monolith, both steps share ONE atomic database transaction:\n@Transactional\npublic void placeOrder(OrderRequest req) {\n    orderRepo.save(Order.from(req));\n    paymentService.charge(req.amount()); // If this fails, order ALSO rolls back automatically!\n}\n\n// In Microservices, payment lives across a network boundary:\npublic void placeOrder(OrderRequest req) {\n    orderRepo.savePending(Order.from(req));       // Step 1: Local DB commit\n    paymentGrpcClient.charge(req.amount());       // Step 2: Network call (can timeout! Requires Saga/Retry)\n}",
              explanation: "Crossing a network boundary turns simple `@Transactional` rollback guarantees into partial-failure workflows that need timeouts, retries, and Sagas."
            },
            tradeoffs:
              "• **Golden rule**: Never build a **Distributed Monolith** (services that live in separate containers but share one database and must deploy together in lockstep).",
            followUpQuestions: [
              {
                "question": "What is Conway's Law and why does it matter for microservices?",
                "answer": "Conway's Law states that software architecture mirrors how your engineering teams communicate. If two features are owned by the same 5-person team and always change together, splitting them into two microservices only creates extra network hops and coordination pain."
              },
              {
                "question": "What is Conway's Law and how does it drive Modular Monolith -> Microservices timing?",
                "answer": "Conway's Law observes teams build architectures mirroring their communication org chart. Below ~20–30 engineers, splitting into 15 microservices slows velocity via distributed tax; modularize boundaries in code first (`Spring Modulith` / packages) and split out ONLY when independent team scaling demands it."
              }
            ],
            usedInProduction:
              "• Shopify scales massively with a well-structured Modular Monolith\n• Amazon, Uber, and Netflix run hundreds of microservices for independent team speed.",
            relatedTopics: ["Bounded Contexts (DDD)", "Strangler Fig Pattern", "Database-per-Service"]
          }
        },
        {
          id: "ms-arch-7",
          question: "How do you decompose a Monolith into Microservices using Bounded Contexts (DDD)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Break down a monolith by **business capabilities (Bounded Contexts)** using Domain-Driven Design — NOT by technical layers like UI/Controller/DB services and NOT by splitting every single table into its own microservice. Each service should own complete workflows and data that change together for the same team.",
            mentalModel:
              "• Notice how the word **Customer** means different things in different rooms of a company:\n  - To **Shipping**, a Customer is a name and street address.\n  - To **Billing**, a Customer is a tax ID and credit card.\n• Instead of forcing one giant `Customer` mega-service that everyone fights over, each **Bounded Context** owns only the exact fields and rules it cares about!",
            whatItIs:
              "**5-Step Process to Split Services Cleanly:**\n1. **Map business workflows (Event Storming)**: List the key actions in your company (`Order Placed`, `Payment Charged`, `Package Shipped`).\n2. **Find natural Bounded Contexts**: Group features and data that are edited together by the same team and use shared business terms (`Orders`, `Payments`, `Inventory`, `Shipping`).\n3. **Enforce private data boundaries**: Ensure only ONE service owns write permissions for each concept (`InventoryService` owns stock count — never `OrderService`).\n4. **Check communication frequency**: If two candidate services call each other back and forth 10 times per request (**chatty calls**), merge them back into one service!\n5. **Connect services with stable contracts**: Use lightweight async events (`Kafka`) or clean read APIs so internal database renames never break other teams.\n\n**2 Common Mistakes to Avoid:**\n• **Nano-services**: Splitting `OrderController`, `OrderValidator`, and `OrderRepo` into tiny services creates extreme latency.\n• **Noun-based mega-services**: A central `UserService` or `CommonDatabase` that 15 other services depend on becomes a single bottleneck.",
            whyItExists:
              "Getting service boundaries wrong at the beginning is the #1 reason microservice migrations become slow, chatty, and impossible to maintain.",
            flowDiagram: {
              title: "E-Commerce Bounded Context Decomposition (DDD)",
              subtitle: "Each service owns its own model and communicates through clean events and APIs",
              steps: [
                {
                  step: 1,
                  icon: "🗺️",
                  title: "Step 1: Separate Domain Capabilities Instead of Technical Layers",
                  desc: "One user checkout touches distinct independent business domains"
                }
              ],
              branches: {
                condition: "Independent Bounded Contexts",
                options: [
                  {
                    label: "Orders Context",
                    color: "blue",
                    badgeText: "▸ OWNS CART & ORDER ITEMS",
                    description: "Emits OrderCreated event",
                    steps: [
                      {
                        step: "O1",
                        icon: "🛒",
                        title: "Stores Order Status & Line Items Only",
                        desc: "Does not store warehouse bin locations or card CVVs"
                      }
                    ]
                  },
                  {
                    label: "Inventory & Shipping Context",
                    color: "green",
                    badgeText: "✓ OWNS STOCK & WAREHOUSE",
                    description: "Listens to OrderCreated -> reserves SKU",
                    steps: [
                      {
                        step: "I1",
                        icon: "📦",
                        title: "Focuses on SKU Counts & Delivery Weight",
                        desc: "Refers only to orderId without querying Order DB directly"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "SERVICES SHOULD BE HIGH COHESION, LOOSELY COUPLED",
              terminalDesc: "If Service A and Service B always deploy together on every ticket, they belong in one service!"
            },
            comparisonTable: {
              title: "Good Decomposition vs Bad Decomposition",
              headers: ["Signal", "Healthy Microservice Boundary", "Broken / Distributed Monolith"],
              rows: [
                ["How Boundaries Are Chosen", "By business capability (Bounded Context)", "By technical layer (DB Service, Auth Service, Logic Service)"],
                ["Cross-Service Calls", "1 async event or 1 coarse API call", "5–10 chatty round-trips per user click"],
                ["Database Ownership", "Each service owns private tables cleanly", "Multiple services read/write the same tables"],
                ["Team Ownership", "1 team deploys independently anytime", "3 teams must coordinate Friday release calls"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Clean Context Boundary: Inventory receives ONLY the exact data it needs\npublic record OrderCreatedEvent(\n    UUID orderId,\n    List<StockReservationItem> items // Just skuId + quantity (no card or promo details!)\n) {}\n\n// Shipping stores its OWN minimal CustomerShippingAddress copy from Customer events\npublic record ShippingLabelRequest(UUID orderId, String recipientName, String postalAddress) {}",
              explanation: "Each Bounded Context shares only minimal IDs and purpose-built contracts rather than leaking its full database schema."
            },
            tradeoffs:
              "• **Cost of Duplication vs Coupling**: Storing `customerName` in both `Customer` and `Order` introduces slight data duplication — that small duplication is intentionally healthier than calling `CustomerService` on every single order page render!",
            followUpQuestions: [
              {
                "question": "How big should a microservice be? Is there a lines-of-code rule?",
                "answer": "Forget lines of code — size by **team ownership**. A good rule is that one small 2-pizza team (5–8 developers) should comfortably understand, deploy, and run 1 to 3 cohesive services on call."
              },
              {
                "question": "Why can the exact same entity name (`Customer` or `Order`) represent two distinct models across Bounded Contexts?",
                "answer": "Inside **Sales** (`Order` = cart items & discounts), inside **Fulfillment** (`Order` = box weight & carrier tracking), and inside **Billing** (`Order` = tax invoice ledger)—splitting shared entities into lean context-specific models prevents cross-team schema coupling!"
              }
            ],
            usedInProduction:
              "Amazon two-pizza team domain ownership, Uber domain-oriented microservice architecture (DOMA), and Spring Modulith boundaries.",
            relatedTopics: ["Monolith vs Microservices", "Strangler Fig Pattern", "Database-per-Service"]
          }
        },
        {
          id: "ms-arch-4",
          question: "What is the Strangler Fig Pattern and how do you migrate safely step by step?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Instead of stopping feature work for an 18-month all-or-nothing rewrite, the **Strangler Fig Pattern** extracts **one small feature at a time** from your monolith behind an **API Gateway**. New requests gradually shift (`5% -> 25% -> 100%`) to the new microservice while the monolith keeps serving everything else safely until the old code can be deleted.",
            mentalModel:
              "• Think of renovating a busy airport terminal while flights keep landing:\n  - You build one brand-new Gate B next door, redirect `10%` of passengers to test it, verify bags and check-in work smoothly, then move `100%` of flights and tear down old Gate A — **zero shutdown days**!",
            whatItIs:
              "**Step-by-Step Strangler Fig Migration:**\n1. **Place an API Gateway in front of the monolith**: Send 100% of external client traffic through one edge proxy (`Spring Cloud Gateway`, `NGINX`, or `Envoy`). Clients keep calling the same stable URLs.\n2. **Pick an independent low-risk feature first**: Start with something on the edge (such as `Notifications` or `Product Search`), rather than deeply tangled `Checkout` logic.\n3. **Build the new microservice with an Anti-Corruption Layer (ACL)**: Give the new service its own clean database synced from legacy tables using CDC (`Debezium`), and translate messy legacy codes inside the ACL so old debt stays out.\n4. **Dark-launch and shift live traffic with Canary weights**: Compare responses silently (`shadow read`), then shift `5% -> 25% -> 50% -> 100%` traffic via Gateway routing rules (rolling back in seconds if errors rise).\n5. **Retire and delete old monolith code**: After running cleanly at 100% for a soak period, remove the dead module from the monolith.",
            whyItExists:
              "Big-bang rewrites almost always run over budget, freeze new business features for a year, and fail while trying to match edge cases hidden in legacy code.",
            flowDiagram: {
              title: "Strangler Fig Incremental Migration Pipeline",
              subtitle: "Zero-downtime traffic shift behind one stable API Gateway",
              steps: [
                {
                  step: 1,
                  icon: "🌐",
                  title: "Step 1: All Clients Hit One Stable API Gateway",
                  desc: "Gateway inspects URL path and routing weights on every request"
                }
              ],
              branches: {
                condition: "Gateway Routing Decision",
                options: [
                  {
                    label: "/api/billing/* (Legacy Untouched)",
                    color: "amber",
                    badgeText: "▸ STAY ON MONOLITH",
                    description: "Still serves 100% of untouched endpoints",
                    steps: [
                      {
                        step: "L1",
                        icon: "🏛️",
                        title: "Continues Running Safely Inside Monolith",
                        desc: "Zero disruption to live payments while other slices move"
                      }
                    ]
                  },
                  {
                    label: "/api/orders/* (Newly Extracted)",
                    color: "green",
                    badgeText: "✓ CANARY 5% -> 100%",
                    description: "Shifts traffic smoothly with instant rollback",
                    steps: [
                      {
                        step: "N1",
                        icon: "🚀",
                        title: "Serves Traffic From New Order Microservice",
                        desc: "Data kept synced during migration via Debezium CDC"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "DELIVER VALUE EVERY SPRINT WITH ZERO FREEZE",
              terminalDesc: "Always include an Anti-Corruption Layer (ACL) so ugly legacy fields don't pollute your new domain"
            },
            comparisonTable: {
              title: "Big Bang Rewrite vs Strangler Fig Migration",
              headers: ["Factor", "Big Bang Rewrite", "Strangler Fig Pattern"],
              rows: [
                ["Time to Production", "12–24 months before users see anything", "Weeks for the first extracted slice"],
                ["Rollback Safety", "Hard/risky (switch everything at once)", "Instant (flip Gateway weight back to 0%)"],
                ["Business Impact", "Feature freeze during long rewrite", "New features ship continuously alongside migration"],
                ["Risk Level", "Very High", "Low & controlled"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Cloud Gateway weighted Canary routing during Strangler Fig migration:\nspring:\n  cloud:\n    gateway:\n      routes:\n        - id: orders-new-microservice\n          uri: lb://order-microservice\n          predicates:\n            - Path=/api/v1/orders/**\n            - Weight=orders-split, 20   # Step 4: Send 20% live canary traffic to new service\n        - id: orders-old-monolith\n          uri: http://legacy-monolith:8080\n          predicates:\n            - Path=/api/v1/orders/**\n            - Weight=orders-split, 80   # 80% stays safely on the Monolith",
              explanation: "Changing `Weight=orders-split` from `20/80` to `100/0` transitions production traffic seamlessly without any client app updates."
            },
            tradeoffs:
              "• **Temporary data sync complexity**: While both systems coexist briefly, syncing legacy data to the new DB (preferably via Debezium CDC instead of risky dual writes) adds temporary operational work.",
            followUpQuestions: [
              {
                "question": "What is an Anti-Corruption Layer (ACL) during Strangler Fig migration?",
                "answer": "An ACL is a small adapter layer sitting at the border of your new microservice. It translates cryptic legacy codes (like status 02 or XML payloads) into clean domain objects so old technical debt never leaks inside the new service."
              },
              {
                "question": "How do you sync database writes smoothly while both Legacy Monolith and new Strangler Service stay active?",
                "answer": "Use **Dual-Writing carefully avoided via CDC (Debezium)** or route writes strictly through ONE owner (`ACL Proxy`) while streaming asynchronous **Shadow Traffic Replay** validating new-service response parity cleanly before flipping production reads/writes 100%!"
              }
            ],
            usedInProduction:
              "Amazon migrating off its early C++/Obidos monolith, SoundCloud, and banks modernizing core payment engines cleanly.",
            relatedTopics: ["API Gateway & BFF", "Transactional Outbox & CDC", "Bounded Contexts (DDD)"]
          }
        },
        {
          id: "ms-arch-8",
          question: "What are common Microservices Anti-Patterns (Distributed Monolith, Chatty RPCs, Shared DB & Nano-services)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Splitting code across network processes does NOT automatically create good architecture. Watch out for four top anti-patterns: **1. Distributed Monolith** (services forced to deploy together in lockstep), **2. Shared Database** (multiple services writing to the same schema), **3. Chatty Microservices** (10 network calls just to load one screen), and **4. Nano-services** (over-splitting tiny 50-line helper methods into standalone deployments).",
            mentalModel:
              "• Turning a messy monolith into **nano-services sharing one database** is like cutting one bowl of spaghetti into 12 separate bowls while keeping all the noodles tied together underneath the table — now every tug spills soup everywhere (**network failure + shared lock**)! ",
            whatItIs:
              "**4 Anti-Patterns & How to Spot Them Early:**\n1. **Anti-Pattern 1 — The Distributed Monolith**: Team A cannot deploy `order-service` on Tuesday unless Team B deploys `pricing-service` and Team C runs migrations simultaneously. Fix by adding strict API contracts, Tolerant Readers, and async events.\n2. **Anti-Pattern 2 — Shared Database Schema**: Five services query the same `users` table directly. One column rename crashes every consumer. Fix with Database-per-Service and public API/Kafka views.\n3. **Anti-Pattern 3 — Chatty Loops / Network N+1 Calls**: Checking out calls `getUser()` -> loops 20 cart items calling `getPrice(sku)` 20 times over REST! Fix with batch APIs (`/prices?skus=...`) or local Event-Carried read snapshots.\n4. **Anti-Pattern 4 — Nano-Services (Too Granular)**: Creating dedicated Kubernetes deployments just for `EmailFormatterService` or `ZipValidatorService`. Keep tiny utilities inside the owning service or a small stateless package.",
            whyItExists:
              "Over 60% of failed microservices migrations stall because teams split processes without fixing data ownership or synchronous coupling.",
            flowDiagram: {
              title: "Spotting a Distributed Monolith vs Healthy Microservices",
              subtitle: "4 key architectural smell checks before shipping your service map",
              steps: [
                {
                  step: 1,
                  icon: "🚨",
                  title: "Step 1: Check Release Independence & Database Ownership",
                  desc: "Ask: Can 1 service deploy cleanly alone with zero coordinated DB edits?"
                }
              ],
              branches: {
                condition: "Architectural Health Assessment",
                options: [
                  {
                    label: "Distributed Monolith (Anti-Pattern)",
                    color: "red",
                    badgeText: "✕ SHARED DB + LOCKSTEP DEPLOY",
                    description: "Slow deploys + network failures combined",
                    steps: [
                      {
                        step: "B1",
                        icon: "🕸️",
                        title: "Services Query Same DB & Call Each Other 10x in Loops",
                        desc: "One schema change breaks multiple unrelated teams"
                      }
                    ]
                  },
                  {
                    label: "Decoupled Microservices (Healthy)",
                    color: "green",
                    badgeText: "✓ PRIVATE DB + ASYNC CONTRACTS",
                    description: "Autonomous pipelines & batch/event reads",
                    steps: [
                      {
                        step: "H1",
                        icon: "🧩",
                        title: "Independent Releases + Coarse APIs / Kafka Events",
                        desc: "Each bounded context evolves internally without external locks"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "MERGE NANOSERVICES BACK TOGETHER WHENEVER DEPLOYED IN LOCKSTEP",
              terminalDesc: "Notice: modularity comes from clean boundaries — network hops are purely an operational deployment choice!"
            },
            comparisonTable: {
              title: "4 Microservices Anti-Patterns & Exact Fixes",
              headers: ["Anti-Pattern", "Symptom in Production", "Clean Fix"],
              rows: [
                ["**Distributed Monolith**", "Teams need weekly coordinated big release calls", "Backward-compatible schemas + async Kafka + Contract tests"],
                ["**Shared Database**", "Hidden cross-team SQL joins break migrations", "Private schemas/DBs + API Composition or CQRS views"],
                ["**Chatty N+1 RPCs**", "1 page click fires 40 internal HTTP requests", "Batch endpoints (`ids=...`), DataLoader, or ECST snapshots"],
                ["**Nano-Services**", "Tiny 1-method pods causing high pod RAM & network latency", "Merge tightly coupled nano-slices into cohesive Bounded Context"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Anti-Pattern (Chatty Network N+1 inside loop):\n// for (var item : cart.items()) { prices.add(pricingClient.getPrice(item.sku())); }\n\n// Clean Coarse-Grained Batch Call (1 roundtrip instead of 25!):\nList<String> skus = cart.items().stream().map(CartItem::sku).distinct().toList();\nMap<String, Money> batchPrices = pricingClient.getBatchPrices(new BatchPriceReq(skus));",
              explanation: "Replacing per-item remote calls inside `for` loops with single coarse-grained batch requests cuts latency and socket overhead dramatically."
            },
            tradeoffs:
              "• **When Merge Back?** Merging two tiny services that always change together back into one Bounded Context isn't failure — it simplifies deployments and deletes fragile network error paths.",
            followUpQuestions: [
              {
                "question": "How can an Entity Service anti-pattern (`OrderService` with pure CRUD getters/setters only) hurt design?",
                "answer": "Anemic CRUD entity services force business orchestration logic up into callers, making every feature touch 5 separate services! Keep domain logic and validations encapsulated cleanly inside the service owning that Bounded Context."
              },
              {
                "question": "How do you identify if your microservices accidentally collapsed into a Distributed Monolith?",
                "answer": "Red flags: deploying Service A always forces simultaneous coordinated deploys of Services B & C, services share identical Postgres schemas, or UI clicks cascade synchronous blocking RPC chains across 8 hops."
              }
            ],
            usedInProduction:
              "Segment and Istio engineering postmortems consolidating hundreds of premature nano-services back into right-sized Bounded Contexts.",
            relatedTopics: ["Bounded Contexts (DDD)", "Monolith vs Microservices", "Database-per-Service"]
          }
        }
      ]
    },
    {
      id: "design-principles",
      title: "12-Factor, Events & Coupling Rules",
      questions: [
        {
          id: "ms-arch-9",
          question: "What are the 12-Factor App Principles and why do they matter for Microservices?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "The **Twelve-Factor App** methodology is the blueprint for building cloud-ready containerized microservices that autoscale, restart, and deploy reliably on Kubernetes. Key rules: **1 Git repo per service**, **stateless processes** (store sessions/files in Redis/S3, never local disk), **externalized env config**, **treat DB/Kafka cleanly as attached backing services**, **fast startup + graceful shutdown**, and **stream logs to `stdout`**.",
            mentalModel:
              "• Imagine microservice pods as rental cars in a fleet rather than prized custom bikes (**Pets vs Cattle**):\n  - Any container can disappear in 1 second during autoscaling and a brand-new clone must boot cleanly using only environment config, saving zero files on its local hard drive!",
            whatItIs:
              "**Top 6 High-Impact 12-Factor Rules in Everyday Microservices:**\n1. **Rule 1 — Codebase & Explicit Dependencies (`I` & `II`)**: One Git repo/module produces **one** versioned immutable artifact declaring explicit `pom.xml`/`Dockerfile` dependencies (never assume system jars exist on the host VM!).\n2. **Rule 2 — Externalized Config (`III`)**: Keep URLs, timeouts, and secrets strictly outside the JAR in env vars / ConfigMaps / Vault (`Dev` == `Prod` code).\n3. **Rule 3 — Attached Backing Services (`IV`)**: Connect cleanly to Postgres, Redis, and Kafka over configurable network URLs so local Testcontainers vs AWS RDS swap seamlessly.\n4. **Rule 4 — Strict Build / Release / Run Separation (`V`)**: Never SSH into a production pod to edit config files or hot-patch classes!\n5. **Rule 5 — Stateless Processes (`VI` & `IX` Disposability)**:\n  - Never store HTTP sessions or uploaded images on container disk\n  - Start fast and shut down cleanly on `SIGTERM`.\n6. **Rule 6 — Logs as Event Streams (`XI`)**: Simply write structured JSON logs to `stdout` — let Kubernetes / Fluent Bit collect and ship them centrally.",
            whyItExists:
              "Apps storing files or user sessions on local container disk lose data immediately whenever Kubernetes reschedules or autoscales pods.",
            flowDiagram: {
              title: "How 12-Factor Principles Power Cloud-Native Autoscaling",
              subtitle: "Making microservice containers 100% disposable, stateless, and portable",
              steps: [
                {
                  step: 1,
                  icon: "📦",
                  title: "Step 1: Immutable Image Built Once in CI (Config Strictly External)",
                  desc: "Same Docker artifact moves unchanged from Dev -> Staging -> Prod"
                },
                {
                  step: 2,
                  icon: "⚡",
                  title: "Step 2: Container Keeps ZERO Local Sessions or Uploaded Files",
                  desc: "State lives exclusively in attached Redis, Postgres & S3 buckets",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "📜",
                  title: "Step 3: Logs Stream to stdout -> Graceful Shutdown Handles SIGTERM",
                  desc: "Pods start in seconds and disappear safely without dropping live calls"
                }
              ],
              terminalTitle: "NEVER STORE FILES ON POD LOCAL FILESYSTEM (`/tmp/uploads`)",
              terminalDesc: "Notice: Kubernetes pods are ephemeral — restarts wipe local container storage completely!"
            },
            comparisonTable: {
              title: "Legacy Stateful Server vs 12-Factor Microservice",
              headers: ["Concern", "Legacy VM / Pet App", "12-Factor Microservice"],
              rows: [
                ["Environment Config", "Multiple builds (`dev.war` vs `prod.war`)", "One build + external Env/ConfigMaps"],
                ["User Sessions & Files", "Tomcat JVM RAM / local `/var/uploads`", "External Redis Session + Object Storage (S3)"],
                ["Log Handling", "Writes rotating `.log` files to VM disk", "Streams single-line JSON directly to `stdout`"],
                ["Scaling Out", "Slow manual server cloning", "Instant Kubernetes HPA pod replication"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Cloud-Native Spring Boot 12-Factor Essentials (application.yml):\nspring:\n  datasource:\n    url: ${DB_URL}                # Factor IV: Backing service injected via URL!\n  session:\n    store-type: redis             # Factor VI: Stateless process — zero sticky session memory!\nserver:\n  shutdown: graceful              # Factor IX: Disposability — drain active calls on SIGTERM!\nlogging:\n  structured:\n    format:\n      console: ecs                # Factor XI: Stream structured JSON straight to stdout!",
              explanation: "Connecting databases by env URLs, externalizing sessions into Redis, logging to `stdout`, and shutting down gracefully make pods 100% cloud-ready."
            },
            tradeoffs:
              "• Beyond the original 12 factors, modern cloud standards (**15-Factor Apps**) emphasize explicit **API-First contracts**, **Telemetry/Tracing observability**, and **Zero-Trust Auth** as essential extras.",
            followUpQuestions: [
              {
                "question": "Why does Factor XI tell apps to log to `stdout` instead of rotating log files on disk inside Kubernetes?",
                "answer": "Managing rotating files consumes container disk space (`ephemeral-storage` evictions!). Writing JSON lines directly to `stdout` lets Kubernetes node agents (`Fluent Bit` / `Promtail`) stream logs centrally even right before a crashed container vanishes!"
              },
              {
                "question": "Which 12-Factor principle breaks fastest when migrating legacy JVM apps straight into Kubernetes?",
                "answer": "Factor 6 (**Stateless Processes**): keeping local HTTP sessions (`HttpSession` in RAM) or temp files on pod disks breaks horizontal autoscaling & pod restarts until offloaded cleanly into Redis and S3!"
              }
            ],
            usedInProduction:
              "Heroku, Cloud Foundry, AWS ECS/EKS, and every modern Kubernetes microservice reference architecture.",
            relatedTopics: ["Externalized Config & Secrets", "Zero-Downtime & Graceful Shutdown", "API Gateway & BFF"]
          }
        },
        {
          id: "ms-arch-10",
          question: "Explain Smart Endpoints and Dumb Pipes vs an Enterprise Service Bus (ESB)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**Smart Endpoints and Dumb Pipes** is a founding rule of microservices: **business logic and choreography belong inside your microservices (`Endpoints`)**, while the network/message broker between them (`Pipes` — REST HTTP, gRPC, Apache Kafka) should stay **simple and purely transport data** without heavy transformation or routing rules! Older SOA systems put complex XML scripts and branching logic inside central **Enterprise Service Buses (ESBs)**, turning the bus into a giant bottleneck and single point of failure.",
            mentalModel:
              "• **ESB (Smart Pipe)**: A postal truck driver opening every parcel on the highway to translate French into English, check bank limits, and re-pack boxes before driving (**huge traffic jam + hard to debug**).\n• **Smart Endpoints & Dumb Pipes (Microservices)**: Plain fast highway trucks (**Kafka / HTTP / Envoy**) simply moving sealed envelopes unchanged cleanly from smart Service A to smart Service B!",
            whatItIs:
              "**How Both Models Work:**\n1. **Legacy ESB Model (Anti-Pattern in Microservices)**:\n   - Services emit messy raw messages onto a heavyweight ESB (`Mule / BizTalk / WSO2`).\n   - Middleware developers maintain massive XML mapping scripts and business conditionals inside the shared bus.\n   - Any change risks breaking unrelated teams via the central ESB bottleneck.\n2. **Microservices Model (Smart Endpoints, Dumb Pipes)**:\n   - **Dumb Pipes (`Kafka`, `HTTP`, `gRPC`)**: Only deliver bytes reliably (`at-least-once` / partitioned routing) with zero domain logic.\n   - **Smart Endpoints (`order-service`, `payment-service`)**: Own all domain validations, DTO mappings, and state transitions cleanly in testable Java code owned by that service team!",
            whyItExists:
              "Putting business rules inside API Gateways or Kafka Connect scripts splits domain logic across two codebases and prevents independent testing and deploys.",
            flowDiagram: {
              title: "Enterprise Service Bus (ESB) vs Microservices Dumb Pipes",
              subtitle: "Keep business logic inside services; keep transport pipes fast and simple",
              steps: [
                {
                  step: 1,
                  icon: "🏛️",
                  title: "Step 1: Compare Where Business Decisions Live",
                  desc: "Central Shared Middleware vs Domain-Owned Microservices"
                }
              ],
              branches: {
                condition: "Where Does Workflow & Validation Logic Live?",
                options: [
                  {
                    label: "Heavy Central ESB (Smart Pipe)",
                    color: "red",
                    badgeText: "✕ BOTTLENECK + SHARED BUS PAIN",
                    description: "XML routing & business rules inside bus",
                    steps: [
                      {
                        step: "E1",
                        icon: "🐌",
                        title: "Central ESB Team Becomes Deployment Bottleneck",
                        desc: "Business logic scattered across middleware scripts & apps"
                      }
                    ]
                  },
                  {
                    label: "Smart Endpoints + Dumb Pipes",
                    color: "green",
                    badgeText: "✓ CLEAN & AUTONOMOUS",
                    description: "Kafka/HTTP transfers bytes; services hold logic",
                    steps: [
                      {
                        step: "M1",
                        icon: "⚡",
                        title: "Fast Transport Pipe Connects Self-Contained Services",
                        desc: "Every business rule lives in clean versioned, unit-tested Java code!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "KEEP BUSINESS IF/ELSE OUT OF API GATEWAYS & KAFKA CONNECTORS",
              terminalDesc: "Gateways handle cross-cutting routing/auth/rate-limits only — never calculate discounts or invoice rules inside Gateway filters!"
            },
            comparisonTable: {
              title: "ESB / Smart Pipes vs Smart Endpoints / Dumb Pipes",
              headers: ["Aspect", "Traditional SOA / ESB", "Microservices (Smart Endpoints, Dumb Pipes)"],
              rows: [
                ["Where Business Rules Live", "Split between apps and central ESB XML flows", "100% inside the owning microservice"],
                ["Transport Layer Role", "Transforms payloads, orchestrates DB lookups & business branches", "Pure routing / pub-sub message delivery (HTTP, gRPC, Kafka)"],
                ["Testing & Debugging", "Requires running proprietary ESB runtime locally", "Standard JUnit + Testcontainers per service"],
                ["Team Agility", "Central ESB middleware team slows all releases", "Every product team ships independently anytime"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Smart Endpoint: `OrderService` validates & enforces rules itself (never push this logic into API Gateway!):\n@Service\npublic class OrderDomainService {\n    public Order placeOrder(OrderRequest req, CustomerTier tier) {\n        if (req.items().isEmpty()) throw new InvalidOrderException(\"Cart cannot be empty\");\n        Money total = discountEngine.applyTierDiscount(req.items(), tier); // Smart domain logic stays HERE!\n        return Order.createPending(req.customerId(), total);\n    }\n}",
              explanation: "Domain validations, pricing calculations, and state checks belong inside tested microservices while Gateways and Kafka stay fast and dumb."
            },
            tradeoffs:
              "• **Saga Orchestrator Exception**: Running a dedicated **Saga Orchestrator** (`Temporal` or `OrderSagaOrchestrator`) for an Orders checkout flow is NOT a global ESB — because that orchestrator belongs solely to one team and domain (**Checkout**), NOT shared by all 20 company teams!",
            followUpQuestions: [
              {
                "question": "How is a BFF (Backend-for-Frontend) or GraphQL Gateway allowed if pipes should be dumb?",
                "answer": "A BFF does lightweight **presentation formatting and aggregation** for a specific mobile/web UI team — it must NEVER own authoritative pricing, fraud checks, inventory locks, or core business state transitions!"
              },
              {
                "question": "What operational failure made old SOAP ESB enterprise deployments notorious compared to modern Kafka + gRPC?",
                "answer": "ESBs centralized complex business transformations inside a monolithic proprietary middleware broker—creating a single point of contention where changing 1 routing XSLT risked breaking 40 unrelated enterprise consumers."
              }
            ],
            usedInProduction:
              "Martin Fowler & James Lewis founding Microservices architecture rule across Netflix, Amazon, and modern Kafka platforms.",
            relatedTopics: ["Bounded Contexts (DDD)", "API Gateway & BFF", "Saga Orchestration"]
          }
        },
        {
          id: "ms-arch-11",
          question: "Domain Events vs Integration Events — how do services publish events without leaking internal DB models?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**Domain Events** happen *inside* one bounded microservice (`OrderItemAdded`, handled in-process via Spring `ApplicationEventPublisher` to trigger internal audit or validation hooks). **Integration Events** cross the network over Kafka (`OrderConfirmedV1`) for **other microservices** — strictly decoupled from private JPA `@Entity` classes and versioned carefully so internal refactoring never breaks external listeners!",
            mentalModel:
              "• **Domain Event**: Internal kitchen conversation inside the bakery (Oven ready -> Decorator starts icing).\n• **Integration Event**: Clean official receipt handed out at the front counter (**OrderReadyForDeliveryV1**) — customers never see internal kitchen shorthand or raw ingredient IDs!",
            whatItIs:
              "**4-Step Pattern Separating Internal Domain Events From Public Integration Events:**\n1. **Step 1 — Keep JPA Entities & Internal Domain Logic Private**: Inside `Order`, raise fine-grained in-process `DomainEvent`s cleanly via Spring's `ApplicationEventPublisher` or DDD `AbstractAggregateRoot`.\n2. **Step 2 — Map Explicitly to a Clean Integration Contract**: Inside your `@Transactional` service + Outbox boundary, translate only stable public fields into a versioned `OrderConfirmedIntegrationEvent` DTO.\n3. **Step 3 — Publish via Transactional Outbox to Kafka**: Save the public integration JSON inside `outbox_events` so Debezium/Relay delivers it reliably.\n4. **Step 4 — Refactor Internal Models Freely**: Now you can split an internal `@Entity` table cleanly without changing external Kafka event payloads!",
            whyItExists:
              "Publishing raw Hibernate `@Entity` classes straight to Kafka locks external microservices tightly onto your internal database column names forever.",
            flowDiagram: {
              title: "Translating Private Domain Events Into Public Integration Events",
              subtitle: "Keeping internal JPA database schemas free to refactor safely",
              steps: [
                {
                  step: 1,
                  icon: "🏠",
                  title: "Step 1: Internal Aggregate Emits Private Domain Events (In-Process)",
                  desc: "Spring ApplicationEventPublisher triggers local hooks inside same JVM"
                },
                {
                  step: 2,
                  icon: "🔄",
                  title: "Step 2: Explicit Mapper Builds Clean Integration Event DTO (Outbox)",
                  desc: "Hides internal columns, foreign keys & draft flags inside same @Transactional",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "📡",
                  title: "Step 3: Published Over Kafka (`orders.integration.v1`)",
                  desc: "External microservices subscribe stably across internal refactors!"
                }
              ],
              terminalTitle: "NEVER SERIALIZE RAW HIBERNATE @ENTITY CLASSES DIRECTLY TO KAFKA!",
              terminalDesc: "Notice: raw @Entity serialization also causes LazyInitializationException and accidental password/PII leaks!"
            },
            comparisonTable: {
              title: "Domain Events vs Integration Events",
              headers: ["Attribute", "Domain Event", "Integration Event"],
              rows: [
                ["Scope", "**Internal** (inside 1 microservice / Bounded Context)", "**External** (crosses service & team boundaries over Kafka)"],
                ["Delivery Channel", "In-memory (`ApplicationEventPublisher` / Mediator)", "Message Broker (Kafka / RabbitMQ via Outbox)"],
                ["Schema Rules", "Private — rename freely any sprint!", "**Public Contract** — strict backward compatibility + versioning"],
                ["Timing", "Synchronous inside same transaction OR `@TransactionalEventListener`", "Asynchronous & eventual consistency via Outbox"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Internal Domain Event (stays private inside Order Service):\nrecord OrderPaidInternalDomainEvent(OrderEntity entity, PaymentAudit audit) {}\n\n// 2. Explicit Mapper translates to stable public Integration Event saved in Outbox:\npublic record OrderConfirmedIntegrationEvent(\n    UUID eventId, int schemaVersion, UUID orderId, UUID customerId, BigDecimal totalAmount\n) {\n    public static OrderConfirmedIntegrationEvent from(OrderEntity order) {\n        return new OrderConfirmedIntegrationEvent(\n            UUID.randomUUID(), 1, order.getId(), order.getCustomerId(), order.getTotal()\n        );\n    }\n}",
              explanation: "Separating internal domain objects from public integration contracts protects every downstream consumer from internal DB refactoring."
            },
            tradeoffs:
              "• Writing explicit mapper DTOs adds a small mapping step per published topic — that small boilerplate pays huge dividends every time a team reorganizes internal tables.",
            followUpQuestions: [
              {
                "question": "What happens if you use `@EventListener` instead of `@TransactionalEventListener(phase = AFTER_COMMIT)` when sending emails on DB updates?",
                "answer": "Regular `@EventListener` runs *before* the DB transaction commits! If Postgres throws a unique-constraint failure 1ms later and rolls back, you already sent a false confirmation email. Always use **`AFTER_COMMIT`** or write to a **Transactional Outbox** table!"
              },
              {
                "question": "Why wrap Integration Events cleanly with schema versions (`OrderPlacedV2`) and an Anti-Corruption Layer?",
                "answer": "Publishing internal Hibernate entity table dumps straight onto Kafka exposes internal schema refactors globally; lean stable Integration Events insulate downstream analytics & fulfillment consumers forever."
              }
            ],
            usedInProduction:
              "Microsoft Cloud-Native Microservices DDD reference architecture, Axon, and Spring Modulith (`@ApplicationModuleListener`).",
            relatedTopics: ["Transactional Outbox Pattern", "Bounded Contexts (DDD)", "Schema Evolution"]
          }
        },
        {
          id: "ms-arch-12",
          question: "Shared Libraries vs Code Duplication across Microservices — when do shared JARs hurt teams?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "A **little small duplication between microservices is far healthier than sharing one giant business-domain JAR (`common-models.jar`)**! Only extract truly stable, zero-business-logic infrastructure libraries (logging formatter, JWT helper, OpenTelemetry filter). Sharing mutable domain DTOs or Hibernate `@Entity` classes across 10 repos forces **lockstep deploys** and creates a Distributed Monolith!",
            mentalModel:
              "• Sharing a common **fire extinguisher or power outlet spec** (infra logging/auth SDK) makes buildings safer.\n• Sharing **one master floorplan blueprint across 10 independent homeowners (`common-domain.jar`)** means changing a kitchen closet forces everyone to tear down walls simultaneously!",
            whatItIs:
              "**3 Clear Rules on When to Share vs Duplicate Code:**\n1. **Step 1 — NEVER Share Business Entities or Changing Domain Logic**: Never put `@Entity`, tax rules, or shared Kafka domain POJOs across 10 services inside one mutable Maven dependency — every minor field tweak requires re-building and coordinating 10 microservices!\n2. **Step 2 — Share ONLY Stable Infrastructure Cross-Cutting Starters**: Extract narrow technical starters (**OpenTelemetry filter**, **Structured JSON Logger**, **Spring Security JWT Resource Server config**) versioned cleanly with SemVer (`1.2.0`) so teams upgrade on their own schedule.\n3. **Step 3 — Generate Clients From API Specs Instead (`OpenAPI / .proto`)**: If callers need DTO classes for `payment-service`, auto-generate thin client DTOs from **`.proto` / OpenAPI specs** cleanly (plus Tolerant Reader) instead of leaking internal classes.",
            whyItExists:
              "Developers trained strictly in DRY (`Don't Repeat Yourself` within a single app) try applying DRY across independent microservices — turning decoupled teams into coordinated lockstep release trains.",
            flowDiagram: {
              title: "When to Share a Library vs Accept Clean Decoupled Duplication",
              subtitle: "Keep Domain Models independent per service; share only stable platform utilities",
              steps: [
                {
                  step: 1,
                  icon: "🤔",
                  title: "Step 1: Inspect What Teams Want to Share Across Services",
                  desc: "Check if it holds volatile business rules or stable technical plumbing"
                }
              ],
              branches: {
                condition: "What Kind of Code Is Being Shared?",
                options: [
                  {
                    label: "Domain Entities / Tax Rules (`common-domain.jar`)",
                    color: "red",
                    badgeText: "✕ COUPLES ALL TEAMS TOGETHER",
                    description: "Don't share! Causes lockstep JAR upgrades",
                    steps: [
                      {
                        step: "D1",
                        icon: "⛓️",
                        title: "Changes in 1 Team Break 10 Builds Simultaneously",
                        desc: "Duplicate small DTO views locally per service instead!"
                      }
                    ]
                  },
                  {
                    label: "Technical Platform Starter (OTel / Auth / Error DTO)",
                    color: "green",
                    badgeText: "✓ VERSIONED INFRA STARTER",
                    description: "Rarely changes; SemVer releases allow gradual adoption",
                    steps: [
                      {
                        step: "I1",
                        icon: "📦",
                        title: "Teams Adopt New Starter Versions Independently",
                        desc: "Standardizes telemetry, security headers & RFC 7807 format"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "PREFER DUPLICATION OVER THE WRONG ABSTRACTION ACROSS SERVICES",
              terminalDesc: "Share specifications (OpenAPI / Protobuf / AsyncAPI), NOT mutable internal domain JARs!"
            },
            comparisonTable: {
              title: "What to Share vs Duplicate Across Microservices",
              headers: ["Artifact Type", "Share via Library?", "Reasoning"],
              rows: [
                ["JPA `@Entity` / DB Models", "**NEVER**", "Couples private databases directly across services!"],
                ["Business Calculation Rules (`DiscountUtils`)", "**NEVER**", "Different Bounded Contexts evolve rules separately — keep inside owning service!"],
                ["Client Integration DTOs", "**Generate from OpenAPI / `.proto`**", "Clean contract without forcing internal Spring JAR leaks"],
                ["Platform Infra (`company-telemetry-starter`)", "**YES** (SemVer + thin!)", "Consistent JWT/OTel/JSON logging with independent upgrades"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Good: Order Service defines ONLY the exact thin customer fields it needs locally!\n@JsonIgnoreProperties(ignoreUnknown = true)\npublic record CustomerNameView(UUID id, String displayName) {} // Intentionally NOT importing a 40-field User JAR!\n\n// Good: Shared purely technical platform starter (versioned independently):\n// implementation(\"com.myorg.platform:spring-observability-starter:2.1.0\")",
              explanation: "Defining thin local record views (`CustomerNameView`) decouples `order-service` completely from internal upgrades inside `user-service`."
            },
            tradeoffs:
              "• **Polyglot Limitation**: Even a shared Java JAR only helps Spring Boot services — any Go, Python, or Node microservice can't import Maven JARs anyway, which is why **Envoy sidecars** and **OpenAPI/.proto specs** scale better!",
            followUpQuestions: [
              {
                "question": "How do companies keep HTTP timeouts, logging fields, and JWT rules consistent across 50 services without sharing bloated JARs?",
                "answer": "Keep shared platform starters **small and decoupled**, publish template GitHub starter repos (`service template`), enforce standards automatically with **ArchUnit / CI linters**, and push networking rules (timeouts, retries, mTLS) cleanly down into a **Service Mesh**!"
              },
              {
                "question": "How do you avoid Shared Common DTO Jar Hell cleanly across 20 teams?",
                "answer": "Keep shared code strictly limited to stateless pure utilities (`tracing SDKs, OpenTelemetry, standard logging`); share cross-service API payloads purely via schema contracts (**OpenAPI / Protobuf / AsyncAPI**), generating DTOs independently per repo!"
              }
            ],
            usedInProduction:
              "Sam Newman (Building Microservices) core rule: share technical plumbing lightly, never share bounded-context domain models.",
            relatedTopics: ["Bounded Contexts (DDD)", "Anti-Patterns", "Schema Evolution"]
          }
        }
      ]
    }
  ]
};
