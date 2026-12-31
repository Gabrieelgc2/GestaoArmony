import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { carregarTipologiasMedicao } from '@/pages/Coordenador/CoordenadorRpc';
import { useMedicao } from './MedicaoProvider';
import { ListaItens } from './itens-a-medir/ListaItens';
import { TipologiaItem } from './itens-a-medir/TipologiaItem';
import { SeletorUnidades } from './itens-a-medir/SeletorUnidades';
import { FormularioMedicao } from './itens-a-medir/FormularioMedicao';

interface ItensAMedirProps {
  onNotify?: (message: string) => void;
}

export function ItensAMedir({ onNotify }: ItensAMedirProps) {
  const {
    itens,
    itensLoading,
    itemAtual,
    selecionarItem,
    unidadeIndice,
    selecionarUnidade,
    formulario,
    formularioLoading,
    respostasRascunho,
    definirResposta,
    indicarTipologia,
    salvarUnidadeAtual,
    repetirMedidasEm,
    adicionarFoto,
    ocupado,
  } = useMedicao();
  const [copiaSelecionadas, setCopiaSelecionadas] = useState<number[]>([]);
  const tipologiasQuery = useQuery({
    queryKey: ['coordenador', 'tipologias', 'ativas'],
    queryFn: () => carregarTipologiasMedicao(false),
  });

  const selecionarNovoItem = (linha: number) => {
    setCopiaSelecionadas([]);
    selecionarItem(linha);
  };

  if (!itemAtual) {
    return (
      <ListaItens
        itens={itens}
        loading={itensLoading}
        onSelecionar={selecionarNovoItem}
      />
    );
  }

  const itemLabel = itemAtual.posicao || `#${itemAtual.ordem}`;
  const unidadeAtual =
    itemAtual.unidades.find((u) => u.indice === unidadeIndice) ??
    itemAtual.unidades[0];
  const podeTrocarTipologia =
    itemAtual.origem !== 'COORDENACAO' && itemAtual.n_medidas === 0;
  const outrasUnidades = itemAtual.unidades.filter(
    (u) => u.indice !== unidadeAtual?.indice,
  );

  const handleSalvar = async () => {
    const idSalvo = await salvarUnidadeAtual();
    if (idSalvo) {
      onNotify?.(`Unidade ${unidadeAtual?.codigo ?? ''} salva.`);
    }
  };

  const handleRepetir = async () => {
    const qtd = await repetirMedidasEm(copiaSelecionadas);
    if (qtd > 0) {
      onNotify?.(`Medidas copiadas para ${qtd} unidade(s).`);
      setCopiaSelecionadas([]);
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => selecionarItem(null)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Itens a medir
      </button>

      <div>
        <h3 className="text-base font-bold text-slate-900">
          {itemLabel}
          {itemAtual.descricao ? ` · ${itemAtual.descricao}` : ''}
        </h3>
        <p className="text-xs text-slate-500">
          {itemAtual.quantidade}{' '}
          {itemAtual.quantidade === 1 ? 'unidade' : 'unidades'}
          {itemAtual.folhas !== null
            ? ` · ${itemAtual.folhas} ${itemAtual.folhas === 1 ? 'folha' : 'folhas'}`
            : ''}
        </p>
      </div>

      <TipologiaItem
        item={itemAtual}
        tipologias={tipologiasQuery.data ?? []}
        podeTrocar={podeTrocarTipologia}
        ocupado={ocupado}
        onIndicar={(tipologiaId) =>
          indicarTipologia(itemAtual.hetmo_linha, tipologiaId)
        }
      />

      {!itemAtual.tipologia_id && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Escolha a tipologia para abrir o formulário de medição.
        </div>
      )}

      {itemAtual.tipologia_id && (
        <>
          <SeletorUnidades
            item={itemAtual}
            unidadeAtual={unidadeAtual}
            onSelecionar={(indice) => {
              selecionarUnidade(indice);
              setCopiaSelecionadas([]);
            }}
          />
          <FormularioMedicao
            item={itemAtual}
            unidadeAtual={unidadeAtual}
            outrasUnidades={outrasUnidades}
            formulario={formulario}
            loading={formularioLoading}
            respostas={respostasRascunho}
            copiaSelecionadas={copiaSelecionadas}
            ocupado={ocupado}
            onDefinirResposta={definirResposta}
            onAdicionarFoto={adicionarFoto}
            onNotify={onNotify}
            onSalvar={handleSalvar}
            onToggleDestino={(indice) =>
              setCopiaSelecionadas((prev) =>
                prev.includes(indice)
                  ? prev.filter((valor) => valor !== indice)
                  : [...prev, indice],
              )
            }
            onSelecionarTodas={() =>
              setCopiaSelecionadas(outrasUnidades.map((u) => u.indice))
            }
            onRepetir={handleRepetir}
          />
        </>
      )}
    </div>
  );
}
