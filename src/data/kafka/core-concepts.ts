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
            quickAnswer: "A Topic is a logical category or stream of messages; a Partition is a physical, append-only commit log within a topic that provides strict message ordering and acts as the unit of parallelism; a Consumer Group is a coordinated set of consumers that divide topic partitions among themselves so each partition is consumed by exactly one consumer within the group.",
            mentalModel: "Think of an airport baggage claim: The **Topic** is the 'Flight 102 Baggage Claim' label. The **Partitions** are the 4 physical motorized carousel belts carrying luggage. The **Consumer Group** is a family of 4 travelers standing by the belts — each family member watches exactly one carousel belt so no bags are missed, and bags on belt 1 arrive in strict conveyor order.",
            whatItIs: "Core Kafka architectural hierarchy:\n\n1. **Topic**:\n   - A logical grouping for publishing messages (e.g., `user-signups`, `order-events`).\n   - Topics are multi-producer and multi-subscriber.\n   - Configured with retention policies (e.g., retain for 7 days or 100GB).\n\n2. **Partition (The Unit of Scalability & Ordering)**:\n   - A topic is sharded across brokers into 1 or more Partitions.\n   - Each partition is an immutable, ordered sequence of records appended continually.\n   - Every record receives a sequential integer ID called an **Offset**.\n   - **Ordering Guarantee**: Kafka guarantees order *only within a single partition*, NEVER across partitions within a topic.\n   - Partitions can be replicated across multiple brokers (Leader + Followers) for fault tolerance.\n\n3. **Consumer Group (The Unit of Consumption Scalability)**:\n   - Enables both queueing (load balancing) and publish-subscribe models.\n   - If multiple consumers subscribe to a topic under the *same* `group.id`, partitions are distributed evenly among them.\n   - **Cardinality Rule**: A single partition is assigned to at most one consumer instance within a consumer group at any given time.\n   - If a topic has 6 partitions and a consumer group has 6 consumers: each consumer handles 1 partition (ideal).\n   - If the group scales to 8 consumers: 2 consumers sit idle with 0 assigned partitions!\n   - Maximum parallel consumption capacity for a group = number of topic partitions.\n\n4. **Rebalancing**:\n   - Managed by the Group Coordinator broker and consumer leader.\n   - When a consumer joins, leaves, or crashes, the group triggers a rebalance to redistribute partitions.",
            whyItExists: "Traditional message queues (RabbitMQ, ActiveMQ) struggle with high throughput because all consumers read from a single shared queue mutex. By splitting topics into independent immutable partitions, Kafka achieves horizontal scalability across multiple machines.",
            codeDemo: {
              language: "java",
              code: "import org.apache.kafka.clients.consumer.ConsumerRecord;\nimport org.springframework.kafka.annotation.KafkaListener;\nimport org.springframework.stereotype.Component;\n\n@Component\npublic class OrderEventsConsumer {\n\n    // 3 instances of this service running in Kubernetes share the same group.id\n    // If the topic 'orders' has 6 partitions, each instance consumes from 2 partitions.\n    @KafkaListener(\n        topics = \"orders\",\n        groupId = \"inventory-service-group\",\n        concurrency = \"2\" // Spawns 2 consumer threads per Spring Boot pod\n    )\n    public void consume(ConsumerRecord<String, String> record) {\n        System.out.printf(\n            \"Received from Partition: %d, Offset: %d, Key: %s, Value: %s%n\",\n            record.partition(),\n            record.offset(),\n            record.key(),\n            record.value()\n        );\n    }\n}",
              explanation: "Spring Kafka listener demonstrating consumer group subscription, partition reading, offset logging, and thread concurrency."
            },
            tradeoffs: "High partition counts increase parallelism and throughput, but increase broker memory overhead, file descriptors, and rebalance duration.",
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
                answer: "The extra consumer instances will remain idle without any assigned partitions. Kafka never assigns a single partition to more than one consumer within the same consumer group, because doing so would violate sequential message ordering and offset management."
              },
              {
                question: "How do Consumer Group rebalances affect consumer throughput?",
                answer: "Under the legacy Eager Rebalance protocol, all consumers in the group stop processing ('stop-the-world' consumer pause) while partitions are reassigned. In modern Kafka (2.4+), Cooperative Sticky Assignor enables incremental rebalancing: only the partitions being reassigned are paused, allowing unaffected consumers to continue processing."
              }
            ],
            usedInProduction: "Standard distributed event backbone at LinkedIn (inventor of Kafka), Netflix, and Uber processing trillions of events per day.",
            relatedTopics: ["Cooperative Sticky Assignor", "Partition Offset Management", "Replication Factor", "Broker Leader Election"]
          }
        }
      ]
    }
  ]
};

