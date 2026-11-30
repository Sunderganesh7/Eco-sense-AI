import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { resolveMainPortalUrl } from '../../utils/portal';
import '../../styles/greenpath-original.css';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'https://eco-sense-ai-3-7fc7.onrender.com/api/v1';

const API_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, '');

const TAB_TITLES = {
  overview: {
    title: 'Platform Overview',
    sub: 'Environmental AI Analytical Platform',
  },
  tree_species: {
    title: 'Tree Species Intelligence',
    sub: 'AI-powered tree and plant species identification with ecological and conservation insights.',
  },
  vision: {
    title: 'Vision Analytics',
    sub: 'YOLOv8 Canopy Density Heatmap & Quadrant Spatial Distribution',
  },
  atmosphere: {
    title: 'Green Cover',
    sub: 'Satellite-based vegetation coverage and land-cover analysis',
  },
  plantation: {
    title: 'Recommended Plantation',
    sub: 'AI-identified priority zones for optimal urban canopy expansion',
  },
  impact: {
    title: 'Plantation Impact',
    sub: 'Track plantation progress, tree survival, and environmental impact over time',
  },
  report: {
    title: 'Executive Report',
    sub: 'Generate and download a complete environmental audit PDF report',
  },
  ai_assistant: {
    title: 'AI Assistant',
    sub: 'Powered by Google Gemini · Ask about carbon footprint, NDVI, tree health & sustainability',
  },
};

function extractFilename(fullPath) {
  if (!fullPath) return null;
  return fullPath.split(/[\\/]/).pop();
}

