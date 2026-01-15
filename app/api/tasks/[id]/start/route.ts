import { NextResponse } from "next/server";
import { startTask } from "@/app/api/_store";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const id = decodeURIComponent(params.id);
  const t = startTask(id);
  if (!t) return NextResponse.json({ error: { message: "task not found", code: "TASK_NOT_FOUND" } }, { status: 404 });
  return NextResponse.json({ data: t });
}

