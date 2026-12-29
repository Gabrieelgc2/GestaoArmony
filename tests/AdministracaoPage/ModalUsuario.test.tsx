import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModalUsuario } from '../../src/pages/Administrador/Usuarios/ModalUsuario';
import { supabase } from '../../src/supabaseClient';

const salvarNovoUsuarioMock = vi.fn();

vi.mock('../../src/supabaseClient', () => ({
    supabase: {
        rpc: vi.fn(),
    },
}));

vi.mock('../../src/pages/Administrador/AdmRpc.ts', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../src/pages/Administrador/AdmRpc.ts')>();
    return {
        ...actual,
        salvarNovoUsuario: (...args: any[]) => salvarNovoUsuarioMock(...args),
    };
});


describe('ModalUsuario - Cadastro', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        salvarNovoUsuarioMock.mockResolvedValue({ ok: true });
        vi.mocked(supabase.rpc).mockImplementation((fnName: string) => {
            if (fnName === 'funcoes_disponiveis') {
                return Promise.resolve({ data: [{ codigo: 'coord', nome: 'Coordenador' }], error: null }) as any;
            }
            if (fnName === 'listar_etapas') {
                return Promise.resolve({ data: [{ codigo: 'medicao', nome: 'Medição' }], error: null }) as any;
            }
            if (fnName === 'listar_empresas') {
                return Promise.resolve({ data: [{ codigo_hetmo: 10, nome: 'Armony Sul', ativa: true }], error: null }) as any;
            }
            return Promise.resolve({ data: [], error: null }) as any;
        });
    });

    it('preenche os campos obrigatórios, chama salvarNovoUsuario e invalida o cache ["admin"]', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });
        const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

        render(
            <QueryClientProvider client={queryClient}>
                <ModalUsuario onClose={onClose} />
            </QueryClientProvider>
        );

        const selectFuncao = await screen.findByLabelText(/função/i);
        await screen.findByRole('option', { name: 'Coordenador' });

        await user.type(screen.getByLabelText(/nome/i), 'Novo Usuário');
        await user.type(screen.getByLabelText(/e-mail/i), 'novo@armony.com');
        await user.selectOptions(selectFuncao, 'coord');

        await user.selectOptions(screen.getByLabelText(/situação/i), 'ativo'); // ou o value exato da <option> ('true', 'Ativo', etc.)
        await user.type(screen.getByLabelText(/senha/i), 'SenhaForte123!');

        await user.click(screen.getByRole('button', { name: /salvar|cadastrar/i }));

        await waitFor(() => {
            expect(salvarNovoUsuarioMock).toHaveBeenCalledTimes(1);
            expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['admin'] });
        });
        expect(await screen.findByText(/cadastrado com sucesso/i)).toBeInTheDocument();
    });
});