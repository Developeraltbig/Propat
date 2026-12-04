import React from "react";

export default function CandidateList({ items, variant }) {
  if (items.length === 0) {
    return (
      <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 text-sm">
        No candidates in this category for the active scope.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((c) => (
        <div
          key={c.id}
          className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-2"
        >
          <div className="flex justify-between flex-wrap gap-2 items-center">
            <strong className="text-sm">
              {c.patentNumber} — {c.title}
            </strong>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded border border-[var(--border-color)] ${
                variant === "excluded"
                  ? "bg-[var(--status-excl-bg)]"
                  : variant === "unresolved"
                    ? "bg-[var(--status-warn-bg)]"
                    : "bg-[var(--status-ok-bg)]"
              }`}
            >
              {c.screening.outcome.toUpperCase()}
            </span>
          </div>

          <div className="text-xs text-[var(--text-muted)]">
            Product Fit: {c.productScore}/100 | Feature Fit: {c.featureScore}
            /100 | Element Support: {c.screening.supportPercentage}%{" | "}
            Priority: {c.priorityDate || "—"} | Disclosure:{" "}
            {c.relevantDisclosureDate || "—"} | Grant: {c.grantDate || "—"}
          </div>

          <p className="text-sm">{c.assessmentReason}</p>

          {variant === "unresolved" && (
            <ul className="list-disc pl-5 text-xs space-y-1">
              {c.screening.unknowns.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          )}

          {variant === "excluded" && (
            <ul className="list-disc pl-5 text-xs space-y-1 text-[var(--accent-brick)]">
              {c.screening.exclusions.map((ex, i) => (
                <li key={i}>{ex}</li>
              ))}
            </ul>
          )}

          {c.screening.infoFlags?.length > 0 && (
            <div className="text-xs text-[var(--text-muted)]">
              Note: {c.screening.infoFlags.join(" ")}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
