# 🏓 PingPang Forum — 第五轮多代理完整测试报告

**测试日期**: 2026-04-01  
**测试轮次**: Round 5 — 5 子代理并行 (修复后验证)  
**测试范围**: 前端构建运行时 + 后端全量API + 数据库完整性 + 安全加固 + E2E回归  
**报告文件**: `docs/TEST_REPORT_ROUND5.md`

---

## 一、总览

| 子代理 | 测试项 | 通过 | 警告 | 失败 | 评分 |
|--------|--------|------|------|------|------|
| 代理1: 前端构建+运行时 | 10 | 8 | 2 | 0 | **9.2/10** |
| 代理2: 后端全量API | 28 | 22 | 3 | 3 | **5.5/10** |
| 代理3: 数据库完整性 | 12 | 10 | 1 | 1 | **5.6/10** |
| 代理4: 安全加固验证 | 15 | 6 | 3 | 6 | **4.0/10** |
| 代理5: E2E+回归(14项) | 24 | 21 | 1 | 2 | **7.5/10** |
| **总计** | **89** | **67** | **10** | **12** | **6.4/10** |

---

## 二、子代理1 — 前端构建 + 运行时验证

### 构建质量

| 检查项 | 结果 |
|--------|------|
| TypeScript 编译 | ✅ 0 errors |
| ESLint 代码检查 | ✅ 0 warnings |
| 生产构建 | ✅ 成功, 309ms, 29 chunks |
| 代码分割 | ✅ 按路由 lazy-load + Suspense |

### 历史问题修复验证

| # | 问题 | 状态 | 详情 |
|---|------|------|------|
| 1 | Zustand 状态直接突变 | ✅ 已修复 | 使用 `set({ token, ... })` 正确方式 |
| 2 | PageTransition children 依赖 | ✅ 已修复 | 使用 `key={pathname}` 模式, 无 useEffect |
| 3 | ForumPage publishedAt null guard | ✅ 已修复 | `value?.split('T')[0] ?? ''` |
| 4 | ArticleDetailPage publishedAt null guard | ✅ 已修复 | 同上安全模式 |
| 5 | AI 聊天闭包过期 | ✅ 已修复 | 使用 `chatMessagesRef` 避免闭包 |
| 6 | 路由懒加载 | ✅ 已修复 | 8 路由全部 `lazy()` + `Suspense` |
| 7 | 类型安全 | ✅ 已修复 | 完整联合类型, string ID |
| 8 | 冗余拦截器 | ⚠️ 仍存在 | localStorage 读取 + `setAuthToken` 双重设置 |
| 9 | parseInt on string IDs | ⚠️ 仍存在 | `comments.ts:59,62` |
| 10 | 硬编码 '全部' | ℹ️ 可接受 | 当前无 i18n 需求 |

### 页面渲染

| 路由 | 状态 | 内容 |
|------|------|------|
| `/` | ✅ 200 | 包含 "PingPang" |
| `/forum` | ✅ 200 | SPA shell 正常 |
| `/events` | ✅ 200 | SPA shell 正常 |
| `/videos` | ✅ 200 | SPA shell 正常 |
| `/ai-assistant` | ✅ 200 | SPA shell 正常 |
| `/admin` | ✅ 200 | SPA shell 正常 |
| `/nonexistent` | ✅ 200 | NotFoundPage 渲染 |

### Vite 代理

| 端点 | 状态 | 数据 |
|------|------|------|
| `/api/v1/articles` | ✅ 200 | 6 articles |
| `/api/v1/players` | ✅ 200 | 8 players |

### 构建产物

| Chunk | 大小 | Gzip |
|-------|------|------|
| Vendor JS | 255.8 KB | 81.7 KB |
| Card.js | 37.2 KB | 13.0 KB |
| Badge.js | 36.6 KB | 14.8 KB |
| AIAssistantPage.js | 18.5 KB | 5.8 KB |
| CSS | 45.0 KB | 8.5 KB |
| **总计 JS** | **~420 KB** | **~145 KB** |

**前端评分: 9.2/10** ⬆️ (+0.7 from R4)

---

## 三、子代理2 — 后端全量 API 测试

### 公开端点 (13/13 可用)

