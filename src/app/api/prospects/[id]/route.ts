import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { QUOTE_SUMMARY_SELECT, pickProspectFields } from "@/lib/quotesServer";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const data = pickProspectFields(body);
  const before = typeof data.brandName === "string" ? await prisma.prospect.findUnique({ where: { id: params.id }, select: { brandName: true, projectId: true } }) : null;
  const prospect = await prisma.prospect.update({
    where: { id: params.id },
    data,
    include: { quotes: { select: QUOTE_SUMMARY_SELECT, orderBy: { createdAt: "desc" } } },
  });
  // Si el proyecto ligado se llamaba igual que la marca, se renombra también: así el
  // portal del cliente (que usa el nombre del proyecto) siempre muestra el nombre actual
  if (before?.projectId && typeof data.brandName === "string" && before.brandName !== data.brandName) {
    await prisma.project.updateMany({ where: { id: before.projectId, name: before.brandName }, data: { name: data.brandName } });
  }
  return NextResponse.json(prospect);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  await prisma.prospect.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
