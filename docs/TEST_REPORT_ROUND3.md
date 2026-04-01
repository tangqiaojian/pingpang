# 🏓 PingPang Forum — 第三轮多代理深度测试报告

**测试日期**: 2026-04-01  
**测试轮次**: Round 3 — 5 子代理并行  
**测试范围**: 前端代码审计 + 后端全量API + 数据库并发 + 安全验证 + E2E性能  
**报告文件**: `docs/TEST_REPORT_ROUND3.md`

---

## 一、总览

| 子代理 | 测试项 | 通过 | 警告 | 失败 | 评分 |
|--------|--------|------|------|------|------|
| 代理1: 前端代码审计 | 25 | 18 | 0 | 7 | 7.2/10 |
| 代理2: 后端全量API | 28 | 28 | 0 | 0 | 8.2/10 |
| 代理3: 数据库并发 | 12 | 10 | 1 | 1 | 7.0/10 |
| 代理4: 安全验证 | 15 | 6 | 3 | 6 | 3.0/10 |
| 代理5: E2E+性能 | 30 | 27 | 0 | 3 | 6.4/10 |
| **总计** | **110** | **89** | **4** | **17** | **6.4/10** |

---

## 二、子代理1 — 前端代码深度审计

### 构建指标

| 指标 | 值 |
|------|-----|
| TypeScript 错误 | 0 |
| ESLint 错误 | 0 |
| 构建时间 | 467ms |
| JS 包大小 | 426 KB (gzip 129 KB) |
| CSS 包大小 | 46 KB (gzip 8.5 KB) |
| Chunk 数量 | 1 (无代码分割) |

### 问题清单

| 严重度 | 编号 | 文件 | 问题 | 修复建议 |
|--------|------|------|------|----------|
| 🔴 严重 | C1 | authStore.ts:129 | Zustand 状态直接突变 (`state.token = token`)，绕过响应式系统 | 使用 `useAuthStore.setState({ token })` |
| 🔴 严重 | C2 | PageTransition.tsx:26 | `children` 在依赖数组中导致每次渲染都触发过渡动画 | 移除 `children` 依赖，仅用 `pathname` |
| 🔴 严重 | C3 | AIAssistantPage.tsx:92-118 | 快速发送消息时 `chatMessages` 闭包过期导致消息丢失 | 使用函数式状态更新 `setChatMessages(prev => ...)` |
| 🟠 高 | H1 | articles.ts:40, videos.ts:32 | 硬编码中文 `'全部'` 做分类判断，i18n 切换后失效 | 使用 ID/key 而非显示文本 |
| 🟠 高 | H2 | articles.ts:27, matches.ts:36, videos.ts:25 | 不安全 `as` 类型断言将 string 强转为联合类型 | 添加运行时验证 |
| 🟠 高 | H3 | comments.ts:58-63 | `parseInt(replyToUserId, 10)` 对 UUID 返回 NaN | 保持字符串类型一致 |
| 🟠 高 | H4 | ForumPage.tsx:167, ArticleDetailPage.tsx:299, AIAssistantPage.tsx:339 | `publishedAt.split('T')[0]` 无 null guard | 使用 `publishedAt?.split('T')[0] ?? ''` |
| 🟠 高 | H5 | AIAssistantPage.tsx:183 | 使用数组 index 作为 chat messages 的 React key | 添加唯一 ID 字段 |
| 🟠 高 | H6 | App.tsx | 所有页面组件 eager import，单 chunk 426KB | 使用 `React.lazy()` 按路由分割 |
| 🟡 中 | M1 | EventsPage.tsx:218, ArticleDetailPage.tsx:417 | MatchCard/CommentItem 缺少 React.memo | 包裹 `React.memo()` |
| 🟡 中 | M2 | ForumPage.tsx:73-82 | 每次渲染都执行 filter 计算 | 使用 `useMemo` |
| 🟡 中 | M3 | FloatingOrbs.tsx:10 | 对模块常量使用不必要的 `useMemo` | 直接赋值 |
| 🟡 中 | M4 | client.ts:41-46 | 拦截器与 `setAuthToken` 重复设置 header | 二选一 |
| 🟡 中 | M5 | AIAssistantPage.tsx:38 | 未使用的 state 变量 | 删除 |
| 🟡 中 | M6 | ArticleDetailPage.tsx:418 | 每个 CommentItem 都订阅 locale store | 从父组件传递 text prop |
| 🟡 中 | M7 | SearchModal.tsx:73 | 100ms setTimeout 做 focus，不可靠 | 使用 `requestAnimationFrame` |
| 🟢 低 | L1-L6 | 多处 | Avatar 空名、内联样式、缺少 aria-label、缺少 ErrorBoundary 等 | 逐项优化 |

