import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GeoGuardianLogo from '../components/GeoGuardianLogo';
import useStableVideo from '../hooks/useStableVideo';

export default function Register() {
  const navigate = useNavigate();
  const { videoRef, videoReady, setVideoReady } = useStableVideo(true);

  const handleRegister = (e) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center bg-[#070b14] px-4 overflow-hidden">
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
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
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src="/videos/theme-optimized.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#070b14]/65" />
      </div>

      <div className="relative z-10 bg-[#0a1320]/75 backdrop-blur-md border border-white/15 p-8 rounded-[20px] shadow-2xl w-full max-w-md text-slate-100">
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#091322] border border-teal-400/20 rounded-2xl shadow-lg">
            <GeoGuardianLogo className="w-9 h-9" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-center text-white mb-6">Create Account</h2>
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
            <input type="text" required className="w-full px-4 py-2 bg-[#070b14]/75 border border-white/15 text-slate-100 placeholder-slate-400 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" placeholder="Enter your name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input type="email" required className="w-full px-4 py-2 bg-[#070b14]/75 border border-white/15 text-slate-100 placeholder-slate-400 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" placeholder="Enter your email" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input type="password" required className="w-full px-4 py-2 bg-[#070b14]/75 border border-white/15 text-slate-100 placeholder-slate-400 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none" placeholder="Create a password" />
          </div>
          <button type="submit" className="w-full bg-[#0d9488] text-white font-semibold py-3 rounded-lg hover:bg-[#0f766e] transition duration-300">
            Sign Up
          </button>
        </form>
        <p className="mt-6 text-center text-slate-300">
          Already have an account? <Link to="/login" className="text-teal-400 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
