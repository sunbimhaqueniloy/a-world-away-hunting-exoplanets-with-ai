import { memo, useEffect, useState } from "react";

const BACKGROUND_VIDEO_SRC = "/videos/site-background0.mp4";

function getReducedMotionPreference(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const SiteBackground = memo(function SiteBackground() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    getReducedMotionPreference
  );
  const [videoReady, setVideoReady] = useState<boolean>(false);
  const [videoFailed, setVideoFailed] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleChange();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const showVideo = !prefersReducedMotion && !videoFailed;

  return (
    <div
      className={`site-bg${videoReady && showVideo ? " site-bg--active" : ""}`}
      aria-hidden="true"
    >
      {showVideo && (
        <video
          className="site-bg__video"
          src={BACKGROUND_VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          onCanPlay={() => setVideoReady(true)}
          onError={() => {
            setVideoReady(false);
            setVideoFailed(true);
          }}
        />
      )}
      <div className="site-bg__overlay" />
    </div>
  );
});
