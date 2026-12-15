import useStableVideo from '../hooks/useStableVideo';

export default function HeroVideo({
  src,
  className = '',
  preload = 'metadata',
  objectPosition = 'center',
}) {
  const { videoRef, ready, setReady } = useStableVideo(src, { observeViewport: true });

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
