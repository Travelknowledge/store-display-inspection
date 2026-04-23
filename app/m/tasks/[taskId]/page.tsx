import Link from "next/link";

import { MobileTaskSubmitForm } from "@/components/mobile-task-submit-form";
import { hasSupabaseEnv } from "@/lib/env";
import { getTaskForStore, listStores } from "@/lib/repositories";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{
    taskId: string;
  }>;
  searchParams: Promise<{
    storeId?: string;
  }>;
};

function getStatusLabel(status: "passed" | "failed" | null) {
  if (status === "passed") {
    return "合格";
  }

  if (status === "failed") {
    return "不达标";
  }

  return "待提交";
}

export default async function MobileTaskDetailPage({ params, searchParams }: Props) {
  const configured = hasSupabaseEnv();
  const { taskId } = await params;
  const query = await searchParams;
  const storeId = query.storeId;

  if (!configured || !storeId) {
    return (
      <main className="mobile-shell">
        <section className="mobile-frame">
          <div className="panel stack-md">
            <h1>无法打开任务</h1>
            <p className="muted">请确认已完成环境配置，并从正确的门店任务列表进入当前页面。</p>
            <Link className="button-secondary" href="/m">
              返回手机端
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const [task, stores] = await Promise.all([getTaskForStore(taskId, storeId), listStores()]);
  const currentStore = stores.find((store) => store.id === storeId);

  if (!task) {
    return (
      <main className="mobile-shell">
        <section className="mobile-frame">
          <div className="panel stack-md">
            <h1>任务不存在</h1>
            <p className="muted">该任务可能未分配给当前门店，或已经被删除。</p>
            <Link className="button-secondary" href={`/m?storeId=${storeId}`}>
              返回任务列表
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mobile-shell">
      <section className="mobile-frame">
        <div className="stack-lg">
          <Link className="back-link" href={`/m?storeId=${storeId}`}>
            返回 {currentStore?.name ?? "门店"} 任务列表
          </Link>

          <div className="panel stack-md">
            <span className="eyebrow">任务详情</span>
            <h1>{task.title}</h1>
            <div className="detail-grid">
              <div>
                <span className="detail-label">标准排面数</span>
                <strong>{task.requiredFaces}</strong>
              </div>
              <div>
                <span className="detail-label">当前状态</span>
                <strong>{getStatusLabel(task.latestResultStatus)}</strong>
              </div>
            </div>

            {task.latestSubmissionId ? (
              <div className="inline-note">
                <span>最近一次提交</span>
                <strong>
                  实际 {task.latestActualFaces} 排面，结果 {getStatusLabel(task.latestResultStatus)}
                </strong>
              </div>
            ) : (
              <div className="inline-note">
                <span>最近一次提交</span>
                <strong>暂无记录</strong>
              </div>
            )}
          </div>

          <MobileTaskSubmitForm
            taskId={task.taskId}
            storeId={task.storeId}
            requiredFaces={task.requiredFaces}
          />
        </div>
      </section>
    </main>
  );
}

