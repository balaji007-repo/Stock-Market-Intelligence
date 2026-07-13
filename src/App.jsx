import { useState } from 'react'
import { LineChart as LineChartIcon, LayoutDashboard, Briefcase, Settings, Search } from 'lucide-react'
import Dashboard from './components/Dashboard'
import Portfolio from './components/Portfolio'
import Compare from './components/Compare'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [searchSymbol, setSearchSymbol] = useState('AAPL')
  const [searchInput, setSearchInput] = useState('')

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchInput.trim()) {
      setSearchSymbol(searchInput.trim().toUpperCase())
      setActiveTab('dashboard') // switch to dashboard to view the searched stock
      setSearchInput('')
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r-0 border-y-0 rounded-none m-0 flex flex-col items-center py-8 gap-8">
        <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          StockIntel
        </div>
        
        <nav className="flex flex-col w-full px-4 gap-2">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<Briefcase size={20} />} label="Portfolio" active={activeTab === 'portfolio'} onClick={() => setActiveTab('portfolio')} />
          <NavItem icon={<LineChartIcon size={20} />} label="Compare" active={activeTab === 'compare'} onClick={() => setActiveTab('compare')} />
          <NavItem icon={<Settings size={20} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-20 glass-panel border-b-0 border-x-0 rounded-none m-0 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="text-xl font-semibold capitalize">{activeTab}</div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input 
              type="text" 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Search stocks (e.g., TSLA) + Enter..." 
              className="bg-background border border-white/10 rounded-full py-2 pl-10 pr-4 w-80 focus:outline-none focus:border-primary transition-colors text-sm"
            />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Welcome back, Investor</h1>
            <p className="text-muted">Currently viewing: <strong className="text-primary">{searchSymbol}</strong></p>
            
            {activeTab === 'dashboard' && <Dashboard symbol={searchSymbol} />}
            {activeTab === 'portfolio' && <Portfolio />}
            {activeTab === 'compare' && <Compare />}
            {activeTab !== 'dashboard' && activeTab !== 'portfolio' && activeTab !== 'compare' && (
              <div className="h-96 glass-panel flex items-center justify-center text-muted">
                {activeTab} content will go here.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
        active 
          ? 'bg-primary/20 text-primary border border-primary/30' 
          : 'text-muted hover:text-white hover:bg-white/5'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  )
}

export default App
