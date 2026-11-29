import { Category } from "@/types";

export const gatewayRoutingCategory: Category = {
  id: "ms-gateway-routing",
  title: "API Gateway, Discovery, Load Balancing & gRPC",
  icon: "🧭",
  subTopics: [
    {
      id: "discovery-routing",
      title: "API Gateway, Discovery, Versioning & LB",
      questions: [
        {
          id: "ms-arch-3",
          question: "How do an API Gateway and BFF (Backend-for-Frontend) work?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "An **API Gateway** acts as the single front door for all external clients (**North-South traffic**). It handles HTTPS termination, JWT authentication, Redis rate limiting, and routing so internal microservices stay simple and focused on business rules. A **BFF (Backend-for-Frontend)** goes one step further by creating tailored gateways per client type (e.g., a lightweight **Mobile BFF** and a rich **Web BFF**).",
            mentalModel:
              "• Think of a hotel reception desk:\n  - Guests check their ID badge once at reception (**JWT validation**), wait if the lobby is overcrowded (**Rate Limiting**), and get directed to the right floor (**Routing**).\n  - Every room inside doesn't need its own front desk security guard!",
            whatItIs:
              "**5-Step Lifecycle Inside an API Gateway Request:**\n1. **Step 1 — Terminate TLS (HTTPS)**: Decrypt external HTTPS traffic cleanly at the edge.\n2. **Step 2 — Verify User Authentication**: Check the `Authorization: Bearer <jwt>` signature once using cached public keys (reject unauthenticated requests with `HTTP 401`).\n3. **Step 3 — Enforce Rate Limits**: Check Redis counters per user or API key (return `HTTP 429 Too Many Requests` if over quota).\n4. **Step 4 — Match Route Predicates**: Inspect path and HTTP method (for example, `/api/orders/**` routes to `order-service`).\n5. **Step 5 — Forward & Aggregate (BFF)**: Add trace headers (`traceparent`), route to a healthy backend instance, or merge 2–3 service responses into one mobile-friendly payload.\n\n**Why Add a BFF (Backend-for-Frontend)?**\n• A **Mobile app** wants small, compressed JSON with minimal fields on 4G.\n• A **Web dashboard** wants large tables and extra metadata.\n• Instead of overloading one giant gateway with client `if/else` flags, give each UI team its own thin BFF!",
            whyItExists:
              "Without an API Gateway, every microservice has to duplicate authentication filters, CORS rules, rate limiters, and public domain exposure.",
            flowDiagram: {
              title: "API Gateway Request Processing Pipeline",
              subtitle: "How external traffic is authenticated, throttled, and routed cleanly",
              steps: [
                {
                  step: 1,
                  icon: "🛡️",
                  title: "Step 1: Verify HTTPS & JWT Token Signature",
                  desc: "Stops unauthorized requests immediately at the edge (HTTP 401)"
                },
                {
                  step: 2,
                  icon: "🚦",
                  title: "Step 2: Apply Redis Token-Bucket Rate Limiter",
                  desc: "Protects internal services from abusive traffic bursts (HTTP 429)",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Forward to Matched Microservice",
                options: [
                  {
                    label: "Backend Service Healthy",
                    color: "green",
                    badgeText: "✓ ROUTE TO POD",
                    description: "Forwards with traceparent & user context",
                    steps: [
                      {
                        step: "R1",
                        icon: "📡",
                        title: "Non-Blocking Proxy Sends Call to lb://order-service",
                        desc: "Netty event loop handles thousands of open sockets cleanly"
                      }
                    ]
                  },
                  {
                    label: "Circuit Breaker OPEN / Timeout",
                    color: "amber",
                    badgeText: "⚡ RETURN FALLBACK",
                    description: "Protects gateway memory and threads",
                    steps: [
                      {
                        step: "F1",
                        icon: "↩️",
                        title: "Serve Graceful Cached Response or HTTP 503",
                        desc: "Prevents slow downstream services from hanging gateway workers"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "KEEP THE GATEWAY STATELESS & THIN",
              terminalDesc: "Run multiple Gateway instances behind a cloud load balancer — never put business rules inside the Gateway"
            },
            comparisonTable: {
              title: "Single API Gateway vs Backend-for-Frontend (BFF)",
              headers: ["Aspect", "Single Shared API Gateway", "Dedicated BFF (Mobile BFF + Web BFF)"],
              rows: [
                ["Payload Shape", "Same JSON response for all clients", "Tailored compact JSON for mobile, rich JSON for web"],
                ["Team Autonomy", "Mobile & web teams edit one shared gateway", "Mobile team owns Mobile BFF independently"],
                ["Complexity", "Simpler (only 1 edge app to deploy)", "Extra service per client platform to maintain"],
                ["Best Fit", "Standard REST APIs & smaller teams", "Consumer apps (Uber, Netflix) with very different Web/Mobile UIs"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Spring Cloud Gateway declarative route with Rate Limiter + Circuit Breaker:\n@Bean\npublic RouteLocator customRoutes(RouteLocatorBuilder builder, RedisRateLimiter limiter) {\n    return builder.routes()\n        .route(\"orders-route\", r -> r.path(\"/api/v1/orders/**\")\n            .filters(f -> f\n                .stripPrefix(2) // /api/v1/orders/42 -> /orders/42\n                .requestRateLimiter(c -> c.setRateLimiter(limiter))\n                .circuitBreaker(c -> c.setName(\"orderCB\").setFallbackUri(\"forward:/fallback/orders\")))\n            .uri(\"lb://order-service\"))\n        .build();\n}",
              explanation: "Spring Cloud Gateway runs asynchronously on Netty (`WebFlux`), handling routing, Redis rate limits, and fallbacks without blocking threads."
            },
            tradeoffs:
              "• **Avoid a Smart Gateway**: Never put database queries or domain rules inside the API Gateway (**Smart Endpoints, Dumb Pipes**), and never block Netty event-loop threads with slow synchronous I/O.",
            followUpQuestions: [
              {
                "question": "Why is Spring Cloud Gateway built on non-blocking WebFlux/Netty instead of Tomcat?",
                "answer": "An API Gateway spends almost all its time waiting for downstream services to reply. A non-blocking Netty event loop handles tens of thousands of waiting connections with just a handful of threads and tiny memory."
              },
              {
                "question": "Why do mobile apps and web portals frequently deploy **separate Backend-for-Frontend (BFF)** instances cleanly behind one Edge Gateway?",
                "answer": "Mobile needs slim condensed single-screen JSON payloads saving cellular battery, whereas Web Dashboards fetch rich multi-widget data tables; isolated BFFs let mobile & web teams iterate UI payloads independently without breaking shared backend APIs!"
              }
            ],
            usedInProduction:
              "Netflix Edge Gateways, SoundCloud/Uber Mobile vs Web BFFs, Kong, AWS API Gateway, and Spring Cloud Gateway.",
            relatedTopics: ["Service Discovery", "Service Mesh vs API Gateway", "API Versioning"]
          }
        },
        {
          id: "ms-arch-5",
          question: "How do Service Discovery and Load Balancing work (Eureka vs Kubernetes DNS)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "In cloud environments, containers restart and autoscale constantly, so server IPs change every minute (**you cannot hardcode `localhost:8081`**). **Service Discovery** keeps a live phonebook mapping logical names (`payment-service`) to healthy container IPs. In **Client-Side Discovery** (Eureka/Consul), the caller fetches the IP list and picks one itself; in **Server-Side Discovery** (Kubernetes Service DNS / Load Balancer), the platform routes the call transparently.",
            mentalModel:
              "• **Client-Side Discovery (Eureka)**: You look at the airport departures screen yourself, see 3 active check-in counters, and walk straight to Counter #2.\n• **Server-Side Discovery (Kubernetes Service)**: You dial one single company reception number (`http://payment-service`), and Kubernetes automatically connects you to an open, healthy agent.",
            whatItIs:
              "**1. How Client-Side Discovery (Eureka / Spring Cloud LoadBalancer) Works:**\n1. **Startup Registration**: When a `payment-service` pod starts, it tells Eureka its name and IP (`10.0.1.5:8080`).\n2. **Periodic Heartbeats**:\n  - Every `30s`, healthy instances send heartbeats\n  - Crashed instances are removed after missed heartbeats.\n3. **Local Caching in Caller**: `order-service` downloads and caches the healthy IP list locally (so brief Eureka blips don't break traffic!).\n4. **Client Load Balancing**: `@LoadBalanced RestClient` picks one IP using Round-Robin and calls that pod directly.\n\n**2. How Server-Side / Kubernetes Discovery Works:**\n1. **Readiness Probes**: Kubernetes checks `/actuator/health/readiness` continuously and adds only ready pod IPs to the Service `EndpointSlice`.\n2. **Stable Virtual DNS**: Callers simply request `http://payment-service:8080` — zero Eureka server or discovery SDK required.\n3. **Platform Routing**: `kube-proxy` (iptables/IPVS) or an Envoy sidecar load-balances connections across healthy pods.",
            whyItExists:
              "Hardcoded server IPs fail immediately whenever containers crash, scale up on traffic spikes, or roll during deployments.",
            flowDiagram: {
              title: "Client-Side (Eureka) vs Server-Side (Kubernetes DNS) Discovery",
              subtitle: "How Order Service resolves healthy Payment Service pods automatically",
              steps: [
                {
                  step: 1,
                  icon: "🚀",
                  title: "Step 1: Payment Pods Start & Report Healthy",
                  desc: "Pods at 10.0.1.5 and 10.0.1.8 become ready to accept traffic"
                }
              ],
              branches: {
                condition: "Step 2: Discovery Style Used in Cluster",
                options: [
                  {
                    label: "Client-Side (Eureka + Spring LoadBalancer)",
                    color: "blue",
                    badgeText: "▸ CALLER PICKS IP LOCALLY",
                    description: "Best for VM / EC2 / non-K8s Spring setups",
                    steps: [
                      {
                        step: "C1",
                        icon: "📋",
                        title: "Order Service Downloads Healthy IP List",
                        desc: "Calls lb://payment-service -> connects directly to chosen pod IP"
                      }
                    ]
                  },
                  {
                    label: "Server-Side (Kubernetes Service / Envoy)",
                    color: "green",
                    badgeText: "✓ ZERO CLIENT LIBRARY",
                    description: "Best for Kubernetes & multi-language stacks",
                    steps: [
                      {
                        step: "K1",
                        icon: "☸️",
                        title: "Calls http://payment-service via K8s DNS",
                        desc: "Kubernetes removes unready pods automatically with no Java Eureka client"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE KUBERNETES NATIVE DISCOVERY ON KUBERNETES CLUSTERS",
              terminalDesc: "Watch out for gRPC: K8s ClusterIP balances per TCP connection (L4), so use Envoy/Istio or gRPC L7 client load balancing!"
            },
            comparisonTable: {
              title: "Client-Side Discovery (Eureka) vs Server-Side Discovery (Kubernetes)",
              headers: ["Attribute", "Client-Side (Eureka / Consul)", "Server-Side (Kubernetes Service / ALB)"],
              rows: [
                ["Who Selects Pod IP?", "Calling microservice library", "Kubernetes / Cloud Load Balancer"],
                ["Language Support", "Needs client library per language (Java, Go, etc.)", "Works in EVERY language with plain HTTP calls"],
                ["Network Hops", "Direct pod-to-pod (0 extra hop)", "1 transparent proxy hop (microseconds)"],
                ["Best Fit", "Hybrid VMs / EC2 / non-Kubernetes deployments", "Docker / Kubernetes cloud-native clusters"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Modern Spring Boot declarative client — works with BOTH Eureka AND Kubernetes DNS!\n@HttpExchange(url = \"http://payment-service\")\npublic interface PaymentClient {\n    @PostExchange(\"/api/payments/charge\")\n    PaymentResponse charge(@RequestBody PaymentRequest req);\n}",
              explanation: "Calling the logical service name `http://payment-service` cleanly isolates code from dynamic pod IPs and port changes."
            },
            tradeoffs:
              "• **gRPC + Kubernetes Trap**: Because gRPC sends thousands of requests over **one persistent HTTP/2 TCP connection**, standard L4 Kubernetes `ClusterIP` pins all gRPC traffic to the **first pod forever**! Fix this with an **Envoy Service Mesh (Istio/Linkerd)** or a Kubernetes **Headless Service** (`clusterIP: None`) + gRPC client-side `round_robin`.",
            followUpQuestions: [
              {
                "question": "What is Eureka's Self-Preservation Mode?",
                "answer": "If >15% of registered pods suddenly miss heartbeats at the exact same moment, Eureka assumes there is a temporary network partition rather than every server crashing simultaneously — so it pauses removing pods until connectivity stabilizes."
              },
              {
                "question": "What subtle client caching bug causes `502` bursts in Kubernetes headless services when Pods scale down?",
                "answer": "JVM DNS caching defaults (`networkaddress.cache.ttl` or persistent HTTP keep-alive connection pools) keep hitting terminated Pod IPs long after DNS updates unless connection max-lifetime rotates cleanly or Envoy/Istio L7 sidecars pool endpoints!"
              }
            ],
            usedInProduction:
              "• Kubernetes CoreDNS + Envoy in modern cloud clusters\n• Netflix Eureka on VM/ECS Spring Cloud platforms.",
            relatedTopics: ["API Gateway & BFF", "Service Mesh vs API Gateway", "L4 vs L7 Load Balancing"]
          }
        },
        {
          id: "ms-arch-6",
          question: "Service Mesh (Istio / Envoy) vs API Gateway — how do they differ and work together?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "An **API Gateway** guards **external-to-internal traffic** (North-South: mobile/web users entering your system — handling public login, user quotas, and URL routing). A **Service Mesh** (such as Istio or Linkerd) places a tiny proxy container (**Envoy sidecar**) alongside every pod to manage **internal service-to-service traffic** (East-West: automatic mTLS encryption, L7 gRPC balancing, retries, and metrics) outside your application code.",
            mentalModel:
              "• **API Gateway**: Security desk at your building front door checking visitor IDs coming in from the street (**North-South**).\n• **Service Mesh**: Encrypted internal intercom badges inside every office hallway (**East-West**) so internal departments talk securely without every developer writing certificate code!",
            whatItIs:
              "**How They Split Responsibilities Cleanly:**\n• **API Gateway (North-South Perimeter)**: Terminates public TLS, validates user OAuth2/JWT tokens, applies per-user rate limits, and hides internal service URLs.\n• **Service Mesh Sidecar Proxy (East-West Internal Mesh)**: Runs beside every pod, automates **mTLS encryption**, provides L7 HTTP/2 gRPC load balancing, and runs infrastructure traffic splits (`90% v1 / 10% v2`).\n\n**4-Step Packet Journey When Used Together:**\n1. Mobile client sends HTTPS call to the **API Gateway**.\n2. Gateway verifies the user JWT and forwards to `order-service`.\n3. When `order-service` calls `http://payment-service`, its local **Envoy sidecar** intercepts the call, opens an **encrypted mTLS tunnel**, and picks a healthy `payment-service` pod.\n4. `payment-service` receives plain localhost traffic from its own Envoy sidecar — **zero TLS config needed in Java code!**",
            whyItExists:
              "Stops polyglot teams (Java, Go, Python) from re-implementing mTLS certificate rotation, gRPC balancing, and network telemetry separately in every repo.",
            flowDiagram: {
              title: "API Gateway (North-South) + Service Mesh (East-West) Together",
              subtitle: "External traffic enters via Gateway; internal traffic travels over automated mTLS sidecars",
              steps: [
                {
                  step: 1,
                  icon: "🚪",
                  title: "Step 1: External User -> API Gateway (North-South)",
                  desc: "Validates public OAuth2/JWT + enforces public rate limit"
                },
                {
                  step: 2,
                  icon: "🛡️",
                  title: "Step 2: Order Pod -> Local Envoy Sidecar -> mTLS Tunnel",
                  desc: "Sidecar automatically handles X.509 mutual TLS + L7 load balancing",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "💳",
                  title: "Step 3: Payment Envoy Sidecar Verifies Cert -> Payment Pod",
                  desc: "Blocks unauthorized internal pods transparently via AuthorizationPolicy"
                }
              ],
              terminalTitle: "STANDARDIZE RETRIES IN ONE LAYER ONLY",
              terminalDesc: "Never enable retries in BOTH Resilience4j (Java) AND Istio (Envoy), or failures multiply 3 x 3 = 9x!"
            },
            comparisonTable: {
              title: "API Gateway vs Service Mesh",
              headers: ["Aspect", "API Gateway (Spring Gateway / Kong)", "Service Mesh (Istio / Linkerd)"],
              rows: [
                ["Traffic Direction", "North-South (External clients -> Cluster)", "East-West (Internal service <-> service)"],
                ["Where It Runs", "Dedicated edge gateway pods", "Lightweight Envoy sidecar beside every app pod"],
                ["Security Focus", "User OAuth2/JWT, API Keys, CORS, WAF", "Automatic mutual TLS (mTLS) & service identity"],
                ["Business Logic", "Can do lightweight BFF response merging", "Pure network infrastructure (never reads JSON bodies)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Istio VirtualService: send 10% internal traffic to Canary v2 with a 2-second timeout\napiVersion: networking.istio.io/v1beta1\nkind: VirtualService\nmetadata:\n  name: payment-service\nspec:\n  hosts: [payment-service]\n  http:\n    - timeout: 2s\n      route:\n        - destination: { host: payment-service, subset: v1 }\n          weight: 90\n        - destination: { host: payment-service, subset: v2 }\n          weight: 10",
              explanation: "Istio controls timeouts and canary percentages at the proxy layer uniformly across all languages."
            },
            tradeoffs:
              "• **Resource Overhead**: Sidecar proxies across hundreds of pods add `~1–3ms` per hop plus CPU/RAM overhead (note newer **Istio Ambient Mesh** reduces sidecar memory).\n• **Double Retry Trap**: Choose **either** Java Resilience4j retries **or** Envoy proxy retries — doing both multiplies traffic storms.",
            followUpQuestions: [
              {
                "question": "Even with an Istio Service Mesh running, why must Java code still forward traceparent headers?",
                "answer": "Because Envoy sees incoming socket traffic and outgoing socket traffic separately — it cannot tell *which* inbound call caused *which* outbound call inside your JVM unless your code copies the `traceparent` header from incoming requests to outgoing requests!"
              },
              {
                "question": "When does adopting Istio Service Mesh actually become over-engineering (`latency & RAM tax`)?",
                "answer": "Running Envoy proxy sidecars beside every Pod adds ~`2–5ms` double-hop overhead plus ~`50–100MB` RAM per container plus steep YAML ops burden—only adopt once multi-team zero-trust mTLS, automated telemetry, and canary L7 routing demand platform-wide enforcement!"
              }
            ],
            usedInProduction:
              "Uber, Lyft (Envoy creators), Airbnb, and regulated FinTech Kubernetes clusters needing strict zero-trust mTLS.",
            relatedTopics: ["Zero-Trust mTLS", "API Gateway & BFF", "Distributed Tracing"]
          }
        },
        {
          id: "ms-gw-1",
          question: "How does API Versioning work across Microservices (URI Path, Header, Media Type & Deprecation)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Version APIs only when **non-backward-compatible breaking changes** are unavoidable (first try Expand-and-Contract additive fields!). For public REST APIs, **URI Path Versioning** (`/api/v1/orders` -> `/api/v2/orders`) is clearest for caching and Gateway routing; for purist REST APIs, use **Media Type Versioning** (`Accept: application/vnd.company.v2+json`) or custom headers (`X-API-Version: 2`).",
            mentalModel:
              "• **URI Versioning (`/v1/` vs `/v2/`)**: Clear signs outside store entrances (**V1** on left door, **V2** on right door) — effortless for Postman, CDNs, and API Gateways to direct.\n• **Media Type Versioning (`Accept` header)**: Same doorway, but callers hand a small preference card specifying which menu language they read (**v1** or **v2**).",
            whatItIs:
              "**4 Common Versioning Styles:**\n• **URI Path (`/v1/orders`)**: Easiest to route in API Gateways (`Path=/v2/**`), trivial for browsers/curl, works naturally with CDNs. Used by Stripe, Twilio, Uber.\n**Custom Header (`API-Version: 2026-11-01`):**\n• Keeps URLs clean\n• Stripe also uses date-based headers alongside URI versions.\n**Accept / Content Negotiation (`application/vnd.app.v2+json`):**\n• Strict REST semantics cleanly supported by Spring MVC `produces = ...`\n• Harder to test quickly in browsers.\n• **Query Param (`?version=2`)**: Easy to test, awkward with default HTTP caches.\n\n**4-Step Safe API Version Retirement Lifecycle:**\n1. **Step 1 — Launch `v2` Alongside `v1`**: Route `/v2/**` cleanly without removing or breaking `/v1/**` clients.\n2. **Step 2 — Emit Standard Deprecation Headers**: Return `Deprecation: true` and `Sunset: Wed, 01 Apr 2027 00:00:00 GMT` headers on `v1` responses.\n3. **Step 3 — Track Per-Client Usage Metrics**: Monitor `api_requests_total{version=v1, client_id=...}` in Prometheus and notify remaining callers.\n4. **Step 4 — Sunset Safely**: Disable `v1` routes at the API Gateway once active traffic hits `0%`.",
            whyItExists:
              "Mobile apps often remain on older store releases for 6–18 months after a new version launches, making breaking unversioned changes impossible.",
            flowDiagram: {
              title: "API Gateway Multi-Version Routing & Safe Sunset Flow",
              subtitle: "Running v1 and v2 side-by-side cleanly while tracking remaining v1 callers",
              steps: [
                {
                  step: 1,
                  icon: "🚪",
                  title: "Step 1: Clients Send Requests (Legacy Mobile v1 OR Web v2)",
                  desc: "Gateway matches Path /v1 vs /v2 or Header predicate cleanly"
                }
              ],
              branches: {
                condition: "Step 2: Requested API Version",
                options: [
                  {
                    label: "/api/v1/orders (Deprecated)",
                    color: "amber",
                    badgeText: "⚠️ WARN + TRACK METRICS",
                    description: "Emits Sunset header while serving safely",
                    steps: [
                      {
                        step: "V1",
                        icon: "📉",
                        title: "Serves v1 Handler + Adds Sunset & Link Headers",
                        desc: "Metrics track which partner IDs still call v1 before shutdown"
                      }
                    ]
                  },
                  {
                    label: "/api/v2/orders (Current)",
                    color: "green",
                    badgeText: "✓ CLEAN MODERN CONTRACT",
                    description: "Routes to streamlined v2 representation",
                    steps: [
                      {
                        step: "V2",
                        icon: "🚀",
                        title: "Serves Updated Payload Without Polluting v1",
                        desc: "Zero impact on un-upgraded iOS/Android binaries"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER COPY-PASTE ENTIRE CONTROLLERS — VERSION ONLY THE EDGE ADAPTER!",
              terminalDesc: "Map both v1 DTOs and v2 DTOs cleanly into ONE shared core Domain Service underneath"
            },
            comparisonTable: {
              title: "API Versioning Approaches Compared",
              headers: ["Method", "Example", "Gateway Routing & CDN Cache?", "Used By"],
              rows: [
                ["**URI Path**", "`GET /v2/orders/42`", "Easiest (explicit URL per version)", "Twilio, Uber, PayPal, OpenAI"],
                ["**Header / Date**", "`API-Version: 2026-11-01`", "Requires header predicates & `Vary` cache header", "Stripe (date pins), Azure"],
                ["**Media Type (`Accept`)**", "`Accept: application/vnd.api.v2+json`", "Clean REST, requires `Vary: Accept` cache", "GitHub REST API"],
                ["**Query Param**", "`/orders?v=2`", "Weak CDN caching semantics", "Internal legacy tools"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Clean Spring MVC Adapter Versioning sharing ONE underlying Domain Service:\n@RestController\npublic class OrderController {\n    private final OrderService orderService;\n\n    @GetMapping(\"/api/v1/orders/{id}\")\n    public ResponseEntity<OrderV1Dto> getV1(@PathVariable UUID id) {\n        return ResponseEntity.ok()\n            .header(\"Deprecation\", \"true\")\n            .header(\"Sunset\", \"Wed, 01 Apr 2027 00:00:00 GMT\")\n            .body(OrderV1Dto.from(orderService.findById(id)));\n    }\n\n    @GetMapping(\"/api/v2/orders/{id}\")\n    public OrderV2Dto getV2(@PathVariable UUID id) {\n        return OrderV2Dto.from(orderService.findById(id));\n    }\n}",
              explanation: "Both `/v1/` and `/v2/` share one domain layer; `v1` adds standard HTTP `Deprecation` and `Sunset` headers automatically."
            },
            tradeoffs:
              "• **Version Sprawl**: Never create `/v7/` every sprint! Keep at most `2` supported active versions (`N` and `N-1`), and prefer backward-compatible optional fields whenever possible.",
            followUpQuestions: [
              {
                "question": "How do you avoid duplicating 500 lines of business logic when maintaining both `/v1/` and `/v2/`?",
                "answer": "Keep versioning strictly at the **Edge DTO Mapper / Controller boundary**! Map `v1` and `v2` requests into one shared canonical domain model so `OrderService` stays 100% single-sourced."
              },
              {
                "question": "Compare **URL Path Versioning (`/v1/orders`)** vs **Header Versioning (`Accept: application/vnd.orders.v2+json`)** cleanly.",
                "answer": "URL Path (`/v1/`, `/v2/`) shines for clear public browser/CDN cacheability and debugging; Header/Media-Type keeps canonical resource URIs pure while complicating curl/browser testing (`most REST teams standardize cleanly on URL Major Version /v1/`!)."
              }
            ],
            usedInProduction:
              "Stripe date-pinned API headers, GitHub media-type versions, and Twilio/Uber URI versioned REST gateways.",
            relatedTopics: ["Backward-Compatible Schemas", "API Gateway & BFF", "Contract Testing"]
          }
        },
        {
          id: "ms-gw-2",
          question: "L4 vs L7 Load Balancing & Algorithms (Round-Robin, Least Connections, Consistent Hashing, EWMA)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**L4 Load Balancing** routes raw TCP/UDP packets (`IP + Port` via kube-proxy or AWS NLB) ultra-fast without decrypting TLS or reading HTTP URLs. **L7 Load Balancing** inspects HTTPS headers, cookies, and URL paths (`/api/orders` vs `/api/search`) via Envoy, NGINX, or AWS ALB. Choose **Round-Robin** for uniform stateless pods, **Least Connections / Peak EWMA** for varied slow queries, and **Consistent Hashing** for sticky stateful caches.",
            mentalModel:
              "• **L4 Balancer**: A fast highway toll booth sorting cars solely by license-plate TCP stream (**never looks inside the trunk**).\n• **L7 Balancer**: A smart dispatcher reading the shipping label inside (**URL path, JWT header, cookie**) to route VIP parcels separately and spread heavy work away from overloaded workers!",
            whatItIs:
              "**How Load Balancing Chooses Targets Step by Step:**\n1. **Step 1 — Filter Healthy Targets**: Exclude pods failing active or passive health checks (`unready` or returning bursts of `503`s).\n2. **Step 2 — Pick Algorithm Matching Workload**:\n   - **Round-Robin**: Rotates sequentially (`Pod1 -> Pod2 -> Pod3`). Best when every request takes ~the same time.\n   - **Least Connections**: Picks whichever pod currently has the fewest open active requests — prevents slow DB requests from piling on one unlucky pod.\n   - **Peak EWMA (Exponentially Weighted Moving Average)**: Used by Envoy/Linkerd/Finagle — picks between 2 random pods (`Power of 2 Choices`) favoring the faster-responding pod automatically!\n   - **Consistent Hashing (`ketama`)**: Hashes `userId` or `key` so requests for key `X` almost always hit the exact same cache pod (**great cache-hit ratio**!).",
            whyItExists:
              "Blindly sending gRPC HTTP/2 calls over an L4 balancer stalls autoscaling, while using Round-Robin on slow uneven queries overloads busy pods.",
            flowDiagram: {
              title: "L4 Packet Forwarding vs L7 Application-Aware Routing",
              subtitle: "Why L7 inspection unlocks path routing, retries, and gRPC per-request balancing",
              steps: [
                {
                  step: 1,
                  icon: "⚖️",
                  title: "Step 1: Incoming Request Reaches Load Balancer Tier",
                  desc: "Evaluates transport layer (TCP) vs application layer (HTTP/gRPC)"
                }
              ],
              branches: {
                condition: "Step 2: Choose L4 vs L7 Load Balancer",
                options: [
                  {
                    label: "L4 (AWS NLB / kube-proxy)",
                    color: "blue",
                    badgeText: "⚡ ULTRA FAST TCP PACKETS",
                    description: "Millions of packets/sec, lowest CPU",
                    steps: [
                      {
                        step: "L4",
                        icon: "🛣️",
                        title: "Forwards Raw TCP Stream -> Preserves Client IP",
                        desc: "Trap: 1 long-lived HTTP/2 gRPC TCP socket stays pinned to 1 pod!"
                      }
                    ]
                  },
                  {
                    label: "L7 (AWS ALB / Envoy / NGINX)",
                    color: "green",
                    badgeText: "✓ READS URL, HEADERS & gRPC CALLS",
                    description: "Smart routing + TLS termination + EWMA",
                    steps: [
                      {
                        step: "L7",
                        icon: "🧠",
                        title: "Balances Every HTTP/2 RPC Call Across All Pods",
                        desc: "Supports path routing, canary weights & passive outlier eviction!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE POWER-OF-2-CHOICES / EWMA FOR HIGH-CONCURRENCY MESH ROUTING",
              terminalDesc: "Envoy's Outlier Detection automatically ejects a pod returning 5 consecutive 5xx errors temporarily!"
            },
            comparisonTable: {
              title: "Load Balancing Algorithms Compared",
              headers: ["Algorithm", "How It Picks Next Pod", "Best Use Case", "Limitation"],
              rows: [
                ["**Round-Robin**", "`1 -> 2 -> 3 -> 1` evenly", "Fast stateless uniform REST APIs", "Ignores pods slowed down by GC pauses"],
                ["**Least Connections**", "Pod with fewest open requests", "Mixed quick + slow endpoints (reports, file uploads)", "Does not factor actual response latency"],
                ["**Peak EWMA + P2C**", "Samples 2 pods -> picks lowest latency/active load", "Large Envoy Service Meshes", "Slightly more complex config"],
                ["**Consistent Hashing**", "`hash(key)` maps to stable ring slot", "In-memory pod caches, sticky WebSockets", "Hot keys skew load unless Virtual Nodes used"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Envoy / Istio DestinationRule: Least-Request LB + Passive Outlier Ejection!\napiVersion: networking.istio.io/v1beta1\nkind: DestinationRule\nmetadata:\n  name: payment-lb-policy\nspec:\n  host: payment-service\n  trafficPolicy:\n    loadBalancer:\n      simple: LEAST_REQUEST    # Balances cleanly away from slow pods!\n    outlierDetection:\n      consecutive5xxErrors: 5  # Eject sick pod out of rotation for 30s automatically!\n      baseEjectionTime: 30s",
              explanation: "Combining `LEAST_REQUEST` load balancing with `outlierDetection` evicts sick pods before readiness probes even fail."
            },
            tradeoffs:
              "• **Thundering Herd on Consistent Round-Robin**: Standard `Least Connections` without sampling can swarm a brand-new booting pod until caches warm (`warm-up slow start` in Envoy fixes this smoothly!).",
            followUpQuestions: [
              {
                "question": "Why does Envoy use Power of 2 Random Choices instead of scanning every pod in a 1,000-pod cluster?",
                "answer": "Scanning 1,000 pods to find the global absolute minimum latency adds O(N) CPU synchronization bottlenecks and causes herding on #1! Picking 2 random pods and choosing the faster one runs in **O(1)** time while achieving nearly identical optimal balance!"
              },
              {
                "question": "Why does **Power-of-Two-Choices + EWMA (Peak Exponentially Weighted Moving Average)** beat naive Round-Robin cleanly?",
                "answer": "Round-Robin blasts blind traffic straight onto a struggling GC-stalled pod; sampling 2 random pods and picking whichever currently exhibits lowest EWMA response time + active request count adapts instantly to gray degradation!"
              }
            ],
            usedInProduction:
              "AWS ALB (L7) + NLB (L4), Envoy Peak EWMA at Lyft/Uber, and Ring Hash / Maglev at Google/Cloudflare.",
            relatedTopics: ["Service Discovery & gRPC Trap", "Service Mesh", "API Gateway & BFF"]
          }
        }
      ]
    },
    {
      id: "grpc-pod-patterns",
      title: "gRPC, Federation & Pod Topologies",
      questions: [
        {
          id: "ms-gw-3",
          question: "gRPC Deep Dive in Microservices (Unary, Streaming, Protobuf `reserved` & Deadlines)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**gRPC** runs on **HTTP/2** using compact binary **Protocol Buffers (`.proto`)** instead of verbose text JSON, making internal service calls `5–10x` smaller and faster. It supports 4 modes (**Unary**, **Server Streaming**, **Client Streaming**, **Bidirectional Streaming**), enforces strict strongly typed client/server codegen, and propagates built-in **Deadlines** automatically.",
            mentalModel:
              "• **JSON REST**: Writing out full field names (`\"customerEmailAddress\": \"...\"`) in plain English on every envelope.\n• **gRPC Protobuf**: Agreeing upfront on numbered slot codes (`1` = ID, `2` = email, `3` = total) in a compressed binary packet sent down one fast multi-lane **HTTP/2 tunnel**!",
            whatItIs:
              "**4 gRPC Communication Modes:**\n• **Unary (`Req -> Resp`)**: Like REST — 1 request returns 1 response (`GetOrder`). Covers ~80% of RPC calls.\n• **Server Streaming (`Req -> Stream<Resp>`)**: Subscribe once -> server pushes live price ticks or search batches cleanly.\n• **Client Streaming (`Stream<Req> -> Resp`)**: Upload audio chunks / sensor batches -> get 1 summary receipt.\n• **Bidirectional Streaming (`Stream <-> Stream`)**: Real-time two-way chat or live GPS driver dispatch.\n\n**4 Golden Rules for Production gRPC Microservices:**\n1. **Step 1 — Never Reuse Deleted Protobuf Field Numbers**: Add `reserved 3;` in `.proto` so old clients don't misread binary slot `3` as a brand-new field.\n2. **Step 2 — Always Attach Deadlines (`withDeadlineAfter`)**:\n  - Every RPC caller MUST pass a deadline\n  - GRPC propagates remaining time downstream automatically so dead calls stop across all hops!\n3. **Step 3 — Solve HTTP/2 L4 Load Balancing**: Use Envoy/Istio (L7) or gRPC `round_robin` DNS client balancing so traffic spreads across all Kubernetes pods.\n4. **Step 4 — Use Protoc / Buf Schema Linting in CI**: Catch breaking wire-number or type modifications automatically before merging PRs.",
            whyItExists:
              "High-throughput internal microservice meshes spend huge CPU parsing/serializing huge JSON strings across hundreds of hops.",
            flowDiagram: {
              title: "gRPC HTTP/2 Multiplexing + Deadline Propagation Across Hops",
              subtitle: "Multiple concurrent calls over one HTTP/2 socket with automatic deadline expiration",
              steps: [
                {
                  step: 1,
                  icon: "⏱️",
                  title: "Step 1: Order Service Sets 800ms Deadline -> Calls Pricing gRPC",
                  desc: "HTTP/2 header `grpc-timeout: 800m` travels inside binary frame"
                },
                {
                  step: 2,
                  icon: "⚡",
                  title: "Step 2: Pricing Takes 300ms -> Calls Tax gRPC (500ms Left Automatically)",
                  desc: "gRPC deducts elapsed time before forwarding remaining deadline!",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "🛑",
                  title: "Step 3: If Deadline Hits 0ms -> All Downstream Work Cancels Safely",
                  desc: "Returns DEADLINE_EXCEEDED without burning wasted DB CPU"
                }
              ],
              terminalTitle: "USE `reserved` TAGS WHEN REMOVING PROTOBUF FIELDS",
              terminalDesc: "Wire compatibility relies solely on field numbers (1, 2, 3...) — renaming a variable name is free, changing its number breaks!"
            },
            comparisonTable: {
              title: "4 gRPC Streaming Modes",
              headers: ["Mode", "Client Sends", "Server Returns", "Typical Microservice Use Case"],
              rows: [
                ["**Unary**", "1 Message", "1 Message", "`ChargePayment`, `GetUser`, fast CRUD RPC"],
                ["**Server Streaming**", "1 Message", "Stream of messages", "Live stock prices, large paginated exports, real-time notifications"],
                ["**Client Streaming**", "Stream of messages", "1 Summary reply", "IoT telemetry ingestion, streaming file/chunk uploads"],
                ["**Bidirectional**", "Stream", "Stream independently", "Live collaboration, dispatch routing, voice/chat gateways"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Protobuf file (`order.proto`) showing `reserved` safety rule:\n// syntax = \"proto3\";\n// message OrderSummary {\n//   reserved 3;              // Previously `legacy_code` — NEVER reuse tag #3!\n//   string order_id = 1;\n//   int64 total_cents = 2;\n//   string currency = 4;\n// }\n\n// Java gRPC client with mandatory strict Deadline (prevents zombie calls):\nvar reply = orderBlockingStub\n    .withDeadlineAfter(800, TimeUnit.MILLISECONDS)\n    .getOrder(OrderRequest.newBuilder().setOrderId(\"ord-123\").build());",
              explanation: "Always invoke `.withDeadlineAfter(...)` on every gRPC stub call — without a deadline, a single hung backend can wait forever."
            },
            tradeoffs:
              "• **Debugging & Browser Friction**: You cannot inspect raw binary gRPC frames easily with curl (use `grpcurl` or Postman gRPC + Server Reflection), and web browsers require `gRPC-Web` / Envoy JSON transcoding.",
            followUpQuestions: [
              {
                "question": "How does renaming a Protobuf field work vs changing its number?",
                "answer": "Because Protobuf encodes **field numbers** (`1, 2, 4`) on the wire rather than string keys, renaming `user_id` -> `customer_id` at tag `#1` is 100% wire-compatible! Conversely, changing tag `#2` from `int32` to `string` silently corrupts every existing caller."
              },
              {
                "question": "In Protobuf migrations, why is **`reserved 4, \"legacyTax\";`** mandatory whenever deleting an old RPC field?",
                "answer": "If a new developer innocently reuses tag `4` later for `discountRate`, old un-upgraded mobile clients still decode tag `4` as `legacyTax` silently corrupting wire data forever!"
              }
            ],
            usedInProduction:
              "Google internal stubs (`Stubby`), Netflix backend RPCs, Uber dispatching, and Slack backend communication.",
            relatedTopics: ["REST vs gRPC vs Kafka", "L4 vs L7 Load Balancing", "Timeout Budgeting"]
          }
        },
        {
          id: "ms-gw-4",
          question: "GraphQL Federation / API Aggregation vs REST BFF (and solving the N+1 DataLoader trap)?",
          difficulty: "Medium",
          frequency: 3,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "**REST BFF** builds fixed endpoints per UI view (`/mobile/home` aggregating Orders + Profile + Loyalty). **GraphQL Federation** exposes ONE typed supergraph schema at the gateway so Web/Mobile clients ask cleanly for the exact fields they want in a single query while **Apollo Router / Federation Gateway** fans out across subgraphs (`Orders`, `Reviews`, `Inventory`). Always use **DataLoader batching** inside subgraphs to avoid catastrophic `N+1` microservice network calls!",
            mentalModel:
              "• **REST BFF**: Ordering Set Combo Meal #3 (**pre-bundled specifically for Mobile**).\n• **GraphQL Federation**: A smart buffet ticket where you write `{ order { id }, user { name }, reviews { rating } }`, and the kitchen supervisor fetches ONLY those exact 3 dishes from 3 specialist kitchens in one trip!",
            whatItIs:
              "**3-Step Execution Flow Inside GraphQL Federation:**\n1. **Step 1 — Client Sends 1 GraphQL Query**: Mobile asks for `order(id)` + `user.name` + `products.price` in one HTTP POST.\n2. **Step 2 — Federated Router Splits the Query Plan**: Router sees `order` lives in `Orders Subgraph`, `user` lives in `Users Subgraph`, and `products` lives in `Catalog Subgraph`.\n3. **Step 3 — Parallel Subgraph Fan-Out + DataLoader Batching**: Router queries `Orders` -> collects 20 `userId`s -> uses **DataLoader** to send ONE batched query (`GET /users?ids=1,2,...,20`) instead of 20 separate N+1 HTTP calls!\n\n**When GraphQL Beats REST BFF (and Vice Versa):**\n• Choose **GraphQL Federation** for rich data graphs with many different screens/devices fetching overlapping slices (`GitHub`, `Shopify Storefront`).\n• Choose **REST BFF** for simpler systems needing crisp HTTP edge caching (`CDN GET`), strict latency SLAs, or file/webhook endpoints.",
            whyItExists:
              "Complex product screens often suffer from over-fetching giant JSON blobs or making 8 waterfall round-trips (`N+1` client waterfalls) on mobile cellular links.",
            flowDiagram: {
              title: "Federated GraphQL Query Plan & DataLoader N+1 Batching",
              subtitle: "Preventing 1 GraphQL query from triggering 100 individual downstream calls",
              steps: [
                {
                  step: 1,
                  icon: "📱",
                  title: "Step 1: Mobile Sends 1 Query (10 Orders + User Names)",
                  desc: "Single request over 4G cellular link replaces 5 separate REST waterfalls"
                },
                {
                  step: 2,
                  icon: "🧠",
                  title: "Step 2: Federated Router Queries Orders Subgraph (Gets 10 Orders)",
                  desc: "Extracts all 10 userIds together before calling Users Subgraph",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Users Resolver Fetching 10 User Names",
                options: [
                  {
                    label: "Naive Loop Resolver (N+1 Bug!)",
                    color: "red",
                    badgeText: "✕ 10 SEPARATE NETWORK CALLS",
                    description: "Calls User Service inside loop",
                    steps: [
                      {
                        step: "N",
                        icon: "💥",
                        title: "100 Orders -> 100 Downstream Calls",
                        desc: "Amplifies latency and kills backend pods quickly!"
                      }
                    ]
                  },
                  {
                    label: "Spring @BatchMapping / DataLoader",
                    color: "green",
                    badgeText: "✓ 1 SINGLE BATCH CALL",
                    description: "Collects keys -> runs WHERE id IN (...)",
                    steps: [
                      {
                        step: "B",
                        icon: "⚡",
                        title: "Fetches All 10 Users in ONE Call",
                        desc: "Eliminates N+1 HTTP/SQL fan-out completely"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "ADD DEPTH LIMITING + QUERY COMPLEXITY CAPS TO BLOCK MALICIOUS NESTING",
              terminalDesc: "Block deep recursive queries (`{ user { friends { friends { friends ... } } } }`) at the GraphQL Gateway!"
            },
            comparisonTable: {
              title: "REST BFF vs Federated GraphQL Gateway",
              headers: ["Attribute", "REST / BFF Endpoints", "Federated GraphQL Gateway"],
              rows: [
                ["HTTP Caching (CDN)", "Native & effortless (`GET` + ETag)", "Harder (typically `POST` queries unless APQ persisted `GET`)"],
                ["Client Flexibility", "Fixed response per endpoint", "Clients choose exact fields per screen"],
                ["Over/Under-Fetching", "Requires new BFF version on UI tweaks", "Zero over-fetching cleanly"],
                ["Operational Risks", "Simple timeouts & rate limits per URL", "Needs query depth caps, complexity scores & DataLoader"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Spring for GraphQL `@BatchMapping` automatically solves the N+1 Microservice/DB problem!\n@Controller\npublic class OrderGraphQlController {\n    private final UserClient userClient;\n\n    @BatchMapping(typeName = \"Order\", field = \"customer\")\n    public Map<Order, UserSummary> batchLoadCustomers(List<Order> orders) {\n        List<UUID> userIds = orders.stream().map(Order::userId).distinct().toList();\n        // Makes ONE batch call for all 50 orders instead of 50 individual network hops!\n        Map<UUID, UserSummary> byId = userClient.findBatch(userIds);\n        return orders.stream().collect(Collectors.toMap(o -> o, o -> byId.get(o.userId())));\n    }\n}",
              explanation: "`@BatchMapping` in Spring GraphQL batches all parent IDs automatically into a single downstream API/database call (`DataLoader` pattern)."
            },
            tradeoffs:
              "• **Attack Surface & Caching**: GraphQL uses `POST /graphql` returning `HTTP 200` even on errors — enforce **Persisted Queries**, max query depth limits, and complexity budgets before exposing GraphQL publicly.",
            followUpQuestions: [
              {
                "question": "Why do HTTP CDNs struggle to cache default GraphQL requests, and how do teams fix it?",
                "answer": "Standard GraphQL sends `POST /graphql` with a JSON query body, which CDNs ignore for caching. Teams solve it using **Automatic Persisted Queries (APQ)** (`GET /graphql?extensions=...hash...`) so repeated read queries cache cleanly at Cloudflare/Fastly!"
              },
              {
                "question": "How do public GraphQL Federation gateways protect backends from malicious deeply nested `10-level cyclic` DoS queries?",
                "answer": "Enforce explicit **Query Depth Limiting**, **Query Complexity Cost Scoring**, and **Persisted Queries (APQ)** rejecting unapproved arbitrary deep dynamic AST queries right at the edge!"
              }
            ],
            usedInProduction:
              "Netflix Studio & Consumer GraphQL Federation, GitHub v4 GraphQL API, and Shopify Storefront APIs.",
            relatedTopics: ["API Gateway & BFF", "API Composition vs CQRS", "L4 vs L7 Load Balancing"]
          }
        },
        {
          id: "ms-gw-5",
          question: "Multi-Container Pod Patterns in Microservices (Sidecar vs Ambassador vs Adapter)?",
          difficulty: "Medium",
          frequency: 3,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Kubernetes lets you run helper containers inside the **exact same Pod (`localhost` shared network & disk)** alongside your main microservice container using three patterns: **1. Sidecar** extends features (**Envoy mTLS, OTel log forwarder**); **2. Ambassador** acts as a local proxy adapter simplifying outbound external connections (**Cloud SQL proxy, Redis shard router**); **3. Adapter** translates the main app's messy output into one standard format (**converting custom logs -> Prometheus metrics**).",
            mentalModel:
              "• **Sidecar**: Adding an armored sidecar motorcycle next to your bike — rides alongside you everywhere providing encryption (**Envoy**) or log shipping (**Fluent Bit**).\n• **Ambassador**: A local translator sitting right next to your desk who dials foreign databases for you over localhost (`localhost:5432` -> Cloud IAM DB).\n• **Adapter**: A universal plug converter reshaping an old UK laptop plug so the building's US power monitor (**Prometheus**) reads it effortlessly!",
            whatItIs:
              "**3 Patterns Compared Clearly:**\n1. **Sidecar Pattern (Auxiliary Helpers)**:\n   - Shares pod storage/network to offload cross-cutting infra tasks (`Istio Envoy`, `Fluent Bit`, `Vault Agent`).\n   - Your app writes logs or plain HTTP while the sidecar ships encrypted logs or opens mTLS tunnels.\n2. **Ambassador Pattern (Outbound Proxy Agent)**:\n   - Your app connects simply to `localhost:5432` (`DB`) or `localhost:6379` (`Twemproxy`).\n   - The Ambassador container handles complex connection pooling, IAM auth rotation, or sharding transparently!\n3. **Adapter Pattern (Standardizing Legacy Output)**:\n   - Wraps older polyglot/legacy apps that emit weird health/metric outputs and translates them into standard `/metrics` Prometheus format or clean JSON logs so monitoring tools work uniformly.",
            whyItExists:
              "Teams running Java, Go, Python, and legacy C++ containers need uniform mTLS security, IAM database proxies, and standardized Prometheus metrics without modifying every app codebase.",
            flowDiagram: {
              title: "How Sidecar, Ambassador & Adapter Coexist Inside One Kubernetes Pod",
              subtitle: "Sharing pod localhost network & shared emptyDir volumes cleanly",
              steps: [
                {
                  step: 1,
                  icon: "📦",
                  title: "Step 1: Main App Container Runs Business Logic Only",
                  desc: "Communicates purely over fast in-pod localhost or shared volume"
                }
              ],
              branches: {
                condition: "Choose Helper Container Role Inside Same Pod",
                options: [
                  {
                    label: "Sidecar (Envoy / Fluent Bit)",
                    color: "green",
                    badgeText: "✓ mTLS & LOG SHIPPING",
                    description: "Intercepts traffic / tails log volumes",
                    steps: [
                      {
                        step: "S1",
                        icon: "🛡️",
                        title: "Handles Zero-Trust mTLS & Telemetry",
                        desc: "Zero TLS/Fluentd SDK dependencies in app JAR"
                      }
                    ]
                  },
                  {
                    label: "Ambassador (Cloud SQL / Twemproxy)",
                    color: "blue",
                    badgeText: "▸ LOCALHOST OUTBOUND PROXY",
                    description: "App calls localhost; proxy dials cluster",
                    steps: [
                      {
                        step: "M1",
                        icon: "🔌",
                        title: "Handles DB IAM Auth & Connection Sharding",
                        desc: "App uses simple static `localhost:5432` string"
                      }
                    ]
                  },
                  {
                    label: "Adapter (Legacy Metrics Exporter)",
                    color: "amber",
                    badgeText: "🔧 STANDARDIZE FORMAT",
                    description: "Translates weird stats -> Prometheus",
                    steps: [
                      {
                        step: "A1",
                        icon: "📊",
                        title: "Exposes Uniform `/metrics` Interface",
                        desc: "Unified Grafana monitoring across legacy & new apps"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE KUBERNETES NATIVE `initContainers` WITH `restartPolicy: Always` FOR SIDECARS",
              terminalDesc: "Notice: Kubernetes 1.29+ native sidecar support starts Envoy/Vault BEFORE app boots and stops them AFTER app finishes graceful shutdown!"
            },
            comparisonTable: {
              title: "Sidecar vs Ambassador vs Adapter Container Patterns",
              headers: ["Pattern", "Direction / Role", "Classic Real Examples"],
              rows: [
                ["**Sidecar**", "Adds infra capabilities alongside app (logs, security, sync)", "Istio Envoy proxy, Fluent Bit log shipper, Vault Agent"],
                ["**Ambassador**", "Proxies **outbound** connections cleanly over `localhost`", "GCP Cloud SQL Auth Proxy, AWS RDS Proxy, Redis Twemproxy"],
                ["**Adapter**", "Reshapes **inbound/monitoring interfaces** to common standards", "Nginx/Redis Prometheus exporter, legacy log JSON formatter"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Kubernetes Pod using an Ambassador container (`cloud-sql-proxy`) so Spring connects via localhost:\nspec:\n  containers:\n    - name: order-service\n      image: myorg/order-service:2.1\n      env:\n        - name: DB_URL\n          value: jdbc:postgresql://127.0.0.1:5432/orders  # Simple localhost!\n  initContainers:\n    - name: cloud-sql-ambassador\n      image: gcr.io/cloud-sql-connectors/cloud-sql-proxy:2\n      restartPolicy: Always  # K8s 1.29+ Native Sidecar: starts FIRST, stops LAST after app drains!\n      args: [\"my-project:us-central1:orders-db\"]",
              explanation: "Kubernetes native sidecar syntax (`initContainers` + `restartPolicy: Always`) ensures the DB proxy doesn't shut down *before* Spring Boot finishes closing connections during deployment!"
            },
            tradeoffs:
              "• **Shutdown Order Race Bug**: Prior to Kubernetes 1.29 native sidecars, sending `SIGTERM` killed Envoy or `cloud-sql-proxy` *simultaneously* with your Java container — cutting off DB sockets while Spring Boot was still draining active requests! Use native `restartPolicy: Always` sidecars or `preStop` traps cleanly.",
            followUpQuestions: [
              {
                "question": "Why did old Kubernetes Deployments drop outbound calls during shutdown when Envoy ran as a regular container?",
                "answer": "Because Kubernetes sends `SIGTERM` to *every* container in a pod in parallel! If Envoy exited in `100ms` while your Java Spring Boot app needed `10s` to finish flushing active requests, outbound DB/HTTP calls crashed immediately. Native `initContainers` with `restartPolicy: Always` keep sidecars running until the main container exits!"
              },
              {
                "question": "Compare cleanly when a container uses an **Ambassador** pattern vs **Adapter** pattern inside Kubernetes.",
                "answer": "**Ambassador** proxies outbound network dependencies (`local sharded Redis/DB router transparently exposed on localhost`); **Adapter** standardizes legacy app telemetry/log formats cleanly so Prometheus/FluentBit consume uniform outputs!"
              }
            ],
            usedInProduction:
              "Istio Ambient/Sidecars, GCP Cloud SQL Auth Proxy, HashiCorp Vault Injector, and Prometheus exporters.",
            relatedTopics: ["Service Mesh vs API Gateway", "Zero-Downtime & Graceful Shutdown", "Externalized Secrets"]
          }
        }
      ]
    }
  ]
};
