import { Question } from "@/types";

export const kafkaExpandedPart2: Question[] = [
  {
    id: "kf-exp-1",
    question: "How does Kafka **Log Compaction (`cleanup.policy=compact`)** work with **Tombstone Records**, and when should you combine `compact,delete`?",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Normal `delete` retention drops entire old `.log` segments once `retention.ms` (default 7 days) expires. **Log Compaction (`cleanup.policy=compact`)** runs a background Cleaner Thread ensuring Kafka retains at least the **latest known value for every unique Record Key forever**—turning a Kafka topic into a replayable durable Key-Value table (`__consumer_offsets`, `user-profiles`, `KTable` state!). To actually remove a deleted entity permanently from a compacted topic, producers publish a **Tombstone Record (`key, value=null`)**, which survives for `delete.retention.ms` (default 24h) so consumers observe deletion before the Cleaner strips the key completely.",
      whyItExists:
        "Explains how `__consumer_offsets`, Kafka Connect configs, and stateful microservices reconstruct full local snapshots from Kafka cleanly without infinite disk growth.",
      whatItIs:
        "Key-based deduplication background cleaner over closed log segments plus tombstone deletion windows.",
      mentalModel:
        "`delete` retention shreds every old newspaper after 7 days. `compact` retention keeps ONLY the most recent edition of every customer's profile page in the binder indefinitely—unless you file a blank page (`Tombstone value=null`) erasing that customer after 24 hours.",
      codeDemo: {
        language: "text",
        code: `# Create compacted + time-bounded changelog topic cleanly:
kafka-topics.sh --create --topic user-state-changelog \\
  --partitions 12 --replication-factor 3 \\
  --config cleanup.policy=compact \\
  --config min.cleanable.dirty.ratio=0.3 \\
  --config delete.retention.ms=86400000

# Tombstone deletion from Java producer:
# producer.send(new ProducerRecord<>("user-state-changelog", "user_42", null));`,
        explanation:
          "Compaction NEVER modifies the active head `.log` segment receiving live writes—only closed older segments get rewritten by the Cleaner thread."
      },
      tradeoffs:
        "Note that sending null-key messages to a `compact` topic crashes broker validation! Also combining `cleanup.policy=compact,delete` keeps latest keys up to `retention.ms` while still auto-pruning inactive records older than e.g. 90 days.",
      usedInProduction:
        "Kafka internal `__consumer_offsets`, Kafka Streams RocksDB changelogs, and user-profile state distribution across microservices.",
      importantTakeaways: [
        "Every record in a `cleanup.policy=compact` topic MUST have a non-null **Key**.",
        "Delete keys using **Tombstones (`value = null`)** and allow consumers `delete.retention.ms` (24h default) to observe the delete!"
      ],
      followUpQuestions: [
        {
          question: "Does a newly restarted consumer reading a compacted topic still temporarily see multiple older values for the same key?",
          answer: "Yes—records sitting inside the active head segment or uncompacted tail haven't been compacted yet, so consumers replay chronologically and apply the last value idempotently!"
        },
        {
          question: "What causes Log Cleaner threads to crash and fill up broker disks silently?",
          answer: "Sending oversized keys or unkeyed records (`null` key) to compacted topics stalls the cleaner thread unless broker monitoring alerts on `kafka-log-cleaner` thread death!"
        }
      ],
      relatedTopics: [
        { title: "Log Segments & Zero-Copy sendfile()", id: "kf-phase2-1" },
        { title: "KStream vs KTable (RocksDB)", id: "kf-phase2-8" }
      ]
    }
  },
  {
    id: "kf-exp-2",
    question: "Compare Kafka **Partitioning Strategies**: Keyed `murmur2` Hash vs Null-Key **StickyPartitioner** vs Custom Partitioners (and handling **Hot Partitions**).",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "If `record.key() != null`, Kafka's default partitioner hashes **`Utils.toPositive(Utils.murmur2(keyBytes)) % numPartitions`**—guaranteeing all events sharing `orderId` hit the same partition in strict chronological order. If `record.key() == null`, modern Kafka uses the **Adaptive StickyPartitioner** (accumulating messages onto ONE sticky partition until `batch.size` fills or `linger.ms` fires, rather than old Round-Robin's wasteful 1-message micro-batches!). When one viral customer (`tenant=mega`) causes a **Hot Partition**, apply **Key Salting (`mega#0..#3`)** if strict global ordering across all `mega` events isn't needed—or isolate VIP tenants onto dedicated topics.",
      whyItExists:
        "Directly links producer partitioning math to Partition Skew consumer lag and throughput batching efficiency.",
      whatItIs:
        "Deterministic key routing (`murmur2`), batch-friendly null-key stickiness, and hot-partition skew remediation.",
      mentalModel:
        "Old Round-Robin dealt 1 card to each of 12 tables endlessly (sending 12 half-empty trucks!). StickyPartitioner fills Table #1's entire box before switching cleanly to Table #2!",
      codeDemo: {
        language: "java",
        code: `// Custom Partitioner Isolating VIP Tenants onto Dedicated Partitions [0..1]
public class TenantTierPartitioner implements Partitioner {
    @Override
    public int partition(String topic, Object key, byte[] keyBytes, Object val, byte[] valBytes, Cluster cluster) {
        int total = cluster.partitionCountForTopic(topic);
        String k = String.valueOf(key);
        if (k.startsWith("VIP:")) return Math.abs(k.hashCode()) % 2; // Dedicated fast lanes 0,1!
        return 2 + (Math.abs(k.hashCode()) % Math.max(1, total - 2)); // Shared lanes 2..N
    }
    @Override public void close() {}
    @Override public void configure(Map<String, ?> configs) {}
}`,
        explanation:
          "Never use Java's `String.hashCode()` across heterogeneous languages (Python/Go clients compute different hashes!)—standardize on `murmur2` cross-language if non-JVM producers publish to the same keyed topic."
      },
      tradeoffs:
        "Adding more partitions (`6 -> 24`) increases parallelism ceiling, yet shrinks per-partition batch sizes, increases KRaft metadata & open `.log` file handles, and alters `murmur2(key) % N` mappings!",
      usedInProduction:
        "Multi-tenant SaaS event buses isolate noisy enterprise customers (`TenantPartitioner`) and salt high-throughput IoT keys (`deviceId#bucket`).",
      importantTakeaways: [
        "Null-key Kafka producers automatically use **Sticky Partitioning** since Kafka 2.4+ (`3x+` lower CPU/latency!).",
        "Always check **Partition Skew** (`consumer lag concentrated on 1 partition out of 12`) whenever keying by `tenantId` or `countryCode`!"
      ],
      followUpQuestions: [
        {
          question: "Why does increasing partitions on an existing topic break relative ordering for keyed messages?",
          answer: "`hash(key) % 6` vs `hash(key) % 12` routes the same `user_42` key to a different partition—new V2 updates might be consumed concurrently BEFORE old V1 messages still sitting in the original partition!"
        },
        {
          question: "How many partitions should you pick when creating a new Kafka topic?",
          answer: "Estimate `max(TargetThroughput / SinglePartitionConsumerRate, ExpectedMaxParallelConsumerPods)`—typically 6–24 partitions for medium microservices (avoid 1,000 tiny idle partitions per service!)."
        }
      ],
      relatedTopics: [
        { title: "Producer RecordAccumulator & linger.ms", id: "kf-phase2-3" },
        { title: "Consumer Lag & Partition Skew", id: "kf-ops-1" }
      ]
    }
  },
  {
    id: "kf-exp-3",
    question: "Explain Kafka **High Watermark (HW)**, **Log End Offset (LEO)**, **Leader Epoch Truncation**, and Follower Catch-Up internals.",
    difficulty: "Hard",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "**LEO (Log End Offset)** is the next offset to be written on a replica's local log (`Leader LEO = 105`, lagging `Follower LEO = 102`). **HW (High Watermark)** is the minimum LEO across ALL **ISR replicas** (`HW = 102`)—Kafka strictly forbids Consumers from reading past `HW` so consumers NEVER observe uncommitted messages that could vanish during a sudden Leader crash! Modern Kafka replaces naive HW truncation with **Leader Epoch checkpoints** (preventing silent divergence if old Leader and Follower restart in rapid succession).",
      whyItExists:
        "Senior distributed systems probe understanding *why* consumers don't see `acks=all` messages until followers fetch AND report back cleanly.",
      whatItIs:
        "Distributed log replication cursor mechanics (`LEO` vs `HW` vs `LeaderEpoch`).",
      mentalModel:
        "`LEO` is how far each typist (`Leader`, `Follower 1`, `Follower 2`) has typed on their sheet. **`High Watermark (HW)`** is the last sentence that ALL ISR typists have safely typed—readers only see up to `HW`!",
      codeDemo: {
        language: "text",
        code: `# Partition Replication State Example (RF = 3, ISR = {B1, B2, B3}):
# B1 (Leader):   offsets [0..104] -> LEO = 105
# B2 (Follower): offsets [0..103] -> LEO = 104
# B3 (Follower): offsets [0..101] -> LEO = 102
# High Watermark (HW) = min(105, 104, 102) = 102!
# Consumer poll() ONLY receives offsets [0..101] until B3 fetches 102..104 cleanly!`,
        explanation:
          "Because Followers must pull AND advance HW across a second fetch round-trip, a completely healthy synchronous replication adds 1 extra follower fetch cycle (`~2–5ms`) before consumers see the newly committed event."
      },
      tradeoffs:
        "Setting `replica.fetch.max.bytes` smaller than `message.max.bytes` causes Followers to freeze catching up cleanly (`stuck out of ISR!`)—always verify Follower fetch limits exceed topic max message size.",
      usedInProduction:
        "Apache Kafka replication engine + **KIP-392 Fetch From Closest Replica** (consumers read from same-AZ ISR follower instead of cross-AZ Leader, cutting AWS cross-AZ data transfer bills 66%!).",
      importantTakeaways: [
        "**`LEO`** = local write tip; **`High Watermark (HW)`** = lowest LEO across ISR (consumer visibility boundary).",
        "Kafka 2.4+ supports **Follower Fetching (`client.rack`)** so consumers in `us-east-1b` read from the local `1b` replica saving huge cross-AZ egress costs!"
      ],
      followUpQuestions: [
        {
          question: "How does **KIP-392 Follower Fetching** work without violating `High Watermark` safety?",
          answer: "Followers stay updated with `HW` propagated continuously by the Leader, so local-AZ replicas know safely which offsets are committed (`< HW`) and serve read-heavy consumers locally!"
        },
        {
          question: "Why did legacy pre-KIP-101 High Watermark truncation risk data loss on simultaneous broker restarts?",
          answer: "If Leader wrote offset 2 and Follower pulled offset 2 *before* receiving the HW bump, then Follower crashed and rebooted first as Leader, it truncated back to old `HW = 1`—**Leader Epoch** compares exact `(epoch, endOffset)` fences to keep committed records intact!"
        }
      ],
      relatedTopics: [
        { title: "ISR Durability & acks=all", id: "kf-phase2-5" },
        { title: "ZooKeeper vs KRaft Quorum", id: "kf-phase2-2" }
      ]
    }
  },
  {
    id: "kf-exp-4",
    question: "Explain **`__consumer_offsets`**, **`auto.offset.reset` (`earliest` vs `latest`)**, and **`commitSync()` vs `commitAsync()` vs Shutdown Cleanup**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Kafka persists each Consumer Group's progress into a compacted 50-partition internal topic named **`__consumer_offsets`** (`key = (group, topic, partition) -> committedOffset`). Always disable `enable.auto.commit=false` in critical services (otherwise background timer commits offsets every 5s *before* downstream processing finishes -> **message loss on crash!**). Commit with **`commitAsync()` inside normal loops** (non-blocking high throughput) followed by **`commitSync()` inside `finally`** on graceful shutdown so the final offset never drops before exit!",
      whyItExists:
        "Explains why `enable.auto.commit=true` silently skips events on crashes and why `commitAsync()` alone risks dropping final shutdown offsets.",
      whatItIs:
        "Offset persistence internals, initial-offset bootstrap flags, and hybrid `Async + Sync-on-Shutdown` commit pattern.",
      mentalModel:
        "`auto.commit=true` stamps your homework sheet `'COMPLETED'` on a blind 5-second kitchen timer—even if you crash halfway through problem #3! Combining `commitAsync()` in the loop + `commitSync()` in `finally` keeps speed high and shutdown losses zero.",
      codeDemo: {
        language: "java",
        code: `try {
    while (running) {
        var records = consumer.poll(Duration.ofMillis(200));
        processAllIdempotently(records);
        // Non-blocking fast commit during normal traffic:
        consumer.commitAsync((offsets, ex) -> {
            if (ex != null) log.warn("Async offset commit failed (next batch covers it)", ex);
        });
    }
} finally {
    try {
        consumer.commitSync(); // Blocking final safeguard before closing pod!
    } finally {
        consumer.close();
    }
}`,
        explanation:
          "Never retry a failed `commitAsync()` blindly out-of-order—if async commit #1 failed temporarily while async commit #2 succeeded, retrying #1 would roll the committed offset **backward**!"
      },
      tradeoffs:
        "Remember `offsets.retention.minutes` (default **7 days** in modern Kafka): if a quiet Consumer Group goes offline or receives 0 events for >7 days, its committed offsets expire and vanish—and next restart falls back to `auto.offset.reset` (`latest` skips everything, `earliest` replays 7 days!).",
      usedInProduction:
        "Every Spring Kafka `AckMode.MANUAL_IMMEDIATE` / `BATCH` listener and custom JVM/Go consumer loop.",
      importantTakeaways: [
        "Combine **`commitAsync()`** during live polling with **`commitSync()` inside `finally`** + `RebalanceListener.onPartitionsRevoked`!",
        "Check `offsets.retention.minutes` for low-traffic topics so inactive groups don't lose committed offsets!"
      ],
      followUpQuestions: [
        {
          question: "Why should `ConsumerRebalanceListener.onPartitionsRevoked()` run `commitSync()` cleanly?",
          answer: "Right before a partition moves away from this Pod during scaling, committing processed offsets synchronously prevents the incoming new Pod from re-consuming the entire last batch!"
        },
        {
          question: "How do you manually rewind a Consumer Group back to a specific timestamp after fixing a bug?",
          answer: "Stop all group consumers cleanly, then run `kafka-consumer-groups.sh --group billing --topic orders --reset-offsets --to-datetime 2026-12-07T10:00:00.000 --execute` (uses `.timeindex`!)."
        }
      ],
      relatedTopics: [
        { title: "Consumer Groups & Rebalancing", id: "kf-phase2-4" },
        { title: "Handling Duplicate Messages", id: "kf-rel-1" }
      ]
    }
  },
  {
    id: "kf-exp-5",
    question: "Explain Kafka Security Architecture: **TLS Encryption in Transit**, **SASL (`PLAIN`/`SCRAM`/`OAUTHBEARER`)**, and **ACLs**.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Securing multi-tenant Kafka spans 3 layers: **(1) Encryption in Transit (`SSL / TLS 1.3`)**: protects payloads between Clients <-> Brokers and inter-broker replication (remember TLS disables pure `sendfile` zero-copy!); **(2) Authentication (`SASL` or **mTLS client certificates**)**: `SASL/SCRAM-SHA-512` (salted challenge-response), `SASL/OAUTHBEARER` (JWT/OIDC tokens / AWS IAM MSK Auth), or **mTLS** (`principal = CN=service-a`); **(3) Authorization (`ACLs`)**: topic/group-level permissions restricting `Read`/`Write`/`Create` per service principal so Payment Service cannot read HR topics or forge Billing events!",
      whyItExists:
        "Production clusters run strictly authenticated multi-team meshes—default plaintext port `9092` allows ANY pod inside the VPC to read PII topics or delete topics!",
      whatItIs:
        "Transport encryption, identity authentication protocols, and least-privilege resource ACL enforcement on Kafka Brokers.",
      mentalModel:
        "`TLS` locks the envelope against eavesdroppers; `SASL/mTLS` checks your passport (`who are you?`); `ACLs` check your clearance badge (`can Billing-Svc READ payments and WRITE refunds?`).",
      codeDemo: {
        language: "text",
        code: `# Least-Privilege Kafka Topic & Group ACLs Example:
kafka-acls.sh --bootstrap-server broker:9093 \\
  --add --allow-principal User:checkout-svc \\
  --operation Write --operation Describe --topic orders.events

# Grant Consumer read + group permission ONLY for its own consumer group:
kafka-acls.sh --bootstrap-server broker:9093 \\
  --add --allow-principal User:billing-svc \\
  --operation Read --topic orders.events --group billing-group`,
        explanation:
          "Always disable `auto.create.topics.enable=false` and `allow.everyone.if.no.acl.found=false` in production so unconfigured services fail closed rather than defaulting open!"
      },
      tradeoffs:
        "SASL/SCRAM stores salted credentials cleanly in KRaft metadata allowing live credential rotation; mTLS + AWS IAM (`OAUTHBEARER`) eliminates long-lived passwords entirely via automated Vault/cert-manager/STS rotation.",
      usedInProduction:
        "Confluent Cloud (`SASL_SSL`), Amazon MSK (`AWS_MSK_IAM`), and Zero-Trust Kubernetes clusters (`Strimzi` mTLS certs per microservice).",
      importantTakeaways: [
        "Set `allow.everyone.if.no.acl.found=false` and `auto.create.topics.enable=false` in production.",
        "Restrict `Group` ACLs per microservice so rogue apps can't hijack another team's `group.id` and steal partitions!"
      ],
      followUpQuestions: [
        {
          question: "Why disable `auto.create.topics.enable=true` in production clusters?",
          answer: "A single typo in a topic name (`order.evnts`) silently creates an unpartitioned single-replica topic (`RF=1`!) with default retention—losing data or breaking ACL policies silently."
        },
        {
          question: "Can Kafka encrypt messages **At Rest** beyond disk volume encryption?",
          answer: "Brokers rely on cloud disk/EBS KMS encryption (`storage-level`); for true **End-to-End Field-Level Encryption** where not even Kafka admins read PII (`SSN`/`Card`), encrypt fields client-side using Envelope KMS keys before publishing!"
        }
      ],
      relatedTopics: [
        { title: "Kafka Core & KRaft Quorum", id: "kf-phase2-2" },
        { title: "API Security, mTLS & KMS Envelope Encryption", id: "sd-sec-rel-1" }
      ]
    }
  }
];
