import { NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/env";
import { createSubmission } from "@/lib/repositories";

type RouteContext = {
  params: Promise<{
    taskId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase 环境变量未配置，请先完成部署说明中的环境配置。" },
      { status: 500 }
    );
  }

  try {
    const { taskId } = await context.params;
    const body = await request.json();
    const storeId = typeof body.storeId === "string" ? body.storeId : "";
    const actualFaces = Number(body.actualFaces);

    if (!storeId) {
      return NextResponse.json({ error: "缺少门店信息" }, { status: 400 });
    }

    if (!Number.isInteger(actualFaces) || actualFaces < 0) {
      return NextResponse.json({ error: "实际排面数必须是大于等于 0 的整数" }, { status: 400 });
    }

    const submission = await createSubmission({ taskId, storeId, actualFaces });
    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "提交巡检结果失败" },
      { status: 500 }
    );
  }
}

