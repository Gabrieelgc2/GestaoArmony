import { useCallback, useEffect, useState } from "react";
import {
  fetchInstruction,
  fetchWorkHeader,
  fetchWorkHistory,
  fetchWorkItems,
  fetchWorkStages,
} from "../../../../utils/obra/obraRpc";
import type {
  AccessStage,
  HistoryRow,
  InstructionDetail,
  WorkHeader,
  WorkItemRow,
  WorkStage,
} from "../../../../types/obra";
import { getErrorMessage } from "@/utils/obra/obra";
import { WorkHeaderCard } from "./WorkHeaderCard";
import { WorkHistorySection } from "./WorkHistorySection";
import { WorkItemsSection } from "./WorkItemsSection";
import { WorkStagesSection } from "./WorkStagesSection";
import { WorkStageDetail } from "./WorkStageDetail";
import { WorkTabs, type WorkTab } from "./WorkTabs";

type Props = {
  workId: number;
  accessStages: AccessStage[];
  onBack: () => void;
  onError: (message: string) => void;
  onChanged: () => void;
};

export default function WorkMain({ workId, accessStages, onBack, onError, onChanged }: Props) {
  const [header, setHeader] = useState<WorkHeader | null>(null);
  const [stages, setStages] = useState<WorkStage[]>([]);
  const [items, setItems] = useState<WorkItemRow[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [instruction, setInstruction] = useState<InstructionDetail | null>(null);
  const [tab, setTab] = useState<WorkTab>("etapas");
  const [selectedStageCode, setSelectedStageCode] = useState<string | null>(null);
  const [historyStage, setHistoryStage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadHeader = useCallback(async () => {
    const [workHeader, workStages] = await Promise.all([
      fetchWorkHeader(workId),
      fetchWorkStages(workId),
    ]);
    setHeader(workHeader);
    setStages(workStages);
  }, [workId]);

  const loadInstruction = useCallback(async () => {
    setInstruction(await fetchInstruction(workId));
  }, [workId]);

  const loadHistory = useCallback(async () => {
    setHistory(await fetchWorkHistory(workId, historyStage || null));
  }, [historyStage, workId]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchWorkHeader(workId), fetchWorkStages(workId), fetchInstruction(workId)])
      .then(([workHeader, workStages, workInstruction]) => {
        if (!active) return;
        setHeader(workHeader);
        setStages(workStages);
        setInstruction(workInstruction);
      })
      .catch((error: unknown) => {
        if (active) onError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workId, onError]);

  useEffect(() => {
    if (tab === "itens") {
      fetchWorkItems(workId)
        .then(setItems)
        .catch((error: unknown) => onError(getErrorMessage(error)));
    }
    if (tab === "historico") {
      fetchWorkHistory(workId, historyStage || null)
        .then(setHistory)
        .catch((error: unknown) => onError(getErrorMessage(error)));
    }
  }, [historyStage, onError, tab, workId]);

  const refresh = useCallback(async () => {
    try {
      await Promise.all([loadHeader(), loadInstruction()]);
      if (tab === "historico") await loadHistory();
      onChanged();
    } catch (error) {
      onError(getErrorMessage(error));
    }
  }, [loadHeader, loadHistory, loadInstruction, onChanged, onError, tab]);

  if (loading) {
    return <p className="p-8 text-center text-sm text-slate-500">Carregando dados da obra...</p>;
  }
  
  if (!header) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
        <p>Esta obra não está disponível para o seu acesso.</p>
        <button className="mt-3 font-semibold underline" onClick={onBack}>Voltar às obras</button>
      </section>
    );
  }

  const instructionAccess = accessStages.find((stage) => stage.codigo === "INSTRUCAO");
  const selectedStage = stages.find((stage) => stage.etapa_codigo === selectedStageCode) ?? null;

  function changeTab(nextTab: WorkTab) {
    setTab(nextTab);
    setSelectedStageCode(null);
  }

  return (
    <div className="space-y-4">
      <button className="text-sm font-semibold text-blue-700 hover:underline" onClick={onBack}>
        ← Voltar às obras
      </button>

      <WorkHeaderCard header={header} stages={stages} />
      <WorkTabs activeTab={tab} onChange={changeTab} />

      {tab === "etapas" && (
        selectedStage ? (
          <WorkStageDetail
            workId={workId}
            stage={selectedStage}
            instruction={instruction}
            canActOnInstruction={Boolean(instructionAccess?.pode_agir && instruction?.pode_agir)}
            onBack={() => setSelectedStageCode(null)}
            onRefresh={refresh}
            onError={onError}
          />
        ) : (
          <WorkStagesSection
            instruction={instruction}
            stages={stages}
            onViewDetail={(stage) => setSelectedStageCode(stage.etapa_codigo)}
          />
        )
      )}
      {tab === "itens" && <WorkItemsSection items={items} />}
      {tab === "historico" && (
        <WorkHistorySection
          history={history}
          accessStages={accessStages}
          selectedStage={historyStage}
          onStageChange={setHistoryStage}
        />
      )}
    </div>
  );
}
