# PingPang Forum 后端架构设计

## 1. 技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| 语言 | Java 17 LTS | 长期支持，虚拟线程支持 |
| 框架 | Spring Boot 3.2 + Spring Security 6 | 生态成熟，社区活跃 |
| ORM | MyBatis-Plus 3.5 | 灵活 SQL 控制，国内生态好 |
| 数据库 | PostgreSQL 16 | JSON 支持、全文检索、性能优秀 |
| 缓存 | Redis 7 (Redis Stack) | 缓存 + 会话 + 排行榜 + 搜索 |
| 搜索 | Elasticsearch 8 | 文章全文检索 + 赛事搜索 |
| 消息队列 | RabbitMQ 3 | 异步任务：转码、AI生成、通知 |
| 对象存储 | 阿里云 OSS / MinIO | 图片、视频、封面图（S3 协议，可配置切换） |
| 视频转码 | 阿里云 MPS (媒体处理) | 多清晰度转码、截图 |
| 定时任务 | XXL-JOB | 定时发布、数据统计、赛事提醒 |
| 文档 | SpringDoc OpenAPI 3 | API 文档自动生成 |
| 监控 | Prometheus + Grafana | 指标采集与可视化 |
| 日志 | Logback + ELK | 结构化日志 + 集中查询 |
| 容器 | Docker + Docker Compose | 开发/测试环境 |

## 2. 整体架构

```
                          ┌─────────────┐
                          │   Nginx     │  反向代理 / SSL / 静态资源
                          └──────┬──────┘
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
              ┌─────┴─────┐ ┌───┴────┐ ┌────┴─────┐
              │  Frontend  │ │ Admin  │ │  CDN/OSS │
              │  (React)   │ │ Panel  │ │  静态资源  │
              └─────┬─────┘ └───┬────┘ └──────────┘
                    │           │
              ┌─────┴───────────┴─────┐
              │    API Gateway Layer    │
              │  (Spring Cloud Gateway) │
              │  限流 / 鉴权 / 路由     │
              └───────────┬────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
  ┌─────┴──────┐  ┌──────┴──────┐  ┌──────┴──────┐
  │ User Service │ │ Forum Service│ │ Event Service│
  │  用户/认证   │ │ 文章/评论/标签│ │  赛事/比分   │
  └─────┬──────┘  └──────┬──────┘  └──────┬──────┘
        │                 │                 │
  ┌─────┴──────┐  ┌──────┴──────┐  ┌──────┴──────┐
  │Video Service│ │  AI Service  │ │Notify Service│
  │  视频/转码  │ │ 创作助手/生图 │ │  通知/推送   │
  └─────────────┘  └─────────────┘  └─────────────┘
                          │
              ┌───────────┼───────────┐
              │           │           │
        ┌─────┴───┐ ┌────┴────┐ ┌───┴─────┐
        │  PG DB  │ │  Redis  │ │RabbitMQ │
        └─────────┘ └─────────┘ └─────────┘
```

### 2.1 项目结构

