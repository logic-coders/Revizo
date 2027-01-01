import { Category } from "@/types";

export const ecommerceReferenceCategory: Category = {
  id: "ms-ecommerce-reference",
  title: "5-Service E-Commerce Checkout, Code & Failure Playbook",
  icon: "",
  subTopics: [
    {
      id: "ecommerce-5-service-blueprint",
      title: "ShopKart 5-Service Reference System (Start Here)",
      questions: [
        {
          id: "ms-ecom-1",
          question:
            "Walk through one complete 5-Service E-Commerce Checkout (`User`, `Cart`, `Order`, `Inventory`, `Payment`) — how they work together and what happens if any service fails",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "Every checkout enters `Order Service` (`POST /api/v1/checkout` with `Idempotency-Key`), reads identity from the cached JWT (no sync call to `User Service`), fetches live cart items from `Cart Service` (Redis), atomically reserves stock in `Inventory Service`, charges via `Payment Service`, and emits `OrderConfirmed` via Transactional Outbox + Kafka — with an exact failure fallback at every single hop.",
            mentalModel:
              "Memorize **one system** for every Microservices interview: **User** (who + address), **Cart** (what's in Redis), **Order** (checkout boss + Saga/Outbox), **Inventory** (atomic stock lock), **Payment** (money + idempotency). Every topic later in this playlist — Gateway, Circuit Breaker, Saga, Outbox, Kafka, mTLS, Tracing — plugs directly into one of these 5 boxes.",
            whatItIs:
              "### The 5 Services & Private Data Ownership\n" +
              "1. **User Service** (`user_db` · PostgreSQL): Auth, JWT issuance (RS256 + JWKS), profile, saved shipping addresses.\n" +
              "2. **Cart Service** (`Redis Hash` · TTL 30d): Fast add/remove/update cart items (`cart:{userId}`). Zero checkout state.\n" +
              "3. **Order Service** (`order_db` · PostgreSQL: `orders` + `outbox_events`): Checkout orchestrator, Saga state machine, authoritative order history.\n" +
              "4. **Inventory Service** (`inventory_db` · PostgreSQL: `sku_stock` + `reservations`): Real stock count, atomic reservation, compensating release.\n" +
              "5. **Payment Service** (`payment_db` · PostgreSQL: `payments` + Stripe/Razorpay): Idempotent charges, webhooks, refunds, reconciliation.\n\n" +
              "### Happy-Path Checkout Flow (`3.0s` Total Gateway Timeout Budget)\n" +
              "1. **API Gateway** verifies JWT signature locally using cached JWKS (0 network hop to `User Service`) and passes `X-User-Id` + `Idempotency-Key` + W3C `traceparent` to `Order Service`.\n" +
              "2. **`Order Service`** fetches items from **`Cart Service`** (`timeout: 300ms`), validates authoritative prices, and commits `orders(status = PENDING)` locally.\n" +
              "3. **`Order Service`** calls **`Inventory Service`** `POST /reservations` (`timeout: 600ms`) to reserve SKUs atomically with `reservationId = orderId`.\n" +
              "4. **`Order Service`** calls **`Payment Service`** `POST /payments/charge` (`timeout: 1500ms`) with `Idempotency-Key = orderId`.\n" +
              "5. **`Order Service`** executes **1 atomic PostgreSQL TX**: `UPDATE orders SET status = 'CONFIRMED'` + `INSERT INTO outbox_events ('OrderConfirmed')`.\n" +
              "6. **Debezium CDC → Kafka** delivers `OrderConfirmed` asynchronously so **`Cart Service`** clears the cart and **`Inventory Service`** moves `reserved → deducted`.\n\n" +
              "### What If Any Service Fails? (Quick Summary)\n" +
              "• **`User Service` down:** Checkout **keeps working** because JWT is verified locally via cached JWKS and address snapshot is sent/cached.\n" +
              "• **`Cart Service` down:** Fails fast (`300ms` timeout + Circuit Breaker) with `503 Retry-After: 5` — never hangs order status reads.\n" +
              "• **`Inventory Service` down / out of stock:** Returns `409 Conflict` (no stock) or `503` (down); order becomes `CANCELLED_NO_STOCK` before charging any card.\n" +
              "• **`Payment Service` declined:** Calls idempotent `POST /reservations/{orderId}/release` to free stock, marks order `PAYMENT_FAILED`.\n" +
              "• **`Payment Service` timed out:** **NEVER double-charge or blindly mark failed** — mark `PAYMENT_UNKNOWN`, poll/await webhook, then confirm or refund.\n" +
              "• **Kafka down:** Order is **already safely committed** inside `outbox_events`; Debezium catches up automatically when Kafka recovers.",
            whyItExists:
              "Memorizing disconnected textbook answers makes you freeze under pressure when an interviewer asks 'What happens if Payment times out right after Inventory reserved stock?' Anchoring every concept to one 5-service e-commerce flow lets you trace real code, database rows, HTTP statuses, and failure recovery on the fly.",
            comparisonTable: {
              title: "5-Service E-Commerce Architecture & Failure Matrix",
              headers: ["Service", "Database", "Timeout Budget", "If It Fails During Checkout"],
              rows: [
                ["User Service", "PostgreSQL (`user_db`)", "0ms (cached JWKS)", "Checkout still succeeds for valid JWTs"],
                ["Cart Service", "Redis Cluster", "300ms", "Fail fast `503`; Bulkhead protects other APIs"],
                ["Order Service", "PostgreSQL (`orders` + `outbox`)", "Orchestrator (3s cap)", "Idempotency key prevents duplicate orders on retry"],
                ["Inventory Service", "PostgreSQL (`sku_stock`)", "600ms", "`409` out of stock or `503`; zero card charged"],
                ["Payment Service", "PostgreSQL (`payments`) + PSP", "1500ms", "Decline → release stock; Timeout → `PAYMENT_UNKNOWN` + reconcile"],
              ],
            },
            flowDiagram: {
              title: "ShopKart 5-Service Checkout Execution & Compensation Flow",
              subtitle: "Strict 3.0s sync timeout budget + async Outbox/Kafka fan-out",
              steps: [
                { step: 1, icon: "", title: "Gateway Verifies JWT (Cached JWKS)", desc: "No live call to User Service needed on every checkout" },
                { step: 2, icon: "", title: "Order Service Reads Cart (300ms)", desc: "Creates local order row = PENDING with Idempotency-Key" },
                { step: 3, icon: "", title: "Inventory Reserves Stock (600ms)", desc: "Atomic SQL: available = available - qty WHERE available >= qty", highlight: true },
              ],
              branches: {
                condition: "Payment Service Charges Card (1500ms budget)",
                options: [
                  {
                    label: "200 OK (Approved)",
                    color: "green",
                    badgeText: "✓ COMMIT OUTBOX",
                    description: "1 local Postgres TX",
                    steps: [
                      { step: "A1", icon: "", title: "Order=CONFIRMED + outbox_events", desc: "Debezium CDC publishes OrderConfirmed to Kafka" },
                      { step: "A2", icon: "", title: "Cart Clears & Inventory Deducts", desc: "Async idempotent consumers finish cleanup" },
                    ],
                  },
                  {
                    label: "402 Declined / Timeout",
                    color: "red",
                    badgeText: "↩ SAFE RECOVERY",
                    description: "Zero lost stock or double charge",
                    steps: [
                      { step: "F1", icon: "", title: "Decline → Release Stock", desc: "Idempotent POST /reservations/{orderId}/release" },
                      { step: "F2", icon: "", title: "Timeout → PAYMENT_UNKNOWN", desc: "Reconcile via idempotency key / PSP webhook" },
                    ],
                  },
                ],
              },
            },
            codeDemo: {
              language: "java",
              code: `// Order Service: CheckoutOrchestrator.java (Spring Boot 3)
@Service
public class CheckoutOrchestrator {
    private final OrderRepo orderRepo;
    private final CartClient cartClient;           // timeout: 300ms
    private final InventoryClient inventoryClient; // timeout: 600ms
    private final PaymentClient paymentClient;     // timeout: 1500ms
    private final OutboxService outboxService;

    public CheckoutResponse checkout(String userId, String idemKey, AddressDto shipTo) {
        // 1. Idempotency guard: client double-click returns SAME order immediately
        Optional<Order> existing = orderRepo.findByIdempotencyKey(idemKey);
        if (existing.isPresent()) return CheckoutResponse.from(existing.get());

        // 2. Fetch Cart (fail fast with 503 if Redis/Cart Service is slow)
        CartDto cart = cartClient.getCart(userId);
        if (cart.items().isEmpty()) throw new EmptyCartException();

        // 3. Persist PENDING order locally BEFORE any remote side-effect
        Order order = orderRepo.save(Order.pending(userId, idemKey, cart, shipTo));

        // 4. Reserve stock in Inventory Service (atomic, keyed by order.id())
        try {
            inventoryClient.reserve(order.getId(), cart.items());
        } catch (OutOfStockException ex) {
            orderRepo.markStatus(order.getId(), OrderStatus.CANCELLED_NO_STOCK);
            throw ex; // 409 Conflict — card was NEVER charged
        }

        // 5. Charge card in Payment Service (same idempotency key!)
        try {
            PaymentResult pay = paymentClient.charge(order.getId(), order.getTotalMinor(), idemKey);
            outboxService.confirmOrderWithEvent(order.getId(), pay.txId()); // 1 atomic TX!
            return CheckoutResponse.confirmed(order.getId(), pay.txId());
        } catch (PaymentDeclinedException ex) {
            inventoryClient.releaseSafely(order.getId()); // Idempotent compensation
            orderRepo.markStatus(order.getId(), OrderStatus.PAYMENT_FAILED);
            throw ex; // 402 Payment Required
        } catch (ResourceAccessException timeout) {
            // CRITICAL: Timeout != failure! Card may already be charged.
            orderRepo.markStatus(order.getId(), OrderStatus.PAYMENT_UNKNOWN);
            return CheckoutResponse.pendingVerification(order.getId()); // 202 Accepted
        }
    }
}`,
              explanation:
                "Notice the three production invariants in CheckoutOrchestrator: (1) save PENDING before remote calls, (2) share idemKey so retries never duplicate orders or charges, and (3) treat timeouts as PAYMENT_UNKNOWN instead of blindly releasing stock or retrying charges without verification.",
            },
            tradeoffs:
              "• **Wins:** Independent scaling per service (scale `Cart` and `Inventory` during flash sales without touching `User`), zero cross-service DB locks, and predictable failure behavior.\n• **Cost:** Network hops and eventual consistency require explicit idempotency keys, outbox tables, and reconciliation jobs — only split this far when team size or burst scaling justifies it.",
            usedInProduction:
              "Matches the real checkout topology of Amazon, Flipkart, Swiggy, and Shopify (`API Gateway → Order Orchestrator → Cart / Inventory / Payment`).",
            importantTakeaways: [
              "Always set explicit per-hop timeout budgets smaller than the Gateway timeout (`300 + 600 + 1500 < 3000ms`).",
              "Save `PENDING` locally **before** calling `Inventory` or `Payment` so crashes always leave an auditable record.",
              "A payment **decline** releases stock immediately; a payment **timeout** moves to `PAYMENT_UNKNOWN` for safe reconciliation.",
            ],
            followUpQuestions: [
              {
                question: "Why didn't `Order Service` trust the item prices sent in the client's checkout JSON?",
                answer: "A malicious user can edit JSON to send `price: 1` for a ₹1,00,000 laptop. `Order Service` reads authoritative prices from `Cart`/`Catalog Service` (or signed quote token) before charging `Payment Service`.",
              },
              {
                question: "What if the user closes the app right after `Order Service` returns `202 Accepted (PAYMENT_UNKNOWN)`?",
                answer: "A background reconciliation job (and Stripe/Razorpay webhook listener) queries `Payment Service` using `idemKey`. If charged, it confirms the order + emits `OrderConfirmed` via Outbox; if never charged, it releases inventory and marks `PAYMENT_FAILED`.",
              },
            ],
            relatedTopics: [
              { title: "Inventory Failure & Last-Item Race", id: "ms-ecom-2" },
              { title: "Payment Timeout & Idempotency", id: "ms-ecom-3" },
              { title: "Outbox & Pod Crash Recovery", id: "ms-ecom-5" },
            ],
          },
        },
        {
          id: "ms-ecom-2",
          question:
            "Production Failure Case — `Inventory Service`: Two buyers race for the last 1 item, or `POST /reservations` times out / returns `503`",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "Stop overselling inside `Inventory Service` with a **single atomic conditional SQL `UPDATE`** (`WHERE sku = :sku AND available >= :qty`) — never `SELECT` then `UPDATE` in Java. Key every reservation by `orderId` so retries are idempotent, and expire abandoned reservations automatically after 10 minutes.",
            mentalModel:
              "Two buyers click **Buy** on the last iPhone (`available = 1`). PostgreSQL's row lock lets **exactly one** `UPDATE ... WHERE available >= 1` update `1 row` (`WINNER`); the second updates `0 rows` and gets a clean `409 Conflict` — zero overselling, zero Redis lock bugs.",
            whatItIs:
              "### 3 Real Production Failure Cases on `Inventory Service`\n" +
              "1. **Race Condition (Overselling the Last Unit):**\n" +
              "   • *Buggy code:* `int qty = repo.getStock(sku); if (qty >= 1) repo.setStock(sku, qty - 1);` — both threads read `1`, both pass the `if`, stock drops to `-1` (**2 customers bought 1 phone**).\n" +
              "   • *Production fix:* Single atomic SQL `UPDATE` checking `available >= :qty` inside the database row lock.\n" +
              "2. **Timeout / Lost Response After Reserve:**\n" +
              "   • `Inventory` committed `reserved = 1`, then the HTTP response dropped. `Order Service` retries `POST /reservations` with the **same `orderId`**.\n" +
              "   • *Production fix:* Insert `(order_id UNIQUE, sku, qty, status)` in `reservations` inside the same TX. On duplicate `order_id`, return `200 OK` (already reserved!) instead of reserving **a second unit**!\n" +
              "3. **Orphan Reservation (Order Crashed Before Payment):**\n" +
              "   • `Inventory` reserved stock, then `Order Service` died before calling `release()`.\n" +
              "   • *Production fix:* Store `expires_at = now() + 10 min` on every `HELD` reservation. A background reaper (`SELECT ... FOR UPDATE SKIP LOCKED`) frees expired holds after confirming with `Order Service` that the order wasn't paid.",
            whyItExists:
              "Overselling costs real refunds and customer trust, while double-reserving on HTTP retries silently hides real inventory during flash sales.",
            codeDemo: {
              language: "java",
              code: `// Inventory Service: ReservationService.java
@Service
public class ReservationService {
    private final JdbcTemplate jdbc;

    @Transactional
    public ReservationResult reserve(String orderId, String sku, int qty) {
        // 1. Idempotency check: retry with SAME orderId returns existing hold (no double reserve!)
        List<String> existing = jdbc.queryForList(
            "SELECT status FROM reservations WHERE order_id = ? AND sku = ?",
            String.class, orderId, sku
        );
        if (!existing.isEmpty()) {
            return ReservationResult.existing(orderId, existing.get(0));
        }

        // 2. Atomic conditional decrement (single DB row lock — zero overselling!)
        int updated = jdbc.update(
            "UPDATE sku_stock SET available = available - ?, reserved = reserved + ? " +
            "WHERE sku = ? AND available >= ?",
            qty, qty, sku, qty
        );
        if (updated == 0) {
            throw new OutOfStockException(sku); // Maps to HTTP 409 Conflict
        }

        // 3. Record HELD reservation with 10-minute TTL for crash/orphan recovery
        jdbc.update(
            "INSERT INTO reservations(order_id, sku, qty, status, expires_at) " +
            "VALUES (?, ?, ?, 'HELD', NOW() + INTERVAL '10 minutes')",
            orderId, sku, qty
        );
        return ReservationResult.held(orderId);
    }

    @Transactional
    public void release(String orderId) {
        // Idempotent compensation: ONLY transitions HELD -> RELEASED once!
        List<Map<String, Object>> rows = jdbc.queryForList(
            "UPDATE reservations SET status = 'RELEASED' " +
            "WHERE order_id = ? AND status = 'HELD' RETURNING sku, qty",
            orderId
        );
        for (Map<String, Object> row : rows) {
            jdbc.update(
                "UPDATE sku_stock SET available = available + ?, reserved = reserved - ? WHERE sku = ?",
                row.get("qty"), row.get("qty"), row.get("sku")
            );
        }
    }
}`,
              explanation:
                "Both reserve() and release() are 100% idempotent and atomic: duplicate retries never double-decrement stock, and duplicate release() calls never artificially inflate available stock because WHERE status = 'HELD' matches only once.",
            },
            tradeoffs:
              "• **Single hot SKU (flash sale: 10,000 req/s on 1 iPhone):** One PostgreSQL row lock becomes a bottleneck — front it with an atomic Redis Lua counter (`DECR`) or shard stock across 16 virtual buckets (`sku#0..#15`).\n• **Watch-Out:** Never hold a database lock while calling `Payment Service` over HTTP!",
            usedInProduction:
              "Standard pattern for e-commerce flash sales (Flipkart Big Billion Days, Amazon Prime Day) and seat booking systems (BookMyShow, Ticketmaster).",
            importantTakeaways: [
              "Never do `SELECT stock` → Java `if` → `UPDATE stock` — use one atomic `UPDATE ... WHERE available >= :qty`.",
              "Key `reservations` by `order_id` (`UNIQUE`) so network retries never double-reserve.",
              "Guard compensating `release()` with `WHERE status = 'HELD'` so calling `release()` twice never creates fake stock.",
            ],
            followUpQuestions: [
              {
                question: "What if `release()` is called by mistake AFTER the buyer already paid and stock moved to `DEDUCTED`?",
                answer: "Because `release()` updates only `WHERE status = 'HELD'`, a `DEDUCTED` reservation matches `0 rows` and refuses to corrupt inventory counts.",
              },
              {
                question: "How do you avoid a `20%` stale hold if `Inventory` returns `503` during high load?",
                answer: "Use Resilience4j retry (max 2 retries with jitter) **only** because `reserve()` is idempotent on `orderId`, capped inside the `600ms` timeout budget. Beyond that, trip Circuit Breaker and return `503 Retry-After`.",
              },
            ],
            relatedTopics: [
              { title: "5-Service Checkout Overview", id: "ms-ecom-1" },
              { title: "Payment Timeout & Idempotency", id: "ms-ecom-3" },
            ],
          },
        },
        {
          id: "ms-ecom-3",
          question:
            "Production Failure Case — `Payment Service`: `POST /payments/charge` times out after 1.5s — did the customer's card get charged?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "A timeout on `POST /payments/charge` is **ambiguous** — the bank may have already debited the card. Pass the exact same `Idempotency-Key` to both `Payment Service` and Stripe/Razorpay, mark the order `PAYMENT_UNKNOWN`, and resolve it safely via **idempotent status polling or signed webhooks** — never blindly retry with a new key.",
            mentalModel:
              "Think of sending ₹5,000 over UPI when the network drops on 'Processing…'. You **never** immediately tap Pay again — you check transaction status using the **same transaction ID** (`Idempotency-Key`).",
            whatItIs:
              "### The Exact 3 Ambiguous Failure Cases\n" +
              "1. **Case A — Request died before reaching Stripe:** Card was NOT charged.\n" +
              "2. **Case B — Stripe charged the card, response dropped coming back:** Card **IS** charged, `Order Service` timed out!\n" +
              "3. **Case C — User double-clicks Pay or client auto-retries:** Second identical HTTP request hits `Payment Service` 400ms later.\n\n" +
              "### How Production Handles All 3 Cleanly\n" +
              "1. **Database Unique Constraint on `idempotency_key`:** Before calling Stripe, `Payment Service` inserts `(idem_key, order_id, amount_minor, status = 'INITIATED')`. A duplicate request hits the unique index and reads the stored state/result instead of charging again.\n" +
              "2. **Forward the Same `Idempotency-Key` to Stripe/Razorpay:** Even if `Payment Service` crashes mid-call and retries, Stripe itself guarantees one debit per key.\n" +
              "3. **Async Reconciliation + Webhook Handler:** If `Order Service` timed out, it marks `PAYMENT_UNKNOWN` (`202 Accepted`). Either:\n" +
              "   • Stripe calls `POST /webhooks/payment` (signature verified via HMAC) → updates `payments` & notifies `Order Service` via Kafka.\n" +
              "   • Or a 2-minute reconciler queries `GET /v1/charges?idempotency_key=...` for any row stuck in `INITIATED`.\n" +
              "4. **Double-check amount mismatch:** If the same `idemKey` arrives again with a *different* amount, reject immediately with `422 Unprocessable Entity`!",
            whyItExists:
              "Double-charging a customer triggers chargebacks, angry support tickets, and regulatory penalties — while falsely marking a charged order `PAYMENT_FAILED` takes money without shipping anything.",
            codeDemo: {
              language: "java",
              code: `// Payment Service: IdempotentChargeService.java
@Service
public class IdempotentChargeService {
    private final PaymentRepo paymentRepo;
    private final StripeGateway stripe;

    public PaymentResult charge(String idemKey, String orderId, long amountMinor) {
        // 1. Insert INITIATED row under UNIQUE(idempotency_key) — blocks concurrent double-clicks!
        Payment row;
        try {
            row = paymentRepo.insertInitiated(idemKey, orderId, amountMinor);
        } catch (DataIntegrityViolationException dup) {
            Payment existing = paymentRepo.findByIdempotencyKey(idemKey).orElseThrow();
            if (existing.getAmountMinor() != amountMinor) {
                throw new IdempotencyConflictException("Key reused with different amount!"); // 422
            }
            if (existing.getStatus() == PaymentStatus.SUCCEEDED) {
                return PaymentResult.from(existing); // Return SAME txId — NO second charge!
            }
            if (existing.getStatus() == PaymentStatus.INITIATED) {
                return PaymentResult.inProgress(orderId); // 202 — first call still running
            }
            throw new PaymentDeclinedException(existing.getFailureCode()); // Return cached decline
        }

        // 2. Call external PSP with the EXACT SAME idempotency key (Stripe dedupes too!)
        try {
            String pspTxId = stripe.charge(amountMinor, idemKey);
            paymentRepo.markSucceeded(row.getId(), pspTxId);
            return PaymentResult.succeeded(pspTxId);
        } catch (StripeCardDeclinedException declined) {
            paymentRepo.markFailed(row.getId(), declined.getCode());
            throw new PaymentDeclinedException(declined.getCode());
        } catch (StripeTimeoutException timeout) {
            // Leave status = INITIATED so Webhook / Reconciler checks Stripe safely!
            throw new PaymentPendingException(orderId);
        }
    }
}`,
              explanation:
                "UNIQUE(idempotency_key) stops concurrent double-clicks at the DB level before Stripe is ever called, caches final outcomes for safe retries, and leaves ambiguous timeouts as INITIATED for webhook/reconciliation cleanup.",
            },
            tradeoffs:
              "• **Money accuracy:** Minor units only (`long paise/cents`, never `double`/`float`!) and signed webhook HMAC verification.\n• **Watch-Out:** Never put `@Transactional` around the external `stripe.charge()` HTTP call — keep DB writes outside slow network I/O so Postgres connections don't drain during a Stripe slowdown!",
            usedInProduction:
              "Core Stripe, Razorpay, Adyen, PayPal, and Uber Payments design pattern.",
            importantTakeaways: [
              "Never blindly retry a timed-out charge with a **new** idempotency key — reuse the exact same key.",
              "Enforce `UNIQUE(idempotency_key)` in Postgres **and** reject mismatched payload amounts (`422`).",
              "Never hold a DB `@Transactional` connection open while awaiting an external Stripe HTTP call.",
            ],
            followUpQuestions: [
              {
                question: "Why must you keep `@Transactional` OFF the method calling `stripe.charge()`?",
                answer: "If Stripe hangs for 10 seconds, holding a JDBC connection open inside `@Transactional` exhausts the HikariCP pool (say 20 connections) in milliseconds, crashing even fast read-only `GET /payments/{id}` endpoints.",
              },
              {
                question: "What if Stripe's webhook fires twice?",
                answer: "Make the webhook handler idempotent too: `UPDATE payments SET status = 'SUCCEEDED' WHERE psp_tx_id = ? AND status = 'INITIATED'`. Duplicate webhooks update 0 rows and return `200 OK` harmlessly.",
              },
            ],
            relatedTopics: [
              { title: "5-Service Checkout Overview", id: "ms-ecom-1" },
              { title: "Outbox & Pod Crash Recovery", id: "ms-ecom-5" },
            ],
          },
        },
        {
          id: "ms-ecom-4",
          question:
            "Production Failure Case — `Cart Service` (Redis) slows down or `User Service` crashes: how do you stop cascading failure?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "Stop cascading failure inside `Order Service` with **two rules**: (1) **Decouple `User Service` from checkout** by validating signed JWTs locally via cached JWKS keys, and (2) **quarantine `Cart Service`** with a `300ms` timeout, Semaphore Bulkhead (`15` slots), and Circuit Breaker so a Redis outage never drags down order history or refunds.",
            mentalModel:
              "When `Cart Service` hangs for 30s per call, without isolation all 200 Tomcat threads in `Order Service` pile up waiting on Redis — killing even healthy `GET /orders/{id}` and `/actuator/health`. A **Bulkhead** caps Cart calls at 15 threads, keeping 185 threads healthy.",
            whatItIs:
              "### Failure Case 1 — `User Service` Is Completely Down\n" +
              "• *Bad design:* Every service calls `GET http://user-service/verify-token` synchronously → **100% outage** across Cart, Order, Inventory, and Payment!\n" +
              "• *Production fix:* `User Service` signs short-lived RS256 JWTs (`15 min`). The API Gateway and `Order Service` verify signatures **locally in CPU** using cached JWKS public keys (refreshed hourly, keeping old keys cached if `User Service` is unreachable).\n" +
              "• *Address lookup:* Client passes selected `addressId` + shipping fields (or `Order Service` stores a local snapshot on checkout / falls back gracefully).\n\n" +
              "### Failure Case 2 — `Cart Service` (Redis) Spikes to 10s Latency\n" +
              "• **Step 1 — Short Timeout (`300ms`):** Never let `RestClient` hang on OS default timeouts.\n" +
              "• **Step 2 — Semaphore Bulkhead (`maxConcurrentCalls = 15`):** At most 15 threads ever wait on `Cart Service`; the other 185 keep serving `GET /orders`, `/health`, and webhook callbacks.\n" +
              "• **Step 3 — Circuit Breaker (`50%` failure/slow-call window):** Trips `OPEN` and fails fast in `< 1ms` (`503 Service Unavailable`, `Retry-After: 5`) so Redis gets breathing room to recover.\n" +
              "• **Step 4 — Zero Price Tampering:** Re-validate authoritative SKU prices server-side; never trust prices stored only in browser localStorage.",
            whyItExists:
              "A single slow non-core dependency turns into a total cluster outage whenever shared HTTP worker pools exhaust waiting on hung sockets.",
            codeDemo: {
              language: "java",
              code: `// Order Service: CartClient.java (Resilience4j Bulkhead + CircuitBreaker)
@Component
public class CartClient {
    private final RestClient restClient; // Configured: connectTimeout=150ms, readTimeout=300ms

    @Bulkhead(name = "cartService", type = Bulkhead.Type.SEMAPHORE, fallbackMethod = "cartUnavailable")
    @CircuitBreaker(name = "cartService", fallbackMethod = "cartUnavailable")
    public CartDto getCart(String userId) {
        return restClient.get()
            .uri("http://cart-service/internal/carts/{userId}", userId)
            .retrieve()
            .body(CartDto.class);
    }

    // Fail fast cleanly instead of holding Tomcat threads hostage!
    private CartDto cartUnavailable(String userId, Throwable cause) {
        log.warn("Cart Service degraded for user={}: {}", userId, cause.toString());
        throw new ServiceUnavailableException("Cart is temporarily busy. Please retry in 5s."); // HTTP 503
    }
}

// application.yml (exact Resilience4j order: Bulkhead -> CircuitBreaker -> TimeLimiter -> Retry)
// resilience4j.bulkhead.instances.cartService.max-concurrent-calls: 15
// resilience4j.circuitbreaker.instances.cartService.failure-rate-threshold: 50
// resilience4j.circuitbreaker.instances.cartService.wait-duration-in-open-state: 15s`,
              explanation:
                "With 150ms connect / 300ms read timeouts, a 15-slot Semaphore Bulkhead, and a 50% Circuit Breaker, even a dead Cart Service can only touch a tiny slice of Order Service threads while healthy endpoints return 200 OK.",
            },
            tradeoffs:
              "• **Pros:** Total blast-radius isolation, sub-millisecond fail-fast during outages, and zero dependency on `User Service` availability for active JWT sessions.\n• **Cons:** Short-lived JWT revocation takes up to 15 min unless paired with a small emergency deny-list in Redis for compromised accounts.",
            usedInProduction:
              "Standard Resilience4j + OAuth2 JWKS caching stack across Spring Cloud / Kubernetes microservices.",
            importantTakeaways: [
              "Cache JWKS public keys so `User Service` downtime never blocks JWT verification.",
              "Always pair **short timeouts + Bulkhead + Circuit Breaker** — a Circuit Breaker alone can't save you during the burst before it opens.",
              "With Java 21 Virtual Threads, prefer **`Semaphore` Bulkheads** over separate OS `ThreadPool` bulkheads.",
            ],
            followUpQuestions: [
              {
                question: "Why return `503` instead of silently returning an empty cart when `Cart Service` fails?",
                answer: "Returning an empty cart tells the user 'Your cart is empty!' — confusing and misleading (and could even wipe frontend state). `503` with `Retry-After: 5` accurately signals a transient backend outage.",
              },
              {
                question: "What if `User Service` rotates its RSA signing key while `Order Service` has the old key cached?",
                answer: "Include a `kid` (Key ID) in the JWT header. On an unknown `kid`, trigger a single rate-limited JWKS refresh; publish the new key alongside the old key during rotation so zero live tokens break.",
              },
            ],
            relatedTopics: [
              { title: "5-Service Checkout Overview", id: "ms-ecom-1" },
              { title: "Stopping Cascading Failures", id: "ms-res-1" },
            ],
          },
        },
        {
          id: "ms-ecom-5",
          question:
            "Production Failure Case — `Order Service` pod crashes 2ms after committing `CONFIRMED` (Dual-Write Loss & Kafka Replay)",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "If `Order Service` updates PostgreSQL and calls `kafkaTemplate.send()` separately, a crash in between silently leaves the cart full and inventory stuck in `HELD`. Fix it with a **Transactional Outbox** (`orders` + `outbox_events` in **one** DB commit), relayed by **Debezium CDC** to Kafka, with **idempotent consumers** in `Cart` and `Inventory`.",
            mentalModel:
              "Lock the confirmed order receipt and the shipping-label event together in the **exact same database transaction drawer**. Even if the `Order Service` pod OOM-kills 1ms later, Debezium reads the Postgres WAL and delivers `OrderConfirmed` once the cluster stabilizes.",
            whatItIs:
              "### What Breaks Without Outbox (Dual-Write Bug)\n" +
              "1. `Payment` charged ₹4,999 ✓\n" +
              "2. `Order Service` commits `orders.status = 'CONFIRMED'` in Postgres ✓\n" +
              "3. **Pod gets OOM-killed 2ms later** before `kafka.send(\"OrderConfirmed\")` runs \n" +
              "4. **Damage:** Cart never clears, Inventory stays `HELD` and later auto-expires (freeing already-sold stock!), and confirmation email never sends!\n\n" +
              "### How Outbox + Debezium + Idempotent Consumers Fix It\n" +
              "1. **Atomic Local TX (`Order Service`):** Update `orders` to `CONFIRMED` AND insert `(event_id UUID, aggregate_id = orderId, type = 'OrderConfirmed', payload)` into `outbox_events` inside **one `@Transactional`** commit.\n" +
              "2. **Reliable Relay (Debezium CDC):** Debezium reads PostgreSQL's Write-Ahead Log (`pgoutput`) and publishes every committed outbox row to Kafka topic `order-events` keyed by `orderId` (preserving order per order!).\n" +
              "3. **At-Least-Once Idempotent Consumers:**\n" +
              "   • `Cart Service` deletes Redis key `cart:{userId}` (safe even if called twice!).\n" +
              "   • `Inventory Service` inserts `event_id` into `processed_events` + executes `UPDATE reservations SET status = 'DEDUCTED' WHERE order_id = ? AND status = 'HELD'` in one TX.\n" +
              "4. **Poison-Pill Protection:** After 3 failed attempts on a malformed event, publish to `order-events.DLQ` and alert on-call instead of blocking the partition forever.",
            whyItExists:
              "Kafka and PostgreSQL cannot share a single atomic commit without slow 2PC locks. Transactional Outbox guarantees zero lost events and zero ghost events on rollback.",
            codeDemo: {
              language: "java",
              code: `// Order Service: OutboxService.java (ZERO direct kafkaTemplate.send() on checkout path!)
@Service
public class OutboxService {
    private final JdbcTemplate jdbc;

    @Transactional
    public void confirmOrderWithEvent(String orderId, String paymentTxId) {
        // 1. Transition order state atomically
        int rows = jdbc.update(
            "UPDATE orders SET status = 'CONFIRMED', payment_tx_id = ?, updated_at = NOW() " +
            "WHERE id = ? AND status IN ('PENDING', 'PAYMENT_UNKNOWN')",
            paymentTxId, orderId
        );
        if (rows == 0) return; // Already confirmed by earlier webhook/retry — idempotent!

        // 2. Write Outbox event in the EXACT SAME DB commit (both commit OR both roll back!)
        String eventId = UUID.randomUUID().toString();
        String payload = "{\\"eventId\\":\\"" + eventId + "\\",\\"orderId\\":\\"" + orderId + "\\",\\"txId\\":\\"" + paymentTxId + "\\"}";
        jdbc.update(
            "INSERT INTO outbox_events(event_id, aggregate_id, event_type, payload, created_at) " +
            "VALUES (?, ?, 'OrderConfirmed', ?::jsonb, NOW())",
            eventId, orderId, payload
        );
        // Debezium CDC tails Postgres WAL -> publishes to Kafka topic 'order-events' (key = orderId)!
    }
}`,
              explanation:
                "Removing direct Kafka calls from the checkout transaction eliminates dual-write bugs completely. Even if the pod crashes immediately after COMMIT, Debezium guarantees delivery to Cart and Inventory consumers.",
            },
            tradeoffs:
              "• **Pros:** Zero lost or ghost events, zero 2PC lock overhead, built-in audit trail.\n• **Cons:** Delivery is **at-least-once** (duplicates possible during CDC restarts), so every downstream consumer must track `event_id` or guard transitions idempotently; prune processed `outbox_events` rows via daily partition drops.",
            usedInProduction:
              "Debezium Outbox Event Router powering high-volume order platforms at Shopify, Uber, Netflix, and fintech ledgers.",
            importantTakeaways: [
              "Never write to PostgreSQL and Kafka in two separate calls inside one checkout handler.",
              "Partition Kafka topic `order-events` by `orderId` so `OrderCreated → OrderConfirmed → OrderCancelled` stay ordered per order.",
              "Always pair Outbox with **idempotent consumers** (`processed_events` or guarded state transitions) and a **DLQ**.",
            ],
            followUpQuestions: [
              {
                question: "Why not delete the outbox row immediately after inserting? Won't Debezium miss it?",
                answer: "Debezium reads from PostgreSQL's WAL stream, so deleting in a *later* transaction still lets Debezium see the original `INSERT`! In practice, configure Debezium to ignore `DELETE`s or simply drop daily date partitions once archived.",
              },
              {
                question: "What if the `Inventory Service` consumer receives `OrderConfirmed` twice?",
                answer: "Its `UPDATE reservations SET status = 'DEDUCTED' WHERE order_id = ? AND status = 'HELD'` matches `0 rows` on the duplicate delivery (and `processed_events` rejects the duplicate `event_id`), preventing double stock deduction.",
              },
            ],
            relatedTopics: [
              { title: "5-Service Checkout Overview", id: "ms-ecom-1" },
              { title: "Transactional Outbox Deep Dive", id: "hld-deep-outbox-saga" },
            ],
          },
        },
        {
          id: "ms-ecom-6",
          question:
            "Production Debugging — Customer says 'Card charged ₹4,999, Order still PENDING': how do you trace & fix it across all 5 services in 2 minutes?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2027-01-01",
          answer: {
            quickAnswer:
              "Search your centralized logs (ELK/Grafana Loki) and distributed traces (Tempo/Jaeger) by `orderId` or W3C `traceId` forwarded automatically across `Gateway → Order → Inventory → Payment`. That single trace immediately pinpoints whether the failure was a dropped response, stuck Outbox relay, or failing Kafka consumer — then trigger safe idempotent reconciliation.",
            mentalModel:
              "Without a `traceId` carried across all 5 services, debugging one missing order is reading 5 separate novels with torn-out page numbers. With W3C `traceparent` + MDC JSON logs, one search shows the exact timeline across all 5 services down to the millisecond.",
            whatItIs:
              "### 3-Step On-Call Runbook (₹4,999 Charged, Order Still `PENDING`)\n" +
              "1. **Pull the Full Distributed Trace (`orderId` → `traceId`):**\n" +
              "   • Look at the span waterfall: `Gateway (200)` → `Order (202)` → `Inventory /reservations (200 OK, 85ms)` → `Payment /charge (timeout at 1500ms!)`.\n" +
              "   • Instantly confirms **which exact hop** broke and whether it was latency vs 5xx vs network reset.\n" +
              "2. **Check the 3 Authoritative States:**\n" +
              "   • `Payment DB`: Is row `idempotency_key = orderId` `SUCCEEDED`? (Yes, ₹4,999 captured.)\n" +
              "   • `Order DB`: Is `orders.status = 'PAYMENT_UNKNOWN'` and is an `OrderConfirmed` row inside `outbox_events`?\n" +
              "   • `Kafka / DLQ`: If the outbox row exists, check Debezium lag or `order-events.DLQ` consumer errors.\n" +
              "3. **Execute Safe Recovery (Zero Manual SQL Hacks):**\n" +
              "   • Re-drive the reconciliation job (`POST /internal/orders/{orderId}/reconcile`) → reads `Payment = SUCCEEDED` → runs `confirmOrderWithEvent()` idempotently → Debezium emits `OrderConfirmed` → Cart clears, Inventory deducts, email sends.\n" +
              "   • **Rule:** Only trigger a refund if `Inventory` already released the last unit and cannot re-reserve!",
            whyItExists:
              "In a 5-service system, bugs rarely happen inside one JVM — they happen in the gaps between HTTP timeouts, retries, Kafka lag, and stale DB states.",
            codeDemo: {
              language: "java",
              code: `// Shared Spring Boot Observability Filter (propagates traceId + MDC JSON logs across all 5 services)
@Component
public class CorrelationMdcFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String traceId = Optional.ofNullable(req.getHeader("X-Correlation-Id"))
            .orElseGet(() -> UUID.randomUUID().toString());
        MDC.put("traceId", traceId);
        MDC.put("userId", Optional.ofNullable(req.getHeader("X-User-Id")).orElse("anon"));
        MDC.put("orderId", Optional.ofNullable(req.getHeader("X-Order-Id")).orElse("-"));
        res.setHeader("X-Correlation-Id", traceId);
        try {
            chain.doFilter(req, res);
        } finally {
            MDC.clear(); // Mandatory! Reused Tomcat threads leak MDC values across users!
        }
    }
}

// RestClient interceptor forwarding correlation headers into Inventory & Payment calls
ClientHttpRequestInterceptor forwardTrace = (request, body, execution) -> {
    String tid = MDC.get("traceId");
    if (tid != null) request.getHeaders().set("X-Correlation-Id", tid);
    return execution.execute(request, body);
};`,
              explanation:
                "Forwarding X-Correlation-Id (or W3C traceparent via Micrometer Tracing / OpenTelemetry) puts the exact same traceId on every JSON log line across Order, Inventory, and Payment — and MDC.clear() in finally prevents leaking one user's ID into another request's logs.",
            },
            tradeoffs:
              "• **Watch-Out:** Never log raw card numbers, CVV, JWT tokens, or full phone/email in MDC or JSON logs (scrub PII before shipping to ELK/Datadog).\n• **Sampling:** Keep 100% of error (`5xx` / timeout) and slow (`> 1s`) traces via tail-based sampling, while sampling only `1–5%` of fast `200 OK` checkouts to control observability bills.",
            usedInProduction:
              "OpenTelemetry + Micrometer Tracing + Grafana Tempo/Loki + ELK structured logging across production Spring Boot fleets.",
            importantTakeaways: [
              "Always clear `MDC.clear()` in `finally` — thread pools reuse threads across unrelated customers.",
              "Expose an idempotent `reconcile(orderId)` operation so on-call fixes stuck orders cleanly instead of editing Postgres rows by hand.",
              "Use **tail-based sampling** to retain 100% of failed/slow checkouts without paying to store every healthy `200 OK` trace.",
            ],
            followUpQuestions: [
              {
                question: "How do you preserve `traceId` across **Kafka** async messages (not just HTTP)?",
                answer: "Inject the W3C `traceparent` header into the Kafka record headers (via OpenTelemetry / Spring Kafka observation enabled) and extract it on the consumer side so one trace spans sync checkout AND async `Cart`/`Inventory` updates.",
              },
              {
                question: "What alert should wake on-call *before* customers even file tickets?",
                answer: "Alert on: `orders` stuck in `PAYMENT_UNKNOWN > 5 min`, `outbox_events` relay lag `> 30s`, `order-events.DLQ` depth `> 0`, and `p99` checkout latency `> 2.5s`.",
              },
            ],
            relatedTopics: [
              { title: "5-Service Checkout Overview", id: "ms-ecom-1" },
              { title: "Payment Timeout & Idempotency", id: "ms-ecom-3" },
            ],
          },
        },
      ],
    },
  ],
};
