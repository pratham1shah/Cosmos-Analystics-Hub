
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  trend?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, color, trend }) => {
  return (
    <div className="bg-slate-900/40 border border-slate-800 backdrop-blur-md rounded-2xl p-5 hover:border-slate-700 transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">{value}</h3>
          {trend && (
            <p className="text-xs text-emerald-400 font-medium mt-1 flex items-center gap-1">
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-opacity-10 ${color} text-opacity-100 flex items-center justify-center`}>
          <Icon className={`w-5 h-5`} style={{ color }} />
        </div>
      </div>
    </div>
  );
};
