import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import { hldFundamentalsCategory } from "./systemdesign/hld-fundamentals";
import { lldDesignPatternsCategory } from "./systemdesign/lld-design-patterns";
import { distributedSystemsCategory } from "./systemdesign/distributed-systems";
import { hldCaseStudiesCategory } from "./systemdesign/hld-case-studies";
import { hldCaseStudiesPart2 } from "./systemdesign/hld-case-studies-part2";
import { hldCaseStudiesPart3 } from "./systemdesign/hld-case-studies-part3";
import { lldCaseStudiesCategory } from "./systemdesign/lld-case-studies";
import { hldFlowDiagrams } from "./systemdesign/hld-flow-diagrams";
import { lldFlowDiagrams } from "./systemdesign/lld-flow-diagrams";
import { hldNetworkFlows } from "./systemdesign/hld-network-flows";
import { lldClassDiagrams } from "./systemdesign/lld-class-diagrams";
import { hldPenPaperCode } from "./systemdesign/hld-pen-paper-code";
import {
  sdDeepTechExpansions,
  sdFundamentalsAdditions,
  sdNetworkingCategory,
  sdSecurityReliabilityCategory,
} from "./systemdesign/sd-fundamentals-networking-security";
import {
  sdLldMissingCaseStudies,
  sdLldPatternAdditions,
} from "./systemdesign/sd-lld-expansions";

function extractSubTopic(cat: Category, subTopicId: string): SubTopic {
  const found = cat.subTopics.find((st) => st.id === subTopicId);
  if (!found) {
    throw new Error(`Missing subTopic ${subTopicId} in ${cat.id}`);
  }
  return found;
}

// Attach working network architecture flows, diagrams & pen-paper code to HLD case studies (1..10)
hldCaseStudiesCategory.subTopics.forEach((sub) => {
  sub.questions.forEach((q) => {
    if (hldFlowDiagrams[q.id]) q.answer.flowDiagram = hldFlowDiagrams[q.id];
    if (hldNetworkFlows[q.id]) q.answer.hldNetworkFlow = hldNetworkFlows[q.id];
    if (hldPenPaperCode[q.id]) q.answer.penPaperCode = hldPenPaperCode[q.id];
  });
});

// Attach runtime flow architecture & UML class diagrams to LLD case studies (1..10) + SOLID/Patterns
[lldCaseStudiesCategory, lldDesignPatternsCategory].forEach((category) => {
  category.subTopics.forEach((sub) => {
    sub.questions.forEach((q) => {
      if (lldFlowDiagrams[q.id]) q.answer.flowDiagram = lldFlowDiagrams[q.id];
      if (lldClassDiagrams[q.id]) q.answer.classDiagram = lldClassDiagrams[q.id];
    });
  });
});

// Module 1: System Design Fundamentals
const sdFundamentalsCat: Category = {
  id: "sd-mod-fundamentals-cat",
  title: "Core Principles, Scalability, Latency/Throughput & Consistency",
  icon: "📐",
  subTopics: [
    {
      id: "sd-requirements-capacity-scaling",
      title: "HLD vs LLD, FR/NFR, Capacity Math, Latency vs Throughput & PACELC",
      questions: sdFundamentalsAdditions,
    },
    extractSubTopic(hldFundamentalsCategory, "scalability-load-balancing"),
    extractSubTopic(distributedSystemsCategory, "consensus-consistency"),
  ],
};

// Module 3: Database Design & Storage
const dbScalingSub = extractSubTopic(hldFundamentalsCategory, "database-scaling-storage");
const sdDatabaseCat: Category = {
  id: "sd-mod-database-cat",
  title: "SQL/NoSQL Selection, B+ Tree vs LSM Indexing, Replication & Sharding",
  icon: "🗄️",
  subTopics: [
    {
      ...dbScalingSub,
      questions: [
        ...sdDeepTechExpansions.filter((q) => q.id === "sd-db-extra-1"),
        ...dbScalingSub.questions,
      ],
    },
  ],
};

// Module 4: Caching Architecture
const cachingSub = extractSubTopic(hldFundamentalsCategory, "caching-cdn");
const sdCachingCat: Category = {
  id: "sd-mod-caching-cat",
  title: "Distributed Caching Strategies, Eviction & Failure Defenses",
  icon: "⚡",
  subTopics: [
    {
      ...cachingSub,
      questions: [
        ...sdDeepTechExpansions.filter((q) => q.id === "sd-cache-extra-1"),
        ...cachingSub.questions,
      ],
    },
  ],
};

