import { useState } from "react";
import { confirmAddress, confirmDeadline } from "@/utils/obra/obraRpc";
import type { InstructionDetail } from "@/types/obra";
import { getErrorMessage } from "@/utils/obra/obra";
import { InstructionStage } from "./InstructionStage";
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
  const [busy, setBusy] = useState(false);

  async function perform(
    action: () => Promise<unknown>,
    reportError = true,
  ): Promise<boolean> {
    setBusy(true);
    try {
      await action();
      await onRefresh();
      return true;
    } catch (error) {
      if (reportError) {
        onError(getErrorMessage(error));
        return false;
      }
      throw error;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-4 border-t border-slate-100 pt-4">
      <div className="flex flex-col gap-3">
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
      <InstructionStage
        workId={workId}
        detail={detail}
        canAct={canAct}
        busy={busy}
        perform={perform}
        onError={onError}
      />
    </div>
  );
}