import { Hero } from "@/components/hero";
import { AIConcierge } from "@/components/ai-concierge";
import { BookingFlow } from "@/components/booking-flow";
import { AirportsGrid } from "@/components/airports-grid";
import { Features } from "@/components/features";
import { Fleet } from "@/components/fleet";
import { Reviews } from "@/components/reviews";
import { FAQ } from "@/components/faq";
import { CTA } from "@/components/cta";

export default function Home() {
  return (
    <div className="relative">
      <Hero />
      <BookingFlow />
      <AIConcierge />
      <AirportsGrid />
      <Features />
      <Fleet />
      <Reviews />
      <FAQ />
      <CTA />
    </div>
  );
}
