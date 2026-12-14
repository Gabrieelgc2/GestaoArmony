import { LogOut, type LucideIcon } from "lucide-react";

export interface NavTab<T extends string> {
    id: T;
    label: string;
    icon: LucideIcon;
    count?: number;
}

interface TabNavigationProps<T extends string> {
    tabs: NavTab<T>[];
    activeTab: T;
    onTabChange: (tab: T) => void;
    signOut?: () => void;
    isLoggingOut?: boolean;
}

export function TabNavigation<T extends string>({
    tabs,
    activeTab,
    onTabChange,
    signOut,
    isLoggingOut,
}: TabNavigationProps<T>) {
    return (
    <nav className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 mb-6 flex flex-col items-center md:flex-row justify-between">
      <div className="flex items-center justify-between">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`cursor-pointer flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-blue-50 text-[#0052cc]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#0052cc]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-[#0052cc] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {signOut && (
        <button
          onClick={signOut}
          disabled={isLoggingOut}
          title="Encerrar sessão"
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors mr-2"
        >
          <LogOut className="w-4 h-4 text-rose-600" />
          <span>{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </button>
      )}
    </nav>
  );
}