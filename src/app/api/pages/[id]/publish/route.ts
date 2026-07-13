import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { checkBrandRules } from "@/lib/brandCheck";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { force } = await request.json().catch(() => ({ force: false }));

  const page = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!page) return NextResponse.json({ error: "not found" }, { status: 404 });

  const violations = checkBrandRules(page.content);
  if (violations.length > 0 && !force) {
    return NextResponse.json(
      {
        error: "brand_check_failed",
        message:
          'נמצאה המילה "זקן/זקנים" בתוכן — חוקי המותג מחייבים "קשיש/קשישים" (חריג: ציטוט תורני ישיר). ניתן לאשר פרסום בכל זאת אם זה ציטוט.',
        violations,
      },
      { status: 422 }
    );
  }

  const updated = await prisma.landingPage.update({
    where: { id: params.id },
    data: { status: "PUBLISHED" },
  });

  revalidatePath(`/lp/${updated.slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ page: updated, violations });
}
