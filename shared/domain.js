export const WORKSPACE_TABS = [
  { id: "shortlist", label: "Shortlist" },
  { id: "features", label: "Generated feature model" },
  { id: "claim-charts", label: "Claim charts" },
  { id: "reverse-charts", label: "Reverse charts" },
  { id: "unresolved", label: "Unresolved" },
  { id: "excluded", label: "Screening exclusions" },
  { id: "sources", label: "Sources" },
  
];

export function normalizeText(str = "") {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isIsoDate(val) {
  return typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

export function strictlyPrecedes(earlierDate, boundaryDate) {
  if (!isIsoDate(earlierDate) || !isIsoDate(boundaryDate)) return null;
  return earlierDate.trim() < boundaryDate.trim();
}

export function evaluateCloseMatchGate(candidate, workspace) {
  const reasons = [];
  const sourcesById = new Map((workspace.sources || []).map((s) => [s.id, s]));

  if (candidate.grantStatus !== "granted") {
    reasons.push("Candidate is not a granted patent.");
  }
  if (
    !Number.isFinite(candidate.productScore) ||
    candidate.productScore < 65 ||
    candidate.productScore > 100
  ) {
    reasons.push("Product score must be finite and between 65 and 100.");
  }
  if (
    !Number.isFinite(candidate.featureScore) ||
    candidate.featureScore < 65 ||
    candidate.featureScore > 100
  ) {
    reasons.push("Feature score must be finite and between 65 and 100.");
  }
  if (
    !candidate.assessmentReason ||
    String(candidate.assessmentReason).trim().length < 10
  ) {
    reasons.push("Missing assessment reason.");
  }

  const elements = Array.isArray(candidate.elements) ? candidate.elements : [];
  if (elements.length === 0) reasons.push("No mapped claim limitations.");

  const normalizedClaim = normalizeText(candidate.claimText || "");
  let hasValidQuotes = false;
  let supportedCount = 0;
  let contradictedCount = 0;

  for (const el of elements) {
    if (el.finding === "contradicted") contradictedCount += 1;
    const src = sourcesById.get(el.sourceId);
    const hasCitation = Boolean(src && el.locator && String(el.locator).trim());
    const countsAsSupported =
      el.finding === "supported" || el.finding === "inferred";

    if (hasCitation && countsAsSupported) supportedCount += 1;

    const pQuote = normalizeText(el.quote || "");
    const cText = normalizeText(el.text || "");
    const srcExcerpt = normalizeText(src?.excerpt || "");

    if (
      pQuote.length >= 20 &&
      cText.length >= 20 &&
      srcExcerpt.includes(pQuote) &&
      normalizedClaim.includes(cText)
    ) {
      hasValidQuotes = true;
    }
  }

  if (elements.length > 0 && contradictedCount > elements.length / 2) {
    reasons.push("Majority of mapped claim limitations are contradicted.");
  }
  if (!hasValidQuotes) {
    reasons.push(
      "Product and claim quotes (>= 20 chars) must match source excerpt and selected claim text.",
    );
  }

  const supportRatio =
    elements.length > 0 ? supportedCount / elements.length : 0;
  if (supportRatio < 0.4) {
    reasons.push(
      "Fewer than 40% of mapped elements have cited supported or inferred findings.",
    );
  }

  return {
    passed: reasons.length === 0,
    reasons,
    supportPercentage: Math.round(supportRatio * 100),
  };
}

export function screenCandidate(candidate, workspace, filters = {}) {
  const exclusions = [];
  const unknowns = [];
  const infoFlags = [];

  const gate = evaluateCloseMatchGate(candidate, workspace);
  if (!gate.passed) {
    return {
      outcome: "omitted",
      exclusions: gate.reasons,
      unknowns: [],
      infoFlags: [],
      supportPercentage: gate.supportPercentage,
    };
  }

  if (!candidate.claimText || !candidate.grantDate || !candidate.patentNumber) {
    unknowns.push(
      "Missing required grant date, patent number, or exact claim text.",
    );
  }
  if (candidate.dateConsistencyIssue) {
    unknowns.push(
      `Inconsistent patent dates: ${candidate.dateConsistencyIssue}`,
    );
  }

  const product = (workspace.products || []).find(
    (p) => p.id === candidate.productId,
  );
  const feature = product?.features?.find((f) => f.id === candidate.featureId);

  if (filters.chronologyEnabled) {
    const mode = filters.cutoffMode === "feature" ? "feature" : "manual";
    const boundary =
      mode === "manual" ? filters.cutoffDate : feature?.actualLaunchDate;

    if (!isIsoDate(boundary)) {
      unknowns.push(
        mode === "feature"
          ? "Feature chronology enabled, but actual feature launch date is missing."
          : "Manual cutoff date missing.",
      );
    } else {
      if (!isIsoDate(candidate.priorityDate)) {
        unknowns.push("Missing verified priority date.");
      } else if (!strictlyPrecedes(candidate.priorityDate, boundary)) {
        exclusions.push(
          `Priority date (${candidate.priorityDate}) does not strictly precede boundary (${boundary}).`,
        );
      }

      if (
        !candidate.relevantDisclosureVerified ||
        !isIsoDate(candidate.relevantDisclosureDate)
      ) {
        unknowns.push(
          "Relevant disclosure identity or date unverified (generic family date cannot substitute).",
        );
      } else if (
        !strictlyPrecedes(candidate.relevantDisclosureDate, boundary)
      ) {
        exclusions.push(
          `Relevant disclosure (${candidate.relevantDisclosureDate}) does not strictly precede boundary (${boundary}).`,
        );
      }

      if (filters.grantBeforeLaunch) {
        if (!isIsoDate(candidate.grantDate)) {
          unknowns.push("Missing grant date for grant-before-cutoff check.");
        } else if (!strictlyPrecedes(candidate.grantDate, boundary)) {
          exclusions.push(
            `Grant date (${candidate.grantDate}) does not strictly precede boundary (${boundary}).`,
          );
        }
      }
    }
  }

  if (
    isIsoDate(feature?.actualLaunchDate) &&
    isIsoDate(candidate.grantDate) &&
    candidate.grantDate > feature.actualLaunchDate
  ) {
    infoFlags.push("Grant date is after cited actual feature launch date.");
  }

  let outcome = "shortlist";
  if (exclusions.length > 0) outcome = "excluded";
  else if (unknowns.length > 0) outcome = "unresolved";

  return {
    outcome,
    exclusions,
    unknowns,
    infoFlags,
    supportPercentage: gate.supportPercentage,
  };
}

export function screenWorkspace(workspace, filters) {
  const shortlist = [];
  const unresolved = [];
  const excluded = [];
  const omitted = [];

  for (const candidate of workspace?.candidates || []) {
    const screening = screenCandidate(candidate, workspace, filters);
    const enriched = { ...candidate, screening };
    if (screening.outcome === "shortlist") shortlist.push(enriched);
    else if (screening.outcome === "unresolved") unresolved.push(enriched);
    else if (screening.outcome === "excluded") excluded.push(enriched);
    else omitted.push(enriched);
  }
  return { shortlist, unresolved, excluded, omitted };
}
