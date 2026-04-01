# 乒乓球论坛项目 - Bug报告

**报告日期**: 2026年4月1日  
**测试类型**: 多代理并行功能测试  
**测试范围**: 前端、后端、数据库、配置文件

---

## 📊 问题汇总

| 严重程度 | 数量 | 状态 |
|---------|------|------|
| 🔴 HIGH | 6 | 待修复 |
| 🟡 MEDIUM | 12 | 建议修复 |
| 🟢 LOW | 8 | 优化建议 |
| **总计** | **26** | - |

---

## 🔴 严重问题 (HIGH)

### 1. 数据库索引定义顺序错误
- **文件**: `backend/src/main/resources/db/schema.sql:163`
- **问题**: `idx_match_score_match_set` 索引在 `pp_match_score` 表创建之前定义
- **修复**: 将索引移到表创建语句之后
```sql
-- 原顺序（错误）
CREATE INDEX IF NOT EXISTS idx_match_score_match_set ON pp_match_score(match_id, set_number);  -- 第163行
CREATE TABLE IF NOT EXISTS pp_match_score (...);  -- 第165行

-- 修复后
CREATE TABLE IF NOT EXISTS pp_match_score (...);
CREATE INDEX IF NOT EXISTS idx_match_score_match_set ON pp_match_score(match_id, set_number);
```

### 2. 数据库密码明文存储
- **文件**: `backend/src/main/resources/application-dev.yml:5`
- **问题**: 数据库密码明文硬编码 `password: postgres`
- **修复**:
```yaml
spring:
  datasource:
    password: ${DB_PASSWORD:postgres}
```

### 3. 缺少生产环境配置文件
- **文件**: `backend/src/main/resources/`
- **问题**: 缺少 `application-prod.yml`
- **修复**: 创建生产环境配置文件

### 4. 字符编码问题（AI提供商名称乱码）
- **文件**: `frontend/src/store/aiConfigStore.ts:17,24,31`
- **问题**: 中文显示为乱码
  - `鏅鸿氨AI` → `智谱AI`
  - `鐧惧害鏂囧績` → `百度文心`
  - `閫氫箟鍗冮棶` → `通义千问`
- **修复**: 已在本次测试中修复

### 5. JWT过期时间不一致
- **文件**: 
  - `application.yml:35` (7200000ms = 2小时)
  - `JwtConfig.java:26` (86400000ms = 24小时，默认值)
- **问题**: 配置与代码默认值不一致
- **修复**: 已在本次测试中修复

### 6. UserPrincipal缺少getId()方法
- **文件**: `backend/src/main/java/com/pingpang/common/config/UserPrincipal.java`
- **问题**: 有`getUserId()`但代码中调用了`getId()`
- **修复**: 已在本次测试中修复

---

## 🟡 中等问题 (MEDIUM)

### 7. 外键约束缺少ON DELETE策略
- **文件**: `backend/src/main/resources/db/schema.sql`
- **位置**: 第54, 83-84, 191, 199行
- **问题**: 外键未指定级联删除行为
- **修复建议**:
```sql
category_id SMALLINT REFERENCES pp_category(id) ON DELETE SET NULL,
match_id BIGINT REFERENCES pp_match(id) ON DELETE CASCADE,
```

### 8. 缺少Redis缓存配置
- **文件**: `backend/src/main/resources/`
- **问题**: 没有Redis配置文件，但项目规划需要缓存
- **修复建议**: 添加Redis依赖和配置

### 9. 缺少MinIO配置文件
- **文件**: `backend/src/main/resources/`
- **问题**: pom.xml有MinIO依赖但无配置
- **修复建议**:
```yaml
minio:
  endpoint: ${MINIO_ENDPOINT:http://localhost:9000}
  access-key: ${MINIO_ACCESS_KEY:minioadmin}
  secret-key: ${MINIO_SECRET_KEY:minioadmin}
  bucket-name: ${MINIO_BUCKET:pingpang}
```

### 10. 缺少连接池健康检查
- **文件**: `backend/src/main/resources/application-dev.yml`
- **问题**: HikariCP缺少健康检查配置
- **修复建议**:
```yaml
spring:
  datasource:
    hikari:
      connection-test-query: SELECT 1
      validation-timeout: 5000
```

### 11. BizException缺少getCode()方法
- **文件**: `backend/src/main/java/com/pingpang/common/exception/BizException.java`
- **问题**: 虽然有@Getter但代码直接调用getCode()
- **修复**: 已在本次测试中修复

### 12. SearchModal定时器类型问题
- **文件**: `frontend/src/components/search/SearchModal.tsx:66`
- **问题**: `useRef<ReturnType<typeof setTimeout>>` 类型不兼容
- **修复建议**:
```typescript
const debounceRef = useRef<number | null>(null)
```

