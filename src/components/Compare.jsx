import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { ArrowRightLeft, Loader2 } from 'lucide-react'
import { fetchProfile, fetchQuote } from '../services/api'

export default function Compare() {
  const [stockA, setStockA] = useState('AAPL')
  const [stockB, setStockB] = useState('MSFT')
            </div>
          </div>
        </div>

        {/* Comparison Chart */}
        <div className="glass-panel p-6">
          <h3 className="text-xl font-bold mb-6">Fundamental Comparison</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                <XAxis dataKey="metric" stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#8b8b9d" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: '#ffffff0a'}}
                  contentStyle={{ backgroundColor: '#14142b', border: '1px solid #ffffff1a', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="AAPL" fill="#6C63FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="MSFT" fill="#4DFFB5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
