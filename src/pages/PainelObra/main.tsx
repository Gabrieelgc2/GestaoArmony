import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LogOut, ShieldAlert } from "lucide-react";
import { UserAuth } from "@/contexts/AuthContext";
import { MedicaoProvider } from "@/components/medicao/MedicaoProvider";
import { getErrorMessage } from "@/utils/obra/obra";
import { fetchMyAccess } from "./ObraRpc";
import { PainelNavTab, type PortalPage } from "./PainelNavTab";
import { WorkTable } from "./Obras/WorkTable";
import { AgendaView } from "./Agenda/AgendaView";
import { ChangeRequests } from "./Solicitacoes/ChangeRequests";
import { WorkMain } from "./WorkDetail/WorkMain";

export function PainelObra() {
  const navigate = useNavigate();
  const { signOut } = UserAuth();
  const [page, setPage] = useState<PortalPage>("obras");
  const [workId, setWorkId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const {
    data: access,
    isLoading: loadingAccess,
    error: accessError,
  } = useQuery({
    queryKey: ["painel-obra", "my-access"],
    queryFn: fetchMyAccess,
  });

  const showError = useCallback((message: string) => {
    setError(message);
  }, []);

  const funcao = access?.funcao.trim().toUpperCase() ?? "";
  const podePlanejarMedicao = Boolean(
    access?.master ||
      access?.mostra_administracao ||
      funcao === "PLANEJADOR" ||
      funcao === "ADMIN" ||
      funcao === "ADM" ||
      funcao === "ADMINISTRADOR" ||
      access?.etapas_completo.includes("MEDICAO"),
  );

  const openWork = useCallback((id: number) => {
    setWorkId(id);
    setPage("obras");
    window.scrollTo({ top: 0 });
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
    <main className="relative z-10 flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
    <section
    role="alert"
    className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-lg shadow-slate-200/60"
    >
    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 ring-1 ring-rose-100">
    <ShieldAlert className="h-7 w-7 text-rose-600" />
    </div>

    <h1 className="text-xl font-bold tracking-tight text-slate-900">
      Acesso não disponível
    </h1>
    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
      {accessError
        ? getErrorMessage(accessError)
        : "Sua conta está inativa ou ainda não possui permissão para acessar o Gestão Armony. Entre em contato com a administração ou suporte."}
    </p>

    <div className="my-6 border-t border-slate-100" />

    <button
      type="button"
      onClick={() => void signOut()}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
    >
      <LogOut className="h-4 w-4" />
      <span>Sair da conta</span>
    </button>
  </section>
</main>
  );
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
                type="button"
                onClick={() => navigate("/coordenacao")}
                className="cursor-pointer relative isolate inline-flex items-center justify-center rounded-full bg-[#161a20] px-4 py-2 text-sm font-semibold text-[#f0f0f0] transition-shadow duration-200 after:content-[''] after:absolute after:h-[107%] after:w-[102%] after:rounded-full after:bg-linear-to-br after:from-[#008cff] after:to-[#e100ff] after:-z-10 hover:z-0 hover:after:z-0 hover:shadow-[40px_0_100px_#008cff85,-40px_0_100px_#e100ffbb]"
              >
                <span className="relative z-10">Coordenação</span>
              </button>
            )}

            {access.mostra_administracao && (
              <button
                type="button"
                onClick={() => navigate("/administrador")}
                className="cursor-pointer relative isolate inline-flex items-center justify-center rounded-full bg-[#161a20] px-4 py-2 text-sm font-semibold text-[#f0f0f0] transition-shadow duration-200 after:content-[''] after:absolute after:h-[107%] after:w-[102%] after:rounded-full after:bg-linear-to-br after:from-[#008cff] after:to-[#e100ff] after:-z-10 hover:z-0 hover:after:z-0 hover:shadow-[40px_0_100px_#008cff85,-40px_0_100px_#e100ffbb]"
              >
                <span className="relative z-10">Administração</span>
              </button>
            )}

            <button
              type="button"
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
          <div
            role="alert"
            className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <span>{error}</span>
            <button
              type="button"
              aria-label="Fechar mensagem"
              onClick={() => setError("")}
              className="font-bold"
            >
              ×
            </button>
          </div>
        )}

        {workId === null && (
          <PainelNavTab
            activePage={page}
            onPageChange={setPage}
            podeDecidirPedidos={access.pode_decidir_pedidos}
          />
        )}

        {workId !== null ? (
          <MedicaoProvider>
            <WorkMain
              workId={workId}
              accessStages={access.etapas}
              onBack={() => setWorkId(null)}
              onError={showError}
            />
          </MedicaoProvider>
        ) : page === "obras" ? (
          <WorkTable stages={access.etapas} onOpenWork={openWork} />
        ) : page === "agenda" ? (
          <AgendaView />
        ) : (
          <ChangeRequests />
        )}
      </div>
    </main>
  );
}

export default PainelObra;