```
pingpang-server/
├── pingpang-common/                  # 公共模块
│   ├── src/main/java/com/pingpang/common/
│   │   ├── config/                   # 通用配置
│   │   ├── exception/                # 统一异常
│   │   ├── result/                   # 统一响应体
│   │   ├── util/                     # 工具类
│   │   └── annotation/               # 自定义注解
│   └── pom.xml
│
├── pingpang-auth/                    # 认证服务
│   ├── src/main/java/com/pingpang/auth/
│   │   ├── controller/
│   │   ├── service/
│   │   │   ├── SmsService.java       # 短信验证
│   │   │   ├── WechatService.java    # 微信OAuth
│   │   │   └── TokenService.java     # JWT令牌
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-user/                    # 用户服务
│   ├── src/main/java/com/pingpang/user/
│   │   ├── controller/
│   │   ├── service/
│   │   │   ├── UserProfileService.java
│   │   │   ├── FollowService.java    # 关注/粉丝
│   │   │   └── PointService.java     # 积分/等级
│   │   ├── mapper/
│   │   ├── entity/
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-forum/                   # 论坛服务
│   ├── src/main/java/com/pingpang/forum/
│   │   ├── controller/
│   │   │   ├── ArticleController.java
│   │   │   ├── CommentController.java
│   │   │   ├── TagController.java
│   │   │   └── SearchController.java
│   │   ├── service/
│   │   │   ├── ArticleService.java
│   │   │   ├── CommentService.java
│   │   │   ├── TagService.java
│   │   │   └── ArticleSearchService.java
│   │   ├── mapper/
│   │   ├── entity/
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-event/                   # 赛事服务
│   ├── src/main/java/com/pingpang/event/
│   │   ├── controller/
│   │   │   ├── TournamentController.java
│   │   │   ├── MatchController.java
│   │   │   ├── ScoreController.java
│   │   │   └── LiveController.java
│   │   ├── service/
│   │   │   ├── TournamentService.java
│   │   │   ├── MatchService.java
│   │   │   ├── ScoreService.java
│   │   │   └── LiveSyncService.java  # 实时比分同步
│   │   ├── mapper/
│   │   ├── entity/
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-video/                   # 视频服务
│   ├── src/main/java/com/pingpang/video/
│   │   ├── controller/
│   │   │   ├── VideoController.java
│   │   │   └── LiveStreamController.java
│   │   ├── service/
│   │   │   ├── VideoService.java
│   │   │   ├── TranscodeService.java # 转码编排
│   │   │   └── OssService.java       # 对象存储(S3协议)
│   │   ├── mapper/
│   │   ├── entity/
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-ai/                      # AI创作服务
│   ├── src/main/java/com/pingpang/ai/
│   │   ├── controller/
│   │   │   ├── ArticleFetchController.java
│   │   │   ├── ImageGenController.java
│   │   │   └── CreateController.java  # 二次创作
│   │   ├── service/
│   │   │   ├── HotArticleService.java # 热门文章聚合
│   │   │   ├── ImageGenService.java   # AI生图
│   │   │   ├── RewriteService.java    # AI改写
│   │   │   ├── ContentAuditService.java # 内容审核
│   │   │   └── TemplateService.java   # 创作模板
│   │   ├── mapper/
│   │   ├── entity/
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-notification/            # 通知服务
│   ├── src/main/java/com/pingpang/notification/
│   │   ├── service/
│   │   │   ├── PushService.java
│   │   │   ├── EmailService.java
│   │   │   └── InAppNotifyService.java
│   │   └── dto/
│   └── pom.xml
│
├── pingpang-admin/                   # 后台管理
│   ├── src/main/java/com/pingpang/admin/
│   │   ├── controller/
│   │   │   ├── ArticleAdminController.java
│   │   │   ├── UserAdminController.java
│   │   │   ├── EventAdminController.java
│   │   │   └── DashboardController.java
│   │   └── service/
│   └── pom.xml
│
├── pingpang-gateway/                 # API 网关
│   └── pom.xml
│
├── docker-compose.yml
├── Dockerfile
└── pom.xml                           # 父POM (多模块)
```

### 2.2 分层职责

```
Controller → Service → Mapper (MyBatis-Plus)
     │            │
     │            └── 缓存层 (Redis) / 搜索层 (ES) / MQ发布
     │
     └── DTO 入参校验 (Jakarta Validation)
```

- **Controller**: 参数校验、调用 Service、返回统一响应
- **Service**: 业务逻辑、事务管理、缓存策略、异步任务编排
- **Mapper**: 数据访问，复杂 SQL 用 XML，简单 CRUD 用 MyBatis-Plus 内置

## 3. 数据库架构设计

### 3.1 ER 关系总览

```
user ──┬── user_follow ──┐  (自关联: 关注)
       ├── article ──┬── comment (1:N, 支持嵌套回复)
       │             ├── article_tag (多对多)
       │             └── article_like / article_favorite
       ├── video ── video_like / video_favorite
       ├── notification (1:N)
       └── ai_creation (1:N)

tournament ── match ── match_set_score
                  ├── player_match (多对多)
                  └── live_stream

player ── player_match (多对多)
       ── player_stats

tag ── article_tag (多对多)
    ── video_tag (多对多)
```

### 3.2 核心表设计

#### 3.2.1 用户模块

```sql
-- 用户主表
CREATE TABLE pp_user (
    id              BIGSERIAL PRIMARY KEY,
    phone           VARCHAR(20) UNIQUE,              -- 手机号 (加密存储)
    password_hash   VARCHAR(255),                     -- 密码哈希 (BCrypt)
    nickname        VARCHAR(50) NOT NULL,
    avatar          VARCHAR(500) DEFAULT '',           -- OSS URL
    bio             VARCHAR(500) DEFAULT '',
    gender          SMALLINT DEFAULT 0,               -- 0未知 1男 2女
    role            VARCHAR(20) DEFAULT 'user',       -- user/editor/admin
    level           SMALLINT DEFAULT 1,               -- 用户等级 1-10
    points          INTEGER DEFAULT 0,                -- 积分
    status          SMALLINT DEFAULT 1,               -- 0禁用 1正常
    wechat_openid   VARCHAR(128) UNIQUE,
    weibo_uid       VARCHAR(128) UNIQUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 用户关注关系 (自关联)
CREATE TABLE pp_user_follow (
    id              BIGSERIAL PRIMARY KEY,
    follower_id     BIGINT NOT NULL REFERENCES pp_user(id),
    following_id    BIGINT NOT NULL REFERENCES pp_user(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (follower_id, following_id),
    CHECK (follower_id != following_id)
);
CREATE INDEX idx_follow_follower ON pp_user_follow(follower_id);
CREATE INDEX idx_follow_following ON pp_user_follow(following_id);

-- 用户积分记录
CREATE TABLE pp_user_point_log (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    change_amount   INTEGER NOT NULL,                 -- 正数加分，负数扣分
    reason          VARCHAR(100) NOT NULL,             -- 签到/评论/发帖/分享
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_point_log_user ON pp_user_point_log(user_id, created_at DESC);
```

