import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Globe, ArrowRight, Loader2, ExternalLink, History, Sparkles, TrendingUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { performResearch, ResearchResult } from './services/geminiService';
import { cn } from './utils/cn';

const SUGGESTIONS = [
  "Latest breakthroughs in fusion energy",
  "Current state of the global semiconductor market",
  "Top travel trends for 2026",
  "Recent developments in AI regulations",
];

export default function App() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setError(null);
    setResult(null);
    
    try {
      const data = await performResearch(searchQuery);
      setResult(data);
      setHistory(prev => [searchQuery, ...prev.slice(0, 4)]);
    } catch (err) {
      setError("Failed to fetch research data. Please try again.");
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (result && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [result]);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12 md:py-24">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-4">
          <Sparkles className="w-3 h-3" />
          <span>Powered by Gemini 3 Flash & Google Search</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">
          Trend<span className="text-accent">Pulse</span>
        </h1>
        <p className="text-ink/60 text-lg max-w-2xl mx-auto">
          Deep-dive into any topic with real-time web grounding. Accurate, cited, and up-to-the-minute.
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div 
        layout
        className="w-full max-w-3xl relative z-10"
      >
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-ink/40 group-focus-within:text-accent transition-colors" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ask anything... 'What's happening in tech today?'"
            className="w-full pl-12 pr-32 py-5 bg-card border border-ink/10 rounded-2xl shadow-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-lg"
          />
          <button
            onClick={() => handleSearch()}
            disabled={isSearching || !query.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-ink text-white rounded-xl font-medium hover:bg-ink/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            <span>{isSearching ? 'Searching' : 'Research'}</span>
          </button>
        </div>

        {/* Suggestions */}
        <AnimatePresence>
          {!result && !isSearching && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-6 flex flex-wrap gap-2 justify-center"
            >
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setQuery(s);
                    handleSearch(s);
                  }}
                  className="px-4 py-2 rounded-full bg-ink/5 hover:bg-ink/10 text-sm text-ink/70 transition-colors border border-transparent hover:border-ink/10"
                >
                  {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results Area */}
      <div className="w-full max-w-4xl mt-16 space-y-8" ref={scrollRef}>
        {isSearching && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 space-y-4"
          >
            <div className="relative">
              <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
              <Globe className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-accent animate-pulse" />
            </div>
            <p className="text-ink/60 font-medium animate-pulse">Scanning the web for real-time data...</p>
          </motion.div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-center">
            {error}
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-ink/10 rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Result Header */}
            <div className="px-8 py-6 border-bottom border-ink/5 bg-bg/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-accent" />
                </div>
                <h2 className="font-bold text-xl">Research Summary</h2>
              </div>
              <div className="text-xs font-mono text-ink/40 uppercase tracking-widest">
                Verified Grounding
              </div>
            </div>

            {/* Result Content */}
            <div className="px-8 py-10">
              <div className="markdown-body prose prose-slate max-w-none">
                <ReactMarkdown>{result.text}</ReactMarkdown>
              </div>
            </div>

            {/* Sources */}
            {result.sources.length > 0 && (
              <div className="px-8 py-6 bg-bg/30 border-t border-ink/5">
                <h3 className="text-xs font-bold text-ink/40 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Globe className="w-3 h-3" />
                  Sources & Citations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.sources.map((source, idx) => (
                    <a
                      key={idx}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl bg-white border border-ink/5 hover:border-accent/30 hover:shadow-md transition-all group"
                    >
                      <span className="text-sm font-medium text-ink/70 truncate mr-4 group-hover:text-accent">
                        {source.title || source.uri}
                      </span>
                      <ExternalLink className="w-4 h-4 text-ink/20 group-hover:text-accent shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* History / Recent Searches */}
        {history.length > 0 && !isSearching && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pt-12 border-t border-ink/5"
          >
            <h3 className="text-sm font-bold text-ink/40 uppercase tracking-widest mb-6 flex items-center gap-2">
              <History className="w-4 h-4" />
              Recent Research
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setQuery(h);
                    handleSearch(h);
                  }}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-ink/5 hover:border-accent/20 hover:shadow-lg transition-all text-left group"
                >
                  <Search className="w-4 h-4 text-ink/20 group-hover:text-accent" />
                  <span className="text-sm font-medium text-ink/60 group-hover:text-ink truncate">{h}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-24 pb-8 text-center text-ink/30 text-xs font-mono uppercase tracking-widest">
        TrendPulse &copy; 2026 &bull; Real-time Intelligence
      </footer>
    </div>
  );
}
