import React from "react";
import { useWorkspace } from "../context/WorkspaceContext.jsx";
import { propatApi } from "../api/propatApi.js";

export default function FilterBar({ activeTab }) {
  const { workspace, filters, setFilters } = useWorkspace();
  if (!workspace) return null;

  const exportParams = {
    view: activeTab,
    chronologyEnabled: String(filters.chronologyEnabled),
    cutoffMode: filters.cutoffMode,
    cutoffDate: filters.cutoffDate,
    grantBeforeLaunch: String(filters.grantBeforeLaunch),
  };

  return (
    <div className="bg-white border border-[var(--border-color)] rounded-xl p-4 mb-4 flex flex-wrap justify-between items-center gap-3">
      {/* <div className="flex items-center flex-wrap gap-2">
        <strong className="text-sm">{workspace.label}</strong>
        {workspace.fictional && (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--status-warn-bg)] border border-amber-300">
            Fictional Example — Not Live Research
          </span>
        )}
      </div> */}

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.chronologyEnabled}
            onChange={(e) =>
              setFilters({ ...filters, chronologyEnabled: e.target.checked })
            }
          />
          Date screening
        </label>

        {filters.chronologyEnabled && (
          <>
            <select
              className="px-2.5 py-1.5 border border-[var(--border-color)] rounded-md bg-white"
              value={filters.cutoffMode}
              onChange={(e) =>
                setFilters({ ...filters, cutoffMode: e.target.value })
              }
            >
              <option value="manual">Entered cutoff</option>
              <option value="feature">Feature chronology</option>
            </select>

            {filters.cutoffMode === "manual" && (
              <input
                type="date"
                className="px-2.5 py-1.5 border border-[var(--border-color)] rounded-md bg-white"
                value={filters.cutoffDate}
                onChange={(e) =>
                  setFilters({ ...filters, cutoffDate: e.target.value })
                }
              />
            )}

            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.grantBeforeLaunch}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    grantBeforeLaunch: e.target.checked,
                  })
                }
              />
              Grant before cutoff
            </label>
          </>
        )}

        <a
          href={propatApi.buildExportUrl(workspace.id, {
            ...exportParams,
            format: "xlsx",
          })}
          className="px-3 py-1.5 rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] font-medium"
        >
          Export Excel
        </a>
        <a
          href={propatApi.buildExportUrl(workspace.id, {
            ...exportParams,
            format: "pdf",
          })}
          className="px-3 py-1.5 rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] font-medium"
        >
          Export PDF
        </a>
      </div>
    </div>
  );
}