#### 3.2.2 论坛模块

```sql
-- 文章分类
CREATE TABLE pp_category (
    id              SMALLSERIAL PRIMARY KEY,
    name            VARCHAR(30) NOT NULL UNIQUE,       -- 赛事资讯/技术教学/球员动态/装备评测/社区互动
    icon            VARCHAR(100) DEFAULT '',
    sort_order      SMALLINT DEFAULT 0,
    status          SMALLINT DEFAULT 1
);

-- 标签
CREATE TABLE pp_tag (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(30) NOT NULL UNIQUE,
    use_count       INTEGER DEFAULT 0,                 -- 热度计数
    status          SMALLINT DEFAULT 1
);

-- 文章主表
CREATE TABLE pp_article (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    excerpt         VARCHAR(500) DEFAULT '',
    content         TEXT NOT NULL,                      -- 富文本HTML/Markdown
    cover_image     VARCHAR(500) DEFAULT '',            -- OSS URL
    category_id     SMALLINT REFERENCES pp_category(id),
    author_id       BIGINT NOT NULL REFERENCES pp_user(id),
    source_type     VARCHAR(20) DEFAULT 'original',    -- original/rewrite/ai
    source_url      VARCHAR(1000) DEFAULT '',           -- 二次创作来源
    status          VARCHAR(20) DEFAULT 'draft',       -- draft/review/published/offline
    is_top          BOOLEAN DEFAULT FALSE,             -- 置顶
    view_count      INTEGER DEFAULT 0,
    like_count      INTEGER DEFAULT 0,
    comment_count   INTEGER DEFAULT 0,
    favorite_count  INTEGER DEFAULT 0,
    published_at    TIMESTAMPTZ,                        -- 定时发布时间
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_article_status ON pp_article(status, published_at DESC);
CREATE INDEX idx_article_category ON pp_article(category_id, published_at DESC);
CREATE INDEX idx_article_author ON pp_article(author_id, created_at DESC);
CREATE INDEX idx_article_hot ON pp_article(view_count DESC, like_count DESC) WHERE status = 'published';
-- 全文检索用 GIN 索引
ALTER TABLE pp_article ADD COLUMN search_vector tsvector
    GENERATED ALWAYS AS (
        setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('simple', coalesce(excerpt, '')), 'B') ||
        setweight(to_tsvector('simple', coalesce(title || ' ' || excerpt, '')), 'C')
    ) STORED;
CREATE INDEX idx_article_search ON pp_article USING GIN(search_vector);

-- 文章-标签 关联
CREATE TABLE pp_article_tag (
    article_id      BIGINT NOT NULL REFERENCES pp_article(id) ON DELETE CASCADE,
    tag_id          BIGINT NOT NULL REFERENCES pp_tag(id),
    PRIMARY KEY (article_id, tag_id)
);

-- 评论表 (嵌套回复结构)
CREATE TABLE pp_comment (
    id              BIGSERIAL PRIMARY KEY,
    article_id      BIGINT NOT NULL REFERENCES pp_article(id),
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    parent_id       BIGINT REFERENCES pp_comment(id), -- NULL=顶级评论, 非NULL=回复
    reply_to_user_id BIGINT REFERENCES pp_user(id),   -- 回复谁
    content         TEXT NOT NULL,
    like_count      INTEGER DEFAULT 0,
    status          SMALLINT DEFAULT 1,               -- 0删除 1正常 2审核中
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_comment_article ON pp_comment(article_id, parent_id NULLS FIRST, created_at);

-- 文章点赞 (UNIQUE 保证一人一次)
CREATE TABLE pp_article_like (
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    article_id      BIGINT NOT NULL REFERENCES pp_article(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, article_id)
);

-- 文章收藏
CREATE TABLE pp_article_favorite (
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    article_id      BIGINT NOT NULL REFERENCES pp_article(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, article_id)
);
CREATE INDEX idx_fav_user ON pp_article_favorite(user_id, created_at DESC);
```

#### 3.2.3 赛事模块

