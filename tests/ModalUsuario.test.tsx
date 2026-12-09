import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EmpresaDisponivel, EtapaDisponivel, funcoes_disponiveis } from '../src/types/admin.types';

const { carregarEtapasMock, carregarFuncoesMock, carregarEmpresasMock } = vi.hoisted(() => ({
  carregarEtapasMock: vi.fn(),
  carregarFuncoesMock: vi.fn(),
  carregarEmpresasMock: vi.fn(),
}));

vi.mock('../src/pages/Administrador/useDados', () => ({
  carregarEmpresasDisponiveis: carregarEmpresasMock,
  carregarEtapasDisponiveis: carregarEtapasMock,
  carregarFuncoesDisponiveis: carregarFuncoesMock,
}));

import { ModalUsuario } from '../src/pages/Administrador/Usuarios/ModalUsuario';

const empresas: EmpresaDisponivel[] = [
  {
    codigo_hetmo: 5,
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

describe('ModalUsuario', () => {
  beforeEach(() => {
    carregarFuncoesMock.mockResolvedValue(funcoes);
    carregarEtapasMock.mockResolvedValue(etapas);
    carregarEmpresasMock.mockResolvedValue(empresas);
  });

  it('permite marcar e desmarcar todas as empresas sem exigir Master', async () => {
    const user = userEvent.setup();
    render(
      <ModalUsuario
        isOpen
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    );

    const empresa = await screen.findByRole('checkbox', { name: 'Empresa Ativa' });
    await user.click(screen.getByRole('button', { name: 'Marcar todas' }));
    expect(empresa).toBeChecked();
    expect(screen.getByRole('button', { name: 'Desmarcar todas' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Desmarcar todas' }));
    expect(empresa).not.toBeChecked();
  });

  it('marca todas as empresas e bloqueia a seleção enquanto Master está ativo', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue('criado');
    render(
      <ModalUsuario
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );

    const empresa = await screen.findByRole('checkbox', { name: 'Empresa Ativa' });
    const master = screen.getByRole('checkbox', { name: 'Master' });
    await user.click(master);

    expect(empresa).toBeChecked();
    expect(empresa).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Desmarcar todas' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: 'Instrução: Acesso completo' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Compras: Acesso completo' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Compras: Acesso completo' })).toBeEnabled();
    await user.click(screen.getByRole('radio', { name: 'Compras: Consulta' }));

    await user.type(screen.getByLabelText(/Nome/), 'Rita Albuquerque');
    await user.type(screen.getByLabelText(/E-mail/), 'rita@armony.com.br');
    await user.type(screen.getByLabelText(/Senha/), 'senha-segura');
    await user.selectOptions(screen.getByLabelText(/Situação/), 'ativo');
    await user.selectOptions(await screen.findByRole('combobox', { name: /Função/ }), 'planejador');
    await user.click(screen.getByRole('button', { name: 'Confirmar e salvar' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      master: true,
      empresas: [5],
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
    })));
  });

  it('envia a função, permissões, empresas e níveis de etapa para salvar', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue('criado');
    render(
      <ModalUsuario
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );

    await user.type(screen.getByLabelText(/Nome/), 'Rita Albuquerque');
    await user.type(screen.getByLabelText(/E-mail/), 'RITA@armony.com.br');
    await user.type(screen.getByLabelText(/Senha/), 'senha-segura');
    await user.selectOptions(screen.getByLabelText(/Situação/), 'ativo');
    await user.selectOptions(await screen.findByRole('combobox', { name: /Função/ }), 'planejador');
    await user.click(screen.getByRole('checkbox', { name: 'Acesso administrativo' }));
    await user.click(screen.getByRole('checkbox', { name: 'Decide pedidos' }));
    await user.click(screen.getByRole('checkbox', { name: 'Coordenação técnica' }));
    await user.click(screen.getByRole('checkbox', { name: 'Empresa Ativa' }));
    await user.click(screen.getByRole('radio', { name: 'Instrução: Acesso completo' }));
    await user.click(screen.getByRole('radio', { name: 'Compras: Consulta' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar e salvar' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({
      nome: 'Rita Albuquerque',
      email: 'rita@armony.com.br',
      telefone: null,
      senha: 'senha-segura',
      ativo: true,
      funcao: 'planejador',
      master: false,
      acesso_admin: true,
      decide_pedidos: true,
      coord: true,
      etapas_completo: ['INSTRUCAO'],
      etapas_consulta: ['COMPRAS'],
      empresas: [5],
    }));
    expect(await screen.findByText('Tudo confirmado')).toBeInTheDocument();
  });
});
