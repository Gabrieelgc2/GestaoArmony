import { useRef } from 'react';
import { Camera } from 'lucide-react';
import type { DefinicaoCampoMedicao } from '@/types/medicao.types';
import { opcoesDoCampo } from '@/utils/medicaoCondicoes';

interface CampoFormularioProps {
  codigo: string;
  definicao: DefinicaoCampoMedicao;
  obrigatorio: boolean;
  valor: string;
  folhas: number | null;
  unidadeId?: string | null;
  nFotos: number;
  ocupado: boolean;
  onDefinir: (codigo: string, valor: string) => void;
  onAdicionarFoto: (arquivo: Blob) => Promise<void>;
  onNotify?: (message: string) => void;
}

export function CampoFormulario({
  codigo,
  definicao,
  obrigatorio,
  valor,
  folhas,
  unidadeId,
  nFotos,
  ocupado,
  onDefinir,
  onAdicionarFoto,
  onNotify,
}: CampoFormularioProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
      <label className="mb-1.5 block text-xs font-bold text-slate-800">
        {definicao.rotulo}
        {obrigatorio && <span className="text-rose-500"> *</span>}
      </label>
      {(definicao.tipo === 'int' || definicao.tipo === 'dec') && (
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={valor}
            onChange={(e) => onDefinir(codigo, e.target.value)}
            placeholder="0"
            className="h-9 w-44 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-[#0052cc] focus:outline-hidden"
          />
          {definicao.unidade && <span className="text-xs text-slate-500">{definicao.unidade}</span>}
        </div>
      )}
      {definicao.tipo === 'txt' && (
        <textarea
          rows={2}
          value={valor}
          onChange={(e) => onDefinir(codigo, e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0052cc] focus:outline-hidden"
        />
      )}
      {definicao.tipo === 'foto' && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                await onAdicionarFoto(file);
                onNotify?.('Foto enviada.');
              }
              e.target.value = '';
            }}
          />
          <button
            type="button"
            disabled={ocupado || !unidadeId}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
          >
            <Camera className="h-3.5 w-3.5" />
            Tirar foto ou escolher
          </button>
          <span className="text-xs text-slate-500">
            {nFotos ? `${nFotos} foto(s)` : unidadeId ? 'nenhuma foto' : 'salve a unidade para enviar fotos'}
          </span>
        </div>
      )}
      {(definicao.tipo === 'sel' || definicao.tipo === 'bool' || definicao.tipo === 'folha') && (
        <div className="flex flex-wrap gap-1.5">
          {opcoesDoCampo(definicao, folhas).map((opcao) => (
            <button
              key={opcao}
              type="button"
              onClick={() => onDefinir(codigo, opcao)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${valor === opcao ? 'border-[#0052cc] bg-blue-50 text-[#0052cc]' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              {opcao}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}