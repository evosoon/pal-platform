import { NextResponse } from "next/server";
import { generateCodes } from "@/app/api/_store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const count = Number(body.count || 0);
  const prefix = typeof body.prefix === "string" ? body.prefix : undefined;
  const expiresAt = typeof body.expiresAt === "string" ? body.expiresAt : undefined;
  if (!Number.isFinite(count) || count <= 0) return NextResponse.json({ error: { message: "invalid count", code: "BAD_REQUEST" } }, { status: 400 });
  const created = generateCodes(count, prefix, expiresAt);
  return NextResponse.json({ data: created });
}

