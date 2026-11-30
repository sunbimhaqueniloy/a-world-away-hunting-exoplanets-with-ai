// The contract between frontend and backend. These are PROPOSED shapes:
// agree on them with whoever writes the FastAPI side.
import type { TransitParams } from "../simulation/transit";

export interface PredictionRequest {
  parameters: TransitParams;
}

export interface PredictionResponse {
  label: "CONFIRMED" | "CANDIDATE" | "FALSE_POSITIVE" | null;
  confidence: number | null; // 0 to 1, triage confidence only
  modelVersion: string;
  message: string;
}

export interface ApiClient {
  predict(request: PredictionRequest): Promise<PredictionResponse>;
}
