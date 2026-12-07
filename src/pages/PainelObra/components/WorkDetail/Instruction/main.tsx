import { useEffect, useState } from "react";
import {
  cancelVisit,
  confirmAddress,
  confirmDeadline,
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
import { getErrorMessage } from "@/utils/obra/obra";
import { toDateTimeInput, toRecifeIso } from "@/utils/DataConfig";
import { formatWorkDate } from "../../../../../utils/formatWorkDate";
import { normalizeParticipants } from "@/utils/obra/obra";
import { AddressSection } from "./Address/AddressSection";
import { DeadlineSection } from "./Deadline/DeadlineSection";

export function InstructionPanel({
  workId,
  detail,
  canAct,
  onRefresh,
  onError,
}: {
  workId: number;
  detail: InstructionDetail;
  canAct: boolean;
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const participants = normalizeParticipants(detail.instrucao_participantes);
  const [start, setStart] = useState(toDateTimeInput(detail.instrucao_inicio));
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<VisitUser[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>(participants.map((person) => person.usuario_id));
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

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

  async function perform(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    try {
      await action();
      await onRefresh();
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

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
    setBusy(true);
    try {
      const conflicts = await fetchScheduleConflicts(selectedUsers, isoStart);
      if (conflicts.length && !window.confirm("Há conflito de horário para um ou mais participantes. Deseja agendar mesmo assim?")) return;
      await scheduleVisit(workId, isoStart, selectedUsers, reason.trim() || null);
      await onRefresh();
    } catch (error) {
      onError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-4 border-t border-slate-100 pt-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <DeadlineSection
          detail={detail}
          canAct={canAct}
          busy={busy}
          onConfirm={(days) => perform(() => confirmDeadline(workId, days))}
        />
        <div className="border-t border-slate-100 pt-3"></div>
        <AddressSection
          detail={detail}
          canAct={canAct}
          busy={busy}
          onConfirm={(address, note) =>
            perform(() => confirmAddress(workId, address, note || ""))
          }
        />
      </div>

      <div className="border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <h3 className="font-semibold">Instrução de obra</h3>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
            {detail.instrucao_status || "PENDENTE"}
          </span>
        </div>
        {detail.instrucao_dispensa_justificativa && (
          <p className="mt-1 text-sm text-slate-600">Dispensada: {detail.instrucao_dispensa_justificativa}</p>
        )}
        {detail.instrucao_inicio && (
          <p className="mt-1 text-sm text-slate-600">
            Visita: {formatWorkDate(detail.instrucao_inicio)} · {participants.map((person) => person.nome).join(", ") || "participantes não informados"}
          </p>
        )}

        {canAct && (
          <div className="mt-3 grid gap-3">
            {detail.instrucao_status !== "DISPENSADA" && (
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
                    disabled={busy}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                    onClick={() => void scheduleOrReschedule()}
                  >
                    {detail.instrucao_visita_id ? "Remarcar visita" : "Agendar visita"}
                  </button>
                  {detail.instrucao_visita_id && (
                    <>
                      <button
                        disabled={busy || !selectedUsers.length}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
                        onClick={() => void perform(() => setVisitParticipants(detail.instrucao_visita_id!, selectedUsers))}
                      >
                        Atualizar participantes
                      </button>
                      <button
                        disabled={busy || !reason.trim()}
                        className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50"
                        onClick={() => void perform(() => cancelVisit(detail.instrucao_visita_id!, reason.trim()))}
                      >
                        Cancelar visita
                      </button>
                      {detail.instrucao_status !== "EXECUTADA" && (
                        <button
                          disabled={busy}
                          className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50"
                          onClick={() => void perform(() => recordVisitExecution(detail.instrucao_visita_id!, new Date().toISOString(), null))}
                        >
                          Registrar execução
                        </button>
                      )}
                    </>
                  )}
                  {detail.instrucao_status !== "DISPENSADA" ? (
                    <button
                      disabled={busy || !reason.trim()}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
                      onClick={() => void perform(() => dismissInstruction(workId, reason.trim()))}
                    >
                      Não se aplica
                    </button>
                  ) : (
                    <button
                      disabled={busy}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
                      onClick={() => void perform(() => reopenInstruction(workId))}
                    >
                      Reabrir instrução
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}