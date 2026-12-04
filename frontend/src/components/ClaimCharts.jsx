import React, { useState, useEffect } from "react";

export default function ClaimCharts({
  workspace,
  shortlist,
  initialMode = "claim",
}) {
  const [chartMode, setChartMode] = useState(initialMode);
  useEffect(() => {
    setChartMode(initialMode);
  }, [initialMode]);

  const features = workspace?.products?.[0]?.features || [];
  const sourcesById = new Map((workspace?.sources || []).map((s) => [s.id, s]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          ["claim", "Claim to Product"],
          ["reverse", "Reverse (Feature to Claims)"],
          ["consolidated", "Consolidated Feature Map"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setChartMode(id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              chartMode === id
                ? "pp-btn-primary"
                : "bg-white border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {shortlist.length === 0 && (
        <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 text-sm">
          No shortlisted candidates for current filters. Empty results do not
          prove absence of relevant patents.
        </div>
      )}

      {chartMode === "claim" &&
        shortlist.map((cand) => (
          <div
            key={cand.id}
            className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-3"
          >
            <div>
              <h4 className="font-bold text-sm">
                {cand.patentNumber} — {cand.title} (Claim {cand.claimNumber})
              </h4>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {cand.claimText}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-subtle)]">
                    <th className="text-left p-2 border border-[var(--border-color)]">
                      Claim Limitation
                    </th>
                    <th className="text-left p-2 border border-[var(--border-color)]">
                      Mapped Implementation
                    </th>
                    <th className="text-left p-2 border border-[var(--border-color)]">
                      Finding &amp; Basis
                    </th>
                    <th className="text-left p-2 border border-[var(--border-color)]">
                      Cited Evidence / Gaps
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(cand.elements || []).map((el) => {
                    const src = sourcesById.get(el.sourceId);
                    return (
                      <tr key={el.id}>
                        <td className="p-2 border border-[var(--border-color)]">
                          {el.text}
                        </td>
                        <td className="p-2 border border-[var(--border-color)]">
                          {el.implementation}
                        </td>
                        <td className="p-2 border border-[var(--border-color)] space-x-1">
                          <span
                            className={`px-2 py-0.5 rounded border border-[var(--border-color)] ${el.finding === "supported" ? "bg-[var(--status-ok-bg)]" : "bg-[var(--bg-subtle)]"}`}
                          >
                            {el.finding}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                            {el.basis}
                          </span>
                        </td>
                        <td className="p-2 border border-[var(--border-color)]">
                          {src ? (
                            <>
                              <strong>{src.title}</strong> ({el.locator}): “
                              {el.quote}”
                            </>
                          ) : (
                            <em>No cited source — {el.rationale}</em>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {chartMode === "reverse" &&
        features.map((feat) => {
          const mapped = [];
          for (const cand of shortlist) {
            for (const el of cand.elements || []) {
              if (el.featureId === feat.id) mapped.push({ cand, el });
            }
          }
          return (
            <div
              key={feat.id}
              className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-bold text-sm">{feat.name}</h4>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                  {feat.origin}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                  {feat.basis}
                </span>
              </div>
              {mapped.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Unmapped feature in current shortlist.
                </p>
              ) : (
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[var(--bg-subtle)]">
                      <th className="text-left p-2 border border-[var(--border-color)]">
                        Patent &amp; Claim
                      </th>
                      <th className="text-left p-2 border border-[var(--border-color)]">
                        Limitation
                      </th>
                      <th className="text-left p-2 border border-[var(--border-color)]">
                        Finding
                      </th>
                      <th className="text-left p-2 border border-[var(--border-color)]">
                        Rationale
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mapped.map(({ cand, el }) => (
                      <tr key={`${cand.id}-${el.id}`}>
                        <td className="p-2 border border-[var(--border-color)]">
                          {cand.patentNumber} (Cl. {cand.claimNumber})
                        </td>
                        <td className="p-2 border border-[var(--border-color)]">
                          {el.text}
                        </td>
                        <td className="p-2 border border-[var(--border-color)]">
                          {el.finding} ({el.basis})
                        </td>
                        <td className="p-2 border border-[var(--border-color)]">
                          {el.rationale}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}

      {chartMode === "consolidated" && shortlist.length > 0 && (
        <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)]">
                <th className="text-left p-2 border border-[var(--border-color)]">
                  Product Feature
                </th>
                {shortlist.map((c) => (
                  <th
                    key={c.id}
                    className="text-left p-2 border border-[var(--border-color)]"
                  >
                    {c.patentNumber} (Cl. {c.claimNumber})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((feat) => (
                <tr key={feat.id}>
                  <td className="p-2 border border-[var(--border-color)]">
                    <strong>{feat.name}</strong>
                    <div className="flex gap-1 mt-1">
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                        {feat.origin}
                      </span>
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                        {feat.basis}
                      </span>
                    </div>
                  </td>
                  {shortlist.map((c) => {
                    const hits = (c.elements || []).filter(
                      (e) => e.featureId === feat.id,
                    );
                    return (
                      <td
                        key={c.id}
                        className="p-2 border border-[var(--border-color)]"
                      >
                        {hits.length === 0 ? (
                          <span className="text-[var(--text-muted)]">
                            Unmapped
                          </span>
                        ) : (
                          hits.map((h) => (
                            <div key={h.id} className="mb-1.5">
                              <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                                {h.finding} / {h.basis}
                              </span>
                              <div className="mt-0.5">{h.rationale}</div>
                            </div>
                          ))
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
