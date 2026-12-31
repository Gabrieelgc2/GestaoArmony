import { useQuery } from "@tanstack/react-query";
import type { AccessStage } from "@/types/obra";
import { getErrorMessage } from "@/utils/obra/obra";
import {
  fetchInstruction,
  fetchMedicaoDetail,
  fetchPermissoesMedicao,
  fetchWorkHeader,
  fetchWorkHistory,
  fetchWorkItems,
  fetchWorkStages,
} from "../ObraRpc";
import { WorkHeaderCard } from "./WorkHeaderCard";
import { WorkHistorySection } from "./WorkHistorySection";
import { WorkItemsSection } from "./WorkItemsSection";
import { WorkStagesSection } from "./WorkStagesSection";
import { WorkStageDetail } from "./WorkStageDetail";
import { WorkTabs } from "./WorkTabs";
import { useWorkMain } from "./useWorkMain";
import { ModalMedicao } from "@/components/medicao/ModalMedicao";

interface WorkMainProps {
  workId: number;
  accessStages: AccessStage[];
  onBack: () => void;
  onError: (message: string) => void;
}

export function WorkMain({
  workId,
  accessStages,
  onBack,
  onError,
}: WorkMainProps) {
  const {
    tab,
    selectedStageCode,
    historyStage,
    setHistoryStage,
    changeTab,
    selectStage,
    backToStages,
    instructionAccess,
  } = useWorkMain(accessStages);

  const headerQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "header"],
    queryFn: () => fetchWorkHeader(workId),
  });

  const stagesQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "stages"],
    queryFn: () => fetchWorkStages(workId),
  });

  const instructionQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "instruction"],
    queryFn: () => fetchInstruction(workId),
  });

  const medicaoQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "medicao"],
    queryFn: () => fetchMedicaoDetail(workId),
    enabled: selectedStageCode === "MEDICAO",
  });

  const permissoesMedicaoQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "permissoes-medicao"],
    queryFn: () => fetchPermissoesMedicao(workId),
    enabled: selectedStageCode === "MEDICAO",
  });

  const itemsQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "items"],
    queryFn: () => fetchWorkItems(workId),
    enabled: tab === "itens",
  });

  const historyQuery = useQuery({
    queryKey: ["painel-obra", "work", workId, "history", historyStage],
    queryFn: () => fetchWorkHistory(workId, historyStage || null),
    enabled: tab === "historico",
  });

  const loading =
    headerQuery.isLoading || stagesQuery.isLoading || instructionQuery.isLoading;
  const queryError =
    headerQuery.error ||
    stagesQuery.error ||
    instructionQuery.error ||
    (tab === "itens" ? itemsQuery.error : null) ||
    (tab === "historico" ? historyQuery.error : null);

  if (loading) {
    return (
      <p className="p-8 text-center text-sm text-slate-500">
        Carregando dados da obra...
      </p>
    );
  }

  const header = headerQuery.data;
  const stages = stagesQuery.data ?? [];
  const instruction = instructionQuery.data ?? null;
  const items = itemsQuery.data ?? [];
  const history = historyQuery.data ?? [];

  if (!header) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
        {queryError && (
          <p role="alert" className="mb-2 text-sm text-rose-700">
            {getErrorMessage(queryError)}
          </p>
        )}
        <p>Esta obra não está disponível para o seu acesso.</p>
        <button
          type="button"
          className="mt-3 font-semibold underline"
          onClick={onBack}
        >
          Voltar às obras
        </button>
      </section>
    );
  }

  const selectedStage =
    stages.find((stage) => stage.etapa_codigo === selectedStageCode) ?? null;

  return (
    <div className="space-y-4">
      <button
        type="button"
        className="text-sm font-semibold text-blue-700 hover:underline"
        onClick={onBack}
      >
        ← Voltar às obras
      </button>

      {queryError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
        >
          {getErrorMessage(queryError)}
        </p>
      )}

      <WorkHeaderCard header={header} stages={stages} />
      <WorkTabs activeTab={tab} onChange={changeTab} />

      {tab === "etapas" &&
        (selectedStage ? (
          <WorkStageDetail
            workId={workId}
            stage={selectedStage}
            instruction={instruction}
            medicao={medicaoQuery.data ?? null}
            permissoesMedicao={permissoesMedicaoQuery.data ?? null}
            canActOnInstruction={Boolean(
              instructionAccess?.pode_agir && instruction?.pode_agir,
            )}
            canActOnMedicao={Boolean(
              medicaoQuery.data?.pode_agir,
            )}
            onBack={backToStages}
            onError={onError}
          />
        ) : (
          <WorkStagesSection
            instruction={instruction}
            stages={stages}
            onViewDetail={selectStage}
          />
        ))}
      {tab === "itens" && <WorkItemsSection items={items} />}
      {tab === "historico" && (
        <WorkHistorySection
          history={history}
          accessStages={accessStages}
          selectedStage={historyStage}
          onStageChange={setHistoryStage}
        />
      )}
      <ModalMedicao
        obraNumero={String(header.numero)}
        cliente={header.cliente}
        empresa={header.empresa_nome}
        obraItensTipologias={{
          obra_hetmo: header.obra_hetmo,
          numero: header.numero,
          versao: header.versao,
        }}
        podeVer={Boolean(permissoesMedicaoQuery.data?.pode_ver)}
        podeMedir={Boolean(permissoesMedicaoQuery.data?.pode_medir)}
        podeCoordenar={Boolean(permissoesMedicaoQuery.data?.pode_associar_tipologia)}
      />
    </div>

  );
}

export default WorkMain;