**前端代码审计评分: 7.2/10**

---

## 三、子代理2 — 后端全量 API 测试

### 3.1 公开端点 (15/15 ✅)

| # | 端点 | 状态 | 响应时间 | 数据 |
|---|------|------|----------|------|
| 1 | `GET /api/v1/articles` | ✅ 200 | 406ms | 6 articles, pagination 正确 |
| 2 | `GET /api/v1/articles?category=赛事资讯` | ✅ 200 | 1024ms | 2 articles 匹配 |
| 3 | `GET /api/v1/articles?keyword=孙颖莎` | ✅ 200 | 918ms | 1 article 匹配 |
| 4 | `GET /api/v1/articles/1` | ✅ 200 | 229ms | 完整文章+作者+标签 |
| 5 | `GET /api/v1/articles/2` | ✅ 200 | 1043ms | 完整文章 |
| 6 | `GET /api/v1/tournaments` | ✅ 200 | 49ms | 3 tournaments |
| 7 | `GET /api/v1/tournaments/1` | ✅ 200 | 47ms | 单个锦标赛 |
| 8 | `GET /api/v1/matches` | ✅ 200 | 1130ms | 6 matches with scores |
| 9 | `GET /api/v1/matches?status=live` | ✅ 200 | 233ms | 1 live match |
| 10 | `GET /api/v1/matches?status=finished` | ✅ 200 | 684ms | 1 finished match |
| 11 | `GET /api/v1/matches?status=upcoming` | ✅ 200 | 1135ms | 4 upcoming matches |
| 12 | `GET /api/v1/players` | ✅ 200 | 49ms | 8 players by ranking |
| 13 | `GET /api/v1/videos` | ✅ 200 | 376ms | 6 videos |
| 14 | `GET /api/v1/videos?pageSize=3` | ✅ 200 | 1003ms | 3 items, totalPages=2 |
| 15 | `GET /api/v1/search?keyword=王楚钦` | ✅ 200 | 326ms | 3 totalHits |

### 3.2 认证流程 (3/3 ✅)

| # | 端点 | 状态 | 响应时间 |
|---|------|------|----------|
| 16 | `POST /api/v1/auth/register` | ✅ 200 + Token | 364ms |
| 17 | `POST /api/v1/auth/login` | ✅ 200 + Token | 205ms |
| 18 | `GET /api/v1/auth/profile` | ✅ 200 + Profile | 49ms |

### 3.3 认证端点 (7/7 ✅)

| # | 端点 | 状态 | 响应时间 |
|---|------|------|----------|
| 19 | `GET /api/v1/articles/1/comments` | ✅ 200 (7 comments) | 323ms |
| 20 | `POST /api/v1/articles/1/comments` | ✅ 200 (ID=12) | 1848ms |
| 21 | `POST /api/v1/articles/1/comments` (reply) | ✅ 200 (ID=13) | 4184ms |
| 22 | `POST /api/v1/likes/article/2` | ✅ 200 (liked=true) | 232ms |
| 23 | `GET /api/v1/likes/article/2` | ✅ 200 (true) | 48ms |
| 24 | `DELETE /api/v1/likes/article/2` | ✅ 200 (liked=false) | 4049ms |
| 25 | `GET /api/v1/likes/article/2` | ✅ 200 (false) | 1000ms |

### 3.4 权限控制 (3/3 ✅)