### 13. Avatar组件不支持图片URL
- **文件**: `frontend/src/components/ui/Avatar.tsx`
- **问题**: 只接受name生成首字母，不支持图片URL
- **修复建议**: 添加avatar属性支持图片显示

### 14. PlayerController直接依赖Mapper
- **文件**: `backend/src/main/java/com/pingpang/event/controller/PlayerController.java:19`
- **问题**: 直接注入PlayerMapper而非PlayerService
- **修复建议**: 创建PlayerService并通过Service访问

### 15. 缺少API限流配置
- **文件**: `backend/src/main/java/com/pingpang/`
- **问题**: 没有全局API限流机制
- **修复建议**: 添加Bucket4j或RateLimiter

### 16. 缺少Swagger注解
- **文件**: `backend/src/main/java/com/pingpang/**/controller/*.java`
- **问题**: Controller缺少@Operation等Swagger注解
- **修复建议**: 添加API文档注解

---

## 🟢 轻微问题 (LOW)

### 17. 未使用的导入
- **文件**: `frontend/src/pages/ai-assistant/AIAssistantPage.tsx`
- **问题**: 部分导入未使用
- **修复建议**: 清理未使用的import

### 18. AiSettingsPanel关闭按钮不一致
- **文件**: `frontend/src/components/ai/AiSettingsPanel.tsx:65-76`
- **问题**: 使用内联SVG而非lucide-react的X图标
- **修复建议**: 统一使用`import { X } from 'lucide-react'`

### 19. 缺少表和字段注释
- **文件**: `backend/src/main/resources/db/schema.sql`
- **问题**: 所有表和字段缺少COMMENT
- **修复建议**:
```sql
COMMENT ON TABLE pp_user IS '用户表';
COMMENT ON COLUMN pp_user.status IS '状态: 0-禁用, 1-正常';
```

### 20. 索引命名不一致
- **文件**: `backend/src/main/resources/db/schema.sql`
- **问题**: 部分索引用`uk_`前缀，部分用`idx_`
- **修复建议**: 统一使用`idx_`前缀

### 21. 配置文件注释不足
- **文件**: `backend/src/main/resources/application*.yml`
- **问题**: 配置项缺少注释说明
- **修复建议**: 添加配置项注释

### 22. SpaceBackground SSR检查位置
- **文件**: `frontend/src/components/ui/SpaceBackground.tsx:5-6`
- **问题**: SSR检查在模块顶部可能导致hydration不匹配
- **修复建议**: 移到useEffect内部

### 23. 缺少邮件服务配置
- **文件**: `backend/src/main/resources/`
- **问题**: 可能需要邮件功能但无配置
- **修复建议**: 添加邮件配置

### 24. 连接池大小可能不足
- **文件**: `backend/src/main/resources/application-dev.yml`
- **问题**: maximum-pool-size: 20可能不够
- **修复建议**: 根据负载调整

---

## ✅ 已修复问题

| 问题 | 文件 | 修复时间 |
|------|------|----------|
| 字符编码问题 | `aiConfigStore.ts` | 2026-04-01 |
| UserPrincipal.getId() | `UserPrincipal.java` | 2026-04-01 |
| BizException.getCode() | `BizException.java` | 2026-04-01 |
| JWT过期时间 | `application.yml` | 2026-04-01 |

---

## 🔧 修复优先级建议

### P0 - 立即修复（阻塞性问题）
1. ✅ ~~UserPrincipal.getId()方法~~
2. ✅ ~~BizException.getCode()方法~~
3. ✅ ~~JWT过期时间~~
4. ✅ ~~字符编码问题~~
5. ⬜ 数据库索引定义顺序
6. ⬜ 数据库密码明文存储

### P1 - 本周修复（功能完整）
7. ⬜ 外键ON DELETE策略
8. ⬜ 缺少生产环境配置
9. ⬜ 创建PlayerService
10. ⬜ Avatar组件图片支持

### P2 - 两周内修复（生产就绪）
11. ⬜ Redis缓存配置
12. ⬜ MinIO配置
13. ⬜ API限流
14. ⬜ Swagger注解
15. ⬜ 连接池健康检查

---

## 📋 修复状态跟踪

- [x] 修复Java编译错误
- [x] 修复JWT配置
- [x] 修复字符编码
- [ ] 修复数据库索引顺序
- [ ] 修复数据库密码明文
- [ ] 添加生产环境配置
- [ ] 添加Redis配置
- [ ] 添加MinIO配置
- [ ] 统一PlayerController架构
- [ ] 完善Swagger文档

---

**报告生成时间**: 2026-04-01  
**测试执行**: 多代理并行测试系统
