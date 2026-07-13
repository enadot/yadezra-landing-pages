import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN אינו מוגדר — העלאת קבצים לא זמינה" },
      { status: 503 }
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "לא נשלח קובץ" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "ניתן להעלות תמונות בלבד" }, { status: 400 });
  }

  const blob = await put(`lp-assets/${Date.now()}-${file.name}`, file, {
    access: "public",
  });

  const asset = await prisma.asset.create({
    data: { url: blob.url, filename: file.name, contentType: file.type },
  });

  return NextResponse.json({ url: asset.url, id: asset.id });
}
