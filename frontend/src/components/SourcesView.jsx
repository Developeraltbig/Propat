import React from "react";

export default function SourcesView({ sources = [] }) {
  if (sources.length === 0) {
    return (
      <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 text-sm">
        No sources recorded for this investigation.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sources.map((s) => (
        <details
          key={s.id}
          className="bg-white border border-[var(--border-color)] rounded-xl p-4"
        >
          <summary className="cursor-pointer text-sm font-medium flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{s.title || "Untitled Source"}</strong> —{" "}
              {s.locator || "General"} ({s.accessDate || "—"})
            </span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded border border-[var(--border-color)] ${
                s.verifiedHtml
                  ? "bg-[var(--status-ok-bg)]"
                  : "bg-[var(--bg-subtle)]"
              }`}
            >
              {s.verifiedHtml ? "Verified HTML" : "Declared / Retrieved"}
            </span>
          </summary>

          <p className="text-xs mt-3 leading-relaxed text-[var(--text-primary)]">
            {s.excerpt || "No excerpt available."}
          </p>

          {s.verificationNote && (
            <div className="text-[11px] text-[var(--text-muted)] mt-1.5">
              Note: {s.verificationNote}
            </div>
          )}

          <div className="text-xs text-[var(--text-muted)] mt-1.5 break-all">
            {s.url}
          </div>
        </details>
      ))}
    </div>
  );
}
