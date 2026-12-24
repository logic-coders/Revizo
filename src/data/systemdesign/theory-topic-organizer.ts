import { Category, Question, SubTopic } from "@/types";
import { hldTheoryFlowDiagrams } from "./theory-diagrams-hld";
import {
  lldRichVisuals,
  lldTheoryClassDiagrams,
  lldTheoryFlowDiagrams,
} from "./theory-diagrams-lld";
import { sdRichVisualsPart1 } from "./sd-rich-visuals-part1";
import { sdRichVisualsPart2 } from "./sd-rich-visuals-part2";
import { hldDeepVisuals } from "./hld-deep-visuals";

const allRichVisuals = {
  ...sdRichVisualsPart1,
  ...sdRichVisualsPart2,
  ...hldDeepVisuals,
  ...lldRichVisuals,
};

const NO_EXTRA_DIAGRAM_IDS = new Set([
  "hld-atomic-fr-nfr",
  "hld-atomic-capacity",
  "hld-atomic-consistency-models",
  "hld-atomic-cloud-cost",
]);

export function buildConceptTopic(
  id: string,
  title: string,
  icon: string,
  items: { subTopicId: string; title: string; questionId: string }[],
  lookup: Map<string, Question>
): Category {
  const subTopics: SubTopic[] = [];
  for (const item of items) {
    const src = lookup.get(item.questionId);
    if (!src) {
      throw new Error(`Missing theory concept ${item.questionId} for ${item.subTopicId}`);
    }
    const skipDiagram = NO_EXTRA_DIAGRAM_IDS.has(item.questionId);
    const flowDiagram = skipDiagram
      ? undefined
      : src.answer.flowDiagram ||
        hldTheoryFlowDiagrams[item.questionId] ||
        lldTheoryFlowDiagrams[item.questionId];
    const classDiagram = skipDiagram
      ? undefined
      : src.answer.classDiagram || lldTheoryClassDiagrams[item.questionId];
    const visualDiagrams = skipDiagram
      ? undefined
      : src.answer.visualDiagrams || allRichVisuals[item.questionId];

    subTopics.push({
      id: item.subTopicId,
      title: item.title,
      questions: [
        {
          ...src,
          question: item.title,
          questionType: "Concept",
          answer: {
            ...src.answer,
            flowDiagram,
            classDiagram,
            visualDiagrams,
          },
        },
      ],
    });
  }
  return { id, title, icon, subTopics };
}

