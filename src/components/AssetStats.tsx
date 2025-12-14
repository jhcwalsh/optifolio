import React from 'react';
import { SimulationResult } from '../types';

interface AssetStatsProps {
  result: SimulationResult | null;
}

const AssetStats: React.FC<AssetStatsProps> = ({ result }) => {
  if (!result) return null;

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg mt-6">
      <h3 className="text-lg font-bold text-white mb-4">Underlying Asset Data (Annualized)</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
            <tr>
              <th className="px-4 py-3 rounded-l-lg">Asset</th>
              <th className="px-4 py-3">Exp. Return</th>
              <th className="px-4 py-3">Volatility</th>
              <th className="px-4 py-3 rounded-r-lg">Risk Contribution</th>
            </tr>
          </thead>
          <tbody>
            {result.assets.map((asset) => (
              <tr key={asset.ticker} className="border-b border-slate-700/50 last:border-0 hover:bg-slate-700/30 transition-colors">
                <td className="px-4 py-3 font-medium text-white flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: asset.color }}></span>
                  {asset.ticker}
                </td>
                <td className="px-4 py-3 text-emerald-400">{(asset.mu * 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-rose-400">{(asset.sigma * 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-slate-300">
                  {/* Simplistic visual indicator of risk magnitude */}
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-1 h-3 rounded-sm ${i < (asset.sigma * 20) ? 'bg-rose-500' : 'bg-slate-700'}`}
                      />
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4">
        <h4 className="text-xs font-semibold text-slate-400 uppercase mb-2">Correlation Matrix</h4>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${result.assets.length + 1}, minmax(0, 1fr))` }}>
           <div className="p-2"></div>
           {result.assets.map(a => <div key={a.ticker} className="p-2 text-xs font-bold text-center text-slate-300">{a.ticker}</div>)}
           
           {result.correlationMatrix.map((row, i) => (
             <React.Fragment key={i}>
                <div className="p-2 text-xs font-bold text-slate-300 flex items-center justify-end">{result.assets[i].ticker}</div>
                {row.map((val, j) => (
                  <div 
                    key={`${i}-${j}`} 
                    className="p-2 text-xs text-center border border-slate-700/30"
                    style={{ 
                      backgroundColor: i === j ? '#1e293b' : `rgba(99, 102, 241, ${Math.abs(val) * 0.3})`,
                      color: i === j ? '#94a3b8' : val > 0.5 ? '#818cf8' : '#e2e8f0'
                    }}
                  >
                    {val.toFixed(2)}
                  </div>
                ))}
             </React.Fragment>
           ))}
        </div>
      </div>
    </div>
  );
};

export default AssetStats;