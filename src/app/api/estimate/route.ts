import { NextResponse } from "next/server";
import { estimatePrice } from "@/lib/pricing";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    airportCode?: string;
    whenISO?: string;
    passengers?: number;
    luggage?: "light" | "normal" | "heavy";
  };
  const estimate = estimatePrice(body);
  if (!estimate) {
    return NextResponse.json({ error: "insufficient info" }, { status: 400 });
  }
  return NextResponse.json(estimate);
}
