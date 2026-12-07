import Input from "../ui/Input/Input";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  UserAuth,
} from "@/contexts/AuthContext";
import { Link, Navigate, useNavigate } from "react-router-dom";
import ButtonConfirm from "../ui/Button/ButtonConfirm";

export default function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const {
    signInUser,
    session,
    loading,
  } = UserAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (session) {
    return <Navigate to="/painel-obra" replace />;
  }

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCarregando(true);
    setErrorMessage(null);

    const result = await signInUser(email, password);
    if (!result.success) {
      setErrorMessage("Erro ao realizar login.");
      setTimeout(() => setErrorMessage(null), 3000);
    } else {
      navigate("/painel-obra", { replace: true });
    }
    setCarregando(false);
  };

  return (
    <form onSubmit={handleSignIn} className="space-y-6">
      {errorMessage && (
        <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg border border-red-200">
          {errorMessage}
        </div>
      )}

      <Input
        id="login-email"
        label="E-mail"
        placeholder="usuario@armony.com.br"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        leftIcon={<Mail size={18} />}
        required
      />

      <Input
        id="login-password"
        label="Senha"
        type={mostrarSenha ? "text" : "password"}
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        leftIcon={<Lock size={18} />}
        rightIcon={mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
        onRightIconClick={() => setMostrarSenha((visivel) => !visivel)}
        rightIconLabel={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
        required
      />

      <div className="flex justify-between items-center">

        <Link to="/esquecer" className="text-blue-800 text-sm hover:underline">
          Esqueceu sua senha?
        </Link>
      </div>
      <ButtonConfirm type="submit" disabled={carregando}>
        {carregando ? "Entrando..." : "Entrar →"}
      </ButtonConfirm>
    </form>
  );
}