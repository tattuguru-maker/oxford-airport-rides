"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Phone, MessageCircle, ArrowRight, Sparkles } from "lucide-react";
import { business } from "@/lib/config";

export function CTA() {
  return (
    <section className="relative py-24">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden glass-strong rounded-[36px] p-10 md:p-16 gradient-border"
        >
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-accent/30 blur-3xl" aria-hidden />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-accent-2/30 blur-3xl" aria-hidden />

          <div className="relative text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[10px] uppercase tracking-[0.22em] text-white/70">
              <Sparkles size={11} /> Ready when you are
            </div>
            <h2 className="mt-6 font-[family-name:var(--font-display)] text-4xl md:text-6xl font-semibold tracking-tight leading-[1.02] text-gradient">
              Let&rsquo;s get you to the{" "}
              <span className="text-gradient-accent">airport</span>.
            </h2>
            <p className="mt-6 text-white/65 text-base md:text-lg max-w-xl mx-auto">
              Three ways to book. Pick whichever is fastest &mdash; all three end the same way: a driver on WhatsApp within 60 seconds.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="#book"
                className="group inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white text-black text-sm font-medium shine"
              >
                Book now
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="#ai"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full glass text-sm font-medium"
              >
                <Sparkles size={14} className="text-accent-2" />
                Ask the AI
              </Link>
              <a
                href={business.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full glass text-sm font-medium"
              >
                <MessageCircle size={14} className="text-success" />
                WhatsApp
              </a>
              <a
                href={business.phoneHref}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full glass text-sm font-medium"
              >
                <Phone size={14} />
                {business.phone}
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
