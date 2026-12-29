import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type CampoMedicao,
  type CampoTipo,
  type CondicaoCampo,
  type SalvarCampoInput,
  type SeModo,
} from '@/types/coordenador.types';
import { getErrorMessage } from '@/utils/obra/obra';
import { salvarCampoMedicao } from '../../CoordenadorRpc';
import {
  getFontesDisponiveisCondicao,
  isCampoDeFabrica,
  resolverFonteCondicao,
  slugifyCodigo,
} from '../../condicoes';

interface UseModalCampoOptions {
  campo: CampoMedicao | null;
  todosCampos: CampoMedicao[];
  onClose: () => void;
  onNotify?: (message: string) => void;
}

const CODIGO_REGEX = /^[a-z][a-z0-9_]*$/;

function criarCondicaoPadrao(codigo: string, todosCampos: CampoMedicao[]): CondicaoCampo {
  const fonte = resolverFonteCondicao(codigo, todosCampos);
  const valorInicial = fonte?.tipo === 'num' ? '2' : (fonte?.opcoes[0] ?? 'Sim');

  return { c: codigo, op: '=', v: valorInicial };
}

function textoParaOpcoes(texto: string): string[] {
  return texto
    .split('\n')
    .map((linha) => linha.trim())
    .filter(Boolean);
}

function validarFormulario(dados: {
  rotulo: string;
  codigo: string;
  opcoes: string[] | null;
  condicoes: CondicaoCampo[];
}): string | null {
  if (!dados.rotulo) return 'Informe a pergunta.';

  if (!CODIGO_REGEX.test(dados.codigo)) {
    return 'O código deve começar com letra minúscula e conter apenas letras minúsculas, números e _.';
  }

  if (dados.opcoes && dados.opcoes.length < 2) {
    return 'Informe pelo menos duas opções (uma por linha).';
  }

  const temCondicaoVazia = dados.condicoes.some((item) => String(item.v).trim() === '');
  if (temCondicaoVazia) {
    return 'Preencha o valor de todas as condições.';
  }

  return null;
}


export function useModalCampo({
  campo,
  todosCampos,
  onClose,
  onNotify,
}: UseModalCampoOptions) {
  const queryClient = useQueryClient();
  const isNovo = campo === null;

  const [rotulo, setRotulo] = useState(campo?.rotulo ?? '');
  const [codigo, setCodigo] = useState(campo?.codigo ?? '');
  const [codigoManual, setCodigoManual] = useState(!isNovo);
  const [tipo, setTipo] = useState<CampoTipo>(campo?.tipo ?? 'sel');
  const [opcoesTexto, setOpcoesTexto] = useState((campo?.opcoes ?? []).join('\n'));
  const [unidade, setUnidade] = useState(campo?.unidade ?? '');
  const [seModo, setSeModo] = useState<SeModo>(campo?.se_modo ?? 'todas');
  const [condicoes, setCondicoes] = useState<CondicaoCampo[]>(
    () => campo?.condicoes?.map((item) => ({ ...item })) ?? [],
  );
  const [erroLocal, setErroLocal] = useState<string | null>(null);

  const fontes = getFontesDisponiveisCondicao(isNovo ? '' : campo.codigo, todosCampos);

  const recarregarListas = async (incluirFormulario = false) => {
    await queryClient.invalidateQueries({ queryKey: ['coordenador', 'campos'] });
    await queryClient.invalidateQueries({ queryKey: ['coordenador', 'tipologias'] });
    if (incluirFormulario) {
      await queryClient.invalidateQueries({ queryKey: ['coordenador', 'formulario'] });
    }
  };

  const salvarMutation = useMutation({
    mutationFn: (input: SalvarCampoInput) => salvarCampoMedicao(input),
    onSuccess: async (resultado) => {
      await recarregarListas(true);

      if (campo && campo.n_tipologias > 0) {
        onNotify?.(
          `Campo salvo. As alterações valem para ${campo.n_tipologias} formulário(s), que precisam ser publicados novamente.`,
        );
      } else {
        onNotify?.(resultado === 'criado' ? 'Campo criado.' : 'Campo salvo.');
      }
      onClose();
    },
  });

  const alternarAtivoMutation = useMutation({
    mutationFn: () => {
      if (!campo) throw new Error('Campo não encontrado.');

      return salvarCampoMedicao({
        codigo: campo.codigo,
        rotulo: campo.rotulo,
        tipo: campo.tipo,
        unidade: campo.unidade,
        opcoes: campo.opcoes,
        se_modo: campo.se_modo ?? 'todas',
        condicoes: campo.condicoes ?? [],
        ativo: !campo.ativo,
      });
    },
    onSuccess: async () => {
      if (!campo) return;

      await recarregarListas();
      onNotify?.(`Campo "${campo.rotulo}" ${campo.ativo ? 'inativado' : 'ativado'}.`);
      onClose();
    },
  });

  const handleRotuloChange = (valor: string) => {
    setRotulo(valor);
    if (isNovo && !codigoManual) {
      setCodigo(slugifyCodigo(valor));
    }
  };

  const handleCodigoChange = (valor: string) => {
    setCodigoManual(true);
    setCodigo(valor);
  };

  const adicionarCondicao = () => {
    const primeiraFonte = fontes[0];
    if (!primeiraFonte) return;

    const nova = criarCondicaoPadrao(primeiraFonte.codigo, todosCampos);
    setCondicoes((prev) => [...prev, nova]);
  };

  const atualizarCondicao = (
    idx: number,
    patch: Partial<CondicaoCampo>,
    trocarFonte = false,
  ) => {
    setCondicoes((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (trocarFonte && patch.c) return criarCondicaoPadrao(patch.c, todosCampos);
        return { ...item, ...patch };
      }),
    );
  };

  const removerCondicao = (idx: number) => {
    setCondicoes((prev) => prev.filter((_, i) => i !== idx));
  };


  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const dados = {
      codigo: codigo.trim(),
      rotulo: rotulo.trim(),
      opcoes: tipo === 'sel' ? textoParaOpcoes(opcoesTexto) : null,
      condicoes,
    };

    const erroValidacao = validarFormulario(dados);
    if (erroValidacao) {
      setErroLocal(erroValidacao);
      return;
    }

    setErroLocal(null);
    salvarMutation.mutate({
      ...dados,
      tipo,
      unidade: tipo === 'int' || tipo === 'dec' ? unidade.trim() || null : null,
      se_modo: seModo,
      ativo: campo?.ativo ?? true,
    });
  };

  const erroServidor = salvarMutation.error ?? alternarAtivoMutation.error;
  const erro = erroLocal || (erroServidor ? getErrorMessage(erroServidor) : null);

  return {
    isNovo,
    campo,
    todosCampos,
    onClose,
    rotulo,
    codigo,
    tipo,
    opcoesTexto,
    unidade,
    seModo,
    condicoes,
    fontes,
    erro,
    pending: salvarMutation.isPending,
    togglePending: alternarAtivoMutation.isPending,
    tipoBloqueado: campo !== null && campo.n_tipologias > 0,
    bloqueiaInativar:
      campo !== null && campo.ativo && (isCampoDeFabrica(campo) || campo.n_tipologias > 0),
    handleRotuloChange,
    handleCodigoChange,
    setTipo,
    setOpcoesTexto,
    setUnidade,
    setSeModo,
    adicionarCondicao,
    atualizarCondicao,
    removerCondicao,
    handleSubmit,
    handleToggleStatus: () => alternarAtivoMutation.mutate(),
  };
}