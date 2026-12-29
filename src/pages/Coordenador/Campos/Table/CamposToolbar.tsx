import { Plus, Search } from 'lucide-react';

interface CamposToolbarProps {
  termo: string;
  mostrarInativos: boolean;
  onTermoChange: (termo: string) => void;
  onMostrarInativosChange: (mostrar: boolean) => void;
  onNovo: () => void;
}

export function CamposToolbar({
  termo,
  mostrarInativos,
  onTermoChange,
  onMostrarInativosChange,
  onNovo,
}: CamposToolbarProps) {
  return (
    <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <h2 className="text-base font-bold text-slate-900">Cadastro de campos</h2>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Pesquisar campos"
            placeholder="Pesquisar por pergunta ou código"
            value={termo}
            onChange={(event) => onTermoChange(event.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={mostrarInativos}
            onChange={(event) => onMostrarInativosChange(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#0052cc]"
          />
          Mostrar inativos
        </label>
      </div>

      <button
        type="button"
        onClick={onNovo}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#0052cc] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors shrink-0"
      >
        <Plus className="w-4 h-4" />
        Novo campo
      </button>
    </div>
  );
}
