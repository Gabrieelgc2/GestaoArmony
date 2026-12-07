import type { ChangeEvent } from "react";

export function AddressInputs({
  address,
  note,
  onAddressChange,
  onNoteChange,
}: {
  address: string;
  note: string;
  onAddressChange: (value: string) => void;
  onNoteChange: (value: string) => void;
}) {
  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    onAddressChange(event.target.value);
  }

  function handleNoteChange(event: ChangeEvent<HTMLInputElement>) {
    onNoteChange(event.target.value);
  }

  return (
    <>
      <input
        aria-label="Endereço de instalação"
        value={address}
        onChange={handleAddressChange}
        className="h-9 w-full rounded-lg border border-slate-200 px-3"
      />
      <input
        aria-label="Observação do endereço"
        value={note}
        onChange={handleNoteChange}
        className="h-9 w-full rounded-lg border border-slate-200 px-3"
        placeholder="Observação (opcional)"
      />
    </>
  );
}