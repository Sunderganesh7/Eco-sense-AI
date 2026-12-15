import { useState, useRef, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MdMenu } from 'react-icons/md';
import { Sidebar } from './Sidebar';

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isOverviewPage = location.pathname === '/';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let stallTimer: ReturnType<typeof setTimeout> | undefined;

    const safePlay = () => {
      video.muted = true;
      video.playsInline = true;
      if (video.readyState >= 2) {
        setVideoReady(true);
      }
      if (video.paused && !document.hidden) {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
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
      if (stallTimer) clearTimeout(stallTimer);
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

    if (video.readyState < 2) {
      setVideoReady(false);
    }
    safePlay();

    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', onEnded);
    video.addEventListener('stalled', onStalled);
    video.addEventListener('error', onError);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', safePlay);

    return () => {
      if (stallTimer) clearTimeout(stallTimer);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('stalled', onStalled);
      video.removeEventListener('error', onError);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', safePlay);
    };
  }, [isOverviewPage]);

  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden relative bg-[#090D0B] text-[#F4F7F5]">
      <div
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#090D0B]"
        aria-hidden="true"
      >
        <video
          key={isOverviewPage ? 'overview-video' : 'feature-video'}
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-300 ease-out ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source
            src={isOverviewPage ? '/videos/overview-optimized.mp4' : '/videos/theme-optimized.mp4'}
            type="video/mp4"
          />
        </video>
        <div
          className={`absolute inset-0 ${
            isOverviewPage
              ? 'bg-gradient-to-b from-[#08120e]/60 via-[#08120e]/45 to-[#08120e]/65'
              : 'bg-[#090D0B]/52'
          }`}
        />
      </div>

      <div className="relative z-10 flex shrink-0">
        <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      </div>

      <div className="flex flex-col flex-1 min-w-0 lg:overflow-hidden relative z-10">
        {/* Mobile navigation bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b flex items-center justify-between shrink-0 text-white bg-[rgba(12,17,15,0.72)] border-[rgba(255,255,255,0.09)]">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-lg text-[#D1E8DE] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Open navigation menu"
          >
            <MdMenu className="w-6 h-6" />
          </button>
          <span className="font-bold text-sm tracking-tight text-white">CarbonWise AI</span>
          <div className="w-8" aria-hidden="true" />
        </header>

        <main
          className={`flex-1 overflow-y-auto overflow-x-hidden relative z-10 bg-transparent ${
            isOverviewPage ? '' : 'carbon-theme-shell'
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
