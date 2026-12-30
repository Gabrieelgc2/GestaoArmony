import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CampoFormulario } from '@/types/coordenador.types';
import { getErrorMessage } from '@/utils/obra/obra';
import {
  carregarFormularioTipologia,
  publicarTipologiaMedicao,
  salvarFormularioMedicao,
  salvarTipologiaMedicao,
} from '../../CoordenadorRpc';

interface SalvarMetaVariaveis {
  id: string;
  nome: string;
  ativa: boolean;
}

interface SalvarFormularioVariaveis {
  id: string;
  campos: CampoFormulario[];
}

interface UseTipologiasMutationsParams {
  idEfetivo: string | null;
  alteradoLocalmente: boolean;
  camposRascunho: CampoFormulario[];
  setErroLocal: (msg: string | null) => void;
  setSelecionadaId: (id: string) => void;
  setCriandoNova: (value: boolean) => void;
  setNomeNovaTipologia: (value: string) => void;
  setNomeEditado: (value: null) => void;
  setRascunhoLocal: (value: { tipId: string; campos: CampoFormulario[] } | null) => void;
  setOrigemCopia: (value: string) => void;
  onNotify?: (message: string) => void;
}

export function useTipologiasMutations({
  idEfetivo,
  alteradoLocalmente,
  camposRascunho,
  setErroLocal,
  setSelecionadaId,
  setCriandoNova,
  setNomeNovaTipologia,
  setNomeEditado,
  setRascunhoLocal,
  setOrigemCopia,
  onNotify,
}: UseTipologiasMutationsParams) {
  const queryClient = useQueryClient();

  const invalidarTipologias = async (id?: string | null) => {
    const keys: readonly unknown[][] = [
      ['coordenador', 'tipologias'],
      ['coordenador', 'campos'],
    ];
    if (id) {
      await Promise.all([
        ...keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        queryClient.invalidateQueries({ queryKey: ['coordenador', 'formulario', id] }),
      ]);
      return;
    }
    await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
  };

  const onError = (err: unknown) => setErroLocal(getErrorMessage(err));

  const criarTipologiaMutation = useMutation({
    mutationFn: (nome: string) => salvarTipologiaMedicao({ id: null, nome, ativa: true }),
    onSuccess: async (novoId) => {
      setErroLocal(null);
      setCriandoNova(false);
      setNomeNovaTipologia('');
      await invalidarTipologias(novoId);
      setSelecionadaId(novoId);
      onNotify?.('Tipologia criada. Monte o formulário e publique.');
    },
    onError,
  });

  const salvarMetaMutation = useMutation({
    mutationFn: ({ id, nome, ativa }: SalvarMetaVariaveis) =>
      salvarTipologiaMedicao({ id, nome, ativa }),
    onSuccess: async (_res, vars) => {
      setErroLocal(null);
      setNomeEditado(null);
      await invalidarTipologias(vars.id);
      onNotify?.('Tipologia atualizada.');
    },
    onError,
  });

  const salvarFormularioMutation = useMutation({
    mutationFn: ({ id, campos }: SalvarFormularioVariaveis) =>
      salvarFormularioMedicao(id, campos),
    onSuccess: async (_res, vars) => {
      setErroLocal(null);
      setRascunhoLocal(null);
      await invalidarTipologias(vars.id);
      onNotify?.('Rascunho do formulário salvo.');
    },
    onError,
  });

  const publicarMutation = useMutation({
    mutationFn: async (id: string) => {
      if (alteradoLocalmente) {
        await salvarFormularioMedicao(id, camposRascunho);
      }
      return publicarTipologiaMedicao(id);
    },
    onSuccess: async (versao, id) => {
      setErroLocal(null);
      setRascunhoLocal(null);
      await invalidarTipologias(id);
      onNotify?.(
        `Versão ${versao} publicada. Medições já feitas continuam na versão anterior.`,
      );
    },
    onError,
  });

  const copiarDeMutation = useMutation({
    mutationFn: (idOrigem: string) => carregarFormularioTipologia(idOrigem),
    onSuccess: (formOrigem) => {
      if (!formOrigem.campos.length) {
        setErroLocal('A tipologia selecionada não possui campos próprios para copiar.');
        return;
      }
      setErroLocal(null);
      if (idEfetivo !== null) {
        setRascunhoLocal({
          tipId: idEfetivo,
          campos: formOrigem.campos.map((campo) => ({ ...campo })),
        });
      }
      setOrigemCopia('');
      onNotify?.(`Campos copiados de ${formOrigem.nome}. Ajuste, salve e publique.`);
    },
    onError,
  });

  const ocupada =
    criarTipologiaMutation.isPending ||
    salvarMetaMutation.isPending ||
    salvarFormularioMutation.isPending ||
    publicarMutation.isPending ||
    copiarDeMutation.isPending;

  return {
    criarTipologiaMutation,
    salvarMetaMutation,
    salvarFormularioMutation,
    publicarMutation,
    copiarDeMutation,
    ocupada,
  };
}