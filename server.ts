/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { Movie, Review, PaymentTransaction, Episode, CreatorStats } from './src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Load initial movies or read from disk
const MOVIES_FILE = path.join(process.cwd(), 'movies-data.json');
const STATS_FILE = path.join(process.cwd(), 'creator-stats.json');

const defaultMovies: Movie[] = [
  {
    id: "m-1",
    title: "Kampala Express",
    description: "An intense high-stakes action thriller set on the railway lines between Mombasa and Kampala. When a passenger train carrying a top-secret artifact is intercepted, a retired local commando must navigate high-tech mercenaries to protect his home city.",
    genre: "Action/Thriller",
    duration: "4 Episodes",
    posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
    trailerUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    rating: 4.8,
    releaseYear: "2026",
    isFeatured: true,
    episodes: [
      { id: "e-1-1", title: "Departure from Mombasa", duration: "18 mins", streamUrl: "https://www.w3schools.com/html/mov_bbb.mp4", episodeNumber: 1 },
      { id: "e-1-2", title: "The Rift Valley Standout", duration: "22 mins", streamUrl: "https://www.w3schools.com/html/movie.mp4", episodeNumber: 2 },
      { id: "e-1-3", title: "Border Crossing Chaos", duration: "25 mins", streamUrl: "https://www.w3schools.com/html/mov_bbb.mp4", episodeNumber: 3 },
      { id: "e-1-4", title: "Final Station: Kampala Central", duration: "30 mins", streamUrl: "https://www.w3schools.com/html/movie.mp4", episodeNumber: 4 }
    ],
    reviews: [
      { id: "r-1-1", userEmail: "vladimir@cinema.ug", rating: 5, comment: "Pure adrenaline! The local Ugandan landmarks look spectacular. Incredible production quality for a local thriller.", createdAt: "2026-05-30T10:00:00Z" },
      { id: "r-1-2", userEmail: "rose.namata@gmail.com", rating: 4, comment: "Excellent camera work and intense pacing. The MTN references and Kampala boda-boda fight scenes were so funny and real!", createdAt: "2026-05-31T15:20:00Z" }
    ]
  },
  {
    id: "m-2",
    title: "Pearl of Africa Nights",
    description: "A moving, romantic drama-comedy detailing the journey of a young, talented vocalist from the local islands of Lake Victoria, Kalangala, who travels to Entebbe to secure her family's music store legacy.",
    genre: "Drama/Romance",
    duration: "3 Episodes",
    posterUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80",
    trailerUrl: "https://www.w3schools.com/html/movie.mp4",
    rating: 4.6,
    releaseYear: "2025",
    episodes: [
      { id: "e-2-1", title: "Kalangala Sunrise", duration: "15 mins", streamUrl: "https://www.w3schools.com/html/movie.mp4", episodeNumber: 1 },
      { id: "e-2-2", title: "Nile Beats & Jazz Cafe", duration: "19 mins", streamUrl: "https://www.w3schools.com/html/mov_bbb.mp4", episodeNumber: 2 },
      { id: "e-2-3", title: "The Concert in Kampala", duration: "28 mins", streamUrl: "https://www.w3schools.com/html/movie.mp4", episodeNumber: 3 }
    ],
    reviews: [
      { id: "r-2-1", userEmail: "musicfanatic@gmail.com", rating: 5, comment: "The soundtrack is breathtaking. Uganda has so much hidden talent. Very warm and inspirational family story.", createdAt: "2026-05-28T08:45:00Z" }
    ]
  },
  {
    id: "m-3",
    title: "Ruwenzori Legacy",
    description: "An awe-inspiring adventure docu-series following a group of brave mountaineers climbing the snow-capped peaks of the Ruwenzori Mountains in Western Uganda. They fight intense storms and dangerous glaciers to solve an old geological mystery.",
    genre: "Adventure/Documentary",
    duration: "2 Episodes",
    posterUrl: "https://images.unsplash.com/photo-1460881680858-30d872d5b530?auto=format&fit=crop&w=800&q=80",
    trailerUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    rating: 4.9,
    releaseYear: "2025",
    episodes: [
      { id: "e-3-1", title: "Snow at the Equator", duration: "25 mins", streamUrl: "https://www.w3schools.com/html/mov_bbb.mp4", episodeNumber: 1 },
      { id: "e-3-2", title: "Summit of Margherita Dome", duration: "32 mins", streamUrl: "https://www.w3schools.com/html/movie.mp4", episodeNumber: 2 }
    ],
    reviews: []
  }
];