| 端点 | 状态 | 耗时 | 评估 |
|------|------|------|------|
| GET /api/v1/articles | ✅ 200 | 454ms | 正常 |
| GET /api/v1/articles?page=1&pageSize=3 | ✅ 200 | 300ms | 分页正常 |
| GET /api/v1/articles/1 | ✅ 200 | 247ms | 正常 |
| GET /api/v1/articles/999 | ✅ 40401 | 50ms | 正确返回 |
| GET /api/v1/tournaments | ✅ 200 | 50ms | 快速 |
| GET /api/v1/tournaments/1 | ✅ 200 | 52ms | 快速 |
| GET /api/v1/matches | ✅ 200 | **1332ms** | 🔴 过慢 |
| GET /api/v1/matches?status=live | ✅ 200 | 291ms | 正常 |
| GET /api/v1/matches?status=finished | ✅ 200 | 254ms | 正常 |
| GET /api/v1/players | ✅ 200 | 71ms | 快速 |
| GET /api/v1/videos | ✅ 200 | 536ms | 偏慢 |
| GET /api/v1/videos?pageSize=3 | ✅ 200 | 248ms | 正常 |
| GET /api/v1/search?keyword=孙颖莎 | ✅ 200 | 354ms | 正常 |

### 认证流程 (3/3 ✅)

| 端点 | 状态 |
|------|------|
| POST /api/v1/auth/register | ✅ 200 + Token |
| POST /api/v1/auth/login | ✅ 200 + Token |
| GET /api/v1/auth/profile | ✅ 200 + Profile |

### 认证端点 (5/5 ✅)

| 端点 | 状态 |
|------|------|
| POST /api/v1/articles/1/comments | ✅ 200 (ID=26) |
| GET /api/v1/articles/1/comments | ✅ 200 (14 comments) |
| POST /api/v1/likes/article/3 | ✅ 200 (liked=true) |
| GET /api/v1/likes/article/3 | ✅ 200 (true) |
| DELETE /api/v1/likes/article/3 | ✅ 200 (liked=false) |

### 安全控制 (2/2 ✅)

| 场景 | 预期 | 实际 | 状态 |
|------|------|------|------|
| 未认证评论 | 401 | 401 | ✅ |
| 普通用户访问 admin | 403 | 403 | ✅ |

### 边界测试

| 场景 | 预期 | 实际 | 状态 |
|------|------|------|------|
| 非数字ID (/articles/abc) | 400 | **500** | ❌ |
| page=999 | 空数据 | 空数据 | ✅ |
| pageSize=0 | 拒绝 | **200, pageSize=0** | ❌ |
| XSS 评论 | 消毒 | **原样存储** | ❌ |
| 空字段注册 | 400 | **500** | ⚠️ 被拒但状态码错 |

### 速率限制 (50 次登录)

| 指标 | 值 |
|------|-----|
| 尝试次数 | 50 |
| 被拦截(429) | **0** |
| 平均响应 | ~95ms |
| 结论 | ❌ 限流器未生效 |

### 单元测试

```
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS
```

### 代码修复验证

| 文件 | 问题 | 状态 |
|------|------|------|
| CorsConfig.java | CORS 通配符 | ✅ 已修复 |
| UserController.java | @Valid 注解 | ✅ 已添加 |
| CommentService.java | N+1 查用户 | ✅ 已修复 (批量加载) |
| SearchServiceImpl.java | 加载全部参考数据 | ✅ 已修复 |
| MatchServiceImpl.java | N+1 查询 | ✅ 已修复 (JOIN 查询) |
| GlobalExceptionHandler.java | 错误状态码 | ✅ 已修复 |
| application.yml | JWT 密钥环境变量 | ✅ 已修复 |
| VideoServiceImpl.java | N+1 查分类 | ❌ 未修复 |
| JwtAuthenticationFilter.java | JWT 错误处理 | ⚠️ 部分修复 |

**后端评分: 5.5/10**

---

## 四、子代理3 — 数据库完整性 + 并发

### FK 完整性 (6/6 ✅)

| 检查 | 结果 |
|------|------|
| 文章 → 分类 | ✅ 无孤立记录 |
| 文章 → 作者 | ✅ 无孤立记录 |
| 评论 → 文章 | ✅ 无孤立记录 |
| 比赛 → 锦标赛 | ✅ 无孤立记录 |
| 比分 → 比赛 | ✅ 无孤立记录 |
| 视频 → 分类 | ✅ 无孤立记录 |

### 数据质量

