import React, { useState, useRef, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";

import Dashboard from "./pages/Dashboard";
import AnalysisHistory from "./pages/AnalysisHistory";
import CompareImages from "./pages/CompareImages";
import TimeLapse from "./pages/TimeLapse";
import Monitoring from "./pages/Monitoring";
import GeoGuardian from "./pages/GeoGuardian"; // Import GeoGuardian Page

import Sidebar from "./components/Sidebar";
import { AnalysisProvider } from "./context/AnalysisContext";

const Layout = ({ children }) => {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register" || location.pathname === "/";
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!isAuthPage && videoRef.current && videoRef.current.readyState >= 2) {
      setVideoReady(true);
    }
  }, [isAuthPage]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="relative flex h-screen bg-[#070b14] overflow-hidden">
      {/* Global GeoGuardian Theme Video Background */}
      <div
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#070b14]"
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-300 ease-out ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src="/theme.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#070b14]/55" />
      </div>

      <Sidebar />
      <div className="relative z-10 flex-1 ml-[280px] flex flex-col overflow-y-auto geoguardian-theme-shell">
        <main className="flex-1 bg-transparent">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AnalysisProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />


            <Route
              path="/dashboard"
              element={
                  <Dashboard />
              }
            />

            <Route
              path="/geoguardian"
              element={
                  <GeoGuardian />
              }
            />

            <Route
              path="/analysis-history"
              element={
                  <AnalysisHistory />
              }
            />

            <Route
              path="/compare"
              element={
                  <CompareImages />
              }
            />

            <Route
              path="/timelapse"
              element={
                  <TimeLapse />
              }

            />
            <Route
              path="/monitoring"
              element={
                  <Monitoring />
              }
            />

          </Routes>
        </Layout>
      </AnalysisProvider>
    </Router>
  );
}

export default App;