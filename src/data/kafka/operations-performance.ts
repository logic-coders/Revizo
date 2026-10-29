import { Category } from "@/types";

export const kafkaOperationsPerformanceCategory: Category = {
  id: "kf-operations",
  title: "Operations & Performance",
  icon: "📊",
  subTopics: [
    {
      id: "consumer-lag",
      title: "Consumer Lag & Partition Skew",
      questions: [
        {
          id: "kf-ops-1",
          question: "Consumer lag keeps increasing. How would you investigate and fix it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Consumer lag is the delta between the latest log end offset in a partition and the consumer group's committed offset. Investigate by running `kafka-consumer-groups.sh --describe` to find whether lag is uniform or concentrated on specific partitions. Fix it by scaling consumer instances up to the partition count, batching downstream database writes, increasing `max.poll.records`, or decoupling heavy I/O to a worker pool.",
            mentalModel: "Think of consumer lag like unread emails piling up in an inbox. If incoming emails arrive at 100/minute (production rate) but you only read 20/minute (consumption rate), your inbox backlog (consumer lag) expands by 80 emails every minute until your mailbox overflows.",
            whatItIs: "Step-by-step diagnostic and remediation runbook:\n\n1. **Inspect Consumer Lag Metrics**:\n   - CLI tool: `kafka-consumer-groups.sh --bootstrap-server broker:9092 --group order-group --describe`.\n   - Inspect columns: `CURRENT-OFFSET`, `LOG-END-OFFSET`, `LAG`, and `CONSUMER-ID`.\n   - Key questions: Is lag growing across **ALL** partitions, or is it isolated to just **ONE** partition?\n\n2. **Scenario A: Lag growing evenly across ALL partitions**:\n   - Cause: Total consumer processing capacity is lower than incoming traffic volume.\n   - **Fix 1: Scale Consumers**: Add more consumer pods in Kubernetes, up to the total number of partitions.\n   - **Fix 2: Increase Partitions**: If consumers already equal partitions (e.g., 10 consumers for 10 partitions), you cannot scale consumers further! Increase partition count (e.g., to 30) and scale consumers to 30.\n   - **Fix 3: Batch Processing**: Process messages in batches (`max.poll.records=500`) and use JDBC batch inserts (`saveAll()` or `batchUpdate()`) to reduce database round-trips by 90%.\n\n3. **Scenario B: Lag growing on ONE partition only (Hot Partition)**:\n   - Cause: Key skew (one customer generates 70% of traffic, hashing to the same partition) or a hung/deadlocked consumer thread.\n\n4. **Scenario C: Frequent Rebalances Causing Lag Spikes**:\n   - Check logs for: `CommitFailedException` or `Consumer coordinator rebalancing`.\n   - Cause: Message processing time exceeds `max.poll.interval.ms` (default 5 min). The broker assumes the consumer died and revokes partitions.\n   - Fix: Lower `max.poll.records` or increase `max.poll.interval.ms`.",
            whyItExists: "Consumer lag directly causes data staleness. In real-time pipelines (fraud detection, notifications, order tracking), lagging consumers violate SLAs and degrade user experience.",
            codeDemo: {
              language: "java",
              code: "// Batch Processing Configuration to Squelch Consumer Lag (application.yml)\n// spring:\n//   kafka:\n//     consumer:\n//       max-poll-records: 500 # Fetch up to 500 records per poll\n//       properties:\n//         max.poll.interval.ms: 300000 # 5 minutes\n\n@Component\npublic class HighThroughputBatchConsumer {\n    private final OrderBatchRepository batchRepository;\n\n    // Consuming batches of 500 records simultaneously instead of 1-by-1\n    @KafkaListener(topics = \"orders\", groupId = \"fast-batch-group\", batch = \"true\")\n    public void consumeBatch(List<ConsumerRecord<String, OrderEvent>> records, Acknowledgment ack) {\n        List<OrderEntity> entities = records.stream()\n            .map(r -> convertToEntity(r.value()))\n            .toList();\n\n        // 1 single database batch insert instead of 500 individual roundtrips!\n        batchRepository.saveAllInBatch(entities);\n\n        // Commit offset for the entire batch\n        ack.acknowledge();\n    }\n}",
              explanation: "Switches Spring Kafka listener to batch mode (batch = true) to execute bulk database writes, drastically reducing processing latency."
            },
            tradeoffs: "Batch processing dramatically accelerates throughput, but if one record in the batch fails, handling partial retries becomes more complex.",
            followUpQuestions: [
              {
                question: "Can you increase the number of consumers beyond the number of partitions?",
                answer: "You can deploy more consumer instances, but the excess consumers will sit completely idle with zero assigned partitions. Max parallelism for a consumer group is strictly capped at the number of partitions in the subscribed topic."
              },
              {
                question: "What metric should you alert on in Prometheus/Datadog for Kafka lag?",
                answer: "Alert on `kafka_consumergroup_lag` (or `records-lag-max` from consumer JMX metrics). Set warning threshold when lag grows continuously over a 10-minute window or when total lag exceeds 10,000 messages."
              }
            ],
            usedInProduction: "Standard SRE playbook used at LinkedIn, Uber, and Twitter to manage massive event stream backlogs during live sporting events.",
            relatedTopics: ["max.poll.interval.ms", "Batch Listeners", "Consumer Rebalancing", "Burrow Lag Monitoring"]
          }
        },
        {
          id: "kf-ops-2",
          question: "One Kafka partition has much higher traffic than others. How would you fix it?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "A hot partition occurs when a skewed message key (e.g., a massive celebrity account or enterprise customer) routes disproportionate traffic to a single partition via the default hash partitioner. Fix it by salting the key (appending a random suffix like `customerId_1`, `customerId_2`), implementing a custom Partitioner, or using null keys (round-robin) when strict ordering is not required.",
            mentalModel: "Think of an airport security line where passengers are split by initial of their last name: Lane 1 for A-D, Lane 2 for E-M, Lane 3 for S (Smith, Singh, Sharma). Lane 3 has a line stretching outside into the street, while Lanes 1 and 2 sit completely empty. The solution is to split the letter S across 4 separate security lanes using secondary counters.",
            whatItIs: "Partition skew causes and architectural solutions:\n\n1. **Root Cause Analysis (Key-Based Skew)**:\n   - Kafka default partitioner: `murmur2(key) % numPartitions`.\n   - If 10% of users generate 90% of all activity, and you use `userId` as the key, all activity for that power user lands in the exact same partition.\n   - The single consumer thread handling that partition becomes saturated, while other consumer threads sit idle.\n\n2. **Solution 1: Key Salting (Compound Key)**:\n   - For high-volume keys, append a bounded random salt: `customerId + \"_\" + ThreadLocalRandom.current().nextInt(5)`.\n   - Messages for that customer are now dispersed across 5 distinct partitions instead of 1.\n   - The downstream consumer must be aware that ordering is now divided among 5 sub-streams.\n\n3. **Solution 2: Custom Partitioner**:\n   - Implement `org.apache.kafka.clients.producer.Partitioner`.\n   - For normal keys: use standard Murmur2 hash.\n   - For recognized hot keys (e.g., verified enterprise tenants): distribute round-robin across a designated set of dedicated partitions.\n\n4. **Solution 3: Null Keys (Round-Robin / Sticky Partitioner)**:\n   - If message ordering is not strictly required for the business use case, omit the key (`key = null`).\n   - Kafka's default Sticky Partitioner will distribute batches evenly across all partitions.",
            whyItExists: "Partition skew destroys horizontal scaling. In an 8-node cluster, a single hot partition caps the entire system's throughput to the capacity of a single CPU core on one broker.",
            codeDemo: {
              language: "java",
              code: "import org.apache.kafka.clients.producer.Partitioner;\nimport org.apache.kafka.common.Cluster;\nimport java.util.Map;\nimport java.util.concurrent.ThreadLocalRandom;\n\npublic class SaltingProducerService {\n\n    public void sendEvent(String customerId, EventData data) {\n        String routingKey;\n        \n        // Check if customer is a known high-volume 'hot' tenant\n        if (isMegaTenant(customerId)) {\n            // Add salt between 0 and 3: disperses across 4 partitions!\n            int salt = ThreadLocalRandom.current().nextInt(4);\n            routingKey = customerId + \"#\" + salt;\n        } else {\n            routingKey = customerId; // Normal hash routing\n        }\n\n        kafkaTemplate.send(\"tenant-events\", routingKey, data);\n    }\n\n    private boolean isMegaTenant(String id) {\n        return \"TENANT-WALMART\".equals(id) || \"TENANT-AMAZON\".equals(id);\n    }\n}",
              explanation: "Demonstrates key salting for mega-tenants to distribute high-volume traffic across multiple partitions."
            },
            tradeoffs: "Salting solves partition hotspots, but fractures the per-key ordering guarantee across multiple partitions.",
            followUpQuestions: [
              {
                question: "How does Kafka's Sticky Partitioner work when keys are null?",
                answer: "Pre-Kafka 2.4, null-key records were distributed round-robin per record, which produced tiny batches and hurt compression. In modern Kafka, the Sticky Partitioner chooses a single partition, fills a batch of records up to `batch.size` or `linger.ms`, and only switches to the next partition when the batch is full, maximizing compression and throughput."
              },
              {
                question: "Can you rebalance partitions across brokers if one broker's disk is filling up due to a hot partition?",
                answer: "Yes, use `kafka-reassign-partitions.sh` to move the hot partition replica to a broker with larger disk/CPU capacity, or utilize Cruise Control for automated cluster balancing."
              }
            ],
            usedInProduction: "Implemented at Twitter (now X) for viral tweets from high-follower accounts, and at Shopify for mega-merchants during flash sales.",
            relatedTopics: ["Key Salting", "Custom Partitioner", "Sticky Partitioner", "LinkedIn Cruise Control"]
          }
        },
        {
          id: "kf-ops-3",
          question: "How do you troubleshoot consumer lag in a production Kafka cluster?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Troubleshoot consumer lag using a systematic 5-step checklist: (1) Run `kafka-consumer-groups.sh` to isolate lagging partitions; (2) Check consumer CPU/memory and GC pauses (`jstat -gcutil`); (3) Inspect downstream dependencies (DB write latency, third-party API response times); (4) Check broker network and disk I/O; (5) Review consumer thread dumps (`jstack`) for blocked states or lock contention.",
            mentalModel: "Think of diagnosing a traffic backup on a highway: First, check the highway traffic cameras (CLI lag metrics) to find the exact bottlenecked mile marker. Next, check if the toll booth operators are falling asleep (GC pauses), if the road ahead is flooded (downstream database latency), or if cars are colliding inside the tunnel (thread deadlocks).",
            whatItIs: "Production SRE diagnostic workflow:\n\n1. **Step 1: Metric Verification (Is it Real or Phantom Lag?)**:\n   - Check Grafana / Datadog lag dashboards.\n   - Run CLI command: `kafka-consumer-groups.sh --bootstrap-server <broker> --describe --group <group-id>`.\n   - Look for `UNASSIGNED` partitions: If a partition has no consumer assigned, a consumer died and rebalance is stuck.\n\n2. **Step 2: Inspect Consumer JVM Health**:\n   - Check Garbage Collection: Frequent Stop-The-World Full GC pauses suspend consumer polling, exceeding `max.poll.interval.ms`.\n   - Inspect heap: Run `jstat -gcutil <pid> 1000` to view Eden and Old Gen usage percentages.\n\n3. **Step 3: Downstream Bottlenecks (The #1 Cause)**:\n   - In 90% of cases, Kafka is not the bottleneck — the database is!\n   - Check database connection pool metrics (HikariCP active connections vs max).\n   - Check slow query logs in PostgreSQL/MySQL.\n   - If the consumer waits 500ms on a database lock per message, throughput drops to 2 messages/second per thread.\n\n4. **Step 4: Thread State Analysis**:\n   - Capture thread dump: `jstack <pid>`.\n   - Are consumer threads in `BLOCKED` (waiting on Java monitor lock) or `TIMED_WAITING` (waiting on slow HTTP socket read)?\n\n5. **Step 5: Immediate Remediation**:\n   - Short-term: Scale consumer replicas in Kubernetes (up to partition count).\n   - Medium-term: Enable batch consumption with JDBC bulk inserts.\n   - Long-term: Increase partition count during maintenance window and redesign downstream caching.",
            whyItExists: "Unresolved consumer lag causes data processing delays, memory pressure, and can eventually lead to message loss if lag exceeds topic data retention (`log.retention.hours`).",
            codeDemo: {
              language: "java",
              code: "// Production Troubleshooting Script / CLI Reference:\n\n// 1. Describe Consumer Group Lag:\n// kafka-consumer-groups.sh --bootstrap-server kafka:9092 \\\n//     --group payment-processors --describe\n\n// Output analysis:\n// TOPIC        PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG    CONSUMER-ID\n// payments     0          10450           10450           0      consumer-1-pod-a\n// payments     1          8200            14200           6000   consumer-2-pod-b (LAGGING!)\n// payments     2          12000           12000           0      consumer-3-pod-c\n\n// 2. Identify thread blocking on pod-b:\n// jstack <pid> | grep -A 10 \"kafka-coordinator-heartbeat-thread\"",
              explanation: "Shows how to pinpoint the exact lagging partition and match it to the specific offending consumer pod."
            },
            tradeoffs: "Temporarily skipping messages or advancing offsets directly to LOG-END-OFFSET resolves lag instantly, but results in permanent business data loss — only use as an extreme emergency measure with executive approval.",
            followUpQuestions: [
              {
                question: "How can you reset a consumer group's offset in production?",
                answer: "Stop all consumer instances, then run: `kafka-consumer-groups.sh --bootstrap-server <broker> --group <group-id> --topic <topic> --reset-offsets --to-latest --execute` (or `--to-offset <offset>`, `--to-earliest`, `--by-duration P1D`)."
              },
              {
                question: "What is the role of Burrow in Kafka monitoring?",
                answer: "Burrow is an open-source Kafka monitoring companion that calculates consumer lag as a trend/status (OK, WARN, STOP, ERROR) rather than just a raw number, eliminating false-positive alerts during transient traffic spikes."
              }
            ],
            usedInProduction: "Standard operating procedure in FinTech and ad-tech operational centers handling real-time data ingestion.",
            relatedTopics: ["HikariCP Pool Starvation", "kafka-consumer-groups CLI", "Offset Reset Commands", "Burrow"]
          }
        }
      ]
    }
  ]
};

