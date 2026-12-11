import { useState } from "react";
import type { InstructionDetail } from "@/types/obra";
import { AddressInputs } from "./AddressInput";
import { enderecoStyles } from "@/utils/obra/obra";

export function AddressSection({
  detail,
  canAct,
  busy,
  onConfirm,
}: {
  detail: InstructionDetail;
  canAct: boolean;
  busy: boolean;
  onConfirm: (address: string, note: string) => Promise<boolean>;
}) {
  const suggestedAddress = detail.endereco_instalacao ?? detail.endereco_sugerido ?? "";
  const [address, setAddress] = useState(suggestedAddress);
  const [note, setNote] = useState(detail.endereco_observacao ?? "");
  const [editing, setEditing] = useState(false);
  const hasConfirmedAddress = detail.endereco_status === "OK";

  async function confirmAddress() {
    if (await onConfirm(address.trim(), note.trim())) setEditing(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Endereço de instalação</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-bold 
          ${enderecoStyles[detail.endereco_status || "PENDENTE"]}`}
          >
          {detail.endereco_status || "SEM ENDEREÇO"}
        </span>
      </div>
      {hasConfirmedAddress && (
        <div className="mt-1 text-sm text-slate-600">
          <p>{detail.endereco_instalacao || suggestedAddress}</p>
          {detail.endereco_observacao && <p>{detail.endereco_observacao}</p>}
        </div>
      )}
      {canAct && hasConfirmedAddress && !editing && (
        <button className="bg-blue-500 hover:bg-blue-700
         text-white font-bold py-0.5 px-2 border border-blue-700 
         text-sm rounded mt-2" onClick={() => setEditing(true)}>
          Alterar endereço
        </button>
      )}
      {canAct && (!hasConfirmedAddress || editing) && (
        <div className="mt-2 flex flex-col gap-2">
          <AddressInputs
            address={address}
            note={note}
            onAddressChange={setAddress}
            onNoteChange={setNote}
          />
          <button
            className="w-fit bg-blue-500 hover:bg-blue-700
         text-white font-bold py-0.5 px-2 border border-blue-700 
         text-sm rounded mt-2"
            disabled={busy || !address.trim()}
            onClick={() => void confirmAddress()}
          >
            {hasConfirmedAddress ? "Alterar endereço" : "Confirmar endereço"}
          </button>
        </div>
      )}
    </div>
  );
}
