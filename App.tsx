
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Rocket, Globe, Zap, Calendar, TrendingUp, Info, 
  Menu, X, Sparkles, Layers, Box, Search,
  ChevronRight, Database, History, Cpu, Activity,
  DollarSign, Weight, CheckCircle2, AlertCircle, Bot
} from 'lucide-react';
import { generateHistoricalData } from './utils/dataGenerator';
import { TimelineChart, SuccessRateChart } from './components/Charts';
import { StatsCard } from './components/StatsCard';
import { ChatAssistant } from './components/ChatAssistant';
import { NewsSection } from './components/NewsSection';
import { AGENCY_COLORS, AGENCIES } from './constants';
import { AgencyName, AgencyStats, LaunchData } from './types';
import { analyzeAgencyTrends } from './services/geminiService';

const RAW_DATA = generateHistoricalData();

// Component for the dynamic background
const OrbitalBackground: React.FC = () => {
  const orbits = [
    { radius: '150px', duration: '15s', color: 'bg-blue-500', size: 'w-4 h-4', dir: 'orbit-cw' },
    { radius: '250px', duration: '25s', color: 'bg-purple-500', size: 'w-6 h-6', dir: 'orbit-ccw' },
    { radius: '400px', duration: '45s', color: 'bg-indigo-400', size: 'w-3 h-3', dir: 'orbit-cw' },
    { radius: '550px', duration: '60s', color: 'bg-emerald-500', size: 'w-5 h-5', dir: 'orbit-ccw' },
    { radius: '700px', duration: '90s', color: 'bg-rose-400', size: 'w-2 h-2', dir: 'orbit-cw' },
  ];

  // Generate static stars once
  const stars = useMemo(() => Array.from({ length: 150 }).map((_, i) => ({
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: `${Math.random() * 2 + 1}px`,
    opacity: Math.random() * 0.5 + 0.1,
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden bg-slate-950">
      {/* Starfield */}
      {stars.map((star, i) => (
        <div 
          key={i} 
          className="star" 
          style={{ top: star.top, left: star.left, width: star.size, height: star.size, opacity: star.opacity }} 
        />
      ))}

      {/* Center Glow (The Sun) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-yellow-500/20 blur-[80px] rounded-full animate-pulse"></div>
      
      {/* Orbital paths and planets */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0">
        {orbits.map((orbit, i) => (
          <React.Fragment key={i}>
            <div 
              className="orbit-path" 
              style={{ width: `calc(${orbit.radius} * 2)`, height: `calc(${orbit.radius} * 2)` }} 
            />
            <div 
              className={`planet ${orbit.color} blur-[1px] ${orbit.size} ${orbit.dir}`} 
              style={{ 
                '--orbit-radius': orbit.radius, 
                animationDuration: orbit.duration 
              } as React.CSSProperties} 
            >
              <div className={`absolute inset-0 ${orbit.color} blur-md opacity-50`}></div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Atmospheric Gradients */}
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-purple-900/10 blur-[120px] rounded-full"></div>
    </div>
  );
};

const App: React.FC = () => {
  const [selectedAgency, setSelectedAgency] = useState<string>('All');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedLaunch, setSelectedLaunch] = useState<LaunchData | null>(null);

  // Stats computation
  const stats = useMemo(() => {
    let filtered = RAW_DATA;
    if (selectedAgency !== 'All') {
      filtered = RAW_DATA.filter(d => d.agency === selectedAgency);
    }
    
    const totalLaunches = filtered.reduce((acc, curr) => acc + curr.launches, 0);
    const totalSuccess = filtered.reduce((acc, curr) => acc + curr.success, 0);
    const totalPayload = filtered.reduce((acc, curr) => acc + (curr.payloadMass || 0), 0);
    const successRate = totalLaunches ? ((totalSuccess / totalLaunches) * 100).toFixed(1) : "0";
    
    const yearlyMap: Record<number, number> = {};
    filtered.forEach(d => {
      yearlyMap[d.year] = (yearlyMap[d.year] || 0) + d.launches;
    });
    const peakYear = Object.entries(yearlyMap).sort((a,b) => b[1] - a[1])[0]?.[0] || "-";

    return { totalLaunches, successRate, totalPayload, peakYear };
  }, [selectedAgency]);

  const successRateData = useMemo(() => {
    return AGENCIES.map(name => {
      const agencyData = RAW_DATA.filter(d => d.agency === name);
      const total = agencyData.reduce((acc, curr) => acc + curr.launches, 0);
      const success = agencyData.reduce((acc, curr) => acc + curr.success, 0);
      return {
        name,
        rate: total ? Math.round((success / total) * 100) : 0,
        color: AGENCY_COLORS[name]
      };
    }).sort((a,b) => b.rate - a.rate);
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeAgencyTrends(selectedAgency, stats as any, RAW_DATA);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  useEffect(() => {
    setAiAnalysis(null);
  }, [selectedAgency]);

  return (
    <div className="relative flex h-screen overflow-hidden text-slate-200">
      <OrbitalBackground />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Header */}
        <header className="h-20 border-b border-slate-800/50 flex items-center justify-between px-8 backdrop-blur-xl bg-slate-950/40">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition-opacity"></div>
              <div className="relative w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center border border-slate-700">
                <Rocket className="text-blue-400 w-5 h-5 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">ORBIT</h1>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[9px] uppercase tracking-[0.3em] text-slate-500 font-mono">Deep Space Data Interface</span>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-900/30 p-1 rounded-xl border border-slate-800/50 backdrop-blur-md">
            {['All', ...AGENCIES].map(agency => (
              <button
                key={agency}
                onClick={() => setSelectedAgency(agency)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                  selectedAgency === agency 
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {agency}
              </button>
            ))}
          </nav>
          
          <div className="flex items-center gap-4">
            <button className="p-2.5 text-slate-400 hover:text-white transition-colors">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Dashboard Scroll Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8 pb-20">
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard 
                title="Total Missions" 
                value={stats.totalLaunches.toLocaleString()} 
                icon={Box} 
                color="#3b82f6" 
                trend="+12% from previous cycle"
              />
              <StatsCard 
                title="Success Rate" 
                value={`${stats.successRate}%`} 
                icon={TrendingUp} 
                color="#22c55e" 
                trend="Historical Reliability"
              />
              <StatsCard 
                title="Peak Launch Year" 
                value={stats.peakYear} 
                icon={Calendar} 
                color="#a855f7" 
              />
              <StatsCard 
                title="Payload Capacity" 
                value={`${(stats.totalPayload / 1000).toFixed(0)}t`} 
                icon={Layers} 
                color="#f97316" 
              />
            </div>

            {/* Visual Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Primary Timeline */}
              <div className="lg:col-span-2 bg-slate-900/30 border border-slate-800/50 rounded-2xl p-6 backdrop-blur-md">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <History className="w-5 h-5 text-blue-400" />
                      Global Launch Trajectory
                    </h3>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Agency volume across decades (1960–2024)</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-1 bg-blue-500 rounded"></div>
                      <span className="text-[10px] uppercase font-mono text-slate-500">Volume</span>
                    </div>
                  </div>
                </div>
                <TimelineChart data={RAW_DATA} selectedAgency={selectedAgency} />
              </div>

              {/* Success Comparison */}
              <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-400" />
                  Reliability Ranking
                </h3>
                <p className="text-slate-500 text-sm mb-6 font-medium">Mission success percentage by agency</p>
                <SuccessRateChart data={successRateData} />
                <div className="mt-4 space-y-2">
                  {successRateData.slice(0, 3).map((s, i) => (
                    <div key={s.name} className="flex items-center justify-between text-xs py-2 border-b border-slate-800/30">
                      <span className="flex items-center gap-2">
                        <span className="text-slate-500 font-mono">0{i+1}</span>
                        <span className="text-slate-300 font-medium">{s.name}</span>
                      </span>
                      <span className="text-emerald-400 font-bold font-mono">{s.rate}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* News and AI Section Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <NewsSection />

              <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900/60 border border-indigo-500/20 rounded-2xl p-8 relative overflow-hidden flex flex-col justify-between h-full backdrop-blur-md">
                <div className="absolute top-0 right-0 p-10 opacity-5">
                    <Cpu className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-indigo-400" />
                      <h3 className="text-xl font-bold text-indigo-100">AI Trends</h3>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                      <Activity className="w-3 h-3 text-indigo-400" />
                      <span className="text-[10px] uppercase tracking-wider text-indigo-300 font-bold">2020–2024 High-Res Analysis</span>
                    </div>
                  </div>
                  <div className="prose prose-invert max-w-none text-slate-400 leading-relaxed min-h-[100px]">
                    {aiAnalysis ? (
                      <p className="animate-in fade-in slide-in-from-bottom-2 duration-500">{aiAnalysis}</p>
                    ) : (
                      <p className="italic text-slate-500">
                        Select an agency and generate a deep-dive analysis. The model will contrast 
                        historical records with the most recent 5-year trend (2020-2024).
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="relative z-10 mt-8 flex flex-col sm:flex-row items-center gap-4">
                  <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                  >
                    {isAnalyzing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Cpu className="w-5 h-5" />}
                    {isAnalyzing ? 'Analyzing Trajectory...' : 'Generate Trend Insight'}
                  </button>
                  <div className="flex gap-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                    <span>Agency: <span className="text-indigo-400">{selectedAgency}</span></span>
                    <span>Window: <span className="text-slate-300">2020-2024</span></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Data Grid */}
            <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl overflow-hidden backdrop-blur-md">
               <div className="px-6 py-4 border-b border-slate-800/50 flex items-center justify-between bg-slate-950/20">
                  <h3 className="font-bold text-slate-300">Raw Mission Logs</h3>
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Click a row for detailed telemetry</span>
               </div>
               <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950/50 text-slate-500 sticky top-0">
                      <tr>
                        <th className="px-6 py-3 font-medium">Year</th>
                        <th className="px-6 py-3 font-medium">Agency</th>
                        <th className="px-6 py-3 font-medium text-right">Launches</th>
                        <th className="px-6 py-3 font-medium text-right">Success</th>
                        <th className="px-6 py-3 font-medium text-right">Failure</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                      {RAW_DATA.filter(d => selectedAgency === 'All' || d.agency === selectedAgency).slice().reverse().map((row, i) => (
                        <tr 
                          key={i} 
                          onClick={() => setSelectedLaunch(row)}
                          className="hover:bg-slate-800/30 transition-colors cursor-pointer group"
                        >
                          <td className="px-6 py-3 text-slate-400 font-mono group-hover:text-white">{row.year}</td>
                          <td className="px-6 py-3">
                            <span className="px-2 py-1 rounded-md bg-opacity-10 text-[10px] font-bold" style={{ backgroundColor: AGENCY_COLORS[row.agency as AgencyName], color: AGENCY_COLORS[row.agency as AgencyName] }}>
                              {row.agency}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-right font-mono text-slate-300 group-hover:text-blue-400">{row.launches}</td>
                          <td className="px-6 py-3 text-right font-mono text-emerald-500">{row.success}</td>
                          <td className="px-6 py-3 text-right font-mono text-rose-500">{row.fail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Chat Assistant */}
      <div className={`fixed bottom-24 right-8 z-50 w-[400px] h-[600px] max-h-[80vh] bg-slate-950/90 backdrop-blur-3xl border border-slate-800 shadow-2xl rounded-3xl overflow-hidden transition-all duration-300 origin-bottom-right ${isChatOpen ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none translate-y-4'}`}>
        <div className="flex flex-col h-full">
           <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
             <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-blue-400" />
                <span className="font-bold text-sm uppercase tracking-widest text-white">Cosmic Historian</span>
             </div>
             <button onClick={() => setIsChatOpen(false)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
                <X className="w-5 h-5" />
             </button>
           </div>
           <ChatAssistant context={`Dashboard for Orbit. Focus: ${selectedAgency}. Total Launches: ${stats.totalLaunches}, Success: ${stats.successRate}%. Peak: ${stats.peakYear}. Viewing data for ${AGENCIES.join(', ')}.`} />
        </div>
      </div>

      {/* Floating Toggle Button */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`fixed bottom-8 right-8 z-50 w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border ${isChatOpen ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-blue-600 border-blue-500 text-white hover:scale-110 active:scale-95 shadow-blue-500/20'}`}
      >
        {isChatOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        {!isChatOpen && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500 border-2 border-slate-950"></span>
          </span>
        )}
      </button>

      {/* Detail Modal */}
      {selectedLaunch && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setSelectedLaunch(null)}
        >
          <div 
            className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative h-24 bg-gradient-to-br from-blue-600/20 to-purple-600/20 overflow-hidden">
               <div className="absolute inset-0 opacity-10 orbit-animation">
                  <div className="w-64 h-64 border border-white rounded-full"></div>
               </div>
               <div className="absolute inset-0 p-6 flex items-end justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white leading-tight">Mission Telemetry</h2>
                    <p className="text-slate-400 text-xs font-mono uppercase tracking-widest">{selectedLaunch.agency} • {selectedLaunch.year}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedLaunch(null)}
                    className="p-2 bg-slate-800/50 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white mb-auto"
                  >
                    <X className="w-5 h-5" />
                  </button>
               </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Successful</span>
                  </div>
                  <div className="text-xl font-mono font-bold text-white">{selectedLaunch.success}</div>
                </div>
                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Failed</span>
                  </div>
                  <div className="text-xl font-mono font-bold text-white">{selectedLaunch.fail}</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-500/5 rounded-xl border border-blue-500/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <DollarSign className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Estimated Cost</div>
                      <div className="text-sm text-slate-300">Per Launch Cycle</div>
                    </div>
                  </div>
                  <div className="text-lg font-mono font-bold text-white">${selectedLaunch.cost}M</div>
                </div>

                <div className="flex items-center justify-between p-4 bg-purple-500/5 rounded-xl border border-purple-500/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                      <Weight className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Payload Mass</div>
                      <div className="text-sm text-slate-300">Total Delivered</div>
                    </div>
                  </div>
                  <div className="text-lg font-mono font-bold text-white">{selectedLaunch.payloadMass.toLocaleString()} kg</div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/50">
                <p className="text-[11px] text-slate-500 italic leading-relaxed">
                  * Telemetry data is derived from historical archives and extrapolated based on technical agency benchmarks of the {selectedLaunch.year} era.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
