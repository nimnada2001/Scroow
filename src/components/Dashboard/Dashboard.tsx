import React, { useState } from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { useSocial } from '../../context/SocialContext';
import { Play, Pause, Plus, ListMusic, Music, Search, Heart } from 'lucide-react';
import { Track } from '../../types';

export const Dashboard: React.FC = () => {
  const { tracks, playTrack, currentTrack, isPlaying, addToQueue } = useAudioEngine();
  const { playlists, addTrackToPlaylist, currentUser } = useSocial();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [activeTrackMenuId, setActiveTrackMenuId] = useState<string | null>(null);

  // Format track duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Only approved tracks visible on public library
  const publicTracks = tracks.filter(t => t.isApproved);

  // Genres listing
  const genres = ['All', ...Array.from(new Set(publicTracks.map(t => t.genre)))];

  // Filtering
  const filteredTracks = publicTracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || track.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const handlePlayToggle = (track: Track) => {
    playTrack(track);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto w-full relative z-10 h-full">
      {/* Welcome Greeting Card */}
      <div className="glass-panel p-6 bg-gradient-to-r from-indigo-950/40 via-indigo-900/10 to-transparent border border-white/5 relative overflow-hidden flex flex-col gap-2 rounded-2xl shrink-0">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-indigo-500/10 filter blur-3xl pointer-events-none" />
        <div className="absolute -right-20 -bottom-20 w-64 h-64 rounded-full bg-cyan-500/5 filter blur-3xl pointer-events-none" />
        
        <span className="text-xs font-extrabold text-cyan-400 uppercase tracking-widest">
          Personal Music Space
        </span>
        <h2 className="text-3xl font-extrabold text-white font-display">
          Welcome to Scroow, {currentUser.name.split(' ')[0]}!
        </h2>
        <p className="text-slate-400 text-sm max-w-lg">
          Listen together in real-time, collaborate on playlists, and rate tracks. Switch roles in the header to upload songs or manage the system.
        </p>
      </div>

      {/* Catalog Search & Genre Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center shrink-0">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search songs, artists..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2.5 w-full bg-slate-900/50 border border-slate-800 rounded-xl text-sm"
          />
        </div>

        {/* Genres */}
        <div className="flex gap-2 overflow-x-auto max-w-full pb-1">
          {genres.map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedGenre === genre 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                  : 'bg-white/5 text-slate-400 hover:text-slate-200'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Tracks Grid/List */}
      <div className="flex-1 flex flex-col gap-4 min-h-[300px]">
        <h3 className="text-lg font-bold text-slate-200 shrink-0">
          Global Music Library ({filteredTracks.length} tracks)
        </h3>

        {filteredTracks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3 py-16">
            <Music className="w-12 h-12 text-slate-700 animate-pulse" />
            <span className="text-sm font-semibold">No tracks match your query</span>
            <span className="text-xs text-slate-600">Try searching for other genres or upload your own in Creator Studio.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTracks.map(track => {
              const isCurrent = currentTrack?.id === track.id;
              const isMenuOpen = activeTrackMenuId === track.id;

              return (
                <div 
                  key={track.id}
                  className={`p-4 rounded-2xl glass-panel border flex items-center gap-4 group transition-all duration-300 relative ${
                    isCurrent 
                      ? 'bg-indigo-600/10 border-indigo-500/30' 
                      : 'bg-slate-900/10 border-white/5 hover:border-slate-700'
                  }`}
                >
                  {/* Track Cover Image with Play/Pause button overlay */}
                  <div className="w-16 h-16 rounded-xl relative overflow-hidden shrink-0 border border-white/10 shadow-md">
                    <img 
                      src={track.coverUrl} 
                      alt={track.title} 
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Hover Button */}
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center transition-opacity opacity-0 group-hover:opacity-100">
                      <button
                        onClick={() => handlePlayToggle(track)}
                        className="w-9 h-9 rounded-full bg-white text-slate-950 flex items-center justify-center transition-transform transform hover:scale-105 active:scale-95"
                      >
                        {isCurrent && isPlaying ? (
                          <Pause className="w-4 h-4 fill-slate-950 stroke-slate-950" />
                        ) : (
                          <Play className="w-4 h-4 translate-x-0.5 fill-slate-950 stroke-slate-950" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Track Details */}
                  <div className="min-w-0 flex-1 flex flex-col">
                    <span className="text-sm font-bold text-slate-200 truncate group-hover:text-indigo-300 transition-colors">
                      {track.title}
                    </span>
                    <span className="text-xs text-slate-400 truncate mt-0.5">
                      {track.artist}
                    </span>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded-md">
                        {track.genre}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {track.plays} plays • {formatDuration(track.duration)}
                      </span>
                    </div>
                  </div>

                  {/* Options Menu (Three Dots equivalent: Queue + Add to Playlist) */}
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => addToQueue(track)}
                      className="p-2 rounded-lg bg-slate-900/40 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-all"
                      title="Add to queue"
                    >
                      <Plus className="w-4 h-4" />
                    </button>

                    <div className="relative">
                      <button
                        onClick={() => setActiveTrackMenuId(isMenuOpen ? null : track.id)}
                        className="p-2 rounded-lg bg-slate-900/40 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-all"
                        title="Add to collaborative playlist"
                      >
                        <ListMusic className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setActiveTrackMenuId(null)}
                          />
                          <div className="absolute right-0 bottom-8 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                            <span className="text-[10px] font-extrabold uppercase text-slate-500 px-2.5 py-1 tracking-wider border-b border-white/5">
                              Add to Playlist:
                            </span>
                            {playlists.filter(p => p.isCollaborative || p.createdBy === currentUser.name).map(p => (
                              <button
                                key={p.id}
                                onClick={() => {
                                  addTrackToPlaylist(p.id, track.id);
                                  setActiveTrackMenuId(null);
                                }}
                                className="w-full text-left text-xs font-semibold px-2.5 py-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors truncate"
                              >
                                {p.name}
                              </button>
                            ))}
                            {playlists.filter(p => p.isCollaborative || p.createdBy === currentUser.name).length === 0 && (
                              <span className="text-[10px] text-slate-600 px-2.5 py-2">
                                No editable playlists found.
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
