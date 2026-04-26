import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { business } from "@/lib/config";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const grotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${business.name} · Didcot & Oxford airport transfers`,
  description: `Premium 7-seater airport chauffeur from Didcot & Oxford. Fixed-price Heathrow, Gatwick, Stansted, Luton, Birmingham transfers. Flight-tracking. 24/7. ${business.priceGuarantee}.`,
  metadataBase: new URL("https://oxfordairportrides.example.com"),
  openGraph: {
    title: `${business.name} · Premium airport transfers`,
    description: business.tagline,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06080e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${grotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <div className="noise" />
        <Nav />
        <main className="flex-1 relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
