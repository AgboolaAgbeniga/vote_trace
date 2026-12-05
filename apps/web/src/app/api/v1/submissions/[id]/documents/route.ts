import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { submissionRepo } from "@/lib/submission-repo";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const citizen = await authRepo.getCurrentCitizen();
    if (!citizen) {
      return NextResponse.json(
        { error: "Authentication required to upload evidence documents." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing 'file' field in multipart upload." },
        { status: 400 }
      );
    }

    const clientSha256 = String(formData.get("clientSha256") ?? "");
    const rawWarnings = String(formData.get("qualityWarnings") ?? "[]");
    let qualityWarnings: string[] = [];
    try {
      const parsed = JSON.parse(rawWarnings);
      if (Array.isArray(parsed)) {
        qualityWarnings = parsed.map(String);
      }
    } catch {
      qualityWarnings = [];
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const doc = await submissionRepo.attachDraftDocument(citizen, id, {
      fileName: file.name || "ec8a-upload.jpg",
      mimeType: file.type || "application/octet-stream",
      buffer,
      clientSha256,
      qualityWarnings,
    });

    return NextResponse.json({ data: doc }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to upload document.";
    const status = message.includes("SHA-256")
      ? 422
      : message.includes("Forbidden")
      ? 403
      : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
