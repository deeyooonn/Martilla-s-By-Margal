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
  brandName: string;
  shortName: string;
  tagline: string;
  establishedYear: number;
  locationLabel: string;
  facilityType: string;
  operatingHours: string;
  slotDurationHours: number;
  holdMinutes: number;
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
  brandName: "Martila's Pickleball Court by Margal",
  shortName: "Martila's",
  tagline: "Play • Rally • Connect",
  establishedYear: 2026,
  locationLabel: "Margal Sports Center",
  facilityType: "Covered pickleball courts",
  operatingHours: "8:00 AM to 12:00 AM daily",
  slotDurationHours: 2,
  holdMinutes: 10,
  rates: {
    status: "PLACEHOLDER",
    martaPerBlock: "Rates TBD (2-hour block)",
    nilaPerBlock: "Rates TBD (2-hour block)",
    bothCourtsPerBlock: "Rates TBD (Both courts, 2-hour block)",
    downpaymentNote: "Downpayment required to confirm slot (GCash / Maya / Card)",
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
    "Downpayments are non-refundable. Please double-check your date, time, and court before paying.",
  policyAckCheckbox: "I understand that downpayments are non-refundable.",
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
    "8:00 AM to 10:00 AM",
    "10:00 AM to 12:00 PM",
    "12:00 PM to 2:00 PM",
    "2:00 PM to 4:00 PM",
    "4:00 PM to 6:00 PM",
    "6:00 PM to 8:00 PM",
    "8:00 PM to 10:00 PM",
    "10:00 PM to 12:00 AM",
  ],
};

export function publishedContactDetail(value?: string) {
  const detail = value?.trim();
  return detail && !detail.toLowerCase().includes("placeholder") ? detail : "";
}
