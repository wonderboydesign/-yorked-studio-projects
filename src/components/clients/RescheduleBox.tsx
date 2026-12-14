"use client";

import { useState } from "react";
import { formatShort } from "@/lib/date";
import { addWorkdays, nextWorkday, shiftRange, workdaysBetween } from "@/lib/schedule";
import { Button } from "../branding/ui";

type Notify = (message: string, tone?: "ok" | "error") => void;
interface Phase {
  number: string;
  name: string;
  start: string;
  end: string;
  state: string;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

// Recalendarizar proyecto: mueve juntas todas las fases pendientes (las
// terminadas no se tocan) conservando su duración en días hábiles, y opcionalmente
// el vencimiento de los pagos pendientes
export default function RescheduleBox({
  projectId,
  phases,
  pendingPayments,
  manualEnd,
  notify,
  onDone,
}: {
  projectId: string;
  phases: Phase[];
  pendingPayments: number;
  manualEnd: string | null;
  notify: Notify;
  onDone: () => void;
}) {
  const pending = phases.filter((p) => p.state !== "done").sort((a, b) => a.start.localeCompare(b.start));
  const earliest = pending[0] ? new Date(pending[0].start) : null;
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState("");
  const [movePayments, setMovePayments] = useState(true);
  const [busy, setBusy] = useState(false);

  if (!earliest) return null;

  const target = start ? nextWorkday(new Date(`${start}T00:00:00Z`)) : earliest;
  const n = start ? workdaysBetween(earliest, target) : 0;
  const moved = pending.map((p) => ({ p, ...shiftRange(new Date(p.start), new Date(p.end), n) }));
  const oldEnd = new Date(Math.max(...pending.map((p) => new Date(p.end).getTime())));
  const newEnd = new Date(Math.max(...moved.map((m) => m.end.getTime())));

  function openBox() {
    setStart(iso(earliest!));
    setOpen(true);
  }

  async function apply() {
    if (n === 0) return notify("Elige una fecha distinta a la actual.", "error");
    if (!window.confirm(`¿Mover ${pending.length} ${pending.length === 1 ? "fase" : "fases"} ${Math.abs(n)} días hábiles ${n > 0 ? "más adelante" : "antes"}? La nueva entrega sería el ${formatShort(newEnd)}.`)) return;
    setBusy(true);
    const res = await fetch(`/api/projects/${projectId}/phases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reschedule", startDate: start, movePayments }),
    });
    const data = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok) return notify(data?.error ?? "No se pudo recalendarizar.", "error");
    notify(`Listo: ${data.moved} ${data.moved === 1 ? "fase movida" : "fases movidas"}${data.payments ? ` y ${data.payments} ${data.payments === 1 ? "pago" : "pagos"}` : ""}`);
    setOpen(false);
    onDone();
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink/[0.04] px-4 py-3">
        <p className="min-w-0 flex-1 text-xs text-muted">¿Se atrasó el arranque o un pago? Mueve todas las fases pendientes juntas.</p>
        <Button onClick={openBox}>Recalendarizar proyecto</Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl bg-ink/[0.04] p-4">
      <p className="text-sm">Recalendarizar proyecto</p>
      <p className="text-xs text-muted">
        Mueve las {pending.length} {pending.length === 1 ? "fase pendiente" : "fases pendientes"} juntas, conservando la duración de cada una
        (sin fines de semana ni festivos). Las terminadas no se tocan. El portal del cliente se actualiza solo.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1">
          <span className="block text-[11px] text-muted">La primera fase pendiente arrancará el</span>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="field rounded-lg px-2.5 py-1.5 text-sm" />
        </label>
        {[
          ["+1 semana", 5],
          ["+2 semanas", 10],
          ["+1 mes", 21],
        ].map(([label, days]) => (
          <button key={label} type="button" onClick={() => setStart(iso(addWorkdays(earliest, Number(days))))} className="rounded-full bg-button px-3 py-1.5 text-xs hover:bg-button-hover">
            {label}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-line text-xs">
        {moved.map(({ p, start: s, end: e }) => (
          <li key={`${p.number}-${p.start}`} className="flex items-center justify-between gap-3 py-1.5">
            <span className="min-w-0 truncate">
              <span className="text-muted">Fase {p.number} · </span>
              {p.name}
            </span>
            <span className="shrink-0 tabular-nums text-muted">
              {formatShort(new Date(p.start))} – {formatShort(new Date(p.end))}
              {n !== 0 && (
                <>
                  {" → "}
                  <span className="text-ink">
                    {formatShort(s)} – {formatShort(e)}
                  </span>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
      {n !== 0 && (
        <p className="text-xs">
          Entrega final: <span className="text-muted">{formatShort(oldEnd)}</span> → <span className="text-ink">{formatShort(newEnd)}</span> ({n > 0 ? "+" : ""}
          {n} días hábiles)
        </p>
      )}
      {manualEnd && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Ojo: tienes una fecha de entrega manual en el ajuste de abajo; no se mueve sola, cámbiala si hace falta.
        </p>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={movePayments} onChange={(e) => setMovePayments(e.target.checked)} />
        Mover también el vencimiento de los pagos pendientes{pendingPayments > 0 ? ` (${pendingPayments})` : ""}
      </label>
      <div className="flex justify-end gap-2">
        <Button tone="ghost" onClick={() => setOpen(false)} disabled={busy}>
          Cancelar
        </Button>
        <Button tone="primary" onClick={apply} disabled={busy || n === 0}>
          {busy ? "Moviendo…" : "Recalendarizar"}
        </Button>
      </div>
    </div>
  );
}
