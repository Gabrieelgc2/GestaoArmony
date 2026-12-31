export function getErrorMessage(error: unknown) {
    if (typeof error === "string" && error.trim()) return error;

    if (error && typeof error === "object") {
        const rpcError = error as {
            code?: unknown;
            message?: unknown;
            details?: unknown;
        };
        const code = typeof rpcError.code === "string" ? rpcError.code : "";
        const message = typeof rpcError.message === "string" ? rpcError.message.trim() : "";

        if (code === "42501") {
            return message
                ? `Sem permissão: ${message}`
                : "Sem permissão para concluir esta operação.";
        }

        if (code === "22023") {
            return message || "Os dados informados não atendem a uma regra da operação.";
        }

        if (message) return message;
        if (typeof rpcError.details === "string" && rpcError.details.trim()) {
            return rpcError.details.trim();
        }
    }

    return error instanceof Error
        ? error.message
        : "Não foi possível concluir a operação.";
}

export const labels = {
    NAO_INICIADA: "Ainda não iniciada",
    EM_ANDAMENTO: "Em andamento",
    CONCLUIDA: "Concluída",
};

export const medicaoLabels = {
    AGUARDANDO_INSTRUCAO: "AGUARDANDO INSTRUÇÃO",
    PENDENTE: "PENDENTE",
    AGENDADA: "AGENDADA",
    EXECUTADA: "EXECUTADA",
    ATRASADA: "ATRASADA",
    GARANTIDA: "GARANTIDA",
}
export const styles = {
    NAO_INICIADA: "bg-slate-100 text-slate-600",
    EM_ANDAMENTO: "bg-blue-100 text-blue-800",
    CONCLUIDA: "bg-emerald-100 text-emerald-800",
};

export const prazoStyles = {
    PENDENTE: 'bg-slate-100 text-slate-600',
    OK: 'bg-emerald-100 text-emerald-800',
}

export const enderecoStyles = {
    PENDENTE: 'bg-slate-100 text-slate-600',
    OK: 'bg-emerald-100 text-emerald-800',
}

export const instrucaoStyles = {
    PENDENTE: 'bg-amber-100 text-amber-600',
    AGENDADA: 'bg-blue-100 text-blue-800',
    EXECUTADA: 'bg-emerald-100 text-emerald-800',
    ATRASADA: 'bg-rose-100 text-rose-800',
    DISPENSADA: 'bg-slate-100 text-slate-600',
}

export const medicaoStyles = {
    AGUARDANDO_INSTRUCAO: 'bg-slate-100 text-slate-600',
    PENDENTE: 'bg-amber-100 text-amber-600',
    AGENDADA: 'bg-blue-100 text-blue-800',
    EXECUTADA: 'bg-emerald-100 text-emerald-800',
    ATRASADA: 'bg-rose-100 text-rose-800',
    GARANTIDA: 'bg-emerald-100 text-emerald-800',
}

export const appointmentEstado = {
    atrasada: 'bg-rose-100 text-rose-800',
    agendada: 'bg-blue-100 text-blue-800',
    executada: 'bg-emerald-100 text-emerald-800'
}