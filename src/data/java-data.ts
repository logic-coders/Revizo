import { Subject, Category } from "@/types";
import { coreFundamentalsCategory } from "./javacore/core-fundamentals";
import { collectionsInternalsCategory } from "./javacore/collections-internals";
import { concurrencyMultithreadingCategory } from "./javacore/concurrency-multithreading";
import { jvmInternalsCategory } from "./javacore/jvm-internals";
import { designPatternsCategory } from "./javacore/design-patterns";
import { concurrencyScenariosCategory } from "./javacore/concurrency-scenarios";

import { java8BasicsCategory } from "./java8/basics";
import { java8FunctionalInterfacesCategory } from "./java8/functional-interfaces";
import { java8StreamsCategory } from "./java8/streams";
import { java8CollectorsCategory } from "./java8/collectors";
import { java8ConcurrencyCategory } from "./java8/concurrency";
import { java8OptionalDateTimeCategory } from "./java8/optional-datetime-utils";

import { java17LanguageFeaturesCategory } from "./java17/language-features";
import { java17FoundationCategory } from "./java17/foundation-features";
import { java17ConcurrencyCategory } from "./java17/concurrency";
import { java17JvmGcCategory } from "./java17/jvm-gc-internals";
import { java17ModulesMigrationCategory } from "./java17/modules-migration";

// Merge Core Concurrency + Modern Locking/JMM/Virtual Threads seamlessly
const unifiedConcurrencyCategory: Category = {
  id: "java-concurrency",
  title: "Concurrency, Locks, JMM & Virtual Threads",
  icon: "🔄",
  subTopics: [
    ...concurrencyMultithreadingCategory.subTopics,
    ...java17ConcurrencyCategory.subTopics,
  ],
};

// Merge Core JVM Memory/ClassLoader/GC + Modern GC/Diagnostics/Encapsulation seamlessly
const unifiedJvmGcCategory: Category = {
  id: "java-jvm-gc",
  title: "JVM Internals, Memory, GC & Diagnostics",
  icon: "⚙️",
  subTopics: [
    ...jvmInternalsCategory.subTopics,
    ...java17JvmGcCategory.subTopics,
  ],
};

const categories: Category[] = [
  coreFundamentalsCategory,
  collectionsInternalsCategory,
  unifiedConcurrencyCategory,
  unifiedJvmGcCategory,
  designPatternsCategory,
  java8BasicsCategory,
  java8FunctionalInterfacesCategory,
  java8StreamsCategory,
  java8CollectorsCategory,
  java8ConcurrencyCategory,
  java8OptionalDateTimeCategory,
  java17LanguageFeaturesCategory,
  java17FoundationCategory,
  java17ModulesMigrationCategory,
  concurrencyScenariosCategory,
];

const computedTotalQuestions = categories.reduce(
  (sum, cat) => sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const javaSubject: Subject = {
  id: "java",
  slug: "java",
  title: "Java",
  tagline: "Core OOP, Collections, Concurrency, JVM, Java 8 Streams & Java 17–21+",
  description:
    "Complete end-to-end Java interview guide covering OOP & Generics, HashMap/ConcurrentHashMap internals, SOLID & Design Patterns, Multithreading, JMM & Virtual Threads, JVM ClassLoader/GC, Java 8 Lambdas/Streams, and Java 17 LTS.",
  icon: "☕",
  difficulty: "Beginner to Advanced",
  totalQuestions: computedTotalQuestions,
  color: "#f89820",
  gradient: "linear-gradient(135deg, #f89820 0%, #e76f00 100%)",
  categories,
};
