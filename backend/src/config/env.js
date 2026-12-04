// backend/src/config/env.js
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export const env = {
  port: Number(process.env.PORT || 4317),
  host: process.env.HOST || "127.0.0.1",
  mongoUri: (process.env.MONGODB_URI || "").trim(),
  geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
  geminiModel: (
    process.env.GEMINI_FLASH_MODEL ||
    process.env.GEMINI_MODEL ||
    "gemini-2.5-flash"
  ).trim(),
  serpApiKey: (process.env.SERPAPI_KEY || "").trim(),
  exaApiKey: (process.env.EXA_API_KEY || "").trim(),
};

export function getResearchConfig() {
  return {
    configured: Boolean(env.geminiApiKey && env.serpApiKey),
    providers: {
      gemini: Boolean(env.geminiApiKey),
      serpapi: Boolean(env.serpApiKey),
      exa: Boolean(env.exaApiKey),
    },
    model: env.geminiModel,
    provider: "gemini + serpapi + exa",
  };
}
