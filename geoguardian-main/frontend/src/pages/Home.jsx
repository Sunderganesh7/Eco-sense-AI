import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Satellite, AlertTriangle, TrendingUp, ArrowLeft, ArrowRight } from "lucide-react";
import { resolveMainPortalUrl } from "../utils/portal";
import GeoGuardianLogo from "../components/GeoGuardianLogo";

const SATELLITE_VIDEO_PRIMARY = "/14826528_3840_2160_30fps.mp4";

export default function Home() {
  const mainPortalUrl = resolveMainPortalUrl();
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      setVideoReady(true);
    }
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#070b14] text-slate-100 flex flex-col justify-center items-center">
      {/* Full-Screen Satellite Earth Observation Video Background */}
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
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ease-out ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={SATELLITE_VIDEO_PRIMARY} type="video/mp4" />
        </video>

        {/* Subtle Navy Readability Overlay — keeps 4K video clearly visible */}
        <div className="absolute inset-0 bg-[#070b14]/45" />
      </div>

      {/* Top-left Back to Eco Sense AI button */}
      <div className="absolute top-6 left-6 z-20">
        <a
          href={mainPortalUrl}
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault();
              window.location.href = mainPortalUrl;
            }
          }}
          id="geoguardian-home-back-to-ecosense-btn"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/90 text-slate-200 hover:text-white text-sm font-semibold border border-slate-700/60 backdrop-blur-md shadow-lg transition-all duration-200 group"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back to Eco Sense AI</span>
        </a>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-3xl mx-auto px-5 sm:px-8 text-center">
        {/* Brand Identity */}
        <div className="mb-6 sm:mb-7">
          <div className="inline-flex items-center justify-center p-2.5 bg-[#0a1320]/65 border border-white/10 backdrop-blur-sm rounded-xl shadow-md mb-3.5">
            <GeoGuardianLogo className="w-6 h-6" />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-bold tracking-tight text-white mb-2 leading-tight">
            Geo<span className="text-teal-400">Guardian</span>
          </h1>

          <div className="inline-flex items-center justify-center gap-2 text-slate-200/90 text-sm sm:text-[15px] font-normal">
            <Satellite className="w-4 h-4 text-teal-400/85 flex-shrink-0" />
            <p>Environmental Change Detection &amp; Alert Intelligence</p>
          </div>
        </div>

        {/* Three Balanced Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-7">
          <div className="bg-[#0a1320]/60 backdrop-blur-sm border border-white/10 p-4 rounded-xl shadow-md transition-colors duration-200 hover:bg-[#0e1a2b]/75 hover:border-teal-400/25 flex flex-col items-center justify-center">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-400/15 flex items-center justify-center mb-2.5">
              <Satellite className="w-4 h-4 text-teal-400" />
            </div>
            <p className="text-[15px] font-semibold text-slate-100 leading-snug">
              Satellite Imagery
            </p>
            <p className="text-[13px] text-slate-300/80 mt-1 font-normal leading-snug">
              Sentinel-2 Multi-Spectral
            </p>
          </div>

          <div className="bg-[#0a1320]/60 backdrop-blur-sm border border-white/10 p-4 rounded-xl shadow-md transition-colors duration-200 hover:bg-[#0e1a2b]/75 hover:border-teal-400/25 flex flex-col items-center justify-center">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-400/15 flex items-center justify-center mb-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-[15px] font-semibold text-slate-100 leading-snug">
              Real-Time Alerts
            </p>
            <p className="text-[13px] text-slate-300/80 mt-1 font-normal leading-snug">
              Automated Anomaly Detection
            </p>
          </div>

          <div className="bg-[#0a1320]/60 backdrop-blur-sm border border-white/10 p-4 rounded-xl shadow-md transition-colors duration-200 hover:bg-[#0e1a2b]/75 hover:border-teal-400/25 flex flex-col items-center justify-center">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-400/15 flex items-center justify-center mb-2.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[15px] font-semibold text-slate-100 leading-snug">
              Change Tracking
            </p>
            <p className="text-[13px] text-slate-300/80 mt-1 font-normal leading-snug">
              Temporal Land-Cover Analysis
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="flex justify-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#0d9488] hover:bg-[#0f766e] border border-white/10 text-white rounded-lg font-medium text-sm shadow-md transition-colors duration-200"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
