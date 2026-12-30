import { Sparkles } from 'lucide-react';
import type { TipologiaMedicao } from '@/types/coordenador.types';

interface ControlesItensTipologiasProps {
  semTipologia: number;
  elegiveisSugestao: number;
  tipologias: TipologiaMedicao[];
  tipologiaLote: string;
  selecionadas: number[];
  ocupada: boolean;
  onAceitarSugestoes: () => void;
  onTipologiaLoteChange: (id: string) => void;
  onAplicarLote: () => void;
}

export function ControlesItensTipologias({
  semTipologia,
  elegiveisSugestao,
  tipologias,
  tipologiaLote,
  selecionadas,
  ocupada,
  onAceitarSugestoes,
  onTipologiaLoteChange,
  onAplicarLote,
}: ControlesItensTipologiasProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
            semTipologia > 0
              ? 'bg-amber-100 text-amber-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {semTipologia} sem tipologia
        </span>

        <button
          type="button"
          onClick={onAceitarSugestoes}
          disabled={ocupada || elegiveisSugestao === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#0052cc]" />
          Aceitar todas as sugestões
          {elegiveisSugestao > 0 && ` (${elegiveisSugestao})`}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-2.5">
        <span className="text-xs font-semibold text-slate-500">Marcados:</span>
        <select
          aria-label="Tipologia para aplicar aos itens marcados"
          value={tipologiaLote}
          onChange={(event) => onTipologiaLoteChange(event.target.value)}
          disabled={ocupada}
          className="h-8 max-w-60 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
        >
          <option value="">— sem associação —</option>
          {tipologias.map((tipologia) => (
            <option key={tipologia.id} value={tipologia.id}>
              {tipologia.nome}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onAplicarLote}
          disabled={
            ocupada ||
            selecionadas.length === 0
          }
          className="rounded-full bg-[#0052cc] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45 transition-colors"
        >
          Associar aos marcados
        </button>
        <span className="text-xs text-slate-500">({selecionadas.length})</span>
      </div>
    </>
  );
}
