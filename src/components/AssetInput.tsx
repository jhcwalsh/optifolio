import React, { useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import { getSupportedTickers } from '../services/marketData';

interface AssetInputProps {
  tickers: string[];
  setTickers: (tickers: string[]) => void;
  onAnalyze: () => void;
  loading: boolean;
}

const AssetInput: React.FC<AssetInputProps> = ({ tickers, setTickers, onAnalyze, loading }) => {
  const [currentInput, setCurrentInput] = useState('');
  
  // Get a few popular tickers for the hint
  const popularTickers = ['SPY', 'QQQ', 'TLT', 'AGG', 'GLD', 'VNQ'];

  const handleAdd = () => {
    if (currentInput && tickers.length < 3 && !tickers.includes(currentInput.toUpperCase())) {
      setTickers([...tickers, currentInput.toUpperCase()]);
      setCurrentInput('');
    }
  };

  const handleRemove = (ticker: string) => {
    setTickers(tickers.filter(t => t !== ticker));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Search className="w-5 h-5 text-blue-400" />
        Select Assets
      </h2>
      <p className="text-slate-400 text-sm mb-4">
        Enter up to 3 ETF tickers to analyze. 
      </p>

      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter Ticker (e.g. VTI)"
          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
          disabled={tickers.length >= 3 || loading}
        />
        <button
          onClick={handleAdd}
          disabled={!currentInput || tickers.length >= 3 || loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="mb-4 text-xs text-slate-500">
        <span className="font-semibold text-slate-400">Supported:</span> {popularTickers.join(', ')} and more...
      </div>

      <div className="flex flex-wrap gap-2 mb-6 min-h-[40px]">
        {tickers.map((t) => (
          <div key={t} className="bg-slate-700 text-slate-100 px-3 py-1.5 rounded-full flex items-center gap-2 text-sm border border-slate-600">
            <span className="font-semibold">{t}</span>
            <button
              onClick={() => handleRemove(t)}
              className="text-slate-400 hover:text-red-400 transition-colors"
              disabled={loading}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {tickers.length === 0 && (
          <span className="text-slate-500 text-sm italic py-1.5">No assets selected</span>
        )}
      </div>

      <button
        onClick={onAnalyze}
        disabled={tickers.length === 0 || loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-bold shadow-lg shadow-emerald-900/20 transition-all flex justify-center items-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Calculating...
          </>
        ) : (
          'Generate Efficient Frontier'
        )}
      </button>
    </div>
  );
};

export default AssetInput;