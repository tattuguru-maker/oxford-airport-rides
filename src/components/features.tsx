"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Bot,
  Plane,
  PoundSterling,
  MessageCircle,
  Baby,
  Music,
} from "lucide-react";
import { SectionHeader } from "./ai-concierge";

const items = [
  {
    icon: <PoundSterling size={18} />,
    title: "Fixed price. Always.",
    body: "No surge. No waiting-time meter. The number you see is the number you pay.",
  },
  {
    icon: <Bot size={18} />,
    title: "AI-assisted everything",
    body: "From natural-language booking to smart pickup timing and flight tracking — booking feels like texting a mate.",
  },
  {
    icon: <Plane size={18} />,
    title: "Live flight tracking",
    body: "Drop your flight number and we auto-shift your pickup if the flight delays. Even at 3am.",
  },
  {
    icon: <ShieldCheck size={18} />,
    title: "One trusted driver",
    body: "Owner-driven. DBS-checked. 9 years on Oxfordshire's roads. No rotating strangers.",
  },
  {
    icon: <Clock size={18} />,
    title: "24/7 real availability",
    body: "Early flights are our bread and butter. 4am Heathrow run? We're awake before you are.",
  },
  {
    icon: <MessageCircle size={18} />,
    title: "WhatsApp everything",
    body: "Live driver location, ETA, tracking link — right on your phone. No dodgy app required.",
  },
  {
    icon: <Baby size={18} />,
    title: "Family-ready",
    body: "Free child seats (infant to booster), quiet ride, snacks for the kids. Pram fits easily.",
  },
  {
    icon: <Music size={18} />,
    title: "Your vibe",
    body: "Pick the playlist or the silence. Climate zone per row. USB-C + wireless Qi onboard.",
  },
];

export function Features() {
  return (
    <section id="why" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader
          eyebrow="Why us"
          title={
            <>
              One driver.{" "}
              <span className="text-gradient-accent">Eight seats of standards.</span>
            </>
          }
          subtitle="Big firms treat you like a number. Taxi apps treat you like a margin. We treat you like we'd treat a neighbour — because in Didcot, you probably are one."
        />

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.03 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl p-5 h-full"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/30 via-accent-2/20 to-transparent flex items-center justify-center">
                {f.icon}
              </div>
              <div className="mt-4 font-medium">{f.title}</div>
              <div className="mt-2 text-xs text-white/55 leading-relaxed">
                {f.body}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
