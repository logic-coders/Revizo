import { CoreCSTopic } from "@/types/core-cs";

export const CLOUD_INFRA_NET_DB_TOPICS: CoreCSTopic[] = [
  {
    id: "cloud-t-architecture-compute",
    title: "4. Cloud Infrastructure, Compute & Storage",
    moduleId: "cloud-mod-infra",
    moduleTitle: "Module 2 · Cloud Infrastructure, Networking & Databases",
    summary:
      "How cloud providers organize physical data centers into Regions, Availability Zones, and Edge Locations, and how virtualized compute and storage services run workloads at global scale.",
    concepts: [
      {
        id: "cloud-regions-azs",
        title: "Cloud Global Infrastructure: Regions, Availability Zones & Edge Locations",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Global Infrastructure",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Cloud providers organize their physical hardware into **Regions** (geographic areas like US-East or Mumbai), **Availability Zones (AZs)** (isolated data center clusters inside a Region), and **Edge Locations** (local caching points near end users).",
        whyItExists:
          "If all servers sat in one building, a single power outage, flood, or fiber cut would take down every customer at once, while distant users would suffer slow network round-trips.",
        howItWorks:
          "1. **Regions for Compliance & Latency**: A **Region** is a distinct geographic area (for example, `us-east-1` in Virginia or `ap-south-1` in Mumbai). You pick a Region close to your users for low latency and to obey data residency laws (such as GDPR in Europe).\n2. **Availability Zones for High Availability**: Each Region contains **3 or more Availability Zones (AZs)** separated by miles of distance, independent power grids, and separate flood plains. High-speed private fiber links AZs with under 2 ms latency so databases can replicate synchronously.\n3. **Multi-Region for Disaster Recovery**: Critical apps replicate data asynchronously to a second Region hundreds of miles away so a regional catastrophe does not cause permanent downtime.\n4. **Edge Locations (PoPs) for Speed**: Hundreds of **Edge Locations** sit inside major cities worldwide. They cache static files (images, video, JS) via a Content Delivery Network (CDN) so users fetch content from a nearby city instead of crossing an ocean.",
        keyDetails: [
          "**AZ Isolation**: An AZ is one or more discrete data centers with redundant power, cooling, and networking—a failure in `AZ-a` never cascades into `AZ-b`.",
          "**Region Independence**: Cloud resources are regional by default; AWS, Azure, and GCP do not automatically replicate your data across Regions unless you configure it.",
          "**Data Residency**: Laws like GDPR or RBI localization rules often require user data to remain inside specific Regions (e.g., Frankfurt or Mumbai).",
          "**Edge vs. Region**: Edge Locations serve cached reads and terminate TLS close to users, while Regions host your primary compute, databases, and origin storage."
        ],
        workedExample: {
          title: "Designing a Fault-Tolerant E-Commerce Deployment",
          scenario:
            "A fintech startup in Bengaluru expects 50,000 daily users across India and must comply with local data residency laws while surviving a data center power outage.",
          expectedOutcome:
            "They deploy primary servers and a Multi-AZ database in the **Mumbai Region** (`ap-south-1` / `centralindia` / `asia-south1`) across `AZ-a` and `AZ-b`, place static assets on **Edge Locations** in Bengaluru, Delhi, and Chennai, and store encrypted backups in a secondary Indian Region (Hyderabad) for disaster recovery."
        },
        visual: {
          title: "Cloud Global Infrastructure Hierarchy",
          caption: "Traffic enters at a nearby Edge Location, routes to a Region, and distributes across isolated Availability Zones.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "edge-pop",
                title: "Edge Location (PoP)",
                subtitle: "City-Level CDN Cache",
                items: ["CloudFront / Azure CDN", "Caches static assets", "DDoS protection at edge"],
                tone: "accent"
              },
              {
                id: "region-az1",
                title: "Region: AZ-1",
                subtitle: "Isolated Data Center A",
                items: ["Primary App Server", "Primary DB Node", "Independent Power & Grid"],
                tone: "success"
              },
              {
                id: "region-az2",
                title: "Region: AZ-2",
                subtitle: "Isolated Data Center B",
                items: ["Standby App Server", "Sync DB Replica (<2 ms)", "Automatic Failover"],
                tone: "warn"
              }
            ],
            links: [
              { from: "edge-pop", to: "region-az1", label: "Cache Miss -> Origin", bidirectional: true },
              { from: "region-az1", to: "region-az2", label: "Low-Latency Fiber Sync", bidirectional: true }
            ]
          },
          components: [
            { label: "Edge Location", desc: "Serves cached images and terminates TLS close to users to cut latency." },
            { label: "Region: AZ-1", desc: "Runs active application servers and the primary database instance." },
            { label: "Region: AZ-2", desc: "Maintains a live replica on separate power/cooling for zero-downtime failover." }
          ],
          walkthroughSteps: [
            "Step 1: A user requests the app; the nearest Edge Location serves cached HTML/images in ~10 ms.",
            "Step 2: Dynamic API calls miss the edge cache and travel over the provider's backbone to AZ-1 inside the chosen Region.",
            "Step 3: Writes to the database in AZ-1 replicate synchronously to AZ-2 over private fiber before acknowledging success."
          ]
        },
        comparisonTable: {
          title: "Global Infrastructure Terminology Across AWS, Azure & GCP",
          headers: ["Concept", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Geographic Area", "Region (e.g., us-east-1)", "Region (e.g., East US)", "Region (e.g., us-central1)"],
            ["Isolated Facility", "Availability Zone (3+ per Region)", "Availability Zone (3+ per Region)", "Zone (e.g., us-central1-a)"],
            ["Edge Caching / CDN", "CloudFront Edge Locations", "Azure Front Door / CDN PoPs", "Cloud CDN Edge PoPs"],
            ["Private Global Fiber", "AWS Global Network", "Microsoft Global Network", "Google Andromeda / B4 Backbone"]
          ]
        },
        examples: [
          {
            title: "Listing Regions & Availability Zones via CLI",
            description: "Inspect available Regions and AZs across AWS, Azure, and GCP.",
            language: "bash",
            code: `# AWS: List Availability Zones in ap-south-1
aws ec2 describe-availability-zones --region ap-south-1 --query "AvailabilityZones[].ZoneName"

# Azure: List locations supporting Availability Zones
az account list-locations --query "[?availabilityZoneMappings!=null].name" -o tsv

# GCP: List zones in asia-south1
gcloud compute zones list --filter="region:(asia-south1)"`,
            output: `["ap-south-1a", "ap-south-1b", "ap-south-1c"]`
          }
        ],
        prosCons: {
          advantages: [
            "Multi-AZ deployments survive entire data center failures with automatic failover.",
            "Edge Locations reduce round-trip latency for global users without duplicating full backends.",
            "Regional selection simplifies strict data residency and compliance audits."
          ],
          disadvantages: [
            "Cross-AZ data transfer often incurs per-GB egress fees on AWS and Azure.",
            "Multi-Region active-active setups add complexity around data consistency and conflict resolution."
          ],
          useCases: [
            "Deploying Multi-AZ databases for 99.95%+ uptime SLAs.",
            "Serving global video, web apps, and APIs via Edge Locations.",
            "Isolating European user data inside EU Regions for GDPR compliance."
          ]
        },
        examPoints: [
          "A **Region** is a geographic location; an **Availability Zone (AZ)** is one or more isolated data centers within a Region.",
          "Deploy across **multiple AZs** for High Availability (HA); deploy across **multiple Regions** for Disaster Recovery (DR) and global low latency.",
          "Edge Locations do not run full VMs or primary databases—they cache content and terminate connections near users.",
          "Cross-AZ traffic is fast (<2 ms) and supports synchronous database replication; cross-Region traffic is slower and usually asynchronous."
        ],
        relatedConceptIds: [
          "cloud-intro",
          "cloud-compute-services",
          "cloud-vpc-networking",
          "cloud-lb-autoscaling"
        ],
        quickRevision: [
          {
            id: "qr-reg-1",
            type: "Conceptual",
            question: "What is the main difference between a Cloud Region and an Availability Zone?",
            answer: "A Region is a broad geographic area (like US-East or Mumbai), while an Availability Zone (AZ) is an isolated data center cluster inside that Region.",
            explanation: "Multiple AZs inside one Region have independent power and cooling so one building failure does not take down your app, while Regions separate workloads by hundreds of miles."
          },
          {
            id: "qr-reg-2",
            type: "Scenario",
            question: "Your database must survive an entire data center power outage without losing a single committed transaction. Where should you place the standby replica?",
            answer: "In a different Availability Zone (AZ) within the same Region.",
            explanation: "AZs in the same Region are connected by ultra-low-latency private fiber (<2 ms), enabling synchronous replication with zero data loss, whereas cross-Region replication is too slow for synchronous commits."
          }
        ]
      },
      {
        id: "cloud-compute-services",
        title: "Cloud Compute Services: VMs (EC2 / Azure VM / GCE), Auto Scaling & Pricing Models",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Compute & Virtualization",
        syllabusTags: ["Cloud Computing"],
        definition:
          "**Cloud Compute Services** provide on-demand **Virtual Machines (VMs)**—such as **AWS EC2**, **Azure Virtual Machines**, and **Google Compute Engine (GCE)**—with configurable CPU, memory, networking, and flexible pricing models.",
        whyItExists:
          "Buying physical servers requires weeks of procurement, huge upfront capital, and leaves hardware sitting idle during off-peak hours; virtualized cloud VMs boot in under a minute and bill only for what you use.",
        howItWorks:
          "1. **Hypervisor Virtualization**: Cloud providers run a lightweight hypervisor (such as AWS Nitro) on bare-metal hosts to slice physical CPU cores, RAM, and NICs into isolated VMs.\n2. **Instance Families**: Providers group VM types by workload—**General Purpose** (balanced CPU/RAM), **Compute Optimized** (high CPU for batch/gaming), **Memory Optimized** (large RAM for in-memory caches), and **GPU/Accelerated** (ML training).\n3. **Pricing Models**:\n   - **On-Demand**: Pay per second/hour with zero commitment; best for unpredictable spikes.\n   - **Reserved / Savings Plans**: Commit for 1 or 3 years for up to 72% off steady baseline capacity.\n   - **Spot / Preemptible VMs**: Bid on spare cloud capacity at up to 90% discount, knowing the provider can reclaim the VM with 30–120 seconds warning.\n4. **Auto Scaling**: An Auto Scaling Group monitors CPU or request metrics and automatically launches or terminates VMs to match live demand.",
        keyDetails: [
          "**Vertical vs. Horizontal Scaling**: Upgrading a VM from 2 vCPUs to 16 vCPUs is vertical scaling (hits hardware limits); adding more VMs behind a load balancer is horizontal scaling.",
          "**Spot Interruption**: Spot VMs are ideal for stateless batch jobs, CI/CD runners, and fault-tolerant worker queues—never for single-node primary databases.",
          "**Custom Machine Types**: GCP Compute Engine lets you pick exact vCPU and RAM ratios, whereas AWS EC2 and Azure offer predefined instance sizes (e.g., `t3.medium`, `Standard_D2s_v5`).",
          "**User Data / Cloud-Init**: Startup scripts run automatically on first boot to install packages and pull application code."
        ],
        workedExample: {
          title: "Optimizing a 24/7 Web Cluster Cost by 60%",
          scenario:
            "A SaaS company runs 10 On-Demand `m6i.large` VMs 24/7 for steady baseline traffic, plus up to 15 extra VMs during daytime peaks and nightly video-encoding jobs.",
          expectedOutcome:
            "They cover the 10 steady baseline VMs with a **1-Year Compute Savings Plan** (~40% savings), keep **On-Demand** for unpredictable daytime web spikes, and run nightly video-encoding workers on **Spot VMs** (~80% savings) with checkpointing."
        },
        visual: {
          title: "Compute Pricing & Scaling Mix",
          caption: "Combining Reserved/Savings Plans for baseline load, On-Demand for spikes, and Spot VMs for interruptible batch work.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Steady Baseline (24/7)",
                statusNote: "10 VMs via 1-Yr Savings Plan (~40%–72% off)",
                cells: [
                  { label: "Reserved VM 1..10", highlight: "success" },
                  { label: "Zero Interruption", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Daytime Traffic Spike",
                statusNote: "Auto Scaling adds On-Demand VMs",
                cells: [
                  { label: "Reserved VM 1..10", highlight: "success" },
                  { label: "On-Demand VM 11..18", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Nightly Batch Encoding",
                statusNote: "Spot VMs process queue at up to 90% discount",
                cells: [
                  { label: "Reserved VM 1..10", highlight: "success" },
                  { label: "Spot Workers (Checkpointable)", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Savings Plan / Reserved", desc: "Locks in steep discounts for predictable, always-on baseline capacity." },
            { label: "On-Demand", desc: "Absorbs sudden, unpredictable user traffic without upfront commitment." },
            { label: "Spot / Preemptible", desc: "Runs fault-tolerant batch jobs on spare capacity at the lowest cost." }
          ],
          walkthroughSteps: [
            "Step 1: Measure minimum 24/7 baseline usage and purchase Reserved Instances or Savings Plans for that floor.",
            "Step 2: Configure Auto Scaling to launch On-Demand VMs when CPU or request queue depth crosses a threshold.",
            "Step 3: Offload stateless batch processing to Spot VMs that checkpoint progress to object storage."
          ]
        },
        comparisonTable: {
          title: "Virtual Machine Services & Pricing Across AWS, Azure & GCP",
          headers: ["Feature", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["VM Service", "Amazon EC2", "Azure Virtual Machines", "Google Compute Engine (GCE)"],
            ["Auto Scaling", "EC2 Auto Scaling Groups", "Virtual Machine Scale Sets (VMSS)", "Managed Instance Groups (MIG)"],
            ["Commitment Discount", "Reserved Instances / Savings Plans", "Azure Reservations / Savings Plans", "Committed Use Discounts (CUDs)"],
            ["Spare Capacity VMs", "EC2 Spot Instances", "Azure Spot VMs", "Spot VMs (formerly Preemptible)"]
          ]
        },
        examples: [
          {
            title: "Launching a VM Across AWS, Azure & GCP",
            description: "Equivalent CLI commands to provision an Ubuntu Linux VM.",
            language: "bash",
            code: `# AWS EC2
aws ec2 run-instances --image-id ami-0c55b159cbfafe1f0 --instance-type t3.micro --count 1

# Azure VM
az vm create --resource-group myRG --name web-vm-01 --image Ubuntu2204 --size Standard_B1s

# GCP Compute Engine
gcloud compute instances create web-vm-01 --zone=us-central1-a --machine-type=e2-micro`,
            output: `Instance web-vm-01 created and running (state: RUNNING)`
          }
        ],
        prosCons: {
          advantages: [
            "Full OS-level control (root/admin access, custom kernels, legacy software).",
            "Predictable billing options from per-second On-Demand to 72% Reserved discounts.",
            "Seamless integration with Auto Scaling and cloud load balancers."
          ],
          disadvantages: [
            "You are responsible for OS patching, security updates, and runtime configuration.",
            "VMs take 30–90 seconds to boot compared to sub-second container or serverless starts."
          ],
          useCases: [
            "Lifting-and-shifting legacy enterprise applications to the cloud.",
            "Running stateful workloads, custom databases, or specialized GPU training jobs.",
            "Cost-effective batch processing with Spot VMs."
          ]
        },
        examPoints: [
          "**On-Demand** = no commitment, highest hourly rate; **Reserved/Savings Plans** = 1–3 year commitment for steady workloads; **Spot** = up to 90% off but reclaimable.",
          "Always use **Spot VMs** only for stateless, fault-tolerant, or checkpointed workloads.",
          "VM instances are **IaaS**—the customer manages the guest OS, patches, and application, while the provider manages the physical hardware and hypervisor.",
          "Horizontal scaling (Auto Scaling Groups / VMSS / MIG) is preferred over vertical scaling for high availability."
        ],
        relatedConceptIds: [
          "cloud-service-models",
          "cloud-regions-azs",
          "cloud-lb-autoscaling",
          "cloud-serverless-faas"
        ],
        quickRevision: [
          {
            id: "qr-comp-1",
            type: "Comparison",
            question: "When should you choose Spot VMs over Reserved Instances?",
            answer: "Choose Spot VMs for fault-tolerant, interruptible workloads like batch rendering or CI jobs, and Reserved Instances for steady 24/7 production workloads.",
            explanation: "Spot VMs can be reclaimed by the cloud provider with 30–120 seconds notice, making them unsuitable for stateful databases or guaranteed-uptime web frontends without On-Demand fallbacks."
          },
          {
            id: "qr-comp-2",
            type: "Technical",
            question: "What is the key difference between vertical scaling and horizontal scaling for cloud VMs?",
            answer: "Vertical scaling increases the CPU/RAM of a single VM, while horizontal scaling adds more VM instances behind a load balancer.",
            explanation: "Vertical scaling usually requires a reboot and hits a hardware ceiling, whereas horizontal scaling improves both capacity and fault tolerance across Availability Zones."
          }
        ]
      },
      {
        id: "cloud-storage-services",
        title: "Cloud Storage Services: Block (EBS), Object (S3 / Blob / GCS), File (EFS) & Tiering",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Cloud Storage",
        syllabusTags: ["Cloud Computing"],
        definition:
          "Cloud platforms offer three core storage models—**Block Storage** (virtual hard drives attached to a VM), **Object Storage** (flat HTTP-accessible buckets for unstructured files), and **File Storage** (shared network file systems mounted by many VMs)—along with **storage tiers** that trade retrieval speed for lower cost.",
        whyItExists:
          "No single storage engine fits every workload: a database needs microsecond raw block writes, a web app needs infinite cheap image storage, and legacy apps need a shared POSIX folder.",
        howItWorks:
          "1. **Block Storage (EBS / Managed Disks / Persistent Disk)**: Splits data into fixed-size blocks attached to a VM like a physical SSD. It delivers ultra-low latency and high IOPS, making it ideal for OS boot drives and transactional databases, though it is normally tied to one AZ.\n2. **Object Storage (S3 / Azure Blob / GCS)**: Stores each file as an **object** (data + metadata + unique key) inside a flat namespace (bucket). Accessed over HTTPS REST APIs, it scales virtually infinitely with **11 nines (99.999999999%) durability** by replicating across multiple AZs.\n3. **File Storage (EFS / Azure Files / Filestore)**: Exposes a managed **NFS or SMB** shared file system that hundreds of VMs or containers can mount simultaneously with standard directory hierarchies.\n4. **Lifecycle Tiering**: Automatic rules move aging objects from **Hot/Standard** -> **Infrequent Access (IA)** -> **Archive (Glacier / Archive / Coldline)** to cut storage bills by up to 80–95%.",
        keyDetails: [
          "**11 Nines Durability**: Object stores like Amazon S3 automatically store redundant copies across at least 3 AZs in a Region.",
          "**AZ Scope vs. Regional Scope**: Block storage (EBS) lives inside a single AZ; Object storage (S3/GCS) and EFS span multiple AZs within a Region.",
          "**Object Immutability**: You cannot edit a single byte inside an S3 object in place—you overwrite the whole object, whereas Block storage updates individual 4 KB blocks.",
          "**Archive Retrieval Delay**: Cold/Archive tiers cost pennies per GB/month but take minutes to hours to restore data before reading."
        ],
        workedExample: {
          title: "Choosing Storage & Lifecycle Rules for a Media Platform",
          scenario:
            "A video platform stores 500 TB of user-uploaded MP4s, runs a PostgreSQL database on EC2, and shares ML model weights across 20 Linux worker VMs.",
          expectedOutcome:
            "PostgreSQL data sits on **Block Storage (gp3 SSD)** for low-latency random writes; the 20 workers mount **Shared File Storage (EFS)**; uploaded MP4s go into **Object Storage (S3 Standard)** with a lifecycle rule moving videos older than 90 days to **Infrequent Access** and older than 1 year to **Glacier Archive**."
        },
        visual: {
          title: "Cloud Storage Models & Lifecycle Tiering",
          caption: "Matching workloads to Block, File, or Object storage, and automatically tiering cold objects to archive.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "block-ebs",
                title: "Block Storage",
                subtitle: "EBS / Managed Disk",
                items: ["Attached to 1 VM (Single AZ)", "Sub-ms latency, high IOPS", "Use: OS Disk & Databases"],
                tone: "accent"
              },
              {
                id: "file-efs",
                title: "File Storage",
                subtitle: "EFS / Azure Files",
                items: ["Shared NFS/SMB Mount", "Multi-VM concurrent access", "Use: Shared CMS & ML Weights"],
                tone: "warn"
              },
              {
                id: "object-s3",
                title: "Object Storage",
                subtitle: "S3 / Blob / GCS",
                items: ["HTTP REST API, 11 9s durability", "Hot -> IA -> Archive Tiering", "Use: Backups, Media, Data Lakes"],
                tone: "success"
              }
            ],
            links: [
              { from: "block-ebs", to: "object-s3", label: "Snapshots saved to Object", bidirectional: false },
              { from: "file-efs", to: "object-s3", label: "Backups & DataSync", bidirectional: false }
            ]
          },
          components: [
            { label: "Block Storage", desc: "Raw virtual disk volumes formatted with ext4/NTFS for single-VM databases and OS drives." },
            { label: "File Storage", desc: "Managed POSIX/SMB network file system shared across multiple VMs simultaneously." },
            { label: "Object Storage", desc: "Infinitely scalable HTTP key-value blob store with automated lifecycle tiering." }
          ],
          walkthroughSteps: [
            "Step 1: Database VMs write random 4 KB blocks to attached Block Storage (EBS / Managed Disk).",
            "Step 2: Multiple app servers read shared configuration or assets from a mounted File Storage (EFS) volume.",
            "Step 3: User uploads and database snapshots land in Object Storage (S3) and automatically transition to Archive tiers after 90–365 days."
          ]
        },
        comparisonTable: {
          title: "Cloud Storage Services Across AWS, Azure & GCP",
          headers: ["Storage Type", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Block Storage", "Amazon EBS", "Azure Managed Disks", "Persistent Disk / Hyperdisk"],
            ["Object Storage", "Amazon S3", "Azure Blob Storage", "Cloud Storage (GCS)"],
            ["Shared File Storage", "Amazon EFS / FSx", "Azure Files", "Cloud Filestore"],
            ["Archive Tier", "S3 Glacier / Deep Archive", "Azure Blob Archive", "GCS Archive"]
          ]
        },
        examples: [
          {
            title: "S3 Lifecycle Policy (JSON) & CLI Upload",
            description: "Upload a backup to Object Storage and configure automatic transition to Infrequent Access and Glacier.",
            language: "bash",
            code: `# Upload file to S3 / GCS / Azure Blob
aws s3 cp db-backup.tar.gz s3://my-app-backups-2026/
gsutil cp db-backup.tar.gz gs://my-app-backups-2026/

# Apply a lifecycle rule to move objects to Glacier after 90 days
aws s3api put-bucket-lifecycle-configuration --bucket my-app-backups-2026 --lifecycle-configuration '{
  "Rules": [{
    "ID": "ArchiveOldBackups",
    "Status": "Enabled",
    "Filter": { "Prefix": "" },
    "Transitions": [
      { "Days": 30, "StorageClass": "STANDARD_IA" },
      { "Days": 90, "StorageClass": "GLACIER" }
    ]
  }]
}'`,
            output: `upload: ./db-backup.tar.gz to s3://my-app-backups-2026/db-backup.tar.gz`
          }
        ],
        prosCons: {
          advantages: [
            "Object storage offers virtually unlimited capacity and 99.999999999% durability.",
            "Block storage provides consistent low-latency IOPS needed for relational databases.",
            "Lifecycle tiering cuts long-term storage bills automatically with zero app code changes."
          ],
          disadvantages: [
            "Object storage cannot be mounted directly as a POSIX OS boot drive.",
            "Archive tiers charge early-deletion fees and require restore wait times."
          ],
          useCases: [
            "Block: OS boot volumes, PostgreSQL/MySQL data disks.",
            "Object: Static website hosting, data lakes, backups, media assets.",
            "File: Shared WordPress uploads, home directories, container persistent volumes."
          ]
        },
        examPoints: [
          "**Block (EBS)** = fastest, single-AZ, attached to a VM; **File (EFS)** = shared POSIX/SMB across many VMs; **Object (S3/Blob/GCS)** = REST API, flat namespace, 11 nines durability.",
          "Object storage is **not** a POSIX file system and cannot run an OS or random-write database directly.",
          "Always use **Lifecycle Policies** on Object Storage to move cold data to Infrequent Access or Archive tiers.",
          "Block storage snapshots are stored incrementally in Object Storage under the hood."
        ],
        relatedConceptIds: [
          "cloud-regions-azs",
          "cloud-compute-services",
          "cloud-databases",
          "cloud-vpc-networking"
        ],
        quickRevision: [
          {
            id: "qr-stor-1",
            type: "Comparison",
            question: "Why should you store user-uploaded images in Object Storage (S3/Blob/GCS) instead of Block Storage (EBS)?",
            answer: "Object Storage scales infinitely, replicates across multiple AZs for 11 nines durability, and serves files directly over HTTP/CDN at a fraction of Block Storage cost.",
            explanation: "Block Storage is tied to a single AZ, has fixed provisioned capacity, and requires a running VM to serve files over HTTP."
          },
          {
            id: "qr-stor-2",
            type: "Scenario",
            question: "Ten Linux VMs need to read and write to the same shared directory using standard Linux file paths. Which storage type fits best?",
            answer: "Managed File Storage (Amazon EFS, Azure Files, or Google Cloud Filestore).",
            explanation: "File Storage provides a managed NFS/SMB protocol that supports concurrent POSIX mounts across multiple VMs, unlike standard Block Storage."
          }
        ]
      }
    ]
  },
  {
    id: "cloud-t-networking-lb",
    title: "5. Cloud Networking, Load Balancing & Auto Scaling",
    moduleId: "cloud-mod-infra",
    moduleTitle: "Module 2 · Cloud Infrastructure, Networking & Databases",
    summary:
      "Designing isolated virtual private networks (VPCs) with public/private subnets, routing, NAT, private peering, and pairing Layer 4/7 load balancers with elastic auto scaling.",
    concepts: [
      {
        id: "cloud-vpc-networking",
        title: "Cloud Networking & VPC Architecture (Subnets, Route Tables, IGW, NAT, Peering & PrivateLink)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Virtual Private Cloud",
        syllabusTags: ["Cloud Computing"],
        definition:
          "A **Virtual Private Cloud (VPC)** is a logically isolated virtual network you control inside a public cloud—complete with your own IP address range (**CIDR**), **Subnets**, **Route Tables**, **Internet Gateways (IGW)**, **NAT Gateways**, and private connectivity options like **VPC Peering** and **PrivateLink**.",
        whyItExists:
          "Running VMs on a shared flat public network would expose internal databases and admin ports to the entire internet; a VPC gives you private IP isolation and fine-grained traffic rules just like an on-premises data center.",
        howItWorks:
          "1. **CIDR & Subnets**: You assign a private IP block to your VPC (e.g., `10.0.0.0/16`) and carve it into **Public Subnets** (for load balancers) and **Private Subnets** (for app servers and databases).\n2. **Internet Gateway (IGW) & Route Tables**: An **IGW** connects the VPC to the public internet. A subnet becomes *public* only when its **Route Table** has a default route (`0.0.0.0/0`) pointing to the IGW.\n3. **NAT Gateway**: Private subnet instances have no public IPs so hackers cannot reach them directly. When a private VM needs outbound internet access (e.g., `apt update`), its Route Table sends `0.0.0.0/0` to a **NAT Gateway** sitting in a public subnet.\n4. **Firewalls (Security Groups vs. NACLs)**: **Security Groups** act as stateful firewalls at the VM/ENI level (if inbound is allowed, return traffic is automatically allowed). **Network ACLs** act as stateless subnet-level filters.\n5. **Private Cross-VPC Connectivity**: **VPC Peering** links two VPCs privately using private IPs (non-transitive), while **PrivateLink / Private Endpoint** exposes a single service privately without exposing the entire VPC.",
        keyDetails: [
          "**Stateful vs. Stateless**: Security Groups are stateful (allow-only rules); NACLs are stateless (evaluate rules in order and require explicit outbound return rules).",
          "**Non-Transitive Peering**: If VPC A peers with VPC B, and VPC B peers with VPC C, A cannot talk to C through B—use a **Transit Gateway** for hub-and-spoke routing.",
          "**PrivateLink Advantage**: PrivateLink works even if the consumer and provider VPCs have overlapping CIDR IP ranges.",
          "**GCP vs. AWS/Azure Scope**: In AWS and Azure, a VPC/VNet is Regional and subnets belong to a single AZ (AWS) or Region (Azure); in GCP, a VPC is **Global** and subnets are Regional."
        ],
        workedExample: {
          title: "Isolating a Three-Tier Web App Inside a VPC",
          scenario:
            "A team deploys a web load balancer, backend API servers, and a PostgreSQL database in `10.0.0.0/16` and needs zero direct internet access to the API or database.",
          expectedOutcome:
            "They place the **Load Balancer + NAT Gateway** in Public Subnets (`10.0.1.0/24`, `10.0.2.0/24` with `0.0.0.0/0 -> IGW`), place **API VMs** in Private Subnets (`10.0.10.0/24` with `0.0.0.0/0 -> NAT Gateway`), and place **PostgreSQL** in Isolated Private Subnets (`10.0.20.0/24`) with no internet route at all."
        },
        visual: {
          title: "Three-Tier VPC Traffic Flow",
          caption: "Inbound users hit the IGW and Public ALB; private API servers reach outbound updates through the NAT Gateway.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "igw-box",
                title: "Internet Gateway (IGW)",
                subtitle: "VPC Edge",
                items: ["Routes 0.0.0.0/0", "Public IP <-> Private IP"],
                tone: "accent"
              },
              {
                id: "pub-subnet",
                title: "Public Subnet (10.0.1.0/24)",
                subtitle: "Route: 0.0.0.0/0 -> IGW",
                items: ["Application Load Balancer", "NAT Gateway"],
                tone: "warn"
              },
              {
                id: "priv-subnet",
                title: "Private Subnet (10.0.10.0/24)",
                subtitle: "Route: 0.0.0.0/0 -> NAT",
                items: ["App / API VMs", "No Public IPs", "Security Group: Port 8080 from ALB"],
                tone: "success"
              },
              {
                id: "db-subnet",
                title: "Isolated DB Subnet (10.0.20.0/24)",
                subtitle: "Local VPC Route Only",
                items: ["Managed SQL / RDS", "SG: Port 5432 from App SG"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "igw-box", to: "pub-subnet", label: "HTTPS Inbound", bidirectional: true },
              { from: "pub-subnet", to: "priv-subnet", label: "ALB -> App / App -> NAT", bidirectional: true },
              { from: "priv-subnet", to: "db-subnet", label: "SQL Queries (5432)", bidirectional: true }
            ]
          },
          components: [
            { label: "Internet Gateway", desc: "Allows bidirectional public internet traffic for resources with public IPs." },
            { label: "Public Subnet", desc: "Hosts internet-facing Load Balancers and the NAT Gateway." },
            { label: "Private & DB Subnets", desc: "Keep application servers and databases unreachable from the public internet." }
          ],
          walkthroughSteps: [
            "Step 1: External user HTTPS requests enter the VPC through the Internet Gateway and hit the ALB in the Public Subnet.",
            "Step 2: The ALB forwards traffic over private IPs to API servers in the Private Subnet.",
            "Step 3: API servers query the database in the Isolated Subnet; outbound OS patch requests from API servers exit via the NAT Gateway."
          ]
        },
        comparisonTable: {
          title: "VPC & Private Networking Services Across AWS, Azure & GCP",
          headers: ["Component", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Virtual Network", "Amazon VPC (Regional)", "Azure Virtual Network / VNet (Regional)", "GCP VPC (Global)"],
            ["VM Firewall", "Security Groups (Stateful)", "Network Security Groups (NSG)", "VPC Firewall Rules"],
            ["Outbound Private Access", "NAT Gateway", "Azure NAT Gateway", "Cloud NAT"],
            ["Private Service Access", "AWS PrivateLink", "Azure Private Link / Private Endpoint", "Private Service Connect"]
          ]
        },
        examples: [
          {
            title: "Creating a VPC & Subnet via AWS CLI",
            description: "Provision a `10.0.0.0/16` VPC and a `10.0.1.0/24` subnet.",
            language: "bash",
            code: `# Create VPC
VPC_ID=$(aws ec2 create-vpc --cidr-block 10.0.0.0/16 --query "Vpc.VpcId" --output text)

# Create Public Subnet
SUBNET_ID=$(aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block 10.0.1.0/24 --query "Subnet.SubnetId" --output text)

echo "Created VPC=$VPC_ID and Subnet=$SUBNET_ID"`,
            output: `Created VPC=vpc-0a1b2c3d4e5f and Subnet=subnet-0987654321fed`
          }
        ],
        prosCons: {
          advantages: [
            "Defense-in-depth: databases and backend VMs have zero public IP exposure.",
            "Granular firewalling using Security Group references rather than brittle IP lists.",
            "PrivateLink and VPC Peering keep cloud-to-cloud traffic off the public internet."
          ],
          disadvantages: [
            "Misconfigured Route Tables or overlapping CIDR blocks can break connectivity and require careful IP planning.",
            "NAT Gateways incur hourly and per-GB data processing charges."
          ],
          useCases: [
            "Isolating production, staging, and database tiers in separate subnets.",
            "Connecting on-premises data centers to the cloud via VPN or Direct Connect / ExpressRoute.",
            "Consuming SaaS APIs privately over PrivateLink without traversing the public internet."
          ]
        },
        examPoints: [
          "A **Public Subnet** has a route (`0.0.0.0/0`) to an **Internet Gateway (IGW)**; a **Private Subnet** routes outbound traffic to a **NAT Gateway**.",
          "**Security Groups** are **stateful** (return traffic allowed automatically); **Network ACLs** are **stateless** (need both inbound and outbound rules).",
          "**VPC Peering** is **non-transitive** and fails if CIDR blocks overlap.",
          "**PrivateLink** exposes a specific service endpoint privately and works even with overlapping CIDRs."
        ],
        relatedConceptIds: [
          "cloud-regions-azs",
          "cloud-compute-services",
          "cloud-lb-autoscaling",
          "cloud-databases"
        ],
        quickRevision: [
          {
            id: "qr-vpc-1",
            type: "Technical",
            question: "What makes a subnet a 'Public Subnet' versus a 'Private Subnet' in a cloud VPC?",
            answer: "Its Route Table: a Public Subnet has a route pointing 0.0.0.0/0 to an Internet Gateway (IGW), whereas a Private Subnet does not.",
            explanation: "A Private Subnet either has no internet route at all or routes 0.0.0.0/0 through a NAT Gateway for outbound-only internet access."
          },
          {
            id: "qr-vpc-2",
            type: "Comparison",
            question: "When should you use PrivateLink instead of VPC Peering?",
            answer: "Use PrivateLink when you only want to expose a single service/port privately, or when the two VPCs have overlapping CIDR IP ranges.",
            explanation: "VPC Peering connects entire networks bidirectionally and fails if CIDR blocks overlap, whereas PrivateLink creates a unidirectional private endpoint for one service."
          }
        ]
      },
      {
        id: "cloud-lb-autoscaling",
        title: "Load Balancing (ALB vs NLB), Auto Scaling & Scalability vs Elasticity",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Traffic & Scaling",
        syllabusTags: ["Cloud Computing"],
        definition:
          "**Cloud Load Balancers** distribute incoming traffic across healthy backend instances—at **Layer 7 (ALB)** for HTTP/HTTPS routing or **Layer 4 (NLB)** for ultra-fast TCP/UDP forwarding—while **Auto Scaling** automatically adjusts compute capacity to match demand.",
        whyItExists:
          "A single server eventually saturates or crashes; load balancing removes single points of failure and spreads traffic, while auto scaling prevents paying for idle peak capacity during quiet hours.",
        howItWorks:
          "1. **Health Checks & Traffic Routing**: Load balancers continuously ping backend instances (e.g., `GET /health`). If an instance fails, it is pulled from rotation within seconds.\n2. **Layer 7 vs. Layer 4**:\n   - **Application Load Balancer (ALB - Layer 7)**: Inspects HTTP headers, URL paths (`/api` vs `/images`), and hostnames, terminates TLS, and supports sticky sessions.\n   - **Network Load Balancer (NLB - Layer 4)**: Forwards raw TCP/UDP packets at millions of requests per second with sub-millisecond overhead and preserves client source IPs.\n3. **Scalability vs. Elasticity**: **Scalability** is a system's architectural ability to handle growth (e.g., stateless design). **Elasticity** is the cloud's automated ability to scale *out* when load rises and scale *in* when load drops.\n4. **Scaling Policies**: **Target Tracking** (keep average CPU at 60%), **Step Scaling**, and **Scheduled Scaling** (pre-warm before a 9 AM sale).",
        keyDetails: [
          "**ALB for Microservices**: Path-based (`/orders` -> Service A, `/users` -> Service B) and host-based routing eliminate the need for separate load balancers per microservice.",
          "**NLB for Static IPs & Ultra-Low Latency**: NLB provides static Elastic IPs per AZ and handles non-HTTP protocols like MQTT, gRPC-TCP, or gaming UDP.",
          "**Stateless Requirement**: Auto Scaling requires app servers to be stateless (store sessions in Redis/DynamoDB, not local disk) so any instance can be terminated safely during scale-in.",
          "**Cooldown & Warmup**: Cooldown periods prevent rapid scale-out/scale-in thrashing while new VMs boot."
        ],
        workedExample: {
          title: "Handling a 10x Flash Sale Traffic Spike",
          scenario:
            "An online retailer normally serves 1,000 requests/sec on 4 VMs, but a 10:00 AM flash sale will push traffic to 10,000 requests/sec for 2 hours.",
          expectedOutcome:
            "An **ALB** terminates HTTPS and routes `/checkout` and `/catalog` across AZs. A **Scheduled Scaling** action pre-scales from 4 to 20 VMs at 9:50 AM, while a **Target Tracking** policy (target 60% CPU) scales further if needed and scales back down to 4 VMs after noon."
        },
        visual: {
          title: "ALB Layer-7 Routing + Auto Scaling Loop",
          caption: "ALB routes HTTP paths to healthy targets while CloudWatch/Monitor metrics trigger Auto Scaling.",
          spec: {
            kind: "sequence",
            actors: ["Client", "ALB (Layer 7)", "Auto Scaling Group", "Backend VMs (AZ-1 & AZ-2)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "HTTPS GET /api/orders", tone: "accent" },
              { step: 2, from: 1, to: 3, label: "Forward to Healthy VM (Round Robin)", tone: "success" },
              { step: 3, from: 3, to: 2, label: "Report CPU = 82% (> 60% Target)", tone: "warn" },
              { step: 4, from: 2, to: 3, label: "Launch 2 New VMs & Register with ALB", tone: "accent" }
            ]
          },
          components: [
            { label: "ALB (Layer 7)", desc: "Terminates TLS, inspects URL path, and routes only to healthy targets." },
            { label: "Auto Scaling Group", desc: "Monitors target metrics and launches/terminates instances across AZs." },
            { label: "Backend VMs", desc: "Stateless worker instances registered in the ALB Target Group." }
          ],
          walkthroughSteps: [
            "Step 1: Client sends an HTTPS request; the ALB terminates TLS and inspects the `/api/orders` path.",
            "Step 2: ALB forwards the request to a healthy VM in AZ-1 or AZ-2.",
            "Step 3: High CPU triggers the Target Tracking policy, which launches new VMs and registers them with the ALB automatically."
          ]
        },
        comparisonTable: {
          title: "Load Balancing & Scaling Services Across AWS, Azure & GCP",
          headers: ["Capability", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Layer 7 (HTTP/HTTPS) LB", "Application Load Balancer (ALB)", "Azure Application Gateway", "Cloud Load Balancing (HTTP(S))"],
            ["Layer 4 (TCP/UDP) LB", "Network Load Balancer (NLB)", "Azure Load Balancer", "Network / Pass-through TCP/UDP LB"],
            ["Auto Scaling Engine", "EC2 Auto Scaling", "Virtual Machine Scale Sets (VMSS)", "Managed Instance Groups (MIG)"],
            ["Global Anycast LB", "AWS Global Accelerator", "Azure Front Door", "Global External HTTP(S) LB (Anycast)"]
          ]
        },
        examples: [
          {
            title: "Target Tracking Auto Scaling Policy (AWS CLI)",
            description: "Keep average CPU utilization near 60% across an Auto Scaling Group.",
            language: "bash",
            code: `aws autoscaling put-scaling-policy \\
  --auto-scaling-group-name web-asg \\
  --policy-name cpu-target-60 \\
  --policy-type TargetTrackingScaling \\
  --target-tracking-configuration '{
    "PredefinedMetricSpecification": { "PredefinedMetricType": "ASGAverageCPUUtilization" },
    "TargetValue": 60.0
  }'`,
            output: `"PolicyARN": "arn:aws:autoscaling:ap-south-1:123456789012:scalingPolicy:..."`
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates single points of failure with automatic health checks across AZs.",
            "Elasticity matches cloud spend directly to real-time user demand.",
            "Layer 7 load balancers offload SSL/TLS termination from backend servers."
          ],
          disadvantages: [
            "Reactive scaling can lag behind sudden 10x traffic bursts unless combined with scheduled scaling or warm pools.",
            "Sticky sessions reduce load-balancing evenness if misused."
          ],
          useCases: [
            "ALB: Microservices APIs, web apps, WebSockets, TLS termination.",
            "NLB: High-throughput TCP/UDP, financial trading feeds, static IP whitelisting.",
            "Auto Scaling: Variable web traffic, daytime SaaS usage, queue-depth worker pools."
          ]
        },
        examPoints: [
          "**ALB (Layer 7)** understands HTTP/HTTPS paths, headers, and cookies; **NLB (Layer 4)** handles raw TCP/UDP with extreme throughput and static IPs.",
          "**Scalability** = architectural capacity to grow; **Elasticity** = automatic scaling *out* and *in* based on live load.",
          "Backend instances behind an Auto Scaling Group must be **stateless** so scale-in does not lose user session data.",
          "Use **Scheduled Scaling** (or warm pools) for predictable spikes so VMs are ready before traffic hits."
        ],
        relatedConceptIds: [
          "cloud-compute-services",
          "cloud-vpc-networking",
          "cloud-regions-azs",
          "cloud-serverless-faas"
        ],
        quickRevision: [
          {
            id: "qr-lb-1",
            type: "Comparison",
            question: "When should you pick a Network Load Balancer (NLB) instead of an Application Load Balancer (ALB)?",
            answer: "Pick an NLB when you need non-HTTP protocols (TCP/UDP), static IP addresses, or ultra-low latency at millions of requests per second.",
            explanation: "ALBs operate at Layer 7 (HTTP/HTTPS) to inspect URLs and headers, whereas NLBs forward Layer 4 packets with minimal overhead."
          },
          {
            id: "qr-lb-2",
            type: "Conceptual",
            question: "How is Elasticity different from Scalability?",
            answer: "Scalability is the system's ability to handle increased load, while Elasticity is the automated ability to grow and shrink resources in real time as demand changes.",
            explanation: "A database may be scalable, but true cloud elasticity means automatically adding VMs at peak and terminating them at night to save money."
          }
        ]
      }
    ]
  },
  {
    id: "cloud-t-databases-serverless",
    title: "6. Cloud Databases & Serverless Computing",
    moduleId: "cloud-mod-infra",
    moduleTitle: "Module 2 · Cloud Infrastructure, Networking & Databases",
    summary:
      "Choosing between managed relational databases, globally distributed NoSQL stores, in-memory caches, and analytical data warehouses—plus event-driven Serverless (FaaS) execution.",
    concepts: [
      {
        id: "cloud-databases",
        title: "Cloud Databases: Managed SQL (RDS / Cloud SQL), NoSQL (DynamoDB / CosmosDB), Caching & Data Warehouses",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Cloud Data Platforms",
        syllabusTags: ["Cloud Computing"],
        definition:
          "**Managed Cloud Databases** offload hardware provisioning, OS patching, backups, and replication to the cloud provider across four specialized categories: **Managed SQL (OLTP)**, **NoSQL (Key-Value/Document)**, **In-Memory Caching**, and **Analytical Data Warehouses (OLAP)**.",
        whyItExists:
          "Running databases yourself on raw VMs means manually configuring replication, failover, backups, and storage scaling—and one wrong schema or missed backup can cause catastrophic data loss.",
        howItWorks:
          "1. **Managed Relational SQL (RDS / Azure SQL / Cloud SQL)**: Runs engines like PostgreSQL and MySQL with automated backups, point-in-time recovery, **Multi-AZ standby** (for HA), and **Read Replicas** (to offload read-heavy traffic).\n2. **Serverless / Distributed NoSQL (DynamoDB / Cosmos DB / Firestore)**: Stores JSON documents or key-value items without rigid schemas, automatically partitioning data across SSDs to deliver single-digit millisecond latency at massive scale.\n3. **In-Memory Caching (ElastiCache / Azure Cache for Redis / Memorystore)**: Keeps hot query results, user sessions, and rate-limit counters in RAM (Redis/Memcached) for sub-millisecond reads.\n4. **Cloud Data Warehouses (Redshift / Synapse / BigQuery)**: Uses **columnar storage** and massively parallel processing (MPP) to scan terabytes or petabytes for BI dashboards (OLAP) without slowing down your live transactional database (OLTP).",
        keyDetails: [
          "**Multi-AZ vs. Read Replica**: Multi-AZ is synchronous replication for **high availability** (automatic failover, no read traffic on standby); Read Replicas are asynchronous for **read scaling**.",
          "**OLTP vs. OLAP**: Never run heavy analytical `GROUP BY` queries over millions of rows on your live RDS/SQL OLTP database—offload them to a Data Warehouse.",
          "**Caching Patterns**: **Cache-Aside (Lazy Loading)** checks Redis first; on a cache miss, the app queries the DB and writes the result into Redis with a TTL.",
          "**Aurora & Spanner**: Cloud-native relational engines like AWS Aurora and Google Cloud Spanner decouple compute from distributed storage for higher throughput and global consistency."
        ],
        workedExample: {
          title: "Architecting Data Stores for a Ride-Sharing App",
          scenario:
            "A ride-sharing platform must process ACID payment transactions, track live driver GPS coordinates every 3 seconds, cache user sessions, and run weekly city-wide revenue reports.",
          expectedOutcome:
            "Payments use **Managed SQL (RDS PostgreSQL Multi-AZ)** for ACID guarantees; live driver GPS pings write to **NoSQL (DynamoDB/Cosmos DB)** for high write throughput; active ride sessions live in **Managed Redis**; weekly analytics run in **BigQuery / Redshift**."
        },
        visual: {
          title: "Polyglot Cloud Data Architecture",
          caption: "Routing transactional writes, hot cache reads, high-scale NoSQL, and analytical queries to purpose-built managed stores.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "app-tier",
                title: "Application Tier",
                subtitle: "API & Microservices",
                items: ["Checks Redis first", "Writes ACID orders to SQL", "Streams events to Warehouse"],
                tone: "accent"
              },
              {
                id: "redis-cache",
                title: "In-Memory Cache",
                subtitle: "Redis (Sub-ms)",
                items: ["Session Tokens", "Hot Catalog Data"],
                tone: "warn"
              },
              {
                id: "oltp-sql",
                title: "Managed SQL (Multi-AZ)",
                subtitle: "RDS / Cloud SQL",
                items: ["ACID Transactions", "Sync Standby + Read Replicas"],
                tone: "success"
              },
              {
                id: "nosql-olap",
                title: "NoSQL & Data Warehouse",
                subtitle: "DynamoDB + BigQuery/Redshift",
                items: ["Key-Value / JSON at scale", "Columnar OLAP Analytics"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "app-tier", to: "redis-cache", label: "Cache-Aside (<1 ms)", bidirectional: true },
              { from: "app-tier", to: "oltp-sql", label: "ACID Writes / Reads", bidirectional: true },
              { from: "app-tier", to: "nosql-olap", label: "High-Scale NoSQL & ETL", bidirectional: false }
            ]
          },
          components: [
            { label: "In-Memory Cache", desc: "Absorbs repetitive reads and session lookups in RAM before hitting disk databases." },
            { label: "Managed SQL", desc: "Handles structured relational tables and strict ACID transactions with Multi-AZ failover." },
            { label: "NoSQL & Warehouse", desc: "NoSQL handles massive key-value/document scale; Warehouses run columnar BI analytics." }
          ],
          walkthroughSteps: [
            "Step 1: Incoming API reads check Managed Redis first; cache hits return in under 1 ms.",
            "Step 2: Financial or order mutations commit to Managed SQL (Multi-AZ) with synchronous standby durability.",
            "Step 3: High-velocity sensor/clickstream events go to NoSQL and replicate into the Data Warehouse for BI dashboards."
          ]
        },
        comparisonTable: {
          title: "Managed Database Services Across AWS, Azure & GCP",
          headers: ["Database Category", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["Managed SQL (OLTP)", "Amazon RDS / Aurora", "Azure SQL / Azure PostgreSQL", "Cloud SQL / Cloud Spanner"],
            ["Managed NoSQL", "Amazon DynamoDB", "Azure Cosmos DB", "Firestore / Cloud Bigtable"],
            ["In-Memory Cache", "Amazon ElastiCache (Redis)", "Azure Cache for Redis", "Cloud Memorystore"],
            ["Data Warehouse (OLAP)", "Amazon Redshift", "Azure Synapse Analytics", "Google BigQuery"]
          ]
        },
        examples: [
          {
            title: "Cache-Aside Pattern with Managed Redis & SQL (Python)",
            description: "Check Redis first; on a miss, query Managed SQL and populate the cache with a 60s TTL.",
            language: "python",
            code: `import json

def get_user_profile(user_id: str, redis_client, db_conn):
    cache_key = f"user:{user_id}"
    cached = redis_client.get(cache_key)
    if cached:
        return json.loads(cached)  # Sub-ms cache hit

    # Cache miss -> query Managed SQL (RDS / Cloud SQL)
    row = db_conn.execute("SELECT id, name, plan FROM users WHERE id = %s", (user_id,)).fetchone()
    profile = {"id": row[0], "name": row[1], "plan": row[2]}
    redis_client.setex(cache_key, 60, json.dumps(profile))
    return profile`,
            output: `{"id": "u_42", "name": "Asha", "plan": "pro"}`
          }
        ],
        prosCons: {
          advantages: [
            "Zero manual OS patching, automated point-in-time backups, and push-button Multi-AZ failover.",
            "Purpose-built engines optimize each workload (ACID SQL vs. millisecond NoSQL vs. petabyte OLAP).",
            "Read Replicas and Redis caching scale read-heavy apps without rewriting application logic."
          ],
          disadvantages: [
            "Managed database services cost more per vCPU than raw self-managed VMs.",
            "Proprietary NoSQL APIs (DynamoDB, Cosmos DB) can introduce vendor lock-in."
          ],
          useCases: [
            "Managed SQL: E-commerce orders, banking ledgers, ERP systems.",
            "NoSQL: User profiles, shopping carts, IoT telemetry, leaderboards.",
            "Cache: Session stores, API rate limiting, hot query caching.",
            "Data Warehouse: Executive BI dashboards, historical trend analysis."
          ]
        },
        examPoints: [
          "**Multi-AZ** provides **High Availability** via synchronous standby; **Read Replicas** provide **Read Scalability** via asynchronous replication.",
          "Use **OLTP (RDS/Cloud SQL)** for live transactions and **OLAP (Redshift/BigQuery)** for heavy analytical aggregations.",
          "**NoSQL (DynamoDB/Cosmos DB)** trades complex multi-table joins for predictable single-digit millisecond latency at any scale.",
          "**In-memory caches (Redis)** sit in front of databases to slash read latency and absorb traffic spikes."
        ],
        relatedConceptIds: [
          "cloud-regions-azs",
          "cloud-storage-services",
          "cloud-vpc-networking",
          "cloud-serverless-faas"
        ],
        quickRevision: [
          {
            id: "qr-db-1",
            type: "Comparison",
            question: "What is the difference between a Multi-AZ deployment and a Read Replica in Amazon RDS?",
            answer: "Multi-AZ uses synchronous replication for automatic failover (High Availability), while Read Replicas use asynchronous replication to offload read queries (Scalability).",
            explanation: "A Multi-AZ standby does not serve read traffic during normal operation; it only takes over if the primary AZ fails."
          },
          {
            id: "qr-db-2",
            type: "Scenario",
            question: "Your analytics team wants to run 5-minute BI aggregation queries over 10 TB of historical order logs. Should they query your production RDS PostgreSQL database?",
            answer: "No—offload the data to a Cloud Data Warehouse like BigQuery, Redshift, or Synapse.",
            explanation: "Heavy OLAP scans saturate CPU and disk I/O on a transactional OLTP database, slowing down live customer checkouts; columnar data warehouses are built for parallel scans."
          }
        ]
      },
      {
        id: "cloud-serverless-faas",
        title: "Serverless Computing (FaaS): AWS Lambda, Azure Functions, Cloud Functions & Cold Starts",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Serverless & Event-Driven",
        syllabusTags: ["Cloud Computing"],
        definition:
          "**Serverless Computing / Function-as-a-Service (FaaS)**—such as **AWS Lambda**, **Azure Functions**, and **Google Cloud Run functions**—runs your individual functions on demand in response to events without provisioning or managing any servers, billing strictly per execution and millisecond.",
        whyItExists:
          "Even with Auto Scaling, traditional VMs still run 24/7 (costing money when idle), require OS patching, and take 30–90 seconds to boot during sudden spikes; FaaS eliminates server management and scales to zero when nobody calls your code.",
        howItWorks:
          "1. **Event-Driven Triggers**: You upload your function code and attach triggers such as an HTTP API Gateway request, an S3 file upload, a message queue item, or a cron schedule.\n2. **Ephemeral MicroVM Execution**: When an event arrives, the cloud provider spins up an isolated microVM/container (e.g., AWS Firecracker), runs your handler, and returns the result.\n3. **Cold Start vs. Warm Start**: If no idle container is ready, the platform must download code, start the runtime (Node.js/Python/JVM), and run initialization code—this delay is a **Cold Start** (50 ms to several seconds). Subsequent calls reuse the warm container (**Warm Start**, <5 ms overhead).\n4. **Automatic Concurrency & Scale-to-Zero**: If 1,000 events arrive simultaneously, the platform launches 1,000 parallel function instances; when traffic drops to zero, cost drops to $0.",
        keyDetails: [
          "**Execution Timeouts**: FaaS is built for short-lived tasks—AWS Lambda caps a single invocation at **15 minutes** (and API Gateway HTTP calls at ~29 seconds).",
          "**Mitigating Cold Starts**: Use lighter runtimes (Python/Node/Go over heavy JVM/.NET), keep deployment packages small, or enable **Provisioned Concurrency** for latency-sensitive endpoints.",
          "**Stateless Execution**: Local `/tmp` disk and in-memory variables vanish when a container is recycled—always persist state in DynamoDB, Redis, or S3.",
          "**VPC Overhead**: Historically, attaching Lambda to a VPC added ENI setup latency, though modern AWS Hyperplane ENIs have largely eliminated that delay."
        ],
        workedExample: {
          title: "Event-Driven Image Thumbnail Pipeline",
          scenario:
            "A social app receives 200,000 user photo uploads per day at unpredictable bursts and needs 300x300 thumbnails generated automatically without paying for idle VMs at night.",
          expectedOutcome:
            "Users upload directly to **S3 / Cloud Storage**, which emits an `ObjectCreated` event that triggers a **Lambda / Cloud Function** to resize the image in ~400 ms and save the thumbnail back to S3—costing pennies per day and $0 during idle hours."
        },
        visual: {
          title: "Serverless Cold Start vs. Warm Start Lifecycle",
          caption: "First invocation pays container initialization (Cold Start); subsequent invocations reuse the warm runtime.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Event Trigger Arrives (Idle State)",
                statusNote: "S3 Upload / API Gateway / Queue Message",
                cells: [
                  { label: "0 Active Containers", highlight: "dim" },
                  { label: "$0 Idle Cost", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Cold Start (First Invocation)",
                statusNote: "Download code + boot runtime + init handler (~200–1,500 ms)",
                cells: [
                  { label: "Provision MicroVM", highlight: "warn" },
                  { label: "Init Runtime & Deps", highlight: "warn" },
                  { label: "Run Handler", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Warm Start (Reused Container)",
                statusNote: "Runtime already initialized (<5 ms overhead)",
                cells: [
                  { label: "Warm MicroVM", highlight: "success" },
                  { label: "Run Handler Immediately", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Event Trigger", desc: "HTTP request, object upload, or queue message that invokes the function on demand." },
            { label: "Cold Start", desc: "One-time setup latency when provisioning a fresh microVM and language runtime." },
            { label: "Warm Start", desc: "Fast subsequent executions that reuse an already-initialized container and DB connections." }
          ],
          walkthroughSteps: [
            "Step 1: An event (like an API call or S3 upload) arrives while zero function instances are running.",
            "Step 2: The platform provisions a microVM, initializes the runtime, and executes the handler (Cold Start).",
            "Step 3: Follow-up events within minutes reuse the warm microVM with near-zero startup latency."
          ]
        },
        comparisonTable: {
          title: "Serverless FaaS & Event Services Across AWS, Azure & GCP",
          headers: ["Capability", "AWS", "Microsoft Azure", "Google Cloud (GCP)"],
          rows: [
            ["FaaS Engine", "AWS Lambda", "Azure Functions", "Cloud Run functions"],
            ["HTTP Trigger / API Proxy", "Amazon API Gateway", "Azure API Management / HTTP Trigger", "API Gateway / Cloud Endpoints"],
            ["Max Timeout (Standard)", "15 minutes", "10 min (Consumption) / Unlimited (Premium)", "9 min (Gen 1) / 60 min (Gen 2 HTTP)"],
            ["Cold Start Mitigation", "Provisioned Concurrency / SnapStart", "Premium Plan (Pre-warmed)", "Min Instances (`--min-instances`)"]
          ]
        },
        examples: [
          {
            title: "AWS Lambda Python Handler for S3 Resize Trigger",
            description: "Minimal stateless FaaS handler triggered by an object upload event.",
            language: "python",
            code: `import json

def lambda_handler(event, context):
    for record in event["Records"]:
        bucket = record["s3"]["bucket"]["name"]
        key = record["s3"]["object"]["key"]
        print(f"Generating thumbnail for s3://{bucket}/{key}")
    return {"statusCode": 200, "body": json.dumps({"processed": len(event["Records"])})}`,
            output: `Generating thumbnail for s3://user-uploads/photo-101.jpg`
          }
        ],
        prosCons: {
          advantages: [
            "Zero server administration, OS patching, or capacity planning.",
            "True pay-per-millisecond billing with automatic scale-to-zero.",
            "Instant horizontal concurrency for bursty, event-driven workloads."
          ],
          disadvantages: [
            "Cold starts can add noticeable tail latency for synchronous user-facing APIs.",
            "Not suitable for long-running jobs (>15 mins), stateful WebSockets, or steady 24/7 high-CPU loads (where containers/VMs are cheaper)."
          ],
          useCases: [
            "Thumbnail generation, PDF parsing, and webhook handlers.",
            "Lightweight REST APIs with spiky or unpredictable traffic.",
            "Scheduled cron jobs and stream/queue consumers."
          ]
        },
        examPoints: [
          "**Serverless (FaaS)** abstracts away servers completely, scales to zero, and bills per invocation + execution duration.",
          "A **Cold Start** occurs when a fresh container must initialize the runtime and dependencies before running your code.",
          "FaaS functions must be **stateless** and respect execution timeouts (15 min max on AWS Lambda).",
          "For steady, high-throughput 24/7 workloads, VMs or containers (ECS/GKE/AKS) are usually cheaper than FaaS."
        ],
        relatedConceptIds: [
          "cloud-service-models",
          "cloud-compute-services",
          "cloud-lb-autoscaling",
          "cloud-databases"
        ],
        quickRevision: [
          {
            id: "qr-faas-1",
            type: "Conceptual",
            question: "What causes a Cold Start in Serverless (FaaS), and how can you reduce it?",
            answer: "A Cold Start happens when no warm container is available, forcing the provider to boot a microVM, load your code, and initialize the runtime.",
            explanation: "You can reduce cold starts by choosing fast-booting runtimes (Python/Node/Go), trimming dependencies, or enabling Provisioned Concurrency / Min Instances."
          },
          {
            id: "qr-faas-2",
            type: "Scenario",
            question: "A steady 24/7 video-transcoding service runs at 100% CPU all day for 45 minutes per job. Should it use AWS Lambda or containers/VMs?",
            answer: "Containers or VMs (like ECS/Fargate, GKE, or EC2/Spot VMs).",
            explanation: "AWS Lambda has a 15-minute execution limit and costs more than Reserved/Spot VMs or containers when running continuously at 100% utilization."
          }
        ]
      }
    ]
  }
];
