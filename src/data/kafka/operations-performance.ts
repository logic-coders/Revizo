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
            quickAnswer:
              "Consumer lag is the gap between a partition's latest offset and your group's committed offset. Describe the group to see which partitions lag, then fix it by scaling consumers up to the partition count, batching DB writes, or resolving hot-key skew.",
            mentalModel:
              "Think of consumer lag like unread emails piling up in an inbox. If messages arrive at 100 per minute and you only process 20 per minute, your backlog grows by 80 every minute until alerts or retention timeouts hit.",
            whatItIs:
              "How to diagnose and fix growing consumer lag step by step:\n\n" +
              "1. **Check Where the Lag Lives**:\n" +
              "   • Run `kafka-consumer-groups.sh --bootstrap-server broker:9092 --group order-group --describe`.\n" +
              "   • Compare `CURRENT-OFFSET` (last saved position) against `LOG-END-OFFSET` (newest message written) for every partition.\n" +
              "   • Check whether lag is growing across **all partitions** or only **one partition**.\n\n" +
              "2. **Case A — Lag Across All Partitions (Not Enough Processing Speed)**:\n" +
              "   • **Scale consumers**: Add consumer instances up to the topic's partition count (for example, 6 pods for 6 partitions).\n" +
              "   • **Increase partitions if already maxed out**: If 12 consumers already read 12 partitions, add partitions (say to 24) and scale consumers to 24.\n" +
              "   • **Batch downstream writes**: Read 500 records per poll (`max.poll.records=500`) and run one JDBC bulk insert instead of 500 separate SQL round-trips.\n\n" +
              "3. **Case B — Lag on Only One Partition (Hot Partition or Stuck Thread)**:\n" +
              "   • One high-volume message key (like a major enterprise tenant) is hashing all its events to a single partition, or one consumer pod is deadlocked.\n\n" +
              "4. **Case C — Lag Spikes During Frequent Rebalances**:\n" +
              "   • If one batch takes longer than `max.poll.interval.ms` (default 5 minutes), the broker assumes the consumer froze, kicks it out, and triggers a rebalance that replays uncommitted messages.\n" +
              "   • Fix this by lowering `max.poll.records` (for example, from `500` to `100`) so every poll loop finishes well within the timeout.",
            whyItExists:
              "Growing consumer lag makes downstream views stale and breaks real-time SLAs for fraud checks, notifications, and order status updates. If lag lasts longer than the topic's retention period (such as 7 days), Kafka deletes unread messages from disk before your service ever processes them.",
            codeDemo: {
              language: "java",
              code: "// Batch Processing Configuration to Squelch Consumer Lag (application.yml)\n// spring:\n//   kafka:\n//     consumer:\n//       max-poll-records: 500 # Fetch up to 500 records per poll\n//       properties:\n//         max.poll.interval.ms: 300000 # 5 minutes\n\n@Component\npublic class HighThroughputBatchConsumer {\n    private final OrderBatchRepository batchRepository;\n\n    // Consuming batches of 500 records simultaneously instead of 1-by-1\n    @KafkaListener(topics = \"orders\", groupId = \"fast-batch-group\", batch = \"true\")\n    public void consumeBatch(List<ConsumerRecord<String, OrderEvent>> records, Acknowledgment ack) {\n        List<OrderEntity> entities = records.stream()\n            .map(r -> convertToEntity(r.value()))\n            .toList();\n\n        // 1 single database batch insert instead of 500 individual roundtrips!\n        batchRepository.saveAllInBatch(entities);\n\n        // Commit offset for the entire batch\n        ack.acknowledge();\n    }\n}",
              explanation: "Configures Spring Kafka in batch mode (`batch = \"true\"`) so 500 messages are saved in a single bulk database write instead of 500 separate network round-trips."
            },
            tradeoffs:
              "• **Advantages:** Batching writes and scaling consumers up to the partition count often cuts lag by 5x–10x without changing infrastructure.\n" +
              "• **Limitations & Pitfalls:** Batch consumers make partial-failure handling harder (one bad record can fail the whole batch unless isolated), and blindly increasing `max.poll.interval.ms` delays detecting genuinely hung consumers.",
            followUpQuestions: [
              {
                question: "Can you increase the number of consumers beyond the number of partitions?",
                answer: "You can deploy more consumer instances, but the extras sit completely idle with zero assigned partitions. Maximum parallelism for a consumer group is capped at the topic's partition count."
              },
              {
                question: "What metric should you alert on in Prometheus/Datadog for Kafka lag?",
                answer: "Alert on `kafka_consumergroup_lag` (or `records-lag-max` from consumer JMX metrics) when lag grows continuously over a 10-minute window or crosses your business SLA threshold (such as 10,000 messages or 5 minutes of estimated time lag)."
              }
            ],
            usedInProduction:
              "LinkedIn, Uber, and high-traffic e-commerce teams use batch JDBC consumers plus Burrow or Prometheus lag-trend alerts to absorb flash-sale and live-event traffic spikes.",
            importantTakeaways: [
              "Always check whether lag is spread across all partitions (capacity bottleneck) or stuck on one partition (hot key or blocked thread).",
              "The most common fix for consumer lag is batching slow downstream database or HTTP calls, not tuning Kafka brokers.",
              "Keep `time_to_process(max.poll.records) < max.poll.interval.ms` to avoid rebalance death spirals."
            ],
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
            quickAnswer:
              "A hot partition happens when one skewed message key sends most traffic to a single partition. Fix it by salting the hot key across multiple sub-keys, writing a custom partitioner for heavy tenants, or dropping the key when strict ordering is not required.",
            mentalModel:
              "Think of an airport security checkpoint splitting passengers by last-name initial: Lane 1 for A–D, Lane 2 for E–M, and Lane 3 for S. Lane 3 backs up out the door while Lanes 1 and 2 sit empty until you split S across four separate lanes.",
            whatItIs:
              "Why one partition gets overloaded and how to spread its traffic:\n\n" +
              "1. **Why Skew Happens (`murmur2(key) % numPartitions`)**:\n" +
              "   • Kafka's default partitioner hashes the message key to pick a partition so identical keys always land in the same place.\n" +
              "   • If one enterprise tenant (say `TENANT-AMAZON`) generates 70% of all events and you use `tenantId` as the key, all 70% lands in a single partition—overloading one broker and one consumer thread while the others sit nearly idle.\n\n" +
              "2. **Fix 1: Key Salting (Spread Hot Keys Across N Partitions)**:\n" +
              "   • Append a bounded suffix to known heavy keys, such as `TENANT-AMAZON#0` through `TENANT-AMAZON#3`.\n" +
              "   • Now that tenant's events spread across up to 4 partitions instead of 1.\n\n" +
              "3. **Fix 2: Custom Partitioner or Dedicated Topic**:\n" +
              "   • Implement `Partitioner` to route normal tenants with standard hashing while spreading VIP/mega tenants across a dedicated slice of partitions (or give mega tenants their own topic).\n\n" +
              "4. **Fix 3: Omit the Key (`key = null`) When Order Doesn't Matter**:\n" +
              "   • For independent logs or metrics where per-key ordering isn't needed, send `key = null`. Kafka's Sticky Partitioner fills one batch per partition and rotates evenly across all partitions.",
            whyItExists:
              "Partition skew defeats horizontal scaling: even in a 12-broker cluster with 12 consumer pods, one hot partition caps throughput for that traffic to a single consumer thread and can fill one broker's disk early.",
            codeDemo: {
              language: "java",
              code: "import org.apache.kafka.clients.producer.Partitioner;\nimport org.apache.kafka.common.Cluster;\nimport java.util.Map;\nimport java.util.concurrent.ThreadLocalRandom;\n\npublic class SaltingProducerService {\n\n    public void sendEvent(String customerId, EventData data) {\n        String routingKey;\n        \n        // Check if customer is a known high-volume 'hot' tenant\n        if (isMegaTenant(customerId)) {\n            // Add salt between 0 and 3: disperses across 4 partitions!\n            int salt = ThreadLocalRandom.current().nextInt(4);\n            routingKey = customerId + \"#\" + salt;\n        } else {\n            routingKey = customerId; // Normal hash routing\n        }\n\n        kafkaTemplate.send(\"tenant-events\", routingKey, data);\n    }\n\n    private boolean isMegaTenant(String id) {\n        return \"TENANT-WALMART\".equals(id) || \"TENANT-AMAZON\".equals(id);\n    }\n}",
              explanation: "Salts known high-volume tenant keys with `#0`..`#3` so their events hash across multiple partitions instead of saturating one partition."
            },
            tradeoffs:
              "• **Advantages:** Eliminates single-partition CPU, disk, and consumer-thread bottlenecks without changing cluster size.\n" +
              "• **Limitations & Pitfalls:** Salting splits per-key strict ordering across `N` sub-streams—only salt on a finer sub-key (such as `tenantId + \"#\" + orderId`) if you still need ordering per entity.",
            followUpQuestions: [
              {
                question: "How does Kafka's Sticky Partitioner work when keys are null?",
                answer: "Before Kafka 2.4, null-key records rotated round-robin per message, creating tiny batches with poor compression. Modern Kafka's Sticky Partitioner sends records to one partition until `batch.size` or `linger.ms` is reached, then switches partitions for the next batch."
              },
              {
                question: "Can you rebalance partitions across brokers if one broker's disk is filling up due to a hot partition?",
                answer: "Yes. Use `kafka-reassign-partitions.sh` (or LinkedIn Cruise Control for automated balancing) to move partition replicas onto brokers with more free disk and CPU headroom."
              }
            ],
            usedInProduction:
              "Twitter (X) uses hot-key spreading for celebrity viral tweets, and multi-tenant SaaS platforms like Shopify isolate or salt mega-merchant keys during flash sales.",
            importantTakeaways: [
              "Default `murmur2(key) % numPartitions` hashing concentrates all events for a single key on one partition.",
              "Salt by a finer sub-key (`tenantId#orderId`) when you need both parallelism and entity-level ordering.",
              "Use `key = null` when ordering isn't required so Kafka's Sticky Partitioner balances batches evenly."
            ],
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
            quickAnswer:
              "Start by describing the consumer group to find which partitions and pods are lagging, then check consumer JVM GC pauses, downstream database or API latency, thread dumps for blocked threads, and broker disk or network metrics.",
            mentalModel:
              "Diagnosing Kafka lag is like investigating a highway backup: first check traffic cameras (`kafka-consumer-groups.sh`) to find the exact mile marker, then check whether the toll operator stalled (GC pause), the exit ramp is jammed (slow database), or cars collided inside the tunnel (thread lock).",
            whatItIs:
              "A 5-step production troubleshooting runbook:\n\n" +
              "1. **Verify Lag and Partition Assignment**:\n" +
              "   • Run `kafka-consumer-groups.sh --bootstrap-server <broker> --describe --group <group-id>`.\n" +
              "   • Check whether `CONSUMER-ID` is empty (stuck rebalance or crashed pod) or whether lag sits on one partition (hot key / hung pod) versus all partitions.\n\n" +
              "2. **Check Consumer JVM Health & Rebalance Loops**:\n" +
              "   • Inspect logs for `CommitFailedException` or repeated `Revoking previously assigned partitions`—classic signs that processing took longer than `max.poll.interval.ms`.\n" +
              "   • Run `jstat -gcutil <pid> 1000` or check GC dashboards for long Stop-The-World pauses.\n\n" +
              "3. **Inspect Downstream Dependencies (Most Common Root Cause)**:\n" +
              "   • In most production incidents, Kafka itself is healthy while Postgres, Redis, or an external HTTP API is slow.\n" +
              "   • Check DB connection pool saturation (HikariCP active vs max) and slow query logs—a 500ms SQL lock limits one thread to 2 messages/second.\n\n" +
              "4. **Capture Thread Dumps & Broker Health**:\n" +
              "   • Run `jstack <pid>` to spot consumer threads stuck in `BLOCKED` (lock contention) or `TIMED_WAITING` (missing HTTP socket timeouts).\n" +
              "   • Check broker disk I/O, CPU, and under-replicated partitions (`UnderReplicatedPartitions > 0`).\n\n" +
              "5. **Mitigate Safely**:\n" +
              "   • Scale consumer replicas up to the partition count, switch to batched DB writes, or lower `max.poll.records` to stop rebalance storms.",
            whyItExists:
              "Without a structured triage order, engineers waste critical incident minutes tuning Kafka broker settings when the real bottleneck is a missing database index, exhausted connection pool, or undersized HTTP timeout in the consumer.",
            codeDemo: {
              language: "java",
              code: "// Production Troubleshooting Script / CLI Reference:\n\n// 1. Describe Consumer Group Lag:\n// kafka-consumer-groups.sh --bootstrap-server kafka:9092 \\\n//     --group payment-processors --describe\n\n// Output analysis:\n// TOPIC        PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG    CONSUMER-ID\n// payments     0          10450           10450           0      consumer-1-pod-a\n// payments     1          8200            14200           6000   consumer-2-pod-b (LAGGING!)\n// payments     2          12000           12000           0      consumer-3-pod-c\n\n// 2. Identify thread blocking on pod-b:\n// jstack <pid> | grep -A 10 \"kafka-coordinator-heartbeat-thread\"",
              explanation: "Pinpoints the exact lagging partition (`payments-1`) and maps it to `consumer-2-pod-b` so you know which pod to inspect with `jstack` and GC metrics."
            },
            tradeoffs:
              "• **Advantages:** Isolating the exact partition and pod lets you fix slow downstream calls or thread blocks without unnecessary cluster restarts.\n" +
              "• **Limitations & Pitfalls:** Skipping ahead with `--reset-offsets --to-latest` clears lag instantly, but permanently discards every unread message in the backlog—only use it for non-critical telemetry with explicit approval.",
            followUpQuestions: [
              {
                question: "How can you reset a consumer group's offset in production?",
                answer: "Stop all consumer instances in the group first, then run `kafka-consumer-groups.sh --bootstrap-server <broker> --group <group-id> --topic <topic> --reset-offsets --to-latest --execute` (or `--to-offset`, `--to-earliest`, or `--by-duration P1D`). Always test with `--dry-run` before `--execute`."
              },
              {
                question: "What is the role of Burrow in Kafka monitoring?",
                answer: "Burrow evaluates consumer lag as a trend status (`OK`, `WARN`, `STOP`, `ERROR`) rather than just a raw offset count, reducing false alarms during brief, normal traffic bursts where consumers are still making steady progress."
              }
            ],
            usedInProduction:
              "SRE teams in FinTech and ad-tech pair `kafka-consumer-groups.sh` with Prometheus/Grafana lag dashboards, HikariCP pool alerts, and Burrow status checks during high-volume events.",
            importantTakeaways: [
              "Always map lag to specific partitions and `CONSUMER-ID`s before touching Kafka configs.",
              "Slow downstream databases and missing HTTP socket timeouts cause most production consumer lag.",
              "Never run `--reset-offsets --to-latest` unless dropping the backlog is explicitly acceptable."
            ],
            relatedTopics: ["HikariCP Pool Starvation", "kafka-consumer-groups CLI", "Offset Reset Commands", "Burrow"]
          }
        }
      ]
    }
  ]
};

