import { NextResponse } from "next/server";
import { syncPlayer } from "@/app/api/_store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) return NextResponse.json({ error: { message: "missing id", code: "BAD_REQUEST" } }, { status: 400 });
  const p = syncPlayer(id);
  return NextResponse.json({ data: p });
}

