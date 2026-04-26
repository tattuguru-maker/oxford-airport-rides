import { NextResponse } from "next/server";
import { airports } from "@/lib/config";

/**
 * Mock flight lookup. Real impl: swap for AviationStack / Flightradar24.
 * We derive a believable schedule from the flight code for demo purposes.
 */
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = (url.searchParams.get("flight") ?? "").toUpperCase().replace(/\s/g, "");

  if (!/^[A-Z]{2,3}\d{1,4}[A-Z]?$/.test(code)) {
    return NextResponse.json({ error: "invalid flight code" }, { status: 400 });
  }

  await new Promise((r) => setTimeout(r, 350));

  const h = hash(code);
  const airport = airports[h % airports.length]!;
  const hoursAhead = 12 + (h % 60);
  const scheduled = new Date();
  scheduled.setHours(scheduled.getHours() + hoursAhead, (h % 12) * 5, 0, 0);
  const delayMin = (h % 7 === 0 ? 15 : 0) + (h % 11 === 0 ? 30 : 0);

  // recommend pickup: departure - 3h door-to-gate (includes drive time)
  const suggestedPickup = new Date(
    scheduled.getTime() - (airport.driveMinutes + 150) * 60_000,
  );

  return NextResponse.json({
    flight: code,
    status: delayMin > 0 ? "delayed" : "on-time",
    airport: airport.code,
    airportName: airport.name,
    scheduledDeparture: scheduled.toISOString(),
    delayMinutes: delayMin,
    suggestedPickupISO: suggestedPickup.toISOString(),
    reasoning: [
      `${airport.name} departure at ${scheduled.toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" })}`,
      `Drive time from Didcot: ${airport.driveMinutes} min`,
      `Security + check-in buffer: 150 min`,
      delayMin > 0
        ? `Flight delayed +${delayMin} min — we'll push pickup automatically`
        : `Departure is on-time — pickup fixed`,
    ],
  });
}
