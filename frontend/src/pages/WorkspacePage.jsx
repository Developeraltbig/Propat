import React, { useState, useEffect, useRef } from "react";
import { WORKSPACE_TABS } from "@shared/domain.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useWorkspace } from "../context/WorkspaceContext.jsx";
import { propatApi } from "../api/propatApi.js";
import AuthPanel from "../components/AuthPanel.jsx";
import BriefForm from "../components/BriefForm.jsx";
import FilterBar from "../components/FilterBar.jsx";
import FeatureModelView from "../components/FeatureModelView.jsx";
import ClaimCharts from "../components/ClaimCharts.jsx";
import CandidateList from "../components/CandidateList.jsx";
import SourcesView from "../components/SourcesView.jsx";
import HistoryView from "../components/HistoryView.jsx";
import AdminPromptsPanel from "../components/AdminPromptsPanel.jsx";

const VIEW_GUIDES = {
  shortlist: {
    subtitle: "close granted-claim candidates that passed applied rules",
    detail:
      "Only high-fit granted claim candidates supported by cited evidence and valid dates appear here.",
  },
  features: {
    subtitle: "the architecture searched",
    detail:
      "Generated before patent discovery. Preserves user focus features alongside inferred architectural mechanisms.",
  },
  "claim-charts": {
    subtitle: "claim limitation to product implementation",
    detail:
      "Exact granted claim limitations mapped verbatim to product evidence, findings, and recorded gaps.",
  },
  reverse: {
    subtitle: "product feature to retained patent limitations",
    detail:
      "Inspects which patent claim limitations correspond to each technical feature of your product.",
  },
  "reverse-charts": {
    subtitle: "product feature to retained patent limitations",
    detail:
      "Inspects which patent claim limitations correspond to each technical feature of your product.",
  },
  unresolved: {
    subtitle: "close candidates held for missing facts",
    detail:
      "Technically relevant candidates with missing publication or feature launch evidence stay here rather than failing silently.",
  },
  excluded: {
    subtitle: "close candidates failing date screening rules",
    detail:
      "Candidates that did not precede the selected cutoff boundary or grant-before-cutoff rule.",
  },
  sources: {
    subtitle: "expandable evidence register",
    detail:
      "All retained product pages, declared briefs, and retrieved patent records with locators and access dates.",
  },
};