```sql
-- 赛事/锦标赛
CREATE TABLE pp_tournament (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,              -- WTT冠军赛·仁川
    type            VARCHAR(30) NOT NULL,               -- WTT系列/世乒赛/世界杯/全国锦标赛/其他
    season          VARCHAR(20) DEFAULT '',              -- 2025赛季
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    venue           VARCHAR(200) DEFAULT '',
    city            VARCHAR(100) DEFAULT '',
    country         VARCHAR(100) DEFAULT '',
    logo            VARCHAR(500) DEFAULT '',
    status          VARCHAR(20) DEFAULT 'upcoming',     -- upcoming/ongoing/finished
    description     TEXT DEFAULT '',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_tournament_date ON pp_tournament(start_date, end_date);
CREATE INDEX idx_tournament_type ON pp_tournament(type);

-- 球员
CREATE TABLE pp_player (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    name_en         VARCHAR(100) DEFAULT '',
    country         VARCHAR(100) NOT NULL,
    country_code    VARCHAR(10) DEFAULT '',              -- CHN
    avatar          VARCHAR(500) DEFAULT '',
    gender          SMALLINT DEFAULT 1,                 -- 1男 2女
    ranking         INTEGER DEFAULT 0,                  -- 世界排名
    birthday        DATE,
    playing_style   VARCHAR(100) DEFAULT '',
    status          SMALLINT DEFAULT 1,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_player_ranking ON pp_player(ranking) WHERE status = 1;

-- 比赛
CREATE TABLE pp_match (
    id              BIGSERIAL PRIMARY KEY,
    tournament_id   BIGINT NOT NULL REFERENCES pp_tournament(id),
    round           VARCHAR(50) DEFAULT '',              -- 1/4决赛 / 半决赛 / 决赛
    title           VARCHAR(200) DEFAULT '',             -- 女单半决赛
    match_type      VARCHAR(30) DEFAULT '',               -- 单打/双打/混双
    player1_id      BIGINT REFERENCES pp_player(id),
    player2_id      BIGINT REFERENCES pp_player(id),
    status          VARCHAR(20) DEFAULT 'upcoming',      -- upcoming/live/finished
    scheduled_at    TIMESTAMPTZ NOT NULL,
    venue           VARCHAR(200) DEFAULT '',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_match_tournament ON pp_match(tournament_id, scheduled_at);
CREATE INDEX idx_match_status ON pp_match(status) WHERE status IN ('live', 'upcoming');
CREATE INDEX idx_match_scheduled ON pp_match(scheduled_at);
CREATE INDEX idx_match_player ON pp_match(player1_id) WHERE player1_id IS NOT NULL;

-- 比分 (每局的分数)
CREATE TABLE pp_match_score (
    id              BIGSERIAL PRIMARY KEY,
    match_id        BIGINT NOT NULL REFERENCES pp_match(id) ON DELETE CASCADE,
    set_number      SMALLINT NOT NULL,                   -- 第几局
    player1_score   SMALLINT NOT NULL DEFAULT 0,
    player2_score   SMALLINT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (match_id, set_number)
);

-- 球员对战统计 (聚合表)
CREATE TABLE pp_player_h2h (
    id              BIGSERIAL PRIMARY KEY,
    player1_id      BIGINT NOT NULL REFERENCES pp_player(id),
    player2_id      BIGINT NOT NULL REFERENCES pp_player(id),
    total_matches   SMALLINT DEFAULT 0,
    player1_wins    SMALLINT DEFAULT 0,
    player2_wins    SMALLINT DEFAULT 0,
    last_match_at   TIMESTAMPTZ,
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (player1_id, player2_id)
);

-- 直播源
CREATE TABLE pp_live_stream (
    id              BIGSERIAL PRIMARY KEY,
    match_id        BIGINT NOT NULL REFERENCES pp_match(id),
    platform        VARCHAR(50) NOT NULL,                -- 央视频/咪咕/YouTube
    stream_url      VARCHAR(1000) NOT NULL,
    status          VARCHAR(20) DEFAULT 'upcoming',      -- upcoming/live/ended
    start_time      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_live_match ON pp_live_stream(match_id);

-- 赛事订阅提醒
CREATE TABLE pp_event_subscription (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    tournament_id   BIGINT NOT NULL REFERENCES pp_tournament(id),
    remind_before   INTEGER DEFAULT 30,                 -- 提前多少分钟提醒
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, tournament_id)
);
```

#### 3.2.4 视频模块

