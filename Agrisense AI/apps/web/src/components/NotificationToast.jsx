import { useState, useRef, useCallback, useEffect } from 'react';
import { ToastContext } from '../contexts/toastContext';

const TOAST_STYLES = {
  success: {
    container: 'bg-[#065F46]/95 border-[#34D399]/60 text-white',
    icon: 'check_circle',
    iconClass: 'text-[#6EE7B7]',
    role: 'status',
  },
  error: {
    container: 'bg-[#7F1D1D]/95 border-[#FCA5A5]/55 text-white',
    icon: 'error',
    iconClass: 'text-[#FECACA]',
    role: 'alert',
  },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [exiting, setExiting] = useState(false);
  const fadeTimerRef = useRef(null);
  const clearTimerRef = useRef(null);
  const seqRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  }, []);

  const dismissToast = useCallback(() => {
    clearTimers();
    setExiting(true);
    clearTimerRef.current = setTimeout(() => {
      setToast(null);
      setExiting(false);
    }, 240);
  }, [clearTimers]);

  const showToast = useCallback((message, type = 'success', duration = 3000) => {
    if (!message) return;
    clearTimers();
    seqRef.current += 1;
    const id = seqRef.current;

    setExiting(false);
    setToast({ id, message, type });

    const fadeDelay = Math.max(400, duration - 240);
    fadeTimerRef.current = setTimeout(() => {
      setExiting(true);
    }, fadeDelay);

    clearTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
      setExiting(false);
    }, duration);
  }, [clearTimers]);

  useEffect(() => clearTimers, [clearTimers]);

  const style = toast ? (TOAST_STYLES[toast.type] || TOAST_STYLES.success) : null;

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {toast && style && (
        <div className="agrisense-toast-container fixed top-[82px] sm:top-[80px] left-1/2 -translate-x-1/2 z-[200] pointer-events-none px-4 w-full max-w-md flex justify-center">
          <div
            key={toast.id}
            role={style.role}
            aria-live="polite"
            className={`pointer-events-auto inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.4)] text-xs sm:text-sm font-semibold max-w-full ${style.container} ${
              exiting ? 'agrisense-toast-exit' : 'agrisense-toast-enter'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] shrink-0 ${style.iconClass}`}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {style.icon}
            </span>
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="ml-1 p-0.5 rounded-lg text-white/75 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
