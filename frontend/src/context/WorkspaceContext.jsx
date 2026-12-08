import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { propatApi, getStoredToken } from "../api/propatApi.js";
import { screenWorkspace } from "@shared/domain.js";

const WorkspaceContext = createContext(null);

const INITIAL_INPUT = {
  product: "",
  version: "",
  url: "",
  specifications: "",
  features: [],
  productKind: "concept",
  chronologyEnabled: false,
  cutoffMode: "manual",
  cutoffDate: "",
  grantBeforeLaunch: false,
};

export function WorkspaceProvider({ children }) {
  const [input, setInput] = useState(INITIAL_INPUT);
  const [featuresText, setFeaturesText] = useState("");
  const [filters, setFilters] = useState({
    chronologyEnabled: false,
    cutoffMode: "manual",
    cutoffDate: "",
    grantBeforeLaunch: false,
  });
  const [workspace, setWorkspace] = useState(null);
  const [capabilities, setCapabilities] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [jobState, setJobState] = useState({
    running: false,
    stage: "",
    error: "",
  });

  const refreshHistory = useCallback(async () => {
    if (!getStoredToken()) {
      setHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const data = await propatApi.listWorkspaces();
      setHistory(Array.isArray(data.items) ? data.items : []);
    } catch {
      // Ignore for unauthenticated guests
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const hydrateWorkspace = (ws) => {
    setWorkspace(ws);
    localStorage.setItem("propat_last_workspace", ws.id);
    if (ws.automation?.input) {
      const inp = ws.automation.input;
      setInput({
        ...INITIAL_INPUT,
        ...inp,
      });
      setFeaturesText((inp.features || []).join("\n"));
      setFilters({
        chronologyEnabled: Boolean(inp.chronologyEnabled),
        cutoffMode: inp.cutoffMode || "manual",
        cutoffDate: inp.cutoffDate || "",
        grantBeforeLaunch: Boolean(inp.grantBeforeLaunch),
      });
    }
  };

  useEffect(() => {
    propatApi
      .getCapabilities()
      .then(setCapabilities)
      .catch(() => {});
    refreshHistory();

    const lastId = localStorage.getItem("propat_last_workspace");
    if (lastId) {
      propatApi
        .getWorkspace(lastId)
        .then(hydrateWorkspace)
        .catch(() => {});
    }
  }, [refreshHistory]);

  const loadDemo = async (kind) => {
    setJobState({ running: false, stage: "", error: "" });
    const data = await propatApi.createAutoDemo(kind);
    if (data.workspace) hydrateWorkspace(data.workspace);
  };

  const openHistoryProject = async (id) => {
    setJobState({ running: false, stage: "", error: "" });
    const ws = await propatApi.getWorkspace(id);
    hydrateWorkspace(ws);
  };

  const deleteHistoryProject = async (id) => {
    await propatApi.deleteWorkspace(id);
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (workspace?.id === id) {
      localStorage.removeItem("propat_last_workspace");
      setWorkspace(null);
    }
  };

  const runSearch = async () => {
    const payload = {
      ...input,
      chronologyEnabled: Boolean(filters.chronologyEnabled),
      cutoffMode: filters.cutoffMode || "manual",
      cutoffDate: filters.cutoffDate || "",
      grantBeforeLaunch: Boolean(filters.grantBeforeLaunch),
      features: featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setJobState({
      running: true,
      stage: "Starting investigation...",
      error: "",
    });

    try {
      const { jobId } = await propatApi.startSearch(payload);
      const timer = setInterval(async () => {
        try {
          const status = await propatApi.getJobStatus(jobId);
          if (status.status === "complete") {
            clearInterval(timer);
            const ws = await propatApi.getWorkspace(status.workspaceId);
            hydrateWorkspace(ws);
            refreshHistory();
            setJobState({ running: false, stage: "", error: "" });
          } else if (status.status === "failed") {
            clearInterval(timer);
            setJobState({
              running: false,
              stage: "",
              error: status.error || "Investigation failed.",
            });
          } else {
            setJobState({
              running: true,
              stage: status.stage || "Running...",
              error: "",
            });
          }
        } catch (err) {
          clearInterval(timer);
          setJobState({ running: false, stage: "", error: err.message });
        }
      }, 1800);
    } catch (err) {
      setJobState({ running: false, stage: "", error: err.message });
    }
  };

  const screened = useMemo(
    () =>
      workspace
        ? screenWorkspace(workspace, filters)
        : { shortlist: [], unresolved: [], excluded: [], omitted: [] },
    [workspace, filters],
  );

  return (
    <WorkspaceContext.Provider
      value={{
        input,
        setInput,
        featuresText,
        setFeaturesText,
        filters,
        setFilters,
        workspace,
        capabilities,
        history,
        historyLoading,
        jobState,
        screened,
        loadDemo,
        runSearch,
        refreshHistory,
        openHistoryProject,
        deleteHistoryProject,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  return useContext(WorkspaceContext);
}
