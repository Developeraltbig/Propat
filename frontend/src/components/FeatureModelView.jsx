import React, { useState } from "react";

function basisClass(basis) {
  if (basis === "inferred") {
    return "bg-[#fdf3e3] border-[#ebd6b5] text-[#8a5a18]";
  }
  if (basis === "declared") {
    return "bg-[#eef4ee] border-[#d2e2d2] text-[#2f5e34]";
  }
  return "bg-[#f4f1ea] border-[var(--border-color)] text-[var(--text-muted)]";
}

export default function FeatureModelView({
  features = [],
  product = null,
  onViewClaimCharts,
}) {
  // Default view is Table format
  const [layout, setLayout] = useState("table");

  const heading = product?.name
    ? `${product.name}${product.version ? ` · ${product.version}` : ""}`
    : "Generated feature model";

  const subheading =
    product?.kind === "concept"
      ? "Proposed product architecture — declared requirements and generated assumptions"
      : "Technical product model — automatically discovered features plus user focus";

  return (
    <section className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-4">
      {/* Header Row: Title (Left) + Cards/Table Switch & View Claim Charts (Right) */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {heading}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">{subheading}</p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Feature presentation"
            className="inline-flex rounded-lg bg-[#efece5] border border-[var(--border-color)] p-0.5 text-xs"
          >
            <button
              type="button"
              aria-pressed={layout === "cards"}
              onClick={() => setLayout("cards")}
              className={`px-3 py-1 rounded-md cursor-pointer transition ${
                layout === "cards"
                  ? "bg-white text-[var(--text-primary)] font-semibold shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              aria-pressed={layout === "table"}
              onClick={() => setLayout("table")}
              className={`px-3 py-1 rounded-md cursor-pointer transition ${
                layout === "table"
                  ? "bg-white text-[var(--text-primary)] font-semibold shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Table
            </button>
          </div>

          {onViewClaimCharts && (
            <button
              type="button"
              onClick={onViewClaimCharts}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer transition"
            >
              View claim charts &rarr;
            </button>
          )}
        </div>
      </div>

      {features.length === 0 ? (
        <div className="text-xs text-[var(--text-muted)] py-4">
          No features available for this product.
        </div>
      ) : layout === "table" ? (
        /* Default Table View */
        <div className="overflow-x-auto border border-[var(--border-color)] rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg-page)] border-b border-[var(--border-color)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-2.5 px-3 font-semibold">Feature</th>
                <th className="py-2.5 px-3 font-semibold">
                  Mechanism &amp; description
                </th>
                <th className="py-2.5 px-3 font-semibold">Provenance</th>
                <th className="py-2.5 px-3 font-semibold">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {features.map((f, i) => (
                <tr key={f.id || i} className="hover:bg-[var(--bg-page)]/60">
                  <td className="py-3 px-3 align-top min-w-[180px]">
                    <div className="text-[10px] font-semibold text-[var(--text-muted)]">
                      F{String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="font-bold text-[var(--text-primary)]">
                      {f.name}
                    </div>
                  </td>
                  <td className="py-3 px-3 align-top text-[var(--text-primary)] leading-relaxed">
                    {f.description}
                  </td>
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[11px] px-2 py-0.5 rounded border border-[var(--border-color)] bg-[var(--bg-subtle)] font-medium">
                        {f.origin || "generated"}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded border font-medium ${basisClass(
                          f.basis || "documented",
                        )}`}
                      >
                        {f.basis || "documented"}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 align-top text-[var(--text-muted)] min-w-[140px]">
                    <div>{f.scope || "Technical mechanism"}</div>
                    {f.actualLaunchDate && (
                      <div className="text-[11px] pt-0.5">
                        Launch: {f.actualLaunchDate}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* 4-Column Cards View matching prototype image */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {features.map((f, i) => (
            <article
              key={f.id || i}
              className="relative bg-white border border-[var(--border-color)] rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              {/* Small top-left accent line matching screenshot */}
              <span
                aria-hidden="true"
                className={`absolute top-0 left-4 w-7 h-0.5 rounded-full ${
                  f.origin === "user"
                    ? "bg-[var(--accent-brick)]"
                    : "bg-stone-500"
                }`}
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    F{String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded border font-medium ${basisClass(
                      f.basis || "documented",
                    )}`}
                  >
                    {f.basis || "documented"}
                  </span>
                </div>

                <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {f.scope || "Technical mechanism"}
                </div>

                <h4 className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                  {f.name}
                </h4>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {f.description}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[var(--border-color)] flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded border border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-medium">
                  {f.origin || "generated"}
                </span>
                {f.actualLaunchDate && (
                  <span className="text-[var(--text-muted)]">
                    Launch: {f.actualLaunchDate}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