export const GreenPathDashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const mainPortalUrl = resolveMainPortalUrl();

  const [activeTab, setActiveTab] = useState('overview');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('gp_theme') === 'dark');

  // ── Main Image Analysis State ──
  const overviewFileRef = useRef(null);
  const [lastOverviewFile, setLastOverviewFile] = useState(null);
  const [activeAnalysisId, setActiveAnalysisId] = useState(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatusText, setAnalysisStatusText] = useState('');
  const [analysisError, setAnalysisError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [dragOverOverview, setDragOverOverview] = useState(false);

  // ── Tree Species Intelligence State ──
  const speciesFileRef = useRef(null);
  const [speciesFile, setSpeciesFile] = useState(null);
  const [speciesPreviewUrl, setSpeciesPreviewUrl] = useState(null);
  const [isSpeciesLoading, setIsSpeciesLoading] = useState(false);
  const [speciesError, setSpeciesError] = useState(null);
  const [speciesResult, setSpeciesResult] = useState(null);

  // ── Plantation Impact Monitoring State ──
  const [impactRecords, setImpactRecords] = useState([]);
  const [selectedRecordIdx, setSelectedRecordIdx] = useState(0);
  const [showMonitoringModal, setShowMonitoringModal] = useState(false);
  const [monDate, setMonDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [monPlanted, setMonPlanted] = useState('');
  const [monSurviving, setMonSurviving] = useState('');
  const [monNotes, setMonNotes] = useState('');

  // ── Report State ──
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState(null);

  // ── AI Assistant State ──
  const [chatSessionId, setChatSessionId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatSending, setIsChatSending] = useState(false);
  const chatEndRef = useRef(null);

  // Sync body.dark class for original style.css theme
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('gp_theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('gp_theme', 'light');
    }
    return () => {
      document.body.classList.remove('dark');
    };
  }, [darkMode]);

  // Load persisted plantation impact records when analysis changes
  useEffect(() => {
    if (!analysis?.id) {
      setImpactRecords([]);
      return;
    }
    try {
      const saved = localStorage.getItem(`greenpath_impact_${analysis.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        setImpactRecords(Array.isArray(parsed) ? parsed : []);
        setSelectedRecordIdx(0);
      } else {
        setImpactRecords([]);
      }
    } catch {
      setImpactRecords([]);
    }
  }, [analysis?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatSending]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleBackToEcoSense = (e) => {
    if (e && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      window.location.href = mainPortalUrl;
    }
  };

  // ── Resilient fetch with timeout & cold-start retry ──
  const fetchWithRetry = async (url, options = {}, { retries = 2, timeoutMs = 45000, onRetry } = {}) => {
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timer);
        if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
          if (onRetry) onRetry(attempt + 1);
          await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
          continue;
        }
        return res;
      } catch (err) {
        clearTimeout(timer);
        lastErr = err;
        if (attempt < retries) {
          if (onRetry) onRetry(attempt + 1);
          await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
          continue;
        }
      }
    }
    if (lastErr?.name === 'AbortError') {
      throw new Error('Request timed out while waiting for the backend server. Please retry.');
    }
    throw new Error('Unable to reach the GreenPath analysis server (cold start or network interruption). Please retry.');
  };

  // ── Poll an existing analysisId without re-uploading ──
  const pollAnalysisById = async (analysisId, token) => {
    setActiveAnalysisId(analysisId);
    setAnalysisError(null);
    setIsAnalyzing(true);
    let completed = null;
    let consecutiveErrors = 0;
    const maxWaitMs = 240000;
    const startTs = Date.now();
    let pollCount = 0;

    try {
      while (Date.now() - startTs < maxWaitMs) {
        const delayMs = pollCount < 8 ? 1500 : pollCount < 20 ? 2500 : 4000;
        await new Promise((r) => setTimeout(r, delayMs));
        pollCount += 1;

        try {
          const pollRes = await fetchWithRetry(
            `${API_BASE}/analysis/${analysisId}`,
            { headers: token ? { Authorization: `Bearer ${token}` } : {} },
            { retries: 1, timeoutMs: 15000 }
          );
          if (pollRes.status === 404) {
            setActiveAnalysisId(null);
            throw new Error(
              'Analysis job was lost because the backend server restarted (Render resource limit). Please retry.'
            );
          }
          if (!pollRes.ok) {
            consecutiveErrors += 1;
            if (consecutiveErrors >= 5) {
              throw new Error(`Analysis status check failed (HTTP ${pollRes.status}).`);
            }
            continue;
          }
          consecutiveErrors = 0;
          const pollData = await pollRes.json().catch(() => ({}));

          if (typeof pollData.progress_percent === 'number' && pollData.progress_percent > 0) {
            setAnalysisProgress(pollData.progress_percent);
          }
          if (pollData.progress_message) {
            setAnalysisStatusText(pollData.progress_message);
          }

          if (pollData.status === 'completed') {
            setAnalysisProgress(100);
            setAnalysisStatusText('Analysis completed.');
            completed = pollData;
            setActiveAnalysisId(null);
            break;
          }
          if (pollData.status === 'failed') {
            setActiveAnalysisId(null);
            throw new Error(pollData.error_message || 'Analysis processing failed.');
          }
        } catch (pollErr) {
          if (pollErr.message?.includes('restarted') || pollErr.message?.includes('processing failed')) {
            throw pollErr;
          }
          consecutiveErrors += 1;
          if (consecutiveErrors >= 5) {
            throw pollErr;
          }
        }
      }

      if (!completed) {
        throw new Error(
          'Backend is still processing this image. You can resume checking status without re-uploading.'
        );
      }

      setAnalysis(completed);
    } catch (err) {
      setAnalysisError(err.message || 'Unable to check analysis status.');
    } finally {
      setIsAnalyzing(false);
      setAnalysisStatusText('');
      setAnalysisProgress(0);
    }
  };

  // ── Upload & Poll Analysis ──
  const handleOverviewFileUpload = async (file) => {
    if (!file || isAnalyzing) return;
    setLastOverviewFile(file);
    setActiveAnalysisId(null);
    setAnalysisError(null);
    setIsAnalyzing(true);
    setAnalysisProgress(5);
    setAnalysisStatusText('Uploading image...');
    setUploadedPreviewUrl(URL.createObjectURL(file));

    try {
      const token = localStorage.getItem('greenpath_access_token');
      const formData = new FormData();
      formData.append('file', file);

      const uploadRes = await fetchWithRetry(
        `${API_BASE}/analysis/upload`,
        {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        },
        {
          retries: 2,
          timeoutMs: 60000,
          onRetry: (n) => setAnalysisStatusText(`Waking up GreenPath analysis server (attempt ${n + 1})...`),
        }
      );

      const uploadData = await uploadRes.json().catch(() => ({}));
      if (!uploadRes.ok) {
        throw new Error(uploadData.detail || uploadData.message || 'Upload failed.');
      }

      const analysisId = uploadData.analysis_id || uploadData.id;
      if (!analysisId) {
        throw new Error('Backend did not return an analysis_id.');
      }

      setAnalysisProgress(10);
      setAnalysisStatusText('Image uploaded successfully. Preparing environmental analysis...');
      await pollAnalysisById(analysisId, token);
    } catch (err) {
      setAnalysisError(err.message || 'Unable to process image.');
      setIsAnalyzing(false);
      setAnalysisStatusText('');
      setAnalysisProgress(0);
    }
  };

  const getOutputImageUrl = (rawPath) => {
    if (!analysis?.id || !rawPath) return null;
    const filename = extractFilename(rawPath);
    if (!filename) return null;
    return `${API_BASE}/analysis/output/${analysis.id}/${encodeURIComponent(filename)}`;
  };

  // ── Tree Species Intelligence ──
  const handleSpeciesFileChange = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setSpeciesFile(file);
    setSpeciesPreviewUrl(URL.createObjectURL(file));
    setSpeciesError(null);
  };

  const handleAnalyzeSpecies = async () => {
    if (!speciesFile) return;
    setIsSpeciesLoading(true);
    setSpeciesError(null);

    try {
      const token = localStorage.getItem('greenpath_access_token');
      const formData = new FormData();
      formData.append('image', speciesFile);

      const res = await fetch(`${API_ORIGIN}/api/detect-tree-species`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (res.status === 404) {
        throw new Error(
          'The /api/detect-tree-species endpoint is only available on the Flask server (app.py) and is not currently mounted on the Render FastAPI backend.'
        );
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) {
        throw new Error(data.error || data.detail || 'Unable to analyze this image.');
      }

      setSpeciesResult(data);
    } catch (err) {
      setSpeciesError(err.message || 'Unable to analyze this image.');
    } finally {
      setIsSpeciesLoading(false);
    }
  };

  // ── Executive Report PDF Download ──
  const handleDownloadReport = async (e) => {
    e.preventDefault();
    if (!analysis?.id) return;
    setIsGeneratingReport(true);
    setReportError(null);
    try {
      const token = localStorage.getItem('greenpath_access_token');
      const genRes = await fetch(`${API_BASE}/reports/generate/${analysis.id}`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const genData = await genRes.json().catch(() => ({}));
      if (!genRes.ok) {
        throw new Error(genData.detail || genData.message || 'Failed to generate PDF report.');
      }
      const reportId = genData.report_id || genData.id;
      if (reportId) {
        window.open(`${API_BASE}/reports/download/${reportId}`, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setReportError(err.message || 'Report generation failed.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // ── AI Assistant ──
  const sendAiMessage = async (overrideMsg) => {
    const msg = (overrideMsg ?? chatInput).trim();
    if (!msg || isChatSending) return;

    setChatMessages((prev) => [...prev, { role: 'user', content: msg }]);
    if (!overrideMsg) setChatInput('');
    setIsChatSending(true);

    try {
      const token = localStorage.getItem('greenpath_access_token');
      const analysisContext = analysis
        ? {
            tree_count: analysis.tree_count,
            co2_absorption_kg: analysis.co2_absorption_kg,
            green_cover_percent: analysis.green_cover_percent,
            aqi_score: analysis.aqi_score,
            aqi_category: analysis.aqi_category,
            eco_index: analysis.eco_index,
          }
        : null;

      const res = await fetch(`${API_BASE}/chatbot/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: msg,
          session_id: chatSessionId,
          analysis_context: analysisContext,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (data.session_id) setChatSessionId(data.session_id);
      const reply =
        data.response ||
        data.detail ||
        'I am experiencing a temporary issue. Please try again.';
      setChatMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Connection error reaching the AI Assistant. Please try again.',
        },
      ]);
    } finally {
      setIsChatSending(false);
    }
  };

  // ── Plantation Impact Helpers ──
  const estimatedAdditionalTrees = analysis
    ? Math.max(12, Math.round((100 - (analysis.green_cover_percent || 30)) * 0.6))
    : 0;

  const handleSaveMonitoringRecord = (e) => {
    e.preventDefault();
    const planted = parseInt(monPlanted, 10) || 0;
    const surviving = Math.min(planted, parseInt(monSurviving, 10) || 0);
    const newRec = {
      date: monDate,
      planted,
      surviving,
      notes: monNotes.trim() || 'Field inspection recorded',
    };
    const updated = [...impactRecords, newRec];
    setImpactRecords(updated);
    setSelectedRecordIdx(updated.length - 1);
    if (analysis?.id) {
      localStorage.setItem(`greenpath_impact_${analysis.id}`, JSON.stringify(updated));
    }
    setMonPlanted('');
    setMonSurviving('');
    setMonNotes('');
    setShowMonitoringModal(false);
  };

  const activeUserName = user?.profile?.full_name || user?.email || 'Academic Guest';
  const activeInitial = activeUserName.charAt(0).toUpperCase();
  const topbarInfo = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  const treeCount = analysis?.tree_count ?? 0;
  const ecoIndex = analysis?.eco_index ?? 0;
  const co2Absorption = analysis?.co2_absorption_kg ?? 0;
  const heatReduction = analysis?.heat_reduction_celsius ?? 0;
  const greenPct = analysis?.green_cover_percent ?? 0;
  const nonGreenPct = analysis?.non_green_percent ?? (100 - greenPct);
  const coolingStatus = analysis?.cooling_level || 'Moderate';

  // Derived plantation zones from zone_distribution if available
  const zoneDist = analysis?.zone_distribution || {};
  const priorityZones = Object.entries(zoneDist).map(([region, count], idx) => {
    const priority = count < 4 ? 'HIGH' : count < 8 ? 'MEDIUM' : 'LOW';
    const coords = [
      { x: 25, y: 25 },
      { x: 75, y: 25 },
      { x: 25, y: 75 },
      { x: 75, y: 75 },
    ][idx % 4];
    return {
      id: idx + 1,
      position: `${region} Quadrant`,
      priority,
      x: coords.x,
      y: coords.y,
      treesNeeded: Math.max(3, 10 - Number(count || 0)),
      desc:
        priority === 'HIGH'
          ? `Low canopy density (${count} trees). Priority zone for urban cooling.`
          : `Moderate canopy density (${count} trees). Suitable for supplementary planting.`,
    };
  });

  const latestImpact = impactRecords[selectedRecordIdx] || impactRecords[impactRecords.length - 1];
  const survivalRate =
    latestImpact && latestImpact.planted > 0
      ? Math.round((latestImpact.surviving / latestImpact.planted) * 100)
      : 0;
  const progressPct =
    latestImpact && estimatedAdditionalTrees > 0
      ? Math.min(100, Math.round((latestImpact.planted / estimatedAdditionalTrees) * 100))
      : 0;

  return (
    <div className="app-layout">
      {/* ================= MODERN SIDEBAR ================= */}
      <aside className="sidebar" id="sidebar">
        <div className="brand-section">
          <span className="brand-logo">🌲</span>
          <h2 className="brand-name">GreenPath AI</h2>
        </div>

        <ul className="sidebar-menu">
          <li className={`menu-item ${activeTab === 'overview' ? 'active' : ''}`} id="menu-overview">
            <button type="button" onClick={() => setActiveTab('overview')}>
              <span>📊</span> Platform Overview
            </button>
          </li>

          <li
            className={`menu-item ${activeTab === 'tree_species' ? 'active' : ''}`}
            id="menu-tree_species"
          >
            <button type="button" onClick={() => setActiveTab('tree_species')}>
              <span>🌲</span> Tree Species Intelligence
            </button>
          </li>

          {analysis && (
            <>
              <li
                className={`menu-item ${activeTab === 'vision' ? 'active' : ''}`}
                id="menu-vision"
              >
                <button type="button" onClick={() => setActiveTab('vision')}>
                  <span>🧠</span> Vision Analytics
                </button>
              </li>

              <li
                className={`menu-item ${activeTab === 'atmosphere' ? 'active' : ''}`}
                id="menu-atmosphere"
              >
                <button type="button" onClick={() => setActiveTab('atmosphere')}>
                  <span>🌫️</span> Green Cover
                </button>
              </li>

              <li
                className={`menu-item ${activeTab === 'plantation' ? 'active' : ''}`}
                id="menu-plantation"
              >
                <button type="button" onClick={() => setActiveTab('plantation')}>
                  <span>🌱</span> Recommended Plantation
                </button>
              </li>

              <li
                className={`menu-item ${activeTab === 'impact' ? 'active' : ''}`}
                id="menu-impact"
              >
                <button type="button" onClick={() => setActiveTab('impact')}>
                  <span>🌱</span> Plantation Impact
                </button>
              </li>

              <li
                className={`menu-item ${activeTab === 'report' ? 'active' : ''}`}
                id="menu-report"
              >
                <button type="button" onClick={() => setActiveTab('report')}>
                  <span>📋</span> Executive Report
                </button>
              </li>
            </>
          )}

          <li
            className={`menu-item ${activeTab === 'ai_assistant' ? 'active' : ''}`}
            id="menu-ai_assistant"
          >
            <button type="button" onClick={() => setActiveTab('ai_assistant')}>
              <span>🤖</span> AI Assistant
            </button>
          </li>

          <li className="menu-item menu-item-back-ecosense" style={{ marginBottom: '8px' }}>
            <a
              href={mainPortalUrl}
              onClick={handleBackToEcoSense}
              id="back-to-ecosense-btn"
              className="btn-back-ecosense"
              title="Back to Eco Sense AI"
            >
              <span className="back-arrow">←</span>
              <span>Back to Eco Sense AI</span>
            </a>
          </li>

          <li className="menu-item menu-item-logout" id="menu-logout">
            <button type="button" onClick={handleLogout}>
              <span>🚪</span> Sign Out
            </button>
          </li>
        </ul>

        <div
          className="sidebar-footer"
          style={{ paddingTop: '14px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--primary)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '14px',
              flexShrink: 0,
            }}
          >
            {activeInitial}
          </div>
          <div style={{ flexGrow: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--text-main)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {activeUserName}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'flex', gap: '8px' }}>
              <Link
                to="/profile"
                style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}
              >
                Profile Settings
              </Link>
              <span>·</span>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--accent-red)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '10px',
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= MAIN CONTAINER ================= */}
      <main className="main-content">
        {/* TOPBAR HEADER */}
        <header className="topbar">
          <div className="topbar-title">
            <h1 id="topbar-display-title">{topbarInfo.title}</h1>
            <p id="topbar-display-sub">{topbarInfo.sub}</p>
          </div>

          <div className="topbar-status-group">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setDarkMode((d) => !d)}
              id="theme-toggle"
              title="Toggle Light/Dark Theme"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        {/* ================= 1. OVERVIEW & UPLOAD ================= */}
        <section
          className={`dashboard-panel ${activeTab === 'overview' ? 'active' : ''}`}
          id="panel-overview"
        >
          {!analysis ? (
            <div
              className="cyber-card"
              style={{ textAlign: 'center', padding: '50px 30px', maxWidth: '720px', margin: '40px auto 0' }}
            >
              <div style={{ fontSize: '55px', marginBottom: '20px' }}>🌱</div>
              <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-main)' }}>
                Environmental Intelligence Core
              </h2>
              <p
                style={{
                  maxWidth: '580px',
                  margin: '0 auto 22px',
                  fontSize: '14px',
                  color: 'var(--text-muted)',
                  lineHeight: 1.6,
                }}
              >
                Upload a high-resolution drone, satellite, or aerial conservation image. The deep
                neural network will instantly detect tree canopies, measure active foliage, estimate
                carbon offsets, project air quality index, and run heat island mitigation
                simulations.
              </p>

              {/* Sample Files Download Section */}
              <div className="sample-download-wrapper">
                <a
                  href="/sample-drone.jpg"
                  className="sample-download-btn"
                  id="btn-download-sample-files"
                  download="GreenPath_AI_Sample_Drone.jpg"
                  title="Download GreenPath AI Sample Files (Drone-View)"
                >
                  <span className="sample-download-icon">⬇</span>
                  <span>Download Sample Files</span>
                </a>
                <p className="sample-download-helper">
                  Includes Drone-View and Tree Species samples
                </p>
              </div>

              {analysisError && (
                <div
                  className="auth-alert error"
                  style={{ marginBottom: '16px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}
                >
                  <span>⚠️ {analysisError}</span>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {activeAnalysisId && !isAnalyzing && (
                      <button
                        type="button"
                        className="cyber-btn"
                        style={{ padding: '6px 14px', fontSize: '12px' }}
                        onClick={() => pollAnalysisById(activeAnalysisId, localStorage.getItem('greenpath_access_token'))}
                      >
                        Resume Polling
                      </button>
                    )}
                    {lastOverviewFile && !isAnalyzing && (
                      <button
                        type="button"
                        className="cyber-btn"
                        style={{ padding: '6px 14px', fontSize: '12px' }}
                        onClick={() => handleOverviewFileUpload(lastOverviewFile)}
                      >
                        Retry Upload
                      </button>
                    )}
                  </div>
                </div>
              )}

              {isAnalyzing ? (
                <div style={{ padding: '40px 20px' }}>
                  <div
                    className="species-spinner"
                    style={{
                      width: '36px',
                      height: '36px',
                      border: '3px solid var(--border-color)',
                      borderTopColor: 'var(--primary)',
                      borderRadius: '50%',
                      margin: '0 auto 16px',
                    }}
                  />
                  <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '14px', marginBottom: '12px' }}>
                    {analysisStatusText || 'Analyzing imagery...'}
                  </p>
                  <div style={{ maxWidth: '360px', margin: '0 auto', height: '8px', background: 'var(--bg-base)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <div style={{ width: `${analysisProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.35s ease' }} />
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                    {analysisProgress}% complete
                  </p>
                </div>
              ) : (
                <div
                  className="upload-cyber-container"
                  style={dragOverOverview ? { borderColor: 'var(--primary)', background: 'var(--primary-light)' } : {}}
                  onClick={() => overviewFileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverOverview(true);
                  }}
                  onDragLeave={() => setDragOverOverview(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverOverview(false);
                    const file = e.dataTransfer.files?.[0];
                    handleOverviewFileUpload(file);
                  }}
                >
                  <div className="upload-icon">📤</div>
                  <h4 style={{ marginBottom: '6px', color: 'var(--text-main)', fontWeight: 600 }}>
                    Drag &amp; Drop Image Here
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '18px' }}>
                    or click to browse local files (Supports JPEG, PNG, TIFF)
                  </p>
                  <input
                    ref={overviewFileRef}
                    type="file"
                    id="image-upload-input"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleOverviewFileUpload(e.target.files?.[0])}
                  />
                  <button type="button" className="cyber-btn">
                    Select File
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="metrics-grid">
                <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                  <div className="metric-label">Trees Detected</div>
                  <div className="metric-val">{treeCount}</div>
                  <div className="metric-sub">YOLOv8 Deep Detections</div>
                </div>

                <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--accent-blue)' }}>
                  <div className="metric-label">Eco-Index Score ℹ</div>
                  <div className="metric-val" style={{ color: 'var(--accent-blue)' }}>
                    {ecoIndex}%
                  </div>
                  <div className="metric-sub">Status: {ecoIndex >= 70 ? 'Healthy' : 'Moderate'}</div>
                </div>

                <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                  <div className="metric-label">Estimated CO₂ Absorption ℹ</div>
                  <div className="metric-val">
                    {Number(co2Absorption).toFixed(1)}{' '}
                    <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-muted)' }}>
                      kg/yr
                    </span>
                  </div>
                  <div className="metric-sub">22 kg/tree/year (Project Estimate)</div>
                </div>

                <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--accent-orange)' }}>
                  <div className="metric-label">Heat Mitigation ℹ</div>
                  <div className="metric-val" style={{ color: 'var(--accent-orange)' }}>
                    -{Number(heatReduction).toFixed(2)}°C
                  </div>
                  <div className="metric-sub">{coolingStatus}</div>
                </div>
              </div>

              <div
                className="cyber-card"
                style={{
                  marginTop: '24px',
                  marginBottom: '24px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-base)',
                }}
              >
                <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🌱</span> Recommended Plantation
                </h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '16px',
                    marginBottom: '20px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      🌱 Recommended Area
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--primary)' }}>
                      {(estimatedAdditionalTrees * 0.02).toFixed(1)} km²
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      📍 Priority Zones
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-main)' }}>
                      {priorityZones.length || 4}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      🌳 Estimated Trees
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--primary)' }}>
                      {estimatedAdditionalTrees}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      ⚠️ High Priority Zones
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-red)' }}>
                      {priorityZones.filter((z) => z.priority === 'HIGH').length}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('plantation')}
                  className="cyber-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  View Plantation Zones
                </button>
              </div>

              <div className="panel-grid-2">
                <div className="cyber-card image-viewer">
                  <h4>Source Satellite Image</h4>
                  {uploadedPreviewUrl && <img src={uploadedPreviewUrl} alt="Uploaded Satellite Image" />}
                </div>
                <div className="cyber-card image-viewer">
                  <h4>YOLOv8 Detection Overlay</h4>
                  {getOutputImageUrl(analysis.yolo_output_path) ? (
                    <img
                      src={getOutputImageUrl(analysis.yolo_output_path)}
                      alt="YOLOv8 Output Image"
                    />
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      Detection overlay ready ({treeCount} trees).
                    </p>
                  )}
                </div>
              </div>

              <div className="cyber-card" style={{ marginTop: '20px' }}>
                <h3>
                  <span>🧠</span> Analytical Compilation Complete
                </h3>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '16px' }}>
                  <button
                    type="button"
                    className="cyber-btn"
                    onClick={() => setActiveTab('vision')}
                  >
                    Open Vision Analytics
                  </button>
                  <button
                    type="button"
                    className="species-btn-secondary"
                    onClick={() => {
                      setAnalysis(null);
                      setUploadedPreviewUrl(null);
                    }}
                  >
                    Upload New Image
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* ================= 2. TREE SPECIES INTELLIGENCE ================= */}
        <section
          className={`dashboard-panel ${activeTab === 'tree_species' ? 'active' : ''}`}
          id="panel-tree_species"
        >
          <div className="panel-header" style={{ marginBottom: '24px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '28px',
                color: 'var(--text-main)',
                marginBottom: '8px',
                fontWeight: 700,
              }}
            >
              🌳 Tree Species Intelligence
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', margin: 0, lineHeight: 1.5 }}>
              AI-powered tree and plant species identification with ecological and conservation
              insights.
            </p>
          </div>

          <div className="cyber-card" style={{ marginBottom: '24px' }}>
            <h3
              style={{
                fontSize: '19px',
                fontWeight: 600,
                marginBottom: '20px',
                color: 'var(--accent-main)',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '16px',
              }}
            >
              Tree Species Analysis
            </h3>

            {!speciesPreviewUrl ? (
              <div
                className="upload-cyber-container"
                id="species-upload-area"
                style={{ padding: '32px', textAlign: 'center', cursor: 'pointer' }}
                onClick={() => speciesFileRef.current?.click()}
              >
                <div className="upload-icon" style={{ fontSize: '32px', marginBottom: '16px' }}>
                  📸
                </div>
                <h4 style={{ marginBottom: '8px', fontSize: '18px', color: 'var(--text-main)', fontWeight: 600 }}>
                  Click or Drag to Upload Image
                </h4>
                <input
                  ref={speciesFileRef}
                  type="file"
                  id="species-image-input"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleSpeciesFileChange(e.target.files?.[0])}
                />
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <img
                  id="species-image-preview"
                  src={speciesPreviewUrl}
                  alt="Selected Species"
                  style={{
                    maxHeight: '250px',
                    maxWidth: '100%',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    marginBottom: '20px',
                    objectFit: 'contain',
                  }}
                />
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="species-btn-secondary"
                    onClick={() => {
                      setSpeciesFile(null);
                      setSpeciesPreviewUrl(null);
                      setSpeciesError(null);
                      setSpeciesResult(null);
                    }}
                  >
                    <span>🖼</span> Change Image
                  </button>
                  <button
                    type="button"
                    className="species-btn-primary"
                    onClick={handleAnalyzeSpecies}
                    disabled={isSpeciesLoading}
                  >
                    <span>🔍</span> {isSpeciesLoading ? 'Analyzing...' : 'Analyze Species'}
                  </button>
                </div>

                {speciesError && (
                  <div
                    style={{
                      textAlign: 'center',
                      color: '#ff6b6b',
                      marginTop: '20px',
                      background: 'rgba(255,107,107,0.1)',
                      borderRadius: '8px',
                      padding: '16px',
                      fontSize: '14px',
                      fontWeight: 600,
                    }}
                  >
                    {speciesError}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Species Result Cards (original layout preserved) */}
          <div id="species-result-section">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '55% 43%',
                justifyContent: 'space-between',
                gap: '24px',
                marginBottom: '24px',
              }}
            >
              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3
                  style={{
                    fontSize: '19px',
                    fontWeight: 600,
                    marginBottom: '20px',
                    color: 'var(--accent-main)',
                    borderBottom: '1px solid var(--border-color)',
                    paddingBottom: '16px',
                  }}
                >
                  AI Detection Result
                </h3>
                <div
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid var(--border-color)',
                    flexGrow: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '250px',
                  }}
                >
                  {speciesResult?.detected_image_url || speciesResult?.annotated_image || speciesPreviewUrl ? (
                    <img
                      src={
                        speciesResult?.detected_image_url
                          ? `${API_ORIGIN}${speciesResult.detected_image_url}`
                          : speciesResult?.annotated_image || speciesPreviewUrl
                      }
                      alt="Detection Result"
                      style={{ width: '100%', display: 'block', maxHeight: '400px', objectFit: 'contain' }}
                    />
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      Upload an image above to view detection overlay
                    </span>
                  )}
                </div>
              </div>

              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3
                  style={{
                    fontSize: '19px',
                    fontWeight: 600,
                    marginBottom: '20px',
                    color: 'var(--text-main)',
                    borderBottom: '1px solid var(--border-color)',
                    paddingBottom: '16px',
                  }}
                >
                  Species Identity
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Common Name
                    </span>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-main)', marginTop: '6px' }}>
                      {speciesResult?.botanical_info?.common_name || speciesResult?.species_name || speciesResult?.common_name || '-'}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Scientific Name
                    </span>
                    <div style={{ fontSize: '18px', fontStyle: 'italic', color: 'var(--text-main)', marginTop: '6px' }}>
                      {speciesResult?.botanical_info?.scientific_name || speciesResult?.scientific_name || '-'}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Family
                    </span>
                    <div style={{ fontSize: '17px', color: 'var(--text-main)', marginTop: '6px' }}>
                      {speciesResult?.botanical_info?.family || speciesResult?.family || '-'}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Species Overview
                    </span>
                    <div style={{ fontSize: '15px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.6 }}>
                      {speciesResult?.botanical_info?.overview || speciesResult?.overview || '-'}
                    </div>
                  </div>
                  <div
                    style={{
                      background: 'rgba(255,159,67,0.1)',
                      padding: '14px 18px',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,159,67,0.3)',
                      display: 'inline-block',
                      alignSelf: 'flex-start',
                    }}
                  >
                    <span style={{ fontSize: '13px', color: '#ff9f43', fontWeight: 600, textTransform: 'uppercase' }}>
                      Conservation Risk
                    </span>
                    <div style={{ fontSize: '17px', fontWeight: 600, color: '#ff9f43', marginTop: '6px' }}>
                      ● {speciesResult?.botanical_info?.conservation_risk || speciesResult?.conservation_risk || '-'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="cyber-card" style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '19px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                Habitat &amp; Growing Conditions
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
                {[
                  { icon: '☀', label: 'Sunlight', val: speciesResult?.botanical_info?.sunlight || speciesResult?.sunlight || '-' },
                  { icon: '💧', label: 'Water', val: speciesResult?.botanical_info?.water || speciesResult?.water || '-' },
                  { icon: '🌱', label: 'Soil', val: speciesResult?.botanical_info?.soil || speciesResult?.soil || '-' },
                  { icon: '☁', label: 'Climate / Care', val: speciesResult?.botanical_info?.climate || speciesResult?.climate || '-' },
                ].map((item) => (
                  <div key={item.label} className="habitat-card">
                    <div style={{ fontSize: '28px', marginBottom: '12px', textAlign: 'center' }}>{item.icon}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '10px', textAlign: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: '15px', lineHeight: 1.5, color: 'var(--text-main)', textAlign: 'center' }}>
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. VISION ANALYTICS ================= */}
        {analysis && (
          <section
            className={`dashboard-panel ${activeTab === 'vision' ? 'active' : ''}`}
            id="panel-vision"
          >
            <div className="panel-grid-2">
              <div className="cyber-card image-viewer">
                <h3>
                  <span>🔥</span> Density Heatmap Spatial Analysis
                </h3>
                {getOutputImageUrl(analysis.heatmap_path) ? (
                  <img
                    src={getOutputImageUrl(analysis.heatmap_path)}
                    alt="Tree Density Heatmap"
                    style={{ marginBottom: '12px' }}
                  />
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Heatmap generated.</p>
                )}
                <div
                  style={{
                    display: 'flex',
                    gap: '20px',
                    justifyContent: 'center',
                    width: '100%',
                    padding: '8px 12px',
                    background: 'var(--bg-base)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 500,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '10px', height: '10px', background: '#2563eb', borderRadius: '2px' }} />
                    <span>Low Density</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '10px', height: '10px', background: '#eab308', borderRadius: '2px' }} />
                    <span>Moderate Density</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '10px', height: '10px', background: '#dc2626', borderRadius: '2px' }} />
                    <span>High Density</span>
                  </div>
                </div>
              </div>

              <div className="cyber-card">
                <h3>
                  <span>🌍</span> Quadrant Spatial Distribution Index
                </h3>
                <p style={{ marginBottom: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  Spatial distribution analytics counting bounding-box canopy centroids inside
                  designated geographic quadrants.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {Object.entries(zoneDist).map(([region, count]) => (
                    <div
                      key={region}
                      style={{
                        background: 'var(--bg-base)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        padding: '12px 16px',
                      }}
                    >
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)' }}>
                        {region} quadrant
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--primary)', marginTop: '4px' }}>
                        {count} Canopies
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= 4. GREEN COVER ================= */}
        {analysis && (
          <section
            className={`dashboard-panel ${activeTab === 'atmosphere' ? 'active' : ''}`}
            id="panel-atmosphere"
          >
            <div className="panel-header" style={{ marginBottom: '24px' }}>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', color: 'var(--text-main)', marginBottom: '8px', fontWeight: 700 }}>
                🌱 Green Cover Analysis
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '15px', margin: 0 }}>
                Satellite-based vegetation coverage and land-cover analysis
              </p>
            </div>

            <div className="cyber-card" style={{ marginBottom: '24px', padding: '40px 20px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '19px', fontWeight: 600, marginBottom: '30px', color: 'var(--accent-main)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Green Cover Vegetation Percentage
              </h3>
              <div style={{ fontSize: '64px', fontWeight: 800, color: 'var(--primary)', marginBottom: '30px', lineHeight: 1 }}>
                {Number(greenPct).toFixed(1)}%
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', fontSize: '17px', fontWeight: 500 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '14px', height: '14px', background: 'var(--primary)', borderRadius: '3px' }} />
                  <span style={{ color: 'var(--text-muted)' }}>
                    Vegetation Cover <strong style={{ color: 'var(--text-main)', marginLeft: '8px' }}>{Number(greenPct).toFixed(1)}%</strong>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '14px', height: '14px', background: 'var(--border-color)', borderRadius: '3px' }} />
                  <span style={{ color: 'var(--text-muted)' }}>
                    Pavements &amp; Built <strong style={{ color: 'var(--text-main)', marginLeft: '8px' }}>{Number(nonGreenPct).toFixed(1)}%</strong>
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', textTransform: 'uppercase' }}>
                  Vegetation Mask
                </h3>
                {getOutputImageUrl(analysis.green_cover_path) && (
                  <img
                    src={getOutputImageUrl(analysis.green_cover_path)}
                    alt="Vegetation Mask"
                    style={{ width: '100%', maxHeight: '380px', objectFit: 'contain', borderRadius: '8px' }}
                  />
                )}
              </div>
              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', textTransform: 'uppercase' }}>
                  NDVI Canopy Map
                </h3>
                {getOutputImageUrl(analysis.ndvi_image_path) && (
                  <img
                    src={getOutputImageUrl(analysis.ndvi_image_path)}
                    alt="NDVI Map"
                    style={{ width: '100%', maxHeight: '380px', objectFit: 'contain', borderRadius: '8px' }}
                  />
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= 5. RECOMMENDED PLANTATION ================= */}
        {analysis && (
          <section
            className={`dashboard-panel ${activeTab === 'plantation' ? 'active' : ''}`}
            id="panel-plantation"
          >
            <div className="cyber-card" style={{ marginBottom: '24px' }}>
              <h2 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🌱</span> Recommended Planting Locations
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '16px' }}>
                GreenPath AI identified approximate areas inside the image where additional trees
                could improve tree coverage.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', padding: '16px', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>🌳 Existing Trees</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-main)' }}>{treeCount}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📍 Recommended Zones</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-main)' }}>{priorityZones.length}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>🌱 Estimated Additional Trees</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--primary)' }}>{estimatedAdditionalTrees}</div>
                </div>
              </div>
            </div>

            <div className="panel-grid-2" style={{ alignItems: 'stretch', gridTemplateColumns: '55% 1fr' }}>
              <div className="cyber-card" style={{ padding: '16px' }}>
                <h4 style={{ marginBottom: '8px' }}>📍 Satellite View — Recommended Planting Locations</h4>
                <div style={{ position: 'relative', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', background: '#000' }}>
                  {uploadedPreviewUrl && (
                    <img src={uploadedPreviewUrl} alt="Satellite" style={{ width: '100%', display: 'block', opacity: 0.85 }} />
                  )}
                  <svg
                    id="plantation-svg"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }}
                  >
                    {priorityZones.map((pt) => (
                      <g key={pt.id}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="2.2"
                          fill={pt.priority === 'HIGH' ? '#ff2d75' : '#f59e0b'}
                          stroke="white"
                          strokeWidth="0.6"
                        />
                        <text x={pt.x} y={pt.y + 0.6} textAnchor="middle" fontSize="1.6" fill="white" fontWeight="bold">
                          {pt.id}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4>Priority Planting Zones</h4>
                {priorityZones.map((pt) => (
                  <div key={pt.id} className="ploc-card">
                    <div className="ploc-title-row">
                      <span className="ploc-name">#{pt.id} · {pt.position}</span>
                      <span className={`ploc-badge ${pt.priority === 'HIGH' ? 'ploc-badge-high' : pt.priority === 'MEDIUM' ? 'ploc-badge-med' : 'ploc-badge-low'}`}>
                        {pt.priority}
                      </span>
                    </div>
                    <div className="ploc-meta">
                      <span>Suggested Trees: <strong>{pt.treesNeeded}</strong></span>
                    </div>
                    <p className="ploc-reason">{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= 6. PLANTATION IMPACT ================= */}
        {analysis && (
          <section
            className={`dashboard-panel ${activeTab === 'impact' ? 'active' : ''}`}
            id="panel-impact"
          >
            <div className="cyber-card" style={{ marginBottom: '24px' }}>
              <h2 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🌱</span> Plantation Impact &amp; Monitoring
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                Track plantation progress, tree survival, vegetation growth, and environmental impact
                over time.
              </p>
            </div>

            {impactRecords.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }} className="cyber-card">
                <div style={{ fontSize: '40px', marginBottom: '16px' }}>🌱</div>
                <h3 style={{ marginBottom: '12px' }}>No Monitoring Data Yet</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '24px', maxWidth: '500px', margin: '0 auto 24px', lineHeight: 1.6 }}>
                  Add your first monitoring record after planting trees to begin tracking survival
                  and environmental impact.
                </p>
                <button type="button" className="cyber-btn" onClick={() => setShowMonitoringModal(true)}>
                  Add Monitoring Record
                </button>
              </div>
            ) : (
              <>
                <div className="metrics-grid" style={{ marginBottom: '24px' }}>
                  <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div className="metric-label">Planned Trees</div>
                    <div className="metric-val">{estimatedAdditionalTrees}</div>
                  </div>
                  <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--accent-blue)' }}>
                    <div className="metric-label">Trees Planted</div>
                    <div className="metric-val">{latestImpact.planted}</div>
                  </div>
                  <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--accent-orange)' }}>
                    <div className="metric-label">Surviving Trees</div>
                    <div className="metric-val">{latestImpact.surviving}</div>
                  </div>
                  <div className="cyber-card metric-card" style={{ borderLeft: '4px solid var(--accent-red)' }}>
                    <div className="metric-label">Survival Rate</div>
                    <div className="metric-val" style={{ color: 'var(--accent-red)' }}>{survivalRate}%</div>
                  </div>
                </div>

                <div className="cyber-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h4 style={{ margin: 0 }}>Monitoring Timeline ({progressPct}% of target planted)</h4>
                    <button
                      type="button"
                      className="cyber-btn"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => setShowMonitoringModal(true)}
                    >
                      + Add Record
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    {impactRecords.map((rec, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={idx === selectedRecordIdx ? 'cyber-btn' : 'species-btn-secondary'}
                        onClick={() => setSelectedRecordIdx(idx)}
                      >
                        {rec.date}
                      </button>
                    ))}
                  </div>
                  <div style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'var(--bg-base)' }}>
                    <p><strong>Date:</strong> {latestImpact.date}</p>
                    <p><strong>Planted:</strong> {latestImpact.planted} · <strong>Surviving:</strong> {latestImpact.surviving}</p>
                    <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>{latestImpact.notes}</p>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* ================= 7. EXECUTIVE REPORT ================= */}
        {analysis && (
          <section
            className={`dashboard-panel ${activeTab === 'report' ? 'active' : ''}`}
            id="panel-report"
          >
            <div style={{ maxWidth: '1400px', margin: 'auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div
                className="cyber-card"
                style={{
                  border: '1px solid var(--primary)',
                  background: 'rgba(16, 185, 129, 0.04)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '32px',
                  flexWrap: 'wrap',
                  gap: '24px',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>
                    Environmental Audit Report
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '600px', lineHeight: 1.5 }}>
                    Generate a complete PDF report using the current active dataset and latest
                    analysis results.
                  </p>
                  {reportError && (
                    <p style={{ color: 'var(--accent-red)', fontSize: '13px', marginTop: '8px' }}>
                      ⚠️ {reportError}
                    </p>
                  )}
                </div>
                <form onSubmit={handleDownloadReport}>
                  <button
                    type="submit"
                    className="cyber-btn"
                    disabled={isGeneratingReport}
                    style={{ background: 'var(--primary)', color: '#fff', fontSize: '15px', padding: '16px 32px', fontWeight: 700 }}
                  >
                    {isGeneratingReport ? '⏳ GENERATING...' : 'DOWNLOAD ENVIRONMENTAL REPORT'}
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* ================= 8. GEMINI AI ASSISTANT ================= */}
        <section
          className={`dashboard-panel ${activeTab === 'ai_assistant' ? 'active' : ''}`}
          id="panel-ai_assistant"
        >
          <div className="panel-header" style={{ marginBottom: '24px' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', color: 'var(--text-main)', marginBottom: '8px' }}>
              🤖 Gemini AI Environmental Assistant
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>
              Powered by Google Gemini · Ask about carbon footprint, NDVI, tree health, sustainability
              &amp; more
            </p>
          </div>

          {analysis && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', color: '#10b981' }}>
                🌳 {treeCount} Trees Detected
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', color: '#818cf8' }}>
                🌫 {Number(co2Absorption).toFixed(1)} kg CO2/yr
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.3)', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', color: '#38bdf8' }}>
                🟢 {Number(greenPct).toFixed(1)}% Green Cover
              </div>
            </div>
          )}

          <div
            className="cyber-card"
            style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: '520px' }}
          >
            <div
              id="aiChatMessages"
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                minHeight: '420px',
                maxHeight: '520px',
              }}
            >
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ width: '36px', height: '36px', minWidth: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#10b981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                  🤖
                </div>
                <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border-color)', borderRadius: '0 14px 14px 14px', padding: '14px 16px', maxWidth: '85%', fontSize: '14px', lineHeight: 1.6, color: 'var(--text-main)' }}>
                  <strong>Hello! I am your GreenPath AI Environmental Assistant, powered by Google Gemini.</strong>
                  <br /><br />
                  I can help you with carbon footprint, tree health &amp; species, NDVI analysis,
                  sustainability recommendations, and AQI interpretation.
                </div>
              </div>

              {chatMessages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      background: m.role === 'user' ? 'var(--primary)' : 'var(--bg-base)',
                      color: m.role === 'user' ? '#fff' : 'var(--text-main)',
                      border: m.role === 'user' ? 'none' : '1px solid var(--border-color)',
                      borderRadius: m.role === 'user' ? '14px 0 14px 14px' : '0 14px 14px 14px',
                      padding: '12px 16px',
                      maxWidth: '80%',
                      fontSize: '14px',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {isChatSending && (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>🤖 Thinking...</div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)' }} />
            <div style={{ padding: '16px 20px', display: 'flex', gap: '12px', alignItems: 'flex-end', background: 'var(--bg-surface)' }}>
              <textarea
                id="aiChatInput"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendAiMessage();
                  }
                }}
                placeholder="Ask about carbon footprint, NDVI, tree health, or sustainability..."
                style={{
                  flex: 1,
                  resize: 'none',
                  background: 'var(--bg-base)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  color: 'var(--text-main)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '14px',
                  minHeight: '48px',
                  maxHeight: '120px',
                }}
                rows={1}
              />
              <button
                type="button"
                id="aiChatSendBtn"
                onClick={() => sendAiMessage()}
                disabled={isChatSending || !chatInput.trim()}
                style={{
                  background: 'linear-gradient(135deg,#10b981,#059669)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 20px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  minHeight: '48px',
                }}
              >
                ➤ Send
              </button>
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px', fontWeight: 600 }}>
              💡 Suggested Questions
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                'What is carbon footprint and how is it calculated?',
                'How can I reduce CO2 emissions from my area?',
                'Explain NDVI and what values indicate healthy vegetation',
                'What are the best tree species for carbon sequestration in urban areas?',
              ].map((q) => (
                <button key={q} type="button" onClick={() => sendAiMessage(q)} className="ai-suggest-btn">
                  {q}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Monitoring Modal */}
      {showMonitoringModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
          }}
        >
          <form
            onSubmit={handleSaveMonitoringRecord}
            className="cyber-card"
            style={{ width: '100%', maxWidth: '420px', padding: '24px' }}
          >
            <h3 style={{ marginBottom: '16px' }}>Add Monitoring Record</h3>
            <div className="form-group">
              <label>Date</label>
              <input type="date" className="form-input" value={monDate} onChange={(e) => setMonDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Trees Planted</label>
              <input type="number" min="0" className="form-input" value={monPlanted} onChange={(e) => setMonPlanted(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Surviving Trees</label>
              <input type="number" min="0" className="form-input" value={monSurviving} onChange={(e) => setMonSurviving(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <input type="text" className="form-input" value={monNotes} onChange={(e) => setMonNotes(e.target.value)} placeholder="Field observation..." />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button type="button" className="species-btn-secondary" onClick={() => setShowMonitoringModal(false)}>
                Cancel
              </button>
              <button type="submit" className="cyber-btn">
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default GreenPathDashboardPage;
