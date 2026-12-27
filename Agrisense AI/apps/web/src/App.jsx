import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom'
import { LanguageProvider, useLanguage } from './contexts/LanguageContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { LocationProvider } from './contexts/LocationContext'
import { ToastProvider } from './components/NotificationToast'
import LanguageSwitcher from './components/LanguageSwitcher'
import AzureTranslate from './components/AzureTranslate'
import PageVideoBackground from './components/PageVideoBackground'
import Dashboard from './pages/Dashboard'
import Recommend from './pages/Recommend'
import Fields from './pages/Fields'
import Market from './pages/Market'
import Planner from './pages/Planner'
import Profile from './pages/Profile'
import YieldPredict from './pages/YieldPredict'
// DiseaseDetection merged into FieldScanner
import PestAlerts from './pages/PestAlerts'
import Fertilizer from './pages/Fertilizer'
import Community from './pages/Community'
import Feedback from './pages/Feedback'
import Login from './pages/Login'
import Landing from './pages/Landing'
import WhatIfSimulator from './pages/WhatIfSimulator'
import SmartAlerts from './pages/SmartAlerts'
import ProfitPlanner from './pages/ProfitPlanner'
import FieldScanner from './pages/FieldScanner'

import { resolveMainPortalUrl } from './utils/portal'
import Weather from './pages/Weather'
import Schemes from './pages/Schemes'
import Loans from './pages/Loans'

/* ─── Navigation Config ─────────────────────────────── */
const NAV_ITEMS = [
  { icon: 'dashboard', label: 'Dashboard', path: '/', end: true },
  { icon: 'cloud', label: 'Weather', path: '/weather' },
  { icon: 'psychology', label: 'Crop Advisory', path: '/recommend' },
  { icon: 'document_scanner', label: 'Disease Scanner', path: '/disease' },
  { icon: 'map', label: 'My Fields', path: '/fields' },
  { icon: 'agriculture', label: 'Rotation Planner', path: '/planner' },
  { icon: 'trending_up', label: 'Market Prices', path: '/market' },
  { icon: 'query_stats', label: 'Yield Prediction', path: '/yield' },
  { icon: 'warning', label: 'Pest Alerts', path: '/pests' },
  { icon: 'water_drop', label: 'Fertilizer', path: '/fertilizer' },
  { icon: 'tune', label: 'What-If Simulator', path: '/simulator' },
  // ── MORE TOOLS
  { section: 'MORE TOOLS' },
  { icon: 'payments', label: 'Profit Planner', path: '/profit-planner' },
  { icon: 'account_balance', label: 'Schemes', path: '/schemes' },
  { icon: 'groups', label: 'Community', path: '/community' },
  { icon: 'forum', label: 'Feedback', path: '/feedback' },
]

const BOTTOM_NAV_ITEMS = [
  { icon: 'dashboard', label: 'Home', path: '/', end: true },
  { icon: 'psychology', label: 'Advisory', path: '/recommend' },
  { icon: 'map', label: 'Fields', path: '/fields' },
  { icon: 'trending_up', label: 'Market', path: '/market' },
]

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/recommend': 'Crop Advisory',
  '/disease': 'Disease Scanner',
  '/pests': 'Pest Alerts',
  '/fields': 'My Fields',
  '/planner': 'Rotation Planner',
  '/fertilizer': 'Fertilizer & Remedies',
  '/market': 'Market Prices',
  '/yield': 'Yield Prediction',
  '/community': 'Community Hub',
  '/feedback': 'Feedback',
  '/profile': 'Profile',
  '/weather': 'Weather',
  '/simulator': 'What-If Simulator',
  '/smart-alerts': 'Smart Alerts',
  '/profit-planner': 'Profit Planner',
  '/field-scanner': 'Disease Scanner',
  '/schemes': 'Government Schemes',
  '/loans': 'Farmer Loans',
}

