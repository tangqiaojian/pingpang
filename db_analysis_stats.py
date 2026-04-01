import psycopg2
import psycopg2.extras
import sys

DB_CONFIG = {
    "host": "111.228.5.198",
    "port": 15342,
    "dbname": "pingpang",
    "user": "postgres",
    "password": "postgres",
}

try:
    conn = psycopg2.connect(**DB_CONFIG)
    conn.autocommit = True
    cur = conn.cursor()
except Exception as e:
    print(f"CONNECTION ERROR: {e}")
    sys.exit(1)


def run_query(title, sql):
    print(f"\n{'=' * 80}")
    print(f"QUERY: {title}")
    print(f"{'=' * 80}")
    try:
        cur.execute(sql)
        rows = cur.fetchall()
        for row in rows:
            print(" | ".join(str(col) for col in row))
    except Exception as e:
        print(f"ERROR: {e}")


def run_explain(title, sql):
    print(f"\n{'=' * 80}")
    print(f"EXPLAIN ANALYZE: {title}")
    print(f"{'=' * 80}")
    try:
        cur.execute("EXPLAIN ANALYZE " + sql)
        rows = cur.fetchall()
        for row in rows:
            print(row[0])
    except Exception as e:
        print(f"ERROR: {e}")


# Fix Query 1: Article list with VARCHAR status
run_explain(
    "Q1 FIXED: Article List (status='published')",
    """
SELECT id, title, excerpt, cover_image, category_id, author_id, view_count, like_count, comment_count, published_at 
FROM pp_article 
WHERE status = 'published' 
ORDER BY published_at DESC 
LIMIT 20 OFFSET 0
""",
)

# Fix Query 5: Video list with VARCHAR status
run_explain(
    "Q5 FIXED: Video List (status='published')",
    """
SELECT v.id, v.title, v.description, v.thumbnail, v.category_id, v.duration, 
       v.view_count, v.like_count, v.published_at, 
       vc.name as category_name 
FROM pp_video v 
LEFT JOIN pp_video_category vc ON v.category_id = vc.id 
WHERE v.status = 'published' 
ORDER BY v.published_at DESC 
LIMIT 20 OFFSET 0
""",
)

# Fix Query 6: Search articles with VARCHAR status
run_explain(
    "Q6 FIXED: Search Articles (status='published')",
    """
SELECT id, title, excerpt, cover_image, published_at 
FROM pp_article 
WHERE status = 'published' 
  AND (title LIKE '%孙颖莎%' OR excerpt LIKE '%孙颖莎%' OR content LIKE '%孙颖莎%') 
ORDER BY published_at DESC 
LIMIT 10
""",
)

# Fix Query 7: Search players - check status column type
run_explain(
    "Q7 FIXED: Search Players (no status filter)",
    """
SELECT id, name, country, country_code, avatar, ranking 
FROM pp_player 
WHERE name LIKE '%孙颖莎%' 
ORDER BY ranking ASC 
LIMIT 10
""",
)

# Table Statistics
run_query(
    "TABLE SIZES",
    """
SELECT relname as table_name, 
       n_live_tup as row_count, 
       pg_size_pretty(pg_total_relation_size(oid)) as total_size 
FROM pg_stat_user_tables 
ORDER BY pg_total_relation_size(oid) DESC
""",
)

# Index usage statistics
run_query(
    "INDEX USAGE STATISTICS",
    """
SELECT schemaname, relname as table_name, indexrelname as index_name, 
       idx_scan as index_scans, 
       idx_tup_read as tuples_read, 
       idx_tup_fetch as tuples_fetched 
FROM pg_stat_user_indexes 
ORDER BY idx_scan DESC
""",
)

# Sequential vs index scan ratio
run_query(
    "SEQUENTIAL vs INDEX SCAN RATIO",
    """
SELECT relname, 
       seq_scan, 
       seq_tup_read, 
       idx_scan, 
       idx_tup_fetch, 
       CASE WHEN seq_scan + idx_scan = 0 THEN 0 
            ELSE round(100.0 * idx_scan / (seq_scan + idx_scan), 1) 
       END as idx_scan_pct 
FROM pg_stat_user_tables 
ORDER BY seq_scan DESC
""",
)

# Missing indexes on frequently queried columns
run_query(
    "COLUMN STATISTICS (potential missing indexes)",
    """
SELECT schemaname, relname, attname, n_distinct, correlation 
FROM pg_stats 
WHERE schemaname = 'public' 
  AND attname IN ('status', 'category_id', 'author_id', 'article_id', 'user_id', 
                  'tournament_id', 'player1_id', 'player2_id', 'match_id') 
ORDER BY relname, attname
""",
)

# Lock contention
run_query(
    "LOCK CONTENTION",
    """
SELECT blocked_locks.pid AS blocked_pid, 
       blocked_activity.usename AS blocked_user, 
       blocking_locks.pid AS blocking_pid, 
       blocking_activity.usename AS blocking_user, 
       blocked_activity.query AS blocked_statement 
FROM pg_catalog.pg_locks blocked_locks 
JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid 
JOIN pg_catalog.pg_locks blocking_locks 
  ON blocking_locks.locktype = blocked_locks.locktype 
  AND blocking_locks.database IS NOT DISTINCT FROM blocked_locks.database 
  AND blocking_locks.relation IS NOT DISTINCT FROM blocked_locks.relation 
  AND blocking_locks.page IS NOT DISTINCT FROM blocked_locks.page 
  AND blocking_locks.tuple IS NOT DISTINCT FROM blocked_locks.tuple 
  AND blocking_locks.virtualxid IS NOT DISTINCT FROM blocked_locks.virtualxid 
  AND blocking_locks.transactionid IS NOT DISTINCT FROM blocked_locks.transactionid 
  AND blocking_locks.classid IS NOT DISTINCT FROM blocked_locks.classid 
  AND blocking_locks.objid IS NOT DISTINCT FROM blocked_locks.objid 
  AND blocking_locks.objsubid IS NOT DISTINCT FROM blocked_locks.objsubid 
  AND blocking_locks.pid != blocked_locks.pid 
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid 
WHERE NOT blocked_locks.granted
""",
)

# Connection stats
run_query(
    "CURRENT CONNECTIONS",
    """
SELECT count(*) as total_connections, state 
FROM pg_stat_activity 
GROUP BY state
""",
)

# Long running queries
run_query(
    "LONG RUNNING QUERIES (>5s)",
    """
SELECT pid, 
       now() - pg_stat_activity.query_start AS duration, 
       query, 
       state 
FROM pg_stat_activity 
WHERE (now() - pg_stat_activity.query_start) > interval '5 seconds' 
  AND state != 'idle'
""",
)

# Check existing indexes per table
run_query(
    "EXISTING INDEXES",
    """
SELECT tablename, indexname, indexdef 
FROM pg_indexes 
WHERE schemaname = 'public' 
ORDER BY tablename, indexname
""",
)

cur.close()
conn.close()
print("\n\n=== ALL DIAGNOSTIC QUERIES COMPLETED ===")
