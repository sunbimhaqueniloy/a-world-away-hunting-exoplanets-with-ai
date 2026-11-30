import { useEffect, useState } from "react";
import { LightCurve } from "../components/LightCurve";
import { OrbitView } from "../components/OrbitView";
import { PredictionPanel } from "../components/PredictionPanel";
import { flux, geometry, halfTransitPhase, type TransitParams } from "../simulation/transit";

const SLIDERS: { key: keyof TransitParams; label: string; min: number; max: number; step: number }[] = [
  { key: "starRadius", label: "Star radius (Sun = 1)", min: 0.3, max: 3, step: 0.05 },
  { key: "starMass", label: "Star mass (Sun = 1)", min: 0.3, max: 2, step: 0.05 },
  { key: "planetRadius", label: "Planet radius (Earth = 1)", min: 0.5, max: 25, step: 0.1 },
  { key: "periodDays", label: "Orbital period (days)", min: 1, max: 400, step: 1 },
  { key: "impact", label: "Impact parameter", min: 0, max: 1.5, step: 0.01 },
];

export function SimulationPage() {
  const [params, setParams] = useState<TransitParams>({
    starRadius: 1, starMass: 1, planetRadius: 11.2, periodDays: 10, impact: 0.2,
  });
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(true);
  const half = halfTransitPhase(params);

  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      setPhase((old) => {
        // Slow motion near transit, fast elsewhere. Playback is not real time.
        const near = Math.min(old, 1 - old) < Math.max(half * 2.5, 0.005);
        const speed = near ? Math.max(half * 5, 0.01) / 6 : 0.4;
        return (old + dt * speed) % 1;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, half]);

  const g = geometry(params);
  const depth = (1 - flux(params, 0)) * 100;
  const hours = 2 * half * params.periodDays * 24;

  return (
    <>
      <h1>Transit Simulation</h1>
      <div className="layout">
        <section className="panel">
          {SLIDERS.map((s) => (
            <label key={s.key}>
              {s.label}: <strong>{params[s.key]}</strong>
              <input type="range" min={s.min} max={s.max} step={s.step} value={params[s.key]}
                onChange={(e) => setParams({ ...params, [s.key]: Number(e.target.value) })} />
            </label>
          ))}
          <button onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
        </section>
        <div>
          <OrbitView params={params} phase={phase} />
          <LightCurve params={params} phase={phase} />
          <p>Depth: {depth.toFixed(3)}% · Duration: {hours.toFixed(2)} h · Orbit: {g.au.toFixed(3)} AU · Brightness now: {(flux(params, phase) * 100).toFixed(3)}%</p>
          <p><small>Simplified: circular orbit, no limb darkening or noise. The graph's vertical scale adjusts to the dip.</small></p>
          <PredictionPanel params={params} />
        </div>
      </div>
    </>
  );
}
