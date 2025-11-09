import './index.css'
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import PromptConsolePage from "./pages/PromptConsole";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/prompt" element={<PromptConsolePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/prompt" replace />} />
    </Routes>
  );
}

export default App;
