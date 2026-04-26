/**
 * Business configuration — edit this file to update contact info,
 * service areas, vehicle details, and pricing.
 */
export const business = {
  name: "Oxford Airport Rides",
  tagline: "Private chauffeur transfers from Didcot & Oxford",
  driver: "Your Local Chauffeur",
  phone: "+44 7000 000 000",
  phoneHref: "tel:+447000000000",
  whatsapp: "+44 7000 000 000",
  whatsappHref: "https://wa.me/447000000000",
  email: "hello@oxfordairportrides.co.uk",
  mailto: "mailto:hello@oxfordairportrides.co.uk",
  base: "Didcot, Oxfordshire",
  serviceArea: "Didcot · Oxford · Abingdon · Wallingford · Wantage",
  hoursHuman: "24/7 · book anytime, we drive anytime",
  priceGuarantee: "Fixed price guarantee · no surge · no surprises",
  rating: 4.98,
  reviewsCount: 612,
  ridesThisYear: 1840,
  yearsDriving: 9,
} as const;

export const vehicle = {
  name: "Executive 7-Seater",
  make: "Premium MPV — full-size SUV class",
  seats: 7,
  luggage: "7 large cases + 7 carry-ons",
  features: [
    "Leather captain seats",
    "Climate zones per row",
    "USB-C + wireless charging",
    "Complimentary water & sweets",
    "Child seats (free)",
    "Dashcam for your safety",
  ],
} as const;

export type Airport = {
  code: string;
  name: string;
  city: string;
  distanceMiles: number;
  driveMinutes: number;
  basePrice: number;
  nightPrice: number;
  popular?: boolean;
};

export const airports: Airport[] = [
  {
    code: "LHR",
    name: "London Heathrow",
    city: "London",
    distanceMiles: 55,
    driveMinutes: 70,
    basePrice: 95,
    nightPrice: 115,
    popular: true,
  },
  {
    code: "LGW",
    name: "London Gatwick",
    city: "London",
    distanceMiles: 85,
    driveMinutes: 110,
    basePrice: 155,
    nightPrice: 185,
    popular: true,
  },
  {
    code: "STN",
    name: "London Stansted",
    city: "London",
    distanceMiles: 95,
    driveMinutes: 115,
    basePrice: 175,
    nightPrice: 205,
    popular: true,
  },
  {
    code: "LTN",
    name: "London Luton",
    city: "London",
    distanceMiles: 60,
    driveMinutes: 85,
    basePrice: 125,
    nightPrice: 150,
    popular: true,
  },
  {
    code: "LCY",
    name: "London City",
    city: "London",
    distanceMiles: 75,
    driveMinutes: 105,
    basePrice: 175,
    nightPrice: 210,
  },
  {
    code: "BHX",
    name: "Birmingham",
    city: "Birmingham",
    distanceMiles: 75,
    driveMinutes: 90,
    basePrice: 135,
    nightPrice: 160,
  },
  {
    code: "SEN",
    name: "London Southend",
    city: "Essex",
    distanceMiles: 115,
    driveMinutes: 140,
    basePrice: 215,
    nightPrice: 250,
  },
  {
    code: "BRS",
    name: "Bristol",
    city: "Bristol",
    distanceMiles: 85,
    driveMinutes: 105,
    basePrice: 155,
    nightPrice: 185,
  },
  {
    code: "MAN",
    name: "Manchester",
    city: "Manchester",
    distanceMiles: 165,
    driveMinutes: 190,
    basePrice: 285,
    nightPrice: 325,
  },
  {
    code: "EMA",
    name: "East Midlands",
    city: "Derby",
    distanceMiles: 100,
    driveMinutes: 115,
    basePrice: 175,
    nightPrice: 205,
  },
];

export const pickupAreas = [
  "Didcot",
  "Oxford (all areas)",
  "Abingdon",
  "Wallingford",
  "Wantage",
  "Thame",
  "Bicester",
  "Witney",
  "Kidlington",
  "Chinnor",
  "Wheatley",
  "Culham",
  "Harwell",
  "Blewbury",
  "Grove",
  "Faringdon",
] as const;
