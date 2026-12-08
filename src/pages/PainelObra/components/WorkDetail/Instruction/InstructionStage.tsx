import { useEffect, useState } from "react";
import { fetchVisitUsers } from "@/utils/obra/obraRpc";
import type { InstructionDetail, VisitUser } from "@/types/obra";
import { getErrorMessage, instrucaoStyles } from "@/utils/obra/obra";
import { toDateTimeInput, toRecifeIso } from "@/utils/DataConfig";
import { formatWorkDate } from "../../../../../utils/formatWorkDate";
import { PessoaTag } from "@/components/PessoaTag";
import {
  cancelScheduledVisit,
  dismissWorkInstruction,
  recordScheduledVisitExecution,
  reopenWorkInstruction,
  scheduleOrRescheduleInstruction,
  updateInstructionParticipants,
} from "@/utils/obra/instructionsStage";

type Props = {
  workId: number;
  detail: InstructionDetail;
  canAct: boolean;
  busy: boolean;
  perform: (action: () => Promise<unknown>, reportError?: boolean) => Promise<boolean>;
  onError: (message: string) => void;
};

export function InstructionStage({
  workId,
  detail,
  canAct,
  busy,
  perform,
  onError,
}: Props) {
  const [start, setStart] = useState(toDateTimeInput(detail.instrucao_inicio));
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<VisitUser[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [checkingConflicts, setCheckingConflicts] = useState(false);
  const [error, setError] = useState("");

  const showError = (message: string) => {
    setError(message);
  };

  useEffect(() => {
    let active = true;
    fetchVisitUsers(search, null)
      .then((result) => {
        if (active) setUsers(result);
      })
      .catch((error: unknown) => {
        if (active) onError(getErrorMessage(error));
      });
    return () => {
      active = false;
    };
  }, [onError, search]);

  async function runAction(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
    } catch (error) {
      showError(getErrorMessage(error));
    }
  }

  return (
    <div className="border-t border-slate-100 pt-3">
      <div className="flex flex-wrap items-center gap-2 justify-between">
        <h3 className="font-semibold">Instrução de obra</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-bold 
          ${instrucaoStyles[detail.instrucao_status || "PENDENTE"]}`}>
          {detail.instrucao_status || "SEM INSTRUÇÃO"}
        </span>
      </div>
      {detail.instrucao_dispensa_justificativa && (
        <p className="mt-1 text-sm text-slate-600">Dispensada: {detail.instrucao_dispensa_justificativa}</p>
      )}
      {detail.instrucao_inicio && (
        <div className="flex flex-col flex-wrap gap-3">
        <p className="mt-1 text-sm text-slate-600">
          Visita: {formatWorkDate(detail.instrucao_inicio)}
        </p>
        <PessoaTag name={detail.instrucao_participantes} />
        </div>
      )}

      {canAct && (
        <div className="mt-3 grid gap-3">
          {detail.instrucao_status !== "DISPENSADA" ? (
            <>
              <label className="grid gap-1 text-xs font-semibold text-slate-600">
                {detail.instrucao_visita_id ? "Nova data e horário" : "Data e horário da visita"}
                <input
                  type="datetime-local"
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                  className="h-9 w-fit rounded-lg border border-slate-200 px-2 text-sm"
                />
              </label>
              <label className="grid max-w-md gap-1 text-xs font-semibold text-slate-600">
                Buscar participante
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
                  placeholder="Nome ou e-mail"
                />
              </label>
              <div className="flex max-h-40 flex-wrap gap-2 overflow-auto">
                {users.map((person) => (
                  <label key={person.usuario_id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(person.usuario_id)}
                      onChange={(event) => setSelectedUsers((current) =>
                        event.target.checked
                          ? [...current, person.usuario_id]
                          : current.filter((id) => id !== person.usuario_id),
                      )}
                    />
                    {person.nome}
                  </label>
                ))}
                {!users.length && <span className="text-xs text-slate-500">Nenhum participante encontrado.</span>}
              </div>
              <label className="grid max-w-md gap-1 text-xs font-semibold text-slate-600">
                Motivo/observação
                <input
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
                />
              </label>
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={busy || checkingConflicts}
                  className="bg-blue-500 hover:bg-blue-700
         text-white font-bold py-0.5 px-2 border border-blue-700
         text-sm rounded"
                  onClick={() => void runAction(() => scheduleOrRescheduleInstruction({
                    workId,
                    visitId: detail.instrucao_visita_id,
                    start: toRecifeIso(start),
                    participants: selectedUsers,
                    reason,
                  }, {
                    perform,
                    setCheckingConflicts,
                    confirmConflict: (message) => window.confirm(message),
                  }))}
                >
                  {detail.instrucao_visita_id ? "Remarcar visita" : "Agendar visita"}
                </button>
                {detail.instrucao_visita_id && (
                  <>
                    <button
                      disabled={busy || checkingConflicts}
                      className="bg-slate-500 hover:bg-slate-700
                    text-white font-bold py-0.5 px-2 border border-slate-700
                      text-sm rounded"
                      onClick={() => void runAction(() => updateInstructionParticipants({
                        visitId: detail.instrucao_visita_id,
                        participants: selectedUsers,
                      }, perform))}
                    >
                      Atualizar participantes
                    </button>
                    <button
                      disabled={busy || checkingConflicts}
                      className="bg-rose-500 hover:bg-rose-700
         text-white font-bold py-0.5 px-2 border border-rose-700
         text-sm rounded"
                      onClick={() => void runAction(() => cancelScheduledVisit({
                        visitId: detail.instrucao_visita_id,
                        reason,
                      }, perform))}
                    >
                      Cancelar visita
                    </button>
                    {detail.instrucao_status !== "EXECUTADA" && (
                      <button
                        disabled={busy || checkingConflicts}
                        className="bg-emerald-500 hover:bg-emerald-700
         text-white font-bold py-0.5 px-2 border border-emerald-700
         text-sm rounded"
                        onClick={() => void runAction(() => recordScheduledVisitExecution(
                          detail.instrucao_visita_id,
                          toRecifeIso(start),
                          perform,
                        ))}
                      >
                        Registrar execução
                      </button>
                    )}
                  </>
                )}
                <button
                  disabled={busy || checkingConflicts}
                  className="bg-slate-500 hover:bg-slate-700
         text-white font-bold py-0.5 px-2 border border-slate-700
           text-sm rounded"
                  onClick={() => void runAction(() => dismissWorkInstruction({
                    workId,
                    justification: reason,
                  }, perform))}
                >
                  Não se aplica
                </button>
              </div>
            </>
          ) : (
            <button
              disabled={busy || checkingConflicts}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
              onClick={() => void runAction(() => reopenWorkInstruction(workId, perform))}
            >
              Reabrir instrução
            </button>
          )}
        </div>
      )}
    </div>
  );
}