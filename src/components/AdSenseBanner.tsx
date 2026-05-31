/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ExternalLink, X, DollarSign, Coins } from 'lucide-react';

interface AdSenseBannerProps {
  onAdClicked: () => void;
  onAdImpression: () => void;
  isPremium: boolean;
}

interface AdCampaign {
  id: string;
  sponsorName: string;
  headline: string;
  subtext: string;
  imageUrl: string;
  actionText: string;
}

const mockCampaigns: AdCampaign[] = [
  {
    id: "camp-1",
    sponsorName: "MTN Uganda MoMo",
    headline: "Dial *165*5# to activate MoKash!",
    subtext: "Save money and get instant unsecured micro-loans directly from your mobile phone anytime, anywhere.",
    imageUrl: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=300&q=80",
    actionText: "Open MoKash Info"
  },
  {
    id: "camp-2",
    sponsorName: "Airtel Mobile Money",
    headline: "Pay your school fees with Airtel MoMopay!",
    subtext: "Dial *185# and select MoMopay merchant codes. Safe, secure, and earn cashbacks with double internet bundles.",
    imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=300&q=80",
    actionText: "Dial MoMopay"
  },
  {
    id: "camp-3",
    sponsorName: "SafeBoda Uganda",
    headline: "SafeBoda Cashless App - Ride Safe, Ride Smart!",
    subtext: "Navigate Kampala's traffic jams with safe trained drivers. Download SafeBoda today and get 20% off your first 5 cashless rides.",
    imageUrl: "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=300&q=80",
    actionText: "Download SafeBoda"
  },
  {
    id: "camp-4",
    sponsorName: "Uganda Breweries Limited",
    headline: "Sensational Local Beats Kampala Lounge",
    subtext: "Join the rooftop live music jams this Friday night opposite Entebbe Golf Club. Standard drinks and traditional dishes available.",
    imageUrl: "https://images.unsplash.com/photo-1543007630-9710e4200d2b?auto=format&fit=crop&w=300&q=80",
    actionText: "Reserve Table"
  }
];

export default function AdSenseBanner({
  onAdClicked,
  onAdImpression,
  isPremium
}: AdSenseBannerProps) {
  const [campaign, setCampaign] = useState<AdCampaign>(mockCampaigns[0]);
  const [clicked, setClicked] = useState(false);
  const [showInterstitial, setShowInterstitial] = useState(false);

  // Cycle ads every 10 seconds to generate more impressions
  useEffect(() => {
    if (isPremium) return;

    // Trigger initial impression
    onAdImpression();

    const interval = setInterval(() => {
      const nextIdx = Math.floor(Math.random() * mockCampaigns.length);
      setCampaign(mockCampaigns[nextIdx]);
      onAdImpression();
    }, 12000);

    return () => clearInterval(interval);
  }, [isPremium]);

  if (isPremium) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-2 border border-zinc-900 bg-zinc-950/20 text-center rounded-xl my-4 text-xs font-mono text-zinc-500">
        ✨ <strong>Premium Active:</strong> Under sponsorship guidelines, all integrated banner and popunder ads have been completely deactivated. Enjoy ad-free entertainment!
      </div>
    );
  }

  const handleInteraction = (e: React.MouseEvent) => {
    e.preventDefault();
    setClicked(true);
    setShowInterstitial(true);
    onAdClicked();
  };

  return (
    <div className="my-6 mx-auto max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border-2 border-dashed border-zinc-805 p-3.5 md:p-5 shadow-inner">
        
        {/* Ad Indicator Label */}
        <div className="absolute top-0 right-0 rounded-bl-xl bg-orange-500/10 px-2.5 py-0.5 border-l border-b border-orange-500/20">
          <span className="font-mono text-[9px] font-bold text-orange-400 uppercase tracking-wider">
            Sponsor Placement (Earns 180 UGX per click)
          </span>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          
          <div className="flex flex-col items-center gap-3.5 text-center md:flex-row md:text-left">
            {/* Sponsor image thumbnail */}
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 shadow">
              <img
                src={campaign.imageUrl}
                alt={campaign.sponsorName}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase text-amber-500">
                  {campaign.sponsorName}
                </span>
                <span className="rounded bg-zinc-800 px-1 py-0.1 font-mono text-[8px] tracking-tight text-zinc-400 uppercase">
                  Verified Sponsor
                </span>
              </div>
              <h4 className="font-sans text-sm font-bold text-white md:text-base leading-tight mt-0.5">
                {campaign.headline}
              </h4>
              <p className="mt-1 max-w-2xl text-xs text-zinc-450 leading-relaxed font-sans">
                {campaign.subtext}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center space-x-3 w-full md:w-auto justify-center">
            <button
              onClick={handleInteraction}
              className="cursor-pointer w-full md:w-auto flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-5.5 py-2 text-xs font-bold text-black shadow-lg shadow-amber-950/20 transition-all font-sans"
            >
              <span>{campaign.actionText}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* Dynamic Popunder interstitial emulation on click */}
      {showInterstitial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl relative">
            <button
              onClick={() => setShowInterstitial(false)}
              className="cursor-pointer absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 mx-auto mb-4 border border-emerald-500/20">
              <Coins className="h-6 w-6" />
            </div>

            <h3 className="font-sans text-lg font-bold text-white text-center">
              Ad Redirect Activated
            </h3>
            
            <p className="mt-2 text-xs text-zinc-400 text-center leading-relaxed">
              You are being redirected to our sponsor <strong>{campaign.sponsorName}</strong>. This click successfully completed, and the platform owner earned <strong>180 UGX</strong> in micro revenue!
            </p>

            <div className="mt-5 rounded-lg bg-zinc-900 border border-zinc-850 p-3.5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Camp ID</span>
                <span className="font-mono text-white text-[10px]">{campaign.id}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mt-2">
                <span>Sponsor Target</span>
                <span className="font-medium text-amber-400 text-[11px] truncate">{campaign.sponsorName} Promo</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mt-2">
                <span>Commission earned</span>
                <span className="font-mono text-emerald-400 text-xs font-bold font-mono">+180 UGX</span>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowInterstitial(false)}
                className="cursor-pointer w-full rounded-xl bg-zinc-900 hover:bg-zinc-850 py-2.5 text-xs font-medium text-zinc-300 transition-all"
              >
                Close Reward Window
              </button>
              <a
                href="https://www.mtn.co.ug"
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowInterstitial(false)}
                className="w-full text-center rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 text-xs font-bold text-black transition-all flex items-center justify-center gap-1.5"
              >
                Launch Sponsor Link
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
