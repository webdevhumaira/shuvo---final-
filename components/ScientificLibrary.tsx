
import React, { useState, useEffect } from 'react';
import { Search, BookOpen, FileText, ExternalLink, FlaskConical, Calendar, User, Bookmark, Share2, ArrowRight, Globe, Database, Library, ChevronDown } from 'lucide-react';
import { fetchResearchArticles } from '../services/aiService';

interface ResearchArticle {
  id: string;
  title: string;
  journal: string;
  date: string;
  authors: string;
  summary: string;
  type: string;
  citationCount: string;
  url: string;
}

const TRENDING_TOPICS = [
  "Dengue Management", "Type 2 Diabetes", "Hypertension Guidelines", 
  "Vitamin D Deficiency", "Antibiotic Resistance"
];

export const ScientificLibrary = () => {
  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState<ResearchArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showFallback, setShowFallback] = useState(false);

  const performSearch = async (searchTerm: string) => {
    setLoading(true);
    setHasSearched(true);
    setShowFallback(false); // Reset fallback view on new search
    const results = await fetchResearchArticles(searchTerm);
    setArticles(results);
    setLoading(false);
  };

  // Initial load
  useEffect(() => {
    performSearch("Public Health");
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      performSearch(query);
    }
  };

  // Filter articles: Primary vs Fallback
  const primarySources = articles.filter(a => a.type !== 'Fallback Engine');
  const fallbackSources = articles.filter(a => a.type === 'Fallback Engine');

  return (
    <div className="space-y-8 pb-20">
      <header className="glass-panel p-8 rounded-[2.5rem] shadow-glass relative overflow-hidden border-white/60 dark:border-white/10">
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading flex items-center tracking-tight">
            <Library className="w-8 h-8 mr-4 text-primary-600 dark:text-white" />
            Global Research Gateway
          </h1>
          <p className="text-slate-600 dark:text-slate-300 font-medium mt-3 max-w-2xl leading-relaxed text-lg">
            Prioritized access to <strong>PubMed</strong>, <strong>ScienceDirect</strong>, and <strong>MDPI</strong>. 
            Secondary search engines available if needed.
          </p>

          <div className="mt-8 relative max-w-3xl">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-14 pr-20 py-5 glass-input bg-white/60 dark:bg-slate-800/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary-500/20 transition-all duration-300 shadow-sm text-lg font-bold border-2 border-transparent focus:border-primary-500/30"
              placeholder="Enter topic (e.g., 'Dengue Protocols')..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button 
              onClick={() => performSearch(query)}
              className="absolute right-2.5 top-2.5 bottom-2.5 aspect-square bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl flex items-center justify-center hover:bg-black dark:hover:bg-slate-200 transition-all shadow-lg hover:scale-105 active:scale-95 group"
            >
              <ArrowRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 items-center">
            <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mr-2">Trending:</span>
            {TRENDING_TOPICS.map(topic => (
              <button
                key={topic}
                onClick={() => {
                  setQuery(topic);
                  performSearch(topic);
                }}
                className="px-4 py-2 bg-white/40 dark:bg-white/10 border border-slate-200/50 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/20 hover:border-primary-500 hover:text-primary-700 dark:hover:text-white transition-all shadow-sm backdrop-blur-sm"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute top-0 right-0 -mt-4 -mr-4 opacity-5 dark:opacity-20">
            <Database className="w-80 h-80 text-slate-900 dark:text-white" />
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="glass-panel p-8 rounded-[2rem] h-48 animate-pulse border-white/40 dark:border-white/10">
              <div className="h-6 bg-slate-200/50 dark:bg-white/10 rounded w-1/2 mb-6"></div>
              <div className="h-4 bg-slate-200/50 dark:bg-white/10 rounded w-full mb-4"></div>
              <div className="h-4 bg-slate-200/50 dark:bg-white/10 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
            {hasSearched && (
                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400 px-2 font-semibold">
                    <span>Primary Databases</span>
                    <span className="flex items-center text-primary-700 dark:text-white"><FlaskConical className="w-4 h-4 mr-1.5" /> Verified Sources</span>
                </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {primarySources.map((article, idx) => (
                    <a 
                        key={idx} 
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-panel rounded-[2rem] border-white/60 dark:border-white/10 shadow-sm hover:shadow-glow transition-all duration-300 overflow-hidden group flex flex-col hover:-translate-y-1 cursor-pointer bg-white/40 dark:bg-white/5"
                    >
                        <div className="p-6 flex-1">
                            <div className="flex items-start justify-between mb-4">
                                 <div className="flex items-center space-x-2">
                                    <span className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest rounded-lg border backdrop-blur-sm ${
                                        article.id === 'pubmed' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                        article.id === 'sciencedirect' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                        article.id === 'mdpi' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                        article.id === 'cochrane' ? 'bg-teal-100 text-teal-700 border-teal-200' :
                                        'bg-slate-100 text-slate-700 border-slate-200'
                                    }`}>
                                        {article.type}
                                    </span>
                                 </div>
                                 <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-primary-600 dark:group-hover:text-white transition-colors" />
                            </div>

                            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white font-heading leading-tight mb-2 group-hover:text-primary-700 dark:group-hover:text-white transition-colors">
                                {article.title}
                            </h3>

                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-4">
                                {article.journal}
                            </p>

                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                {article.summary}
                            </p>
                        </div>
                        
                        <div className="bg-white/30 dark:bg-white/5 px-6 py-4 border-t border-white/30 dark:border-white/10 flex justify-between items-center backdrop-blur-md">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                {article.citationCount}
                            </span>
                            <span className="text-xs font-bold text-primary-700 dark:text-white flex items-center group-hover:translate-x-1 transition-transform">
                                Open Database <ArrowRight className="w-3 h-3 ml-1" />
                            </span>
                        </div>
                    </a>
                ))}
            </div>

            {/* Optional Google Scholar Fallback */}
            {fallbackSources.length > 0 && (
                <div className="pt-4 border-t border-dashed border-slate-200 dark:border-white/10">
                    {!showFallback ? (
                        <button 
                            onClick={() => setShowFallback(true)}
                            className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-bold text-sm flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                        >
                            <Search className="w-4 h-4 mr-2" /> Search Additional Sources (Google Scholar) <ChevronDown className="w-4 h-4 ml-2" />
                        </button>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-top-2 space-y-4">
                            <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest text-center mb-4">External Search Engines</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {fallbackSources.map((article, idx) => (
                                    <a 
                                        key={idx} 
                                        href={article.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="glass-panel rounded-[2rem] border-white/60 dark:border-white/10 p-6 hover:bg-white/60 dark:hover:bg-white/10 transition-all flex items-center justify-between group cursor-pointer"
                                    >
                                        <div>
                                            <h3 className="font-bold text-slate-900 dark:text-white">{article.title}</h3>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{article.summary}</p>
                                        </div>
                                        <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {articles.length === 0 && !loading && (
                <div className="text-center py-20 bg-white/30 dark:bg-white/5 rounded-[2.5rem] border border-dashed border-slate-300 dark:border-slate-700 glass-panel">
                    <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-500 dark:text-slate-400 font-semibold text-lg">No specific research found. Try a broader topic.</p>
                </div>
            )}
        </div>
      )}
    </div>
  );
};
