import type { WorkHeader, WorkStage } from "@/types/obra";
import { formatWorkDate } from "../../../../utils/formatWorkDate";

export function WorkHeaderCard({
  header,
  stages,
}: {
  header: WorkHeader;
  stages: WorkStage[];
}) {
  const activeStages = stages
    .filter((stage) => stage.situacao === "EM_ANDAMENTO")
    .map((stage) => stage.etapa_nome)
    .join(" + ");

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">
            Obra {header.numero}{header.versao ? ` · ${header.versao}` : ""} — {header.cliente}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{header.empresa_nome}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Recebida em {formatWorkDate(header.recebido_em)}
        </span>
      </div>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-xs font-bold uppercase text-slate-500">Endereço de instalação</dt>
          <dd>{header.endereco_instalacao || "Não informado"}</dd>
          {header.endereco_observacao && <dd className="text-xs text-slate-500">{header.endereco_observacao}</dd>}
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-slate-500">Prazo acordado</dt>
          <dd>{header.prazo_dias ? `${header.prazo_dias} dias após a medição` : "Pendente de confirmação"}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-slate-500">Contato do cliente</dt>
          <dd>{header.contato_cliente || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-slate-500">Em andamento</dt>
          <dd>{activeStages || "—"}</dd>
        </div>
      </dl>
    </section>
  );
}
