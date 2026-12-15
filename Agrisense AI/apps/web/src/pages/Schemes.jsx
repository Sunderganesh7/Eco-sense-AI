import { useState, useMemo } from 'react'
import AzureTranslate from '../components/AzureTranslate'
import schemesData from '../data/schemes.json'

const CATEGORIES = ['All', 'Income Support', 'Insurance', 'Credit', 'Infrastructure', 'Solar', 'Market', 'Soil', 'Organic', 'Equipment', 'Sustainability']

const CATEGORY_COLORS = {
  'Income Support': 'bg-emerald-100 text-emerald-700',
  'Insurance': 'bg-blue-100 text-blue-700',
  'Credit': 'bg-amber-100 text-amber-700',
  'Infrastructure': 'bg-purple-100 text-purple-700',
  'Solar': 'bg-yellow-100 text-yellow-700',
  'Market': 'bg-cyan-100 text-cyan-700',
  'Soil': 'bg-orange-100 text-orange-700',
  'Organic': 'bg-green-100 text-green-700',
  'Equipment': 'bg-red-100 text-red-700',
  'Sustainability': 'bg-teal-100 text-teal-700',
}

export default function Schemes() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [expandedId, setExpandedId] = useState(null)

  const filtered = useMemo(() => {
    return schemesData.filter(s => {
      const matchCategory = selectedCategory === 'All' || s.category === selectedCategory
      const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase())
      return matchCategory && matchSearch
    })
  }, [search, selectedCategory])

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* ── Feature Header ── */}
      <div className="py-3 sm:py-5 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 md:gap-6 w-full">
          <div className="flex-1 min-w-0 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 mb-2.5">
              <span className="material-symbols-outlined text-[#34D399] text-xs">account_balance</span>
              <span className="font-label text-[10px] font-bold text-[#34D399] tracking-wider uppercase">
                <AzureTranslate text="Direct Government Portals" />
              </span>
            </div>
            <h1 className="main-title font-headline text-2xl sm:text-3xl tracking-tight">
              <AzureTranslate text="Central & State" />{' '}
              <span className="highlight"><AzureTranslate text="Agricultural Schemes" /></span>
            </h1>
            <p className="font-label text-xs sm:text-sm text-[#E5EDE8] mt-2 leading-relaxed max-w-xl">
              <AzureTranslate text="Discover verified agricultural subsidies, PM-KISAN income support, crop insurance coverage, and soil health incentives with direct official portal links." />
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white border border-white/15 px-4 py-3 rounded-xl shrink-0 self-start md:self-auto">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[#34D399] text-xl">verified_user</span>
            </div>
            <div className="text-left md:text-right">
              <div className="font-headline font-black text-sm text-white">100% Official Links</div>
              <div className="font-label text-[10px] text-[#34D399] font-medium">Zero intermediary fee</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Search & Filter Panel ────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-[#E3ECE6] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-5 md:p-6 space-y-4">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#718078] text-xl">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search schemes by name, keyword, or subsidy type..."
            className="w-full bg-[#F7F9F7] border border-[#DDE7E1] rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium text-[#17251F] placeholder:text-[#718078]/50 focus:ring-2 focus:ring-[#087F5B]/30 focus:border-[#087F5B] focus:outline-none transition-all"
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {CATEGORIES.filter(c => c === 'All' || schemesData.some(s => s.category === c)).map(cat => {
            const isActive = selectedCategory === cat
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#087F5B] text-white shadow-sm shadow-[#087F5B]/30'
                    : 'bg-[#F7F4EB] text-[#17251F] hover:bg-[#E7F0E8] border border-[#E3ECE6]'
                }`}
              >
                {cat === 'All' ? '🏛️ All Categories' : cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Scheme Cards Grid ────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E3ECE6] p-12 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          <span className="material-symbols-outlined text-[#718078]/30 text-5xl mb-3">search_off</span>
          <h3 className="font-headline font-bold text-lg text-[#17251F] mb-1">
            <AzureTranslate text="No matching schemes found" />
          </h3>
          <p className="text-sm text-[#718078]">
            <AzureTranslate text="Try clearing search keywords or switching category filters" />
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filtered.map(scheme => {
            const isExpanded = expandedId === scheme.id
            return (
              <div
                key={scheme.id}
                className="rounded-xl border border-white/15 backdrop-blur-xl shadow-[0_8px_28px_rgba(0,0,0,0.24)] overflow-hidden flex flex-col h-full hover:-translate-y-1 hover:border-emerald-400/35 transition-all duration-200"
                style={{ backgroundColor: 'rgba(6, 20, 14, 0.56)' }}
              >
                {/* Card Header & Body */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-2xl flex-shrink-0">
                        {scheme.emoji}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-headline font-bold text-base text-white leading-snug">
                          {scheme.name}
                        </h3>
                        <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${CATEGORY_COLORS[scheme.category] || 'bg-white/10 text-white'}`}>
                          {scheme.category}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-[#34D399] text-[10px] font-bold border border-emerald-400/30 flex-shrink-0">
                      <span className="material-symbols-outlined text-[10px]">verified</span> Official
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#E5EDE8] leading-relaxed mb-4 flex-1">
                    <AzureTranslate text={scheme.description} />
                  </p>

                  {/* Compact Eligibility Highlight */}
                  {scheme.eligibility && (
                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/20 p-3 mb-3.5">
                      <div className="font-label text-[10px] font-bold text-[#34D399] uppercase tracking-wider mb-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">how_to_reg</span>
                        <AzureTranslate text="Eligibility Criteria" />
                      </div>
                      <p className="text-xs text-[#E5EDE8] leading-relaxed">
                        <AzureTranslate text={scheme.eligibility} />
                      </p>
                    </div>
                  )}

                  {/* Expandable details */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
                    className="text-[#34D399] hover:text-[#6EE7B7] text-xs font-bold flex items-center gap-1 transition-colors mt-auto pt-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                    <AzureTranslate text={isExpanded ? 'Hide Details' : 'View Benefits & Required Documents'} />
                  </button>

                  {isExpanded && (
                    <div className="space-y-3.5 pt-3 mt-3 border-t border-white/10 animate-fade-in">
                      {/* Benefits */}
                      <div>
                        <div className="font-label text-[10px] font-bold text-[#34D399] uppercase tracking-wider mb-1.5">
                          <AzureTranslate text="Program Benefits" />
                        </div>
                        <ul className="space-y-1.5">
                          {scheme.benefits.map((b, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-xs text-[#E5EDE8]">
                              <span className="material-symbols-outlined text-[#34D399] text-xs mt-0.5 flex-shrink-0">
                                check_circle
                              </span>
                              <AzureTranslate text={b} />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Documents */}
                      <div>
                        <div className="font-label text-[10px] font-bold text-[#C5D0C9] uppercase tracking-wider mb-1.5">
                          <AzureTranslate text="Required Documentation" />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {scheme.documents.map((d, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-white text-[10px] font-semibold border border-white/15"
                            >
                              <span className="material-symbols-outlined text-[11px] text-[#34D399]">
                                description
                              </span>
                              <AzureTranslate text={d} />
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="px-6 py-4 flex gap-2.5 border-t border-white/10 mt-auto">
                  <a
                    href={scheme.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 bg-[#087F5B] hover:bg-[#066C4C] text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors text-xs"
                  >
                    <span className="material-symbols-outlined text-xs">open_in_new</span>
                    <AzureTranslate text="Apply on Official Portal" />
                  </a>
                  {scheme.check_status && (
                    <a
                      href={scheme.check_status}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold rounded-xl flex items-center justify-center gap-1 transition-colors text-xs"
                    >
                      <span className="material-symbols-outlined text-xs text-[#34D399]">fact_check</span>
                      <AzureTranslate text="Status" />
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Footer note */}
      <div className="bg-[#F7F4EB] border border-[#E8E4DA] rounded-xl p-4 font-label text-xs text-[#718078] text-center">
        <AzureTranslate text="Information sourced from official Ministry of Agriculture & Farmers Welfare repositories. Scheme terms are subject to government revision — verify details on respective official portals before application." />
      </div>
    </div>
  )
}
