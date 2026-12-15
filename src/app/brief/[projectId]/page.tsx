import type { Metadata } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { prisma } from "@/lib/prisma";
import { getStudio } from "@/lib/quotesServer";
import { projectQuote } from "@/lib/portalServer";
import { BriefAnswers, BriefQuestion } from "@/lib/brief";
import { QuoteContent } from "@/lib/quotes";
import BriefDocument from "./BriefDocument";

const helvetica = localFont({
  src: "../../fonts/HelveticaNowDisplay-Regular.otf",
  variable: "--font-proposal",
  display: "swap",
});

export const dynamic = "force-dynamic";

// El nombre de la pestaña es el nombre que sugiere el navegador al guardar el PDF
export async function generateMetadata({ params }: { params: { projectId: string } }): Promise<Metadata> {
  const project = await prisma.project.findUnique({ where: { id: params.projectId }, select: { name: true } });
  return { title: project ? `Brief - ${project.name}` : "Brief", robots: { index: false, follow: false } };
}

// Brief contestado listo para guardar como PDF (solo para el estudio: la ruta
// pide sesión). Se abre desde el panel del portal del cliente.
export default async function BriefPdfPage({ params }: { params: { projectId: string } }) {
  const project = await prisma.project.findUnique({
    where: { id: params.projectId },
    select: { id: true, name: true, client: true, color: true, clientBrief: true },
  });
  if (!project?.clientBrief) notFound();
  const brief = project.clientBrief;
  const [studio, quote] = await Promise.all([getStudio(), projectQuote(project.id)]);
  const c = quote?.content as unknown as QuoteContent | undefined;

  return (
    <div className={`${helvetica.variable} proposal min-h-screen bg-[#eeeeee] print:bg-white`}>
      <BriefDocument
        projectId={project.id}
        projectName={project.name}
        clientName={project.client}
        brandMark={studio.brandMark}
        accent={c?.accent ?? project.color}
        title={brief.title}
        status={brief.status}
        submittedAt={brief.submittedAt ? brief.submittedAt.toISOString() : null}
        questions={brief.questions as unknown as BriefQuestion[]}
        answers={brief.answers as unknown as BriefAnswers}
        generatedAt={new Date().toISOString()}
      />
    </div>
  );
}
