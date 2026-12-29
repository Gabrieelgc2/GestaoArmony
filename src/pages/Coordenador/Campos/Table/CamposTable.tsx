import { Pencil } from 'lucide-react';
import { TIPOS_CAMPO_LABEL, type CampoMedicao } from '@/types/coordenador.types';
import { isCampoDeFabrica, resumoCondicoes } from '../../condicoes';

interface CamposTableProps {
  campos: CampoMedicao[];
  todosCampos: CampoMedicao[];
  loading: boolean;
  onEditar: (campo: CampoMedicao) => void;
}

export function CamposTable({
  campos,
  todosCampos,
  loading,
  onEditar,
}: CamposTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-slate-50/60 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-100">
            <th className="py-4 px-6">Campo</th>
            <th className="py-4 px-4">Tipo</th>
            <th className="py-4 px-4">Opções</th>
            <th className="py-4 px-4">Mostrar só se</th>
            <th className="py-4 px-4">Usado em</th>
            <th className="py-4 px-6 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {campos.map((campo) => {
            const fabrica = isCampoDeFabrica(campo);
            const emUso = campo.n_tipologias > 0;
            return (
              <tr
                key={campo.codigo}
                className={`hover:bg-slate-50/80 transition-colors ${campo.ativo ? '' : 'opacity-55'}`}
              >
                <td className="py-3.5 px-6">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <b className="text-slate-900">{campo.rotulo}</b>
                    {fabrica && (
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        fábrica
                      </span>
                    )}
                    {!campo.ativo && (
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                        inativo
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 font-mono">{campo.codigo}</div>
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                  {TIPOS_CAMPO_LABEL[campo.tipo]}
                  {campo.unidade ? ` (${campo.unidade})` : ''}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-500 max-w-56">
                  {campo.tipo === 'sel'
                    ? (campo.opcoes ?? []).join(' · ')
                    : campo.tipo === 'bool'
                      ? 'Sim · Não'
                      : campo.tipo === 'folha'
                        ? 'montadas pelo nº de folhas do item'
                        : '—'}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-500 max-w-60">
                  {resumoCondicoes(
                    campo.se_modo ?? 'todas',
                    campo.condicoes ?? [],
                    todosCampos,
                  )}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  {emUso ? (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800">
                      {campo.n_tipologias}{' '}
                      {campo.n_tipologias === 1 ? 'formulário' : 'formulários'}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">nenhum</span>
                  )}
                </td>
                <td className="py-3.5 px-6 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onEditar(campo)}
                    title="Editar campo"
                    aria-label={`Editar campo ${campo.rotulo}`}
                    className="p-2 text-slate-400 hover:text-[#0052cc] hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            );
          })}

          {!campos.length && (
            <tr>
              <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                {loading ? 'Carregando campos...' : 'Nenhum campo encontrado.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
