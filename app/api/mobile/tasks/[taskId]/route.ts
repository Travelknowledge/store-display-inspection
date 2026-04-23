import { NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/env";
import { getTaskForStore } from "@/lib/repositories";

type RouteContext = {
  params: Promise<{
    taskId: string;
  }>;
};

export async function GET(request: Request, context: RouteContext) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase 环境变量未配置，请先完成部署说明中的环境配置。" },
      { status: 500 }
    );
  }

  const { taskId } = await context.params;
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("storeId");

  if (!storeId) {
    return NextResponse.json({ error: "缺少 storeId 参数" }, { status: 400 });
  }

  try {
    const task = await getTaskForStore(taskId, storeId);

    if (!task) {
      return NextResponse.json({ error: "未找到任务" }, { status: 404 });
    }

    return NextResponse.json({ task });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "获取任务详情失败" },
      { status: 500 }
    );
  }
}

