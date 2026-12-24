import { Category, HLDBlueprintVariant, Question, Subject, SubjectModule, SubTopic } from "@/types";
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
import { lldTheoryFoundationsCategory } from "./systemdesign/lld-theory-foundations";
import { hldTheoryAdditionsSubTopic } from "./systemdesign/hld-theory-additions";
import { lldToHldEnrichments } from "./systemdesign/unified-lld-to-hld";
import { hldToLldPart1 } from "./systemdesign/unified-hld-to-lld-part1";
import { hldToLldPart2 } from "./systemdesign/unified-hld-to-lld-part2";
import {
  buildHldTheoryCategories,
  buildLldTheoryCategories,
} from "./systemdesign/theory-topic-organizer";
import { unifiedMentorEnrichments } from "./systemdesign/unified-mentor-enrichments";
import { hldScalingEnrichmentsPart1 } from "./systemdesign/hld-scaling-enrichments-part1";
import { hldScalingEnrichmentsPart2 } from "./systemdesign/hld-scaling-enrichments-part2";
import { hldClarityEnrichmentsPart1 } from "./systemdesign/hld-clarity-enrichments-part1";
import { hldClarityEnrichmentsPart2 } from "./systemdesign/hld-clarity-enrichments-part2";
import { atomicHldConcepts } from "./systemdesign/atomic-hld-concepts";
import { hldDeepConcepts } from "./systemdesign/hld-deep-concepts";
import { atomicLldConcepts } from "./systemdesign/atomic-lld-concepts";
import { atomicSystemDesignFollowUps } from "./systemdesign/atomic-followups";
import { hldBlueprints } from "./systemdesign/hld-blueprints";
import { hldBlueprintsPart2 } from "./systemdesign/hld-blueprints-part2";
import { hldDbSchemaUpgrades } from "./systemdesign/hld-db-schemas";
import { hldDbSchemasPart2 } from "./systemdesign/hld-db-schemas-part2";
import { hldL5Part1 } from "./systemdesign/hld-l5-part1";
import { hldL5Part2 } from "./systemdesign/hld-l5-part2";
import { hldApiCardTitles, hldApiPurposes } from "./systemdesign/hld-api-purposes";
import { hldConceptLinks } from "./systemdesign/hld-concept-links";
import { lldHolisticEnrichments } from "./systemdesign/lld-holistic-enrichments";
import { sdFutureRoadmaps } from "./systemdesign/sd-future-roadmaps";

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

// ============================================================================
// 1A. LLD THEORY: OOP, Relationships, UML, SOLID & Design Patterns
// ============================================================================
const structPatternsSub = extractSubTopic(lldDesignPatternsCategory, "structural-patterns");
const behavPatternsSub = extractSubTopic(lldDesignPatternsCategory, "behavioral-concurrency-patterns");

