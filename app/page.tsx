import Link from "next/link";

export default function HomePage() {
  return (
    <main className="shell">
      <section className="hero">
        <div className="stack-lg">
          <span className="eyebrow">Micro SaaS Demo</span>
          <h1>门店陈列巡检任务系统</h1>
          <p className="lead">
            总部管理员在 Web 端发布陈列任务，门店店员在手机端录入实际排面数，系统根据规则自动判定是否达标。
          </p>

          <div className="action-row">
            <Link className="button-primary" href="/admin">
              打开管理端
            </Link>
            <Link className="button-secondary" href="/m">
              打开手机端
            </Link>
          </div>
        </div>
      </section>

      <section className="two-column">
        <article className="panel stack-md">
          <span className="eyebrow">功能闭环</span>
          <h2>面试题四步完整覆盖</h2>
          <ul className="feature-list">
            <li>任务、门店、提交记录三大核心模型，额外补了任务与门店的分发表。</li>
            <li>管理端可以输入任务名称、标准排面数，并批量选择门店发布。</li>
            <li>手机端按门店查看任务，录入实际排面数，提交后立即判定合格或不达标。</li>
            <li>项目已按 Vercel + Supabase 的部署方式组织，便于直接上线预览。</li>
          </ul>
        </article>

        <article className="panel stack-md">
          <span className="eyebrow">技术选型</span>
          <h2>适合 40 分钟面试演示</h2>
          <ul className="feature-list">
            <li>前端与 API 使用 Next.js App Router，单仓即可演示 Web 与移动端。</li>
            <li>数据库使用 Supabase PostgreSQL，SQL 脚本直接可执行并自带示例门店。</li>
            <li>校验逻辑收敛在服务端 API，保证手机端展示和后台统计一致。</li>
          </ul>
        </article>
      </section>
    </main>
  );
}

