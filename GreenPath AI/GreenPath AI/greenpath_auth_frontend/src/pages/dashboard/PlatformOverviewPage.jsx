import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { resolveMainPortalUrl } from '../../utils/portal';
import {
  Leaf,
  Trees,
  Bot,
  Upload,
  FileDown,
  ArrowLeft,
  LogOut,
  User,
  LayoutDashboard,
  ChevronRight,
  Sprout,
  Wind,
  Map,
  BarChart3,
  Zap,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://eco-sense-ai-3-7fc7.onrender.com/api/v1';

const COLOR_CLASSES = {
  emerald: {
    card: 'border-emerald-800/30 hover:border-emerald-700/50',
    iconBg: 'bg-emerald-500/15',
    iconText: 'text-emerald-400',
  },
  teal: {
    card: 'border-teal-800/30 hover:border-teal-700/50',
    iconBg: 'bg-teal-500/15',
    iconText: 'text-teal-400',
  },
  cyan: {
    card: 'border-cyan-800/30 hover:border-cyan-700/50',
    iconBg: 'bg-cyan-500/15',
    iconText: 'text-cyan-400',
  },
  green: {
    card: 'border-green-800/30 hover:border-green-700/50',
    iconBg: 'bg-green-500/15',
    iconText: 'text-green-400',
  },
};

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
  { id: 'tree-species', label: 'Tree Species Intelligence', icon: Trees },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Bot },
];

