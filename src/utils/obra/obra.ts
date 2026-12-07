import type { InstructionDetail } from "@/types/obra";

export function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

export function normalizeParticipants(value: InstructionDetail["instrucao_participantes"]) {
    return (value ?? []).map((participant: any) =>
        typeof participant === "string"
            ? { usuario_id: participant, nome: participant }
            : participant,
    );
}

export const labels = {
    NAO_INICIADA: "Ainda não iniciada",
    EM_ANDAMENTO: "Em andamento",
    CONCLUIDA: "Concluída",
};
export const styles = {
    NAO_INICIADA: "bg-slate-100 text-slate-600",
    EM_ANDAMENTO: "bg-blue-100 text-blue-800",
    CONCLUIDA: "bg-emerald-100 text-emerald-800",
};

export const prazoStyles = {
    PENDENTE: 'bg-slate-100 text-slate-600',
    OK: 'bg-emerald-100 text-emerald-800',
}