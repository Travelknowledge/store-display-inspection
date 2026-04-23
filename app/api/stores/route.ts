import { NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/env";
import { listStores } from "@/lib/repositories";

export async function GET() {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Supabase 环境变量未配置，请先完成部署说明中的环境配置。" },
      { status: 500 }
    );
  }

  try {
    const stores = await listStores();
    return NextResponse.json({ stores });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "获取门店列表失败" },
      { status: 500 }
    );
  }
}

