import { FollowUpQuestion } from "@/types";

export const atomicSystemDesignFollowUps: Record<string, FollowUpQuestion[]> = {
  "hld-atomic-hld-vs-lld": [
    { question: "How do you bridge HLD and LLD in a 45-minute interview?", answer: "First agree on HLD services, APIs, and databases (20 mins), then zoom into one core service's interfaces, design patterns, and thread-safe Java classes (20 mins)." },
    { question: "Why shouldn't you jump straight into classes when asked to design Uber?", answer: "Without HLD capacity and storage boundaries first, you may over-engineer local classes for a bottleneck that actually belongs in Redis Geo or Kafka." },
  ],
  "hld-atomic-fr-nfr": [
    { question: "Which NFR changes a system's architecture the most?", answer: "Consistency vs Availability (CAP) and latency targets (e.g., <10ms vs 2s) immediately dictate database engine choice, caching layers, and synchronous vs async paths." },
  ],
  "hld-atomic-capacity": [
    { question: "What is the 80/20 rule in capacity estimation?", answer: "Roughly 20% of hot keys generate 80% of read traffic. Sizing Redis RAM to hold that active 20% cuts DB load dramatically." },
  ],
  "hld-atomic-latency-throughput": [
    { question: "Why do senior engineers track p99 latency instead of average latency?", answer: "Averages hide tail spikes: if 1% of queries hit a slow DB lock or GC pause, 100% of multi-call fanout pages slow down." },
  ],
  "hld-atomic-scaling": [
    { question: "When is vertical scaling actually better than horizontal scaling?", answer: "When a single PostgreSQL primary still fits on a 64-vCPU NVMe box—you keep local ACID joins and avoid distributed sharding complexity." },
  ],
  "hld-atomic-stateful-stateless": [
    { question: "How do you convert a stateful app using sticky sessions into a stateless tier?", answer: "Move session data into an external Redis cluster (or signed JWTs) so any pod behind the Load Balancer can serve any request." },
  ],
  "sd-hld-theory-arch-1": [
    { question: "When should a startup move from a Modular Monolith to Microservices?", answer: "Only when independent team deployment velocity, GPU/CPU workload isolation, or strict compliance boundaries outweigh network RPC and Saga complexity." },
  ],
  "hld-atomic-dns-anycast": [
    { question: "Why do DNS records use short TTLs vs long TTLs?", answer: "Long TTLs (24h) cut DNS lookup latency and load, while short TTLs (30–60s) allow fast failover during regional outages." },
  ],
  "hld-atomic-proxies": [
    { question: "Can a Reverse Proxy and Load Balancer sit on the same tier?", answer: "Yes—Nginx or Envoy frequently acts as both a Reverse Proxy (TLS termination, compression, WAF) and a Layer-7 Load Balancer." },
  ],
  "hld-atomic-tls-termination": [
    { question: "When do you re-encrypt traffic inside the VPC after edge TLS termination?", answer: "In zero-trust or PCI/banking environments using mTLS (e.g., Istio/Envoy sidecars) so internal hops are authenticated and encrypted." },
  ],
  "hld-atomic-api-gateway": [
    { question: "How do you prevent the API Gateway from becoming a single point of failure?", answer: "Deploy multiple stateless gateway pods across Availability Zones behind a Layer-4/Anycast Load Balancer with fail-open circuit breakers." },
  ],
  "hld-atomic-service-discovery": [
    { question: "How does Kubernetes Service Discovery differ from Netflix Eureka?", answer: "Kubernetes uses built-in CoreDNS + kube-proxy/iptables virtual IPs (server-side discovery), whereas Eureka uses client-side registry polling." },
  ],
  "hld-atomic-http-versions": [
    { question: "Why can HTTP/3 still face issues on some corporate networks?", answer: "Some legacy enterprise firewalls throttle or block UDP port 443, so browsers gracefully fall back to HTTP/2 over TCP." },
  ],
  "hld-atomic-conn-pool": [
    { question: "Why is a smaller HikariCP pool (~20 connections) often faster than 500 connections?", answer: "Databases spend more time context-switching and contending on locks when 500 sockets run concurrently than queuing cleanly on 20 active cores." },
  ],
  "hld-atomic-websockets-sse": [
    { question: "When should you pick Server-Sent Events (SSE) over WebSockets?", answer: "Whenever updates flow strictly server-to-client (live sports scores, stock tickers, LLM token streaming), because SSE works over standard HTTP with auto-reconnect." },
  ],
  "hld-atomic-indexing": [
    { question: "Why does adding too many B+ Tree indexes hurt write performance?", answer: "Every INSERT/UPDATE/DELETE must update the table heap AND rebalance every secondary B+ Tree index on that table." },
  ],
  "hld-atomic-denormalization": [
    { question: "How do you keep denormalized read copies consistent when source data changes?", answer: "Publish change events via Transactional Outbox / Debezium CDC to Kafka and update read projections asynchronously." },
  ],
  "hld-atomic-partitioning-sharding": [
    { question: "How do you choose a shard key to avoid hot shards?", answer: "Pick a high-cardinality key that aligns with your primary query pattern (e.g., `tenant_id` or `user_id`), never a monotonically increasing timestamp." },
  ],
  "hld-atomic-cache-aside": [
    { question: "Why should writes delete the cache key instead of updating it directly?", answer: "Two concurrent writers can overwrite Redis out of order; deleting forces the next reader to load the latest committed DB value." },
  ],
  "hld-atomic-read-through": [
    { question: "What is the main difference between Cache-Aside and Read-Through?", answer: "In Cache-Aside, application code manages both cache and DB calls; in Read-Through, the cache provider itself fetches from the DB on a miss." },
  ],
  "hld-atomic-write-through": [
    { question: "How do you mitigate higher write latency in Write-Through caching?", answer: "Pair it with fast in-memory Redis pipelines or restrict Write-Through to critical data that cannot tolerate stale reads." },
  ],
  "hld-atomic-write-back": [
    { question: "How do you prevent data loss if a Write-Back cache node crashes before flushing?", answer: "Enable Redis AOF append-only persistence or replicate dirty cache writes to a standby node before acknowledging the client." },
  ],
  "hld-atomic-write-around": [
    { question: "When is Write-Around preferred over Write-Through?", answer: "For write-heavy logs, archives, or newly uploaded items that are rarely read immediately, avoiding cache eviction of truly hot keys." },
  ],
  "hld-atomic-hot-keys": [
    { question: "How does key salting protect Redis from a celebrity hot key?", answer: "Appending `#0..N` spreads reads across N Redis shards, and combining it with a 5-second local L1 Caffeine cache cuts Redis traffic by 99%." },
  ],
  "hld-atomic-msg-ordering": [
    { question: "What happens to ordering if you increase a Kafka topic's partition count later?", answer: "`hash(key) % N` changes, so new messages for `order_42` may land on a different partition while old events remain on the previous partition." },
  ],
  "hld-atomic-cap": [
    { question: "Can a system be CP for some operations and AP for others?", answer: "Yes—e-commerce platforms are CP for inventory/payment commits (never oversell) and AP for product browsing/reviews." },
  ],
  "hld-atomic-pacelc": [
    { question: "Why does PACELC matter more than CAP during normal operations?", answer: "Network partitions are rare, but every single write faces the normal-case Latency vs Consistency (`EL/EC`) trade-off (async vs synchronous quorum replication)." },
  ],
  "hld-atomic-consistency-models": [
    { question: "How do you guarantee Read-Your-Own-Writes on a Primary-Replica database?", answer: "Route the writer's reads to the Primary for a short sticky window (e.g., 5 seconds) after their write, while other users read Replicas." },
  ],
  "hld-atomic-api-security": [
    { question: "How do you revoke a compromised stateless JWT before it expires?", answer: "Keep access token TTLs short (5–15 mins) with revocable refresh tokens, or maintain a compact Redis `jti` revocation blocklist." },
  ],
  "hld-atomic-ddos": [
    { question: "Why can't backend application auto-scaling stop a volumetric DDoS?", answer: "Spinning up pods takes minutes and costs huge cloud bills; volumetric floods must be scrubbed upstream at Anycast Edge CDNs and WAFs." },
  ],
  "hld-atomic-encryption-secrets": [
    { question: "What is Envelope Encryption and why do cloud KMS systems use it?", answer: "Encrypt data locally with a fast Data Encryption Key (DEK), then encrypt only the small DEK with a KMS Key Encryption Key (KEK) to avoid KMS bottlenecks." },
  ],
  "hld-atomic-monitoring-slos": [
    { question: "What is an Error Budget and how do teams use it?", answer: "For a 99.9% SLA, you have ~43 minutes of allowed downtime/month; if burned early, teams freeze feature launches and focus on reliability." },
  ],
  "hld-atomic-logging-tracing": [
    { question: "How does a single `traceId` tie logs across 10 microservices together?", answer: "The API Gateway injects W3C `traceparent` headers; every downstream HTTP/gRPC/Kafka call propagates that ID into structured JSON logs." },
  ],
  "hld-atomic-cloud-deployment": [
    { question: "What makes database schema changes tricky during Blue-Green or Canary deploys?", answer: "Old and new app versions run simultaneously, so migrations must use the Expand-and-Contract pattern (backward-compatible columns first)." },
  ],
  "hld-atomic-cloud-cost": [
    { question: "What are the fastest FinOps wins in high-scale cloud architectures?", answer: "Moving static/media egress behind CDN, tiering cold logs/blobs to S3 Glacier, right-sizing Spot instances for stateless batch jobs, and capping connection pools." },
  ],
  "lld-atomic-classes-objects": [
    { question: "How do you decide whether a concept should be a Class vs a primitive/Value Object?", answer: "If a field carries domain rules or invariants (like `Money` with currency + cents, or `Email`), wrap it in an immutable Value Object." },
  ],
  "lld-atomic-encapsulation": [
    { question: "Why aren't public getters and setters for every private field true encapsulation?", answer: "Exposing raw setters lets callers put an object in an invalid state; true encapsulation exposes behavior methods (like `wallet.debit(amount)`) that enforce invariants." },
  ],
  "lld-atomic-abstraction": [
    { question: "How does Abstraction reduce ripple effects during refactoring?", answer: "Callers depend only on the stable contract (`PaymentProcessor.charge()`), letting you swap Stripe for Adyen internally with zero caller edits." },
  ],
  "lld-atomic-inheritance": [
    { question: "Why does deep inheritance create the Fragile Base Class problem?", answer: "Changing a protected method or call order in a grandparent class can silently break assumptions in distant subclasses." },
  ],
  "lld-atomic-polymorphism": [
    { question: "When should you replace an `if/else` or `switch` on `type` with polymorphism?", answer: "Whenever new types are added frequently (e.g., `PaymentMethod`, `DiscountStrategy`), so each variant lives in its own clean class." },
  ],
  "sd-lld-theory-oop-2": [
    { question: "Can an abstract class implement an interface in Java?", answer: "Yes—an abstract class can implement common interface methods while leaving template hooks abstract for concrete subclasses." },
  ],
  "sd-lld-theory-oop-3": [
    { question: "Why must `equals()` and `hashCode()` always be overridden together?", answer: "If two objects are `equals()`, Java's contract requires identical `hashCode()` values; otherwise `HashMap`/`HashSet` looks in the wrong bucket." },
  ],
  "lld-atomic-association": [
    { question: "How do you avoid circular object references in bidirectional associations?", answer: "Keep the association unidirectional wherever possible (e.g., `Order -> Customer`) and query reverse links via a repository." },
  ],
  "lld-atomic-aggregation": [
    { question: "Give an interview example contrasting Aggregation with Composition.", answer: "A `Department` aggregates `Professor`s (professors exist independently if the department closes), whereas a `House` composes `Room`s." },
  ],
  "lld-atomic-composition": [
    { question: "How is Composition represented in Java code and lifecycle?", answer: "The parent creates and owns the child internally (e.g., `Order` creates `OrderLineItem`s) and never exposes mutable references outside." },
  ],
  "lld-atomic-dependency": [
    { question: "Why is a Dependency weaker than Association or Composition?", answer: "A Dependency is transient—typically a method parameter or local variable (`report.export(PdfFormatter)`), with no stored instance field." },
  ],
  "lld-atomic-coupling-cohesion": [
    { question: "What is the ideal combination in clean LLD?", answer: "High cohesion (each class has one focused responsibility) and low coupling (classes interact through narrow interfaces)." },
  ],
  "lld-atomic-composition-vs-inheritance": [
    { question: "How does Decorator Pattern demonstrate Composition over Inheritance?", answer: "Instead of subclassing `BufferedEncryptedCompressedStream`, you wrap `Stream` objects dynamically at runtime." },
  ],
  "sd-lld-theory-rel-3": [
    { question: "Why is Constructor Injection preferred over Field Injection in Spring?", answer: "Constructor injection enforces required dependencies at compile time, allows `final` immutable fields, and works in plain JUnit tests without Spring." },
  ],
  "sd-lld-theory-uml-1": [
    { question: "Which 4 relationship arrows matter most in a whiteboard UML Class Diagram?", answer: "Inheritance (`<|--`), Interface Realization (`<|..`), Composition (`*--`), and Aggregation/Association (`o--` / `-->`)." },
  ],
  "lld-atomic-uml-sequence": [
    { question: "When should you draw a Sequence Diagram instead of a Class Diagram?", answer: "Whenever an interviewer asks how a multi-step runtime flow (like checkout, distributed locking, or vehicle entry) executes over time." },
  ],
  "lld-atomic-uml-activity": [
    { question: "What is the key visual element unique to Activity Diagrams?", answer: "Decision diamonds (`if/else`) and parallel Fork/Join synchronization bars showing concurrent threads." },
  ],
  "lld-atomic-uml-state": [
    { question: "When does a State Diagram naturally map to the GoF State Pattern in Java?", answer: "When an entity (Order, ATM, VendingMachine) has strict lifecycle transitions where allowed actions depend on the current state." },
  ],
};