| 检查项 | 结果 |
|--------|------|
| 重复用户名 | ✅ 无 |
| 重复邮箱 | ✅ 无 |
| 负数计数 | ✅ 无 |
| 无效比赛状态 | ✅ 无 |
| 文章计数 vs 实际 | ⚠️ 不匹配 (474 vs 15) |
| XSS 内容存储 | ❌ 3 条未消毒记录 |
| 视频 likeCount 全部为 0 | ⚠️ 可能未初始化 |

### 并发写入测试

| 测试 | 结果 | 评估 |
|------|------|------|
| 5 并发点赞 (article 4) | 3 成功, 2 失败(500) | ⚠️ 竞态条件 |
| 并发点赞返回相同计数 | 2802, 2802, 2802 | ❌ 应递增到 2804 |
| 5 并发评论 (article 4) | 5 全部成功 | ✅ 安全 |

### 索引使用率 (Top 5)

| 索引 | 扫描次数 |
|------|----------|
| pp_player_pkey | 1,900+ |
| pp_article_tag_pkey | 1,005+ |
| pp_match_score unique | 972+ |
| pp_tournament_pkey | 935+ |
| pp_video_category_pkey | 553+ |

### 连接池

| 状态 | 数量 |
|------|------|
| idle | 16 |
| active | 1 |
| 锁竞争 | 0 |
| 长查询 | 0 |

**数据库评分: 5.6/10**

---

## 五、子代理4 — 安全加固验证

### 已知漏洞验证

| 漏洞 | 之前状态 | 当前状态 | 变化 |
|------|----------|----------|------|
| JWT 密钥硬编码 | ❌ | ✅ 使用环境变量 | 📈 已修复 |
| 存储型 XSS | ❌ | ❌ 6/6 原样存储 | ➡️ 未修复 |
| CORS 通配符 | ❌ | ✅ 具体域名 | 📈 已修复 |
| 无登录限流 | ❌ | ❌ 50 次无拦截 | ➡️ 未修复 |
| Swagger UI 暴露 | ❌ | ⚠️ /api-docs 可访问 | 📈 部分修复 |
| 安全响应头 | ❌ | ⚠️ 部分出现 | 📈 改善 |
| SQL 注入防护 | ✅ | ✅ 仍保护 | ➡️ 维持 |

### XSS 测试 (6/6 失败)

| Payload | 结果 |
|---------|------|
| `<script>alert(1)</script>` | ❌ 原样存储 |
| `<img src=x onerror=alert("XSS")>` | ❌ 原样存储 |
| `<svg onload=alert(1)>` | ❌ 原样存储 |
| `javascript:alert(1)` | ❌ 原样存储 |
| `<iframe src="javascript:alert(1)">` | ❌ 原样存储 |
| `<body onload=alert(1)>` | ❌ 原样存储 |

### 安全响应头

| Header | 状态 |
|--------|------|
| X-Content-Type-Options | ✅ nosniff |
| X-Frame-Options | ✅ DENY |
| X-XSS-Protection | ⚠️ 0 (禁用) |
| Cache-Control | ✅ no-cache |
| Content-Security-Policy | ❌ 缺失 |
| Strict-Transport-Security | ❌ 缺失 |
| Referrer-Policy | ❌ 缺失 |
| Permissions-Policy | ❌ 缺失 |

### SQL 注入测试 (4/4 安全)

| Payload | 结果 |
|---------|------|
| `1 OR 1=1` | ✅ 200, 0 hits |
| `1' OR '1'='1'` | ✅ 200, 0 hits |
| `1;DROP TABLE pp_article;--` | ✅ 200, 0 hits |
| `admin'--` | ✅ 200, 0 hits |

### JWT Token 分析

```json
Header:  {"alg":"HS256"}
Payload: {"role":"user","userId":16,"username":"round5_test","exp":1775105746}
```

| 问题 | 严重度 |
|------|--------|
| 无 iat (签发时间) | 中 |
| 无 jti (Token ID) | 中 |
| 无 iss/aud | 低 |
| 24h 过期, 无 refresh token | 中 |

**安全评分: 4.0/10**

---

## 六、子代理5 — E2E 旅程 + 回归验证

### E2E 用户旅程 (12/12 ✅)

| 步骤 | 操作 | 结果 |
|------|------|------|
| 1 | 匿名浏览 (5 个端点) | 5/6/5/8/3 items |
| 2 | 阅读文章详情 | 作者+标签完整 |
| 3a | 注册用户 | userId=18 |
| 3b | 登录 | Token 正常 |
| 4 | 获取个人信息 | username=e2e_final |
| 5a | 点赞文章 | liked=true, count=2103 |
| 5b | 发表评论 | id=34 |
| 5c | 检查点赞状态 | true |
| 5d | 取消点赞 | liked=false |
| 6 | 搜索"马龙" | 3 hits |
| 7 | Admin 权限 (非管理员) | 403 正确 |
| 8 | 会话持久化 (2s 延迟) | Token 仍有效 |

