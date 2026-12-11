export type WorkTab = "etapas" | "itens" | "historico";

const tabs: { key: WorkTab; label: string }[] = [
  { key: "etapas", label: "Etapas" },
  { key: "itens", label: "Itens" },
  { key: "historico", label: "Histórico" },
];

export function WorkTabs({
  activeTab,
  onChange,
}: {
  activeTab: WorkTab;
  onChange: (tab: WorkTab) => void;
}) {
  return (
    <nav className="flex flex-wrap border-b bg-white border-slate-200 rounded-md" aria-label="Seções da obra">
      {tabs.map(({ key, label }) => (
        <button
          key={key}
          className={`border-b-[3px] px-4 py-2.5 text-sm font-bold ${
            activeTab === key ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500"
          }`}
          aria-current={activeTab === key ? "page" : undefined}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
