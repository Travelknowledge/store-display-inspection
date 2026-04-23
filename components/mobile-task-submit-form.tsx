"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Props = {
  taskId: string;
  storeId: string;
  requiredFaces: number;
};

export function MobileTaskSubmitForm({ taskId, storeId, requiredFaces }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [actualFaces, setActualFaces] = useState(String(requiredFaces));
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const previewStatus = (() => {
    const value = Number(actualFaces);

    if (!Number.isFinite(value) || actualFaces === "") {
      return "待输入";
    }

    return value < requiredFaces ? "预计不达标" : "预计合格";
  })();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const response = await fetch(`/api/mobile/tasks/${taskId}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        storeId,
        actualFaces: Number(actualFaces)
      })
    });

    const payload = await response.json();

    if (!response.ok) {
      setMessage({ tone: "error", text: payload.error ?? "提交失败" });
      return;
    }

    const submission = payload.submission;
    const resultText = submission.resultStatus === "passed" ? "合格" : "不达标";
    setMessage({
      tone: "success",
      text: `已提交，系统判定：${resultText}（实际 ${submission.actualFaces} / 要求 ${submission.requiredFaces}）`
    });

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form className="panel stack-lg" onSubmit={handleSubmit}>
      <div className="stack-sm">
        <span className="eyebrow">门店巡检</span>
        <h2>录入实际排面数</h2>
        <p className="muted">当实际排面数小于要求排面数时，系统会自动判定为“不达标”。</p>
      </div>

      <label className="field">
        <span>实际排面数</span>
        <input
          type="number"
          min={0}
          step={1}
          value={actualFaces}
          onChange={(event) => setActualFaces(event.target.value)}
          disabled={isPending}
        />
      </label>

      <div className="inline-note">
        <span>即时预判</span>
        <strong>{previewStatus}</strong>
      </div>

      {message ? <div className={`feedback ${message.tone}`}>{message.text}</div> : null}

      <div className="action-row">
        <button className="button-primary" type="submit" disabled={isPending}>
          {isPending ? "刷新中..." : "确认提交"}
        </button>
        <Link className="button-secondary" href={`/m?storeId=${storeId}`}>
          返回任务列表
        </Link>
      </div>
    </form>
  );
}
