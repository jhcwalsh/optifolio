import React from 'react';
import { PortfolioPoint, Asset, SimulationResult } from '../types';
import { PieChart, TrendingUp, ShieldCheck, Activity } from 'lucide-react';

interface PortfolioDetailsProps {
  point: PortfolioPoint | null;
  result: SimulationResult | null;
}

const PortfolioDetails: React.FC<PortfolioDetailsProps> = ({ point, result }) => {
  if (!point || !result) return null;

  const { assets } = result;

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg animate-fade-in mt-6 md:mt-0">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <PieChart className="w-5 h-5 text-purple-400" />
          Portfolio Composition
        </h2>
        <div className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-300">
           Sharpe: <span className="text-white font-mono">{point.sharpeRatio.toFixed(2)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
           <div className="flex items-center gap-2 mb-1 text-slate-400 text-xs uppercase tracking-wider">
             <TrendingUp className="w-3 h-3" /> Expected Return
           </div>
           <div className="text-2xl font-bold text-emerald-400">
             {(point.return * 100).toFixed(2)}%
           </div>
        </div>
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
           <div className="flex items-center gap-2 mb-1 text-slate-400 text-xs uppercase tracking-wider">
             <Activity className="w-3 h-3" /> Risk (Vol)
           </div>
           <div className="text-2xl font-bold text-rose-400">
             {(point.volatility * 100).toFixed(2)}%
           </div>
        </div>
      </div>

      <div className="space-y-4">
        {assets.map((asset, index) => {
          const weight = point.weights[index];
          const percent = (weight * 100).toFixed(1);
          const isZero = weight < 0.01;

          return (
            <div key={asset.ticker} className={`relative ${isZero ? 'opacity-50' : ''}`}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-white">{asset.name} <span className="text-slate-500 text-xs">({asset.ticker})</span></span>
                <span className="font-mono text-white">{percent}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ 
                    width: `${percent}%`,
                    backgroundColor: asset.color
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 p-3 bg-blue-900/20 border border-blue-500/20 rounded text-sm text-blue-200 flex gap-2">
         <ShieldCheck className="w-5 h-5 shrink-0" />
         <p>
           This portfolio assumes historical correlations hold true. 
           {point.sharpeRatio > 1 ? " The Sharpe ratio indicates a potentially efficient risk-adjusted return." : ""}
         </p>
      </div>
    </div>
  );
};

export default PortfolioDetails;