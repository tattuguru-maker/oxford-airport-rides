"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Plane, ArrowRight } from "lucide-react";
import { airports } from "@/lib/config";
import { formatGBP, formatDuration } from "@/lib/utils";
import { SectionHeader } from "./ai-concierge";

export function AirportsGrid() {
  return (
    <section id="airports" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader
          eyebrow="Fixed prices"
          title={
            <>
              Every airport.{" "}
              <span className="text-gradient-accent">No surge, ever.</span>
            </>
          }
          subtitle="Pre-agreed fares from Didcot or Oxford. Night rate applies between 22:00 and 06:00. Same price regardless of traffic or the time you actually leave."
        />

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {airports.map((a, i) => (
            <motion.div
              key={a.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                delay: i * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4 }}
              className="group relative glass rounded-2xl p-5 overflow-hidden"
            >
              {a.popular && (
                <span className="absolute top-3 right-3 text-[9px] px-1.5 py-0.5 rounded-full bg-accent-3/20 text-accent-3 uppercase tracking-wider">
                  Top
                </span>
              )}
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02] flex items-center justify-center">
                  <Plane size={16} className="-rotate-45" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-white/40">
                    {a.code}
                  </div>
                  <div className="font-medium text-sm mt-0.5 truncate">
                    {a.name}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between">
                <div>
                  <div className="font-[family-name:var(--font-display)] text-3xl font-semibold">
                    {formatGBP(a.basePrice)}
                  </div>
                  <div className="text-[10px] text-white/40 mt-1">
                    night {formatGBP(a.nightPrice)}
                  </div>
                </div>
                <div className="text-right text-[11px] text-white/50 leading-tight">
                  <div>{a.distanceMiles} mi</div>
                  <div>{formatDuration(a.driveMinutes)}</div>
                </div>
              </div>

              <Link
                href={`#book`}
                className="mt-5 flex items-center justify-between text-xs text-white/60 group-hover:text-white transition-colors"
              >
                Book this route
                <ArrowRight
                  size={13}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center text-xs text-white/40">
          Need a port, wedding, event or long-distance private hire? —{" "}
          <Link href="#book" className="text-white/70 hover:text-white underline underline-offset-4">
            get a custom quote
          </Link>
          .
        </div>
      </div>
    </section>
  );
}
