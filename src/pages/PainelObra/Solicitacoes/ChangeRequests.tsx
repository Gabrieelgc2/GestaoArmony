import { useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "@/utils/obra/obra";
import { formatDate } from "@/utils/formatWorkDate";
import { formatTime } from "@/utils/DataConfig";
import { fetchChangeRequests } from "../ObraRpc";
import { useChangeRequests } from "./useChangeRequests";

export function ChangeRequests() {
  const {
    data: requests = [],
    isLoading,
    error: queryError,
  } = useQuery({
    queryKey: ["painel-obra", "change-requests"],
    queryFn: fetchChangeRequests,
  });

  const {
    error,
    denying,
    reason,
    setReason,
    isPending,
    busyRequestId,
    toggleDeny,
    approveRequest,
    confirmDeny,
  } = useChangeRequests();

  const errorMessage = error || (queryError ? getErrorMessage(queryError) : "");

  return (
    <section className="space-y-3">
      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
        >
          {errorMessage}
        </p>
      )}
      {isLoading && <p className="text-sm text-slate-500">Carregando solicitações...</p>}
      {!isLoading && requests.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Não há solicitações de mudança pendentes.
        </p>
      )}
      {requests.map((request) => (
        <article
          key={request.pedido_id}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between">
              <div>
                <p className="font-bold">
                  {request.tipo_pedido === "REMARCAR"
                    ? "Pedido para remarcar"
                    : "Pedido para cancelar"}{" "}
                  · {request.visita_tipo === "INSTRUCAO" ? "Instrução" : "Medição"}
                </p>
                <p className="text-sm text-slate-600">
                  Obra #{request.numero}
                  {request.versao ? ` · ${request.versao}` : ""} — {request.cliente}
                </p>
                <p className="text-xs text-slate-500">
                  {request.empresa_nome} · Solicitado por {request.solicitado_por_nome} em{" "}
                  {formatTime(new Date(request.solicitado_em))}
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                Pendente
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <div>
                <dt className="text-xs font-bold text-slate-500">Data atual</dt>
                <dd>{formatDate(new Date(request.inicio_atual))}</dd>
              </div>
              {request.novo_inicio && (
                <div>
                  <dt className="text-xs font-bold text-slate-500">
                    Nova data solicitada
                  </dt>
                  <dd>{formatDate(new Date(request.novo_inicio))}</dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold text-slate-500">Justificativa</dt>
                <dd>{request.justificativa}</dd>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busyRequestId === request.pedido_id}
              onClick={() => approveRequest(request.pedido_id)}
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              Aprovar
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => toggleDeny(request.pedido_id)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-50"
            >
              Negar
            </button>
          </div>
          {denying === request.pedido_id && (
            <div className="mt-3 grid gap-2 sm:max-w-lg">
              <label className="grid gap-1 text-xs font-semibold text-slate-600">
                Motivo da negativa (obrigatório)
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="rounded-lg border border-slate-200 p-2 text-sm"
                />
              </label>
              <button
                type="button"
                disabled={!reason.trim() || isPending}
                onClick={() => confirmDeny(request.pedido_id)}
                className="w-fit rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Confirmar negativa
              </button>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}

export default ChangeRequests;
