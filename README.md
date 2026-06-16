# 建筑设计图纸审查流转系统

一个完整的建筑设计图纸审查流转管理系统，支持项目、图纸版本、专业分类、审查意见、整改回复、审查状态流转、版本对比摘要、问题统计等功能。

## 技术栈

- **后端**: Go + Gin + GORM + SQLite
- **前端**: Vue3 + Element Plus + ECharts
- **部署**: Docker + Docker Compose

## 功能模块

### 1. 项目管理
- 项目创建、编辑、删除
- 项目基本信息管理（编号、名称、地址、建设单位、设计单位等）
- 项目状态管理（进行中、已完成、已归档）
- 项目负责人分配
- 项目统计（图纸数、审查进度、意见统计）

### 2. 图纸管理
- 图纸创建、编辑、删除
- 专业分类（建筑、结构、机电、给排水、电气、暖通等）
- 图纸版本管理
- 当前版本状态跟踪

### 3. 版本管理
- 多版本支持（V1, V2, V3...）
- 版本状态流转：草稿 → 提交审查 → 审查中 → 已审查 → 审批通过
- 版本变更说明
- 版本历史查看
- 版本对比摘要

### 4. 审查流程
- 提交审查
- 开始审查
- 完成审查（通过/驳回）
- 审批通过
- 审查日志记录

### 5. 审查意见
- 意见创建、编辑、删除
- 意见分类（一般、主要、次要、严重）
- 意见状态（待解决、已解决）
- 图纸标注位置
- 意见统计

### 6. 整改回复
- 回复提交
- 回复审核（接受/拒绝）
- 附件支持

### 7. 统计分析
- 仪表盘统计
- 项目统计
- 专业统计
- 意见统计
- 数据可视化图表

### 8. 用户管理
- 用户创建、编辑、删除
- 角色管理（管理员、审查员、设计师、审批人）
- 密码重置

### 9. 专业管理
- 专业分类管理
- 专业代码配置
- 排序管理

## 测试账号

系统初始化时自动创建以下测试账号：

| 用户名 | 密码 | 角色 | 权限 |
|--------|------|------|------|
| admin | admin123 | 管理员 | 全部权限 |
| reviewer | reviewer123 | 审查员 | 审查管理 |
| designer | designer123 | 设计师 | 图纸管理 |
| approver | approver123 | 审批人 | 审批权限 |

## 启动方式

### 方式一：Docker Compose 启动（推荐）

```bash
# 克隆项目后，在项目根目录执行
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

启动后访问：
- 前端页面：http://localhost
- 后端 API：http://localhost:8080

### 方式二：本地开发启动

#### 后端启动

```bash
cd backend

# 安装依赖
go mod download

# 运行（会自动创建数据库和初始数据）
go run main.go

# 后端服务运行在 http://localhost:8080
```

#### 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 开发模式启动
npm run dev

# 前端服务运行在 http://localhost:3000
```

### 方式三：Docker 单独构建

```bash
# 构建并运行后端
cd backend
docker build -t drawing-review-backend .
docker run -d -p 8080:8080 -v $(pwd)/data:/data drawing-review-backend

# 构建并运行前端
cd frontend
docker build -t drawing-review-frontend .
docker run -d -p 80:80 drawing-review-frontend
```

## 核心数据模型

### User（用户）
- ID, Username, Password, Name, Email, Phone, Role, Avatar

### Project（项目）
- ID, Code, Name, Description, Address, Client, Designer, Status, StartDate, EndDate, ManagerID

### Discipline（专业分类）
- ID, Code, Name, Description, SortOrder

### Drawing（图纸）
- ID, ProjectID, DisciplineID, Code, Name, Description, CurrentVerID

### DrawingVersion（图纸版本）
- ID, DrawingID, VersionNo, Status, SubmitterID, ReviewerID, ApproverID, Changes
- 状态：draft, submitted, reviewing, reviewed, approved, rejected

### Comment（审查意见）
- ID, VersionID, AuthorID, Type, Content, PositionX, PositionY, PageNo, Status
- 类型：general, major, minor, critical
- 状态：open, resolved

### Response（整改回复）
- ID, CommentID, AuthorID, Content, Attachments, Status

### ReviewLog（审查日志）
- ID, VersionID, Action, OperatorID, FromStatus, ToStatus, Remark

## API 接口

### 认证
- POST /api/auth/login - 登录
- GET /api/auth/me - 获取当前用户
- POST /api/auth/change-password - 修改密码

### 仪表盘
- GET /api/dashboard/stats - 仪表盘统计

