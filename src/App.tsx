import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Orbit, Compass, Users, Activity, BarChart3, TrendingUp, Sparkles, Star, Globe, RefreshCw, ShieldCheck } from "lucide-react";
import Ticker from "./components/Ticker";
import Leaderboard from "./components/Leaderboard";
import CompanyDetail from "./components/CompanyDetail";
import { Company, RankChange, RankingWeights } from "./types";

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [bulletins, setBulletins] = useState<string[]>([]);
  const [changes, setChanges] = useState<RankChange[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  
  const [weights, setWeights] = useState<RankingWeights>({
    valuation: 40,
    growth: 30,
    popularity: 30,
    momentum: 0
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch initial company stats and list from backend on mount
  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/api/companies");
        if (!response.ok) {
          throw new Error(`Server returned status: ${response.status}`);
        }
        const data = await response.json();
        setCompanies(data.companies || []);
        setBulletins(data.bulletins || []);
        setChanges(data.changes || []);

        // Default to selecting SpaceX on initial load to make detail pane look phenomenal
        const defaultCo = data.companies?.find((c: Company) => c.id === "spacex");
        if (defaultCo) {
          setSelectedCompany(defaultCo);
        }
      } catch (err: any) {
        console.error("Failed to load initial space listings:", err);
        setError("Telemetry link offline. Failed to sync orbital database.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // 2. Trigger active signals recalculations / telemetry mock news refresh
  const handleRefreshSignals = async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weights })
      });
      if (!response.ok) {
        throw new Error(`Failed to refresh weights. Status: ${response.status}`);
      }
      const data = await response.json();
      setCompanies(data.companies || []);
      setBulletins(data.bulletins || []);
      setChanges(data.changes || []);

      // If a company was selected, update its reference in state to show the updated news / stats
      if (selectedCompany) {
        const updated = data.companies?.find((c: Company) => c.id === selectedCompany.id);
        if (updated) {
          setSelectedCompany(updated);
        }
      }
    } catch (err: any) {
      console.error("Refresh signals failed:", err);
    } finally {
      setRefreshing(false);
    }
  };

  // 3. Telemetry summary cards computed from fetched listings
  const stats = useMemo(() => {
    if (companies.length === 0) return { totalValuation: 0, purePlays: 0, avgGrowth: 0, activeNewsCount: 0 };
    
    const totalValuation = companies.reduce((acc, c) => acc + c.valuation, 0);
    const purePlays = companies.filter(c => c.subsector !== "Defense").length;
    const avgGrowth = companies.reduce((acc, c) => acc + c.revenueYoY, 0) / companies.length;
    const activeNewsCount = companies.reduce((acc, c) => acc + (c.news?.length || 0), 0);

    return { totalValuation, purePlays, avgGrowth, activeNewsCount };
  }, [companies]);

  // Format currencies helper
  const formatCurrency = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
    if (value >= 1e11) return `$${(value / 1e9).toFixed(0)}B`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
    return `$${(value / 1e6).toFixed(0)}M`;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e7eb] flex flex-col font-sans select-none scrollbar-none">
      
      {/* A. Dynamic Banner Marquee Ticker */}
      <Ticker bulletins={bulletins} changes={changes} />

      {/* B. Master Layout Wrapper */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
        
        {/* Header Block Dashboard Description */}
        <header id="header-section" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-2 select-none border-b border-[#222] pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-sm bg-indigo-950/20 border border-indigo-500/25 flex items-center justify-center text-indigo-400 shadow-[0_0_24px_rgba(99,102,241,0.15)] shrink-0">
              <Orbit className="w-6 h-6 animate-spin-slow text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-sans tracking-tight font-medium text-gray-100 uppercase">
                  Space Tech <span className="text-indigo-400 font-sans font-light capitalize tracking-normal italic">Leaderboard</span>
                </h1>
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 text-[9px] font-mono font-bold tracking-widest rounded-sm px-1.5 py-0.25 select-none uppercase shadow-[0_0_8px_rgba(99,102,241,0.1)]">
                  Live Terminal
                </span>
              </div>
              <p className="text-xs text-[#888] font-mono mt-1 pr-6 max-w-2xl leading-relaxed">
                Aggregating valuations, market trends, and sentiment telemetry across public aerospace giants and private commercial vanguard companies. Powered by server-side Gemini intelligence.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[10px] text-[#666] font-mono select-none">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Secure Server-Side Proxy
            </span>
          </div>
        </header>

        {/* Loading Spinner Overlays */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
            <RefreshCw className="w-10 h-10 text-indigo-550 animate-spin mb-4" />
            <h2 className="text-base font-mono uppercase tracking-widest text-[#666]">Syncing Orbital Feeds</h2>
            <p className="text-xs text-[#555] mt-1 max-w-sm font-mono">Calibrating satellite connections and loading real-time valuation models...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-24 text-rose-455 text-center">
            <Compass className="w-12 h-12 text-rose-500 animate-bounce mb-4" />
            <h2 className="text-lg font-serif tracking-wide">{error}</h2>
            <p className="text-xs text-gray-500 max-w-xs mt-2 leading-relaxed">Could not establish contact with the Express analytics API container. Refresh to retry.</p>
          </div>
        ) : (
          <>
            {/* C. Interactive Statistics Bento Cards */}
            <section id="telemetry-stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Stat Card 1: Combined Sector Valuation */}
              <motion.div 
                whileHover={{ y: -2 }}
                className="bg-[#0b0b0b] border border-[#222] rounded-sm p-4 flex items-center justify-between shadow-[0_4px_16px_rgba(0,0,0,0.8)] overflow-hidden relative group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none transition-all group-hover:scale-125" />
                <div>
                  <span className="text-[9.5px] font-mono text-[#666] uppercase tracking-widest font-semibold">Sector Capitalization</span>
                  <p className="text-xl font-bold text-gray-105 font-mono mt-1.5">{formatCurrency(stats.totalValuation)}</p>
                  <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-0.5 mt-1 font-semibold">
                    <TrendingUp className="w-3 h-3" /> Includes 6 Public Corporations
                  </span>
                </div>
                <div className="w-10 h-10 rounded-sm bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center text-indigo-400 shrink-0">
                  <BarChart3 className="w-5 h-5" />
                </div>
              </motion.div>

              {/* Stat Card 2: Pure-Play Space entities */}
              <motion.div 
                whileHover={{ y: -2 }}
                className="bg-[#0b0b0b] border border-[#222] rounded-sm p-4 flex items-center justify-between shadow-[0_4px_16px_rgba(0,0,0,0.8)] overflow-hidden relative group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none transition-all group-hover:scale-125" />
                <div>
                  <span className="text-[9.5px] font-mono text-[#666] uppercase tracking-widest font-semibold">Space Coverage Moat</span>
                  <p className="text-xl font-bold text-gray-105 font-mono mt-1.5">{stats.purePlays} Active Players</p>
                  <span className="text-[9px] text-indigo-400 font-mono flex items-center gap-0.5 mt-1">
                    Pure Orbital & Deep Space tech
                  </span>
                </div>
                <div className="w-10 h-10 rounded-sm bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center text-indigo-400 shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
              </motion.div>

              {/* Stat Card 3: Sector average annual revenues growth */}
              <motion.div 
                whileHover={{ y: -2 }}
                className="bg-[#0b0b0b] border border-[#222] rounded-sm p-4 flex items-center justify-between shadow-[0_4px_16px_rgba(0,0,0,0.8)] overflow-hidden relative group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none transition-all group-hover:scale-125" />
                <div>
                  <span className="text-[9.5px] font-mono text-[#666] uppercase tracking-widest font-semibold">Average Revenue Growth</span>
                  <p className="text-xl font-bold text-emerald-400 font-mono mt-1.5">+{(stats.avgGrowth * 100).toFixed(0)}% YoY</p>
                  <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-0.5 mt-1 font-semibold">
                    <TrendingUp className="w-3 h-3" /> Exponential market demand
                  </span>
                </div>
                <div className="w-10 h-10 rounded-sm bg-emerald-500/5 border border-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </motion.div>

              {/* Stat Card 4: Active News sentiment indicators */}
              <motion.div 
                whileHover={{ y: -2 }}
                className="bg-[#0b0b0b] border border-[#222] rounded-sm p-4 flex items-center justify-between shadow-[0_4px_16px_rgba(0,0,0,0.8)] overflow-hidden relative group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none transition-all group-hover:scale-125" />
                <div>
                  <span className="text-[9.5px] font-mono text-[#666] uppercase tracking-widest font-semibold">Active Sector Bulletins</span>
                  <p className="text-xl font-bold text-gray-105 font-mono mt-1.5">{stats.activeNewsCount} Bulletins</p>
                  <span className="text-[9px] text-indigo-400 font-mono flex items-center gap-0.5 mt-1 font-semibold">
                    <Sparkles className="w-3 h-3" /> Dynamically pulled and analyzed
                  </span>
                </div>
                <div className="w-10 h-10 rounded-sm bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center text-indigo-400 shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
              </motion.div>

            </section>

            {/* D. Main Space Split-Screen Dashboard Structure */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1">
              
              {/* Columns 1-7: Flexible Leaderboard lists & weight matrices selectors */}
              <div className="lg:col-span-8 flex flex-col h-full">
                <Leaderboard
                  companies={companies}
                  weights={weights}
                  onWeightsChange={setWeights}
                  onRefresh={handleRefreshSignals}
                  isRefreshing={refreshing}
                  onSelectCompany={setSelectedCompany}
                  selectedCompanyId={selectedCompany?.id || null}
                />
              </div>

              {/* Columns 8-12: Complete Details, Charts & AI Reports container */}
              <div className="lg:col-span-4 flex flex-col h-full">
                <CompanyDetail
                  company={selectedCompany}
                  onClose={() => setSelectedCompany(null)}
                />
              </div>

            </div>
          </>
        )}
      </div>

      {/* D. Elegant Footer copyright note */}
      <footer className="w-full bg-[#050505] border-t border-[#1c1c1c] py-5 mt-12 text-center text-[10px] font-mono text-[#444] tracking-widest select-none">
        <p className="flex items-center justify-center gap-1 hover:text-gray-400 transition-all cursor-crosshair">
          <Orbit className="w-3.5 h-3.5 animate-spin-slow" /> Space Tech Companies Dashboard Terminal. All data benchmarked and aligned for 2026 Space Economy workflows.
        </p>
      </footer>

    </div>
  );
}

