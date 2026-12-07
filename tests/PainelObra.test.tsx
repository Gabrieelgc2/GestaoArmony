import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PainelObra from "../src/pages/PainelObra/PainelObra";

const { rpcMock } = vi.hoisted(() => ({ rpcMock: vi.fn() }));

vi.mock("../src/supabaseClient", () => ({
  supabase: { rpc: rpcMock },
}));

vi.mock("../src/contexts/AuthContext", () => ({
  UserAuth: () => ({ signOut: vi.fn() }),
}));

function renderPanel() {
  return render(
    <MemoryRouter>
      <PainelObra />
    </MemoryRouter>,
  );
}

const access = {
  usuario_id: "user-1",
  nome: "Ana",
  email: "ana@example.com",
  funcao: "Planejadora",
  master: false,
  mostra_administracao: false,
  pode_decidir_pedidos: false,
  todas_empresas: false,
  n_empresas: 1,
  etapas: [{
    codigo: "INSTRUCAO",
    nome: "Instrução de obra",
    ordem: 1,
    nivel: "COMPLETO" as const,
    pode_agir: true,
  }],
  etapas_completo: ["INSTRUCAO"],
  etapas_consulta: [],
};

const work = {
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

beforeEach(() => {
  rpcMock.mockImplementation(async (name: string) => {
    const responses: Record<string, unknown> = {
      meu_acesso: [access],
      minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
      minhas_empresas: [{ empresa_codigo: 5, empresa_nome: "Esquadrias Litoral" }],
      obras_painel: [work],
    };
    return { data: responses[name] ?? [], error: null };
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("PainelObra", () => {
  it("uses the same portal without a role-switch control and loads accessible works through RPC", async () => {
    renderPanel();

    expect(await screen.findByText("Marcos Lima")).toBeInTheDocument();
    expect(screen.queryByLabelText("Entrar como")).not.toBeInTheDocument();
    expect(rpcMock).toHaveBeenCalledWith("meu_acesso", undefined);
    expect(rpcMock).toHaveBeenCalledWith("obras_painel", expect.objectContaining({
      p_etapas: null,
      p_empresa: null,
      p_cliente: null,
      p_numero: null,
    }));
  });

  it("allows editing the confirmed deadline and address through the authorized RPCs", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("scrollTo", vi.fn());
    rpcMock.mockImplementation(async (name: string) => {
      const responses: Record<string, unknown> = {
        meu_acesso: [access],
        minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
        minhas_empresas: [{ empresa_codigo: 5, empresa_nome: "Esquadrias Litoral" }],
        obras_painel: [work],
        obra_cabecalho: [{
          obra_hetmo: 4533,
          numero: 4533,
          versao: 1,
          cliente: "Marcos Lima",
          contato_cliente: null,
          empresa_codigo: 5,
          empresa_nome: "Esquadrias Litoral",
          endereco_instalacao: "Rua das Flores, 120",
          endereco_observacao: null,
          prazo_dias: 90,
          recebido_em: "2026-11-23T11:10:00-03:00",
        }],
        situacao_etapas: [{
          etapa_codigo: "INSTRUCAO",
          etapa_nome: "Instrução de obra",
          ordem: 1,
          situacao: "EM_ANDAMENTO",
          parcial: null,
        }],
        detalhe_instrucao: [{
          prazo_dias: 90,
          prazo_status: "OK",
          endereco_sugerido: null,
          endereco_instalacao: "Rua das Flores, 120",
          endereco_observacao: null,
          endereco_status: "OK",
          instrucao_status: "PENDENTE",
          instrucao_visita_id: null,
          instrucao_inicio: null,
          instrucao_participantes: [],
          instrucao_pedido_id: null,
          instrucao_dispensa_justificativa: null,
          pode_agir: true,
        }],
        usuarios_para_visita: [],
      };
      return { data: responses[name] ?? "confirmado", error: null };
    });

    renderPanel();
    await user.click(await screen.findByRole("button", { name: "Abrir" }));
    expect(await screen.findByRole("heading", { level: 2, name: "Instrução de obra" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver detalhe" }));
    await user.click(screen.getByRole("button", { name: "Alterar prazo" }));
    await user.click(screen.getByRole("button", { name: "Alterar prazo" }));

    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith("confirmar_prazo", {
        p_obra: 4533,
        p_dias: 90,
      });
    });

    await user.click(screen.getByRole("button", { name: "Alterar endereço" }));
    await user.click(screen.getByRole("button", { name: "Alterar endereço" }));
    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith("confirmar_endereco", {
        p_obra: 4533,
        p_endereco: "Rua das Flores, 120",
        p_observacao: "",
      });
    });

    await user.click(screen.getByRole("button", { name: "← Voltar às etapas" }));
    expect(screen.getByRole("button", { name: "Ver detalhe" })).toBeInTheDocument();
  });

  it("shows a clear unavailable-access state when meu_acesso returns no row", async () => {
    rpcMock.mockResolvedValueOnce({ data: [], error: null });
    renderPanel();
    expect(await screen.findByText("Acesso não disponível")).toBeInTheDocument();
  });

  it("shows change requests only when meu_acesso grants decision access", async () => {
    const user = userEvent.setup();
    rpcMock.mockImplementation(async (name: string) => {
      const responses: Record<string, unknown> = {
        meu_acesso: [{ ...access, pode_decidir_pedidos: true }],
        minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
        n_pedidos_pendentes: 1,
        pedidos_mudanca_pendentes: [{
          pedido_id: "request-1",
          visita_id: "visit-1",
          visita_tipo: "INSTRUCAO",
          tipo_pedido: "CANCELAR",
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
        }],
      };
      return { data: responses[name] ?? "aprovada", error: null };
    });

    renderPanel();
    await user.click(await screen.findByRole("button", { name: /Solicitação de mudanças/ }));
    expect(await screen.findByText("Cliente pediu cancelamento")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Aprovar" }));

    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledWith("decidir_solicitacao_visita", {
        p_pedido: "request-1",
        p_aprovar: true,
        p_motivo: null,
      });
    });
  });
});
