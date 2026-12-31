import { useQuery } from "@tanstack/react-query";
import type { MedicaoDetail, PermissoesMedicao } from "@/types/obra";
import { useMedicao } from "@/components/medicao/MedicaoProvider";
import { supabase } from "@/supabaseClient";

interface ItemMedirResumo {
  quantidade: number;
  n_medidas: number;
}

interface StatusSectionProps {
  workId: number;
  detail: MedicaoDetail;
  permissoes: PermissoesMedicao | null;
}

export function StatusSection({
  workId,
  detail,
  permissoes,
}: StatusSectionProps) {
  const { abrirMedicao } = useMedicao();

  const { data: itens = [], isLoading } = useQuery({
    queryKey: ["medicao", "itens", workId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("itens_medir", {
        p_obra: workId,
      });
      if (error) throw error;
      return (data ?? []) as ItemMedirResumo[];
    },
  });

  const totalUnidades = itens.reduce(
    (acc, item) => acc + (item.quantidade ?? 0),
    0,
  );
  const unidadesMedidas = itens.reduce(
    (acc, item) => acc + (item.n_medidas ?? 0),
    0,
  );

  const badge = isLoading
    ? {
        label: "Carregando...",
        className: "bg-slate-100 text-slate-500",
      }
    : unidadesMedidas === 0
      ? {
          label: "Medição não iniciada",
          className: "bg-slate-100 text-slate-600",
        }
      : unidadesMedidas < totalUnidades
        ? {
            label: `Medição parcial · ${unidadesMedidas} de ${totalUnidades}`,
            className: "bg-amber-100 text-amber-800",
          }
        : {
            label: `Medição concluída · ${totalUnidades} de ${totalUnidades}`,
            className: "bg-emerald-100 text-emerald-800",
          };

  const podeAbrirModal =
    Boolean(permissoes?.pode_medir) ||
    Boolean(permissoes?.pode_associar_tipologia) ||
    Boolean(permissoes?.pode_ver);
  const abaInicial = permissoes?.pode_medir
    ? "medir"
    : permissoes?.pode_associar_tipologia
      ? "itens"
      : "medido";
  const botaoLabel = permissoes?.pode_medir
    ? "Abrir medição"
    : permissoes?.pode_associar_tipologia
      ? "Itens e tipologias"
      : "Ver relatório";

  return (
    <div className="rounded-xl px-4 py-3">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-800">Medição por item</h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>

        {podeAbrirModal && (
          <button
            type="button"
            onClick={() => abrirMedicao(workId, abaInicial)}
            className="self-start rounded border border-blue-700 bg-blue-500 px-2 py-0.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            {botaoLabel}
          </button>
        )}
      </div>

      <div className="mt-2 space-y-2 text-sm">
        {detail.medicao_status === "AGUARDANDO_INSTRUCAO" && (
          <p className="text-xs text-slate-500">
            A instrução de obra ainda não foi cumprida para agendar a visita.
          </p>
        )}

        {detail.medicao_status === "GARANTIDA" && (
          <p className="text-xs text-slate-600">
            Garantida em <b>{detail.medicao_garantida_data}</b> —{" "}
            {detail.medicao_garantida_justificativa}
            {detail.data_limite_entrega && (
              <>
                {" "}
                · Entrega limite: <b>{detail.data_limite_entrega}</b>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}