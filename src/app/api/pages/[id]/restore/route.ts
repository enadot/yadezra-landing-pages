import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bodySchema = z.object({ versionId: z.string() });

/** Restore a previous content version (current content is snapshotted first). */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });

  const page = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!page) return NextResponse.json({ error: "הדף לא נמצא" }, { status: 404 });

  const version = await prisma.pageVersion.findUnique({ where: { id: body.data.versionId } });
  if (!version || version.pageId !== page.id) {
    return NextResponse.json({ error: "הגרסה לא נמצאה" }, { status: 404 });
  }

  await prisma.pageVersion.create({
    data: { pageId: page.id, content: page.content as object },
  });
  const updated = await prisma.landingPage.update({
    where: { id: page.id },
    data: { content: version.content as object },
  });

  if (updated.status === "PUBLISHED") revalidatePath(`/lp/${updated.slug}`);
  return NextResponse.json({ page: updated });
}
