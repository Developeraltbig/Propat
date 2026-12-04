import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext.jsx";

const SEVEN_VIEWS = [
  {
    id: "shortlist",
    label: "Shortlist",
    title: "Which granted claims deserve closer attention?",
    desc: "Close granted-claim candidates that passed the close-match gate and active date rules. Shows product-fit score, feature-fit score, element support percentage, and source-backed rationales.",
    cta: "Open the workspace",
  },
  {
    id: "features",
    label: "Generated feature model",
    title: "What architecture was searched before patent discovery?",
    desc: "Inspect all user focus features and automatically generated mechanisms in Cards or Table mode, with documented, declared, or inferred provenance preserved.",
    cta: "Explore feature model",
  },
  {
    id: "claim-charts",
    label: "Claim charts",
    title: "Exact limitations mapped to cited implementation.",
    desc: "Read claim-to-product limitation tables with verbatim claim text, source locators, and supported/inferred/missing/contradicted findings—plus Consolidated Feature Map mode.",
    cta: "Inspect claim charts",
  },
  {
    id: "reverse-charts",
    label: "Reverse charts",
    title: "Retained patent limitations grouped by product feature.",
    desc: "See which product features trigger multiple claim limitations and which features remain unmapped.",
    cta: "View reverse charts",
  },
  {
    id: "unresolved",
    label: "Unresolved",
    title: "Close candidates with missing facts or conflicting dates.",
    desc: "Unknown relevant disclosure provenance or missing feature launch dates stay visible here rather than passing silently.",
    cta: "Review unresolved",
  },
  {
    id: "excluded",
    label: "Screening exclusions",
    title: "Close candidates that failed active date rules.",
    desc: "Strict boundary enforcement: same-day priority or disclosure dates are excluded with explicit reasons.",
    cta: "Check exclusions",
  },
  {
    id: "sources",
    label: "Sources",
    title: "Expandable evidence register with passages and locators.",
    desc: "Every public product page, retrieved patent record, and declared concept brief stays inspectable.",
    cta: "Browse sources",
  },
];

const FAQS = [
  {
    q: "Can I investigate a product that does not exist yet?",
    a: "Yes. Select Conceptual Design and enter at least 30 characters describing the architecture. No product name, URL, or launch date is required.",
  },
  {
    q: "Can I change the scope after seeing the results?",
    a: "Yes. Changing date screening filters re-screens already retrieved candidates instantly; editing the product brief and rerunning builds a fresh feature model and new discovery.",
  },
  {
    q: "Will every overlapping patent appear?",
    a: "No. ProPat bounds automated research to close granted candidates and omits weak matches. An empty result does not establish clearance or absence of patents.",
  },
  {
    q: "Is there a human-review queue in this workflow?",
    a: "No. Feature modelling, patent discovery, evidence verification, and claim mapping run automatically end to end.",
  },
  {
    q: "Can I explore the fictional example without logging in?",
    a: "Yes. Click Explore the fictional example to inspect sample features, claim charts, and date screening right away. Sign in is only required to run live investigations.",
  },
];

