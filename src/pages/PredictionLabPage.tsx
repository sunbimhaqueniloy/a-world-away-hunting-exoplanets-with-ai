import { useEffect, useMemo, useRef, useState } from "react";
import { api, usingMock, type LabPredictionResponse } from "../api";
import { FeatureControl } from "../components/FeatureControl";
import { LightCurve, type LightCurveObservation } from "../components/LightCurve";
import { OrbitView } from "../components/OrbitView";
import {
  createDefaultValues,
  DEMO_EXAMPLES,
  FEATURE_SPEC,
  validateFeatureInput,
  valuesToInputStrings,
  type DemoExample,
  type FeatureInputMap,
  type FeatureName,
  type FeatureValidationResult,
  type FeatureValues,
} from "../ml/featureSpec";
import {
  buildPredictionVisualization,
  mapObservedPhaseToOrbitPhase,
} from "../ml/transitVisualization";

export function PredictionLabPage() {
  const [values, setValues] = useState<FeatureValues>(() => createDefaultValues());
  const [rawInputs, setRawInputs] = useState<FeatureInputMap>(() =>
    valuesToInputStrings(createDefaultValues())
  );
  const [selectedExampleId, setSelectedExampleId] = useState<string>("");
  const [loadedExample, setLoadedExample] = useState<DemoExample | null>(null);
  const [modifiedSinceLoad, setModifiedSinceLoad] = useState<boolean>(false);
  const [phase, setPhase] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);

  const [predictionResult, setPredictionResult] = useState<LabPredictionResponse | null>(null);
  const [predictionError, setPredictionError] = useState<string>("");
  const [predictionLoading, setPredictionLoading] = useState<boolean>(false);
  const latestRequestRef = useRef<number>(0);

  const validations = useMemo(() => {
    const map = {} as Record<FeatureName, FeatureValidationResult>;
    for (const feature of FEATURE_SPEC.features) {
      map[feature.name] = validateFeatureInput(
        feature,
        rawInputs[feature.name],
        values[feature.name]
      );
    }
    return map;
  }, [rawInputs, values]);

  const viz = useMemo(() => buildPredictionVisualization(values), [values]);

  const lightCurveObservation = useMemo<LightCurveObservation>(
    () => ({
      depthFraction: viz.depthFraction,
      halfPhase: viz.observedHalfPhase,
      periodDays: viz.transitParams.periodDays,
    }),
    [viz.depthFraction, viz.observedHalfPhase, viz.transitParams.periodDays]
  );

  const { observedHalfPhase, periodSpeedFactor } = viz;
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      setPhase((old) => {
        const near = Math.min(old, 1 - old) < Math.max(observedHalfPhase * 2.5, 0.005);
        const speed = near ? Math.max(observedHalfPhase * 5, 0.01) / 6 : 0.4;
        return (old + dt * speed * periodSpeedFactor) % 1;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, observedHalfPhase, periodSpeedFactor]);

  const orbitPhase = mapObservedPhaseToOrbitPhase(
    phase,
    viz.observedHalfPhase,
    viz.modelHalfPhase
  );

  const invalidFeatures = FEATURE_SPEC.features.filter(
    (f) =>
      validations[f.name].status === "outside_valid" ||
      validations[f.name].status === "invalid_number"
  );
  const outsideSliderFeatures = FEATURE_SPEC.features.filter(
    (f) => validations[f.name].status === "outside_slider"
  );
  const nonSubmittableFeatures = FEATURE_SPEC.features.filter(
    (f) => !validations[f.name].isValidNumber || values[f.name] <= 0
  );
  const canRunPrediction = nonSubmittableFeatures.length === 0;

  function invalidatePrediction() {
    latestRequestRef.current++;
    setPredictionResult(null);
    setPredictionError("");
    setPredictionLoading(false);
  }

  function handleSliderValueChange(name: FeatureName, nextValue: number, nextRawText: string) {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    setRawInputs((prev) => ({ ...prev, [name]: nextRawText }));
    if (loadedExample) setModifiedSinceLoad(true);
    invalidatePrediction();
  }

  function handleTextChange(name: FeatureName, nextRawText: string) {
    setRawInputs((prev) => ({ ...prev, [name]: nextRawText }));
    const trimmed = nextRawText.trim();
    if (trimmed !== "") {
      const parsed = Number(trimmed);
      if (Number.isFinite(parsed)) {
        setValues((prev) => ({ ...prev, [name]: parsed }));
      }
    }
    if (loadedExample) setModifiedSinceLoad(true);
    invalidatePrediction();
  }

  function handleLoadExample() {
    const example = DEMO_EXAMPLES.find((ex) => ex.id === selectedExampleId);
    if (!example) return;
    const exactValues = { ...example.inputs };
    setValues(exactValues);
    setRawInputs(valuesToInputStrings(exactValues));
    setLoadedExample(example);
    setModifiedSinceLoad(false);
    setPhase(0);
    invalidatePrediction();
  }

  function handleResetDefaults() {
    const defaults = createDefaultValues();
    setValues(defaults);
    setRawInputs(valuesToInputStrings(defaults));
    setSelectedExampleId("");
    setLoadedExample(null);
    setModifiedSinceLoad(false);
    setPhase(0);
    invalidatePrediction();
  }

  async function handleRunPrediction() {
    if (predictionLoading || !canRunPrediction) return;
    const requestId = ++latestRequestRef.current;
    setPredictionLoading(true);
    setPredictionError("");
    setPredictionResult(null);

    try {
      const response = await api.predictLab({
        period_days: values.period_days,
        duration_hours: values.duration_hours,
        depth_ppm: values.depth_ppm,
        planet_radius_earth: values.planet_radius_earth,
        star_radius_solar: values.star_radius_solar,
        star_teff_k: values.star_teff_k,
        star_mass_solar: values.star_mass_solar,
      });
      if (requestId === latestRequestRef.current) {
        setPredictionResult(response);
      }
    } catch (err) {
      if (requestId === latestRequestRef.current) {
        setPredictionError(
          err instanceof Error ? err.message : "Prediction request failed."
        );
      }
    } finally {
      if (requestId === latestRequestRef.current) {
        setPredictionLoading(false);
      }
    }
  }

  const orderedProbabilities = useMemo(() => {
    if (!predictionResult) return [];
    const entries = Object.entries(predictionResult.class_probabilities);
    const rank = (cls: string) => {
      const idx = FEATURE_SPEC.classes.indexOf(cls);
      return idx === -1 ? FEATURE_SPEC.classes.length : idx;
    };
    return entries.sort((a, b) => rank(a[0]) - rank(b[0]));
  }, [predictionResult]);

  return (
    <div className="lab-page">
      <div className="lab-header">
        <h1>Prediction Lab</h1>
        <p className="lab-subtitle">
          Explore the seven ML transit and stellar features from{" "}
          <code>feature_spec.json</code> ({FEATURE_SPEC.version}) with live orbital and
          light-curve visualization.
        </p>
      </div>

      <div className="lab-layout">
        <section className="panel lab-viz-section" aria-label="Interactive transit visualization">
          <div className="lab-viz-header">
            <div>
              <h2>Transit &amp; Orbital Visualization</h2>
              <p className="lab-viz-caption">
                Observed light curve reflects <code>depth_ppm</code> and{" "}
                <code>duration_hours</code>; orbital view illustrates star color, relative size,
                and period.
              </p>
            </div>
            <div className="lab-viz-actions">
              <button type="button" onClick={() => setPlaying((p) => !p)}>
                {playing ? "Pause" : "Play"}
              </button>
            </div>
          </div>

          <OrbitView
            params={viz.transitParams}
            phase={orbitPhase}
            starColor={viz.starColor}
            starRadiusPx={viz.starRadiusPx}
          />
          <LightCurve
            params={viz.transitParams}
            phase={phase}
            observation={lightCurveObservation}
          />

          <p className="lab-live-metrics">
            Depth: <strong>{values.depth_ppm} ppm</strong> ({(viz.depthFraction * 100).toFixed(4)}
            %) · Duration: <strong>{values.duration_hours} h</strong> · Period:{" "}
            <strong>{values.period_days} d</strong> · Star:{" "}
            <strong>{values.star_teff_k} K</strong>, {values.star_radius_solar} R☉,{" "}
            {values.star_mass_solar} M☉ · Planet: <strong>{values.planet_radius_earth} R⊕</strong>
          </p>

          <p className="lab-sci-note">
            <small>
              Illustrative circular, central transit (impact parameter = 0).{" "}
              {viz.depthMismatch && (
                <>
                  Note: supplied depth ({values.depth_ppm} ppm) differs from a simple radius-ratio
                  estimate (~{Math.round(viz.impliedDepthPpm)} ppm); the light curve prioritizes
                  your supplied <code>depth_ppm</code>.{" "}
                </>
              )}
              {viz.durationCapped && (
                <>
                  Transit duration exceeds half an orbital period; the light-curve window is capped
                  at half a cycle.{" "}
                </>
              )}
              {viz.renderingClamped && (
                <>
                  Non-positive or extreme values are bounded for rendering only while preserving
                  your exact inputs.
                </>
              )}
            </small>
          </p>
        </section>

        <section className="panel lab-controls-section" aria-label="Model input parameters">
          <div className="lab-toolbar">
            <div className="lab-example-picker">
              <label className="lab-toolbar-label" htmlFor="lab-example-select">
                NASA Demo Example
              </label>
              <select
                id="lab-example-select"
                className="lab-select"
                value={selectedExampleId}
                onChange={(e) => setSelectedExampleId(e.target.value)}
              >
                <option value="">Select an example ({DEMO_EXAMPLES.length} available)…</option>
                {DEMO_EXAMPLES.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.label} — {ex.source}
                  </option>
                ))}
              </select>
            </div>

            <div className="lab-toolbar-actions">
              <button
                type="button"
                onClick={handleLoadExample}
                disabled={!selectedExampleId}
              >
                Load Example
              </button>
              <button
                type="button"
                className="lab-btn-secondary"
                onClick={handleResetDefaults}
              >
                Reset Defaults
              </button>
            </div>
          </div>

          <div className="lab-features-list">
            {FEATURE_SPEC.features.map((feature) => (
              <FeatureControl
                key={feature.name}
                feature={feature}
                value={values[feature.name]}
                rawText={rawInputs[feature.name]}
                validation={validations[feature.name]}
                onValueChange={handleSliderValueChange}
                onTextChange={handleTextChange}
              />
            ))}
          </div>
        </section>

        <aside className="lab-info-section" aria-label="Input summary and validation">
          <section className="panel lab-inference-card" aria-label="Model prediction">
            <h2>
              Model Prediction {usingMock && <small className="lab-muted">(mock mode)</small>}
            </h2>

            {usingMock && (
              <p className="lab-muted-text lab-inference-mode-note">
                Mock mode is active. Set <code>VITE_USE_MOCK=false</code> and run the FastAPI
                backend to enable live seven-feature inference.
              </p>
            )}

            <button
              type="button"
              onClick={handleRunPrediction}
              disabled={predictionLoading || !canRunPrediction}
              aria-busy={predictionLoading}
            >
              {predictionLoading ? "Running Prediction…" : "Run Prediction"}
            </button>

            {!canRunPrediction && (
              <p className="lab-validation-blocker" role="alert">
                Enter finite, strictly positive values for all seven features (check:{" "}
                {nonSubmittableFeatures.map((f) => f.label).join(", ")}).
              </p>
            )}

            {predictionError && (
              <div className="lab-status lab-status--error lab-prediction-error" role="alert">
                {predictionError}
              </div>
            )}

            {predictionResult && (
              <div className="lab-prediction-result">
                <div className="lab-prediction-headline">
                  <div>
                    <span className="lab-prediction-kicker">Predicted Class</span>
                    <strong className="lab-prediction-label">{predictionResult.label}</strong>
                  </div>
                  <div className="lab-prediction-confidence">
                    <span className="lab-prediction-kicker">Confidence</span>
                    <strong>{(predictionResult.confidence * 100).toFixed(1)}%</strong>
                  </div>
                </div>

                <div className="lab-prob-block">
                  <h3>Class Probabilities</h3>
                  <ul className="lab-prob-list">
                    {orderedProbabilities.map(([cls, prob]) => (
                      <li key={cls} className="lab-prob-item">
                        <div className="lab-prob-row">
                          <span>{cls}</span>
                          <span>{(prob * 100).toFixed(1)}%</span>
                        </div>
                        <div className="lab-prob-track" aria-hidden="true">
                          <div
                            className="lab-prob-fill"
                            style={{ width: `${Math.min(100, Math.max(0, prob * 100))}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {predictionResult.flags.length > 0 && (
                  <div className="lab-status lab-status--notice lab-prediction-flags" role="status">
                    <strong>Physics &amp; Triage Flags</strong>
                    <ul>
                      {predictionResult.flags.map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {predictionResult.top_features.length > 0 && (
                  <div className="lab-importance-block">
                    <h3>Global Model Feature Importance</h3>
                    <p className="lab-importance-note">
                      Model-wide Random Forest importances across training features (not
                      candidate-specific explanations).
                    </p>
                    <ul className="lab-importance-list">
                      {predictionResult.top_features.map((item) => (
                        <li key={item.feature}>
                          <code>{item.feature}</code>
                          <span>{(item.contribution * 100).toFixed(1)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="lab-model-meta">
                  <p>
                    <strong>Model:</strong> {predictionResult.model_name} (
                    <code>{predictionResult.model_version}</code>)
                  </p>
                  <p>
                    <strong>Model Evaluation Metrics (v1 test split):</strong> Accuracy{" "}
                    {(predictionResult.model_test_accuracy * 100).toFixed(1)}% · Macro F1{" "}
                    {(predictionResult.model_test_macro_f1 * 100).toFixed(1)}%{" "}
                    <span className="lab-muted">
                      (dataset evaluation metrics, not per-candidate confidence)
                    </span>
                  </p>
                </div>
              </div>
            )}

            <p className="lab-disclaimer">
              <small>{predictionResult?.disclaimer ?? FEATURE_SPEC.disclaimer}</small>
            </p>
          </section>

          {loadedExample && (
            <section className="panel lab-example-card" aria-label="NASA reference classification">
              <h2>
                NASA Reference Classification{" "}
                {modifiedSinceLoad && <small className="lab-muted">(inputs modified)</small>}
              </h2>
              <dl className="lab-meta-list">
                <div>
                  <dt>Example ID</dt>
                  <dd>
                    <code>{loadedExample.id}</code>
                  </dd>
                </div>
                <div>
                  <dt>Catalog Source</dt>
                  <dd>
                    <code>{loadedExample.source}</code>
                  </dd>
                </div>
                <div>
                  <dt>NASA Reference Label</dt>
                  <dd>
                    <strong>{loadedExample.label}</strong>
                  </dd>
                </div>
              </dl>
              <p className="lab-reference-note">
                This label is the NASA catalog reference classification stored in{" "}
                <code>demo_examples.json</code>, kept separate from any ML model prediction.
              </p>
            </section>
          )}

          <section className="panel lab-summary-card">
            <h2>Validation &amp; Input Summary</h2>

            {invalidFeatures.length > 0 ? (
              <div className="lab-status lab-status--error" role="alert">
                <strong>Validation warning:</strong>{" "}
                {invalidFeatures.map((f) => f.label).join(", ")}{" "}
                {invalidFeatures.length === 1 ? "is" : "are"} outside valid model bounds or
                non-numeric.
              </div>
            ) : outsideSliderFeatures.length > 0 ? (
              <div className="lab-status lab-status--notice" role="status">
                <strong>Valid inputs (outside slider range):</strong>{" "}
                {outsideSliderFeatures.map((f) => f.label).join(", ")} exceed slider track bounds
                but remain within valid domain limits.
              </div>
            ) : (
              <div className="lab-status lab-status--ok" role="status">
                All 7 features are valid and within slider bounds.
              </div>
            )}

            <dl className="lab-summary-list">
              {FEATURE_SPEC.features.map((feature) => {
                const v = validations[feature.name];
                const raw = rawInputs[feature.name].trim();
                const displayValue = v.isValidNumber
                  ? `${values[feature.name]} ${feature.unit}`
                  : raw === ""
                    ? "Empty"
                    : `Invalid ("${raw}")`;
                return (
                  <div key={feature.name} className="lab-summary-row">
                    <dt>
                      <span className="lab-summary-label">{feature.label}</span>
                      <code className="lab-summary-key">{feature.name}</code>
                    </dt>
                    <dd
                      className={
                        v.status === "outside_valid" || v.status === "invalid_number"
                          ? "lab-val--error"
                          : v.status === "outside_slider"
                            ? "lab-val--notice"
                            : ""
                      }
                    >
                      {displayValue}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
