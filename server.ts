import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { Company, CompanyNews, RankChange } from "./src/types";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database for Space Companies
let companies: Company[] = [
  {
    id: "spacex",
    name: "SpaceX",
    ticker: "SPACE",
    type: "public",
    subsector: "Launch",
    headquarters: "Hawthorne, CA",
    founded: 2002,
    website: "https://www.spacex.com",
    blurb: "Designs, manufactures and launches advanced rockets and spacecraft. Its ultimate goal is to enable human settlement of Mars.",
    valuation: 2200000000000,
    valuationAsOf: "June 2026",
    isEstimate: false,
    revenue: 12500000000,
    revenueYoY: 0.35,
    headcount: 13000,
    headcountYoY: 0.08,
    fundingTotal: null,
    fundingRounds: [
      { round: "IPO", amountUsd: 25000000000, leadInvestors: ["Retail & Institutional Public Investors"], date: "June 2026" },
      { round: "Secondary Market Mark", amountUsd: 210000000000, leadInvestors: ["Fidelity", "Google", "Valor Equity Partners"], date: "May 2026" },
      { round: "Series H", amountUsd: 1500000000, leadInvestors: ["Ontario Teachers' Pension Plan"], date: "December 2023" }
    ],
    metrics: {
      newsVolume7d: 1240,
      sentimentScore: 0.92,
      googleTrendsScore: 98,
      wikiViews7d: 285000,
      redditMentions7d: 8400
    },
    news: [
      {
        id: "sx-news-3",
        title: "SpaceX Valuation Surpasses $2 Trillion in Historic Public Listing Catalyst",
        source: "Wall Street Journal",
        date: "June 14, 2026",
        sentiment: "bullish",
        summary: "SpaceX's opening trading session shattered capital market records, instantly valuing the rocket manufacturer above $2.2 Trillion on massive investor interest."
      },
      {
        id: "sx-news-1",
        title: "Starship Flight 7 Achieves Full Reusability Milestone",
        source: "NASASpaceflight",
        date: "June 12, 2026",
        sentiment: "bullish",
        summary: "SpaceX successfully caught both the Super Heavy booster and the Starship second stage at Starbase, proving operational rapid turnaround."
      },
      {
        id: "sx-news-2",
        title: "Starlink Reaches 7 Million Active Subscribers Globally",
        source: "SpaceNews",
        date: "June 8, 2026",
        sentiment: "bullish",
        summary: "The satellite broadband constellation has expanded rapidly, now contributing over $6B in annual recurring revenues."
      }
    ],
    sparkline: [210, 210, 210, 210, 212, 212, 210, 215, 215, 220]
  },
  {
    id: "rocketlab",
    name: "Rocket Lab",
    ticker: "RKLB",
    type: "public",
    subsector: "Launch",
    headquarters: "Long Beach, CA",
    founded: 2006,
    website: "https://www.rocketlabusa.com",
    blurb: "An end-to-end space company providing reliable launch services and complete spacecraft bus platforms.",
    valuation: 6200000000,
    valuationAsOf: "June 2026",
    isEstimate: false,
    revenue: 410000000,
    revenueYoY: 0.48,
    headcount: 1850,
    headcountYoY: 0.15,
    fundingTotal: null,
    fundingRounds: [
      { round: "IPO", amountUsd: 775000000, leadInvestors: ["Vector Acquisition Corporation (SPAC)"], date: "August 2021" }
    ],
    metrics: {
      newsVolume7d: 210,
      sentimentScore: 0.72,
      googleTrendsScore: 58,
      wikiViews7d: 38000,
      redditMentions7d: 1200
    },
    news: [
      {
        id: "rl-news-1",
        title: "Rocket Lab Nails 60th Electron Launch and Recovers Booster",
        source: "Aviation Week",
        date: "June 10, 2026",
        sentiment: "bullish",
        summary: "The milestone launch successfully deployed tactical satellites for the Space Force while bringing the booster home cleanly."
      },
      {
        id: "rl-news-2",
        title: "Neutron First Stage Hot Fire Test Slated for Next Week",
        source: "TechCrunch",
        date: "June 9, 2026",
        sentiment: "neutral",
        summary: "Engineers are finalizing the Archimedes engine integration at NASA Stennis Space Center before the critical full-duration hot fire static test."
      }
    ],
    sparkline: [4.8, 5.1, 5.0, 5.4, 5.8, 5.7, 5.9, 6.0, 6.1, 6.2]
  },
  {
    id: "ast-spacemobile",
    name: "AST SpaceMobile",
    ticker: "ASTS",
    type: "public",
    subsector: "Satellites",
    headquarters: "Midland, TX",
    founded: 2017,
    website: "https://ast-science.com",
    blurb: "Building the first space-based cellular broadband network accessible directly by standard mobile phones without custom hardware.",
    valuation: 4800000000,
    valuationAsOf: "June 2026",
    isEstimate: false,
    revenue: 85000000,
    revenueYoY: 1.20,
    headcount: 620,
    headcountYoY: 0.22,
    fundingTotal: null,
    fundingRounds: [
      { round: "Strategic Financing", amountUsd: 155000000, leadInvestors: ["Google", "AT&T", "Vodafone"], date: "January 2024" }
    ],
    metrics: {
      newsVolume7d: 340,
      sentimentScore: 0.68,
      googleTrendsScore: 78,
      wikiViews7d: 49000,
      redditMentions7d: 2800
    },
    news: [
      {
        id: "asts-news-1",
        title: "AST SpaceMobile Activates Commercial Beta in North America",
        source: "Fierce Wireless",
        date: "June 11, 2026",
        sentiment: "bullish",
        summary: "Partnering with AT&T, early users report standard 4G/5G speeds in remote mountainous blind spots with negligible latency."
      }
    ],
    sparkline: [3.2, 3.5, 3.8, 4.1, 4.2, 4.0, 4.5, 4.6, 4.7, 4.8]
  },
  {
    id: "blueorigin",
    name: "Blue Origin",
    ticker: null,
    type: "private",
    subsector: "Launch",
    headquarters: "Kent, WA",
    founded: 2000,
    website: "https://www.blueorigin.com",
    blurb: "An aerospace manufacturer and sub-orbital/orbital spaceflight services company developing reusable launch vehicles and lunar landers.",
    valuation: 35000000000,
    valuationAsOf: "April 2026",
    isEstimate: true,
    revenue: 950000000,
    revenueYoY: 0.28,
    headcount: 11000,
    headcountYoY: 0.05,
    fundingTotal: 25000000000,
    fundingRounds: [
      { round: "Sponsor Capital", amountUsd: 25000000000, leadInvestors: ["Jeff Bezos (Founder Funding)"], date: "Ongoing" }
    ],
    metrics: {
      newsVolume7d: 180,
      sentimentScore: 0.45,
      googleTrendsScore: 62,
      wikiViews7d: 29000,
      redditMentions7d: 450
    },
    news: [
      {
        id: "bo-news-1",
        title: "New Glenn Heavy-Lift Rocket Erected on Launch Pad 36",
        source: "Spaceflight Now",
        date: "June 13, 2026",
        sentiment: "neutral",
        summary: "The massive heavy-lift launch system has entered final dry-run stage operations ahead of its inaugural orbital flight later next month."
      }
    ],
    sparkline: [35.0, 35.0, 35.0, 35.0, 35.0, 35.0, 35.0, 35.0, 35.0, 35.0]
  },
  {
    id: "anduril",
    name: "Anduril Industries",
    ticker: null,
    type: "private",
    subsector: "Defense",
    headquarters: "Costa Mesa, CA",
    founded: 2017,
    website: "https://www.anduril.com",
    blurb: "A defense technology company building autonomous software-defined orbital, counter-unmanned, and terrestrial security hardware.",
    valuation: 14000000000,
    valuationAsOf: "February 2026",
    isEstimate: true,
    revenue: 550000000,
    revenueYoY: 0.65,
    headcount: 3200,
    headcountYoY: 0.28,
    fundingTotal: 2400000000,
    fundingRounds: [
      { round: "Series F", amountUsd: 1500000000, leadInvestors: ["Sands Capital", "Founders Fund", "Fidelity"], date: "August 2024" }
    ],
    metrics: {
      newsVolume7d: 120,
      sentimentScore: 0.58,
      googleTrendsScore: 40,
      wikiViews7d: 18000,
      redditMentions7d: 310
    },
    news: [
      {
        id: "and-news-1",
        title: "Anduril Secures Massive Space Force Orbital Situational Contract",
        source: "DefenseOne",
        date: "June 7, 2026",
        sentiment: "bullish",
        summary: "The defense contractor is building Lattice Space, an autonomous satellite tracking and active hazard warning constellation system."
      }
    ],
    sparkline: [13.5, 13.5, 13.5, 13.5, 14.0, 14.0, 14.0, 14.0, 14.0, 14.0]
  },
  {
    id: "intuitivemachines",
    name: "Intuitive Machines",
    ticker: "LUNR",
    type: "public",
    subsector: "In-Space Services",
    headquarters: "Houston, TX",
    founded: 2013,
    website: "https://www.intuitivemachines.com",
    blurb: "Developing commercial lunar landers, communication satellites, orbit transfer vehicles, and scientific instrumentation.",
    valuation: 920000000,
    valuationAsOf: "June 2026",
    isEstimate: false,
    revenue: 195000000,
    revenueYoY: 0.55,
    headcount: 480,
    headcountYoY: 0.18,
    fundingTotal: null,
    fundingRounds: [
      { round: "IPO via SPAC", amountUsd: 55000000, leadInvestors: ["Inflection Point Acquisition"], date: "February 2023" }
    ],
    metrics: {
      newsVolume7d: 160,
      sentimentScore: 0.80,
      googleTrendsScore: 68,
      wikiViews7d: 22000,
      redditMentions7d: 890
    },
    news: [
      {
        id: "lunr-news-1",
        title: "NASA Awards IM-3 South Pole Lander Mission Green Light",
        source: "NASA CLPS Blog",
        date: "June 12, 2026",
        sentiment: "bullish",
        summary: "Intuitive Machines will transport 11 payloads to the lunar South Pole, representing private-public lunar transport expansion."
      }
    ],
    sparkline: [0.75, 0.78, 0.81, 0.80, 0.85, 0.88, 0.90, 0.89, 0.91, 0.92]
  },
  {
    id: "planet",
    name: "Planet Labs",
    ticker: "PL",
    type: "public",
    subsector: "Satellites",
    headquarters: "San Francisco, CA",
    founded: 2010,
    website: "https://www.planet.com",
    blurb: "Operates the largest fleet of earth imaging satellites, scanning the entire landmass of Earth once every single component day.",
    valuation: 650000000,
    valuationAsOf: "June 2026",
    isEstimate: false,
    revenue: 260000000,
    revenueYoY: 0.14,
    headcount: 1100,
    headcountYoY: -0.02,
    fundingTotal: null,
    fundingRounds: [
      { round: "IPO via SPAC", amountUsd: 590000000, leadInvestors: ["dMY Technology Group IV"], date: "December 2021" }
    ],
    metrics: {
      newsVolume7d: 90,
      sentimentScore: 0.55,
      googleTrendsScore: 35,
      wikiViews7d: 12000,
      redditMentions7d: 180
    },
    news: [
      {
        id: "pl-news-1",
        title: "Planet Announces New Hyperspectral Analytics Core Tools",
        source: "Geospatial World",
        date: "June 5, 2026",
        sentiment: "neutral",
        summary: "Enhances real-time global monitoring suite for agriculture, methane detection, and climate intelligence workflows."
      }
    ],
    sparkline: [0.68, 0.67, 0.66, 0.65, 0.64, 0.66, 0.65, 0.65, 0.64, 0.65]
  },
  {
    id: "sierraspace",
    name: "Sierra Space",
    ticker: null,
    type: "private",
    subsector: "In-Space Services",
    headquarters: "Louisville, CO",
    founded: 2021,
    website: "https://www.sierraspace.com",
    blurb: "Develops structural commercial space vehicles, including the Dream Chaser spaceplane, and inflatable commercial orbital habitats.",
    valuation: 5300000000,
    valuationAsOf: "January 2026",
    isEstimate: true,
    revenue: 320000000,
    revenueYoY: 0.30,
    headcount: 2200,
    headcountYoY: 0.10,
    fundingTotal: 1700000000,
    fundingRounds: [
      { round: "Series B", amountUsd: 290000000, leadInvestors: ["Mitsubishi Heavy Industries", "Kanematsu Corporation"], date: "September 2023" },
      { round: "Series A", amountUsd: 1400000000, leadInvestors: ["General Atlantic", "Coatue Management"], date: "November 2021" }
    ],
    metrics: {
      newsVolume7d: 75,
      sentimentScore: 0.60,
      googleTrendsScore: 32,
      wikiViews7d: 11000,
      redditMentions7d: 140
    },
    news: [
      {
        id: "ss-news-1",
        title: "Dream Chaser 'Tenacity' Shipped to Kennedy Space Center",
        source: "Orlando Sentinel",
        date: "June 11, 2026",
        sentiment: "bullish",
        summary: "Sierra Space's autonomous reusable spaceplane has docked in Florida for pre-launch processing of ISS cargo transport operations."
      }
    ],
    sparkline: [5.3, 5.3, 5.3, 5.3, 5.3, 5.3, 5.3, 5.3, 5.3, 5.3]
  },
  {
    id: "stokespace",
    name: "Stoke Space",
    ticker: null,
    type: "private",
    subsector: "Launch",
    headquarters: "Kent, WA",
    founded: 2019,
    website: "https://www.stokespace.com",
    blurb: "Building complete 100% reusable, rapid-turnaround rocket systems with highly integrated, vertical ring propulsion systems.",
    valuation: 1100000000,
    valuationAsOf: "November 2025",
    isEstimate: true,
    revenue: 12000000,
    revenueYoY: 0.75,
    headcount: 240,
    headcountYoY: 0.40,
    fundingTotal: 175000000,
    fundingRounds: [
      { round: "Series B Extension", amountUsd: 100000000, leadInvestors: ["Industrious Ventures", "Spartan Innovation"], date: "October 2023" }
    ],
    metrics: {
      newsVolume7d: 110,
      sentimentScore: 0.78,
      googleTrendsScore: 50,
      wikiViews7d: 15000,
      redditMentions7d: 410
    },
    news: [
      {
        id: "st-news-1",
        title: "Stoke Space Successfully Reaches Full power First-Stage Static Test",
        source: "TechCrunch",
        date: "May 28, 2026",
        sentiment: "bullish",
        summary: "The hydrolox metal rocket system demonstrated complete throttle authority and active vector management during continuous fire."
      }
    ],
    sparkline: [1.0, 1.0, 1.0, 1.0, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1]
  },
  {
    id: "relativityspace",
    name: "Relativity Space",
    ticker: null,
    type: "private",
    subsector: "Launch",
    headquarters: "Long Beach, CA",
    founded: 2015,
    website: "https://www.relativityspace.com",
    blurb: "Developing Terran R, the first entirely 3D-printed reusable orbital launch vehicle designed for massive custom payload constellations.",
    valuation: 4200000000,
    valuationAsOf: "May 2025",
    isEstimate: true,
    revenue: 45000000,
    revenueYoY: 0.15,
    headcount: 900,
    headcountYoY: -0.05,
    fundingTotal: 1340000000,
    fundingRounds: [
      { round: "Series E", amountUsd: 650000000, leadInvestors: ["Fidelity", "Tiger Global", "T. Rowe Price"], date: "June 2021" }
    ],
    metrics: {
      newsVolume7d: 60,
      sentimentScore: 0.50,
      googleTrendsScore: 28,
      wikiViews7d: 9200,
      redditMentions7d: 150
    },
    news: [
      {
        id: "rel-news-1",
        title: "Relativity Space Scales Up 3D Printer Stargate 4th Gen Capabilities",
        source: "Additive Manufacturing",
        date: "June 2, 2026",
        sentiment: "neutral",
        summary: "New capabilities allow printing of larger aerodynamic composite aerospace hulls under active software-based defect checking."
      }
    ],
    sparkline: [4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2]
  },
  {
    id: "astranis",
    name: "Astranis",
    ticker: null,
    type: "private",
    subsector: "Satellites",
    headquarters: "San Francisco, CA",
    founded: 2015,
    website: "https://www.astranis.com",
    blurb: "Manufactures micro-geostationary satellites to provide low-cost high-throughput internet access directly dedicated to regional providers.",
    valuation: 1600000000,
    valuationAsOf: "November 2025",
    isEstimate: true,
    revenue: 75000000,
    revenueYoY: 0.90,
    headcount: 380,
    headcountYoY: 0.18,
    fundingTotal: 550000000,
    fundingRounds: [
      { round: "Debt + Equity Structuring", amountUsd: 200000000, leadInvestors: ["Andreessen Horowitz (a16z)"], date: "May 2023" }
    ],
    metrics: {
      newsVolume7d: 45,
      sentimentScore: 0.65,
      googleTrendsScore: 22,
      wikiViews7d: 4800,
      redditMentions7d: 90
    },
    news: [
      {
        id: "astr-news-1",
        title: "Astranis Inks Deal For Two Regional Commercial Satellites Over SE Asia",
        source: "Telecompaper",
        date: "June 4, 2026",
        sentiment: "bullish",
        summary: "Partnering with state telecoms, Astranis will deliver dedicated local orbital beams to bridge isolated remote archipelagos."
      }
    ],
    sparkline: [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6]
  },
  {
    id: "vardaspace",
    name: "Varda Space Industries",
    ticker: null,
    type: "private",
    subsector: "In-Space Services",
    headquarters: "El Segundo, CA",
    founded: 2020,
    website: "https://www.varda.com",
    blurb: "Building the first commercial microgravity manufacturing spacecraft and pharmaceutical crystal crystallization platforms.",
    valuation: 550000000,
    valuationAsOf: "June 2026",
    isEstimate: true,
    revenue: 8000000,
    revenueYoY: 0.80,
    headcount: 140,
    headcountYoY: 0.35,
    fundingTotal: 145000000,
    fundingRounds: [
      { round: "Series B", amountUsd: 90000000, leadInvestors: ["Caffeinated Capital", "General Catalyst", "Founders Fund"], date: "April 2024" }
    ],
    metrics: {
      newsVolume7d: 95,
      sentimentScore: 0.82,
      googleTrendsScore: 45,
      wikiViews7d: 14000,
      redditMentions7d: 360
    },
    news: [
      {
        id: "varda-news-1",
        title: "Varda Completes Third Successful Orbital Drug Synthesis Mission",
        source: "Biotech Space Quarterly",
        date: "June 9, 2026",
        sentiment: "bullish",
        summary: "The spacecraft returned capsule cargo to an Utah range, containing critical high-purity crystalline retroviral medications."
      }
    ],
    sparkline: [0.45, 0.45, 0.45, 0.48, 0.50, 0.50, 0.52, 0.55, 0.55, 0.55]
  }
];

