export default function Post() {
  return (
    <>
      <p>When building high-performance backend systems, few optimizations yield as dramatic a return on investment as proper database indexing. A query that takes seconds of cpu time scanning raw disk blocks can drop to mere milliseconds once a B-Tree index is introduced.</p>
      <p>{"However, while both "}<strong>PostgreSQL</strong>{" and "}<strong>MySQL (InnoDB)</strong>{" rely heavily on "}<strong>B-Tree indexes</strong>, the internal storage engines backing these databases operate on fundamentally different architectures. MySQL unifies table storage inside B-Trees ("B-Trees all the way down"), whereas PostgreSQL cleanly separates raw record storage (Heaps) from index structures.</p>
      <p>In this deep dive, we will explore the internal mechanics of database indexing, compare MySQL's clustered index approach against PostgreSQL's heap-and-tuple model, and analyze how these structural decisions impact query execution.</p>
      <hr />
      <h2>1. The Cost of Missing Indexes: A Real-World Benchmark</h2>
      <p>To appreciate how database indexes work, we must first look at what happens when they are absent.</p>
      <p>{"When a query executes without an applicable index, the database engine has no choice but to perform a "}<strong>full sequential scan</strong>{". This means reading every physical disk block allocated to the table, inspecting each row line by line to evaluate the "}<code>{"WHERE"}</code>{" condition."}</p>
      <p>Consider a search on an IMDb table containing millions of movie records:</p>
      <pre tabIndex={0} role="region" aria-label="SQL benchmark query on titles table"><code className="language-sql">{"SELECT COUNT(*)\nFROM titles\nWHERE primary_title = 'The Matrix';"}</code></pre>
      <h3>Benchmark Comparison</h3>
      <ul>
        <li>
          <p><strong>Without an Index (Full Table Scan):</strong></p>
          <ul>
            <li><strong>PostgreSQL:</strong>{" ~300 ms"}</li>
            <li><strong>MySQL (InnoDB):</strong>{" ~1.9 seconds"}</li>
          </ul>
        </li>
        <li>
          <p><strong>With a B-Tree Index (<code>{"CREATE INDEX"}</code>{" on "}<code>{"primary_title"}</code>):</strong></p>
          <ul>
            <li><strong>PostgreSQL:</strong>{" ~5 ms"}</li>
            <li><strong>MySQL (InnoDB):</strong>{" ~0.1 ms (0.0001 seconds)"}</li>
          </ul>
        </li>
      </ul>
      <p>{"Adding a B-Tree index converts a high-latency sequential scan (O(N)) into a logarithmic tree traversal (O(log N)). But "}<em>how</em>{" each database reaches the target data on disk differs dramatically."}</p>
      <hr />
      <h2>2. MySQL (InnoDB): "B-Trees All the Way Down"</h2>
      <p>{"MySQL’s default storage engine, "}<strong>InnoDB</strong>{", organizes all table data around a "}<strong>Clustered Index</strong>{" architecture."}</p>
      <h3>The Primary Clustered Index</h3>
      <p>{"In InnoDB, a table "}<strong>is</strong>{" a B-Tree. When you create a table with a Primary Key, InnoDB stores the entire table inside a B-Tree indexed by that Primary Key."}</p>
      <pre tabIndex={0} role="region" aria-label="Diagram: InnoDB primary clustered B-Tree with full row data in leaf nodes"><code>{"                  [ Primary Key B-Tree Root ]\n                             /   \\\n               [ Internal Node ]  [ Internal Node ]\n                    /                   \\\n   [ Leaf Node: PK=1 + Full Row ]   [ Leaf Node: PK=2 + Full Row ]"}</code></pre>
      <ul>
        <li><strong>Leaf Node Contents:</strong>{" The leaf nodes of the primary clustered index do not merely contain references; they contain the "}<strong>actual, full row data</strong>{" (all columns) associated with that Primary Key."}</li>
      </ul>
      <h3>{"Secondary & Composite Indexes in MySQL"}</h3>
      <p>{"When you create a secondary index (e.g., on "}<code>{"name"}</code>), InnoDB creates an entirely separate, secondary B-Tree.</p>
      <pre tabIndex={0} role="region" aria-label="Diagram: InnoDB secondary index B-Tree storing indexed value and primary key"><code>{"                  [ Secondary Index B-Tree (Name) ]\n                                 /   \\\n      [ Leaf Node: Name=\"Tim\" + PK=42 ]   [ Leaf Node: Name=\"Ben\" + PK=88 ]"}</code></pre>
      <ul>
        <li>
          <p><strong>Secondary Leaf Node Contents:</strong>{" Instead of pointing to a physical disk location, secondary index leaf nodes store:"}</p>
          <ol>
            <li>{"The indexed column value (e.g., "}<code>{"Name = 'Tim'"}</code>).</li>
            <li>{"The "}<strong>Primary Key ID</strong>{" (e.g., "}<code>{"PK = 42"}</code>).</li>
          </ol>
        </li>
      </ul>
      <h3>The Double Lookup Mechanism</h3>
      <p>{"If a query selects columns that are not stored inside the secondary index (e.g., searching by "}<code>{"name"}</code>{" to select "}<code>{"email"}</code>{"), MySQL performs a "}<strong>double lookup</strong>:</p>
      <ol>
        <li><strong>Step 1 (Secondary Index Traversal):</strong>{" MySQL traverses the secondary B-Tree for "}<code>{"name = 'Tim'"}</code>{" and retrieves the associated Primary Key ID ("}<code>{"PK = 42"}</code>).</li>
        <li><strong>Step 2 (Primary Clustered Index Traversal):</strong>{" MySQL uses "}<code>{"PK = 42"}</code>{" to traverse the primary clustered B-Tree from the root down to the leaf node where the full record (including "}<code>{"email"}</code>) is stored.</li>
      </ol>
      <p>{"Because both the primary dataset and all secondary indexes are organized as B-Trees, InnoDB's architecture is literally "}<strong>B-Trees inside B-Trees</strong>.</p>
      <hr />
      <h2>{"3. PostgreSQL: Unordered Heap Storage & Tuple Identifiers (CTID)"}</h2>
      <p>PostgreSQL takes a completely decoupled approach: it separates table data from index structures entirely.</p>
      <h3>The Heap Storage Model</h3>
      <p>{"In PostgreSQL, raw table records live in an unordered data structure called a "}<strong>Heap</strong>.</p>
      <pre tabIndex={0} role="region" aria-label="Diagram: PostgreSQL unordered table heap blocks and CTIDs"><code>{"+-----------------------------------------------------------------------+\n|                             TABLE HEAP                                |\n|                                                                       |\n|  [ Block 0 ] -> Row 0 (CTID 0,1), Row 1 (CTID 0,2), Row 2 (CTID 0,3) |\n|  [ Block 1 ] -> Row 0 (CTID 1,1), Row 1 (CTID 1,2), Row 2 (CTID 1,3) |\n+-----------------------------------------------------------------------+"}</code></pre>
      <ul>
        <li><strong>Physical File Separation:</strong>{" The table heap is stored in a separate file on disk, while each index is stored in its own dedicated index file."}</li>
        <li><strong>Heap Organization:</strong>{" A heap consists of physical 8KB disk blocks. Rows are inserted wherever space is available."}</li>
      </ul>
      <h3>Tuple Identifiers (CTID)</h3>
      <p>{"Because records in the heap are unordered, PostgreSQL tracks every physical row using a "}<strong>Tuple Identifier (CTID)</strong>{", which represents a pair: "}<code>{"(Block Number, Row Offset)"}</code>.</p>
      <p>{"For example, a CTID of "}<code>{"(1, 2)"}</code>{" means: "}<em>"Go to Block 1, and read Row Offset 2."</em></p>
      <h3>Single-Hop Index Lookups</h3>
      <p>In PostgreSQL, both Primary Key indexes and secondary indexes are separate B-Tree files that store CTIDs at their leaf nodes.</p>
      <pre tabIndex={0} role="region" aria-label="Diagram: PostgreSQL B-Tree index direct hop to heap block via CTID"><code>{"[ B-Tree Index File (Name) ]\n         |\n         +--> Leaf Node: Name=\"Ben\" | CTID=(1, 2)\n                                          |\n                                          v (Direct Disk Hop)\n                             [ Heap File: Block 1, Row 2 ]\n                             (Full Row Data: ID, Name, Email)"}</code></pre>
      <h3>The Lookup Flow</h3>
      <p>{"When executing a query searching for "}<code>{"name = 'Ben'"}</code>:</p>
      <ol>
        <li><strong>Index Traversal:</strong>{" PostgreSQL walks the B-Tree index for "}<code>{"name"}</code>{" to find the leaf node matching "}<code>{"'Ben'"}</code>.</li>
        <li><strong>Direct Heap Hop:</strong>{" The leaf node reveals "}<code>{"CTID = (1, 2)"}</code>{". PostgreSQL jumps directly to Block 1, Row Offset 2 in the table heap to retrieve non-indexed columns (like "}<code>{"email"}</code>).</li>
      </ol>
      <p>Unlike MySQL's double B-Tree traversal, PostgreSQL performs a single B-Tree traversal followed by a direct physical hop to the heap block.</p>
      <hr />
      <h2>4. The Update Problem: Why Postgres Rewrites Indexes You Never Touched</h2>
      <p>Everything above is about reads. The architectural split shows its teeth on writes.</p>
      <h3>Postgres: New Tuple, New CTID, New Index Entries</h3>
      <p>{"Postgres never updates a row in place. An "}<code>{"UPDATE"}</code>{" writes a brand-new tuple into the heap and marks the old version dead for "}<code>{"VACUUM"}</code>{" to reclaim later. A new tuple lives at a new block and offset, which means a "}<strong>new CTID</strong>.</p>
      <p>Every index entry on that table stores a CTID. A new CTID invalidates all of them.</p>
      <pre tabIndex={0} role="region" aria-label="SQL example updating non-indexed column in PostgreSQL"><code className="language-sql">{"-- users has indexes on: email, created_at, country, last_login\nUPDATE users SET last_login = now() WHERE id = 42;"}</code></pre>
      <p>{"That statement touches one column. But the surviving row version now sits at a different CTID, so Postgres must also insert new entries into the "}<code>{"email"}</code>{", "}<code>{"created_at"}</code>{", and "}<code>{"country"}</code>{" indexes — "}<strong>indexes on columns the statement never mentioned</strong>. That is write amplification, and it falls straight out of the decision to store physical locations in index leaves.</p>
      <h3>HOT: The Escape Hatch</h3>
      <p>{"Postgres mitigates this with "}<strong>Heap-Only Tuples (HOT)</strong>. When an update satisfies two conditions:</p>
      <ol>
        <li>No indexed column changed.</li>
        <li>{"The new tuple fits on the "}<em>same</em>{" heap page as the old one."}</li>
      </ol>
      <p>then Postgres chains the new version to the old one inside that page, and index entries keep pointing at the original CTID. Zero index writes.</p>
      <p>{"Condition 2 is why "}<code>{"fillfactor"}</code>{" matters on update-heavy tables. The default "}<code>{"fillfactor = 100"}</code>{" packs pages completely full at insert time, leaving no room for the new version to land on the same page:"}</p>
      <pre tabIndex={0} role="region" aria-label="SQL example lowering fillfactor in PostgreSQL"><code className="language-sql">{"ALTER TABLE users SET (fillfactor = 85);\n-- new setting only applies to pages written from now on.\n-- to rewrite existing pages: VACUUM FULL (ACCESS EXCLUSIVE lock) or pg_repack (online)"}</code></pre>
      <p>Check whether HOT is actually working:</p>
      <pre tabIndex={0} role="region" aria-label="SQL query checking HOT updates in PostgreSQL"><code className="language-sql">{"SELECT relname, n_tup_upd, n_tup_hot_upd\nFROM pg_stat_user_tables\nWHERE relname = 'users';"}</code></pre>
      <p>{"If "}<code>{"n_tup_hot_upd"}</code>{" tracks close to "}<code>{"n_tup_upd"}</code>, HOT is doing its job. If it sits near zero on a table whose updates only touch non-indexed columns, you are out of free space on the page.</p>
      <h3>MySQL: Update In Place, Secondary Indexes Untouched</h3>
      <p>{"InnoDB updates the row "}<strong>in place</strong>{" inside the clustered index, copying the previous version into the "}<strong>undo log</strong>{" so concurrent readers can still reconstruct it. The primary key does not change, and secondary indexes reference the primary key, not a physical location."}</p>
      <pre tabIndex={0} role="region" aria-label="SQL example updating non-indexed column in MySQL"><code className="language-sql">{"UPDATE users SET last_login = NOW() WHERE id = 42;"}</code></pre>
      <p><code>{"id = 42"}</code>{" is still "}<code>{"id = 42"}</code>. Not one secondary index entry has to move. InnoDB only writes to a secondary index when the indexed column itself changes.</p>
      <blockquote>
        <p><strong>Where this bites in production:</strong>{" a "}<code>{"last_seen"}</code>{" timestamp or a hit counter on a wide, heavily indexed Postgres table. Every tick rewrites every index unless HOT applies. The fix is almost never \"add an index\" — it is lowering "}<code>{"fillfactor"}</code>, or moving the hot column into its own narrow table.</p>
      </blockquote>
      <hr />
      <h2>5. The Insert Problem: Why UUID v4 Wrecks a Clustered Index</h2>
      <p>{"The trade-off runs the other way on inserts. Because an InnoDB table "}<em>is</em>{" its primary key B-Tree, the primary key value decides where the row physically goes."}</p>
      <h3>Sequential Keys vs Random Keys</h3>
      <p>{"With an auto-incrementing key, every insert lands in the rightmost leaf page. That page is already hot in the buffer pool, and InnoDB detects the sequential pattern and fills pages to roughly "}<strong>15/16 (about 94%)</strong>{" before moving on."}</p>
      <p>With a random UUID v4 primary key, every insert targets a random leaf:</p>
      <ol>
        <li>{"The target page is probably not in the buffer pool, so it must be read from disk "}<em>before</em>{" the write."}</li>
        <li>{"The page is usually already full, so InnoDB "}<strong>splits</strong>{" it into two half-full pages."}</li>
        <li>{"Steady state is pages around "}<strong>50% full</strong>{" instead of 94%, so the same data occupies close to twice the pages."}</li>
      </ol>
      <p>{"Public InnoDB benchmarks at 10 million rows put UUID v4 inserts at roughly "}<strong>3× slower</strong>{" than auto-increment, with an index about "}<strong>40% larger</strong>.</p>
      <h3>The Secondary Index Tax</h3>
      <p>{"Then it compounds. Every InnoDB secondary index leaf stores the indexed value "}<strong>plus the primary key</strong>, so primary key width is multiplied across every secondary index on the table:</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="innodb-pk-tax-caption">
        <table>
          <caption id="innodb-pk-tax-caption">InnoDB secondary index overhead by primary key type</caption>
          <thead>
            <tr><th scope="col">Primary key type</th><th scope="col">Bytes per secondary entry</th><th scope="col">100M rows × 5 secondary indexes</th></tr>
          </thead>
          <tbody>
            <tr><td><code>{"BIGINT"}</code></td><td>8</td><td>baseline</td></tr>
            <tr><td><code>{"BINARY(16)"}</code>{" UUID"}</td><td>16</td><td>+4 GB</td></tr>
            <tr><td><code>{"CHAR(36)"}</code>{" UUID"}</td><td>36</td><td>+14 GB</td></tr>
          </tbody>
        </table>
      </div>
      <p>{"Storing a UUID as "}<code>{"CHAR(36)"}</code>{" rather than "}<code>{"BINARY(16)"}</code>{" costs 14 GB of index — all of it competing with your real data for buffer pool."}</p>
      <h3>Postgres Barely Notices</h3>
      <p>{"A Postgres heap has no required order. An insert goes to any page with free space, tracked by the Free Space Map. A random primary key still produces random writes "}<em>inside the primary key's own B-Tree</em>, but:</p>
      <ul>
        <li>The table itself never reorganizes — there are no clustered page splits, because the heap is not a tree.</li>
        <li>{"Primary key width is irrelevant to other indexes. A secondary index leaf stores its key plus a CTID, and a CTID is always "}<strong>6 bytes</strong>{" regardless of what the primary key looks like."}</li>
      </ul>
      <h3>The Fix on Both Sides: Time-Ordered UUIDs</h3>
      <p>UUID v7 puts a millisecond timestamp in the high bits, so values are roughly monotonic and inserts go back to landing at the right edge of the tree while keeping the client-side-generation property people wanted UUIDs for.</p>
      <pre tabIndex={0} role="region" aria-label="SQL examples for time-ordered UUIDs in PostgreSQL and MySQL"><code className="language-sql">{"-- Postgres 18+ has it natively\nCREATE TABLE events (id uuid PRIMARY KEY DEFAULT uuidv7(), ...);\n\n-- MySQL has no v7 generator; generate in the app and store as BINARY(16),\n-- or reorder MySQL's own v1 UUIDs so the timestamp leads:\nCREATE TABLE events (id BINARY(16) PRIMARY KEY, ...);\nINSERT INTO events (id) VALUES (UUID_TO_BIN(UUID(), 1));  -- swap_flag = 1 is the important part"}</code></pre>
      <blockquote>
        <p><strong>Where this bites in production:</strong>{" the damage is invisible at 100k rows and unfixable-on-a-Tuesday at 500M. Pick the key format before the table is big."}</p>
      </blockquote>
      <hr />
      <h2>6. Side-by-Side Comparison Matrix</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="mysql-vs-pg-caption">
        <table>
          <caption id="mysql-vs-pg-caption">Architectural comparison between MySQL InnoDB and PostgreSQL</caption>
          <thead>
            <tr><th scope="col">Architectural Feature</th><th scope="col">MySQL (InnoDB)</th><th scope="col">PostgreSQL</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Primary Table Storage</strong></td><td><strong>Clustered B-Tree Index</strong>{" (Primary Key order)"}</td><td><strong>Unordered Heap</strong>{" (Block & Row offset)"}</td></tr>
            <tr><td><strong>Physical File Organization</strong></td><td>{"Unified primary & index storage structures"}</td><td>Table Heap and B-Tree Indexes stored in separate disk files</td></tr>
            <tr><td><strong>Secondary Index Leaf Node Contents</strong></td><td>{"Indexed Value + "}<strong>Primary Key ID</strong></td><td>{"Indexed Value + "}<strong>Tuple Identifier (CTID)</strong></td></tr>
            <tr><td><strong>Data Fetch Pointer Type</strong></td><td>Logical Key Pointer (Primary Key)</td><td>{"Physical Location Pointer "}<code>{"(Block ID, Offset)"}</code></td></tr>
            <tr><td><strong>Row Lookup Traversal Flow</strong></td><td>Secondary B-Tree → Primary Clustered B-Tree</td><td>B-Tree Index → Direct Physical Heap Hop</td></tr>
            <tr><td><strong>Secondary Lookup Overhead</strong></td><td>Requires traversing two separate trees</td><td>Single tree traversal + direct heap block read</td></tr>
            <tr><td><strong><code>{"UPDATE"}</code>{" of a non-indexed column"}</strong></td><td>In-place write + undo log; secondary indexes untouched</td><td>New tuple, new CTID → every index gets a new entry, unless HOT applies</td></tr>
            <tr><td><strong>Covering index reliability</strong></td><td>Unconditional — the leaf always holds key + primary key</td><td>Conditional — needs the visibility map to be current (<code>{"Heap Fetches: 0"}</code>)</td></tr>
            <tr><td><strong>Random primary key (UUID v4) cost</strong></td><td>Page splits in the clustered index; pages ~50% full instead of ~94%</td><td>Random writes inside the primary key index only; heap and other indexes unaffected</td></tr>
          </tbody>
        </table>
      </div>
      <hr />
      <h2>{"7. Verifying Index Usage with "}<code>{"EXPLAIN ANALYZE"}</code></h2>
      <p>Both databases provide query profiling tools to confirm whether a query is leveraging B-Tree indexes or falling back to sequential scans.</p>
      <h3>PostgreSQL: Checking for Index Scans</h3>
      <p>{"Running "}<code>{"EXPLAIN ANALYZE"}</code>{" in PostgreSQL provides detailed execution and planning times:"}</p>
      <pre tabIndex={0} role="region" aria-label="EXPLAIN ANALYZE query for PostgreSQL and MySQL"><code className="language-sql">{"EXPLAIN ANALYZE\nSELECT * FROM titles WHERE primary_title = 'The Matrix';"}</code></pre>
      <p><strong>Output Breakdown:</strong></p>
      <pre tabIndex={0} role="region" aria-label="PostgreSQL EXPLAIN ANALYZE output"><code className="language-text">{"Index Scan using idx_titles_primary_title on titles  (cost=0.43..8.45 rows=1 width=168) (actual time=0.045..0.048 rows=1 loops=1)\n  Index Cond: ((primary_title)::text = 'The Matrix'::text)\nPlanning Time: 0.512 ms\nExecution Time: 5.102 ms"}</code></pre>
      <ul>
        <li><strong><code>{"Index Scan"}</code></strong>: Indicates PostgreSQL traversed the index B-Tree and used CTIDs to fetch row data from the heap.</li>
        <li><strong><code>{"Index Only Scan"}</code></strong>: Occurs if all requested columns exist directly within the index, bypassing the heap hop entirely.</li>
      </ul>
      <h3>MySQL: Inspecting Covered Index Traversal</h3>
      <p>{"In MySQL, "}<code>{"EXPLAIN ANALYZE"}</code>{" shows row iterations and key evaluation times:"}</p>
      <pre tabIndex={0} role="region" aria-label="EXPLAIN ANALYZE query for PostgreSQL and MySQL"><code className="language-sql">{"EXPLAIN ANALYZE\nSELECT * FROM titles WHERE primary_title = 'The Matrix';"}</code></pre>
      <p><strong>Output Breakdown:</strong></p>
      <pre tabIndex={0} role="region" aria-label="MySQL EXPLAIN ANALYZE output"><code className="language-text">{"-> Index lookup on titles using idx_pt (primary_title='The Matrix')  (cost=0.35 rows=1) (actual time=0.039..0.039 rows=1 loops=1)"}</code></pre>
      <ul>
        <li><strong><code>{"Index lookup"}</code></strong>{": Confirms MySQL evaluated the secondary index B-Tree "}<code>{"idx_pt"}</code>, retrieved the primary key, and fetched the row from the primary clustered tree.</li>
      </ul>
      <hr />
      <h2>8. Covering Indexes: Unconditional in MySQL, Conditional in Postgres</h2>
      <p>{"A "}<strong>covering index</strong>{" contains every column the query asks for, so the engine can answer from the index alone and skip the row lookup. Both engines support it. Only one of them supports it reliably."}</p>
      <h3>MySQL: It Just Works</h3>
      <p>{"An InnoDB secondary index leaf already holds the indexed value plus the primary key. If those are the only columns you selected, there is no second traversal, ever. "}<code>{"EXPLAIN"}</code>{" reports it in the "}<code>{"Extra"}</code>{" column:"}</p>
      <pre tabIndex={0} role="region" aria-label="MySQL EXPLAIN Extra output"><code className="language-text">{"Extra: Using index"}</code></pre>
      <p>No maintenance job has to have run. No background process can take the optimization away.</p>
      <h3>Postgres: The Visibility Map Decides</h3>
      <p>{"Postgres index entries carry no visibility information — whether a tuple is visible to your snapshot lives in the heap tuple header, not the index. So an index-only scan cannot simply trust the index. It consults the "}<strong>visibility map</strong>: a bitmap holding a couple of bits per heap page, where one bit means "every tuple on this page is visible to everyone."</p>
      <ul>
        <li>Page marked all-visible → skip the heap. True index-only scan.</li>
        <li>Page not marked → fetch the heap tuple anyway, just to check visibility.</li>
      </ul>
      <p><code>{"VACUUM"}</code>{" is what sets those bits. After a bulk load or a burst of updates, with no vacuum in between, your covering index quietly stops covering."}</p>
      <pre tabIndex={0} role="region" aria-label="PostgreSQL covering index with INCLUDE"><code className="language-sql">{"CREATE INDEX idx_titles_pt ON titles (primary_title) INCLUDE (start_year);\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT start_year FROM titles WHERE primary_title = 'The Matrix';"}</code></pre>
      <p>Healthy:</p>
      <pre tabIndex={0} role="region" aria-label="PostgreSQL healthy Index Only Scan output"><code className="language-text">{"Index Only Scan using idx_titles_pt on titles  (actual time=0.031..0.033 rows=1 loops=1)\n  Index Cond: (primary_title = 'The Matrix'::text)\n  Heap Fetches: 0"}</code></pre>
      <p>Stale visibility map, same plan, same index, very different cost:</p>
      <pre tabIndex={0} role="region" aria-label="PostgreSQL stale visibility map output"><code className="language-text">{"Index Only Scan using idx_titles_pt on titles  (actual time=0.031..41.882 rows=12043 loops=1)\n  Index Cond: (primary_title = 'The Matrix'::text)\n  Heap Fetches: 12043"}</code></pre>
      <p>{"The plan node still says "}<code>{"Index Only Scan"}</code>. It is hitting the heap for every single row.</p>
      <p><strong><code>{"Heap Fetches"}</code>{" is the number to read."}</strong>{" Near zero is a real index-only scan. Near the row count is an index scan wearing a costume."}</p>
      <p>Fixes, in order of how often they are the answer:</p>
      <pre tabIndex={0} role="region" aria-label="PostgreSQL VACUUM and autovacuum settings"><code className="language-sql">{"VACUUM (ANALYZE) titles;                                  -- rebuild the visibility map now\nALTER TABLE titles SET (autovacuum_vacuum_scale_factor = 0.02);   -- vacuum sooner on big tables"}</code></pre>
      <p>On append-only tables, Postgres 13+ also triggers autovacuum on inserts alone (<code>{"autovacuum_vacuum_insert_threshold"}</code>), which exists largely so that bulk-loaded tables get their visibility map set without waiting for deletes that never come.</p>
      <p><code>{"INCLUDE"}</code>{" columns (Postgres 11+) are worth knowing here: they ride along in the leaf for covering purposes without joining the key, so the index stays narrow for searching and sorting."}</p>
      <hr />
      <h2>9. What Each Engine Has That the Other Doesn't</h2>
      <p>Architecture aside, the practical gap is often just which index types you can reach for.</p>
      <h3>Postgres Only</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="pg-only-features-caption">
        <table>
          <caption id="pg-only-features-caption">Index features specific to PostgreSQL</caption>
          <thead>
            <tr><th scope="col">Feature</th><th scope="col">Why it matters</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Partial index</strong>{" — "}<code>{"CREATE INDEX ... WHERE status = 'pending'"}</code></td><td>Physically excludes non-matching rows. A queue table with 500M rows and 2k pending can have a 2k-entry index.</td></tr>
            <tr><td><strong>Expression index</strong>{" — "}<code>{"CREATE INDEX ON users (lower(email))"}</code></td><td>{"Makes "}<code>{"WHERE lower(email) = $1"}</code>{" indexable."}</td></tr>
            <tr><td><strong><code>{"INCLUDE"}</code>{" columns"}</strong></td><td>Covering columns that do not bloat the key.</td></tr>
            <tr><td><strong>GIN</strong></td><td>jsonb containment, arrays, full-text search.</td></tr>
            <tr><td><strong>BRIN</strong></td><td>Min/max summary per block range. Orders of magnitude smaller than a B-Tree on naturally ordered time-series columns.</td></tr>
            <tr><td><strong>GiST / SP-GiST</strong></td><td>Geometry, ranges, nearest-neighbour ordering.</td></tr>
            <tr><td><strong>Bitmap Index Scan</strong></td><td>{"Combines "}<em>multiple</em>{" indexes for one query by OR-ing/AND-ing bitmaps of heap pages, then visiting the heap in physical order."}</td></tr>
            <tr><td><strong>Skip scan</strong>{" (Postgres 18, Sept 2025)"}</td><td>Multicolumn B-Trees are usable even when the query omits an equality condition on a leading column — provided that column has low cardinality. The left-most prefix rule is no longer absolute.</td></tr>
          </tbody>
        </table>
      </div>
      <pre tabIndex={0} role="region" aria-label="PostgreSQL partial index example"><code className="language-sql">{"-- the partial index most teams should have and don't\nCREATE INDEX idx_jobs_pending ON jobs (created_at) WHERE status = 'pending';"}</code></pre>
      <h3>MySQL Only</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="mysql-only-features-caption">
        <table>
          <caption id="mysql-only-features-caption">Index features specific to MySQL</caption>
          <thead>
            <tr><th scope="col">Feature</th><th scope="col">Why it matters</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Invisible indexes</strong>{" (8.0+)"}</td><td>Hide an index from the optimizer, watch production, then drop it — or bring it back instantly. Dropping a 200 GB index you misjudged is a very long afternoon.</td></tr>
            <tr><td><strong>Descending indexes</strong>{" (8.0+)"}</td><td>{"Leaves physically stored descending, so "}<code>{"ORDER BY col DESC"}</code>{" avoids a sort; also fixes mixed "}<code>{"ASC"}</code>/<code>{"DESC"}</code>{" multicolumn ordering."}</td></tr>
            <tr><td><strong>Functional indexes</strong>{" (8.0.13+)"}</td><td>Index an expression, implemented as a hidden generated column.</td></tr>
            <tr><td><strong>Prefix indexes</strong>{" — "}<code>{"KEY (url(64))"}</code></td><td>{"Index the first N characters of a long string column. Postgres needs an expression index on "}<code>{"left(url, 64)"}</code>{" and a matching query."}</td></tr>
            <tr><td><strong>Histograms</strong></td><td>{"Column statistics for skewed data "}<em>without</em>{" creating an index, and without the write cost of one."}</td></tr>
            <tr><td><strong>Index merge</strong></td><td>The nearest equivalent to bitmap scans, though narrower in what it will combine.</td></tr>
            <tr><td><strong>Clustered range scans</strong></td><td><code>{"WHERE id BETWEEN ... "}</code>{" walks leaf pages that are physically sequential. Postgres needs "}<code>{"CLUSTER"}</code>{" (one-shot, not maintained) to approximate this."}</td></tr>
          </tbody>
        </table>
      </div>
      <pre tabIndex={0} role="region" aria-label="MySQL invisible index example"><code className="language-sql">{"-- test an index drop without the drop\nALTER TABLE orders ALTER INDEX idx_orders_customer INVISIBLE;\n-- watch slow query log, then either:\nALTER TABLE orders ALTER INDEX idx_orders_customer VISIBLE;  -- undo, instantly\nDROP INDEX idx_orders_customer ON orders;                    -- commit to it"}</code></pre>
      <p>{"MySQL has no true partial index, but a functional index returning "}<code>{"NULL"}</code>{" for rows you want excluded gives you conditional uniqueness, because unique indexes permit many "}<code>{"NULL"}</code>s:</p>
      <pre tabIndex={0} role="region" aria-label="MySQL conditional unique functional index example"><code className="language-sql">{"-- at most one active subscription per user; inactive rows unconstrained\nALTER TABLE subscriptions\n  ADD UNIQUE KEY uq_active_sub ((CASE WHEN status = 'active' THEN user_id END));"}</code></pre>
      <p>{"Note the difference from a Postgres partial index: the excluded rows still get index entries (as "}<code>{"NULL"}</code>), so this buys you the constraint, not the smaller index.</p>
      <hr />
      <h2>10. Engineering Takeaways</h2>
      <p>Understanding these underlying storage models helps developers write more efficient queries and schemas:</p>
      <ol>
        <li><strong>Primary Key Design in MySQL Matters Immensely:</strong>{" Because MySQL secondary indexes store the Primary Key inside every leaf node, using large primary keys (like UUID v4 strings) inflates the size of "}<em>every</em>{" secondary index on the table. Auto-incrementing integers or compact sequential IDs are far more memory-efficient in InnoDB."}</li>
        <li><strong>PostgreSQL CTIDs Offer Direct Access:</strong>{" PostgreSQL’s direct CTID pointers allow fast single-hop lookups from secondary indexes to raw heap records."}</li>
        <li><strong>Index Covering Eliminates Extra Hops:</strong>{" In both engines, if an index contains all the columns requested by a "}<code>{"SELECT"}</code>{" query (a "}<em>Covering Index</em>), the database avoids accessing the primary clustered tree (MySQL) or table heap (Postgres) altogether, yielding maximum throughput.</li>
        <li><strong>In Postgres, Write Patterns Cost More Than Read Patterns:</strong>{" a single-column "}<code>{"UPDATE"}</code>{" can rewrite every index on the table. Check "}<code>{"n_tup_hot_upd"}</code>{" against "}<code>{"n_tup_upd"}</code>{", and lower "}<code>{"fillfactor"}</code>{" on update-heavy tables so HOT has room to work."}</li>
        <li><strong>Primary Key Choice Is a Schema-Wide Decision in MySQL, Not a Table-Level One:</strong>{" it is copied into every secondary index and it decides physical insert location. Use "}<code>{"BIGINT"}</code>{", or UUID v7 stored as "}<code>{"BINARY(16)"}</code>{" — never "}<code>{"CHAR(36)"}</code>, never random v4 at scale.</li>
        <li><strong>Verify Covering, Don't Assume It:</strong>{" in Postgres, run "}<code>{"EXPLAIN (ANALYZE, BUFFERS)"}</code>{" and read "}<code>{"Heap Fetches"}</code>{". An "}<code>{"Index Only Scan"}</code>{" node with heap fetches equal to the row count is not an index-only scan."}</li>
        <li><strong>Use the Index Types You Actually Have:</strong>{" partial and GIN/BRIN indexes in Postgres, invisible and functional indexes plus histograms in MySQL. Most \"we need a faster database\" problems are really \"we used the only index type we knew about\" problems."}</li>
      </ol>
      <hr />
      <p><em>{"Published as part of backend engineering & database system architecture series."}</em></p>
    </>
  );
}
