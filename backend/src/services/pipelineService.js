import crypto from "node:crypto";
import { MAX_CANDIDATES, MAX_SOURCES } from "../../../shared/search.js";
import { gatherProductContext } from "./exaSearchService.js";
import {
  generateFeatureArchitecture,
  mapPatentsToFeatures,
} from "./geminiService.js";
import { searchGrantedPatents } from "./serpPatentService.js";

const normalizePatNum = (num = "") =>
  String(num)
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();

export async function runAutomatedInvestigation(input, onStageChange) {
  const today = new Date().toISOString().slice(0, 10);

  // Stage 1: Product context (Exa / URL) + Gemini feature modelling
  onStageChange?.(
    "Stage 1/3: Gathering product context & building feature model",
  );
  const webSources = await gatherProductContext(input);

  const sources = [...webSources];
  if (input.specifications) {
    sources.unshift({
      id: "src_declared_brief",
      url: "internal://submitted-brief",
      title: "Submitted Product / Concept Brief (Declared Internal Source)",
      excerpt: input.specifications,
      locator: "User Brief",
      accessDate: today,
      verifiedHtml: false,
    });
  }

  const stage1 = await generateFeatureArchitecture(input, sources);
  const productId = `prod_${crypto.randomUUID().slice(0, 8)}`;

  // Stage 2: Retrieve ALL granted patents across queries (no cap)
  onStageChange?.("Stage 2/3: Searching all granted patent claims");
  const retrievedPatents = await searchGrantedPatents(
    stage1.patentSearchQueries?.length
      ? stage1.patentSearchQueries
      : [input.specifications.slice(0, 80)],
    "US",
    Infinity,
  );

  for (const pat of retrievedPatents) {
    sources.push({
      id: `src_pat_${pat.patentNumber}`,
      url: pat.url,
      title: `${pat.patentNumber} — ${pat.title}`,
      excerpt: pat.claimText || pat.abstract,
      locator: `Claim ${pat.claimNumber}`,
      accessDate: today,
      verifiedHtml: true,
    });
  }

  // Stage 3: Map ALL retrieved patents in batches of 8, running 5 batches in parallel
  const mappedCandidates = [];
  const patByNumber = new Map(
    retrievedPatents.map((p) => [normalizePatNum(p.patentNumber), p]),
  );
  const MAP_BATCH = 8;
  const CONCURRENCY = 5;
  const batches = [];

  for (let i = 0; i < retrievedPatents.length; i += MAP_BATCH) {
    batches.push(retrievedPatents.slice(i, i + MAP_BATCH));
  }

  let completedPatents = 0;
  for (let i = 0; i < batches.length; i += CONCURRENCY) {
    const wave = batches.slice(i, i + CONCURRENCY);
    onStageChange?.(
      `Stage 3/3: Mapping claim limitations (${completedPatents}/${retrievedPatents.length} patents)`,
    );

    const waveResults = await Promise.all(
      wave.map((batch) =>
        mapPatentsToFeatures(input, stage1.features, sources, batch).catch(
          () => ({ candidates: [] }),
        ),
      ),
    );

    waveResults.forEach((mapped, wIdx) => {
      const batch = wave[wIdx];
      completedPatents += batch.length;
      (mapped.candidates || []).forEach((mc, idx) => {
        const pat =
          patByNumber.get(normalizePatNum(mc.patentNumber)) ||
          batch[idx] ||
          batch[0];
        const uniqueNum = mappedCandidates.length + 1;
        mappedCandidates.push({
          ...mc,
          id: `cand_${normalizePatNum(pat.patentNumber)}_${uniqueNum}`,
          patentNumber: pat.patentNumber,
          productId,
          title: pat.title,
          abstract: pat.abstract,
          grantStatus: pat.grantStatus,
          priorityDate: pat.priorityDate,
          relevantDisclosureDate: pat.relevantDisclosureDate,
          relevantDisclosureVerified: pat.relevantDisclosureVerified,
          grantDate: pat.grantDate,
          claimNumber: pat.claimNumber,
          claimText: pat.claimText,
        });
      });
    });
  }

  return {
    id: `ws_${crypto.randomUUID().slice(0, 10)}`,
    label: stage1.productName || input.product || "Concept Investigation",
    fictional: false,
    createdAt: new Date().toISOString(),
    products: [
      {
        id: productId,
        name: stage1.productName || input.product || "Unnamed Concept",
        version: input.version,
        url: input.url,
        kind: input.productKind,
        features: stage1.features,
      },
    ],
    candidates: mappedCandidates.slice(0, MAX_CANDIDATES),
    sources: sources.slice(0, MAX_SOURCES),
    automation: {
      input,
      model: "propat-core",
      provider: "propat-automated",
      completedAt: new Date().toISOString(),
    },
  };
}
