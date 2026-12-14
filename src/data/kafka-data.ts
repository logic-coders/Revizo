import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import { kafkaCoreConceptsCategory } from "./kafka/core-concepts";
import { kafkaReliabilityOrderingCategory } from "./kafka/reliability-ordering";
import { kafkaOperationsPerformanceCategory } from "./kafka/operations-performance";
import {
  kafkaArchitectureAdditions,
  kafkaProducerConsumerAdditions,
  kafkaReliabilityAndStreamsAdditions,
} from "./kafka/phase2-expansions";
import { kafkaExpandedPart2 } from "./kafka/phase2-part2";
import { kafkaVisualFlows } from "./kafka/visual-flows";
import { kafkaComprehensiveAdditions } from "./kafka/comprehensive-additions";

function extractSubTopic(cat: Category, subTopicId: string): SubTopic {
  const found = cat.subTopics.find((st) => st.id === subTopicId);
  if (!found) {
    throw new Error(`Missing subTopic ${subTopicId} in ${cat.id}`);
  }
  return found;
}

const kafkaArchCat: Category = {
  id: "kf-mod-arch-cat",
  title: "Broker Architecture, Storage Segments, Log Compaction & KRaft",
  icon: "🏛️",
  subTopics: [
    extractSubTopic(kafkaCoreConceptsCategory, "kafka-fundamentals"),
    {
      id: "kf-storage-kraft-internals",
      title: "Log Segments, Zero-Copy sendfile(), Log Compaction & ZooKeeper vs KRaft",
      questions: [
        ...kafkaArchitectureAdditions,
        ...kafkaExpandedPart2.filter((q) => q.id === "kf-exp-1"),
      ],
    },
    {
      id: "kf-kafka-vs-rabbitmq",
      title: "Kafka vs RabbitMQ: Commit Log Pull vs Smart Broker Push",
      questions: kafkaComprehensiveAdditions.filter(
        (q) => q.id === "kf-vs-rabbitmq"
      ),
    },
  ],
};

const kafkaProducerReplicationCat: Category = {
  id: "kf-mod-prod-repl-cat",
  title: "Producers, Partitioners, Replication (ISR / HW / LEO) & acks",
  icon: "📡",
  subTopics: [
    {
      id: "kf-producer-partitioner-internals",
      title: "RecordAccumulator, linger.ms, Key Hash vs StickyPartitioner",
      questions: [
        ...kafkaProducerConsumerAdditions.filter((q) => q.id === "kf-phase2-3"),
        ...kafkaExpandedPart2.filter((q) => q.id === "kf-exp-2"),
      ],
    },
    {
      id: "kf-replication-isr-hw",
      title: "ISR, acks=0/1/all, min.insync.replicas, High Watermark, LEO & Leader Election",
      questions: [
        ...kafkaReliabilityAndStreamsAdditions.filter(
          (q) => q.id === "kf-phase2-5"
        ),
        ...kafkaExpandedPart2.filter((q) => q.id === "kf-exp-3"),
        ...kafkaComprehensiveAdditions.filter(
          (q) => q.id === "kf-leader-election-unclean"
        ),
      ],
    },
  ],
};

const kafkaConsumerGroupCat: Category = {
  id: "kf-mod-consumer-cat",
  title: "Consumer Groups, Offset Commits & Rebalancing Internals",
  icon: "👥",
  subTopics: [
    {
      id: "kf-consumer-offsets-rebalance",
      title: "CooperativeSticky Rebalance, __consumer_offsets, commitSync/Async & Poll Tuning",
      questions: [
        ...kafkaProducerConsumerAdditions.filter((q) => q.id === "kf-phase2-4"),
        ...kafkaExpandedPart2.filter((q) => q.id === "kf-exp-4"),
      ],
    },
  ],
};

const kafkaReliabilityCat: Category = {
  id: "kf-mod-reliability-cat",
  title: "Delivery Semantics (EOS), Deduplication, Ordering & Schema Registry",
  icon: "🛡️",
  subTopics: [
    {
      id: "kf-eos-schemas",
      title: "At-Least-Once vs Exactly-Once (EOS) & Schema Registry Evolution",
      questions: kafkaReliabilityAndStreamsAdditions.filter((q) =>
        ["kf-phase2-6", "kf-phase2-7"].includes(q.id)
      ),
    },
    extractSubTopic(kafkaReliabilityOrderingCategory, "duplicate-handling"),
  ],
};

