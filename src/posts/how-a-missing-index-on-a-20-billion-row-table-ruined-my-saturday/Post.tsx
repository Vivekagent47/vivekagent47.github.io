export default function Post() {
  return (
    <>
      <p><em>A real story from a previous job: user tracking, Shopify events, 20 billion rows, 100% CPU, and my CTO calling while I was at a party.</em></p>
      <hr />
      <p>I want to tell you something that happened to me at a previous company, because I think about it every time I'm designing a new table or reviewing someone else's query.</p>
      <p>We were building a user behaviour tracking platform. Think of it like a self-hosted analytics layer. Clients would plug it into their Shopify stores, WooCommerce setups, and other e-commerce apps, and we'd track user events, build behavioural profiles, and help them optimise their marketing strategy. Add to cart, page views, checkout starts, abandonment, all of it.</p>
      <p>{"The data volume was enormous. Our main event table had around "}<strong>20 billion rows</strong>{". Our users table had about "}<strong>200,000 unique users</strong>. And we had an add-to-cart table that sat in between, acting as a bridge during transformations.</p>
      <p>Everything worked fine in testing. Of course it did. Test environments always lie to you.</p>
      <p>Then we pushed to production. And my Saturday fell apart.</p>
      <hr />
      <h2>The Setup: A Transformation That Seemed Fine</h2>
      <p>{"Here's what the system was doing. Every time an event came in, a user clicking something, adding a product, visiting a page, we needed to run a transformation on that raw event data before storing it in a processed form. That transformation needed to join against two other tables: the "}<strong>users table</strong>{" to pull user attributes and segment data, and the "}<strong>add-to-cart table</strong>{" to correlate cart behaviour with the incoming event."}</p>
      <p>The query looked roughly like this:</p>
      <pre tabIndex={0} role="region" aria-label="SQL transformation query"><code className="language-sql">{"SELECT\n  e.event_id,\n  e.event_type,\n  e.event_timestamp,\n  u.user_segment,\n  u.acquisition_source,\n  atc.cart_value,\n  atc.product_ids\nFROM events e\nJOIN users u ON e.user_id = u.user_id\nJOIN add_to_cart atc ON e.session_id = atc.session_id\nWHERE e.event_timestamp >= NOW() - INTERVAL '1 hour'\n  AND e.event_type IN ('add_to_cart', 'checkout_start', 'purchase');"}</code></pre>
      <p>On a test environment with a few thousand rows: fast. Clean. No issues. A junior developer on the team wrote it, it passed review, it looked fine. We shipped it.</p>
      <p>{"What nobody checked was whether there were indexes on "}<code>{"e.user_id"}</code>{", "}<code>{"e.session_id"}</code>{", or "}<code>{"e.event_type"}</code>{" on the events table. On a table with 20 billion rows."}</p>
      <p>There weren't.</p>
      <hr />
      <h2>The Saturday Phone Call</h2>
      <p>It was a Saturday. I was in proper party mode, not thinking about databases, not thinking about work, thinking about absolutely nothing related to event tracking pipelines.</p>
      <p>My phone buzzed. Then buzzed again. Then rang.</p>
      <p>My CTO. Then my manager. Both at the same time.</p>
      <p>I picked up. The call was not a social one.</p>
      <p><em>"The database is at 100% CPU. Everything is timing out. A client logged in to pull their analytics report and the app just hung. We need you on this now."</em></p>
      <p>I left the party, opened my laptop, and pulled up the monitoring dashboard. The CPU graph looked like a cliff edge: flat, flat, flat, then straight up to 100% and stuck there. Every query in the system was slow. Not just the transformation query, everything, because the database was so overwhelmed that even simple lookups were queuing up behind the monster queries hammering the event table.</p>
      <p>And here's the part that made it worse: someone on the team, trying to help, had already identified that it was probably an index issue. So they did the logical thing.</p>
      <p>{"They ran "}<code>{"CREATE INDEX"}</code>{" on the events table."}</p>
      <p>On a 20 billion row table. In production. During an active crisis.</p>
      <hr />
      <h2>Why Creating an Index Made Everything Worse</h2>
      <p>This is the thing I want every developer to understand, because it's completely counterintuitive.</p>
      <p>{"When you run "}<code>{"CREATE INDEX"}</code>{" on a large table, PostgreSQL has to read every single row in that table to build the index. On 20 billion rows, that process takes a long time, potentially hours. And by default, "}<code>{"CREATE INDEX"}</code>{" holds a lock on the table that blocks writes while it runs."}</p>
      <p>So we now had:</p>
      <ul>
        <li>The original transformation query hammering the CPU with full sequential scans</li>
        <li>{"A new "}<code>{"CREATE INDEX"}</code>{" command consuming additional I/O and CPU to build the index"}</li>
        <li>That index build holding a partial lock that was backing up write queries</li>
        <li>The database CPU sitting at 100% with a queue of queries piling up behind everything</li>
      </ul>
      <p>It was like trying to fix a traffic jam by adding roadworks in the middle of it.</p>
      <p>The first thing we did was cancel the index creation:</p>
      <pre tabIndex={0} role="region" aria-label="SQL to cancel index creation"><code className="language-sql">{"-- Find the index creation process\nSELECT pid, query, state, wait_event_type, wait_event\nFROM pg_stat_activity\nWHERE query LIKE '%CREATE INDEX%';\n\n-- Cancel it\nSELECT pg_cancel_backend(pid);"}</code></pre>
      <p>Cancelling the index build immediately freed up resources. CPU dropped from 100% to around 60%. Still bad, but at least the database stopped actively fighting itself.</p>
      <hr />
      <h2>Understanding What Was Actually Happening</h2>
      <p>{"Once we could think clearly, I ran "}<code>{"EXPLAIN ANALYZE"}</code>{" on the transformation query. This command is your best friend in a crisis. It shows you exactly what PostgreSQL is doing with a query, step by step, and how long each step takes."}</p>
      <pre tabIndex={0} role="region" aria-label="SQL EXPLAIN ANALYZE query"><code className="language-sql">{"EXPLAIN ANALYZE\nSELECT\n  e.event_id,\n  e.event_type,\n  e.event_timestamp,\n  u.user_segment,\n  u.acquisition_source,\n  atc.cart_value,\n  atc.product_ids\nFROM events e\nJOIN users u ON e.user_id = u.user_id\nJOIN add_to_cart atc ON e.session_id = atc.session_id\nWHERE e.event_timestamp >= NOW() - INTERVAL '1 hour'\n  AND e.event_type IN ('add_to_cart', 'checkout_start', 'purchase');"}</code></pre>
      <p>The output was brutal:</p>
      <pre tabIndex={0} role="region" aria-label="EXPLAIN ANALYZE output showing sequential scan"><code className="language-text">{"Seq Scan on events  (cost=0.00..48239410.00 rows=20000000000)\n  Filter: (event_timestamp >= (now() - '01:00:00'::interval)\n           AND event_type IN ('add_to_cart', 'checkout_start', 'purchase'))\n  Rows Removed by Filter: 19987432011\n  Execution Time: 847293.22 ms\n\nHash Join on users\n  Hash Cond: (e.user_id = u.user_id)\n  ...\n\nHash Join on add_to_cart\n  Hash Cond: (e.session_id = atc.session_id)\n  ..."}</code></pre>
      <p><code>{"Seq Scan on events"}</code>: sequential scan across 20 billion rows. PostgreSQL was reading every single event ever recorded, then filtering down to just the last hour's worth. Nearly 20 billion rows thrown away after being read.</p>
      <p><code>{"Execution Time: 847293.22 ms"}</code>{". That's "}<strong>14 minutes</strong>{" for a single query. And this query was running continuously, triggered by every incoming event. The system was queuing up dozens of them simultaneously."}</p>
      <hr />
      <h2>The Real Fix: Rewrite First, Then Index Right</h2>
      <p>Here's what we actually did, in order. The order matters.</p>
      <p><strong>Step 1: Kill the runaway queries immediately</strong></p>
      <pre tabIndex={0} role="region" aria-label="SQL to terminate long-running queries"><code className="language-sql">{"-- Find the long-running queries\nSELECT pid, now() - query_start AS duration, query\nFROM pg_stat_activity\nWHERE state = 'active'\nORDER BY duration DESC;\n\n-- Terminate them\nSELECT pg_terminate_backend(pid)\nFROM pg_stat_activity\nWHERE state = 'active'\n  AND now() - query_start > interval '5 minutes';"}</code></pre>
      <p>This immediately reduced CPU load. The database could breathe again.</p>
      <p><strong>Step 2: Rewrite the query</strong></p>
      <p>The query itself had a structural problem beyond just the missing index. It was pulling way more data than it needed, joining too broadly, and not filtering early enough. We rewrote it to filter aggressively before joining:</p>
      <pre tabIndex={0} role="region" aria-label="Rewritten SQL query filtering events first"><code className="language-sql">{"-- Rewritten: filter events first, then join\nWITH recent_events AS (\n  SELECT event_id, event_type, event_timestamp, user_id, session_id\n  FROM events\n  WHERE event_timestamp >= NOW() - INTERVAL '1 hour'\n    AND event_type IN ('add_to_cart', 'checkout_start', 'purchase')\n)\nSELECT\n  re.event_id,\n  re.event_type,\n  re.event_timestamp,\n  u.user_segment,\n  u.acquisition_source,\n  atc.cart_value,\n  atc.product_ids\nFROM recent_events re\nJOIN users u ON re.user_id = u.user_id\nLEFT JOIN add_to_cart atc ON re.session_id = atc.session_id;"}</code></pre>
      <p>This tells PostgreSQL to narrow down the events table first, then join against the smaller result set, instead of joining 20 billion rows against 200,000 users and then filtering.</p>
      <p><strong>{"Step 3: Add indexes properly, using "}<code>{"CONCURRENTLY"}</code></strong></p>
      <p>{"This is the thing nobody told the person who ran "}<code>{"CREATE INDEX"}</code>{" during the crisis. PostgreSQL has a flag called "}<code>{"CONCURRENTLY"}</code>{" that builds the index without locking the table for writes. It takes longer to build, but it doesn't block anything while it runs."}</p>
      <pre tabIndex={0} role="region" aria-label="SQL to create indexes concurrently"><code className="language-sql">{"-- Safe way to add an index on a large production table\n-- CONCURRENTLY = no write lock, safe to run during traffic\nCREATE INDEX CONCURRENTLY idx_events_timestamp\nON events(event_timestamp DESC);\n\nCREATE INDEX CONCURRENTLY idx_events_type_timestamp\nON events(event_type, event_timestamp DESC);\n\nCREATE INDEX CONCURRENTLY idx_events_user_id\nON events(user_id);\n\nCREATE INDEX CONCURRENTLY idx_events_session_id\nON events(session_id);"}</code></pre>
      <p>{"We ran these one at a time, monitoring CPU after each one. The "}<code>{"CONCURRENTLY"}</code>{" flag meant each index built in the background without causing another crisis."}</p>
      <p><strong>Step 4: The composite index that actually mattered most</strong></p>
      <p>{"After the immediate fire was out, we looked at the query pattern properly. The transformation query almost always filtered by "}<code>{"event_type"}</code>{" and "}<code>{"event_timestamp"}</code>{" together. Two separate indexes on those columns individually are less efficient than one composite index on both, because PostgreSQL has to do extra work to combine two separate indexes, whereas a composite index covers the combined condition directly."}</p>
      <pre tabIndex={0} role="region" aria-label="SQL to create composite partial index"><code className="language-sql">{"-- The composite index that should have existed from day one\nCREATE INDEX CONCURRENTLY idx_events_type_timestamp_composite\nON events(event_type, event_timestamp DESC)\nWHERE event_type IN ('add_to_cart', 'checkout_start', 'purchase');"}</code></pre>
      <p>{"Notice the "}<code>{"WHERE"}</code>{" clause at the end. That makes it a "}<strong>partial index</strong>{". It only indexes the rows where "}<code>{"event_type"}</code>{" is one of the three values we actually query. On a 20 billion row table where maybe 30% of events are those types, that's the difference between indexing 20 billion rows and indexing 6 billion. Smaller index, faster to build, faster to use, less storage."}</p>
      <p>{"After the composite index was built, "}<code>{"EXPLAIN ANALYZE"}</code>{" told a different story:"}</p>
      <pre tabIndex={0} role="region" aria-label="EXPLAIN ANALYZE output showing index scan"><code className="language-text">{"Index Scan using idx_events_type_timestamp_composite on events\n  Index Cond: (event_type IN ('add_to_cart', 'checkout_start', 'purchase')\n               AND event_timestamp >= (now() - '01:00:00'::interval))\n  Execution Time: 284.17 ms"}</code></pre>
      <p>From 14 minutes to 284 milliseconds. On 20 billion rows.</p>
      <p>The whole crisis, the call from the CTO, the diagnosis, the query rewrite, the safe index builds, the monitoring, took about 3 hours.</p>
      <hr />
      <h2>What I Actually Learned From This</h2>
      <p>Beyond the technical fixes, here's what stayed with me.</p>
      <p><strong>Test environments are lies.</strong>{" A query that runs in 40ms on 10,000 rows will not run in 40ms on 20 billion rows. It will run in 14 minutes. The only way to catch this before production is to load test with realistic data volumes, or to think carefully about query plans before you ship."}</p>
      <p><strong><code>{"EXPLAIN ANALYZE"}</code>{" before you ship anything touching a large table."}</strong>{" Run it in staging with a production-sized dataset if you can. Look for "}<code>{"Seq Scan"}</code>{" on large tables. That's your warning sign."}</p>
      <p><strong>{"Never run "}<code>{"CREATE INDEX"}</code>{" without "}<code>{"CONCURRENTLY"}</code>{" on a live production table."}</strong>{" Just don't. It will lock writes and make your crisis worse. Always use "}<code>{"CONCURRENTLY"}</code>. Yes, it takes longer. That's fine.</p>
      <p><strong>Composite indexes are not the same as multiple single indexes.</strong>{" A composite index on "}<code>{"(event_type, event_timestamp)"}</code>{" is specifically built for queries that filter on both columns together. Two separate indexes require PostgreSQL to do a bitmap merge: more work, less efficient. Know your query patterns before you design your indexes."}</p>
      <p><strong>The left-prefix rule will bite you eventually.</strong>{" A composite index on "}<code>{"(event_type, event_timestamp)"}</code>{" helps queries that filter on "}<code>{"event_type"}</code>{" first. It does not help a query that only filters on "}<code>{"event_timestamp"}</code>. The index is only usable from the leftmost column.</p>
      <pre tabIndex={0} role="region" aria-label="SQL examples for composite index left-prefix rule"><code className="language-sql">{"-- Uses the composite index\nWHERE event_type = 'purchase' AND event_timestamp >= NOW() - INTERVAL '1 hour'\n\n-- Uses the composite index partially (just the first column)\nWHERE event_type = 'purchase'\n\n-- Does not use the composite index: skips the first column\nWHERE event_timestamp >= NOW() - INTERVAL '1 hour'"}</code></pre>
      <p><strong>Partial indexes are underused and genuinely powerful.</strong>{" If your query always filters on a specific subset of values, only index that subset. Especially on billion-row tables where the size of the index itself becomes a performance concern."}</p>
      <p><strong>Wrapping an indexed column in a function silently kills the index.</strong>{" "}<code>{"DATE(record_date)"}</code>{", "}<code>{"LOWER(email)"}</code>{", "}<code>{"EXTRACT(YEAR FROM created_at)"}</code>: all of them prevent PostgreSQL from using the index on that column. Rewrite the condition so the column stands bare on one side, or create a functional index on the transformed value itself.</p>
      <p>That last one deserves its own section because it's so easy to miss and so painful when you don't.</p>
      <hr />
      <h2>The Silent Index Killer Nobody Warns You About: Function Wrapping</h2>
      <p>{"After the crisis was resolved and we were doing a proper post-incident review, we found something else hiding in the codebase. Another query, not the one that caused the Saturday meltdown, but a related reporting query, had this in its "}<code>{"WHERE"}</code>{" clause:"}</p>
      <pre tabIndex={0} role="region" aria-label="SQL example wrapping indexed column in DATE()"><code className="language-sql">{"-- Someone wrote this thinking it would filter by date\nWHERE DATE(record_date) = '2024-01-15'"}</code></pre>
      <p>{"Looks completely reasonable. Filter events by a specific date, strip the time component with "}<code>{"DATE()"}</code>, done.</p>
      <p>{"Except the index on "}<code>{"record_date"}</code>{" was completely ignored. The query was doing a full sequential scan on 20 billion rows, every single time it ran."}</p>
      <p>{"Here's why. When you have an index on "}<code>{"record_date"}</code>{", PostgreSQL has that column's values stored and sorted in the index. But "}<code>{"DATE(record_date)"}</code>{" is not "}<code>{"record_date"}</code>{", it's the result of a function applied to "}<code>{"record_date"}</code>{". PostgreSQL can't use the index on "}<code>{"record_date"}</code>{" to look up values of "}<code>{"DATE(record_date)"}</code>{", because those are two different things. It has to compute "}<code>{"DATE(record_date)"}</code>{" for every single row first, and only then can it filter. Which means reading every row. Which means sequential scan."}</p>
      <pre tabIndex={0} role="region" aria-label="SQL examples of function wrapping that breaks indexes"><code className="language-sql">{"-- Wraps the column in a function: index on record_date is ignored\nWHERE DATE(record_date) = '2024-01-15'\n\n-- Same problem: EXTRACT wraps the column, index ignored\nWHERE EXTRACT(YEAR FROM record_date) = 2024\n\n-- Same problem: any function wrapping the column breaks index usage\nWHERE UPPER(email) = 'VIVEK@EXAMPLE.COM'\nWHERE LOWER(status) = 'active'\nWHERE TO_CHAR(created_at, 'YYYY-MM') = '2024-01'"}</code></pre>
      <p>{"The fix is simple: "}<strong>rewrite the condition so the indexed column stands alone on one side, with no function wrapping it.</strong></p>
      <pre tabIndex={0} role="region" aria-label="SQL examples using bare columns and functional indexes"><code className="language-sql">{"-- Column is bare: index on record_date is used\nWHERE record_date >= '2024-01-15'\n  AND record_date < '2024-01-16'\n\n-- For year filtering: column stays unwrapped\nWHERE record_date >= '2024-01-01'\n  AND record_date < '2025-01-01'\n\n-- For case-insensitive email: use a functional index instead\n-- First create the index on the function itself:\nCREATE INDEX idx_users_email_lower ON users(LOWER(email));\n-- Then query matches the index:\nWHERE LOWER(email) = 'vivek@example.com'"}</code></pre>
      <p>{"That last pattern, a "}<strong>functional index</strong>{", is the right tool when you genuinely need to query on a transformed value. Instead of applying a function to a column in your "}<code>{"WHERE"}</code>{" clause, which breaks the index, you create an index on the function result itself. PostgreSQL pre-computes "}<code>{"LOWER(email)"}</code>{" for every row and stores that in the index. Your query then matches exactly what's in the index."}</p>
      <pre tabIndex={0} role="region" aria-label="SQL before and after rewriting DATE() filter"><code className="language-sql">{"-- Real example from our codebase after the fix\n-- Before: DATE(record_date) = '2024-01-15' -> seq scan, 20 billion rows\n-- After: range condition -> index scan, milliseconds\n\n-- Old query: silent seq scan\nSELECT *\nFROM events\nWHERE DATE(record_date) = '2024-01-15'\n  AND event_type = 'purchase';\n\n-- Rewritten: index on (event_type, record_date) gets used\nSELECT *\nFROM events\nWHERE event_type = 'purchase'\n  AND record_date >= '2024-01-15'\n  AND record_date < '2024-01-16';"}</code></pre>
      <p>{"The "}<code>{"EXPLAIN ANALYZE"}</code>{" output before and after told the whole story:"}</p>
      <pre tabIndex={0} role="region" aria-label="EXPLAIN ANALYZE output before and after removing DATE()"><code className="language-text">{"-- Before (function wrapping):\nSeq Scan on events\n  Filter: (date(record_date) = '2024-01-15'::date)\n  Rows Removed by Filter: 19999847231\n  Execution Time: 763241.88 ms   <- 12 minutes\n\n-- After (bare column with range):\nIndex Scan using idx_events_type_date on events\n  Index Cond: (event_type = 'purchase'\n               AND record_date >= '2024-01-15'\n               AND record_date < '2024-01-16')\n  Execution Time: 143.22 ms   <- under 150ms"}</code></pre>
      <p>Same data. Same result. One version reads 20 billion rows. The other reads a few thousand.</p>
      <p>This is the kind of thing that hides in a codebase for months, or years, because it doesn't cause an immediate crash. It just quietly makes every query slightly slower, slightly more expensive, until the data grows large enough that "slightly slower" becomes "completely unusable."</p>
      <p>{"The rule is simple and worth tattooing somewhere visible: "}<strong>{"never wrap an indexed column in a function in a "}<code>{"WHERE"}</code>{" clause. Rewrite the condition so the column stands alone, or create a functional index on the transformed value."}</strong></p>
      <hr />
      <h2>The Reference I Keep Now</h2>
      <p>Before adding any index to a large table, I ask myself these questions:</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="index-checklist-caption">
        <table>
          <caption id="index-checklist-caption">Checklist before adding an index to a large table</caption>
          <thead>
            <tr><th scope="col">Question</th><th scope="col">Why it matters</th></tr>
          </thead>
          <tbody>
            <tr><td>What query pattern am I optimising for?</td><td>Index design follows query patterns, not intuition</td></tr>
            <tr><td>Is this column high cardinality?</td><td>Low cardinality columns like status values and booleans rarely benefit from indexes</td></tr>
            <tr><td>Is this table write-heavy?</td><td>Every index slows down inserts and updates</td></tr>
            <tr><td>Should this be a composite index?</td><td>If queries always filter on multiple columns together, yes</td></tr>
            <tr><td>Can I use a partial index?</td><td>If queries always filter a specific subset, only index that subset</td></tr>
            <tr><td>{"Am I using "}<code>{"CONCURRENTLY"}</code>?</td><td>Always on production tables with live traffic</td></tr>
            <tr><td>Is any indexed column wrapped in a function?</td><td><code>{"DATE(col)"}</code>{", "}<code>{"LOWER(col)"}</code>, and similar patterns silently kill the index unless you rewrite or use a functional index</td></tr>
          </tbody>
        </table>
      </div>
      <p>And the commands I run every time:</p>
      <pre tabIndex={0} role="region" aria-label="SQL commands to inspect and audit index usage"><code className="language-sql">{"-- Before: see what the planner is doing\nEXPLAIN ANALYZE <your query>;\n\n-- After: verify the index is actually being used\nSELECT indexname, idx_scan, idx_tup_read\nFROM pg_stat_user_indexes\nWHERE tablename = 'events'\nORDER BY idx_scan DESC;\n\n-- Periodically: find indexes nobody is using\nSELECT indexname, idx_scan\nFROM pg_stat_user_indexes\nWHERE tablename = 'events'\n  AND idx_scan = 0;"}</code></pre>
      <p>That last one, finding indexes with zero scans, is how you find the indexes you're paying the write penalty for without getting any read benefit. Drop them.</p>
      <hr />
      <h2>The Postmortem</h2>
      <p>The official root cause we wrote up:</p>
      <p><em>{"\"Transformation query introduced without index analysis on production-scale data. Missing composite index on "}<code>{"event_type"}</code>{" and "}<code>{"event_timestamp"}</code>{" caused sequential scans across 20 billion rows under production load.\""}</em></p>
      <p>But the real lesson, the one I think about whenever I'm designing something that touches a large table:</p>
      <p><strong>Indexes are not something you add when production breaks. They're a decision you make when you design the query, based on what the data actually looks like at scale.</strong></p>
      <p>The best time to think about this was before we pushed that transformation to production. The second best time was right then, at 11pm on a Saturday, with my CTO still on the call waiting for the CPU graph to come down.</p>
      <p>It did come down. Eventually.</p>
      <p>{"And I've never shipped a query touching a large table without running "}<code>{"EXPLAIN ANALYZE"}</code>{" first. Not once since that day."}</p>
      <hr />
      <p><em>{"If you've got a production database horror story, especially one involving a well-meaning "}<code>{"CREATE INDEX"}</code>{" that made things dramatically worse, I'd genuinely love to hear it in the comments."}</em></p>
    </>
  );
}
