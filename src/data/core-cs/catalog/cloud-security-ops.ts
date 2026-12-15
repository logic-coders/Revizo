import { CoreCSTopic } from "@/types/core-cs";

export const CLOUD_SECURITY_OPS_TOPICS: CoreCSTopic[] = [
  {
    id: "cloud-t-security-iam",
    title: "7. IAM, Cloud Security & Key Management",
    moduleId: "cloud-mod-sec-ops",
    moduleTitle: "Module 3 · Security, Reliability, DevOps & Multi-Cloud",
    summary:
      "Identity and Access Management (IAM), least privilege, network firewalls (Security Groups vs NACLs), the Shared Responsibility Model, cloud encryption (at rest and in transit), KMS envelope encryption, and Secrets Manager.",
    concepts: [
      {
        id: "cloud-iam-security",
        title: "IAM, Least Privilege, Security Groups vs NACLs & Shared Responsibility Model",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Identity & Network Security",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Identity and Access Management (IAM) controls who (authentication) can do what (authorization) to which cloud resources. Combined with network firewalls (Security Groups and NACLs) and the Shared Responsibility Model, IAM forms the security foundation of every cloud architecture.",
        whyItExists:
          "In a traditional data center, physical walls and corporate networks protected servers. In the cloud, APIs are reachable from anywhere on the internet, so every API call and network packet must be verified by identity and explicit firewall rules—and teams must know which security tasks belong to the cloud provider versus the customer.",
        howItWorks:
          "1. Shared Responsibility Model: The cloud provider secures the physical data centers, hardware, hypervisor, and managed service infrastructure ('security OF the cloud'). The customer secures their data, IAM policies, OS patches (on VMs), firewall rules, and application code ('security IN the cloud').\n2. Authentication & Principals: A human user, workload role, or service account proves its identity (via passwords + MFA, OIDC tokens, or temporary STS credentials) rather than using long-lived static root keys.\n3. Policy Evaluation (Explicit Deny Wins): When a principal calls an API, IAM checks all attached policies. Default is implicit deny; an explicit Allow grants access, unless any policy contains an Explicit Deny, which always overrides Allow.\n4. Least Privilege & Roles: Instead of giving permanent admin keys to a VM or container, attach a temporary IAM Role (AWS), Managed Identity (Azure), or Service Account (GCP) with only the exact actions and resource ARNs needed.\n5. Network Perimeter (Security Groups vs NACLs): Security Groups act as stateful, instance-level virtual firewalls (only Allow rules; return traffic is automatically permitted). Network ACLs (NACLs) act as stateless, subnet-level firewalls (Allow and Deny rules evaluated in rule-number order; both inbound and outbound rules must be configured).",
        keyDetails: [
          "Explicit Deny always overrides any Allow in AWS IAM, Azure RBAC Deny Assignments, and GCP IAM Deny Policies.",
          "Prefer temporary credentials (IAM Roles / OIDC / Workload Identity) over static access keys; never use the cloud root account for daily operations.",
          "Security Groups are stateful (allow inbound HTTPS 443 -> outbound response is auto-allowed) and support Allow rules only.",
          "NACLs are stateless (you must explicitly allow both inbound request ports and outbound ephemeral ports 1024-65535) and support explicit Deny rules to block malicious IPs.",
          "Responsibility shifts by service model: in IaaS (EC2), you patch the OS; in PaaS/Serverless (RDS, Lambda), the provider patches the OS while you manage data access and IAM."
        ],
        workedExample: {
          title: "Locking Down a Three-Tier Web App with IAM Roles and Security Groups",
          scenario:
            "A web application runs on EC2/GCE instances in a private subnet behind an Application Load Balancer (ALB) and reads/writes objects in an S3/Cloud Storage bucket.",
          expectedOutcome:
            "1. The ALB Security Group allows inbound TCP 443 from 0.0.0.0/0. 2. The App Server Security Group allows inbound TCP 8080 ONLY from the ALB Security Group ID (not from the internet). 3. The App Server uses an attached IAM Role allowing `s3:GetObject` and `s3:PutObject` ONLY on `arn:aws:s3:::prod-app-uploads/*`, with zero static API keys stored on disk."
        },
        visual: {
          title: "IAM Policy Evaluation & Network Firewall Layers",
          caption: "Requests pass through stateless subnet NACLs, stateful Security Groups, and IAM policy evaluation.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "client",
                title: "Caller / Principal",
                subtitle: "User or Workload Role",
                items: ["Short-lived STS token", "MFA / OIDC verified"],
                tone: "neutral"
              },
              {
                id: "nacl",
                title: "Subnet NACL",
                subtitle: "Stateless Firewall",
                items: ["Evaluates rule # order", "Supports Explicit Deny"],
                tone: "warn"
              },
              {
                id: "sg",
                title: "Security Group",
                subtitle: "Stateful Instance Firewall",
                items: ["Allow rules only", "Auto-allows return traffic"],
                tone: "accent"
              },
              {
                id: "iam",
                title: "IAM Policy Engine",
                subtitle: "API Authorization",
                items: ["Implicit Deny default", "Explicit Deny > Allow"],
                tone: "success"
              }
            ],
            links: [
              { from: "client", to: "nacl", label: "Packet enters subnet" },
              { from: "nacl", to: "sg", label: "Allowed by NACL" },
              { from: "sg", to: "iam", label: "API call authenticated" }
            ]
          },
          components: [
            { label: "Subnet NACL", desc: "First network gate at the subnet boundary; stateless, requires inbound + outbound rules." },
            { label: "Security Group", desc: "Instance/ENI-level stateful firewall; references other Security Group IDs cleanly." },
            { label: "IAM Policy Engine", desc: "Evaluates identity, resource, and condition policies before executing any cloud API." }
          ],
          walkthroughSteps: [
            "Packet arrives at the VPC subnet boundary; NACL checks numbered rules from lowest to highest.",
            "If NACL allows, the instance's Security Group checks if the source IP/SG and port are permitted.",
            "When the app calls a cloud API (e.g., S3 PutObject), IAM checks for Explicit Deny, then Explicit Allow.",
            "Return network traffic bypasses Security Group outbound checks (stateful) but must match NACL outbound rules (stateless)."
          ]
        },
        comparisonTable: {
          title: "Security Groups vs Network ACLs (and Multi-Cloud Equivalents)",
          headers: ["Feature", "Security Group (AWS) / NSG (Azure) / VPC Firewall (GCP)", "Network ACL (NACL)"],
          rows: [
            ["Scope / Level", "Instance / Network Interface (ENI) or Tag", "Entire Subnet boundary"],
            ["Statefulness", "Stateful (return traffic automatically allowed)", "Stateless (inbound & outbound rules required)"],
            ["Rule Types", "Allow rules only (GCP firewall supports Deny too)", "Both Allow and Explicit Deny rules"],
            ["Evaluation Order", "All rules evaluated together before deciding", "Evaluated strictly in ascending rule number order"],
            ["Primary Use Case", "Micro-segmentation between tiers (ALB -> App -> DB)", "Blocking known bad IP ranges at subnet edge"]
          ]
        },
        examples: [
          {
            title: "Least-Privilege AWS IAM Policy (JSON) for Read-Only Bucket Access",
            description: "Grants `s3:GetObject` and `s3:ListBucket` only on one specific bucket, plus an explicit deny if TLS is not used.",
            language: "text",
            code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowReadSingleBucket",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::prod-reports-bucket",
        "arn:aws:s3:::prod-reports-bucket/*"
      ]
    },
    {
      "Sid": "DenyInsecureTransport",
      "Effect": "Deny",
      "Action": "s3:*",
      "Resource": "*",
      "Condition": {
        "Bool": { "aws:SecureTransport": "false" }
      }
    }
  ]
}`
          },
          {
            title: "Azure RBAC & GCP IAM CLI Equivalents",
            description: "Assigning least-privilege storage read roles to a service identity in Azure and GCP.",
            language: "bash",
            code: `# Azure: Assign Storage Blob Data Reader to a Managed Identity at bucket/container scope
az role assignment create \\
  --assignee "<managed-identity-principal-id>" \\
  --role "Storage Blob Data Reader" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/prod-rg/providers/Microsoft.Storage/storageAccounts/prodreports"

