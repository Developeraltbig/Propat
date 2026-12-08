import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { env } from "../config/env.js";
import { getPromptText } from "../models/Prompt.js";

const DEFAULT_STAGE1_PROMPT =
  'You are ProPat Stage 1 (Feature Modeller). Generate 3 to 15 technical features (components, mechanisms, inputs, outputs, relationships) BEFORE patent discovery. Preserve every user focus feature (origin="user") and add supporting architectural mechanisms (origin="generated"). Use basis="documented" ONLY if supported by fetched sources, "declared" for user concept brief, and "inferred" for architectural assumptions. Concepts must set actualLaunchDate=null. Also return 3 BROAD, simple 3-to-5-word Google Patents keyword queries in patentSearchQueries (NO quotes, NO boolean AND/OR operators) covering different core mechanisms so search returns at least 8-10 granted patents.';

const DEFAULT_STAGE3_PROMPT =
  "You are ProPat Claim Limitation Mapper. You MUST return one candidate object in `candidates` for EVERY single patent in `retrievedPatents` (match its exact `patentNumber`, do not skip any patent). For each patent, decompose its `claimText` into 2 to 4 key limitations. Each `element.text` MUST be copied verbatim (>= 20 chars) from that patent's `claimText`. Map each limitation to a Stage 1 `featureId`. Cite a valid `sourceId` from `productSources` with an exact verbatim `quote` (>= 20 chars) present in that source's `excerpt`. Score `productScore` and `featureScore` honestly (0-100). Never fabricate citations.";

function getClient() {
  if (!env.geminiApiKey) throw new Error("GEMINI_API_KEY is not configured.");
  return new GoogleGenerativeAI(env.geminiApiKey);
}

/**
 * Stage 1: Build Product Feature Architecture + broad patent search queries BEFORE discovery.
 */
export async function generateFeatureArchitecture(input, gatheredSources) {
  const genAI = getClient();

  const schema = {
    type: SchemaType.OBJECT,
    required: ["productName", "features", "patentSearchQueries"],
    properties: {
      productName: { type: SchemaType.STRING },
      patentSearchQueries: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      features: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          required: [
            "id",
            "name",
            "scope",
            "origin",
            "basis",
            "description",
            "actualLaunchDate",
          ],
          properties: {
            id: { type: SchemaType.STRING },
            name: { type: SchemaType.STRING },
            scope: { type: SchemaType.STRING },
            origin: { type: SchemaType.STRING, enum: ["user", "generated"] },
            basis: {
              type: SchemaType.STRING,
              enum: ["documented", "declared", "inferred"],
            },
            description: { type: SchemaType.STRING },
            actualLaunchDate: { type: SchemaType.STRING, nullable: true },
          },
        },
      },
    },
  };

  const sysPrompt = await getPromptText(
    "gemini_stage1_feature_modeller",
    DEFAULT_STAGE1_PROMPT,
  );

  const model = genAI.getGenerativeModel({
    model: env.geminiModel,
    systemInstruction: sysPrompt,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  const res = await model.generateContent(
    JSON.stringify({ input, gatheredSources }),
  );
  return JSON.parse(res.response.text());
}

/**
 * Stage 2/3: Map ALL retrieved granted patent claims against Stage 1 features and product sources.
 */
export async function mapPatentsToFeatures(
  input,
  features,
  sources,
  retrievedPatents,
) {
  const genAI = getClient();

  const productSources = (sources || []).filter(
    (s) => !String(s.id || "").startsWith("src_pat_"),
  );

  const compactPatents = (retrievedPatents || []).map((p) => ({
    patentNumber: p.patentNumber,
    title: p.title,
    claimNumber: p.claimNumber,
    claimText: String(p.claimText || p.abstract || "").slice(0, 1800),
  }));

  const schema = {
    type: SchemaType.OBJECT,
    required: ["candidates"],
    properties: {
      candidates: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          required: [
            "id",
            "patentNumber",
            "productScore",
            "featureScore",
            "assessmentReason",
            "featureId",
            "elements",
          ],
          properties: {
            id: { type: SchemaType.STRING },
            patentNumber: { type: SchemaType.STRING },
            productScore: { type: SchemaType.NUMBER },
            featureScore: { type: SchemaType.NUMBER },
            assessmentReason: { type: SchemaType.STRING },
            featureId: { type: SchemaType.STRING },
            elements: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                required: [
                  "id",
                  "text",
                  "finding",
                  "featureId",
                  "implementation",
                  "quote",
                  "sourceId",
                  "locator",
                  "rationale",
                  "counterevidence",
                  "basis",
                ],
                properties: {
                  id: { type: SchemaType.STRING },
                  text: { type: SchemaType.STRING },
                  finding: {
                    type: SchemaType.STRING,
                    enum: ["supported", "inferred", "missing", "contradicted"],
                  },
                  featureId: { type: SchemaType.STRING },
                  implementation: { type: SchemaType.STRING },
                  quote: { type: SchemaType.STRING },
                  sourceId: { type: SchemaType.STRING },
                  locator: { type: SchemaType.STRING },
                  rationale: { type: SchemaType.STRING },
                  counterevidence: { type: SchemaType.STRING },
                  basis: {
                    type: SchemaType.STRING,
                    enum: ["documented", "declared", "inferred"],
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const sysPrompt = await getPromptText(
    "gemini_stage3_claim_mapper",
    DEFAULT_STAGE3_PROMPT,
  );

  const model = genAI.getGenerativeModel({
    model: env.geminiModel,
    systemInstruction: sysPrompt,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  const res = await model.generateContent(
    JSON.stringify({
      input,
      features,
      productSources,
      retrievedPatents: compactPatents,
    }),
  );
  return JSON.parse(res.response.text());
}
