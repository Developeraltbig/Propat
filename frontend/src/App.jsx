import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { WorkspaceProvider } from "./context/WorkspaceContext.jsx";
import Header from "./components/Header.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import WorkspacePage from "./pages/WorkspacePage.jsx";

function isWorkspaceRoute() {
  return (
    window.location.pathname === "/workspace" ||
    window.location.hash === "#workspace"
  );
}

function AppShell() {
  const { user } = useAuth();
  const [inWorkspace, setInWorkspace] = useState(isWorkspaceRoute);

  useEffect(() => {
    const sync = () => setInWorkspace(isWorkspaceRoute());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, "", path);
    setInWorkspace(path === "/workspace");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <WorkspaceProvider key={user?.id || "guest"}>
      <Header onNavigate={navigate} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {inWorkspace ? (
          <WorkspacePage />
        ) : (
          <LandingPage onOpenWorkspace={() => navigate("/workspace")} />
        )}
      </div>
    </WorkspaceProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
