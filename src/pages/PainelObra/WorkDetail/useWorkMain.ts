import { useCallback, useState } from "react";
import type { AccessStage, WorkStage } from "@/types/obra";
import type { WorkTab } from "./WorkTabs";

export function useWorkMain(accessStages: AccessStage[]) {
  const [tab, setTab] = useState<WorkTab>("etapas");
  const [selectedStageCode, setSelectedStageCode] = useState<string | null>(null);
  const [historyStage, setHistoryStage] = useState("");

  const changeTab = useCallback((nextTab: WorkTab) => {
    setTab(nextTab);
    setSelectedStageCode(null);
  }, []);

  const selectStage = useCallback((stage: WorkStage) => {
    setSelectedStageCode(stage.etapa_codigo);
  }, []);

  const backToStages = useCallback(() => {
    setSelectedStageCode(null);
  }, []);

  const instructionAccess = accessStages.find(
    (stage) => stage.codigo === "INSTRUCAO",
  );

  return {
    tab,
    selectedStageCode,
    historyStage,
    setHistoryStage,
    changeTab,
    selectStage,
    backToStages,
    instructionAccess,
  };
}
