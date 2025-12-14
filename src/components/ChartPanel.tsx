import React from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, Cell, ReferenceDot } from 'recharts';
import { PortfolioPoint, Asset, SimulationResult } from '../types';

interface ChartPanelProps {
  result: SimulationResult | null;
  selectedPoint: PortfolioPoint | null;
  onSelectPoint: (p: PortfolioPoint) => void;
}

const CustomTooltip = ({ active, payload, label, assets }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as PortfolioPoint;
    return (
      <div className="bg-slate-900 border border-slate-700 p-4 rounded-lg shadow-xl text-xs">
        <p className="font-bold text-white mb-2 text-sm">Portfolio Stats</p>
        <p className="text-emerald-400">Return: {(data.return * 100).toFixed(2)}%</p>
        <p className="text-rose-400">Risk (Vol): {(data.volatility * 100).toFixed(2)}%</p>
        <p className="text-blue-400">Sharpe: {data.sharpeRatio.toFixed(2)}</p>
        <div className="mt-3 pt-2 border-t border-slate-700">
          <p className="font-semibold text-slate-300 mb-1">Allocation:</p>
          {assets.map((asset: Asset, i: number) => (
             <div key={asset.ticker} className="flex justify-between gap-4">
               <span style={{ color: asset.color }}>{asset.ticker}</span>
               <span className="text-slate-200">{(data.weights[i] * 100).toFixed(0)}%</span>
             </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const ChartPanel: React.FC<ChartPanelProps> = ({ result, selectedPoint, onSelectPoint }) => {
  if (!result) {
    return (
      <div className="bg-slate-800 rounded-xl border border-slate-700 h-96 flex flex-col items-center justify-center text-slate-500">
        <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
           <svg className="w-8 h-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
           </svg>
        </div>
        <p>Enter assets and click analyze to visualize the frontier.</p>
      </div>
    );
  }

  const { portfolios, minVarPortfolio, maxSharpePortfolio, assets } = result;

  // Calculate domain bounds with some padding
  const minVol = Math.min(...portfolios.map(p => p.volatility)) * 0.9;
  const maxVol = Math.max(...portfolios.map(p => p.volatility)) * 1.1;
  const minRet = Math.min(...portfolios.map(p => p.return)) * 0.9;
  const maxRet = Math.max(...portfolios.map(p => p.return)) * 1.1;

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg h-[600px] flex flex-col">
       <div className="flex justify-between items-center mb-4">
         <h2 className="text-xl font-bold text-white">Efficient Frontier</h2>
         <div className="flex gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-slate-300">Max Sharpe</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-slate-300">Min Variance</span>
            </div>
             <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full border-2 border-white bg-transparent"></div>
              <span className="text-slate-300">Selected</span>
            </div>
         </div>
       </div>

       <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
            <XAxis 
              type="number" 
              dataKey="volatility" 
              name="Volatility" 
              domain={[minVol, maxVol]} 
              tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
              stroke="#94a3b8"
              tick={{fill: '#94a3b8', fontSize: 12}}
              label={{ value: 'Annualized Risk (Volatility)', position: 'insideBottom', offset: -10, fill: '#94a3b8', fontSize: 12 }}
            />
            <YAxis 
              type="number" 
              dataKey="return" 
              name="Return" 
              domain={[minRet, maxRet]} 
              tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
              stroke="#94a3b8"
              tick={{fill: '#94a3b8', fontSize: 12}}
              label={{ value: 'Annualized Return', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip assets={assets} />} cursor={{ strokeDasharray: '3 3' }} />
            
            {/* The Main Cloud */}
            <Scatter 
              name="Portfolios" 
              data={portfolios} 
              fill="#6366f1" 
              fillOpacity={0.4} 
              shape="circle"
              onClick={(data) => onSelectPoint(data.payload)}
            >
               {portfolios.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.id === selectedPoint?.id ? '#ffffff' : '#6366f1'} />
              ))}
            </Scatter>

            {/* Highlight Max Sharpe */}
            {maxSharpePortfolio && (
              <ReferenceDot 
                x={maxSharpePortfolio.volatility} 
                y={maxSharpePortfolio.return} 
                r={6} 
                fill="#10b981" 
                stroke="#fff" 
                strokeWidth={2} 
                ifOverflow="extendDomain"
              />
            )}

            {/* Highlight Min Var */}
            {minVarPortfolio && (
               <ReferenceDot 
                x={minVarPortfolio.volatility} 
                y={minVarPortfolio.return} 
                r={6} 
                fill="#3b82f6" 
                stroke="#fff" 
                strokeWidth={2}
                ifOverflow="extendDomain"
              />
            )}
            
            {/* Highlight Selected if not one of the above */}
             {selectedPoint && selectedPoint !== maxSharpePortfolio && selectedPoint !== minVarPortfolio && (
               <ReferenceDot 
                x={selectedPoint.volatility} 
                y={selectedPoint.return} 
                r={6} 
                fill="transparent" 
                stroke="#fff" 
                strokeWidth={2}
                ifOverflow="extendDomain"
              />
            )}

          </ScatterChart>
        </ResponsiveContainer>
       </div>
    </div>
  );
};

export default ChartPanel;