| # | 端点 | 预期 | 实际 | 状态 |
|---|------|------|------|------|
| 26 | `GET /api/v1/admin/articles` | 403 | 403 | ✅ |
| 27 | `PUT /api/v1/admin/articles/1` | 403 | 403 | ✅ |
| 28 | `DELETE /api/v1/admin/articles/1` | 403 | 403 | ✅ |

### 3.5 响应格式一致性

**28/28 响应** 全部遵循 `R<T>` 格式: `{ code, message, data, timestamp }` — ✅ 100% 一致

### 3.6 单元测试

**5/5 通过**: listArticles, getTournament, login, unauth comment, auth comment

### 性能发现

| 操作 | 响应时间 | 评估 |
|------|----------|------|
| 简单读取 (players, tournaments) | 47-49ms | ✅ 优秀 |
| 单资源 (article/1, profile) | 49-229ms | ✅ 良好 |
| 分页列表 (articles, videos) | 376-406ms | ⚠️ 可优化 |
| 复杂关联 (matches, search) | 326-1130ms | 🔴 matches 过慢 |
| 写操作 (register, login, like) | 205-364ms | ✅ 良好 |
| 评论写入 | 1848-4184ms | 🔴 严重过慢 |

**后端全量 API 评分: 8.2/10**

---

## 四、子代理3 — 数据库并发测试

### 4.1 数据一致性

| 检查项 | 结果 | 状态 |
|--------|------|------|
| 文章 like_count vs 实际点赞数 | **6/6 不匹配** (如: 存储3202, 实际2) | ❌ |
| 文章 comment_count vs 实际评论数 | **6/6 不匹配** (如: 存储467, 实际11) | ❌ |
| 孤立 article_tag 记录 | 0 | ✅ |
| 重复用户名 | 0 | ✅ |
| 重复邮箱 | 0 | ✅ |
| 时间戳一致性 | 全部正常 | ✅ |
| 负数计数 | 0 | ✅ |
| 比赛比分一致性 | 6 条有效记录 | ✅ |

### 4.2 并发写入测试

| 测试 | 结果 | 状态 |
|------|------|------|
| 5 并发点赞 (article 3) | 1 成功, 4 被唯一约束拦截 | ✅ 安全 |
| 5 并发评论 (article 3) | 5 全部成功, 无重复 | ✅ 安全 |
| 重复点赞幂等性 (article 4) | 3 次调用, 计数仅+1 | ✅ 完美幂等 |
| 取消未点赞 (article 5) | 计数不变, 无负数 | ✅ 安全 |

### 4.3 Schema 验证

| 检查项 | 结果 |
|--------|------|
| 表数量 | 13 张, 全部有数据 |
| 总行数 | 104+ (测试后增加) |
| 索引 | 36 个, 覆盖所有查询路径 |
| 约束 | 38 个 (11 PK + 9 Unique + 18 FK) |
| 唯一约束 | article_like(article_id,user_id), match_score(match_id,set_number), article_tag(article_id,tag_id) |

### 4.4 代码层并发分析

| 文件 | 问题 | 风险 |
|------|------|------|
| ArticleLikeService.java | Check-then-insert (TOCTOU) | 高并发下可能竞争, 但有唯一约束兜底 |
| CommentService.java | 每次插入查询用户信息 | 导致评论写入 2-4s |

**数据库并发测试评分: 7.0/10**

---

## 五、子代理4 — 安全加固验证

### 5.1 已知漏洞验证

| 漏洞 | 上次状态 | 当前状态 | 变化 |
|------|----------|----------|------|
| JWT 密钥硬编码 | ❌ | ❌ 仍存在 | 无变化 |
| 存储型 XSS | ❌ | ❌ 仍存在 | 无变化 |
| CORS 通配符 | ❌ | ✅ 已修复 | 改为具体域名 |
| 无登录限流 | ❌ | ❌ 仍存在 | 无变化 |
| Swagger UI 暴露 | ❌ | ⚠️ 仍存在 | API docs 可访问 |
| 缺少安全响应头 | ❌ | ❌ 仍缺失 | 无变化 |
| Actuator 暴露 | ✅ | ✅ 仍保护 | 维持 |
| SQL 注入防护 | ✅ | ✅ 仍保护 | 维持 |

### 5.2 新增发现

