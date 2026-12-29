import { useState } from 'react';
import type {
  CampoFormulario,
  CampoMedicao,
  DefinicaoCampoFormulario,
  TipologiaMedicao,
} from '@/types/coordenador.types';
import type { SimulacaoContext } from '../../condicoes';
import { ConfiguracaoPreview } from './ConfiguracaoPreview';
import { TelaCelularPreview } from './TelaCelularPreview';

interface CelularPreviewProps {
  tipologiaAtualNome: string;
  camposAtuais: CampoFormulario[];
  definicoesAtuais: Record<string, DefinicaoCampoFormulario>;
  camposPadrao: CampoFormulario[];
  definicoesPadrao: Record<string, DefinicaoCampoFormulario>;
  tipologias: TipologiaMedicao[];
  camposCatalogo: CampoMedicao[];
  onNotify?: (message: string) => void;
}

export function CelularPreview({
  tipologiaAtualNome,
  camposAtuais,
  definicoesAtuais,
  camposPadrao,
  definicoesPadrao,
  tipologias,
  camposCatalogo,
  onNotify,
}: CelularPreviewProps) {
  const [folhas, setFolhas] = useState(3);
  const [temVidro, setTemVidro] = useState<'Sim' | 'Não'>('Sim');
  const [associada, setAssociada] = useState(true);
  const [tipologiaEscolhidaId, setTipologiaEscolhidaId] = useState<string>('');
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [fotos, setFotos] = useState(0);

  const camposExibidos = camposAtuais.length > 0 ? camposAtuais : camposPadrao;
  const defsExibidas = camposAtuais.length > 0 ? definicoesAtuais : definicoesPadrao;

  const ctx: SimulacaoContext = { folhas, temVidro, respostas };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4 space-y-3">
      <div>
        <h3 className="text-sm font-bold text-slate-900">Como o medidor vê</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Responda no celular de exemplo para testar as condições.
        </p>
      </div>

      <ConfiguracaoPreview
        folhas={folhas}
        temVidro={temVidro}
        associada={associada}
        onFolhasChange={(valor) => {
          setFolhas(valor);
          setRespostas({});
        }}
        onVidroChange={setTemVidro}
        onAssociacaoChange={(valor) => {
          setAssociada(valor);
          setTipologiaEscolhidaId('');
          setRespostas({});
        }}
      />

      <TelaCelularPreview
        folhas={folhas}
        associada={associada}
        tipologiaAtualNome={tipologiaAtualNome}
        tipologiaEscolhidaId={tipologiaEscolhidaId}
        tipologias={tipologias}
        camposExibidos={camposExibidos}
        definicoesExibidas={defsExibidas}
        camposCatalogo={camposCatalogo}
        contexto={ctx}
        respostas={respostas}
        fotos={fotos}
        onTipologiaChange={(id) => {
          setTipologiaEscolhidaId(id);
          setRespostas({});
        }}
        onRespostaChange={(codigo, resposta) =>
          setRespostas((prev) => ({ ...prev, [codigo]: resposta }))
        }
        onFoto={() => setFotos((quantidade) => quantidade + 1)}
        onNotify={onNotify}
      />
    </div>
  );
}