```sql
-- 视频分类
CREATE TABLE pp_video_category (
    id              SMALLSERIAL PRIMARY KEY,
    name            VARCHAR(30) NOT NULL UNIQUE,         -- 比赛回放/技术教学/精彩集锦/球员专访/直播回放
    icon            VARCHAR(100) DEFAULT '',
    sort_order      SMALLINT DEFAULT 0
);

-- 视频主表
CREATE TABLE pp_video (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    description     TEXT DEFAULT '',
    thumbnail       VARCHAR(500) DEFAULT '',             -- 封面图 OSS URL
    category_id     SMALLINT REFERENCES pp_video_category(id),
    author_id       BIGINT REFERENCES pp_user(id),
    status          VARCHAR(20) DEFAULT 'uploading',     -- uploading/transcoding/published/offline
    duration        INTEGER DEFAULT 0,                   -- 秒
    source_url      VARCHAR(1000) DEFAULT '',            -- OSS原始文件
    -- 转码后的多清晰度地址
    url_1080p       VARCHAR(1000) DEFAULT '',
    url_720p        VARCHAR(1000) DEFAULT '',
    url_480p        VARCHAR(1000) DEFAULT '',
    -- 关联赛事
    match_id        BIGINT REFERENCES pp_match(id),
    view_count      INTEGER DEFAULT 0,
    like_count      INTEGER DEFAULT 0,
    favorite_count  INTEGER DEFAULT 0,
    published_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_video_category ON pp_video(category_id, published_at DESC);
CREATE INDEX idx_video_status ON pp_video(status);
CREATE INDEX idx_video_hot ON pp_video(view_count DESC) WHERE status = 'published';

-- 视频-标签 关联
CREATE TABLE pp_video_tag (
    video_id        BIGINT NOT NULL REFERENCES pp_video(id) ON DELETE CASCADE,
    tag_id          BIGINT NOT NULL REFERENCES pp_tag(id),
    PRIMARY KEY (video_id, tag_id)
);

-- 视频点赞
CREATE TABLE pp_video_like (
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    video_id        BIGINT NOT NULL REFERENCES pp_video(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, video_id)
);

-- 视频收藏
CREATE TABLE pp_video_favorite (
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    video_id        BIGINT NOT NULL REFERENCES pp_video(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, video_id)
);

-- 弹幕表 (可选功能)
CREATE TABLE pp_danmaku (
    id              BIGSERIAL PRIMARY KEY,
    video_id        BIGINT NOT NULL REFERENCES pp_video(id),
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    content         VARCHAR(200) NOT NULL,
    play_time       FLOAT NOT NULL,                      -- 出现时间点(秒)
    color           VARCHAR(20) DEFAULT '#FFFFFF',
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_danmaku_video ON pp_danmaku(video_id, play_time);
```

#### 3.2.5 AI创作模块

```sql
-- 创作模板
CREATE TABLE pp_ai_template (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,               -- 赛事报道/球员专访/技术分析
    description     TEXT DEFAULT '',
    prompt_template TEXT NOT NULL,                       -- AI提示词模板
    cover_style     VARCHAR(50) DEFAULT '',               -- 卡通/写实/水墨/海报
    status          SMALLINT DEFAULT 1,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- AI创作记录
CREATE TABLE pp_ai_creation (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    template_id     BIGINT REFERENCES pp_ai_template(id),
    type            VARCHAR(30) NOT NULL,                -- fetch_article/image_gen/rewrite
    -- 抓取的文章来源
    source_title    VARCHAR(500) DEFAULT '',
    source_url      VARCHAR(1000) DEFAULT '',
    source_platform VARCHAR(50) DEFAULT '',              -- 微博/虎扑/知乎
    -- AI生成结果
    result_title    VARCHAR(500) DEFAULT '',
    result_content  TEXT DEFAULT '',
    result_image    VARCHAR(500) DEFAULT '',              -- OSS URL
    -- 审核状态
    audit_status    VARCHAR(20) DEFAULT 'pending',        -- pending/pass/reject
    audit_reason    VARCHAR(500) DEFAULT '',
    -- 是否已发布为文章
    published_article_id BIGINT REFERENCES pp_article(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_ai_creation_user ON pp_ai_creation(user_id, created_at DESC);
```

#### 3.2.6 通知模块

```sql
-- 通知
CREATE TABLE pp_notification (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES pp_user(id),
    type            VARCHAR(30) NOT NULL,                -- comment/like/follow/system/event_remind
    title           VARCHAR(200) NOT NULL,
    content         TEXT DEFAULT '',
    ref_id          BIGINT DEFAULT 0,                    -- 关联实体ID
    ref_type        VARCHAR(30) DEFAULT '',              -- article/comment/video/match
    is_read         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_notify_user ON pp_notification(user_id, is_read, created_at DESC);
```

### 3.3 索引策略总结

| 场景 | 索引类型 | 说明 |
|------|---------|------|
| 文章列表 | B-tree (status, published_at DESC) | 按状态+时间排序 |
| 热门文章 | B-tree (view_count DESC) + WHERE 过滤 | 部分索引，只索引已发布 |
| 全文搜索 | GIN (tsvector) | PostgreSQL 内置全文检索 |
| 评论嵌套 | B-tree (article_id, parent_id NULLS FIRST) | 顶级评论优先 |
| 赛程查询 | B-tree (scheduled_at) | 按时间范围查 |
| 直播赛事 | B-tree (status) + WHERE IN | 部分索引，只索引 live/upcoming |
| 关注列表 | B-tree (follower_id) / (following_id) | 双向查询 |

### 3.4 Redis 缓存策略

| Key 模式 | 类型 | TTL | 说明 |
|----------|------|-----|------|
| `user:session:{token}` | String | 7d | JWT 黑名单 / 会话信息 |
| `user:profile:{id}` | Hash | 30min | 用户资料缓存 |
| `article:detail:{id}` | Hash | 10min | 文章详情缓存 |
| `article:hot:list` | ZSet | 5min | 热门文章排行榜 (score=view_count) |
| `tag:hot:list` | ZSet | 1h | 热门标签 (score=use_count) |
| `match:live:list` | List | 10s | 当前直播赛事 |
| `match:today:list` | List | 5min | 今日赛程 |
| `video:hot:list` | ZSet | 5min | 热门视频排行 |
| `count:article:view:{id}` | String | - | 文章浏览计数 (定时落库) |
| `count:article:like:{id}` | String | - | 文章点赞计数 (定时落库) |
| `rate:limit:{ip}:{api}` | String | 1min | API 限流计数器 |