export function buildHldTheoryCategories(lookup: Map<string, Question>): Category[] {
  return [
    buildConceptTopic(
      "hld-topic-core-scalability",
      "Core Principles and Scalability",
      "📐",
      [
        { subTopicId: "hld-vs-lld", title: "HLD vs LLD", questionId: "hld-atomic-hld-vs-lld" },
        { subTopicId: "fr-and-nfr", title: "Functional vs Non-Functional Requirements (FR & NFR)", questionId: "hld-atomic-fr-nfr" },
        { subTopicId: "capacity-estimation", title: "Capacity Estimation (Back-of-the-Envelope Math)", questionId: "hld-atomic-capacity" },
        { subTopicId: "latency-vs-throughput", title: "Latency vs Throughput", questionId: "hld-atomic-latency-throughput" },
        { subTopicId: "vertical-vs-horizontal-scaling", title: "Vertical Scaling vs Horizontal Scaling", questionId: "hld-atomic-scaling" },
        { subTopicId: "stateful-vs-stateless", title: "Stateful vs Stateless Services", questionId: "hld-atomic-stateful-stateless" },
        { subTopicId: "elasticity-auto-scaling", title: "Elasticity & Cloud Auto-Scaling", questionId: "hld-scale-6" },
        { subTopicId: "active-active-vs-passive-ha", title: "Active-Active vs Active-Passive High Availability", questionId: "hld-scale-5" },
        { subTopicId: "monolith-vs-microservices", title: "Monolith vs Modular Monolith vs Microservices", questionId: "sd-hld-theory-arch-1" },
      ],
      lookup
    ),
    buildConceptTopic(
      "hld-topic-networking",
      "Networking and Communication",
      "🌐",
      [
        { subTopicId: "dns-and-anycast", title: "DNS Resolution & Anycast Routing", questionId: "hld-atomic-dns-anycast" },
        { subTopicId: "cdn-push-vs-pull", title: "Content Delivery Networks (Push vs Pull CDN)", questionId: "hld-cache-5" },
        { subTopicId: "forward-vs-reverse-proxy", title: "Forward Proxy vs Reverse Proxy", questionId: "hld-atomic-proxies" },
        { subTopicId: "l4-vs-l7-load-balancing", title: "Load Balancers (Layer 4 vs Layer 7)", questionId: "hld-scale-2" },
        { subTopicId: "load-balancing-algorithms", title: "Load Balancing Algorithms", questionId: "hld-scale-3" },
        { subTopicId: "tls-termination-https", title: "HTTPS & TLS Termination", questionId: "hld-atomic-tls-termination" },
        { subTopicId: "api-gateway", title: "API Gateway", questionId: "hld-atomic-api-gateway" },
        { subTopicId: "service-discovery-mesh", title: "Service Discovery & Service Mesh", questionId: "hld-atomic-service-discovery" },
        { subTopicId: "http-versions", title: "HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)", questionId: "hld-atomic-http-versions" },
        { subTopicId: "tcp-connection-pooling", title: "TCP Connection Pooling & HTTP Keep-Alive", questionId: "hld-atomic-conn-pool" },
        { subTopicId: "rest-vs-grpc-vs-graphql", title: "REST vs gRPC vs GraphQL", questionId: "hld-queue-3" },
        { subTopicId: "api-design-contracts", title: "API Design, REST Contracts, Status Codes & Pagination", questionId: "hld-deep-api-design" },
        { subTopicId: "websockets-sse-long-polling", title: "WebSockets vs Server-Sent Events (SSE) vs Long Polling", questionId: "hld-atomic-websockets-sse" },
      ],
      lookup
    ),
    buildConceptTopic(
      "hld-topic-database",
      "Database Design",
      "🗄️",
      [
        { subTopicId: "sql-vs-nosql", title: "SQL vs NoSQL Databases", questionId: "hld-db-2" },
        { subTopicId: "database-indexing", title: "Database Indexing & Composite Index Rules", questionId: "hld-atomic-indexing" },
        { subTopicId: "advanced-indexes-locking", title: "Partial Indexes, GiST Range Exclusion & Bitmask Locking", questionId: "hld-deep-advanced-sql-indexes" },
        { subTopicId: "concurrent-locking", title: "Optimistic vs Pessimistic Concurrent Locking", questionId: "hld-deep-locking" },
        { subTopicId: "double-entry-ledger", title: "Double-Entry Immutable Ledger & Hot-Account Sub-Bucketing", questionId: "hld-deep-double-entry" },
        { subTopicId: "btree-vs-lsm-engines", title: "B+ Trees vs LSM-Tree Storage Engines", questionId: "hld-db-4" },
        { subTopicId: "lsm-compaction", title: "LSM-Tree Compaction (Size-Tiered vs Leveled)", questionId: "dist-search-5" },
        { subTopicId: "denormalization-optimization", title: "Denormalization & Query Optimization", questionId: "hld-atomic-denormalization" },
        { subTopicId: "database-replication", title: "Database Replication & Replication Lag", questionId: "hld-db-3" },
        { subTopicId: "partitioning-vs-sharding", title: "Partitioning vs Sharding", questionId: "hld-atomic-partitioning-sharding" },
        { subTopicId: "horizontal-sharding-keys", title: "Horizontal Sharding & Shard Keys", questionId: "hld-db-1" },
        { subTopicId: "acid-vs-base", title: "ACID vs BASE", questionId: "hld-db-5" },
        { subTopicId: "polyglot-persistence", title: "Polyglot Persistence", questionId: "hld-db-6" },
        { subTopicId: "connection-pooling-sizing", title: "Database Connection Pool Sizing", questionId: "hld-db-7" },
        { subTopicId: "serverless-db-multiplexing", title: "Serverless Database Connection Multiplexing", questionId: "dist-search-7" },
        { subTopicId: "write-ahead-logging-aries", title: "Write-Ahead Logging (WAL) & ARIES", questionId: "dist-search-3" },
      ],
      lookup
    ),
    buildConceptTopic(
      "hld-topic-caching",
      "Caching",
      "⚡",
      [
        { subTopicId: "cache-aside", title: "Cache-Aside (Lazy Loading)", questionId: "hld-atomic-cache-aside" },
        { subTopicId: "read-through-cache", title: "Read-Through Caching", questionId: "hld-atomic-read-through" },
        { subTopicId: "write-through-cache", title: "Write-Through Caching", questionId: "hld-atomic-write-through" },
        { subTopicId: "write-back-cache", title: "Write-Back (Write-Behind) Caching", questionId: "hld-atomic-write-back" },
        { subTopicId: "write-around-cache", title: "Write-Around Caching", questionId: "hld-atomic-write-around" },
        { subTopicId: "cache-eviction-policies", title: "Cache Eviction Policies (LRU, LFU, FIFO, ARC)", questionId: "hld-cache-2" },
        { subTopicId: "cache-invalidation", title: "Cache Invalidation & TTL Strategies", questionId: "hld-cache-6" },
        { subTopicId: "cache-failure-modes", title: "Cache Penetration, Stampede & Avalanche", questionId: "hld-cache-3" },
        { subTopicId: "hot-keys-distributed-cache", title: "Hot Keys in Distributed Caches", questionId: "hld-atomic-hot-keys" },
        { subTopicId: "redis-vs-memcached", title: "Redis vs Memcached", questionId: "hld-cache-4" },
      ],
      lookup
    ),
    buildConceptTopic(
      "hld-topic-messaging",
      "Message Queues & Event-Driven Architecture",
      "📨",
      [
        { subTopicId: "rabbitmq-vs-kafka", title: "Message Queue (RabbitMQ) vs Event Log (Kafka)", questionId: "hld-queue-1" },
        { subTopicId: "message-ordering", title: "Message Ordering Guarantees", questionId: "hld-atomic-msg-ordering" },
        { subTopicId: "delivery-semantics", title: "At-Most-Once, At-Least-Once & Exactly-Once Delivery", questionId: "hld-queue-2" },
        { subTopicId: "idempotent-apis", title: "Idempotent Consumers & Idempotency Keys", questionId: "hld-queue-4" },
        { subTopicId: "saga-transactional-outbox", title: "Saga Pattern & Transactional Outbox (CDC)", questionId: "hld-deep-outbox-saga" },
        { subTopicId: "dlq-exponential-backoff", title: "Dead Letter Queues (DLQ) & Exponential Backoff", questionId: "hld-queue-6" },
        { subTopicId: "distributed-tracing-kafka", title: "Distributed Tracing across Kafka Queues", questionId: "hld-queue-5" },
      ],
      lookup
    ),
    buildConceptTopic(
      "hld-topic-distributed",
      "Distributed Systems",
      "🧭",
      [
        { subTopicId: "cap-theorem", title: "CAP Theorem", questionId: "hld-atomic-cap" },
        { subTopicId: "pacelc-theorem", title: "PACELC Theorem", questionId: "hld-atomic-pacelc" },
        { subTopicId: "consistency-models", title: "Consistency Models (Strong, Causal, Eventual)", questionId: "hld-atomic-consistency-models" },
        { subTopicId: "consensus-raft", title: "Consensus & Raft Algorithm", questionId: "dist-cap-2" },
        { subTopicId: "leader-election", title: "Leader Election (ZooKeeper & etcd)", questionId: "dist-cap-3" },
        { subTopicId: "quorum-reads-writes", title: "Quorum Reads & Writes (R + W > N)", questionId: "dist-cap-4" },
        { subTopicId: "lamport-vector-clocks", title: "Lamport Timestamps & Vector Clocks", questionId: "dist-cap-5" },
        { subTopicId: "google-spanner-truetime", title: "Google Spanner & TrueTime", questionId: "dist-cap-6" },
        { subTopicId: "split-brain-fencing-tokens", title: "Split-Brain & Fencing Tokens / STONITH", questionId: "dist-resil-5" },
        { subTopicId: "distributed-locks", title: "Distributed Locking (Redis Redlock vs ZooKeeper)", questionId: "dist-lock-1" },
        { subTopicId: "unique-id-generation", title: "Unique ID Generation (Snowflake vs UUID)", questionId: "dist-lock-2" },
        { subTopicId: "crdts-collaborative-editing", title: "CRDTs & Collaborative Editing", questionId: "dist-lock-3" },
        { subTopicId: "gossip-protocol", title: "Gossip Protocol & Failure Detection", questionId: "dist-lock-4" },
        { subTopicId: "distributed-rate-limiting", title: "Distributed Rate Limiting (Redis & Lua)", questionId: "dist-lock-5" },
        { subTopicId: "write-skew-ssi", title: "Write Skew & Serializable Snapshot Isolation (SSI)", questionId: "dist-lock-6" },
        { subTopicId: "multi-region-replication", title: "Multi-Region Active-Active Replication", questionId: "dist-search-6" },
        { subTopicId: "inverted-index", title: "Inverted Index (Elasticsearch / Lucene)", questionId: "dist-search-1" },
        { subTopicId: "spatial-indexing-geohash-h3", title: "Spatial Indexing (Geohash, S2, H3)", questionId: "dist-search-2" },
        { subTopicId: "bloom-vs-cuckoo-filters", title: "Bloom Filters vs Cuckoo Filters", questionId: "dist-search-4" },
      ],
      lookup
    ),
    buildConceptTopic(
      "hld-topic-security-observability-cloud",
      "Security, Reliability, Observability & Cloud",
      "🛡️",
      [
        { subTopicId: "api-security-oauth-jwt", title: "API Security, OAuth 2.0 & JWT", questionId: "hld-atomic-api-security" },
        { subTopicId: "ddos-protection", title: "DDoS Protection & Edge Defense", questionId: "hld-atomic-ddos" },
        { subTopicId: "encryption-secrets", title: "Encryption (At Rest, In Transit) & Secrets Management", questionId: "hld-atomic-encryption-secrets" },
        { subTopicId: "ha-disaster-recovery", title: "High Availability & Disaster Recovery", questionId: "sd-sec-rel-2" },
        { subTopicId: "rpo-vs-rto", title: "RPO vs RTO", questionId: "dist-resil-3" },
        { subTopicId: "load-shedding-backpressure", title: "Load Shedding, Concurrency Limits & Backpressure", questionId: "dist-resil-2" },
        { subTopicId: "virtual-waiting-room", title: "Virtual Waiting Room & High-Contention Flash Admission", questionId: "hld-deep-waiting-room" },
        { subTopicId: "bft-vs-cft", title: "Byzantine vs Crash Fault Tolerance (BFT vs CFT)", questionId: "dist-resil-1" },
        { subTopicId: "chaos-engineering", title: "Chaos Engineering", questionId: "dist-resil-4" },
        { subTopicId: "monitoring-metrics-slos", title: "Monitoring, Metrics & SLIs/SLOs/SLAs", questionId: "hld-atomic-monitoring-slos" },
        { subTopicId: "centralized-logging-tracing", title: "Centralized Logging & Distributed Tracing", questionId: "hld-atomic-logging-tracing" },
        { subTopicId: "cloud-deployment-strategies", title: "Cloud Deployment Strategies (Rolling, Blue-Green, Canary)", questionId: "hld-atomic-cloud-deployment" },
        { subTopicId: "cloud-cost-optimization", title: "Cloud Cost Optimization & FinOps Sizing", questionId: "hld-atomic-cloud-cost" },
        { subTopicId: "mapreduce-shuffling", title: "Distributed Batch Processing (MapReduce / Spark)", questionId: "dist-resil-6" },
      ],
      lookup
    ),
  ];
}

