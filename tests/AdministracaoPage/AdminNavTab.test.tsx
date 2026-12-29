import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdministracaoPage } from '../../src/pages/Administrador/main';
import { supabase } from '../../src/supabaseClient';
import { EmpresaDisponivel, Usuario_Disponivel } from '../../src/types/admin.types';

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ signOut: vi.fn(), isLoggingOut: false }),
}));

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
    funcao: 'Coordenador',
    funcao_codigo: 'coord',
    telefone: null,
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

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AdministracaoPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AdminNavTab - Abertura da tela e abas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.rpc).mockImplementation((fnName: string) => {
      if (fnName === 'listar_empresas') return Promise.resolve({ data: mockEmpresas, error: null }) as any;
      if (fnName === 'listar_usuarios') return Promise.resolve({ data: mockUsuarios, error: null }) as any;
      return Promise.resolve({ data: [], error: null }) as any;
    });
  });

  it('carrega Empresas e Usuários com os contadores corretos e alterna entre as abas', async () => {
    const user = userEvent.setup();
    renderPage();

    // Empresas carrega por padrão
    expect(await screen.findByText('Armony Sul')).toBeInTheDocument();
    expect(screen.getByText('Armony Norte')).toBeInTheDocument();

    // Contadores nas abas
    expect(screen.getByRole('button', { name: /empresas/i })).toHaveTextContent('2');
    expect(screen.getByRole('button', { name: /usuários/i })).toHaveTextContent('1');

    // Alterna para Usuários
    await user.click(screen.getByRole('button', { name: /usuários/i }));
    expect(await screen.findByText('Gabriel Garcia')).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'Armony Sul' })).not.toBeInTheDocument();

    // Volta para Empresas
    await user.click(screen.getByRole('button', { name: /empresas/i }));
    expect(await screen.findByText('Armony Sul')).toBeInTheDocument();
  });
});