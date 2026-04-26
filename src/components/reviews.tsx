"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { business } from "@/lib/config";
import { SectionHeader } from "./ai-concierge";

const reviews = [
  {
    name: "Priya R.",
    route: "Oxford → Heathrow T5",
    rating: 5,
    text: "Turned up 10 minutes early, helped with three giant cases, and made my 4:30am run feel civilised. Water, USB chargers, calm driving. I've found my airport car.",
  },
  {
    name: "James & Hannah",
    route: "Didcot → Gatwick",
    rating: 5,
    text: "Six of us + luggage for a family holiday — the 7-seater swallowed everything. AI booking was genuinely fun; quoted the same as three Ubers combined, but with leather seats.",
  },
  {
    name: "Dr. Ahmed K.",
    route: "Didcot → Birmingham Airport",
    rating: 5,
    text: "Got stuck in a meeting overrun. The system re-timed my pickup automatically when my flight shifted. I didn't lift a finger. Brilliant.",
  },
  {
    name: "The Walshes",
    route: "Wantage → Bristol",
    rating: 5,
    text: "Infant seat ready, boot space for the pram, and a driver who actually knew not to wake a sleeping toddler. Rebooking already.",
  },
  {
    name: "Oliver T.",
    route: "Oxford → Manchester",
    rating: 5,
    text: "Long-distance transfer, zero drama. Better than the train with five bags. Will absolutely use again for the return.",
  },
  {
    name: "Sophie M.",
    route: "Didcot → Heathrow",
    rating: 5,
    text: "The voice booking thing is a gimmick — except it works. I was out the door in under a minute. Driver was on WhatsApp 30 seconds later.",
  },
];

export function Reviews() {
  return (
    <section id="reviews" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader
          eyebrow="Reviews"
          title={
            <>
              {business.rating} from{" "}
              <span className="text-gradient-accent">
                {business.reviewsCount}
              </span>{" "}
              real rides.
            </>
          }
          subtitle={`${business.ridesThisYear}+ transfers so far this year alone — and not one late pickup.`}
        />

        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((r, i) => (
            <motion.div
              key={r.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl p-6 relative"
            >
              <Quote
                size={28}
                className="absolute -top-3 left-5 text-accent/60"
                strokeWidth={1.5}
              />
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={13}
                    className="fill-accent-3 text-accent-3"
                  />
                ))}
              </div>
              <p className="text-sm text-white/75 leading-relaxed">
                {r.text}
              </p>
              <div className="mt-5 pt-4 border-t border-white/5">
                <div className="text-sm font-medium">{r.name}</div>
                <div className="text-[11px] text-white/40 mt-0.5">
                  {r.route}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
