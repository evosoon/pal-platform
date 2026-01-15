import { NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const id = decodeURIComponent(params.id);
  const idx = store.players.findIndex((p) => p.id === id);
  if (idx === -1) return NextResponse.json({ error: { message: "player not found", code: "PLAYER_NOT_FOUND" } }, { status: 404 });
  store.players.splice(idx, 1);
  return NextResponse.json({ data: { id } });
}

