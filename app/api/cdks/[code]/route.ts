import { NextRequest, NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function PATCH(req: NextRequest, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const decoded = decodeURIComponent(code);
  const body = await req.json().catch(() => ({}));
  const item = store.cdks.find((c) => c.code === decoded);
  if (!item) return NextResponse.json({ error: { message: "cdk not found", code: "CDK_INVALID" } }, { status: 404 });
  if (typeof body.status === "string") {
    const s = body.status as typeof item.status;
    if (s === "unused" || s === "redeemed" || s === "expired") item.status = s;
  }
  if (typeof body.expiresAt === "string") {
    item.expiresAt = body.expiresAt;
  }
  return NextResponse.json({ data: item });
}
