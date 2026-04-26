"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { vehicle } from "@/lib/config";
import { SectionHeader } from "./ai-concierge";

export function Fleet() {
  return (
    <section id="fleet" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader
          eyebrow="The ride"
          title={
            <>
              One seriously kitted-out{" "}
              <span className="text-gradient-accent">7-seater.</span>
            </>
          }
          subtitle="A full-size executive MPV — room for seven adults, seven big cases, and the kitchen sink. No squashing the in-laws in the middle row."
        />

        <div className="mt-14 grid lg:grid-cols-2 gap-8 items-center">
          {/* Illustration side */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8 }}
            className="relative aspect-[4/3] rounded-[32px] overflow-hidden glass-strong"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-transparent to-accent-2/20" />
            <CarIllustration />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-white/70">
              <span className="px-3 py-1.5 rounded-full glass">Executive MPV · 7 seats</span>
              <span className="px-3 py-1.5 rounded-full glass">Euro 6 · quiet cabin</span>
            </div>
          </motion.div>

          {/* Specs */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8 }}
          >
            <div className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-semibold">
              {vehicle.name}
            </div>
            <p className="text-sm text-white/55 mt-3 max-w-md">
              {vehicle.make}. Up to {vehicle.seats} passengers with room for{" "}
              {vehicle.luggage}. Every ride starts with a fresh valet, cold water, and a fully-charged cabin.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-3">
              {vehicle.features.map((f) => (
                <li
                  key={f}
                  className="glass rounded-2xl px-4 py-3 flex items-center gap-3 text-sm"
                >
                  <span className="w-6 h-6 rounded-full bg-success/20 text-success flex items-center justify-center">
                    <Check size={12} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function CarIllustration() {
  // Minimal SVG 7-seater silhouette — premium, monochrome, glassy
  return (
    <svg
      viewBox="0 0 600 450"
      className="absolute inset-0 w-full h-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.03" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f5dff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#40dcff" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#6f5dff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#6f5dff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="240" r="240" fill="url(#glow)" />
      {/* ground shadow */}
      <ellipse cx="300" cy="370" rx="240" ry="14" fill="rgba(0,0,0,0.35)" />
      {/* body */}
      <path
        d="M80 300 C 80 230, 120 180, 180 165 L 300 140 C 360 130, 450 160, 500 210 L 530 270 C 540 290, 540 310, 530 320 L 80 320 C 70 315, 70 305, 80 300 Z"
        fill="url(#body)"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="1.5"
      />
      {/* greenhouse */}
      <path
        d="M165 205 L 305 160 C 360 155, 430 180, 460 215 L 430 240 L 170 240 Z"
        fill="url(#glass)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      {/* window dividers (7-seater rows) */}
      <line x1="230" y1="165" x2="230" y2="240" stroke="rgba(255,255,255,0.18)" />
      <line x1="300" y1="160" x2="300" y2="240" stroke="rgba(255,255,255,0.18)" />
      <line x1="370" y1="165" x2="370" y2="240" stroke="rgba(255,255,255,0.18)" />
      {/* door lines */}
      <line x1="245" y1="240" x2="245" y2="315" stroke="rgba(255,255,255,0.14)" />
      <line x1="330" y1="240" x2="330" y2="315" stroke="rgba(255,255,255,0.14)" />
      <line x1="410" y1="240" x2="410" y2="315" stroke="rgba(255,255,255,0.14)" />
      {/* wheels */}
      <circle cx="180" cy="325" r="32" fill="#0a0c14" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <circle cx="180" cy="325" r="14" fill="rgba(255,255,255,0.08)" />
      <circle cx="460" cy="325" r="32" fill="#0a0c14" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <circle cx="460" cy="325" r="14" fill="rgba(255,255,255,0.08)" />
      {/* headlight */}
      <ellipse cx="515" cy="265" rx="14" ry="5" fill="rgba(255,255,255,0.8)" />
      {/* taillight */}
      <rect x="78" y="260" width="10" height="14" rx="2" fill="#ff6b6b" opacity="0.7" />
    </svg>
  );
}
