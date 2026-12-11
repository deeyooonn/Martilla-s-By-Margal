import { NextResponse } from "next/server";
import { VENUE_CONFIG } from "@/config/venue";

export async function GET() {
  return NextResponse.json({
    brandName: VENUE_CONFIG.brandName,
    locationLabel: VENUE_CONFIG.locationLabel,
    operatingHours: VENUE_CONFIG.operatingHours,
    courts: [VENUE_CONFIG.courts.MARTA, VENUE_CONFIG.courts.NILA],
  });
}
