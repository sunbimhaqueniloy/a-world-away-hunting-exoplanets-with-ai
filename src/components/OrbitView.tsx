import { useEffect, useRef } from "react";
import { geometry, position, type TransitParams } from "../simulation/transit";

const W = 800, H = 260, STAR = 70;

export interface OrbitViewProps {
  params: TransitParams;
  phase: number;
  starColor?: string;
  starRadiusPx?: number;
}

// Close-up of the star. Only the part of the orbit near it fits in view.
export function OrbitView({
  params,
  phase,
  starColor = "#fbbf24",
  starRadiusPx = STAR,
}: OrbitViewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, W, H);
    const { x, y, inFront } = position(params, phase);
    const r = geometry(params).k * starRadiusPx;
    const circle = (cx: number, cy: number, radius: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fill();
    };

    const planet = () => {
      // Minimum drawn size keeps tiny planets visible (not to scale below 2px).
      circle(
        W / 2 + x * starRadiusPx,
        H / 2 + y * starRadiusPx,
        Math.min(W, Math.max(2, r)),
        inFront ? "#111827" : "#64748b"
      );
      ctx.strokeStyle = "#38bdf8"; // outline keeps the planet visible against space
      ctx.stroke();
    };
    if (!inFront) planet();
    circle(W / 2, H / 2, starRadiusPx, starColor);
    if (inFront) planet();
  }, [params, phase, starColor, starRadiusPx]);
  return <canvas ref={ref} width={W} height={H} role="img" aria-label="Planet orbiting its star" />;
}
