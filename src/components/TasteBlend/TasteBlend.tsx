import React, { useState } from 'react';
import { useSocial } from '../../context/SocialContext';
import { Sparkles, Users, User, ArrowRight, CheckCircle2, Music } from 'lucide-react';
import { Playlist } from '../../types';

export const TasteBlend: React.FC<{ setCurrentView: (v: string) => void; setSelectedPlaylist: (p: Playlist | null) => void }> = ({
  setCurrentView,
  setSelectedPlaylist
}) => {
  const { users, currentUser, generateBlend } = useSocial();
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [blendResult, setBlendResult] = useState<{
    matchPercent: number;
    blendPlaylist: Playlist;
    description: string;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Exclude current user from options
  const friends = users.filter(u => u.id !== currentUser.id);

  const handleSelectFriend = (friendId: string) => {
    setSelectedFriendId(friendId);
    setBlendResult(null);
  };

  const handleCreateBlend = () => {
    if (!selectedFriendId) return;

    setIsGenerating(true);
    // Simulate algorithmic generation delay
    setTimeout(() => {
      const result = generateBlend(selectedFriendId);
      setBlendResult(result);
      setIsGenerating(false);
    }, 2000);
  };

  const handleListenToBlend = () => {
    if (!blendResult) return;
    // Set active playlist in parent context and navigate
    setSelectedPlaylist(blendResult.blendPlaylist);
    setCurrentView('playlists');
  };

  const activeFriend = friends.find(f => f.id === selectedFriendId);

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto w-full relative z-10 max-w-5xl mx-auto h-full">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white font-display flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-400" />
          Taste Blend Matcher
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Combine your listening history with a friend to see how your profiles match and generate a shared blend playlist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Selector Panel (Left Side) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Select a Friend to Compare
          </h3>

          <div className="flex flex-col gap-3">
            {friends.map(friend => {
              const isSelected = friend.id === selectedFriendId;
              return (
                <button
                  key={friend.id}
                  onClick={() => handleSelectFriend(friend.id)}
                  className={`p-3.5 rounded-2xl glass-panel border flex items-center justify-between gap-3 text-left w-full transition-all ${
                    isSelected 
                      ? 'bg-indigo-600/20 border-indigo-500/50 shadow-lg' 
                      : 'bg-slate-900/10 border-white/5 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={friend.avatar} alt="" className="w-11 h-11 rounded-lg bg-slate-800 shrink-0 border border-white/10" />
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-slate-200 truncate">{friend.name}</span>
                      <span className="text-xs text-slate-500 capitalize">{friend.role}</span>
                    </div>
                  </div>
                  
                  {isSelected && (
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-md shadow-indigo-400/50" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedFriendId && !blendResult && (
            <button
              onClick={handleCreateBlend}
              disabled={isGenerating}
              className="btn-primary w-full py-3.5 font-bold text-sm mt-2 flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing Music Tastes...
                </>
              ) : (
                <>
                  <Sparkles className="w-4.5 h-4.5" />
                  Blend Our Music Tastes
                </>
              )}
            </button>
          )}
        </div>

        {/* Visual Crossover Diagram & Results Panel (Right Side) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Crossover Analysis
          </h3>

          <div className="glass-panel p-6 border border-white/5 bg-slate-900/10 flex flex-col items-center gap-6 min-h-[350px] justify-center relative overflow-hidden">
            {isGenerating && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-4 text-center">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-200">Matching Frequencies</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-[200px]">Evaluating genres, BPMs, and song ratings...</p>
                </div>
              </div>
            )}

            {!selectedFriendId ? (
              <div className="flex flex-col items-center justify-center text-slate-500 text-center gap-3 py-12">
                <Users className="w-12 h-12 text-slate-700 animate-pulse" />
                <span className="text-sm font-semibold">No friend selected</span>
                <span className="text-xs text-slate-600 max-w-[220px]">
                  Choose one of your friends on the left to review alignment metrics.
                </span>
              </div>
            ) : (
              <>
                {/* 1. Venn Diagram Visualizer */}
                <div className="flex justify-center items-center h-40 relative w-full select-none">
                  {/* Left Circle (You) */}
                  <div className="w-32 h-32 rounded-full border border-indigo-500 bg-indigo-500/10 flex items-center justify-center absolute left-1/2 -translate-x-[76px] transition-transform shadow-lg shadow-indigo-500/15">
                    <span className="text-xs font-bold text-indigo-300 mt-12">You</span>
                  </div>
                  
                  {/* Right Circle (Friend) */}
                  <div className="w-32 h-32 rounded-full border border-cyan-500 bg-cyan-500/10 flex items-center justify-center absolute left-1/2 -translate-x-[12px] transition-transform shadow-lg shadow-cyan-500/10">
                    <span className="text-xs font-bold text-cyan-300 mt-12">{activeFriend?.name}</span>
                  </div>

                  {/* Overlap Glow Center */}
                  {blendResult && (
                    <div className="absolute inset-0 flex items-center justify-center z-20">
                      <div className="w-14 h-14 rounded-full bg-white text-slate-950 flex flex-col items-center justify-center shadow-2xl font-black text-sm border-2 border-indigo-500 animate-[bounce_1.5s_infinite]">
                        {blendResult.matchPercent}%
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Analysis Details */}
                {blendResult ? (
                  <div className="w-full flex flex-col gap-4.5">
                    {/* Text description */}
                    <div className="bg-indigo-950/20 border border-indigo-800/30 p-4 rounded-2xl flex flex-col gap-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400">
                        Matcher Summary
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {blendResult.description}
                      </p>
                    </div>

                    {/* Progress Crossover Bars */}
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                          <span>Synthesizers & Loops</span>
                          <span className="text-indigo-400">
                            {selectedFriendId === 'user-sophia' || selectedFriendId === 'user-olivia' ? '92%' : '52%'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full"
                            style={{ width: selectedFriendId === 'user-sophia' || selectedFriendId === 'user-olivia' ? '92%' : '52%' }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                          <span>Acoustics & Ambient</span>
                          <span className="text-indigo-400">
                            {selectedFriendId === 'user-ethan' ? '88%' : '44%'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full"
                            style={{ width: selectedFriendId === 'user-ethan' ? '88%' : '44%' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Success Notice / Listen Crossover button */}
                    <div className="flex flex-col gap-2">
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl flex items-center gap-2.5 text-emerald-300 text-xs">
                        <CheckCircle2 className="w-4.5 h-4.5 shrink-0 text-emerald-400" />
                        <span>Shared Blend playlist generated with {blendResult.blendPlaylist.items.length} crossover tracks!</span>
                      </div>
                      <button 
                        onClick={handleListenToBlend}
                        className="btn-secondary w-full py-2.5 font-extrabold text-xs flex items-center justify-center gap-2 bg-indigo-600/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                      >
                        <Music className="w-4 h-4" />
                        Review Crossover Playlist
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 text-center font-medium italic mt-2">
                    Click "Blend Our Music Tastes" to trigger Venn mapping.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