### 用户
- GET /api/users - 用户列表
- POST /api/users - 创建用户
- PUT /api/users/:id - 更新用户
- DELETE /api/users/:id - 删除用户
- POST /api/users/:id/reset-password - 重置密码

### 专业
- GET /api/disciplines - 专业列表
- POST /api/disciplines - 创建专业
- PUT /api/disciplines/:id - 更新专业
- DELETE /api/disciplines/:id - 删除专业

### 项目
- GET /api/projects - 项目列表
- POST /api/projects - 创建项目
- GET /api/projects/:id - 项目详情
- PUT /api/projects/:id - 更新项目
- DELETE /api/projects/:id - 删除项目
- GET /api/projects/:id/stats - 项目统计

### 图纸
- GET /api/drawings - 图纸列表
- POST /api/drawings - 创建图纸
- GET /api/drawings/:id - 图纸详情
- PUT /api/drawings/:id - 更新图纸
- DELETE /api/drawings/:id - 删除图纸

### 版本
- GET /api/drawings/:id/versions - 版本列表
- POST /api/drawings/:id/versions - 创建版本
- GET /api/versions/:versionId - 版本详情
- POST /api/versions/:versionId/submit - 提交审查
- POST /api/versions/:versionId/start-review - 开始审查
- POST /api/versions/:versionId/review - 完成审查
- POST /api/versions/:versionId/approve - 审批通过
- GET /api/versions/:versionId/logs - 审查日志
- GET /api/versions/compare - 版本对比

### 审查意见
- GET /api/comments - 意见列表
- POST /api/comments - 创建意见
- PUT /api/comments/:id - 更新意见
- DELETE /api/comments/:id - 删除意见
- POST /api/comments/:id/resolve - 解决意见
- GET /api/comments/stats - 意见统计

### 整改回复
- GET /api/responses - 回复列表
- POST /api/responses - 创建回复
- POST /api/responses/:id/review - 审核回复

## 项目结构

```
.
├── backend/                 # 后端代码
│   ├── database/           # 数据库初始化
│   ├── handlers/           # API 处理器
│   ├── middleware/         # 中间件
│   ├── models/             # 数据模型
│   ├── Dockerfile
│   ├── go.mod
│   └── main.go             # 入口文件
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── router/         # 路由
│   │   ├── stores/         # Pinia 状态管理
│   │   ├── views/          # 页面视图
│   │   ├── App.vue
│   │   └── main.js
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

## 核心功能入口

1. **仪表盘** - 系统概览和统计数据
2. **项目管理** - 管理所有项目
3. **图纸管理** - 管理图纸和版本
4. **审查管理** - 处理审查流程
5. **意见管理** - 查看和处理审查意见
6. **统计分析** - 数据报表和图表
7. **用户管理** - 系统用户管理（管理员）
8. **专业管理** - 专业分类配置（管理员）

## 数据库

系统使用 SQLite 数据库，启动时会自动：
1. 创建所有数据表
2. 执行数据库迁移
3. 初始化种子数据（测试账号、专业分类、示例项目）

**初始化数据包括：**
- 4个测试账号（admin、reviewer、designer、approver）
- 6个专业分类（建筑、结构、机电、给排水、电气、暖通）
- 3个示例项目
- 9张示例图纸
- 10个图纸版本（涵盖不同状态）
- 6条审查意见
- 6条审查日志

数据库文件：`backend/drawing_review.db`

**重置数据库：**
```bash
cd backend
rm -f drawing_review.db
go run main.go
```

## 快速测试流程

### 1. 登录测试
访问 http://localhost:3000，使用测试账号登录：
- 管理员：admin / admin123
- 审查员：reviewer / reviewer123
- 设计师：designer / designer123
- 审批人：approver / approver123

### 2. 核心功能测试
1. **仪表盘** - 查看系统统计数据
2. **项目管理** - 查看示例项目，创建新项目
3. **图纸管理** - 查看示例图纸，创建新图纸
4. **审查管理** - 处理待审查的版本
5. **意见管理** - 查看和处理审查意见
6. **统计分析** - 查看数据报表

### 3. 审查流程测试
1. 进入图纸详情页
2. 点击"提交审查"（草稿状态）
3. 点击"开始审查"（待审查状态）
4. 点击"完成审查"（审查中状态）
5. 点击"审批通过"（已审查状态，需要审批人权限）

## 注意事项

1. 首次启动会自动创建数据库和初始数据
2. 默认端口：前端 3000，后端 8080
3. 使用 Docker 时数据会持久化到 `./data` 目录
4. 生产环境请修改 JWT 密钥和密码
5. 前端开发服务器会自动代理后端 API 到 `/api` 路径

## 许可证

MIT License
