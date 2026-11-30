import rawFeatureSpec from "../../ml/artifacts/v1/feature_spec.json";
import rawDemoExamples from "../../ml/artifacts/v1/demo_examples.json";

export type FeatureScale = "linear" | "log";

export type FeatureName =
  | "period_days"
  | "duration_hours"
  | "depth_ppm"
  | "planet_radius_earth"
  | "star_radius_solar"
  | "star_teff_k"
  | "star_mass_solar";

export interface FeatureDefinition {
  name: FeatureName;
  label: string;
  unit: string;
  description: string;
  required: boolean;
  min_valid: number;
  max_valid: number;
  slider_min: number;
  slider_max: number;
  step: number;
  default: number;
  scale: FeatureScale;
}

export interface FeatureSpec {
  version: string;
  features: FeatureDefinition[];
  classes: string[];
  disclaimer: string;
}

export interface DemoExample {
  id: string;
  label: string;
  source: string;
  inputs: Record<FeatureName, number>;
}

export type FeatureValues = Record<FeatureName, number>;

export type FeatureInputMap = Record<FeatureName, string>;

export interface FeatureValidationResult {
  isValidNumber: boolean;
  isWithinValidBounds: boolean;
  isWithinSliderBounds: boolean;
  status: "ok" | "outside_slider" | "outside_valid" | "invalid_number";
  message: string | null;
}

const EXPECTED_FEATURE_COUNT = 7;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validateFeatureSpec(raw: unknown): FeatureSpec {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Invalid feature_spec.json: expected a JSON object.");
  }

  const obj = raw as Record<string, unknown>;
  if (!isNonEmptyString(obj.version)) {
    throw new Error("Invalid feature_spec.json: missing version.");
  }
  if (!Array.isArray(obj.features)) {
    throw new Error("Invalid feature_spec.json: features must be an array.");
  }
  if (obj.features.length !== EXPECTED_FEATURE_COUNT) {
    throw new Error(
      `Invalid feature_spec.json: expected ${EXPECTED_FEATURE_COUNT} features, found ${obj.features.length}.`
    );
  }
  if (!Array.isArray(obj.classes) || obj.classes.some((c) => !isNonEmptyString(c))) {
    throw new Error("Invalid feature_spec.json: classes must be an array of non-empty strings.");
  }
  if (!isNonEmptyString(obj.disclaimer)) {
    throw new Error("Invalid feature_spec.json: missing disclaimer.");
  }

  const seenNames = new Set<string>();
  const features: FeatureDefinition[] = obj.features.map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new Error(`Invalid feature_spec.json: feature at index ${index} must be an object.`);
    }
    const f = item as Record<string, unknown>;
    if (!isNonEmptyString(f.name)) {
      throw new Error(`Invalid feature_spec.json: feature at index ${index} is missing name.`);
    }
    if (seenNames.has(f.name)) {
      throw new Error(`Invalid feature_spec.json: duplicate feature key "${f.name}".`);
    }
    seenNames.add(f.name);

    if (!isNonEmptyString(f.label) || !isNonEmptyString(f.unit) || !isNonEmptyString(f.description)) {
      throw new Error(`Invalid feature_spec.json: feature "${f.name}" is missing label, unit, or description.`);
    }
    if (typeof f.required !== "boolean") {
      throw new Error(`Invalid feature_spec.json: feature "${f.name}" must define boolean required.`);
    }
    if (f.scale !== "linear" && f.scale !== "log") {
      throw new Error(`Invalid feature_spec.json: feature "${f.name}" has unsupported scale "${String(f.scale)}".`);
    }

    const numericFields = [
      "min_valid",
      "max_valid",
      "slider_min",
      "slider_max",
      "step",
      "default",
    ] as const;

    for (const key of numericFields) {
      if (!isFiniteNumber(f[key])) {
        throw new Error(`Invalid feature_spec.json: feature "${f.name}" has non-finite "${key}".`);
      }
    }

    const minValid = f.min_valid as number;
    const maxValid = f.max_valid as number;
    const sliderMin = f.slider_min as number;
    const sliderMax = f.slider_max as number;
    const step = f.step as number;
    const def = f.default as number;

    if (step <= 0) {
      throw new Error(`Invalid feature_spec.json: feature "${f.name}" step must be positive.`);
    }
    if (minValid >= maxValid) {
      throw new Error(`Invalid feature_spec.json: feature "${f.name}" requires min_valid < max_valid.`);
    }
    if (sliderMin >= sliderMax) {
      throw new Error(`Invalid feature_spec.json: feature "${f.name}" requires slider_min < slider_max.`);
    }
    if (sliderMin < minValid || sliderMax > maxValid) {
      throw new Error(
        `Invalid feature_spec.json: feature "${f.name}" slider bounds [${sliderMin}, ${sliderMax}] must lie within [${minValid}, ${maxValid}].`
      );
    }
    if (def < sliderMin || def > sliderMax) {
      throw new Error(
        `Invalid feature_spec.json: feature "${f.name}" default (${def}) must lie within slider bounds [${sliderMin}, ${sliderMax}].`
      );
    }
    if (f.scale === "log" && (minValid <= 0 || sliderMin <= 0)) {
      throw new Error(
        `Invalid feature_spec.json: logarithmic feature "${f.name}" must have strictly positive bounds.`
      );
    }

    return {
      name: f.name as FeatureName,
      label: f.label as string,
      unit: f.unit as string,
      description: f.description as string,
      required: f.required,
      min_valid: minValid,
      max_valid: maxValid,
      slider_min: sliderMin,
      slider_max: sliderMax,
      step,
      default: def,
      scale: f.scale,
    };
  });

  return {
    version: obj.version as string,
    features,
    classes: obj.classes as string[],
    disclaimer: obj.disclaimer as string,
  };
}

