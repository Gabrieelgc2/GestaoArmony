import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../supabaseClient";

interface AuthContextType {
  session: Session | null;
  loading: boolean;
  signInUser: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

interface AuthContextProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthContextProvider = ({ children }: AuthContextProviderProps) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Sign in
  const signInUser = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password: password,
      });

      if (error) {
        console.log("Sign-in error: ", error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: unknown) {
      console.error(
        "Unexpected error during sign-in:",
        error instanceof Error ? error.message : error
      );
      return {
        success: false,
        error: "An unexpected error occurred. Please try again.",
      };
    }
  };

  useEffect(() => {
    // 1. Busca a sessão salva no navegador (F5 / Inicialização)
    const checkInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
      } catch (err) {
        console.error("Erro na checagem inicial:", err);
      } finally {
        setLoading(false);
      }
    };

    void checkInitialSession();

    // 2. Escuta alterações em tempo real (login, logout, refresh de token)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
      }
    );

    // 3. Cleanup: Desliga o ouvinte ao desmontar
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Sign out
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.log("Error signing out:", error);
    }
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        signInUser,
        session,
        signOut,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const UserAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("UserAuth deve ser usado dentro de um AuthContextProvider");
  }

  return context;
};