**缓存更新策略**:
- 文章发布/更新 → 删除对应缓存 (Cache Aside)
- 计数类 → Redis 累加，定时任务(每5分钟)批量写入 PG
- 排行榜 → 定时任务刷新

## 4. API 设计规范

### 4.1 统一响应格式

```json
// 成功
{
    "code": 200,
    "message": "success",
    "data": { ... },
    "timestamp": 1710000000000
}

// 分页
{
    "code": 200,
    "message": "success",
    "data": {
        "items": [ ... ],
        "pagination": {
            "page": 1,
            "pageSize": 20,
            "total": 150,
            "totalPages": 8
        }
    },
    "timestamp": 1710000000000
}

// 错误
{
    "code": 40001,
    "message": "参数校验失败",
    "data": null,
    "timestamp": 1710000000000
}
```

### 4.2 API 版本管理

```
/api/v1/articles        → 当前版本
/api/v2/articles        → 新版本
```

通过 URL 路径区分版本，网关路由转发。

### 4.3 RESTful 命名规范

```
GET    /api/v1/articles              # 文章列表
POST   /api/v1/articles              # 创建文章
GET    /api/v1/articles/{id}         # 文章详情
PUT    /api/v1/articles/{id}         # 更新文章
DELETE /api/v1/articles/{id}         # 删除文章

POST   /api/v1/articles/{id}/like    # 点赞 (幂等)
DELETE /api/v1/articles/{id}/like    # 取消点赞

GET    /api/v1/articles/{id}/comments # 评论列表
POST   /api/v1/articles/{id}/comments # 发表评论

GET    /api/v1/matches               # 赛程列表
GET    /api/v1/matches/live          # 直播中比赛
GET    /api/v1/matches/{id}/scores   # 比分详情

GET    /api/v1/videos                # 视频列表
POST   /api/v1/videos/upload-url     # 获取上传凭证 (OSS直传)

POST   /api/v1/ai/fetch-articles     # 抓取热门文章
POST   /api/v1/ai/generate-image     # AI生图
POST   /api/v1/ai/rewrite            # AI改写
POST   /api/v1/ai/publish            # 二次创作发布
```

### 4.4 分页/排序/过滤规范

```
GET /api/v1/articles?page=1&pageSize=20&sort=publishedAt,desc&category=赛事资讯&tag=孙颖莎&keyword=冠军
```

| 参数 | 类型 | 说明 |
|------|------|------|
| page | int | 页码 (从1开始) |
| pageSize | int | 每页条数 (默认20, 最大50) |
| sort | string | 排序字段,方向 (如 `viewCount,desc`) |
| keyword | string | 搜索关键词 |
| category | string | 分类筛选 |
| tag | string | 标签筛选 |
| startDate | string | 起始日期 |
| endDate | string | 结束日期 |

### 4.5 错误码体系

| 范围 | 模块 | 示例 |
|------|------|------|
| 400xx | 通用参数错误 | 40001 参数校验失败 |
| 401xx | 认证相关 | 40101 未登录 / 40102 Token过期 |
| 403xx | 权限相关 | 40301 无权限 / 40302 账号已禁用 |
| 404xx | 资源不存在 | 40401 文章不存在 |
| 409xx | 冲突 | 40901 已点赞 / 40902 已收藏 |
| 429xx | 限流 | 42901 请求过于频繁 |
| 500xx | 服务端错误 | 50001 内部错误 |

## 5. 认证授权

### 5.1 JWT + Spring Security

```
┌──────────┐     POST /auth/login      ┌──────────┐
│  Client   │ ──────────────────────→  │ Auth API  │
│           │ ←── { accessToken,       │           │
│           │       refreshToken }      │           │
└──────────┘                            └──────────┘
     │                                       │
     │  Header: Authorization: Bearer <jwt>  │
     └──────────────────────────────────────→│ Gateway 验证
                                             │
                                    ┌────────┴────────┐
                                    │  Spring Security │
                                    │  Filter Chain    │
                                    └─────────────────┘
```

**Access Token**: 有效期 2 小时
**Refresh Token**: 有效期 7 天，存储在 Redis

### 5.2 OAuth2 第三方登录

| 平台 | 流程 |
|------|------|
| 微信 | OAuth2 授权码 → 获取 openid → 绑定/注册 |
| 微博 | OAuth2 授权码 → 获取 uid → 绑定/注册 |
| 手机号 | 短信验证码 (阿里云 SMS) → 验证 → 登录/注册 |

### 5.3 角色权限矩阵

