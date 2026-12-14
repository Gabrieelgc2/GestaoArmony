import { TabNavigation, type NavTab } from "@/components/TabsCount";
import { VipHeader } from "@/components/VipHeader";
import { useAuth } from "@/hooks/useAuth";
import type { CoordenadorTab } from "@/types/navTab";
import { Construction, Form, Ruler } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function CoordenadorPage() {
    const tab: NavTab<CoordenadorTab>[] = [
        { id: 'Obras', label: 'Obras', icon: Construction },
        { id: 'Tipologias', label: 'Tipologias', icon: Form },
        { id: 'Campos', label: 'Campos', icon: Ruler }
    ];
    const [activeTab, setTab] = useState<CoordenadorTab>('Obras');
    const {signOut, isLoggingOut} = useAuth();
    const navigate = useNavigate();
    return (
        <div className="relative min-h-screen px-6 py-8 md:px-12 md:py-10">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-white via-white/90 to-transparent"/>
            <div className="relative z-10 max-w-7xl mx-auto">
                <VipHeader headerTitle="Coordenador" userName="Coordenador" />
                <TabNavigation
                    activeTab={activeTab}
                    onTabChange={setTab}
                    tabs={tab}
                    signOut={signOut}
                    isLoggingOut={isLoggingOut}
                />        
                <button className="mb-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur-sm"
                    onClick={() => navigate(-1)}>
                    ← Voltar ao portal
                </button>
            </div>
        </div>
    );
}