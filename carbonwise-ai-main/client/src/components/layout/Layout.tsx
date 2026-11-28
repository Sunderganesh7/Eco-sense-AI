import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { MdMenu } from 'react-icons/md';
import { Sidebar } from './Sidebar';

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden bg-[#F8FCF9] text-[#124734]">
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0 lg:overflow-hidden relative">
        {/* Mobile navigation bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#164B3C] border-b border-[#386858] flex items-center justify-between shrink-0 text-white">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-lg text-[#D1E8DE] hover:text-white hover:bg-[#278566]/50 transition-colors"
            aria-label="Open navigation menu"
          >
            <MdMenu className="w-6 h-6" />
          </button>
          <span className="font-bold text-sm tracking-tight text-white">CarbonWise AI</span>
          <div className="w-8" aria-hidden="true" />
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden relative bg-[#F8FCF9]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
