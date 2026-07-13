import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Create a new draft page from a saved template. */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const templateId = String(form.get("templateId") || "");
  const slug = String(form.get("slug") || "").trim().toLowerCase();
  const donationUrl = String(form.get("donationUrl") || "");
  const program = String(form.get("program") || "");
  const audience = form.get("audience") === "HAREDI" ? "HAREDI" : "GENERAL";

  if (!SLUG_PATTERN.test(slug)) {
    return NextResponse.json({ error: "slug לא תקין" }, { status: 400 });
  }
  const taken = await prisma.landingPage.findUnique({ where: { slug }, select: { id: true } });
  if (taken) return NextResponse.json({ error: "ה-slug כבר תפוס" }, { status: 409 });

  const template = await prisma.template.findUnique({ where: { id: templateId } });
  if (!template) return NextResponse.json({ error: "התבנית לא נמצאה" }, { status: 404 });

  const page = await prisma.landingPage.create({
    data: {
      slug,
      title: `${template.name} — ${slug}`,
      status: "DRAFT",
      content: template.content as object,
      donationUrl,
      audience,
      program: program || template.program,
    },
  });

  return NextResponse.json({ id: page.id, slug: page.slug });
}
