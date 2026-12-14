import { SubTopic } from "@/types";

export const hldTheoryAdditionsSubTopic: SubTopic = {
  id: "sd-hld-architecture-observability-cloud",
  title: "Monolith vs Microservices, Observability, Cloud Deployment & Cost Optimization",
  questions: [
    {
      id: "sd-hld-theory-arch-1",
      question:
        "Monolith vs Modular Monolith vs Microservices: When should you split a system into Microservices in HLD?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-12-15",
      questionType: "Comparison",
      answer: {
        quickAnswer:
          "Start with a **Modular Monolith** (single deployment unit with strict internal module boundaries) for speed and ACID transactions; move to **Microservices** only when independent team scaling, isolated fault boundaries, heterogeneous tech stacks, or independent burst scaling (e.g., video transcoding vs auth) justify distributed network complexity.",
        mentalModel:
          "A monolith is a single food truck where the chef, cashier, and grill share one kitchen; microservices are a food court with separate kitchens connected by order tickets (network calls + queues).",
        whatItIs:
          "- **Monolith:** Single deployable artifact, in-process method calls (~nanoseconds), single ACID database.\n- **Modular Monolith:** Clean domain modules (Order, Inventory, Billing) inside one binary, communicating via internal interfaces/events.\n- **Microservices:** Independently deployed services owning private databases, communicating via REST/gRPC/Kafka.",
        whyItExists:
          "Premature microservices introduce network latency, distributed transactions (Sagas), partial failures, and DevOps overhead without delivering business value.",
        comparisonTable: {
          title: "Monolith vs Modular Monolith vs Microservices",
          headers: ["Dimension", "Monolith", "Modular Monolith", "Microservices"],
          rows: [
            ["Deployment", "Single artifact", "Single artifact", "Independent per service"],
            ["Data Consistency", "Local ACID transactions", "Local ACID + module boundaries", "Eventual consistency (Saga / Outbox)"],
            ["Scaling", "Scale whole app together", "Scale whole app together", "Scale hot services independently"],
            ["Operational Complexity", "Low", "Low-Medium", "High (K8s, tracing, service mesh)"],
          ],
        },
        codeDemo: {
          language: "text",
          code: `Rule of Thumb in HLD Interviews:
1. Low-to-Medium team size (< 20 engineers) -> Modular Monolith + Read Replicas.
2. Independent scaling / heavy CPU workers (e.g. Video Transcoding, ML Ranking) -> Extract dedicated services.
3. Strict isolation (Payments PCI vault) -> Separate service + isolated DB.`,
          explanation: "Explain *why* you split a service rather than defaulting to 20 microservices.",
        },
        usedInProduction:
          "Shopify (famous Modular Monolith at massive scale) vs Netflix/Uber (domain & burst-isolated microservices).",
        importantTakeaways: [
          "Never split databases prematurely unless independent scaling or compliance requires it.",
          "Microservices trade in-process simplicity for independent deployment and fault isolation.",
        ],
        relatedTopics: [
          { title: "API Gateway & Service Discovery", id: "sd-net-5" },
          { title: "HLD vs LLD & FR/NFR", id: "sd-fund-1" },
        ],
      },
    },
    {
      id: "sd-hld-theory-obs-1",
      question:
        "How do you design Monitoring, Logging, Distributed Tracing, and SLIs/SLOs for Observability in HLD?",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-12-15",
      questionType: "Design-Based",
      answer: {
        quickAnswer:
          "Production observability rests on **Three Pillars** — **Metrics** (Prometheus/Datadog time-series for RED/USE dashboards and alerts), **Structured Logs** (ELK/Loki with `traceId` for root-cause debugging), and **Distributed Traces** (OpenTelemetry spans across services and Kafka) — measured against **SLIs** and **SLOs**.",
        mentalModel:
          "Metrics tell you *something is on fire* (p99 latency spiked), Traces tell you *which room* (PaymentService DB call took 2.1s), and Logs tell you *why* (deadlock on row `acct_42`).",
        whatItIs:
          "- **RED Metrics (Services):** Rate (RPS), Errors (% 5xx), Duration (p50/p95/p99).\n- **USE Metrics (Infra):** Utilization, Saturation, Errors.\n- **SLI / SLO / SLA:** SLI = measured metric (e.g., 99.95% success); SLO = internal target; SLA = external customer contract with penalties.\n- **Distributed Tracing:** Propagates W3C `traceparent` header across HTTP/gRPC/Kafka so every hop shares one `traceId`.",
        whyItExists:
          "In distributed systems, a single user request can touch 10+ microservices; without correlation IDs and tail-latency percentiles, debugging production outages is guesswork.",
        flowDiagram: {
          title: "Three Pillars of Observability Pipeline",
          steps: [
            { step: 1, title: "Service emits Metrics, Logs & OTel Spans", desc: "Injects traceId into every log line" },
            { step: 2, title: "OTel Collector / FluentBit Agent", desc: "Batches, samples, and strips PII" },
            { step: 3, title: "Prometheus (TSDB) + OpenSearch + Tempo/Jaeger", desc: "Dedicated stores for metrics, logs, traces" },
            { step: 4, title: "Grafana Dashboards + Alertmanager (SLO Burn)", desc: "Pages on-call when error budget burns fast" },
          ],
        },
        codeDemo: {
          language: "text",
          code: `Alert on Symptoms (SLO Burn Rate), NOT noisy causes:
- Bad Alert: CPU > 80% for 1 min (noisy, often harmless).
- Good Alert: 5xx Error Rate > 0.5% OR p99 latency > 300ms burning > 2% of monthly error budget.`,
          explanation: "SLO-based alerting minimizes alert fatigue while catching real user impact.",
        },
        usedInProduction:
          "Prometheus + Grafana + OpenTelemetry + Jaeger/Tempo + ELK across cloud-native platforms.",
        importantTakeaways: [
          "Always measure p95 and p99 latency, never just averages.",
          "Propagate traceId across both synchronous HTTP/gRPC and async Kafka headers.",
        ],
        relatedTopics: [
          { title: "Distributed Tracing across Microservices & Kafka", id: "hld-queue-5" },
          { title: "Design Logging & Monitoring Platform", id: "sd-hld-case-24" },
        ],
      },
    },
    {
      id: "sd-hld-theory-cloud-1",
      question:
        "How do Cloud Architecture (Multi-AZ vs Multi-Region), Deployment Strategies, and Cost Optimization work together in HLD?",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-12-15",
      questionType: "Design-Based",
      answer: {
        quickAnswer:
          "Run stateless tiers across **multiple Availability Zones (Multi-AZ)** for sub-millisecond synchronous replication and automatic failover, use **Blue-Green or Canary deployments** for zero-downtime rollouts, and control cloud cost via **CDN offloading, tiered storage (S3 Glacier), autoscaling, and Spot instances** for fault-tolerant workers.",
        mentalModel:
          "Multi-AZ protects against a building power outage; Multi-Region protects against an entire city going dark; Canary deployment tests a new recipe on 2% of diners before changing the whole menu.",
        whatItIs:
          "- **Multi-AZ vs Multi-Region:** AZs are isolated data centers in one region (<2ms RTT, synchronous DB replication). Regions are geographically separate (50–150ms RTT, async replication unless using Spanner/CockroachDB).\n- **Deployment Strategies:** Rolling (gradual pod replacement), Blue-Green (instant LB switch + instant rollback), Canary (1% -> 10% -> 100% with automated error-rate rollback).\n- **Cost Optimization:** Offload static/media reads to CDN, compress payloads, use TTL/lifecycle rules to move cold data from SSD/RDS to S3/Glacier, and run async batch/queue workers on Spot/Preemptible VMs.",
        whyItExists:
          "An architecture that meets 99.99% availability but costs 5x the revenue per user is not viable in production.",
        comparisonTable: {
          title: "Deployment Strategies in Production",
          headers: ["Strategy", "Rollback Speed", "Extra Infra Cost", "Best Use Case"],
          rows: [
            ["Rolling Update", "Medium (re-roll pods)", "Low (1 extra batch)", "Standard stateless API releases"],
            ["Blue-Green", "Instant (LB flip)", "High (2x capacity briefly)", "High-risk releases requiring instant rollback"],
            ["Canary", "Fast (drop 5% weight)", "Low", "Gradual verification on live traffic metrics"],
          ],
        },
        codeDemo: {
          language: "text",
          code: `Cloud Cost Optimization Checklist:
1. CDN Cache Hit Ratio > 90% -> cuts origin egress & compute by 10x.
2. Storage Tiering -> Hot (Redis/NVMe) -> Warm (S3 Standard) -> Cold (S3 Glacier).
3. Compute -> Reserved/Savings Plans for baseline + Auto-Scaling/Spot for burst.`,
          explanation: "Always mention cost vs availability trade-offs in senior HLD interviews.",
        },
        usedInProduction:
          "AWS EKS / ECS Multi-AZ deployments with Argo Rollouts (Canary) and S3 Lifecycle policies.",
        importantTakeaways: [
          "Multi-AZ gives high availability with low latency; Multi-Region adds disaster recovery and geo-locality.",
          "Canary deployments paired with automated SLO checks catch bad releases before 100% impact.",
        ],
        relatedTopics: [
          { title: "High Availability & Disaster Recovery (RPO/RTO)", id: "sd-sec-rel-2" },
          { title: "Auto-Scaling & Health Checks", id: "hld-scale-6" },
        ],
      },
    },
  ],
};
