import { NextResponse } from "next/server";
import { store, createTask } from "@/app/api/_store";

export async function GET() {
  return NextResponse.json({ data: store.tasks });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const playerIds: unknown = body.playerIds;
  const codes: unknown = body.codes;
  if (!Array.isArray(playerIds) || !Array.isArray(codes)) return NextResponse.json({ error: { message: "invalid payload", code: "BAD_REQUEST" } }, { status: 400 });
  const task = createTask(playerIds as string[], codes as string[]);
  return NextResponse.json({ data: task });
}

