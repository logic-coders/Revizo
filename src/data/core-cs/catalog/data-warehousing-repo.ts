import { CoreCSTopic } from "@/types/core-cs";

export const DATA_WAREHOUSING_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: ETL / ELT PIPELINE ENGINEERING (4 concepts)
  // ============================================================================
  {
    id: "dwh-t-etl",
    title: "1. ETL / ELT Pipeline Engineering",
    moduleId: "dwh-mod-etl",
    moduleTitle: "Module 1 · ETL / ELT Pipeline Engineering",
    summary:
      "End-to-end data ingestion pipelines powering enterprise and regulatory data warehouses: full vs incremental extraction and CDC, data quality cleaning and quarantine, transformations with SCD Types 0–6, and idempotent ETL vs cloud ELT loading.",
    concepts: [
      // ------------------------------------------------------------------------
      // 1. DATA EXTRACTION
      // ------------------------------------------------------------------------
      {
        id: "dwh-extraction",
        title: "Data Extraction",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "ETL / ELT Pipeline Engineering",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "ETL", "CDC", "Data Extraction"],
        definition:
          "**Data extraction** is the first stage of an ETL/ELT pipeline that reads relevant data from heterogeneous operational source systems (OLTP databases, APIs, flat files, legacy mainframes) and copies it into an isolated **staging area** without disrupting live transactions or altering source business logic.",
        whyItExists:
          "Analytical queries cannot run directly against production trading, clearing, or broker-KYC databases because wide aggregations create row/table locks, spike CPU and disk I/O, and slow down order execution. Worse, real enterprises store data across incompatible formats (Oracle/PostgreSQL, COBOL EBCDIC dumps, FIX/REST APIs, CSV drops). Extraction captures only the needed slice reliably, tracks what changed since the last run, and decouples source systems from downstream analytics.",
        howItWorks:
          "1. **Extraction Scope — Full vs Incremental**:\n   - **Full (Initial) Extraction** reads the entire source dataset regardless of change status. It is simple and guarantees completeness (catching hard deletes), making it ideal for initial historical loads and small lookup tables (e.g., 5,000 ISIN security masters), but prohibitive for multi-terabyte trade ledgers.\n   - **Incremental (Delta) Extraction** pulls only rows inserted, updated, or deleted since the previous **high-watermark** (`last_extracted_ts` or log offset), cutting network bandwidth and OLTP read load by 90–99%.\n\n2. **Logical vs Physical Extraction**:\n   - **Logical Extraction** queries source data using structured access methods (SQL `SELECT`, REST API pagination, cursors). Subtypes: *Full Logical* and *Incremental Logical*.\n   - **Physical Extraction** copies underlying storage structures directly—either **Online** (reading active database redo/WAL transaction logs or live filesystem snapshots while the DB serves traffic) or **Offline** (reading cold backups, exported flat files, or replica dumps transferred over SFTP/object storage).\n\n3. **Change Data Capture (CDC) Mechanisms**:\n   - **Timestamp / Watermark Polling**: Queries `WHERE updated_at >= :wm_start AND updated_at < :wm_end`. Simple, zero DB internals needed, *but misses hard deletes* and collapses multiple rapid updates into one final snapshot.\n   - **Database Triggers**: `AFTER INSERT/UPDATE/DELETE` triggers append change rows to an audit table. Captures hard deletes and every intermediate flip, *but adds synchronous write overhead* inside the OLTP transaction.\n   - **Log-Based CDC (Preferred in Production)**: Reads the DBMS write-ahead log (PostgreSQL WAL, MySQL Binlog, Oracle Redo Log) asynchronously via tools such as Debezium into Kafka/Kinesis. Captures inserts, updates, *hard deletes*, and every intermediate state with **near-zero OLTP lock contention** and millisecond-to-second latency.\n   - **Snapshot Diffing / Checksum Hashing**: Compares today's full export against yesterday's snapshot using sorted keys or row hashes (`SHA-256`). Useful only when sources lack logs, timestamps, or trigger rights (e.g., third-party CSV feeds), at the cost of extra I/O and storage.\n\n4. **Staging Area (Landing Zone)**: Extracted raw data lands verbatim in a transient or persistent staging layer (often the Bronze layer in a Lakehouse). It stores batch metadata (`batch_id`, `source_system`, `ingested_at`), supports pipeline restarts without re-querying overloaded OLTP systems, and avoids performing heavy joins inside source DBs.\n\n5. **Delivery Cadence & Load Protection**:\n   - **Batch** (hourly/EOD windows) suits clearing reports and daily NAV reconciliation; **Micro-batch** (1–5 min) suits intraday broker risk; **Streaming** (sub-second CDC events) suits real-time surveillance alerts.\n   - Operational safeguards include querying **read replicas**, using **MVCC snapshot isolation** (so long reads never block writers), applying API rate-limit backoff, and adding a **commit-lag safety buffer** (e.g., extracting up to `NOW() − 2 minutes`) so late-committing transactions with earlier timestamps are not skipped.\n\n6. **Handling Heterogeneous Sources**:\n   - Financial pipelines ingest relational tables (JDBC/ODBC), mainframe EBCDIC fixed-width files (converted to UTF-8), JSON/XML regulatory filings (flattened/parsed), and external vendor SFTP feeds (verified with `.manifest` checksums and row-count control files before extraction marks a batch complete).",
        keyDetails: [
          "**Timestamp CDC Blind Spot**: Polling `updated_at` **misses physical `DELETE`s** and skips intermediate transitions (`PENDING → HALTED → ACTIVE`). Use soft-delete flags (`is_deleted = true`) or switch to log-based CDC if deletions matter for audit/regulatory accuracy.",
          "**Half-Open Watermark Interval**: Always filter `[last_watermark, batch_end)` (inclusive start or tracked ID tie-breaker, exclusive end) with UTC timestamps and a short lag buffer to eliminate boundary duplicates and missed uncommitted commits.",
          "**Log-Based CDC Advantage**: Reading WAL/Redo logs happens *outside* the transaction commit path, so OLTP write latency stays virtually unaffected while delivering exact commit-order change events including before/after images.",
          "**Trigger Overhead Trap**: Synchronous DB triggers double write I/O per OLTP transaction and can block order placement if the audit table fills up or locks.",
          "**Never Join Across Live OLTP Sources**: Extract each source independently to staging, then join inside the DW/ETL engine. Distributed live joins degrade multiple production systems simultaneously.",
          "**Staging Restartability Rule**: Perform minimal formatting during extraction; persist raw payloads long enough to replay cleaning/transformation failures without hitting production sources a second time.",
          "**Delete Visibility & Retention**: Log-based CDC pipelines must snapshot before log segments expire/rotate; if a connector stays offline longer than the WAL retention window, a fresh full snapshot is required."
        ],
        workedExample: {
          title: "Sizing Daily Extraction: Full Dump vs Log-Based CDC for Equity Trades",
          scenario:
            "Illustrative capital-market warehouse scenario: A brokerage clearing ledger holds 50,000,000 historical trade rows (average row size = 500 bytes). Each trading day generates 1,000,000 new trades plus 200,000 trade amendments/cancellations (1.2M change events/day). Log-based CDC adds 200 bytes of envelope metadata (`op`, `ts_ms`, `before/after` pointers) per event.\n\nStep 1 — Full Nightly Extraction:\n  50,000,000 rows × 500 B = 25,000,000,000 B ≈ 25.0 GB/night (decimal GB)\n  Over 30 days = 30 × 25.0 GB = 750.0 GB transferred (plus heavy full-table scan load).\n\nStep 2 — Incremental Timestamp Extraction:\n  1,200,000 rows × 500 B = 600,000,000 B = 0.60 GB/night (600 MB/night)\n  30 days = 18.0 GB transferred — **97.6% reduction**, BUT hard-deleted test/cancelled trades go undetected!\n\nStep 3 — Log-Based CDC Extraction:\n  1,200,000 events × (500 + 200) B = 840,000,000 B = 0.84 GB/night (840 MB/night)\n  30 days = 25.2 GB transferred — **96.6% reduction** vs full extraction, while capturing *every* insert, update, intermediate state, and hard delete!",
          expectedOutcome:
            "Log-based CDC cuts monthly extracted volume from 750 GB to 25.2 GB (96.6% savings) relative to full dumps while preserving full delete/audit fidelity and avoiding OLTP table scans."
        },
        visual: {
          title: "Heterogeneous Source Extraction & CDC Staging Architecture",
          caption:
            "Multiple extraction strategies safely decouple live market/KYC systems from downstream analytical transformation.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "src",
                title: "Heterogeneous Sources",
                subtitle: "OLTP · APIs · Files",
                items: [
                  "Trade RDBMS (WAL/Redo Log)",
                  "Broker KYC DB (Read Replica)",
                  "Clearing CSV / SFTP Drops",
                  "Legacy Mainframe (EBCDIC)"
                ],
                tone: "warn"
              },
              {
                id: "ext",
                title: "Extraction & CDC Layer",
                subtitle: "Batch · Micro-Batch · Stream",
                items: [
                  "Log-based CDC (Debezium)",
                  "Watermark SQL [t1, t2)",
                  "Full Snapshot + Checksum",
                  "API Cursor + Rate Backoff"
                ],
                tone: "accent"
              },
              {
                id: "stg",
                title: "Staging Area (Landing)",
                subtitle: "Immutable Raw Zone",
                items: [
                  "Append-only raw tables",
                  "Envelope: batch_id, op, ts",
                  "Decouples OLTP from DW",
                  "Supports replay & audit"
                ],
                tone: "success"
              },
              {
                id: "next",
                title: "Downstream ETL / ELT",
                subtitle: "Isolated Analytics Compute",
                items: [
                  "Data Cleaning & DQ checks",
                  "Key lookup & SCD logic",
                  "Warehouse / Mart load"
                ],
                tone: "neutral"
              }
            ],
            links: [
              { from: "src", to: "ext", label: "Non-blocking reads" },
              { from: "ext", to: "stg", label: "Raw delta events" },
              { from: "stg", to: "next", label: "Verified batch" }
            ]
          },
          components: [
            {
              label: "Heterogeneous Sources",
              desc: "Operational systems optimized for fast writes (OLTP) plus batch partner files with mismatched schemas and encodings."
            },
            {
              label: "Extraction & CDC Layer",
              desc: "Selects full, watermark, or log-based capture based on delete visibility, latency SLA, and source DB privileges."
            },
            {
              label: "Staging Area (Landing)",
              desc: "Raw, schema-faithful buffer ensuring failed cleaning/transforms never force re-extraction from live production."
            },
            {
              label: "Downstream ETL / ELT",
              desc: "Consumes complete, checksummed staging batches on isolated analytical compute."
            }
          ],
          walkthroughSteps: [
            "Trade RDBMS emits WAL records continuously; a log-based CDC connector streams change envelopes without locking active order rows.",
            "Broker KYC DB is polled incrementally from a read replica using UTC half-open intervals [last_wm, batch_end).",
            "External clearing CSV dumps are checksum-verified via manifest files and loaded verbatim into staging tables.",
            "Once all sources land in staging with matching control totals, downstream cleaning runs safely offline from OLTP."
          ]
        },
        extraVisuals: [
          {
            title: "Extraction Cadence vs Latency & OLTP Load Timeline",
            caption:
              "Comparing continuous log-based CDC, hourly watermark polling, and nightly full dumps over a 24-hour trading window.",
            spec: {
              kind: "gantt-timeline",
              axisLabel: "24-Hour Trading & Settlement Cycle (00:00 → 24:00 IST)",
              rows: [
                {
                  lane: "Full Dump",
                  segments: [
                    { label: "Idle", startPct: 0, widthPct: 75, tone: "dim" },
                    { label: "Heavy Scan (25 GB)", startPct: 75, widthPct: 18, tone: "error" },
                    { label: "Idle", startPct: 93, widthPct: 7, tone: "dim" }
                  ]
                },
                {
                  lane: "Watermark (Hr)",
                  segments: [
                    { label: "Off-peak", startPct: 0, widthPct: 35, tone: "dim" },
                    { label: "Poll", startPct: 35, widthPct: 4, tone: "warn" },
                    { label: "Gap", startPct: 39, widthPct: 8, tone: "dim" },
                    { label: "Poll", startPct: 47, widthPct: 4, tone: "warn" },
                    { label: "Gap", startPct: 51, widthPct: 8, tone: "dim" },
                    { label: "Poll", startPct: 59, widthPct: 4, tone: "warn" },
                    { label: "Close", startPct: 63, widthPct: 37, tone: "dim" }
                  ]
                },
                {
                  lane: "Log-Based CDC",
                  segments: [
                    { label: "Continuous WAL Stream (Low Overhead, Secs Latency)", startPct: 0, widthPct: 100, tone: "success" }
                  ]
                }
              ]
            },
            components: [
              { label: "Full Dump", desc: "High nightly I/O spike confined to an off-peak batch window; high data staleness (up to 24 hrs)." },
              { label: "Watermark Polling", desc: "Periodic smaller bursts during market hours; moderate latency, misses physical deletes." },
              { label: "Log-Based CDC", desc: "Smooth, continuous, near-zero-lock streaming directly from transaction logs." }
            ],
            walkthroughSteps: [
              "Full dumps cannot run during market hours (09:15–15:30 IST) without threatening execution latency.",
              "Hourly watermark polling lowers per-run volume but creates periodic query spikes and blind spots for deletes.",
              "Log-based CDC spreads ingestion evenly across 24 hours, feeding both intraday surveillance and EOD marts."
            ]
          }
        ],
        comparisonTable: {
          title: "Comparison of Change Data Capture (CDC) Techniques",
          headers: ["Technique", "OLTP Load Impact", "Hard Deletes?", "All Intermediate Edits?", "Latency", "Best Fit Scenario"],
          rows: [
            ["Full Snapshot Extract", "Very High (full scan)", "Yes (by diff)", "No", "High (daily)", "Initial load; tiny lookup tables"],
            ["Timestamp / Watermark", "Low–Medium (index scan)", "No (misses hard deletes)", "No (latest only)", "Medium (min–hr)", "Append-heavy tables with soft deletes"],
            ["Trigger-Based CDC", "High (sync write per DML)", "Yes (DELETE trigger)", "Yes", "Low (sec)", "Legacy DBs where WAL access is blocked"],
            ["Log-Based CDC (WAL/Redo)", "Minimal (async log read)", "Yes (log tombstone)", "Yes (every commit)", "Very Low (ms–sec)", "High-TPS trading, clearing & KYC DBs"],
            ["Snapshot Hash Diff", "High (read + compute)", "Yes (key missing)", "No", "High (daily)", "External SFTP CSVs lacking timestamps"]
          ]
        },
        examples: [
          {
            title: "Safe Half-Open Incremental Watermark Extraction (SQL)",
            description:
              "Reads the prior watermark, sets a UTC upper bound with a 2-minute safety lag for uncommitted transactions, and extracts only changed trades from a read replica.",
            language: "sql",
            code: `-- Control table stores the last committed batch boundary
-- Current watermark row: source_name='oms_trades', last_wm='2025-12-01 10:00:00+00'

WITH batch_bounds AS (
    SELECT
        last_wm                                     AS wm_start,
        (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
            - INTERVAL '2 minutes'                  AS wm_end
    FROM etl_watermark
    WHERE source_name = 'oms_trades'
)
SELECT
    t.trade_id,
    t.broker_id,
    t.isin,
    t.qty,
    t.price,
    t.updated_at,
    'BATCH_20251201_1030' AS batch_id
FROM replica_oms.trades t
CROSS JOIN batch_bounds b
WHERE t.updated_at >= b.wm_start
  AND t.updated_at <  b.wm_end;   -- Half-open interval prevents boundary overlap!`,
            output: `trade_id  | broker_id | isin         | qty | price   | updated_at             | batch_id
----------+-----------+--------------+-----+---------+------------------------+--------------------
T-900412  | BRK-104   | INE002A01018 | 500 | 1245.50 | 2025-12-01 10:04:12+00 | BATCH_20251201_1030
T-900413  | BRK-219   | INE009A01021 | 200 | 1580.00 | 2025-12-01 10:19:45+00 | BATCH_20251201_1030
T-900414  | BRK-104   | INE467B01029 | 150 | 3920.25 | 2025-12-01 10:27:58+00 | BATCH_20251201_1030
(3 rows)  -- Watermark updated to '2025-12-01 10:28:00+00' ONLY after staging commit succeeds.`
          },
          {
            title: "Parsing Log-Based CDC Change Envelopes in Staging (SQL)",
            description:
              "Debezium-style CDC lands `op` codes (`c`=create, `u`=update, `d`=delete, `r`=snapshot read) in a staging table so hard deletes are preserved with tombstones.",
            language: "sql",
            code: `-- Reconciliation check per CDC operation type for a batch
SELECT
    cdc_op,
    CASE cdc_op
        WHEN 'c' THEN 'INSERT'
        WHEN 'u' THEN 'UPDATE'
        WHEN 'd' THEN 'HARD_DELETE'
        WHEN 'r' THEN 'INITIAL_SNAPSHOT'
    END AS operation_label,
    COUNT(*) AS event_count,
    MIN(source_lsn) AS min_lsn,
    MAX(source_lsn) AS max_lsn
FROM stg_oms_trades_cdc
WHERE batch_id = 'CDC_20251201_EOD'
GROUP BY cdc_op
ORDER BY cdc_op;`,
            output: `cdc_op | operation_label | event_count | min_lsn   | max_lsn
-------+-----------------+-------------+-----------+-----------
c      | INSERT          |     985400  | 44/A012F0 | 44/C91008
d      | HARD_DELETE     |       1420  | 44/A04511 | 44/C89AB2
u      | UPDATE          |     213180  | 44/A0188C | 44/C90FE4
(3 rows)  -- 1,420 hard deletes captured accurately; timestamp polling would have missed all 1,420.`
          }
        ],
        prosCons: {
          advantages: [
            "Log-based CDC captures inserts, updates, intermediate states, and hard deletes with minimal OLTP latency impact.",
            "Staging areas provide full batch replayability and audit trails without re-querying source systems.",
            "Incremental extraction shrinks daily network transfer and extract runtimes by over 90% on large ledgers."
          ],
          disadvantages: [
            "Log-based CDC requires elevated log-reading privileges, careful WAL retention sizing, and schema-evolution handling.",
            "Source timestamp polling fails silently on physical deletes and suffers clock-skew risks across distributed servers.",
            "Heterogeneous external feeds demand brittle format parsers and manifest validation."
          ],
          useCases: [
            "Streaming equity trade and order-book events from exchange matching/OMS databases into surveillance lakes.",
            "Extracting incremental daily broker KYC updates from PostgreSQL read replicas into regulatory warehouses.",
            "Ingesting nightly clearing corporation CSVs and mainframe EBCDIC settlement files via checksummed SFTP staging."
          ]
        },
        examPoints: [
          "**Classic Trap — Timestamp CDC & Deletes**: Timestamp-based incremental extraction **cannot detect hard (`DELETE`) operations** unless the source converts deletes into soft deletes (`is_deleted = 1`).",
          "**Physical vs Logical Extraction**: Reading redo/WAL logs or DB backup files = **Physical**; running SQL `SELECT` queries or APIs = **Logical**.",
          "**Log-Based CDC** achieves the lowest OLTP overhead because it reads the write-ahead log asynchronously rather than executing synchronous triggers or table scans.",
          "**Half-Open Watermark `[start, end)`** plus a short **commit-lag buffer** prevents missing long-running uncommitted transactions that carry timestamps earlier than `NOW()`.",
          "**Staging Area Rule**: Keep extracted staging data raw/immutable with `batch_id` and `ingested_at` metadata so transformation failures never force a production re-extract.",
          "**WAL Rotation Risk**: If a CDC consumer goes down longer than the database's WAL/Binlog retention window, incremental recovery fails and a **full re-snapshot** is needed."
        ],
        quickRevision: [
          {
            id: "dwh-extraction-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which Change Data Capture (CDC) technique captures physical `DELETE` operations AND every intermediate update between two ETL runs while imposing the lowest write overhead on a high-throughput OLTP trading database?",
            options: [
              "Timestamp-based polling on an indexed `updated_at` column",
              "Log-based CDC reading the database WAL / Redo / Binlog asynchronously",
              "Synchronous `AFTER INSERT/UPDATE/DELETE` triggers writing to an audit table",
              "Nightly full table dump followed by row-level SHA-256 snapshot diffing"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Timestamp polling misses physical `DELETE` rows completely and only sees the latest column values, losing intermediate state transitions.",
              "Correct: Log-based CDC reads already-written transaction log records asynchronously outside the commit path, capturing inserts, updates, intermediate states, and hard deletes with minimal OLTP overhead.",
              "Wrong: Triggers capture deletes and intermediate edits, but execute synchronously inside every OLTP transaction, adding lock and write-I/O overhead.",
              "Wrong: Full dump plus hash diff imposes heavy scan I/O and cannot recover intermediate state transitions that happened between nightly snapshots."
            ],
            answer: "Log-based CDC reading the database WAL / Redo / Binlog asynchronously",
            explanation:
              "Every ACID relational DBMS already records committed DML operations sequentially in its WAL/Redo/Binlog for crash recovery. Reading that log asynchronously avoids synchronous OLTP overhead while preserving complete change fidelity."
          },
          {
            id: "dwh-extraction-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A trade history table holds 80 million rows (400 bytes/row). Each day adds 1.6 million inserts and 400,000 updates. Switching from a daily full dump to log-based CDC (which adds 100 bytes of envelope metadata per change event) reduces daily extracted data volume by what percentage?",
            options: ["93.75%", "96.875%", "97.50%", "90.00%"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 93.75% results from forgetting the 100 B overhead or mis-sizing the change count as 4M events.",
              "Correct: Full dump = 80M × 400 B = 32.0 GB/day. CDC = (1.6M + 0.4M) × (400 + 100) B = 2M × 500 B = 1.0 GB/day. Reduction = (32 − 1) / 32 = 31 / 32 = 96.875%.",
              "Wrong: 97.50% omits the 100 B/event CDC metadata overhead (0.8 GB instead of 1.0 GB).",
              "Wrong: 90.00% underestimates the delta ratio (2M/80M = 2.5% of rows changed, not 10%)."
            ],
            answer: "96.875%",
            explanation:
              "Full = 80,000,000 × 400 = 32,000,000,000 B (32 GB). CDC = 2,000,000 × 500 = 1,000,000,000 B (1 GB). Savings = (32 − 1) / 32 × 100% = 96.875%."
          },
          {
            id: "dwh-extraction-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An hourly ETL job extracts trades using `WHERE updated_at > :last_wm AND updated_at <= NOW()`. Operations notices roughly 15 committed trades disappear from the warehouse every day without errors. What is the most likely root cause?",
            codeSnippet: {
              language: "sql",
              code: `SELECT * FROM oms_trades
WHERE updated_at >  :last_wm
  AND updated_at <= NOW(); -- updates :last_wm = MAX(updated_at) returned`
            },
            options: [
              "The warehouse table cannot store UTC and IST timestamps in the same column",
              "Long-running transactions assigned an earlier `updated_at` before committing finish *after* `NOW()` passes, so the next run skips them permanently",
              "`MAX(updated_at)` automatically truncates fractional seconds to the nearest hour",
              "SQL `<=` skips rows whose timestamp equals the exact `last_wm` boundary on the same run"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Timezone mismatches shift values uniformly rather than silently dropping ~15 random in-flight trades.",
              "Correct: If Transaction A starts at 10:59:50 (stamping `updated_at = 10:59:50`) but commits at 11:00:12, the 11:00:00 run misses it and advances `last_wm` past 10:59:50, so the 12:00:00 run permanently skips Transaction A.",
              "Wrong: `MAX(updated_at)` preserves column precision; it does not truncate to the nearest hour.",
              "Wrong: `<=` is inclusive and matches the exact upper boundary."
            ],
            answer:
              "Long-running transactions assigned an earlier `updated_at` before committing finish *after* `NOW()` passes, so the next run skips them permanently",
            explanation:
              "Timestamp polling suffers from the uncommitted-transaction visibility gap. Fixes include subtracting a commit-lag buffer (e.g., `NOW() − INTERVAL '2 minutes'`), using overlapping windows with idempotent `MERGE`, or adopting log-based CDC."
          },
          {
            id: "dwh-extraction-q4",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In data warehousing terminology, how do **Online Physical Extraction** and **Incremental Logical Extraction** differ?",
            options: [
              "Online physical extraction executes SQL `WHERE` clauses over REST APIs; incremental logical extraction reads cold tape backups",
              "Online physical extraction captures data directly from storage/transaction logs of a live DBMS; incremental logical extraction queries only changed rows via SQL/application logic",
              "Physical extraction transforms foreign keys during capture; logical extraction skips staging completely",
              "Both techniques require shutting down the OLTP database to guarantee referential integrity"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Those definitions are reversed — SQL/API queries are logical, whereas storage/backup reads are physical.",
              "Correct: Physical extraction operates at the storage/log level (redo logs, snapshots, backups); logical extraction retrieves data through SQL/API query interfaces, filtered by change markers when incremental.",
              "Wrong: Neither technique inherently transforms foreign keys or bypasses staging.",
              "Wrong: Only *offline* physical extraction requires quiesced backups/exports; both online physical and logical extraction run while the DB stays online."
            ],
            answer:
              "Online physical extraction captures data directly from storage/transaction logs of a live DBMS; incremental logical extraction queries only changed rows via SQL/application logic",
            explanation:
              "Logical = query/interface layer (full or incremental). Physical = storage/log/dump layer (online via active logs/snapshots, or offline via exported files/cold backups)."
          },
          {
            id: "dwh-extraction-q5",
            type: "Scenario",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A Debezium log-based CDC connector monitoring a busy broker KYC PostgreSQL database goes offline for 4 days during a network outage, exceeding PostgreSQL's configured WAL retention period of 48 hours. When the connector restarts, what happens?",
            options: [
              "PostgreSQL replays the missing 2 days automatically from buffer cache without data loss",
              "The connector skips missing events silently and switches to timestamp polling automatically",
              "The required WAL offset has been purged/recycled, so incremental resumption fails and a fresh full initial snapshot (plus re-sync) is required",
              "PostgreSQL automatically restores the missing WAL segments from the downstream data warehouse staging tables"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Buffer cache stores active data pages, not historical purged WAL commit history across days.",
              "Wrong: Debezium does not silently invent fallback timestamp polling; it raises an error to prevent silent data gaps.",
              "Correct: Once the DB recycles WAL segments past the connector's last committed LSN/offset, CDC cannot replay the missing window. Teams must execute a fresh snapshot (or restore archived WAL segments) to guarantee consistency.",
              "Wrong: Data flow is unidirectional from source to staging; staging does not contain changes the connector never consumed."
            ],
            answer:
              "The required WAL offset has been purged/recycled, so incremental resumption fails and a fresh full initial snapshot (plus re-sync) is required",
            explanation:
              "Monitoring replication slot lag and WAL retention/disk capacity is mandatory in production log-based CDC pipelines—otherwise prolonged outages force costly full re-snapshots (or risks filling source disk if slots retain WAL indefinitely)."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 2. DATA CLEANING
      // ------------------------------------------------------------------------
      {
        id: "dwh-cleaning",
        title: "Data Cleaning (Data Cleansing & Quality)",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "ETL / ELT Pipeline Engineering",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Data Cleaning", "Data Quality", "Deduplication"],
        definition:
          "**Data cleaning (cleansing)** is the process of detecting, correcting, standardizing, deduplicating, and quarantining inaccurate, incomplete, inconsistent, duplicate, or corrupt records in staging data so that downstream analytics and regulatory reports reflect trustworthy business reality.",
        whyItExists:
          "Under the **GIGO (Garbage In, Garbage Out)** principle, even a spotless star schema produces misleading market surveillance alerts, misstated turnover, or double-counted investors if raw feeds carry typo-ridden broker names, `dd/mm/yy` vs `mm/dd/yy` date ambiguities, missing PAN/ISIN identifiers, duplicate retries, or fat-finger prices. Financial warehouses must also preserve auditability—never silently deleting anomalous rows.",
        howItWorks:
          "1. **6 Core Data Quality (DQ) Dimensions**:\n   - **Accuracy**: Value matches real-world truth (trade price matches exchange execution).\n   - **Completeness**: Mandatory attributes are populated (e.g., PAN, ISIN, trade timestamp non-null).\n   - **Consistency**: Same fact agrees across systems (broker tier matches KYC and Margin systems).\n   - **Timeliness**: Data arrives inside its SLA window (EOD settlement loaded before 08:00 next day).\n   - **Uniqueness**: Each real-world entity/event appears exactly once (no duplicate `trade_id` or investor records).\n   - **Validity (Conformity)**: Values obey format, type, range, and regex rules (`qty > 0`, ISO-8601 date, valid PAN format).\n\n2. **Missing Value Handling**:\n   - First classify why data is missing: random glitch vs structural non-applicability (e.g., `expiry_date` is naturally `NULL` for cash equities, populated for F&O derivatives).\n   - **Categorical missing values**: Map to explicit sentinel (`\"UNKNOWN\"`, key `-1`) rather than `NULL` so SQL `GROUP BY` and `JOIN` filters behave predictably.\n   - **Numeric imputation**: Use **median** for skewed financial metrics (avoids distortion by ultra-large institutional block deals), **mean** only for symmetric data, **forward-fill (LOCF)** for non-trading-day prices/NAVs—and **never fabricate** regulatory identifiers (PAN, CIN, trade qty); quarantine those rows instead!\n\n3. **Deduplication & Fuzzy Entity Resolution**:\n   - **Exact duplicates**: Partition on business key (`trade_id`) using `ROW_NUMBER()` and keep the latest valid commit or earliest authoritative record.\n   - **Fuzzy duplicates** (e.g., `\"ANIL K. SHARMA\"` vs `\"ANIL KUMAR SHARMA\"` or `\"HDFC Sec Ltd\"` vs `\"HDFC Securities Limited\"`): Normalize case/punctuation first → use **blocking** (group by PIN code / birth year / first 3 chars to avoid `O(n²)` all-pairs comparisons) → score pairs using **Levenshtein edit distance** (min insert/delete/replace edits), **Jaro-Winkler** (weights matching prefixes—great for short names/typos), or phonetic algorithms (**Soundex/Metaphone**), then apply **survivorship rules** to build one **Golden Record**.\n\n4. **Outlier & Anomaly Detection**:\n   - **IQR Rule (Tukey Fences)**: Compute `IQR = Q3 − Q1`. Flag values `< Q1 − 1.5 × IQR` or `> Q3 + 1.5 × IQR` (extreme at `3 × IQR`). Robust against skewed distributions.\n   - **Z-Score**: `z = (x − μ) / σ`; flag `|z| > 3` (assumes roughly normal distribution; weak when extreme outliers inflate `μ` and `σ`).\n   - **Financial Domain Sanity**: Compare trade price vs previous close/circuit limit band. **Important**: Flag genuine market spikes (`is_anomaly = 'Y'`) for surveillance rather than dropping them!\n\n5. **Standardization & Domain / Referential Validation**:\n   - Standardize dates to ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`), currencies to ISO-4217 (`INR`, `USD`), strings trimmed/uppercased, PAN validated against `^[A-Z]{5}[0-9]{4}[A-Z]$`, cross-field invariants checked (`settlement_date >= trade_date`, `ABS(gross_amt − qty × price) ≤ 0.01`), and orphan FKs (`broker_id` missing in `dim_broker`) routed via placeholder or suspense queue.\n\n6. **Audit / Quarantine (Error / Suspense) Tables**:\n   - Clean rows advance; invalid rows land in `dq_quarantine` with `raw_payload`, `rule_id`, `dq_dimension`, `severity` (`WARN` vs `REJECT`), `batch_id`, and `remediation_status` for maker-checker correction and replay.",
        keyDetails: [
          "**Silent Drop Prohibition**: Never silently discard bad financial/regulatory rows; always route rejected rows to a **quarantine/audit table** with reason codes so control totals balance (`Source = Accepted + Quarantined`).",
          "**Blocking Beats `O(n²)` Fuzzy Joins**: Comparing 1,000,000 investor records pairwise requires `~5 × 10¹¹` comparisons. Blocking by `PAN_prefix` or `postal_code` reduces candidate pairs by >99%.",
          "**Median vs Mean for Skewed Wealth/Trades**: A few ₹500 Cr institutional block trades pull the arithmetic **mean** far above a typical ₹45,000 retail trade; **median** and **IQR** stay robust.",
          "**Flag vs Delete Outliers**: In market surveillance, extreme price/volume outliers are often the *exact signal* regulators want to inspect (spoofing, pump-and-dump, fat-finger errors)—tag them, never blindly delete them.",
          "**Referential Validation vs Early Arriving Data**: An orphan `broker_id` may be corrupted data OR a legitimate newly onboarded broker whose KYC feed arrives later; distinguish format errors from late-arriving master rows.",
          "**Avoid `NULL` in Dimension Categoricals**: Replace missing descriptive strings with `\"UNKNOWN\"` or `\"N/A\"` so outer-join or `!= 'MUMBAI'` SQL filters do not silently exclude rows under three-valued logic (`NULL != 'MUMBAI'` evaluates to `UNKNOWN`, not `TRUE`).",
          "**Standardize Before Deduplicating**: Stripping whitespace, dots (`Ltd.` → `LTD`), and casing *before* computing hashes or edit distances sharply boosts match precision."
        ],
        workedExample: {
          title: "Data Quality Scorecard on 10,000 Incoming Broker Trade Rows",
          scenario:
            "A daily staging batch delivers 10,000 raw trade rows from 4 clearing brokers:\n  - 240 exact duplicate rows (same `trade_id` retried over network)\n  - 85 fuzzy duplicate rows (same trade with minor format/broker-string drift)\n  - 120 rows missing mandatory `ISIN` code (quarantined: Completeness fail)\n  - 310 rows with mixed date formats `14/08/25` or lowercase PAN (auto-standardized in place: Validity repaired)\n  - 18 rows with fat-finger price `₹99,500` vs stock LTP `₹1,240` (> 20% circuit band; flagged `is_anomaly='Y'`, retained for surveillance!)\n  - 12 rows with negative quantity `qty = -50` (quarantined: Domain rule fail)\n  - 0 unresolvable orphan IDs\n\nBalance & DQ Metric Calculation:\n  Exact + Fuzzy Duplicates Removed = 240 + 85 = 325 rows\n  Hard Quarantined Rows (ISIN missing + negative qty) = 120 + 12 = 132 rows\n  Clean Accepted Rows (including 310 standardized + 18 anomaly-flagged) = 10,000 − 325 − 132 = 9,543 rows\n  Control Check: 9,543 + 325 + 132 = 10,000 ✓ (zero rows silently lost!)\n  Uniqueness Score = (10,000 − 325) / 10,000 = 96.75%\n  Completeness (ISIN) = (10,000 − 120) / 10,000 = 98.80%\n  First-Pass Raw Validity (before auto-fix) = (10,000 − 310 − 12) / 10,000 = 96.78%",
          expectedOutcome:
            "All 10,000 input rows are fully accounted for: 9,543 advance to transformation (18 flagged for surveillance), 325 duplicates logged and collapsed, and 132 defective rows routed to `dq_quarantine` with exact rule IDs."
        },
        visual: {
          title: "Staging Trade Cleansing & Quarantine Split",
          caption:
            "Dirty raw staging records are standardized, deduplicated, validated, and routed into clean vs audit/quarantine tables without losing a single row.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before: stg_broker_trades (Raw Staging — 6 Rows)",
            beforeHeaders: ["trade_id", "pan", "trade_dt", "isin", "qty", "price", "broker_id"],
            beforeRows: [
              ["T-101", "abcde1234f ", "2025-08-14", "INE002A01018", "100", "1240.00", "BRK-104"],
              ["T-101", "ABCDE1234F", "2025-08-14", "INE002A01018", "100", "1240.00", "BRK-104"],
              ["T-102", "PQRSX9876K", "14/08/25", "INE009A01021", "50", "1580.00", "BRK-219"],
              ["T-103", "LMNOP4567Z", "2025-08-14", "NULL", "200", "410.00", "BRK-104"],
              ["T-104", "BADPAN12", "2025-08-14", "INE467B01029", "-25", "3900.00", "BRK-219"],
              ["T-105", "VWXYZ1122M", "2025-08-14", "INE002A01018", "10", "99500.00", "BRK-104"]
            ],
            afterTitle: "After: Split into Clean Ready Table + Audit Quarantine Table",
            afterTables: [
              {
                name: "clean_trades_ready (3 Valid Rows)",
                headers: ["trade_id", "pan_std", "trade_dt_iso", "isin", "qty", "price", "flag"],
                rows: [
                  ["T-101", "ABCDE1234F", "2025-08-14", "INE002A01018", "100", "1240.00", "OK_DEDUPED"],
                  ["T-102", "PQRSX9876K", "2025-08-14", "INE009A01021", "50", "1580.00", "OK_DATE_STD"],
                  ["T-105", "VWXYZ1122M", "2025-08-14", "INE002A01018", "10", "99500.00", "FLAG_OUTLIER"]
                ]
              },
              {
                name: "dq_quarantine_audit (3 Rejected/Dropped Rows)",
                headers: ["trade_id", "rule_id", "dq_dimension", "action_taken"],
                rows: [
                  ["T-101 (dup)", "DQ-UNIQ-01", "Uniqueness", "DROPPED_DUP_KEPT_LATEST"],
                  ["T-103", "DQ-COMP-02", "Completeness", "QUARANTINED_NULL_ISIN"],
                  ["T-104", "DQ-VAL-04", "Validity", "QUARANTINED_BAD_PAN_NEG_QTY"]
                ]
              }
            ]
          },
          components: [
            { label: "Standardization", desc: "Trims whitespace, uppercases PAN (`abcde1234f ` → `ABCDE1234F`), and normalizes `14/08/25` to ISO-8601 `2025-08-14`." },
            { label: "Deduplication", desc: "Exact duplicate `T-101` collapses to one golden row while logging the drop in the audit table." },
            { label: "Anomaly Flagging", desc: "`T-105` outlier price (`₹99,500`) is retained with `FLAG_OUTLIER` so surveillance can inspect potential fat-finger or manipulation." },
            { label: "Quarantine Table", desc: "Hard failures (`NULL` ISIN, negative quantity, invalid PAN) halt inside `dq_quarantine_audit` for remediation." }
          ],
          walkthroughSteps: [
            "Normalize string casing, trim padding, and parse mixed date strings into canonical ISO-8601 format.",
            "Partition by `trade_id` to detect and audit exact duplicates, retaining only the authoritative latest commit.",
            "Run NOT NULL, PAN regex, positive-quantity, and circuit-band outlier checks; route hard failures to quarantine and tag anomalies.",
            "Verify control balance: 6 raw input rows = 3 accepted rows + 3 audit/quarantine entries."
          ]
        },
        extraVisuals: [
          {
            title: "5-Stage Data Cleansing & Entity Resolution Flow",
            caption:
              "Standardization and blocking precede fuzzy distance matching so duplicate KYC entities collapse reliably.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "1. Profile & Null Scan",
                  statusNote: "Measure % nulls, distinct counts, min/max bounds",
                  cells: [
                    { label: "Raw PAN: 98.8% filled", highlight: "accent" },
                    { label: "qty min: -25 (bad)", highlight: "error" }
                  ]
                },
                {
                  stepTitle: "2. Standardize & Parse",
                  statusNote: "ISO-8601 dates, uppercase, remove punctuation",
                  cells: [
                    { label: "\"Mahesh K. Verma\" → \"MAHESH K VERMA\"", highlight: "accent" },
                    { label: "\"14/08/25\" → \"2025-08-14\"", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "3. Exact + Blocked Fuzzy Match",
                  statusNote: "Block by DOB/PIN, then Levenshtein / Jaro-Winkler",
                  cells: [
                    { label: "MAHESH K VERMA vs MAHESH VERMA", highlight: "warn" },
                    { label: "Edit dist = 2 (Match ≥ 0.88)", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "4. Outlier & Domain Rules",
                  statusNote: "IQR fences, circuit bands, cross-field checks",
                  cells: [
                    { label: "Price ₹99,500 > Q3+3·IQR", highlight: "warn" },
                    { label: "Tag FLAG_OUTLIER (keep!)", highlight: "accent" }
                  ]
                },
                {
                  stepTitle: "5. Quarantine & Control Total",
                  statusNote: "Input == Accepted + Deduped + Quarantined",
                  cells: [
                    { label: "Hard fails → dq_quarantine", highlight: "error" },
                    { label: "Golden records → Silver", highlight: "success" }
                  ]
                }
              ]
            },
            components: [
              { label: "Data Profiling", desc: "Baseline discovery step exposing null spikes, unexpected domains, and format drift before writing rules." },
              { label: "Blocking + Fuzzy Match", desc: "Reduces pairwise search space before applying edit-distance or Jaro-Winkler similarity." },
              { label: "Control Totals", desc: "Mathematical reconciliation proving zero unexplained row disappearance." }
            ],
            walkthroughSteps: [
              "Always profile incoming batches first so unknown anomalies are discovered early.",
              "Clean strings before matching; otherwise casing or trailing spaces defeat equality and inflate edit distances.",
              "Reconcile row counts across clean, deduped, and quarantined buckets before committing the batch."
            ]
          }
        ],
        comparisonTable: {
          title: "Missing-Value Imputation & Fuzzy String Matching Techniques",
          headers: ["Category", "Technique", "How It Works", "Strength", "Pitfall / Trap"],
          rows: [
            ["Imputation", "Mean", "Replaces null with arithmetic average", "Simple for symmetric data", "Severely skewed by whale/block-deal outliers"],
            ["Imputation", "Median", "Replaces null with 50th percentile", "Robust to extreme outliers", "Ignores correlation with other attributes"],
            ["Imputation", "Forward-Fill (LOCF)", "Carries last known value forward", "Ideal for weekend/holiday NAVs", "Dangerous for KYC IDs or sudden crashes"],
            ["Imputation", "Sentinel / Quarantine", "Uses `UNKNOWN` (-1) or rejects row", "Zero fabricated data; auditable", "Requires remediation workflow for rejects"],
            ["Fuzzy Match", "Levenshtein Distance", "Min single-char inserts/deletes/subs", "Exact edit count intuition", "Slow without blocking; ignores prefix weight"],
            ["Fuzzy Match", "Jaro-Winkler", "Similarity boosted for matching prefix", "Top choice for person/broker names", "Sensitive to prefix typos (e.g., `I` vs `L`)"],
            ["Fuzzy Match", "Soundex / Metaphone", "Encodes phonetic consonant codes", "Matches homophones (`SHARMA`/`SHERMA`)", "Weak on non-English names & acronyms"]
          ]
        },
        examples: [
          {
            title: "SQL Deduplication, PAN Regex & Clean/Quarantine Routing",
            description:
              "Standardizes broker trades, keeps the latest commit per `trade_id`, validates PAN regex and positive quantities, and separates clean rows from quarantine rejects.",
            language: "sql",
            code: `WITH ranked AS (
    SELECT
        trade_id,
        UPPER(TRIM(pan)) AS pan_std,
        isin,
        qty,
        price,
        ingested_at,
        ROW_NUMBER() OVER (
            PARTITION BY trade_id
            ORDER BY ingested_at DESC
        ) AS rn
    FROM stg_broker_trades
),
classified AS (
    SELECT *,
        CASE
            WHEN rn > 1                                 THEN 'DQ-UNIQ-01: DUPLICATE'
            WHEN isin IS NULL OR TRIM(isin) = ''        THEN 'DQ-COMP-02: NULL_ISIN'
            WHEN pan_std !~ '^[A-Z]{5}[0-9]{4}[A-Z]$'   THEN 'DQ-VAL-03: INVALID_PAN'
            WHEN qty <= 0 OR price <= 0                 THEN 'DQ-VAL-04: NON_POS_NUM'
            ELSE 'VALID'
        END AS dq_status
    FROM ranked
)
SELECT dq_status, COUNT(*) AS row_count
FROM classified
GROUP BY dq_status
ORDER BY dq_status;`,
            output: `dq_status                   | row_count
----------------------------+----------
DQ-COMP-02: NULL_ISIN       |      120
DQ-UNIQ-01: DUPLICATE       |      240
DQ-VAL-03: INVALID_PAN      |       14
DQ-VAL-04: NON_POS_NUM      |       12
VALID                       |     9614
(5 rows)  -- Sum = 10,000 raw rows (complete reconciliation)`
          },
          {
            title: "IQR Outlier Flagging & Levenshtein Fuzzy Check (Python)",
            description:
              "Demonstrates Tukey IQR outlier detection on trade prices and edit-distance computation for duplicate broker-name detection.",
            language: "python",
            code: `def levenshtein(a: str, b: str) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[i][j] = min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    return dp[m][n]

prices = sorted([1200, 1215, 1220, 1230, 1235, 1240, 1250, 9950])
q1, q3 = prices[1], prices[5]   # illustrative quartile picks: 1215, 1240
iqr = q3 - q1
upper_fence = q3 + 1.5 * iqr
outliers = [p for p in prices if p > upper_fence]

dist = levenshtein("HDFC SECURITIES", "HDFC SECURITES")
print(f"IQR={iqr}, UpperFence={upper_fence}, Flagged={outliers}")
print(f"Levenshtein distance={dist}")`,
            output: `IQR=25, UpperFence=1277.5, Flagged=[9950]
Levenshtein distance=1`
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates silent aggregation errors, double-counted volumes, and inconsistent KPIs across departments.",
            "Quarantine tables ensure 100% regulatory traceability and straightforward replay after source fixes.",
            "Automated DQ scorecards expose upstream schema drift before executives open dashboards."
          ],
          disadvantages: [
            "Overly aggressive rules can mistakenly reject legitimate market events (e.g., penny stocks or extreme volatility spikes).",
            "Fuzzy entity resolution introduces false-positive merges (combining two distinct investors) if thresholds are too loose.",
            "Maintaining business-approved remediation queues adds operational staffing overhead."
          ],
          useCases: [
            "Consolidating duplicate retail investor records across multiple depositories and brokers into a Golden Investor ID.",
            "Validating exchange settlement feeds for missing ISINs, malformed PANs, and negative trade prices.",
            "Flagging fat-finger or potentially manipulative price spikes using IQR fences without dropping rows."
          ]
        },
        examPoints: [
          "**6 DQ Dimensions**: Accuracy, Completeness, Consistency, Timeliness, Uniqueness, Validity — exam questions often describe a symptom (e.g., duplicate `trade_id` → Uniqueness; late EOD feed → Timeliness; PAN regex failure → Validity).",
          "**IQR Formula**: `IQR = Q3 − Q1`; mild outlier fences are `Q1 − 1.5 × IQR` and `Q3 + 1.5 × IQR` (extreme at `3 × IQR`). Remember **IQR & median** resist skew far better than Z-score & mean.",
          "**Never Silently Drop Financial Rows**: Always reconcile `Input = Accepted + Deduplicated + Quarantined` inside an audit/suspense table.",
          "**Flag, Don't Delete, Surveillance Anomalies**: Extreme trades may represent genuine regulatory alerts rather than corrupt input.",
          "**Three-Valued SQL Logic Trap**: `WHERE city != 'MUMBAI'` drops rows where `city IS NULL` because `NULL != 'MUMBAI'` evaluates to `UNKNOWN`, not `TRUE` — replace missing categoricals with `\"UNKNOWN\"`.",
          "**Data Cleaning Happens in Staging/Silver**, never by mutating source OLTP records directly without controlled remediation APIs."
        ],
        quickRevision: [
          {
            id: "dwh-cleaning-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "For a broker's daily equity order values, `Q1 = ₹20,000` and `Q3 = ₹60,000`. Under Tukey's standard `1.5 × IQR` rule, which order value is flagged as an upper outlier?",
            options: ["₹1,00,000", "₹1,15,000", "₹1,20,000", "₹1,25,000"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: ₹1,00,000 is within the upper fence (₹1,20,000).",
              "Wrong: ₹1,15,000 is below the upper fence of ₹1,20,000.",
              "Wrong: ₹1,20,000 equals the fence boundary exactly (`60,000 + 1.5 × 40,000 = 1,20,000`); strict outlier flagging uses `> Q3 + 1.5 × IQR`.",
              "Correct: `IQR = 60,000 − 20,000 = 40,000`. Upper fence = `60,000 + 1.5 × 40,000 = ₹1,20,000`. Only ₹1,25,000 strictly exceeds ₹1,20,000."
            ],
            answer: "₹1,25,000",
            explanation:
              "Compute `IQR = Q3 − Q1 = ₹40,000`. Upper fence = `Q3 + 1.5 × IQR = ₹60,000 + ₹60,000 = ₹1,20,000`. Values strictly above ₹1,20,000 are flagged as mild upper outliers."
          },
          {
            id: "dwh-cleaning-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A regulatory warehouse shows `₹5,200 Cr` equity turnover in the Finance Mart, while the Surveillance Mart reports `₹5,140 Cr` for the exact same trading day and scope because one mart excluded cancelled intraday trades and the other included them. Which **data quality dimension** is primarily violated?",
            options: ["Timeliness", "Consistency", "Uniqueness", "Syntax / Schema Validity"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Timeliness measures whether data arrives within its SLA window, not cross-system agreement.",
              "Correct: Consistency requires that the same entity or KPI match across different repositories, systems, and reports.",
              "Wrong: Uniqueness tracks duplicate records within a dataset, not conflicting filter logic between two marts.",
              "Wrong: Schema/syntax validity checks format/domain rules (e.g., PAN regex or `qty > 0`)."
            ],
            answer: "Consistency",
            explanation:
              "When two systems hold conflicting values or definitions for the same real-world measure on the same date, **consistency** (a single version of truth) is violated."
          },
          {
            id: "dwh-cleaning-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Given table `t(id, city)` containing 4 rows: `(1,'MUMBAI')`, `(2,'DELHI')`, `(3,NULL)`, `(4,'PUNE')`, how many rows are returned by `SELECT COUNT(*) FROM t WHERE city != 'MUMBAI';`?",
            codeSnippet: {
              language: "sql",
              code: `-- Rows: (1,'MUMBAI'), (2,'DELHI'), (3,NULL), (4,'PUNE')
SELECT COUNT(*) FROM t WHERE city != 'MUMBAI';`
            },
            options: ["1", "2", "3", "4"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Only row 1 is `'MUMBAI'`; both `'DELHI'` and `'PUNE'` satisfy `!= 'MUMBAI'`.",
              "Correct: In SQL three-valued logic, `NULL != 'MUMBAI'` evaluates to `UNKNOWN` (filtered out by `WHERE`), so only `(2,'DELHI')` and `(4,'PUNE')` are returned (count = 2).",
              "Wrong: Row 3 (`NULL`) is excluded unless `COALESCE(city, 'UNKNOWN')` or `IS DISTINCT FROM` is used.",
              "Wrong: Row 1 (`'MUMBAI'`) fails the filter and row 3 is `NULL`."
            ],
            answer: "2",
            explanation:
              "Data cleaning replaces missing categorical dimensions with sentinel values like `'UNKNOWN'` specifically to prevent SQL three-valued logic (`UNKNOWN` predicate results) from silently dropping rows in `!=` filters."
          },
          {
            id: "dwh-cleaning-q4",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An investor master contains 2 million rows and the team must deduplicate fuzzy typos like `\"RAMESH GUPTA\"` vs `\"RAMESH GUPTHA\"`. Running pairwise Levenshtein distance across all rows times out. What is the BEST optimization?",
            options: [
              "Switch to a nested SQL `CROSS JOIN` inside the production OLTP database",
              "Apply **blocking** on cheap deterministic keys (e.g., `birth_year + PIN_code` or `PAN_prefix`) before computing edit distances inside each block",
              "Delete every record containing vowels before hashing names",
              "Keep only the first row alphabetically and discard the rest"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: A `CROSS JOIN` still performs `O(n²)` comparisons (~`2 × 10¹²` pairs) and severely harms OLTP availability.",
              "Correct: Blocking partitions records into small candidate buckets using shared attributes (like PIN code, DOB, or phonetic prefix), cutting pairwise fuzzy comparisons by >99% with high recall.",
              "Wrong: Stripping vowels creates massive false collisions (`RAM` vs `ROMA` vs `ARM`).",
              "Wrong: Discarding records arbitrarily violates data completeness and destroys valid distinct investors."
            ],
            answer:
              "Apply **blocking** on cheap deterministic keys (e.g., `birth_year + PIN_code` or `PAN_prefix`) before computing edit distances inside each block",
            explanation:
              "All-pairs fuzzy matching is `O(n²)`. Blocking groups likely candidates into small bins so expensive Levenshtein or Jaro-Winkler checks run only within bins."
          },
          {
            id: "dwh-cleaning-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "**Assertion (A):** In a financial trade surveillance ETL pipeline, records whose trade price exceeds `Q3 + 3 × IQR` should be automatically deleted during data cleaning.\n**Reason (R):** Extreme outliers always indicate corrupt sensor or ETL formatting glitches.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "Both A and R are false"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: Neither deleting financial records automatically nor assuming every outlier is corruption is valid.",
              "Wrong: Both statements are false in financial/regulatory data engineering.",
              "Wrong: Automatically deleting extreme trades violates auditability and hides potential market abuse or fat-finger events.",
              "Correct: Extreme price/volume outliers can represent genuine market events, corporate actions, fat-finger errors, or manipulation—the exact signals surveillance must flag (`is_anomaly='Y'`) rather than delete."
            ],
            answer: "Both A and R are false",
            explanation:
              "Outliers must be investigated and flagged (or quarantined with audit codes if they violate physical invariants like `price < 0`), never silently deleted from financial pipelines."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 3. DATA TRANSFORMATION & SCDs
      // ------------------------------------------------------------------------
      {
        id: "dwh-transformation",
        title: "Data Transformation & Slowly Changing Dimensions (SCD)",
        difficulty: "Advanced",
        estimatedReadMins: 15,
        subtopic: "ETL / ELT Pipeline Engineering",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Transformation", "Surrogate Key", "SCD"],
        definition:
          "**Data transformation** converts cleaned staging records into conformed, analytics-ready dimensional structures—assigning **surrogate keys**, performing lookups and unit/currency normalization, computing derived measures, pivoting shapes, and tracking historical attribute changes via **Slowly Changing Dimensions (SCD Types 0, 1, 2, 3, 4, and 6)**.",
        whyItExists:
          "Operational source schemas reflect app transactions, not historical analysis. If a broker moves headquarters from Mumbai to GIFT City or a mutual fund changes its risk category, overwriting the operational row rewrites history falsely. Conversely, keeping raw multi-source business keys (like `'BRK-104'` from NSE and `'104'` from BSE) causes collisions, breaks joins, and blocks accurate point-in-time regulatory reporting.",
        howItWorks:
          "1. **Surrogate Keys (`sk`) vs Natural / Business Keys (`nk`)**:\n   - A **natural key** (`broker_id = 'BRK-104'`, `ISIN`) originates in source apps—it may be composite, long strings, reused after closures, or duplicated across systems.\n   - A **surrogate key** (`broker_sk = 204`) is a warehouse-owned, meaningless integer (`INT`/`BIGINT`) assigned sequentially or deterministically. It enables **multiple historical rows** for the same natural key (essential for SCD Type 2!), integrates multi-source conflicts, reserves `-1` / `0` for `UNKNOWN` members, and shrinks fact-table FK indexes.\n\n2. **Lookups, Decoding & Conformance**:\n   - Translate cryptic codes (`'B'` → `'BUY'`, `'EQ'` → `'EQUITY'`), replace business keys with active surrogate keys via dimension lookups, and harmonize labels across exchanges into conformed values.\n\n3. **Derived Measures & Unit / Currency Normalization**:\n   - Compute `turnover_inr = qty × price × fx_rate_on_trade_date` and `net_settlement = turnover_inr − brokerage − stt`. **Rule**: Always convert FX using the **trade-date exchange rate** (never today's live rate on old trades), normalize lot sizes to base shares, and store **numerator & denominator** separately for ratios (e.g., store `total_margin` and `exposure` rather than only `margin_pct`).\n\n4. **Structural Shaping (Pivot / Unpivot / Split / Merge)**:\n   - **Split/Merge**: Split `full_name` → `first_name`/`last_name`, or merge `city + state + pin`.\n   - **Pivot / Unpivot**: Rotate narrow rows (`month, metric`) into wide report columns (`jan, feb, mar`), or flatten wide spreadsheets into normalized analytical rows.\n\n5. **Slowly Changing Dimensions (SCD Types 0–6)**:\n   - **SCD Type 0 (Retain Original / Fixed)**: Never change the attribute after initial insert (e.g., `original_registration_date`, `first_trade_date`, `birth_date`).\n   - **SCD Type 1 (Overwrite)**: Overwrite old value in place. **No history kept.** Used to fix spelling typos or non-historical corrections.\n   - **SCD Type 2 (Add New Row — Gold Standard for Full History)**: Insert a brand-new row with a **new surrogate key**, close the old row (`effective_to = change_date − 1`, `is_current = 'N'`), and activate the new row (`effective_from = change_date`, `effective_to = '9999-12-31'`, `is_current = 'Y'`, optional `version_no`). Preserves **complete unlimited history**; past facts stay linked to old `sk`!\n   - **SCD Type 3 (Add New Attribute Column)**: Keep `current_city` and `previous_city` (plus `effective_date`) on the *same* row. Preserves **limited history** (typically 1 prior value; overwrites anything older). Easy queries, zero row growth.\n   - **SCD Type 4 (History Table / Mini-Dimension)**: Keep the current state lean in the main dimension and move historical snapshots to a **separate history table** (or split rapidly changing attributes like investor balance band/risk tier into a **mini-dimension** linked via its own FK on the fact table to avoid exploding Type 2 rows!).\n   - **SCD Type 6 (Hybrid = 1 + 2 + 3)**: Combines **Type 2** (new row per change with new `sk`, `effective_from/to`, `is_current`), **Type 3** (`previous_city` column on row), AND **Type 1** (a `current_city` column updated across *all* historical rows of that natural key!). Allows analysts to filter historical trades by *either* the broker's city *at trade time* OR the broker's *current city* without self-joins. *(Note: Type 5 extends Type 4 with a Type 1 mini-dimension FK stored directly in the base dimension.)*",
        keyDetails: [
          "**SCD Type 6 Formula**: `Type 1 (overwrite current column across all rows) + Type 2 (add new row) + Type 3 (store previous/historical attribute) = Type 6`.",
          "**Never Use Natural Keys for SCD Type 2**: Because the same `broker_id` repeats across versions, only a warehouse-generated **surrogate key** uniquely identifies each historical version row.",
          "**Sentinel End Date `9999-12-31`**: Prefer `'9999-12-31'` over `NULL` in `effective_to` so point-in-time joins (`trade_date BETWEEN effective_from AND effective_to`) stay clean, index-friendly, and free of `COALESCE` bugs.",
          "**Avoid Inclusive Boundary Overlap**: If old row ends `'2025-09-30'` and new row starts `'2025-10-01'`, `BETWEEN` matches **exactly 1 row**. Ending old row on `'2025-10-01'` too causes a **double-counting join fan-out**!",
          "**SCD Type 4 Solves Rapid Churn**: On a 10M-investor dimension, putting a frequently changing `portfolio_value_band` in SCD Type 2 causes millions of new wide rows every quarter; splitting it into a tiny Type 4 **mini-dimension** keeps the main table compact.",
          "**Historical FX Rate Rule**: Converting past USD/EUR trades with *today's* live FX rate breaks financial audit trails—always join `dim_fx_rate` on `trade_date`.",
          "**Additive Components Over Ratios**: Pre-calculating `margin_ratio` without storing `margin_used` and `total_collateral` makes downstream roll-ups mathematically incorrect."
        ],
        workedExample: {
          title: "Broker Relocation Across SCD 0–6 & 5-Year Type 2 Storage Growth",
          scenario:
            "Part A — Attribute History for `BRK-104` (`\"Axis Cap Broking\"`): Registered `2020-01-10` in `Mumbai` → moved to `Bengaluru` on `2025-04-01` → moved to `GIFT City` on `2025-10-01`.\n  - Type 0: City stays `Mumbai` forever (never updated).\n  - Type 1: 1 row, city overwritten to `GIFT City` (Mumbai & Bengaluru lost).\n  - Type 2: **3 rows** (`sk=101 Mumbai`, `sk=158 Bengaluru`, `sk=204 GIFT City [is_current='Y']`).\n  - Type 3: 1 row (`current_city='GIFT City'`, `previous_city='Bengaluru'`; `Mumbai` lost!).\n  - Type 4: 1 current row (`GIFT City`) in `dim_broker` + 2 prior rows in `dim_broker_history`.\n  - Type 6: 3 rows — all 3 rows have `current_city='GIFT City'` (Type 1 overwrite), `hist_city` showing that era's city (Type 2), and `prev_city` (Type 3).\n\nPart B — SCD Type 2 Storage Growth Calculation:\n  Base `dim_investor` = 500,000 rows × 240 bytes/row = 120.0 MB.\n  Annual attribute change rate = 18%/yr → 90,000 new version rows/year.\n  After 5 years: Total rows = `500,000 + (5 × 90,000) = 950,000 rows` (**1.90× growth**).\n  Raw table size = `950,000 × 240 B = 228,000,000 B = 228.0 MB` (excludes indexes & overhead).",
          expectedOutcome:
            "SCD Type 2 preserves full point-in-time accuracy for regulatory audits at a predictable 1.9× five-year row count (228 MB), while Type 6 supports simultaneous \"as-was\" and \"as-is\" reporting without self-joins."
        },
        visual: {
          title: "SCD Type 2 & Type 6 Row Evolution (BRK-104 Moves to GIFT City)",
          caption:
            "Comparing how an incoming change event on 2025-10-01 expires the active surrogate row and inserts a new active row in SCD Type 2, alongside SCD Type 3 and Type 6.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before: Active dim_broker_scd2 Row + Incoming Change Event (2025-10-01)",
            beforeHeaders: ["sk", "broker_id", "city", "eff_from", "eff_to", "is_current", "event"],
            beforeRows: [
              ["101", "BRK-104", "Mumbai", "2020-01-10", "2025-03-31", "N", "Closed (history)"],
              ["158", "BRK-104", "Bengaluru", "2025-04-01", "9999-12-31", "Y", "Active before change"],
              ["NEW", "BRK-104", "GIFT City", "2025-10-01", "—", "—", "Incoming KYC update"]
            ],
            afterTitle: "After: Resulting Rows Across SCD Type 2, Type 3 & Type 6",
            afterTables: [
              {
                name: "SCD Type 2 (3 Rows — Complete Point-in-Time History)",
                headers: ["sk", "broker_id", "city", "eff_from", "eff_to", "is_current"],
                rows: [
                  ["101", "BRK-104", "Mumbai", "2020-01-10", "2025-03-31", "N"],
                  ["158", "BRK-104", "Bengaluru", "2025-04-01", "2025-09-30", "N"],
                  ["204", "BRK-104", "GIFT City", "2025-10-01", "9999-12-31", "Y"]
                ]
              },
              {
                name: "SCD Type 3 (1 Row — 1 Prior Value Only; Mumbai Lost)",
                headers: ["broker_id", "current_city", "previous_city", "city_eff_dt"],
                rows: [["BRK-104", "GIFT City", "Bengaluru", "2025-10-01"]]
              },
              {
                name: "SCD Type 6 (1+2+3 Hybrid — As-Was AND As-Is on Every Row)",
                headers: ["sk", "broker_id", "hist_city", "current_city", "prev_city", "is_current"],
                rows: [
                  ["101", "BRK-104", "Mumbai", "GIFT City", "NULL", "N"],
                  ["158", "BRK-104", "Bengaluru", "GIFT City", "Mumbai", "N"],
                  ["204", "BRK-104", "GIFT City", "GIFT City", "Bengaluru", "Y"]
                ]
              }
            ]
          },
          components: [
            { label: "Surrogate Key (`sk`)", desc: "Unique row key (`101`, `158`, `204`) enabling multiple versions of business key `BRK-104` to coexist." },
            { label: "Effective Date Range", desc: "Non-overlapping closed intervals (`2025-04-01..2025-09-30` vs `2025-10-01..9999-12-31`)." },
            { label: "Type 6 `current_city`", desc: "Overwritten across all 3 historical rows (Type 1 behavior) so dashboards can roll up old trades by today's HQ effortlessly." }
          ],
          walkthroughSteps: [
            "Incoming KYC record shows `BRK-104` moved from `Bengaluru` to `GIFT City` effective `2025-10-01`.",
            "In SCD Type 2, row `sk=158` is expired (`eff_to='2025-09-30'`, `is_current='N'`) and row `sk=204` is inserted as active.",
            "Old trades before `2025-10-01` continue referencing `sk=158` (Bengaluru) or `sk=101` (Mumbai) with zero fact-table rewrites.",
            "In SCD Type 6, `current_city` is also updated to `'GIFT City'` on rows `101`, `158`, and `204` for instant as-is grouping."
          ]
        },
        extraVisuals: [
          {
            title: "SCD Type 4 Mini-Dimension Pattern & Transformation Pipeline",
            caption:
              "Separating fast-changing investor attributes (balance band, risk tier) into a mini-dimension prevents wide base-dimension row explosion.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "base",
                  title: "dim_investor (Base)",
                  subtitle: "Slow / Static KYC · 500K rows",
                  items: ["investor_sk (PK)", "pan, name, dob", "onboarding_dt (SCD 0)"],
                  tone: "accent"
                },
                {
                  id: "mini",
                  title: "dim_investor_band (Mini)",
                  subtitle: "Rapidly Changing · ~60 combos",
                  items: ["band_sk (PK)", "aum_tier (LOW/MED/HNI)", "risk_profile (1–5)", "trading_freq_band"],
                  tone: "warn"
                },
                {
                  id: "fact",
                  title: "fact_daily_holdings",
                  subtitle: "Holds Both Foreign Keys",
                  items: ["date_sk (FK)", "investor_sk → Base", "band_sk → Mini", "holding_value_inr"],
                  tone: "success"
                }
              ],
              links: [
                { from: "base", to: "fact", label: "FK: investor_sk" },
                { from: "mini", to: "fact", label: "FK: band_sk" }
              ]
            },
            components: [
              { label: "Base Dimension", desc: "Holds stable attributes (PAN, DOB, name) so row count grows only when new investors onboard." },
              { label: "Mini-Dimension (SCD 4)", desc: "Enumerates small cross-product of banded, fast-changing attributes (~60 static rows instead of millions of versions)." },
              { label: "Fact Table Link", desc: "Stamps the active `band_sk` alongside `investor_sk` at trade time—preserving history with near-zero storage bloat." }
            ],
            walkthroughSteps: [
              "Identify volatile banded attributes (e.g., AUM tier, risk rating) that change monthly across millions of clients.",
              "Move those combinations into a tiny `dim_investor_band` table containing every valid combo (~60 rows).",
              "Load both `investor_sk` and `band_sk` into the fact table so historical band shifts require zero inserts into the 500K-row base dimension."
            ]
          }
        ],
        comparisonTable: {
          title: "Complete SCD Types Comparison (Types 0, 1, 2, 3, 4 & 6)",
          headers: ["SCD Type", "Action on Change", "History Kept", "Row Growth", "Storage / Complexity", "SEBI / Financial Use Case"],
          rows: [
            ["Type 0", "Retain original (ignore update)", "Original only", "None", "Minimal / Very Simple", "Registration date, DOB, original IPO price"],
            ["Type 1", "Overwrite old attribute in place", "None", "None", "Minimal / Very Simple", "Fixing spelling typo in broker street address"],
            ["Type 2", "Expire old row + insert new row w/ new `sk`", "Unlimited full history", "High (1 row/change)", "Moderate–High / Medium", "Broker city/category, MF risk-o-meter, PAN name"],
            ["Type 3", "Shift value into `prev_*` column", "Limited (1 prior value)", "None (wider row)", "Low / Simple", "Sales zone realignment (current vs prior year)"],
            ["Type 4", "Separate history table OR mini-dimension", "Full (in side table/fact)", "Low in base dim", "Low base / Medium join", "Fast-changing AUM tier, investor risk bucket"],
            ["Type 6 (1+2+3)", "Type 2 row + Type 3 `prev_*` + Type 1 `curr_*`", "Full + instant as-is view", "High + wider row", "Highest / High ETL", "Regulatory roll-ups needing both as-was & as-is"]
          ]
        },
        examples: [
          {
            title: "SCD Type 2 Expire-and-Insert Transaction (ANSI SQL)",
            description:
              "Atomically expires the old active row (non-overlapping end date) and inserts a new active surrogate-key row whenever a broker's city or tier changes.",
            language: "sql",
            code: `BEGIN;

-- Step 1: Expire currently active rows whose tracked attributes changed
UPDATE dim_broker_scd2 d
SET effective_to = DATE '2025-09-30',
    is_current   = 'N'
FROM stg_broker_clean s
WHERE d.broker_id = s.broker_id
  AND d.is_current = 'Y'
  AND (d.city <> s.city OR d.tier <> s.tier);

-- Step 2: Insert brand-new active version rows (new surrogate key generated)
INSERT INTO dim_broker_scd2 (broker_id, broker_name, city, tier, effective_from, effective_to, is_current)
SELECT s.broker_id, s.broker_name, s.city, s.tier,
       DATE '2025-10-01', DATE '9999-12-31', 'Y'
FROM stg_broker_clean s
LEFT JOIN dim_broker_scd2 d
       ON d.broker_id = s.broker_id AND d.is_current = 'Y'
WHERE d.broker_id IS NULL;   -- true for new brokers OR just-expired brokers

COMMIT;`,
            output: `UPDATE 1   -- Expired sk=158 (BRK-104, Bengaluru -> effective_to='2025-09-30', is_current='N')
INSERT 0 1 -- Inserted sk=204 (BRK-104, GIFT City -> effective_from='2025-10-01', effective_to='9999-12-31', is_current='Y')
COMMIT`
          },
          {
            title: "Currency Normalization, Surrogate Lookup & Conditional Pivot (SQL)",
            description:
              "Converts USD trades using the trade-date FX rate (never live rate), looks up active surrogate keys, and pivots BUY vs SELL INR turnover into columns.",
            language: "sql",
            code: `SELECT
    b.broker_sk,
    b.broker_name,
    SUM(CASE WHEN t.side = 'B' THEN t.qty * t.price * fx.inr_rate ELSE 0 END) AS buy_turnover_inr,
    SUM(CASE WHEN t.side = 'S' THEN t.qty * t.price * fx.inr_rate ELSE 0 END) AS sell_turnover_inr,
    COUNT(*) AS total_trades
FROM stg_trades_clean t
JOIN dim_broker_scd2 b
  ON t.broker_id = b.broker_id
 AND t.trade_date BETWEEN b.effective_from AND b.effective_to
JOIN dim_fx_rate fx
  ON fx.currency_code = t.currency_code
 AND fx.rate_date     = t.trade_date
GROUP BY b.broker_sk, b.broker_name
ORDER BY b.broker_sk;`,
            output: `broker_sk | broker_name      | buy_turnover_inr | sell_turnover_inr | total_trades
----------+------------------+------------------+-------------------+-------------
158       | Axis Cap Broking |     42500000.00  |      38100000.00  |         1240
204       | Axis Cap Broking |     19800000.00  |      21200000.00  |          615
(2 rows)  -- Pre-Oct trades map to sk=158 (Bengaluru); Oct+ trades map to sk=204 (GIFT City)!`
          }
        ],
        prosCons: {
          advantages: [
            "Surrogate keys decouple DW integrity from source-system key reuse, schema drift, and multi-source collisions.",
            "SCD Type 2 preserves mathematically exact point-in-time historical reporting without modifying historical fact rows.",
            "SCD Type 4 mini-dimensions prevent massive row explosion for high-churn banded attributes."
          ],
          disadvantages: [
            "SCD Type 2 multiplies dimension row counts and adds `BETWEEN` range-lookup complexity during fact loading.",
            "SCD Type 6 requires updating `current_*` columns across *every* prior version row whenever an entity changes.",
            "Incorrect date boundaries (`eff_to` overlapping `eff_from`) silently double-count fact metrics on joins."
          ],
          useCases: [
            "Tracking SEBI broker category/office changes over years while keeping historical trade attributions intact (SCD Type 2).",
            "Supporting both \"revenue by current region\" and \"revenue by region at trade time\" in one table (SCD Type 6).",
            "Tracking fast-changing retail investor AUM tiers and risk profiles across 50M accounts (SCD Type 4 mini-dimension)."
          ]
        },
        examPoints: [
          "**SCD Type 6 = Type 1 + Type 2 + Type 3** (`1 + 2 + 3 = 6`): adds a new row (2), carries `prev_*` column (3), and overwrites `current_*` across all history rows (1).",
          "**SCD Type 3 Limit**: Stores only a *fixed* number of prior values (typically current + 1 previous column); a third update overwrites the oldest history.",
          "**SCD Type 2 Requires Surrogate Keys** because the natural/business key repeats across versions (`BRK-104` appears in 3 rows).",
          "**Join Overlap Trap**: Setting `old.eff_to = new.eff_from` on an inclusive `BETWEEN` join duplicates every fact row whose date matches the change date!",
          "**Currency Conversion Rule**: Historical cross-border transactions must use the **transaction-date FX rate**, never today's live spot rate.",
          "**SCD Type 0 vs Type 1**: Type 0 **rejects/ignores** updates (retain original); Type 1 **overwrites** in place (no history)."
        ],
        quickRevision: [
          {
            id: "dwh-transformation-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which Slowly Changing Dimension (SCD) type combines overwriting the current-value column on all historical rows, inserting a new row with a new surrogate key, and storing the previous value column on the same row?",
            options: ["SCD Type 2", "SCD Type 3", "SCD Type 4", "SCD Type 6"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: SCD Type 2 only inserts a new version row with effective dates; it does not overwrite a `current_*` column across old rows or keep a `previous_*` column.",
              "Wrong: SCD Type 3 adds a `previous_*` column on the same row without inserting new version rows.",
              "Wrong: SCD Type 4 splits history or rapidly changing attributes into a separate history table / mini-dimension.",
              "Correct: SCD Type 6 is explicitly the hybrid `Type 1 + Type 2 + Type 3 = 6`, supporting both \"as-was\" and \"as-is\" analysis without self-joins."
            ],
            answer: "SCD Type 6",
            explanation:
              "Remember the arithmetic mnemonic: `1 (overwrite current) + 2 (new row) + 3 (previous column) = 6`."
          },
          {
            id: "dwh-transformation-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An investor dimension managed as **SCD Type 2** starts with 400,000 rows (average 250 bytes/row). Assume zero brand-new investors, and 15% of existing investors experience one tracked attribute change per year. Approximately how many rows and MB (decimal) exist after **4 years**?",
            options: [
              "460,000 rows, 115 MB",
              "640,000 rows, 160 MB",
              "700,000 rows, 175 MB",
              "800,000 rows, 200 MB"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 460,000 counts only 1 year of changes (60,000), not 4 years.",
              "Correct: Changes/year = `400,000 × 0.15 = 60,000` new version rows/year. Over 4 years = `4 × 60,000 = 240,000` new rows. Total = `400,000 + 240,000 = 640,000` rows × 250 B = 160,000,000 B = 160 MB.",
              "Wrong: 700,000 corresponds to 5 years of changes (`400k + 300k`), not 4.",
              "Wrong: 800,000 corresponds to a 25% annual change rate, not 15%."
            ],
            answer: "640,000 rows, 160 MB",
            explanation:
              "Linear SCD Type 2 growth: `400,000 + 4 × (400,000 × 0.15) = 640,000` rows. Multiplying by `250 bytes/row` yields `160 MB` (decimal)."
          },
          {
            id: "dwh-transformation-q3",
            type: "Code-Tracing",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An engineer expires `sk=158` (`eff_from='2025-04-01'`, **`eff_to='2025-10-01'`**) and inserts `sk=204` (`eff_from='2025-10-01'`, `eff_to='9999-12-31'`). There are 500 trades on `'2025-10-01'` totaling ₹10 Cr. What does the query below return for `'2025-10-01'`?",
            codeSnippet: {
              language: "sql",
              code: `SELECT COUNT(*) AS matched_rows, SUM(t.value_inr) AS total_inr
FROM stg_trades t
JOIN dim_broker_scd2 d
  ON t.broker_id = d.broker_id
 AND t.trade_date BETWEEN d.eff_from AND d.eff_to
WHERE t.trade_date = DATE '2025-10-01';`
            },
            options: [
              "500 rows, ₹10 Cr",
              "1,000 rows, ₹20 Cr (double-counted due to overlapping inclusive `BETWEEN`)",
              "0 rows, ₹0 Cr",
              "SQL throws a PRIMARY KEY violation error at query runtime"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Both `sk=158` and `sk=204` include `'2025-10-01'`, so every trade matches twice.",
              "Correct: `BETWEEN` is inclusive on both endpoints. Because `sk=158` ends on `'2025-10-01'` and `sk=204` starts on `'2025-10-01'`, each of the 500 trades joins to *both* rows → 1,000 rows and ₹20 Cr!",
              "Wrong: `'2025-10-01'` satisfies both ranges, never zero.",
              "Wrong: `SELECT ... JOIN` does not throw PK violations; it silently fans out matching rows."
            ],
            answer: "1,000 rows, ₹20 Cr (double-counted due to overlapping inclusive `BETWEEN`)",
            explanation:
              "Fix: Either set `eff_to = new_eff_from − 1 day` (`'2025-09-30'`) when using `BETWEEN`, OR use half-open predicates `t.trade_date >= d.eff_from AND t.trade_date < d.eff_to`."
          },
          {
            id: "dwh-transformation-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A depository has 30 million investor accounts. Attributes like `portfolio_balance_band` and `risk_tier` change monthly, while `PAN`, `name`, and `DOB` almost never change. Which SCD design best avoids inflating the 30-million-row table while preserving historical bands for reporting?",
            options: [
              "SCD Type 1 on the investor table",
              "SCD Type 3 keeping only `previous_band`",
              "SCD Type 4 using a small **mini-dimension** for banded volatile attributes linked via a separate FK on the fact table",
              "SCD Type 0 freezing the investor's risk tier permanently at signup"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Type 1 overwrites history, destroying historical balance/risk reporting.",
              "Wrong: Type 3 keeps only 1 previous snapshot, losing multi-year band trajectories.",
              "Correct: Splitting fast-changing banded attributes into a compact Type 4 mini-dimension keeps `dim_investor` stable while stamping each fact row with the investor's active `band_sk`.",
              "Wrong: Freezing risk tier at signup causes stale regulatory suitability reporting."
            ],
            answer:
              "SCD Type 4 using a small **mini-dimension** for banded volatile attributes linked via a separate FK on the fact table",
            explanation:
              "Kimball specifically recommends SCD Type 4 mini-dimensions whenever high-cardinality dimensions contain fast-changing banded attributes."
          },
          {
            id: "dwh-transformation-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Why do Data Warehouse architects strongly prefer **integer surrogate keys** over source-system natural keys (such as `broker_code` or `ISIN`) as primary keys in dimension tables?",
            options: [
              "Natural keys cannot be indexed by B-trees or columnar databases",
              "Surrogate keys shield the warehouse from source key reuse/renaming, allow multiple SCD Type 2 rows per business key, unify colliding multi-source IDs, and allow an `UNKNOWN` row (`-1`)",
              "Surrogate keys eliminate the need for foreign keys inside fact tables",
              "Surrogate keys automatically remove duplicate rows during ETL extraction"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Natural keys can be indexed, though wide strings consume more memory/storage than 4/8-byte integers.",
              "Correct: Surrogate keys decouple analytical history from OLTP lifecycle quirks, enable SCD Type 2 versioning, avoid cross-exchange ID collisions, and simplify `UNKNOWN` handling.",
              "Wrong: Fact tables still store foreign keys pointing to those surrogate keys.",
              "Wrong: Deduplication requires explicit key/matching logic during cleaning; generating new surrogate keys blindly would actually duplicate entities."
            ],
            answer:
              "Surrogate keys shield the warehouse from source key reuse/renaming, allow multiple SCD Type 2 rows per business key, unify colliding multi-source IDs, and allow an `UNKNOWN` row (`-1`)",
            explanation:
              "Natural keys remain stored as indexed lookup attributes (alongside the surrogate PK) for ETL joins and user searches, while fact tables reference the immutable integer surrogate key."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 4. DATA LOADING (ETL & ELT)
      // ------------------------------------------------------------------------
      {
        id: "dwh-loading",
        title: "Data Loading (ETL & ELT)",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "ETL / ELT Pipeline Engineering",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Data Loading", "ETL vs ELT", "Partitioning"],
        definition:
          "**Data loading** writes transformed analytical records (or raw extracted data, in **ELT**) into target warehouse dimensions and fact tables with strict **referential ordering, idempotency, partitioning, late-arriving data handling, and atomic rollback**—choosing between classic **ETL** (transform before load) and modern cloud **ELT** (load raw first, transform inside the cloud warehouse).",
        whyItExists:
          "Writing millions of rows into a live BI warehouse can break dashboards with half-loaded batches, double-count trades after network retries, violate foreign keys when facts arrive before master KYC rows, or waste terabytes scanning unpartitioned history. Proper load engineering guarantees every batch is atomic, fast, repeatable, and cost-efficient.",
        howItWorks:
          "1. **Initial (Historical) Load vs Incremental Load**:\n   - **Initial Load**: One-time bulk backfill of years of history; commonly disables secondary indexes/constraints during bulk load and rebuilds them afterward for 5–10× faster throughput.\n   - **Incremental Load**: Ongoing scheduled delta writes aligned to business **batch windows** (e.g., EOD settlement window `18:00–22:00 IST`).\n\n2. **Core Load Write Patterns**:\n   - **Append-Only**: Inserts immutable new events (e.g., executed equity trades). Fastest, never touches prior partitions.\n   - **Truncate-and-Load (Full Refresh)**: Wipes and reloads tiny reference dimensions (e.g., 50-row `dim_exchange`). `TRUNCATE` deallocates pages with minimal logging—vastly faster than `DELETE`.\n   - **Upsert / SQL `MERGE`**: Updates matched keys and inserts new ones (mutable statuses, SCD Type 1, accumulating snapshots).\n   - **Partition Swap / Delete-Insert**: Loads today's data into a staging partition, verifies row counts & sums, then atomically swaps it into the live table—**zero downtime** and instant rollback!\n\n3. **Strict Load Ordering**:\n   - **Dimensions FIRST, Facts SECOND.** Loading facts before dimensions breaks surrogate-key lookups and creates orphan foreign keys.\n\n4. **Late-Arriving Facts & Late-Arriving Dimensions**:\n   - **Early-Arriving Fact / Late-Arriving Dimension**: A trade arrives today for `BRK-777`, whose KYC master record arrives tomorrow. **Fix**: Never drop the trade! Insert an **inferred dimension member** (placeholder row `sk=9041`, `broker_id='BRK-777'`, `city='UNKNOWN'`, `is_inferred='Y'`), load the fact pointing to `9041`, and **update row `9041` in place** when KYC arrives tomorrow.\n   - **Late-Arriving Dimension**: An old KYC update dated `2025-07-01` arrives in December. **Fix**: Splice a new SCD Type 2 slice into the timeline (`2025-07-01..next_change−1`) and retroactively update affected `fact` rows' `broker_sk` for that window.\n\n5. **Partitioning & Pruning**:\n   - **Range** partitioning by `trade_date` (most common for facts), **List** by `exchange`/`region`, **Hash** for even distribution. Queries filtering directly on `trade_date >= '2025-12-01'` skip unrelated partitions (**partition pruning**), slashing I/O and cloud scan bills.\n\n6. **Idempotency, Retry & Rollback**:\n   - An **idempotent** load produces identical target state whether run **once or five times** for the same `batch_id` (achieved via `MERGE`, `DELETE WHERE batch_id = :id` + `INSERT` inside a transaction, or partition swap)—never blind `INSERT`!\n   - Audit control tables compare source vs target row count & `SUM(turnover_inr)` before publishing.\n\n7. **ETL vs ELT (Modern Cloud Warehouses)**:\n   - **ETL** transforms data on a dedicated middle-tier engine (Informatica, Talend, SSIS, Spark) *before* loading cleaned, schema-enforced data (**schema-on-write**) into an on-prem EDW. Essential when **PII/PCI masking** must occur *before* data touches shared storage (hybrid **EtLT**!).\n   - **ELT** extracts and loads **raw data directly** into an elastic cloud warehouse/lakehouse (Snowflake, BigQuery, Redshift, Databricks), then transforms in place via massively parallel **SQL / dbt** (**schema-on-read** / Medallion Bronze→Silver→Gold). Retains raw history for future re-transforms and scales compute elastically.",
        keyDetails: [
          "**Load Order Law**: Always load **Dimensions → Facts → Aggregated Cubes/Marts** so every fact finds a valid surrogate key.",
          "**Idempotency Test**: Re-running `Batch #2025-12-01` after a mid-job crash must leave row counts and `SUM(turnover)` **unchanged**—blind `INSERT` doubles financial totals!",
          "**Partition Pruning Trap**: Writing `WHERE YEAR(trade_date) = 2025` wraps the partition column in a function, **disabling partition pruning** and forcing a full-table scan! Write `WHERE trade_date >= '2025-01-01' AND trade_date < '2026-01-01'` instead.",
          "**Inferred Dimension Member**: When a trade precedes its master KYC row, create a stub dimension row (`is_inferred='Y'`) and patch it later rather than dropping a real financial transaction.",
          "**`TRUNCATE` vs `DELETE`**: `TRUNCATE` resets storage pointers instantly with minimal logging (great for full-refresh staging); `DELETE` logs row-by-row undo entries and triggers MVCC bloat.",
          "**EtLT Compliance Nuance**: Even cloud-first ELT teams insert a tiny pre-load **t** (redaction/tokenization of Aadhaar/PAN/card numbers) before landing raw data in shared cloud object storage."
        ],
        workedExample: {
          title: "Daily Partition Pruning I/O Savings & Late-Arriving Trade Load",
          scenario:
            "Part A — Partition Pruning Calculation:\n  `fact_equity_trades` holds 1 year (365 daily partitions) = 1.825 TB total (5.0 GB/day). On a cloud pay-per-scan warehouse charging $5/TB scanned, an analyst runs a 7-day compliance report:\n  - Unpartitioned / `WHERE YEAR(trade_date)` full scan: `1.825 TB × $5 = $9.13` per query (5–6 min).\n  - Partition-pruned (`WHERE trade_date >= '2025-12-01' AND trade_date < '2025-12-08'`): `7 × 5 GB = 35 GB = 0.035 TB × $5 = $0.18` per query (**98.08% less data scanned!**).\n\nPart B — Late-Arriving Fact Handling:\n  At `2025-12-01 23:05`, trade `T-8812` arrives referencing `BRK-777`, absent from `dim_broker_scd2`.\n  1. Loader creates inferred member: `sk=9041`, `broker_id='BRK-777'`, `city='UNKNOWN'`, `is_inferred='Y'`, `eff_from='1900-01-01'`.\n  2. Trade `T-8812` loads cleanly with `broker_sk=9041` (zero revenue/volume missing from Dec 1 report!).\n  3. On `2025-12-02 09:15`, KYC arrives (`Mumbai`, `Tier 1`). Loader updates `sk=9041` in place (`city='Mumbai'`, `is_inferred='N'`)—no fact rewrite needed!",
          expectedOutcome:
            "Daily range partitioning cuts scan volume by 98.08% for weekly queries, and inferred dimension members preserve 100% trade completeness when master KYC arrives late."
        },
        visual: {
          title: "Traditional On-Prem ETL vs Modern Cloud ELT Architecture",
          caption:
            "ETL transforms on dedicated middleware before loading (schema-on-write), whereas ELT lands raw data in elastic cloud storage and transforms inside the warehouse via SQL/dbt.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "etl_row",
                title: "Classic ETL (Transform Before Load — Schema-on-Write)",
                subtitle: "Best for strict PII masking & fixed-capacity on-prem EDWs",
                items: [
                  "1. Extract raw rows from OLTP/files",
                  "2. Transform on dedicated ETL server (Informatica/Spark/SSIS)",
                  "3. Load ONLY clean, aggregated data into EDW (raw discarded)"
                ],
                tone: "warn"
              },
              {
                id: "elt_row",
                title: "Modern Cloud ELT (Load Raw First — Schema-on-Read / Medallion)",
                subtitle: "Best for Snowflake, BigQuery, Redshift & Databricks Lakehouse",
                items: [
                  "1. Extract & Load raw JSON/Parquet directly to Bronze/Staging",
                  "2. Transform inside elastic cloud DW using parallel SQL / dbt",
                  "3. Retain immutable raw history to rebuild Gold marts anytime"
                ],
                tone: "success"
              },
              {
                id: "etlt_note",
                title: "Hybrid EtLT (Regulated Financial Best Practice)",
                subtitle: "Tiny pre-load 't' masks PAN/PII tokens before cloud landing",
                items: [
                  "Extract → Tokenize PII ('t') → Load Raw → Transform via SQL/dbt"
                ],
                tone: "accent"
              }
            ],
            links: [
              { from: "etl_row", to: "elt_row", label: "Cloud compute shift" },
              { from: "elt_row", to: "etlt_note", label: "Add compliance masking" }
            ]
          },
          components: [
            { label: "Classic ETL", desc: "Dedicated middle-tier server absorbs CPU load; keeps raw sensitive data out of the warehouse, but creates scaling bottlenecks." },
            { label: "Modern Cloud ELT", desc: "Pushes transformations down to elastic MPP cloud engines, slashes data movement, and keeps raw data for future AI/ML reuse." },
            { label: "Hybrid EtLT", desc: "Combines fast ELT with mandatory pre-load PII/PAN redaction for regulated institutions." }
          ],
          walkthroughSteps: [
            "In ETL, transformations execute before writing to disk in the target warehouse—changing a KPI later may require re-extracting old source history.",
            "In ELT, raw records land rapidly in the cloud warehouse (Bronze) and SQL/dbt jobs build Silver/Gold tables in parallel.",
            "Regulated entities frequently add a lightweight pre-load masking step ('EtLT') so sensitive PII never enters raw analytical zones."
          ]
        },
        extraVisuals: [
          {
            title: "Idempotent Partition-Swap Load Sequence",
            caption:
              "Dimensions load before facts; daily data is validated in a staging partition and atomically swapped so BI users never see partial loads.",
            spec: {
              kind: "sequence",
              actors: ["Orchestrator", "Dim Loader", "Stg Partition", "Live Fact", "Audit Table"],
              messages: [
                { step: 1, from: 0, to: 1, label: "Load Dimensions First", note: "SCD2 + Inferred Stubs", tone: "accent" },
                { step: 2, from: 1, to: 0, label: "Dims Committed (SKs Ready)", tone: "success" },
                { step: 3, from: 0, to: 2, label: "Bulk Load 2025-12-01 Slice", note: "Disable indexes if huge", tone: "neutral" },
                { step: 4, from: 2, to: 4, label: "Verify COUNT & SUM(turnover)", note: "Matches source?", tone: "warn" },
                { step: 5, from: 0, to: 3, label: "Atomic PARTITION SWAP", note: "Zero downtime / Idempotent", tone: "success" }
              ]
            },
            components: [
              { label: "Dim Loader", desc: "Resolves all surrogate keys and inserts inferred members before fact loading begins." },
              { label: "Stg Partition", desc: "Isolated daily partition (`2025-12-01`) invisible to BI users until validated." },
              { label: "Audit Table", desc: "Gates swap on exact row-count and turnover reconciliation." }
            ],
            walkthroughSteps: [
              "Step 1–2: Orchestrator commits dimension updates first so zero fact rows fail FK lookups.",
              "Step 3–4: Daily fact slice loads into staging and passes control-total verification.",
              "Step 5: Metadata pointer swap replaces the day's live partition atomically—re-running produces the exact same result."
            ]
          }
        ],
        comparisonTable: {
          title: "ETL vs ELT Comprehensive Comparison",
          headers: ["Dimension", "ETL (Extract-Transform-Load)", "ELT (Extract-Load-Transform)"],
          rows: [
            ["Where Transforms Run", "External middle-tier engine (Informatica, Spark, SSIS)", "Inside target cloud DW/Lakehouse (MPP SQL, dbt)"],
            ["Schema Timing", "Schema-on-Write (structured before load)", "Schema-on-Read / Layered (raw first, modeled later)"],
            ["Raw Data Retained?", "Usually no (only transformed output loaded)", "Yes (Bronze/raw layer supports future reprocessing)"],
            ["Compute Scaling", "Vertical/cluster scaling of separate ETL servers", "Instant elastic warehouse compute scaling"],
            ["Data Types Supported", "Primarily structured relational data", "Structured, semi-structured (JSON/XML) & unstructured"],
            ["PII / Compliance Handling", "Strong (mask/redact before entering DW)", "Needs pre-load masking (hybrid EtLT) or column policies"],
            ["Time to Ingest New Source", "Slower (must model schema upfront)", "Fast (land raw immediately, transform iteratively)"],
            ["Typical Stack", "On-prem Oracle/Teradata + Informatica/DataStage", "Snowflake / BigQuery / Redshift / Databricks + Airbyte + dbt"],
            ["Cost Model", "Upfront ETL licenses + dedicated server CapEx", "Pay-per-scan / compute credit OpEx (watch runaway SQL)"]
          ]
        },
        examples: [
          {
            title: "Idempotent Fact Load via SQL MERGE & Reconciliation",
            description:
              "Re-running `MERGE` for the same trade settlement batch safely updates existing rows and inserts missing ones without duplicating totals.",
            language: "sql",
            code: `-- Idempotent load into fact_settlements (unique grain: settlement_id)
MERGE INTO fact_settlements AS tgt
USING stg_settlements_clean AS src
   ON tgt.settlement_id = src.settlement_id
WHEN MATCHED AND tgt.net_amount_inr <> src.net_amount_inr THEN
    UPDATE SET
        tgt.net_amount_inr = src.net_amount_inr,
        tgt.status         = src.status,
        tgt.batch_id       = src.batch_id
WHEN NOT MATCHED THEN
    INSERT (settlement_id, trade_date, broker_sk, net_amount_inr, status, batch_id)
    VALUES (src.settlement_id, src.trade_date, src.broker_sk, src.net_amount_inr, src.status, src.batch_id);

-- Post-load audit reconciliation (must return diff = 0)
SELECT
    (SELECT SUM(net_amount_inr) FROM stg_settlements_clean) AS src_sum,
    (SELECT SUM(net_amount_inr) FROM fact_settlements
      WHERE trade_date = DATE '2025-12-01'
        AND batch_id = 'SET_20251201')                      AS tgt_sum;`,
            output: `MERGE 150000  -- Re-running the same batch yields MERGE 0 updates, 0 duplicate inserts!

src_sum         | tgt_sum
----------------+----------------
14829500000.00  | 14829500000.00   (diff = 0.00 -> PASS)`
          },
          {
            title: "Late-Arriving Fact: Inferred Dimension Stub & Backfill (SQL)",
            description:
              "Preserves trade `T-8812` immediately when `BRK-777` KYC has not yet arrived, then backfills the stub in place once KYC lands.",
            language: "sql",
            code: `-- Day 1 (2025-12-01 23:05): Insert inferred dimension stub before loading fact
INSERT INTO dim_broker_scd2 (broker_sk, broker_id, city, tier, is_inferred, effective_from, effective_to, is_current)
VALUES (9041, 'BRK-777', 'UNKNOWN', 'UNKNOWN', 'Y', DATE '1900-01-01', DATE '9999-12-31', 'Y');

-- Fact loads cleanly with broker_sk = 9041 (zero dropped turnover!)
INSERT INTO fact_equity_trades (trade_id, trade_date, broker_sk, turnover_inr)
VALUES ('T-8812', DATE '2025-12-01', 9041, 15400000.00);

-- Day 2 (2025-12-02 09:15): KYC feed arrives -> backfill stub in place!
UPDATE dim_broker_scd2
SET city = 'Mumbai', tier = 'Tier 1', is_inferred = 'N'
WHERE broker_id = 'BRK-777' AND is_inferred = 'Y';

SELECT f.trade_id, d.broker_id, d.city, d.is_inferred, f.turnover_inr
FROM fact_equity_trades f
JOIN dim_broker_scd2 d ON f.broker_sk = d.broker_sk
WHERE f.trade_id = 'T-8812';`,
            output: `trade_id | broker_id | city   | is_inferred | turnover_inr
---------+-----------+--------+-------------+-------------
T-8812   | BRK-777   | Mumbai | N           | 15400000.00`
          }
        ],
        prosCons: {
          advantages: [
            "Partition swap and idempotent `MERGE` enable zero-downtime retries and instant rollback of defective batches.",
            "Cloud ELT preserves raw history and accelerates onboarding of new semi-structured regulatory feeds.",
            "Inferred dimension members preserve 100% financial completeness even when master KYC lags behind trades."
          ],
          disadvantages: [
            "Poorly written ELT SQL without partition filters can trigger massive cloud scan bills.",
            "Raw cloud ELT lakes risk exposing sensitive PII unless access controls or pre-load EtLT masking are enforced.",
            "Late-arriving SCD Type 2 dimension slices require careful timeline splicing and selective fact-key updates."
          ],
          useCases: [
            "Atomic nightly partition replacement of clearing house equity trade facts with automated reconciliation.",
            "Cloud lakehouse pipelines ingesting raw JSON market-feed events via Airbyte and modeling Gold marts with dbt.",
            "Tokenizing Aadhaar/PAN fields pre-load (EtLT) before storing compliance logs in cloud object storage."
          ]
        },
        examPoints: [
          "**Strict Load Ordering**: Load **Dimensions → Facts → Pre-aggregated Marts/Cubes**.",
          "**ETL vs ELT Core Distinction**: **ETL** transforms on separate middleware *before* load (schema-on-write); **ELT** loads raw data *first* and transforms inside the cloud warehouse (schema-on-read / SQL-dbt pushdown).",
          "**EtLT Hybrid**: Adds a tiny pre-load masking step (`t`) to protect PII/PAN before raw data enters a cloud warehouse.",
          "**Idempotency**: Running the exact same load job multiple times produces the exact same target state (use `MERGE`, partition swap, or `DELETE+INSERT` inside a transaction—never blind `INSERT`).",
          "**Late-Arriving Fact**: Use an **inferred dimension member** (`is_inferred='Y'`), never drop the fact row!",
          "**Partition Pruning Trap**: Wrapping the partition key in a function (`WHERE YEAR(trade_date) = 2025`) **defeats partition pruning**; use explicit date range bounds instead."
        ],
        quickRevision: [
          {
            id: "dwh-loading-q1",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which statement accurately contrasts modern **ELT** against traditional **ETL**?",
            options: [
              "ELT discards raw data after transformation; ETL stores raw JSON blobs indefinitely in the data warehouse",
              "ELT loads raw data directly into the cloud data warehouse first and transforms it in place using warehouse compute (e.g., SQL/dbt), whereas ETL transforms on an external server before loading",
              "ELT cannot handle semi-structured data such as JSON or Parquet",
              "ELT completely removes the need for data quality checks or PII access controls"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: That is reversed — ELT retains raw data in a Bronze/raw layer, while classic ETL typically discards raw inputs after loading transformed outputs.",
              "Correct: Pushing transformations into an elastic MPP cloud warehouse (ELT) eliminates separate middleware bottlenecks and preserves raw history for future modeling.",
              "Wrong: ELT excels at semi-structured JSON/XML/Parquet because cloud warehouses parse them natively on read.",
              "Wrong: DQ validation and governance/masking remain mandatory in ELT (often via dbt tests and EtLT tokenization)."
            ],
            answer:
              "ELT loads raw data directly into the cloud data warehouse first and transforms it in place using warehouse compute (e.g., SQL/dbt), whereas ETL transforms on an external server before loading",
            explanation:
              "Cloud storage became cheap and warehouse compute became elastic, flipping the order from transform-before-load (ETL) to load-then-transform (ELT)."
          },
          {
            id: "dwh-loading-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A fact table holds 400 equal daily partitions totaling 2 TB (`5 GB/day`). A cloud query engine bills `$5 per TB` scanned. An analyst runs a 10-day report filtering properly with `trade_date >= '2025-11-01' AND trade_date < '2025-11-11'`. How much data is scanned and how much does the query cost compared to a full-table scan?",
            options: [
              "50 GB scanned ($0.25) vs 2,000 GB ($10.00) — 97.5% savings",
              "200 GB scanned ($1.00) vs 2,000 GB ($10.00) — 90.0% savings",
              "50 GB scanned ($2.50) vs 2,000 GB ($10.00) — 75.0% savings",
              "2,000 GB scanned ($10.00) because range predicates disable pruning"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: 10 partitions × 5 GB = 50 GB = 0.05 TB. Cost = `0.05 × $5 = $0.25`. Full scan = `2 TB × $5 = $10.00`. Savings = `(2000 − 50)/2000 = 97.5%`.",
              "Wrong: 200 GB represents 40 days, not 10 days.",
              "Wrong: 0.05 TB × $5/TB is $0.25, not $2.50 (off by 10×).",
              "Wrong: SARGable range predicates (`>=` and `<`) *enable* partition pruning; wrapping the key in a function disables it."
            ],
            answer: "50 GB scanned ($0.25) vs 2,000 GB ($10.00) — 97.5% savings",
            explanation:
              "Using a direct range filter on the partition key lets the engine skip 390 of 400 daily partitions, saving 97.5% of scan I/O and cost."
          },
          {
            id: "dwh-loading-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "At 23:00 IST, an exchange feed delivers a valid ₹15 Cr equity trade for broker `BRK-990`, whose KYC master record will not arrive until 09:00 IST the next morning. What is the **best-practice** DWH loading action?",
            options: [
              "Drop the trade silently and wait for tomorrow's full rerun",
              "Insert an **inferred dimension member** placeholder row for `BRK-990` (flagged `is_inferred='Y'`), load the trade pointing to its surrogate key, and update that row in place when KYC arrives",
              "Assign the trade randomly to the largest existing broker's surrogate key",
              "Abort the entire warehouse load and roll back all 10 million other trades"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Dropping a valid ₹15 Cr trade understates official exchange turnover and breaks reconciliation.",
              "Correct: Inferred (early-arriving fact) dimension members preserve referential integrity AND financial completeness immediately, then backfill cleanly without touching fact rows.",
              "Wrong: Assigning a trade to the wrong broker corrupts surveillance, brokerage, and compliance reports.",
              "Wrong: Halting 10M valid trades over one delayed master row violates morning SLA availability."
            ],
            answer:
              "Insert an **inferred dimension member** placeholder row for `BRK-990` (flagged `is_inferred='Y'`), load the trade pointing to its surrogate key, and update that row in place when KYC arrives",
            explanation:
              "Handling late-arriving dimensions via inferred stubs is the canonical Kimball pattern ensuring zero dropped financial facts and zero orphan FKs."
          },
          {
            id: "dwh-loading-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A nightly batch job crashed halfway after loading 400,000 of 1,000,000 trades. The on-call engineer re-ran the script below and the next morning's equity turnover jumped by **40%**. Why?",
            codeSnippet: {
              language: "sql",
              code: `INSERT INTO fact_equity_trades
SELECT trade_id, trade_date, broker_sk, turnover_inr
FROM stg_trades_20251201;`
            },
            options: [
              "The `SELECT` statement automatically ignored partition boundaries",
              "The load script is **non-idempotent**: blind `INSERT` duplicated the 400,000 rows already committed before the crash",
              "SQL `INSERT` triples values whenever run twice on the same date",
              "Staging tables automatically sort data in descending turnover order"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Partitioning does not cause 40% inflation by itself.",
              "Correct: Because the script neither wrapped the load in an atomic rollback, deleted existing `batch_id`/`trade_date` rows, nor used `MERGE`/partition swap, the retry appended the first 400,000 trades a second time (+40%).",
              "Wrong: Running a blind `INSERT` twice doubles inserted rows (here +400K on 1M = +40%), not triples them.",
              "Wrong: Sort order never changes `SUM(turnover_inr)`."
            ],
            answer:
              "The load script is **non-idempotent**: blind `INSERT` duplicated the 400,000 rows already committed before the crash",
            explanation:
              "Production loads must be idempotent: re-running a failed batch should use `MERGE`, atomic `DELETE+INSERT` inside a transaction, or partition swap."
          },
          {
            id: "dwh-loading-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Why does a regulated financial institution adopting cloud ELT frequently place a lightweight **'t'** step before loading (forming **EtLT**)?",
            options: [
              "To compress star-schema fact tables into normalized 3NF tables",
              "To mask, tokenize, or redact sensitive PII/PAN/payment data *before* raw records land in shared cloud warehouse storage",
              "To disable all SQL `GROUP BY` operations inside the cloud warehouse",
              "To avoid loading dimension tables before fact tables"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: EtLT does not force star schemas back into 3NF.",
              "Correct: Pre-load masking/tokenization ensures sensitive fields (PAN, Aadhaar, bank numbers) never sit exposed in raw cloud landing zones while preserving ELT agility for business transformations.",
              "Wrong: Cloud warehouses rely heavily on SQL `GROUP BY` for ELT transformations.",
              "Wrong: Referential load ordering (dimensions before facts) still applies."
            ],
            answer:
              "To mask, tokenize, or redact sensitive PII/PAN/payment data *before* raw records land in shared cloud warehouse storage",
            explanation:
              "EtLT keeps compliance-critical masking ahead of cloud persistence while pushing complex joins, aggregations, and business modeling into the warehouse."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 2: METADATA, OLAP DATA CUBES & DATA MARTS (3 concepts)
  // ============================================================================
  {
    id: "dwh-t-olap",
    title: "2. Metadata, OLAP Data Cubes & Data Marts",
    moduleId: "dwh-mod-olap",
    moduleTitle: "Module 2 · Metadata, OLAP Data Cubes & Data Marts",
    summary:
      "The structural backbone of enterprise BI: active/passive metadata repositories and column-level lineage, multidimensional OLAP cubes with cuboid lattice math and MOLAP/ROLAP/HOLAP engines, and dependent/independent/hybrid Data Marts vs Warehouses, Lakes, and Lakehouses.",
    concepts: [
      // ------------------------------------------------------------------------
      // 5. METADATA
      // ------------------------------------------------------------------------
      {
        id: "dwh-metadata",
        title: "Metadata, Lineage & Data Catalog",
        difficulty: "Beginner",
        estimatedReadMins: 10,
        subtopic: "Metadata, OLAP & Data Marts",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Metadata", "Data Lineage", "Data Catalog"],
        definition:
          "**Metadata** is structured **\"data about data\"**—the blueprint, dictionary, operational diary, and map of a data warehouse. It documents *where* data came from, *what* schemas and formulas define it, *who* owns it, *when* it last refreshed, and *which* downstream reports break if a column changes.",
        whyItExists:
          "Without metadata, a multi-terabyte warehouse degenerates into an undocumented black box: two teams compute \"Active Investor\" differently, engineers accidentally rename a source column and break 12 regulatory dashboards on filing day, and compliance auditors cannot trace a reported turnover figure back to the original exchange execution log.",
        howItWorks:
          "1. **Three Core Metadata Classifications**:\n   - **Technical Metadata**: Schema definitions, table/column names, data types, PK/FK constraints, indexes, partition keys, ETL source-to-target mappings, SQL/dbt transform scripts, and storage format.\n   - **Business Metadata**: Human-readable business glossary, KPI formulas (e.g., *Net Turnover = Gross Buy + Gross Sell − Cancelled*), data stewards/owners, SLAs, regulatory sensitivity/PII classification tags (`PAN`, `KYC_RESTRICTED`).\n   - **Operational (Process / Administrative) Metadata**: ETL job run history, start/end timestamps, rows read/inserted/rejected, error codes, currency/archival/purge status, query usage counts, and access audit logs.\n\n2. **Active vs Passive Metadata**:\n   - **Passive Metadata**: Manually entered documentation, spreadsheets, or wikis consulted occasionally. Quickly drifts out of sync with production pipelines.\n   - **Active Metadata**: Continuously harvested via APIs, SQL query logs, orchestrators, and CI/CD hooks, *and automatically drives action*—triggering anomaly alerts, blocking breaking PRs, auto-masking PII columns, retiring unused marts, and updating real-time lineage.\n\n3. **Metadata Repository Architectures**:\n   - **Centralized**: One unified repository serving the entire EDW—strong consistency, single point of lookup, potential governance bottleneck.\n   - **Decentralized**: Each Data Mart or tool maintains its own local catalog—fast autonomy, high risk of conflicting definitions.\n   - **Federated / Hybrid**: Core shared catalog syncs metadata via APIs from distributed engines (modern standard: **OpenLineage**, **DataHub**, **Apache Atlas**, **AWS Glue Catalog**, **Databricks Unity Catalog**).\n\n4. **Data Lineage — Forward vs Backward Tracing**:\n   - **Data Lineage** records the end-to-end graph (table-level AND **column-level**) from source fields → transformations → warehouse facts → BI dashboards.\n   - **Forward Lineage (Impact Analysis)**: Starts at an *upstream* source column and traces downstream—\"If NSE widens `settlement_type` from `VARCHAR(2)` to `VARCHAR(4)`, which ETL jobs and regulatory reports break?\"\n   - **Backward Lineage (Root-Cause Analysis)**: Starts at a *downstream* dashboard KPI and traces upstream—\"Why did Market Surveillance Alert #402 spike by 300%?\"\n\n5. **Data Catalog & Schema Evolution**:\n   - A **Data Catalog** adds searchable discovery, trust badges, owners, and lineage over the metadata repository.\n   - **Schema Evolution** governs change safely: *backward-compatible / additive* changes (adding a nullable column, widening `INT → BIGINT`) vs *breaking* changes (renaming, dropping, narrowing precision) managed via versioned schemas and CI lineage checks.",
        keyDetails: [
          "**Data vs Metadata**: Trade row `(T-101, 100 shares, ₹1,240)` is **data**; knowing `price` is `DECIMAL(12,2)`, refreshed at `06:15 IST`, owned by `Clearing Ops`, and represents `INR execution price` is **metadata**.",
          "**Exam Favorite Classification**: Data types/PK/ETL mappings = **Technical**; KPI glossary/steward/PII tag = **Business**; job runtime/row counts/purge dates/audit logs = **Operational**.",
          "**Active vs Passive**: Passive metadata *describes* passively (gets stale); active metadata *automatically collects and acts* (auto-lineage, CI breakage checks, PII policy enforcement).",
          "**Forward vs Backward Lineage**: Forward = **Impact Analysis** (upstream → downstream before making a change); Backward = **Root-Cause Analysis** (downstream KPI anomaly → upstream origin).",
          "**Column-Level > Table-Level Lineage**: Table-level lineage marks *every* downstream report impacted whenever *any* column changes; column-level lineage pinpoints the exact KPIs referencing `price` vs `remarks`.",
          "**Schema Evolution Trap**: Renaming a column or narrowing `DECIMAL(12,2)` → `DECIMAL(8,2)` is a **breaking change** requiring versioning or dual-write transition—metadata impact analysis catches it before deploy."
        ],
        workedExample: {
          title: "SEBI Regulatory Feed Schema-Change Impact Analysis",
          scenario:
            "Scenario: An exchange feed plans to modify `settlement_type` from `VARCHAR(2)` (`'T1'`, `'T2'`) to `VARCHAR(4)` (`'T+0'`, `'T+1'`).\n\nStep 1 — Forward Lineage (Impact Analysis) starting at `raw_exchange_trades.settlement_type`:\n  - Hop 1 (Staging): `stg_trades_clean.settlement_type` (`VARCHAR(2)` → **TRUNCATION RISK!**)\n  - Hop 2 (ETL Job): `job_fx_and_settle_enrich` (hardcoded `CASE WHEN settlement_type='T1'` → **WRONG BUCKET!**)\n  - Hop 3 (DWH Fact): `fact_equity_trades.settle_cycle_code` (`CHAR(2)` → **LOAD FAILURE!**)\n  - Hop 4 (Data Marts & Reports): 3 views (`v_daily_clearing`, `v_t0_exposure`, `v_broker_margin`) + 4 regulatory compliance dashboards.\n\nStep 2 — Backward Lineage (Root-Cause Analysis) on an unrelated alert:\n  - Surveillance dashboard shows `total_turnover_inr` dropped 40% → traces backward to `job_fx_and_settle_enrich` → `meta_etl_runs` operational metadata reveals `412,000 rows quarantined` due to missing FX rate for `2025-12-01`!",
          expectedOutcome:
            "Active column-level metadata prevents a silent truncation outage by surfacing all 10 affected downstream assets *before* deployment, and resolves the turnover alert in minutes via operational run metadata."
        },
        visual: {
          title: "End-to-End Column-Level Lineage & Active Metadata Repository",
          caption:
            "Technical, Business, and Operational metadata wrap every stage of the warehouse pipeline, powering both forward impact analysis and backward root-cause tracing.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "src_col",
                title: "Source Feed",
                subtitle: "raw_exchange_trades",
                items: [
                  "isin, qty, price",
                  "settlement_type VARCHAR(2)",
                  "Tech: schema + PK"
                ],
                tone: "warn"
              },
              {
                id: "etl_job",
                title: "Transform Job",
                subtitle: "job_fx_enrich (dbt/SQL)",
                items: [
                  "turnover = qty × price",
                  "Ops: 1.2M rows, 42s",
                  "Ops: 18 rejected rows"
                ],
                tone: "accent"
              },
              {
                id: "dwh_fact",
                title: "DWH Fact Table",
                subtitle: "fact_equity_trades",
                items: [
                  "turnover_inr DECIMAL(18,2)",
                  "Biz: KPI formula & SLA",
                  "Gov: PII = RESTRICTED"
                ],
                tone: "success"
              },
              {
                id: "bi_rep",
                title: "Regulatory Mart / BI",
                subtitle: "mart_surveillance",
                items: [
                  "Daily Turnover Dashboard",
                  "Broker Exposure Report",
                  "Biz Owner: Surveillance"
                ],
                tone: "neutral"
              }
            ],
            links: [
              { from: "src_col", to: "etl_job", label: "Forward Lineage (Impact)" },
              { from: "etl_job", to: "dwh_fact", label: "Column Map" },
              { from: "dwh_fact", to: "bi_rep", label: "Backward = Root Cause", bidirectional: true }
            ]
          },
          components: [
            { label: "Technical Metadata", desc: "Tracks data types (`VARCHAR(2)`, `DECIMAL(18,2)`), PK/FK keys, and column-level SQL transformation logic." },
            { label: "Business Metadata", desc: "Documents KPI definitions, ownership, SLA expectations, and PII/regulatory classifications." },
            { label: "Operational Metadata", desc: "Captures execution logs (`1.2M rows`, `42s`, `18 rejected`), freshness, and lineage timestamps." },
            { label: "Bidirectional Lineage", desc: "Forward traces assess schema-change blast radius; backward traces diagnose anomalous metrics." }
          ],
          walkthroughSteps: [
            "Every ingestion and dbt/SQL run emits column-level lineage edges and operational statistics into the active metadata repository.",
            "Before altering `settlement_type`, engineers traverse forward edges to list every impacted job, fact table, and compliance report.",
            "When a dashboard metric looks wrong, analysts trace backward to the exact ETL batch log and transformation rule."
          ]
        },
        extraVisuals: [
          {
            title: "Three-Branch Metadata Taxonomy in a DWH Repository",
            caption:
              "Every artifact in the warehouse metadata catalog maps cleanly to Technical, Business, or Operational metadata.",
            spec: {
              kind: "tree",
              viewBoxWidth: 760,
              viewBoxHeight: 300,
              nodes: [
                { id: "root", x: 380, y: 40, label: "Metadata Repository", sub: "Active Data Catalog", highlight: "accent" },
                { id: "tech", x: 140, y: 135, label: "Technical", sub: "For Engineers/ETL", highlight: "warn" },
                { id: "biz", x: 380, y: 135, label: "Business", sub: "For Analysts/Stewards", highlight: "success" },
                { id: "ops", x: 620, y: 135, label: "Operational", sub: "For Ops/Auditors", highlight: "accent" },
                { id: "t1", x: 140, y: 245, label: "Schemas & Types", sub: "PK/FK · SQL Maps", highlight: "warn" },
                { id: "b1", x: 380, y: 245, label: "Glossary & KPIs", sub: "Owners · PII Tags", highlight: "success" },
                { id: "o1", x: 620, y: 245, label: "Run Logs & SLA", sub: "Row Counts · Purge", highlight: "accent" }
              ],
              edges: [
                { from: "root", to: "tech", highlight: true },
                { from: "root", to: "biz", highlight: true },
                { from: "root", to: "ops", highlight: true },
                { from: "tech", to: "t1" },
                { from: "biz", to: "b1" },
                { from: "ops", to: "o1" }
              ]
            },
            components: [
              { label: "Technical Branch", desc: "Machine-readable schema, indexes, partition keys, and ETL transformation rules." },
              { label: "Business Branch", desc: "Shared vocabulary, KPI formulas, data stewards, and compliance sensitivity labels." },
              { label: "Operational Branch", desc: "Runtime telemetry, freshness timestamps, rejected row counts, and archival schedules." }
            ],
            walkthroughSteps: [
              "Technical metadata enables automation and query optimizers to parse and execute pipelines.",
              "Business metadata aligns non-technical executives and analysts on a single definition for every metric.",
              "Operational metadata proves SLA compliance and audit traceability during regulatory inspections."
            ]
          }
        ],
        comparisonTable: {
          title: "Technical vs Business vs Operational Metadata",
          headers: ["Dimension", "Technical Metadata", "Business Metadata", "Operational Metadata"],
          rows: [
            ["Primary Audience", "Data engineers, DBAs, ETL devs", "Analysts, business stewards, compliance", "SREs, ops teams, auditors"],
            ["Core Question", "How is data structured & built?", "What does this data mean & who owns it?", "Did pipelines run cleanly & when?"],
            ["Typical Examples", "DDL, types, PK/FK, ETL SQL, partitions", "Glossary, KPI formulas, PII tags, SLAs", "Run status, row counts, latency, errors"],
            ["Change Frequency", "On schema/pipeline deployments", "On policy or KPI governance changes", "Every pipeline run & query execution"],
            ["Failure If Missing", "Broken joins, silent type truncation", "Metric drift (2 teams, 2 numbers)", "Blind outages, failed SLA audits"]
          ]
        },
        examples: [
          {
            title: "Recursive Column-Level Forward Impact Analysis (SQL)",
            description:
              "Traverses a metadata lineage edge table using a recursive CTE to identify every downstream column affected if `raw_trades.settlement_type` changes.",
            language: "sql",
            code: `WITH RECURSIVE impact AS (
    SELECT src_asset, tgt_asset, transform_job, 1 AS hop
    FROM meta_data_lineage
    WHERE src_asset = 'raw_trades.settlement_type'
    UNION ALL
    SELECT l.src_asset, l.tgt_asset, l.transform_job, i.hop + 1
    FROM meta_data_lineage l
    JOIN impact i ON l.src_asset = i.tgt_asset
    WHERE i.hop < 10
)
SELECT hop, src_asset, tgt_asset, transform_job
FROM impact
ORDER BY hop, tgt_asset;`,
            output: `hop | src_asset                     | tgt_asset                          | transform_job
----+-------------------------------+------------------------------------+------------------------
1   | raw_trades.settlement_type    | stg_trades_clean.settlement_type   | job_clean_trades
2   | stg_trades_clean.settlement_t | fact_equity_trades.settle_cycle    | job_fx_and_settle
3   | fact_equity_trades.settle_cyc | mart_clearing.t0_exposure_pct      | dbt_clearing_summary
3   | fact_equity_trades.settle_cyc | rpt_sebi_settlement_audit.cycle    | bi_reg_filing_export
(4 rows)  -- Blast radius mapped BEFORE deploying the breaking schema change!`
          },
          {
            title: "Active Metadata Catalog Manifest (YAML-style Text)",
            description:
              "Illustrative OpenLineage/DataHub catalog entry combining technical schema, business steward, PII sensitivity, and operational freshness SLA.",
            language: "text",
            code: `asset: warehouse.gold.fact_equity_trades
owner: surveillance-data-steward@exchange.internal
classification: CONFIDENTIAL_REGULATORY
freshness_sla: "Daily by 07:30 IST"
columns:
  - name: turnover_inr
    type: DECIMAL(18,2)          # Technical metadata
    kpi_term: "Gross Turnover"   # Business metadata
    formula: "qty * price * trade_date_fx_rate"
    pii: false
  - name: investor_pan_token
    type: CHAR(16)
    pii: true
    policy: "MASK_FOR_NON_COMPLIANCE_ROLES"
last_run:                        # Operational metadata
  batch_id: "EOD_20251201"
  rows_loaded: 12450810
  rows_quarantined: 18
  status: SUCCESS`,
            output: `[CATALOG CHECK] Schema valid | PII policy attached to investor_pan_token
[LINEAGE SYNC]  4 upstream sources -> 12 downstream BI assets indexed
[SLA STATUS]    GREEN (loaded at 06:42 IST, 48 min ahead of 07:30 IST SLA)`
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates conflicting KPI definitions across business and regulatory departments.",
            "Column-level impact analysis prevents breaking schema deploys before they reach production.",
            "Operational metadata speeds incident root-cause analysis and simplifies compliance audits."
          ],
          disadvantages: [
            "Passive catalogs rot quickly unless wired into automated CI/CD and orchestrator hooks.",
            "Building accurate column-level lineage across legacy SQL procedures and external scripts is non-trivial.",
            "Overly centralized governance approvals can slow small exploratory analytics teams."
          ],
          useCases: [
            "Tracing a disputed regulatory turnover metric back to exact source exchange records and ETL runs.",
            "Auto-tagging PII columns (`PAN`, `demat_id`) and enforcing dynamic column masking policies.",
            "Alerting downstream report owners automatically when an upstream feed delays past SLA or alters column width."
          ]
        },
        examPoints: [
          "**3 Metadata Types**: **Technical** (schemas, types, PK/FK, ETL mappings), **Business** (glossary, KPI formulas, owners, PII tags), **Operational** (job status, row counts, timestamps, purge/archive schedules).",
          "**Active vs Passive**: Passive = static documentation; Active = continuously collected AND automates alerts/policies/lineage.",
          "**Impact Analysis vs Root-Cause Analysis**: **Forward lineage** = impact analysis (what breaks downstream?); **Backward lineage** = root-cause analysis (where did this bad value originate?).",
          "**Centralized vs Decentralized vs Hybrid**: Modern enterprise platforms use **federated/hybrid** catalogs (e.g., DataHub, Apache Atlas, Unity Catalog, Glue) so local tools feed one searchable graph.",
          "**Metric Drift**: Without shared business metadata, different teams publish incompatible definitions of the same KPI.",
          "**Schema Evolution**: Adding a nullable column is *backward-compatible*; dropping, renaming, or narrowing a column's type/precision is a *breaking change*."
        ],
        quickRevision: [
          {
            id: "dwh-metadata-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In a data warehouse metadata repository, logs recording ETL job start/end timestamps, total rows rejected, purge schedules, and query execution counts are classified as:",
            options: [
              "Business metadata",
              "Technical metadata",
              "Operational (Process / Administrative) metadata",
              "Multidimensional fact metadata"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Business metadata covers KPI formulas, business glossary terms, data stewards, and ownership.",
              "Wrong: Technical metadata defines table structures, column data types, PK/FK constraints, indexes, and ETL transformation rules.",
              "Correct: Runtime execution statistics, error/reject counts, freshness timestamps, archival/purge schedules, and usage logs are all **operational metadata**.",
              "Wrong: 'Multidimensional fact metadata' is not one of the three standard DWH metadata classes."
            ],
            answer: "Operational (Process / Administrative) metadata",
            explanation:
              "Remember the trio: **Technical** (structure & code), **Business** (meaning & ownership), **Operational** (execution, quality, lifecycle & usage)."
          },
          {
            id: "dwh-metadata-q2",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An upstream clearing vendor announces it will narrow `commission_amt` from `DECIMAL(12,2)` to `DECIMAL(8,2)`. The data architect runs a metadata traversal starting from `raw_clearing.commission_amt` to list every ETL job, fact table, and report that could fail or truncate. What is this analysis called?",
            options: [
              "Data profiling",
              "Forward lineage / Impact analysis",
              "Dimensional slicing",
              "Backward root-cause imputation"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Data profiling inspects actual data distributions (nulls, min/max, outliers) inside a dataset.",
              "Correct: Walking downstream edges from a source column to identify all affected jobs, tables, and dashboards before applying a schema change is **forward lineage (impact analysis)**.",
              "Wrong: Slicing is an OLAP cube query operation fixing one dimension to a constant value.",
              "Wrong: Backward lineage traces upstream from a bad report metric to find its root cause; here the trace starts at the source change."
            ],
            answer: "Forward lineage / Impact analysis",
            explanation:
              "Upstream → Downstream = **Forward Lineage / Impact Analysis**. Downstream → Upstream = **Backward Lineage / Root-Cause Analysis**."
          },
          {
            id: "dwh-metadata-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "What distinguishes **Active Metadata** from **Passive Metadata** in a modern data warehouse platform?",
            options: [
              "Active metadata stores data rows themselves, whereas passive metadata stores only column names",
              "Active metadata is continuously harvested and automatically triggers governance actions (alerts, PII masking, CI breakage checks), whereas passive metadata is static manual documentation",
              "Active metadata applies only to MOLAP cubes; passive metadata applies only to flat CSV files",
              "Passive metadata updates automatically on every SQL query, while active metadata is edited once a year in spreadsheets"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Metadata always describes data; neither stores business fact rows.",
              "Correct: Passive metadata sits statically in wikis/spreadsheets and goes stale; active metadata streams telemetry continuously and feeds automation (policy enforcement, anomaly alerts, auto-lineage).",
              "Wrong: Both concepts apply across warehouses, lakes, and lakehouses.",
              "Wrong: Those behaviors are reversed."
            ],
            answer:
              "Active metadata is continuously harvested and automatically triggers governance actions (alerts, PII masking, CI breakage checks), whereas passive metadata is static manual documentation",
            explanation:
              "The shift from passive catalogs (manual documentation) to active metadata platforms lets organizations automate lineage, SLA alerting, and security tagging at scale."
          },
          {
            id: "dwh-metadata-q4",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Given lineage edges `(A → B)`, `(B → C)`, `(B → D)`, and `(D → E)`, how many downstream assets (excluding `A` itself) are returned by a recursive forward impact query starting from `src_asset = 'A'`?",
            codeSnippet: {
              language: "text",
              code: `meta_data_lineage edges:
  A -> B
  B -> C
  B -> D
  D -> E`
            },
            options: ["2 (B, C)", "3 (B, C, D)", "4 (B, C, D, E)", "5 (A, B, C, D, E)"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Misses `D` (at hop 2) and `E` (at hop 3).",
              "Wrong: Misses transitive dependency `E` reached via `B → D → E`.",
              "Correct: Hop 1 reaches `B`; Hop 2 reaches `C` and `D`; Hop 3 reaches `E`. Total downstream assets = 4 (`B, C, D, E`).",
              "Wrong: `A` is the starting source node; the query returns `tgt_asset`, so `A` is not counted among downstream targets."
            ],
            answer: "4 (B, C, D, E)",
            explanation:
              "A recursive CTE traverses transitive lineage edges across all hops: `A → B` (hop 1), `B → C` & `B → D` (hop 2), `D → E` (hop 3) = 4 impacted targets."
          },
          {
            id: "dwh-metadata-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "**Assertion (A):** Column-level lineage is strictly more precise than table-level lineage for schema-change impact analysis.\n**Reason (R):** Table-level lineage marks every report reading *any* column of a table as impacted, even when those reports never touch the altered column.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "Both A and R are false"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Table-level lineage causes noisy false alarms when an unrelated column changes; column-level lineage pinpoints only the exact assets reading the modified field.",
              "Wrong: R directly explains why A is true.",
              "Wrong: R is true—table-level edges cannot distinguish which columns a query projects.",
              "Wrong: Both A and R are accurate statements."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation:
              "If a 60-column `fact_trades` table updates a single unused `remarks` column, table-level lineage falsely alerts dozens of teams; column-level lineage shows zero impact."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 6. DATA CUBE & OLAP OPERATIONS
      // ------------------------------------------------------------------------
      {
        id: "dwh-data-cube",
        title: "Data Cube & OLAP Operations (MOLAP / ROLAP / HOLAP)",
        difficulty: "Advanced",
        estimatedReadMins: 15,
        subtopic: "Metadata, OLAP & Data Marts",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Data Cube", "OLAP", "MOLAP", "ROLAP", "HOLAP"],
        definition:
          "A **data cube** models quantitative **measures** (e.g., equity turnover, share volume) across `n` analytical **dimensions** (e.g., Time, Sector, Exchange, Broker), enabling interactive **OLAP (Online Analytical Processing)** exploration—**Roll-up, Drill-down, Slice, Dice, and Pivot**—via precomputed lattices of **cuboids**.",
        whyItExists:
          "Flat 2D tables make multi-dimensional \"what-if\" and hierarchical analysis clumsy and slow (e.g., *\"Compare Q1–Q2 NSE banking vs IT turnover by broker tier\"*). Data cubes organize facts along natural business hierarchies so executives get sub-second answers across slices and roll-ups instead of scanning billions of raw rows on every click.",
        howItWorks:
          "1. **Dimensions, Concept Hierarchies & Measures**:\n   - **Dimensions**: Qualitative slicing axes (`Time`, `Security`, `Exchange`, `Broker`).\n   - **Concept Hierarchy**: Ordered abstraction levels inside a dimension—either **schema hierarchy** (`Day → Month → Quarter → Year`, `Stock → Sub-Sector → Sector`) or **set-grouping hierarchy** (turnover bands `Low / Mid / High`).\n   - **3 Categories of Aggregate Measures (Exam Favorite!)**:\n     - **Distributive**: Aggregating partitions independently and combining yields exact result → **`SUM`, `COUNT`, `MIN`, `MAX`**.\n     - **Algebraic**: Computed from a bounded fixed number of distributive stats → **`AVG = SUM / COUNT`**, **`STDDEV`**, **`VARIANCE`**, **`MIN_N` / `TOP-k`**.\n     - **Holistic**: *NO* fixed-size summary suffices; requires full underlying data (or approximate sketches like HyperLogLog) → **`MEDIAN`**, **`MODE`**, **`PERCENTILE`**, **`COUNT(DISTINCT investor_id)`**!\n\n2. **The 5 Core OLAP Operations**:\n   - **Roll-up (Drill-up)**: Aggregates upward by *climbing a concept hierarchy* (`Day → Quarter`) or *dropping a dimension* (`Time × Sector × Exchange → Time × Sector`). Granularity decreases.\n   - **Drill-down**: Reverse of roll-up—*descends a hierarchy* (`Quarter → Month → Day`) or *introduces a new dimension*. Granularity increases.\n   - **Slice**: Performs an **equality selection on 1 dimension**, producing a lower-dimensional sub-cube (`n → n − 1`), e.g., `WHERE exchange = 'NSE'` turns a 3D cube into a 2D matrix.\n   - **Dice**: Selects subsets/ranges across **2 or more dimensions**, yielding a smaller sub-cube of the *same* dimensionality (`n`), e.g., `quarter IN ('Q1','Q2') AND sector IN ('IT','Bank') AND exchange = 'NSE'`.\n   - **Pivot (Rotate)**: Reorients cube axes for presentation (e.g., swaps rows and columns from `Sector × Quarter` to `Quarter × Sector`). **Values and granularity remain completely unchanged!**\n   - *(Extras: **Drill-across** queries multiple fact tables sharing conformed dimensions; **Drill-through** jumps down to base raw SQL/OLTP rows.)*\n\n3. **Lattice of Cuboids & EXACT Counting Formulas**:\n   - An `n`-dimensional cube forms a lattice from the **Base Cuboid (`n`-D, finest grain)** up to the **Apex Cuboid (`0`-D, `ALL` grand total)**.\n   - **Without Concept Hierarchies** (each dimension is either present or `ALL` = 2 choices): Total cuboids = **`2^n`**, and count of `k`-D cuboids = **`C(n, k)`**.\n   - **With Concept Hierarchies** (where dimension `i` has **`Lᵢ` non-apex hierarchy levels**, *not* counting `ALL`): Total cuboids = **`∏(i=1 to n) (Lᵢ + 1)`**! *(Always read exam wording carefully: if `ALL` is already included in `Lᵢ`, do NOT add `+ 1` twice!)*\n   - **Materialization Trade-Off**: *Full materialization* precomputes all cuboids (fastest queries, huge disk/build cost—curse of dimensionality); *No materialization* stores only base cuboid (min space, slow roll-ups); *Partial materialization* stores high-benefit / iceberg cuboids (`HAVING COUNT(*) >= min_sup`).\n\n4. **OLAP Server Architectures**:\n   - **MOLAP (Multidimensional OLAP)**: Stores precomputed cube arrays directly in proprietary multidimensional engines (sparse array compression). **Fastest read latency**, compact for dense cubes, *poor scalability* on very high-cardinality sparse dimensions.\n   - **ROLAP (Relational OLAP)**: Stores base data in relational Star/Snowflake tables; translates OLAP operations into dynamic SQL `GROUP BY` / `CUBE` / `ROLLUP`. **Highest scalability** and leverages existing RDBMS security, *slower* multi-join aggregations.\n   - **HOLAP (Hybrid OLAP)**: Combines both—**summary/aggregate cubes in MOLAP** for sub-second dashboards, **granular base rows in ROLAP** for drill-through scalability!",
        keyDetails: [
          "**Two Cuboid Formulas**: Without hierarchies = **`2^n`**; With hierarchies (`Lᵢ` = levels *excluding* `ALL`) = **`∏(i=1 to n) (Lᵢ + 1)`**.",
          "**SQL `CUBE` vs `ROLLUP` Count**: `GROUP BY CUBE(a,b,c)` emits **`2³ = 8`** grouping sets; `GROUP BY ROLLUP(a,b,c)` emits **`3 + 1 = 4`** hierarchical grouping sets (prefix totals only: `(a,b,c)`, `(a,b)`, `(a)`, `()`).",
          "**Slice vs Dice Trap**: **Slice** fixes **1 dimension** (reduces dimension count `n → n−1`); **Dice** filters **2+ dimensions** (sub-cube of same dimension count `n`).",
          "**Holistic Roll-Up Trap**: You **cannot** compute `MEDIAN` or `COUNT(DISTINCT investor_id)` for a Quarter simply by summing or averaging monthly results—they are **holistic**!",
          "**Algebraic `AVG` Trap**: Never compute `AVG(daily_avg)`; always roll up **`SUM(turnover) / SUM(trade_count)`** (weighted average).",
          "**Sparsity & Cube Explosion**: A 3D cube of `365 days × 2,000 stocks × 500 brokers` defines `365,000,000` theoretical cells—most empty! High cardinality favors ROLAP/HOLAP over pure MOLAP.",
          "**Pivot Does NOT Aggregate**: Rotating axes changes visual orientation only; total cell values stay identical."
        ],
        workedExample: {
          title: "Equity Turnover 3D Cube: Cuboid Lattice Math & Measure Roll-Up",
          scenario:
            "Consider a 3D Equity Turnover cube: `(Time, Sector, Exchange)`.\n\nPart A — Cuboids WITHOUT Hierarchies (`n = 3`):\n  Total = `2³ = 8` cuboids:\n  - 3-D Base (`C(3,3)=1`): `(Time, Sector, Exchange)`\n  - 2-D (`C(3,2)=3`): `(Time, Sector)`, `(Time, Exchange)`, `(Sector, Exchange)`\n  - 1-D (`C(3,1)=3`): `(Time)`, `(Sector)`, `(Exchange)`\n  - 0-D Apex (`C(3,0)=1`): `()` (`ALL` grand total)\n  Check: `1 + 3 + 3 + 1 = 8 ✓`\n\nPart B — Cuboids WITH Concept Hierarchies:\n  - `Time`: `Day → Month → Quarter → Year` (`L₁ = 4` non-apex levels → `4 + 1 = 5` choices incl. `ALL`)\n  - `Sector`: `Stock → Sub-Sector → Sector` (`L₂ = 3` → `3 + 1 = 4` choices)\n  - `Exchange`: `Segment → Exchange` (`L₃ = 2` → `2 + 1 = 3` choices)\n  Total cuboids = `5 × 4 × 3 = 60` cuboids!\n\nPart C — Algebraic `AVG` Roll-Up Check:\n  - Day 1: 1 block trade of ₹100 Cr (`SUM=100, CNT=1, AVG=100`)\n  - Day 2: 100 retail trades of ₹10 Cr each (`SUM=1000, CNT=100, AVG=10`)\n  - Wrong naive `AVG(100, 10)` = **`₹55.00 Cr`**!\n  - Correct algebraic `(100 + 1000) / (1 + 100)` = `1100 / 101` = **`₹10.89 Cr`**!",
          expectedOutcome:
            "Exact cuboid counts (`8` flat vs `60` hierarchical) quantify precomputation blow-up, while algebraic `SUM/COUNT` avoids the classic 5× average-of-averages error."
        },
        visual: {
          title: "2D Sliced & Rolled-Up Equity Turnover Cube (Exchange = 'NSE', ₹ Cr)",
          caption:
            "Slicing the 3D cube on `Exchange = 'NSE'` leaves a 2D `Sector × Quarter` matrix with row/column marginals (1-D cuboids) and the apex grand total (`₹1,840 Cr`).",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["IT", "Bank", "Pharma", "ALL (Qtr)"],
            colHeaders: ["Q1", "Q2", "Q3", "Q4", "ALL (Sector)"],
            cells: [
              [
                { value: "120", highlight: "accent" },
                { value: "150", highlight: "accent" },
                { value: "130" },
                { value: "200" },
                { value: "600", highlight: "warn" }
              ],
              [
                { value: "210", highlight: "accent" },
                { value: "240", highlight: "accent" },
                { value: "190" },
                { value: "260" },
                { value: "900", highlight: "warn" }
              ],
              [
                { value: "70" },
                { value: "80" },
                { value: "100" },
                { value: "90" },
                { value: "340", highlight: "warn" }
              ],
              [
                { value: "400", highlight: "warn" },
                { value: "470", highlight: "warn" },
                { value: "420", highlight: "warn" },
                { value: "550", highlight: "warn" },
                { value: "1,840", highlight: "success" }
              ]
            ],
            footnote:
              "Blue cells = Dice sub-cube (`Quarter ∈ {Q1, Q2}`, `Sector ∈ {IT, Bank}`, `Exchange = 'NSE'`). Amber = 1-D roll-ups. Green = 0-D Apex slice total (`₹1,840 Cr`)."
          },
          components: [
            { label: "Slice (`Exchange = 'NSE'`)", desc: "Reduces the 3D cube to this 2D `Sector × Quarter` cross-tab." },
            { label: "Dice (Blue 2×2 Block)", desc: "Filters simultaneously on Quarter `{Q1,Q2}`, Sector `{IT,Bank}`, and Exchange `'NSE'` (`∑ = ₹720 Cr`)." },
            { label: "Roll-Up Marginals (Amber)", desc: "Row totals sum across Quarters (`IT = 600`); column totals sum across Sectors (`Q1 = 400`)." },
            { label: "Pivot", desc: "Swapping rows (Sectors) and columns (Quarters) rotates this matrix without altering any number." }
          ],
          walkthroughSteps: [
            "Start from the 3D Base Cuboid `(Day, Stock, Segment)` and roll up along hierarchies to `(Quarter, Sector, Exchange)`.",
            "Slice by `Exchange = 'NSE'` to fix one axis and view the 2D `Sector × Quarter` grid.",
            "Dice to `{Q1, Q2} × {IT, Bank}` (blue cells) to zoom into first-half tech & banking turnover (`120 + 150 + 210 + 240 = ₹720 Cr`).",
            "Read amber marginals for 1-D totals and the green corner cell (`₹1,840 Cr`) for the grand NSE annual total."
          ]
        },
        extraVisuals: [
          {
            title: "3D Lattice of Cuboids (n = 3 → 2³ = 8 Cuboids)",
            caption:
              "Every arrow represents a Roll-up (climbing upward toward 0-D Apex `ALL`) or Drill-down (descending downward toward the 3-D Base Cuboid).",
            spec: {
              kind: "graph",
              directed: true,
              viewBoxWidth: 760,
              viewBoxHeight: 340,
              nodes: [
                { id: "apex", x: 380, y: 40, label: "0-D: ALL", sub: "Apex Cuboid", highlight: "success" },
                { id: "t", x: 180, y: 125, label: "1-D: (Time)", sub: "C(3,1)=3", highlight: "warn" },
                { id: "s", x: 380, y: 125, label: "1-D: (Sector)", sub: "C(3,1)=3", highlight: "warn" },
                { id: "e", x: 580, y: 125, label: "1-D: (Exchange)", sub: "C(3,1)=3", highlight: "warn" },
                { id: "ts", x: 180, y: 215, label: "2-D: (Time, Sector)", sub: "C(3,2)=3", highlight: "accent" },
                { id: "te", x: 380, y: 215, label: "2-D: (Time, Exch)", sub: "C(3,2)=3", highlight: "accent" },
                { id: "se", x: 580, y: 215, label: "2-D: (Sector, Exch)", sub: "C(3,2)=3", highlight: "accent" },
                { id: "base", x: 380, y: 300, label: "3-D: (Time, Sector, Exch)", sub: "Base Cuboid", highlight: "success" }
              ],
              edges: [
                { from: "base", to: "ts", highlight: true },
                { from: "base", to: "te", highlight: true },
                { from: "base", to: "se", highlight: true },
                { from: "ts", to: "t" },
                { from: "ts", to: "s" },
                { from: "te", to: "t" },
                { from: "te", to: "e" },
                { from: "se", to: "s" },
                { from: "se", to: "e" },
                { from: "t", to: "apex" },
                { from: "s", to: "apex" },
                { from: "e", to: "apex" }
              ]
            },
            components: [
              { label: "0-D Apex Cuboid (`ALL`)", desc: "Highest abstraction: a single grand-total cell across all dimensions." },
              { label: "1-D & 2-D Intermediate Cuboids", desc: "Partial roll-ups formed by dropping 2 or 1 dimensions respectively (`3 + 3 = 6` cuboids)." },
              { label: "3-D Base Cuboid", desc: "Most granular cuboid containing every combination of `(Time, Sector, Exchange)`." }
            ],
            walkthroughSteps: [
              "Follow edges upward from `3-D Base` to roll up by dropping one dimension per level.",
              "Notice `1 + 3 + 3 + 1 = 8 = 2³` total cuboids without hierarchies (Pascal's Triangle row 3!).",
              "Adding concept hierarchies multiplies each dimension's levels `(Lᵢ + 1)`—rapidly driving cuboid counts into dozens or thousands."
            ]
          }
        ],
        comparisonTable: {
          title: "MOLAP vs ROLAP vs HOLAP Server Architectures",
          headers: ["Feature", "MOLAP", "ROLAP", "HOLAP"],
          rows: [
            ["Storage Engine", "Multidimensional array cube", "Relational DB (Star/Snowflake)", "Summary in MOLAP + detail in ROLAP"],
            ["Query Latency", "Fastest (precomputed arrays)", "Moderate–Slow (dynamic SQL joins)", "Fast for summaries; moderate drill-through"],
            ["Data Scalability", "Low–Medium (cube explosion)", "Very High (TB–PB RDBMS/MPP)", "High (detail stays relational)"],
            ["Sparsity Handling", "Needs sparse compression", "Stores only existing rows naturally", "Efficient (aggregates compressed)"],
            ["Load / Rebuild Time", "Long (precomputation batch)", "Fast (incremental row loads)", "Moderate (refresh summary layer)"],
            ["SQL Flexibility", "Proprietary MDX / cube APIs", "Full ANSI SQL analytics", "MDX/BI summaries + SQL detail"],
            ["Best Fit", "Small–medium dense finance cubes", "Massive granular trade ledgers", "Executive BI + drill-down to raw trades"]
          ]
        },
        examples: [
          {
            title: "SQL `CUBE` (2ⁿ Grouping Sets) vs `ROLLUP` + `GROUPING()`",
            description:
              "Computes cuboids directly in ROLAP SQL and uses `GROUPING(col)` to distinguish a super-aggregate `ALL` row (`1`) from an actual source `NULL` (`0`).",
            language: "sql",
            code: `-- Generates 2^2 = 4 cuboids: (quarter, sector), (quarter), (sector), ()
SELECT
    CASE WHEN GROUPING(quarter) = 1 THEN 'ALL' ELSE quarter END AS quarter,
    CASE WHEN GROUPING(sector)  = 1 THEN 'ALL' ELSE sector  END AS sector,
    SUM(turnover_cr) AS turnover_cr
FROM fact_equity_summary
WHERE exchange = 'NSE' AND quarter IN ('Q1', 'Q2') AND sector IN ('IT', 'Bank')
GROUP BY CUBE(quarter, sector)
ORDER BY GROUPING(quarter), quarter, GROUPING(sector), sector;`,
            output: `quarter | sector | turnover_cr
--------+--------+------------
Q1      | Bank   |      210.00
Q1      | IT     |      120.00
Q1      | ALL    |      330.00   -- 1-D Roll-up: Q1 across IT+Bank
Q2      | Bank   |      240.00
Q2      | IT     |      150.00
Q2      | ALL    |      390.00   -- 1-D Roll-up: Q2 across IT+Bank
ALL     | Bank   |      450.00   -- 1-D Roll-up: Bank across Q1+Q2
ALL     | IT     |      270.00   -- 1-D Roll-up: IT across Q1+Q2
ALL     | ALL    |      720.00   -- 0-D Apex total for the Dice sub-cube
(9 rows across 4 cuboids)`
          },
          {
            title: "Algebraic Roll-Up: Weighted `AVG` vs Wrong Naive `AVG(daily_avg)`",
            description:
              "Demonstrates why storing `SUM` and `COUNT` enables exact algebraic roll-up while averaging pre-aggregated daily averages produces severe distortion.",
            language: "sql",
            code: `-- daily_stats: ('2025-12-01', sum=100, cnt=1, avg=100), ('2025-12-02', sum=1000, cnt=100, avg=10)
SELECT
    ROUND(AVG(daily_avg_cr), 2)                          AS wrong_naive_avg_cr,
    ROUND(SUM(sum_turnover_cr) / SUM(trade_cnt), 2)      AS correct_algebraic_avg_cr
FROM daily_trade_stats;`,
            output: `wrong_naive_avg_cr | correct_algebraic_avg_cr
-------------------+-------------------------
             55.00 |                    10.89
(1 row)  -- Naive average is inflated 5x because Day 1 had only 1 block trade!`
          }
        ],
        prosCons: {
          advantages: [
            "Enables intuitive, sub-second multidimensional exploration (slice, dice, roll-up, drill-down, pivot).",
            "Distributive and algebraic measures allow incremental cuboid maintenance without scanning raw history.",
            "HOLAP strikes an optimal balance between executive dashboard speed and petabyte-scale drill-through."
          ],
          disadvantages: [
            "Full cuboid materialization suffers exponential growth (`2^n` or `∏(Lᵢ + 1)`) and severe data sparsity.",
            "Holistic measures (`MEDIAN`, `COUNT(DISTINCT)`) cannot be accurately rolled up from pre-aggregated child cuboids.",
            "MOLAP batch cube rebuilds lag behind real-time streaming trading updates."
          ],
          useCases: [
            "Executive sector/exchange/time equity turnover dashboards with instant quarter-to-day drill-down.",
            "Regulatory margin and brokerage concentration cubes rolled up across zones, brokers, and investor categories.",
            "Financial planning & variance cubes combining MOLAP summary speed with ROLAP transaction drill-through (HOLAP)."
          ]
        },
        examPoints: [
          "**Exact Cuboid Formulas**: Flat cube = **`2^n`**; With concept hierarchies (`Lᵢ` non-apex levels excluding `ALL`) = **`∏(Lᵢ + 1)`**.",
          "**`CUBE` vs `ROLLUP`**: `CUBE(a,b,c)` → **`2³ = 8`** grouping sets; `ROLLUP(a,b,c)` → **`3 + 1 = 4`** grouping sets (strict prefix hierarchy).",
          "**Measure Taxonomy**: Distributive (`SUM, COUNT, MIN, MAX`), Algebraic (`AVG, STDDEV, VARIANCE`), Holistic (`MEDIAN, MODE, PERCENTILE, COUNT(DISTINCT)`).",
          "**5 OLAP Operations**: Roll-up (coarser/drop dim), Drill-down (finer/add dim), **Slice** (equality on **1** dim → `n−1` dims), **Dice** (filter **2+** dims → same `n` dims), **Pivot** (rotate axes, data unchanged).",
          "**`GROUPING(col)`** returns `1` for super-aggregate `ALL` rows and `0` for real data values (including genuine source `NULL`s).",
          "**MOLAP** = fastest/precomputed arrays, **ROLAP** = scalable relational SQL, **HOLAP** = summaries in MOLAP + granular detail in ROLAP."
        ],
        quickRevision: [
          {
            id: "dwh-data-cube-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A 4-dimensional regulatory data cube has these concept hierarchies (levels shown exclude `ALL`):\n• `Time`: Day → Month → Quarter → Year (4 levels)\n• `Location`: Branch → City → State (3 levels)\n• `Security`: Stock → Sector (2 levels)\n• `Broker`: Broker (1 level, no hierarchy)\nHow many total cuboids exist in the cuboid lattice (including Base and Apex)?",
            options: ["16", "24", "60", "120"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `2⁴ = 16` ignores all concept hierarchies completely.",
              "Wrong: `4 × 3 × 2 × 1 = 24` forgets the `+ 1` (`ALL` option) on every dimension!",
              "Wrong: 60 only multiplies the first 3 dimensions (`5 × 4 × 3 = 60`), omitting `Broker` (`1 + 1 = 2`).",
              "Correct: Using `∏(Lᵢ + 1)` with `ALL` counted per dimension: `(4 + 1) × (3 + 1) × (2 + 1) × (1 + 1) = 5 × 4 × 3 × 2 = 120` cuboids!"
            ],
            answer: "120",
            explanation:
              "Each dimension offers `Lᵢ` specific granularity levels plus `ALL`, yielding `∏(Lᵢ + 1) = 5 × 4 × 3 × 2 = 120` total cuboids."
          },
          {
            id: "dwh-data-cube-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which pair contains ONLY **holistic** aggregate measures (measures that CANNOT be computed exactly from any fixed-size summary stored in lower-level cuboids)?",
            options: [
              "`SUM` and `MIN`",
              "`AVG` and `STDDEV`",
              "`MEDIAN` and `COUNT(DISTINCT investor_id)`",
              "`MAX` and `COUNT(*)`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: Both `SUM` and `MIN` are **distributive** measures.",
              "Wrong: Both `AVG` (`SUM/COUNT`) and `STDDEV` (from `SUM`, `SUM(x²)`, `COUNT`) are **algebraic** measures.",
              "Correct: Neither `MEDIAN` nor exact `COUNT(DISTINCT)` has a bounded-size summary allowing exact merging of child cuboids (e.g., an investor active in both Jan and Feb must be counted once in Q1, not twice!).",
              "Wrong: Both `MAX` and `COUNT(*)` are **distributive** measures."
            ],
            answer: "`MEDIAN` and `COUNT(DISTINCT investor_id)`",
            explanation:
              "Distributive = direct merge (`SUM, COUNT, MIN, MAX`); Algebraic = bounded formula (`AVG, STDDEV, VARIANCE`); Holistic = full data or probabilistic sketch (`MEDIAN, MODE, COUNT(DISTINCT)`)."
          },
          {
            id: "dwh-data-cube-q3",
            type: "Scenario",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Starting from a 3D cube `(Quarter, Sector, Exchange)`, an analyst filters to `Exchange = 'NSE'` (producing a 2D table), then swaps `Quarter` from rows to columns without changing any figures. Which two OLAP operations were performed in order?",
            options: [
              "Dice, then Drill-down",
              "Slice, then Pivot (Rotate)",
              "Roll-up, then Slice",
              "Drill-across, then Dice"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Dice filters on 2+ dimensions; Drill-down increases granularity instead of rotating axes.",
              "Correct: Equality selection on **one** dimension (`Exchange = 'NSE'`) reduces 3D → 2D (**Slice**), and swapping rows/columns reorients axes without changing data (**Pivot/Rotate**).",
              "Wrong: Roll-up aggregates upward along a hierarchy rather than selecting one exchange.",
              "Wrong: Drill-across combines multiple fact tables; neither step references a second fact table."
            ],
            answer: "Slice, then Pivot (Rotate)",
            explanation:
              "**Slice** = single-dimension equality selection (`n → n−1`); **Pivot** = axis rotation leaving values untouched."
          },
          {
            id: "dwh-data-cube-q4",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Compare the number of grouping sets (cuboids) generated by `GROUP BY CUBE(a, b, c, d)` versus `GROUP BY ROLLUP(a, b, c, d)` in SQL:",
            options: [
              "CUBE = 16, ROLLUP = 5",
              "CUBE = 16, ROLLUP = 4",
              "CUBE = 8, ROLLUP = 5",
              "CUBE = 15, ROLLUP = 4"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `CUBE` generates all `2⁴ = 16` subsets of `(a,b,c,d)`. `ROLLUP` generates `4 + 1 = 5` prefix levels: `(a,b,c,d)`, `(a,b,c)`, `(a,b)`, `(a)`, and `()`.",
              "Wrong: `ROLLUP` includes the empty grand-total set `()` as well, so `n + 1 = 5`, not `4`.",
              "Wrong: 8 is `2³`, not `2⁴`.",
              "Wrong: `CUBE` includes the `()` apex cuboid too (`16`, not `15`)."
            ],
            answer: "CUBE = 16, ROLLUP = 5",
            explanation:
              "For `n` columns without hierarchies: `CUBE` produces **`2^n`** grouping sets (power set); `ROLLUP` produces **`n + 1`** hierarchical prefixes (including grand total `()`)."
          },
          {
            id: "dwh-data-cube-q5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A clearing corporation wants **sub-second executive summaries** across 10M daily trades *plus* full scalability to **drill down to raw individual trade rows** across 5 years (12 billion rows) without exploding array storage. Which OLAP architecture fits BEST?",
            options: ["Pure MOLAP", "HOLAP (Hybrid OLAP)", "DOLAP on desktop spreadsheets", "No-materialization CSV files"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Storing 12 billion granular sparse trade rows in pure MOLAP arrays causes severe cube explosion and slow batch rebuilds.",
              "Correct: **HOLAP** stores compact, frequently queried summary aggregations in MOLAP for sub-second response while keeping 12B detailed rows in scalable relational tables (ROLAP) for drill-through.",
              "Wrong: Desktop OLAP cannot store or query 12 billion rows.",
              "Wrong: Raw CSV scans lack indexing, compression, and sub-second OLAP speed."
            ],
            answer: "HOLAP (Hybrid OLAP)",
            explanation:
              "HOLAP captures the best of both worlds: MOLAP speed for aggregated roll-ups and ROLAP scalability for deep atomic drill-through."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 7. DATA MART & ENTERPRISE ARCHITECTURES
      // ------------------------------------------------------------------------
      {
        id: "dwh-data-mart",
        title: "Data Mart & DW / Data Lake / Lakehouse Architectures",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Metadata, OLAP & Data Marts",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Data Mart", "Inmon vs Kimball", "Data Lakehouse"],
        definition:
          "A **Data Mart** is a **subject-oriented, department-scoped subset** of an enterprise analytical architecture (e.g., Market Surveillance Mart, Clearing Mart, Broker Compliance Mart) tailored to one business team's KPIs, security boundaries, and sub-second BI queries.",
        whyItExists:
          "Querying an enterprise-wide warehouse holding every division's raw history slows departmental dashboards, exposes sensitive cross-team data unnecessarily, and forces analysts to wade through hundreds of unrelated tables. Data Marts deliver fast, curated, access-controlled insights—provided they share **conformed dimensions** so the organization avoids conflicting silos.",
        howItWorks:
          "1. **Three Types of Data Marts**:\n   - **Dependent Data Mart**: Fed exclusively *from* a centralized Enterprise Data Warehouse (EDW). Guarantees a **single version of truth**, zero duplicate ETL to OLTP, and clean governance—aligns with **Top-Down (Inmon)**.\n   - **Independent Data Mart**: Built directly *from* operational OLTP sources for one department (e.g., standalone Compliance DB). Fast initial launch, **HIGH risk of \"data silos / stovepipes\"** and conflicting KPI definitions across teams!\n   - **Hybrid Data Mart**: Combines governed EDW data *with* external/ad-hoc operational or vendor feeds (e.g., mixing internal EDW trades with real-time social sentiment or third-party ESG ratings).\n\n2. **Top-Down (Bill Inmon) vs Bottom-Up (Ralph Kimball)**:\n   - **Inmon Top-Down — Corporate Information Factory (CIF)**: Build one enterprise-wide, **3NF-normalized EDW** first → derive **dependent dimensional Data Marts** downstream. Strong enterprise consistency & zero redundancy; *slow, expensive upfront delivery*.\n   - **Kimball Bottom-Up — Data Warehouse Bus Architecture**: Deliver **dimensional Star-schema Data Marts** iteratively one business process at a time → integrate them seamlessly into a logical EDW using **Conformed Dimensions** (`dim_date`, `dim_broker`, `dim_security`) and the **Enterprise Bus Matrix**. *Faster business ROI & intuitive BI queries*; requires strict discipline to keep dimensions conformed!\n\n3. **Enterprise Bus Matrix & Drill-Across**:\n   - Matrix rows = **business processes** (each becomes a fact table/mart); columns = **conformed dimensions**; marks (`●`) show which dimensions connect to each process.\n   - Two Data Marts sharing conformed dimensions can answer cross-process questions via **drill-across**—aggregate each fact table *independently* to the shared grain in CTEs, then join on conformed keys (never join raw facts directly or you hit a **fan-out / chasm trap**!).\n\n4. **Modern Data Platform Spectrum**:\n   - **Data Mart**: Small, departmental, structured, dimensional BI.\n   - **Data Warehouse (EDW)**: Enterprise-wide, structured, **schema-on-write**, curated history for BI/regulatory reporting.\n   - **Data Lake**: Cheap object storage (S3/ADLS/GCS) holding raw structured + semi-structured + unstructured data (logs, PDFs, audio, tick JSON) using **schema-on-read**—ideal for ML/data science, *but without catalog/governance it degrades into an unusable **Data Swamp**!*.\n   - **Data Lakehouse**: Unifies Lake + Warehouse by layering **open ACID table formats** (**Delta Lake, Apache Iceberg, Apache Hudi**)—schema enforcement, updates/deletes, time travel, and fast SQL/BI performance—directly over low-cost cloud object storage (typically via **Bronze → Silver → Gold Medallion** layers, where Gold tables act as Data Marts!).",
        keyDetails: [
          "**Dependent = From EDW; Independent = From OLTP Directly; Hybrid = EDW + External/Operational Feeds.**",
          "**Inmon vs Kimball Mnemonic**: **Inmon = Top-Down = 3NF EDW → Dependent Marts**; **Kimball = Bottom-Up = Dimensional Star Marts united by Conformed Dimensions & Bus Matrix**.",
          "**Data Swamp Warning**: A Data Lake lacking metadata catalog, schema validation, quality checks, and lifecycle governance rapidly turns into an unsearchable **Data Swamp**.",
          "**Lakehouse Secret Sauce**: Open table formats (**Delta Lake / Apache Iceberg / Hudi**) add **ACID transactions, time travel, and schema enforcement** onto cheap object storage—serving both BI marts and ML!",
          "**Chasm / Fan-Out Trap**: Never directly `JOIN fact_trades f JOIN fact_margin_calls m ON f.broker_sk = m.broker_sk`! Multiply `100 trades × 5 margin calls = 500 rows` (massive double-counting!). Always **pre-aggregate each fact independently** to `(broker_sk, month_sk)` first, then join.",
          "**Conformed Dimension Power**: Both Surveillance Mart and Finance Mart must share the *exact* same `dim_investor` active-flag rule and `dim_date` fiscal calendar, or board reports contradict each other."
        ],
        workedExample: {
          title: "Resolving Siloed KPI Drift with Conformed Dimensions & Drill-Across",
          scenario:
            "Illustrative mismatch caused by **Independent Data Marts**:\n  - Surveillance Mart builds its own `local_investor` table counting any investor with a trade in the last **180 days** → reports **1.20M Active Investors**.\n  - Retail Growth Mart pulls directly from CRM counting any account with ≥1 login or trade in **365 days** → reports **2.15M Active Investors**.\n  - Leadership receives two contradictory regulatory filings for Q3!\n\nFix via **Kimball Enterprise Bus Matrix + Conformed `dim_investor`**:\n  1. Standardize `dim_investor` (canonical definition + separate flags `is_traded_180d`, `is_active_kyc_365d`).\n  2. Both marts share identical `investor_sk`, `broker_sk`, and `date_sk`.\n  3. **Drill-Across Check** (avoiding fan-out): For `BRK-104` in Dec 2025, `fact_trades` has **3 trades** totaling `₹45 Cr`, and `fact_margin_calls` has **2 calls** totaling `₹1.2 Cr`.\n     - WRONG direct join: `3 × 2 = 6 rows` → sums turn into `₹90 Cr` (2×!) and `₹3.6 Cr` (3×!)!\n     - CORRECT separate-CTE drill-across: `₹45 Cr` turnover alongside `₹1.2 Cr` margin calls!",
          expectedOutcome:
            "Conformed dimensions eliminate departmental KPI contradiction, while pre-aggregated CTE drill-across prevents 2×/3× fact-to-fact fan-out inflation."
        },
        visual: {
          title: "Enterprise Data Warehouse Bus Matrix (SEBI / Exchange Processes)",
          caption:
            "Rows represent core business processes (Data Marts / Fact Tables); columns represent shared Conformed Dimensions enabling drill-across queries without silos.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Equity Trades", "Margin Calls", "Broker KYC", "MF Redemption"],
            colHeaders: ["dim_date", "dim_investor", "dim_broker", "dim_security", "dim_exchange", "dim_amc"],
            cells: [
              [
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "—" }
              ],
              [
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "—" },
                { value: "●", highlight: "accent" },
                { value: "—" }
              ],
              [
                { value: "●", highlight: "success" },
                { value: "—" },
                { value: "●", highlight: "success" },
                { value: "—" },
                { value: "●", highlight: "accent" },
                { value: "—" }
              ],
              [
                { value: "●", highlight: "success" },
                { value: "●", highlight: "success" },
                { value: "—" },
                { value: "●", highlight: "accent" },
                { value: "—" },
                { value: "●", highlight: "warn" }
              ]
            ],
            footnote:
              "● = Conformed dimension shared across business processes. `dim_date` is universal; `dim_amc` applies exclusively to Mutual Fund Redemption."
          },
          components: [
            { label: "Rows (Business Processes)", desc: "Each row maps to an atomic fact table / departmental Data Mart delivered iteratively." },
            { label: "Conformed Columns (`●`)", desc: "Shared master dimensions (`dim_date`, `dim_broker`, `dim_investor`) guaranteeing consistent definitions everywhere." },
            { label: "Process-Specific Dim (`dim_amc`)", desc: "Dimensions used by only one business process do not clutter unrelated marts." }
          ],
          walkthroughSteps: [
            "List every core analytical process vertically before building the first mart.",
            "Identify shared conformed dimensions horizontally so teams agree once on `dim_broker` and `dim_date`.",
            "Build marts incrementally (Kimball Bottom-Up)—every new mart snaps seamlessly onto existing conformed dimensions."
          ]
        },
        extraVisuals: [
          {
            title: "Dependent (Inmon) vs Independent vs Hybrid / Lakehouse Mart Flows",
            caption:
              "How data flows into Data Marts determines whether teams enjoy a single version of truth or suffer conflicting stovepipe silos.",
            spec: {
              kind: "architecture-flow",
              layout: "vertical",
              boxes: [
                {
                  id: "dep",
                  title: "Dependent Data Mart (Inmon Top-Down)",
                  subtitle: "Single Version of Truth · Longer Initial Build",
                  items: ["OLTP Sources → 3NF Enterprise DW → Dependent Marts (Surveillance, Finance)"],
                  tone: "success"
                },
                {
                  id: "ind",
                  title: "Independent Data Mart (Siloed Stovepipes)",
                  subtitle: "Fast Departmental Start · High Metric Drift Risk",
                  items: ["OLTP Sources → Standalone Surveillance Mart (own ETL) + Separate Finance Mart"],
                  tone: "error"
                },
                {
                  id: "hyb",
                  title: "Hybrid / Lakehouse Medallion Architecture",
                  subtitle: "EDW / Silver + External Feeds → Gold Data Marts",
                  items: ["Bronze (Raw Lake) → Silver (Cleaned Conformed + ACID) → Gold (Star Marts + ESG API)"],
                  tone: "accent"
                }
              ],
              links: [
                { from: "dep", to: "hyb", label: "Adds unstructured/external flexibility" },
                { from: "ind", to: "hyb", label: "Eliminates silos via Silver governance" }
              ]
            },
            components: [
              { label: "Dependent Mart", desc: "Always sourced downstream from the central EDW; eliminates redundant source extraction." },
              { label: "Independent Mart", desc: "Direct OLTP-to-mart pipelines cause duplicate load on production and contradictory KPIs." },
              { label: "Hybrid / Lakehouse", desc: "Enriches governed Silver/EDW tables with external feeds over open ACID formats (Delta/Iceberg)." }
            ],
            walkthroughSteps: [
              "Dependent marts centralize cleaning and conformance in one EDW before serving departments.",
              "Independent marts bypass the EDW, multiplying source load and diverging business definitions.",
              "Modern Lakehouse Medallion layers merge Data Lake scale with Gold-layer Data Mart governance."
            ]
          }
        ],
        comparisonTable: {
          title: "Data Mart vs Data Warehouse vs Data Lake vs Data Lakehouse",
          headers: ["Dimension", "Data Mart", "Data Warehouse (EDW)", "Data Lake", "Data Lakehouse"],
          rows: [
            ["Scope", "Single dept / business subject", "Enterprise-wide", "Enterprise-wide (raw pool)", "Enterprise-wide (BI + AI)"],
            ["Data Types", "Structured (curated)", "Structured (relational/star)", "Structured, JSON, images, logs", "Structured, semi- & unstructured"],
            ["Schema Approach", "Schema-on-write", "Schema-on-write", "Schema-on-read", "Hybrid (Bronze read / Gold write)"],
            ["Storage Format", "RDBMS / MPP / OLAP", "Proprietary DW / columnar", "Raw object store (CSV/Parquet)", "Open ACID (Delta/Iceberg/Hudi)"],
            ["ACID & Updates", "Yes", "Yes", "No (immutable raw files)", "Yes (ACID, upsert, time travel)"],
            ["Primary Users", "Dept analysts & BI tools", "Execs, BI, regulatory reporting", "Data scientists, ML engineers", "BI, SQL analysts, ML & streaming"],
            ["Storage Cost", "Highest per TB (curated)", "High (compute + storage)", "Lowest (cheap object store)", "Low (object storage pricing)"],
            ["Key Failure Mode", "Silos if independent", "Slow/rigid for unstructured data", "Data Swamp without governance", "Open-format tuning complexity"]
          ]
        },
        examples: [
          {
            title: "Safe Drill-Across Query Across Two Conformed Marts (SQL)",
            description:
              "Aggregates `mart_trade_summary` and `mart_margin_calls` independently to `(broker_sk, month_sk)` before joining—preventing fact-to-fact fan-out double counting.",
            language: "sql",
            code: `WITH trade_agg AS (
    SELECT broker_sk, month_sk, COUNT(*) AS trade_cnt, SUM(turnover_inr) AS turnover_inr
    FROM mart_trade_summary
    WHERE month_sk = 202512
    GROUP BY broker_sk, month_sk
),
margin_agg AS (
    SELECT broker_sk, month_sk, COUNT(*) AS call_cnt, SUM(shortfall_inr) AS shortfall_inr
    FROM mart_margin_calls
    WHERE month_sk = 202512
    GROUP BY broker_sk, month_sk
)
SELECT
    b.broker_name,
    COALESCE(t.trade_cnt, 0)     AS trade_cnt,
    COALESCE(t.turnover_inr, 0)  AS turnover_inr,
    COALESCE(m.call_cnt, 0)      AS margin_call_cnt,
    COALESCE(m.shortfall_inr, 0) AS shortfall_inr
FROM trade_agg t
FULL OUTER JOIN margin_agg m
  ON t.broker_sk = m.broker_sk AND t.month_sk = m.month_sk
JOIN dim_broker b
  ON b.broker_sk = COALESCE(t.broker_sk, m.broker_sk);`,
            output: `broker_name      | trade_cnt | turnover_inr | margin_call_cnt | shortfall_inr
-----------------+-----------+--------------+-----------------+--------------
Axis Cap Broking |         3 | 450000000.00 |               2 |   12000000.00
HDFC Sec Ltd     |         8 | 890000000.00 |               0 |          0.00
(2 rows)  -- Exact totals; zero Cartesian fan-out!`
          },
          {
            title: "Building a Dependent Gold Data Mart from a Silver Layer (SQL)",
            description:
              "Creates a department-scoped Surveillance Mart (`gold_mart_surveillance`) downstream of the governed warehouse/Silver layer with strict role-level scoping.",
            language: "sql",
            code: `CREATE TABLE gold_mart_surveillance_daily AS
SELECT
    d.date_sk,
    b.broker_id,
    s.sector_name,
    COUNT(*)                             AS flagged_trade_cnt,
    SUM(f.turnover_inr)                  AS flagged_turnover_inr
FROM silver_fact_equity_trades f
JOIN dim_date d     ON f.trade_date_sk = d.date_sk
JOIN dim_broker b   ON f.broker_sk     = b.broker_sk
JOIN dim_security s ON f.security_sk   = s.security_sk
WHERE f.is_anomaly = 'Y'
  AND d.trade_date >= DATE '2025-12-01'
GROUP BY d.date_sk, b.broker_id, s.sector_name;`,
            output: `CREATE TABLE 48  -- 48 broker-sector-day summary rows ready for Surveillance BI
                 -- Notice: zero PII columns exposed; single source of truth from Silver layer.`
          }
        ],
        prosCons: {
          advantages: [
            "Dependent Data Marts deliver fast departmental query speeds and clean RBAC scoping with a single version of truth.",
            "Kimball Bus Matrix lets organizations ship business value incrementally while maintaining cross-process conformance.",
            "Lakehouse platforms eliminate maintaining separate Data Lakes (ML) and Data Warehouses (BI) over duplicate copies."
          ],
          disadvantages: [
            "Independent Data Marts quickly fracture definitions and place redundant extraction load on source OLTP systems.",
            "Inmon top-down EDWs require high upfront budget and months before delivering the first executive dashboard.",
            "Data Lakes without metadata governance and schema validation rapidly rot into Data Swamps."
          ],
          useCases: [
            "Building a restricted Market Surveillance Mart sourced from the enterprise clearing warehouse (Dependent Mart).",
            "Integrating internal trade history with external vendor ESG/sentiment APIs (Hybrid Mart).",
            "Consolidating raw exchange tick JSON, PDF filings, and Gold Star-schema BI marts on Delta/Iceberg (Lakehouse)."
          ]
        },
        examPoints: [
          "**3 Mart Types**: **Dependent** (from EDW), **Independent** (directly from OLTP → silos!), **Hybrid** (EDW + external/operational feeds).",
          "**Inmon vs Kimball**: **Inmon** = **Top-Down**, 3NF Enterprise DW first → dependent marts; **Kimball** = **Bottom-Up**, dimensional Star marts first → integrated via **conformed dimensions** & **Enterprise Bus Matrix**.",
          "**Data Swamp** = an ungoverned Data Lake lacking cataloging, lineage, and quality controls.",
          "**Data Lakehouse** = Data Lake storage cost + Data Warehouse ACID/SQL via open table formats (**Delta Lake, Apache Iceberg, Apache Hudi**).",
          "**Medallion Pattern**: Bronze (raw) → Silver (cleaned/conformed) → Gold (curated Data Marts/BI aggregates).",
          "**Drill-Across Rule**: Always **pre-aggregate each fact table separately** to the conformed grain before joining—never directly join two raw fact tables!"
        ],
        quickRevision: [
          {
            id: "dwh-data-mart-q1",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which contrast accurately separates **Bill Inmon's Top-Down** approach from **Ralph Kimball's Bottom-Up** approach to data warehousing?",
            options: [
              "Inmon builds dimensional Star-schema marts first; Kimball builds a 3NF centralized EDW first",
              "Inmon builds a centralized **3NF Enterprise Data Warehouse** first and feeds dependent marts; Kimball builds **dimensional Data Marts** iteratively connected by conformed dimensions and the Enterprise Bus Matrix",
              "Inmon uses schema-on-read Data Lakes exclusively; Kimball rejects star schemas",
              "Kimball eliminates all ETL transformations; Inmon forbids SQL queries"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: That flips Inmon and Kimball completely.",
              "Correct: Inmon (Corporate Information Factory) starts top-down with a normalized 3NF EDW then spawns dependent marts; Kimball starts bottom-up with process-level dimensional marts integrated via conformed dimensions.",
              "Wrong: Both classic methodologies predate modern schema-on-read Data Lakes.",
              "Wrong: Both require ETL/ELT pipelines and rely heavily on SQL."
            ],
            answer:
              "Inmon builds a centralized **3NF Enterprise Data Warehouse** first and feeds dependent marts; Kimball builds **dimensional Data Marts** iteratively connected by conformed dimensions and the Enterprise Bus Matrix",
            explanation:
              "Classic exam mnemonic: **I**nmon = **I**ntegrated 3NF EDW first (Top-Down); **K**imball = Star **K**ernels/marts + conformed dimensions (Bottom-Up)."
          },
          {
            id: "dwh-data-mart-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A compliance department builds a standalone **Data Mart** extracting data directly from operational OLTP databases—bypassing the existing Enterprise Data Warehouse. What type of Data Mart is this, and what is its main architectural risk?",
            options: [
              "Dependent Data Mart; risk of slow cube updates",
              "Independent Data Mart; risk of data silos and conflicting KPI definitions across departments",
              "Hybrid Data Mart; risk of losing unstructured images",
              "Lakehouse Gold Mart; risk of zero ACID support"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Dependent Data Marts draw exclusively *from* the central EDW.",
              "Correct: Pulling directly from OLTP sources creates an **Independent Data Mart**, duplicating extraction overhead and causing inconsistent \"stovepipe\" KPIs across teams.",
              "Wrong: Hybrid marts combine EDW feeds *plus* external/operational feeds.",
              "Wrong: Bypassing the EDW into a standalone mart is not a Lakehouse Gold layer."
            ],
            answer:
              "Independent Data Mart; risk of data silos and conflicting KPI definitions across departments",
            explanation:
              "Independent marts offer quick local wins but fracture single-version-of-truth governance."
          },
          {
            id: "dwh-data-mart-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which technology innovation allows a **Data Lakehouse** to support reliable BI Data Marts, SQL updates/deletes, and time-travel queries directly on low-cost cloud object storage (e.g., S3/ADLS)?",
            options: [
              "Replacing Parquet files with flat EBCDIC text files",
              "Open ACID table-format metadata layers such as **Delta Lake, Apache Iceberg, or Apache Hudi**",
              "Removing all metadata catalogs so queries scan raw files blindly",
              "Storing every table inside desktop spreadsheet tabs"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Flat EBCDIC files lack columnar compression, indexing, and ACID support.",
              "Correct: Delta Lake, Apache Iceberg, and Apache Hudi overlay transaction logs/manifests onto Parquet object storage, providing ACID transactions, schema enforcement, upserts, and time travel.",
              "Wrong: Removing catalogs creates a Data Swamp, the opposite of a Lakehouse.",
              "Wrong: Desktop spreadsheets cannot back enterprise Lakehouse architectures."
            ],
            answer:
              "Open ACID table-format metadata layers such as **Delta Lake, Apache Iceberg, or Apache Hudi**",
            explanation:
              "Lakehouses marry cheap, multi-format object storage with warehouse-grade ACID reliability via open table formats."
          },
          {
            id: "dwh-data-mart-q4",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "For `BRK-104` in Dec 2025, `mart_trades` has **3 rows** totaling `₹30 Cr` turnover and `mart_margin_calls` has **4 rows** totaling `₹8 Cr` shortfall. An analyst runs the query below—what erroneous sums does it output?",
            codeSnippet: {
              language: "sql",
              code: `SELECT SUM(t.turnover_inr) AS turnover, SUM(m.shortfall_inr) AS shortfall
FROM mart_trades t
JOIN mart_margin_calls m
  ON t.broker_sk = m.broker_sk AND t.month_sk = m.month_sk;`
            },
            options: [
              "₹30 Cr turnover and ₹8 Cr shortfall (exact)",
              "₹120 Cr turnover and ₹24 Cr shortfall (many-to-many fan-out / chasm trap)",
              "₹70 Cr turnover and ₹32 Cr shortfall",
              "NULL for both columns"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Joining two fact tables directly multiplies rows whenever both sides have >1 row for the same key.",
              "Correct: `3 trade rows × 4 margin rows = 12 joined rows`! Each trade gets counted **4 times** (`4 × ₹30 Cr = ₹120 Cr`) and each margin call gets counted **3 times** (`3 × ₹8 Cr = ₹24 Cr`)!",
              "Wrong: Multiplication factor is 4× on trades (`120 Cr`) and 3× on margins (`24 Cr`), not 70/32.",
              "Wrong: Both keys match, so all 12 Cartesian combinations produce non-null values."
            ],
            answer:
              "₹120 Cr turnover and ₹24 Cr shortfall (many-to-many fan-out / chasm trap)",
            explanation:
              "Classic **drill-across chasm trap**! Fix: pre-aggregate `mart_trades` and `mart_margin_calls` independently to `(broker_sk, month_sk)` in separate CTEs before joining."
          },
          {
            id: "dwh-data-mart-q5",
            type: "Assertion-Reasoning",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "**Assertion (A):** A raw Data Lake without a metadata catalog, schema checks, or data quality rules frequently becomes a \"Data Swamp.\"\n**Reason (R):** Schema-on-read shifts structural interpretation to query time, so poorly documented, corrupt, or duplicate files silently pile up and become unusable for trusted analytics.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "Both A and R are false"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Because schema-on-read lets teams dump files quickly with minimal upfront checks, skipping cataloging and quality governance turns the lake into an untrustworthy Data Swamp.",
              "Wrong: R directly explains the root cause behind A.",
              "Wrong: R accurately describes the risk of ungoverned schema-on-read ingestion.",
              "Wrong: Both statements are standard data architecture truths."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation:
              "Schema-on-read provides flexibility and speed, but demands strong catalog, lineage, and quality governance to prevent Data Swamp decay."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 3: DIMENSIONAL DATA MODELS (1 comprehensive concept)
  // ============================================================================
  {
    id: "dwh-t-models",
    title: "3. Dimensional Data Models",
    moduleId: "dwh-mod-models",
    moduleTitle: "Module 3 · Dimensional Data Models",
    summary:
      "Designing analytical schemas for speed and correctness: Star, Snowflake, and Galaxy (Fact Constellation) schemas, fact table grain and all 4 types, additive/semi-additive/non-additive measures, degenerate/junk/role-playing dimensions, and the complete OLTP vs OLAP architectural matrix.",
    concepts: [
      // ------------------------------------------------------------------------
      // 8. DATA MODELS (STAR, SNOWFLAKE, GALAXY & OLTP vs OLAP)
      // ------------------------------------------------------------------------
      {
        id: "dwh-data-models",
        title: "Data Models (Star, Snowflake, Galaxy & OLTP vs OLAP)",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "Dimensional Data Modeling",
        phaseAlignment: "Phase I",
        syllabusTags: ["Data Warehousing", "Star Schema", "Snowflake Schema", "Galaxy Schema", "OLTP vs OLAP"],
        definition:
          "**Dimensional data modeling** structures warehouse tables into central **Fact tables** (numeric measurements + foreign keys at a declared **grain**) surrounded by descriptive **Dimension tables**—implemented as **Star**, **Snowflake**, or **Galaxy (Fact Constellation)** schemas—to optimize read-heavy **OLAP** analytics instead of transactional **OLTP** writes.",
        whyItExists:
          "Highly normalized **3NF OLTP schemas** eliminate write anomalies for fast single-row inserts/updates, but force analysts to stitch together 10–15 normalized joins just to compute quarterly sector turnover. Dimensional models intentionally trade a small amount of controlled redundancy inside dimension tables for **1-hop joins, simple SQL, predictable BI performance, and accurate historical aggregation**.",
        howItWorks:
          "1. **Fact Table Grain (Most Important Design Decision)**:\n   - Before picking any column, declare: **\"One row in this fact table represents exactly what?\"** (e.g., *one executed equity trade*, *one investor's daily closing demat balance*). Always prefer the **most atomic grain**—you can always roll up, never un-aggregate!\n\n2. **The 4 Fact Table Types**:\n   - **Transactional Fact**: One row per discrete event (`fact_equity_trades`). Immutable, sparse in time, grows fast.\n   - **Periodic Snapshot Fact**: One row per entity per fixed interval (`fact_daily_demat_balance`). Dense, predictable size, ideal for balances/trends.\n   - **Accumulating Snapshot Fact**: One row per multi-stage lifecycle updated in place (`fact_trade_lifecycle`: `order_date_sk → exec_date_sk → clear_date_sk → settle_date_sk` using multiple **role-playing date FKs**).\n   - **Factless Fact**: Contains *only foreign keys* and **zero numeric measures**—either *event-tracking* (`fact_compliance_login`, `fact_trading_halt`, optional dummy `event_cnt = 1`) or *coverage/eligibility* (`fact_broker_exchange_license`).\n\n3. **Fact Measure Additivity**:\n   - **Additive**: Summable across **ALL** dimensions (`qty`, `turnover_inr`, `brokerage_fee`, `stt_inr`).\n   - **Semi-Additive**: Summable across some dimensions (e.g., investors, brokers), **NOT across Time!** (`demat_holding_balance`, `margin_deposit`, `open_positions`). Use **`LAST_VALUE` / period-end** or **`AVG`** across Time—never `SUM`!\n   - **Non-Additive**: Cannot be summed across **ANY** dimension (`unit_price`, `pe_ratio`, `margin_pct`, `vwap`). Always store the underlying numerator & denominator (e.g., `SUM(qty * price)` and `SUM(qty)`).\n\n4. **Special Dimension Patterns**:\n   - **Degenerate Dimension (DD)**: A transactional identifier stored *directly inside the fact table* with **no separate dimension table** (e.g., `order_no`, `contract_note_id`, `trade_ref_no`).\n   - **Junk Dimension**: Combines multiple unrelated low-cardinality flags/indicators (`is_intraday`, `order_type`, `channel`, `is_algo`) into one small dimension table, preventing wide sparse flag columns on billions of fact rows.\n   - **Role-Playing Dimension**: A single physical dimension (`dim_date`) referenced multiple times via different FK aliases (`order_date_sk`, `trade_date_sk`, `settlement_date_sk`).\n   - **Outrigger Dimension**: A secondary dimension referenced by another dimension (e.g., `dim_broker → dim_city_demographics`).\n\n5. **The 3 Core Dimensional Schemas**:\n   - **Star Schema**: One central fact table surrounded by **flat, denormalized** dimension tables (1-hop joins from fact to every dim). Note the classic exam subtlety: **the fact table itself is usually in 3NF** (no transitive dependencies among keys/measures), while **dimensions are denormalized (typically 2NF)**! Fastest joins & simplest BI SQL.\n   - **Snowflake Schema**: One central fact table with **normalized** dimension hierarchies split across sub-tables (`dim_security → dim_subsector → dim_sector`). Eliminates duplicate hierarchy strings & update anomalies, *but requires extra joins*, slowing OLAP queries.\n   - **Galaxy Schema (Fact Constellation)**: **Multiple fact tables** (`fact_equity_trades`, `fact_settlements`, `fact_margin_calls`) sharing **conformed dimensions** (`dim_date`, `dim_broker`, `dim_security`). Represents a real enterprise warehouse spanning multiple business processes!\n\n6. **OLTP vs OLAP Architectural Contrast**:\n   - **OLTP** (Order Matching, Core Banking, KYC): **Row-oriented** storage, B-tree indexes, **3NF**, short read/write ACID transactions (ms), thousands of concurrent users, current operational state.\n   - **OLAP** (DWH, Surveillance, BI): **Columnar** storage (compresses & scans only projected columns!), bitmap/zone-map indexes, **Star/Snowflake/Galaxy**, complex read-heavy aggregations over millions/billions of rows (sec–min), fewer analysts, years of historical snapshots.",
        keyDetails: [
          "**Classic Exam Trap — Star Schema Normalization**: In a **Star Schema**, **dimension tables are denormalized**, while the **fact table itself is normally normalized (3NF)**. In a **Snowflake Schema**, the **dimension tables are normalized** into sub-hierarchies.",
          "**Galaxy / Fact Constellation**: Defined by **multiple fact tables sharing conformed dimension tables**—never confuse it with simply adding more dimensions to one fact table!",
          "**Semi-Additive Trap**: Summing `demat_holding_balance` over Monday (`₹100 Cr`) + Tuesday (`₹110 Cr`) + Wednesday (`₹90 Cr`) = `₹300 Cr` is **completely meaningless**! Use `AVG = ₹100 Cr` or `Period-End = ₹90 Cr` across Time.",
          "**Degenerate vs Junk Dimension**: **Degenerate** = single ID stored directly on the fact row (NO dim table, e.g., `order_id`); **Junk** = tiny dim table bundling unrelated boolean/enum flags (`is_intraday`, `channel`).",
          "**Factless Fact Table**: Tracks *events without numeric measures* (e.g., broker-exchange license coverage or trading halts) using foreign keys only.",
          "**Columnar Storage Wins OLAP**: Reading 3 columns of a 60-column `fact_trades` table scans only **~5%** of disk bytes in columnar stores (Parquet/Snowflake/BigQuery/ClickHouse) vs 100% of row pages in row-oriented OLTP DBs!",
          "**Accumulating Snapshot**: Updates *one row* across lifecycle milestones (Order → Execute → Clear → Settle)—the rare fact table designed for in-place `UPDATE`s."
        ],
        workedExample: {
          title: "Star vs Snowflake Storage Math & Semi-Additive / VWAP Verification",
          scenario:
            "Part A — Star vs Snowflake Storage Trade-Off:\n  Consider an illustrative 10,000,000-row derivative contract/lot dimension (`dim_contract`). Each row carries `sector_name` (40 B) + `subsector_name` (40 B) + `industry_desc` (120 B) = **200 bytes** of repeating hierarchy text:\n  - **Star (denormalized)**: `10,000,000 × 200 B = 2.00 GB` (decimal) for those 3 columns.\n  - **Snowflake (normalized into 200 subsectors, 20 sectors)**: `dim_contract` keeps only a 4-byte `subsector_id` FK → `10M × 4 B = 40 MB`, plus tiny lookup tables (`~34 KB`)!\n  - **Hierarchy savings**: `~1.96 GB` (**~98%** smaller *on those 3 text columns*).\n  - **Real-world context**: If `fact_trades` is **100 GB**, total warehouse disk shrinks by only **`1.96 / 102 ≈ 1.92%`**, yet *every* sector query incurs **2 extra JOINs**! That is why BI teams default to **Star Schema**.\n\nPart B — Non-Additive VWAP & Semi-Additive Balance Check:\n  - Trade 1: `100` shares @ `₹1,000` (`₹1,00,000`); Trade 2: `900` shares @ `₹1,200` (`₹10,80,000`).\n    - Naive `AVG(price)` = `₹1,100` (**WRONG** — ignores volume!).\n    - True **VWAP** = `SUM(qty × price) / SUM(qty)` = `11,80,000 / 1,000` = **`₹1,180.00`**!\n  - Daily margin balance: Mon `₹100 Cr`, Tue `₹110 Cr`, Wed `₹90 Cr` → `SUM = ₹300 Cr` (**WRONG**); `Period-End = ₹90 Cr`, `Daily AVG = ₹100 Cr`.",
          expectedOutcome:
            "Snowflake saves 98% of repeated hierarchy bytes yet <2% of total DW space while adding joins; Star stays faster for OLAP, and proper additivity rules prevent 2×–3× reporting errors."
        },
        visual: {
          title: "OLTP 3NF Normalized Tables → Denormalized Star Schema",
          caption:
            "Flattening normalized hierarchy tables (`brokers → cities → states`) into a single `dim_broker` collapses 5-table OLTP joins into a clean 1-hop Star Schema.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before: Normalized 3NF OLTP Schema (5 Tables, 4 Joins)",
            beforeHeaders: ["table", "key_cols", "non_key_cols", "purpose"],
            beforeRows: [
              ["orders", "order_id (PK)", "broker_id, order_dt, channel", "Live order capture"],
              ["order_items", "item_id (PK)", "order_id (FK), isin, qty, price", "Execution lines"],
              ["brokers", "broker_id (PK)", "broker_name, city_id (FK)", "Broker master"],
              ["cities", "city_id (PK)", "city_name, state_id (FK)", "City lookup"],
              ["states", "state_id (PK)", "state_name, region", "State lookup"]
            ],
            afterTitle: "After: Star Schema (1 Fact Table + Denormalized 1-Hop Dimensions)",
            afterTables: [
              {
                name: "fact_equity_trades (Central Fact — Atomic Grain)",
                headers: ["date_sk (FK)", "broker_sk (FK)", "security_sk (FK)", "order_no (DD)", "qty", "turnover_inr"],
                rows: [
                  ["20251201", "204", "8812", "ORD-9011", "500", "622500.00"],
                  ["20251201", "118", "4410", "ORD-9012", "200", "316000.00"]
                ]
              },
              {
                name: "dim_broker (Denormalized — Flattened City/State/Region)",
                headers: ["broker_sk (PK)", "broker_id", "broker_name", "city_name", "state_name", "region"],
                rows: [
                  ["204", "BRK-104", "Axis Cap Broking", "GIFT City", "Gujarat", "West"],
                  ["118", "BRK-219", "HDFC Sec Ltd", "Mumbai", "Maharashtra", "West"]
                ]
              }
            ]
          },
          components: [
            { label: "3NF OLTP Source", desc: "Minimizes write redundancy across 5 tables; prevents update anomalies during live order entry." },
            { label: "fact_equity_trades", desc: "Holds integer surrogate FKs, degenerate `order_no` (DD), and additive numeric measures (`qty`, `turnover_inr`)." },
            { label: "Denormalized dim_broker", desc: "Collapses `brokers + cities + states` into one flat dimension row so regional roll-ups need zero extra joins." }
          ],
          walkthroughSteps: [
            "Start with normalized 3NF transactional tables built for fast insert/update concurrency.",
            "Flatten lookup hierarchies (`cities`, `states`, `region`) directly into `dim_broker`.",
            "Move numeric measures (`qty`, `turnover_inr`) and the degenerate `order_no` into `fact_equity_trades`.",
            "Analysts now slice by `region` or `state_name` with a single 1-hop join instead of traversing 4 tables."
          ]
        },
        extraVisuals: [
          {
            title: "Galaxy Schema (Fact Constellation) with Shared Conformed Dimensions",
            caption:
              "Multiple fact tables (`fact_trades` and `fact_settlements`) share conformed dimensions (`dim_date`, `dim_broker`, `dim_security`), while `dim_clearing_bank` connects only to settlements.",
            spec: {
              kind: "graph",
              directed: false,
              viewBoxWidth: 880,
              viewBoxHeight: 340,
              nodes: [
                { id: "ft", x: 265, y: 170, label: "fact_trades", sub: "Fact #1 (Executions)", highlight: "success" },
                { id: "fs", x: 615, y: 170, label: "fact_settlements", sub: "Fact #2 (Clearing)", highlight: "success" },
                { id: "dd", x: 440, y: 48, label: "dim_date", sub: "Conformed (Role-Play)", highlight: "accent" },
                { id: "db", x: 440, y: 170, label: "dim_broker", sub: "Conformed Dim", highlight: "accent" },
                { id: "ds", x: 440, y: 292, label: "dim_security", sub: "Conformed Dim", highlight: "accent" },
                { id: "dc", x: 86, y: 170, label: "dim_junk_flags", sub: "intraday/algo/ch", highlight: "warn" },
                { id: "dk", x: 794, y: 170, label: "dim_clear_bank", sub: "Settlement-only", highlight: "warn" }
              ],
              edges: [
                { from: "ft", to: "dd", highlight: true },
                { from: "ft", to: "db", highlight: true },
                { from: "ft", to: "ds", highlight: true },
                { from: "ft", to: "dc" },
                { from: "fs", to: "dd", highlight: true },
                { from: "fs", to: "db", highlight: true },
                { from: "fs", to: "ds", highlight: true },
                { from: "fs", to: "dk" }
              ]
            },
            components: [
              { label: "Multiple Fact Tables", desc: "`fact_trades` and `fact_settlements` track distinct business processes at their own natural grains." },
              { label: "Conformed Dimensions", desc: "`dim_date`, `dim_broker`, and `dim_security` are shared identically across both stars, forming a constellation." },
              { label: "Process-Specific Dims", desc: "`dim_junk_flags` links only to trades; `dim_clear_bank` links only to settlements." }
            ],
            walkthroughSteps: [
              "Each business process gets its own central fact table (`fact_trades`, `fact_settlements`).",
              "Shared blue dimensions sit between both facts, enabling consistent drill-across reporting.",
              "Unique dimensions attach strictly to the fact table they describe—balancing clarity with enterprise integration."
            ]
          }
        ],
        comparisonTable: {
          title: "OLTP vs OLAP Complete Architectural Matrix",
          headers: ["Characteristic", "OLTP (Operational)", "OLAP (Analytical / DWH)"],
          rows: [
            ["Primary Purpose", "Run day-to-day transactions (orders, KYC)", "Decision support, BI, surveillance & trends"],
            ["Data Model", "Normalized **3NF** (few redundancies)", "Denormalized **Star / Snowflake / Galaxy**"],
            ["Storage Layout", "**Row-oriented** (fast single-row I/O)", "**Columnar** (high compression, fast column scans)"],
            ["Workload Profile", "Many short `INSERT/UPDATE/DELETE`", "Few long, complex read-only `SELECT` aggregations"],
            ["Data Scope / History", "Current state (weeks–months)", "Historical snapshots (5–10+ years)"],
            ["Record Volume per Query", "1–100 rows (point lookups)", "Millions–billions of rows (bulk scans)"],
            ["Response Time Target", "Milliseconds (sub-100 ms)", "Seconds to minutes"],
            ["Indexing Strategy", "B-tree / unique PK indexes", "Bitmap, zone maps, partition keys, sort keys"],
            ["Concurrency & Users", "Thousands of clerks/traders/apps", "Dozens–hundreds of analysts/executives"],
            ["ACID / Locking", "Strict row-level locking, high TPS", "Snapshot reads; batch/bulk write windows"],
            ["Data Quality Focus", "Referential integrity on single write", "Cross-source cleaning, conformance & lineage"],
            ["Backup / Recovery", "Frequent WAL backups (low RPO/RTO)", "Partition/snapshot backups; replayable ETL"]
          ]
        },
        examples: [
          {
            title: "Star Schema (1-Hop Join) vs Snowflake Schema (3-Hop Join) SQL",
            description:
              "Both queries return identical Q1 sector turnover, but Star skips 2 dimension joins because `sector_name` lives directly inside `dim_security`.",
            language: "sql",
            code: `-- STAR SCHEMA (3 joins total: fact -> date, security)
SELECT s.sector_name, SUM(f.turnover_inr) AS q1_turnover_inr
FROM fact_equity_trades f
JOIN dim_date d     ON f.trade_date_sk = d.date_sk
JOIN dim_security s ON f.security_sk   = s.security_sk
WHERE d.quarter = 'Q1'
GROUP BY s.sector_name;

-- SNOWFLAKE SCHEMA (2 extra joins through normalized hierarchy tables!)
SELECT sec.sector_name, SUM(f.turnover_inr) AS q1_turnover_inr
FROM fact_equity_trades f
JOIN dim_date d         ON f.trade_date_sk = d.date_sk
JOIN dim_security_sn s  ON f.security_sk   = s.security_sk
JOIN dim_subsector sub  ON s.subsector_id  = sub.subsector_id
JOIN dim_sector sec     ON sub.sector_id   = sec.sector_id
WHERE d.quarter = 'Q1'
GROUP BY sec.sector_name;`,
            output: `sector_name | q1_turnover_inr
------------+----------------
Bank        | 21000000000.00
IT          | 12000000000.00
Pharma      |  7000000000.00
(3 rows)  -- Identical output; Star executes fewer joins & optimizes cleaner in BI tools.`
          },
          {
            title: "Handling Semi-Additive Demat Balance & Non-Additive VWAP (SQL)",
            description:
              "Demonstrates correct aggregation: `SUM` across brokers at **period-end date** for semi-additive balances (never across days!), and weighted `VWAP` for non-additive price.",
            language: "sql",
            code: `-- Part A: Semi-additive closing margin balance across brokers (use LAST day, NOT SUM across dates!)
WITH latest_day AS (
    SELECT broker_sk, margin_balance_cr,
           ROW_NUMBER() OVER (PARTITION BY broker_sk ORDER BY date_sk DESC) AS rn
    FROM fact_daily_margin
    WHERE date_sk BETWEEN 20251201 AND 20251203
)
SELECT SUM(margin_balance_cr) AS correct_period_end_cr
FROM latest_day
WHERE rn = 1;

-- Part B: Non-additive VWAP computed from additive numerator & denominator
SELECT
    ROUND(AVG(price), 2)                        AS wrong_unweighted_avg,
    ROUND(SUM(qty * price) / SUM(qty), 2)       AS correct_vwap
FROM fact_equity_trades
WHERE isin = 'INE002A01018' AND trade_date_sk = 20251201;`,
            output: `correct_period_end_cr
---------------------
                90.00   -- Mon 100, Tue 110, Wed 90 -> Period-end = 90 Cr (NOT 300 Cr!)

wrong_unweighted_avg | correct_vwap
---------------------+-------------
             1100.00 |      1180.00   -- 100@1000 + 900@1200 = 1,180,000 / 1,000`
          }
        ],
        prosCons: {
          advantages: [
            "Star schema yields ultra-fast 1-hop joins, simple SQL generation for BI tools, and intuitive business readability.",
            "Galaxy (Fact Constellation) unifies multiple business processes across shared conformed dimensions.",
            "Columnar OLAP storage compresses repeated dimension keys and scans only queried columns."
          ],
          disadvantages: [
            "Star schema duplicates descriptive hierarchy strings across dimension rows (higher dimension maintenance if SCD1 updates hit millions of rows).",
            "Snowflake schema increases join count, complicating SQL and hurting BI read latency.",
            "Galaxy schemas are complex to govern—losing conformance across shared dims breaks cross-process analytics."
          ],
          useCases: [
            "Executive trade & sector BI dashboards modeled as a denormalized Star Schema.",
            "Enterprise regulatory platform combining trades, settlements, margins, and KYC in a Galaxy Schema.",
            "Large-scale balance reporting using Periodic Snapshot facts with explicit semi-additive period-end KPIs."
          ]
        },
        examPoints: [
          "**Star vs Snowflake vs Galaxy**: **Star** = 1 fact + denormalized dims; **Snowflake** = 1 fact + **normalized dims** (saves dim space, more joins); **Galaxy / Fact Constellation** = **multiple facts** sharing conformed dims.",
          "**Fact Normalization Subtlety**: In a Star Schema, **dimension tables are denormalized**, while the **fact table is normally in 3NF**.",
          "**4 Fact Types**: Transactional (event), Periodic Snapshot (fixed interval balance), Accumulating Snapshot (updated lifecycle milestones), Factless (FKs only, zero measures).",
          "**Additivity Trio**: **Additive** (sum all dims: `qty, turnover`), **Semi-Additive** (sum non-time dims only: `balance, inventory, headcount` — use `LAST_VALUE`/`AVG` across Time!), **Non-Additive** (never sum: `unit_price, ratios, %` — store numerator & denominator).",
          "**Special Dims**: **Degenerate** = ID in fact table, no dim table (`order_no`); **Junk** = low-cardinality flags bundled in one dim; **Role-Playing** = `dim_date` aliased multiple ways.",
          "**Storage Alignment**: **Row-oriented** = OLTP fast single-row reads/writes; **Columnar** = OLAP compression & fast multi-million-row aggregations."
        ],
        quickRevision: [
          {
            id: "dwh-data-models-q1",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which statement correctly describes a **Star Schema** vs a **Snowflake Schema** vs a **Galaxy (Fact Constellation) Schema**?",
            options: [
              "Star normalizes dimensions; Snowflake denormalizes dimensions; Galaxy forbids shared dimensions",
              "Star keeps denormalized dimensions around one fact table; Snowflake normalizes dimension hierarchies into sub-tables; Galaxy contains multiple fact tables sharing conformed dimensions",
              "Galaxy stores OLTP transactions in 3NF; Star stores only factless tables",
              "Snowflake always queries faster than Star because it requires more table joins"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Star and Snowflake definitions are inverted, and Galaxy *depends on* shared conformed dimensions.",
              "Correct: Star = 1 fact + flat denormalized dims (fastest joins); Snowflake = 1 fact + normalized dim hierarchies (less dim redundancy, extra joins); Galaxy = multiple fact tables sharing conformed dims.",
              "Wrong: Galaxy is an analytical OLAP schema with multiple fact tables, not an OLTP 3NF system.",
              "Wrong: Extra joins generally slow OLAP queries rather than speeding them up."
            ],
            answer:
              "Star keeps denormalized dimensions around one fact table; Snowflake normalizes dimension hierarchies into sub-tables; Galaxy contains multiple fact tables sharing conformed dimensions",
            explanation:
              "Star optimizes read speed/simplicity; Snowflake optimizes dimension storage/normalization; Galaxy scales dimensional modeling across an entire enterprise."
          },
          {
            id: "dwh-data-models-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An investor dimension contains **5,000,000 rows**. A Star schema repeats `160 bytes` of geography hierarchy text (`city`, `state`, `region`) per row. Snowflaking replaces those 160 bytes with a `4-byte city_id` FK pointing to tiny lookup tables totaling `< 50 KB`. Ignoring the lookup tables' negligible size, how much storage is saved on the dimension table alone (decimal MB, percentage)?",
            options: [
              "400 MB saved (50.0%)",
              "780 MB saved (97.5%)",
              "800 MB saved (100%)",
              "20 MB saved (2.5%)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 400 MB would correspond to an 80-byte reduction, not 156 bytes.",
              "Correct: Star = `5,000,000 × 160 B = 800 MB`. Snowflake = `5,000,000 × 4 B = 20 MB`. Savings = `800 − 20 = 780 MB`, which is `780 / 800 = 97.5%` on those columns!",
              "Wrong: The 4-byte foreign key still occupies 20 MB, so savings cannot be 100%.",
              "Wrong: 20 MB (2.5%) is the *remaining* size in Snowflake, not the amount saved."
            ],
            answer: "780 MB saved (97.5%)",
            explanation:
              "Repeated geography text drops from `160 B` to `4 B` per row (`156 / 160 = 97.5%`). Always weigh that saving against the *total* warehouse size (fact tables dominate disk!) and the extra join cost."
          },
          {
            id: "dwh-data-models-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Table `fact_equity_trades` holds two rows for stock `XYZ` today: `(qty=100, price=1000)` and `(qty=900, price=1200)`. Because `unit_price` is **non-additive**, what is the exact **Volume-Weighted Average Price (VWAP)** vs a wrong naive `AVG(price)`?",
            codeSnippet: {
              language: "sql",
              code: `SELECT AVG(price) AS naive_avg,
       SUM(qty * price) / SUM(qty) AS vwap
FROM fact_equity_trades;`
            },
            options: [
              "naive_avg = 1100, vwap = 1100",
              "naive_avg = 1100, vwap = 1180",
              "naive_avg = 2200, vwap = 1080",
              "naive_avg = 1180, vwap = 1100"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `vwap` weights trades by `qty`, so 900 shares at ₹1,200 pull VWAP strongly above ₹1,100.",
              "Correct: `naive_avg = (1000 + 1200) / 2 = 1100`. `vwap = (100×1000 + 900×1200) / (100 + 900) = 1,180,000 / 1,000 = 1180`!",
              "Wrong: `2200` is `SUM(price)`, not `AVG(price)`.",
              "Wrong: Those two values are swapped."
            ],
            answer: "naive_avg = 1100, vwap = 1180",
            explanation:
              "Never average or sum non-additive unit prices or ratios directly—compute them dynamically from additive components (`turnover` and `qty`)."
          },
          {
            id: "dwh-data-models-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An order reference string (`contract_note_no`) is stored directly inside `fact_equity_trades` with **no separate dimension table**, while a table tracking active broker-exchange memberships stores **only foreign keys and zero numeric measures**. What are these two modeling constructs called, respectively?",
            options: [
              "Junk Dimension and Periodic Snapshot Fact",
              "Degenerate Dimension and Factless Fact Table",
              "Role-Playing Dimension and Accumulating Snapshot Fact",
              "Outrigger Dimension and Semi-Additive Fact"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: A Junk Dimension *is* a separate small table bundling low-cardinality flags; Periodic Snapshots record numeric balances at regular intervals.",
              "Correct: An ID living directly inside the fact table without its own dimension table is a **Degenerate Dimension**; a table containing only FKs and no numeric measures (tracking events or coverage) is a **Factless Fact Table**.",
              "Wrong: Role-Playing reuses one dimension table (`dim_date`) via multiple FK roles; Accumulating Snapshots track multi-milestone lifecycles.",
              "Wrong: Outrigger dims are secondary tables joined off another dimension; Semi-Additive refers to a measure type."
            ],
            answer: "Degenerate Dimension and Factless Fact Table",
            explanation:
              "Classic Kimball terminology: **Degenerate** = header/document ID on the fact row (no dim table); **Factless** = FK-only table recording occurrences or eligibility."
          },
          {
            id: "dwh-data-models-q5",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Why do modern **OLAP** cloud warehouses store fact tables in **columnar format** rather than the **row-oriented** layout typical of **OLTP** databases?",
            options: [
              "Columnar storage accelerates single-row `INSERT` and `UPDATE` transactions inside trading engines",
              "Analytical queries scan millions of rows across only a few columns; columnar layout reads *only* referenced columns from disk and achieves superior compression on homogeneous data types",
              "Columnar storage eliminates the need for primary keys or SQL `GROUP BY`",
              "Row-oriented databases cannot store integer or decimal values"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Row-oriented storage is far faster for single-row OLTP writes because all columns of a row sit contiguously on one page.",
              "Correct: If a query sums 3 columns out of 60 in a billion-row fact table, columnar engines skip the other 57 columns completely (~95% less I/O!) and apply run-length/dictionary compression per column.",
              "Wrong: OLAP systems still rely heavily on SQL `GROUP BY` and logical keys.",
              "Wrong: Row-oriented DBMSs store all standard SQL scalar types effortlessly."
            ],
            answer:
              "Analytical queries scan millions of rows across only a few columns; columnar layout reads *only* referenced columns from disk and achieves superior compression on homogeneous data types",
            explanation:
              "Physical storage follows workload shape: **Row-oriented** = point reads/writes (OLTP); **Columnar** = wide scans & aggregations (OLAP)."
          }
        ]
      }
    ]
  }
];
