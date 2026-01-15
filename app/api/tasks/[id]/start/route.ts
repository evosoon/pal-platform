import { NextRequest, NextResponse } from "next/server";
import { startTask } from "@/app/api/_store";

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const decoded = decodeURIComponent(id);
  const t = startTask(decoded);
  if (!t) return NextResponse.json({ error: { message: "task not found", code: "TASK_NOT_FOUND" } }, { status: 404 });
  return NextResponse.json({ data: t });
}