| 功能 | user | editor | admin |
|------|------|--------|-------|
| 浏览文章/视频/赛事 | R | R | R |
| 发表评论/点赞/收藏 | RW | RW | RW |
| 发布文章 | R | RW | RW |
| 管理文章(审核/上下架) | - | RW | RW |
| 管理用户 | - | - | RW |
| 管理赛事/比分 | - | RW | RW |
| 管理AI创作模板 | - | - | RW |
| 查看数据统计 | - | R | RW |

## 6. 对象存储抽象层 (S3 协议)

通过 S3 兼容协议统一阿里云 OSS 和 MinIO，运行时通过配置切换，业务代码无需修改。

### 6.1 架构设计

```
Service 层
    │
    ▼
StorageService (接口)
    │
    ├── AliyunOssStorage   ← spring.profiles.active=prod 时启用
    └── MinioStorage       ← spring.profiles.active=dev 时启用
    │
    ▼
AWS S3 SDK (software.amazon.awssdk:s3)
    │
    ├── MinIO Endpoint (dev:  localhost:9000)
    └── 阿里云 OSS Endpoint (prod: oss-cn-hangzhou.aliyuncs.com)
```

### 6.2 接口定义

```java
public interface StorageService {
    /** 上传文件，返回访问 URL */
    String upload(String bucket, String key, InputStream data, String contentType);

    /** 获取预签名上传 URL（客户端直传） */
    PresignedUrlResult getPresignedUploadUrl(String bucket, String key, String contentType, long expireMinutes);

    /** 获取文件访问 URL */
    String getUrl(String bucket, String key);

    /** 删除文件 */
    void delete(String bucket, String key);

    /** 判断文件是否存在 */
    boolean exists(String bucket, String key);
}
```

### 6.3 配置切换

```yaml
# application-dev.yml (开发环境 — MinIO)
storage:
  type: minio
  endpoint: http://localhost:9000
  access-key: pingpang_minio
  secret-key: pingpang_minio_dev
  region: us-east-1
  bucket: pingpang-dev

# application-prod.yml (生产环境 — 阿里云 OSS)
storage:
  type: aliyun
  endpoint: https://oss-cn-hangzhou.aliyuncs.com
  access-key: ${OSS_ACCESS_KEY}
  secret-key: ${OSS_SECRET_KEY}
  region: cn-hangzhou
  bucket: pingpang-prod
```

### 6.4 Maven 依赖

```xml
<!-- S3 兼容客户端，同时支持 OSS 和 MinIO -->
<dependency>
    <groupId>software.amazon.awssdk</groupId>
    <artifactId>s3</artifactId>
</dependency>
```

### 6.5 视频转码差异

| 能力 | MinIO | 阿里云 OSS |
|------|-------|-----------|
| 文件存储 | 支持 | 支持 |
| 客户端直传 (STS) | 支持 | 支持 |
| 视频转码 (MPS) | 不支持，需自建 (FFmpeg) | 阿里云 MPS |
| CDN 加速 | 不支持 | 支持 |
| 数据生命周期 | 不支持 | 支持 |

> 开发环境使用 MinIO + FFmpeg 容器完成基础转码；生产环境切换为阿里云 OSS + MPS 获得完整能力。

## 7. 关键业务流程

### 6.1 视频上传 + 转码

```
Client                    Backend                    OSS                MPS(转码)
  │                          │                          │                    │
  │ POST /upload-url         │                          │                    │
  │ ────────────────────────→│                          │                    │
  │                          │──生成STS临时凭证──→      │                    │
  │ ←── { uploadUrl, key }  │                          │                    │
  │                          │                          │                    │
  │ PUT file (直传OSS)       │                          │                    │
  │ ──────────────────────────────────────────────────→ │                    │
  │                          │                          │                    │
  │ POST /videos (确认上传)  │                          │                    │
  │ ────────────────────────→│                          │                    │
  │                          │──注册转码任务────────────────────────────────→  │
  │                          │                          │                    │
  │                          │                          │   回调通知(转码完成) │
  │                          │ ←──────────────────────────────────────────── │
  │                          │──更新视频状态/地址──→ DB                      │
  │ ←── 200 OK              │                          │                    │
```

### 6.2 AI二次创作流程

```
Client                  Backend                    大模型API           MQ
  │                        │                            │                 │
  │ POST /ai/fetch-article │                            │                 │
  │ ──────────────────────→│                            │                 │
  │                        │──聚合抓取(多源)────────────→│                 │
  │ ←── 摘要列表           │                            │                 │
  │                        │                            │                 │
  │ POST /ai/rewrite       │                            │                 │
  │ ──────────────────────→│                            │                 │
  │                        │──发布异步任务──────────────────────────────→   │
  │ ←── 202 Accepted (taskId)                         │                 │
  │                        │                            │                 │
  │                        │           ←── 消费任务 ───│                 │
  │                        │──调用大模型改写────────────→│                 │
  │                        │←──改写结果─────────────────│                 │
  │                        │──内容审核────────────→      │                 │
  │                        │                            │                 │
  │ GET /ai/task/{id}      │                            │                 │
  │ ──────────────────────→│                            │                 │
  │ ←── { status, result } │                            │                 │
```

