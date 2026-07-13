import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, Activity, FileText, Bot } from 'lucide-react'

// Mock Data for the chart
const data = [
  { time: '09:30', price: 145.20 },
  { time: '10:30', price: 146.50 },
  { time: '11:30', price: 146.10 },
  { time: '12:30', price: 147.80 },
  { time: '13:30', price: 147.20 },
  { time: '14:30', price: 148.90 },
  { time: '15:30', price: 149.50 },
]

const mockNews = [
  { id: 1, source: 'Financial Times', title: 'Strong Earnings Report Expected Next Quarter', sentiment: 'Positive', date: '2 hours ago' },
  { id: 2, source: 'Reuters', title: 'Supply Chain Constraints Showing Signs of Easing', sentiment: 'Neutral', date: '4 hours ago' },
  { id: 3, source: 'Bloomberg', title: 'New Product Line Receives Mixed Initial Reviews', sentiment: 'Negative', date: '1 day ago' },
]

export default function Dashboard({ symbol = 'AAPL' }) {
  return (
    <div className="space-y-6">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard title={`${symbol} Current Price`} value="$149.50" change="+2.96%" isPositive={true} icon={<DollarSign size={24} />} />
        <MetricCard title="Market Cap" value="$2.34T" change="+1.2%" isPositive={true} icon={<Activity size={24} />} />
        <MetricCard title="Volume" value="54.2M" change="-5.4%" isPositive={false} icon={<Activity size={24} />} />
        <MetricCard title="Overall Sentiment" value="Bullish" change="78% Pos" isPositive={true} icon={<TrendingUp size={24} />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="xl:col-span-2 glass-panel p-6 h-[450px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold">{symbol} Performance</h2>
              <p className="text-muted text-sm">Today's Trading Activity</p>
            </div>
            <div className="flex gap-2 text-sm">
              {['1D', '1W', '1M', '3M', '1Y', 'ALL'].map(range => (
                <button key={range} className={`px-3 py-1 rounded-md transition-colors ${range === '1D' ? 'bg-primary text-white' : 'hover:bg-white/10 text-muted'}`}>
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                <XAxis dataKey="time" stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#14142b', border: '1px solid #ffffff1a', borderRadius: '8px' }}
                  itemStyle={{ color: '#4DFFB5' }}
                />
                <Line type="monotone" dataKey="price" stroke="#4DFFB5" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#4DFFB5' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NLP & News Section */}
        <div className="xl:col-span-1 space-y-6 flex flex-col">
          {/* Detailed NLP Decision */}
          <div className="glass-panel p-6 flex-1">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
              <span className="bg-primary/20 text-primary p-1.5 rounded-lg"><Bot size={18}/></span>
              AI Investment Decision
            </h3>
            <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
              <p>
                Based on real-time NLP analysis of {mockNews.length} recent articles and current market momentum, <strong className="text-primary">{symbol}</strong> exhibits a <strong className="text-accent">Bullish</strong> profile.
              </p>
              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="font-semibold text-white mb-2">Key Drivers:</p>
                <ul className="list-disc pl-4 space-y-1 text-muted">
                  <li>Strong positive sentiment from upcoming earnings reports.</li>
                  <li>Technical indicators suggest a breakout above resistance at $148.</li>
                  <li>Macro environment slightly favors tech growth currently.</li>
                </ul>
              </div>
              <p className="font-semibold text-accent mt-4 bg-accent/10 p-3 rounded-lg border border-accent/20">
                Decision: BUY (Short-to-Medium Term)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Articles */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold flex items-center gap-2 mb-6">
          <FileText size={20} className="text-primary" />
          Recent Articles & Sentiment
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mockNews.map((news) => (
            <div key={news.id} className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs text-muted">{news.source} • {news.date}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  news.sentiment === 'Positive' ? 'bg-accent/20 text-accent' : 
                  news.sentiment === 'Negative' ? 'bg-danger/20 text-danger' : 
                  'bg-white/10 text-white'
                }`}>
                  {news.sentiment}
                </span>
              </div>
              <h4 className="font-medium text-sm line-clamp-2 leading-snug">{news.title}</h4>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, change, isPositive, icon }) {
  return (
    <div className="glass-panel p-6 flex flex-col gap-4">
      <div className="flex justify-between items-center text-muted">
        <span className="font-medium text-sm">{title}</span>
        {icon}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold">{value}</span>
        <span className={`flex items-center text-sm font-medium ${isPositive ? 'text-accent' : 'text-danger'}`}>
          {isPositive ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
          {change}
        </span>
      </div>
    </div>
  )
}
