import type { ApiClient, LabPredictionResponse, PredictionResponse } from "./types";

function extractFastApiError(rawBody: string, status: number, statusText: string): string {
  const fallback = `Prediction failed (HTTP ${status}${statusText ? ` ${statusText}` : ""})`;
  if (!rawBody.trim()) return fallback;

  try {
    const parsed = JSON.parse(rawBody) as { detail?: unknown };
    if (typeof parsed?.detail === "string" && parsed.detail.trim()) {
      return parsed.detail;
    }
    if (Array.isArray(parsed?.detail) && parsed.detail.length > 0) {
      const messages = parsed.detail
        .map((item) => {
          if (typeof item !== "object" || item === null) return null;
          const entry = item as { loc?: unknown; msg?: unknown };
          const loc = Array.isArray(entry.loc)
            ? entry.loc.filter((part) => part !== "body").join(".")
            : "";
          const msg = typeof entry.msg === "string" ? entry.msg : "";
          if (loc && msg) return `${loc}: ${msg}`;
          return msg || loc || null;
        })
        .filter((m): m is string => Boolean(m));
      if (messages.length > 0) {
        return `Validation error: ${messages.join("; ")}`;
      }
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function isValidLabResponse(data: unknown): data is LabPredictionResponse {
  if (typeof data !== "object" || data === null) return false;
  const obj = data as Record<string, unknown>;
  return (
    typeof obj.model_name === "string" &&
    typeof obj.model_version === "string" &&
    typeof obj.label === "string" &&
    typeof obj.confidence === "number" &&
    typeof obj.class_probabilities === "object" &&
    obj.class_probabilities !== null &&
    typeof obj.model_test_accuracy === "number" &&
    typeof obj.model_test_macro_f1 === "number" &&
    Array.isArray(obj.top_features) &&
    Array.isArray(obj.flags) &&
    typeof obj.disclaimer === "string"
  );
}

export const httpClient: ApiClient = {
  async predict(request) {
    const res = await fetch("/api/predictions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error(`Prediction failed (HTTP ${res.status})`);
    return (await res.json()) as PredictionResponse;
  },

  async predictLab(request) {
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    const rawBody = await res.text();
    if (!res.ok) {
      throw new Error(extractFastApiError(rawBody, res.status, res.statusText));
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      throw new Error("Backend returned an invalid JSON prediction response.");
    }

    if (!isValidLabResponse(parsed)) {
      throw new Error("Backend returned an unexpected prediction response format.");
    }

    return parsed;
  },
};
