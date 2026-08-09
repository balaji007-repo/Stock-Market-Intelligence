import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { ArrowRightLeft, Loader2 } from 'lucide-react'
import { fetchProfile, fetchQuote } from '../services/api'

export default function Compare() {
  const [stockA, setStockA] = useState('AAPL')
  const [stockB, setStockB] = useState('MSFT')
  
  const [inputA, setInputA] = useState('AAPL')
  const [inputB, setInputB] = useState('MSFT')

  const [loading, setLoading] = useState(true)
  const [dataA, setDataA] = useState(null)
  const [dataB, setDataB] = useState(null)

  useEffect(() => {
    const loadComparison = async () => {
      setLoading(true)
      try {
        const [profA, quoteA, profB, quoteB] = await Promise.all([
          fetchProfile(stockA),
          fetchQuote(stockA),
          fetchProfile(stockB),
          fetchQuote(stockB)
        ])
        
        setDataA({ profile: profA, quote: quoteA })
        setDataB({ profile: profB, quote: quoteB })
      } catch (err) {
        console.error("Failed to load compare data:", err)
      } finally {
        setLoading(false)
      }
    }

    if (stockA && stockB) {
      loadComparison()
    }
  }, [stockA, stockB])

  const handleCompare = () => {
    if (inputA.trim() && inputB.trim()) {
      setStockA(inputA.trim().toUpperCase())
      setStockB(inputB.trim().toUpperCase())
    }
  }

  // Market cap is usually in millions, we format to Billions for the chart
  const formatForChart = (val) => val ? parseFloat((val / 1000).toFixed(2)) : 0

  const chartData = [
    {
      metric: 'Market Cap (B)',
      [stockA]: formatForChart(dataA?.profile?.marketCapitalization),
      [stockB]: formatForChart(dataB?.profile?.marketCapitalization),
    },
    {
      metric: 'Price ($)',
      [stockA]: dataA?.quote?.c || 0,
      [stockB]: dataB?.quote?.c || 0,
    },
    {
      metric: 'Shares Out (M)',
      [stockA]: dataA?.profile?.shareOutstanding || 0,
      [stockB]: dataB?.profile?.shareOutstanding || 0,
    }
  ]

  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0)

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Controls */}
      <div className="glass-panel p-6 flex flex-col md:flex-row items-center justify-center gap-4">
        <input 
          type="text" 
          value={inputA}
          onChange={(e) => setInputA(e.target.value)}
          placeholder="First Stock (e.g., AAPL)"
          className="bg-background border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary text-center w-48 font-bold uppercase"
        />
        <div className="bg-white/5 p-3 rounded-full text-muted border border-white/10">
          <ArrowRightLeft size={20} />
        </div>
        <input 
          type="text" 
          value={inputB}
          onChange={(e) => setInputB(e.target.value)}
          placeholder="Second Stock (e.g., MSFT)"
          className="bg-background border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-accent text-center w-48 font-bold uppercase"
        />
        <button 
          onClick={handleCompare}
          className="bg-primary hover:bg-primary/80 text-white px-8 py-3 rounded-lg font-medium transition-colors ml-4"
        >
          Compare
        </button>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Comparison Chart */}
          <div className="glass-panel p-6 h-[400px]">
            <h3 className="text-lg font-bold mb-6">Fundamental Comparison</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                <XAxis dataKey="metric" stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#14142b', border: '1px solid #ffffff1a', borderRadius: '8px' }}
                  cursor={{ fill: '#ffffff0a' }}
                />
                <Legend />
                <Bar dataKey={stockA} fill="#6C63FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey={stockB} fill="#4DFFB5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Stats */}
          <div className="glass-panel p-6">
            <h3 className="text-lg font-bold mb-6">Head-to-Head Statistics</h3>
            <div className="space-y-4">
              <ComparisonRow label="Company Name" valA={dataA?.profile?.name || 'N/A'} valB={dataB?.profile?.name || 'N/A'} />
              <ComparisonRow label="Industry" valA={dataA?.profile?.finnhubIndustry || 'N/A'} valB={dataB?.profile?.finnhubIndustry || 'N/A'} />
              <ComparisonRow label="Current Price" valA={formatCurrency(dataA?.quote?.c)} valB={formatCurrency(dataB?.quote?.c)} />
              <ComparisonRow label="Daily Change" 
                valA={`${dataA?.quote?.d >= 0 ? '+' : ''}${dataA?.quote?.d?.toFixed(2) || 0} (${dataA?.quote?.dp?.toFixed(2) || 0}%)`} 
                valB={`${dataB?.quote?.d >= 0 ? '+' : ''}${dataB?.quote?.d?.toFixed(2) || 0} (${dataB?.quote?.dp?.toFixed(2) || 0}%)`} 
              />
              <ComparisonRow label="IPO Date" valA={dataA?.profile?.ipo || 'N/A'} valB={dataB?.profile?.ipo || 'N/A'} />
              <ComparisonRow label="Exchange" valA={dataA?.profile?.exchange || 'N/A'} valB={dataB?.profile?.exchange || 'N/A'} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ComparisonRow({ label, valA, valB }) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
      <div className="w-1/3 font-semibold text-primary truncate pr-2">{valA}</div>
      <div className="w-1/3 text-center text-muted text-sm shrink-0">{label}</div>
      <div className="w-1/3 font-semibold text-accent text-right truncate pl-2">{valB}</div>
    </div>
  )
}
