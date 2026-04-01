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
        cur.execute(
            "EXPLAIN ANALYZE " + sql
            if not sql.strip().upper().startswith("EXPLAIN")
            else sql
        )
        rows = cur.fetchall()
        for row in rows:
            print(row[0])
    except Exception as e:
        print(f"ERROR: {e}")


# Query 1: Article list with category filter
run_query(
    "Q1: Article List (ArticleController.listArticles)",
    """
SELECT id, title, excerpt, cover_image, category_id, author_id, view_count, like_count, comment_count, published_at 
FROM pp_article 
WHERE status = 1 
ORDER BY published_at DESC 
LIMIT 20 OFFSET 0
""",
)

# Query 2: Article detail with author
run_query(
    "Q2: Article Detail with Author (ArticleController.getArticle)",
    """
SELECT a.id, a.title, a.excerpt, a.content, a.cover_image, a.category_id, a.author_id, 
       a.view_count, a.like_count, a.comment_count, a.published_at, 
       u.nickname as author_name, u.avatar as author_avatar 
FROM pp_article a 
LEFT JOIN pp_user u ON a.author_id = u.id 
WHERE a.id = 1
""",
)

# Query 3: Match list (the SLOW endpoint)
run_query(
    "Q3: Match List with 4-way JOIN (MatchController.listMatches)",
    """
SELECT m.id, m.title, m.round, m.match_type, m.status, m.venue, m.scheduled_at, 
       m.tournament_id, m.player1_id, m.player2_id, 
       t.name as tournament_name, t.type as tournament_type, 
       p1.name as player1_name, p1.country as player1_country, 
       p1.country_code as player1_country_code, p1.avatar as player1_avatar, p1.ranking as player1_ranking, 
       p2.name as player2_name, p2.country as player2_country, 
       p2.country_code as player2_country_code, p2.avatar as player2_avatar, p2.ranking as player2_ranking 
FROM pp_match m 
LEFT JOIN pp_tournament t ON m.tournament_id = t.id 
LEFT JOIN pp_player p1 ON m.player1_id = p1.id 
LEFT JOIN pp_player p2 ON m.player2_id = p2.id 
ORDER BY m.scheduled_at ASC
""",
)

# Query 4: Match scores
run_query(
    "Q4: Match Scores (MatchServiceImpl.buildCache)",
    """
SELECT set_number, player1_score, player2_score 
FROM pp_match_score 
WHERE match_id = 1 
ORDER BY set_number ASC
""",
)

# Query 5: Video list with category
run_query(
    "Q5: Video List with Category (VideoController.listVideos)",
    """
SELECT v.id, v.title, v.description, v.thumbnail, v.category_id, v.duration, 
       v.view_count, v.like_count, v.published_at, 
       vc.name as category_name 
FROM pp_video v 
LEFT JOIN pp_video_category vc ON v.category_id = vc.id 
WHERE v.status = 1 
ORDER BY v.published_at DESC 
LIMIT 20 OFFSET 0
""",
)

# Query 6: Search articles
run_query(
    "Q6: Search Articles (SearchServiceImpl.search)",
    """
SELECT id, title, excerpt, cover_image, published_at 
FROM pp_article 
WHERE status = 1 
  AND (title LIKE '%孙颖莎%' OR excerpt LIKE '%孙颖莎%' OR content LIKE '%孙颖莎%') 
ORDER BY published_at DESC 
LIMIT 10
""",
)

# Query 7: Search players
run_query(
    "Q7: Search Players (SearchServiceImpl.search)",
    """
SELECT id, name, country, country_code, avatar, ranking 
FROM pp_player 
WHERE status = 1 
  AND name LIKE '%孙颖莎%' 
ORDER BY ranking ASC 
LIMIT 10
""",
)

# Query 8: Comment tree
run_query(
    "Q8: Comment Tree (CommentService.getCommentsByArticleId)",
    """
SELECT c.id, c.article_id, c.user_id, c.parent_id, c.reply_to_user_id, c.content, 
       c.like_count, c.status, c.created_at, 
       u.username, u.nickname, u.avatar 
FROM pp_comment c 
LEFT JOIN pp_user u ON c.user_id = u.id 
WHERE c.article_id = 1 
  AND c.status = 1 
ORDER BY c.created_at ASC
""",
)

# Query 9: Like check
run_query(
    "Q9: Like Check (ArticleLikeService.isLiked)",
    """
SELECT count(*) 
FROM pp_article_like 
WHERE article_id = 1 
  AND user_id = 1
""",
)

# Query 10: Article tags
run_query(
    "Q10: Article Tags (ArticleServiceImpl.buildArticleTagMap)",
    """
SELECT at.article_id, at.tag_id, t.name 
FROM pp_article_tag at 
INNER JOIN pp_tag t ON at.tag_id = t.id 
WHERE at.article_id IN (1, 2, 3, 4, 5, 6)
""",
)

cur.close()
conn.close()
print("\n\n=== ALL QUERIES COMPLETED ===")
