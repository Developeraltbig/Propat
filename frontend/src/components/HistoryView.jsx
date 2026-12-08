import React from "react";
import { useWorkspace } from "../context/WorkspaceContext.jsx";

export default function HistoryView({ onOpened }) {
  const {
    history,
    historyLoading,
    workspace,
    openHistoryProject,
    deleteHistoryProject,
  } = useWorkspace();

  const handleOpen = async (id) => {
    await openHistoryProject(id);
    onOpened?.();
  };

  return (
    <section className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Project History
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Your saved product &amp; concept investigations. Click any project
            to reopen its results.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
          {history.length} saved
        </span>
      </div>

      {historyLoading ? (
        <div className="text-xs text-[var(--text-muted)] py-4">
          Loading saved projects...
        </div>
      ) : history.length === 0 ? (
        <div className="text-xs text-[var(--text-muted)] py-4 border border-dashed border-[var(--border-color)] rounded-lg text-center">
          No saved investigations yet. Run your first live search above to save
          it to History.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] rounded-xl overflow-hidden">
          {history.map((item) => {
            const isCurrent = workspace?.id === item.id;
            const dateStr = item.createdAt
              ? new Date(item.createdAt).toLocaleString()
              : "";

            return (
              <div
                key={item.id}
                className={`p-4 flex flex-wrap items-center justify-between gap-3 ${
                  isCurrent
                    ? "bg-[#fdf7f3]"
                    : "bg-white hover:bg-[var(--bg-page)]"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2">
                    <strong className="text-sm text-[var(--text-primary)]">
                      {item.label}
                    </strong>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-[var(--border-color)] bg-[var(--bg-subtle)]">
                      {item.productKind === "existing"
                        ? "Existing Product"
                        : "Conceptual Design"}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#232220] text-white">
                        Open now
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {item.featureCount} features &middot; {item.candidateCount}{" "}
                    retrieved patents &middot; {dateStr}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs">
                  <button
                    type="button"
                    onClick={() => handleOpen(item.id)}
                    className="px-3 py-1.5 rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] font-semibold cursor-pointer"
                  >
                    Open Project &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHistoryProject(item.id)}
                    className="px-2.5 py-1.5 rounded-md border border-[var(--border-color)] text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
