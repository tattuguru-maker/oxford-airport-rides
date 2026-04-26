"use client";

import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Plane, Star, ShieldCheck } from "lucide-react";
import { business } from "@/lib/config";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  // Pointer parallax on blobs
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      mx.set(x * 40);
      my.set(y * 40);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <section
      ref={ref}
      className="relative pt-36 md:pt-44 pb-20 md:pb-32 overflow-hidden"
    >
      {/* Animated orbs */}
      <motion.div
        style={{ x: sx, y: sy }}
        className="orb w-[520px] h-[520px] top-[-100px] right-[-100px] bg-accent/50"
        aria-hidden
      />
      <motion.div
        style={{ x: useTransform(sx, (v) => -v), y: useTransform(sy, (v) => -v) }}
        className="orb w-[440px] h-[440px] bottom-[-80px] left-[-80px] bg-accent-2/40"
        aria-hidden
      />
      <motion.div
        style={{ y: y1 }}
        className="orb w-[300px] h-[300px] top-[30%] left-[40%] bg-accent-3/30"
        aria-hidden
      />

      {/* Grid */}
      <div className="absolute inset-0 grid-bg opacity-60" aria-hidden />

      <motion.div
        style={{ opacity, scale }}
        className="relative max-w-7xl mx-auto px-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs text-white/80"
        >
          <span className="flex items-center gap-1.5">
            <span className="relative flex">
              <span className="absolute inline-flex w-2 h-2 rounded-full bg-success opacity-60 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-success" />
            </span>
            Live — {business.hoursHuman}
          </span>
          <span className="w-px h-3 bg-white/10" />
          <span className="flex items-center gap-1.5">
            <Star size={12} className="fill-accent-3 text-accent-3" />
            {business.rating} from {business.reviewsCount} rides
          </span>
        </motion.div>

        <div className="mt-8 grid lg:grid-cols-[1fr_auto] items-end gap-10">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tight leading-[0.95]">
              <motion.span
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                <span className="text-gradient">Didcot & Oxford</span>
              </motion.span>
              <motion.span
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                to <span className="text-gradient-accent">any airport</span>.
              </motion.span>
              <motion.span
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="block text-white/60 text-4xl md:text-5xl lg:text-6xl"
              >
                Fixed price. 7 seats. Owner-driven.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="mt-8 max-w-xl text-base md:text-lg text-white/65 leading-relaxed"
            >
              Skip the taxi apps. One chauffeur who actually knows Oxfordshire,
              a full-size 7-seater, and an AI concierge that can book your
              Heathrow run in a single sentence.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.65 }}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <Link
                href="#book"
                className="group relative inline-flex items-center gap-2 px-6 py-4 rounded-full font-medium text-sm bg-white text-black hover:bg-white/90 transition-colors shine"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Book a transfer
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
              <Link
                href="#ai"
                className="relative inline-flex items-center gap-2 px-6 py-4 rounded-full text-sm font-medium glass hover:bg-white/10 transition-colors gradient-border"
              >
                <Sparkles size={15} className="text-accent-2" />
                Try the AI concierge
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.9 }}
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/50"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={12} /> DBS-checked · fully insured
              </span>
              <span className="flex items-center gap-1.5">
                <Plane size={12} /> Live flight tracking
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles size={12} /> AI-assisted booking
              </span>
            </motion.div>
          </div>

          {/* Right side — price cards stack */}
          <motion.div
            style={{ y: y2 }}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.4 }}
            className="hidden lg:flex flex-col gap-3 w-[340px]"
          >
            <PriceBadge
              airport="Heathrow"
              code="LHR"
              price="£95"
              note="55 mi · ~70 min"
              delay={0}
            />
            <PriceBadge
              airport="Gatwick"
              code="LGW"
              price="£155"
              note="85 mi · ~110 min"
              delay={0.1}
            />
            <PriceBadge
              airport="Birmingham"
              code="BHX"
              price="£135"
              note="75 mi · ~90 min"
              delay={0.2}
            />
            <PriceBadge
              airport="Luton"
              code="LTN"
              price="£125"
              note="60 mi · ~85 min"
              delay={0.3}
            />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function PriceBadge({
  airport,
  code,
  price,
  note,
  delay,
}: {
  airport: string;
  code: string;
  price: string;
  note: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5 + delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
          <span className="text-[10px] font-semibold tracking-wider text-white/70">
            {code}
          </span>
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium truncate">{airport}</div>
          <div className="text-[11px] text-white/40">{note}</div>
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-lg font-semibold font-[family-name:var(--font-display)]">
          {price}
        </div>
        <div className="text-[10px] uppercase tracking-wider text-white/40">
          fixed
        </div>
      </div>
    </motion.div>
  );
}
