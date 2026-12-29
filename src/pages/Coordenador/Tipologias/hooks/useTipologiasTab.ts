import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CampoFormulario,
  TipologiaMedicao,
} from '@/types/coordenador.types';
import { getErrorMessage } from '@/utils/obra/obra';
import {
  carregarCamposMedicao,
  carregarFormularioPadraoMedicao,
  carregarFormularioTipologia,
  carregarTipologiasMedicao,
  publicarTipologiaMedicao,
  salvarFormularioMedicao,
  salvarTipologiaMedicao,
} from '../../CoordenadorRpc';
import { inserirCampoComDependencias } from '../../condicoes';

interface UseTipologiasTabParams {
  onNotify?: (message: string) => void;
}

interface SalvarMetaVariaveis {
  id: number;
  nome: string;
  ativa: boolean;
}

interface SalvarFormularioVariaveis {
  id: number;
  campos: CampoFormulario[];
}

function getStatusTipologia(tip: TipologiaMedicao) {
  if (!tip.ativa) {
    return { label: 'Inativa', className: 'bg-rose-100 text-rose-700' };
  }
  if (tip.n_campos === 0) {
    return { label: 'Sem formulário', className: 'bg-slate-200 text-slate-700' };
  }
  if (tip.precisa_publicar || !tip.versao_publicada) {
    return { label: 'Rascunho', className: 'bg-amber-100 text-amber-800' };
  }
  return { label: 'Publicado', className: 'bg-emerald-100 text-emerald-800' };
}

