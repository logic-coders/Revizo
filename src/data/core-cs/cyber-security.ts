import { CoreCSSubject } from "@/types/core-cs";

export const cyberSecuritySubject: CoreCSSubject = {
  id: "core-cs-cyber-security",
  slug: "cyber-security",
  title: "Information Technology & Cyber Security",
  shortTitle: "Cyber Security",
  icon: "🛡️",
  color: "#ef4444",
  gradient: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
  tagline: "CIA triad, access control (RBAC/ABAC), cryptography, PKI & TLS, IDS/IPS/VPN, OWASP attacks, VAPT & disaster recovery.",
  description:
    "Protect systems, networks, data, and web applications end to end—aligned directly with the 10% Information & Cyber Security exam syllabus.",
  examWeightage: "10% Information & Cyber Security (10 Marks)",
  topics: [
    {
      id: "sec-principles-access",
      title: "1. Security Principles, CIA Triad & Access Control Models",
      summary: "CIA triad, AAA framework, Least Privilege, Defense in Depth, AuthN vs AuthZ, DAC, MAC, RBAC, and ABAC.",
      concepts: [
        {
          id: "sec-cia-triad-principles",
          title: "CIA Triad, Security Design Principles & AAA Framework",
          difficulty: "Beginner",
          estimatedReadMins: 6,
          syllabusTags: ["Information & Cyber Security (10%)"],
          definition:
            "Information Security rests on the **CIA Triad**: **Confidentiality** (preventing unauthorized reading), **Integrity** (preventing unauthorized tampering), and **Availability** (ensuring reliable authorized access). Modern systems enforce **AAA** (**Authentication**, **Authorization**, **Accounting/Auditing**) plus **Non-Repudiation**.",
          whyItExists:
            "Every cyber attack targets one or more CIA pillars—data breaches break Confidentiality, man-in-the-middle payload edits break Integrity, and ransomware/DDoS breaks Availability.",
          howItWorks:
            "- **CIA Mapped to Controls**:\n  - **Confidentiality** -> AES-256 encryption, TLS, RBAC permissions.\n  - **Integrity** -> SHA-256 checksums, HMACs, Digital Signatures, SQL constraints.\n  - **Availability** -> Redundant failovers, rate limiting, backups, DDoS scrubbing.\n  - **Non-Repudiation** -> Asymmetric Digital Signatures + immutable audit trails proving *who* signed a transaction.\n\n- **Core Design Principles**:\n  - **Least Privilege**: Grant users/services ONLY minimal permissions required for their exact task.\n  - **Defense in Depth**: Stack independent security layers (WAF + TLS + AuthZ + DB Encryption + Audit Logs) so no single breach compromises everything.\n  - **Zero Trust ('Never Trust, Always Verify')**: Never grant implicit trust just because traffic originated inside the corporate LAN.",
          keyDetails: [
            "**Risk Formula**: $\\text{Risk} = \\text{Threat} \\times \\text{Vulnerability} \\times \\text{Asset Impact}$; **Threat** is the actor/event, **Vulnerability** is the flaw in our system."
          ],
          comparisonTable: {
            title: "CIA Triad vs Attack & Defense Mapping",
            headers: ["Pillar", "Classic Attack Breaking It", "Primary Technical Control"],
            rows: [
              ["Confidentiality", "Packet sniffing, SQLi data dump, insider leak", "Encryption (AES/TLS) + Access Control"],
              ["Integrity", "MiTM tampering, unauthorized balance edit", "Cryptographic Hashing, HMAC, Digital Signatures"],
              ["Availability", "DDoS floods, Ransomware encryption, fiber cut", "Multi-AZ HA, WAF/Rate Limiter, Tested Backups"]
            ]
          },
          examples: [
            {
              title: "Least Privilege Principle in SQL Database Accounts",
              description: "Never connect web microservices using superuser `root`/`postgres`.",
              language: "sql",
              code: `-- Create dedicated runtime role restricted to strictly required tables
CREATE USER app_api_role WITH PASSWORD 'strong-secret';
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE ON orders, payments TO app_api_role;`,
              output: `Even if web tier suffers RCE/SQLi, attacker cannot DROP TABLE or dump HR salaries.`
            }
          ],
          prosCons: {
            advantages: [
              "Zero Trust + Defense in Depth limit blast radius even when perimeter credentials leak"
            ],
            disadvantages: [
              "Over-engineered controls without clear UX drive users toward insecure workarounds ('Shadow IT')"
            ],
            useCases: [
              "Cloud IAM policies, Zero Trust microservice service meshes (mTLS)"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-cia-1",
              type: "Scenario",
              question: "An attacker intercepts an unencrypted bank transfer HTTP packet and changes `amount=100` to `amount=10000`, AND later the legitimate sender denies ever initiating the payment. Which TWO security properties were violated?",
              answer: "**Integrity** (tampered amount) and **Non-Repudiation** (sender can plausibly deny origin without digital signature proof).",
              explanation:
                "Encryption alone only guarantees Confidentiality—Integrity and Non-Repudiation require HMAC/Digital Signatures."
            }
          ]
        },
        {
          id: "sec-authn-authz-models",
          title: "Authentication, Authorization & Access Control Models (DAC, MAC, RBAC, ABAC)",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Information & Cyber Security (10%)"],
          definition:
            "**Authentication (AuthN)** proves *who you are* (`HTTP 401 Unauthorized` on failure), whereas **Authorization (AuthZ)** checks *what you are permitted to do* (`HTTP 403 Forbidden` on failure). **Access Control Models** govern permission evaluation via **DAC**, **MAC**, **RBAC**, or **ABAC**.",
          whyItExists:
            "Knowing a user's valid password does NOT mean an intern may approve a `$10M` wire transfer or delete another tenant's invoices (**IDOR**).",
          howItWorks:
            "- **3 MFA Authentication Factors**: Something you **Know** (Password/PIN), Something you **Have** (Hardware FIDO2 key, Authenticator TOTP app), Something you **Are** (Fingerprint/FaceID).\n\n- **4 Access Control Models**:\n  - **DAC (Discretionary Access Control)**: File/resource *owner* sets ACL permissions (`chmod 755` in UNIX, Google Drive sharing links).\n  - **MAC (Mandatory Access Control)**: Central OS policy enforces clearance labels (`Top Secret`, `SELinux`) — even the file owner CANNOT override policy!\n  - **RBAC (Role-Based Access Control)**: Permissions attach to Roles (`ADMIN`, `DOCTOR`, `AUDITOR`), and users inherit roles — industry enterprise standard.\n  - **ABAC (Attribute-Based Access Control)**: Fine-grained dynamic rules combining User, Resource, Action, and Environment attributes (`Allow READ iff user.dept == doc.dept AND time BETWEEN 09:00..18:00`)!",
          keyDetails: [
            "**401 vs 403 HTTP Rule**: Unauthenticated (missing/bad JWT) -> **`401 Unauthorized`**; Authenticated validly yet lacking role/resource ownership -> **`403 Forbidden`**."
          ],
          comparisonTable: {
            title: "DAC vs MAC vs RBAC vs ABAC",
            headers: ["Model", "Who Controls Access?", "Real-World Example"],
            rows: [
              ["DAC", "Data/file owner", "Linux `chmod`/`chown`, Windows NTFS permissions"],
              ["MAC", "Central security policy & classification labels", "Military clearance systems, SELinux / AppArmor"],
              ["RBAC", "Predefined Job Roles", "AWS IAM Roles, Kubernetes RBAC, Spring `@PreAuthorize`"],
              ["ABAC", "Dynamic boolean policy over attributes/context", "AWS IAM conditions, OPA/Rego policies (`ip_in_office && owner == user`)"]
            ]
          },
          examples: [
            {
              title: "ABAC / Resource-Ownership Check Preventing IDOR in Java",
              description: "Never authorize based solely on path `GET /invoices/{id}` without verifying owner/role!",
              language: "java",
              code: `Invoice getInvoice(User currentUser, long invoiceId) {
    Invoice inv = repo.findById(invoiceId).orElseThrow();
    boolean isOwner = inv.getOwnerId().equals(currentUser.getId());
    boolean isAuditor = currentUser.hasRole("AUDITOR");
    if (!isOwner && !isAuditor) {
        throw new AccessDeniedException("403 Forbidden"); // stops BOLA / IDOR!
    }
    return inv;
}`,
              output: `Blocks Broken Object Level Authorization (OWASP API #1).`
            }
          ],
          prosCons: {
            advantages: [
              "RBAC simplifies enterprise onboarding/offboarding cleanly by updating role memberships",
              "ABAC expresses fine context constraints (`geo-location`, `business hours`, `tenant ownership`)"
            ],
            disadvantages: [
              "Pure RBAC suffers 'role explosion' when hundreds of resource-specific permutations appear"
            ],
            useCases: [
              "Enterprise SSO (`OAuth 2.0` / `OIDC`), cloud IAM governance, HIPAA/PCI-DSS healthcare/banking controls"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-ac-1",
              type: "Comparison",
              question: "A user enters the correct password + 2FA OTP (`JWT` issued cleanly), then calls `DELETE /api/users/99` as a `STANDARD_USER`. Which HTTP status code applies, and is this an Authentication or Authorization failure?",
              answer: "**`403 Forbidden`** — an **Authorization** failure.",
              explanation:
                "Authentication already succeeded cleanly (the server knows *who* the caller is); Authorization rejects the privileged action for `STANDARD_USER`."
            }
          ]
        }
      ]
    },
    {
      id: "sec-crypto-pki-tls",
      title: "2. Cryptography, Hashing, PKI, Certificates & SSL/TLS",
      summary: "Symmetric (AES) vs Asymmetric (RSA/ECC), Hashing (SHA-256/Argon2), Digital Signatures, PKI, and TLS Handshake.",
      concepts: [
        {
          id: "sec-cryptography-hashing",
          title: "Symmetric Encryption, Asymmetric Encryption & Cryptographic Hashing",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Information & Cyber Security (10%)"],
          definition:
            "**Symmetric Encryption** (`AES`, `ChaCha20`) uses one shared secret key for ultra-fast bulk encryption/decryption. **Asymmetric Encryption** (`RSA`, `ECC`) uses a mathematically linked key pair (`Public Key` + `Private Key`). **Cryptographic Hashing** (`SHA-256`, `Argon2id`) maps arbitrary bytes deterministically into a fixed-length one-way digest.",
          whyItExists:
            "Symmetric ciphers run gigabytes/sec cleanly in CPU hardware (`AES-NI`) yet fail key distribution (*how do two strangers agree on a secret over an eavesdropped wire?*). Asymmetric math solves key exchange cleanly yet runs ~1000× slower — so real systems combine both (**Hybrid Cryptography**).",
          howItWorks:
            "- **Encryption vs Signing Key Rule (CRITICAL!)**:\n  - To ensure **Confidentiality** (only Bob reads it): Encrypt with **Bob's PUBLIC Key** -> only **Bob's PRIVATE Key** decrypts!\n  - To create a **Digital Signature** (prove Alice sent it): Sign hash with **Alice's PRIVATE Key** -> anyone verifies with **Alice's PUBLIC Key**!\n\n- **Hash Function Properties**: (1) Preimage Resistance (one-way: cannot reverse digest), (2) Second Preimage Resistance, (3) Collision Resistance (infeasible to find $m_1 \\neq m_2$ with $H(m_1) = H(m_2)$), (4) **Avalanche Effect** (1-bit input flip scrambles ~50% of output bits!).\n\n- **Password Storage Rule**: **NEVER** store passwords with raw fast `MD5`/`SHA-256` (GPUs crack billions/sec!). Always use slow memory-hard **`Argon2id` or `bcrypt`** with a **unique cryptographic random Salt** per user to defeat Rainbow Tables!",
          keyDetails: [
            "**Broken Legacy Algorithms to Flag**: `DES` (56-bit brute-forced), `RC4`, `MD5` (collision broken), `SHA-1` (SHAttered collision broken) — use `AES-GCM-256`, `SHA-256/SHA-3`, `ECC Curve25519`, `Argon2id`!",
            "**AEAD (`AES-GCM`)**: Provides BOTH encryption (Confidentiality) AND authentication tag (Integrity) simultaneously — thwarting padding-oracle tampering."
          ],
          comparisonTable: {
            title: "Symmetric vs Asymmetric vs Cryptographic Hashing",
            headers: ["Technique", "Keys Used", "Reversible?", "Primary Role & Speed"],
            rows: [
              ["Symmetric (`AES-256-GCM`, `ChaCha20`)", "1 Shared Secret Key", "Yes", "Bulk data/disk/stream encryption (~GB/s fast!)"],
              ["Asymmetric (`RSA-2048`, `ECDH/Ed25519`)", "Public + Private Key Pair", "Yes (for encryption)", "Key exchange & Digital Signatures (~1000x slower than AES)"],
              ["Hashing (`SHA-256`, `Argon2id`)", "None (or Secret in HMAC)", "NO (One-way)", "File integrity (`SHA-256`), Password storage (`Argon2id`/`bcrypt`)"]
            ]
          },
          examples: [
            {
              title: "Why Raw SHA-256 Fails Password Hashing vs Salted Argon2/bcrypt",
              description: "Defeating Rainbow Tables and GPU cracking.",
              language: "text",
              code: `BAD : db.hash = SHA256("password123")          -> Instant lookup in precomputed Rainbow Table!
GOOD: db.hash = Argon2id(salt = 16 random bytes, password = "password123", memory = 64MB, t = 3)`,
              output: `Two users with the exact same password store completely unrelated database hashes.`
            }
          ],
          prosCons: {
            advantages: [
              "Hybrid cryptography delivers public-key trust bootstrap PLUS AES-GCM line-rate speed"
            ],
            disadvantages: [
              "Asymmetric RSA/ECC faces future Quantum Shor's algorithm risk (motivating Post-Quantum `ML-KEM`/`Kyber`!)"
            ],
            useCases: [
              "HTTPS/TLS, SSH keys, JWT RSA/ECDSA verification, full-disk encryption, password vaults"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-cry-1",
              type: "Comparison",
              question: "Alice wants to send a confidential, authenticated contract to Bob so (1) ONLY Bob can read it, and (2) Bob is cryptographically certain ONLY Alice signed it. Which keys do Alice and Bob apply?",
              answer: "Alice signs `Hash(contract)` with **Alice's Private Key**, encrypts the bundle with **Bob's Public Key** (or a fresh AES session key wrapped by Bob's Public Key). Bob decrypts with **Bob's Private Key** and verifies signature with **Alice's Public Key**!",
              explanation:
                "Private key signs (proven identity -> Integrity/Non-Repudiation); Recipient's Public key encrypts (only Recipient decrypts -> Confidentiality)."
            }
          ]
        },
        {
          id: "sec-signatures-pki-tls",
          title: "Digital Signatures, Certificates, PKI & SSL/TLS",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Information & Cyber Security (10%)"],
          definition:
            "A **Digital Signature** encrypts/signs a document's cryptographic digest (`SHA-256`) using the sender's **Private Key** cleanly verifying authenticity, integrity, and non-repudiation. **PKI (Public Key Infrastructure)** binds public keys securely to identities via trusted **Certificate Authorities (CAs)** issuing **X.509 Digital Certificates**, powering **SSL/TLS** (`HTTPS`).",
          whyItExists:
            "Public keys are meaningless unless you know *who actually owns* that public key! Without signed CA certificates (`PKI`), an active Man-in-the-Middle attacker could simply hand your browser *their* public key pretending to be your bank.",
          howItWorks:
            "- **Chain of Trust (PKI)**: Root CA (pre-installed in OS/Browser Trust Store) -> signs **Intermediate CA** -> signs Leaf Server **X.509 Certificate** (`Domain SAN`, `Public Key`, `Validity Dates`, `CA Digital Signature`). Revocation checked via **OCSP Stapling** or **CRL**.\n\n- **TLS 1.3 Handshake Flow (Just 1 Round-Trip!)**:\n  1. **ClientHello**: Supported TLS 1.3 cipher suites + client ephemeral **ECDHE Public Share**.\n  2. **ServerHello + Certificate + CertificateVerify + Finished**: Server returns its ephemeral **ECDHE Share**, sends X.509 cert chain signed with server private key -> both sides derive the **exact same ephemeral `AES-GCM` symmetric session key**!\n  3. **Forward Secrecy (PFS)**: Because ephemeral ECDHE keys vanish after the session ends, even stealing the server's RSA/ECDSA private key years later CANNOT decrypt recorded past traffic!",
          keyDetails: [
            "**mTLS (Mutual TLS)**: Standard HTTPS authenticates *only* the server; **mTLS** requires BOTH client and server to present valid signed certificates (zero-trust microservice-to-microservice auth!).",
            "**SSL vs Modern TLS**: `SSL 2.0`, `SSL 3.0`, `TLS 1.0`, `TLS 1.1` are deprecated/insecure; enforce strictly **TLS 1.2** or **TLS 1.3**!"
          ],
          diagram: {
            title: "TLS 1.3 1-RTT Key Exchange & Certificate Chain Verification",
            ascii: `Browser                                    Server (bank.com)
  │ ─── ClientHello + ECDHE PubKey_C ───────────► │
  │ ◄── ServerHello + ECDHE PubKey_S              │  (Both derive shared AES key now!)
  │     + X.509 Cert + Sig(PrivKey_S) + Finished  │
  │ [Verify Cert signed by Trusted Root CA!]      │
  │ ─── HTTP GET (Encrypted via AES-GCM) ───────► │`,
            caption: "ECDHE guarantees Perfect Forward Secrecy while CA Signatures block MiTM impersonation."
          },
          examples: [
            {
              title: "Why Digital Signatures Hash First Instead of Signing Full Files",
              description: "Performance & padding safety in PKCS/EdDSA.",
              language: "text",
              code: `1 GB Video -> SHA-256 Digest (32 bytes!) -> Sign 32 bytes with Sender PrivKey (0.5 ms!)
Signing 1 GB directly with RSA would take minutes and expose block-reordering attacks!`,
              output: `Always hash-then-sign cleanly.`
            }
          ],
          prosCons: {
            advantages: [
              "TLS 1.3 cuts handshake latency by 50% (1-RTT) and enforces Perfect Forward Secrecy unconditionally"
            ],
            disadvantages: [
              "Expired leaf certificates or unpinned internal CAs cause immediate global outages cleanly caught via monitoring"
            ],
            useCases: [
              "HTTPS websites, Kubernetes service mesh mTLS (`Istio`/`Linkerd`), signed OS/Docker software updates"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-tls-1",
              type: "Conceptual",
              question: "Suppose an attacker records encrypted HTTPS packets silently for 2 years, and then compromises the server's permanent Private Certificate Key. Can they decrypt the **past recorded TLS 1.3 traffic**?",
              answer: "**No!** Because TLS 1.3 uses **Ephemeral Diffie-Hellman (`ECDHE`)** for session key agreement (**Perfect Forward Secrecy**).",
              explanation:
                "The server's static certificate private key ONLY authenticates the handshake signature; the actual AES session encryption key came from temporary ephemeral ECDHE shares deleted immediately after the session closed."
            }
          ]
        }
      ]
    },
    {
      id: "sec-network-malware",
      title: "3. Network Defense Infrastructure & Threat Taxonomy",
      summary: "Firewalls, IDS vs IPS, VPN tunneling, Malware (Viruses, Worms, Trojans, Ransomware), and Phishing / Social Engineering.",
      concepts: [
        {
          id: "sec-ids-ips-vpn",
          title: "Firewalls, IDS vs IPS & VPN Security Architecture",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Information & Cyber Security (10%)", "Networking Concepts (10%)"],
          definition:
            "A **Firewall** controls allowed port/protocol flows between trust zones. An **IDS (Intrusion Detection System)** monitors traffic *passively* out-of-band raising alerts on suspicious patterns, whereas an **IPS (Intrusion Prevention System)** sits **inline** actively dropping malicious packets in real time. A **VPN** builds an encrypted authenticated tunnel (`IPsec` / `WireGuard`) over untrusted public networks.",
          whyItExists:
            "Opening TCP Port `443` cleanly in a Firewall still permits attackers to send SQL injection or Log4Shell payloads *over* Port 443! Deep-packet IDS/IPS inspects payload signatures inside allowed ports, while VPNs protect remote worker traffic cleanly over public Wi-Fi.",
          howItWorks:
            "- **IDS vs IPS Placement**: **IDS** attaches to a switch **SPAN/Mirror port** (zero inline latency impact; cannot block active exploit!). **IPS** sits **inline** in the routing path (blocks attacks instantaneously via signature & behavioral anomaly rules; misconfigured strict IPS risks false-positive downtime!).\n\n- **VPN Protocols**:\n  - **IPsec (L3)**: Tunnel Mode encrypts the *entire original IP packet* inside a new outer IP packet (`IKEv2` key exchange -> site-to-site corporate VPNs).\n  - **TLS/SSL VPN & WireGuard**: Lightweight UDP/TLS tunnels ideal for mobile laptops without clumsy firewall traversal.",
          keyDetails: [
            "**Signature vs Anomaly Detection**: **Signature-based IDS/IPS** matches known CVE byte patterns (`0%` false positive on known malware, blind to **Zero-Day** exploits!); **Anomaly/Behavior ML** baselines normal traffic to catch Zero-Days (higher tuning needed)."
          ],
          comparisonTable: {
            title: "Firewall vs IDS vs IPS vs VPN",
            headers: ["Control", "Placement", "Active Blocking?", "Inspects Deep Payload?"],
            rows: [
              ["Firewall (Stateful)", "Network Perimeter Inline", "Yes (drops unauthorized IP/Port flows)", "No (Headers/Connection State; NGFW does L7)"],
              ["IDS (Snort/Suricata tap)", "Passive Out-of-Band Mirror", "No — Alerts SIEM/SOC only", "Yes"],
              ["IPS / WAF", "Inline in Traffic Path", "Yes — Drops malicious flows automatically", "Yes"],
              ["VPN (`WireGuard`/`IPsec`)", "Endpoint/Gateway Encrypted Tunnel", "Enforces encrypted tunnel auth", "Protects Confidentiality/Integrity across Internet"]
            ]
          },
          examples: [
            {
              title: "Layered Perimeter Defense Topology",
              description: "How Firewall, IPS/WAF, and VPN complement each other cleanly.",
              language: "text",
              code: `Internet -> [Perimeter Firewall (allow 443 only)] -> [Inline IPS/WAF (drop SQLi)] -> [DMZ Reverse Proxy]
Remote Staff -> [WireGuard/IPsec Encrypted VPN Tunnel] -> [Internal Corporate Subnet]`,
              output: `Single-control failure does not expose internal backend systems.`
            }
          ],
          prosCons: {
            advantages: [
              "Inline IPS stops automated worm scans & exploit payloads milliseconds before reaching servers",
              "VPN tunnels safeguard sensitive traffic cleanly even on compromised hotel/airport Wi-Fi"
            ],
            disadvantages: [
              "Encrypted HTTPS traffic blinds traditional IDS/IPS unless TLS termination happens cleanly at Reverse Proxy/WAF"
            ],
            useCases: [
              "Enterprise SOC monitoring (`SIEM`), Cloud WAF (Cloudflare/AWS WAF), Site-to-Site VPC peering VPNs"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-ids-1",
              type: "Comparison",
              question: "A security team wants zero risk of accidentally blocking legitimate customer checkout traffic during Black Friday while still logging exploit attempts for incident analysts. Should they deploy an **IDS** or inline **IPS**?",
              answer: "**IDS** (Passive / Out-of-band via traffic mirror) — or IPS set strictly to Detection/Audit mode.",
              explanation:
                "Because an IDS inspects a cloned copy of packets asynchronously, even a bug or rule false-positive never stalls or drops live production customer packets."
            }
          ]
        },
        {
          id: "sec-malware-social-eng",
          title: "Malware (Viruses, Worms, Trojans, Ransomware) & Social Engineering",
          difficulty: "Beginner",
          estimatedReadMins: 6,
          syllabusTags: ["Information & Cyber Security (10%)"],
          definition:
            "**Malware** is malicious software engineered to compromise confidentiality, integrity, or availability: a **Virus** attaches to a clean host executable requiring user launch, a **Worm** self-replicates autonomously over network exploits, a **Trojan** disguises itself as useful software, and **Ransomware** encrypts victim files demanding extortion keys. **Social Engineering / Phishing** manipulates human trust rather than software bugs.",
          whyItExists:
            "Attackers consistently target the weakest link—unpatched OS services (`WannaCry` worm via EternalBlue SMB) and human psychology (`Spear-Phishing` credential theft bypassing technical firewalls!).",
          howItWorks:
            "- **Virus vs Worm Key Split**: Virus needs a **host file + human execution** (macro `.docm`, tampered `.exe`); Worm stands alone scanning subnets/ports **automatically** saturating bandwidth.\n\n- **Trojan & Backdoor/RAT**: Trick user into installing `'Free_PDF_Pro.exe'`; runs legitimately on surface while opening silent reverse shell to C2 server (never self-replicates automatically like worm!).\n\n- **Phishing Variants**: Bulk **Phishing** (`Dear Customer`), targeted **Spear Phishing** (customized for one employee/dept), **Whaling** (targeting CEO/CFO wire transfers), **Vishing/Smishing** (Voice/SMS OTP theft).",
          keyDetails: [
            "**Technical Phishing Defenses**: Enforcing **SPF + DKIM + DMARC** blocks domain spoofing, while hardware **FIDO2/WebAuthn Passkeys** resist phishing domains cryptographically because keys bind strictly to exact origin TLS hostname (`revizo.com` vs `r3vizo.com`)!"
          ],
          comparisonTable: {
            title: "Malware Families Comparison",
            headers: ["Type", "Self-Replicating?", "Needs Host File?", "Primary Impact"],
            rows: [
              ["Virus", "Yes (upon host run)", "Yes", "Corrupts executables/files locally"],
              ["Worm", "Yes (Autonomous over network!)", "No (Standalone)", "Rapid subnet infection & bandwidth saturation (`WannaCry`)"],
              ["Trojan Horse", "No", "Disguised as legit app", "Backdoors, keyloggers, info-stealers"],
              ["Ransomware", "Often paired with Worm", "No", "Encrypts files/backups -> extortion (`AES + RSA`)"]
            ]
          },
          examples: [
            {
              title: "Why FIDO2/Passkeys Stop Phishing Where 6-Digit SMS OTP Fails",
              description: "Origin-bound asymmetric cryptographic challenge vs relay-able codes.",
              language: "text",
              code: `User visits fake site "g00gle-login.com":
  - Typing Password + 6-digit TOTP: Fake proxy replays both live to real google.com -> ACCOUNT COMPROMISED!
  - Passkey / FIDO2 Hardware Key: Browser signs challenge bound strictly to "g00gle-login.com" -> real google.com REJECTS signature cleanly!`,
              output: `Phishing-resistant MFA neutralizes real-time adversary-in-the-middle proxies.`
            }
          ],
          prosCons: {
            advantages: [
              "EDR/antivirus heuristics + FIDO2 MFA + immutable offline backups nullify 95%+ commodity malware/ransomware impact"
            ],
            disadvantages: [
              "Zero-day worm exploits spread globally in minutes before signature updates ship (requiring rapid patching + network micro-segmentation)"
            ],
            useCases: [
              "Security awareness training, EDR endpoint monitoring, DMARC/SPF email hardening"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-mal-1",
              type: "Comparison",
              question: "In 2017, **WannaCry** shut down hospitals globally in hours by jumping automatically from machine to machine over SMB port `445` *without* anyone clicking an attachment, then encrypting drives. Which two malware categories describe it best?",
              answer: "A **Network Worm** combined with **Ransomware** payload.",
              explanation:
                "Autonomous self-propagation over port 445 (`EternalBlue`) makes it a Worm; encrypting local disks for Bitcoin ransom makes its payload Ransomware."
            }
          ]
        }
      ]
    },
    {
      id: "sec-web-vulns-governance",
      title: "4. Web Attacks (SQLi, XSS, CSRF, DDoS), VAPT, Auditing & DR",
      summary: "Injection/XSS/CSRF defenses, DDoS amplification mitigation, VAPT, Security Auditing, Backup/RTO/RPO, and ISO 27001.",
      concepts: [
        {
          id: "sec-web-attacks-ddos",
          title: "SQL Injection, XSS, CSRF & DoS/DDoS Attacks + Defenses",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Information & Cyber Security (10%)", "SQL Queries (10%)"],
          definition:
            "**SQL Injection (SQLi)** tricks the DB parser into executing untrusted user strings as SQL commands. **Cross-Site Scripting (XSS)** injects malicious `<script>` into web pages executed inside other users' browsers. **CSRF (Cross-Site Request Forgery)** tricks a logged-in victim's browser into firing unintended authenticated requests. **DoS / DDoS** exhausts compute, socket, or network bandwidth using botnets.",
          whyItExists:
            "Concatenating raw user strings into code contexts (`SQL` or `HTML DOM`) mixes **Code** and **Data** cleanly exploited by attackers unless strictly parameterized or escaped.",
          howItWorks:
            "- **SQL Injection**: `' OR '1'='1` alters query structure cleanly! **Definitive Fix**: **Parameterized Queries / Prepared Statements** (`?` / `$1` placeholders separate SQL AST compilation strictly from bound data values!).\n\n- **XSS (Stored, Reflected, DOM-based)**: Injects JS stealing session cookies or executing API actions. **Fixes**: Context-aware HTML **Output Escaping** (React `{text}` auto-escapes cleanly!), **`HttpOnly` cookies** (JS cannot read `document.cookie`!), and **CSP** (`Content-Security-Policy` blocking inline `<script>`).\n\n- **CSRF (Same-Origin Abuse)**: Because browsers attach session cookies automatically on cross-site forms (`<form action='bank.com/transfer' method='POST'>`), malicious site B fires actions using Victim's session! **Fixes**: **`SameSite=Lax/Strict`** cookies + unpredictable per-session **Anti-CSRF Tokens** + custom JSON headers (`Content-Type: application/json`).\n\n- **DoS vs DDoS Layers**: **Volumetric** (`UDP/DNS Amplification`), **Protocol** (`SYN Flood` mitigated via **SYN Cookies**), **L7 App Flood** (`heavy search endpoint` mitigated via CDN/Anycast + WAF + Rate Limiting!).",
          keyDetails: [
            "**Remember the Distinction**: **XSS** breaks the trust a *browser places in a vulnerable site* (injects JS); **CSRF** breaks the trust a *site places in a victim's browser cookie* (forged cross-origin HTTP action)!"
          ],
          comparisonTable: {
            title: "Web Attack Defense Matrix",
            headers: ["Attack", "Root Cause", "Primary Fix (Must Know!)"],
            rows: [
              ["SQL Injection", "String concatenation into SQL parser", "**Prepared Statements / Parameterized Queries**"],
              ["XSS", "Unescaped user input rendered into DOM/HTML", "**HTML Context Output Escaping** + `CSP` + `HttpOnly` Cookies"],
              ["CSRF", "Auto-sent ambient cookies on cross-site requests", "**`SameSite=Strict/Lax` Cookies** + **CSRF Token**"],
              ["DoS / DDoS", "Traffic/SYN flood exhausting sockets or bandwidth", "**SYN Cookies**, **Anycast CDN + WAF**, **Token Bucket Rate Limit**"]
            ]
          },
          examples: [
            {
              title: "Vulnerable String Concatenation vs Safe PreparedStatement (Java JDBC)",
              description: "Separating SQL query syntax compilation from untrusted input parameters cleanly.",
              language: "java",
              code: `// VULNERABLE to SQLi ("admin' --"):
// stmt.executeQuery("SELECT * FROM users WHERE email = '" + email + "'");

// SAFE PreparedStatement: DB treats email strictly as literal scalar data!
PreparedStatement ps = conn.prepareStatement("SELECT id, role FROM users WHERE email = ?");
ps.setString(1, email);
ResultSet rs = ps.executeQuery();`,
              output: `Even input "' OR 1=1 --" safely searches literally for that bogus email string.`
            }
          ],
          prosCons: {
            advantages: [
              "Prepared statements eliminate SQL injection permanently regardless of weird Unicode payloads",
              "`HttpOnly` + `SameSite` neutralize cookie theft & forged form attacks cleanly in browsers"
            ],
            disadvantages: [
              "Dynamic SQL table/column names (`ORDER BY col`) cannot use `?` placeholders cleanly -> MUST strictly whitelist against allowed column enum values!"
            ],
            useCases: [
              "OWASP Top 10 secure SDLC reviews, banking portals, public REST/GraphQL APIs"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-web-1",
              type: "Scenario",
              question: "Does setting `HttpOnly` on your `SESSION_ID` cookie protect against **CSRF** attacks cleanly?",
              answer: "**No!** `HttpOnly` prevents malicious JavaScript (`XSS`) from reading `document.cookie`, yet the browser itself STILL automatically attaches `HttpOnly` cookies on cross-site `POST` form submissions!",
              explanation:
                "To block **CSRF**, you must set `SameSite=Lax`/`Strict` on the cookie and/or require an unguessable **CSRF Token** inside custom headers/form bodies."
            }
          ]
        },
        {
          id: "sec-vapt-audit-dr",
          title: "Vulnerability Assessment, Penetration Testing, Auditing, Disaster Recovery & Standards",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Information & Cyber Security (10%)"],
          definition:
            "**Vulnerability Assessment (VA)** scans breadth-first to inventory known flaws (`CVEs` / misconfigurations). **Penetration Testing (PT)** simulates a real attacker chaining flaws depth-first (`Black/Grey/White-Box`) to prove actual exploit impact. **Security Auditing** verifies compliance & tamper-proof logs, while **Backup & Disaster Recovery (BCP/DR)** protects business continuity via strict **RPO** and **RTO** SLAs.",
          whyItExists:
            "Automated scanners find missing patches yet miss chained business-logic bugs; prevention eventually faces ransomware or regional cloud outages where tested immutable backups determine corporate survival.",
          howItWorks:
            "- **VA vs PT**: **VA** runs automated scanners (`Nessus`, `Trivy`, `OpenVAS`) producing broad prioritized risk lists (**CVSS score**); **Pen Testing** actively exploits vulnerabilities safely within scoped Rules of Engagement.\n\n- **Backup Rule (`3-2-1-1-0`) & DR Metrics**:\n  - **RPO (Recovery Point Objective)**: Maximum acceptable **data loss window** (e.g., `RPO = 15 mins` -> continuous WAL / 15-min incremental snapshots).\n  - **RTO (Recovery Time Objective)**: Maximum acceptable **downtime** to restore operations (`Hot Standby` = seconds/mins; `Cold Backup` = hours/days!).\n  - **3-2-1 Rule**: `3` total copies on `2` media types, `1` offsite/air-gapped **immutable** (so ransomware cannot wipe backups too!).\n\n- **Key Security Frameworks & Standards**: **ISO/IEC 27001** (ISMS international certification), **NIST CSF** (`Identify -> Protect -> Detect -> Respond -> Recover`), **PCI-DSS** (cardholder payment security), **GDPR / DPDP** (privacy & breach reporting), **OWASP ASVS / Top 10**.",
          keyDetails: [
            "**Audit Log Tamper-Resistance**: Forward `Accounting/Audit` security logs immediately to a separate **WORM (Write-Once-Read-Many)** centralized SIEM (`Splunk`/`ELK` in another account) so attackers wiping local `/var/log` cannot erase forensic footprints!"
          ],
          comparisonTable: {
            title: "DR Tier & Vulnerability Assessment Comparison",
            headers: ["Concept / Site", "Mechanism", "Key Trade-off / SLA Metric"],
            rows: [
              ["VA vs Pen Testing", "Breadth scan (`CVSS`) vs Depth active exploit chain", "Run VA weekly in CI/CD; Pen Test quarterly/pre-release"],
              ["Cold vs Warm vs Hot DR Site", "Empty facility vs scaled-down standby vs active synced replica", "Hot gives lowest RTO (~secs) at 2x infrastructure cost"],
              ["Incremental vs Differential Backup", "Changes since *last backup* vs since *last Full backup*", "Incremental = fastest backup; Differential = faster single-step restore"]
            ]
          },
          examples: [
            {
              title: "RPO vs RTO SLA Timeline Diagram",
              description: "Visualizing Past Data Loss (RPO) vs Future Restore Time (RTO) around an outage.",
              language: "text",
              code: `<────── RPO (Max Data Loss) ──────> [CRASH!] <────── RTO (Max Downtime) ──────>
Last Valid Sync/Backup ─────────────┴─────────┴────────────── System Back Online!`,
              output: `Tightening RPO shrinks sync interval; tightening RTO moves Hot/Warm failover replicas closer.`
            }
          ],
          prosCons: {
            advantages: [
              "Continuous VA (`SCA`/`DAST`) + immutable 3-2-1 backups guarantee resilience even against zero-day ransomware"
            ],
            disadvantages: [
              "Untested backups fail silently ~30% of the time during real emergencies — always run regular GameDay restore drills!"
            ],
            useCases: [
              "ISO 27001 / SOC 2 audits, fintech DR drills, automated CI/CD container vulnerability gates"
            ]
          },
          quickRevision: [
            {
              id: "qr-sec-dr-1",
              type: "Scenario",
              question: "A fintech commits to an **RPO of 5 minutes** and an **RTO of 2 hours**. Daily full backups run every night at `02:00 AM`. Does their current backup schedule satisfy BOTH SLAs?",
              answer: "**No — it fails the 5-minute RPO SLA severely!** If a crash happens at `11:00 PM`, up to **21 hours** of transactions vanish.",
              explanation:
                "Meeting a 5-minute RPO requires continuous streaming database WAL/binlog shipping or <5-minute replication alongside nightly full base backups."
            }
          ]
        }
      ]
    }
  ]
};
