import React, { useState, useEffect } from 'react';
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

  // Keep dark glass theme active
  useEffect(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('plantwise-theme', 'dark');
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
          className="pw-video-el"
          src="/plantwise.mp4"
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
