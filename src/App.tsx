import { AppRoutes } from "./routes/AppRoutes";
import PwaInstallPrompt from "./components/pwa/PwaInstallPrompt";
import { AuthContextProvider } from "./contexts/AuthContext";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { AppBackground } from "./components/AppBackGround";

function App() {
  return (
    <>
    <AuthContextProvider>
          <AppBackground />
      <UpdatePrompt />
      <AppRoutes />
      </AuthContextProvider>
      <PwaInstallPrompt />
    </>
  );
}

export default App;