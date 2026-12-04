import React from "react";
import { useWorkspace } from "../context/WorkspaceContext.jsx";

export default function BriefForm() {
  const {
    input,
    setInput,
    featuresText,
    setFeaturesText,
    jobState,
    // loadDemo,
    runSearch,
  } = useWorkspace();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        runSearch();
      }}
      className="bg-white border border-[var(--border-color)] rounded-xl p-5 mb-4 space-y-4"
    >
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-base font-bold">1. Product or Concept Brief</h2>
        {/* <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => loadDemo("concept")}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Load Fictional Concept Demo
          </button>
          <button
            type="button"
            onClick={() => loadDemo("existing")}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Load Fictional Product Demo
          </button>
        </div> */}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            Type
          </label>
          <select
            className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
            value={input.productKind}
            onChange={(e) => {
              const nextKind = e.target.value;
              setInput({
                ...input,
                productKind: nextKind,
                url: nextKind === "concept" ? "" : input.url,
              });
            }}
          >
            <option value="concept">Conceptual Design</option>
            <option value="existing">Existing Product</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            Product Name / Model (optional if brief &ge; 30 chars)
          </label>
          <input
            className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
            value={input.product}
            onChange={(e) => setInput({ ...input, product: e.target.value })}
          />
        </div>

        {input.productKind === "existing" && (
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Public HTTPS Product URL (optional)
            </label>
            <input
              className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
              placeholder="https://..."
              value={input.url}
              onChange={(e) => setInput({ ...input, url: e.target.value })}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            Specifications / Conceptual Brief (&ge; 30 chars for concepts)
          </label>
          <textarea
            rows={3}
            className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
            value={input.specifications}
            onChange={(e) =>
              setInput({ ...input, specifications: e.target.value })
            }
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            Optional Focus Features (max 6, one per line)
          </label>
          <textarea
            rows={3}
            className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={jobState.running}
          className="pp-btn-primary px-4 py-2 rounded-md text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {jobState.running
            ? jobState.stage
            : "Generate Features & Run Investigation"}
        </button>
        {jobState.error && (
          <span className="text-xs font-semibold text-[var(--accent-brick)]">
            {jobState.error}
          </span>
        )}
      </div>
    </form>
  );
}
