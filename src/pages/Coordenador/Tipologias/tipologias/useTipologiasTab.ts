import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CampoFormulario } from '@/types/coordenador.types';
import { getErrorMessage } from '@/utils/obra/obra';
import {
  carregarCamposMedicao,
  carregarFormularioPadraoMedicao,
  carregarFormularioTipologia,
  carregarTipologiasMedicao,
} from '../../CoordenadorRpc';
import { inserirCampoComDependencias } from '../../condicoes';
import {
  atualizarItemDaLista,
  corrigirDependenciaNaLista,
  moverCampoNaLista,
} from './camposRascunho';
import { getStatusTipologia } from './status';
import { useTipologiasMutations } from './useTipologiasMutations';

interface UseTipologiasTabParams {
  onNotify?: (message: string) => void;
}

export function useTipologiasTab({ onNotify }: UseTipologiasTabParams) {
  const [mostrarInativas, setMostrarInativas] = useState(false);
  const [selecionadaId, setSelecionadaId] = useState<number | null>(null);
  const [nomeEditado, setNomeEditado] = useState<{ tipId: number; nome: string } | null>(null);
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
    queryKey: ['coordenador', 'tipologias'],
    queryFn: () => carregarTipologiasMedicao(true),
  });

  const camposCatalogoQuery = useQuery({
    queryKey: ['coordenador', 'campos', true],
    queryFn: () => carregarCamposMedicao(true),
  });

  const padraoQuery = useQuery({
    queryKey: ['coordenador', 'formulario-padrao'],
    queryFn: carregarFormularioPadraoMedicao,
    staleTime: Infinity,
  });

  const todasTipologias = tipologiasQuery.data ?? [];
  const tipologias = mostrarInativas
    ? todasTipologias
    : todasTipologias.filter((tip) => tip.ativa);

  const camposCatalogo = camposCatalogoQuery.data ?? [];
  const formPadrao = padraoQuery.data;

  const idEfetivo =
    selecionadaId && tipologias.some((tip) => tip.id === selecionadaId)
      ? selecionadaId
      : (tipologias[0]?.id ?? null);

  const tipologiaAtual = tipologias.find((tip) => tip.id === idEfetivo) ?? null;

  const formularioQuery = useQuery({
    queryKey: ['coordenador', 'formulario', idEfetivo],
    queryFn: () => carregarFormularioTipologia(idEfetivo!),
    enabled: idEfetivo !== null,
  });

  const alteradoLocalmente = rascunhoLocal !== null && rascunhoLocal.tipId === idEfetivo;
  const camposRascunho = alteradoLocalmente
    ? rascunhoLocal.campos
    : formularioQuery.data &&
        formularioQuery.data.id === idEfetivo &&
        !formularioQuery.data.usa_padrao
      ? (formularioQuery.data.campos ?? [])
      : [];

  const nomeEdicao =
    nomeEditado !== null && nomeEditado.tipId === idEfetivo
      ? nomeEditado.nome
      : (tipologiaAtual?.nome ?? '');

  const {
    criarTipologiaMutation,
    salvarMetaMutation,
    salvarFormularioMutation,
    publicarMutation,
    copiarDeMutation,
    ocupada,
  } = useTipologiasMutations({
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
  });

  const atualizarCampos = (novos: CampoFormulario[]) => {
    if (idEfetivo === null) return;
    setRascunhoLocal({ tipId: idEfetivo, campos: novos });
    setErroLocal(null);
  };

  const moverCampo = (indice: number, direcao: -1 | 1) => {
    const next = moverCampoNaLista(camposRascunho, indice, direcao);
    if (next) atualizarCampos(next);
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
      onNotify?.(`Incluí também ${adicionadosExtras.join(', ')}, de que este campo depende.`);
    }
  };

  const corrigirDependencia = (indiceAtual: number, depCodigo: string) => {
    atualizarCampos(corrigirDependenciaNaLista(camposRascunho, indiceAtual, depCodigo));
  };

  const iniciarComPadrao = () => {
    if (!formPadrao?.length) {
      setErroLocal('Formulário padrão ainda não carregado.');
      return;
    }
    atualizarCampos(formPadrao.map((campo) => ({ ...campo })));
    onNotify?.('Formulário iniciado com o padrão. Acrescente as perguntas e publique.');
  };

  const handleCriarNova = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!nomeNovaTipologia.trim()) {
      setErroLocal('Informe o nome da nova tipologia.');
      return;
    }
    criarTipologiaMutation.mutate(nomeNovaTipologia.trim());
  };

  const selecionarTipologia = (id: number) => {
    setSelecionadaId(id);
    setNomeEditado(null);
    setRascunhoLocal(null);
    setErroLocal(null);
  };

  const erroConsulta =
    tipologiasQuery.error || camposCatalogoQuery.error || formularioQuery.error || padraoQuery.error;

  return {
    mostrarInativas,
    alterarMostrarInativas: setMostrarInativas,
    criandoNova,
    toggleCriandoNova: () => {
      setCriandoNova((prev) => !prev);
      setErroLocal(null);
    },
    cancelarCriacao: () => {
      setCriandoNova(false);
      setNomeNovaTipologia('');
    },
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
    editarNomeTipologia: (nome: string) => {
      if (tipologiaAtual) setNomeEditado({ tipId: tipologiaAtual.id, nome });
    },
    salvarNomeEdicao: () => {
      if (!tipologiaAtual) return;
      salvarMetaMutation.mutate({
        id: tipologiaAtual.id,
        nome: nomeEdicao.trim(),
        ativa: tipologiaAtual.ativa,
      });
    },
    alternarAtiva: () => {
      if (!tipologiaAtual) return;
      salvarMetaMutation.mutate({
        id: tipologiaAtual.id,
        nome: tipologiaAtual.nome,
        ativa: !tipologiaAtual.ativa,
      });
    },
    campoParaAdicionar,
    alterarCampoParaAdicionar: setCampoParaAdicionar,
    origemCopia,
    alterarOrigemCopia: setOrigemCopia,
    copiarFormulario: () => {
      if (origemCopia) copiarDeMutation.mutate(Number(origemCopia));
    },
    camposLivres: camposCatalogo.filter(
      (campo) => campo.ativo && !camposRascunho.some((item) => item.c === campo.codigo),
    ),
    outrasTipologias: todasTipologias.filter((tip) => tip.id !== idEfetivo && tip.n_campos > 0),
    definicoesAtuais: formularioQuery.data?.definicoes ?? {},
    erroExibido: erroLocal || (erroConsulta ? getErrorMessage(erroConsulta) : null),
    podePublicar:
      Boolean(tipologiaAtual) &&
      camposRascunho.length > 0 &&
      (alteradoLocalmente ||
        Boolean(tipologiaAtual?.precisa_publicar) ||
        !tipologiaAtual?.versao_publicada),
    ocupada,
    salvandoFormulario: salvarFormularioMutation.isPending,
    publicando: publicarMutation.isPending,
    getStatusTipologia,
    moverCampo,
    removerCampo,
    adicionarCampo,
    corrigirDependencia,
    iniciarComPadrao,
    alterarObrigatorio: (indice: number, obrig: boolean) =>
      atualizarCampos(atualizarItemDaLista(camposRascunho, indice, { obrig })),
    alterarPadrao: (indice: number, padrao: string) =>
      atualizarCampos(atualizarItemDaLista(camposRascunho, indice, { padrao })),
    salvarFormulario: () => {
      if (tipologiaAtual) {
        salvarFormularioMutation.mutate({ id: tipologiaAtual.id, campos: camposRascunho });
      }
    },
    publicar: () => {
      if (tipologiaAtual) publicarMutation.mutate(tipologiaAtual.id);
    },
    selecionarTipologia,
  };
}