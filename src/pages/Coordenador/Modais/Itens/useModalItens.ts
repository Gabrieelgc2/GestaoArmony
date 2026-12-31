import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ObraItensTipologias } from '@/types/coordenador.types';
import { getErrorMessage } from '@/utils/obra/obra';
import {
  aplicarSugestoesMedicao,
  associarTipologiaMedicao,
  carregarItensCoordenacao,
  carregarTipologiasMedicao,
} from '../../CoordenadorRpc';

interface UseModalItensParams {
  obra: ObraItensTipologias;
  onNotify?: (message: string) => void;
}

interface AssociarVariaveis {
  linhas: number[];
  tipologiaId: string | null;
}

export function useModalItens({ obra, onNotify }: UseModalItensParams) {
  const queryClient = useQueryClient();
  const [selecionadas, setSelecionadas] = useState<number[]>([]);
  const [tipologiaLote, setTipologiaLote] = useState('');
  const [erroLocal, setErroLocal] = useState<string | null>(null);

  const numeroLabel = obra.versao
    ? `${obra.numero}.${obra.versao}`
    : String(obra.numero);

  const itensQuery = useQuery({
    queryKey: ['coordenador', 'itens', obra.obra_hetmo],
    queryFn: () => carregarItensCoordenacao(obra.obra_hetmo),
  });

  const tipologiasQuery = useQuery({
    queryKey: ['coordenador', 'tipologias', 'ativas'],
    queryFn: () => carregarTipologiasMedicao(false),
  });

  const itens = useMemo(() => itensQuery.data ?? [], [itensQuery.data]);
  const tipologias = useMemo(
    () => tipologiasQuery.data ?? [],
    [tipologiasQuery.data],
  );

  const invalidarTudo = async () => {
    await queryClient.invalidateQueries({
      queryKey: ['medicao', 'itens', obra.obra_hetmo],
    });
    await queryClient.invalidateQueries({
      queryKey: ['coordenador', 'itens', obra.obra_hetmo],
    });
    await queryClient.invalidateQueries({ queryKey: ['coordenador', 'obras'] });
    await queryClient.invalidateQueries({
      queryKey: ['coordenador', 'tipologias'],
    });
  };

  const associarMutation = useMutation({
    mutationFn: ({ linhas, tipologiaId }: AssociarVariaveis) =>
      associarTipologiaMedicao(obra.obra_hetmo, linhas, tipologiaId),
    onSuccess: async (alterados, variables) => {
      setErroLocal(null);
      await invalidarTudo();
      if (variables.linhas.length > 1) {
        const nomeTip = tipologias.find(
          (tipologia) => tipologia.id === variables.tipologiaId,
        )?.nome;
        onNotify?.(
          variables.tipologiaId && nomeTip
            ? `${alterados} item(ns) associado(s) a ${nomeTip}.`
            : `${alterados} item(ns) sem associação.`,
        );
      } else {
        onNotify?.('Associação atualizada.');
      }
    },
    onError: (err) => {
      setErroLocal(getErrorMessage(err));
    },
  });

  const aceitarSugestoesMutation = useMutation({
    mutationFn: () => aplicarSugestoesMedicao(obra.obra_hetmo),
    onSuccess: async (total) => {
      setErroLocal(null);
      setSelecionadas([]);
      await invalidarTudo();
      onNotify?.(
        total > 0
          ? `${total} ${total === 1 ? 'item associado' : 'itens associados'} pelas sugestões. Itens sem sugestão continuam para você ou o medidor.`
          : 'Nenhuma sugestão pendente para aplicar.',
      );
    },
    onError: (err) => {
      setErroLocal(getErrorMessage(err));
    },
  });

  const semTipologia = itens.filter(
    (item) => item.tipologia_id === null,
  ).length;
  const elegiveisSugestao = itens.filter(
    (item) =>
      !item.travada &&
      item.tipologia_id === null
  ).length;
  const itensDestravados = itens.filter((item) => !item.travada);
  const todosDestravadosSelecionados =
    itensDestravados.length > 0 &&
    itensDestravados.every((item) =>
      selecionadas.includes(item.hetmo_linha),
    );

  const toggleItem = (linha: number) => {
    setSelecionadas((prev) =>
      prev.includes(linha)
        ? prev.filter((id) => id !== linha)
        : [...prev, linha],
    );
  };

  const toggleTodos = () => {
    if (todosDestravadosSelecionados) {
      setSelecionadas([]);
    } else {
      setSelecionadas(itensDestravados.map((item) => item.hetmo_linha));
    }
  };

  const aplicarLote = () => {
    if (!selecionadas.length) {
      setErroLocal('Marque pelo menos um item para associar.');
      return;
    }
    const tipologiaId = tipologiaLote || null;
    associarMutation.mutate(
      { linhas: selecionadas, tipologiaId },
      { onSuccess: () => setSelecionadas([]) },
    );
  };

  const associarItem = (linha: number, tipologiaId: string | null) => {
    associarMutation.mutate({ linhas: [linha], tipologiaId });
  };

  const aceitarSugestoes = () => {
    aceitarSugestoesMutation.mutate();
  };

  const ocupada =
    associarMutation.isPending || aceitarSugestoesMutation.isPending;
  const erroConsulta = itensQuery.error || tipologiasQuery.error;
  const erroExibido =
    erroLocal ||
    (erroConsulta ? getErrorMessage(erroConsulta) : null);

  return {
    numeroLabel,
    itens,
    tipologias,
    semTipologia,
    elegiveisSugestao,
    itensDestravados,
    todosDestravadosSelecionados,
    selecionadas,
    tipologiaLote,
    setTipologiaLote,
    erroExibido,
    ocupada,
    itensLoading: itensQuery.isLoading,
    toggleItem,
    toggleTodos,
    aplicarLote,
    associarItem,
    aceitarSugestoes,
  };
}
