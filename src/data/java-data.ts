import { Category, Question, Subject, SubjectModule, SubTopic } from "../types";

import { coreFundamentalsCategory } from "./javacore/core-fundamentals";
import { coreJavaFundamentalsPlatformCategory } from "./javacore/core-java-fundamentals";
import {
  oopsAbstractionCategory,
  oopsAdvancedCategory,
  oopsEncapsulationCategory,
  oopsFundamentalsCategory,
  oopsInheritanceCategory,
  oopsPolymorphismCategory,
} from "./javacore/oops-comprehensive";
import { stringHandlingExpandedCategory } from "./javacore/strings-comprehensive";
import { collectionsInternalsCategory } from "./javacore/collections-internals";
import {
  collectionsArchitectureSubTopic,
  collectionsListsQueuesSubTopic,
  collectionsSpecializedMapsIteratorsSubTopic,
} from "./javacore/collections-expanded";
import { exceptionHandlingExpandedCategory } from "./javacore/exception-handling-expanded";
import { concurrencyMultithreadingCategory } from "./javacore/concurrency-multithreading";
import { concurrencyScenariosCategory } from "./javacore/concurrency-scenarios";
import {
  additionalJavaTopicsCategory,
  concurrencyExtrasQuestions,
  jvmJitQuestions,
} from "./javacore/additional-java-topics";
import { jvmInternalsCategory } from "./javacore/jvm-internals";
import { designPatternsCategory } from "./javacore/design-patterns";
import { javaVisualFlows } from "./javacore/visual-flows";

import { java8BasicsCategory } from "./java8/basics";
import { java8FunctionalInterfacesCategory } from "./java8/functional-interfaces";
import { java8StreamsCategory } from "./java8/streams";
import { java8CollectorsCategory } from "./java8/collectors";
import { java8ConcurrencyCategory } from "./java8/concurrency";
import { java8OptionalDateTimeCategory } from "./java8/optional-datetime-utils";

import { java17FoundationCategory } from "./java17/foundation-features";
import { java17LanguageFeaturesCategory } from "./java17/language-features";
import { java17ConcurrencyCategory } from "./java17/concurrency";
import { java17JvmGcCategory } from "./java17/jvm-gc-internals";
import { java17ModulesMigrationCategory } from "./java17/modules-migration";

function extractSubTopic(cat: Category, subTopicId: string): SubTopic {
  const found = cat.subTopics.find((st) => st.id === subTopicId);
  if (!found) {
    throw new Error(`Missing subTopic ${subTopicId} in ${cat.id}`);
  }
  return found;
}

function pickQuestions(subTopic: SubTopic, ids: string[]): Question[] {
  const byId = new Map(subTopic.questions.map((q) => [q.id, q]));
  return ids.map((id) => {
    const q = byId.get(id);
    if (!q) throw new Error(`Missing question ${id} in subTopic ${subTopic.id}`);
    return q;
  });
}

// Re-home existing coreFundamentalsCategory questions cleanly into the 9-module syllabus without losing any ID
const existingOopSub = extractSubTopic(coreFundamentalsCategory, "oop-pillars-contracts");
const existingStringsSub = extractSubTopic(coreFundamentalsCategory, "strings-memory-pool");
const existingExcGenSub = extractSubTopic(coreFundamentalsCategory, "exceptions-generics");

// Module 1: Core Java Fundamentals (Platform, Primitives, Constructors, Keywords, Pass-by-Value)
const coreJavaPassByValueExtraSubTopic: SubTopic = {
  id: "pass-by-value-semantics",
  title: "Pass-by-Value vs Pass-by-Reference Semantics",
  questions: pickQuestions(existingOopSub, ["jc-core-4"]),
};

const coreJavaFundamentalsCategory: Category = {
  ...coreJavaFundamentalsPlatformCategory,
  title: "Core Java Platform, Primitives, Operators & Keywords",
  subTopics: [
    ...coreJavaFundamentalsPlatformCategory.subTopics,
    coreJavaPassByValueExtraSubTopic,
  ],
};

// Module 2: Object-Oriented Programming (OOPs) — Reorganized & Vastly Expanded (28 Questions)
const oopsFundamentalsMergedCategory: Category = {
  ...oopsFundamentalsCategory,
  subTopics: [
    {
      ...oopsFundamentalsCategory.subTopics[0],
      questions: [
        ...oopsFundamentalsCategory.subTopics[0].questions,
        ...pickQuestions(existingOopSub, ["jc-core-1"]),
      ],
    },
  ],
};

const oopsAbstractionMergedCategory: Category = {
  ...oopsAbstractionCategory,
  subTopics: [
    {
      ...oopsAbstractionCategory.subTopics[0],
      questions: [
        ...oopsAbstractionCategory.subTopics[0].questions,
        ...pickQuestions(existingOopSub, ["jc-core-2"]),
      ],
    },
  ],
};

