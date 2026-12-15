import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { resolveMainPortalUrl } from '../../utils/portal';
import {
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  Leaf,
  ArrowLeft,
  Loader2,
  Sparkles,
} from 'lucide-react';

const FOREST_VIDEO_URL =
  'https://assets.mixkit.co/videos/50847/50847-1080.mp4';
const FOREST_VIDEO_FALLBACK_URL =
  'https://assets.mixkit.co/videos/40657/40657-1080.mp4';

export const LoginPage = () => {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const mainPortalUrl = resolveMainPortalUrl();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      setVideoReady(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await login({
        email,
        password,
        remember_me: false,
      });

      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to Authentication Engine.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setIsDemoLoading(true);
    try {
      const res = await demoLogin();
      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message || 'Demo login failed.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to Authentication Engine.');
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#101713] text-[#F5F7F5] flex items-center justify-center px-4">
      {/* Full-Screen Realistic Forest Video Background */}
      <div
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#101713]"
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
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-out ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={FOREST_VIDEO_URL} type="video/mp4" />
          <source src={FOREST_VIDEO_FALLBACK_URL} type="video/mp4" />
        </video>

        {/* Light Natural Vignette — keeps forest trees and sunlight clearly visible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(16, 23, 19, 0.16) 0%, rgba(16, 23, 19, 0.56) 100%)',
          }}
        />
      </div>
      {/* Top-Left Navigation Button */}
      <a
        href={mainPortalUrl}
        onClick={(e) => {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            window.location.href = mainPortalUrl;
          }
        }}
        className="auth-back-btn"
        id="auth-back-btn"
        className="fixed top-4 left-4 sm:top-6 sm:left-6 z-50 inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-[#101713]/75 hover:bg-[#183C2D]/90 backdrop-blur-md border border-white/15 text-[#F5F7F5] text-xs font-medium transition-colors duration-200 group cursor-pointer animate-cinematic-in"
        title="Back to Eco Sense AI"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-[#AAB5AE] group-hover:text-[#F5F7F5] transition-transform duration-200 group-hover:-translate-x-0.5" />
        <span>Back to Eco Sense AI</span>
      </a>

        {/* Compact Centered Glassmorphism Login Card */}
        <div className="relative z-10 w-full max-w-[372px] animate-cinematic-up stagger-1">
          <div className="greenpath-glass rounded-2xl p-6 sm:p-[26px]">
          {/* Brand & Header */}
          <div className="text-center mb-5">
            <div className="inline-flex items-center justify-center space-x-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#183C2D] border border-[#23865B]/50 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-[#F5F7F5]" />
              </div>
              <span className="text-base font-semibold tracking-tight text-[#F5F7F5]">
                GreenPath
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F7F5]">
              Sign In to GreenPath
            </h1>
            <p className="text-xs sm:text-sm text-[#AAB5AE] mt-1">
              Environmental AI Analytics Platform
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-500/35 flex items-start space-x-2.5 text-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="animate-cinematic-up stagger-2">
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-[#AAB5AE] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AAB5AE]/70" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="greenpath-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="animate-cinematic-up stagger-2">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#AAB5AE]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#23865B] hover:text-[#34a372] transition-colors font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AAB5AE]/70" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="greenpath-input pl-10 pr-10 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#AAB5AE]/75 hover:text-[#F5F7F5] focus:outline-none focus:ring-2 focus:ring-[#23865B]/40 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center pt-0.5">
              <input
                id="remember_me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded bg-[#101713] border-white/20 accent-[#23865B] cursor-pointer"
              />
              <label
                htmlFor="remember_me"
                className="ml-2 text-xs text-[#AAB5AE] hover:text-[#F5F7F5] transition-colors cursor-pointer select-none"
              >
                Remember me for 30 days
              </label>
            </div>

            <div className="animate-cinematic-up stagger-3 space-y-2 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="greenpath-btn-emerald w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-[#F5F7F5] text-sm font-medium transition-colors duration-200 disabled:opacity-55 disabled:pointer-events-none cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
              </button>

        <button
          type="button"
          id="demo-login-btn"
          disabled={isDemoLoading || isSubmitting}
          onClick={handleDemoLogin}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-[9px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-white/25 text-[#E2EAE5] hover:text-white text-xs sm:text-[13px] font-medium transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:pointer-events-none"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" />
          <span>{isDemoLoading ? 'Signing in to Demo...' : 'Try Demo Login'}</span>
        </button>
            </div>
          </form>

          <p className="mt-5 text-center text-xs text-[#AAB5AE]">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-[#23865B] hover:text-[#34a372] transition-colors"
            >
              Create an account.
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
