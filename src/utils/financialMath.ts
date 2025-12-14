import { Asset, PortfolioPoint, SimulationResult } from "../types";

// Helper to calculate portfolio return
const calculatePortfolioReturn = (weights: number[], assets: Asset[]): number => {
  return weights.reduce((acc, w, i) => acc + w * assets[i].mu, 0);
};

// Helper to calculate portfolio volatility (standard deviation)
const calculatePortfolioVolatility = (weights: number[], assets: Asset[], correlationMatrix: number[][]): number => {
  let variance = 0;
  for (let i = 0; i < weights.length; i++) {
    for (let j = 0; j < weights.length; j++) {
      // Covariance_ij = sigma_i * sigma_j * correlation_ij
      const cov = assets[i].sigma * assets[j].sigma * correlationMatrix[i][j];
      variance += weights[i] * weights[j] * cov;
    }
  }
  return Math.sqrt(variance);
};

export const performOptimization = (
  assets: Asset[],
  correlationMatrix: number[][]
): SimulationResult => {
  const portfolios: PortfolioPoint[] = [];
  const riskFreeRate = 0.04; // Assume 4% risk-free rate for Sharpe Ratio
  const step = 0.02; // Granularity of simulation

  let maxSharpe = -Infinity;
  let minVar = Infinity;
  let maxSharpePortfolio: PortfolioPoint | null = null;
  let minVarPortfolio: PortfolioPoint | null = null;

  const numAssets = assets.length;

  if (numAssets === 1) {
    // Trivial case
    const p: PortfolioPoint = {
      id: "1",
      weights: [1],
      return: assets[0].mu,
      volatility: assets[0].sigma,
      sharpeRatio: (assets[0].mu - riskFreeRate) / assets[0].sigma
    };
    return {
      assets,
      correlationMatrix,
      portfolios: [p],
      maxSharpePortfolio: p,
      minVarPortfolio: p
    };
  }

  // Monte Carlo / Grid Search hybrid depending on dimensions
  // For 2 or 3 assets, we can be deterministic and cover the space well.
  
  if (numAssets === 2) {
    for (let w1 = 0; w1 <= 1.0001; w1 += step) {
      const w2 = 1 - w1;
      const weights = [w1, w2];
      const ret = calculatePortfolioReturn(weights, assets);
      const vol = calculatePortfolioVolatility(weights, assets, correlationMatrix);
      const sharpe = (ret - riskFreeRate) / vol;

      const p: PortfolioPoint = {
        id: `${w1.toFixed(2)}-${w2.toFixed(2)}`,
        weights,
        return: ret,
        volatility: vol,
        sharpeRatio: sharpe
      };

      portfolios.push(p);

      if (sharpe > maxSharpe) {
        maxSharpe = sharpe;
        maxSharpePortfolio = p;
      }
      if (vol < minVar) {
        minVar = vol;
        minVarPortfolio = p;
      }
    }
  } else if (numAssets === 3) {
     for (let w1 = 0; w1 <= 1.0001; w1 += step) {
      for (let w2 = 0; w2 <= 1.0001 - w1; w2 += step) {
        const w3 = 1 - w1 - w2;
        // Ensure w3 is not effectively negative due to float precision
        if (w3 < -0.0001) continue; 
        
        const weights = [w1, w2, Math.max(0, w3)];
        const ret = calculatePortfolioReturn(weights, assets);
        const vol = calculatePortfolioVolatility(weights, assets, correlationMatrix);
        const sharpe = (ret - riskFreeRate) / vol;

        const p: PortfolioPoint = {
          id: `${weights[0].toFixed(2)}-${weights[1].toFixed(2)}-${weights[2].toFixed(2)}`,
          weights,
          return: ret,
          volatility: vol,
          sharpeRatio: sharpe
        };

        portfolios.push(p);

        if (sharpe > maxSharpe) {
          maxSharpe = sharpe;
          maxSharpePortfolio = p;
        }
        if (vol < minVar) {
          minVar = vol;
          minVarPortfolio = p;
        }
      }
    }
  }

  return {
    assets,
    correlationMatrix,
    portfolios,
    maxSharpePortfolio,
    minVarPortfolio
  };
};