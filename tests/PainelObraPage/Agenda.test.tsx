import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppointmentCard } from "../../src/pages/PainelObra/Agenda/AppointmentCard";
import { AgendaView } from "../../src/pages/PainelObra/Agenda/AgendaView";
import '@testing-library/jest-dom/vitest';

const rpcActions = vi.hoisted(() => ({
  cancelVisitChangeRequest: vi.fn(),
  recordVisitExecution: vi.fn(),
  requestVisitChange: vi.fn(),
  fetchAgenda: vi.fn(),
  fetchAgendaSummary: vi.fn(),
  fetchCalendar: vi.fn(),
}));

vi.mock("@/pages/PainelObra/ObraRpc", () => rpcActions);

const appointment = {
  visita_id: "visit-1",
  tipo: "INSTRUCAO" as const,
  inicio: "2026-12-10T09:00:00-03:00",
  dia: "2026-12-10",
  obra_hetmo: 4533,
  numero: 4533,
  versao: 1,
  cliente: "Marcos Lima",
  endereco: "Rua das Flores, 120",
  contato_cliente: null,
  empresa_nome: "Esquadrias Litoral",
  participantes: ["Bruno"],
  observacao: null,
  estado: "agendada" as const,
  pedido_id: null,
  pedido_tipo: null,
  pedido_status: null,
  pedido_novo_inicio: null,
  pedido_justificativa: null,
  pedido_motivo_decisao: null,
  pedido_decidido_em: null,
};

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
  return {
    queryClient,
    invalidateSpy,
    ...render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>),
  };
}

beforeEach(() => {
  rpcActions.cancelVisitChangeRequest.mockResolvedValue("cancelada");
  rpcActions.recordVisitExecution.mockResolvedValue("executada");
  rpcActions.requestVisitChange.mockResolvedValue("request-1");
  rpcActions.fetchAgenda.mockResolvedValue([appointment]);
  rpcActions.fetchAgendaSummary.mockResolvedValue({
    hoje: 1,
    proximas: 3,
    atrasadas: 2,
    no_titulo: 3,
  });
  rpcActions.fetchCalendar.mockResolvedValue([]);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("AppointmentCard", () => {
  it("abre o formulário de mudança, envia pedido de cancelamento e invalida cache", async () => {
    const user = userEvent.setup();
    const { invalidateSpy } = renderWithQuery(
      <AppointmentCard appointment={appointment} onError={vi.fn()} />,
    );

    expect(
      screen.queryByRole("form", { name: "Pedir mudança de visita" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pedir mudança" }));
    expect(
      screen.getByRole("form", { name: "Pedir mudança de visita" }),
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Tipo do pedido"), "CANCELAR");
    await user.type(
      screen.getByLabelText("Justificativa"),
      "Cliente solicitou cancelamento",
    );
    await user.click(screen.getByRole("button", { name: "Enviar pedido" }));

    await waitFor(() => {
      expect(rpcActions.requestVisitChange).toHaveBeenCalledWith(
        "visit-1",
        "CANCELAR",
        "Cliente solicitou cancelamento",
        null,
      );
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["painel-obra", "appointments"],
    });
    expect(
      screen.queryByRole("form", { name: "Pedir mudança de visita" }),
    ).not.toBeInTheDocument();
  });

  it("inclui nova data ao solicitar remarcação", async () => {
    const user = userEvent.setup();
    renderWithQuery(
      <AppointmentCard appointment={appointment} onError={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: "Pedir mudança" }));
    await user.type(
      screen.getByLabelText("Nova data e horário"),
      "2026-12-15T10:30",
    );
    await user.type(
      screen.getByLabelText("Justificativa"),
      "Cliente estará disponível",
    );
    await user.click(screen.getByRole("button", { name: "Enviar pedido" }));

    await waitFor(() => {
      expect(rpcActions.requestVisitChange).toHaveBeenCalledWith(
        "visit-1",
        "REMARCAR",
        "Cliente estará disponível",
        "2026-12-15T10:30:00-03:00",
      );
    });
  });

  it("registra execução da visita e permite desistir de pedido pendente", async () => {
    const user = userEvent.setup();
    renderWithQuery(
      <AppointmentCard
        appointment={{
          ...appointment,
          pedido_id: "req-1",
          pedido_status: "PENDENTE",
        }}
        onError={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Desistir do pedido" }));
    await waitFor(() => {
      expect(rpcActions.cancelVisitChangeRequest).toHaveBeenCalledWith("req-1");
    });

    await user.click(screen.getByRole("button", { name: "Registrar execução" }));
    await waitFor(() => {
      expect(rpcActions.recordVisitExecution).toHaveBeenCalledTimes(1);
    });
  });
});

describe("AgendaView", () => {
  it("exibe resumo da agenda, lista visitas e alterna para Todas", async () => {
    const user = userEvent.setup();
    renderWithQuery(<AgendaView />);

    expect(await screen.findByText(/Marcos Lima/)).toBeInTheDocument();
    const hojeCard = screen.getByText("Hoje", { selector: "p" }).closest("section")!;
    const proximasCard = screen.getByText("Próximas", { selector: "p" }).closest("section")!;
    const atrasadasCard = screen.getByText("Atrasadas", { selector: "p" }).closest("section")!;
    await waitFor(() => {
      expect(within(hojeCard).getByText("1")).toBeInTheDocument();
      expect(within(proximasCard).getByText("3")).toBeInTheDocument();
      expect(within(atrasadasCard).getByText("2")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Todas" }));
    expect(
      await screen.findByRole("heading", { name: "Todas as minhas visitas" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(rpcActions.fetchAgenda).toHaveBeenCalledWith();
    });
  });
});