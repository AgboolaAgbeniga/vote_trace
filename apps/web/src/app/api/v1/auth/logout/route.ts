import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function POST() {
  await authRepo.logout();
  return NextResponse.json({ ok: true });
}
