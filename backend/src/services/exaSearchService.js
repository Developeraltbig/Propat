import Exa from "exa-js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import { isValidPublicHttpsUrl } from "../../../shared/search.js";
import { getPromptText } from "../models/Prompt.js";

const DEFAULT_EXA_KEYWORDS =
  "technical specifications features sensors architecture";

const DEFAULT_PRODUCT_LOOKUP_PROMPT =
  'Summarize the verified technical specifications, sensors, hardware components, connectivity, and mechanisms of the existing product "{{product}}" ({{url}}). Write a factual 120-200 word technical summary paragraph.';

/**
 * Fetches product specs / launch news from public URL, Exa,
 * or Gemini Google Search fallback for existing products.
 */
export async function gatherProductContext(input) {
  const sources = [];
  const today = new Date().toISOString().slice(0, 10);

  // 1. Direct fetch of user-provided public HTTPS product URL (if any)
  if (input.url && isValidPublicHttpsUrl(input.url)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(input.url, {
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ProPat/1.0)" },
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
          .slice(0, 3000);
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
      // Non-fatal: continue to Exa / fallback
    }
  }

  // 2. Budgeted Exa search for existing products when EXA_API_KEY is set
  if (
    input.productKind === "existing" &&
    env.exaApiKey &&
    (input.product || input.url || input.specifications)
  ) {
    try {
      const exa = new Exa(env.exaApiKey);
      const extraKeywords = await getPromptText(
        "exa_search_keywords",
        DEFAULT_EXA_KEYWORDS,
      );
      const queryParts = [
        input.product,
        input.version,
        extraKeywords,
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
      console.warn("Web search skipped/failed:", err.message);
    }
  }

  // 3. Fallback when URL fetch & Exa yielded no sources for an Existing Product
  if (
    input.productKind === "existing" &&
    sources.length === 0 &&
    env.geminiApiKey &&
    (input.product || input.url)
  ) {
    try {
      const genAI = new GoogleGenerativeAI(env.geminiApiKey);
      const model = genAI.getGenerativeModel({
        model: env.geminiModel,
        tools: [{ googleSearch: {} }],
      });
      const template = await getPromptText(
        "exa_product_lookup_prompt",
        DEFAULT_PRODUCT_LOOKUP_PROMPT,
      );
      const prompt = template
        .replace(/\{\{product\}\}/g, input.product || "")
        .replace(/\{\{url\}\}/g, input.url || "no URL");

      const res = await model.generateContent(prompt);
      const summaryText = String(res.response.text() || "").trim();
      if (summaryText.length >= 40) {
        sources.push({
          id: "src_product_web_summary",
          url: input.url || "internal://product-lookup",
          title: `${input.product || "Product"} Technical Overview`,
          excerpt: summaryText.slice(0, 2500),
          locator: "Product Technical Summary",
          accessDate: today,
          verifiedHtml: false,
        });
      }
    } catch (err) {
      console.warn("Product lookup fallback failed:", err.message);
    }
  }

  return sources;
}
