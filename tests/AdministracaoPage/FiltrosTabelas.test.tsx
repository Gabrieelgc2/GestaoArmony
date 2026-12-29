import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EmpresasTable } from '../../src/pages/Administrador/Empresas/EmpresasTable';
import { UsuariosTable } from '../../src/pages/Administrador/Usuarios/UsuariosTable';
import { supabase } from '../../src/supabaseClient';
import { EmpresaDisponivel, Usuario_Disponivel } from '../../src/types/admin.types';

vi.mock('../../src/supabaseClient', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

const mockEmpresas: EmpresaDisponivel[] = [
  { codigo_hetmo: 10, nome: 'Armony Sul', cnpj: '11.111.111/0001-11', cidade: 'Recife', n_usuarios: 4, ativa: true },
  { codigo_hetmo: 20, nome: 'Armony Norte', cnpj: '22.222.222/0001-22', cidade: 'Olinda', n_usuarios: 1, ativa: false },
];

const mockUsuarios: Usuario_Disponivel[] = [
  {
    id: 'user-1',
    nome: 'Gabriel Garcia',
    sigla: 'GG',
    email: 'gabriel@armony.com',
    telefone: null,
    funcao_codigo: 'coord',
    funcao: 'Coordenador',
    master: true,
    acesso_admin: true,
    decide_pedidos: true,
    todas_empresas: true,
    empresas: [],
    etapas_completo: ['Medição'],
    etapas_consulta: [],
    ativo: true,
    situacao: 'Ativo' as const,
  },
];

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('Filtros e busca nas tabelas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.rpc).mockImplementation((fnName: string, params?: any) => {
      if (fnName === 'listar_empresas') return Promise.resolve({ data: mockEmpresas, error: null }) as any;
      if (fnName === 'listar_usuarios') {
        if (params?.p_ativo === false) return Promise.resolve({ data: [], error: null }) as any;
        return Promise.resolve({ data: mockUsuarios, error: null }) as any;
      }
      return Promise.resolve({ data: [], error: null }) as any;
    });
  });

  it('filtra empresas pela busca e limpa de volta', async () => {
    const user = userEvent.setup();
    renderWithQuery(<EmpresasTable onEditarEmpresa={vi.fn()} />);

    expect(await screen.findByText('Armony Sul')).toBeInTheDocument();

    const inputBusca = screen.getByPlaceholderText(/pesquisar por nome, cnpj ou cidade/i);
    await user.type(inputBusca, 'Olinda');

    expect(screen.queryByText('Armony Sul')).not.toBeInTheDocument();
    expect(screen.getByText('Armony Norte')).toBeInTheDocument();

    // Limpa a busca e garante que ambas voltam
    await user.clear(inputBusca);
    expect(screen.getByText('Armony Sul')).toBeInTheDocument();
    expect(screen.getByText('Armony Norte')).toBeInTheDocument();
  });

  it('filtra usuários por situação e limpa de volta para todos', async () => {
    const user = userEvent.setup();
    renderWithQuery(<UsuariosTable />);

    expect(await screen.findByText('Gabriel Garcia')).toBeInTheDocument();

    const selectSituacao = screen.getByLabelText(/filtrar por situação/i);
    await user.selectOptions(selectSituacao, 'inativo');

    await waitFor(() => {
      expect(screen.getByText(/nenhum usuário encontrado/i)).toBeInTheDocument();
    });

    // Limpa o filtro voltando para ""
    await user.selectOptions(selectSituacao, '');
    expect(await screen.findByText('Gabriel Garcia')).toBeInTheDocument();
  });
});