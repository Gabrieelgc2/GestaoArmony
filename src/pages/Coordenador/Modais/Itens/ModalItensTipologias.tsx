import { Layers } from 'lucide-react';
import { AdminModal } from '@/components/AdminModal';
import type { ObraCoordenacao } from '@/types/coordenador.types';
import { ControlesItensTipologias } from './ControlesItensTipologias';
import { TabelaItensTipologias } from './TabelaItensTipologias';
import { useModalItens } from './useModalItens';

interface ModalItensTipologiasProps {
  obra: ObraCoordenacao;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export function ModalItensTipologias({
  obra,
  onClose,
  onNotify,
}: ModalItensTipologiasProps) {
  const state = useModalItens({ obra, onNotify });

  return (
    <AdminModal
      title={`Itens e tipologias · obra ${state.numeroLabel}`}
      subtitle={`${obra.cliente} · ${obra.empresa_nome}`}
      icon={<Layers className="w-5 h-5" />}
      maxWidthClass="max-w-5xl"
      onClose={onClose}
      disabled={state.ocupada}
    >
      <div className="px-6 py-5 space-y-4">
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
          sugestoesPorLinha={state.sugestoesPorLinha}
          selecionadas={state.selecionadas}
          itensDestravados={state.itensDestravados}
          todosDestravadosSelecionados={state.todosDestravadosSelecionados}
          ocupada={state.ocupada}
          loading={state.itensLoading}
          onToggleTodos={state.toggleTodos}
          onToggleItem={state.toggleItem}
          onAssociarItem={state.associarItem}
        />

        <footer className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Fechar
          </button>
        </footer>
      </div>
    </AdminModal>
  );
}
