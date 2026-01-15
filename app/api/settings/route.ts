import { NextResponse } from "next/server";
import { store } from "@/app/api/_store";

export async function GET() {
  return NextResponse.json({ data: store.settings });
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (typeof body.autoRun === "boolean") store.settings.autoRun = body.autoRun;
  return NextResponse.json({ data: store.settings });
}

