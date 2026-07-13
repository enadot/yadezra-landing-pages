import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { pageContentSchema, pageMetaSchema } from "@/lib/sections";
import { z } from "zod";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const page = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!page) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ page });
}

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  content: pageContentSchema.optional(),
  meta: pageMetaSchema.optional(),
  donationUrl: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  variantB: pageContentSchema.nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = patchSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: "בקשה לא תקינה", issues: body.error.issues },
      { status: 400 }
    );
  }

  const existing = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "not found" }, { status: 404 });

  // Keep basic version history: snapshot previous content on content change
  if (body.data.content) {
    await prisma.pageVersion.create({
      data: { pageId: existing.id, content: existing.content as object },
    });
  }

  const { variantB, ...rest } = body.data;
  const page = await prisma.landingPage.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(variantB !== undefined
        ? { variantB: variantB === null ? Prisma.DbNull : variantB }
        : {}),
    },
  });

  if (existing.status === "PUBLISHED" || page.status === "PUBLISHED") {
    revalidatePath(`/lp/${existing.slug}`);
    if (page.slug !== existing.slug) revalidatePath(`/lp/${page.slug}`);
    revalidatePath("/sitemap.xml");
  }

  return NextResponse.json({ page });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const existing = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "not found" }, { status: 404 });
  await prisma.landingPage.delete({ where: { id: params.id } });
  if (existing.status === "PUBLISHED") {
    revalidatePath(`/lp/${existing.slug}`);
    revalidatePath("/sitemap.xml");
  }
  return NextResponse.json({ ok: true });
}
