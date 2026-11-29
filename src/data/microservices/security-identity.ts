import { Category } from "@/types";

export const securityIdentityCategory: Category = {
  id: "ms-security-identity",
  title: "Security, Identity & Secrets",
  icon: "🔐",
  subTopics: [
    {
      id: "microservices-security",
      title: "OAuth2, JWT, Zero-Trust mTLS & Secrets",
      questions: [
        {
          id: "ms-com-5",
          question: "How does Microservices Security work (OAuth2, JWT, Token Relay & Zero-Trust mTLS)?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Protect microservices in two layers: **1. User Identity (OAuth2 + OIDC + JWT)** proves *who the user is* — verified at the **API Gateway** (using public JWKS keys) and passed downstream securely via **Token Relay** or a tightly scoped internal JWT. **2. Service Identity (Zero-Trust mTLS)** proves *which pod is calling* — encrypting pod-to-pod traffic with mutual X.509 certificates so compromised containers inside your network cannot impersonate `payment-service`.",
            mentalModel:
              "• **OAuth2 / JWT (User Security)**: Like checking a passenger's boarding pass and passport at the airport entrance (**API Gateway**).\n• **Zero-Trust mTLS (Service Security)**: Like requiring armored vault guards inside the bank to scan *both* their employee badges simultaneously before opening any internal door!",
            whatItIs:
              "**5-Step End-to-End Microservices Auth Flow:**\n1. **Step 1 — User Logs In at Identity Provider (Keycloak / Auth0 / Okta)**: User receives a short-lived signed **JWT Access Token** (`RS256`, `5–15 min` expiry) containing `sub` (user ID) and `scope` (`orders:write`).\n2. **Step 2 — Edge Validation at API Gateway**: Gateway verifies the JWT signature offline using the provider's cached public **JWKS endpoint** (`HTTP 401` if invalid or expired).\n3. **Step 3 — Propagate User Context Internally (Token Relay / Exchange)**:\n   - **Token Relay**: Gateway forwards the signed Bearer JWT to `order-service` and `payment-service`.\n   - **Gateway Token Exchange** (high security): Swaps external opaque/broad tokens into short-lived internal JWTs so external session tokens never travel deep inside.\n4. **Step 4 — Zero-Trust Service-to-Service Encryption (mTLS)**: Service Mesh sidecars (`Istio` / `Linkerd`) automatically authenticate both pods using short-lived X.509 certificates and block unauthorized callers (for example, `review-service` cannot POST to `payment-service`).\n5. **Step 5 — Fine-Grained Resource Server Checks**: Each microservice still runs `@PreAuthorize` checks locally on the verified JWT so an attacker bypassing the Gateway still cannot escalate permissions.",
            whyItExists:
              "Trusting every service inside a corporate network (`Trust internal VPC`) fails catastrophically if a single third-party container or plugin is compromised.",
            flowDiagram: {
              title: "Two-Layer Microservices Security: Edge JWT + Internal Zero-Trust mTLS",
              subtitle: "Verifying both the end user AND every internal service caller at every hop",
              steps: [
                {
                  step: 1,
                  icon: "🔐",
                  title: "Step 1: Client Gets Signed RS256 JWT from OAuth2 IdP",
                  desc: "Short 5–15 min Access Token TTL limits stolen-token impact"
                },
                {
                  step: 2,
                  icon: "🛡️",
                  title: "Step 2: API Gateway Validates JWT Signature Using JWKS Keys",
                  desc: "Blocks invalid/expired requests at edge before backend pods do any work",
                  highlight: true
                }
              ],
              branches: {
                condition: "Step 3: Order Service Calls Payment Service Internally",
                options: [
                  {
                    label: "Service-to-Service mTLS (Pod Identity)",
                    color: "green",
                    badgeText: "✓ ENCRYPTED MUTUAL CERTS",
                    description: "Istio Envoy / SPIFFE auto-rotation",
                    steps: [
                      {
                        step: "M1",
                        icon: "🪪",
                        title: "Both Pods Verify Each Other's Certificates",
                        desc: "AuthorizationPolicy allows ONLY order-service -> payment-service"
                      }
                    ]
                  },
                  {
                    label: "User Context Propagation (Token Relay)",
                    color: "blue",
                    badgeText: "▸ SIGNED USER CLAIMS",
                    description: "Preserves original userId + scopes",
                    steps: [
                      {
                        step: "T1",
                        icon: "🧾",
                        title: "Payment Service Enforces @PreAuthorize Scopes",
                        desc: "Defense-in-depth stops IDOR and unsigned fake header spoofing"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER TRUST UNSIGNED PLAIN HEADERS LIKE X-User-Id ALONE",
              terminalDesc: "Unless protected by strict internal mTLS + locked network policies, anyone inside the VPC could spoof X-User-Id!"
            },
            comparisonTable: {
              title: "Comparing Microservices Security Mechanisms",
              headers: ["Mechanism", "What It Proves", "Who Validates It?", "Best Used For"],
              rows: [
                ["API Gateway JWT Check", "User identity & token validity", "Gateway (via public JWKS)", "Blocking bad external requests early"],
                ["Token Relay / Exchange", "Signed user roles across hops", "Downstream Resource Servers", "Enforcing user/tenant ownership deeply"],
                ["Zero-Trust mTLS (Istio)", "Pod/Service cryptographic identity", "Envoy sidecars automatically", "Encrypting East-West internal calls"],
                ["OAuth2 Client Credentials", "App-to-app background permissions", "Auth Server + Receiving Service", "Nightly cron/worker calls with no human user"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Spring RestClient interceptor: automatically forward the validated Bearer JWT downstream\n@Bean\nRestClient relayRestClient(RestClient.Builder builder) {\n    return builder.requestInterceptor((req, body, exec) -> {\n        var auth = SecurityContextHolder.getContext().getAuthentication();\n        if (auth instanceof JwtAuthenticationToken jwt) {\n            // Passes signed user JWT to downstream service for defense-in-depth checks!\n            req.getHeaders().setBearerAuth(jwt.getToken().getTokenValue());\n        }\n        return exec.execute(req, body);\n    }).build();\n}",
              explanation: "Forwarding the signed Bearer token lets each downstream service check user roles independently instead of trusting spoofable plain headers."
            },
            tradeoffs:
              "• **JWT Revocation Latency**: Stateless JWTs stay valid until `exp` finishes — keep Access Tokens short (`5–15 min`) and store revocable Refresh Tokens safely in Redis or your Identity Provider (with Gateway BFF **Token Exchange** to hide sensitive user tokens externally).",
            followUpQuestions: [
              {
                "question": "Why is Gateway Token Exchange safer than passing raw public user JWTs through 10 internal services?",
                "answer": "External tokens may contain broad permissions or user PII. Exchanging them at the API Gateway for a narrow, short-lived internal JWT limits damage if one internal log accidentally leaks headers!"
              },
              {
                "question": "How do short-lived JWT Access Tokens (`15m`) + OAuth Refresh Tokens (`HttpOnly`) defeat stolen-token persistence without forcing constant DB lookups?",
                "answer": "API gateways validate `15m` signed JWTs statelessly (`< 0.1ms`), while Refresh rotation writes stateful audit entries (`revoking compromised families immediately`) ensuring stolen tokens expire quickly."
              }
            ],
            usedInProduction:
              "Spring Security OAuth2 Resource Server + Keycloak/Okta + Istio mTLS across banking and SaaS clouds.",
            relatedTopics: ["Stateless JWT vs BFF Cookies", "M2M Auth & SPIFFE", "Externalized Secrets"]
          }
        },
        {
          id: "ms-ops-1",
          question: "How do Externalized Configuration and Secrets Rotation work across Microservices?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Keep **100% of environment configs and secrets outside your compiled JAR / Docker image** (**12-Factor App**). That way the exact same tested Docker image deploys unchanged through Dev, Staging, and Production. Manage non-secret settings with **Kubernetes ConfigMaps** (or **Spring Cloud Config Server**), and fetch rotating passwords/API keys dynamically from **HashiCorp Vault** or **AWS Secrets Manager**.",
            mentalModel:
              "• Never weld your house locks and street address directly inside the concrete foundation (**hardcoding DB URLs/passwords in Git**).\n• Keep one standard blueprint (**Docker image**), plug in environment labels from **ConfigMaps**, and hand security guards rotating short-lived passes from a locked safe (**Vault / Secrets Manager**).",
            whatItIs:
              "**4-Step Cloud-Native Config & Secret Setup:**\n1. **Step 1 — Build Once, Deploy Everywhere (12-Factor Rule)**: Build one immutable Docker image in CI with zero environment-specific passwords inside `src/main/resources`.\n2. **Step 2 — Externalize Regular Configs**: Inject service URLs, pool sizes, and feature flags at runtime via **Kubernetes ConfigMaps / env vars** (or **Spring Cloud Config Server** backed by Git).\n3. **Step 3 — Store Secrets in Vault / Cloud Secrets Manager**: Fetch DB passwords, JWT private keys, and Stripe keys dynamically from **HashiCorp Vault** or **AWS Secrets Manager** using Pod IAM / Kubernetes ServiceAccount tokens (zero plaintext passwords in Git!).\n4. **Step 4 — Rotate Safely Without Downtime**: Prefer **rolling pod restarts** when ConfigMaps change (using tools like Stakater Reloader) instead of fragile hot-reloading, and let **Vault Dynamic Leases** rotate DB passwords smoothly.",
            whyItExists:
              "Hardcoding environment files inside JARs creates worked in Staging, crashed in Prod bugs and permanently leaks passwords into Git history.",
            flowDiagram: {
              title: "Externalized Config & Secrets Flow Into Running Pods",
              subtitle: "Separating immutable app builds from runtime configs and rotating secrets",
              steps: [
                {
                  step: 1,
                  icon: "📦",
                  title: "Step 1: CI Builds One Immutable Docker Image",
                  desc: "Zero DB URLs, API keys, or environment passwords baked inside JAR"
                },
                {
                  step: 2,
                  icon: "⚙️",
                  title: "Step 2: Inject ConfigMaps (Non-Secret) + Vault Secrets (Encrypted)",
                  desc: "K8s ServiceAccount token authenticates to Vault automatically at boot",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "🔄",
                  title: "Step 3: Config Update Triggers Clean Rolling Pod Restart",
                  desc: "Guarantees Hikari pools & static beans initialize cleanly with new values"
                }
              ],
              terminalTitle: "NEVER COMMIT .env OR PRODUCTION PASSWORDS IN GIT",
              terminalDesc: "Spring Boot 3 replaces legacy bootstrap.yml with native `spring.config.import`!"
            },
            comparisonTable: {
              title: "Configuration & Secrets Options Compared",
              headers: ["Approach", "Used For", "Dynamic Rotation?", "Security Level"],
              rows: [
                ["Hardcoded `application-prod.yml` in Git", "Never for secrets!", "Requires rebuild", "LOW (leaks forever in Git history!)"],
                ["Kubernetes ConfigMaps", "Timeouts, URLs, feature flags", "Via rolling pod update", "Standard RBAC (non-secret data only)"],
                ["Spring Cloud Config + Git", "Central version-controlled properties", "Yes (`@RefreshScope` / Cloud Bus)", "Needs Vault/encryption for sensitive keys"],
                ["HashiCorp Vault / AWS Secrets Mgr", "DB credentials, API keys, signing keys", "YES (short-lived dynamic leases)", "HIGH (Encrypted + IAM auth + audit logs)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Boot 3 Native External Config & Vault Import (application.yml):\nspring:\n  application:\n    name: order-service\n  config:\n    import:\n      - \"optional:configserver:http://config-server:8888\"\n      - \"optional:vault://\"\n  cloud:\n    vault:\n      authentication: KUBERNETES # Authenticates via K8s ServiceAccount JWT!\n      kv:\n        enabled: true",
              explanation: "Spring Boot 3 `spring.config.import` loads remote configs and Vault secrets directly on startup without legacy bootstrap dependencies."
            },
            tradeoffs:
              "• **Why Immutable Pod Restarts Beat `@RefreshScope`**: Hot-reloading `@RefreshScope` only updates explicit beans while static fields and existing Hikari pools can keep old values — rolling new Kubernetes pods cleanly avoids stale hybrid state.",
            followUpQuestions: [
              {
                "question": "Why are plain Kubernetes `Secret` objects still safer when paired with External Secrets Operator + Vault?",
                "answer": "Native K8s `Secret` values are base64-encoded (NOT encrypted at rest unless etcd encryption is enabled!) and sit permanently in cluster YAML. **External Secrets Operator** or Vault Agent pulls real encrypted, rotating secrets dynamically without saving passwords inside Git!"
              },
              {
                "question": "How does Zero-Downtime **Dual-Secret Key Rotation** prevent outage when rotating DB passwords or JWT signing keys?",
                "answer": "Never swap keys in 1 cut! Publish **BOTH Old + New keys simultaneously** (`JWKS kids: [key_v1, key_v2]`), update producers cleanly to sign with `key_v2`, wait past `1x` max token TTL (`15m`), and retire `key_v1` seamlessly!"
              }
            ],
            usedInProduction:
              "HashiCorp Vault + AWS Secrets Manager + Kubernetes ConfigMaps/Helm values across enterprise SaaS fleets.",
            relatedTopics: ["12-Factor App Principles", "Microservices Security", "Zero-Downtime Deployments"]
          }
        },
        {
          id: "ms-sec-1",
          question: "Stateless JWT vs Stateful BFF Session Cookies — how do you protect SPAs from XSS Token Theft?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Storing JWTs in browser `localStorage` leaves them completely open to JavaScript XSS theft. The cleanest modern solution combines both worlds (**BFF Token Handler Pattern**): keep **no JWT in the browser** — store an encrypted `HttpOnly`, `Secure`, `SameSite=Lax` **Session Cookie** between the React/Next.js SPA and your **BFF (Backend-for-Frontend)**, while the BFF stores the real OAuth2 tokens safely in **Redis** and translates calls into internal Bearer JWTs downstream!",
            mentalModel:
              "• **JWT in `localStorage`**: Walking around holding your cash directly in your hand where any malicious script plugin can grab it (**XSS theft**).\n• **BFF Session Cookie**: Handing the cashier a locked coat-check claim ticket (**`HttpOnly` cookie — JS cannot read it!**) while your actual wallet (**OAuth2 Access + Refresh JWT**) stays locked securely inside the BFF's Redis vault!",
            whatItIs:
              "**5-Step BFF Auth Architecture (Best of Both Worlds):**\n1. **Step 1 — User Completes OAuth2 Login**: BFF receives the `Access Token` and `Refresh Token` from Keycloak/Auth0 server-side (**never sent to browser JS**).\n2. **Step 2 — Issue Locked Cookie**: BFF stores those tokens in **Redis** keyed by `sessionId` and sets `Set-Cookie: BFF_SID=...; HttpOnly; Secure; SameSite=Lax`.\n3. **Step 3 — Browser Sends Requests Cleanly**: React/Next.js simply calls `/bff/api/orders`. Browser sends the `HttpOnly` cookie automatically (`XSS scripts cannot extract it!`).\n4. **Step 4 — BFF Attaches Internal JWT**: BFF reads the user's Access Token from Redis (refreshing silently if expired!) and forwards `Authorization: Bearer <jwt>` to internal microservices.\n5. **Step 5 — Instant Logout / Revocation**: Logging out deletes the Redis session key immediately — solving stateless JWT's slow-revocation flaw completely!",
            whyItExists:
              "Third-party npm scripts and browser extensions make `localStorage` XSS token theft a top OWASP risk, while mobile-like OAuth2 flows leave SPAs exposed without a BFF.",
            flowDiagram: {
              title: "SPA + BFF Security Pattern (HttpOnly Cookie Externally, JWT Internally)",
              subtitle: "Zero JWT exposure inside browser JavaScript + instant server-side revocation",
              steps: [
                {
                  step: 1,
                  icon: "🌐",
                  title: "Step 1: SPA -> BFF Using HttpOnly + Secure + SameSite=Lax Cookie",
                  desc: "JavaScript document.cookie CANNOT read the session token (XSS immune!)"
                },
                {
                  step: 2,
                  icon: "💾",
                  title: "Step 2: BFF Looks Up Encrypted OAuth2 JWT Inside Redis",
                  desc: "Refreshes expired access tokens silently without bothering browser",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "📡",
                  title: "Step 3: BFF Attaches Bearer JWT -> Downstream Microservices",
                  desc: "Internal services stay 100% stateless verifying JWTs cleanly!"
                }
              ],
              terminalTitle: "NEVER STORE BEARER ACCESS/REFRESH TOKENS IN BROWSER LOCALSTORAGE",
              terminalDesc: "Enable CSRF protection on the BFF for state-changing POST/PUT/DELETE cookie requests!"
            },
            comparisonTable: {
              title: "Browser Auth Options for Microservices",
              headers: ["Approach", "XSS Token Theft Safe?", "CSRF Risk?", "Instant Logout?"],
              rows: [
                ["JWT in `localStorage`", "NO (any XSS reads it instantly!)", "Immune", "NO (valid until `exp` finishes)"],
                ["JWT directly inside `HttpOnly` Cookie", "YES", "Must add CSRF token / `SameSite=Lax`", "NO (cookie holds static JWT until `exp`)"],
                ["**BFF + `HttpOnly` Cookie + Redis JWT**", "**YES** (JS sees 0 tokens!)", "Handled cleanly by BFF + `SameSite`", "**YES** (delete Redis key = immediate!)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Spring Cloud Gateway BFF with `TokenRelay` + Redis Session Store (application.yml):\nspring:\n  session:\n    store-type: redis              # Holds OAuth2 Access/Refresh tokens safely server-side!\n  cloud:\n    gateway:\n      default-filters:\n        - TokenRelay=              # Swaps browser HttpOnly cookie -> Bearer JWT internally!",
              explanation: "Spring Cloud Gateway paired with `spring-boot-starter-oauth2-client` + `TokenRelay` implements the complete OAuth2 BFF pattern cleanly out of the box."
            },
            tradeoffs:
              "• **Redis Hop & Cookie CSRF**: The BFF performs one tiny sub-millisecond Redis session lookup per external request and requires CSRF tokens (or custom headers + `SameSite=Strict/Lax`) for cookie-based mutations.",
            followUpQuestions: [
              {
                "question": "If external browsers use Cookies with BFF, don't internal microservices become stateful again?",
                "answer": "Only the thin **BFF edge** tracks the browser session in Redis! Every microservice behind it (`Order`, `Payment`, `Inventory`) remains **100% stateless** receiving standard `Authorization: Bearer <jwt>` tokens."
              },
              {
                "question": "Why can attackers read tokens inside `localStorage`, and how does **`SameSite=Lax + HttpOnly + Secure`** Cookie BFF lock down browser SPAs?",
                "answer": "Any malicious third-party npm analytics script (`XSS`) reads `localStorage.getItem('token')` effortlessly! `HttpOnly` blocks JS visibility 100%, `Secure` enforces TLS, and `SameSite=Lax/Strict` blocks cross-origin CSRF forgery automatically."
              }
            ],
            usedInProduction:
              "OAuth 2.0 for Browser-Based Applications Best Current Practice (IETF), Duende BFF, and Spring Security OAuth2 Gateway BFFs.",
            relatedTopics: ["OAuth2, JWT & Zero-Trust mTLS", "API Gateway & BFF", "Edge Security & CSRF"]
          }
        },
        {
          id: "ms-sec-2",
          question: "How does Service-to-Service M2M Auth work (OAuth2 Client Credentials, SPIFFE & HMAC Signing)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "When background jobs or cron workers call another microservice with **no human user involved** (Machine-to-Machine), never share static global admin passwords! Choose **1. OAuth2 `client_credentials` Grant** (service trades its client secret/cert for a scoped JWT), **2. Cryptographic Workload Identity (`mTLS / SPIFFE`)** issued automatically by Kubernetes/Istio, or **3. HMAC Request Signing** (`Timestamp + Body Digest`) for external partner webhooks.",
            mentalModel:
              "• **Human User Auth**: Showing Sarah's driver's license.\n• **Machine-to-Machine Auth**: A delivery truck (`billing-cron-pod`) scanning its automated warehouse transponder (`client_credentials` JWT or SPIFFE X.509 certificate) that proves *this exact pod* is allowed only to `POST /invoices/generate` for the next 15 minutes!",
            whatItIs:
              "**Comparing the 3 M2M Service Identity Mechanisms:**\n1. **OAuth2 Client Credentials Flow (App-to-App JWT)**:\n   - Step 1: `billing-worker` calls Auth Server with `grant_type=client_credentials`, `client_id`, and `client_secret` (cached safely until near expiry).\n   - Step 2: Auth Server returns a short-lived M2M JWT with narrow scopes (`scope=ledger:read`).\n   - Step 3: Receiving service checks `@PreAuthorize(\"hasAuthority('SCOPE_ledger:read')\")`.\n2. **SPIFFE / Istio Zero-Trust Workload Identity (Passwordless Cloud Standard)**:\n   - Kubernetes ServiceAccounts automatically receive short-lived X.509 certs (`spiffe://cluster.local/ns/prod/sa/order-svc`) rotated every hour — **zero shared secrets or passwords to leak**!\n3. **HMAC-SHA256 Request Signing (External Partner Webhooks)**:\n   - Stripe/GitHub/partners sign `timestamp + \".\" + requestBody` with a shared secret header (`X-Signature`). Prevents body tampering and replay attacks without OAuth2 servers.",
            whyItExists:
              "Static shared API keys (`X-Internal-Secret: supersecret123`) get copied across dozens of services, never rotate, and give total admin access if leaked in one log file.",
            flowDiagram: {
              title: "Machine-to-Machine (M2M) Authentication Options",
              subtitle: "Securing cron jobs, Kafka consumers, and webhook receivers without static admin secrets",
              steps: [
                {
                  step: 1,
                  icon: "🤖",
                  title: "Step 1: Background Service Initiates Call Without a User JWT",
                  desc: "Needs verifiable machine identity + tight least-privilege permissions"
                }
              ],
              branches: {
                condition: "Step 2: Choose Mechanism Based on Network Topology",
                options: [
                  {
                    label: "Internal Cluster (Istio / SPIFFE)",
                    color: "green",
                    badgeText: "✓ PASSWORDLESS mTLS",
                    description: "Auto-rotated X.509 SPIFFE IDs",
                    steps: [
                      {
                        step: "S1",
                        icon: "🪪",
                        title: "Pod Presents SPIFFE Workload Certificate Automatically",
                        desc: "Zero client secrets or Auth Server hops needed per call!"
                      }
                    ]
                  },
                  {
                    label: "Cross-Network / Scoped API (OAuth2 Client Creds)",
                    color: "blue",
                    badgeText: "▸ SCOPED M2M JWT",
                    description: "Caches short-lived token -> verifies scopes",
                    steps: [
                      {
                        step: "O1",
                        icon: "🔑",
                        title: "Spring AuthorizedClient Sends Scoped Bearer JWT",
                        desc: "Enforces fine-grained `SCOPE_inventory:write` permissions"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER SHARE ONE GOD-MODE INTERNAL API KEY ACROSS ALL SERVICES",
              terminalDesc: "Always issue unique per-caller identities with least-privilege scopes so compromise is isolated"
            },
            comparisonTable: {
              title: "M2M Service Authentication Mechanisms",
              headers: ["Method", "Secret Stored?", "Fine-Grained Scopes?", "Best Fit"],
              rows: [
                ["Static Shared API Key", "Long-lived plaintext key", "Coarse", "Avoid internally; use only for basic external tiers"],
                ["**OAuth2 `client_credentials`**", "Client Secret (or mTLS client cert)", "**YES (`SCOPE_...`)**", "Cross-cluster APIs & background workers calling protected resources"],
                ["**SPIFFE / mTLS Mesh**", "**NO secrets in app!** (auto cert)", "Service-level rules (`AuthorizationPolicy`)", "Pod-to-pod internal traffic inside Kubernetes"],
                ["**HMAC-SHA256 Signing**", "Shared signing key + timestamp", "Per partner webhook", "Verifying Stripe/Twilio/partner webhooks"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Verify incoming Stripe/Partner Webhook safely against forgery + replay attacks:\npublic boolean isValidWebhook(String rawBody, String timestampHeader, String sigHeader, String secret) {\n    // Step 1: Reject stale timestamps (> 5 minutes old) to block Replay Attacks!\n    long ts = Long.parseLong(timestampHeader);\n    if (Math.abs(Instant.now().getEpochSecond() - ts) > 300) return false;\n\n    // Step 2: Recompute HMAC-SHA256(\"timestamp.rawBody\") and compare in constant time!\n    String expected = hmacSha256Hex(secret, timestampHeader + \".\" + rawBody);\n    return MessageDigest.isEqual(expected.getBytes(), sigHeader.getBytes()); // Blocks timing attacks!\n}",
              explanation: "Notice `MessageDigest.isEqual` performs constant-time comparison to defeat timing attacks, while the timestamp window blocks old captured webhook replays."
            },
            tradeoffs:
              "• **OAuth2 Auth Server Single Point of Failure**: Cache OAuth2 `client_credentials` tokens properly (`expires_in - 60s`) inside Spring `OAuth2AuthorizedClientManager` so services don't hit Keycloak on every single API call.",
            followUpQuestions: [
              {
                "question": "Why use `MessageDigest.isEqual()` instead of `.equals()` when comparing HMAC webhook signatures?",
                "answer": "`String.equals()` returns `false` on the very first mismatched byte, leaking timing side-channel clues an attacker can probe to forge signatures byte by byte. `MessageDigest.isEqual()` always scans all bytes in constant time!"
              },
              {
                "question": "How does **SPIFFE / SPIRE Workload Identity** eliminate hardcoded static AWS/API secrets in Kubernetes Pods cleanly?",
                "answer": "SPIRE attests Pod UID/ServiceAccount cryptographically via kubelet and rotates short-lived X.509 SVID certificates automatically every few minutes cleanly into Envoy sidecars (`zero static secret keys ever exist!`)."
              }
            ],
            usedInProduction:
              "Stripe/Slack webhook verification (HMAC), AWS IAM Roles Anywhere / SPIFFE, and Spring Security OAuth2 Client Credentials.",
            relatedTopics: ["OAuth2, JWT & Zero-Trust mTLS", "Edge API Security", "Externalized Secrets"]
          }
        },
        {
          id: "ms-sec-3",
          question: "Edge API Security Best Practices (Replay Prevention, CORS, PII Scrubbing & WAF)?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer:
              "Harden the outer perimeter at your **API Gateway + WAF** so internal services aren't hit with noisy attacks: **1. Strict CORS allowlists** (`never wildcard * with credentials`), **2. Web Application Firewall (WAF)** filtering SQLi/XSS bots, **3. Replay Prevention** (`Timestamp + Nonce` in Redis or TLS + short JWTs), **4. Request size & schema validation**, and **5. PII Scrubbing** so credit cards, passwords, and tokens never land in logs or traces.",
            mentalModel:
              "• Security isn't one big front lock (**Defense-in-Depth**):\n  - **WAF / Cloudflare**: Airport outer fence keeping bots away.\n  - **Strict CORS & Size Caps**: Bouncer blocking unauthorized websites and oversized 500MB JSON bombs.\n  - **PII Log Masking**: Automatically crossing out passport numbers cleanly before filing security logs!",
            whatItIs:
              "**5-Step Checklist to Harden Every Microservices Perimeter:**\n1. **Step 1 — Restrict Payload Sizes & Rate Limits**: Reject massive payloads (`max 1–2MB` unless file upload presigned S3!) and abusive bursts (`HTTP 429`) before hitting JVM deserializers.\n2. **Step 2 — Configure Exact CORS Allowlists**: Explicitly list `https://app.company.com`. Never echo dynamic `Origin` headers or use `*` alongside `Allow-Credentials: true`.\n3. **Step 3 — Stop Replay Attacks on Sensitive Endpoints**: Require an `X-Timestamp` (reject if `> 60s` old) + unique `X-Nonce` stored in Redis `SET NX EX 120` on critical transfers alongside HTTPS.\n4. **Step 4 — Validate & Strip Unknown Input Early**: Reject invalid field types at Gateway/Controller borders with `@Valid` + RFC 7807 error responses (never echo internal Java stack traces to callers!).\n5. **Step 5 — Mask Sensitive PII in Logs, Traces & Errors**: Scrub `password`, `Authorization`, `ssn`, and card PANs before exporting to Loki/ELK/OpenTelemetry.",
            whyItExists:
              "A single unvalidated 500MB JSON payload, leaked stack trace, or debug dump logging raw `Authorization: Bearer ...` headers creates major security incidents.",
            flowDiagram: {
              title: "5-Layer Edge Security Funnel Before Traffic Hits Business Pods",
              subtitle: "Stripping bots, oversized JSONs, replayed requests, and unsafe headers cleanly",
              steps: [
                {
                  step: 1,
                  icon: "🌩️",
                  title: "Step 1: CDN & WAF Blocks Bots, DDoS & Known SQLi/XSS Payloads",
                  desc: "Cloudflare / AWS WAF drops garbage traffic before it touches cluster compute"
                },
                {
                  step: 2,
                  icon: "🚪",
                  title: "Step 2: API Gateway Enforces CORS, Rate Limit, Max Size & Nonce",
                  desc: "Rejects stale timestamps, replayed Nonces, and expired JWTs early",
                  highlight: true
                },
                {
                  step: 3,
                  icon: "🧹",
                  title: "Step 3: Microservice Validates Input & Scrubs PII Before Logging",
                  desc: "Returns clean RFC 7807 ProblemDetail without exposing stack traces"
                }
              ],
              terminalTitle: "NEVER RETURN INTERNAL STACK TRACES OR SQL ERRORS TO EXTERNAL CLIENTS",
              terminalDesc: "Log full exceptions internally paired with `traceId`, return ONLY generic error message + traceId to caller!"
            },
            comparisonTable: {
              title: "Common Edge Security Threats & Exact Controls",
              headers: ["Threat / Mistake", "What Goes Wrong", "Production Fix"],
              rows: [
                ["CORS Wildcard + Credentials", "Malicious websites read user data cross-origin", "Strict allowlist `https://app.domain.com` + explicit methods"],
                ["Missing Request Body Limit", "100MB nested JSON crashes Jackson JVM heap", "Cap Gateway max body (`2MB`) + use S3 presigned URLs for files"],
                ["Captured Request Replay", "Attacker resends captured money-transfer request", "HTTPS + short `Timestamp` + Redis-backed single-use `Nonce`"],
                ["PII & JWTs in Logs/Errors", "Log viewers steal active customer sessions/cards", "Logback/OTel regex maskers + return RFC 7807 ProblemDetail only"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Replay attack guard for high-security endpoints (Timestamp + single-use Nonce in Redis):\npublic void verifyFreshRequest(String timestampHeader, String nonce) {\n    long ageSeconds = Math.abs(Instant.now().getEpochSecond() - Long.parseLong(timestampHeader));\n    if (ageSeconds > 60) {\n        throw new SecurityException(\"Expired request timestamp\"); // Reject stale replay!\n    }\n    Boolean firstUse = redis.opsForValue().setIfAbsent(\"nonce:\" + nonce, \"1\", Duration.ofSeconds(120));\n    if (Boolean.FALSE.equals(firstUse)) {\n        throw new SecurityException(\"Duplicate request nonce detected\"); // Reject fast replay!\n    }\n}",
              explanation: "Checking a `60s` timestamp window together with a Redis `SET NX` expiring after `120s` makes captured API replay impossible without unbounded storage."
            },
            tradeoffs:
              "• **Clock Skew Between Client & Server**: Mobile device clocks can drift by minutes — allow generous `60–300s` windows or sign using server-provided challenge nonces rather than trusting client wall clocks strictly.",
            followUpQuestions: [
              {
                "question": "Why are Presigned S3 URLs far safer and faster than routing 50MB file uploads through your API Gateway & microservices?",
                "answer": "Streaming huge binary uploads through API Gateway + microservices wastes precious JVM heap buffers and ties up worker threads for seconds. Issuing a tiny `1KB` signed S3 upload URL lets browsers upload directly to AWS S3 securely and notify your backend cleanly via webhook/callback!"
              },
              {
                "question": "Why must Webhook / Public File Upload Endpoints enforce **Payload Size Caps + Streaming Malware/SSRF Allowlists** cleanly at edge?",
                "answer": "Unbounded JSON/multipart uploads cause JVM OOM crashes, while user-supplied webhook/avatar URLs (`http://169.254.169.254/latest/meta-data/`) hijack backend pods via SSRF unless DNS-resolved IPs block private RFC1918 ranges!"
              }
            ],
            usedInProduction:
              "Cloudflare WAF + Kong/Envoy Gateway + S3 Presigned Uploads + PCI-compliant Logback PII redaction.",
            relatedTopics: ["Stateless JWT vs BFF Cookies", "OAuth2 & Zero-Trust mTLS", "Observability & Audit Logs"]
          }
        }
      ]
    }
  ]
};
