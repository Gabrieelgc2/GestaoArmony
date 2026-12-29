import { useQuery } from "@tanstack/react-query";
import type { AccessStage } from "@/types/obra";
import { getErrorMessage } from "@/utils/obra/obra";
import { fetchCompanies, fetchStageCounters, fetchWorks } from "../ObraRpc";
import { useWorkTable } from "./useWorkTable";

interface WorkTableProps {
  stages: AccessStage[];
  onOpenWork: (workId: number) => void;
}

export function WorkTable({ stages, onOpenWork }: WorkTableProps) {
  const {
    selectedStages,
    company,
    customer,
    number,
    offset,
    limit,
    worksFilters,
    counterFilters,
    toggleStage,
    clearStages,
    handleCompanyChange,
    handleCustomerChange,
    handleNumberChange,
    clearFilters,
    previousPage,
    nextPage,
    getStageCounts,
  } = useWorkTable();

  const companiesQuery = useQuery({
    queryKey: ["painel-obra", "companies"],
    queryFn: fetchCompanies,
  });

  const worksQuery = useQuery({
    queryKey: ["painel-obra", "works", worksFilters],
    queryFn: () => fetchWorks(worksFilters),
  });

  const countersQuery = useQuery({
    queryKey: ["painel-obra", "stage-counters", counterFilters],
    queryFn: () => fetchStageCounters(counterFilters),
  });

  const companies = companiesQuery.data ?? [];
  const works = worksQuery.data ?? [];
  const counters = countersQuery.data ?? [];
  const loading = worksQuery.isLoading;
  const error = companiesQuery.error || worksQuery.error || countersQuery.error;

  const { allCount, stageCounts } = getStageCounts(counters);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
            selectedStages.length
              ? "border-slate-200 bg-white"
              : "border-blue-200 bg-blue-50 text-blue-800"
          }`}
          onClick={clearStages}
        >
          Todas as etapas
          <span className="text-sm font-extrabold text-blue-600">{allCount}</span>
        </button>
        {stages.map((stage) => (
          <button
            key={stage.codigo}
            type="button"
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
              selectedStages.includes(stage.codigo)
                ? "border-blue-200 bg-blue-50 text-blue-800"
                : "border-slate-200 bg-white text-slate-700"
            }`}
            aria-pressed={selectedStages.includes(stage.codigo)}
            onClick={() => toggleStage(stage.codigo)}
          >
            {stage.nome}
            <span className="text-sm font-extrabold text-blue-600">
              {stageCounts.get(stage.codigo) ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filtrar por empresa"
          value={company}
          onChange={(event) => handleCompanyChange(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">Todas as empresas</option>
          {companies.map((item) => (
            <option key={item.empresa_codigo} value={item.empresa_codigo}>
              {item.empresa_nome}
            </option>
          ))}
        </select>
        <input
          aria-label="Filtrar por cliente"
          placeholder="Cliente"
          value={customer}
          onChange={(event) => handleCustomerChange(event.target.value)}
          className="h-10 w-48 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        />
        <input
          aria-label="Filtrar por número da obra"
          placeholder="Nº da obra"
          value={number}
          onChange={(event) => handleNumberChange(event.target.value)}
          className="h-10 w-36 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        />
        <button
          type="button"
          onClick={clearFilters}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"
        >
          Limpar filtros
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
        >
          {getErrorMessage(error)}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {[
                "Nº da obra",
                "Cliente",
                "Empresa",
                "Etapas em andamento",
                "Próximo passo",
                "",
              ].map((label) => (
                <th key={label} className="border-slate-600 px-3 py-3">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {works.map((work) => (
              <tr key={work.obra_hetmo} className="hover:bg-slate-50">
                <td className="px-3 py-3 font-semibold">
                  {work.numero}
                  {work.versao ? ` · ${work.versao}` : ""}
                </td>
                <td className="px-3 py-3">{work.cliente}</td>
                <td className="px-3 py-3">{work.empresa_nome}</td>
                <td className="px-3 py-3">{work.em_andamento || "—"}</td>
                <td className="px-3 py-3 text-xs text-slate-600">
                  {work.proximo_passo || "—"}
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    type="button"
                    className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                    onClick={() => onOpenWork(work.obra_hetmo)}
                  >
                    Abrir
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !works.length && (
              <tr>
                <td className="px-3 py-8 text-center text-slate-500" colSpan={6}>
                  Nenhuma obra encontrada para esses filtros.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td className="px-3 py-8 text-center text-slate-500" colSpan={6}>
                  Carregando obras...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={offset === 0 || loading}
          onClick={previousPage}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
        >
          Anterior
        </button>
        <button
          type="button"
          disabled={works.length < limit || loading}
          onClick={nextPage}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
        >
          Próxima
        </button>
      </div>
    </section>
  );
}

export default WorkTable;
