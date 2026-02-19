
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Rocket, Globe, Zap, Calendar, TrendingUp, Info, 
  Menu, X, Sparkles, Layers, Box, Search,
  ChevronRight, Database, History, Cpu, Activity,
  DollarSign, Weight, CheckCircle2, AlertCircle
} from 'lucide-react';
import { generateHistoricalData } from './utils/dataGenerator';
import { TimelineChart, SuccessRateChart } from './components/Charts';
import { StatsCard } from './components/StatsCard';
import { ChatAssistant } from './components/ChatAssistant';
import { AGENCY_COLORS, AGENCIES } from './constants';
import { AgencyName, AgencyStats, LaunchData } from './types';
import { analyzeAgencyTrends } from './services/geminiService';

const RAW_DATA = generateHistoricalData();

const App: React.FC = () => {
  const [selectedAgency, setSelectedAgency] = useState<string>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[150px] rounded-full"></div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Header */}
        <header className="h-20 border-b border-slate-800 flex items-center justify-between px-8 backdrop-blur-md bg-slate-950/50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Rocket className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Cosmos Analytics</h1>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">System Live • Datasets Synced</span>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-2 bg-slate-900/50 p-1.5 rounded-xl border border-slate-800">
            {['All', ...AGENCIES].map(agency => (
              <button
                key={agency}
                onClick={() => setSelectedAgency(agency)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedAgency === agency 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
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
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2.5 text-slate-400 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </header>

        {/* Dashboard Scroll Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8">
            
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
              <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <History className="w-5 h-5 text-blue-400" />
                      Global Launch Trajectory
                    </h3>
                    <p className="text-slate-500 text-sm mt-1">Comparing agency volume across decades (1960–2024)</p>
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
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-400" />
                  Reliability Ranking
                </h3>
                <p className="text-slate-500 text-sm mb-6">Historical mission success percentage by agency</p>
                <SuccessRateChart data={successRateData} />
                <div className="mt-4 space-y-2">
                  {successRateData.slice(0, 3).map((s, i) => (
                    <div key={s.name} className="flex items-center justify-between text-xs py-2 border-b border-slate-800/50">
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

            {/* Gemini Analysis Section */}
            <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900 border border-indigo-500/20 rounded-2xl p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-10 opacity-10">
                  <Cpu className="w-32 h-32" />
               </div>
               <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-indigo-400" />
                        <h3 className="text-xl font-bold text-indigo-100">AI Trends Intelligence</h3>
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
                    <button 
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="mt-6 flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                    >
                      {isAnalyzing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Cpu className="w-5 h-5" />}
                      {isAnalyzing ? 'Analyzing 2020–2024 Trajectory...' : 'Generate Trend Insight'}
                    </button>
                  </div>
                  <div className="w-full md:w-64 bg-slate-950/40 rounded-xl p-4 border border-slate-800/50 backdrop-blur-sm">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Context Metadata</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Agency:</span>
                        <span className="text-indigo-400 font-bold">{selectedAgency}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Focus Window:</span>
                        <span className="text-slate-300 font-bold">2020-2024</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Sample Count:</span>
                        <span className="text-slate-300 font-bold">{RAW_DATA.length} records</span>
                      </div>
                    </div>
                  </div>
               </div>
            </div>

            {/* Footer Data Grid */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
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
                    <tbody className="divide-y divide-slate-800/50">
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

      {/* AI Assistant Sidebar */}
      <aside className={`w-[350px] bg-slate-950 border-l border-slate-800 transform transition-transform duration-300 absolute lg:relative right-0 h-full z-20 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <ChatAssistant context={`Dashboard focused on ${selectedAgency}. Total Launches: ${stats.totalLaunches}, Success: ${stats.successRate}%. Peak: ${stats.peakYear}. Viewing data for ${AGENCIES.join(', ')}.`} />
      </aside>

      {/* Detail Modal */}
      {selectedLaunch && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300"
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

              <div className="pt-4 border-t border-slate-800">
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
