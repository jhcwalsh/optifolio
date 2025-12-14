import React, { useState } from 'react';
import AssetInput from './components/AssetInput';
import ChartPanel from './components/ChartPanel';
import PortfolioDetails from './components/PortfolioDetails';
import AssetStats from './components/AssetStats';
import AllocationChart from './components/AllocationChart';
import { fetchAssetData } from './services/marketData';
import { performOptimization } from './utils/financialMath';
import { SimulationResult, PortfolioPoint } from './types';
import { LayoutGrid, AlertTriangle } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f43f5e']; // Blue, Emerald, Rose

function App() {
  const [tickers, setTickers] = useState<string[]>(['SPY', 'TLT', 'GLD']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<PortfolioPoint | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch data from Local Data Service
      const data = await fetchAssetData(tickers);

      // 2. Augment assets with colors for UI
      const assetsWithColors = data.assets.map((a, i) => ({
        ...a,
        color: COLORS[i % COLORS.length]
      }));

      // 3. Perform MVO math on client
      const simResult = performOptimization(assetsWithColors, data.correlationMatrix);
      
      setResult(simResult);
      // Default select Max Sharpe
      if (simResult.maxSharpePortfolio) {
        setSelectedPoint(simResult.maxSharpePortfolio);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg">
              <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              OptiFolio
            </h1>
          </div>
          <div className="text-xs text-slate-500 font-mono">
            Based on historical market data
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-500/50 p-4 rounded-lg flex items-center gap-3 text-red-200 animate-fade-in">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs & Details */}
          <div className="lg:col-span-4 space-y-6">
            <AssetInput 
              tickers={tickers} 
              setTickers={setTickers} 
              onAnalyze={handleAnalyze} 
              loading={loading}
            />
            
            <PortfolioDetails 
              point={selectedPoint} 
              result={result} 
            />

            <AssetStats result={result} />
          </div>

          {/* Right Column: Chart */}
          <div className="lg:col-span-8">
            <ChartPanel 
              result={result} 
              selectedPoint={selectedPoint} 
              onSelectPoint={setSelectedPoint} 
            />
            
            <AllocationChart result={result} />
            
            <div className="mt-6 text-slate-500 text-xs leading-relaxed max-w-2xl">
              <p className="mb-2">
                <strong>Disclaimer:</strong> The data used in this application is based on historical averages (approx. 2014-2024) for the selected ETFs. 
                Correlations are estimated based on asset class relationships.
              </p>
              <p>
                Past performance is not indicative of future results. This tool is for educational purposes only 
                and does not constitute financial advice. The risk-free rate is assumed to be 4% for Sharpe Ratio calculations.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;