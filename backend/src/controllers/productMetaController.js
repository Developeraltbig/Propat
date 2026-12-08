import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import { isValidPublicHttpsUrl } from "../../../shared/search.js";
import { getPromptText } from "../models/Prompt.js";

const DEFAULT_META_NAME_PROMPT =
  "What is the exact product name for this product URL: {{url}}? Reply with ONLY the short product name (nothing else).";

function decodeEntities(str = "") {
  return String(str)
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanProductTitle(raw = "") {
  const decoded = decodeEntities(raw);
  const parts = decoded.split(/\s+[|\u2013\u2014]\s+|\s+-\s+/);
  const candidate = (parts[0] || decoded).trim();
  return candidate.slice(0, 120);
}

function fallbackNameFromUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    const segments = u.pathname
      .split("/")
      .map((s) => s.trim())
      .filter(
        (s) =>
          s && !/^(p|dp|gp|product|products|en|us|in|hc|articles)$/i.test(s),
      );
    const slug =
      segments[segments.length - 1] || u.hostname.replace(/^www\./, "");
    return slug
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim()
      .slice(0, 80);
  } catch {
    return "";
  }
}

export async function getProductMeta(req, res) {
  const url = String(req.body?.url || "").trim();
  if (!url || !isValidPublicHttpsUrl(url)) {
    return res.status(400).json({ error: "Enter a valid public HTTPS URL." });
  }

  let productName = "";

  // 1. Direct HTML fetch for og:title / twitter:title / <title>
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timer);

    if (response.ok) {
      const html = await response.text();
      const ogMatch =
        html.match(
          /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i,
        ) ||
        html.match(
          /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i,
        );
      const twMatch =
        html.match(
          /<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["']/i,
        ) ||
        html.match(
          /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:title["']/i,
        );
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);

      const rawTitle = ogMatch?.[1] || twMatch?.[1] || titleMatch?.[1] || "";
      if (rawTitle.trim()) {
        productName = cleanProductTitle(rawTitle);
      }
    }
  } catch {
    // Continue to fallback
  }

  // 2. Dynamic Gemini fallback prompt
  if (!productName && env.geminiApiKey) {
    try {
      const genAI = new GoogleGenerativeAI(env.geminiApiKey);
      const model = genAI.getGenerativeModel({
        model: env.geminiModel,
        tools: [{ googleSearch: {} }],
      });
      const template = await getPromptText(
        "product_meta_name_prompt",
        DEFAULT_META_NAME_PROMPT,
      );
      const result = await model.generateContent(
        template.replace(/\{\{url\}\}/g, url),
      );
      const text = String(result.response.text() || "")
        .split("\n")[0]
        .replace(/[*`"']/g, "")
        .trim();
      if (text && text.length <= 100) {
        productName = text;
      }
    } catch {
      // Continue to URL slug fallback
    }
  }

  // 3. URL slug fallback
  if (!productName) {
    productName = fallbackNameFromUrl(url);
  }

  return res.json({ productName });
}
