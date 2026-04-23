"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import type { Store } from "@/lib/types";

type Props = {
  stores: Store[];
  disabled?: boolean;
};

export function AdminTaskForm({ stores, disabled = false }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [requiredFaces, setRequiredFaces] = useState("4");
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>([]);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const selectedStoreNames = stores
    .filter((store) => selectedStoreIds.includes(store.id))
    .map((store) => store.name);

  function toggleStore(storeId: string) {
    setSelectedStoreIds((current) =>
      current.includes(storeId) ? current.filter((id) => id !== storeId) : [...current, storeId]
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const response = await fetch("/api/admin/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title,
        requiredFaces: Number(requiredFaces),
        storeIds: selectedStoreIds
      })
    });

    const payload = await response.json();

    if (!response.ok) {
      setMessage({ tone: "error", text: payload.error ?? "任务发布失败" });
      return;
    }

    setMessage({ tone: "success", text: "任务已发布，手机端会立即看到新任务。" });
    setTitle("");
    setRequiredFaces("4");
    setSelectedStoreIds([]);

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form className="panel stack-lg" onSubmit={handleSubmit}>
      <div className="stack-sm">
        <span className="eyebrow">任务发布</span>
        <h2>总部下发陈列巡检任务</h2>
        <p className="muted">输入任务名称、标准排面数，并把任务发布到一个或多个门店。</p>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>任务名称</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="例如：可口可乐排面检查"
            disabled={disabled || isPending}
          />
        </label>

        <label className="field">
          <span>要求排面数</span>
          <input
            type="number"
            min={1}
            step={1}
            value={requiredFaces}
            onChange={(event) => setRequiredFaces(event.target.value)}
            disabled={disabled || isPending}
          />
        </label>
      </div>

      <div className="stack-sm">
        <span className="field-label">选择门店</span>
        <div className="selection-grid">
          {stores.map((store) => {
            const checked = selectedStoreIds.includes(store.id);

            return (
              <button
                key={store.id}
                type="button"
                className={`selection-card ${checked ? "is-selected" : ""}`}
                onClick={() => toggleStore(store.id)}
                disabled={disabled || isPending}
              >
                <strong>{store.name}</strong>
                <span>{store.code}</span>
                <small>{store.address}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div className="inline-note">
        <span>本次发布</span>
        <strong>{selectedStoreNames.length === 0 ? "未选择门店" : selectedStoreNames.join("、")}</strong>
      </div>

      {message ? <div className={`feedback ${message.tone}`}>{message.text}</div> : null}

      <button className="button-primary" type="submit" disabled={disabled || isPending}>
        {isPending ? "刷新中..." : "发布任务"}
      </button>
    </form>
  );
}
