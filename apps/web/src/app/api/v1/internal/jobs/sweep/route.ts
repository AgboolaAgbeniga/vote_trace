import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { securityIntegrityRepo } from "@/lib/security-integrity-repo";
import { verificationRepo } from "@/lib/verification-repo";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  const expected = process.env.INTERNAL_API_SECRET;
  const provided = request.headers.get("x-internal-secret") ?? "";

  if (!expected || !provided || !safeCompare(expected, provided)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const [verification, maintenance] = await Promise.all([
    verificationRepo.runSweeper(),
    securityIntegrityRepo.runScheduledMaintenance(),
  ]);
  return NextResponse.json({ data: { verification, maintenance } });
}
