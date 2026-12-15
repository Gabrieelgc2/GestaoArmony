import { Navigate, Outlet } from "react-router-dom";
import {
  UserAuth,
} from "@/contexts/AuthContext";

export default function PrivateRoute() {
  const { session, loading } = UserAuth();

  // 1. Enquanto carrega a sessão ou busca o profile no Supabase
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  // 2. Não está autenticado -> manda para o login
  if (!session) {
    return <Navigate to="/" replace />;
  }

  // 3. Liberado: renderiza o painel filho
  return <Outlet />;
}