# GCP: Bind roles/storage.objectViewer to a Service Account on a specific bucket
gcloud storage buckets add-iam-policy-binding gs://prod-reports-bucket \\
  --member="serviceAccount:app-reader@my-proj.iam.gserviceaccount.com" \\
  --role="roles/storage.objectViewer"`
          }
        ],
        prosCons: {
          advantages: [
            "Zero static secrets on servers when using IAM Roles / Managed Identities / Service Accounts",
            "Granular condition-based access (enforce MFA, source VPC, or TLS-only)",
            "Clear separation of duties under the Shared Responsibility Model"
          ],
          disadvantages: [
            "Overly complex IAM policies can become hard to audit ('permission sprawl')",
            "Stateless NACLs easily break apps if ephemeral return ports (1024-65535) are forgotten",
            "Misconfigured wildcard (`*`) policies remain a top cause of cloud data breaches"
          ],
          useCases: [
            "Isolating database subnets so only application Security Groups can connect on port 5432",
            "Granting CI/CD pipelines temporary OIDC deploy roles without storing long-lived keys",
            "Blocking abusive external IP blocks at the VPC subnet boundary with NACL Deny rules"
          ]
        },
        examPoints: [
          "IAM evaluation order: Explicit Deny always wins > Explicit Allow > Implicit Deny (default).",
          "Security Groups are stateful and Allow-only; NACLs are stateless and evaluate numbered Allow/Deny rules in order.",
          "In IaaS, the customer patches the guest OS and configures firewalls; in SaaS, the provider manages almost everything except user access and data classification.",
          "Cross-cloud mapping: AWS IAM Roles = Azure Managed Identities = GCP Service Accounts."
        ],
        relatedConceptIds: ["cloud-encryption-kms", "cloud-vpc-networking", "cloud-migration-governance"],
        quickRevision: [
          {
            id: "cloud-iam-q1",
            type: "Conceptual",
            question: "An IAM user belongs to a group that has `Allow s3:*`, and also has an inline policy with `Deny s3:DeleteBucket`. Can the user delete a bucket?",
            answer: "No. In cloud IAM, an Explicit Deny always overrides any Allow.",
            explanation:
              "Even though the group grants full S3 permissions, the policy engine checks all applicable policies and stops immediately if any statement explicitly denies the requested action."
          },
          {
            id: "cloud-iam-q2",
            type: "Comparison",
            question: "Why can you allow only inbound port 443 in a Security Group and still receive responses, whereas a NACL requires an outbound rule too?",
            answer: "Security Groups are stateful (they track connection state and auto-allow return traffic), while NACLs are stateless.",
            explanation:
              "Because NACLs do not remember active connections, every outbound response packet (typically sent to an ephemeral client port 1024-65535) must be explicitly permitted by an outbound NACL rule."
          },
          {
            id: "cloud-iam-q3",
            type: "Scenario",
            question: "Under the Shared Responsibility Model, who is responsible for patching the Linux kernel on an AWS EC2 instance vs an Amazon RDS database?",
            answer: "For EC2 (IaaS), the customer patches the OS kernel; for RDS (managed PaaS), AWS patches the OS and database engine.",
            explanation:
              "As you move from IaaS to PaaS/SaaS, the cloud provider takes on more operational security tasks, while the customer remains responsible for data, IAM, and configuration."
          }
        ]
      },
      {
        id: "cloud-encryption-kms",
        title: "Cloud Encryption (At Rest & In Transit), KMS, Envelope Encryption & Secrets Manager",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Cryptography & Key Management",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Cloud encryption protects data both at rest (stored on disks, buckets, and databases using AES-256) and in transit (moving across networks using TLS 1.2/1.3). Key Management Services (KMS) generate and control the master keys, while Secrets Manager securely stores, rotates, and injects runtime credentials.",
        whyItExists:
          "Hardcoding database passwords in source code or encrypting gigabytes of data directly with a remote KMS API is slow and insecure. Cloud KMS solves key custody and auditing, envelope encryption solves performance for large payloads, and Secrets Manager eliminates static credentials.",
        howItWorks:
          "1. Encryption in Transit: Clients and services communicate over TLS (HTTPS), encrypting packets on the wire and verifying server identity via X.509 certificates (managed by AWS ACM, Azure Key Vault Certificates, or GCP Certificate Manager).\n2. Encryption at Rest: Storage services (S3, EBS, RDS, Azure Storage, GCS) encrypt blocks/objects with AES-256 before writing to physical media.\n3. Envelope Encryption (DEK + KEK): Instead of sending a 5 GB file over the network to KMS, the app asks KMS for a plaintext Data Encryption Key (DEK) and an encrypted copy of that DEK (wrapped by a KMS Key Encryption Key, or KEK). The app encrypts the 5 GB file locally with the plaintext DEK, discards the plaintext DEK from memory, and stores the encrypted DEK alongside the ciphertext.\n4. Decryption Flow: To read the file, the app sends the small encrypted DEK to KMS; if IAM permits, KMS decrypts and returns the plaintext DEK so the app can decrypt the file locally.\n5. Secrets Management: Services like AWS Secrets Manager, Azure Key Vault, and GCP Secret Manager store DB passwords and API keys encrypted via KMS, audit every read, and automatically rotate credentials on a schedule.",
        keyDetails: [
          "Envelope encryption keeps large data local while keeping the master Key Encryption Key (KEK) inside Hardware Security Modules (HSMs) in KMS.",
          "KMS key types: Provider-managed keys (zero config, shared rotation) vs Customer-Managed Keys (CMKs — you control key policies, rotation schedule, and cross-account sharing).",
          "Parameter Store / ConfigMap vs Secrets Manager: Parameter stores hold non-sensitive config or basic encrypted strings; Secrets Manager adds automatic secret rotation (e.g., rotating RDS passwords every 30 days).",
          "Every KMS `Encrypt`, `Decrypt`, and `GenerateDataKey` call is logged in CloudTrail/Audit Logs for compliance."
        ],
        workedExample: {
          title: "Encrypting a 2 GB Database Backup with Envelope Encryption",
          scenario:
            "A backup service needs to encrypt a 2 GB snapshot before uploading to object storage, while ensuring only the `backup-restore` IAM role can ever decrypt it.",
          expectedOutcome:
            "The service calls `kms:GenerateDataKey` once (receiving a 256-bit plaintext DEK and an encrypted DEK). It encrypts all 2 GB locally in milliseconds using AES-256-GCM, wipes the plaintext DEK from RAM, and uploads `[encrypted_DEK + ciphertext]`. Only principals with `kms:Decrypt` permission on that CMK can unwrap the DEK later."
        },
        visual: {
          title: "Envelope Encryption Workflow (KEK + DEK)",
          caption: "KMS never sees the 2 GB payload; it only generates and unwraps the tiny Data Encryption Key.",
          spec: {
            kind: "sequence",
            actors: ["Application", "Cloud KMS (KEK)", "Object Storage"],
            messages: [
              { step: 1, from: 0, to: 1, label: "GenerateDataKey(KeyId)", note: "IAM check", tone: "accent" },
              { step: 2, from: 1, to: 0, label: "Plaintext DEK + Encrypted DEK", note: "256-bit key", tone: "success" },
              { step: 3, from: 0, to: 0, label: "AES-256 encrypt 2 GB locally", note: "Wipe plaintext DEK", tone: "neutral" },
              { step: 4, from: 0, to: 2, label: "Store Ciphertext + Encrypted DEK", note: "Safe at rest", tone: "success" },
              { step: 5, from: 0, to: 1, label: "Decrypt(Encrypted DEK)", note: "On read", tone: "warn" }
            ]
          },
          components: [
            { label: "Cloud KMS (KEK)", desc: "Holds the master Key Encryption Key inside FIPS 140-2/3 HSMs; never leaves KMS." },
            { label: "Plaintext DEK", desc: "Used briefly in application memory for fast local AES-256 encryption." },
            { label: "Encrypted DEK", desc: "Stored right next to the ciphertext in S3/Blob/GCS metadata." }
          ],
          walkthroughSteps: [
            "App requests a fresh Data Encryption Key (DEK) from KMS.",
            "KMS returns both the plaintext DEK and the DEK encrypted under the master KEK.",
            "App encrypts the large payload locally with the plaintext DEK, then erases the plaintext DEK from memory.",
            "App uploads the encrypted payload together with the encrypted DEK; later reads call `kms:Decrypt` on the small encrypted DEK."
          ]
        },
        comparisonTable: {
          title: "KMS & Secrets Management Across AWS, Azure, and GCP",
          headers: ["Capability", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Key Management (KMS)", "AWS KMS (CMKs & CloudHSM)", "Azure Key Vault (Keys & Managed HSM)", "Cloud KMS & Cloud HSM"],
            ["Secrets & Rotation", "AWS Secrets Manager", "Azure Key Vault (Secrets)", "GCP Secret Manager"],
            ["TLS Certificate Manager", "AWS Certificate Manager (ACM)", "Azure Key Vault / App Service Certs", "Certificate Manager"],
            ["Default Storage Encryption", "SSE-S3 / SSE-KMS (AES-256)", "Storage Service Encryption (AES-256)", "Default Google-managed or CMEK"]
          ]
        },
        examples: [
          {
            title: "Envelope Encryption & Secret Fetch via AWS CLI",
            description: "Generate a data key with KMS and retrieve a rotating database password from Secrets Manager.",
            language: "bash",
            code: `# 1. Generate a 256-bit Data Encryption Key (DEK) using a Customer-Managed Key
aws kms generate-data-key \\
  --key-id alias/prod-data-key \\
  --key-spec AES_256

# 2. Fetch a database secret at runtime (instead of hardcoding in .env)
aws secretsmanager get-secret-value \\
  --secret-id prod/payments/postgres \\
  --query SecretString \\
  --output text`
          }
        ],
        prosCons: {
          advantages: [
            "Master keys (KEKs) never leave FIPS-validated HSMs",
            "Envelope encryption avoids sending gigabytes of data over the network to KMS",
            "Secrets Manager eliminates hardcoded credentials and automates password rotation"
          ],
          disadvantages: [
            "KMS API calls have per-request charges and rate limits if you forget to cache DEKs",
            "Accidentally deleting a Customer-Managed Key (CMK) permanently renders all encrypted backups unreadable",
            "Cross-region disaster recovery requires multi-region keys or re-encrypting DEKs"
          ],
          useCases: [
            "Meeting PCI-DSS, HIPAA, or GDPR encryption requirements with customer-controlled key policies",
            "Encrypting S3 buckets, EBS volumes, and RDS databases with audit trails on every decryption",
            "Rotating production database credentials every 30 days with zero application downtime"
          ]
        },
        examPoints: [
          "KMS direct encryption has a 4 KB payload limit in AWS; anything larger uses Envelope Encryption (`GenerateDataKey`).",
          "Encryption at rest = AES-256; encryption in transit = TLS 1.2/1.3.",
          "Deleting a KMS CMK has a mandatory waiting period (7-30 days) because key destruction is irreversible.",
          "Use Secrets Manager (not plain environment variables) for credentials that need audit logs and automatic rotation."
        ],
        relatedConceptIds: ["cloud-iam-security", "cloud-storage-services", "cloud-databases", "cloud-migration-governance"],
        quickRevision: [
          {
            id: "cloud-kms-q1",
            type: "Conceptual",
            question: "Why does cloud encryption use Envelope Encryption instead of sending every file directly to KMS?",
            answer: "Sending large files to KMS over the network is slow and hits API size limits (e.g., 4 KB). Envelope encryption encrypts data locally with a fast DEK and only asks KMS to protect the tiny DEK.",
            explanation:
              "A DEK is only 32 bytes (256 bits). Wrapping/unwrapping 32 bytes over HTTPS takes milliseconds and keeps the master KEK safely inside KMS."
          },
          {
            id: "cloud-kms-q2",
            type: "Comparison",
            question: "What is the key difference between a Provider-Managed Key and a Customer-Managed Key (CMK)?",
            answer: "With a CMK, you control the key policy, rotation schedule, disable/revoke actions, and cross-account access; provider-managed keys are fully automatic with limited control.",
            explanation:
              "Regulated workloads often require CMKs so the customer can prove key ownership and immediately revoke access by disabling the key."
          }
        ]
      }
    ]
  },
  {
    id: "cloud-t-reliability-obs",
    title: "8. High Availability, Backup, DR & Observability",
    moduleId: "cloud-mod-sec-ops",
    moduleTitle: "Module 3 · Security, Reliability, DevOps & Multi-Cloud",
    summary:
      "Designing resilient cloud systems with High Availability, Fault Tolerance, Multi-AZ vs Multi-Region architectures, SLAs, Backup/Disaster Recovery (RPO, RTO, Pilot Light, Warm Standby, Active-Active), and full-stack observability (metrics, audit logs, distributed tracing).",
    concepts: [
      {
        id: "cloud-ha-fault-tolerance",
        title: "High Availability, Fault Tolerance, Multi-AZ vs Multi-Region & SLAs",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Resilient Architecture",
        syllabusTags: ["Cloud Computing"],
        definition:
          "High Availability (HA) means a system stays operational with minimal downtime (e.g., 99.99%) by recovering quickly from failures. Fault Tolerance goes further: the system continues operating with zero interruption even when a component fails.",
        whyItExists:
          "Individual servers, disks, and even entire data centers fail due to power outages, hardware faults, or network cuts. Cloud architectures eliminate single points of failure (SPOFs) by spreading workloads across isolated Availability Zones (AZs) and Regions.",
        howItWorks:
          "1. Regions & Availability Zones (AZs): A Region is a geographic area (e.g., `us-east-1`). Each Region contains 3+ isolated Availability Zones—separate physical buildings with independent power, cooling, and networking connected by ultra-low-latency fiber (< 2 ms).\n2. Multi-AZ (High Availability): Deploy load balancers, stateless app servers (Auto Scaling Groups), and a synchronous standby database across 2 or 3 AZs. If AZ-1 loses power, the load balancer stops routing to AZ-1 within seconds and the DB fails over to AZ-2.\n3. Multi-Region (Global Resilience & Low Latency): Replicate data and compute across distant Regions (e.g., Virginia + Frankfurt). Protects against rare region-wide outages and serves global users from the nearest region via DNS routing (Route 53 / Traffic Manager / Cloud DNS).\n4. Composite SLAs: Availability is measured in 'nines' (99.9% = ~8.76 hours downtime/year; 99.99% = ~52.6 minutes/year). When components depend on each other in series, their SLAs multiply: $99.9\\% \\times 99.9\\% = 99.8\\%$. Placing redundant components in parallel increases SLA: $1 - (1 - 0.99)^2 = 99.99\\%$.",
        keyDetails: [
          "Multi-AZ protects against data center/rack failures with synchronous replication and near-zero latency impact.",
          "Multi-Region protects against regional disasters and improves global latency, but requires asynchronous replication and careful handling of eventual consistency.",
          "Serial dependencies reduce overall SLA (multiply probabilities); parallel redundancy across AZs increases SLA.",
          "99.9% ('three nines') = 43.8 min/month downtime; 99.99% ('four nines') = 4.38 min/month; 99.999% ('five nines') = 26 sec/month."
        ],
        workedExample: {
          title: "Calculating Composite SLA for a Multi-Tier App",
          scenario:
            "An API uses a Load Balancer (99.99% SLA), a single-AZ Compute VM (99.9% SLA), and a Managed Database (99.95% SLA) in series.",
          expectedOutcome:
            "With a single VM, composite SLA $= 0.9999 \\times 0.999 \\times 0.9995 = 99.84\\%$ (~14 hours downtime/year). By deploying 2 VMs in parallel across 2 AZs, the compute tier becomes $1 - (1 - 0.999)^2 = 99.9999\\%$, lifting the overall SLA to ~99.94%."
        },
        visual: {
          title: "Multi-AZ High Availability Architecture",
          caption: "Traffic is distributed across two independent Availability Zones with synchronous database failover.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "alb",
                title: "Load Balancer",
                subtitle: "Cross-AZ Routing",
                items: ["Health checks /health", "Drops unhealthy AZ"],
                tone: "accent"
              },
              {
                id: "az1",
                title: "Availability Zone A",
                subtitle: "Active Tier",
                items: ["App Instances (Auto Scale)", "Primary DB (Read/Write)"],
                tone: "success"
              },
              {
                id: "az2",
                title: "Availability Zone B",
                subtitle: "Redundant Tier",
                items: ["App Instances (Auto Scale)", "Sync Standby DB"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "alb", to: "az1", label: "50% traffic" },
              { from: "alb", to: "az2", label: "50% traffic" },
              { from: "az1", to: "az2", label: "Sync DB replication", bidirectional: true }
            ]
          },
          components: [
            { label: "Load Balancer", desc: "Managed multi-AZ entry point that routes around failed instances automatically." },
            { label: "Availability Zone A/B", desc: "Physically separated data centers within the same cloud region." },
            { label: "Sync Standby DB", desc: "Receives synchronous writes from Primary so failover loses zero committed data." }
          ],
          walkthroughSteps: [
            "Load Balancer health-checks app instances across AZ-A and AZ-B every few seconds.",
            "Every database write in AZ-A is synchronously replicated to the standby in AZ-B before acknowledging.",
            "If AZ-A goes down, the Load Balancer routes 100% of traffic to AZ-B and DNS flips the DB endpoint to the promoted standby in ~60 seconds."
          ]
        },
        comparisonTable: {
          title: "High Availability vs Fault Tolerance & Multi-AZ vs Multi-Region",
          headers: ["Dimension", "Multi-AZ (High Availability)", "Multi-Region (Global / Fault-Resilient)"],
          rows: [
            ["Failure Scope Covered", "Server, rack, power, or single data center outage", "Entire geographic region outage (hurricane, grid failure)"],
            ["Replication Mode", "Synchronous (low latency < 2 ms)", "Asynchronous (cross-continent latency 50-150 ms)"],
            ["Cost & Complexity", "Moderate (2x compute/DB, minimal cross-AZ fees)", "High (duplicate stacks, cross-region data transfer fees)"],
            ["Data Consistency", "Strong consistency possible", "Eventual consistency; risk of replication lag"],
            ["Provider Examples", "AWS Multi-AZ RDS, Azure Zone-Redundant, GCP Regional MIG", "AWS DynamoDB Global Tables, Azure Cosmos DB, GCP Spanner"]
          ]
        },
        examples: [
          {
            title: "Deploying a Multi-AZ Managed Postgres Database (AWS & GCP)",
            description: "Enabling synchronous Multi-AZ / Regional high availability via CLI.",
            language: "bash",
            code: `# AWS RDS: Create a Multi-AZ PostgreSQL instance (auto-failover across 2 AZs)
