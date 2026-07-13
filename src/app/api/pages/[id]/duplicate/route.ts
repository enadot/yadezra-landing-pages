import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const source = await prisma.landingPage.findUnique({ where: { id: params.id } });
  if (!source) return NextResponse.json({ error: "not found" }, { status: 404 });

  // Find a free slug: source-copy, source-copy-2, ...
  let slug = `${source.slug}-copy`;
  for (let i = 2; await prisma.landingPage.findUnique({ where: { slug } }); i++) {
    slug = `${source.slug}-copy-${i}`;
  }

  const page = await prisma.landingPage.create({
    data: {
      slug,
      title: `${source.title} (עותק)`,
      status: "DRAFT",
      content: source.content as object,
      meta: source.meta as object,
      donationUrl: source.donationUrl,
      audience: source.audience,
      program: source.program,
    },
  });

  return NextResponse.json({ page });
}
