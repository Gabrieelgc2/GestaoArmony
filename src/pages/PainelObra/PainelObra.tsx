import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserAuth } from "@/contexts/AuthContext";
import {
  fetchAgendaSummary,
  fetchMyAccess,
  fetchPendingRequestCount,
} from "../../utils/obra/obraRpc";
import AgendaView from "./Agenda/AgendaView";
import ChangeRequests from "./ChangeRequests";
import WorkMain from "./WorkDetail/WorkMain";
import { LogOut } from "lucide-react";
import type { MyAccess, AgendaSummary } from "../../types/obra";
import WorkTable from "./WorkTable";

type PortalPage = "obras" | "agenda" | "solicitacoes";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Não foi possível carregar o seu acesso.";
}

export default function PainelObra() {
  const navigate = useNavigate();
  const { signOut } = UserAuth();
  const [access, setAccess] = useState<MyAccess | null>(null);
  const [agendaSummary, setAgendaSummary] = useState<AgendaSummary | null>(null);
  const [requestCount, setRequestCount] = useState(0);
  const [page, setPage] = useState<PortalPage>("obras");
  const [workId, setWorkId] = useState<number | null>(null);
  const [loadingAccess, setLoadingAccess] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchMyAccess()
      .then((result) => {
        if (active) setAccess(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoadingAccess(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!access) return;
    Promise.all([
      fetchAgendaSummary(),
      access.pode_decidir_pedidos ? fetchPendingRequestCount() : Promise.resolve(0),
    ])
      .then(([summary, pending]) => {
        setAgendaSummary(summary);
        setRequestCount(pending);
        setError("");
      })
      .catch((cause: unknown) => setError(getErrorMessage(cause)));
  }, [access]);

  const refreshBadges = useCallback(async () => {
    if (!access) return;
    try {
      const [summary, pending] = await Promise.all([
        fetchAgendaSummary(),
        access.pode_decidir_pedidos ? fetchPendingRequestCount() : Promise.resolve(0),
      ]);
      setAgendaSummary(summary);
      setRequestCount(pending);
      setError("");
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }, [access]);

  const showError = useCallback((message: string) => {
    setError(message);
  }, []);

  if (loadingAccess) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
        Carregando seu acesso...
      </main>
    );
  }

  if (!access) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold">Acesso não disponível</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || "Sua conta está inativa ou ainda não possui acesso ao Gestão Armony. Fale com a administração."}
          </p>
          <button onClick={() => void signOut()} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
            Sair
          </button>
        </section>
      </main>
    );
  }

  function openWork(id: number) {
    setWorkId(id);
    setPage("obras");
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="min-h-screen px-4 pb-12 pt-4 text-slate-900 sm:px-6 relative z-10">
      <div className="mx-auto max-w-375px">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Gestão Armony</h1>
            <p className="text-xs text-slate-500">
              {access.nome} · {access.funcao}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {access.mostra_coordenacao && (
              <button
                onClick={() => navigate("/coordenacao")}
                className="cursor-pointer relative isolate inline-flex items-center justify-center rounded-full bg-[#161a20] px-4 py-2 text-sm font-semibold text-[#f0f0f0] transition-shadow duration-200 after:content-[''] after:absolute after:h-[107%] after:w-[102%] after:rounded-full after:bg-gradient-to-br after:from-[#008cff] after:to-[#e100ff] after:-z-10 hover:z-0 hover:after:z-0 hover:shadow-[40px_0_100px_#008cff85,-40px_0_100px_#e100ffbb]"
              >
                <span className="relative z-10">Coordenação</span>
              </button>
            )}

            {access.mostra_administracao && (
              <button
                onClick={() => navigate("/administrador")}
                className="cursor-pointer relative isolate inline-flex items-center justify-center rounded-full bg-[#161a20] px-4 py-2 text-sm font-semibold text-[#f0f0f0] transition-shadow duration-200 after:content-[''] after:absolute after:h-[107%] after:w-[102%] after:rounded-full after:bg-gradient-to-br after:from-[#008cff] after:to-[#e100ff] after:-z-10 hover:z-0 hover:after:z-0 hover:shadow-[40px_0_100px_#008cff85,-40px_0_100px_#e100ffbb]"
              >
                <span className="relative z-10">Administração</span>
              </button>
            )}

            <button
              onClick={() => void signOut()}
              title="Encerrar sessão"
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4 text-rose-600" />
              <span>Sair</span>
            </button>
          </div>
        </header>

        {error && (
          console.log(error),
          <div role="alert" className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span>{error}</span>
            <button aria-label="Fechar mensagem" onClick={() => setError("")} className="font-bold">×</button>
          </div>
        )}

        {workId === null && (
          <nav className="mb-4 flex flex-wrap border-b bg-white rounded-2xl border-slate-200" aria-label="Navegação do painel">
            <button
              aria-current={page === "obras" ? "page" : undefined}
              onClick={() => setPage("obras")}
              className={`border-b-[3px] px-4 py-3 text-sm font-bold ${page === "obras" ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500"}`}
            >
              Obras
            </button>
            <button
              aria-current={page === "agenda" ? "page" : undefined}
              onClick={() => setPage("agenda")}
              className={`flex items-center gap-2 border-b-[3px] px-4 py-3 text-sm font-bold ${page === "agenda" ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500"}`}
            >
              Minha agenda
              {(agendaSummary?.no_titulo ?? 0) > 0 && <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">{agendaSummary?.no_titulo}</span>}
            </button>
            {access.pode_decidir_pedidos && (
              <button
                aria-current={page === "solicitacoes" ? "page" : undefined}
                onClick={() => setPage("solicitacoes")}
                className={`flex items-center gap-2 border-b-[3px] px-4 py-3 text-sm font-bold ${page === "solicitacoes" ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500"}`}
              >
                Solicitação de mudanças
                {requestCount > 0 && <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">{requestCount}</span>}
              </button>
            )}
          </nav>
        )}

        {workId !== null ? (
          <WorkMain
            workId={workId}
            accessStages={access.etapas}
            onBack={() => setWorkId(null)}
            onError={showError}
            onChanged={refreshBadges}
          />
        ) : page === "obras" ? (
          <WorkTable stages={access.etapas} onOpenWork={openWork} />
        ) : page === "agenda" ? (
          <AgendaView onChanged={refreshBadges} />
        ) : (
          <ChangeRequests onChanged={refreshBadges} />
        )}
      </div>
    </main>
  );
}