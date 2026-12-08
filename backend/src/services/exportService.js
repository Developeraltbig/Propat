import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { screenWorkspace } from "../../../shared/domain.js";

function toBoolean(val) {
  return val === true || val === "true" || val === "1";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizeWorkspace(ws) {
  return {
    ...ws,
    automation: ws.automation
      ? {
          ...ws.automation,
          model: "propat-core",
          provider: "propat-automated",
        }
      : undefined,
  };
}

function getViewCandidates(view, screened, allCandidates = []) {
  if (view === "unresolved") return screened.unresolved;
  if (view === "excluded") return screened.excluded;
  if (view === "complete") return allCandidates;
  return screened.shortlist;
}

async function buildExcelBuffer(ws, view, screened) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "ProPat";
  workbook.created = new Date();

  const product = ws.products?.[0];
  const features = product?.features || [];
  const featuresById = new Map(features.map((f) => [f.id, f]));
  const candidates = getViewCandidates(view, screened, ws.candidates || []);
  const sources = ws.sources || [];

  // 1. Summary Sheet
  const summarySheet = workbook.addWorksheet("Summary");
  summarySheet.columns = [
    { header: "Field", key: "field", width: 28 },
    { header: "Value", key: "value", width: 70 },
  ];
  summarySheet.getRow(1).font = { bold: true };
  summarySheet.addRows([
    { field: "Workspace ID", value: ws.id },
    { field: "Title / Product", value: product?.name || ws.label },
    { field: "Type", value: product?.kind || "concept" },
    { field: "Exported View", value: view },
    { field: "Shortlisted Patents", value: screened.shortlist.length },
    { field: "Unresolved Patents", value: screened.unresolved.length },
    { field: "Screening Exclusions", value: screened.excluded.length },
    { field: "Withheld Weak Matches", value: screened.omitted.length },
    { field: "Total Features", value: features.length },
    { field: "Total Sources", value: sources.length },
    { field: "Exported At", value: new Date().toISOString() },
  ]);

  // 2. Features Sheet
  if (view === "features" || view === "complete") {
    const featSheet = workbook.addWorksheet("Features");
    featSheet.columns = [
      { header: "ID", key: "id", width: 14 },
      { header: "Feature Name", key: "name", width: 32 },
      { header: "Scope", key: "scope", width: 24 },
      { header: "Origin", key: "origin", width: 12 },
      { header: "Basis", key: "basis", width: 14 },
      { header: "Description", key: "description", width: 55 },
      { header: "Actual Launch Date", key: "actualLaunchDate", width: 18 },
    ];
    featSheet.getRow(1).font = { bold: true };
    for (const f of features) {
      featSheet.addRow({
        id: f.id,
        name: f.name,
        scope: f.scope,
        origin: f.origin,
        basis: f.basis,
        description: f.description,
        actualLaunchDate: f.actualLaunchDate || "",
      });
    }
  }

  // 3. Candidates / Claim Charts Sheet
  if (
    view === "shortlist" ||
    view === "claim-charts" ||
    view === "unresolved" ||
    view === "excluded" ||
    view === "complete"
  ) {
    const candSheet = workbook.addWorksheet("Candidates & Claims");
    candSheet.columns = [
      { header: "Patent Number", key: "patentNumber", width: 18 },
      { header: "Title", key: "title", width: 35 },
      { header: "Outcome", key: "outcome", width: 14 },
      { header: "Product Score", key: "productScore", width: 14 },
      { header: "Feature Score", key: "featureScore", width: 14 },
      { header: "Priority Date", key: "priorityDate", width: 14 },
      { header: "Disclosure Date", key: "relevantDisclosureDate", width: 16 },
      { header: "Grant Date", key: "grantDate", width: 14 },
      { header: "Claim #", key: "claimNumber", width: 10 },
      { header: "Finding", key: "finding", width: 14 },
      { header: "Claim Limitation", key: "limitation", width: 48 },
      { header: "Mapped Feature", key: "featureName", width: 28 },
      { header: "Implementation", key: "implementation", width: 32 },
      { header: "Evidence Quote", key: "quote", width: 45 },
      { header: "Source ID", key: "sourceId", width: 20 },
      { header: "Rationale", key: "rationale", width: 42 },
      { header: "Screening Notes", key: "notes", width: 36 },
    ];
    candSheet.getRow(1).font = { bold: true };

    for (const c of candidates) {
      const notes = [
        ...(c.screening?.exclusions || []),
        ...(c.screening?.unknowns || []),
        ...(c.screening?.infoFlags || []),
      ].join("; ");

      const elements =
        Array.isArray(c.elements) && c.elements.length ? c.elements : [{}];

      for (const el of elements) {
        const feat = featuresById.get(el.featureId || c.featureId);
        candSheet.addRow({
          patentNumber: c.patentNumber || "",
          title: c.title || "",
          outcome: c.screening?.outcome || "",
          productScore: c.productScore ?? "",
          featureScore: c.featureScore ?? "",
          priorityDate: c.priorityDate || "",
          relevantDisclosureDate: c.relevantDisclosureDate || "",
          grantDate: c.grantDate || "",
          claimNumber: c.claimNumber || "",
          finding: el.finding || "",
          limitation: el.text || "",
          featureName: feat?.name || el.featureId || "",
          implementation: el.implementation || "",
          quote: el.quote || "",
          sourceId: el.sourceId || "",
          rationale: el.rationale || "",
          notes,
        });
      }
    }
  }

  // 4. Reverse Charts Sheet
  if (view === "reverse-charts" || view === "complete") {
    const revSheet = workbook.addWorksheet("Reverse Charts");
    revSheet.columns = [
      { header: "Product Feature", key: "featureName", width: 32 },
      { header: "Feature Origin", key: "origin", width: 14 },
      { header: "Patent Number", key: "patentNumber", width: 18 },
      { header: "Patent Title", key: "patentTitle", width: 32 },
      { header: "Finding", key: "finding", width: 14 },
      { header: "Claim Limitation", key: "limitation", width: 48 },
      { header: "Evidence Quote", key: "quote", width: 45 },
    ];
    revSheet.getRow(1).font = { bold: true };

    for (const f of features) {
      let matchedAny = false;
      for (const c of candidates) {
        for (const el of c.elements || []) {
          if ((el.featureId || c.featureId) === f.id) {
            matchedAny = true;
            revSheet.addRow({
              featureName: f.name,
              origin: f.origin,
              patentNumber: c.patentNumber,
              patentTitle: c.title,
              finding: el.finding,
              limitation: el.text,
              quote: el.quote,
            });
          }
        }
      }
      if (!matchedAny) {
        revSheet.addRow({
          featureName: f.name,
          origin: f.origin,
          patentNumber: "Unmapped",
          patentTitle: "",
          finding: "",
          limitation: "",
          quote: "",
        });
      }
    }
  }

  // 5. Sources Sheet
  if (view === "sources" || view === "complete") {
    const srcSheet = workbook.addWorksheet("Sources");
    srcSheet.columns = [
      { header: "Source ID", key: "id", width: 22 },
      { header: "Title", key: "title", width: 38 },
      { header: "Locator", key: "locator", width: 18 },
      { header: "Access Date", key: "accessDate", width: 14 },
      { header: "URL", key: "url", width: 45 },
      { header: "Excerpt", key: "excerpt", width: 65 },
    ];
    srcSheet.getRow(1).font = { bold: true };
    for (const s of sources) {
      srcSheet.addRow({
        id: s.id,
        title: s.title,
        locator: s.locator || "",
        accessDate: s.accessDate || "",
        url: s.url || "",
        excerpt: String(s.excerpt || "").slice(0, 1500),
      });
    }
  }

  const arrBuf = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrBuf);
}

