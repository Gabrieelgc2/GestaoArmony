import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModalEditarEmpresa } from '../../src/pages/Administrador/Empresas/Editar/ModalEditarEmpresa';
import { ModalEditarUsuario } from '../../src/pages/Administrador/Usuarios/Editar/ModalEditarUsuario';
import { supabase } from '../../src/supabaseClient';
import { EmpresaDisponivel, Usuario_Disponivel } from '../../src/types/admin.types';

vi.mock('../../src/supabaseClient', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

const mockEmpresa: EmpresaDisponivel = {
  codigo_hetmo: 10,
  nome: 'Armony Sul',
  cnpj: '11.111.111/0001-11',
  cidade: 'Recife',
  n_usuarios: 4,
  ativa: true,
};

const mockUsuario: Usuario_Disponivel = {
  id: 'user-1',
  nome: 'Gabriel Garcia',
  sigla: 'GG',
  email: 'gabriel@armony.com',
  funcao: 'Coordenador',
  funcao_codigo: 'coord',
  master: true,
  telefone: null,
  ativo: true,
  acesso_admin: true,
  decide_pedidos: true,
  todas_empresas: true,
  empresas: [],
  etapas_completo: ['Medição'],
  etapas_consulta: [],
  situacao: 'Ativo' as const,
};

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return {
    queryClient,
    ...render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>),
  };
}

describe('Modais de Edição - Empresa e Usuário', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.rpc).mockImplementation((fnName: string) => {
      if (fnName === 'dados_do_usuario') {
        return Promise.resolve({ data: mockUsuario, error: null }) as any;
        // se o AdmRpc ler data[0], use: data: [mockUsuario]
      }
      return Promise.resolve({ data: [], error: null }) as any;
    });
  });

  it('abre ModalEditarEmpresa preenchido, altera e confirma o envio', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithQuery(<ModalEditarEmpresa empresa={mockEmpresa} onClose={onClose} />);

    expect(screen.getByDisplayValue('Armony Sul')).toBeInTheDocument();

    const inputNome = screen.getByDisplayValue('Armony Sul');
    await user.clear(inputNome);
    await user.type(inputNome, 'Armony Sul Matriz');

    await user.click(screen.getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(supabase.rpc).toHaveBeenCalled();
    });
  });

  it('abre ModalEditarUsuario preenchido, altera e confirma o envio', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithQuery(<ModalEditarUsuario usuario={mockUsuario} onClose={onClose} />);

    const inputNome = await screen.findByDisplayValue('Gabriel Garcia');
    await user.clear(inputNome);
    await user.type(inputNome, 'Gabriel Oliveira');

    await user.click(screen.getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(supabase.rpc).toHaveBeenCalled();
    });
  });
});