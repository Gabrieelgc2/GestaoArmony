import type { InstructionDetail } from "@/types/obra";
import { InstructionStage } from "./InstructionStage";
import { AddressSection } from "./Address/AddressSection";
import { DeadlineSection } from "./Deadline/DeadlineSection";
import { useInstructionPanel } from "./useInstructionPanel";

interface InstructionPanelProps {
  workId: number;
  detail: InstructionDetail;
  canAct: boolean;
  onError: (message: string) => void;
}

export function InstructionPanel({
  workId,
  detail,
  canAct,
  onError,
}: InstructionPanelProps) {
  const {
    busy,
    invalidateWorkData,
    handleConfirmDeadline,
    handleConfirmAddress,
  } = useInstructionPanel(workId, onError);

  return (
    <div className="mt-3 space-y-4 border-t border-slate-100 pt-4">
      <div className="flex flex-col gap-3">
        <DeadlineSection
          detail={detail}
          canAct={canAct}
          busy={busy}
          onConfirm={handleConfirmDeadline}
        />
        <div className="border-t border-slate-100 pt-3" />
        <AddressSection
          detail={detail}
          canAct={canAct}
          busy={busy}
          onConfirm={handleConfirmAddress}
        />
      </div>
      <InstructionStage
        workId={workId}
        detail={detail}
        canAct={canAct}
        parentBusy={busy}
        onSuccess={invalidateWorkData}
      />
    </div>
  );
}