export function buildLldTheoryCategories(lookup: Map<string, Question>): Category[] {
  return [
    buildConceptTopic(
      "lld-topic-oop-fundamentals",
      "OOP Fundamentals",
      "🧱",
      [
        { subTopicId: "classes-and-objects", title: "Classes and Objects", questionId: "lld-atomic-classes-objects" },
        { subTopicId: "encapsulation", title: "Encapsulation", questionId: "lld-atomic-encapsulation" },
        { subTopicId: "abstraction", title: "Abstraction", questionId: "lld-atomic-abstraction" },
        { subTopicId: "inheritance", title: "Inheritance", questionId: "lld-atomic-inheritance" },
        { subTopicId: "polymorphism", title: "Polymorphism", questionId: "lld-atomic-polymorphism" },
        { subTopicId: "interfaces-vs-abstract-classes", title: "Interfaces vs Abstract Classes", questionId: "sd-lld-theory-oop-2" },
        { subTopicId: "object-lifecycle-immutability", title: "Object Lifecycle, Immutability & equals()/hashCode()", questionId: "sd-lld-theory-oop-3" },
      ],
      lookup
    ),
    buildConceptTopic(
      "lld-topic-class-relationships",
      "Class Relationships & Coupling",
      "🔗",
      [
        { subTopicId: "association", title: "Association", questionId: "lld-atomic-association" },
        { subTopicId: "aggregation", title: "Aggregation", questionId: "lld-atomic-aggregation" },
        { subTopicId: "composition", title: "Composition", questionId: "lld-atomic-composition" },
        { subTopicId: "dependency", title: "Dependency", questionId: "lld-atomic-dependency" },
        { subTopicId: "coupling-vs-cohesion", title: "Coupling vs Cohesion", questionId: "lld-atomic-coupling-cohesion" },
        { subTopicId: "composition-over-inheritance", title: "Composition over Inheritance", questionId: "lld-atomic-composition-vs-inheritance" },
        { subTopicId: "dependency-injection-loose-coupling", title: "Dependency Injection & Loose Coupling", questionId: "sd-lld-theory-rel-3" },
      ],
      lookup
    ),
    buildConceptTopic(
      "lld-topic-solid-principles",
      "SOLID Principles",
      "🏛️",
      [
        { subTopicId: "solid-srp", title: "Single Responsibility Principle (SRP)", questionId: "lld-solid-1" },
        { subTopicId: "solid-ocp", title: "Open/Closed Principle (OCP)", questionId: "lld-solid-2" },
        { subTopicId: "solid-lsp", title: "Liskov Substitution Principle (LSP)", questionId: "lld-solid-3" },
        { subTopicId: "solid-isp", title: "Interface Segregation Principle (ISP)", questionId: "lld-solid-4" },
        { subTopicId: "solid-dip", title: "Dependency Inversion Principle (DIP)", questionId: "lld-solid-5" },
        { subTopicId: "law-of-demeter", title: "Law of Demeter", questionId: "lld-solid-6" },
      ],
      lookup
    ),
    buildConceptTopic(
      "lld-topic-uml-diagrams",
      "UML Diagrams",
      "📊",
      [
        { subTopicId: "uml-class-diagram", title: "UML Class Diagram", questionId: "sd-lld-theory-uml-1" },
        { subTopicId: "uml-sequence-diagram", title: "UML Sequence Diagram", questionId: "lld-atomic-uml-sequence" },
        { subTopicId: "uml-activity-diagram", title: "UML Activity Diagram", questionId: "lld-atomic-uml-activity" },
        { subTopicId: "uml-state-diagram", title: "UML State Diagram", questionId: "lld-atomic-uml-state" },
      ],
      lookup
    ),
    buildConceptTopic(
      "lld-topic-creational-patterns",
      "Creational Design Patterns",
      "🏭",
      [
        { subTopicId: "pattern-singleton", title: "Singleton Pattern", questionId: "lld-create-1" },
        { subTopicId: "pattern-factory-method", title: "Factory Method Pattern", questionId: "lld-create-2" },
        { subTopicId: "pattern-abstract-factory", title: "Abstract Factory Pattern", questionId: "lld-create-6" },
        { subTopicId: "pattern-builder", title: "Builder Pattern", questionId: "lld-create-3" },
        { subTopicId: "pattern-prototype", title: "Prototype Pattern & Deep Copy", questionId: "lld-create-4" },
        { subTopicId: "pattern-object-pool", title: "Object Pool Pattern", questionId: "lld-create-5" },
      ],
      lookup
    ),
    buildConceptTopic(
      "lld-topic-structural-patterns",
      "Structural Design Patterns",
      "🧩",
      [
        { subTopicId: "pattern-adapter", title: "Adapter Pattern", questionId: "lld-struct-1" },
        { subTopicId: "pattern-decorator", title: "Decorator Pattern", questionId: "lld-struct-2" },
        { subTopicId: "pattern-proxy", title: "Proxy Pattern (vs Decorator)", questionId: "lld-struct-3" },
        { subTopicId: "pattern-facade", title: "Facade Pattern", questionId: "lld-struct-4" },
        { subTopicId: "pattern-composite", title: "Composite Pattern", questionId: "lld-struct-5" },
        { subTopicId: "pattern-flyweight", title: "Flyweight Pattern", questionId: "lld-struct-6" },
        { subTopicId: "pattern-bridge", title: "Bridge Pattern", questionId: "sd-lld-pat-1" },
      ],
      lookup
    ),
    buildConceptTopic(
      "lld-topic-behavioral-patterns",
      "Behavioral & Concurrency Patterns",
      "🎭",
      [
        { subTopicId: "pattern-strategy", title: "Strategy Pattern", questionId: "lld-behav-1" },
        { subTopicId: "pattern-observer", title: "Observer Pattern", questionId: "lld-behav-2" },
        { subTopicId: "pattern-state", title: "State Pattern", questionId: "lld-behav-3" },
        { subTopicId: "pattern-command", title: "Command Pattern", questionId: "lld-behav-4" },
        { subTopicId: "pattern-chain-of-responsibility", title: "Chain of Responsibility Pattern", questionId: "lld-behav-5" },
        { subTopicId: "pattern-template-method", title: "Template Method Pattern", questionId: "lld-behav-7" },
        { subTopicId: "pattern-iterator", title: "Iterator Pattern", questionId: "sd-lld-pat-2" },
        { subTopicId: "pattern-producer-consumer", title: "Producer-Consumer Concurrency Pattern", questionId: "lld-behav-6" },
      ],
      lookup
    ),
  ];
}
