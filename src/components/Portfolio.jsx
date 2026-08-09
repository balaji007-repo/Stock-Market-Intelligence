import React, { useState, useEffect } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown, Loader2 } from 'lucide-react'
import { fetchQuote } from '../services/api'

// Mock initial portfolio holding sizes and avg cost, but we will fetch live prices
const initialPortfolio = [
  { id: 1, symbol: 'AAPL', shares: 50, avgPrice: 140.00 },
  { id: 2, symbol: 'MSFT', shares: 20, avgPrice: 250.00 },
  { id: 3, symbol: 'TSLA', shares: 10, avgPrice: 200.00 },
]

export default function Portfolio() {
  const [loading, setLoading] = useState(true)
  const [portfolio, setPortfolio] = useState(initialPortfolio)
  const [liveData, setLiveData] = useState({})

  useEffect(() => {
    const loadLivePrices = async () => {
      setLoading(true)
      try {
        const promises = portfolio.map(stock => fetchQuote(stock.symbol))
        const quotes = await Promise.all(promises)
        
        const newLiveData = {}
        quotes.forEach((quote, index) => {
          if (quote) {
            newLiveData[portfolio[index].symbol] = quote.c // Current price
          }
        })
        setLiveData(newLiveData)
      } catch (err) {
        console.error("Failed to load portfolio live data:", err)
      } finally {
        setLoading(false)
      }
    }

    loadLivePrices()
  }, [portfolio])

  const totalValue = portfolio.reduce((acc, stock) => acc + (stock.shares * (liveData[stock.symbol] || stock.avgPrice)), 0)
  const totalCost = portfolio.reduce((acc, stock) => acc + (stock.shares * stock.avgPrice), 0)
  const totalProfit = totalValue - totalCost
  const profitPercentage = ((totalProfit / totalCost) * 100).toFixed(2)
  const isProfitable = totalProfit >= 0

  const handleRemove = (id) => {
    setPortfolio(portfolio.filter(s => s.id !== id))
  }

  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0)

  if (loading && Object.keys(liveData).length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Portfolio Summary */}
      <div className="glass-panel p-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-muted text-sm font-medium">Total Balance (Live)</p>
          <h2 className="text-4xl font-bold">{formatCurrency(totalValue)}</h2>
          <p className={`flex items-center text-sm font-medium mt-1 ${isProfitable ? 'text-accent' : 'text-danger'}`}>
            {isProfitable ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
            {formatCurrency(Math.abs(totalProfit))} ({profitPercentage}%) All Time
          </p>
        </div>
        <button className="bg-primary hover:bg-primary/80 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors">
          <Plus size={20} />
          Add Investment
        </button>
      </div>

      {/* Assets Table */}
      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="p-4 font-medium text-muted">Asset</th>
              <th className="p-4 font-medium text-muted text-right">Shares</th>
              <th className="p-4 font-medium text-muted text-right">Avg Price</th>
              <th className="p-4 font-medium text-muted text-right">Live Price</th>
              <th className="p-4 font-medium text-muted text-right">Total Value</th>
              <th className="p-4 font-medium text-muted text-right">P/L</th>
              <th className="p-4 font-medium text-muted text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {portfolio.map(stock => {
              const currentPrice = liveData[stock.symbol] || stock.avgPrice
              const value = stock.shares * currentPrice
              const profit = value - (stock.shares * stock.avgPrice)
              const isStockProfitable = profit >= 0
              
              return (
                <tr key={stock.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold">{stock.symbol}</td>
                  <td className="p-4 text-right">{stock.shares}</td>
                  <td className="p-4 text-right text-muted">{formatCurrency(stock.avgPrice)}</td>
                  <td className="p-4 text-right">
                    {loading ? <Loader2 className="animate-spin inline-block text-muted" size={14} /> : formatCurrency(currentPrice)}
                  </td>
                  <td className="p-4 text-right font-medium">{formatCurrency(value)}</td>
                  <td className={`p-4 text-right font-medium ${isStockProfitable ? 'text-accent' : 'text-danger'}`}>
                    {isStockProfitable ? '+' : '-'}{formatCurrency(Math.abs(profit))}
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleRemove(stock.id)}
                      className="text-muted hover:text-danger p-2 rounded-md hover:bg-danger/10 transition-colors"
                      title="Remove"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

