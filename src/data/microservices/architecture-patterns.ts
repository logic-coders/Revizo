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
              "Start with a **Modular Monolith** when your team is small or requirements are changing—you get simple transactions and one deployment. Move to **Microservices** only when multiple teams need independent releases, separate scaling, and crash isolation.",
            mentalModel:
              "Think of three ways to house a growing company:\n• **Classic Monolith**: One giant open-plan room where everyone shares every desk—cheap to build at first, but hard to renovate without bumping into everyone else.\n• **Modular Monolith**: An apartment building with separate locked suites sharing one foundation. Teams stay out of each other's space, yet share one database and one deployment.\n• **Microservices**: Separate houses across a city. Any house can rebuild independently, but sending packages between them requires roads, addresses, and delivery retries.",
            whatItIs:
              "Compare the three architectures by how they handle code boundaries, data, and deployment:\n\n1. **Classic Monolith**: All features live in one codebase and share one database freely. Any class can query any table, which is fast early on but turns into tangled spaghetti as the codebase grows.\n2. **Modular Monolith (Best Default Start)**: Runs inside a single deployable artifact and database, but splits code into strict business modules (`orders`, `billing`, `inventory`). Each module owns its own tables and communicates only through clean public Java interfaces.\n3. **Microservices**: Separates each business domain into an independent process with its own database and release pipeline. Services talk over the network using REST, gRPC, or Kafka.\n\n**Concrete Example:** When an Order is placed in a Modular Monolith, `OrderService` calls `PaymentService.charge()` in memory inside one `@Transactional` block—if payment fails, the order rolls back automatically. In Microservices, `OrderService` must commit locally first and coordinate payment over the network using retries or a Saga.\n\n**4 Questions to Ask Before Moving to Microservices:**\n• Do 3 or more autonomous teams keep blocking each other's pull requests and release schedules?\n• Does one hot feature (like Search) need 20 pods while Billing only needs 2?\n• Do you need crash isolation so a memory leak in Analytics never takes down Checkout?\n• Do you already have automated CI/CD, centralized logging, and distributed tracing in place?",
            whyItExists:
              "Choosing microservices too early burdens a small team with network failures, distributed transactions, and heavy DevOps overhead. Staying in an unstructured monolith as the company grows slows every team down with merge conflicts and risky all-in-one deployments.",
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
              "• **Advantages of Modular Monolith**: Zero network latency between modules, simple ACID rollbacks, and easy refactoring while domain boundaries are still settling.\n• **Limitations**: Every module scales together in one process and shares one runtime (a memory leak in one module affects the whole app).\n• **Microservices Trap to Avoid**: Never build a **Distributed Monolith**—separate containers that share one database or must deploy together in lockstep give you the pain of both worlds with none of the benefits.",
            followUpQuestions: [
              {
                "question": "What is Conway's Law and why does it matter for microservices?",
                "answer": "Conway's Law states that software architecture mirrors how your engineering teams communicate. If two features are owned by the same 5-person team and always change together, splitting them into two microservices only creates extra network hops and coordination pain."
              },
              {
                "question": "How do you know it is finally time to extract a module out of a Modular Monolith?",
                "answer": "Extract a module only when you hit a clear trigger: an independent team wants its own release schedule, one hot module needs 10x more CPU or memory than the rest of the app, or you need a different runtime or database technology for that domain."
              }
            ],
            usedInProduction:
              "• Shopify scales massively with a well-structured Modular Monolith.\n• Amazon, Uber, and Netflix run hundreds of microservices for independent team speed.",
            importantTakeaways: [
              "Default to a Modular Monolith first; extracting a clean module into a microservice later is straightforward.",
              "Microservices solve team-scaling and independent deployment bottlenecks—not messy code structure.",
              "Never build a Distributed Monolith where separate containers share one database or deploy in lockstep."
            ],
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
              "Split a monolith around **business capabilities (Bounded Contexts)** using Domain-Driven Design, not around technical layers or single database tables. Each service should own complete workflows and the private data that changes together for one team.",
            mentalModel:
              "Notice how the word **Customer** means something different to each department in a company:\n• To **Shipping**, a customer is a recipient name and street address.\n• To **Billing**, a customer is a tax ID and payment method.\nInstead of forcing one giant `Customer` service that every team fights over, each **Bounded Context** keeps its own small, focused model containing only the fields it actually uses.",
            whatItIs:
              "A **Bounded Context** is an explicit boundary around a business area (like Orders, Inventory, or Shipping) where terms, rules, and data models have one clear meaning. Follow these steps to find healthy boundaries:\n\n1. **Map Business Workflows (Event Storming)**: List key business events from start to finish, such as `OrderPlaced`, `PaymentCharged`, and `PackageShipped`.\n2. **Group Capabilities That Change Together**: Combine features, rules, and data edited by the same team into one context (`Orders`, `Payments`, `Inventory`).\n3. **Enforce Private Data Ownership**: Give only one service write access to each piece of state. For example, `InventoryService` owns stock counts, and `OrderService` never updates inventory tables directly.\n4. **Spot Chatty Calls Early**: If two candidate services call each other back and forth 5 to 10 times to finish one request, their boundary is in the wrong place—merge them back together.\n5. **Connect Contexts With Slim Contracts**: Exchange only minimal IDs or asynchronous Kafka events so internal table renames never break other teams.\n\n**Avoid Two Classic Mistakes:**\n• **Nano-services**: Splitting `OrderController`, `OrderValidator`, and `OrderRepository` into separate deployments adds pure network latency.\n• **Mega-entity services**: Creating one central `UserService` or `OrderDataService` that 15 other teams depend on creates a permanent bottleneck.",
            whyItExists:
              "Splitting services by technical layers or individual tables forces one user action to bounce across ten network calls. Getting service boundaries wrong is the fastest way to turn a migration into a slow, tightly coupled Distributed Monolith.",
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
              "• **Advantage**: Teams own end-to-end features and deploy independently without coordinating database schema changes across groups.\n• **Cost of Duplication vs Coupling**: Storing a copy of `customerName` inside both `Customer` and `Order` adds slight data duplication, which is intentionally healthier than calling `CustomerService` on every order page render.",
            followUpQuestions: [
              {
                "question": "How big should a microservice be? Is there a lines-of-code rule?",
                "answer": "Forget lines of code—size by **team ownership**. A good rule is that one small two-pizza team (5–8 developers) should comfortably understand, deploy, and run 1 to 3 cohesive services on call."
              },
              {
                "question": "Why can the same entity name (`Customer` or `Order`) have different models across Bounded Contexts?",
                "answer": "In **Sales**, an `Order` tracks cart items and promo discounts; in **Fulfillment**, an `Order` tracks box weight and carrier tracking; in **Billing**, it is a tax invoice ledger. Keeping slim, context-specific models prevents cross-team schema coupling."
              }
            ],
            usedInProduction:
              "Amazon two-pizza team domain ownership, Uber domain-oriented microservice architecture (DOMA), and Spring Modulith boundaries.",
            importantTakeaways: [
              "Decompose by business capabilities (Bounded Contexts), never by technical layers like Controller, Logic, or DB.",
              "Let each Bounded Context own its private data and keep only the fields it actually uses.",
              "If two candidate services require chatty synchronous round-trips on every request, merge them back together."
            ],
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
              "The **Strangler Fig Pattern** migrates a monolith incrementally by extracting **one feature at a time** into a new microservice behind an API Gateway. Live traffic shifts gradually (`5%` to `100%`) to the new service while the monolith safely serves everything else.",
            mentalModel:
              "Think of renovating a busy airport terminal without canceling flights. You build one brand-new Gate B next door, send 10% of passengers through it to verify baggage and security, and gradually move 100% of flights over before tearing down old Gate A.",
            whatItIs:
              "Named after strangler fig vines that grow around a host tree until they can stand alone, this pattern replaces a monolith slice by slice:\n\n1. **Place an API Gateway in Front**: Route 100% of external traffic through one edge proxy (`Spring Cloud Gateway`, `NGINX`, or `Envoy`). Clients keep calling the exact same URLs.\n2. **Pick an Edge Feature First**: Start with a low-risk capability that has few dependencies—such as `Notifications` or `Product Search`—rather than deeply tangled `Checkout` logic.\n3. **Add an Anti-Corruption Layer (ACL)**: An ACL is a small adapter at the border of your new service that translates messy legacy codes or XML into clean domain models so old debt never leaks in.\n4. **Sync Data & Shift Canary Traffic**: Stream legacy table updates to the new database with Change Data Capture (`Debezium`), verify shadow responses, then shift Gateway weights (`5% -> 25% -> 100%`).\n5. **Retire Old Monolith Code**: After running cleanly at 100% over a soak period, delete the dead module from the monolith.",
            whyItExists:
              "Big-bang rewrites almost always run over budget, freeze new product features for a year or more, and break hidden legacy edge cases on launch day. Incremental migration delivers value in weeks with instant rollback safety.",
            internalWorking:
              "During the overlap window, avoid having both applications write directly to two separate databases at once (dual-writes). Keep one authoritative writer for that domain slice, stream commits asynchronously via Debezium reading the database write-ahead log (WAL), and validate new-service responses with dark/shadow reads before shifting write traffic.",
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
              "• **Advantages**: Ships business value in weeks, allows continuous feature delivery, and provides instant rollback by resetting Gateway weights back to `0%`.\n• **Temporary Data-Sync Complexity**: Running both systems side by side temporarily adds data-sync overhead (prefer Debezium CDC over fragile dual-writes) until the monolith slice is deleted.",
            followUpQuestions: [
              {
                "question": "What is an Anti-Corruption Layer (ACL) during Strangler Fig migration?",
                "answer": "An ACL is a small adapter layer sitting at the border of your new microservice. It translates cryptic legacy codes (like status `02` or legacy XML payloads) into clean domain objects so old technical debt never leaks inside the new service."
              },
              {
                "question": "How do you sync database writes smoothly while both the Legacy Monolith and new Strangler Service stay active?",
                "answer": "Keep writes routed through one authoritative owner instead of dual-writing from application code. Stream changes from the legacy database via **Debezium CDC** into the new service's database, validate parity with shadow traffic replay, and flip writes only once the new service is verified at 100%."
              }
            ],
            usedInProduction:
              "Amazon migrating off its early C++/Obidos monolith, SoundCloud, and banks modernizing core payment engines cleanly.",
            importantTakeaways: [
              "Replace a monolith one thin vertical slice at a time behind an API Gateway instead of doing a big-bang rewrite.",
              "Use an Anti-Corruption Layer (ACL) to keep legacy schemas and status codes out of your new service.",
              "Use Change Data Capture (Debezium) and Gateway Canary weights for safe sync and instant rollback."
            ],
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
              "Splitting code across servers does not automatically create good architecture. The four biggest anti-patterns are the **Distributed Monolith** (services forced to deploy together), **Shared Database**, **Chatty N+1 RPCs**, and overly tiny **Nano-services**.",
            mentalModel:
              "Cutting one bowl of spaghetti into twelve separate bowls while keeping all the noodles tied together underneath the table does not give you twelve independent meals—every tug on one bowl still spills soup across the whole table.",
            whatItIs:
              "Watch for these four microservice anti-patterns early and apply their clean fixes:\n\n1. **Distributed Monolith**: Services run in separate containers, yet Team A cannot deploy `order-service` unless Team B deploys `pricing-service` at the same time. Fix this with versioned API contracts, Tolerant Readers, and asynchronous events.\n2. **Shared Database Schema**: Five services read and write the same `users` table directly. One column rename breaks unrelated teams, and one heavy report query starves checkout connection pools. Fix this with Database-per-Service and public APIs or Kafka projections.\n3. **Chatty N+1 Network Loops**: Checkout calls `getUser()`, then loops over 25 cart items calling `getPrice(sku)` 25 separate times over HTTP. Fix this with a single batch endpoint (`/prices?skus=...`) or local event-synced snapshots.\n4. **Nano-Services**: Creating dedicated Kubernetes deployments for a 40-line `EmailFormatter` or `ZipValidator`. Merge tiny utilities back into the owning Bounded Context or a stateless library.",
            whyItExists:
              "Over 60% of stalled microservice migrations fail because teams split processes across a network without fixing data ownership or synchronous coupling, making systems slower and harder to debug.",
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
              "• **When to Merge Services Back**: Merging two tiny services that always change together back into one Bounded Context is not failure—it simplifies deployments, reduces cloud costs, and removes fragile network error paths.",
            followUpQuestions: [
              {
                "question": "How can an Entity Service anti-pattern (`OrderService` with pure CRUD getters/setters only) hurt design?",
                "answer": "Anemic CRUD entity services force business orchestration logic up into callers, making every feature touch 5 separate services. Keep domain logic and validations encapsulated inside the service that owns that Bounded Context."
              },
              {
                "question": "How do you identify if your microservices accidentally collapsed into a Distributed Monolith?",
                "answer": "Three clear red flags: deploying Service A forces simultaneous coordinated deploys of Services B and C, multiple services share the same Postgres tables, or one UI click triggers synchronous blocking RPC chains across 8 hops."
              }
            ],
            usedInProduction:
              "Segment and Istio engineering postmortems consolidating hundreds of premature nano-services back into right-sized Bounded Contexts.",
            importantTakeaways: [
              "Deployment independence is the litmus test: one team should deploy safely without coordinating with other teams.",
              "Replace chatty per-item network loops with coarse batch APIs or asynchronous event snapshots.",
              "Modularity comes from clean domain boundaries—never from adding unnecessary network hops."
            ],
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
              "The **12-Factor App** methodology is a blueprint for building cloud-ready microservices that start fast, scale horizontally, and survive restarts cleanly. Its core rules are **stateless processes**, **externalized config**, **attached backing services**, and **streaming logs to `stdout`**.",
            mentalModel:
              "Treat microservice containers like identical rental cars in a fleet rather than prized custom bikes. Any pod can disappear in a second during autoscaling, and a fresh replacement must boot using only environment variables without relying on files stored on a local hard drive.",
            whatItIs:
              "Here are the six highest-impact 12-Factor rules for everyday microservices:\n\n1. **Codebase & Explicit Dependencies (Factors I & II)**: One repository builds one immutable versioned artifact declaring all dependencies explicitly in `pom.xml` or `Dockerfile`, never assuming libraries exist on the host VM.\n2. **Externalized Config (Factor III)**: Keep URLs, timeouts, and secrets outside the JAR in environment variables, ConfigMaps, or Vault so the exact same build runs in Dev, Staging, and Prod.\n3. **Attached Backing Services (Factor IV)**: Connect to Postgres, Redis, and Kafka through configurable network URLs so local Testcontainers and cloud RDS swap seamlessly.\n4. **Strict Build / Release / Run Separation (Factor V)**: Never SSH into a production container to edit config files or hot-patch code.\n5. **Stateless Processes & Disposability (Factors VI & IX)**: Never store HTTP sessions or uploaded files on local container disk—use Redis and S3 instead. Boot fast and drain in-flight requests cleanly on `SIGTERM`.\n6. **Logs as Event Streams (Factor XI)**: Write structured single-line JSON logs directly to `stdout` and let Kubernetes agents (`Fluent Bit`) collect and ship them centrally.",
            whyItExists:
              "Kubernetes pods are ephemeral and scale up or down continuously. Applications that store user sessions in local memory, write files to container disk, or bake environment config into builds lose data and fail during restarts.",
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
              "• **Advantages**: Effortless horizontal scaling, identical Dev/Prod container artifacts, and zero lost state during pod restarts.\n• **Modern Extensions (15-Factor)**: Beyond the original 12 factors, modern cloud teams also standardize **API-First contracts**, **OpenTelemetry distributed tracing**, and **Zero-Trust authentication**.",
            followUpQuestions: [
              {
                "question": "Why does Factor XI tell apps to log to `stdout` instead of rotating log files on disk inside Kubernetes?",
                "answer": "Rotating log files consumes container disk space and can trigger pod evictions. Writing single-line JSON directly to `stdout` lets Kubernetes node agents (`Fluent Bit` or `Promtail`) stream logs centrally even right before a crashed container disappears."
              },
              {
                "question": "Which 12-Factor principle breaks fastest when migrating legacy JVM apps straight into Kubernetes?",
                "answer": "Factor VI (**Stateless Processes**): keeping local `HttpSession` state in JVM memory or temp files on pod disk breaks horizontal autoscaling and rolling restarts until moved into Redis and S3."
              }
            ],
            usedInProduction:
              "Heroku, Cloud Foundry, AWS ECS/EKS, and every modern Kubernetes microservice reference architecture.",
            importantTakeaways: [
              "Keep containers stateless: store sessions in Redis and uploads in object storage (S3), never on pod disk.",
              "Build one immutable artifact once and inject all environment settings via external config.",
              "Stream JSON logs to stdout and enable graceful shutdown on SIGTERM for zero-downtime deploys."
            ],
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
              "**Smart Endpoints and Dumb Pipes** means business rules and validation belong inside your microservices, while the network and message broker (`HTTP`, `gRPC`, `Kafka`) should simply move messages reliably without transforming data or running workflow logic.",
            mentalModel:
              "An **Enterprise Service Bus (ESB)** is like a postal truck driver who opens every parcel on the highway to translate addresses, check bank limits, and repack boxes before driving on—creating huge traffic jams. **Dumb Pipes** are fast highway trucks (`Kafka`, `HTTP`) moving sealed packages untouched from one smart warehouse (`Service A`) to another (`Service B`).",
            whatItIs:
              "Compare where business decisions and data transformations live in both architectures:\n\n1. **Legacy ESB Model (Smart Pipe)**: Services push raw messages onto a heavyweight central bus (`Mule`, `BizTalk`, `WSO2`). Middleware developers maintain complex XML mapping scripts and business conditionals inside the shared bus, turning it into a release bottleneck where one tweak risks breaking unrelated teams.\n2. **Microservices Model (Smart Endpoints, Dumb Pipes)**:\n   - **Dumb Pipes (`Kafka`, `HTTP`, `gRPC`)**: Focus strictly on fast, reliable byte transport and routing with zero domain rules.\n   - **Smart Endpoints (`order-service`, `payment-service`)**: Own all domain validations, DTO mappings, and state transitions in unit-tested application code owned by that team.\n\n**How Gateways & Saga Orchestrators Fit In:**\n• Keep cross-cutting routing, TLS, and rate limits in the API Gateway—never pricing or discount `if/else` rules.\n• A dedicated **Saga Orchestrator** for Checkout is healthy because it is owned by one domain team, unlike a shared company-wide ESB.",
            whyItExists:
              "Putting business rules inside API Gateways, ESBs, or Kafka Connect scripts splits domain logic across two codebases, prevents local unit testing, and blocks independent deployments.",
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
              "• **Advantages**: Business logic stays testable with standard JUnit/Testcontainers inside each service, with zero dependency on a shared middleware team.\n• **Saga Orchestrator Exception**: Running a dedicated **Saga Orchestrator** (`Temporal` or `OrderSagaOrchestrator`) for Checkout is not an ESB—because that orchestrator belongs solely to the Checkout domain rather than all 20 teams in the company.",
            followUpQuestions: [
              {
                "question": "How is a BFF (Backend-for-Frontend) or GraphQL Gateway allowed if pipes should be dumb?",
                "answer": "A BFF performs lightweight presentation formatting and response aggregation for a specific mobile or web UI—it should never own authoritative pricing, fraud checks, inventory locks, or core state transitions."
              },
              {
                "question": "What operational failure made old SOAP ESB deployments notorious compared to modern Kafka + gRPC?",
                "answer": "ESBs centralized complex business transformations inside a proprietary middleware broker, creating a single bottleneck where editing one XSLT routing rule risked breaking 40 unrelated enterprise consumers."
              }
            ],
            usedInProduction:
              "Martin Fowler & James Lewis founding Microservices architecture rule across Netflix, Amazon, and modern Kafka platforms.",
            importantTakeaways: [
              "Keep domain validations, calculations, and state transitions inside tested microservices—never in Gateways or brokers.",
              "Use Kafka, HTTP, and gRPC purely as fast dumb pipes for message delivery and routing.",
              "A single-domain Saga Orchestrator is healthy; a shared company-wide ESB becomes a bottleneck."
            ],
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
              "**Domain Events** stay private *inside* one microservice to trigger internal hooks in memory (`OrderItemAdded`). **Integration Events** cross the network over Kafka for *other services* (`OrderConfirmedV1`), using slim, versioned contracts instead of raw database entities.",
            mentalModel:
              "A **Domain Event** is an internal kitchen callout inside a bakery (`oven ready -> start icing`). An **Integration Event** is the clean official receipt handed out at the front counter—delivery drivers and customers only see stable order details, never raw kitchen shorthand.",
            whatItIs:
              "Separate internal domain changes from public event contracts in four clean steps:\n\n1. **Raise Domain Events Internally**: Inside `OrderService`, emit fine-grained in-process `DomainEvent` objects (using Spring `ApplicationEventPublisher`) for internal hooks like audit logs or metrics.\n2. **Map Explicitly to an Integration Event DTO**: Inside your `@Transactional` service boundary, convert only the stable public fields into a versioned `OrderConfirmedIntegrationEvent` record.\n3. **Publish Through a Transactional Outbox**: Save that public JSON payload to an `outbox_events` table in the same database commit so Debezium or a relay delivers it reliably to Kafka.\n4. **Refactor Internal Entities Freely**: Because external listeners only read the public Integration Event contract, you can split or rename internal `@Entity` tables anytime without breaking downstream teams.",
            whyItExists:
              "Publishing raw Hibernate `@Entity` classes straight onto Kafka couples external microservices directly to your internal database column names, causes `LazyInitializationException` bugs, and risks leaking sensitive fields.",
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
              "• **Advantage**: Protects every downstream consumer from internal DB refactoring and prevents accidental PII leaks.\n• **Trade-off**: Writing an explicit mapper DTO adds a small amount of boilerplate per published topic, which pays off every time you reorganize internal tables.",
            followUpQuestions: [
              {
                "question": "What happens if you use `@EventListener` instead of `@TransactionalEventListener(phase = AFTER_COMMIT)` when sending emails on DB updates?",
                "answer": "A regular `@EventListener` runs *before* the database transaction commits. If Postgres throws a constraint error 1ms later and rolls back, you already sent a false confirmation email. Always use **`AFTER_COMMIT`** or write to a **Transactional Outbox** table."
              },
              {
                "question": "Why wrap Integration Events with explicit schema versions (`OrderPlacedV2`)?",
                "answer": "Versioning public Integration Events gives consumers a stable contract while allowing internal JPA entities and database schemas to evolve freely behind an explicit mapping layer."
              }
            ],
            usedInProduction:
              "Microsoft Cloud-Native Microservices DDD reference architecture, Axon, and Spring Modulith (`@ApplicationModuleListener`).",
            importantTakeaways: [
              "Never serialize raw Hibernate @Entity objects directly to Kafka—always map to an explicit Integration Event DTO.",
              "Keep Domain Events internal (in-memory) and Integration Events external (Kafka) with versioned contracts.",
              "Use @TransactionalEventListener(AFTER_COMMIT) or a Transactional Outbox so rolled-back writes never emit false events."
            ],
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
              "Small code duplication across microservices is far healthier than sharing one giant business-domain JAR (`common-models.jar`). Only share stable, stateless infrastructure utilities (logging, JWT, OpenTelemetry); keep changing domain models separate per service.",
            mentalModel:
              "Sharing a standard **power outlet or fire-safety spec** (logging and tracing SDKs) makes every building safer. Sharing **one master floorplan blueprint** (`common-domain.jar`) across ten independent homeowners means remodeling one kitchen forces everyone else to rebuild simultaneously.",
            whatItIs:
              "Follow three clear rules on when to share versus duplicate code across microservices:\n\n1. **Never Share Domain Entities or Changing Business Rules**: Never put `@Entity` classes, tax formulas, or mutable Kafka domain POJOs in a shared library across services. Duplicate small 2–3 field local views (such as `CustomerNameView(id, name)`) inside each service.\n2. **Share Only Thin, Stable Infrastructure Starters**: Extract narrow technical starters—OpenTelemetry trace filters, structured JSON logging, or JWT resource-server config—published with SemVer (`1.2.0`) so teams upgrade independently.\n3. **Generate Client DTOs From API Specs**: When callers need typed models for `payment-service`, generate thin client DTOs from `OpenAPI` or `.proto` schemas rather than leaking internal server JARs.",
            whyItExists:
              "Developers used to strict DRY (`Don't Repeat Yourself`) inside a monolith often apply DRY across microservices. Sharing mutable domain JARs forces all teams into lockstep rebuilds and coordinated deployments.",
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
              "• **Advantage of Light Duplication**: Every team changes and deploys on its own schedule without breaking builds.\n• **Polyglot Limitation**: Even a shared Java JAR only works for JVM services—Go, Python, or Node services cannot import Maven JARs anyway, which is why **Envoy sidecars** and **OpenAPI/.proto specs** scale better.",
            followUpQuestions: [
              {
                "question": "How do companies keep HTTP timeouts, logging fields, and JWT rules consistent across 50 services without sharing bloated JARs?",
                "answer": "Keep shared platform starters small and strictly technical, publish starter repo templates, enforce rules with **ArchUnit / CI linters**, and push networking policies (timeouts, retries, mTLS) down into a **Service Mesh**."
              },
              {
                "question": "How do you avoid Shared Common DTO JAR Hell across 20 teams?",
                "answer": "Limit shared libraries to stateless technical utilities (tracing, structured logging), and share cross-service API payloads purely through schema contracts (**OpenAPI**, **Protobuf**, or **AsyncAPI**) so each service generates its own types independently."
              }
            ],
            usedInProduction:
              "Sam Newman (Building Microservices) core rule: share technical plumbing lightly, never share bounded-context domain models.",
            importantTakeaways: [
              "Prefer small, decoupled DTO duplication across service boundaries over shared domain JARs.",
              "Limit shared libraries to thin, stateless platform infrastructure (telemetry, auth filters, error formats).",
              "Share API contracts via OpenAPI, Protobuf, or AsyncAPI schemas instead of Maven/npm domain packages."
            ],
            relatedTopics: ["Bounded Contexts (DDD)", "Anti-Patterns", "Schema Evolution"]
          }
        }
      ]
    }
  ]
};
