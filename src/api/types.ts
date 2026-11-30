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

export type ExoplanetLabel =
  | "Confirmed Exoplanet"
  | "Planetary Candidate"
  | "False Positive";

export interface LabPredictionRequest {
  period_days: number;
  duration_hours: number;
  depth_ppm: number;
  planet_radius_earth: number;
  star_radius_solar: number;
  star_teff_k: number;
  star_mass_solar: number;
}

export interface LabTopFeature {
  feature: string;
  contribution: number;
}

export interface LabPredictionResponse {
  model_name: string;
  model_version: string;
  label: ExoplanetLabel;
  confidence: number;
  class_probabilities: Record<ExoplanetLabel, number>;
  model_test_accuracy: number;
  model_test_macro_f1: number;
  top_features: LabTopFeature[];
  flags: string[];
  disclaimer: string;
}

export interface ApiClient {
  predict(request: PredictionRequest): Promise<PredictionResponse>;
  predictLab(request: LabPredictionRequest): Promise<LabPredictionResponse>;
}
