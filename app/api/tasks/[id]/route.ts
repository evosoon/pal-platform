import { NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = decodeURIComponent(params.id);
  const task = store.tasks.find((t) => t.id === id);
  if (!task) return NextResponse.json({ error: { message: "task not found", code: "TASK_NOT_FOUND" } }, { status: 404 });
  return NextResponse.json({ data: task });
}

