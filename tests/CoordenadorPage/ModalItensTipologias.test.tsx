import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModalItensTipologias } from '../../src/pages/Coordenador/Modais/ModalItensTipologias';
import { supabase } from '../../src/supabaseClient';
import type {
  ItemCoordenacao,
  ObraCoordenacao,
  TipologiaMedicao,
} from '../../src/types/coordenador.types';

vi.mock('../../src/supabaseClient', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

const mockObra: ObraCoordenacao = {
  obra_hetmo: 4521,
  numero: '4521',
  versao: '1',
  cliente: 'Residencial Alvorada',
  empresa_codigo: 1,
  empresa_nome: 'Armony Recife',
  situacao_medicao: 'EM_ANDAMENTO',
  n_itens: 2,
  n_unidades: 4,
  n_sem_tipologia: 1,
  unidades_medidas: 1,
};

const mockTipologias: TipologiaMedicao[] = [
  {
    id: 10,
    codigo: 'janela_correr',
    nome: 'Janela de correr',
    ativa: true,
    versao_publicada: 1,
    precisa_publicar: false,
    n_campos: 5,
    n_itens: 2,
  },
];

const mockItens: ItemCoordenacao[] = [
  {
    hetmo_linha: 1001,
    ordem: 1,
    modelo: 'J1',
    posicao: 'J1',
    descricao: 'Janela de correr 2 folhas',
    quantidade: 3,
    folhas: 2,
    tem_vidro: true,
    tipologia_id: null,
    tipologia_nome: null,
    origem: null,
    travada: false,
  },
  {
    hetmo_linha: 1002,
    ordem: 2,
    modelo: 'P1',
    posicao: 'P1',
    descricao: 'Porta de correr 2 folhas',
    quantidade: 1,
    folhas: 2,
    tem_vidro: true,
    tipologia_id: 10,
    tipologia_nome: 'Janela de correr',
    origem: 'COORDENACAO',
    travada: true,
  },
];

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('ModalItensTipologias', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.rpc).mockImplementation((fnName: string) => {
      if (fnName === 'itens_coordenacao') {
        return Promise.resolve({ data: mockItens, error: null }) as never;
      }
      if (fnName === 'tipologias_medicao') {
        return Promise.resolve({ data: mockTipologias, error: null }) as never;
      }
      if (fnName === 'associar_tipologia_medicao') {
        return Promise.resolve({ data: 1, error: null }) as never;
      }
      return Promise.resolve({ data: [], error: null }) as never;
    });
  });

  it('trava itens já medidos e permite associar tipologia em itens abertos', async () => {
    const user = userEvent.setup();
    renderWithQuery(<ModalItensTipologias obra={mockObra} onClose={vi.fn()} />);

    expect(await screen.findByText('travada: já medida')).toBeInTheDocument();
    expect(screen.getByLabelText('Selecionar item P1')).toBeDisabled();

    const selectJ1 = screen.getByLabelText('Tipologia do item J1');
    await user.selectOptions(selectJ1, '10');

    expect(supabase.rpc).toHaveBeenCalledWith('associar_tipologia_medicao', {
      p_obra: 4521,
      p_linhas: [1001],
      p_tipologia: 10,
    });
  });
});
