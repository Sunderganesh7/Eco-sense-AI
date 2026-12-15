import { useEffect, useRef, useState } from "react";

/**
 * Keeps a background/hero <video> playing smoothly across tab switches,
 * bfcache restores, and transient stall events without duplicate listeners.
 */
export default function useStableVideo(enabled = true) {
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const video = videoRef.current;
    if (!video) return;

    let stallTimer = null;

    const safePlay = () => {
      video.muted = true;
      video.playsInline = true;
      if (video.readyState >= 2) {
        setVideoReady(true);
      }
      if (video.paused && !document.hidden) {
        const p = video.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      }
    };

    const onPlaying = () => setVideoReady(true);
    const onEnded = () => {
      if (video.loop && !document.hidden) {
        video.currentTime = 0;
        safePlay();
      }
    };
    const onStalled = () => {
      if (document.hidden) return;
      clearTimeout(stallTimer);
      stallTimer = setTimeout(safePlay, 400);
    };
    const onError = () => setVideoReady(false);
    const onVisibility = () => {
      if (document.hidden) {
        if (!video.paused) video.pause();
      } else {
        safePlay();
      }
    };

    safePlay();
    video.addEventListener("playing", onPlaying);
    video.addEventListener("ended", onEnded);
    video.addEventListener("stalled", onStalled);
    video.addEventListener("error", onError);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", safePlay);

    return () => {
      clearTimeout(stallTimer);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("stalled", onStalled);
      video.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", safePlay);
    };
  }, [enabled]);

  return { videoRef, videoReady, setVideoReady };
}
