import React, { useState } from 'react';
import { Lead, ScrapeStatus } from './types';
import { searchLeads } from './services/geminiService';
import LeadCard from './components/LeadCard';
import { SearchIcon, RefreshIcon, FilterIcon, SparklesIcon } from './components/Icons';

function App() {
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('');
  const [status, setStatus] = useState<ScrapeStatus>(ScrapeStatus.IDLE);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim()) return;

    setStatus(ScrapeStatus.SEARCHING);
    setError(null);
    setLeads([]);

    try {
      const results = await searchLeads(category, country || 'Worldwide');
      setLeads(results);
      setStatus(ScrapeStatus.COMPLETED);
    } catch (err) {
      console.error(err);
      setError("Failed to scrape leads. Please check your API key or try again later.");
      setStatus(ScrapeStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white selection:bg-sky-500/30">
      
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-16 max-w-6xl">
        
        {/* Header */}
        <header className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-900/30 border border-sky-700/50 text-sky-300 text-xs font-medium tracking-wide">
            <SparklesIcon className="w-3 h-3" />
            <span>AI-POWERED OSINT SCRAPER</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">
            Find Your Next <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400">
              High-Ticket Client
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Scrape real-time freelance needs from Twitter, Reddit, and job boards. Filter by niche and location using Gemini AI.
          </p>
        </header>

        {/* Search Panel */}
        <div className="glass-panel p-6 md:p-8 rounded-2xl shadow-2xl mb-16 border-t border-sky-500/20">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            <div className="md:col-span-5 space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">
                Role / Category
              </label>
              <div className="relative">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Fullstack React Developer, 3D Artist..."
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="md:col-span-4 space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">
                Target Country
              </label>
              <div className="relative">
                <FilterIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. United States, Germany, Remote"
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="md:col-span-3 flex items-end">
              <button
                type="submit"
                disabled={status === ScrapeStatus.SEARCHING}
                className={`w-full h-[50px] rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
                  status === ScrapeStatus.SEARCHING
                    ? 'bg-slate-700 cursor-not-allowed'
                    : 'bg-gradient-to-r from-sky-500 to-blue-600 hover:shadow-sky-500/25'
                }`}
              >
                {status === ScrapeStatus.SEARCHING ? (
                  <>
                    <RefreshIcon className="w-5 h-5 animate-spin" />
                    Scraping...
                  </>
                ) : (
                  <>
                    <span>Start Scraping</span>
                    <SearchIcon className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Preset Filters / Quick Select */}
          <div className="mt-6 flex flex-wrap gap-2">
            {['React Frontend', 'Python Backend', 'UI/UX Design', 'Copywriting'].map((tag) => (
              <button
                key={tag}
                onClick={() => setCategory(tag)}
                className="px-3 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 text-xs text-slate-300 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Results Area */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="w-2 h-8 bg-sky-500 rounded-full"></span>
              Live Leads
              {leads.length > 0 && (
                <span className="text-sm font-normal text-slate-400 ml-2">({leads.length} found)</span>
              )}
            </h2>
            {status === ScrapeStatus.COMPLETED && (
                <span className="text-xs text-slate-500">Source: Google Search Index (Simulated)</span>
            )}
          </div>

          {status === ScrapeStatus.ERROR && (
            <div className="p-6 rounded-xl bg-red-900/20 border border-red-500/20 text-red-200 text-center">
              {error}
            </div>
          )}

          {status === ScrapeStatus.IDLE && leads.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl">
              <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <SearchIcon className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-500">Enter a category and country to start scraping leads.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {leads.map((lead) => (
                <LeadCard key={lead.id} lead={lead} />
             ))}
          </div>
          
          {status === ScrapeStatus.COMPLETED && leads.length === 0 && (
              <div className="text-center py-10 text-slate-500">
                  No leads found. Try broadening your search terms.
              </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
