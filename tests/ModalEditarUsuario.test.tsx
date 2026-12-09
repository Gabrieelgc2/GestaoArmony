import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  DadosUsuarioAdmin,
  EmpresaDisponivel,
  EtapaDisponivel,
  Usuario_Disponivel,
  funcoes_disponiveis,
} from '../src/types/admin.types';

const {
  carregarDadosUsuarioMock,
  carregarEtapasMock,
  carregarEmpresasMock,
  carregarFuncoesMock,
} = vi.hoisted(() => ({
  carregarDadosUsuarioMock: vi.fn(),
  carregarEtapasMock: vi.fn(),
  carregarEmpresasMock: vi.fn(),
  carregarFuncoesMock: vi.fn(),
}));

vi.mock('../src/pages/Administrador/useDados', () => ({
  carregarDadosUsuario: carregarDadosUsuarioMock,
  carregarEmpresasDisponiveis: carregarEmpresasMock,
  carregarEtapasDisponiveis: carregarEtapasMock,
  carregarFuncoesDisponiveis: carregarFuncoesMock,
}));

import { ModalEditarUsuario } from '../src/pages/Administrador/Usuarios/Editar/ModalEditarUsuario';

const usuario: Usuario_Disponivel = {
  id: 'usuario-1',
  nome: 'Rita Souza',
  email: 'rita@armony.com.br',
  telefone: '81 99999-0000',
  ativo: false,
  funcao_codigo: 'planejador',
  funcao: 'Planejador',
  master: false,
  acesso_admin: true,
  decide_pedidos: false,
  todas_empresas: false,
  empresas: [{ codigo_hetmo: 2, nome: 'Empresa Inativa' }],
  etapas_completo: ['INSTRUCAO'],
  etapas_consulta: [],
  sigla: 'RS',
  situacao: 'Inativo',
};

const dados: DadosUsuarioAdmin = {
  id: usuario.id,
  nome: usuario.nome,
  email: usuario.email,
  telefone: usuario.telefone,
  ativo: usuario.ativo,
  funcao: usuario.funcao_codigo,
  master: usuario.master,
  acesso_admin: usuario.acesso_admin,
  decide_pedidos: usuario.decide_pedidos,
  etapas_completo: usuario.etapas_completo,
  etapas_consulta: usuario.etapas_consulta,
  empresas: [{ codigo_hetmo: 2, nome: 'Empresa Inativa', cidade: 'Olinda' }],
};

const empresas: EmpresaDisponivel[] = [
  {
    codigo_hetmo: 1,
    nome: 'Empresa Ativa',
    cidade: 'Recife',
    cnpj: null,
    ativa: true,
    n_usuarios: 2,
  },
];

const funcoes: funcoes_disponiveis[] = [
  { codigo: 'planejador', nome: 'Planejador' },
  { codigo: 'engenheiro', nome: 'Engenheiro' },
];

const etapas: EtapaDisponivel[] = [
  { codigo: 'INSTRUCAO', nome: 'Instrução', ordem: 1 },
  { codigo: 'COMPRAS', nome: 'Compras', ordem: 2 },
];

describe('ModalEditarUsuario', () => {
  beforeEach(() => {
    carregarDadosUsuarioMock.mockResolvedValue(dados);
    carregarEtapasMock.mockResolvedValue(etapas);
    carregarEmpresasMock.mockResolvedValue(empresas);
    carregarFuncoesMock.mockResolvedValue(funcoes);
  });

  it('carrega o detalhe e salva os novos campos sem perder permissões não alteradas', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue('atualizado');
    render(
      <ModalEditarUsuario
        isOpen
        usuario={usuario}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );

    expect(await screen.findByLabelText(/Nome/)).toHaveValue('Rita Souza');
    expect(screen.getByLabelText(/E-mail/)).toHaveValue('rita@armony.com.br');
    expect(screen.getByLabelText(/Situação/)).toHaveValue('inativo');
    expect(screen.getByRole('combobox', { name: /Função/ })).toHaveValue('planejador');
    expect(screen.getByRole('checkbox', { name: 'Acesso administrativo' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Empresa Inativa/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Instrução: Acesso completo' })).toBeChecked();

    await user.clear(screen.getByLabelText(/Nome/));
    await user.type(screen.getByLabelText(/Nome/), 'Rita A. Souza');
    await user.clear(screen.getByLabelText(/Telefone/));
    await user.selectOptions(screen.getByLabelText(/Situação/), 'ativo');
    await user.selectOptions(screen.getByRole('combobox', { name: /Função/ }), 'engenheiro');
    await user.click(screen.getByRole('checkbox', { name: 'Empresa Ativa' }));
    await user.click(screen.getByRole('radio', { name: 'Compras: Consulta' }));
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({
      id: 'usuario-1',
      nome: 'Rita A. Souza',
      email: 'rita@armony.com.br',
      telefone: '',
      ativo: true,
      funcao: 'engenheiro',
      master: false,
      acesso_admin: true,
      decide_pedidos: false,
      coord: null,
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
      empresas: [2, 1],
    }));
    expect(await screen.findByText('Alterações salvas')).toBeInTheDocument();
  });

  it('seleciona acesso completo em todas as etapas ao ativar Master e permite editar', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue('atualizado');
    render(
      <ModalEditarUsuario
        isOpen
        usuario={usuario}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );

    await user.click(await screen.findByRole('checkbox', { name: 'Master' }));

    const coordinacao = screen.getByRole('checkbox', { name: 'Coordenação técnica' });
    expect(coordinacao).toBeChecked();
    expect(coordinacao).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Empresa Ativa' })).toBeDisabled();

    const etapaComprasCompleta = screen.getByRole('radio', { name: 'Compras: Acesso completo' });
    expect(etapaComprasCompleta).toBeEnabled();
    expect(etapaComprasCompleta).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Compras: Consulta' }));
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      master: true,
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
    })));
  });
});
