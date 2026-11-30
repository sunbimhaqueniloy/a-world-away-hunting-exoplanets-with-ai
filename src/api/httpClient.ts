import type { ApiClient, PredictionResponse } from "./types";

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
};