aws rds create-db-instance \\
  --db-instance-identifier prod-orders-db \\
  --db-instance-class db.m6i.large \\
  --engine postgres \\
  --multi-az \\
  --allocated-storage 100

# GCP Cloud SQL: Create a Regional High-Availability PostgreSQL instance
gcloud sql instances create prod-orders-db \\
  --database-version=POSTGRES_15 \\
  --tier=db-custom-2-8192 \\
  --region=us-central1 \\
  --availability-type=REGIONAL`
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates single points of failure across compute, load balancing, and databases",
            "Multi-AZ failover is automated with zero or minimal manual intervention",
            "Multi-Region improves user latency worldwide and satisfies strict data residency/DR rules"
          ],
          disadvantages: [
            "Higher infrastructure and cross-AZ / cross-region data transfer costs",
            "Multi-Region active-active writes introduce distributed conflict resolution complexity",
            "Misconfigured health checks can trigger unnecessary failovers ('flapping')"
          ],
          useCases: [
            "E-commerce checkout APIs requiring 99.99% uptime across AZs",
            "Global SaaS platforms serving North America, Europe, and Asia from local regions",
            "Financial ledgers that cannot tolerate single-data-center outages"
          ]
        },
        examPoints: [
          "High Availability = minimal downtime on failure; Fault Tolerance = zero downtime (seamless continuation).",
          "Composite SLA of serial components is the product of their individual SLAs; parallel components dramatically improve SLA.",
          "Multi-AZ uses synchronous replication (zero data loss); Multi-Region typically uses asynchronous replication (small RPO).",
          "Always deploy stateless compute in Auto Scaling Groups across at least 2-3 Availability Zones."
        ],
        relatedConceptIds: ["cloud-backup-dr", "cloud-lb-autoscaling", "cloud-databases"],
        quickRevision: [
          {
            id: "cloud-ha-q1",
            type: "Conceptual",
            question: "What is the difference between High Availability and Fault Tolerance?",
            answer: "High Availability minimizes downtime by failing over quickly (seconds to minutes), whereas Fault Tolerance guarantees zero downtime by running redundant components in parallel with instant cutover.",
            explanation:
              "For example, Multi-AZ RDS failover (~60s) is High Availability; aircraft flight computers running triple-redundant voting hardware are Fault Tolerant."
          },
          {
            id: "cloud-ha-q2",
            type: "Technical",
            question: "Why do cloud architects usually start with Multi-AZ before Multi-Region?",
            answer: "Multi-AZ is much cheaper, supports synchronous replication with <2 ms latency, and protects against 99% of infrastructure failures without multi-region consistency headaches.",
            explanation:
              "Multi-Region adds significant cross-region data transfer costs and asynchronous replication lag."
          }
        ]
      },
      {
        id: "cloud-backup-dr",
        title: "Backup & Disaster Recovery: RPO, RTO, Snapshots & DR Patterns (Pilot Light, Warm Standby, Active-Active)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Business Continuity",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Backup and Disaster Recovery (DR) protect against data corruption, ransomware, and catastrophic regional outages. Recovery Point Objective (RPO) defines how much data loss is acceptable, while Recovery Time Objective (RTO) defines how fast systems must be restored.",
        whyItExists:
          "High Availability protects against hardware failure, but it does not protect against someone running `DROP TABLE users` (which replicates to the standby!) or an entire cloud region going offline. Organizations need tested backups and DR topologies matched to their budget and downtime tolerance.",
        howItWorks:
          "1. RPO vs RTO: RPO looks backward from the disaster ('how many minutes of data can we afford to lose?' -> drives backup/replication frequency). RTO looks forward from the disaster ('how many minutes/hours until the app is back online?' -> drives DR architecture).\n2. Point-in-Time Snapshots & Immutable Backups: Cloud block storage (EBS/Managed Disks) takes incremental snapshots stored in durable object storage. Cross-region snapshot copies + Object Lock (WORM) protect against ransomware.\n3. Four Cloud DR Patterns (ordered by cost & speed):\n   - Backup & Restore (Hours RTO/RPO): Store backups in a second region; spin up VMs/DBs from scratch only when disaster strikes. Lowest cost.\n   - Pilot Light (Minutes-to-Hours RTO, Minutes RPO): Keep core data/DB continuously replicated in the DR region, with compute turned OFF (or minimal) until failover.\n   - Warm Standby (Minutes RTO, Seconds-Minutes RPO): Run a scaled-down, fully working copy of the entire app in the DR region; scale it up and flip DNS on failover.\n   - Multi-Site Active-Active (Near-Zero RTO/RPO): Run full capacity in 2+ regions simultaneously, serving live traffic from all regions.",
        keyDetails: [
          "RPO = maximum acceptable data loss measured in time; RTO = maximum acceptable downtime.",
          "Incremental snapshots only copy changed blocks since the last snapshot, saving cost and time.",
          "Backup & Restore is cheapest; Multi-Site Active-Active is most expensive (~2x infrastructure cost).",
          "A DR plan is useless unless tested regularly via automated 'GameDays' or failover drills."
        ],
        workedExample: {
          title: "Choosing a DR Strategy for a Healthcare Portal",
          scenario:
            "A hospital portal requires RTO <= 15 minutes and RPO <= 5 minutes, but cannot afford 2x full production compute cost year-round.",
          expectedOutcome:
            "The team selects **Warm Standby**: a 20%-capacity copy of the web/app tier runs continuously in Region B alongside an asynchronously replicated read-replica database. On failover, Route 53/Traffic Manager shifts DNS to Region B, the DB replica is promoted (RPO ~1 min), and Auto Scaling scales compute to 100% within 10 minutes (RTO < 15 min)."
        },
        visual: {
          title: "The 4 Cloud Disaster Recovery Patterns (Cost vs Speed)",
          caption: "As RTO and RPO approach zero, pre-provisioned infrastructure and ongoing cost increase.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Backup & Restore",
                statusNote: "RTO/RPO: Hours | Cost: $",
                cells: [
                  { label: "Cross-Region Backups", highlight: "success" },
                  { label: "Compute: 0% (Provision on DR)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. Pilot Light",
                statusNote: "RTO: ~10-30m | RPO: Mins | Cost: $$",
                cells: [
                  { label: "Live Replicated DB", highlight: "success" },
                  { label: "Compute: Off / Minimal", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Warm Standby",
                statusNote: "RTO: Mins | RPO: Secs-Mins | Cost: $$$",
                cells: [
                  { label: "Live Replicated DB", highlight: "success" },
                  { label: "Compute: Scaled-Down Live", highlight: "accent" }
                ]
              },
              {
                stepTitle: "4. Multi-Site Active-Active",
                statusNote: "RTO: ~0 | RPO: ~0 | Cost: $$$$",
                cells: [
                  { label: "Active-Active Global DB", highlight: "success" },
                  { label: "Compute: 100% Live in 2+ Regions", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Backup & Restore", desc: "Lowest ongoing cost; slowest recovery because all compute must be provisioned." },
            { label: "Pilot Light", desc: "Data is already warm; only app servers need to boot and scale during failover." },
            { label: "Warm Standby", desc: "A miniature version of production is always running and ready to scale up." },
            { label: "Active-Active", desc: "All regions serve live user traffic simultaneously; instant failover via DNS." }
          ],
          walkthroughSteps: [
            "Define business RPO (max data loss) and RTO (max downtime) first.",
            "Match each workload tier: dev/internal tools use Backup & Restore; customer APIs use Pilot Light or Warm Standby.",
            "Mission-critical global payments use Active-Active with global distributed databases."
          ]
        },
        comparisonTable: {
          title: "Disaster Recovery Patterns Compared",
          headers: ["DR Pattern", "Typical RPO", "Typical RTO", "Ongoing Cost", "Best For"],
          rows: [
            ["Backup & Restore", "Hours (last backup)", "Hours", "$ (Storage only)", "Internal tools, batch jobs, non-critical apps"],
            ["Pilot Light", "Minutes", "10-30 minutes", "$$ (DB + storage)", "Core business apps balancing cost and fast recovery"],
            ["Warm Standby", "Seconds - Minutes", "Minutes", "$$$ (DB + small compute)", "Customer-facing SaaS with strict SLAs"],
            ["Active-Active", "Near Zero", "Near Zero (DNS TTL)", "$$$$ (Full 2x+ stack)", "Global fintech, streaming, 99.999% uptime systems"]
          ]
        },
        examples: [
          {
            title: "Cross-Region Snapshot Copy & Immutable Backup Policy (AWS CLI)",
            description: "Copy an EBS snapshot to a DR region and enable S3 Object Lock for ransomware-proof backups.",
            language: "bash",
            code: `# Copy a volume snapshot from us-east-1 to DR region us-west-2
aws ec2 copy-snapshot \\
  --source-region us-east-1 \\
  --source-snapshot-id snap-0a1b2c3d4e5f \\
  --region us-west-2 \\
  --description "DR nightly copy"

