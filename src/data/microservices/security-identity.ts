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
              "Protect microservices in two layers: OAuth2 and JWT verify who the end user is at the API Gateway and pass signed claims downstream via Token Relay, while Zero-Trust mTLS encrypts pod-to-pod traffic with mutual certificates so compromised containers cannot impersonate other services.",
            mentalModel:
              "• **OAuth2 / JWT (User Security)**: Like checking a passenger's boarding pass and passport at the airport entrance (the **API Gateway**).\n• **Zero-Trust mTLS (Service Security)**: Like requiring two armored vault guards inside a bank to scan both of their employee badges simultaneously before any internal door opens.",
            whatItIs:
              "**5-Step End-to-End Microservices Auth Flow:**\n1. **User Logs In at the Identity Provider (Keycloak / Auth0 / Okta)**: The client receives a short-lived signed **JWT Access Token** (`RS256`, 5–15 min expiry) carrying `sub` (user ID) and `scope` (`orders:write`).\n2. **Offline Verification at the API Gateway**: The Gateway verifies the JWT signature locally using the provider's cached public keys (**JWKS endpoint**, a JSON list of public signing keys) and rejects bad or expired tokens with `HTTP 401` before backend pods do any work.\n3. **Propagate User Context Internally (Token Relay vs Token Exchange)**:\n   - **Token Relay**: The Gateway forwards the signed `Bearer` JWT to `order-service` and `payment-service`.\n   - **Token Exchange** (higher security): The Gateway swaps a broad external token for a narrow, short-lived internal JWT so external tokens never travel deep inside the cluster.\n4. **Zero-Trust Service-to-Service Encryption (mTLS)**: Service mesh sidecars like Istio Envoy automatically verify X.509 certificates on *both* pods and enforce policies (for example, allowing `order-service` to call `payment-service`, while blocking `review-service`).\n5. **Defense-in-Depth Resource Server Checks**: Each microservice still validates the JWT and runs `@PreAuthorize` checks locally so an attacker bypassing the Gateway cannot escalate permissions.",
            whyItExists:
              "Trusting every call inside a private corporate network fails catastrophically if a single third-party container or dependency is compromised. Verifying both the end user's token and the calling pod's cryptographic certificate blocks lateral movement and header-spoofing attacks.",
            internalWorking:
              "1. **JWKS Key Caching**: The API Gateway fetches the IdP's public keys once (`/.well-known/jwks.json`), matches the JWT header's `kid` (Key ID), and verifies the `RS256` signature in memory in under 0.1ms.\n2. **mTLS Sidecar Handshake**: An Envoy sidecar intercepts outbound pod TCP traffic, completes mutual TLS using auto-rotated SPIFFE X.509 certificates, and checks `AuthorizationPolicy` rules before forwarding to the target container.",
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
              "• **Advantages**: Stateless JWT verification scales horizontally without central session bottlenecks, while sidecar mTLS encrypts east-west traffic with zero app code changes.\n• **Limitations & Pitfalls**: Stateless JWTs stay valid until `exp` expires—keep Access Tokens short (5–15 min), store revocable Refresh Tokens in Redis or your IdP, and watch out for the ~1–2ms sidecar CPU overhead of mTLS.",
            importantTakeaways: [
              "Never trust unsigned plain headers like `X-User-Id` alone unless strict internal mTLS and network policies lock down who can send them.",
              "Validate JWTs at the API Gateway *and* enforce fine-grained `@PreAuthorize` checks inside each downstream microservice.",
              "Keep Access Tokens short-lived (5–15 minutes) so stolen tokens expire quickly."
            ],
            followUpQuestions: [
              {
                "question": "Why is Gateway Token Exchange safer than passing raw public user JWTs through 10 internal services?",
                "answer": "External tokens often carry broad permissions or user PII. Exchanging them at the API Gateway for a narrow, short-lived internal JWT limits blast radius if an internal log or downstream service accidentally leaks headers."
              },
              {
                "question": "How do short-lived JWT Access Tokens (15m) + OAuth Refresh Tokens (`HttpOnly`) defeat stolen-token persistence without forcing constant DB lookups?",
                "answer": "API gateways verify 15-minute signed JWTs statelessly in under 0.1ms via cached JWKS keys, while Refresh Token rotation writes stateful audit entries so compromised token families can be revoked immediately and stolen access tokens expire quickly."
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
              "Keep all environment configs and secrets outside your compiled JAR and Docker image so the exact same build deploys unchanged across Dev, Staging, and Production. Inject non-secret settings via ConfigMaps, and pull rotating credentials dynamically from HashiCorp Vault or AWS Secrets Manager.",
            mentalModel:
              "• Never weld your street address and door locks into a house's concrete foundation (hardcoding DB URLs and passwords in Git).\n• Keep one standardized blueprint (your Docker image), plug in environment labels from **ConfigMaps** at startup, and hand security guards rotating short-lived passes from a locked safe (**Vault or Secrets Manager**).",
            whatItIs:
              "**4-Step Cloud-Native Config & Secret Setup:**\n1. **Build Once, Deploy Everywhere (12-Factor App)**: Compile one immutable Docker image in CI with zero environment-specific passwords inside `src/main/resources`.\n2. **Externalize Regular Configs**: Inject service URLs, pool sizes, and feature flags at runtime via **Kubernetes ConfigMaps** (or **Spring Cloud Config Server** backed by Git).\n3. **Store Secrets in Vault or a Cloud Secrets Manager**: Fetch database passwords, JWT private keys, and Stripe API keys dynamically from **HashiCorp Vault** or **AWS Secrets Manager** using Pod IAM or Kubernetes ServiceAccount tokens—zero plaintext secrets in Git.\n4. **Rotate Safely Without Downtime**: Prefer **rolling pod restarts** when configs change (automated via tools like Stakater Reloader) rather than fragile hot-reloading, and use **Dual-Secret Rotation** or Vault dynamic database leases so old and new credentials overlap cleanly.",
            whyItExists:
              "Hardcoding environment files inside JARs causes 'worked in Staging, crashed in Production' drift and leaks passwords permanently into Git history. Externalizing configs and rotating secrets dynamically ensures environments match and leaked keys can be revoked fast.",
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
              "• **Advantages**: One immutable artifact eliminates environment-specific build bugs, while Vault dynamic leases rotate credentials automatically with full audit trails.\n• **Limitations & Pitfalls**: Hot-reloading via `@RefreshScope` only updates explicitly annotated beans while static fields and existing Hikari connection pools keep stale values—rolling pod restarts cleanly avoid half-updated state.",
            importantTakeaways: [
              "Never commit `.env` files or production credentials to Git—even deleted commits stay in Git history.",
              "Plain Kubernetes `Secret` manifests are only base64-encoded by default; pair them with Vault or External Secrets Operator.",
              "Rotate JWT signing keys and DB passwords using Dual-Secret overlap so in-flight requests never fail."
            ],
            followUpQuestions: [
              {
                "question": "Why are plain Kubernetes `Secret` objects safer when paired with External Secrets Operator and Vault?",
                "answer": "Native Kubernetes `Secret` values are only base64-encoded (not encrypted at rest unless etcd KMS encryption is enabled) and risk leaking if stored in cluster YAML. **External Secrets Operator** or Vault Agent pulls encrypted, rotating secrets dynamically without saving passwords in Git."
              },
              {
                "question": "How does zero-downtime Dual-Secret Key Rotation prevent outages when rotating DB passwords or JWT signing keys?",
                "answer": "Never swap keys in one hard cut. Publish both old and new keys simultaneously (for example, `JWKS` listing `[key_v1, key_v2]`), switch producers to sign with `key_v2`, wait past one full max token TTL (15m), and then retire `key_v1`."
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
              "Storing JWTs in browser `localStorage` leaves them wide open to JavaScript XSS theft. The safest pattern uses a Backend-for-Frontend (BFF) that stores real OAuth2 tokens in Redis and issues only an `HttpOnly`, `Secure`, `SameSite=Lax` cookie to the browser, attaching a Bearer JWT downstream.",
            mentalModel:
              "• **JWT in `localStorage`**: Walking around holding cash in your open hand where any malicious script plugin can grab it (**XSS theft**).\n• **BFF Session Cookie**: Handing a cashier a locked coat-check ticket (**`HttpOnly` cookie** that JavaScript cannot read) while your real wallet (**OAuth2 Access and Refresh JWTs**) stays locked inside the BFF's Redis vault.",
            whatItIs:
              "**5-Step BFF Auth Architecture (Best of Both Worlds):**\n1. **Server-Side OAuth2 Login**: The BFF completes the OAuth2 login flow with Keycloak or Auth0 and receives the `Access Token` and `Refresh Token` server-side—neither token ever touches browser JavaScript.\n2. **Issue a Locked Session Cookie**: The BFF stores those tokens in **Redis** under a random `sessionId` and returns `Set-Cookie: BFF_SID=...; HttpOnly; Secure; SameSite=Lax`.\n3. **Browser Calls the BFF**: Your React or Next.js SPA calls `/bff/api/orders`, and the browser attaches the `HttpOnly` cookie automatically (`XSS` scripts cannot read `document.cookie`).\n4. **BFF Attaches the Internal JWT**: The BFF looks up the user's Access Token in Redis (silently refreshing it if expired) and forwards `Authorization: Bearer <jwt>` to internal microservices.\n5. **Instant Logout and Revocation**: Logging out deletes the Redis session key immediately, solving stateless JWT's slow-revocation flaw.",
            whyItExists:
              "Third-party npm analytics scripts and malicious browser extensions make `localStorage` XSS token theft a top web vulnerability. A BFF keeps sensitive OAuth2 tokens off the browser completely while allowing internal microservices to stay stateless.",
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
              "• **Advantages**: Browser JavaScript sees zero tokens, refresh tokens stay safe in Redis, and logout revocation is instant.\n• **Limitations & Pitfalls**: Every external request adds one sub-millisecond Redis lookup at the BFF edge, and cookie-based mutations require CSRF tokens plus `SameSite=Lax` or `Strict` protection.",
            importantTakeaways: [
              "Never store Access or Refresh JWTs in browser `localStorage` or `sessionStorage`.",
              "The BFF keeps only the edge stateful in Redis—all downstream microservices stay 100% stateless with Bearer JWTs.",
              "Always pair `HttpOnly` cookies with `Secure`, `SameSite=Lax`, and CSRF protection on state-changing requests."
            ],
            followUpQuestions: [
              {
                "question": "If external browsers use Cookies with BFF, don't internal microservices become stateful again?",
                "answer": "Only the thin **BFF edge** tracks the browser session in Redis. Every microservice behind it (`Order`, `Payment`, `Inventory`) remains 100% stateless, validating standard `Authorization: Bearer <jwt>` tokens."
              },
              {
                "question": "Why can attackers read tokens inside `localStorage`, and how does an `HttpOnly` + `Secure` + `SameSite=Lax` BFF cookie protect SPAs?",
                "answer": "Any injected script (`XSS`) can call `localStorage.getItem('token')` and exfiltrate it immediately. `HttpOnly` blocks JavaScript from reading the cookie, `Secure` enforces HTTPS, and `SameSite=Lax` (paired with CSRF tokens) blocks cross-origin request forgery."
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
              "When background jobs or cron workers call another microservice with no human user involved, avoid static shared API keys. Use OAuth2 `client_credentials` for scoped machine JWTs, SPIFFE/mTLS workload certificates inside Kubernetes, or HMAC-SHA256 signatures with timestamps for partner webhooks.",
            mentalModel:
              "• **Human User Auth**: Showing Sarah's driver's license at the door.\n• **Machine-to-Machine Auth**: A delivery truck (`billing-cron-pod`) scanning an automated warehouse transponder (`client_credentials` JWT or SPIFFE certificate) that proves this specific pod may only call `POST /invoices/generate` for the next 15 minutes.",
            whatItIs:
              "**3 Ways to Authenticate Machine-to-Machine (M2M) Calls:**\n1. **OAuth2 Client Credentials Flow (Scoped Machine JWT)**:\n   - `billing-worker` authenticates to the Auth Server with `grant_type=client_credentials`, `client_id`, and `client_secret`, caching the returned token until near expiry.\n   - The Auth Server issues a short-lived JWT carrying narrow permissions (`scope=ledger:read`), which the receiving service enforces via `@PreAuthorize(\"hasAuthority('SCOPE_ledger:read')\")`.\n2. **SPIFFE / Istio Workload Identity (Passwordless Kubernetes Standard)**:\n   - Kubernetes pods automatically receive short-lived X.509 certificates (`spiffe://cluster.local/ns/prod/sa/order-svc`) rotated hourly—no client secrets or passwords exist in app config.\n3. **HMAC-SHA256 Request Signing (External Partner Webhooks)**:\n   - Partners like Stripe or GitHub sign `timestamp + \".\" + requestBody` with a shared secret in an `X-Signature` header. Rejecting stale timestamps (> 5 min) stops replay attacks, while constant-time comparison (`MessageDigest.isEqual`) stops timing leaks.",
            whyItExists:
              "Static shared API keys (`X-Internal-Secret: supersecret123`) get copied across dozens of repositories, rarely rotate, and grant broad admin access if leaked in a single log file. Scoped M2M tokens and cryptographic workload identities limit blast radius to one caller.",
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
              "• **Advantages**: Least-privilege scopes and short-lived certificates eliminate long-lived god-mode secrets.\n• **Limitations & Pitfalls**: Calling an OAuth2 Auth Server on every outbound job request creates a bottleneck and single point of failure—always cache `client_credentials` tokens (`expires_in - 60s`) via Spring's `OAuth2AuthorizedClientManager`.",
            importantTakeaways: [
              "Never share one static internal API key across multiple microservices.",
              "Cache OAuth2 `client_credentials` tokens locally until ~60 seconds before expiry instead of hitting the Auth Server per call.",
              "Use constant-time comparison (`MessageDigest.isEqual`) and a timestamp window when verifying HMAC webhook signatures."
            ],
            followUpQuestions: [
              {
                "question": "Why use `MessageDigest.isEqual()` instead of `.equals()` when comparing HMAC webhook signatures?",
                "answer": "`String.equals()` exits early on the very first mismatched byte, leaking timing clues an attacker can probe to guess valid signatures byte by byte. `MessageDigest.isEqual()` scans all bytes in constant time."
              },
              {
                "question": "How does SPIFFE / SPIRE Workload Identity eliminate hardcoded static secrets in Kubernetes Pods?",
                "answer": "SPIRE verifies each Pod's Kubernetes ServiceAccount cryptographically via `kubelet` and injects auto-rotating short-lived X.509 certificates straight into Envoy sidecars, so no static passwords or client secrets ever sit on disk."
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
              "Harden your outer perimeter at the WAF and API Gateway before traffic reaches internal pods. Enforce strict CORS allowlists, cap payload sizes, guard sensitive mutations against replay with timestamps and Redis nonces, and scrub PII from logs and error responses.",
            mentalModel:
              "• Edge security relies on concentric defense layers:\n  - **WAF / CDN**: The airport outer fence blocking bots and SQL injection scanners.\n  - **Strict CORS & Size Caps**: The doorway bouncer rejecting unauthorized domains and 500MB JSON bombs.\n  - **PII Log Masking**: Automatically blacking out passport numbers before filing security logs.",
            whatItIs:
              "**5-Step Checklist to Harden Every Microservices Perimeter:**\n1. **Cap Payload Sizes and Rate Limits Early**: Reject oversized bodies (e.g., max `1–2MB` at the Gateway; route large file uploads via S3 presigned URLs) and enforce `HTTP 429` rate limits before requests reach JVM JSON parsers.\n2. **Configure Exact CORS Allowlists**: Explicitly allow trusted origins like `https://app.company.com`. Never echo arbitrary `Origin` headers or pair wildcard `*` with `Allow-Credentials: true`.\n3. **Stop Replay Attacks on Sensitive Endpoints**: Over HTTPS, require an `X-Timestamp` header (rejecting requests older than 60s) plus a single-use `X-Nonce` stored in Redis with `SET NX EX 120` so captured payment requests cannot be replayed.\n4. **Validate Schemas and Hide Internal Errors**: Validate inputs at the border (`@Valid`) and return standardized RFC 7807 `ProblemDetail` errors—never expose Java stack traces or SQL messages to clients.\n5. **Scrub PII Before Exporting Telemetry**: Redact `password`, `Authorization`, SSNs, and credit card numbers in Logback and OpenTelemetry exporters so sensitive data never lands in ELK or Grafana.",
            whyItExists:
              "A single unvalidated 500MB JSON payload can crash JVM services with OutOfMemory errors, while debug logs dumping raw `Authorization` headers or card numbers create major compliance breaches. Filtering abuse at the edge protects both cluster stability and customer privacy.",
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
              "• **Advantages**: Blocking oversized payloads, bots, and replayed requests at the edge saves backend compute and shrinks audit scope.\n• **Limitations & Pitfalls**: Mobile device clocks can drift by minutes—allow a generous `60–300s` timestamp window or use server-issued challenge nonces so legitimate users aren't falsely rejected.",
            importantTakeaways: [
              "Never combine `Access-Control-Allow-Origin: *` with `Allow-Credentials: true` or echo unvalidated `Origin` headers.",
              "Use S3 presigned URLs for large file uploads instead of streaming 50MB blobs through your API Gateway and JVM heap.",
              "Return generic RFC 7807 `ProblemDetail` errors with a `traceId` externally while keeping stack traces in PII-scrubbed internal logs."
            ],
            followUpQuestions: [
              {
                "question": "Why are Presigned S3 URLs far safer and faster than routing 50MB file uploads through your API Gateway & microservices?",
                "answer": "Streaming huge binary uploads through your API Gateway and microservices ties up worker threads and risks JVM heap pressure. Issuing a tiny signed S3 upload URL lets clients upload directly to S3 and notify your backend cleanly via a webhook or callback."
              },
              {
                "question": "Why must public file upload or webhook URL endpoints enforce payload size caps and SSRF IP allowlists?",
                "answer": "Unbounded multipart uploads cause JVM OutOfMemory crashes, while user-supplied callback URLs (such as `http://169.254.169.254/latest/meta-data/`) can trick backend pods into leaking cloud IAM metadata via SSRF unless resolved IPs block private RFC1918 and link-local ranges."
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