### 6.3 实时比分同步

```
数据源(爬虫/人工) → MQ → ScoreService → PG落库 → Redis广播 → WebSocket推送 → 前端
```

## 8. 部署架构

### 8.1 开发环境

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: pingpang
      POSTGRES_USER: pingpang
      POSTGRES_PASSWORD: pingpang_dev
    ports: ["5432:5432"]
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./sql/init.sql:/docker-entrypoint-initdb.d/init.sql

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru

  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports: ["5672:5672", "15672:15672"]
    environment:
      RABBITMQ_DEFAULT_USER: pingpang
      RABBITMQ_DEFAULT_PASS: pingpang_dev

  elasticsearch:
    image: elasticsearch:8.12.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports: ["9200:9200"]

  # 对象存储 — 开发环境使用 MinIO，生产环境切换为阿里云 OSS
  minio:
    image: minio/minio:latest
    ports: ["9000:9000", "9001:9001"]      # API : Console
    environment:
      MINIO_ROOT_USER: pingpang_minio
      MINIO_ROOT_PASSWORD: pingpang_minio_dev
    volumes:
      - miniodata:/data
    command: server /data --console-address ":9001"

volumes:
  pgdata:
  miniodata:
```

### 8.2 生产环境部署

```
                          ┌──────────┐
                          │ 阿里云SLB │  负载均衡
                          └─────┬────┘
                                │
                    ┌───────────┼───────────┐
                    │           │           │
              ┌─────┴─────┐ ┌──┴───┐ ┌────┴─────┐
              │ ECS 实例1  │ │ ECS  │ │ ECS 实例3 │
              │ (all-in-1) │ │ 实例2│ │           │
              └─────┬─────┘ └──┬───┘ └────┬─────┘
                    │           │           │
              ┌─────┴───────────┴───────────┴─────┐
              │           RDS PostgreSQL            │
              │         (主从 + 读写分离)            │
              └───────────────────────────────────┘
                                │
                    ┌───────────┼───────────┐
                    │           │           │
              ┌─────┴─────┐ ┌──┴────┐ ┌───┴──────┐
              │ Redis     │ │ ECS   │ │ RDS      │
              │ (阿里云)  │ │ Kafka │ │ 只读副本  │
              └───────────┘ └───────┘ └──────────┘
```

### 8.3 CI/CD 流程

```
Git Push → GitHub Actions →
  ├─ 编译 & 单元测试
  ├─ SonarQube 代码扫描
  ├─ Docker Build
  ├─ 推送镜像至 阿里云 ACR
  └─ 触发 阿里云 EDAS/ACK 部署
      ├─ 灰度发布 (10% → 50% → 100%)
      └─ 健康检查 → 自动回滚
```

### 8.4 监控告警

| 指标 | 工具 | 告警阈值 |
|------|------|---------|
| API 响应时间 | Prometheus + Grafana | P99 > 500ms |
| 错误率 | Prometheus | 5xx > 1% |
| CPU/内存 | Prometheus Node Exporter | > 80% |
| JVM GC | Micrometer + Prometheus | Full GC 频率 > 1/min |
| 数据库连接池 | HikariCP metrics | 活跃连接 > 80% |
| Redis 内存 | Redis INFO | > 70% |
| 队列积压 | RabbitMQ Management | 待消费 > 1000 |

## 9. 性能目标

| 指标 | 目标值 | 实现手段 |
|------|--------|---------|
| API P99 响应时间 | < 300ms | 缓存 + 读写分离 + 连接池 |
| 首屏加载 (SSR) | < 2s | CDN + 图片懒加载 + 缓存 |
| 视频起播 | < 3s | 阿里云CDN + HLS切片 |
| 并发用户 | 5000+ | 水平扩展 + 限流 + 异步 |
| 文章列表查询 | < 50ms | PG索引 + Redis缓存 |
| 全文搜索 | < 200ms | PostgreSQL GIN + ES |
| 视频上传 | 支持 2GB | OSS 直传 + 分片上传 |

## 10. 安全设计

| 安全措施 | 实现方式 |
|---------|---------|
| HTTPS | Nginx + Let's Encrypt / 阿里云SSL |
| XSS防护 | 内容安全策略 (CSP) + 输入过滤 |
| CSRF防护 | SameSite Cookie + Token 校验 |
| SQL注入 | MyBatis 参数化查询 (#{}) |
| 密码安全 | BCrypt (cost=12) |
| 敏感数据 | 手机号加密存储 (AES-256) |
| 接口限流 | Redis + 令牌桶算法 |
| 文件上传 | 文件类型白名单 + 文件大小限制 + 病毒扫描 |
| 内容审核 | 敏感词库 + AI审核接口 |
| 日志脱敏 | 手机号/密码/Token 不入日志 |
