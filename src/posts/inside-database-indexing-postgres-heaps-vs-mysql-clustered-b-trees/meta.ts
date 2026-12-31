import type { PostMeta } from "../../blog";

export const meta: PostMeta = {
  "slug": "inside-database-indexing-postgres-heaps-vs-mysql-clustered-b-trees",
  "title": "Inside Database Indexing: Postgres Heaps vs. MySQL Clustered B-Trees",
  "description": "Both Postgres and MySQL use B-Tree indexes, but InnoDB stores the table inside the B-Tree while Postgres keeps an unordered heap and points at it with CTIDs. A deep dive into what that difference costs you on every lookup, every UPDATE, and every UUID primary key.",
  "date": "2026-09-23",
  "readTime": "14 min read",
  "tags": [
    "PostgreSQL",
    "MySQL",
    "Database",
    "Indexes",
    "B-Tree",
    "MVCC",
    "InnoDB",
    "Performance",
    "Backend Engineering"
  ]
};
