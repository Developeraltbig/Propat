import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { screenWorkspace } from "../../../shared/domain.js";

function toBoolean(val) {
  return val === true || val === "true" || val === "1";
}

function csvEscape(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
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
  return screened.shortlist; // shortlist, claim-charts, reverse-charts, features, sources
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
      .text(`ProPat Investigation Report (${view})`, { underline: false });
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

function buildCsv(ws, view, screened) {
  const candidates = getViewCandidates(view, screened, ws.candidates || []);
  const headers = [
    "Patent Number",
    "Title",
    "Outcome",
    "Product Score",
    "Feature Score",
    "Priority Date",
    "Disclosure Date",
    "Grant Date",
    "Finding",
    "Claim Limitation",
    "Implementation",
    "Quote",
    "Source ID",
  ];
  const rows = [headers.map(csvEscape).join(",")];

  for (const c of candidates) {
    const elements =
      Array.isArray(c.elements) && c.elements.length ? c.elements : [{}];
    for (const el of elements) {
      rows.push(
        [
          c.patentNumber,
          c.title,
          c.screening?.outcome || "",
          c.productScore,
          c.featureScore,
          c.priorityDate,
          c.relevantDisclosureDate,
          c.grantDate,
          el.finding || "",
          el.text || "",
          el.implementation || "",
          el.quote || "",
          el.sourceId || "",
        ]
          .map(csvEscape)
          .join(","),
      );
    }
  }
  return rows.join("\n");
}

function buildMarkdown(ws, view, screened) {
  const product = ws.products?.[0];
  const candidates = getViewCandidates(view, screened, ws.candidates || []);
  const lines = [
    `# ProPat Report: ${ws.label || ws.id} (${view})`,
    "",
    `- **Product:** ${product?.name || "N/A"} (${product?.kind || "concept"})`,
    `- **Shortlisted:** ${screened.shortlist.length} | **Unresolved:** ${screened.unresolved.length} | **Excluded:** ${screened.excluded.length}`,
    "",
  ];

  for (const c of candidates) {
    lines.push(
      `## ${c.patentNumber} — ${c.title}`,
      `- Scores: Product ${c.productScore}/100, Feature ${c.featureScore}/100`,
      `- Dates: Priority ${c.priorityDate || "N/A"} | Disclosure ${c.relevantDisclosureDate || "N/A"} | Grant ${c.grantDate || "N/A"}`,
      "",
    );
    for (const el of c.elements || []) {
      lines.push(`- **[${el.finding}]** ${el.text} — *${el.implementation}*`);
    }
    lines.push("");
  }

  return lines.join("\n");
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

  if (format === "xlsx" || format === "excel") {
    const buffer = await buildExcelBuffer(cleanWs, view, screened);
    return {
      contentType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      filename: `propat-${safeId}-${safeView}.xlsx`,
      buffer,
    };
  }

  if (format === "pdf") {
    const buffer = await buildPdfBuffer(cleanWs, view, screened);
    return {
      contentType: "application/pdf",
      filename: `propat-${safeId}-${safeView}.pdf`,
      buffer,
    };
  }

  if (format === "csv") {
    return {
      contentType: "text/csv; charset=utf-8",
      filename: `propat-${safeId}-${safeView}.csv`,
      buffer: Buffer.from(buildCsv(cleanWs, view, screened), "utf-8"),
    };
  }

  if (format === "md" || format === "markdown") {
    return {
      contentType: "text/markdown; charset=utf-8",
      filename: `propat-${safeId}-${safeView}.md`,
      buffer: Buffer.from(buildMarkdown(cleanWs, view, screened), "utf-8"),
    };
  }

  const jsonPayload =
    view === "features"
      ? { id: cleanWs.id, label: cleanWs.label, products: cleanWs.products }
      : view === "sources"
        ? { id: cleanWs.id, label: cleanWs.label, sources: cleanWs.sources }
        : view === "complete"
          ? { ...cleanWs, exportedAt: new Date().toISOString() }
          : {
              id: cleanWs.id,
              label: cleanWs.label,
              view,
              candidates: getViewCandidates(
                view,
                screened,
                cleanWs.candidates || [],
              ),
              exportedAt: new Date().toISOString(),
            };

  return {
    contentType: "application/json; charset=utf-8",
    filename: `propat-${safeId}-${safeView}.json`,
    buffer: Buffer.from(JSON.stringify(jsonPayload, null, 2), "utf-8"),
  };
}
