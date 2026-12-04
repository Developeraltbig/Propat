import { getJson } from "serpapi";
import { env } from "../config/env.js";

/**
 * Searches Google Patents via SerpApi (granted patents only) and fetches
 * full patent details for all unique candidates found (no 7-8 cap).
 */
export async function searchGrantedPatents(
  queries,
  jurisdiction = "US",
  maxDetails = Infinity,
) {
  if (!env.serpApiKey) {
    throw new Error("SERPAPI_KEY is not configured.");
  }

  const seenPatentIds = new Map();
  const countryParam =
    jurisdiction && jurisdiction !== "ALL" ? jurisdiction : undefined;

  for (const q of queries) {
    const searchRes = await getJson({
      engine: "google_patents",
      api_key: env.serpApiKey,
      q,
      status: "GRANT",
      num: 20, // SerpApi google_patents supports 10..100
      ...(countryParam ? { country: countryParam } : {}),
    });

    for (const item of searchRes.organic_results || []) {
      if (item.patent_id && !seenPatentIds.has(item.patent_id)) {
        seenPatentIds.set(item.patent_id, item);
      }
    }
  }

  const entries = Number.isFinite(maxDetails)
    ? [...seenPatentIds.entries()].slice(0, maxDetails)
    : [...seenPatentIds.entries()];

  const detailedPatents = [];
  const BATCH_SIZE = 5;

  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const chunk = entries.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      chunk.map(async ([patentId, summary]) => {
        try {
          const detail = await getJson({
            engine: "google_patents_details",
            api_key: env.serpApiKey,
            patent_id: patentId,
          });

          const claims = Array.isArray(detail.claims) ? detail.claims : [];
          const firstIndependentClaim = claims[0] || summary.snippet || "";
          const grantEvent = Array.isArray(detail.events)
            ? detail.events.find((ev) => /grant/i.test(ev.title || ""))
            : null;

          const grantDate =
            detail.grant_date ||
            grantEvent?.date ||
            summary.grant_date ||
            detail.publication_date ||
            summary.publication_date ||
            null;

          return {
            patentId,
            patentNumber:
              detail.publication_number ||
              summary.publication_number ||
              patentId,
            title: detail.title || summary.title || "Untitled Patent",
            jurisdiction: countryParam || "US",
            grantStatus: "granted",
            priorityDate: detail.priority_date || summary.priority_date || null,
            relevantDisclosureDate:
              detail.publication_date || summary.publication_date || null,
            relevantDisclosureVerified: Boolean(
              detail.publication_date || summary.publication_date,
            ),
            grantDate,
            abstract: detail.abstract || summary.snippet || "",
            claimNumber: "1",
            claimText: firstIndependentClaim,
            url:
              detail.search_metadata?.google_patents_details_url ||
              summary.patent_link ||
              `https://patents.google.com/${patentId}`,
          };
        } catch (err) {
          console.warn(`SerpApi details failed for ${patentId}:`, err.message);
          return null;
        }
      }),
    );

    for (const item of results) {
      if (item) detailedPatents.push(item);
    }
  }

  return detailedPatents;
}
