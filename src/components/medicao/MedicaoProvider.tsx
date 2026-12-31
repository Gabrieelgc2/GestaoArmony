import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AbaMedicao,
  ConfirmarExecucaoResultado,
  FormularioTipologiaMedicao,
  GrupoRelatorioMedicao,
  ItemMedir,
  LinhaRelatorioMedicao,
} from '@/types/medicao.types';
import {
  carregarFormularioPublicado,
  carregarItensMedir,
  carregarRelatorioMedicao,
  confirmarExecucaoMedicao,
  enviarERegistrarFotoMedicao,
  indicarTipologiaItem,
  removerFotoMedicao,
  salvarUnidadeMedicao,
} from '@/services/medicaoRpc';
import {
  agruparRelatorioMedicao,
  limparEValidarRespostas,
} from '@/utils/medicaoCondicoes';

interface MedicaoContextValue {
  obra: number | null;
  aba: AbaMedicao;
  setAba: (aba: AbaMedicao) => void;
  abrirMedicao: (obra: number, abaInicial?: AbaMedicao) => void;
  fecharMedicao: () => void;

  itens: ItemMedir[];
  itensLoading: boolean;
  itemAtual: ItemMedir | null;
  selecionarItem: (linha: number | null) => void;
  unidadeIndice: number;
  selecionarUnidade: (indice: number) => void;

  formulario: FormularioTipologiaMedicao | null;
  formularioLoading: boolean;

  respostasRascunho: Record<string, string>;
  definirResposta: (codigoCampo: string, valor: string) => void;
  carregarRascunho: (respostas: Record<string, string>) => void;

  indicarTipologia: (linha: number, tipologiaId: string) => Promise<void>;
  salvarUnidadeAtual: () => Promise<string | null>;
  repetirMedidasEm: (indicesDestino: number[]) => Promise<number>;
  adicionarFoto: (arquivo: Blob) => Promise<void>;
  excluirFoto: (fotoId: string) => Promise<void>;

  podeConfirmarExecucao: boolean;
  confirmarExecucao: (observacao?: string) => Promise<ConfirmarExecucaoResultado>;

  agruparRelatorio: boolean;
  setAgruparRelatorio: (agrupar: boolean) => void;
  relatorioBruto: LinhaRelatorioMedicao[];
  relatorioAgrupado: GrupoRelatorioMedicao[];
  relatorioLoading: boolean;

  ocupado: boolean;
  erro: string | null;
  limparErro: () => void;
}

const MedicaoContext = createContext<MedicaoContextValue | null>(null);