// Active rank changes and bulletins store for the ticker and alerts
let latestChanges: RankChange[] = [];
let recentBulletins: string[] = [
  "SpaceX Starship Flight 7 achieves caught orbital stack reusability.",
  "AST SpaceMobile activates first commercial direct-to-cell beta loops.",
  "Intuitive Machines receives official go-ahead from NASA for CLPS IM-3 South Pole delivery."
];

// Helper to compute percentile rankings
interface RankField {
  id: string;
  val: number;
}
function calculatePercentiles(fields: RankField[]): Record<string, number> {
  const n = fields.length;
  const sorted = [...fields].sort((a, b) => a.val - b.val);
  const percentiles: Record<string, number> = {};
  
  sorted.forEach((item, index) => {
    // Count exact equals to handle ties correctly
    const equals = sorted.filter(x => x.val === item.val).length;
    const below = sorted.filter(x => x.val < item.val).length;
    // Standard statistical relative percentile
    const percentile = ((below + 0.5 * equals) / n) * 100;
    percentiles[item.id] = Math.round(percentile * 10) / 10;
  });
  
  return percentiles;
}

// Calculate normalized metrics to enable reliable comparison
function normalizeCompanies(comps: Company[]) {
  // 1. Valuation percentile ranks
  const valuations = comps.map(c => ({ id: c.id, val: c.valuation }));
  const valRanks = calculatePercentiles(valuations);

  // 2. Growth percentile ranks (combinate revenues growth & headcount growth)
  const growths = comps.map(c => ({ 
    id: c.id, 
    val: c.revenueYoY * 0.7 + c.headcountYoY * 0.3 
  }));
  const growthRanks = calculatePercentiles(growths);

  // 3. Popularity percentile ranks (weighted news, trends, wiki, reddit)
  const popularities = comps.map(c => {
    const rawPop = (c.metrics.newsVolume7d * 0.3) + 
                   (c.metrics.googleTrendsScore * 3.0) + // upscale trends
                   (c.metrics.redditMentions7d * 0.1) + 
                   (c.metrics.wikiViews7d * 0.002);
    // Multiply by sentiment scale factor (sentimentScore is -1.0 to 1.0, scale to 0.5 - 1.5)
    const sentimentModifier = 1 + (c.metrics.sentimentScore * 0.5);
    return { id: c.id, val: rawPop * sentimentModifier };
  });
  const popRanks = calculatePercentiles(popularities);

  // Return full structures
  return comps.map(c => ({
    ...c,
    normalized: {
      valuation: valRanks[c.id] || 50,
      growth: growthRanks[c.id] || 50,
      popularity: popRanks[c.id] || 50
    }
  }));
}