export function useTipologiasTab({ onNotify }: UseTipologiasTabParams) {
  const queryClient = useQueryClient();
  const [mostrarInativas, setMostrarInativas] = useState(false);
  const [selecionadaId, setSelecionadaId] = useState<number | null>(null);
  const [nomeEditado, setNomeEditado] = useState<{
    tipId: number;
    nome: string;
  } | null>(null);
  const [rascunhoLocal, setRascunhoLocal] = useState<{
    tipId: number;
    campos: CampoFormulario[];
  } | null>(null);
  const [campoParaAdicionar, setCampoParaAdicionar] = useState('');
  const [origemCopia, setOrigemCopia] = useState('');
  const [criandoNova, setCriandoNova] = useState(false);
  const [nomeNovaTipologia, setNomeNovaTipologia] = useState('');
  const [erroLocal, setErroLocal] = useState<string | null>(null);

  const tipologiasQuery = useQuery({
    queryKey: ['coordenador', 'tipologias', mostrarInativas],
    queryFn: () => carregarTipologiasMedicao(mostrarInativas),
  });

  const camposCatalogoQuery = useQuery({
    queryKey: ['coordenador', 'campos', true],
    queryFn: () => carregarCamposMedicao(true),
  });

  const padraoQuery = useQuery({
    queryKey: ['coordenador', 'formulario-padrao'],
    queryFn: carregarFormularioPadraoMedicao,
  });

  const tipologias = tipologiasQuery.data ?? [];
  const camposCatalogo = camposCatalogoQuery.data ?? [];
  const formPadrao = padraoQuery.data;

  const idEfetivo =
    selecionadaId && tipologias.some((tip) => tip.id === selecionadaId)
      ? selecionadaId
      : tipologias[0]?.id ?? null;

  const tipologiaAtual =
    tipologias.find((tip) => tip.id === idEfetivo) ?? null;

  const formularioQuery = useQuery({
    queryKey: ['coordenador', 'formulario', idEfetivo],
    queryFn: () => carregarFormularioTipologia(idEfetivo!),
    enabled: idEfetivo !== null,
  });

  const alteradoLocalmente =
    rascunhoLocal !== null && rascunhoLocal.tipId === idEfetivo;
  const camposRascunho = alteradoLocalmente
    ? rascunhoLocal.campos
    : formularioQuery.data &&
        formularioQuery.data.id === idEfetivo &&
        !formularioQuery.data.usa_padrao
      ? formularioQuery.data.campos ?? []
      : [];

  const nomeEdicao =
    nomeEditado !== null && nomeEditado.tipId === idEfetivo
      ? nomeEditado.nome
      : tipologiaAtual?.nome ?? '';

  const invalidarTipologias = async (id?: number | null) => {
    await queryClient.invalidateQueries({
      queryKey: ['coordenador', 'tipologias'],
    });
    await queryClient.invalidateQueries({
      queryKey: ['coordenador', 'campos'],
    });
    if (id) {
      await queryClient.invalidateQueries({
        queryKey: ['coordenador', 'formulario', id],
      });
    }
  };

  const criarTipologiaMutation = useMutation({
    mutationFn: (nome: string) =>
      salvarTipologiaMedicao({ id: null, nome, ativa: true }),
    onSuccess: async (novoId) => {
      setErroLocal(null);
      setCriandoNova(false);
      setNomeNovaTipologia('');
      await invalidarTipologias(novoId);
      setSelecionadaId(novoId);
      onNotify?.('Tipologia criada. Monte o formulário e publique.');
    },
    onError: (err) => setErroLocal(getErrorMessage(err)),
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
    onError: (err) => setErroLocal(getErrorMessage(err)),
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
    onError: (err) => setErroLocal(getErrorMessage(err)),
  });

  const publicarMutation = useMutation({
    mutationFn: async (id: number) => {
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
    onError: (err) => setErroLocal(getErrorMessage(err)),
  });

  const copiarDeMutation = useMutation({
    mutationFn: (idOrigem: number) => carregarFormularioTipologia(idOrigem),
    onSuccess: (formOrigem) => {
      if (!formOrigem.campos.length) {
        setErroLocal(
          'A tipologia selecionada não possui campos próprios para copiar.',
        );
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
      onNotify?.(
        `Campos copiados de ${formOrigem.nome}. Ajuste, salve e publique.`,
      );
    },
    onError: (err) => setErroLocal(getErrorMessage(err)),
  });

  const ocupada =
    criarTipologiaMutation.isPending ||
    salvarMetaMutation.isPending ||
    salvarFormularioMutation.isPending ||
    publicarMutation.isPending ||
    copiarDeMutation.isPending;

  const atualizarCampos = (novos: CampoFormulario[]) => {
    if (idEfetivo === null) return;
    setRascunhoLocal({ tipId: idEfetivo, campos: novos });
    setErroLocal(null);
  };

  const moverCampo = (indice: number, direcao: -1 | 1) => {
    const destino = indice + direcao;
    if (destino < 0 || destino >= camposRascunho.length) return;
    const next = [...camposRascunho];
    const [movido] = next.splice(indice, 1);
    next.splice(destino, 0, movido);
    atualizarCampos(next);
  };

  const removerCampo = (indice: number) => {
    atualizarCampos(camposRascunho.filter((_, i) => i !== indice));
  };

  const adicionarCampo = () => {
    if (!campoParaAdicionar) return;
    const posicaoAlvo = Math.max(camposRascunho.length - 2, 0);
    const { campos, adicionadosExtras } = inserirCampoComDependencias(
      camposRascunho,
      campoParaAdicionar,
      posicaoAlvo,
      camposCatalogo,
    );
    atualizarCampos(campos);
    setCampoParaAdicionar('');
    if (adicionadosExtras.length) {
      onNotify?.(
        `Incluí também ${adicionadosExtras.join(', ')}, de que este campo depende.`,
      );
    }
  };

  const corrigirDependencia = (indiceAtual: number, depCodigo: string) => {
    const next = [...camposRascunho];
    const posExistente = next.findIndex((item) => item.c === depCodigo);
    if (posExistente >= 0) {
      const [movido] = next.splice(posExistente, 1);
      const novaPos =
        posExistente < indiceAtual ? indiceAtual - 1 : indiceAtual;
      next.splice(novaPos, 0, movido);
    } else {
      next.splice(indiceAtual, 0, {
        c: depCodigo,
        obrig: false,
        padrao: '',
      });
    }
    atualizarCampos(next);
  };

  const iniciarComPadrao = () => {
    if (formPadrao?.campos?.length) {
      atualizarCampos(formPadrao.campos.map((campo) => ({ ...campo })));
      onNotify?.(
        'Formulário iniciado com o padrão. Acrescente as perguntas e publique.',
      );
    } else {
      setErroLocal('Formulário padrão ainda não carregado.');
    }
  };

  const camposLivres = camposCatalogo.filter(
    (campo) =>
      campo.ativo &&
      !camposRascunho.some((item) => item.c === campo.codigo),
  );

  const outrasTipologias = tipologias.filter(
    (tip) => tip.id !== idEfetivo && tip.n_campos > 0,
  );

  const definicoesAtuais = formularioQuery.data?.definicoes ?? {};
  const erroConsulta =
    tipologiasQuery.error ||
    camposCatalogoQuery.error ||
    formularioQuery.error;
  const erroExibido =
    erroLocal ||
    (erroConsulta ? getErrorMessage(erroConsulta) : null);

  const podePublicar =
    Boolean(tipologiaAtual) &&
    camposRascunho.length > 0 &&
    (alteradoLocalmente ||
      Boolean(tipologiaAtual?.precisa_publicar) ||
      !tipologiaAtual?.versao_publicada);

  const handleCriarNova = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!nomeNovaTipologia.trim()) {
      setErroLocal('Informe o nome da nova tipologia.');
      return;
    }
    criarTipologiaMutation.mutate(nomeNovaTipologia.trim());
  };

  const alterarMostrarInativas = (value: boolean) => {
    setMostrarInativas(value);
  };

  const toggleCriandoNova = () => {
    setCriandoNova((prev) => !prev);
    setErroLocal(null);
  };

  const cancelarCriacao = () => {
    setCriandoNova(false);
    setNomeNovaTipologia('');
  };

  const selecionarTipologia = (id: number) => {
    setSelecionadaId(id);
    setNomeEditado(null);
    setRascunhoLocal(null);
    setErroLocal(null);
  };

  const editarNomeTipologia = (nome: string) => {
    if (tipologiaAtual) {
      setNomeEditado({ tipId: tipologiaAtual.id, nome });
    }
  };

  const salvarNomeEdicao = () => {
    if (!tipologiaAtual) return;
    salvarMetaMutation.mutate({
      id: tipologiaAtual.id,
      nome: nomeEdicao.trim(),
      ativa: tipologiaAtual.ativa,
    });
  };

  const alternarAtiva = () => {
    if (!tipologiaAtual) return;
    salvarMetaMutation.mutate({
      id: tipologiaAtual.id,
      nome: tipologiaAtual.nome,
      ativa: !tipologiaAtual.ativa,
    });
  };

  const alterarOrigemCopia = (value: string) => {
    setOrigemCopia(value);
  };

  const copiarFormulario = () => {
    if (origemCopia) {
      copiarDeMutation.mutate(Number(origemCopia));
    }
  };

  const alterarObrigatorio = (indice: number, obrig: boolean) => {
    const next = [...camposRascunho];
    next[indice] = { ...next[indice], obrig };
    atualizarCampos(next);
  };

  const alterarPadrao = (indice: number, padrao: string) => {
    const next = [...camposRascunho];
    next[indice] = { ...next[indice], padrao };
    atualizarCampos(next);
  };

  const salvarFormulario = () => {
    if (!tipologiaAtual) return;
    salvarFormularioMutation.mutate({
      id: tipologiaAtual.id,
      campos: camposRascunho,
    });
  };

  const publicar = () => {
    if (tipologiaAtual) {
      publicarMutation.mutate(tipologiaAtual.id);
    }
  };

  return {
    mostrarInativas,
    alterarMostrarInativas,
    criandoNova,
    toggleCriandoNova,
    cancelarCriacao,
    nomeNovaTipologia,
    editarNomeNovaTipologia: setNomeNovaTipologia,
    handleCriarNova,
    tipologias,
    tipologiasLoading: tipologiasQuery.isLoading,
    camposCatalogo,
    formPadrao,
    idEfetivo,
    tipologiaAtual,
    formularioLoading: formularioQuery.isLoading,
    alteradoLocalmente,
    camposRascunho,
    nomeEdicao,
    editarNomeTipologia,
    salvarNomeEdicao,
    alternarAtiva,
    campoParaAdicionar,
    alterarCampoParaAdicionar: setCampoParaAdicionar,
    origemCopia,
    alterarOrigemCopia,
    copiarFormulario,
    camposLivres,
    outrasTipologias,
    definicoesAtuais,
    erroExibido,
    podePublicar,
    ocupada,
    salvandoFormulario: salvarFormularioMutation.isPending,
    publicando: publicarMutation.isPending,
    getStatusTipologia,
    moverCampo,
    removerCampo,
    adicionarCampo,
    corrigirDependencia,
    iniciarComPadrao,
    alterarObrigatorio,
    alterarPadrao,
    salvarFormulario,
    publicar,
    selecionarTipologia,
  };
}
