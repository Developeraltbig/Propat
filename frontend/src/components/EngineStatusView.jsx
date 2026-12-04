import React from "react";

export default function EngineStatusView({ capabilities, workspace }) {
  return (
    <div className="bg-white border border-[var(--border-color)] rounded-xl p-5 space-y-2 text-sm">
      <h3 className="text-base font-bold">Engine &amp; Storage Provenance</h3>
      <p>
        <strong>Live Research Configured:</strong>{" "}
        {capabilities?.research?.configured
          ? "Yes"
          : "No (requires server-side GEMINI_API_KEY & SERPAPI_KEY)"}
      </p>
      <p>
        <strong>Provider Stack:</strong>{" "}
        {workspace?.automation?.provider ||
          capabilities?.research?.provider ||
          "Not configured"}
      </p>
      <p>
        <strong>Model:</strong>{" "}
        {workspace?.automation?.model ||
          capabilities?.research?.model ||
          "Not configured"}
      </p>
      <p>
        <strong>Storage:</strong> {capabilities?.storage?.label || "Unknown"}
      </p>
      <p>
        <strong>Workspace Type:</strong>{" "}
        {workspace?.fictional
          ? "Authored Fictional Example"
          : "Live Investigation"}
      </p>
    </div>
  );
}
