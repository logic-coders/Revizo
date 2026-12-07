import { Question } from "@/types";

export const kafkaArchitectureAdditions: Question[] = [
  {
    id: "kf-phase2-1",
    question: "How does Kafka store data on disk (**Topics, Partitions, Log Segments & Zero-Copy `sendfile`**) and achieve millions of messages/sec?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Kafka organizes each Topic into append-only ordered **Partitions** stored on disk as fixed-size rolling **Log Segments** (default `1GB` `.log` + sparse `.index` / `.timeindex`). Appending sequentially at the tail converts slow random disk seeks into sequential I/O (as fast as memory on modern SSDs/RAID!), writes straight into the **OS Kernel Page Cache** rather than JVM Heap (eliminating GC pauses!), and serves consumers via **`FileChannel.transferTo()` OS Zero-Copy (`sendfile`)**—pushing bytes directly from Page Cache to the network NIC DMA buffer without copying into JVM memory!",
      whyItExists:
        "Explains the single biggest architectural question in Kafka interviews: *'How can disk-persisted Kafka run faster than pure in-memory message queues?'*",
      whatItIs:
        "Append-only segmented commit log storage backed by OS Page Cache and Linux `sendfile()` zero-copy transport.",
      mentalModel:
        "Traditional brokers (`RabbitMQ` old queues) act like libraries erasing random pages as books get checked out (fragmented disk + JVM heap GC). Kafka acts like a security-tape reel: sequentially appending new frames onto the Page Cache reel while consumers watch via zero-copy `sendfile()`.",
      flowDiagram: {
        title: "Classic Socket Copy vs Kafka Zero-Copy (`sendfile`)",
        subtitle: "Eliminating JVM user-space copies and context switches on reads",
        steps: [
          { step: 1, title: "Producer Appends to Partition Tail", desc: "Sequential write into OS Page Cache (flushed lazily to `.log` segment)", icon: "📝" },
          { step: 2, title: "Consumer Requests Offset N", desc: "Broker looks up sparse `.index` binary search to physical file offset", icon: "🔍" },
          { step: 3, title: "Kernel Page Cache -> NIC DMA Zero-Copy", desc: "`FileChannel.transferTo` bypasses JVM user space completely (2 DMA ops, 2 context switches)", icon: "⚡", highlight: true }
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Partition directory on disk (/var/kafka-logs/orders-0/):
# 00000000000000000000.log         (Active 1GB log segment data)
# 00000000000000000000.index       (Sparse offset -> byte position index)
# 00000000000000000000.timeindex   (Timestamp -> offset index for replay!)`,
        explanation:
          "Because logs are divided into rolling 1GB segments, deleting expired 7-day messages simply unlinks whole closed `.log` files in O(1) without scanning rows!"
      },
      tradeoffs:
        "Note: Enabling **TLS/SSL** between Broker and Consumer disables pure OS NIC zero-copy (`sendfile`) because the broker must copy bytes into user space briefly to encrypt them—still ultra-fast via OS Page Cache, though CPU usage rises.",
      usedInProduction:
        "LinkedIn, Uber, and Netflix stream multi-GB/sec telemetry cleanly with small JVM heaps (`6GB–8GB` for the broker process) while leaving `50GB+` RAM free purely for OS Page Cache.",
      importantTakeaways: [
        "Keep Kafka Broker JVM Heap **small (`6–8 GB`)** and give the machine massive OS RAM for **Linux Page Cache**.",
        "Zero-copy `sendfile()` moves bytes straight from Page Cache -> NIC without touching JVM Heap (when unencrypted)."
      ],
      followUpQuestions: [
        {
          question: "Why does slow consumer catch-up ('cold reads' from days ago) suddenly hurt live producers?",
          answer: "Reading 5-day-old segments evicts hot recent messages from OS Page Cache back to disk (`cold cache miss`), forcing broker disk read IOPS alongside live writes!"
        },
        {
          question: "How does `log.cleanup.policy=compact` (Log Compaction) differ from `delete` retention?",
          answer: "`delete` drops entire old segments past retention TTL; `compact` retains at least the **latest value per message key forever** (great for CDC database snapshots & `__consumer_offsets`), deleting records via Tombstones (`key, value=null`)."
        }
      ],
      relatedTopics: [
        { title: "Kafka Core Fundamentals", id: "kf-core-1" },
        { title: "Java NIO Zero-Copy Transfer", id: "java-adv-6" }
      ]
    }
  },
  {
    id: "kf-phase2-2",
    question: "Compare **ZooKeeper vs KRaft (Kafka Raft Metadata Mode)**—why did Kafka remove ZooKeeper?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "Legacy Kafka relied on an external **Apache ZooKeeper** ensemble to store cluster metadata, elect the single Active Controller, and trigger partition watches—creating two separate distributed systems to operate, monitor, and patch, PLUS massive **Controller Failover stalls** (reloading 200k partition states from ZK over slow watches took minutes!). **KRaft** (default since Kafka 3.3+, mandatory in Kafka 4.0!) moves metadata directly into an internal Raft-replicated `__cluster_metadata` Kafka log managed by **Quorum Controllers**, cutting failover recovery from minutes to **milliseconds** and scaling clusters past **1M+ partitions**!",
      whyItExists:
        "Major modern architecture milestone (Kafka 3.x -> 4.0): tests whether candidates know modern ZooKeeper-less KRaft internals.",
      whatItIs:
        "Cluster metadata consensus transition from external ZooKeeper watches to self-contained Event-Sourced KRaft Raft logs.",
      mentalModel:
        "Old Kafka kept its brain (`partition metadata`) in a separate building (`ZooKeeper`); if the Controller changed, the new Controller had to photocopy the whole archive over the street before working. **KRaft** keeps hot standby Controllers already holding identical synchronized Raft logs in-process!",
      comparisonTable: {
        title: "ZooKeeper Mode vs KRaft Mode (Kafka 3.3+ / 4.0)",
        headers: ["Dimension", "Legacy ZooKeeper", "KRaft (Kafka Raft)"],
        rows: [
          ["Infra Footprint", "Two systems (Kafka Brokers + ZK Ensemble)", "Single unified Kafka binary (Brokers + Quorum Controllers)"],
          ["Controller Failover", "Slow cold reload from ZK (`seconds–minutes`)", "Sub-second standby quorum promotion (`milliseconds`)"],
          ["Max Partitions", "~200k partitions per cluster practical ceiling", "**Millions** of partitions cleanly"],
          ["Kafka 4.0 Status", "Completely REMOVED in Kafka 4.0", "Only supported metadata mode"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Dedicated KRaft Controller Quorum (Production 3-node controller + N brokers):
process.roles=controller          # Separate controllers from high-I/O brokers in large prod clusters!
node.id=1
controller.quorum.voters=1@ctrl1:9093,2@ctrl2:9093,3@ctrl3:9093`,
        explanation:
          "Dev setups combine `process.roles=broker,controller`, while production clusters isolate 3 dedicated lightweight KRaft Controller nodes so heavy broker disk I/O never stalls Raft heartbeats."
      },
      tradeoffs:
        "Upgrading huge legacy ZooKeeper clusters requires a two-step rolling KRaft bridge migration (`Kafka 3.7–3.9` supports live migration; Kafka 4.0 drops ZooKeeper completely).",
      usedInProduction:
        "Confluent Cloud, Amazon MSK (KRaft), and modern Kafka 3.7+/4.0 deployments.",
      importantTakeaways: [
        "Run **3 or 5 dedicated KRaft Controllers** (`2F+1`) isolated from busy broker disks in production.",
        "**KRaft** shrinks operational blast radius and boosts partition limits 10x."
      ],
      followUpQuestions: [
        {
          question: "How does KRaft avoid Split-Brain when an old Controller stalls in a JVM GC pause?",
          answer: "Raft elects a new leader in a strictly higher **Controller Epoch**; brokers reject metadata RPCs carrying stale epochs (`Fencing`)."
        },
        {
          question: "Do Consumers still connect to ZooKeeper in older vs modern Kafka?",
          answer: "No—consumers stopped tracking offsets in ZooKeeper back in Kafka 0.9 (`__consumer_offsets` topic), and KRaft removes ZooKeeper completely from Brokers too."
        }
      ],
      relatedTopics: [
        { title: "Consensus: Raft vs Paxos", id: "dist-cap-2" },
        { title: "ISR & Durability Tuning", id: "kf-phase2-5" }
      ]
    }
  }
];

export const kafkaProducerConsumerAdditions: Question[] = [
  {
    id: "kf-phase2-3",
    question: "Trace Kafka **Producer Internals**: `RecordAccumulator`, `batch.size`, `linger.ms`, Partitioner (`StickyPartitioner`), and **`enable.idempotence=true`**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "`KafkaProducer.send()` does NOT make a blocking network RPC per message! It serializes payloads, runs the **Partitioner** (`murmur2(key) % numPartitions`, or **Sticky Partitioner** batching null-key messages to 1 partition until full to cut small RPCs), and appends into per-partition queues inside **`RecordAccumulator`** (`buffer.memory`). A background **Sender I/O Thread** groups batches up to **`batch.size`** (default 16KB) waiting at most **`linger.ms`** (e.g., `5–20ms`), compresses (`snappy`/`lz4`/`zstd`), and sends over the wire. Setting **`enable.idempotence=true`** attaches a **`(ProducerID, SequenceNumber)`** per batch so broker retries NEVER create duplicate messages even across network timeouts!",
      whyItExists:
        "Tuning `linger.ms` (`0 -> 10ms`) + `batch.size` + `compression.type=lz4/zstd` routinely boosts Kafka producer throughput **5x–10x** while slashing network costs.",
      whatItIs:
        "Asynchronous batching pipeline inside `KafkaProducer` and sequence-based broker deduplication.",
      mentalModel:
        "Instead of driving a delivery van across town for every single envelope (`linger.ms = 0`), `RecordAccumulator` fills regional boxes (`batch.size`) for 10ms (`linger.ms = 10`), shrinks them (`zstd`), and dispatches full trucks!",
      codeDemo: {
        language: "properties",
        code: `# High-Throughput + Zero-Duplicate Producer Tuning:
acks=all
enable.idempotence=true               # Default true in Kafka 3.0+! Requires acks=all & retries > 0
max.in.flight.requests.per.connection=5 # Up to 5 allowed safely WITH idempotence (preserves order!)
linger.ms=10                          # Wait up to 10ms to pack larger batches!
batch.size=65536                      # 64KB per partition batch
compression.type=lz4                  # Fast CPU compression -> huge batching & network savings!`,
        explanation:
          "Historically `max.in.flight.requests.per.connection > 1` risked out-of-order writes on retry—with `enable.idempotence=true` and `<= 5` in-flight, the broker checks monotonic Sequence Numbers per batch and guarantees strict ordering!"
      },
      tradeoffs:
        "If `RecordAccumulator` fills up (`buffer.memory` exhausted by a dead broker), `send()` blocks for `max.block.ms` (default 60s!) then throws `TimeoutException`—size `buffer.memory` + monitor `record-queue-time-avg`.",
      usedInProduction:
        "Clickstream/telemetry pipelines set `linger.ms=20..50`, `batch.size=128KB`, `zstd`; ultra-low-latency trading pipelines tune `linger.ms=0..1`.",
      importantTakeaways: [
        "**Sticky Partitioner** prevents null-key scatter into tiny inefficient 1-message batches.",
        "**Idempotent Producer** (`PID + Seq`) guarantees **zero duplicates and strict per-partition ordering** across network retries within a single producer session."
      ],
      followUpQuestions: [
        {
          question: "Does `enable.idempotence=true` deduplicate if the microservice restarts with a fresh `KafkaProducer`?",
          answer: "No! Each restart receives a new `ProducerID (PID)`—application-level retries after crash STILL require an **Idempotent Consumer** (`eventId` deduplication)."
        },
        {
          question: "What happens if `Topic` partition count increases from 6 to 12 while producers key by `murmur2(userId) % N`?",
          answer: "`user_42` hashes to a different partition after expansion—temporarily breaking cross-partition relative ordering between old pre-expansion and new post-expansion events!"
        }
      ],
      relatedTopics: [
        { title: "ISR & Producer acks=all Durability", id: "kf-phase2-5" },
        { title: "Exactly-Once Semantics (EOS)", id: "kf-phase2-6" }
      ]
    }
  },
  {
    id: "kf-phase2-4",
    question: "Explain Kafka **Consumer Groups**, Offset Commits, **Rebalancing (`Eager` vs `CooperativeSticky`)**, and `max.poll.interval.ms` timeouts.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Consumers sharing a `group.id` coordinate through a **Group Coordinator** broker so **every Partition is owned by strictly 1 Consumer** at a time (scaling horizontally up to `partitionCount`). Consumers commit processed offsets into the internal `__consumer_offsets` topic. Classic **Eager Rebalance (`RangeAssignor`)** paused ALL consumers in the group whenever one pod scaled/restarted (**Stop-The-World**!). **`CooperativeStickyAssignor`** (or Kafka 4.0 KIP-848 Consumer Protocol) revokes and moves ONLY re-assigned partitions incrementally with **near-zero pause**! Crucial trap: a background **Heartbeat Thread** stays alive even if your processing loop hangs, yet exceeding **`max.poll.interval.ms`** (default 5 min) causes eviction -> infinite rebalance loop!",
      whyItExists:
        "90% of mysterious 'Kafka consumer constantly rebalancing & repeating messages' incidents stem from slow downstream calls exceeding `max.poll.interval.ms`!",
      whatItIs:
        "Group membership protocol, rebalance partition assignors, and dual heartbeat vs poll-timeout liveness checks.",
      mentalModel:
        "`Heartbeat Thread` tells the Group Coordinator 'my JVM pod is still powered on' (`session.timeout.ms`). `max.poll.interval.ms` proves 'my business loop is actually making progress'—a slow 6-minute SQL query starves `poll()` and gets your pod evicted cleanly!",
      comparisonTable: {
        title: "Kafka Consumer Rebalance Strategies",
        headers: ["Strategy", "Behavior When Pod Joins/Leaves", "Production Impact"],
        rows: [
          ["Range / RoundRobin (Eager)", "Revokes ALL partitions across ALL consumers first", "Global Stop-The-World processing stall!"],
          ["CooperativeStickyAssignor", "Incrementally moves ONLY necessary partitions", "Healthy partitions continue running uninterrupted"],
          ["KIP-848 Next-Gen Protocol (Kafka 4.0)", "Server-driven continuous per-partition rebalancing", "Zero client-leader sync storms on 1000-consumer groups"]
        ]
      },
      codeDemo: {
        language: "properties",
        code: `# Prevent Slow-Batch Rebalance Storms:
enable.auto.commit=false           # Commit manually AFTER DB save / side effects!
max.poll.records=100               # Lower batch size if each record calls slow external REST/DB!
max.poll.interval.ms=300000        # Max allowed gap between consumer.poll() loops (5m)
partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
# Optional for predictable rolling deploys: group.instance.id=worker-pod-0 (Static Membership!)`,
        explanation:
          "Enabling **Static Membership** (`group.instance.id`) avoids triggering partition rebalances entirely during quick `< session.timeout.ms` pod restarts!"
      },
      tradeoffs:
        "Reducing `max.poll.records` (e.g., `500 -> 50`) lowers per-poll latency and avoids rebalance eviction when downstream HTTP APIs hiccup, at tiny commit frequency cost.",
      usedInProduction:
        "Pair `CooperativeStickyAssignor` + manual commit + **Static Group Membership (`group.instance.id`)** on Kubernetes StatefulSets for smooth zero-rebalance upgrades.",
      importantTakeaways: [
        "If `time_to_process(max.poll.records) > max.poll.interval.ms`, your consumer triggers an endless **Rebalance Death Spiral**—either drop `max.poll.records` or offload work cleanly!",
        "Never `Thread.sleep` retrying errors inside the consumer thread—forward failures to retry/DLQ topics."
      ],
      followUpQuestions: [
        {
          question: "How does `auto.offset.reset=earliest vs latest` behave for an EXISTING Consumer Group?",
          answer: "`auto.offset.reset` ONLY applies when NO committed offset exists yet inside `__consumer_offsets` (brand-new group or expired 7-day offset retention); existing groups ALWAYS resume from their committed offset!"
        },
        {
          question: "What happens if Consumer commits offset synchronously (`commitSync`) after every single message vs batch?",
          answer: "Per-message `commitSync()` kills throughput due to broker RTT wait; batch commit after finishing each `poll()` chunk (or `commitAsync()` + shutdown `commitSync()` in `finally`) maximizes throughput safely."
        }
      ],
      relatedTopics: [
        { title: "Kafka Lag & Partition Skew", id: "kf-ops-1" },
        { title: "Handling Duplicate Messages", id: "kf-rel-1" }
      ]
    }
  }
];

