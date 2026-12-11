import { useState } from "react";
import type { InstructionDetail } from "@/types/obra";
import { prazoStyles } from "@/utils/obra/obra";
import { DeadlineInput } from "./DeadlineInput";

export function DeadlineSection({
  detail,
  canAct,
  busy,
  onConfirm,
}: {
  detail: InstructionDetail;
  canAct: boolean;
  busy: boolean;
  onConfirm: (days: number) => Promise<boolean>;
}) {
  const [days, setDays] = useState(String(detail.prazo_dias ?? ""));
  const [editing, setEditing] = useState(false);
  const hasDeadline = Boolean(detail.prazo_dias);
  const validDays = Number.isInteger(Number(days)) && Number(days) >= 1 && Number(days) <= 730;

  async function confirmDeadline() {
    if (await onConfirm(Number(days))) setEditing(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Prazo acordado</h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            prazoStyles[detail.prazo_status] || "bg-slate-100 text-slate-700"
          }`}
        >
          {detail.prazo_status || "SEM PRAZO"}
        </span>
      </div>
      <p className="text-sm text-slate-600">
        {detail.prazo_dias ? ` · ${detail.prazo_dias} dias após a medição` : ""}
      </p>
      {canAct && hasDeadline && !editing && (
        <button className="bg-blue-500 hover:bg-blue-700
         text-white font-bold py-0.5 px-2 border border-blue-700 
         text-sm rounded mt-2" 
         onClick={() => setEditing(true)}>
          Alterar prazo
        </button>
      )}
      {canAct && (!hasDeadline || editing) && (
        <div className="mt-2 flex flex-col gap-2">
          <DeadlineInput value={days} onChange={setDays} />
          <button
            className="w-fit rounded bg-blue-500 hover:bg-blue-700
         text-white font-bold py-0.5 px-2 border border-blue-700 
         text-sm mt-2"
            disabled={busy || !validDays}
            onClick={() => void confirmDeadline()}
          >
            {hasDeadline ? "Alterar prazo" : "Confirmar prazo"}
          </button>
        </div>
      )}
    </div>
  );
}
