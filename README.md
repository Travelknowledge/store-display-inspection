# 门店陈列巡检任务系统

一个适合面试 40 分钟快速演示的微型 SaaS Demo：

- `Web 管理端`：总部管理员创建并发布陈列巡检任务
- `数据库`：Supabase PostgreSQL 存储门店、任务和提交记录
- `手机端`：店员查看任务、录入实际排面数、立即得到达标判定
- `部署`：按 `Vercel + Supabase` 方式组织，可直接上线预览

## 1. 数据模型

核心模型：

- `stores`：门店
- `tasks`：总部定义的陈列任务
- `submissions`：店员提交的巡检记录

为了支持“一个任务发布到多个门店”，补充了一张关系表：

- `task_stores`：任务分发记录

关系说明：

- 一个 `task` 可以发布到多个 `store`
- 一个 `store` 可以收到多个 `task`
- 一个 `submission` 归属于某个 `task + store`
- 视图 `store_task_statuses` 会自动聚合每个门店任务的最新提交结果，方便手机端读取

## 2. 本地启动

1. 安装依赖：

```bash
npm install
```

2. 在 Supabase 新建项目后，打开 SQL Editor，执行 [supabase/schema.sql](/d:/Projects/ClaudeCode/Project/supabase/schema.sql)。

3. 配置环境变量，新建 `.env.local`：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your-secret-or-service-role-key
```

4. 启动项目：

```bash
npm run dev
```

5. 打开：

- 管理端：`http://localhost:3000/admin`
- 手机端：`http://localhost:3000/m`

## 3. 页面说明

### 管理端 `/admin`

- 输入任务名称，例如“可口可乐排面检查”
- 输入要求排面数，例如 `4`
- 勾选一个或多个门店，点击“发布任务”

### 手机端 `/m`

- 先切换当前门店
- 查看该门店收到的巡检任务
- 点击任务详情，输入实际排面数并提交
- 系统按以下规则判定：

```text
actualFaces < requiredFaces => 不达标
actualFaces >= requiredFaces => 合格
```

## 4. API 说明

- `POST /api/admin/tasks`
  - 发布任务
- `GET /api/stores`
  - 获取门店列表
- `GET /api/mobile/tasks?storeId=xxx`
  - 获取某门店的任务列表
- `GET /api/mobile/tasks/[taskId]?storeId=xxx`
  - 获取任务详情
- `POST /api/mobile/tasks/[taskId]/submit`
  - 提交巡检结果

## 5. 部署到 Vercel + Supabase

### Supabase

1. 创建 Supabase 项目
2. 执行 [supabase/schema.sql](/d:/Projects/ClaudeCode/Project/supabase/schema.sql)
3. 从项目设置中拿到：
   - `Project URL`
   - `service_role key`

### Vercel

1. 将当前项目推到 Git 仓库
2. 在 Vercel 导入该仓库
3. 配置环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
4. 点击 Deploy

部署成功后：

- Web 管理端使用 `https://your-preview-domain.vercel.app/admin`
- 手机端直接使用 `https://your-preview-domain.vercel.app/m`

手机真机访问时，只需要打开 `/m` 页面即可。

## 6. 面试讲解建议

如果你需要在面试里快速讲清楚，可以按这个顺序说：

1. 数据模型先闭环：`任务 -> 分发到门店 -> 门店提交巡检结果`
2. 业务规则很简单但放在服务端：`实际排面数 < 标准排面数 => 不达标`
3. 用 Next.js 同时承载 Web UI、移动端 H5 和 API，减少工程切换成本
4. 用 Supabase 做数据库和预览环境，部署路径最短，真机也能访问