const oopsAdvancedMergedCategory: Category = {
  ...oopsAdvancedCategory,
  subTopics: [
    oopsAdvancedCategory.subTopics[0],
    {
      ...oopsAdvancedCategory.subTopics[1],
      questions: [
        ...oopsAdvancedCategory.subTopics[1].questions,
        ...pickQuestions(existingOopSub, ["jc-core-3"]),
      ],
    },
  ],
};

// Module 3: String Handling, Immutability & BigDecimal
const stringHandlingMergedCategory: Category = {
  id: "java-string-handling",
  title: "String Pool, Immutability, Performance & Coding Scenarios",
  icon: "🧵",
  subTopics: [
    existingStringsSub,
    ...stringHandlingExpandedCategory.subTopics,
  ],
};

// Module 4: Java Collections Framework (Architecture, List/Set/Queue/Map, Concurrent Collections)
const concurrentCollectionsSubTopic = extractSubTopic(java17ConcurrencyCategory, "concurrent-collections");

const collectionsArchitectureCategory: Category = {
  id: "collections-architecture-fundamentals",
  title: "Collections Hierarchy & Time Complexity Matrix",
  icon: "🗂️",
  subTopics: [collectionsArchitectureSubTopic],
};

const collectionsStructuresCategory: Category = {
  id: "collections-lists-queues-maps",
  title: "Lists, Deques, PriorityQueue, TreeMap & Specialized Maps",
  icon: "🏗️",
  subTopics: [
    collectionsListsQueuesSubTopic,
    collectionsSpecializedMapsIteratorsSubTopic,
  ],
};

const concurrentCollectionsCategory: Category = {
  id: "collections-concurrent-containers",
  title: "Concurrent & Copy-On-Write Collections",
  icon: "🔒",
  subTopics: [concurrentCollectionsSubTopic],
};

// Module 5: Exception Handling
const exceptionHierarchySubTopic: SubTopic = {
  id: "exception-hierarchy-twr",
  title: "Exception Hierarchy & try-with-resources",
  questions: pickQuestions(existingExcGenSub, ["jc-exc-1", "jc-exc-2"]),
};

const exceptionHandlingMergedCategory: Category = {
  id: "java-exception-handling",
  title: "Exception Hierarchy, Mechanics, Overriding & Traps",
  icon: "🚨",
  subTopics: [
    exceptionHierarchySubTopic,
    ...exceptionHandlingExpandedCategory.subTopics,
  ],
};

// Module 6: Multithreading & Concurrency
const threadLifecycleExtrasSubTopic: SubTopic = {
  id: "thread-lifecycle-lock-scopes",
  title: "Thread States, start() vs run(), Daemons & Lock Scopes",
  questions: concurrencyExtrasQuestions,
};

const javaConcurrencyCombinedCategory: Category = {
  id: "java-concurrency",
  title: "Threads, Locks, JMM, Atomics & Virtual Threads",
  icon: "🔄",
  subTopics: [
    threadLifecycleExtrasSubTopic,
    ...concurrencyMultithreadingCategory.subTopics,
    ...java17ConcurrencyCategory.subTopics.filter(
      (st) => st.id !== "concurrent-collections"
    ),
  ],
};

// Module 7: JVM & Memory Management
const jvmJitExecutionSubTopic: SubTopic = {
  id: "jvm-jit-escape-analysis",
  title: "JIT Compilation (C1/C2), Method Inlining & Escape Analysis",
  questions: jvmJitQuestions,
};

const jvmCombinedCategory: Category = {
  id: "java-jvm-gc",
  title: "JVM Architecture, Memory, JIT, GC & Diagnostics",
  icon: "⚙️",
  subTopics: [
    ...jvmInternalsCategory.subTopics,
    jvmJitExecutionSubTopic,
    ...java17JvmGcCategory.subTopics,
  ],
};

// Module 9: Additional Java Topics (Generics, Reflection, Annotations, Enum, JDBC, NIO) & Design Patterns
const genericsSubTopic: SubTopic = {
  id: "java-generics-erasure-pecs",
  title: "Generics, Type Erasure, Wildcards & PECS",
  questions: [
    ...pickQuestions(existingExcGenSub, ["jc-gen-1", "jc-gen-2"]),
    ...extractSubTopic(additionalJavaTopicsCategory, "java-generics-jdbc-nio").questions.filter(
      (q) => q.id === "java-adv-4"
    ),
  ],
};

const additionalJavaCleanedCategory: Category = {
  ...additionalJavaTopicsCategory,
  subTopics: [
    genericsSubTopic,
    extractSubTopic(additionalJavaTopicsCategory, "java-reflection-annotations-enums"),
    {
      id: "java-jdbc-nio-io",
      title: "JDBC Performance, SQL Injection & Java NIO vs I/O",
      questions: extractSubTopic(additionalJavaTopicsCategory, "java-generics-jdbc-nio").questions.filter(
        (q) => q.id !== "java-adv-4"
      ),
    },
  ],
};

