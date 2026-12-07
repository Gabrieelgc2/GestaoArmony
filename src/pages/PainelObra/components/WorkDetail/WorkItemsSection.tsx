import type { WorkItemRow } from "@/types/obra";

const columns = ["Item", "Descrição", "Posição", "Fachada", "Cor", "Largura", "Altura", "Qtd.", "Etapa", "Situação"];

export function WorkItemsSection({ items }: { items: WorkItemRow[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            {columns.map((label) => <th key={label} className="border-b border-slate-200 px-3 py-2">{label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {items.map((item) => (
            <tr key={`${item.hetmo_linha}-${item.ordem}`}>
              <td className="px-3 py-2">{item.hetmo_linha}</td>
              <td className="px-3 py-2">{item.descricao || item.modelo || "—"}</td>
              <td className="px-3 py-2">{item.posicao || "—"}</td>
              <td className="px-3 py-2">{item.fachada || "—"}</td>
              <td className="px-3 py-2">{item.cor || "—"}</td>
              <td className="px-3 py-2">{item.largura ?? "—"}</td>
              <td className="px-3 py-2">{item.altura ?? "—"}</td>
              <td className="px-3 py-2">{item.quantidade}</td>
              <td className="px-3 py-2">{item.etapa_codigo || "—"}</td>
              <td className="px-3 py-2">{item.status || "—"}</td>
            </tr>
          ))}
          {!items.length && (
            <tr>
              <td className="px-3 py-5 text-center text-slate-500" colSpan={10}>
                Nenhum item encontrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