# Enable Object Lock (WORM) retention on a backup object so even admins cannot delete it
aws s3api put-object-retention \\
  --bucket prod-immutable-backups \\
  --key db/2026-12-01.sql.gz \\
  --retention '{"Mode": "COMPLIANCE", "RetainUntilDate": "2027-01-01T00:00:00Z"}'`
          }
        ],
        prosCons: {
          advantages: [
            "Aligns infrastructure spend directly with business risk (RPO/RTO)",
            "Immutable (WORM) cross-region backups defeat ransomware and accidental deletion",
            "Automated snapshots and IaC make DR recovery repeatable instead of error-prone"
          ],
          disadvantages: [
            "Warm Standby and Active-Active significantly increase monthly cloud bills",
            "Untested DR plans often fail during real outages due to stale configs or quota limits",
            "Active-Active databases require careful handling of write conflicts"
          ],
          useCases: [
            "Protecting production databases against accidental `DROP` or ransomware",
            "Meeting regulatory business-continuity mandates (SOC 2, ISO 22301, finance)",
            "Failing over e-commerce traffic during a regional cloud outage"
          ]
        },
        examPoints: [
          "RPO = how much data you can lose (backup/replication frequency); RTO = how long you can be down (recovery speed).",
          "Pilot Light keeps only the database/data hot in the DR region; Warm Standby keeps a scaled-down full stack running.",
          "HA (Multi-AZ) is NOT a backup—logical corruption (`DELETE FROM`) replicates immediately to the standby.",
          "Use immutable backups (WORM / Vault Lock) to stop ransomware from deleting backups."
        ],
        relatedConceptIds: ["cloud-ha-fault-tolerance", "cloud-storage-services", "cloud-iac-terraform"],
        quickRevision: [
          {
            id: "cloud-dr-q1",
            type: "Conceptual",
            question: "A company can tolerate at most 5 minutes of data loss and 20 minutes of downtime. Which metric is 5 minutes and which is 20 minutes?",
            answer: "RPO (Recovery Point Objective) is 5 minutes; RTO (Recovery Time Objective) is 20 minutes.",
            explanation:
              "RPO measures data loss backward in time; RTO measures recovery duration forward in time."
          },
          {
            id: "cloud-dr-q2",
            type: "Comparison",
            question: "How does Pilot Light differ from Warm Standby?",
            answer: "In Pilot Light, only core data/DB replication runs continuously while app servers are off; in Warm Standby, a scaled-down working version of the entire stack is always running.",
            explanation:
              "Warm Standby recovers faster because compute is already booted and passing health checks—it just needs to scale up."
          }
        ]
      },
      {
        id: "cloud-monitoring-logging",
        title: "Cloud Monitoring, Audit Logging & Distributed Tracing (CloudWatch, CloudTrail, OpenTelemetry)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Observability & Auditing",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Cloud observability combines three pillars—Metrics (numerical time-series), Logs (timestamped event records), and Traces (end-to-end request paths)—alongside Audit Logging to track every control-plane API call for security and compliance.",
        whyItExists:
          "In distributed microservices and serverless architectures, a single user checkout might touch an API Gateway, 4 microservices, a queue, and 2 databases. Without unified metrics, centralized logs, and trace IDs, engineers cannot tell which service caused a 500 error or a 3-second latency spike—or who changed a firewall rule at 2 AM.",
        howItWorks:
          "1. Metrics (Monitoring): Services emit CPU, memory, HTTP 5xx rates, and queue depth every 10-60 seconds (AWS CloudWatch Metrics, Azure Monitor, GCP Cloud Monitoring). Alarms trigger Auto Scaling or PagerDuty alerts when thresholds breach.\n2. Application Logs: Containers and functions stream JSON logs to a central log aggregator (CloudWatch Logs, Azure Log Analytics, GCP Cloud Logging) so ephemeral instances never lose logs when terminated.\n3. Audit Logging (Who did What, When): Control-plane services (AWS CloudTrail, Azure Activity Log, GCP Cloud Audit Logs) record every API call (`CreateUser`, `DeleteBucket`, `ModifySecurityGroup`) with caller identity, source IP, and timestamp.\n4. Distributed Tracing (OpenTelemetry): Each incoming request gets a unique `traceparent` / Trace ID header propagated across HTTP/gRPC/queues. OpenTelemetry (OTel) SDKs emit spans showing exact time spent in each microservice and SQL query, visualized in AWS X-Ray, Azure Application Insights, GCP Cloud Trace, or Jaeger/Grafana.",
        keyDetails: [
          "CloudWatch = operational metrics, alarms, and app logs; CloudTrail = security/compliance audit trail of API calls (never confuse the two!).",
          "Always log in structured JSON with `trace_id`, `request_id`, and `user_id` (without PII/secrets) for fast querying.",
          "OpenTelemetry (OTel) is the vendor-neutral CNCF standard for metrics, logs, and traces—avoiding lock-in to one cloud APM.",
          "Centralize audit logs into a locked, write-only security account so attackers cannot erase their tracks."
        ],
        workedExample: {
          title: "Root-Causing a Checkout Latency Spike with the Three Pillars",
          scenario:
            "Customers report slow checkouts. The on-call engineer receives a CloudWatch/Cloud Monitoring alarm that p99 latency on `/checkout` jumped from 200 ms to 4.5 s.",
          expectedOutcome:
            "1. **Metrics** confirm the spike started at 14:10 UTC. 2. **Distributed Trace (OTel)** shows 4.2 s of the 4.5 s is spent in a single span: `payment-service -> fraud-db SELECT`. 3. **Logs** for that `trace_id` reveal a missing index warning. 4. **CloudTrail** confirms a developer ran `ModifyDBParameterGroup` at 14:08 UTC—pinpointing the exact root cause in 3 minutes."
        },
        visual: {
          title: "Three Pillars of Observability + Cloud Audit Logs",
          caption: "Telemetry flows from workloads into unified metrics, logs, traces, and immutable audit trails.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "app",
                title: "Cloud Workloads",
                subtitle: "VMs, K8s, Serverless",
                items: ["Emit OTel spans", "Structured JSON logs"],
                tone: "neutral"
              },
              {
                id: "metrics",
                title: "Metrics & Alarms",
                subtitle: "CloudWatch / Monitor",
                items: ["CPU, p99 latency, 5xx", "Triggers Auto Scaling"],
                tone: "accent"
              },
              {
                id: "logs",
                title: "Logs & Traces",
                subtitle: "Central Logs + X-Ray/Trace",
                items: ["Correlated by trace_id", "Span waterfall view"],
                tone: "success"
              },
              {
                id: "audit",
                title: "Audit Trail",
                subtitle: "CloudTrail / Activity Log",
                items: ["Who changed IAM/SG?", "Immutable S3 archive"],
                tone: "warn"
              }
            ],
            links: [
              { from: "app", to: "metrics", label: "Time-series" },
              { from: "app", to: "logs", label: "JSON + traceparent" },
              { from: "app", to: "audit", label: "Control-plane APIs" }
            ]
          },
          components: [
            { label: "Metrics & Alarms", desc: "Fast, cheap aggregation for dashboards, SLOs, and automated scaling/paging." },
            { label: "Logs & Traces", desc: "Detailed context and per-hop latency breakdown for debugging." },
            { label: "Audit Trail", desc: "Tamper-evident record of every cloud API call for security forensics." }
          ],
          walkthroughSteps: [
            "Metrics detect *that* something is wrong (e.g., 5xx rate > 2%).",
            "Distributed Traces pinpoint *where* in the microservice graph time or errors occur.",
            "Structured Logs explain *why* (exact error message, stack trace, payload metadata).",
            "Audit Logs show *who* modified infrastructure or IAM permissions right before the incident."
          ]
        },
        comparisonTable: {
          title: "Observability & Audit Services Across AWS, Azure, and GCP",
          headers: ["Pillar", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Metrics & Alarms", "Amazon CloudWatch Metrics", "Azure Monitor Metrics", "Cloud Monitoring"],
            ["Centralized App Logs", "CloudWatch Logs", "Azure Monitor Logs (Log Analytics)", "Cloud Logging"],
            ["API Audit Logging", "AWS CloudTrail", "Azure Activity Log", "Cloud Audit Logs"],
            ["Distributed Tracing", "AWS X-Ray / Distro for OTel", "Azure Application Insights", "Cloud Trace"]
          ]
        },
        examples: [
          {
            title: "Querying Audit Events & Logs via CLI",
            description: "Look up recent IAM changes in AWS CloudTrail and filter error logs in GCP Cloud Logging.",
            language: "bash",
            code: `# AWS CloudTrail: Find who deleted or modified Security Groups recently
aws cloudtrail lookup-events \\
  --lookup-attributes AttributeKey=EventName,AttributeValue=AuthorizeSecurityGroupIngress \\
  --max-results 5

# GCP Cloud Logging: Read recent HTTP 500 errors from a Cloud Run service
gcloud logging read \\
  'resource.type="cloud_run_revision" AND httpRequest.status>=500' \\
  --limit=10 --format="table(timestamp,httpRequest.requestUrl,textPayload)"`
          }
        ],
        prosCons: {
          advantages: [
            "Cuts Mean Time to Resolution (MTTR) from hours to minutes",
            "Audit logs provide forensic accountability for SOC 2, HIPAA, and security incidents",
            "OpenTelemetry prevents vendor lock-in across multi-cloud and hybrid environments"
          ],
          disadvantages: [
            "High-cardinality logs and 100% trace sampling can create huge ingestion bills",
            "Alert fatigue occurs if teams page on noisy CPU spikes instead of user-facing SLOs",
            "Logging unredacted PII or JWT tokens creates a compliance breach inside the log store"
          ],
          useCases: [
            "Alerting on user-facing Error Budgets and p99 latency SLOs",
            "Security investigations: 'Who created this IAM access key at 03:00 UTC?'",
            "Profiling microservice waterfalls with OpenTelemetry to eliminate N+1 database queries"
          ]
        },
        examPoints: [
          "CloudWatch = performance metrics & logs ('what is happening inside resources'); CloudTrail = API audit log ('who called what cloud API').",
          "Three pillars of observability: Metrics (aggregated numbers), Logs (discrete events), Traces (request path across services).",
          "Use OpenTelemetry for vendor-neutral instrumentation across AWS, Azure, and GCP.",
          "Always ship CloudTrail/Activity logs to a separate, immutable security bucket."
        ],
        relatedConceptIds: ["cloud-iam-security", "cloud-kubernetes", "cloud-ha-fault-tolerance"],
        quickRevision: [
          {
            id: "cloud-obs-q1",
            type: "Comparison",
            question: "When should you check AWS CloudWatch vs AWS CloudTrail?",
            answer: "Check CloudWatch for CPU, memory, latency metrics, and application logs; check CloudTrail to see which IAM user or role made a cloud API call (like deleting a bucket or changing a Security Group).",
            explanation:
              "CloudWatch monitors operational health; CloudTrail audits governance and security actions."
          },
          {
            id: "cloud-obs-q2",
            type: "Conceptual",
            question: "Why is Distributed Tracing essential in microservices even if you already have centralized logs?",
            answer: "Without a shared Trace ID propagated across services, you cannot easily stitch together which downstream DB query or microservice caused an upstream timeout.",
            explanation:
              "Distributed tracing builds a parent-child span waterfall for each request, showing exact latency per hop."
          }
        ]
      }
    ]
  },
  {
    id: "cloud-t-devops-k8s-iac",
    title: "9. DevOps CI/CD, IaC & Kubernetes",
    moduleId: "cloud-mod-sec-ops",
    moduleTitle: "Module 3 · Security, Reliability, DevOps & Multi-Cloud",
    summary:
      "Automating software delivery with CI/CD pipelines and zero-downtime deployment strategies (Blue-Green, Canary), provisioning repeatable cloud infrastructure with Infrastructure as Code (Terraform, CloudFormation), and orchestrating containers at scale with Kubernetes (EKS, AKS, GKE).",
    concepts: [
      {
        id: "cloud-cicd-devops",
        title: "DevOps & CI/CD Pipelines (Build, Test, Deploy, Blue-Green & Canary Releases)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Continuous Delivery",
        syllabusTags: ["Cloud Computing"],
        definition:
          "DevOps unites software development and operations through automation. Continuous Integration (CI) automatically builds and tests every code commit, while Continuous Delivery/Deployment (CD) safely ships verified artifacts to cloud environments using strategies like Rolling, Blue-Green, or Canary releases.",
        whyItExists:
          "Manual deployments ('SSH into the server and pull git') cause human errors, 'works on my machine' bugs, and risky big-bang releases. Automated CI/CD pipelines catch defects early and make production releases small, frequent, and instantly reversible.",
        howItWorks:
          "1. Source & Trigger: Developer pushes a commit or opens a Pull Request on Git.\n2. Continuous Integration (CI): A runner (GitHub Actions, AWS CodeBuild, Azure Pipelines, Cloud Build) installs dependencies, runs unit/integration tests, scans for vulnerabilities (SAST/container scan), and builds an immutable artifact (e.g., Docker image pushed to ECR/ACR/Artifact Registry).\n3. Continuous Deployment (CD): The pipeline deploys the artifact to Staging, runs smoke tests, and promotes to Production.\n4. Deployment Strategies:\n   - Rolling Update: Gradually replaces old instances with new ones in batches (low cost, slower rollback).\n   - Blue-Green Deployment: Spin up a full new 'Green' environment alongside 'Blue', test Green, then flip the Load Balancer/DNS 100% to Green. Instant rollback by flipping back to Blue.\n   - Canary Release: Route 5% of live traffic to the new version, monitor error rates/latency, then ramp 25% -> 50% -> 100%.",
        keyDetails: [
          "Build once, deploy many: build the exact same container image once in CI and promote it through Dev -> Staging -> Prod.",
          "Blue-Green gives instant rollback at the cost of temporarily running 2x compute capacity.",
          "Canary limits the 'blast radius' of a bug to a small percentage (e.g., 5%) of users before full rollout.",
          "Use OIDC federation in CI/CD (GitHub Actions -> AWS/Azure/GCP) instead of storing long-lived cloud access keys in repo secrets."
        ],
        workedExample: {
          title: "Zero-Downtime Canary Rollout of a Payment API",
          scenario:
            "A team merges a refactor of `/v2/charge` and wants to verify it under real production load without risking 100% of checkouts.",
          expectedOutcome:
            "CI builds `payments:sha-9f2a`, passes 400 unit tests, and pushes to the registry. CD deploys `payments:sha-9f2a` as a Canary receiving 5% of ALB/Ingress traffic. After 10 minutes of 0% 5xx errors and normal p95 latency, CD shifts traffic to 50%, then 100%, and retires the old version."
        },
        visual: {
          title: "End-to-End CI/CD Pipeline with Canary Rollout",
          caption: "Every commit is tested, packaged into an immutable image, and gradually shifted live traffic.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "git",
                title: "Git Push / PR",
                subtitle: "Source Trigger",
                items: ["Code review", "Branch protection"],
                tone: "neutral"
              },
              {
                id: "ci",
                title: "CI Build & Test",
                subtitle: "GitHub Actions / CodeBuild",
                items: ["Unit + lint + SAST", "Build Docker image"],
                tone: "accent"
              },
              {
                id: "reg",
                title: "Artifact Registry",
                subtitle: "ECR / ACR / GAR",
                items: ["Immutable SHA tag", "CVE image scan"],
                tone: "warn"
              },
              {
                id: "cd",
                title: "CD Canary Deploy",
                subtitle: "5% -> 50% -> 100%",
                items: ["Monitor 5xx & p99", "Auto-rollback on spike"],
                tone: "success"
              }
            ],
            links: [
              { from: "git", to: "ci", label: "Webhook" },
              { from: "ci", to: "reg", label: "Push image" },
              { from: "reg", to: "cd", label: "Promote SHA" }
            ]
          },
          components: [
            { label: "CI Build & Test", desc: "Validates code quality and produces a reproducible container image." },
            { label: "Artifact Registry", desc: "Stores signed, scanned container images tagged by Git commit SHA." },
            { label: "CD Canary Deploy", desc: "Gradually shifts production traffic while watching error-rate guardrails." }
          ],
          walkthroughSteps: [
            "Developer pushes code; CI automatically runs tests and security scans.",
            "CI packages the app into an immutable Docker image tagged with the commit SHA.",
            "CD deploys the new version to a 5% Canary slice and watches CloudWatch/Prometheus metrics.",
            "If healthy, traffic ramps to 100%; if errors spike, traffic snaps back to 0% on the canary."
          ]
        },
        comparisonTable: {
          title: "Cloud Deployment Strategies Compared",
          headers: ["Strategy", "How It Works", "Rollback Speed", "Extra Cost", "Best For"],
          rows: [
            ["Recreate", "Stop all old instances, start new ones", "Slow (redeploy)", "None (downtime!)", "Dev/test environments only"],
            ["Rolling Update", "Replace instances in small batches", "Moderate", "Minimal (1 extra batch)", "Stateless apps tolerant of mixed versions"],
            ["Blue-Green", "Run full Green env, switch LB 100%", "Instant (flip LB back)", "High (2x during deploy)", "Zero-downtime releases needing instant rollback"],
            ["Canary", "Shift 5% -> 25% -> 100% traffic", "Instant (route 0%)", "Low-Moderate", "High-traffic APIs validating real user metrics"]
          ]
        },
        examples: [
          {
            title: "GitHub Actions CI/CD Workflow Snippet (YAML)",
            description: "Builds, tests, and pushes a container image using OIDC (no static AWS keys).",
            language: "text",
            code: `name: CI-CD Pipeline
