import { SDVisualDiagram } from "@/types";

/**
 * Interactive SDConceptVisualizer diagrams for all 6 deep-dive HLD theory topics.
 * Matches existing sdRichVisuals spacing strictly to guarantee zero text overlap.
 */
export const hldDeepVisuals: Record<string, SDVisualDiagram[]> = {
  "hld-deep-outbox-saga": [
    {
      kind: "dual-topology",
      title: "Naive Dual-Write (Buggy) vs Transactional Outbox + Debezium CDC",
      subtitle: "Compare crash-prone two-step writes against one atomic local ACID commit",
      leftPanel: {
        label: "Naive Dual-Write",
        badge: "Drops Events",
        tone: "danger",
        nodes: [
          { id: "app", label: "Order Svc", sub: "2 separate calls", shape: "server", x: 64, y: 112 },
          { id: "db", label: "PostgreSQL", sub: "1. COMMIT ok", shape: "db", x: 200, y: 58 },
          { id: "kf", label: "Kafka Bus", sub: "2. Crash / timeout", shape: "queue", x: 200, y: 166 },
        ],
        edges: [
          { from: "app", to: "db", label: "Step 1 OK", tone: "success" },
          { from: "app", to: "kf", label: "Pod dies here!", dashed: true, tone: "danger" },
        ],
        caption: "Order exists in DB, but Kafka never receives OrderCreated — silent inconsistency.",
      },
      rightPanel: {
        label: "Transactional Outbox",
        badge: "Atomic + CDC",
        tone: "success",
        nodes: [
          { id: "app", label: "Order Svc", sub: "Single TX", shape: "server", x: 58, y: 112 },
          { id: "db", label: "Orders + Outbox", sub: "1 ACID Commit", shape: "db", x: 174, y: 112 },
          { id: "cdc", label: "Debezium CDC", sub: "Tails PG WAL", shape: "shield", x: 286, y: 62 },
          { id: "kf", label: "Kafka Topic", sub: "At-least-once", shape: "queue", x: 286, y: 166 },
        ],
        edges: [
          { from: "app", to: "db", label: "Both or None", tone: "success" },
          { from: "db", to: "cdc", label: "WAL Stream", tone: "accent" },
          { from: "cdc", to: "kf", label: "Reliable Pub", tone: "success" },
        ],
        caption: "Domain row + outbox event commit atomically; CDC guarantees Kafka delivery.",
      },
    },
    {
      kind: "sequence",
      title: "Orchestrated Saga Flow with Automatic Compensation Rollback",
      subtitle: "Press Play to trace normal steps and how failures trigger undo compensations",
      actors: ["Orchestrator", "Inventory", "Payment", "Notification"],
      messages: [
        { step: 1, from: 0, to: 1, label: "ReserveStock(ord_99)", note: "Local TX: status = HELD", tone: "accent" },
        { step: 2, from: 0, to: 2, label: "ChargeCard(idemKey)", note: "Fails: Card Declined!", tone: "danger" },
        { step: 3, from: 0, to: 1, label: "Compensate: ReleaseStock", note: "Undo reservation (no 2PC!)", tone: "warn", dashed: true },
        { step: 4, from: 0, to: 3, label: "SendOrderFailedEvent", note: "User notified cleanly", tone: "success", dashed: true },
      ],
    },
  ],

  "hld-deep-locking": [
    {
      kind: "dual-topology",
      title: "Optimistic Locking (CAS Retry) vs Pessimistic Locking (FOR UPDATE)",
      subtitle: "Choose based on contention intensity and whether external HTTP calls sit inside the flow",
      leftPanel: {
        label: "Optimistic (CAS)",
        badge: "No Wait Locks",
        tone: "accent",
        nodes: [
          { id: "g1", label: "Gate 1 & 2", sub: "Read v=7", shape: "client", x: 64, y: 112 },
          { id: "db", label: "WHERE v=7", sub: "1 row -> v=8", shape: "db", x: 196, y: 66 },
          { id: "rt", label: "0 Rows Hit", sub: "Retry next spot", shape: "server", x: 196, y: 162 },
        ],
        edges: [
          { from: "g1", to: "db", label: "Winner", tone: "success" },
          { from: "g1", to: "rt", label: "Stale v=7", dashed: true, tone: "warn" },
        ],
        caption: "Zero lock waits while thinking/calling APIs; ideal for low/medium contention.",
      },
      rightPanel: {
        label: "Pessimistic Lock",
        badge: "Row Mutex",
        tone: "warn",
        nodes: [
          { id: "t1", label: "TX 1 (Holds)", sub: "FOR UPDATE", shape: "server", x: 68, y: 66 },
          { id: "t2", label: "TX 2 (Waits)", sub: "or SKIP LOCKED", shape: "server", x: 68, y: 162 },
          { id: "row", label: "Locked Row", sub: "Until COMMIT", shape: "db", x: 244, y: 112 },
        ],
        edges: [
          { from: "t1", to: "row", label: "Exclusive", tone: "success" },
          { from: "t2", to: "row", label: "Blocked", dashed: true, tone: "danger" },
        ],
        caption: "Guarantees zero wasted retries; NEVER hold across slow payment HTTP calls.",
      },
    },
    {
      kind: "sequence",
      title: "Two Concurrent Parking Gates Racing for Spot F2-C14",
      subtitle: "Exact optimistic version check prevents double-booking in PostgreSQL",
      actors: ["Gate North", "Gate South", "PostgreSQL"],
      messages: [
        { step: 1, from: 0, to: 2, label: "SELECT F2-C14", note: "FREE, version = 7", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "SELECT F2-C14", note: "Also sees version = 7!", tone: "warn" },
        { step: 3, from: 0, to: 2, label: "UPDATE v=8 WHERE v=7", note: "1 row updated — WINNER", tone: "success" },
        { step: 4, from: 1, to: 2, label: "UPDATE v=8 WHERE v=7", note: "0 rows — Retry next spot", tone: "danger", dashed: true },
      ],
    },
  ],

  "hld-deep-api-design": [
    {
      kind: "sequence",
      title: "Safe API Request Lifecycle: Auth, Throttle, Idempotency & Cursor Read",
      subtitle: "How an API boundary protects internal databases and mobile retries",
      actors: ["Mobile App", "API Gateway", "Order Service", "PostgreSQL"],
      messages: [
        { step: 1, from: 0, to: 1, label: "POST /v1/tickets", note: "JWT + Idempotency-Key", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Auth & Rate Check OK", note: "Else 401 / 429 fast", tone: "success" },
        { step: 3, from: 2, to: 3, label: "Check Key + Commit", note: "409 conflict / 422 rule", tone: "warn" },
        { step: 4, from: 2, to: 0, label: "201 Created / Receipt", note: "Safe on 4G retry!", tone: "success", dashed: true },
      ],
    },
  ],

  "hld-deep-double-entry": [
    {
      kind: "dual-topology",
      title: "Single Mutable Balance vs Double-Entry Ledger + 64 Hot Sub-Buckets",
      subtitle: "Why fintech never uses UPDATE balance = balance + x directly",
      leftPanel: {
        label: "Mutable Balance",
        badge: "Unsafe at Scale",
        tone: "danger",
        nodes: [
          { id: "c", label: "5,000 TPS", sub: "Buyers paying", shape: "client", x: 64, y: 112 },
          { id: "r", label: "1 Merchant Row", sub: "FLOAT balance", shape: "db", x: 222, y: 112 },
        ],
        edges: [
          { from: "c", to: "r", label: "Lock storm + drift", tone: "danger" },
        ],
        caption: "Row-lock bottleneck, rounding bugs, and zero audit history on discrepancies.",
      },
      rightPanel: {
        label: "Double-Entry + Buckets",
        badge: "Zero-Sum ACID",
        tone: "success",
        nodes: [
          { id: "tx", label: "Transfer TX", sub: "BIGINT cents", shape: "server", x: 60, y: 112 },
          { id: "j", label: "Journal Rows", sub: "DEBIT + CREDIT = 0", shape: "db", x: 184, y: 60 },
          { id: "b", label: "64 Sub-Buckets", sub: "merchant#00..63", shape: "cache", x: 184, y: 164 },
        ],
        edges: [
          { from: "tx", to: "j", label: "Append only", tone: "success" },
          { from: "tx", to: "b", label: "64x less lock", tone: "accent" },
        ],
        caption: "Immutable audit trail + nightly SUM(CREDIT)==SUM(DEBIT) invariant.",
      },
    },
  ],

  "hld-deep-waiting-room": [
    {
      kind: "sequence",
      title: "Flash Spike Admission Funnel (200K Crowd → 2K Safe DB Writes/s)",
      subtitle: "How signed waiting-room tokens keep PostgreSQL calm during ticket drops",
      actors: ["200K Fans", "Bot / Waiting Room", "Redis Lua Lock", "Ticket DB"],
      messages: [
        { step: 1, from: 0, to: 1, label: "POST /queue/join", note: "Turnstile + ZSET FIFO", tone: "accent" },
        { step: 2, from: 1, to: 0, label: "X-Admission-Token", note: "Release steady 2K/s", tone: "success", dashed: true },
        { step: 3, from: 0, to: 2, label: "POST /holds (token)", note: "Atomic multi-bucket Lua", tone: "warn" },
        { step: 4, from: 2, to: 3, label: "Winner Commits Only", note: "Zero DB lock stampede!", tone: "success" },
      ],
    },
  ],

  "hld-deep-advanced-sql-indexes": [
    {
      kind: "dual-topology",
      title: "Full B-Tree + App Race Checks vs Partial, GiST & Bitmask Primitives",
      subtitle: "Move booking invariants directly into PostgreSQL storage structures",
      leftPanel: {
        label: "Naive Approach",
        badge: "Bloated + Racy",
        tone: "warn",
        nodes: [
          { id: "q", label: "App COUNT(*)", sub: "TOCTOU race", shape: "server", x: 64, y: 112 },
          { id: "i", label: "100M Row Index", sub: "99% old PAID", shape: "db", x: 222, y: 112 },
        ],
        edges: [
          { from: "q", to: "i", label: "Slow + overlaps", tone: "danger" },
        ],
        caption: "Wastes GBs of RAM indexing closed history and lets racing inserts overlap.",
      },
      rightPanel: {
        label: "PG Primitives",
        badge: "Fast + Atomic",
        tone: "success",
        nodes: [
          { id: "p", label: "Partial Index", sub: "WHERE ACTIVE", shape: "db", x: 68, y: 66 },
          { id: "g", label: "GiST EXCLUDE", sub: "No range overlap", shape: "shield", x: 68, y: 162 },
          { id: "m", label: "BIGINT Mask", sub: "(mask & req) = 0", shape: "cache", x: 244, y: 112 },
        ],
        edges: [
          { from: "p", to: "m", label: "100x smaller", tone: "success" },
          { from: "g", to: "m", label: "1 atomic check", tone: "accent" },
        ],
        caption: "RAM-resident hot indexes + storage-level overlap & route-leg correctness.",
      },
    },
  ],
};
