import Exa from "exa-js";
import { env } from "../config/env.js";
import { isValidPublicHttpsUrl } from "../../../shared/search.js";

/**
 * Fetches product specs / launch news using Exa (capped to preserve limited credits)
 * and optionally extracts text from a user-supplied public HTTPS URL.
 */
export async function gatherProductContext(input) {
  const sources = [];
  const today = new Date().toISOString().slice(0, 10);

  // 1. Free direct fetch of user-provided public HTTPS product URL (if any)
  if (input.url && isValidPublicHttpsUrl(input.url)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(input.url, {
        signal: controller.signal,
        headers: { "User-Agent": "ProPat-Fetcher/1.0" },
      });
      clearTimeout(timer);
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("text/html")) {
        const html = await res.text();
        const text = html
          .replace(/<script[\s\S]*?<\/script>/gi, " ")
          .replace(/<style[\s\S]*?<\/style>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 2500);
        if (text.length > 40) {
          sources.push({
            id: "src_product_url",
            url: input.url,
            title: `${input.product || "Submitted Product"} Official Page`,
            excerpt: text,
            locator: "Product URL Body",
            accessDate: today,
            verifiedHtml: true,
          });
        }
      }
    } catch {
      // Non-fatal: continue to Exa if configured
    }
  }

  // 2. Budgeted Exa search ONLY for existing products when EXA_API_KEY is set (max 3 results)
  if (
    input.productKind === "existing" &&
    env.exaApiKey &&
    (input.product || input.specifications)
  ) {
    try {
      const exa = new Exa(env.exaApiKey);
      const queryParts = [
        input.product,
        input.version,
        "technical specifications launch release",
        input.specifications.slice(0, 120),
      ]
        .filter(Boolean)
        .join(" ");

      const result = await exa.search(queryParts, {
        type: "auto",
        numResults: 3,
        contents: {
          highlights: { maxCharacters: 900 },
        },
      });

      (result.results || []).forEach((item, idx) => {
        const excerpt =
          Array.isArray(item.highlights) && item.highlights.length > 0
            ? item.highlights.join(" ... ")
            : item.text || item.title || "";
        if (excerpt.trim().length >= 25) {
          sources.push({
            id: `src_exa_${idx + 1}`,
            url: item.url,
            title: item.title || "Web Source",
            excerpt: excerpt.slice(0, 1500),
            locator: item.publishedDate
              ? `Web Result (Published ${item.publishedDate.slice(0, 10)})`
              : "Web Result",
            accessDate: today,
            verifiedHtml: false,
          });
        }
      });
    } catch (err) {
      console.warn("Exa search skipped/failed:", err.message);
    }
  }

  return sources;
}
