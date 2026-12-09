import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditarUsuarioInput } from '../src/types/admin.types';

const { getUserMock, rpcMock, signUpMock, createClientMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  rpcMock: vi.fn(),
  signUpMock: vi.fn(),
  createClientMock: vi.fn(),
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: createClientMock,
}));

vi.mock('@/supabaseClient', () => ({
  supabase: {
    auth: { getUser: getUserMock },
    rpc: rpcMock,
  },
}));

import { carregarUsuarios, editarUsuario, salvarNovoUsuario } from '../src/pages/Administrador/useDados';

beforeEach(() => {
  vi.clearAllMocks();
  getUserMock.mockResolvedValue({
    data: { user: { id: 'master-1' } },
    error: null,
  });
  rpcMock.mockResolvedValue({ data: 'atualizado', error: null });
  signUpMock.mockResolvedValue({
    data: { user: { id: 'auth-user-1', identities: [{}] } },
    error: null,
  });
  createClientMock.mockReturnValue({ auth: { signUp: signUpMock } });
});

describe('editarUsuario', () => {
  it('envia todos os campos da nova RPC e o administrador autenticado', async () => {
    const input: EditarUsuarioInput = {
      id: 'usuario-1',
      nome: ' Rita A. Souza ',
      email: ' RITA@armony.com.br ',
      telefone: ' 81 99999-0000 ',
      ativo: true,
      funcao: 'planejador',
      master: false,
      acesso_admin: true,
      decide_pedidos: false,
      coord: true,
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
      empresas: [1, 5],
    };

    await expect(editarUsuario(input)).resolves.toBe('atualizado');
    expect(rpcMock).toHaveBeenCalledWith('editar_usuario', {
      p_id: 'usuario-1',
      p_nome: 'Rita A. Souza',
      p_email: 'rita@armony.com.br',
      p_telefone: '81 99999-0000',
      p_ativo: true,
      p_funcao: 'planejador',
      p_master: false,
      p_admin: true,
      p_decide: false,
      p_coord: true,
      p_etapas_completo: ['INSTRUCAO'],
      p_etapas_consulta: ['COMPRAS'],
      p_empresas: [1, 5],
      p_por: 'master-1',
    });
  });

  it('envia null para manter o telefone e a permissão de coordenação atuais', async () => {
    await editarUsuario({
      id: 'usuario-1',
      nome: 'Rita Souza',
      email: 'rita@armony.com.br',
      telefone: null,
      ativo: true,
      funcao: 'planejador',
      master: false,
      acesso_admin: false,
      decide_pedidos: false,
      coord: null,
      etapas_completo: [],
      etapas_consulta: [],
      empresas: [],
    });

    expect(rpcMock).toHaveBeenCalledWith('editar_usuario', expect.objectContaining({
      p_telefone: null,
      p_coord: null,
      p_empresas: [],
      p_etapas_completo: [],
      p_etapas_consulta: [],
    }));
  });

  it('envia as etapas selecionadas mesmo quando o usuário é Master', async () => {
    await editarUsuario({
      id: 'usuario-1',
      nome: 'Rita Souza',
      email: 'rita@armony.com.br',
      telefone: null,
      ativo: true,
      funcao: 'planejador',
      master: true,
      acesso_admin: false,
      decide_pedidos: false,
      coord: true,
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
      empresas: [1, 5],
    });

    expect(rpcMock).toHaveBeenCalledWith('editar_usuario', expect.objectContaining({
      p_master: true,
      p_empresas: [1, 5],
      p_etapas_completo: ['INSTRUCAO'],
      p_etapas_consulta: ['COMPRAS'],
    }));
  });
});

describe('carregarUsuarios', () => {
  it('encaminha filtros para listar_usuarios e prepara os campos de exibição', async () => {
    rpcMock.mockResolvedValue({
      data: [{
        id: 'usuario-1',
        nome: 'Rita Albuquerque',
        email: 'rita@armony.com.br',
        telefone: null,
        ativo: false,
        funcao_codigo: 'planejador',
        funcao: 'Planejador',
        master: false,
        acesso_admin: true,
        decide_pedidos: false,
        todas_empresas: false,
        empresas: [{ codigo_hetmo: 5, nome: 'Empresa A' }],
        etapas_completo: ['INSTRUCAO'],
        etapas_consulta: ['COMPRAS'],
      }],
      error: null,
    });

    await expect(carregarUsuarios({
      busca: ' ana ',
      funcao: 'planejador',
      empresa: 5,
      ativo: false,
    })).resolves.toMatchObject([{
      sigla: 'RA',
      situacao: 'Inativo',
      todas_empresas: false,
      etapas_completo: ['INSTRUCAO'],
    }]);

    expect(rpcMock).toHaveBeenCalledWith('listar_usuarios', {
      p_busca: 'ana',
      p_funcao: 'planejador',
      p_empresa: 5,
      p_ativo: false,
    });
  });
});

describe('salvarNovoUsuario', () => {
  it('cria o login antes e envia campos administrativos à RPC', async () => {
    rpcMock.mockResolvedValue({ data: 'criado', error: null });

    await expect(salvarNovoUsuario({
      nome: ' Rita Albuquerque ',
      email: ' RITA@armony.com.br ',
      telefone: ' 81 99999-0000 ',
      senha: 'senha-segura',
      ativo: true,
      funcao: 'planejador',
      master: true,
      acesso_admin: true,
      decide_pedidos: true,
      coord: true,
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
      empresas: [1, 5],
    })).resolves.toBe('criado');

    expect(signUpMock).toHaveBeenCalledWith({
      email: 'rita@armony.com.br',
      password: 'senha-segura',
    });
    expect(rpcMock).toHaveBeenCalledWith('criar_usuario', {
      p_id: 'auth-user-1',
      p_nome: 'Rita Albuquerque',
      p_email: 'rita@armony.com.br',
      p_telefone: '81 99999-0000',
      p_ativo: true,
      p_funcao: 'planejador',
      p_master: true,
      p_admin: true,
      p_decide: true,
      p_coord: true,
      p_etapas_completo: ['INSTRUCAO'],
      p_etapas_consulta: ['COMPRAS'],
      p_empresas: [1, 5],
      p_por: 'master-1',
    });
  });
});