| 编号 | 严重度 | 问题 | 详情 |
|------|--------|------|------|
| S1 | 🔴 严重 | JWT 密钥硬编码 | `pingpang-secret-key-2024-very-secret` 明文在源码中, 无环境变量覆盖 |
| S2 | 🔴 严重 | 存储型 XSS | `<img src=x onerror=alert(1)>` 原样存储并返回, 无 HTML 消毒 |
| S3 | 🔴 严重 | 无登录限流 | 50 次登录尝试 5.4s 完成, 无限流 |
| S4 | 🟠 中高 | 零安全响应头 | CSP, HSTS, X-Content-Type-Options, X-Frame-Options 全部缺失 |
| S5 | 🟠 中危 | Swagger API docs 公开 | `/api-docs` 可访问, 暴露全部 API schema |
| S6 | 🟠 中危 | JWT Claims 不完整 | 缺少 iat, jti, iss, aud; 24h 过期无 refresh token |
| S7 | 🟡 低中 | 数据库凭证明文 | `application-dev.yml` 中 `password: postgres` |
| S8 | 🟡 低中 | CORS 允许所有方法和头 | `addAllowedMethod("*")`, `addAllowedHeader("*")` |
| S9 | 🟡 低危 | CSRF 禁用 | 对无状态 JWT 可接受, 但缺文档说明 |

### 5.3 SQL 注入测试 (6/6 安全)

| Payload | 结果 | 状态 |
|---------|------|------|
| `1 OR 1=1` | 200, 空结果 | ✅ |
| `1' OR '1'='1'` | 200, 空结果 | ✅ |
| `1; DROP TABLE pp_article;--` | 200, 空结果 | ✅ |
| `1 UNION SELECT * FROM pp_user--` | 200, 空结果 | ✅ |
| `admin'--` | 200, 空结果 | ✅ |
| `' OR ''='` | 200, 空结果 | ✅ |

### 5.4 JWT Token 分析

```json
Header:  {"alg":"HS256"}
Payload: {"role":"user","userId":11,"username":"round3_test","exp":1775100942}
```

| 问题 | 严重度 |
|------|--------|
| 无 `iat` (签发时间) | 中 |
| 无 `jti` (Token ID) | 中 |
| 无 `iss` (签发者) | 低 |
| 无 `aud` (受众) | 低 |
| 24h 过期, 无 refresh token | 中 |

**安全验证评分: 3.0/10**

---

## 六、子代理5 — E2E 用户旅程 + 性能

### 6.1 用户旅程

| 旅程 | 步骤 | 结果 | 状态 |
|------|------|------|------|
| A: 新用户注册 | 9 步 (浏览→注册→点赞→评论→搜索) | 全部通过 | ✅ |
| B: 高级用户 | 多文章交互 (3篇×3操作=9次) | 全部通过 | ✅ |
| C: 会话持久化 | Token 跨请求复用 | Token 有效, 但坏 Token 返回 500 非 401 | ⚠️ |

### 6.2 性能基准 (5 次迭代)

| 端点 | 平均 | 最小 | 最大 | 评估 |
|------|------|------|------|------|
| `/articles` | 333ms | 281ms | 440ms | ⚠️ 偏慢 |
| `/articles/1` | 267ms | 249ms | 276ms | ⚠️ 偏慢 |
| `/tournaments` | 74ms | 46ms | 99ms | ✅ 良好 |
| `/matches` | **1136ms** | 1092ms | 1175ms | 🔴 严重 |
| `/players` | 72ms | 47ms | 93ms | ✅ 良好 |
| `/videos` | 380ms | 365ms | 414ms | ⚠️ 偏慢 |
| `/search?keyword=孙颖莎` | 351ms | 320ms | 367ms | ⚠️ 偏慢 |

**目标**: 平均 <200ms, 最大 <500ms — 当前未达标

### 6.3 并发负载测试 (10 用户同时访问首页)

| 指标 | 值 |
|------|-----|
| 成功率 | 100% (10/10) |
| 平均响应 | 1876ms |
| 最小 | 1675ms |
| 最大 | 2002ms |

### 6.4 前端包分析

