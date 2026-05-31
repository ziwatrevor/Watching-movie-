/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Coins, Image, MousePointer, AppWindow, RefreshCw, Layers, PhoneCall, Gift, CheckCircle } from 'lucide-react';
import { CreatorStats, PaymentTransaction } from '../types.js';

interface CreatorHubProps {
  stats: CreatorStats;
  onResetStats: () => void;
  transactions: PaymentTransaction[];
}

export default function CreatorHub({
  stats,
  onResetStats,
  transactions
}: CreatorHubProps) {
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const paymentNumber = "+256 749779445";

  const handleCopy = () => {
    navigator.clipboard.writeText(paymentNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const simulatedMomoTransactions = transactions.filter(tx => tx.paymentMethod === 'mobile_money');
  const simulatedStripeTransactions = transactions.filter(tx => tx.paymentMethod === 'stripe');

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      
      {/* Dashboard title banner layout */}
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-teal-950/40 to-zinc-950 border border-emerald-900/30 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5 text-left">
          <div className="flex items-center space-x-2 text-emerald-400">
            <BarChart3 className="h-5 w-5" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">Creator Center & Hub</span>
          </div>
          <h2 className="font-sans text-xl font-black text-white md:text-3xl tracking-tight">
            Revenue Generation Dashboard
          </h2>
          <p className="font-sans text-xs text-zinc-400 max-w-xl leading-relaxed">
            Monitor real-time monetized subscriptions (through Stripe setup) and microtransactions (100 UGX per additional stream) received on Ugandan operator line.
          </p>
        </div>

        <div className="flex items-center space-x-3.5 shrink-0">
          <button
            onClick={() => {
              setIsRefreshing(true);
              setTimeout(() => {
                setIsRefreshing(false);
              }, 800);
            }}
            className="cursor-pointer rounded-xl bg-zinc-900 hover:bg-zinc-805 p-3 text-zinc-400 hover:text-white border border-zinc-850"
            title="Refresh statistics"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
          
          <button
            onClick={onResetStats}
            className="cursor-pointer rounded-xl bg-red-950/20 hover:bg-red-950/55 text-red-400 hover:text-red-300 font-semibold px-4 py-2.5 text-xs border border-red-900/30 transition-all font-mono uppercase"
          >
            Reset Earnings Tracker
          </button>
        </div>
      </div>

      {/* Grid boxes metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        
        {/* Metric 1: Accumulated Wallets */}
        <div className="rounded-2xl border border-zinc-850 bg-zinc-900/25 p-5 text-left relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full -mr-6 -mt-6 transform transition-transform group-hover:scale-110" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Coins className="h-5 w-5" />
          </div>
          <span className="block font-mono text-[10px] uppercase font-bold text-zinc-500 mt-4">Platform Net Revenue</span>
          <p className="font-sans text-2xl font-black text-white mt-1 leading-none font-mono">
            {stats.earningsUGX.toLocaleString()} <span className="text-xs font-medium text-emerald-400">UGX</span>
          </p>
          <p className="text-[11px] text-zinc-400 font-mono mt-2">
            Converted: <strong className="text-white">${stats.earningsUSD.toFixed(2)} USD</strong> limit
          </p>
        </div>

        {/* Metric 2: AdSense Program placements */}
        <div className="rounded-2xl border border-zinc-850 bg-zinc-900/25 p-5 text-left relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-amber-500/5 rounded-full -mr-6 -mt-6 transform transition-transform group-hover:scale-110" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Image className="h-5 w-5" />
          </div>
          <span className="block font-mono text-[10px] uppercase font-bold text-zinc-500 mt-4">AdSense Impres. & Clicks</span>
          <p className="font-sans text-2xl font-black text-white mt-1 leading-none">
            {stats.totalAdImpressions} <span className="text-xs font-semibold text-zinc-500">Imp</span>
          </p>
          <p className="text-[11px] text-zinc-400 font-mono mt-2">
            Clicks: <strong className="text-amber-400">{stats.totalAdClicks}</strong> ({((stats.totalAdClicks / (stats.totalAdImpressions || 1)) * 100).toFixed(1)}% CTR)
          </p>
        </div>

        {/* Metric 3: Stripe premium recurring */}
        <div className="rounded-2xl border border-zinc-850 bg-zinc-900/25 p-5 text-left relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full -mr-6 -mt-6 transform transition-transform group-hover:scale-110" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-505/10 text-indigo-400 border border-indigo-505/20">
            <TrendingUp className="h-5 w-5" />
          </div>
          <span className="block font-mono text-[10px] uppercase font-bold text-zinc-500 mt-4">Stripe premium VIP Sub</span>
          <p className="font-sans text-2xl font-black text-white mt-1 leading-none">
            {stats.totalStripeSubscriptions} <span className="text-xs font-semibold text-zinc-550">Sales</span>
          </p>
          <p className="text-[11px] text-zinc-400 font-mono mt-2">
            Card Volume: <strong className="text-white">{(stats.totalStripeSubscriptions * 11000).toLocaleString()} UGX</strong>
          </p>
        </div>

        {/* Metric 4: Direct Mobile Money transactions */}
        <div className="rounded-2xl border border-zinc-850 bg-zinc-900/25 p-5 text-left relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-orange-500/5 rounded-full -mr-6 -mt-6 transform transition-transform group-hover:scale-110" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
            <PhoneCall className="h-5 w-5" />
          </div>
          <span className="block font-mono text-[10px] uppercase font-bold text-zinc-500 mt-4">MoMoney Payments (100 UGX)</span>
          <p className="font-sans text-2xl font-black text-white mt-1 leading-none">
            {stats.totalMobileMoneyTransactions} <span className="text-xs font-semibold text-zinc-550">Hits</span>
          </p>
          <p className="text-[11px] text-zinc-400 font-mono mt-2">
            Target lines: <strong className="text-orange-400">{paymentNumber}</strong>
          </p>
        </div>

      </div>

      {/* Detail list section split view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        
        {/* Payment Line & USSD manual guide for test verification */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/15 p-6 space-y-5">
            <div>
              <h3 className="font-sans text-sm font-bold text-white">Uganda Payment Config</h3>
              <p className="font-mono text-[9px] uppercase text-zinc-500">Destination Account Metadata</p>
            </div>

            <div className="rounded-xl bg-zinc-950 p-4 border border-zinc-850 space-y-3.5">
              <div>
                <span className="font-mono text-[9px] text-zinc-450 uppercase block">Active Operator Number</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono text-sm font-bold text-amber-500">{paymentNumber}</span>
                  <button
                    onClick={handleCopy}
                    className="cursor-pointer font-mono text-[10px] bg-zinc-900 hover:bg-zinc-800 px-2.5 py-1 rounded text-zinc-400 hover:text-white border border-zinc-850 transition-colors"
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
              
              <div className="border-t border-zinc-900 pt-3 flex justify-between">
                <div>
                  <span className="font-mono text-[9px] text-zinc-500 uppercase block">Simulate Merchant</span>
                  <span className="text-xs font-semibold text-zinc-350 font-sans">MTN MoMopay Uganda</span>
                </div>
                <div className="text-right">
                  <span className="font-mono text-[9px] text-zinc-500 uppercase block">Status</span>
                  <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Operational
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs text-zinc-400 space-y-3 leading-relaxed font-sans">
              <h4 className="font-bold text-zinc-200">How You Earn Money with this Setup:</h4>
              <p>
                1. <strong>Ad Revenue Module:</strong> Free viewers are presented with prominent, dynamic banner ads. Clicking these mock ads registers a click on this panel and increments your earnings wallet by <strong>180 UGX</strong>!
              </p>
              <p>
                2. <strong>Pay-Per-Episode Micro-billing:</strong> Casual users who exhaust their free daily stream limits pay a quick fee of <strong>100 UGX</strong> per additional video. Funds transfer configuration routes directly through <strong>{paymentNumber}</strong> database nodes.
              </p>
              <p>
                3. <strong>Stripe Recurring Subscriptions:</strong> Dedicated cinephiles can upgrade for <strong>11,000 UGX (~$3.00)</strong>/month. Credit card processing utilizes the Stripe sandbox framework, unlocking ad-free entertainment automatically.
              </p>
            </div>
          </div>

        </div>

        {/* Simulated payment audit logs */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/15 p-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-5">
            <div>
              <h3 className="font-sans text-sm font-bold text-white">Live Transactions Activity Log</h3>
              <p className="font-mono text-[9px] uppercase text-zinc-500">Audit trail of client payments sandbox</p>
            </div>
            <span className="rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
              {transactions.length} Total
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500 leading-normal">
              <RefreshCw className="h-7 w-7 mx-auto mb-3.5 text-zinc-750 animate-pulse" />
              There are no transaction logs recorded in this session yet.
              <br />
              Go watch a movie, execute a 100 UGX payment, click ads, or subscribe to fill this log sheet!
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {transactions.map((tx) => {
                const isMobileMoney = tx.paymentMethod === 'mobile_money';
                return (
                  <div key={tx.id} className="rounded-xl border border-zinc-850 bg-zinc-950 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase ${
                          isMobileMoney
                            ? 'bg-orange-500/15 text-orange-400 border border-orange-500/10'
                            : 'bg-indigo-505/15 text-indigo-400 border border-indigo-505/10'
                        }`}>
                          {tx.paymentMethod === 'stripe' ? 'STRIPE CARD' : 'MOBILE MONEY'}
                        </span>
                        
                        <span className="font-mono text-[10px] text-zinc-500">ID: {tx.id}</span>
                      </div>

                      <div className="text-xs text-zinc-300 font-sans">
                        {tx.type === 'premium_subscription' ? (
                          <span>Upgraded to <strong>Platinum VIP subscription</strong> plan</span>
                        ) : (
                          <span>Unlocked premium episode <strong className="text-orange-300">"{tx.episodeTitle}"</strong> for <strong>{tx.movieTitle}</strong></span>
                        )}
                      </div>

                      {tx.paymentPhoneNumber && (
                        <div className="text-[10px] font-mono text-zinc-500 uppercase leading-none mt-1">
                          Source Phone: <span className="text-zinc-300 font-bold">{tx.paymentPhoneNumber}</span>
                        </div>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-xs font-bold text-white block">
                        +{tx.amount.toLocaleString()} UGX
                      </span>
                      <span className="font-mono text-[9px] text-emerald-450 uppercase font-semibold block mt-1">
                        ● {tx.status || "success"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
