import { NextRequest, NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const decoded = decodeURIComponent(id);
  const idx = store.players.findIndex((p) => p.id === decoded);
  if (idx === -1) return NextResponse.json({ error: { message: "player not found", code: "PLAYER_NOT_FOUND" } }, { status: 404 });
  store.players.splice(idx, 1);
  return NextResponse.json({ data: { id: decoded } });
}
