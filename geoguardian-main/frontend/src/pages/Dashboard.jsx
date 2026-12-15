import React, { useState } from "react";
import axios from "axios";
import MapSelector from "../components/MapSelector";
import CoordinatesConverter from "../components/CoordinatesConverter";
import { Satellite, Calendar, Map, Calculator, Download, Info, AlertCircle, CheckCircle, Cloud, RefreshCw, MapPin, Globe, Settings, ArrowRight } from "lucide-react";
import FeatureHero from "../components/FeatureHero";
import config from "../config";
import { saveDemoAnalysis } from "../utils/demoStorage";

const Dashboard = () => {
  const [date, setDate] = useState("2024-01-10");
  const [bbox, setBbox] = useState("72.75,18.85,73.15,19.15");
  const [imageUrl, setImageUrl] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(null);
  const [imageRetry, setImageRetry] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [showConverter, setShowConverter] = useState(false);
  const token = localStorage.getItem("token");

  const fetchImage = async () => {
    try {
      setLoading(true);
      setError(null);
      setImageUrl(null);
      setImageLoadError(null);

      const bboxArray = bbox.split(",").map((val) => parseFloat(val.trim()));

      console.log("📤 Sending request to backend:", {
        date,
        bbox: bboxArray,
      });

      const response = await axios.post(
        `${config.API_URL}/api/nasa/image`,
        {
          date,
          bbox: bboxArray,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("✅ Response from backend:", response.data);

      if (response.data.imageUrl) {
        setImageUrl(response.data.imageUrl?.startsWith("/") ? `${config.API_URL}${response.data.imageUrl}` : response.data.imageUrl);
        setMetadata(response.data.metadata);
        setImageLoading(true);
        console.log("✅ Image URL set to:", response.data.imageUrl);
      } else {
        throw new Error("No imageUrl in response");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || error.message || "Failed to fetch image";
      console.error("❌ Error fetching image:", errorMessage);
      setError(errorMessage);
      alert(`Failed to fetch image: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const describeImageLoadFailure = async () => {
    try {
      const res = await axios.get(imageUrl, { responseType: "blob", timeout: 10000 });
      const contentType = res.headers?.["content-type"] || "";
      if (!contentType.startsWith("image/")) {
        try {
          const text = await res.data.text();
          const parsed = JSON.parse(text);
          return parsed?.error || parsed?.message || `Expected image but received ${contentType || "non-image response"}.`;
        } catch {
          return `Expected image but received ${contentType || "non-image response"}.`;
        }
      }
      return "The image response could not be rendered by the browser.";
    } catch (requestError) {
      const body = requestError.response?.data;
      const details = body instanceof Blob ? await body.text() : body;
      try {
        const parsed = typeof details === "string" ? JSON.parse(details) : details;
        return parsed?.error || parsed?.details || `Image endpoint returned HTTP ${requestError.response?.status}.`;
      } catch {
        return `Image endpoint returned HTTP ${requestError.response?.status || "an unavailable response"}.`;
      }
    }
  };

  const retryImage = () => {
    setImageLoadError(null);
    setError(null);
    setImageLoading(true);
    setImageRetry((value) => value + 1);
  };

  const saveAnalysis = async () => {
    try {
      if (!metadata || !imageUrl) {
        alert("Image data missing");
        return;
      }

      setSaving(true);

      // Persist to browser localStorage demo store
      saveDemoAnalysis({
        title: `Analysis - ${date}`,
        description: metadata.isDemo ? "Demonstration Sentinel-2 satellite imagery analysis" : "Sentinel-2 satellite imagery analysis",
        location: "User Location",
        bbox: metadata.bbox,
        nasaLayer: metadata.layer || "Sentinel-2-L2A",
        date: metadata.date || date,
        imageFileId: imageUrl.split('/').pop() || "/satellite_hero.jpg",
        imageUrl: imageUrl,
        status: "completed"
      });

      if (config.API_URL) {
        try {
          await axios.post(
            `${config.API_URL}/api/analysis`,
            {
              title: `Analysis - ${date}`,
              description: `Sentinel-2 satellite imagery analysis`,
              location: "User Location",
              bbox: metadata.bbox,
              nasaLayer: "Sentinel-2-L2A",
              date: metadata.date || date,
              imageFileId: imageUrl.split('/').pop() || "sample_hero",
            },
            {
              headers: { Authorization: `Bearer ${token}` },
              timeout: 3000
            }
          );
        } catch (apiErr) {
          console.info("Backend post skipped or saved in demo:", apiErr.message);
        }
      }

      alert("Analysis saved to history!");
      setImageUrl(null);
      setMetadata(null);
    } catch (error) {
      console.error("Error saving analysis:", error);
      alert("Failed to save analysis");
    } finally {
      setSaving(false);
    }
  };

  const handleMapBBoxSelect = (mapBbox) => {
    const bboxString = `${mapBbox.west},${mapBbox.south},${mapBbox.east},${mapBbox.north}`;
    setBbox(bboxString);
    setShowMap(false);
  };

  const handleConverterBBoxSelect = (converterBbox) => {
    setBbox(converterBbox);
    setShowConverter(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <FeatureHero
        icon={Globe}
        title="Dashboard"
        description="Fetch high-resolution Sentinel-2 satellite imagery (10m resolution) for any region on Earth. Cloud-masked, professionally calibrated data."
        imageUrl="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop"
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* Input Form Section */}
        <div className="bg-[rgba(17,28,46,0.35)] rounded-2xl p-6 md:p-8 mb-8 border border-[rgba(148,163,184,0.12)]">
          <div className="flex items-center gap-4 mb-7 pb-5 border-b border-[rgba(148,163,184,0.12)]">
            <div className="w-12 h-12 bg-[rgba(22,35,56,0.45)] border border-[rgba(148,163,184,0.14)] rounded-xl flex items-center justify-center shrink-0">
              <Settings className="w-6 h-6 text-[#00B894]" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9]">Configure Your Query</h2>
              <p className="text-sm text-[#A0AEC0] mt-0.5">Set date, select satellite source and define the region to fetch high-resolution imagery.</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Date Input */}
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A0AEC0] mb-2">
                <Calendar className="w-4 h-4 text-[#00B894]" />
                Date (YYYY-MM-DD)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="2024-01-10"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-4 pr-11 bg-[#080F1C] border border-[#26364D] rounded-xl focus:border-[#00B894] transition-all outline-none font-medium text-[#F1F5F9] text-sm"
                />
                <Calendar className="w-4 h-4 text-[#A0AEC0] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <p className="text-xs text-[#A0AEC0] mt-2">Sentinel-2 data available from 2015 onwards, updated every 5 days</p>
            </div>

            {/* Satellite Source */}
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A0AEC0] mb-2">
                <Satellite className="w-4 h-4 text-[#00B894]" />
                Satellite Source
              </label>
              <div className="relative">
                <select className="w-full h-11 px-4 pr-10 bg-[#080F1C] border border-[#26364D] rounded-xl focus:border-[#00B894] transition-all outline-none font-medium text-[#F1F5F9] text-sm appearance-none">
                  <option>Sentinel-2 L2A (High Resolution, Cloud-Masked)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-[#A0AEC0]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#00B894] mt-2 font-medium">
                <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> 10m resolution</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Automatic cloud masking</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Professional-grade data</span>
              </div>
            </div>
          </div>

          {/* Bounding Box */}
          <div className="mb-7">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A0AEC0] mb-2">
              <MapPin className="w-4 h-4 text-[#00B894]" />
              Bounding Box (Region)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="72.75,18.85,73.15,19.15"
                  value={bbox}
                  onChange={(e) => setBbox(e.target.value)}
                  className="w-full h-11 px-4 pr-11 bg-[#080F1C] border border-[#26364D] rounded-xl focus:border-[#00B894] transition-all outline-none font-mono font-medium text-[#F1F5F9] text-sm"
                />
                <MapPin className="w-4 h-4 text-[#A0AEC0] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowMap(!showMap);
                    setShowConverter(false);
                  }}
                  className="h-11 px-5 rounded-xl font-semibold transition-all flex items-center gap-2 bg-[rgba(22,35,56,0.45)] hover:bg-[rgba(30,48,74,0.65)] text-[#F1F5F9] border border-[rgba(148,163,184,0.16)] hover:border-[#00B894] text-sm"
                >
                  <Map className="w-4 h-4 text-[#00B894]" />
                  {showMap ? "Close" : "Map"}
                </button>
                <button
                  onClick={() => {
                    setShowConverter(!showConverter);
                    setShowMap(false);
                  }}
                  className="h-11 px-5 rounded-xl font-semibold transition-all flex items-center gap-2 bg-[rgba(22,35,56,0.45)] hover:bg-[rgba(30,48,74,0.65)] text-[#F1F5F9] border border-[rgba(148,163,184,0.16)] hover:border-[#36D6C0] text-sm"
                >
                  <Calculator className="w-4 h-4 text-[#36D6C0]" />
                  {showConverter ? "Close" : "Convert"}
                </button>
              </div>
            </div>
            <p className="text-xs text-[#A0AEC0] mt-3 font-medium">Format: west,south,east,north (e.g., 72.75,18.85,73.15,19.15 for Navi Mumbai)</p>
          </div>

          {/* Fetch Button */}
          <button
            onClick={fetchImage}
            disabled={loading}
            className="w-full h-12 bg-[#0284C7] hover:bg-[#0369A1] active:bg-[#075985] text-[#F8FAFC] border border-[#38BDF8]/25 rounded-xl font-semibold text-sm sm:text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-sm"
          >
            <Download className="w-5 h-5" />
            {loading ? "Fetching from Sentinel..." : "Fetch Satellite Image"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* Map Selector */}
        {showMap && (
          <div className="mb-8">
            <MapSelector
              onBBoxSelect={handleMapBBoxSelect}
              initialBBox={
                bbox
                  ? {
                    west: parseFloat(bbox.split(",")[0]),
                    south: parseFloat(bbox.split(",")[1]),
                    east: parseFloat(bbox.split(",")[2]),
                    north: parseFloat(bbox.split(",")[3]),
                  }
                  : null
              }
            />
          </div>
        )}

        {/* Coordinates Converter */}
        {showConverter && (
          <div className="mb-8">
            <CoordinatesConverter
              onBBoxSelect={handleConverterBBoxSelect}
              initialBBox={bbox}
            />
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-8 flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-800">Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Metadata Box */}
        {metadata && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h3 className="gg-section-title mb-4 flex items-center gap-2">
              <Info className="w-6 h-6 text-blue-600" />
              Image Information
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-xs font-semibold text-slate-600 mb-1">File ID</p>
                <p className="text-sm text-slate-800 font-mono">{metadata.fileId}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-xs font-semibold text-slate-600 mb-1">Date</p>
                <p className="text-sm text-slate-800">{metadata.date}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-xs font-semibold text-slate-600 mb-1">Source</p>
                <p className="text-sm text-slate-800">{metadata.source || "Sentinel-2"}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-xs font-semibold text-slate-600 mb-1">Size</p>
                <p className="text-sm text-slate-800">{metadata.size}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-xs font-semibold text-slate-600 mb-1">Uploaded</p>
                <p className="text-sm text-slate-800">{new Date(metadata.uploadDate).toLocaleString()}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-xs font-semibold text-slate-600 mb-1">Coordinates</p>
                <p className="text-sm text-slate-800 font-mono">{metadata.bbox?.join(", ")}</p>
              </div>
            </div>
          </div>
        )}

        {/* Image Result */}
        {imageUrl && (
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border border-slate-200">
            <h3 className="gg-page-title mb-6 flex items-center gap-2">
              <Satellite className="w-6 h-6 text-emerald-600" />
              Satellite Image Result
            </h3>
            <div className="rounded-[20px] overflow-hidden shadow-xl border border-slate-200 mb-4">
              {imageLoading && !imageLoadError && <div className="p-10 text-center text-slate-600">Loading satellite image…</div>}
              {!imageLoadError && <img
                key={imageRetry}
                src={imageUrl}
                alt="Satellite"
                className="w-full h-auto"
                onLoad={() => { setImageLoading(false); setImageLoadError(null); }}
                onError={async () => {
                  const message = await describeImageLoadFailure();
                  setImageLoading(false);
                  setImageLoadError(message);
                  setError(message);
                }}
              />}
              {imageLoadError && <div className="p-8 text-center text-red-700"><p className="font-semibold">Satellite image could not be loaded</p><p className="text-sm mt-1">{imageLoadError}</p><button onClick={retryImage} className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 text-white">Retry image load</button></div>}
            </div>
            <div className="bg-slate-50 p-4 rounded-lg mb-4">
              <p className="text-xs font-semibold text-slate-600 mb-1">Image URL</p>
              <p className="text-sm text-slate-800 font-mono break-all">{imageUrl}</p>
            </div>
            <button
              onClick={saveAnalysis}
              disabled={saving}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-4 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              <CheckCircle className="w-6 h-6" />
              {saving ? "💾 Saving..." : "💾 Save to Analysis History"}
            </button>
          </div>
        )}

        {/* Placeholder - Get Started */}
        {!imageUrl && !loading && !error && (
          <div className="bg-[rgba(17,28,46,0.35)] rounded-2xl p-8 md:p-10 text-center border border-[rgba(148,163,184,0.12)] mt-6">
            <div className="max-w-5xl mx-auto">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-[rgba(22,35,56,0.45)] rounded-2xl mb-5 border border-[rgba(148,163,184,0.12)]">
                <Satellite className="w-7 h-7 text-[#00B894]" />
              </div>
              <h3 className="text-2xl font-bold text-[#F1F5F9] mb-2.5 tracking-tight">Get Started</h3>
              <p className="text-[#A0AEC0] mb-8 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">Select a date and region, then click &quot;Fetch Satellite Image&quot; to view high-resolution satellite imagery</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[rgba(22,35,56,0.42)] p-5 rounded-xl border border-[rgba(148,163,184,0.12)] flex items-center gap-4 hover:border-[#00B894] transition-colors">
                  <div className="w-12 h-12 bg-[rgba(17,28,46,0.45)] border border-[rgba(148,163,184,0.12)] rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-[#00B894]" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-[#F1F5F9] text-base">High Resolution</h4>
                    <p className="text-sm text-[#A0AEC0] mt-0.5">10m per pixel clarity</p>
                  </div>
                </div>
                <div className="bg-[rgba(22,35,56,0.42)] p-5 rounded-xl border border-[rgba(148,163,184,0.12)] flex items-center gap-4 hover:border-[#00B894] transition-colors">
                  <div className="w-12 h-12 bg-[rgba(17,28,46,0.45)] border border-[rgba(148,163,184,0.12)] rounded-xl flex items-center justify-center shrink-0">
                    <Cloud className="w-6 h-6 text-[#36D6C0]" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-[#F1F5F9] text-base">Cloud Masked</h4>
                    <p className="text-sm text-[#A0AEC0] mt-0.5">Maximum 30% cloud coverage</p>
                  </div>
                </div>
                <div className="bg-[rgba(22,35,56,0.42)] p-5 rounded-xl border border-[rgba(148,163,184,0.12)] flex items-center gap-4 hover:border-[#00B894] transition-colors">
                  <div className="w-12 h-12 bg-[rgba(17,28,46,0.45)] border border-[rgba(148,163,184,0.12)] rounded-xl flex items-center justify-center shrink-0">
                    <RefreshCw className="w-6 h-6 text-[#00B894]" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-[#F1F5F9] text-base">Updated Regularly</h4>
                    <p className="text-sm text-[#A0AEC0] mt-0.5">Fresh data every 5 days</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
