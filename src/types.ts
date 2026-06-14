export interface CompanyNews {
  id: string;
  title: string;
  source: string;
  date: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  summary: string;
}

export interface CompanyMetrics {
  newsVolume7d: number;
  sentimentScore: number; // -1 to +1
  googleTrendsScore: number; // 0 to 100
  wikiViews7d: number;
  redditMentions7d: number;
}

export interface FundingRound {
  round: string;
  amountUsd: number;
  leadInvestors: string[];
  date: string;
}

export interface Company {
  id: string;
  name: string;
  ticker: string | null;
  type: 'public' | 'private';
  subsector: 'Launch' | 'Satellites' | 'Defense' | 'In-Space Services' | 'Ground Systems' | 'Deep Space';
  headquarters: string;
  founded: number;
  website: string;
  blurb: string;
  valuation: number; // in USD (real-time for public, last-round estimation for private)
  valuationAsOf: string;
  isEstimate: boolean;
  revenue: number; // in USD (est. annual)
  revenueYoY: number; // e.g. 0.35 means +35%
  headcount: number;
  headcountYoY: number; // e.g. 0.12 means +12%
  fundingTotal: number | null; // private only
  fundingRounds: FundingRound[];
  metrics: CompanyMetrics;
  news: CompanyNews[];
  sparkline: number[]; // 10 historic data points for charts
  previousRank?: number; // Previous rank position before last refresh
  normalized?: {
    valuation: number;
    growth: number;
    popularity: number;
  };
}

export interface RankChange {
  companyId: string;
  companyName: string;
  oldRank: number;
  newRank: number;
  direction: 'up' | 'down' | 'neutral';
  difference: number;
  triggerEvent: string;
}

export interface RankingWeights {
  valuation: number;
  growth: number;
  popularity: number;
  momentum: number;
}
