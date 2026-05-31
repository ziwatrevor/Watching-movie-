/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Star, Bookmark, BookmarkCheck, PlayCircle } from 'lucide-react';
import { Movie } from '../types.js';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  isInWatchlist: boolean;
  onToggleWatchlist: (mId: string, e: React.MouseEvent) => void;
}

export default function MovieCard({
  movie,
  onSelect,
  isInWatchlist,
  onToggleWatchlist
}: MovieCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="group relative cursor-pointer overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800/80 transition-shadow duration-300 hover:shadow-xl hover:shadow-black/50 hover:border-zinc-700/85"
      onClick={() => onSelect(movie)}
    >
      {/* Aspect Ratio Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center transition-transform duration-500 scale-100 group-hover:scale-105"
          onError={(e) => {
            // High-quality fallback if manual image URL breaks
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80";
          }}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-95 transition-opacity" />

        {/* Play Icon Trigger on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="rounded-full bg-amber-500/90 p-4 shadow-xl shadow-amber-950/50 backdrop-blur-sm transition-transform duration-300 scale-90 group-hover:scale-100">
            <PlayCircle className="h-8 w-8 text-black" />
          </div>
        </div>

        {/* Top Floating Actions */}
        <div className="absolute top-3 right-3 z-10">
          <button
            onClick={(e) => onToggleWatchlist(movie.id, e)}
            className={`cursor-pointer flex h-9 w-9 items-center justify-center rounded-xl backdrop-blur-md transition-all ${
              isInWatchlist
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-950/30'
                : 'bg-black/60 text-zinc-300 hover:bg-black/80 hover:text-white border border-zinc-800'
            }`}
            title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
          >
            {isInWatchlist ? (
              <BookmarkCheck className="h-4.5 w-4.5" />
            ) : (
              <Bookmark className="h-4.5 w-4.5" />
            )}
          </button>
        </div>

        {/* Floating Release Year */}
        <div className="absolute bottom-3 left-3 rounded-md bg-zinc-950/80 border border-zinc-800/60 px-2 py-0.5 text-[10px] font-mono tracking-wider text-zinc-300 uppercase">
          {movie.releaseYear || "2026"}
        </div>
      </div>

      {/* Info Content Section */}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="truncate text-[10px] font-bold tracking-wider text-amber-500 uppercase font-mono">
            {movie.genre}
          </span>
          <div className="flex items-center space-x-1 text-amber-400 text-xs">
            <Star className="h-3 w-3 fill-amber-400" />
            <span className="font-mono font-bold leading-none">{movie.rating.toFixed(1)}</span>
          </div>
        </div>

        <h3 className="truncate text-sm font-bold text-white group-hover:text-amber-400 transition-colors duration-250">
          {movie.title}
        </h3>

        <p className="mt-1 font-mono text-[11px] text-zinc-500">
          {movie.episodes ? `${movie.episodes.length} Episodes` : movie.duration}
        </p>

        {/* Card short review counts */}
        <div className="mt-3 flex items-center justify-between border-t border-zinc-850 pt-2.5 text-[10px] text-zinc-500 font-mono">
          <span>{movie.reviews.length} Reviews</span>
          <span className="text-zinc-400 hover:underline">Stream now ➔</span>
        </div>
      </div>
    </motion.div>
  );
}
