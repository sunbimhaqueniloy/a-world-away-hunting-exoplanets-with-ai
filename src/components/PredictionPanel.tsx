import { useEffect, useRef, useState } from "react";
import { api, usingMock, type PredictionResponse } from "../api";
import type { TransitParams } from "../simulation/transit";

export function PredictionPanel({ params }: { params: TransitParams }) {
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);

  // A result belongs to the inputs that produced it, so clear it when they change.
  useEffect(() => {
    latest.current++;
    setResult(null); setError(""); setLoading(false);
  }, [params]);

  async function run() {
    const id = ++latest.current;
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await api.predict({ parameters: params });
      if (id === latest.current) setResult(response);
    } catch (e) {
      if (id === latest.current) setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2>Prediction {usingMock && <small>(mock mode)</small>}</h2>
      <button onClick={run} disabled={loading}>{loading ? "Running…" : "Run prediction"}</button>
      {error && <p role="alert">{error}</p>}
      {result && (
        <p>
          {result.message} Class: {result.label ?? "none"}. Triage confidence:{" "}
          {result.confidence === null ? "none" : `${(result.confidence * 100).toFixed(1)}%`}. Model: {result.modelVersion}.
        </p>
      )}
      <p><small>A triage aid, not a scientific confirmation.</small></p>
    </section>
  );
}
