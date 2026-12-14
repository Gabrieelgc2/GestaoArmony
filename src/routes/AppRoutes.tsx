import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../components/forms/Login";
import { AuthContextProvider } from "@/contexts/AuthContext";
import PrivateRoute from "@/components/PrivateRoute";
import EsquecerSenha from "@/components/forms/EsquecerSenha";
import { AdministracaoPage } from "@/pages/Administrador/Empresas/main";
import PainelObra from "@/pages/PainelObra/PainelObra";
import VipRoute from "@/components/VipRoute";
import { CoordenadorPage } from "@/pages/Coordenador/main";

export function AppRoutes() {
  return (
    <AuthContextProvider>
      <BrowserRouter>
        <Routes>

          <Route path="/" element={<Login />} />
          <Route path="/esquecer" element={<EsquecerSenha />} />
          <Route element={<PrivateRoute />}>
            <Route element={<VipRoute />}>
              <Route path="/administrador" element={<AdministracaoPage />} />
              <Route path="/coordenacao" element={<CoordenadorPage />} />
            </Route>
          </Route>

          <Route element={<PrivateRoute />}>
            <Route path="/painel-obra" element={<PainelObra />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthContextProvider>
  );
}