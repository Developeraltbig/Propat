import React, { useEffect, useRef, useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext.jsx";
import { propatApi } from "../api/propatApi.js";

export default function BriefForm() {
  const {
    input,
    setInput,
    featuresText,
    setFeaturesText,
    jobState,
    runSearch,
  } = useWorkspace();

  const [fetchingName, setFetchingName] = useState(false);
  const lastFetchedUrlRef = useRef("");
  const isExisting = input.productKind === "existing";

  const handleTypeChange = (nextKind) => {
    lastFetchedUrlRef.current = "";
    if (nextKind === "existing") {
      setInput((prev) => ({
        ...prev,
        productKind: "existing",
        specifications: "",
      }));
      setFeaturesText("");
    } else {
      setInput((prev) => ({
        ...prev,
        productKind: "concept",
        url: "",
      }));
    }
  };

  useEffect(() => {
    if (!isExisting) return;
    const trimmedUrl = String(input.url || "").trim();
    if (!/^https:\/\/[^/\s]+\.[^/\s]+/i.test(trimmedUrl)) return;
    if (lastFetchedUrlRef.current === trimmedUrl) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setFetchingName(true);
      try {
        const data = await propatApi.getProductMeta(trimmedUrl);
        if (!cancelled && data?.productName) {
          lastFetchedUrlRef.current = trimmedUrl;
          setInput((prev) => ({
            ...prev,
            product: data.productName,
          }));
        }
      } catch {
        // Silent fallback: user can still submit URL directly or type name
      } finally {
        if (!cancelled) setFetchingName(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isExisting, input.url, setInput]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        runSearch();
      }}
      className="bg-white border border-[var(--border-color)] rounded-xl p-5 mb-4 space-y-4"
    >
      <div>
        <h2 className="text-base font-bold">1. Product or Concept Brief</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            Type
          </label>
          <select
            className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
            value={input.productKind}
            onChange={(e) => handleTypeChange(e.target.value)}
          >
            <option value="concept">Conceptual Design</option>
            <option value="existing">Existing Product</option>
          </select>
        </div>

        {isExisting ? (
          /* Existing Product: URL sits in the top-right slot (where Name was) */
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Public HTTPS Product URL
            </label>
            <input
              type="url"
              required
              className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
              placeholder="https://..."
              value={input.url}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, url: e.target.value }))
              }
            />
          </div>
        ) : (
          /* Conceptual Design: Name stays in the top-right slot */
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Product Name / Model (optional if brief &ge; 30 chars)
            </label>
            <input
              className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
              placeholder="Optional"
              value={input.product}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, product: e.target.value }))
              }
            />
          </div>
        )}

        {/* Next line for Existing Product: Product Name auto-fills from the URL */}
        {isExisting && (
          <div className="md:col-span-2 space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                Product Name / Model (auto-filled from link)
              </label>
              {fetchingName && (
                <span className="text-[11px] text-[var(--accent-brick)] font-medium">
                  Fetching product name...
                </span>
              )}
            </div>
            <input
              className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-[var(--bg-page)]"
              placeholder={
                fetchingName
                  ? "Fetching from URL..."
                  : "Automatically filled after entering URL"
              }
              value={input.product}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, product: e.target.value }))
              }
            />
          </div>
        )}
      </div>

      {!isExisting && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Conceptual Brief (&ge; 30 chars)
            </label>
            <textarea
              rows={3}
              required
              minLength={30}
              className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
              placeholder="Describe how your proposed product works (minimum 30 characters)..."
              value={input.specifications}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  specifications: e.target.value,
                }))
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Optional Focus Features (one per line)
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 text-sm border border-[var(--border-color)] rounded-md bg-white"
              placeholder="Optional — leave blank to auto-generate all features"
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
            />
          </div>
        </div>
      )}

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
