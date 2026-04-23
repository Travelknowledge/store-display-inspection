# 上线指引

这个项目已经通过本地 `typecheck` 和 `build`，可以直接进入上线阶段。

当前项目支持这两种 Supabase 服务端密钥变量：

- `SUPABASE_SECRET_KEY`，推荐，兼容 Supabase 新版密钥体系
- `SUPABASE_SERVICE_ROLE_KEY`，兼容旧版

建议优先使用 `SUPABASE_SECRET_KEY`。

注意：

- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 是前端公开密钥
- 当前这个项目的架构主要通过 Next.js 服务端 API 读写 Supabase
- 所以真正必需的是 `SUPABASE_SECRET_KEY` 或 `SUPABASE_SERVICE_ROLE_KEY`
- 只有 `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 还不能完成当前项目部署

## 推荐路线

推荐用这条路径完成面试演示版上线：

1. 在 Supabase Dashboard 创建项目
2. 在 SQL Editor 执行 [schema.sql](/d:/Projects/ClaudeCode/Project/supabase/schema.sql)
3. 记录 `Project URL` 和 `Secret key`
4. 把当前代码推到 GitHub
5. 在 Vercel 导入 GitHub 仓库
6. 在 Vercel 设置环境变量
7. 部署并访问 `/admin` 和 `/m`

## A. Supabase

### 1. 创建项目

打开：

- https://database.new

或者：

- https://supabase.com/dashboard/projects

创建项目时建议注意：

- 组织：选你自己的个人组织即可
- Region：选最接近演示用户的区域
- Database Password：保存好，后续可能会用到

### 2. 执行数据库脚本

进入项目后打开：

- `SQL Editor`

把 [schema.sql](/d:/Projects/ClaudeCode/Project/supabase/schema.sql) 全部内容粘贴进去并执行。

执行成功后会自动创建：

- `stores`
- `tasks`
- `task_stores`
- `submissions`
- `store_task_statuses`

同时会插入 3 家示例门店，方便你直接演示。

### 3. 获取连接信息

打开项目中的以下任一位置：

- `Connect`
- 或 `Project Settings -> API Keys`

需要拿到两个值：

- `Project URL`
- `Secret key`

如果你还在使用旧密钥体系，也可以拿：

- `service_role`

如果你当前只看到了：

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

那说明你拿到的是公开侧配置，还需要继续在同一个页面或 `Project Settings -> API Keys` 中找到服务端密钥。

## B. 本地环境变量

在项目根目录创建 `.env.local`：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your-secret-key
```

如果你拿到的是旧密钥，也可以这样：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

然后本地验证：

```bash
npm run dev
```

检查这两个页面：

- `http://localhost:3000/admin`
- `http://localhost:3000/m`

## C. 推到 GitHub

如果当前目录还不是 Git 仓库，可以这样做：

```bash
git init
git add .
git commit -m "feat: store display inspection system"
```

然后去 GitHub 新建一个空仓库，再执行：

```bash
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## D. Vercel 部署

### 1. 导入仓库

打开：

- https://vercel.com/new

流程：

1. 选择 Git provider
2. 选择刚刚推送的仓库
3. 导入项目

### 2. 确认构建设置

这个项目是标准 Next.js 项目，通常 Vercel 会自动识别。

重点确认：

- Framework Preset：`Next.js`
- Root Directory：仓库根目录
- Build Command：默认即可
- Output Directory：默认即可

### 3. 设置环境变量

在导入页或部署后的 `Settings -> Environment Variables` 中新增：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your-secret-key
```

环境建议同时勾选：

- `Production`
- `Preview`
- `Development`

### 4. 触发部署

点击 `Deploy`。

部署成功后你会拿到一个预览域名，例如：

```text
https://store-display-inspection.vercel.app
```

## E. 上线后检查

打开并检查：

- `https://your-domain/admin`
- `https://your-domain/m`

建议按这个顺序验收：

1. 管理端能看到门店列表
2. 新建任务成功
3. 手机端切换门店后能看到任务
4. 输入小于要求排面数时显示“不达标”
5. 输入大于等于要求排面数时显示“合格”

## F. 常见问题

### 1. 页面提示环境变量未配置

说明 Vercel 还没有配置变量，或者配置后没有重新部署。

注意：

- Vercel 环境变量变更只会作用于新的部署

### 2. 管理端打开报 500

优先检查：

- `NEXT_PUBLIC_SUPABASE_URL` 是否正确
- `SUPABASE_SECRET_KEY` 或 `SUPABASE_SERVICE_ROLE_KEY` 是否正确
- Supabase 的 SQL 是否已经执行

### 3. 手机端没有任务

优先检查：

- 任务是否真的分配给了当前门店
- 你在 `/m` 页面选择的门店是否正确

## G. 如果你想让我继续代操作

我现在还差这些外部条件，才能继续替你把流程往前推：

- 一个可用的 Supabase 项目
- 一个可用的 Vercel 账号
- GitHub 仓库地址，或者 Vercel token

如果你愿意继续，我建议下一步优先做这件事：

- 先在 Supabase 创建项目并把 `Project URL` 和 `Secret key` 准备好

准备好后，把这两个值对应的“是否已拿到”告诉我，我就继续带你走到 Vercel 部署完成。
