# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**PingPang Forum** — 中国乒乓球社区论坛平台，面向乒乓球爱好者（偏女性用户群体），融合赛事信息、比分记录、视频分享与AI辅助内容创作。

**当前阶段**: Phase 5b — 后端项目初始化完成，基础 API 已实现，前后端已联通。

## Design Reference

- **风格**: WTT官网风格（worldtabletennis.com）— 深色主题 + 红/粉点缀
- **受众**: 偏女性化审美，柔和高雅，现代体育媒体风格
- **详细需求**: `docs/REQUIREMENTS.md`（完整功能需求、色彩体系、UI规范）

### Color System
| 用途 | 色值 |
|------|------|
| 主背景 | `#0A0A0F` |
| 卡片背景 | `#1A1A2E` |
| 主强调色 | `#E91E63` (玫红) |
| 次强调色 | `#FF6B9D` (粉色) |
| 文字主色 | `#F5F5F5` |
| 文字次色 | `#9CA3AF` |
| 直播标识 | `#EF4444` |

## Project Structure

```
pingpang-project/
├── frontend/                        # React 19 + TypeScript + Vite 6
│   ├── src/
│   │   ├── api/                     # API 客户端 (articles, matches, videos)
│   │   ├── components/
│   │   │   ├── layout/              # Layout, Header, Footer
│   │   │   └── ui/                  # Avatar, Badge, Button, Card, etc.
│   │   ├── data/mock.ts             # Mock 数据 (API fallback)
│   │   ├── hooks/                   # useScrollReveal
│   │   ├── pages/                   # HomePage, ForumPage, EventsPage, etc.
│   │   ├── styles/globals.css       # Tailwind 主题 + 自定义动画
│   │   ├── types/index.ts           # 全局 TypeScript 类型定义
│   │   └── utils/cn.ts              # className 合并工具
│   ├── package.json
│   └── vite.config.ts               # Vite 配置 + /api 代理到 localhost:8080
├── backend/                         # Java 21 + Spring Boot 3.3
│   ├── src/main/java/com/pingpang/
│   │   ├── PingPangApplication.java
│   │   ├── common/
│   │   │   ├── config/              # CorsConfig, MyBatisPlusConfig, SecurityConfig
│   │   │   ├── exception/           # GlobalExceptionHandler, BizException
│   │   │   └── result/              # R<T> 统一响应体, PageResult<T>
│   │   ├── user/                    # 用户模块 (entity, mapper, service)
│   │   ├── forum/                   # 论坛模块 (Article, Comment, Category, Tag)
│   │   ├── event/                   # 赛事模块 (Tournament, Match, Player, MatchScore)
│   │   └── video/                   # 视频模块 (Video, VideoCategory)
│   ├── src/main/resources/
│   │   ├── application.yml          # 主配置
│   │   ├── application-dev.yml      # 开发环境 (PostgreSQL 111.228.5.198:15342)
│   │   └── db/schema.sql            # 建表 SQL + 种子数据
│   └── pom.xml
├── docs/
│   ├── REQUIREMENTS.md              # 完整功能需求文档
│   └── BACKEND_ARCHITECTURE.md      # 后端架构设计 (Java Spring Boot)
└── CLAUDE.md
```

## Tech Stack

### Frontend
- React 19 + TypeScript + Vite 6
- Tailwind CSS 4 + shadcn/ui
- React Router 7 (routing + page transitions)
- Axios / Lucide Icons

### Backend
- Java 21 + Spring Boot 3.3 + Spring Security 6
- MyBatis-Plus 3.5.7 + PostgreSQL 16
- MinIO SDK (S3 协议)
- SpringDoc OpenAPI 3 (Swagger)
- 详细设计: `docs/BACKEND_ARCHITECTURE.md`

### AI Services (未来阶段)
- 国内大模型 API (智谱/文心/通义)
- 阿里云 MPS (视频转码)

## Development Phases

| Phase | 内容 | 状态 |
|-------|------|------|
| 1. UI原型Demo | 需求文档 + 全部页面 UI | ✅ 完成 |
| 2. 前端脚手架 | Vite + React + TS + Tailwind + 路由/布局 | ✅ 完成 |
| 3. 核心功能 UI | 6个页面 (Home/Forum/Detail/Events/Videos/AI) + Mock 数据 | ✅ 完成 |
| 4. 动画优化 | 星空背景/浮动光球/卡片光晕/滚动性能/直播动画 | ✅ 完成 |
| 5. 后端架构 | 架构设计文档 + 数据库设计 (23张表) | ✅ 完成 |
| 5b. 后端开发 | Spring Boot 初始化 / 核心表 / 基础 API / 前后端联通 | ✅ 完成 |
| 6. 前后端联调 | HomePage API 对接 / Mock fallback / Vite proxy | ✅ 完成 |
| 6b. 功能测试 | 建库初始化 / 7个API端点 / 种子数据验证 / 测试报告 | ✅ 完成 |
| 7. 测试与上线 | 单元测试 / E2E / 性能优化 / 部署 | 🔲 待开发 |

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/v1/articles | 文章列表（分页） |
| GET | /api/v1/articles/{id} | 文章详情 |
| GET | /api/v1/matches | 赛程列表 |
| GET | /api/v1/matches/live | 直播中比赛 |
| GET | /api/v1/videos | 视频列表 |
| GET | /api/v1/players | 球员列表 |
| GET | /api/v1/tournaments | 锦标赛列表 |

统一响应格式: `{ "code": 200, "message": "success", "data": {...}, "timestamp": ... }`

## Database

- Host: 111.228.5.198:15342
- Database: pingpang
- Schema: `backend/src/main/resources/db/schema.sql`
- 核心表: pp_user, pp_category, pp_tag, pp_article, pp_comment, pp_tournament, pp_player, pp_match, pp_match_score, pp_video, pp_video_category

## Development Workflow

```bash
# 前端
cd frontend && npm run dev          # http://localhost:5173

# 后端
cd backend && mvn spring-boot:run   # http://localhost:8080

# 数据库初始化
psql -h 111.228.5.198 -p 15342 -U postgres -d pingpang -f backend/src/main/resources/db/schema.sql
```

Vite 开发服务器自动代理 `/api` → `localhost:8080`。

## Performance Notes

已完成的动画性能优化：
- Canvas 星空背景预渲染到离屏 canvas，~20fps 节省主线程
- 浮动光球用 CSS radial-gradient 替代 `filter: blur()`
- 移除 Header 的 `backdrop-blur`，改用纯色半透明
- Card `transition-all` 改为精确属性过渡
- Hero 装饰球用 `radial-gradient` 替代 `blur-3xl`
- 关键动画添加 `will-change` + `contain` 提示

## Conventions

- 严格 TypeScript 类型检查（前端）/ 严格 Java 类型检查（后端）
- 组件粒度200-400行，文件最大800行
- 不可变数据模式（immutable patterns）
- 目标测试覆盖率80%+
- 卡片圆角12-16px，按钮圆角8-24px（胶囊形）
- 后端分层: Controller → Service → Mapper (MyBatis-Plus)
- 统一响应体 R<T>，统一异常处理 GlobalExceptionHandler
