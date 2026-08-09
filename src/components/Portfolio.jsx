import React, { useState, useEffect } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown, Loader2, X } from 'lucide-react'
import { fetchQuote } from '../services/api'
import { collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../services/db'

export default function Portfolio() {
  const [loading, setLoading] = useState(true)
  const [portfolio, setPortfolio] = useState([])
  const [liveData, setLiveData] = useState({})
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newAsset, setNewAsset] = useState({ symbol: '', shares: '', avgPrice: '' })
  const [addingAsset, setAddingAsset] = useState(false)

  // 1. Listen to Firestore for portfolio changes
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "portfolio"), (snapshot) => {
      const assets = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setPortfolio(assets)
    }, (error) => {
      console.error("Error fetching portfolio from Firestore:", error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // 2. Fetch live prices whenever the portfolio changes
  useEffect(() => {
    const loadLivePrices = async () => {
      if (portfolio.length === 0) {
        setLoading(false)
        return
      }
      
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

  const handleAddAsset = async (e) => {
    e.preventDefault()
    if (!newAsset.symbol || !newAsset.shares || !newAsset.avgPrice) return
    
    setAddingAsset(true)
    try {
      await addDoc(collection(db, "portfolio"), {
        symbol: newAsset.symbol.toUpperCase(),
        shares: parseFloat(newAsset.shares),
        avgPrice: parseFloat(newAsset.avgPrice)
      })
      setIsModalOpen(false)
      setNewAsset({ symbol: '', shares: '', avgPrice: '' })
    } catch (err) {
      console.error("Error adding asset:", err)
    } finally {
      setAddingAsset(false)
    }
  }

  const handleRemove = async (id) => {
    try {
      await deleteDoc(doc(db, "portfolio", id))
    } catch (err) {
      console.error("Error deleting asset:", err)
    }
  }

  const totalValue = portfolio.reduce((acc, stock) => acc + (stock.shares * (liveData[stock.symbol] || stock.avgPrice)), 0)
  const totalCost = portfolio.reduce((acc, stock) => acc + (stock.shares * stock.avgPrice), 0)
  const totalProfit = totalValue - totalCost
  const profitPercentage = totalCost > 0 ? ((totalProfit / totalCost) * 100).toFixed(2) : 0
  const isProfitable = totalProfit >= 0

  const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0)

  if (loading && portfolio.length > 0 && Object.keys(liveData).length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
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
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/80 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          Add Investment
        </button>
      </div>

      {/* Assets Table */}
      <div className="glass-panel overflow-hidden min-h-[300px]">
        {portfolio.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted">
            <p>Your portfolio is empty.</p>
            <p className="text-sm mt-2">Click "Add Investment" to start tracking your assets!</p>
          </div>
        ) : (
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
        )}
      </div>

      {/* Add Asset Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="glass-panel p-8 w-full max-w-md border border-white/20 shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-muted hover:text-white"
            >
              <X size={24} />
            </button>
            <h3 className="text-xl font-bold mb-6">Add New Investment</h3>
            <form onSubmit={handleAddAsset} className="space-y-4">
              <div>
                <label className="block text-sm text-muted mb-1">Ticker Symbol</label>
                <input 
                  type="text" 
                  value={newAsset.symbol}
                  onChange={e => setNewAsset({...newAsset, symbol: e.target.value})}
                  className="w-full bg-surface border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary uppercase"
                  placeholder="e.g. AAPL"
                  required
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-muted mb-1">Shares</label>
                  <input 
                    type="number" 
                    step="any"
                    min="0"
                    value={newAsset.shares}
                    onChange={e => setNewAsset({...newAsset, shares: e.target.value})}
                    className="w-full bg-surface border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                    placeholder="e.g. 10.5"
                    required
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-muted mb-1">Avg Price ($)</label>
                  <input 
                    type="number" 
                    step="any"
                    min="0"
                    value={newAsset.avgPrice}
                    onChange={e => setNewAsset({...newAsset, avgPrice: e.target.value})}
                    className="w-full bg-surface border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                    placeholder="e.g. 150.25"
                    required
                  />
                </div>
              </div>
              <button 
                type="submit"
                disabled={addingAsset}
                className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-3 rounded-lg transition-colors mt-4 flex items-center justify-center disabled:opacity-50"
              >
                {addingAsset ? <Loader2 className="animate-spin" size={20} /> : 'Save Investment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

