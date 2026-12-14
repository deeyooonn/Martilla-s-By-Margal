import { NextRequest, NextResponse } from "next/server";
import { startCheckout } from "@/lib/payment-workflow";
import { paymongoConfig } from "@/lib/paymongo";

export async function POST(req: NextRequest, context: { params: Promise<{ ref: string }> }) {
  const config = paymongoConfig();
  if (!config) return NextResponse.json({ error: "Online payments are being set up. Please contact the venue." }, { status: 503 });
  if (req.headers.get("origin") !== config.origin) return NextResponse.json({ error: "Open checkout from your booking page." }, { status: 403 });
  try {
    const { ref } = await context.params;
    const url = await startCheckout(ref);
    return NextResponse.json({ url }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to open checkout." }, { status: 409 });
  }
}
