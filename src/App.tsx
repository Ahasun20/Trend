import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Globe, ArrowRight, Loader2, ExternalLink, History, Sparkles, TrendingUp, X, Command, ChevronRight, Copy, Download, Check, Trash2, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { performResearch, ResearchResult, getRelatedTopics, getTrendingTopics } from './services/geminiService';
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
  const [relatedTopics, setRelatedTopics] = useState<string[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load trending topics on mount
    const fetchTrending = async () => {
      const trending = await getTrendingTopics();
      setTrendingTopics(trending);
    };
    fetchTrending();

    // Load history from local storage
    const savedHistory = localStorage.getItem('trendpulse_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('trendpulse_history', JSON.stringify(history));
  }, [history]);

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setError(null);
    setResult(null);
    setRelatedTopics([]);
    
    try {
      const data = await performResearch(searchQuery);
      setResult(data);
      
      // Fetch related topics in background
      getRelatedTopics(data.text).then(setRelatedTopics);

      setHistory(prev => {
        const newHistory = [searchQuery, ...prev.filter(h => h !== searchQuery)];
        return newHistory.slice(0, 10);
      });
    } catch (err) {
      setError("Failed to fetch research data. Please try again.");
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadMarkdown = () => {
    if (!result) return;
    const blob = new Blob([result.text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `research-${query.toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('trendpulse_history');
  };

  useEffect(() => {
    if (result && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [result]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row grid-bg">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-72 flex-col border-r border-line bg-white/50 backdrop-blur-sm sticky top-0 h-screen">
        <div className="p-6 border-b border-line">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-accent" />
            <span className="font-serif italic font-bold text-xl tracking-tight">TrendPulse</span>
          </div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-ink/40">Intelligence Engine</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-8">
          {/* Recent Research */}
          <div>
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-[10px] font-mono uppercase tracking-widest text-ink/40">Recent Research</h3>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-[10px] font-mono text-ink/20 hover:text-red-500 transition-colors flex items-center gap-1">
                  <Trash2 className="w-2.5 h-2.5" />
                  CLEAR
                </button>
              )}
            </div>
            <div className="space-y-1">
              {history.length === 0 ? (
                <p className="px-2 text-sm text-ink/30 italic">No recent searches</p>
              ) : (
                history.map((h, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setQuery(h);
                      handleSearch(h);
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-ink/5 transition-colors text-left group"
                  >
                    <Search className="w-3.5 h-3.5 text-ink/20 group-hover:text-accent" />
                    <span className="text-sm text-ink/60 group-hover:text-ink truncate">{h}</span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Trending Now */}
          <div>
            <h3 className="text-[10px] font-mono uppercase tracking-widest text-ink/40 mb-4 px-2 flex items-center gap-2">
              <Zap className="w-3 h-3 text-amber-500" />
              Trending Now
            </h3>
            <div className="space-y-1">
              {trendingTopics.length === 0 ? (
                <div className="px-2 space-y-2">
                  {[1, 2, 3].map(i => <div key={i} className="h-4 bg-ink/5 rounded animate-pulse w-full" />)}
                </div>
              ) : (
                trendingTopics.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setQuery(s);
                      handleSearch(s);
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-ink/5 transition-colors text-left group"
                  >
                    <span className="text-xs text-ink/60 group-hover:text-ink line-clamp-2">{s}</span>
                    <ChevronRight className="w-3 h-3 text-ink/0 group-hover:text-ink/20 transition-all shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-line">
          <div className="p-3 rounded-xl bg-accent/5 border border-accent/10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs font-bold text-accent">Pro Tip</span>
            </div>
            <p className="text-[11px] text-accent/70 leading-relaxed">
              Use specific dates or regions for more targeted research results.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-line bg-white sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            <span className="font-serif italic font-bold text-lg tracking-tight">TrendPulse</span>
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 rounded-lg hover:bg-ink/5"
          >
            <History className="w-5 h-5 text-ink/60" />
          </button>
        </header>

        <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 md:py-16">
          {/* Hero Section - Only show if no result */}
          <AnimatePresence mode="wait">
            {!result && !isSearching && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center mb-16"
              >
                <h1 className="text-5xl md:text-8xl font-serif italic font-bold tracking-tighter mb-6">
                  Research <span className="text-accent">Redefined.</span>
                </h1>
                <p className="text-ink/50 text-xl max-w-2xl mx-auto font-light leading-relaxed">
                  Harness the power of Gemini 3 Flash with real-time Google Search grounding to uncover deep insights instantly.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search Section */}
          <div className={cn(
            "w-full transition-all duration-500 ease-in-out",
            result || isSearching ? "mb-12" : "mb-24"
          )}>
            <div className="relative group max-w-3xl mx-auto">
              <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                <Search className="w-6 h-6 text-ink/20 group-focus-within:text-accent transition-colors" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="What would you like to research today?"
                className="w-full pl-14 pr-36 py-6 bg-white border border-line rounded-3xl shadow-2xl shadow-ink/5 focus:outline-none focus:ring-4 focus:ring-accent/5 focus:border-accent transition-all text-xl font-light placeholder:text-ink/20"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md bg-ink/5 border border-ink/10 text-[10px] font-mono text-ink/30 mr-2">
                  <Command className="w-2.5 h-2.5" />
                  <span>ENTER</span>
                </div>
                <button
                  onClick={() => handleSearch()}
                  disabled={isSearching || !query.trim()}
                  className="px-6 py-3 bg-ink text-white rounded-2xl font-medium hover:bg-ink/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg shadow-ink/20"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isSearching ? 'Processing' : 'Analyze'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Results Area */}
          <div className="space-y-12" ref={scrollRef}>
            {isSearching && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-32 space-y-6"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-2 border-accent/10 border-t-accent rounded-full animate-spin" />
                  <Globe className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-accent animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="text-ink/60 font-serif italic text-xl mb-1">Synthesizing real-time data</p>
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-ink/30">Cross-referencing verified sources</p>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-center flex items-center justify-center gap-3"
              >
                <X className="w-5 h-5" />
                <span className="font-medium">{error}</span>
              </motion.div>
            )}

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-12"
              >
                {/* Main Content Card */}
                <div className="bg-white border border-line rounded-[2.5rem] shadow-2xl shadow-ink/5 overflow-hidden">
                  <div className="px-10 py-12">
                    <div className="flex items-center justify-between mb-10">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-serif italic font-bold tracking-tight">Executive Summary</h2>
                          <p className="text-[10px] font-mono uppercase tracking-widest text-ink/30">Intelligence Report &bull; {new Date().toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={copyToClipboard}
                          className="p-2.5 rounded-xl border border-line hover:bg-ink/5 transition-all text-ink/40 hover:text-ink flex items-center gap-2"
                          title="Copy to clipboard"
                        >
                          {copied ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
                          <span className="text-xs font-medium hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button 
                          onClick={downloadMarkdown}
                          className="p-2.5 rounded-xl border border-line hover:bg-ink/5 transition-all text-ink/40 hover:text-ink flex items-center gap-2"
                          title="Download as Markdown"
                        >
                          <Download className="w-4 h-4" />
                          <span className="text-xs font-medium hidden sm:inline">Export</span>
                        </button>
                      </div>
                    </div>

                    <div className="markdown-body prose prose-slate max-w-none">
                      <ReactMarkdown>{result.text}</ReactMarkdown>
                    </div>
                  </div>

                  {/* Sources Footer */}
                  {result.sources.length > 0 && (
                    <div className="px-10 py-10 bg-bg/50 border-t border-line">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xs font-mono uppercase tracking-widest text-ink/40 flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          Verified Grounding Sources
                        </h3>
                        <span className="px-2 py-1 rounded bg-accent/10 text-[10px] font-bold text-accent uppercase tracking-tighter">
                          {result.sources.length} Citations
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {result.sources.map((source, idx) => (
                          <a
                            key={idx}
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col p-4 rounded-2xl bg-white border border-line hover:border-accent/30 hover:shadow-xl transition-all"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="w-6 h-6 rounded bg-ink/5 flex items-center justify-center text-[10px] font-mono text-ink/40">
                                {idx + 1}
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 text-ink/10 group-hover:text-accent transition-colors" />
                            </div>
                            <span className="text-sm font-semibold text-ink/80 group-hover:text-accent line-clamp-2 leading-snug">
                              {source.title || "Untitled Source"}
                            </span>
                            <span className="mt-2 text-[10px] text-ink/30 truncate font-mono">
                              {new URL(source.uri).hostname}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Related Topics Section */}
                {relatedTopics.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <h3 className="text-xs font-mono uppercase tracking-widest text-ink/40 flex items-center gap-2 px-4">
                      <Sparkles className="w-4 h-4 text-accent" />
                      Deep Dive: Related Questions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {relatedTopics.map((topic, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setQuery(topic);
                            handleSearch(topic);
                          }}
                          className="flex items-center justify-between p-6 rounded-3xl bg-white border border-line hover:border-accent/20 hover:shadow-xl transition-all text-left group"
                        >
                          <span className="text-sm font-medium text-ink/70 group-hover:text-ink leading-relaxed pr-4">
                            {topic}
                          </span>
                          <ArrowRight className="w-4 h-4 text-ink/10 group-hover:text-accent transition-all shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Footer Action */}
                <div className="flex justify-center pb-12">
                  <button 
                    onClick={() => {
                      setResult(null);
                      setQuery('');
                      setRelatedTopics([]);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex items-center gap-2 px-6 py-3 rounded-full border border-line hover:bg-white transition-all text-sm font-medium text-ink/40 hover:text-ink"
                  >
                    Start New Research
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile History Drawer */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-ink/20 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed inset-y-0 right-0 w-80 bg-white z-[70] md:hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-line flex items-center justify-between">
                <h2 className="font-serif italic font-bold text-xl">History</h2>
                <div className="flex items-center gap-2">
                  {history.length > 0 && (
                    <button onClick={clearHistory} className="p-2 rounded-lg hover:bg-red-50 text-red-500">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                  <button onClick={() => setShowHistory(false)} className="p-2 rounded-lg hover:bg-ink/5">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <div>
                  <h3 className="text-[10px] font-mono uppercase tracking-widest text-ink/40 mb-4 px-2">Recent Research</h3>
                  <div className="space-y-1">
                    {history.length === 0 ? (
                      <p className="px-2 text-sm text-ink/30 italic">No recent searches</p>
                    ) : (
                      history.map((h, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setQuery(h);
                            handleSearch(h);
                            setShowHistory(false);
                          }}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-ink/5 transition-colors text-left group"
                        >
                          <Search className="w-4 h-4 text-ink/20 group-hover:text-accent" />
                          <span className="text-sm text-ink/60 group-hover:text-ink truncate">{h}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
