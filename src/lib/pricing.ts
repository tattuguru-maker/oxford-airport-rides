import { airports, type Airport } from "./config";

export type PriceEstimate = {
  base: number;
  nightSurcharge: number;
  christmasSurcharge: number;
  luggageSurcharge: number;
  total: number;
  currency: "GBP";
  priceValidMinutes: number;
  reasoning: string[];
};

export function airportByCode(code: string): Airport | undefined {
  return airports.find((a) => a.code === code);
}

function isChristmasPeriod(d: Date) {
  const m = d.getMonth();
  const day = d.getDate();
  return (m === 11 && day >= 24) || (m === 0 && day <= 2);
}

export function estimatePrice(params: {
  airportCode?: string;
  whenISO?: string;
  passengers?: number;
  luggage?: "light" | "normal" | "heavy";
  distanceMilesOverride?: number;
}): PriceEstimate | null {
  const a = params.airportCode ? airportByCode(params.airportCode) : undefined;
  if (!a && !params.distanceMilesOverride) return null;

  const d = params.whenISO ? new Date(params.whenISO) : new Date();
  const night = d.getHours() < 6 || d.getHours() >= 22;
  const christmas = isChristmasPeriod(d);

  const reasoning: string[] = [];
  let base: number;
  if (a) {
    base = a.basePrice;
    reasoning.push(`${a.name} fixed rate: £${a.basePrice}`);
  } else {
    const miles = params.distanceMilesOverride ?? 30;
    base = Math.max(55, Math.round(miles * 2.4 + 20));
    reasoning.push(`${miles} mi distance estimate: £${base}`);
  }

  let nightSurcharge = 0;
  if (night) {
    nightSurcharge = a ? a.nightPrice - a.basePrice : Math.round(base * 0.2);
    reasoning.push(`Night (22:00–06:00) surcharge: +£${nightSurcharge}`);
  }

  let christmasSurcharge = 0;
  if (christmas) {
    christmasSurcharge = Math.round(base * 0.25);
    reasoning.push(`Christmas period surcharge: +£${christmasSurcharge}`);
  }

  let luggageSurcharge = 0;
  if (params.luggage === "heavy") {
    luggageSurcharge = 15;
    reasoning.push(`Heavy luggage (roof box likely): +£${luggageSurcharge}`);
  }

  const total = base + nightSurcharge + christmasSurcharge + luggageSurcharge;
  reasoning.push(`Fixed total for up to 7 guests, no surge.`);

  return {
    base,
    nightSurcharge,
    christmasSurcharge,
    luggageSurcharge,
    total,
    currency: "GBP",
    priceValidMinutes: 60,
    reasoning,
  };
}
