/**
 * Rule-based AI mock. Feels conversational, extracts booking intent,
 * and produces helpful responses. Deterministic — great for demos.
 *
 * Later, swap `processMessage` for a real LLM call with the same shape.
 */

import { airports, type Airport } from "./config";

export type BookingDraft = {
  pickup?: string;
  destination?: string; // airport code OR custom destination text
  destinationKind?: "airport" | "other";
  whenISO?: string;
  passengers?: number;
  luggage?: "light" | "normal" | "heavy";
  flightNumber?: string;
  notes?: string;
};

export type AIMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
  draft?: BookingDraft;
};

const lc = (s: string) => s.toLowerCase();

function extractAirport(text: string): Airport | undefined {
  const t = lc(text);
  for (const a of airports) {
    if (
      t.includes(lc(a.code)) ||
      t.includes(lc(a.name)) ||
      t.includes(lc(a.city))
    ) {
      return a;
    }
  }
  // common aliases
  if (t.includes("heathrow")) return airports.find((a) => a.code === "LHR");
  if (t.includes("gatwick")) return airports.find((a) => a.code === "LGW");
  if (t.includes("stansted")) return airports.find((a) => a.code === "STN");
  if (t.includes("luton")) return airports.find((a) => a.code === "LTN");
  if (t.includes("birmingham")) return airports.find((a) => a.code === "BHX");
  if (t.includes("manchester")) return airports.find((a) => a.code === "MAN");
  if (t.includes("bristol")) return airports.find((a) => a.code === "BRS");
  return undefined;
}

function extractPassengers(text: string): number | undefined {
  const m = text.match(/(\d+)\s*(people|passengers|pax|of us|adults|guests)/i);
  if (m) return Math.min(7, Math.max(1, parseInt(m[1]!, 10)));
  if (/\bsolo\b|\bjust me\b|\bmyself\b/i.test(text)) return 1;
  if (/\bcouple\b|two of us\b/i.test(text)) return 2;
  if (/\bfamily\b/i.test(text)) return 4;
  return undefined;
}

function extractLuggage(text: string): BookingDraft["luggage"] | undefined {
  if (/no luggage|hand.?luggage|carry.?on only|light bags?/i.test(text))
    return "light";
  if (/lots of (bags|luggage)|heavy|golf|skis|big cases/i.test(text))
    return "heavy";
  if (/luggage|bags?|cases|suitcases/i.test(text)) return "normal";
  return undefined;
}

function extractFlight(text: string): string | undefined {
  const m = text.match(/\b([A-Z]{2,3}\s?\d{1,4}[A-Z]?)\b/);
  return m ? m[1]!.replace(/\s/g, "").toUpperCase() : undefined;
}

function extractPickup(text: string): string | undefined {
  const t = lc(text);
  const cues = [
    "didcot",
    "oxford",
    "abingdon",
    "wallingford",
    "wantage",
    "thame",
    "bicester",
    "witney",
    "kidlington",
    "harwell",
    "culham",
    "blewbury",
    "grove",
    "faringdon",
  ];
  for (const c of cues) {
    if (t.includes(c)) return c.charAt(0).toUpperCase() + c.slice(1);
  }
  const m = text.match(/from\s+([A-Z][A-Za-z\s-]{2,30})/);
  return m ? m[1]!.trim() : undefined;
}

