import { useState, useEffect, useRef } from 'react'
import { predictPrice, getMarketMetadata } from '../services/api'
import { useLanguage } from '../contexts/LanguageContext'
import { useLocation } from '../contexts/LocationContext'
import AzureTranslate from '../components/AzureTranslate'
import { StateSelectField, DistrictSelectField } from '../components/RegionSelects'
import { resolveStateName, resolveDistrictForState } from '../data/indiaStatesDistricts'

export default function Market() {
  const { t } = useLanguage()
  const { state: detectedState, city: detectedCity } = useLocation()
  const [metadata, setMetadata] = useState(null)
  const userEditedLocationRef = useRef(false)

  const initialState = resolveStateName(detectedState) || 'Uttar Pradesh'
  const initialDistrict =
    resolveDistrictForState(initialState, detectedCity) ||
    (initialState === 'Uttar Pradesh' && !detectedCity ? 'Lucknow' : '')

  const [predForm, setPredForm] = useState({
    state: initialState,
    district: initialDistrict,
    market: initialDistrict,
    commodity: 'Wheat', variety: 'Other', grade: 'FAQ',
    min_price: 2200, max_price: 2500, month: new Date().getMonth() + 1, year: 2026
  })
  const [prediction, setPrediction] = useState(null)
  const [predLoading, setPredLoading] = useState(false)

  useEffect(() => { getMarketMetadata().then(d => setMetadata(d)).catch(() => {}) }, [])
  useEffect(() => {
    if (userEditedLocationRef.current || !detectedState) return
    const matchedState = resolveStateName(detectedState)
    if (!matchedState) return
    const matchedDistrict = resolveDistrictForState(matchedState, detectedCity)
    setPredForm(f => ({
      ...f,
      state: matchedState,
      district: matchedDistrict,
      market: matchedDistrict,
    }))
  }, [detectedCity, detectedState])

  const commodities = metadata?.commodities || ['Wheat', 'Rice', 'Maize', 'Cotton', 'Onion', 'Potato', 'Tomato', 'Sugarcane']

  const handleStateChange = (nextState) => {
    userEditedLocationRef.current = true
    setPredForm(f => ({ ...f, state: nextState, district: '', market: '' }))
  }

  const handleDistrictChange = (nextDistrict) => {
    userEditedLocationRef.current = true
    setPredForm(f => ({ ...f, district: nextDistrict, market: nextDistrict }))
  }

  const handlePredict = async (e) => {
    e.preventDefault()
    if (!predForm.state || !predForm.district) return
    setPredLoading(true)
    try { const data = await predictPrice(predForm); setPrediction(data) }
    catch (err) { console.error(err) }
    finally { setPredLoading(false) }
  }

  const inputClass = "w-full bg-surface-container-highest rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none"

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto text-[#17251F]">
      {/* ── Feature Header ── */}
      <section className="py-3 sm:py-5 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-4">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5EE] border border-[#087F5B]/20 text-[10px] font-bold text-[#087F5B] uppercase tracking-wider mb-2">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
              <span><AzureTranslate text="Mandi Intelligence & Rates" /></span>
            </div>
            <h1 className="main-title font-headline text-2xl sm:text-3xl md:text-4xl tracking-tight">
              <AzureTranslate text="Agricultural Commodity" />{' '}
              <span className="highlight"><AzureTranslate text="Market Intelligence" /></span>
            </h1>
            <p className="font-label text-xs sm:text-sm text-[#4A5A52] mt-2 leading-relaxed max-w-lg">
              <AzureTranslate text="Track historical Agmarknet mandi auction prices, trend shifts, and run multi-regression price forecasts for your upcoming harvest." />
            </p>
          </div>

        </div>
      </section>

      {/* ── Price Prediction ── */}
      <div className="bg-white rounded-2xl editorial-shadow overflow-hidden">
        <div className="p-5 md:p-6 bg-surface-container-low flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="font-headline font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">query_stats</span>
            {t('market_pricePrediction')}
          </h3>
          <div className="flex gap-2">
            <span className="smart-chip bg-secondary-container text-on-secondary-container"><AzureTranslate text="XGBoost Model" /></span>
            {detectedCity && (
              <span className="smart-chip bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-xs">location_on</span> {detectedCity}
              </span>
            )}
          </div>
        </div>
        <div className="p-5 md:p-6">
          <form onSubmit={handlePredict} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="font-label text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-wider">{t('market_commodity')}</label>
                <select className={inputClass}
                  value={predForm.commodity} onChange={e => setPredForm(f => ({...f, commodity: e.target.value}))}>
                  {commodities.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <StateSelectField
                label={t('market_state')}
                labelClassName="font-label text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-wider"
                className={inputClass}
                value={predForm.state}
                onChange={handleStateChange}
              />
              <DistrictSelectField
                state={predForm.state}
                value={predForm.district}
                onChange={handleDistrictChange}
                label={<AzureTranslate text="District" />}
                labelClassName="font-label text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-wider"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="font-label text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-wider"><AzureTranslate text="Min Price (₹)" /></label>
                <input type="number" className={inputClass}
                  value={predForm.min_price} onChange={e => setPredForm(f => ({...f, min_price: +e.target.value}))} />
              </div>
              <div className="space-y-1.5">
                <label className="font-label text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-wider"><AzureTranslate text="Max Price (₹)" /></label>
                <input type="number" className={inputClass}
                  value={predForm.max_price} onChange={e => setPredForm(f => ({...f, max_price: +e.target.value}))} />
              </div>
              <div className="space-y-1.5">
                <label className="font-label text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-wider"><AzureTranslate text="Month" /></label>
                <select className={inputClass}
                  value={predForm.month} onChange={e => setPredForm(f => ({...f, month: +e.target.value}))}>
                  {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('default', {month:'long'})}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" disabled={predLoading || !predForm.state || !predForm.district}
              className="w-full sm:w-auto py-3.5 px-8 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:bg-primary-container transition-all disabled:opacity-60">
              <span className="material-symbols-outlined">{predLoading ? 'hourglass_empty' : 'query_stats'}</span>
              {predLoading ? t('market_predicting') : t('market_predictPrice')}
            </button>
          </form>

          {prediction && (
            <div className="mt-6 p-6 md:p-8 bg-gradient-to-br from-primary/5 to-secondary-container/20 rounded-2xl text-center animate-fade-in-up">
              <div className="font-label text-xs text-on-surface-variant mb-1">{t('market_predictedPrice')}</div>
              <div className="font-headline font-extrabold text-5xl text-primary">₹{prediction.predicted_modal_price.toLocaleString()}</div>
              <div className="font-label text-sm text-on-surface-variant/60 mt-2">{prediction.unit} | {prediction.commodity} | {prediction.market}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
