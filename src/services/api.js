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
    // Fetch last 1 day of intraday data, 15 min resolution
    // Note: Free tier of Finnhub limits intraday data, so we might need to use daily data (resolution 'D') for the last month to be safe.
    const today = Math.floor(Date.now() / 1000)
    const thirtyDaysAgo = today - (30 * 24 * 60 * 60)
    
    const response = await apiClient.get('/stock/candle', {
      params: { 
        symbol: symbol.toUpperCase(),
        resolution: 'D',
        from: thirtyDaysAgo,
        to: today
      }
    })
    
    if (response.data.s === 'ok') {
      // Format data for recharts
      return response.data.t.map((timestamp, index) => ({
        time: new Date(timestamp * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        price: response.data.c[index]
      }))
    }
    return []
  } catch (error) {
    console.error(`Error fetching candles for ${symbol}:`, error)
    return []
  }
}
