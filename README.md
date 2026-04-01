# PingPang Forum - 中国乒乓球社区论坛

面向乒乓球爱好者的社区论坛平台，融合赛事信息、比分记录、视频分享与AI辅助内容创作。

## 项目结构

```
pingpang-project/
├── frontend/          # React + TypeScript + Vite 前端
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── backend/           # Java 21 + Spring Boot 3.3 后端
│   ├── src/main/java/com/pingpang/
│   ├── src/main/resources/
│   └── pom.xml
├── docs/              # 需求文档 & 架构设计
└── CLAUDE.md
```

## 技术栈

### Frontend
- React 19 + TypeScript + Vite 6
- Tailwind CSS 4 + shadcn/ui
- React Router 7 + Axios

### Backend
- Java 21 + Spring Boot 3.3 + Spring Security 6
- MyBatis-Plus 3.5 + PostgreSQL 16
- SpringDoc OpenAPI 3 (Swagger)

## 快速开始

### 前端

```bash
cd frontend
npm install
npm run dev
```

### 后端

```bash
cd backend
mvn clean compile
mvn spring-boot:run
```

后端启动后访问 `http://localhost:8080/api/v1/articles` 查看 API 数据。
Swagger 文档: `http://localhost:8080/swagger-ui.html`

## 开发模式

前端开发服务器（Vite）自动代理 `/api` 请求到后端 `localhost:8080`，无需额外配置。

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