on:
  push:
    branches: [main]

permissions:
  id-token: write   # Required for OIDC temporary credentials
  contents: read

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Unit Tests
        run: npm ci && npm test
      - name: Configure AWS Credentials via OIDC
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-deploy-role
          aws-region: us-east-1
      - name: Build & Push Image
        run: |
          docker build -t 123456789012.dkr.ecr.us-east-1.amazonaws.com/api:\${{ github.sha }} .
          docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/api:\${{ github.sha }}`
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates manual deployment errors and accelerates release velocity",
            "Canary & Blue-Green deployments drastically reduce customer-facing downtime",
            "Every deployment is traceable to a specific Git commit and test run"
          ],
          disadvantages: [
            "Requires investment in reliable automated tests; flaky tests block everyone",
            "Database schema migrations must remain backward-compatible during Blue-Green/Canary",
            "Blue-Green temporarily doubles compute costs"
          ],
          useCases: [
            "Shipping microservices multiple times per day with automated rollbacks",
            "Enforcing security gates (unit tests + container CVE scans) before any code reaches production",
            "Multi-cloud delivery pipelines using GitHub Actions, GitLab CI, or ArgoCD"
          ]
        },
        examPoints: [
          "CI = build & test on every commit; CD = automated delivery/deployment to environments.",
          "Blue-Green swaps 100% traffic between two identical environments for instant rollback; Canary shifts a small % first to limit blast radius.",
          "Database changes in zero-downtime deployments must use the Expand-and-Contract pattern (backward-compatible).",
          "Cloud-native CI/CD tools: AWS CodePipeline/CodeBuild, Azure Pipelines, GCP Cloud Build, GitHub Actions."
        ],
        relatedConceptIds: ["cloud-iac-terraform", "cloud-kubernetes", "cloud-monitoring-logging"],
        quickRevision: [
          {
            id: "cloud-cicd-q1",
            type: "Comparison",
            question: "When would you choose a Canary deployment over a Blue-Green deployment?",
            answer: "Choose Canary when you want to test a new release on a small percentage (e.g., 5%) of real production users to limit blast radius before committing 100% of traffic.",
            explanation:
              "Blue-Green switches 100% of users at once; if a subtle bug exists, all users hit it until you flip back."
          },
          {
            id: "cloud-cicd-q2",
            type: "Technical",
            question: "Why should CI/CD pipelines authenticate to AWS/Azure/GCP using OIDC instead of static IAM access keys?",
            answer: "OIDC issues short-lived temporary tokens scoped to a specific Git repo/branch, eliminating the risk of leaked long-lived secret keys.",
            explanation:
              "If a static key is compromised, attackers can use it indefinitely until rotated; OIDC tokens expire in minutes."
          }
        ]
      },
      {
        id: "cloud-iac-terraform",
        title: "Infrastructure as Code (IaC): Terraform, CloudFormation, Declarative State & Drift",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Infrastructure Automation",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Infrastructure as Code (IaC) manages cloud networks, VMs, databases, and IAM policies using version-controlled configuration files instead of manual console clicks. Tools like Terraform and AWS CloudFormation compare your desired declarative state against actual cloud state and apply only the required changes.",
        whyItExists:
          "Clicking through a cloud web console ('ClickOps') is slow, unrepeatable, and undocumented—nobody remembers why a Security Group was opened or how to rebuild Staging identically to Production. IaC makes infrastructure peer-reviewed, repeatable across regions, and self-documenting.",
        howItWorks:
          "1. Declarative vs Imperative: Imperative scripts (`aws ec2 run-instances`) list step-by-step commands and break if run twice. Declarative IaC (Terraform HCL, CloudFormation YAML, Azure Bicep) describes the *desired end state* ('I want 1 VPC and 2 subnets') and the engine figures out the dependency graph and API calls.\n2. Plan -> Apply Lifecycle: Running `terraform plan` compares your `.tf` files against the stored **State File** (`terraform.tfstate`) and live cloud APIs, showing an exact diff (`+ create`, `~ update`, `- destroy`) before touching anything. Running `terraform apply` executes the plan.\n3. Remote State & Locking: Never keep `terraform.tfstate` on a laptop. Store it in a shared remote backend (S3 + DynamoDB lock, Azure Blob, GCS) so two engineers cannot apply conflicting changes simultaneously.\n4. Configuration Drift: If someone manually edits a resource in the cloud console, live infrastructure diverges from IaC ('drift'). Running `terraform plan` detects drift so you can revert or import it.",
        keyDetails: [
          "Terraform is cloud-agnostic (AWS, Azure, GCP, Kubernetes, GitHub) using HCL; CloudFormation (AWS), Bicep (Azure), and Cloud Deployment Manager/Config Connector (GCP) are cloud-native.",
          "State files often contain sensitive outputs—always encrypt remote state at rest and restrict access via IAM.",
          "State locking prevents race conditions when two CI pipelines run `apply` at the same time.",
          "Idempotency: Running `terraform apply` twice with no code changes results in zero infrastructure modifications."
        ],
        workedExample: {
          title: "Detecting and Fixing Console Drift with Terraform",
          scenario:
            "An engineer urgently opens port 22 (`0.0.0.0/0`) on a production Security Group in the AWS Console during an incident and forgets to close it.",
          expectedOutcome:
            "During the next scheduled CI `terraform plan`, Terraform compares live AWS state to `security.tf` (which only allows port 443) and flags: `~ update in-place: revoke ingress 0.0.0.0/0:22`. Approving `terraform apply` automatically closes the security hole and restores the declared state."
        },
        visual: {
          title: "Declarative IaC Workflow (Code -> Plan -> State -> Cloud)",
          caption: "Terraform reconciles desired HCL configuration with the remote state file and live cloud APIs.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "hcl",
                title: "IaC Code (Git)",
                subtitle: "main.tf / template.yaml",
                items: ["Desired state", "PR code-reviewed"],
                tone: "neutral"
              },
              {
                id: "plan",
                title: "Plan / Diff Engine",
                subtitle: "terraform plan",
                items: ["Builds dependency DAG", "Detects drift"],
                tone: "accent"
              },
              {
                id: "state",
                title: "Remote State + Lock",
                subtitle: "S3 / GCS / Blob",
                items: ["Maps code -> resource IDs", "Prevents concurrent apply"],
                tone: "warn"
              },
              {
                id: "cloud",
                title: "Cloud Provider APIs",
                subtitle: "AWS / Azure / GCP",
                items: ["Creates/updates resources", "Idempotent execution"],
                tone: "success"
              }
            ],
            links: [
              { from: "hcl", to: "plan", label: "Read desired" },
              { from: "state", to: "plan", label: "Read current" },
              { from: "plan", to: "cloud", label: "Apply diff" }
            ]
          },
          components: [
            { label: "IaC Code (Git)", desc: "Version-controlled declarative definitions of VPCs, DBs, and IAM." },
            { label: "Plan / Diff Engine", desc: "Previews exact additions, in-place updates, and destructive replacements." },
            { label: "Remote State + Lock", desc: "Shared source of truth mapping code blocks to real cloud resource IDs." }
          ],
          walkthroughSteps: [
            "Engineer edits `.tf` files and opens a Pull Request.",
            "CI runs `terraform plan` (acquiring a state lock) and posts the exact resource diff on the PR.",
            "After peer approval and merge, CI runs `terraform apply` to update cloud APIs and save the new state."
          ]
        },
        comparisonTable: {
          title: "IaC Tools Compared: Terraform vs CloudFormation vs Azure Bicep",
          headers: ["Feature", "Terraform (HashiCorp / OpenTofu)", "AWS CloudFormation", "Azure Bicep"],
          rows: [
            ["Cloud Support", "Multi-cloud (AWS, Azure, GCP, K8s, SaaS)", "AWS only", "Azure only"],
            ["Language", "HCL (HashiCorp Configuration Language)", "YAML / JSON (or CDK in TS/Python)", "Bicep DSL (compiles to ARM JSON)"],
            ["State Management", "Explicit `.tfstate` file (remote backend)", "Managed automatically inside AWS", "Managed automatically inside Azure"],
            ["Drift Detection", "`terraform plan` / `refresh`", "CloudFormation Drift Detection", "What-If deployment (`az deployment what-if`)"]
          ]
        },
        examples: [
          {
            title: "Declarative Terraform HCL for a Private Object Storage Bucket",
            description: "Creates an encrypted, versioned S3 bucket with public access completely blocked.",
            language: "text",
            code: `resource "aws_s3_bucket" "app_data" {
  bucket = "prod-app-data-2026"
}

