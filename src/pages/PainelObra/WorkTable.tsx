import { useEffect, useState } from "react";
import {
  fetchCompanies,
  fetchWorks,
  fetchStageCounters
} from "@/utils/obra/obraRpc";

import type { AccessStage, CompanyOption, WorkRow, StageCounter } from "@/types/obra";

type Props = {
  stages: AccessStage[];
  onOpenWork: (workId: number) => void;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível carregar as obras.";
}

export default function WorkTable({ stages, onOpenWork }: Props) {
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [works, setWorks] = useState<WorkRow[]>([]);
  const [selectedStages, setSelectedStages] = useState<string[]>([]);
  const [company, setCompany] = useState("");
  const [customer, setCustomer] = useState("");
  const [number, setNumber] = useState("");
  const [offset, setOffset] = useState(0);
  const [counters, setCounters] = useState<StageCounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const limit = 50;

  useEffect(() => {
    let active = true;
    fetchCompanies()
      .then((result) => {
        if (active) setCompanies(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchWorks({
      etapas: selectedStages,
      empresa: company ? Number(company) : null,
      cliente: customer,
      limite: limit,
      numero: number,
      deslocamento: offset,
    })
      .then((result) => {
        if (active) {
          setWorks(result);
          setError("");
        }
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
  }, [company, customer, number, offset, selectedStages]);

  useEffect(() => {
    let active = true;
    fetchStageCounters({
      empresa: company ? Number(company) : null,
      cliente: customer,
      numero: number,
    })
    .then((result) => {
      if (active) {
        setCounters(result)
      }
    })
    .catch((cause: unknown) => {
      if (active) setError(getErrorMessage(cause));
    });
    return () => {
      active = false;
    };
  }, [company, customer, number]);

  function toggleStage(code: string) {
    setOffset(0);
    setSelectedStages((current) =>
      current.includes(code) ? current.filter((value) => value !== code) : [...current, code],
    );
  }

  function clearFilters() {
    setSelectedStages([]);
    setCompany("");
    setCustomer("");
    setNumber("");
    setOffset(0);
  }

  const allCount = counters.find((counter) => counter.etapa_codigo === null)?.n_obras ?? 0;

  const stageCounts = new Map(
    counters
    .filter((counter) => counter.etapa_codigo !== null)
    .map((counter) => [counter.etapa_codigo, counter.n_obras])
  );

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
            selectedStages.length ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50 text-blue-800"
          }`}
          onClick={() => {
            setSelectedStages([]);
            setOffset(0);
          }}
        >
          Todas as etapas
          <div className="text-sm font-extrabold text-blue-600">
            {allCount}
            </div>
        </button>
        {stages.map((stage) => (
          <button
            key={stage.codigo}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
              selectedStages.includes(stage.codigo)
                ? "border-blue-200 bg-blue-50 text-blue-800"
                : "border-slate-200 bg-white text-slate-700"
            }`}
            aria-pressed={selectedStages.includes(stage.codigo)}
            onClick={() => toggleStage(stage.codigo)}
          >
            {stage.nome} 
            <div className="text-sm font-extrabold text-blue-600">
              {stageCounts.get(stage.codigo)}
            </div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filtrar por empresa"
          value={company}
          onChange={(event) => {
            setCompany(event.target.value);
            setOffset(0);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">Todas as empresas</option>
          {companies.map((item) => (
            <option key={item.empresa_codigo} value={item.empresa_codigo}>{item.empresa_nome}</option>
          ))}
        </select>
        <input
          aria-label="Filtrar por cliente"
          placeholder="Cliente"
          value={customer}
          onChange={(event) => {
            setCustomer(event.target.value);
            setOffset(0);
          }}
          className="h-10 w-48 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        />
        <input
          aria-label="Filtrar por número da obra"
          placeholder="Nº da obra"
          value={number}
          onChange={(event) => {
            setNumber(event.target.value);
            setOffset(0);
          }}
          className="h-10 w-36 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        />
        <button onClick={clearFilters} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold">
          Limpar filtros
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="text-xs uppercase tracking-wide text-slate-500">
            <tr>{["Nº da obra", "Cliente", "Empresa", "Etapas em andamento", "Próximo passo", ""].map((label) => <th key={label} className="border-slate-600 px-3 py-3">{label}</th>)}</tr>
          </thead>
            <tbody className="divide-y divide-slate-200">
             {works.map((work) => (
              <tr key={work.obra_hetmo} className="hover:bg-slate-50">
                <td className="px-3 py-3 font-semibold">{work.numero}{work.versao ? ` · ${work.versao}` : ""}</td>
                <td className="px-3 py-3">{work.cliente}</td>
                <td className="px-3 py-3">{work.empresa_nome}</td>
                <td className="px-3 py-3">{work.em_andamento || "—"}</td>
                <td className="px-3 py-3 text-xs text-slate-600">{work.proximo_passo || "—"}</td>
                <td className="px-3 py-3 text-right">
                  <button className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white" onClick={() => onOpenWork(work.obra_hetmo)}>
                    Abrir
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !works.length && (
              <tr><td className="px-3 py-8 text-center text-slate-500" colSpan={6}>Nenhuma obra encontrada para esses filtros.</td></tr>
            )}
            {loading && <tr><td className="px-3 py-8 text-center text-slate-500" colSpan={6}>Carregando obras...</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end gap-2">
        <button disabled={offset === 0 || loading} onClick={() => setOffset((value) => Math.max(0, value - limit))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50">
          Anterior
        </button>
        <button disabled={works.length < limit || loading} onClick={() => setOffset((value) => value + limit)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50">
          Próxima
        </button>
      </div>
    </section>
  );
}