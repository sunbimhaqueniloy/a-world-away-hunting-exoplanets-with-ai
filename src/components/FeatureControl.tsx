import type { FeatureDefinition, FeatureName, FeatureValidationResult } from "../ml/featureSpec";
import { sliderPositionToValue, valueToSliderPosition } from "../ml/sliderScale";

interface FeatureControlProps {
  feature: FeatureDefinition;
  value: number;
  rawText: string;
  validation: FeatureValidationResult;
  onValueChange: (name: FeatureName, value: number, rawText: string) => void;
  onTextChange: (name: FeatureName, rawText: string) => void;
}

export function FeatureControl({
  feature,
  value,
  rawText,
  validation,
  onValueChange,
  onTextChange,
}: FeatureControlProps) {
  const sliderId = `lab-slider-${feature.name}`;
  const numberId = `lab-number-${feature.name}`;
  const statusId = `lab-status-${feature.name}`;

  const sliderPosition = valueToSliderPosition(value, feature);
  const isError =
    validation.status === "outside_valid" || validation.status === "invalid_number";
  const isOutsideSlider = validation.status === "outside_slider";

  const cardClass = [
    "feature-card",
    isError ? "feature-card--error" : "",
    isOutsideSlider ? "feature-card--notice" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const compactFeedback = (() => {
    if (validation.status === "outside_slider") {
      return `Outside slider range (${feature.slider_min}–${feature.slider_max} ${feature.unit}); exact value preserved.`;
    }
    if (validation.status === "outside_valid") {
      return `Outside valid range (${feature.min_valid}–${feature.max_valid} ${feature.unit}).`;
    }
    return validation.message;
  })();

  return (
    <div className={cardClass} data-feature={feature.name}>
      <div className="feature-card__header">
        <div className="feature-card__title-group">
          <label className="feature-card__label" htmlFor={numberId}>
            {feature.label}
          </label>
          <span className="feature-card__meta">
            {feature.unit}
            {feature.scale === "log" ? " · log" : ""}
          </span>
        </div>
        <output className="feature-card__value" htmlFor={`${sliderId} ${numberId}`}>
          {validation.isValidNumber ? `${value} ${feature.unit}` : `— ${feature.unit}`}
        </output>
      </div>

      <div className="feature-card__controls">
        <input
          id={sliderId}
          className="feature-card__slider"
          type="range"
          min={0}
          max={1}
          step="any"
          value={sliderPosition}
          aria-label={`${feature.label} (${feature.unit}, ${feature.scale} scale)`}
          aria-describedby={compactFeedback ? statusId : undefined}
          aria-valuetext={`${value} ${feature.unit}`}
          onChange={(e) => {
            const nextPos = Number(e.target.value);
            const nextValue = sliderPositionToValue(nextPos, feature);
            onValueChange(feature.name, nextValue, String(nextValue));
          }}
        />

        <input
          id={numberId}
          className="feature-card__number"
          type="number"
          step={feature.step}
          value={rawText}
          aria-label={`${feature.label} numeric value (${feature.unit})`}
          aria-invalid={isError}
          aria-describedby={compactFeedback ? statusId : undefined}
          onChange={(e) => onTextChange(feature.name, e.target.value)}
        />
      </div>

      {compactFeedback && (
        <p
          id={statusId}
          className={`feature-card__feedback ${
            isError ? "feature-card__feedback--error" : "feature-card__feedback--notice"
          }`}
          role={isError ? "alert" : "status"}
        >
          {compactFeedback}
        </p>
      )}
    </div>
  );
}
