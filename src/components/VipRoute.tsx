import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { fetchMyAccess } from "@/pages/PainelObra/ObraRpc";

type State = "loading" | "allowed" | "denied" | "error";

export default function AdminAccessRoute() {
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchMyAccess()
      .then((access) => {
        if (active) setState(access?.mostra_administracao || access.mostra_coordenacao ? "allowed" : "denied");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Não foi possível confirmar seu acesso administrativo.");
        setState("error");
      });
    return () => {
      active = false;
    };
  }, []);

  if (state === "loading") {
    return <main className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">Verificando acesso administrativo...</main>;
  }
  if (state === "denied" || state === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <section className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold">Acesso administrativo indisponível</h1>
          <p role={state === "error" ? "alert" : undefined} className="mt-2 text-sm text-slate-600">
            {state === "error" ? error : "Sua conta não possui permissão para acessar esta área."}
          </p>
          <Link to="/painel-obra" className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
            Voltar ao painel
          </Link>
        </section>
      </main>
    );
  }

  return <Outlet />;
}
