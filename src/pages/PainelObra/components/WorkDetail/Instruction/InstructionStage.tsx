import { useEffect, useState } from "react";
import {
  cancelVisit,
  dismissInstruction,
  fetchScheduleConflicts,
  fetchVisitUsers,
  recordVisitExecution,
  reopenInstruction,
  rescheduleVisit,
  scheduleVisit,
  setVisitParticipants,
} from "@/utils/obra/obraRpc";
import type { InstructionDetail, VisitUser } from "@/types/obra";
import { getErrorMessage, instrucaoStyles } from "@/utils/obra/obra";
import { toDateTimeInput, toRecifeIso } from "@/utils/DataConfig";
import { formatWorkDate } from "../../../../../utils/formatWorkDate";

type Props = {
  workId: number;
  detail: InstructionDetail;
  canAct: boolean;
  busy: boolean;
  perform: (action: () => Promise<unknown>) => Promise<boolean>;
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

  async function scheduleOrReschedule() {
    if (!start || !selectedUsers.length) {
      onError("Informe data, horário e ao menos um participante.");
      return;
    }
    const isoStart = toRecifeIso(start);
    if (detail.instrucao_visita_id) {
      if (!reason.trim()) {
        onError("Informe o motivo da remarcação.");
        return;
      }
      await perform(() => rescheduleVisit(detail.instrucao_visita_id!, isoStart, reason.trim()));
      return;
    }
    setCheckingConflicts(true);
    let conflicts: Record<string, unknown>[];
    try {
      conflicts = await fetchScheduleConflicts(selectedUsers, isoStart);
    } catch (error) {
      onError(getErrorMessage(error));
      return;
    } finally {
      setCheckingConflicts(false);
    }
    if (conflicts.length && !window.confirm("Há conflito de horário para um ou mais participantes. Deseja agendar mesmo assim?")) return;
    await perform(() => scheduleVisit(workId, isoStart, selectedUsers, reason.trim() || null));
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
        <p className="mt-1 text-sm text-slate-600">
          Visita: {formatWorkDate(detail.instrucao_inicio)} · {detail.instrucao_participantes?.length ? detail.instrucao_participantes : "participantes não informados"}
        </p>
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
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={busy || checkingConflicts}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                  onClick={() => void scheduleOrReschedule()}
                >
                  {detail.instrucao_visita_id ? "Remarcar visita" : "Agendar visita"}
                </button>
                {detail.instrucao_visita_id && (
                  <>
                    <button
                      disabled={busy || checkingConflicts || !selectedUsers.length}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
                      onClick={() => void perform(() => setVisitParticipants(detail.instrucao_visita_id!, selectedUsers))}
                    >
                      Atualizar participantes
                    </button>
                    <button
                      disabled={busy || checkingConflicts || !reason.trim()}
                      className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50"
                      onClick={() => void perform(() => cancelVisit(detail.instrucao_visita_id!, reason.trim()))}
                    >
                      Cancelar visita
                    </button>
                    {detail.instrucao_status !== "EXECUTADA" && (
                      <button
                        disabled={busy || checkingConflicts}
                        className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50"
                        onClick={() => void perform(() => recordVisitExecution(detail.instrucao_visita_id!, new Date().toISOString(), null))}
                      >
                        Registrar execução
                      </button>
                    )}
                  </>
                )}
                <button
                  disabled={busy || checkingConflicts || !reason.trim()}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
                  onClick={() => void perform(() => dismissInstruction(workId, reason.trim()))}
                >
                  Não se aplica
                </button>
              </div>
            </>
          ) : (
            <button
              disabled={busy || checkingConflicts}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
              onClick={() => void perform(() => reopenInstruction(workId))}
            >
              Reabrir instrução
            </button>
          )}
        </div>
      )}
    </div>
  );
}