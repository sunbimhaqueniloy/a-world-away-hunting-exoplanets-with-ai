import { halfTransitPhase, type TransitParams } from "../simulation/transit";
import type { FeatureValues } from "./featureSpec";
import { clamp } from "./sliderScale";

export interface PredictionVisualizationModel {
  transitParams: TransitParams;
  observedHalfPhase: number;
  modelHalfPhase: number;
  depthFraction: number;
  starColor: string;
  starRadiusPx: number;
  periodSpeedFactor: number;
  impliedDepthPpm: number;
  depthMismatch: boolean;
  durationCapped: boolean;
  renderingClamped: boolean;
}

interface ColorStop {
  teff: number;
  rgb: [number, number, number];
}

// Anchored around 5780 K = #fbbf24 (251, 191, 36) to match the existing Simulation star color.
const STAR_COLOR_STOPS: ColorStop[] = [
  { teff: 2000, rgb: [255, 107, 74] },
  { teff: 3500, rgb: [255, 157, 92] },
  { teff: 4800, rgb: [255, 184, 77] },
  { teff: 5780, rgb: [251, 191, 36] },
  { teff: 7000, rgb: [254, 243, 199] },
  { teff: 9500, rgb: [224, 242, 254] },
  { teff: 20000, rgb: [147, 197, 253] },
  { teff: 50000, rgb: [96, 165, 250] },
];

export function temperatureToStarColor(teffK: number): string {
  const teff = Number.isFinite(teffK) ? teffK : 5780;
  if (teff <= STAR_COLOR_STOPS[0].teff) {
    const [r, g, b] = STAR_COLOR_STOPS[0].rgb;
    return `rgb(${r}, ${g}, ${b})`;
  }
  const last = STAR_COLOR_STOPS[STAR_COLOR_STOPS.length - 1];
  if (teff >= last.teff) {
    const [r, g, b] = last.rgb;
    return `rgb(${r}, ${g}, ${b})`;
  }

  for (let i = 0; i < STAR_COLOR_STOPS.length - 1; i++) {
    const a = STAR_COLOR_STOPS[i];
    const b = STAR_COLOR_STOPS[i + 1];
    if (teff >= a.teff && teff <= b.teff) {
      const t = (teff - a.teff) / (b.teff - a.teff);
      const r = Math.round(a.rgb[0] + t * (b.rgb[0] - a.rgb[0]));
      const g = Math.round(a.rgb[1] + t * (b.rgb[1] - a.rgb[1]));
      const bl = Math.round(a.rgb[2] + t * (b.rgb[2] - a.rgb[2]));
      return `rgb(${r}, ${g}, ${bl})`;
    }
  }
  return "#fbbf24";
}

export function buildPredictionVisualization(values: FeatureValues): PredictionVisualizationModel {
  const renderingClamped =
    values.period_days <= 0 ||
    values.duration_hours <= 0 ||
    values.depth_ppm < 0 ||
    values.depth_ppm > 1_000_000 ||
    values.planet_radius_earth <= 0 ||
    values.star_radius_solar <= 0 ||
    values.star_mass_solar <= 0;

  const safePeriod = values.period_days > 0 ? values.period_days : 0.1;
  const safeDuration = values.duration_hours > 0 ? values.duration_hours : 0.05;
  const safeDepthPpm = clamp(values.depth_ppm, 0, 1_000_000);
  const safePlanetRadius = values.planet_radius_earth > 0 ? values.planet_radius_earth : 0.1;
  const safeStarRadius = values.star_radius_solar > 0 ? values.star_radius_solar : 0.05;
  const safeStarMass = values.star_mass_solar > 0 ? values.star_mass_solar : 0.05;

  const transitParams: TransitParams = {
    starRadius: safeStarRadius,
    starMass: safeStarMass,
    planetRadius: safePlanetRadius,
    periodDays: safePeriod,
    impact: 0, // Central transit assumed; impact parameter is not one of the 7 ML features.
  };

  const rawHalfPhase = safeDuration / (2 * safePeriod * 24);
  const durationCapped = rawHalfPhase > 0.25;
  const observedHalfPhase = clamp(rawHalfPhase, 1e-6, 0.25);
  const modelHalfPhase = halfTransitPhase(transitParams);

  const depthFraction = safeDepthPpm / 1_000_000;
  const k = safePlanetRadius / (safeStarRadius * 109.1);
  const impliedDepthPpm = k * k * 1_000_000;
  const depthMismatch =
    safeDepthPpm > 0 &&
    (Math.abs(impliedDepthPpm - safeDepthPpm) / Math.max(safeDepthPpm, 1) > 0.25);

  const starColor = temperatureToStarColor(values.star_teff_k);
  const starRadiusPx = clamp(Math.round(64 * Math.pow(safeStarRadius, 0.25)), 24, 104);
  const periodSpeedFactor = clamp(Math.pow(5.721 / safePeriod, 0.15), 0.55, 1.8);

  return {
    transitParams,
    observedHalfPhase,
    modelHalfPhase,
    depthFraction,
    starColor,
    starRadiusPx,
    periodSpeedFactor,
    impliedDepthPpm,
    depthMismatch,
    durationCapped,
    renderingClamped,
  };
}

/**
 * Aligns the visual planet crossing in OrbitView with the observed transit duration
 * shown in LightCurve without altering the underlying TransitParams.
 */
export function mapObservedPhaseToOrbitPhase(
  phase: number,
  observedHalfPhase: number,
  modelHalfPhase: number
): number {
  if (observedHalfPhase <= 0 || modelHalfPhase <= 0) return phase;

  const signed = phase > 0.5 ? phase - 1 : phase;
  const absSigned = Math.abs(signed);
  const sign = signed < 0 ? -1 : 1;

  const obsWindow = Math.min(observedHalfPhase * 2.5, 0.45);
  const modelWindow = Math.min(modelHalfPhase * 2.5, 0.45);

  let mappedAbs: number;
  if (absSigned <= obsWindow) {
    mappedAbs = (absSigned / obsWindow) * modelWindow;
  } else {
    mappedAbs =
      modelWindow + ((absSigned - obsWindow) / (0.5 - obsWindow)) * (0.5 - modelWindow);
  }

  const mappedSigned = sign * mappedAbs;
  return mappedSigned < 0 ? mappedSigned + 1 : mappedSigned;
}
