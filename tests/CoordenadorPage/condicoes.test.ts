import { describe, it, expect } from 'vitest';
import {
  campoVisivel,
  dependeDe,
  inserirCampoComDependencias,
  sugerirTipologiaParaItem,
} from '../../src/pages/Coordenador/condicoes';
import type { CampoMedicao, TipologiaMedicao } from '../../src/types/coordenador.types';

const camposMock: CampoMedicao[] = [
  {
    codigo: 'tem_chave',
    rotulo: 'Vai ter chave?',
    tipo: 'bool',
    unidade: null,
    opcoes: null,
    se_modo: 'todas',
    condicoes: [],
    ativo: true,
    n_tipologias: 1,
  },
  {
    codigo: 'folha_chave',
    rotulo: 'Chave em qual folha?',
    tipo: 'folha',
    unidade: null,
    opcoes: null,
    se_modo: 'todas',
    condicoes: [
      { c: 'tem_chave', op: '=', v: 'Sim' },
      { c: 'h_folhas', op: '≥', v: '2' },
    ],
    ativo: true,
    n_tipologias: 1,
  },
  {
    codigo: 'pelicula',
    rotulo: 'Película',
    tipo: 'sel',
    unidade: null,
    opcoes: ['Jateada', 'Leitosa', 'Não tem'],
    se_modo: 'todas',
    condicoes: [{ c: 'h_vidro', op: '=', v: 'Sim' }],
    ativo: true,
    n_tipologias: 2,
  },
  {
    codigo: 'fotos',
    rotulo: 'Fotos',
    tipo: 'foto',
    unidade: null,
    opcoes: null,
    se_modo: 'todas',
    condicoes: [],
    ativo: true,
    n_tipologias: 2,
  },
  {
    codigo: 'obs',
    rotulo: 'Observações',
    tipo: 'txt',
    unidade: null,
    opcoes: null,
    se_modo: 'todas',
    condicoes: [],
    ativo: true,
    n_tipologias: 2,
  },
];

describe('condicoes helpers', () => {
  it('avalia visibilidade combinando resposta do formulário e dados do Hetmo', () => {
    const form = [
      { c: 'tem_chave', obrig: true, padrao: '' },
      { c: 'folha_chave', obrig: false, padrao: '' },
      { c: 'pelicula', obrig: true, padrao: '' },
    ];

    expect(
      campoVisivel(form[1], form, camposMock, {}, { folhas: 1, temVidro: 'Sim', respostas: { tem_chave: 'Sim' } }),
    ).toBe(false);

    expect(
      campoVisivel(form[1], form, camposMock, {}, { folhas: 2, temVidro: 'Sim', respostas: { tem_chave: 'Sim' } }),
    ).toBe(true);

    expect(
      campoVisivel(form[1], form, camposMock, {}, { folhas: 2, temVidro: 'Sim', respostas: { tem_chave: 'Não' } }),
    ).toBe(false);

    expect(
      campoVisivel(form[2], form, camposMock, {}, { folhas: 2, temVidro: 'Não', respostas: {} }),
    ).toBe(false);
  });

  it('detecta dependência entre campos para evitar ciclos', () => {
    expect(dependeDe('folha_chave', 'tem_chave', camposMock)).toBe(true);
    expect(dependeDe('tem_chave', 'folha_chave', camposMock)).toBe(false);
  });

  it('inclui dependências ausentes antes do campo adicionado', () => {
    const inicial = [
      { c: 'fotos', obrig: false, padrao: '' },
      { c: 'obs', obrig: false, padrao: '' },
    ];

    const result = inserirCampoComDependencias(inicial, 'folha_chave', 0, camposMock);
    expect(result.campos.map((c) => c.c)).toEqual(['tem_chave', 'folha_chave', 'fotos', 'obs']);
    expect(result.adicionadosExtras).toEqual(['Vai ter chave?']);
  });

  it('sugere tipologia por comparação de texto sem acentos', () => {
    const tipologias: TipologiaMedicao[] = [
      { id: 1, codigo: 'janela_correr', nome: 'Janela de correr', ativa: true, versao_publicada: 1, precisa_publicar: false, n_campos: 5, n_itens: 0 },
      { id: 2, codigo: 'maxim_ar', nome: 'Maxim-ar', ativa: true, versao_publicada: 1, precisa_publicar: false, n_campos: 5, n_itens: 0 },
      { id: 3, codigo: 'porta_giro', nome: 'Porta de giro', ativa: false, versao_publicada: 1, precisa_publicar: false, n_campos: 5, n_itens: 0 },
    ];

    expect(
      sugerirTipologiaParaItem({ descricao: 'Janela de correr 2 folhas', modelo: null }, tipologias)?.id,
    ).toBe(1);
    expect(
      sugerirTipologiaParaItem({ descricao: 'Janela Maximar 1 folha', modelo: null }, tipologias)?.id,
    ).toBe(2);
    expect(
      sugerirTipologiaParaItem({ descricao: 'Janela basculante', modelo: null }, tipologias),
    ).toBeNull();
    expect(
      sugerirTipologiaParaItem({ descricao: 'Porta de giro 1 folha', modelo: null }, tipologias),
    ).toBeNull();
  });
});
