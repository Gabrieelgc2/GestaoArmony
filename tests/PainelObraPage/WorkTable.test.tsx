import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WorkTable } from "../../src/pages/PainelObra/Obras/WorkTable";
import '@testing-library/jest-dom/vitest';

const { rpcMock } = vi.hoisted(() => ({ rpcMock: vi.fn() }));

vi.mock("@/supabaseClient", () => ({
  supabase: { rpc: rpcMock },
}));

const stages = [
  {
    codigo: "INSTRUCAO",
    nome: "Instrução de obra",
    ordem: 1,
    nivel: "COMPLETO" as const,
    pode_agir: true,
  },
  {
    codigo: "MEDICAO",
    nome: "Medição",
    ordem: 2,
    nivel: "CONSULTA" as const,
    pode_agir: false,
  },
];

const mockWorks = [
  {
    obra_hetmo: 4533,
    numero: 4533,
    versao: 1,
    cliente: "Marcos Lima",
    empresa_codigo: 5,
    empresa_nome: "Esquadrias Litoral",
    etapas_em_andamento: ["INSTRUCAO"],
    em_andamento: "Instrução de obra",
    proximo_passo: "Agendar visita",
    recebido_em: "2026-11-23T11:10:00-03:00",
  },
];

function renderTable(onOpenWork = vi.fn()) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return {
    onOpenWork,
    ...render(
      <QueryClientProvider client={queryClient}>
        <WorkTable stages={stages} onOpenWork={onOpenWork} />
      </QueryClientProvider>,
    ),
  };
}

beforeEach(() => {
  rpcMock.mockImplementation(async (name: string, args?: Record<string, unknown>) => {
    if (name === "minhas_empresas") {
      return {
        data: [{ empresa_codigo: 5, empresa_nome: "Esquadrias Litoral" }],
        error: null,
      };
    }
    if (name === "obras_painel_contadores") {
      return {
        data: [
          { etapa_codigo: null, nome: "Todas", ordem: 0, n_obras: 7 },
          { etapa_codigo: "INSTRUCAO", nome: "Instrução de obra", ordem: 1, n_obras: 5 },
          { etapa_codigo: "MEDICAO", nome: "Medição", ordem: 2, n_obras: 2 },
        ],
        error: null,
      };
    }
    if (name === "obras_painel") {
      if (args?.p_cliente === "Inexistente") {
        return { data: [], error: null };
      }
      return { data: mockWorks, error: null };
    }
    return { data: [], error: null };
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("WorkTable - Filtros, contadores e abertura de obra", () => {
  it("renderiza contadores das etapas e obras retornadas", async () => {
    renderTable();

    expect(await screen.findByText("Marcos Lima")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Todas as etapas/i })).toHaveTextContent("7");
    expect(screen.getByRole("button", { name: /Instrução de obra/i })).toHaveTextContent("5");
    expect(screen.getByRole("button", { name: /Medição/i })).toHaveTextContent("2");
  });

  it("filtra por etapa, empresa e cliente e limpa os filtros", async () => {
    const user = userEvent.setup();
    renderTable();

    expect(await screen.findByText("Marcos Lima")).toBeInTheDocument();

    const instrucaoBtn = screen.getByRole("button", { name: /Instrução de obra/i });
    await user.click(instrucaoBtn);

    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith(
        "obras_painel",
        expect.objectContaining({ p_etapas: ["INSTRUCAO"] }),
      );
    });
    expect(instrucaoBtn).toHaveAttribute("aria-pressed", "true");

    await user.selectOptions(screen.getByLabelText("Filtrar por empresa"), "5");
    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith(
        "obras_painel",
        expect.objectContaining({ p_empresa: 5 }),
      );
    });

    await user.type(screen.getByLabelText("Filtrar por cliente"), "Inexistente");
    expect(
      await screen.findByText("Nenhuma obra encontrada para esses filtros."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(await screen.findByText("Marcos Lima")).toBeInTheDocument();
  });

  it("chama onOpenWork ao clicar em Abrir", async () => {
    const user = userEvent.setup();
    const { onOpenWork } = renderTable();

    await user.click(await screen.findByRole("button", { name: "Abrir" }));
    expect(onOpenWork).toHaveBeenCalledWith(4533);
  });

  it("exibe alerta quando a RPC de obras falha", async () => {
    rpcMock.mockImplementation(async (name: string) => {
      if (name === "obras_painel") {
        return { data: null, error: { message: "Falha ao listar obras" } };
      }
      return { data: [], error: null };
    });

    renderTable();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Falha ao listar obras",
    );
  });
});
