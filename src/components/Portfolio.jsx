import React, { useState } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react'

// Mock initial portfolio
const initialPortfolio = [
  { id: 1, symbol: 'AAPL', shares: 50, avgPrice: 140.00, currentPrice: 149.50 },
  { id: 2, symbol: 'MSFT', shares: 20, avgPrice: 250.00, currentPrice: 255.10 },
  { id: 3, symbol: 'TSLA', shares: 10, avgPrice: 200.00, currentPrice: 195.50 },
]

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState(initialPortfolio)

  const totalValue = portfolio.reduce((acc, stock) => acc + (stock.shares * stock.currentPrice), 0)
  const totalCost = portfolio.reduce((acc, stock) => acc + (stock.shares * stock.avgPrice), 0)
  const totalProfit = totalValue - totalCost
  const profitPercentage = ((totalProfit / totalCost) * 100).toFixed(2)
  const isProfitable = totalProfit >= 0

  const handleRemove = (id) => {
    setPortfolio(portfolio.filter(s => s.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <div className="glass-panel p-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-muted text-sm font-medium">Total Balance</p>
          <h2 className="text-4xl font-bold">${totalValue.toFixed(2)}</h2>
          <p className={`flex items-center text-sm font-medium mt-1 ${isProfitable ? 'text-accent' : 'text-danger'}`}>
            {isProfitable ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
            ${Math.abs(totalProfit).toFixed(2)} ({profitPercentage}%) All Time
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
              <th className="p-4 font-medium text-muted text-right">Current Price</th>
              <th className="p-4 font-medium text-muted text-right">Total Value</th>
              <th className="p-4 font-medium text-muted text-right">P/L</th>
              <th className="p-4 font-medium text-muted text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {portfolio.map(stock => {
              const value = stock.shares * stock.currentPrice
              const profit = value - (stock.shares * stock.avgPrice)
              const isStockProfitable = profit >= 0
              
              return (
                <tr key={stock.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold">{stock.symbol}</td>
                  <td className="p-4 text-right">{stock.shares}</td>
                  <td className="p-4 text-right text-muted">${stock.avgPrice.toFixed(2)}</td>
                  <td className="p-4 text-right">${stock.currentPrice.toFixed(2)}</td>
                  <td className="p-4 text-right font-medium">${value.toFixed(2)}</td>
                  <td className={`p-4 text-right font-medium ${isStockProfitable ? 'text-accent' : 'text-danger'}`}>
                    {isStockProfitable ? '+' : ''}${profit.toFixed(2)}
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
