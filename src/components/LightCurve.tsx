import { flux, halfTransitPhase, type TransitParams } from "../simulation/transit";

const W = 800, H = 220, PAD = 20, N = 400;

// Zoomed in on the transit window.
export function LightCurve({ params, phase }: { params: TransitParams; phase: number }) {
  const span = Math.max(halfTransitPhase(params) * 2.5, 0.005);
  const samples = Array.from({ length: N + 1 }, (_, i) => {
    const ph = -span + (2 * span * i) / N;
    return { ph, f: flux(params, ph) };
  });
  const dip = Math.max(1 - Math.min(...samples.map((s) => s.f)), 1e-6);
  const sx = (ph: number) => PAD + ((ph + span) / (2 * span)) * (W - 2 * PAD);
  const sy = (f: number) => PAD + ((1 - f) / dip) * (H - 2 * PAD);
  const signed = phase > 0.5 ? phase - 1 : phase;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Transit light curve">
      <rect width={W} height={H} fill="#050814" />
      <polyline fill="none" stroke="#38bdf8" strokeWidth="2"
        points={samples.map((s) => `${sx(s.ph)},${sy(s.f)}`).join(" ")} />
      {Math.abs(signed) <= span && <circle cx={sx(signed)} cy={sy(flux(params, signed))} r="5" fill="#fbbf24" />}
    </svg>
  );
}
