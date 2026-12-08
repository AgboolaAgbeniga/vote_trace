import { NextResponse } from "next/server";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET() {
  const list = await superAdminRepo.listActiveAnnouncements();
  return NextResponse.json(
    { data: list },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=120",
      },
    }
  );
}