resource "aws_s3_bucket_versioning" "app_data_ver" {
  bucket = aws_s3_bucket.app_data.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_public_access_block" "block_public" {
  bucket                  = aws_s3_bucket.app_data.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`
          }
        ],
        prosCons: {
          advantages: [
            "100% repeatable environments: spin up identical Dev, Staging, DR, and Prod stacks",
            "Peer-reviewed infrastructure changes via Git Pull Requests before anything is applied",
            "Automatic drift detection catches unauthorized manual console edits"
          ],
          disadvantages: [
            "State file corruption or accidental deletion can desync Terraform from live cloud resources",
            "Destructive changes (e.g., renaming a DB identifier) can accidentally wipe data if `plan` is not read carefully",
            "Learning curve for modules, workspaces, and remote state locking"
          ],
          useCases: [
            "Spinning up full VPC + EKS/AKS/GKE + RDS environments in 10 minutes",
            "Managing multi-cloud DNS, IAM, and Kubernetes resources in one Git repository",
            "Rapid Disaster Recovery: rebuilding an entire stack in a secondary region from code"
          ]
        },
        examPoints: [
          "Declarative IaC describes *what* end state you want; Imperative scripts describe *how* step-by-step.",
          "Always store Terraform state remotely with locking and encryption—never commit `.tfstate` to Git.",
          "Configuration Drift = mismatch between IaC code and live cloud resources caused by manual console changes.",
          "Terraform works across AWS, Azure, and GCP; CloudFormation is AWS-only; Bicep is Azure-only."
        ],
        relatedConceptIds: ["cloud-cicd-devops", "cloud-backup-dr", "cloud-aws-azure-gcp"],
        quickRevision: [
          {
            id: "cloud-iac-q1",
            type: "Conceptual",
            question: "Why must `terraform.tfstate` be stored in a remote backend with locking instead of on a developer's laptop?",
            answer: "A remote backend gives the whole team one shared source of truth and locks state during `apply` so two people cannot corrupt infrastructure concurrently.",
            explanation:
              "If two engineers run `apply` from separate local state files, they will create duplicate resources or overwrite each other's changes."
          },
          {
            id: "cloud-iac-q2",
            type: "Scenario",
            question: "You run `terraform plan` and see `-/+ destroy and then create replacement` on your production database. What should you do?",
            answer: "Stop and do NOT apply blindly! Investigate which immutable attribute (like DB name or engine version) triggered replacement, and use snapshots or `prevent_destroy`.",
            explanation:
              "Reading `terraform plan` carefully prevents accidental data loss from destructive resource replacements."
          }
        ]
      },
      {
        id: "cloud-kubernetes",
        title: "Kubernetes & Container Orchestration (Pods, Nodes, Deployments, Services, Ingress & EKS/AKS/GKE)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Container Orchestration",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Kubernetes (K8s) is an open-source container orchestration platform that automates deploying, scaling, networking, and self-healing containerized applications across a cluster of machines. Managed cloud offerings—AWS EKS, Azure AKS, and Google GKE—handle the Kubernetes control plane for you.",
        whyItExists:
          "Running `docker run` on a single VM does not handle server crashes, traffic spikes, rolling updates, or service discovery across 50 machines. Kubernetes provides a declarative control loop that continuously ensures the live cluster matches your desired YAML spec.",
        howItWorks:
          "1. Control Plane vs Worker Nodes: The Control Plane (API Server, etcd key-value store, Scheduler, Controller Manager) makes cluster decisions. Worker Nodes (cloud VMs) run the `kubelet` agent, container runtime, and your application Pods.\n2. Pod: The smallest deployable unit in K8s—wraps 1 (or tightly coupled) container(s) sharing one IP address and storage volume. Pods are ephemeral.\n3. Deployment & ReplicaSet: A Deployment declares 'run 3 replicas of `api:v2`'. If a Pod or Node crashes, the ReplicaSet controller immediately schedules a replacement Pod elsewhere.\n4. Service (Stable Networking): Because Pod IPs change whenever Pods restart, a **Service** provides a stable virtual IP and DNS name (`api-svc`) that load-balances across healthy Pods matching a label selector.\n5. Ingress & Autoscaling: An **Ingress** routes external HTTPS traffic (e.g., `api.example.com/orders` -> `orders-svc`). Horizontal Pod Autoscaler (HPA) adds/removes Pods based on CPU/RPS, while Cluster Autoscaler adds/removes cloud VMs.",
        keyDetails: [
          "Pod = smallest unit; Deployment = manages stateless Pod replicas & rolling updates; Service = stable internal/external load balancing.",
          "Managed K8s (EKS, AKS, GKE): The cloud provider runs and patches the Control Plane (etcd, API server); you manage (or use Autopilot/Fargate for) Worker Nodes.",
          "Service types: `ClusterIP` (internal cluster only), `NodePort` (port on every node), `LoadBalancer` (provisions a cloud NLB/ALB).",
          "Use Liveness probes (restart stuck containers) and Readiness probes (stop sending traffic until app is warmed up)."
        ],
        workedExample: {
          title: "Self-Healing and Zero-Downtime Scaling on GKE/EKS",
          scenario:
            "A microservice runs as a Deployment with `replicas: 3` behind a `ClusterIP` Service and an HTTPS Ingress. One Worker Node suddenly loses power.",
          expectedOutcome:
            "1. The `kubelet` stops heartbeating; the Control Plane marks the lost Node `NotReady` after ~40 seconds. 2. The Readiness probe removes the lost Pod's IP from the Service endpoints immediately. 3. The ReplicaSet sees 2/3 Pods running and schedules a 3rd Pod onto a healthy Node—restoring full capacity automatically."
        },
        visual: {
          title: "Kubernetes Cluster Architecture (Control Plane -> Nodes -> Pods)",
          caption: "Ingress routes external HTTPS to Services, which load-balance across ephemeral Pods managed by Deployments.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "cp",
                title: "Managed Control Plane",
                subtitle: "EKS / AKS / GKE",
                items: ["API Server + etcd", "Scheduler & Controllers"],
                tone: "warn"
              },
              {
                id: "ingress",
                title: "Ingress + Service",
                subtitle: "Stable Networking",
                items: ["TLS termination", "DNS -> Pod endpoints"],
                tone: "accent"
              },
              {
                id: "node1",
                title: "Worker Node 1",
                subtitle: "Cloud VM + kubelet",
                items: ["Pod A (api:v2)", "Pod B (api:v2)"],
                tone: "success"
              },
              {
                id: "node2",
                title: "Worker Node 2",
                subtitle: "Cloud VM + kubelet",
                items: ["Pod C (api:v2)", "Auto-scaled Pod D"],
                tone: "success"
              }
            ],
            links: [
              { from: "cp", to: "node1", label: "Schedule & reconcile" },
              { from: "cp", to: "node2", label: "Schedule & reconcile" },
              { from: "ingress", to: "node1", label: "Route traffic" },
              { from: "ingress", to: "node2", label: "Route traffic" }
            ]
          },
          components: [
            { label: "Managed Control Plane", desc: "Provider-managed brain of K8s; stores desired state in etcd." },
            { label: "Ingress + Service", desc: "Decouples external URLs and stable DNS from ephemeral Pod IPs." },
            { label: "Worker Nodes & Pods", desc: "Run containerized workloads; Pods are replaced automatically on failure." }
          ],
          walkthroughSteps: [
            "User applies a Deployment YAML (`replicas: 3`) to the Control Plane API Server.",
            "Scheduler places 3 Pods across Worker Nodes 1 and 2 based on CPU/memory requests.",
            "External HTTPS traffic enters via Ingress -> Service -> healthy Pod IPs.",
            "If a Pod crashes, the Controller reconciles actual state (2) back to desired state (3)."
          ]
        },
        comparisonTable: {
          title: "Managed Kubernetes Across AWS, Azure, and GCP",
          headers: ["Feature", "AWS EKS", "Azure AKS", "Google GKE"],
          rows: [
            ["Control Plane Fee", "$0.10/hr per cluster", "Free (Standard tier optional for SLA)", "Free 1st Autopilot/Zonal; $0.10/hr Regional"],
            ["Serverless Nodes Option", "EKS Fargate / EKS Auto Mode", "AKS Virtual Nodes (ACI)", "GKE Autopilot (fully managed nodes)"],
            ["IAM Integration", "IRSA / EKS Pod Identity", "Microsoft Entra Workload ID", "GKE Workload Identity"],
            ["Maturity & Strengths", "Deepest AWS VPC/ALB integration", "Best Entra ID & enterprise Windows/Linux mix", "Most mature K8s (Google created Kubernetes)"]
          ]
        },
        examples: [
          {
            title: "Kubernetes Deployment & ClusterIP Service (YAML)",
            description: "Runs 3 replicas of a web API with resource limits and exposes them via a stable internal Service.",
            language: "text",
            code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: orders-api
  template:
    metadata:
      labels:
        app: orders-api
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/orders-api:1.4.2
          ports:
            - containerPort: 8080
          resources:
            requests: { cpu: "250m", memory: "256Mi" }
            limits:   { cpu: "500m", memory: "512Mi" }
---
apiVersion: v1
kind: Service
metadata:
  name: orders-api-svc
spec:
  selector:
    app: orders-api
  ports:
    - port: 80
      targetPort: 8080`
          }
        ],
        prosCons: {
          advantages: [
            "Cloud-portable abstraction: the same YAML runs on EKS, AKS, GKE, or local kind/minikube",
            "Built-in self-healing, rolling updates, service discovery, and horizontal autoscaling",
            "High bin-packing efficiency: packs dozens of microservices onto shared VM nodes"
          ],
          disadvantages: [
            "Significant operational and learning complexity (networking, RBAC, upgrades, CNI)",
            "Overkill for simple 1-2 service apps (where Cloud Run, App Runner, or Lambda is far simpler)",
            "Misconfigured resource requests/limits cause OOMKills or noisy-neighbor throttling"
          ],
          useCases: [
            "Running 15+ microservices with independent release cadences and service mesh needs",
            "Multi-cloud or hybrid-cloud workloads requiring portability away from proprietary PaaS",
            "Batch/ML workloads needing GPU node pools with autoscaling to zero"
          ]
        },
        examPoints: [
          "Pod = smallest deployable unit (ephemeral IP); Service = stable virtual IP/DNS over Pods.",
          "Deployment manages ReplicaSets for stateless apps (use StatefulSet for databases needing stable storage/identities).",
          "Ingress operates at Layer 7 (HTTP/HTTPS host/path routing), whereas LoadBalancer Service operates at Layer 4.",
          "Managed K8s: AWS EKS, Azure AKS, Google GKE."
        ],
        relatedConceptIds: ["cloud-cicd-devops", "cloud-iac-terraform", "cloud-compute-services", "cloud-serverless-faas"],
        quickRevision: [
          {
            id: "cloud-k8s-q1",
            type: "Conceptual",
            question: "Why do you need a Kubernetes Service if Pods already have IP addresses?",
            answer: "Pod IPs are ephemeral—every time a Pod crashes, scales, or redeploys, it gets a new IP. A Service provides one permanent DNS name and virtual IP that tracks healthy Pods automatically.",
            explanation:
              "The Service uses label selectors (`app: orders-api`) to dynamically update its endpoint list as Pods come and go."
          },
          {
            id: "cloud-k8s-q2",
            type: "Comparison",
            question: "When should a team choose serverless containers (like Cloud Run / Fargate) over full Kubernetes (EKS/AKS/GKE)?",
            answer: "Choose serverless containers for small-to-medium teams or simple APIs that want zero cluster management; choose Kubernetes when you need fine-grained scheduling, multi-cloud portability, or complex microservice networking.",
            explanation:
              "Kubernetes adds control-plane, networking, and upgrade overhead that only pays off at sufficient scale or portability requirements."
          }
        ]
      }
    ]
  },
  {
    id: "cloud-t-cost-migration-multicloud",
    title: "10. Cloud Cost, Migration, Governance & Multi-Cloud",
    moduleId: "cloud-mod-sec-ops",
    moduleTitle: "Module 3 · Security, Reliability, DevOps & Multi-Cloud",
    summary:
      "Optimizing cloud spend with FinOps (On-Demand, Reserved, Spot, Right-Sizing, Budgets), planning migrations with the 6 Rs, enforcing enterprise governance (Tagging, SCPs, Quotas, SOC 2/GDPR/HIPAA), and comparing AWS, Microsoft Azure, and Google Cloud Platform.",
    concepts: [
      {
        id: "cloud-cost-finops",
        title: "Cloud Cost Management (FinOps): On-Demand, Reserved, Spot, Right-Sizing & Budgets",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Cloud Economics",
        syllabusTags: ["Cloud Computing"],
        definition:
          "FinOps (Cloud Financial Operations) is the practice of bringing financial accountability to variable cloud spending. By combining the right pricing models (On-Demand, Reserved/Savings Plans, Spot), right-sizing idle resources, and automated budget alerts, teams maximize business value per cloud dollar.",
        whyItExists:
          "Because anyone can spin up 50 GPU VMs or 10 TB of unattached storage with one API call, cloud bills can explode overnight. Without FinOps, organizations routinely waste 30-40% of their cloud spend on oversized, idle, or unoptimized On-Demand instances.",
        howItWorks:
          "1. Know the Three Core Pricing Models:\n   - **On-Demand**: Pay per second/hour with zero commitment. Highest unit price; best for unpredictable spikes and short-term workloads.\n   - **Reserved Instances (RIs) / Savings Plans (AWS/Azure) / Committed Use Discounts (GCP)**: Commit to 1-year or 3-year steady usage for 30%-72% discounts. Best for baseline 24/7 production databases and core APIs.\n   - **Spot Instances (AWS/Azure) / Spot VMs (GCP)**: Bid on spare cloud capacity for up to 90% off, with the trade-off that the provider can reclaim the VM with a 30-second to 2-minute warning.\n2. Right-Sizing & Auto-Scaling: Analyze CPU/memory utilization (via CloudWatch, Azure Advisor, GCP Recommender) and downsize `m6i.2xlarge` instances running at 8% CPU to `m6i.large`—plus turn off Dev/Staging environments at night.\n3. Storage Tiering & Egress Awareness: Move old object data from Hot/Standard to Infrequent Access or Glacier/Archive via Lifecycle Policies. Watch out for **Data Egress** (outbound internet & cross-region transfer), which is often a hidden cost surprise.\n4. Budgets & Anomaly Alerts: Set hard budget alerts at 50%, 80%, and 100% of monthly forecast so runaway scripts are caught within hours.",
        keyDetails: [
          "On-Demand = flexible, highest cost; Reserved/Savings Plans = 1-3 yr commitment, ~30-72% off; Spot = spare capacity, up to 90% off, interruptible.",
          "Spot instances are ideal for stateless batch jobs, CI runners, and fault-tolerant K8s worker pools—NEVER for single-instance databases.",
          "Data ingress (uploading to the cloud) is almost always free; data egress (downloading to the internet or crossing regions) is billed per GB.",
          "Unattached EBS volumes, orphaned Elastic IPs, and forgotten snapshots silently accumulate monthly charges."
        ],
        workedExample: {
          title: "Cutting a Monthly Compute Bill by 58% Without Losing Performance",
          scenario:
            "A startup spends $10,000/month running 20 On-Demand `c6i.xlarge` VMs 24/7: 10 for steady production, 6 for Dev/Staging, and 4 for nightly video-transcoding batch jobs.",
          expectedOutcome:
            "1. Put the 10 steady Prod VMs on a 1-year Compute Savings Plan (~40% off). 2. Schedule the 6 Dev/Staging VMs to shut down 12 hrs/night + weekends (~65% off). 3. Move the 4 fault-tolerant transcoding jobs to Spot Instances (~80% off). Total bill drops from $10,000 to ~$4,200/month."
        },
        visual: {
          title: "Cloud Compute Pricing Models: Cost vs Interruption Risk",
          caption: "Match each workload's fault tolerance and predictability to the right purchasing option.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "On-Demand",
                statusNote: "Price: 100% | Commitment: None",
                cells: [
                  { label: "Zero interruption risk", highlight: "success" },
                  { label: "Best for spiky / new apps", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Savings Plans / Reserved / CUDs",
                statusNote: "Price: 28-70% | Commitment: 1-3 Years",
                cells: [
                  { label: "Zero interruption risk", highlight: "success" },
                  { label: "Best for steady 24/7 baseline", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Spot / Preemptible VMs",
                statusNote: "Price: 10-30% | Commitment: None",
                cells: [
                  { label: "2-min eviction warning", highlight: "warn" },
                  { label: "Best for stateless batch & CI", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "On-Demand", desc: "Default pay-as-you-go rate; ideal until you know your steady-state baseline." },
            { label: "Savings Plans / RIs / CUDs", desc: "Deep discounts in exchange for a 1- or 3-year hourly spend commitment." },
            { label: "Spot VMs", desc: "Massive 70-90% savings for workloads that can checkpoint and resume on eviction." }
          ],
          walkthroughSteps: [
            "Measure baseline CPU/memory for 2-4 weeks on On-Demand and right-size oversized VMs first.",
            "Cover the steady 24/7 baseline with 1-year Savings Plans or Reserved capacity.",
            "Offload interruptible batch, ML training, and CI jobs onto Spot VMs."
          ]
        },
        comparisonTable: {
          title: "Cloud Pricing & Cost Optimization Tools Across Providers",
          headers: ["Concept", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Commitment Discount", "Savings Plans / Reserved Instances", "Azure Savings Plan / Reservations", "Committed Use Discounts (CUDs)"],
            ["Spare Capacity", "EC2 Spot Instances", "Azure Spot VMs", "Spot VMs (formerly Preemptible)"],
            ["Cost Dashboard & Budgets", "AWS Cost Explorer & AWS Budgets", "Microsoft Cost Management", "Cloud Billing & Budgets"],
            ["Right-Sizing Advisor", "AWS Compute Optimizer", "Azure Advisor", "Active Assist / Recommender"]
          ]
        },
        examples: [
          {
            title: "Creating a Monthly Budget Alert via AWS CLI",
            description: "Sends an alert when actual or forecasted monthly spend exceeds 80% of a $2,000 budget.",
            language: "bash",
            code: `aws budgets create-budget \\
  --account-id 123456789012 \\
  --budget '{
    "BudgetName": "Prod-Monthly-Guardrail",
    "BudgetLimit": { "Amount": "2000", "Unit": "USD" },
    "TimeUnit": "MONTHLY",
    "BudgetType": "COST"
  }' \\
  --notifications-with-subscribers '[
    {
      "Notification": {
        "NotificationType": "FORECASTED",
        "ComparisonOperator": "GREATER_THAN",
        "Threshold": 80
      },
      "Subscribers": [{ "SubscriptionType": "EMAIL", "Address": "finops@acme.com" }]
    }
  ]'`
          }
        ],
        prosCons: {
          advantages: [
            "Turns fixed CapEx hardware purchases into variable OpEx aligned with actual demand",
            "30-90% savings available via Savings Plans, Spot, and storage lifecycle tiering",
            "Cost allocation tags let teams see the exact unit cost per feature or customer"
          ],
          disadvantages: [
            "Unmonitored auto-scaling or runaway loops can generate huge bills in hours",
            "Long-term 3-year commitments risk over-committing if architecture shifts to serverless",
            "Cross-AZ and internet egress fees are complex to forecast"
          ],
          useCases: [
            "Setting up FinOps chargeback/showback dashboards by `team` and `env` tags",
            "Cutting ML training and CI/CD runner costs by 75%+ with Spot VMs",
            "Automating S3/Blob/GCS lifecycle transitions to cold archive storage after 90 days"
          ]
        },
        examPoints: [
          "Spot Instances = cheapest (up to 90% off), interruptible with short notice; Reserved/Savings Plans = 1-3 yr commitment for steady workloads.",
          "Right-size BEFORE buying Reserved Instances/Savings Plans so you don't commit to wasted capacity.",
          "Ingress (into cloud) is generally free; Egress (out to internet or cross-region) costs money.",
          "Use Cost Allocation Tags + Budgets to catch anomalies early."
        ],
        relatedConceptIds: ["cloud-migration-governance", "cloud-compute-services", "cloud-storage-services"],
        quickRevision: [
          {
            id: "cloud-finops-q1",
            type: "Scenario",
            question: "A stateless image-resizing worker reads jobs from a queue and can safely retry if interrupted. Which pricing model saves the most money?",
            answer: "Spot Instances (AWS/Azure) or Spot VMs (GCP), saving up to 70-90% over On-Demand.",
            explanation:
              "Because the worker is stateless and queue-backed, an eviction notice simply returns the unacked message to the queue for another worker."
          },
          {
            id: "cloud-finops-q2",
            type: "Conceptual",
            question: "Why is data egress often called a 'hidden' cloud cost?",
            answer: "Uploading data into the cloud (ingress) is usually free, so teams overlook that downloading data to users or replicating across regions/clouds (egress) is billed per GB.",
            explanation:
              "Using a CDN (CloudFront/Cloudflare) in front of object storage dramatically reduces origin egress costs."
          }
        ]
      },
      {
        id: "cloud-migration-governance",
        title: "Cloud Migration (6 Rs) & Cloud Governance (Tagging, SCPs, Quotas, SOC2/GDPR/HIPAA)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Migration & Compliance",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Cloud migration moves legacy workloads to the cloud using the '6 Rs' framework (Rehost, Replatform, Refactor, Repurchase, Retain, Retire). Cloud governance enforces guardrails across multi-account organizations using Tagging, Service Control Policies (SCPs), Service Quotas, and compliance standards like SOC 2, GDPR, and HIPAA.",
        whyItExists:
          "Migrating a 10-year-old enterprise data center without a strategy leads to stalled projects and higher costs. Meanwhile, once dozens of teams share one cloud organization, manual reviews cannot stop someone from spinning up unencrypted databases or deploying outside the EU—automated governance guardrails are essential.",
        howItWorks:
          "1. The 6 Rs of Cloud Migration:\n   - **Rehost (Lift & Shift)**: Move VMs as-is to cloud VMs (fastest migration, least cloud-native savings).\n   - **Replatform (Lift, Tinker & Shift)**: Swap self-managed DBs for managed RDS/Cloud SQL without rewriting app code.\n   - **Refactor / Re-architect**: Redesign into microservices, containers, or serverless (highest agility, highest upfront effort).\n   - **Repurchase**: Replace custom legacy software with a SaaS product (e.g., CRM -> Salesforce).\n   - **Retain**: Keep on-premises for now (latency, mainframe, or regulatory reasons).\n   - **Retire**: Shut down unused legacy apps (often 10-20% of an enterprise portfolio!).\n2. Multi-Account Landing Zones & SCPs: Separate workloads into Prod, Staging, Dev, and Security accounts inside AWS Organizations / Azure Management Groups / GCP Resource Hierarchy. Attach **Service Control Policies (SCPs)** at the Organization/OU level to enforce hard guardrails (e.g., 'Nobody—not even account Admins—can deploy outside `eu-central-1` or disable CloudTrail').\n3. Tagging, Quotas & Compliance: Mandatory tags (`owner`, `env`, `cost-center`) enable cost tracking and auto-cleanup. Service Quotas prevent accidental runaway resource creation. Compliance frameworks (GDPR for EU data residency, HIPAA for US health PHI, SOC 2 for SaaS security controls) are enforced via continuous policy-as-code (AWS Config, Azure Policy, GCP Org Policy).",
        keyDetails: [
          "Rehost (Lift & Shift) is fastest for urgent data-center exits; Refactor unlocks true cloud elasticity and serverless cost savings.",
          "SCPs (AWS) / Azure Policy / GCP Organization Policies set the *maximum* permission boundary—even an account root/admin cannot bypass an SCP Deny.",
          "GDPR requires strict control over EU personal data residency and right-to-erasure; HIPAA requires a Business Associate Agreement (BAA) and encryption/auditing for PHI.",
          "Consistent tagging (`env`, `owner`, `project`) is the backbone of both FinOps and automated incident ownership."
        ],
        workedExample: {
          title: "Enforcing EU Data Residency & Guardrails with an Organization Policy",
          scenario:
            "A European fintech must guarantee under GDPR that no engineer in any of its 15 cloud accounts can ever launch VMs or store data outside Frankfurt (`eu-central-1`) or Ireland (`eu-west-1`).",
          expectedOutcome:
            "The platform team attaches an AWS SCP (or Azure Policy / GCP Org Policy `constraints/gcp.resourceLocations`) at the root Organization level denying all resource creation outside those two EU regions. Even if a developer has `AdministratorAccess` in a Dev account, any API call to `us-east-1` is immediately blocked."
        },
        visual: {
          title: "Enterprise Multi-Account Governance Hierarchy",
          caption: "Organization-level guardrails flow down to isolated Environment Accounts.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "org",
                title: "Organization Root + Guardrails (SCP / Org Policy)",
                subtitle: "AWS Orgs / Azure Mgmt Groups / GCP Org",
                items: ["Deny non-EU regions", "Protect CloudTrail & KMS"],
                tone: "warn"
              },
              {
                id: "sec",
                title: "Security & Log Archive Account",
                subtitle: "Immutable Audit",
                items: ["Central CloudTrail / SIEM", "Read-only for app teams"],
                tone: "error"
              },
              {
                id: "prod",
                title: "Production Account(s)",
                subtitle: "Strict CI/CD Deploy Only",
                items: ["Mandatory tags enforced", "Service Quotas tuned"],
                tone: "success"
              },
              {
                id: "dev",
                title: "Sandbox / Dev Account(s)",
                subtitle: "Isolated Experimentation",
                items: ["Budget caps enforced", "No access to Prod data"],
                tone: "accent"
              }
            ],
            links: [
              { from: "org", to: "sec", label: "Inherits SCP" },
              { from: "org", to: "prod", label: "Inherits SCP" },
              { from: "org", to: "dev", label: "Inherits SCP" }
            ]
          },
          components: [
            { label: "Organization Root", desc: "Top-level boundary enforcing non-negotiable security and region rules." },
            { label: "Security Account", desc: "Isolates audit logs so compromised app accounts cannot tamper with forensics." },
            { label: "Prod / Dev Accounts", desc: "Blast-radius isolation—an issue in Dev cannot impact Production." }
          ],
          walkthroughSteps: [
            "Group cloud accounts/projects into Organizational Units (Security, Prod, Dev).",
            "Apply SCPs / Org Policies at the root to block risky regions and protect audit logging.",
            "Enforce tagging and compliance rules automatically using AWS Config / Azure Policy."
          ]
        },
        comparisonTable: {
          title: "The 6 Rs of Cloud Migration",
          headers: ["Strategy", "Nickname", "Effort & Cost", "Cloud Benefit", "Example"],
          rows: [
            ["Rehost", "Lift & Shift", "Low", "Fast exit, basic savings", "Migrate VMware VMs to EC2/Azure VMs"],
            ["Replatform", "Lift, Tinker & Shift", "Medium", "Managed ops, better scaling", "Move self-hosted MySQL to Amazon RDS"],
            ["Refactor", "Re-architect", "High", "Maximum agility & cloud-native", "Split monolith into K8s / Serverless"],
            ["Repurchase", "Drop & Shop", "Low-Medium", "Zero maintenance", "Replace custom ticketing with SaaS"],
            ["Retain", "Revisit Later", "None", "Avoids risky rewrites", "Keep regulated mainframe on-prem"],
            ["Retire", "Decommission", "Very Low", "Instant 100% cost savings", "Turn off redundant legacy reporting servers"]
          ]
        },
        examples: [
          {
            title: "AWS Service Control Policy (SCP) Blocking Non-EU Regions",
            description: "Organization-wide guardrail that denies launching resources outside `eu-central-1` and `eu-west-1`.",
            language: "text",
            code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyNonEURegions",
      "Effect": "Deny",
      "NotAction": ["iam:*", "organizations:*", "sts:*", "cloudfront:*"],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": ["eu-central-1", "eu-west-1"]
        }
      }
    }
  ]
}`
          }
        ],
        prosCons: {
          advantages: [
            "Multi-account isolation limits blast radius if a single Dev account is compromised",
            "SCPs and Org Policies enforce compliance 24/7 without slowing down developers",
            "The 6 Rs prevent trying to refactor every legacy app at once"
          ],
          disadvantages: [
            "Lift-and-Shift (Rehost) often costs more initially than on-prem until right-sized",
            "Overly restrictive SCPs can block legitimate global services (like IAM or CloudFront) if `NotAction` is misconfigured",
            "Cross-account networking requires careful hub-and-spoke (Transit Gateway) design"
          ],
          useCases: [
            "Migrating an on-prem data center before a colocation lease expires (Rehost + Replatform)",
            "Enforcing GDPR data residency and HIPAA encryption across 50+ engineering teams",
            "Cleaning up orphaned cloud resources automatically via mandatory `owner` and `ttl` tags"
          ]
        },
        examPoints: [
          "6 Rs: Rehost (Lift & Shift), Replatform (Managed DB/PaaS), Refactor (Cloud-native rewrite), Repurchase (SaaS), Retain, Retire.",
          "SCPs define the maximum allowed permissions for an account—they do NOT grant permissions, they only restrict them.",
          "SOC 2 = security/availability controls for SaaS; GDPR = EU personal data privacy & residency; HIPAA = US healthcare PHI protection.",
          "Always isolate Prod, Dev, and Security Audit Logs into separate accounts/projects."
        ],
        relatedConceptIds: ["cloud-iam-security", "cloud-cost-finops", "cloud-encryption-kms"],
        quickRevision: [
          {
            id: "cloud-gov-q1",
            type: "Comparison",
            question: "What is the difference between Rehost and Replatform in cloud migration?",
            answer: "Rehost moves an application to cloud VMs with zero changes (Lift & Shift); Replatform makes small optimizations—like moving from self-managed Postgres to managed RDS—without rewriting app code.",
            explanation:
              "Replatform gives you managed backups and patching for minimal extra effort."
          },
          {
            id: "cloud-gov-q2",
            type: "Conceptual",
            question: "Does an AWS Service Control Policy (SCP) grant permissions to IAM users in a member account?",
            answer: "No. An SCP only sets the maximum permission boundary; an IAM user still needs an explicit Allow from an IAM policy inside their account.",
            explanation:
              "Effective permissions are the intersection of the SCP and the account's IAM policies."
          }
        ]
      },
      {
        id: "cloud-aws-azure-gcp",
        title: "AWS vs Microsoft Azure vs Google Cloud Platform (GCP): Complete Service & Trade-Off Guide",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Multi-Cloud Architecture",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP) are the 'Big Three' hyperscale cloud providers. While all three offer core compute, storage, networking, and AI services, they differ in developer ergonomics, enterprise integration, pricing models, and flagship strengths.",
        whyItExists:
          "Software engineers and architects frequently evaluate which cloud fits a project, or work in multi-cloud environments (e.g., Azure AD for identity, GCP BigQuery for analytics, AWS for core microservices). Knowing the exact service equivalents and architectural trade-offs prevents costly mismatches.",
        howItWorks:
          "1. **AWS (Amazon Web Services)**: Market leader (~31% share) with the largest service catalog (200+ services) and deepest ecosystem. Excels in breadth, maturity, and fine-grained IAM/networking control, though its console and naming can feel complex.\n2. **Microsoft Azure**: Second largest (~24% share) and dominant in enterprises already using Windows Server, Active Directory (Entra ID), .NET, and Microsoft 365. Offers strong hybrid cloud (Azure Arc) and seamless Enterprise Agreements.\n3. **Google Cloud Platform (GCP)**: Third largest (~11% share) with Google-grade global fiber networking, the cleanest developer UX, and industry-leading Kubernetes (GKE), Data/Analytics (BigQuery), and AI/TPU infrastructure. Also offers automatic sustained-use and per-second billing friendliness.\n4. **Multi-Cloud Strategy**: Avoid naive 'run the exact same app on 2 clouds simultaneously' unless legally mandated (very high complexity + egress fees). Instead, use **Best-of-Breed** multi-cloud (e.g., AWS app + GCP BigQuery) or **Portable Abstractions** (Terraform + Kubernetes + OpenTelemetry).",
        keyDetails: [
          "AWS strengths: broadest service catalog, mature serverless (Lambda) & S3 ecosystem, largest talent pool.",
          "Azure strengths: Microsoft Entra ID, hybrid cloud, Windows/.NET workloads, OpenAI Service integration.",
          "GCP strengths: BigQuery serverless analytics, GKE (Kubernetes), global VPC routing, Cloud Run, Vertex AI/TPUs.",
          "Multi-cloud portability relies on open standards: Terraform (IaC), Kubernetes (Compute), PostgreSQL/Kafka (Data), and OpenTelemetry (Observability)."
        ],
        workedExample: {
          title: "Selecting the Right Cloud Provider for Three Different Startups",
          scenario:
            "Three teams ask for a cloud recommendation: (A) A 500-person enterprise running .NET + Active Directory, (B) A data/ML startup running petabyte-scale SQL analytics + Kubernetes, (C) A consumer SaaS needing the widest managed services and third-party SaaS integrations.",
          expectedOutcome:
            "Team A chooses **Azure** for native Entra ID SSO and Windows/SQL Server licensing benefits. Team B chooses **GCP** for BigQuery, GKE Autopilot, and TPU/GPU pricing. Team C chooses **AWS** for S3/Lambda/RDS maturity and ecosystem support."
        },
        visual: {
          title: "Core Service Mapping Across AWS, Azure, and GCP",
          caption: "Every hyperscaler provides equivalent building blocks under different service names.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "aws",
                title: "AWS",
                subtitle: "Breadth & Ecosystem",
                items: ["EC2 / Lambda / EKS", "S3 / RDS / DynamoDB", "VPC / IAM / CloudWatch"],
                tone: "warn"
              },
              {
                id: "azure",
                title: "Microsoft Azure",
                subtitle: "Enterprise & Hybrid",
                items: ["VMs / Functions / AKS", "Blob / Azure SQL / Cosmos", "VNet / Entra ID / Monitor"],
                tone: "accent"
              },
              {
                id: "gcp",
                title: "Google Cloud (GCP)",
                subtitle: "K8s, Data & Global Net",
                items: ["GCE / Cloud Run / GKE", "GCS / Cloud SQL / Spanner", "Global VPC / IAM / BigQuery"],
                tone: "success"
              }
            ],
            links: [
              { from: "aws", to: "azure", label: "Portable via Terraform + K8s", bidirectional: true },
              { from: "azure", to: "gcp", label: "Portable via OTel + Containers", bidirectional: true }
            ]
          },
          components: [
            { label: "AWS", desc: "Broadest catalog and partner ecosystem; regional VPCs by default." },
            { label: "Microsoft Azure", desc: "Deepest Microsoft/Entra ID integration and enterprise hybrid tooling." },
            { label: "Google Cloud (GCP)", desc: "Global VPCs, BigQuery analytics, and industry-leading Kubernetes (GKE)." }
          ],
          walkthroughSteps: [
            "Map workload needs across Compute, Storage, Database, Identity, and Analytics.",
            "Evaluate existing team skills, licensing (e.g., Windows/SQL Server), and data-gravity.",
            "Use open standards (Terraform, Docker/K8s, OTel) wherever avoiding deep lock-in matters."
          ]
        },
        comparisonTable: {
          title: "Complete AWS vs Azure vs GCP Service Reference Matrix",
          headers: ["Category", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Virtual Machines", "Amazon EC2", "Azure Virtual Machines", "Compute Engine (GCE)"],
            ["Serverless Functions", "AWS Lambda", "Azure Functions", "Cloud Run Functions"],
            ["Serverless Containers", "AWS Fargate / App Runner", "Azure Container Apps", "Google Cloud Run"],
            ["Managed Kubernetes", "Amazon EKS", "Azure Kubernetes Service (AKS)", "Google Kubernetes Engine (GKE)"],
            ["Object Storage", "Amazon S3", "Azure Blob Storage", "Cloud Storage (GCS)"],
            ["Managed Relational DB", "Amazon RDS / Aurora", "Azure SQL / PostgreSQL", "Cloud SQL / AlloyDB"],
            ["Global NoSQL / NewSQL", "DynamoDB", "Azure Cosmos DB", "Firestore / Cloud Spanner"],
            ["Data Warehouse", "Amazon Redshift", "Azure Synapse / Fabric", "BigQuery"],
            ["Virtual Network", "Amazon VPC (Regional)", "Azure VNet (Regional)", "VPC (Global!)"],
            ["CDN & DNS", "CloudFront / Route 53", "Azure Front Door / DNS", "Cloud CDN / Cloud DNS"],
            ["IAM & Identity", "AWS IAM / IAM Identity Center", "Microsoft Entra ID + Azure RBAC", "Cloud IAM"],
            ["KMS & Secrets", "AWS KMS / Secrets Manager", "Azure Key Vault", "Cloud KMS / Secret Manager"]
          ]
        },
        examples: [
          {
            title: "Listing Running Compute Instances Across All Three CLIs",
            description: "Side-by-side CLI commands for listing VMs in AWS, Azure, and GCP.",
            language: "bash",
            code: `# AWS CLI: List EC2 instances
aws ec2 describe-instances --query "Reservations[*].Instances[*].[InstanceId,State.Name]" --output table

# Azure CLI: List Virtual Machines
az vm list --show-details --output table

# GCP CLI: List Compute Engine instances
gcloud compute instances list`
          }
        ],
        prosCons: {
          advantages: [
            "Choosing the right primary cloud cuts engineering friction and leverages existing licensing/skills",
            "Best-of-breed multi-cloud lets teams pair e.g. GCP BigQuery with AWS core services",
            "Open standards (Terraform, Kubernetes, OTel) reduce switching costs"
          ],
          disadvantages: [
            "Active-active multi-cloud for a single app multiplies complexity, latency, and egress bills",
            "Least-common-denominator multi-cloud means missing out on great managed services like DynamoDB or BigQuery",
            "Team must maintain security, IAM, and billing expertise across multiple consoles"
          ],
          useCases: [
            "Enterprise M&A: integrating an acquired company on GCP into a parent company on Azure",
            "Disaster recovery or regulatory diversification for tier-1 financial institutions",
            "Using GCP BigQuery / Vertex AI for analytics while running core e-commerce on AWS"
          ]
        },
        examPoints: [
          "GCP VPCs are global by default (subnets are regional); AWS VPCs and Azure VNets are regional.",
          "Key differentiators: AWS = breadth & maturity; Azure = Entra ID & enterprise/hybrid; GCP = BigQuery, GKE, & global networking.",
          "Memorize the core 1-to-1 mappings: S3 = Blob = GCS; EC2 = Azure VM = GCE; Lambda = Functions = Cloud Run Functions; EKS = AKS = GKE.",
          "True multi-cloud works best with portable layers (Terraform, Kubernetes, OpenTelemetry), not by duplicating proprietary PaaS."
        ],
        relatedConceptIds: ["cloud-iam-security", "cloud-iac-terraform", "cloud-kubernetes"],
        quickRevision: [
          {
            id: "cloud-multi-q1",
            type: "Comparison",
            question: "What is a major architectural difference between a GCP VPC and an AWS VPC?",
            answer: "A GCP VPC is global (spanning all regions, with regional subnets), whereas an AWS VPC is confined to a single Region.",
            explanation:
              "In GCP, VMs in `us-central1` and `europe-west1` inside the same VPC can communicate over Google's private backbone without setting up VPC Peering."
          },
          {
            id: "cloud-multi-q2",
            type: "Scenario",
            question: "A company wants to avoid cloud vendor lock-in. What is the most practical way to stay portable without losing productivity?",
            answer: "Use open, portable abstractions for core layers—Terraform for IaC, Docker/Kubernetes for compute, PostgreSQL/Kafka for data, and OpenTelemetry for observability.",
            explanation:
              "Trying to run an app simultaneously across two clouds adds massive cost and latency; designing for portability with open standards gives you leverage without daily multi-cloud overhead."
          }
        ]
      }
    ]
  }
];
