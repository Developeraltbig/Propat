import { getJson } from "serpapi";
import { env } from "../config/env.js";
import { getPromptText } from "../models/Prompt.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withFastRetry(fn, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt < retries) {
        await sleep(350);
        continue;
      }
      throw err;
    }
  }
}

/**
 * Fetches ALL granted patents (num: 100 per query, no cap) in fast parallel batches.
 */
export async function searchGrantedPatents(
  queries,
  jurisdiction = "US",
  maxDetails = Infinity,
) {
  if (!env.serpApiKey) {
    throw new Error("SERPAPI_KEY is not configured.");
  }

  const serpSuffix = await getPromptText("serpapi_query_suffix", "");
  const seenPatentIds = new Map();
  const countryParam =
    jurisdiction && jurisdiction !== "ALL" ? jurisdiction : undefined;

  // 1. Run all search queries in parallel (up to 100 results each)
  const searchResults = await Promise.all(
    queries.slice(0, 3).map((q) => {
      const finalQuery = serpSuffix ? `${q} ${serpSuffix}`.trim() : q;
      return withFastRetry(
        () =>
          getJson({
            engine: "google_patents",
            api_key: env.serpApiKey,
            q: finalQuery,
            status: "GRANT",
            num: 100,
            ...(countryParam ? { country: countryParam } : {}),
          }),
        1,
      ).catch(() => ({ organic_results: [] }));
    }),
  );

  for (const searchRes of searchResults) {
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

  // 2. Fetch details in parallel batches of 5 (with instant summary fallback so nothing hangs/drops)
  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const chunk = entries.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      chunk.map(async ([patentId, summary]) => {
        try {
          const detail = await withFastRetry(
            () =>
              getJson({
                engine: "google_patents_details",
                api_key: env.serpApiKey,
                patent_id: patentId,
              }),
            1,
          );

          const claims = Array.isArray(detail.claims) ? detail.claims : [];
          const firstIndependentClaim = claims[0] || summary.snippet || "";
          const grantEvent = Array.isArray(detail.events)
            ? detail.events.find((ev) => /grant/i.test(ev.title || ""))
            : null;

          const pubEvents = Array.isArray(detail.events)
            ? detail.events
                .filter((ev) => /publication/i.test(ev.title || "") && ev.date)
                .map((ev) => ev.date)
                .sort()
            : [];
          const firstDisclosureDate =
            pubEvents[0] ||
            detail.publication_date ||
            summary.publication_date ||
            null;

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
            relevantDisclosureDate: firstDisclosureDate,
            relevantDisclosureVerified: Boolean(firstDisclosureDate),
            grantDate,
            abstract: detail.abstract || summary.snippet || "",
            claimNumber: "1",
            claimText: firstIndependentClaim,
            url:
              detail.search_metadata?.google_patents_details_url ||
              summary.patent_link ||
              `https://patents.google.com/${patentId}`,
          };
        } catch {
          return {
            patentId,
            patentNumber: summary.publication_number || patentId,
            title: summary.title || "Untitled Patent",
            jurisdiction: countryParam || "US",
            grantStatus: "granted",
            priorityDate: summary.priority_date || null,
            relevantDisclosureDate: summary.publication_date || null,
            relevantDisclosureVerified: Boolean(summary.publication_date),
            grantDate: summary.grant_date || summary.publication_date || null,
            abstract: summary.snippet || "",
            claimNumber: "1",
            claimText: summary.snippet || "",
            url:
              summary.patent_link ||
              `https://patents.google.com/${String(patentId).replace(/[^A-Za-z0-9]/g, "")}`,
          };
        }
      }),
    );

    for (const item of results) {
      if (item) detailedPatents.push(item);
    }
  }

  return detailedPatents;
}
