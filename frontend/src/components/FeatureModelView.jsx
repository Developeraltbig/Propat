import React, { useState } from "react";

export default function FeatureModelView({ features = [] }) {
  const [mode, setMode] = useState("cards");

  return (
    <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-bold">Generated Feature Model</h3>
        <button
          onClick={() => setMode(mode === "cards" ? "table" : "cards")}
          className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          Switch to {mode === "cards" ? "Table" : "Cards"}
        </button>
      </div>

      {mode === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {features.map((f) => (
            <div
              key={f.id}
              className="border border-[var(--border-color)] rounded-lg p-4 bg-[var(--bg-page)]"
            >
              <div className="font-semibold text-sm">{f.name}</div>
              <div className="flex flex-wrap gap-1.5 my-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-white border border-[var(--border-color)]">
                  {f.origin}
                </span>
                <span className="px-2 py-0.5 rounded bg-white border border-[var(--border-color)]">
                  {f.basis}
                </span>
                {f.actualLaunchDate && (
                  <span className="px-2 py-0.5 rounded bg-white border border-[var(--border-color)]">
                    Launch: {f.actualLaunchDate}
                  </span>
                )}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {f.description}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)]">
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Feature
                </th>
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Scope
                </th>
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Origin
                </th>
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Basis
                </th>
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Launch Date
                </th>
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Description
                </th>
              </tr>
            </thead>
            <tbody>
              {features.map((f) => (
                <tr key={f.id}>
                  <td className="p-2 border border-[var(--border-color)] font-medium">
                    {f.name}
                  </td>
                  <td className="p-2 border border-[var(--border-color)]">
                    {f.scope}
                  </td>
                  <td className="p-2 border border-[var(--border-color)]">
                    {f.origin}
                  </td>
                  <td className="p-2 border border-[var(--border-color)]">
                    {f.basis}
                  </td>
                  <td className="p-2 border border-[var(--border-color)]">
                    {f.actualLaunchDate || "—"}
                  </td>
                  <td className="p-2 border border-[var(--border-color)]">
                    {f.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
