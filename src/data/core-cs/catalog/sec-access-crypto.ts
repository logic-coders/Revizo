import { CoreCSTopic } from "@/types/core-cs";

export const SEC_ACCESS_CRYPTO_TOPICS: CoreCSTopic[] = [
  {
    id: "sec-t-fundamentals-access",
    title: "Security Foundations & Access Control",
    moduleId: "sec-mod-iam",
    moduleTitle: "Module 1 · Security Foundations & Access Control",
    summary:
      "Core cybersecurity principles including the CIA Triad, AAA identity lifecycle (Identification, Authentication, Authorization, Accounting), access control models (DAC, MAC, RBAC, ABAC), and credential hardening with MFA.",
    concepts: [
      {
        id: "sec-fundamentals",
        title: "Information Security Fundamentals",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Security Principles",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Information security is the practice of protecting digital and physical data assets from unauthorized access, disclosure, alteration, disruption, or destruction by managing risk across people, processes, and technology.",
        whyItExists:
          "Software systems expose APIs, databases, and networks over untrusted channels; without structured risk reduction (Threat × Vulnerability × Impact), a single misconfiguration or exposed endpoint can compromise an entire organization.",
        howItWorks:
          "1. Asset Inventory: Classify critical assets (customer PII, signing keys, source code) by sensitivity.\n2. Threat & Vulnerability Modeling: Identify threat actors and weaknesses (unpatched TLS, weak passwords) that could be exploited.\n3. Defense-in-Depth Controls: Layer preventive (firewalls, RBAC), detective (IDS, SIEM logs), and corrective (backups, incident response) safeguards.\n4. Residual Risk Acceptance: Measure risk $= \\text{Likelihood} \\times \\text{Impact}$ and enforce least privilege and fail-safe defaults.",
        keyDetails: [
          "Risk formula: $\\text{Risk} = \\text{Threat} \\times \\text{Vulnerability} \\times \\text{Asset Impact}$; security aims to reduce risk to an acceptable threshold, never absolute zero.",
          "Principle of Least Privilege (PoLP): Grant every user, process, or service only the minimum permissions strictly needed for its task.",
          "Defense-in-Depth: Never rely on a single perimeter; combine network segmentation, strong identity checks, encryption at rest, and audit logging.",
          "Fail-Safe Defaults: Deny access by default unless explicitly permitted by policy."
        ],
        workedExample: {
          title: "Payment API Risk Triage Using Defense-in-Depth",
          scenario:
            "An e-commerce checkout service stores card tokens in PostgreSQL. An attacker discovers a debug endpoint `/admin/export` left unauthenticated on port 8080.",
          expectedOutcome:
            "With fail-safe defaults and least privilege: (1) firewall blocks external port 8080, (2) API gateway requires a valid OAuth2 JWT with `admin:export` scope, and (3) DB role `checkout_app` lacks `SELECT` on raw vault tables—preventing data exfiltration even if one layer fails."
        },
        visual: {
          title: "Defense-in-Depth Concentric Control Layers",
          caption: "Multiple independent security controls protect the core database asset.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "edge",
                title: "Perimeter",
                subtitle: "WAF & Firewall",
                items: ["Block port 8080", "Rate limit IP"],
                tone: "warn"
              },
              {
                id: "iam",
                title: "Identity Layer",
                subtitle: "AuthN + AuthZ",
                items: ["Verify JWT + MFA", "Check RBAC scope"],
                tone: "accent"
              },
              {
                id: "app",
                title: "Application",
                subtitle: "Least Privilege",
                items: ["Parameterized SQL", "Input validation"],
                tone: "neutral"
              },
              {
                id: "data",
                title: "Core Data",
                subtitle: "AES-256 + Audit",
                items: ["Encrypted at rest", "Immutable logs"],
                tone: "success"
              }
            ],
            links: [
              { from: "edge", to: "iam", label: "Filtered TLS" },
              { from: "iam", to: "app", label: "Authorized Req" },
              { from: "app", to: "data", label: "Scoped Query" }
            ]
          },
          components: [
            { label: "Perimeter", desc: "Filters malformed packets and blocks unauthorized ports before reaching application code." },
            { label: "Identity Layer", desc: "Enforces authentication and role checks on every API request." },
            { label: "Core Data", desc: "Protects stored records via encryption and records access trails for audit." }
          ],
          walkthroughSteps: [
            "An external request first hits the Perimeter WAF/firewall where unused ports like 8080 are dropped.",
            "Valid HTTPS traffic reaches the Identity Layer, which verifies the caller's token and RBAC permissions.",
            "The Application layer executes parameterized queries under a least-privilege database role, while Core Data encrypts storage and logs the event."
          ]
        },
        examples: [
          {
            title: "Least-Privilege Database Role Policy",
            description: "Restricting an application service account so it cannot drop tables or read unrelated schemas.",
            language: "sql",
            code: "CREATE ROLE checkout_svc NOINHERIT LOGIN PASSWORD '...';\nREVOKE ALL ON SCHEMA public FROM PUBLIC;\nGRANT SELECT, INSERT ON orders TO checkout_svc;",
            output: "checkout_svc can read/insert orders only; SELECT * FROM payroll; -> ERROR: permission denied"
          }
        ],
        complexity: {
          notes: "Control overhead scales with layering: perimeter filtering adds <1 ms; cryptographic token checks add ~1-5 ms per request."
        },
        prosCons: {
          advantages: [
            "Eliminates single points of failure across infrastructure and code",
            "Contains blast radius when an individual credential or service is compromised"
          ],
          disadvantages: [
            "Increases architectural complexity and operational maintenance",
            "Overly strict controls can degrade developer velocity or usability if poorly tuned"
          ],
          useCases: [
            "Cloud-native SaaS platforms handling regulated PII/PCI data",
            "Zero-trust enterprise networks replacing flat corporate LANs"
          ]
        },
        examPoints: [
          "Risk = Threat × Vulnerability × Impact; eliminating a vulnerability drives risk toward zero even if threats persist.",
          "Non-repudiation and accountability complement the CIA Triad so actors cannot deny performing an action.",
          "Fail-safe defaults mean deny-by-default (`DENY ALL` before explicit `ALLOW` rules)."
        ],
        relatedConceptIds: ["sec-cia-triad", "sec-access-control", "sec-network-security"],
        quickRevision: [
          {
            id: "qr-sec-fund-1",
            type: "Conceptual",
            question: "What is the difference between a threat, a vulnerability, and a risk?",
            answer: "A vulnerability is a weakness; a threat is a potential actor/event exploiting it; risk is the expected impact × likelihood.",
            explanation: "For example, an unpatched SQL parser is a vulnerability, an attacker crafting `OR 1=1` is the threat, and potential customer database leakage is the risk."
          },
          {
            id: "qr-sec-fund-2",
            type: "Scenario",
            question: "A microservice only needs to read product prices, yet connects as DB superuser `postgres`. Which core security principle is violated?",
            answer: "Principle of Least Privilege (PoLP).",
            explanation: "If the microservice is compromised via SSRF or injection, the attacker inherits full superuser privileges instead of read-only access to the `products` table."
          }
        ]
      },
      {
        id: "sec-cia-triad",
        title: "CIA Triad (Confidentiality, Integrity, Availability)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Security Principles",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "The CIA Triad is the foundational security model comprising Confidentiality (preventing unauthorized disclosure), Integrity (preventing unauthorized modification), and Availability (ensuring timely, reliable access for authorized users).",
        whyItExists:
          "Different threats break systems in fundamentally different ways—eavesdropping breaks secrecy, tampering corrupts correctness, and flooding halts uptime—so security controls must map cleanly to all three pillars.",
        howItWorks:
          "1. Confidentiality: Restricts data visibility using encryption (AES, TLS) and access controls (RBAC, ACLs).\n2. Integrity: Detects or prevents tampering using cryptographic hashes (SHA-256), HMACs, digital signatures, and database constraints.\n3. Availability: Sustains uptime despite faults or floods using redundancy, failover clusters, rate limiting, DDoS mitigation, and verified backups.",
        keyDetails: [
          "Encryption alone guarantees Confidentiality, NOT Integrity—an attacker can flip bits in unauthenticated ciphertext unless an AEAD mode (AES-GCM) or HMAC is used.",
          "Availability can be attacked logically (DDoS SYN flood, ransomware) or physically (power outage, cut fiber).",
          "In real architectures, controls trade off: strict encryption/auditing can add latency (affecting availability), while open caching speeds availability at the risk of confidentiality."
        ],
        workedExample: {
          title: "Online Banking Wire Transfer Across the CIA Triad",
          scenario:
            "Alice sends a ₹50,000 transfer request `to=Bob&amt=50000` over public Wi-Fi during peak traffic.",
          expectedOutcome:
            "Confidentiality: TLS 1.3 encrypts the payload so coffee-shop sniffers cannot read `amt=50000`. Integrity: AES-GCM authentication tag rejects any MitM attempt to alter `to=Bob` to `to=Eve`. Availability: Anycast load balancers and rate limiters keep the transfer API reachable under traffic spikes."
        },
        visual: {
          title: "Mapping Attacks & Controls to the CIA Triad",
          caption: "Each pillar counters a distinct failure class with dedicated technical controls.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "conf",
                title: "Confidentiality",
                subtitle: "Only authorized read",
                items: ["Attack: Packet sniffing", "Control: AES-256 / TLS"],
                tone: "accent"
              },
              {
                id: "integ",
                title: "Integrity",
                subtitle: "No silent tampering",
                items: ["Attack: Bit-flip / SQLi", "Control: SHA-256 / HMAC"],
                tone: "success"
              },
              {
                id: "avail",
                title: "Availability",
                subtitle: "Reliable uptime",
                items: ["Attack: DDoS / Ransomware", "Control: HA + Backups"],
                tone: "warn"
              }
            ],
            links: [
              { from: "conf", to: "integ", label: "AEAD / Sign-then-Encrypt", bidirectional: true },
              { from: "integ", to: "avail", label: "Verified Restores", bidirectional: true }
            ]
          },
          components: [
            { label: "Confidentiality", desc: "Hides plaintext from unauthorized observers via ciphers and ACLs." },
            { label: "Integrity", desc: "Proves data has not changed in transit or at rest via hashes and signatures." },
            { label: "Availability", desc: "Keeps services responsive under load, hardware faults, or denial-of-service attacks." }
          ],
          walkthroughSteps: [
            "Confidentiality blocks passive eavesdroppers by encrypting payloads in transit and at rest.",
            "Integrity detects active tampering by verifying cryptographic digests or MAC tags before processing.",
            "Availability ensures authorized requests succeed on time via redundancy, rate limiting, and tested backups."
          ]
        },
        examples: [
          {
            title: "Enforcing Confidentiality + Integrity Together (AES-GCM)",
            description: "Authenticated encryption produces both ciphertext and an integrity tag in one pass.",
            language: "python",
            code: "from cryptography.hazmat.primitives.ciphers.aead import AESGCM\naesgcm = AESGCM(key_256)\nct = aesgcm.encrypt(nonce, b\"to=Bob&amt=50000\", associated_data=b\"hdr\")",
            output: "Tampering 1 byte of ct causes aesgcm.decrypt(...) -> InvalidTag exception (Integrity enforced)"
          }
        ],
        comparisonTable: {
          title: "CIA Triad Pillar Comparison",
          headers: ["Pillar", "Core Question", "Common Attack", "Primary Defense"],
          rows: [
            ["Confidentiality", "Who can read this?", "Eavesdropping, data breach", "AES, TLS, RBAC"],
            ["Integrity", "Was this altered?", "MitM tampering, SQLi", "SHA-256, HMAC, Digital Signatures"],
            ["Availability", "Can users access it now?", "DDoS, ransomware wipe", "Load balancing, WAF, Offline Backups"]
          ]
        },
        complexity: {
          notes: "AEAD ciphers (AES-GCM) provide Confidentiality + Integrity in a single hardware-accelerated O(n) pass."
        },
        prosCons: {
          advantages: [
            "Clear mental checklist for evaluating any system's security posture",
            "Directly maps business requirements (privacy, accuracy, SLA) to technical controls"
          ],
          disadvantages: [
            "Does not explicitly highlight Non-Repudiation or Privacy unless extended (e.g., Parkerian Hexad)",
            "Over-indexing on one pillar (e.g., locking accounts aggressively) can hurt Availability"
          ],
          useCases: [
            "Classifying incidents in SOC triage (data leak vs tampering vs outage)",
            "Designing security requirements for banking, healthcare, and cloud systems"
          ]
        },
        examPoints: [
          "Hashing ensures Integrity, NOT Confidentiality (hashes are deterministic and unkeyed unless HMAC/salted).",
          "Ransomware violates Availability primarily (and often Confidentiality via double-extortion exfiltration).",
          "Website defacement is primarily an Integrity violation."
        ],
        relatedConceptIds: ["sec-fundamentals", "sec-hash-functions", "sec-ddos"],
        quickRevision: [
          {
            id: "qr-cia-1",
            type: "Scenario",
            question: "An attacker intercepts a bank packet and changes `amount=100` to `amount=9900` without being able to read the user's password. Which CIA pillar was breached?",
            answer: "Integrity.",
            explanation: "Unauthorized modification of data in transit breaks Integrity, regardless of whether confidentiality of other fields held."
          },
          {
            id: "qr-cia-2",
            type: "Conceptual",
            question: "Why does raw AES-CBC encryption without an HMAC fail to guarantee full CIA protection?",
            answer: "It protects Confidentiality, not Integrity.",
            explanation: "Without a MAC/AEAD tag, an attacker can manipulate ciphertext blocks (padding oracle or bit-flipping) without detection."
          }
        ]
      },
      {
        id: "sec-authentication",
        title: "Authentication (AuthN)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Identity & AAA Framework",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Authentication (AuthN) is the cryptographic or challenge-response process of verifying that a subject (user, device, or service) truly possesses the identity it claims.",
        whyItExists:
          "Simply declaring a username or IP address (`Identification`) is trivial to spoof; systems must verify proof of identity before trusting any request or issuing a session token.",
        howItWorks:
          "1. Subject presents an identifier (e.g., `alice@corp.com`) plus one or more authentication factors.\n2. Factors fall into three classic categories: Knowledge (something you know—password/PIN), Possession (something you have—FIDO2 key/TOTP phone/client cert), and Inherence (something you are—fingerprint/FaceID).\n3. The Authentication Server verifies the secret against stored cryptographic verifiers (e.g., Argon2id password hash or X.509 public key signature) and issues a signed session/JWT.",
        keyDetails: [
          "HTTP Status 401 Unauthorized actually means Unauthenticated (missing or invalid credentials); HTTP 403 Forbidden means Authenticated but lacking Authorization.",
          "Password verification must compare constant-time hashes, never plaintext strings.",
          "Mutual Authentication (mTLS) authenticates both server and client using X.509 certificates."
        ],
        workedExample: {
          title: "Challenge-Response FIDO2 / SSH Key Authentication",
          scenario:
            "Engineer `alice` connects via SSH to `prod-db-01` using an Ed25519 keypair instead of a password.",
          expectedOutcome:
            "Server sends a random 32-byte nonce challenge. Alice's SSH agent signs the nonce with her private key. Server verifies the signature using Alice's stored `~/.ssh/authorized_keys` public key—proving possession without transmitting any secret."
        },
        visual: {
          title: "Authentication Verification Flow (AuthN)",
          caption: "Identity proof is verified before any session token is issued.",
          spec: {
            kind: "sequence",
            actors: ["Client (Alice)", "Auth Server", "Credential Store"],
            messages: [
              { step: 1, from: 0, to: 1, label: "POST /login (alice, password/OTP)", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "Fetch Argon2id hash & MFA seed", tone: "neutral" },
              { step: 3, from: 2, to: 1, label: "Return stored verifier", tone: "neutral" },
              { step: 4, from: 1, to: 0, label: "200 OK + Signed JWT (exp=15m)", note: "AuthN verified", tone: "success" }
            ]
          },
          components: [
            { label: "Client (Alice)", desc: "Submits claimed identity and secret proof over TLS." },
            { label: "Auth Server", desc: "Computes hash/signature verification in constant time." },
            { label: "Credential Store", desc: "Holds salted hashes and public keys, never plaintext passwords." }
          ],
          walkthroughSteps: [
            "Alice sends her claimed identity (`alice`) and credential proof to the Auth Server.",
            "The Auth Server retrieves the stored Argon2id hash and salt from the Credential Store.",
            "If computed hash === stored hash, the Auth Server mints a short-lived signed JWT; otherwise it returns HTTP 401."
          ]
        },
        examples: [
          {
            title: "Constant-Time Digest Comparison in Python",
            description: "Prevents timing side-channel attacks during token/MAC authentication.",
            language: "python",
            code: "import hmac\ndef verify_token(provided: bytes, expected: bytes) -> bool:\n    return hmac.compare_digest(provided, expected)",
            output: "Returns True/False in constant time regardless of where bytes first differ"
          }
        ],
        complexity: {
          notes: "Password KDFs (Argon2id/bcrypt) intentionally take ~100–250 ms per verification to throttle brute-force attacks."
        },
        prosCons: {
          advantages: [
            "Establishes verifiable trust before granting access to internal APIs",
            "Asymmetric challenge-response (WebAuthn/SSH) eliminates shared-secret transmission"
          ],
          disadvantages: [
            "Single-factor knowledge auth is vulnerable to phishing and credential stuffing",
            "Biometric inherence factors cannot be rotated if a template leaks"
          ],
          useCases: [
            "User SSO login (OIDC/SAML)",
            "Service-to-service mTLS authentication in Kubernetes meshes"
          ]
        },
        examPoints: [
          "AuthN answers 'Who are you?'; AuthZ answers 'What are you allowed to do?'",
          "HTTP 401 = Authentication failure; HTTP 403 = Authorization failure.",
          "The 3 classic factor types are Knowledge (know), Possession (have), and Inherence (are)."
        ],
        relatedConceptIds: ["sec-identification", "sec-authorization", "sec-mfa", "sec-password-security"],
        quickRevision: [
          {
            id: "qr-authn-1",
            type: "Comparison",
            question: "How do HTTP 401 and HTTP 403 differ in web authentication/authorization?",
            answer: "401 means unauthenticated (invalid/missing identity proof); 403 means authenticated but unauthorized.",
            explanation: "A user with a valid JWT who tries to access `/admin` without an admin role receives 403 Forbidden."
          },
          {
            id: "qr-authn-2",
            type: "Technical",
            question: "Which authentication factor category does a hardware YubiKey (FIDO2) belong to?",
            answer: "Possession factor ('something you have').",
            explanation: "The private key stays locked inside the physical hardware token and signs server challenges."
          }
        ]
      },
      {
        id: "sec-authorization",
        title: "Authorization (AuthZ)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Identity & AAA Framework",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Authorization (AuthZ) is the policy enforcement step following authentication that determines which resources and operations an authenticated subject is permitted to access.",
        whyItExists:
          "Being a valid logged-in user does not entitle someone to read every tenant's records or delete production databases; without per-request authorization checks, Broken Object Level Authorization (BOLA/IDOR) occurs.",
        howItWorks:
          "1. Policy Decision Point (PDP) receives `(Subject, Action, Resource, Context)`—e.g., `(user_42, DELETE, /orders/991, office_ip)`.\n2. PDP evaluates role permissions, ACLs, or attribute rules against stored policies.\n3. Policy Enforcement Point (PEP) allows the request if `ALLOW` matches, or returns `403 Forbidden` under fail-safe deny-by-default.",
        keyDetails: [
          "Authorization always depends on a verified identity from Authentication (you cannot authorize an unverified claim).",
          "Must be enforced server-side on every endpoint and object ID (never trust client-side hidden UI buttons or JWT claims alone without signature verification).",
          "OAuth 2.0 is an Authorization delegation framework (scopes/access tokens), whereas OpenID Connect (OIDC) layers Authentication on top."
        ],
        workedExample: {
          title: "Preventing IDOR (Insecure Direct Object Reference) in Invoice API",
          scenario:
            "Authenticated user `uid=104` sends `GET /api/invoices/882` where invoice `882` belongs to `uid=209`.",
          expectedOutcome:
            "Authentication passes (`uid=104` has a valid JWT). Authorization queries `WHERE id=882 AND owner_id=104`, finds zero permitted rows, and returns `403 Forbidden` instead of leaking user 209's invoice."
        },
        visual: {
          title: "PEP / PDP Authorization Decision Pipeline",
          caption: "Every authenticated call passes through policy evaluation before touching data.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "req",
                title: "API Request",
                subtitle: "Verified uid=104",
                items: ["GET /invoices/882", "Role: customer"],
                tone: "accent"
              },
              {
                id: "pep",
                title: "PEP (Gateway)",
                subtitle: "Intercepts call",
                items: ["Extracts subject/object"],
                tone: "neutral"
              },
              {
                id: "pdp",
                title: "PDP (Policy Engine)",
                subtitle: "Evaluates rule",
                items: ["owner_id == 104?", "Result: FALSE -> DENY"],
                tone: "warn"
              },
              {
                id: "resp",
                title: "403 Forbidden",
                subtitle: "Fail-safe block",
                items: ["Logged to SIEM"],
                tone: "error"
              }
            ],
            links: [
              { from: "req", to: "pep", label: "Valid JWT" },
              { from: "pep", to: "pdp", label: "Check(104, READ, 882)" },
              { from: "pdp", to: "resp", label: "Deny" }
            ]
          },
          components: [
            { label: "PEP", desc: "Policy Enforcement Point at the API gateway or middleware that blocks unauthorized traffic." },
            { label: "PDP", desc: "Policy Decision Point that evaluates RBAC/ABAC/ownership rules against policy." },
            { label: "403 Forbidden", desc: "Explicit denial returned when authentication succeeded but permission is absent." }
          ],
          walkthroughSteps: [
            "User 104 presents a valid JWT requesting `GET /invoices/882`.",
            "The PEP extracts `(subject=104, action=READ, resource=invoice:882)` and queries the PDP.",
            "Because `invoice:882.owner_id` is 209 (not 104) and user 104 lacks `billing:admin`, the PDP returns DENY and the PEP responds with 403 Forbidden."
          ]
        },
        examples: [
          {
            title: "Server-Side Ownership Authorization Check",
            description: "Checking object ownership alongside role to block BOLA/IDOR attacks.",
            language: "python",
            code: "def get_invoice(current_user, invoice_id):\n    inv = db.fetch_invoice(invoice_id)\n    if inv.owner_id != current_user.id and \"admin\" not in current_user.roles:\n        raise PermissionError(\"403 Forbidden\")\n    return inv",
            output: "uid=104 requesting invoice(882, owner=209) -> PermissionError(\"403 Forbidden\")"
          }
        ],
        complexity: {
          notes: "RBAC role checks take O(1) via hash/bitset; fine-grained object ownership adds one indexed DB/cache lookup."
        },
        prosCons: {
          advantages: [
            "Enforces least privilege down to individual records and API actions",
            "Decouples business logic from centralized policy engines (e.g., OPA)"
          ],
          disadvantages: [
            "Missing checks on even one endpoint cause critical BOLA/IDOR data leaks",
            "Overly granular rules increase policy maintenance overhead"
          ],
          useCases: [
            "Multi-tenant SaaS tenant isolation",
            "OAuth 2.0 scoped API access (`read:repo`, `write:billing`)"
          ]
        },
        examPoints: [
          "OAuth 2.0 is primarily an Authorization protocol (delegated access via scopes), NOT Authentication.",
          "Broken Object Level Authorization (BOLA / IDOR) is consistently #1 on the OWASP API Security Top 10.",
          "AuthZ happens AFTER AuthN; never skip server-side ownership validation."
        ],
        relatedConceptIds: ["sec-authentication", "sec-access-control", "sec-rbac", "sec-abac"],
        quickRevision: [
          {
            id: "qr-authz-1",
            type: "Conceptual",
            question: "Why is OAuth 2.0 classified as an authorization framework rather than an authentication protocol?",
            answer: "OAuth 2.0 issues access tokens with delegated scopes (`what can be accessed`), without standardizing user identity claims.",
            explanation: "OpenID Connect (OIDC) adds an `ID Token` on top of OAuth 2.0 to provide standardized authentication."
          },
          {
            id: "qr-authz-2",
            type: "Scenario",
            question: "A logged-in customer edits `/api/profile?id=55` to `?id=56` and views another user's address. What failed?",
            answer: "Object-level Authorization (BOLA/IDOR).",
            explanation: "The server verified that the user was authenticated, but failed to authorize that the requester owned profile 56."
          }
        ]
      },
      {
        id: "sec-accounting-auditing",
        title: "Accounting & Auditing (AAA)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Identity & AAA Framework",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Accounting (the third 'A' in AAA: Authentication, Authorization, Accounting) tracks and records every authenticated user's actions, resource usage, and session events into tamper-evident logs for auditing, forensics, and non-repudiation.",
        whyItExists:
          "Preventive controls cannot stop every insider threat or zero-day; without immutable activity logs linking actions to specific identities, organizations cannot detect breaches, prove compliance, or reconstruct what an attacker touched.",
        howItWorks:
          "1. Event Emission: Auth servers, firewalls, and databases emit structured events `(timestamp, actor_id, source_ip, action, resource, outcome)`.\n2. Central Aggregation: Logs ship in real time over TLS to an append-only SIEM or WORM storage bucket so attackers cannot erase local `/var/log` files.\n3. Correlation & Auditing: Automated SIEM rules flag anomalies (e.g., 50 failed logins + 1 success at 03:00 UTC) and periodic audits verify policy compliance.",
        keyDetails: [
          "Logs must NEVER record plaintext secrets, passwords, full credit card PANs, or raw session tokens.",
          "Synchronized NTP timestamps across all hosts are mandatory to correlate events across systems during forensics.",
          "Accounting enables Non-Repudiation when combined with unique identities and cryptographic signatures."
        ],
        workedExample: {
          title: "Detecting Privilege Escalation via SIEM Audit Trail",
          scenario:
            "At 02:14:09 UTC, contractor account `svc-ci` runs `ALTER ROLE intern WITH SUPERUSER` on PostgreSQL.",
          expectedOutcome:
            "Accounting ships `{\"ts\":\"2026-04-12T02:14:09Z\",\"actor\":\"svc-ci\",\"op\":\"ALTER ROLE\",\"target\":\"intern\",\"status\":\"SUCCESS\"}` to an append-only SIEM, triggering a high-severity alert within 30 seconds even if the attacker clears local DB logs."
        },
        visual: {
          title: "AAA Lifecycle Ending in Immutable Audit Logging",
          caption: "Every AuthN and AuthZ decision emits telemetry to write-once audit storage.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "authn", title: "1. AuthN", subtitle: "Verify Who", items: ["User alice verified"], tone: "accent" },
              { id: "authz", title: "2. AuthZ", subtitle: "Verify Policy", items: ["ALLOW export_csv"], tone: "success" },
              { id: "acct", title: "3. Accounting", subtitle: "Log Event", items: ["ts, actor, IP, op"], tone: "warn" },
              { id: "siem", title: "WORM SIEM", subtitle: "Tamper-Evident", items: ["Alert & Compliance"], tone: "neutral" }
            ],
            links: [
              { from: "authn", to: "authz", label: "Identity" },
              { from: "authz", to: "acct", label: "Decision" },
              { from: "acct", to: "siem", label: "TLS Syslog" }
            ]
          },
          components: [
            { label: "AuthN & AuthZ", desc: "Generate identity and policy enforcement events for every request." },
            { label: "Accounting", desc: "Structures who did what, when, from where, and whether it succeeded." },
            { label: "WORM SIEM", desc: "Write-Once-Read-Many central collector preventing attacker log tampering." }
          ],
          walkthroughSteps: [
            "User `alice` authenticates (AuthN) and requests an export operation allowed by her role (AuthZ).",
            "Accounting emits a structured JSON audit record containing UTC timestamp, actor ID, resource, and outcome.",
            "The record is shipped immediately over TLS to an append-only SIEM so local root compromise cannot erase evidence."
          ]
        },
        examples: [
          {
            title: "Structured JSON Security Audit Event",
            description: "Standardized audit log entry capturing AAA fields without leaking sensitive credentials.",
            language: "text",
            code: "{\"ts\":\"2026-04-12T02:14:09Z\",\"event\":\"AUTHZ_DENY\",\"actor\":\"uid:104\",\"src_ip\":\"203.0.113.45\",\"resource\":\"/api/invoices/882\",\"reason\":\"not_owner\"}",
            output: "Indexed by SIEM -> triggers alert if AUTHZ_DENY > 20/min from same actor"
          }
        ],
        complexity: {
          notes: "Asynchronous non-blocking log shipping keeps API latency O(1) while storage grows linearly O(events/day)."
        },
        prosCons: {
          advantages: [
            "Provides forensic timeline, breach scoping, and regulatory compliance (PCI-DSS, SOC 2)",
            "Deters insider abuse through traceable accountability"
          ],
          disadvantages: [
            "High log volume creates storage cost and alert fatigue if unindexed",
            "Misconfigured debug logging can accidentally leak PII or JWT tokens"
          ],
          useCases: [
            "RADIUS / TACACS+ network device accounting",
            "CloudTrail / Kubernetes audit logs for financial compliance"
          ]
        },
        examPoints: [
          "The AAA triad stands for Authentication, Authorization, and Accounting (not Auditing alone).",
          "Centralized append-only / WORM log storage prevents attackers from covering tracks after root compromise.",
          "Clock synchronization (NTP) is essential so distributed logs align chronologically."
        ],
        relatedConceptIds: ["sec-authentication", "sec-authorization", "sec-security-auditing", "sec-incident-response"],
        quickRevision: [
          {
            id: "qr-acct-1",
            type: "Conceptual",
            question: "Why must audit logs be forwarded off-host in real time to append-only storage?",
            answer: "To prevent an attacker who gains root/admin access on the host from deleting or altering local log files.",
            explanation: "Centralized WORM SIEM storage preserves forensic evidence even if the originating server is wiped."
          },
          {
            id: "qr-acct-2",
            type: "Technical",
            question: "Which security property is directly enabled when accounting ties signed actions to a verified unique user?",
            answer: "Non-repudiation (accountability).",
            explanation: "The actor cannot credibly deny performing an operation that is cryptographically attributed and immutably logged."
          }
        ]
      },
      {
        id: "sec-access-control",
        title: "Access Control Concepts & Matrices",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Access Control Models",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Access control is the selective restriction of access to a resource, formally modeled as a Lampson Access Control Matrix mapping Subjects (users/processes) and Objects (files/endpoints) to allowed Rights (Read, Write, Execute).",
        whyItExists:
          "Operating systems, databases, and cloud IAM systems need a deterministic mathematical model to decide whether Subject $S$ may perform Operation $O$ on Object $R$ without ambiguity.",
        howItWorks:
          "1. Access Matrix: Rows are Subjects, Columns are Objects, and cell `(S, R)` stores permitted rights `{R, W, X}`.\n2. Row-wise decomposition -> Capability Lists: Each user/process carries unforgeable tokens specifying which objects it can access (e.g., OAuth tokens, file descriptors).\n3. Column-wise decomposition -> Access Control Lists (ACLs): Each object stores which subjects have what rights (e.g., POSIX `rwxr-xr--` or S3 bucket policies).",
        keyDetails: [
          "Subject = active entity (user, thread, microservice); Object = passive resource (file, table, socket).",
          "ACLs inspect the resource side (easy to audit 'who can read file X?'), whereas Capabilities travel with the subject (easy to audit 'what can process Y touch?').",
          "Access control enforces both Confidentiality (who can read) and Integrity (who can write/execute)."
        ],
        workedExample: {
          title: "Lampson Access Matrix for Engineering Repo & Payroll DB",
          scenario:
            "Subjects `{Alice, Bob, CI_Bot}` request operations on Objects `{repo.git, payroll.db, deploy.sh}`.",
          expectedOutcome:
            "Matrix cell `(CI_Bot, deploy.sh) = {R, X}`, while `(CI_Bot, payroll.db) = ∅`. When `CI_Bot` attempts `READ payroll.db`, the reference monitor inspects the cell, sees `∅`, and denies access."
        },
        visual: {
          title: "Access Control Matrix (Subjects × Objects)",
          caption: "Each cell defines explicit rights; empty cells default to DENY.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Alice (Dev)", "Bob (HR)", "CI_Bot"],
            colHeaders: ["repo.git", "payroll.db", "deploy.sh"],
            cells: [
              [
                { value: "R, W", highlight: "success" },
                { value: "DENY", highlight: "warn" },
                { value: "R, X", highlight: "accent" }
              ],
              [
                { value: "DENY", highlight: "warn" },
                { value: "R, W", highlight: "success" },
                { value: "DENY", highlight: "warn" }
              ],
              [
                { value: "R", highlight: "accent" },
                { value: "DENY", highlight: "warn" },
                { value: "R, X", highlight: "success" }
              ]
            ],
            footnote: "Columns = ACLs per resource; Rows = Capabilities per subject."
          },
          components: [
            { label: "Rows (Subjects)", desc: "Active entities requesting operations; decomposing by row yields Capability Lists." },
            { label: "Columns (Objects)", desc: "Protected resources; decomposing by column yields Access Control Lists (ACLs)." },
            { label: "Cells (Rights)", desc: "Permitted operations (R/W/X); missing rights enforce fail-safe denial." }
          ],
          walkthroughSteps: [
            "Identify the requesting Subject row (e.g., `CI_Bot`) and target Object column (e.g., `payroll.db`).",
            "Read the intersecting cell: `(CI_Bot, payroll.db)` is `DENY`, blocking unauthorized read/write.",
            "Slicing the matrix vertically yields the ACL for `deploy.sh` (`Alice: R,X; CI_Bot: R,X`); slicing horizontally yields Alice's capabilities."
          ]
        },
        examples: [
          {
            title: "Checking Object ACLs in Linux",
            description: "POSIX extended ACLs implement column-wise access control on files.",
            language: "bash",
            code: "setfacl -m u:ci_bot:rx deploy.sh\ngetfacl deploy.sh",
            output: "# file: deploy.sh\nuser::rwx\nuser:ci_bot:r-x\nother::---"
          }
        ],
        complexity: {
          notes: "Sparse matrix storage avoids O(|S| × |O|) memory by storing non-empty ACLs or Capabilities in O(permissions)."
        },
        prosCons: {
          advantages: [
            "Provides a mathematically unambiguous reference monitor model",
            "ACLs make per-resource auditing immediate; Capabilities prevent confused-deputy bugs"
          ],
          disadvantages: [
            "Raw ACLs/matrices do not scale cleanly across thousands of employees without grouping (RBAC)",
            "Revoking a distributed capability token before expiry requires extra revocation lists"
          ],
          useCases: [
            "OS kernel file descriptors (Capabilities) and NTFS/POSIX file permissions (ACLs)",
            "Cloud IAM policy evaluation engines"
          ]
        },
        examPoints: [
          "Column-wise slice of an Access Matrix = ACL (Access Control List); Row-wise slice = Capability List.",
          "A Reference Monitor must be tamper-proof, always invoked (complete mediation), and small enough to verify.",
          "Confused Deputy problem occurs when a privileged program is tricked into misusing its authority—capabilities mitigate this better than ambient ACLs."
        ],
        relatedConceptIds: ["sec-dac", "sec-mac", "sec-rbac", "sec-abac"],
        quickRevision: [
          {
            id: "qr-ac-1",
            type: "Comparison",
            question: "What is the structural difference between an ACL and a Capability List?",
            answer: "An ACL is stored with the Object (column of the access matrix); a Capability List is held by the Subject (row).",
            explanation: "ACLs list who can access a file; capabilities are tokens carried by a process specifying what it may access."
          },
          {
            id: "qr-ac-2",
            type: "Technical",
            question: "What are the three required properties of a Reference Monitor?",
            answer: "Complete mediation (always invoked), isolation (tamper-proof), and verifiability (small/testable).",
            explanation: "If any code path bypasses the reference monitor, access control can be circumvented."
          }
        ]
      },
      {
        id: "sec-dac",
        title: "Discretionary Access Control (DAC)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Access Control Models",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Discretionary Access Control (DAC) is an access model in which the owner (creator) of a resource has full discretion to grant or revoke permissions to other subjects.",
        whyItExists:
          "Desktop operating systems and collaborative workspaces need users to share files and folders freely without waiting for a central security administrator to approve every share.",
        howItWorks:
          "1. When a user creates an object (e.g., `q4_budget.xlsx`), the OS sets that user as the owner.\n2. The owner modifies the object's ACL or permission bits (`chmod 640`, Google Drive 'Share with Bob').\n3. On every access attempt, the OS checks the requesting user's UID/GID against the owner-defined ACL.",
        keyDetails: [
          "Examples: Linux/UNIX `rwx` permissions, Windows NTFS ACLs, Google Drive sharing links.",
          "Major weakness: Trojan Horse vulnerability—any program running as Alice inherits Alice's discretionary rights and can copy Alice's confidential file into a world-readable folder.",
          "Permissions can propagate uncontrollably if a recipient copies data and re-shares their copy."
        ],
        workedExample: {
          title: "Owner Changing POSIX File Permissions via chmod",
          scenario:
            "User `alice` owns `notes.txt` with default `644` (`rw-r--r--`). She decides to grant read-write to group `devs` and block `others`.",
          expectedOutcome:
            "`alice` executes `chmod 660 notes.txt`. Now `alice` and `devs` have `rw-`, while `other` gets `Permission denied`—controlled solely at Alice's discretion."
        },
        visual: {
          title: "DAC Owner-Controlled Permission Matrix",
          caption: "Resource owner Alice directly grants or revokes access per subject.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Alice (Owner)", "devs (Group)", "bob (Other)"],
            colHeaders: ["notes.txt (Owner: Alice)", "Action by Alice"],
            cells: [
              [
                { value: "rw- (6)", highlight: "success" },
                { value: "Full Discretion", highlight: "accent" }
              ],
              [
                { value: "rw- (6)", highlight: "success" },
                { value: "Granted by chmod 660", highlight: "accent" }
              ],
              [
                { value: "--- (0)", highlight: "warn" },
                { value: "Revoked by Owner", highlight: "warn" }
              ]
            ],
            footnote: "DAC lets owners share files freely, but cannot prevent a Trojan running as Alice from leaking notes.txt."
          },
          components: [
            { label: "Owner (Alice)", desc: "Creator of the resource who holds authority to alter its ACL." },
            { label: "Group (devs)", desc: "Receives `rw-` purely because Alice chose to permit it." },
            { label: "Other (bob)", desc: "Denied read/write after Alice sets mode `660`." }
          ],
          walkthroughSteps: [
            "Alice creates `notes.txt` and becomes its discretionary owner.",
            "Alice runs `chmod 660 notes.txt`, granting `rw-` to `devs` and stripping all rights from `other`.",
            "When `bob` (outside `devs`) opens `notes.txt`, the kernel checks the DAC ACL and returns `EACCES`."
          ]
        },
        examples: [
          {
            title: "Linux DAC Permission Update",
            description: "Owner restricts a private key file so only the owner can read/write it.",
            language: "bash",
            code: "chmod 600 ~/.ssh/id_ed25519\nls -l ~/.ssh/id_ed25519",
            output: "-rw------- 1 alice staff 411 Apr 12 10:00 /Users/alice/.ssh/id_ed25519"
          }
        ],
        complexity: {
          notes: "O(1) permission bitmask check in UNIX; O(k) ACL entries scan in NTFS."
        },
        prosCons: {
          advantages: [
            "Highly flexible and intuitive for end users and developers",
            "Minimal administrative overhead for day-to-day collaboration"
          ],
          disadvantages: [
            "Vulnerable to Trojan Horses inheriting the user's discretionary privileges",
            "No global enforcement against accidental over-sharing ('Anyone with the link')"
          ],
          useCases: [
            "Linux/macOS/Windows personal and developer filesystems",
            "Cloud document sharing (Google Docs, Dropbox)"
          ]
        },
        examPoints: [
          "In DAC, resource OWNERS set permissions; in MAC, the SYSTEM/administrator enforces fixed labels.",
          "DAC's classic exam flaw is susceptibility to Trojan Horse data exfiltration because processes run with the user's full rights.",
          "Linux `rwx` (`chmod`) and Windows NTFS ACLs are classic DAC implementations."
        ],
        relatedConceptIds: ["sec-access-control", "sec-mac", "sec-rbac", "sec-trojan"],
        quickRevision: [
          {
            id: "qr-dac-1",
            type: "Conceptual",
            question: "Who decides who gets access to a file under Discretionary Access Control (DAC)?",
            answer: "The resource owner (creator).",
            explanation: "Unlike MAC or RBAC, DAC leaves sharing and ACL modifications to the discretion of the object's owner."
          },
          {
            id: "qr-dac-2",
            type: "Technical",
            question: "Why can DAC fail to stop a Trojan Horse malware running under an authorized user's account?",
            answer: "Because the Trojan runs with the user's identity and can copy or share any file the user owns.",
            explanation: "DAC has no system-wide sensitivity labels blocking an owner's process from writing confidential data into a public location."
          }
        ]
      },
      {
        id: "sec-mac",
        title: "Mandatory Access Control (MAC)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Access Control Models",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Mandatory Access Control (MAC) is a strict non-discretionary model where the operating system kernel enforces system-wide security labels (clearances and classifications) that resource owners and users cannot override.",
        whyItExists:
          "Military, intelligence, and high-assurance kernels cannot trust users or compromised applications to keep secrets safe; even a file's creator must be blocked from downgrading a Top Secret document to Public.",
        howItWorks:
          "1. Every Subject gets a Security Clearance (e.g., `Top Secret > Secret > Confidential > Unclassified`) and every Object gets a Classification Label.\n2. Under the Bell-LaPadula confidentiality model:\n   - Simple Security Property ('No Read Up'): A Secret user cannot read Top Secret files.\n   - Star (`*`) Property ('No Write Down'): A Secret process cannot write to an Unclassified file (blocking Trojan leaks!).\n3. Under Biba integrity model: 'No Read Down, No Write Up'.\n4. Linux SELinux/AppArmor implement Type Enforcement MAC policies.",
        keyDetails: [
          "Bell-LaPadula = Confidentiality ('No Read Up, No Write Down'); Biba = Integrity ('No Read Down, No Write Up').",
          "Users CANNOT change labels or share a `Secret` file with an `Unclassified` colleague—only the central security administrator defines policy.",
          "SELinux (`enforcing` mode) confines compromised daemons (e.g., `httpd_t` cannot read `/etc/shadow` (`shadow_t`) even if running as `root`)."
        ],
        workedExample: {
          title: "Bell-LaPadula Blocking a Compromised Secret Process",
          scenario:
            "A user cleared at `Secret` accidentally runs a Trojan binary. The Trojan reads `launch_plans.txt` (`Secret`) and tries to write its contents to `public_log.txt` (`Unclassified`).",
          expectedOutcome:
            "The OS MAC reference monitor enforces Bell-LaPadula's `*`-property ('No Write Down'). Because `Subject(Secret) > Object(Unclassified)`, the kernel blocks the write with `EACCES`, stopping the leak."
        },
        visual: {
          title: "Bell-LaPadula MAC Lattice Rules",
          caption: "No Read Up preserves secrecy; No Write Down blocks Trojan leaks.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Subject: Top Secret", "Subject: Secret", "Subject: Unclassified"],
            colHeaders: ["Obj: Top Secret", "Obj: Secret", "Obj: Unclassified"],
            cells: [
              [
                { value: "Read / Write", highlight: "success" },
                { value: "Read Only (No Write Down)", highlight: "warn" },
                { value: "Read Only (No Write Down)", highlight: "warn" }
              ],
              [
                { value: "Write Only (No Read Up)", highlight: "accent" },
                { value: "Read / Write", highlight: "success" },
                { value: "Read Only (No Write Down)", highlight: "warn" }
              ],
              [
                { value: "Write Only (No Read Up)", highlight: "accent" },
                { value: "Write Only (No Read Up)", highlight: "accent" },
                { value: "Read / Write", highlight: "success" }
              ]
            ],
            footnote: "Bell-LaPadula enforces Confidentiality; Biba flips the rules to enforce Integrity."
          },
          components: [
            { label: "No Read Up (Simple Security)", desc: "Prevents lower-clearance subjects from reading higher-classified objects." },
            { label: "No Write Down (*-Property)", desc: "Prevents higher-clearance processes from writing secrets down to lower labels." },
            { label: "Same-Level R/W", desc: "Subjects read and write cleanly within their matching clearance tier." }
          ],
          walkthroughSteps: [
            "Check the Subject's clearance row against the Object's classification column.",
            "If Subject < Object (e.g., Secret reading Top Secret), Read is blocked ('No Read Up').",
            "If Subject > Object (e.g., Secret writing to Unclassified), Write is blocked ('No Write Down'), defeating Trojan exfiltration."
          ]
        },
        examples: [
          {
            title: "Checking SELinux MAC Contexts in Linux",
            description: "SELinux attaches mandatory type labels to processes and files.",
            language: "bash",
            code: "ls -Z /var/www/html/index.html /etc/shadow\ngetenforce",
            output: "unconfined_u:object_r:httpd_sys_content_t:s0 /var/www/html/index.html\nsystem_u:object_r:shadow_t:s0 /etc/shadow\nEnforcing"
          }
        ],
        comparisonTable: {
          title: "Bell-LaPadula vs. Biba MAC Models",
          headers: ["Model", "Security Goal", "Read Rule", "Write Rule"],
          rows: [
            ["Bell-LaPadula", "Confidentiality", "No Read Up", "No Write Down"],
            ["Biba", "Integrity", "No Read Down", "No Write Up"]
          ]
        },
        complexity: {
          notes: "Label comparison is O(1) using bitmasks/cached AVC decisions in the Linux LSM hook."
        },
        prosCons: {
          advantages: [
            "Strongest defense against Trojan Horses and privilege abuse",
            "Centralized, non-bypassable policy guarantees for classified or regulated workloads"
          ],
          disadvantages: [
            "High administrative complexity in labeling every file, socket, and process",
            "Rigid workflows—Legitimate cross-tier sharing requires explicit trusted declassification"
          ],
          useCases: [
            "Defense and government multi-level security (MLS) systems",
            "SELinux / AppArmor container and web-server sandboxing"
          ]
        },
        examPoints: [
          "Bell-LaPadula = Confidentiality ('No Read Up, No Write Down'); Biba = Integrity ('No Read Down, No Write Up').",
          "Unlike DAC, file owners CANNOT relax MAC permissions on their own files.",
          "SELinux (Red Hat/Android) and AppArmor (Ubuntu) are practical OS-level MAC implementations."
        ],
        relatedConceptIds: ["sec-dac", "sec-rbac", "sec-cia-triad"],
        quickRevision: [
          {
            id: "qr-mac-1",
            type: "Technical",
            question: "In the Bell-LaPadula model, why is 'No Write Down' enforced?",
            answer: "To prevent a higher-clearance process (or Trojan inside it) from leaking classified data into an unclassified file.",
            explanation: "Without the *-property, a compromised Secret process could read a Secret document and write it to a Public file."
          },
          {
            id: "qr-mac-2",
            type: "Comparison",
            question: "How does Biba differ from Bell-LaPadula?",
            answer: "Biba protects Integrity ('No Read Down, No Write Up'), whereas Bell-LaPadula protects Confidentiality ('No Read Up, No Write Down').",
            explanation: "Biba prevents high-integrity subjects from reading untrusted low-integrity inputs or low-integrity actors corrupting high-integrity files."
          }
        ]
      },
      {
        id: "sec-rbac",
        title: "Role-Based Access Control (RBAC)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Access Control Models",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Role-Based Access Control (RBAC) assigns permissions to named organizational Roles (e.g., `DBA`, `SupportAgent`, `Auditor`) rather than directly to individual users, and then assigns users to those roles.",
        whyItExists:
          "Managing per-user ACLs for 5,000 employees across 200 applications causes permission sprawl; when someone changes teams or leaves, revoking or updating hundreds of individual ACLs is error-prone.",
        howItWorks:
          "1. Define Roles representing job functions (`Viewer`, `Editor`, `BillingAdmin`).\n2. Bind granular permissions (`invoice:read`, `invoice:refund`) to each Role.\n3. Assign users to one or more Roles (e.g., `alice -> BillingAdmin`).\n4. Optional enhancements include Role Hierarchies (inheritance) and Separation of Duties (SoD) preventing one user from holding mutually exclusive roles like `Requester` and `Approver`.",
        keyDetails: [
          "Decouples User ↔ Role and Role ↔ Permission (many-to-many mappings), cutting rule maintenance dramatically.",
          "Supports Static Separation of Duties (cannot hold both roles) and Dynamic SoD (cannot activate both in one session).",
          "Limitation: RBAC alone cannot inspect runtime context like time-of-day, geo-location, or device health ('Role Explosion' occurs if you try)."
        ],
        workedExample: {
          title: "Enterprise Payroll Onboarding & Role Switch",
          scenario:
            "Bob moves from `SupportAgent` to `BillingAdmin`, and Alice is an external `Auditor`.",
          expectedOutcome:
            "Instead of editing 40 database ACLs, an admin simply swaps Bob's role mapping `SupportAgent -> BillingAdmin`. Bob automatically loses `ticket:close` and gains `invoice:refund`, while `Auditor` remains strictly read-only."
        },
        visual: {
          title: "RBAC User → Role → Permission Mapping",
          caption: "Users inherit permissions indirectly through assigned job roles.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Role: Auditor", "Role: SupportAgent", "Role: BillingAdmin"],
            colHeaders: ["invoice:read", "ticket:reply", "invoice:refund", "db:drop"],
            cells: [
              [
                { value: "ALLOW", highlight: "success" },
                { value: "DENY", highlight: "warn" },
                { value: "DENY", highlight: "warn" },
                { value: "DENY", highlight: "warn" }
              ],
              [
                { value: "ALLOW", highlight: "success" },
                { value: "ALLOW", highlight: "success" },
                { value: "DENY", highlight: "warn" },
                { value: "DENY", highlight: "warn" }
              ],
              [
                { value: "ALLOW", highlight: "success" },
                { value: "DENY", highlight: "warn" },
                { value: "ALLOW", highlight: "accent" },
                { value: "DENY", highlight: "warn" }
              ]
            ],
            footnote: "SoD rule: A user holding BillingAdmin cannot simultaneously hold Auditor."
          },
          components: [
            { label: "Role: Auditor", desc: "Read-only compliance role; blocked from mutating tickets or issuing refunds." },
            { label: "Role: BillingAdmin", desc: "Permitted to refund invoices while still blocked from destructive `db:drop`." },
            { label: "Separation of Duties", desc: "Prevents fraud by ensuring no single user both approves payouts and audits them." }
          ],
          walkthroughSteps: [
            "Permissions are attached to job Roles (`Auditor`, `SupportAgent`, `BillingAdmin`), never to individual usernames.",
            "When Bob transitions teams, updating one User→Role link immediately updates all downstream permissions.",
            "Every role still obeys Least Privilege: none of the three application roles receives `db:drop`."
          ]
        },
        examples: [
          {
            title: "Kubernetes RBAC Role & RoleBinding YAML",
            description: "Granting read-only pod access to the `sre-viewer` role in namespace `prod`.",
            language: "text",
            code: "kind: Role\nmetadata: { name: pod-reader, namespace: prod }\nrules:\n- apiGroups: [\"\"]\n  resources: [\"pods\"]\n  verbs: [\"get\", \"list\", \"watch\"]",
            output: "Bound to Group sre-interns -> members can `kubectl get pods -n prod` but cannot `delete pod`"
          }
        ],
        complexity: {
          notes: "Reduces permission management from O(Users × Resources) in raw ACLs to O(Users + Roles × Permissions)."
        },
        prosCons: {
          advantages: [
            "Scales cleanly across large enterprises and aligns with org charts",
            "Easy employee onboarding/offboarding and compliance auditing"
          ],
          disadvantages: [
            "Role explosion when teams create micro-roles like `Eng_EU_Prod_ReadOnly_ShiftA`",
            "Static roles cannot express dynamic context (e.g., allow only from corporate VPN)"
          ],
          useCases: [
            "Kubernetes RBAC, AWS IAM Roles, SaaS Admin/Editor/Viewer tiers",
            "Enterprise SSO group-to-role provisioning"
          ]
        },
        examPoints: [
          "RBAC maps Users -> Roles -> Permissions (indirect binding), reducing administrative overhead over DAC.",
          "Separation of Duties (SoD) prevents fraud/conflict of interest by forbidding conflicting role combinations.",
          "When RBAC suffers 'role explosion' due to contextual conditions (location, time, clearance), migrate to ABAC."
        ],
        relatedConceptIds: ["sec-abac", "sec-dac", "sec-mac", "sec-authorization"],
        quickRevision: [
          {
            id: "qr-rbac-1",
            type: "Conceptual",
            question: "What problem does RBAC solve compared to per-user ACLs?",
            answer: "Permission sprawl and onboarding/revocation overhead.",
            explanation: "Instead of updating hundreds of resource ACLs when an employee changes roles, you only reassign their role."
          },
          {
            id: "qr-rbac-2",
            type: "Scenario",
            question: "A company wants to ensure no single employee can both create a vendor payout and approve that payout. Which RBAC feature enforces this?",
            answer: "Separation of Duties (SoD).",
            explanation: "Static or Dynamic SoD makes `PayoutCreator` and `PayoutApprover` mutually exclusive roles."
          }
        ]
      },
      {
        id: "sec-abac",
        title: "Attribute-Based Access Control (ABAC)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Access Control Models",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Attribute-Based Access Control (ABAC) evaluates dynamic boolean policies at request time using attributes of the Subject, Resource, Action, and Environment (such as department, data classification, time of day, and IP posture).",
        whyItExists:
          "RBAC breaks down ('role explosion') when access depends on fine-grained runtime context—such as letting doctors view only patients assigned to their ward during their shift from a managed hospital tablet.",
        howItWorks:
          "1. Policy Information Point (PIP) gathers attributes: Subject (`role=doctor, ward=cardiology`), Resource (`type=EHR, ward=cardiology, sensitivity=PHI`), Action (`READ`), Environment (`time=14:00, device_managed=true`).\n2. Policy Decision Point (PDP) runs XACML / OPA Rego policy rules over those four attribute sets.\n3. Returns `ALLOW` only if every boolean predicate holds.",
        keyDetails: [
          "4 ABAC Attribute Categories: Subject, Resource, Action, and Environment/Context.",
          "Can express DAC, MAC, and RBAC as special cases (e.g., checking `subject.clearance >= resource.label` mimics MAC).",
          "Ideal for Zero Trust Architecture where device posture, geo-IP, and risk score dictate access dynamically."
        ],
        workedExample: {
          title: "Hospital EHR Dynamic Zero-Trust Policy",
          scenario:
            "Dr. Priya (`dept=Cardiology, on_shift=true`) requests `READ` on `patient_77.ehr` (`dept=Cardiology`) from an unmanaged personal phone at 02:00 AM.",
          expectedOutcome:
            "PDP checks `subject.dept == resource.dept` (TRUE), `subject.on_shift == true` (TRUE), and `env.device_managed == true` (FALSE). Policy evaluates to `DENY` due to unmanaged device attribute."
        },
        visual: {
          title: "ABAC 4-Attribute Policy Evaluation Engine",
          caption: "PDP combines Subject, Resource, Action, and Environment attributes dynamically.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "subj",
                title: "Subject Attrs",
                items: ["dept = Cardiology", "on_shift = true"],
                tone: "accent"
              },
              {
                id: "res",
                title: "Resource Attrs",
                items: ["dept = Cardiology", "tag = PHI"],
                tone: "neutral"
              },
              {
                id: "env",
                title: "Environment Attrs",
                items: ["device_managed = false", "ip = external"],
                tone: "warn"
              },
              {
                id: "pdp",
                title: "PDP (OPA / XACML)",
                subtitle: "AND Rule Evaluation",
                items: ["s.dept == r.dept (T)", "env.managed == T (F)", "=> DENY"],
                tone: "error"
              }
            ],
            links: [
              { from: "subj", to: "pdp", label: "Subject" },
              { from: "res", to: "pdp", label: "Resource" },
              { from: "env", to: "pdp", label: "Context" }
            ]
          },
          components: [
            { label: "Subject Attrs", desc: "Identity metadata such as department, clearance, or shift status." },
            { label: "Resource Attrs", desc: "Object tags like owner, region (`eu-west`), or classification (`PHI`)." },
            { label: "Environment Attrs", desc: "Real-time context: time window, device compliance, geo-location." }
          ],
          walkthroughSteps: [
            "Policy Information Point collects Subject (`Cardiology, on_shift`), Resource (`Cardiology`), and Environment (`device_managed=false`) attributes.",
            "The PDP evaluates the boolean policy `s.dept == r.dept && s.on_shift && env.device_managed`.",
            "Even though Dr. Priya belongs to the right department, `env.device_managed == false` causes an immediate `DENY`."
          ]
        },
        examples: [
          {
            title: "Open Policy Agent (OPA Rego) ABAC Rule",
            description: "Context-aware policy requiring matching department and managed device.",
            language: "text",
            code: "allow if {\n  input.action == \"read\"\n  input.subject.dept == input.resource.dept\n  input.env.device_managed == true\n  input.env.hour >= 8; input.env.hour <= 20\n}",
            output: "Evaluates to false when device_managed=false -> 403 Forbidden"
          }
        ],
        comparisonTable: {
          title: "DAC vs MAC vs RBAC vs ABAC",
          headers: ["Model", "Who Controls Policy?", "Granularity", "Best Fit"],
          rows: [
            ["DAC", "Resource Owner", "Per-user / per-object", "Personal OS files, Drive"],
            ["MAC", "Central System Labels", "Clearance vs Classification", "Military, SELinux"],
            ["RBAC", "Admin via Job Roles", "Role-level", "Enterprise SaaS, K8s"],
            ["ABAC", "Policy Engine Rules", "Context + Dynamic Attributes", "Zero Trust, Multi-region Cloud"]
          ]
        },
        complexity: {
          notes: "Evaluation cost depends on PIP attribute fetch latency (often cached in-memory to stay <5 ms)."
        },
        prosCons: {
          advantages: [
            "Eliminates RBAC role explosion by encoding conditions directly in policies",
            "Enables context-aware Zero Trust decisions (time, IP, device health)"
          ],
          disadvantages: [
            "Harder to audit 'everything Bob can possibly access' than RBAC",
            "Requires reliable, clean attribute metadata across HR, MDM, and resource tags"
          ],
          useCases: [
            "AWS IAM Condition keys (`aws:SourceIp`, `aws:ResourceTag`)",
            "Healthcare HIPAA / Zero-Trust SaaS authorization"
          ]
        },
        examPoints: [
          "ABAC evaluates four attribute domains: Subject, Resource, Action, and Environment.",
          "ABAC solves RBAC's 'role explosion' problem when contextual rules proliferate.",
          "AWS IAM Policies with `Condition` blocks and XACML/OPA are real-world ABAC systems."
        ],
        relatedConceptIds: ["sec-rbac", "sec-mac", "sec-authorization"],
        quickRevision: [
          {
            id: "qr-abac-1",
            type: "Conceptual",
            question: "What are the four attribute categories evaluated in an ABAC policy?",
            answer: "Subject, Resource (Object), Action, and Environment (Context).",
            explanation: "Combining all four lets policies express rules like 'Engineers can deploy to staging during business hours from corporate VPN'."
          },
          {
            id: "qr-abac-2",
            type: "Comparison",
            question: "Why is auditing 'all permissions held by user X' harder in ABAC than in RBAC?",
            answer: "Because ABAC access depends on runtime attributes (like current time or resource tags) rather than static role memberships.",
            explanation: "In RBAC you inspect user X's roles directly; in ABAC the answer varies dynamically with environment and resource state."
          }
        ]
      },
      {
        id: "sec-identification",
        title: "Identification",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Identity & Credential Security",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Identification is the initial claim of who a subject is—such as providing a username, email address, employee ID, or X.509 Subject DN—before any verification of that claim takes place.",
        whyItExists:
          "Systems need a unique, non-ambiguous lookup key so authentication knows which stored verifier to check and accounting knows which actor to attribute actions to.",
        howItWorks:
          "1. Subject presents an identifier (`username=alice`, `API-Key-ID=ak_91f2`, or `MAC/Serial`).\n2. System looks up the subject record in the directory (LDAP/IdP).\n3. Uniqueness prevents collisions, while non-shared identifiers prevent repudation.\n4. Authentication then challenges the subject to prove ownership of that identifier.",
        keyDetails: [
          "Identification alone provides ZERO security—anyone can type `username=admin`.",
          "Never use shared generic accounts (`admin`, `root`, `shared_ops`) for humans, because identification fails to distinguish who actually acted.",
          "Prevent Username Enumeration: Login error messages should return generic `'Invalid username or password'` rather than `'Username not found'`."
        ],
        workedExample: {
          title: "Fixing Shared Account & Enumeration Flaws",
          scenario:
            "Three DBAs share a single `dba_team` login, and the web login page replies `'No account for bob@corp.com'` when an unknown email is entered.",
          expectedOutcome:
            "Replacing `dba_team` with individual IDs (`alice.dba`, `bob.dba`) restores unique identification for audit logs; returning a uniform `'Invalid credentials'` message stops attackers from enumerating valid emails."
        },
        visual: {
          title: "Identification vs Authentication Boundary",
          caption: "Identification makes an unverified claim; Authentication proves it.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "claim", title: "1. Identification", subtitle: "Claim Identity", items: ["Input: uid=alice", "Unverified string"], tone: "warn" },
              { id: "lookup", title: "2. Directory Lookup", subtitle: "IdP / DB", items: ["Locate alice record", "Fetch salt + hash"], tone: "neutral" },
              { id: "prove", title: "3. Authentication", subtitle: "Verify Proof", items: ["Verify password / key", "Confirm claim true"], tone: "success" }
            ],
            links: [
              { from: "claim", to: "lookup", label: "Lookup Key" },
              { from: "lookup", to: "prove", label: "Challenge" }
            ]
          },
          components: [
            { label: "Identification", desc: "Unproven assertion of identity (`alice`, `sub=104`)." },
            { label: "Directory Lookup", desc: "Finds the unique subject entry without trusting the caller yet." },
            { label: "Authentication", desc: "Cryptographically verifies that the caller controls the claimed account." }
          ],
          walkthroughSteps: [
            "Client submits an identifier such as `alice@corp.com`.",
            "The server resolves the unique user record in its identity store (using constant-time dummy hashing if missing to stop timing enumeration).",
            "Only after Authentication validates the credential does the claim become a trusted identity."
          ]
        },
        examples: [
          {
            title: "Generic Login Failure to Prevent User Enumeration",
            description: "Returning identical responses and timing whether the username exists or not.",
            language: "python",
            code: "user = db.find_by_email(email)\nhash_to_check = user.pw_hash if user else DUMMY_ARGON2_HASH\nok = verify_argon2(hash_to_check, password)\nif not user or not ok:\n    return {\"error\": \"Invalid email or password\"}, 401",
            output: "Existing wrong-pass & non-existing user both take ~150 ms and return 401 Invalid email or password"
          }
        ],
        complexity: {
          notes: "Indexed identifier lookup is O(1) hash or O(log N) B-tree index."
        },
        prosCons: {
          advantages: [
            "Creates unique accountability trails for every user and service",
            "Separates public/semi-public lookup IDs from secret authentication proofs"
          ],
          disadvantages: [
            "Predictable sequential IDs (`/users/1, 2, 3`) or verbose errors leak valid user lists",
            "Immutable email identifiers become stale when users change names"
          ],
          useCases: [
            "Immutable UUID `sub` claims in OpenID Connect tokens",
            "Employee badge numbers and X.509 Subject identifiers"
          ]
        },
        examPoints: [
          "Identification = claiming who you are (e.g., typing username); Authentication = proving it.",
          "Shared logins break accountability because audit logs cannot identify which human performed the action.",
          "Always return uniform error messages and dummy-hash timings to prevent username enumeration."
        ],
        relatedConceptIds: ["sec-authentication", "sec-accounting-auditing", "sec-password-security"],
        quickRevision: [
          {
            id: "qr-ident-1",
            type: "Comparison",
            question: "What is the exact distinction between Identification and Authentication?",
            answer: "Identification claims an identity (e.g., entering `alice`); Authentication proves the claim (e.g., valid password/FIDO2 signature).",
            explanation: "Identification alone offers no security boundary until verified by authentication."
          },
          {
            id: "qr-ident-2",
            type: "Scenario",
            question: "Why is returning `'Error: Password incorrect'` for valid users and `'Error: Account does not exist'` for invalid users a security flaw?",
            answer: "It enables Username Enumeration.",
            explanation: "Attackers can probe thousands of emails to harvest valid accounts before launching password-spraying attacks."
          }
        ]
      },
      {
        id: "sec-password-security",
        title: "Password Security & Hardening",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Identity & Credential Security",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Password security encompasses entropy-driven password policies, brute-force/credential-stuffing rate limits, and storing credentials exclusively via slow, memory-hard, salted key derivation functions (KDFs) like Argon2id or bcrypt.",
        whyItExists:
          "Users reuse weak passwords across sites, and fast hashes (SHA-256) can be cracked at billions of guesses per second on GPUs if a password database is leaked.",
        howItWorks:
          "1. Entropy & Breach Screening: Favor long passphrases (≥12–16 chars) and reject known breached passwords (e.g., HaveIBeenPwned k-anonymity check) rather than arbitrary symbol rotation.\n2. Salted Memory-Hard Hashing: On signup, generate a unique 128-bit random salt and hash with Argon2id (tunable memory $m$, iterations $t$, parallelism $p$).\n3. Online Throttling: Enforce progressive backoff, IP/account rate limits, and MFA to block online credential stuffing.",
        keyDetails: [
          "NIST SP 800-63B recommends length over complexity rules, banning arbitrary periodic password expiration (which makes users pick `Spring2026!`).",
          "Never use fast digests (MD5, SHA-1, raw SHA-256) for passwords—modern GPUs compute >100 GH/s of MD5/SHA-256.",
          "Password entropy $E = L \\times \\log_2(R)$ where $L$ is length and $R$ is character pool size; length boosts entropy exponentially more than special characters."
        ],
        workedExample: {
          title: "Entropy Comparison & Argon2id Storage Format",
          scenario:
            "Compare an 8-char complex password (`P@ssw0rd`, $R=94$) vs a 20-char lowercase passphrase (`correct-horse-staple`, $R=27$).",
          expectedOutcome:
            "8-char password has $\\approx 52.4$ bits of entropy (and is in dictionaries); 20-char passphrase has $20 \\times \\log_2(27) \\approx 95.1$ bits. Stored as `$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>`, each offline guess requires 64 MB RAM—crippling GPU cracking."
        },
        visual: {
          title: "Password Storage Pipeline: Fast Hash vs Memory-Hard Argon2id",
          caption: "Memory-hard KDFs neutralize GPU/ASIC parallel cracking if the DB leaks.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. User Password + 128-bit CSPRNG Salt",
                statusNote: "Unique salt per user stops rainbow tables",
                cells: [
                  { label: "pw: 'correct-horse-staple'", highlight: "accent" },
                  { label: "salt: 0x9f3a...12b8", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Argon2id Memory-Hard Mix (64 MB RAM, t=3)",
                statusNote: "Blocks massive GPU parallelism",
                cells: [
                  { label: "m = 65536 KB", highlight: "warn" },
                  { label: "t = 3 passes", highlight: "warn" },
                  { label: "~150 ms CPU", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Encoded DB Verifier Stored",
                statusNote: "Salt + params embedded in output string",
                cells: [
                  { label: "$argon2id$v=19$m=65536...", highlight: "success" },
                  { label: "Plaintext discarded", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "CSPRNG Salt", desc: "16-byte cryptographic random salt prevents precomputed rainbow tables and identical hashes." },
            { label: "Memory-Hard KDF", desc: "Argon2id consumes megabytes of RAM per guess, neutralizing GPU/ASIC cracking rigs." },
            { label: "Encoded Verifier", desc: "Stores algorithm, cost parameters, salt, and digest together for future verification." }
          ],
          walkthroughSteps: [
            "Generate a fresh 128-bit random salt for the user and combine it with the password.",
            "Execute Argon2id (`m=65536 KB, t=3`), taking ~150 ms on a login server—imperceptible to a human, brutal for an offline cracker.",
            "Store the encoded PHC string in the database and immediately zero/discard the plaintext password from memory."
          ]
        },
        examples: [
          {
            title: "Hashing & Verifying with Argon2id",
            description: "Standard Python password storage using `argon2-cffi`.",
            language: "python",
            code: "from argon2 import PasswordHasher\nph = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4)\nstored = ph.hash(\"correct-horse-staple\")\nph.verify(stored, \"correct-horse-staple\")  # True",
            output: "$argon2id$v=19$m=65536,t=3,p=4$...+salt+hash -> True"
          }
        ],
        complexity: {
          notes: "Argon2id deliberately trades O(m) RAM and ~150 ms CPU time per hash to make offline cracking economically unviable."
        },
        prosCons: {
          advantages: [
            "Argon2id resists both GPU/ASIC parallel attacks and cache-timing side channels",
            "Long passphrases combined with breach checks drastically raise guessing difficulty"
          ],
          disadvantages: [
            "High memory cost can become a DoS vector on login endpoints if unthrottled",
            "Passwords alone still fail against phishing and user reuse without MFA"
          ],
          useCases: [
            "Production user credential storage",
            "Deriving disk-encryption keys from master passphrases (LUKS, KeePassXC)"
          ]
        },
        examPoints: [
          "Argon2id (winner of Password Hashing Competition), bcrypt, and scrypt are preferred over SHA-256/MD5 for passwords because they are intentionally slow and/or memory-hard.",
          "NIST 800-63B recommends minimum length (8+ / 15+ chars), checking against breached password lists, and dropping forced 90-day rotation.",
          "Credential stuffing reuses leaked username/password pairs across different websites."
        ],
        relatedConceptIds: ["sec-salting", "sec-mfa", "sec-authentication", "sec-sha-family"],
        quickRevision: [
          {
            id: "qr-pw-1",
            type: "Technical",
            question: "Why is salted SHA-256 still unsafe for storing user passwords compared to Argon2id?",
            answer: "SHA-256 is designed to be blazingly fast and uses almost no RAM, allowing GPUs to test billions of salted guesses per second.",
            explanation: "Salting stops rainbow tables, NOT fast per-user brute-force cracking; Argon2id adds heavy memory and time cost per guess."
          },
          {
            id: "qr-pw-2",
            type: "Conceptual",
            question: "What is credential stuffing, and what two controls stop it best?",
            answer: "Automated replay of password pairs leaked from another site; stopped by MFA and breach-password blocking / rate limiting.",
            explanation: "Because users reuse passwords, an unrelated third-party breach compromises accounts everywhere else unless MFA is enabled."
          }
        ]
      },
      {
        id: "sec-mfa",
        title: "Multi-Factor Authentication (MFA)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Identity & Credential Security",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Multi-Factor Authentication (MFA) requires a user to present at least two independent proofs from distinct authentication factor categories—Knowledge (know), Possession (have), or Inherence (are)—before access is granted.",
        whyItExists:
          "Passwords alone fail routinely due to phishing, keyloggers, and credential stuffing; requiring a second independent factor stops >99% of automated account takeovers even when the password is leaked.",
        howItWorks:
          "1. Factor 1 (Knowledge): User submits password, verified via Argon2id.\n2. Factor 2 (Possession): Server challenges with a TOTP 6-digit code (HMAC-SHA1 over shared secret + 30s time window) OR a FIDO2/WebAuthn cryptographic challenge signed by a hardware key bound to the exact origin domain.\n3. Note: Two passwords or password + security question is NOT MFA (both are Knowledge).",
        keyDetails: [
          "Phishing resistance hierarchy: FIDO2/WebAuthn (origin-bound, phishing-resistant) > Authenticator App TOTP / Number-Matching Push > SMS OTP (vulnerable to SIM-swapping and SS7 interception).",
          "MFA Fatigue (Push Bombing): Attackers spam push notifications until a tired user taps 'Approve'—mitigated by Number Matching.",
          "Recovery backup codes must be stored securely offline and invalidated after single use."
        ],
        workedExample: {
          title: "How WebAuthn/FIDO2 Defeats a Lookalike Phishing Site",
          scenario:
            "Attacker registers `g00gle-login.com`, proxies Alice's password, and forwards the FIDO2 challenge.",
          expectedOutcome:
            "Alice's browser passes `origin = \"g00gle-login.com\"` to her hardware key. Because the key's credential is cryptographically scoped to `google.com`, it refuses to sign—blocking the phishing relay completely (unlike SMS/TOTP)."
        },
        visual: {
          title: "2FA Flow: Password + Phishing-Resistant WebAuthn",
          caption: "Two distinct factor categories verify both user secret and origin-bound hardware possession.",
          spec: {
            kind: "sequence",
            actors: ["User + YubiKey", "Browser", "Auth Server"],
            messages: [
              { step: 1, from: 1, to: 2, label: "Factor 1: Submit username + password", tone: "accent" },
              { step: 2, from: 2, to: 1, label: "Return random 32B WebAuthn challenge", tone: "neutral" },
              { step: 3, from: 1, to: 0, label: "Pass challenge + exact origin URL", tone: "warn" },
              { step: 4, from: 0, to: 1, label: "Sign(challenge || origin) with PrivKey", tone: "success" },
              { step: 5, from: 1, to: 2, label: "Verify Sig with PubKey -> Session Granted", tone: "success" }
            ]
          },
          components: [
            { label: "Factor 1 (Knowledge)", desc: "Password proves what the user knows." },
            { label: "Browser Origin Binding", desc: "Embeds exact TLS domain into signed clientDataJSON so MitM proxies fail." },
            { label: "Factor 2 (Possession)", desc: "Hardware private key signs only after physical touch." }
          ],
          walkthroughSteps: [
            "After Factor 1 (password) passes, the Auth Server issues a fresh cryptographic challenge nonce.",
            "The browser combines the nonce with the verified TLS origin (`clientDataJSON`) and asks the YubiKey to sign.",
            "The YubiKey signs with its device-bound private key; the Auth Server verifies the signature and origin before issuing a session."
          ]
        },
        examples: [
          {
            title: "TOTP (RFC 6238) 6-Digit Code Generation",
            description: "How authenticator apps derive a 6-digit OTP from a shared secret and 30-second time step.",
            language: "python",
            code: "import hmac, hashlib, struct, time\ndef totp(secret: bytes, step=30):\n    counter = int(time.time() // step)\n    mac = hmac.new(secret, struct.pack(\">Q\", counter), hashlib.sha1).digest()\n    offset = mac[-1] & 0x0F\n    code = (struct.unpack(\">I\", mac[offset:offset+4])[0] & 0x7FFFFFFF) % 10**6\n    return f\"{code:06d}\"",
            output: "Generates synchronized 6-digit code valid for current 30-second window (e.g., '482910')"
          }
        ],
        comparisonTable: {
          title: "MFA Second-Factor Strength Comparison",
          headers: ["Method", "Factor Type", "SIM-Swap Safe?", "Phishing-Resistant?"],
          rows: [
            ["SMS OTP", "Possession (weak)", "No", "No (MitM proxy relays OTP)"],
            ["TOTP App", "Possession", "Yes", "No (MitM proxy relays 6 digits)"],
            ["Push + Number Match", "Possession", "Yes", "Partial (stops push fatigue)"],
            ["FIDO2 / Passkey", "Possession (+ Inherence)", "Yes", "Yes (cryptographic origin binding)"]
          ]
        },
        complexity: {
          notes: "TOTP/FIDO2 verification is O(1) symmetric HMAC or ECDSA signature verification (<2 ms)."
        },
        prosCons: {
          advantages: [
            "Blocks credential stuffing and leaked-password takeovers",
            "FIDO2/Passkeys eliminate both SMS SIM-swapping and real-time MitM phishing proxies"
          ],
          disadvantages: [
            "SMS MFA is vulnerable to SIM swapping and carrier breaches",
            "Device loss requires thoughtful backup/recovery flows without weakening security"
          ],
          useCases: [
            "Mandatory SSO login for cloud consoles, banking, and GitHub/CI",
            "Step-up authentication before high-risk actions (wire transfer, SSH root)"
          ]
        },
        examPoints: [
          "Password + PIN or Password + Security Question is NOT MFA—both belong to the Knowledge factor.",
          "True MFA requires >=2 DIFFERENT factor categories (Knowledge, Possession, Inherence).",
          "FIDO2/WebAuthn is phishing-resistant because signatures bind to the exact TLS origin; SMS and TOTP can still be phished by real-time proxies."
        ],
        relatedConceptIds: ["sec-authentication", "sec-password-security", "sec-phishing"],
        quickRevision: [
          {
            id: "qr-mfa-1",
            type: "Conceptual",
            question: "A bank asks for your password AND your mother's maiden name. Does this qualify as MFA?",
            answer: "No—both are Knowledge factors ('something you know').",
            explanation: "MFA requires at least two independent factor categories (e.g., Password [Knowledge] + TOTP/YubiKey [Possession])."
          },
          {
            id: "qr-mfa-2",
            type: "Comparison",
            question: "Why is FIDO2/WebAuthn superior to SMS OTP and TOTP apps against real-time phishing proxies?",
            answer: "FIDO2 cryptographically binds the signature to the exact domain origin, refusing to sign on a spoofed domain.",
            explanation: "SMS and TOTP codes can be typed by a victim into a phishing page and replayed in real time by the attacker."
          }
        ]
      }
    ]
  },
  {
    id: "sec-t-cryptography",
    title: "Cryptography, Hashing & PKI",
    moduleId: "sec-mod-crypto",
    moduleTitle: "Module 2 · Cryptography, Hashing & PKI",
    summary:
      "Symmetric and asymmetric encryption (AES, DES, RSA, Diffie-Hellman), cryptographic hash functions (SHA-256, MD5, Salting), digital signatures, X.509 certificates, PKI/CA trust hierarchies, and the TLS handshake.",
    concepts: [
      {
        id: "sec-cryptography",
        title: "Cryptography Foundations",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Cryptographic Primitives",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Cryptography is the mathematical discipline of securing communication and data in adversarial environments using encryption (confidentiality), cryptographic hashing/MACs (integrity), and digital signatures (authenticity and non-repudiation).",
        whyItExists:
          "Public networks like the Internet route packets through untrusted routers, Wi-Fi access points, and ISPs; cryptography ensures adversaries observing or modifying packets cannot read secrets or forge messages.",
        howItWorks:
          "1. Kerckhoffs's Principle: Security must rely solely on keeping the cryptographic Key secret—never on hiding the algorithm ('no security through obscurity').\n2. Three Core Pillars: Symmetric Ciphers (shared key), Asymmetric Ciphers (public/private keypairs), and Hash/MAC functions (one-way integrity digests).\n3. Shannon's Properties: Strong ciphers combine Confusion (obscuring key-to-ciphertext relation via substitution/S-boxes) and Diffusion (spreading 1 plaintext bit change across half the ciphertext bits—avalanche effect).",
        keyDetails: [
          "Kerckhoffs's Principle: Assume the attacker knows the full algorithm (e.g., AES, RSA); only the key is secret.",
          "Confusion hides the relationship between key and ciphertext; Diffusion hides plaintext statistical patterns across ciphertext.",
          "Cryptographic primitives are combined into protocols (e.g., TLS uses ECDHE for key exchange, AES-GCM for bulk data, RSA/ECDSA for identity, and SHA-256 for transcripts)."
        ],
        workedExample: {
          title: "Mapping Cryptographic Primitives Inside One HTTPS Request",
          scenario:
            "A browser fetches `https://bank.example/balance` over untrusted coffee-shop Wi-Fi.",
          expectedOutcome:
            "Asymmetric ECDSA verifies the bank's certificate; Diffie-Hellman (ECDHE) negotiates a fresh session key; Symmetric AES-256-GCM encrypts the HTTP payload (confidentiality) and tags it (integrity)."
        },
        visual: {
          title: "Taxonomy of Modern Cryptographic Primitives",
          caption: "Each primitive family solves a distinct security guarantee.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "sym",
                title: "Symmetric Ciphers",
                subtitle: "1 Shared Key",
                items: ["AES-128 / AES-256", "ChaCha20", "Fast bulk Confidentiality"],
                tone: "accent"
              },
              {
                id: "asym",
                title: "Asymmetric (PKC)",
                subtitle: "Public + Private Key",
                items: ["RSA / ECDH / Ed25519", "Key Exchange & Signatures"],
                tone: "success"
              },
              {
                id: "hash",
                title: "Hashes & MACs",
                subtitle: "Zero Key / Shared Key",
                items: ["SHA-256 / HMAC", "Argon2id (KDF)", "Integrity & Passwords"],
                tone: "warn"
              }
            ],
            links: [
              { from: "asym", to: "sym", label: "Establishes Session Key" },
              { from: "hash", to: "asym", label: "Digests Msg Before Sign" }
            ]
          },
          components: [
            { label: "Symmetric Ciphers", desc: "Encrypt gigabytes/sec using one shared secret key." },
            { label: "Asymmetric Ciphers", desc: "Solve key distribution and digital signatures without pre-shared secrets." },
            { label: "Hashes & MACs", desc: "Produce fixed-length integrity fingerprints and password verifiers." }
          ],
          walkthroughSteps: [
            "Asymmetric cryptography authenticates parties and exchanges a shared secret over an untrusted network.",
            "Symmetric cryptography uses that derived session key for high-speed bulk encryption.",
            "Cryptographic hashes compress messages before signing and verify data integrity end-to-end."
          ]
        },
        examples: [
          {
            title: "Shannon's Avalanche Effect Check",
            description: "Flipping a single character in input completely scrambles cryptographic output.",
            language: "bash",
            code: "printf \"hello\" | sha256sum\nprintf \"hellp\" | sha256sum",
            output: "2cf24dba5fb0a30e26e83b2ac5b9e29e... (hello)\n9a6747fc6259aa374ab4e1bb03074b6e... (hellp)"
          }
        ],
        complexity: {
          notes: "Symmetric AES achieves ~1–10 GB/s with AES-NI hardware instructions; asymmetric ops are ~1000x slower."
        },
        prosCons: {
          advantages: [
            "Provides mathematically grounded privacy, integrity, and authenticity",
            "Openly vetted public standards (NIST/IETF) resist hidden backdoors"
          ],
          disadvantages: [
            "One implementation flaw (reused nonce, weak PRNG, padding oracle) breaks mathematically sound ciphers",
            "Key lifecycle management (rotation, revocation, secure storage) is operationally hard"
          ],
          useCases: [
            "HTTPS/TLS web traffic, SSH, VPNs, full-disk encryption (FileVault/BitLocker)",
            "Code signing, software update verification, JWT tokens"
          ]
        },
        examPoints: [
          "Kerckhoffs's Principle: A cryptosystem should remain secure even if everything except the key is public knowledge.",
          "Confusion = key-to-ciphertext complexity (substitution); Diffusion = plaintext spread across ciphertext (permutation/avalanche).",
          "Never invent proprietary ('homegrown') encryption algorithms—security through obscurity fails peer review."
        ],
        relatedConceptIds: ["sec-plaintext-ciphertext", "sec-symmetric-encryption", "sec-asymmetric-encryption", "sec-hash-functions"],
        quickRevision: [
          {
            id: "qr-crypto-1",
            type: "Conceptual",
            question: "What does Kerckhoffs's Principle state?",
            answer: "A cryptosystem must be secure even if the attacker knows the exact algorithm, as long as the key remains secret.",
            explanation: "Public algorithms like AES undergo decades of scrutiny; security relies on key entropy, not hiding the code."
          },
          {
            id: "qr-crypto-2",
            type: "Comparison",
            question: "Distinguish Shannon's Confusion from Diffusion.",
            answer: "Confusion obscures the relationship between the key and ciphertext; Diffusion spreads single plaintext bit changes across the entire ciphertext.",
            explanation: "Together, S-boxes (confusion) and permutations/mixing (diffusion) defeat frequency and statistical cryptanalysis."
          }
        ]
      },
      {
        id: "sec-plaintext-ciphertext",
        title: "Plaintext & Ciphertext",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Cryptographic Primitives",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Plaintext is human- or machine-readable unencrypted data (input to encryption / output of decryption), whereas Ciphertext is the mathematically transformed, unreadable output produced by applying an encryption algorithm and key to plaintext.",
        whyItExists:
          "Distinguishing cleartext/plaintext from ciphertext defines the exact boundary where secrets can be exposed in memory, logs, or wire captures versus safely stored or transmitted.",
        howItWorks:
          "1. Plaintext $P$: Can be ASCII text, JSON, binary images, or SQL rows—anything readable prior to encryption.\n2. Encryption transform $C = E_K(P)$ maps $P$ into pseudo-random Ciphertext $C$ whose bytes reveal no statistical patterns of $P$ (indistinguishability under chosen-plaintext attack, IND-CPA).\n3. Only the authorized holder of key $K$ (or $K_{priv}$) can invert $C$ back to $P$.\n4. Note: Encoding (Base64, Hex) is NOT encryption—encoded text is still plaintext in disguise because no secret key is required to decode it.",
        keyDetails: [
          "Encoding (Base64/URL-encode) ≠ Encryption: Base64 has zero key and offers zero confidentiality.",
          "Good ciphertext must be indistinguishable from uniform random bytes—compressing or encrypting identical blocks twice with ECB mode leaks patterns!",
          "Ciphertext expansion: Modern AEAD ciphertext is slightly larger than plaintext because it includes an IV/nonce (12B) and authentication tag (16B)."
        ],
        workedExample: {
          title: "Why ECB Mode Leaks Plaintext Structure in Ciphertext",
          scenario:
            "A 32-byte plaintext containing two identical 16-byte blocks `\"TRANSFER_1000___\" + \"TRANSFER_1000___\"` is encrypted with AES-ECB vs AES-GCM (random 96-bit nonce).",
          expectedOutcome:
            "AES-ECB outputs identical 16-byte ciphertext blocks `C1 == C2`, revealing repetition! AES-GCM with a unique nonce outputs completely distinct, pseudo-random ciphertext plus a 16-byte tag."
        },
        visual: {
          title: "Plaintext → Keyed Cipher → Indistinguishable Ciphertext",
          caption: "Unlike reversible Base64 encoding, ciphertext requires a secret key to invert.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Plaintext (Readable Input)",
                statusNote: "Exposed if intercepted on wire",
                cells: [
                  { label: "\"MEET AT 5PM\"", highlight: "accent" },
                  { label: "Base64: TUVFVCBBVCA1UE0=", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Keyed Cipher Transform E_K(P)",
                statusNote: "Random Nonce + Secret Key K",
                cells: [
                  { label: "Key K (256-bit)", highlight: "success" },
                  { label: "Nonce: 0x4a19...", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Ciphertext + Tag (Unreadable)",
                statusNote: "Indistinguishable from random noise",
                cells: [
                  { label: "0x8e 3c f1 90 b4...", highlight: "success" },
                  { label: "AuthTag: 0x7d21...", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Plaintext & Base64", desc: "Readable data; Base64 merely changes representation with no secret key." },
            { label: "Key + Nonce", desc: "Ensures encrypting the same plaintext twice yields different ciphertext." },
            { label: "Ciphertext + Tag", desc: "Opaque byte stream protecting confidentiality and detecting tampering." }
          ],
          walkthroughSteps: [
            "Start with readable Plaintext `\"MEET AT 5PM\"` (Base64 is equally readable by anyone running `base64 -d`).",
            "Feed Plaintext, a 256-bit Key, and a fresh unique Nonce into AES-GCM.",
            "Output is pseudo-random Ciphertext plus a 16-byte Tag; without Key $K$, recovering Plaintext is computationally infeasible."
          ]
        },
        examples: [
          {
            title: "Base64 Encoding vs Real Ciphertext",
            description: "Demonstrating why Base64 provides zero secrecy compared to AES.",
            language: "bash",
            code: "echo -n \"MEET AT 5PM\" | base64\necho \"TUVFVCBBVCA1UE0=\" | base64 -d",
            output: "TUVFVCBBVCA1UE0=\nMEET AT 5PM  # Decoded with NO key!"
          }
        ],
        complexity: {
          notes: "Ciphertext length equals Plaintext length for stream/CTR/GCM modes, plus constant metadata (nonce + tag = 28 bytes)."
        },
        prosCons: {
          advantages: [
            "Clear separation lets developers audit where plaintext exists in memory/logs",
            "Randomized nonces guarantee semantic security (same message encrypts differently)"
          ],
          disadvantages: [
            "Encrypted ciphertext cannot be searched or indexed directly without specialized schemes",
            "Reusing a nonce in CTR/GCM leaks XOR of plaintexts ($C_1 \\oplus C_2 = P_1 \\oplus P_2$)"
          ],
          useCases: [
            "TLS wire payloads vs application memory buffers",
            "Encrypted S3 objects and database column encryption"
          ]
        },
        examPoints: [
          "Encoding (Base64, Hex, ASCII) is NOT encryption—there is no secret key.",
          "Ciphertext must satisfy IND-CPA: encrypting the same plaintext twice with a proper IV/nonce produces completely different ciphertext.",
          "ECB (Electronic Codebook) mode leaks repeated plaintext blocks in ciphertext and must not be used for multi-block data."
        ],
        relatedConceptIds: ["sec-cryptography", "sec-encryption-decryption", "sec-aes"],
        quickRevision: [
          {
            id: "qr-ptct-1",
            type: "Conceptual",
            question: "Why is Base64-encoding an API secret in a config file NOT considered ciphertext?",
            answer: "Because Base64 uses no secret key; anyone can decode it trivially with `base64 -d`.",
            explanation: "Encoding formats data for transport; encryption transforms plaintext using a secret key to enforce confidentiality."
          },
          {
            id: "qr-ptct-2",
            type: "Technical",
            question: "What happens if you encrypt two different plaintexts with AES-CTR or AES-GCM using the exact same key and nonce?",
            answer: "XORing the two ciphertexts cancels the keystream ($C_1 \\oplus C_2 = P_1 \\oplus P_2$), leaking plaintext and breaking authentication.",
            explanation: "Nonces in stream/CTR/GCM modes must NEVER repeat under the same key."
          }
        ]
      },
      {
        id: "sec-encryption-decryption",
        title: "Encryption & Decryption Process",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Cryptographic Primitives",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Encryption is the forward transformation $C = E(K_e, P)$ converting plaintext $P$ into ciphertext $C$, while Decryption is the inverse transformation $P = D(K_d, C)$ recovering the original plaintext using the authorized decryption key.",
        whyItExists:
          "Unlike one-way hashing (which intentionally discards original input), storage and communication require authorized recipients to losslessly recover the exact original data.",
        howItWorks:
          "1. Encryption $E(K_e, IV, P) \\rightarrow C$: Combines plaintext $P$, encryption key $K_e$, and initialization vector/nonce $IV$ through cipher rounds to output $C$ (plus optional authentication tag $T$).\n2. Decryption $D(K_d, IV, C, T) \\rightarrow P$: Verifies integrity tag $T$ first (Encrypt-then-MAC / AEAD), then reverses the cipher rounds using $K_d$ to reconstruct $P$ losslessly.\n3. Key Relationship: In symmetric encryption $K_e = K_d$; in asymmetric encryption $K_e = K_{pub}$ and $K_d = K_{priv}$.",
        keyDetails: [
          "Encryption MUST be reversible (bijective given the key); Hashing is strictly one-way and NOT encryption.",
          "Always authenticate ciphertext before decrypting (Encrypt-then-MAC or AEAD) to prevent padding oracle attacks.",
          "Block ciphers pad input to fixed block boundaries (e.g., PKCS#7 for 16-byte AES blocks) unless used in a streaming mode like CTR or GCM."
        ],
        workedExample: {
          title: "Round-Trip Encrypt-then-Verify Decryption Pipeline",
          scenario:
            "Sender encrypts `P = \"ACK_ORDER_42\"` with key `K` and 12-byte `IV = 0x01..0c`, then sends `(IV, C, Tag)` over the network.",
          expectedOutcome:
            "Receiver checks `Tag` first. If valid, $D(K, IV, C)$ returns exact `\"ACK_ORDER_42\"`. If 1 bit of `C` was flipped in transit, decryption aborts with `InvalidTag` before emitting corrupted plaintext."
        },
        visual: {
          title: "Bidirectional Encryption & Decryption Pipeline",
          caption: "Reversible round-trip transformation with IV and integrity verification.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pt", title: "Plaintext P", items: ["\"ACK_ORDER_42\""], tone: "accent" },
              { id: "enc", title: "Encrypt E(Ke, IV, P)", items: ["Applies key + IV", "Emits C + Tag"], tone: "success" },
              { id: "wire", title: "Untrusted Channel", items: ["(IV, Ciphertext C, Tag)"], tone: "warn" },
              { id: "dec", title: "Decrypt D(Kd, IV, C)", items: ["Verify Tag first", "Recover P losslessly"], tone: "success" }
            ],
            links: [
              { from: "pt", to: "enc", label: "Input P" },
              { from: "enc", to: "wire", label: "Ciphertext" },
              { from: "wire", to: "dec", label: "Verify & Invert" }
            ]
          },
          components: [
            { label: "Encrypt E(Ke, IV, P)", desc: "Transforms plaintext into ciphertext and attaches an integrity tag." },
            { label: "Untrusted Channel", desc: "Carries IV, ciphertext, and tag publicly; IV need not be secret, only unique." },
            { label: "Decrypt D(Kd, IV, C)", desc: "Verifies the tag before inverting the cipher back to exact plaintext." }
          ],
          walkthroughSteps: [
            "Encryption consumes Plaintext $P$, key $K_e$, and a unique $IV$ to emit Ciphertext $C$ and integrity Tag.",
            "Only `(IV, C, Tag)` crosses the untrusted channel; neither the key nor plaintext is ever transmitted.",
            "Decryption first authenticates `(IV, C, Tag)` with $K_d$, then runs $D$ to recover exact $P$."
          ]
        },
        examples: [
          {
            title: "OpenSSL AES-256-CBC Encrypt & Decrypt CLI",
            description: "Symmetric encryption with PBKDF2 key derivation and round-trip decryption.",
            language: "bash",
            code: "echo \"ACK_ORDER_42\" | openssl enc -aes-256-cbc -pbkdf2 -pass pass:SecretKey -base64 -out msg.enc\nopenssl enc -d -aes-256-cbc -pbkdf2 -pass pass:SecretKey -base64 -in msg.enc",
            output: "ACK_ORDER_42"
          }
        ],
        complexity: {
          notes: "Both Encryption and Decryption run in linear O(n) time relative to message length n bytes."
        },
        prosCons: {
          advantages: [
            "Losslessly restores exact binary or text data for authorized key holders",
            "Encrypt-then-MAC / AEAD integrates integrity check directly into decryption"
          ],
          disadvantages: [
            "Unauthenticated decryption (e.g., raw CBC) can leak plaintext via padding oracle errors",
            "Losing the decryption key permanently destroys access to encrypted data"
          ],
          useCases: [
            "End-to-end messaging, TLS record layer, encrypted backups",
            "Database envelope encryption (KMS)"
          ]
        },
        examPoints: [
          "Encryption is two-way (reversible with key); Hashing is one-way (irreversible).",
          "The IV / Nonce does NOT need to be secret, but it MUST be unpredictable (CBC) or strictly unique (CTR/GCM).",
          "Encrypt-then-MAC is cryptographically safer than MAC-then-Encrypt because tampered ciphertext is rejected before decryption runs."
        ],
        relatedConceptIds: ["sec-plaintext-ciphertext", "sec-symmetric-encryption", "sec-asymmetric-encryption"],
        quickRevision: [
          {
            id: "qr-ed-1",
            type: "Conceptual",
            question: "Does an Initialization Vector (IV) or Nonce need to be kept secret?",
            answer: "No—the IV/nonce can be sent in plaintext alongside the ciphertext, as long as it is unique (or unpredictable in CBC).",
            explanation: "Its purpose is preventing identical plaintexts from producing identical ciphertexts; only the key must stay secret."
          },
          {
            id: "qr-ed-2",
            type: "Technical",
            question: "Why is Encrypt-then-MAC preferred over MAC-then-Encrypt?",
            answer: "Encrypt-then-MAC verifies the tag on the ciphertext before invoking decryption, preventing chosen-ciphertext / padding oracle attacks.",
            explanation: "Invalid packets are discarded in constant time without feeding attacker-crafted bytes into the decryption padding logic."
          }
        ]
      },
      {
        id: "sec-symmetric-encryption",
        title: "Symmetric Encryption",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Symmetric Cryptography",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Symmetric encryption (single-key cryptography) uses the exact same secret key $K$ for both encrypting plaintext into ciphertext and decrypting ciphertext back into plaintext.",
        whyItExists:
          "Asymmetric algorithms (RSA/ECC) are orders of magnitude too slow for encrypting gigabytes of video, TLS streams, or full hard drives; symmetric ciphers achieve multi-GB/s throughput with minimal CPU overhead.",
        howItWorks:
          "1. Shared Secret Agreement: Sender and receiver share secret key $K$ (typically exchanged beforehand via Diffie-Hellman/RSA or derived by a KDF).\n2. Encryption: $C = E(K, P)$ transforms each character/block using $K$.\n3. Decryption: $P = D(K, C)$ inverts the exact transformation using the SAME key $K$.\n4. Real-world symmetric ciphers include block ciphers (AES, DES/3DES) and stream ciphers (ChaCha20).",
        keyDetails: [
          "Same key $K$ for both sides: Fast O(n) bulk encryption, ideal for data-at-rest and TLS session traffic.",
          "Key Distribution Problem: For $N$ users to communicate privately pairwise, you need $\\frac{N(N-1)}{2}$ distinct keys—solved in practice by asymmetric key exchange.",
          "Does NOT provide Non-Repudiation: Since both Alice and Bob hold the same key $K$, either party could have forged a symmetrically encrypted/MACed message."
        ],
        workedExample: {
          title: "Illustrative Symmetric Encrypt & Decrypt with Shared Key K = 3",
          scenario:
            "Illustrative pedagogical example (Caesar-shift cipher—real systems use AES-128/256, not Caesar): Alice and Bob pre-share secret key $K = 3$. Alice encrypts plaintext `\"MEET AT 5PM\"` by shifting letters/digits $+3$, sends ciphertext, and Bob decrypts using the SAME key $K = 3$ by shifting $-3$.",
          expectedOutcome:
            "Encrypt: `\"MEET AT 5PM\"` $+ K=3 \\rightarrow$ `\"PHHW DW 8SP\"` (`M->P, E->H, T->W, A->D, 5->8, P->S`). Decrypt: `\"PHHW DW 8SP\"` $+ \\text{Same } K=3 (-3) \\rightarrow$ `\"MEET AT 5PM\"`."
        },
        visual: {
          title: "Illustrative Symmetric Encryption: Plaintext + K=3 → Ciphertext",
          caption: "Pedagogical illustration only (real systems use AES/ChaCha20): Same key K=3 drives forward encryption (+3).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Input Plaintext (Illustrative)",
                statusNote: "Spaces preserved; letters & digits shift by +K",
                cells: [
                  { label: "M", highlight: "accent" },
                  { label: "E", highlight: "accent" },
                  { label: "E", highlight: "accent" },
                  { label: "T", highlight: "accent" },
                  { label: " ", highlight: "dim" },
                  { label: "A", highlight: "accent" },
                  { label: "T", highlight: "accent" },
                  { label: " ", highlight: "dim" },
                  { label: "5", highlight: "accent" },
                  { label: "P", highlight: "accent" },
                  { label: "M", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. Apply Shared Key K = 3 (+3 Shift)",
                statusNote: "Alice applies secret K=3",
                cells: [
                  { label: "+3", highlight: "warn" },
                  { label: "+3", highlight: "warn" },
                  { label: "+3", highlight: "warn" },
                  { label: "+3", highlight: "warn" },
                  { label: "keep", highlight: "dim" },
                  { label: "+3", highlight: "warn" },
                  { label: "+3", highlight: "warn" },
                  { label: "keep", highlight: "dim" },
                  { label: "+3", highlight: "warn" },
                  { label: "+3", highlight: "warn" },
                  { label: "+3", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Ciphertext Output: \"PHHW DW 8SP\"",
                statusNote: "Sent over network",
                cells: [
                  { label: "P", highlight: "success" },
                  { label: "H", highlight: "success" },
                  { label: "H", highlight: "success" },
                  { label: "W", highlight: "success" },
                  { label: " ", highlight: "dim" },
                  { label: "D", highlight: "success" },
                  { label: "W", highlight: "success" },
                  { label: " ", highlight: "dim" },
                  { label: "8", highlight: "success" },
                  { label: "S", highlight: "success" },
                  { label: "P", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Plaintext \"MEET AT 5PM\"", desc: "Original message before applying the shared key." },
            { label: "Shared Key K = 3", desc: "Illustrative symmetric shift key known to both Alice and Bob." },
            { label: "Ciphertext \"PHHW DW 8SP\"", desc: "Encrypted output transmitted across the channel." }
          ],
          walkthroughSteps: [
            "Alice starts with plaintext `\"MEET AT 5PM\"` and shared key `K = 3` (illustrative shift example).",
            "Each alphanumeric symbol shifts forward by 3: `M->P, E->H, T->W, A->D, 5->8, P->S`.",
            "The resulting ciphertext `\"PHHW DW 8SP\"` is transmitted to Bob."
          ]
        },
        extraVisuals: [
          {
            title: "Illustrative Symmetric Decryption: Ciphertext + Same K=3 → Plaintext",
            caption: "Pedagogical illustration only (real systems use AES/ChaCha20): Bob uses the exact same key K=3 (-3) to invert back to \"MEET AT 5PM\".",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "1. Received Ciphertext (Illustrative)",
                  statusNote: "Bob receives unreadable string",
                  cells: [
                    { label: "P", highlight: "warn" },
                    { label: "H", highlight: "warn" },
                    { label: "H", highlight: "warn" },
                    { label: "W", highlight: "warn" },
                    { label: " ", highlight: "dim" },
                    { label: "D", highlight: "warn" },
                    { label: "W", highlight: "warn" },
                    { label: " ", highlight: "dim" },
                    { label: "8", highlight: "warn" },
                    { label: "S", highlight: "warn" },
                    { label: "P", highlight: "warn" }
                  ]
                },
                {
                  stepTitle: "2. Apply Same Shared Key K = 3 (-3 Inverse Shift)",
                  statusNote: "Symmetric decryption uses identical key K=3",
                  cells: [
                    { label: "-3", highlight: "accent" },
                    { label: "-3", highlight: "accent" },
                    { label: "-3", highlight: "accent" },
                    { label: "-3", highlight: "accent" },
                    { label: "keep", highlight: "dim" },
                    { label: "-3", highlight: "accent" },
                    { label: "-3", highlight: "accent" },
                    { label: "keep", highlight: "dim" },
                    { label: "-3", highlight: "accent" },
                    { label: "-3", highlight: "accent" },
                    { label: "-3", highlight: "accent" }
                  ]
                },
                {
                  stepTitle: "3. Recovered Plaintext: \"MEET AT 5PM\"",
                  statusNote: "Exact original message restored",
                  cells: [
                    { label: "M", highlight: "success" },
                    { label: "E", highlight: "success" },
                    { label: "E", highlight: "success" },
                    { label: "T", highlight: "success" },
                    { label: " ", highlight: "dim" },
                    { label: "A", highlight: "success" },
                    { label: "T", highlight: "success" },
                    { label: " ", highlight: "dim" },
                    { label: "5", highlight: "success" },
                    { label: "P", highlight: "success" },
                    { label: "M", highlight: "success" }
                  ]
                }
              ]
            },
            components: [
              { label: "Ciphertext \"PHHW DW 8SP\"", desc: "Encrypted bytes arriving at Bob's endpoint." },
              { label: "Same Key K = 3 (-3)", desc: "Identical shared secret inverted during decryption." },
              { label: "Plaintext \"MEET AT 5PM\"", desc: "Exact original plaintext restored." }
            ],
            walkthroughSteps: [
              "Bob receives ciphertext `\"PHHW DW 8SP\"`.",
              "Using the SAME shared key `K = 3`, Bob applies the inverse `-3` shift to every alphanumeric character.",
              "`P->M, H->E, W->T, D->A, 8->5, S->P` restores `\"MEET AT 5PM\"` identically."
            ]
          }
        ],
        examples: [
          {
            title: "Illustrative Symmetric Shift Demo (Educational Only) vs Real AES",
            description: "Shows the exact K=3 round-trip from the worked example; use AES-GCM in production.",
            language: "python",
            code: "def sym_shift(text: str, k: int) -> str:\n    out = []\n    for ch in text:\n        if 'A' <= ch <= 'Z': out.append(chr((ord(ch)-65+k)%26 + 65))\n        elif '0' <= ch <= '9': out.append(chr((ord(ch)-48+k)%10 + 48))\n        else: out.append(ch)\n    return ''.join(out)\n\nct = sym_shift(\"MEET AT 5PM\", 3)   # Encrypt with K=3\npt = sym_shift(ct, -3)             # Decrypt with same K=3\nprint(ct, '->', pt)",
            output: "PHHW DW 8SP -> MEET AT 5PM"
          }
        ],
        complexity: {
          notes: "Symmetric ciphers run in O(n) time; $N$ users require $N(N-1)/2 = O(N^2)$ pairwise keys without a KDC/PKI."
        },
        prosCons: {
          advantages: [
            "Extremely fast throughput (multi-GB/s) with low battery and CPU footprint",
            "Shorter keys (128–256 bits) match security of 3072-bit RSA"
          ],
          disadvantages: [
            "Key distribution challenge: how to share K securely beforehand over an untrusted channel",
            "No non-repudiation because sender and receiver hold the exact same key"
          ],
          useCases: [
            "Full-disk encryption (BitLocker, FileVault, LUKS)",
            "TLS bulk session encryption after ECDHE key exchange"
          ]
        },
        examPoints: [
          "Symmetric encryption uses 1 shared key for both encryption and decryption; $n$ users need $n(n-1)/2$ keys.",
          "Symmetric encryption provides Confidentiality (and Integrity via AEAD/HMAC), NOT Non-Repudiation.",
          "128-bit symmetric key offers roughly equivalent security strength to 3072-bit RSA."
        ],
        relatedConceptIds: ["sec-aes", "sec-des", "sec-asymmetric-encryption", "sec-diffie-hellman"],
        quickRevision: [
          {
            id: "qr-sym-1",
            type: "Output-Based",
            question: "Using $n(n-1)/2$, how many distinct symmetric keys are needed for 10 users to communicate privately pairwise?",
            answer: "45 keys.",
            explanation: "$10 \\times 9 / 2 = 45$ unique pairwise symmetric keys."
          },
          {
            id: "qr-sym-2",
            type: "Conceptual",
            question: "Why cannot symmetric encryption alone prove non-repudiation?",
            answer: "Because both sender and receiver share the exact same secret key, so either party could have created the ciphertext.",
            explanation: "Non-repudiation requires an asymmetric private signing key held exclusively by the sender."
          }
        ]
      },
      {
        id: "sec-aes",
        title: "AES (Advanced Encryption Standard)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Symmetric Cryptography",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "AES (Rijndael) is the NIST-standardized symmetric block cipher operating on fixed 128-bit (16-byte) blocks organized as a $4 \\times 4$ byte state matrix, using 128-, 192-, or 256-bit keys across 10, 12, or 14 transformation rounds.",
        whyItExists:
          "DES's 56-bit key and 64-bit block size became trivial to brute-force by the late 1990s; NIST selected Rijndael in 2001 as a fast, hardware-friendly global standard immune to known differential and linear cryptanalysis.",
        howItWorks:
          "1. Initial `AddRoundKey`: XOR the $4 \\times 4$ plaintext state with Round Key 0.\n2. Standard Rounds (9 for AES-128, 11 for AES-192, 13 for AES-256) apply four steps:\n   - `SubBytes`: Non-linear byte substitution via S-box (Confusion).\n   - `ShiftRows`: Cyclic left shift of rows 1, 2, 3 by 1, 2, 3 bytes (Diffusion).\n   - `MixColumns`: Matrix multiplication in $GF(2^8)$ mixing column bytes (Diffusion).\n   - `AddRoundKey`: XOR with derived round subkey.\n3. Final Round omits `MixColumns`.\n4. Modern deployments wrap AES in GCM (Galois/Counter Mode) for parallelizable AEAD.",
        keyDetails: [
          "Block size is ALWAYS 128 bits (16 bytes) regardless of whether the key is 128, 192, or 256 bits.",
          "Round count formula: 128-bit key = 10 rounds; 192-bit key = 12 rounds; 256-bit key = 14 rounds.",
          "AES is a Substitution-Permutation Network (SPN), NOT a Feistel network like DES.",
          "Mode matters: Prefer AES-GCM (authenticated) over AES-CBC; NEVER use AES-ECB."
        ],
        workedExample: {
          title: "AES-128 State Matrix Round Execution",
          scenario:
            "A 16-byte block `54 77 6f 20 4f 6e 65 ...` enters AES-128 (`10 rounds`) in GCM mode with a 96-bit nonce.",
          expectedOutcome:
            "Round 0 XORs Key0; Rounds 1–9 run `SubBytes -> ShiftRows -> MixColumns -> AddRoundKey`; Round 10 skips `MixColumns`. Output ciphertext + 128-bit GHASH authentication tag takes <1 microsecond with CPU AES-NI."
        },
        visual: {
          title: "AES Substitution-Permutation Round Pipeline",
          caption: "AES processes a 4×4 byte state matrix across 10/12/14 rounds (128/192/256-bit keys).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "0. 128-bit State + AddRoundKey(K0)",
                statusNote: "Always 16 bytes (4×4 matrix)",
                cells: [
                  { label: "4×4 Byte State", highlight: "accent" },
                  { label: "XOR RoundKey[0]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "1..N-1. Main SPN Rounds (9/11/13x)",
                statusNote: "Confusion + Diffusion per round",
                cells: [
                  { label: "SubBytes (S-Box)", highlight: "success" },
                  { label: "ShiftRows", highlight: "accent" },
                  { label: "MixColumns GF(2^8)", highlight: "accent" },
                  { label: "AddRoundKey", highlight: "warn" }
                ]
              },
              {
                stepTitle: "N. Final Round (Omits MixColumns)",
                statusNote: "Produces 128-bit Ciphertext Block",
                cells: [
                  { label: "SubBytes", highlight: "success" },
                  { label: "ShiftRows", highlight: "accent" },
                  { label: "AddRoundKey(KN)", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "SubBytes", desc: "Non-linear S-box lookup providing Shannon's Confusion." },
            { label: "ShiftRows & MixColumns", desc: "Permute and mix bytes across rows/columns for full Diffusion." },
            { label: "AddRoundKey", desc: "XORs the round subkey derived by the AES key schedule." }
          ],
          walkthroughSteps: [
            "Load the 16-byte plaintext block into a 4×4 state matrix and XOR with Round Key 0.",
            "Execute 9 (AES-128), 11 (AES-192), or 13 (AES-256) full rounds of `SubBytes -> ShiftRows -> MixColumns -> AddRoundKey`.",
            "Execute the final round without `MixColumns` to emit the 128-bit ciphertext block."
          ]
        },
        examples: [
          {
            title: "AES-256-GCM Authenticated Encryption in Python",
            description: "Modern AEAD encryption using AES-256-GCM with a 96-bit random nonce.",
            language: "python",
            code: "import os\nfrom cryptography.hazmat.primitives.ciphers.aead import AESGCM\nkey = AESGCM.generate_key(bit_length=256)\nnonce = os.urandom(12)\nct = AESGCM(key).encrypt(nonce, b\"secret payload\", b\"metadata\")",
            output: "Produces encrypted bytes + 16-byte GCM authentication tag"
          }
        ],
        comparisonTable: {
          title: "AES Key Variants & Specifications",
          headers: ["Variant", "Key Size", "Block Size", "Rounds", "Security Margin"],
          rows: [
            ["AES-128", "128 bits", "128 bits", "10", "Standard (TLS 1.3 default)"],
            ["AES-192", "192 bits", "128 bits", "12", "Intermediate"],
            ["AES-256", "256 bits", "128 bits", "14", "Top Secret / Post-Quantum safe (Grover 128-bit)"]
          ]
        },
        complexity: {
          timeAverage: "O(n)",
          notes: "Hardware AES-NI executes AES-128/256 in ~1–4 cycles/byte."
        },
        prosCons: {
          advantages: [
            "Hardware-accelerated on virtually all modern x86, ARM, and mobile CPUs",
            "AES-256 retains ~128-bit effective strength even against Grover's quantum search"
          ],
          disadvantages: [
            "Misuse of ECB mode or nonce reuse in GCM breaks security catastrophically",
            "Software-only table implementations without constant-time care leak cache timing"
          ],
          useCases: [
            "TLS 1.3 (`TLS_AES_128_GCM_SHA256`, `TLS_AES_256_GCM_SHA384`)",
            "WPA2/WPA3 Wi-Fi, disk encryption, and KMS envelope keys"
          ]
        },
        examPoints: [
          "AES block size is fixed at 128 bits; ONLY the key size varies (128 / 192 / 256 bits) -> 10 / 12 / 14 rounds.",
          "Final round of AES omits `MixColumns` so encryption and decryption symmetry stays clean.",
          "AES is a Substitution-Permutation Network (SPN), unlike DES which is a Feistel cipher."
        ],
        relatedConceptIds: ["sec-des", "sec-symmetric-encryption", "sec-ssl-tls"],
        quickRevision: [
          {
            id: "qr-aes-1",
            type: "Technical",
            question: "What are the block size and number of rounds for AES-256?",
            answer: "128-bit block size and 14 rounds.",
            explanation: "All AES variants use a 128-bit (16-byte) block; rounds scale as 10 (128-bit), 12 (192-bit), 14 (256-bit)."
          },
          {
            id: "qr-aes-2",
            type: "Conceptual",
            question: "Which AES step is omitted in the final round?",
            answer: "MixColumns.",
            explanation: "The final round performs only SubBytes, ShiftRows, and AddRoundKey."
          }
        ]
      },
      {
        id: "sec-des",
        title: "DES (Data Encryption Standard)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Symmetric Cryptography",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "DES (Data Encryption Standard) is a legacy 1977 symmetric block cipher using a 64-bit block size and a 56-bit effective key (8 parity bits in a 64-bit key) over a 16-round Feistel network—now cryptographically broken due to brute-forceable key size.",
        whyItExists:
          "Understanding DES explains Feistel cipher architecture, why 56-bit keys collapsed under Moore's Law (EFF Deep Crack broke DES in <24 hours in 1998), and why 3DES was only a temporary bridge before AES.",
        howItWorks:
          "1. Initial Permutation (IP) splits the 64-bit plaintext block into two 32-bit halves: $L_0$ and $R_0$.\n2. 16 Feistel Rounds: $L_i = R_{i-1}$ and $R_i = L_{i-1} \\oplus F(R_{i-1}, K_i)$, where round function $F$ expands 32 bits to 48 bits, XORs the 48-bit round subkey, passes through 8 S-boxes (down to 32 bits), and permutes via P-box.\n3. Decryption uses the EXACT same Feistel structure with round keys applied in reverse order ($K_{16} \\dots K_1$).\n4. 3DES applies `Encrypt(K1) -> Decrypt(K2) -> Encrypt(K3)` (EDE) for backward compatibility, yielding 112-bit effective security (deprecated by NIST in 2023 due to Sweet32 64-bit block collisions).",
        keyDetails: [
          "DES key is stored as 64 bits, of which 8 are parity bits—leaving only $2^{56}$ effective keys (broken in hours today).",
          "DES block size is 64 bits, making it vulnerable to birthday-bound collisions (Sweet32 attack) after $\\sim 2^{32}$ blocks (32 GB).",
          "Triple DES (3DES) with 3 keys has theoretical 168 bits, but Meet-in-the-Middle reduces security to 112 bits; retired in favor of AES."
        ],
        workedExample: {
          title: "One Feistel Round in DES ($L_1, R_1$ Update)",
          scenario:
            "A 64-bit block enters Round 1 split into 32-bit halves $L_0 = \\text{0x12345678}$ and $R_0 = \\text{0x9ABCDEF0}$ with 48-bit subkey $K_1$.",
          expectedOutcome:
            "$L_1$ directly copies $R_0$ (`0x9ABCDEF0`). $R_1 = L_0 \\oplus F(R_0, K_1)$. Because $L_0$ is XORed with $F(R_0, K_1)$, decryption does not require $F$ itself to be invertible!"
        },
        visual: {
          title: "DES 16-Round Feistel Network Step",
          caption: "64-bit block split into 32-bit halves; only half the block is transformed per round.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Input 64-bit Block Split (After IP)",
                statusNote: "56-bit effective key (+8 parity bits)",
                cells: [
                  { label: "L0 (32 bits)", highlight: "accent" },
                  { label: "R0 (32 bits)", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Feistel F-Function (Rounds 1..16)",
                statusNote: "Expand 32->48b, XOR Ki, 8 S-Boxes->32b, P-Box",
                cells: [
                  { label: "F(R0, K1)", highlight: "warn" },
                  { label: "XOR with L0", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Swapped Halves Output",
                statusNote: "Same circuit decrypts using K16..K1",
                cells: [
                  { label: "L1 = R0", highlight: "success" },
                  { label: "R1 = L0 ^ F(R0,K1)", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "L0 / R0 Halves", desc: "32-bit halves derived from Initial Permutation of the 64-bit block." },
            { label: "F-Function", desc: "Non-linear S-box substitution and P-box permutation mixed with 48-bit subkey." },
            { label: "Reverse Key Order", desc: "Feistel structure lets identical hardware decrypt simply by reversing subkeys." }
          ],
          walkthroughSteps: [
            "Permute the 64-bit block via IP and split into 32-bit halves $L_0$ and $R_0$.",
            "Compute $F(R_{i-1}, K_i)$ using the 48-bit round subkey and XOR the result with $L_{i-1}$ to form $R_i$.",
            "Set $L_i = R_{i-1}$, repeat for 16 rounds, and apply Final Permutation ($IP^{-1}$)."
          ]
        },
        examples: [
          {
            title: "Why Legacy DES Must Be Disabled in TLS/OpenSSL",
            description: "Inspecting deprecated weak ciphers vs modern AES suites.",
            language: "bash",
            code: "openssl ciphers -v 'DES:3DES' | head -n 3",
            output: "DES-CBC3-SHA  TLSv1.0 Kx=RSA  Au=RSA  Enc=3DES(168)  Mac=SHA1  # DEPRECATED / WEAK"
          }
        ],
        comparisonTable: {
          title: "DES vs 3DES vs AES",
          headers: ["Property", "DES", "3DES (TDEA)", "AES-128"],
          rows: [
            ["Structure", "Feistel (16 rounds)", "Feistel (48 rounds)", "SPN (10 rounds)"],
            ["Block Size", "64 bits (Sweet32 risk)", "64 bits (Sweet32 risk)", "128 bits"],
            ["Effective Key Size", "56 bits (Broken)", "112 bits (Deprecated)", "128 bits (Strong)"],
            ["Speed", "Slow in software", "3x slower than DES", "Fastest (AES-NI)"]
          ]
        },
        complexity: {
          timeWorst: "O(2^56) brute force",
          notes: "56-bit key space ($7.2 \\times 10^{16}$) is exhaustively searchable in hours on modern FPGA/GPU clusters."
        },
        prosCons: {
          advantages: [
            "Pioneered standardized symmetric cryptography and Feistel S-box design",
            "Identical encryption/decryption circuit reduces hardware gate count"
          ],
          disadvantages: [
            "56-bit key is completely insecure against modern brute force",
            "64-bit block size leaks data under Sweet32 birthday attacks (~32 GB)"
          ],
          useCases: [
            "Historical/exam study of Feistel networks and Meet-in-the-Middle attacks",
            "Legacy banking HSM migration (retiring 3DES in favor of AES)"
          ]
        },
        examPoints: [
          "DES uses a 64-bit block and 56-bit effective key (8 parity bits in the 64-bit input key) over 16 Feistel rounds.",
          "Double DES offers only ~57-bit security (not 112) due to the Meet-in-the-Middle attack; 3DES gives 112-bit effective security.",
          "Both DES and 3DES are deprecated; always use AES or ChaCha20."
        ],
        relatedConceptIds: ["sec-aes", "sec-symmetric-encryption"],
        quickRevision: [
          {
            id: "qr-des-1",
            type: "Technical",
            question: "Why is DES's effective key length 56 bits even though users supply a 64-bit key?",
            answer: "Every 8th bit (8 bits total) is reserved as a parity check bit and stripped by Permuted Choice 1 (PC-1).",
            explanation: "Only 56 bits actually enter the key schedule, leaving $2^{56}$ possible keys."
          },
          {
            id: "qr-des-2",
            type: "Conceptual",
            question: "Why was Double DES never adopted instead of Triple DES?",
            answer: "Because a Meet-in-the-Middle attack breaks Double DES in $O(2^{57})$ operations rather than $O(2^{112})$.",
            explanation: "An attacker encrypts known plaintext forward with all $2^{56}$ keys and decrypts ciphertext backward, matching collisions in a lookup table."
          }
        ]
      },
      {
        id: "sec-asymmetric-encryption",
        title: "Asymmetric Encryption (Public-Key Cryptography)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Asymmetric Cryptography",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Asymmetric encryption (Public-Key Cryptography) uses a mathematically linked pair of keys—a publicly shared Public Key ($K_{pub}$) and a strictly confidential Private Key ($K_{priv}$)—such that data encrypted with one key can only be decrypted by the other.",
        whyItExists:
          "Two strangers on the Internet (e.g., your browser and an e-commerce site) cannot safely mail each other a shared symmetric key first; public-key cryptography lets anyone encrypt to Bob or verify Bob's signatures using his public key alone.",
        howItWorks:
          "1. Key Generation: Bob generates $(K_{pub}, K_{priv})$ based on a one-way trapdoor math problem (integer factorization in RSA, discrete logarithm in ECC).\n2. Confidentiality Mode: Alice encrypts $C = E(K_{pub}^{Bob}, P)$; only Bob's $K_{priv}^{Bob}$ can compute $P = D(K_{priv}^{Bob}, C)$.\n3. Authenticity / Signature Mode: Bob signs hash $H(M)$ with $K_{priv}^{Bob}$; anyone verifies it using $K_{pub}^{Bob}$.\n4. Hybrid Encryption: Because asymmetric math is ~1000x slower, systems asymmetrically encrypt/exchange a small symmetric AES key, then encrypt large payloads with AES.",
        keyDetails: [
          "Public key is distributed openly; Private key NEVER leaves its owner's device/HSM.",
          "Solves the $O(N^2)$ key distribution problem: $N$ users only need $N$ keypairs ($2N$ keys total).",
          "Never encrypt multi-megabyte files directly with RSA—use Hybrid Encryption (RSA/ECDH + AES-GCM)."
        ],
        workedExample: {
          title: "Confidentiality vs Digital Signature Key Usage",
          scenario:
            "Alice wants to send a secret invoice to Bob AND prove to Bob that Alice sent it.",
          expectedOutcome:
            "To keep the invoice secret (Confidentiality), Alice encrypts using **Bob's Public Key** (only Bob's Private Key decrypts). To prove authorship (Authenticity/Non-Repudiation), Alice signs the invoice hash using **Alice's Private Key** (Bob verifies with Alice's Public Key)."
        },
        visual: {
          title: "Asymmetric Confidentiality: Encrypt with Recipient's Public Key",
          caption: "Anyone can lock the box with Bob's Public Key; only Bob's Private Key unlocks it.",
          spec: {
            kind: "sequence",
            actors: ["Alice (Sender)", "Public Channel", "Bob (Receiver)"],
            messages: [
              { step: 1, from: 2, to: 0, label: "Publish Bob's Public Key (K_pub)", tone: "accent" },
              { step: 2, from: 0, to: 1, label: "C = Encrypt(K_pub, AES_Session_Key)", note: "Even Alice cannot decrypt C now", tone: "warn" },
              { step: 3, from: 1, to: 2, label: "Forward Ciphertext C", tone: "neutral" },
              { step: 4, from: 2, to: 2, label: "Decrypt(K_priv, C) -> AES_Session_Key", tone: "success" }
            ]
          },
          components: [
            { label: "Bob's Public Key", desc: "Distributed openly via certificates or key servers; used to encrypt to Bob." },
            { label: "Ciphertext C", desc: "Safe on public networks; useless even to Alice once encrypted." },
            { label: "Bob's Private Key", desc: "Never transmitted; sole key capable of inverting C." }
          ],
          walkthroughSteps: [
            "Bob publishes his Public Key ($K_{pub}$) while keeping his Private Key ($K_{priv}$) strictly secret.",
            "Alice encrypts the session key using Bob's Public Key and sends ciphertext $C$ over the public Internet.",
            "Bob applies his Private Key to recover the session key; passive sniffers holding only $K_{pub}$ cannot invert $C$."
          ]
        },
        examples: [
          {
            title: "Asymmetric Key Scaling vs Symmetric Key Scaling",
            description: "Calculating total keys required for 1,000 communicating participants.",
            language: "python",
            code: "n = 1000\nsym_keys = n * (n - 1) // 2\nasym_keys = 2 * n\nprint(f\"Symmetric: {sym_keys:,} vs Asymmetric: {asym_keys:,}\")",
            output: "Symmetric: 499,500 vs Asymmetric: 2,000"
          }
        ],
        comparisonTable: {
          title: "Symmetric vs Asymmetric Encryption",
          headers: ["Dimension", "Symmetric (AES)", "Asymmetric (RSA/ECC)"],
          rows: [
            ["Keys Used", "1 shared secret key", "2 keys (Public + Private)"],
            ["Speed", "Very fast (GB/s)", "Slow (ops/sec, ~1000x slower)"],
            ["Key Scaling (N users)", "N(N-1)/2 keys", "2N keys (N pairs)"],
            ["Non-Repudiation", "No", "Yes (via Private signing key)"],
            ["Primary Role", "Bulk data encryption", "Key exchange & Digital Signatures"]
          ]
        },
        complexity: {
          notes: "Requires O(N) keypairs for N users; modular exponentiation / EC scalar mult is O(k^3) in key bit-length k."
        },
        prosCons: {
          advantages: [
            "Eliminates pre-shared secret delivery over untrusted networks",
            "Enables digital signatures and non-repudiation"
          ],
          disadvantages: [
            "Too slow and size-constrained for large files or streaming video",
            "Public keys still require PKI/CA binding to stop MitM key substitution"
          ],
          useCases: [
            "TLS certificate authentication & key encapsulation",
            "PGP/GPG email encryption, SSH key login, cryptocurrency wallets"
          ]
        },
        examPoints: [
          "To send a confidential message TO Bob, encrypt with BOB's PUBLIC key.",
          "To sign a message FROM Alice, sign with ALICE's PRIVATE key.",
          "Real protocols use Hybrid Cryptography: Asymmetric establishes the key, Symmetric encrypts the bulk data."
        ],
        relatedConceptIds: ["sec-rsa", "sec-diffie-hellman", "sec-digital-signatures", "sec-symmetric-encryption"],
        quickRevision: [
          {
            id: "qr-asym-1",
            type: "Scenario",
            question: "Alice wants to send a confidential document to Bob using asymmetric encryption. Which key does she use to encrypt it?",
            answer: "Bob's Public Key.",
            explanation: "Only Bob holds Bob's Private Key, ensuring only Bob can decrypt the ciphertext."
          },
          {
            id: "qr-asym-2",
            type: "Conceptual",
            question: "Why do HTTPS and PGP never encrypt a 1 GB file directly with RSA?",
            answer: "RSA is ~1000x slower than AES and can only encrypt blocks smaller than its modulus (~200–400 bytes).",
            explanation: "Instead, Hybrid Encryption wraps a 256-bit AES key with RSA/ECC and encrypts the 1 GB file with AES."
          }
        ]
      },
      {
        id: "sec-rsa",
        title: "RSA Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Asymmetric Cryptography",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "RSA (Rivest–Shamir–Adleman) is a foundational asymmetric cryptosystem whose security rests on the computational difficulty of factoring the product $N = p \\cdot q$ of two large secret prime numbers.",
        whyItExists:
          "Before RSA (1977), all deployed encryption required securely couriered shared keys; RSA enabled both public-key encryption and digital signatures over open networks.",
        howItWorks:
          "1. Choose two large primes $p, q$ and compute modulus $N = p \\cdot q$ and Euler's totient $\\phi(N) = (p-1)(q-1)$.\n2. Pick public exponent $e$ (commonly $65537$) coprime to $\\phi(N)$: $\\gcd(e, \\phi(N)) = 1$.\n3. Compute private exponent $d = e^{-1} \\pmod{\\phi(N)}$ via Extended Euclidean Algorithm.\n4. Public Key $= (e, N)$; Private Key $= (d, N)$ (discard $p, q, \\phi(N)$).\n5. Encryption: $C = M^e \\bmod N$; Decryption: $M = C^d \\bmod N$.\n6. Modern RSA MUST use OAEP padding for encryption and PSS padding for signatures (never raw 'textbook RSA').",
        keyDetails: [
          "Minimum secure RSA modulus today is 2048 bits (3072 bits for 128-bit equivalence); 1024-bit RSA is deprecated.",
          "Textbook RSA ($M^e \\bmod N$ without OAEP padding) is deterministic and malleably broken ($C_1 \\cdot C_2 = (M_1 M_2)^e \\bmod N$).",
          "RSA encryption does NOT provide Forward Secrecy in TLS—which is why TLS 1.3 removed RSA key transport in favor of ECDHE."
        ],
        workedExample: {
          title: "Tiny Pedagogical RSA Walkthrough ($p=11, q=13$)",
          scenario:
            "Generate keys with $p=11, q=13$, pick $e=7$, and encrypt/decrypt message $M = 9$. (Note: real keys use 1024+ bit primes.)",
          expectedOutcome:
            "$N = 11 \\times 13 = 143$; $\\phi(N) = 10 \\times 12 = 120$. Since $7 \\times 103 = 721 \\equiv 1 \\pmod{120}$, private key $d = 103$. Encrypt: $C = 9^7 \\bmod 143 = 48$. Decrypt: $M = 48^{103} \\bmod 143 = 9$."
        },
        visual: {
          title: "RSA Key Generation, Encryption & Decryption Flow",
          caption: "Trapdoor: Multiplying p·q is O(1); factoring N back into p, q is sub-exponentially hard.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. KeyGen: Primes p=11, q=13",
                statusNote: "Trapdoor keeps p, q, phi(N) secret",
                cells: [
                  { label: "N = 143", highlight: "accent" },
                  { label: "phi(N) = 120", highlight: "dim" },
                  { label: "Pub (e=7, N=143)", highlight: "success" },
                  { label: "Priv (d=103, N=143)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Encrypt M = 9 with Public (e=7, N=143)",
                statusNote: "C = M^e mod N",
                cells: [
                  { label: "9^7 mod 143", highlight: "accent" },
                  { label: "Ciphertext C = 48", highlight: "success" }
                ]
              },
              {
                stepTitle: "3. Decrypt C = 48 with Private (d=103, N=143)",
                statusNote: "M = C^d mod N",
                cells: [
                  { label: "48^103 mod 143", highlight: "warn" },
                  { label: "Recovered M = 9", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Modulus N & phi(N)", desc: "Computing d requires knowing phi(N)=(p-1)(q-1), which requires factoring N." },
            { label: "Public (e, N)", desc: "Used by senders to encrypt or by verifiers to check RSA signatures." },
            { label: "Private (d, N)", desc: "Held exclusively by owner to decrypt or generate signatures." }
          ],
          walkthroughSteps: [
            "Compute $N = p \\cdot q = 143$ and $\\phi(N) = (p-1)(q-1) = 120$, then pick $e=7$ and solve $7d \\equiv 1 \\pmod{120} \\Rightarrow d=103$.",
            "Sender computes $C = 9^7 \\bmod 143 = 48$ using the public key $(7, 143)$.",
            "Receiver computes $48^{103} \\bmod 143 = 9$ using private exponent $d=103$."
          ]
        },
        examples: [
          {
            title: "Verify the Toy RSA Math in Python",
            description: "Python `pow(base, exp, mod)` runs modular exponentiation cleanly.",
            language: "python",
            code: "p, q = 11, 13\nN = p * q\nphi = (p - 1) * (q - 1)\ne = 7\nd = pow(e, -1, phi)\nC = pow(9, e, N)\nM = pow(C, d, N)\nprint(f\"N={N}, d={d}, C={C}, M={M}\")",
            output: "N=143, d=103, C=48, M=9"
          }
        ],
        complexity: {
          timeAverage: "O((log N)^3) modular exp",
          notes: "Verification/Encryption with small e=65537 is fast O((log N)^2); Private key decryption/signing is slower unless CRT is used."
        },
        prosCons: {
          advantages: [
            "Ubiquitous ecosystem support across browsers, HSMs, SSH, and JWTs",
            "Fast signature verification with $e = 65537$"
          ],
          disadvantages: [
            "Large keys (2048–4096 bits) compared to ECC (256 bits) for equal security",
            "No Forward Secrecy for key transport; vulnerable to Shor's quantum algorithm"
          ],
          useCases: [
            "Digital signatures in X.509 certificates and code signing (RSA-PSS)",
            "Legacy key wrapping (RSA-OAEP)"
          ]
        },
        examPoints: [
          "RSA security relies on the hardness of Integer Factorization ($N = p \\cdot q$), whereas Diffie-Hellman relies on Discrete Logarithm.",
          "Always verify $\\gcd(e, \\phi(N)) = 1$ and $e \\cdot d \\equiv 1 \\pmod{\\phi(N)}$.",
          "If $p$ and $q$ are too close together, Fermat factorization breaks RSA quickly; always use random 1024+ bit primes and OAEP/PSS padding."
        ],
        relatedConceptIds: ["sec-asymmetric-encryption", "sec-diffie-hellman", "sec-digital-signatures"],
        quickRevision: [
          {
            id: "qr-rsa-1",
            type: "Output-Based",
            question: "In RSA, if $p=5, q=11$, and $e=3$, what is the private exponent $d$?",
            answer: "$d = 27$.",
            explanation: "$\\phi(55) = 4 \\times 10 = 40$. We solve $3d \\equiv 1 \\pmod{40}$; $3 \\times 27 = 81 = 2(40) + 1$, so $d = 27$."
          },
          {
            id: "qr-rsa-2",
            type: "Conceptual",
            question: "Why was RSA key exchange removed from TLS 1.3?",
            answer: "It lacks Perfect Forward Secrecy (PFS).",
            explanation: "If a server's static RSA private key is stolen years later, an attacker can decrypt all recorded past TLS traffic; ECDHE prevents this."
          }
        ]
      },
      {
        id: "sec-diffie-hellman",
        title: "Diffie-Hellman Key Exchange",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Asymmetric Cryptography",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Diffie-Hellman (DH / ECDHE) is a cryptographic key-agreement protocol allowing two parties to jointly derive an identical shared secret key over a completely public, eavesdropped channel without ever transmitting the key itself.",
        whyItExists:
          "Even if an attacker records every packet sent between Alice and Bob, Diffie-Hellman lets them agree on an ephemeral AES session key that gives Perfect Forward Secrecy (PFS).",
        howItWorks:
          "1. Public Parameters: Agree openly on prime $p$ and generator $g$.\n2. Private Ephemeral Secrets: Alice picks secret $a$; Bob picks secret $b$.\n3. Public Shares: Alice sends $A = g^a \\bmod p$; Bob sends $B = g^b \\bmod p$.\n4. Shared Secret Computation: Alice computes $S = B^a \\bmod p = g^{ba} \\bmod p$; Bob computes $S = A^b \\bmod p = g^{ab} \\bmod p$.\n5. Security: Recovering $a$ from $(p, g, g^a \\bmod p)$ requires solving the Discrete Logarithm Problem. **Crucial**: Unauthenticated DH is vulnerable to MitM unless signed by certificates (as in TLS ECDHE).",
        keyDetails: [
          "DH is a **Key Agreement** protocol only—it does NOT encrypt data directly or authenticate identities by itself.",
          "Ephemeral Diffie-Hellman (DHE / ECDHE) generates fresh $a, b$ per session, providing **Perfect Forward Secrecy (PFS)**.",
          "Unauthenticated DH is defeated by Man-in-the-Middle (MitM) unless peers sign $A$ and $B$ using RSA/ECDSA certificates."
        ],
        workedExample: {
          title: "Numeric Diffie-Hellman Exchange ($p=23, g=5$)",
          scenario:
            "Public parameters $p=23, g=5$. Alice picks secret $a=6$; Bob picks secret $b=15$. Eve sniffs everything sent on the wire.",
          expectedOutcome:
            "Alice sends $A = 5^6 \\bmod 23 = 8$. Bob sends $B = 5^{15} \\bmod 23 = 19$. Alice computes $S = 19^6 \\bmod 23 = 2$. Bob computes $S = 8^{15} \\bmod 23 = 2$. Both obtain shared secret $S = 2$ while Eve only sees $(23, 5, 8, 19)$."
        },
        visual: {
          title: "Diffie-Hellman Public Channel Key Agreement",
          caption: "Eve observes p, g, A=8, B=19, yet cannot compute shared secret S=2 without a or b.",
          spec: {
            kind: "sequence",
            actors: ["Alice (secret a=6)", "Public Wire (Eve)", "Bob (secret b=15)"],
            messages: [
              { step: 1, from: 0, to: 2, label: "Public params: p=23, g=5", tone: "neutral" },
              { step: 2, from: 0, to: 2, label: "Send A = 5^6 mod 23 = 8", note: "Eve sees A=8", tone: "accent" },
              { step: 3, from: 2, to: 0, label: "Send B = 5^15 mod 23 = 19", note: "Eve sees B=19", tone: "accent" },
              { step: 4, from: 0, to: 0, label: "S = B^a mod 23 = 19^6 mod 23 = 2", tone: "success" },
              { step: 5, from: 2, to: 2, label: "S = A^b mod 23 = 8^15 mod 23 = 2", tone: "success" }
            ]
          },
          components: [
            { label: "Secrets (a=6, b=15)", desc: "Never leave Alice's or Bob's memory; erased after session in ECDHE." },
            { label: "Public Shares (A=8, B=19)", desc: "Safe to expose to passive sniffers due to Discrete Logarithm hardness." },
            { label: "Derived Secret (S=2)", desc: "Passed through HKDF to generate symmetric AES keys." }
          ],
          walkthroughSteps: [
            "Alice and Bob openly agree on $p=23, g=5$ while keeping $a=6$ and $b=15$ private.",
            "Alice transmits $A = 5^6 \\bmod 23 = 8$ and Bob transmits $B = 5^{15} \\bmod 23 = 19$.",
            "Alice computes $19^6 \\bmod 23 = 2$ and Bob computes $8^{15} \\bmod 23 = 2$—arriving at identical secret $S=2$."
          ]
        },
        examples: [
          {
            title: "Diffie-Hellman Shared Secret Verification in Python",
            description: "Simulating the numeric exchange from the worked example.",
            language: "python",
            code: "p, g = 23, 5\na, b = 6, 15\nA, B = pow(g, a, p), pow(g, b, p)\nS_alice, S_bob = pow(B, a, p), pow(A, b, p)\nprint(f\"A={A}, B={B}, S_alice={S_alice}, S_bob={S_bob}\")",
            output: "A=8, B=19, S_alice=2, S_bob=2"
          }
        ],
        complexity: {
          notes: "Elliptic-Curve Diffie-Hellman (X25519/ECDHE) achieves 128-bit security with 256-bit keys vs 3072-bit classic DH."
        },
        prosCons: {
          advantages: [
            "Enables Perfect Forward Secrecy (compromised long-term key cannot decrypt past traffic)",
            "Fast and compact with Elliptic Curves (X25519 in TLS 1.3 / WireGuard)"
          ],
          disadvantages: [
            "Provides zero authentication on its own—susceptible to active MitM unless signed",
            "Broken by Shor's algorithm on large fault-tolerant quantum computers (motivating ML-KEM)"
          ],
          useCases: [
            "TLS 1.3 handshake (`ECDHE`), Signal Protocol (X3DH), SSH, IPsec IKEv2"
          ]
        },
        examPoints: [
          "Diffie-Hellman is strictly for KEY AGREEMENT (not bulk encryption, not authentication).",
          "Raw Diffie-Hellman protects against PASSIVE sniffing, NOT ACTIVE Man-in-the-Middle attacks—combine with digital signatures/certificates.",
          "Security relies on the Discrete Logarithm Problem (DLP) / Elliptic Curve DLP."
        ],
        relatedConceptIds: ["sec-rsa", "sec-ssl-tls", "sec-mitm"],
        quickRevision: [
          {
            id: "qr-dh-1",
            type: "Scenario",
            question: "What happens if an active attacker sits between Alice and Bob during an unauthenticated Diffie-Hellman exchange?",
            answer: "The attacker performs a Man-in-the-Middle attack, establishing secret $S_1$ with Alice and $S_2$ with Bob.",
            explanation: "Because DH shares aren't signed, neither peer knows the public share came from the true partner until certificates/signatures are added."
          },
          {
            id: "qr-dh-2",
            type: "Conceptual",
            question: "What is Perfect Forward Secrecy (PFS) and how does ECDHE achieve it?",
            answer: "PFS ensures past captured sessions stay secret even if the server's long-term private key is later leaked.",
            explanation: "ECDHE generates fresh ephemeral keypairs $(a, b)$ per connection and deletes them once the session ends."
          }
        ]
      },
      {
        id: "sec-hash-functions",
        title: "Cryptographic Hash Functions",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Hashing & Integrity",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A cryptographic hash function $H(m)$ is a deterministic, one-way mathematical algorithm that maps arbitrary-length input data into a fixed-length digest (fingerprint) suitable for integrity verification and digital signatures.",
        whyItExists:
          "Signing or comparing gigabyte ISOs byte-by-byte is slow and impractical; hashing compresses any message into a compact 256-bit fingerprint where even a 1-bit edit yields a completely different digest.",
        howItWorks:
          "1. Deterministic & Fixed Output: Same input always yields identical $N$-bit digest (e.g., 256 bits for SHA-256).\n2. Pre-image Resistance (One-way): Given $h$, finding $m$ such that $H(m) = h$ takes $\\approx 2^n$ work.\n3. Second Pre-image Resistance: Given $m_1$, finding $m_2 \\ne m_1$ with $H(m_2) = H(m_1)$ takes $\\approx 2^n$ work.\n4. Collision Resistance: Finding ANY pair $(m_1 \\ne m_2)$ with $H(m_1) = H(m_2)$ takes $\\approx 2^{n/2}$ work (Birthday Paradox).",
        keyDetails: [
          "Hashing is ONE-WAY (cannot be 'decrypted' back to original input)—never confuse hashing with encryption.",
          "Avalanche Effect: Flipping 1 input bit flips roughly 50% of output digest bits.",
          "Birthday Bound: An $n$-bit hash resists collisions up to $2^{n/2}$ steps (e.g., 256-bit hash -> $2^{128}$ collision resistance)."
        ],
        workedExample: {
          title: "Verifying Software ISO Integrity via SHA-256 Digest",
          scenario:
            "A Linux mirror publishes `ubuntu.iso` with expected digest `e3b0c442...`. During download, 1 byte is altered by a corrupted proxy.",
          expectedOutcome:
            "Running `sha256sum ubuntu.iso` triggers the avalanche effect, producing a totally mismatched digest (`7f9a1102...`), immediately alerting the user to discard the tampered ISO."
        },
        visual: {
          title: "One-Way Hash Properties & Avalanche Effect",
          caption: "Arbitrary-length inputs map deterministically to fixed 256-bit digests; cannot invert.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Arbitrary-Length Inputs",
            beforeHeaders: ["Input Message", "Length", "Difference"],
            beforeRows: [
              ["\"Pay Bob $100\"", "12 bytes", "Original"],
              ["\"Pay Bob $101\"", "12 bytes", "1 character ('0'->'1')"],
              ["ubuntu-24.iso", "4.7 GB", "Entire OS image"]
            ],
            afterTitle: "Fixed 256-bit SHA-256 Digests (64 Hex Chars)",
            afterTables: [
              {
                name: "Fixed-Length Output Digests (Cannot Be Inverted)",
                headers: ["Input", "SHA-256 Output (Prefix)", "Observation"],
                rows: [
                  ["\"Pay Bob $100\"", "9a3f81c2e40b...", "Fixed 256 bits"],
                  ["\"Pay Bob $101\"", "4d0e77b91fa3...", "~50% bits flipped (Avalanche)"],
                  ["ubuntu-24.iso", "a1b2c3d4998e...", "Still 256 bits!"]
                ]
              }
            ]
          },
          components: [
            { label: "Compression", desc: "Whether 12 bytes or 4.7 GB, digest output stays fixed at 256 bits." },
            { label: "Avalanche Effect", desc: "Tiny 1-char edit (`100` -> `101`) destroys any correlation between digests." },
            { label: "One-Way Barrier", desc: "Information is compressed irreversibly; no decryption key exists." }
          ],
          walkthroughSteps: [
            "Pass inputs of wildly different lengths (`12 bytes` vs `4.7 GB`) into SHA-256.",
            "Observe that every output digest is strictly 256 bits (64 hex chars).",
            "Change one digit (`100` -> `101`) and observe ~50% of digest bits flip unpredictably."
          ]
        },
        examples: [
          {
            title: "HMAC-SHA256 for Keyed Message Integrity",
            description: "Raw SHA-256 only checks integrity against accidental corruption unless keyed via HMAC.",
            language: "python",
            code: "import hmac, hashlib\ntag = hmac.new(b\"shared_secret\", b\"Pay Bob 100\", hashlib.sha256).hexdigest()\nprint(tag)",
            output: "3f2a... (64-hex authenticated MAC resisting length-extension attacks)"
          }
        ],
        complexity: {
          timeAverage: "O(n)",
          space: "O(1)",
          notes: "Collision attack complexity is O(2^(n/2)) via Birthday Paradox; pre-image is O(2^n)."
        },
        prosCons: {
          advantages: [
            "O(n) fast integrity fingerprinting and Merkle-tree verification (Git, TLS)",
            "Fixed digest size allows compact digital signatures regardless of file size"
          ],
          disadvantages: [
            "Unkeyed hashes cannot authenticate WHO sent data unless paired with HMAC or a signature",
            "Fast hashes are unsuitable for password storage without salting and KDF stretching"
          ],
          useCases: [
            "Git commit object IDs, TLS transcript hashing, software checksums",
            "HMAC webhook verification (Stripe/GitHub webhooks)"
          ]
        },
        examPoints: [
          "Hashing is ONE-WAY (not encryption). You CANNOT decrypt a SHA-256 hash.",
          "The 3 security properties: Pre-image resistance ($2^n$), Second pre-image resistance ($2^n$), Collision resistance ($2^{n/2}$).",
          "Hashes alone provide Integrity, NOT Confidentiality or Sender Authenticity (use HMAC or Digital Signatures for authenticity)."
        ],
        relatedConceptIds: ["sec-sha-family", "sec-md5", "sec-salting", "sec-digital-signatures"],
        quickRevision: [
          {
            id: "qr-hash-1",
            type: "Output-Based",
            question: "Due to the Birthday Paradox, roughly how many hash evaluations are needed to find a collision in an idealized 256-bit hash function?",
            answer: "$2^{128}$ evaluations.",
            explanation: "Collision resistance of an $n$-bit hash is bounded by $2^{n/2}$, whereas pre-image resistance is $2^n$."
          },
          {
            id: "qr-hash-2",
            type: "Conceptual",
            question: "Why does downloading both a file and its SHA-256 checksum from the same compromised HTTP mirror NOT guarantee security?",
            answer: "An attacker who alters the file on the HTTP server can also replace the plaintext checksum file.",
            explanation: "To authenticate the checksum itself, fetch it over HTTPS or verify a GPG/digital signature."
          }
        ]
      },
      {
        id: "sec-sha-family",
        title: "SHA Family (SHA-1, SHA-2, SHA-3)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Hashing & Integrity",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "The Secure Hash Algorithm (SHA) family is a suite of NIST-published cryptographic hash standards spanning legacy broken SHA-1 (160-bit), current industry-standard SHA-2 (SHA-256/SHA-512), and sponge-based SHA-3 (Keccak).",
        whyItExists:
          "As cryptanalysis broke MD5 and SHA-1 collisions, systems needed stronger, standardized digests with wider bit lengths and independent internal designs (Merkle–Damgård in SHA-2 vs Keccak Sponge in SHA-3).",
        howItWorks:
          "1. SHA-1 (160-bit): Merkle–Damgård construction; **broken** by the 2017 SHAttered collision attack ($2^{63}$ work).\n2. SHA-2 (SHA-224/256/384/512): Uses 64 or 80 compression rounds with 32-bit or 64-bit words. Standard in TLS, Bitcoin, and Git upgrades.\n3. SHA-3 (Keccak): Completely different **Sponge construction** (Absorb input blocks -> Squeeze output digest); immune to length-extension attacks that affect raw SHA-2.",
        keyDetails: [
          "SHA-1 is DEPRECATED for certificates, TLS, and signatures (practical chosen-prefix collisions exist).",
          "SHA-256 (256-bit) and SHA-512 (512-bit) remain secure and are hardware-accelerated on modern CPUs.",
          "SHA-2 suffers from length-extension attacks if misused as `H(secret || msg)`—use `HMAC-SHA256` or `SHA-3` instead."
        ],
        workedExample: {
          title: "Why `SHA256(secret || msg)` Fails vs `HMAC-SHA256`",
          scenario:
            "An API signs URLs as `sig = SHA256(secret + \"user=bob\")`. Attacker intercepts `sig` without knowing `secret`.",
          expectedOutcome:
            "Because SHA-256 uses Merkle–Damgård chaining, the attacker initializes SHA-256 internal state with `sig` and appends `\"&role=admin\"` (Length Extension Attack) to forge a valid signature! Switching to `HMAC-SHA256` or `SHA3-256` completely blocks this."
        },
        visual: {
          title: "Evolution of the SHA Family: SHA-1 → SHA-2 → SHA-3",
          caption: "Comparing digest widths, internal constructions, and current cryptographic status.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "sha1",
                title: "SHA-1 (1995)",
                subtitle: "160-bit Merkle-Damgård",
                items: ["Collision: 2^63 (BROKEN)", "SHAttered PDF 2017", "Status: DEPRECATED"],
                tone: "error"
              },
              {
                id: "sha2",
                title: "SHA-256 / 512 (2001)",
                subtitle: "256/512-bit Merkle-Damgård",
                items: ["Collision: 2^128 / 2^256", "Use HMAC for MACs", "Status: STANDARD"],
                tone: "success"
              },
              {
                id: "sha3",
                title: "SHA-3 / Keccak (2015)",
                subtitle: "Sponge Construction",
                items: ["Absorb -> Squeeze", "No length-extension", "Status: MODERN ALT"],
                tone: "accent"
              }
            ],
            links: [
              { from: "sha1", to: "sha2", label: "Replaced due to collisions" },
              { from: "sha2", to: "sha3", label: "Structural diversity" }
            ]
          },
          components: [
            { label: "SHA-1", desc: "160-bit legacy digest broken by practical collision attacks; rejected by browsers." },
            { label: "SHA-2 (SHA-256/512)", desc: "Primary workhorse for TLS 1.3, code signing, and HMAC authentication." },
            { label: "SHA-3 (Keccak)", desc: "Independent sponge architecture serving as backup and offering XOFs (SHAKE)." }
          ],
          walkthroughSteps: [
            "SHA-1's 160-bit digest fell below safe collision bounds and suffered a real PDF collision in 2017.",
            "SHA-256 and SHA-512 raised collision resistance to $2^{128}$ and $2^{256}$, becoming the global industry standard.",
            "SHA-3 introduced the Sponge construction so a future break in Merkle–Damgård would leave an independent secure alternative."
          ]
        },
        examples: [
          {
            title: "Computing SHA-256 and SHA3-256 in Python",
            description: "Both belong to standard `hashlib` and differ structurally under the hood.",
            language: "python",
            code: "import hashlib\nmsg = b\"revizo-security\"\nprint(\"SHA-256 :\", hashlib.sha256(msg).hexdigest()[:24])\nprint(\"SHA3-256:\", hashlib.sha3_256(msg).hexdigest()[:24])",
            output: "SHA-256 : 7c1f9a...\nSHA3-256: d84e22..."
          }
        ],
        comparisonTable: {
          title: "SHA-1 vs SHA-256 vs SHA-512 vs SHA3-256",
          headers: ["Algorithm", "Digest Bits", "Construction", "Collision Resistance", "Status"],
          rows: [
            ["SHA-1", "160", "Merkle–Damgård", "Broken (~2^63)", "Retired / Unsafe"],
            ["SHA-256", "256", "Merkle–Damgård", "2^128", "Recommended Standard"],
            ["SHA-512", "512", "Merkle–Damgård", "2^256", "Recommended (Fast on 64-bit)"],
            ["SHA3-256", "256", "Keccak Sponge", "2^128", "Recommended (No length-ext)"]
          ]
        },
        complexity: {
          timeAverage: "O(n)",
          notes: "SHA-512 is often faster than SHA-256 on 64-bit servers without SHA-NI due to native 64-bit word ops."
        },
        prosCons: {
          advantages: [
            "SHA-256/512 enjoy universal TLS, hardware, and library acceleration",
            "SHA-3 is immune to length-extension attacks and provides extendable output (SHAKE)"
          ],
          disadvantages: [
            "SHA-1 must be purged from all signature/certificate pipelines",
            "Raw SHA-2 is vulnerable to length-extension when naively prepending secrets"
          ],
          useCases: [
            "TLS 1.3 cipher suites, X.509 certificate signatures, JWT HS256",
            "SHA-3 / SHAKE256 inside post-quantum ML-KEM / ML-DSA standards"
          ]
        },
        examPoints: [
          "SHA-1 produces a 160-bit digest and is BROKEN for collision resistance (2017 SHAttered attack).",
          "SHA-256 = 256 bits (32 bytes = 64 hex characters); SHA-512 = 512 bits (64 bytes = 128 hex characters).",
          "SHA-2 uses Merkle–Damgård; SHA-3 uses Keccak Sponge construction."
        ],
        relatedConceptIds: ["sec-hash-functions", "sec-md5", "sec-digital-signatures"],
        quickRevision: [
          {
            id: "qr-sha-1",
            type: "Technical",
            question: "How many hex characters represent a SHA-256 digest, and why?",
            answer: "64 hexadecimal characters.",
            explanation: "Each hex digit encodes 4 bits, so $256 / 4 = 64$ hex characters (32 bytes)."
          },
          {
            id: "qr-sha-2",
            type: "Conceptual",
            question: "Why is SHA-3 structurally immune to length-extension attacks that affect naive `SHA256(secret || msg)`?",
            answer: "SHA-3 uses a Sponge construction whose internal state capacity is never fully exposed in the squeezed output.",
            explanation: "An attacker cannot reconstruct the hidden capacity bits from the final digest to continue absorbing extra blocks."
          }
        ]
      },
      {
        id: "sec-md5",
        title: "MD5 (Message Digest 5) & Collision Weaknesses",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Hashing & Integrity",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "MD5 is a 1991 cryptographic hash function producing a 128-bit (32-hex-character) digest that is severely broken against collision attacks and must never be used for security, passwords, or digital signatures.",
        whyItExists:
          "MD5 remains widespread in legacy databases, ETag headers, and exam questions—making it vital to know why a 128-bit digest with structural flaws collapses in seconds on modern laptops.",
        howItWorks:
          "1. Pads input to a multiple of 512 bits and initializes four 32-bit state registers `(A, B, C, D)`.\n2. Runs 4 rounds × 16 operations = 64 steps using non-linear bitwise ops and sine-derived constants.\n3. Outputs 128 bits.\n4. Differential cryptanalysis (Wang et al., 2004) allows attackers to craft two completely different files—even valid rogue X.509 CA certificates (Flame malware, 2012)—with the **exact same MD5 hash** in seconds.",
        keyDetails: [
          "Output size: 128 bits = 16 bytes = 32 hex chars.",
          "Ideal 128-bit birthday bound is $2^{64}$, already too low—and chosen-prefix MD5 collisions take only $\\sim 2^{18}$–$2^{39}$ work (<1 minute on a GPU!).",
          "Safe only for non-adversarial checksums (detecting random disk/network bit-rot) or cache ETags—NEVER for integrity against attackers or passwords."
        ],
        workedExample: {
          title: "Flame Malware Rogue Certificate via MD5 Chosen-Prefix Collision",
          scenario:
            "An attacker creates a benign-looking CSR and a malicious code-signing CSR whose padded prefixes collide to the exact same MD5 hash.",
          expectedOutcome:
            "A legacy CA signing with `md5WithRSAEncryption` produces a valid signature that applies identically to the malicious certificate—allowing forged Windows Update binaries!"
        },
        visual: {
          title: "MD5 Chosen-Prefix Collision Attack",
          caption: "Two distinct inputs collide to the same 128-bit MD5 output, breaking signature trust.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Two Distinct Crafted Files",
            beforeHeaders: ["Artifact", "Content Difference", "Intended Purpose"],
            beforeRows: [
              ["good_program.exe", "Displays 'Hello World'", "Submitted to CA / Vendor"],
              ["evil_malware.exe", "Installs backdoor", "Swapped in after signing"]
            ],
            afterTitle: "Identical 128-bit MD5 Digest (Collision)",
            afterTables: [
              {
                name: "MD5 Fails Integrity & Authenticity",
                headers: ["File", "MD5 Digest (128-bit)", "SHA-256 Digest"],
                rows: [
                  ["good_program.exe", "d41d8cd98f00b204e9800998ecf8427e", "9f86d081884c7d65... (Unique)"],
                  ["evil_malware.exe", "d41d8cd98f00b204e9800998ecf8427e (SAME!)", "4b227777d4dd1fc6... (Different!)"]
                ]
              }
            ]
          },
          components: [
            { label: "Crafted Collision Blocks", desc: "Special trailing/mid-file bytes cause MD5 internal state differences to cancel out." },
            { label: "Identical MD5 Digest", desc: "Signatures computed over MD5 validate both the benign and malicious binaries." },
            { label: "SHA-256 Contrast", desc: "SHA-256 digests remain completely distinct, exposing the swap." }
          ],
          walkthroughSteps: [
            "Attacker runs Wang/Stevens differential collision tool to append tailored collision blocks to two distinct executables.",
            "Both executables output the exact same 128-bit MD5 digest (`d41d8cd9...` illustrated).",
            "Any signature or integrity check relying on MD5 treats `evil_malware.exe` as identical to `good_program.exe`."
          ]
        },
        examples: [
          {
            title: "Replacing Legacy MD5 Checksums with SHA-256",
            description: "Quick migration from broken MD5 to SHA-256 in Python.",
            language: "python",
            code: "import hashlib\ndata = b\"release-v2.tar.gz\"\nprint(\"Legacy MD5 (unsafe):\", hashlib.md5(data).hexdigest())\nprint(\"Secure SHA-256     :\", hashlib.sha256(data).hexdigest())",
            output: "Legacy MD5 (unsafe): 32 hex chars (128-bit)\nSecure SHA-256     : 64 hex chars (256-bit)"
          }
        ],
        complexity: {
          timeAverage: "O(n)",
          notes: "MD5 collisions can be generated in seconds (~2^18–2^24 steps for identical-prefix, ~2^39 for chosen-prefix)."
        },
        prosCons: {
          advantages: [
            "Very fast for non-security checksums (deduplication, HTTP ETag)"
          ],
          disadvantages: [
            "Completely broken against collision attacks (even real-world CA/malware forgery)",
            "Ultra-fast GPU cracking (>150 GH/s) makes it catastrophic for passwords"
          ],
          useCases: [
            "Strictly non-adversarial accidental corruption detection (where SHA-256 isn't supported)",
            "Legacy system migration audits (flagging `md5()` calls for removal)"
          ]
        },
        examPoints: [
          "MD5 outputs a 128-bit (16-byte / 32-hex) digest; SHA-1 outputs 160 bits; SHA-256 outputs 256 bits.",
          "MD5 is broken against **collision attacks** (two different inputs yielding the same hash) and must NOT be used for certificates, signatures, or passwords.",
          "Acceptable only for non-security accidental bit-error detection (like cache keys), never adversarial integrity."
        ],
        relatedConceptIds: ["sec-hash-functions", "sec-sha-family", "sec-salting"],
        quickRevision: [
          {
            id: "qr-md5-1",
            type: "Technical",
            question: "What is the digest length of MD5 in bits and hex characters?",
            answer: "128 bits (32 hexadecimal characters).",
            explanation: "Each byte is 8 bits (16 bytes total), represented by two hex characters per byte."
          },
          {
            id: "qr-md5-2",
            type: "Scenario",
            question: "An engineer uses MD5 to verify that downloaded firmware was not trojanized by an attacker. Why is this unsafe?",
            answer: "MD5 is vulnerable to practical chosen-prefix collision attacks.",
            explanation: "An attacker can craft trojanized firmware with the exact same MD5 hash as the legitimate binary; use SHA-256 + digital signature instead."
          }
        ]
      },
      {
        id: "sec-salting",
        title: "Salting (Defeating Precomputed Hash Attacks)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Hashing & Integrity",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Salting is the practice of generating a unique, cryptographically random string (typically 128 bits) for each user account and combining it with their password before hashing so identical passwords produce completely different stored digests.",
        whyItExists:
          "Without salts, two users with the same password (`summer2026`) store the exact same hash—allowing attackers to crack millions of leaked accounts instantly using precomputed Rainbow Tables.",
        howItWorks:
          "1. Registration: Generate a fresh 16-byte salt $S$ from OS CSPRNG (`/dev/urandom`).\n2. Hash Computation: Feed `(S, Password)` into a slow KDF like Argon2id -> `Digest`.\n3. Storage: Save `(S, Digest)` in the user row; **the salt is NOT secret**—its goal is uniqueness.\n4. Verification: On login, read `S` from the user row, re-hash `(S, Attempt)`, and compare digests.",
        keyDetails: [
          "A salt must be **unique per user** and generated with a CSPRNG—never reuse a single global static salt across the whole table.",
          "Salts defeat Rainbow Tables and duplicate-password correlation, forcing attackers to crack each user's hash individually.",
          "Salting alone does NOT slow down per-target brute force if a fast hash (SHA-256) is used—pair salting with slow memory-hard KDFs (Argon2id/bcrypt)."
        ],
        workedExample: {
          title: "Alice & Bob Sharing the Same Password With Unique Salts",
          scenario:
            "Both Alice and Bob foolishly choose password `\"Password123\"`. The database breaches.",
          expectedOutcome:
            "Without salts, both rows store identical hash `ef92b778...`, exposing both instantly. With unique 128-bit salts (`0x9a1c...` vs `0x3f88...`), their stored digests look completely unrelated—destroying Rainbow Table lookups."
        },
        visual: {
          title: "Unsalted vs Per-User Salted Password Table",
          caption: "Unique per-user salts break identical-password patterns and precomputed rainbow tables.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Unsalted Table (Vulnerable to Rainbow Tables)",
            beforeHeaders: ["User", "Password", "Stored SHA-256 (Identical!)"],
            beforeRows: [
              ["alice", "Password123", "ef92b778bafe771e89245b89..."],
              ["bob", "Password123", "ef92b778bafe771e89245b89..."]
            ],
            afterTitle: "Per-User Salted + Argon2id Table (Hardened)",
            afterTables: [
              {
                name: "Unique Salts Yield Completely Distinct Verifiers",
                headers: ["User", "Random 128-bit Salt", "Stored Argon2id Digest"],
                rows: [
                  ["alice", "9a1c08f2b144...", "$argon2id$...$9a1c...$7d21e4a0..."],
                  ["bob", "3f88d102cc91...", "$argon2id$...$3f88...$c409b812..."]
                ]
              }
            ]
          },
          components: [
            { label: "Unsalted Collision", desc: "Identical hashes immediately reveal Alice and Bob share a password and match rainbow tables." },
            { label: "Random 128-bit Salt", desc: "Generated independently per user via CSPRNG; stored alongside the hash." },
            { label: "Distinct Verifiers", desc: "Forces an attacker to run a separate Argon2id crack campaign for every single user." }
          ],
          walkthroughSteps: [
            "In the unsalted table, both Alice and Bob store `ef92b778...`, which one O(1) rainbow table lookup cracks simultaneously.",
            "Adding a unique 128-bit salt per user feeds different inputs to the KDF even when passwords match.",
            "The resulting Argon2id digests share zero similarity, invalidating precomputed tables completely."
          ]
        },
        examples: [
          {
            title: "Generating a CSPRNG Salt with `scrypt`",
            description: "Using Python's `os.urandom` and `hashlib.scrypt` for salted memory-hard hashing.",
            language: "python",
            code: "import os, hashlib\nsalt = os.urandom(16)\ndk = hashlib.scrypt(b\"Password123\", salt=salt, n=16384, r=8, p=1)\nprint(\"salt:\", salt.hex()[:16], \"hash:\", dk.hex()[:16])",
            output: "salt: 9a1c08f2b144... hash: 7d21e4a0..."
          }
        ],
        complexity: {
          notes: "Increases attacker precomputation storage by factor of $2^{128}$ (infeasible rainbow table)."
        },
        prosCons: {
          advantages: [
            "Completely neutralizes Rainbow Tables and precomputed hash dictionaries",
            "Hides whether multiple users picked the same password"
          ],
          disadvantages: [
            "Still vulnerable to fast per-user brute force unless paired with a slow KDF (Argon2id/bcrypt)",
            "Short or static global salts fail to protect large databases"
          ],
          useCases: [
            "All user password databases",
            "API key / token storage (with high-entropy tokens)"
          ]
        },
        examPoints: [
          "Salting defeats **Rainbow Tables** and identical-hash correlation; it does NOT need to be kept secret.",
          "A **Pepper** is an optional secret value stored outside the database (e.g., HSM/env var), whereas a **Salt** is public/unique per row in the DB.",
          "Never use the username as the salt—usernames are predictable across sites, letting attackers target `admin` with precomputed tables."
        ],
        relatedConceptIds: ["sec-password-security", "sec-hash-functions", "sec-md5"],
        quickRevision: [
          {
            id: "qr-salt-1",
            type: "Conceptual",
            question: "What specific attack does password salting defeat?",
            answer: "Precomputed Rainbow Tables and bulk duplicate-hash cracking.",
            explanation: "Because every user has a unique random salt, a single precomputed lookup table cannot crack passwords across users."
          },
          {
            id: "qr-salt-2",
            type: "Comparison",
            question: "How does a Salt differ from a Pepper?",
            answer: "A Salt is unique per user and stored openly in the database; a Pepper is a secret application-wide value stored outside the database.",
            explanation: "If the SQL database leaks via SQLi, the attacker sees the salts, whereas a pepper stored in an HSM/env secret remains unknown."
          }
        ]
      },
      {
        id: "sec-digital-signatures",
        title: "Digital Signatures",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Trust, Signatures & PKI",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A digital signature is a cryptographic scheme that binds a sender's private key to the cryptographic hash of a message, guaranteeing Authenticity (who signed it), Integrity (unchanged since signing), and Non-Repudiation (signer cannot deny signing).",
        whyItExists:
          "Symmetric MACs prove integrity only between parties sharing the same secret; software updates, contracts, and TLS certificates must be verifiable by millions of strangers without sharing any signing secret.",
        howItWorks:
          "1. Hash: Sender computes fixed digest $h = \\text{SHA-256}(M)$ (fast even for a 2 GB installer).\n2. Sign: Sender computes signature $\\sigma = \\text{Sign}(K_{priv}^{Sender}, h)$ using RSA-PSS, ECDSA, or Ed25519.\n3. Transmit: Sender sends `(M, σ)`.\n4. Verify: Receiver independently computes $h' = \\text{SHA-256}(M)$ and checks $\\text{Verify}(K_{pub}^{Sender}, h', \\sigma)$ -> `VALID` or `INVALID`.",
        keyDetails: [
          "Hash-then-Sign: We sign the fixed 256-bit HASH of the message, NOT the entire 2 GB file directly.",
          "Provides **Authenticity + Integrity + Non-Repudiation**—does NOT provide **Confidentiality** (the message $M$ is readable unless also encrypted!).",
          "To verify $K_{pub}^{Sender}$ truly belongs to the sender (and not an impersonator), digital signatures rely on Digital Certificates / PKI."
        ],
        workedExample: {
          title: "Signing & Verifying a Software Release Binary",
          scenario:
            "Vendor publishes `patch_v4.bin` (50 MB) and its Ed25519 signature `patch_v4.bin.sig`.",
          expectedOutcome:
            "Vendor hashes `patch_v4.bin` with SHA-512 and signs the digest with `Vendor_PrivKey`. Client runs `Verify(Vendor_PubKey, Hash(patch_v4.bin), sig)`. If even 1 bit in `patch_v4.bin` was modified by malware, `Hash` changes and verification returns `INVALID`."
        },
        visual: {
          title: "Hash-then-Sign & Verify Sequence",
          caption: "Private key signs the SHA-256 digest; anyone can verify using the Public key.",
          spec: {
            kind: "sequence",
            actors: ["Signer (Alice)", "Untrusted Channel", "Verifier (Bob)"],
            messages: [
              { step: 1, from: 0, to: 0, label: "h = SHA256(M); sig = Sign(Alice_Priv, h)", tone: "accent" },
              { step: 2, from: 0, to: 2, label: "Send Message M + Signature sig", note: "M is NOT encrypted", tone: "neutral" },
              { step: 3, from: 2, to: 2, label: "h' = SHA256(M)", tone: "warn" },
              { step: 4, from: 2, to: 2, label: "Verify(Alice_Pub, h', sig) => VALID", note: "Proves Integrity + Non-Repudiation", tone: "success" }
            ]
          },
          components: [
            { label: "Sign(Alice_Priv, h)", desc: "Only Alice possesses `Alice_Priv`, proving authorship (non-repudiation)." },
            { label: "SHA-256 Digest", desc: "Compresses arbitrary messages into a fixed-length hash before signing." },
            { label: "Verify(Alice_Pub, h', sig)", desc: "Fails immediately if M was tampered with or sig came from a different key." }
          ],
          walkthroughSteps: [
            "Alice computes $h = \\text{SHA-256}(M)$ and signs $h$ using her private key to produce $\\sigma$.",
            "Alice sends $(M, \\sigma)$ publicly; note that anyone can read $M$ unless encrypted separately.",
            "Bob recomputes $h' = \\text{SHA-256}(M)$ and verifies $\\sigma$ against Alice's public key—confirming authenticity, integrity, and non-repudiation."
          ]
        },
        examples: [
          {
            title: "Ed25519 Digital Signature in Python",
            description: "Signing and verifying a contract string using `cryptography`.",
            language: "python",
            code: "from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey\npriv = Ed25519PrivateKey.generate()\npub = priv.public_key()\nmsg = b\"Approve transfer #901\"\nsig = priv.sign(msg)\npub.verify(sig, msg)  # Passes silently; raises InvalidSignature if altered",
            output: "Signature valid for exact msg; 1-byte edit raises InvalidSignature"
          }
        ],
        complexity: {
          notes: "Hashing takes O(n) in message length; signing/verifying the fixed hash is O(1) relative to message size."
        },
        prosCons: {
          advantages: [
            "Delivers Authenticity, Integrity, and Non-Repudiation simultaneously",
            "Publicly verifiable by any third party without exposing any secret"
          ],
          disadvantages: [
            "Does NOT encrypt the message (Confidentiality requires separate encryption)",
            "Compromising the private signing key allows attackers to forge trusted signatures until revoked"
          ],
          useCases: [
            "OS/package code signing (apt, npm, Apple notarization)",
            "TLS certificate chain verification, JWT RS256/ES256, Git signed commits"
          ]
        },
        examPoints: [
          "Digital Signatures provide **Integrity, Authenticity, and Non-Repudiation**—NOT Confidentiality.",
          "Signing uses the SENDER's **Private Key**; Verifying uses the SENDER's **Public Key** (opposite of confidentiality encryption!).",
          "We sign the **Hash** of the message (Hash-then-Sign), never the raw multi-megabyte message directly."
        ],
        relatedConceptIds: ["sec-asymmetric-encryption", "sec-digital-certificates", "sec-hash-functions"],
        quickRevision: [
          {
            id: "qr-sig-1",
            type: "Conceptual",
            question: "Which security properties does a digital signature guarantee, and which CIA pillar does it NOT guarantee?",
            answer: "It guarantees Integrity, Authenticity, and Non-Repudiation; it does NOT guarantee Confidentiality.",
            explanation: "The signed message itself remains readable unless separately encrypted."
          },
          {
            id: "qr-sig-2",
            type: "Technical",
            question: "Why do digital signature schemes sign SHA-256(M) instead of signing M directly?",
            answer: "Signing fixed 256-bit digests is orders of magnitude faster and supports messages of arbitrary size.",
            explanation: "RSA/ECDSA math operates on bounded small integers; hashing safely reduces a 5 GB ISO to 32 bytes."
          }
        ]
      },
      {
        id: "sec-digital-certificates",
        title: "Digital Certificates (X.509)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Trust, Signatures & PKI",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Digital Certificate (standardized as X.509 v3) is an electronically signed credential issued by a trusted Certificate Authority (CA) that binds an entity's identity (such as domain name `bank.com`) to its Public Key.",
        whyItExists:
          "Receiving a raw public key over the Internet proves nothing—an attacker could swap `bank.com`'s public key with their own! A certificate provides a trusted third-party attestation proving who owns that public key.",
        howItWorks:
          "1. Subject generates a keypair and creates a Certificate Signing Request (CSR) containing its identity (`SAN=bank.com`) and Public Key.\n2. CA verifies domain ownership (e.g., ACME HTTP-01 / DNS-01 challenge).\n3. CA constructs the X.509 payload (`Subject, PublicKey, Issuer, Validity, SAN, KeyUsage`) and signs its hash with the **CA's Private Key**.\n4. Clients inspect `Validity` dates, match `SAN` to the visited hostname, check revocation status, and verify the CA signature using the CA's Public Key.",
        keyDetails: [
          "A certificate NEVER contains the subject's Private Key—only the **Public Key**.",
          "Subject Alternative Name (`SAN`) is the modern field browsers check for hostname matching (Common Name `CN` alone is deprecated).",
          "Revocation is checked via CRL (Certificate Revocation List), OCSP, or OCSP Stapling (server sends a fresh signed CA timestamp in TLS)."
        ],
        workedExample: {
          title: "Inspecting an X.509 Certificate During HTTPS Connection",
          scenario:
            "Browser connects to `https://api.revizo.in` and receives the server's X.509 leaf certificate.",
          expectedOutcome:
            "Browser confirms: (1) Current date lies within `NotBefore..NotAfter`, (2) `SAN` contains `DNS:api.revizo.in`, (3) `KeyUsage` allows TLS server auth, and (4) Intermediate CA signature verifies up to a trusted Root CA in the OS store."
        },
        visual: {
          title: "Anatomy of an X.509 v3 Digital Certificate",
          caption: "Binds Subject Identity + Public Key, signed by the issuing CA's Private Key.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "body",
                title: "TBSCertificate (To-Be-Signed Payload)",
                subtitle: "Public Identity + Key Binding",
                items: [
                  "Serial: 0x04a9... | Version: v3",
                  "Issuer: Let's Encrypt R3",
                  "Validity: 2026-03-01 to 2026-05-30",
                  "Subject SAN: DNS:api.revizo.in",
                  "Subject Public Key: ECDSA P-256 (0x04a1...)"
                ],
                tone: "accent"
              },
              {
                id: "sig",
                title: "CA Digital Signature",
                subtitle: "SHA-256 + RSA/ECDSA",
                items: ["Sign(CA_PrivKey, SHA256(TBSCertificate))", "Tampering any field invalidates signature"],
                tone: "success"
              }
            ],
            links: [
              { from: "body", to: "sig", label: "Hashed & Signed by CA" }
            ]
          },
          components: [
            { label: "Subject SAN & Public Key", desc: "Identifies the exact domain/service and carries its public key." },
            { label: "Validity Window", desc: "Limits lifetime (e.g., 90 days) to bound exposure if a private key leaks." },
            { label: "CA Digital Signature", desc: "Guarantees no attacker altered the SAN or swapped the Public Key." }
          ],
          walkthroughSteps: [
            "Read the `Subject Alternative Name` (SAN) and `Validity` dates to ensure the certificate matches the requested host and hasn't expired.",
            "Extract the `Subject Public Key` (used later to verify TLS handshake signatures).",
            "Verify the `CA Digital Signature` over the certificate body using the issuing CA's Public Key."
          ]
        },
        examples: [
          {
            title: "Inspecting Live X.509 Fields with OpenSSL",
            description: "Viewing SAN, validity, and issuer from a PEM certificate file.",
            language: "bash",
            code: "openssl x509 -in server.crt -noout -issuer -dates -ext subjectAltName",
            output: "issuer=C=US, O=Let's Encrypt, CN=R3\nnotBefore=Mar 1 00:00:00 2026 GMT\nnotAfter=May 30 23:59:59 2026 GMT\nX509v3 Subject Alternative Name:\n    DNS:api.revizo.in"
          }
        ],
        complexity: {
          notes: "X.509 parsing and signature verification add ~1–3 ms once per new TLS connection (amortized via session resumption)."
        },
        prosCons: {
          advantages: [
            "Prevents anonymous public-key swapping (MitM) at web scale",
            "Short lifetimes (90 days / 47 days) plus ACME automation reduce stale key risk"
          ],
          disadvantages: [
            "Revocation checking (CRL/OCSP) can add latency or fail-open if misconfigured",
            "Wildcard certificates (`*.example.com`) widen blast radius if a single server is compromised"
          ],
          useCases: [
            "HTTPS server authentication, mTLS client certs, S/MIME email, code signing"
          ]
        },
        examPoints: [
          "An X.509 Digital Certificate contains the entity's **Public Key**, NEVER its Private Key.",
          "It is signed by the **Certificate Authority's Private Key** and verified using the CA's Public Key.",
          "OCSP Stapling improves privacy and speed by having the server attach a fresh CA-signed revocation timestamp inside the TLS handshake."
        ],
        relatedConceptIds: ["sec-pki", "sec-certificate-authority", "sec-digital-signatures", "sec-ssl-tls"],
        quickRevision: [
          {
            id: "qr-cert-1",
            type: "Conceptual",
            question: "Whose Private Key signs an X.509 web server certificate, and whose Public Key is embedded inside it?",
            answer: "Signed by the CA's Private Key; embeds the Web Server's Public Key.",
            explanation: "Clients verify the CA signature using the CA's Public Key, then trust the embedded Server Public Key."
          },
          {
            id: "qr-cert-2",
            type: "Technical",
            question: "What problem does OCSP Stapling solve compared to classic browser OCSP lookups?",
            answer: "Privacy leakage to the CA and network latency/reliability issues during TLS handshakes.",
            explanation: "With OCSP Stapling, the web server caches and delivers the CA's signed OCSP response directly in the handshake."
          }
        ]
      },
      {
        id: "sec-pki",
        title: "Public Key Infrastructure (PKI)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Trust, Signatures & PKI",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Public Key Infrastructure (PKI) is the complete ecosystem of roles, policies, hardware, and software—Certificate Authorities (CAs), Registration Authorities (RAs), Trust Stores, CRL/OCSP repositories, and X.509 standards—needed to create, distribute, verify, and revoke digital certificates at scale.",
        whyItExists:
          "A single certificate is useless without an ecosystem specifying who is trusted as a root anchor, how identity is vetted before issuance, how intermediate chains isolate root keys offline, and how compromised keys are revoked.",
        howItWorks:
          "1. Root CA (Trust Anchor): Self-signed root certificate pre-installed in OS/browser Trust Stores; its private key stays locked offline in an air-gapped HSM.\n2. Intermediate CA: Signed by the Root CA to issue day-to-day certificates; limits blast radius if breached.\n3. Registration Authority (RA): Validates applicant identity (CSR + DNS/HTTP challenge) before forwarding to the CA.\n4. Chain Validation: Client walks `Leaf Cert -> Intermediate CA -> Root CA` in its local Trust Store and checks CRL/OCSP.",
        keyDetails: [
          "Root CA keys are kept strictly **offline**; only Intermediate CAs sign end-entity leaf certificates.",
          "Trust-on-First-Use (SSH) avoids PKI, whereas HTTPS relies on the hierarchical CA Trust Store model.",
          "Certificate Transparency (CT) logs publicly record every issued TLS certificate so domain owners can spot mis-issued certificates."
        ],
        workedExample: {
          title: "Walking a 3-Tier Certificate Chain of Trust",
          scenario:
            "Browser receives `[Leaf: shop.com, Interm: DigiCert TLS RSA]` during TLS handshake.",
          expectedOutcome:
            "Browser verifies `Leaf` using `Interm`'s public key, verifies `Interm` using `DigiCert Global Root G2` pre-installed in the OS Trust Store, checks OCSP, and establishes trust."
        },
        visual: {
          title: "PKI 3-Tier Hierarchical Chain of Trust",
          caption: "Air-gapped Root CA signs Intermediate CAs, which sign server Leaf certificates.",
          spec: {
            kind: "tree",
            viewBoxWidth: 540,
            viewBoxHeight: 230,
            nodes: [
              { id: "root", x: 270, y: 45, label: "Root CA", sub: "Offline HSM | In Trust Store", highlight: "success" },
              { id: "int1", x: 150, y: 120, label: "Intermediate CA A", sub: "Signed by Root", highlight: "accent" },
              { id: "int2", x: 390, y: 120, label: "Intermediate CA B", sub: "Signed by Root", highlight: "accent" },
              { id: "leaf1", x: 90, y: 195, label: "shop.com", sub: "Leaf Cert", highlight: "warn" },
              { id: "leaf2", x: 215, y: 195, label: "api.shop.com", sub: "Leaf Cert", highlight: "warn" },
              { id: "leaf3", x: 390, y: 195, label: "mail.corp", sub: "Leaf Cert", highlight: "warn" }
            ],
            edges: [
              { from: "root", to: "int1", label: "signs", highlight: true },
              { from: "root", to: "int2", label: "signs" },
              { from: "int1", to: "leaf1", label: "issues", highlight: true },
              { from: "int1", to: "leaf2", label: "issues" },
              { from: "int2", to: "leaf3", label: "issues" }
            ]
          },
          components: [
            { label: "Root CA (Trust Anchor)", desc: "Self-signed certificate trusted natively by the OS/browser; private key stays offline." },
            { label: "Intermediate CA", desc: "Online issuer signed by Root; can be revoked without replacing OS trust stores." },
            { label: "Leaf Certificate", desc: "Server/client cert sent during TLS alongside the Intermediate chain." }
          ],
          walkthroughSteps: [
            "The Root CA private key signs Intermediate CAs and is then locked in an offline vault.",
            "Intermediate CA A verifies domain control (RA step) and issues leaf certificates for `shop.com`.",
            "When a browser connects to `shop.com`, it walks `shop.com -> Intermediate CA A -> Root CA (Trust Store)` to validate trust."
          ]
        },
        examples: [
          {
            title: "Verifying a Full Certificate Chain Locally",
            description: "Using OpenSSL to verify a leaf certificate against a root bundle and intermediate chain.",
            language: "bash",
            code: "openssl verify -CAfile root-ca.pem -untrusted intermediate.pem leaf-shop.pem",
            output: "leaf-shop.pem: OK"
          }
        ],
        complexity: {
          notes: "Chain verification is O(d) signature checks where depth $d$ is typically 2–3."
        },
        prosCons: {
          advantages: [
            "Scales web trust to billions of domains without pre-exchanging keys",
            "Intermediate CAs isolate risk so a compromised issuer can be revoked cleanly"
          ],
          disadvantages: [
            "Trust store contains >100 global Root CAs—any rogue CA can forge certs unless monitored via CT logs",
            "Operational complexity in managing renewals, CRLs, and private HSMs"
          ],
          useCases: [
            "Public Web PKI (HTTPS), Enterprise Internal PKI (mTLS microservices), Smartcards"
          ]
        },
        examPoints: [
          "PKI components: **CA** (issues/signs), **RA** (verifies identity/CSR), **Trust Store** (holds Root CAs), **CRL/OCSP** (revocation).",
          "Why use Intermediate CAs? To keep the Root CA private key strictly offline and limit damage if an online issuer is breached.",
          "Self-signed Root CAs are trusted only because they are pre-loaded into the OS/browser Trust Store."
        ],
        relatedConceptIds: ["sec-digital-certificates", "sec-certificate-authority", "sec-ssl-tls"],
        quickRevision: [
          {
            id: "qr-pki-1",
            type: "Conceptual",
            question: "What is the role of a Registration Authority (RA) vs a Certificate Authority (CA) in PKI?",
            answer: "The RA verifies the requestor's identity; the CA cryptographically signs and issues the certificate.",
            explanation: "Separating identity vetting (RA) from signing keys (CA) reduces risk on the signing infrastructure."
          },
          {
            id: "qr-pki-2",
            type: "Technical",
            question: "Why do public CAs issue web certificates from Intermediate CAs rather than directly from their Root CA?",
            answer: "To keep the Root CA private key air-gapped offline and allow revoking an intermediate if compromised.",
            explanation: "Revoking a Root CA requires OS/browser updates worldwide, whereas revoking an Intermediate CA is routine."
          }
        ]
      },
      {
        id: "sec-certificate-authority",
        title: "Certificate Authority (CA)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Trust, Signatures & PKI",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "A Certificate Authority (CA) is a trusted third-party organization (such as Let's Encrypt, DigiCert, or an internal enterprise CA) that verifies applicant identities, cryptographically signs X.509 certificates, and publishes revocation status.",
        whyItExists:
          "Browsers cannot personally inspect every website operator on Earth; they delegate identity verification to audited CAs whose Root certificates sit in the OS/browser Trust Store.",
        howItWorks:
          "1. Validation Tiers: DV (Domain Validated—automated DNS/HTTP proof via ACME), OV (Organization Validated), EV (Extended Validation—strict legal entity vetting).\n2. Issuance: CA signs the CSR into an X.509 certificate and logs pre-certificates to public **Certificate Transparency (CT)** logs.\n3. Revocation: If a server's private key is stolen (e.g., Heartbleed), the CA marks the serial number revoked in CRLs and OCSP responders.",
        keyDetails: [
          "DV certificates prove domain control ONLY (e.g., Let's Encrypt); they do NOT prove a business is trustworthy—phishing sites use valid DV HTTPS!",
          "ACME protocol (RFC 8555) automates 90-day issuance and renewal via HTTP-01 or DNS-01 challenges.",
          "If a CA violates browser baseline rules (mis-issuing certs), browser vendors remove its Root from Trust Stores (e.g., Symantec/DigiNotar)."
        ],
        workedExample: {
          title: "Automated ACME DNS-01 Domain Validation",
          scenario:
            "DevOps deploys `certbot` to obtain a wildcard certificate `*.revizo.in` from Let's Encrypt CA.",
          expectedOutcome:
            "CA returns a challenge token. `certbot` publishes a TXT record at `_acme-challenge.revizo.in`. CA queries public DNS, verifies the token, signs the X.509 certificate, and submits it to Certificate Transparency logs."
        },
        visual: {
          title: "ACME CA Issuance & Verification Flow",
          caption: "Automated challenge-response proves domain control before the CA signs the cert.",
          spec: {
            kind: "sequence",
            actors: ["Web Server (certbot)", "DNS / Domain", "CA (Let's Encrypt)"],
            messages: [
              { step: 1, from: 0, to: 2, label: "Request cert for *.revizo.in (CSR)", tone: "accent" },
              { step: 2, from: 2, to: 0, label: "Issue DNS-01 challenge token", tone: "neutral" },
              { step: 3, from: 0, to: 1, label: "Publish _acme-challenge TXT record", tone: "warn" },
              { step: 4, from: 2, to: 1, label: "Query DNS TXT & confirm token match", tone: "success" },
              { step: 5, from: 2, to: 0, label: "Return signed X.509 cert + log to CT", tone: "success" }
            ]
          },
          components: [
            { label: "CSR (Public Key)", desc: "Contains domain SAN and server public key; private key never leaves server." },
            { label: "DNS-01 Challenge", desc: "Proves administrative control over the domain's DNS zone." },
            { label: "CT Log", desc: "Public append-only ledger preventing silent unauthorized certificate issuance." }
          ],
          walkthroughSteps: [
            "The server generates a keypair locally and sends a CSR for `*.revizo.in` to the CA.",
            "The CA challenges the server to prove control by placing a random token in DNS (`_acme-challenge.revizo.in`).",
            "Once verified, the CA signs the X.509 certificate and logs it to public Certificate Transparency servers."
          ]
        },
        examples: [
          {
            title: "Issuing a Certificate via Certbot ACME",
            description: "Automated CA issuance using the Nginx authenticator.",
            language: "bash",
            code: "certbot certonly --nginx -d api.revizo.in --non-interactive --agree-tos -m sec@revizo.in",
            output: "Successfully received certificate. Saved at /etc/letsencrypt/live/api.revizo.in/fullchain.pem"
          }
        ],
        complexity: {
          notes: "DV ACME issuance completes in ~5–30 seconds; OCSP revocation queries complete in <50 ms."
        },
        prosCons: {
          advantages: [
            "Enables zero-cost automated HTTPS across the entire web (Let's Encrypt)",
            "Certificate Transparency exposes rogue issuance publicly within 24 hours"
          ],
          disadvantages: [
            "DV HTTPS padlock only proves encrypted transport to that domain—not that the site isn't phishing",
            "Compromised CAs historically enabled state-level MitM until revoked"
          ],
          useCases: [
            "Public TLS certificates for websites and APIs",
            "Private Enterprise CAs (HashiCorp Vault, Step-CA) for zero-trust mTLS"
          ]
        },
        examPoints: [
          "The HTTPS padlock (DV cert) proves **encrypted connection to that domain**, NOT that the website owner is legitimate or non-malicious.",
          "Certificate Revocation uses CRL (periodic list download) or OCSP / OCSP Stapling (real-time status).",
          "Private keys are NEVER sent to a CA—only the CSR containing the Public Key."
        ],
        relatedConceptIds: ["sec-pki", "sec-digital-certificates", "sec-ssl-tls"],
        quickRevision: [
          {
            id: "qr-ca-1",
            type: "Scenario",
            question: "A phishing domain `paypa1-secure.com` displays a valid HTTPS padlock signed by a trusted CA. How is this possible?",
            answer: "Domain Validated (DV) CAs only check whether the applicant controls that domain name, not whether the business is legitimate.",
            explanation: "Anyone who registers `paypa1-secure.com` can prove DNS ownership and receive a valid DV certificate."
          },
          {
            id: "qr-ca-2",
            type: "Technical",
            question: "Does an organization send its private key inside a Certificate Signing Request (CSR) to the CA?",
            answer: "No—the CSR contains only the identity details and Public Key, signed with the applicant's private key.",
            explanation: "The private key stays strictly on the applicant's server or HSM."
          }
        ]
      },
      {
        id: "sec-ssl-tls",
        title: "SSL/TLS Protocol & Handshake",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Trust, Signatures & PKI",
        syllabusTags: ["Information & Cyber Security (10%)"],
        definition:
          "Transport Layer Security (TLS—successor to deprecated SSL) is the cryptographic protocol wrapping TCP connections (e.g., HTTPS, SMTPS, IMAPS) to guarantee server/client authentication, confidentiality, and integrity via ephemeral key exchange and AEAD encryption.",
        whyItExists:
          "Plaintext TCP protocols like HTTP, FTP, and Telnet expose passwords, cookies, and payloads to every router along the path; TLS establishes an authenticated, forward-secret encrypted tunnel in 1 RTT.",
        howItWorks:
          "1. **TLS 1.3 Handshake (1-RTT)**:\n   - `ClientHello`: Client sends supported cipher suites (`TLS_AES_256_GCM_SHA384`), random nonce, and its **ECDHE key_share** right in flight 1.\n   - `ServerHello`: Server picks cipher suite, sends its **ECDHE key_share** (now both derive the handshake secret!), plus encrypted **Certificate** + **CertificateVerify** (signature over handshake transcript proving possession of cert private key) + **Finished**.\n   - Client verifies cert chain & signature, derives traffic keys, sends `Finished`, and immediately starts encrypted HTTP.\n2. **Security Upgrades in TLS 1.3**: Removed broken SSLv2/v3, TLS 1.0/1.1, RC4, 3DES, SHA-1, and non-PFS RSA key transport; encrypts the server certificate.",
        keyDetails: [
          "SSL 2.0/3.0 and TLS 1.0/1.1 are **deprecated** (POODLE, BEAST, Heartbleed on OpenSSL); use **TLS 1.2** (with ECDHE+AEAD) or **TLS 1.3**.",
          "TLS 1.3 cuts handshake latency from 2-RTT (TLS 1.2) down to **1-RTT** (0-RTT resumption optional, with replay caveats).",
          "Every TLS 1.3 handshake enforces **Perfect Forward Secrecy (PFS)** via ephemeral ECDHE."
        ],
        workedExample: {
          title: "TLS 1.3 1-RTT Handshake & Forward-Secret HTTP Session",
          scenario:
            "Browser connects to `https://bank.com:443` over TCP.",
          expectedOutcome:
            "In 1 round-trip, Browser and `bank.com` exchange X25519 key shares, `bank.com` proves identity via ECDSA `CertificateVerify` over the handshake hash, and both switch to `AES-256-GCM` traffic keys—discarding ephemeral keys once closed."
        },
        visual: {
          title: "TLS 1.3 (1-RTT) Authenticated Key-Exchange Handshake",
          caption: "Single round-trip negotiates ECDHE forward-secret keys and verifies server certificate.",
          spec: {
            kind: "sequence",
            actors: ["Client (Browser)", "Untrusted Network", "Server (bank.com)"],
            messages: [
              { step: 1, from: 0, to: 2, label: "ClientHello (Ciphers + X25519 key_share)", tone: "accent" },
              { step: 2, from: 2, to: 0, label: "ServerHello (key_share) -> Derive Handshake Key", tone: "warn" },
              { step: 3, from: 2, to: 0, label: "{Encrypted: Cert + CertVerify + Finished}", note: "Proves server PrivKey", tone: "success" },
              { step: 4, from: 0, to: 2, label: "{Finished} + Encrypted HTTP GET /account", note: "1-RTT complete!", tone: "success" }
            ]
          },
          components: [
            { label: "ClientHello + key_share", desc: "Speculatively sends ECDHE share in flight 1, saving a full round trip." },
            { label: "CertificateVerify", desc: "Server signs the handshake transcript hash to prove it owns the certificate's private key." },
            { label: "Encrypted Traffic Keys", desc: "Derived via HKDF from ECDHE secret; protects all subsequent HTTP data with AEAD." }
          ],
          walkthroughSteps: [
            "After TCP SYN/SYN-ACK/ACK, Client sends `ClientHello` carrying supported TLS 1.3 suites and its X25519 key share.",
            "Server replies with `ServerHello` (its X25519 share), then immediately encrypts its `Certificate`, `CertificateVerify` signature, and `Finished` MAC.",
            "Client validates the certificate chain against its Trust Store, verifies `CertificateVerify`, sends `Finished`, and begins encrypted HTTPS traffic in 1 RTT."
          ]
        },
        examples: [
          {
            title: "Testing TLS 1.3 Cipher & Certificate Chain via OpenSSL",
            description: "Inspecting negotiated TLS version, key exchange, and AEAD cipher.",
            language: "bash",
            code: "openssl s_client -connect example.com:443 -tls1_3 -brief",
            output: "CONNECTION ESTABLISHED\nProtocol version: TLSv1.3\nCiphersuite: TLS_AES_256_GCM_SHA384\nServer Temp Key: X25519, 253 bits"
          }
        ],
        comparisonTable: {
          title: "TLS 1.2 vs TLS 1.3",
          headers: ["Feature", "TLS 1.2", "TLS 1.3"],
          rows: [
            ["Handshake Latency", "2-RTT", "1-RTT (0-RTT resumption)"],
            ["Key Exchange", "RSA (no PFS) or ECDHE", "Mandatory Ephemeral DH (ECDHE/DHE)"],
            ["Cipher Suites", "CBC, RC4 (old), GCM", "AEAD only (AES-GCM, ChaCha20-Poly1305)"],
            ["Server Certificate", "Sent in plaintext", "Encrypted on wire"]
          ]
        },
        complexity: {
          notes: "1-RTT handshake overhead (~1–3 ms compute + 1 network RTT); bulk session traffic runs at AES-GCM line rate."
        },
        prosCons: {
          advantages: [
            "End-to-end Confidentiality, Integrity, Server/Client Authentication, and Forward Secrecy",
            "1-RTT handshake and simplified AEAD cipher suites prevent downgrade and padding attacks"
          ],
          disadvantages: [
            "TLS 1.3 0-RTT early data is susceptible to replay attacks unless restricted to idempotent requests",
            "Encrypted SNI/certs make passive legacy corporate DPI inspection harder without TLS-terminating proxies"
          ],
          useCases: [
            "HTTPS web browsing, gRPC/REST APIs, DoT/DoH encrypted DNS",
            "Mutual TLS (mTLS) between zero-trust backend microservices"
          ]
        },
        examPoints: [
          "TLS 1.3 reduces the full handshake from 2-RTT (TLS 1.2) to **1-RTT** and removes static RSA key transport.",
          "SSL 2.0, SSL 3.0, TLS 1.0, and TLS 1.1 are deprecated and insecure.",
          "During TLS, Asymmetric cryptography authenticates and negotiates the key; Symmetric AEAD (AES-GCM/ChaCha20) encrypts all application traffic."
        ],
        relatedConceptIds: ["sec-pki", "sec-diffie-hellman", "sec-aes", "sec-mitm"],
        quickRevision: [
          {
            id: "qr-tls-1",
            type: "Comparison",
            question: "How many network round trips (RTT) does a fresh TLS 1.3 handshake take compared to TLS 1.2?",
            answer: "1-RTT in TLS 1.3 vs 2-RTT in TLS 1.2.",
            explanation: "TLS 1.3 sends the client's ECDHE key_share inside the initial `ClientHello` message."
          },
          {
            id: "qr-tls-2",
            type: "Technical",
            question: "Which TLS handshake message proves that the server actually holds the Private Key matching its X.509 Certificate?",
            answer: "CertificateVerify.",
            explanation: "An attacker could replay a public certificate, but cannot produce a valid `CertificateVerify` signature over the fresh handshake transcript without the private key."
          }
        ]
      }
    ]
  }
];
