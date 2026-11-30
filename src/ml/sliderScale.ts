import type { FeatureScale } from "./featureSpec";

export interface SliderBounds {
  slider_min: number;
  slider_max: number;
  step: number;
  scale: FeatureScale;
}

export function getStepDecimals(step: number): number {
  if (!Number.isFinite(step) || step <= 0) return 0;
  const text = step.toString();
  const expIndex = text.indexOf("e-");
  if (expIndex !== -1) {
    const mantissa = text.slice(0, expIndex);
    const exp = Number(text.slice(expIndex + 2));
    const dot = mantissa.indexOf(".");
    const frac = dot === -1 ? 0 : mantissa.length - dot - 1;
    return exp + frac;
  }
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function quantizeToSliderStep(value: number, bounds: SliderBounds): number {
  const { slider_min, slider_max, step } = bounds;
  if (value <= slider_min) return slider_min;
  if (value >= slider_max) return slider_max;

  const stepped = Math.round(value / step) * step;
  const decimals = getStepDecimals(step);
  const rounded = Number(stepped.toFixed(decimals));
  return clamp(rounded, slider_min, slider_max);
}

/**
 * Converts an actual feature value to a normalized slider position in [0, 1].
 * Values outside [slider_min, slider_max] are clamped visually to 0 or 1.
 */
export function valueToSliderPosition(value: number, bounds: SliderBounds): number {
  const { slider_min, slider_max, scale } = bounds;
  if (!Number.isFinite(value)) return 0;
  if (value <= slider_min) return 0;
  if (value >= slider_max) return 1;

  if (scale === "log") {
    const logMin = Math.log(slider_min);
    const logMax = Math.log(slider_max);
    return clamp((Math.log(value) - logMin) / (logMax - logMin), 0, 1);
  }

  return clamp((value - slider_min) / (slider_max - slider_min), 0, 1);
}

/**
 * Converts a normalized slider position in [0, 1] back to a quantized feature value.
 */
export function sliderPositionToValue(position: number, bounds: SliderBounds): number {
  const { slider_min, slider_max, scale } = bounds;
  const t = clamp(position, 0, 1);

  if (t === 0) return slider_min;
  if (t === 1) return slider_max;

  const raw =
    scale === "log"
      ? Math.exp(Math.log(slider_min) + t * (Math.log(slider_max) - Math.log(slider_min)))
      : slider_min + t * (slider_max - slider_min);

  return quantizeToSliderStep(raw, bounds);
}
