-- PingPang Forum Core Schema
-- Database: PostgreSQL 16

-- ============================================================
-- User Module
-- ============================================================

CREATE TABLE IF NOT EXISTS pp_user (
    id              BIGSERIAL PRIMARY KEY,
    phone           VARCHAR(20) UNIQUE,
    username        VARCHAR(50) UNIQUE,
    email           VARCHAR(100) UNIQUE,
    password_hash   VARCHAR(255),
    nickname        VARCHAR(50) NOT NULL,
    avatar          VARCHAR(500) DEFAULT '',
    bio             VARCHAR(500) DEFAULT '',
    gender          SMALLINT DEFAULT 0,
    role            VARCHAR(20) DEFAULT 'user',
    level           SMALLINT DEFAULT 1,
    points          INTEGER DEFAULT 0,
    status          SMALLINT DEFAULT 1,
    wechat_openid   VARCHAR(128) UNIQUE,
    weibo_uid       VARCHAR(128) UNIQUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_user IS '用户表';
COMMENT ON COLUMN pp_user.id IS '主键ID';
COMMENT ON COLUMN pp_user.phone IS '手机号';
COMMENT ON COLUMN pp_user.username IS '用户名';
COMMENT ON COLUMN pp_user.email IS '邮箱';
COMMENT ON COLUMN pp_user.password_hash IS '密码哈希';
COMMENT ON COLUMN pp_user.nickname IS '昵称';
COMMENT ON COLUMN pp_user.avatar IS '头像URL';
COMMENT ON COLUMN pp_user.bio IS '个人简介';
COMMENT ON COLUMN pp_user.gender IS '性别：0-未知，1-男，2-女';
COMMENT ON COLUMN pp_user.role IS '角色：user-普通用户，editor-编辑，admin-管理员';
COMMENT ON COLUMN pp_user.level IS '用户等级';
COMMENT ON COLUMN pp_user.points IS '积分';
COMMENT ON COLUMN pp_user.status IS '状态：0-禁用，1-正常';
COMMENT ON COLUMN pp_user.wechat_openid IS '微信OpenID';
COMMENT ON COLUMN pp_user.weibo_uid IS '微博UID';

-- ============================================================
-- Forum Module
-- ============================================================

CREATE TABLE IF NOT EXISTS pp_category (
    id              SMALLSERIAL PRIMARY KEY,
    name            VARCHAR(30) NOT NULL UNIQUE,
    icon            VARCHAR(100) DEFAULT '',
    sort_order      SMALLINT DEFAULT 0,
    status          SMALLINT DEFAULT 1
);

COMMENT ON TABLE pp_category IS '文章分类表';
COMMENT ON COLUMN pp_category.id IS '主键ID';
COMMENT ON COLUMN pp_category.name IS '分类名称';
COMMENT ON COLUMN pp_category.icon IS '图标';
COMMENT ON COLUMN pp_category.sort_order IS '排序';
COMMENT ON COLUMN pp_category.status IS '状态：0-禁用，1-启用';

CREATE TABLE IF NOT EXISTS pp_tag (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(30) NOT NULL UNIQUE,
    use_count       INTEGER DEFAULT 0,
    status          SMALLINT DEFAULT 1
);

COMMENT ON TABLE pp_tag IS '标签表';
COMMENT ON COLUMN pp_tag.id IS '主键ID';
COMMENT ON COLUMN pp_tag.name IS '标签名称';
COMMENT ON COLUMN pp_tag.use_count IS '使用次数';
COMMENT ON COLUMN pp_tag.status IS '状态：0-禁用，1-启用';

CREATE TABLE IF NOT EXISTS pp_article (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    excerpt         VARCHAR(500) DEFAULT '',
    content         TEXT NOT NULL,
    cover_image     VARCHAR(500) DEFAULT '',
    category_id     SMALLINT REFERENCES pp_category(id) ON DELETE SET NULL,
    author_id       BIGINT NOT NULL REFERENCES pp_user(id),
    source_type     VARCHAR(20) DEFAULT 'original',
    source_url      VARCHAR(1000) DEFAULT '',
    status          VARCHAR(20) DEFAULT 'draft',
    is_top          BOOLEAN DEFAULT FALSE,
    view_count      INTEGER DEFAULT 0,
    like_count      INTEGER DEFAULT 0,
    comment_count   INTEGER DEFAULT 0,
    favorite_count  INTEGER DEFAULT 0,
    published_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_article IS '文章表';
COMMENT ON COLUMN pp_article.id IS '主键ID';
COMMENT ON COLUMN pp_article.title IS '标题';
COMMENT ON COLUMN pp_article.excerpt IS '摘要';
COMMENT ON COLUMN pp_article.content IS '内容';
COMMENT ON COLUMN pp_article.cover_image IS '封面图URL';
COMMENT ON COLUMN pp_article.category_id IS '分类ID';
COMMENT ON COLUMN pp_article.author_id IS '作者ID';
COMMENT ON COLUMN pp_article.source_type IS '来源类型：original-原创，repost-转载';
COMMENT ON COLUMN pp_article.source_url IS '来源链接';
COMMENT ON COLUMN pp_article.status IS '状态：draft-草稿，published-已发布，archived-已归档';
COMMENT ON COLUMN pp_article.is_top IS '是否置顶';
COMMENT ON COLUMN pp_article.view_count IS '浏览数';
COMMENT ON COLUMN pp_article.like_count IS '点赞数';
COMMENT ON COLUMN pp_article.comment_count IS '评论数';
COMMENT ON COLUMN pp_article.favorite_count IS '收藏数';
COMMENT ON COLUMN pp_article.published_at IS '发布时间';

CREATE INDEX IF NOT EXISTS idx_article_status ON pp_article(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_article_category ON pp_article(category_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_article_author ON pp_article(author_id, created_at DESC);

CREATE TABLE IF NOT EXISTS pp_article_tag (
    article_id      BIGINT NOT NULL REFERENCES pp_article(id) ON DELETE CASCADE,
    tag_id          BIGINT NOT NULL REFERENCES pp_tag(id),
    PRIMARY KEY (article_id, tag_id)
);

COMMENT ON TABLE pp_article_tag IS '文章标签关联表';

CREATE TABLE IF NOT EXISTS pp_comment (
    id              BIGSERIAL PRIMARY KEY,
    article_id      BIGINT NOT NULL REFERENCES pp_article(id),
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    parent_id       BIGINT REFERENCES pp_comment(id) ON DELETE CASCADE,
    reply_to_user_id BIGINT REFERENCES pp_user(id),
    content         TEXT NOT NULL,
    like_count      INTEGER DEFAULT 0,
    status          SMALLINT DEFAULT 1,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_comment IS '评论表';
COMMENT ON COLUMN pp_comment.id IS '主键ID';
COMMENT ON COLUMN pp_comment.article_id IS '文章ID';
COMMENT ON COLUMN pp_comment.user_id IS '评论用户ID';
COMMENT ON COLUMN pp_comment.parent_id IS '父评论ID（回复的评论）';
COMMENT ON COLUMN pp_comment.reply_to_user_id IS '回复目标用户ID';
COMMENT ON COLUMN pp_comment.content IS '内容';
COMMENT ON COLUMN pp_comment.like_count IS '点赞数';
COMMENT ON COLUMN pp_comment.status IS '状态：0-删除，1-正常';

CREATE INDEX IF NOT EXISTS idx_comment_article ON pp_comment(article_id, parent_id NULLS FIRST, created_at);

CREATE TABLE IF NOT EXISTS pp_article_like (
    id              BIGSERIAL PRIMARY KEY,
    article_id      BIGINT NOT NULL REFERENCES pp_article(id),
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (article_id, user_id)
);

COMMENT ON TABLE pp_article_like IS '文章点赞表';
COMMENT ON COLUMN pp_article_like.id IS '主键ID';
COMMENT ON COLUMN pp_article_like.article_id IS '文章ID';
COMMENT ON COLUMN pp_article_like.user_id IS '用户ID';

CREATE INDEX IF NOT EXISTS idx_article_like_user ON pp_article_like(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_article_like_article ON pp_article_like(article_id, created_at DESC);

-- ============================================================
-- Event Module
-- ============================================================

CREATE TABLE IF NOT EXISTS pp_tournament (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    type            VARCHAR(30) NOT NULL,
    season          VARCHAR(20) DEFAULT '',
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    venue           VARCHAR(200) DEFAULT '',
    city            VARCHAR(100) DEFAULT '',
    country         VARCHAR(100) DEFAULT '',
    logo            VARCHAR(500) DEFAULT '',
    status          VARCHAR(20) DEFAULT 'upcoming',
    description     TEXT DEFAULT '',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_tournament IS '锦标赛表';
COMMENT ON COLUMN pp_tournament.id IS '主键ID';
COMMENT ON COLUMN pp_tournament.name IS '赛事名称';
COMMENT ON COLUMN pp_tournament.type IS '赛事类型';
COMMENT ON COLUMN pp_tournament.season IS '赛季';
COMMENT ON COLUMN pp_tournament.start_date IS '开始日期';
COMMENT ON COLUMN pp_tournament.end_date IS '结束日期';
COMMENT ON COLUMN pp_tournament.venue IS '场馆';
COMMENT ON COLUMN pp_tournament.city IS '城市';
COMMENT ON COLUMN pp_tournament.country IS '国家';
COMMENT ON COLUMN pp_tournament.logo IS '赛事Logo URL';
COMMENT ON COLUMN pp_tournament.status IS '状态：upcoming-即将开始，ongoing-进行中，finished-已结束';
COMMENT ON COLUMN pp_tournament.description IS '赛事描述';

CREATE TABLE IF NOT EXISTS pp_player (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    name_en         VARCHAR(100) DEFAULT '',
    country         VARCHAR(100) NOT NULL,
    country_code    VARCHAR(10) DEFAULT '',
    avatar          VARCHAR(500) DEFAULT '',
    gender          SMALLINT DEFAULT 1,
    ranking         INTEGER DEFAULT 0,
    birthday        DATE,
    playing_style   VARCHAR(100) DEFAULT '',
    status          SMALLINT DEFAULT 1,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_player IS '球员表';
COMMENT ON COLUMN pp_player.id IS '主键ID';
COMMENT ON COLUMN pp_player.name IS '姓名';
COMMENT ON COLUMN pp_player.name_en IS '英文名';
COMMENT ON COLUMN pp_player.country IS '国家';
COMMENT ON COLUMN pp_player.country_code IS '国家代码';
COMMENT ON COLUMN pp_player.avatar IS '头像URL';
COMMENT ON COLUMN pp_player.gender IS '性别：1-男，2-女';
COMMENT ON COLUMN pp_player.ranking IS '世界排名';
COMMENT ON COLUMN pp_player.birthday IS '出生日期';
COMMENT ON COLUMN pp_player.playing_style IS '打法风格';
COMMENT ON COLUMN pp_player.status IS '状态：0-退役，1-现役';

CREATE TABLE IF NOT EXISTS pp_match (
    id              BIGSERIAL PRIMARY KEY,
    tournament_id   BIGINT NOT NULL REFERENCES pp_tournament(id),
    round           VARCHAR(50) DEFAULT '',
    title           VARCHAR(200) DEFAULT '',
    match_type      VARCHAR(30) DEFAULT '',
    player1_id      BIGINT REFERENCES pp_player(id),
    player2_id      BIGINT REFERENCES pp_player(id),
    status          VARCHAR(20) DEFAULT 'upcoming',
    scheduled_at    TIMESTAMPTZ NOT NULL,
    venue           VARCHAR(200) DEFAULT '',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_match IS '比赛表';
COMMENT ON COLUMN pp_match.id IS '主键ID';
COMMENT ON COLUMN pp_match.tournament_id IS '锦标赛ID';
COMMENT ON COLUMN pp_match.round IS '轮次';
COMMENT ON COLUMN pp_match.title IS '比赛标题';
COMMENT ON COLUMN pp_match.match_type IS '比赛类型';
COMMENT ON COLUMN pp_match.player1_id IS '选手1ID';
COMMENT ON COLUMN pp_match.player2_id IS '选手2ID';
COMMENT ON COLUMN pp_match.status IS '状态：upcoming-即将开始，live-进行中，finished-已结束';
COMMENT ON COLUMN pp_match.scheduled_at IS '计划开始时间';
COMMENT ON COLUMN pp_match.venue IS '比赛场馆';

CREATE INDEX IF NOT EXISTS idx_match_tournament ON pp_match(tournament_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_match_status ON pp_match(status) WHERE status IN ('live', 'upcoming');
CREATE INDEX IF NOT EXISTS idx_match_scheduled ON pp_match(scheduled_at);

CREATE TABLE IF NOT EXISTS pp_match_score (
    id              BIGSERIAL PRIMARY KEY,
    match_id        BIGINT NOT NULL REFERENCES pp_match(id) ON DELETE CASCADE,
    set_number      SMALLINT NOT NULL,
    player1_score   SMALLINT NOT NULL DEFAULT 0,
    player2_score   SMALLINT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (match_id, set_number)
);

CREATE INDEX IF NOT EXISTS idx_match_score_match_set ON pp_match_score(match_id, set_number);

COMMENT ON TABLE pp_match_score IS '比赛分数表';
COMMENT ON COLUMN pp_match_score.id IS '主键ID';
COMMENT ON COLUMN pp_match_score.match_id IS '比赛ID';
COMMENT ON COLUMN pp_match_score.set_number IS '局数';
COMMENT ON COLUMN pp_match_score.player1_score IS '选手1得分';
COMMENT ON COLUMN pp_match_score.player2_score IS '选手2得分';

-- ============================================================
-- Video Module
-- ============================================================

CREATE TABLE IF NOT EXISTS pp_video_category (
    id              SMALLSERIAL PRIMARY KEY,
    name            VARCHAR(30) NOT NULL UNIQUE,
    icon            VARCHAR(100) DEFAULT '',
    sort_order      SMALLINT DEFAULT 0
);

COMMENT ON TABLE pp_video_category IS '视频分类表';
COMMENT ON COLUMN pp_video_category.id IS '主键ID';
COMMENT ON COLUMN pp_video_category.name IS '分类名称';
COMMENT ON COLUMN pp_video_category.icon IS '图标';
COMMENT ON COLUMN pp_video_category.sort_order IS '排序';

CREATE TABLE IF NOT EXISTS pp_video (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    description     TEXT DEFAULT '',
    thumbnail       VARCHAR(500) DEFAULT '',
    category_id     SMALLINT REFERENCES pp_video_category(id) ON DELETE SET NULL,
    author_id       BIGINT REFERENCES pp_user(id),
    status          VARCHAR(20) DEFAULT 'uploading',
    duration        INTEGER DEFAULT 0,
    source_url      VARCHAR(1000) DEFAULT '',
    url_1080p       VARCHAR(1000) DEFAULT '',
    url_720p        VARCHAR(1000) DEFAULT '',
    url_480p        VARCHAR(1000) DEFAULT '',
    match_id        BIGINT REFERENCES pp_match(id) ON DELETE CASCADE,
    view_count      INTEGER DEFAULT 0,
    like_count      INTEGER DEFAULT 0,
    favorite_count  INTEGER DEFAULT 0,
    published_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE pp_video IS '视频表';
COMMENT ON COLUMN pp_video.id IS '主键ID';
COMMENT ON COLUMN pp_video.title IS '标题';
COMMENT ON COLUMN pp_video.description IS '描述';
COMMENT ON COLUMN pp_video.thumbnail IS '缩略图URL';
COMMENT ON COLUMN pp_video.category_id IS '分类ID';
COMMENT ON COLUMN pp_video.author_id IS '作者ID';
COMMENT ON COLUMN pp_video.status IS '状态：uploading-上传中，processing-处理中，published-已发布';
COMMENT ON COLUMN pp_video.duration IS '时长（秒）';
COMMENT ON COLUMN pp_video.source_url IS '原始视频URL';
COMMENT ON COLUMN pp_video.url_1080p IS '1080P视频URL';
COMMENT ON COLUMN pp_video.url_720p IS '720P视频URL';
COMMENT ON COLUMN pp_video.url_480p IS '480P视频URL';
COMMENT ON COLUMN pp_video.match_id IS '关联比赛ID';
COMMENT ON COLUMN pp_video.view_count IS '播放数';
COMMENT ON COLUMN pp_video.like_count IS '点赞数';
COMMENT ON COLUMN pp_video.favorite_count IS '收藏数';
COMMENT ON COLUMN pp_video.published_at IS '发布时间';

CREATE INDEX IF NOT EXISTS idx_video_category ON pp_video(category_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_video_status ON pp_video(status);

-- ============================================================
-- Compatibility migrations for existing dev databases
-- ============================================================

ALTER TABLE pp_user
    ADD COLUMN IF NOT EXISTS username VARCHAR(50);

ALTER TABLE pp_user
    ADD COLUMN IF NOT EXISTS email VARCHAR(100);

ALTER TABLE pp_comment
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

UPDATE pp_user
SET username = CONCAT('user_', id)
WHERE username IS NULL OR BTRIM(username) = '';

UPDATE pp_user
SET email = CONCAT('user', id, '@pingpang.local')
WHERE email IS NULL OR BTRIM(email) = '';

CREATE UNIQUE INDEX IF NOT EXISTS uk_pp_user_username ON pp_user(username);
CREATE UNIQUE INDEX IF NOT EXISTS uk_pp_user_email ON pp_user(email);

UPDATE pp_comment
SET updated_at = COALESCE(updated_at, created_at, NOW())
WHERE updated_at IS NULL;

UPDATE pp_article article
SET like_count = COALESCE((
    SELECT COUNT(*)
    FROM pp_article_like article_like
    WHERE article_like.article_id = article.id
), 0);

UPDATE pp_article article
SET comment_count = COALESCE((
    SELECT COUNT(*)
    FROM pp_comment comment
    WHERE comment.article_id = article.id
      AND comment.status = 1
), 0);

SELECT setval(pg_get_serial_sequence('pp_user', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM pp_user), 0), 1), true);
SELECT setval(pg_get_serial_sequence('pp_comment', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM pp_comment), 0), 1), true);
SELECT setval(pg_get_serial_sequence('pp_article', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM pp_article), 0), 1), true);
SELECT setval(pg_get_serial_sequence('pp_video', 'id'), GREATEST(COALESCE((SELECT MAX(id) FROM pp_video), 0), 1), true);

-- ============================================================
-- Seed Data (for development)
-- ============================================================

INSERT INTO pp_user (id, username, email, password_hash, nickname, avatar, role, status) VALUES
    (1, 'editor1', 'editor1@pingpang.com', '$2a$10$NwfEaXr6xCAA90H8HC7/5eFgg4dS9Tind2xKaECguMvoTc5CSaHhO', '乒乓小编', '', 'editor', 1),
    (2, 'techfan', 'techfan@pingpang.com', '$2a$10$NwfEaXr6xCAA90H8HC7/5eFgg4dS9Tind2xKaECguMvoTc5CSaHhO', '技术达人', '', 'user', 1),
    (3, 'sportswk', 'sportswk@pingpang.com', '$2a$10$NwfEaXr6xCAA90H8HC7/5eFgg4dS9Tind2xKaECguMvoTc5CSaHhO', '体育周刊', '', 'editor', 1),
    (4, 'equipfan', 'equipfan@pingpang.com', '$2a$10$NwfEaXr6xCAA90H8HC7/5eFgg4dS9Tind2xKaECguMvoTc5CSaHhO', '装备控', '', 'user', 1),
    (5, 'ballfriend', 'ballfriend@pingpang.com', '$2a$10$NwfEaXr6xCAA90H8HC7/5eFgg4dS9Tind2xKaECguMvoTc5CSaHhO', '球友小王', '', 'user', 1)
ON CONFLICT DO NOTHING;

UPDATE pp_user
SET password_hash = '$2a$10$NwfEaXr6xCAA90H8HC7/5eFgg4dS9Tind2xKaECguMvoTc5CSaHhO'
WHERE id IN (1, 2, 3, 4, 5)
  AND (password_hash IS NULL OR BTRIM(password_hash) = '');

INSERT INTO pp_category (id, name, sort_order) VALUES
    (1, '赛事资讯', 1),
    (2, '技术教学', 2),
    (3, '球员动态', 3),
    (4, '装备评测', 4),
    (5, '社区互动', 5)
ON CONFLICT (name) DO NOTHING;

INSERT INTO pp_tag (id, name, use_count) VALUES
    (1, '孙颖莎', 100),
    (2, '陈梦', 80),
    (3, 'WTT冠军赛', 60),
    (4, '女单决赛', 40),
    (5, '王楚钦', 90),
    (6, '反手拧拉', 30),
    (7, '技术分析', 50),
    (8, '马龙', 120),
    (9, '传奇', 45),
    (10, '国乒', 200),
    (11, '世乒赛', 70),
    (12, '团体赛', 35),
    (13, '中国队', 180),
    (14, '蝴蝶', 25),
    (15, '红双喜', 30),
    (16, '底板', 20),
    (17, '装备评测', 15),
    (18, '新手指南', 40),
    (19, '球拍选择', 25),
    (20, '入门', 55)
ON CONFLICT (name) DO NOTHING;

INSERT INTO pp_video_category (id, name, sort_order) VALUES
    (1, '比赛回放', 1),
    (2, '技术教学', 2),
    (3, '精彩集锦', 3),
    (4, '球员专访', 4),
    (5, '直播回放', 5)
ON CONFLICT (name) DO NOTHING;

INSERT INTO pp_player (id, name, name_en, country, country_code, gender, ranking) VALUES
    (1, '孙颖莎', 'Sun Yingsha', '中国', 'CHN', 2, 1),
    (2, '陈梦', 'Chen Meng', '中国', 'CHN', 2, 2),
    (3, '王曼昱', 'Wang Manyu', '中国', 'CHN', 2, 3),
    (4, '王艺迪', 'Wang Yidi', '中国', 'CHN', 2, 4),
    (5, '樊振东', 'Fan Zhendong', '中国', 'CHN', 1, 1),
    (6, '王楚钦', 'Wang Chuqin', '中国', 'CHN', 1, 2),
    (7, '马龙', 'Ma Long', '中国', 'CHN', 1, 3),
    (8, '早田希娜', 'Hayata Hina', '日本', 'JPN', 2, 5)
ON CONFLICT DO NOTHING;

INSERT INTO pp_tournament (id, name, type, season, start_date, end_date, city, country, status) VALUES
    (1, 'WTT冠军赛·仁川', 'WTT系列', '2025赛季', '2026-03-28', '2026-03-30', '仁川', '韩国', 'ongoing'),
    (2, 'WTT球星挑战赛·曼谷', 'WTT系列', '2025赛季', '2026-04-03', '2026-04-06', '曼谷', '泰国', 'upcoming'),
    (3, '2026世乒赛团体赛', '世乒赛', '2025赛季', '2026-04-15', '2026-04-25', '釜山', '韩国', 'upcoming')
ON CONFLICT DO NOTHING;

INSERT INTO pp_article (id, title, excerpt, content, cover_image, category_id, author_id, status, is_top, view_count, like_count, comment_count, published_at) VALUES
    (1, '孙颖莎4-2力克陈梦，勇夺WTT冠军赛女单桂冠', '在刚刚结束的WTT冠军赛女单决赛中，孙颖莎以4-2战胜队友陈梦，展现了世界第一的统治力...',
     '在刚刚结束的WTT冠军赛女单决赛中，孙颖莎以4-2（11-7, 9-11, 11-5, 11-8, 8-11, 11-6）战胜队友陈梦，展现了世界第一的统治力。',
     'https://images.unsplash.com/photo-1534158914592-062992fbe900?w=800&h=450&fit=crop', 1, 1, 'published', TRUE, 52800, 3200, 456, '2026-03-29T10:30:00'),
    (2, '王楚钦技术解析：为什么他的反手拧拉如此强大？', '深度解析王楚钦反手拧拉技术，从握拍到发力，带你了解世界顶级选手的技术精髓...',
     '王楚钦的反手拧拉是当今乒坛最具威胁的技术之一。本文从握拍方式、手腕角度、击球时机三个维度进行深度分析...',
     'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&h=450&fit=crop', 2, 2, 'published', FALSE, 38400, 2100, 328, '2026-03-28T15:00:00'),
    (3, '马龙：传奇仍在继续，35岁的他依然在创造历史', '从2003年进入国家队到如今，马龙用23年的坚持诠释了什么是真正的乒乓精神...',
     '马龙，这个名字对于中国乒乓球来说意味着太多。从2003年进入国家队至今，他用23年的坚持和努力，书写了一段传奇...',
     'https://images.unsplash.com/photo-1566438480900-0609be27a4be?w=800&h=450&fit=crop', 3, 3, 'published', FALSE, 72100, 5600, 892, '2026-03-27T09:00:00'),
    (4, '2026世乒赛团体赛前瞻：中国队阵容分析', '距离2026世乒赛团体赛还有不到一个月，各支队伍陆续公布参赛阵容...',
     '2026年世乒赛团体赛将于4月在韩国釜山举行，中国队已经公布了参赛阵容...',
     'https://images.unsplash.com/photo-1613918431703-aa50889e3be2?w=800&h=450&fit=crop', 1, 1, 'published', FALSE, 45600, 2800, 534, '2026-03-26T14:00:00'),
    (5, '蝴蝶Viscaria vs 红双喜狂飚龙5：顶级底板对比评测', '两款最受欢迎的顶级底板正面PK，从速度、旋转、控制三个维度进行全面对比...',
     '蝴蝶Viscaria和红双喜狂飚龙5是当今乒坛最受欢迎的两款底板...',
     'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=450&fit=crop', 4, 4, 'published', FALSE, 29800, 1500, 267, '2026-03-25T11:00:00'),
    (6, '初学者必看：如何选择适合自己的第一块乒乓球拍？', '从成品拍到定制拍，从胶皮到底板，一篇帮你选到最合适的球拍...',
     '对于乒乓球初学者来说，选择一块合适的球拍是入门的第一步...',
     'https://images.unsplash.com/photo-1599391398131-cd12dfc6f5be?w=800&h=450&fit=crop', 5, 5, 'published', FALSE, 18500, 980, 156, '2026-03-24T16:00:00')
ON CONFLICT DO NOTHING;

INSERT INTO pp_article_tag (article_id, tag_id) VALUES
    (1, 1), (1, 2), (1, 3), (1, 4),
    (2, 5), (2, 6), (2, 7),
    (3, 8), (3, 9), (3, 10),
    (4, 11), (4, 12), (4, 13),
    (5, 14), (5, 15), (5, 16), (5, 17),
    (6, 18), (6, 19), (6, 20)
ON CONFLICT DO NOTHING;

INSERT INTO pp_match (id, tournament_id, round, title, match_type, player1_id, player2_id, status, scheduled_at, venue) VALUES
    (1, 1, '半决赛', '女单半决赛', '单打', 1, 3, 'live', '2026-03-30T14:00:00', '仁川体育馆'),
    (2, 1, '1/4决赛', '男单1/4决赛', '单打', 5, 6, 'upcoming', '2026-03-30T16:30:00', '仁川体育馆'),
    (3, 1, '1/4决赛', '女单1/4决赛', '单打', 2, 8, 'finished', '2026-03-30T10:00:00', '仁川体育馆'),
    (4, 1, '1/4决赛', '男单1/4决赛', '单打', 7, 5, 'upcoming', '2026-03-30T19:00:00', '仁川体育馆'),
    (5, 2, '决赛', '女单决赛', '单打', 4, 1, 'upcoming', '2026-04-05T15:00:00', '曼谷会议中心'),
    (6, 3, '小组赛', '团体赛小组赛', '团体', 1, 8, 'upcoming', '2026-04-15T10:00:00', '釜山会展中心')
ON CONFLICT DO NOTHING;

INSERT INTO pp_match_score (match_id, set_number, player1_score, player2_score) VALUES
    (1, 1, 11, 7),
    (1, 2, 9, 11),
    (1, 3, 11, 8),
    (3, 1, 11, 4),
    (3, 2, 11, 6),
    (3, 3, 11, 8)
ON CONFLICT DO NOTHING;

INSERT INTO pp_video (id, title, description, thumbnail, category_id, status, duration, view_count, published_at) VALUES
    (1, '【精彩回放】孙颖莎 vs 陈梦 - WTT冠军赛女单决赛', 'WTT冠军赛女单决赛精彩回放',
     'https://images.unsplash.com/photo-1534158914592-062992fbe900?w=400&h=225&fit=crop', 1, 'published', 2723, 128000, '2026-03-29T10:00:00'),
    (2, '王楚钦反手拧拉慢动作教学', '王楚钦反手拧拉技术慢动作分解教学',
     'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400&h=225&fit=crop', 2, 'published', 765, 86500, '2026-03-28T10:00:00'),
    (3, 'WTT仁川冠军赛 Day3 精彩集锦', 'WTT仁川冠军赛第三日精彩集锦',
     'https://images.unsplash.com/photo-1566438480900-0609be27a4be?w=400&h=225&fit=crop', 3, 'published', 512, 54200, '2026-03-28T10:00:00'),
    (4, '马龙独家专访：谈职业生涯与未来规划', '马龙独家专访视频',
     'https://images.unsplash.com/photo-1613918431703-aa50889e3be2?w=400&h=225&fit=crop', 4, 'published', 1338, 95300, '2026-03-27T10:00:00'),
    (5, '樊振东正手爆冲技术详解', '樊振东正手爆冲技术深度解析',
     'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=225&fit=crop', 2, 'published', 907, 72100, '2026-03-26T10:00:00'),
    (6, 'WTT仁川冠军赛女单1/4决赛 陈梦 vs 早田希娜', 'WTT仁川冠军赛女单1/4决赛',
     'https://images.unsplash.com/photo-1599391398131-cd12dfc6f5be?w=400&h=225&fit=crop', 1, 'published', 2325, 67800, '2026-03-26T10:00:00')
ON CONFLICT DO NOTHING;