const defaultStats: CreatorStats = {
  totalAdImpressions: 1420,
  totalAdClicks: 84,
  totalStripeSubscriptions: 5,
  totalMobileMoneyTransactions: 12,
  earningsUGX: 184500, // Accumulated sum in UGX (approx $48 USD)
  earningsUSD: 48.50
};

// State caches
let cachedMovies: Movie[] = [];
let cachedStats: CreatorStats = { ...defaultStats };

// Initialize helper
function loadData() {
  try {
    if (fs.existsSync(MOVIES_FILE)) {
      cachedMovies = JSON.parse(fs.readFileSync(MOVIES_FILE, 'utf-8'));
    } else {
      cachedMovies = [...defaultMovies];
      fs.writeFileSync(MOVIES_FILE, JSON.stringify(cachedMovies, null, 2));
    }
  } catch (e) {
    console.error("Error reading movies-data.json, resetting to default:", e);
    cachedMovies = [...defaultMovies];
  }

  try {
    if (fs.existsSync(STATS_FILE)) {
      cachedStats = JSON.parse(fs.readFileSync(STATS_FILE, 'utf-8'));
    } else {
      cachedStats = { ...defaultStats };
      fs.writeFileSync(STATS_FILE, JSON.stringify(cachedStats, null, 2));
    }
  } catch (e) {
    console.error("Error reading creator-stats.json, resetting:", e);
    cachedStats = { ...defaultStats };
  }
}

function saveData() {
  try {
    fs.writeFileSync(MOVIES_FILE, JSON.stringify(cachedMovies, null, 2));
    fs.writeFileSync(STATS_FILE, JSON.stringify(cachedStats, null, 2));
  } catch (e) {
    console.error("Failed to write state files:", e);
  }
}

// Initial load
loadData();

// Watch statistics / persistent sessions on server
interface ServerSessionStore {
  [email: string]: {
    dailyFreeViewsRemaining: number;
    unlockedEpisodeIds: string[];
    hasStripePremium: boolean;
    paymentHistory: PaymentTransaction[];
    lastStreamResetDate: string; // YYYY-MM-DD
  };
}

const userSessions: ServerSessionStore = {};

function getOrCreateSession(email: string) {
  const normalizedEmail = (email || 'anonymous@ugcinema.com').toLowerCase();
  const todayStr = new Date().toISOString().split('T')[0];

  if (!userSessions[normalizedEmail]) {
    userSessions[normalizedEmail] = {
      dailyFreeViewsRemaining: 1, // 1 free episode per day configuration!
      unlockedEpisodeIds: [],
      hasStripePremium: false,
      paymentHistory: [],
      lastStreamResetDate: todayStr
    };
  } else {
    // Reset watch count if it's a new day
    if (userSessions[normalizedEmail].lastStreamResetDate !== todayStr) {
      userSessions[normalizedEmail].dailyFreeViewsRemaining = 1;
      userSessions[normalizedEmail].lastStreamResetDate = todayStr;
    }
  }
  return userSessions[normalizedEmail];
}

/* ================== API ENDPOINTS ================== */

// 1. Get stats
app.get('/api/creator/stats', (req, res) => {
  res.json(cachedStats);
});

// Reset simulation stats (useful reward showcase)
app.post('/api/creator/reset', (req, res) => {
  cachedStats = {
    totalAdImpressions: 0,
    totalAdClicks: 0,
    totalStripeSubscriptions: 0,
    totalMobileMoneyTransactions: 0,
    earningsUGX: 0,
    earningsUSD: 0
  };
  saveData();
  res.json(cachedStats);
});

// 2. Track Ads Impressions/Clicks
app.post('/api/ads/impression', (req, res) => {
  cachedStats.totalAdImpressions += 1;
  // Earn 5 UGX (~$0.0013 USD) per impression
  cachedStats.earningsUGX += 5;
  cachedStats.earningsUSD = Math.round((cachedStats.earningsUGX / 3800) * 100) / 100;
  saveData();
  res.json({ success: true, stats: cachedStats });
});

