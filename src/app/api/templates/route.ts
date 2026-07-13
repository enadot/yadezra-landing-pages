import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  const templates = await prisma.template.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, program: true, audience: true, createdAt: true },
  });
  return NextResponse.json({ templates });
}

const createSchema = z.object({
  pageId: z.string(),
  name: z.string().min(1),
});

/** Save an existing page's content as a reusable template. */
export async function POST(request: NextRequest) {
  const body = createSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const page = await prisma.landingPage.findUnique({ where: { id: body.data.pageId } });
  if (!page) return NextResponse.json({ error: "הדף לא נמצא" }, { status: 404 });

  const template = await prisma.template.create({
    data: {
      name: body.data.name,
      content: page.content as object,
      audience: page.audience,
      program: page.program,
    },
  });

  return NextResponse.json({ template });
}
