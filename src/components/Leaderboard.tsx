import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Sliders, RefreshCw, Trophy, ArrowUp, ArrowDown, ExternalLink, HelpCircle, Shield, TrendingUp, Sparkles } from "lucide-react";
import { Company, RankingWeights } from "../types";

interface LeaderboardProps {
  companies: Company[];
  weights: RankingWeights;
  onWeightsChange: (newWeights: RankingWeights) => void;
  onRefresh: () => Promise<void>;
  isRefreshing: boolean;
  onSelectCompany: (company: Company) => void;
  selectedCompanyId: string | null;
}

type ActiveLens = 'composite' | 'valuation' | 'growth' | 'popularity';

export default function Leaderboard({
  companies,
  weights,
  onWeightsChange,
  onRefresh,
  isRefreshing,
  onSelectCompany,
  selectedCompanyId
}: LeaderboardProps) {
  const [activeLens, setActiveLens] = useState<ActiveLens>('composite');
  const [searchQuery, setSearchQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all"); // 'all' | 'public' | 'private'
  const [showWeightSliders, setShowWeightSliders] = useState(true);

  // Helper to format currency
  const formatCurrency = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
    if (value >= 1e11) return `$${(value / 1e9).toFixed(0)}B`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
    return `$${(value / 1e6).toFixed(0)}M`;
  };

  // 1. Calculate scores and rankings based on selected weights on the fly
  const scoredCompanies = useMemo(() => {
    const rawSum = weights.valuation + weights.growth + weights.popularity;
    // Prevent Division-By-Zero
    const divisor = rawSum === 0 ? 1 : rawSum;
    const normWeights = {
      valuation: weights.valuation / divisor,
      growth: weights.growth / divisor,
      popularity: weights.popularity / divisor
    };

    return companies.map((c) => {
      // Get sub-lens raw scores
      const valScore = c.normalized?.valuation || 50;
      const growthScore = c.normalized?.growth || 50;
      const popScore = c.normalized?.popularity || 50;

      // Compute weighted composite score (0 - 100)
      const compScore = (valScore * normWeights.valuation) + 
                          (growthScore * normWeights.growth) + 
                          (popScore * normWeights.popularity);

      return {
        ...c,
        compositeScore: Math.round(compScore * 10) / 10,
        valScore,
        growthScore,
        popScore
      };
    });
  }, [companies, weights]);

  // 2. Filter companies based on search, sector, and type filters
  const processedCompanies = useMemo(() => {
    return scoredCompanies.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            c.subsector.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (c.ticker && c.ticker.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesSector = sectorFilter === "All" || c.subsector === sectorFilter;
      const matchesType = typeFilter === "all" || 
                          (typeFilter === "public" && c.type === "public") ||
                          (typeFilter === "private" && c.type === "private");
      
      return matchesSearch && matchesSector && matchesType;
    });
  }, [scoredCompanies, searchQuery, sectorFilter, typeFilter]);

  // 3. Sort companies according to active lens
  const sortedAndRankedCompanies = useMemo(() => {
    const sorted = [...processedCompanies];
    if (activeLens === 'composite') {
      sorted.sort((a, b) => b.compositeScore - a.compositeScore || b.valuation - a.valuation);
    } else if (activeLens === 'valuation') {
      sorted.sort((a, b) => b.valuation - a.valuation);
    } else if (activeLens === 'growth') {
      sorted.sort((a, b) => b.growthScore - a.growthScore);
    } else if (activeLens === 'popularity') {
      sorted.sort((a, b) => b.popScore - a.popScore);
    }

    return sorted.map((c, index) => ({
      ...c,
      activeRank: index + 1
    }));
  }, [processedCompanies, activeLens]);

  // Dynamic slider balancing on change
  const handleSliderChange = (key: keyof RankingWeights, value: number) => {
    const updated = { ...weights, [key]: value };
    // Maintain relative balances keeping them proportional or letting them sum freely
    onWeightsChange(updated);
  };

  const activeSectors = ["All", "Launch", "Satellites", "Defense", "In-Space Services"];

  return (
    <div id="leaderboard-module" className="bg-[#0b0b0b] rounded-sm border border-[#222] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
      
      {/* 1. View Toggles & Dynamic Weight Controllers */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-5 border-b border-[#222]">
        <div>
          <h2 className="text-lg font-sans font-medium text-gray-100 flex items-center gap-2 tracking-tight">
            <Trophy className="w-4 h-4 text-indigo-400" />
            Rankings Engine
          </h2>
          <p className="text-xs text-[#888] mt-1">
            Sort and evaluate the orbital sector utilizing custom weighting algorithms or static dimensions.
          </p>
        </div>

        {/* Core Lens Selectors */}
        <div className="flex bg-[#080808] p-1 rounded-md border border-[#222] gap-1 select-none">
          {(['composite', 'valuation', 'growth', 'popularity'] as ActiveLens[]).map((lens) => (
            <button
              id={`lens-btn-${lens}`}
              key={lens}
              onClick={() => setActiveLens(lens)}
              className={`px-3.5 py-1.5 rounded-sm text-xs font-medium transition-all ${
                activeLens === lens
                  ? "bg-indigo-950/40 border border-indigo-500/20 text-indigo-400 font-semibold"
                  : "text-[#888] hover:text-gray-250"
              }`}
            >
              {lens.charAt(0).toUpperCase() + lens.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Weight Sliders Panel with Smooth Disclosure */}
      {activeLens === 'composite' && (
        <div className="bg-[#080808]/50 border border-[#222] rounded-sm p-4 mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-mono text-[#888] uppercase tracking-widest flex items-center gap-1.5 font-semibold">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              Weighting Matrix (Composite Index)
            </span>
            <button
              id="reset-weights-btn"
              onClick={() => onWeightsChange({ valuation: 40, growth: 30, popularity: 30, momentum: 0 })}
              className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300 uppercase transition-all"
            >
              Reset to 40/30/30 Balanced Default
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Valuation Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1.5">
                <span>Valuation Lens</span>
                <span className="text-indigo-400 font-semibold">{weights.valuation}%</span>
              </div>
              <input
                id="weight-valuation-slider"
                type="range"
                min="0"
                max="100"
                value={weights.valuation}
                onChange={(e) => handleSliderChange('valuation', parseInt(e.target.value))}
                className="w-full accent-indigo-550 bg-[#222] rounded-lg h-1 cursive cursor-pointer"
              />
              <p className="text-[10px] text-gray-500 mt-1">Relative size, public cap & financing milestones</p>
            </div>

            {/* Growth Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1.5">
                <span>Growth Lens</span>
                <span className="text-emerald-450 font-semibold">{weights.growth}%</span>
              </div>
              <input
                id="weight-growth-slider"
                type="range"
                min="0"
                max="100"
                value={weights.growth}
                onChange={(e) => handleSliderChange('growth', parseInt(e.target.value))}
                className="w-full accent-emerald-500 bg-[#222] rounded-lg h-1 cursive cursor-pointer"
              />
              <p className="text-[10px] text-gray-500 mt-1">Revenue flight path parameters & staff expansions</p>
            </div>

            {/* Popularity Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1.5">
                <span>Popularity & Buzz</span>
                <span className="text-indigo-455 font-semibold">{weights.popularity}%</span>
              </div>
              <input
                id="weight-popularity-slider"
                type="range"
                min="0"
                max="100"
                value={weights.popularity}
                onChange={(e) => handleSliderChange('popularity', parseInt(e.target.value))}
                className="w-full accent-indigo-450 bg-[#222] rounded-lg h-1 cursive cursor-pointer"
              />
              <p className="text-[10px] text-gray-500 mt-1">Google Trends index, news multiples & buzz ratios</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. Operational Filter Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-5 items-center justify-between">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4 text-[#666]" />
          </span>
          <input
            id="search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company or ticker..."
            className="w-full bg-[#080808]/75 border border-[#222] rounded-sm pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500/60 transition-all font-mono"
          />
        </div>

        {/* Filters Selectors */}
        <div className="flex flex-wrap gap-2 items-center w-full md:w-auto mt-2 md:mt-0 select-none">
          {/* Sector Select */}
          <select
            id="sector-select"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="bg-[#080808]/75 border border-[#222] rounded-sm px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500/60 transition-all font-mono"
          >
            {activeSectors.map((sector) => (
              <option key={sector} value={sector}>{sector === "All" ? "All Subsectors" : sector}</option>
            ))}
          </select>

          {/* Type Filters */}
          <div className="flex bg-[#080808]/75 border border-[#222] p-0.5 rounded-sm gap-0.5 select-none">
            {['all', 'public', 'private'].map((type) => (
              <button
                id={`filter-type-${type}`}
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-medium uppercase tracking-wider transition-all ${
                  typeFilter === type
                    ? "bg-[#151515] text-indigo-400 font-semibold"
                    : "text-[#666] hover:text-[#aaa]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Manual Refresh Trigger */}
          <button
            id="refresh-telemetry-btn"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-4 bg-transparent border border-[#333] hover:bg-[#111] hover:border-indigo-505 text-[#ccc] hover:text-white transition-all duration-150 py-1.5 font-mono text-[10px] uppercase tracking-widest rounded-sm disabled:opacity-50 h-8 cursor-pointer active:scale-95"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "SYNCING FEED..." : "REFRESH SIGNALS"}
          </button>
        </div>
      </div>

      {/* 4. Table Leaderboard Grid Panel */}
      <div id="rankings-table-container" className="overflow-x-auto rounded-sm border border-[#222] bg-[#0a0a0a]">
        <table className="w-full border-collapse text-left select-none text-xs">
          <thead>
            <tr className="border-b border-[#222] bg-[#111] font-mono uppercase tracking-widest text-[#666] text-[10px] font-semibold">
              <th className="py-3 px-4 w-12 text-center">Rank</th>
              <th className="py-3 px-4">Company</th>
              <th className="py-3 px-4">Sector</th>
              <th className="py-3 px-4 text-right">Valuation</th>
              <th className="py-3 px-4 text-right">Revenue YoY</th>
              <th className="py-3 px-4 text-center">Popularity</th>
              {activeLens === 'composite' && (
                <th className="py-3 px-4 text-center w-24">Composite</th>
              )}
            </tr>
          </thead>
          
          {/* Animated Table Body with Framer Motion Rows Layout Reordering */}
          <motion.tbody layout className="divide-y divide-[#111]">
            <AnimatePresence mode="popLayout">
              {sortedAndRankedCompanies.length === 0 ? (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td colSpan={activeLens === 'composite' ? 7 : 6} className="py-12 text-center text-[#666] font-mono">
                    No space entities found matching filters.
                  </td>
                </motion.tr>
              ) : (
                sortedAndRankedCompanies.map((c, idx) => {
                  const isSelected = selectedCompanyId === c.id;
                  
                  // Calculate dynamic rank metrics relative to initial state
                  const rankDiff = c.previousRank ? c.previousRank - c.activeRank : 0;

                  return (
                    <motion.tr
                      id={`leaderboard-row-${c.id}`}
                      key={c.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      onClick={() => onSelectCompany(c)}
                      className={`cursor-pointer transition-colors border-l-2 ${
                        isSelected 
                          ? "bg-[#151515] border-l-indigo-500/80" 
                          : "hover:bg-[#151515]/60 border-l-transparent"
                      }`}
                    >
                      {/* 1. Universal Rank Spot */}
                      <td className="py-3.5 px-4 font-mono font-medium text-center">
                        <div className="flex flex-col items-center justify-center">
                          <span className={`${
                            idx === 0 ? "text-indigo-400 font-bold text-sm" : 
                            idx === 1 ? "text-gray-200 font-bold text-sm" : 
                            idx === 2 ? "text-gray-300 font-bold text-sm" : "text-[#666]"
                          }`}>
                            {idx + 1}
                          </span>
                          
                          {/* Rank Shift Indicator (Green Up, Red Down) */}
                          {rankDiff !== 0 && (
                            <span className={`text-[9px] font-semibold flex items-center gap-0.5 mt-0.5 ${
                              rankDiff > 0 ? "text-emerald-400" : "text-rose-455"
                            }`}>
                              {rankDiff > 0 ? (
                                <><ArrowUp className="w-2.5 h-2.5" /> +{rankDiff}</>
                              ) : (
                                <><ArrowDown className="w-2.5 h-2.5" /> {rankDiff}</>
                              )}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 2. Company Meta */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {/* Circle Avatar with company letter */}
                          <div className={`w-8 h-8 rounded-sm flex items-center justify-center font-bold text-xs shrink-0 select-none border ${
                            c.type === 'public'
                              ? "bg-emerald-500/5 border-emerald-900/40 text-emerald-400"
                              : "bg-indigo-500/5 border-indigo-900/40 text-indigo-400"
                          }`}>
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-sans font-medium text-gray-200 text-sm">{c.name}</span>
                              {c.ticker ? (
                                <span className="font-mono text-[9px] text-emerald-400 bg-emerald-950/15 border border-emerald-900/30 px-1 rounded uppercase tracking-wider">{c.ticker}</span>
                              ) : (
                                <span className="font-mono text-[9px] text-indigo-400 bg-indigo-950/15 border border-indigo-900/30 px-1 rounded uppercase">Private</span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#666] font-mono mt-0.5">{c.headquarters}</p>
                          </div>
                        </div>
                      </td>

                      {/* 3. Sector Tag */}
                      <td className="py-3.5 px-4 text-gray-400">
                        <span className="px-2 py-0.5 bg-[#111] border border-[#222] rounded-sm text-[10px] text-[#aaa]">
                          {c.subsector}
                        </span>
                      </td>

                      {/* 4. Valuation / Quote */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <div className="font-semibold text-gray-200">
                          {formatCurrency(c.valuation)}
                        </div>
                        <div className="text-[9px] text-[#666]">
                          {c.isEstimate ? "est." : "live"} • {c.valuationAsOf}
                        </div>
                      </td>

                      {/* 5. Revenue YoY growth */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <div className={`font-semibold ${c.revenueYoY >= 0 ? "text-emerald-400" : "text-rose-455"}`}>
                          {(c.revenueYoY * 100).toFixed(0)}%
                        </div>
                        <div className="text-[9px] text-[#666]">Annual: {formatCurrency(c.revenue)}</div>
                      </td>

                      {/* 6. Popularity Signal (Progress Bar visual) */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-center justify-center min-w-[70px]">
                          <div className="flex justify-between w-full text-[10px] font-mono text-gray-500 px-1 pb-1">
                            <span>Idx:</span>
                            <span className="font-semibold">{c.popScore.toFixed(0)}/100</span>
                          </div>
                          <div className="w-full bg-[#222] rounded-full h-1 overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-500"
                              style={{ 
                                width: `${c.popScore}%`,
                                backgroundColor: c.metrics.sentimentScore > 0 ? '#10b981' : '#6366f1'
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* 7. Composite Score Tag */}
                      {activeLens === 'composite' && (
                        <td className="py-3.5 px-4 text-center font-mono w-24">
                          <span className="px-2.5 py-1 bg-indigo-900/30 text-indigo-300 font-semibold rounded-sm border border-indigo-500/20 shadow-[0_0_8px_rgba(99,102,241,0.1)]">
                            {c.compositeScore.toFixed(1)}
                          </span>
                        </td>
                      )}
                    </motion.tr>
                  );
                })
              )}
            </AnimatePresence>
          </motion.tbody>
        </table>
      </div>

      {/* 5. Footnotes and Methodology transparency */}
      <div className="mt-4 flex flex-col md:flex-row justify-between items-center text-[11px] text-[#666] font-mono gap-2 select-none px-1">
        <div className="flex items-center gap-1">
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          Percentile rankings (0-100) are dynamically normalized within the sector universe.
        </div>
        <div>
          Last updated: June 14, 2026 UTC
        </div>
      </div>
      
    </div>
  );
}