app.post('/api/ads/click', (req, res) => {
  cachedStats.totalAdClicks += 1;
  // Earn 180 UGX (~$0.05 USD) per click!
  cachedStats.earningsUGX += 180;
  cachedStats.earningsUSD = Math.round((cachedStats.earningsUGX / 3800) * 100) / 100;
  saveData();
  res.json({ success: true, rewardUGX: 180, stats: cachedStats });
});

// 3. Movies database
app.get('/api/movies', (req, res) => {
  res.json(cachedMovies);
});

// 4. Upload/Create custom movie
app.post('/api/movies', (req, res) => {
  const { title, description, genre, duration, posterUrl, trailerUrl, releaseYear, episodes } = req.body;
  if (!title || !description || !genre) {
    return res.status(400).json({ error: "Missing required movie parameters." });
  }

  const generatedId = "m-" + Date.now();
  const formattedEpisodes: Episode[] = (episodes || []).map((ep: any, index: number) => ({
    id: ep.id || `e-${generatedId}-${index + 1}`,
    title: ep.title || `Episode ${index + 1}`,
    duration: ep.duration || "20 mins",
    streamUrl: ep.streamUrl || "https://www.w3schools.com/html/movie.mp4",
    episodeNumber: index + 1
  }));

  // Default trailer URL if empty
  const formattedTrailerUrl = trailerUrl || "https://www.w3schools.com/html/mov_bbb.mp4";

  // Provide high-quality Fallback posters from Unsplash according to genre
  let formattedPoster = posterUrl;
  if (!formattedPoster || !formattedPoster.startsWith('http')) {
    if (genre.toLowerCase().includes('action')) {
      formattedPoster = "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80";
    } else if (genre.toLowerCase().includes('documentary')) {
      formattedPoster = "https://images.unsplash.com/photo-1542204172-e7052809a1a1?auto=format&fit=crop&w=800&q=80";
    } else {
      formattedPoster = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80";
    }
  }

  const newMovie: Movie = {
    id: generatedId,
    title,
    description,
    genre,
    duration: formattedEpisodes.length > 0 ? `${formattedEpisodes.length} Episodes` : (duration || "1h 30m"),
    posterUrl: formattedPoster,
    trailerUrl: formattedTrailerUrl,
    rating: 5.0,
    releaseYear: releaseYear || "2026",
    episodes: formattedEpisodes,
    reviews: []
  };

  cachedMovies.unshift(newMovie);
  saveData();
  res.json({ success: true, movie: newMovie });
});

// 5. Submit Movie Review & Rating
app.post('/api/movies/:id/reviews', (req, res) => {
  const { id } = req.params;
  const { userEmail, rating, comment } = req.body;

  if (!userEmail || !rating || !comment) {
    return res.status(400).json({ error: "Please provide your email, rating (1-5), and written comment." });
  }

  const movie = cachedMovies.find(m => m.id === id);
  if (!movie) {
    return res.status(404).json({ error: "Movie not found" });
  }

  const newReview: Review = {
    id: "r-" + Date.now(),
    userEmail,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };

  movie.reviews.unshift(newReview);

  // Recalculate movie average rating
  const totalStars = movie.reviews.reduce((sum, r) => sum + r.rating, 0);
  movie.rating = Math.round((totalStars / movie.reviews.length) * 10) / 10;

  saveData();
  res.json({ success: true, review: newReview, updatedRating: movie.rating });
});

// 6. User Status Session (Limits, Premium, History)
app.get('/api/session', (req, res) => {
  const email = String(req.query.email || 'anonymous@ugcinema.com');
  const session = getOrCreateSession(email);
  res.json({
    email,
    dailyFreeViewsRemaining: session.dailyFreeViewsRemaining,
    unlockedEpisodeIds: session.unlockedEpisodeIds,
    hasStripePremium: session.hasStripePremium,
    paymentHistory: session.paymentHistory
  });
});

