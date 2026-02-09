
import { AgencyName } from './types';

export const AGENCIES: AgencyName[] = ['NASA', 'Roscosmos', 'ESA', 'CNSA', 'SpaceX', 'ISRO', 'Others'];

export const AGENCY_COLORS: Record<AgencyName, string> = {
  'NASA': '#3b82f6',     // Blue
  'Roscosmos': '#ef4444', // Red
  'ESA': '#a855f7',      // Purple
  'CNSA': '#eab308',     // Yellow
  'SpaceX': '#22c55e',   // Green
  'ISRO': '#f97316',     // Orange
  'Others': '#94a3b8',   // Slate
};

export const START_YEAR = 1960;
export const END_YEAR = 2024;
