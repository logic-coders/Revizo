import { HandsOnLab } from "@/types";

export const SYSTEM_DESIGN_LABS_PART1: Record<string, HandsOnLab> = {
  "hld-vs-lld": {
    title: "Untangle HLD Boundaries from LLD Internals",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A candidate dumped Ticketmaster's entire design into one blurry doc—mixing `ReentrantLock` inside the HLD box and Kafka topic partitioning inside the `SeatService` class diagram. Re-organize the design cleanly into separate HLD and LLD sections with crisp ownership boundaries.",
    language: "text",
    starterCode: `=== MIXED DESIGN DOC (FIX BOUNDARIES) ===
HLD:
- SeatService uses ReentrantLock and HashMap<String, Seat>
- Strategy pattern selects UPI vs CardPayment
- Clients hit API Gateway

LLD:
- Kafka topic ticket-events with 24 partitions
- Redis cluster caches venue seat maps
- PostgreSQL primary + 2 read replicas
- PaymentGatewayAdapter calls Stripe`,
    tasks: [
      "Move distributed topology components (API Gateway, Redis, Kafka, PostgreSQL replication) strictly into the `HLD:` section.",
      "Move object-oriented design patterns, interfaces, concurrency primitives, and data structures strictly into the `LLD:` section.",
      "Add one explicit `INTERFACE BOUNDARY:` contract showing how the HLD `Booking Service` maps to the LLD `BookingController -> SeatReservationService` API.",
    ],
    hints: [
      "Ask: 'Does this cross a network hop or scale a cluster?' If yes, it belongs in HLD. If it lives inside one JVM/process, it belongs in LLD.",
      "Include exact terms like `API Gateway`, `Kafka`, `Redis`, `PostgreSQL` under `HLD:`, and `Strategy`, `Adapter`, `ReentrantLock` (or `SeatState`) under `LLD:`.",
    ],
    checks: [
      {
        label: "HLD section covers distributed topology (Gateway, Redis/Kafka, Postgres)",
        pattern: "HLD:[\\s\\S]*(API Gateway|Kafka|Redis|PostgreSQL)[\\s\\S]*LLD:",
      },
      {
        label: "HLD does not leak class-level locks or HashMap internals",
        forbidPattern: "HLD:[^]*?(ReentrantLock|HashMap|Strategy pattern)[^]*?LLD:",
      },
      {
        label: "LLD section captures class/pattern/concurrency internals",
        pattern: "LLD:[\\s\\S]*(Strategy|Adapter|interface|class)[\\s\\S]*",
      },
      {
        label: "Defines explicit HLD-to-LLD interface boundary",
        pattern: "INTERFACE BOUNDARY:[\\s\\S]*(holdSeat|SeatReservationService|reserve)",
      },
    ],
    solutionCode: `=== CLEAN HLD vs LLD SEPARATION ===
HLD:
- Clients (Web/Mobile) -> CDN -> L7 Load Balancer -> API Gateway (TLS, auth, rate limiting)
- Booking Service (stateless replicas) -> Redis Cluster (venue seat-map cache + short hold TTL)
- PostgreSQL Primary + 2 Read Replicas (ACID seat bookings, unique active hold constraint)
- Kafka topic ticket-events (24 partitions, keyed by event_id) -> Notification & Analytics workers
- External Payment PSP integration with Webhook receiver & Circuit Breaker

LLD:
- Interfaces: SeatLockManager, PaymentStrategy (UpiPaymentStrategy, CardPaymentStrategy), PaymentGatewayAdapter
- Domain model: Event, VenueSeat, Booking, SeatState (AVAILABLE -> HELD -> BOOKED)
- SeatReservationService orchestrates SeatLockManager and BookingRepository inside one transaction
- Unit-level concurrency: ReentrantLock / optimistic @Version check on Booking entity

INTERFACE BOUNDARY:
- HLD Booking Service exposes POST /v1/events/{eventId}/holds -> delegates to LLD SeatReservationService.holdSeat(eventId, seatIds, userId, idempotencyKey)`,
    solutionExplanation:
      "HLD defines macro components, network hops, SLAs, data stores, and failure domains. LLD zooms inside a single service boundary to specify class diagrams, SOLID interfaces, design patterns, and in-process concurrency. Separating them prevents interviewers from thinking you confuse local JVM locks with distributed consistency.",
    expectedOutput:
      "HLD cleanly shows multi-node topology; LLD cleanly shows classes/patterns; INTERFACE BOUNDARY bridges the two.",
  },

  "fr-and-nfr": {
    title: "Quantify Vague Chat Requirements into FR & NFR",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Product handed you a Slack message: 'Build a fast, super reliable, scalable chat app like WhatsApp where users message friends.' Convert those hand-wavy adjectives into testable Functional Requirements (FR) and quantified Non-Functional Requirements (NFR) with concrete SLO numbers.",
    language: "text",
    starterCode: `=== REQUIREMENTS DRAFT (TOO VAGUE) ===
FR:
- Users can chat nicely
- It should be fast and never lose messages

NFR:
- High availability
- Low latency
- Scalable and secure
- Strongly consistent everywhere`,
    tasks: [
      "Replace vague FR items with concrete user-facing capabilities (1:1 & group messaging, delivery receipts, offline sync) and note one `Out of Scope:` item.",
      "Quantify NFRs with measurable SLO targets: availability (`99.99%`), p99 delivery latency (`< 200 ms`), DAU/QPS target, and durability (`RPO = 0` / zero acknowledged message loss).",
      "Choose a realistic CAP/consistency tradeoff per feature (e.g., per-chat monotonic ordering vs eventual presence status) instead of 'strongly consistent everywhere'.",
    ],
    hints: [
      "Availability of `99.99%` means ~52 min downtime/year; `RPO = 0` means ack only after durable write.",
      "Separate strict ordering/durability for messages from eventual consistency for online/typing indicators.",
    ],
    checks: [
      {
        label: "Includes testable FRs and explicit Out of Scope line",
        pattern: "Out of Scope:",
      },
      {
        label: "Quantifies availability SLA and p99 latency SLO",
        pattern: "99\\.9+\\d*%[\\s\\S]*p99[\\s\\S]*\\d+\\s*ms",
      },
      {
        label: "Specifies durability target (RPO / zero loss after ack)",
        pattern: "(RPO\\s*=\\s*0|zero (message )?loss|durab)",
      },
      {
        label: "States explicit consistency tradeoff instead of 'everywhere'",
        forbidPattern: "strongly consistent everywhere",
      },
    ],
    solutionCode: `=== TESTABLE FR & QUANTIFIED NFR ===
FR:
- 1:1 and group messaging (up to 256 members) with persisted history
- Delivery & read receipts (SENT -> DELIVERED -> READ)
- Offline message inbox sync when reconnecting on any device
- Online/last-seen presence indicator
Out of Scope: Voice/video calling, Stories, end-to-end encrypted backup search (v1)

NFR:
- Availability: 99.99% (~52.6 min/yr downtime) for message send/receive; presence may degrade gracefully
- Latency: p99 < 200 ms end-to-end delivery within the same region (< 450 ms cross-region)
- Scale: 100M DAU, ~1M peak concurrent WebSockets/node tier, 500K avg msgs/sec (1.5M peak)
- Durability: RPO = 0 (ACK sent to client only after replicated durable write); RTO < 5 min
- Consistency: Strong per-conversation sequence ordering (monotonically increasing msg_id); eventual consistency for online/typing presence
- Security: TLS 1.3 in transit, AES-256 at rest, E2EE Signal protocol for message payloads`,
    solutionExplanation:
      "Every NFR must drive an architectural decision: 99.99% demands multi-AZ failover; p99 < 200 ms rules out polling and favors stateful WebSocket gateways; RPO = 0 requires quorum/sync replication before returning ACK; separating strong message order from eventual presence avoids over-engineering presence writes.",
    expectedOutput:
      "All requirements are unambiguous, measurable, scoped, and directly tied to architecture choices.",
  },

  "capacity-estimation": {
    title: "Back-of-the-Envelope URL Shortener Sizing Script",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 12,
    scenario:
      "You are designing a Bitly-like URL shortener for 100M new short URLs/month and a 100:1 read-to-write ratio. Implement the quick Python estimation function so you can justify QPS, peak QPS (3x), 5-year replicated storage, 80/20 Redis cache RAM, and read bandwidth in interviews without mental-math slips.",
    language: "python",
    starterCode: `def estimate_url_shortener(
    writes_per_month: int = 100_000_000,
    read_write_ratio: int = 100,
    years: int = 5,
    bytes_per_record: int = 500,
    replication_factor: int = 3,
    peak_multiplier: int = 3,
) -> dict:
    seconds_per_month = 30 * 24 * 3600  # ~2.592M (interview shortcut: 2.5M)
    # TODO: compute write_qps, read_qps, peak_read_qps
    # TODO: compute 5-year total records and replicated storage_tb
    # TODO: compute cache_gb (20% of daily reads * bytes_per_record)
    # TODO: compute read_bandwidth_mbps
    return {}

print(estimate_url_shortener())`,
    tasks: [
      "Compute `write_qps`, `read_qps` (`write_qps * read_write_ratio`), and `peak_read_qps` (`read_qps * peak_multiplier`).",
      "Compute 5-year total storage in TB including `replication_factor` (use `10**12` or `1024**4`, be explicit).",
      "Compute daily 80/20 hot cache RAM in GB (`daily_reads * 0.20 * bytes_per_record`) and egress `read_bandwidth_mbps` (`read_qps * bytes_per_record * 8 / 1e6`).",
    ],
    hints: [
      "100M / 2.592M ~= 38.6 writes/sec, so 100:1 reads ~= 3,858 reads/sec (~11.6K peak).",
      "5 years = 60 months -> 6B records -> 6B * 500 B = 3 TB raw -> 9 TB with 3x replication.",
    ],
    checks: [
      {
        label: "Calculates write_qps, read_qps, and peak_read_qps",
        pattern: "write_qps[\\s\\S]*read_qps[\\s\\S]*peak_read_qps",
      },
      {
        label: "Includes replication_factor in storage calculation",
        pattern: "replication_factor",
      },
      {
        label: "Computes 80/20 hot cache RAM using 0.2",
        pattern: "(0\\.2|20\\s*/\\s*100)",
      },
      {
        label: "Converts bytes/sec to Mbps (* 8)",
        pattern: "\\*\\s*8",
      },
    ],
    solutionCode: `def estimate_url_shortener(
    writes_per_month: int = 100_000_000,
    read_write_ratio: int = 100,
    years: int = 5,
    bytes_per_record: int = 500,
    replication_factor: int = 3,
    peak_multiplier: int = 3,
) -> dict:
    seconds_per_month = 30 * 24 * 3600
    write_qps = writes_per_month / seconds_per_month
    read_qps = write_qps * read_write_ratio
    peak_read_qps = read_qps * peak_multiplier

    total_records = writes_per_month * 12 * years
    storage_tb = (total_records * bytes_per_record * replication_factor) / 1e12

    daily_reads = read_qps * 86_400
    cache_gb = (daily_reads * 0.20 * bytes_per_record) / 1e9

    read_bandwidth_mbps = (read_qps * bytes_per_record * 8) / 1e6

    return {
        "write_qps": round(write_qps, 1),
        "read_qps": round(read_qps, 1),
        "peak_read_qps": round(peak_read_qps, 1),
        "storage_tb": round(storage_tb, 2),
        "cache_gb": round(cache_gb, 2),
        "read_bandwidth_mbps": round(read_bandwidth_mbps, 1),
    }

if __name__ == "__main__":
    print(estimate_url_shortener())`,
    solutionExplanation:
      "Always derive from a single anchor (`1 month ~= 2.5M–2.6M sec`, `1 day = 86,400 ~= 100K sec`), explicitly apply peak factor (3x–5x) and replication factor (3x), and convert bytes to bits (`* 8`) for Mbps. Note that 33 GB of hot daily reads fits comfortably in one Redis shard pair, while 9 TB over 5 years easily fits on 3 sharded Postgres clusters or DynamoDB.",
    expectedOutput:
      "{'write_qps': 38.6, 'read_qps': 3858.0, 'peak_read_qps': 11574.1, 'storage_tb': 9.0, 'cache_gb': 33.33, 'read_bandwidth_mbps': 15.4}",
    runLocally: "python3 estimate.py",
  },

  "latency-vs-throughput": {
    title: "Fix Serial Fan-Out Latency & Size Concurrency via Little's Law",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A product-page aggregator calls 5 downstream microservices sequentially (~45 ms each = 225 ms p50, >900 ms p99) and its fixed 10-thread worker pool is saturating at 200 RPS. Parallelize the fan-out with per-call timeouts and implement Little's Law (`L = lambda * W`) pool sizing.",
    language: "python",
    starterCode: `import time
from concurrent.futures import ThreadPoolExecutor

def fetch_service(name: str, latency_ms: int) -> dict:
    time.sleep(latency_ms / 1000.0)
    return {name: "ok"}

def aggregate_product_page(calls: list[tuple[str, int]]) -> dict:
    # BUG: sequential loop sums latencies instead of taking max(latency)!
    merged = {}
    for name, ms in calls:
        merged.update(fetch_service(name, ms))
    return merged

def littles_law_concurrency(target_rps: float, p99_latency_ms: float) -> int:
    # TODO: return required in-flight slots L = lambda * W (rounded up with headroom)
    return 0`,
    tasks: [
      "Replace the sequential loop in `aggregate_product_page` with concurrent fan-out using `ThreadPoolExecutor` and per-future `timeout=`.",
      "Degrade gracefully when a non-critical call times out instead of blowing up the entire page.",
      "Implement `littles_law_concurrency(target_rps, p99_latency_ms)` using `L = target_rps * (p99_latency_ms / 1000.0)` with `math.ceil` and headroom.",
    ],
    hints: [
      "Submit all calls first into a dict `{future: name}`, then call `future.result(timeout=...)` (or `as_completed`).",
      "At 200 RPS and 225 ms average latency, `L = 200 * 0.225 = 45` concurrent threads needed—far above 10!",
    ],
    checks: [
      {
        label: "Uses ThreadPoolExecutor submit for parallel fan-out",
        pattern: "pool\\.submit|executor\\.submit",
      },
      {
        label: "Applies timeout when collecting future results",
        pattern: "\\.result\\s*\\(\\s*timeout\\s*=",
      },
      {
        label: "Computes Little's Law L = lambda * W in seconds",
        pattern: "p99_latency_ms\\s*/\\s*1000",
      },
      {
        label: "Rounds up concurrency with math.ceil",
        pattern: "ceil\\s*\\(",
      },
    ],
    solutionCode: `import math
import time
from concurrent.futures import ThreadPoolExecutor, TimeoutError

def fetch_service(name: str, latency_ms: int) -> dict:
    time.sleep(latency_ms / 1000.0)
    return {name: "ok"}

def aggregate_product_page(
    calls: list[tuple[str, int]], timeout_s: float = 0.15
) -> dict:
    merged: dict = {}
    with ThreadPoolExecutor(max_workers=len(calls)) as executor:
        futures = {
            executor.submit(fetch_service, name, ms): name
            for name, ms in calls
        }
        for future, name in futures.items():
            try:
                merged.update(future.result(timeout=timeout_s))
            except TimeoutError:
                merged[name] = "fallback"
    return merged

def littles_law_concurrency(
    target_rps: float, p99_latency_ms: float, headroom: float = 1.25
) -> int:
    avg_wait_sec = p99_latency_ms / 1000.0
    return math.ceil(target_rps * avg_wait_sec * headroom)`,
    solutionExplanation:
      "Sequential fan-out adds latencies (`sum`), whereas parallel fan-out bounds latency by the slowest dependency (`max` capped by timeout). Little's Law (`L = λW`) explains why cutting latency from 225 ms to 60 ms cuts required in-flight workers by nearly 4x at the exact same throughput—and why high-throughput pools collapse when tail latency spikes.",
    expectedOutput:
      "Fan-out completes in ~55 ms instead of 225 ms; littles_law_concurrency(200, 60) -> 15 slots.",
    runLocally: "python3 -c 'import math; print(math.ceil(200 * 0.06 * 1.25))'",
  },

  "vertical-vs-horizontal-scaling": {
    title: "Refactor a Monster Box into Horizontally Scaled K8s",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your checkout API runs on a single `replicas: 1` pod requesting 32 vCPU / 128 GiB RAM. Every deploy causes downtime and one OOM kills 100% of traffic. Refactor the manifest into horizontally scaled stateless pods with HPA, PDB, and anti-affinity across zones.",
    language: "yaml",
    starterCode: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api
spec:
  replicas: 1
  template:
    spec:
      containers:
        - name: app
          image: registry/checkout:1.4.0
          resources:
            requests:
              cpu: "32"
              memory: "128Gi"`,
    tasks: [
      "Right-size each pod (e.g., `cpu: \"1\"`, `memory: \"2Gi\"`), increase `replicas: 4`, and add `topologySpreadConstraints` or `podAntiAffinity` across availability zones.",
      "Add a `HorizontalPodAutoscaler` (`autoscaling/v2`) scaling between `minReplicas: 4` and `maxReplicas: 20` on 70% CPU.",
      "Add a `PodDisruptionBudget` (`minAvailable` or `maxUnavailable`) so voluntary node drains never drop all replicas.",
    ],
    hints: [
      "Use `---` YAML document separators between `Deployment`, `HorizontalPodAutoscaler`, and `PodDisruptionBudget`.",
      "Smaller uniform pods bin-pack better, restart faster, and limit blast radius to 1/N of capacity.",
    ],
    checks: [
      {
        label: "Uses multiple right-sized replicas (>= 3)",
        pattern: "replicas:\\s*([3-9]|\\d{2,})",
      },
      {
        label: "Removes single-box 32 vCPU / 128Gi request",
        forbidPattern: "memory:\\s*\"?128Gi\"?",
      },
      {
        label: "Defines HorizontalPodAutoscaler with min/max replicas",
        pattern: "kind:\\s*HorizontalPodAutoscaler[\\s\\S]*minReplicas:[\\s\\S]*maxReplicas:",
      },
      {
        label: "Adds PodDisruptionBudget and AZ spread/anti-affinity",
        pattern: "kind:\\s*PodDisruptionBudget[\\s\\S]*(topologySpreadConstraints|podAntiAffinity)",
      },
    ],
    solutionCode: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  selector:
    matchLabels:
      app: checkout-api
  template:
    metadata:
      labels:
        app: checkout-api
    spec:
      containers:
        - name: app
          image: registry/checkout:1.4.0
          resources:
            requests:
              cpu: "1"
              memory: "2Gi"
            limits:
              memory: "2Gi"
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: checkout-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout-api
  minReplicas: 4
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: checkout-api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: checkout-api
# Place topologySpreadConstraints on Deployment.spec.template.spec:
# topologySpreadConstraints:
#   - maxSkew: 1
#     topologyKey: topology.kubernetes.io/zone
#     whenUnsatisfiable: ScheduleAnyway`,
    solutionExplanation:
      "Vertical scaling hits a hardware ceiling and keeps a single point of failure. Horizontal scaling trades a little network/coordination complexity for elastic capacity, zero-downtime rolling deploys (`maxUnavailable: 0`), zone-level fault isolation, and a fraction of the blast radius on crashes.",
    expectedOutput:
      "3 valid Kubernetes manifests deploying 4-20 HA pods across AZs with zero-downtime drains.",
  },

  "stateful-vs-stateless": {
    title: "Remove Local Session & Disk State from Checkout Nodes",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "After adding a second replica behind the ALB, users get randomly logged out (401) and uploaded invoice PDFs return 404 on half of requests. The controller stores session carts in an in-memory `ConcurrentHashMap` and writes PDFs to `/tmp/invoices`. Make the service truly stateless.",
    language: "java",
    starterCode: `@RestController
public class InvoiceController {
    // BUG 1: node-local session state breaks horizontal scaling
    private final Map<String, String> localSessions = new ConcurrentHashMap<>();

    @PostMapping("/invoices")
    public String upload(String sessionId, byte[] pdf) throws IOException {
        if (!localSessions.containsKey(sessionId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        // BUG 2: node-local disk disappears on restart / another pod
        Path file = Path.of("/tmp/invoices", UUID.randomUUID() + ".pdf");
        Files.write(file, pdf);
        return file.toString();
    }
}`,
    tasks: [
      "Replace `localSessions` with shared Redis lookups (`StringRedisTemplate` or Spring Session) backed by a TTL.",
      "Replace local `/tmp/invoices` file writes with object storage (`S3Client.putObject` or presigned upload URL).",
      "Return the object storage key / URL so any replica can serve subsequent requests without sticky sessions.",
    ],
    hints: [
      "Inject `StringRedisTemplate` and check `redis.opsForValue().get(\"session:\" + sessionId)`.",
      "Use `s3Client.putObject(PutObjectRequest.builder().bucket(...).key(...).build(), RequestBody.fromBytes(pdf))`.",
    ],
    checks: [
      {
        label: "Removes node-local ConcurrentHashMap session store",
        forbidPattern: "ConcurrentHashMap",
      },
      {
        label: "Reads session state from shared Redis store",
        pattern: "(StringRedisTemplate|RedisTemplate|redis\\.opsForValue|redis\\.get)",
      },
      {
        label: "Removes local /tmp disk writes",
        forbidPattern: "/tmp/invoices",
      },
      {
        label: "Persists invoice bytes to object storage (S3 / presigned URL)",
        pattern: "(s3Client\\.putObject|PutObjectRequest|presign)",
      },
    ],
    solutionCode: `@RestController
public class InvoiceController {
    private final StringRedisTemplate redis;
    private final S3Client s3Client;
    private final String bucket = "revizo-invoices-prod";

    public InvoiceController(StringRedisTemplate redis, S3Client s3Client) {
        this.redis = redis;
        this.s3Client = s3Client;
    }

    @PostMapping("/invoices")
    public String upload(@RequestHeader("X-Session-Id") String sessionId,
                         @RequestBody byte[] pdf) {
        String userId = redis.opsForValue().get("session:" + sessionId);
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        String key = "invoices/" + userId + "/" + UUID.randomUUID() + ".pdf";
        s3Client.putObject(
            PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType("application/pdf")
                .build(),
            RequestBody.fromBytes(pdf)
        );
        return key;
    }
}`,
    solutionExplanation:
      "Sticky sessions mask bugs rather than fixing them—when a pod dies, its users lose sessions and uploaded files. Externalizing ephemeral auth state to Redis (or stateless signed JWTs) and blob state to S3 allows any pod behind a round-robin load balancer to handle any request identically.",
    expectedOutput:
      "Zero 401 logouts or 404 PDFs across multi-AZ replicas and rolling restarts.",
  },

  "elasticity-auto-scaling": {
    title: "Stop Kubernetes HPA Flapping During Traffic Spikes",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Every evening at 7 PM your HPA oscillates wildly from 4 -> 30 -> 6 -> 28 pods, causing cold-start 503s on scale-up and dropped requests on aggressive scale-down. Harden the HPA `behavior` policies, add a realistic CPU target, and include queue/custom-metric scaling guidance.",
    language: "yaml",
    starterCode: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-worker-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-worker
  minReplicas: 1
  maxReplicas: 40
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 95
  # BUG: no behavior stabilizationWindowSeconds or asymmetric scale policy!`,
    tasks: [
      "Lower CPU target from `95` to `65`-`70` and raise `minReplicas` to at least `3` for HA headroom during scale-up.",
      "Add `behavior.scaleUp` with short stabilization (`0`-`30s`) and fast burst policies so spikes absorb quickly.",
      "Add `behavior.scaleDown` with `stabilizationWindowSeconds: 300` (5 min) and capped step-down (`value: 10` Percent per 60s) to stop thrashing.",
    ],
    hints: [
      "Asymmetric scaling is the golden rule of elasticity: scale UP fast, scale DOWN slow.",
      "Wait until you also set `readinessProbe` + `preStop` sleep on the Deployment so scaled pods finish in-flight work.",
    ],
    checks: [
      {
        label: "Lowers CPU target out of saturation zone (<= 75%)",
        pattern: "averageUtilization:\\s*(5\\d|6\\d|7[0-5])",
      },
      {
        label: "Raises minReplicas for HA baseline (>= 2)",
        pattern: "minReplicas:\\s*([2-9]|\\d{2,})",
      },
      {
        label: "Configures scaleUp policy in behavior section",
        pattern: "scaleUp:[\\s\\S]*policies:",
      },
      {
        label: "Adds >= 300s scaleDown stabilizationWindowSeconds",
        pattern: "scaleDown:[\\s\\S]*stabilizationWindowSeconds:\\s*(300|[3-9]\\d{2}|\\d{4,})",
      },
    ],
    solutionCode: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-worker-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-worker
  minReplicas: 3
  maxReplicas: 40
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 65
    - type: External
      external:
        metric:
          name: kafka_consumer_lag_per_pod
        target:
          type: AverageValue
          averageValue: "100"
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 15
      policies:
        - type: Percent
          value: 100
          periodSeconds: 60
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 10
          periodSeconds: 60
        - type: Pods
          value: 2
          periodSeconds: 60
      selectPolicy: Min`,
    solutionExplanation:
      "At 95% CPU target, pods are already queueing requests before the autoscaler reacts. Asymmetric policies (`scaleUp` aggressive, `scaleDown` with a 5-minute stabilization window and `selectPolicy: Min`) eliminate flapping. Queue-backed workers should also scale on consumer lag (via KEDA / External metrics), not CPU alone.",
    expectedOutput:
      "Smooth ramp-up on evening spikes and gradual, zero-503 step-down once traffic subsides.",
  },

  "active-active-vs-passive-ha": {
    title: "Configure Multi-Region DNS Failover & RPO/RTO Targets",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Your SaaS platform runs in `us-east-1` (primary) and `eu-west-1` (DR). During a simulated `us-east-1` outage, customers still hit the dead region for 30 minutes because DNS has no health check and a 3600s TTL. Design an active-passive DNS failover spec and document when you'd upgrade to active-active.",
    language: "yaml",
    starterCode: `dns_routing:
  domain: api.example.com
  ttl_seconds: 3600
  records:
    - region: us-east-1
      role: PRIMARY
      endpoint: alb-us.example.com
      # BUG: no health check, no SECONDARY failover record!
dr_objectives:
  rpo_minutes: TBD
  rto_minutes: TBD`,
    tasks: [
      "Drop DNS TTL to `30`-`60` seconds and attach HTTPS `/health/ready` health checks with fast failure threshold.",
      "Add `SECONDARY` failover record pointing to `eu-west-1` with `evaluate_target_health: true`.",
      "Define realistic `rpo_minutes`, `rto_minutes`, and an `active_active_upgrade` note covering DB write conflict strategy (home-region pinning / CRDTs / Spanner).",
    ],
    hints: [
      "Active-Passive (Warm Standby) gives ~1-5 min RTO and low write-conflict risk; Active-Active gives near-zero RTO but requires home-region pinning or multi-master conflict resolution.",
      "Health-check `/health/ready` (checking DB connectivity), not a static nginx 200 OK page.",
    ],
    checks: [
      {
        label: "Lowers DNS TTL to <= 60 seconds for rapid failover",
        pattern: "ttl_seconds:\\s*([1-5]\\d|60)",
      },
      {
        label: "Attaches deep readiness health check",
        pattern: "health_check:[\\s\\S]*(/health|/ready)",
      },
      {
        label: "Configures SECONDARY failover record to eu-west-1",
        pattern: "(role:\\s*SECONDARY[\\s\\S]*eu-west-1|eu-west-1[\\s\\S]*role:\\s*SECONDARY)",
      },
      {
        label: "States explicit RPO, RTO, and active-active write-conflict strategy",
        pattern: "rpo_minutes:\\s*\\d+[\\s\\S]*rto_minutes:\\s*\\d+[\\s\\S]*(pinning|CRDT|Spanner|multi-master)",
      },
    ],
    solutionCode: `dns_routing:
  domain: api.example.com
  policy: FAILOVER
  ttl_seconds: 30
  records:
    - region: us-east-1
      role: PRIMARY
      endpoint: alb-us.example.com
      evaluate_target_health: true
      health_check:
        path: /health/ready
        protocol: HTTPS
        interval_seconds: 10
        failure_threshold: 3
    - region: eu-west-1
      role: SECONDARY
      endpoint: alb-eu.example.com
      evaluate_target_health: true
      health_check:
        path: /health/ready
        protocol: HTTPS
        interval_seconds: 10
        failure_threshold: 3
dr_objectives:
  topology: active-passive-warm-standby
  rpo_minutes: 1
  rto_minutes: 5
  db_promotion: "Async cross-region replica promoted with fencing token; clients retried via idempotency keys"
  active_active_upgrade: "Adopt tenant home-region pinning (Global Router -> shard owner region) or Spanner/CRDTs when RTO < 10s or GDPR residency requires dual active writes"`,
    solutionExplanation:
      "Active-Passive Warm Standby keeps standby compute small and avoids split-brain dual-master writes while hitting ~1 min RPO / ~5 min RTO. Moving to Active-Active slashes RTO toward zero and reduces geo-latency, but forces you to solve multi-region write conflicts via home-region pinning, TrueTime-style serialization, or CRDTs.",
    expectedOutput:
      "Failover shifts traffic to eu-west-1 in ~60-90 seconds (3x10s probe + 30s TTL) with clear RPO/RTO bounds.",
  },

  "monolith-vs-microservices": {
    title: "Cure Premature Microservice Sprawl with a Modular Monolith",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A 6-engineer startup split an MVP into 14 microservices. Adding one checkout field requires 6 PRs, distributed transactions fail silently, and p99 latency jumped 5x from network hops. Refactor the topology into a Modular Monolith and document the 3 evidence-based triggers to extract ONE future service.",
    language: "text",
    starterCode: `=== CURRENT (14 MICROSERVICES, 6 ENGINEERS) ===
user-svc -> auth-svc -> profile-svc -> address-svc -> cart-svc ->
pricing-svc -> tax-svc -> coupon-svc -> inventory-svc -> order-svc ->
invoice-svc -> email-svc -> pdf-render-svc -> analytics-svc
(All sharing one postgres cluster with cross-table joins!)`,
    tasks: [
      "Collapse tightly coupled CRUD services into isolated domain modules inside a single deployable `modular-monolith` with strict package/schema boundaries (no cross-module table joins).",
      "Extract only the genuinely distinct runtime profile (e.g., CPU/memory-heavy `pdf-render-svc` or async worker) behind a queue.",
      "List 3 objective extraction criteria (independent scaling profile, separate team ownership, fault/compliance isolation).",
    ],
    hints: [
      "Conway's Law: 6 engineers can cleanly own 1-2 deployables, not 14.",
      "Keep logical boundaries enforced by separate DB schemas (`orders.*`, `catalog.*`, `billing.*`) and public module facades (e.g. ArchUnit).",
    ],
    checks: [
      {
        label: "Proposes Modular Monolith with isolated module boundaries",
        pattern: "modular[- ]monolith[\\s\\S]*(schema|facade|boundary|ArchUnit)",
      },
      {
        label: "Forbids cross-module direct table joins",
        pattern: "(no cross[- ]module|forbid.*join|separate.*schema)",
      },
      {
        label: "Extracts CPU-heavy pdf-render worker asynchronously via queue",
        pattern: "pdf-render[\\s\\S]*(queue|async|worker|Kafka|SQS)",
      },
      {
        label: "Lists 3 concrete microservice extraction triggers",
        pattern: "(independent scal|team ownership|fault|compliance)",
      },
    ],
    solutionCode: `=== REFACTORED ARCHITECTURE (6 ENGINEERS) ===
1. core-api (Modular Monolith - single deployable, ACID local txns):
   - Modules: identity, catalog, cart_pricing, orders, billing
   - Strict rule: no cross-module DB joins; modules communicate only via typed public facades (enforced by ArchUnit / lint rules)
   - Separate PostgreSQL schemas per module (identity.*, orders.*, billing.*) to keep future extraction painless

2. pdf-render-worker (Extracted async service):
   - Consumes InvoiceRequested events from SQS/Kafka so headless Chromium spikes never starve checkout API CPU/RAM

=== EXTRACTION TRIGGERS (EXTRACT ONLY WHEN TRUE) ===
1. Independent scaling profile: module needs 10x CPU/GPU/RAM or different runtime than core API.
2. Team ownership / deploy velocity: >2 dedicated teams hitting merge contention on the same module.
3. Fault or compliance isolation: PCI/PII vault or flaky third-party integration that must be blast-radius isolated.`,
    solutionExplanation:
      "A well-structured Modular Monolith gives you 90% of microservices' maintainability—clean module boundaries, isolated schemas, clear ownership—with zero distributed-transaction tax, nanosecond in-process calls, and atomic deploys. Extract services only when workload physics, org scale, or compliance strictly demand it.",
    expectedOutput:
      "Deploys shrink from 14 coordinated repos to 1 modular monolith + 1 isolated async worker.",
  },

  "dns-and-anycast": {
    title: "Diagnose Stale DNS TTL & Script Zero-Downtime Cutover",
    mode: "cli-lab",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "You must migrate `api.revizo.io` to a new Anycast global load balancer IP (`198.51.100.42`) without dropping clients still caching the old IP (`203.0.113.10`) for 24 hours. Write the Bash diagnostic & step-down cutover runbook using `dig`.",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# TODO 1: Query authoritative NS and inspect current TTL for api.revizo.io
# TODO 2: Trace full recursive DNS chain (root -> TLD -> auth)
# TODO 3: Write the 3-phase TTL step-down cutover plan before switching A record`,
    tasks: [
      "Use `dig` to inspect the current A record + TTL and check authoritative nameserver answers directly.",
      "Trace full DNS delegation using `dig +trace` to verify no stale delegation or CNAME flattening bugs.",
      "Document the safe TTL step-down sequence (wait old TTL -> lower to 60s -> flip A record to Anycast IP -> raise TTL back) and explain BGP Anycast routing briefly.",
    ],
    hints: [
      "`dig +noall +answer api.revizo.io A` shows exact remaining TTL cleanly.",
      "You MUST lower TTL at least one full *old* TTL window BEFORE flipping the IP, otherwise caches hold the old IP for 24h.",
    ],
    checks: [
      {
        label: "Uses dig to query A record / authoritative NS",
        pattern: "(dig\\s+.*api\\.revizo\\.io|DOMAIN=\"?api\\.revizo\\.io\"?[\\s\\S]*dig\\s+)",
      },
      {
        label: "Traces recursive resolution via dig +trace",
        pattern: "dig\\s+\\+trace",
      },
      {
        label: "Includes TTL step-down wait before changing IP",
        pattern: "(lower|step[- ]down|ttl).*60[\\s\\S]*198\\.51\\.100\\.42",
      },
      {
        label: "Explains Anycast BGP nearest-POP routing",
        pattern: "Anycast[\\s\\S]*(BGP|nearest|POP|same IP)",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
set -euo pipefail
DOMAIN="api.revizo.io"

# 1. Inspect current cached record & exact remaining TTL
dig +noall +answer "$DOMAIN" A
AUTH_NS=$(dig +short "$DOMAIN" NS | head -n 1)
dig "@$AUTH_NS" "$DOMAIN" A

# 2. Trace full DNS resolution chain: root -> .io TLD -> authoritative NS
dig +trace "$DOMAIN" A

# 3. Zero-downtime cutover sequence:
# Phase A (T - 24h): Lower TTL from 86400s -> 60s on authoritative DNS. Wait full old TTL (24h).
# Phase B (T = 0):   Update A record 203.0.113.10 -> 198.51.100.42 (Anycast VIP).
#                    Keep old ingress running 24h+ to drain stubborn/broken-TTL resolvers.
# Phase C (T + 24h): Verify old IP RPS == 0, raise TTL back to 300s-3600s.
#
# Why Anycast? Multiple global POPs announce the SAME IP (198.51.100.42) via BGP;
# routers automatically forward packets to the topologically nearest healthy POP.`,
    solutionExplanation:
      "Changing an IP without lowering the TTL first guarantees a split-traffic migration window equal to the old TTL (plus misbehaving clients ignoring TTL). Using `dig @auth-ns` bypasses local caches to confirm propagation, while BGP Anycast lets every edge POP advertise one VIP for low latency and instant DDoS absorption.",
    expectedOutput:
      "api.revizo.io. 60 IN A 198.51.100.42 returned globally with zero dropped connections.",
    runLocally: "dig +noall +answer +trace example.com A",
  },

  "cdn-push-vs-pull": {
    title: "Fix Dangerous CDN Cache-Control Headers in Nginx",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "An engineer enabled Pull CDN with a blanket `Cache-Control: public, max-age=86400`. Two disasters hit immediately: Alice saw Bob's `/api/me` profile JSON, and users stayed stuck on old JS chunks after deploy. Fix the headers for static hashed assets, HTML shell, and private API routes.",
    language: "yaml",
    starterCode: `# Nginx origin responses behind Pull CDN (BROKEN!)
routes:
  /assets/*:
    Cache-Control: "public, max-age=86400"
  /index.html:
    Cache-Control: "public, max-age=86400"
  /api/me:
    Cache-Control: "public, max-age=86400"`,
    tasks: [
      "Mark fingerprinted `/assets/*` as `public, max-age=31536000, immutable` (1 year, cache-busted by content hash).",
      "Configure `/index.html` with short CDN TTL plus `stale-while-revalidate` so deploys propagate quickly without origin hammering.",
      "Lock down `/api/me` with `private, no-store` so shared CDNs never cache per-user responses, and add `Vary` header hygiene for compressed/localized assets.",
    ],
    hints: [
      "`immutable` prevents even browser reload conditional GETs on hashed filenames like `app.8f2a1.js`.",
      "Never put `public` on authenticated endpoints; also avoid `Vary: User-Agent` (destroys hit ratio) — prefer `Vary: Accept-Encoding`.",
    ],
    checks: [
      {
        label: "Caches hashed static assets for 1 year with immutable",
        pattern: "/assets/\\*[\\s\\S]*max-age=31536000[\\s\\S]*immutable",
      },
      {
        label: "Uses short TTL / stale-while-revalidate on HTML shell",
        pattern: "/index\\.html[\\s\\S]*(s-maxage|max-age=([0-9]|[1-9]\\d|300)|no-cache)[\\s\\S]*stale-while-revalidate",
      },
      {
        label: "Prevents CDN caching of /api/me with private, no-store",
        pattern: "/api/me[\\s\\S]*private,\\s*no-store",
      },
      {
        label: "Documents Push vs Pull CDN tradeoff and Vary header",
        pattern: "(Vary:.*Accept-Encoding|Push CDN|Pull CDN)",
      },
    ],
    solutionCode: `# Nginx origin responses behind Pull CDN (HARDENED)
routes:
  /assets/*:
    # Content-hashed bundles (app.8f2a1c.js) never change -> max cache
    Cache-Control: "public, max-age=31536000, immutable"
    Vary: "Accept-Encoding"
  /index.html:
    # Fast deploy rollout without origin thundering herd
    Cache-Control: "public, max-age=0, s-maxage=60, stale-while-revalidate=300"
    Vary: "Accept-Encoding"
  /api/me:
    # Per-user authenticated payload -> NEVER store on shared CDN edge
    Cache-Control: "private, no-store"
# Note: Pull CDN fits dynamic web apps/long-tail assets (auto-fetched on miss).
# Push CDN fits large known media releases (4K video, OS updates) uploaded pre-launch.`,
    solutionExplanation:
      "Caching rules must match mutability and visibility. Fingerprinted bundles are immutable for 1 year; HTML shells use short `s-maxage` + `stale-while-revalidate` so deploys stay fresh while absorbing traffic spikes; personalized APIs demand `private, no-store` to prevent catastrophic cross-user data leaks.",
    expectedOutput:
      "Zero cross-user leaks on /api/me, 99%+ CDN hit ratio on /assets/*, <60s HTML deploy visibility.",
  },

  "forward-vs-reverse-proxy": {
    title: "Harden a Reverse Proxy & Document Forward Proxy Egress",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your backend apps receive `10.0.1.5` (the proxy IP) instead of real client IPs, redirect HTTPS users to HTTP, and hang forever when an upstream stalls. Write a proper reverse proxy block preserving client identity and add a short forward-proxy egress policy comparison.",
    language: "text",
    starterCode: `server {
    listen 80;
    location /api/ {
        proxy_pass http://app_backend;
        # BUG: drops real client IP, protocol, Host header, and timeouts!
    }
}`,
    tasks: [
      "Define an `upstream app_backend` pool with at least 2 private instances and configure `proxy_set_header` for `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto`.",
      "Set finite `proxy_connect_timeout` and `proxy_read_timeout` so stalled upstreams fail fast instead of exhausting worker sockets.",
      "Add a 2-line note distinguishing this **reverse proxy** (protects/routes servers) from a **forward proxy** (protects/filters outbound clients).",
    ],
    hints: [
      "Use `$proxy_add_x_forwarded_for` to append the client IP safely and `$scheme` for `X-Forwarded-Proto`.",
      "Forward proxy = Squid / corporate egress gateway controlling outbound internet access from internal clients.",
    ],
    checks: [
      {
        label: "Defines multi-node upstream pool",
        pattern: "upstream\\s+app_backend[\\s\\S]*server\\s+[\\d\\.]+:\\d+[\\s\\S]*server\\s+[\\d\\.]+:\\d+",
      },
      {
        label: "Forwards real client IP and scheme headers",
        pattern: "X-Forwarded-For[\\s\\S]*X-Forwarded-Proto",
      },
      {
        label: "Sets bounded connect and read proxy timeouts",
        pattern: "proxy_connect_timeout[\\s\\S]*proxy_read_timeout",
      },
      {
        label: "Distinguishes Forward Proxy vs Reverse Proxy direction",
        pattern: "forward proxy[\\s\\S]*(outbound|client|egress)",
      },
    ],
    solutionCode: `upstream app_backend {
    least_conn;
    server 10.0.2.11:8080 max_fails=3 fail_timeout=15s;
    server 10.0.2.12:8080 max_fails=3 fail_timeout=15s;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    location /api/ {
        proxy_pass http://app_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 2s;
        proxy_read_timeout 10s;
    }
}
# Reverse Proxy: sits in FRONT of servers (clients hit it; hides backend topology, TLS, LB, caching).
# Forward Proxy: sits in FRONT of internal clients (filters outbound egress, domain allowlists, corporate NAT/audit).`,
    solutionExplanation:
      "Clearing `Connection \"\"` with HTTP/1.1 enables upstream keep-alive pooling. Forwarding `X-Forwarded-For` and `X-Forwarded-Proto` lets rate limiters, audit logs, and OAuth redirects see the real client IP and HTTPS scheme. Bounded timeouts prevent slow backends from pinning every proxy worker.",
    expectedOutput:
      "Upstream logs display real client IPs, redirect URLs preserve https://, and dead nodes eject within 15s.",
  },

  "l4-vs-l7-load-balancing": {
    title: "Route Traffic Across L4 Passthrough vs L7 Canary Rules",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "You run both a high-throughput raw PostgreSQL/TCP proxy needing ultra-low latency with zero TLS decryption, and an HTTP checkout API needing 90/10 canary splitting plus `/v2` path routing. Configure both tiers correctly.",
    language: "yaml",
    starterCode: `load_balancers:
  db_proxy:
    layer: L7  # BUG: wrong layer for raw TCP/TLS passthrough!
  web_edge:
    layer: L4  # BUG: cannot inspect HTTP path or headers for canary!`,
    tasks: [
      "Assign `db_proxy` to `L4` (TCP/UDP, IP+port 4-tuple routing, TLS passthrough, DSR/minimal overhead).",
      "Assign `web_edge` to `L7` (HTTP termination, path-based routing `/api/v1` vs `/api/v2`, header/cookie canary split `90` / `10`).",
      "Attach active health checks to each pool (TCP dial for L4, HTTP `/health/ready` for L7).",
    ],
    hints: [
      "L4 operates on IP/port without terminating TLS or parsing HTTP headers; L7 parses full HTTP requests (cookies, JWTs, paths, gRPC methods).",
      "In production, teams often chain L4 (Anycast/NLB) in front of L7 (Envoy/ALB) to scale TLS termination horizontally.",
    ],
    checks: [
      {
        label: "Configures L4 TCP/TLS passthrough for db_proxy",
        pattern: "db_proxy:[\\s\\S]*layer:\\s*L4[\\s\\S]*(TCP|passthrough)",
      },
      {
        label: "Configures L7 HTTP routing on web_edge",
        pattern: "web_edge:[\\s\\S]*layer:\\s*L7[\\s\\S]*/api/v2",
      },
      {
        label: "Adds 90/10 canary weight split",
        pattern: "90[\\s\\S]*10",
      },
      {
        label: "Specifies appropriate L4 TCP vs L7 HTTP health checks",
        pattern: "health_check:[\\s\\S]*(tcp|/health)",
      },
    ],
    solutionCode: `load_balancers:
  db_proxy:
    layer: L4
    protocol: TCP
    tls_mode: passthrough
    routing: "5-tuple hash (src_ip, src_port, dst_ip, dst_port, proto)"
    health_check:
      type: tcp
      port: 5432
      interval_s: 5
    why: "Millions of packets/sec, zero HTTP parsing, preserves end-to-end DB TLS."

  web_edge:
    layer: L7
    protocol: HTTPS
    tls_mode: terminate
    health_check:
      type: http
      path: /health/ready
      expected_status: 200
    routes:
      - path: /api/v1
        pool: checkout-stable
        weight: 100
      - path: /api/v2
        split:
          - pool: checkout-stable
            weight: 90
          - pool: checkout-canary
            weight: 10
        header_override: "X-Canary: true -> checkout-canary"`,
    solutionExplanation:
      "L4 operates at the transport layer (ultra-fast, protocol-agnostic, zero TLS inspection). L7 operates at the application layer (understands paths, headers, cookies, JWTs, and gRPC frames). Combining an L4 NLB front door with an L7 Envoy/ALB fleet gives both massive packet scale and smart application routing.",
    expectedOutput:
      "Raw DB traffic flows with zero TLS termination overhead while /api/v2 safely splits 90/10 canary traffic.",
  },

  "load-balancing-algorithms": {
    title: "Fix Round-Robin Overload with Weighted Least Connections",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "During a mixed fleet rollout (`c7i.xlarge` weight 1 vs `c7i.4xlarge` weight 4), naive Round-Robin sends equal traffic to the small box while long streaming queries pile up on it. Implement Weighted Least Connections (`in_flight / weight`) with Power-of-Two-Choices (P2C) tie-breaking.",
    language: "python",
    starterCode: `from dataclasses import dataclass
import random

@dataclass
class Backend:
    name: str
    weight: int
    active_conns: int

class RoundRobinBalancer:
    def __init__(self, backends: list[Backend]):
        self.backends = backends
        self.idx = 0

    def pick(self) -> Backend:
        # BUG: ignores backend weight and active_conns!
        b = self.backends[self.idx % len(self.backends)]
        self.idx += 1
        return b`,
    tasks: [
      "Implement `pick_weighted_least_conn(backends)` choosing the healthy backend minimizing `active_conns / weight`.",
      "Add a `pick_p2c(backends)` method sampling 2 random distinct backends and picking the lower `active_conns / weight` (O(1) at 500+ backend scale).",
      "Increment `active_conns` on pick (and provide a safe guard when `weight <= 0` or empty healthy list).",
    ],
    hints: [
      "Effective load score is `b.active_conns / b.weight` — lower means more free proportional capacity.",
      "P2C (`random.sample(eligible, 2)`) avoids scanning every node on every packet and cuts herd effects across multiple independent load balancers.",
    ],
    checks: [
      {
        label: "Computes weighted load ratio active_conns / weight",
        pattern: "active_conns\\s*/\\s*(\\w+\\.)?weight",
      },
      {
        label: "Implements Power of Two Choices (random.sample(..., 2))",
        pattern: "random\\.sample\\s*\\([^,]+,\\s*2\\s*\\)",
      },
      {
        label: "Filters out unhealthy/zero-weight backends",
        pattern: "weight\\s*>\\s*0",
      },
      {
        label: "Increments active_conns when selecting a backend",
        pattern: "active_conns\\s*\\+=\\s*1",
      },
    ],
    solutionCode: `from dataclasses import dataclass
import random

@dataclass
class Backend:
    name: str
    weight: int
    active_conns: int = 0

class WeightedLeastConnBalancer:
    def __init__(self, backends: list[Backend]):
        self.backends = backends

    def _score(self, b: Backend) -> float:
        return b.active_conns / b.weight

    def pick_weighted_least_conn(self) -> Backend:
        eligible = [b for b in self.backends if b.weight > 0]
        if not eligible:
            raise RuntimeError("No healthy backends available")
        chosen = min(eligible, key=self._score)
        chosen.active_conns += 1
        return chosen

    def pick_p2c(self) -> Backend:
        eligible = [b for b in self.backends if b.weight > 0]
        if not eligible:
            raise RuntimeError("No healthy backends available")
        if len(eligible) == 1:
            chosen = eligible[0]
        else:
            a, b = random.sample(eligible, 2)
            chosen = a if self._score(a) <= self._score(b) else b
        chosen.active_conns += 1
        return chosen`,
    solutionExplanation:
      "Round-Robin assumes homogeneous servers and equal request cost. Weighted Least Connections adapts automatically to both heterogeneous hardware (`weight`) and slow/long-lived requests (`active_conns`). P2C gives nearly identical tail latency to global least-connections in O(1) time while avoiding synchronized herd behavior across dozens of LB nodes.",
    expectedOutput:
      "4x-weight nodes absorb ~4x concurrent traffic; stalled nodes stop receiving new connections automatically.",
    runLocally: "python3 -c 'print(10/4, 4/1)'",
  },

  "tls-termination-https": {
    title: "Harden TLS Termination, HSTS & OCSP Stapling",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A security scan flagged your edge load balancer: it accepts deprecated TLS 1.0/1.1, weak CBC ciphers, serves HTTP without redirecting to HTTPS, lacks HSTS, and forces clients to wait on third-party OCSP lookups during handshake. Harden the TLS config.",
    language: "yaml",
    starterCode: `tls_edge:
  http_port_80: serve_app_directly  # BUG: plaintext allowed!
  protocols: [TLSv1, TLSv1.1, TLSv1.2]
  ciphers: "ALL:!MD5"
  ocsp_stapling: false
  hsts: disabled`,
    tasks: [
      "Redirect all HTTP port 80 traffic to HTTPS with `301` and restrict `protocols` strictly to `TLSv1.2` and `TLSv1.3`.",
      "Replace `ALL:!MD5` with modern AEAD/PFS cipher suites (`ECDHE` + `AES-GCM` / `CHACHA20-POLY1305`).",
      "Enable `ocsp_stapling: true`, add a `Strict-Transport-Security` header (`max-age=31536000; includeSubDomains`), and note internal pod-to-pod `mTLS` (re-encryption) vs plaintext termination.",
    ],
    hints: [
      "TLS 1.3 removes RSA key exchange and mandates ephemeral forward-secret ciphers; handshakes drop from 2 RTT to 1 RTT.",
      "OCSP stapling caches CA revocation proof at the edge so clients never stall contacting the CA on every TLS handshake.",
    ],
    checks: [
      {
        label: "Disables deprecated TLSv1 and TLSv1.1",
        forbidPattern: "TLSv1(\\.1)?[,\\]\\s]",
      },
      {
        label: "Enforces TLSv1.2 and TLSv1.3 with AEAD ciphers",
        pattern: "TLSv1\\.2[\\s\\S]*TLSv1\\.3[\\s\\S]*(GCM|CHACHA20)",
      },
      {
        label: "Redirects HTTP 80 -> HTTPS 301 and enables HSTS",
        pattern: "301[\\s\\S]*Strict-Transport-Security[\\s\\S]*max-age=31536000",
      },
      {
        label: "Enables OCSP stapling and addresses east-west mTLS",
        pattern: "ocsp_stapling:\\s*true[\\s\\S]*mTLS",
      },
    ],
    solutionCode: `tls_edge:
  http_port_80: "301 redirect to https://$host$request_uri"
  protocols: [TLSv1.2, TLSv1.3]
  ciphers: "ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-CHACHA20-POLY1305"
  prefer_server_ciphers: false
  session_tickets: "rotating 1h key (preserves Perfect Forward Secrecy)"
  ocsp_stapling: true
  headers:
    Strict-Transport-Security: "max-age=31536000; includeSubDomains; preload"
  internal_hop: "Re-encrypt east-west service traffic with mTLS (SPIFFE/Istio) for zero-trust compliance"`,
    solutionExplanation:
      "Terminating TLS at the edge offloads CPU from app servers and lets the L7 proxy inspect routes and cache headers. Pairing TLS 1.3 (1-RTT), OCSP stapling, HSTS, and strict AEAD ciphers closes downgrade attacks—while mTLS between internal services ensures zero-trust even inside the VPC.",
    expectedOutput:
      "SSL Labs grade A+: TLS 1.2/1.3 only, 1-RTT handshakes, zero plaintext exposure.",
  },

  "api-gateway": {
    title: "Configure Edge API Gateway Guardrails",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Mobile clients currently call 8 internal microservices directly—duplicating JWT verification, CORS headers, and rate limits in every repo, while trusting spoofed `X-User-Id` headers from callers. Design a declarative API Gateway route policy to centralize cross-cutting edge concerns.",
    language: "yaml",
    starterCode: `gateway_route:
  name: orders-api
  path: /api/v1/orders
  upstream: http://orders-svc.internal:8080
  plugins: []
  # BUG: no auth, no rate limit, trusts incoming X-User-Id, no timeout!`,
    tasks: [
      "Enable edge JWT validation (JWKS verification + issuer/exp check) and strip spoofable client `X-User-Id` before injecting verified claims.",
      "Add a Redis-backed per-tenant rate limiter returning `429` plus a bounded upstream timeout (`5s`).",
      "Inject a `X-Correlation-Id` request ID header and configure strict CORS allowlist (never `*` with credentials).",
    ],
    hints: [
      "Edge gateways handle cross-cutting concerns (authN, throttling, TLS, CORS, tracing IDs) — NOT business logic or DB joins!",
      "Always remove untrusted client-supplied identity headers before writing gateway-verified identity headers.",
    ],
    checks: [
      {
        label: "Configures JWT authentication with JWKS verification",
        pattern: "jwt[\\s\\S]*(jwks|issuer)",
      },
      {
        label: "Strips spoofed X-User-Id header before forwarding",
        pattern: "(strip|remove)[\\s\\S]*X-User-Id",
      },
      {
        label: "Adds distributed rate limiting returning 429",
        pattern: "rate_limit[\\s\\S]*(redis|429)",
      },
      {
        label: "Injects correlation ID and avoids wildcard CORS",
        pattern: "X-Correlation-Id[\\s\\S]*cors",
      },
    ],
    solutionCode: `gateway_route:
  name: orders-api
  path: /api/v1/orders
  upstream: http://orders-svc.internal:8080
  timeout_ms: 5000
  retries: 0  # avoid retrying non-idempotent POST without Idempotency-Key
  plugins:
    - name: request_id
      header: X-Correlation-Id
      generate_if_missing: true
    - name: jwt_auth
      jwks_uri: https://auth.revizo.io/.well-known/jwks.json
      issuer: https://auth.revizo.io/
      strip_untrusted_headers: [X-User-Id, X-Tenant-Id, X-Role]
      inject_claims:
        X-User-Id: sub
        X-Tenant-Id: tid
    - name: rate_limit
      store: redis-cluster
      key: header:X-Tenant-Id
      limit_per_min: 600
      reject_status: 429
    - name: cors
      allowed_origins: [https://app.revizo.io]
      allow_credentials: true
# Scope rule: keep domain authorization (e.g., "can Alice cancel order #42?") inside orders-svc.`,
    solutionExplanation:
      "API Gateways eliminate duplicated edge boilerplate across polyglot microservices and stop spoofed identity headers at the perimeter. Keep them thin: authenticate, rate-limit, inject trace IDs, enforce timeouts, and avoid putting domain logic or cross-service aggregation into the gateway.",
    expectedOutput:
      "Spoofed X-User-Id dropped, bad JWTs rejected with 401, abusive tenants throttled with 429 before hitting orders-svc.",
  },

  "service-discovery-mesh": {
    title: "Configure Istio mTLS, Circuit Breaking & Retry Budget",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "When `inventory-svc` pod #3 starts returning 500s due to a bad disk, K8s DNS keeps routing traffic to it and callers blindly retry 5x—causing a 25x retry storm across the cluster. Write Istio `PeerAuthentication`, `DestinationRule`, and `VirtualService` policies to isolate bad pods and cap retries.",
    language: "yaml",
    starterCode: `apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata:
  name: inventory-vs
spec:
  hosts: [inventory-svc]
  http:
    - route:
        - destination:
            host: inventory-svc
      retries:
        attempts: 5
        perTryTimeout: 10s  # BUG: 50s total worst-case + no outlier ejection!`,
    tasks: [
      "Add a `PeerAuthentication` enforcing `STRICT` mTLS between service mesh sidecars.",
      "Add a `DestinationRule` with `outlierDetection` (`consecutive5xxErrors`, `baseEjectionTime`) and connection pool limits (circuit breaker).",
      "Tune `VirtualService` `timeout` (`2s`) and `retries` (`attempts: 2`, `retryOn: connect-failure,reset,503`) so retry storms cannot amplify outages.",
    ],
    hints: [
      "Total request timeout must exceed `attempts * perTryTimeout` only slightly, and NEVER retry non-idempotent 500s blindly.",
      "Outlier detection ejects the single bad pod from the Envoy pool for `baseEjectionTime` (e.g., `30s`).",
    ],
    checks: [
      {
        label: "Enforces STRICT mTLS via PeerAuthentication",
        pattern: "kind:\\s*PeerAuthentication[\\s\\S]*mode:\\s*STRICT",
      },
      {
        label: "Adds DestinationRule outlierDetection for bad pod ejection",
        pattern: "kind:\\s*DestinationRule[\\s\\S]*outlierDetection:[\\s\\S]*consecutive5xxErrors:",
      },
      {
        label: "Caps VirtualService timeout and retry attempts (<= 2)",
        pattern: "timeout:\\s*[1-3]s[\\s\\S]*attempts:\\s*[12]\\b",
      },
      {
        label: "Limits retries to safe transient errors (not generic 5xx storm)",
        pattern: "retryOn:.*(connect-failure|reset|503)",
      },
    ],
    solutionCode: `apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default-strict-mtls
spec:
  mtls:
    mode: STRICT
---
apiVersion: networking.istio.io/v1beta1
kind: DestinationRule
metadata:
  name: inventory-dr
spec:
  host: inventory-svc
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 200
      http:
        http1MaxPendingRequests: 100
        maxRequestsPerConnection: 50
    outlierDetection:
      consecutive5xxErrors: 3
      interval: 10s
      baseEjectionTime: 30s
      maxEjectionPercent: 50
---
apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata:
  name: inventory-vs
spec:
  hosts: [inventory-svc]
  http:
    - route:
        - destination:
            host: inventory-svc
      timeout: 2s
      retries:
        attempts: 2
        perTryTimeout: 700ms
        retryOn: connect-failure,refused-stream,reset,503`,
    solutionExplanation:
      "Service discovery (CoreDNS/Consul/etcd) tracks healthy service endpoints, while the Service Mesh data plane (Envoy sidecars) enforces mTLS, pool caps, outlier ejection, and tight retry budgets without modifying application code. `maxEjectionPercent: 50` ensures a bad deploy cannot accidentally eject the entire fleet.",
    expectedOutput:
      "Bad pod ejected after 3 consecutive 5xxs; worst-case caller wait drops from 50s to 2s.",
  },

  "http-versions": {
    title: "Diagnose HTTP/1.1 & HTTP/2 HoL Blocking and Enable HTTP/3",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your mobile checkout loads slowly over lossy 4G connections. The frontend still uses HTTP/1.1 domain sharding (`img1..img4.revizo.io`), and upgrading to HTTP/2 helped on Wi-Fi but actually stalled on 3% packet-loss cellular! Fix the config and explain the TCP HoL blocking tradeoff.",
    language: "text",
    starterCode: `# Legacy Edge Config (slow on lossy 4G!)
protocols: HTTP/1.1 only
assets: spread across img1.revizo.io, img2.revizo.io, img3.revizo.io
alt_svc: none`,
    tasks: [
      "Remove HTTP/1.1 domain sharding so all assets coalesce onto one multiplexed origin (`assets.revizo.io`).",
      "Enable HTTP/2 (`h2`) and advertise HTTP/3 over QUIC/UDP (`Alt-Svc: h3=\":443\"; ma=86400`).",
      "Explain why HTTP/2 suffers TCP-level Head-of-Line blocking on lossy networks whereas QUIC isolates loss per stream, and flag the 0-RTT replay hazard.",
    ],
    hints: [
      "HTTP/1.1 HoL = per-connection request queue. HTTP/2 fixes HTTP HoL via frames/streams, but a single dropped TCP packet stalls ALL streams.",
      "QUIC runs over UDP with independent stream retransmission — and 0-RTT early data is replayable, so restrict it to idempotent `GET`!",
    ],
    checks: [
      {
        label: "Consolidates domain sharding onto a single origin",
        pattern: "assets\\.revizo\\.io[\\s\\S]*(coalesc|single origin|remove.*sharding)",
      },
      {
        label: "Advertises HTTP/3 QUIC via Alt-Svc header",
        pattern: "Alt-Svc[:\\s]+['\"]?h3=\":443\"",
      },
      {
        label: "Contrasts HTTP/2 TCP HoL blocking vs QUIC independent streams",
        pattern: "TCP[\\s\\S]*(head-of-line|HoL)[\\s\\S]*(UDP|QUIC)",
      },
      {
        label: "Flags 0-RTT replay safety (idempotent GET only)",
        pattern: "0-RTT[\\s\\S]*(replay|idempotent|GET)",
      },
    ],
    solutionCode: `# Modern Edge Config (Nginx / Cloudflare / Envoy)
listen 443 ssl;
http2 on;                                  # HTTP/2 over TCP fallback
listen 443 quic reuseport;                 # HTTP/3 over QUIC (UDP)
add_header Alt-Svc 'h3=":443"; ma=86400';  # Advertise H3 upgrade to browsers
ssl_early_data off;                        # Or restrict 0-RTT strictly to idempotent GETs

# Consolidate sharded hosts -> single origin assets.revizo.io (remove domain sharding)
# Why: single TLS handshake + HPACK/QPACK header compression + better congestion window.

# Packet-loss diagnosis:
# - HTTP/1.1: HTTP-level HoL blocking (one request per TCP socket at a time).
# - HTTP/2: Multiplexes streams on ONE TCP socket -> fixes HTTP HoL, but 1 lost TCP packet
#   stalls ALL streams in the OS kernel buffer (TCP head-of-line blocking).
# - HTTP/3 (QUIC over UDP): Independent stream delivery + 1-RTT TLS 1.3 handshake +
#   Connection ID survives Wi-Fi -> 4G IP roaming.
# - 0-RTT caution: Early data is vulnerable to replay attacks; never allow POST/checkout in 0-RTT.`,
    solutionExplanation:
      "Removing domain sharding lets multiplexing shine and cuts duplicate TLS handshakes. HTTP/3 solves TCP's Head-of-Line blocking by moving stream framing and TLS 1.3 into userspace over UDP, making it a huge win on mobile/high-loss networks—just disable 0-RTT for non-idempotent mutations.",
    expectedOutput:
      "Mobile p95 asset load drops sharply on 3% packet-loss 4G while keeping seamless HTTP/2 fallback.",
  },

  "tcp-connection-pooling": {
    title: "Fix Ephemeral Port Exhaustion (`TIME_WAIT`) in Java HttpClient",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Under a 1,500 RPS load test, your payment caller starts failing with `BindException: Cannot assign requested address`. `ss -tan` shows 28,000 sockets stuck in `TIME_WAIT`. Someone is creating a fresh HTTP client and closing TCP on every request! Refactor it to a shared keep-alive pooled client.",
    language: "java",
    starterCode: `public class FraudClient {
    public String checkScore(String orderId) throws Exception {
        // BUG: brand-new HttpClient + TCP/TLS handshake per call -> TIME_WAIT exhaustion!
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create("https://fraud.internal/score/" + orderId))
            .header("Connection", "close")
            .GET()
            .build();
        return client.send(req, HttpResponse.BodyHandlers.ofString()).body();
    }
}`,
    tasks: [
      "Promote `HttpClient` (or Apache `PoolingHttpClientConnectionManager`) to a shared singleton field instead of instantiating per request.",
      "Remove `Connection: close` so TCP/TLS sockets remain alive and reused across requests.",
      "Set explicit `connectTimeout`, per-request `timeout`, and note max-connections/idle-eviction tuning.",
    ],
    hints: [
      "A new TCP+TLS handshake costs ~2-3 RTTs AND leaves a closed client socket in `TIME_WAIT` for 60s.",
      "Use `HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()` once in the constructor/field and `.timeout(Duration.ofSeconds(3))` on every `HttpRequest`.",
    ],
    checks: [
      {
        label: "Reuses a single shared HttpClient field (not per request)",
        pattern: "private\\s+final\\s+HttpClient\\s+client\\s*=",
      },
      {
        label: "Removes Connection: close header forcing teardown",
        forbidPattern: "\"Connection\"\\s*,\\s*\"close\"",
      },
      {
        label: "Configures connectTimeout and per-request timeout",
        pattern: "connectTimeout\\s*\\([\\s\\S]*\\.timeout\\s*\\(",
      },
    ],
    solutionCode: `public class FraudClient {
    private final HttpClient client = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_1_1)
        .connectTimeout(Duration.ofSeconds(2))
        .build();
    // Note: in high-QPS prod stacks using Apache HC5 / OkHttp / Netty, also configure:
    // maxTotal=200, defaultMaxPerRoute=50, evictIdleConnections=30s (below server keep-alive!).

    public String checkScore(String orderId) throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create("https://fraud.internal/score/" + orderId))
            .timeout(Duration.ofSeconds(3))
            .GET()
            .build();
        return client.send(req, HttpResponse.BodyHandlers.ofString()).body();
    }
}`,
    solutionExplanation:
      "Creating an `HttpClient` per call skips connection pooling, forces repeated TCP+TLS handshakes, and rapidly exhausts the OS ephemeral port range (~28K–60K ports) due to the 60s `TIME_WAIT` state. Sharing one keep-alive client slashes latency and eliminates `TIME_WAIT` storms—just ensure client idle timeout is *shorter* than server keep-alive timeout to avoid half-closed resets.",
    expectedOutput:
      "TIME_WAIT sockets drop from ~28,000 to <100; p99 latency drops by removing TLS handshakes.",
  },

  "rest-vs-grpc-vs-graphql": {
    title: "Select REST vs gRPC vs GraphQL per API Edge",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A team is debating forcing GraphQL onto *every* API—including a 50K RPS internal fraud check and a public Stripe webhook receiver. Assign the optimal protocol (REST, gRPC, or GraphQL) to each of the 4 edges below with concrete technical reasoning and one guardrail.",
    language: "json",
    starterCode: `{
  "public_webhook_and_crud": { "protocol": "TBD", "why": "", "guardrail": "" },
  "internal_fraud_scoring": { "protocol": "TBD", "why": "", "guardrail": "" },
  "mobile_home_bff": { "protocol": "TBD", "why": "", "guardrail": "" },
  "live_telemetry_stream": { "protocol": "TBD", "why": "", "guardrail": "" }
}`,
    tasks: [
      "Pick `REST` for public CRUD/webhooks (CDN HTTP caching, universal compatibility), `gRPC` for low-latency internal RPC & streaming (HTTP/2 + Protobuf), and `GraphQL` for mobile BFF (avoid over-fetching).",
      "Give one crisp technical rationale per edge mentioning payload format or caching behavior.",
      "Add one concrete production guardrail per edge (e.g., query depth limit/persisted queries for GraphQL, deadlines for gRPC, idempotency keys for REST).",
    ],
    hints: [
      "Public third-party integrations love REST + OpenAPI because curl/CDNs/webhooks work out of the box.",
      "GraphQL's #1 prod risk is unbounded nested queries (N+1/DoS), solved with depth limits, cost analysis, and DataLoader batching.",
    ],
    checks: [
      {
        label: "Maps public webhooks/CRUD to REST with caching or idempotency",
        pattern: "\"public_webhook_and_crud\"[\\s\\S]*\"REST\"[\\s\\S]*(cache|OpenAPI|idempoten)",
      },
      {
        label: "Maps internal fraud RPC to gRPC with Protobuf",
        pattern: "\"internal_fraud_scoring\"[\\s\\S]*\"gRPC\"[\\s\\S]*(Protobuf|binary|HTTP/2)",
      },
      {
        label: "Maps mobile BFF to GraphQL with depth/DataLoader guardrail",
        pattern: "\"mobile_home_bff\"[\\s\\S]*\"GraphQL\"[\\s\\S]*(depth|DataLoader|persisted)",
      },
      {
        label: "Uses gRPC bidirectional/client streaming for telemetry",
        pattern: "\"live_telemetry_stream\"[\\s\\S]*\"gRPC\"[\\s\\S]*stream",
      },
    ],
    solutionCode: `{
  "public_webhook_and_crud": {
    "protocol": "REST",
    "why": "Universal third-party DX, OpenAPI contracts, native HTTP/CDN caching via ETag and Cache-Control.",
    "guardrail": "Enforce Idempotency-Key on POST mutations and explicit API versioning (/v1)."
  },
  "internal_fraud_scoring": {
    "protocol": "gRPC",
    "why": "Binary Protobuf serialization over HTTP/2 cuts payload size 3-5x and latency sharply with strict typed schemas.",
    "guardrail": "Propagate RPC deadlines on every call and use L7 Envoy balancing (not L4) for long-lived HTTP/2 connections."
  },
  "mobile_home_bff": {
    "protocol": "GraphQL",
    "why": "Mobile clients fetch heterogeneous slices in a single round-trip without over-fetching unused fields over cellular.",
    "guardrail": "Enforce persisted queries, max query depth (<= 5), query cost limits, and DataLoader batching to stop N+1 DoS."
  },
  "live_telemetry_stream": {
    "protocol": "gRPC",
    "why": "Native HTTP/2 client/bidirectional streaming with built-in backpressure and compact Protobuf frames.",
    "guardrail": "Cap frame size, heartbeat idle streams, and reconnect with exponential backoff + jitter."
  }
}`,
    solutionExplanation:
      "Never pick one protocol dogmatically. Use REST at public boundaries for cacheability and universal tooling, gRPC internally where strict schemas, compact binary framing, and streaming shine, and GraphQL strictly as a BFF layer when clients genuinely need flexible aggregation—always guarded against N+1 and unbounded depth.",
    expectedOutput:
      "Each edge uses the protocol matching its caching, latency, schema, and client-evolution constraints.",
  },

  "api-design-contracts": {
    title: "Fix Broken REST Endpoints, Status Codes & Cursor Pagination",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A legacy API uses `POST /getOrders?page=500&size=50`, returns `200 OK` with `{ \"error\": \"not found\" }`, and duplicates charges on mobile retries. Redesign the contract cleanly using resource nouns, HTTP status codes, keyset cursor pagination, `Idempotency-Key`, and RFC 9457 error shape.",
    language: "json",
    starterCode: `{
  "bad_list": "POST /getOrders?page=500&size=50",
  "bad_cancel": "GET /cancelOrder?id=99",
  "bad_create": "POST /createOrder",
  "bad_error": { "httpStatus": 200, "error": "Order missing" }
}`,
    tasks: [
      "Replace verb URLs with RESTful resource paths and proper methods (`GET /v1/orders`, `POST /v1/orders`, `POST /v1/orders/{id}/cancellations` or `PATCH`).",
      "Replace `page=500` offset pagination with opaque keyset cursor pagination (`cursor`, `limit`, `next_cursor`) to prevent O(N) scans and duplicate/skipped rows.",
      "Add `Idempotency-Key` header on creation and return proper HTTP statuses (`201`, `404`/`409`) with RFC 9457 fields (`type`, `title`, `status`, `detail`).",
    ],
    hints: [
      "Offset `OFFSET 25000` forces Postgres to scan and discard 25,000 rows AND drifts when new rows insert mid-scroll.",
      "Returning `200 OK` on errors breaks CDN caching, API gateway alerts, and every standard HTTP client retry rule.",
    ],
    checks: [
      {
        label: "Removes verb URLs like getOrders/cancelOrder/createOrder",
        forbidPattern: "(getOrders|cancelOrder|createOrder)",
      },
      {
        label: "Uses keyset cursor pagination (cursor + next_cursor)",
        pattern: "cursor=[\\s\\S]*next_cursor",
      },
      {
        label: "Requires Idempotency-Key header on POST creation",
        pattern: "Idempotency-Key",
      },
      {
        label: "Returns RFC 9457 Problem Details error with 404/409 status",
        pattern: "\"title\"[\\s\\S]*\"status\":\\s*(404|409|422)[\\s\\S]*\"detail\"",
      },
    ],
    solutionCode: `{
  "list_orders": {
    "request": "GET /v1/orders?limit=50&cursor=eyJpZCI6MTA0Mn0=",
    "status": 200,
    "response": { "data": [], "next_cursor": "eyJpZCI6OTkyfQ==", "has_more": true }
  },
  "create_order": {
    "request": "POST /v1/orders",
    "headers": { "Idempotency-Key": "uuid-v4-per-checkout-attempt" },
    "status": 201,
    "response_headers": { "Location": "/v1/orders/ord_1043" }
  },
  "cancel_order": {
    "request": "POST /v1/orders/ord_99/cancellations",
    "headers": { "Idempotency-Key": "uuid-v4-cancel-99" },
    "status": 200
  },
  "error_rfc9457": {
    "type": "https://api.revizo.io/errors/order-not-found",
    "title": "Order Not Found",
    "status": 404,
    "detail": "Order ord_99 does not exist for tenant acme.",
    "instance": "/v1/orders/ord_99"
  }
}`,
    solutionExplanation:
      "Keyset cursor pagination runs in O(log N) via indexed `(created_at, id)` seeks and stays stable during live inserts. Resource-oriented endpoints respect HTTP method safety (never mutate via `GET`!), `Idempotency-Key` makes mobile retries safe, and RFC 9457 (`application/problem+json`) standardizes error handling across services.",
    expectedOutput:
      "Consistent REST contract: stable pagination, safe retries, accurate 4xx/5xx telemetry.",
  },

  "websockets-sse-long-polling": {
    title: "Choose SSE vs WebSockets vs Long Polling & Harden Reconnect",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A team spun up sticky WebSockets for *everything*—including a one-way live LLM token stream and a rare async report-export notification—tripling proxy complexity and breaking corporate firewalls. Pick the best push transport per workload and sketch a resilient SSE stream format with reconnect.",
    language: "text",
    starterCode: `=== TRANSPORT CHOICES (ALL WEBSOCKETS - OVERENGINEERED!) ===
1. Collaborative doc / multiplayer chat: WebSocket
2. Live LLM token / stock ticker feed: WebSocket (BUG: server->client only!)
3. Rare background CSV export completion: WebSocket (BUG: waste of idle conn!)

=== SSE FRAME EXAMPLE ===
# TODO: show event, id, retry, data, and Last-Event-ID resume header`,
    tasks: [
      "Assign WebSocket to bidirectional collaborative chat, SSE (`text/event-stream`) to server->client token/ticker streaming, and Long Polling / webhook to rare export completion.",
      "Write a valid SSE wire response including `Content-Type: text/event-stream`, `id:`, `retry:`, `data:`, and a heartbeat comment (`: keep-alive`).",
      "Show the browser's automatic `Last-Event-ID` reconnect header so dropped streams resume without missing events.",
    ],
    hints: [
      "SSE rides over standard HTTP/2 (multiplexed, firewall-friendly, built-in browser auto-reconnect + `Last-Event-ID`).",
      "Heartbeats (`: keep-alive\\n\\n`) stop idle ALB/Nginx proxies from silently killing quiet connections after 60s.",
    ],
    checks: [
      {
        label: "Maps chat to WebSocket, stream to SSE, rare export to Long Polling",
        pattern: "WebSocket[\\s\\S]*SSE[\\s\\S]*(Long Polling|webhook)",
      },
      {
        label: "Uses text/event-stream content type and SSE id/retry/data frames",
        pattern: "(?=[\\s\\S]*text/event-stream)(?=[\\s\\S]*id:)(?=[\\s\\S]*retry:)(?=[\\s\\S]*data:)",
      },
      {
        label: "Includes SSE heartbeat comment to prevent idle proxy drops",
        pattern: ":\\s*keep-alive",
      },
      {
        label: "Handles Last-Event-ID header on client reconnect",
        pattern: "Last-Event-ID",
      },
    ],
    solutionCode: `=== RIGHT TRANSPORT PER WORKLOAD ===
1. Collaborative doc / multiplayer chat -> WebSocket (full-duplex low-latency bidirectional frames)
2. Live LLM token / stock ticker feed  -> SSE (server->client only, HTTP/2 multiplexed, auto-reconnect)
3. Rare CSV export completion          -> Long Polling (or webhook / short poll while job runs)

=== RESILIENT SSE PROTOCOL ===
Response Headers:
  Content-Type: text/event-stream
  Cache-Control: no-cache
  X-Accel-Buffering: no   # prevent Nginx from buffering chunks

Stream Frames:
  retry: 3000
  id: evt_4201
  event: token
  data: {"chunk":"Hello"}

  : keep-alive

Reconnect Request (sent automatically by EventSource):
  GET /v1/stream?topic=chat_9 HTTP/1.1
  Last-Event-ID: evt_4201`,
    solutionExplanation:
      "WebSockets shine for high-frequency bidirectional messaging but add sticky upgrade proxies and manual reconnect/heartbeat code. SSE solves 80% of streaming use cases (AI tokens, dashboards, notifications) natively over HTTP/2 with built-in `Last-Event-ID` catch-up. Setting `X-Accel-Buffering: no` is a classic production fix when SSE appears 'stuck' behind Nginx.",
    expectedOutput:
      "One-way streams ride cleanly over HTTP/2 SSE with zero lost tokens on reconnect.",
  },

  "sql-vs-nosql": {
    title: "Match 4 Production Workloads to SQL vs NoSQL Engines",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your CTO says 'Just put everything in MongoDB because SQL doesn't scale'—right before launching a double-entry payments ledger and an IoT sensor fleet writing 400K rows/sec. Map each of the 4 workloads to the right database family with access-pattern proof.",
    language: "text",
    starterCode: `1. Double-entry payments ledger (atomic debit+credit, zero loss) -> MongoDB  # FIX
2. IoT telemetry (400K writes/sec, time-range scans) -> PostgreSQL single table  # FIX
3. Variable-attribute e-commerce catalog -> TBD
4. Friend-of-friend 3-hop recommendations -> TBD`,
    tasks: [
      "Map Payments Ledger to relational SQL (`PostgreSQL`) citing ACID multi-row transactions and strict schema/foreign keys.",
      "Map IoT Telemetry to wide-column / time-series NoSQL (`Cassandra` / `ScyllaDB` / `TimescaleDB`) citing LSM append-heavy writes and partition+clustering key design.",
      "Map Variable Catalog to Document DB (`MongoDB` or Postgres `JSONB`) and 3-hop social graph to Graph DB (`Neo4j`), citing why joins/schema flexibility fit each.",
    ],
    hints: [
      "In Cassandra, always design the table around the *query* (`PRIMARY KEY ((device_id, bucket_day), ts)`), never ad-hoc joins.",
      "Multi-hop traversals (`3-5 hops`) cause exponential SQL self-join blowup, whereas graph DBs follow index-free adjacency pointers.",
    ],
    checks: [
      {
        label: "Maps Payments Ledger to PostgreSQL/SQL with ACID transactions",
        pattern: "ledger[\\s\\S]*PostgreSQL[\\s\\S]*ACID",
      },
      {
        label: "Maps IoT Telemetry to Cassandra/ScyllaDB/TimescaleDB with write pattern",
        pattern: "IoT[\\s\\S]*(Cassandra|Scylla|Timescale)[\\s\\S]*(LSM|partition|write)",
      },
      {
        label: "Maps Variable Catalog to Document store (MongoDB/JSONB)",
        pattern: "catalog[\\s\\S]*(MongoDB|Document|JSONB)",
      },
      {
        label: "Maps 3-hop recommendations to Graph DB (Neo4j)",
        pattern: "(3-hop|graph|recommendation)[\\s\\S]*Neo4j",
      },
    ],
    solutionCode: `1. Double-entry payments ledger -> PostgreSQL (Relational SQL)
   Why: Needs multi-row ACID transactions, strict CHECK constraints, unique keys, and serializable/row-locked consistency.

2. IoT telemetry (400K writes/sec) -> Cassandra / ScyllaDB (Wide-Column NoSQL) or TimescaleDB
   Why: LSM-tree sequential writes scale horizontally with linear partitioning:
   PRIMARY KEY ((device_id, day_bucket), event_ts) -> fast range scans with bounded partition size.

3. Variable-attribute e-commerce catalog -> MongoDB (Document DB) or PostgreSQL JSONB
   Why: Laptops, shoes, and groceries have wildly different nested attributes queried by document ID (no schema migrations per category).

4. Friend-of-friend 3-hop recommendations -> Neo4j (Graph DB)
   Why: Index-free adjacency traverses multi-hop edges in O(k^d) local pointer hops instead of costly recursive SQL self-joins.`,
    solutionExplanation:
      "The right database is dictated by access patterns, write amplification, schema volatility, and consistency needs—never hype. Note that modern PostgreSQL can absorb early-stage catalog (`JSONB`) and time-series needs so small teams can stay lean before introducing specialized NoSQL operational overhead.",
    expectedOutput:
      "Every workload pairs with an engine whose storage internals match its exact read/write/consistency profile.",
  },

  "database-indexing": {
    title: "Design a Covering Composite Index (Equality -> Range -> Sort)",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your multi-tenant dashboard query takes 1.8s on a 40M-row `orders` table because an engineer indexed `(created_at, tenant_id)` in the wrong order and ran `SELECT *`. Apply the ESR (Equality, Sort, Range) leftmost-prefix rule and create a covering index for an Index-Only Scan.",
    language: "sql",
    starterCode: `-- Slow query (1800 ms Seq Scan / heap fetch):
SELECT *
FROM orders
WHERE tenant_id = $1
  AND status = 'PAID'
  AND created_at >= now() - interval '30 days'
ORDER BY created_at DESC
LIMIT 50;

-- BUG: wrong column order violates leftmost prefix & misses covering columns!
CREATE INDEX idx_orders_bad ON orders (created_at, status, tenant_id);`,
    tasks: [
      "Replace `SELECT *` with only the needed columns (`id, status, total_cents, created_at`).",
      "Create a composite B-tree index following Equality-first -> Sort/Range (`tenant_id, status, created_at DESC`).",
      "Add `INCLUDE (id, total_cents)` so PostgreSQL serves the query as an Index-Only Scan without touching the heap.",
    ],
    hints: [
      "Remember ESR: put exact equality columns (`tenant_id`, `status`) FIRST, then the ordered/ranged column (`created_at DESC`).",
      "`INCLUDE (...)` stores non-filtered payload columns at leaf level to avoid bloated internal B-tree keys.",
    ],
    checks: [
      {
        label: "Removes SELECT * anti-pattern",
        forbidPattern: "SELECT\\s+\\*",
      },
      {
        label: "Orders composite index keys (tenant_id, status, created_at DESC)",
        pattern: "CREATE\\s+INDEX[\\s\\S]*\\(\\s*tenant_id\\s*,\\s*status\\s*,\\s*created_at\\s+DESC\\s*\\)",
      },
      {
        label: "Adds INCLUDE clause for covering Index-Only Scan",
        pattern: "INCLUDE\\s*\\([^)]*total_cents[^)]*\\)",
      },
    ],
    solutionCode: `-- Optimized query: project only required columns
SELECT id, status, total_cents, created_at
FROM orders
WHERE tenant_id = $1
  AND status = 'PAID'
  AND created_at >= now() - interval '30 days'
ORDER BY created_at DESC
LIMIT 50;

-- ESR Rule: Equality (tenant_id, status) -> Sort/Range (created_at DESC)
-- Covering leaf columns enable Index-Only Scan (no heap lookups when visibility map is clean)
CREATE INDEX CONCURRENTLY idx_orders_tenant_status_created
ON orders (tenant_id, status, created_at DESC)
INCLUDE (id, total_cents);`,
    solutionExplanation:
      "A B-tree index sorted by `(created_at, ...)` cannot efficiently narrow down a single `tenant_id` across 30 days. Putting equality predicates first slices directly to that tenant's PAID rows, already ordered by `created_at DESC` for an instant `LIMIT 50` stop. `CREATE INDEX CONCURRENTLY` avoids blocking writes in production.",
    expectedOutput:
      "EXPLAIN ANALYZE switches from Seq Scan (1800 ms) to Index Only Scan (0.4 ms, Buffers: shared hit=4).",
    runLocally: "psql -c 'EXPLAIN (ANALYZE, BUFFERS) ...'",
  },

  "advanced-indexes-locking": {
    title: "Enforce Zero Double-Bookings with Partial & GiST Exclusion",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Application-level `SELECT COUNT(*) ... INSERT` checks allowed two guests to book Room 402 for overlapping dates during a traffic spike, and soft-deleted rows keep blocking re-booking. Enforce correctness directly inside PostgreSQL using a partial unique index + GiST range exclusion constraint.",
    language: "sql",
    starterCode: `-- Vulnerable schema: app check races under concurrency!
CREATE TABLE room_bookings (
    id          BIGSERIAL PRIMARY KEY,
    room_id     BIGINT NOT NULL,
    check_in    DATE NOT NULL,
    check_out   DATE NOT NULL,
    status      TEXT NOT NULL  -- 'ACTIVE' | 'CANCELLED'
);
-- TODO 1: Enable btree_gist and prevent overlapping ACTIVE stays for same room_id
-- TODO 2: Add a partial unique index for active invoice refs (WHERE status = 'ACTIVE')`,
    tasks: [
      "Enable the `btree_gist` extension and store/check a half-open `[check_in, check_out)` `daterange` (so checkout day = next guest's check-in day is allowed!).",
      "Add an `EXCLUDE USING gist (room_id WITH =, stay WITH &&) WHERE (status = 'ACTIVE')` constraint so overlapping active bookings fail atomically.",
      "Add a partial unique index (`WHERE status = 'ACTIVE'`) on `idempotency_key` (or `external_ref`) so cancelled rows never consume the uniqueness slot, and note bitmask locking for compact slot flags.",
    ],
    hints: [
      "Half-open `daterange(check_in, check_out, '[)')` prevents Jan 1–3 and Jan 3–5 from falsely colliding.",
      "`btree_gist` is required so standard `=` on `room_id` can live inside a GiST index alongside `&&` overlap.",
    ],
    checks: [
      {
        label: "Enables btree_gist extension for equality + range GiST index",
        pattern: "CREATE\\s+EXTENSION.*btree_gist",
      },
      {
        label: "Defines GiST exclusion constraint rejecting overlapping ACTIVE ranges",
        pattern: "EXCLUDE\\s+USING\\s+gist[\\s\\S]*WITH\\s*=[\\s\\S]*WITH\\s*&&[\\s\\S]*WHERE\\s*\\(\\s*status\\s*=\\s*'ACTIVE'\\s*\\)",
      },
      {
        label: "Uses half-open daterange '[)' to allow back-to-back checkouts",
        pattern: "daterange\\s*\\([^)]*'\\[\\)'",
      },
      {
        label: "Adds partial index scoped to ACTIVE rows",
        pattern: "CREATE\\s+UNIQUE\\s+INDEX[\\s\\S]*WHERE\\s+status\\s*=\\s*'ACTIVE'",
      },
    ],
    solutionCode: `CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE room_bookings (
    id              BIGSERIAL PRIMARY KEY,
    room_id         BIGINT NOT NULL,
    check_in        DATE NOT NULL,
    check_out       DATE NOT NULL,
    stay            daterange GENERATED ALWAYS AS (daterange(check_in, check_out, '[)')) STORED,
    status          TEXT NOT NULL CHECK (status IN ('ACTIVE', 'CANCELLED')),
    external_ref    TEXT,
    CONSTRAINT chk_valid_dates CHECK (check_out > check_in),
    CONSTRAINT no_double_booking EXCLUDE USING gist (
        room_id WITH =,
        stay WITH &&
    ) WHERE (status = 'ACTIVE')
);

-- Partial index: tiny footprint & cancelled refs stay reusable
CREATE UNIQUE INDEX idx_active_external_ref
ON room_bookings (external_ref)
WHERE status = 'ACTIVE';

-- Note: For high-frequency contiguous seat/hour-slot bookings (e.g. 24 hourly slots/day),
-- pack availability in a BIGINT bitmask & flip atomically:
-- UPDATE slots SET mask = mask | $req WHERE (mask & $req) = 0;`,
    solutionExplanation:
      "Check-then-insert fails under READ COMMITTED concurrency. A GiST exclusion constraint pushes interval overlap protection into the database index itself—no race condition possible. Half-open `[)` ranges let one guest check out the exact morning the next checks in, while partial indexes exclude cancelled history to stay tiny and fast.",
    expectedOutput:
      "Second concurrent overlapping INSERT raises SQLSTATE 23P01 (exclusion_violation) atomically.",
  },

  "concurrent-locking": {
    title: "Fix Inventory Oversell with Optimistic & Pessimistic Locking",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "During a flash sale of 1 sneaker (`stock = 1`), two concurrent checkouts both read `stock = 1`, subtract 1, and commit `stock = 0`—selling 2 shoes! Fix it with **both** (1) an Optimistic Lock (`version` CAS update) for low-contention edits and (2) Pessimistic `FOR UPDATE SKIP LOCKED` for high-contention ticket/job claims.",
    language: "sql",
    starterCode: `-- BUG: classic Read-Modify-Write lost update!
SELECT stock FROM products WHERE id = 42;  -- Both txns read 1!
-- app computes new_stock = 0
UPDATE products SET stock = 0 WHERE id = 42;`,
    tasks: [
      "Write an Optimistic Locking `UPDATE` checking `WHERE id = $1 AND version = $2 AND stock >= $3` and incrementing `version = version + 1`.",
      "Write a Pessimistic Locking `SELECT ... FOR UPDATE SKIP LOCKED` query to claim 1 available seat/job row without pile-up blocking.",
      "Add a short comment stating when to choose Optimistic (low conflict, no lock wait) vs Pessimistic (flash sale / hot queue row).",
    ],
    hints: [
      "If Optimistic `UPDATE ... WHERE version = $old` returns `0 rows affected`, the caller must retry or return `409 Conflict`.",
      "`SKIP LOCKED` lets concurrent buyers immediately grab the *next* available row instead of waiting behind row #1's lock.",
    ],
    checks: [
      {
        label: "Uses Optimistic CAS update incrementing version",
        pattern: "SET[\\s\\S]*version\\s*=\\s*version\\s*\\+\\s*1[\\s\\S]*WHERE[\\s\\S]*version\\s*=",
      },
      {
        label: "Guards against negative stock in UPDATE predicate",
        pattern: "stock\\s*>=\\s*(\\$\\w+|1)",
      },
      {
        label: "Implements Pessimistic claim with FOR UPDATE SKIP LOCKED",
        pattern: "FOR\\s+UPDATE\\s+SKIP\\s+LOCKED",
      },
    ],
    solutionCode: `-- 1. Optimistic Locking (low contention: profiles, carts, moderate stock)
-- Caller checks affected rows == 1; if 0 -> retry or return 409 Conflict.
UPDATE products
SET stock = stock - $qty,
    version = version + 1
WHERE id = $product_id
  AND version = $expected_version
  AND stock >= $qty;

-- 2. Pessimistic Locking (high contention: claiming next available seat/job)
BEGIN;
SELECT id
FROM seats
WHERE event_id = $event_id AND status = 'AVAILABLE'
ORDER BY id
LIMIT 1
FOR UPDATE SKIP LOCKED;

UPDATE seats SET status = 'HELD', holder_id = $user_id WHERE id = $seat_id;
COMMIT;

-- Rule: Optimistic avoids holding DB locks across think time (fast when conflicts are rare).
-- Pessimistic prevents endless retry storms when 10K users hammer the exact same rows.`,
    solutionExplanation:
      "Blind `SET stock = 0` overwrites concurrent changes silently. Optimistic CAS appends `AND version = $expected_version` so only the first writer succeeds (0 rows updated alerts the loser). Pessimistic `FOR UPDATE SKIP LOCKED` eliminates head-of-line lock pile-ups for job queues and seat picking.",
    expectedOutput:
      "Exactly 1 buyer decrements stock to 0; concurrent buyer receives 0 rows affected / 409 Conflict.",
  },

  "double-entry-ledger": {
    title: "Design an Immutable Double-Entry Ledger with Sub-Bucketing",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Your fintech startup stores `UPDATE wallets SET balance = balance - 100`. Auditors failed the app (no trail of where money went), AND a viral merchant account hits 8,000 credits/sec, serializing on one row lock! Build an append-only double-entry schema + hot-account sub-bucketing.",
    language: "sql",
    starterCode: `-- ANTI-PATTERN: mutable balance, no audit trail, single hot row lock!
UPDATE wallets SET balance = balance - 500 WHERE user_id = 1;
UPDATE wallets SET balance = balance + 500 WHERE merchant_id = 99;`,
    tasks: [
      "Create `ledger_entries` as an append-only table (`id, tx_id, account_id, direction CHECK IN ('DEBIT','CREDIT'), amount_cents CHECK (> 0), created_at`) — never `UPDATE` or `DELETE` historical entries!",
      "Add a `bucket_id` (`0..N-1`) hot-account sub-bucketing table (or shard column) so writes to merchant #99 fan out across N rows instead of locking 1 row.",
      "Write the atomic transfer inserting balanced `DEBIT` + `CREDIT` rows sharing the same `tx_id` and a `SUM` balance reconciliation query.",
    ],
    hints: [
      "Store amounts in integer minor units (`BIGINT amount_cents`), NEVER `FLOAT` (rounding drift!).",
      "A merchant's real-time balance is simply `SUM(balance_cents)` across its `N` (e.g., 16 or 64) sub-buckets; `tx_id` + `idempotency_key` prevent duplicate postings.",
    ],
    checks: [
      {
        label: "Uses integer amount_cents > 0 (no float money)",
        pattern: "amount_cents\\s+BIGINT[\\s\\S]*>\\s*0",
      },
      {
        label: "Creates append-only ledger_entries with DEBIT/CREDIT check",
        pattern: "CREATE\\s+TABLE\\s+ledger_entries[\\s\\S]*DEBIT[\\s\\S]*CREDIT",
      },
      {
        label: "Eliminates mutable UPDATE wallets anti-pattern",
        forbidPattern: "UPDATE\\s+wallets\\s+SET\\s+balance",
      },
      {
        label: "Applies hot-account sub-bucketing (bucket_id) & SUM aggregation",
        pattern: "bucket_id[\\s\\S]*SUM\\s*\\(",
      },
    ],
    solutionCode: `CREATE TABLE ledger_entries (
    id              BIGSERIAL PRIMARY KEY,
    tx_id           UUID NOT NULL,
    idempotency_key TEXT NOT NULL,
    account_id      BIGINT NOT NULL,
    direction       TEXT NOT NULL CHECK (direction IN ('DEBIT', 'CREDIT')),
    amount_cents    BIGINT NOT NULL CHECK (amount_cents > 0),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (idempotency_key, account_id, direction)
);

-- Hot-account sub-bucketing: split 1 merchant row into 16 independent lock shards
CREATE TABLE account_buckets (
    account_id      BIGINT NOT NULL,
    bucket_id       SMALLINT NOT NULL CHECK (bucket_id BETWEEN 0 AND 15),
    balance_cents   BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (account_id, bucket_id)
);

-- Immutable atomic posting (sum of debits == sum of credits per tx_id)
BEGIN;
INSERT INTO ledger_entries (tx_id, idempotency_key, account_id, direction, amount_cents)
VALUES
  ($tx_id, $idem_key, $user_acct,     'DEBIT',  50000),
  ($tx_id, $idem_key, $merchant_acct, 'CREDIT', 50000);

UPDATE account_buckets
SET balance_cents = balance_cents + 50000
WHERE account_id = $merchant_acct AND bucket_id = ($tx_shard % 16);
COMMIT;

-- Read total balance across sub-buckets (16x write throughput, zero single-row bottleneck)
SELECT SUM(balance_cents) AS total_cents
FROM account_buckets
WHERE account_id = $merchant_acct;`,
    solutionExplanation:
      "Double-entry bookkeeping guarantees conservation of money: every transfer writes equal DEBIT and CREDIT rows, and corrections are *reversing entries* rather than destructive updates. Sub-bucketing a celebrity/merchant account into 16 rows spreads row-level lock contention across 16 locks (raising write throughput ~16x) while reads simply `SUM` 16 rows.",
    expectedOutput:
      "Balanced immutable audit trail; SUM(DEBIT) == SUM(CREDIT) for every tx_id; 16x write scaling on hot accounts.",
  },

  "btree-vs-lsm-engines": {
    title: "Choose B+Tree vs LSM-Tree Storage Engine Internals",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An interviewer asks why PostgreSQL uses B+Trees while Cassandra/RocksDB use LSM-Trees—and why picking an LSM-Tree for point-heavy bank reads or a B+Tree for 500K/sec IoT logs hurts. Trace the write/read path and match 3 workloads.",
    language: "text",
    starterCode: `=== STORAGE ENGINE COMPARISON (FILL IN) ===
B+Tree write path: TBD
LSM-Tree write path: TBD
LSM-Tree read optimization: TBD

Workload picks:
1. 500K inserts/sec time-series logs -> TBD
2. Low-latency OLTP bank lookups & range scans -> TBD
3. Mixed write-heavy KV store with RAM budget -> TBD`,
    tasks: [
      "Trace the B+Tree write path (WAL + random in-place 4KB/8KB page update) vs LSM-Tree write path (WAL + sequential in-memory MemTable -> immutable flushed SSTables).",
      "Name the two optimizations making LSM reads tolerable (`Bloom filter` to skip SSTables missing the key + compaction/block cache).",
      "Match each of the 3 workloads to the optimal engine citing write/read/space amplification.",
    ],
    hints: [
      "B+Trees trade slower random page writes for predictable O(log N) single-leaf reads. LSM-Trees convert random writes into fast sequential disk appends.",
      "Without a Bloom filter, a missing-key lookup on an LSM-Tree might check every SSTable on disk!",
    ],
    checks: [
      {
        label: "Describes B+Tree in-place page update + WAL",
        pattern: "B\\+Tree[\\s\\S]*(WAL|in-place|page)",
      },
      {
        label: "Describes LSM-Tree MemTable -> immutable SSTable flush",
        pattern: "LSM[\\s\\S]*MemTable[\\s\\S]*SSTable",
      },
      {
        label: "Mentions Bloom filter for LSM read speedup",
        pattern: "Bloom\\s+filter",
      },
      {
        label: "Cites write/read amplification across workload picks",
        pattern: "(write|read|space)\\s+amplification",
      },
    ],
    solutionCode: `=== STORAGE ENGINE INTERNALS ===
B+Tree write path:
  Append to WAL -> locate leaf page -> random in-place page update (dirty page flushed later by checkpoint; page splits on full).
  Read path: Fixed shallow height (3-4 hops) -> single leaf lookup -> predictable low read amplification.

LSM-Tree write path:
  Append to WAL -> insert into sorted in-memory MemTable (SkipList/RB-tree) -> flush sequentially as immutable SSTable -> async background compaction merges SSTables.
  Read path: Check MemTable -> Bloom filter skips SSTables lacking the key -> binary search SSTable index + block cache.

=== WORKLOAD PICKS ===
1. 500K inserts/sec time-series logs -> LSM-Tree (Cassandra/RocksDB): minimal write amplification via sequential disk appends.
2. Low-latency OLTP bank lookups & range scans -> B+Tree (PostgreSQL/InnoDB): low read amplification & zero compaction stalls.
3. Mixed write-heavy KV store -> LSM-Tree with Leveled compaction + Bloom filters + block cache: high compression & lower space amplification.`,
    solutionExplanation:
      "Storage engines sit on the RUM (Read/Update/Memory-Space) conjecture triangle. B+Trees optimize point/range reads and update-in-place predictability; LSM-Trees optimize massive write ingest and disk compression at the cost of checking multiple SSTables and paying background compaction CPU/IO.",
    expectedOutput:
      "Accurate write/read path trace connecting disk physics directly to workload choice.",
  },

  "lsm-compaction": {
    title: "Tune LSM Compaction: STCS vs Leveled (LCS)",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Two RocksDB/Cassandra tables are misconfigured: your write-heavy `sensor_events` table is burning 90% CPU in background compaction, while your read-heavy `user_profiles` table spikes to 60ms p99 reading 12 overlapping SSTables and runs low on disk. Swap their compaction strategies and tune disk headroom.",
    language: "yaml",
    starterCode: `tables:
  sensor_events:  # 95% writes, append-only, rarely updated
    compaction: LEVELED  # BUG: excessive write amplification!
    free_disk_reserve_pct: 10
  user_profiles:  # 85% reads, frequent overwrites by user_id
    compaction: SIZE_TIERED  # BUG: high read amp + stale SSTables + 2x disk!
    free_disk_reserve_pct: 10`,
    tasks: [
      "Switch `sensor_events` (write-heavy append) to `SIZE_TIERED` (or TimeWindow `TWCS` note) to slash write amplification.",
      "Switch `user_profiles` (read/overwrite-heavy) to `LEVELED` (non-overlapping key ranges per level -> bounded read amplification & ~10% space overhead).",
      "Raise `free_disk_reserve_pct` on `SIZE_TIERED` to `50`% (worst-case 2x space spike during major merge) and document tombstone GC handling.",
    ],
    hints: [
      "Size-Tiered (STCS) merges similarly sized SSTables lazily: great for writes, poor for reads/deletes, needs ~50% free disk.",
      "Leveled (LCS) enforces non-overlapping sorted ranges per level (L1, L2... ~10x bigger each): ~10x higher write amp, far faster point reads and <=10-20% space overhead.",
    ],
    checks: [
      {
        label: "Assigns SIZE_TIERED/TWCS to write-heavy sensor_events",
        pattern: "sensor_events:[\\s\\S]*(SIZE_TIERED|TWCS)",
      },
      {
        label: "Reserves >= 50% disk headroom for STCS compaction",
        pattern: "free_disk_reserve_pct:\\s*(5\\d|60)",
      },
      {
        label: "Assigns LEVELED compaction to read-heavy user_profiles",
        pattern: "user_profiles:[\\s\\S]*LEVELED",
      },
      {
        label: "Addresses tombstone deletion / write amplification tradeoff",
        pattern: "tombstone[\\s\\S]*(amplification|GC|ttl|delete)",
      },
    ],
    solutionCode: `tables:
  sensor_events:
    workload: "95% writes, time-series append"
    compaction: SIZE_TIERED   # Or TWCS (TimeWindowCompactionStrategy) for TTL time-series!
    free_disk_reserve_pct: 50 # STCS needs up to ~2x disk headroom during largest tier merge
    why: "Minimizes write amplification; old tiers expire cleanly without rewriting hot history."

  user_profiles:
    workload: "85% point reads, frequent updates/deletes"
    compaction: LEVELED
    level_size_multiplier: 10
    free_disk_reserve_pct: 20 # Only ~10% temporary space overhead vs 50% for STCS
    tombstone_policy: "Non-overlapping levels purge shadowed updates & tombstones faster, preventing GC latency spikes (keep TTLs uniform and avoid mass row deletes)."
    why: "Each level L1+ has non-overlapping key ranges so reads touch ~1 SSTable/level instead of dozens; higher write amplification is acceptable because writes are only 15%."`,
    solutionExplanation:
      "Compaction is the hidden tax of LSM-Trees. STCS minimizes write amp (ideal for ingest-heavy logs) but risks 2x disk exhaustion and scattered point reads. LCS pays higher write amp to keep sorted, non-overlapping levels—cutting point-read latency, stale overwrite bloat, and tombstone buildup on update-heavy profiles.",
    expectedOutput:
      "sensor_events CPU drops dramatically; user_profiles p99 falls from 60ms to <5ms with bounded disk usage.",
  },

  "denormalization-optimization": {
    title: "Replace Expensive 5-Table Feed Join with Targeted Denormalization",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Every page load of the social feed executes a 5-table join just to show `author_name`, `author_avatar`, and `COUNT(*) FROM post_likes` for 20 posts—hammering CPU at 2,000 RPS. Denormalize the hot read columns cleanly and maintain counters atomically without scanning `post_likes`.",
    language: "sql",
    starterCode: `-- Slow feed query executed 2,000 times/sec:
SELECT p.id, p.body, u.name, u.avatar_url,
       (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS like_count
FROM posts p
JOIN users u ON u.id = p.author_id
ORDER BY p.created_at DESC
LIMIT 20;`,
    tasks: [
      "Add denormalized `author_name`, `author_avatar_url`, and `like_count` columns onto `posts` so the feed query reads a single indexed table (zero correlated `COUNT(*)` subquery).",
      "Show an atomic `INSERT INTO post_likes ... ON CONFLICT DO NOTHING` paired with `UPDATE posts SET like_count = like_count + 1` inside a single transaction (so duplicate likes cannot double-count!).",
      "Note the tradeoff (write amplification on rare profile avatar changes handled via async fan-out job).",
    ],
    hints: [
      "A correlated `(SELECT COUNT(*) ...)` runs 20 extra index scans *per page load*—pre-aggregated counters turn O(likes) into O(1).",
      "Use CTE `WITH ins AS (INSERT ... ON CONFLICT DO NOTHING RETURNING post_id)` so `like_count` only increments when a *new* row was actually inserted!",
    ],
    checks: [
      {
        label: "Eliminates correlated COUNT(*) subquery from feed query",
        forbidPattern: "SELECT\\s+COUNT\\s*\\(\\*\\)\\s+FROM\\s+post_likes",
      },
      {
        label: "Reads denormalized author fields and like_count from posts",
        pattern: "SELECT[\\s\\S]*author_name[\\s\\S]*like_count[\\s\\S]*FROM\\s+posts",
      },
      {
        label: "Updates like_count safely using ON CONFLICT guard",
        pattern: "ON\\s+CONFLICT[\\s\\S]*like_count\\s*=\\s*like_count\\s*\\+\\s*1",
      },
      {
        label: "Documents async propagation tradeoff for author avatar updates",
        pattern: "(?=[\\s\\S]*(async|fan-out|event|queue))(?=[\\s\\S]*(avatar|name))",
      },
    ],
    solutionCode: `-- Single-table indexed feed read (zero joins, zero COUNT subqueries)
ALTER TABLE posts
  ADD COLUMN author_name TEXT NOT NULL,
  ADD COLUMN author_avatar_url TEXT,
  ADD COLUMN like_count BIGINT NOT NULL DEFAULT 0;

SELECT id, body, author_name, author_avatar_url, like_count, created_at
FROM posts
ORDER BY created_at DESC
LIMIT 20;

-- Atomic idempotent counter maintenance (only increments on brand-new like!)
WITH inserted AS (
    INSERT INTO post_likes (post_id, user_id)
    VALUES ($post_id, $user_id)
    ON CONFLICT (post_id, user_id) DO NOTHING
    RETURNING post_id
)
UPDATE posts
SET like_count = like_count + 1
WHERE id IN (SELECT post_id FROM inserted);

-- Tradeoff: normalize first; denormalize only measured hot paths.
-- Rare author_name/avatar edits propagate asynchronously via queue/CDC worker (eventual consistency OK).`,
    solutionExplanation:
      "Normalization optimizes write integrity; targeted denormalization optimizes extreme read ratios (100:1 feeds). Precomputing `like_count` and embedding display-only `author_name` cuts a multi-join + 20 subqueries down to a single sequential index leaf scan. Guarding the increment with `ON CONFLICT DO NOTHING RETURNING` prevents duplicate counts on retries.",
    expectedOutput:
      "EXPLAIN ANALYZE drops from 5 joins + 20 subplans (85 ms) to 1 Index Scan (0.2 ms).",
  },

  "database-replication": {
    title: "Fix Read-After-Write Anomaly Caused by Async Replica Lag",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Users edit their bio, get `200 OK`, auto-refresh the page, and see their *old* bio—because writes hit the Primary while reads load-balance blindly to an async Replica lagging 800ms behind! Implement **Read-Your-Writes** routing using a primary-pin window in Redis plus replica LSN check.",
    language: "python",
    starterCode: `class ProfileRepository:
    def __init__(self, primary, replica, redis):
        self.primary = primary
        self.replica = replica
        self.redis = redis

    def update_bio(self, user_id: str, bio: str) -> None:
        self.primary.execute("UPDATE users SET bio = %s WHERE id = %s", (bio, user_id))
        # BUG: next read immediately hits lagging async replica!

    def get_profile(self, user_id: str) -> dict:
        return self.replica.query_one("SELECT id, bio FROM users WHERE id = %s", (user_id,))`,
    tasks: [
      "After updating on `primary`, record the write LSN (or a short pin key `ryw:{user_id}` with TTL = `5`s) in Redis.",
      "In `get_profile(user_id)`, route to `primary` if the user recently wrote (or if `replica.last_applied_lsn() < required_lsn`).",
      "Keep all other users' reads safely flowing to `replica` so primary CPU stays protected.",
    ],
    hints: [
      "For simple interview answers, `redis.setex(f\"ryw:{user_id}\", 5, write_lsn)` pins *only that user* to Primary for 5 seconds (covering typical replication lag).",
      "Even stronger: compare the replica's applied WAL LSN against `write_lsn` so you switch back to the replica the millisecond it catches up!",
    ],
    checks: [
      {
        label: "Records recent write LSN/marker in Redis with short TTL",
        pattern: "redis\\.set(ex)?\\s*\\([^)]*ryw",
      },
      {
        label: "Checks marker/LSN before selecting replica vs primary",
        pattern: "if\\s+.*(ryw|lsn|last_write)[\\s\\S]*self\\.primary",
      },
      {
        label: "Falls back to replica for non-recent readers",
        pattern: "self\\.replica\\.query_one",
      },
    ],
    solutionCode: `class ProfileRepository:
    def __init__(self, primary, replica, redis, pin_ttl_s: int = 5):
        self.primary = primary
        self.replica = replica
        self.redis = redis
        self.pin_ttl_s = pin_ttl_s

    def update_bio(self, user_id: str, bio: str) -> int:
        write_lsn = self.primary.execute_returning_lsn(
            "UPDATE users SET bio = %s WHERE id = %s", (bio, user_id)
        )
        self.redis.setex(f"ryw:{user_id}", self.pin_ttl_s, str(write_lsn))
        return write_lsn

    def get_profile(self, user_id: str) -> dict:
        required_lsn = self.redis.get(f"ryw:{user_id}")
        if required_lsn is not None:
            replica_lsn = self.replica.last_applied_lsn()
            if replica_lsn < int(required_lsn):
                return self.primary.query_one(
                    "SELECT id, bio FROM users WHERE id = %s", (user_id,)
                )
        return self.replica.query_one(
            "SELECT id, bio FROM users WHERE id = %s", (user_id,)
        )`,
    solutionExplanation:
      "Asynchronous replication maximizes write latency/availability but introduces replication lag windows. Comparing the user's `required_lsn` against the replica's `last_applied_lsn()` guarantees strong **Read-Your-Writes** consistency for the author without forcing 100% of read traffic onto the Primary.",
    expectedOutput:
      "Author always sees updated bio immediately; other readers stay on replicas with zero extra primary load.",
  },

  "partitioning-vs-sharding": {
    title: "Add Declarative Range Partitioning & Distinguish Sharding",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your 2-billion-row `audit_events` table takes 45 minutes to `VACUUM` and `DELETE FROM audit_events WHERE created_at < ...` destroys IOPS for 90-day retention drops. Convert it to PostgreSQL declarative monthly `PARTITION BY RANGE`, and state when single-node partitioning isn't enough (sharding).",
    language: "sql",
    starterCode: `-- Monolithic 2B-row table (retention DELETE causes massive bloat & vacuum storms!)
CREATE TABLE audit_events (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL,
    action      TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL
);`,
    tasks: [
      "Recreate `audit_events` with `PARTITION BY RANGE (created_at)` and include `created_at` in the composite `PRIMARY KEY (id, created_at)` (Postgres requirement!).",
      "Create two monthly child partitions (`2026_01`, `2026_02`) plus a `DEFAULT` catch-all partition so inserts never fail unexpectedly.",
      "Replace slow row-by-row `DELETE` retention with instant `DROP TABLE` (or `DETACH PARTITION ... CONCURRENTLY`) and note the key difference vs multi-node sharding.",
    ],
    hints: [
      "In Postgres, any unique/PK constraint on a partitioned table must include the partition key (`created_at`).",
      "Partitioning splits tables *inside one DB instance*; Sharding distributes partitions across *multiple physical DB nodes* (horizontal scaling).",
    ],
    checks: [
      {
        label: "Uses declarative PARTITION BY RANGE (created_at)",
        pattern: "PARTITION\\s+BY\\s+RANGE\\s*\\(\\s*created_at\\s*\\)",
      },
      {
        label: "Includes partition key created_at in PRIMARY KEY",
        pattern: "PRIMARY\\s+KEY\\s*\\(\\s*id\\s*,\\s*created_at\\s*\\)",
      },
      {
        label: "Creates monthly child partitions and DEFAULT partition",
        pattern: "PARTITION\\s+OF\\s+audit_events[\\s\\S]*FOR\\s+VALUES\\s+FROM[\\s\\S]*DEFAULT",
      },
      {
        label: "Uses instant DROP/DETACH partition retention and notes sharding difference",
        pattern: "(DETACH\\s+PARTITION|DROP\\s+TABLE)[\\s\\S]*shard",
      },
    ],
    solutionCode: `CREATE TABLE audit_events (
    id          BIGSERIAL NOT NULL,
    tenant_id   BIGINT NOT NULL,
    action      TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_events_2026_01 PARTITION OF audit_events
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE TABLE audit_events_2026_02 PARTITION OF audit_events
    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

CREATE TABLE audit_events_default PARTITION OF audit_events DEFAULT;

-- O(1) instant retention purge (zero VACUUM bloat vs DELETE!):
ALTER TABLE audit_events DETACH PARTITION audit_events_2026_01 CONCURRENTLY;
DROP TABLE audit_events_2026_01;

-- Partitioning vs Sharding:
-- Partitioning splits one table into smaller files on ONE DB node (faster pruning, O(1) drops).
-- Sharding distributes rows across MULTIPLE independent DB nodes (scales CPU/RAM/write QPS).`,
    solutionExplanation:
      "Declarative partitioning keeps each monthly B-tree index small enough to fit in RAM, enables partition pruning on time-bounded queries, and makes GDPR/90-day retention an instant metadata drop instead of a multi-hour `DELETE` storm. When a single node's CPU, RAM, or disk IO still maxes out, graduate to multi-node horizontal sharding.",
    expectedOutput:
      "90-day purge finishes in <20 ms with zero dead tuples or VACUUM pressure.",
  },

  "horizontal-sharding-keys": {
    title: "Fix Hot-Shard Meltdown Caused by Monotonic Shard Keys",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "You sharded `orders` across 8 Postgres nodes by `created_at` date—and 100% of today's writes slam **Shard #7** while Shards #0–#6 sit completely idle! Worse, your B2B SaaS query `WHERE tenant_id = X` scatter-gathers all 8 shards. Pick a proper shard key and solve the whale-tenant skew.",
    language: "text",
    starterCode: `=== BROKEN SHARDING DESIGN ===
Table: orders (order_id, tenant_id, user_id, created_at, amount)
Shard count: 8 physical DBs
Current shard key: DATE(created_at) % 8  # BUG: 100% writes hit 1 shard per day!
Lookup query: SELECT * FROM orders WHERE tenant_id = ? AND created_at > ?`,
    tasks: [
      "Replace `DATE(created_at)` with a high-cardinality, query-aligned shard key (`tenant_id` via consistent hashing) so tenant queries hit exactly **1 shard** (zero scatter-gather).",
      "Eliminate the whale-tenant hotspot (e.g., Enterprise tenant generating 40% of traffic) using a composite/salted key (`tenant_id + ':' + hash(order_id) % N`) or dedicated isolated shard.",
      "Document how to handle the one remaining cross-shard query (global admin search / `order_id` lookup) via a secondary lookup index or OLAP warehouse.",
    ],
    hints: [
      "A great shard key satisfies 3 rules: **high cardinality**, **uniform write spread**, and **aligned with your top 90% query filter**.",
      "For whale tenants, either isolate them on a dedicated cell/shard OR salt their key into `K` sub-shards (scatter-gather limited to `K`, not all shards).",
    ],
    checks: [
      {
        label: "Replaces monotonic created_at key with tenant_id + consistent hash",
        pattern: "(tenant_id[\\s\\S]*consistent\\s+hash|consistent\\s+hash\\s*\\(\\s*tenant_id)",
      },
      {
        label: "Prevents whale-tenant skew via salting or dedicated cell",
        pattern: "(salt|bucket|dedicated\\s+shard|isolated\\s+cell)",
      },
      {
        label: "Eliminates global 8-shard scatter-gather for tenant queries",
        pattern: "(single\\s+shard|1\\s+shard|no\\s+scatter-gather|avoids?\\s+scatter-gather)",
      },
      {
        label: "Addresses global cross-shard queries via lookup index or OLAP",
        pattern: "(lookup\\s+(table|index)|OLAP|Elasticsearch|ClickHouse)",
      },
    ],
    solutionCode: `=== FIXED SHARDING DESIGN ===
1. Primary Shard Key: consistent hash(tenant_id) across virtual slots (e.g. 1024 vnodes -> 8 physical shards)
   Why:
   - High cardinality + even write distribution across all 8 shards every second.
   - All tenant-scoped queries (WHERE tenant_id = ? AND created_at > ?) hit a SINGLE shard (no scatter-gather).
   - Multi-row transactions within one tenant stay local ACID (no 2PC!).

2. Whale-Tenant Skew Mitigation:
   - Tier A (normal tenants): standard hash(tenant_id) mapping.
   - Tier B (whale tenant >10% QPS): routing map pins it to a dedicated shard OR salts writes as (tenant_id, hash(order_id) % 8) across sub-shards.

3. Cross-Shard Query Strategy:
   - Lookup by order_id without tenant_id -> embed shard_id bits inside Snowflake-like order_id OR maintain lightweight (order_id -> tenant_id) lookup table.
   - Global analytics / admin exports -> stream changes via CDC/Kafka into ClickHouse/Elasticsearch OLAP store (never scatter-gather OLTP shards).`,
    solutionExplanation:
      "Sharding by time creates a moving hotspot; sharding by random UUID forces scatter-gather for tenant lists. Sharding by `tenant_id` using consistent hashing aligns distribution with your primary access pattern and keeps per-tenant transactions local—while explicit whale-tenant pinning/salting prevents one Fortune-500 customer from taking down a shared shard.",
    expectedOutput:
      "Writes spread ~12.5% per shard; tenant reads hit 1 shard in <3 ms with zero cross-shard joins.",
  },

  "acid-vs-base": {
    title: "Classify 4 Real Workloads Between ACID and BASE Guarantees",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Choosing strict `SERIALIZABLE` ACID everywhere crushes throughput, while picking BASE eventual consistency for payments loses money. Classify these 4 production flows accurately with exact isolation level or convergence mechanism.",
    language: "text",
    starterCode: `1. Inter-bank wire transfer -> TBD (ACID or BASE? isolation/mechanism?)
2. Social post "like" count badge -> TBD
3. Concert seat checkout (single seat sold once) -> TBD
4. Personalized "you may also like" feed cache -> TBD`,
    tasks: [
      "Assign `ACID` with explicit isolation (`SERIALIZABLE` or row-locked `READ COMMITTED`) to Bank Wire and Concert Seat Checkout.",
      "Assign `BASE` (Basically Available, Soft state, Eventual consistency) to Social Like Count and Recommendation Cache.",
      "Specify the concrete reconciliation/convergence mechanism for BASE items (e.g., CRDT/counter delta flush or TTL rebuild) and why rollback/compensation is unacceptable for bank wires.",
    ],
    hints: [
      "Ask: 'What is the business cost of being temporarily wrong for 2 seconds?' $10,000 duplicate wire -> ACID. Like count shows 104 instead of 105 -> BASE.",
      "Even in ACID databases, `READ COMMITTED` alone allows write skew—mention `FOR UPDATE`, unique constraints, or `SERIALIZABLE`.",
    ],
    checks: [
      {
        label: "Maps bank wire transfer to ACID with strong isolation",
        pattern: "wire\\s+transfer[\\s\\S]*ACID[\\s\\S]*(SERIALIZABLE|atomic|READ\\s+COMMITTED)",
      },
      {
        label: "Maps concert seat checkout to ACID / unique constraint",
        pattern: "seat\\s+checkout[\\s\\S]*ACID[\\s\\S]*(unique|FOR\\s+UPDATE|lock)",
      },
      {
        label: "Maps like count & recommendations to BASE eventual consistency",
        pattern: "like[\\s\\S]*BASE[\\s\\S]*eventual",
      },
      {
        label: "Includes convergence/reconciliation strategy for BASE",
        pattern: "(CRDT|TTL|async|reconcil|flush)",
      },
    ],
    solutionCode: `1. Inter-bank wire transfer -> ACID (PostgreSQL, SERIALIZABLE or SELECT FOR UPDATE)
   Why: Debit & credit must be strictly atomic with zero lost updates or partial commits; stale reads can allow double-spend.

2. Social post "like" count badge -> BASE (Redis/Cassandra, eventual consistency)
   Why: Showing 1,042 vs 1,043 for 500 ms causes zero harm. Use async batched increments / PN-Counter CRDT with periodic DB reconciliation.

3. Concert seat checkout -> ACID (PostgreSQL, READ COMMITTED + UNIQUE constraint / FOR UPDATE)
   Why: Strict invariant—at most 1 ACTIVE booking per (event_id, seat_id); losers must deterministically receive 409 Conflict.

4. Personalized recommendation feed -> BASE (Redis/DynamoDB cache, eventual consistency)
   Why: High availability during traffic spikes beats freshness; soft-state entries rebuild asynchronously via Kafka events and expire via TTL.`,
    solutionExplanation:
      "Strong systems are hybrid: protect core money/inventory invariants with ACID transactions and let high-throughput display/social features scale elastically with BASE. Being explicit about *why* a 500 ms staleness window is acceptable (or fatal) signals senior architectural judgment.",
    expectedOutput:
      "Invariant-critical flows stay strictly ACID; read/write-heavy social signals stay highly available under BASE.",
  },

  "polyglot-persistence": {
    title: "Design a Polyglot E-Commerce Store with Single Source of Truth",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Running full-text `LIKE '%wireless%'` product search and 100M-row funnel analytics on your primary PostgreSQL OLTP database is locking checkout writes. Split the stores using Polyglot Persistence while keeping **one** authoritative system of record synced via CDC.",
    language: "yaml",
    starterCode: `stores:
  # Currently EVERYTHING runs on one Postgres box!
  orders_oltp: postgres
  product_search: postgres  # BUG: slow ILIKE + missing facets/fuzziness
  cart_and_sessions: postgres
  product_media: postgres   # BUG: BLOBs bloating WAL & backups!
  clickstream_analytics: postgres`,
    tasks: [
      "Assign each capability to its purpose-built store: Orders (`PostgreSQL`), Faceted Search (`Elasticsearch`/`OpenSearch`), Cart/Sessions (`Redis`), Media (`S3` + CDN), Analytics (`ClickHouse`/`BigQuery`).",
      "Declare `source_of_truth` explicitly (e.g., `PostgreSQL`) and describe how derived stores stay updated (`CDC` / Debezium + Kafka, NOT brittle app dual-writes!).",
      "Include one operational discipline note warning against unnecessary store sprawl.",
    ],
    hints: [
      "Dual-writing `db.save(); es.index();` inside the API fails when Elasticsearch times out—use transactional outbox or Debezium CDC instead.",
      "Never store images/PDFs in DB BLOB columns; store immutable objects in S3 and save only the object URL/key in Postgres.",
    ],
    checks: [
      {
        label: "Maps search to Elasticsearch/OpenSearch and analytics to ClickHouse/BigQuery",
        pattern: "(Elasticsearch|OpenSearch)[\\s\\S]*(ClickHouse|BigQuery|Snowflake)",
      },
      {
        label: "Moves media out of Postgres BLOBs to S3 + CDN",
        pattern: "product_media:[\\s\\S]*(S3|object\\s+storage)[\\s\\S]*CDN",
      },
      {
        label: "Moves ephemeral carts/sessions to Redis",
        pattern: "cart_and_sessions:[\\s\\S]*Redis",
      },
      {
        label: "Syncs derived stores via CDC/Debezium + Kafka (no dual-write)",
        pattern: "(CDC|Debezium)[\\s\\S]*Kafka",
      },
    ],
    solutionCode: `source_of_truth:
  primary_oltp: PostgreSQL  # Authoritative orders, payments, catalog master rows

stores:
  orders_oltp: "PostgreSQL (ACID transactions, relational integrity)"
  product_search: "Elasticsearch / OpenSearch (inverted index, fuzzy typo match, faceted aggregations)"
  cart_and_sessions: "Redis Cluster (sub-ms ephemeral KV with automatic TTL expiry)"
  product_media: "S3 Object Storage + CloudFront CDN (keeps multi-GB blobs out of DB WAL/backups)"
  clickstream_analytics: "ClickHouse / BigQuery (columnar compression, fast OLAP group-bys)"

sync_pipeline:
  pattern: "Debezium CDC -> Kafka -> independent search/analytics sink consumers"
  why_not_dual_write: "App dual-writes diverge whenever one store times out; CDC replays safely from WAL."

discipline_note: "Start with Postgres (+JSONB) first; only add another datastore when query shape or scale hits a proven bottleneck, because each engine adds ops, backup, and schema burden."`,
    solutionExplanation:
      "Polyglot persistence pairs each access pattern with the right index/storage structure, while keeping a clear System of Record. Driving derived indexes (Elasticsearch, ClickHouse) from CDC/Kafka rather than synchronous dual-writes eliminates silent inconsistency between your DB and search UI.",
    expectedOutput:
      "Checkout p99 stabilizes as search, sessions, media, and OLAP load move off the primary OLTP DB.",
  },

  "connection-pooling-sizing": {
    title: "Stop Connection Storms Using PostgreSQL Pool Sizing Math",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Your team autoscaled a Spring Boot service to `120` pods, each with HikariCP `maximumPoolSize=25` (`3,000` connections!) against an `8`-vCPU SSD PostgreSQL server. Latency exploded from context switching and `max_connections` hit exhaustion. Implement the pool-sizing calculator enforcing PostgreSQL's optimal concurrency formula.",
    language: "python",
    starterCode: `def recommend_pool_size(
    db_cpu_cores: int,
    effective_spindles: int,
    app_pods: int,
    db_max_connections: int,
) -> dict:
    # TODO: compute optimal total DB active pool = (cores * 2) + spindles
    # TODO: compute safe per_pod_pool_size and detect oversubscription risk
    return {}`,
    tasks: [
      "Compute `optimal_total_conns = (db_cpu_cores * 2) + effective_spindles` (PostgreSQL wiki/HikariCP golden rule for minimizing context-switch thrashing).",
      "Divide `optimal_total_conns` across `app_pods` (floor >= 1, reserving buffer headroom from `db_max_connections`, e.g., 80%).",
      "Return a boolean flag `needs_pgbouncer` when `app_pods * per_pod_pool_size > safe_max_conns` or `app_pods > optimal_total_conns`.",
    ],
    hints: [
      "An 8-core SSD DB (`effective_spindles=1`) actually peaks near `8 * 2 + 1 = 17` active concurrent queries—NOT 3,000!",
      "If 120 pods each keep even 2 connections (`240 > 17`), insert PgBouncer/RDS Proxy to multiplex idle app connections onto ~17 active DB backends.",
    ],
    checks: [
      {
        label: "Applies HikariCP formula (cores * 2) + spindles",
        pattern: "\\(?\\s*db_cpu_cores\\s*\\*\\s*2\\s*\\)?\\s*\\+\\s*effective_spindles",
      },
      {
        label: "Calculates per_pod_pool_size respecting safe DB connection budget",
        pattern: "per_pod_pool_size",
      },
      {
        label: "Flags needs_pgbouncer when pod count exceeds optimal DB pool",
        pattern: "needs_pgbouncer",
      },
    ],
    solutionCode: `import math

def recommend_pool_size(
    db_cpu_cores: int,
    effective_spindles: int = 1,
    app_pods: int = 120,
    db_max_connections: int = 200,
) -> dict:
    # HikariCP / PostgreSQL golden formula for active DB connections
    optimal_total_conns = (db_cpu_cores * 2) + effective_spindles
    safe_db_budget = math.floor(db_max_connections * 0.80)

    # Cap total direct connections to the smaller of optimal throughput or safe DB limit
    target_total = min(optimal_total_conns, safe_db_budget)
    per_pod_pool_size = max(1, target_total // app_pods)
    projected_total = app_pods * per_pod_pool_size
    needs_pgbouncer = app_pods > optimal_total_conns or projected_total > safe_db_budget

    return {
        "optimal_total_conns": optimal_total_conns,
        "safe_db_budget": safe_db_budget,
        "per_pod_pool_size": per_pod_pool_size,
        "needs_pgbouncer": needs_pgbouncer,
        "recommendation": (
            f"Deploy PgBouncer (default_pool_size={optimal_total_conns}) in transaction mode"
            if needs_pgbouncer
            else f"Set HikariCP maximumPoolSize={per_pod_pool_size}"
        ),
    }`,
    solutionExplanation:
      "Each PostgreSQL connection is an OS process consuming RAM and scheduling overhead. Opening 3,000 connections on 8 vCPUs doesn't run 3,000 queries in parallel—it causes massive CPU context-switching and lock contention. Sizing to `(2 * cores) + spindles` keeps the CPU busy with minimal queueing; when pod count outgrows that number, place PgBouncer in front.",
    expectedOutput:
      "{'optimal_total_conns': 17, 'per_pod_pool_size': 1, 'needs_pgbouncer': True, ...}",
    runLocally: "python3 -c 'print((8 * 2) + 1)'",
  },

  "serverless-db-multiplexing": {
    title: "Fix Serverless Lambda Exhausting Postgres via PgBouncer",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "A burst spawns 1,500 AWS Lambda containers, each opening a direct TCP Postgres connection (consuming ~10 MB RAM each -> OOM + `FATAL: too many clients already`!). Configure PgBouncer in `transaction` pooling mode and flag the exact SQL features that break in transaction mode.",
    language: "yaml",
    starterCode: `pgbouncer:
  pool_mode: session  # BUG: pins 1 backend per idle Lambda container!
  max_client_conn: 200
  default_pool_size: 200  # BUG: too high for 8-vCPU Postgres!
lambda_client:
  direct_db_url: postgres://app@rds-primary:5432/prod`,
    tasks: [
      "Switch `pool_mode` to `transaction` so 1,500 Lambda connections share only ~20–25 active Postgres backends cleanly.",
      "Raise `max_client_conn` (e.g., `2000`–`5000`) while capping `default_pool_size` near `20` and `reserve_pool_size` for burst spikes.",
      "Point Lambda to PgBouncer / RDS Proxy and document **2 transaction-mode gotchas** (`SET` session vars, `LISTEN/NOTIFY`, advisory session locks, or server-side prepared statements unless protocol support enabled).",
    ],
    hints: [
      "`session` mode holds the DB backend until the TCP socket disconnects—useless for thousands of idle serverless containers!",
      "`transaction` mode returns the backend connection to the pool immediately on `COMMIT`/`ROLLBACK`.",
    ],
    checks: [
      {
        label: "Uses transaction pooling mode (not session mode)",
        pattern: "pool_mode:\\s*transaction",
      },
      {
        label: "Accepts high client fan-in while bounding backend pool size",
        pattern: "max_client_conn:\\s*([2-9]\\d{3}|\\d{5,})[\\s\\S]*default_pool_size:\\s*([1-3]\\d|40)",
      },
      {
        label: "Routes Lambda through proxy/PgBouncer instead of direct RDS",
        pattern: "(pgbouncer|rds-proxy):6432|pgbouncer-vip",
      },
      {
        label: "Documents transaction-mode incompatibilities (SET / LISTEN / prepared)",
        pattern: "(prepared\\s+statements|LISTEN/NOTIFY|session\\s+advisory|SET\\s+LOCAL)",
      },
    ],
    solutionCode: `pgbouncer:
  listen_port: 6432
  pool_mode: transaction         # Return DB backend immediately after COMMIT/ROLLBACK
  max_client_conn: 5000        # Absorb thousands of bursty Lambda containers
  default_pool_size: 20        # Keep actual Postgres backends ~2*vCPU + spindles
  reserve_pool_size: 5
  reserve_pool_timeout: 2
  max_prepared_statements: 100 # PgBouncer 1.21+ protocol-level prepared statement tracking

lambda_client:
  db_url: postgres://app@pgbouncer-vip.internal:6432/prod
  app_pool_size: 1             # Single Lambda invocation handles 1 req at a time
  statement_timeout_ms: 3000

gotchas_in_transaction_mode:
  - "Avoid session-level SET foo = bar; use SET LOCAL foo = bar inside transactions."
  - "Session advisory locks, TEMP tables, and LISTEN/NOTIFY break across pooled backends (route those to a dedicated direct/session-mode endpoint)."
  - "On older PgBouncer (<1.21) or drivers, disable server-side prepared statements or use RDS Proxy."`,
    solutionExplanation:
      "Serverless bursts scale connection count faster than Postgres can fork backends. PgBouncer `transaction` mode decouples client TCP sockets (cheap, thousands allowed) from active Postgres backend processes (expensive, capped at ~20). Knowing the session-state caveats (`SET LOCAL`, `LISTEN/NOTIFY`, prepared statements) separates real prod engineers from textbook answers.",
    expectedOutput:
      "Zero 'too many clients' errors across 1,500 concurrent Lambdas; Postgres stays calm at 20 backends.",
  },

  "write-ahead-logging-aries": {
    title: "Trace ARIES Crash Recovery (Analysis, Redo, Undo)",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Your database lost power mid-flight. Here is the tail of the WAL after the last checkpoint. Perform ARIES recovery manually: determine which transactions to **Redo** (repeat history) and which uncommitted transactions to **Undo** (writing CLRs so a second crash stays safe).",
    language: "text",
    starterCode: `=== WAL TAIL AT CRASH ===
LSN 100: [CHECKPOINT] active_txns={T1}
LSN 101: [T1 UPDATE Page A: 10 -> 20]
LSN 102: [T2 BEGIN]
LSN 103: [T2 UPDATE Page B: 50 -> 80]
LSN 104: [T1 COMMIT]
LSN 105: [T3 BEGIN]
LSN 106: [T3 UPDATE Page C: 5 -> 9]
*** POWER FAILURE ***

# TODO: Fill in ANALYSIS, REDO, and UNDO phases accurately`,
    tasks: [
      "In `ANALYSIS:`, identify the final committed winner set (`{T1}`) and uncommitted loser set (`{T2, T3}`) plus dirty pages (`A, B, C`).",
      "In `REDO:`, repeat history forward for ALL updates starting from the earliest dirty-page `recLSN` (LSN 101, including loser writes so Page LSNs stay consistent!).",
      "In `UNDO:`, walk backward reversing ONLY loser transactions (`T3` LSN 106, `T2` LSN 103) and emit `CLR` (Compensation Log Record) entries so recovery itself is idempotent on double-crash.",
    ],
    hints: [
      "ARIES golden rule: **Redo repeats history** (even uncommitted changes!), **Undo reverses losers** in reverse LSN order.",
      "Writing a CLR (`Compensation Log Record`) marks an undone step as durably compensated—preventing infinite undo loops if power dies *during* recovery.",
    ],
    checks: [
      {
        label: "ANALYSIS classifies T1 as winner and T2, T3 as losers",
        pattern: "ANALYSIS:[\\s\\S]*T1[\\s\\S]*(loser|abort|uncommitted)[\\s\\S]*T2[\\s\\S]*T3",
      },
      {
        label: "REDO replays forward including uncommitted updates (repeating history)",
        pattern: "REDO[\\s\\S]*101[\\s\\S]*103[\\s\\S]*106",
      },
      {
        label: "UNDO rolls back T3 then T2 in reverse order",
        pattern: "UNDO[\\s\\S]*(106|Page C)[\\s\\S]*(103|Page B)",
      },
      {
        label: "Writes CLR (Compensation Log Record) for idempotent crash-safe undo",
        pattern: "CLR",
      },
    ],
    solutionCode: `=== ARIES RECOVERY TRACE ===
ANALYSIS:
  - Start from checkpoint (LSN 100, active={T1}) and scan forward to crash.
  - Committed winner: {T1} (LSN 104 COMMIT found in WAL).
  - Uncommitted losers: {T2, T3} (no COMMIT record -> must abort).
  - Dirty pages: {Page A, Page B, Page C} (earliest recLSN = 101).

REDO (Repeating History - forward from LSN 101):
  - Replay LSN 101 (Page A -> 20) if pageLSN < 101.
  - Replay LSN 103 (Page B -> 80) if pageLSN < 103.
  - Replay LSN 106 (Page C -> 9)  if pageLSN < 106.
  (Database is now back at the exact byte-for-byte state immediately before the crash.)

UNDO (Reverse LSN scan over losers {T2, T3}):
  - Undo LSN 106: restore Page C: 9 -> 5; write CLR(undoNextLSN=prev) to WAL.
  - Undo LSN 103: restore Page B: 80 -> 50; write CLR(undoNextLSN=prev) to WAL.
  - Emit ABORT records for T3 and T2.
  Result: T1 durable (Page A=20); T2 & T3 completely rolled back (B=50, C=5).`,
    solutionExplanation:
      "WAL guarantees durability without forcing random dirty data pages to disk on every `COMMIT` (STEAL/NO-FORCE policy). ARIES makes recovery fast and safe against nested crashes during recovery: Analysis narrows the scan window, Redo brings pages back to crash-time state (checking `pageLSN` for idempotency), and Undo emits CLRs so completed rollbacks are never redone twice.",
    expectedOutput:
      "Final consistent state: Page A=20 (T1 committed), Page B=50, Page C=5 (T2, T3 cleanly undone).",
  },

  "cache-aside": {
    title: "Fix Stale Race & Missing TTL in Cache-Aside",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your Cache-Aside user service caches entries forever (OOM crash every 2 weeks!), deletes Redis *before* updating Postgres (allowing a concurrent reader to repopulate stale data permanently!), and skips JSON handling. Refactor `get_user` and `update_email` cleanly.",
    language: "python",
    starterCode: `import json

def get_user(db, redis, user_id: str) -> dict | None:
    cached = redis.get(f"user:{user_id}")
    if cached:
        return json.loads(cached)
    row = db.fetch_user(user_id)
    # BUG 1: no TTL -> memory grows forever! Also caches None incorrectly?
    redis.set(f"user:{user_id}", json.dumps(row))
    return row

def update_email(db, redis, user_id: str, email: str) -> None:
    # BUG 2: deleting cache BEFORE DB commit invites stale repopulation race!
    redis.delete(f"user:{user_id}")
    db.update_email(user_id, email)`,
    tasks: [
      "Add a bounded TTL with jitter (`setex`) when populating the cache in `get_user`, and handle cache-miss `None` safely (short sentinel TTL or skip).",
      "In `update_email`, **update the DB first**, then call `redis.delete(key)` (never update cache *before* DB, never `redis.set` racing stale reads!).",
      "Optionally fail-open on Redis read error so a Redis blip degrades gracefully to the DB instead of returning 500s.",
    ],
    hints: [
      "Deleting before DB write lets Thread B read the *old* DB row and write it back into Redis right before Thread A commits!",
      "Use `ttl = base_ttl + random.randint(0, 60)` so entries expire smoothly without synchronized avalanche cliffs.",
    ],
    checks: [
      {
        label: "Uses bounded TTL (setex) with jitter on cache fill",
        pattern: "setex\\s*\\([\\s\\S]*(jitter|randint)",
      },
      {
        label: "Updates DB strictly BEFORE deleting cache key",
        pattern: "db\\.update_email[\\s\\S]*redis\\.delete",
      },
      {
        label: "Handles missing row safely (does not cache raw null forever)",
        pattern: "if\\s+row\\s+is\\s+None",
      },
      {
        label: "Fails open on cache errors (try/except around Redis)",
        pattern: "try:[\\s\\S]*redis\\.get[\\s\\S]*except",
      },
    ],
    solutionCode: `import json
import random

def get_user(db, redis, user_id: str, base_ttl: int = 300) -> dict | None:
    key = f"user:{user_id}"
    try:
        cached = redis.get(key)
        if cached is not None:
            return None if cached == "__NULL__" else json.loads(cached)
    except Exception:
        pass  # Fail open: degrade to DB if Redis briefly blips

    row = db.fetch_user(user_id)
    jitter = random.randint(0, 60)
    try:
        if row is None:
            # Short negative cache prevents penetration hammering missing IDs
            redis.setex(key, 30, "__NULL__")
            return None
        redis.setex(key, base_ttl + jitter, json.dumps(row))
    except Exception:
        pass
    return row

def update_email(db, redis, user_id: str, email: str) -> None:
    db.update_email(user_id, email)
    redis.delete(f"user:{user_id}")  # Invalidate AFTER DB commit`,
    solutionExplanation:
      "Updating the DB first and then deleting the cache key minimizes the race window dramatically (only a slow miss reader overlapping a write could leave stale data—bounded by the TTL). Adding jitter prevents mass expiry avalanches, and caching a short `__NULL__` sentinel defeats penetration probes for missing IDs.",
    expectedOutput:
      "Reads serve from Redis in <1 ms; DB updates invalidate cleanly; missing IDs never hammer Postgres.",
  },

  "read-through-cache": {
    title: "Implement a Single-Flight Read-Through Cache Wrapper",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Every microservice endpoint currently copy-pastes 20 lines of Redis `get`/`miss`/`load`/`set` logic—and when a hot key expires, 200 concurrent threads stampede Postgres simultaneously! Build a reusable Java `ReadThroughCache<K, V>` that hides loading and coalesces concurrent misses per key.",
    language: "java",
    starterCode: `public class ReadThroughCache<K, V> {
    private final Map<K, V> store = new ConcurrentHashMap<>();
    private final Function<K, V> loader;

    public ReadThroughCache(Function<K, V> loader) {
        this.loader = loader;
    }

    public V get(K key) {
        // BUG: duplicate miss loads stampede the loader & no TTL expiry!
        V val = store.get(key);
        if (val == null) {
            val = loader.apply(key);
            store.put(key, val);
        }
        return val;
    }
}`,
    tasks: [
      "Store value + `expiresAtMillis` in a lightweight `CacheEntry<V>` record so stale entries expire deterministically.",
      "Use per-key single-flight coalescing (`ConcurrentHashMap<K, CompletableFuture<V>>` via `computeIfAbsent`) so 200 concurrent misses trigger **only 1** `loader.apply(key)` call!",
      "Clean up the in-flight map entry inside `whenComplete` (even on exception!) so future retries never hang on a failed future.",
    ],
    hints: [
      "In a Read-Through cache, callers only call `cache.get(key)`—the cache itself owns loading from the DB on miss.",
      "`inFlight.computeIfAbsent(key, k -> CompletableFuture.supplyAsync(() -> ...))` ensures threads share the exact same loader execution without locking *unrelated* keys.",
    ],
    checks: [
      {
        label: "Wraps entries with TTL expiration check",
        pattern: "(expiresAt|expiry)[\\s\\S]*(currentTimeMillis|Instant\\.now|nanoTime)",
      },
      {
        label: "Uses per-key in-flight coalescing via CompletableFuture putIfAbsent/computeIfAbsent",
        pattern: "(?=[\\s\\S]*CompletableFuture)(?=[\\s\\S]*(putIfAbsent|computeIfAbsent))",
      },
      {
        label: "Removes in-flight entry in finally / whenComplete on failure",
        pattern: "(finally|whenComplete)[\\s\\S]*inFlight\\.remove",
      },
    ],
    solutionCode: `public class ReadThroughCache<K, V> {
    private record Entry<V>(V value, long expiresAtMs) {}

    private final ConcurrentHashMap<K, Entry<V>> store = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<K, CompletableFuture<V>> inFlight = new ConcurrentHashMap<>();
    private final Function<K, V> loader;
    private final long ttlMs;

    public ReadThroughCache(Function<K, V> loader, long ttlMs) {
        this.loader = loader;
        this.ttlMs = ttlMs;
    }

    public V get(K key) {
        long now = System.currentTimeMillis();
        Entry<V> cached = store.get(key);
        if (cached != null && cached.expiresAtMs() > now) {
            return cached.value();
        }
        CompletableFuture<V> created = new CompletableFuture<>();
        CompletableFuture<V> existing = inFlight.putIfAbsent(key, created);
        if (existing != null) {
            return existing.join(); // Coalesce onto the single running load!
        }
        try {
            V loaded = loader.apply(key);
            store.put(key, new Entry<>(loaded, System.currentTimeMillis() + ttlMs));
            created.complete(loaded);
            return loaded;
        } catch (Throwable t) {
            created.completeExceptionally(t);
            throw t;
        } finally {
            inFlight.remove(key, created);
        }
    }
}`,
    solutionExplanation:
      "Read-Through caching centralizes DB loading inside the cache boundary (think Caffeine's `LoadingCache` or DAX). Using `inFlight.putIfAbsent` guarantees single-flight behavior: when a hot key expires under 200 RPS, 1 thread hits Postgres while 199 wait briefly for that same `CompletableFuture`, eliminating cache stampedes without blocking unrelated keys.",
    expectedOutput:
      "200 concurrent misses invoke loader.apply(key) exactly 1 time; expired entries reload cleanly.",
  },

  "write-through-cache": {
    title: "Implement Consistent Write-Through Caching Abstraction",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An engineer wrote to Redis *first* and ignored DB write failures—leaving ghost orders in Redis that never existed in PostgreSQL! Implement a clean Write-Through `put(key, value)` method that keeps cache and backing DB strictly synchronized on failure.",
    language: "python",
    starterCode: `class WriteThroughStore:
    def __init__(self, cache, db, ttl_s: int = 600):
        self.cache = cache
        self.db = db
        self.ttl_s = ttl_s

    def put(self, key: str, value: dict) -> None:
        # BUG: writes cache BEFORE DB -> DB failure leaves phantom cached data!
        self.cache.set(key, value)
        self.db.upsert(key, value)`,
    tasks: [
      "Commit `self.db.upsert(key, value)` **first** so failed DB writes/constraints never pollute the cache.",
      "Synchronously update `self.cache.setex(key, self.ttl_s, value)` after DB commit; if the cache update itself fails, `delete` / re-raise or flag for reconciliation so stale values never linger silently.",
      "Guard concurrent stale overwrites using a monotonic `version` check (or comment explaining why stale writes must not clobber newer versions).",
    ],
    hints: [
      "DB is always the System of Record: if DB throws, cache must stay untouched (or invalidated).",
      "If DB succeeds but `cache.setex` throws, attempt `cache.delete(key)` so the next read pulls the truth from DB rather than serving an old cached value!",
    ],
    checks: [
      {
        label: "Writes to DB strictly before writing cache",
        pattern: "self\\.db\\.upsert[\\s\\S]*self\\.cache\\.setex",
      },
      {
        label: "Applies bounded TTL when updating cache",
        pattern: "setex\\s*\\(\\s*key\\s*,\\s*self\\.ttl_s",
      },
      {
        label: "Invalidates cache if post-commit cache write fails",
        pattern: "except[\\s\\S]*self\\.cache\\.delete",
      },
      {
        label: "Notes/handles write-latency and stale-version tradeoff",
        pattern: "version",
      },
    ],
    solutionCode: `class WriteThroughStore:
    def __init__(self, cache, db, ttl_s: int = 600):
        self.cache = cache
        self.db = db
        self.ttl_s = ttl_s

    def put(self, key: str, value: dict) -> None:
        # 1. Source of truth first (rejects invalid/conflicting version cleanly)
        persisted = self.db.upsert(key, value)
        # 2. Synchronously populate cache so immediate reads always hit warm data
        try:
            # Guard: cache only updates if persisted["version"] >= cached version (e.g. Lua)
            self.cache.setex(key, self.ttl_s, persisted)
        except Exception:
            # Never leave an older cached value silently masking committed DB truth
            try:
                self.cache.delete(key)
            except Exception:
                pass
            raise`,
    solutionExplanation:
      "Write-Through guarantees high cache-hit ratio immediately after writes (ideal when written data is read right away—like active game states or user settings). Writing the DB first prevents phantom entries, and deleting on cache-write failure protects consistency. The tradeoff is higher write latency (two sync network hops) and wasted RAM if data is rarely read.",
    expectedOutput:
      "DB constraint errors leave cache untouched; successful writes are warm in cache immediately.",
  },

  "write-back-cache": {
    title: "Harden a Write-Back (Write-Behind) Counter Buffer",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Your video platform absorbs 150K view increments/sec via an in-memory Write-Back dict flushed every 60s. Yesterday a pod crashed at second 59—losing 9M views!—and a DB outage caused the buffer dict to OOM. Harden it with durable WAL/queue batching, bounded backpressure, and idempotent flush.",
    language: "python",
    starterCode: `class ViewCounterWriteBack:
    def __init__(self, db):
        self.db = db
        self.buffer: dict[str, int] = {}  # BUG: volatile RAM, unbounded, no retry!

    def record_view(self, video_id: str) -> None:
        self.buffer[video_id] = self.buffer.get(video_id, 0) + 1

    def flush(self) -> None:
        for vid, delta in self.buffer.items():
            self.db.add_views(vid, delta)
        self.buffer.clear()  # BUG: loses increments arriving mid-flush & drops failed DB writes!`,
    tasks: [
      "Replace raw volatile buffering with a **swap-and-flush** snapshot (`batch = self.buffer; self.buffer = {}`) plus a bounded `max_keys` cap that triggers early flush (preventing OOM!).",
      "Emit a durable batch id (`flush_id`) and write to a durable WAL/Redis/Kafka mirror OR restore failed deltas back into the buffer (dead-letter / retry) so DB blips never lose counts.",
      "Perform a single **idempotent bulk DB upsert** (`flush_batch_idempotent(flush_id, batch)`) instead of N individual round-trips.",
    ],
    hints: [
      "Clearing `self.buffer` after iterating loses every increment that arrived on another thread during the loop!",
      "If `db.flush_batch_idempotent` throws, merge `batch` deltas back into `self.buffer` (or push to a durable retry queue) so counts survive transient outages.",
    ],
    checks: [
      {
        label: "Swaps buffer snapshot atomically instead of clearing after loop",
        pattern: "batch\\s*=\\s*self\\.buffer[\\s\\S]*self\\.buffer\\s*=\\s*\\{\\}",
      },
      {
        label: "Enforces bounded buffer cap triggering early flush",
        pattern: "len\\s*\\(\\s*self\\.buffer\\s*\\)\\s*>=\\s*self\\.max_keys",
      },
      {
        label: "Uses idempotent bulk flush with flush_id",
        pattern: "flush_id[\\s\\S]*batch_idempotent|idempotent",
      },
      {
        label: "Restores or dead-letters failed deltas on DB exception",
        pattern: "except[\\s\\S]*(retry|restore|buffer\\[)",
      },
    ],
    solutionCode: `import threading
import uuid

class ViewCounterWriteBack:
    def __init__(self, db, durable_wal, max_keys: int = 10_000):
        self.db = db
        self.wal = durable_wal  # Redis AOF / Kafka / local append log for crash durability
        self.max_keys = max_keys
        self._lock = threading.Lock()
        self.buffer: dict[str, int] = {}

    def record_view(self, video_id: str) -> None:
        self.wal.append(video_id, 1)
        should_flush = False
        with self._lock:
            self.buffer[video_id] = self.buffer.get(video_id, 0) + 1
            should_flush = len(self.buffer) >= self.max_keys
        if should_flush:
            self.flush()

    def flush(self) -> None:
        with self._lock:
            if not self.buffer:
                return
            batch = self.buffer
            self.buffer = {}
        flush_id = str(uuid.uuid4())
        try:
            self.db.flush_batch_idempotent(flush_id, batch)
            self.wal.ack_up_to(flush_id)
        except Exception:
            # Restore failed deltas so transient DB outages never drop counts
            with self._lock:
                for vid, delta in batch.items():
                    self.buffer[vid] = self.buffer.get(vid, 0) + delta
            raise`,
    solutionExplanation:
      "Write-Back absorbs massive bursty writes (coalescing 10,000 increments of one viral video into 1 DB update!) at the cost of complexity and crash risk. Swapping the buffer under a brief lock prevents lost mid-flush increments, `max_keys` caps RAM, the WAL closes the pod-crash hole, and `flush_id` makes DB retries idempotent.",
    expectedOutput:
      "150K views/sec collapse into ~1 bulk DB upsert/sec with zero lost counts during DB blips.",
  },

  "write-around-cache": {
    title: "Stop Cache Thrashing with Write-Around Caching",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A bulk compliance importer writes 5M archival audit logs every night straight through your Write-Through Redis cache—evicting 95% of hot customer profiles even though audit logs are read <0.1% of the time! Refactor to **Write-Around** caching.",
    language: "python",
    starterCode: `class AuditLogService:
    def __init__(self, db, redis):
        self.db = db
        self.redis = redis

    def ingest_audit_log(self, log_id: str, payload: str) -> None:
        self.db.insert_log(log_id, payload)
        # BUG: pollutes Redis with cold write-once data, evicting hot keys!
        self.redis.set(f"audit:{log_id}", payload)

    def get_audit_log(self, log_id: str) -> str | None:
        return self.db.fetch_log(log_id)`,
    tasks: [
      "Remove the `redis.set(...)` call from `ingest_audit_log` so writes bypass the cache directly to the DB (zero eviction pollution!).",
      "If overwriting an existing `log_id`, invalidate (`redis.delete`) any stale copy safely after DB write.",
      "Update `get_audit_log` to lazily check Redis first and populate on miss with a short TTL (`setex`) so only *repeatedly read* logs consume RAM.",
    ],
    hints: [
      "Write-Around = write directly to DB, read via Cache-Aside.",
      "Best for logs, analytics events, uploaded receipts, and chat history written once and rarely read immediately.",
    ],
    checks: [
      {
        label: "Stops populating cache during bulk ingest_audit_log",
        forbidPattern: "def\\s+ingest_audit_log[\\s\\S]*redis\\.set\\(",
      },
      {
        label: "Invalidates stale key on update/overwrite safely",
        pattern: "def\\s+ingest_audit_log[\\s\\S]*redis\\.delete",
      },
      {
        label: "Lazily populates cache with TTL in get_audit_log",
        pattern: "def\\s+get_audit_log[\\s\\S]*redis\\.get[\\s\\S]*setex",
      },
    ],
    solutionCode: `class AuditLogService:
    def __init__(self, db, redis, ttl_s: int = 120):
        self.db = db
        self.redis = redis
        self.ttl_s = ttl_s

    def ingest_audit_log(self, log_id: str, payload: str) -> None:
        # Write-Around: go straight to DB so cold bulk writes never evict hot keys
        self.db.upsert_log(log_id, payload)
        # Only delete if this ID could previously have been cached
        self.redis.delete(f"audit:{log_id}")

    def get_audit_log(self, log_id: str) -> str | None:
        key = f"audit:{log_id}"
        cached = self.redis.get(key)
        if cached is not None:
            return cached
        row = self.db.fetch_log(log_id)
        if row is not None:
            self.redis.setex(key, self.ttl_s, row)
        return row`,
    solutionExplanation:
      "Write-Through wastes precious RAM when recently written data isn't immediately re-read. Write-Around keeps Redis hit rates high by bypassing the cache on ingest and letting only actually hot reads enter the cache lazily. Tradeoff: the very first read of a newly written item incurs one cache miss.",
    expectedOutput:
      "Hot customer-profile cache hit ratio jumps back from 42% to 97% during nightly imports.",
  },

  "cache-eviction-policies": {
    title: "Implement O(1) LRU Cache & Explain Scan-Resistance (LFU/ARC)",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Build a production-grade O(1) `LRUCache` (`get` + `put`) using `OrderedDict` (doubly-linked list + hash map semantics) and add a crisp design note explaining when **LFU/W-TinyLFU** or **ARC** beats LRU against one-hit scan pollution.",
    language: "python",
    starterCode: `class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        # TODO: use OrderedDict for O(1) lookup + recency reordering

    def get(self, key: str):
        return None

    def put(self, key: str, value) -> None:
        pass`,
    tasks: [
      "Implement `get(key)` in O(1) calling `move_to_end(key)` on hit (returning `None` on miss).",
      "Implement `put(key, value)` in O(1): update + `move_to_end(key)` if present, and evict oldest via `popitem(last=False)` when exceeding `capacity`.",
      "Add a 2-line comment explaining why pure LRU suffers from **sequential scan pollution** and why LFU/TinyLFU (Caffeine) or ARC solves it.",
    ],
    hints: [
      "`OrderedDict` combines a dict (O(1) lookup) with a doubly-linked list (O(1) move/pop from either end).",
      "In `put`, handle `capacity <= 0` safely so it never crashes.",
    ],
    checks: [
      {
        label: "Uses OrderedDict for O(1) map + doubly-linked list",
        pattern: "OrderedDict",
      },
      {
        label: "Promotes accessed keys with move_to_end",
        pattern: "move_to_end\\s*\\(\\s*key\\s*\\)",
      },
      {
        label: "Evicts least-recently-used head with popitem(last=False)",
        pattern: "popitem\\s*\\(\\s*last\\s*=\\s*False\\s*\\)",
      },
      {
        label: "Explains scan pollution advantage of LFU/ARC/TinyLFU",
        pattern: "(scan|one-hit)[\\s\\S]*(LFU|TinyLFU|ARC)",
      },
    ],
    solutionCode: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self._od: OrderedDict = OrderedDict()

    def get(self, key: str):
        if key not in self._od:
            return None
        self._od.move_to_end(key)  # Mark as most recently used in O(1)
        return self._od[key]

    def put(self, key: str, value) -> None:
        if self.capacity <= 0:
            return
        if key in self._od:
            self._od.move_to_end(key)
        self._od[key] = value
        if len(self._od) > self.capacity:
            self._od.popitem(last=False)  # Evict least recently used in O(1)

# Eviction policy note:
# Pure LRU breaks under sequential scan pollution (1M one-hit crawler keys flush 100K hot items).
# LFU / W-TinyLFU (Caffeine) tracks frequency with Count-Min Sketch decay; ARC dynamically balances
# recency (T1) vs frequency (T2) ghost lists without manual tuning.`,
    solutionExplanation:
      "Every interview expects you to know LRU is a Hash Map + Doubly-Linked List for O(1) `get`/`put`. Mentioning Redis's approximated LRU/LFU sampling (saving pointer RAM) and W-TinyLFU's scan resistance instantly elevates the answer to senior level.",
    expectedOutput:
      "get/put run in O(1); capacity overflow cleanly evicts the exact least-recently-used entry.",
    runLocally: "python3 -c 'from collections import OrderedDict; d=OrderedDict([(\"a\",1),(\"b\",2)]); d.move_to_end(\"a\"); print(d.popitem(last=False))'",
  },

  "cache-invalidation": {
    title: "Fix Stale Price Bugs with Versioned Keys & Jittered TTLs",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Two classic cache invalidation bugs hit checkout: (1) a slow reader writes price `$99` *after* an admin updates price to `$79`—pinning the stale price for 24h; (2) a nightly cron warms 500K SKUs with the exact same `TTL=3600`, causing a massive cliff every hour. Fix both cleanly.",
    language: "python",
    starterCode: `class PriceCache:
    def __init__(self, db, redis):
        self.db = db
        self.redis = redis

    def update_price(self, sku: str, new_price_cents: int) -> None:
        self.db.update_price(sku, new_price_cents)
        # BUG 1: blind overwrite races with concurrent reads; no version!
        self.redis.setex(f"price:{sku}", 3600, new_price_cents)

    def warm_all(self, skus: list[str]) -> None:
        for sku in skus:
            # BUG 2: synchronized fixed TTL causes hourly avalanche!
            self.redis.setex(f"price:{sku}", 3600, self.db.get_price(sku))`,
    tasks: [
      "Switch `update_price` to increment a DB version (or delete the cache key AFTER DB commit) and use **versioned keys** (`price:{sku}:v{version}`) or invalidate-only semantics.",
      "Add randomized **TTL jitter** (`base_ttl + random.randint(0, int(base_ttl * 0.2))`) inside `warm_all` to spread expiry smoothly across a 12-minute window.",
      "Note the classic dual-invalidation hardening (`delayed double delete` or CDC consumer invalidation) for extreme race windows.",
    ],
    hints: [
      "Versioned immutable keys (`price:{sku}:v{ver}`) can NEVER suffer a stale overwrite because old readers write to `:v1` while new readers fetch `:v2`!",
      "20% jitter on a 3600s TTL spreads 500K expirations evenly across 720 seconds (~694/sec instead of 500K/sec).",
    ],
    checks: [
      {
        label: "Uses cache invalidation (delete) or versioned key instead of blind setex",
        pattern: "(price:\\{sku\\}:v\\{|redis\\.delete)",
      },
      {
        label: "Adds randomized TTL jitter in warm_all",
        pattern: "random\\.randint\\s*\\([\\s\\S]*setex",
      },
      {
        label: "Documents CDC or delayed double delete for extreme races",
        pattern: "(CDC|Debezium|double\\s+delete)",
      },
    ],
    solutionCode: `import random

class PriceCache:
    def __init__(self, db, redis, base_ttl_s: int = 3600):
        self.db = db
        self.redis = redis
        self.base_ttl_s = base_ttl_s

    def _ttl_with_jitter(self) -> int:
        # Spread expirations smoothly (+0..20%) to prevent synchronized cliffs
        return self.base_ttl_s + random.randint(0, int(self.base_ttl_s * 0.2))

    def update_price(self, sku: str, new_price_cents: int) -> None:
        new_version = self.db.update_price_bump_version(sku, new_price_cents)
        # Option A: immutable versioned key (old slow readers only touch old version!)
        self.redis.setex(f"price:{sku}:v{new_version}", self._ttl_with_jitter(), new_price_cents)
        # Option B: delete pointer key so readers fetch latest version; pair with
        # CDC/Debezium invalidation (or delayed double delete) to eliminate stale races.
        self.redis.delete(f"price:{sku}:latest")

    def warm_all(self, skus: list[str]) -> None:
        for sku in skus:
            price, version = self.db.get_price_with_version(sku)
            self.redis.setex(f"price:{sku}:v{version}", self._ttl_with_jitter(), price)`,
    solutionExplanation:
      "Cache invalidation is famously hard because DB commits and cache updates are two separate systems. Deleting after commit works for most workloads; immutable versioned keys eliminate race overwrites completely; CDC/Debezium gives reliable async invalidation; and 10–20% TTL jitter flattens expiry spikes.",
    expectedOutput:
      "Zero stale $99 price regressions; expirations spread flatly across 3600–4320s.",
  },

  "cache-failure-modes": {
    title: "Defend Against Cache Penetration, Stampede & Avalanche",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Three attacks hit your product cache in one week: (1) bots querying nonexistent IDs `-1..-999999` bypass Redis straight to Postgres (**Penetration**); (2) one viral SKU expiring sends 4,000 misses to Postgres simultaneously (**Stampede**); (3) a shared midnight TTL drops 2M keys together (**Avalanche**). Fix `get_product` against all three.",
    language: "python",
    starterCode: `def get_product(db, redis, bloom, product_id: str) -> dict | None:
    # Vulnerable to Penetration, Stampede, and Avalanche!
    val = redis.get(f"prod:{product_id}")
    if val is not None:
        return val
    row = db.fetch_product(product_id)
    redis.setex(f"prod:{product_id}", 3600, row)
    return row`,
    tasks: [
      "Stop **Penetration**: reject definitely-absent keys via `bloom.might_contain(product_id)` AND negative-cache `None` rows with a short sentinel (`\"__NULL__\"`, TTL `60s`).",
      "Stop **Stampede** (Thundering Herd): acquire a short per-key single-flight distributed lock (`redis.set(lock_key, token, nx=True, ex=5)`); losers wait briefly and re-read cache instead of hitting DB.",
      "Stop **Avalanche**: add randomized TTL jitter (`base_ttl + random.randint(0, 600)`) and wrap DB/cache calls in safe fallback behavior.",
    ],
    hints: [
      "Bloom filter false-positives are fine (rarely triggers 1 DB check + negative cache), false-negatives are impossible (guaranteed absent keys never touch DB!).",
      "On lock contention, sleep `20-50ms` and retry reading cache once before falling back safely.",
    ],
    checks: [
      {
        label: "Blocks Penetration via Bloom filter and short negative cache",
        pattern: "bloom\\.might_contain[\\s\\S]*__NULL__",
      },
      {
        label: "Stops Stampede using NX distributed mutex lock",
        pattern: "nx\\s*=\\s*True",
      },
      {
        label: "Prevents Avalanche with randomized TTL jitter",
        pattern: "random\\.randint\\s*\\(",
      },
      {
        label: "Re-checks cache after lock contention (double-checked lookup)",
        pattern: "time\\.sleep[\\s\\S]*redis\\.get",
      },
    ],
    solutionCode: `import random
import time
import uuid

def get_product(db, redis, bloom, product_id: str, base_ttl: int = 3600) -> dict | None:
    # 1. Penetration guard: Bloom filter rejects guaranteed-absent IDs in O(1) RAM
    if not bloom.might_contain(product_id):
        return None

    key = f"prod:{product_id}"
    cached = redis.get(key)
    if cached is not None:
        return None if cached == "__NULL__" else cached

    # 2. Stampede guard: single-flight mutex per hot key
    lock_key = f"lock:{key}"
    token = str(uuid.uuid4())
    if redis.set(lock_key, token, nx=True, ex=5):
        try:
            row = db.fetch_product(product_id)
            # 3. Avalanche guard: randomized TTL jitter (+0..600s)
            ttl = base_ttl + random.randint(0, 600)
            if row is None:
                redis.setex(key, 60, "__NULL__")  # short negative cache
                return None
            redis.setex(key, ttl, row)
            return row
        finally:
            if redis.get(lock_key) == token:
                redis.delete(lock_key)  # use Lua CAS in production!
    else:
        time.sleep(0.03)
        retry = redis.get(key)
        return None if retry in (None, "__NULL__") else retry`,
    solutionExplanation:
      "Distinguishing these three failure modes is a classic senior interview test: **Penetration** = missing keys (Bloom filter + short negative cache); **Stampede/Dogpile** = one hot key expires (mutex single-flight or XFetch probabilistic early refresh); **Avalanche** = many keys expire or Redis dies (TTL jitter + multi-tier local cache + circuit breaker).",
    expectedOutput:
      "Zero bogus DB hits, 1 DB query per hot-key refresh instead of 4,000, smooth expiry curve.",
  },

  "hot-keys-distributed-cache": {
    title: "Defuse a 120K RPS Celebrity Hot Key Across Redis Shards",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Even though you have a 16-shard Redis Cluster, one Taylor Swift ticket drop sends **120K RPS** to a single key `event:swift-2026`—saturating **1 shard's** single thread to 100% CPU while the other 15 shards sit at 4%! Fix the lookup using L1 in-process caching + key salting across shards.",
    language: "python",
    starterCode: `def get_hot_event(redis_cluster, event_id: str) -> dict | None:
    # BUG: every request hashes to the SAME single Redis shard!
    return redis_cluster.get(f"event:{event_id}")`,
    tasks: [
      "Add a tiny L1 in-process cache (`local_cache` with short `2-5s` TTL) so each app pod serves thousands of hot reads locally without touching Redis at all.",
      "For L2 Redis reads on known hot keys, append a random shard salt (`#0` .. `#{num_replicas-1}`) so traffic fans evenly across all `K` Redis shards instead of 1.",
      "Provide `publish_hot_event` writing/updating all `K` salted copies (or noting push via Redis Pub/Sub to invalidate L1 caches promptly).",
    ],
    hints: [
      "With 50 app pods and a 3s L1 TTL, 120K RPS to Redis collapses to `50 / 3 ~= 17 RPS` total!",
      "Salting (`f\"{event_id}#{random.randrange(k)}\"`) trades `K`x tiny RAM duplication for `K`x Redis shard read throughput.",
    ],
    checks: [
      {
        label: "Adds short-TTL L1 local in-process cache tier",
        pattern: "local_cache[\\s\\S]*(ttl|time\\.monotonic|time\\.time)",
      },
      {
        label: "Salts hot key across multiple Redis shards randomly",
        pattern: "random\\.(randint|randrange)[\\s\\S]*#\\{",
      },
      {
        label: "Writes/updates all K salted replicas in Redis",
        pattern: "for\\s+\\w+\\s+in\\s+range\\s*\\([^)]*(shards|self\\.k|\\bk\\b)",
      },
    ],
    solutionCode: `import random
import time

class HotKeyReader:
    def __init__(self, redis_cluster, num_salted_shards: int = 16, l1_ttl_s: float = 3.0):
        self.redis = redis_cluster
        self.k = num_salted_shards
        self.l1_ttl_s = l1_ttl_s
        self.local_cache: dict[str, tuple[float, dict]] = {}

    def get_hot_event(self, event_id: str) -> dict | None:
        now = time.monotonic()
        # Tier 1: pod-local L1 RAM absorbs 99.9% of hot celebrity reads
        hit = self.local_cache.get(event_id)
        if hit and hit[0] > now:
            return hit[1]

        # Tier 2: salted L2 key spreads misses across K distinct Redis shards
        salt = random.randrange(self.k)
        val = self.redis.get(f"event:{event_id}#{salt}")
        if val is not None:
            self.local_cache[event_id] = (now + self.l1_ttl_s, val)
        return val

    def publish_hot_event(self, event_id: str, payload: dict, ttl_s: int = 300) -> None:
        for i in range(self.k):
            self.redis.setex(f"event:{event_id}#{i}", ttl_s, payload)
        # Optional: publish invalidation on Redis Pub/Sub to clear L1 caches early.`,
    solutionExplanation:
      "Sharding by key hash fails under Zipfian hot keys because a single key always maps to one primary shard. Combining an ultra-short L1 pod cache (cuts network load >99%) with salted L2 replicas (spreads misses across all Redis shards) prevents single-shard CPU saturation even during flash spikes.",
    expectedOutput:
      "Single-shard 120K RPS spike collapses to <20 RPS L2 traffic; remaining misses spread evenly across 16 shards.",
  },

  "redis-vs-memcached": {
    title: "Select Redis vs Memcached Across 4 Caching Workloads",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your infra team asks whether to consolidate onto Redis or Memcached. Assign the right engine to each workload below and justify using exact internal differences (single-threaded vs multi-threaded, rich data structures, persistence/replication, slab allocator).",
    language: "json",
    starterCode: `{
  "realtime_game_leaderboard": { "engine": "TBD", "why": "" },
  "high_qps_simple_html_cache": { "engine": "TBD", "why": "" },
  "atomic_sliding_window_limiter": { "engine": "TBD", "why": "" },
  "ha_replicated_session_store": { "engine": "TBD", "why": "" }
}`,
    tasks: [
      "Pick `Redis` for leaderboard (`ZSET` / sorted set), atomic rate limiter (`Lua` script / `EVAL`), and HA session store (replication + Sentinel/Cluster + optional AOF/RDB).",
      "Pick `Memcached` for pure ultra-high-throughput multi-core simple KV HTML fragments (multi-threaded scaling, zero persistence overhead, slab allocator).",
      "Cite the key architectural difference clearly in every `why` string.",
    ],
    hints: [
      "Memcached is simpler, multi-threaded, and strictly in-memory string KV with zero replication/persistence.",
      "Redis executes commands atomically on a single main event loop (great for `ZSET`, `HyperLogLog`, Streams, Lua scripts) with built-in replication & failover.",
    ],
    checks: [
      {
        label: "Maps leaderboard to Redis sorted sets (ZSET)",
        pattern: "\"realtime_game_leaderboard\"[\\s\\S]*\"Redis\"[\\s\\S]*(ZSET|sorted set)",
      },
      {
        label: "Maps pure simple KV HTML cache to multi-threaded Memcached",
        pattern: "\"high_qps_simple_html_cache\"[\\s\\S]*\"Memcached\"[\\s\\S]*(multi-thread|slab|simple)",
      },
      {
        label: "Maps rate limiter to Redis Lua / atomic ops",
        pattern: "\"atomic_sliding_window_limiter\"[\\s\\S]*\"Redis\"[\\s\\S]*Lua",
      },
      {
        label: "Maps HA sessions to Redis replication / AOF / persistence",
        pattern: "\"ha_replicated_session_store\"[\\s\\S]*\"Redis\"[\\s\\S]*(replicat|AOF|RDB|failover)",
      },
    ],
    solutionCode: `{
  "realtime_game_leaderboard": {
    "engine": "Redis",
    "why": "Native Sorted Sets (ZSET) support O(log N) score updates and top-K rank queries directly in RAM."
  },
  "high_qps_simple_html_cache": {
    "engine": "Memcached",
    "why": "Multi-threaded architecture saturates many CPU cores easily for pure string KV lookups with lower memory fragmentation via slab allocation."
  },
  "atomic_sliding_window_limiter": {
    "engine": "Redis",
    "why": "Single-threaded atomic Lua scripts (EVAL) check-and-increment counters without race conditions across app pods."
  },
  "ha_replicated_session_store": {
    "engine": "Redis",
    "why": "Built-in primary-replica failover (Sentinel/Cluster) plus optional AOF/RDB persistence prevent mass logouts on node restart."
  }
}`,
    solutionExplanation:
      "Use Redis as the default Swiss-Army data structure store (90% of modern workloads: locks, queues, leaderboards, rate limits, HA sessions). Choose Memcached specifically when you only need a stateless, ephemeral, multi-core raw KV cache where losing keys on restart is fine and you want minimal operational surface.",
    expectedOutput:
      "Clear engineering rationale grounded in threading model, memory layout, structures, and durability.",
  },

  "rabbitmq-vs-kafka": {
    title: "Choose RabbitMQ vs Kafka by Retention, Replay & Routing",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A platform team wants to replace *all* messaging with a single tool. Evaluate 3 real pipelines and assign **RabbitMQ** (smart broker, dumb consumer) vs **Kafka** (dumb broker, smart consumer append-only log) accurately.",
    language: "text",
    starterCode: `1. Priority background jobs (PDF export, email retry, delete after ACK) -> TBD
2. Immutable order-events bus read independently by Billing, Fraud, Search & Analytics (7-day replay!) -> TBD
3. Complex wildcard topic/header routing to dynamic short-lived workers -> TBD`,
    tasks: [
      "Assign `RabbitMQ` to priority background jobs (per-message ACK deletes item, built-in priority queues, competing-consumer scaling) and complex exchange/routing-key fanout.",
      "Assign `Kafka` to the multi-consumer event bus citing **append-only log**, **consumer-group offsets**, and **replayability** (messages aren't deleted on read!).",
      "Mention throughput/backpressure difference (Kafka pull + zero-copy sequential disk vs RabbitMQ push + prefetch QoS).",
    ],
    hints: [
      "Ask: 'Do multiple independent services need to rewind and replay last week's events?' Yes -> Kafka. 'Is each job deleted once processed, maybe with priority/complex routing?' Yes -> RabbitMQ.",
      "In Kafka, consumer count scaling within one group is capped by partition count; RabbitMQ scales competing workers effortlessly on a single queue.",
    ],
    checks: [
      {
        label: "Maps priority job queue to RabbitMQ with ACK-delete semantics",
        pattern: "priority[\\s\\S]*RabbitMQ[\\s\\S]*(ACK|delete|priority)",
      },
      {
        label: "Maps multi-consumer replayable bus to Kafka log + offsets",
        pattern: "replay[\\s\\S]*Kafka[\\s\\S]*(offset|append-only|log)",
      },
      {
        label: "Maps complex exchange/header routing to RabbitMQ",
        pattern: "routing[\\s\\S]*RabbitMQ[\\s\\S]*(exchange|topic|header)",
      },
      {
        label: "Contrasts push/prefetch vs pull/sequential throughput",
        pattern: "(pull|prefetch)[\\s\\S]*(sequential|zero-copy|throughput)",
      },
    ],
    solutionCode: `1. Priority background jobs -> RabbitMQ (Smart Broker / Task Queue)
   Why: Messages are deleted immediately on worker ACK; supports native per-message priority, delayed retries, and unlimited competing workers without partition limits.

2. Immutable order-events bus (7-day replay) -> Kafka (Distributed Append-Only Event Log)
   Why: Messages stay retained by time/size after read. Billing, Fraud, Search, and Analytics track independent consumer-group offsets and can rewind/replay history anytime.

3. Complex wildcard/header routing -> RabbitMQ
   Why: Built-in direct/topic/headers exchanges route messages flexibly to ephemeral per-worker queues without spinning up extra stream processors.

Delivery & Scaling Note:
- RabbitMQ pushes to consumers (guarded by QoS prefetch count); best for low-latency task routing.
- Kafka consumers pull batches via sequential zero-copy disk IO (sendfile), delivering massive sustained throughput.`,
    solutionExplanation:
      "RabbitMQ excels as a traditional task queue (work-once, delete-on-ack, rich routing, per-job retries/priorities). Kafka excels as a durable distributed event log (multi-subscriber fan-out, massive throughput, offset replay, CDC/event sourcing).",
    expectedOutput:
      "Each messaging workload matches the broker whose retention, routing, and scaling semantics fit naturally.",
  },

  "message-ordering": {
    title: "Fix Out-of-Order OrderPaid Before OrderCreated in Kafka",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your Kafka billing consumer crashes weekly because `OrderPaid` arrives *before* `OrderCreated`! The producer sends events with `key = null` (round-robin across 12 partitions), retries can reorder in-flight batches without idempotence, and consumers spin up a thread pool that commits offsets out of order. Fix all three bugs.",
    language: "java",
    starterCode: `Properties props = new Properties();
props.put("bootstrap.servers", "kafka:9092");
props.put("acks", "1");
props.put("retries", 5);
props.put("enable.idempotence", "false");
props.put("max.in.flight.requests.per.connection", "5");

// BUG: null key spreads one order's lifecycle across different partitions!
producer.send(new ProducerRecord<>("orders", null, eventJson));`,
    tasks: [
      "Pass `order.orderId()` as the Kafka record **partition key** so every event for the same order hashes strictly to the same partition.",
      "Enable `enable.idempotence = true` (which requires `acks = all` and preserves strict per-partition ordering even with `max.in.flight.requests.per.connection = 5` retries!).",
      "Add a comment explaining why **global ordering** requires 1 partition (throughput bottleneck) whereas per-entity ordering scales horizontally across `N` partitions, and keep consumer processing per partition sequential (or shard in-memory by `orderId`).",
    ],
    hints: [
      "Kafka guarantees strict ordering *only within a single partition*—never across partitions!",
      "With `enable.idempotence=true`, the broker tracks `(ProducerId, SequenceNumber)` so retried batches are deduplicated and applied in exact order.",
    ],
    checks: [
      {
        label: "Keys ProducerRecord by orderId (no null key)",
        pattern: "new\\s+ProducerRecord<>\\(\\s*\"orders\"\\s*,\\s*orderId",
      },
      {
        label: "Sets acks=all and enable.idempotence=true",
        pattern: "\"acks\"\\s*,\\s*\"all\"[\\s\\S]*\"enable\\.idempotence\"\\s*,\\s*\"true\"",
      },
      {
        label: "Notes per-partition ordering limit vs global 1-partition bottleneck",
        pattern: "(single\\s+partition|per[- ]partition)[\\s\\S]*(global|1\\s+partition)",
      },
    ],
    solutionCode: `Properties props = new Properties();
props.put("bootstrap.servers", "kafka:9092");
props.put("acks", "all");
props.put("enable.idempotence", "true");   // Dedups retries & preserves order per partition
props.put("retries", Integer.MAX_VALUE);
props.put("max.in.flight.requests.per.connection", "5"); // Safe with idempotence=true!

// Key by orderId -> deterministic murmur2 hash sends all events for one order to SAME partition
String orderId = event.orderId();
producer.send(new ProducerRecord<>("orders", orderId, eventJson));

// Ordering guarantees:
// - Per-partition ordering scales horizontally across N partitions (key = orderId).
// - Global total ordering would force 1 partition (single-threaded throughput cap).
// - Consumer side: process each partition sequentially (or route internally by orderId hash)
//   and never commit offset N+1 before offset N finishes.`,
    solutionExplanation:
      "Three links break Kafka ordering: null/random keys, non-idempotent retries (`max.in.flight > 1`), and unordered consumer thread pools. Setting `key = orderId`, `enable.idempotence = true` (`acks = all`), and sequential per-partition processing gives strict lifecycle ordering at full cluster scale.",
    expectedOutput:
      "OrderCreated -> OrderPaid -> OrderShipped always process in exact causal order per orderId.",
  },

  "delivery-semantics": {
    title: "Configure At-Least-Once & Exactly-Once Kafka Semantics",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your payment ledger Kafka pipeline had `enable.auto.commit: true`—losing messages whenever a worker crashed after auto-commit before finishing DB writes! Configure **At-Least-Once + Idempotent Consumer** (the industry default) alongside **Kafka EOS** (`read_committed`) and **At-Most-Once** metrics tuning.",
    language: "yaml",
    starterCode: `metrics_pipeline:   # At-Most-Once ok
  acks: all  # overkill
payment_pipeline:   # BUG: auto-commit loses messages on crash!
  producer:
    acks: "0"
    enable.idempotence: false
  consumer:
    enable.auto.commit: true`,
    tasks: [
      "Tune `metrics_pipeline` for **At-Most-Once** (`acks: \"0\"`, `retries: 0`, auto-commit) where occasional drop beats latency.",
      "Harden `payment_pipeline` for **At-Least-Once + Idempotent Sink**: `acks: \"all\"`, `min.insync.replicas: 2`, `enable.idempotence: true`, `enable.auto.commit: false`, manual commit *after* DB write.",
      "Include Kafka **Exactly-Once (EOS)** settings (`transactional.id` on producer + `isolation.level: read_committed` on consumer) and explain why end-to-end DB sinks still need idempotency keys!",
    ],
    hints: [
      "Auto-commit commits offsets on a timer in the background—regardless of whether your business transaction succeeded.",
      "Kafka EOS only covers Kafka-to-Kafka (`read-process-write`); external DB/email side effects still require At-Least-Once + idempotency/outbox.",
    ],
    checks: [
      {
        label: "Configures metrics pipeline for fast At-Most-Once (acks=0)",
        pattern: "metrics_pipeline:[\\s\\S]*acks:\\s*\"?0\"?",
      },
      {
        label: "Disables consumer auto-commit and sets acks=all on payment pipeline",
        pattern: "acks:\\s*\"all\"[\\s\\S]*enable\\.auto\\.commit:\\s*false",
      },
      {
        label: "Specifies Kafka EOS transactional.id + read_committed",
        pattern: "transactional\\.id[\\s\\S]*isolation\\.level:\\s*read_committed",
      },
      {
        label: "Notes external DB sinks still require idempotency keys",
        pattern: "idempoten[\\s\\S]*(DB|database|external|side\\s+effect)",
      },
    ],
    solutionCode: `metrics_pipeline: # At-Most-Once (fire-and-forget click/CPU pings)
  producer:
    acks: "0"
    retries: 0
  consumer:
    enable.auto.commit: true

payment_pipeline: # At-Least-Once + Idempotent DB Consumer (industry workhorse)
  topic:
    replication.factor: 3
    min.insync.replicas: 2
  producer:
    acks: "all"
    enable.idempotence: true
    retries: 2147483647
  consumer:
    enable.auto.commit: false   # Manual commitSync() ONLY after DB transaction commits!
    dedup_rule: "INSERT ... ON CONFLICT (event_id) DO NOTHING"

kafka_to_kafka_eos: # Exactly-Once Semantics (Kafka Streams / read-process-write only)
  producer:
    transactional.id: "payments-enricher-1"
    enable.idempotence: true
  consumer:
    isolation.level: read_committed
  caveat: "EOS only spans Kafka topics. External DB writes or Stripe/email side effects still need idempotency keys + transactional outbox."`,
    solutionExplanation:
      "True network-level 'exactly-once delivery' is impossible (Two Generals' Problem). Systems emulate it as **At-Least-Once delivery + Idempotent processing**, or—strictly within Kafka—atomic offset+output commits (`transactional.id` + `read_committed`).",
    expectedOutput:
      "Zero lost payment events on pod kill; duplicate redeliveries safely deduplicated via event_id.",
  },

  "idempotent-apis": {
    title: "Build an Atomic Idempotency-Key Table for Safe POST Retries",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A mobile user hits `Pay Now` on a flaky subway connection; the request charges `$49` and times out before the HTTP `200` returns. The client retries with the same `Idempotency-Key`, and your API double-charges them! Design the Postgres table and atomic reservation SQL handling retries, concurrent in-flight duplicates, and mismatched payloads.",
    language: "sql",
    starterCode: `-- TODO 1: Create idempotency_keys table with key, request_hash, status, response_body, expires_at
-- TODO 2: Atomically claim the key (handling concurrent duplicate retry!)
-- TODO 3: Finalize status='COMPLETED' + cached response inside same DB txn as payment insert`,
    tasks: [
      "Create `idempotency_keys` keyed by `(tenant_id, idempotency_key)` storing `request_hash`, `status` (`IN_PROGRESS` | `COMPLETED`), `http_status`, `response_body JSONB`, and `expires_at` (e.g., 24h TTL).",
      "Write the atomic claim query using `INSERT ... ON CONFLICT DO NOTHING RETURNING ...` so two simultaneous retries cannot both run the charge.",
      "Document how mismatched `request_hash` returns `422`, concurrent `IN_PROGRESS` returns `409 Conflict`, and `COMPLETED` replays the exact cached `response_body`.",
    ],
    hints: [
      "Hashing the request body (`request_hash`) stops a client bug from reusing yesterday's `$10` key to charge `$900`!",
      "Always insert `payment` row + update `idempotency_keys` to `COMPLETED` in the **exact same local DB transaction**.",
    ],
    checks: [
      {
        label: "Creates idempotency_keys scoped by tenant_id + key with request_hash",
        pattern: "CREATE\\s+TABLE\\s+idempotency_keys[\\s\\S]*request_hash[\\s\\S]*expires_at",
      },
      {
        label: "Uses atomic INSERT ... ON CONFLICT DO NOTHING claim",
        pattern: "INSERT\\s+INTO\\s+idempotency_keys[\\s\\S]*ON\\s+CONFLICT[\\s\\S]*DO\\s+NOTHING",
      },
      {
        label: "Handles IN_PROGRESS (409), COMPLETED replay, and hash mismatch (422)",
        pattern: "(409|IN_PROGRESS)[\\s\\S]*(422|mismatch|hash)[\\s\\S]*COMPLETED",
      },
    ],
    solutionCode: `CREATE TABLE idempotency_keys (
    tenant_id       BIGINT NOT NULL,
    idempotency_key TEXT NOT NULL,
    request_hash    TEXT NOT NULL,
    status          TEXT NOT NULL CHECK (status IN ('IN_PROGRESS', 'COMPLETED')),
    http_status     INT,
    response_body   JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at      TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
    PRIMARY KEY (tenant_id, idempotency_key)
);

-- 1. Atomic claim (returns 1 row only to the FIRST request!)
INSERT INTO idempotency_keys (tenant_id, idempotency_key, request_hash, status)
VALUES ($tenant_id, $key, $sha256_body, 'IN_PROGRESS')
ON CONFLICT (tenant_id, idempotency_key) DO NOTHING
RETURNING idempotency_key;

-- If 0 rows returned -> SELECT existing row:
--   - existing.request_hash != $sha256_body -> return 422 Unprocessable Entity (key reused with different body!)
--   - existing.status == 'IN_PROGRESS'      -> return 409 Conflict (retry shortly)
--   - existing.status == 'COMPLETED'        -> replay existing.http_status + existing.response_body

-- 2. Charge + store result atomically in ONE transaction:
BEGIN;
INSERT INTO payments (id, tenant_id, amount_cents) VALUES ($pay_id, $tenant_id, 4900);
UPDATE idempotency_keys
SET status = 'COMPLETED', http_status = 201, response_body = $json_resp
WHERE tenant_id = $tenant_id AND idempotency_key = $key;
COMMIT;`,
    solutionExplanation:
      "Idempotency keys make unsafe `POST` endpoints safely retryable over unreliable networks—just like Stripe's API. Scoping keys by `tenant_id`, checking `request_hash`, reserving with `ON CONFLICT DO NOTHING`, and saving the cached response inside the same commit transaction guarantees at-most-once side effects.",
    expectedOutput:
      "Concurrent/delayed retries return the exact original 201 JSON response; zero double charges.",
  },

  "saga-transactional-outbox": {
    title: "Eliminate Dual-Writes with Transactional Outbox + Saga",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Your `OrderService` runs `db.save(order)` and then `kafka.publish(OrderCreated)`. Last Tuesday Kafka blinked after the DB commit—1,400 paid orders never shipped! Fix the dual-write using the **Transactional Outbox** pattern (captured by Debezium CDC or polling relay) and outline Saga compensation.",
    language: "sql",
    starterCode: `-- BROKEN APP FLOW (DUAL-WRITE!):
-- BEGIN; INSERT INTO orders ...; COMMIT;
-- kafka.send("order-events", event);  <-- if pod crashes here, event is LOST forever!

-- TODO: Create outbox_events table + atomic INSERT with orders + Saga compensation note`,
    tasks: [
      "Create `outbox_events` (`id UUID`, `aggregate_type`, `aggregate_id`, `event_type`, `payload JSONB`, `created_at`, `published_at`).",
      "Insert both `orders` and `outbox_events` inside the **same single `BEGIN ... COMMIT` transaction**.",
      "Note how **Debezium CDC** tails Postgres WAL (or relay marks `published_at`) to publish at-least-once to Kafka—and list the **Saga compensating action** if downstream Payment fails.",
    ],
    hints: [
      "You only ever write to **one** transactional system (Postgres). Event publishing becomes strictly derived from committed DB state!",
      "Because relays can redeliver after a crash, downstream Saga participants MUST be idempotent on `outbox_events.id`.",
    ],
    checks: [
      {
        label: "Creates outbox_events table with aggregate_id and JSONB payload",
        pattern: "CREATE\\s+TABLE\\s+outbox_events[\\s\\S]*aggregate_id[\\s\\S]*JSONB",
      },
      {
        label: "Inserts order and outbox event atomically inside one BEGIN..COMMIT",
        pattern: "BEGIN;[\\s\\S]*INSERT\\s+INTO\\s+orders[\\s\\S]*INSERT\\s+INTO\\s+outbox_events[\\s\\S]*COMMIT;",
      },
      {
        label: "Uses Debezium CDC / polling relay for Kafka publishing",
        pattern: "(Debezium|CDC|WAL|relay)[\\s\\S]*Kafka",
      },
      {
        label: "Defines Saga compensating transaction on downstream failure",
        pattern: "compensat[\\s\\S]*(cancel|refund|release)",
      },
    ],
    solutionCode: `CREATE TABLE outbox_events (
    id              UUID PRIMARY KEY,
    aggregate_type  TEXT NOT NULL,          -- e.g. 'Order'
    aggregate_id    TEXT NOT NULL,          -- Kafka partition key!
    event_type      TEXT NOT NULL,          -- e.g. 'OrderCreated'
    payload         JSONB NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    published_at    TIMESTAMPTZ             -- NULL if using polling relay; unneeded w/ Debezium
);

-- Single atomic local ACID transaction (zero dual-write race!)
BEGIN;
INSERT INTO orders (id, user_id, status, total_cents)
VALUES ($order_id, $user_id, 'PENDING_PAYMENT', 4900);

INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload)
VALUES (
    $event_id, 'Order', $order_id::text, 'OrderCreated',
    jsonb_build_object('orderId', $order_id, 'userId', $user_id, 'totalCents', 4900)
);
COMMIT;

-- Relay: Debezium CDC tails Postgres WAL -> publishes to Kafka keyed by aggregate_id (at-least-once).
-- Saga Choreography / Orchestration compensation:
--   If PaymentFailed arrives -> OrderService marks order CANCELLED & emits ReleaseInventory command
--   (compensating action instead of impossible cross-service 2PC rollback). Consumers dedup on event_id.`,
    solutionExplanation:
      "Dual-writing a DB and Kafka guarantees eventual divergence because there is no atomic transaction across them. The Transactional Outbox folds the event insert into the DB's local ACID commit; Debezium CDC streams the WAL reliably to Kafka; Saga compensating actions undo earlier local steps when a later microservice step fails.",
    expectedOutput:
      "Either both Order and OrderCreated commit together or neither exists—zero orphaned orders.",
  },

  "dlq-exponential-backoff": {
    title: "Stop Poison-Pill Retry Loops with Backoff, Jitter & DLQ",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "One malformed JSON message in Kafka crashed your consumer 10,000 times/minute, stalling the entire partition behind it! Refactor `process_with_retry` to distinguish permanent poison pills from transient errors, retry with **capped exponential backoff + jitter**, and route failures to a Dead Letter Queue (`DLQ`) with diagnostic metadata.",
    language: "python",
    starterCode: `def process_with_retry(msg: dict, handler, dlq):
    # BUG: infinite tight retry loop blocks whole partition on poison pill!
    while True:
        try:
            return handler(msg)
        except Exception:
            continue`,
    tasks: [
      "Send permanent exceptions (`ValueError`, `KeyError` / schema errors) **straight to `dlq.send(...)`** without wasting retries!",
      "Retry transient errors up to `max_attempts` using **capped exponential backoff + full jitter** (`random.uniform(0, min(cap, base * 2 ** attempt))`).",
      "After exhausting retries, publish the failed message to `dlq` with diagnostic metadata (`error`, `attempts`, `original_topic`, `timestamp`) so operators can inspect and replay safely.",
    ],
    hints: [
      "Full jitter spreads synchronized retries across time so a recovering downstream service isn't flattened by a retry wave.",
      "Never silently swallow a failed message—always alert on `dlq_depth > 0` and include the original payload + headers for one-click replay.",
    ],
    checks: [
      {
        label: "Routes permanent ValueError/poison pills straight to DLQ",
        pattern: "(ValueError[\\s\\S]*PERMANENT_ERRORS[\\s\\S]*dlq\\.send|except\\s*\\([^)]*ValueError[^)]*\\)[\\s\\S]*dlq\\.send)",
      },
      {
        label: "Computes capped exponential backoff (2 ** attempt) with jitter",
        pattern: "min\\s*\\([\\s\\S]*2\\s*\\*\\*[\\s\\S]*random\\.uniform",
      },
      {
        label: "Caps retry count and publishes exhausted msg with metadata to DLQ",
        pattern: "max_attempts[\\s\\S]*dlq\\.send[\\s\\S]*\"attempts\"",
      },
    ],
    solutionCode: `import random
import time

PERMANENT_ERRORS = (ValueError, KeyError, TypeError)

def process_with_retry(
    msg: dict,
    handler,
    dlq,
    max_attempts: int = 4,
    base_s: float = 0.5,
    cap_s: float = 10.0,
) -> bool:
    for attempt in range(1, max_attempts + 1):
        try:
            handler(msg)
            return True
        except PERMANENT_ERRORS as exc:
            # Poison pill: never retry malformed payloads -> straight to DLQ
            dlq.send(
                payload=msg,
                metadata={"error": str(exc), "attempts": attempt, "reason": "permanent"},
            )
            return False
        except Exception as exc:
            if attempt == max_attempts:
                dlq.send(
                    payload=msg,
                    metadata={"error": str(exc), "attempts": attempt, "reason": "exhausted"},
                )
                return False
            # Capped exponential backoff with full jitter prevents thundering-herd retry storms
            ceiling = min(cap_s, base_s * (2 ** (attempt - 1)))
            time.sleep(random.uniform(0.0, ceiling))
    return False`,
    solutionExplanation:
      "Blind infinite retries turn a single bad payload into a partition-wide outage. Separating permanent errors (fast DLQ) from transient errors (capped backoff + full jitter -> DLQ on exhaustion) keeps lag healthy while preserving every failed event for root-cause inspection and replay.",
    expectedOutput:
      "Malformed JSON moves to DLQ on attempt 1 in <1 ms; transient 503s back off smoothly up to 10s.",
  },

  "distributed-tracing-kafka": {
    title: "Propagate W3C traceparent Across Async Kafka Boundaries",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Jaeger/Tempo traces work great across REST calls, but break in half every time a request hits Kafka—making async latency debugging blind! Implement OpenTelemetry W3C `traceparent` injection on the Kafka producer headers and extraction on the Kafka consumer to stitch producer and consumer spans together.",
    language: "java",
    starterCode: `public class KafkaTraceBridge {
    public void sendWithTrace(Producer<String, String> producer, String topic, String key, String val) {
        ProducerRecord<String, String> record = new ProducerRecord<>(topic, key, val);
        // BUG: trace context is NOT injected into record headers!
        producer.send(record);
    }

    public void consumeWithTrace(ConsumerRecord<String, String> record, Runnable handler) {
        // BUG: starts disconnected root trace instead of linking parent Kafka header!
        handler.run();
    }
}`,
    tasks: [
      "Use `GlobalOpenTelemetry.getPropagators().getTextMapPropagator().inject(Context.current(), record.headers(), setter)` inside `sendWithTrace` to write W3C `traceparent` as UTF-8 header bytes.",
      "Extract parent `Context` in `consumeWithTrace` via `TextMapGetter<Headers>` reading `headers.lastHeader(key)`.",
      "Start a child `SpanKind.CONSUMER` span with `.setParent(parentCtx)` inside `try (Scope s = span.makeCurrent())` and always `span.end()` in `finally`.",
    ],
    hints: [
      "Kafka headers store `byte[]`, so encode/decode values with `StandardCharsets.UTF_8`.",
      "Remember to clear existing header or handle `null` from `lastHeader(key)` cleanly in your `TextMapGetter`!",
    ],
    checks: [
      {
        label: "Injects trace context into Kafka ProducerRecord headers",
        pattern: "getTextMapPropagator\\(\\)\\s*\\.inject\\s*\\([\\s\\S]*record\\.headers\\(\\)",
      },
      {
        label: "Extracts parent context from ConsumerRecord headers",
        pattern: "getTextMapPropagator\\(\\)\\s*\\.extract\\s*\\([\\s\\S]*record\\.headers\\(\\)",
      },
      {
        label: "Links child CONSUMER span using setParent and UTF-8 bytes",
        pattern: "(?=[\\s\\S]*setParent)(?=[\\s\\S]*SpanKind\\.CONSUMER)(?=[\\s\\S]*UTF_8)",
      },
      {
        label: "Ends span cleanly in finally block",
        pattern: "finally[\\s\\S]*span\\.end\\(\\)",
      },
    ],
    solutionCode: `public class KafkaTraceBridge {
    private static final TextMapSetter<Headers> SETTER =
        (headers, key, val) -> headers.add(key, val.getBytes(StandardCharsets.UTF_8));

    private static final TextMapGetter<Headers> GETTER = new TextMapGetter<>() {
        @Override public Iterable<String> keys(Headers h) {
            List<String> out = new ArrayList<>();
            h.forEach(hdr -> out.add(hdr.key()));
            return out;
        }
        @Override public String get(Headers h, String key) {
            Header hdr = h.lastHeader(key);
            return hdr == null ? null : new String(hdr.value(), StandardCharsets.UTF_8);
        }
    };

    public void sendWithTrace(Producer<String, String> producer, String topic, String key, String val) {
        ProducerRecord<String, String> record = new ProducerRecord<>(topic, key, val);
        GlobalOpenTelemetry.getPropagators().getTextMapPropagator()
            .inject(Context.current(), record.headers(), SETTER); // writes W3C traceparent
        producer.send(record);
    }

    public void consumeWithTrace(ConsumerRecord<String, String> record, Tracer tracer, Runnable handler) {
        Context parent = GlobalOpenTelemetry.getPropagators().getTextMapPropagator()
            .extract(Context.current(), record.headers(), GETTER);
        Span span = tracer.spanBuilder(record.topic() + " process")
            .setParent(parent)
            .setSpanKind(SpanKind.CONSUMER)
            .startSpan();
        try (Scope scope = span.makeCurrent()) {
            handler.run();
        } catch (Throwable t) {
            span.recordException(t);
            throw t;
        } finally {
            span.end();
        }
    }
}`,
    solutionExplanation:
      "HTTP tracing auto-propagates `traceparent` headers, but async Kafka decouples sender and receiver threads. Injecting W3C trace headers on publish and extracting them on consume creates one unbroken end-to-end waterfall—exposing queue dwell time separately from handler execution time.",
    expectedOutput:
      "Single trace ID spans API Gateway -> OrderService -> Kafka produce -> Consumer -> DB write.",
  },

  "cap-theorem": {
    title: "Decide CP vs AP Under a Cross-Region Network Partition",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "The submarine fiber link between `us-east-1` (3 nodes) and `eu-west-1` (2 nodes) snaps (`P` is happening RIGHT NOW!). A junior engineer proposes 'Let's pick CA so nothing fails and data stays consistent.' Correct them and specify exact `CP` vs `AP` runtime behavior for 3 services.",
    language: "text",
    starterCode: `=== PARTITION INCIDENT (US-EAST: 3 nodes | EU-WEST: 2 nodes) ===
Junior proposal: "Let's configure the distributed DB as CA."  # BUG: impossible!

Service decisions during partition:
1. Double-entry bank balance transfers -> TBD (what happens in EU-WEST?)
2. E-commerce shopping cart add-item -> TBD (what happens after heal?)
3. ZooKeeper/etcd leader lock service -> TBD`,
    tasks: [
      "Explicitly refute `CA` for multi-node distributed systems (partitions `P` are unavoidable physics, so you only choose **CP** vs **AP** *during* a partition).",
      "Assign **CP** to bank transfers and etcd/ZooKeeper: EU-WEST minority (2/5 nodes) rejects writes with `503` (no split-brain) while US-EAST majority (3/5) keeps committing.",
      "Assign **AP** to the shopping cart: both regions accept writes locally and merge conflicts after the partition heals (union/CRDT/LWW—never losing a customer's item silently!).",
    ],
    hints: [
      "CAP only forces a choice *when a partition occurs*! When healthy, even CP systems stay available.",
      "Never say 'CA database across regions' in an interview—only a single-node non-replicated DB avoids partitions.",
    ],
    checks: [
      {
        label: "Refutes CA choice for distributed systems (must pick CP or AP)",
        pattern: "cannot\\s+pick\\s+CA|CA\\s+is\\s+impossible|partitions\\s+are\\s+inevitable",
      },
      {
        label: "Configures bank transfers & etcd as CP rejecting minority writes (503)",
        pattern: "CP[\\s\\S]*(minority|2/5)[\\s\\S]*(reject|503|block)",
      },
      {
        label: "Configures shopping cart as AP with post-heal conflict merge",
        pattern: "AP[\\s\\S]*(merge|reconcil|CRDT|union)",
      },
    ],
    solutionCode: `=== PARTITION INCIDENT RESPONSE ===
Why CA is impossible: Networks drop packets and sever links. Because P (partition tolerance) is mandatory in any distributed system, your real runtime choice during P is strictly CP vs AP.

1. Double-entry bank balance transfers -> CP
   - US-EAST (3/5 quorum majority) continues accepting writes safely.
   - EU-WEST (2/5 minority) rejects writes with 503 Service Unavailable (may serve labeled stale reads if business allows) -> zero double-spend / split-brain.

2. E-commerce shopping cart -> AP
   - Both US-EAST and EU-WEST stay available and accept add-to-cart writes locally.
   - When the link heals, merge conflicting carts (OR-Set CRDT / union of items, deduping by user+sku) so shoppers never hit checkout errors.

3. ZooKeeper / etcd distributed lock -> CP
   - Strict quorum (3/5) ensures at most ONE leader exists across the entire cluster; EU-WEST pauses lock grants until healed.`,
    solutionExplanation:
      "The #1 CAP interview trap is claiming a distributed system is 'CA'. Partitions happen in real clouds; the actual design decision is whether the minority side *stops taking writes* to protect invariants (CP: money, locks, unique seats) or *keeps taking writes* and reconciles later (AP: carts, DNS, social feeds).",
    expectedOutput:
      "Zero double-spends on CP services; 100% cart write availability on AP service with clean heal merge.",
  },

  "pacelc-theorem": {
    title: "Classify 5 Real Databases Under the PACELC Theorem",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "CAP only tells you what happens during a rare outage (`P`). PACELC finishes the sentence: *if Partition -> A vs C; **Else** (normal operation!) -> **Latency (L)** vs **Consistency (C)**.* Classify 5 widely asked production databases accurately.",
    language: "json",
    starterCode: `{
  "dynamodb_default_vs_strong": { "class": "TBD", "why": "" },
  "cassandra_quorum_vs_one": { "class": "TBD", "why": "" },
  "google_spanner": { "class": "TBD", "why": "" },
  "cockroachdb": { "class": "TBD", "why": "" },
  "mongodb_default": { "class": "TBD", "why": "" }
}`,
    tasks: [
      "Classify `PA/EL` systems (DynamoDB default eventual, Cassandra `ONE`) vs `PC/EC` systems (Google Spanner, CockroachDB, MongoDB `majority`).",
      "Show how tunable quorum DBs (DynamoDB, Cassandra) let you slide between `PA/EL` and `PC/EC` per query!",
      "Explain the **Else (normal-operation) Latency vs Consistency** cost (e.g., cross-region quorum RTT vs local replica read).",
    ],
    hints: [
      "Notation: `PA/EL` = Availability on partition, Latency normally. `PC/EC` = Consistency on partition, Consistency normally.",
      "Spanner and CockroachDB pay cross-region commit RTT normally to guarantee strict serializable consistency (`PC/EC`).",
    ],
    checks: [
      {
        label: "Classifies DynamoDB / Cassandra default as PA/EL (and tunable to PC/EC)",
        pattern: "PA/EL[\\s\\S]*(PC/EC|tunable|quorum)",
      },
      {
        label: "Classifies Google Spanner as PC/EC",
        pattern: "\"google_spanner\"[\\s\\S]*\"PC/EC\"",
      },
      {
        label: "Classifies CockroachDB as PC/EC",
        pattern: "\"cockroachdb\"[\\s\\S]*\"PC/EC\"",
      },
      {
        label: "Explains normal-operation latency vs consistency RTT cost",
        pattern: "(RTT|round-trip|latency)[\\s\\S]*(replica|quorum|leader)",
      },
    ],
    solutionCode: `{
  "dynamodb_default_vs_strong": {
    "class": "PA/EL (default) | PC/EC (ConsistentRead=true)",
    "why": "Default reads hit any replica with low latency; strongly consistent reads route to the leader, paying extra RTT and failing on leader partition."
  },
  "cassandra_quorum_vs_one": {
    "class": "PA/EL (CL=ONE) | PC/EC (W+R>N QUORUM)",
    "why": "Leaderless design prioritizes availability & speed at CL=ONE; QUORUM pays multi-node round-trip latency for strong overlap."
  },
  "google_spanner": {
    "class": "PC/EC",
    "why": "Uses Paxos + TrueTime commit-wait; always pays latency overhead (2*epsilon + consensus RTT) to preserve external consistency even with no partition."
  },
  "cockroachdb": {
    "class": "PC/EC",
    "why": "Raft consensus groups refuse minority writes during P and wait for majority quorum RTT on every commit normally."
  },
  "mongodb_default": {
    "class": "PC/EC (with w=majority, readConcern=majority)",
    "why": "Single primary per shard refuses writes without majority; reading from secondaries trades toward EL (stale read, lower latency)."
  }
}`,
    solutionExplanation:
      "You spend 99.9% of your life in the **E (Else)** branch of PACELC—no network partition! Knowing whether a database pays extra cross-AZ/cross-region RTT on normal requests (PC/EC) or serves fast possibly-stale local reads (PA/EL) drives real p99 latency budgets.",
    expectedOutput:
      "Accurate PACELC classification across both partition behavior and steady-state latency cost.",
  },

  "consistency-models": {
    title: "Match 4 Distributed Scenarios to the Weakest Safe Consistency Model",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Using linearizability everywhere kills global latency, while eventual consistency everywhere causes absurd UX bugs (a reply appearing before the parent comment!). Match 4 workloads to the **weakest** model that keeps them correct: Linearizable, Sequential, Causal, or Eventual.",
    language: "text",
    starterCode: `1. Global distributed mutex / leader election lease -> TBD
2. Threaded comment reply appearing strictly after parent post -> TBD
3. Social media celebrity follower count badge -> TBD
4. Total-ordered global event log identical across observers (no wall-clock requirement) -> TBD`,
    tasks: [
      "Assign **Linearizability** (strongest: real-time recency guarantee) to Leader Election / Lock Lease.",
      "Assign **Causal Consistency** (preserves happens-before edges without global consensus!) to Threaded Comment Replies.",
      "Assign **Eventual Consistency** to Follower Count and **Sequential Consistency** to the identical total-ordered log.",
    ],
    hints: [
      "Remember the classic hierarchy from strongest to weakest: `Linearizable > Sequential > Causal > Eventual`.",
      "Causal consistency is the strongest model achievable *with* high availability under network partitions!",
    ],
    checks: [
      {
        label: "Maps lock/leader lease to Linearizability",
        pattern: "leader\\s+election[\\s\\S]*Linearizab",
      },
      {
        label: "Maps parent->reply ordering to Causal consistency",
        pattern: "reply[\\s\\S]*Causal",
      },
      {
        label: "Maps follower badge to Eventual consistency",
        pattern: "follower[\\s\\S]*Eventual",
      },
      {
        label: "Maps identical total-ordered log without wall-clock tie to Sequential",
        pattern: "total-ordered[\\s\\S]*Sequential",
      },
    ],
    solutionCode: `Hierarchy (strongest -> weakest): Linearizable > Sequential > Causal > Eventual

1. Global leader election / distributed lock -> Linearizability
   Why: Once lease expires/transfers in real time, ALL subsequent reads MUST immediately see the new owner (no stale dual-leaders).

2. Threaded comment reply after parent post -> Causal Consistency
   Why: Preserves happens-before relationships (reply never shows before parent!) while allowing unrelated comments to replicate concurrently at low latency.

3. Social media follower count badge -> Eventual Consistency
   Why: Users tolerate 1,240,112 vs 1,240,118 briefly; zero coordination unlocks massive global write throughput.

4. Total-ordered log identical to all observers -> Sequential Consistency
   Why: Every replica observes operations in the exact same global order, without paying real-time wall-clock synchronization cost.`,
    solutionExplanation:
      "Always choose the *weakest* consistency model that satisfies your business invariant—every step up the ladder costs coordination latency and partition availability. Causal consistency is a secret weapon for feeds and chat threads because it prevents absurd out-of-order replies without global Paxos/Raft.",
    expectedOutput:
      "No stale dual-leaders, no orphaned replies, and maximal throughput on counters.",
  },

  "consensus-raft": {
    title: "Trace Raft Split-Brain Election & Term Step-Down",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "A 5-node Raft cluster (`N1` leader at `term=4`) splits into `{N1, N2}` (isolated!) and `{N3, N4, N5}`. Trace what happens when a client writes `SET x=99` to `N1`, when `N3` triggers an election, and when the network heals.",
    language: "text",
    starterCode: `=== RAFT CLUSTER (N=5, Quorum=3) ===
Before split: N1 is Leader (term=4), all committed x=10.
Partition: Side A = {N1, N2} | Side B = {N3, N4, N5}
Client sends SET x=99 to old leader N1.
Meanwhile N3 election timeout fires.

# TODO: trace quorum check, new term, log safety, and heal step-down`,
    tasks: [
      "Explain why `SET x=99` written to `N1` **cannot commit** (only 2/5 acks < quorum `3`).",
      "Trace `N3` incrementing to `term=5`, requesting votes (`RequestVote`), winning `3/5` quorum in Side B, and committing new entries (only logs at least as up-to-date get voted for!).",
      "Trace partition heal: `N1` receives `AppendEntries` with higher `term=5`, immediately **steps down to Follower**, and rolls back its uncommitted `x=99` entry to match Side B's committed log.",
    ],
    hints: [
      "Majority quorum for `N=5` is `floor(5/2) + 1 = 3`. Two disjoint subsets can never both hold 3 nodes!",
      "Raft's Election Restriction prevents a candidate with a stale log from winning—only candidates with higher `(lastLogTerm, lastLogIndex)` collect votes.",
    ],
    checks: [
      {
        label: "Blocks commit on minority side A (2 < quorum 3)",
        pattern: "2(/5)?[\\s\\S]*quorum\\s*=*\\s*3[\\s\\S]*(cannot|never|uncommitted)|2(/5)?[\\s\\S]*(cannot|never|uncommitted)[\\s\\S]*quorum\\s*=*\\s*3",
      },
      {
        label: "Advances N3 to term 5 and wins RequestVote majority",
        pattern: "term\\s*=\\s*5[\\s\\S]*RequestVote",
      },
      {
        label: "Old leader N1 steps down to Follower on higher term upon heal",
        pattern: "N1[\\s\\S]*step(s)?\\s*down[\\s\\S]*Follower",
      },
      {
        label: "Truncates/rolls back uncommitted x=99 to restore log matching",
        pattern: "(discard|roll(s)?\\s*back|truncat|overwrite)[\\s\\S]*99",
      },
    ],
    solutionCode: `=== RAFT SPLIT-BRAIN TRACE (N=5, Quorum = floor(5/2) + 1 = 3) ===
1. Write on Minority Side A {N1, N2}:
   - N1 appends SET x=99 locally (term=4) and replicates to N2.
   - Only 2/5 acks received (< quorum 3) -> x=99 remains UNCOMMITTED; client times out/waits.

2. Election on Majority Side B {N3, N4, N5}:
   - N3 misses heartbeats, increments term=5, transitions to Candidate, sends RequestVote(term=5, lastLogIndex, lastLogTerm).
   - N4 & N5 verify N3's log is at least as up-to-date and grant votes -> N3 wins 3/5 majority, becomes Leader (term=5).
   - Side B safely accepts and commits new writes (e.g., SET x=42) with 3/5 acks.

3. Partition Heal:
   - N3 sends AppendEntries(term=5) heartbeats to N1 and N2.
   - N1 sees higher term (5 > 4) -> immediately steps down to Follower!
   - Log Matching check discards N1/N2's uncommitted term=4 entry (x=99) and overwrites with N3's committed term=5 log (x=42).
   Result: Zero split-brain commits; all 5 nodes converge identically.`,
    solutionExplanation:
      "Raft guarantees *at most one leader per term* and *never loses committed entries* by coupling majority intersection (`3 + 3 > 5`) with monotonically increasing `term` numbers and the log-up-to-date voting restriction.",
    expectedOutput:
      "Old leader N1 fails to commit x=99, steps down on term=5 heal, and converges to committed x=42.",
  },

  "leader-election": {
    title: "Design Herd-Free etcd/ZooKeeper Lease Leader Election",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Your 30-pod cron scheduler runs active-passive using a DB row updated every second. When the leader freezes for 2s, two pods run billing jobs simultaneously, and on crash all 30 pods hammer etcd every 100ms in a **herd effect**! Design a clean lease-based etcd/ZooKeeper leader election spec.",
    language: "yaml",
    starterCode: `leader_election:
  backend: raw_sql_row  # BUG: no atomic lease expiry or watch notification!
  poll_interval_ms: 100 # BUG: herd effect from 30 polling standbys!
  lease_ttl_s: 5
  heartbeat_interval_s: 5  # BUG: heartbeat == TTL causes spurious failovers!`,
    tasks: [
      "Switch backend to `etcd` (lease + atomic txn) or `ZooKeeper` (ephemeral sequential znode).",
      "Set `heartbeat_interval_s` strictly less than `lease_ttl_s / 3` (e.g., `lease_ttl_s: 15`, `heartbeat_interval_s: 4`) so 2 dropped packets never trigger fake failovers.",
      "Replace polling with **watch-based sequential failover** (each standby watches only its predecessor, avoiding the herd effect) and pass the lease `revision` / **fencing token** to downstream writes.",
    ],
    hints: [
      "ZooKeeper's ephemeral sequential znodes (`election/n_0001`, `n_0002`...): node `k` watches ONLY `k-1`—eliminating thundering-herd wakeups!",
      "Always explicitly `revoke` the lease on `SIGTERM` graceful shutdown so failover happens in milliseconds instead of waiting full TTL.",
    ],
    checks: [
      {
        label: "Uses etcd lease or ZooKeeper ephemeral sequential node",
        pattern: "(etcd|ZooKeeper)[\\s\\S]*(lease|ephemeral)",
      },
      {
        label: "Keeps heartbeat_interval <= lease_ttl / 3",
        pattern: "lease_ttl_s:\\s*(1\\d|[2-9]\\d)[\\s\\S]*heartbeat_interval_s:\\s*[1-5]\\b",
      },
      {
        label: "Replaces aggressive polling with watch-based predecessor failover",
        pattern: "watch[\\s\\S]*(predecessor|k-1|herd)",
      },
      {
        label: "Revokes lease on SIGTERM and attaches fencing token",
        pattern: "(SIGTERM|revoke)[\\s\\S]*fencing",
      },
    ],
    solutionCode: `leader_election:
  backend: etcd  # Or ZooKeeper ephemeral sequential znodes
  key: "/schedulers/billing/leader"
  lease_ttl_s: 15
  heartbeat_interval_s: 4   # Keepalive < TTL / 3 survives transient GC/packet blips
  acquisition:
    type: atomic_compare_and_put
    condition: "create_revision == 0"
  standby_strategy:
    mode: watch_predecessor  # Watch only previous sequential node (n_k -> n_{k-1}) to kill herd effect
  graceful_shutdown:
    on_sigterm: "Revoke lease immediately for sub-100ms handoff"
  safety:
    fencing_token: "Attach etcd ModRevision / zxid to every billing DB write so a paused ex-leader is rejected"`,
    solutionExplanation:
      "Home-grown DB polling locks create herd storms and fail badly under GC pauses. etcd leases / ZooKeeper ephemeral sequential nodes couple leader liveness to consensus heartbeats, wake only the next successor via watches, and naturally emit monotonic revisions (`ModRevision`/`zxid`) that double as fencing tokens.",
    expectedOutput:
      "Sub-100ms graceful failover, zero thundering herd, and zero dual-leader billing runs.",
  },

  "quorum-reads-writes": {
    title: "Validate Dynamo-Style Quorum Consistency (W + R > N)",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An engineer set `N=3, W=1, R=2` thinking '1+2=3 looks big enough!'—and immediately served stale reads from the 2 non-updated replicas! Implement `evaluate_quorum(n, w, r)` verifying strict read-write overlap (`W + R > N`), write-write overlap (`W > N/2`), fault tolerance, and sloppy quorum caveats.",
    language: "python",
    starterCode: `def evaluate_quorum(n: int, w: int, r: int) -> dict:
    # TODO: check valid bounds (1 <= w, r <= n)
    # TODO: compute strong_overlap (w + r > n) and write_quorum (w > n / 2)
    # TODO: compute write_fault_tolerance = n - w and read_fault_tolerance = n - r
    return {}`,
    tasks: [
      "Validate `1 <= w <= n` and `1 <= r <= n` (raise `ValueError` otherwise).",
      "Compute `strong_overlap = (w + r) > n` (guarantees at least 1 replica in the read set holds the latest write) and `write_overlap = w > (n / 2)`.",
      "Compute `write_fault_tolerance = n - w`, `read_fault_tolerance = n - r`, and return a tuning hint (`read-heavy`, `write-heavy`, or `stale-risk`).",
    ],
    hints: [
      "With `N=3, W=2, R=2`: `2+2=4 > 3` (strong overlap!), tolerates 1 dead node for both reads and writes.",
      "Caveat: even with `W+R>N`, **sloppy quorum** + hinted handoff or concurrent unsynced writes can return temporary staleness—mention read repair / anti-entropy Merkle trees!",
    ],
    checks: [
      {
        label: "Validates W and R bounds against N",
        pattern: "raise\\s+ValueError",
      },
      {
        label: "Checks strict quorum intersection (w + r) > n",
        pattern: "\\(?\\s*w\\s*\\+\\s*r\\s*\\)?\\s*>\\s*n",
      },
      {
        label: "Computes write/read fault tolerance (n - w, n - r)",
        pattern: "n\\s*-\\s*w[\\s\\S]*n\\s*-\\s*r",
      },
      {
        label: "Flags sloppy quorum / read-repair caveat",
        pattern: "(sloppy\\s+quorum|read\\s+repair|Merkle)",
      },
    ],
    solutionCode: `def evaluate_quorum(n: int, w: int, r: int) -> dict:
    if n < 1 or not (1 <= w <= n) or not (1 <= r <= n):
        raise ValueError("Require n >= 1 and 1 <= w, r <= n")

    strong_overlap = (w + r) > n
    write_overlap = w > (n / 2)
    write_fault_tolerance = n - w
    read_fault_tolerance = n - r

    if not strong_overlap:
        profile = "stale-risk (eventual only)"
    elif r < w:
        profile = "read-heavy (e.g., W=N, R=1)"
    elif w < r:
        profile = "write-heavy (e.g., W=1, R=N)"
    else:
        profile = "balanced quorum"

    return {
        "n": n, "w": w, "r": r,
        "strong_overlap": strong_overlap,
        "write_overlap": write_overlap,
        "write_fault_tolerance": write_fault_tolerance,
        "read_fault_tolerance": read_fault_tolerance,
        "profile": profile,
        "note": "Sloppy quorum (hinted handoff) weakens strict W+R>N; pair with read repair + Merkle tree anti-entropy.",
    }`,
    solutionExplanation:
      "By the Pigeonhole Principle, `W + R > N` forces the written replica subset and read replica subset to share at least one node—letting the coordinator pick the newest version. Tuning `(W=1, R=N)` favors fast writes; `(W=N, R=1)` favors fast reads (at the cost of write availability if 1 replica drops).",
    expectedOutput:
      "evaluate_quorum(3,1,2) -> strong_overlap: False ('stale-risk'); (3,2,2) -> True ('balanced quorum').",
    runLocally: "python3 -c 'print((2+2)>3, (1+2)>3)'",
  },

  "lamport-vector-clocks": {
    title: "Detect Concurrent Write Conflicts Using Vector Clocks",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Scalar **Lamport timestamps** tell you *if A happened before B, L(A) < L(B)*—but NOT the reverse! Two concurrent offline cart edits look ordered arbitrarily. Implement a **Vector Clock** class that tracks per-node counters and accurately detects `BEFORE`, `AFTER`, and `CONCURRENT` conflicts.",
    language: "python",
    starterCode: `class VectorClock:
    def __init__(self, node_id: str, clock: dict[str, int] | None = None):
        self.node_id = node_id
        self.clock = dict(clock or {})

    def tick(self) -> dict[str, int]:
        # TODO: increment self.node_id entry
        return dict(self.clock)

    def receive(self, incoming: dict[str, int]) -> dict[str, int]:
        # TODO: element-wise max merge with incoming, then increment self.node_id
        return dict(self.clock)

    @staticmethod
    def compare(a: dict[str, int], b: dict[str, int]) -> str:
        # TODO: return "EQUAL", "BEFORE", "AFTER", or "CONCURRENT"
        return "CONCURRENT"`,
    tasks: [
      "Implement `tick()` incrementing `self.clock[self.node_id]` by 1.",
      "Implement `receive(incoming)` performing element-wise `max(self.clock.get(k, 0), incoming.get(k, 0))` for every node key, then calling `tick()`.",
      "Implement `compare(a, b)` comparing across `set(a) | set(b)` and returning `" + '"EQUAL"' + "`, `" + '"BEFORE"' + "` (`a <= b` and strictly `<` somewhere), `" + '"AFTER"' + "`, or `" + '"CONCURRENT"' + "` (both have a strictly larger component!).",
    ],
    hints: [
      "Track two booleans: `a_lt_b` (exists `k` where `a[k] < b[k]`) and `a_gt_b` (exists `k` where `a[k] > b[k]`).",
      "If both `a_lt_b` and `a_gt_b` are True -> `CONCURRENT` conflict (surface siblings for merge, never silently clobber with wall-clock LWW!).",
    ],
    checks: [
      {
        label: "Increments local node counter in tick()",
        pattern: "self\\.clock\\[self\\.node_id\\]\\s*=\\s*self\\.clock\\.get\\(self\\.node_id,\\s*0\\)\\s*\\+\\s*1",
      },
      {
        label: "Merges element-wise max in receive() before ticking",
        pattern: "max\\s*\\([\\s\\S]*?incoming\\.get[\\s\\S]*self\\.tick\\(\\)",
      },
      {
        label: "Detects EQUAL, BEFORE, AFTER, and CONCURRENT accurately",
        pattern: "(?=[\\s\\S]*\"BEFORE\")(?=[\\s\\S]*\"AFTER\")(?=[\\s\\S]*\"CONCURRENT\")",
      },
    ],
    solutionCode: `class VectorClock:
    def __init__(self, node_id: str, clock: dict[str, int] | None = None):
        self.node_id = node_id
        self.clock = dict(clock or {})

    def tick(self) -> dict[str, int]:
        self.clock[self.node_id] = self.clock.get(self.node_id, 0) + 1
        return dict(self.clock)

    def receive(self, incoming: dict[str, int]) -> dict[str, int]:
        for k in set(self.clock) | set(incoming):
            self.clock[k] = max(self.clock.get(k, 0), incoming.get(k, 0))
        return self.tick()

    @staticmethod
    def compare(a: dict[str, int], b: dict[str, int]) -> str:
        a_lt_b = False
        a_gt_b = False
        for k in set(a) | set(b):
            va, vb = a.get(k, 0), b.get(k, 0)
            if va < vb:
                a_lt_b = True
            elif va > vb:
                a_gt_b = True
        if a_lt_b and a_gt_b:
            return "CONCURRENT"
        if a_lt_b:
            return "BEFORE"
        if a_gt_b:
            return "AFTER"
        return "EQUAL"`,
    solutionExplanation:
      "Wall clocks drift across servers (`NTP` jumps backward!), and Lamport scalar timestamps can't distinguish causal ordering from concurrent edits. Vector clocks capture exact causality (`A -> B` iff `V(A) < V(B)`), exposing true concurrent siblings (like Dynamo shopping carts) without risking silent last-write-wins data loss.",
    expectedOutput:
      "compare({'A':2,'B':1}, {'A':1,'B':2}) -> 'CONCURRENT'; compare({'A':1,'B':1}, {'A':2,'B':1}) -> 'BEFORE'.",
    runLocally: "python3 -c 'print(\"VectorClock ready\")'",
  },

  "google-spanner-truetime": {
    title: "Trace Spanner TrueTime Commit-Wait for External Consistency",
    mode: "architecture-drill",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Your global DB tries to order transactions using plain NTP `System.currentTimeMillis()`. With 50 ms clock skew between Tokyo and Virginia, Transaction T2 (started *after* T1 committed!) gets an *earlier* timestamp and violates serial order! Explain how Google Spanner's **TrueTime** fixes this via `[earliest, latest]` intervals and **Commit-Wait**.",
    language: "text",
    starterCode: `=== NTP BUG ===
T1 commits in Virginia at real time 100.005s (NTP clock says 100.050s)
T2 starts  in Tokyo    at real time 100.010s (NTP clock says 100.001s)
Result: T2 timestamp < T1 timestamp -> HISTORY INVERTED!

# TODO: Explain TT.now(), uncertainty bound epsilon, Commit-Wait rule, and hardware backing`,
    tasks: [
      "Define `TT.now()` returning an uncertainty **interval** `[earliest, latest]` guaranteed to contain true real time (`epsilon` = half-width, ~1–7 ms using GPS + atomic clocks).",
      "Trace Spanner's **Commit-Wait**: pick commit timestamp `s = TT.now().latest`, hold locks, and **wait until `TT.after(s)`** is true (`TT.now().earliest > s`, roughly `2 * epsilon`) before releasing locks or replying to the client!",
      "Prove why any subsequent transaction `T2` starting after `T1` returns is guaranteed `s2 > s1` (**External Consistency**), plus explain the latency tradeoff and why lock-free consistent snapshot reads work without blocking.",
    ],
    hints: [
      "If T1 waits until true real time has strictly passed `s1` (`TT.after(s1)`), then T2's `TT.now().latest` is strictly `> s1`!",
      "Cost: every write pays ~2ε (~2–14 ms) commit-wait latency—in exchange for globally serializable reads with zero coordination!",
    ],
    checks: [
      {
        label: "Defines TT.now() bounded interval [earliest, latest] with GPS/atomic clocks",
        pattern: "(?=[\\s\\S]*TT\\.now\\(\\))(?=[\\s\\S]*\\[earliest,\\s*latest\\])(?=[\\s\\S]*(GPS|atomic))",
      },
      {
        label: "Explains Commit-Wait choosing s = latest and waiting until TT.after(s)",
        pattern: "TT\\.after\\s*\\([\\s\\S]*(2\\s*\\*\\s*epsilon|2ε|wait)",
      },
      {
        label: "Proves external consistency guarantee (s2 > s1) and snapshot read benefit",
        pattern: "(External Consistency|strict serializab)[\\s\\S]*snapshot\\s+read",
      },
    ],
    solutionCode: `=== GOOGLE SPANNER TRUETIME & COMMIT-WAIT ===
1. Bounded Clock Uncertainty (GPS + Atomic Clocks in every DC):
   - TT.now() does NOT return a single timestamp; it returns [earliest, latest] where real_time is guaranteed inside the interval (uncertainty half-width epsilon ~= 1-7 ms).

2. Commit-Wait Rule (for write transaction T1):
   - Coordinator picks commit timestamp s1 = TT.now().latest (guaranteed >= real start time).
   - Holds locks and WAITS until TT.after(s1) is true (meaning TT.now().earliest > s1, roughly 2 * epsilon wait).
   - Only AFTER true real time has strictly passed s1 does Spanner release locks & return COMMIT OK to the client.

3. Proof of External Consistency (Strict Serializability):
   - If T2 starts anywhere in the world AFTER T1 returns, T2's true start time > s1.
   - Therefore T2 picks s2 = TT.now().latest >= T2_real_start > s1 -> strictly s2 > s1!

4. Payoff & Tradeoff:
   - Tradeoff: writes pay ~2*epsilon latency (~7 ms avg) plus Paxos consensus RTT (if clock drift widens, commits wait longer!).
   - Payoff: globally consistent lock-free snapshot reads at any past timestamp across continents.`,
    solutionExplanation:
      "Plain NTP hides clock error behind a lying scalar number. TrueTime turns clock uncertainty into a first-class mathematical bound `[earliest, latest]` backed by atomic/GPS hardware—and Commit-Wait simply sleeps out the tiny uncertainty window before acknowledging commit, unlocking global lock-free linearizable reads.",
    expectedOutput:
      "T2 always receives timestamp s2 > s1 globally; read-only queries read consistent snapshots without locks.",
  },

  "split-brain-fencing-tokens": {
    title: "Defeat GC-Pause Split-Brain with Monotonic Fencing Tokens",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Client A acquires a distributed lock (`lease=10s`), hits a **15-second JVM Stop-the-World GC pause** before writing, and wakes up thinking it still owns the lock! Meanwhile Client B legitimately acquired the lock and committed `$500`. Client A blindly overwrites it! Enforce a **fencing token** directly in storage.",
    language: "sql",
    starterCode: `-- Storage service blindly trusts client's claim of holding a lock!
UPDATE shared_configs
SET payload = $payload
WHERE id = $config_id;
-- BUG: paused ex-leader (token=33) overwrites active leader (token=34)!`,
    tasks: [
      "Add a `last_fencing_token BIGINT NOT NULL DEFAULT 0` column to `shared_configs`.",
      "Update the storage write SQL to check `AND last_fencing_token < $incoming_token` (or `<=` only for idempotent retries of same token—prefer strictly `<`!) and set `last_fencing_token = $incoming_token` atomically.",
      "Add a comment explaining why **the lock service alone cannot stop split-brain** (only the storage resource checking the token can!) and mention **STONITH** for hardware/VM isolation.",
    ],
    hints: [
      "Even if Client A checks `if (stillHoldingLock()) write()`, a GC pause can hit *between* the `if` and the `write()`!",
      "Lock leases issue monotonically increasing integers (`33`, `34`, `35`... via etcd revision / ZooKeeper zxid / Redis `INCR`).",
    ],
    checks: [
      {
        label: "Tracks monotonic last_fencing_token column in storage",
        pattern: "last_fencing_token\\s+BIGINT",
      },
      {
        label: "Guards UPDATE atomically with last_fencing_token < $incoming_token",
        pattern: "SET[\\s\\S]*last_fencing_token\\s*=\\s*\\$[\\s\\S]*WHERE[\\s\\S]*last_fencing_token\\s*<\\s*\\$",
      },
      {
        label: "Explains why lock-side check fails and mentions STONITH",
        pattern: "(storage|DB)[\\s\\S]*STONITH",
      },
    ],
    solutionCode: `ALTER TABLE shared_configs
ADD COLUMN last_fencing_token BIGINT NOT NULL DEFAULT 0;

-- Storage enforces monotonic fencing atomically:
-- Client B writes with token=34 -> succeeds (0 < 34, sets last_fencing_token=34).
-- Paused Client A wakes up and sends stale token=33 -> 0 rows affected (REJECTED!).
UPDATE shared_configs
SET payload = $payload,
    last_fencing_token = $incoming_token
WHERE id = $config_id
  AND last_fencing_token < $incoming_token;

-- Why this beats checking lock expiry in the client:
-- A GC pause or network delay can strike *between* checking the lease and the packet hitting the DB.
-- Only the storage server checking the monotonic fencing token can prevent stale overwrites.
-- (For bare-metal/active-passive DBs without fencing APIs, use STONITH: "Shoot The Other Node In The Head"
--  via hypervisor/IPMI power-off before promoting the standby.)`,
    solutionExplanation:
      "Martin Kleppmann's classic distributed systems lesson: leases expire on wall time, but network delays and GC pauses can freeze a sender *after* it passed every local check. A monotonically increasing fencing token verified inside the storage layer itself turns a race condition into a harmless 0-row rejected update.",
    expectedOutput:
      "Stale Client A (token=33) updates 0 rows and raises FencingException; Client B's write (token=34) stays intact.",
  },

  "distributed-locks": {
    title: "Fix Unsafe Redis Lock & Compare Redlock vs ZooKeeper/etcd",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Your Redis distributed lock calls `SETNX` and `EXPIRE` in two separate commands (crash between them deadlocks forever!) and releases with a blind `redis.delete(key)` (Client A whose lease expired accidentally deletes Client B's lock!). Fix it atomically using `SET NX PX` + Lua compare-and-delete, and note Redlock's caveat.",
    language: "python",
    starterCode: `class BrokenRedisLock:
    def __init__(self, redis, key: str):
        self.redis = redis
        self.key = key

    def acquire(self) -> bool:
        # BUG 1: non-atomic SETNX + EXPIRE can deadlock forever on crash!
        if self.redis.setnx(self.key, "1"):
            self.redis.expire(self.key, 10)
            return True
        return False

    def release(self) -> None:
        # BUG 2: blind delete drops another owner's newly acquired lock!
        self.redis.delete(self.key)`,
    tasks: [
      "Generate a unique per-owner random `token` (`uuid.uuid4()`) and acquire atomically with `redis.set(self.key, token, nx=True, px=ttl_ms)`.",
      "Release strictly via an atomic **Lua script** checking `redis.call('get', KEYS[1]) == ARGV[1]` before `redis.call('del', KEYS[1])`.",
      "Add a 2-line architectural note explaining **when ZooKeeper/etcd beats Redis Redlock** (when you need true correctness + monotonic fencing tokens instead of best-effort efficiency locks).",
    ],
    hints: [
      "Without a unique owner token, a slow worker waking up after `ttl_ms` destroys the next worker's lock!",
      "Redis executes Lua scripts atomically on its single event loop—preventing any GET-then-DEL race between two workers.",
    ],
    checks: [
      {
        label: "Acquires atomically with SET NX PX and unique owner token",
        pattern: "redis\\.set\\s*\\([^)]*nx\\s*=\\s*True[^)]*px\\s*=",
      },
      {
        label: "Removes non-atomic setnx + expire calls",
        forbidPattern: "setnx\\s*\\(",
      },
      {
        label: "Releases via atomic Lua compare-and-delete script",
        pattern: "redis\\.call\\(\\s*[\"']get[\"']\\s*,\\s*KEYS\\[1\\]\\s*\\)\\s*==\\s*ARGV\\[1\\][\\s\\S]*del",
      },
      {
        label: "Contrasts Redlock best-effort vs ZooKeeper/etcd fencing correctness",
        pattern: "(Redlock|ZooKeeper|etcd)[\\s\\S]*fencing",
      },
    ],
    solutionCode: `import uuid

UNLOCK_LUA = """
if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
else
    return 0
end
"""

class SafeRedisLock:
    def __init__(self, redis, key: str, ttl_ms: int = 10_000):
        self.redis = redis
        self.key = key
        self.ttl_ms = ttl_ms
        self._unlock = redis.register_script(UNLOCK_LUA)

    def acquire(self) -> str | None:
        token = str(uuid.uuid4())
        # Single atomic command: set only if absent + millisecond TTL
        ok = self.redis.set(self.key, token, nx=True, px=self.ttl_ms)
        return token if ok else None

    def release(self, token: str) -> bool:
        # Atomic compare-and-delete: never drop another worker's lock!
        return bool(self._unlock(keys=[self.key], args=[token]))

# Architecture guidance:
# - Redis / Redlock: great for *efficiency* locks (avoiding duplicate cron/cache rebuild work).
#   Weak for strict correctness: async failover/clock jumps & no monotonic fencing tokens.
# - ZooKeeper / etcd / Postgres advisory lock + row version: use for *correctness* locks
#   requiring consensus leases + monotonic fencing tokens (zxid / ModRevision).`,
    solutionExplanation:
      "Every interview expects both pieces: (1) atomic `SET key token NX PX ttl_ms` + Lua compare-and-delete to eliminate deadlock and foreign-unlock bugs, AND (2) the senior judgment separating efficiency locks (Redis) from strict correctness locks (etcd/ZooKeeper + fencing token).",
    expectedOutput:
      "Expired Client A returns 0 on release without touching Client B's active lock.",
  },

  "unique-id-generation": {
    title: "Implement a 64-Bit Twitter Snowflake ID Generator",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 14,
    scenario:
      "Random UUIDv4 primary keys fragment PostgreSQL B-tree indexes (random page splits -> massive IO!) and waste 128 bits. Implement a thread-safe 64-bit **Snowflake ID** generator (`41` timestamp bits, `10` worker/DC bits, `12` sequence bits) with clock-rollback protection and compare against UUIDv7.",
    language: "python",
    starterCode: `import threading
import time

CUSTOM_EPOCH_MS = 1704067200000  # 2024-01-01T00:00:00Z

class SnowflakeGenerator:
    def __init__(self, worker_id: int):
        # TODO: validate 0 <= worker_id < 1024 (10 bits)
        self.worker_id = worker_id
        self.sequence = 0
        self.last_ts_ms = -1
        self._lock = threading.Lock()

    def next_id(self) -> int:
        # TODO: pack (ts - epoch) << 22 | worker_id << 12 | sequence
        # Handle same-ms rollover (wait next ms) & clock moved backwards!
        return 0`,
    tasks: [
      "Validate `0 <= worker_id < 1024` (10 bits: e.g., 5 DC bits + 5 worker bits = 1,024 nodes) and hold `self._lock` for thread safety.",
      "Handle **clock rollback** (`if now_ms < self.last_ts_ms: raise RuntimeError(...)`) and **sequence overflow** (`(self.sequence + 1) & 0xFFF == 0` -> spin/wait until `now_ms > self.last_ts_ms`).",
      "Bit-pack `((now_ms - CUSTOM_EPOCH_MS) << 22) | (self.worker_id << 12) | self.sequence` and add a 1-line comparison vs `UUIDv4` (random, 128-bit) and `UUIDv7` (time-ordered, 128-bit).",
    ],
    hints: [
      "Bit layout: 1 unused sign bit | 41 bits ms (~69 yrs!) | 10 bits worker (`<< 12`) | 12 bits sequence (`4096 IDs/ms/node`).",
      "Check `41 + 10 + 12 = 63` positive bits -> fits cleanly inside signed `BIGINT` in PostgreSQL/Java `long`!",
    ],
    checks: [
      {
        label: "Bit-shifts timestamp << 22 and worker_id << 12 with 12-bit mask",
        pattern: "(?=[\\s\\S]*<<\\s*22)(?=[\\s\\S]*<<\\s*12)(?=[\\s\\S]*(4095|0xFFF))",
      },
      {
        label: "Protects against NTP clock moving backwards",
        pattern: "now_ms\\s*<\\s*self\\.last_ts_ms[\\s\\S]*raise",
      },
      {
        label: "Validates 10-bit worker_id range and uses lock",
        pattern: "1024[\\s\\S]*with\\s+self\\._lock",
      },
      {
        label: "Notes UUIDv4 B-tree fragmentation vs time-ordered UUIDv7",
        pattern: "UUIDv4[\\s\\S]*UUIDv7",
      },
    ],
    solutionCode: `import threading
import time

CUSTOM_EPOCH_MS = 1704067200000  # 2024-01-01T00:00:00Z

class SnowflakeGenerator:
    def __init__(self, worker_id: int):
        if not (0 <= worker_id < 1024):  # 10 bits: 5 DC + 5 node
            raise ValueError("worker_id must be in 0..1023")
        self.worker_id = worker_id
        self.sequence = 0
        self.last_ts_ms = -1
        self._lock = threading.Lock()

    def _now_ms(self) -> int:
        return int(time.time() * 1000)

    def next_id(self) -> int:
        with self._lock:
            now_ms = self._now_ms()
            if now_ms < self.last_ts_ms:
                raise RuntimeError(f"Clock moved backwards by {self.last_ts_ms - now_ms}ms")
            if now_ms == self.last_ts_ms:
                self.sequence = (self.sequence + 1) & 0xFFF  # 4096 IDs/ms/node
                if self.sequence == 0:
                    while now_ms <= self.last_ts_ms:
                        now_ms = self._now_ms()
            else:
                self.sequence = 0
            self.last_ts_ms = now_ms
            return ((now_ms - CUSTOM_EPOCH_MS) << 22) | (self.worker_id << 12) | self.sequence

# Comparison:
# - UUIDv4: 128-bit random -> zero coordination, but shreds B-tree indexes & doubles RAM.
# - UUIDv7: 128-bit time-ordered -> great drop-in when 16 bytes OK and zero worker_id config desired.
# - Snowflake: 64-bit time-ordered BIGINT -> compact, ~4M IDs/sec/node, needs worker_id + NTP care.`,
    solutionExplanation:
      "Snowflake IDs give decentralized, roughly time-sorted, 64-bit `BIGINT` keys with zero DB round-trips—preventing B-tree page fragmentation while hitting 4,096 IDs/ms per node. Clock-rollback protection guarantees uniqueness if NTP steps back; for greenfield apps willing to spend 128 bits, `UUIDv7` removes the need to manage `worker_id` leases.",
    expectedOutput:
      "Strictly monotonic 64-bit integers within each node, zero collisions across 1,024 workers.",
    runLocally: "python3 -c 'import time; print(((int(time.time()*1000)-1704067200000)<<22)|(7<<12)|1)'",
  },

  "crdts-collaborative-editing": {
    title: "Implement a Conflict-Free PN-Counter CRDT",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "Two disconnected regions increment and decrement a shared counter (`likes` / `inventory delta`). Naive `last-write-wins` overwrites silently lose increments! Implement a state-based **PN-Counter (CvRDT)** whose `merge()` guarantees automatic conflict-free convergence regardless of message order or duplicates.",
    language: "python",
    starterCode: `class PNCounter:
    def __init__(self, node_id: str):
        self.node_id = node_id
        self.pos: dict[str, int] = {}
        self.neg: dict[str, int] = {}

    def increment(self, delta: int = 1) -> None:
        pass

    def decrement(self, delta: int = 1) -> None:
        pass

    def value(self) -> int:
        # TODO: sum(pos) - sum(neg)
        return 0

    def merge(self, other: "PNCounter") -> None:
        # TODO: element-wise max (join-semilattice) on BOTH pos and neg!
        pass`,
    tasks: [
      "Implement `increment(delta)` updating `self.pos[self.node_id]` and `decrement(delta)` updating `self.neg[self.node_id]` (reject negative `delta`!).",
      "Implement `value()` returning `sum(self.pos.values()) - sum(self.neg.values())`.",
      "Implement `merge(other)` using element-wise `max` over keys for both `pos` and `neg` — proving **ACI** (Associative, Commutative, Idempotent) convergence — and note **RGA/LSEQ/Yjs** for collaborative text editing.",
    ],
    hints: [
      "Never store a single mutable integer—separating grow-only `P` and `N` per-node maps ensures updates are strictly monotonic!",
      "Taking `max(self.pos.get(k, 0), other.pos.get(k, 0))` guarantees merging duplicate gossip packets changes nothing (idempotent!).",
    ],
    checks: [
      {
        label: "Separates monotonic per-node pos and neg maps",
        pattern: "self\\.pos\\[self\\.node_id\\][\\s\\S]*self\\.neg\\[self\\.node_id\\]",
      },
      {
        label: "Computes value() as sum(pos) - sum(neg)",
        pattern: "sum\\(self\\.pos\\.values\\(\\)\\)\\s*-\\s*sum\\(self\\.neg\\.values\\(\\)\\)",
      },
      {
        label: "Merges via element-wise max across both pos and neg",
        pattern: "max\\s*\\(\\s*self\\.pos\\.get[\\s\\S]*max\\s*\\(\\s*self\\.neg\\.get",
      },
      {
        label: "Mentions ACI properties and text CRDTs (Yjs/RGA/LSEQ/OT)",
        pattern: "(idempoten|commutat)[\\s\\S]*(Yjs|RGA|LSEQ|OT)",
      },
    ],
    solutionCode: `class PNCounter:
    def __init__(self, node_id: str):
        self.node_id = node_id
        self.pos: dict[str, int] = {}
        self.neg: dict[str, int] = {}

    def increment(self, delta: int = 1) -> None:
        if delta < 0:
            raise ValueError("delta must be >= 0")
        self.pos[self.node_id] = self.pos.get(self.node_id, 0) + delta

    def decrement(self, delta: int = 1) -> None:
        if delta < 0:
            raise ValueError("delta must be >= 0")
        self.neg[self.node_id] = self.neg.get(self.node_id, 0) + delta

    def value(self) -> int:
        return sum(self.pos.values()) - sum(self.neg.values())

    def merge(self, other: "PNCounter") -> None:
        # Join-semilattice: Associative, Commutative, Idempotent -> order/dup independent!
        for k in set(self.pos) | set(other.pos):
            self.pos[k] = max(self.pos.get(k, 0), other.pos.get(k, 0))
        for k in set(self.neg) | set(other.neg):
            self.neg[k] = max(self.neg.get(k, 0), other.neg.get(k, 0))

# Collaborative text editing note:
# Plain counters generalize to rich docs via sequence CRDTs (RGA, LSEQ, Yjs, Automerge)
# assigning unique fractional/Lamport positions per character (decentralized, offline-first),
# vs OT (Google Docs) which requires a central transformation server.`,
    solutionExplanation:
      "CRDTs achieve Strong Eventual Consistency with zero locks or consensus: any two replicas that have received the same set of updates—in *any* order, even duplicated—converge to the exact same state mathematically because `max()` is associative, commutative, and idempotent. For collaborative Google-Docs-style text, Yjs/RGA/Automerge eliminate the central OT server.",
    expectedOutput:
      "A (+5), B (+3, -2) -> after bidirectional or duplicate merge, both A.value() and B.value() equal 6.",
    runLocally: "python3 -c 'print(max(5,0)+max(0,3)-max(0,2))'",
  },
};