// Calculate rank shifts after major data refresh updates
function computeRankShifts(oldComps: Company[], newComps: Company[], weights: { valuation: number; growth: number; popularity: number }) {
  const normOld = normalizeCompanies(oldComps);
  const normNew = normalizeCompanies(newComps);

  // Scoring function
  const getScore = (c: any) => {
    const wVal = weights.valuation / 100;
    const wGrowth = weights.growth / 100;
    const wPop = weights.popularity / 100;
    return (c.normalized.valuation * wVal) + 
           (c.normalized.growth * wGrowth) + 
           (c.normalized.popularity * wPop);
  };

  const scoredOld = normOld.map(c => ({ id: c.id, score: getScore(c), name: c.name }))
                           .sort((a, b) => b.score - a.score);
  const scoredNew = normNew.map(c => ({ id: c.id, score: getScore(c), name: c.name }))
                           .sort((a, b) => b.score - a.score);

  const oldRanks: Record<string, number> = {};
  scoredOld.forEach((item, idx) => { oldRanks[item.id] = idx + 1; });

  const shifts: RankChange[] = [];
  scoredNew.forEach((item, idx) => {
    const oldR = oldRanks[item.id] || idx + 1;
    const newR = idx + 1;
    if (oldR !== newR) {
      shifts.push({
        companyId: item.id,
        companyName: item.name,
        oldRank: oldR,
        newRank: newR,
        direction: newR < oldR ? 'up' : 'down',
        difference: Math.abs(oldR - newR),
        triggerEvent: ""
      });
    }
  });

  return { shifts, oldRanks };
}

