
import { LaunchData, AgencyName } from '../types';
import { AGENCIES, START_YEAR, END_YEAR } from '../constants';

export const generateHistoricalData = (): LaunchData[] => {
  const data: LaunchData[] = [];
  
  const profiles: Record<AgencyName, { start: number; peak: number; intensity: number; decay?: boolean }> = {
    'NASA': { start: 1960, peak: 1966, intensity: 70 },
    'Roscosmos': { start: 1960, peak: 1982, intensity: 100 },
    'ESA': { start: 1975, peak: 2000, intensity: 12 },
    'CNSA': { start: 1990, peak: 2022, intensity: 60 },
    'SpaceX': { start: 2008, peak: 2024, intensity: 100 },
    'ISRO': { start: 1980, peak: 2021, intensity: 10 },
    'Others': { start: 1965, peak: 2000, intensity: 15 },
  };

  for (let year = START_YEAR; year <= END_YEAR; year++) {
    AGENCIES.forEach(agency => {
      const p = profiles[agency];
      if (year >= p.start) {
        // Bell curve approximation
        const distFromPeak = Math.abs(year - p.peak);
        const spread = agency === 'SpaceX' ? 10 : 25;
        const bell = Math.exp(-(Math.pow(distFromPeak, 2)) / (2 * Math.pow(spread, 2)));
        
        let count = Math.round(bell * p.intensity + (Math.random() * 5));
        
        // Custom growth for SpaceX
        if (agency === 'SpaceX' && year > 2015) {
          count = Math.round(Math.pow(year - 2015, 1.8) + (Math.random() * 10));
        }

        if (count > 0) {
          const successRate = 0.8 + (Math.min(year - START_YEAR, 60) / 350) + (Math.random() * 0.05);
          const success = Math.floor(count * Math.min(0.99, successRate));
          
          data.push({
            year,
            agency,
            launches: count,
            success,
            fail: count - success,
            cost: Math.max(20, 500 - (year - START_YEAR) * 4),
            payloadMass: count * (500 + Math.random() * 2000)
          });
        }
      }
    });
  }
  return data;
};
