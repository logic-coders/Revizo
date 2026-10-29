import { Category } from "@/types";

export const resilienceReliabilityCategory: Category = {
  id: "ms-resilience",
  title: "Resilience & Reliability",
  icon: "🛡️",
  subTopics: [
    {
      id: "failure-handling",
      title: "Failure Handling Patterns",
      questions: [
        {
          id: "ms-res-1",
          question: "Service A calls Service B, which calls Service C. Service C is down. How would you prevent the failure from cascading?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Prevent cascading failure by implementing a Circuit Breaker (Resilience4j) on Service B's calls to Service C, configuring strict request Timeouts, applying Bulkhead thread pool isolation so hanging calls don't exhaust Service B's Tomcat threads, and returning graceful Fallback responses (cached data or degraded defaults).",
            mentalModel: "Think of an electrical surge protector in a house. When a lightning strike (outage) hits the toaster in the kitchen (Service C), the circuit breaker immediately trips open and cuts power to that outlet. This prevents the surge from burning down the entire electrical panel (Service B) and cutting off lights throughout the whole neighborhood (Service A and end users).",
            whatItIs: "A multi-layered defense to stop cascading failures:\n\n1. **The Cascading Failure Problem**:\n   - When Service C hangs or dies without an immediate TCP reset, Service B's outbound HTTP calls wait for the default socket timeout (which can be 60+ seconds!).\n   - Incoming requests from Service A keep piling up.\n   - Service B's thread pool (Tomcat 200 threads) quickly fills up with blocked threads waiting for C.\n   - Service B runs out of threads, begins returning HTTP 500/503 to Service A, and crashes.\n   - The failure cascades upward until the entire system collapses.\n\n2. **Defense Layer 1: Strict Timeouts**:\n   - Never allow default infinite or 60s timeouts.\n   - Set connection timeout (e.g., 500ms) and read/socket timeout (e.g., 1500ms) using HTTP clients.\n\n3. **Defense Layer 2: Circuit Breaker (Resilience4j)**:\n   - Tracks failure rate in a sliding window (e.g., 100 calls).\n   - If failure rate exceeds threshold (e.g., 50%), the breaker trips to **OPEN**.\n   - In the OPEN state, all subsequent calls fail fast immediately without making any network call, shielding Service C and freeing Service B.\n   - After a wait duration (e.g., 30s), it enters **HALF_OPEN** to test if Service C has recovered.\n\n4. **Defense Layer 3: Bulkhead Isolation**:\n   - Dedicate a separate thread pool (e.g., 10 threads) or semaphore exclusively for calls to Service C.\n   - Even if all 10 threads block on C, Service B still has 190 threads available to serve other endpoints.\n\n5. **Defense Layer 4: Fallback Strategy**:\n   - Serve stale cached data from Redis.\n   - Return a default empty list or graceful degradation message.\n   - Queue the request in a local buffer or dead letter topic for retry.",
            whyItExists: "In distributed microservices, network and service failures are not anomalies; they are daily certainties. Systems must be engineered to fail gracefully in parts without collapsing as a whole.",
            codeDemo: {
              language: "java",
              code: "import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;\nimport io.github.resilience4j.bulkhead.annotation.Bulkhead;\nimport io.github.resilience4j.timelimiter.annotation.TimeLimiter;\nimport org.springframework.stereotype.Service;\nimport java.util.concurrent.CompletableFuture;\n\n@Service\npublic class InventoryClientService {\n\n    // Combine Circuit Breaker + Bulkhead + TimeLimiter with Fallback\n    @CircuitBreaker(name = \"serviceCBreaker\", fallbackMethod = \"fallbackInventory\")\n    @Bulkhead(name = \"serviceCBulkhead\", type = Bulkhead.Type.THREADPOOL)\n    @TimeLimiter(name = \"serviceCTimeLimiter\")\n    public CompletableFuture<InventoryStatus> checkInventory(String productId) {\n        return CompletableFuture.supplyAsync(() -> {\n            // Call Service C over HTTP...\n            return restTemplate.getForObject(\"http://service-c/items/\" + productId, InventoryStatus.class);\n        });\n    }\n\n    // Graceful Fallback: Executed when C fails, times out, or circuit is OPEN\n    public CompletableFuture<InventoryStatus> fallbackInventory(String productId, Throwable ex) {\n        // Return degraded or optimistic response rather than crashing Service B!\n        return CompletableFuture.completedFuture(new InventoryStatus(productId, true, \"UNKNOWN_ESTIMATED\"));\n    }\n}",
              explanation: "Demonstrates Resilience4j annotations combining CircuitBreaker, Bulkhead, TimeLimiter, and a type-safe fallback method."
            },
            tradeoffs: "Fallback responses provide degraded service instead of hard failures, but downstream callers must be designed to tolerate approximate or stale data.",
            followUpQuestions: [
              {
                question: "What is the difference between Semaphore Bulkhead and Thread Pool Bulkhead?",
                answer: "Semaphore bulkhead restricts the number of concurrent requests executing on the current calling thread (zero context switching overhead, but cannot enforce timeouts asynchronously). Thread pool bulkhead executes calls on a separate isolated thread pool (supports asynchronous timeouts and task queuing, but incurs context switching overhead)."
              },
              {
                question: "How does sliding window work in Resilience4j?",
                answer: "Resilience4j supports COUNT_BASED (evaluates the last N requests, e.g., 100) or TIME_BASED (evaluates requests across the last N seconds). Count-based is preferred for predictable traffic, while time-based is better for low-volume or bursty endpoints."
              }
            ],
            usedInProduction: "Standard defense mechanism deployed across Netflix (via Resilience4j), Amazon retail checkout, and Stripe API infrastructure.",
            relatedTopics: ["Resilience4j", "Bulkhead Pattern", "Fail-Fast Semantics", "Graceful Degradation"]
          }
        },
        {
          id: "ms-res-2",
          question: "A customer reports that the same payment was processed twice. How would you prevent duplicate processing?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Prevent duplicate processing by enforcing end-to-end Idempotency: require an `Idempotency-Key` UUID header generated by the frontend, store it with an in-progress status in a dedicated database table protected by a UNIQUE constraint, process the transaction, and cache the terminal response so any duplicate retry immediately returns the existing result without charging again.",
            mentalModel: "Think of an old-fashioned physical turnstile at a subway station. You insert a single brass token (idempotency key). Once the token drops through the mechanical slot, the gear rotates one click. If a passenger drops an identical counterfeit token into the slot, the mechanism jams and spits the token back into the return tray without turning the wheel a second time.",
            whatItIs: "The complete engineering pattern for idempotent payment processing:\n\n1. **Client-Side Generation**:\n   - Frontend creates a UUIDv4 `Idempotency-Key` when the user clicks 'Pay Now'.\n   - If the network drops or user double-clicks, the mobile app/browser retries with the exact same `Idempotency-Key`.\n\n2. **Deduplication Table with Unique Constraint**:\n   - Schema: `processed_requests (idempotency_key VARCHAR PRIMARY KEY, user_id VARCHAR, request_hash VARCHAR, status VARCHAR, response_body TEXT, created_at TIMESTAMP)`.\n\n3. **Atomic Processing Workflow**:\n   - **Step 1**: Begin DB transaction. Attempt to insert record with status `IN_PROGRESS`.\n   - **Step 2**: If DB throws a unique constraint violation (`DataIntegrityViolationException`), an identical request was already accepted. Read the current status:\n     - If `COMPLETED`: Return the cached `response_body` with HTTP 200 immediately.\n     - If `IN_PROGRESS`: Return HTTP 409 Conflict with message 'Payment in progress, please wait'.\n   - **Step 3**: If insert succeeds, make external call to Payment Gateway (passing the idempotency key to Stripe/Adyen as well).\n   - **Step 4**: Update DB record to `COMPLETED` with serialized response JSON, then commit transaction.\n\n4. **Distributed Locks (Redis)**:\n   - In ultra-high-throughput architectures, place an atomic Redis lock (`SET key token NX PX 15000`) at the gateway layer to intercept retries before hitting the relational database.",
            whyItExists: "Network partitions make it impossible for a client to know whether a request failed before reaching the server, while executing on the server, or on the return trip. The only safe design assumption is that every request can and will be sent more than once.",
            codeDemo: {
              language: "java",
              code: "import org.springframework.dao.DataIntegrityViolationException;\nimport org.springframework.stereotype.Service;\nimport org.springframework.transaction.annotation.Transactional;\n\n@Service\npublic class IdempotentPaymentHandler {\n    private final PaymentDeduplicationRepository dedupeRepo;\n    private final PaymentGatewayClient gatewayClient;\n\n    public PaymentResponse handlePayment(String idempotencyKey, PaymentRequest request) {\n        // 1. Try to record IN_PROGRESS lock in DB\n        try {\n            dedupeRepo.saveAndFlush(new PaymentDedupeRecord(idempotencyKey, \"IN_PROGRESS\"));\n        } catch (DataIntegrityViolationException e) {\n            // Duplicate key detected! Fetch existing state\n            PaymentDedupeRecord existing = dedupeRepo.findById(idempotencyKey).orElseThrow();\n            if (\"COMPLETED\".equals(existing.getStatus())) {\n                return existing.getCachedResponse(); // Safe repeat: return original charge\n            }\n            throw new ConcurrentPaymentException(\"Payment already processing for this order\");\n        }\n\n        // 2. First-time execution: charge card\n        PaymentResponse response = gatewayClient.charge(request, idempotencyKey);\n\n        // 3. Update status to COMPLETED and persist response\n        dedupeRepo.updateStatus(idempotencyKey, \"COMPLETED\", response);\n        return response;\n    }\n}",
              explanation: "Ensures that concurrent or retry attempts for the same payment encounter the DB unique constraint, preventing duplicate charges."
            },
            tradeoffs: "Requires storing request/response payloads in a deduplication store with cleanup jobs (TTL after 24-48 hours) to prevent unbounded database growth.",
            followUpQuestions: [
              {
                question: "What happens if a user submits a different payment amount with an existing idempotency key?",
                answer: "Compute a SHA-256 hash of the request payload and store it alongside the idempotency key. If an incoming request matches the key but has a differing payload hash, immediately reject the request with HTTP 422 Unprocessable Entity or HTTP 400 Bad Request to prevent payload spoofing."
              },
              {
                question: "How does the Transactional Outbox pattern complement idempotency?",
                answer: "If the payment service must emit a Kafka event after payment, saving the payment record and the outbound event in the same local ACID database transaction guarantees that events are never lost or duplicated even during JVM crashes."
              }
            ],
            usedInProduction: "Standard implementation across Stripe API, PayPal Checkout, and Airbnb booking reservations.",
            relatedTopics: ["Distributed Locks", "Transactional Outbox Pattern", "Stripe Idempotency Spec", "At-Least-Once Delivery"]
          }
        },
        {
          id: "ms-res-3",
          question: "One microservice becomes slow and starts affecting the entire system. What patterns would you implement?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Isolate the slow microservice by implementing the Bulkhead pattern (dedicated thread pools/semaphores per client), aggressive connection and read Timeouts, Circuit Breakers to fail fast when latency thresholds are breached, Asynchronous non-blocking message queues (Kafka) to buffer spikes, and Rate Limiting at the API gateway.",
            mentalModel: "Think of the watertight bulkheads in an ocean liner's hull (like the Titanic was supposed to have). If water breaches compartment 3, sealed bulkheads trap the water inside compartment 3. The ship may list slightly, but the remaining compartments stay dry, preventing the entire vessel from sinking.",
            whatItIs: "A holistic strategy to contain and quarantine slow services:\n\n1. **The 'Slow Service' Threat**:\n   - A dead service is easy: it throws a connection refused error in 1ms.\n   - A slow service (taking 15s instead of 50ms) is catastrophic: it holds onto connections, threads, and memory across every upstream service, exhausting thread pools and causing global brownouts.\n\n2. **Pattern 1: Bulkhead Isolation**:\n   - Divide server resources into isolated pools.\n   - Client A calling Slow Service gets a maximum of 10 threads from a dedicated pool.\n   - Client B calling Fast Service gets a separate pool of 50 threads. Slow Service cannot consume Fast Service's threads.\n\n3. **Pattern 2: Circuit Breaker with Slow Call Rate Threshold**:\n   - Resilience4j supports `slowCallRateThreshold` and `slowCallDurationThreshold` (e.g., if >30% of calls take longer than 2s, trip the circuit breaker OPEN immediately).\n\n4. **Pattern 3: Rate Limiting / Shedding Load**:\n   - Apply token bucket rate limiting at the API Gateway to prevent runaway traffic from overloading the struggling service.\n\n5. **Pattern 4: Asynchronous Decoupling**:\n   - If the slow operation is a write or notification, convert it from synchronous HTTP to an asynchronous Kafka topic. Upstream returns HTTP 202 Accepted in 5ms.",
            whyItExists: "Shared thread pools and unbounded synchronous timeouts allow a single degraded downstream dependency to monopolize all resources and bring down healthy upstream services.",
            codeDemo: {
              language: "java",
              code: "// Resilience4j configuration for isolating slow dependencies (application.yml)\n// resilience4j:\n//   circuitbreaker:\n//     instances:\n//       slowService:\n//         slidingWindowSize: 50\n//         slowCallRateThreshold: 50 # If 50% calls are slow, trip circuit!\n//         slowCallDurationThreshold: 2000ms # Calls > 2s count as slow\n//         waitDurationInOpenState: 30s\n//   bulkhead:\n//     instances:\n//       slowService:\n//         maxConcurrentCalls: 10 # Only 10 concurrent requests allowed!\n//         maxWaitDuration: 100ms",
              explanation: "Configures Resilience4j slow call detection and semaphore bulkhead limits to isolate a slow service."
            },
            tradeoffs: "Bulkhead thread pools introduce extra thread context-switching overhead; semaphore bulkheads have lower overhead but cannot easily enforce async timeouts.",
            followUpQuestions: [
              {
                question: "How do you detect which service is the root cause of a latency slowdown?",
                answer: "Inspect distributed traces in Jaeger or Datadog APM. Sort traces by duration and examine the critical path (the longest continuous sequence of spans). The leaf span that expanded its duration from 50ms to 10s is the root bottleneck."
              },
              {
                question: "What is Backpressure in reactive microservices?",
                answer: "Backpressure allows a slower downstream consumer to signal to the upstream producer how many items it is currently capable of handling (via Reactive Streams `Subscription.request(n)`), preventing buffer overflows."
              }
            ],
            usedInProduction: "Implemented across Amazon's e-commerce backend during Black Friday traffic surges to protect critical order checkout from slow recommendation algorithms.",
            relatedTopics: ["Bulkhead Pattern", "Slow Call Detection", "Reactive Streams Backpressure", "Service Quotas"]
          }
        }
      ]
    }
  ]
};

