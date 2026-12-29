interface ConfiguracaoPreviewProps {
  folhas: number;
  temVidro: 'Sim' | 'Não';
  associada: boolean;
  onFolhasChange: (folhas: number) => void;
  onVidroChange: (temVidro: 'Sim' | 'Não') => void;
  onAssociacaoChange: (associada: boolean) => void;
}

export function ConfiguracaoPreview({
  folhas,
  temVidro,
  associada,
  onFolhasChange,
  onVidroChange,
  onAssociacaoChange,
}: ConfiguracaoPreviewProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
      <p className="text-[11px] text-slate-500">
        <b>Só para testar</b>: dados do item que, na obra, vêm do Hetmo ou da coordenação.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Nº de folhas
          </label>
          <select
            value={folhas}
            onChange={(event) => onFolhasChange(Number(event.target.value))}
            className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          >
            {[1, 2, 3, 4].map((numero) => (
              <option key={numero} value={numero}>
                {numero} {numero === 1 ? 'folha' : 'folhas'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Tem vidro?
          </label>
          <div className="inline-flex gap-1.5">
            {(['Sim', 'Não'] as const).map((opcao) => (
              <button
                key={opcao}
                type="button"
                onClick={() => onVidroChange(opcao)}
                className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                  temVidro === opcao
                    ? 'border-[#0052cc] bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opcao}
              </button>
            ))}
          </div>
        </div>

        <div className="col-span-2">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Tipologia do item
          </label>
          <select
            value={associada ? '1' : '0'}
            onChange={(event) => onAssociacaoChange(event.target.value === '1')}
            className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          >
            <option value="1">Associada pela coordenação</option>
            <option value="0">Não associada: o medidor escolhe</option>
          </select>
        </div>
      </div>
    </div>
  );
}
