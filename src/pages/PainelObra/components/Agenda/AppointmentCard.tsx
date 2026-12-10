import { formatTime, recifeToday, toRecifeIso } from "@/utils/DataConfig";
import type { AppointmentRow } from "@/types/obra";
import {
  cancelVisitChangeRequest,
  recordVisitExecution,
  requestVisitChange,
} from "../../../../utils/obra/obraRpc";
import { useState } from "react";
import { getErrorMessage } from "@/utils/obra/obra";
import { appointmentParticipants } from "@/utils/Agenda";
import { ModalChangeForm } from "./ModalChangeForm";
import { PessoaTag } from "@/components/PessoaTag";

export function AppointmentCard({
  appointment,
  onRefresh,
  onError,
}: {
  appointment: AppointmentRow;
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const isPending = appointment.pedido_status === "PENDENTE";

  async function act(action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      await onRefresh();
      setShowRequestForm(false);
    } catch (cause) {
      onError(getErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`rounded-2xl border border-slate-200 border-l-[5px] bg-white p-4 shadow-sm ${
      appointment.estado === "atrasada" ? 
      "border-l-rose-500" : appointment.estado === "executada" ? 
      "border-l-emerald-500" : "border-l-amber-400"
    }`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold">
            {appointment.tipo === "INSTRUCAO" ? "Instrução de obra" : "Medição"} 
            · #{appointment.numero} {appointment.cliente}
          </p>
          <p className="text-sm text-slate-600">
            {formatTime(appointment.inicio)} · {appointment.empresa_nome}
          </p>
          <p className="text-sm text-slate-600">
           Localização: {appointment.endereco || "Endereço não informado"}
            <br/>
            <PessoaTag name={appointment.participantes || "—"} /> 
          </p>
          {appointment.observacao && 
          <p className="mt-1 text-xs text-slate-500">Obs.: {appointment.observacao}
          </p>
          }
          {appointment.pedido_status && (
            <p className="mt-2 text-xs font-semibold text-amber-800">
              {appointment.pedido_status === "PENDENTE" ? "Aguardando decisão" : `Pedido negado${appointment.pedido_motivo_decisao ? `: ${appointment.pedido_motivo_decisao}` : ""}`}
            </p>
          )}
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize">{appointment.estado}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {appointment.estado !== "executada" && (
          <button disabled={busy} onClick={() => void act(() => recordVisitExecution(appointment.visita_id, recifeToday(), null))} 
          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
            Registrar execução
          </button>
        )}
        {!isPending && appointment.estado !== "executada" && (
          <button
            type="button"
            onClick={() => setShowRequestForm(true)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold"
          >
            Pedir mudança
          </button>
        )}
        {isPending && appointment.pedido_id && (
          <button disabled={busy} onClick={() => void act(() => cancelVisitChangeRequest(appointment.pedido_id!))} 
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-50">
            Desistir do pedido
          </button>
        )}
      </div>
      {showRequestForm && (
        <ModalChangeForm
          busy={busy}
          onCancel={() => setShowRequestForm(false)}
          onSubmit={({ type, newStart, reason }) => {
            void act(() => requestVisitChange(
              appointment.visita_id,
              type,
              reason,
              type === "REMARCAR" ? toRecifeIso(newStart) : null,
            ));
          }}
        />
      )}
    </article>
  );
}