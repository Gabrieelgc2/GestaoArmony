import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ObrasTable } from '../../src/pages/Coordenador/ObrasTable';
import { supabase } from '../../src/supabaseClient';
import type { ObraCoordenacao } from '../../src/types/coordenador.types';

vi.mock('../../src/supabaseClient', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

const mockObras: ObraCoordenacao[] = [
  {
    obra_hetmo: 4521,
    numero: '4521',
    versao: '1',
    cliente: 'Residencial Alvorada',
    empresa_codigo: 1,
    empresa_nome: 'Armony Recife',
    situacao_medicao: 'EM_ANDAMENTO',
    n_itens: 6,
    n_unidades: 12,
    n_sem_tipologia: 5,
    unidades_medidas: 0,
  },
  {
    obra_hetmo: 4502,
    numero: '4502',
    versao: '1',
    cliente: 'Edifício Atlântico',
    empresa_codigo: 1,
    empresa_nome: 'Armony Recife',
    situacao_medicao: 'CONCLUIDA',
    n_itens: 2,
    n_unidades: 2,
    n_sem_tipologia: 0,
    unidades_medidas: 2,
  },
];

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('ObrasTable (Coordenação)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.rpc).mockImplementation((fnName: string) => {
      if (fnName === 'minhas_empresas') {
        return Promise.resolve({
          data: [{ empresa_codigo: 1, empresa_nome: 'Armony Recife' }],
          error: null,
        }) as never;
      }
      if (fnName === 'obras_coordenacao') {
        return Promise.resolve({ data: mockObras, error: null }) as never;
      }
      return Promise.resolve({ data: [], error: null }) as never;
    });
  });

  it('renderiza somente o botão da canetinha nas ações e abre a obra ao clicar', async () => {
    const user = userEvent.setup();
    const onEditarObra = vi.fn();

    renderWithQuery(<ObrasTable onEditarObra={onEditarObra} />);

    expect(await screen.findByText('Residencial Alvorada')).toBeInTheDocument();
    expect(screen.getByText('5 de 6 itens')).toBeInTheDocument();
    expect(screen.getByText('todos associados')).toBeInTheDocument();

    // Não devem existir botões antigos do mockup ("Medir", "Relatório da medição", "Associar tipologias")
    expect(screen.queryByRole('button', { name: /^medir$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /relatório da medição/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /associar tipologias/i })).not.toBeInTheDocument();

    const btnCanetinha = screen.getByRole('button', {
      name: /itens e tipologias da obra 4521\.1/i,
    });
    await user.click(btnCanetinha);

    expect(onEditarObra).toHaveBeenCalledTimes(1);
    expect(onEditarObra).toHaveBeenCalledWith(mockObras[0]);
  });
});
