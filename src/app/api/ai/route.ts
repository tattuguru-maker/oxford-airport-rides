import { NextResponse } from "next/server";
import { respond, type BookingDraft } from "@/lib/ai";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    message?: string;
    draft?: BookingDraft;
  };
  const text = (body.message ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  // Simulate streaming-style delay so the typing indicator reads as real.
  await new Promise((r) => setTimeout(r, 400 + Math.random() * 500));

  const result = respond(text, body.draft ?? {});
  return NextResponse.json(result);
}
