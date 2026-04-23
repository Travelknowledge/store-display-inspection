import Link from "next/link";

import { AdminTaskForm } from "@/components/admin-task-form";
import { hasSupabaseEnv } from "@/lib/env";
import { listAdminTasks, listStores } from "@/lib/repositories";

export const dynamic = "force-dynamic";

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export default async function AdminPage() {
  const configured = hasSupabaseEnv();
  const [stores, tasks] = configured ? await Promise.all([listStores(), listAdminTasks()]) : [[], []];

  return (
    <main className="shell">
      <section className="page-head">
        <div className="stack-sm">
          <span className="eyebrow">Web 管理端</span>
          <h1>总部任务发布台</h1>
          <p className="lead">为门店批量下发陈列巡检任务，手机端收到任务后即可进行排面确认。</p>
        </div>

        <Link className="button-secondary" href="/m">
          去手机端查看
        </Link>
      </section>

      {!configured ? (
        <section className="panel stack-md">
          <h2>还差一步环境配置</h2>
          <p className="muted">
            请先按 README 配置 `NEXT_PUBLIC_SUPABASE_URL` 和 `SUPABASE_SECRET_KEY`，再刷新页面。
          </p>
        </section>
      ) : null}

      <section className="two-column admin-layout">
        <AdminTaskForm stores={stores} disabled={!configured || stores.length === 0} />

        <div className="panel stack-lg">
          <div className="stack-sm">
            <span className="eyebrow">任务看板</span>
            <h2>已发布任务</h2>
            <p className="muted">这里展示总部已经下发的任务，以及每个任务关联的门店。</p>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">暂无任务，先在左侧创建第一条巡检任务。</div>
          ) : (
            <div className="stack-md">
              {tasks.map((task) => (
                <article key={task.id} className="task-card">
                  <div className="task-card-head">
                    <div>
                      <strong>{task.title}</strong>
                      <p>要求排面数：{task.requiredFaces}</p>
                    </div>
                    <span className="task-meta">{formatTime(task.createdAt)}</span>
                  </div>

                  <div className="tag-row">
                    {task.stores.map((store) => (
                      <span key={`${task.id}-${store.id}`} className="tag">
                        {store.name}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
