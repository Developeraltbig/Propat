export const MAX_FOCUS_FEATURES = Infinity;
export const MIN_DESCRIPTION_CHARS = 30;
export const MIN_MODEL_FEATURES = 1;
export const MAX_MODEL_FEATURES = Infinity;
export const MAX_CANDIDATES = Infinity;
export const MAX_SOURCES = Infinity;

export function isValidPublicHttpsUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password || parsed.port) return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.endsWith(".local") ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return host.includes(".");
  } catch {
    return false;
  }
}

export function normalizeSearchInput(raw = {}) {
  const productKind = raw.productKind === "existing" ? "existing" : "concept";
  return {
    product: typeof raw.product === "string" ? raw.product.trim() : "",
    version: typeof raw.version === "string" ? raw.version.trim() : "",
    url:
      productKind === "existing" && typeof raw.url === "string"
        ? raw.url.trim()
        : "",
    specifications:
      typeof raw.specifications === "string" ? raw.specifications.trim() : "",
    features: Array.isArray(raw.features)
      ? raw.features
          .map((f) => (typeof f === "string" ? f.trim() : ""))
          .filter(Boolean)
      : [],
    productKind,
    chronologyEnabled: Boolean(raw.chronologyEnabled),
    cutoffMode: raw.cutoffMode === "feature" ? "feature" : "manual",
    cutoffDate: typeof raw.cutoffDate === "string" ? raw.cutoffDate.trim() : "",
    grantBeforeLaunch: Boolean(raw.grantBeforeLaunch),
  };
}

export function validateSearchInput(raw) {
  const input = normalizeSearchInput(raw);
  const errors = [];

  const hasShape =
    typeof raw?.product === "string" &&
    typeof raw?.version === "string" &&
    typeof raw?.url === "string" &&
    typeof raw?.specifications === "string" &&
    Array.isArray(raw?.features);

  if (!hasShape) {
    errors.push(
      "product, version, url, specifications strings and features array are structurally required.",
    );
  }
  if (input.url && !isValidPublicHttpsUrl(input.url)) {
    errors.push(
      "Product URL must be a public HTTPS URL without credentials or custom port.",
    );
  }
  if (input.features.length > MAX_FOCUS_FEATURES) {
    errors.push(`At most ${MAX_FOCUS_FEATURES} focus features are accepted.`);
  }
  if (input.productKind === "concept") {
    if (input.specifications.length < MIN_DESCRIPTION_CHARS) {
      errors.push(
        `A concept brief requires at least ${MIN_DESCRIPTION_CHARS} description characters.`,
      );
    }
  } else if (
    !input.product &&
    !input.url &&
    input.specifications.length < MIN_DESCRIPTION_CHARS
  ) {
    errors.push(
      `An unnamed product without a URL requires at least ${MIN_DESCRIPTION_CHARS} description characters.`,
    );
  }
  if (
    input.chronologyEnabled &&
    input.cutoffMode === "manual" &&
    !/^\d{4}-\d{2}-\d{2}$/.test(input.cutoffDate)
  ) {
    errors.push("Manual cutoff mode requires a valid YYYY-MM-DD cutoffDate.");
  }

  return { valid: errors.length === 0, errors, input };
}
