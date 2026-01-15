import { NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function GET() {
  // Optionally compute expired status
  const now = Date.now();
  const data = store.cdks.map((c) => {
    const expired = c.expiresAt ? Date.parse(c.expiresAt) < now : false;
    const status = expired ? "expired" : c.status;
    return { ...c, status };
  });
  return NextResponse.json({ data });
}