function validateDemoExamples(raw: unknown, featureNames: FeatureName[]): DemoExample[] {
  if (!Array.isArray(raw)) {
    throw new Error("Invalid demo_examples.json: expected an array.");
  }

  return raw.map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new Error(`Invalid demo_examples.json: example at index ${index} must be an object.`);
    }
    const ex = item as Record<string, unknown>;
    if (!isNonEmptyString(ex.id) || !isNonEmptyString(ex.label) || !isNonEmptyString(ex.source)) {
      throw new Error(
        `Invalid demo_examples.json: example at index ${index} is missing id, label, or source.`
      );
    }
    if (typeof ex.inputs !== "object" || ex.inputs === null) {
      throw new Error(`Invalid demo_examples.json: example "${ex.id}" is missing inputs.`);
    }

    const inputsObj = ex.inputs as Record<string, unknown>;
    const validatedInputs = {} as Record<FeatureName, number>;

    for (const name of featureNames) {
      if (!(name in inputsObj)) {
        throw new Error(`Invalid demo_examples.json: example "${ex.id}" is missing feature "${name}".`);
      }
      const val = inputsObj[name];
      if (!isFiniteNumber(val)) {
        throw new Error(
          `Invalid demo_examples.json: example "${ex.id}" has non-finite value for "${name}".`
        );
      }
      validatedInputs[name] = val;
    }

    return {
      id: ex.id as string,
      label: ex.label as string,
      source: ex.source as string,
      inputs: validatedInputs,
    };
  });
}

export const FEATURE_SPEC: FeatureSpec = validateFeatureSpec(rawFeatureSpec);
export const FEATURE_NAMES: FeatureName[] = FEATURE_SPEC.features.map((f) => f.name);
export const DEMO_EXAMPLES: DemoExample[] = validateDemoExamples(rawDemoExamples, FEATURE_NAMES);

export function createDefaultValues(spec: FeatureSpec = FEATURE_SPEC): FeatureValues {
  const values = {} as FeatureValues;
  for (const feature of spec.features) {
    values[feature.name] = feature.default;
  }
  return values;
}

export function valuesToInputStrings(values: FeatureValues, spec: FeatureSpec = FEATURE_SPEC): FeatureInputMap {
  const strings = {} as FeatureInputMap;
  for (const feature of spec.features) {
    strings[feature.name] = String(values[feature.name]);
  }
  return strings;
}

export function validateFeatureInput(
  feature: FeatureDefinition,
  rawText: string,
  numericValue: number
): FeatureValidationResult {
  const trimmed = rawText.trim();
  if (trimmed === "" || !Number.isFinite(Number(trimmed)) || !Number.isFinite(numericValue)) {
    return {
      isValidNumber: false,
      isWithinValidBounds: false,
      isWithinSliderBounds: false,
      status: "invalid_number",
      message: `${feature.label} requires a finite numeric value.`,
    };
  }

  const parsed = Number(trimmed);
  if (parsed < feature.min_valid || parsed > feature.max_valid) {
    return {
      isValidNumber: true,
      isWithinValidBounds: false,
      isWithinSliderBounds: false,
      status: "outside_valid",
      message: `${feature.label} (${parsed} ${feature.unit}) is outside the valid range (${feature.min_valid}–${feature.max_valid} ${feature.unit}).`,
    };
  }

  if (parsed < feature.slider_min || parsed > feature.slider_max) {
    const boundary = parsed < feature.slider_min ? "minimum" : "maximum";
    return {
      isValidNumber: true,
      isWithinValidBounds: true,
      isWithinSliderBounds: false,
      status: "outside_slider",
      message: `Outside slider range (${feature.slider_min}–${feature.slider_max} ${feature.unit}), within valid bounds. Slider thumb pinned to ${boundary}.`,
    };
  }

  return {
    isValidNumber: true,
    isWithinValidBounds: true,
    isWithinSliderBounds: true,
    status: "ok",
    message: null,
  };
}
