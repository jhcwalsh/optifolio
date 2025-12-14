import { MarketDataResponse } from "../types";

// Asset Categories for Correlation Logic
type AssetCategory = 'US_EQUITY' | 'INTL_EQUITY' | 'US_BOND' | 'COMMODITY' | 'REAL_ESTATE';

interface AssetProfile {
  name: string;
  mu: number;
  sigma: number;
  category: AssetCategory;
}

// "Yahoo Finance" Historical Data Snapshot (Approximate 10-year figures)
const ASSET_DB: Record<string, AssetProfile> = {
  // US Equities
  'SPY': { name: 'SPDR S&P 500 ETF', mu: 0.105, sigma: 0.148, category: 'US_EQUITY' },
  'IVV': { name: 'iShares Core S&P 500', mu: 0.105, sigma: 0.148, category: 'US_EQUITY' },
  'VOO': { name: 'Vanguard S&P 500', mu: 0.105, sigma: 0.148, category: 'US_EQUITY' },
  'VTI': { name: 'Vanguard Total Stock', mu: 0.102, sigma: 0.151, category: 'US_EQUITY' },
  'QQQ': { name: 'Invesco QQQ Trust', mu: 0.145, sigma: 0.195, category: 'US_EQUITY' },
  'IWM': { name: 'iShares Russell 2000', mu: 0.085, sigma: 0.215, category: 'US_EQUITY' },
  'DIA': { name: 'SPDR Dow Jones', mu: 0.095, sigma: 0.135, category: 'US_EQUITY' },
  
  // International Equities
  'EFA': { name: 'iShares EAFE', mu: 0.065, sigma: 0.165, category: 'INTL_EQUITY' },
  'VEA': { name: 'Vanguard FTSE Dev', mu: 0.066, sigma: 0.165, category: 'INTL_EQUITY' },
  'EEM': { name: 'iShares Emerging', mu: 0.075, sigma: 0.205, category: 'INTL_EQUITY' },
  'VWO': { name: 'Vanguard Emerging', mu: 0.075, sigma: 0.205, category: 'INTL_EQUITY' },

  // Bonds
  'AGG': { name: 'iShares Core US Bond', mu: 0.035, sigma: 0.055, category: 'US_BOND' },
  'BND': { name: 'Vanguard Total Bond', mu: 0.035, sigma: 0.056, category: 'US_BOND' },
  'TLT': { name: 'iShares 20+ Yr Treasury', mu: 0.030, sigma: 0.145, category: 'US_BOND' },
  'IEF': { name: 'iShares 7-10 Yr Treasury', mu: 0.032, sigma: 0.075, category: 'US_BOND' },
  'SHY': { name: 'iShares 1-3 Yr Treasury', mu: 0.025, sigma: 0.025, category: 'US_BOND' },
  'LQD': { name: 'iShares Inv Grade Corp', mu: 0.045, sigma: 0.085, category: 'US_BOND' },
  'HYG': { name: 'iShares High Yield Corp', mu: 0.055, sigma: 0.105, category: 'US_BOND' },

  // Commodities
  'GLD': { name: 'SPDR Gold Shares', mu: 0.065, sigma: 0.155, category: 'COMMODITY' },
  'IAU': { name: 'iShares Gold Trust', mu: 0.065, sigma: 0.155, category: 'COMMODITY' },
  'SLV': { name: 'iShares Silver Trust', mu: 0.070, sigma: 0.285, category: 'COMMODITY' },
  'USO': { name: 'United States Oil', mu: 0.040, sigma: 0.350, category: 'COMMODITY' },

  // Real Estate
  'VNQ': { name: 'Vanguard Real Estate', mu: 0.085, sigma: 0.195, category: 'REAL_ESTATE' },
  'IYR': { name: 'iShares U.S. Real Estate', mu: 0.085, sigma: 0.198, category: 'REAL_ESTATE' },
};

// Simplified Correlation Matrix between Asset Classes
const CLASS_CORRELATIONS: Record<AssetCategory, Record<AssetCategory, number>> = {
  'US_EQUITY':   { 'US_EQUITY': 1.0, 'INTL_EQUITY': 0.85, 'US_BOND': -0.10, 'COMMODITY': 0.20, 'REAL_ESTATE': 0.70 },
  'INTL_EQUITY': { 'US_EQUITY': 0.85, 'INTL_EQUITY': 1.0, 'US_BOND': -0.05, 'COMMODITY': 0.30, 'REAL_ESTATE': 0.60 },
  'US_BOND':     { 'US_EQUITY': -0.10, 'INTL_EQUITY': -0.05, 'US_BOND': 1.0, 'COMMODITY': 0.05, 'REAL_ESTATE': 0.20 },
  'COMMODITY':   { 'US_EQUITY': 0.20, 'INTL_EQUITY': 0.30, 'US_BOND': 0.05, 'COMMODITY': 1.0, 'REAL_ESTATE': 0.25 },
  'REAL_ESTATE': { 'US_EQUITY': 0.70, 'INTL_EQUITY': 0.60, 'US_BOND': 0.20, 'COMMODITY': 0.25, 'REAL_ESTATE': 1.0 },
};

const getCorrelation = (cat1: AssetCategory, cat2: AssetCategory): number => {
  return CLASS_CORRELATIONS[cat1][cat2];
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchAssetData = async (tickers: string[]): Promise<MarketDataResponse> => {
  // Simulate network delay to feel like "downloading"
  await sleep(600);

  if (tickers.length === 0) {
    throw new Error("No tickers provided");
  }

  const assets = tickers.map(t => {
    const ticker = t.toUpperCase();
    const profile = ASSET_DB[ticker];
    
    if (!profile) {
      // Fallback for unknown tickers
      return {
        ticker: ticker,
        name: `${ticker} (Unknown)`,
        mu: 0.07, // Default conservative equity return
        sigma: 0.15, // Default volatility
        category: 'US_EQUITY' as AssetCategory // Default to equity behavior
      };
    }

    return {
      ticker,
      ...profile
    };
  });

  // Build Correlation Matrix
  const correlationMatrix: number[][] = [];
  
  for (let i = 0; i < assets.length; i++) {
    const row: number[] = [];
    for (let j = 0; j < assets.length; j++) {
      if (i === j) {
        row.push(1.0);
      } else {
        const cat1 = (assets[i] as any).category || 'US_EQUITY';
        const cat2 = (assets[j] as any).category || 'US_EQUITY';
        row.push(getCorrelation(cat1, cat2));
      }
    }
    correlationMatrix.push(row);
  }

  // Sanitize assets object to match response type (remove internal 'category')
  const cleanAssets = assets.map(({ ticker, name, mu, sigma }) => ({
    ticker, name, mu, sigma
  }));

  return {
    assets: cleanAssets,
    correlationMatrix
  };
};

export const getSupportedTickers = () => Object.keys(ASSET_DB);