function buildPdfBuffer(ws, view, screened) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const product = ws.products?.[0];
    const features = product?.features || [];
    const candidates = getViewCandidates(view, screened, ws.candidates || []);
    const sources = ws.sources || [];

    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .text(`ProPat Investigation Report (${view})`);
    doc.moveDown(0.3);
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(`Product: ${product?.name || ws.label}`)
      .text(`Type: ${product?.kind || "concept"}   |   Workspace: ${ws.id}`)
      .text(
        `Shortlist: ${screened.shortlist.length}  |  Unresolved: ${screened.unresolved.length}  |  Excluded: ${screened.excluded.length}  |  Withheld: ${screened.omitted.length}`,
      );
    doc.moveDown(0.8);

    if (view === "features" || view === "complete") {
      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .text(`Feature Model (${features.length})`);
      doc.moveDown(0.3);
      for (const f of features) {
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .text(`${f.name} [${f.origin} / ${f.basis}]`);
        doc
          .font("Helvetica")
          .fontSize(9)
          .text(f.description || f.scope || "");
        doc.moveDown(0.3);
      }
      doc.moveDown(0.5);
    }

    if (
      view === "shortlist" ||
      view === "claim-charts" ||
      view === "reverse-charts" ||
      view === "unresolved" ||
      view === "excluded" ||
      view === "complete"
    ) {
      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .text(`Patent Candidates (${candidates.length})`);
      doc.moveDown(0.4);

      if (candidates.length === 0) {
        doc.font("Helvetica").fontSize(10).text("No patents in this view.");
      }

      for (const c of candidates) {
        doc
          .font("Helvetica-Bold")
          .fontSize(11)
          .text(`${c.patentNumber} — ${c.title}`);
        doc
          .font("Helvetica")
          .fontSize(9)
          .text(
            `Scores: Product ${c.productScore}/100, Feature ${c.featureScore}/100  |  Priority: ${c.priorityDate || "N/A"}  |  Disclosure: ${c.relevantDisclosureDate || "N/A"}  |  Grant: ${c.grantDate || "N/A"}`,
          );
        if (c.assessmentReason) {
          doc
            .font("Helvetica")
            .fontSize(9)
            .text(`Assessment: ${c.assessmentReason}`);
        }
        for (const el of c.elements || []) {
          doc
            .font("Helvetica-Bold")
            .fontSize(9)
            .text(`  • [${String(el.finding || "").toUpperCase()}] ${el.text}`);
          doc
            .font("Helvetica")
            .fontSize(8.5)
            .text(
              `    Implementation: ${el.implementation || ""}  |  Quote: "${el.quote || ""}" (${el.sourceId || ""})`,
            );
        }
        doc.moveDown(0.5);
      }
    }

    if (view === "sources" || view === "complete") {
      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .text(`Sources (${sources.length})`);
      doc.moveDown(0.3);
      for (const s of sources) {
        doc
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .text(`${s.id}: ${s.title} (${s.locator || ""})`);
        doc
          .font("Helvetica")
          .fontSize(8.5)
          .text(s.url || "");
        doc.moveDown(0.25);
      }
    }

    doc.end();
  });
}

