import React, { useState } from "react";

function under250(raw = "") {
  const clean = String(raw).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length < 250) return clean;
  const sliced = clean.slice(0, 245);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > 160 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut}...`; // strictly < 250 chars
}

export default function CandidateList({ items, variant, onInspect }) {
  // Per-card open tab: undefined defaults to "desc" (Patent Description open by default)
  const [openMap, setOpenMap] = useState({});
  const [showFullMap, setShowFullMap] = useState({});

  const getCardTab = (id) => (openMap[id] === undefined ? "desc" : openMap[id]);

  const toggleTab = (id, tab) => {
    setShowFullMap((prev) => ({ ...prev, [id]: false }));
    setOpenMap((prev) => {
      const current = prev[id] === undefined ? "desc" : prev[id];
      return { ...prev, [id]: current === tab ? null : tab };
    });
  };

  const toggleFull = (id) => {
    setShowFullMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (items.length === 0) {
    return (
      <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 text-sm">
        No candidates in this category for the active scope.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((c) => {
        const activeCardTab = getCardTab(c.id);
        const isDescOpen = activeCardTab === "desc";
        const isClaimOpen = activeCardTab === "claim";
        const showFull = Boolean(showFullMap[c.id]);

        const rawDesc = String(c.abstract || c.assessmentReason || "").trim();
        const shortDesc = under250(rawDesc);

        const rawClaim = String(c.claimSummary || c.claimText || "")
          .replace(/^\d+\.\s*/, "")
          .trim();
        const shortClaim = under250(rawClaim);

        const proximityScore = Math.min(
          Number(c.productScore || 0),
          Number(c.featureScore || 0),
        );

        return (
          <article
            key={c.id}
            className="bg-white border border-[var(--border-color)] rounded-xl p-5 flex flex-col justify-between gap-3.5"
          >
            <div className="space-y-3">
              {/* Top Row: Status Pill + AI Proximity */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border border-[var(--border-color)] ${
                    variant === "excluded"
                      ? "bg-[var(--status-excl-bg)]"
                      : variant === "unresolved"
                        ? "bg-[var(--status-warn-bg)]"
                        : "bg-[#f3efe7]"
                  }`}
                >
                  Granted &middot; {c.screening.outcome.toUpperCase()}
                </span>

                <span className="text-[11px] text-[var(--text-muted)]">
                  AI technical proximity &middot; {proximityScore}/100
                </span>
              </div>

              {/* Title + Patent Number / Claim / Support Meta */}
              <div className="space-y-1">
                <h3 className="text-base font-bold leading-snug text-[var(--text-primary)]">
                  {c.title}
                </h3>
                <div className="text-xs text-[var(--text-muted)]">
                  {c.patentNumber} &middot; claim {c.claimNumber || "1"}{" "}
                  &middot; Support {c.screening.supportPercentage}%
                </div>
              </div>

              {/* Brick-Red Left-Bordered Assessment Summary */}
              <p className="border-l-2 border-[var(--accent-brick)] pl-3 text-xs text-[var(--text-primary)] leading-relaxed">
                {c.assessmentReason}
              </p>

              {/* Soft 2x2 Date & Score Grid */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 bg-[#f4f1ea] rounded-lg p-3 text-xs">
                <div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Priority
                  </div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {c.priorityDate || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Relevant publication
                  </div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {c.relevantDisclosureDate || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Fit (Prod / Feat)
                  </div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {c.productScore}/100 &middot; {c.featureScore}/100
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    Grant
                  </div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {c.grantDate || "—"}
                  </div>
                </div>
              </div>

              {/* Unresolved / Excluded / Info Notes */}
              {variant === "unresolved" && c.screening.unknowns?.length > 0 && (
                <ul className="list-disc pl-4 text-[11px] text-[var(--text-muted)] space-y-0.5">
                  {c.screening.unknowns.map((u, i) => (
                    <li key={i}>{u}</li>
                  ))}
                </ul>
              )}

              {variant === "excluded" && c.screening.exclusions?.length > 0 && (
                <ul className="list-disc pl-4 text-[11px] text-[var(--accent-brick)] space-y-0.5">
                  {c.screening.exclusions.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              )}

              {c.screening.infoFlags?.length > 0 && (
                <div className="text-[11px] text-[var(--text-muted)]">
                  {c.screening.infoFlags.join(" ")}
                </div>
              )}

              {/* Clickable Pills: Patent Description & Summary of Claims */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => toggleTab(c.id, "desc")}
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border cursor-pointer transition ${
                    isDescOpen
                      ? "bg-[#232220] text-white border-[#232220]"
                      : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-stone-200"
                  }`}
                >
                  Patent Description
                </button>

                <button
                  type="button"
                  onClick={() => toggleTab(c.id, "claim")}
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border cursor-pointer transition ${
                    isClaimOpen
                      ? "bg-[#232220] text-white border-[#232220]"
                      : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-stone-200"
                  }`}
                >
                  Summary of Claims
                </button>
              </div>

              {/* Expanded < 250 chars Summary Box */}
              {isDescOpen && (
                <div className="p-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] text-xs space-y-1.5">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Patent Description
                  </div>
                  <p className="text-[var(--text-primary)] leading-relaxed">
                    {showFull
                      ? rawDesc
                      : shortDesc || "No patent description available."}
                  </p>
                  {rawDesc.length >= 250 && (
                    <button
                      type="button"
                      onClick={() => toggleFull(c.id)}
                      className="text-[11px] font-semibold text-[var(--accent-brick)] hover:underline cursor-pointer"
                    >
                      {showFull
                        ? "Show summary (< 250 chars)"
                        : "Read full description"}
                    </button>
                  )}
                </div>
              )}

              {isClaimOpen && (
                <div className="p-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] text-xs space-y-1.5">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Summary of Claims (Claim {c.claimNumber || "1"})
                  </div>
                  <p className="text-[var(--text-primary)] leading-relaxed">
                    {showFull
                      ? c.claimText || rawClaim
                      : shortClaim || "No claim summary available."}
                  </p>
                  {rawClaim.length >= 250 && (
                    <button
                      type="button"
                      onClick={() => toggleFull(c.id)}
                      className="text-[11px] font-semibold text-[var(--accent-brick)] hover:underline cursor-pointer"
                    >
                      {showFull
                        ? "Show summary (< 250 chars)"
                        : "Read full claim"}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Action Link */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  onInspect ? onInspect(c) : toggleTab(c.id, "claim")
                }
                className="text-xs font-semibold text-[var(--accent-brick)] hover:underline cursor-pointer"
              >
                Inspect automated claim mapping &rarr;
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
