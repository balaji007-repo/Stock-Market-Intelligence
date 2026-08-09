import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(API_KEY)

export const generateInvestmentDecision = async (symbol, quote, profile, news) => {
  if (!API_KEY) {
    console.error("Gemini API key is missing.")
    return {
      overview: "API key is missing. Unable to generate analysis.",
      drivers: ["Ensure VITE_GEMINI_API_KEY is set in .env"],
      decision: "N/A"
    }
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const newsString = news.length > 0 
      ? news.map(n => `- ${n.headline} (${n.source})`).join('\n') 
      : "No recent news available."

    const prompt = `
      You are an expert AI financial analyst. Analyze the following real-time data for ${symbol} and provide a concise, actionable investment decision.

      Company: ${profile?.name || symbol}
      Industry: ${profile?.finnhubIndustry || 'N/A'}
      Current Price: $${quote?.c}
      Daily Change: $${quote?.d} (${quote?.dp}%)
      
      Recent News:
      ${newsString}

      Format your response EXACTLY as a JSON object with three keys (do NOT wrap it in markdown code blocks, just return the raw JSON):
      {
        "overview": "A 2-3 sentence summary of the current market momentum and fundamental standing based on the data.",
        "drivers": ["Key driver 1", "Key driver 2", "Key driver 3"],
        "decision": "BUY (Short-Term)", "SELL (Short-Term)", or "HOLD" (or similar short actionable phrasing)
      }
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    // Attempt to parse JSON safely (in case it includes markdown ticks)
    let cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim()
    const parsedData = JSON.parse(cleanedText)
    
    return parsedData
  } catch (error) {
    console.error("Error generating LLM decision:", error)
    return {
      overview: "Failed to generate AI analysis. The model might be temporarily unavailable or the API key may be invalid.",
      drivers: ["Check network connection", "Verify API key limits"],
      decision: "ERROR"
    }
  }
}
