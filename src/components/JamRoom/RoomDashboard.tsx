import React, { useState } from 'react';
import { useSocial } from '../../context/SocialContext';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { 
  Radio, 
  ArrowUpCircle, 
  Plus, 
  Music, 
  Search, 
  Check, 
  LogOut,
  Users,
  Volume2
} from 'lucide-react';
import { Track } from '../../types';

export const RoomDashboard: React.FC = () => {
  const { 
    activeRoom, 
    leaveRoom, 
    suggestTrackToRoom, 
    voteTrackInRoom,
    currentUser
  } = useSocial();

  const { 
    tracks, 
    currentTrack, 
    isPlaying 
  } = useAudioEngine();

  const [searchQuery, setSearchQuery] = useState('');

  if (!activeRoom) return null;

  // Filter approved library tracks that can be added to the queue
  const availableTracks = tracks.filter(t => t.isApproved);

  // Search filter
  const searchResults = availableTracks.filter(track => {
    return track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           track.artist.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto w-full relative z-10 h-full">
      {/* Top Banner Status */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Radio className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white font-display">
              {activeRoom.name}
            </h2>
            <p className="text-xs text-cyan-400 font-semibold tracking-wide uppercase mt-0.5">
              Listening party live sync • Code: <strong className="text-white select-all">{activeRoom.code}</strong>
            </p>
          </div>
        </div>
        
        <button 
          onClick={leaveRoom}
          className="btn-secondary py-2 px-4 rounded-xl flex items-center gap-2 text-xs font-bold border border-red-500/15 hover:bg-red-500/5 hover:text-red-400 hover:border-red-500/35 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Leave Party
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1 items-start min-h-0">
        {/* Playback & Democratic Queue (Left Side) */}
        <div className="xl:col-span-8 flex flex-col gap-5 min-h-[400px]">
          {/* Synchronized Player HUD */}
          <div className="glass-panel p-5 border border-white/5 bg-slate-900/10 flex flex-col md:flex-row items-center gap-5 shrink-0">
            {currentTrack ? (
              <>
                <img 
                  src={currentTrack.coverUrl} 
                  alt="" 
                  className="w-24 h-24 rounded-2xl object-cover shadow-lg border border-white/10 shrink-0" 
                />
                <div className="flex-1 text-center md:text-left min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/30">
                    Host Sync Active
                  </span>
                  <h3 className="text-lg font-black text-slate-100 truncate mt-1.5">{currentTrack.title}</h3>
                  <span className="text-sm text-slate-400 truncate mt-0.5">{currentTrack.artist}</span>
                  <div className="flex items-center justify-center md:justify-start gap-1.5 text-xs text-slate-500 mt-2">
                    <Users className="w-3.5 h-3.5" />
                    <span>Listening together at {activeRoom.members.map(m => m.name.split(' ')[0]).join(', ')}</span>
                  </div>
                </div>
                {isPlaying && (
                  <div className="flex gap-1 items-end h-8 shrink-0 py-1">
                    <span className="w-1.5 bg-cyan-500 rounded-t animate-[pulse_1s_infinite_100ms] h-full" />
                    <span className="w-1.5 bg-cyan-400 rounded-t animate-[pulse_1s_infinite_300ms] h-3/4" />
                    <span className="w-1.5 bg-indigo-500 rounded-t animate-[pulse_1s_infinite_200ms] h-5/6" />
                    <span className="w-1.5 bg-indigo-400 rounded-t animate-[pulse_1s_infinite_400ms] h-1/2" />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-6 text-slate-500 text-sm w-full font-semibold">
                No active track. Start playing a track in the library to sync.
              </div>
            )}
          </div>

          {/* Democratic Queue */}
          <div className="flex-1 flex flex-col gap-3 min-h-[250px]">
            <div className="flex items-center justify-between border-b border-white/5 pb-2 shrink-0">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                Democratic Shared Queue ({activeRoom.queue.length} suggested)
              </h3>
              <span className="text-[9px] font-bold text-slate-500 italic">
                Tracks sorted by voter upvotes
              </span>
            </div>

            <div className="flex flex-col gap-2.5 max-h-[360px] overflow-y-auto pr-1">
              {activeRoom.queue.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-center gap-3">
                  <Music className="w-10 h-10 text-slate-700 animate-bounce" />
                  <span className="text-sm font-semibold">Queue is empty</span>
                  <span className="text-xs text-slate-600">
                    Use the library browser below to suggest a track to play next!
                  </span>
                </div>
              ) : (
                activeRoom.queue.map((item, index) => {
                  const track = availableTracks.find(t => t.id === item.trackId);
                  const hasVoted = item.votes.includes(currentUser.id);
                  if (!track) return null;

                  return (
                    <div 
                      key={item.id}
                      className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-4 transition-all hover:border-slate-800"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="text-xs font-black text-slate-500 w-4.5 text-center">
                          #{index + 1}
                        </span>
                        <img 
                          src={track.coverUrl} 
                          alt="" 
                          className="w-10 h-10 rounded-lg object-cover shrink-0 border border-white/10" 
                        />
                        <div className="min-w-0 flex flex-col">
                          <span className="text-sm font-bold text-slate-200 truncate">
                            {track.title}
                          </span>
                          <span className="text-xs text-slate-400 truncate">
                            {track.artist} • <span className="text-[10px] text-slate-500 font-bold uppercase">{track.genre}</span>
                          </span>
                          <span className="text-[9px] text-slate-500 italic mt-0.5">
                            Suggested by {item.addedBy}
                          </span>
                        </div>
                      </div>

                      {/* Vote Button */}
                      <button
                        onClick={() => voteTrackInRoom(track.id)}
                        className={`px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-all border ${
                          hasVoted 
                            ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' 
                            : 'bg-slate-900 border-white/5 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <ArrowUpCircle className={`w-4 h-4 ${hasVoted ? 'fill-cyan-500/20' : ''}`} />
                        <span>{item.votes.length} Votes</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Members & Library browser (Right Side) */}
        <div className="xl:col-span-4 flex flex-col gap-6 h-full min-h-[350px]">
          {/* Active Members Card */}
          <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 bg-slate-900/10 shrink-0">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Active Listeners ({activeRoom.members.length})
            </h3>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
              {activeRoom.members.map(member => (
                <div key={member.id} className="flex items-center justify-between gap-3 p-1 rounded-lg">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={member.avatar} alt="" className="w-8 h-8 rounded-lg bg-slate-800 shrink-0 border border-white/10" />
                    <span className="text-xs font-bold text-slate-200 truncate">{member.name}</span>
                  </div>
                  {member.isHost ? (
                    <span className="text-[9px] font-bold text-indigo-400 uppercase bg-indigo-500/10 px-2 py-0.5 rounded">
                      DJ / Host
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-slate-500 bg-white/5 px-2 py-0.5 rounded">
                      Listener
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Suggest Library */}
          <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 bg-slate-900/10 flex-1 min-h-[220px]">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Suggest Songs
            </h3>
            
            {/* search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search catalog..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-lg text-xs"
              />
            </div>

            {/* List */}
            <div className="flex flex-col gap-2 overflow-y-auto max-h-[240px] pr-1">
              {searchResults.map(track => {
                const isAlreadyQueued = activeRoom.queue.some(q => q.trackId === track.id);
                return (
                  <div key={track.id} className="flex items-center justify-between gap-2.5 p-2 bg-slate-950/40 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={track.coverUrl} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                      <div className="min-w-0 flex flex-col">
                        <span className="text-xs font-bold text-slate-200 truncate">{track.title}</span>
                        <span className="text-[10px] text-slate-500 truncate">{track.artist}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => suggestTrackToRoom(track.id)}
                      disabled={isAlreadyQueued}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isAlreadyQueued 
                          ? 'bg-slate-900 text-emerald-400 cursor-not-allowed' 
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                      }`}
                      title={isAlreadyQueued ? "Already in Queue" : "Suggest Track"}
                    >
                      {isAlreadyQueued ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
