import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aiConfigured } from "@/lib/ai/client";
import { rewriteSection } from "@/lib/ai/generate";
import { sectionSchema } from "@/lib/sections";
import { z } from "zod";

export const maxDuration = 60;

const bodySchema = z.object({
  pageId: z.string(),
  section: sectionSchema,
  instruction: z.string().min(1),
});

export async function POST(request: NextRequest) {
  if (!aiConfigured()) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY אינו מוגדר בסביבה" },
      { status: 503 }
    );
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const page = await prisma.landingPage.findUnique({
    where: { id: body.data.pageId },
    select: { title: true, program: true, audience: true },
  });
  if (!page) {
    return NextResponse.json({ error: "הדף לא נמצא" }, { status: 404 });
  }

  try {
    const rewritten = await rewriteSection({
      section: body.data.section,
      instruction: body.data.instruction,
      audience: page.audience,
      pageContext: `דף: ${page.title} | תוכנית: ${page.program}`,
    });
    return NextResponse.json({ section: rewritten });
  } catch (e) {
    console.error("rewrite failed:", e);
    return NextResponse.json(
      { error: `השכתוב נכשל: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
