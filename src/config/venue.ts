export type CourtId = "MARTA" | "NILA" | "BOTH";

export interface CourtConfig {
  id: "MARTA" | "NILA";
  name: "MARTA" | "NILA";
  secondaryLabel: string;
  accentHexName: "blue-700" | "red-600";
  description: string;
  image: string;
  imageAlt: string;
  wallImage: string;
  wallImageAlt: string;
}

export interface VenueConfig {
  facebookUrl: string;
  brandName: string;
  shortName: string;
  tagline: string;
  establishedYear: number;
  locationLabel: string;
  facilityType: string;
  operatingHours: string;
  slotDurationHours: number;
  holdMinutes: number;
  bookingCutoffMinutes: number;
  /** Placeholder until owner confirms final rates */
  rates: {
    status: "PLACEHOLDER";
    martaPerBlock: string;
    nilaPerBlock: string;
    bothCourtsPerBlock: string;
    downpaymentNote: string;
  };
  /** Placeholder until owner confirms final contact details */
  contact: {
    status: "PLACEHOLDER";
    address: string;
    phone: string;
    email: string;
    gcashNumber: string;
    mayaNumber: string;
  };
  policyStatement: string;
  policyAckCheckbox: string;
  courts: Record<"MARTA" | "NILA", CourtConfig>;
  timeBlocks: readonly string[];
}

export const VENUE_CONFIG: VenueConfig = {
  facebookUrl: "https://www.facebook.com/profile.php?id=61590261426314",
  brandName: "Martila's Pickleball Court by Margal",
  shortName: "Martila's",
  tagline: "Play â€¢ Rally â€¢ Connect",
  establishedYear: 2026,
  locationLabel: "Margal Sports Center",
  facilityType: "Covered pickleball courts",
  operatingHours: "8:00 AM to 12:00 AM daily",
  slotDurationHours: 1,
  holdMinutes: 5,
  bookingCutoffMinutes: 120,
  rates: {
    status: "PLACEHOLDER",
    martaPerBlock: "Rates TBD (1-hour block)",
    nilaPerBlock: "Rates TBD (1-hour block)",
    bothCourtsPerBlock: "Rates TBD (Both courts, 1-hour block)",
    downpaymentNote: "No downpayment. Pay at the venue after staff confirms your booking.",
  },
  contact: {
    status: "PLACEHOLDER",
    address: "[Address placeholder] Margal Sports Center",
    phone: "[Phone placeholder] 0917 000 0000",
    email: "[Email placeholder] hello@martilas.ph",
    gcashNumber: "[GCash placeholder] 0917 000 0000",
    mayaNumber: "[Maya placeholder] 0917 000 0000",
  },
  policyStatement:
    "Send your reference to staff on Facebook. Your slot is reserved only after staff confirms it. No downpayment is required. Pay at the venue, and notify staff if you need to cancel.",
  policyAckCheckbox: "I understand this is a request, not a reservation until staff confirms it through Messenger.",
  courts: {
    MARTA: {
      id: "MARTA",
      name: "MARTA",
      secondaryLabel: "Court 1",
      accentHexName: "blue-700",
      description:
        "Covered championship-blue playing surface with bright overhead spotlights and steel-truss clearance.",
      image: "/images/courts/court-wide.jpg",
      imageAlt: "Wide view of MARTA covered pickleball court with net and overhead lighting",
      wallImage: "/images/courts/marta-wall.jpg",
      wallImageAlt: "Painted MARTA wordmark on the covered court wall behind the net",
    },
    NILA: {
      id: "NILA",
      name: "NILA",
      secondaryLabel: "Court 2",
      accentHexName: "red-600",
      description:
        "Covered court adjacent to social seating and umbrellas, welcoming for casual rallies and group play.",
      image: "/images/courts/gameplay.jpg",
      imageAlt: "Players rallying on NILA covered pickleball court during daytime play",
      wallImage: "/images/courts/nila-wall.jpg",
      wallImageAlt: "Painted NILA wordmark on the covered court wall behind the net",
    },
  },
  timeBlocks: [
    "8:00 AM to 9:00 AM",
    "9:00 AM to 10:00 AM",
    "10:00 AM to 11:00 AM",
    "11:00 AM to 12:00 PM",
    "12:00 PM to 1:00 PM",
    "1:00 PM to 2:00 PM",
    "2:00 PM to 3:00 PM",
    "3:00 PM to 4:00 PM",
    "4:00 PM to 5:00 PM",
    "5:00 PM to 6:00 PM",
    "6:00 PM to 7:00 PM",
    "7:00 PM to 8:00 PM",
    "8:00 PM to 9:00 PM",
    "9:00 PM to 10:00 PM",
    "10:00 PM to 11:00 PM",
    "11:00 PM to 12:00 AM",
  ],
};

export function publishedContactDetail(value?: string) {
  const detail = value?.trim();
  return detail && !detail.toLowerCase().includes("placeholder") ? detail : "";
}

export type RateBand = "weekdayDay" | "weekdayNight" | "weekendDay" | "weekendNight";
export interface RateSchedule {
  unitHours?: number;
  /** Manila local hour; null until the owner sets the night boundary. */
  nightStartsAt: number | null;
  prices: Record<RateBand, Record<CourtId, number | null>>;
}
export const DEFAULT_RATE_SCHEDULE: RateSchedule = {
  unitHours: 1,
  nightStartsAt: 14,
  prices: {
    weekdayDay: { MARTA: 250, NILA: 250, BOTH: 500 },
    weekdayNight: { MARTA: 350, NILA: 350, BOTH: 700 },
    weekendDay: { MARTA: 250, NILA: 250, BOTH: 500 },
    weekendNight: { MARTA: 350, NILA: 350, BOTH: 700 },
  },
};
export const RATE_BANDS: { id: RateBand; label: string }[] = [
  { id: "weekdayDay", label: "Weekday / day" },
  { id: "weekdayNight", label: "Weekday / night" },
  { id: "weekendDay", label: "Weekend / day" },
  { id: "weekendNight", label: "Weekend / night" },
];

export function publishedRateSchedule(schedule?: RateSchedule): RateSchedule {
 if (!schedule || Object.values(schedule.prices).every(b => Object.values(b).every(p => p === null))) return structuredClone(DEFAULT_RATE_SCHEDULE);
 if (schedule.unitHours === 1) return schedule;
 const converted = structuredClone(schedule);
 for (const band of Object.values(converted.prices)) for (const court of ["MARTA", "NILA", "BOTH"] as const) if (band[court] !== null) band[court] = Math.round(band[court]! / (schedule.unitHours || 2) * 100) / 100;
 converted.unitHours = 1;
 return converted;
}
