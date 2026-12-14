import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { reconcilePayments } from "@/lib/payment-workflow";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const supplied = Buffer.from(req.headers.get("authorization") || "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const result = await reconcilePayments();
  return NextResponse.json(result ?? { checked: 0, failed: 0 }, { status: result?.failed ? 503 : 200 });
}
