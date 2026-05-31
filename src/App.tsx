/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, PlusCircle, Search, Film, Calendar, Star, Bookmark, Play, AlertCircle, Coins, Heart, Compass, Smartphone, Download, ExternalLink, Copy, Check, X, Package } from 'lucide-react';
import { Movie, UserWatchSession, CreatorStats } from './types.js';
import Header from './components/Header.js';
import MovieCard from './components/MovieCard.js';
import MovieDetailModal from './components/MovieDetailModal.js';
import AdSenseBanner from './components/AdSenseBanner.js';
import CreatorHub from './components/CreatorHub.js';
import UploadMovieModal from './components/UploadMovieModal.js';

export default function App() {
  // Initialize user email with user metadata email context for a customized experience
  const [userEmail, setUserEmail] = useState('ziwatrevor8@gmail.com');
  const [viewMode, setViewMode] = useState<'android' | 'desktop'>('android');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [session, setSession] = useState<UserWatchSession>({
    dailyFreeViewsRemaining: 1,
    unlockedEpisodeIds: [],
    hasStripePremium: false,
    paymentHistory: []
  });
  const [creatorStats, setCreatorStats] = useState<CreatorStats>({
    totalAdImpressions: 0,
    totalAdClicks: 0,
    totalStripeSubscriptions: 0,
    totalMobileMoneyTransactions: 0,
    earningsUGX: 0,
    earningsUSD: 0
  });

  // Client layout filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [activeTab, setActiveTab] = useState<'all' | 'watchlist'>('all');
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);

  // Modal visual states
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreatorHub, setShowCreatorHub] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Load watchlist from browser localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('two_le_watch_watchlist');
      if (stored) {
        setWatchlistIds(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveWatchlist = (ids: string[]) => {
    setWatchlistIds(ids);
    try {
      localStorage.setItem('two_le_watch_watchlist', JSON.stringify(ids));
    } catch (e) {
      console.error(e);
    }
  };

  const toggleWatchlistId = (movieId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation(); // prevent card opening
    }
    const idx = watchlistIds.indexOf(movieId);
    let updated: string[];
    if (idx !== -1) {
      updated = watchlistIds.filter(id => id !== movieId);
    } else {
      updated = [...watchlistIds, movieId];
    }
    saveWatchlist(updated);
  };

  // Synchronize server state
  const fetchMovies = async () => {
    try {
      const resp = await fetch('/api/movies');
      if (resp.ok) {
        const data = await resp.json();
        setMovies(data);
      }
    } catch (e) {
      console.error("Failed to load movies:", e);
    }
  };

  const fetchSession = async (email: string) => {
    try {
      const resp = await fetch(`/api/session?email=${encodeURIComponent(email)}`);
      if (resp.ok) {
        const data = await resp.json();
        setSession(data);
      }
    } catch (e) {
      console.error("Failed to load user watch session:", e);
    }
  };

  const fetchCreatorStats = async () => {
    try {
      const resp = await fetch('/api/creator/stats');
      if (resp.ok) {
        const data = await resp.json();
        setCreatorStats(data);
      }
    } catch (e) {
      console.error("Failed to fetch creator revenue:", e);
    }
  };

  useEffect(() => {
    fetchMovies();
    fetchCreatorStats();
  }, []);

  useEffect(() => {
    fetchSession(userEmail);
  }, [userEmail]);

  // Handle mock Ad components stats sync
  const handleAdImpression = async () => {
    if (session.hasStripePremium) return;
    try {
      const resp = await fetch('/api/ads/impression', { method: 'POST' });
      if (resp.ok) {
        const data = await resp.json();
        setCreatorStats(data.stats);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdClicked = async () => {
    if (session.hasStripePremium) return;
    try {
      const resp = await fetch('/api/ads/click', { method: 'POST' });
      if (resp.ok) {
        const data = await resp.json();
        setCreatorStats(data.stats);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle stats reset
  const handleResetStats = async () => {
    try {
      const resp = await fetch('/api/creator/reset', { method: 'POST' });
      if (resp.ok) {
        const data = await resp.json();
        setCreatorStats(data);
        // refresh session to ensure downgrade tests work cleanly
        await fetch(`/api/session/downgrade`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userEmail })
        });
        fetchSession(userEmail);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Refresh current user limits and keys
  const refreshUserSession = () => {
    fetchSession(userEmail);
    fetchCreatorStats();
  };

  // Upload dynamic film callback
  const handleNewMovieUploaded = (newMovie: Movie) => {
    setMovies((prev) => [newMovie, ...prev]);
    fetchCreatorStats();
  };

  // Filter computation logic
  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          movie.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          movie.genre.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGenre = selectedGenre === 'All' || movie.genre.toLowerCase().includes(selectedGenre.toLowerCase());
    const matchesTab = activeTab === 'all' || watchlistIds.includes(movie.id);

    return matchesSearch && matchesGenre && matchesTab;
  });

  // Featured header movie definition
  const featuredMovie = movies.find(m => m.isFeatured === true) || movies[0];

  const innerAppContent = (
    <div className="relative flex-1 flex flex-col text-left">
      {/* Top Header navbar and alerts */}
      <Header
        session={session}
        userEmail={userEmail}
        setUserEmail={setUserEmail}
        watchlistCount={watchlistIds.length}
        showCreatorHub={showCreatorHub}
        setShowCreatorHub={setShowCreatorHub}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onShowInstallGuide={() => setShowInstallGuide(true)}
        onUpgradePrompt={() => {
          // If they click Premium on navbar, launch first movie to show paywall immediately
          if (movies.length > 0) {
            setSelectedMovie(movies[0]);
          }
        }}
      />

      {/* Ads notice spacing integration */}
      <AdSenseBanner
        onAdClicked={handleAdClicked}
        onAdImpression={handleAdImpression}
        isPremium={session.hasStripePremium}
      />

      {showCreatorHub ? (
        /* Creator panel view */
        <CreatorHub
          stats={creatorStats}
          onResetStats={handleResetStats}
          transactions={session.paymentHistory}
        />
      ) : (
        /* Regular User application screen layout */
        <main className="mx-auto max-w-7xl px-4 py-3 md:px-6 w-full relative">
          
          {/* FEATURED MOVIE HERO SECTION */}
          {featuredMovie && activeTab === 'all' && (
            <div className="relative mb-10 overflow-hidden rounded-3xl border border-zinc-850 bg-black w-full">
              {/* Back backdrop styling */}
              <div className="absolute inset-0">
                <img
                  src={featuredMovie.posterUrl}
                  alt={featuredMovie.title}
                  className="h-full w-full object-cover opacity-30 select-none scale-102 blur-[2px]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/40 to-transparent" />
              </div>

              {/* Text metadata */}
              <div className="relative z-10 px-6 py-12 md:px-12 md:py-20 max-w-2xl text-left space-y-5">
                <div className="flex items-center space-x-2">
                  <span className="flex h-5 items-center justify-center rounded-md bg-amber-500/20 px-2.5 py-0.5 text-[9px] font-mono font-bold text-amber-400 border border-amber-500/30 uppercase tracking-widest leading-none">
                    ⭐ TOP HIT
                  </span>
                  <span className="font-mono text-xs text-zinc-350">Featured Release Series</span>
                </div>

                <h2 className="font-sans text-3xl font-black text-white md:text-5xl leading-none tracking-tight">
                  {featuredMovie.title}
                </h2>

                <p className="text-zinc-350 text-xs md:text-sm leading-relaxed max-w-lg">
                  {featuredMovie.description}
                </p>

                {/* Hero Controls */}
                <div className="pt-4 flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => setSelectedMovie(featuredMovie)}
                    className="cursor-pointer flex items-center space-x-2 rounded-xl bg-amber-500 hover:bg-amber-400 px-6.5 py-3 text-xs font-bold text-black shadow-lg shadow-amber-950/20 transition-all uppercase"
                  >
                    <Play className="h-4 w-4 fill-black" />
                    <span>Watch Now</span>
                  </button>

                  <button
                    onClick={() => toggleWatchlistId(featuredMovie.id)}
                    className={`cursor-pointer flex items-center space-x-2 rounded-xl px-5 py-3 text-xs font-bold border transition-all uppercase ${
                      watchlistIds.includes(featuredMovie.id)
                        ? 'bg-amber-500/10 text-amber-450 border-amber-500/30'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" />
                    <span>{watchlistIds.includes(featuredMovie.id) ? 'Saved' : 'Watchlist'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STREAM EXPLORER SEARCH & CONTROLS INTERFACES */}
          <div className="mb-8 rounded-2xl bg-zinc-900/45 border border-zinc-900 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search filter input */}
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-550" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies, genres, local actors..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 pl-11 pr-4 py-2.5 text-xs text-zinc-300 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all font-sans"
              />
            </div>

            {/* Select tags carousel or Cancel buttons */}
            <div className="flex flex-wrap items-center justify-end gap-3 w-full md:w-auto">
              
              <div className="flex items-center space-x-1 border border-zinc-800 p-1 rounded-lg bg-zinc-950/80">
                {['All', 'Action', 'Drama', 'Adventure', 'Sci-Fi'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGenre(g)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-[10px] font-semibold transition-all ${
                      selectedGenre === g
                        ? 'bg-zinc-805 text-white'
                        : 'text-zinc-500 hover:text-zinc-350'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              {/* Push Action triggering Film Upload Drawer */}
              <button
                onClick={() => setShowUploadModal(true)}
                className="cursor-pointer flex items-center space-x-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-4 py-2 text-xs font-bold text-black shadow-md shadow-amber-950/20 transition-all hover:scale-[1.02]"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Publish Film</span>
              </button>

            </div>
          </div>

          {/* ACTIVE GRID HEADINGS */}
          <div className="mb-6 flex items-center justify-between text-left">
            <div>
              <h3 className="font-sans text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
                <Compass className="h-4.5 w-4.5 text-amber-500" /> 
                {activeTab === 'watchlist' ? 'Your Personal Watchlist' : 'Browse Featured Cinema'}
              </h3>
              <p className="font-mono text-[10px] text-zinc-550 uppercase">
                {activeTab === 'watchlist' ? `${watchlistIds.length} titles saved` : `${filteredMovies.length} results returned`}
              </p>
            </div>
            
            {activeTab === 'watchlist' && watchlistIds.length > 0 && (
              <button
                onClick={() => saveWatchlist([])}
                className="cursor-pointer text-[10px] text-zinc-500 hover:text-red-400 font-mono transition-colors uppercase font-bold"
              >
                Clear all
              </button>
            )}
          </div>

          {/* LIST ITEMS GRID */}
          {filteredMovies.length === 0 ? (
            <div className="rounded-3xl border border-zinc-900 bg-zinc-900/20 py-16 text-center text-xs text-zinc-500 max-w-sm mx-auto leading-normal">
              <Film className="h-8 w-8 mx-auto mb-3 text-zinc-750 animate-pulse" />
              {activeTab === 'watchlist' ? (
                <span>
                  Your watchlist is empty. Explore and click <strong>"Add to Watchlist"</strong> badge over films to save them here!
                </span>
              ) : (
                <span>
                  No cinematic results found matching <strong>"{searchQuery || selectedGenre}"</strong>. Try checking your keyword spellings or publish a custom movie record above!
                </span>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {filteredMovies.map((movie) => {
                const Card = MovieCard as any;
                return (
                  <Card
                    key={movie.id}
                    movie={movie}
                    onSelect={(m: Movie) => setSelectedMovie(m)}
                    isInWatchlist={watchlistIds.includes(movie.id)}
                    onToggleWatchlist={(mId: string, e: any) => toggleWatchlistId(mId, e)}
                  />
                );
              })}
            </div>
          )}

        </main>
      )}

      {/* GLOBAL CINEMATIC FOOTER DECORATION */}
      <footer className="mt-20 border-t border-zinc-900 bg-zinc-950 py-10 text-center font-sans space-y-3.5 w-full">
        <div className="flex flex-col sm:flex-row justify-center items-center gap-2 text-zinc-550 text-xs">
          <span>2le watch Premium Stream Platform</span>
          <span className="hidden sm:inline h-1 w-1 rounded-full bg-zinc-750" />
          <span>Payment Number: <strong className="text-amber-500 font-mono font-bold">+256 749779445</strong></span>
        </div>
        <p className="font-mono text-[9px] text-zinc-650 uppercase tracking-widest leading-none">
          © 2026 2le watch Inc. Kampala, Uganda. All Rights Reserved.
        </p>
      </footer>

      {/* COMPONENT DRAWER INJECTIONS */}
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          session={session}
          userEmail={userEmail}
          onRefreshSession={refreshUserSession}
          isInWatchlist={watchlistIds.includes(selectedMovie.id)}
          onToggleWatchlist={() => toggleWatchlistId(selectedMovie.id)}
          onAdImpression={handleAdImpression}
        />
      )}

      {showUploadModal && (
        <UploadMovieModal
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={handleNewMovieUploaded}
        />
      )}

      {showInstallGuide && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/95 p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-zinc-850 bg-zinc-950 p-6 md:p-8 shadow-2xl animate-in fade-in duration-200">
            <button
              onClick={() => {
                setShowInstallGuide(false);
                setCopiedLink(false);
              }}
              className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-550 shadow-inner">
                <Smartphone className="h-7 w-7" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-black text-white">Get 2le watch on Android</h3>
                <p className="text-xs text-zinc-450 mt-1">Official high-performance movie platform in Uganda</p>
              </div>
            </div>

            <div className="mt-6 space-y-5 text-left">
              {/* Option 1: PWA Installation */}
              <div className="rounded-2xl border border-zinc-900 bg-zinc-900/35 p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-550 text-black text-[10px] font-black">1</span>
                  <h4 className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-wider">Instant Mobile Web App (PWA)</h4>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                  The application is compiled as a server-side high-fidelity standard Progressive Web Application (PWA). You do not need to download an untrusted external `.apk` file from standard stores!
                </p>
                
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between rounded-xl bg-zinc-950 border border-zinc-900 p-2 text-xs">
                    <span className="text-[10px] font-mono text-zinc-550 truncate max-w-[210px] select-all">https://ais-pre-ediavzlrjeevpdrtxlo2ug-56935169414.europe-west1.run.app</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText("https://ais-pre-ediavzlrjeevpdrtxlo2ug-56935169414.europe-west1.run.app");
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="cursor-pointer flex items-center space-x-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-bold border border-amber-500/20 text-[10px] px-2 py-0.8 rounded transition-all"
                    >
                      {copiedLink ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedLink ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  
                  <div className="space-y-1.5 text-[11px] text-zinc-400 pl-1 font-sans">
                    <p className="text-zinc-300 font-semibold font-sans">💡 Installation Guide steps:</p>
                    <ol className="list-decimal list-inside pl-1 space-y-1 text-zinc-450 text-[10.5px]">
                      <li>Open the link above in Chrome/Firefox or mobile browser.</li>
                      <li>Settings tap the <span className="font-bold text-zinc-300">"Options menu (three dots ⁝ )"</span>.</li>
                      <li>Select <strong className="text-zinc-200">"Add to Home Screen"</strong> or <strong className="text-zinc-200">"Install App"</strong>.</li>
                      <li>An app icon named <strong className="text-amber-500">2le watch</strong> will appear on your phone, launching full screen!</li>
                    </ol>
                  </div>
                </div>
              </div>

              {/* Option 2: Project files ZIP */}
              <div className="rounded-2xl border border-zinc-900 bg-zinc-900/35 p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-550 text-black text-[10px] font-black">2</span>
                  <h4 className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-wider">Download App Source Code Bundle</h4>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  To download full application files (React frontend + Express Backend with Stripe integrated) directly to your local system:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => {
                      try {
                        const fileContent = `2le watch - Video Streaming & Subscription App
========================================================================
Registered Kampala, Uganda line: +256 749779445
100 UGX premium surcharge per extra episode.
Integrated Stripe Checkout & automatic revenue ad systems.

LAUNCH DETAILS & LOCAL SETUP:
------------------------------------------------------------------------
1. Extract the package ZIP.
2. In terminal, run "npm install" at the project root directory.
3. Configure your secret Stripe & Gemini API key factors inside ".env".
4. Run "npm run dev" to spin up the local server.

Enjoy 2le watch!`;
                        const blob = new Blob([fileContent], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = "2le_watch_app_setup_guide.txt";
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="flex-1 cursor-pointer flex items-center justify-center space-x-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-[11px] font-semibold text-zinc-250 py-2.5 transition-all"
                  >
                    <Download className="h-3.5 w-3.5 text-zinc-455" />
                    <span>Download TXT Guideline</span>
                  </button>

                  <button
                    onClick={() => {
                      alert("To download the ENTIRE runnable source code folder as a ZIP file: Simply open the 'Settings menu' at the extreme top right in your AI Studio browser panel, then click 'Export App' -> 'Download ZIP'.");
                    }}
                    className="flex-1 cursor-pointer flex items-center justify-center space-x-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-[11px] font-black py-2.5 transition-all"
                  >
                    <Package className="h-3.5 w-3.5" />
                    <span>Full Codebase ZIP</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="text-[10px] text-zinc-650 font-mono uppercase tracking-widest">
                2le watch UG • Kampala, Uganda
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500 selection:text-black antialiased flex flex-col">
      {/* Visual Workspace Control HUD */}
      <div className="bg-zinc-90 w-full bg-zinc-900/90 border-b border-zinc-800/80 py-3 px-4 flex flex-col sm:flex-row items-center justify-between gap-4 select-none relative z-50 shrink-0 text-left">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-6.5 w-6.5 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-500 to-amber-600 text-black font-black text-xs leading-none shadow-md">2w</div>
          <div>
            <span className="font-sans text-xs font-bold text-zinc-200">2le Watch Application Console</span>
            <span className="hidden leading-none sm:inline font-mono text-[9px] text-zinc-500 uppercase ml-2.5 tracking-wider">Kampala, UG</span>
          </div>
        </div>

        {/* Dynamic Display Swapper */}
        <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-805 shrink-0">
          <button
            onClick={() => setViewMode('android')}
            className={`cursor-pointer flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all relative ${
              viewMode === 'android'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-md font-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>📱 Android View (Default)</span>
          </button>
          <button
            onClick={() => setViewMode('desktop')}
            className={`cursor-pointer flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
              viewMode === 'desktop'
                ? 'bg-zinc-800 text-white shadow-inner font-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>💻 Widescreen View</span>
          </button>
        </div>

        {/* Quick Merchant display tags */}
        <div className="hidden lg:flex items-center space-x-2.5 text-[11px] font-mono">
          <span className="text-zinc-500 uppercase">Payment line:</span>
          <span className="bg-zinc-950 px-2.5 py-1 rounded border border-zinc-850 text-amber-500 font-bold tracking-tight">+256 749779445</span>
        </div>
      </div>

      {viewMode === 'android' ? (
        /* Immersive High-Fidelity Android Bezel Simulator Layout */
        <div className="flex-1 w-full py-8 md:py-14 px-4 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black select-none relative min-h-[calc(100vh-60px)] overflow-y-auto">
          
          {/* Neon Glow backdrop aura behind phone body */}
          <div className="absolute h-[580px] w-[580px] rounded-full bg-amber-550/5 blur-[120px] pointer-events-none" />

          {/* Device Core Screen Frame (matches perfect Android aspect ratios) */}
          <div className="relative mx-auto rounded-[50px] border-[12px] border-zinc-800 bg-zinc-950 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.98)] ring-2 ring-zinc-700/60 overflow-hidden flex flex-col shrink-0" style={{ width: '412px', height: '840px' }}>
            
            {/* Front facing punch-hole camera lens */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 h-5 w-24 bg-black rounded-full z-50 flex items-center justify-between px-5">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-900 shadow-inner" />
              <div className="h-2 w-2 rounded-full bg-blue-950/80 border border-blue-900/35 relative">
                <span className="absolute inset-0.5 rounded-full bg-cyan-400/50 blur-[0.5px]" />
              </div>
            </div>

            {/* Android Status Bar */}
            <div className="h-8 bg-zinc-950 text-[10px] text-zinc-450 font-mono px-6 pt-2 select-none flex items-center justify-between relative z-40 shrink-0 border-b border-zinc-900/30">
              <span className="font-sans font-extrabold text-white text-[11px] leading-none mb-0.5">22:35</span>
              <span className="text-[10px] text-zinc-500 font-sans tracking-tight font-semibold">MTN-UG 5G</span>
              <div className="flex items-center space-x-1.5">
                <span className="text-[8px] bg-zinc-900 border border-zinc-850 px-1 py-0.2 rounded text-zinc-450 font-bold">VoLTE</span>
                <span className="text-emerald-500 text-xs">📶</span>
                <div className="h-3 w-5.5 bg-zinc-900 rounded-sm border border-zinc-800 p-0.5 flex items-center relative gap-0.5">
                  <div className="bg-emerald-500 h-full w-[80%] rounded-[1px]" />
                  <span className="absolute -right-0.5 top-0.8 h-1 w-0.5 bg-zinc-700 rounded-r" />
                </div>
              </div>
            </div>

            {/* Simulated Android Internal Viewport Screen (Elastic scroll area with the entire app) */}
            <div className="w-full bg-zinc-950 overflow-y-auto no-scrollbar relative flex-1" style={{ height: '776px' }}>
              {innerAppContent}
            </div>

            {/* Android Home Navigation Gesture pill */}
            <div className="h-6 bg-zinc-950 flex items-center justify-center select-none relative z-40 border-t border-zinc-900/40 shrink-0">
              <div className="h-1.5 w-28 bg-zinc-800 hover:bg-zinc-750 transition-colors rounded-full" />
            </div>

            {/* Simulated Physical Side buttons on outer frame */}
            <div className="absolute top-28 -right-[13px] h-12 w-[3px] bg-zinc-700 rounded-l" />
            <div className="absolute top-44 -right-[13px] h-20 w-[3px] bg-zinc-700 rounded-l cursor-pointer hover:bg-zinc-650" title="Power Key" />
            <div className="absolute top-44 -left-[13px] h-14 w-[3px] bg-zinc-700 rounded-r" />
            <div className="absolute top-60 -left-[13px] h-14 w-[3px] bg-zinc-700 rounded-r" />
          </div>

          {/* Interactive Under-phone accessory keys */}
          <div className="mt-5 flex gap-4">
            <div className="flex items-center space-x-2 rounded-xl bg-zinc-900/60 border border-zinc-850 px-3.5 py-1.5 text-[10px] font-mono text-zinc-500 uppercase">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Uganda Node Active</span>
            </div>
            
            <button 
              onClick={() => {
                alert("Simulating standard volume push (+1) on the Android simulator node!");
              }}
              className="cursor-pointer text-[10px] font-mono bg-zinc-900/40 hover:bg-zinc-805 border border-zinc-850 py-1.5 px-3 rounded-lg text-zinc-350 transition-all font-semibold uppercase"
            >
              🔊 Vol +
            </button>
            <button 
              onClick={() => {
                alert("Simulating standard volume decrease (-1) on the Android simulator node!");
              }}
              className="cursor-pointer text-[10px] font-mono bg-zinc-900/40 hover:bg-zinc-805 border border-zinc-850 py-1.5 px-3 rounded-lg text-zinc-350 transition-all font-semibold uppercase"
            >
              🔉 Vol -
            </button>
          </div>

        </div>
      ) : (
        /* Widescreen Desktop mode rendering */
        <div className="w-full relative min-h-[calc(100vh-60px)] flex flex-col text-left">
          {innerAppContent}
        </div>
      )}
    </div>
  );
}
