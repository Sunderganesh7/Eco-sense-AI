import { Link, useLocation } from 'react-router-dom';
import {
  MdDashboard,
  MdEmojiNature,
  MdPark,
  MdAutoAwesome,
  MdEmojiEvents,
  MdTimeline,
  MdScore,
  MdArrowBack,
  MdClose,
} from 'react-icons/md';

const sidebarLinks = [
  { path: '/', label: 'Overview', icon: MdDashboard },
  { path: '/calculator', label: 'Carbon Calculator', icon: MdEmojiNature },
  { path: '/ai-coach', label: 'AI Sustainability Coach', icon: MdAutoAwesome },
  { path: '/simulator', label: 'Reduction Simulator', icon: MdPark },
  { path: '/challenges', label: 'Eco Challenges', icon: MdEmojiEvents },
  { path: '/dashboard', label: 'Progress Tracking', icon: MdTimeline },
  { path: '/sustainability-score', label: 'Sustainability Score', icon: MdScore },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const PORTAL_STORAGE_KEY = 'ecosense_main_portal_url';

function isSafeHttpUrl(candidate: string): string | null {
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
    }
  } catch {
    // Ignore invalid URLs
  }
  return null;
}

function resolveMainPortalUrl(): string {
  if (typeof window !== 'undefined') {
    const portalParam = new URLSearchParams(window.location.search).get('portal')?.trim();
    if (portalParam) {
      const validParam = isSafeHttpUrl(portalParam);
      if (validParam) {
        try {
          window.sessionStorage.setItem(PORTAL_STORAGE_KEY, validParam);
        } catch {
          // Ignore storage errors
        }
        return validParam;
      }
    }

    try {
      const stored = window.sessionStorage.getItem(PORTAL_STORAGE_KEY);
      if (stored) {
        const validStored = isSafeHttpUrl(stored);
        if (validStored) return validStored;
      }
    } catch {
      // Ignore storage errors
    }

    if (document.referrer) {
      const validReferrer = isSafeHttpUrl(document.referrer);
      if (validReferrer && !validReferrer.startsWith(window.location.origin)) {
        try {
          window.sessionStorage.setItem(PORTAL_STORAGE_KEY, validReferrer);
        } catch {
          // Ignore storage errors
        }
        return validReferrer;
      }
    }
  }

  const configuredPortalUrl = import.meta.env.VITE_MAIN_PORTAL_URL?.trim();
  if (configuredPortalUrl) {
    const valid = isSafeHttpUrl(configuredPortalUrl);
    if (valid) return valid;
  }

  return import.meta.env.DEV
    ? 'http://localhost:8000'
    : 'https://eco-sense-ai-zeta.vercel.app';
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const location = useLocation();
  const mainPortalUrl = resolveMainPortalUrl();

  const sidebarContent = (
    <aside className="w-[260px] shrink-0 flex flex-col border-r border-white/15 bg-[rgba(10,16,13,0.60)] backdrop-blur-sm relative overflow-hidden h-full select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3 text-white">
          <div className="flex items-center justify-center text-[#34D399] rounded-lg p-1.5 flex-shrink-0 border bg-[rgba(22,30,26,0.65)] border-white/15">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path
                fillRule="evenodd"
                d="M12 2C6.477 2 2 6.477 2 12c0 5.523 4.477 10 10 10s10-4.477 10-10C22 6.477 17.523 2 12 2zM9.5 16.5l-4-4 1.414-1.414L9.5 13.672l6.086-6.086L17 9l-7.5 7.5z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="flex flex-col justify-center">
            <h2 className="text-[18px] font-bold tracking-[-0.5px] leading-tight text-[#FFFFFF]">
              CarbonWise AI
            </h2>
            <p className="text-[10px] font-medium mt-0.5 tracking-wider uppercase text-[#98A69E]">
              For a Greener Tomorrow
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#D1E8DE] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close navigation menu"
          >
            <MdClose className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 space-y-1 px-3 py-4 overflow-y-auto overflow-x-hidden">
        <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#98A69E]">
          Menu
        </div>

        {sidebarLinks.map((link) => {
          let isActive = false;
          if (link.path === '/') {
            isActive = location.pathname === '/';
          } else if (link.path === '/dashboard') {
            isActive = location.pathname === '/dashboard';
          } else {
            isActive = location.pathname.startsWith(link.path);
          }
          const Icon = link.icon;

          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors relative group ${
                isActive
                  ? 'bg-[#122B22]/85 text-[#F4F7F5] font-semibold border border-[#10B981]/35'
                  : 'text-[#C4D0C8] hover:bg-white/10 hover:text-[#F4F7F5] border border-transparent'
              }`}
            >
              <div className="w-5 flex justify-center items-center flex-shrink-0">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-[#34D399]' : 'text-[#FFFFFF]'
                  }`}
                />
              </div>
              <span className="leading-[1.25]">{link.label}</span>
            </Link>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/10" />

        <a
          href={mainPortalUrl}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 mb-2 rounded-[10px] text-[13px] font-semibold transition-all duration-200 cursor-pointer border focus:outline-none group bg-[rgba(22,30,26,0.60)] border-white/15 text-[#F4F7F5] hover:bg-[rgba(30,43,38,0.80)] hover:border-[#10B981]/40"
        >
          <MdArrowBack className="w-[17px] h-[17px] shrink-0 text-[#FFFFFF] transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Eco Sense AI</span>
        </a>
      </nav>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:flex h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