export const PlatformOverviewPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const mainPortalUrl = resolveMainPortalUrl();
  const fileInputRef = useRef(null);

  const [activeSection, setActiveSection] = useState('overview');
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [detectionResult, setDetectionResult] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionError, setDetectionError] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am the GreenPath AI Assistant. Ask me anything about tree species, environmental analysis, urban greening, or ecological intelligence.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleBackToEcoSense = () => {
    window.location.href = mainPortalUrl;
  };

  // ── File handling ──
  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setSelectedFile(file);
    setDetectionResult(null);
    setDetectionError(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelect(file);
  };

  const handleDetect = async () => {
    if (!selectedFile) return;
    setIsDetecting(true);
    setDetectionError(null);
    setDetectionResult(null);
    try {
      const token = localStorage.getItem('greenpath_access_token');
      const formData = new FormData();
      formData.append('image', selectedFile);
      const res = await fetch(`${API_BASE}/analysis/detect`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDetectionResult(data.data || data);
      } else {
        setDetectionError(data.message || 'Detection failed. Please try again.');
      }
    } catch (err) {
      setDetectionError('Unable to reach the detection engine. Please check your connection.');
    } finally {
      setIsDetecting(false);
    }
  };

  // ── AI Chat ──
  const handleSendChat = async () => {
    const msg = chatInput.trim();
    if (!msg || isChatLoading) return;
    setChatMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setChatInput('');
    setIsChatLoading(true);
    try {
      const token = localStorage.getItem('greenpath_access_token');
      const res = await fetch(`${API_BASE}/chatbot/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: msg }),
      });
      const data = await res.json();
      const reply =
        data.response || data.answer || data.message || 'I could not process that query right now.';
      setChatMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error. Please try again later.' },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // ── Sample file download ──
  const handleDownloadSample = () => {
    const link = document.createElement('a');
    link.href =
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/24701-nature-natural-beauty.jpg/1280px-24701-nature-natural-beauty.jpg';
    link.download = 'greenpath-sample-tree.jpg';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* ── Sidebar ── */}
      <aside className="w-64 flex-shrink-0 bg-slate-900/80 border-r border-slate-800/80 flex flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-slate-800/80">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">GreenPath AI</p>
              <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
                Environmental Intelligence
              </p>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-4 space-y-1">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id)}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === id
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
              {activeSection === id && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
            </button>
          ))}
        </nav>

        {/* User + Actions */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <button
            onClick={() => navigate('/profile')}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-all"
          >
            <User className="w-4 h-4" />
            <span>Profile Settings</span>
          </button>
          <button
            onClick={handleBackToEcoSense}
            id="greenpath-back-to-ecosense-btn"
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Eco Sense AI</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">
              {activeSection === 'overview' && 'Platform Overview'}
              {activeSection === 'tree-species' && 'Tree Species Intelligence'}
              {activeSection === 'ai-assistant' && 'AI Assistant'}
            </h1>
            <p className="text-xs text-slate-400">
              Welcome, {user?.profile?.full_name || user?.email} ·{' '}
              <span className="text-emerald-400 font-semibold uppercase">
                {user?.roles?.[0] || 'Researcher'}
              </span>
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-semibold">
              GreenPath AI v2.0
            </span>
          </div>
        </div>

        <div className="p-8">
          {/* ── OVERVIEW SECTION ── */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900/60 via-teal-900/40 to-slate-900 border border-emerald-800/40 p-8">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/4" />
                <div className="relative z-10">
                  <div className="flex items-center space-x-3 mb-4">
                    <Sprout className="w-8 h-8 text-emerald-400" />
                    <h2 className="text-2xl font-bold text-white">Environmental Intelligence Core</h2>
                  </div>
                  <p className="text-slate-300 max-w-2xl leading-relaxed">
                    GreenPath AI combines YOLO-based tree detection, satellite NDVI analysis, AQI estimation,
                    and botanical intelligence to provide comprehensive urban environmental insights.
                    Upload aerial or ground-level imagery to begin your analysis.
                  </p>
                </div>
              </div>

              {/* Capability Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    icon: Trees,
                    title: 'Tree Detection',
                    desc: 'AI-powered YOLOv8/YOLO11 object detection identifies and counts trees in aerial imagery with bounding-box precision.',
                    color: 'emerald',
                  },
                  {
                    icon: BarChart3,
                    title: 'NDVI Analysis',
                    desc: 'Normalised Difference Vegetation Index maps from Sentinel-2 satellite imagery reveal green cover density and health.',
                    color: 'teal',
                  },
                  {
                    icon: Wind,
                    title: 'AQI Estimation',
                    desc: 'Real-time air quality index estimation using environmental parameters and ML regression models.',
                    color: 'cyan',
                  },
                  {
                    icon: Map,
                    title: 'Plantation Recommendation',
                    desc: 'Smart zone classification recommends optimal tree species based on soil type, climate, and urban density.',
                    color: 'green',
                  },
                  {
                    icon: Zap,
                    title: 'Carbon Absorption',
                    desc: 'Estimates carbon sequestration capacity of urban green spaces based on tree species and canopy cover.',
                    color: 'emerald',
                  },
                  {
                    icon: Bot,
                    title: 'AI Assistant',
                    desc: 'Natural language interface for ecological queries — ask about species, habitats, environmental indices, and policy.',
                    color: 'teal',
                  },
                ].map(({ icon: Icon, title, desc, color }) => {
                  const palette = COLOR_CLASSES[color] || COLOR_CLASSES.emerald;
                  return (
                    <div
                      key={title}
                      className={`glass-card p-6 border ${palette.card} transition-all group`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl ${palette.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                      >
                        <Icon className={`w-5 h-5 ${palette.iconText}`} />
                      </div>
                      <h3 className="text-sm font-bold text-white mb-2">{title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveSection('tree-species')}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-lg shadow-emerald-900/40"
                >
                  <Trees className="w-4 h-4" />
                  <span>Open Tree Species Intelligence</span>
                </button>
                <button
                  onClick={() => setActiveSection('ai-assistant')}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition-all"
                >
                  <Bot className="w-4 h-4" />
                  <span>Open AI Assistant</span>
                </button>
              </div>
            </div>
          )}

          {/* ── TREE SPECIES SECTION ── */}
          {activeSection === 'tree-species' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Tree Species Intelligence</h2>
                <p className="text-sm text-slate-400">
                  Upload an aerial or ground-level image to detect tree species, count individuals, and
                  generate a full environmental intelligence report.
                </p>
              </div>

              {/* Download Sample */}
              <button
                onClick={handleDownloadSample}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 text-sm font-medium border border-slate-700/80 transition-all"
              >
                <FileDown className="w-4 h-4 text-emerald-400" />
                <span>Download Sample Files</span>
              </button>

              {/* Drop Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center p-12 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                  dragOver
                    ? 'border-emerald-500 bg-emerald-950/30'
                    : 'border-slate-700 bg-slate-900/40 hover:border-slate-500 hover:bg-slate-800/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
                <Upload className="w-10 h-10 text-slate-500 mb-3" />
                <p className="text-sm font-semibold text-slate-300 mb-1">
                  {dragOver ? 'Drop your image here' : 'Drag & Drop Image Here'}
                </p>
                <p className="text-xs text-slate-500">or click to select a file — JPG, PNG, WebP</p>
              </div>

              {/* Preview */}
              {preview && (
                <div className="glass-card p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-200">
                      Selected: {selectedFile?.name}
                    </p>
                    <button
                      onClick={() => { setSelectedFile(null); setPreview(null); setDetectionResult(null); setDetectionError(null); }}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full max-h-72 object-contain rounded-xl border border-slate-800"
                  />
                  <button
                    onClick={handleDetect}
                    disabled={isDetecting}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold text-sm transition-all"
                  >
                    {isDetecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Running Detection...</span>
                      </>
                    ) : (
                      <>
                        <Trees className="w-4 h-4" />
                        <span>Select File & Detect</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Detection Error */}
              {detectionError && (
                <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800/80 flex items-start space-x-3 text-rose-300 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{detectionError}</span>
                </div>
              )}

              {/* Detection Result */}
              {detectionResult && (
                <div className="glass-card p-6 space-y-4">
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <CheckCircle className="w-5 h-5" />
                    <h3 className="font-bold text-sm">Detection Complete</h3>
                  </div>
                  <pre className="text-xs text-slate-300 bg-slate-950 rounded-xl p-4 overflow-auto max-h-64 border border-slate-800">
                    {JSON.stringify(detectionResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* ── AI ASSISTANT SECTION ── */}
          {activeSection === 'ai-assistant' && (
            <div className="flex flex-col h-[calc(100vh-10rem)] max-w-3xl">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-white mb-1">AI Assistant</h2>
                <p className="text-sm text-slate-400">
                  Ask about tree species, NDVI analysis, AQI, urban ecology, and more.
                </p>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto glass-card p-6 space-y-4 mb-4">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-emerald-600 text-white rounded-br-sm'
                          : 'bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800 border border-slate-700 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                      <span className="text-xs text-slate-400">Thinking...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendChat()}
                  placeholder="Ask about tree species, AQI, NDVI, plantation zones..."
                  className="flex-1 input-field"
                  disabled={isChatLoading}
                />
                <button
                  onClick={handleSendChat}
                  disabled={!chatInput.trim() || isChatLoading}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm transition-all"
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PlatformOverviewPage;
