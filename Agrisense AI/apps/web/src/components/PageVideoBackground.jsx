import { useLocation } from 'react-router-dom';
import useStableVideo from '../hooks/useStableVideo';

const ROUTE_VIDEOS = {
  '/': '/videos/dashboard.mp4',
  '/recommend': '/videos/crop-advisory.mp4',
  '/disease': '/videos/disease-scanner.mp4',
  '/field-scanner': '/videos/disease-scanner.mp4',
  '/market': '/videos/market.mp4',
  '/pests': '/videos/pest-alert.mp4',
  '/pest': '/videos/pest-alert.mp4',
  '/smart-alerts': '/videos/pest-alert.mp4',
  '/simulator': '/videos/what-if-simulator.mp4',
  '/whatif': '/videos/what-if-simulator.mp4',
  '/profit-planner': '/videos/profit-planner.mp4',
  '/schemes': '/videos/gov-scheme.mp4',
  '/fields': '/videos/my-fields.mp4',
  '/planner': '/videos/tractor.mp4',
};

const DEFAULT_VIDEO = '/videos/dashboard.mp4';

export default function PageVideoBackground() {
  const { pathname } = useLocation();
  const videoSrc = ROUTE_VIDEOS[pathname] || DEFAULT_VIDEO;
  const { videoRef, ready, setReady } = useStableVideo(videoSrc);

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
