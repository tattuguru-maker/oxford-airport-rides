"use client";

import Link from "next/link";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import { Phone, Menu, X, Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { business } from "@/lib/config";

const links = [
  { href: "#book", label: "Book" },
  { href: "#ai", label: "AI Concierge" },
  { href: "#airports", label: "Airports" },
  { href: "#fleet", label: "The 7-seater" },
  { href: "#reviews", label: "Reviews" },
  { href: "#faq", label: "FAQ" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => {
    setScrolled(v > 24);
  });

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-500",
          scrolled ? "pt-3 px-3 md:px-6" : "pt-5 px-4 md:px-8",
        )}
      >
        <div
          className={cn(
            "mx-auto flex items-center justify-between transition-all duration-500",
            scrolled
              ? "glass-strong max-w-6xl px-4 py-2.5 rounded-full"
              : "max-w-7xl px-2 py-1",
          )}
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            aria-label={business.name}
          >
            <div className="relative w-9 h-9 rounded-xl glass flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/40 via-transparent to-accent-2/30" />
              <Plane className="relative w-4.5 h-4.5 text-white -rotate-45" size={18} />
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight">
                Oxford Airport Rides
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/50">
                Didcot · Oxfordshire
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-1.5 text-sm text-white/70 hover:text-white rounded-full hover:bg-white/5 transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={business.phoneHref}
              className="hidden md:inline-flex items-center gap-2 text-xs text-white/70 hover:text-white transition-colors"
            >
              <Phone size={14} />
              <span className="font-mono">{business.phone}</span>
            </a>
            <Link
              href="#book"
              className="relative hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium glass shine hover:-translate-y-0.5 transition-transform"
            >
              <span className="relative z-10">Book now</span>
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden w-10 h-10 rounded-full glass flex items-center justify-center"
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={{
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          y: open ? 0 : -10,
        }}
        transition={{ duration: 0.25 }}
        className="lg:hidden fixed top-20 inset-x-4 z-40"
      >
        <div className="glass-strong rounded-3xl p-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors"
            >
              {l.label}
            </Link>
          ))}
          <a
            href={business.phoneHref}
            className="block px-4 py-3 rounded-xl text-white/60 font-mono text-sm border-t border-white/5 mt-1"
          >
            <Phone size={14} className="inline mr-2" />
            {business.phone}
          </a>
        </div>
      </motion.div>
    </>
  );
}