// Module 5: Messaging & Async Processing
const messagingSub = extractSubTopic(hldFundamentalsCategory, "message-queues-microservices");
const sdMessagingCat: Category = {
  id: "sd-mod-messaging-cat",
  title: "Message Queues vs Event Streaming, Ordering, DLQs & Idempotency",
  icon: "📨",
  subTopics: [
    {
      ...messagingSub,
      questions: [
        ...sdDeepTechExpansions.filter((q) => q.id === "sd-msg-extra-1"),
        ...messagingSub.questions,
      ],
    },
  ],
};

// Module 6: Distributed Systems Internals
const lockIdSub = extractSubTopic(distributedSystemsCategory, "distributed-locking-id");
const searchSub = extractSubTopic(distributedSystemsCategory, "search-storage-internals");
const sdDistributedInternalsCat: Category = {
  id: "sd-mod-distributed-internals-cat",
  title: "Clocks, Quorums, Split-Brain, Locks, Unique IDs & Search Internals",
  icon: "🧭",
  subTopics: [
    {
      id: "sd-clocks-quorums-splitbrain",
      title: "Distributed Clocks (Lamport, Vector, TrueTime), Quorums & Split-Brain",
      questions: sdDeepTechExpansions.filter((q) => q.id === "sd-dist-extra-1"),
    },
    lockIdSub,
    searchSub,
  ],
};

// Module 7: Security & Reliability Engineering
const resilienceSub = extractSubTopic(distributedSystemsCategory, "fault-tolerance-resilience");
const sdSecurityRelMergedCat: Category = {
  ...sdSecurityReliabilityCategory,
  subTopics: [
    ...sdSecurityReliabilityCategory.subTopics,
    resilienceSub,
  ],
};

// Module 8: Low-Level Design (LLD) & Design Patterns
const structPatternsSub = extractSubTopic(lldDesignPatternsCategory, "structural-patterns");
const behavPatternsSub = extractSubTopic(lldDesignPatternsCategory, "behavioral-concurrency-patterns");

const lldDesignPatternsMergedCat: Category = {
  ...lldDesignPatternsCategory,
  subTopics: [
    extractSubTopic(lldDesignPatternsCategory, "solid-principles"),
    extractSubTopic(lldDesignPatternsCategory, "creational-patterns"),
    {
      ...structPatternsSub,
      questions: [
        ...structPatternsSub.questions,
        ...sdLldPatternAdditions.filter((q) => q.id === "sd-lld-pat-1"),
      ],
    },
    {
      ...behavPatternsSub,
      questions: [
        ...behavPatternsSub.questions,
        ...sdLldPatternAdditions.filter((q) => q.id === "sd-lld-pat-2"),
      ],
    },
  ],
};

const lldCaseStudiesMergedCat: Category = {
  id: "sd-lld-case-studies",
  title: "18 Machine Coding & Low-Level Design (LLD) Case Studies",
  icon: "🛠️",
  subTopics: [
    extractSubTopic(lldCaseStudiesCategory, "sd-lld-core-cases"),
    {
      id: "sd-lld-enterprise-cases",
      title: "Enterprise & Game Systems (Library, Chess, Vending, Car Rental, Food, Hotel, Notification, Rate Limiter)",
      questions: sdLldMissingCaseStudies,
    },
  ],
};

// Module 9: High-Level Design (HLD) Case Studies (All 24 Mandatory HLD Problems)
const hldCaseStudiesMergedCat: Category = {
  id: "sd-hld-case-studies",
  title: "24 High-Level Design (HLD) Case Studies",
  icon: "🏗️",
  subTopics: [
    extractSubTopic(hldCaseStudiesCategory, "sd-hld-core-cases"),
    {
      id: "sd-hld-social-commerce-messaging",
      title: "Messaging, Social & Commerce (WhatsApp, Slack/Chat, Instagram, Swiggy/Zomato, Amazon, Payment Gateway, BookMyShow)",
      questions: hldCaseStudiesPart2,
    },
    {
      id: "sd-hld-storage-search-fintech-infra",
      title: "Storage, Ranking & Core Platforms (Google Drive, Autocomplete, News Feed ML, Ticketmaster/IRCTC, Core Banking, Inventory, Logging/Monitoring)",
      questions: hldCaseStudiesPart3,
    },
  ],
};