// REST GET endpoint for compiled rankings and normalized metrics
app.get("/api/companies", (req, res) => {
  const normalized = normalizeCompanies(companies);
  res.json({
    companies: normalized,
    bulletins: recentBulletins,
    changes: latestChanges
  });
});

// Server-Side Lazy Gemini AI initialization helper
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// POST endpoint to trigger refresh powered by Google Gemini (providing fully dynamic fresh news/milestones)
app.post("/api/refresh", async (req, res) => {
  const oldCompaniesState = JSON.parse(JSON.stringify(companies));
  const ai = getGeminiClient();

  // Selected weights for compiling ranks
  const wVal = req.body.weights?.valuation || 40;
  const wGrowth = req.body.weights?.growth || 30;
  const wPop = req.body.weights?.popularity || 30;

  let updatePlan: {
    updates: Array<{
      id: string;
      title: string;
      source: string;
      sentiment: 'bullish' | 'bearish' | 'neutral';
      summary: string;
      valueFluctuationPct: number; // e.g. 1.5 or -2.0 for stock/val
      popularityDelta: number; // e.g. 15 or -10
      sentimentSet: number; // range -1.0 to 1.0 representing sentiment spike
    }>;
    bulletinQuote: string;
  } | null = null;

  if (ai) {
    try {
      // Pick 3 random companies to formulate an update prompt
      const shuffle = [...companies].sort(() => 0.5 - Math.random());
      const selectedComps = shuffle.slice(0, 3);
      const targetListStr = selectedComps.map(c => `${c.name} (${c.type}, Current Val: $${c.valuation.toLocaleString()})`).join(", ");

      const prompt = `You are a space-tech investment analyst. The total list of tracked companies is:
${companies.map(c => `- ${c.name} (${c.id}): valuation ${c.valuation}`).join("\n")}

Identify exactly 2 or 3 breaking milestone events or news bulletins happening in the space industry right now, specifically targeting 2 or 3 of these active players: ${targetListStr}.
Keep updates extremely realistic (as of June 2026).
For each selected player, output:
1. A news article: including title, expert source, sentiment, and summary.
2. An appropriate financial impact (valueFluctuationPct representing an immediate market cap / private funding pricing shift, from -5% to +5%).
3. A popularity adjustor (popularityDelta, from -20 to +25 representing news & buzz volume surge).
4. An updated active sentiment score (sentimentSet, from -1.0 to +1.0).

Also, formulate a single short, catchy industry-wide bulletin quote summarizing this fresh development.
Return the output strictly matching the requested JSON schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              updates: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "The unique lower-case id of the company (e.g. 'spacex', 'rocketlab', 'ast-spacemobile', 'intuitivemachines', 'varda-space', 'stokespace', 'anduril', 'planet', 'relativity-space', 'astranis', 'sierraspace')" },
                    title: { type: Type.STRING },
                    source: { type: Type.STRING },
                    sentiment: { type: Type.STRING, enum: ["bullish", "bearish", "neutral"] },
                    summary: { type: Type.STRING },
                    valueFluctuationPct: { type: Type.NUMBER },
                    popularityDelta: { type: Type.INTEGER },
                    sentimentSet: { type: Type.NUMBER }
                  },
                  required: ["id", "title", "source", "sentiment", "summary", "valueFluctuationPct", "popularityDelta", "sentimentSet"]
                }
              },
              bulletinQuote: { type: Type.STRING, description: "A high-impact headline ticker entry summarizing what just changed" }
            },
            required: ["updates", "bulletinQuote"]
          }
        }
      });

      const text = response.text;
      if (text) {
        updatePlan = JSON.parse(text);
      }
    } catch (err) {
      console.error("Gemini news generation error, falling back to local simulation:", err);
    }
  }

  // Local fallback if AI call failed, not authenticated, or missing API key
  if (!updatePlan) {
    const fallbackOptions = [
      {
        id: "rocketlab",
        title: "Rocket Lab signs 10-satellite tactical imaging mega-constellation deal",
        source: "Bloomberg Space",
        sentiment: "bullish" as const,
        summary: "An international government ally has contracted Rocket Lab for turnkey spacecraft manufacturing and dedicated Electron launches in late 2026.",
        valueFluctuationPct: 4.8,
        popularityDelta: 20,
        sentimentSet: 0.85,
        bulletin: "Rocket Lab wins high-margin 10-satellite defense imaging deal."
      },
      {
        id: "ast-spacemobile",
        title: "AST SpaceMobile clocks 15Mbps download directly to standard handset",
        source: "Wall Street Journal",
        sentiment: "bullish" as const,
        summary: "Field technicians verified unprecedented LTE signal penetration underneath heavy foliage, accelerating multi-carrier roaming talks.",
        valueFluctuationPct: 5.2,
        popularityDelta: 25,
        sentimentSet: 0.90,
        bulletin: "AST SpaceMobile direct cell downlink tests reach 15Mbps."
      },
      {
        id: "intuitivemachines",
        title: "Intuitive Machines IM-3 completes final lunar descent engine qualification",
        source: "NASA Spaceflight",
        sentiment: "bullish" as const,
        summary: "The Lunar VR engine successfully sustained 350 seconds of variable thrust guidance, securing final flight certification gates.",
        valueFluctuationPct: 2.5,
        popularityDelta: 15,
        sentimentSet: 0.88,
        bulletin: "Intuitive Machines IM-3 secures final propulsion certification."
      },
      {
        id: "spacex",
        title: "SpaceX obtains orbital commercial cargo terminal authorization at Starbase",
        source: "Federal Communications Commission",
        sentiment: "neutral" as const,
        summary: "The approval paves the way for commercial clients to host custom deep space communications stacks directly at the launch campus.",
        valueFluctuationPct: 0.8,
        popularityDelta: 12,
        sentimentSet: 0.78,
        bulletin: "SpaceX Starbase obtains commercial deep station authorization."
      },
      {
        id: "stokespace",
        title: "Stoke Space initiates reusable second-stage ring hot-fire trials",
        source: "TechCrunch",
        sentiment: "bullish" as const,
        summary: "The vertical propulsion test matrix proved gas-generator start capabilities across five consecutive micro-burst engines.",
        valueFluctuationPct: 3.0,
        popularityDelta: 18,
        sentimentSet: 0.80,
        bulletin: "Stoke Space successfully fires reusable second-stage thruster cells."
      },
      {
        id: "vardaspace",
        title: "Varda partners with leading pharmanetwork for orbital HIV molecule crystals",
        source: "FiercePharma",
        sentiment: "bullish" as const,
        summary: "The collaboration will utilize Varda's 4th space capsule mission to evaluate high-concentration drug molecules under steady microgravity.",
        valueFluctuationPct: 3.5,
        popularityDelta: 15,
        sentimentSet: 0.85,
        bulletin: "Varda enters drug development partnership for upcoming orbital operations."
      }
    ];

    // Shuffle and pick 2 fallback updates
    const shuffledFallback = fallbackOptions.sort(() => 0.5 - Math.random());
    const chosenFallbacks = shuffledFallback.slice(0, 2);

    updatePlan = {
      updates: chosenFallbacks.map(f => ({
        id: f.id,
        title: f.title,
        source: f.source,
        sentiment: f.sentiment,
        summary: f.summary,
        valueFluctuationPct: f.valueFluctuationPct,
        popularityDelta: f.popularityDelta,
        sentimentSet: f.sentimentSet
      })),
      bulletinQuote: chosenFallbacks.map(f => f.bulletin).join(" | ")
    };
  }

  // Apply updates to the database!
  const triggersMap: Record<string, string> = {};
  updatePlan.updates.forEach((item) => {
    // Find matching company (support slight id variations from AI model)
    const company = companies.find(c => c.id === item.id || c.name.toLowerCase().replace(/[^a-z0-9]/g, "") === item.id.toLowerCase().replace(/[^a-z0-9]/g, ""));
    if (company) {
      // 1. Update valuation cleanly
      const valuationShiftValue = company.valuation * (item.valueFluctuationPct / 100);
      company.valuation = Math.max(10000000, Math.round(company.valuation + valuationShiftValue));
      company.valuationAsOf = "Refreshed Today";

      // Update sparkline with the latest valuation (divided by appropriate factor to keep charts elegant)
      const divisor = company.id === "spacex" ? 10000000000 : 100000000;
      const chartPoints = [...company.sparkline];
      chartPoints.shift();
      chartPoints.push(Math.round((company.valuation / divisor) * 10) / 10);
      company.sparkline = chartPoints;

      // 2. Adjust popularity signals
      company.metrics.newsVolume7d = Math.max(10, Math.round(company.metrics.newsVolume7d + item.popularityDelta * 2));
      company.metrics.googleTrendsScore = Math.max(10, Math.min(100, Math.round(company.metrics.googleTrendsScore + item.popularityDelta)));
      company.metrics.redditMentions7d = Math.max(10, Math.round(company.metrics.redditMentions7d + item.popularityDelta * 5));
      company.metrics.sentimentScore = Math.max(-0.95, Math.min(0.95, item.sentimentSet));

      // 3. Inject new article at the top of their feed
      const newArticle: CompanyNews = {
        id: `gen-${Math.random().toString(36).substr(2, 9)}`,
        title: item.title,
        source: item.source,
        date: "Today",
        sentiment: item.sentiment,
        summary: item.summary
      };
      company.news = [newArticle, ...company.news.slice(0, 4)]; // keep max 5 articles

      triggersMap[company.id] = item.title;
    }
  });

  // Re-calculate ranks and track changes
  const { shifts, oldRanks } = computeRankShifts(oldCompaniesState, companies, { valuation: wVal, growth: wGrowth, popularity: wPop });

  // Update previous rank on companies so the frontend can display animations and flags
  companies.forEach((c) => {
    c.previousRank = oldRanks[c.id];
  });

  // Inject trigger messages into the changes array
  latestChanges = shifts.map(s => ({
    ...s,
    triggerEvent: triggersMap[s.companyId] || "Market signal changes"
  }));

  // Update global bulletins list
  if (updatePlan.bulletinQuote) {
    recentBulletins = [updatePlan.bulletinQuote, ...recentBulletins.slice(0, 5)];
  }

  const normalized = normalizeCompanies(companies);
  res.json({
    success: true,
    companies: normalized,
    bulletins: recentBulletins,
    changes: latestChanges
  });
});

// Single Company deep insights query route using Gemini API
app.get("/api/company/:id/insights", async (req, res) => {
  const compId = req.params.id;
  const company = companies.find(c => c.id === compId);
  if (!company) {
    return res.status(404).json({ error: "Company not found" });
  }

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `You are a high-level strategic advisor specializing in the orbital economy and deep-tech investments. Analyze the following aerospace player:
Name: ${company.name}
Subsector: ${company.subsector}
Valuation: $${company.valuation.toLocaleString()} (${company.type}, ${company.valuationAsOf})
Annual Revenues Estimate: $${company.revenue.toLocaleString()} with +${company.revenueYoY * 100}% YoY growth
Headcount: ${company.headcount} employees with +${company.headcountYoY * 100}% growth
Latest Metrics: News volume: ${company.metrics.newsVolume7d} articles, Google search interest score: ${company.metrics.googleTrendsScore}/100, Reddit community score: ${company.metrics.redditMentions7d} threads, Sentiment analyzer: ${company.metrics.sentimentScore} score (-1 to 1).

Latest News headlines:
${company.news.map(n => `- ${n.title} (${n.source})`).join("\n")}

Provide a compact, executive-level structural investment brief. Limit response to 3 clear, highly scannable sections:
1. **Competitive Edge & Technological Moat**
2. **Key Growth Drivers & Future Catalysts**
3. **Core Risks & Structural Challenges**

Format with clean Markdown headers and bullet points. Keep it professional, objective, and dense with practical insights.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      const text = response.text;
      if (text) {
        return res.json({ insights: text });
      }
    } catch (err) {
      console.error("Gemini insights generation error:", err);
    }
  }

  // Local fallback report if AI key is missing or errored
  const fallbackMoats: Record<string, string> = {
    spacex: `### 1. **Competitive Edge & Technological Moat**
* **Launch Dominance:** Starship represents a paradigm shift, targeting fully reusable, heavy-lift orbital mechanics with dramatic cost-per-kg compression.
* **Vertical Integration:** In-house component engineering, propulsion chambers, thermal tiles, and solar cells minimize supply-chain dependency.
* **Capital Velocity:** Unprecedented scale of commercial, institutional, and defense contracts establishes a self-reinvesting loop.

### 2. **Key Growth Drivers & Future Catalysts**
* **Direct-To-Cell Satellite Constellation:** Starlink's expanding high-bandwidth low-latency constellation targets cellular dead-zones globally.
* **NASA Artemis Program:** SpaceX is primary Contractor for human lunar transport, lockstepped with multi-billion scientific funding buckets.

### 3. **Core Risks & Structural Challenges**
* **Regulatory Hurdles:** Starbase orbital test campaigns face consistent environmental monitoring, FAA flight certificates, and noise restrictions.
* **Operational Hazard:** Catch towers and high-velocity booster recoveries represent high-stakes operations where a single structural landing failure causes extended program delay.`,
    rocketlab: `### 1. **Competitive Edge & Technological Moat**
* **The Silver Medalist of Orbit:** Proven heritage with over 50 successful commercial launches, second only to SpaceX in launch cadence.
* **Turnkey Space Systems Bus:** Complete vertically-integrated satellite structures (Photon) enable rapid orbital deployment for enterprise.

### 2. **Key Growth Drivers & Future Catalysts**
* **Neutron Medium-Lift Launch:** Launching a reusable medium-class composite launcher targets the lucrative mega-constellation satellite transport market.
* **Archimedes Engines:** Successful hot-fire qualification will unlock dedicated commercial agreements with defense and imagery players.

### 3. **Core Risks & Structural Challenges**
* **Launch Margin Squeeze:** Small launch (Electron) operates on thin software margins compared to heavy orbital buses.
* **Transition Delays:** Slipping Archimedes or Neutron commercial timelines could allow competitors like Relativity or Firefly to capture market pacing.`
  };

  const defaultFallbackMoat = `### 1. **Competitive Edge & Technological Moat**
* **Subsector Pure-Play Moat:** High barriers of technical entry, advanced patent portfolio, high capital startup requirements, and unique orbital execution capabilities.
* **Mission Heritage:** Strong core relationship with state agencies (NASA, DoD) and international research labs.

### 2. **Key Growth Drivers & Future Catalysts**
* **Constellation Expansion:** Maturing constellation capacity is set to unlock recurring SaaS revenue streams from agricultural and logistic clients.
* **Strategic Partnerships:** Leverage global telecom and defense alliances to accelerate end-user adoption and ground-infrastructure development.

### 3. **Core Risks & Structural Challenges**
* **Capital Intensity:** Long capital payback time horizons put intense strain on working balance sheets during constellation rollout phases.
* **Debris & Spectrum Hazards:** Orbital crowding and frequency interference risk operational failures or restrictive international compliance standards.`;

  res.json({ insights: fallbackMoats[company.id] || defaultFallbackMoat });
});

// Serve compiled build assets in production, otherwise Vite middleware handles it
const distPath = path.join(process.cwd(), "dist");

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
