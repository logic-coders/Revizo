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
        "Log Compaction (`cleanup.policy=compact`) keeps at least the latest value for every unique message key forever instead of deleting segments after 7 days. To permanently delete a key, publish a Tombstone record (`value=null`), which stays visible for `delete.retention.ms` before the cleaner removes it.",
      whyItExists:
        "Time-based deletion (`delete`) eventually erases old state, making it impossible to rebuild a user profile table or consumer offset map from scratch after a service restart; keeping every historical update forever would fill up broker disks.",
      whatItIs:
        "How Log Compaction deduplicates keys on disk and handles deletions:\n\n" +
        "1. **How Compaction Works on Closed Segments**:\n" +
        "   • Normal `delete` retention drops entire `.log` files older than `retention.ms` (7 days by default).\n" +
        "   • With `cleanup.policy=compact`, a background **Log Cleaner** thread reads closed older segments (never the active segment receiving live writes) and keeps only the newest record for each key.\n" +
        "   • For example, if `user_42` receives updates `v1`, `v2`, and `v3` over a month, compaction rewrites the closed segments to store only `v3`.\n\n" +
        "2. **Deleting Keys With Tombstones (`value = null`)**:\n" +
        "   • Because Kafka logs are append-only, you cannot erase a key in place—instead, publish a record with `key=\"user_42\"` and `value=null` (a **Tombstone**).\n" +
        "   • The cleaner preserves that tombstone for `delete.retention.ms` (default 24 hours) so offline consumers still observe the deletion before the key is stripped completely.\n\n" +
        "3. **When to Combine `cleanup.policy=compact,delete`**:\n" +
        "   • Use `compact,delete` when you want only the latest value per key *plus* an upper age limit (say 90 days) so abandoned accounts or idle sessions still expire automatically.",
      mentalModel:
        "`delete` retention shreds every newspaper after 7 days. `compact` retention keeps a binder holding only the latest edition of each customer's profile page forever—unless you insert a blank removal slip (`value=null`) that stays for 24 hours so everyone sees the customer left.",
      internalWorking:
        "1. The Log Cleaner monitors the dirty ratio (`dirty bytes / total bytes`); once it crosses `min.cleanable.dirty.ratio` (default 0.5, or tuned to 0.3), compaction runs.\n" +
        "2. It builds an in-memory hash map (`OffsetMap`) mapping each key's hash to its highest offset in the dirty tail.\n" +
        "3. It copies closed segments forward, dropping older offsets for any key whose hash points to a newer offset.\n" +
        "4. Records inside the active head segment are never compacted until the segment rolls.",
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
          "Configures compaction to run once 30% of the log is dirty and retains tombstones for 24 hours (`86400000ms`). Compaction only rewrites closed segments, leaving the active write segment untouched."
      },
      tradeoffs:
        "• **Advantages:** Turns a Kafka topic into a durable, replayable key-value changelog (`__consumer_offsets`, `KTable` state) without unbounded disk growth.\n" +
        "• **Limitations & Pitfalls:** Every record in a compacted topic must have a non-null key (null keys crash the cleaner thread), and consumers reading from offset `0` may temporarily see multiple versions of a key from the uncompacted tail before seeing the latest one.",
      usedInProduction:
        "Kafka's internal `__consumer_offsets` topic, Kafka Streams RocksDB changelogs, Kafka Connect config topics, and microservice reference-data snapshots all rely on `cleanup.policy=compact`.",
      importantTakeaways: [
        "Every message sent to a `cleanup.policy=compact` topic must carry a non-null key.",
        "Delete entries with tombstones (`value=null`) and ensure consumers reconnect within `delete.retention.ms` (24h default) to see deletes.",
        "Use `compact,delete` to keep only the latest value per key while still auto-pruning inactive keys past `retention.ms`."
      ],
      followUpQuestions: [
        {
          question: "Does a newly restarted consumer reading a compacted topic still temporarily see multiple older values for the same key?",
          answer: "Yes. Records in the active segment or uncompacted tail haven't been cleaned yet, so a consumer reading from the beginning receives updates chronologically and applies the last value idempotently."
        },
        {
          question: "What causes Log Cleaner threads to crash and fill up broker disks silently?",
          answer: "Publishing unkeyed records (`key=null`) or oversized records to a compacted topic, or running out of cleaner dedupe buffer memory, can halt the cleaner thread—always alert on Log Cleaner thread health and uncleanable partitions."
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
        "Keyed records route deterministically via `murmur2(key) % numPartitions` to keep per-key order, while null-key records use the Sticky Partitioner to fill full batches on one partition before rotating. Fix hot-partition skew with key salting (`tenant#0..3`) or custom partitioners.",
      whyItExists:
        "Poor partition routing either scatters unkeyed events into tiny inefficient 1-message batches or funnels a mega-tenant's entire traffic onto one overloaded partition while the rest of the cluster sits idle.",
      whatItIs:
        "How Kafka chooses a partition for each record and how to handle skew:\n\n" +
        "1. **Keyed Records (`murmur2(key) % numPartitions`)**:\n" +
        "   • When you pass a key (such as `orderId`), Kafka hashes the key bytes with `murmur2` modulo `numPartitions`.\n" +
        "   • Every update for `order_101` lands in the exact same partition in strict chronological order.\n\n" +
        "2. **Null-Key Records (`StickyPartitioner`)**:\n" +
        "   • Older Kafka rotated null-key records round-robin one message at a time, producing tiny batches and weak compression.\n" +
        "   • Since Kafka 2.4+, the **Sticky Partitioner** sends null-key records to a single partition until the batch fills (`batch.size`) or `linger.ms` expires, then picks a new partition—boosting throughput and compression.\n\n" +
        "3. **Custom Partitioners & Hot-Partition Fixes**:\n" +
        "   • If one VIP customer (`TENANT-AMAZON`) generates 60% of topic traffic, hashing by `tenantId` overloads one partition.\n" +
        "   • Fix this with **Key Salting** (`TENANT-AMAZON#0..3` when global tenant order isn't needed), by keying on a finer entity (`tenantId:orderId`), or by writing a custom `Partitioner` that gives VIP keys dedicated lanes.",
      mentalModel:
        "Old round-robin dealt 1 card to each of 12 tables endlessly, dispatching 12 nearly empty delivery trucks. StickyPartitioner fills Table 1's entire shipping box before switching cleanly to Table 2.",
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
          "Routes `VIP:` keys to partitions `0–1` and standard keys across `2..N`. Note: avoid Java's `String.hashCode()` if Python or Go producers also write to the same keyed topic—use `murmur2` consistently across languages."
      },
      tradeoffs:
        "• **Advantages:** Keyed hashing preserves entity ordering, StickyPartitioner maximizes batch compression, and custom partitioners isolate noisy tenants.\n" +
        "• **Limitations & Pitfalls:** Increasing partition counts later (`6 -> 24`) changes `murmur2(key) % N` (temporarily scrambling per-key routing) and adds broker metadata and open file overhead.",
      usedInProduction:
        "Multi-tenant SaaS platforms use custom `TenantPartitioner` classes to isolate noisy enterprise accounts, and IoT pipelines salt heavy keys (`deviceId#bucket`) across partitions.",
      importantTakeaways: [
        "Null-key producers automatically use the Sticky Partitioner in Kafka 2.4+ for much better batching and lower CPU.",
        "Always check for hot-partition skew whenever you key by coarse attributes like `tenantId` or `countryCode`.",
        "Use the same hash algorithm (`murmur2`) across polyglot producers if they share a keyed topic."
      ],
      followUpQuestions: [
        {
          question: "Why does increasing partitions on an existing topic break relative ordering for keyed messages?",
          answer: "Changing `numPartitions` from 6 to 12 changes `hash(key) % N`, so new events for `user_42` route to a new partition and can be processed concurrently before older events still sitting in the original partition."
        },
        {
          question: "How many partitions should you pick when creating a new Kafka topic?",
          answer: "Start with `max(targetThroughput / singlePartitionRate, maxExpectedConsumerPods)`—typically 6–24 partitions for medium microservices, avoiding hundreds of tiny idle partitions."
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
        "Log End Offset (LEO) is the next offset to be written on a replica, while High Watermark (HW) is the lowest LEO across all In-Sync Replicas (ISR). Consumers can only read up to HW so they never see uncommitted records, and Leader Epoch checkpoints keep logs consistent across crashes.",
      whyItExists:
        "If consumers could read a leader's latest offset before followers replicated it, a sudden leader crash would make already-consumed events vanish from history. Naive watermark truncation also risked data loss during simultaneous broker restarts.",
      whatItIs:
        "How Kafka tracks replication progress and prevents log divergence:\n\n" +
        "1. **Log End Offset (`LEO`) vs High Watermark (`HW`)**:\n" +
        "   • Every replica (Leader and each Follower) maintains its own **LEO**, which is `last_written_offset + 1`.\n" +
        "   • Suppose Broker 1 (Leader) has offsets `0..104` (`LEO=105`), Broker 2 has `0..103` (`LEO=104`), and Broker 3 has `0..101` (`LEO=102`).\n" +
        "   • The **High Watermark** is the minimum LEO across all ISR members: `min(105, 104, 102) = 102`.\n" +
        "   • Consumers can only read offsets `0..101` (`< HW`) until Broker 3 catches up and the Leader propagates the new HW.\n\n" +
        "2. **Two-Round Replication Visibility**:\n" +
        "   • Follower pulls offsets `102..104` on Fetch #1, and reports its new LEO (`105`) on Fetch #2.\n" +
        "   • Only after Fetch #2 does the Leader raise `HW` to `105` and inform followers so consumers can read `102..104`.\n\n" +
        "3. **Leader Epoch Truncation (Preventing Divergence)**:\n" +
        "   • In old Kafka, if a follower restarted before receiving the latest HW bump, it truncated blindly back to its stale local HW, risking lost writes or diverging logs.\n" +
        "   • Modern Kafka stores `(leaderEpoch, startOffset)` pairs in a `leader-epoch-checkpoint` file so followers query the exact epoch boundary from the new leader before truncating only truly uncommitted records.",
      mentalModel:
        "`LEO` is the last line each typist (Leader and Followers) has typed on their page. The **High Watermark** is the last sentence that *every* ISR typist has finished copying—readers are only handed pages up to that line.",
      internalWorking:
        "1. Leader appends records locally -> Leader `LEO` advances.\n" +
        "2. Followers issue `FetchRequest(fetchOffset=followerLEO)` continuously -> Leader updates each follower's tracked `LEO` and recomputes `HW = min(ISR LEOs)`.\n" +
        "3. Leader includes the updated `HW` in the next `FetchResponse` to followers.\n" +
        "4. On leader change, a returning follower sends `OffsetsForLeaderEpoch` to the new leader to truncate only offsets beyond the agreed epoch boundary.",
      codeDemo: {
        language: "text",
        code: `# Partition Replication State Example (RF = 3, ISR = {B1, B2, B3}):
# B1 (Leader):   offsets [0..104] -> LEO = 105
# B2 (Follower): offsets [0..103] -> LEO = 104
# B3 (Follower): offsets [0..101] -> LEO = 102
# High Watermark (HW) = min(105, 104, 102) = 102!
# Consumer poll() ONLY receives offsets [0..101] until B3 fetches 102..104 cleanly!`,
        explanation:
          "Even though offsets `102–104` are on the Leader and Follower B2, consumers stay blocked at `101` until B3 fetches them and reports back on its next fetch cycle (typically `2–5ms`)."
      },
      tradeoffs:
        "• **Advantages:** Guarantees consumers never read dirty leader-only writes and prevents log divergence across rapid broker failovers.\n" +
        "• **Limitations & Pitfalls:** Two-step HW propagation adds one extra follower fetch round-trip before new records become visible to consumers; also, setting `replica.fetch.max.bytes` smaller than `message.max.bytes` prevents followers from fetching large records, stalling HW and dropping them out of the ISR.",
      usedInProduction:
        "Kafka's replication engine pairs HW/Leader Epoch tracking with **KIP-392 Follower Fetching (`client.rack`)**, letting consumers read committed records (`< HW`) from a same-AZ follower to cut cross-AZ AWS transfer costs by up to 66%.",
      importantTakeaways: [
        "`LEO` is a replica's local write tip; `High Watermark (HW)` is the minimum `LEO` across the ISR and caps what consumers can read.",
        "Leader Epoch checkpoints replaced naive HW truncation to prevent silent data loss on simultaneous broker restarts.",
        "Use `client.rack` (Follower Fetching) to read committed data from local-AZ replicas and reduce cross-AZ network fees."
      ],
      followUpQuestions: [
        {
          question: "How does **KIP-392 Follower Fetching** work without violating `High Watermark` safety?",
          answer: "The partition Leader continuously propagates the current `HW` to followers, so a follower in the same Availability Zone (`client.rack`) knows exactly which offsets are safely committed (`< HW`) and serves read-only consumers locally."
        },
        {
          question: "Why did legacy pre-KIP-101 High Watermark truncation risk data loss on simultaneous broker restarts?",
          answer: "If a follower pulled offset 2 before receiving the HW update from the leader, and both restarted with the follower elected first, the follower truncated back to its old `HW=1` and discarded offset 2. Leader Epoch checks compare exact `(epoch, endOffset)` boundaries so committed records stay intact."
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
        "Kafka stores consumer group offsets in a 50-partition compacted topic called `__consumer_offsets`. Disable `enable.auto.commit=false` so crashes don't skip unprocessed work, and combine fast `commitAsync()` inside your poll loop with a final `commitSync()` during graceful shutdown.",
      whyItExists:
        "With `enable.auto.commit=true`, a background timer commits offsets every 5 seconds regardless of whether your database write finished—meaning a crash right after that timer permanently skips unprocessed messages.",
      whatItIs:
        "How Kafka persists consumer progress and how to commit offsets safely:\n\n" +
        "1. **Where Offsets Live (`__consumer_offsets`)**:\n" +
        "   • Kafka stores each group's progress as `(group.id, topic, partition) -> committedOffset` inside the compacted internal `__consumer_offsets` topic.\n\n" +
        "2. **When `auto.offset.reset` (`earliest` vs `latest`) Applies**:\n" +
        "   • This setting only runs when Kafka has **no saved offset** for the group (brand-new group, or a quiet group whose offsets expired after `offsets.retention.minutes`, default 7 days).\n" +
        "   • An existing group with a valid committed offset always ignores `auto.offset.reset` and resumes from its saved offset.\n\n" +
        "3. **The Hybrid `commitAsync()` + `commitSync()` Pattern**:\n" +
        "   • Calling `commitSync()` after every batch pauses your loop waiting for a broker ACK, while calling `commitAsync()` keeps throughput high without blocking.\n" +
        "   • Because `commitAsync()` isn't guaranteed to finish before a pod exits, call `commitSync()` inside a `finally` block (and in `onPartitionsRevoked`) so the final offset always persists cleanly.",
      mentalModel:
        "`enable.auto.commit=true` stamps your checklist 'DONE' on a blind 5-second kitchen timer—even if you tripped halfway through task #3. Using `commitAsync()` while running and `commitSync()` in `finally` keeps full speed without losing your bookmark on shutdown.",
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
          "Uses non-blocking `commitAsync()` after each processed batch and guarantees a final blocking `commitSync()` before closing. Never blindly retry a failed `commitAsync()`—if batch #1 fails while batch #2 succeeds, retrying #1 would move the offset backward!"
      },
      tradeoffs:
        "• **Advantages:** Avoids both message loss from `auto.commit=true` and round-trip stalls from `commitSync()` on every single batch.\n" +
        "• **Limitations & Pitfalls:** For low-traffic topics that sit idle for more than `offsets.retention.minutes` (7 days default), committed offsets expire and disappear, causing the group to fall back to `auto.offset.reset` on its next poll.",
      usedInProduction:
        "Spring Kafka `AckMode.MANUAL_IMMEDIATE` / `BATCH` listeners and custom Go, Rust, and Java consumers pair manual post-DB commits with `ConsumerRebalanceListener.onPartitionsRevoked()`.",
      importantTakeaways: [
        "Set `enable.auto.commit=false` for any service that cannot afford silent message loss.",
        "Pair `commitAsync()` in the main poll loop with `commitSync()` in `finally` and `onPartitionsRevoked()`.",
        "Monitor `offsets.retention.minutes` on quiet topics so inactive consumer groups never lose their saved offsets."
      ],
      followUpQuestions: [
        {
          question: "Why should `ConsumerRebalanceListener.onPartitionsRevoked()` run `commitSync()` cleanly?",
          answer: "Right before a rebalance moves a partition to another pod, committing processed offsets synchronously prevents the new pod from re-consuming the entire last batch you already finished."
        },
        {
          question: "How do you manually rewind a Consumer Group back to a specific timestamp after fixing a bug?",
          answer: "Stop every consumer in the group, then run `kafka-consumer-groups.sh --group billing --topic orders --reset-offsets --to-datetime 2026-12-07T10:00:00.000 --execute`, which uses `.timeindex` files to seek to the right offsets."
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
        "Production Kafka security relies on three layers: TLS to encrypt traffic in transit, SASL or mTLS client certificates to authenticate services, and ACLs to enforce least-privilege read/write permissions per topic and consumer group.",
      whyItExists:
        "By default, plaintext port `9092` lets any pod inside the same network read sensitive PII topics, publish forged payment events, or delete topics—making multi-layer authentication and authorization essential in multi-team clusters.",
      whatItIs:
        "The three security layers in a production Kafka cluster:\n\n" +
        "1. **Encryption in Transit (`TLS 1.3 / SSL`)**:\n" +
        "   • Encrypts bytes between Producers/Consumers and Brokers, as well as inter-broker replication traffic.\n" +
        "   • Trade-off: TLS disables OS zero-copy `sendfile()` because the JVM must encrypt bytes in user space, increasing broker CPU usage slightly.\n\n" +
        "2. **Authentication (`SASL` or `mTLS`)**:\n" +
        "   • **`SASL/SCRAM-SHA-512`**: Salted challenge-response credentials stored in KRaft metadata so passwords can rotate without restarts (unlike `PLAIN`).\n" +
        "   • **`SASL/OAUTHBEARER`**: Uses short-lived JWT/OIDC tokens or cloud IAM roles (such as AWS MSK IAM Auth), avoiding static passwords.\n" +
        "   • **`mTLS`**: Both client and broker present X.509 certificates, and the client's certificate subject (`CN=billing-svc`) becomes its Kafka principal.\n\n" +
        "3. **Authorization (`ACLs` + Secure Broker Defaults)**:\n" +
        "   • Grant each service only what it needs—for example, `checkout-svc` gets `Write` on `orders.events`, while `billing-svc` gets `Read` on `orders.events` and `Read` on its own `billing-group`.\n" +
        "   • Always set `allow.everyone.if.no.acl.found=false` and `auto.create.topics.enable=false` so clusters fail closed.",
      mentalModel:
        "`TLS` seals the envelope so nobody on the wire can read it; `SASL` or `mTLS` checks your passport (`who are you?`); and `ACLs` check your clearance badge (`can billing-svc read orders.events under billing-group?`).",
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
          "Grants `checkout-svc` write-only access and `billing-svc` read access scoped to `billing-group`. Pair with `allow.everyone.if.no.acl.found=false` so unconfigured topics default to denied."
      },
      tradeoffs:
        "• **Advantages:** Isolates multi-team topics, prevents rogue consumers from hijacking another team's `group.id`, and satisfies compliance audits.\n" +
        "• **Limitations & Pitfalls:** TLS removes zero-copy `sendfile()` acceleration, and managing long-lived mTLS certificates without automation (like `cert-manager` or Vault) causes sudden outage expirations.",
      usedInProduction:
        "Confluent Cloud uses `SASL_SSL`, Amazon MSK clusters use `AWS_MSK_IAM` (`OAUTHBEARER`), and Kubernetes Strimzi operators issue automated short-lived mTLS certificates per service.",
      importantTakeaways: [
        "Set `allow.everyone.if.no.acl.found=false` and `auto.create.topics.enable=false` in production.",
        "Scope consumer ACLs to both the specific topic and the service's own `group.id`.",
        "Prefer `OAUTHBEARER` (IAM/OIDC) or automated mTLS over static `SASL/PLAIN` passwords."
      ],
      followUpQuestions: [
        {
          question: "Why disable `auto.create.topics.enable=true` in production clusters?",
          answer: "A single typo in a topic name (like `order.evnts`) silently creates a 1-partition, 1-replica topic with default retention, risking data loss and bypassing your intended ACL and replication policies."
        },
        {
          question: "Can Kafka encrypt messages **At Rest** beyond disk volume encryption?",
          answer: "Brokers rely on disk/EBS KMS encryption at the storage layer. If you need end-to-end field-level encryption where even Kafka admins cannot read PII (`SSN` or card numbers), encrypt sensitive fields client-side with envelope KMS keys before publishing."
        }
      ],
      relatedTopics: [
        { title: "Kafka Core & KRaft Quorum", id: "kf-phase2-2" },
        { title: "API Security, mTLS & KMS Envelope Encryption", id: "sd-sec-rel-1" }
      ]
    }
  }
];