export const systemDesignModules: SubjectModule[] = [
  {
    id: "sd-module-fundamentals",
    title: "System Design Fundamentals",
    description:
      "HLD vs LLD, FR/NFR, Capacity Estimation, Latency vs Throughput, Scaling, Load Balancing, CAP, PACELC, Consistency & ACID/BASE",
    icon: "📐",
    categories: [sdFundamentalsCat],
  },
  {
    id: "sd-module-networking",
    title: "Networking & Communication",
    description:
      "DNS & Anycast, Push vs Pull CDN, Forward/Reverse Proxy, L4/L7 Load Balancing, TLS, HTTP/2/3 QUIC, REST vs gRPC vs WebSockets/SSE, Gateways & Service Mesh",
    icon: "🌐",
    categories: [sdNetworkingCategory],
  },
  {
    id: "sd-module-database",
    title: "Database Design & Storage",
    description:
      "SQL vs NoSQL, B+ Tree vs LSM-Tree Internals, Composite Indexing, Denormalization, Primary-Replica Replication, Sharding & Consistent Hashing",
    icon: "🗄️",
    categories: [sdDatabaseCat],
  },
  {
    id: "sd-module-caching",
    title: "Caching Architecture",
    description:
      "Redis vs Memcached, Cache-Aside/Read-Through/Write-Through/Write-Back/Write-Around, LRU/LFU & Stampede/Penetration/Avalanche/Hot-Key Mitigations",
    icon: "⚡",
    categories: [sdCachingCat],
  },
  {
    id: "sd-module-messaging",
    title: "Messaging & Async Processing",
    description:
      "Point-to-Point Queues vs Pub/Sub Logs (RabbitMQ vs Kafka), Partition Ordering, Retries & DLQ, Idempotency & Transactional Outbox",
    icon: "📨",
    categories: [sdMessagingCat],
  },
  {
    id: "sd-module-distributed",
    title: "Distributed Systems Internals",
    description:
      "Lamport/Vector Clocks & TrueTime, Quorums (R+W>N), Split-Brain, Consensus (Raft/Paxos), Distributed Locks/Fencing, Snowflake IDs & Search/Geo Indexing",
    icon: "🧭",
    categories: [sdDistributedInternalsCat],
  },
  {
    id: "sd-module-security-reliability",
    title: "Security & Reliability Engineering",
    description:
      "OAuth2/JWT, mTLS, Envelope KMS Encryption, DDoS Mitigation, Circuit Breakers/Bulkheads, Multi-Region Active-Active/Passive HA, Backups & RPO/RTO",
    icon: "🔐",
    categories: [sdSecurityRelMergedCat],
  },
  {
    id: "sd-module-lld",
    title: "Low-Level Design (LLD) & Design Patterns",
    description:
      "SOLID Principles, all Creational/Structural/Behavioral Patterns (including Bridge & Iterator) + 18 complete Machine Coding Case Studies with UML & Java code",
    icon: "🛠️",
    categories: [lldDesignPatternsMergedCat, lldCaseStudiesMergedCat],
  },
  {
    id: "sd-module-hld",
    title: "High-Level Design (HLD) Case Studies",
    description:
      "All 24 Essential System Design Case Studies — full requirements, capacity math, APIs, schemas, interactive architecture flows, sharding & trade-offs",
    icon: "🏗️",
    categories: [hldCaseStudiesMergedCat],
  },
];

const allSystemDesignCategories: Category[] = systemDesignModules.flatMap(
  (m) => m.categories
);

const totalQuestions = allSystemDesignCategories.reduce(
  (sum, c) =>
    sum + c.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const systemDesignSubject: Subject = {
  id: "system-design",
  slug: "system-design",
  title: "System Design",
  tagline:
    "9 Modules: Distributed Systems Theory, Networking/CDN, Storage, 18 LLD Machine Coding & 24 HLD Architectures",
  description:
    "Complete System Design mastery across 9 modules—combining core distributed systems, networking, storage, caching, and security fundamentals with 18 UML-backed LLD blueprints and 24 deep HLD case studies.",
  icon: "📐",
  difficulty: "Intermediate to Advanced",
  totalQuestions,
  color: "#0ea5e9",
  gradient: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
  modules: systemDesignModules,
  categories: allSystemDesignCategories,
};
