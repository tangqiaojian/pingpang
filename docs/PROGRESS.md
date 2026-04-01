# Phase 7: 修复 7 个功能缺陷 — 进度跟踪

> 更新时间: 2026-03-30
> 状态: 准备就绪，所有源码已读取完毕，尚未开始编写代码

## 任务总览

6 个 Phase，共约 35 个文件（新建 + 修改）。所有源码已完整读取并分析。

---

## Phase 1: 修复 Video API 500 + 页面接入 API [NOT STARTED]

### 1.1 修复 VideoServiceImpl
- **文件**: `backend/src/main/java/com/pingpang/video/service/VideoServiceImpl.java`
- **问题**: `wrapper.orderByDesc(Video::getPublishedAt)` 当 publishedAt 为 null 时可能排序异常导致 500
- **修复**: 添加 null 防御，publishedAt 为 null 时用 createdAt 排序；toDTO() 加 try-catch

### 1.2 ForumPage 接入 API
- **文件**: `frontend/src/pages/forum/ForumPage.tsx`
- **当前**: 用 mock `articles` + `articleCategories` 过滤
- **改为**: `fetchArticles(page, pageSize, category, keyword)` + useState/useEffect + loading + mock fallback

### 1.3 ArticleDetailPage 接入 API
- **文件**: `frontend/src/pages/forum/ArticleDetailPage.tsx`
- **当前**: 用 `articles.find(a => a.id === id)` 从 mock 取数据
- **改为**: `fetchArticleById(id)` + mock fallback

### 1.4 EventsPage 接入 API
- **文件**: `frontend/src/pages/events/EventsPage.tsx`
- **当前**: 用 mock `matchEvents` + `tournamentTypes`
- **改为**: `fetchMatches()` + 新建 `api/tournaments.ts` 调用 `fetchTournaments()` + mock fallback

### 1.5 VideosPage 接入 API
- **文件**: `frontend/src/pages/videos/VideosPage.tsx`
- **当前**: 用 mock `videos` + `videoCategories`
- **改为**: `fetchVideos()` + mock fallback

---

## Phase 2: JWT 认证系统 + 登录 UI [NOT STARTED]

### 后端 (8 新建 + 2 修改)

| 文件 | 操作 | 说明 |
|------|------|------|
| `backend/pom.xml` | 修改 | 添加 JJWT 依赖 (io.jsonwebtoken:jjwt-api:0.12.6) |
| `backend/.../common/config/JwtConfig.java` | **新建** | JWT 密钥/过期时间配置 |
| `backend/.../common/security/JwtTokenProvider.java` | **新建** | token 生成/验证/解析 |
| `backend/.../common/security/JwtAuthenticationFilter.java` | **新建** | 请求拦截验证 Bearer token |
| `backend/.../user/dto/LoginRequest.java` | **新建** | 登录请求 DTO |
| `backend/.../user/dto/RegisterRequest.java` | **新建** | 注册请求 DTO |
| `backend/.../user/dto/AuthResponse.java` | **新建** | 登录响应 DTO (token + user) |
| `backend/.../user/service/UserService.java` | **新建** | 接口 |
| `backend/.../user/service/UserServiceImpl.java` | **新建** | BCrypt 密码哈希 + 登录/注册逻辑 |
| `backend/.../user/controller/UserController.java` | **新建** | POST /auth/login, /register, GET /profile |
| `backend/.../common/config/SecurityConfig.java` | 修改 | GET 端点公开，写操作需认证，添加 JWT Filter |

**SecurityConfig 当前状态**: CSRF disabled, STATELESS session, 所有 `/api/v1/**` permitAll

### 前端 (4 新建 + 2 修改)

| 文件 | 操作 | 说明 |
|------|------|------|
| `frontend/src/api/auth.ts` | **新建** | login/register/profile API |
| `frontend/src/store/authStore.ts` | **新建** | Zustand 状态 (user/token/isAuthenticated) |
| `frontend/src/components/auth/LoginModal.tsx` | **新建** | 登录/注册模态框组件 |
| `frontend/src/api/client.ts` | 修改 | 添加 JWT 拦截器 (Authorization header) |
| `frontend/src/components/layout/Header.tsx` | 修改 | 登录按钮打开 LoginModal，登录后显示用户头像 |

---

## Phase 3: 点赞 + 评论功能 [NOT STARTED]

### 后端 (6+ 新建 + 1 修改)

| 文件 | 操作 | 说明 |
|------|------|------|
| `backend/.../db/schema.sql` | 修改 | 添加 `pp_article_like` 表 |
| `backend/.../forum/entity/ArticleLike.java` | **新建** | 点赞实体 |
| `backend/.../forum/mapper/ArticleLikeMapper.java` | **新建** | |
| `backend/.../forum/service/LikeService.java` | **新建** | 接口 |
| `backend/.../forum/service/LikeServiceImpl.java` | **新建** | toggle like 逻辑 |
| `backend/.../forum/controller/LikeController.java` | **新建** | POST /articles/{id}/like |
| `backend/.../forum/entity/Comment.java` | **新建** | 映射已有 pp_comment 表 |
| `backend/.../forum/mapper/CommentMapper.java` | **新建** | |
| `backend/.../forum/dto/CommentDTO.java` | **新建** | |
| `backend/.../forum/service/CommentService.java` | **新建** | 接口 |
| `backend/.../forum/service/CommentServiceImpl.java` | **新建** | |
| `backend/.../forum/controller/CommentController.java` | **新建** | GET/POST /articles/{id}/comments |
| `backend/.../forum/controller/ArticleController.java` | 修改 | 文章详情返回 likedByMe 字段 |

