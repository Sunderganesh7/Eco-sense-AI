import React from "react";

export default function GeoGuardianLogo({ className = "w-6 h-6" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Globe */}
      <circle
        cx="32"
        cy="34"
        r="16"
        fill="#0F233A"
        stroke="#14B8A6"
        strokeWidth="2.4"
      />
      {/* Natural Vegetation / Land-Cover Accent */}
      <path
        d="M23.5 31C26.2 27.2 31 26.2 34.8 28.4C37.4 30 37.9 34.2 35.2 36.8C32.5 39.4 27.3 39.4 24.6 36.8C22.5 34.8 22.3 32.7 23.5 31Z"
        fill="#22C55E"
        fillOpacity="0.28"
        stroke="#34D399"
        strokeWidth="1.5"
      />
      {/* Latitude & Meridian */}
      <path
        d="M16.5 34H47.5"
        stroke="#14B8A6"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse
        cx="32"
        cy="34"
        rx="8"
        ry="16"
        stroke="#14B8A6"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Satellite Orbital Path */}
      <path
        d="M9 43C15 24 37 11 55 19"
        stroke="#2DD4BF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Satellite Observation Node */}
      <g transform="translate(49 15) rotate(24)">
        <rect x="-3.8" y="-2.6" width="7.6" height="5.2" rx="1.2" fill="#F8FAFC" />
        <rect x="-9.5" y="-1.6" width="4.6" height="3.2" rx="0.6" fill="#2DD4BF" />
        <rect x="4.9" y="-1.6" width="4.6" height="3.2" rx="0.6" fill="#2DD4BF" />
      </g>
    </svg>
  );
}
