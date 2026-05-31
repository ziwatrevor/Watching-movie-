/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Clock, Star, MessageSquare, Plus, Check, Volume2, ShieldAlert, CreditCard, Sparkles, Send, Coins, PhoneCall, CheckCircle, Download } from 'lucide-react';
import { Movie, Episode, Review, UserWatchSession, PaymentTransaction } from '../types.js';

interface MovieDetailModalProps {
  movie: Movie;
  onClose: () => void;
  session: UserWatchSession;
  userEmail: string;
  onRefreshSession: () => void;
  isInWatchlist: boolean;
  onToggleWatchlist: () => void;
  onAdImpression: () => void;
}

export default function MovieDetailModal({
  movie,
  onClose,
  session,
  userEmail,
  onRefreshSession,
  isInWatchlist,
  onToggleWatchlist,
  onAdImpression
}: MovieDetailModalProps) {
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(movie.episodes[0] || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerProgress, setPlayerProgress] = useState(0);
  const [watchAllowed, setWatchAllowed] = useState<boolean | null>(null);
  const [watchDeniedMessage, setWatchDeniedMessage] = useState('');
  
  // Review writing state
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [localMovie, setLocalMovie] = useState<Movie>(movie);

  // Micropay / Subscription Trigger Drawer
  const [showPaymentGate, setShowPaymentGate] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'options' | 'mobile_money' | 'stripe' | 'success'>('options');
  const [momoNumber, setMomoNumber] = useState('+256 ');
  const [momoOperator, setMomoOperator] = useState<'mtn' | 'airtel'>('mtn');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [momoOtpSent, setMomoOtpSent] = useState(false);
  const [momoOtp, setMomoOtp] = useState('');

  // Download Simulation State
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [isDownloadComplete, setIsDownloadComplete] = useState(false);

  const handleDownload = () => {
    if (!session.hasStripePremium) {
      setWatchDeniedMessage("Downloading is an exclusive Premium privilege! Join premium to download all episodes for offline viewing.");
      setPaymentStep('options');
      setShowPaymentGate(true);
      return;
    }

    setDownloadProgress(0);
    setIsDownloadComplete(false);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 20) + 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setDownloadProgress(100);
        setIsDownloadComplete(true);

        try {
          const element = document.createElement("a");
          const file = new Blob([`Simulated premium offline streaming block for 2le watch. Movie: ${localMovie.title}, Episode: ${activeEpisode?.title || 'Episode 1'}. This file has been successfully downloaded with high-speed 1080p stream allocation under premium credentials. Thank you for using 2le watch!`], {type: 'text/plain'});
          element.href = URL.createObjectURL(file);
          element.download = `2le_watch_${localMovie.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${activeEpisode?.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'ep1'}.mp4.gdoc`;
          document.body.appendChild(element);
          element.click();
          document.body.removeChild(element);
        } catch (e) {
          console.error("Failed to trigger mock download:", e);
        }

        setTimeout(() => {
          setDownloadProgress(null);
          setIsDownloadComplete(false);
        }, 3050);
      } else {
        setDownloadProgress(progress);
      }
    }, 200);
  };

  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  // Sync state if movie prop changes
  useEffect(() => {
    setLocalMovie(movie);
    setActiveEpisode(movie.episodes[0] || null);
    setIsPlaying(false);
    setPlayerProgress(0);
    setWatchAllowed(null);
  }, [movie]);

  // Video progress generator simulation
  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        setPlayerProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            clearInterval(progressInterval.current!);
            return 100;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [isPlaying]);

  // Check watch limits when switching or playing an episode
  const handleSelectEpisode = async (episode: Episode) => {
    setIsPlaying(false);
    setPlayerProgress(0);
    setActiveEpisode(episode);
    setWatchAllowed(null);

    try {
      const response = await fetch('/api/session/watch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          episodeId: episode.id
        })
      });
      const data = await response.json();
      
      if (data.allowed) {
        setWatchAllowed(true);
      } else {
        setWatchAllowed(false);
        setWatchDeniedMessage(data.message);
        setShowPaymentGate(true);
        setPaymentStep('options');
      }
    } catch (err) {
      console.error("Watch authorization failed:", err);
      // fallback
      setWatchAllowed(true);
    }
  };

  const handlePlayClick = async () => {
    if (!activeEpisode) return;

    if (watchAllowed === true) {
      setIsPlaying(!isPlaying);
      return;
    }

    // Re-verify limits first
    try {
      const response = await fetch('/api/session/watch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          episodeId: activeEpisode.id
        })
      });
      const data = await response.json();
      
      if (data.allowed) {
        setWatchAllowed(true);
        setIsPlaying(true);
      } else {
        setWatchAllowed(false);
        setWatchDeniedMessage(data.message);
        setShowPaymentGate(true);
        setPaymentStep('options');
      }
    } catch (err) {
      setIsPlaying(true); // fault tolerant fallback
    }
  };

  // Submit dynamic user reviews
  const onSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setReviewSubmitting(true);
    setReviewSuccess(false);

    try {
      const response = await fetch(`/api/movies/${localMovie.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: userEmail || 'anonymous@ugcinema.com',
          rating: ratingInput,
          comment: commentInput
        })
      });
      const result = await response.json();
      if (result.success) {
        setCommentInput('');
        setReviewSuccess(true);
        
        // Update local movie reviews to dynamic review list immediately
        const updatedReviews = [result.review, ...localMovie.reviews];
        setLocalMovie({
          ...localMovie,
          reviews: updatedReviews,
          rating: result.updatedRating
        });
      }
    } catch (err) {
      console.error("Failed to upload review:", err);
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Pay 100 UGX via Ugandan Mobile Money
  const handleMobileMoneySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!momoNumber.trim()) return;
    setIsProcessingPayment(true);

    if (!momoOtpSent) {
      // Step 1: Simulate triggering MoMo USSD push OTP pin confirmation
      setTimeout(() => {
        setMomoOtpSent(true);
        setIsProcessingPayment(false);
      }, 1500);
      return;
    }

    // Step 2: process code verification and server subscription credits update
    try {
      const response = await fetch('/api/billing/mobile-money/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          phoneNumber: momoNumber,
          episodeId: activeEpisode?.id,
          movieTitle: localMovie.title,
          episodeTitle: activeEpisode?.title
        })
      });
      
      const result = await response.json();
      if (result.success) {
        setPaymentStep('success');
        setWatchAllowed(true);
        onRefreshSession();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Pay 11,000 UGX premium upgrade via Stripe Gateway Simulation
  const handleStripeCheckoutSim = async () => {
    setIsProcessingPayment(true);

    try {
      const response = await fetch('/api/billing/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          planName: 'Platinum Infinite Ad-Free'
        })
      });
      const result = await response.json();
      if (result.success) {
        setPaymentStep('success');
        setWatchAllowed(true);
        onRefreshSession();
        onAdImpression(); // trigger congrats refresh
      }
    } catch (err) {
      console.error("Stripe Checkout simulation error:", err);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/95 p-2 md:p-6 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden max-h-[96vh] flex flex-col">
        
        {/* Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-35 rounded-full bg-black/75 p-2 text-zinc-400 hover:text-white border border-zinc-800 transition-all hover:scale-105 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Content Scrolling Container */}
        <div className="overflow-y-auto flex-1">
          
          {/* Header Backdrop Banner layout */}
          <div className="relative h-60 md:h-80 w-full overflow-hidden bg-zinc-950">
            <img
              src={localMovie.posterUrl}
              alt={localMovie.title}
              className="absolute inset-x-0 bottom-0 top-0 h-full w-full object-cover opacity-35 filter blur-md"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />

            {/* Poster + Meta grid */}
            <div className="absolute inset-x-0 bottom-0 flex flex-col md:flex-row items-end gap-6 px-6 py-6 md:px-8">
              <div className="hidden md:block h-44 w-32 shrink-0 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl">
                <img
                  src={localMovie.posterUrl}
                  alt={localMovie.title}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex-1 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                    {localMovie.genre}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    {localMovie.releaseYear || "2026"}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-zinc-650" />
                  <span className="font-mono text-xs text-zinc-400">
                    {localMovie.duration}
                  </span>
                </div>

                <h2 className="mt-1.5 font-sans text-2xl font-black text-white md:text-4xl tracking-tight">
                  {localMovie.title}
                </h2>

                <p className="mt-3 text-xs md:text-sm text-zinc-300 max-w-3xl leading-relaxed">
                  {localMovie.description}
                </p>

                {/* Sub Meta Actions with Watchlist & Download */}
                <div className="mt-5 flex flex-wrap items-center gap-3 font-sans">
                  <div className="flex items-center space-x-1 rounded-lg bg-zinc-900 border border-zinc-800 py-1.5 px-3">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-mono text-xs font-bold text-white leading-none">
                      {localMovie.rating.toFixed(1)}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500 leading-none">
                      ({localMovie.reviews.length} reviews)
                    </span>
                  </div>

                  <button
                    onClick={onToggleWatchlist}
                    className={`cursor-pointer flex items-center space-x-1.5 rounded-lg px-4 py-2 text-xs font-semibold border transition-all ${
                      isInWatchlist
                        ? 'bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-950/20'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {isInWatchlist ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Saved to Watchlist</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add to Watchlist</span>
                      </>
                    )}
                  </button>

                  {/* Premium Download Interactive Button */}
                  {downloadProgress !== null ? (
                    <div className="flex items-center space-x-3 rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-2 text-xs text-zinc-350 font-mono">
                      <span className="animate-pulse flex h-2 w-2 rounded-full bg-amber-500" />
                      <span>{isDownloadComplete ? 'Downloaded! 🎉' : `Downloading: ${downloadProgress}%`}</span>
                      <div className="w-16 bg-zinc-800 h-1.5 rounded-full overflow-hidden relative">
                        <div className="bg-amber-400 h-full transition-all duration-150" style={{ width: `${downloadProgress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleDownload}
                      className={`cursor-pointer flex items-center space-x-1.5 rounded-lg px-4 py-2 text-xs font-semibold border transition-all ${
                        session.hasStripePremium
                          ? 'bg-zinc-900 text-amber-450 border-zinc-800 hover:bg-zinc-800 hover:text-amber-300 shadow-lg shadow-black/40'
                          : 'bg-zinc-900/40 text-zinc-400 hover:text-white border-zinc-800/80'
                      }`}
                      title={session.hasStripePremium ? "Download for offline streaming" : "Premium user download authorization needed"}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{session.hasStripePremium ? 'Download Offline' : 'Premium Download'}</span>
                      {!session.hasStripePremium && <Sparkles className="h-3 w-3 text-amber-400 fill-amber-400 shrink-0" />}
                    </button>
                  )}
                </div>

              </div>
            </div>
          </div>

          {/* Player section wrapper */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 md:p-8">
            
            {/* Cinematic Player + Episode Choice Column */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* VIDEO SIMULATOR STAGE */}
              <div className="relative aspect-video rounded-2xl border-2 border-zinc-850 bg-black overflow-hidden group">
                {watchAllowed === false ? (
                  /* Paywall block screen overlay */
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-950/95 p-6 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 mb-4 animate-bounce">
                      <ShieldAlert className="h-7 w-7" />
                    </div>
                    <h3 className="font-sans text-lg font-black text-white">Daily Stream Limit Reached</h3>
                    <p className="mt-2 text-xs text-zinc-400 max-w-sm leading-relaxed font-sans">
                      {watchDeniedMessage || "Each user receives 1 free episode block daily. Unlock instant view permissions over this episode for only 100 UGX or upgrade to Premium for infinite access."}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        onClick={() => {
                          setPaymentStep('mobile_money');
                          setShowPaymentGate(true);
                        }}
                        className="cursor-pointer rounded-xl bg-orange-600 hover:bg-orange-500 px-5 py-2.5 text-xs font-bold text-white flex items-center gap-1.5 shadow"
                      >
                        <Coins className="h-4 w-4" /> Pay 100 UGX (MoMoney)
                      </button>
                      <button
                        onClick={() => {
                          setPaymentStep('stripe');
                          setShowPaymentGate(true);
                        }}
                        className="cursor-pointer rounded-xl bg-amber-500 hover:bg-amber-400 px-5.5 py-2.5 text-xs font-black text-black flex items-center gap-1.5 shadow"
                      >
                        <CreditCard className="h-4 w-4" /> Stripe Premium $3
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Video preview scene */
                  <>
                    <video
                      key={activeEpisode?.id}
                      src={activeEpisode?.streamUrl || movie.trailerUrl}
                      className="h-full w-full object-cover"
                      playsInline
                      muted
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />

                    {/* Static video elements & Play Screen UI */}
                    {!isPlaying && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[1px] transition-all">
                        <button
                          onClick={handlePlayClick}
                          className="cursor-pointer flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-black shadow-2xl hover:scale-110 duration-200"
                        >
                          <Play className="h-7 w-7 fill-black ml-1" />
                        </button>
                      </div>
                    )}

                    {/* Bottom playback progression track */}
                    <div className="absolute bottom-4 inset-x-4 h-12 rounded-xl bg-zinc-950/80 border border-zinc-800/80 backdrop-blur px-4 flex items-center justify-between gap-4 z-10">
                      
                      <button
                        onClick={handlePlayClick}
                        className="cursor-pointer font-bold text-xs font-sans text-amber-400 hover:text-white transition-colors"
                      >
                        {isPlaying ? 'PAUSE' : 'PLAY STREAM'}
                      </button>

                      {/* Timeline progression track */}
                      <div className="flex-1 bg-zinc-800 h-1.5 rounded-full overflow-hidden relative">
                        <div
                          className="bg-amber-500 absolute top-0 left-0 bottom-0 transition-all duration-300"
                          style={{ width: `${playerProgress}%` }}
                        />
                      </div>

                      {/* Display duration indicator */}
                      <span className="font-mono text-[10px] text-zinc-400 flex items-center gap-1">
                        <Volume2 className="h-3 w-3 shrink-0" />
                        {activeEpisode ? activeEpisode.duration : "Simulated"}
                      </span>
                    </div>

                    {/* Toast active viewing display */}
                    <div className="absolute top-4 left-4 rounded-xl bg-zinc-950/80 border border-zinc-800/80 px-3 py-1 text-[10px] font-mono font-medium text-emerald-450 uppercase tracking-widest leading-none">
                      🔴 Stream active: {activeEpisode?.title || "Episode 1"}
                    </div>
                  </>
                )}
              </div>

              {/* Dynamic Payment Gate popup sheet wrapper inside detail */}
              {showPaymentGate && (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
                  <button
                    onClick={() => setShowPaymentGate(false)}
                    className="cursor-pointer absolute top-4 right-4 text-zinc-400 hover:text-white"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>

                  {paymentStep === 'options' && (
                    <div>
                      <h4 className="font-sans text-base font-bold text-white flex items-center gap-2">
                        <Coins className="h-4 w-4 text-amber-400" /> Options to Unlock Stream
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400 leading-relaxed font-sans">
                        Choose. Your transaction proceeds instantly, crediting the Merchant payment number.
                      </p>

                      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Option 1: 100 UGX additional Episode view */}
                        <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-4 flex flex-col justify-between hover:bg-orange-550/10 transition-colors">
                          <div>
                            <span className="font-mono text-[9px] font-black uppercase tracking-wider text-orange-400">Pay as you watch</span>
                            <h5 className="font-sans font-bold text-white text-sm mt-0.5">Pay 100 UGX</h5>
                            <p className="mt-1.5 text-zinc-450 font-sans text-[11px] leading-relaxed">
                              Unlock <strong>{activeEpisode?.title || "this specific episode"}</strong> only. Perfect for casual weekend watchers.
                            </p>
                          </div>
                          <button
                            onClick={() => setPaymentStep('mobile_money')}
                            className="cursor-pointer mt-4 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs py-2 w-full transition-colors font-sans"
                          >
                            Use Uganda Mobile Money
                          </button>
                        </div>

                        {/* Option 2: Platinum VIP Stripe sub */}
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 flex flex-col justify-between hover:bg-amber-550/10 transition-colors">
                          <div>
                            <span className="font-mono text-[9px] font-black uppercase tracking-wider text-amber-400">Platinum Premium</span>
                            <h5 className="font-sans font-bold text-white text-sm mt-0.5">11,000 UGX (~$3) / mo</h5>
                            <p className="mt-1.5 text-zinc-450 font-sans text-[11px] leading-relaxed">
                              Infinite streaming. Ad-free, instant movie uploads, and and priority Ugandan film studio access support.
                            </p>
                          </div>
                          <button
                            onClick={() => setPaymentStep('stripe')}
                            className="cursor-pointer mt-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-xs py-2 w-full transition-colors font-sans"
                          >
                            Stripe Credit Card Checkout
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentStep === 'mobile_money' && (
                    <form onSubmit={handleMobileMoneySubmit} className="space-y-4">
                      <div className="flex items-center space-x-2 text-zinc-200">
                        <PhoneCall className="h-4.5 w-4.5 text-orange-500" />
                        <h4 className="font-sans text-sm font-bold">Uganda Mobile Money Checkout</h4>
                      </div>
                      
                      {/* Merchant detail alert */}
                      <div className="rounded-lg bg-zinc-950/60 border border-zinc-850 p-3 font-mono text-xs text-zinc-400">
                        Merchant Account: <strong className="text-white">+256 749779445</strong>
                        <br />
                        Prompt value: <strong className="text-emerald-400">100 UGX</strong>
                        <br />
                        Episode: <span className="text-orange-400 font-sans">{activeEpisode?.title}</span>
                      </div>

                      {!momoOtpSent ? (
                        <>
                          <div>
                            <label className="block font-mono text-[10px] text-zinc-450 uppercase mb-1.5">Your Airtel/MTN Phone Number</label>
                            <input
                              type="text"
                              required
                              value={momoNumber}
                              onChange={(e) => setMomoNumber(e.target.value)}
                              placeholder="+256 7..."
                              className="w-full rounded-xl border border-zinc-850 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-300 font-mono focus:border-orange-500 focus:outline-none"
                            />
                          </div>

                          <div className="flex items-center gap-4 py-1">
                            <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                              <input
                                type="radio"
                                checked={momoOperator === 'mtn'}
                                onChange={() => setMomoOperator('mtn')}
                                className="accent-amber-500"
                              />
                              MTN Mobile Money
                            </label>
                            <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                              <input
                                type="radio"
                                checked={momoOperator === 'airtel'}
                                onChange={() => setMomoOperator('airtel')}
                                className="accent-red-500"
                              />
                              Airtel Money
                            </label>
                          </div>

                          <button
                            type="submit"
                            disabled={isProcessingPayment}
                            className="cursor-pointer rounded-xl bg-orange-600 hover:bg-orange-550 w-full py-2.5 text-xs font-bold text-white hover:shadow transition-all disabled:opacity-40"
                          >
                            {isProcessingPayment ? "Connecting Operator..." : "Trigger USSD Payment Prompt"}
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="rounded bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-[11px] text-amber-400">
                            📨 Simulated push notification sent to phone <strong>{momoNumber}</strong> connected to merchant payment address. Insert PIN code to authenticate.
                          </div>

                          <div>
                            <label className="block font-mono text-[10px] text-zinc-450 uppercase mb-1.5">USSD OTP / PIN code (Simulate)</label>
                            <input
                              type="password"
                              maxLength={6}
                              required
                              value={momoOtp}
                              onChange={(e) => setMomoOtp(e.target.value.replace(/\D/g, ''))}
                              placeholder="e.g. 1 2 3 4"
                              className="w-full text-center rounded-xl border border-zinc-850 bg-zinc-950 px-4 py-2.5 text-sm text-white tracking-widest font-mono focus:border-orange-500 focus:outline-none"
                            />
                          </div>

                          <div className="flex gap-2.5">
                            <button
                              type="button"
                              onClick={() => setMomoOtpSent(false)}
                              className="cursor-pointer w-1/3 rounded-xl bg-zinc-950 hover:bg-zinc-805 py-2.5 text-xs font-semibold text-zinc-400 transition-all border border-zinc-850"
                            >
                              Back
                            </button>
                            <button
                              type="submit"
                              disabled={isProcessingPayment || momoOtp.length < 4}
                              className="cursor-pointer flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white py-2.5 text-xs font-bold shadow transition-all disabled:opacity-40"
                            >
                              {isProcessingPayment ? "Verifying Transaction..." : "Complete 100 UGX Pay"}
                            </button>
                          </div>
                        </>
                      )}
                    </form>
                  )}

                  {paymentStep === 'stripe' && (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-zinc-200">
                        <CreditCard className="h-4.5 w-4.5 text-amber-500" />
                        <h4 className="font-sans text-sm font-bold">Stripe Premium Card Gateway</h4>
                      </div>

                      <div className="rounded-lg bg-zinc-950/60 border border-zinc-850 p-4 space-y-2 text-xs text-zinc-400">
                        <div className="flex justify-between">
                          <span>Service</span>
                          <strong className="text-white">Platinum VIP Subscription</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Billing terms</span>
                          <strong className="text-white">Recurring 11,000 UGX (~$3.00) / Month</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Secured by</span>
                          <span className="text-indigo-400 font-mono font-bold">STRIPE Standard</span>
                        </div>
                      </div>

                      <div className="rounded bg-indigo-500/10 border border-indigo-500/20 p-3 text-[11px] text-indigo-300 font-sans">
                        🔒 Test payment mode active. The platform is configured to process standard credits via server-side session checks automatically.
                      </div>

                      <button
                        onClick={handleStripeCheckoutSim}
                        disabled={isProcessingPayment}
                        className="cursor-pointer rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 w-full py-3 text-xs font-bold text-white shadow-xl transition-all disabled:opacity-40"
                      >
                        {isProcessingPayment ? "Contacting Stripe Gateway..." : "Proceed with Instant test Checkout ($3)"}
                      </button>
                    </div>
                  )}

                  {paymentStep === 'success' && (
                    <div className="text-center py-4 space-y-3">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle className="h-6 w-6" />
                      </div>
                      <h4 className="font-sans text-base font-bold text-white">Payment Received Successfully!</h4>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                        Funds were correctly recorded on our official Uganda payment account (+256 749779445). Enjoy watching the film!
                      </p>
                      
                      <button
                        onClick={() => {
                          setShowPaymentGate(false);
                          setIsPlaying(true);
                        }}
                        className="cursor-pointer rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs py-2 px-6 mt-2 transition-all"
                      >
                        Unlock & Resume Stream Player
                      </button>
                    </div>
                  )}

                </div>
              )}

              {/* Specific Movie Episodes Selection Table */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/15 p-5 md:p-6 text-left">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
                  <h3 className="font-sans text-sm font-bold text-white flex items-center gap-2">
                    <Clock className="h-4.5 w-4.5 text-amber-500" /> Choose Episode to Play
                  </h3>
                  <span className="font-mono text-[10px] text-zinc-500 uppercase">
                    {localMovie.episodes.length} playable videos
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {localMovie.episodes.map((ep, index) => {
                    const isSelected = activeEpisode?.id === ep.id;
                    const isUnlocked = session.hasStripePremium || session.unlockedEpisodeIds.includes(ep.id);
                    
                    return (
                      <button
                        key={ep.id}
                        onClick={() => handleSelectEpisode(ep)}
                        className={`cursor-pointer flex items-center justify-between rounded-xl px-4 py-3.5 text-left transition-all border ${
                          isSelected
                            ? 'bg-zinc-900 border-amber-500/50 shadow-md'
                            : 'bg-zinc-950/70 border-zinc-850 hover:bg-zinc-900 hover:border-zinc-750'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex h-7.5 w-7.5 items-center justify-center rounded-lg text-xs font-mono font-bold leading-none ${
                            isSelected
                              ? 'bg-amber-500 text-black'
                              : 'bg-zinc-900 text-zinc-450'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <h5 className={`font-sans text-xs font-bold truncate max-w-40 leading-tight ${
                              isSelected ? 'text-amber-400' : 'text-zinc-200'
                            }`}>
                              {ep.title}
                            </h5>
                            <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-tight">
                              {ep.duration} duration
                            </span>
                          </div>
                        </div>

                        {/* Unlocked status indicators */}
                        <div className="shrink-0 flex items-center space-x-1 font-mono text-[9px]">
                          {isUnlocked ? (
                            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-emerald-400 border border-emerald-500/20 text-[8px] uppercase font-bold">
                              Unlocked
                            </span>
                          ) : index === 0 && session.dailyFreeViewsRemaining > 0 ? (
                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-400 text-[8px] uppercase font-bold">
                              FREE Slot
                            </span>
                          ) : (
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-400 text-[8px] uppercase font-bold">
                              100 UGX
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Ratings & Interactive User Reviews Section */}
            <div className="space-y-6 text-left">
              
              {/* Average Stats Header Card */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 p">
                <h4 className="font-sans text-sm font-bold text-white">Viewer Overview</h4>
                
                <div className="flex items-baseline space-x-2 mt-2">
                  <span className="font-sans text-3xl font-black text-white">{localMovie.rating.toFixed(1)}</span>
                  <span className="font-mono text-xs text-zinc-500">out of 5.0 stars</span>
                </div>

                {/* Simulated progress stars counts */}
                <div className="mt-4 space-y-1.5 text-xs text-zinc-500 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-12">5 stars</span>
                    <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full w-4/5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-12">4 stars</span>
                    <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full w-1/5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* WRITE A REVIEW FORM */}
              <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 border">
                <h4 className="font-sans text-sm font-bold text-white mb-3">Post movie Review</h4>

                {reviewSuccess && (
                  <div className="mb-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-[11px] text-emerald-400 font-sans">
                    ✨ Your review successfully published! The average rating has been recalculated.
                  </div>
                )}

                <form onSubmit={onSubmitReview} className="space-y-3.5">
                  <div>
                    <label className="block font-mono text-[9px] text-zinc-450 uppercase mb-1">Select Rating Star</label>
                    <div className="flex items-center space-x-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingInput(star)}
                          className="cursor-pointer focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= ratingInput
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-zinc-700 hover:text-zinc-500'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[9px] text-zinc-455 uppercase mb-1">Your Written Review</label>
                    <textarea
                      required
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Share your absolute honest opinion about this movie settings, sound effects, or acting..."
                      rows={3}
                      className="w-full rounded-xl border border-zinc-850 bg-zinc-900/70 p-3 text-xs text-zinc-250 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewSubmitting || !commentInput.trim()}
                    className="cursor-pointer rounded-xl bg-zinc-900 hover:bg-zinc-800 w-full py-2.5 text-xs font-semibold text-amber-500 hover:text-amber-400 flex items-center justify-center gap-1.5 border border-zinc-850 disabled:opacity-30"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{reviewSubmitting ? "Uploading..." : "Publish Review"}</span>
                  </button>
                </form>
              </div>

              {/* CURRENT REVIEWS LIST */}
              <div className="space-y-3">
                <h4 className="font-sans text-xs font-bold font-mono uppercase text-zinc-450 tracking-wider">
                  Viewer Reviews ({localMovie.reviews.length})
                </h4>

                {localMovie.reviews.length === 0 ? (
                  <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-6 text-center text-xs text-zinc-500 leading-normal font-sans">
                    <MessageSquare className="h-5 w-5 mx-auto mb-2 text-zinc-700" />
                    No reviews published yet for this title. Be the first to express your feedback above!
                  </div>
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {localMovie.reviews.map((rev) => (
                      <div key={rev.id} className="rounded-xl border border-zinc-850 bg-zinc-900/30 p-4 border space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-zinc-300 font-sans" title={rev.userEmail}>
                            {rev.userEmail.split('@')[0]}
                          </span>
                          <div className="flex space-x-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-2.5 w-2.5 ${
                                  i < rev.rating
                                    ? 'fill-amber-450 text-amber-450'
                                    : 'text-zinc-800'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="font-sans text-xs text-zinc-400 leading-relaxed font-sans">
                          {rev.comment}
                        </p>

                        <div className="font-mono text-[9px] text-zinc-650 pt-1 text-right">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
