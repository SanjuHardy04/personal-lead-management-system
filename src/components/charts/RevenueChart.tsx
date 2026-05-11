// FILE: src/components/charts/RevenueChart.tsx
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { formatCurrency } from '../../utils/calculations';

interface RevenueData {
  month: string;
  revenue: number;
  deposits: number;
}

interface RevenueChartProps {
  data: RevenueData[];
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis 
            dataKey="month" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 10 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 10 }}
            tickFormatter={(value) => `₹${value / 1000}k`}
          />
          <Tooltip 
            formatter={(value: number) => [formatCurrency(value), '']}
            contentStyle={{ backgroundColor: '#1a1d27', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
          />
          <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
          <Bar dataKey="deposits" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Deposits" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
