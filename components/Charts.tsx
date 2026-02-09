
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, Legend, PieChart, Pie
} from 'recharts';
import { LaunchData, AgencyName } from '../types';
import { AGENCY_COLORS } from '../constants';

interface TimelineProps {
  data: LaunchData[];
  selectedAgency: string;
}

export const TimelineChart: React.FC<TimelineProps> = ({ data, selectedAgency }) => {
  // Process data for Recharts
  const years = Array.from(new Set(data.map(d => d.year))).sort();
  const agencies = Object.keys(AGENCY_COLORS) as AgencyName[];
  
  const chartData = years.map(year => {
    const obj: any = { year };
    agencies.forEach(agency => {
      const entry = data.find(d => d.year === year && d.agency === agency);
      obj[agency] = entry ? entry.launches : 0;
    });
    return obj;
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-2xl backdrop-blur-lg">
          <p className="text-slate-200 font-bold mb-2 font-mono border-b border-slate-800 pb-1">{label}</p>
          {payload.sort((a:any, b:any) => b.value - a.value).map((entry: any) => (
            <div key={entry.name} className="flex items-center justify-between gap-6 text-xs mb-1">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                <span className="text-slate-400">{entry.name}</span>
              </span>
              <span className="font-mono text-slate-200 font-bold">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {agencies.map(agency => (
              <linearGradient key={agency} id={`color${agency}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={AGENCY_COLORS[agency]} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={AGENCY_COLORS[agency]} stopOpacity={0}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="year" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 10 }}
            minTickGap={30}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 10 }}
          />
          <Tooltip content={<CustomTooltip />} />
          {agencies.map(agency => (
            <Area
              key={agency}
              type="monotone"
              dataKey={agency}
              stroke={AGENCY_COLORS[agency]}
              fillOpacity={1}
              fill={`url(#color${agency})`}
              strokeWidth={selectedAgency === 'All' || selectedAgency === agency ? 2 : 0.5}
              opacity={selectedAgency === 'All' || selectedAgency === agency ? 1 : 0.1}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const SuccessRateChart: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} hide />
          <Tooltip cursor={{ fill: '#1e293b' }} />
          <Bar dataKey="rate" radius={[4, 4, 0, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
