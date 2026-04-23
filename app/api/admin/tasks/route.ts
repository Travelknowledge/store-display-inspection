import { NextResponse } from "next/server";

import { createTask } from "@/lib/repositories";
import { hasSupabaseEnv } from "@/lib/env";

export async function POST(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase 环境变量未配置，请先完成部署说明中的环境配置。" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const requiredFaces = Number(body.requiredFaces);
    const storeIds = Array.isArray(body.storeIds)
      ? body.storeIds.filter((value: unknown) => typeof value === "string")
      : [];

    if (!title) {
      return NextResponse.json({ error: "任务名称不能为空" }, { status: 400 });
    }

    if (!Number.isInteger(requiredFaces) || requiredFaces <= 0) {
      return NextResponse.json({ error: "要求排面数必须是大于 0 的整数" }, { status: 400 });
    }

    if (storeIds.length === 0) {
      return NextResponse.json({ error: "至少选择一家门店" }, { status: 400 });
    }

    const task = await createTask({ title, requiredFaces, storeIds });
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "任务发布失败" },
      { status: 500 }
    );
  }
}