export default function WorkspacePage() {
  const { user, loading } = useAuth();
  const { workspace, filters, jobState, screened, history, loadDemo } =
    useWorkspace();

  const [activeTab, setActiveTab] = useState("shortlist");
  const [briefOpen, setBriefOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("xlsx");
  const [showAuth, setShowAuth] = useState(false);
  const [demoError, setDemoError] = useState("");
  const resultsRef = useRef(null);

  const openTab = (tabId) => {
    setActiveTab(tabId);
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  useEffect(() => {
    if (workspace?.id) {
      setBriefOpen(false);
      setHistoryOpen(false);
      setActiveTab("features");
    }
  }, [workspace?.id]);

  useEffect(() => {
    if (jobState.running) {
      setBriefOpen(false);
      setHistoryOpen(false);
      setAdminOpen(false);
    }
  }, [jobState.running]);

  const handleGuestDemo = async (kind) => {
    setDemoError("");
    try {
      await loadDemo(kind);
      setShowAuth(false);
    } catch (err) {
      setDemoError(err.message || "Failed to load fictional example.");
    }
  };

  if (loading) {
    return (
      <main className="p-6 text-xs text-[var(--text-muted)]">
        Checking session...
      </main>
    );
  }

  if (!user && (!workspace?.fictional || showAuth)) {
    return (
      <main className="py-6 space-y-5">
        <div className="max-w-md mx-auto bg-white border border-[var(--border-color)] rounded-xl p-4 text-center space-y-2.5">
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            Explore Fictional Example Without Login
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Preview sample features, claim charts, and date screening right
            away, or sign in below to run live investigations.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => handleGuestDemo("concept")}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Fictional Concept Demo
            </button>
            <button
              type="button"
              onClick={() => handleGuestDemo("existing")}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Fictional Product Demo
            </button>
          </div>
          {demoError && <p className="text-xs text-red-600">{demoError}</p>}
        </div>

        <AuthPanel />
      </main>
    );
  }

  const product = workspace?.products?.[0];
  const features = product?.features || [];
  const inputMeta = workspace?.automation?.input;

  const familyCount = new Set(
    screened.shortlist.map((c) => c.patentNumber || c.id),
  ).size;

  const focusSummary =
    inputMeta?.features?.length > 0
      ? inputMeta.features.slice(0, 2).join(" · ")
      : "None — automatic architecture discovery";

  const dateSummary =
    filters?.chronologyEnabled && filters?.cutoffDate
      ? `Before ${filters.cutoffDate}`
      : "No date limit";

  const activeTabMeta = WORKSPACE_TABS.find((t) => t.id === activeTab);
  const activeGuide = VIEW_GUIDES[activeTab] || VIEW_GUIDES.shortlist;

  const handleDownloadView = () => {
    if (!workspace?.id) return;
    const url = propatApi.buildExportUrl(workspace.id, {
      view: activeTab,
      format: exportFormat,
      chronologyEnabled: String(Boolean(filters?.chronologyEnabled)),
      cutoffMode: filters?.cutoffMode || "manual",
      cutoffDate: filters?.cutoffDate || "",
      grantBeforeLaunch: String(Boolean(filters?.grantBeforeLaunch)),
    });
    window.location.href = url;
  };

  return (
    <main className="space-y-4 pb-8">
      {/* Eyebrow + Title + Top-Right Admin Prompts & History Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)]">
            Product modelling &middot; Patent discovery &middot; Product
            assessment
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Product overlap workspace
            <em className="not-italic text-[var(--accent-brick)]">.</em>
          </h1>
          <p className="text-xs text-[var(--text-muted)] max-w-3xl">
            Start with a real product or a concept. ProPat generates its
            technical features, adds your focus areas, then builds claim charts
            against closely related granted patents.
          </p>
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user.role === "admin" && (
              <button
                type="button"
                onClick={() => {
                  setAdminOpen((v) => !v);
                  setHistoryOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                  adminOpen
                    ? "bg-[#232220] text-white border-[#232220]"
                    : "bg-white text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <span>Admin Prompts</span>
                <span className="text-[10px]">{adminOpen ? "▲" : "▼"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setHistoryOpen((v) => !v);
                setAdminOpen(false);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition shadow-2xs ${
                historyOpen
                  ? "bg-[#9a4b26] text-white border-[#9a4b26]"
                  : "bg-[#fdf2eb] text-[#9a4b26] border-[#d99b78] hover:bg-[#fae6d9]"
              }`}
            >
              <svg
                aria-hidden="true"
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15 14" />
              </svg>
              <span>History ({history.length})</span>
              <span className="text-[10px]">{historyOpen ? "▲" : "▼"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Expandable Admin Prompt CRUD Panel */}
      {user?.role === "admin" && adminOpen && (
        <AdminPromptsPanel onClose={() => setAdminOpen(false)} />
      )}

      {/* Expandable Top History Panel */}
      {user && historyOpen && (
        <HistoryView
          onOpened={() => {
            setHistoryOpen(false);
            setActiveTab("shortlist");
          }}
        />
      )}

      {/* Collapsible Investigation Brief Drawer */}
      {user && !jobState.running && (
        <div className="bg-white border border-[var(--border-color)] rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setBriefOpen((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-left text-xs hover:bg-[var(--bg-subtle)] cursor-pointer transition"
          >
            <span className="flex items-center gap-2">
              <span className="text-[10px] text-[var(--text-muted)]">
                {!workspace || briefOpen ? "▼" : "▶"}
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                Investigation brief
              </span>
              <span className="text-[var(--text-muted)] hidden sm:inline">
                {workspace
                  ? "Edit product, focus features and cutoff · rerun search"
                  : "Define the product or concept you want to investigate"}
              </span>
            </span>
            {workspace && (
              <span className="text-[11px] text-[var(--text-muted)] font-medium">
                {briefOpen ? "Collapse" : "Edit"}
              </span>
            )}
          </button>

          {(!workspace || briefOpen) && (
            <div className="border-t border-[var(--border-color)] p-4 bg-[var(--bg-page)] space-y-3">
              <BriefForm />
              {workspace && <FilterBar activeTab={activeTab} />}
            </div>
          )}
        </div>
      )}

      {/* Error Banner */}
      {jobState.error && !jobState.running && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-medium">
          {jobState.error}
        </div>
      )}

      {/* Automated Investigation Progress with Steps + Loader Below */}
      {jobState.running &&
        (() => {
          const stageText = String(jobState.stage || "");
          const currentStep = stageText.includes("Stage 3")
            ? 3
            : stageText.includes("Stage 2")
              ? 2
              : 1;

          const steps = [
            {
              id: 1,
              label: "1. Gathering product context & building feature model",
            },
            { id: 2, label: "2. Searching granted patent claims" },
            {
              id: 3,
              label: "3. Mapping claim limitations to generated features",
            },
          ];

          const progressWidth =
            currentStep === 1 ? "33%" : currentStep === 2 ? "66%" : "90%";

          return (
            <section className="bg-white border border-amber-300 rounded-xl p-5 space-y-4">
              <div>
                <div className="text-[10px] font-semibold tracking-widest uppercase text-amber-800">
                  Automated investigation
                </div>
                <h2 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                  {jobState.stage}
                </h2>
              </div>

              <div className="space-y-1.5 text-xs">
                {steps.map((step) => {
                  const isDone = currentStep > step.id;
                  const isActive = currentStep === step.id;
                  return (
                    <div
                      key={step.id}
                      className={`flex items-center gap-2 ${
                        isDone
                          ? "text-emerald-700 font-medium"
                          : isActive
                            ? "text-[var(--text-primary)] font-semibold"
                            : "text-[var(--text-muted)]"
                      }`}
                    >
                      <span className="w-4 text-center">
                        {isDone ? "✓" : isActive ? "●" : "○"}
                      </span>
                      <span>{step.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-amber-100 space-y-2">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
                  <span
                    aria-hidden="true"
                    className="inline-block w-4 h-4 rounded-full border-2 border-amber-200 border-t-[var(--accent-brick)] animate-spin shrink-0"
                  />
                  <span>
                    Processing Step {currentStep} of 3&hellip; please wait while
                    results load.
                  </span>
                </div>

                <div className="h-1.5 w-full bg-amber-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-brick)] transition-all duration-500 rounded-full"
                    style={{ width: progressWidth }}
                  />
                </div>
              </div>
            </section>
          );
        })()}

      {/* Empty State: 2-Column Desk Cards */}
      {!workspace && !jobState.running && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-1.5">
            <div className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)]">
              Precision over volume
            </div>
            <h2 className="text-base font-bold">
              Only a close-match shortlist
            </h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Granted claim candidates are checked against product fit and
              feature evidence with actual claim text. Screening scores are not
              infringement probabilities.
            </p>
          </section>

          <section className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-1.5">
            <div className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)]">
              Automatic, with evidence
            </div>
            <h2 className="text-base font-bold">
              From product brief to claim chart
            </h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              The engine identifies scoped features, retrieves granted claims,
              checks optional chronology, and retains element-level support and
              counterevidence.
            </p>
          </section>
        </div>
      )}

      {/* Loaded Workspace Results */}
      {workspace && !jobState.running && (
        <>
          {workspace.fictional && (
            <div className="bg-[#fdf2eb] border border-[#efd7c6] rounded-lg px-4 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold tracking-wide text-[#9a4b26] uppercase">
                  Fictional Automated Demo
                </span>
                <span className="text-[var(--text-muted)]">
                  Product, patents, proximity scores and evidence are invented.
                  No live search was performed.
                </span>
              </div>
              {!user && (
                <button
                  type="button"
                  onClick={() => setShowAuth(true)}
                  className="underline font-semibold text-[#9a4b26] cursor-pointer"
                >
                  Sign in for live search &rarr;
                </button>
              )}
            </div>
          )}

          {/* Dark Summary Hero Banner */}
          <section className="bg-[#232220] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-semibold tracking-widest uppercase text-stone-400">
                Focused search results
              </div>
              <h2 className="text-lg sm:text-xl font-bold leading-snug">
                {screened.shortlist.length} close granted-claim candidate
                {screened.shortlist.length === 1 ? "" : "s"} for{" "}
                {product?.name || workspace.label}
              </h2>
              <p className="text-xs text-stone-300">
                User focus: {focusSummary}. {screened.omitted.length} weak or
                unverifiable candidates omitted. {screened.unresolved.length}{" "}
                close candidates held for missing facts;{" "}
                {screened.excluded.length} fail chronology.
              </p>
            </div>

            <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0">
              <span className="px-2.5 py-0.5 rounded bg-stone-700 text-[11px] text-stone-200">
                {product?.kind === "existing"
                  ? "Product assessment"
                  : "Concept assessment"}
              </span>
              <span className="text-[11px] text-stone-300">{dateSummary}</span>
              {user && (
                <button
                  type="button"
                  onClick={() => setBriefOpen(true)}
                  className="px-3 py-1 rounded-md bg-white text-[#232220] text-xs font-semibold hover:bg-stone-100 cursor-pointer"
                >
                  Edit scope ↗
                </button>
              )}
            </div>
          </section>

          {/* 5 KPI Cards (All Clickable) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              {
                tab: "shortlist",
                count: screened.shortlist.length,
                label: "Shortlisted patents",
              },
              {
                tab: "claim-charts",
                count: familyCount,
                label: "Patent families",
              },
              {
                tab: "features",
                count: features.length,
                label: "Generated + focus features",
              },
              {
                tab: "omitted",
                count: screened.omitted.length,
                label: "Withheld weak matches",
              },
              {
                tab: "unresolved",
                count: screened.unresolved.length,
                label: "Unresolved close matches",
              },
            ].map((card) => {
              const isSelected = activeTab === card.tab;
              return (
                <button
                  key={card.tab}
                  type="button"
                  onClick={() => openTab(card.tab)}
                  className={`text-left bg-white rounded-xl p-3.5 border cursor-pointer hover:border-stone-400 transition ${
                    isSelected
                      ? "border-[var(--accent-brick)] ring-1 ring-[var(--accent-brick)]/20"
                      : "border-[var(--border-color)]"
                  }`}
                >
                  <div className="text-xl font-bold text-[var(--text-primary)]">
                    {card.count}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {card.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Toolbar: 7 Pill Tabs (Left) + Export Controls (Right) */}
          <div className="bg-white border border-[var(--border-color)] rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Result views"
              className="flex flex-wrap items-center gap-1"
            >
              {WORKSPACE_TABS.map((t) => {
                const isActive = activeTab === t.id;
                const countSuffix =
                  t.id === "shortlist"
                    ? ` (${screened.shortlist.length})`
                    : t.id === "unresolved"
                      ? ` (${screened.unresolved.length})`
                      : t.id === "excluded"
                        ? ` (${screened.excluded.length})`
                        : "";

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                      isActive
                        ? "bg-[#232220] text-white font-semibold"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {t.label}
                    {countSuffix}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 text-xs">
              <select
                aria-label="Export format"
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-white text-xs"
              >
                <option value="xlsx">Excel (.xlsx)</option>
                <option value="pdf">PDF (.pdf)</option>
                <option value="doc">Word (.doc)</option>
              </select>
              <button
                type="button"
                onClick={handleDownloadView}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] font-semibold cursor-pointer"
              >
                Download this view
              </button>
            </div>
          </div>

          {/* View Guide Strip */}
          <div className="bg-white border border-[var(--border-color)] rounded-xl px-4 py-2 text-xs">
            <button
              type="button"
              onClick={() => setGuideOpen((v) => !v)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-[var(--text-muted)]">
                <span className="mr-1.5 text-[10px]">
                  {guideOpen ? "▼" : "▶"}
                </span>
                <strong className="text-[var(--text-primary)]">
                  {activeTabMeta?.label || "Workspace view"}
                </strong>{" "}
                &middot; {activeGuide.subtitle}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">
                Purpose, logic &amp; example
              </span>
            </button>
            {guideOpen && (
              <p className="mt-2 pt-2 border-t border-[var(--border-color)] text-[var(--text-muted)]">
                {activeGuide.detail}
              </p>
            )}
          </div>

          {/* Active Tab Content */}
          <div ref={resultsRef} className="scroll-mt-4 space-y-3">
            {activeTab === "shortlist" && (
              <CandidateList
                items={screened.shortlist}
                variant="shortlist"
                onInspect={() => openTab("claim-charts")}
              />
            )}
            {activeTab === "features" && (
              <FeatureModelView
                features={features}
                product={product}
                onViewClaimCharts={() => openTab("claim-charts")}
              />
            )}
            {activeTab === "claim-charts" && (
              <ClaimCharts
                workspace={workspace}
                shortlist={screened.shortlist}
                initialMode="claim"
              />
            )}
            {activeTab === "reverse-charts" && (
              <ClaimCharts
                workspace={workspace}
                shortlist={screened.shortlist}
                initialMode="reverse"
              />
            )}
            {activeTab === "unresolved" && (
              <CandidateList items={screened.unresolved} variant="unresolved" />
            )}
            {activeTab === "excluded" && (
              <CandidateList items={screened.excluded} variant="excluded" />
            )}
            {activeTab === "omitted" && (
              <div className="space-y-2">
                <div className="text-xs text-[var(--text-muted)]">
                  Withheld weak matches (did not pass the close-match gate):{" "}
                  <strong>{screened.omitted.length}</strong>
                </div>
                <CandidateList items={screened.omitted} variant="excluded" />
              </div>
            )}
            {activeTab === "sources" && (
              <SourcesView sources={workspace.sources || []} />
            )}
          </div>

          {/* Footer Disclaimer */}
          <div className="bg-white border border-[var(--border-color)] rounded-xl px-4 py-3 text-[11px] text-[var(--text-muted)] leading-relaxed">
            Results identify potential technical overlap, not proven
            infringement. Optional chronology is a screening rule. Concept
            mappings assess a proposed architecture, not an observed
            implementation. Current status, missing limitations and
            counterevidence remain visible. No human intervention is required by
            this workflow.
          </div>

          <footer className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1">
            <span>
              ProPat &middot; Product modelling, patent discovery and
              assessment.
            </span>
            <a href="/" className="underline hover:text-[var(--text-primary)]">
              About ProPat ↗
            </a>
          </footer>
        </>
      )}
    </main>
  );
}
