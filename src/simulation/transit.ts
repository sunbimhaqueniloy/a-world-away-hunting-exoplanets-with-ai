// Simplified model: circular orbit, uniformly bright star (no limb darkening).
export interface TransitParams {
  starRadius: number;   // solar radii
  starMass: number;     // solar masses
  planetRadius: number; // Earth radii
  periodDays: number;
  impact: number;       // impact parameter, in star radii
}

const EARTH_PER_SUN_RADIUS = 109.1;
const SUN_RADII_PER_AU = 215.03;

export function geometry(p: TransitParams) {
  const k = p.planetRadius / (p.starRadius * EARTH_PER_SUN_RADIUS);
  const au = Math.cbrt(p.starMass * (p.periodDays / 365.25) ** 2); // Kepler's 3rd law
  const aOverR = (au * SUN_RADII_PER_AU) / p.starRadius;
  return { k, au, aOverR };
}

// Planet position in star radii. phase 0 = middle of transit. y points down the screen.
export function position(p: TransitParams, phase: number) {
  const { aOverR } = geometry(p);
  const angle = 2 * Math.PI * phase;
  return {
    x: aOverR * Math.sin(angle),
    y: p.impact * Math.cos(angle),
    inFront: Math.cos(angle) > 0,
  };
}

// Overlap area of the star (radius 1) and planet (radius k), centres d apart.
function overlap(d: number, k: number) {
  if (d >= 1 + k) return 0;
  if (d <= Math.abs(1 - k)) return Math.PI * Math.min(1, k) ** 2;
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const a = Math.acos(clamp((d * d + 1 - k * k) / (2 * d)));
  const b = Math.acos(clamp((d * d + k * k - 1) / (2 * d * k)));
  const tri = 0.5 * Math.sqrt(Math.max(0, (-d + 1 + k) * (d + 1 - k) * (d - 1 + k) * (d + 1 + k)));
  return a + k * k * b - tri;
}

export function flux(p: TransitParams, phase: number) {
  const { x, y, inFront } = position(p, phase);
  if (!inFront) return 1;
  return 1 - overlap(Math.hypot(x, y), geometry(p).k) / Math.PI;
}

// Phase offset from mid-transit at which the planet last touches the star.
export function halfTransitPhase(p: TransitParams) {
  const { k, aOverR } = geometry(p);
  const s = ((1 + k) ** 2 - p.impact ** 2) / (aOverR ** 2 - p.impact ** 2);
  return s <= 0 ? 0 : Math.asin(Math.min(1, Math.sqrt(s))) / (2 * Math.PI);
}
