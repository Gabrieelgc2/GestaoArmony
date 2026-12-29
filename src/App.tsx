import { AppRoutes } from "./routes/AppRoutes";
import PwaInstallPrompt from "./components/pwa/PwaInstallPrompt";
import { AuthContextProvider } from "./contexts/AuthContext";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { AppBackground } from "./components/AppBackGround";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const queryClient = new QueryClient()

function App() {
  return (
    <>
      <AuthContextProvider>
        <AppBackground />
        <UpdatePrompt />
        <QueryClientProvider client={queryClient}>
        <AppRoutes />
        </QueryClientProvider>
      </AuthContextProvider>
      <PwaInstallPrompt />
    </>
  );
}

export default App;