import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter, Pencil, Search } from 'lucide-react';
import { PAGE_SIZE, type EmpresaDisponivel } from '../../../types/admin.types';
import { carregarEmpresas } from '../AdmRpc';
import { getErrorMessage } from '@/utils/obra/obra';
import { StatusBadge } from '../StatusBadge';
import { Pagination } from '../Pagination';

interface EmpresasTableProps {
  onEditarEmpresa: (empresa: EmpresaDisponivel) => void;
}

export function EmpresasTable({ onEditarEmpresa }: EmpresasTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'TODAS' | 'Ativa' | 'Inativa'>('TODAS');

  const {
    data: empresas = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['admin', 'empresas'],
    queryFn: carregarEmpresas,
  });

  const termo = searchTerm.trim().toLowerCase();
  const empresasFiltradas = empresas.filter((empresa) => {
  const bateBusca =
    empresa.nome.toLowerCase().includes(termo) ||
    (empresa.cnpj ?? '').toLowerCase().includes(termo) ||
    (empresa.cidade ?? '').toLowerCase().includes(termo);

  const bateStatus =
    statusFilter === 'TODAS' ||
    (statusFilter === 'Ativa' && empresa.ativa) ||
    (statusFilter === 'Inativa' && !empresa.ativa);

  return bateBusca && bateStatus;
});

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = empresasFiltradas.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative z-10">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Pesquisar por nome, CNPJ ou cidade"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
        </div>
            
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden"
            >
              <option value="TODAS">Todas as situações</option>
              <option value="Ativa">Ativa</option>
              <option value="Inativa">Inativa</option>
            </select>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Exibindo {empresasFiltradas.length} empresas
          </span>
        </div>
        </div>

      {error && (
        <p role="alert" className="mx-6 mt-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50/60 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-100">
              <th className="py-4 px-6">Empresa</th>
              <th className="py-4 px-6">CNPJ</th>
              <th className="py-4 px-6">Cidade</th>
              <th className="py-4 px-6 text-center">Usuários</th>
              <th className="py-4 px-6">Situação</th>
              <th className="py-4 px-6 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageItems.map((empresa) => (
              <tr key={empresa.codigo_hetmo} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 px-6 font-semibold text-slate-900">{empresa.nome}</td>
                <td className="py-4 px-6 text-slate-500 text-xs font-medium">
                  {empresa.cnpj || '—'} 
                </td>
                <td className="py-4 px-6 text-slate-500 text-xs font-medium">
                  {empresa.cidade || '—'}
                </td>
                <td className="py-4 px-6 text-center font-bold text-slate-700 text-xs">
                  {empresa.n_usuarios}
                </td>
                <td className="py-4 px-6">
                  <StatusBadge status={empresa.ativa} />
                </td>
                <td className="py-4 px-6 text-right">
                  <button
                    type="button"
                    onClick={() => onEditarEmpresa(empresa)}
                    aria-label={`Editar ${empresa.nome}`}
                    className="p-2 text-slate-400 hover:text-[#0052cc] hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {!pageItems.length && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                  {isLoading ? 'Carregando empresas...' : 'Nenhuma empresa encontrada.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        currentCount={pageItems.length}
        totalCount={empresasFiltradas.length}
        onPageChange={setCurrentPage}
        itemLabel="empresas"
      />
    </div>
  );
}