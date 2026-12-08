import React, { useEffect, useState, useCallback } from "react";
import { propatApi } from "../api/propatApi.js";

const EMPTY_FORM = {
  id: null,
  key: "",
  serviceType: "gemini",
  title: "",
  description: "",
  promptText: "",
  isActive: true,
};

function serviceBadgeStyle(serviceType) {
  if (serviceType === "gemini")
    return "bg-indigo-50 text-indigo-800 border-indigo-200";
  if (serviceType === "exa")
    return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (serviceType === "serpapi")
    return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-stone-100 text-stone-800 border-stone-200";
}

export default function AdminPromptsPanel({ onClose }) {
  const [items, setItems] = useState([]);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await propatApi.getAdminPrompts(
        serviceFilter === "all" ? "" : serviceFilter,
      );
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [serviceFilter]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  const startCreate = () => {
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setMessage("");
    setError("");
  };

  const startEdit = (item) => {
    setForm({
      id: item.id,
      key: item.key,
      serviceType: item.serviceType,
      title: item.title,
      description: item.description || "",
      promptText: item.promptText || "",
      isActive: Boolean(item.isActive),
    });
    setFormOpen(true);
    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      if (form.id) {
        await propatApi.updateAdminPrompt(form.id, {
          serviceType: form.serviceType,
          title: form.title,
          description: form.description,
          promptText: form.promptText,
          isActive: form.isActive,
        });
        setMessage("Prompt updated in MongoDB.");
      } else {
        await propatApi.createAdminPrompt({
          key: form.key,
          serviceType: form.serviceType,
          title: form.title,
          description: form.description,
          promptText: form.promptText,
          isActive: form.isActive,
        });
        setMessage("New prompt created in MongoDB.");
      }
      setFormOpen(false);
      setForm(EMPTY_FORM);
      await loadPrompts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    setError("");
    try {
      await propatApi.updateAdminPrompt(item.id, { isActive: !item.isActive });
      await loadPrompts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (item) => {
    setError("");
    setMessage("");
    try {
      await propatApi.deleteAdminPrompt(item.id);
      setMessage(`Deleted prompt "${item.title}".`);
      await loadPrompts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await propatApi.resetAdminPrompts();
      setMessage("Default prompts restored.");
      await loadPrompts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-white border border-[var(--accent-brick)]/40 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Admin Prompt Manager (Dynamic CRUD)
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Manage prompts by service type (Gemini, Exa, SerpApi, Product Meta).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={startCreate}
            className="pp-btn-primary px-3 py-1.5 rounded-md font-semibold cursor-pointer"
          >
            + Add Prompt
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-md border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Restore Defaults
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md border border-[var(--border-color)] cursor-pointer hover:bg-[var(--bg-subtle)]"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Service Type Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        {["all", "gemini", "exa", "serpapi", "product_meta"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setServiceFilter(st)}
            className={`px-3 py-1 rounded-md border cursor-pointer uppercase font-semibold text-[11px] ${
              serviceFilter === st
                ? "bg-[#232220] text-white border-[#232220]"
                : "bg-[var(--bg-page)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      {message && (
        <p className="text-xs text-emerald-700 font-medium">{message}</p>
      )}

      {/* Create / Edit Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] space-y-3 text-xs"
        >
          <div className="font-bold text-sm">
            {form.id ? `Edit Prompt (${form.key})` : "Create New Prompt"}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Service Type</label>
              <select
                value={form.serviceType}
                onChange={(e) =>
                  setForm({ ...form, serviceType: e.target.value })
                }
                className="w-full px-2.5 py-2 rounded-md border border-[var(--border-color)] bg-white"
              >
                <option value="gemini">gemini</option>
                <option value="exa">exa</option>
                <option value="serpapi">serpapi</option>
                <option value="product_meta">product_meta</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">
                Prompt Key {form.id && "(locked)"}
              </label>
              <input
                type="text"
                required
                disabled={Boolean(form.id)}
                value={form.key}
                onChange={(e) => setForm({ ...form, key: e.target.value })}
                placeholder="e.g. exa_custom_prompt"
                className="w-full px-3 py-2 rounded-md border border-[var(--border-color)] bg-white disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Readable prompt name"
                className="w-full px-3 py-2 rounded-md border border-[var(--border-color)] bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Where this prompt is used & placeholders"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-color)] bg-white"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Prompt Text</label>
            <textarea
              rows={5}
              value={form.promptText}
              onChange={(e) => setForm({ ...form, promptText: e.target.value })}
              placeholder="Enter prompt or query text..."
              className="w-full p-3 rounded-md border border-[var(--border-color)] bg-white leading-relaxed"
            />
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (used by service)
          </label>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="pp-btn-primary px-4 py-2 rounded-md font-semibold cursor-pointer disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : form.id
                  ? "Update Prompt"
                  : "Create Prompt"}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3.5 py-2 rounded-md border border-[var(--border-color)] bg-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Prompts Table / List */}
      {loading ? (
        <div className="text-xs text-[var(--text-muted)]">
          Loading prompts...
        </div>
      ) : items.length === 0 ? (
        <div className="text-xs text-[var(--text-muted)] py-4 text-center border border-dashed border-[var(--border-color)] rounded-lg">
          No prompts found for this service type.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] rounded-xl overflow-hidden">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 space-y-2 bg-white hover:bg-[var(--bg-page)]/50"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${serviceBadgeStyle(
                        item.serviceType,
                      )}`}
                    >
                      {item.serviceType}
                    </span>
                    <strong className="text-sm text-[var(--text-primary)]">
                      {item.title}
                    </strong>
                    <code className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                      {item.key}
                    </code>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                        item.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-stone-100 text-stone-500 border-stone-200"
                      }`}
                    >
                      {item.isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="px-2.5 py-1 rounded border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] font-medium cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className="px-2.5 py-1 rounded border border-[var(--border-color)] bg-white hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    {item.isActive ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="px-2.5 py-1 rounded border border-[var(--border-color)] text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <pre className="text-xs whitespace-pre-wrap font-sans p-2.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] text-[var(--text-primary)]">
                {item.promptText || "(empty)"}
              </pre>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
