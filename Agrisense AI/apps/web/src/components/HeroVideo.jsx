import { useRef, useEffect, useState } from 'react';

export default function HeroVideo({
  src,
  className = '',
  preload = 'auto',
  objectPosition = 'center',
}) {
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
  }, [src]);

  return (
    <video
      ref={videoRef}
      key={src}
      src={encodeURI(src)}
      autoPlay
      muted
      loop
      playsInline
      preload={preload}
      onLoadedData={() => setReady(true)}
      onCanPlay={() => setReady(true)}
      aria-hidden="true"
      style={{ objectPosition }}
      className={`w-full h-full object-cover bg-white transition-opacity duration-300 ${
        ready ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
