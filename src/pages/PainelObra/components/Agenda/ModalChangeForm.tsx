import { useId, useState, type FormEvent } from "react";

type RequestType = "REMARCAR" | "CANCELAR";

interface ModalChangeFormProps {
  busy: boolean;
  onCancel: () => void;
  onSubmit: (request: {
    type: RequestType;
    newStart: string;
    reason: string;
  }) => void;
}

export function ModalChangeForm({
  busy,
  onCancel,
  onSubmit,
}: ModalChangeFormProps) {
  const id = useId();
  const [requestType, setRequestType] = useState<RequestType>("REMARCAR");
  const [newStart, setNewStart] = useState("");
  const [reason, setReason] = useState("");
  const canSubmit =
    reason.trim().length > 0 &&
    (requestType === "CANCELAR" || newStart.length > 0);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !canSubmit) return;
    onSubmit({ type: requestType, newStart, reason: reason.trim() });
  }

  return (
    <form
      aria-label="Pedir mudança de visita"
      onSubmit={submit}
      className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 sm:max-w-lg"
    >
      <label htmlFor={`${id}-type`} className="grid gap-1 text-xs font-semibold">
        Tipo do pedido
        <select
          id={`${id}-type`}
          value={requestType}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "REMARCAR" || value === "CANCELAR") {
              setRequestType(value);
            }
          }}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
        >
          <option value="REMARCAR">Remarcar visita</option>
          <option value="CANCELAR">Cancelar visita</option>
        </select>
      </label>

      {requestType === "REMARCAR" && (
        <label htmlFor={`${id}-start`} className="grid gap-1 text-xs font-semibold">
          Nova data e horário
          <input
            id={`${id}-start`}
            type="datetime-local"
            required
            value={newStart}
            onChange={(event) => setNewStart(event.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
          />
        </label>
      )}

      <label htmlFor={`${id}-reason`} className="grid gap-1 text-xs font-semibold">
        Justificativa
        <textarea
          id={`${id}-reason`}
          rows={2}
          required
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white p-2 text-sm"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy || !canSubmit}
          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          Enviar pedido
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