function extractDateTime(text: string): string | undefined {
  const t = lc(text);
  const now = new Date();
  const out = new Date(now);

  const timeMatch = t.match(
    /\b(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b|\b(\d{1,2}):(\d{2})\b/,
  );
  let hours: number | undefined;
  let minutes = 0;
  if (timeMatch) {
    if (timeMatch[1]) {
      hours = parseInt(timeMatch[1], 10);
      minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
      const mer = timeMatch[3];
      if (mer === "pm" && hours < 12) hours += 12;
      if (mer === "am" && hours === 12) hours = 0;
    } else if (timeMatch[4]) {
      hours = parseInt(timeMatch[4], 10);
      minutes = parseInt(timeMatch[5]!, 10);
    }
  }

  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  let dayOffset: number | undefined;
  if (/tomorrow/.test(t)) dayOffset = 1;
  else if (/today|tonight/.test(t)) dayOffset = 0;
  else {
    for (let i = 0; i < days.length; i++) {
      if (t.includes(days[i]!)) {
        const currentDay = now.getDay();
        let diff = i - currentDay;
        if (diff <= 0) diff += 7;
        if (/next\s+/.test(t) && diff < 7) diff += 7;
        dayOffset = diff;
        break;
      }
    }
  }
  const inDaysMatch = t.match(/in\s+(\d+)\s+day/);
  if (inDaysMatch) dayOffset = parseInt(inDaysMatch[1]!, 10);

  if (dayOffset === undefined && hours === undefined) return undefined;

  if (dayOffset !== undefined) out.setDate(out.getDate() + dayOffset);
  if (hours !== undefined) {
    out.setHours(hours, minutes, 0, 0);
  } else {
    // default to 06:00 for airport runs
    out.setHours(6, 0, 0, 0);
  }
  return out.toISOString();
}

export function extractIntent(text: string): BookingDraft {
  const airport = extractAirport(text);
  const draft: BookingDraft = {};
  if (airport) {
    draft.destination = airport.code;
    draft.destinationKind = "airport";
  }
  const passengers = extractPassengers(text);
  if (passengers) draft.passengers = passengers;
  const luggage = extractLuggage(text);
  if (luggage) draft.luggage = luggage;
  const flight = extractFlight(text);
  if (flight) draft.flightNumber = flight;
  const pickup = extractPickup(text);
  if (pickup) draft.pickup = pickup;
  const when = extractDateTime(text);
  if (when) draft.whenISO = when;
  return draft;
}

export function mergeDraft(
  base: BookingDraft,
  incoming: BookingDraft,
): BookingDraft {
  return {
    pickup: incoming.pickup ?? base.pickup,
    destination: incoming.destination ?? base.destination,
    destinationKind: incoming.destinationKind ?? base.destinationKind,
    whenISO: incoming.whenISO ?? base.whenISO,
    passengers: incoming.passengers ?? base.passengers,
    luggage: incoming.luggage ?? base.luggage,
    flightNumber: incoming.flightNumber ?? base.flightNumber,
    notes: incoming.notes ?? base.notes,
  };
}

function draftComplete(d: BookingDraft) {
  return !!(d.pickup && d.destination && d.whenISO && d.passengers);
}

function missingFields(d: BookingDraft): string[] {
  const missing: string[] = [];
  if (!d.pickup) missing.push("pickup");
  if (!d.destination) missing.push("destination");
  if (!d.whenISO) missing.push("when");
  if (!d.passengers) missing.push("passengers");
  return missing;
}

export function respond(
  text: string,
  previous: BookingDraft = {},
): { message: string; draft: BookingDraft; suggestions: string[]; complete: boolean } {
  const incoming = extractIntent(text);
  const draft = mergeDraft(previous, incoming);

  const lcText = lc(text);
  if (/price|cost|quote|how much|estimate/.test(lcText) && draft.destination) {
    const a = airports.find((x) => x.code === draft.destination);
    if (a) {
      return {
        message: `${a.name} from Didcot/Oxford is fixed at ${"£" + a.basePrice} (day) / ${"£" + a.nightPrice} (night, 22:00–06:00). Seven-seater, fixed price, meet-and-greet included. Shall I lock this in?`,
        draft,
        suggestions: ["Book it now", "What's the night rate?", "Add a flight number"],
        complete: draftComplete(draft),
      };
    }
  }

  if (/hi|hello|hey|good (morning|afternoon|evening)/.test(lcText) && !incoming.destination) {
    return {
      message:
        "Hi — I'm Atlas, the booking concierge. Tell me where you're flying from and I'll sort a fixed-price chauffeur. Eg: \"Heathrow T5 next Friday 6am for 5 people\".",
      draft,
      suggestions: [
        "Heathrow Friday 6am, 4 of us",
        "Gatwick tomorrow night for 6",
        "Price to Birmingham airport",
      ],
      complete: false,
    };
  }

  const missing = missingFields(draft);
  if (missing.length === 0) {
    const a = draft.destination
      ? airports.find((x) => x.code === draft.destination)
      : undefined;
    const price = a
      ? `fixed at ${"£" + (draft.whenISO && new Date(draft.whenISO).getHours() < 6 ? a.nightPrice : a.basePrice)}`
      : "price sent through separately";
    return {
      message: `Locked in — ${draft.passengers} guests from ${draft.pickup} to ${a?.name ?? draft.destination}, ${price}. ${draft.flightNumber ? `Tracking flight ${draft.flightNumber} for live pickup timing.` : "Add a flight number and I'll track it live."} Tap confirm and you'll get a WhatsApp from your driver within 60 seconds.`,
      draft,
      suggestions: ["Confirm booking", "Add a flight number", "Change pickup time"],
      complete: true,
    };
  }

  const prompts: Record<string, { msg: string; chips: string[] }> = {
    pickup: {
      msg: "Perfect. Where should I collect you from?",
      chips: ["Didcot", "Oxford city centre", "Abingdon", "Wantage"],
    },
    destination: {
      msg: "Which airport are you flying from?",
      chips: ["Heathrow", "Gatwick", "Luton", "Stansted"],
    },
    when: {
      msg: "When do you need the pickup?",
      chips: ["Tomorrow 6am", "Friday 4am", "Next Monday 9pm"],
    },
    passengers: {
      msg: "How many guests are travelling?",
      chips: ["Just me", "2 passengers", "4 passengers", "6 passengers"],
    },
  };
  const next = missing[0]!;
  const p = prompts[next]!;
  return { message: p.msg, draft, suggestions: p.chips, complete: false };
}

export const exampleQueries = [
  "Heathrow Terminal 5 next Friday 6am, 4 of us with luggage",
  "Gatwick North tomorrow 3am, 6 passengers, flight EZY2041",
  "Pickup from Oxford to Birmingham airport Sunday 7pm",
  "Quote to Manchester airport for 5 people",
];