### 前端 (2 新建 + 1 修改)

| 文件 | 操作 | 说明 |
|------|------|------|
| `frontend/src/api/likes.ts` | **新建** | toggleLike API |
| `frontend/src/api/comments.ts` | **新建** | fetchComments, createComment API |
| `frontend/src/pages/forum/ArticleDetailPage.tsx` | 修改 | 接入点赞/评论 API，未登录弹 LoginModal |

---

## Phase 4: 全局搜索 [NOT STARTED]

### 后端
| 文件 | 操作 | 说明 |
|------|------|------|
| `backend/.../forum/controller/SearchController.java` | **新建** | GET /search?keyword=xxx |
| `backend/.../forum/service/SearchService.java` | **新建** | 搜索文章/视频/球员 |

### 前端
| 文件 | 操作 | 说明 |
|------|------|------|
| `frontend/src/api/search.ts` | **新建** | search API |
| `frontend/src/components/search/SearchModal.tsx` | **新建** | 搜索弹窗组件 |
| `frontend/src/components/layout/Header.tsx` | 修改 | 搜索按钮打开 SearchModal |

---

## Phase 5: AI 助手配置 [NOT STARTED]

### 后端
| 文件 | 操作 | 说明 |
|------|------|------|
| `backend/.../ai/controller/AiProxyController.java` | **新建** | POST /ai/chat |
| `backend/.../ai/service/AiProxyService.java` | **新建** | 代理 AI API 调用 |

### 前端
| 文件 | 操作 | 说明 |
|------|------|------|
| `frontend/src/api/ai.ts` | **新建** | AI chat API |
| `frontend/src/store/aiConfigStore.ts` | **新建** | Zustand: baseUrl/apiKey/modelId + localStorage |
| `frontend/src/components/ai/AiSettingsPanel.tsx` | **新建** | 配置面板 + 预设(智谱/文心/通义) |
| `frontend/src/pages/ai-assistant/AIAssistantPage.tsx` | 修改 | 添加设置面板，接入 AI 代理 |

---

## Phase 6: 管理员审核面板 [NOT STARTED]

### 后端
| 文件 | 操作 | 说明 |
|------|------|------|
| `backend/.../admin/controller/AdminArticleController.java` | **新建** | GET/PUT/DELETE /admin/articles |
| `backend/.../admin/service/AdminArticleService.java` | **新建** | 全部文章(含草稿)、审核、删除 |

### 前端
| 文件 | 操作 | 说明 |
|------|------|------|
| `frontend/src/pages/admin/AdminPage.tsx` | **新建** | 管理面板(文章列表+审核操作) |
| `frontend/src/App.tsx` | 修改 | 添加 /admin 路由 |

---

## 依赖关系 & 实施顺序

```
Phase 1 (基础修复)  ← 无依赖，最先做
    ↓
Phase 2 (JWT 认证)  ← Phase 3/6 的前置依赖
    ↓
Phase 3 (点赞评论) ─┐
Phase 4 (全局搜索)  ├─ 可并行
Phase 5 (AI 配置)  ─┘
    ↓
Phase 6 (管理员面板)  ← 依赖 Phase 2 的 auth
```

## 已读取的源码文件清单

### 后端 (20 个)
- VideoServiceImpl, SecurityConfig, R, PageResult, GlobalExceptionHandler, BizException
- User entity, UserMapper
- ArticleController, ArticleService, ArticleServiceImpl, Article entity, ArticleDTO
- VideoController, VideoService, Video entity, VideoDTO
- MatchController, TournamentController
- pom.xml

### 前端 (15 个)
- api/client.ts, api/articles.ts, api/matches.ts, api/videos.ts
- pages/forum/ForumPage.tsx, pages/forum/ArticleDetailPage.tsx
- pages/events/EventsPage.tsx, pages/videos/VideosPage.tsx
- pages/ai-assistant/AIAssistantPage.tsx
- components/layout/Header.tsx, App.tsx
- types/index.ts, data/mock.ts, package.json

## 验证清单 (全部完成后)

1. `mvn clean compile` — 后端编译通过
2. `npm run build` — 前端构建通过
3. `curl /api/v1/videos?page=1&pageSize=4` — 返回 200
4. ForumPage/EventsPage/VideosPage — 从 API 加载数据，API 挂掉时 fallback 到 mock
5. Header 登录按钮 — 弹出登录模态框
6. 注册 → 登录 → Header 显示用户信息
7. 文章详情页 — 点赞/评论功能可用
8. 搜索 — 输入关键词返回结果
9. AI 页面 — 可配置 baseUrl/apiKey/modelId
10. /admin — 管理员可审核文章
