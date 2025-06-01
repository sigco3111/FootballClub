import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FinanceDataPoint } from '../types';

interface FinanceChartProps {
  data: FinanceDataPoint[];
}

const FinanceChart: React.FC<FinanceChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="p-4 text-center text-gray-500">아직 재정 데이터가 없습니다.</div>;
  }
  
  return (
    <div className="p-4 bg-gray-800 rounded-lg shadow-lg h-72">
      <h3 className="text-lg font-semibold text-teal-400 mb-4">재정 현황</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 30, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
          <XAxis 
            dataKey="week" 
            stroke="#CBD5E0"
            label={{ value: '주차', position: 'insideBottom', offset: -15, fill: '#A0AEC0' }}
            />
          <YAxis 
            stroke="#CBD5E0" 
            tickFormatter={(value) => `${(value / 10000).toLocaleString()}만`}
            label={{ value: '예산', angle: -90, position: 'insideLeft', offset: -20, fill: '#A0AEC0' }}
            />
          <Tooltip
            contentStyle={{ backgroundColor: '#2D3748', border: '1px solid #4A5568', borderRadius: '0.5rem' }}
            labelStyle={{ color: '#E2E8F0' }}
            itemStyle={{ color: '#63B3ED' }}
            formatter={(value: number) => [`${value.toLocaleString()}원`, "예산"]}
          />
          <Legend wrapperStyle={{ color: '#E2E8F0', paddingTop: '10px' }} />
          <Line type="monotone" dataKey="budget" stroke="#63B3ED" strokeWidth={2} dot={{ r: 3, fill: '#63B3ED' }} activeDot={{ r: 5 }} name="예산" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FinanceChart;