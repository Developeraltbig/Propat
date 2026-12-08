import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext.jsx";

const SEVEN_VIEWS = [
  {
    id: "shortlist",
    num: "01",
    label: "Shortlist",
    title: "Which granted claims deserve closer attention?",
    desc: "Close granted-claim candidates that passed the close-match gate and active date rules. Shows product-fit score, feature-fit score, element support percentage, and source-backed rationales.",
    whenToUse:
      "Start here to focus immediately on the highest-fit granted patents before inspecting full claim tables.",
    example:
      "A patent scoring 88/100 on product fit and 90/100 on feature fit with verbatim evidence quotes appears here, while weak hits are withheld.",
    cta: "Open the workspace",
  },
  {
    id: "features",
    num: "02",
    label: "Generated feature model",
    title: "What architecture was searched before patent discovery?",
    desc: "Inspect all user focus features and automatically generated mechanisms in Cards or Table mode, with documented, declared, or inferred provenance preserved.",
    whenToUse:
      "Use this view to verify how your product or concept was decomposed prior to patent retrieval.",
    example:
      "Your submitted optical and inertial sensors remain labelled as user features, while an inferred power-control mechanism stays clearly marked as an assumption.",
    cta: "Explore feature model",
  },
  {
    id: "claim-charts",
    num: "03",
    label: "Claim charts",
    title: "How does each claim limitation correspond to the product?",
    desc: "Read from a selected granted claim to the product. Each row carries the exact limitation, corresponding feature and implementation, cited evidence, finding, reasoning and remaining gap. A consolidated feature map also compares product features in one column with multiple patents side by side.",
    whenToUse:
      "Inspect the individual limitations behind a candidate instead of relying on a similarity score alone.",
    example:
      "Limitation 1.3 requires local fusion of two sensor streams. The brief states local processing, but an external product page does not confirm location: that correspondence remains a gap.",
    cta: "Inspect claim charts",
  },
  {
    id: "reverse-charts",
    num: "04",
    label: "Reverse charts",
    title: "Which patent limitations map back to each product feature?",
    desc: "Retained patent limitations grouped by product feature. Quickly see which technical modules trigger multiple granted claims and which features remain unmapped.",
    whenToUse:
      "Use this when engineering or product teams want to evaluate design-around options for a specific subsystem.",
    example:
      "Selecting the Hall-effect lid sensor groups all matching limitations across retrieved patents into one feature view.",
    cta: "View reverse charts",
  },
  {
    id: "unresolved",
    num: "05",
    label: "Unresolved",
    title: "Which close candidates have missing facts or unverified dates?",
    desc: "Unknown relevant disclosure provenance or missing feature launch dates stay visible here rather than passing silently.",
    whenToUse:
      "Review this tab whenever date screening is active so missing publication or launch evidence is never overlooked.",
    example:
      "If feature chronology is enabled but a feature has no verified launch date, matching candidates remain held here for manual date verification.",
    cta: "Review unresolved",
  },
  {
    id: "excluded",
    num: "06",
    label: "Screening exclusions",
    title: "Which close candidates failed the active time boundary?",
    desc: "Strict boundary enforcement: priority and verified disclosure dates on or after the selected cutoff are excluded with explicit reasons.",
    whenToUse:
      "Check what was filtered out when you apply an entered cutoff date or the grant-before-cutoff toggle.",
    example:
      "With cutoff 2021-09-24, a patent disclosed on 2021-09-24 is excluded because precedence is strict.",
    cta: "Check exclusions",
  },
  {
    id: "sources",
    num: "07",
    label: "Sources",
    title: "Where did every mapped quote and patent record come from?",
    desc: "Expandable evidence register with passages, locators, URLs, and access dates across product pages, declared briefs, and retrieved patent claims.",
    whenToUse:
      "Audit any quote from a claim chart directly against the full source excerpt and original patent link.",
    example:
      "Expand a patent source card to read the complete Claim 1 text and open its Google Patents record.",
    cta: "Browse sources",
  },
];

