export function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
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

export const enderecoStyles = {
    PENDENTE: 'bg-slate-100 text-slate-600',
    OK: 'bg-emerald-100 text-emerald-800',
}

export const instrucaoStyles = {
    PENDENTE: 'bg-slate-100 text-slate-600',
    AGENDADA: 'bg-blue-100 text-blue-800',
    EXECUTADA: 'bg-emerald-100 text-emerald-800',
    ATRASADA: 'bg-rose-100 text-rose-800',
    DISPENSADA: 'bg-slate-100 text-slate-600',
}