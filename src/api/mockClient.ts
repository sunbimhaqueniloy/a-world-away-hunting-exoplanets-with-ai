import type { ApiClient } from "./types";

// Deliberately returns no label or score, so it can't be mistaken for a model result.
export const mockClient: ApiClient = {
  async predict() {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      label: null,
      confidence: null,
      modelVersion: "mock",
      message: "Mock response: no model is connected.",
    };
  },

  async predictLab() {
    await new Promise((resolve) => setTimeout(resolve, 250));
    throw new Error(
      "Mock mode is active: real ML inference requires the FastAPI backend (set VITE_USE_MOCK=false and start uvicorn on port 8000)."
    );
  },
};
