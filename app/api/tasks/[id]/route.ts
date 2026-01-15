import { NextRequest, NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const decoded = decodeURIComponent(id);
  const task = store.tasks.find((t) => t.id === decoded);
  if (!task) return NextResponse.json({ error: { message: "task not found", code: "TASK_NOT_FOUND" } }, { status: 404 });
  return NextResponse.json({ data: task });
}
