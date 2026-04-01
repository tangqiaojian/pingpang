import psycopg2
import psycopg2.extras
import json

conn = psycopg2.connect(
    host="111.228.5.198",
    port=15342,
    database="pingpang",
    user="postgres",
    password="postgres",
)
cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

print("=" * 80)
print("SECTION 1: TABLE ROW COUNTS")
print("=" * 80)

tables = [
    "pp_user",
    "pp_category",
    "pp_tag",
    "pp_article",
    "pp_article_tag",
    "pp_comment",
    "pp_article_like",
    "pp_tournament",
    "pp_player",
    "pp_match",
    "pp_match_score",
    "pp_video",
    "pp_video_category",
]

for tbl in tables:
    try:
        cur.execute(f"SELECT count(*) FROM {tbl}")
        count = cur.fetchone()["count"]
        print(f"  {tbl:25s} {count}")
    except Exception as e:
        print(f"  {tbl:25s} ERROR: {e}")

print("\n" + "=" * 80)
print("SECTION 2: FK INTEGRITY CHECKS")
print("=" * 80)

checks = [
    (
        "orphan_article_category",
        "SELECT count(*) FROM pp_article a LEFT JOIN pp_category c ON a.category_id = c.id WHERE c.id IS NULL",
    ),
    (
        "orphan_article_author",
        "SELECT count(*) FROM pp_article a LEFT JOIN pp_user u ON a.author_id = u.id WHERE u.id IS NULL",
    ),
    (
        "orphan_comment_article",
        "SELECT count(*) FROM pp_comment c LEFT JOIN pp_article a ON c.article_id = a.id WHERE a.id IS NULL",
    ),
    (
        "orphan_match_tournament",
        "SELECT count(*) FROM pp_match m LEFT JOIN pp_tournament t ON m.tournament_id = t.id WHERE t.id IS NULL",
    ),
    (
        "orphan_score_match",
        "SELECT count(*) FROM pp_match_score ms LEFT JOIN pp_match m ON ms.match_id = m.id WHERE m.id IS NULL",
    ),
    (
        "orphan_video_category",
        "SELECT count(*) FROM pp_video v LEFT JOIN pp_video_category vc ON v.category_id = vc.id WHERE vc.id IS NULL",
    ),
]

for name, sql in checks:
    cur.execute(sql)
    count = cur.fetchone()["count"]
    status = "PASS" if count == 0 else f"FAIL ({count} orphans)"
    print(f"  {name:30s} {status}")

print("\n" + "=" * 80)
print("SECTION 3: DATA QUALITY CHECKS")
print("=" * 80)

# Users with NULL password_hash
cur.execute("SELECT id, username, email FROM pp_user WHERE password_hash IS NULL")
rows = cur.fetchall()
if rows:
    print(f"  [WARN] Users with NULL password_hash: {len(rows)}")
    for r in rows:
        print(f"         id={r['id']}, username={r['username']}, email={r['email']}")
else:
    print("  [OK] No users with NULL password_hash")

# Duplicate usernames
cur.execute(
    "SELECT username, count(*) as cnt FROM pp_user GROUP BY username HAVING count(*) > 1"
)
rows = cur.fetchall()
if rows:
    print(f"  [WARN] Duplicate usernames: {len(rows)}")
    for r in rows:
        print(f"         username={r['username']}, count={r['cnt']}")
else:
    print("  [OK] No duplicate usernames")

# Duplicate emails
cur.execute(
    "SELECT email, count(*) as cnt FROM pp_user GROUP BY email HAVING count(*) > 1"
)
rows = cur.fetchall()
if rows:
    print(f"  [WARN] Duplicate emails: {len(rows)}")
    for r in rows:
        print(f"         email={r['email']}, count={r['cnt']}")
else:
    print("  [OK] No duplicate emails")

# Article like_count vs actual
print("\n  Article like_count vs actual:")
cur.execute("""
    SELECT a.id, a.like_count, 
           (SELECT count(*) FROM pp_article_like al WHERE al.article_id = a.id) as actual_likes 
    FROM pp_article a
""")
rows = cur.fetchall()
for r in rows:
    status = "OK" if r["like_count"] == r["actual_likes"] else "MISMATCH"
    print(
        f"    article_id={r['id']}, stored={r['like_count']}, actual={r['actual_likes']} [{status}]"
    )

# Article comment_count vs actual
print("\n  Article comment_count vs actual:")
cur.execute("""
    SELECT a.id, a.comment_count, 
           (SELECT count(*) FROM pp_comment c WHERE c.article_id = a.id) as actual_comments 
    FROM pp_article a
""")
rows = cur.fetchall()
for r in rows:
    status = "OK" if r["comment_count"] == r["actual_comments"] else "MISMATCH"
    print(
        f"    article_id={r['id']}, stored={r['comment_count']}, actual={r['actual_comments']} [{status}]"
    )

