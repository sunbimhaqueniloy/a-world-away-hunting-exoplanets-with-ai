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
};