function buildWordDocBuffer(ws, view, screened) {
  const product = ws.products?.[0];
  const features = product?.features || [];
  const featuresById = new Map(features.map((f) => [f.id, f]));
  const candidates = getViewCandidates(view, screened, ws.candidates || []);
  const sources = ws.sources || [];

  const parts = [
    `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`,
    `<head><meta charset="utf-8"><title>ProPat Report</title>`,
    `<style>
      body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #222; }
      h1 { font-size: 18pt; margin-bottom: 4px; color: #232220; }
      h2 { font-size: 13pt; margin-top: 18px; border-bottom: 1px solid #d6d3cd; padding-bottom: 4px; }
      h3 { font-size: 11.5pt; margin-top: 14px; margin-bottom: 4px; }
      p.meta { font-size: 9.5pt; color: #555; margin: 2px 0; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 12px; font-size: 9.5pt; }
      th, td { border: 1px solid #d6d3cd; padding: 6px 8px; text-align: left; vertical-align: top; }
      th { background-color: #f4f1ea; font-weight: bold; }
    </style></head><body>`,
    `<h1>ProPat Investigation Report (${escapeHtml(view)})</h1>`,
    `<p class="meta"><strong>Product:</strong> ${escapeHtml(product?.name || ws.label)} &nbsp;|&nbsp; <strong>Type:</strong> ${escapeHtml(product?.kind || "concept")} &nbsp;|&nbsp; <strong>Workspace:</strong> ${escapeHtml(ws.id)}</p>`,
    `<p class="meta"><strong>Shortlisted:</strong> ${screened.shortlist.length} &nbsp;|&nbsp; <strong>Unresolved:</strong> ${screened.unresolved.length} &nbsp;|&nbsp; <strong>Excluded:</strong> ${screened.excluded.length} &nbsp;|&nbsp; <strong>Withheld:</strong> ${screened.omitted.length}</p>`,
  ];

  if (view === "features" || view === "complete") {
    parts.push(`<h2>Generated Feature Model (${features.length})</h2>`);
    parts.push(
      `<table><thead><tr><th>ID</th><th>Feature</th><th>Origin / Basis</th><th>Scope</th><th>Description</th></tr></thead><tbody>`,
    );
    for (const f of features) {
      parts.push(
        `<tr><td>${escapeHtml(f.id)}</td><td><strong>${escapeHtml(f.name)}</strong></td><td>${escapeHtml(f.origin)} / ${escapeHtml(f.basis)}</td><td>${escapeHtml(f.scope)}</td><td>${escapeHtml(f.description)}</td></tr>`,
      );
    }
    parts.push(`</tbody></table>`);
  }

  if (
    view === "shortlist" ||
    view === "claim-charts" ||
    view === "unresolved" ||
    view === "excluded" ||
    view === "complete"
  ) {
    parts.push(`<h2>Patent Candidates (${candidates.length})</h2>`);
    if (candidates.length === 0) {
      parts.push(`<p>No candidates in this view.</p>`);
    }
    for (const c of candidates) {
      parts.push(
        `<h3>${escapeHtml(c.patentNumber)} — ${escapeHtml(c.title)}</h3>`,
        `<p class="meta">Product Fit: ${escapeHtml(c.productScore)}/100 | Feature Fit: ${escapeHtml(c.featureScore)}/100 | Priority: ${escapeHtml(c.priorityDate || "N/A")} | Disclosure: ${escapeHtml(c.relevantDisclosureDate || "N/A")} | Grant: ${escapeHtml(c.grantDate || "N/A")}</p>`,
        `<p>${escapeHtml(c.assessmentReason || "")}</p>`,
      );
      if (Array.isArray(c.elements) && c.elements.length > 0) {
        parts.push(
          `<table><thead><tr><th>Finding</th><th>Claim Limitation</th><th>Mapped Feature</th><th>Implementation</th><th>Cited Evidence Quote</th></tr></thead><tbody>`,
        );
        for (const el of c.elements) {
          const feat = featuresById.get(el.featureId || c.featureId);
          parts.push(
            `<tr><td><strong>${escapeHtml(String(el.finding || "").toUpperCase())}</strong></td><td>${escapeHtml(el.text)}</td><td>${escapeHtml(feat?.name || el.featureId || "")}</td><td>${escapeHtml(el.implementation || "")}</td><td>${escapeHtml(el.quote || "")} (${escapeHtml(el.sourceId || "")})</td></tr>`,
          );
        }
        parts.push(`</tbody></table>`);
      }
    }
  }

  if (view === "reverse-charts" || view === "complete") {
    parts.push(`<h2>Reverse Charts (Features to Claims)</h2>`);
    parts.push(
      `<table><thead><tr><th>Product Feature</th><th>Patent</th><th>Finding</th><th>Claim Limitation</th><th>Evidence Quote</th></tr></thead><tbody>`,
    );
    for (const f of features) {
      let matched = false;
      for (const c of candidates) {
        for (const el of c.elements || []) {
          if ((el.featureId || c.featureId) === f.id) {
            matched = true;
            parts.push(
              `<tr><td><strong>${escapeHtml(f.name)}</strong></td><td>${escapeHtml(c.patentNumber)}</td><td>${escapeHtml(el.finding)}</td><td>${escapeHtml(el.text)}</td><td>${escapeHtml(el.quote)}</td></tr>`,
            );
          }
        }
      }
      if (!matched) {
        parts.push(
          `<tr><td><strong>${escapeHtml(f.name)}</strong></td><td colspan="4">Unmapped</td></tr>`,
        );
      }
    }
    parts.push(`</tbody></table>`);
  }

  if (view === "sources" || view === "complete") {
    parts.push(`<h2>Sources (${sources.length})</h2>`);
    parts.push(
      `<table><thead><tr><th>ID</th><th>Title</th><th>Locator</th><th>URL</th></tr></thead><tbody>`,
    );
    for (const s of sources) {
      parts.push(
        `<tr><td>${escapeHtml(s.id)}</td><td>${escapeHtml(s.title)}</td><td>${escapeHtml(s.locator || "")}</td><td>${escapeHtml(s.url || "")}</td></tr>`,
      );
    }
    parts.push(`</tbody></table>`);
  }

  parts.push(
    `<p class="meta" style="margin-top:20px;">Results identify potential technical overlap, not proven infringement.</p>`,
    `</body></html>`,
  );

  return Buffer.from(parts.join("\n"), "utf-8");
}

