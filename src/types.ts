export interface Asset {
  ticker: string;
  name: string;
  mu: number; // Annualized Expected Return (decimal)
  sigma: number; // Annualized Volatility (decimal)
  color: string;
}

export interface SimulationResult {
  assets: Asset[];
  correlationMatrix: number[][];
  portfolios: PortfolioPoint[];
  maxSharpePortfolio: PortfolioPoint | null;
  minVarPortfolio: PortfolioPoint | null;
}

export interface PortfolioPoint {
  id: string;
  weights: number[]; // Corresponds to the order of assets
  return: number; // Portfolio Expected Return
  volatility: number; // Portfolio Volatility (Risk)
  sharpeRatio: number;
}

export interface MarketDataResponse {
  assets: {
    ticker: string;
    name: string;
    mu: number;
    sigma: number;
  }[];
  correlationMatrix: number[][];
}