const kafkaStreamsSecurityOpsCat: Category = {
  id: "kf-mod-streams-ops-cat",
  title: "Kafka Streams, Debezium CDC, Security (SASL/mTLS), DLQs & Lag Ops",
  icon: "⚡",
  subTopics: [
    {
      id: "kf-streams-cdc-dlq-sec",
      title: "Kafka Streams, Kafka Connect, Debezium CDC, Spring Boot Integration, Non-Blocking DLQ & SASL/mTLS ACLs",
      questions: [
        ...kafkaReliabilityAndStreamsAdditions.filter((q) =>
          ["kf-phase2-8", "kf-phase2-9"].includes(q.id)
        ),
        ...kafkaExpandedPart2.filter((q) => q.id === "kf-exp-5"),
        ...kafkaComprehensiveAdditions.filter((q) =>
          ["kf-connect-1", "kf-spring-boot-integration"].includes(q.id)
        ),
      ],
    },
    extractSubTopic(kafkaOperationsPerformanceCategory, "consumer-lag"),
    {
      id: "kf-ops-monitoring-tuning",
      title: "JMX / Prometheus Monitoring, Consumer Lag & Throughput/Latency Tuning",
      questions: kafkaComprehensiveAdditions.filter((q) =>
        ["kf-monitoring-jmx", "kf-performance-tuning"].includes(q.id)
      ),
    },
  ],
};

export const kafkaModules: SubjectModule[] = [
  {
    id: "kafka-mod-architecture",
    title: "Kafka Architecture & Storage Internals",
    description:
      "Topics, Partitions, Log Segments & Compaction (Tombstones), OS Page Cache, Zero-Copy sendfile() & ZooKeeper vs KRaft Quorum",
    icon: "🏛️",
    categories: [kafkaArchCat],
  },
  {
    id: "kafka-mod-producer-replication",
    title: "Producers, Partitioners & Replication (ISR/HW)",
    description:
      "RecordAccumulator, linger.ms, StickyPartitioner vs Key Hash, ISR Durability (RF=3/minISR=2/acks=all), LEO & High Watermark",
    icon: "📡",
    categories: [kafkaProducerReplicationCat],
  },
  {
    id: "kafka-mod-consumers",
    title: "Consumers, Offsets & Group Rebalancing",
    description:
      "Consumer Groups, __consumer_offsets, commitSync vs commitAsync, CooperativeStickyAssignor, Static Membership & max.poll.interval.ms",
    icon: "👥",
    categories: [kafkaConsumerGroupCat],
  },
  {
    id: "kafka-mod-reliability",
    title: "Reliability, Delivery Semantics & Schema Registry",
    description:
      "At-Most/At-Least/Exactly-Once (EOS) vs Postgres, Idempotent Consumers, Ordering Guarantees & Schema Registry Evolution",
    icon: "🛡️",
    categories: [kafkaReliabilityCat],
  },
  {
    id: "kafka-mod-streams-ops",
    title: "Kafka Streams, CDC, Security, DLQs & Production Ops",
    description:
      "KStream vs KTable (RocksDB), Debezium Outbox CDC, ErrorHandlingDeserializer, @RetryableTopic DLQs, SASL/mTLS/ACLs & Lag Troubleshooting",
    icon: "⚡",
    categories: [kafkaStreamsSecurityOpsCat],
  },
];

const categories: Category[] = kafkaModules.flatMap((m) => m.categories);

categories.forEach((cat) =>
  cat.subTopics.forEach((st) =>
    st.questions.forEach((q) => {
      if (!q.answer.flowDiagram && kafkaVisualFlows[q.id]) {
        q.answer.flowDiagram = kafkaVisualFlows[q.id];
      }
    })
  )
);

const totalQuestions = categories.reduce(
  (sum, cat) =>
    sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
  0
);

export const kafkaSubject: Subject = {
  id: "kafka",
  slug: "kafka",
  title: "Apache Kafka",
  tagline:
    "5 Modules (28 Deep Topics): Zero-Copy Storage & KRaft, Producer/ISR/Leader Election, Consumers, EOS & Schemas, Connect, Spring Boot & Ops",
  description:
    "Master enterprise Apache Kafka across 5 structured modules — from Page Cache, Log Compaction & KRaft quorum to Partitioners, ISR/HW/LEO replication, Cooperative Rebalancing, EOS, Schema Registry, Kafka Streams, Debezium CDC, Security & Poison-Pill/Lag troubleshooting.",
  icon: "🛡️",
  difficulty: "Intermediate to Advanced",
  totalQuestions,
  color: "#e11d48",
  gradient: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
  modules: kafkaModules,
  categories,
};
