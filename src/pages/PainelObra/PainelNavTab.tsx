import { useQuery } from "@tanstack/react-query";
import { fetchAgendaSummary, fetchPendingRequestCount } from "./ObraRpc";

export type PortalPage = "obras" | "agenda" | "solicitacoes";

interface PainelNavTabProps {
  activePage: PortalPage;
  onPageChange: (page: PortalPage) => void;
  podeDecidirPedidos: boolean;
}

export function PainelNavTab({
  activePage,
  onPageChange,
  podeDecidirPedidos,
}: PainelNavTabProps) {
  const { data: agendaSummary } = useQuery({
    queryKey: ["painel-obra", "agenda-summary"],
    queryFn: fetchAgendaSummary,
  });

  const { data: pendingCount = 0 } = useQuery({
    queryKey: ["painel-obra", "pending-requests-count"],
    queryFn: fetchPendingRequestCount,
    enabled: podeDecidirPedidos,
  });

  const agendaBadge = agendaSummary?.no_titulo ?? 0;

  return (
    <nav
      className="mb-4 flex flex-wrap border-b bg-white rounded-2xl border-slate-200"
      aria-label="Navegação do painel"
    >
      <button
        type="button"
        aria-current={activePage === "obras" ? "page" : undefined}
        onClick={() => onPageChange("obras")}
        className={`border-b-[3px] px-4 py-3 text-sm font-bold ${
          activePage === "obras"
            ? "border-blue-600 text-blue-700"
            : "border-transparent text-slate-500"
        }`}
      >
        Obras
      </button>
      <button
        type="button"
        aria-current={activePage === "agenda" ? "page" : undefined}
        onClick={() => onPageChange("agenda")}
        className={`flex items-center gap-2 border-b-[3px] px-4 py-3 text-sm font-bold ${
          activePage === "agenda"
            ? "border-blue-600 text-blue-700"
            : "border-transparent text-slate-500"
        }`}
      >
        Minha agenda
        {agendaBadge > 0 && (
          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">
            {agendaBadge}
          </span>
        )}
      </button>
      {podeDecidirPedidos && (
        <button
          type="button"
          aria-current={activePage === "solicitacoes" ? "page" : undefined}
          onClick={() => onPageChange("solicitacoes")}
          className={`flex items-center gap-2 border-b-[3px] px-4 py-3 text-sm font-bold ${
            activePage === "solicitacoes"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500"
          }`}
        >
          Solicitação de mudanças
          {pendingCount > 0 && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">
              {pendingCount}
            </span>
          )}
        </button>
      )}
    </nav>
  );
}