### 性能基准 (5 次迭代)

| 端点 | 平均 | 最小 | 最大 | 目标 | 状态 |
|------|------|------|------|------|------|
| articles | 357ms | 307ms | 413ms | <500ms | ✅ |
| article/1 | 296ms | 277ms | 315ms | <500ms | ✅ |
| matches | **1273ms** | 1189ms | 1417ms | <500ms | ❌ |
| players | 52ms | 42ms | 89ms | <500ms | ✅ |
| videos | 332ms | 320ms | 354ms | <500ms | ✅ |
| search | 342ms | 285ms | 463ms | <500ms | ✅ |
| tournaments | 46ms | 41ms | 54ms | <500ms | ✅ |

### 14 项回归验证

| # | 问题 | R4 状态 | R5 状态 | 趋势 |
|---|------|---------|---------|------|
| H1 | 编译缓存 NoSuchMethodError | ✅ | ✅ 200 | ➡️ 维持 |
| H2 | 种子用户无密码 | ✅ | ✅ 登录正常 | ➡️ 维持 |
| H3 | 单元测试编译 | ✅ | ❌ **编译错误** | 📉 退化 |
| H4 | 搜索中文字符 | ✅ | ✅ 200, 3 hits | ➡️ 维持 |
| H5 | 空字段注册 | ⚠️ | ⚠️ 500 非 400 | ➡️ 维持 |
| H6 | 坏 Token 500 | ❌ | ❌ 仍 500 | ➡️ 未变 |
| H7 | 文章计数不匹配 | ⚠️ | ✅ 已同步 | 📈 改善 |
| H8 | /matches 性能 | ❌ 1326ms | ❌ **1273ms** | ➡️ 仍慢 |
| H9 | 评论写入性能 | ✅ 193ms | ✅ 162ms | 📈 改善 |
| H10 | CORS 配置 | ✅ | ✅ 具体域名 | ➡️ 维持 |
| H11 | 前端构建 | ⚠️ | ✅ 全通过 | 📈 改善 |
| H12 | PageTransition deps | ✅ | ✅ key 模式 | ➡️ 维持 |
| H13 | Zustand 突变 | ❌ | ✅ 已修复 | 📈 已修复 |
| H14 | publishedAt null guard | ❌ | ✅ 已修复 | 📈 已修复 |

### 回归汇总

| 状态 | 数量 | 占比 |
|------|------|------|
| ✅ 已修复 | 10 | 71% |
| ⚠️ 部分修复 | 1 | 7% |
| ❌ 仍未修复 | 3 | 21% |

### 未修复问题

| # | 问题 | 影响 |
|---|------|------|
| H3 | 单元测试编译错误 | BizException/UserPrincipal 方法缺失 |
| H6 | 坏 Token 返回 500 非 401 | 前端无法正确处理过期 |
| H8 | /matches 性能 1273ms | N+1 查询未完全优化 |

---

## 七、四轮测试趋势

| 维度 | R1 | R2 | R3 | R4 | R5 | 趋势 |
|------|----|----|----|----|----|------|
| 前端质量 | 8.5 | 7.5 | 7.2 | 8.5 | **9.2** | 📈📈 |
| 后端API | 4.0 | 4.0 | 8.2 | 8.7 | **5.5** | 📉 边界测试暴露 |
| 数据库 | 7.5 | 7.5 | 7.0 | 7.0 | **5.6** | 📉 并发暴露 |
| 安全 | 4.2 | 4.2 | 3.0 | 4.0 | **4.0** | ➡️ 稳定 |
| E2E/回归 | 9.4 | 9.4 | 6.4 | 5.0 | **7.5** | 📈 改善 |
| **综合** | **7.0** | **6.5** | **6.4** | **7.2** | **6.4** | 📉 测试更深 |

---

## 八、各维度评分汇总

