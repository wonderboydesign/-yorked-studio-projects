import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { LINK_SELECT } from "@/lib/portalServer";
import { platformName } from "@/lib/platforms";
import { notifyStudio } from "@/lib/notifications";

const MAX_LINKS = 50;

// Público (sin sesión, solo con la liga vigente y "Tu material" activado): el
// cliente pega una liga de donde está su material (Drive, Dropbox, WeTransfer,
// Instagram…) cuando no lo tiene suelto para subirlo
export async function POST(request: NextRequest, { params }: { params: { token: string } }) {
  const project = await prisma.project.findFirst({ where: { portalToken: params.token }, select: { id: true, name: true, materialEnabled: true } });
  if (!project || !project.materialEnabled) return NextResponse.json({ error: "Portal no encontrado" }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const url = typeof body.url === "string" ? body.url.trim().slice(0, 2000) : "";
  if (!/^https?:\/\/\S+\.\S+/i.test(url)) return NextResponse.json({ error: "Pega una liga que empiece con https://" }, { status: 400 });
  const title = (typeof body.title === "string" ? body.title.trim().slice(0, 120) : "") || platformName(url);

  const existing = await prisma.portalLink.findMany({ where: { projectId: project.id, kind: "client_link" }, select: { url: true } });
  if (existing.some((l) => l.url === url)) return NextResponse.json({ error: "Esa liga ya nos la enviaste." }, { status: 409 });
  if (existing.length >= MAX_LINKS) return NextResponse.json({ error: "Ya enviaste muchas ligas; escríbenos por WhatsApp." }, { status: 400 });

  const link = await prisma.portalLink.create({
    data: { projectId: project.id, kind: "client_link", title, url, visible: false },
    select: LINK_SELECT,
  });
  await notifyStudio({
    kind: "material",
    message: `🔗 ${project.name} agregó una liga de material: ${title}`,
    projectId: project.id,
  });
  return NextResponse.json(link, { status: 201 });
}
