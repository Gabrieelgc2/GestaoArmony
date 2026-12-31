import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, CheckCircle2, MapPin, RotateCcw, Ruler } from "lucide-react";
import type { AppointmentRow, PermissoesMedicao } from "@/types/obra";
import type { AbaMedicao } from "@/types/medicao.types";
import { formatTime } from "@/utils/DataConfig";
import { appointmentEstado, getErrorMessage } from "@/utils/obra/obra";
import { PessoaTag } from "@/components/PessoaTag";
import { fetchPermissoesMedicao } from "../ObraRpc";
import { ModalChangeForm } from "./ModalChangeForm";
import { useAppointmentCard } from "./useAppointmentCard";

interface AppointmentCardProps {
  appointment: AppointmentRow;
  onError: (message: string) => void;
  onOpenMedicao: (
    appointment: AppointmentRow,
    permissions: PermissoesMedicao,
    abaInicial: AbaMedicao,
  ) => void;
}

export function AppointmentCard({
  appointment,
  onError,
  onOpenMedicao,
}: AppointmentCardProps) {
  const {
    showRequestForm,
    setShowRequestForm,
    isPending,
    busy,
    recordExecution,
    cancelRequest,
    submitChangeRequest,
  } = useAppointmentCard(appointment, onError);
  const {
    data: permissoes,
    error: permissoesError,
  } = useQuery({
    queryKey: [
      "painel-obra",
      "work",
      appointment.obra_hetmo,
      "permissoes-medicao",
    ],
    queryFn: () => fetchPermissoesMedicao(appointment.obra_hetmo),
    enabled: appointment.tipo === "MEDICAO",
  });

  useEffect(() => {
    if (permissoesError) {
      onError(getErrorMessage(permissoesError));
    }
  }, [onError, permissoesError]);

  const podeAbrirMedicao =
    appointment.tipo === "MEDICAO" &&
    Boolean(
      permissoes?.pode_medir ||
        permissoes?.pode_associar_tipologia ||
        permissoes?.pode_ver,
    );
  const abaInicial: AbaMedicao = permissoes?.pode_medir
    ? "medir"
    : permissoes?.pode_associar_tipologia
      ? "itens"
      : "medido";
  const botaoLabel = permissoes?.pode_medir
    ? "Abrir medição"
    : permissoes?.pode_associar_tipologia
      ? "Itens e tipologias"
      : "Ver relatório";

  return (
    <article
      className={`rounded-2xl border border-slate-200 border-l-[5px] bg-white p-4 shadow-sm ${
        appointment.estado === "atrasada"
          ? "border-l-rose-500"
          : appointment.estado === "executada"
            ? "border-l-emerald-500"
            : "border-l-amber-400"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold">
            {appointment.tipo === "INSTRUCAO" ? "Instrução de obra" : "Medição"} · #
            {appointment.numero} {appointment.cliente}
          </p>
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-blue-600 shrink-0" />
            <p className="text-sm text-slate-600">
              {formatTime(appointment.inicio)} · {appointment.empresa_nome}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={13} className="text-gray-400" />
            <p className="text-sm text-slate-600">
              {appointment.endereco || "Endereço não informado"}
            </p>
            <PessoaTag name={appointment.participantes || "—"} />
          </div>
          {appointment.observacao && (
            <p className="mt-1 text-xs text-slate-500">
              Obs.: {appointment.observacao}
            </p>
          )}
          {appointment.pedido_status && (
            <p className="mt-2 text-xs font-semibold text-amber-800">
              {appointment.pedido_status === "PENDENTE"
                ? "Aguardando decisão"
                : `Pedido negado${
                    appointment.pedido_motivo_decisao
                      ? `: ${appointment.pedido_motivo_decisao}`
                      : ""
                  }`}
            </p>
          )}
        </div>
        <span
  className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
    appointmentEstado[appointment.estado] ?? 'bg-slate-100 text-slate-800'
  }`}
>
  {appointment.estado}
</span>

      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {podeAbrirMedicao && permissoes && (
          <button
            type="button"
            onClick={() =>
              onOpenMedicao(appointment, permissoes, abaInicial)
            }
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-sm"
          >
            <Ruler size={15} /> {botaoLabel}
          </button>
        )}
        {appointment.estado !== "executada" && (
          <button
            type="button"
            disabled={busy}
            onClick={recordExecution}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-sm disabled:bg-gray-300"
          >
            <CheckCircle2 size={15} /> Registrar execução
          </button>
        )}
        {!isPending && appointment.estado !== "executada" && (
          <button
            type="button"
            onClick={() => setShowRequestForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            <RotateCcw size={15} /> Pedir mudança
          </button>
        )}
        {isPending && appointment.pedido_id && (
          <button
            type="button"
            disabled={busy}
            onClick={cancelRequest}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-50"
          >
            Desistir do pedido
          </button>
        )}
      </div>

      {showRequestForm && (
        <ModalChangeForm
          busy={busy}
          onCancel={() => setShowRequestForm(false)}
          onSubmit={submitChangeRequest}
        />
      )}
    </article>
  );
}
