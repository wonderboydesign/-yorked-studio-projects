import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_PHASES } from "@/lib/quotes";
import { nextWorkday, parseWeeks, phaseNotes, phaseTaskName, planPhases, shiftRange, workdaysBetween } from "@/lib/schedule";
import { addDays, daysBetween } from "@/lib/date";
import { phaseOf } from "@/lib/portal";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE"] as const;

// Fases del portal sin pasar por cotización (proyectos que ya iban en curso o
// terminados): se crean con la plantilla del estudio, sin asignar.
// { action: "complete" } marca todas las fases del proyecto como terminadas.
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json().catch(() => ({}));
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 });

  if (body.action === "complete") {
    const tasks = await prisma.task.findMany({ where: { projectId: project.id }, select: { id: true, name: true, status: true, startDate: true, endDate: true, phase: true } });
    const ids = tasks.filter((t) => phaseOf(t)).map((t) => t.id);
    await prisma.task.updateMany({ where: { id: { in: ids } }, data: { status: "DONE" } });
    return NextResponse.json({ updated: ids.length });
  }

  const startDate = typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ? body.startDate : null;
  if (!startDate) return NextResponse.json({ error: "Falta la fecha de inicio" }, { status: 400 });

  // Recalendarizar: mueve juntas todas las fases pendientes (sin tocar las terminadas)
  // para que la primera arranque en startDate, conservando la duración de cada una en
  // días hábiles. Opcional: mover también el vencimiento de los pagos pendientes.
  if (body.action === "reschedule") {
    const all = await prisma.task.findMany({ where: { projectId: project.id }, select: { id: true, name: true, status: true, startDate: true, endDate: true, phase: true } });
    const affected = all.filter((t) => phaseOf(t) && (body.includeDone === true || t.status !== "DONE")).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    if (affected.length === 0) return NextResponse.json({ error: "No hay fases pendientes que mover." }, { status: 400 });
    const earliest = affected[0].startDate;
    const target = nextWorkday(new Date(`${startDate}T00:00:00Z`));
    const n = workdaysBetween(earliest, target);
    const calendarDelta = daysBetween(earliest, target);
    const moved = affected.map((t) => ({ id: t.id, ...shiftRange(t.startDate, t.endDate, n) }));
    const ends = [...all.filter((t) => !affected.some((a) => a.id === t.id)).map((t) => t.endDate), ...moved.map((m) => m.end)];
    const starts = [...all.filter((t) => !affected.some((a) => a.id === t.id)).map((t) => t.startDate), ...moved.map((m) => m.start)];

    const pending = body.movePayments === false ? [] : await prisma.payment.findMany({ where: { projectId: project.id, paidAt: null, dueDate: { not: null } }, select: { id: true, dueDate: true } });
    await prisma.$transaction([
      ...moved.map((m) => prisma.task.update({ where: { id: m.id }, data: { startDate: m.start, endDate: m.end } })),
      prisma.project.update({
        where: { id: project.id },
        data: { startDate: new Date(Math.min(...starts.map((d) => d.getTime()))), endDate: new Date(Math.max(...ends.map((d) => d.getTime()))) },
      }),
      ...pending.map((p) => prisma.payment.update({ where: { id: p.id }, data: { dueDate: addDays(p.dueDate!, calendarDelta) } })),
    ]);
    return NextResponse.json({ moved: moved.length, workdays: n, days: calendarDelta, payments: pending.length, newEnd: new Date(Math.max(...moved.map((m) => m.end.getTime()))) });
  }

  const wanted: { number: string; weeks?: number; status?: string }[] = Array.isArray(body.phases) ? body.phases : [];
  const chosen = DEFAULT_PHASES.filter((ph) => wanted.some((w) => String(w.number) === ph.number));
  if (chosen.length === 0) return NextResponse.json({ error: "Elige al menos una fase" }, { status: 400 });

  const conf = (n: string) => wanted.find((w) => String(w.number) === n)!;
  const plan = planPhases(
    chosen,
    chosen.map((ph) => Number(conf(ph.number).weeks) || parseWeeks(ph.duration)),
    new Date(`${startDate}T00:00:00Z`)
  );
  const first = plan[0].start;
  const last = plan[plan.length - 1].end;

  await prisma.$transaction([
    ...plan.map((p) => {
      const st = conf(p.phase.number).status;
      return prisma.task.create({
        data: {
          name: phaseTaskName(p.phase, project.name),
          phase: p.phase.number,
          projectId: project.id,
          startDate: p.start,
          endDate: p.end,
          status: STATUSES.includes(st as (typeof STATUSES)[number]) ? (st as (typeof STATUSES)[number]) : "TODO",
          notes: phaseNotes(p.phase, project.name),
        },
      });
    }),
    prisma.project.update({
      where: { id: project.id },
      data: {
        startDate: project.startDate < first ? project.startDate : first,
        endDate: project.endDate > last ? project.endDate : last,
      },
    }),
  ]);
  return NextResponse.json({ created: plan.length }, { status: 201 });
}
