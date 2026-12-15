import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const data: Record<string, unknown> = {};

  if (body.name !== undefined) data.name = body.name;
  if (body.client !== undefined) data.client = body.client;
  if (body.color !== undefined) data.color = body.color;
  if (body.startDate !== undefined) data.startDate = new Date(body.startDate);
  if (body.endDate !== undefined) data.endDate = new Date(body.endDate);
  if (body.notes !== undefined) data.notes = body.notes;
  if (body.archived !== undefined) data.archived = body.archived;

  const before = typeof data.name === "string" ? await prisma.project.findUnique({ where: { id: params.id }, select: { name: true } }) : null;
  const project = await prisma.project.update({
    where: { id: params.id },
    data,
  });

  // Si el nombre de la tarjeta del cliente (Clientes) era el mismo que tenía el
  // proyecto, se actualiza también para que sigan iguales
  if (before && typeof data.name === "string" && before.name !== data.name) {
    await prisma.prospect.updateMany({ where: { projectId: params.id, brandName: before.name }, data: { brandName: data.name } });
  }

  return NextResponse.json(project);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
