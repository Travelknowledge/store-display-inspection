import Link from "next/link";

import { MobileStoreSelector } from "@/components/mobile-store-selector";
import { hasSupabaseEnv } from "@/lib/env";
import { listStores, listTasksForStore } from "@/lib/repositories";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{
    storeId?: string;
  }>;
};

function renderStatus(status: "passed" | "failed" | null) {
  if (status === "passed") {
    return { label: "合格", className: "status-pass" };
  }

  if (status === "failed") {
    return { label: "不达标", className: "status-fail" };
  }

  return { label: "待提交", className: "status-pending" };
}

export default async function MobilePage({ searchParams }: Props) {
  const configured = hasSupabaseEnv();
  const params = await searchParams;
  const selectedStoreId = params.storeId;
  const stores = configured ? await listStores() : [];
  const tasks = configured && selectedStoreId ? await listTasksForStore(selectedStoreId) : [];
  const currentStore = stores.find((store) => store.id === selectedStoreId);

  return (
    <main className="mobile-shell">
      <section className="mobile-frame">
        <div className="stack-lg">
          <div className="stack-sm">
            <span className="eyebrow">H5 手机端</span>
            <h1>门店巡检任务</h1>
            <p className="muted">选择门店后查看已分配的任务，进入详情录入实际排面数。</p>
          </div>

          <MobileStoreSelector stores={stores} selectedStoreId={selectedStoreId} />

          {!configured ? (
            <div className="panel stack-sm">
              <h2>尚未完成环境配置</h2>
              <p className="muted">请先在 Supabase 中执行 SQL，并设置项目环境变量。</p>
            </div>
          ) : null}

          {configured && !selectedStoreId ? (
            <div className="empty-state">先选择一个门店，再开始查看巡检任务。</div>
          ) : null}

          {configured && selectedStoreId && tasks.length === 0 ? (
            <div className="empty-state">当前门店还没有待巡检任务，可以先去管理端发布一条。</div>
          ) : null}

          {configured && selectedStoreId && tasks.length > 0 ? (
            <div className="stack-md">
              <div className="mobile-store-banner">
                <strong>{currentStore?.name ?? "当前门店"}</strong>
                <span>{tasks.length} 条巡检任务待处理</span>
              </div>

              {tasks.map((task) => {
                const status = renderStatus(task.latestResultStatus);

                return (
                  <Link
                    key={task.taskId}
                    className="task-card mobile-task-card"
                    href={`/m/tasks/${task.taskId}?storeId=${task.storeId}`}
                  >
                    <div className="task-card-head">
                      <div>
                        <strong>{task.title}</strong>
                        <p>要求排面数：{task.requiredFaces}</p>
                      </div>
                      <span className={`status-chip ${status.className}`}>{status.label}</span>
                    </div>

                    {task.latestSubmissionId ? (
                      <p className="task-note">
                        上次提交：实际 {task.latestActualFaces} 排面，判定 {status.label}
                      </p>
                    ) : (
                      <p className="task-note">尚未提交，点击进入填写实际排面数。</p>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : null}

          <Link className="button-secondary full-width" href="/admin">
            返回管理端
          </Link>
        </div>
      </section>
    </main>
  );
}