const lldDesignPatternsMergedCat: Category = {
  ...lldDesignPatternsCategory,
  title: "SOLID Principles & GoF Design Patterns (Creational, Structural, Behavioral)",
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

// ============================================================================
// 1B. HLD THEORY: Fundamentals, Networking, Storage, Caching, Messaging, Distributed, Security
// ============================================================================
const sdFundamentalsCat: Category = {
  id: "sd-mod-fundamentals-cat",
  title: "Core Principles, Scalability, Latency/Throughput, Consistency & Cloud/Observability",
  icon: "📐",
  subTopics: [
    {
      id: "sd-requirements-capacity-scaling",
      title: "HLD vs LLD, FR/NFR, Capacity Math, Latency vs Throughput & PACELC",
      questions: sdFundamentalsAdditions,
    },
    extractSubTopic(hldFundamentalsCategory, "scalability-load-balancing"),
    extractSubTopic(distributedSystemsCategory, "consensus-consistency"),
    hldTheoryAdditionsSubTopic,
  ],
};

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

const resilienceSub = extractSubTopic(distributedSystemsCategory, "fault-tolerance-resilience");
const sdSecurityRelMergedCat: Category = {
  ...sdSecurityReliabilityCategory,
  subTopics: [
    ...sdSecurityReliabilityCategory.subTopics,
    resilienceSub,
  ],
};

// ============================================================================
// 2. UNIFIED PRACTICE: HLD -> LLD End-to-End System Design Problems
// ============================================================================
const allLldRaw: Question[] = [
  ...extractSubTopic(lldCaseStudiesCategory, "sd-lld-core-cases").questions,
  ...sdLldMissingCaseStudies,
];
const lldById = new Map(allLldRaw.map((q) => [q.id, q]));

const allHldRaw: Question[] = [
  ...extractSubTopic(hldCaseStudiesCategory, "sd-hld-core-cases").questions,
  ...hldCaseStudiesPart2,
  ...hldCaseStudiesPart3,
];
const hldById = new Map(allHldRaw.map((q) => [q.id, q]));

// Merge overlapping HLD + LLD pairs into one unified question ID
const MERGED_LLD_FOR_HLD: Record<string, string> = {
  "sd-hld-case-2": "sd-lld-case-18", // Rate Limiter
  "sd-hld-case-10": "sd-lld-case-17", // Notification System
  "sd-hld-case-14": "sd-lld-case-15", // Swiggy / Zomato Food Ordering
  "sd-hld-case-17": "sd-lld-case-6", // BookMyShow
};

const hldToLldAll = { ...hldToLldPart1, ...hldToLldPart2 };
const hldScalingAll = { ...hldScalingEnrichmentsPart1, ...hldScalingEnrichmentsPart2 };
const hldClarityAll = { ...hldClarityEnrichmentsPart1, ...hldClarityEnrichmentsPart2 };

function enrichLldQuestion(id: string): Question {
  const base = lldById.get(id);
  if (!base) throw new Error(`Missing LLD practice question: ${id}`);
  const patch = lldToHldEnrichments[id];
  const mentor = unifiedMentorEnrichments[id];
  const scaling = hldScalingAll[id];
  const clarity = hldClarityAll[id];
  if (!patch) return base;
  return {
    ...base,
    answer: {
      ...base.answer,
      hldNetworkFlow: patch.hldNetworkFlow,
      unifiedHld: {
        ...patch.unifiedHld,
        ...(mentor || {}),
        ...(scaling || {}),
        ...(clarity || {}),
      },
      unifiedLld: patch.unifiedLld,
    },
  };
}

function enrichHldQuestion(id: string, customTitle?: string): Question {
  const base = hldById.get(id);
  if (!base) throw new Error(`Missing HLD practice question: ${id}`);
  const patch = hldToLldAll[id];
  const mergedLldId = MERGED_LLD_FOR_HLD[id];
  const mergedLld = mergedLldId ? lldById.get(mergedLldId) : undefined;

  const classDiagram = mergedLld?.answer.classDiagram || patch?.classDiagram;
  const javaCode = mergedLld?.answer.codeDemo
    ? mergedLld.answer.codeDemo
    : patch?.javaCode
    ? {
        language: "java",
        code: patch.javaCode.code,
        explanation: patch.javaCode.explanation,
      }
    : base.answer.codeDemo;

  // Preserve markdown 45-min roadmap in penPaperCode if penPaperCode is not already set
  const roadmapCode =
    !base.answer.penPaperCode && base.answer.codeDemo?.language === "markdown"
      ? {
          title: `45-Minute HLD Blueprint: ${base.question}`,
          designPatterns: patch?.unifiedLld.designPatternsUsed.map((d) => d.pattern) || [],
          classDiagramAscii: "",
          language: "markdown",
          code: base.answer.codeDemo.code,
          explanation: base.answer.codeDemo.explanation || "",
          interviewTalkingPoints: base.answer.importantTakeaways || [],
        }
      : base.answer.penPaperCode;

  const mentor = unifiedMentorEnrichments[id];
  const scaling = hldScalingAll[id];
  const clarity = hldClarityAll[id];
  return {
    ...base,
    question: customTitle || base.question,
    answer: {
      ...base.answer,
      unifiedHld: patch?.unifiedHld
        ? {
            ...patch.unifiedHld,
            ...(mentor || {}),
            ...(scaling || {}),
            ...(clarity || {}),
          }
        : undefined,
      unifiedLld: patch?.unifiedLld,
      classDiagram,
      codeDemo: javaCode,
      codeFiles: patch?.codeFiles,
      penPaperCode: roadmapCode,
    },
  };
}

const unifiedPracticeAllSubTopic: SubTopic = {
  id: "sd-practice-all-problems",
  title: "All 37 System Design Problems (HLD → LLD)",
  questions: [
    enrichLldQuestion("sd-lld-case-1"), // Parking Lot
    enrichLldQuestion("sd-lld-case-2"), // Elevator
    enrichHldQuestion("sd-hld-case-1"), // URL Shortener
    enrichHldQuestion("sd-hld-case-11"), // WhatsApp
    enrichHldQuestion("sd-hld-case-13"), // Instagram
    enrichHldQuestion("sd-hld-case-17", "Design BookMyShow / Movie Ticket Booking System (HLD + LLD)"), // BookMyShow (merged)
    enrichLldQuestion("sd-lld-case-5"), // Splitwise
    enrichHldQuestion("sd-hld-case-16"), // Payment Gateway (Stripe/Razorpay)
    enrichHldQuestion("sd-hld-case-15"), // Amazon E-Commerce
    enrichHldQuestion("sd-hld-case-10", "Design a Distributed Notification System (HLD + LLD)"), // Notification (merged)
    enrichHldQuestion("sd-hld-case-14", "Design a Food Ordering & Delivery Platform — Swiggy / Zomato (HLD + LLD)"), // Food Ordering (merged)
    enrichHldQuestion("sd-hld-case-2", "Design a Distributed Rate Limiter (HLD + LLD)"), // Rate Limiter (merged)
    enrichHldQuestion("sd-hld-case-6"), // Uber / Lyft
    enrichHldQuestion("sd-hld-case-7"), // Twitter / X Feed
    enrichHldQuestion("sd-hld-case-4"), // YouTube / Netflix
    enrichHldQuestion("sd-hld-case-12"), // Slack / Discord
    enrichHldQuestion("sd-hld-case-5"), // Flash Sale System
    enrichHldQuestion("sd-hld-case-8"), // Distributed Cache (Redis)
    enrichLldQuestion("sd-lld-case-8"), // In-Memory KV Store / LRU Cache
    enrichHldQuestion("sd-hld-case-9"), // Distributed Web Crawler
    enrichHldQuestion("sd-hld-case-18"), // Google Drive / Dropbox
    enrichHldQuestion("sd-hld-case-19"), // Search Autocomplete
    enrichHldQuestion("sd-hld-case-20"), // News Feed & ML Ranking
    enrichHldQuestion("sd-hld-case-21"), // Ticketmaster / IRCTC
    enrichHldQuestion("sd-hld-case-22"), // Banking Core Transaction System
    enrichHldQuestion("sd-hld-case-23"), // Multi-Warehouse Inventory
    enrichHldQuestion("sd-hld-case-24"), // Distributed Logging & Monitoring (Datadog/ELK)
    enrichLldQuestion("sd-lld-case-7"), // Logging Framework (Log4j)
    enrichLldQuestion("sd-lld-case-9"), // Cricbuzz Live Scoreboard
    enrichLldQuestion("sd-lld-case-10"), // ATM System
    enrichLldQuestion("sd-lld-case-11"), // Library Management
    enrichLldQuestion("sd-lld-case-12"), // Chess Game
    enrichLldQuestion("sd-lld-case-13"), // Vending Machine
    enrichLldQuestion("sd-lld-case-14"), // Car Rental
    enrichLldQuestion("sd-lld-case-16"), // Hotel Booking
    enrichLldQuestion("sd-lld-case-3"), // Tic-Tac-Toe
    enrichLldQuestion("sd-lld-case-4"), // Snake & Ladder
  ],
};

const unifiedPracticeCategory: Category = {
  id: "sd-unified-practice",
  title: "System Design Problems (HLD → LLD)",
  icon: "🚀",
  subTopics: [unifiedPracticeAllSubTopic],
};

const theoryLookup = new Map<string, Question>();
[
  lldTheoryFoundationsCategory,
  lldDesignPatternsMergedCat,
  sdFundamentalsCat,
  sdNetworkingCategory,
  sdDatabaseCat,
  sdCachingCat,
  sdMessagingCat,
  sdDistributedInternalsCat,
  sdSecurityRelMergedCat,
].forEach((cat) => {
  cat.subTopics.forEach((st) => {
    st.questions.forEach((q) => theoryLookup.set(q.id, q));
  });
});
[...atomicHldConcepts, ...hldDeepConcepts, ...atomicLldConcepts].forEach((q) =>
  theoryLookup.set(q.id, q)
);
theoryLookup.forEach((q, id) => {
  const extraFollowUps = atomicSystemDesignFollowUps[id];
  if (extraFollowUps && !(q.answer.followUpQuestions?.length || q.answer.theyMightAskNext?.length)) {
    q.answer.followUpQuestions = extraFollowUps;
  }
});

// ============================================================================
// FINAL SYSTEM DESIGN MODULES (1. HLD THEORY -> 2. LLD THEORY -> 3. PRACTICE)
// ============================================================================
export const systemDesignModules: SubjectModule[] = [
  {
    id: "sd-module-hld-theory",
    title: "1. HLD Theory",
    description:
      "Topic-wise High-Level Design fundamentals: Core Principles & Scalability, Networking, Databases, Caching, Message Queues, Distributed Systems, Security & Cloud",
    icon: "📐",
    categories: buildHldTheoryCategories(theoryLookup),
  },
  {
    id: "sd-module-lld-theory",
    title: "2. LLD Theory",
    description:
      "Topic-wise Low-Level Design fundamentals: OOP, Class Relationships, SOLID Principles, UML Diagrams & Design Patterns",
    icon: "🧱",
    categories: buildLldTheoryCategories(theoryLookup),
  },
  {
    id: "sd-module-practice",
    title: "3. System Design Problems",
    description:
      "Unified list of 37 end-to-end System Design problems — every solution covers HLD first, followed by LLD, interactive UML/Architecture diagrams, Java code, scalability & trade-offs",
    icon: "🚀",
    categories: [unifiedPracticeCategory],
  },
];

export const allSystemDesignCategories: Category[] = systemDesignModules.flatMap(
  (m) => m.categories
);

// Attach multi-zone wireframe HLD blueprints, horizontal-box DB schemas & L5 API/math/trade-off enrichments
const allHldBlueprints = { ...hldBlueprints, ...hldBlueprintsPart2 };
const allHldDbSchemas = { ...hldDbSchemaUpgrades, ...hldDbSchemasPart2 };
const allHldL5 = { ...hldL5Part1, ...hldL5Part2 };

function toCleanBulletsIfLong(text?: string): string | undefined {
  if (!text || text.includes("\n") || text.includes("•") || text.length < 220) {
    return text;
  }
  const sentences = text.split(/(?<=\.)\s+(?=[A-Z*`])/).map((s) => s.trim()).filter(Boolean);
  if (sentences.length < 2) return text;
  return sentences.map((s) => `• ${s}`).join("\n");
}

const HLD_BLUEPRINT_VARIANTS: Record<string, HLDBlueprintVariant> = {
  // Flash crowd admission funnel (Virtual Waiting Room -> atomic soft-lock)
  "sd-hld-case-5": "flash-gate",
  "sd-hld-case-17": "flash-gate",
  "sd-hld-case-21": "flash-gate",
  // Bidirectional stateful WebSocket mesh
  "sd-hld-case-11": "realtime-ws",
  "sd-hld-case-12": "realtime-ws",
  // Split data plane (direct S3 + parallel DAG) vs control plane
  "sd-hld-case-4": "media-pipeline",
  "sd-hld-case-13": "media-pipeline",
  "sd-hld-case-18": "media-pipeline",
  // Dual-stream GPS + H3 spatial hex grid + dispatch
  "sd-hld-case-6": "geo-dispatch",
  "sd-hld-case-14": "geo-dispatch",
  // Fan-in ingestion / ring / partitioned bus -> tiered engines
  "sd-hld-case-2": "telemetry-stream",
  "sd-hld-case-8": "telemetry-stream",
  "sd-hld-case-9": "telemetry-stream",
  "sd-hld-case-10": "telemetry-stream",
  "sd-hld-case-19": "telemetry-stream",
  "sd-hld-case-24": "telemetry-stream",
  // Read-heavy edge CDN / Bloom / hybrid fan-out
  "sd-hld-case-1": "fanout-feed",
  "sd-hld-case-7": "fanout-feed",
  "sd-hld-case-20": "fanout-feed",
  // ACID ledger, double-entry & sharded transactional core
  "sd-lld-case-1": "acid-ledger",
  "sd-lld-case-5": "acid-ledger",
  "sd-lld-case-14": "acid-ledger",
  "sd-lld-case-16": "acid-ledger",
  "sd-hld-case-15": "acid-ledger",
  "sd-hld-case-16": "acid-ledger",
  "sd-hld-case-22": "acid-ledger",
  "sd-hld-case-23": "acid-ledger",
};

unifiedPracticeCategory.subTopics.forEach((st) => {
  st.questions.forEach((q) => {
    const bp = allHldBlueprints[q.id];
    if (bp && q.answer.hldNetworkFlow) {
      q.answer.hldNetworkFlow.blueprint = {
        ...bp,
        variant: bp.variant || HLD_BLUEPRINT_VARIANTS[q.id] || "acid-ledger",
      };
    }
    const dbSchema = allHldDbSchemas[q.id];
    if (dbSchema && q.answer.unifiedHld) {
      q.answer.unifiedHld.databaseAndSchema = dbSchema;
    }
    const l5 = allHldL5[q.id];
    if (l5 && q.answer.unifiedHld) {
      q.answer.unifiedHld.apiPurpose = hldApiPurposes[q.id];
      q.answer.unifiedHld.apiCardTitles = hldApiCardTitles[q.id];
      q.answer.unifiedHld.apiContracts = l5.apiContracts;
      q.answer.unifiedHld.deepConceptLinks = hldConceptLinks[q.id];
      q.answer.unifiedHld.bottlenecksAndTradeoffs = l5.deepTradeoffsAndFailures;
      const cap = q.answer.unifiedHld.capacityBreakdown;
      if (cap) {
        const existing = new Set(cap.assumptionsAndMath);
        for (const line of l5.byteMath) {
          if (!existing.has(line)) {
            cap.assumptionsAndMath.push(line);
          }
        }
      }
    }
    const lldPol = lldHolisticEnrichments[q.id];
    if (lldPol && q.answer.unifiedHld) {
      q.answer.unifiedHld.bottlenecksAndTradeoffs = lldPol.deepTradeoffsAndFailures;
      q.answer.unifiedHld.deepConceptLinks = lldPol.deepConceptLinks;
    }
    if (q.answer.unifiedHld) {
      const roadmap = sdFutureRoadmaps[q.id];
      if (roadmap) {
        q.answer.unifiedHld.futureImprovements = roadmap;
      }
      q.answer.unifiedHld.cachingAndMessaging =
        toCleanBulletsIfLong(q.answer.unifiedHld.cachingAndMessaging) ||
        q.answer.unifiedHld.cachingAndMessaging;
      q.answer.unifiedHld.capAndConsistencyDecision = toCleanBulletsIfLong(
        q.answer.unifiedHld.capAndConsistencyDecision
      );
      q.answer.unifiedHld.scalabilityAndReliability =
        toCleanBulletsIfLong(q.answer.unifiedHld.scalabilityAndReliability) ||
        q.answer.unifiedHld.scalabilityAndReliability;
    }
    if (q.answer.unifiedLld) {
      q.answer.unifiedLld.hldToLldBridge =
        toCleanBulletsIfLong(q.answer.unifiedLld.hldToLldBridge) ||
        q.answer.unifiedLld.hldToLldBridge;
      q.answer.unifiedLld.extensibilityAndTradeoffs =
        toCleanBulletsIfLong(q.answer.unifiedLld.extensibilityAndTradeoffs) ||
        q.answer.unifiedLld.extensibilityAndTradeoffs;
    }
  });
});

const totalQuestions = allSystemDesignCategories.reduce(
  (sum, cat) => sum + cat.subTopics.reduce((s, st) => s + st.questions.length, 0),
  0
);

export const systemDesignSubject: Subject = {
  id: "system-design",
  slug: "system-design",
  title: "System Design",
  tagline:
    "Theory First (LLD + HLD Fundamentals), Followed by 37 Unified End-to-End HLD → LLD Practice Problems",
  description:
    "Master Low-Level Design (OOP, UML, SOLID, Design Patterns) and High-Level Design (Scalability, Databases, Caching, Kafka, Distributed Systems) fundamentals first, then solve 37 unified System Design problems from HLD architecture down to interactive UML & Java implementation.",
  icon: "📐",
  difficulty: "Intermediate to Advanced",
  totalQuestions,
  color: "#0ea5e9",
  gradient: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
  modules: systemDesignModules,
  categories: allSystemDesignCategories,
};