export const kafkaReliabilityAndStreamsAdditions: Question[] = [
  {
    id: "kf-phase2-5",
    question: "Explain Kafka **ISR (In-Sync Replicas)**, **`acks=0/1/all`**, **`min.insync.replicas`**, and **Unclean Leader Election** durability math.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Each partition has 1 **Leader** and `N-1` **Followers**. Followers catching up within `replica.lag.time.max.ms` belong to **ISR (`In-Sync Replicas`)**. With **`acks=0`** (fire-and-forget) or **`acks=1`** (leader acks alone before replication -> **loses data if leader crashes before follower pulls!**), committed messages can vanish. The Gold Standard zero-data-loss formula is **`replication.factor = 3` + `min.insync.replicas = 2` + `acks = all` + `unclean.leader.election.enable = false`**: every acknowledged write lives safely on at least 2 independent disks/AZs across crashes, and out-of-sync stale followers NEVER silently overwrite history.",
      whyItExists:
        "Testing exact CAP choices (`CP` Durability vs `AP` Availability) inside distributed storage brokers.",
      whatItIs:
        "Leader-follower quorum durability invariants governing acknowledged writes (`High Watermark`) and failover promotion.",
      mentalModel:
        "`High Watermark (HW)` is the safety line replicated across ALL healthy ISR followers—consumers are ONLY allowed to read up to `HW`, guaranteeing they never read uncommitted leader-only data that disappears during failover!",
      comparisonTable: {
        title: "Kafka Producer acks Trade-off Matrix",
        headers: ["Setting", "Data Loss Risk", "Latency", "Recommended Use Case"],
        rows: [
          ["acks=0", "High (drops silently on network/broker blip)", "Lowest (no wait)", "Expendable high-volume click/metric logs"],
          ["acks=1", "Medium (lost if Leader crashes before followers fetch)", "Low (1 broker RTT)", "Non-critical notifications"],
          ["acks=all + min.insync=2", "**Zero** (tolerates 1 dead broker with RF=3)", "Slightly higher (wait ISR)", "**Financial payments, Orders, Outbox CDC**"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Unbreakable Durability Config (Requires 2 of 3 Brokers healthy to write, tolerates 1AZ outage!):
replication.factor=3
min.insync.replicas=2
unclean.leader.election.enable=false  # NEVER promote lagging out-of-ISR follower!
# Producer: acks=all`,
        explanation:
          "Note what happens if 2 of 3 brokers fail simultaneously: ISR drops to 1 (`< min.insync.replicas=2`), so writes fail cleanly with `NotEnoughReplicasException` rather than risking silent data loss."
      },
      tradeoffs:
        "Setting `min.insync.replicas = 3` with `replication.factor = 3` leaves ZERO fault tolerance—even 1 planned rolling broker restart blocks ALL writes (`NotEnoughReplicasException`)! Always keep `RF - minISR >= 1` (`RF=3, minISR=2`).",
      usedInProduction:
        "Every mission-critical Confluent/MSK financial & event-sourced cluster deploys across 3 Availability Zones with `RF=3, minISR=2, acks=all`.",
      importantTakeaways: [
        "Golden Durability Rule: **`RF = 3`**, **`min.insync.replicas = 2`**, **`acks = all`**, **`unclean.leader.election.enable = false`**.",
        "Consumers NEVER read messages beyond the partition **High Watermark** (replicated across ISR)."
      ],
      followUpQuestions: [
        {
          question: "How does `Rack Awareness` (`broker.rack`) tie into `replication.factor=3`?",
          answer: "Assigning `broker.rack=us-east-1a/1b/1c` ensures Kafka places the 3 partition replicas across 3 separate physical Availability Zones cleanly!"
        },
        {
          question: "When would anyone set `unclean.leader.election.enable=true`?",
          answer: "In extreme AP telemetry/log streams where accepting fresh availability matters more than preserving the tail few seconds of un-replicated messages if all ISR brokers go offline."
        }
      ],
      relatedTopics: [
        { title: "At-Least-Once vs Exactly-Once Semantics", id: "kf-phase2-6" },
        { title: "ZooKeeper vs KRaft Controller Quorum", id: "kf-phase2-2" }
      ]
    }
  },
  {
    id: "kf-phase2-6",
    question: "Compare **At-Most-Once vs At-Least-Once vs Exactly-Once Semantics (EOS)**—what can Kafka EOS actually guarantee vs PostgreSQL?",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "**At-Most-Once**: commit offset BEFORE processing (crash loses messages). **At-Least-Once** (industry default): process first, then commit offset (crash before commit replays message -> duplicates!). **Kafka Exactly-Once Semantics (`EOS`)** spans **Consume-Transform-Produce (`Kafka -> Kafka Streams -> Kafka`)** atomically using `enable.idempotence=true` + **`transactional.id`** + consumer **`isolation.level=read_committed`** (committing the output messages AND `__consumer_offsets` inside ONE atomic 2-phase Transaction Coordinator transaction!). **Critical truth**: Kafka EOS does **NOT** span an external PostgreSQL DB or REST API—for DB side effects, stick to **At-Least-Once + Idempotent Consumer / Transactional Outbox**!",
      whyItExists:
        "Interviewers expose buzzword knowledge fast here: claiming 'I turned on Kafka EOS so my Postgres payments never double-charge' fails immediately!",
      whatItIs:
        "Delivery guarantee boundaries distinguishing pure Kafka stream transactions from external database side effects.",
      mentalModel:
        "Kafka EOS can lock two envelopes **inside Kafka's own vault** (`output topic` + `__consumer_offsets`) atomically—yet Kafka cannot lock an external **PostgreSQL / Stripe bank call** inside that same envelope!",
      codeDemo: {
        language: "java",
        code: `// Kafka -> Kafka Atomic Read-Process-Write Transaction (True Kafka EOS!):
producer.initTransactions();
while (true) {
    ConsumerRecords<String, String> records = consumer.poll(Duration.ofMillis(100));
    producer.beginTransaction();
    try {
        for (var rec : records) {
            producer.send(new ProducerRecord<>("enriched-orders", rec.key(), transform(rec.value())));
        }
        // Atomically commits BOTH output records AND input consumer offsets in 1 transaction!
        producer.sendOffsetsToTransaction(currentOffsets(records), consumer.groupMetadata());
        producer.commitTransaction();
    } catch (Exception e) {
        producer.abortTransaction(); // Consumers with read_committed skip aborted writes!
    }
}`,
        explanation:
          "Consumers reading transactional topics MUST set `isolation.level=read_committed`, otherwise they see uncommitted/aborted writes (`read_uncommitted` is default!)."
      },
      tradeoffs:
        "Kafka EOS adds coordinator write-ahead markers (`transaction_state`) and raises end-to-end consumer latency until `commitTransaction()` writes the `COMMIT` marker (blocking `read_committed` LSO advancement!).",
      usedInProduction:
        "**Kafka Streams** enables EOS cleanly via `processing.guarantee=exactly_once_v2`; Spring/Postgres microservices rely on **At-Least-Once + Idempotency Key table** instead.",
      importantTakeaways: [
        "Kafka EOS (`transactional.id` + `read_committed`) covers **Kafka-to-Kafka ONLY**.",
        "For Kafka -> PostgreSQL / External HTTP, use **At-Least-Once + Idempotent Consumer** (`UNIQUE(event_id)`)."
      ],
      followUpQuestions: [
        {
          question: "What happens if a Zombie Producer wakes up after a network partition carrying an old `transactional.id`?",
          answer: "When the replacement instance calls `initTransactions()`, the Transaction Coordinator bumps the **Producer Epoch**—fencing out and rejecting all writes from the stale zombie instance (`ProducerFencedException`)!"
        },
        {
          question: "Why does one stuck open/uncommitted transaction stall ALL downstream `read_committed` consumers?",
          answer: "`read_committed` consumers cannot read past the **Last Stable Offset (LSO)** (the oldest active uncommitted transaction offset) to preserve offset monotonicity!"
        }
      ],
      relatedTopics: [
        { title: "Handling Duplicate Messages (Idempotency)", id: "kf-rel-1" },
        { title: "Kafka Connect & Debezium CDC Outbox", id: "kf-phase2-8" }
      ]
    }
  },
  {
    id: "kf-phase2-7",
    question: "How does **Confluent Schema Registry (Avro / Protobuf / JSON Schema)** enforce safe contract evolution (`BACKWARD`, `FORWARD`, `FULL`)?",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Sending raw schemaless JSON over Kafka risks silent runtime deserialization crashes whenever a producer renames a field or changes an `int` to a `string`. **Schema Registry** stores immutable versioned Avro/Protobuf schemas externally (`_schemas` compact topic); producers embed just a **5-byte header (`0x00` + 4-byte Schema ID)** ahead of compact binary payloads (cutting payload size **3x–5x** over verbose JSON!) and **reject breaking changes at publish time** according to compatibility rules: **`BACKWARD`** (default—new V2 consumer reads V1 & V2 data -> always upgrade **Consumers FIRST**), **`FORWARD`** (old V1 consumer reads V2 -> upgrade **Producers FIRST**), and **`FULL`** (both!).",
      whyItExists:
        "Asynchronous event buses hold 7 days of historical V1 events alongside live V2 events—making schema compatibility discipline essential in production.",
      whatItIs:
        "Centralized schema contract governance separating tiny 5-byte wire IDs from versioned binary payloads.",
      mentalModel:
        "Instead of printing the entire dictionary field names (`\"customerEmailAddress\":`) inside every single envelope, producers stamp `[MagicByte][SchemaID=42][compact bytes]`—and Schema Registry acts as a bouncer blocking any schema edit that drops a required field!",
      comparisonTable: {
        title: "Schema Registry Compatibility Modes",
        headers: ["Mode", "Safe Schema Changes Allowed", "Safe Upgrade Order"],
        rows: [
          ["BACKWARD (Default)", "Delete optional fields; Add optional fields **with default value**", "Upgrade **Consumers FIRST**, then Producers"],
          ["FORWARD", "Add new fields freely; Delete optional fields that had defaults", "Upgrade **Producers FIRST**, then Consumers"],
          ["FULL", "Add/delete ONLY optional fields that declare **defaults**", "Upgrade Producers & Consumers in **ANY order**!"]
        ]
      },
      codeDemo: {
        language: "json",
        code: `// Safe Avro V1 -> V2 Evolution (Adding optional field WITH default value -> BACKWARD + FORWARD!):
{
  "type": "record",
  "name": "OrderPlaced",
  "fields": [
    { "name": "orderId", "type": "string" },
    { "name": "amountCents", "type": "long" },
    { "name": "couponCode", "type": ["null", "string"], "default": null } // Must have default!
  ]
}`,
        explanation:
          "Adding a new field WITHOUT `\"default\": null` fails `BACKWARD` compatibility cleanly at CI/producer publish time because V2 consumers reading old V1 bytes wouldn't know what value to populate!"
      },
      tradeoffs:
        "Consumers cache `SchemaID -> Schema` locally in RAM after the first fetch—so even a brief Schema Registry restart does NOT pause live streaming traffic.",
      usedInProduction:
        "Every mature Kafka organization standardizes on **Protobuf / Avro + Schema Registry (`BACKWARD_TRANSITIVE` or `FULL_TRANSITIVE`)** + Dead Letter queues.",
      importantTakeaways: [
        "Always check **Transitive** modes (`BACKWARD_TRANSITIVE`) if consumers replay week-old topics spanning V1 -> V2 -> V3!",
        "Never rename or change the primitive type of an existing field in-place—add a new optional field with default and deprecate the old one."
      ],
      followUpQuestions: [
        {
          question: "How can one single Kafka topic safely carry multiple distinct event types (`OrderCreated`, `OrderCancelled`) with Schema Registry?",
          answer: "Switch `value.subject.name.strategy` from `TopicNameStrategy` to **`RecordNameStrategy`** or `TopicRecordNameStrategy` so Schema Registry validates per-record schema lineage rather than locking one topic to one schema!"
        },
        {
          question: "Why use `Protobuf` vs `Avro` in modern Kafka microservices?",
          answer: "Both work great cleanly with Schema Registry; **Avro** offers ultra-compact schema-less payloads (`smallest wire size`) and Hadoop/Spark lake compatibility, while **Protobuf** shines with strict gRPC reuse and explicit field tag numbers (`= 1, 2, 3`)."
        }
      ],
      relatedTopics: [
        { title: "Schema Registry & Microservice Contracts", id: "ms-phase1-kafka-internals" },
        { title: "Poison Pills & DLQ Patterns", id: "kf-phase2-9" }
      ]
    }
  },
  {
    id: "kf-phase2-8",
    question: "Explain **Kafka Streams (`KStream` vs `KTable` + RocksDB)** and **Kafka Connect + Debezium CDC (Transactional Outbox)**.",
    difficulty: "Hard",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "**Kafka Streams** is a lightweight Java client library (zero separate Spark/Flink cluster!) turning topics into **Stateless Transforms** or **Stateful Joins/Windows** backed locally by embedded **RocksDB** State Stores (+ compacted changelog topics in Kafka for instant failover recovery!). Key duality: **`KStream`** treats every record as an independent immutable **append event** (`+1 click`), whereas **`KTable`** represents the **latest materialized snapshot per key** (`upsert ledger`). **Kafka Connect** provides declarative zero-code connectors—most famously **Debezium CDC**, which tails PostgreSQL WAL / MySQL Binlog directly so **Transactional Outbox** commits flow into Kafka atomically with zero dual-write failure!",
      whyItExists:
        "Connects streaming pipelines directly to relational OLTP databases (Debezium Outbox) and real-time stateful aggregations (`5-min sliding fraud counts`) without maintaining heavyweight cluster engines.",
      whatItIs:
        "Embedded stream-processing duality (`Stream` vs `Table` + RocksDB) paired with declarative WAL Change Data Capture (`Kafka Connect + Debezium`).",
      mentalModel:
        "`KStream` is a bank transaction history (`Deposit +$50`, `Withdraw -$20`). `KTable` is the current account balance screen (`Alice -> $30`). Same changelog topic—two views!",
      comparisonTable: {
        title: "KStream vs KTable vs GlobalKTable",
        headers: ["Abstraction", "Semantics", "Rebalancing & Storage"],
        rows: [
          ["KStream", "Unbounded stream of immutable INSERT events", "Partitioned across consumer instances"],
          ["KTable", "Upsert changelog keyed by record key (`null` deletes tombstone)", "Partitioned RocksDB State Store + Kafka changelog"],
          ["GlobalKTable", "Full broadcast copy on EVERY stream instance", "Allows joining non-keyed foreign keys without repartitioning!"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `// Kafka Streams 5-Minute Hopping Fraud Window Count (Zero Flink/Spark cluster needed!):
StreamsBuilder builder = new StreamsBuilder();
KStream<String, PaymentEvent> payments = builder.stream("payments");

payments
    .groupByKey()
    .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofSeconds(30)))
    .count(Materialized.as("tx-per-card-store")) // Backed locally in RocksDB + Kafka changelog!
    .toStream()
    .filter((windowedKey, count) -> count > 10)
    .to("fraud-alerts");`,
        explanation:
          "Always specify `Grace` periods (`ofSizeAndGrace`) so slightly out-of-order late events still land cleanly inside the right window before suppression!"
      },
      tradeoffs:
        "For complex multi-tenant joins across TB-scale states or SQL analytics across Kafka + Iceberg, **Apache Flink** scales beyond embedded Kafka Streams; for JVM service-level stateful streaming, **Kafka Streams** has zero cluster operational overhead!",
      usedInProduction:
        "Debezium + Kafka Connect powers **Transactional Outbox** CDC across modern Spring Boot/Postgres platforms; Kafka Streams powers fraud detection, real-time enrichment, and CDC materializers.",
      importantTakeaways: [
        "Stream-Table duality: `KStream` = event log; `KTable` = latest state per key.",
        "Use **Standby Replicas (`num.standby.replicas = 1`)** in Kafka Streams so failover restores warm RocksDB state locally in seconds rather than replaying gigabytes from Kafka!"
      ],
      followUpQuestions: [
        {
          question: "What causes a `Repartition` topic inside Kafka Streams?",
          answer: "Calling `.selectKey(...)` or `.map(...)` that mutates the record key BEFORE `.groupByKey()` or `.join()` forces Kafka Streams to auto-create an internal repartition topic so matching keys land on the same partition!"
        },
        {
          question: "How does Debezium Outbox EventRouter keep `outbox` SQL tables tiny cleanly?",
          answer: "The microservice can either `DELETE` the outbox row immediately inside the same DB transaction (`Debezium` reads the INSERT directly from Postgres WAL anyway!) or partition & drop daily outbox partitions cleanly!"
        }
      ],
      relatedTopics: [
        { title: "Saga Pattern & Transactional Outbox", id: "ms-data-2" },
        { title: "Exactly-Once Semantics (EOS)", id: "kf-phase2-6" }
      ]
    }
  },
  {
    id: "kf-phase2-9",
    question: "How do you handle **Poison Pills (Deserialization Failures)**, **Non-Blocking Retries + DLQ**, and **Multi-Region MirrorMaker 2 / Cluster Linking**?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Scenario-Based",
    answer: {
      quickAnswer:
        "A **Poison Pill** (malformed JSON/Avro record crashing `Deserializer`) blocks a Kafka partition **forever** if unhandled because `poll()` loops infinitely at the exact same broken offset! Guard consumers with Spring's **`ErrorHandlingDeserializer`** (catching bad bytes cleanly and routing straight to a **Dead Letter Topic `topic.DLT`** without retrying!), and separate transient network errors (DB down) using **Non-Blocking Exponential Retry Topics (`@RetryableTopic`: `retry-10s -> retry-1m -> DLT`)** so healthy events keep flowing. For multi-region DR/Active-Active, use **MirrorMaker 2 (MM2)** or Confluent Cluster Linking translating consumer offset sync cleanly.",
      whyItExists:
        "A single bad record halting a million-message billing partition at 3 AM is one of the most common real-world Kafka outages.",
      whatItIs:
        "Partition unblock strategies separating non-retryable poison deserialization errors from transient staged retry topics and geo-replication.",
      mentalModel:
        "One broken car in Lane #1 shouldn't freeze 50,000 cars behind it (`blocking retry`). Put a tow ramp (`DLT / Retry Topic`) straight onto the side shoulder so Lane #1 clears immediately!",
      codeDemo: {
        language: "java",
        code: `// Spring Kafka Non-Blocking Exponential Retry + Dead Letter Topic:
@RetryableTopic(
    attempts = "4",
    backoff = @Backoff(delay = 5000, multiplier = 2.0),
    exclude = { SerializationException.class, DeserializationException.class } // Instant DLT for Poison Pills!
)
@KafkaListener(topics = "orders.events", groupId = "billing")
public void handleOrder(OrderEvent event) {
    billingService.charge(event);
}

@DltHandler
public void handlePoisonOrExhausted(ConsumerRecord<String, Object> record) {
    alertOpsAndSaveForReplay(record);
}`,
        explanation:
          "Pair `@RetryableTopic` with `spring.kafka.consumer.properties.spring.deserializer.value.delegate.class` wrapped inside `ErrorHandlingDeserializer` so malformed bytes NEVER stall the `Deserializer` before reaching `@KafkaListener`!"
      },
      tradeoffs:
        "Non-blocking Retry Topics relax **strict per-key message ordering** when Message #1 moves to `retry-10s` while Message #2 (`UpdateOrder`) succeeds ahead of it on the main topic! If strict per-key order is mandatory, serialize per-key retries or track `event_version` monotonically inside PostgreSQL (`WHERE version < :incoming`).",
      usedInProduction:
        "Uber (`uForwarder` async retry topics), Spring Kafka `@RetryableTopic`, and global FinTech multi-region MM2 pipelines.",
      importantTakeaways: [
        "Always wrap deserializers in **`ErrorHandlingDeserializer`** so bad payloads go straight to **DLT** instead of stalling partitions.",
        "Never block the main `KafkaConsumer` thread beyond `max.poll.interval.ms`; note the **Ordering vs Non-Blocking Retry** trade-off!"
      ],
      followUpQuestions: [
        {
          question: "How do you safely replay messages from a Dead Letter Topic (`DLT`) after fixing the consumer bug?",
          answer: "Inspect DLT headers (`kafka_dlt-exception-message`, original topic/offset), fix the deployment/schema, and pipe filtered DLT events cleanly back into the main topic (or consume directly via an idempotent DLT replay job)."
        },
        {
          question: "Why can't MirrorMaker 2 Active-Active multi-region keep identical numeric partition offsets across Cluster A and Cluster B?",
          answer: "Messages arriving concurrently in Region A and Region B interleave differently—MM2 emits translated `__consumer_offsets` **checkpoints** (`OffsetSyncs`) mapping Consumer Group progress accurately across regions!"
        }
      ],
      relatedTopics: [
        { title: "Kafka Consumer Groups & max.poll.interval.ms", id: "kf-phase2-4" },
        { title: "Consumer Lag & Partition Skew", id: "kf-ops-1" }
      ]
    }
  }
];
