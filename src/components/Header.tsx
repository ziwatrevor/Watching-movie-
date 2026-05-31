/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Film, User, Shield, BarChart3, Star, Sparkles, Smartphone, Download } from 'lucide-react';
import { UserWatchSession } from '../types.js';

interface HeaderProps {
  session: UserWatchSession;
  userEmail: string;
  setUserEmail: (email: string) => void;
  watchlistCount: number;
  showCreatorHub: boolean;
  setShowCreatorHub: (val: boolean) => void;
  onUpgradePrompt: () => void;
  activeTab: 'all' | 'watchlist';
  setActiveTab: (tab: 'all' | 'watchlist') => void;
  onShowInstallGuide: () => void;
}

export default function Header({
  session,
  userEmail,
  setUserEmail,
  watchlistCount,
  showCreatorHub,
  setShowCreatorHub,
  onUpgradePrompt,
  activeTab,
  setActiveTab,
  onShowInstallGuide
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3 select-none">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-400 via-amber-550 to-amber-600 shadow-lg shadow-amber-500/10 border border-amber-300/30 overflow-hidden group">
            {/* Ambient inner glow ring */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            
            {/* SVG custom Cinema Logo design */}
            <svg viewBox="0 0 24 24" fill="none" className="h-5.5 w-5.5 text-black" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" stroke="black" strokeWidth="2" strokeDasharray="3 2" />
              <path d="M10 8.5l5 3.5-5 3.5v-7z" fill="black" stroke="black" />
            </svg>
            
            {/* Real recording camera flash indicator */}
            <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-red-600 animate-ping" />
          </div>
          <div className="text-left">
            <h1 className="font-sans text-xl font-black tracking-tight text-white md:text-2xl leading-none flex items-center gap-1">
              2le <span className="bg-gradient-to-r from-amber-400 to-amber-500 bg-clip-text text-transparent">watch</span>
              <span className="text-[8px] tracking-normal font-mono font-bold bg-amber-500/15 text-amber-500 px-1 py-0.2 rounded border border-amber-500/30 uppercase">UG</span>
            </h1>
            <p className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest mt-1">Cinema Uganda</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden items-center space-x-1 rounded-lg bg-zinc-900/80 p-1 md:flex">
          <button
            onClick={() => setActiveTab('all')}
            className={`cursor-pointer rounded-md px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
              activeTab === 'all'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            All Movies
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            className="cursor-pointer relative rounded-md px-4 py-1.5 text-xs font-medium transition-all duration-200 text-zinc-400 hover:text-white"
          >
            <span className="flex items-center gap-1.5">
              Watchlist
              {watchlistCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {watchlistCount}
                </span>
              )}
            </span>
          </button>
        </div>

        {/* Actions Menu */}
        <div className="flex items-center space-x-3">
          {/* Download APK / PWA Install Button */}
          <button
            onClick={onShowInstallGuide}
            className="cursor-pointer flex items-center space-x-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black px-3 py-1.5 text-xs font-extrabold transition-all shadow-md shadow-amber-950/25"
            title="Download APK / Install onto Android Device"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden leading-none md:inline font-black uppercase tracking-tight">Download APK</span>
            <span className="inline md:hidden font-black">APK</span>
          </button>

          {/* Creator Hub Portal Switcher */}
          <button
            onClick={() => setShowCreatorHub(!showCreatorHub)}
            className={`cursor-pointer flex items-center space-x-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              showCreatorHub
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-950/40'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
            title="Manage uploads & check automated ad earnings"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Creator Earnings</span>
          </button>

          {/* User Watch Credits/Daily Limits */}
          <div className="flex items-center space-x-2 rounded-lg bg-zinc-900/85 px-3 py-1.5 border border-zinc-800">
            {session.hasStripePremium ? (
              <div className="flex items-center space-x-1 text-amber-400">
                <Shield className="h-3.5 w-3.5 fill-amber-400/20" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">Premium Ad-free</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono text-xs text-zinc-300">
                  Daily Free: <strong className="text-emerald-400">{session.dailyFreeViewsRemaining}</strong>/1
                </span>
                <button
                  onClick={onUpgradePrompt}
                  className="cursor-pointer flex items-center gap-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20 transition-all uppercase"
                >
                  <Sparkles className="h-2.5 w-2.5" /> Premium
                </button>
              </div>
            )}
          </div>

          {/* User Profile input */}
          <div className="flex items-center space-x-2 border-l border-zinc-800 pl-3">
            <User className="h-4 w-4 text-zinc-500" />
            <input
              type="email"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              className="w-28 rounded border border-zinc-800 bg-zinc-900/50 px-2 py-1 text-xs text-zinc-300 hover:border-zinc-700 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="Your email..."
              title="Change email to test mock profiles"
            />
          </div>
        </div>

      </div>

      {/* Mobile Nav Tabs */}
      <div className="flex border-t border-zinc-900 bg-zinc-950 px-4 py-2 md:hidden justify-center space-x-4">
        <button
          onClick={() => setActiveTab('all')}
          className={`cursor-pointer rounded px-3 py-1 text-xs font-semibold ${
            activeTab === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-500'
          }`}
        >
          All Movies
        </button>
        <button
          onClick={() => setActiveTab('watchlist')}
          className={`cursor-pointer rounded px-3 py-1 text-xs font-semibold flex items-center gap-1.5 ${
            activeTab === 'watchlist' ? 'bg-zinc-800 text-white' : 'text-zinc-500'
          }`}
        >
          Watchlist
          {watchlistCount > 0 && (
            <span className="rounded bg-red-600 px-1 py-0.2 text-[9px] text-white font-bold">
              {watchlistCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