/* ─── Sidebar (Desktop) ─────────────────────────────── */
function Sidebar({ isOpen, onClose }) {
  const { logout, user } = useAuth()
  const location = useLocation()
  const mainPortalUrl = resolveMainPortalUrl()

  // Close sidebar on route change (mobile)
  useEffect(() => { onClose() }, [location.pathname])

  const displayName = user?.name || user?.phone || 'Sunderganesh'
  const displayInitial = (displayName || 'S')[0].toUpperCase()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-[199] md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed top-0 left-0 bottom-0 h-screen z-[200]
        w-[250px] bg-[#06120e]/45 backdrop-blur-xl text-white flex flex-col justify-between
        transition-transform duration-300 ease-out overflow-hidden select-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Brand & Navigation */}
        <div className="overflow-y-auto hide-scrollbar flex-1">
          <div className="px-5 pt-6 pb-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Logo mark */}
                <div className="w-10 h-10 rounded-xl bg-[#087F5B] flex items-center justify-center text-white shadow-inner">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                </div>
                <div>
                  <h1 className="font-headline font-extrabold text-white text-[17px] tracking-tight leading-none">AgriSense AI</h1>
                  <p className="font-label text-[9px] tracking-[0.18em] text-[#78A796] uppercase font-bold mt-1">
                    <AzureTranslate text="SMART AGRICULTURE" />
                  </p>
                </div>
              </div>
              {/* Mobile close */}
              <button
                className="md:hidden p-1.5 rounded-lg hover:bg-white/10 text-white/70"
                onClick={onClose}
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1 px-3 pb-3">
            {NAV_ITEMS.map((item, idx) => {
              if (item.section) {
                return (
                  <div key={`section-${item.section}`} className="px-3 pt-5 pb-1">
                    <span className="font-label text-[10px] font-bold text-[#5A7E70] uppercase tracking-[0.16em]">
                      <AzureTranslate text={item.section} />
                    </span>
                  </div>
                )
              }
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    isActive
                      ? 'flex items-center gap-3 bg-[#10B981]/25 text-white border border-[#34D399]/50 font-bold rounded-xl px-3.5 py-2.5 transition-all font-body text-[13px]'
                      : 'flex items-center gap-3 text-slate-100 hover:text-white hover:bg-white/15 rounded-xl px-3.5 py-2.5 transition-colors duration-150 font-body text-[13px] font-medium'
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`material-symbols-outlined text-[19px] ${isActive ? 'text-[#34D399]' : 'text-slate-200'}`}
                        style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                      >
                        {item.icon}
                      </span>
                      <span className="truncate"><AzureTranslate text={item.label} /></span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Bottom Section (Always docked at bottom of sidebar) */}
        <div className="p-3 border-t border-white/10 space-y-2.5 shrink-0 bg-transparent">
          {/* Back to Eco Sense AI Button */}
          <a
            href={mainPortalUrl}
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault()
                window.location.href = mainPortalUrl
              }
            }}
            id="back-to-ecosense-btn"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-[#10b981]/20 hover:bg-[#10b981]/30 border border-[#34d399]/35 text-[#a7f3d0] font-bold text-[13px] transition-all group cursor-pointer"
            title="Back to Eco Sense AI"
          >
            <span className="text-base leading-none font-bold transition-transform group-hover:-translate-x-1">←</span>
            <span className="font-body font-bold">Back to Eco Sense AI</span>
          </a>

          {/* User Profile Section */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5 flex items-center justify-between gap-2.5">
            <NavLink to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1 group">
              <div className="w-9 h-9 rounded-full bg-[#087F5B] border border-[#9DEBC1]/30 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {displayInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[12px] text-white truncate leading-tight group-hover:text-[#9DEBC1] transition-colors">
                  {displayName}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[10px] text-amber-300">👑</span>
                  <span className="font-label text-[10px] text-[#9DEBC1] font-semibold leading-none">
                    <AzureTranslate text="Premium Member" />
                  </span>
                </div>
              </div>
            </NavLink>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-[#7A988C] hover:text-white hover:bg-white/10 transition-colors shrink-0"
              title="Logout"
            >
              <span className="material-symbols-outlined text-[19px]">logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

/* ─── TopBar ─────────────────────────────────────────── */
function TopBar({ onMenuToggle }) {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [openMenuPath, setOpenMenuPath] = useState(null)
  const profileMenuRef = useRef(null)

  const profileOpen = openMenuPath === location.pathname
  const title = PAGE_TITLES[location.pathname] || 'AgriSense AI'
  const displayName = user?.name || user?.phone || 'Sunderganesh'
  const initials = (displayName || 'S').trim()[0]?.toUpperCase() || 'S'

  useEffect(() => {
    if (!profileOpen) return undefined
    const handlePointerDown = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setOpenMenuPath(null)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenMenuPath(null)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [profileOpen])

  return (
    <header className="sticky top-0 z-40 bg-[#06130d]/55 backdrop-blur-xl border-b border-white/10 w-full px-4 md:px-8 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden shrink-0 p-2 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/15 transition-colors"
            onClick={onMenuToggle}
            aria-label="Open menu"
          >
            <span className="material-symbols-outlined text-lg">menu</span>
          </button>
          <div className="min-w-0">
            <h1 className="main-title font-headline text-lg sm:text-xl tracking-tight truncate">
              <AzureTranslate text={title} />
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Language switcher */}
          <LanguageSwitcher />

          {/* User profile dropdown */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setOpenMenuPath((prev) => (prev === location.pathname ? null : location.pathname))}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label="User profile menu"
              className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-full pl-1.5 pr-2.5 sm:pr-3 py-1 hover:border-[#34d399]/40 hover:bg-white/15 transition-all cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#087F5B] text-white flex items-center justify-center font-bold text-xs shrink-0">
                {initials}
              </div>
              <span className="font-label text-xs font-semibold text-slate-100 hidden sm:inline truncate max-w-[140px]">
                {displayName}
              </span>
              <span
                className={`material-symbols-outlined text-sm text-slate-300 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
              >
                expand_more
              </span>
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#06140e]/95 backdrop-blur-xl border border-white/15 shadow-2xl py-1.5 z-50"
              >
                <div className="px-3.5 py-2.5 border-b border-white/10 mb-1">
                  <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                  {user?.phone && user?.name && (
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{user.phone}</p>
                  )}
                </div>
                <NavLink
                  to="/profile"
                  role="menuitem"
                  onClick={() => setOpenMenuPath(null)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-100 hover:bg-white/10 hover:text-[#34d399] transition-colors"
                >
                  <span className="material-symbols-outlined text-base text-[#34d399]">person</span>
                  <span>
                    <AzureTranslate text="Profile Settings" />
                  </span>
                </NavLink>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenuPath(null)
                    logout?.()
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer text-left"
                >
                  <span className="material-symbols-outlined text-base">logout</span>
                  <span>
                    <AzureTranslate text="Logout" />
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

/* ─── Bottom Nav (Mobile) ────────────────────────────── */
function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()

  // Close drawer on route change
  useEffect(() => { setMoreOpen(false) }, [location.pathname])

  // Items for the "more" drawer (everything not in bottom nav)
  const moreItems = NAV_ITEMS.filter(
    item => !item.section && !BOTTOM_NAV_ITEMS.some(b => b.path === item.path)
  )

  return (
    <>
      {/* More drawer overlay */}
      {moreOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-[140] md:hidden"
          onClick={() => setMoreOpen(false)}
        />
      )}

      {/* More drawer */}
      <div className={`
        fixed bottom-0 left-0 right-0 z-[145] md:hidden
        bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out
        ${moreOpen ? 'translate-y-0' : 'translate-y-full'}
      `}>
        <div className="flex justify-center py-3 cursor-pointer" onClick={() => setMoreOpen(false)}>
          <div className="w-10 h-1 bg-outline-variant rounded-full" />
        </div>
        <div className="grid grid-cols-4 gap-1.5 px-4 pb-6">
          {moreItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex flex-col items-center gap-1.5 p-3 rounded-2xl text-center transition-colors
                ${isActive ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:bg-surface-container-low'}
              `}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="font-label text-[10px] font-bold leading-tight"><AzureTranslate text={item.label} /></span>
            </NavLink>
          ))}
        </div>
      </div>

      {/* Bottom navigation bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 glass-effect z-[150] bottom-safe-area">
        <div className="flex justify-around items-center py-1.5 px-2">
          {BOTTOM_NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `
                flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-2xl min-w-[56px] transition-colors
                ${isActive ? 'text-primary' : 'text-on-surface-variant/50'}
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <div className="bg-primary/10 px-4 py-1 rounded-full">
                      <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                    </div>
                  ) : (
                    <span className="material-symbols-outlined text-xl">{item.icon}</span>
                  )}
                  <span className="font-label text-[10px] font-bold"><AzureTranslate text={item.label} /></span>
                </>
              )}
            </NavLink>
          ))}
          {/* More button */}
          <button
            className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-2xl min-w-[56px] transition-colors ${moreOpen ? 'text-primary' : 'text-on-surface-variant/50'}`}
            onClick={() => setMoreOpen(prev => !prev)}
          >
            <span className="material-symbols-outlined text-xl">{moreOpen ? 'close' : 'more_horiz'}</span>
            <span className="font-label text-[10px] font-bold"><AzureTranslate text={moreOpen ? 'Close' : 'More'} /></span>
          </button>
        </div>
      </nav>
    </>
  )
}

/* ─── Auth Guard ─────────────────────────────────────── */
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-surface">
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse-soft">
          <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
        </div>
        <div className="spinner" />
        <span className="font-label text-sm text-on-surface-variant">Loading AgriSense AI...</span>
      </div>
    </div>
  )
  if (!isAuthenticated) return <Navigate to="/landing" replace />
  return children
}

/* ─── App Layout ─────────────────────────────────────── */
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="agrisense-glass-shell relative flex min-h-screen overflow-x-clip">
      <PageVideoBackground />

      {/* Desktop sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <main className="relative z-10 flex-1 min-w-0 md:ml-[250px]">
        <TopBar onMenuToggle={() => setSidebarOpen(prev => !prev)} />
        <div className="p-4 md:p-8 max-w-screen-2xl mx-auto pb-24 md:pb-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/recommend" element={<Recommend />} />
            <Route path="/disease" element={<FieldScanner />} />
            <Route path="/pests" element={<PestAlerts />} />
            <Route path="/pest" element={<PestAlerts />} />
            <Route path="/fields" element={<Fields />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/fertilizer" element={<Fertilizer />} />
            <Route path="/market" element={<Market />} />
            <Route path="/yield" element={<YieldPredict />} />
            <Route path="/community" element={<Community />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/simulator" element={<WhatIfSimulator />} />
            <Route path="/whatif" element={<WhatIfSimulator />} />
            <Route path="/smart-alerts" element={<SmartAlerts />} />
            <Route path="/profit-planner" element={<ProfitPlanner />} />
            <Route path="/field-scanner" element={<FieldScanner />} />  {/* redirect alias */}
            <Route path="/schemes" element={<Schemes />} />
            <Route path="/loans" element={<Loans />} />
          </Routes>
        </div>
      </main>

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  )
}

/* ─── Router ─────────────────────────────────────────── */
function AppRouter() {
  return (
    <Routes>
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      } />
    </Routes>
  )
}

/* ─── App Entry ──────────────────────────────────────── */
function App() {
  // Capture ?portal= query param immediately before auth redirects strip search params
  resolveMainPortalUrl()

  return (
    <BrowserRouter>
      <AuthProvider>
        <LocationProvider>
          <LanguageProvider>
            <ToastProvider>
              <AppRouter />
            </ToastProvider>
          </LanguageProvider>
        </LocationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
