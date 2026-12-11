import { Category } from "@/types";

export const sqlWindowFunctionsCategory: Category = {
  id: "sql-window-functions",
  title: "Window Functions & Analytical SQL",
  icon: "🪟",
  subTopics: [
    {
      id: "sql-window-advanced",
      title: "Analytical Windowing, Frames & Classic Patterns",
      questions: [
        {
          id: "sql-running-total-moving-avg",
          question: "How do you calculate a Running Total and a 7-day Moving Average in SQL using Window Framing?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Use `SUM(amount) OVER (ORDER BY date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` for a running total, and `AVG(amount) OVER (ORDER BY date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)` for a 7-row moving average.",
            mentalModel:
              "Picture an accountant reading a receipt tape line by line. For a running total, they add every prior line down to the current line. For a 7-day moving average, they slide a 7-line window down the tape and average only the lines inside that box.",
            whatItIs:
              "Window frame clauses (`ROWS BETWEEN ... AND ...` or `RANGE BETWEEN ... AND ...`) control exactly which surrounding rows get included in the calculation for each row.\n\n**Why `ROWS` vs `RANGE` Matters (`May 1: $50`, `May 1: $30`, `May 2: $20`):**\n1. **Default Trap (`ORDER BY trans_date` with no explicit frame):** SQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, which groups *tied* dates together—so both `May 1` rows show `$80` instead of `$50`, then `$80`.\n2. **Explicit `ROWS` Frame (Exact Row-by-Row):** Specifying `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` processes rows strictly one by one: `$50 -> $80 -> $100`.\n3. **Moving Average (`6 PRECEDING AND CURRENT ROW`):** Includes the 6 rows before the current row plus the current row itself (7 rows total). Note that if some calendar days have zero rows, `ROWS` averages 7 *rows*, whereas `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` averages 7 *calendar days*.",
            whyItExists:
              "Before window frames, calculating running balances or moving averages required quadratic `O(N²)` self-joins (`JOIN ON b.date <= a.date`) that froze queries once tables passed a few thousand rows. Window frames compute the entire series in a single sorted `O(N log N)` pass.",
            internalWorking:
              "1. **Sort / Partition Scan:** The engine sorts rows by `(partition_col, order_col)` (or reads directly from a matching B-Tree index without sorting).\n2. **Sliding Accumulator:** For `ROWS` frames, the executor maintains a rolling accumulator in memory—adding the incoming row and subtracting the row leaving the tail of the window in `O(1)` per row.",
            comparisonTable: {
              title: "Head-to-Head Comparison: ROWS vs RANGE vs GROUPS Window Framing",
              headers: ["Frame Type", "Units of Measure", "Duplicate Value Handling in ORDER BY", "Default Frame Specification", "Performance"],
              rows: [
                ["ROWS", "Physical row count (e.g., 6 PRECEDING)", "Treats peer/tied rows as separate individual units", "Explicit specification required", "Fastest: straight pointer arithmetic"],
                ["RANGE", "Logical value offset of ORDER BY expression", "COLLAPSES PEER ROWS: treats identical values as a single unit", "Default when ORDER BY is present: `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`", "Can be slower; requires checking values of peer rows"],
                ["GROUPS", "Groups of tied peer rows", "Treats each distinct peer group as 1 step offset", "Available in PostgreSQL 11+, SQLite 3.28+", "Moderately fast"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Running Total (Cumulative Balance):\nSELECT \n    transaction_id,\n    account_id,\n    trans_date,\n    amount,\n    SUM(amount) OVER (\n        PARTITION BY account_id \n        ORDER BY trans_date \n        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n    ) AS running_balance\nFROM transactions;\n\n-- 2. 7-Day Moving Average of Daily Revenue:\nSELECT \n    sales_date,\n    daily_revenue,\n    ROUND(AVG(daily_revenue) OVER (\n        ORDER BY sales_date \n        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n    ), 2) AS moving_avg_7d\nFROM daily_sales\nORDER BY sales_date;",
              explanation:
                "Query 1 resets the running balance per `account_id` and accumulates row-by-row via `ROWS`. Query 2 slides a 7-row window (`6 PRECEDING AND CURRENT ROW`) across daily revenue."
            },
            tradeoffs:
              "• **Advantage:** Single-pass `O(N)` window evaluation replaces slow `O(N²)` self-joins.\n• **Pitfall of Omitting `ROWS`:** Leaving out the frame defaults to `RANGE`, causing tied timestamps to jump to the combined sum simultaneously.\n• **Calendar Gaps:** `ROWS BETWEEN 6 PRECEDING` assumes one row per day; if days are missing, join a calendar spine first or use `RANGE BETWEEN INTERVAL '6 days' PRECEDING`.",
            importantTakeaways: [
              "Always specify `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for strict row-by-row running totals.",
              "Remember that omitting a frame when `ORDER BY` is present silently defaults to `RANGE`, which groups tied values together.",
              "Add a matching composite index `(partition_col, order_col)` to avoid expensive window sort steps."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between UNBOUNDED PRECEDING and CURRENT ROW?",
                answer: "`UNBOUNDED PRECEDING` anchors the start of the frame at the first row of the partition. `CURRENT ROW` stops the frame at the row currently being evaluated so future rows are excluded."
              },
              {
                question: "How do you compute a true 7-Calendar-Day rolling average when some days have zero transactions?",
                answer: "Either `LEFT JOIN` against a generated calendar spine (`generate_series`) filling missing days with `0`, or use `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` in PostgreSQL 11+."
              }
            ],
            usedInProduction:
              "Banking ledger APIs compute account running balances and trading platforms calculate 50-day and 200-day Simple Moving Averages (SMA) directly with window frames.",
            relatedTopics: ["Window Functions Overview", "LAG & LEAD", "Performance Tuning"]
          }
        },
        {
          id: "sql-top-n-per-category",
          question: "How do you find the Top N records per category (e.g., Top 3 highest paid employees in each department)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Rank rows inside each category using `DENSE_RANK()` or `ROW_NUMBER()` with `PARTITION BY category ORDER BY metric DESC` inside a CTE, then filter the outer query with `WHERE rank <= N`.",
            mentalModel:
              "Think of an Olympic gymnastics final: each country is its own `PARTITION BY` group, athletes are sorted by score (`ORDER BY DESC`), and only medals `<= 3` from each country advance to the podium (`WHERE rank <= 3`).",
            whatItIs:
              "Top-N per group queries keep individual row details (name, salary, timestamp) while slicing only the top items within every bucket.\n\n**Step-by-Step Trace (`Engineering`: [150k, 150k, 130k, 110k], `Top 2`):**\n1. **Partition & Sort:** `PARTITION BY department_id ORDER BY salary DESC` resets the counter independently for each department.\n2. **Pick the Right Tie Behavior:**\n   • `DENSE_RANK()` assigns `[1, 1, 2, 3]` -> `WHERE rnk <= 2` returns **both 150k earners and the 130k earner** (all Top-2 distinct pay tiers).\n   • `ROW_NUMBER()` assigns `[1, 2, 3, 4]` -> `WHERE rnk <= 2` returns **strictly 2 rows** (ideal for UI cards).\n   • `RANK()` assigns `[1, 1, 3, 4]` -> skips rank `2`, dropping `130k`!\n3. **Filter in Outer Query:** Because `WHERE` executes *before* window functions, wrap the ranking query in a CTE (or use `QUALIFY` in Snowflake/BigQuery/DuckDB) and filter `WHERE salary_rank <= N`.",
            whyItExists:
              "A plain `GROUP BY department_id` with `MAX(salary)` only returns a single scalar number—it cannot return the employee's name, nor can it return the top 3 earners per department in one pass.",
            comparisonTable: {
              title: "Top N Per Category: Ranking Function Selection Matrix",
              headers: ["Function Used", "Tie Handling", "Result Count Guarantee", "When to Choose"],
              rows: [
                ["DENSE_RANK()", "Ties get same rank; next rank is contiguous", "May return > N rows if ties exist for rank N", "Best for compensation tiers / top salary brackets where all tied earners deserve inclusion"],
                ["ROW_NUMBER()", "Ties broken arbitrarily (or via tiebreaker column)", "Guarantees EXACTLY at most N rows per group", "Best for UI pagination, displaying exactly top 3 cards per category"],
                ["RANK()", "Ties get same rank; skips subsequent ranks", "Can return fewer or more rows unpredictably", "Competitive tournament leaderboards (Olympic medal rules)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Top 3 Highest Paid Employees per Department:\nWITH RankedEmployees AS (\n    SELECT \n        employee_id,\n        name,\n        department_id,\n        salary,\n        DENSE_RANK() OVER (\n            PARTITION BY department_id \n            ORDER BY salary DESC\n        ) AS salary_rank\n    FROM employees\n)\nSELECT \n    department_id,\n    salary_rank,\n    name,\n    salary\nFROM RankedEmployees\nWHERE salary_rank <= 3\nORDER BY department_id, salary_rank, name;",
              explanation:
                "The CTE computes `DENSE_RANK()` per `department_id` in one scan, and the outer `SELECT` filters `WHERE salary_rank <= 3` to keep the top 3 salary tiers in every department."
            },
            tradeoffs:
              "• **Advantage:** Clean, portable across all modern SQL engines, and solves Top-N for every category in one pass.\n• **Limitation:** Window functions run during `SELECT`, so `WHERE DENSE_RANK() ... <= 3` fails without a wrapping CTE or `QUALIFY`.\n• **Scale Alternative:** When querying Top-3 for only 20 specific categories out of 100M rows, `LATERAL (... LIMIT 3)` with an index on `(category_id, metric DESC)` avoids scanning the whole table.",
            importantTakeaways: [
              "Use `DENSE_RANK()` when tied top earners should all be included; use `ROW_NUMBER()` with a deterministic tie-breaker when you need strictly N rows.",
              "Wrap the window function in a CTE before filtering with `WHERE rank <= N` (unless your dialect supports `QUALIFY`).",
              "Index `(partition_col, sort_col DESC)` so the planner avoids full external sorts."
            ],
            followUpQuestions: [
              {
                question: "How can you optimize a Top N Per Category query on massive tables?",
                answer: "Create a composite index on `(category_column, metric_column DESC)`. If you only need Top-N for a small subset of categories, pair that index with `LEFT JOIN LATERAL (... ORDER BY metric DESC LIMIT N)` so each category executes an instant index lookup."
              },
              {
                question: "Why can't you write WHERE DENSE_RANK() OVER (...) <= 3 directly without wrapping in a CTE?",
                answer: "In SQL's logical execution order, `WHERE` runs in phase 2 *before* window functions are computed in phase 5 (`SELECT`). Wrapping in a CTE (or using `QUALIFY` in Snowflake/BigQuery/DuckDB) pushes the filter after ranking."
              }
            ],
            usedInProduction:
              "E-commerce storefronts show the top 4 best-selling items per category shelf, and media feeds fetch the latest N comments per post using Top-N per category.",
            relatedTopics: ["ROW_NUMBER vs RANK vs DENSE_RANK", "Nth Highest Salary", "Composite Indexes"]
          }
        },
        {
          id: "sql-islands-and-gaps-streak",
          question: "How do you solve the classic Islands and Gaps problem to calculate consecutive active daily login streaks?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Deduplicate to one row per `(user_id, login_date)`, then subtract `ROW_NUMBER()` days from each date. Consecutive dates increment at the same pace as row numbers (`+1` per step), collapsing every unbroken streak onto one constant anchor date you can `GROUP BY`.",
            mentalModel:
              "Suppose you logged in on `[May 1, May 2, May 3]` and `[May 6, May 7]`. Subtracting row numbers `[1, 2, 3, 4, 5]` gives `[Apr 30, Apr 30, Apr 30]` for the first streak and `[May 2, May 2]` for the second—every consecutive run shares the exact same anchor!",
            whatItIs:
              "An \"Island\" is an unbroken sequence of consecutive rows (such as daily logins), and a \"Gap\" is a missing break between them.\n\n**Step-by-Step Trace (`user 1`: `[May 1, May 2, May 3, May 6, May 7]`):**\n1. **Step 1 — Deduplicate Dates:** Use `SELECT DISTINCT user_id, CAST(login_time AS DATE)`. Multiple logins on the same day would bump `ROW_NUMBER()` without advancing the date and break the math.\n2. **Step 2 — Subtract `ROW_NUMBER()` Days:**\n   • `May 1 - 1 day = Apr 30` (rn = 1)\n   • `May 2 - 2 days = Apr 30` (rn = 2)\n   • `May 3 - 3 days = Apr 30` (rn = 3)\n   • `May 6 - 4 days = May 2` (rn = 4 — **new island!**)\n   • `May 7 - 5 days = May 2` (rn = 5)\n3. **Step 3 — Group by `(user_id, streak_group)`:**\n   • Group `Apr 30` -> `start = May 1`, `end = May 3`, `days = 3`\n   • Group `May 2` -> `start = May 6`, `end = May 7`, `days = 2`\n4. **Step 4 — Pick Longest or Active Streak:** Take `MAX(consecutive_days)` for the record streak, or filter `WHERE streak_end >= CURRENT_DATE - INTERVAL '1 day'` for active streaks.",
            whyItExists:
              "Retention analytics, streak counters, and uptime monitoring must detect unbroken daily runs across millions of raw timestamps without resorting to slow `O(N²)` self-joins or procedural loops.",
            comparisonTable: {
              title: "Islands & Gaps Solving Techniques Compared",
              headers: ["Technique", "Algorithm Complexity", "RDBMS Compatibility", "Code Complexity", "Best Suited For"],
              rows: [
                ["Row Number Difference (Date - ROW_NUMBER)", "O(N log N) single window sort", "Universal (Postgres, MySQL 8+, SQL Server, Oracle)", "Low (~10 lines of SQL)", "Continuous date streaks (daily logins, attendance)"],
                ["LAG / LEAD State Change + Running Sum", "O(N log N) two-pass window", "Universal across modern SQL engines", "Moderate (~15 lines)", "Threshold-based states (temperature > 100°F bursts)"],
                ["Self-Join (Cartesian interval overlap)", "O(N^2) quadratic nested loops", "Legacy SQL without window functions", "High, prone to performance failure", "Never use in modern production"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Calculate User Consecutive Login Streaks:\nWITH DistinctUserLogins AS (\n    -- Step 1: Deduplicate multiple logins on the same day\n    SELECT DISTINCT user_id, CAST(login_time AS DATE) AS login_date\n    FROM user_logins\n),\nStreakGroups AS (\n    -- Step 2: Compute Island Group Anchor\n    SELECT \n        user_id,\n        login_date,\n        login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) * INTERVAL '1 day') AS streak_group\n    FROM DistinctUserLogins\n),\nStreakLengths AS (\n    -- Step 3: Aggregate streak length per island\n    SELECT \n        user_id,\n        MIN(login_date) AS streak_start,\n        MAX(login_date) AS streak_end,\n        COUNT(*) AS consecutive_days\n    FROM StreakGroups\n    GROUP BY user_id, streak_group\n)\n-- Step 4: Find longest streak per user\nSELECT user_id, MAX(consecutive_days) AS longest_streak\nFROM StreakLengths\nGROUP BY user_id\nORDER BY longest_streak DESC;",
              explanation:
                "Deduplicating to one date per user first prevents double-logins from shifting `ROW_NUMBER()`, allowing `login_date - rn` to produce a stable grouping key per streak."
            },
            tradeoffs:
              "• **Advantage:** Solves arbitrary-length streaks in a single `O(N log N)` window pass with ~15 lines of portable SQL.\n• **Pitfall:** Forgetting `SELECT DISTINCT user_id, login_date` breaks the anchor arithmetic whenever a user logs in twice on the same day.\n• **Dialect Note:** MySQL uses `DATE_SUB(login_date, INTERVAL rn DAY)` instead of `login_date - (rn * INTERVAL '1 day')`.",
            importantTakeaways: [
              "Always deduplicate same-day events (`SELECT DISTINCT user_id, login_date`) before subtracting `ROW_NUMBER()`.",
              "The invariant `date - ROW_NUMBER()` stays constant across consecutive days and jumps whenever a gap occurs.",
              "Filter `streak_end >= CURRENT_DATE - INTERVAL '1 day'` to find users whose streak is still alive today."
            ],
            followUpQuestions: [
              {
                question: "How do you find only the CURRENT active streak (streak including today)?",
                answer: "Filter the grouped `StreakLengths` CTE with `WHERE streak_end >= CURRENT_DATE - INTERVAL '1 day'` (yesterday or today). If a user's latest streak ended earlier, their current streak is broken."
              },
              {
                question: "What edge case breaks raw login_date - ROW_NUMBER() if a user logs in twice on May 2?",
                answer: "Two rows on `May 2` bump `ROW_NUMBER()` twice without advancing the date, shifting every later anchor off by one day. Deduplicating `(user_id, login_date)` in the first CTE eliminates this completely."
              }
            ],
            usedInProduction:
              "Learning apps like Duolingo, fitness trackers, and SaaS engagement reports compute daily user streaks and trigger reminder alerts for streaks about to expire before midnight.",
            relatedTopics: ["LAG & LEAD", "Window Framing", "Logical Execution Order"]
          }
        },
        {
          id: "sql-ntile-cumedist-percentrank",
          question: "What is the difference between NTILE(), CUME_DIST(), and PERCENT_RANK() in analytical SQL?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`NTILE(N)` splits sorted rows into `N` roughly equal numbered buckets (`1` to `N`). `CUME_DIST()` returns the fraction of rows at or below the current value (`> 0` to `1.0`), while `PERCENT_RANK()` returns relative rank position from `0.0` to `1.0`.",
            mentalModel:
              "`NTILE(4)` puts students into 4 equal-sized class quarters (Buckets 1–4). `CUME_DIST()` says \"75% of scores are less than or equal to yours,\" while `PERCENT_RANK()` gives your standardized percentile rank starting at `0.0` for the lowest score.",
            whatItIs:
              "These three analytical functions segment ordered rows into tiers and percentiles.\n\n**Concrete 5-Row Example (`scores` = `[10, 20, 20, 40, 50]` ascending):**\n1. **`NTILE(4)`:** Divides 5 rows into 4 buckets—the extra remainder row goes to Bucket 1: `[1, 1, 2, 3, 4]`. Notice that the two tied `20`s got split between Bucket 1 and Bucket 2!\n2. **`CUME_DIST()` (`count_less_or_equal / total_rows`):**\n   • `10` -> `1/5 = 0.20`\n   • Both `20`s -> `3/5 = 0.60` (ties share the same value!)\n   • `40` -> `4/5 = 0.80`, `50` -> `5/5 = 1.00`\n3. **`PERCENT_RANK()` (`(rank - 1) / (total_rows - 1)`):**\n   • `10` (rank 1) -> `0/4 = 0.00`\n   • Both `20`s (rank 2) -> `(2 - 1)/4 = 0.25`\n   • `40` (rank 4) -> `3/4 = 0.75`, `50` (rank 5) -> `4/4 = 1.00`.",
            whyItExists:
              "Risk scoring, customer spend tiering (top 25% VIPs), and SLA latency percentiles need quick quantile buckets and exact tie-safe percentile scores without manual `COUNT(*)` subqueries.",
            comparisonTable: {
              title: "Head-to-Head Comparison: NTILE vs CUME_DIST vs PERCENT_RANK",
              headers: ["Function", "Output Range", "Formula / Logic", "Tie Handling", "Typical Business Use"],
              rows: [
                ["NTILE(n)", "Integers from 1 to n", "Divides sorted rows into n equal buckets; larger buckets get extra row if uneven", "Can place tied values into different adjacent buckets", "Quartiles (4), Deciles (10), Percentiles (100)"],
                ["CUME_DIST()", "0 < value <= 1.0", "Number of peer rows <= current row / Total rows in partition", "Ties always receive the EXACT SAME cumulative distribution value", "Market share coverage, SLA compliance %"],
                ["PERCENT_RANK()", "0.0 <= value <= 1.0", "(Rank - 1) / (Total rows - 1) (First row is always 0.0)", "Ties always receive the exact same percentile rank", "Standardized test score percentiles, credit risk tiering"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "SELECT \n    customer_id,\n    total_spend,\n    -- Segment customers into 4 spending tiers (1 = Top Spenders):\n    NTILE(4) OVER (ORDER BY total_spend DESC) AS spend_quartile,\n    -- Cumulative distribution (fraction of customers who spend <= current):\n    ROUND(CUME_DIST() OVER (ORDER BY total_spend)::numeric, 4) AS cume_dist,\n    -- Relative percentile rank (0.0 to 1.0):\n    ROUND(PERCENT_RANK() OVER (ORDER BY total_spend)::numeric, 4) AS percentile_rank\nFROM customer_lifetime_value\nORDER BY total_spend DESC;",
              explanation:
                "`NTILE(4)` assigns customers into 4 spending quartiles, `CUME_DIST()` shows what share of customers spend less than or equal to each row, and `PERCENT_RANK()` computes their `0.0–1.0` percentile rank."
            },
            tradeoffs:
              "• **`NTILE(N)`:** Guarantees balanced bucket counts for pagination or decile batching, yet can unfairly split identical tied values across adjacent buckets.\n• **`CUME_DIST()` & `PERCENT_RANK()`:** Always assign identical values to ties, though bucket sizes won't be strictly equal when many ties exist.\n• **Single-Row Partition Note:** For a 1-row partition, `PERCENT_RANK()` returns `0.0` (avoiding division by zero), while `CUME_DIST()` returns `1.0`.",
            importantTakeaways: [
              "Use `NTILE(N)` when you want `N` equal-sized buckets and splitting ties is acceptable.",
              "Use `CUME_DIST()` or `PERCENT_RANK()` when tied scores must always land in the same percentile.",
              "Remember `PERCENT_RANK()` starts at `0.0` (`(rank - 1)/(N - 1)`), while `CUME_DIST()` ends at `1.0` (`(count <= current)/N`)."
            ],
            followUpQuestions: [
              {
                question: "What does NTILE(4) do if there are 10 rows?",
                answer: "It assigns 2 rows per bucket with a remainder of 2, distributing the extra rows to the earlier buckets: bucket sizes `[3, 3, 2, 2]`."
              },
              {
                question: "What is the exact formula difference between PERCENT_RANK() and CUME_DIST()?",
                answer: "`PERCENT_RANK()` computes `(RANK - 1) / (N - 1)` (ranging `0.0` to `1.0`), measuring strictly lower peers. `CUME_DIST()` computes `(rows <= current_value) / N` (ranging `> 0` to `1.0`), measuring cumulative share including ties."
              }
            ],
            usedInProduction:
              "Credit scoring and customer segmentation jobs use `NTILE(10)` to split accounts into risk deciles and `CUME_DIST()` to monitor latency SLA thresholds.",
            relatedTopics: ["ROW_NUMBER vs RANK vs DENSE_RANK", "Window Functions Overview"]
          }
        },
        {
          id: "sql-first-last-nth-value",
          question: "What is the difference between FIRST_VALUE(), LAST_VALUE(), and NTH_VALUE(), and why does LAST_VALUE() often return unexpected results?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`FIRST_VALUE()`, `LAST_VALUE()`, and `NTH_VALUE()` read a column from the first, last, or Nth row in the current window frame. `LAST_VALUE()` often surprises developers by returning the *current* row's value because the default frame stops at `CURRENT ROW`.",
            mentalModel:
              "Imagine walking down a hallway of numbered doors. `FIRST_VALUE` remembers the entrance door behind you. `LAST_VALUE` tries to read the exit door at the end of the hall—but because your default frame stops at your own feet (`CURRENT ROW`), it keeps reporting the door right next to you!",
            whatItIs:
              "Value window functions pull an attribute from a specific position inside the active window frame so you can compare every row against the partition's baseline or endpoint.\n\n**Concrete `LAST_VALUE` Bug Trace (`Eng` salaries sorted `DESC`: `Ada $150k`, `Bob $120k`, `Cal $90k`):**\n1. **With Default Frame (`ORDER BY salary DESC`):** SQL implicitly applies `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.\n   • At `Ada`: frame is `[Ada]` -> `LAST_VALUE` = `Ada`\n   • At `Bob`: frame is `[Ada, Bob]` -> `LAST_VALUE` = **`Bob`** (not `Cal`!)\n   • At `Cal`: frame is `[Ada, Bob, Cal]` -> `LAST_VALUE` = `Cal`\n2. **The Fix (`UNBOUNDED FOLLOWING`):** Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` so every row sees `[Ada, Bob, Cal]`, and `LAST_VALUE` returns **`Cal`** on every row.\n3. **Simpler Alternative:** For the lowest earner, `FIRST_VALUE(emp_name) OVER (PARTITION BY department ORDER BY salary ASC)` works without expanding the frame at all.",
            whyItExists:
              "Comparing each user event against their very first touchpoint (signup source) or final outcome (last page before checkout) previously required complex self-joins or subqueries. Window value functions attach both endpoints cleanly in one pass.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Window Value Functions",
              headers: ["Function", "Value Retrieved", "Default Frame Trap?", "Mandatory Frame Fix for Entire Partition"],
              rows: [
                ["FIRST_VALUE(col)", "First row value in the window frame", "No trap: first row is always in frame", "Works correctly with default frame"],
                ["LAST_VALUE(col)", "Last row value in the window frame", "MAJOR TRAP: Default frame stops at CURRENT ROW, so it returns current value!", "Must explicitly add: `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`"],
                ["NTH_VALUE(col, n)", "Value at exact ordinal position n", "May return NULL if n-th row has not been reached yet", "Must add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` to see future N"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- The LAST_VALUE() Gotcha and How to Fix It:\nSELECT \n    emp_name,\n    department,\n    salary,\n    -- Correct: Returns highest salary in dept\n    FIRST_VALUE(emp_name) OVER (\n        PARTITION BY department ORDER BY salary DESC\n    ) AS highest_paid_emp,\n    \n    -- BUGGY: Returns CURRENT ROW emp_name because default frame stops at CURRENT ROW!\n    LAST_VALUE(emp_name) OVER (\n        PARTITION BY department ORDER BY salary DESC\n    ) AS buggy_lowest_paid,\n    \n    -- FIXED: Frame expanded to span entire partition!\n    LAST_VALUE(emp_name) OVER (\n        PARTITION BY department ORDER BY salary DESC\n        ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n    ) AS correct_lowest_paid\nFROM employees;",
              explanation:
                "Without `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, `LAST_VALUE` stops at the current row and prints each employee's own name. Expanding the frame to `UNBOUNDED FOLLOWING` lets it see the final row of each department."
            },
            tradeoffs:
              "• **Advantage:** Cleanly surfaces first, last, or Nth records alongside detail rows in one query.\n• **Memory Cost:** Adding `UNBOUNDED FOLLOWING` forces the engine to buffer the entire partition before outputting its first row.\n• **Cleaner Trick:** Using `FIRST_VALUE` with inverted `ORDER BY` avoids `UNBOUNDED FOLLOWING` traps and reads more intuitively.",
            importantTakeaways: [
              "Always pair `LAST_VALUE()` and `NTH_VALUE()` with `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` when you want the whole partition.",
              "Alternatively, reverse the sort in `FIRST_VALUE()` to avoid the `LAST_VALUE()` frame trap altogether.",
              "Add a deterministic tie-breaker to `ORDER BY` so tied first/last rows don't flip unpredictably."
            ],
            followUpQuestions: [
              {
                question: "How can you get the lowest paid employee without using LAST_VALUE?",
                answer: "Flip the sort order in `FIRST_VALUE`: `FIRST_VALUE(emp_name) OVER (PARTITION BY department ORDER BY salary ASC, emp_name ASC)`. The first row is always inside the default frame."
              },
              {
                question: "How do you ignore NULL values inside LAST_VALUE when carrying forward the latest non-null reading?",
                answer: "Engines like Snowflake, BigQuery, Oracle, and DuckDB support `LAST_VALUE(reading IGNORE NULLS) OVER (...)`. In PostgreSQL (which lacks `IGNORE NULLS`), group non-null streaks with `COUNT(reading) OVER (ORDER BY ts)` and take `MAX(reading)` or `FIRST_VALUE(reading)` per streak."
              }
            ],
            usedInProduction:
              "Marketing attribution pipelines tag every conversion with `FIRST_VALUE(channel)` (first-touch acquisition) and `LAST_VALUE(channel) ... UNBOUNDED FOLLOWING` (closing channel).",
            relatedTopics: ["Running Total & Moving Averages", "LAG & LEAD", "Window Framing"]
          }
        },
        {
          id: "sql-user-sessionization-30min",
          question: "How do you implement User Sessionization with a 30-minute inactivity timeout in SQL?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Use `LAG(event_time)` to compute the gap since the user's previous click, flag `1` whenever the gap is `NULL` or `> 30` minutes (else `0`), and run a cumulative `SUM(is_new_session)` per user to assign sequential session IDs.",
            mentalModel:
              "Imagine a clicker counter at a doorway. As long as clicks arrive within 30 minutes of the previous one, the counter stays put. Whenever 30+ minutes of silence pass, you click the counter (`+1`) to start a brand-new session.",
            whatItIs:
              "Clickstream logs record flat timestamped events; sessionization groups them into visits bounded by 30-minute idle gaps.\n\n**Concrete 4-Event Trace (`user_id = 7`):**\n1. **Compute Time Gap with `LAG`:**\n   • `10:00` -> prev is `NULL` -> `gap = NULL` -> **`is_new_session = 1`**\n   • `10:12` -> prev is `10:00` -> `gap = 12 min` -> `is_new_session = 0`\n   • `10:55` -> prev is `10:12` -> `gap = 43 min (> 30)` -> **`is_new_session = 1`**\n   • `11:05` -> prev is `10:55` -> `gap = 10 min` -> `is_new_session = 0`\n2. **Running Sum Creates Session Numbers:**\n   • `SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY event_time)` produces `[1, 1, 2, 2]`.\n3. **Build Global Session ID:** Concatenate `user_id || '_' || session_num` (`7_1` and `7_2`) in a single `O(N log N)` pass.",
            whyItExists:
              "Product analytics teams need visit-level metrics—average session duration, pages per visit, and bounce rates—which cannot be computed from isolated raw click events without grouping them into sessions first.",
            comparisonTable: {
              title: "Sessionization Approaches Compared",
              headers: ["Technique", "Engine Support", "Scalability on Big Data", "Code Cleanliness"],
              rows: [
                ["Window Functions (LAG + Running SUM)", "Universal in modern SQL (Postgres, BigQuery, Snowflake, Spark)", "Excellent: scales linearly O(N log N) with partition by user", "High: clean 2-step CTE"],
                ["Self-Join on Time Ranges", "Universal across legacy engines", "Horrible: O(N^2) explosion of matching timestamp intervals", "Low, difficult to debug"],
                ["Procedural Loop / Python UDF", "Requires procedural PL/pgSQL or PySpark", "Slower serialization overhead across cluster", "Imperative state machine"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 30-Minute Clickstream Sessionization Pipeline:\nWITH EventDelays AS (\n    SELECT \n        event_id, user_id, event_time, page_url,\n        -- Calculate time gap in minutes from previous event\n        EXTRACT(EPOCH FROM (event_time - LAG(event_time) OVER (\n            PARTITION BY user_id ORDER BY event_time\n        ))) / 60.0 AS minutes_since_last_event\n    FROM user_events\n),\nSessionFlags AS (\n    SELECT \n        *,\n        -- Flag 1 if first event (NULL) or inactive > 30 minutes\n        CASE \n            WHEN minutes_since_last_event IS NULL OR minutes_since_last_event > 30 THEN 1 \n            ELSE 0 \n        END AS is_new_session\n    FROM EventDelays\n)\n-- Create unique Session ID via running sum of session flags\nSELECT \n    event_id, user_id, event_time, page_url,\n    CONCAT(user_id, '_', SUM(is_new_session) OVER (\n        PARTITION BY user_id ORDER BY event_time\n    )) AS session_id\nFROM SessionFlags\nORDER BY user_id, event_time;",
              explanation:
                "CTE 1 measures elapsed minutes from each user's prior event via `LAG()`, CTE 2 marks session boundaries (`1` for first event or `> 30` minutes idle), and the final `SELECT` sums those flags into a unique `session_id`."
            },
            tradeoffs:
              "• **Advantage:** Scales linearly `O(N log N)` across PostgreSQL, BigQuery, Snowflake, and Spark SQL with zero self-joins.\n• **Skew Pitfall:** Bot accounts with millions of clicks in a single `PARTITION BY user_id` can spill memory on one worker node—filter bots or add a deterministic tie-breaker `(event_time, event_id)` in `ORDER BY`.\n• **Incremental Batching:** In nightly ETL pipelines, include a 30+ minute lookback overlap from the previous day so midnight-crossing sessions don't split falsely.",
            importantTakeaways: [
              "Sessionization is a 2-step window pattern: `LAG()` to detect `> 30m` gaps (`1`/`0`), then running `SUM()` to assign session IDs.",
              "Always add `event_id` as a tie-breaker in `ORDER BY event_time, event_id` so identical timestamps stay deterministic.",
              "Index `(user_id, event_time)` in OLTP Postgres or cluster/partition by `user_id` in analytical warehouses."
            ],
            followUpQuestions: [
              {
                question: "How do you calculate average session duration once session IDs are established?",
                answer: "Wrap the query in a CTE and aggregate by `session_id`: `SELECT AVG(EXTRACT(EPOCH FROM (MAX(event_time) - MIN(event_time))))` after grouping per `session_id` (note that single-click sessions have duration `0`)."
              },
              {
                question: "How do you handle midnight-crossing or slightly out-of-order mobile events in sessionization?",
                answer: "Order strictly by client `event_time` (not `ingested_at`), and in daily batch pipelines read a lookback buffer (e.g., `>= run_date - INTERVAL '1 hour'`) so sessions spanning midnight stay stitched together."
              }
            ],
            usedInProduction:
              "Product analytics pipelines in Segment, Mixpanel, and dbt models run this exact `LAG` + running `SUM` pattern over raw clickstreams to build user session tables.",
            relatedTopics: ["LAG & LEAD", "Running Total & Moving Averages", "Islands & Gaps"]
          }
        },
        {
          id: "sql-window-aggregate-vs-group-by",
          question: "What is the difference between Window Aggregates (SUM() OVER ()) and Standard GROUP BY aggregates?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`GROUP BY` collapses multiple rows into one summary row per group, dropping individual row columns. Window aggregates (`SUM() OVER (...)`) compute the same group totals while keeping every individual row intact in the output.",
            mentalModel:
              "`GROUP BY` is a blender: toss in 5 apples and you get 1 cup of applesauce (the individual apples disappear). A Window Aggregate puts a weight sticker on each apple saying \"Total basket = 900g\" while handing all 5 whole apples back to you.",
            whatItIs:
              "Both compute summaries (`SUM`, `COUNT`, `AVG`, `MIN`, `MAX`), but they differ in whether output rows collapse.\n\n**Concrete Example (`employees`: [Ada Eng $120k, Bob Eng $80k, Cal HR $70k]):**\n1. **`SELECT department, SUM(salary) FROM employees GROUP BY department`:**\n   • Collapses the 3 rows into **2 summary rows**: `(Eng, $200k)` and `(HR, $70k)`.\n   • You cannot include `name` without either adding it to `GROUP BY` (which destroys the department total) or joining back to `employees`.\n2. **`SELECT name, department, salary, SUM(salary) OVER (PARTITION BY department) FROM employees`:**\n   • Keeps **all 3 individual rows** and attaches the department total next to each person: `(Ada, Eng, $120k, $200k)`, `(Bob, Eng, $80k, $200k)`, `(Cal, HR, $70k, $70k)`.\n   • Lets you compute `salary * 100.0 / SUM(...) OVER (...)` (Ada = `60%` of Eng payroll) in a single table pass.",
            whyItExists:
              "Reports constantly need to compare each individual item against its group—such as each employee's share of department payroll or each product's share of category revenue—without writing ugly self-joins against aggregated subqueries.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Window Aggregates vs GROUP BY",
              headers: ["Feature / Dimension", "Window Aggregate (`SUM() OVER (...)`)", "Standard `GROUP BY` Clause"],
              rows: [
                ["Output Cardinality", "Preserves 100% of input rows (1 input row = 1 output row)", "Collapses rows: 1 output row per distinct group key"],
                ["Non-Grouped Columns", "Can project any column from base tables freely", "Cannot project un-aggregated columns not present in GROUP BY"],
                ["Syntax Location", "Written in SELECT projection or ORDER BY", "Dedicated clause after WHERE and before HAVING"],
                ["Execution Phase", "Phase 5: Evaluated during SELECT phase", "Phase 3: Evaluated before HAVING and SELECT"],
                ["Filtering Results", "Must wrap in CTE/subquery to filter on window result", "Filtered directly via HAVING clause in same query"],
                ["Primary Use Case", "Ratios, percentage of total, moving metrics alongside row detail", "Summary tables, dashboards, rollups"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Comparing Individual Salary to Department Total & Average:\nSELECT \n    emp_id,\n    name,\n    department,\n    salary,\n    -- Window aggregate calculates dept total without collapsing rows:\n    SUM(salary) OVER (PARTITION BY department) AS dept_total_payroll,\n    -- Calculate employee's percentage contribution to department payroll:\n    ROUND(\n        (salary * 100.0) / SUM(salary) OVER (PARTITION BY department), \n        2\n    ) AS pct_of_dept_payroll\nFROM employees\nORDER BY department, salary DESC;",
              explanation:
                "`SUM(salary) OVER (PARTITION BY department)` computes each department's total payroll while keeping every employee's row visible so `pct_of_dept_payroll` can be computed inline."
            },
            tradeoffs:
              "• **Advantage:** Eliminates extra `JOIN`s back to `GROUP BY` subqueries when you need both detail columns and group totals.\n• **Limitation:** Window functions cannot appear in `WHERE` or `HAVING`; wrap the query in a CTE if you want to filter by the window output.\n• **Memory Cost:** Large partitions without a matching `(partition_col, order_col)` index require an in-memory or disk sort during `SELECT`.",
            importantTakeaways: [
              "`GROUP BY` collapses rows (Phase 3, filtered by `HAVING`); Window Aggregates keep every row (Phase 5, filtered via CTE + outer `WHERE`).",
              "Use `SUM(val) OVER (PARTITION BY grp)` to compute percentages or deltas against a group total in one scan.",
              "Yes—you can combine `GROUP BY` and Window Functions in one query: `GROUP BY` collapses rows first, then `OVER()` ranks or totals those grouped buckets."
            ],
            followUpQuestions: [
              {
                question: "Can you combine GROUP BY and Window Functions in the same query?",
                answer: "Yes! `GROUP BY` runs in phase 3 to collapse rows into summary buckets first, and then window functions run in phase 5 over those aggregated buckets—for example `SELECT dept, SUM(sales), RANK() OVER (ORDER BY SUM(sales) DESC) FROM sales GROUP BY dept`."
              },
              {
                question: "What does SUM(amount) OVER () with empty parentheses do?",
                answer: "Empty `OVER ()` treats the entire result set as one single partition, returning the grand total across all surviving rows next to every row (great for computing `% of total revenue`)."
              }
            ],
            usedInProduction:
              "Financial breakdowns, e-commerce order summaries, and analytics tables compute item share-of-total percentages (`item_total / SUM(item_total) OVER ()`) in one pass using window aggregates.",
            relatedTopics: ["GROUP BY & ROLLUP", "Logical Execution Order", "Top N per Category"]
          }
        }
      ]
    }
  ]
};
