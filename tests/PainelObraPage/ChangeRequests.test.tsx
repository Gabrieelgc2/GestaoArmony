import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ChangeRequests } from "../../src/pages/PainelObra/Solicitacoes/ChangeRequests";
import '@testing-library/jest-dom/vitest';

const { rpcMock } = vi.hoisted(() => ({ rpcMock: vi.fn() }));

vi.mock("@/supabaseClient", () => ({
  supabase: { rpc: rpcMock },
}));

const mockRequest = {
  pedido_id: "request-1",
  visita_id: "visit-1",
  visita_tipo: "INSTRUCAO" as const,
  tipo_pedido: "CANCELAR" as const,
  obra_hetmo: 4533,
  numero: 4533,
  versao: 1,
  cliente: "Marcos Lima",
  empresa_nome: "Esquadrias Litoral",
  participantes: [],
  solicitado_por_nome: "Bruno",
  solicitado_em: "2026-12-01T10:00:00-03:00",
  inicio_atual: "2026-12-04T10:00:00-03:00",
  novo_inicio: null,
  justificativa: "Cliente pediu cancelamento",
};

function renderRequests() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
  return {
    invalidateSpy,
    ...render(
      <QueryClientProvider client={queryClient}>
        <ChangeRequests />
      </QueryClientProvider>,
    ),
  };
}

beforeEach(() => {
  rpcMock.mockImplementation(async (name: string) => {
    if (name === "pedidos_mudanca_pendentes") {
      return { data: [mockRequest], error: null };
    }
    return { data: "ok", error: null };
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("ChangeRequests", () => {
  it("aprova solicitação e invalida listas e contador de pendentes", async () => {
    const user = userEvent.setup();
    const { invalidateSpy } = renderRequests();

    expect(
      await screen.findByText("Cliente pediu cancelamento"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Aprovar" }));

    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith("decidir_solicitacao_visita", {
        p_pedido: "request-1",
        p_aprovar: true,
        p_motivo: null,
      });
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["painel-obra", "change-requests"],
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["painel-obra", "pending-requests-count"],
    });
  });

  it("exige motivo para negar solicitação e envia negativa", async () => {
    const user = userEvent.setup();
    renderRequests();

    expect(
      await screen.findByText("Cliente pediu cancelamento"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Negar" }));
    const confirmBtn = screen.getByRole("button", { name: "Confirmar negativa" });
    expect(confirmBtn).toBeDisabled();

    await user.type(
      screen.getByLabelText("Motivo da negativa (obrigatório)"),
      "Agenda fechada",
    );
    expect(confirmBtn).toBeEnabled();
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith("decidir_solicitacao_visita", {
        p_pedido: "request-1",
        p_aprovar: false,
        p_motivo: "Agenda fechada",
      });
    });
  });

  it("exibe estado vazio quando não há solicitações pendentes", async () => {
    rpcMock.mockResolvedValueOnce({ data: [], error: null });
    renderRequests();

    expect(
      await screen.findByText("Não há solicitações de mudança pendentes."),
    ).toBeInTheDocument();
  });
});