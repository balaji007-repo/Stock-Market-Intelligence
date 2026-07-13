import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react'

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

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard title="AAPL Current Price" value="$149.50" change="+2.96%" isPositive={true} icon={<DollarSign size={24} />} />
        <MetricCard title="Market Cap" value="$2.34T" change="+1.2%" isPositive={true} icon={<Activity size={24} />} />
        <MetricCard title="Volume" value="54.2M" change="-5.4%" isPositive={false} icon={<Activity size={24} />} />
        <MetricCard title="Sentiment" value="Bullish" change="78% Pos" isPositive={true} icon={<TrendingUp size={24} />} />
      </div>

      {/* Main Chart */}
      <div className="glass-panel p-6 h-[400px]">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold">Apple Inc. (AAPL)</h2>
            <p className="text-muted text-sm">Today's Performance</p>
          </div>
          <div className="flex gap-2 text-sm">
            {['1D', '1W', '1M', '3M', '1Y', 'ALL'].map(range => (
              <button key={range} className={`px-3 py-1 rounded-md ${range === '1D' ? 'bg-primary text-white' : 'hover:bg-white/10 text-muted'}`}>
                {range}
              </button>
            ))}
          </div>
        </div>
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
