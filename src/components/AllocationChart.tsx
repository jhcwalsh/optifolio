import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SimulationResult, PortfolioPoint } from '../types';

interface AllocationChartProps {
  result: SimulationResult | null;
}

const AllocationChart: React.FC<AllocationChartProps> = ({ result }) => {
  const frontierData = useMemo(() => {
    if (!result) return [];

    const { portfolios, minVarPortfolio, assets } = result;
    if (!minVarPortfolio) return [];

    // 1. Filter for the "rational" upper half of the frontier (return >= min var return)
    // Rational investors only care about the upper half of the parabola.
    let candidates = portfolios.filter(p => p.return >= minVarPortfolio.return);

    // 2. Sort by Volatility Ascending to move left-to-right on the X-axis
    candidates.sort((a, b) => a.volatility - b.volatility);

    // 3. Extract Efficient Frontier (strictly increasing return for increasing risk)
    // This removes sub-optimal points "inside" the cloud that might have been picked up by the grid search
    const frontier: PortfolioPoint[] = [];
    let maxReturn = -Infinity;

    for (const p of candidates) {
      if (p.return > maxReturn) {
        frontier.push(p);
        maxReturn = p.return;
      }
    }

    // 4. Format for Recharts
    return frontier.map(p => {
        const dataPoint: any = {
            volatility: p.volatility,
            return: p.return,
            // Pre-formatted strings for tooltip
            displayVol: (p.volatility * 100).toFixed(2),
            displayRet: (p.return * 100).toFixed(2),
        };
        
        // Add each asset's weight as a percentage
        p.weights.forEach((w, i) => {
            dataPoint[assets[i].ticker] = w * 100; 
        });
        
        return dataPoint;
    });

  }, [result]);

  if (!result) return null;

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg h-[450px] flex flex-col mt-8 animate-fade-in">
        <div className="mb-4">
            <h2 className="text-xl font-bold text-white">Optimal Asset Allocation</h2>
            <p className="text-slate-400 text-sm">How the portfolio composition changes as you increase risk along the efficient frontier.</p>
        </div>
        
        <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={frontierData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis 
                        dataKey="volatility" 
                        tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
                        stroke="#94a3b8"
                        tick={{ fontSize: 12 }}
                        label={{ value: 'Portfolio Risk (Volatility)', position: 'insideBottom', offset: -5, fill: '#94a3b8', fontSize: 12 }}
                        type="number"
                        domain={['dataMin', 'dataMax']}
                    />
                    <YAxis 
                         tickFormatter={(val) => `${val}%`}
                         stroke="#94a3b8"
                         domain={[0, 100]}
                         tick={{ fontSize: 12 }}
                         label={{ value: 'Allocation %', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
                    />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem' }}
                        itemStyle={{ color: '#f8fafc', fontSize: '12px' }}
                        labelStyle={{ color: '#94a3b8', marginBottom: '0.5rem' }}
                        formatter={(value: number) => [`${value.toFixed(1)}%`, '']}
                        labelFormatter={(label) => `Risk Level: ${(Number(label) * 100).toFixed(2)}%`}
                    />
                    {result.assets.map((asset) => (
                        <Area
                            key={asset.ticker}
                            type="monotone"
                            dataKey={asset.ticker}
                            stackId="1"
                            stroke={asset.color}
                            fill={asset.color}
                            fillOpacity={0.7}
                            activeDot={{ r: 4, strokeWidth: 0 }}
                        />
                    ))}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    </div>
  );
};

export default AllocationChart;