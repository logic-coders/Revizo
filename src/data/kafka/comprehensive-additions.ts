import { Question } from "@/types";

export const kafkaComprehensiveAdditions: Question[] = [
  {
    id: "kf-leader-election-unclean",
    question:
      "How does Kafka Controller & Partition Leader Election work, and what is Unclean Leader Election (`unclean.leader.election.enable`)?",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-14",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "In Kafka, an active Controller broker watches cluster health and promotes an up-to-date follower from the In-Sync Replicas (ISR) whenever a partition leader fails. If every ISR replica is down, `unclean.leader.election.enable=true` lets an out-of-sync follower become leader—trading potential data loss for availability.",
      whyItExists:
        "A partition can only accept reads and writes through its single leader broker, so when that broker crashes, traffic stalls until a replacement is chosen. Without strict rules on which follower can take over, a lagging broker could overwrite committed messages and silently corrupt downstream state.",
      mentalModel:
        "Think of the ISR as a team of backup pilots who have read every single page of the flight log up to the last few seconds. Normal leader election picks one of those up-to-date pilots; unclean leader election lets a trainee who missed the last three chapters take the controls just to keep the plane moving.",
      whatItIs:
        "How Kafka coordinates cluster leadership and handles partition failover:\n\n" +
        "1. **The Active Controller (KRaft Quorum vs Legacy ZooKeeper)**:\n" +
        "   • Every Kafka cluster has one active **Controller** responsible for tracking broker liveness, shrinking or expanding the ISR, and electing partition leaders.\n" +
        "   • In legacy ZooKeeper mode, brokers raced to create an ephemeral `/controller` node, and a newly elected controller had to reload all cluster metadata from ZooKeeper (taking seconds to minutes).\n" +
        "   • In **KRaft mode** (Kafka 3.3+ / mandatory in 4.0), a Raft quorum of 3 or 5 controller nodes keeps the cluster metadata log replicated in memory, so controller failover happens in milliseconds.\n\n" +
        "2. **ISR Shrinking, Expanding & Clean Leader Election**:\n" +
        "   • Each follower continuously fetches records from the partition leader. If a follower falls behind by more than `replica.lag.time.max.ms` (default 30 seconds), the leader removes it from the **In-Sync Replicas (ISR)** list.\n" +
        "   • For example, suppose Partition 0 has replicas `[Broker 1 (Leader), Broker 2, Broker 3]`, all at offset 500, and `ISR = [1, 2, 3]`. If Broker 1 crashes, the active Controller immediately picks Broker 2 (or 3) from the ISR, bumps the **leader epoch**, and broadcasts the new `LeaderAndIsr` metadata to all brokers.\n\n" +
        "3. **Unclean Leader Election (`unclean.leader.election.enable`)**:\n" +
        "   • Suppose Broker 3 fell out of the ISR at offset 450 (`ISR = [1, 2]`), and then both Broker 1 and Broker 2 crash.\n" +
        "   • With `unclean.leader.election.enable=false` (the safe default since Kafka 0.11), Partition 0 stays **offline** until Broker 1 or 2 comes back online, preserving zero data loss.\n" +
        "   • With `unclean.leader.election.enable=true`, the Controller promotes out-of-sync Broker 3 as leader. Any records between offsets 451 and 500 that only Brokers 1 and 2 had are permanently lost, and when Broker 1 returns, it truncates its log back to 450 to match the new leader.",
      internalWorking:
        "1. Brokers send periodic heartbeats to the KRaft active Controller (`broker.heartbeat.interval.ms`). Missing heartbeats past `broker.session.timeout.ms` (default 9s) marks the broker fenced/offline.\n" +
        "2. The Controller scans every partition led by the failed broker, selects the first alive replica in the current ISR list, increments the partition's `leaderEpoch`, and writes a `PartitionChangeRecord` to the `__cluster_metadata` Raft log.\n" +
        "3. Surviving brokers receive the metadata update, stop fetching from the dead leader, and truncate any uncommitted tail beyond the new leader's High Watermark using the `OffsetsForLeaderEpoch` protocol.\n" +
        "4. Producers and consumers receive `NOT_LEADER_OR_FOLLOWER`, refresh their metadata cache, and route requests to the newly elected leader.",
      codeDemo: {
        language: "text",
        code: `# 1. Inspect current Leader, Replicas, and ISR for a topic:
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --describe --topic payments-events

# Output example:
# Topic: payments-events  Partition: 0  Leader: 2  Replicas: 1,2,3  Isr: 2,3

# 2. Enforce strict durability on a critical financial topic (default is false):
kafka-configs.sh --bootstrap-server localhost:9092 \\
  --alter --entity-type topics --entity-name payments-events \\
  --add-config unclean.leader.election.enable=false,min.insync.replicas=2

# 3. Trigger controlled preferred leader rebalance after failed broker recovers:
kafka-leader-election.sh --bootstrap-server localhost:9092 \\
  --election-type PREFERRED --all-topic-partitions`,
        explanation:
          "Keeping `unclean.leader.election.enable=false` alongside `min.insync.replicas=2` ensures no out-of-sync follower ever overwrites committed messages. Once a crashed broker rejoins and catches up to the ISR, `PREFERRED` leader election restores balanced leadership across the cluster."
      },
      flowDiagram: {
        title: "Kafka Partition Leader Failover & Unclean Election Decision",
        subtitle: "How the Active Controller elects a new leader when the current leader fails",
        steps: [
          {
            step: 1,
            title: "Leader Broker Stops Heartbeating",
            desc: "KRaft Controller detects missed heartbeats past `broker.session.timeout.ms` and fences the dead broker",
            icon: "💥"
          },
          {
            step: 2,
            title: "Controller Checks Current ISR List",
            desc: "Inspects surviving replicas for each affected partition in `__cluster_metadata`",
            icon: "🔍",
            highlight: true
          }
        ],
        branches: {
          condition: "Is at least one ISR replica alive?",
          options: [
            {
              label: "Yes — Clean ISR Election",
              color: "green",
              steps: [
                {
                  step: "CLEAN",
                  title: "Promote First Alive ISR Replica",
                  desc: "Bumps `leaderEpoch`, updates metadata in milliseconds, zero committed data lost",
                  icon: "✅"
                }
              ]
            },
            {
              label: "No — ISR Empty & unclean=false",
              color: "amber",
              steps: [
                {
                  step: "WAIT",
                  title: "Partition Stays Offline",
                  desc: "Rejects produce/fetch until a former ISR broker recovers (`OfflinePartitionsCount > 0`)",
                  icon: "🛑"
                }
              ]
            },
            {
              label: "No — ISR Empty & unclean=true",
              color: "red",
              steps: [
                {
                  step: "UNCLEAN",
                  title: "Promote Out-of-Sync Follower",
                  desc: "Restores availability immediately, but permanently loses un-replicated tail records",
                  icon: "⚠️"
                }
              ]
            }
          ]
        }
      },
      tradeoffs:
        "• **Advantages (`unclean=false`):** Guarantees zero silent data loss and preserves `acks=all` durability guarantees during multi-broker outages.\n" +
        "• **Limitations & Pitfalls:** If all ISR brokers go down simultaneously (for example, a rack power loss), affected partitions stay unavailable until at least one ISR broker recovers. Setting `unclean=true` avoids downtime for non-critical telemetry logs, but breaks consumer offset continuity and causes data loss.",
      usedInProduction:
        "Payment ledgers, order pipelines, and event-sourced systems always enforce `unclean.leader.election.enable=false` with `replication.factor=3` and `min.insync.replicas=2` spread across 3 Availability Zones. High-volume clickstream or metrics topics occasionally enable unclean election when uptime matters more than losing a few seconds of logs.",
      importantTakeaways: [
        "KRaft replaces ZooKeeper with an in-memory Raft metadata quorum, cutting controller failover from minutes to milliseconds.",
        "Normal leader election only chooses from the ISR (`replica.lag.time.max.ms` controls who stays in sync).",
        "Keep `unclean.leader.election.enable=false` for any business-critical topic; enable it only when availability outweighs data loss."
      ],
      followUpQuestions: [
        {
          question: "What is Preferred Leader Election and why does `auto.leader.rebalance.enable` matter?",
          answer: "The first broker listed in a partition's `Replicas` array is its preferred leader. After a broker restarts and rejoins the ISR, leadership does not automatically move back unless `auto.leader.rebalance.enable=true` (default) triggers a preferred election—otherwise one broker can end up leading too many partitions."
        },
        {
          question: "How does `leaderEpoch` prevent data corruption compared to relying only on High Watermark?",
          answer: "Older Kafka relied solely on High Watermark, which could lag behind and cause a restarted follower to truncate committed data or diverge silently. Every leader change now increments `leaderEpoch`, allowing followers to query `OffsetsForLeaderEpoch` and truncate precisely at the divergence point."
        }
      ],
      relatedTopics: [
        { title: "ISR, acks=all & min.insync.replicas", id: "kf-phase2-5" },
        { title: "ZooKeeper vs KRaft Controller Quorum", id: "kf-phase2-2" },
        { title: "High Watermark (HW) vs Log End Offset (LEO)", id: "kf-exp-3" }
      ]
    }
  },
  {
    id: "kf-connect-1",
    question:
      "What is Kafka Connect, and how do Source and Sink Connectors, Workers, and Tasks scale data pipelines?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-14",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Kafka Connect is a declarative framework for streaming data between Kafka and external systems like databases, S3, or Elasticsearch without writing custom producer/consumer code. You deploy JSON connector configs, and Connect Workers distribute parallel Tasks across a cluster automatically.",
      whyItExists:
        "Writing custom Kafka producers and consumers for every database, S3 bucket, and search index forces teams to re-implement offset tracking, schema conversion, retries, and scaling from scratch. Kafka Connect standardizes all of those operational concerns into reusable plugins.",
      mentalModel:
        "Think of Kafka Connect as a shipping logistics company: a Connector is the contract describing where goods come from or go, Workers are the warehouse buildings running the JVM processes, and Tasks are the individual forklifts doing the actual parallel loading.",
      whatItIs:
        "How Kafka Connect's building blocks work together:\n\n" +
        "1. **Source vs Sink Connectors**:\n" +
        "   • **Source Connectors** pull data from an external system (such as PostgreSQL via Debezium CDC or an S3 bucket) and produce records into Kafka topics.\n" +
        "   • **Sink Connectors** consume records from Kafka topics and write them to an external target (such as Snowflake, Elasticsearch, or S3).\n\n" +
        "2. **Connectors, Tasks & Workers (How Scaling Works)**:\n" +
        "   • A **Connector** is a logical job definition (for example, `pg-orders-source`). It does not copy data itself; it inspects the source/sink and splits the work into parallel **Tasks** up to `tasks.max`.\n" +
        "   • A **Task** is the stateless execution unit that moves rows or batches. For example, a JDBC Sink Connector with `tasks.max=6` reading a 6-partition topic spawns 6 Tasks, each handling one partition.\n" +
        "   • **Workers** are the JVM processes running Tasks. In **Standalone mode**, one worker holds everything locally (dev only). In **Distributed mode**, multiple workers form a cluster using Kafka's consumer group protocol—if one worker crashes, its Tasks rebalance onto surviving workers automatically.\n\n" +
        "3. **Internal Topics & Single Message Transforms (SMTs)**:\n" +
        "   • Distributed workers coordinate state through three compacted internal Kafka topics: `connect-configs` (connector configs), `connect-offsets` (source checkpoints), and `connect-status` (running/failed state).\n" +
        "   • **Converters** (`AvroConverter`, `JsonConverter`) serialize keys and values, while **SMTs** apply lightweight per-record edits (like masking PII fields or routing topics) in flight without needing a Kafka Streams job.",
      internalWorking:
        "1. You POST a JSON config to any Distributed Worker's REST API (`POST /connectors`).\n" +
        "2. The request forwards to the cluster's leader worker, which writes the config to the compacted `connect-configs` topic.\n" +
        "3. All workers consume `connect-configs`, trigger a Connect group rebalance, and assign the Connector and its `N` Tasks across available Worker JVMs.\n" +
        "4. Source Tasks periodically commit source positions (like Postgres WAL LSNs) to `connect-offsets`, while Sink Tasks rely on Kafka consumer offsets in `__consumer_offsets`.",
      codeDemo: {
        language: "json",
        code: `{
  "name": "s3-orders-sink",
  "config": {
    "connector.class": "io.confluent.connect.s3.S3SinkConnector",
    "tasks.max": "4",
    "topics": "orders.events",
    "s3.bucket.name": "company-datalake-prod",
    "format.class": "io.confluent.connect.s3.format.parquet.ParquetFormat",
    "flush.size": "10000",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "io.confluent.connect.avro.AvroConverter",
    "value.converter.schema.registry.url": "http://schema-registry:8081",
    "transforms": "maskEmail,addEnv",
    "transforms.maskEmail.type": "org.apache.kafka.connect.transforms.MaskField$Value",
    "transforms.maskEmail.fields": "customerEmail",
    "transforms.addEnv.type": "org.apache.kafka.connect.transforms.InsertField$Value",
    "transforms.addEnv.static.field": "env",
    "transforms.addEnv.static.value": "prod",
    "errors.tolerance": "all",
    "errors.deadletterqueue.topic.name": "dlq-s3-orders-sink"
  }
}`,
        explanation:
          "Submits a distributed S3 Parquet Sink Connector via `curl -X POST http://connect:8083/connectors`. It runs up to 4 parallel Tasks, masks `customerEmail` with an SMT before writing, and routes bad records to a Dead Letter Queue instead of crashing."
      },
      flowDiagram: {
        title: "Kafka Connect Distributed Architecture & Task Scaling",
        subtitle: "How Workers coordinate configs, offsets, and parallel Tasks across a cluster",
        steps: [
          {
            step: 1,
            title: "POST /connectors REST Config",
            desc: "Submitted to any Worker; persisted in compacted `connect-configs` topic",
            icon: "📄"
          },
          {
            step: 2,
            title: "Connect Group Rebalance",
            desc: "Workers divide Connector + `tasks.max` Tasks evenly across Worker JVMs",
            icon: "⚖️",
            highlight: true
          }
        ],
        branches: {
          condition: "Connector Pipeline Direction",
          options: [
            {
              label: "Source Connector (DB -> Kafka)",
              color: "blue",
              steps: [
                {
                  step: "SRC",
                  title: "Poll External Source + SMT + Converter",
                  desc: "Checkpoints source position in `connect-offsets` and produces to Kafka",
                  icon: "📥"
                }
              ]
            },
            {
              label: "Sink Connector (Kafka -> Target)",
              color: "green",
              steps: [
                {
                  step: "SINK",
                  title: "Consume Partitions + SMT + Batch Write",
                  desc: "Flushes batches to S3/Snowflake/DB and commits `__consumer_offsets`",
                  icon: "📤"
                }
              ]
            }
          ]
        }
      },
      tradeoffs:
        "• **Advantages:** Zero boilerplate code, built-in fault tolerance and Task rebalancing, native Schema Registry support, and dead-letter queue error handling.\n" +
        "• **Limitations & Pitfalls:** SMTs are strictly stateless per-record transforms (you cannot join two topics or aggregate windows—use Kafka Streams/Flink for that), and some Source connectors (like Debezium MySQL/Postgres) are limited to `tasks.max=1` per database to preserve binlog/WAL order.",
      usedInProduction:
        "Engineering teams run Distributed Kafka Connect clusters on Kubernetes (often via Strimzi) to stream Postgres CDC events via Debezium into Kafka and sink them to Snowflake, BigQuery, S3 Parquet data lakes, and OpenSearch.",
      importantTakeaways: [
        "Always run Distributed mode in production (`connect-configs`, `connect-offsets`, `connect-status` with `replication.factor=3` and `cleanup.policy=compact`).",
        "Increasing `tasks.max` beyond the number of topic partitions leaves extra Sink Tasks idle.",
        "Use SMTs for lightweight single-record edits (masking, renaming, routing) and Kafka Streams for joins or stateful aggregations."
      ],
      followUpQuestions: [
        {
          question: "Why does Debezium Source Connector typically run with `tasks.max=1` even on large tables?",
          answer: "A database Write-Ahead Log (WAL) or binlog is a single ordered stream. Running multiple tasks on the same database connection would break transaction ordering, so Debezium uses 1 task per database instance and scales out at the topic partition level downstream."
        },
        {
          question: "How does `IncrementalCooperativeAssignor` improve Kafka Connect rebalances?",
          answer: "Older eager rebalancing stopped every connector task across all workers whenever a single connector was added or a worker restarted. Incremental cooperative rebalancing only moves the affected tasks while healthy connectors keep streaming without interruption."
        }
      ],
      relatedTopics: [
        { title: "Debezium CDC & Transactional Outbox", id: "kf-phase2-8" },
        { title: "Schema Registry & Compatibility Modes", id: "kf-phase2-7" },
        { title: "Log Compaction (cleanup.policy=compact)", id: "kf-exp-1" }
      ]
    }
  },
  {
    id: "kf-spring-boot-integration",
    question:
      "How do you integrate Apache Kafka in Spring Boot (`KafkaTemplate`, `@KafkaListener`, `ConcurrentKafkaListenerContainerFactory`, Manual Ack & `@RetryableTopic`)?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-14",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Spring Boot integrates Kafka via `KafkaTemplate` for producing messages and `@KafkaListener` backed by `ConcurrentKafkaListenerContainerFactory` for consuming them. For production reliability, pair `AckMode.MANUAL_IMMEDIATE` with `ErrorHandlingDeserializer` and `@RetryableTopic` so bad messages never block healthy partitions.",
      whyItExists:
        "Using raw `KafkaProducer` and `KafkaConsumer` loops forces you to manually manage thread pools, poll loops, graceful shutdowns, JSON/Avro serialization, and retry backoffs. Spring Kafka wraps these lifecycle details cleanly while still exposing low-level acknowledgment and concurrency controls.",
      mentalModel:
        "`KafkaTemplate` is your outbound mailroom dispatcher, `ConcurrentKafkaListenerContainerFactory` is the shift manager spinning up worker threads for your partitions, and `@RetryableTopic` is a side conveyor belt that moves problematic packages to timed retry lanes so the main belt never jams.",
      whatItIs:
        "How Spring Boot wires producers, concurrent consumers, and non-blocking retries:\n\n" +
        "1. **Producing with `KafkaTemplate`**:\n" +
        "   • `kafkaTemplate.send(topic, key, payload)` returns a `CompletableFuture<SendResult<K, V>>`, letting you attach async success/failure callbacks without blocking the HTTP request thread.\n" +
        "   • Configure `acks=all` and `enable.idempotence=true` in `application.yml` so retries never create duplicates.\n\n" +
        "2. **Consuming with `@KafkaListener` & `ConcurrentKafkaListenerContainerFactory`**:\n" +
        "   • Each `@KafkaListener` creates a listener container. Setting `concurrency = 3` on a factory spins up **3 consumer threads** in the same group, each polling a subset of partitions.\n" +
        "   • **Key Rule**: `concurrency` must never exceed the topic's partition count—if a topic has 4 partitions and `concurrency = 6`, 2 threads sit completely idle.\n\n" +
        "3. **Manual Acknowledgment (`AckMode.MANUAL_IMMEDIATE`)**:\n" +
        "   • Disable `enable-auto-commit: false` and set `AckMode.MANUAL_IMMEDIATE` on the container factory.\n" +
        "   • Inject `Acknowledgment ack` into your listener and call `ack.acknowledge()` **only after** your database transaction succeeds, guaranteeing at-least-once processing.\n\n" +
        "4. **Non-Blocking Retries with `@RetryableTopic` + `ErrorHandlingDeserializer`**:\n" +
        "   • Wrap deserializers in `ErrorHandlingDeserializer` so malformed JSON/Avro bytes go straight to the Dead Letter Topic (`.dlt`) instead of crashing the poll loop forever.\n" +
        "   • Annotate `@KafkaListener` with `@RetryableTopic(attempts = \"3\", backoff = @Backoff(delay = 2000, multiplier = 2.0))` so transient failures move to `-retry-2000`, `-retry-4000`, and finally `-dlt` without pausing the main partition.",
      internalWorking:
        "1. `ConcurrentKafkaListenerContainerFactory` creates `N` `KafkaMessageListenerContainer` instances (one per concurrency thread), each owning a dedicated `KafkaConsumer`.\n" +
        "2. Each container runs its own `poll()` loop on a background thread and invokes your `@KafkaListener` method sequentially for each record (or batch if `batchListener=true`).\n" +
        "3. With `AckMode.MANUAL_IMMEDIATE`, calling `ack.acknowledge()` immediately sends an offset commit (or queues it for the next poll cycle with `MANUAL`) only after your business logic finishes.\n" +
        "4. When `@RetryableTopic` catches an exception, Spring's `DeadLetterPublishingRecoverer` produces the record to the next delay topic with original headers and commits the current offset so the main consumer moves on immediately.",
      codeDemo: {
        language: "java",
        code: `// 1. Producer Service using async CompletableFuture callback
@Service
public class OrderEventProducer {
    private final KafkaTemplate<String, OrderEvent> kafkaTemplate;

    public OrderEventProducer(KafkaTemplate<String, OrderEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publish(OrderEvent event) {
        kafkaTemplate.send("orders.events", event.orderId(), event)
            .whenComplete((res, ex) -> {
                if (ex != null) {
                    log.error("Failed to publish order {}", event.orderId(), ex);
                } else {
                    log.info("Sent order {} to partition {} offset {}",
                        event.orderId(),
                        res.getRecordMetadata().partition(),
                        res.getRecordMetadata().offset());
                }
            });
    }
}

// 2. Container Factory with Manual Ack & ErrorHandlingDeserializer
@Configuration
public class KafkaConsumerConfig {
    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, OrderEvent> kafkaListenerContainerFactory(
            ConsumerFactory<String, OrderEvent> consumerFactory) {
        var factory = new ConcurrentKafkaListenerContainerFactory<String, OrderEvent>();
        factory.setConsumerFactory(consumerFactory);
        factory.setConcurrency(3); // Match <= partition count
        factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE);
        return factory;
    }
}

// 3. Consumer with Non-Blocking @RetryableTopic + DLT Handler
@Component
public class OrderEventConsumer {
    @RetryableTopic(
        attempts = "3",
        backoff = @Backoff(delay = 2000, multiplier = 2.0),
        dltStrategy = DltStrategy.FAIL_ON_ERROR,
        exclude = { IllegalArgumentException.class } // Non-retryable -> immediate DLT
    )
    @KafkaListener(topics = "orders.events", groupId = "billing-service")
    public void handleOrder(OrderEvent event, Acknowledgment ack) {
        billingService.processIdempotently(event);
        ack.acknowledge(); // Commit offset ONLY after DB work succeeds
    }

    @DltHandler
    public void handleDlt(OrderEvent event, @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
        log.error("Moved poison/exhausted order {} from {}", event.orderId(), topic);
    }
}`,
        explanation:
          "Combines async `KafkaTemplate` publishing, 3-thread `ConcurrentKafkaListenerContainerFactory`, `MANUAL_IMMEDIATE` offset commits, and non-blocking `@RetryableTopic` exponential backoff. Notice `exclude = { IllegalArgumentException.class }` routes validation errors straight to `@DltHandler` without wasting retries."
      },
      flowDiagram: {
        title: "Spring Boot @KafkaListener + @RetryableTopic Execution Flow",
        subtitle: "How Manual Ack and non-blocking retry topics keep partitions moving",
        steps: [
          {
            step: 1,
            title: "Container Polls & ErrorHandlingDeserializer Decodes",
            desc: "Up to `concurrency` threads poll partitions; decode errors route straight to `.dlt`",
            icon: "📥"
          },
          {
            step: 2,
            title: "@KafkaListener Processes Record",
            desc: "Runs idempotent business logic inside your service method",
            icon: "⚙️",
            highlight: true
          }
        ],
        branches: {
          condition: "Listener Execution Result",
          options: [
            {
              label: "Success",
              color: "green",
              steps: [
                {
                  step: "ACK",
                  title: "ack.acknowledge() Commits Offset",
                  desc: "Offset committed immediately after DB write succeeds",
                  icon: "✅"
                }
              ]
            },
            {
              label: "Transient Failure (DB/HTTP Timeout)",
              color: "amber",
              steps: [
                {
                  step: "RETRY",
                  title: "Publish to orders.events-retry-2000 -> -4000",
                  desc: "Main offset commits so healthy orders keep flowing without blocking",
                  icon: "⏳"
                }
              ]
            },
            {
              label: "Retries Exhausted / Excluded Exception",
              color: "red",
              steps: [
                {
                  step: "DLT",
                  title: "Invoke @DltHandler on orders.events-dlt",
                  desc: "Persists alert/audit record for replay or manual triage",
                  icon: "☣️"
                }
              ]
            }
          ]
        }
      },
      tradeoffs:
        "• **Advantages:** Eliminates boilerplate poll-loop code, supports clean horizontal thread scaling via `concurrency`, and prevents head-of-line blocking with `@RetryableTopic`.\n" +
        "• **Limitations & Pitfalls:** `@RetryableTopic` breaks strict per-key ordering while a message sits in a retry topic (subsequent events for the same `orderId` may process ahead of it). Also, forgetting `ErrorHandlingDeserializer` causes infinite consumer crash loops on bad JSON.",
      usedInProduction:
        "Spring Boot microservices use `KafkaTemplate` with `acks=all` for domain event publishing and `@KafkaListener` with `MANUAL_IMMEDIATE` + `@RetryableTopic` for payment, notification, and order-fulfillment consumers.",
      importantTakeaways: [
        "Never set `@KafkaListener` `concurrency` higher than the topic's partition count across all app pods combined.",
        "Always pair `enable-auto-commit: false` with `AckMode.MANUAL_IMMEDIATE` so offsets commit only after business state is persisted.",
        "Use `ErrorHandlingDeserializer` + `@RetryableTopic` when throughput matters more than strict ordering during transient errors."
      ],
      followUpQuestions: [
        {
          question: "What happens if your topic has 6 partitions and you run 2 Spring Boot pods with `concurrency=4` each?",
          answer: "You have 8 consumer threads total for 6 partitions. Six threads get 1 partition each, and 2 threads remain completely idle—wasting memory and connections."
        },
        {
          question: "When should you use `DefaultErrorHandler` (in-memory blocking retry) instead of `@RetryableTopic`?",
          answer: "Use `DefaultErrorHandler` with a `FixedBackOff` + `DeadLetterPublishingRecoverer` when strict per-key ordering is mandatory, because it pauses the partition briefly in-place rather than moving failed records to a separate retry topic."
        }
      ],
      relatedTopics: [
        { title: "Poison Pills, ErrorHandlingDeserializer & DLQ Patterns", id: "kf-phase2-9" },
        { title: "Consumer Groups & Cooperative Rebalancing", id: "kf-phase2-4" },
        { title: "Hybrid Async + Shutdown Sync Offset Commit", id: "kf-exp-4" }
      ]
    }
  },
  {
    id: "kf-vs-rabbitmq",
    question:
      "Compare Apache Kafka vs RabbitMQ — architecture, delivery model, message replay, routing, and when to choose each.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-14",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "Kafka is a distributed, append-only commit log where consumers pull messages by offset and can replay history anytime. RabbitMQ is a smart message broker that pushes messages to consumers via flexible exchanges and deletes them once acknowledged.",
      whyItExists:
        "Teams often treat all messaging systems as interchangeable, leading to painful mismatches—such as using RabbitMQ when multiple services need to replay 30 days of events, or forcing Kafka into workflows that need per-message routing, priority queues, and per-message TTL.",
      mentalModel:
        "RabbitMQ is like a smart post office: it inspects every letter's address, routes it through sorting exchanges into the right mailbox, and shreds it the moment the recipient signs for it. Kafka is like a shared public ledger book: writers append entries to numbered pages, and any reader can flip back to page 100 and re-read at their own pace.",
      whatItIs:
        "Core architectural differences between Apache Kafka and RabbitMQ:\n\n" +
        "1. **Storage & Replayability**:\n" +
        "   • **Kafka** writes every message sequentially to disk in partitioned log segments and retains it for a configured time (`retention.ms`, e.g., 7 days) or forever (`compact`). Multiple independent consumer groups can read and replay the exact same stream.\n" +
        "   • **RabbitMQ** deletes a message from the queue as soon as the consumer sends an `ACK`. Once consumed, it cannot be replayed by another service unless it was duplicated to another queue upfront.\n\n" +
        "2. **Push vs Pull Delivery Model**:\n" +
        "   • **Kafka** uses a **smart client, dumb broker** pull model: consumers request batches (`fetch.min.bytes`, `max.poll.records`) at their own pace, preventing slow consumers from being overwhelmed.\n" +
        "   • **RabbitMQ** uses a **smart broker, dumb client** push model: the broker pushes messages to consumers, using `basic.qos` prefetch limits to avoid flooding slow workers.\n\n" +
        "3. **Routing & Ordering**:\n" +
        "   • **RabbitMQ** shines at complex routing (`Direct`, `Topic`, `Fanout`, `Headers` exchanges), per-message TTL, and priority queues.\n" +
        "   • **Kafka** keeps routing simple (topics + partition keys) and guarantees strict FIFO ordering within a single partition at massive throughput (millions of msgs/sec).",
      comparisonTable: {
        title: "Apache Kafka vs RabbitMQ",
        headers: ["Dimension", "Apache Kafka", "RabbitMQ"],
        rows: [
          ["Core Architecture", "Distributed append-only commit log (partitions)", "Traditional smart message broker (exchanges + queues)"],
          ["Delivery Model", "Pull-based (consumers poll batches by offset)", "Push-based (broker pushes; `prefetch` controls backpressure)"],
          ["Message Retention", "Retained by time/size/compaction; **replayable**", "Deleted immediately upon consumer `ACK`"],
          ["Routing Flexibility", "Simple (Topic + Partition key hash)", "Rich (`Direct`, `Topic` wildcards, `Fanout`, `Headers` exchanges)"],
          ["Ordering Guarantee", "Strict FIFO per partition", "FIFO per queue (breaks if multiple competing consumers retry)"],
          ["Throughput & Latency", "Millions msgs/sec (batched, sequential disk + zero-copy)", "Tens of thousands msgs/sec (sub-ms single-message push)"],
          ["Best Use Cases", "Event streaming, CDC, audit logs, analytics, multi-consumer replay", "Task queues, RPC, complex routing, priority jobs, per-message delays"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Decision Rule of Thumb:
# Choose KAFKA when:
#  1. Multiple downstream services must read & replay the same events independently
#  2. You need strict per-key ordering at >100k events/sec
#  3. You are building CDC pipelines, event sourcing, or real-time stream processing

# Choose RABBITMQ when:
#  1. You need complex wildcard/header routing or per-message TTL / priority queues
#  2. Work items are transient tasks (send email, resize PDF) deleted after ACK
#  3. You want sub-millisecond single-message push without batching tune-ups`,
        explanation:
          "Use Kafka as a durable event backbone and RabbitMQ as a flexible task/job router. Many large architectures run both—Kafka for domain events and analytics, RabbitMQ for background worker queues."
      },
      tradeoffs:
        "• **Kafka Advantages:** Unmatched throughput, multi-consumer replay, and horizontal partition scaling. **Pitfalls:** Heavier operational footprint, no native priority queues, and per-message delays require extra retry topics.\n" +
        "• **RabbitMQ Advantages:** Rich exchange routing, native priority queues, per-message TTL/DLX, and simple setup for task queues. **Pitfalls:** Throughput drops when queues grow large on disk, and consumed messages cannot be replayed.",
      usedInProduction:
        "Uber, Netflix, and LinkedIn use Kafka as the central event streaming backbone for telemetry, payments, and CDC, while e-commerce and SaaS apps frequently use RabbitMQ for background job queues, PDF generation, and request-reply RPC workflows.",
      importantTakeaways: [
        "Kafka retains messages for replay across multiple consumer groups; RabbitMQ deletes messages after `ACK`.",
        "Kafka uses consumer-driven pull batching for massive throughput; RabbitMQ uses broker-driven push with rich exchange routing.",
        "Choose Kafka for event streaming and auditability; choose RabbitMQ for task queues, priority jobs, and complex routing."
      ],
      followUpQuestions: [
        {
          question: "Can RabbitMQ act like Kafka now with RabbitMQ Streams?",
          answer: "Yes. RabbitMQ 3.9+ introduced Streams—an append-only log queue type supporting non-destructive reads and offset replay. However, Kafka remains far more mature for multi-terabyte partitioned streaming, ecosystem connectors, and Kafka Streams."
        },
        {
          question: "Why does RabbitMQ lose strict ordering when you scale a queue to multiple competing consumers?",
          answer: "If Consumer A pulls message 1 and Consumer B pulls message 2 concurrently, Consumer B may finish first or Consumer A may crash and requeue message 1 behind message 2. Kafka avoids this by assigning each partition to only one consumer in a group."
        }
      ],
      relatedTopics: [
        { title: "Kafka Core Fundamentals (Topics & Partitions)", id: "kf-core-1" },
        { title: "Consumer Groups & Rebalancing", id: "kf-phase2-4" },
        { title: "Log Segments & Zero-Copy sendfile()", id: "kf-phase2-1" }
      ]
    }
  },
  {
    id: "kf-monitoring-jmx",
    question:
      "What are the most critical Kafka JMX / Prometheus metrics and how do you monitor Consumer Lag and Broker Health in production?",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-14",
    questionType: "Scenario-Based",
    answer: {
      quickAnswer:
        "The top broker health metrics are `OfflinePartitionsCount` (must be `0`), `UnderReplicatedPartitions` (must be `0`), `ActiveControllerCount` (must equal `1` across the cluster), and `RequestHandlerAvgIdlePercent`. For consumers, monitor `records-lag-max` via JMX Exporter, Micrometer, or Burrow to catch falling-behind services early.",
      whyItExists:
        "Kafka clusters rarely fail overnight without warning—usually a slow disk, network hiccup, or stalled consumer builds lag silently for hours until disk fills up or SLAs breach. Monitoring the right JMX metrics turns invisible degradation into actionable alerts.",
      mentalModel:
        "Monitoring Kafka is like watching an airport control tower: `OfflinePartitionsCount` tells you if a runway is closed, `UnderReplicatedPartitions` tells you if backup runways are out of sync, `RequestHandlerAvgIdlePercent` shows if air-traffic controllers are overloaded, and `records-lag-max` measures how long planes are circling waiting to land.",
      whatItIs:
        "The essential JMX metrics and tooling for production Kafka observability:\n\n" +
        "1. **Critical Broker & Cluster Health Metrics (Page Immediately)**:\n" +
        "   • `OfflinePartitionsCount` (Alert if `> 0`): Number of partitions with no active leader—clients are actively failing reads/writes.\n" +
        "   • `UnderReplicatedPartitions` (Alert if `> 0` for > 2 mins): Partitions where one or more followers fell out of the ISR, signaling broker failure, GC pauses, or disk/network saturation.\n" +
        "   • `ActiveControllerCount` (Alert if sum across all brokers `!= 1`): Guarantees exactly one active Controller exists (no split-brain or missing controller).\n" +
        "   • `RequestHandlerAvgIdlePercent` & `NetworkProcessorAvgIdlePercent` (Alert if `< 0.3`): Shows how busy broker I/O and request threads are; dropping near `0` means the broker is CPU/disk-bound.\n\n" +
        "2. **Consumer Lag Monitoring (`records-lag-max`)**:\n" +
        "   • **Consumer Lag** is `Partition Log End Offset (LEO) - Consumer Group Committed Offset`.\n" +
        "   • Watch **lag trend**, not just a static spike: a burst of 100k events that drains in 20 seconds is healthy, whereas steadily climbing lag means consumers are under-provisioned or stuck on a slow dependency.\n\n" +
        "3. **Production Monitoring Stack**:\n" +
        "   • Attach the **Prometheus JMX Exporter** Java agent to every Kafka broker and scrape it into Prometheus + Grafana.\n" +
        "   • For consumer lag, combine **Kafka Lag Exporter** / **LinkedIn Burrow** (which evaluates lag velocity and consumer commit health) with **Spring Boot Micrometer** (`KafkaClientMetrics`) for application-level `records-lag-max` and `commit-latency-avg`.",
      internalWorking:
        "1. Kafka brokers expose all internal MBeans over JMX (`kafka.server:*`, `kafka.controller:*`, `kafka.network:*`).\n" +
        "2. The Prometheus JMX Exporter agent translates those MBeans into `/metrics` HTTP endpoints with minimal overhead.\n" +
        "3. External lag exporters (`kafka-lag-exporter` or Burrow) periodically query each partition's `endOffsets` and read `__consumer_offsets` to compute per-partition lag in both **message count** and **estimated time lag (seconds)**.",
      codeDemo: {
        language: "yaml",
        code: `# Prometheus Alerting Rules for Production Kafka Health
groups:
  - name: kafka-critical-alerts
    rules:
      - alert: KafkaOfflinePartitions
        expr: sum(kafka_controller_kafkacontroller_offlinepartitionscount) > 0
        for: 1m
        labels: { severity: critical }

      - alert: KafkaUnderReplicatedPartitions
        expr: sum(kafka_server_replicamanager_underreplicatedpartitions) > 0
        for: 3m
        labels: { severity: critical }

      - alert: KafkaControllerCountAnomaly
        expr: sum(kafka_controller_kafkacontroller_activecontrollercount) != 1
        for: 1m
        labels: { severity: critical }

      - alert: KafkaBrokerThreadStarvation
        expr: avg(kafka_server_kafkarequesthandlerpool_requesthandleravgidlepercent) < 0.25
        for: 5m
        labels: { severity: warning }

      - alert: KafkaConsumerLagGrowing
        expr: max_over_time(kafka_consumergroup_lag[5m]) > 50000
          and deriv(kafka_consumergroup_lag[5m]) > 0
        for: 5m
        labels: { severity: warning }`,
        explanation:
          "Alerts immediately on `OfflinePartitionsCount > 0` or `ActiveControllerCount != 1`, and uses `deriv(kafka_consumergroup_lag[5m]) > 0` so brief traffic bursts don't page engineers unless lag is actively growing."
      },
      tradeoffs:
        "• **Advantages:** Catches broker disk/network degradation (`UnderReplicatedPartitions`) before outages occur, and separates healthy traffic spikes from stuck consumers.\n" +
        "• **Limitations & Pitfalls:** Naive Prometheus JMX regex rules can explode metric cardinality (millions of per-partition time series) and overload Prometheus; always filter JMX Exporter configs to essential MBeans. Also, `records-lag-max` on the client side disappears if all consumers in the group crash—use a cluster-side lag exporter (`Burrow` or `kafka-lag-exporter`) as the source of truth.",
      usedInProduction:
        "Production teams run Prometheus JMX Exporter on brokers, `kafka-lag-exporter` or Burrow for group lag in seconds/offsets, and Spring Micrometer metrics on microservice pods, all unified in Grafana dashboards with PagerDuty alerts.",
      importantTakeaways: [
        "Always alert on `OfflinePartitionsCount > 0`, `UnderReplicatedPartitions > 0`, and `ActiveControllerCount != 1`.",
        "Measure consumer lag from the **cluster side** (Burrow / `kafka-lag-exporter`), because a dead consumer stops emitting client-side `records-lag-max`.",
        "Alert on **growing lag slope** or **time lag (seconds)** rather than raw message count alone."
      ],
      followUpQuestions: [
        {
          question: "Why is time-based lag (estimated seconds behind) often better than raw message count lag?",
          answer: "A lag of 50,000 messages means 1 second behind on a 50k msg/sec topic, but 50 minutes behind on a 16 msg/sec payment topic. Estimating time lag normalizes alerts across topics."
        },
        {
          question: "What does a sudden spike in `IsrShrinksPerSec` followed by `IsrExpandsPerSec` indicate?",
          answer: "It indicates flapping followers—commonly caused by long JVM Stop-The-World GC pauses on a broker, noisy-neighbor disk I/O contention, or saturated network bandwidth."
        }
      ],
      relatedTopics: [
        { title: "Troubleshooting Consumer Lag & Partition Skew", id: "kf-ops-1" },
        { title: "Leader Election & Unclean Failover", id: "kf-leader-election-unclean" },
        { title: "High Watermark (HW) vs Log End Offset (LEO)", id: "kf-exp-3" }
      ]
    }
  },
  {
    id: "kf-performance-tuning",
    question:
      "How do you tune Kafka Producer, Broker, and Consumer configurations for high throughput vs low latency?",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-14",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "To maximize throughput, batch more records per network trip (`linger.ms=10–50`, `batch.size=64KB–256KB`, `compression.type=lz4`/`zstd`, `fetch.min.bytes=64KB`). To minimize latency, flush immediately (`linger.ms=0`, `fetch.min.bytes=1`) and keep `acks=1` or `acks=all` with fast NVMe disks and OS page cache.",
      whyItExists:
        "Kafka's default settings are conservative compromises that underutilize network bandwidth at high scale or add unnecessary wait time for real-time pipelines. Knowing which knobs trade batch efficiency for latency prevents both sluggish APIs and saturated brokers.",
      mentalModel:
        "High throughput is like waiting a few seconds to fill an entire freight truck (`linger.ms`, `batch.size`) and vacuum-packing the boxes (`lz4`/`zstd`) before driving across town. Low latency is like dispatching a courier motorcycle (`linger.ms=0`) the instant a single envelope arrives.",
      whatItIs:
        "Key tuning levers across Producer, Broker, and Consumer:\n\n" +
        "1. **Producer Tuning (`RecordAccumulator` & Compression)**:\n" +
        "   • `batch.size` (default 16KB -> tune to `65536`–`262144` bytes for throughput): Larger batches reduce per-request header overhead and improve compression ratios.\n" +
        "   • `linger.ms` (default 0 -> tune to `10–50ms` for throughput): Lets the Sender thread wait briefly so more records accumulate into one batch.\n" +
        "   • `compression.type` (`lz4` for best speed/CPU balance, `zstd` for highest compression ratio): Compresses whole batches client-side, cutting network and disk I/O.\n" +
        "   • `buffer.memory` (default 32MB -> `64MB–128MB` for bursts): Prevents `producer.send()` from blocking on `max.block.ms` during traffic spikes.\n\n" +
        "2. **Broker & OS Page Cache Tuning**:\n" +
        "   • Leave plenty of free RAM for the **OS Page Cache** (don't over-allocate JVM heap—6GB–8GB heap is usually enough, leaving 50GB+ for Linux page cache) so consumers read hot data from RAM via `sendfile()` zero-copy.\n" +
        "   • Match `num.io.threads` to physical disk count and scale `num.network.threads` (e.g., 8–16) and `num.replica.fetchers` (e.g., 2–4) so follower replication keeps up under heavy load.\n\n" +
        "3. **Consumer Tuning (`fetch` & `poll` Batching)**:\n" +
        "   • `fetch.min.bytes` (default 1 byte -> `65536` for throughput) and `fetch.max.wait.ms` (default 500ms): Lets the broker wait until enough data accumulates before replying to a consumer `Fetch`.\n" +
        "   • `max.poll.records` (default 500): Lower this (e.g., `50–100`) if each record takes a long time to process so your consumer always finishes before `max.poll.interval.ms` (5 mins) triggers a rebalance.",
      comparisonTable: {
        title: "Kafka Tuning: High Throughput vs Low Latency",
        headers: ["Config Knob", "High Throughput Profile", "Low Latency Profile", "Impact / Trade-off"],
        rows: [
          ["`linger.ms` (Producer)", "`10` – `50` ms", "`0` ms (send immediately)", "Waits to fill larger batches vs instant dispatch"],
          ["`batch.size` (Producer)", "`64KB` – `256KB`", "`16KB` (default)", "Bigger batches cut RPC count; needs `linger.ms > 0` to fill"],
          ["`compression.type`", "`lz4` or `zstd`", "`none` or `lz4`", "Saves network/disk bandwidth; `zstd` trades slight CPU for ~2x ratio"],
          ["`acks` (Producer)", "`all` (or `1` if loss OK)", "`1` (leader only) or `all`", "`all` waits for ISR replication; `1` returns after leader write"],
          ["`fetch.min.bytes` (Consumer)", "`65536` (64KB) + `fetch.max.wait.ms=500`", "`1` byte (default)", "Reduces empty/tiny poll round-trips vs immediate wake-up"],
          ["`max.poll.records` (Consumer)", "`1000` – `5000` (fast handlers)", "`50` – `200` (slow DB/HTTP handlers)", "Higher batching vs avoiding `max.poll.interval.ms` rebalance"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `// High-Throughput + Safe Producer Configuration in Java
Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "kafka-1:9092,kafka-2:9092");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, ByteArraySerializer.class.getName());

// Batching & Compression for high throughput
props.put(ProducerConfig.LINGER_MS_CONFIG, 20);                  // Wait up to 20ms to fill batch
props.put(ProducerConfig.BATCH_SIZE_CONFIG, 131072);             // 128 KB per-partition batch
props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, "lz4");        // Fast batch compression
props.put(ProducerConfig.BUFFER_MEMORY_CONFIG, 67108864);        // 64 MB accumulator buffer

// Durability without sacrificing pipelining
props.put(ProducerConfig.ACKS_CONFIG, "all");
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);       // Keeps max.in.flight <= 5 safely`,
        explanation:
          "Setting `linger.ms=20`, `batch.size=128KB`, and `compression.type=lz4` dramatically boosts throughput and cuts broker disk I/O while keeping `acks=all` and idempotence enabled for zero data loss."
      },
      tradeoffs:
        "• **Advantages:** Proper batching and `lz4`/`zstd` compression can increase throughput 5x–10x while reducing broker CPU, network egress, and EBS/NVMe disk costs.\n" +
        "• **Limitations & Pitfalls:** Raising `linger.ms` and `fetch.min.bytes` adds tail latency during low-traffic periods. Over-allocating broker JVM heap starves the Linux OS Page Cache, forcing expensive disk reads instead of zero-copy memory hits.",
      usedInProduction:
        "Analytics and log-ingestion pipelines tune `linger.ms=25`, `batch.size=128KB`, `compression.type=zstd`, and `fetch.min.bytes=64KB` to move millions of events per second, while real-time fraud-detection services keep `linger.ms=0` and `fetch.min.bytes=1` for sub-10ms end-to-end latency.",
      importantTakeaways: [
        "`batch.size` only helps if `linger.ms > 0` (or traffic is already saturating the sender thread).",
        "Keep broker JVM heap small (6–8 GB) so the OS Page Cache holds active log segments in RAM.",
        "Always pair `lz4` or `zstd` batch compression with `enable.idempotence=true` for fast, safe writes."
      ],
      followUpQuestions: [
        {
          question: "Why shouldn't you give a Kafka broker 48 GB of JVM heap on a 64 GB RAM machine?",
          answer: "Kafka barely uses JVM heap—it relies on the Linux OS Page Cache to buffer reads and writes and serve consumers via zero-copy `sendfile()`. A 48 GB heap causes long GC pauses and starves the page cache, tanking throughput."
        },
        {
          question: "Why does `zstd` often outperform `gzip` and `snappy` in modern Kafka clusters?",
          answer: "`zstd` achieves compression ratios close to `gzip` (often 2x better than `snappy`) at speeds close to `lz4`, cutting broker storage and cross-AZ network transfer costs significantly."
        }
      ],
      relatedTopics: [
        { title: "Producer RecordAccumulator & linger.ms", id: "kf-phase2-3" },
        { title: "OS Page Cache & Zero-Copy sendfile()", id: "kf-phase2-1" },
        { title: "Monitoring JMX Metrics & Consumer Lag", id: "kf-monitoring-jmx" }
      ]
    }
  }
];