export const javaModules: SubjectModule[] = [
  {
    id: "java-mod-fundamentals",
    title: "Core Java Fundamentals",
    description:
      "JVM/JRE/JDK architecture, bytecode compilation, primitives, wrappers, casting, constructors, access modifiers & pass-by-value",
    icon: "☕",
    categories: [coreJavaFundamentalsCategory],
  },
  {
    id: "java-mod-oops",
    title: "Object-Oriented Programming (OOPs)",
    description:
      "Comprehensive mastery of OOP fundamentals, Encapsulation, Inheritance, Compile/Runtime Polymorphism, Abstraction, Coupling/Cohesion & Output Scenarios",
    icon: "🧱",
    categories: [
      oopsFundamentalsMergedCategory,
      oopsEncapsulationCategory,
      oopsInheritanceCategory,
      oopsPolymorphismCategory,
      oopsAbstractionMergedCategory,
      oopsAdvancedMergedCategory,
    ],
  },
  {
    id: "java-mod-strings",
    title: "String Handling & Immutability",
    description:
      "String Constant Pool, Compact Strings, String vs StringBuilder vs StringBuffer, intern(), BigDecimal & live coding patterns",
    icon: "🧵",
    categories: [stringHandlingMergedCategory],
  },
  {
    id: "java-mod-collections",
    title: "Java Collections Framework",
    description:
      "Hierarchy, Big-O matrix, ArrayList/ArrayDeque/PriorityQueue, HashMap collisions/treeification, TreeMap, EnumMap/WeakHashMap, Iterators & ConcurrentHashMap",
    icon: "🗂️",
    categories: [
      collectionsArchitectureCategory,
      collectionsStructuresCategory,
      collectionsInternalsCategory,
      concurrentCollectionsCategory,
    ],
  },
  {
    id: "java-mod-exceptions",
    title: "Exception Handling",
    description:
      "Throwable hierarchy, try-catch-finally traps, try-with-resources suppressed exceptions, overriding rules, ClassNotFound vs NoClassDefFoundError & anti-patterns",
    icon: "🚨",
    categories: [exceptionHandlingMergedCategory],
  },
  {
    id: "java-mod-concurrency",
    title: "Multithreading & Concurrency",
    description:
      "Thread states, synchronized/locks, volatile, JMM & Happens-Before, Atomics, ExecutorService, CompletableFuture, Project Loom Virtual Threads & Production Scenarios",
    icon: "🔄",
    categories: [
      javaConcurrencyCombinedCategory,
      java8ConcurrencyCategory,
      concurrencyScenariosCategory,
    ],
  },
  {
    id: "java-mod-jvm",
    title: "JVM & Memory Management",
    description:
      "ClassLoader delegation, Runtime Memory Areas, JIT C1/C2 & Escape Analysis, Generational/G1/ZGC/Shenandoah collectors, OOM triage & JFR/jcmd diagnostics",
    icon: "⚙️",
    categories: [jvmCombinedCategory],
  },
  {
    id: "java-mod-modern",
    title: "Java 8+ & Modern Java (Java 8–21)",
    description:
      "Lambdas, Functional Interfaces, Streams & Collectors, Optional & java.time, var, HttpClient, Records, Sealed Classes, Pattern Matching & JPMS",
    icon: "⚡",
    categories: [
      java8BasicsCategory,
      java8FunctionalInterfacesCategory,
      java8StreamsCategory,
      java8CollectorsCategory,
      java8OptionalDateTimeCategory,
      java17FoundationCategory,
      java17LanguageFeaturesCategory,
      java17ModulesMigrationCategory,
    ],
  },
  {
    id: "java-mod-advanced-patterns",
    title: "Additional Java Topics, SOLID & Design Patterns",
    description:
      "Generics & PECS, Reflection, Custom Annotations, Enum internals, JDBC & NIO/Zero-Copy, SOLID principles, Creational/Structural/Behavioral patterns & JUnit/Mockito",
    icon: "🧰",
    categories: [additionalJavaCleanedCategory, designPatternsCategory],
  },
];

const allJavaCategories: Category[] = javaModules.flatMap((m) => m.categories);

allJavaCategories.forEach((cat) =>
  cat.subTopics.forEach((st) =>
    st.questions.forEach((q) => {
      if (!q.answer.flowDiagram && javaVisualFlows[q.id]) {
        q.answer.flowDiagram = javaVisualFlows[q.id];
      }
    })
  )
);

const totalJavaQuestions = allJavaCategories.reduce(
  (sum, c) =>
    sum + c.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const javaSubject: Subject = {
  id: "java",
  slug: "java",
  title: "Java",
  tagline:
    "Core Java Fundamentals, Deep OOPs, Strings, Collections, Exceptions, Concurrency, JVM, Java 8–21 & Design Patterns",
  description:
    "Complete Java engineering syllabus organized into 9 structured modules—from JVM internals and OOP dispatch puzzles to Lock-free concurrency, Java 21 Virtual Threads, and real production troubleshooting.",
  icon: "☕",
  difficulty: "Beginner to Advanced",
  totalQuestions: totalJavaQuestions,
  color: "#f89820",
  gradient: "linear-gradient(135deg, #f89820 0%, #e76f00 100%)",
  modules: javaModules,
  categories: allJavaCategories,
};
