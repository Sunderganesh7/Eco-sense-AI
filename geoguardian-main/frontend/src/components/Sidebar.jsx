import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Shield, Image, Film,
  Activity, History, ArrowLeft
} from "lucide-react";
import { resolveMainPortalUrl } from "../utils/portal";
import GeoGuardianLogo from "./GeoGuardianLogo";

const Sidebar = () => {
  const location = useLocation();
  const mainPortalUrl = resolveMainPortalUrl();

  const isGeoActive = (path) => {
    if (path === '/geoguardian' && location.pathname === '/') return true;
    return location.pathname === path;
  };

  const NavItem = ({ to, icon: Icon, label }) => {
    const active = isGeoActive(to);
    return (
      <Link
        to={to}
        className={`flex items-center gap-3.5 px-4 py-3 rounded-[10px] transition-all duration-200 text-[14px] font-medium group relative overflow-hidden ${
          active
            ? 'bg-[#183C3A]/85 text-[#F1F5F9] border border-[#00B894]/40'
            : 'text-[#CBD5E1] hover:bg-[#1B2B40]/80 hover:text-[#F1F5F9] border border-transparent'
        }`}
      >
        <Icon 
          className={`w-[18px] h-[18px] transition-colors duration-200 flex-shrink-0 relative z-10 ${
            active ? 'text-[#00B894]' : 'text-[#A0AEC0] group-hover:text-[#00B894]'
          }`} 
          strokeWidth={active ? 2.5 : 2} 
        />
        <span className="tracking-wide relative z-10">{label}</span>
      </Link>
    );
  };

  return (
    <aside className="w-[280px] bg-[rgba(17,28,46,0.35)] text-[#F1F5F9] flex flex-col h-screen fixed left-0 top-0 overflow-hidden border-r border-[rgba(148,163,184,0.12)] z-40">
      <div className="px-5 py-8 flex flex-col h-full relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3.5 mb-10 pl-1">
          <div className="bg-[rgba(22,35,56,0.55)] p-1.5 rounded-xl border border-[rgba(148,163,184,0.16)] flex-shrink-0 flex items-center justify-center w-[40px] h-[40px]">
            <GeoGuardianLogo className="w-6 h-6" />
          </div>
          <div className="flex flex-col justify-center mt-0.5">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#F1F5F9] leading-none mb-1.5">
              Geo<span className="text-[#00B894]">Guardian</span>
            </h2>
            <p className="text-[9px] text-[#A0AEC0] font-bold uppercase tracking-[1.5px] leading-[1.3] flex flex-col">
              <span>Environmental</span>
              <span>Intelligence</span>
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 flex-1 relative z-20">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          
          <div className="h-4"></div> {/* Separation for hierarchy */}
          
          <NavItem to="/geoguardian" icon={Shield} label="GeoGuardian" />
          <NavItem to="/compare" icon={Image} label="Compare" />
          <NavItem to="/timelapse" icon={Film} label="Timelapse" />
          <NavItem to="/monitoring" icon={Activity} label="Monitoring" />
          <NavItem to="/analysis-history" icon={History} label="History" />
        </nav>

        {/* Footer */}
        <div className="mt-auto pt-5 border-t border-[rgba(148,163,184,0.12)] relative z-20 pb-1">
          <a
            href={mainPortalUrl}
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                window.location.href = mainPortalUrl;
              }
            }}
            id="geoguardian-back-to-ecosense-btn"
            className="flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 text-[13px] font-medium text-[#A0AEC0] hover:text-[#F1F5F9] group border border-transparent hover:bg-[#1B2B40]/80"
          >
            <ArrowLeft className="w-[16px] h-[16px] group-hover:text-[#00B894] transition-transform duration-200 group-hover:-translate-x-1 flex-shrink-0" strokeWidth={2} />
            <span className="tracking-wide">Back to Eco Sense AI</span>
          </a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
