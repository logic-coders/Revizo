import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_SEC: Record<string, McqUpgrade> = {
  "qr-sec-fund-1": {
    options: [
      "A threat is a weakness; a vulnerability is an attack; risk is the cost of patching",
      "A vulnerability is a weakness; a threat is a potential actor/event exploiting it; risk is expected impact × likelihood",
      "Risk is an unpatched bug; a vulnerability is an external actor; a threat is the financial loss",
      "A threat is the likelihood score; risk is a missing control; a vulnerability is a security policy",
    ],
    correctOptionIndex: 1,
  },
  "qr-sec-fund-2": {
    options: [
      "Defense in Depth",
      "Fail-Safe Defaults",
      "Principle of Least Privilege (PoLP)",
      "Security by Obscurity",
    ],
    correctOptionIndex: 2,
  },
  "qr-cia-1": {
    options: [
      "Integrity",
      "Confidentiality",
      "Availability",
      "Non-repudiation",
    ],
    correctOptionIndex: 0,
  },
  "qr-cia-2": {
    options: [
      "It protects Availability, not Confidentiality",
      "It guarantees Non-repudiation without key exchange",
      "It fails to hide message length or metadata",
      "It protects Confidentiality, not Integrity",
    ],
    correctOptionIndex: 3,
  },
  "qr-authn-1": {
    options: [
      "401 means server rate limit hit; 403 means invalid TLS certificate",
      "401 means unauthenticated (invalid/missing identity proof); 403 means authenticated but unauthorized",
      "401 means authenticated but unauthorized; 403 means missing credentials",
      "401 means expired CSRF token; 403 means account locked permanently",
    ],
    correctOptionIndex: 1,
  },
  "qr-authn-2": {
    options: [
      "Knowledge factor ('something you know')",
      "Inherence factor ('something you are')",
      "Location factor ('somewhere you are')",
      "Possession factor ('something you have')",
    ],
    correctOptionIndex: 3,
  },
  "qr-authz-1": {
    options: [
      "OAuth 2.0 issues access tokens with delegated scopes ('what can be accessed'), without standardizing user identity claims",
      "OAuth 2.0 replaces TLS with symmetric bearer encryption only",
      "OAuth 2.0 stores hashed passwords instead of issuing tokens",
      "OAuth 2.0 requires X.509 client certificates for every API request",
    ],
    correctOptionIndex: 0,
  },
  "qr-authz-2": {
    options: [
      "Cross-Site Request Forgery (CSRF)",
      "Server-Side Request Forgery (SSRF)",
      "Object-level Authorization (BOLA/IDOR)",
      "Session Fixation",
    ],
    correctOptionIndex: 2,
  },
  "qr-acct-1": {
    options: [
      "To compress log payloads below TCP MTU limits",
      "To prevent an attacker who gains root/admin access on the host from deleting or altering local log files",
      "To allow unauthenticated clients to query host audit trails directly",
      "To eliminate the need for synchronized system clocks (NTP)",
    ],
    correctOptionIndex: 1,
  },
  "qr-acct-2": {
    options: [
      "Confidentiality",
      "Availability",
      "Defense in Depth",
      "Non-repudiation (accountability)",
    ],
    correctOptionIndex: 3,
  },
  "qr-ac-1": {
    options: [
      "An ACL is stored with the Object (column of the access matrix); a Capability List is held by the Subject (row)",
      "An ACL is held by the Subject (row); a Capability List is stored with the Object (column)",
      "An ACL supports only MAC policies; a Capability List supports only RBAC policies",
      "An ACL uses asymmetric signatures; a Capability List uses plaintext Unix mode bits",
    ],
    correctOptionIndex: 0,
  },
  "qr-ac-2": {
    options: [
      "Confidentiality, Integrity, and Availability",
      "Authentication, Authorization, and Accounting",
      "Complete mediation (always invoked), isolation (tamper-proof), and verifiability (small/testable)",
      "Encryption, hashing, and periodic key rotation",
    ],
    correctOptionIndex: 2,
  },
  "qr-dac-1": {
    options: [
      "A central security administrator assigning clearance labels",
      "The resource owner (creator)",
      "An external Identity Provider evaluating runtime context",
      "The operating system kernel using fixed lattice rules",
    ],
    correctOptionIndex: 1,
  },
  "qr-dac-2": {
    options: [
      "Because DAC prohibits file owners from updating permissions",
      "Because DAC encrypts files with a single shared system key",
      "Because DAC ignores execute bits on scripts",
      "Because the Trojan runs with the user's identity and can copy or share any file the user owns",
    ],
    correctOptionIndex: 3,
  },
  "qr-mac-1": {
    options: [
      "To prevent a higher-clearance process (or Trojan inside it) from leaking classified data into an unclassified file",
      "To prevent lower-clearance users from overwriting higher-integrity system binaries",
      "To allow unclassified processes to read secret documents selectively",
      "To ensure audit logs can only be appended by lower-clearance processes",
    ],
    correctOptionIndex: 0,
  },
  "qr-mac-2": {
    options: [
      "Biba protects Confidentiality ('No Read Up, No Write Down'); Bell-LaPadula protects Integrity",
      "Biba protects Availability through redundancy; Bell-LaPadula protects Privacy via anonymity",
      "Biba protects Integrity ('No Read Down, No Write Up'), whereas Bell-LaPadula protects Confidentiality ('No Read Up, No Write Down')",
      "Biba enforces role hierarchies; Bell-LaPadula enforces dynamic attribute evaluation",
    ],
    correctOptionIndex: 2,
  },
  "qr-rbac-1": {
    options: [
      "Eliminating the need for user authentication",
      "Permission sprawl and onboarding/revocation overhead",
      "Preventing SQL injection on multi-tenant databases",
      "Stopping kernel-level privilege escalation exploits",
    ],
    correctOptionIndex: 1,
  },
  "qr-rbac-2": {
    options: [
      "Least Privilege Inheritance",
      "Attribute-Based Routing",
      "Discretionary Delegation",
      "Separation of Duties (SoD)",
    ],
    correctOptionIndex: 3,
  },
  "qr-abac-1": {
    options: [
      "Subject, Resource (Object), Action, and Environment (Context)",
      "User, Role, Group, and Session Token",
      "Confidentiality, Integrity, Availability, and Privacy",
      "Owner, Clearance, Classification, and Compartment",
    ],
    correctOptionIndex: 0,
  },
  "qr-abac-2": {
    options: [
      "Because ABAC never records policy evaluation logs",
      "Because ABAC requires hardware tokens for every authorization check",
      "Because ABAC access depends on runtime attributes (like current time or resource tags) rather than static role memberships",
      "Because ABAC stores permissions inside client-side cookies only",
    ],
    correctOptionIndex: 2,
  },
  "qr-ident-1": {
    options: [
      "Identification encrypts the session; Authentication checks object permissions",
      "Identification claims an identity (e.g., entering alice); Authentication proves the claim (e.g., password/FIDO2 signature)",
      "Identification grants access rights; Authentication logs user activity",
      "Identification verifies biometrics; Authentication assigns a username",
    ],
    correctOptionIndex: 1,
  },
  "qr-ident-2": {
    options: [
      "Session Fixation",
      "Credential Stuffing",
      "Pass-the-Hash",
      "Username Enumeration",
    ],
    correctOptionIndex: 3,
  },
  "qr-pw-1": {
    options: [
      "SHA-256 is designed to be blazingly fast and uses almost no RAM, allowing GPUs to test billions of salted guesses per second",
      "SHA-256 produces deterministic plaintext encodings when a salt is added",
      "SHA-256 ignores salts longer than 8 bytes",
      "SHA-256 can be reversed directly using the database public key",
    ],
    correctOptionIndex: 0,
  },
  "qr-pw-2": {
    options: [
      "Guessing a single user's password sequentially; stopped by disabling salting",
      "Stealing plaintext passwords via XSS; stopped by disabling cookies",
      "Automated replay of password pairs leaked from another site; stopped by MFA and breach-password blocking / rate limiting",
      "Computing rainbow tables offline; stopped by switching from bcrypt to SHA-1",
    ],
    correctOptionIndex: 2,
  },
  "qr-mfa-1": {
    options: [
      "No—both are Knowledge factors ('something you know')",
      "Yes—a security question counts as a Possession factor",
      "Yes—any two distinct login prompts satisfy MFA",
      "No—security questions count as Inherence factors only",
    ],
    correctOptionIndex: 0,
  },
  "qr-mfa-2": {
    options: [
      "FIDO2 uses longer 8-digit numeric codes refreshed every 10 seconds",
      "FIDO2 encrypts OTP codes inside SMS headers",
      "FIDO2 cryptographically binds the signature to the exact domain origin, refusing to sign on a spoofed domain",
      "FIDO2 skips server-side verification to avoid proxy interception",
    ],
    correctOptionIndex: 2,
  },
  "qr-crypto-1": {
    options: [
      "The encryption algorithm itself must remain proprietary and hidden",
      "A cryptosystem must be secure even if the attacker knows the exact algorithm, as long as the key remains secret",
      "Every message must use an asymmetric key pair rather than a symmetric key",
      "Hash functions must be reversible using a secret salt",
    ],
    correctOptionIndex: 1,
  },
  "qr-crypto-2": {
    options: [
      "Confusion hides metadata; Diffusion hides the encryption algorithm",
      "Confusion spreads plaintext bits across blocks; Diffusion obscures key-ciphertext relationships",
      "Confusion replaces bytes using hashes; Diffusion pads messages to fixed lengths",
      "Confusion obscures the relationship between the key and ciphertext; Diffusion spreads single plaintext bit changes across the entire ciphertext",
    ],
    correctOptionIndex: 3,
  },
  "qr-ptct-1": {
    options: [
      "Because Base64 uses no secret key; anyone can decode it trivially with base64 -d",
      "Because Base64 only works on numeric data",
      "Because Base64 uses a deprecated 56-bit DES key",
      "Because Base64 is a one-way cryptographic hash function",
    ],
    correctOptionIndex: 0,
  },
  "qr-ptct-2": {
    options: [
      "The cipher automatically falls back to ECB mode safely",
      "Only the first byte of each message is exposed",
      "XORing the two ciphertexts cancels the keystream (C1 ⊕ C2 = P1 ⊕ P2), leaking plaintext and breaking authentication",
      "The decryption key is automatically rotated after the second message",
    ],
    correctOptionIndex: 2,
  },
  "qr-ed-1": {
    options: [
      "Yes—exposing the IV directly reveals the symmetric encryption key",
      "No—the IV/nonce can be sent in plaintext alongside the ciphertext, as long as it is unique (or unpredictable in CBC)",
      "Yes—the IV must be encrypted separately with a CA certificate",
      "No—the IV can always be hardcoded to all zeros in every mode",
    ],
    correctOptionIndex: 1,
  },
  "qr-ed-2": {
    options: [
      "MAC-then-Encrypt cannot detect bit flips in any block",
      "Encrypt-then-MAC avoids generating a nonce or IV",
      "Encrypt-then-MAC compresses the ciphertext before hashing",
      "Encrypt-then-MAC verifies the tag on the ciphertext before invoking decryption, preventing chosen-ciphertext / padding oracle attacks",
    ],
    correctOptionIndex: 3,
  },
  "qr-sym-1": {
    options: [
      "45 keys",
      "10 keys",
      "20 keys",
      "90 keys",
    ],
    correctOptionIndex: 0,
  },
  "qr-sym-2": {
    options: [
      "Because symmetric keys cannot encrypt messages longer than 128 bits",
      "Because symmetric algorithms lack diffusion across blocks",
      "Because both sender and receiver share the exact same secret key, so either party could have created the ciphertext",
      "Because symmetric ciphers cannot be paired with a cryptographic hash",
    ],
    correctOptionIndex: 2,
  },
  "qr-aes-1": {
    options: [
      "256-bit block size and 16 rounds",
      "128-bit block size and 14 rounds",
      "128-bit block size and 12 rounds",
      "64-bit block size and 14 rounds",
    ],
    correctOptionIndex: 1,
  },
  "qr-aes-2": {
    options: [
      "SubBytes",
      "ShiftRows",
      "AddRoundKey",
      "MixColumns",
    ],
    correctOptionIndex: 3,
  },
  "qr-des-1": {
    options: [
      "Every 8th bit (8 bits total) is reserved as a parity check bit and stripped by Permuted Choice 1 (PC-1)",
      "The first 8 bits store the initialization vector (IV)",
      "The final 8 bits are reserved for the RSA public exponent",
      "DES truncates keys to match its 56-bit block size",
    ],
    correctOptionIndex: 0,
  },
  "qr-des-2": {
    options: [
      "Double DES cannot decrypt data encrypted with a different IV",
      "Double DES produces a 256-bit block that breaks legacy hardware",
      "A Meet-in-the-Middle attack breaks Double DES in O(2^57) operations rather than O(2^112)",
      "Double DES violates Kerckhoffs's Principle by hiding the S-boxes",
    ],
    correctOptionIndex: 2,
  },
  "qr-asym-1": {
    options: [
      "Alice's Private Key",
      "Bob's Public Key",
      "Bob's Private Key",
      "Alice's Public Key",
    ],
    correctOptionIndex: 1,
  },
  "qr-asym-2": {
    options: [
      "RSA cannot provide confidentiality over TCP networks",
      "RSA requires a trusted third party to decrypt every block",
      "RSA ciphertexts are unauthenticated when larger than 1 MB",
      "RSA is ~1000x slower than AES and can only encrypt blocks smaller than its modulus (~200–400 bytes)",
    ],
    correctOptionIndex: 3,
  },
  "qr-rsa-1": {
    options: [
      "d = 27",
      "d = 13",
      "d = 17",
      "d = 37",
    ],
    correctOptionIndex: 0,
  },
  "qr-rsa-2": {
    options: [
      "It prevents X.509 certificates from being verified",
      "It forces 2-RTT latency for every static asset",
      "It lacks Perfect Forward Secrecy (PFS)",
      "It cannot negotiate AES-GCM cipher suites",
    ],
    correctOptionIndex: 2,
  },
  "qr-dh-1": {
    options: [
      "The exchange automatically aborts when latency exceeds 5 ms",
      "The attacker performs a Man-in-the-Middle attack, establishing secret S1 with Alice and S2 with Bob",
      "Alice and Bob detect tampering immediately because DH signs its parameters",
      "The attacker can only passively observe the shared secret without modifying traffic",
    ],
    correctOptionIndex: 1,
  },
  "qr-dh-2": {
    options: [
      "PFS encrypts every packet with the CA's root private key",
      "PFS ensures session keys never expire across reboots",
      "PFS compresses TLS handshake certificates into a single packet",
      "PFS ensures past captured sessions stay secret even if the server's long-term private key is later leaked",
    ],
    correctOptionIndex: 3,
  },
  "qr-hash-1": {
    options: [
      "2^128 evaluations",
      "2^256 evaluations",
      "2^64 evaluations",
      "2^255 evaluations",
    ],
    correctOptionIndex: 0,
  },
  "qr-hash-2": {
    options: [
      "SHA-256 digests are truncated over plaintext HTTP connections",
      "HTTP proxies automatically strip checksum characters",
      "An attacker who alters the file on the HTTP server can also replace the plaintext checksum file",
      "SHA-256 cannot verify binary files larger than 100 MB",
    ],
    correctOptionIndex: 2,
  },
  "qr-sha-1": {
    options: [
      "32 hexadecimal characters",
      "64 hexadecimal characters",
      "128 hexadecimal characters",
      "256 hexadecimal characters",
    ],
    correctOptionIndex: 1,
  },
  "qr-sha-2": {
    options: [
      "SHA-3 encrypts every message block with AES internally",
      "SHA-3 appends the original key to the final digest",
      "SHA-3 uses a 2048-bit modulus like RSA",
      "SHA-3 uses a Sponge construction whose internal state capacity is never fully exposed in the squeezed output",
    ],
    correctOptionIndex: 3,
  },
  "qr-md5-1": {
    options: [
      "128 bits (32 hexadecimal characters)",
      "160 bits (40 hexadecimal characters)",
      "256 bits (64 hexadecimal characters)",
      "64 bits (16 hexadecimal characters)",
    ],
    correctOptionIndex: 0,
  },
  "qr-md5-2": {
    options: [
      "MD5 requires a secret key that firmware vendors omit",
      "MD5 only hashes ASCII text files, not binaries",
      "MD5 is vulnerable to practical chosen-prefix collision attacks",
      "MD5 produces different digests on x86 versus ARM CPUs",
    ],
    correctOptionIndex: 2,
  },
  "qr-salt-1": {
    options: [
      "SQL Injection on login forms",
      "Precomputed Rainbow Tables and bulk duplicate-hash cracking",
      "Cross-Site Scripting (XSS) stealing cookies",
      "Man-in-the-Middle SSL stripping",
    ],
    correctOptionIndex: 1,
  },
  "qr-salt-2": {
    options: [
      "A Salt is shared globally; a Pepper is unique per password",
      "A Salt encrypts the database; a Pepper signs TLS certificates",
      "A Salt must be kept strictly secret; a Pepper is stored beside each hash",
      "A Salt is unique per user and stored openly in the database; a Pepper is a secret application-wide value stored outside the database",
    ],
    correctOptionIndex: 3,
  },
  "qr-sig-1": {
    options: [
      "Guarantees Integrity, Authenticity, and Non-Repudiation; does NOT guarantee Confidentiality",
      "Guarantees Confidentiality and Integrity; does NOT guarantee Authenticity",
      "Guarantees Availability and Confidentiality; does NOT guarantee Non-Repudiation",
      "Guarantees Non-Repudiation only; does NOT guarantee Integrity",
    ],
    correctOptionIndex: 0,
  },
  "qr-sig-2": {
    options: [
      "To hide the message contents from unauthorized readers",
      "To allow the CA to omit the signer's public key",
      "Signing fixed 256-bit digests is orders of magnitude faster and supports messages of arbitrary size",
      "Because asymmetric signing algorithms cannot accept binary inputs",
    ],
    correctOptionIndex: 2,
  },
  "qr-cert-1": {
    options: [
      "Signed by the Web Server's Private Key; embeds the CA's Public Key",
      "Signed by the CA's Private Key; embeds the Web Server's Public Key",
      "Signed by the Client's Private Key; embeds the Root CA's Private Key",
      "Signed by the RA's Public Key; embeds a shared symmetric key",
    ],
    correctOptionIndex: 1,
  },
  "qr-cert-2": {
    options: [
      "Replacing asymmetric signatures with SHA-1 checksums",
      "Issuing certificates directly from offline Root CAs",
      "Eliminating the need for X.509 expiration dates",
      "Privacy leakage to the CA and network latency/reliability issues during TLS handshakes",
    ],
    correctOptionIndex: 3,
  },
  "qr-pki-1": {
    options: [
      "The RA verifies the requestor's identity; the CA cryptographically signs and issues the certificate",
      "The RA signs certificates; the CA stores revoked private keys",
      "The RA generates client session keys; the CA runs DNS lookups",
      "The RA encrypts HTTP payloads; the CA manages firewall rules",
    ],
    correctOptionIndex: 0,
  },
  "qr-pki-2": {
    options: [
      "To reduce the RSA key size below 1024 bits",
      "Because browsers refuse certificates signed directly by a Root CA",
      "To keep the Root CA private key air-gapped offline and allow revoking an intermediate if compromised",
      "To allow web servers to generate their own trusted root certificates",
    ],
    correctOptionIndex: 2,
  },
  "qr-ca-1": {
    options: [
      "The browser skips signature checks on domains containing digits",
      "Domain Validated (DV) CAs only check whether the applicant controls that domain name, not whether the business is legitimate",
      "DV certificates use symmetric keys shared by all registrars",
      "Phishing sites automatically inherit the parent brand's certificate",
    ],
    correctOptionIndex: 1,
  },
  "qr-ca-2": {
    options: [
      "Yes—the CA needs the private key to embed it inside the X.509 file",
      "Yes—otherwise the CA cannot encrypt HTTPS traffic for the site",
      "No—the CSR contains a shared symmetric key instead of public keys",
      "No—the CSR contains only the identity details and Public Key, signed with the applicant's private key",
    ],
    correctOptionIndex: 3,
  },
  "qr-tls-1": {
    options: [
      "1-RTT in TLS 1.3 vs 2-RTT in TLS 1.2",
      "2-RTT in TLS 1.3 vs 1-RTT in TLS 1.2",
      "0-RTT always in TLS 1.3 vs 3-RTT in TLS 1.2",
      "3-RTT in TLS 1.3 vs 4-RTT in TLS 1.2",
    ],
    correctOptionIndex: 0,
  },
  "qr-tls-2": {
    options: [
      "ClientHello",
      "ServerKeyExchange",
      "CertificateVerify",
      "NewSessionTicket",
    ],
    correctOptionIndex: 2,
  },
  "qr-netsec-1": {
    options: [
      "To encrypt internal LAN traffic without deploying TLS",
      "To isolate Internet-exposed hosts so compromising a web server does not grant direct network access to the internal LAN or database",
      "To bypass stateful firewall inspection for external clients",
      "To give public web servers direct Layer-2 access to domain controllers",
    ],
    correctOptionIndex: 1,
  },
  "qr-netsec-2": {
    options: [
      "Castle-and-moat inspects every packet; Zero Trust removes authentication on VPN links",
      "Zero Trust replaces encryption with physical air-gaps across all offices",
      "Castle-and-moat blocks all outbound traffic; Zero Trust trusts all internal subnets",
      "Castle-and-moat trusts traffic once inside the corporate LAN/VPN; Zero Trust authenticates and authorizes every connection regardless of network location",
    ],
    correctOptionIndex: 3,
  },
  "qr-fw-1": {
    options: [
      "A Stateful firewall tracks outbound TCP connections and only admits matching return packets, whereas a Stateless filter must statically open all inbound ephemeral ports (1024–65535)",
      "A Stateful firewall inspects only MAC addresses; a Stateless filter decrypts TLS payloads",
      "A Stateless filter blocks all outgoing SYN packets by default",
      "A Stateful firewall eliminates the need for rule ordering",
    ],
    correctOptionIndex: 0,
  },
  "qr-fw-2": {
    options: [
      "No—the most specific rule always overrides general rules",
      "No—DENY rules always take priority over ALLOW rules globally",
      "Yes—because firewalls evaluate rules top-down (first match wins)",
      "Yes—but only if UDP port 22 is also allowed",
    ],
    correctOptionIndex: 2,
  },
  "qr-ids-1": {
    options: [
      "Signature-based IDS drops packets inline before TCP completes",
      "Signature rules require a known byte pattern or IOC published after an attack is discovered",
      "Signature-based IDS cannot monitor encrypted Layer-2 frames",
      "Signature-based IDS only runs on Linux web servers",
    ],
    correctOptionIndex: 1,
  },
  "qr-ids-2": {
    options: [
      "All active TCP sessions immediately reset",
      "The core switch stops forwarding packets until rebooted",
      "External DNS resolution fails globally",
      "Production traffic keeps flowing unaffected",
    ],
    correctOptionIndex: 3,
  },
  "qr-ips-1": {
    options: [
      "An IDS sits out-of-band on a mirrored copy and only alerts; an IPS sits inline and actively drops malicious packets",
      "An IDS encrypts traffic; an IPS only captures packets for forensics",
      "An IPS sits out-of-band and alerts; an IDS sits inline and drops packets",
      "An IDS operates strictly at Layer 7; an IPS operates strictly at Layer 2",
    ],
    correctOptionIndex: 0,
  },
  "qr-ips-2": {
    options: [
      "An out-of-band passive NIDS sensor",
      "A static DNSSEC validating resolver",
      "An inline Intrusion Prevention System (IPS) configured for virtual patching",
      "A stateless egress-only packet filter",
    ],
    correctOptionIndex: 2,
  },
  "qr-vpn-1": {
    options: [
      "AH provides encryption and integrity; ESP provides integrity only",
      "ESP provides encryption (confidentiality) plus integrity/authentication; AH provides integrity/authentication ONLY with no encryption",
      "ESP works only at Layer 2; AH works only over HTTPS",
      "AH hides source and destination IP headers; ESP leaves payload plaintext",
    ],
    correctOptionIndex: 1,
  },
  "qr-vpn-2": {
    options: [
      "Transport Mode",
      "Bridge Mode",
      "Promiscuous Mode",
      "Tunnel Mode",
    ],
    correctOptionIndex: 3,
  },
  "qr-mal-1": {
    options: [
      "It runs directly in system RAM using legitimate OS tools like PowerShell or WMI without writing a malicious executable to disk",
      "It encrypts the BIOS firmware before the OS loads",
      "It operates strictly inside read-only CPU microcode registers",
      "It disables network cards so antivirus updates never download",
    ],
    correctOptionIndex: 0,
  },
  "qr-mal-2": {
    options: [
      "It stores its binaries inside standard browser cache folders",
      "It runs with standard guest-user permissions only",
      "It hooks OS system calls (e.g., getdents, NtQuerySystemInformation) so utilities like ls or Task Manager conceal its presence",
      "It refuses to persist across operating system reboots",
    ],
    correctOptionIndex: 2,
  },
  "qr-virus-1": {
    options: [
      "A virus is standalone and self-propagates; a worm needs a host file and user click",
      "A virus attaches to a host file/document and requires human execution to spread; a worm is standalone and self-propagates over networks without user interaction",
      "A virus steals passwords silently; a worm only displays advertisements",
      "A virus targets routers exclusively; a worm targets offline USB drives only",
    ],
    correctOptionIndex: 1,
  },
  "qr-virus-2": {
    options: [
      "Code signing prevents users from downloading executables over HTTP",
      "Code signing encrypts the executable so antivirus scanners cannot inspect it",
      "Code signing automatically patches buffer overflows in the OS kernel",
      "Appending viral bytes to a signed executable breaks its cryptographic signature, causing the OS loader to block execution",
    ],
    correctOptionIndex: 3,
  },
  "qr-worm-1": {
    options: [
      "Because worms scan networks and exploit listening services autonomously without waiting for humans to share or open files",
      "Because worms bypass all encryption automatically",
      "Because worms infect only CPU firmware rather than operating systems",
      "Because worms cannot be detected by firewalls or IDS sensors",
    ],
    correctOptionIndex: 0,
  },
  "qr-worm-2": {
    options: [
      "Blocking outbound TCP port 443 (HTTPS) to external sites",
      "Disabling inbound TCP port 53 (DNS) on the corporate router",
      "Blocking inbound peer-to-peer TCP port 445 (SMB) between workstations",
      "Allowing all ICMP echo requests across internal subnets",
    ],
    correctOptionIndex: 2,
  },
  "qr-troj-1": {
    options: [
      "Yes—Trojans autonomously scan LAN subnets like worms",
      "No—Trojans rely on deceiving the user into running them and do not self-replicate",
      "Yes—Trojans inject themselves into every executable on disk",
      "No—Trojans can only execute inside browser sandboxes",
    ],
    correctOptionIndex: 1,
  },
  "qr-troj-2": {
    options: [
      "It forces the corporate firewall to switch to stateless mode",
      "It embeds inbound packets inside ARP broadcast frames",
      "It replaces the ISP DNS server with a rogue resolver",
      "It initiates an outbound connection (e.g., HTTPS port 443) from inside the LAN to the attacker's C2 server",
    ],
    correctOptionIndex: 3,
  },
  "qr-rans-1": {
    options: [
      "Because encrypted files and deletions automatically sync to the cloud folder unless immutable version rollback is enforced",
      "Because cloud providers refuse to store files larger than 10 MB",
      "Because cloud sync tools disable local antivirus scanning",
      "Because ransomware encrypts only cloud servers, not local disks",
    ],
    correctOptionIndex: 0,
  },
  "qr-rans-2": {
    options: [
      "Encrypting the same drive twice using AES and RSA",
      "Attacking both a company and its ISP simultaneously",
      "Stealing sensitive data before encrypting disks, then threatening to leak it publicly even if the victim restores from backups",
      "Demanding ransom payment in two separate currencies",
    ],
    correctOptionIndex: 2,
  },
  "qr-spy-1": {
    options: [
      "Yes—TLS encrypts keystrokes before the operating system processes them",
      "No—a keylogger captures keystrokes on the endpoint before HTTPS encrypts them",
      "Yes—as long as HSTS is enabled on the target website",
      "No—HTTPS protects only downloaded images, never form inputs",
    ],
    correctOptionIndex: 1,
  },
  "qr-spy-2": {
    options: [
      "Availability",
      "Integrity",
      "Non-repudiation",
      "Confidentiality",
    ],
    correctOptionIndex: 3,
  },
  "qr-phish-1": {
    options: [
      "Spear phishing targets specific individuals or departments using tailored research; Whaling is spear phishing aimed at top executives (CEO/CFO)",
      "Spear phishing uses SMS only; Whaling uses phone calls exclusively",
      "Spear phishing sends mass untargeted emails; Whaling targets software developers only",
      "Spear phishing infects hardware routers; Whaling targets cloud storage buckets",
    ],
    correctOptionIndex: 0,
  },
  "qr-phish-2": {
    options: [
      "TLS, HSTS, and OCSP",
      "WPA3, RADIUS, and TACACS+",
      "SPF, DKIM, and DMARC",
      "DNSSEC, DoH, and DoT",
    ],
    correctOptionIndex: 2,
  },
  "qr-se-1": {
    options: [
      "Baiting uses fake authority over phone calls; Pretexting leaves infected USB drives",
      "Baiting relies on curiosity or greed (such as an enticing USB stick), whereas Pretexting uses an invented story/persona to persuade someone",
      "Baiting exploits software bugs; Pretexting exploits physical badge readers",
      "Baiting targets executives only; Pretexting sends spam to random users",
    ],
    correctOptionIndex: 1,
  },
  "qr-se-2": {
    options: [
      "Shoulder Surfing",
      "Dumpster Diving",
      "Watering Hole",
      "Piggybacking (Tailgating with consent)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sqli-1": {
    options: [
      "The database compiles the SQL query syntax before receiving parameters, treating bound inputs strictly as data values rather than SQL keywords",
      "Prepared statements encrypt query strings using RSA before execution",
      "Prepared statements strip all punctuation characters automatically",
      "Prepared statements run queries inside a client-side JavaScript sandbox",
    ],
    correctOptionIndex: 0,
  },
  "qr-sqli-2": {
    options: [
      "Regex filters automatically disable authentication checks",
      "Blacklist filtering misses alternate syntax and case/comment tricks; only parameterized queries separate code from data",
      "SQL databases ignore regex blocks on POST requests",
      "Parameter binding is defeated unless SELECT is also filtered out",
    ],
    correctOptionIndex: 1,
  },
  "qr-xss-1": {
    options: [
      "DOM-based XSS executes on the database server instead of the browser",
      "DOM-based XSS persists in server logs for all visitors automatically",
      "The vulnerability exists entirely in client-side JavaScript without the server echoing the payload",
      "DOM-based XSS only affects browsers without cookies enabled",
    ],
    correctOptionIndex: 2,
  },
  "qr-xss-2": {
    options: [
      "Yes—HttpOnly prevents all script tags from executing on the page",
      "Yes—HttpOnly forces browsers to HTML-encode DOM writes automatically",
      "No—HttpOnly removes CSRF protections on every POST endpoint",
      "No—HttpOnly blocks document.cookie access, but injected scripts can still make authenticated requests inside the victim's browser",
    ],
    correctOptionIndex: 3,
  },
  "qr-csrf-1": {
    options: [
      "No—browsers still automatically attach HttpOnly cookies to cross-origin requests",
      "Yes—HttpOnly strips cookies from every cross-site form submission",
      "Yes—HttpOnly enforces SameSite=Strict behavior across all browsers",
      "No—HttpOnly blocks only same-origin JavaScript requests",
    ],
    correctOptionIndex: 0,
  },
  "qr-csrf-2": {
    options: [
      "Yes—CSRF allows reading any JSON API response cross-origin",
      "No—CSRF is a blind write/action attack; Same-Origin Policy blocks the attacker site from reading the response",
      "Yes—unless the session cookie is marked Secure",
      "No—CSRF works only on unauthenticated GET endpoints",
    ],
    correctOptionIndex: 1,
  },
  "qr-dos-1": {
    options: [
      "The server drops all incoming TCP traffic from unknown countries",
      "The server requires a full TLS handshake before accepting SYN packets",
      "The server avoids allocating half-open connection memory on SYN, encoding metadata in the SYN-ACK sequence number until a valid ACK returns",
      "The server replies with ICMP errors to reset the attacker's NIC",
    ],
    correctOptionIndex: 2,
  },
  "qr-dos-2": {
    options: [
      "It saturates the ISP uplink with gigabits of malformed UDP packets",
      "It floods the DNS resolver with oversized recursive queries",
      "It triggers infinite database join loops via malformed JSON",
      "It opens hundreds of HTTP connections and sends partial headers slowly so worker threads stay occupied",
    ],
    correctOptionIndex: 3,
  },
  "qr-ddos-1": {
    options: [
      "UDP is connectionless (no 3-way handshake), allowing spoofed source IPs so large replies are redirected to the victim",
      "UDP packets bypass all Layer-3 routers without TTL checks",
      "TCP strictly caps packet sizes at 64 bytes",
      "UDP encrypts headers so ISPs cannot block amplification traffic",
    ],
    correctOptionIndex: 0,
  },
  "qr-ddos-2": {
    options: [
      "The firewall cannot filter encrypted HTTPS packets",
      "The 120 Gbps flood saturates the upstream ISP link before packets ever reach the local firewall",
      "Local firewalls inspect outbound traffic only",
      "A 10 Gbps firewall automatically forwards excess traffic unprotected",
    ],
    correctOptionIndex: 1,
  },
  "qr-mitm-1": {
    options: [
      "It encrypts DNS queries over UDP port 853",
      "It pins the CA root certificate inside the browser cookie jar",
      "It forces the browser to upgrade requests to HTTPS before leaving the device and forbids bypassing invalid certificate warnings",
      "It replaces TLS handshakes with symmetric pre-shared keys",
    ],
    correctOptionIndex: 2,
  },
  "qr-mitm-2": {
    options: [
      "Spanning Tree PortFast",
      "VLAN Trunking Protocol (VTP)",
      "802.1X Guest Captive Portal",
      "Dynamic ARP Inspection (DAI) paired with DHCP Snooping",
    ],
    correctOptionIndex: 3,
  },
  "qr-dns-1": {
    options: [
      "DNSSEC cryptographically signs DNS records for Integrity/Authenticity (still plaintext); DoH encrypts DNS queries over HTTPS for Confidentiality/Privacy",
      "DNSSEC encrypts queries over port 443; DoH signs records in plaintext",
      "DNSSEC blocks all UDP traffic; DoH replaces zone files with certificates",
      "DNSSEC hides domain names from resolvers; DoH protects against server downtime",
    ],
    correctOptionIndex: 0,
  },
  "qr-dns-2": {
    options: [
      "Port 443",
      "Port 853",
      "Port 53",
      "Port 636",
    ],
    correctOptionIndex: 1,
  },
  "qr-sess-1": {
    options: [
      "Reusing expired JWTs; prevented by setting HttpOnly on cookies",
      "Guessing sequential IDs; prevented by switching to HTTP Basic Auth",
      "Setting a known session ID before login and waiting for authentication; prevented by rotating/regenerating a new session ID on login",
      "Stealing cookies via ARP spoofing; prevented by lowering DNS TTL",
    ],
    correctOptionIndex: 2,
  },
  "qr-sess-2": {
    options: [
      "Prevent client-side JavaScript from reading document.cookie",
      "Stop the browser from sending the cookie on cross-site POST requests",
      "Encrypt the cookie payload using the user's password hash",
      "Transmit the cookie exclusively over encrypted HTTPS connections, never plaintext HTTP",
    ],
    correctOptionIndex: 3,
  },
  "qr-va-1": {
    options: [
      "Credentialed scans inspect local packages, patches, and configs directly, sharply reducing false positives and missed local flaws",
      "Credentialed scans automatically patch vulnerable libraries in production",
      "Unauthenticated scans cannot detect open TCP ports",
      "Credentialed scans avoid generating any network traffic on the host",
    ],
    correctOptionIndex: 0,
  },
  "qr-va-2": {
    options: [
      "Yes—VA actively steals sample records to confirm severity",
      "No—VA stops at safe identification and prioritization; active exploitation belongs to Penetration Testing",
      "Yes—whenever the target runs an outdated web server",
      "No—VA only reviews written HR policies without scanning hosts",
    ],
    correctOptionIndex: 1,
  },
  "qr-pentest-1": {
    options: [
      "Black-Box gives full source code; White-Box gives zero info; Gray-Box gives physical access only",
      "Black-Box audits compliance only; White-Box tests DDoS; Gray-Box uses automated scanners only",
      "Black-Box gives zero internal info; White-Box gives full source code/architecture; Gray-Box gives partial info (such as a standard user account)",
      "Black-Box tests internal LANs; White-Box tests external DNS; Gray-Box tests vendor contracts",
    ],
    correctOptionIndex: 2,
  },
  "qr-pentest-2": {
    options: [
      "Drafting legal compliance frameworks for payment processors",
      "Managing physical badge access and CCTV cameras",
      "Replacing automated vulnerability scanners with manual code audits",
      "Facilitating direct collaboration between Red Team attackers and Blue Team defenders to rapidly close detection gaps",
    ],
    correctOptionIndex: 3,
  },
  "qr-aud-1": {
    options: [
      "A Security Audit checks compliance of configs, logs, and policies against a formal standard; a Penetration Test actively attempts to exploit weaknesses",
      "A Security Audit exploits zero-days; a Penetration Test reviews HR handbooks",
      "A Security Audit runs only after a breach; a Penetration Test runs only before launch",
      "A Security Audit encrypts backups; a Penetration Test verifies disaster recovery RTO",
    ],
    correctOptionIndex: 0,
  },
  "qr-aud-2": {
    options: [
      "Type I covers physical security; Type II covers cloud IAM only",
      "Type I evaluates control design at one point in time; Type II proves controls operated effectively over an audit window (e.g., 6–12 months)",
      "Type I is mandatory for credit cards; Type II replaces GDPR",
      "Type I uses external auditors; Type II is strictly self-attested",
    ],
    correctOptionIndex: 1,
  },
  "qr-ir-1": {
    options: [
      "Immediately delete all affected folders and reboot in safe mode",
      "Disable the SIEM collector so disk I/O speeds up",
      "Network-isolate the server first (unplug Ethernet / EDR isolate) while capturing RAM if feasible",
      "Pull the power plug immediately so no volatile memory remains",
    ],
    correctOptionIndex: 2,
  },
  "qr-ir-2": {
    options: [
      "Identify, Protect, Detect, Respond",
      "Plan, Do, Check, Act",
      "Reconnaissance, Scanning, Gaining Access, Clearing Tracks",
      "Preparation; Detection & Analysis; Containment, Eradication & Recovery; Post-Incident Activity",
    ],
    correctOptionIndex: 3,
  },
  "qr-sec-dr-1": {
    options: [
      "RPO is max tolerable data loss (e.g., hourly backups = up to 1 hr lost); RTO is max tolerable downtime (e.g., restored within 2 hrs)",
      "RPO is max tolerable downtime; RTO is max tolerable data loss",
      "RPO measures network bandwidth; RTO measures disk encryption speed",
      "RPO defines password rotation frequency; RTO defines firewall rule TTL",
    ],
    correctOptionIndex: 0,
  },
  "qr-sec-dr-2": {
    options: [
      "Only Sunday's Full backup and Thursday's Incremental backup",
      "Sunday's Full backup PLUS Monday, Tuesday, Wednesday, and Thursday Incremental backups in order",
      "Only Thursday's Incremental backup",
      "Monday through Thursday Incremental backups without Sunday's Full backup",
    ],
    correctOptionIndex: 1,
  },
  "qr-std-1": {
    options: [
      "HIPAA governs credit cardholder data; ISO 27001 governs EU personal data privacy",
      "SOC 2 governs credit cardholder data; NIST CSF governs EU personal data privacy",
      "PCI-DSS governs credit cardholder data; GDPR governs EU personal data privacy",
      "GDPR governs credit cardholder data; PCI-DSS governs EU personal data privacy",
    ],
    correctOptionIndex: 2,
  },
  "qr-std-2": {
    options: [
      "Identify, Protect, Detect, Respond, Recover, Audit",
      "Plan, Identify, Secure, Monitor, Remediate, Review",
      "Assess, Harden, Encrypt, Alert, Isolate, Report",
      "Govern, Identify, Protect, Detect, Respond, Recover",
    ],
    correctOptionIndex: 3,
  },
};
