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


# Table sizes (fixed for PG16)
run_query(
    "TABLE SIZES",
    """
SELECT relname as table_name, 
       n_live_tup as row_count, 
       pg_size_pretty(pg_total_relation_size(c.oid)) as total_size 
FROM pg_stat_user_tables s
JOIN pg_class c ON c.relname = s.relname
WHERE s.schemaname = 'public'
ORDER BY pg_total_relation_size(c.oid) DESC
""",
)

# Column statistics (fixed)
run_query(
    "COLUMN STATISTICS (potential missing indexes)",
    """
SELECT tablename, attname, n_distinct, correlation 
FROM pg_stats 
WHERE schemaname = 'public' 
  AND attname IN ('status', 'category_id', 'author_id', 'article_id', 'user_id', 
                  'tournament_id', 'player1_id', 'player2_id', 'match_id') 
ORDER BY tablename, attname
""",
)

# Check actual row counts
run_query(
    "ACTUAL ROW COUNTS",
    """
SELECT 'pp_user' as tbl, count(*) FROM pp_user
UNION ALL SELECT 'pp_article', count(*) FROM pp_article
UNION ALL SELECT 'pp_category', count(*) FROM pp_category
UNION ALL SELECT 'pp_tag', count(*) FROM pp_tag
UNION ALL SELECT 'pp_article_tag', count(*) FROM pp_article_tag
UNION ALL SELECT 'pp_comment', count(*) FROM pp_comment
UNION ALL SELECT 'pp_article_like', count(*) FROM pp_article_like
UNION ALL SELECT 'pp_tournament', count(*) FROM pp_tournament
UNION ALL SELECT 'pp_player', count(*) FROM pp_player
UNION ALL SELECT 'pp_match', count(*) FROM pp_match
UNION ALL SELECT 'pp_match_score', count(*) FROM pp_match_score
UNION ALL SELECT 'pp_video', count(*) FROM pp_video
UNION ALL SELECT 'pp_video_category', count(*) FROM pp_video_category
""",
)

# Check player status column type
run_query(
    "PLAYER TABLE COLUMNS",
    """
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'pp_player' 
  AND column_name IN ('status', 'name', 'name_en', 'ranking', 'id')
""",
)

# Check pp_match player FK columns
run_query(
    "MATCH TABLE COLUMNS (FKs)",
    """
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'pp_match' 
  AND column_name IN ('player1_id', 'player2_id', 'tournament_id', 'status', 'scheduled_at')
""",
)

cur.close()
conn.close()
