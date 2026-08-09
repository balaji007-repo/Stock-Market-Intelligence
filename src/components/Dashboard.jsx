import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, Activity, FileText, Bot, Loader2 } from 'lucide-react'
import { fetchQuote, fetchProfile, fetchNews, fetchCandles } from '../services/api'
import { generateInvestmentDecision } from '../services/llm'

export default function Dashboard({ symbol = 'AAPL' }) {
  const [loading, setLoading] = useState(true)
  const [quote, setQuote] = useState(null)
  const [profile, setProfile] = useState(null)
  const [news, setNews] = useState([])
  const [chartData, setChartData] = useState([])
  
  const [aiDecision, setAiDecision] = useState(null)
  const [aiLoading, setAiLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setAiLoading(true)
      try {
        const [quoteData, profileData, newsData, candleData] = await Promise.all([
          fetchQuote(symbol),
          fetchProfile(symbol),
          fetchNews(symbol),
          fetchCandles(symbol)
        ])
        
        setQuote(quoteData)
        setProfile(profileData)
        setNews(newsData)
        setChartData(candleData)

        // Once data is loaded, kick off the LLM analysis asynchronously
        generateInvestmentDecision(symbol, quoteData, profileData, newsData)
          .then(decision => {
            setAiDecision(decision)
            setAiLoading(false)
          })

      } catch (err) {
        console.error("Failed to load dashboard data:", err)
        setLoading(false)
        setAiLoading(false)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [symbol])

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    )
  }

  // Format currency
  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0)
  // Format market cap (convert from millions to Billions/Trillions)
  const formatMarketCap = (val) => {
    if (!val) return 'N/A'
    if (val > 1000000) return `$${(val / 1000000).toFixed(2)}T`
    if (val > 1000) return `$${(val / 1000).toFixed(2)}B`
    return `$${val}M`
  }

  const isPositive = quote?.d >= 0
  // Determine if the AI decision is positive based on the text
  const isAiBullish = aiDecision?.decision?.toUpperCase().includes('BUY') || aiDecision?.decision?.toUpperCase().includes('BULLISH')
  const isAiBearish = aiDecision?.decision?.toUpperCase().includes('SELL') || aiDecision?.decision?.toUpperCase().includes('BEARISH')

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard 
          title={`${symbol} Current Price`} 
          value={formatCurrency(quote?.c)} 
          change={`${isPositive ? '+' : ''}${quote?.d?.toFixed(2)} (${quote?.dp?.toFixed(2)}%)`} 
          isPositive={isPositive} 
          icon={<DollarSign size={24} />} 
        />
        <MetricCard 
          title="Market Cap" 
          value={formatMarketCap(profile?.marketCapitalization)} 
          change={profile?.finnhubIndustry || 'N/A'} 
          isPositive={true} 
          icon={<Activity size={24} />} 
        />
        <MetricCard 
          title="Shares Outstanding" 
          value={profile?.shareOutstanding ? `${profile.shareOutstanding.toFixed(0)}M` : 'N/A'} 
          change="Common Stock" 
          isPositive={true} 
          icon={<Activity size={24} />} 
        />
        <MetricCard 
          title="Daily High / Low" 
          value={formatCurrency(quote?.h)} 
          change={`Low: ${formatCurrency(quote?.l)}`} 
          isPositive={true} 
          icon={<TrendingUp size={24} />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="xl:col-span-2 glass-panel p-6 h-[450px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold">{profile?.name || symbol} Performance</h2>
              <p className="text-muted text-sm">Last 30 Days (Daily Close)</p>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                  <XAxis dataKey="time" stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis domain={['auto', 'auto']} stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val.toFixed(0)}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#14142b', border: '1px solid #ffffff1a', borderRadius: '8px' }}
                    itemStyle={{ color: '#4DFFB5' }}
                    formatter={(value) => [formatCurrency(value), 'Price']}
                  />
                  <Line type="monotone" dataKey="price" stroke="#4DFFB5" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#4DFFB5' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted">
                No chart data available.
              </div>
            )}
          </div>
        </div>

        {/* NLP & News Section */}
        <div className="xl:col-span-1 space-y-6 flex flex-col">
          {/* Detailed NLP Decision */}
          <div className="glass-panel p-6 flex-1 relative overflow-hidden">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
              <span className="bg-primary/20 text-primary p-1.5 rounded-lg"><Bot size={18}/></span>
              Gemini AI Analysis
            </h3>
            
            {aiLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/50 backdrop-blur-sm z-10 gap-3">
                <Loader2 className="animate-spin text-primary" size={32} />
                <p className="text-sm text-primary animate-pulse font-medium">Analyzing market data & news...</p>
              </div>
            ) : null}

            <div className={`space-y-4 text-sm text-gray-300 leading-relaxed ${aiLoading ? 'opacity-20 blur-sm' : 'opacity-100 transition-all duration-500'}`}>
              <p>{aiDecision?.overview || "Analysis unavailable."}</p>
              
              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="font-semibold text-white mb-2">Key Drivers:</p>
                <ul className="list-disc pl-4 space-y-1 text-muted">
                  {aiDecision?.drivers?.map((driver, idx) => (
                    <li key={idx}>{driver}</li>
                  ))}
                  {!aiDecision?.drivers && <li>No drivers identified.</li>}
                </ul>
              </div>
              
              <p className={`font-semibold mt-4 p-3 rounded-lg border text-center ${
                isAiBullish ? 'text-accent bg-accent/10 border-accent/20' : 
                isAiBearish ? 'text-danger bg-danger/10 border-danger/20' : 
                'text-warning bg-warning/10 border-warning/20'
              }`}>
                Decision: {aiDecision?.decision || "HOLD"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Articles */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold flex items-center gap-2 mb-6">
          <FileText size={20} className="text-primary" />
          Recent Articles (Live)
        </h3>
        {news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {news.map((item) => (
              <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className="block bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-muted">{item.source} • {new Date(item.datetime * 1000).toLocaleDateString()}</span>
                  <span className="text-xs px-2 py-1 rounded-full font-medium bg-white/10 text-white group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                    Read
                  </span>
                </div>
                <h4 className="font-medium text-sm line-clamp-2 leading-snug">{item.headline}</h4>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-muted text-sm">No recent news found for {symbol}.</p>
        )}
      </div>
    </div>
  )
}

function MetricCard({ title, value, change, isPositive, icon }) {
  return (
    <div className="glass-panel p-6 flex flex-col gap-4">
      <div className="flex justify-between items-center text-muted">
        <span className="font-medium text-sm truncate pr-2">{title}</span>
        {icon}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold">{value}</span>
        <span className={`flex items-center text-sm font-medium ${title.includes('Market Cap') || title.includes('Shares') || title.includes('High') ? 'text-muted' : (isPositive ? 'text-accent' : 'text-danger')}`}>
          {title.includes('Market Cap') || title.includes('Shares') || title.includes('High') ? null : (isPositive ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />)}
          {change}
        </span>
      </div>
    </div>
  )
}

