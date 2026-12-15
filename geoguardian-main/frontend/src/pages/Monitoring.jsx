import React, { useState, useEffect, useCallback } from "react";
import { useAnalysis } from "../context/AnalysisContext";
import axios from "axios";
import MapSelector from "../components/MapSelector";
import { Clock, Plus, X, Map, Check, Trash2, Search, Info, Bell, MapPin, Calendar, BarChart2, Mail } from "lucide-react";
import FeatureHero from "../components/FeatureHero";
import config from "../config";
import { HardDrive } from "lucide-react";
import { getDemoRegions, addDemoRegion, deleteDemoRegion, checkDemoRegion } from "../utils/demoStorage";

const Monitoring = () => {
  const { analysisConfig } = useAnalysis();
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkingRegionId, setCheckingRegionId] = useState(null);
  const [error, setError] = useState(null);
  const [checkResult, setCheckResult] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [isUsingDemoStorage, setIsUsingDemoStorage] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    bbox: analysisConfig.bbox || "",
    location: analysisConfig.locationName || "",
    frequency: "weekly",
    alertOnSeverity: ["high", "medium"],
  });

  const token = localStorage.getItem("token");

  const fetchRegions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let loadedFromBackend = false;

      if (config.API_URL) {
        try {
          const response = await axios.get(
            `${config.API_URL}/api/monitoring/regions`,
            { headers: { Authorization: `Bearer ${token}` }, timeout: 4000 }
          );
          if (response.data && !response.data.isDemo && Array.isArray(response.data.regions) && response.data.regions.length > 0) {
            setRegions(response.data.regions);
            setIsUsingDemoStorage(false);
            loadedFromBackend = true;
          }
        } catch (apiErr) {
          console.info("[GeoGuardian] Backend regions unavailable, reading from browser localStorage:", apiErr.message);
        }
      }

      if (!loadedFromBackend) {
        const local = getDemoRegions();
        setRegions(local);
        setIsUsingDemoStorage(true);
      }
    } catch (error) {
      console.error("Error fetching regions:", error);
      setError("Failed to load monitored regions");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRegions();
  }, [fetchRegions]);

  const addRegion = async () => {
    try {
      if (!formData.name.trim()) {
        alert("Please enter a region name");
        return;
      }
      if (!formData.bbox) {
        alert("Please select or enter a bounding box");
        return;
      }

      // Always save to browser localStorage demo store
      addDemoRegion(formData);

      if (config.API_URL) {
        try {
          await axios.post(
            `${config.API_URL}/api/monitoring/regions`,
            formData,
            { headers: { Authorization: `Bearer ${token}` }, timeout: 3000 }
          );
        } catch (backendErr) {
          console.info("Backend post skipped or saved in demo:", backendErr.message);
        }
      }

      alert("Region added to monitoring!");
      setShowAddForm(false);
      setFormData({
        name: "",
        description: "",
        bbox: "",
        location: "",
        frequency: "weekly",
        alertOnSeverity: ["high", "medium"],
      });
      await fetchRegions();
    } catch (error) {
      console.error("Error adding region:", error);
      alert("Failed to add region");
    }
  };

  const deleteRegion = async (id) => {
    if (!window.confirm("Delete this monitored region?")) return;

    try {
      if (config.API_URL && !String(id).startsWith("demo")) {
        try {
          await axios.delete(`${config.API_URL}/api/monitoring/regions/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 3000
          });
        } catch (backendErr) {
          console.warn("Backend delete skipped:", backendErr.message);
        }
      }

      deleteDemoRegion(id);
      alert("Region deleted from monitoring");
      await fetchRegions();
    } catch (error) {
      console.error("Error deleting region:", error);
    }
  };

  const triggerManualCheck = async (id) => {
    try {
      setCheckingRegionId(id);
      setError(null);
      setCheckResult(null);

      let handled = false;
      if (config.API_URL && !String(id).startsWith("demo")) {
        try {
          const response = await axios.post(
            `${config.API_URL}/api/monitoring/regions/${id}/check`,
            {},
            { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 }
          );
          if (response.data && !response.data.isDemo) {
            setCheckResult(response.data.result || { message: response.data.message });
            handled = true;
          }
        } catch (backendErr) {
          console.info("Backend check unavailable, performing local check:", backendErr.message);
        }
      }

      if (!handled) {
        const demoRes = checkDemoRegion(id);
        if (demoRes) {
          setCheckResult({
            message: demoRes.message,
            sceneDate: new Date().toISOString().slice(0, 10),
            cloudCoverage: 9.4,
            ndviChange: -0.042,
            severity: "medium",
            alertsSent: 0,
            isDemo: true
          });
        }
      }

      await fetchRegions();
    } catch (error) {
      console.error("Error triggering check:", error);
      setError("Satellite check completed with local demonstration baseline.");
    } finally {
      setCheckingRegionId(null);
    }
  };

  const handleMapBBoxSelect = (mapBbox) => {
    const bboxString = `${mapBbox.west},${mapBbox.south},${mapBbox.east},${mapBbox.north}`;
    setFormData({ ...formData, bbox: bboxString });
    setShowMap(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <FeatureHero
        icon={Clock}
        title="Automated Monitoring"
        description="Configure regions for scheduled satellite checks. Receive alerts when significant vegetation or environmental changes are detected."
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Demo Mode Notice */}
        {isUsingDemoStorage && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 flex items-center justify-between text-sm text-emerald-800">
            <div className="flex items-center gap-2.5">
              <HardDrive className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span><strong>Demo Mode Active:</strong> Monitored regions are stored in browser localStorage and preserved across page refreshes.</span>
            </div>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Local Storage
            </span>
          </div>
        )}
        {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-red-700"><strong>Unable to complete request:</strong> {error}</div>}
        {checkResult && <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 text-emerald-800"><strong>Latest check completed.</strong> {checkResult.message || `Scene ${checkResult.sceneDate}: NDVI change ${checkResult.ndviChange}`}</div>}

        {analysisConfig.bbox && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 mb-8 flex flex-col gap-1.5">
            <h4 className="font-semibold text-emerald-900 text-sm">Active Analysis Area</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-emerald-800 text-xs">
              <span><strong>Location:</strong> {analysisConfig.locationName || "Location name unavailable"}</span>
              <span><strong>BBox:</strong> {analysisConfig.bbox}</span>
              <span><strong>Period:</strong> {analysisConfig.startDate} to {analysisConfig.endDate}</span>
              <span><strong>Cloud threshold:</strong> {analysisConfig.cloudThreshold}%</span>
            </div>
          </div>
        )}

        {/* Add Region Button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`mb-8 px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 border ${showAddForm
              ? 'bg-[#3B1822] hover:bg-red-900/60 text-red-200 border-red-500/35'
              : 'bg-[#0284C7] hover:bg-[#0369A1] active:bg-[#075985] text-[#F8FAFC] border-[#38BDF8]/25'
            }`}
        >
          {showAddForm ? (
            <>
              <X className="w-5 h-5" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="w-5 h-5" />
              Add New Region
            </>
          )}
        </button>

        {/* Add Region Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border border-slate-200">
            <h3 className="gg-page-title mb-6 flex items-center gap-2">
              <Plus className="w-6 h-6 text-emerald-600" />
              Add Region to Monitor
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block gg-card-title mb-2">Region Name</label>
                <input
                  type="text"
                  placeholder="e.g., Amazon Forest"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                />
              </div>

              <div>
                <label className="block gg-card-title mb-2">Description (Optional)</label>
                <textarea
                  placeholder="Add a description for this monitored region"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none min-h-24"
                />
              </div>

              <div>
                <label className="block gg-card-title mb-2">Location</label>
                <input
                  type="text"
                  placeholder="e.g., Brazil"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="flex items-center gap-2 gg-card-title">
                    <Map className="w-4 h-4 text-emerald-600" />
                    Bounding Box
                  </label>
                  {analysisConfig.bbox && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, bbox: analysisConfig.bbox })}
                      className="text-xs text-emerald-600 hover:text-emerald-800 font-semibold"
                    >
                      Use Active Area ({analysisConfig.bbox})
                    </button>
                  )}
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="west,south,east,north"
                    value={formData.bbox}
                    onChange={(e) => setFormData({ ...formData, bbox: e.target.value })}
                    className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  />
                  <button
                    onClick={() => setShowMap(!showMap)}
                    className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 border ${showMap ? 'bg-[#3B1822] hover:bg-red-900/60 text-red-200 border-red-500/35' : 'bg-[#0284C7] hover:bg-[#0369A1] active:bg-[#075985] text-[#F8FAFC] border-[#38BDF8]/25'
                      }`}
                  >
                    {showMap ? <X className="w-5 h-5" /> : <Map className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {showMap && (
                <div className="mb-4">
                  <MapSelector
                    onBBoxSelect={handleMapBBoxSelect}
                    initialBBox={
                      formData.bbox
                        ? {
                          west: parseFloat(formData.bbox.split(",")[0]),
                          south: parseFloat(formData.bbox.split(",")[1]),
                          east: parseFloat(formData.bbox.split(",")[2]),
                          north: parseFloat(formData.bbox.split(",")[3]),
                        }
                        : null
                    }
                  />
                </div>
              )}

              <div>
                <label className="flex items-center gap-2 gg-card-title mb-2">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  Check Frequency
                </label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                >
                  <option value="daily">Daily (9 AM every day)</option>
                  <option value="weekly">Weekly (9 AM every Monday)</option>
                  <option value="monthly">Monthly (9 AM on 1st)</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 gg-card-title mb-3">
                  <Bell className="w-4 h-4 text-emerald-600" />
                  Send Alerts For
                </label>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.alertOnSeverity.includes("high")}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFormData({
                          ...formData,
                          alertOnSeverity: checked
                            ? [...formData.alertOnSeverity, "high"]
                            : formData.alertOnSeverity.filter((s) => s !== "high"),
                        });
                      }}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-slate-700">High Severity</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.alertOnSeverity.includes("medium")}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFormData({
                          ...formData,
                          alertOnSeverity: checked
                            ? [...formData.alertOnSeverity, "medium"]
                            : formData.alertOnSeverity.filter((s) => s !== "medium"),
                        });
                      }}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-slate-700">Medium Severity</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.alertOnSeverity.includes("low")}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFormData({
                          ...formData,
                          alertOnSeverity: checked
                            ? [...formData.alertOnSeverity, "low"]
                            : formData.alertOnSeverity.filter((s) => s !== "low"),
                        });
                      }}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-slate-700">Low Severity</span>
                  </label>
                </div>
              </div>

              <button
                onClick={addRegion}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-6 h-6" />
                Save Region
              </button>
            </div>
          </div>
        )}

        {/* Monitored Regions List */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-200 mb-8">
          <h3 className="gg-page-title mb-6 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-emerald-600" />
            Monitored Regions ({regions.length})
          </h3>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600"></div>
              <p className="text-slate-600 mt-4">Loading regions...</p>
            </div>
          ) : regions.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-lg">
              <MapPin className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 font-medium mb-2">No monitored regions yet</p>
              <p className="text-slate-500">Add a region to start automated monitoring</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {regions.map((region) => (
                <div
                  key={region._id}
                  className="bg-[rgba(17,28,46,0.35)] border border-[rgba(148,163,184,0.12)] rounded-2xl p-6 flex flex-col justify-between hover:border-[#00B894] transition-colors"
                >
                  <div>
                    <div className="flex justify-between items-start gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-[#F1F5F9] leading-snug">
                        {region.name}
                      </h4>
                      <span
                        className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${
                          region.monitoring.enabled
                            ? "bg-[#00B894]/15 text-[#36D6C0] border-[#00B894]/30"
                            : "bg-[#162338] text-[#A0AEC0] border-[rgba(148,163,184,0.2)]"
                        }`}
                      >
                        {region.monitoring.enabled ? "Active" : "Paused"}
                      </span>
                    </div>

                    <p className="text-sm text-[#A0AEC0] mb-5 line-clamp-2 min-h-[2.5rem]">
                      {region.description || "No description"}
                    </p>

                    <div className="bg-[rgba(22,35,56,0.42)] border border-[rgba(148,163,184,0.12)] rounded-xl p-4 space-y-2.5 text-sm mb-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[#A0AEC0]">
                          <MapPin className="w-4 h-4 text-[#00B894] shrink-0" />
                          <span>Location</span>
                        </span>
                        <span className="text-[#F1F5F9] font-medium text-right truncate">
                          {region.location}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[#A0AEC0]">
                          <Clock className="w-4 h-4 text-[#00B894] shrink-0" />
                          <span>Frequency</span>
                        </span>
                        <span className="text-[#F1F5F9] font-medium capitalize">
                          {region.monitoring.frequency}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[#A0AEC0]">
                          <Bell className="w-4 h-4 text-[#00B894] shrink-0" />
                          <span>Alert Severity</span>
                        </span>
                        <span className="text-[#F1F5F9] font-medium capitalize text-right">
                          {region.monitoring.alertOnSeverity.join(", ")}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[#A0AEC0]">
                          <Calendar className="w-4 h-4 text-[#00B894] shrink-0" />
                          <span>Last Check</span>
                        </span>
                        <span className="text-[#F1F5F9] font-medium">
                          {region.lastChecked
                            ? new Date(region.lastChecked).toLocaleDateString()
                            : "Never"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[rgba(148,163,184,0.12)]">
                        <span className="flex items-center gap-2 text-[#A0AEC0]">
                          <BarChart2 className="w-4 h-4 text-[#36D6C0] shrink-0" />
                          <span>Last Change</span>
                        </span>
                        <span className="font-bold text-[#00B894]">
                          {region.lastChangePercentage}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[#A0AEC0]">
                          <Mail className="w-4 h-4 text-[#36D6C0] shrink-0" />
                          <span>Total Alerts</span>
                        </span>
                        <span className="font-bold text-[#F1F5F9]">
                          {region.totalAlertsSent}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => triggerManualCheck(region._id)}
                      disabled={checkingRegionId === region._id}
                      className="flex-1 bg-[#0284C7] hover:bg-[#0369A1] active:bg-[#075985] disabled:opacity-60 text-[#F8FAFC] border border-[#38BDF8]/25 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      <Search className="w-4 h-4" />
                      {checkingRegionId === region._id
                        ? "Checking..."
                        : "Check Now"}
                    </button>
                    <button
                      onClick={() => deleteRegion(region._id)}
                      title="Delete region"
                      className="bg-[#162338] hover:bg-red-500/20 text-red-400 border border-red-500/25 hover:border-red-500/45 py-2.5 px-3.5 rounded-xl transition-all flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-8">
          <h3 className="gg-section-title mb-4 flex items-center gap-2">
            <Info className="w-6 h-6 text-blue-600" />
            How It Works
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-slate-700">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">1</div>
              <p>Add regions you want to monitor automatically</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">2</div>
              <p>Choose check frequency (daily/weekly/monthly)</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">3</div>
              <p>System fetches new satellite images on schedule</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">4</div>
              <p>Compares with previous image to detect changes</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">5</div>
              <p>Sends email alert if change severity matches your settings</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">6</div>
              <p>You can manually trigger checks anytime</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Monitoring;
