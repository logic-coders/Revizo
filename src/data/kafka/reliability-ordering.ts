import { Category } from "@/types";

export const kafkaReliabilityOrderingCategory: Category = {
  id: "kf-reliability",
  title: "Reliability & Message Ordering",
  icon: "🔒",
  subTopics: [
    {
      id: "duplicate-handling",
      title: "Handling Duplicate Messages",
      questions: [
        {
          id: "kf-rel-1",
          question: "A Kafka consumer processes the same message twice. How would you handle it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Kafka provides at-least-once delivery by default, so duplicates are unavoidable during consumer crashes or rebalances. Handle them by making the consumer strictly Idempotent: use business idempotency keys in message headers, check/store them in a deduplication database table using atomic upserts or unique constraints, or execute naturally idempotent operations (e.g., SET status = 'ACTIVE' instead of counter++).",
            mentalModel: "Think of receiving a package delivery notification email. If the carrier's automated system glitches and sends you the exact same shipping confirmation email twice, you don't go to the door and expect two identical physical refrigerators to be unloaded. Your brain checks the tracking number: 'Already received tracking #12345, discard second email.'",
            whatItIs: "Why duplicates occur and how to handle them:\n\n1. **Why Duplicates Occur (At-Least-Once Delivery)**:\n   - Consumer polls a batch of 100 messages.\n   - Consumer processes messages 1 through 50 and updates database.\n   - Consumer pod crashes or suffers a long GC pause exceeding `max.poll.interval.ms`.\n   - The consumer group coordinator assumes the consumer died and triggers a rebalance.\n   - A new consumer instance takes over the partition and reads from the *last committed offset* (which was offset 0!).\n   - Messages 1 through 50 are re-read and processed a second time.\n\n2. **Pattern 1: Idempotent Consumer (Deduplication Store)**:\n   - Producer includes a unique `messageId` or `eventId` in the record header.\n   - Before applying business logic, consumer queries a cache/DB: `processed_events(event_id, processed_at)`.\n   - Execute database write and event_id insert within the *same* local database transaction.\n\n3. **Pattern 2: Naturally Idempotent Business Logic**:\n   - Transform operations to be idempotent:\n     - Non-idempotent: `UPDATE account SET balance = balance + 100`\n     - Idempotent: `UPDATE orders SET status = 'PAID' WHERE id = 'ORD-123'` (executing 10 times leaves state identical).\n\n4. **Pattern 3: Manual Offset Commit Tuning**:\n   - Disable `enable.auto.commit = false`.\n   - Use Spring Kafka `AckMode.RECORD` or `MANUAL_IMMEDIATE` to commit offsets only after business logic completes successfully.",
            whyItExists: "In distributed networks, achieving true exactly-once end-to-end processing without coordination is impossible (Two Generals' Problem). Kafka's philosophy is to guarantee high-speed at-least-once delivery at the transport layer, shifting final deduplication to the consumer's persistence layer.",
            codeDemo: {
              language: "java",
              code: "import org.apache.kafka.clients.consumer.ConsumerRecord;\nimport org.springframework.dao.DuplicateKeyException;\nimport org.springframework.kafka.annotation.KafkaListener;\nimport org.springframework.kafka.support.Acknowledgment;\nimport org.springframework.stereotype.Component;\nimport org.springframework.transaction.annotation.Transactional;\n\n@Component\npublic class IdempotentOrderConsumer {\n    private final ProcessedMessageRepository processedRepo;\n    private final OrderFulfillmentService fulfillmentService;\n\n    @Transactional\n    @KafkaListener(topics = \"order-placed\", groupId = \"fulfillment-group\")\n    public void consume(ConsumerRecord<String, OrderEvent> record, Acknowledgment ack) {\n        String eventId = record.value().getEventId();\n\n        try {\n            // 1. Record eventId in dedupe table with UNIQUE constraint\n            processedRepo.insert(eventId, record.offset(), record.partition());\n\n            // 2. Execute business logic (guaranteed once per eventId)\n            fulfillmentService.fulfill(record.value());\n\n            // 3. Commit offset\n            ack.acknowledge();\n        } catch (DuplicateKeyException e) {\n            // Duplicate event detected! Simply acknowledge and discard without reprocessing\n            ack.acknowledge();\n        }\n    }\n}",
              explanation: "Uses a relational table with unique constraint on eventId. Duplicate delivery catches DuplicateKeyException and safely commits the offset."
            },
            tradeoffs: "Deduplication tables require disk space and index lookups, but provide bulletproof consistency against network replays.",
            followUpQuestions: [
              {
                question: "What is Kafka's Exactly-Once Semantics (EOS)?",
                answer: "Kafka EOS (`processing.guarantee=exactly_once_v2`) guarantees exactly-once processing strictly *within Kafka* (read-process-write loops across Kafka topics using transactional producers and consumer coordinators). However, if your consumer writes to an external database or REST API, you still need consumer idempotency because Kafka transactions do not span non-Kafka databases."
              },
              {
                question: "What is `max.poll.interval.ms` and how does it cause duplicate processing?",
                answer: "It specifies the maximum allowed time between successive calls to `poll()`. If your message processing logic takes longer than this value (e.g., due to a slow DB query or 3rd party API call), the Kafka broker assumes the consumer is dead, kicks it out of the group, and triggers a rebalance, causing other consumers to reprocess the uncommitted messages."
              }
            ],
            usedInProduction: "Standard pattern in all financial event-driven processors at Stripe, Revolut, and Square.",
            relatedTopics: ["Kafka Transactions (EOS)", "max.poll.interval.ms", "At-Least-Once Delivery", "Two Generals' Problem"]
          }
        },
        {
          id: "kf-rel-2",
          question: "A message fails repeatedly during processing. What should happen next?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "When a message repeatedly fails (a 'poison pill'), never let the consumer block the partition indefinitely. Implement a Dead Letter Topic (DLT) pattern: retry with exponential backoff for transient failures (network blips); if retries exhaust, route the failed message to a DLT (e.g., `orders.DLT`) along with exception metadata, commit the original offset to unblock the partition, and alert on-call engineers.",
            mentalModel: "Think of an automated postal letter sorting machine. If an envelope arrives with smeared ink and an unreadable address (poison pill), the machine doesn't shut down the entire conveyor belt and halt the post office. It ejects that single defective envelope into a manual inspection bin (DLT) and keeps sorting the 10,000 normal envelopes behind it.",
            whatItIs: "The complete error-handling architecture in Kafka:\n\n1. **Transient vs Non-Transient Errors**:\n   - **Transient**: Database timeout, 503 gateway unavailable. Worth retrying.\n   - **Non-Transient (Poison Pill)**: `NullPointerException`, invalid JSON, schema validation failure. Will fail 100% of the time; retrying immediately is useless.\n\n2. **Spring Kafka Non-Blocking Retry Architecture**:\n   - Standard retry (`DefaultErrorHandler`) retries in-memory. If a message retries for 10 minutes, the whole partition is blocked!\n   - Modern solution: **Non-blocking Retries** using `@RetryableTopic`.\n   - Creates intermediate retry topics: `orders-retry-1000`, `orders-retry-2000`, `orders-dlt`.\n   - When processing fails, the message is forwarded to the first retry topic, and the original partition offset is committed immediately, allowing healthy messages to proceed.\n\n3. **Dead Letter Topic (DLT) Contents**:\n   - Stores original payload, original topic, original partition, original offset.\n   - Adds custom Kafka headers: `x-exception-message`, `x-exception-stacktrace`, `x-failed-timestamp`.\n\n4. **Operations & Remediation**:\n   - CloudWatch / Prometheus alert triggers on `kafka_topic_records_in{topic='orders-dlt'} > 0`.\n   - Engineers fix the bug or data issue, then run a replay tool/script to re-publish DLT messages back to the primary topic.",
            whyItExists: "A single corrupted message must never be allowed to halt processing for millions of valid customer events queued behind it on the same partition.",
            codeDemo: {
              language: "java",
              code: "import org.springframework.kafka.annotation.DltHandler;\nimport org.springframework.kafka.annotation.KafkaListener;\nimport org.springframework.kafka.annotation.RetryableTopic;\nimport org.springframework.kafka.support.KafkaHeaders;\nimport org.springframework.messaging.handler.annotation.Header;\nimport org.springframework.retry.annotation.Backoff;\nimport org.springframework.stereotype.Component;\n\n@Component\npublic class ResilientPaymentConsumer {\n\n    // Automatically creates orders-retry-1000, orders-retry-2000, and orders-dlt!\n    @RetryableTopic(\n        attempts = \"3\",\n        backoff = @Backoff(delay = 1000, multiplier = 2.0),\n        autoCreateTopics = \"true\",\n        include = {TransientNetworkException.class}\n    )\n    @KafkaListener(topics = \"orders\", groupId = \"payment-processor\")\n    public void processOrder(OrderEvent event) {\n        // Business logic that may throw an exception\n        paymentGateway.charge(event);\n    }\n\n    // Handler for messages that exhausted all 3 retry attempts:\n    @DltHandler\n    public void handleDltMessage(\n        OrderEvent failedEvent,\n        @Header(KafkaHeaders.RECEIVED_TOPIC) String topic,\n        @Header(KafkaHeaders.ORIGINAL_OFFSET) long offset,\n        @Header(KafkaHeaders.EXCEPTION_MESSAGE) String errorMsg\n    ) {\n        // Log to telemetry and publish alert to PagerDuty/Slack\n        System.err.printf(\"POISON PILL ROUTED TO DLT: Event %s from %s:%d. Reason: %s%n\",\n            failedEvent.getId(), topic, offset, errorMsg);\n    }\n}",
              explanation: "Uses Spring Kafka @RetryableTopic and @DltHandler to establish non-blocking exponential retry and automated dead-letter routing."
            },
            tradeoffs: "Non-blocking retries route failed messages to separate topics, which breaks strict ordering for that specific failed record compared to subsequent events.",
            followUpQuestions: [
              {
                question: "What is the difference between blocking retry and non-blocking retry in Kafka?",
                answer: "Blocking retry pauses the consumer thread on the current record until retries succeed or fail, keeping partition message ordering intact but degrading throughput. Non-blocking retry publishes the failed record to a secondary retry topic and commits the original offset, maximizing throughput at the expense of per-key ordering."
              },
              {
                question: "How do you replay messages from a Dead Letter Topic back to the main topic?",
                answer: "Write a dedicated DLT replay Spring Batch job or CLI utility that consumes from `topic-dlt`, optionally allows data correction, and re-emits to the original `topic`. Ensure the consumer group on the original topic processes them idempotently."
              }
            ],
            usedInProduction: "Standard pattern across Shopify order pipelines and Uber driver ride dispatch processing.",
            relatedTopics: ["@RetryableTopic", "Dead Letter Queue (DLQ)", "Poison Pill Messages", "Backoff Strategies"]
          }
        },
        {
          id: "kf-rel-3",
          question: "How would you guarantee message ordering for a customer?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Guarantee ordering by routing all events for a customer to the *same partition* using `customerId` as the Kafka message Key. In the producer, configure `enable.idempotence=true` and `max.in.flight.requests.per.connection <= 5` (or 1 in older Kafka) with retries, and ensure single-threaded sequential consumption per partition on the consumer side.",
            mentalModel: "Think of bank account transactions: Deposit $100 (Event 1), Withdraw $90 (Event 2). If processed out of order, the withdrawal fails due to insufficient funds! To preserve order, all transactions for account #42 must travel through lane #42 in single-file bumper-to-bumper convoy.",
            whatItIs: "The full architectural requirements for strict Kafka ordering:\n\n1. **Kafka Ordering Rule**: Kafka guarantees message ordering **only within a single partition**, never across partitions.\n\n2. **Step 1: Partition Key Routing**:\n   - When producing messages, always provide `customerId` as the record key:\n     `kafkaProducer.send(new ProducerRecord<>(\"account-events\", customerId, payload))`.\n   - Kafka's default partitioner hashes the key: `murmur2(key.getBytes()) % numPartitions`.\n   - All messages with the same `customerId` consistently map to the exact same partition in the topic.\n\n3. **Step 2: Producer Ordering Guarantees**:\n   - If a producer sends Message 1 and Message 2 concurrently, network retries can corrupt ordering (e.g., Msg 1 fails and retries, while Msg 2 succeeds first!).\n   - **The Fix**: Enable Kafka's Idempotent Producer:\n     - `enable.idempotence = true` (default in Kafka 3.0+).\n     - `acks = all`.\n     - `retries = Integer.MAX_VALUE`.\n     - `max.in.flight.requests.per.connection <= 5` (Kafka assigns sequence numbers per batch so the broker reorders them even with retries).\n\n4. **Step 3: Consumer Ordering Guarantees**:\n   - Only a single consumer in a consumer group will ever be assigned to that partition.\n   - The consumer must process messages synchronously on its assigned thread.\n   - Never offload messages from a single partition to an asynchronous worker thread pool without custom per-key partitioning, or ordering will be lost.",
            whyItExists: "Business domains such as financial accounting, e-commerce order state machines, and inventory tracking require strict causal ordering. Processing events out of order causes invalid state transitions.",
            codeDemo: {
              language: "java",
              code: "// Producer Configuration for Strict Ordering (application.yml)\n// spring:\n//   kafka:\n//     producer:\n//       acks: all\n//       properties:\n//         enable.idempotence: true\n//         max.in.flight.requests.per.connection: 5 # Safe with idempotence=true\n\n@Service\npublic class AccountEventPublisher {\n    private final KafkaTemplate<String, AccountEvent> kafkaTemplate;\n\n    public void publishEvent(String customerId, AccountEvent event) {\n        // Providing customerId as KEY guarantees all events for this customer\n        // land in the exact same partition in exact chronological order!\n        kafkaTemplate.send(\"customer-events\", customerId, event);\n    }\n}",
              explanation: "Demonstrates key-based routing and producer configuration required to preserve end-to-end event ordering."
            },
            tradeoffs: "Strict ordering forces all customer events through a single partition, capping throughput for an individual customer to the processing capacity of one consumer thread. Skewed customer activity can create hot partitions.",
            followUpQuestions: [
              {
                question: "What happens to message ordering if you add new partitions to an existing topic?",
                answer: "Adding partitions changes the modulo formula `murmur2(key) % numPartitions`. New messages for `customerId` will hash to a different partition than previous messages! Consequently, during the transition period, older unconsumed messages in partition A and newer messages in partition B will be consumed out of order."
              },
              {
                question: "Can you achieve parallel processing inside a consumer while preserving per-key ordering?",
                answer: "Yes, using Confluent's Parallel Consumer library or a custom key-based dispatcher: the consumer reads batches from the partition and dispatches records to an internal thread pool sharded by `customerId`, ensuring all events for the same key are processed sequentially on the same worker thread."
              }
            ],
            usedInProduction: "Used by banking ledgers (e.g., Goldman Sachs, Nubank) to guarantee that deposit and withdrawal events are processed in strict sequence.",
            relatedTopics: ["Murmur2 Partitioner", "Idempotent Producer", "Hot Partition Skew", "Parallel Consumer"]
          }
        },
        {
          id: "kf-rel-4",
          question: "How do you handle duplicate messages in a Kafka-based payment system?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "In a payment system, enforce the Idempotent Consumer pattern combined with the Transactional Outbox pattern: extract a unique Payment Reference ID from the Kafka message, check/insert it into a relational database table protected by a UNIQUE constraint inside an ACID transaction, process the payment, and record the output state. Any duplicate Kafka message delivery triggers a constraint violation and is discarded without double-charging.",
            mentalModel: "Think of a casino cashier cashing chips. Every high-value chip has a serial number scanned into the cage terminal. If a player attempts to hand the cashier two chips bearing the exact same serial number, the computer flashes red: 'Chip #7789 already paid out at 2:15 PM.' The cashier retains the chip and declines the second payout.",
            whatItIs: "Financial-grade deduplication architecture:\n\n1. **Message Envelope Structure**:\n   - Every payment event message must contain a globally unique ID generated at the source:\n     `{ \"paymentId\": \"PAY-9921-A8F1\", \"amount\": 250.00, \"currency\": \"USD\", \"timestamp\": 1730248800 }`.\n\n2. **Database Schema Setup**:\n   - Table `payment_audit` with `payment_id VARCHAR(64) PRIMARY KEY`.\n\n3. **Atomic Processing with Pessimistic/Unique Guard**:\n   - Consumer initiates local database transaction (`@Transactional`).\n   - Attempts an insert: `INSERT INTO payment_audit (payment_id, status) VALUES ('PAY-9921-A8F1', 'PROCESSING')`.\n   - If a duplicate message arrives simultaneously on a rebalanced consumer, the unique constraint fails immediately.\n\n4. **Downstream Gateway Idempotency**:\n   - When calling external payment APIs (Stripe, Visa Direct), pass `paymentId` as their `Idempotency-Key` header.\n   - Even if your database crashes after making the external call, a subsequent retry sends the same key to Stripe, which returns the original charge status without re-billing the customer.\n\n5. **Offset Commitment Strategy**:\n   - Commit Kafka offsets **only after** the local database transaction has successfully committed to disk.",
            whyItExists: "Financial payment regulations (PCI-DSS, banking compliance) mandate zero duplicate charges. A software glitch causing duplicate billing triggers severe financial penalties, chargeback fees, and reputational damage.",
            codeDemo: {
              language: "java",
              code: "import org.springframework.dao.DataIntegrityViolationException;\nimport org.springframework.kafka.annotation.KafkaListener;\nimport org.springframework.kafka.support.Acknowledgment;\nimport org.springframework.stereotype.Service;\nimport org.springframework.transaction.annotation.Transactional;\n\n@Service\npublic class PaymentExecutionConsumer {\n    private final PaymentLedgerRepository ledgerRepo;\n    private final StripePaymentClient stripeClient;\n\n    @Transactional\n    @KafkaListener(topics = \"payment-commands\", groupId = \"payment-executors\")\n    public void executePayment(PaymentCommand command, Acknowledgment ack) {\n        String paymentId = command.getPaymentId();\n\n        try {\n            // 1. Guard check via DB unique constraint\n            ledgerRepo.recordInitialPayment(paymentId, command.getAmount(), \"IN_PROGRESS\");\n            \n            // 2. Execute charge passing idempotency key to provider\n            ChargeResponse charge = stripeClient.charge(paymentId, command.getAmount());\n            \n            // 3. Update ledger\n            ledgerRepo.updateStatus(paymentId, charge.isSuccess() ? \"SUCCESS\" : \"FAILED\");\n            \n            // 4. Commit Kafka offset\n            ack.acknowledge();\n        } catch (DataIntegrityViolationException dupEx) {\n            // Message was already processed! Safe to acknowledge and ignore\n            ack.acknowledge();\n        }\n    }\n}",
              explanation: "Combines database unique constraints with external gateway idempotency keys to guarantee financial transaction safety."
            },
            tradeoffs: "Transactional database deduplication introduces database write latency for every message, capping single-consumer throughput compared to memory-only processing.",
            followUpQuestions: [
              {
                question: "What is the Transactional Outbox Pattern and how does it prevent inconsistencies between DB and Kafka?",
                answer: "Instead of writing to the DB and sending to Kafka in two separate non-atomic steps (where one might succeed and the other fail), the application writes both the business entity and an 'outbox event' record into the DB in the same local ACID transaction. A separate process (Debezium CDC or poller) reads the outbox table and publishes events to Kafka with guaranteed delivery."
              },
              {
                question: "How should you clean up historical records from the deduplication table?",
                answer: "Run a scheduled batch job or partition the table by date (e.g., PostgreSQL range partitioning by month). Delete or drop partitions older than the maximum allowable retry/window period (e.g., 30 or 90 days)."
              }
            ],
            usedInProduction: "Standard implementation across payment engines at Adyen, Stripe, and PayPal.",
            relatedTopics: ["Transactional Outbox Pattern", "Debezium CDC", "Idempotent Receiver", "ACID Transactions"]
          }
        }
      ]
    }
  ]
};

