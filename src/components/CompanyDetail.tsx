import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Globe, Calendar, MapPin, DollarSign, Users, Award, ShieldAlert, Sparkles, Send, Building, RefreshCw, Layers, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Company } from "../types";

interface CompanyDetailProps {
  company: Company | null;
  onClose: () => void;
}

export default function CompanyDetail({ company, onClose }: CompanyDetailProps) {
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [errorReport, setErrorReport] = useState<string | null>(null);

  // Reset states whenever active company changes
  useEffect(() => {
    setAiReport(null);
    setErrorReport(null);
    setLoadingReport(false);
  }, [company]);

  // Handle calling the server-side API to fetch Gemini-powered insights report
  const handleQueryMoatAnalysis = async () => {
    if (!company) return;
    setLoadingReport(true);
    setErrorReport(null);
    setAiReport(null);

    try {
      const response = await fetch(`/api/company/${company.id}/insights`);
      if (!response.ok) {
        throw new Error(`Failed to download reports. Status: ${response.status}`);
      }
      const data = await response.json();
      setAiReport(data.insights || "No report generated.");
    } catch (err: any) {
      console.error(err);
      setErrorReport("Failed to load AI Moat Analysis. Please verify server connection.");
    } finally {
      setLoadingReport(false);
    }
  };

  if (!company) {
    return (
      <div id="no-selection-panel" className="bg-[#0b0b0b] border border-[#222] rounded-sm p-8 text-center flex flex-col items-center justify-center h-full min-h-[400px] shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
        <div className="w-12 h-12 rounded-sm bg-[#151515] border border-[#222] flex items-center justify-center text-[#555] mb-4 animate-pulse">
          <Building className="w-5.5 h-5.5" />
        </div>
        <h3 className="text-sm font-sans font-medium text-gray-300">No Space Tech Company Selected</h3>
        <p className="text-xs text-[#666] max-w-xs mt-1.5 leading-relaxed font-mono">
          Select any company from the ranking table to analyze real-time financials, historical funding, current bulletins, and generate an AI-powered strategic moat analysis.
        </p>
      </div>
    );
  }

  // Calculate dynamic inline coordinates for SVG Sparkline
  const sparklineCoords = (() => {
    const data = company.sparkline || [50, 50, 50];
    const width = 340;
    const height = 90;
    const padding = 10;
    
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min === 0 ? 1 : max - min;
    
    const points = data.map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - min) / range) * (height - 2 * padding);
      return { x, y };
    });
    
    const pathD = points.length > 0 
      ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
      : "";
      
    const areaD = points.length > 0
      ? `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`
      : "";

    return { pathD, areaD, points };
  })();

  const formatCurrency = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
    if (value >= 1e11) return `$${(value / 1e9).toFixed(0)}B`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
    return `$${(value / 1e6).toFixed(0)}M`;
  };

  return (
    <div id="detail-panel-root" className="bg-[#0b0b0b] rounded-sm border border-[#222] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.8)] flex flex-col h-full scrollbar-thin">
      
      {/* 1. Header with Close Button */}
      <div className="flex md:flex-row justify-between items-start border-b border-[#222] pb-4 mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-sm flex items-center justify-center font-extrabold text-sm border shadow-lg ${
            company.type === "public" 
              ? "bg-emerald-500/5 border-emerald-900/40 text-emerald-400" 
              : "bg-indigo-500/5 border-indigo-900/40 text-indigo-400"
          }`}>
            {company.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-xl font-sans font-medium text-gray-100 leading-tight tracking-tight">{company.name}</h1>
              <span className={`px-2 py-0.5 rounded-sm text-[9px] font-mono font-semibold uppercase ${
                company.type === "public"
                  ? "bg-emerald-950/15 text-emerald-400 border border-emerald-900/30"
                  : "bg-indigo-950/15 text-indigo-400 border border-indigo-900/30"
              }`}>
                {company.type === "public" ? `Public (${company.ticker})` : "Private Co."}
              </span>
            </div>
            {/* Quick headquarters & subsector */}
            <div className="flex items-center gap-2 text-xs text-[#666] font-mono mt-1 select-none">
              <span className="flex items-center gap-0.5"><MapPin className="w-3.5 h-3.5 text-gray-500" /> {company.headquarters}</span>
              <span>•</span>
              <span className="px-1.5 py-0.25 bg-[#151515] border border-[#222] rounded-sm text-[10px] text-[#aaa] font-sans">{company.subsector}</span>
            </div>
          </div>
        </div>

        <button
          id="detail-close-btn"
          onClick={onClose}
          className="text-[#666] hover:text-gray-200 transition-colors ml-4 p-1 hover:bg-[#1f1f1f] rounded-sm select-none"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Abstract Blurb & Website */}
      <div className="mb-5">
        <p className="text-xs text-gray-300 leading-relaxed font-sans font-normal border-l-2 border-indigo-500 pl-3">
          {company.blurb}
        </p>
        <div className="flex items-center gap-3 mt-3 select-none">
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline select-none"
          >
            <Globe className="w-3.5 h-3.5" />
            Official Site
            <ExternalLink className="w-2.5 h-2.5 text-indigo-400" />
          </a>
          <span className="text-gray-700 font-mono text-[10px]">|</span>
          <div className="text-[10px] font-mono text-gray-500 flex items-center gap-0.5">
            <Calendar className="w-3.5 h-3.5" /> Founded {company.founded}
          </div>
        </div>
      </div>

      {/* 3. Valuation Sparklines Trend Chart */}
      <div className="bg-[#080808] border border-[#222] rounded-sm p-3.5 mb-5 select-none">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-mono text-[#888] uppercase tracking-widest font-semibold">Valuation Matrix Trajectory</span>
          <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/20 px-1.5 rounded-sm">
            7-Day Signal Frequency
          </span>
        </div>
        
        {/* Inline responsive SVG Chart with Gradient lines */}
        <div className="w-full flex justify-center py-2 relative">
          <svg viewBox="0 0 340 90" className="w-full h-24 overflow-visible">
            <defs>
              <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="line-gradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a5b4fc" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            
            {/* Grid references lines */}
            <line x1="10" y1="45" x2="330" y2="45" stroke="#1c1c1c" strokeDasharray="3,3" strokeWidth="1" />
            
            {/* Gradient Area Fill */}
            <path d={sparklineCoords.areaD} fill="url(#area-gradient)" />
            
            {/* Glowing Line Path */}
            <path d={sparklineCoords.pathD} fill="none" stroke="url(#line-gradient)" strokeWidth="2" strokeLinecap="round" />
            
            {/* Active coordinates dots */}
            {sparklineCoords.points.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="3"
                className="fill-indigo-400 stroke-[#050505] group-hover:r-5 transition-all outline-none"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>
        
        {/* Statistics block */}
        <div className="grid grid-cols-2 gap-4 mt-2 pt-2 border-t border-[#222]">
          <div className="font-mono">
            <div className="text-[9px] text-[#666] uppercase">Current Benchmark Valuation</div>
            <div className="text-sm font-semibold text-gray-200 mt-0.5">{formatCurrency(company.valuation)}</div>
          </div>
          <div className="font-mono text-right">
            <div className="text-[9px] text-[#666] uppercase">Calculated Growth (YoY)</div>
            <div className="text-sm font-semibold text-emerald-400 mt-0.5">+{Math.round(company.revenueYoY * 100)}%</div>
          </div>
        </div>
      </div>

      {/* 4. Strategic Financial Attributes Tab */}
      <div className="grid grid-cols-2 gap-3 mb-5 select-none text-xs">
        {/* Financial Stat Box */}
        <div className="bg-[#080808] border border-[#222] rounded-sm p-3">
          <div className="flex items-center gap-1 text-gray-400 font-mono text-[10px] uppercase">
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            Human Capital
          </div>
          <div className="text-sm font-semibold text-gray-200 mt-1 font-mono">
            {company.headcount.toLocaleString()}
          </div>
          <div className="text-[9px] text-[#666] font-mono mt-0.5">
            YoY Velocity: {company.headcountYoY >= 0 ? "+" : ""}{(company.headcountYoY * 100).toFixed(0)}%
          </div>
        </div>

        {/* Private Funding or SPAC capitalization */}
        <div className="bg-[#080808] border border-[#222] rounded-sm p-3">
          <div className="flex items-center gap-1 text-gray-400 font-mono text-[10px] uppercase">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            Capital Raised
          </div>
          <div className="text-sm font-semibold text-gray-200 mt-1 font-mono">
            {company.fundingTotal ? formatCurrency(company.fundingTotal) : "N/A (Public)"}
          </div>
          <div className="text-[9px] text-[#666] font-mono mt-0.5">
            {company.type === "public" ? "Funded via Public Listing" : "Total Private Financing"}
          </div>
        </div>
      </div>

      {/* 5. Deep Gemini AI Moat Analyst Report */}
      <div className="border border-[#222] rounded-sm p-4 bg-[#080808] mb-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-mono text-[#888] uppercase tracking-widest flex items-center gap-1.5 font-bold">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            Gemini Deep Investment Moat Report
          </h3>
          
          <button
            id="query-ai-insights-btn"
            onClick={handleQueryMoatAnalysis}
            disabled={loadingReport}
            className="flex items-center gap-1.5 px-3 py-1 bg-indigo-950/40 hover:bg-indigo-950 text-indigo-400 border border-indigo-500/20 text-[10px] font-mono uppercase tracking-wider rounded-sm transition-all select-none duration-250 disabled:opacity-50 cursor-pointer"
          >
            {loadingReport ? (
              <><RefreshCw className="w-3 h-3 animate-spin" /> Analyzing...</>
            ) : (
              <><Send className="w-3 h-3" /> Fetch Analysis</>
            )}
          </button>
        </div>

        <div className="min-h-[60px] text-xs leading-relaxed max-h-72 overflow-y-auto scrollbar-thin rounded p-1">
          <AnimatePresence mode="wait">
            {loadingReport && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6 text-[#888] text-center select-none"
              >
                <RefreshCw className="w-6 h-6 text-indigo-450 animate-spin mb-2" />
                <p className="text-[11px] font-mono uppercase tracking-widest">Evaluating technological moats & risk profiles...</p>
                <p className="text-[9px] text-[#555] mt-1 max-w-[250px]">Gemini is compiling seed data and synthesizing historical filings.</p>
              </motion.div>
            )}

            {errorReport && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-rose-455 text-[11px] font-mono py-2 flex items-center gap-1.5 justify-center py-4 text-center select-none"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{errorReport}</span>
              </motion.div>
            )}

            {!loadingReport && !errorReport && aiReport && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-gray-300 font-sans leading-relaxed markdown-body prose prose-invert max-w-none text-[11px]"
              >
                <ReactMarkdown>{aiReport}</ReactMarkdown>
              </motion.div>
            )}

            {!loadingReport && !errorReport && !aiReport && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[#666] text-[11px] font-sans text-center py-4 select-none leading-relaxed"
              >
                Click "Fetch Analysis" to synthesize high-level strategic intelligence about {company.name}'s competitive moat, upcoming catalysts, and regulatory vulnerabilities.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 6. Seed News Bulletins Section */}
      <div className="flex-1 min-h-[220px]">
        <h3 className="text-xs font-mono text-[#888] uppercase tracking-widest mb-3 flex items-center gap-1 font-bold">
          <Layers className="w-3.5 h-3.5 text-gray-500" />
          Active News Bulletins ({company.name})
        </h3>
        
        <div className="space-y-4">
          {company.news && company.news.length > 0 ? (
            company.news.map((item) => (
              <div key={item.id} className="border-b border-[#222] pb-3 last:border-b-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="text-xs font-sans font-medium text-gray-200 line-clamp-2 hover:text-indigo-400 transition-colors cursor-pointer">
                    {item.title}
                  </h4>
                  <span className={`px-1.5 py-0.25 text-[8px] font-mono rounded shrink-0 select-none uppercase tracking-wider font-semibold ${
                    item.sentiment === "bullish"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                      : item.sentiment === "bearish"
                      ? "bg-rose-950/20 text-rose-400 border border-rose-955"
                      : "bg-[#151515] text-[#888] border border-[#222]"
                  }`}>
                    {item.sentiment}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-sans mt-1.5 leading-relaxed">
                  {item.summary}
                </p>
                <div className="flex items-center gap-2 mt-2 select-none">
                  <span className="text-[9px] font-mono text-[#666] font-semibold">{item.source}</span>
                  <span className="text-gray-800 text-[9px]">•</span>
                  <span className="text-[9px] font-mono text-[#666]">{item.date}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 italic font-sans py-4 text-center">No recent bulletins posted.</p>
          )}
        </div>
      </div>

    </div>
  );
}
