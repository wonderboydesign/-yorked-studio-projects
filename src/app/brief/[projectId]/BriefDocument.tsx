"use client";

import { useState } from "react";
import Isotipo from "@/components/Isotipo";
import { BriefAnswers, BriefQuestion, answeredCount, hasAnswer } from "@/lib/brief";

const long = (iso: string) => new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Mexico_City" });

// Hoja A4 con las respuestas del brief; "Descargar PDF" abre el diálogo de impresión
// del navegador (Guardar como PDF), igual que los recibos
export default function BriefDocument({
  projectId,
  projectName,
  clientName,
  brandMark,
  accent,
  title,
  status,
  submittedAt,
  questions,
  answers,
  generatedAt,
}: {
  projectId: string;
  projectName: string;
  clientName: string | null;
  brandMark: string;
  accent: string;
  title: string;
  status: string;
  submittedAt: string | null;
  questions: BriefQuestion[];
  answers: BriefAnswers;
  generatedAt: string;
}) {
  const [showEmpty, setShowEmpty] = useState(false);
  const done = answeredCount(questions, answers);
  const shown = showEmpty ? questions : questions.filter((q) => hasAnswer(answers[q.id]));
  let lastSection = "";

  return (
    <div className="mx-auto max-w-[820px] px-4 py-8 print:max-w-none print:p-0">
      {/* En la hoja del PDF se usa un margen de 16 mm */}
      <style>{`@media print { @page { size: A4; margin: 16mm; } }`}</style>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <a href="/" className="pill-outline no-plus" onClick={(e) => { e.preventDefault(); if (window.history.length > 1) window.history.back(); else window.close(); }}>
          ← Volver
        </a>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={showEmpty} onChange={(e) => setShowEmpty(e.target.checked)} />
            Incluir preguntas sin respuesta
          </label>
          <button type="button" onClick={() => window.print()} className="pill-dark no-plus">
            Descargar PDF <span aria-hidden>↓</span>
          </button>
        </div>
      </div>

      <article className="bg-white px-8 py-10 text-[#111] sm:px-12 print:px-0 print:py-0 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
        <header className="flex items-start justify-between gap-6 border-b border-black pb-6">
          <p className="flex items-center gap-2.5 text-[15px] font-medium tracking-tight">
            <Isotipo className="h-[20px] w-auto" />
            <span>
              {brandMark}
              <sup className="text-[9px]">®</sup>
            </span>
          </p>
          <p className="text-[12px] text-black/70">Brief del cliente</p>
        </header>

        <div className="pt-8">
          <p className="text-[12px] text-black/70">{title}</p>
          <h1 className="mt-1 text-[40px] font-medium leading-[1.05] tracking-[-0.04em]">
            {projectName}
            <span style={{ color: accent }}>.</span>
          </h1>
          <p className="mt-3 text-[13px] text-black/70">
            {clientName ? `${clientName} · ` : ""}
            {status === "submitted" && submittedAt ? `Enviado el ${long(submittedAt)}` : "Borrador, aún sin enviar"} · {done} de {questions.length} preguntas respondidas
          </p>
        </div>

        <div className="mt-8">
          {shown.length === 0 && <p className="border-t border-black/15 py-6 text-[14px] text-black/70">Todavía no hay respuestas.</p>}
          {shown.map((q) => {
            const a = answers[q.id];
            const header = q.section && q.section !== lastSection ? q.section : null;
            if (q.section) lastSection = q.section;
            return (
              <section key={q.id} className="break-inside-avoid">
                {header && <p className="mb-3 mt-8 border-t border-black pt-3 text-[12px] font-medium uppercase tracking-[0.12em] text-black/70">{header}</p>}
                <div className="mb-5">
                  <p className="text-[14px] font-medium leading-snug">{q.label}</p>
                  {hasAnswer(a) ? (
                    <p className="mt-1.5 whitespace-pre-wrap border-l-2 pl-3 text-[13px] leading-relaxed" style={{ borderColor: accent }}>
                      {Array.isArray(a) ? a.join(", ") : (a as string).trim()}
                    </p>
                  ) : (
                    <p className="mt-1.5 border-l-2 border-black/15 pl-3 text-[13px] italic text-black/60">Sin respuesta</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <footer className="mt-10 border-t border-black/15 pt-3 text-[11px] text-black/60">
          Generado el {long(generatedAt)} · {brandMark}
        </footer>
      </article>
    </div>
  );
}
