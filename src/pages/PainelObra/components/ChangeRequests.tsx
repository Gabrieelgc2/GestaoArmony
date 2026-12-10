import { useEffect, useState } from "react";
import {
  decideVisitChangeRequest,
  fetchChangeRequests,
} from "../../../utils/obra/obraRpc";
import type { ChangeRequest } from "@/types/obra";
import { getErrorMessage } from "@/utils/obra/obra";
import { formatDate } from "@/utils/formatWorkDate";
import { formatTime } from "@/utils/DataConfig";

type Props = { onChanged: () => void };

export default function ChangeRequests({ onChanged }: Props) {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [denying, setDenying] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    let active = true;
    fetchChangeRequests()
      .then((result) => {
        if (!active) return;
        setRequests(result);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function reload() {
    setLoading(true);
    try {
      setRequests(await fetchChangeRequests());
      setError("");
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  async function decide(requestId: string, approve: boolean, decisionReason: string | null) {
    setBusy(requestId);
    try {
      await decideVisitChangeRequest(requestId, approve, decisionReason);
      setDenying(null);
      setReason("");
      await reload();
      onChanged();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="space-y-3">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {loading && <p className="text-sm text-slate-500">Carregando solicitações...</p>}
      {!loading && requests.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Não há solicitações de mudança pendentes.
        </p>
      )}
      {requests.map((request) => (    
        <article key={request.pedido_id} 
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between">
            <div>
              <p className="font-bold">
                {request.tipo_pedido === "REMARCAR" ? "Pedido para remarcar" : "Pedido para cancelar"} · {request.visita_tipo === "INSTRUCAO" ? "Instrução" : "Medição"}
              </p>
              <p className="text-sm text-slate-600">Obra #{request.numero}{request.versao ? ` · ${request.versao}` : ""} — {request.cliente}</p>
              <p className="text-xs text-slate-500">{request.empresa_nome} · Solicitado por {request.solicitado_por_nome} em {formatTime(new Date(request.solicitado_em))}</p>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Pendente</span>
          </div>
          <div className="flex flex-col gap-2">
            <div>
              <dt className="text-xs font-bold text-slate-500">Data atual</dt>
              <dd>{formatDate(new Date(request.inicio_atual))}</dd>
              </div>
            {request.novo_inicio && <div><dt className="text-xs font-bold text-slate-500">Nova data solicitada</dt><dd>{formatDate(new Date(request.novo_inicio))}</dd></div>}
            <div className="sm:col-span-2"><dt className="text-xs font-bold text-slate-500">Justificativa</dt><dd>{request.justificativa}</dd></div>
          </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button disabled={busy === request.pedido_id} onClick={() => void decide(request.pedido_id, true, null)} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
              Aprovar
            </button>
            <button disabled={Boolean(busy)} onClick={() => {
              setDenying((current) => current === request.pedido_id ? null : request.pedido_id);
              setReason("");
            }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-50">
              Negar
            </button>
          </div>
          {denying === request.pedido_id && (
            <div className="mt-3 grid gap-2 sm:max-w-lg">
              <label className="grid gap-1 text-xs font-semibold text-slate-600">
                Motivo da negativa (obrigatório)
                <textarea rows={2} value={reason} onChange={(event) => setReason(event.target.value)} className="rounded-lg border border-slate-200 p-2 text-sm" />
              </label>
              <button
                disabled={!reason.trim() || Boolean(busy)}
                onClick={() => void decide(request.pedido_id, false, reason.trim())}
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