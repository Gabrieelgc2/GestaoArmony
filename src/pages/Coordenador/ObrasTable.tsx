import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter, Pencil, Search } from 'lucide-react';
import {
  OBRAS_COORDENACAO_PAGE_SIZE,
  type ObraCoordenacao,
  type SituacaoMedicaoFiltro,
} from '@/types/coordenador.types';
import { fetchCompanies } from '@/pages/PainelObra/ObraRpc';
import { getErrorMessage } from '@/utils/obra/obra';
import { carregarObrasCoordenacao } from './CoordenadorRpc';

interface ObrasTableProps {
  onEditarObra: (obra: ObraCoordenacao) => void;
}

function getMedicaoBadge(obra: ObraCoordenacao) {
  if (obra.situacao_medicao === 'CONCLUIDA') {
    return {
      label: `Medição total · ${obra.n_unidades} unidade${obra.n_unidades === 1 ? '' : 's'}`,
      className: 'bg-emerald-100 text-emerald-800',
    };
  }
  if (obra.unidades_medidas > 0) {
    return {
      label: `Medição parcial · ${obra.unidades_medidas} de ${obra.n_unidades} unidade${obra.n_unidades === 1 ? '' : 's'}`,
      className: 'bg-amber-100 text-amber-800',
    };
  }
  return {
    label: 'Medição não iniciada',
    className: 'bg-slate-200 text-slate-700',
  };
}

export function ObrasTable({ onEditarObra }: ObrasTableProps) {
  const [empresa, setEmpresa] = useState<string>('');
  const [cliente, setCliente] = useState('');
  const [numero, setNumero] = useState('');
  const [soSemTipologia, setSoSemTipologia] = useState(false);
  const [situacaoMedicao, setSituacaoMedicao] =
    useState<SituacaoMedicaoFiltro>('EM_ANDAMENTO');
  const [offset, setOffset] = useState(0);

  const filtros = {
    empresa: empresa ? empresa : null,
    soSemTipologia,
    cliente: cliente.trim() || null,
    numero: numero.trim() || null,
    situacaoMedicao,
    limite: OBRAS_COORDENACAO_PAGE_SIZE,
    deslocamento: offset,
  };

  const companiesQuery = useQuery({
    queryKey: ['painel-obra', 'companies'],
    queryFn: fetchCompanies,
  });

  const obrasQuery = useQuery({
    queryKey: ['coordenador', 'obras', filtros],
    queryFn: () => carregarObrasCoordenacao(filtros),
  });

  const companies = companiesQuery.data ?? [];
  const obras = obrasQuery.data ?? [];
  const isLoading = obrasQuery.isLoading;
  const error = companiesQuery.error || obrasQuery.error;
  const totalSemTipologia = obras.reduce((acc, obra) => acc + obra.n_sem_tipologia, 0);

  const limparFiltros = () => {
    setEmpresa('');
    setCliente('');
    setNumero('');
    setSoSemTipologia(false);
    setSituacaoMedicao('EM_ANDAMENTO');
    setOffset(0);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative z-10">
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-bold text-slate-900">Obras na etapa de Medição</h2>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                totalSemTipologia > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {totalSemTipologia > 0
                ? `${totalSemTipologia} ${totalSemTipologia === 1 ? 'item sem tipologia' : 'itens sem tipologia'}`
                : 'Todos associados'}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  aria-label="Filtrar por cliente"
                  placeholder="Cliente"
                  value={cliente}
                  onChange={(event) => {
                    setCliente(event.target.value);
                    setOffset(0);
                  }}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
                />
              </div>

              <input
                type="search"
                aria-label="Filtrar por número da obra"
                placeholder="Nº da obra"
                value={numero}
                onChange={(event) => {
                  setNumero(event.target.value);
                  setOffset(0);
                }}
                className="w-32 px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  aria-label="Filtrar por empresa"
                  value={empresa}
                  onChange={(event) => {
                    setEmpresa(event.target.value);
                    setOffset(0);
                  }}
                  className="px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden"
                >
                  <option value="">Todas as empresas</option>
                  {companies.map((item) => (
                    <option key={item.empresa_codigo} value={item.empresa_codigo}>
                      {item.empresa_nome}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Filtrar por situação da medição"
                value={situacaoMedicao}
                onChange={(event) => {
                  setSituacaoMedicao(event.target.value as SituacaoMedicaoFiltro);
                  setOffset(0);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden"
              >
                <option value="EM_ANDAMENTO">Medição em andamento</option>
                <option value="CONCLUIDA">Medição concluída</option>
                <option value="TODAS">Todas as situações</option>
              </select>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none px-2">
                <input
                  type="checkbox"
                  checked={soSemTipologia}
                  onChange={(event) => {
                    setSoSemTipologia(event.target.checked);
                    setOffset(0);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-[#0052cc] focus:ring-[#0052cc]"
                />
                Apenas itens sem tipologia
              </label>

              <button
                type="button"
                onClick={limparFiltros}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mx-6 mt-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3"
          >
            {getErrorMessage(error)}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50/60 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-100">
                <th className="py-4 px-6">Obra</th>
                <th className="py-4 px-6">Cliente</th>
                <th className="py-4 px-6">Empresa</th>
                <th className="py-4 px-6">Medição</th>
                <th className="py-4 px-6">Sem tipologia</th>
                <th className="py-4 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {obras.map((obra) => {
                const badge = getMedicaoBadge(obra);
                const numeroLabel = obra.versao ? `${obra.numero}.${obra.versao}` : String(obra.numero);

                return (
                  <tr key={obra.obra_hetmo} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-900 whitespace-nowrap">
                      {numeroLabel}
                    </td>
                    <td className="py-4 px-6 text-slate-800">{obra.cliente}</td>
                    <td className="py-4 px-6 text-slate-500 text-xs font-medium">
                      {obra.empresa_nome}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {obra.n_sem_tipologia > 0 ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap bg-amber-100 text-amber-800">
                          {obra.n_sem_tipologia} de {obra.n_itens} itens
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap bg-emerald-100 text-emerald-800">
                          todos associados
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEditarObra(obra)}
                        title="Itens e tipologias"
                        aria-label={`Itens e tipologias da obra ${numeroLabel}`}
                        className="p-2 text-slate-400 hover:text-[#0052cc] hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {!obras.length && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    {isLoading ? 'Carregando obras...' : 'Nenhuma obra com esses filtros.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
          <span>
            Exibindo {obras.length} {obras.length === 1 ? 'obra' : 'obras'}
            {offset > 0 ? ` (a partir da ${offset + 1}ª)` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={offset === 0 || isLoading}
              onClick={() => setOffset((prev) => Math.max(0, prev - OBRAS_COORDENACAO_PAGE_SIZE))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={obras.length < OBRAS_COORDENACAO_PAGE_SIZE || isLoading}
              onClick={() => setOffset((prev) => prev + OBRAS_COORDENACAO_PAGE_SIZE)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
            >
              Próxima
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}