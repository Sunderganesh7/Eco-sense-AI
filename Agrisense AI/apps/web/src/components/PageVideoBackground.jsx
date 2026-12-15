import { useRef, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_VIDEOS = {
  '/': '/Dahboard.mp4',
  '/recommend': '/Crop adivisory.mp4',
  '/disease': '/Disease Scaner.mp4',
  '/field-scanner': '/Disease Scaner.mp4',
  '/market': '/Market.mp4',
  '/pests': '/Pest alert.mp4',
  '/pest': '/Pest alert.mp4',
  '/smart-alerts': '/Pest alert.mp4',
  '/simulator': '/what if simulator.mp4',
  '/whatif': '/what if simulator.mp4',
  '/profit-planner': '/Profit planner.mp4',
  '/schemes': '/Gov scheme.mp4',
  '/fields': '/My field , rotation planneer,.mp4',
  '/planner': '/Tractor.mp4',
};

const DEFAULT_VIDEO = '/Dahboard.mp4';

export default function PageVideoBackground() {
  const { pathname } = useLocation();
  const videoSrc = ROUTE_VIDEOS[pathname] || DEFAULT_VIDEO;
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    const el = videoRef.current;
    if (!el) return;

    if (el.readyState >= 2) {
      setReady(true);
    }

    const motionReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!motionReduced) {
      el.play().catch(() => {});
    }
  }, [videoSrc]);

  return (
    <div
      className="fixed inset-0 z-0 w-full h-full overflow-hidden pointer-events-none bg-[#06110b]"
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        key={videoSrc}
        src={encodeURI(videoSrc)}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onLoadedData={() => setReady(true)}
        onCanPlay={() => setReady(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4, 10, 8, 0.24) 0%, rgba(4, 10, 8, 0.30) 50%, rgba(4, 10, 8, 0.42) 100%)',
        }}
      />
    </div>
  );
}
