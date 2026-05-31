/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Episode {
  id: string;
  title: string;
  duration: string;
  streamUrl: string; // Simulated video preview/interactive player
  episodeNumber: number;
}

export interface Review {
  id: string;
  userEmail: string;
  rating: number; // 1 to 5 stars
  comment: string;
  createdAt: string;
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  genre: string;
  duration: string;
  posterUrl: string;
  trailerUrl: string;
  rating: number; // calculated average rating
  releaseYear: string;
  isFeatured?: boolean;
  episodes: Episode[];
  reviews: Review[];
}

export interface PaymentTransaction {
  id: string;
  amount: number; // In UGX (e.g., 100 or 11000)
  type: 'premium_subscription' | 'single_episode_pay';
  timestamp: string;
  status: 'pending' | 'success' | 'failed';
  paymentPhoneNumber?: string;
  paymentMethod: 'mobile_money' | 'stripe';
  movieTitle?: string;
  episodeTitle?: string;
}

export interface UserWatchSession {
  dailyFreeViewsRemaining: number;
  unlockedEpisodeIds: string[]; // List of specific episodeId user paid 100 UGX for
  hasStripePremium: boolean;
  paymentHistory: PaymentTransaction[];
}

export interface AdSpot {
  id: string;
  type: 'banner' | 'interstitial' | 'sidebar';
  imageUrl: string;
  destUrl: string;
  sponsorName: string;
  costPerClickUGX: number;
}

export interface CreatorStats {
  totalAdImpressions: number;
  totalAdClicks: number;
  totalStripeSubscriptions: number;
  totalMobileMoneyTransactions: number;
  earningsUGX: number;
  earningsUSD: number;
}
