/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { X, Plus, Trash2, Film, Sparkles, AlertCircle, Upload, FileVideo, Image as ImageIcon } from 'lucide-react';
import { Movie, Episode } from '../types.js';

interface UploadMovieModalProps {
  onClose: () => void;
  onUploadSuccess: (newMovie: Movie) => void;
}

interface TempEpisode {
  title: string;
  duration: string;
}

export default function UploadMovieModal({
  onClose,
  onUploadSuccess
}: UploadMovieModalProps) {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Action/Thriller');
  const [releaseYear, setReleaseYear] = useState('2026');
  const [description, setDescription] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('https://www.w3schools.com/html/mov_bbb.mp4');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Drag and drop states
  const [dragActivePoster, setDragActivePoster] = useState(false);
  const [dragActiveTrailer, setDragActiveTrailer] = useState(false);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [trailerFile, setTrailerFile] = useState<File | null>(null);
  const posterFileInputRef = useRef<HTMLInputElement>(null);
  const trailerFileInputRef = useRef<HTMLInputElement>(null);

  const handlePosterFile = (file: File) => {
    setPosterFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPosterUrl(objectUrl);
  };

  const handleTrailerFile = (file: File) => {
    setTrailerFile(file);
    const objectUrl = URL.createObjectURL(file);
    setTrailerUrl(objectUrl);
  };

  // Built episodes list
  const [tempEpisodes, setTempEpisodes] = useState<TempEpisode[]>([
    { title: "Episode 1: The New Horizon", duration: "18 mins" },
    { title: "Episode 2: Clash of Wills", duration: "22 mins" }
  ]);

  const addEpisodeRow = () => {
    setTempEpisodes([...tempEpisodes, { title: `Episode ${tempEpisodes.length + 1}`, duration: "20 mins" }]);
  };

  const removeEpisodeRow = (index: number) => {
    const updated = [...tempEpisodes];
    updated.splice(index, 1);
    setTempEpisodes(updated);
  };

  const handleEpisodeChange = (index: number, field: keyof TempEpisode, value: string) => {
    const updated = [...tempEpisodes];
    updated[index][field] = value;
    setTempEpisodes(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim()) {
      setError("Please fill in the Movie Title and Plot Description.");
      return;
    }

    if (tempEpisodes.length === 0) {
      setError("Please add at least one streaming episode for viewers to watch!");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/movies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title,
          genre,
          releaseYear,
          description,
          posterUrl,
          trailerUrl,
          duration: `${tempEpisodes.length} Episodes`,
          episodes: tempEpisodes
        })
      });

      if (!response.ok) {
        throw new Error("Server error, could not upload movie.");
      }

      const result = await response.json();
      if (result.success) {
        onUploadSuccess(result.movie);
        onClose();
      } else {
        setError(result.error || "Failed to create cinema record.");
      }
    } catch (err: any) {
      setError(err?.message || "Connection failure to film server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-end bg-black/85 backdrop-blur-xs p-4">
      <div className="h-full w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-6 md:p-8 shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between border-b border-zinc-850 pb-5 mb-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-sans text-xl font-bold text-white">Upload Cinema Movie</h2>
              <p className="font-mono text-[10px] text-zinc-400">Add listing and config streaming episodes for users daily watchlist</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-zinc-900 hover:bg-zinc-800 p-2 text-zinc-400 hover:text-white transition-all border border-zinc-850"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-start space-x-2.5 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Base attributes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs font-semibold text-zinc-450 uppercase mb-2">Movie Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Kampala Express 2"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-250 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold text-zinc-450 uppercase mb-2">Genre / Style</label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-250 focus:border-amber-500 focus:outline-none"
              >
                <option value="Action/Thriller">Action & Thriller</option>
                <option value="Drama/Romance">Drama & Romance</option>
                <option value="Adventure/Documentary">Adventure & Documentary</option>
                <option value="Comedy">Comedy Cinema</option>
                <option value="Horror">Suspense / Horror</option>
                <option value="Sci-Fi">Science Fiction</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs font-semibold text-zinc-450 uppercase mb-2">Release Year</label>
              <input
                type="text"
                value={releaseYear}
                onChange={(e) => setReleaseYear(e.target.value)}
                placeholder="e.g. 2026"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-250 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold text-zinc-450 uppercase mb-2">Poster Artwork (Image File or URL)</label>
              
              <div 
                onDragOver={(e) => { e.preventDefault(); setDragActivePoster(true); }}
                onDragLeave={() => setDragActivePoster(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActivePoster(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handlePosterFile(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-3.5 text-center transition-all cursor-pointer bg-zinc-900/40 relative ${
                  dragActivePoster ? 'border-amber-500 bg-amber-500/5' : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/60'
                }`}
                onClick={() => posterFileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={posterFileInputRef} 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handlePosterFile(e.target.files[0]);
                    }
                  }}
                />
                
                {posterFile ? (
                  <div className="flex items-center justify-center space-x-2 text-amber-500 py-1">
                    <ImageIcon className="h-4.5 w-4.5 shrink-0" />
                    <span className="text-xs font-semibold truncate max-w-[150px]">{posterFile.name}</span>
                    <span className="text-[10px] text-zinc-500">({(posterFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                ) : (
                  <div className="space-y-1 py-1">
                    <Upload className="h-5 w-5 mx-auto text-zinc-500" />
                    <p className="text-xs text-zinc-300 font-sans">
                      <span className="text-amber-500 font-semibold">Upload poster files</span> or drop
                    </p>
                    <p className="text-[9px] text-zinc-550 font-mono">PNG, JPG up to 10MB</p>
                  </div>
                )}
              </div>

              <input
                type="text"
                value={posterUrl && !posterUrl.startsWith('blob:') ? posterUrl : ''}
                onChange={(e) => {
                  setPosterFile(null);
                  setPosterUrl(e.target.value);
                }}
                placeholder="Or paste an image web URL..."
                className="mt-2 w-full rounded-xl border border-zinc-900 bg-zinc-950 px-3 py-2 text-xs text-zinc-350 focus:border-amber-500 focus:outline-none placeholder-zinc-650"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-semibold text-zinc-450 uppercase mb-2">Plot Synopsis *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed storyline summary. Mention local characters, Kampala settings, or the general vibe..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-250 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-semibold text-zinc-450 uppercase mb-2">Streaming Movie / Video (File Upload or Web URL) *</label>
            
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragActiveTrailer(true); }}
              onDragLeave={() => setDragActiveTrailer(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActiveTrailer(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleTrailerFile(e.dataTransfer.files[0]);
                }
              }}
              className={`border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer bg-zinc-900/40 ${
                dragActiveTrailer ? 'border-amber-500 bg-amber-500/5' : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/60'
              }`}
              onClick={() => trailerFileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={trailerFileInputRef} 
                accept="video/*" 
                className="hidden" 
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleTrailerFile(e.target.files[0]);
                  }
                }}
              />
              
              {trailerFile ? (
                <div className="flex items-center justify-center space-x-2 text-amber-500">
                  <FileVideo className="h-5 w-5 shrink-0" />
                  <span className="text-xs font-semibold truncate max-w-[280px]">{trailerFile.name}</span>
                  <span className="text-[10px] text-zinc-500">({(trailerFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="h-6 w-6 mx-auto text-zinc-500" />
                  <p className="text-xs text-zinc-300 font-sans">
                    <span className="text-amber-500 font-semibold font-bold">Select film file</span> or drag & drop movie
                  </p>
                  <p className="text-[9px] text-zinc-550 font-mono">MP4, MOV, MKV up to 100MB</p>
                </div>
              )}
            </div>

            <input
              type="text"
              value={trailerUrl && !trailerUrl.startsWith('blob:') ? trailerUrl : ''}
              onChange={(e) => {
                setTrailerFile(null);
                setTrailerUrl(e.target.value);
              }}
              placeholder="Or paste any streaming MP4 movie link..."
              className="mt-2.5 w-full rounded-xl border border-zinc-900 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-350 focus:border-amber-500 focus:outline-none font-mono placeholder-zinc-650"
            />
          </div>

          {/* Episode editor */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 md:p-5">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
              <div>
                <h3 className="font-sans text-sm font-bold text-white">Build Playable Episodes</h3>
                <p className="font-mono text-[9px] text-zinc-500 uppercase">100 UGX premium stream limit applies to additional views</p>
              </div>
              <button
                type="button"
                onClick={addEpisodeRow}
                className="cursor-pointer flex items-center space-x-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 text-xs text-amber-500 hover:text-amber-400 font-semibold border border-zinc-850"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Episode</span>
              </button>
            </div>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {tempEpisodes.map((ep, idx) => (
                <div key={idx} className="flex gap-3 items-center bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-900/60">
                  <span className="font-mono text-xs font-bold text-zinc-550 shrink-0 w-6 text-center">
                    #{idx + 1}
                  </span>
                  
                  <input
                    type="text"
                    required
                    value={ep.title}
                    onChange={(e) => handleEpisodeChange(idx, 'title', e.target.value)}
                    placeholder="e.g. Episode 1: The Trap"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 focus:border-amber-500 focus:outline-none"
                  />

                  <input
                    type="text"
                    required
                    value={ep.duration}
                    onChange={(e) => handleEpisodeChange(idx, 'duration', e.target.value)}
                    placeholder="e.g. 20 mins"
                    className="w-24 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 focus:border-amber-500 focus:outline-none shrink-0"
                  />

                  <button
                    type="button"
                    onClick={() => removeEpisodeRow(idx)}
                    disabled={tempEpisodes.length <= 1}
                    className="cursor-pointer rounded-lg bg-zinc-950 hover:bg-red-950/20 hover:border-red-900/30 p-2 border border-zinc-800 text-zinc-500 hover:text-red-400 transition-colors shrink-0 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex justify-end gap-3.5 border-t border-zinc-900 pt-5 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-zinc-900 hover:bg-zinc-850 px-6 py-3 text-xs font-semibold text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-7 py-3 text-xs font-bold text-black shadow-lg shadow-amber-950/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Compiling..." : "Publish to Movies Screen"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
