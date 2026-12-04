import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";
import { propatApi } from "../api/propatApi.js";
import { screenWorkspace } from "@shared/domain.js";

const WorkspaceContext = createContext(null);

const INITIAL_INPUT = {
  product: "",
  version: "",
  url: "",
  specifications: "",
  features: [],
  productKind: "concept",
  jurisdiction: "US",
  chronologyEnabled: false,
  cutoffMode: "manual",
  cutoffDate: "",
  grantBeforeLaunch: false,
};

export function WorkspaceProvider({ children }) {
  const [input, setInput] = useState(INITIAL_INPUT);
  const [featuresText, setFeaturesText] = useState("");
  const [filters, setFilters] = useState({
    jurisdiction: "ALL",
    chronologyEnabled: false,
    cutoffMode: "manual",
    cutoffDate: "",
    grantBeforeLaunch: false,
  });
  const [workspace, setWorkspace] = useState(null);
  const [capabilities, setCapabilities] = useState(null);
  const [jobState, setJobState] = useState({
    running: false,
    stage: "",
    error: "",
  });

  const hydrateWorkspace = (ws) => {
    setWorkspace(ws);
    localStorage.setItem("propat_last_workspace", ws.id);
    if (ws.automation?.input) {
      const inp = ws.automation.input;
      setInput(inp);
      setFeaturesText((inp.features || []).join("\n"));
      setFilters({
        jurisdiction: inp.jurisdiction || "ALL",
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
    const lastId = localStorage.getItem("propat_last_workspace");
    if (lastId) {
      propatApi
        .getWorkspace(lastId)
        .then(hydrateWorkspace)
        .catch(() => {});
    }
  }, []);

  const loadDemo = async (kind) => {
    setJobState({ running: false, stage: "", error: "" });
    const data = await propatApi.createAutoDemo(kind);
    if (data.workspace) hydrateWorkspace(data.workspace);
  };

  const runSearch = async () => {
    const payload = {
      ...input,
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
      // Failed rerun does not erase prior result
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
        jobState,
        screened,
        loadDemo,
        runSearch,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  return useContext(WorkspaceContext);
}
