import { useState } from "react";
import type { MedicaoDetail, PermissoesMedicao } from "@/types/obra";

interface GarantidaSectionProps {
  detail: MedicaoDetail;
  permissoes: PermissoesMedicao | null;
  canAct: boolean;
  busy: boolean;
  garantidaOpen: boolean;
  dataGarantida: string;
  justificativa: string;
  onToggleGarantida: () => void;
  onDataChange: (data: string) => void;
  onJustificativaChange: (justificativa: string) => void;
  onCancelar: () => void;
  onConfirmar: () => void;
  onDesfazer: () => void;
  onConcluir: () => Promise<boolean>;
}

export function GarantidaSection({
  detail,
  permissoes,
  canAct,
  busy,
  garantidaOpen,
  dataGarantida,
  justificativa,
  onToggleGarantida,
  onDataChange,
  onJustificativaChange,
  onCancelar,
  onConfirmar,
  onDesfazer,
  onConcluir,
}: GarantidaSectionProps) {
  const [confirmandoConclusao, setConfirmandoConclusao] = useState(false);

  if (!canAct) return null;

  const isGarantida = detail.medicao_status === "GARANTIDA";
  const temVisitaViva = Boolean(detail.medicao_visita_id);
  const handleConcluir = async () => {
    const concluida = await onConcluir();
    if (concluida) setConfirmandoConclusao(false);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {!isGarantida && !temVisitaViva && (
          <button
            type="button"
            disabled={busy}
            onClick={onToggleGarantida}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Marcar como garantida
          </button>
        )}

        {isGarantida && (
          <button
            type="button"
            disabled={busy}
            onClick={onDesfazer}
            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            Desfazer garantida
          </button>
        )}

        {permissoes?.pode_concluir && !detail.medicao_concluida && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmandoConclusao(true)}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            Concluir etapa Medição
          </button>
        )}

        {confirmandoConclusao && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
              <h3 className="text-base font-bold text-slate-900">
                Concluir etapa Medição?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Confirme a conclusão da etapa Medição desta obra.
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmandoConclusao(false)}
                  className="h-9 rounded-full border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleConcluir()}
                  className="h-9 rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                >
                  Concluir etapa
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {garantidaOpen && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onConfirmar();
          }}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700">
              Data garantida
              <input
                type="date"
                required
                value={dataGarantida}
                onChange={(event) => onDataChange(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Justificativa
              <input
                type="text"
                required
                value={justificativa}
                onChange={(event) => onJustificativaChange(event.target.value)}
                placeholder="Ex.: medidas definitivas enviadas pelo cliente"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancelar}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Confirmar garantida
            </button>
          </div>
        </form>
      )}
    </>
  );
}
