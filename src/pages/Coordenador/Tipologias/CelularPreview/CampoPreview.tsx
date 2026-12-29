import { Camera } from 'lucide-react';
import type {
  CampoFormulario,
  DefinicaoCampoFormulario,
} from '@/types/coordenador.types';
import { getOpcoesCampo } from '../../condicoes';

interface CampoPreviewProps {
  item: CampoFormulario;
  definicao: DefinicaoCampoFormulario;
  valor: string | null;
  folhas: number;
  fotos: number;
  onChange: (codigo: string, valor: string) => void;
  onTakePhoto: () => void;
}

export function CampoPreview({
  item,
  definicao,
  valor,
  folhas,
  fotos,
  onChange,
  onTakePhoto,
}: CampoPreviewProps) {
  const opcoes = getOpcoesCampo(definicao.tipo, definicao.opcoes, folhas);

  return (
    <div className="bg-white rounded-xl p-2.5 shadow-2xs">
      <label className="block text-xs font-bold text-slate-900 mb-1.5">
        {definicao.rotulo}
        {item.obrig && <span className="text-rose-500"> *</span>}
      </label>

      {definicao.tipo === 'int' || definicao.tipo === 'dec' ? (
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            step={definicao.tipo === 'dec' ? 'any' : '1'}
            placeholder="0"
            value={valor ?? ''}
            onChange={(event) => onChange(item.c, event.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
          {definicao.unidade && (
            <span className="text-xs text-slate-500 shrink-0">{definicao.unidade}</span>
          )}
        </div>
      ) : definicao.tipo === 'txt' ? (
        <textarea
          rows={2}
          value={valor ?? ''}
          onChange={(event) => onChange(item.c, event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
        />
      ) : definicao.tipo === 'foto' ? (
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onTakePhoto}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Camera className="w-3.5 h-3.5" />
            Tirar foto ou escolher
          </button>
          <span className="text-[11px] text-slate-500">
            {fotos > 0 ? `${fotos} foto(s) anexada(s)` : 'nenhuma foto'}
          </span>
        </div>
      ) : opcoes.length > 4 ? (
        <select
          value={valor ?? ''}
          onChange={(event) => onChange(item.c, event.target.value)}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
        >
          <option value="">Selecione…</option>
          {opcoes.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {opcoes.map((opcao) => (
            <button
              key={opcao}
              type="button"
              onClick={() => onChange(item.c, opcao)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                valor === opcao
                  ? 'border-[#0052cc] bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opcao}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
