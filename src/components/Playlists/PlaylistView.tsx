import React, { useState } from 'react';
import { useSocial } from '../../context/SocialContext';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { 
  ArrowLeft, 
  Trash2, 
  Star, 
  Plus, 
  Search, 
  Play, 
  Pause,
  Clock,
  Check,
  History
} from 'lucide-react';
import { Playlist, Track } from '../../types';

interface PlaylistViewProps {
  playlist: Playlist;
  onBack: () => void;
}

export const PlaylistView: React.FC<PlaylistViewProps> = ({ playlist: initialPlaylist, onBack }) => {
  const { 
    playlists, 
    addTrackToPlaylist, 
    removeTrackFromPlaylist, 
    ratePlaylistItem, 
    currentUser 
  } = useSocial();

  const { tracks, playTrack, currentTrack, isPlaying } = useAudioEngine();
  const [searchQuery, setSearchQuery] = useState('');
  const [hoverRating, setHoverRating] = useState<Record<string, number>>({});

  // Fetch fresh playlist state from Context since initialPlaylist is a snapshot
  const playlist = playlists.find(p => p.id === initialPlaylist.id) || initialPlaylist;

  const isEditable = playlist.isCollaborative || playlist.createdBy === currentUser.name;

  // Filter approved library tracks that can be added
  const availableTracks = tracks.filter(t => t.isApproved);
  const searchResults = availableTracks.filter(track => {
    // Exclude tracks already in playlist
    const inPlaylist = playlist.items.some(item => item.trackId === track.id);
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && !inPlaylist;
  });

  const getAvgRating = (ratings: Record<string, number>) => {
    const vals = Object.values(ratings);
    if (vals.length === 0) return 0;
    const sum = vals.reduce((a, b) => a + b, 0);
    return parseFloat((sum / vals.length).toFixed(1));
  };

  const handleStarHover = (itemId: string, star: number) => {
    setHoverRating(prev => ({ ...prev, [itemId]: star }));
  };

  const handleStarLeave = (itemId: string) => {
    setHoverRating(prev => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  };

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto w-full relative z-10 h-full">
      {/* Header Back Button & Meta */}
      <div className="flex items-center gap-4 border-b border-white/5 pb-4 shrink-0">
        <button 
          onClick={onBack}
          className="w-9 h-9 rounded-lg bg-slate-900 border border-white/5 text-slate-400 hover:text-white flex items-center justify-center transition-all"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </button>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
            {playlist.isCollaborative ? 'Collaborative Playlist' : 'Personal Playlist'}
          </span>
          <h2 className="text-2xl font-extrabold text-white font-display mt-0.5">
            {playlist.name}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1 items-start min-h-0">
        {/* Tracklist & Rating (Left Side) */}
        <div className="xl:col-span-8 flex flex-col gap-5 min-h-[300px]">
          <div className="glass-panel overflow-hidden border border-white/5 bg-slate-900/10">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-slate-400 font-bold uppercase text-[10px] tracking-wider bg-slate-950/40">
                  <th className="p-4 w-12 text-center">#</th>
                  <th className="p-4">Track Title</th>
                  <th className="p-4">Added By</th>
                  <th className="p-4">Community Rating</th>
                  <th className="p-4 text-center">Your Rating</th>
                  {isEditable && <th className="p-4 text-right">Remove</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {playlist.items.map((item, index) => {
                  const track = tracks.find(t => t.id === item.trackId);
                  if (!track) return null;

                  const isCurrent = currentTrack?.id === track.id;
                  const avgRating = getAvgRating(item.ratings);
                  const userRating = item.ratings[currentUser.id] || 0;
                  const activeHover = hoverRating[item.id] || 0;

                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-white/5 transition-colors group/row ${
                        isCurrent ? 'bg-indigo-600/5' : ''
                      }`}
                    >
                      {/* Play Action Index */}
                      <td className="p-4 text-center">
                        <div className="relative w-6 h-6 flex items-center justify-center mx-auto">
                          <span className="text-xs text-slate-500 font-bold group-hover/row:opacity-0 transition-opacity">
                            {index + 1}
                          </span>
                          <button
                            onClick={() => playTrack(track)}
                            className="absolute inset-0 bg-indigo-600 text-white rounded-lg flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity shadow-md shadow-indigo-600/20"
                          >
                            {isCurrent && isPlaying ? (
                              <Pause className="w-3 h-3 fill-white" />
                            ) : (
                              <Play className="w-3 h-3 translate-x-0.5 fill-white" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Song Details */}
                      <td className="p-4 flex items-center gap-3">
                        <img src={track.coverUrl} alt="" className="w-10 h-10 rounded object-cover shrink-0 border border-white/10" />
                        <div className="min-w-0 flex flex-col">
                          <span className={`font-bold truncate ${isCurrent ? 'text-indigo-400' : 'text-slate-200'}`}>
                            {track.title}
                          </span>
                          <span className="text-xs text-slate-400 truncate">{track.artist}</span>
                        </div>
                      </td>

                      {/* Added by */}
                      <td className="p-4 text-xs font-semibold text-slate-400">
                        {item.addedBy}
                      </td>

                      {/* Average Community Rating */}
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                          <span className="text-xs font-bold text-slate-300">
                            {avgRating > 0 ? `${avgRating}/5` : 'No rating'}
                          </span>
                          <span className="text-[9px] text-slate-500">
                            ({Object.keys(item.ratings).length} rates)
                          </span>
                        </div>
                      </td>

                      {/* Star Rating Interaction */}
                      <td className="p-4">
                        <div className="flex justify-center items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map(star => {
                            const isLit = activeHover ? star <= activeHover : star <= userRating;
                            return (
                              <button
                                key={star}
                                onMouseEnter={() => handleStarHover(item.id, star)}
                                onMouseLeave={() => handleStarLeave(item.id)}
                                onClick={() => ratePlaylistItem(playlist.id, item.id, star)}
                                className="p-0.5 text-slate-600 hover:scale-110 transition-transform duration-100"
                                title={`Rate ${star} stars`}
                              >
                                <Star 
                                  className={`w-4 h-4 ${
                                    isLit 
                                      ? 'fill-amber-400 stroke-amber-400' 
                                      : 'fill-transparent stroke-slate-600'
                                  }`} 
                                />
                              </button>
                            );
                          })}
                        </div>
                      </td>

                      {/* Delete */}
                      {isEditable && (
                        <td className="p-4 text-right">
                          <button
                            onClick={() => removeTrackFromPlaylist(playlist.id, track.id)}
                            className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white flex items-center justify-center transition-colors mx-auto"
                            title="Remove song from playlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {playlist.items.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-sm font-semibold">
                No songs in this playlist. Search and add tracks on the right!
              </div>
            )}
          </div>
        </div>

        {/* Action Panel: Add track & Activity (Right Side) */}
        <div className="xl:col-span-4 flex flex-col gap-6 h-full min-h-[300px]">
          {/* Add Track Selector (If Editable) */}
          {isEditable && (
            <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 bg-slate-900/10 shrink-0">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Add Tracks
              </h3>
              
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search and add tracks..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-lg text-xs"
                />
              </div>

              {/* List results */}
              <div className="flex flex-col gap-2 overflow-y-auto max-h-[180px] pr-1">
                {searchResults.map(track => (
                  <div key={track.id} className="flex items-center justify-between gap-2.5 p-2 bg-slate-950/40 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={track.coverUrl} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                      <div className="min-w-0 flex flex-col">
                        <span className="text-xs font-bold text-slate-200 truncate">{track.title}</span>
                        <span className="text-[10px] text-slate-500 truncate">{track.artist}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => addTrackToPlaylist(playlist.id, track.id)}
                      className="w-7 h-7 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shrink-0 transition-colors"
                      title="Add to Playlist"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {searchQuery.trim() !== '' && searchResults.length === 0 && (
                  <span className="text-[10px] text-slate-600 text-center py-2">
                    No matching un-added songs.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Activity Log */}
          <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 bg-slate-900/10 flex-1 min-h-[220px]">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <History className="w-4 h-4 text-cyan-400" />
              Activity Feed
            </h3>
            
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[240px] pr-1">
              {playlist.activityLog.map((log) => (
                <div key={log.id} className="flex flex-col gap-0.5 border-l-2 border-indigo-500/20 pl-2.5 py-0.5 text-xs">
                  <span className="text-slate-300 font-semibold">{log.text}</span>
                  <span className="text-[9px] text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(log.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
