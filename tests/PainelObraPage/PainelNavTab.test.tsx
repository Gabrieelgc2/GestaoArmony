import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PainelObra } from "../../src/pages/PainelObra/main";

const { rpcMock, signOutMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  signOutMock: vi.fn(),
}));

vi.mock("@/supabaseClient", () => ({
  supabase: { rpc: rpcMock },
}));

vi.mock("@/contexts/AuthContext", () => ({
  UserAuth: () => ({ signOut: signOutMock }),
}));

const baseAccess = {
  usuario_id: "user-1",
  nome: "Ana",
  email: "ana@example.com",
  funcao: "Planejadora",
  master: false,
  mostra_administracao: false,
  mostra_coordenacao: false,
  pode_decidir_pedidos: false,
  todas_empresas: false,
  n_empresas: 1,
  etapas: [
    {
      codigo: "INSTRUCAO",
      nome: "Instrução de obra",
      ordem: 1,
      nivel: "COMPLETO" as const,
      pode_agir: true,
    },
  ],
  etapas_completo: ["INSTRUCAO"],
  etapas_consulta: [],
};

const mockWork = {
  obra_hetmo: 4533,
  numero: 4533,
  versao: 1,
  cliente: "Marcos Lima",
  empresa_codigo: 5,
  empresa_nome: "Esquadrias Litoral",
  etapas_em_andamento: ["INSTRUCAO"],
  em_andamento: "Instrução de obra",
  proximo_passo: "Registrar execução",
  recebido_em: "2026-11-23T11:10:00-03:00",
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <PainelObra />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  rpcMock.mockImplementation(async (name: string) => {
    const responses: Record<string, unknown> = {
      meu_acesso: [baseAccess],
      minha_agenda_resumo: [{ hoje: 1, proximas: 2, atrasadas: 0, no_titulo: 3 }],
      minhas_empresas: [{ empresa_codigo: 5, empresa_nome: "Esquadrias Litoral" }],
      obras_painel: [mockWork],
      obras_painel_contadores: [
        { etapa_codigo: null, nome: "Todas", ordem: 0, n_obras: 1 },
        { etapa_codigo: "INSTRUCAO", nome: "Instrução de obra", ordem: 1, n_obras: 1 },
      ],
      minha_agenda_calendario: [],
      minha_agenda: [],
      n_pedidos_pendentes: 0,
      pedidos_mudanca_pendentes: [],
    };
    return { data: responses[name] ?? [], error: null };
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("PainelObra - Abertura da tela e abas", () => {
  it("carrega obras acessíveis via RPC e exibe contador da agenda sem controle de troca de perfil", async () => {
    renderPage();

    expect(await screen.findByText("Marcos Lima")).toBeInTheDocument();
    expect(screen.queryByLabelText("Entrar como")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Solicitação de mudanças/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Minha agenda/i }),
    ).toHaveTextContent("3");
    expect(rpcMock).toHaveBeenCalledWith("meu_acesso", undefined);
    expect(rpcMock).toHaveBeenCalledWith(
      "obras_painel",
      expect.objectContaining({
        p_etapas: null,
        p_empresa: null,
        p_cliente: null,
        p_numero: null,
      }),
    );
  });

  it("exibe estado claro de acesso indisponível quando meu_acesso retorna vazio", async () => {
    rpcMock.mockResolvedValueOnce({ data: [], error: null });

    renderPage();

    expect(await screen.findByText("Acesso não disponível")).toBeInTheDocument();
    expect(
      screen.getByText(/Sua conta está inativa ou ainda não possui permissão para acessar o Gestão Armony. Entre em contato com a administração ou suporte./i),
    ).toBeInTheDocument();
  });

  it("exibe Solicitação de mudanças quando pode_decidir_pedidos é verdadeiro e alterna abas", async () => {
    const user = userEvent.setup();
    rpcMock.mockImplementation(async (name: string) => {
      const responses: Record<string, unknown> = {
        meu_acesso: [{ ...baseAccess, pode_decidir_pedidos: true }],
        minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
        minhas_empresas: [{ empresa_codigo: 5, empresa_nome: "Esquadrias Litoral" }],
        obras_painel: [mockWork],
        obras_painel_contadores: [],
        minha_agenda_calendario: [],
        minha_agenda: [],
        n_pedidos_pendentes: 2,
        pedidos_mudanca_pendentes: [],
      };
      return { data: responses[name] ?? [], error: null };
    });

    renderPage();

    const solicitacoesTab = await screen.findByRole("button", {
      name: /Solicitação de mudanças/i,
    });
    await waitFor(() => {
      expect(solicitacoesTab).toHaveTextContent("2");
    });

    await user.click(solicitacoesTab);
    expect(
      await screen.findByText("Não há solicitações de mudança pendentes."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Minha agenda/i }));
    expect(
      await screen.findByText("Nenhuma visita para este dia."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Obras" }));
    expect(await screen.findByText("Marcos Lima")).toBeInTheDocument();
  });

  it("mostra botões de Administração e Coordenação apenas quando autorizado", async () => {
    rpcMock.mockImplementation(async (name: string) => {
      const responses: Record<string, unknown> = {
        meu_acesso: [
          {
            ...baseAccess,
            mostra_administracao: true,
            mostra_coordenacao: true,
          },
        ],
        minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
        minhas_empresas: [],
        obras_painel: [],
        obras_painel_contadores: [],
      };
      return { data: responses[name] ?? [], error: null };
    });

    renderPage();

    expect(
      await screen.findByRole("button", { name: "Administração" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Coordenação" }),
    ).toBeInTheDocument();
  });
});