| 文件 | 大小 | Gzip |
|------|------|------|
| JS bundle | 416 KB | 129 KB |
| CSS bundle | 45 KB | 8.5 KB |
| 总计 | 476 KB | 138 KB |

⚠️ JS 包 416KB 超过推荐的 300KB 初始包大小

### 6.5 类型一致性

| API 客户端 | 有 DTO Mapper | id 映射 | 类型匹配度 |
|-----------|--------------|---------|-----------|
| articles.ts | ✅ | ✅ | 95% |
| matches.ts | ❌ | ❌ | 60% |
| videos.ts | ❌ | ❌ | 65% |
| tournaments.ts | ❌ | ❌ | 70% |
| comments.ts | ❌ | ❌ | 55% |
| likes.ts | N/A | N/A | 90% |

**关键类型不匹配 (18 处)**:
- `MatchScore.sets`: 前端 `{ games: [n,n] }` vs 后端 `{ player1Score, player2Score }`
- `Comment`: 前端嵌套 `author: Author` vs 后端扁平 `userId, username, nickname`
- `Video.duration`: 搜索返回 `number`(秒), 列表返回 `string`("45:23")
- `Tournament`: 前端定义 `prizePool, championId` 但后端不返回

**E2E + 性能评分: 6.4/10**

---

## 七、三轮测试对比

| 维度 | Round 1 | Round 2 | Round 3 | 趋势 |
|------|---------|---------|---------|------|
| 前端质量 | 8.5 | 7.5 | 7.2 | 📉 更深入发现更多问题 |
| 后端API | 4.0 | 4.0 | 8.2 | 📈 清理编译缓存后修复 |
| 数据库 | 7.5 | 7.5 | 7.0 | 📉 发现计数不一致 |
| 安全 | 4.2 | 4.2 | 3.0 | 📈 更深入发现更多漏洞 |
| 联调/E2E | 9.4 | 9.4 | 6.4 | 📉 性能基准+类型不匹配 |
| **综合** | **7.0** | **6.5** | **6.4** | 📉 测试深度增加, 发现更多问题 |

---

## 八、问题汇总 (按优先级)

### 🔴 Critical (5) — 必须立即修复

| # | 模块 | 问题 | 影响 |
|---|------|------|------|
| C1 | 安全 | JWT 密钥硬编码在源码 | 任何人可伪造任意 Token |
| C2 | 安全 | 存储型 XSS 漏洞 | 评论可注入恶意脚本 |
| C3 | 安全 | 无登录速率限制 | 暴力破解密码无防护 |
| C4 | 数据 | 文章 like_count/comment_count 与实际严重不符 | 前端显示虚假数据 |
| C5 | 前端 | Zustand 状态直接突变 | 可能导致响应式失效 |

### 🟠 High (8)

| # | 模块 | 问题 | 影响 |
|---|------|------|------|
| H1 | 性能 | `/matches` 平均 1136ms | N+1 查询, 用户体验差 |
| H2 | 性能 | 评论写入 1.8-4.2s | 每次插入都查询用户信息 |
| H3 | 安全 | 零安全响应头 (CSP/HSTS/X-Frame-Options) | 浏览器侧防御缺失 |
| H4 | 前端 | PageTransition `children` 依赖导致过度渲染 | 不必要的 DOM 更新 |
| H5 | 前端 | AI 聊天闭包过期导致消息丢失 | 快速发送消息时丢消息 |
| H6 | 前端 | 仅 1/6 API 客户端有 DTO mapper | 类型不一致风险高 |
| H7 | 后端 | 坏 Token 返回 500 非 401 | 前端无法正确处理过期 |
| H8 | 前端 | 无路由级代码分割, 416KB 单 chunk | 首屏加载慢 |

### 🟡 Medium (10)

| # | 模块 | 问题 |
|---|------|------|
| M1 | 安全 | Swagger API docs 公开暴露 |
| M2 | 安全 | JWT Claims 不完整 (缺 iat/jti/iss) |
| M3 | 安全 | CORS 允许所有方法和头 |
| M4 | 安全 | 数据库凭证明文在配置文件 |
| M5 | 前端 | `publishedAt.split()` 无 null guard |
| M6 | 前端 | 硬编码中文字符串 `'全部'` |
| M7 | 前端 | 使用 index 作为 React key |
| M8 | 数据库 | TOCTOU race condition in like logic |
| M9 | 后端 | 并发点赞失败返回 500 非友好提示 |
| M10 | 前端 | 缺少 Error Boundary |

