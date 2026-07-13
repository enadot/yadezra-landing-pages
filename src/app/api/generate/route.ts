import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aiConfigured } from "@/lib/ai/client";
import { generateLandingPage } from "@/lib/ai/generate";
import { filesToText } from "@/lib/ai/files";

export const maxDuration = 120;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function POST(request: NextRequest) {
  if (!aiConfigured()) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY אינו מוגדר בסביבה" },
      { status: 503 }
    );
  }

  const form = await request.formData();
  const prompt = String(form.get("prompt") || "");
  const brief = String(form.get("brief") || "");
  const program = String(form.get("program") || "סלי מזון");
  const audience = form.get("audience") === "HAREDI" ? "HAREDI" : "GENERAL";
  const donationUrl = String(form.get("donationUrl") || "");
  const requestedSlug = String(form.get("slug") || "").trim().toLowerCase();
  const imageUrls = form
    .getAll("imageUrls")
    .map(String)
    .filter(Boolean);
  const files = form.getAll("files").filter((f): f is File => f instanceof File);

  if (!requestedSlug || !SLUG_PATTERN.test(requestedSlug)) {
    return NextResponse.json(
      { error: "slug לא תקין — אותיות לטיניות קטנות, ספרות ומקפים בלבד" },
      { status: 400 }
    );
  }

  const existing = await prisma.landingPage.findUnique({
    where: { slug: requestedSlug },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ error: "ה-slug כבר תפוס" }, { status: 409 });
  }

  const attachedText = files.length ? await filesToText(files) : undefined;

  try {
    const generated = await generateLandingPage({
      prompt,
      brief,
      program,
      audience,
      attachedText,
      imageUrls,
    });

    const page = await prisma.landingPage.create({
      data: {
        slug: requestedSlug,
        title: generated.title,
        status: "DRAFT",
        content: { sections: generated.sections },
        meta: generated.meta,
        donationUrl,
        audience,
        program,
      },
    });

    return NextResponse.json({ id: page.id, slug: page.slug });
  } catch (e) {
    console.error("generate failed:", e);
    return NextResponse.json(
      { error: `הג'נרציה נכשלה: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
