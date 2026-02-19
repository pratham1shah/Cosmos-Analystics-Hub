
import React, { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, Loader2, RefreshCw, Rss } from 'lucide-react';
import { fetchLatestSpaceNews } from '../services/geminiService';

export const NewsSection: React.FC = () => {
  const [news, setNews] = useState<{ content: string; sources: any[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const loadNews = async () => {
    setLoading(true);
    const data = await fetchLatestSpaceNews();
    setNews(data);
    setLoading(false);
  };

  useEffect(() => {
    loadNews();
  }, []);

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-md">
      <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/30">
        <div className="flex items-center gap-2">
          <Rss className="w-5 h-5 text-orange-400" />
          <h3 className="font-bold text-white">Cosmic Intelligence Hub</h3>
        </div>
        <button 
          onClick={loadNews} 
          disabled={loading}
          className="p-2 text-slate-500 hover:text-white transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      <div className="p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-slate-500 text-sm font-mono animate-pulse">Syncing with Ground Control...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="prose prose-invert prose-sm max-w-none text-slate-400 leading-relaxed">
              <div className="whitespace-pre-line">
                {news?.content}
              </div>
            </div>
            
            {news?.sources && news.sources.length > 0 && (
              <div className="pt-6 border-t border-slate-800">
                <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500 mb-4">Verified Grounding Sources</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {news.sources.map((source, i) => (
                    <a 
                      key={i} 
                      href={source.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-800/50 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group"
                    >
                      <span className="text-xs text-slate-400 group-hover:text-blue-300 font-medium truncate pr-4">
                        {source.title || 'Source Link'}
                      </span>
                      <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-blue-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
