import { useQuery } from "@tanstack/react-query";
import type { InstructionDetail } from "@/types/obra";
import { getErrorMessage, instrucaoStyles } from "@/utils/obra/obra";
import { formatWorkDate } from "@/utils/formatWorkDate";
import { PessoaTag } from "@/components/PessoaTag";
import { fetchVisitUsers } from "../../ObraRpc";
import { useInstructionStage } from "./useInstructionStage";

interface InstructionStageProps {
  workId: number;
  detail: InstructionDetail;
  canAct: boolean;
  parentBusy: boolean;
  onSuccess: () => Promise<void>;
}

export function InstructionStage({
  workId,
  detail,
  canAct,
  parentBusy,
  onSuccess,
}: InstructionStageProps) {
  const {
    start,
    setStart,
    search,
    setSearch,
    selectedUsers,
    toggleUser,
    reason,
    setReason,
    checkingConflicts,
    isMutating,
    error,
    scheduleOrReschedule,
    updateParticipants,
    cancel,
    recordExecution,
    dismiss,
    reopen,
  } = useInstructionStage({ workId, detail, onSuccess });

  const { data: users = [], error: usersError } = useQuery({
    queryKey: ["painel-obra", "visit-users", search],
    queryFn: () => fetchVisitUsers(search, null),
    enabled: canAct,
  });

  const busy = parentBusy || isMutating || checkingConflicts;
  const errorMessage = error || (usersError ? getErrorMessage(usersError) : "");

  return (
    <div className="border-t border-slate-100 pt-3">
      <div className="flex flex-wrap items-center gap-2 justify-between">
        <h3 className="font-semibold">Instrução de obra</h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            instrucaoStyles[detail.instrucao_status || "PENDENTE"]
          }`}
        >
          {detail.instrucao_status || "SEM INSTRUÇÃO"}
        </span>
      </div>
      {detail.instrucao_dispensa_justificativa && (
        <p className="mt-1 text-sm text-slate-600">
          Dispensada: {detail.instrucao_dispensa_justificativa}
        </p>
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
                {detail.instrucao_visita_id
                  ? "Nova data e horário"
                  : "Data e horário da visita"}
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
                  <label
                    key={person.usuario_id}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(person.usuario_id)}
                      onChange={(event) =>
                        toggleUser(person.usuario_id, event.target.checked)
                      }
                    />
                    {person.nome}
                  </label>
                ))}
                {!users.length && (
                  <span className="text-xs text-slate-500">
                    Nenhum participante encontrado.
                  </span>
                )}
              </div>
              <label className="grid max-w-md gap-1 text-xs font-semibold text-slate-600">
                Motivo/observação
                <input
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
                />
              </label>
              {errorMessage && (
                <p role="alert" className="text-xs text-rose-600">
                  {errorMessage}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-0.5 px-2 border border-blue-700 text-sm rounded disabled:opacity-50"
                  onClick={() => void scheduleOrReschedule()}
                >
                  {detail.instrucao_visita_id
                    ? "Remarcar visita"
                    : "Agendar visita"}
                </button>
                {detail.instrucao_visita_id && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      className="bg-slate-500 hover:bg-slate-700 text-white font-bold py-0.5 px-2 border border-slate-700 text-sm rounded disabled:opacity-50"
                      onClick={updateParticipants}
                    >
                      Atualizar participantes
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="bg-rose-500 hover:bg-rose-700 text-white font-bold py-0.5 px-2 border border-rose-700 text-sm rounded disabled:opacity-50"
                      onClick={cancel}
                    >
                      Cancelar visita
                    </button>
                    {detail.instrucao_status !== "EXECUTADA" && (
                      <button
                        type="button"
                        disabled={busy}
                        className="bg-emerald-500 hover:bg-emerald-700 text-white font-bold py-0.5 px-2 border border-emerald-700 text-sm rounded disabled:opacity-50"
                        onClick={recordExecution}
                      >
                        Registrar execução
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  disabled={busy}
                  className="bg-slate-500 hover:bg-slate-700 text-white font-bold py-0.5 px-2 border border-slate-700 text-sm rounded disabled:opacity-50"
                  onClick={dismiss}
                >
                  Não se aplica
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
              onClick={reopen}
            >
              Reabrir instrução
            </button>
          )}
        </div>
      )}
    </div>
  );
}
