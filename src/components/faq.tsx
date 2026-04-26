"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./ai-concierge";

const qa = [
  {
    q: "Is it really a fixed price?",
    a: "Yes. The quote you see is the quote you pay. No traffic surcharges, no waiting fees, no sneaky airport pickup levies. Only exception: Christmas Eve–Jan 2nd carry a 25% holiday uplift which we show you before booking.",
  },
  {
    q: "How far in advance do I need to book?",
    a: "Ideally 24 hours for early-morning airport runs. We can often squeeze in same-day transfers — hit the WhatsApp button and we'll tell you in 60 seconds.",
  },
  {
    q: "What happens if my flight is delayed?",
    a: "If you gave us a flight number, our system re-times your pickup automatically. If we're already on the road, we'll loop and grab a coffee — no charge. You just walk out of arrivals to your car.",
  },
  {
    q: "Do you take card?",
    a: "Card, Apple Pay, Google Pay, bank transfer or cash. We charge after the ride — nothing taken at booking.",
  },
  {
    q: "Can you do long-distance or out-of-area pickups?",
    a: "Yes — as long as the pickup or drop-off is in Oxfordshire we'll take you anywhere in the UK. Longer runs are often our favourite.",
  },
  {
    q: "What about child seats?",
    a: "Free. Infant (rear-facing), toddler (forward-facing) and booster all available. Mention ages in notes at booking.",
  },
  {
    q: "Is the AI assistant actually useful or just a gimmick?",
    a: "Useful. It parses flight numbers, dates, group sizes and terminals from plain English, pre-fills the form and times your pickup around traffic. You can still book the old-fashioned way — but most guests don't.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative py-24 md:py-32">
      <div className="max-w-4xl mx-auto px-6">
        <SectionHeader
          eyebrow="FAQ"
          title={
            <>
              Everything{" "}
              <span className="text-gradient-accent">people ask</span>.
            </>
          }
        />
        <div className="mt-12 space-y-3">
          {qa.map((item, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.03 }}
                className={cn(
                  "glass rounded-2xl overflow-hidden",
                  isOpen && "bg-white/[0.06]",
                )}
              >
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm md:text-base font-medium">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0"
                  >
                    <Plus size={16} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-0 text-sm text-white/65 leading-relaxed">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
