import { CelularPreview } from './CelularPreview/CelularPreview';
import { TipologiasProvider } from './context/TipologiasProvider';
import { EditorTipologia } from './Editor/EditorTipologia';
import { useTipologiasTab } from './tipologias/useTipologiasTab';
import { ListaTipologias } from './Lista/ListaTipologias';

interface TipologiasTabProps {
  onNotify?: (message: string) => void;
}

export function TipologiasTab({ onNotify }: TipologiasTabProps) {
  const state = useTipologiasTab({ onNotify });

  return (
    <TipologiasProvider state={state}>
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_330px] gap-4 items-start">
        <ListaTipologias />
        <EditorTipologia />
        <CelularPreview
          key={state.idEfetivo ?? 'sem-tipologia'}
          tipologiaAtualNome={state.tipologiaAtual?.nome ?? 'Sem tipologia'}
          camposAtuais={state.camposRascunho}
          definicoesAtuais={state.definicoesAtuais}
          camposPadrao={state.formPadrao?.campos ?? []}
          definicoesPadrao={state.formPadrao?.definicoes ?? {}}
          tipologias={state.tipologias}
          camposCatalogo={state.camposCatalogo}
          onNotify={onNotify}
        />
      </div>
    </TipologiasProvider>
  );
}
