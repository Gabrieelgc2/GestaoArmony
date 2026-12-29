import { X } from 'lucide-react';
import type {
  CampoMedicao,
  CampoTipo,
  CondicaoCampo,
  CondicaoOperador,
} from '@/types/coordenador.types';
import { resolverFonteCondicao } from '../../condicoes';

interface FonteCondicao {
  codigo: string;
  rotulo: string;
  tipo: CampoTipo | 'num';
}

interface EditorCondicaoProps {
  condicao: CondicaoCampo;
  indice: number;
  fontes: FonteCondicao[];
  todosCampos: CampoMedicao[];
  disabled?: boolean;
  onChange: (patch: Partial<CondicaoCampo>, trocarFonte?: boolean) => void;
  onRemove: () => void;
}

export function EditorCondicao({
  condicao,
  indice,
  fontes,
  todosCampos,
  disabled = false,
  onChange,
  onRemove,
}: EditorCondicaoProps) {
  const fonte = resolverFonteCondicao(condicao.c, todosCampos);
  const isNumerico = fonte?.tipo === 'num';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`Campo da condição ${indice + 1}`}
        value={condicao.c}
        disabled={disabled}
        onChange={(event) => onChange({ c: event.target.value }, true)}
        className="h-8 flex-1 min-w-48 rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden disabled:opacity-60"
      >
        {fontes.map((item) => (
          <option key={item.codigo} value={item.codigo}>
            {item.rotulo}
          </option>
        ))}
      </select>

      <select
        aria-label={`Operador da condição ${indice + 1}`}
        value={condicao.op}
        disabled={disabled}
        onChange={(event) =>
          onChange({ op: event.target.value as CondicaoOperador })
        }
        className="h-8 w-16 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold focus:outline-hidden disabled:opacity-60"
      >
        {fonte?.operadores.map((operador) => (
          <option key={operador} value={operador}>
            {operador}
          </option>
        ))}
      </select>

      {isNumerico ? (
        <input
          type="number"
          aria-label={`Valor da condição ${indice + 1}`}
          value={condicao.v}
          disabled={disabled}
          onChange={(event) => onChange({ v: event.target.value })}
          className="h-8 w-24 rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden disabled:opacity-60"
        />
      ) : (
        <select
          aria-label={`Valor da condição ${indice + 1}`}
          value={condicao.v}
          disabled={disabled}
          onChange={(event) => onChange({ v: event.target.value })}
          className="h-8 min-w-36 rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden disabled:opacity-60"
        >
          {fonte?.opcoes.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
      )}

      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remover condição ${indice + 1}`}
        className="p-1.5 rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-60"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
