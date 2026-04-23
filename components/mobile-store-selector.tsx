"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { Store } from "@/lib/types";

type Props = {
  stores: Store[];
  selectedStoreId?: string;
};

export function MobileStoreSelector({ stores, selectedStoreId }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function handleChange(storeId: string) {
    const next = new URLSearchParams(searchParams.toString());

    if (storeId) {
      next.set("storeId", storeId);
    } else {
      next.delete("storeId");
    }

    startTransition(() => {
      router.replace(`${pathname}?${next.toString()}`);
    });
  }

  return (
    <label className="mobile-select">
      <span>当前门店</span>
      <select
        value={selectedStoreId ?? ""}
        onChange={(event) => handleChange(event.target.value)}
        disabled={isPending}
      >
        <option value="">请选择门店</option>
        {stores.map((store) => (
          <option key={store.id} value={store.id}>
            {store.name} · {store.code}
          </option>
        ))}
      </select>
    </label>
  );
}

