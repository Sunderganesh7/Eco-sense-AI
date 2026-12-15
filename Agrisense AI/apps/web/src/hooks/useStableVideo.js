import { useEffect, useRef, useState } from 'react';

/**
 * Resilient video lifecycle hook for AgriSense AI backgrounds & hero sections.
 * Handles reduced-motion, safe autoplay promises, stall/loop recovery,
 * visibilitychange/pageshow resume, and optional viewport IntersectionObserver.
 */
export default function useStableVideo(srcKey, { observeViewport = false } = {}) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    let stallTimer = null;
    let isVisible = !observeViewport;

    const motionReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (el.readyState < 2) {
      setReady(false);
    } else {
      setReady(true);
    }

    const safePlay = () => {
      el.muted = true;
      el.playsInline = true;
      if (el.readyState >= 2) {
        setReady(true);
      }
      if (!motionReduced && isVisible && !document.hidden && el.paused) {
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    };

    const onPlaying = () => setReady(true);
    const onEnded = () => {
      if (el.loop && !motionReduced && isVisible && !document.hidden) {
        el.currentTime = 0;
        safePlay();
      }
    };
    const onStalled = () => {
      if (document.hidden || !isVisible) return;
      clearTimeout(stallTimer);
      stallTimer = setTimeout(safePlay, 400);
    };
    const onError = () => setReady(false);
    const onVisibility = () => {
      if (document.hidden) {
        if (!el.paused) el.pause();
      } else {
        safePlay();
      }
    };

    let observer = null;
    if (observeViewport && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              safePlay();
            } else if (!el.paused) {
              el.pause();
            }
          });
        },
        { rootMargin: '120px 0px', threshold: 0.05 }
      );
      observer.observe(el);
    }

    safePlay();
    el.addEventListener('playing', onPlaying);
    el.addEventListener('ended', onEnded);
    el.addEventListener('stalled', onStalled);
    el.addEventListener('error', onError);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', safePlay);

    return () => {
      clearTimeout(stallTimer);
      if (observer) observer.disconnect();
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('stalled', onStalled);
      el.removeEventListener('error', onError);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', safePlay);
    };
  }, [srcKey, observeViewport]);

  return { videoRef, ready, setReady };
}
