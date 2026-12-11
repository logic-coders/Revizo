import { Category } from "@/types";

export const kafkaCoreConceptsCategory: Category = {
  id: "kf-core",
  title: "Core Concepts",
  icon: "📚",
  subTopics: [
    {
      id: "kafka-fundamentals",
      title: "Kafka Fundamentals",
      questions: [
        {
          id: "kf-core-1",
          question: "What is the difference between a Topic, Partition, and Consumer Group in Kafka?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer:
              "A Topic is a named stream of events, a Partition is an ordered, append-only log inside that topic, and a Consumer Group is a team of consumers that divide those partitions so each partition is read by only one consumer in the group.",
            mentalModel:
              "Think of an airport baggage claim: the Topic is the flight label, the Partitions are four separate moving belts carrying bags in order, and the Consumer Group is a family of four travelers where each person watches one belt so no bag gets processed twice.",
            whatItIs:
              "Kafka splits messaging responsibilities into three layers:\n\n" +
              "1. **Topic (The Logical Stream)**:\n" +
              "   • A Topic is a named category where producers publish related events, such as `orders` or `user-signups`.\n" +
              "   • Multiple services can write to and read from the same topic independently, and Kafka keeps messages on disk for a configured retention window (such as 7 days).\n\n" +
              "2. **Partition (The Unit of Storage, Ordering, and Parallelism)**:\n" +
              "   • Inside Kafka, a topic is split into one or more Partitions stored across different broker machines.\n" +
              "   • Each partition is an append-only log file where new records are added strictly to the end and assigned a sequential integer ID called an **Offset** (`0, 1, 2, ...`).\n" +
              "   • **Ordering rule**: Kafka guarantees message order only *within a single partition*, never across different partitions.\n\n" +
              "3. **Consumer Group (How Consumers Scale Safely)**:\n" +
              "   • Consumers that share the same `group.id` coordinate to split a topic's partitions among themselves, acting like a load-balanced work queue.\n" +
              "   • Different groups (for example, `billing-service` and `analytics-service`) each receive their own independent copy of every message, giving you publish-subscribe behavior at the same time.\n\n" +
              "4. **Concrete Example (6 Partitions vs Consumer Count)**:\n" +
              "   • With 6 partitions and 3 consumers in one group, each consumer reads 2 partitions.\n" +
              "   • With 6 partitions and 6 consumers, each consumer reads 1 partition (maximum parallelism).\n" +
              "   • With 6 partitions and 8 consumers, 6 consumers read 1 partition each and **2 consumers sit completely idle** because Kafka never assigns the same partition to two consumers in the same group.",
            whyItExists:
              "Traditional message queues force all workers to compete for locks on a single shared queue, which caps throughput on one machine. Splitting a topic into independent partitions lets Kafka scale storage and parallel consumption horizontally across many servers.",
            internalWorking:
              "1. When a consumer group starts, its members register with a designated broker called the **Group Coordinator**.\n" +
              "2. The coordinator elects one consumer as the **Group Leader**, which runs a partition assignor (such as `CooperativeStickyAssignor`) to map partitions to active consumers.\n" +
              "3. Each consumer tracks its progress by periodically committing its current **offset** to Kafka's internal `__consumer_offsets` topic.\n" +
              "4. When a pod starts, stops, or crashes, the coordinator triggers a **rebalance** to redistribute affected partitions among the surviving members.",
            codeDemo: {
              language: "java",
              code: "import org.apache.kafka.clients.consumer.ConsumerRecord;\nimport org.springframework.kafka.annotation.KafkaListener;\nimport org.springframework.stereotype.Component;\n\n@Component\npublic class OrderEventsConsumer {\n\n    // 3 instances of this service running in Kubernetes share the same group.id\n    // If the topic 'orders' has 6 partitions, each instance consumes from 2 partitions.\n    @KafkaListener(\n        topics = \"orders\",\n        groupId = \"inventory-service-group\",\n        concurrency = \"2\" // Spawns 2 consumer threads per Spring Boot pod\n    )\n    public void consume(ConsumerRecord<String, String> record) {\n        System.out.printf(\n            \"Received from Partition: %d, Offset: %d, Key: %s, Value: %s%n\",\n            record.partition(),\n            record.offset(),\n            record.key(),\n            record.value()\n        );\n    }\n}",
              explanation: "Spring Kafka listener subscribing to the `orders` topic under `inventory-service-group`. With `concurrency = \"2\"` across 3 pods (6 threads total), each thread reads one partition of a 6-partition topic."
            },
            tradeoffs:
              "• **Advantages:** Separating partitions and consumer groups lets one event stream power both parallel load-balanced workers and independent downstream subscribers.\n" +
              "• **Limitations & Pitfalls:** Creating too many partitions increases broker memory usage, open file handles, and rebalance overhead, while creating too few caps your maximum consumer concurrency.",
            comparisonTable: {
              title: "Topic vs Partition vs Consumer Group",
              headers: ["Concept", "Scope", "Role", "Scalability Factor"],
              rows: [
                ["Topic", "Logical", "Stream classification (e.g., payments)", "Organizational boundary"],
                ["Partition", "Physical / Storage", "Append-only commit log with strict ordering", "Determines maximum consumer concurrency"],
                ["Consumer Group", "Consumer cluster", "Coordinates partition division across workers", "Allows horizontal scaling of consumption without duplicate reads"]
              ]
            },
            followUpQuestions: [
              {
                question: "What happens if a consumer group has more consumer instances than the topic has partitions?",
                answer: "The extra consumer instances sit completely idle with zero assigned partitions. Kafka never assigns one partition to two consumers in the same group because doing so would break sequential message ordering and offset tracking."
              },
              {
                question: "How do Consumer Group rebalances affect consumer throughput?",
                answer: "The older Eager rebalance protocol pauses every consumer in the group while partitions are reassigned. Modern Kafka (2.4+) uses `CooperativeStickyAssignor`, which only pauses and moves the specific partitions being reassigned so healthy consumers keep processing."
              }
            ],
            usedInProduction:
              "LinkedIn, Netflix, and Uber use topics partitioned by entity ID (such as `driverId` or `orderId`) so dozens of independent consumer groups—billing, fraud, analytics, and notifications—process trillions of daily events at their own pace.",
            importantTakeaways: [
              "A partition is the unit of ordering and parallelism: order holds within one partition, never across partitions.",
              "Maximum parallel consumers in one group equals the topic's partition count; extra instances stay idle.",
              "Multiple consumer groups on the same topic each get an independent copy of the stream."
            ],
            relatedTopics: ["Cooperative Sticky Assignor", "Partition Offset Management", "Replication Factor", "Broker Leader Election"]
          }
        }
      ]
    }
  ]
};