export async function generateExport(ws, query = {}) {
  const cleanWs = sanitizeWorkspace(ws);
  const format = String(query.format || "xlsx").toLowerCase();
  const view = String(query.view || "shortlist").toLowerCase();
  const safeId = String(ws.id || "workspace").replace(/[^a-zA-Z0-9_-]/g, "");
  const safeView = view.replace(/[^a-zA-Z0-9_-]/g, "");

  const filters = {
    chronologyEnabled: toBoolean(query.chronologyEnabled),
    cutoffMode: query.cutoffMode === "feature" ? "feature" : "manual",
    cutoffDate: query.cutoffDate ? String(query.cutoffDate).slice(0, 10) : "",
    grantBeforeLaunch: toBoolean(query.grantBeforeLaunch),
  };

  const screened = screenWorkspace(cleanWs, filters);

  if (format === "pdf") {
    const buffer = await buildPdfBuffer(cleanWs, view, screened);
    return {
      contentType: "application/pdf",
      filename: `propat-${safeId}-${safeView}.pdf`,
      buffer,
    };
  }

  if (
    format === "doc" ||
    format === "docs" ||
    format === "docx" ||
    format === "word"
  ) {
    const buffer = buildWordDocBuffer(cleanWs, view, screened);
    return {
      contentType: "application/msword; charset=utf-8",
      filename: `propat-${safeId}-${safeView}.doc`,
      buffer,
    };
  }

  const buffer = await buildExcelBuffer(cleanWs, view, screened);
  return {
    contentType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    filename: `propat-${safeId}-${safeView}.xlsx`,
    buffer,
  };
}
