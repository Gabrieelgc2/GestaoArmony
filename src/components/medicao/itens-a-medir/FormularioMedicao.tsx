import type {
  FormularioTipologiaMedicao,
  ItemMedir,
  UnidadeMedirResumo,
} from '@/types/medicao.types';
import { campoVisivel } from '@/utils/medicaoCondicoes';
import { CampoFormulario } from './CampoFormulario';
import { RepetirMedidas } from './RepetirMedidas';

interface FormularioMedicaoProps {
  item: ItemMedir;
  unidadeAtual?: UnidadeMedirResumo;
  outrasUnidades: UnidadeMedirResumo[];
  formulario: FormularioTipologiaMedicao | null;
  loading: boolean;
  respostas: Record<string, string>;
  copiaSelecionadas: number[];
  ocupado: boolean;
  onDefinirResposta: (codigo: string, valor: string) => void;
  onAdicionarFoto: (arquivo: Blob) => Promise<void>;
  onNotify?: (message: string) => void;
  onSalvar: () => void;
  onToggleDestino: (indice: number) => void;
  onSelecionarTodas: () => void;
  onRepetir: () => void;
}

export function FormularioMedicao({
  item,
  unidadeAtual,
  outrasUnidades,
  formulario,
  loading,
  respostas,
  copiaSelecionadas,
  ocupado,
  onDefinirResposta,
  onAdicionarFoto,
  onNotify,
  onSalvar,
  onToggleDestino,
  onSelecionarTodas,
  onRepetir,
}: FormularioMedicaoProps) {
  if (loading) {
    return <div className="py-6 text-center text-sm text-slate-500">Carregando formulário da tipologia...</div>;
  }
  if (!formulario) return null;

  let ocultos = 0;
  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-bold text-slate-900">
        Medidas da unidade {unidadeAtual?.codigo}
      </h4>
      {formulario.campos.map((campo) => {
        const def = formulario.definicoes[campo.c];
        if (!def) return null;
        const visivel = campoVisivel(campo, formulario, item, respostas);
        if (!visivel) {
          ocultos++;
          return null;
        }
        const valor = respostas[campo.c] !== undefined ? respostas[campo.c] : campo.padrao ?? '';
        return (
          <CampoFormulario
            key={campo.c}
            codigo={campo.c}
            definicao={def}
            obrigatorio={campo.obrig}
            valor={valor}
            folhas={item.folhas}
            unidadeId={unidadeAtual?.unidade_id}
            nFotos={unidadeAtual?.n_fotos ?? 0}
            ocupado={ocupado}
            onDefinir={onDefinirResposta}
            onAdicionarFoto={onAdicionarFoto}
            onNotify={onNotify}
          />
        );
      })}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          disabled={ocupado}
          onClick={onSalvar}
          className="h-9 rounded-full bg-[#0052cc] px-4 text-sm font-semibold text-white hover:bg-[#0044ad] disabled:opacity-45"
        >
          Salvar medição da unidade {unidadeAtual?.codigo}
        </button>
        {ocultos > 0 && (
          <span className="text-xs text-slate-500">
            {ocultos} pergunta(s) escondida(s) pelas condições
          </span>
        )}
      </div>
      <RepetirMedidas
        unidadeCodigo={unidadeAtual?.codigo ?? ''}
        outrasUnidades={outrasUnidades}
        selecionadas={copiaSelecionadas}
        ocupado={ocupado}
        onToggle={onToggleDestino}
        onSelecionarTodas={onSelecionarTodas}
        onRepetir={onRepetir}
      />
    </div>
  );
}
