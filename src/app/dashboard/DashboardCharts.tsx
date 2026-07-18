"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export function AtsScoreChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-[13px] text-[#94A3B8]">
        No data available yet.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
        <XAxis 
          dataKey="date" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 11, fill: '#94A3B8' }} 
          dy={10} 
        />
        <YAxis 
          domain={[0, 100]} 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 11, fill: '#94A3B8' }} 
          dx={-10}
        />
        <Tooltip 
          contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(17,24,39,0.06)', fontSize: '12px', color: '#111827' }}
          itemStyle={{ color: '#2563EB', fontWeight: 600 }}
        />
        <Line 
          type="monotone" 
          dataKey="score" 
          stroke="#2563EB" 
          strokeWidth={2} 
          dot={{ r: 3, strokeWidth: 2, fill: "#ffffff" }} 
          activeDot={{ r: 5, fill: "#2563EB" }} 
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
