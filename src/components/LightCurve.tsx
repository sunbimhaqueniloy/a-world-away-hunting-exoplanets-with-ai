import { useMemo } from "react";
import { flux, halfTransitPhase, type TransitParams } from "../simulation/transit";

const W = 800, H = 220, PAD = 20, N = 400;

export interface LightCurveObservation {
  depthFraction: number;
  halfPhase: number;
  periodDays?: number;
}

export interface LightCurveProps {
  params: TransitParams;
  phase: number;
  observation?: LightCurveObservation;
}

function sampleObservedFlux(
  params: TransitParams,
  ph: number,
  observation: LightCurveObservation,
  modelHalf: number,
  modelDepth: number
): number {
  const { depthFraction, halfPhase } = observation;
  if (depthFraction <= 0 || halfPhase <= 0) return 1;
  if (Math.abs(ph) >= halfPhase) return 1;

  if (modelHalf > 0 && modelDepth > 0) {
    const mappedPh = (ph / halfPhase) * modelHalf;
    if (Math.abs(mappedPh) > 0.25) return 1;
    const baseFlux = flux(params, mappedPh);
    const normalizedDip = Math.min(1, Math.max(0, (1 - baseFlux) / modelDepth));
    return 1 - normalizedDip * depthFraction;
  }

  // Fallback smooth transit profile if geometric model has zero transit width/depth
  const u = Math.min(1, Math.abs(ph) / halfPhase);
  return 1 - depthFraction * Math.sqrt(Math.max(0, 1 - u * u));
}

// Zoomed in on the transit window.
export function LightCurve({ params, phase, observation }: LightCurveProps) {
  const obsDepth = observation?.depthFraction;
  const obsHalf = observation?.halfPhase;

  const { span, samples, dip, modelHalf, modelDepth } = useMemo(() => {
    const mHalf = halfTransitPhase(params);
    const mDepth = 1 - flux(params, 0);
    const activeObs =
      obsDepth !== undefined && obsHalf !== undefined
        ? { depthFraction: obsDepth, halfPhase: obsHalf }
        : undefined;
    const computedSpan = activeObs
      ? Math.max(activeObs.halfPhase * 2.5, 1e-5)
      : Math.max(mHalf * 2.5, 0.005);

    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const ph = -computedSpan + (2 * computedSpan * i) / N;
      const f = activeObs
        ? sampleObservedFlux(params, ph, activeObs, mHalf, mDepth)
        : flux(params, ph);
      return { ph, f };
    });

    const computedDip = Math.max(1 - Math.min(...pts.map((s) => s.f)), 1e-6);
    return {
      span: computedSpan,
      samples: pts,
      dip: computedDip,
      modelHalf: mHalf,
      modelDepth: mDepth,
    };
  }, [params, obsDepth, obsHalf]);

  const sx = (ph: number) => PAD + ((ph + span) / (2 * span)) * (W - 2 * PAD);
  const sy = (f: number) => PAD + ((1 - f) / dip) * (H - 2 * PAD);
  const signed = phase > 0.5 ? phase - 1 : phase;
  const markerFlux = observation
    ? sampleObservedFlux(params, signed, observation, modelHalf, modelDepth)
    : flux(params, signed);

  const minFluxPercent = observation ? (1 - observation.depthFraction) * 100 : null;
  const halfWindowHours = observation?.periodDays
    ? span * observation.periodDays * 24
    : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Transit light curve">
      <rect width={W} height={H} fill="#050814" />
      <polyline
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2"
        points={samples.map((s) => `${sx(s.ph)},${sy(s.f)}`).join(" ")}
      />
      {observation && (
        <g fill="#94a3b8" fontSize="11" fontFamily="system-ui, sans-serif">
          <text x={PAD} y={PAD - 5}>
            100.00%
          </text>
          <text x={PAD} y={H - 5}>
            {minFluxPercent !== null ? `${minFluxPercent.toFixed(4)}%` : ""}
          </text>
          {halfWindowHours !== null && (
            <text x={W - PAD} y={H - 5} textAnchor="end">
              Window: ±{halfWindowHours.toFixed(2)} h
            </text>
          )}
        </g>
      )}
      {Math.abs(signed) <= span && (
        <circle cx={sx(signed)} cy={sy(markerFlux)} r="5" fill="#fbbf24" />
      )}
    </svg>
  );
}
