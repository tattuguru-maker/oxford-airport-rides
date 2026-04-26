import Link from "next/link";
import { Phone, Mail, MessageCircle, Plane } from "lucide-react";
import { business } from "@/lib/config";

export function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl glass flex items-center justify-center">
                <Plane size={16} className="-rotate-45" />
              </div>
              <span className="font-[family-name:var(--font-display)] text-lg font-semibold">
                {business.name}
              </span>
            </div>
            <p className="text-sm text-white/60 max-w-sm leading-relaxed">
              {business.tagline}. Single chauffeur, owner-driven. Serving {business.serviceArea}.
            </p>
            <div className="flex items-center gap-2 mt-4 text-xs text-white/40">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              Available now · replies in under 2 min
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href={business.phoneHref} className="inline-flex items-center gap-2 text-white/80 hover:text-white">
                  <Phone size={14} /> {business.phone}
                </a>
              </li>
              <li>
                <a href={business.whatsappHref} className="inline-flex items-center gap-2 text-white/80 hover:text-white">
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </li>
              <li>
                <a href={business.mailto} className="inline-flex items-center gap-2 text-white/80 hover:text-white">
                  <Mail size={14} /> {business.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">
              Quick links
            </h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="#book" className="text-white/80 hover:text-white">Book a ride</Link></li>
              <li><Link href="#ai" className="text-white/80 hover:text-white">AI Concierge</Link></li>
              <li><Link href="#airports" className="text-white/80 hover:text-white">Airport prices</Link></li>
              <li><Link href="#fleet" className="text-white/80 hover:text-white">The 7-seater</Link></li>
              <li><Link href="#faq" className="text-white/80 hover:text-white">FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} {business.name}. Licensed private hire operator.</p>
          <p>{business.priceGuarantee}</p>
        </div>
      </div>
    </footer>
  );
}