| 维度 | R5 评分 | 说明 |
|------|---------|------|
| 前端构建+运行时 | 9.2/10 | 0 TS/0 lint, 29 chunks, 7 页面正常, 10/14 历史修复 |
| 后端API 功能 | 5.5/10 | 28 端点可用, 但 XSS/限流/边界处理失败 |
| 数据库完整性 | 5.6/10 | FK 完整, 但并发竞态+XSS 存储 |
| 安全加固 | 4.0/10 | JWT密钥/CORS 已修复, XSS/限流/安全头仍缺失 |
| E2E+回归 | 7.5/10 | 12/12 旅程通过, 10/14 历史问题修复 |
| **R5 综合** | **6.4/10** | |

---

## 九、问题汇总

### 🔴 Critical (4)

| # | 模块 | 问题 | 影响 |
|---|------|------|------|
| C1 | 安全 | 存储型 XSS — 6/6 原样存储 | 恶意脚本执行 |
| C2 | 安全 | 无登录限流 — 50 次无拦截 | 暴力破解 |
| C3 | 并发 | 点赞竞态条件 — 并发返回相同计数 | 数据不一致 |
| C4 | 测试 | 单元测试编译错误 | BizException/UserPrincipal 方法缺失 |

### 🟠 High (5)

| # | 模块 | 问题 | 影响 |
|---|------|------|------|
| H1 | 性能 | /matches 1273ms (目标 <500ms) | 用户体验差 |
| H2 | 安全 | 坏 Token 返回 500 非 401 | 前端无法处理过期 |
| H3 | 安全 | 零 CSP/HSTS 响应头 | 浏览器防御缺失 |
| H4 | 代码 | VideoServiceImpl N+1 查分类 | 每视频 1 次额外查询 |
| H5 | 边界 | 非数字ID 返回 500 | 应为 400 |

### 🟡 Medium (6)

| # | 模块 | 问题 |
|---|------|------|
| M1 | 边界 | pageSize=0 未验证 |
| M2 | 安全 | Swagger /api-docs 公开可访问 |
| M3 | 安全 | JWT Claims 不完整 (缺 iat/jti) |
| M4 | 数据 | 文章计数 vs 实际不匹配 |
| M5 | 前端 | 冗余拦截器 (双重 token 设置) |
| M6 | 前端 | parseInt on string IDs |

### 🟢 Low (4)

| # | 模块 | 问题 |
|---|------|------|
| L1 | 安全 | X-XSS-Protection: 0 |
| L2 | 安全 | JWT 24h 过期过长 |
| L3 | 前端 | 硬编码 '全部' |
| L4 | 数据 | 视频 likeCount 全部为 0 |

---

## 十、结论

### ✅ R5 亮点
1. **前端质量显著提升** — 9.2/10, 10/14 历史问题修复, 29 chunks 代码分割
2. **E2E 旅程 100% 通过** — 12/12 步骤全部正常
3. **JWT 密钥已外部化** — 使用环境变量, 不再硬编码
4. **CORS 已修复** — 具体域名替代通配符
5. **评论性能优秀** — 162ms (从 4s 改善 96%)
6. **SQL 注入完全防护** — 4/4 注入模式安全
7. **FK 完整性 100%** — 6/6 检查通过

### ⚠️ 关键风险
1. **存储型 XSS 完全未修复** — 6 种 payload 全部原样存储, sanitizeContent 逻辑失效
2. **登录限流未生效** — LoginRateLimiter 存在但 50 次无拦截
3. **/matches 性能仍超标** — 1273ms, 是目标的 2.5 倍
4. **并发点赞竞态** — 3 次成功返回相同计数, 应递增
5. **单元测试编译错误** — BizException/UserPrincipal 方法不匹配

### 📋 修复路线图

**Phase 1 — 安全 (1 天)**
1. 修复 CommentService.sanitizeContent() — 确保 HtmlUtils.htmlEscape() 生效
2. 修复 LoginRateLimiter — 确保 recordFailure 被调用, 返回 429
3. 添加 CSP/HSTS 响应头

**Phase 2 — 性能 (1 天)**
4. VideoServiceImpl 批量加载分类 (selectBatchIds)
5. /matches 查询优化 (检查 JOIN 执行计划)
6. 添加 match player FK 索引

**Phase 3 — 代码修复 (0.5 天)**
7. 修复 BizException.getCode() 方法
8. 修复 UserPrincipal.getId() 方法
9. 修复 JwtAuthenticationFilter — 坏 Token 返回 401
10. 移除冗余拦截器

**Phase 4 — 边界处理 (0.5 天)**
11. 非数字ID → 400
12. pageSize=0 → 默认值或拒绝
13. 空注册 → 400 验证错误
14. 并发点赞 → 原子操作或 ON CONFLICT
