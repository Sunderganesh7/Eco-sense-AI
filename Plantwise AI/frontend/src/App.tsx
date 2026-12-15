import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { NewCheckPage } from './pages/NewCheckPage';
import { MapExplorerPage } from './pages/MapExplorerPage';
import { SchemesPage } from './pages/SchemesPage';
import { SpeciesPage } from './pages/SpeciesPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { AssistantPage } from './pages/AssistantPage';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [navigationPayload, setNavigationPayload] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Keep dark glass theme active
  useEffect(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('plantwise-theme', 'dark');
  }, []);

  // Keep persistent background video playing smoothly across tab switches & stalls
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let stallTimer: ReturnType<typeof setTimeout> | undefined;

    const safePlay = () => {
      video.muted = true;
      video.playsInline = true;
      if (video.readyState >= 2) {
        video.classList.add('is-ready');
      }
      if (video.paused && !document.hidden) {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    };

    const onPlaying = () => video.classList.add('is-ready');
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
    const onError = () => video.classList.remove('is-ready');
    const onVisibility = () => {
      if (document.hidden) {
        if (!video.paused) video.pause();
      } else {
        safePlay();
      }
    };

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
  }, []);

  const handleNavigate = (tab: string, payload?: any) => {
    setCurrentTab(tab);
    setNavigationPayload(payload || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCurrentPage = () => {
    switch (currentTab) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'new-check':
        return (
          <NewCheckPage
            initialCoordinates={navigationPayload}
            onNavigate={handleNavigate}
          />
        );
      case 'map-explorer':
        return <MapExplorerPage onNavigate={handleNavigate} />;
      case 'schemes':
        return <SchemesPage />;
      case 'species':
        return <SpeciesPage />;
      case 'monitoring':
        return <MonitoringPage />;
      case 'certificates':
        return <CertificatesPage initialData={navigationPayload} />;
      case 'assistant':
        return <AssistantPage initialContext={navigationPayload} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="relative flex min-h-screen bg-transparent text-zinc-900 dark:text-zinc-100 transition-colors duration-150">
      {/* Persistent Full-Screen PlantWise Theme Video Background */}
      <div className="pw-video-bg no-print" aria-hidden="true">
        <video
          ref={videoRef}
          className="pw-video-el"
          src="/videos/plantwise-optimized.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={(e) => e.currentTarget.classList.add('is-ready')}
          onCanPlay={(e) => e.currentTarget.classList.add('is-ready')}
        />
        <div className="pw-video-overlay" />
      </div>

      <div className="relative z-10 flex min-h-screen w-full">
        {/* Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={(tab) => handleNavigate(tab)}
        />

        {/* Main Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
          <main className="flex-1 pt-4 pb-16">
            {renderCurrentPage()}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
