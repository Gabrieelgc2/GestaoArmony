import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { MedicaoDetail } from "@/types/obra";
import { getErrorMessage, medicaoLabels, medicaoStyles } from "@/utils/obra/obra";
import { formatTime, toRecifeIso } from "@/utils/DataConfig";
import {
  fetchScheduleConflicts,
  fetchVisitUsers,
} from "../../ObraRpc";
import type { useMedicaoStage } from "./useMedicaoStage";
import { PessoaTag } from "@/components/PessoaTag";
import { formatWorkDate } from "@/utils/formatWorkDate";

interface PlanejamentoSectionProps {
  detail: MedicaoDetail;
  busy: boolean;
  stage: ReturnType<typeof useMedicaoStage>;
  podePlanejar: boolean;
  onAgendar: (
    inicio: string,
    participantes: string[],
    observacao: string,
  ) => Promise<boolean>;
  onRemarcar: (
    visita: string,
    inicio: string,
    participantes: string[],
    motivo: string,
  ) => Promise<boolean>;
  onCancelar: (visita: string, motivo: string) => Promise<boolean>;
}

export function PlanejamentoSection({
  detail,
  busy,
  stage,
  podePlanejar,
  onAgendar,
  onRemarcar,
  onCancelar,
}: PlanejamentoSectionProps) {
  const { data: users = [], error: usersError } = useQuery({
    queryKey: ["painel-obra", "visit-users", stage.search],
    queryFn: () => fetchVisitUsers(stage.search, null),
  });
  const [checkingConflicts, setCheckingConflicts] = useState(false);
  const [error, setError] = useState("");
  const errorMessage =
    error || (usersError ? getErrorMessage(usersError) : "");

  const temVisitaViva = Boolean(detail.medicao_visita_id);

  async function confirmar() {
    if (!stage.inicio) return;
    const inicioIso = toRecifeIso(stage.inicio);
    setError("");

    setCheckingConflicts(true);
    let conflicts: Record<string, unknown>[];
    try {
      conflicts = await fetchScheduleConflicts(
        stage.selectedUsers,
        inicioIso,
        detail.medicao_visita_id ?? null,
      );
    } catch (cause) {
      setError(getErrorMessage(cause));
      return;
    } finally {
      setCheckingConflicts(false);
    }

    if (
      conflicts.length &&
      !window.confirm(
        "Há conflito de horário para um ou mais participantes. Deseja continuar mesmo assim?",
      )
    ) {
      return;
    }

    if (detail.medicao_visita_id) {
      await onRemarcar(
        detail.medicao_visita_id,
        inicioIso,
        stage.selectedUsers,
        stage.motivo,
      );
    } else {
      await onAgendar(inicioIso, stage.selectedUsers, stage.motivo);
    }
  }

  async function cancelar() {
    if (!detail.medicao_visita_id) return;
    await onCancelar(detail.medicao_visita_id, stage.motivo);
  }

  return (
    <>
      <div className="flex justify-between">
        <h3 className="font-semibold">
          {temVisitaViva ? "Remarcar visita de medição" : "Visita de medição"}
        </h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${medicaoStyles[detail.medicao_status]}`}
        >
          {medicaoLabels[detail.medicao_status]}
        </span>
      </div>

      {temVisitaViva && detail.medicao_inicio && (
        <div className="flex flex-col flex-wrap gap-3">
        <p className="text-sm text-slate-600">
          Visita: {formatWorkDate(detail.medicao_inicio)}
        </p>
          {detail.medicao_participantes && (
          <PessoaTag name={detail.medicao_participantes} />
          )}
          </div>
      )}

      {podePlanejar && (
        <>
          <label className="grid gap-1 text-xs font-semibold text-slate-600">
            Data e horário
            <input
              type="datetime-local"
              value={stage.inicio}
              onChange={(event) => stage.setInicio(event.target.value)}
              className="h-9 w-fit rounded-lg border border-slate-200 px-2 text-sm"
            />
          </label>

          <label className="grid max-w-md gap-1 text-xs font-semibold text-slate-600">
            Buscar participante
            <input
              value={stage.search}
              onChange={(event) => stage.setSearch(event.target.value)}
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
                  checked={stage.selectedUsers.includes(person.usuario_id)}
                  onChange={(event) =>
                    stage.toggleUser(person.usuario_id, event.target.checked)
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
              value={stage.motivo}
              onChange={(event) => stage.setMotivo(event.target.value)}
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
            />
          </label>
        </>
      )}

      {errorMessage && (
        <p role="alert" className="text-xs text-rose-600">
          {errorMessage}
        </p>
      )}

      {podePlanejar && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy || checkingConflicts || !stage.inicio}
            onClick={() => void confirmar()}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-0.5 px-2 border border-blue-700 text-sm rounded disabled:opacity-50"
          >
            {temVisitaViva ? "Remarcar visita" : "Agendar visita"}
          </button>
          {temVisitaViva && (
            <>
            <button
              type="button"
              disabled={busy}
              onClick={stage.updateParticipants}
              className="bg-slate-500 hover:bg-slate-700 text-white font-bold py-0.5 px-2 border border-slate-700 text-sm rounded disabled:opacity-50"
            >
              Atualizar participantes
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void cancelar()}
              className="bg-rose-500 hover:bg-rose-700 text-white font-bold py-0.5 px-2 border border-rose-700 text-sm rounded disabled:opacity-50"
            >
              Cancelar visita
            </button>
            </>
          )}
        </div>
      )}
    </>
  );
}