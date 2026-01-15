import { NextResponse } from "next/server";
import { importCodes } from "@/app/api/_store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const codes: unknown = body.codes;
  if (!Array.isArray(codes)) return NextResponse.json({ error: { message: "invalid codes", code: "BAD_REQUEST" } }, { status: 400 });
  const created = importCodes(codes as string[]);
  return NextResponse.json({ data: created });
}

