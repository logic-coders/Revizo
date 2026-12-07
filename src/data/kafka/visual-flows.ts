import { SystemFlowDiagram } from "@/types";

export const kafkaVisualFlows: Record<string, SystemFlowDiagram> = {
  "kf-phase2-3": {
    title: "KafkaProducer RecordAccumulator & Batch Sender Pipeline",
    subtitle: "How async send() batches records by Partition before writing over TCP",
    steps: [
      { step: 1, title: "producer.send(ProducerRecord)", desc: "Main app thread runs Serializer + Partitioner (murmur2 key hash or StickyPartitioner)", icon: "📤" },
      { step: 2, title: "RecordAccumulator Deque (Per Partition)", desc: "Appends record into bounded batch buffer (`batch.size` 16–64KB inside `buffer.memory`)", icon: "📦", highlight: true },
      { step: 3, title: "Background Sender Thread (linger.ms)", desc: "Flushes when batch full OR `linger.ms` timer expires; attaches PID + Sequence#", icon: "🚀" }
    ],
    branches: {
      condition: "Broker acks=all outcome across ISR",
      options: [
        { label: "ISR Replicated OK", color: "green", steps: [{ step: "ACK", title: "Callback Fires Success", desc: "Batch freed from RecordAccumulator immediately", icon: "✅" }] },
        { label: "Transient Error / Timeout", color: "amber", steps: [{ step: "RETRY", title: "Idempotent Retry (PID+Seq)", desc: "Broker deduplicates cleanly even across retries!", icon: "🔁" }] }
      ]
    }
  },
  "kf-phase2-6": {
    title: "Kafka Exactly-Once Semantics (EOS) Transaction Coordinator Flow",
    subtitle: "Atomic Consume -> Transform -> Produce across Kafka topics",
    steps: [
      { step: 1, title: "initTransactions() + beginTransaction()", desc: "Transaction Coordinator bumps Producer Epoch (fences stale zombies!)", icon: "🔐" },
      { step: 2, title: "Produce Output + sendOffsetsToTransaction()", desc: "Writes transformed records + __consumer_offsets updates under uncommitted state", icon: "📝", highlight: true },
      { step: 3, title: "2PC Coordinator Commit Markers", desc: "Writes COMMIT marker atomically across output partitions & offsets; read_committed consumers unblock", icon: "✅" }
    ]
  },
  "kf-phase2-9": {
    title: "Poison Pill Deserialization vs Non-Blocking Retry & DLQ Routing",
    subtitle: "Preventing 1 corrupt payload from halting an entire partition",
    steps: [
      { step: 1, title: "ErrorHandlingDeserializer Reads Record", desc: "Attempts JSON/Avro decode safely before invoking @KafkaListener", icon: "🔍" }
    ],
    branches: {
      condition: "Payload Decode & Processing Outcome",
      options: [
        { label: "Poison Deserialization Failure", color: "red", steps: [{ step: "DLT", title: "Immediate DLT Route", desc: "Zero retries — corrupt bytes go straight to `topic.DLT` so healthy traffic keeps flowing!", icon: "☣️" }] },
        { label: "Transient Downstream Error", color: "amber", steps: [{ step: "RETRY", title: "@RetryableTopic Staged Backoff", desc: "Moves to `retry-5s -> retry-10s -> DLT` without sleeping consumer poll thread", icon: "⏳" }] },
        { label: "Success", color: "green", steps: [{ step: "OK", title: "Commit Offset", desc: "Manual offset committed cleanly", icon: "✅" }] }
      ]
    }
  },
  "kf-exp-1": {
    title: "Kafka Log Compaction & Tombstone Deletion Lifecycle",
    subtitle: "Retaining latest state per key across closed .log segments",
    steps: [
      { step: 1, title: "Active Head Segment (Writes Append)", desc: "Never touched by Cleaner; accepts `[k1:v1, k2:v1, k1:v2, k1:null]`", icon: "📝" },
      { step: 2, title: "Segment Rolls -> Cleaner Thread Scans", desc: "Builds offset map keeping ONLY highest offset (`k1:null`, `k2:v1`)", icon: "🧹", highlight: true },
      { step: 3, title: "Tombstone Retention (`delete.retention.ms` 24h)", desc: "Consumers see `k1:null` delete event; afterward Cleaner purges `k1` completely", icon: "🪦" }
    ]
  },
  "kf-exp-2": {
    title: "Kafka Producer Partition Routing & Hot-Key Isolation",
    subtitle: "Keyed hash ordering vs StickyPartitioner batch efficiency",
    steps: [
      { step: 1, title: "Inspect record.key()", desc: "Checks whether caller specified an ordering entity key", icon: "🔑" }
    ],
    branches: {
      condition: "Key Presence & Skew Strategy",
      options: [
        { label: "Key Provided (orderId)", color: "blue", steps: [{ step: "HASH", title: "murmur2(key) % numPartitions", desc: "Strict FIFO order per entity across a fixed partition", icon: "🎯" }] },
        { label: "Null Key", color: "green", steps: [{ step: "STICKY", title: "StickyPartitioner Batch Fill", desc: "Pins to 1 partition until batch fills, then rotates cleanly", icon: "📦" }] },
        { label: "Hot Tenant Skew", color: "amber", steps: [{ step: "SALT", title: "Sub-Key Salting (`tenant#0..3`)", desc: "Spreads mega-tenant load across multiple consumer workers", icon: "⚖️" }] }
      ]
    }
  },
  "kf-exp-3": {
    title: "High Watermark (HW) vs Log End Offset (LEO) Advancement",
    subtitle: "Why consumers can never read un-replicated Leader offsets",
    steps: [
      { step: 1, title: "Leader Appends Offset 104 (LEO = 105)", desc: "Stored on Leader log immediately; HW still = 102", icon: "👑" },
      { step: 2, title: "ISR Followers Pull Up to 104", desc: "Follower Fetch RPC pulls 102..104; next Fetch informs Leader of new Follower LEO", icon: "🔄", highlight: true },
      { step: 3, title: "HW Advances to min(ISR LEOs) = 105", desc: "Committed offsets [0..104] become visible to Consumers safely", icon: "👁️" }
    ]
  },
  "kf-exp-4": {
    title: "Hybrid Async + Shutdown Sync Offset Commit Pattern",
    subtitle: "Maximizing throughput while preventing duplicate tail replays on shutdown",
    steps: [
      { step: 1, title: "consumer.poll() + Idempotent Process", desc: "Processes batch (`enable.auto.commit=false`)", icon: "⚙️" },
      { step: 2, title: "consumer.commitAsync()", desc: "Non-blocking offset commit during steady-state polling", icon: "⚡", highlight: true },
      { step: 3, title: "Rebalance / Shutdown -> commitSync()", desc: "Blocking `commitSync()` inside `onPartitionsRevoked` & `finally` closes cleanly", icon: "🛑" }
    ]
  },
  "kf-exp-5": {
    title: "Kafka Defense-in-Depth Security Pipeline (TLS + SASL/mTLS + ACLs)",
    subtitle: "Encrypting transport, verifying identity, and enforcing topic/group permissions",
    steps: [
      { step: 1, title: "TLS 1.3 Transport Handshake", desc: "Encrypts client <-> broker & inter-broker traffic on port 9093", icon: "🔒" },
      { step: 2, title: "SASL / mTLS Authentication", desc: "Verifies principal identity (`SCRAM-SHA-512`, `OAUTHBEARER`/IAM, or X.509 CN)", icon: "🪪", highlight: true },
      { step: 3, title: "Topic & Consumer Group ACL Check", desc: "Least-privilege Allow/Deny check before permitting Produce or Fetch", icon: "🛡️" }
    ]
  },
  "kf-rel-1": {
    title: "End-to-End Idempotent Consumer Deduplication Flow",
    subtitle: "Converting At-Least-Once Kafka delivery into zero-duplicate database state",
    steps: [
      { step: 1, title: "Consume Event Carrying Unique event_id", desc: "Event replayed after consumer crash / rebalance", icon: "📥" },
      { step: 2, title: "Begin DB Transaction + INSERT processed_events", desc: "`INSERT INTO processed_events(event_id) ON CONFLICT DO NOTHING` inside SAME business TX", icon: "🔐", highlight: true }
    ],
    branches: {
      condition: "Rows Inserted Count",
      options: [
        { label: "rows == 1 (First Time)", color: "green", steps: [{ step: "APPLY", title: "Execute Mutation + Commit DB + Offset", desc: "Applies state update atomically", icon: "✅" }] },
        { label: "rows == 0 (Duplicate Replay)", color: "amber", steps: [{ step: "SKIP", title: "No-Op Skip & Commit Offset", desc: "Zero double-charge or double state mutation!", icon: "⏭️" }] }
      ]
    }
  },
  "kf-rel-2": {
    title: "Out-of-Order Prevention: In-Flight Ordering + Version Guards",
    subtitle: "Preserving state causality across retries and concurrent partitions",
    steps: [
      { step: 1, title: "Producer: Partition Key + enable.idempotence=true", desc: "Keeps retries in-order up to 5 in-flight batches per connection", icon: "🔑" },
      { step: 2, title: "Consumer: Versioned Optimistic Update", desc: "`UPDATE orders SET status=:s, ver=:v WHERE id=:id AND ver < :v` guards stale retries!", icon: "🛡️", highlight: true }
    ]
  },
  "kf-rel-3": {
    title: "Transactional Outbox + Debezium CDC Zero Dual-Write Flow",
    subtitle: "Guaranteeing DB write and Kafka publish stay 100% atomic",
    steps: [
      { step: 1, title: "Service Commits Business Row + Outbox Row", desc: "Both written inside ONE local PostgreSQL ACID transaction", icon: "💾" },
      { step: 2, title: "Debezium Tails Postgres WAL / Binlog", desc: "Streams committed outbox row cleanly to Kafka (`At-Least-Once`) with zero 2PC!", icon: "🔄", highlight: true }
    ]
  },
  "kf-rel-4": {
    title: "Kafka Staged Retry vs Blocking Error Trap",
    subtitle: "Protecting consumer group liveness when downstream APIs slow down",
    steps: [
      { step: 1, title: "Downstream Dependency Fails", desc: "Payment or email API returns 503", icon: "⚠️" },
      { step: 2, title: "Non-Blocking Forward to Retry Topic", desc: "Consumer commits main offset immediately and avoids `max.poll.interval.ms` rebalance death", icon: "🔀", highlight: true },
      { step: 3, title: "Exhausted -> DLT Alert", desc: "Failed records move safely to `.DLT` for replay after fix", icon: "🚨" }
    ]
  },
  "kf-ops-1": {
    title: "Diagnosing & Resolving Kafka Consumer Lag Spikes",
    subtitle: "Pinpointing partition skew, slow downstream I/O, and under-partitioning",
    steps: [
      { step: 1, title: "Inspect `kafka-consumer-groups --describe`", desc: "Check whether lag hits ALL partitions uniformly or 1 skewed hot partition", icon: "📊" }
    ],
    branches: {
      condition: "Lag Pattern Observed",
      options: [
        { label: "All Partitions Lagging", color: "blue", steps: [{ step: "SCALE", title: "Scale Consumers <= Partition Count", desc: "Add pods up to `partitionCount` OR optimize downstream DB batching", icon: "📈" }] },
        { label: "1 Single Partition Lagging", color: "amber", steps: [{ step: "SKEW", title: "Hot Partition Key / Poison Pill", desc: "Check oversized key skew (apply salting) or poison retry loop on that partition", icon: "🔥" }] }
      ]
    }
  },
  "kf-ops-2": {
    title: "Taming Consumer Rebalance Storms",
    subtitle: "Eliminating endless Stop-The-World group churn",
    steps: [
      { step: 1, title: "Measure Processing Time vs max.poll.interval.ms", desc: "Ensure batch duration stays safely below 5m timeout", icon: "⏱️" },
      { step: 2, title: "Tune max.poll.records + CooperativeStickyAssignor", desc: "Shrink batch size (e.g., 500 -> 50) & enable incremental cooperative rebalance", icon: "🔧", highlight: true },
      { step: 3, title: "Add Static Membership (`group.instance.id`)", desc: "Rolling K8s pod restarts finish cleanly within `session.timeout` with ZERO rebalance!", icon: "✅" }
    ]
  },
  "kf-ops-3": {
    title: "Broker Disk Pressure & Retention Hygiene Flow",
    subtitle: "Preventing broker disk-full outages before segments overflow",
    steps: [
      { step: 1, title: "Monitor Log Dir Size + Cleanable Dirty Ratio", desc: "Track disk growth across brokers and uncompacted cleaner lag", icon: "💽" },
      { step: 2, title: "Enforce retention.bytes Cap Alongside retention.ms", desc: "Prevents traffic spikes from filling 100% EBS disk even before 7-day TTL!", icon: "🛡️", highlight: true }
    ]
  }
};
