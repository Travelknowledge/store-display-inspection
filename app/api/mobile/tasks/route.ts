import { NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/env";
import { listTasksForStore } from "@/lib/repositories";

export async function GET(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase 环境变量未配置，请先完成部署说明中的环境配置。" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("storeId");

  if (!storeId) {
    return NextResponse.json({ error: "缺少 storeId 参数" }, { status: 400 });
  }

  try {
    const tasks = await listTasksForStore(storeId);
    return NextResponse.json({ tasks });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "获取任务列表失败" },
      { status: 500 }
    );
  }
}

