import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppointmentCard } from "../src/pages/PainelObra/components/Agenda/AppointmentCard";

const rpcActions = vi.hoisted(() => ({
  cancelVisitChangeRequest: vi.fn(),
  recordVisitExecution: vi.fn(),
  requestVisitChange: vi.fn(),
}));

vi.mock("../src/pages/PainelObra/api", () => rpcActions);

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
  participantes: [{ usuario_id: "user-2", nome: "Bruno" }],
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

beforeEach(() => {
  rpcActions.cancelVisitChangeRequest.mockResolvedValue("cancelada");
  rpcActions.recordVisitExecution.mockResolvedValue("executada");
  rpcActions.requestVisitChange.mockResolvedValue("request-1");
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("AppointmentCard", () => {
  it("opens the change form and submits a cancellation request", async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn().mockResolvedValue(undefined);
    render(<AppointmentCard appointment={appointment} onRefresh={onRefresh} onError={vi.fn()} />);

    expect(screen.queryByRole("form", { name: "Pedir mudança de visita" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pedir mudança" }));
    expect(screen.getByRole("form", { name: "Pedir mudança de visita" })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Tipo do pedido"), "CANCELAR");
    await user.type(screen.getByLabelText("Justificativa"), "Cliente solicitou cancelamento");
    await user.click(screen.getByRole("button", { name: "Enviar pedido" }));

    await waitFor(() => {
      expect(rpcActions.requestVisitChange).toHaveBeenCalledWith(
        "visit-1",
        "CANCELAR",
        "Cliente solicitou cancelamento",
        null,
      );
    });
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(screen.queryByRole("form", { name: "Pedir mudança de visita" })).not.toBeInTheDocument();
  });

  it("includes the requested date when rescheduling", async () => {
    const user = userEvent.setup();
    render(<AppointmentCard appointment={appointment} onRefresh={vi.fn().mockResolvedValue(undefined)} onError={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Pedir mudança" }));
    await user.type(screen.getByLabelText("Nova data e horário"), "2026-12-15T10:30");
    await user.type(screen.getByLabelText("Justificativa"), "Cliente estará disponível");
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
});