export default function LandingPage({ onOpenWorkspace }) {
  const { loadDemo } = useWorkspace();
  const [activeViewId, setActiveViewId] = useState("shortlist");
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
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
            Start with the product · Find granted patent overlap
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-[var(--text-primary)]">
            Start with a product.
            <br />
            Find the patent overlap.
          </h1>
          <p className="text-base text-[var(--text-muted)] max-w-xl leading-relaxed">
            Turn a real product or an early concept into a structured technical
            feature model first. Discover closely related granted patent claims,
            then inspect source-backed limitation evidence in both chart
            directions.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={onOpenWorkspace}
              className="pp-btn-primary px-5 py-2.5 rounded-md text-sm font-semibold cursor-pointer"
            >
              Define your investigation &rarr;
            </button>
            <button
              type="button"
              onClick={handleDemo}
              disabled={loadingDemo}
              className="px-5 py-2.5 rounded-md text-sm font-medium border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-60"
            >
              {loadingDemo ? "Loading..." : "Explore the fictional example"}
            </button>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Name &amp; URL optional · Automated patent overlap analysis ·
            Technical screening, not FTO
          </p>
        </div>

        {/* Right Preview Card ("A proposed tracker 01") */}
        <div className="lg:col-span-5 bg-white border border-[var(--border-color)] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] border-b border-[var(--border-color)] pb-2">
            <span className="uppercase tracking-wider font-semibold">
              Concept Preview
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--status-warn-bg)] text-[var(--text-primary)] font-medium">
              Fictional Example
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <h3 className="text-lg font-bold">A proposed tracker</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Optical sensing + motion correction
              </p>
            </div>
            <span className="text-2xl font-light text-[var(--text-muted)]">
              01
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center bg-[var(--bg-page)] border border-[var(--border-color)] rounded-lg p-3">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Priority</div>
              <div className="font-semibold">2018</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Disclosure</div>
              <div className="font-semibold">2019</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Cutoff</div>
              <div className="font-semibold text-[var(--accent-brick)]">
                2021
              </div>
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between p-2 rounded bg-[var(--status-ok-bg)] border border-[var(--border-color)]">
              <span>Dual-wavelength optical sensor</span>
              <span className="font-semibold">Declared</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-[var(--status-ok-bg)] border border-[var(--border-color)]">
              <span>Inertial motion cancellation</span>
              <span className="font-semibold">Generated</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-[var(--status-warn-bg)] border border-[var(--border-color)]">
              <span>Local DSP power-gating</span>
              <span className="font-semibold">Inferred gap</span>
            </div>
          </div>
          <div className="text-xs text-[var(--text-muted)] pt-1 border-t border-[var(--border-color)]">
            Same features. Two chart directions + consolidated map.
          </div>
        </div>
      </section>

      {/* 4-column Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[var(--border-color)] py-5 text-xs">
        <div>
          <strong className="block text-sm mb-1">Existing or conceptual</strong>
          <span className="text-[var(--text-muted)]">
            Investigate shipped products or pre-launch concepts.
          </span>
        </div>
        <div>
          <strong className="block text-sm mb-1">
            Features before mapping
          </strong>
          <span className="text-[var(--text-muted)]">
            Generate architecture before searching patent claims.
          </span>
        </div>
        <div>
          <strong className="block text-sm mb-1">
            Dates under your control
          </strong>
          <span className="text-[var(--text-muted)]">
            Optional cutoff or feature-level launch screening.
          </span>
        </div>
        <div>
          <strong className="block text-sm mb-1">
            One connected workspace
          </strong>
          <span className="text-[var(--text-muted)]">
            Claims, features, sources, and exports linked.
          </span>
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section id="workflow" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">
            From implementation
            <br />
            to claim-level evidence.
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-md">
            Feature generation runs first, followed by granted patent retrieval
            and claim limitation mapping.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            [
              "01",
              "Define the implementation",
              "Provide a product name, public HTTPS URL, specs, or conceptual brief plus optional focus features.",
            ],
            [
              "02",
              "Generate the feature model",
              "Expand into components, mechanisms, inputs, and outputs while preserving inferred assumptions.",
            ],
            [
              "03",
              "Discover granted overlap",
              "Retrieve granted claims, map limitations, and enforce the close-match evidence gate.",
            ],
            [
              "04",
              "Inspect, edit and rerun",
              "Filter retrieved results instantly, or edit the brief and rerun full modelling and discovery.",
            ],
          ].map(([num, title, desc]) => (
            <div
              key={num}
              className="bg-white border border-[var(--border-color)] rounded-lg p-4 space-y-2"
            >
              <div className="text-xs font-bold text-[var(--accent-brick)]">
                {num}
              </div>
              <h3 className="font-semibold text-sm">{title}</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Date Options */}
      <section id="date-scope" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">
            Ask the date question
            <br />
            your investigation needs.
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-md">
            A product does not need a launch date to be investigated. When
            enabled, priority and verified disclosure must strictly precede the
            boundary.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[var(--border-color)] rounded-lg p-5 space-y-2">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
              No date screen
            </div>
            <h3 className="font-bold">Explore overlap today</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Ideal for early concepts or clearance exploration. Grant status,
              exact claim text, and evidence remain required.
            </p>
          </div>
          <div className="bg-white border border-[var(--border-color)] rounded-lg p-5 space-y-2">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--accent-brick)]">
              Entered cutoff
            </div>
            <h3 className="font-bold">Set one research boundary</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Apply one date across the run (e.g., 2021-09-24). Same-day
              disclosures fail strict precedence.
            </p>
          </div>
          <div className="bg-white border border-[var(--border-color)] rounded-lg p-5 space-y-2">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
              Feature chronology
            </div>
            <h3 className="font-bold">Use the feature&apos;s launch</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Screen against cited feature-level launch dates. Missing launch
              evidence remains unresolved.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 7-View Switcher */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">
            One investigation.
            <br />
            Seven ways to read it.
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-md">
            Choose a view to preview what it surfaces inside the workspace.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-4 space-y-1.5">
            {SEVEN_VIEWS.map((v) => (
              <button
                key={v.id}
                onClick={() => setActiveViewId(v.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-md text-xs font-medium border cursor-pointer transition ${
                  activeViewId === v.id
                    ? "bg-[var(--text-primary)] text-white border-[var(--text-primary)]"
                    : "bg-white text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="md:col-span-8 bg-white border border-[var(--border-color)] rounded-lg p-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brick)]">
                {activeView.label}
              </div>
              <h3 className="text-xl font-bold">{activeView.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {activeView.desc}
              </p>
            </div>
            <div className="pt-6">
              <button
                onClick={onOpenWorkspace}
                className="pp-btn-primary px-4 py-2 rounded-md text-xs font-semibold cursor-pointer"
              >
                {activeView.cta} &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-4">
          <h2 className="text-2xl font-bold">
            Useful questions.
            <br />
            Clear answers.
          </h2>
        </div>
        <div className="md:col-span-8 space-y-2">
          {FAQS.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-[var(--border-color)] rounded-lg"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full text-left px-4 py-3 text-sm font-semibold flex justify-between items-center cursor-pointer"
              >
                <span>{item.q}</span>
                <span className="text-[var(--text-muted)]">
                  {openFaq === idx ? "−" : "+"}
                </span>
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-3 text-xs text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-color)] pt-2">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Dark Charcoal CTA Banner */}
      <section className="bg-[var(--text-primary)] text-white rounded-xl p-8 text-center space-y-4">
        <div className="text-xs uppercase tracking-wider text-stone-400">
          Ready when you are
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold">
          Which granted claims overlap your features?
        </h2>
        <p className="text-xs text-stone-300 max-w-lg mx-auto">
          Define a product or conceptual brief, generate the feature model, and
          inspect claim correspondence with cited passages.
        </p>
        <button
          onClick={onOpenWorkspace}
          className="pp-btn-primary px-6 py-2.5 rounded-md text-sm font-semibold cursor-pointer"
        >
          Open the tool &rarr;
        </button>
      </section>
    </div>
  );
}
