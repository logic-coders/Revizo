import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_CLOUD: Record<string, McqUpgrade> = {
  "cloud-intro-q1": {
    options: [
      "Organizations shift software engineering payroll into hardware depreciation schedules spread over five years",
      "Cloud providers waive recurring compute charges once a customer commits to a multi-year enterprise license",
      "Organizations replace upfront hardware purchases (CapEx) with recurring, usage-based fees for compute and storage (OpEx)",
      "Workloads move from metered utility billing to fixed, one-time capital purchases of dedicated cloud racks",
    ],
    correctOptionIndex: 2,
  },
  "cloud-intro-q2": {
    options: [
      "Purchase 1-year or 3-year Reserved Instances / Savings Plans (AWS/Azure) or Committed Use Discounts (GCP)",
      "Move the primary production database to Spot Instances / Preemptible VMs for maximum 70-90% discounts",
      "Convert the database to On-Demand Serverless functions so it scales to zero between individual queries",
      "Schedule automatic nightly stop/start snapshots while keeping all primary storage volumes provisioned",
    ],
    correctOptionIndex: 0,
  },
  "cloud-char-q1": {
    options: [
      "Rapid Elasticity (auto-scaling)",
      "On-Demand Self-Service (portals)",
      "Measured Service (usage billing)",
      "Resource Pooling (multi-tenancy)",
    ],
    correctOptionIndex: 3,
  },
  "cloud-char-q2": {
    options: [
      "Scalability applies only to horizontal VM scaling, whereas Rapid Elasticity applies only to vertical CPU/RAM upgrades",
      "Scalability means a system can handle growth; Rapid Elasticity means it automatically expands and shrinks in near real time with demand",
      "Rapid Elasticity requires manual capacity planning tickets, whereas Scalability automatically provisions spare hosts overnight",
      "Scalability guarantees zero latency spikes across regions, whereas Rapid Elasticity strictly caps resource usage to fixed quotas",
    ],
    correctOptionIndex: 1,
  },
  "cloud-dp-q1": {
    options: [
      "Parallel computing connects separate servers across WAN links, whereas distributed computing runs threads on a single CPU core",
      "Parallel computing requires asynchronous REST APIs, whereas distributed computing synchronizes exclusively through shared L3 cache",
      "Parallel computing shares memory on one machine; distributed computing uses separate networked machines",
      "Parallel computing is limited to GPU matrix math, whereas distributed computing cannot run concurrent compute tasks",
    ],
    correctOptionIndex: 2,
  },
  "cloud-dp-q2": {
    options: [
      "No; cloud computing is an on-demand, pay-as-you-go service delivery model built on top of distributed computing",
      "Yes; the terms are interchangeable because both require public internet access and multi-tenant billing",
      "No; distributed computing relies on hypervisors and SaaS portals, whereas cloud computing runs solely on bare-metal clusters",
      "Yes; every distributed peer-to-peer network automatically satisfies NIST cloud service characteristics",
    ],
    correctOptionIndex: 0,
  },
  "cloud-sm-q1": {
    options: [
      "The cloud provider patches the OS in both IaaS and PaaS, while customers only patch application dependencies",
      "The customer patches the OS in both IaaS and PaaS, while the cloud provider only patches hypervisor firmware",
      "In IaaS, the cloud provider patches the OS; in PaaS, the customer patches the OS",
      "In IaaS, the customer patches the OS; in PaaS, the cloud provider patches the OS",
    ],
    correctOptionIndex: 3,
  },
  "cloud-sm-q2": {
    options: [
      "Dedicated Bare-Metal Host with manual horizontal auto-scaling",
      "FaaS (Serverless), such as AWS Lambda, Azure Functions, or GCP Cloud Functions",
      "IaaS Virtual Machine running 24/7 with an attached SSD block volume",
      "Managed Kubernetes cluster (EKS/AKS/GKE) with a multi-node worker pool",
    ],
    correctOptionIndex: 1,
  },
  "cloud-dm-q1": {
    options: [
      "Multi-Cloud",
      "Community Cloud",
      "Hybrid Cloud",
      "Private Cloud",
    ],
    correctOptionIndex: 2,
  },
  "cloud-dm-q2": {
    options: [
      "Hybrid Cloud combines private and public clouds, while Multi-Cloud uses two or more public cloud providers (e.g., AWS + GCP)",
      "Multi-Cloud requires an on-premises mainframe, while Hybrid Cloud runs strictly inside one vendor's multiple regions",
      "Hybrid Cloud uses Kubernetes across vendors, while Multi-Cloud only connects virtual private clouds within AWS",
      "Multi-Cloud replaces public cloud IAM with Active Directory, while Hybrid Cloud forbids encrypted VPN interconnects",
    ],
    correctOptionIndex: 0,
  },
  "cloud-virt-q1": {
    options: [
      "Type 1 hypervisors run inside a general-purpose desktop OS, simplifying third-party driver installation",
      "Type 1 hypervisors automatically share the host OS kernel across guest VMs like Linux containers",
      "Type 1 hypervisors remove the need for CPU virtualization extensions and allow live bare-metal patching without isolation",
      "Type 1 hypervisors run directly on physical hardware without a host OS, reducing overhead and offering stronger security",
    ],
    correctOptionIndex: 3,
  },
  "cloud-virt-q2": {
    options: [
      "Full virtualization requires recompiling the guest kernel, while paravirtualization emulates legacy BIOS interrupts for unmodified OSes",
      "Full virtualization runs unmodified guest OSes via trapping; paravirtualization modifies the guest for hypercalls",
      "Full virtualization shares one OS kernel across containers, while paravirtualization isolates workloads using dedicated physical CPUs",
      "Full virtualization works only on ARM hosts, while paravirtualization works only with Type 2 hosted hypervisors",
    ],
    correctOptionIndex: 1,
  },
  "cloud-cvm-q1": {
    options: [
      "Namespaces (isolation) and Control Groups / cgroups (resource limits)",
      "Hypercalls (isolation) and UnionFS (CPU/RAM quotas)",
      "iptables (isolation) and systemd units (memory limits)",
      "Virtual NICs (isolation) and SELinux contexts (CPU throttling)",
    ],
    correctOptionIndex: 0,
  },
  "cloud-cvm-q2": {
    options: [
      "When you want sub-second startup times and minimal image sizes for stateless HTTP microservices",
      "When you need dense packing of hundreds of homogeneous Linux processes sharing one host kernel",
      "When you need a different OS kernel or stronger hardware-level isolation for untrusted code",
      "When you want CI/CD pipelines to deploy immutable artifacts without provisioning guest operating systems",
    ],
    correctOptionIndex: 2,
  },
  "qr-reg-1": {
    options: [
      "A Region is a single server rack with shared power, while an AZ spans multiple continents for CDN caching",
      "A Region is a VPC subnet CIDR block, while an AZ is a public IP range assigned to a load balancer",
      "An AZ groups multiple independent Regions together under a single global billing boundary",
      "A Region is a broad geographic area; an AZ is an isolated data center cluster inside that Region",
    ],
    correctOptionIndex: 3,
  },
  "qr-reg-2": {
    options: [
      "On a separate EC2/VM host inside the same data center rack and Availability Zone",
      "In a different Availability Zone (AZ) within the same Region (synchronous replication)",
      "In a cross-continent Region using nightly asynchronous backups to object storage",
      "Inside the same VM as a second container sharing the attached block volume",
    ],
    correctOptionIndex: 1,
  },
  "qr-comp-1": {
    options: [
      "Spot VMs suit interruptible batch/CI jobs; Reserved Instances suit steady 24/7 production",
      "Use Spot VMs for primary transactional databases and Reserved Instances for temporary one-off test scripts",
      "Use Spot VMs whenever you require strict zero-interruption SLAs and Reserved Instances only for elastic spikes",
      "Use Spot VMs to bypass VPC egress fees and Reserved Instances to get automatic multi-region failover",
    ],
    correctOptionIndex: 0,
  },
  "qr-comp-2": {
    options: [
      "Vertical scaling adds more VM instances behind a load balancer, while horizontal scaling upgrades CPU/RAM on one VM",
      "Vertical scaling eliminates downtime during restarts, while horizontal scaling requires a single stateful host",
      "Vertical scaling increases CPU/RAM on a single VM, while horizontal scaling adds more VM instances behind a load balancer",
      "Vertical scaling applies only to cloud storage tiers, while horizontal scaling applies only to DNS routing policies",
    ],
    correctOptionIndex: 2,
  },
  "qr-stor-1": {
    options: [
      "Object Storage attaches directly as a POSIX boot volume for low-latency OS paging and database WAL writes",
      "Object Storage guarantees sub-millisecond random 4 KB block overwrites inside a single running VM",
      "Block Storage replicates globally to edge CDN POPs automatically without needing a load balancer",
      "It scales virtually infinitely across AZs (~99.999999999% durability) and serves over HTTP/CDN cheaply",
    ],
    correctOptionIndex: 3,
  },
  "qr-stor-2": {
    options: [
      "Instance-attached Block Storage (Amazon EBS / Azure Managed Disk)",
      "Managed File Storage (Amazon EFS, Azure Files, or Google Cloud Filestore)",
      "Cold Archive Object Storage (S3 Glacier Deep Archive / Azure Archive)",
      "Local Ephemeral NVMe Instance Store (high-speed scratch disk)",
    ],
    correctOptionIndex: 1,
  },
  "qr-vpc-1": {
    options: [
      "Its route table: a Public Subnet routes 0.0.0.0/0 to an Internet Gateway (IGW), whereas a Private Subnet does not",
      "Its Security Group: a Public Subnet allows inbound port 80/443, whereas a Private Subnet blocks all TCP ports",
      "Its CIDR mask size: Public Subnets must use /16 ranges, whereas Private Subnets must use /24 or smaller",
      "Its IAM policy: Public Subnets attach a wildcard read role, whereas Private Subnets require KMS encryption",
    ],
    correctOptionIndex: 0,
  },
  "qr-vpc-2": {
    options: [
      "When both VPCs need unrestricted bidirectional full-mesh routing across every subnet and ephemeral port",
      "When you need to connect on-premises data centers over a public broadband internet tunnel",
      "When exposing a single service/port privately, or when VPCs have overlapping CIDR ranges",
      "When you want to enable transitive routing across three or more peered VPCs without a hub",
    ],
    correctOptionIndex: 2,
  },
  "qr-lb-1": {
    options: [
      "When you need HTTP/HTTPS path-based routing (e.g., /api vs /images) and cookie-based sticky sessions",
      "When you need host-header routing across microservices and built-in WAF inspection of JSON bodies",
      "When you want to rewrite HTTP response headers and terminate OIDC user login flows at the load balancer",
      "When you need non-HTTP protocols (TCP/UDP), static IP addresses, or ultra-low latency at very high throughput",
    ],
    correctOptionIndex: 3,
  },
  "qr-lb-2": {
    options: [
      "Scalability handles higher load; Elasticity auto-scales up and down in real time with demand",
      "Scalability is paying only for reserved capacity, while Elasticity is disabling autoscaling during traffic surges",
      "Elasticity means adding more read replicas manually, while Scalability means shrinking idle VMs automatically every minute",
      "Elasticity only applies to cold storage tiers, while Scalability only applies to network bandwidth limits",
    ],
    correctOptionIndex: 0,
  },
  "qr-db-1": {
    options: [
      "Multi-AZ uses asynchronous replication for read scaling, while Read Replicas use synchronous replication for automatic failover",
      "Multi-AZ uses sync replication for HA failover; Read Replicas use async replication for read scaling",
      "Both Multi-AZ standbys and Read Replicas accept concurrent write traffic directly from the application tier",
      "Multi-AZ operates only across separate Regions, while Read Replicas must reside in the same server rack as the primary",
    ],
    correctOptionIndex: 1,
  },
  "qr-db-2": {
    options: [
      "Yes, because OLTP relational databases are optimized for multi-terabyte columnar aggregations alongside checkout writes",
      "Yes, simply disable automated backups and increase the primary RDS IOPS limit during business hours",
      "No; offload the historical data to a Cloud Data Warehouse such as BigQuery, Redshift, or Azure Synapse",
      "No; copy the 10 TB of logs into a client-side Redis cache inside the web server subnet",
    ],
    correctOptionIndex: 2,
  },
  "qr-faas-1": {
    options: [
      "A DNS TTL expiration between the CDN and the VPC Internet Gateway, eliminated by switching from IPv4 to IPv6",
      "Reaching the IAM policy size limit on an execution role, reduced by storing static access keys in environment variables",
      "Synchronous replication lag between Multi-AZ object storage buckets, fixed by enabling Read Replicas",
      "No warm container exists, so the provider boots a microVM and runtime (cut via provisioned concurrency)",
    ],
    correctOptionIndex: 3,
  },
  "qr-faas-2": {
    options: [
      "Containers or VMs (such as ECS/Fargate, GKE, or EC2/Spot VMs)",
      "AWS Lambda with a single synchronous API Gateway integration",
      "Static object storage event scripts hosted on a CDN edge worker",
      "Cloud Functions triggered per frame with 15-minute execution caps",
    ],
    correctOptionIndex: 0,
  },
  "cloud-iam-q1": {
    options: [
      "Yes, because group-level wildcard policies always take precedence over user inline policies",
      "No; in cloud IAM, an Explicit Deny always overrides any Allow",
      "Yes, if the user specifies the bucket ARN explicitly instead of using a wildcard resource",
      "Yes, because inline policies only apply to the AWS CLI and not console or SDK requests",
    ],
    correctOptionIndex: 1,
  },
  "cloud-iam-q2": {
    options: [
      "Security Groups operate at Layer 7 HTTP only, whereas NACLs inspect raw Ethernet frames",
      "Security Groups are stateless and block outbound traffic by default, whereas NACLs automatically track TCP state",
      "Security Groups are stateful (auto-allowing return traffic for active connections), whereas NACLs are stateless",
      "NACLs apply only to individual ENIs, whereas Security Groups apply to entire VPC Route Tables",
    ],
    correctOptionIndex: 2,
  },
  "cloud-iam-q3": {
    options: [
      "AWS patches the Linux kernel for both EC2 and RDS because both run inside AWS data centers",
      "The customer patches the Linux kernel for both EC2 and RDS to retain root SSH compliance control",
      "AWS patches EC2 kernels, whereas the customer SSHes into RDS to apply kernel updates",
      "Customer patches the EC2 (IaaS) OS kernel; AWS patches the RDS (PaaS) OS and engine",
    ],
    correctOptionIndex: 3,
  },
  "cloud-kms-q1": {
    options: [
      "Large payloads are slow and hit KMS size limits (e.g., 4 KB), so a local DEK encrypts data and KMS wraps the DEK",
      "KMS can only verify SHA-256 checksums and cannot perform symmetric AES encryption on any key material",
      "Envelope encryption avoids storing any ciphertext keys alongside data by embedding plaintext passwords in IAM roles",
      "Direct KMS encryption bypasses TLS in transit, whereas Envelope Encryption transmits files unencrypted to regional edge caches",
    ],
    correctOptionIndex: 0,
  },
  "cloud-kms-q2": {
    options: [
      "Provider-managed keys require customers to manually rotate key material every 30 days, while CMKs cannot be rotated",
      "CMKs let you control policies, rotation, revocation, and cross-account access; provider keys are automatic",
      "Provider-managed keys use asymmetric RSA-4096 exclusively, while CMKs only allow unencrypted S3 buckets",
      "A CMK can be exported as plaintext whenever needed, while provider-managed keys live only on developer laptops",
    ],
    correctOptionIndex: 1,
  },
  "cloud-ha-q1": {
    options: [
      "High Availability guarantees zero downtime with active-active parallel hardware, whereas Fault Tolerance allows hours of recovery after outages",
      "High Availability only covers application bugs, whereas Fault Tolerance only covers DNS TTL misconfigurations",
      "HA cuts downtime via fast failover; Fault Tolerance gives zero downtime via parallel redundancy and instant cutover",
      "Fault Tolerance is achieved using cold nightly backups, whereas High Availability requires synchronous multi-continent clusters",
    ],
    correctOptionIndex: 2,
  },
  "cloud-ha-q2": {
    options: [
      "Multi-Region cannot replicate relational databases at all, whereas Multi-AZ automatically runs active-active writes across continents",
      "Multi-AZ eliminates the need for backups or IAM policies, whereas Multi-Region requires manual BGP peering per subnet",
      "Multi-Region guarantees under 1 ms synchronous replication latency, whereas Multi-AZ adds high cross-ocean data egress charges",
      "Multi-AZ is cheaper, supports <2 ms sync replication, and covers most failures without multi-region complexity",
    ],
    correctOptionIndex: 3,
  },
  "cloud-dr-q1": {
    options: [
      "RPO is 5 minutes; RTO is 20 minutes",
      "RTO is 5 minutes; RPO is 20 minutes",
      "MTBF is 5 minutes; MTTR is 20 minutes",
      "SLA is 5 minutes; SLI is 20 minutes",
    ],
    correctOptionIndex: 0,
  },
  "cloud-dr-q2": {
    options: [
      "In Pilot Light, a scaled-down full stack stays running continuously; in Warm Standby, all servers and databases stay completely off",
      "Pilot Light keeps only DB replication running; Warm Standby keeps a scaled-down full stack running",
      "In Pilot Light, backups are only copied weekly to tape; in Warm Standby, both regions run at 100% full production capacity",
      "Pilot Light requires active-active multi-region writes, whereas Warm Standby works exclusively within one Availability Zone",
    ],
    correctOptionIndex: 1,
  },
  "cloud-obs-q1": {
    options: [
      "Check CloudWatch for IAM API audit trails, and CloudTrail for container CPU/memory graphs and latency alarms",
      "Check CloudWatch for automated DNS failover, and CloudTrail for VPC packet-level firewall blocking",
      "Check CloudWatch for resource metrics (CPU, latency) and app logs, and CloudTrail to audit who made cloud API calls",
      "Use CloudTrail for real-time application stdout streaming, and CloudWatch solely for billing invoice exports",
    ],
    correctOptionIndex: 2,
  },
  "cloud-obs-q2": {
    options: [
      "Centralized logs cannot store timestamps or HTTP status codes from containerized processes",
      "Distributed tracing replaces the need for TLS encryption between internal microservice endpoints",
      "Distributed tracing automatically patches slow SQL queries without modifying application code",
      "A shared Trace ID links upstream timeouts directly to the slow downstream service or DB query",
    ],
    correctOptionIndex: 3,
  },
  "cloud-cicd-q1": {
    options: [
      "To test on a small share (e.g., 5%) of live users and limit blast radius before full rollout",
      "When you need to cut 100% of users over simultaneously from old to new hardware in a single atomic DNS switch",
      "When you want to wipe the production database schema and rebuild all tables during a scheduled maintenance window",
      "When you lack load balancers and must SSH into each host to overwrite binaries in place",
    ],
    correctOptionIndex: 0,
  },
  "cloud-cicd-q2": {
    options: [
      "OIDC permanently bypasses all IAM permission boundaries so deployment jobs never encounter access-denied errors",
      "OIDC issues short-lived tokens scoped to a specific repo/branch, eliminating leaked long-lived secret keys",
      "Static IAM access keys cannot invoke Terraform or cloud CLI tools inside Linux CI runners",
      "OIDC automatically encrypts container images in object storage without needing KMS keys",
    ],
    correctOptionIndex: 1,
  },
  "cloud-iac-q1": {
    options: [
      "Terraform refuses to parse .tf HCL files unless a remote S3 bucket is configured for compilation",
      "Local state files omit resource IDs and force Terraform to destroy and recreate all cloud resources on every plan",
      "A remote backend provides a shared source of truth and locks state during apply to prevent concurrent corruption",
      "Storing state remotely hides cloud provider API credentials from the CI/CD runner by compiling them into plaintext binaries",
    ],
    correctOptionIndex: 2,
  },
  "cloud-iac-q2": {
    options: [
      "Run terraform apply -auto-approve immediately so state stays synchronized with your Git branch",
      "Delete terraform.tfstate locally so Terraform skips replacing the database on the next run",
      "Run terraform destroy first to clear the lock before recreating the database cluster manually",
      "Stop, inspect the immutable attribute causing replacement, and use snapshots or prevent_destroy",
    ],
    correctOptionIndex: 3,
  },
  "cloud-k8s-q1": {
    options: [
      "Pod IPs are ephemeral on crash/redeploy; a Service gives a stable DNS name and VIP to healthy Pods",
      "Pods cannot communicate over TCP/IP internally without an external cloud load balancer attached to every container",
      "A Service assigns static public internet IPv4 addresses to every individual worker node in the cluster",
      "Pod IPs change only during major Kubernetes upgrades, so Services exist solely to encrypt container filesystem volumes",
    ],
    correctOptionIndex: 0,
  },
  "cloud-k8s-q2": {
    options: [
      "Choose serverless containers when you need custom kernel modules, DaemonSets, and multi-cloud service mesh control",
      "Serverless fits small teams/APIs wanting zero cluster ops; K8s fits custom scheduling, portability, or meshes",
      "Choose Kubernetes whenever you want to pay per 100 ms of HTTP request time with zero control-plane configuration",
      "Choose serverless containers only for stateful clustered databases that require custom bare-metal storage drivers",
    ],
    correctOptionIndex: 1,
  },
  "cloud-finops-q1": {
    options: [
      "On-Demand Instances with Dedicated Tenancy (per-second billing)",
      "3-Year All-Upfront Reserved Instances / Committed Use Discounts",
      "Spot Instances (AWS/Azure) or Spot VMs (GCP), saving up to 70-90%",
      "Dedicated Bare-Metal Hosts with Bring-Your-Own-License pricing",
    ],
    correctOptionIndex: 2,
  },
  "cloud-finops-q2": {
    options: [
      "Cloud providers bill ingress traffic at triple the egress rate whenever TLS encryption is enabled",
      "Cross-region replication is always free, whereas reading objects inside the same AZ incurs flat monthly surcharges",
      "Data egress charges only appear when using private VPC Peering rather than public internet transfers",
      "Ingress is usually free, so teams overlook per-GB fees for outbound user or cross-region transfers",
    ],
    correctOptionIndex: 3,
  },
  "cloud-gov-q1": {
    options: [
      "Rehost lifts VMs as-is; Replatform swaps in managed services (e.g., RDS) without rewriting app code",
      "Rehost rewrites the entire monolith into serverless functions; Replatform moves VMs with zero configuration changes",
      "Rehost retires unused legacy software permanently; Replatform buys new on-premises hardware for hybrid hosting",
      "Rehost upgrades OS licenses across regions; Replatform keeps the database on-premises while rewriting the frontend in React",
    ],
    correctOptionIndex: 0,
  },
  "cloud-gov-q2": {
    options: [
      "Yes; attaching an SCP to an Organizational Unit automatically grants those permissions to every member IAM user",
      "No; SCPs cap maximum permissions, so users still need an Allow from an account IAM policy",
      "Yes; an SCP overrides missing IAM policies for member accounts, except when targeting root users or S3 buckets",
      "No; SCPs apply only to consolidated billing dashboards and cannot restrict IAM API actions in member accounts",
    ],
    correctOptionIndex: 1,
  },
  "cloud-multi-q1": {
    options: [
      "An AWS VPC spans globally across every region automatically, whereas a GCP VPC is restricted to one Availability Zone",
      "GCP VPCs cannot contain private subnets, whereas AWS VPCs disallow Internet Gateways",
      "A GCP VPC is global (spanning regions with regional subnets), whereas an AWS VPC is scoped to a single Region",
      "An AWS VPC uses flat Layer 2 broadcasting across continents, whereas a GCP VPC isolates every subnet inside its own account",
    ],
    correctOptionIndex: 2,
  },
  "cloud-multi-q2": {
    options: [
      "Rewrite every managed service (DNS, email, object storage, IAM) from scratch on bare-metal virtual machines",
      "Exclusively adopt each cloud's proprietary serverless SDKs and vendor-specific NoSQL APIs for maximum speed",
      "Deploy identical application code simultaneously to four clouds from day one using custom shell scripts",
      "Adopt open, portable abstractions for core layers (Terraform, Docker/Kubernetes, PostgreSQL/Kafka, OpenTelemetry)",
    ],
    correctOptionIndex: 3,
  },
};
