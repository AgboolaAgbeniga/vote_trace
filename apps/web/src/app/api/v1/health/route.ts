import { NextResponse } from "next/server";
import { opsRepo } from "@/lib/ops-repo";

export async function GET() {
  return NextResponse.json(opsRepo.getPublicLiveness(), {
    headers: { "Cache-Control": "no-store" },
  });
}
