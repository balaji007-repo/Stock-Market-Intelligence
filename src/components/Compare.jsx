import React, { useState } from 'react'
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts'

const comparisonData = [
  { metric: 'Market Cap', AAPL: 2340, MSFT: 2150 }, // in Billions
  { metric: 'P/E Ratio', AAPL: 28.5, MSFT: 32.1 },
  { metric: 'Div Yield (%)', AAPL: 0.65, MSFT: 0.95 },
  { metric: 'YTD Return (%)', AAPL: 15.2, MSFT: 12.8 },
]

export default function Compare() {
  const [stockA, setStockA] = useState('AAPL')
  const [stockB, setStockB] = useState('MSFT')

  return (
    <div className="space-y-6">
      {/* Selection Header */}
      <div className="flex items-center gap-4">
        <select value={stockA} onChange={(e) => setStockA(e.target.value)} className="glass-panel px-4 py-2 bg-transparent text-white focus:outline-none">
          <option value="AAPL" className="bg-surface">Apple (AAPL)</option>
          <option value="TSLA" className="bg-surface">Tesla (TSLA)</option>
          <option value="GOOGL" className="bg-surface">Alphabet (GOOGL)</option>
        </select>
        <span className="text-muted font-bold px-2">VS</span>
        <select value={stockB} onChange={(e) => setStockB(e.target.value)} className="glass-panel px-4 py-2 bg-transparent text-white focus:outline-none">
          <option value="MSFT" className="bg-surface">Microsoft (MSFT)</option>
          <option value="AMZN" className="bg-surface">Amazon (AMZN)</option>
          <option value="NVDA" className="bg-surface">Nvidia (NVDA)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* NLP Summary Card */}
        <div className="glass-panel p-6 flex flex-col gap-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <span className="bg-primary/20 text-primary p-1.5 rounded-lg">AI</span>
            NLP Sentiment Analysis
          </h3>
          <div className="bg-white/5 p-4 rounded-lg border border-white/10 text-sm leading-relaxed text-gray-300">
            <p className="mb-4">
              <strong>Summary:</strong> Based on recent news and technical indicators, <span className="text-primary font-bold">{stockA}</span> exhibits strong bullish momentum driven by upcoming hardware announcements and robust services growth. <span className="text-accent font-bold">{stockB}</span> shows steady, moderate growth heavily anchored by enterprise cloud adoption.
            </p>
            <p>
              <strong>Recommendation:</strong> Consider overweighting <strong>{stockA}</strong> for short-to-medium term capital appreciation, while <strong>{stockB}</strong> remains a strong defensive hold with better dividend yields. 
            </p>
          </div>
          
          <div className="flex gap-4 mt-2">
            <div className="flex-1 bg-white/5 p-3 rounded-lg border border-white/10 flex items-center gap-3">
              <CheckCircle2 className="text-accent" size={24} />
              <div>
                <p className="text-xs text-muted">Winner (Growth)</p>
                <p className="font-bold">{stockA}</p>
              </div>
            </div>
            <div className="flex-1 bg-white/5 p-3 rounded-lg border border-white/10 flex items-center gap-3">
              <AlertTriangle className="text-warning" size={24} color="#FFB84D" />
              <div>
                <p className="text-xs text-muted">Better Value</p>
                <p className="font-bold">{stockB}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Chart */}
        <div className="glass-panel p-6">
          <h3 className="text-xl font-bold mb-6">Fundamental Comparison</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                <XAxis dataKey="metric" stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: '#ffffff0a'}}
                  contentStyle={{ backgroundColor: '#14142b', border: '1px solid #ffffff1a', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="AAPL" fill="#6C63FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="MSFT" fill="#4DFFB5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