// 7. Watch Episode stream triggering (consumes daily balance or validates payment)
app.post('/api/session/watch', (req, res) => {
  const { email, episodeId } = req.body;
  if (!episodeId) {
    return res.status(400).json({ error: "Missing required episodeId." });
  }

  const session = getOrCreateSession(email);

  // If premium, always allow watching
  if (session.hasStripePremium) {
    return res.json({ allowed: true, reason: "premium_member", session });
  }

  // If already unlocked via pay-as-you-go (100 UGX premium stream)
  if (session.unlockedEpisodeIds.includes(episodeId)) {
    return res.json({ allowed: true, reason: "already_unlocked", session });
  }

  // If daily free slots available
  if (session.dailyFreeViewsRemaining > 0) {
    session.dailyFreeViewsRemaining -= 1;
    // Auto-unlock this specific episode for user in case they play/browse multiple times
    session.unlockedEpisodeIds.push(episodeId);
    return res.json({ allowed: true, reason: "free_daily_credit_used", session });
  }

  // No slots remaining, require 100 UGX micropay or Stripe premium
  res.json({
    allowed: false,
    reason: "limit_reached",
    message: "You have used your free daily episode slot. Unlock this episode now for 100 UGX or upgrade to Premium for infinite ad-free streaming.",
    session
  });
});

// 8. Stripe Subscription Simulated checkout Integration (Upgrades user to Premium for 11,000 UGX / ~$3)
app.post('/api/billing/stripe/checkout', (req, res) => {
  const { email, planName } = req.body;
  const session = getOrCreateSession(email);

  const txId = "stripe-tx-" + Math.floor(Math.random() * 100000);
  const paymentAmountUGX = 11000; // ~ $3.00 subscription cost

  const newTx: PaymentTransaction = {
    id: txId,
    amount: paymentAmountUGX,
    type: 'premium_subscription',
    timestamp: new Date().toISOString(),
    status: 'success', // simulated immediate card approval
    paymentMethod: 'stripe'
  };

  session.hasStripePremium = true;
  session.paymentHistory.unshift(newTx);

  // Earn money simulator update: Stripe transactions yield subscription earnings
  cachedStats.earningsUGX += paymentAmountUGX;
  cachedStats.totalStripeSubscriptions += 1;
  cachedStats.earningsUSD = Math.round((cachedStats.earningsUGX / 3800) * 100) / 100;

  saveData();
  res.json({ success: true, transaction: newTx, session });
});

// 9. Mobile Money USSD / Push Micro-payment Simulator (+256 749779445 for Uganda shillings)
// Pay 100 UGX to stream an extra episode
app.post('/api/billing/mobile-money/pay', (req, res) => {
  const { email, phoneNumber, episodeId, movieTitle, episodeTitle } = req.body;
  if (!phoneNumber || !episodeId) {
    return res.status(400).json({ error: "Missing required billing phone number or episodeId." });
  }

  const session = getOrCreateSession(email);
  const txId = "momo-tx-" + Math.floor(Math.random() * 100000);
  const amountUGX = 100; // 100 UGX for each additional episode!

  const newTx: PaymentTransaction = {
    id: txId,
    amount: amountUGX,
    type: 'single_episode_pay',
    timestamp: new Date().toISOString(),
    status: 'success', // Auto success for premium experience, displaying user's phone + Airtel/MTN merchant account
    paymentPhoneNumber: phoneNumber,
    paymentMethod: 'mobile_money',
    movieTitle: movieTitle || "Additional Movie",
    episodeTitle: episodeTitle || "Premium Episode"
  };

  // Unlock this episode!
  if (!session.unlockedEpisodeIds.includes(episodeId)) {
    session.unlockedEpisodeIds.push(episodeId);
  }
  session.paymentHistory.unshift(newTx);

  // Creator stats earnings
  cachedStats.earningsUGX += amountUGX;
  cachedStats.totalMobileMoneyTransactions += 1;
  cachedStats.earningsUSD = Math.round((cachedStats.earningsUGX / 3800) * 100) / 100;

  saveData();
  res.json({
    success: true,
    message: `Payment of 100 UGX processed successfully. Received on merchant account: +256 749779445`,
    transaction: newTx,
    session
  });
});

// Cancel subscription (for premium account downgrade state tests)
app.post('/api/session/downgrade', (req, res) => {
  const { email } = req.body;
  const session = getOrCreateSession(email);
  session.hasStripePremium = false;
  res.json({ success: true, session });
});

/* ================== VITE DEVELOPMENT SERVER SETUP ================== */

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[UG Cinema] Fullstack Server running at http://localhost:${PORT}`);
    console.log(`[Merchant Account] Payment Number: +256 749779445`);
  });
}

startServer();