### 🟢 Low (12)

| # | 模块 | 问题 |
|---|------|------|
| L1 | 安全 | CSRF 禁用 (可接受, 缺文档) |
| L2 | 安全 | JWT 24h 过期过长 |
| L3 | 安全 | MyBatis SQL 日志输出 |
| L4 | 前端 | Avatar 空名显示 |
| L5 | 前端 | 内联样式对象 |
| L6 | 前端 | 缺少 aria-label |
| L7 | 前端 | 不必要的 useMemo |
| L8 | 前端 | 未使用的 state 变量 |
| L9 | 前端 | setTimeout focus 不可靠 |
| L10 | 前端 | 缺少评论分页 |
| L11 | 前端 | 评论提交无 loading 状态 |
| L12 | 前端 | 缺少重试逻辑 |

---

## 九、各维度评分汇总

| 维度 | Round 3 评分 | 说明 |
|------|-------------|------|
| 前端构建质量 | 10/10 | 0 TS errors, 0 lint warnings |
| 前端代码质量 | 7.2/10 | 闭包问题, 状态突变, 缺少代码分割 |
| 后端 API 功能 | 8.2/10 | 28/28 端点通过, 格式 100% 一致 |
| 后端性能 | 5/10 | matches 1136ms, 评论写入 4s |
| 数据库完整性 | 7.0/10 | Schema 优秀, 但计数严重不一致 |
| 安全防护 | 3.0/10 | JWT密钥/XSS/限流/安全头全部缺失 |
| E2E 用户旅程 | 9/10 | 3 条旅程全部通过 |
| 类型一致性 | 4/10 | 18 处不匹配, 仅 1/6 有 mapper |
| **综合评分** | **6.4/10** | |

---

## 十、结论

### ✅ 核心优势
1. **API 功能完整** — 28 个端点 100% 通过, 响应格式统一
2. **SQL 注入防护到位** — MyBatis-Plus 参数化查询有效
3. **数据库 Schema 设计优秀** — 36 索引 + 38 约束, FK 完整
4. **并发安全有保障** — 唯一约束防止重复, 点赞幂等
5. **用户旅程畅通** — 注册→浏览→交互→搜索全流程可用
6. **单元测试通过** — 5/5 控制器合约测试通过

### ⚠️ 关键风险
1. **安全基础薄弱** — JWT 密钥硬编码 + XSS + 无限流 = 生产环境不可用
2. **性能瓶颈明显** — matches 端点 1.1s, 评论写入 4s, 并发 10 用户 1.9s
3. **数据不一致** — 文章计数与实际相差 1000x, 前端显示虚假数据
4. **类型系统断裂** — 仅 1/6 API 客户端有 DTO mapper, 18 处类型不匹配
5. **前端包过大** — 416KB 单 chunk, 无代码分割

### 📋 修复路线图

**Phase 1 — 安全加固 (1-2 天)**
1. JWT 密钥迁移到环境变量
2. 添加 HTML 消毒 (Jsoup/OWASP Sanitizer)
3. 添加登录限流 (Bucket4j)
4. 添加安全响应头 (Spring Security headers)

**Phase 2 — 性能优化 (2-3 天)**
5. 修复 matches N+1 查询 (批量加载 tournament/player)
6. 优化评论写入 (缓存用户信息)
7. 前端路由级代码分割 (React.lazy)
8. 修复坏 Token 返回 500 问题

**Phase 3 — 数据一致性 (1 天)**
9. 重新计算文章 like_count/comment_count
10. 添加 DTO mapper 给 matches/videos/tournaments/comments

**Phase 4 — 代码质量 (2-3 天)**
11. 修复 Zustand 状态突变
12. 修复 PageTransition 依赖
13. 修复 AI 聊天闭包
14. 添加 null guards, React.memo, ErrorBoundary
