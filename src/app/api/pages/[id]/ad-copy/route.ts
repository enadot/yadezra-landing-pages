import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { aiConfigured, anthropic, AI_MODEL } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/systemPrompt";

export const maxDuration = 60;

const adCopySchema = z.object({
  ads: z
    .array(z.string().describe("קופי מלא למודעת Meta: 2-4 משפטים + קריאה לפעולה"))
    .length(3),
});

/** Generate 3 Meta ad copy suggestions matching the page, saved next to it. */
export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!aiConfigured()) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY אינו מוגדר בסביבה" },
      { status: 503 }
    );
  }

  const page = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!page) return NextResponse.json({ error: "הדף לא נמצא" }, { status: 404 });

  const response = await anthropic().messages.create({
    model: AI_MODEL,
    max_tokens: 2048,
    system: buildSystemPrompt(page.audience),
    messages: [
      {
        role: "user",
        content: `כתוב 3 הצעות קופי שונות למודעת Meta (פייסבוק/אינסטגרם) שמובילה לדף הנחיתה הבא. כל הצעה: 2-4 משפטים + קריאה לפעולה, מותאמת למובייל, נאמנה לחוקי המותג.

## תוכן הדף
${JSON.stringify(page.content).slice(0, 8000)}`,
      },
    ],
    tools: [
      {
        name: "submit_ads",
        description: "הגשת 3 הצעות קופי",
        input_schema: z.toJSONSchema(adCopySchema, {
          target: "draft-7",
          io: "output",
        }) as never,
      },
    ],
    tool_choice: { type: "tool", name: "submit_ads" },
  });

  const toolUse = response.content.find((b) => b.type === "tool_use");
  const parsed = adCopySchema.safeParse(toolUse?.type === "tool_use" ? toolUse.input : null);
  if (!parsed.success) {
    return NextResponse.json({ error: "יצירת הקופי נכשלה" }, { status: 500 });
  }

  await prisma.landingPage.update({
    where: { id: page.id },
    data: { adCopy: parsed.data.ads },
  });

  return NextResponse.json({ adCopy: parsed.data.ads });
}
