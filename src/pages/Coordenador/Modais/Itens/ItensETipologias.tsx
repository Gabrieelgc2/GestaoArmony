import type { ObraItensTipologias } from '@/types/coordenador.types';
import { ControlesItensTipologias } from './ControlesItensTipologias';
import { TabelaItensTipologias } from './TabelaItensTipologias';
import { useModalItens } from './useModalItens';

interface ItensETipologiasProps {
  obra: ObraItensTipologias;
  onNotify?: (message: string) => void;
}

export function ItensETipologias({ obra, onNotify }: ItensETipologiasProps) {
  const state = useModalItens({ obra, onNotify });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
        Associe cada item à <b>tipologia</b> antes da medição. O que você associar o medidor{' '}
        <b>não poderá mudar</b>; o que ficar sem associação, o medidor indica no item. A
        descrição do Hetmo é só uma <b>sugestão</b>: pode dizer &quot;janela&quot; para uma porta.
      </div>

      <ControlesItensTipologias
        semTipologia={state.semTipologia}
        elegiveisSugestao={state.elegiveisSugestao}
        tipologias={state.tipologias}
        tipologiaLote={state.tipologiaLote}
        selecionadas={state.selecionadas}
        ocupada={state.ocupada}
        onAceitarSugestoes={state.aceitarSugestoes}
        onTipologiaLoteChange={state.setTipologiaLote}
        onAplicarLote={state.aplicarLote}
      />

      {state.erroExibido && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {state.erroExibido}
        </p>
      )}

      <TabelaItensTipologias
        itens={state.itens}
        tipologias={state.tipologias}
        selecionadas={state.selecionadas}
        itensDestravados={state.itensDestravados}
        todosDestravadosSelecionados={state.todosDestravadosSelecionados}
        ocupada={state.ocupada}
        loading={state.itensLoading}
        onToggleTodos={state.toggleTodos}
        onToggleItem={state.toggleItem}
        onAssociarItem={state.associarItem}
      />
    </div>
  );
}
