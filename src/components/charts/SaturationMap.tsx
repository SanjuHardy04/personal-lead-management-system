// FILE: src/components/charts/SaturationMap.tsx
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface SaturationData {
  name: string;
  satPercent: number;
}

interface SaturationMapProps {
  data: SaturationData[];
}

export const SaturationMap: React.FC<SaturationMapProps> = ({ data }) => {
  const getColor = (percent: number) => {
    if (percent > 70) return '#ef4444';
    if (percent > 40) return '#f59e0b';
    return '#22c55e';
  };

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <Tooltip 
            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Saturation']}
            contentStyle={{ backgroundColor: '#1a1d27', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
          />
          <Bar dataKey="satPercent" radius={[0, 4, 4, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.satPercent)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
