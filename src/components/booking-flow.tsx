"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import {
  MapPin,
  Plane,
  Calendar,
  Users,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  PlaneTakeoff,
  PlaneLanding,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { cn, formatGBP } from "@/lib/utils";
import { airports, pickupAreas, type Airport } from "@/lib/config";
import { SectionHeader } from "./ai-concierge";
import type { BookingDraft } from "@/lib/ai";
import type { PriceEstimate } from "@/lib/pricing";

type Direction = "to-airport" | "from-airport";
type Luggage = "light" | "normal" | "heavy";

type State = {
  direction: Direction;
  airportCode: string;
  pickup: string;
  dropoff: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
  passengers: number;
  luggage: Luggage;
  flightNumber: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
};

const STEPS = [
  "Direction",
  "Airport",
  "Locations",
  "When",
  "Group",
  "Flight",
  "Contact",
  "Review",
] as const;

const INITIAL_STATE: State = {
  direction: "to-airport",
  airportCode: "LHR",
  pickup: "Didcot",
  dropoff: "",
  date: "",
  time: "06:00",
  passengers: 2,
  luggage: "normal",
  flightNumber: "",
  name: "",
  phone: "",
  email: "",
  notes: "",
};

function tomorrowISODate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function BookingFlow() {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<State>(INITIAL_STATE);
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [estimating, setEstimating] = useState(false);

  // Populate date on client only (avoids SSR/locale hydration drift)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((s) => (s.date ? s : { ...s, date: tomorrowISODate() }));
  }, []);

  // Listen for drafts pushed by AI concierge
  useEffect(() => {
    const onDraft = (e: Event) => {
      const d = (e as CustomEvent<BookingDraft>).detail;
      setState((s) => applyDraft(s, d));
      // jump to review
      setStep(STEPS.length - 1);
    };
    window.addEventListener("ai:draft", onDraft as EventListener);
    return () => window.removeEventListener("ai:draft", onDraft as EventListener);
  }, []);

  const whenISO = useMemo(() => {
    try {
      return new Date(`${state.date}T${state.time}:00`).toISOString();
    } catch {
      return undefined;
    }
  }, [state.date, state.time]);

  // Live estimate when key inputs change
  useEffect(() => {
    let active = true;
    async function run() {
      if (!state.airportCode || !whenISO) return;
      setEstimating(true);
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          airportCode: state.airportCode,
          whenISO,
          passengers: state.passengers,
          luggage: state.luggage,
        }),
      });
      if (res.ok && active) {
        setEstimate((await res.json()) as PriceEstimate);
      }
      if (active) setEstimating(false);
    }
    run();
    return () => {
      active = false;
    };
  }, [state.airportCode, whenISO, state.passengers, state.luggage]);

  const airport = airports.find((a) => a.code === state.airportCode);

  function set<K extends keyof State>(k: K, v: State[K]) {
    setState((s) => ({ ...s, [k]: v }));
  }

  const canNext = validateStep(step, state);

  async function submit() {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitting(false);
    setSubmitted(true);
  }

  return (
    <section id="book" className="relative py-24 md:py-32 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader
          eyebrow="Book a transfer"
          title={
            <>
              Your chauffeur.{" "}
              <span className="text-gradient-accent">Eight steps. No app.</span>
            </>
          }
          subtitle="Fixed price, seven seats, and a real person behind the wheel. Fill this in (or use the AI above to skip straight to review)."
        />

        <div className="mt-12 grid lg:grid-cols-[1fr_360px] gap-6">
          {/* Main card */}
          <div className="glass-strong rounded-[28px] p-6 md:p-10 relative overflow-hidden">
            <StepProgress step={step} total={STEPS.length} labels={STEPS} />

            <AnimatePresence mode="wait">
              {submitted ? (
                <Confirmation key="done" state={state} estimate={estimate} />
              ) : (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-10 min-h-[280px]"
                >
                  {step === 0 && (
                    <StepDirection
                      value={state.direction}
                      onChange={(v) => set("direction", v)}
                    />
                  )}
                  {step === 1 && (
                    <StepAirport
                      value={state.airportCode}
                      onChange={(v) => set("airportCode", v)}
                    />
                  )}
                  {step === 2 && (
                    <StepLocations
                      state={state}
                      set={set}
                      airport={airport}
                    />
                  )}
                  {step === 3 && (
                    <StepWhen
                      date={state.date}
                      time={state.time}
                      onDate={(v) => set("date", v)}
                      onTime={(v) => set("time", v)}
                    />
                  )}
                  {step === 4 && (
                    <StepGroup
                      passengers={state.passengers}
                      luggage={state.luggage}
                      onPassengers={(v) => set("passengers", v)}
                      onLuggage={(v) => set("luggage", v)}
                    />
                  )}
                  {step === 5 && (
                    <StepFlight
                      flight={state.flightNumber}
                      onFlight={(v) => set("flightNumber", v)}
                      onApplyPickup={(iso) => {
                        const d = new Date(iso);
                        set("date", d.toISOString().slice(0, 10));
                        set(
                          "time",
                          `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
                        );
                      }}
                    />
                  )}
                  {step === 6 && (
                    <StepContact
                      state={state}
                      set={set}
                    />
                  )}
                  {step === 7 && (
                    <StepReview state={state} estimate={estimate} airport={airport} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {!submitted && (
              <div className="mt-10 flex items-center justify-between gap-3">
                <button
                  onClick={() => setStep(Math.max(0, step - 1))}
                  disabled={step === 0}
                  className="px-4 py-2.5 rounded-full text-sm text-white/70 disabled:opacity-30 hover:bg-white/5 transition-colors inline-flex items-center gap-1.5"
                >
                  <ArrowLeft size={14} /> Back
                </button>
                {step < STEPS.length - 1 ? (
                  <button
                    onClick={() => canNext && setStep(step + 1)}
                    disabled={!canNext}
                    className="group px-6 py-3 rounded-full bg-white text-black text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed shine inline-flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ) : (
                  <button
                    onClick={submit}
                    disabled={submitting || !canNext}
                    className="group px-6 py-3 rounded-full bg-gradient-to-r from-accent-3 via-accent to-accent-2 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={15} className="animate-spin" /> Confirming…
                      </>
                    ) : (
                      <>
                        Confirm booking <Check size={15} />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Side summary */}
          <aside>
            <SideSummary
              state={state}
              airport={airport}
              estimate={estimate}
              estimating={estimating}
            />
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ---------- Steps ---------- */

function StepProgress({
  step,
  total,
  labels,
}: {
  step: number;
  total: number;
  labels: readonly string[];
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/40">
        <span>
          Step {Math.min(step + 1, total)} of {total}
        </span>
        <span>{labels[Math.min(step, total - 1)]}</span>
      </div>
      <div className="mt-3 h-1 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-accent-3 via-accent to-accent-2"
          initial={false}
          animate={{ width: `${((step + 1) / total) * 100}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

function StepTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <h3 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-semibold text-gradient">
        {title}
      </h3>
      {subtitle && (
        <p className="text-sm text-white/55 mt-2 max-w-xl">{subtitle}</p>
      )}
    </div>
  );
}

function StepDirection({
  value,
  onChange,
}: {
  value: Direction;
  onChange: (v: Direction) => void;
}) {
  const opts: { key: Direction; title: string; sub: string; icon: React.ReactNode }[] = [
    {
      key: "to-airport",
      title: "Airport drop-off",
      sub: "Pickup from Oxfordshire, drop at terminal doors",
      icon: <PlaneTakeoff size={22} />,
    },
    {
      key: "from-airport",
      title: "Airport pickup",
      sub: "Meet & greet at arrivals, luggage into boot",
      icon: <PlaneLanding size={22} />,
    },
  ];
  return (
    <>
      <StepTitle title="Which direction?" subtitle="Drop-offs get priority on long-distance and early-morning slots." />
      <div className="grid md:grid-cols-2 gap-4">
        {opts.map((o) => (
          <motion.button
            key={o.key}
            whileHover={{ y: -3 }}
            onClick={() => onChange(o.key)}
            className={cn(
              "text-left glass rounded-2xl p-5 transition-all relative overflow-hidden",
              value === o.key
                ? "ring-2 ring-accent-2/60 bg-white/10"
                : "hover:bg-white/[0.07]",
            )}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/30 to-accent-2/30 flex items-center justify-center">
                {o.icon}
              </div>
              <div className="flex-1">
                <div className="font-medium">{o.title}</div>
                <div className="text-xs text-white/55 mt-1">{o.sub}</div>
              </div>
              {value === o.key && (
                <div className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center">
                  <Check size={12} />
                </div>
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </>
  );
}

function StepAirport({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <>
      <StepTitle
        title="Which airport?"
        subtitle="Tap to select. Prices are fixed and include meet-and-greet."
      />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {airports.map((a) => (
          <motion.button
            key={a.code}
            whileHover={{ y: -2 }}
            onClick={() => onChange(a.code)}
            className={cn(
              "text-left glass rounded-2xl p-4 transition-all",
              value === a.code
                ? "ring-2 ring-accent-2/60 bg-white/10"
                : "hover:bg-white/[0.07]",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/40">
                  {a.code}
                </div>
                <div className="text-sm font-medium mt-0.5">{a.name}</div>
                <div className="text-[11px] text-white/40 mt-1">
                  {a.distanceMiles} mi · {a.driveMinutes} min
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-semibold font-[family-name:var(--font-display)]">
                  {formatGBP(a.basePrice)}
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </>
  );
}

function StepLocations({
  state,
  set,
  airport,
}: {
  state: State;
  set: <K extends keyof State>(k: K, v: State[K]) => void;
  airport?: Airport;
}) {
  const toAirport = state.direction === "to-airport";
  return (
    <>
      <StepTitle
        title="Where from / to?"
        subtitle={toAirport ? "Pick your collection point. Anywhere in Oxfordshire is in-area." : "Tell me where to drop you after arrivals."}
      />
      <div className="grid md:grid-cols-2 gap-4">
        {toAirport ? (
          <>
            <LocationInput
              icon={<MapPin size={16} />}
              label="Pickup"
              value={state.pickup}
              onChange={(v) => set("pickup", v)}
              suggestions={pickupAreas as readonly string[]}
              placeholder="Your street, postcode or village"
            />
            <LocationInput
              icon={<Plane size={16} />}
              label="Destination"
              value={airport ? `${airport.name} (${airport.code})` : ""}
              onChange={() => undefined}
              readOnly
              suggestions={[]}
              placeholder=""
            />
          </>
        ) : (
          <>
            <LocationInput
              icon={<Plane size={16} />}
              label="Pickup"
              value={airport ? `${airport.name} (${airport.code}) – arrivals` : ""}
              onChange={() => undefined}
              readOnly
              suggestions={[]}
              placeholder=""
            />
            <LocationInput
              icon={<MapPin size={16} />}
              label="Drop-off"
              value={state.dropoff}
              onChange={(v) => set("dropoff", v)}
              suggestions={pickupAreas as readonly string[]}
              placeholder="Hotel, home, postcode"
            />
          </>
        )}
      </div>
    </>
  );
}

function LocationInput({
  icon,
  label,
  value,
  onChange,
  placeholder,
  suggestions,
  readOnly,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  suggestions: readonly string[];
  readOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const matches = suggestions.filter((s) =>
    value ? s.toLowerCase().includes(value.toLowerCase()) : true,
  );
  return (
    <div className="relative">
      <label className="text-[10px] uppercase tracking-[0.2em] text-white/40">
        {label}
      </label>
      <div className="mt-2 glass rounded-2xl px-4 py-3 flex items-center gap-3">
        <span className="text-white/60">{icon}</span>
        <input
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/30 py-1"
        />
      </div>
      {open && !readOnly && matches.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute z-10 top-full left-0 right-0 mt-2 glass-strong rounded-2xl p-1.5 max-h-64 overflow-auto"
        >
          {matches.slice(0, 8).map((m) => (
            <button
              key={m}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(m);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-white/10 flex items-center gap-2"
            >
              <MapPin size={13} className="text-white/40" />
              {m}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function StepWhen({
  date,
  time,
  onDate,
  onTime,
}: {
  date: string;
  time: string;
  onDate: (v: string) => void;
  onTime: (v: string) => void;
}) {
  const quickTimes = ["04:00", "05:00", "06:00", "09:00", "13:00", "18:00", "22:00"];
  return (
    <>
      <StepTitle
        title="When do you need us?"
        subtitle="We operate 24/7. Before 06:00 and after 22:00 carry a small night rate."
      />
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Date
          </label>
          <div className="mt-2 glass rounded-2xl px-4 py-3 flex items-center gap-3">
            <Calendar size={16} className="text-white/60" />
            <input
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => onDate(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm py-1 [color-scheme:dark]"
            />
          </div>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Pickup time
          </label>
          <div className="mt-2 glass rounded-2xl px-4 py-3 flex items-center gap-3">
            <input
              type="time"
              value={time}
              onChange={(e) => onTime(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm py-1 [color-scheme:dark]"
            />
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {quickTimes.map((t) => (
          <button
            key={t}
            onClick={() => onTime(t)}
            className={cn(
              "text-xs px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/5",
              time === t && "bg-white text-black border-white",
            )}
          >
            {t}
          </button>
        ))}
      </div>
    </>
  );
}

function StepGroup({
  passengers,
  luggage,
  onPassengers,
  onLuggage,
}: {
  passengers: number;
  luggage: Luggage;
  onPassengers: (v: number) => void;
  onLuggage: (v: Luggage) => void;
}) {
  return (
    <>
      <StepTitle
        title="Your group"
        subtitle="Up to 7 in one go. Luggage affects roof-box prep, not price."
      />
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Passengers
          </label>
          <div className="mt-2 glass rounded-2xl p-3 flex items-center gap-1">
            {Array.from({ length: 7 }).map((_, i) => {
              const n = i + 1;
              const active = passengers === n;
              return (
                <button
                  key={n}
                  onClick={() => onPassengers(n)}
                  className={cn(
                    "flex-1 h-11 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1",
                    active
                      ? "bg-white text-black"
                      : "hover:bg-white/5 text-white/70",
                  )}
                >
                  <Users size={13} /> {n}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Luggage
          </label>
          <div className="mt-2 glass rounded-2xl p-3 grid grid-cols-3 gap-1">
            {([
              { key: "light", label: "Light", sub: "Carry-on" },
              { key: "normal", label: "Normal", sub: "1 case each" },
              { key: "heavy", label: "Heavy", sub: "Skis, golf, big cases" },
            ] as const).map((l) => (
              <button
                key={l.key}
                onClick={() => onLuggage(l.key)}
                className={cn(
                  "py-2.5 rounded-xl text-xs transition-all flex flex-col items-center justify-center gap-1",
                  luggage === l.key
                    ? "bg-white text-black"
                    : "hover:bg-white/5 text-white/70",
                )}
              >
                <Briefcase size={13} />
                <span className="font-medium">{l.label}</span>
                <span className="text-[10px] opacity-60">{l.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function StepFlight({
  flight,
  onFlight,
  onApplyPickup,
}: {
  flight: string;
  onFlight: (v: string) => void;
  onApplyPickup: (iso: string) => void;
}) {
  const [lookup, setLookup] = useState<null | {
    status: string;
    airportName: string;
    scheduledDeparture: string;
    delayMinutes: number;
    suggestedPickupISO: string;
    reasoning: string[];
  }>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function track() {
    setError(null);
    setLookup(null);
    if (!flight) return;
    setLoading(true);
    const res = await fetch(`/api/flight?flight=${encodeURIComponent(flight)}`);
    setLoading(false);
    if (!res.ok) {
      setError("Hmm — that doesn't look like a valid flight code.");
      return;
    }
    setLookup(await res.json());
  }

  return (
    <>
      <StepTitle
        title="Flight number (optional)"
        subtitle="Skip if you don't have one. With a flight number we'll auto-adjust your pickup if the flight shifts."
      />
      <div className="glass rounded-2xl p-4 flex items-center gap-3">
        <Plane size={16} className="text-white/60" />
        <input
          value={flight}
          onChange={(e) => onFlight(e.target.value.toUpperCase())}
          placeholder="e.g. BA238, EZY2041"
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/30 font-mono tracking-wider"
        />
        <button
          onClick={track}
          disabled={loading || !flight}
          className="text-xs px-3 py-1.5 rounded-full bg-white text-black disabled:opacity-40 inline-flex items-center gap-1.5"
        >
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          Track it
        </button>
      </div>
      {error && <p className="mt-3 text-xs text-danger/90">{error}</p>}
      <AnimatePresence>
        {lookup && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 glass rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-white/40 uppercase tracking-wider">
                  {flight}
                </div>
                <div className="text-base font-medium mt-1">{lookup.airportName}</div>
              </div>
              <div
                className={cn(
                  "text-xs px-2 py-1 rounded-full",
                  lookup.status === "on-time"
                    ? "bg-success/20 text-success"
                    : "bg-danger/20 text-danger",
                )}
              >
                {lookup.status}
                {lookup.delayMinutes > 0 ? ` +${lookup.delayMinutes}m` : ""}
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-white/60">
              {lookup.reasoning.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-accent-2 shrink-0">·</span>
                  {r}
                </li>
              ))}
            </ul>
            <button
              onClick={() => onApplyPickup(lookup.suggestedPickupISO)}
              className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-accent via-accent-2 to-accent text-sm font-medium"
            >
              Use recommended pickup: {format(new Date(lookup.suggestedPickupISO), "EEE HH:mm")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function StepContact({
  state,
  set,
}: {
  state: State;
  set: <K extends keyof State>(k: K, v: State[K]) => void;
}) {
  return (
    <>
      <StepTitle
        title="Your contact details"
        subtitle="We'll send the driver's name, number and live location 1 hour before pickup."
      />
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Full name">
          <input
            value={state.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="First & last name"
            className="w-full bg-transparent outline-none text-sm placeholder:text-white/30"
          />
        </Field>
        <Field label="Mobile">
          <input
            value={state.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="UK mobile preferred"
            inputMode="tel"
            className="w-full bg-transparent outline-none text-sm placeholder:text-white/30"
          />
        </Field>
        <Field label="Email (optional)">
          <input
            value={state.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="For the receipt"
            inputMode="email"
            className="w-full bg-transparent outline-none text-sm placeholder:text-white/30"
          />
        </Field>
        <Field label="Notes (optional)">
          <input
            value={state.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Child seats, preferred route, etc."
            className="w-full bg-transparent outline-none text-sm placeholder:text-white/30"
          />
        </Field>
      </div>
    </>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.2em] text-white/40">
        {label}
      </label>
      <div className="mt-2 glass rounded-2xl px-4 py-3">{children}</div>
    </div>
  );
}

function StepReview({
  state,
  estimate,
  airport,
}: {
  state: State;
  estimate: PriceEstimate | null;
  airport?: Airport;
}) {
  const when = new Date(`${state.date}T${state.time}`);
  return (
    <>
      <StepTitle
        title="One final look"
        subtitle="Check the details. You'll get a WhatsApp from your driver within 60 seconds of confirming."
      />
      <div className="grid md:grid-cols-2 gap-4">
        <ReviewRow label="Direction" value={state.direction === "to-airport" ? "Drop-off" : "Pickup"} />
        <ReviewRow label="Airport" value={airport ? `${airport.name} (${airport.code})` : state.airportCode} />
        <ReviewRow
          label={state.direction === "to-airport" ? "From" : "To"}
          value={state.direction === "to-airport" ? state.pickup : state.dropoff}
        />
        <ReviewRow
          label="Date & time"
          value={format(when, "EEEE d MMMM · HH:mm")}
        />
        <ReviewRow label="Passengers" value={`${state.passengers} · luggage ${state.luggage}`} />
        {state.flightNumber && (
          <ReviewRow label="Flight" value={state.flightNumber} />
        )}
        <ReviewRow label="Contact" value={`${state.name || "—"} · ${state.phone || "—"}`} />
        {estimate && (
          <ReviewRow
            label="Fixed total"
            value={formatGBP(estimate.total)}
            highlight
          />
        )}
      </div>
      <div className="mt-6 glass rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck size={18} className="text-success shrink-0 mt-0.5" />
        <p className="text-xs text-white/60 leading-relaxed">
          Nothing&apos;s charged yet. Your driver will confirm personally over WhatsApp. Cancel free up to 2 hours before pickup.
        </p>
      </div>
    </>
  );
}

function ReviewRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "glass rounded-2xl px-4 py-3",
        highlight && "ring-1 ring-accent-2/40",
      )}
    >
      <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">
        {label}
      </div>
      <div
        className={cn(
          "mt-1 text-sm font-medium",
          highlight && "text-gradient-accent text-lg font-[family-name:var(--font-display)]",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function Confirmation({
  state,
  estimate,
}: {
  state: State;
  estimate: PriceEstimate | null;
}) {
  const [reference] = useState(() =>
    `OXR-${Date.now().toString(36).toUpperCase().slice(-6)}`,
  );
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="py-12 text-center"
    >
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-success via-accent-2 to-accent mx-auto flex items-center justify-center">
        <Check size={26} className="text-white" />
      </div>
      <h3 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-semibold text-gradient">
        Booked, {state.name?.split(" ")[0] || "friend"}!
      </h3>
      <p className="mt-3 text-white/60 max-w-md mx-auto">
        Your driver will WhatsApp you within 60 seconds to confirm.
        {estimate && (
          <>
            {" "}Fixed price <strong className="text-white">{formatGBP(estimate.total)}</strong>, payable to the driver after the ride.
          </>
        )}
      </p>
      <div className="mt-6 text-xs text-white/40">
        Reference: <span className="font-mono">{reference}</span>
      </div>
    </motion.div>
  );
}

/* ---------- Side summary ---------- */

function SideSummary({
  state,
  airport,
  estimate,
  estimating,
}: {
  state: State;
  airport?: Airport;
  estimate: PriceEstimate | null;
  estimating: boolean;
}) {
  return (
    <div className="lg:sticky lg:top-28 glass-strong rounded-[28px] p-6">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">
          Live estimate
        </div>
        <AnimatePresence>
          {estimating && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-white/40 flex items-center gap-1"
            >
              <Loader2 size={10} className="animate-spin" /> calculating
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3">
        {estimate ? (
          <motion.div
            key={estimate.total}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="font-[family-name:var(--font-display)] text-5xl md:text-6xl font-semibold text-gradient">
              {formatGBP(estimate.total)}
            </div>
            <div className="mt-1 text-xs text-white/50">
              Fixed · valid for {estimate.priceValidMinutes} min · incl. meet & greet
            </div>
          </motion.div>
        ) : (
          <div className="h-16 rounded-xl bg-white/5 animate-pulse" />
        )}
      </div>

      <div className="mt-6 space-y-3 text-sm">
        {airport && (
          <SummaryLine
            icon={<Plane size={14} />}
            label="Route"
            value={
              state.direction === "to-airport"
                ? `${state.pickup || "Didcot"} → ${airport.code}`
                : `${airport.code} → ${state.dropoff || "—"}`
            }
          />
        )}
        <SummaryLine
          icon={<Calendar size={14} />}
          label="When"
          value={
            state.date
              ? format(new Date(`${state.date}T${state.time}`), "EEE d MMM · HH:mm")
              : "Select a date"
          }
        />
        <SummaryLine
          icon={<Users size={14} />}
          label="Passengers"
          value={`${state.passengers} · ${state.luggage} luggage`}
        />
        {state.flightNumber && (
          <SummaryLine
            icon={<Sparkles size={14} />}
            label="Flight"
            value={state.flightNumber}
          />
        )}
      </div>

      {estimate && estimate.reasoning.length > 0 && (
        <div className="mt-6 pt-5 border-t border-white/5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-2">
            How we got there
          </div>
          <ul className="space-y-1.5 text-xs text-white/55">
            {estimate.reasoning.map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-accent-2 shrink-0">·</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SummaryLine({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/60 shrink-0">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">
          {label}
        </div>
        <div className="text-sm truncate">{value}</div>
      </div>
    </div>
  );
}

/* ---------- Helpers ---------- */

function validateStep(step: number, s: State): boolean {
  switch (step) {
    case 0:
      return !!s.direction;
    case 1:
      return !!s.airportCode;
    case 2:
      return s.direction === "to-airport" ? !!s.pickup : !!s.dropoff;
    case 3:
      return !!s.date && !!s.time;
    case 4:
      return s.passengers > 0 && !!s.luggage;
    case 5:
      return true; // flight optional
    case 6:
      return s.name.trim().length > 1 && s.phone.trim().length >= 7;
    case 7:
      return true;
    default:
      return true;
  }
}

function applyDraft(s: State, d: BookingDraft): State {
  const out = { ...s };
  if (d.destination) {
    const airport = airports.find((a) => a.code === d.destination);
    if (airport) out.airportCode = airport.code;
  }
  if (d.pickup) out.pickup = d.pickup;
  if (d.whenISO) {
    const dt = new Date(d.whenISO);
    out.date = dt.toISOString().slice(0, 10);
    out.time = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
  }
  if (d.passengers) out.passengers = d.passengers;
  if (d.luggage) out.luggage = d.luggage;
  if (d.flightNumber) out.flightNumber = d.flightNumber;
  return out;
}
