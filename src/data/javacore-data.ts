import { Subject } from "@/types";
import { collectionsInternalsCategory } from "./javacore/collections-internals";
import { concurrencyMultithreadingCategory } from "./javacore/concurrency-multithreading";
import { designPatternsCategory } from "./javacore/design-patterns";
import { jvmInternalsCategory } from "./javacore/jvm-internals";
import { concurrencyScenariosCategory } from "./javacore/concurrency-scenarios";

export const javaCoreSubject: Subject = {
  id: "java-core",
  slug: "java-core",
  title: "Java Core & Concurrency",
  tagline: "Collections internals, multithreading, memory model, GC, and production debugging",
  description: "Master Java internals tested in top product-based company interviews: HashMap treeification, thread lifecycle, memory barriers, G1/ZGC garbage collectors, race condition diagnosis, and deadlock prevention.",
  icon: "☕",
  difficulty: "Intermediate to Advanced",
  totalQuestions: 22,
  color: "#b07219",
  gradient: "linear-gradient(135deg, #b07219 0%, #f89820 100%)",
  categories: [
    collectionsInternalsCategory,
    concurrencyMultithreadingCategory,
    designPatternsCategory,
    jvmInternalsCategory,
    concurrencyScenariosCategory,
  ],
};

