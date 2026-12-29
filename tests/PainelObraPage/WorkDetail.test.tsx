import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PainelObra } from "../../src/pages/PainelObra/main";
import '@testing-library/jest-dom/vitest';

const { rpcMock } = vi.hoisted(() => ({ rpcMock: vi.fn() }));

vi.mock("@/supabaseClient", () => ({
  supabase: { rpc: rpcMock },
}));

vi.mock("@/contexts/AuthContext", () => ({
  UserAuth: () => ({ signOut: vi.fn() }),
}));

const access = {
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

function renderPanel() {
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
  vi.stubGlobal("scrollTo", vi.fn());
  rpcMock.mockImplementation(async (name: string) => {
    const responses: Record<string, unknown> = {
      meu_acesso: [access],
      minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
      minhas_empresas: [{ empresa_codigo: 5, empresa_nome: "Esquadrias Litoral" }],
      obras_painel: [work],
      obras_painel_contadores: [],
      obra_cabecalho: [
        {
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
        },
      ],
      situacao_etapas: [
        {
          etapa_codigo: "INSTRUCAO",
          etapa_nome: "Instrução de obra",
          ordem: 1,
          situacao: "EM_ANDAMENTO",
          parcial: null,
        },
      ],
      detalhe_instrucao: [
        {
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
        },
      ],
      itens_obra: [
        {
          hetmo_linha: 1,
          ordem: 1,
          modelo: "Porta pivotante",
          posicao: "Entrada",
          fachada: "Sul",
          cor: "Preto",
          largura: 1200,
          altura: 2200,
          quantidade: 1,
          descricao: "Porta de alumínio",
          etapa_codigo: "INSTRUCAO",
          status: "ATIVO",
        },
      ],
      historico_obra: [
        {
          em: "2026-11-23T11:10:00-03:00",
          por_nome: "Ana",
          evento: "PRAZO",
          item: null,
          etapa_codigo: "INSTRUCAO",
          etapa_nome: "Instrução de obra",
          resumo: "Prazo confirmado em 90 dias",
          valor_anterior: null,
          valor_novo: "90",
          motivo: null,
          visita_id: null,
          pedido_id: null,
        },
      ],
      usuarios_para_visita: [],
      conflitos_de_horario: [],
    };
    return { data: responses[name] ?? "confirmado", error: null };
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("WorkDetail - Fluxo de detalhe, prazo, endereço e abas", () => {
  it("permite editar prazo e endereço confirmados via RPCs autorizadas e voltar às etapas", async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(await screen.findByRole("button", { name: "Abrir" }));
    expect(
      await screen.findByRole("heading", { level: 2, name: "Instrução de obra" }),
    ).toBeInTheDocument();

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

  it("alterna entre abas Itens e Histórico carregando sob demanda", async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(await screen.findByRole("button", { name: "Abrir" }));
    await screen.findByRole("heading", { level: 2, name: "Instrução de obra" });

    expect(rpcMock).not.toHaveBeenCalledWith("itens_obra", expect.anything());
    expect(rpcMock).not.toHaveBeenCalledWith("historico_obra", expect.anything());

    await user.click(screen.getByRole("button", { name: "Itens" }));
    expect(await screen.findByText("Porta de alumínio")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Histórico" }));
    expect(
      await screen.findByText("Prazo confirmado em 90 dias"),
    ).toBeInTheDocument();
  });

  it("confirma conflito de horário ao agendar visita de instrução", async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    rpcMock.mockImplementation(async (name: string) => {
      if (name === "conflitos_de_horario") {
        return { data: [{ visita_id: "outra" }], error: null };
      }
      const responses: Record<string, unknown> = {
        meu_acesso: [access],
        minha_agenda_resumo: [{ hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 }],
        minhas_empresas: [],
        obras_painel: [work],
        obras_painel_contadores: [],
        obra_cabecalho: [
          {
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
          },
        ],
        situacao_etapas: [
          {
            etapa_codigo: "INSTRUCAO",
            etapa_nome: "Instrução de obra",
            ordem: 1,
            situacao: "EM_ANDAMENTO",
            parcial: null,
          },
        ],
        detalhe_instrucao: [
          {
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
          },
        ],
        usuarios_para_visita: [],
      };
      return { data: responses[name] ?? "agendada", error: null };
    });

    renderPanel();
    await user.click(await screen.findByRole("button", { name: "Abrir" }));
    await user.click(await screen.findByRole("button", { name: "Ver detalhe" }));

    await user.type(
      screen.getByLabelText("Data e horário da visita"),
      "2026-12-20T09:00",
    );
    await user.click(screen.getByRole("button", { name: "Agendar visita" }));

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(rpcMock).toHaveBeenCalledWith(
        "agendar_visita",
        expect.objectContaining({
          p_obra: 4533,
          p_tipo: "INSTRUCAO",
          p_inicio: "2026-12-20T09:00:00-03:00",
        }),
      );
    });
  });
});
