# PingPang Forum — 待办事项

> 最后更新: 2026-03-30

## 项目总进度

| Phase | 内容 | 状态 |
|-------|------|------|
| 1 | UI原型Demo | ✅ 完成 |
| 2 | 前端脚手架 (Vite + React + TS + Tailwind) | ✅ 完成 |
| 3 | 6个核心页面 UI + Mock 数据 | ✅ 完成 |
| 4 | 动画/性能优化 | ✅ 完成 |
| 5 | 后端架构设计 (23张表) | ✅ 完成 |
| 5b | Spring Boot 初始化 + 7个 API + 前后端联通 | ✅ 完成 |
| 6 | 前后端联调 (HomePage API 对接 + Mock fallback) | ✅ 完成 |
| 6b | 功能测试 (14项后端 + 9项前端) | ✅ 完成 |
| **7** | **功能缺陷修复** | **🔧 进行中** |

---

## Phase 7: 功能缺陷修复 (进行中)

共 6 个子阶段，约 35 个文件（新建 + 修改）。源码已全部读取，尚未开始编码。

### 建议实现顺序
1. **Phase 1** → 基础修复，后续所有页面依赖
2. **Phase 2** → 认证基础，Phase 3/6 依赖
3. **Phase 3/4/5** → 可并行开发
4. **Phase 6** → 最后（依赖 Phase 2 的 auth）

---

### Phase 1: 修复 Video API 500 + 页面接入 API
**状态**: 🔲 未开始 | **优先级**: 🔴 最高

- [ ] **1.1** `VideoServiceImpl`: `wrapper.orderByDesc(Video::getPublishedAt)` 当 publishedAt 为 null 时可能异常，需加 null 防御
- [ ] **1.2** `ForumPage.tsx`: 当前用 mock `articles`，需改用 `fetchArticles()` + useState/useEffect + mock fallback
- [ ] **1.3** `ArticleDetailPage.tsx`: 当前用 `articles.find()`，需改用 `fetchArticleById(id)` + mock fallback
- [ ] **1.4** `EventsPage.tsx`: 当前用 mock `matchEvents`，需改用 `fetchMatches()` + mock fallback；还需新建 `tournaments.ts` API
- [ ] **1.5** `VideosPage.tsx`: 当前用 mock `videos`，需改用 `fetchVideos()` + mock fallback

**涉及文件**:
- 后端: `VideoServiceImpl.java`
- 前端: `ForumPage.tsx`, `ArticleDetailPage.tsx`, `EventsPage.tsx`, `VideosPage.tsx`, `api/tournaments.ts` (新建)

---

### Phase 2: JWT 认证系统 + 登录 UI
**状态**: 🔲 未开始 | **优先级**: 🟠 高 | **依赖**: Phase 1

**后端**:
- [ ] `pom.xml` 添加 JJWT 依赖
- [ ] `JwtConfig` — JWT 配置属性
- [ ] `JwtTokenProvider` — Token 生成/验证
- [ ] `JwtAuthenticationFilter` — 请求过滤器
- [ ] `LoginRequest` / `RegisterRequest` / `AuthResponse` DTOs
- [ ] `UserService` / `UserServiceImpl` — 用户业务逻辑
- [ ] `UserController` — `/auth/login`, `/register`, `/profile`
- [ ] 修改 `SecurityConfig` — 配置 JWT filter chain

**前端**:
- [ ] `api/auth.ts` — 认证 API
- [ ] `store/authStore.ts` — Zustand 状态管理
- [ ] `components/auth/LoginModal.tsx` — 登录/注册弹窗
- [ ] `api/client.ts` — 添加 JWT 拦截器
- [ ] 修改 `Header.tsx` — 显示登录状态

**注意**: SecurityConfig 当前状态为 CSRF disabled, STATELESS session, 所有 `/api/v1/**` permitAll

---

### Phase 3: 点赞 + 评论功能
**状态**: 🔲 未开始 | **优先级**: 🟡 中 | **依赖**: Phase 2

**后端**:
- [ ] `schema.sql` 添加 `pp_article_like` 表
- [ ] `ArticleLike` entity / mapper / service / controller
- [ ] `Comment` entity / mapper / service / controller / DTO

**前端**:
- [ ] `api/likes.ts` — 点赞 API
- [ ] `api/comments.ts` — 评论 API
- [ ] 修改 `ArticleDetailPage.tsx` — 接入点赞和评论

---

### Phase 4: 全局搜索
**状态**: 🔲 未开始 | **优先级**: 🟡 中 | **可与 Phase 3/5 并行**

**后端**:
- [ ] `SearchController` / `SearchService` — `GET /api/v1/search?keyword=xxx`

**前端**:
- [ ] `api/search.ts` — 搜索 API
- [ ] `components/search/SearchModal.tsx` — 搜索弹窗
- [ ] 修改 `Header.tsx` — 添加搜索入口

---

### Phase 5: AI 助手配置
**状态**: 🔲 未开始 | **优先级**: 🟡 中 | **可与 Phase 3/4 并行**

**后端**:
- [ ] `AiProxyController` / `AiProxyService` — `POST /api/v1/ai/chat`

**前端**:
- [ ] `store/aiConfigStore.ts` — AI 配置状态管理
- [ ] `components/ai/AiSettingsPanel.tsx` — AI 设置面板
- [ ] 修改 `AIAssistantPage.tsx` — 接入 AI 对话

---

### Phase 6: 管理员审核面板
**状态**: 🔲 未开始 | **优先级**: 🔵 低 | **依赖**: Phase 2

**后端**:
- [ ] `AdminArticleController` / `AdminArticleService` — `GET/PUT/DELETE /api/v1/admin/articles`

**前端**:
- [ ] `pages/admin/AdminPage.tsx` — 管理员页面
- [ ] 修改 `App.tsx` — 添加 `/admin` 路由