# Negative counts
cur.execute(
    "SELECT id FROM pp_article WHERE view_count < 0 OR like_count < 0 OR comment_count < 0"
)
rows = cur.fetchall()
if rows:
    print(f"  [WARN] Articles with negative counts: {[r['id'] for r in rows]}")
else:
    print("  [OK] No articles with negative counts")

# Invalid match statuses
cur.execute(
    "SELECT id, status FROM pp_match WHERE status NOT IN ('upcoming', 'live', 'finished')"
)
rows = cur.fetchall()
if rows:
    print(f"  [WARN] Invalid match statuses: {rows}")
else:
    print("  [OK] All match statuses are valid")

print("\n" + "=" * 80)
print("SECTION 4: EXPLAIN ANALYZE")
print("=" * 80)

queries = {
    "Article list (status=1, ORDER BY published_at DESC LIMIT 20)": """
        EXPLAIN ANALYZE SELECT id, title, excerpt, cover_image, category_id, author_id, view_count, like_count, comment_count, published_at 
        FROM pp_article WHERE status = 1 ORDER BY published_at DESC LIMIT 20 OFFSET 0
    """,
    "Match list (multi-join)": """
        EXPLAIN ANALYZE SELECT m.id, m.title, m.round, m.match_type, m.status, m.venue, m.scheduled_at, 
        m.tournament_id, m.player1_id, m.player2_id, 
        t.name as tournament_name, t.type as tournament_type, 
        p1.name as player1_name, p1.country as player1_country, p1.country_code as player1_country_code, p1.avatar as player1_avatar, p1.ranking as player1_ranking, 
        p2.name as player2_name, p2.country as player2_country, p2.country_code as p2_country_code, p2.avatar as player2_avatar, p2.ranking as player2_ranking 
        FROM pp_match m 
        LEFT JOIN pp_tournament t ON m.tournament_id = t.id 
        LEFT JOIN pp_player p1 ON m.player1_id = p1.id 
        LEFT JOIN pp_player p2 ON m.player2_id = p2.id 
        ORDER BY m.scheduled_at ASC
    """,
    "Video list (status=1, ORDER BY published_at DESC LIMIT 20)": """
        EXPLAIN ANALYZE SELECT v.id, v.title, v.description, v.thumbnail, v.category_id, v.duration, v.view_count, v.like_count, v.published_at, 
        vc.name as category_name 
        FROM pp_video v LEFT JOIN pp_video_category vc ON v.category_id = vc.id 
        WHERE v.status = 1 ORDER BY v.published_at DESC LIMIT 20 OFFSET 0
    """,
    "Search articles (LIKE '%孙颖莎%')": """
        EXPLAIN ANALYZE SELECT id, title, excerpt, cover_image, published_at 
        FROM pp_article WHERE status = 1 
        AND (title LIKE '%孙颖莎%' OR excerpt LIKE '%孙颖莎%' OR content LIKE '%孙颖莎%') 
        ORDER BY published_at DESC LIMIT 10
    """,
    "Like check (article_id=1, user_id=1)": """
        EXPLAIN ANALYZE SELECT count(*) FROM pp_article_like WHERE article_id = 1 AND user_id = 1
    """,
}

for name, sql in queries.items():
    print(f"\n  --- {name} ---")
    cur.execute(sql)
    rows = cur.fetchall()
    for r in rows:
        line = list(r.values())[0]
        print(f"    {line}")

print("\n" + "=" * 80)
print("SECTION 5: INDEX USAGE STATS")
print("=" * 80)

cur.execute("""
    SELECT relname as table_name, indexrelname as index_name, idx_scan as scans 
    FROM pg_stat_user_indexes ORDER BY idx_scan DESC LIMIT 15
""")
rows = cur.fetchall()
print(f"  {'Table':20s} {'Index':35s} {'Scans':>8s}")
print(f"  {'-' * 20} {'-' * 35} {'-' * 8}")
for r in rows:
    print(f"  {r['table_name']:20s} {r['index_name']:35s} {r['scans']:>8}")

print("\n" + "=" * 80)
print("SECTION 6: CONNECTION POOL STATUS")
print("=" * 80)

cur.execute("SELECT count(*) as total, state FROM pg_stat_activity GROUP BY state")
rows = cur.fetchall()
for r in rows:
    print(f"  state={r['state']:15s} connections={r['total']}")

print("\n" + "=" * 80)
print("DONE")
print("=" * 80)

cur.close()
conn.close()
