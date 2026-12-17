import { Category } from "@/types";
import { normalizeTopicTitle } from "@/lib/topic-title";
import { javaVisualFlows } from "../javacore/visual-flows";
import { javaVisualDiagrams } from "./java-visuals";

const JAVA_TOPIC_TITLE_OVERRIDES: Record<string, string> = {
  "java-fund-1": "Java Features, Bytecode & Platform Independence",
  "java-fund-2": "JDK vs JRE vs JVM Architecture",
  "java-fund-3": "main() Method Signature, Overloading & JVM Entry Point",
  "java-fund-4": "Primitive Types, Wrapper Classes & Integer Cache (-128..127)",
  "java-fund-5": "Widening vs Narrowing Casting, Numeric Promotion & Overflow",
  "java-fund-6": "Variable Types (Local, Instance, Static), Scope & Shadowing",
  "java-fund-7": "Object Creation, Constructors & this() / super() Chaining",
  "java-fund-8": "static, final & Access Modifiers (public, protected, default, private)",
  "java-oop-13": "Runtime Polymorphism & Dynamic Method Dispatch (vtable)",
  "jc-str-1": "String Immutability & String Constant Pool (SCP)",
  "jc-str-2": "String vs StringBuilder vs StringBuffer",
  "java-str-4": "String.intern() & Heap vs Pool Object Allocation",
  "java-str-5": "String Concatenation (+ vs StringBuilder vs invokedynamic)",
  "jc-col-1": "HashMap Internal Working, Buckets & Hashing",
  "jc-col-5": "HashMap Collisions & Red-Black Treeification",
  "jc-col-2": "HashMap vs ConcurrentHashMap",
  "jc-col-7": "LinkedHashMap Internals & O(1) LRU Cache",
  "java-17-c-coll-2": "ConcurrentHashMap Thread-Safety (CAS + Bin Locking)",
  "java-con-extra-1": "Thread Lifecycle (6 States), start() vs run() & Daemon Threads",
  "jc-con-3": "Thread vs Runnable vs Callable & Future",
  "java-17-atom-1": "Java Memory Model (JMM) & Happens-Before Guarantees",
  "java-17-loom-1": "Java 21 Virtual Threads (Project Loom) vs Platform Threads",
  "java-17-gc-1": "G1 Garbage Collector (Default GC) & Region Evacuation",
  "java-17-gc-3": "Shenandoah GC vs ZGC vs G1 GC",
  "j8-stream-1": "Stream API vs Collections Architecture",
  "j8-stream-2": "Intermediate vs Terminal Stream Operations",
  "j8-stream-3": "Stream Lazy Evaluation & Short-Circuiting",
  "j8-async-1": "CompletableFuture & Non-Blocking Async Pipelines",
  "jc-jvm-4": "JVM ClassLoader Architecture (Loading, Linking, Initialization & Delegation)",
  "jc-jvm-5": "JVM Runtime Memory Areas (Heap, Stack, Metaspace, PC & Code Cache)",
  "jc-col-3": "ArrayList vs LinkedList (Memory & Cache Locality)",
  "jc-exc-2": "try-with-resources (AutoCloseable) & Suppressed Exceptions",
  "java-conc-sync-1": "synchronized vs ReentrantLock",
  "java-17-conc-2": "ReentrantLock.tryLock() & Deadlock Prevention",
  "jc-gen-1": "Java Generics, Type Erasure & Bridge Methods",
  "jc-gen-2": "Generics Wildcards & PECS (? extends T vs ? super T)",
  "java-17-conc-5": "ThreadLocal Memory Leaks vs ScopedValue",
};

export function enhanceJavaCategories(categories: Category[]): Category[] {
  return categories.map((cat) => ({
    ...cat,
    subTopics: cat.subTopics.map((st) => ({
      ...st,
      questions: st.questions.map((q) => ({
        ...q,
        question: normalizeTopicTitle(q.question, JAVA_TOPIC_TITLE_OVERRIDES, q.id),
        questionType: q.questionType || "Concept",
        answer: {
          ...q.answer,
          flowDiagram: q.answer.flowDiagram || javaVisualFlows[q.id],
          visualDiagrams: q.answer.visualDiagrams || javaVisualDiagrams[q.id],
        },
      })),
    })),
  }));
}