const FAQS = [
  {
    q: "Can I investigate a product that does not exist yet?",
    a: "Yes. Supply a detailed technical concept. ProPat retains your declared requirements and labels any inferred architecture. Its mappings compare proposed features with retrieved claim limitations; they do not assert an existing implementation.",
  },
  {
    q: "Can I change the search after seeing the results?",
    a: "Yes. Revise the product description, focus areas or date scope in the workspace and rerun. Changing the brief regenerates the feature model before discovery and mapping. Editing a filter alone re-screens already retrieved candidates.",
  },
  {
    q: "Does every overlapping patent appear?",
    a: "No. The search retains close, verifiable candidates within its retrieval limits and your selected scope. Low-fit and unverifiable records can be omitted. No retained correspondence is not proof that relevant rights are absent.",
  },
  {
    q: "Is there a human-review step in the workflow?",
    a: "No. Feature generation, discovery, mapping and screening run automatically. The resulting charts expose gaps and evidence for inspection; automation does not turn an overlap assessment into a legal finding.",
  },
  {
    q: "Can I explore the fictional example without logging in?",
    a: "Yes. Click Explore the fictional example to inspect authored sample products, patent records, scores, and claim charts right away without spending live research credits. Sign in is only required to run live investigations.",
  },
];

export default function LandingPage({ onOpenWorkspace }) {
  const { loadDemo } = useWorkspace();
  const [activeViewId, setActiveViewId] = useState("claim-charts");
  const [openFaq, setOpenFaq] = useState(0);
  const [loadingDemo, setLoadingDemo] = useState(false);

  const activeView =
    SEVEN_VIEWS.find((v) => v.id === activeViewId) || SEVEN_VIEWS[0];

  const handleDemo = async () => {
    setLoadingDemo(true);
    try {
      await loadDemo("concept");
      onOpenWorkspace();
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div id="landing-main" className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4">
        <div className="lg:col-span-6 space-y-5">
          {/* Geometric Illustration positioned cleanly ABOVE eyebrow */}
          <svg
            className="w-40 sm:w-44 h-auto opacity-65 select-none"
            viewBox="0 0 600 300"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="propat-art" x2="1" y2="1">
                <stop stopColor="#b83b28" />
                <stop offset="1" stopColor="#bd9b7b" />
              </linearGradient>
            </defs>
            <g fill="none" stroke="url(#propat-art)" strokeWidth="20">
              <circle cx="130" cy="150" r="100" />
              <rect
                x="200"
                y="55"
                width="190"
                height="190"
                rx="45"
                transform="rotate(25 295 150)"
              />
              <path d="M400 55L535 150L400 245" />
            </g>
          </svg>

          <div className="space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Start with the product. Trace the granted claims.
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[var(--text-primary)]">
              Start with a product.
              <br />
              <span className="text-[var(--accent-brick)]">
                Find the patent overlap.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-lg leading-relaxed">
              Turn a real product or an idea into a technical feature model.
              Discover closely related granted claims, then explore the evidence
              in both directions.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="pp-btn-primary px-5 py-2.5 rounded-md text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Define your investigation &rarr;
              </button>
              <button
                type="button"
                onClick={handleDemo}
                disabled={loadingDemo}
                className="px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-60"
              >
                {loadingDemo ? "Loading..." : "Explore the fictional example"}
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Name and URL optional &middot; Additional features generated
              automatically &middot; Date scope optional
            </p>
          </div>
        </div>

        {/* Right Preview Card ("PRODUCT OVERLAP DOSSIER / A proposed tracker 01") */}
        <aside
          aria-label="Fictional product overlap example"
          className="lg:col-span-6 bg-[#fbfaf7] border border-[var(--border-color)] rounded-xl p-6 shadow-md space-y-5"
        >
          <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-[var(--text-muted)] border-b border-[var(--border-color)] pb-3">
            <span className="font-semibold">Product Overlap Dossier</span>
            <span className="px-2 py-0.5 rounded bg-[#f6ece2] border border-[#e6d6c7] text-[#9b6a4b] font-semibold">
              Fictional Example
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="w-11 h-11 rounded-xl bg-[#f1eae0] border border-[#e6ddd1] flex items-center justify-center text-lg text-[#a4573b] shrink-0"
              >
                &#9678;
              </div>
              <div>
                <h2 className="text-lg font-bold leading-tight text-[var(--text-primary)]">
                  A proposed tracker
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Optical + inertial sensing &middot; Local processing
                </p>
              </div>
            </div>
            <span className="text-3xl font-light text-stone-300">01</span>
          </div>

          {/* Soft Timeline Strip */}
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 bg-[#f3efe7] rounded-lg px-4 py-3 text-left">
            <div>
              <small className="block text-[10px] text-[var(--text-muted)]">
                Priority
              </small>
              <b className="text-base font-bold text-[var(--text-primary)]">
                2018
              </b>
            </div>
            <span className="text-xs text-[var(--text-muted)]">&rarr;</span>
            <div>
              <small className="block text-[10px] text-[var(--text-muted)]">
                Relevant disclosure
              </small>
              <b className="text-base font-bold text-[var(--text-primary)]">
                2019
              </b>
            </div>
            <span className="text-xs text-[var(--text-muted)]">&rarr;</span>
            <div>
              <small className="block text-[10px] text-[var(--text-muted)]">
                Optional cutoff
              </small>
              <b className="text-base font-bold text-[var(--accent-brick)]">
                2021
              </b>
            </div>
          </div>

          {/* Clean Divider Rows (Claim limitation -> Product feature) */}
          <div className="space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] pb-1">
              Claim limitation &rarr; Product feature
            </div>
            <div className="divide-y divide-[var(--border-color)] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2.5 text-[var(--text-primary)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 inline-block" />
                  Optical sensor
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Declared feature
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2.5 text-[var(--text-primary)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 inline-block" />
                  Inertial sensor
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Declared feature
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2.5 text-[var(--text-primary)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 inline-block" />
                  Local sample processing
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Assumption to inspect
                </span>
              </div>
            </div>
          </div>

          {/* Warm Peach Follow-the-evidence Box */}
          <div className="rounded-lg bg-[#f6ede5] border border-[#ebd9ca] px-4 py-3 text-xs space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#a55c3c] block">
              Follow the evidence
            </span>
            <p className="font-bold text-sm text-[var(--text-primary)]">
              Same features. Two chart directions.
            </p>
            <small className="text-[11px] text-[var(--text-muted)] block">
              Claim &rarr; implementation &middot; Feature &rarr; claim
              limitation
            </small>
          </div>

          <div className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-color)]">
            Authored illustration only &middot; No real product-to-patent
            assertion
          </div>
        </aside>
      </section>

      {/* Rounded Shaded 4-Column Principles Strip */}
      <section
        aria-label="Core principles"
        className="grid grid-cols-2 lg:grid-cols-4 gap-5 bg-[#efece5] border border-[#e3dfd6] rounded-xl px-6 py-4 text-xs"
      >
        <div>
          <strong className="block text-xs font-bold mb-0.5 text-[var(--text-primary)]">
            Existing or conceptual
          </strong>
          <span className="text-[var(--text-muted)]">
            Describe the implementation you want to investigate.
          </span>
        </div>
        <div>
          <strong className="block text-xs font-bold mb-0.5 text-[var(--text-primary)]">
            Features before mapping
          </strong>
          <span className="text-[var(--text-muted)]">
            Your focus plus generated technical architecture.
          </span>
        </div>
        <div>
          <strong className="block text-xs font-bold mb-0.5 text-[var(--text-primary)]">
            Dates under your control
          </strong>
          <span className="text-[var(--text-muted)]">
            A selected cutoff or evidenced feature chronology.
          </span>
        </div>
        <div>
          <strong className="block text-xs font-bold mb-0.5 text-[var(--text-primary)]">
            One connected dossier
          </strong>
          <span className="text-[var(--text-muted)]">
            Mappings, sources, gaps and exclusions together.
          </span>
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section id="workflow" className="space-y-5 scroll-mt-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
              The research sequence
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              From implementation
              <br />
              to claim-level evidence.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
            Use the tool for product-led patent discovery, aggregation research
            or product clearance exploration. The automated workflow keeps the
            proposed implementation, retrieved claims and screening decisions
            connected.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            [
              "01",
              "Describe the implementation",
              "Enter specifications, a public product link or a detailed concept brief. A product name is optional. Add the mechanisms or features you especially want to explore.",
            ],
            [
              "02",
              "Generate the feature model",
              "The engine derives components and technical relationships before it searches patents. Additional generated features sit alongside your focus features; facts, declarations and assumptions remain distinct.",
            ],
            [
              "03",
              "Discover granted overlap",
              "Search the combined product model and focus areas. Verify specific granted claims and compare their limitations with the implementation. Apply optional chronology rules.",
            ],
            [
              "04",
              "Inspect, edit and rerun",
              "Read claim and reverse charts, inspect the sources and understand gaps. Change the brief, focus features or date scope, then rerun discovery using the revised inputs.",
            ],
          ].map(([num, title, desc]) => (
            <article
              key={num}
              className="bg-white border border-[var(--border-color)] rounded-xl p-4 space-y-2"
            >
              <span className="text-xs font-bold text-[var(--accent-brick)] block">
                {num}
              </span>
              <h3 className="font-semibold text-sm">{title}</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Date Scope Section + Cutoff Example Drawer */}
      <section id="date-scope" className="space-y-5 scroll-mt-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
              Define the time boundary
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              Ask the date question
              <br />
              your investigation needs.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
            A product does not need a launch date to be investigated. When time
            matters, select the boundary explicitly and keep priority, relevant
            publication and grant as separate facts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
              No date screen
            </span>
            <h3 className="font-bold">Explore overlap today</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Leave chronology off for a concept or general product assessment.
              No launch date is required. Grant classification, exact claim text
              and cited mapping evidence still matter.
            </p>
          </article>

          <article className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--accent-brick)] block">
              User-entered cutoff
            </span>
            <h3 className="font-bold">Set one research boundary</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Enter a date that applies across the investigation. Priority and
              the verified relevant disclosure must be strictly earlier. A
              same-day publication does not pass.
            </p>
          </article>

          <article className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
              Evidence-derived chronology
            </span>
            <h3 className="font-bold">Use the feature&apos;s launch</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Use a sourced launch date for the specific product version and
              feature. Features introduced at different times can have different
              boundaries. Missing evidence stays unresolved when this screen is
              enabled.
            </p>
          </article>
        </div>

        <details className="bg-white border border-[var(--border-color)] rounded-xl p-4 text-xs">
          <summary className="font-semibold cursor-pointer text-[var(--text-primary)]">
            See a cutoff example: earlier disclosure, later grant
          </summary>
          <div className="mt-3 pt-3 border-t border-[var(--border-color)] grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
                Fictional date example
              </div>
              <h4 className="text-sm font-bold">Cutoff: 24 September 2021</h4>
              <p className="text-[var(--text-muted)]">
                Priority 2018 &rarr; relevant disclosure 2019 &rarr; grant 2022
              </p>
            </div>
            <div className="space-y-1.5 text-[var(--text-muted)]">
              <p>
                <b className="text-[var(--text-primary)]">
                  Earlier-disclosure screen:
                </b>{" "}
                the priority and disclosure dates pass.
              </p>
              <p>
                <b className="text-[var(--text-primary)]">
                  Grant-before-cutoff selected:
                </b>{" "}
                the 2022 grant is excluded.
              </p>
              <p>
                <b className="text-[var(--text-primary)]">
                  Disclosure on 24 September 2021:
                </b>{" "}
                excluded because the boundary is strict.
              </p>
              <p>
                <b className="text-[var(--text-primary)]">
                  Relevant disclosure unverified:
                </b>{" "}
                unresolved; a family date cannot substitute silently.
              </p>
            </div>
          </div>
        </details>

        <p className="text-xs text-[var(--text-muted)]">
          A grant after the boundary does not establish a granted right at that
          earlier time. Date screening and technical overlap are separate
          assessments. Change the scope in the workspace and rerun to
          investigate a different question.
        </p>
      </section>

      {/* Interactive 7-View Switcher */}
      <section id="workspace-guide" className="space-y-5 scroll-mt-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
              Seven views. One investigation.
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              One investigation.
              <br />
              Seven ways to read it.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md">
            Choose a view to see what it explains. The same guidance and
            examples are available inside the workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div
            aria-label="Explore workspace views"
            className="md:col-span-4 space-y-1.5"
          >
            {SEVEN_VIEWS.map((v) => {
              const isSelected = activeViewId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveViewId(v.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium border cursor-pointer transition ${
                    isSelected
                      ? "bg-[#232220] text-white border-[#232220]"
                      : "bg-white text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={
                        isSelected
                          ? "text-stone-400 font-semibold"
                          : "text-[var(--text-muted)] font-semibold"
                      }
                    >
                      {v.num}
                    </span>
                    <span>{v.label}</span>
                  </span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              );
            })}
          </div>

          <article
            aria-live="polite"
            className="md:col-span-8 bg-white border border-[var(--border-color)] rounded-xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
                {activeView.label}
              </div>
              <h3 className="text-xl font-bold">{activeView.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {activeView.desc}
              </p>

              <details
                open
                className="rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] p-3.5 text-xs space-y-2"
              >
                <summary className="font-semibold cursor-pointer text-[var(--text-primary)]">
                  When to use this view &middot; example
                </summary>
                <p className="text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
                  {activeView.whenToUse}
                </p>
                <p className="text-[var(--text-muted)]">{activeView.example}</p>
              </details>
            </div>

            <div>
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="text-xs font-semibold text-[var(--accent-brick)] hover:underline cursor-pointer"
              >
                Open the workspace &rarr;
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section
        id="questions"
        className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start scroll-mt-6"
      >
        <div className="md:col-span-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
            Before you begin
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
            Useful questions.
            <br />
            Clear answers.
          </h2>
        </div>

        <div className="md:col-span-8 space-y-2">
          {FAQS.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-[var(--border-color)] rounded-xl"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full text-left px-4 py-3.5 text-sm font-semibold flex justify-between items-center cursor-pointer"
              >
                <span>{item.q}</span>
                <span className="text-[var(--text-muted)]">
                  {openFaq === idx ? "−" : "+"}
                </span>
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-3.5 text-xs text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-color)] pt-2.5">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Dark Charcoal Final CTA Banner */}
      <section className="bg-[#232220] text-white rounded-xl p-8 text-center space-y-4">
        <div className="text-[11px] uppercase tracking-widest text-stone-400">
          Begin with your implementation
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold">
          Which granted claims overlap your features?
        </h2>
        <p className="text-xs text-stone-300 max-w-lg mx-auto">
          Define a product or concept. Set the scope. Follow the evidence in
          both directions.
        </p>
        <button
          type="button"
          onClick={onOpenWorkspace}
          className="pp-btn-primary px-6 py-2.5 rounded-md text-sm font-semibold cursor-pointer"
        >
          Open ProPat &rarr;
        </button>
      </section>

      {/* Prototype Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-5 text-xs text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#landing-main"
            className="font-bold text-[var(--text-primary)] no-underline"
          >
            ProPat
          </a>
          <span>Product-first patent discovery and assessment.</span>
        </div>
        <small className="text-[11px]">
          Technical overlap and chronology screening &middot; No legal clearance
          or infringement finding
        </small>
        <a
          href="#landing-main"
          className="hover:text-[var(--text-primary)] underline"
        >
          Back to top &uarr;
        </a>
      </footer>
    </div>
  );
}
