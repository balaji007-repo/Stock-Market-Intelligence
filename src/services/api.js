import axios from 'axios'

const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY
const BASE_URL = 'https://finnhub.io/api/v1'

const apiClient = axios.create({
  baseURL: BASE_URL,
  params: {
    token: API_KEY
  }
})

export const fetchQuote = async (symbol) => {
  try {
    const response = await apiClient.get('/quote', {
      params: { symbol: symbol.toUpperCase() }
    })
    return response.data
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error)
    return null
  }
}

export const fetchProfile = async (symbol) => {
  try {
    const response = await apiClient.get('/stock/profile2', {
      params: { symbol: symbol.toUpperCase() }
    })
    return response.data
  } catch (error) {
    console.error(`Error fetching profile for ${symbol}:`, error)
    return null
  }
}

export const fetchNews = async (symbol) => {
  try {
    // Fetch news from the last 3 days
    const today = new Date()
    const threeDaysAgo = new Date(today)
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3)
    
    const formatDate = (date) => date.toISOString().split('T')[0]
    
    const response = await apiClient.get('/company-news', {
      params: { 
        symbol: symbol.toUpperCase(),
        from: formatDate(threeDaysAgo),
        to: formatDate(today)
      }
    })
    // Return only top 3 articles
    return response.data.slice(0, 3)
  } catch (error) {
    console.error(`Error fetching news for ${symbol}:`, error)
    return []
  }
}

export const fetchCandles = async (symbol) => {
  try {
    // We use a CORS proxy because Yahoo Finance blocks direct browser access
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol.toUpperCase()}?range=1mo&interval=1d`
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(yahooUrl)}`
    
    const response = await axios.get(proxyUrl)
    
    if (response.data && response.data.chart && response.data.chart.result) {
      const result = response.data.chart.result[0]
      const timestamps = result.timestamp
      const closePrices = result.indicators.quote[0].close
      
      if (timestamps && closePrices) {
        // Format data for recharts
        return timestamps.map((timestamp, index) => ({
          time: new Date(timestamp * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          price: closePrices[index]
        })).filter(item => item.price !== null) // filter out days with null closing prices
      }
    }
    return []
  } catch (error) {
    console.error(`Error fetching Yahoo Finance candles for ${symbol}:`, error)
    return []
  }
}
