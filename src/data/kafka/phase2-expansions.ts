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
        "Kafka hits millions of messages per second on disk by appending sequentially to rolling log files, letting the OS kernel page cache buffer reads and writes in RAM, and sending bytes straight to the network card via zero-copy `sendfile()` without touching the JVM heap.",
      whyItExists:
        "Traditional message brokers store messages in JVM heap memory and delete individual records randomly from disk, which triggers heavy garbage-collection pauses and slow disk seeks as traffic scales. Kafka turns disk storage into fast sequential I/O so brokers stay cheap and predictable at massive scale.",
      whatItIs:
        "How Kafka stores and serves partition data on disk step by step:\n\n" +
        "1. **Rolling Log Segments Instead of One Giant File**:\n" +
        "   • Each partition folder (such as `/var/kafka-logs/orders-0/`) stores a sequence of fixed-size **Log Segments** (1 GB by default), named by their starting offset (for example, `00000000000000000000.log`).\n" +
        "   • Every `.log` file is paired with two small sparse index files: `.index` (maps logical offset to byte position) and `.timeindex` (maps timestamp to offset).\n\n" +
        "2. **Sequential Disk Writes + OS Page Cache**:\n" +
        "   • Producers always append to the end of the active segment—never updating or deleting rows in the middle.\n" +
        "   • Instead of caching objects inside the JVM heap (which would cause GC pauses), Kafka writes directly into the Linux **OS Page Cache** (free system RAM managed by the kernel) and lets the OS flush pages to disk asynchronously.\n\n" +
        "3. **Zero-Copy Reads (`FileChannel.transferTo` / `sendfile`)**:\n" +
        "   • Normally, reading a file and sending it over a socket copies data 4 times (Disk -> Kernel -> JVM User Space -> Kernel Socket -> NIC).\n" +
        "   • When consumers fetch recent messages (usually still warm in the Page Cache), Kafka calls `transferTo()` (`sendfile()`), instructing the OS to copy bytes directly from Page Cache to the network card in **0 JVM copies**.\n\n" +
        "4. **O(1) Retention Cleanup**:\n" +
        "   • When a segment passes `retention.ms` (such as 7 days), Kafka deletes the entire closed `.log` file at once instead of scanning and deleting individual records.",
      mentalModel:
        "Traditional brokers act like a library erasing random pages whenever a book is returned, fragmenting disk and JVM memory. Kafka acts like a continuous security tape reel: new frames are appended straight to the end in kernel RAM, and viewers stream straight off the reel via zero-copy without the JVM ever unpacking the video.",
      internalWorking:
        "1. Producer batch arrives -> broker validates CRC and appends bytes sequentially to the active segment's OS Page Cache.\n" +
        "2. Consumer sends `FetchRequest(offset=50000)` -> broker binary-searches the `.index` file to find the nearest byte offset, then scans sequentially to `50000`.\n" +
        "3. On plaintext connections, `FileChannel.transferTo()` transfers those bytes directly from Page Cache to the NIC DMA buffer.\n" +
        "4. Once the active segment hits `log.segment.bytes` (1 GB) or `segment.ms`, Kafka rolls a new segment and leaves older segments immutable for fast deletion or compaction.",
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
          "Because each partition is split into immutable 1 GB segments, expiring old 7-day data simply unlinks closed segment files in O(1) without scanning or rewriting records."
      },
      tradeoffs:
        "• **Advantages:** Sequential I/O, OS Page Cache, and `sendfile()` let Kafka serve gigabytes per second with a tiny 6–8 GB JVM heap.\n" +
        "• **Limitations & Pitfalls:** Enabling TLS/SSL between brokers and consumers disables OS zero-copy (`sendfile`) because the JVM must copy bytes into user space to encrypt them, increasing CPU usage; also, slow consumers reading days-old data trigger cold disk reads that evict live messages from Page Cache.",
      usedInProduction:
        "LinkedIn, Uber, and Netflix run Kafka brokers with modest 6–8 GB JVM heaps on machines with 64+ GB RAM so the remaining memory serves hot reads straight out of the Linux Page Cache.",
      importantTakeaways: [
        "Keep the Kafka broker JVM heap small (6–8 GB) and leave most host RAM for the OS Page Cache.",
        "Zero-copy `sendfile()` skips JVM user space completely on unencrypted connections.",
        "Rolling 1 GB `.log` segments make both sequential writes and O(1) retention cleanup fast."
      ],
      followUpQuestions: [
        {
          question: "Why does slow consumer catch-up ('cold reads' from days ago) suddenly hurt live producers?",
          answer: "Reading 5-day-old segments forces disk reads that evict hot recent messages out of the OS Page Cache, adding disk IOPS contention alongside live writes and slowing down real-time consumers too."
        },
        {
          question: "How does `log.cleanup.policy=compact` (Log Compaction) differ from `delete` retention?",
          answer: "`delete` drops entire old segments once `retention.ms` or `retention.bytes` expires. `compact` keeps at least the latest value for every unique key forever (ideal for CDC snapshots and `__consumer_offsets`), removing keys only when a tombstone (`value=null`) is published."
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
        "Legacy Kafka relied on an external ZooKeeper cluster for metadata and controller election, adding operational overhead and slow failovers. KRaft moves metadata into an internal Raft log inside Kafka itself, cutting failover to milliseconds and scaling past a million partitions.",
      whyItExists:
        "Running ZooKeeper alongside Kafka doubled operational complexity and created a metadata bottleneck: when a cluster controller failed, the newly elected controller had to reload hundreds of thousands of partition states from ZooKeeper, stalling metadata updates for seconds or minutes.",
      whatItIs:
        "How metadata management changed from ZooKeeper to KRaft:\n\n" +
        "1. **Why ZooKeeper Became a Bottleneck**:\n" +
        "   • In legacy Kafka, ZooKeeper stored topic configs, partition leaders, and ISR lists outside Kafka.\n" +
        "   • Only one broker acted as the **Active Controller**. If it crashed, the new controller had to cold-load every partition state over ZooKeeper watches before handling leader elections—limiting clusters to roughly 200k partitions.\n\n" +
        "2. **How KRaft Works (`__cluster_metadata` + Raft Quorum)**:\n" +
        "   • KRaft (default since Kafka 3.3 and the only mode in Kafka 4.0) embeds a Raft consensus quorum directly inside Kafka using dedicated nodes with `process.roles=controller`.\n" +
        "   • Every metadata change (new topic, leader election, ISR update) is appended to an internal event-sourced topic named `__cluster_metadata`.\n\n" +
        "3. **Sub-Second Controller Failover**:\n" +
        "   • Standby KRaft controllers continuously replicate `__cluster_metadata` in memory via Raft.\n" +
        "   • If the active controller dies, a warm standby takes over in milliseconds with zero cold reload from an external database.",
      mentalModel:
        "Old Kafka kept its control room across the street in a separate building (ZooKeeper); whenever the manager changed, the new manager had to photocopy every file from across the street before starting work. KRaft keeps three deputy managers in the same building already holding live synchronized notebooks.",
      internalWorking:
        "1. Typically 3 or 5 nodes run with `process.roles=controller` forming a Raft quorum (`2F + 1`).\n" +
        "2. One controller is elected the **Active Quorum Controller** and writes metadata mutations to `__cluster_metadata`, committing once a majority of controllers persist the record.\n" +
        "3. All data brokers (`process.roles=broker`) pull metadata snapshots and incremental deltas from the active controller asynchronously.\n" +
        "4. Each controller term bumps a monotonic **Controller Epoch**, so brokers reject stale metadata commands from any paused old controller.",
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
          "Small dev setups combine `process.roles=broker,controller`, while production clusters run 3 dedicated controller nodes so heavy broker disk I/O never stalls Raft heartbeats."
      },
      tradeoffs:
        "• **Advantages:** Eliminates a separate ZooKeeper cluster to patch and secure, cuts controller failover from minutes to milliseconds, and scales partition counts by an order of magnitude.\n" +
        "• **Limitations & Pitfalls:** Upgrading legacy ZooKeeper clusters requires a two-step rolling migration through Kafka 3.7–3.9 before moving to Kafka 4.0, which drops ZooKeeper support completely.",
      usedInProduction:
        "Confluent Cloud, Amazon MSK (KRaft mode), and modern Kafka 3.7+/4.0 deployments run dedicated 3-node or 5-node KRaft controller quorums across separate Availability Zones.",
      importantTakeaways: [
        "Run 3 or 5 dedicated KRaft controllers (`process.roles=controller`) isolated from busy broker disks in production.",
        "KRaft stores cluster metadata in an internal Raft log (`__cluster_metadata`), enabling millisecond controller failover.",
        "Kafka 4.0 removes ZooKeeper completely—KRaft is the sole metadata architecture going forward."
      ],
      followUpQuestions: [
        {
          question: "How does KRaft avoid Split-Brain when an old Controller stalls in a JVM GC pause?",
          answer: "Raft elects a new active controller with a strictly higher Controller Epoch. Brokers reject any metadata RPC carrying a stale epoch (epoch fencing), preventing an old paused controller from issuing conflicting leader changes."
        },
        {
          question: "Do Consumers still connect to ZooKeeper in older vs modern Kafka?",
          answer: "No. Consumers stopped storing offsets in ZooKeeper back in Kafka 0.9 (moving them to `__consumer_offsets`), and KRaft removes ZooKeeper from brokers too."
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
        "`KafkaProducer.send()` buffers records in `RecordAccumulator` instead of making a network call per message. A background Sender thread waits up to `linger.ms` to fill `batch.size`, compresses the batch, and sends it with a sequence number (`enable.idempotence=true`) to prevent duplicate retries.",
      whyItExists:
        "Sending one synchronous network request for every small event wastes TCP round-trips, ruins compression ratios, and creates duplicate or out-of-order writes whenever a timeout triggers a retry.",
      whatItIs:
        "Step-by-step path of a record inside `KafkaProducer`:\n\n" +
        "1. **Serialize and Pick a Partition**:\n" +
        "   • The producer thread runs the key/value serializers, then invokes the **Partitioner**.\n" +
        "   • Keyed records map to `murmur2(key) % numPartitions`. Null-key records use the **Sticky Partitioner**, which sticks to one partition until a batch fills so null-key records batch cleanly instead of scattering 1 message per partition.\n\n" +
        "2. **Buffer Inside `RecordAccumulator` (Per-Partition Deques)**:\n" +
        "   • The record is appended to a per-partition batch queue inside `buffer.memory` (default 32 MB) and `send()` returns a `Future` immediately.\n\n" +
        "3. **Background Sender Thread (`batch.size` + `linger.ms`)**:\n" +
        "   • A dedicated background **Sender I/O thread** packs batches up to `batch.size` (default 16 KB) or waits up to `linger.ms` (for example, `10ms`) for more records to arrive, compresses the batch (`lz4` or `zstd`), and sends it to the partition leader.\n\n" +
        "4. **Idempotent Retries (`enable.idempotence=true`)**:\n" +
        "   • Each producer session gets a **Producer ID (PID)** and attaches an incrementing **Sequence Number** per partition batch.\n" +
        "   • If a network glitch drops the broker's ACK and the producer retries, the broker sees the sequence number was already written and returns success without writing a duplicate.",
      mentalModel:
        "Instead of driving a delivery van across town for every single envelope (`linger.ms=0`), `RecordAccumulator` packs regional boxes (`batch.size`) for 10 milliseconds (`linger.ms=10`), shrink-wraps them (`lz4`), and stamps a tracking number (`PID + Sequence`) on each box so re-sending a lost receipt never ships two boxes.",
      internalWorking:
        "1. Caller thread serializes -> partitions -> appends to `RecordAccumulator` (`TopicPartition -> Deque<ProducerBatch>`).\n" +
        "2. If `buffer.memory` is full because brokers are unreachable, `send()` blocks up to `max.block.ms` (default 60s) and then throws `TimeoutException`.\n" +
        "3. Sender thread drains ready batches (full `batch.size` OR `linger.ms` elapsed) and groups them by destination broker node.\n" +
        "4. With `enable.idempotence=true` and `max.in.flight.requests.per.connection <= 5`, the broker stores the last 5 sequence numbers per PID and rejects duplicates or out-of-order batches cleanly.",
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
          "Historically `max.in.flight.requests.per.connection > 1` risked out-of-order writes on retry. With `enable.idempotence=true` and `<= 5` in-flight requests, the broker validates monotonic sequence numbers per batch and preserves strict order."
      },
      tradeoffs:
        "• **Advantages:** Tuning `linger.ms` (`5–20ms`), `batch.size` (`64 KB`), and `lz4`/`zstd` compression often boosts producer throughput 5x–10x while cutting network bandwidth.\n" +
        "• **Limitations & Pitfalls:** Higher `linger.ms` adds a small artificial delay on low-traffic topics, and if brokers go down, a full `RecordAccumulator` blocks caller threads up to `max.block.ms` before failing.",
      usedInProduction:
        "Clickstream and telemetry pipelines tune `linger.ms=20..50`, `batch.size=128KB`, and `zstd` for maximum compression, while latency-sensitive trading systems keep `linger.ms=0..1`.",
      importantTakeaways: [
        "Sticky Partitioner groups null-key records into full batches on one partition before rotating, eliminating tiny 1-message RPCs.",
        "`enable.idempotence=true` prevents duplicate writes and out-of-order batches within a single producer session.",
        "Adjust `linger.ms` and `batch.size` together to trade a few milliseconds of latency for much larger compressed batches."
      ],
      followUpQuestions: [
        {
          question: "Does `enable.idempotence=true` deduplicate if the microservice restarts with a fresh `KafkaProducer`?",
          answer: "No. Each new producer instance gets a brand-new Producer ID (PID) from the broker. Retries across application crashes or restarts still require an idempotent consumer using business `eventId` deduplication."
        },
        {
          question: "What happens if `Topic` partition count increases from 6 to 12 while producers key by `murmur2(userId) % N`?",
          answer: "`user_42` hashes to a different partition after expansion, so new events on the new partition can be consumed before older events still waiting in the original partition—temporarily breaking per-key ordering."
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
        "Consumers sharing a `group.id` split topic partitions one-to-one via a Group Coordinator and save offsets to `__consumer_offsets`. Use `CooperativeStickyAssignor` to avoid stop-the-world rebalances, and finish each poll batch within `max.poll.interval.ms`.",
      whyItExists:
        "Consumer outages and duplicate-processing storms often happen when a slow database query causes a consumer to miss `max.poll.interval.ms`—triggering endless group rebalances that freeze every partition under legacy eager assignors.",
      whatItIs:
        "How consumer groups coordinate partitions, commit offsets, and stay alive:\n\n" +
        "1. **Partition Ownership & Offset Commits**:\n" +
        "   • The **Group Coordinator** broker assigns each partition in a topic to at most one consumer in the group.\n" +
        "   • Consumers save their current offset into the compacted `__consumer_offsets` topic (disable `enable.auto.commit=false` and commit manually after DB writes succeed).\n\n" +
        "2. **Eager vs Cooperative Rebalancing**:\n" +
        "   • **Eager (`RangeAssignor`)**: When one pod restarts or scales, *all* consumers drop all partitions and pause until every consumer rejoins—a stop-the-world outage.\n" +
        "   • **Cooperative (`CooperativeStickyAssignor`)**: Only the specific partitions moving to a new pod are revoked and reassigned, letting all other partitions keep processing uninterrupted.\n" +
        "   • **Kafka 4.0 (KIP-848)**: Moves assignment logic server-side to the coordinator so large groups rebalance per-partition without client sync storms.\n\n" +
        "3. **The Two Liveness Timers (`session.timeout.ms` vs `max.poll.interval.ms`)**:\n" +
        "   • A background **Heartbeat Thread** sends pings every `heartbeat.interval.ms` to prove the pod hasn't crashed (`session.timeout.ms`, e.g., 45s).\n" +
        "   • Meanwhile, `max.poll.interval.ms` (default 5 minutes) measures how long your main thread takes between `poll()` calls. Even if heartbeats stay healthy, a 6-minute batch gets the consumer evicted and causes duplicate reprocessing.",
      mentalModel:
        "The Heartbeat Thread tells the Group Coordinator 'my pod is still powered on' (`session.timeout.ms`), while `max.poll.interval.ms` proves 'my processing loop is actually making progress.' A slow 6-minute database lock keeps the pod powered on yet still gets it kicked out for stalling.",
      internalWorking:
        "1. Consumer joins group -> Coordinator runs `JoinGroup` / `SyncGroup` (or KIP-848 incremental protocol) to distribute partitions.\n" +
        "2. Consumer polls a batch up to `max.poll.records`, processes records, and commits offsets to `__consumer_offsets`.\n" +
        "3. With **Static Membership** (`group.instance.id`), a pod restarting within `session.timeout.ms` keeps its exact partitions without triggering a rebalance at all.",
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
          "Combines manual commits, smaller `max.poll.records`, and `CooperativeStickyAssignor` (plus optional `group.instance.id` for StatefulSets) so rolling deploys and brief restarts avoid full-group stalls."
      },
      tradeoffs:
        "• **Advantages:** Cooperative rebalancing and static membership eliminate global processing pauses during Kubernetes rolling deployments.\n" +
        "• **Limitations & Pitfalls:** Lowering `max.poll.records` (for example, `500 -> 50`) prevents `max.poll.interval.ms` timeouts on slow APIs, but increases commit frequency slightly.",
      usedInProduction:
        "Production Kubernetes services pair `CooperativeStickyAssignor` with `enable.auto.commit=false`, tuned `max.poll.records`, and Static Membership (`group.instance.id`) on StatefulSets.",
      importantTakeaways: [
        "If processing `max.poll.records` takes longer than `max.poll.interval.ms`, your consumer triggers a rebalance death spiral.",
        "Use `CooperativeStickyAssignor` (or KIP-848 in Kafka 4.0) to avoid stop-the-world rebalances.",
        "Never `Thread.sleep` for long error retries on the poll thread—route failures to retry or dead-letter topics instead."
      ],
      followUpQuestions: [
        {
          question: "How does `auto.offset.reset=earliest vs latest` behave for an EXISTING Consumer Group?",
          answer: "`auto.offset.reset` only applies when no committed offset exists in `__consumer_offsets` (a brand-new group or a group whose offsets expired after `offsets.retention.minutes`). An existing group with a saved offset always resumes from its committed offset."
        },
        {
          question: "What happens if Consumer commits offset synchronously (`commitSync`) after every single message vs batch?",
          answer: "Committing synchronously after every single message kills throughput because every record waits on a broker network round-trip. Committing once per polled batch (or `commitAsync()` in the loop with `commitSync()` on shutdown) keeps throughput high and offsets safe."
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
        "Each partition has one Leader and multiple Followers, and followers caught up within `replica.lag.time.max.ms` form the In-Sync Replicas (ISR). For zero data loss, combine `replication.factor=3`, `min.insync.replicas=2`, `acks=all`, and `unclean.leader.election.enable=false`.",
      whyItExists:
        "With `acks=1`, Kafka confirms a write as soon as the leader appends it; if that leader crashes a millisecond later before followers copy the record, acknowledged data is permanently lost. Similarly, promoting a stale out-of-sync follower can silently overwrite committed history.",
      whatItIs:
        "How Kafka replication settings work together to prevent data loss:\n\n" +
        "1. **Leader, Followers, and ISR**:\n" +
        "   • With `replication.factor=3`, every partition lives on 3 brokers: 1 Leader (handles reads/writes) and 2 Followers (pull records from the leader).\n" +
        "   • Any follower that keeps up within `replica.lag.time.max.ms` (default 30s) stays in the **ISR (In-Sync Replicas)** list.\n\n" +
        "2. **Producer `acks` Guarantees**:\n" +
        "   • `acks=0`: Producer doesn't wait at all—fastest, drops messages on any network or broker failure.\n" +
        "   • `acks=1`: Leader writes locally and responds immediately—loses acknowledged data if the leader crashes before followers fetch it.\n" +
        "   • `acks=all` (same as `acks=-1`): Leader waits until every replica currently in the ISR has written the batch.\n\n" +
        "3. **Why `acks=all` Needs `min.insync.replicas=2`**:\n" +
        "   • If 2 followers go down, the ISR shrinks to just `[Leader]`, so `acks=all` alone would still acknowledge a single-copy write!\n" +
        "   • Setting `min.insync.replicas=2` forces the broker to reject `acks=all` writes with `NotEnoughReplicasException` whenever fewer than 2 replicas are in sync.\n\n" +
        "4. **Blocking Stale Leaders (`unclean.leader.election.enable=false`)**:\n" +
        "   • Keeps Kafka from promoting a lagging non-ISR follower if all ISR brokers fail—preferring brief unavailability over silent data corruption.",
      mentalModel:
        "The **High Watermark (HW)** is the furthest message offset safely written by every replica in the ISR. Consumers are never allowed to read past the High Watermark, just like a team only publishes a chapter after at least two editors hold matching backup copies.",
      internalWorking:
        "1. Producer sends a batch with `acks=all` to the partition Leader.\n" +
        "2. Leader appends the batch locally (advancing its Log End Offset) and checks that `ISR.size() >= min.insync.replicas`.\n" +
        "3. ISR followers fetch the batch and send their updated offsets back on the next fetch request, advancing the partition's **High Watermark**.\n" +
        "4. Once all current ISR members acknowledge, the Leader replies success to the producer and allows consumers to read up to the new High Watermark.",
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
          "With `RF=3` and `min.insync.replicas=2`, one broker can crash or restart while writes keep succeeding on 2 replicas. If 2 brokers fail at once, writes fail fast with `NotEnoughReplicasException` instead of risking silent data loss."
      },
      tradeoffs:
        "• **Advantages:** Guarantees every acknowledged event survives single-broker or single-AZ failure without data loss.\n" +
        "• **Limitations & Pitfalls:** Setting `min.insync.replicas=3` when `replication.factor=3` leaves zero fault tolerance—even one planned broker restart blocks all `acks=all` writes! Always keep `replication.factor - min.insync.replicas >= 1`.",
      usedInProduction:
        "Mission-critical financial, order, and CDC clusters on Confluent Cloud and Amazon MSK deploy across 3 Availability Zones with `replication.factor=3`, `min.insync.replicas=2`, `acks=all`, and `unclean.leader.election.enable=false`.",
      importantTakeaways: [
        "Use `RF=3`, `min.insync.replicas=2`, `acks=all`, and `unclean.leader.election.enable=false` for zero-data-loss topics.",
        "`acks=all` without `min.insync.replicas >= 2` still loses data if the ISR shrinks to 1.",
        "Consumers can only read committed records up to the partition's High Watermark."
      ],
      followUpQuestions: [
        {
          question: "How does `Rack Awareness` (`broker.rack`) tie into `replication.factor=3`?",
          answer: "Setting `broker.rack=us-east-1a/1b/1c` tells Kafka to spread the 3 replicas of each partition across 3 separate Availability Zones so an entire AZ outage only takes down 1 replica."
        },
        {
          question: "When would anyone set `unclean.leader.election.enable=true`?",
          answer: "Only in availability-first telemetry or log streams where accepting new writes immediately matters more than losing the last few seconds of un-replicated events if all ISR brokers go offline."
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
        "At-Most-Once commits offsets before processing (losing events on crash), while At-Least-Once processes first and commits later (replaying duplicates on crash). Kafka Exactly-Once Semantics (EOS) guarantees atomic read-process-write strictly within Kafka topics, not across external databases like PostgreSQL.",
      whyItExists:
        "Distributed message pipelines naturally face a trade-off between losing messages and processing duplicates after a crash. Teams often assume turning on Kafka EOS automatically prevents duplicate side effects in PostgreSQL or payment APIs, leading to silent double-writes in production.",
      whatItIs:
        "How the three delivery guarantees work and where Kafka EOS stops:\n\n" +
        "1. **At-Most-Once (Commit First, Process Second)**:\n" +
        "   • The consumer commits offset `100` immediately upon `poll()` and then processes the record. If the pod crashes mid-processing, offset `100` is skipped forever.\n\n" +
        "2. **At-Least-Once (Process First, Commit Second — Default)**:\n" +
        "   • The consumer processes the record, writes to the database, and then commits offset `100`. If it crashes right before committing, the next consumer re-reads offset `100` and produces a duplicate.\n\n" +
        "3. **Kafka Exactly-Once Semantics (Kafka-to-Kafka Only)**:\n" +
        "   • Works for pipelines that read from a Kafka topic, transform in memory (or Kafka Streams), and write back to a Kafka topic.\n" +
        "   • The producer uses `enable.idempotence=true` plus a `transactional.id` so the Transaction Coordinator atomically commits both the output messages and `__consumer_offsets` in a single transaction.\n" +
        "   • Downstream consumers set `isolation.level=read_committed` so they skip aborted or uncommitted messages.\n\n" +
        "4. **What Happens With PostgreSQL or External APIs**:\n" +
        "   • Kafka's Transaction Coordinator cannot roll back a PostgreSQL `INSERT` or an HTTP call to Stripe. For external side effects, use **At-Least-Once + Idempotent Consumer** (unique constraint on `eventId`) or the **Transactional Outbox** pattern.",
      mentalModel:
        "Kafka EOS can lock two envelopes inside Kafka's own vault (`output topic` and `__consumer_offsets`) so both succeed or fail together, but Kafka cannot reach outside the building to lock a PostgreSQL row or a Stripe charge inside that same vault.",
      internalWorking:
        "1. Producer calls `initTransactions()` -> Transaction Coordinator bumps the producer's epoch and fences out any zombie instance using the same `transactional.id`.\n" +
        "2. Producer writes transformed records to `enriched-orders` and sends consumer offsets via `sendOffsetsToTransaction(...)`.\n" +
        "3. On `commitTransaction()`, the coordinator writes a `COMMIT` marker to both the output partitions and `__consumer_offsets`.\n" +
        "4. `read_committed` consumers buffer messages up to the **Last Stable Offset (LSO)** and only expose records whose transaction has committed.",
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
          "Consumers reading transactional topics must set `isolation.level=read_committed`; otherwise the default `read_uncommitted` mode reads records from aborted transactions too."
      },
      tradeoffs:
        "• **Advantages:** Eliminates duplicate output events and stale offset commits in Kafka-to-Kafka streaming topologies.\n" +
        "• **Limitations & Pitfalls:** Two-phase transaction markers add latency (consumers must wait until `commitTransaction()` advances the Last Stable Offset), and EOS never spans external databases or REST calls.",
      usedInProduction:
        "Kafka Streams applications enable `processing.guarantee=exactly_once_v2` for aggregations and topic-to-topic enrichment, while Spring/Postgres microservices rely on At-Least-Once plus an idempotency-key table.",
      importantTakeaways: [
        "Kafka EOS (`transactional.id` + `read_committed`) guarantees exactly-once only for Kafka-to-Kafka flows.",
        "For PostgreSQL or external APIs, stick to At-Least-Once plus an Idempotent Consumer (`UNIQUE(event_id)`).",
        "Always pair transactional producers with `isolation.level=read_committed` on downstream consumers."
      ],
      followUpQuestions: [
        {
          question: "What happens if a Zombie Producer wakes up after a network partition carrying an old `transactional.id`?",
          answer: "When the replacement instance calls `initTransactions()`, the Transaction Coordinator increments the Producer Epoch. Any late writes from the old zombie instance carry the outdated epoch and are immediately rejected with `ProducerFencedException`."
        },
        {
          question: "Why does one stuck open/uncommitted transaction stall ALL downstream `read_committed` consumers?",
          answer: "To preserve strict offset order, `read_committed` consumers cannot read past the Last Stable Offset (LSO)—the offset of the oldest open transaction—until that transaction commits or aborts."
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
        "Schema Registry stores versioned Avro, Protobuf, or JSON schemas centrally so producers only prefix each binary message with a 5-byte Schema ID instead of repeating field names. It validates compatibility rules (`BACKWARD`, `FORWARD`, `FULL`) before publishing to block breaking changes.",
      whyItExists:
        "In an asynchronous event bus, topics retain days of older V1 events alongside live V2 events. Without schema enforcement, a producer renaming a field or changing a type from integer to string silently crashes downstream consumers at runtime.",
      whatItIs:
        "How Schema Registry shrinks payloads and keeps producers and consumers compatible:\n\n" +
        "1. **5-Byte Wire Format (Smaller Payloads)**:\n" +
        "   • Instead of sending verbose JSON field names in every event, the producer registers the schema once in Schema Registry's `_schemas` topic and receives an integer ID (such as `42`).\n" +
        "   • Each Kafka record value starts with a 5-byte header (`0x00` magic byte + 4-byte Schema ID `42`) followed by compact Avro or Protobuf bytes—often 3x–5x smaller than JSON.\n" +
        "   • Consumers fetch Schema `42` once, cache it in local memory, and deserialize every matching message.\n\n" +
        "2. **Compatibility Modes & Upgrade Order**:\n" +
        "   • **`BACKWARD` (Default)**: New V2 consumers can read both old V1 and new V2 messages. Safe changes: delete optional fields, or add new fields *with a default value*. **Upgrade consumers first**, then producers.\n" +
        "   • **`FORWARD`**: Old V1 consumers can still read new V2 messages. Safe changes: add fields freely, or delete optional fields that had defaults. **Upgrade producers first**, then consumers.\n" +
        "   • **`FULL`**: Both backward and forward compatible (only add or delete optional fields that have defaults). **Upgrade producers and consumers in any order.**\n\n" +
        "3. **Transitive Modes**:\n" +
        "   • Standard `BACKWARD` only checks V2 against V1. Use `BACKWARD_TRANSITIVE` or `FULL_TRANSITIVE` when consumers replay older topics spanning V1, V2, and V3.",
      mentalModel:
        "Instead of printing the entire glossary inside every mailed envelope, producers stamp `[Schema #42]` on the front and send compact values inside. Schema Registry acts like a bouncer at the door, blocking any new schema edition that drops a required field without a fallback.",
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
          "Adding `couponCode` without `\"default\": null` fails `BACKWARD` compatibility at CI or publish time because a V2 consumer reading an older V1 record wouldn't know what value to assign."
      },
      tradeoffs:
        "• **Advantages:** Prevents breaking contract changes before messages hit Kafka, shrinks network and disk footprints, and keeps clients working through brief Schema Registry restarts via local schema caching.\n" +
        "• **Limitations & Pitfalls:** Adds another service to deploy and run in CI/CD, and developers cannot casually rename fields or change primitive types in place—they must add a new optional field and deprecate the old one.",
      usedInProduction:
        "Data-intensive organizations standardize on Protobuf or Avro with Schema Registry (`BACKWARD_TRANSITIVE` or `FULL_TRANSITIVE`), CI schema checks, and Dead Letter Topics for unexpected payloads.",
      importantTakeaways: [
        "Always add a default value when introducing a new Avro field so V2 consumers can still read V1 events.",
        "Under `BACKWARD` mode, upgrade consumers before producers; under `FULL` mode, deploy in any order.",
        "Use `*_TRANSITIVE` modes when topics retain multiple historical schema versions."
      ],
      followUpQuestions: [
        {
          question: "How can one single Kafka topic safely carry multiple distinct event types (`OrderCreated`, `OrderCancelled`) with Schema Registry?",
          answer: "Change `value.subject.name.strategy` from the default `TopicNameStrategy` to `RecordNameStrategy` or `TopicRecordNameStrategy`, so Schema Registry tracks compatibility per event type instead of forcing one schema per topic."
        },
        {
          question: "Why use `Protobuf` vs `Avro` in modern Kafka microservices?",
          answer: "Avro produces the smallest wire payloads (since field tags aren't sent) and integrates smoothly with Spark/Hadoop data lakes, while Protobuf excels when teams already share `.proto` contracts across gRPC services and want explicit field numbers (`= 1, 2, 3`)."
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
        "Kafka Streams is a Java library (requiring no separate Spark or Flink cluster) that builds stateful transformations using `KStream` (event log) and `KTable` (latest value per key) backed by RocksDB. Kafka Connect with Debezium CDC tails database transaction logs so outbox writes stream into Kafka reliably.",
      whyItExists:
        "Running a separate Spark or Flink cluster is overkill for microservice-level windowed counts and enrichments, and dual-writing to a relational database and Kafka in application code causes silent inconsistency when one write fails.",
      whatItIs:
        "How Kafka Streams models state and how Debezium CDC bridges databases to Kafka:\n\n" +
        "1. **Stream-Table Duality (`KStream` vs `KTable` vs `GlobalKTable`)**:\n" +
        "   • **`KStream`**: Treats each record as an independent event (`INSERT`—such as `+$50 deposit`, `-$20 withdrawal`).\n" +
        "   • **`KTable`**: Materializes an upsert table keeping only the latest value per key (`Alice -> $30`), where a `null` value deletes the key.\n" +
        "   • **`GlobalKTable`**: Copies all partitions of a small lookup topic (like currency rates) onto every application instance so you can join on non-key fields without repartitioning.\n\n" +
        "2. **Embedded RocksDB State & Standby Recovery**:\n" +
        "   • Stateful operations like 5-minute fraud windows write locally to an embedded **RocksDB** key-value store on disk and back every change to a compacted Kafka **changelog topic**.\n" +
        "   • If a pod dies, a replacement pod restores RocksDB from the changelog (or promotes a warm standby if `num.standby.replicas=1`).\n\n" +
        "3. **Kafka Connect + Debezium CDC (Transactional Outbox)**:\n" +
        "   • Instead of dual-writing DB + Kafka in code, the service saves its business row and an `outbox` row inside one ACID SQL transaction.\n" +
        "   • Debezium reads the PostgreSQL WAL or MySQL Binlog directly and publishes the outbox event to Kafka automatically.",
      mentalModel:
        "`KStream` is your bank statement showing every deposit and withdrawal line by line; `KTable` is your current account balance screen showing the latest total per customer. Both come from the exact same underlying log.",
      internalWorking:
        "1. Kafka Streams splits topology work into **Stream Tasks**, one per input partition, each owning its local RocksDB instance.\n" +
        "2. Every write to RocksDB is mirrored to a compacted Kafka changelog topic so state survives container restarts.\n" +
        "3. In Debezium CDC, PostgreSQL logical replication slots stream committed WAL entries to Kafka Connect, bypassing polling queries and ensuring zero missed committed rows.",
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
          "Counts card transactions in 5-minute windows stored locally in RocksDB (backed by a Kafka changelog topic), with a 30-second grace period so slightly late events still land in the right window."
      },
      tradeoffs:
        "• **Advantages:** Kafka Streams runs directly inside standard microservice pods with no extra cluster to manage, and Debezium CDC eliminates dual-write failures cleanly.\n" +
        "• **Limitations & Pitfalls:** Terabyte-scale multi-way joins or ad-hoc SQL analytics over Kafka + data lakes fit Apache Flink better than embedded Kafka Streams, and large RocksDB stores require local SSDs plus `num.standby.replicas=1` to avoid slow changelog rebuilds on failover.",
      usedInProduction:
        "Spring Boot/PostgreSQL microservices use Kafka Connect + Debezium for the Transactional Outbox pattern, while real-time fraud scoring and event enrichment pipelines run Kafka Streams.",
      importantTakeaways: [
        "`KStream` models an immutable event log; `KTable` models the latest materialized state per key.",
        "Configure `num.standby.replicas=1` in Kafka Streams so failover switches to a warm RocksDB replica in seconds.",
        "Use Debezium CDC over the PostgreSQL WAL or MySQL Binlog to implement a reliable Transactional Outbox."
      ],
      followUpQuestions: [
        {
          question: "What causes a `Repartition` topic inside Kafka Streams?",
          answer: "Calling `.selectKey(...)` or `.map(...)` to change a record's key before `.groupByKey()` or `.join()` forces Kafka Streams to auto-create an internal repartition topic so records sharing the new key co-locate on the same partition."
        },
        {
          question: "How does Debezium Outbox EventRouter keep `outbox` SQL tables tiny cleanly?",
          answer: "The microservice can insert into the `outbox` table and immediately delete the row inside the same SQL transaction—Debezium still captures the `INSERT` event from the database WAL while keeping the table empty."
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
        "Wrap deserializers in `ErrorHandlingDeserializer` so corrupt poison-pill records route straight to a Dead Letter Topic (`topic.DLT`) instead of crashing `poll()` forever. Use non-blocking `@RetryableTopic` retries for transient errors, and MirrorMaker 2 for multi-region replication.",
      whyItExists:
        "If one malformed JSON or Avro payload throws an uncaught `DeserializationException` inside `poll()`, the consumer never commits the offset and replays that same broken record forever—halting an entire partition at 3 AM.",
      whatItIs:
        "How to handle poison pills, staged retries, and cross-region replication safely:\n\n" +
        "1. **Catch Poison Pills Before `@KafkaListener` (`ErrorHandlingDeserializer`)**:\n" +
        "   • A standard deserializer throws before your listener method even runs, trapping the consumer at that offset.\n" +
        "   • `ErrorHandlingDeserializer` catches bad bytes, attaches the exception in Kafka headers, and hands the record to your error handler so it goes straight to `orders.events.DLT` with zero wasted retries.\n\n" +
        "2. **Non-Blocking Retries (`@RetryableTopic`) for Transient Outages**:\n" +
        "   • When a downstream database or API is temporarily down, retrying in memory for minutes blocks every healthy customer behind that record and triggers `max.poll.interval.ms` rebalances.\n" +
        "   • Non-blocking retry forwards failed records through staged topics (`orders-retry-5000` -> `orders-retry-10000` -> `orders.DLT`) and commits the original offset immediately so valid traffic keeps moving.\n\n" +
        "3. **Multi-Region Disaster Recovery (MirrorMaker 2 / Cluster Linking)**:\n" +
        "   • **MirrorMaker 2 (MM2)** replicates topics between regions (such as `us-east` <-> `eu-west`) and periodically writes offset checkpoints so failing over a consumer group resumes near the right spot even though numeric offsets differ across clusters.",
      mentalModel:
        "One broken-down car in Lane 1 should not freeze 50,000 cars behind it. Put an immediate tow ramp (`ErrorHandlingDeserializer` + DLT) onto the shoulder so Lane 1 keeps moving at full speed.",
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
          "Excludes `SerializationException` and `DeserializationException` from retries so poison pills jump straight to `@DltHandler`. Pair this with `ErrorHandlingDeserializer` in consumer properties so malformed bytes never crash before reaching the listener."
      },
      tradeoffs:
        "• **Advantages:** Keeps healthy partitions unblocked during malformed-message incidents and transient downstream outages.\n" +
        "• **Limitations & Pitfalls:** Non-blocking retry topics relax strict per-key ordering because an older failed event moves to `retry-5000` while a newer event on the main topic succeeds first; if strict order is mandatory, reject out-of-order updates in your DB using monotonic `event_version` checks.",
      usedInProduction:
        "Uber (`uForwarder` async retry topics), Spring Kafka `@RetryableTopic` services, and global FinTech active-active pipelines running MirrorMaker 2 or Confluent Cluster Linking.",
      importantTakeaways: [
        "Always wrap deserializers in `ErrorHandlingDeserializer` so poison pills route directly to the DLT.",
        "Use `@RetryableTopic` for transient outages to keep main partitions moving without exceeding `max.poll.interval.ms`.",
        "Remember that non-blocking retries trade strict per-key ordering for availability—guard state with version checks if order matters."
      ],
      followUpQuestions: [
        {
          question: "How do you safely replay messages from a Dead Letter Topic (`DLT`) after fixing the consumer bug?",
          answer: "Inspect the DLT headers (`kafka_dlt-exception-message`, original topic, and offset), deploy the schema or code fix, and run an idempotent DLT replay job to republish fixed records back to the primary topic."
        },
        {
          question: "Why can't MirrorMaker 2 Active-Active multi-region keep identical numeric partition offsets across Cluster A and Cluster B?",
          answer: "Events produced concurrently in Region A and Region B arrive and interleave in different orders in each cluster. MM2 emits translated `__consumer_offsets` checkpoints (`OffsetSyncs`) to map consumer group progress safely during failover."
        }
      ],
      relatedTopics: [
        { title: "Kafka Consumer Groups & max.poll.interval.ms", id: "kf-phase2-4" },
        { title: "Consumer Lag & Partition Skew", id: "kf-ops-1" }
      ]
    }
  }
];