export function MedicaoProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const [obra, setObra] = useState<number | null>(null);
  const [aba, setAba] = useState<AbaMedicao>('medir');
  const [itemLinha, setItemLinha] = useState<number | null>(null);
  const [unidadeIndice, setUnidadeIndice] = useState(0);
  const [respostasRascunho, setRespostasRascunho] = useState<Record<string, string>>({});
  const [agruparRelatorio, setAgruparRelatorio] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  // Mantém o mesmo UUID por (linha, indice) para garantir idempotência no reenvio
  const [uuidsPendentes, setUuidsPendentes] = useState<Record<string, string>>({});

  const itensQuery = useQuery({
    queryKey: ['medicao', 'itens', obra],
    queryFn: () => carregarItensMedir(obra!),
    enabled: obra !== null,
  });

  const itens = itensQuery.data ?? [];
  const itemAtual = itens.find((i) => i.hetmo_linha === itemLinha) ?? null;

  const formularioQuery = useQuery({
    queryKey: ['medicao', 'formulario-publicado', itemAtual?.tipologia_id],
    queryFn: () => carregarFormularioPublicado(itemAtual!.tipologia_id!),
    enabled: Boolean(itemAtual?.tipologia_id),
    staleTime: 1000 * 60 * 5,
  });

  const relatorioQuery = useQuery({
    queryKey: ['medicao', 'relatorio', obra],
    queryFn: () => carregarRelatorioMedicao(obra!, null),
    enabled: obra !== null && aba === 'medido',
  });

  const invalidarObra = useCallback(async () => {
    if (obra === null) return;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['medicao', 'itens', obra] }),
      queryClient.invalidateQueries({ queryKey: ['medicao', 'relatorio', obra] }),
      queryClient.invalidateQueries({ queryKey: ['coordenador', 'itens', obra] }),
      queryClient.invalidateQueries({ queryKey: ['coordenador', 'obras'] }),
    ]);
  }, [obra, queryClient]);

  const obterUnidadeUuid = useCallback(
    (linha: number, indice: number, existente?: string | null) => {
      if (existente) return existente;
      const chave = `${linha}:${indice}`;
      if (uuidsPendentes[chave]) return uuidsPendentes[chave];
      const novo = crypto.randomUUID();
      setUuidsPendentes((prev) => ({ ...prev, [chave]: novo }));
      return novo;
    },
    [uuidsPendentes],
  );

  const indicarTipologiaMutation = useMutation({
    mutationFn: ({ linha, tipologiaId }: { linha: number; tipologiaId: string }) =>
      indicarTipologiaItem(linha, tipologiaId),
    onSuccess: async () => {
      setErro(null);
      await invalidarObra();
    },
    onError: (e: unknown) =>
      setErro(e instanceof Error ? e.message : 'Erro ao indicar tipologia.'),
  });

  const salvarUnidadeMutation = useMutation({
    mutationFn: salvarUnidadeMedicao,
    onSuccess: async () => {
      setErro(null);
      await invalidarObra();
    },
    onError: (e: unknown) =>
      setErro(e instanceof Error ? e.message : 'Erro ao salvar unidade.'),
  });

  const confirmarMutation = useMutation({
    mutationFn: (observacao?: string) => confirmarExecucaoMedicao(obra!, observacao),
    onSuccess: async () => {
      setErro(null);
      await invalidarObra();
    },
    onError: (e: unknown) =>
      setErro(e instanceof Error ? e.message : 'Erro ao confirmar execução.'),
  });

  const abrirMedicao = useCallback((novaObra: number, abaInicial: AbaMedicao = 'medir') => {
    setObra(novaObra);
    setAba(abaInicial);
    setItemLinha(null);
    setUnidadeIndice(0);
    setRespostasRascunho({});
    setErro(null);
  }, []);

  const fecharMedicao = useCallback(() => {
    setObra(null);
    setItemLinha(null);
    setUnidadeIndice(0);
    setRespostasRascunho({});
    setErro(null);
  }, []);

  const selecionarItem = useCallback((linha: number | null) => {
    setItemLinha(linha);
    setUnidadeIndice(0);
    setRespostasRascunho({});
    setErro(null);
  }, []);

  const selecionarUnidade = useCallback((indice: number) => {
    setUnidadeIndice(indice);
    setErro(null);
  }, []);

  const definirResposta = useCallback((codigoCampo: string, valor: string) => {
    setRespostasRascunho((prev) => ({ ...prev, [codigoCampo]: valor }));
  }, []);

  const salvarUnidadeAtual = useCallback(async (): Promise<string | null> => {
    if (!itemAtual || !formularioQuery.data) return null;
    const { respostas, faltando } = limparEValidarRespostas(
      formularioQuery.data,
      itemAtual,
      respostasRascunho,
    );
    if (faltando.length > 0) {
      setErro(`Preencha: ${faltando.join(', ')}.`);
      return null;
    }

    const unidadeResumo = itemAtual.unidades.find((u) => u.indice === unidadeIndice);
    const unidadeId = obterUnidadeUuid(
      itemAtual.hetmo_linha,
      unidadeIndice,
      unidadeResumo?.unidade_id,
    );

    const resultado = await salvarUnidadeMutation.mutateAsync({
      id: unidadeId,
      linha: itemAtual.hetmo_linha,
      indice: unidadeIndice,
      respostas,
    });
    return resultado.unidade_id;
  }, [
    formularioQuery.data,
    itemAtual,
    obterUnidadeUuid,
    respostasRascunho,
    salvarUnidadeMutation,
    unidadeIndice,
  ]);

  const repetirMedidasEm = useCallback(
    async (indicesDestino: number[]): Promise<number> => {
      if (!itemAtual || !formularioQuery.data || indicesDestino.length === 0) return 0;
      const origemResumo = itemAtual.unidades.find((u) => u.indice === unidadeIndice);
      if (!origemResumo?.unidade_id) {
        setErro('Salve a medição desta unidade antes de repetir.');
        return 0;
      }

      const { respostas, faltando } = limparEValidarRespostas(
        formularioQuery.data,
        itemAtual,
        respostasRascunho,
      );
      if (faltando.length > 0) {
        setErro(`Preencha: ${faltando.join(', ')}.`);
        return 0;
      }

      for (const idx of indicesDestino) {
        const destResumo = itemAtual.unidades.find((u) => u.indice === idx);
        const destId = obterUnidadeUuid(
          itemAtual.hetmo_linha,
          idx,
          destResumo?.unidade_id,
        );
        await salvarUnidadeMutation.mutateAsync({
          id: destId,
          linha: itemAtual.hetmo_linha,
          indice: idx,
          respostas,
          repetidaDe: origemResumo.unidade_id,
        });
      }
      return indicesDestino.length;
    },
    [
      formularioQuery.data,
      itemAtual,
      obterUnidadeUuid,
      respostasRascunho,
      salvarUnidadeMutation,
      unidadeIndice,
    ],
  );

  const adicionarFoto = useCallback(
    async (arquivo: Blob) => {
      if (obra === null || !itemAtual) return;
      const unidadeResumo = itemAtual.unidades.find((u) => u.indice === unidadeIndice);
      if (!unidadeResumo?.unidade_id) {
        setErro('Salve a unidade antes de enviar fotos.');
        return;
      }
      await enviarERegistrarFotoMedicao({
        obra,
        unidadeId: unidadeResumo.unidade_id,
        arquivo,
      });
      await invalidarObra();
    },
    [invalidarObra, itemAtual, obra, unidadeIndice],
  );

  const excluirFoto = useCallback(
    async (fotoId: string) => {
      await removerFotoMedicao(fotoId);
      await invalidarObra();
    },
    [invalidarObra],
  );

  const relatorioBruto = relatorioQuery.data ?? [];
  const relatorioAgrupado = useMemo(
    () => agruparRelatorioMedicao(relatorioBruto, agruparRelatorio),
    [relatorioBruto, agruparRelatorio],
  );

  const podeConfirmarExecucao = useMemo(
    () => itens.some((item) => item.n_medidas > 0),
    [itens],
  );

  const ocupado =
    indicarTipologiaMutation.isPending ||
    salvarUnidadeMutation.isPending ||
    confirmarMutation.isPending;

  const value: MedicaoContextValue = {
    obra,
    aba,
    setAba,
    abrirMedicao,
    fecharMedicao,
    itens,
    itensLoading: itensQuery.isLoading,
    itemAtual,
    selecionarItem,
    unidadeIndice,
    selecionarUnidade,
    formulario: formularioQuery.data ?? null,
    formularioLoading: formularioQuery.isLoading,
    respostasRascunho,
    definirResposta,
    carregarRascunho: setRespostasRascunho,
    indicarTipologia: (linha, tipologiaId) =>
      indicarTipologiaMutation.mutateAsync({ linha, tipologiaId }),
    salvarUnidadeAtual,
    repetirMedidasEm,
    adicionarFoto,
    excluirFoto,
    podeConfirmarExecucao,
    confirmarExecucao: (observacao) => confirmarMutation.mutateAsync(observacao),
    agruparRelatorio,
    setAgruparRelatorio,
    relatorioBruto,
    relatorioAgrupado,
    relatorioLoading: relatorioQuery.isLoading,
    ocupado,
    erro,
    limparErro: () => setErro(null),
  };

  return (
    <MedicaoContext.Provider value={value}>{children}</MedicaoContext.Provider>
  );
}

export function useMedicao(): MedicaoContextValue {
  const ctx = useContext(MedicaoContext);
  if (!ctx) {
    throw new Error('useMedicao deve ser usado dentro de <MedicaoProvider>.');
  }
  return ctx;
}