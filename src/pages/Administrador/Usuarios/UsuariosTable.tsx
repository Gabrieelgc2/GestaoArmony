import React, { useEffect, useRef, useState } from 'react';
import { Search, Plus, Pencil } from 'lucide-react';
import {
  PAGE_SIZE,
  type EmpresaDisponivel,
  type Usuario_Disponivel,
  type funcoes_disponiveis,
} from '../../../types/admin.types';
import { StatusBadge } from '../StatusBadge';
import { Pagination } from '../Pagination';

interface UsuariosTableProps {
  usuarios: Usuario_Disponivel[];
  empresas: EmpresaDisponivel[];
  funcoes: funcoes_disponiveis[];
  loading: boolean;
  onFiltersChange: (filters: {
    busca: string | null;
    funcao: string | null;
    empresa: number | null;
    ativo: boolean | null;
  }) => void;
  onNovoUsuario?: () => void;
  onEditarUsuario?: (usuario: Usuario_Disponivel) => void;
}

export const UsuariosTable: React.FC<UsuariosTableProps> = ({
  usuarios,
  empresas,
  funcoes,
  loading,
  onFiltersChange,
  onNovoUsuario,
  onEditarUsuario,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [funcaoFilter, setFuncaoFilter] = useState('');
  const [empresaFilter, setEmpresaFilter] = useState('');
  const [situacaoFilter, setSituacaoFilter] = useState('');
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      onFiltersChange({
        busca: searchTerm.trim() || null,
        funcao: funcaoFilter || null,
        empresa: empresaFilter ? Number(empresaFilter) : null,
        ativo: situacaoFilter === '' ? null : situacaoFilter === 'ativo',
      });
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [empresaFilter, funcaoFilter, onFiltersChange, searchTerm, situacaoFilter]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = usuarios.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative z-10">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Pesquisar por nome ou e-mail"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
            />
          </div>
          <select
            aria-label="Filtrar por função"
            value={funcaoFilter}
            onChange={(event) => setFuncaoFilter(event.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="">Todas as funções</option>
            {funcoes.map((funcao) => (
              <option key={funcao.codigo} value={funcao.codigo}>{funcao.nome}</option>
            ))}
          </select>
          <select
            aria-label="Filtrar por empresa"
            value={empresaFilter}
            onChange={(event) => setEmpresaFilter(event.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="">Todas as empresas</option>
            {empresas.map((empresa) => (
              <option key={empresa.codigo_hetmo} value={empresa.codigo_hetmo}>{empresa.nome}</option>
            ))}
          </select>
          <select
            aria-label="Filtrar por situação"
            value={situacaoFilter}
            onChange={(event) => setSituacaoFilter(event.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="">Todas as situações</option>
            <option value="ativo">Somente ativos</option>
            <option value="inativo">Somente inativos</option>
          </select>
        </div>
        <button
          onClick={onNovoUsuario}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#0052cc] hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Novo Usuário</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50/60 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-100">
              <th className="py-4 px-6">Nome</th>
              <th className="py-4 px-6">E-mail</th>
              <th className="py-4 px-6">Função e permissões</th>
              <th className="py-4 px-6 text-center">Empresas</th>
              <th className="py-4 px-6 text-center">Etapas</th>
              <th className="py-4 px-6">Situação</th>
              <th className="py-4 px-6 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageItems.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      {user.sigla}
                    </div>
                    <span className="font-semibold text-slate-900">{user.nome}</span>
                  </div>
                </td>
                <td className="py-4 px-6 text-slate-500 text-xs font-medium">{user.email}</td>
                <td className="py-4 px-6">
                  <div className="flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                      {user.funcao}
                    </span>
                    {user.master && <PermissionBadge>Master</PermissionBadge>}
                    {user.acesso_admin && <PermissionBadge>Admin</PermissionBadge>}
                    {user.decide_pedidos && <PermissionBadge>Decide pedidos</PermissionBadge>}
                  </div>
                </td>
                <td className="py-4 px-6 text-center font-bold text-slate-700 text-xs">
                  {user.todas_empresas ? 'Todas' : user.empresas.length}
                </td>
                <td className="py-4 px-6 text-slate-700">
                  <div className="flex flex-wrap gap-1">
                  <span>{user.etapas_completo.length} completo</span>
                  <span>-</span>
                  <span>{user.etapas_consulta.length} consulta</span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <StatusBadge status={user.situacao} />
                </td>
                <td className="py-4 px-6 text-right">
                  <button
                    onClick={() => onEditarUsuario?.(user)}
                    aria-label={`Editar ${user.nome}`}
                    className="p-2 text-slate-400 hover:text-[#0052cc] hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {!pageItems.length && (
              <tr><td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500">
                {loading ? 'Carregando usuários...' : 'Nenhum usuário encontrado.'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-6 py-2 text-xs text-slate-500">
        <span>{loading ? 'Atualizando lista...' : `${usuarios.length} usuários encontrados`}</span>
      </div>
      <Pagination
        currentPage={currentPage}
        currentCount={pageItems.length}
        totalCount={usuarios.length}
        onPageChange={setCurrentPage}
        itemLabel="usuários"
      />
    </div>
  );
};

function PermissionBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700">
      {children}
    </span>
  );
}
