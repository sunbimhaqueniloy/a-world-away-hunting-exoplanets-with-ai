import { useEffect, useState } from "react";
import { SiteBackground } from "./components/SiteBackground";
import { AppLayout, type Page } from "./layout/AppLayout";
import { Placeholder } from "./pages/Placeholder";
import { PredictionLabPage } from "./pages/PredictionLabPage";
import { SimulationPage } from "./pages/SimulationPage";

// To build a page, replace its Placeholder with your component.
const PAGES: Page[] = [
  { path: "/", label: "Simulation", element: <SimulationPage /> },
  { path: "/lab", label: "Prediction Lab", element: <PredictionLabPage /> },
  { path: "/explorer", label: "Data Explorer", element: <Placeholder title="Data Explorer" note="Browse stars and filter them." /> },
  { path: "/triage", label: "Triage Queue", element: <Placeholder title="Triage Queue" note="Ranked candidates and disagreements with NASA labels." /> },
  { path: "/dashboards", label: "Dashboards", element: <Placeholder title="Dashboards" note="Candidate, model and researcher reports." /> },
];

// Minimal hash routing. Swap in React Router if you need URL parameters or nested pages.
export default function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  const current = PAGES.find((p) => `#${p.path}` === hash) ?? PAGES[0];
  return (
    <>
      <SiteBackground />
      <AppLayout pages={PAGES} current={current} />
    </>
  );
}
