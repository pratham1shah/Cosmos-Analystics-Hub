
export interface LaunchData {
  year: number;
  agency: string;
  launches: number;
  success: number;
  fail: number;
  cost: number;
  payloadMass: number;
}

export interface AgencyStats {
  totalLaunches: number;
  successRate: number;
  totalPayload: number;
  peakYear: number;
  marketShare: number;
}

export interface ChartDimensions {
  width: number;
  height: number;
}

export type AgencyName = 'NASA' | 'Roscosmos' | 'ESA' | 'CNSA' | 'SpaceX' | 'ISRO' | 'Others';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
