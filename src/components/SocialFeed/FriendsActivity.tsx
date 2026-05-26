import React from 'react';
import { useSocial } from '../../context/SocialContext';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { Users, Radio, Play } from 'lucide-react';

export const FriendsActivity: React.FC = () => {
  const { simulatedFriendActivity, users } = useSocial();
  const { tracks, playTrack } = useAudioEngine();

  // Format timestamp relative (e.g. "2m ago")
  const formatRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    
    if (diffSecs < 10) return 'just now';
    if (diffSecs < 60) return `${diffSecs}s ago`;
    if (diffMins < 60) return `${diffMins}m ago`;
    return `${Math.floor(diffMins / 60)}h ago`;
  };

  return (
    <aside className="w-72 glass-panel h-full border-l border-white/5 p-4 flex flex-col gap-4 relative z-10 shrink-0 hidden xl:flex bg-slate-950/20">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-3">
        <Users className="w-4.5 h-4.5 text-indigo-400" />
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
          Friend Activity
        </h3>
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-md shadow-emerald-500/50 animate-pulse ml-auto" />
      </div>

      {/* Activity list */}
      <div className="flex-1 flex flex-col gap-4.5 overflow-y-auto pr-1">
        {simulatedFriendActivity.length === 0 ? (
          <span className="text-xs text-slate-500 text-center py-8">
            Waiting for activity updates...
          </span>
        ) : (
          simulatedFriendActivity.map((activity, index) => {
            const user = users.find(u => u.id === activity.userId);
            const track = tracks.find(t => t.id === activity.trackId);
            if (!user || !track) return null;

            return (
              <div key={index} className="flex gap-3 text-xs leading-normal">
                {/* User avatar */}
                <div className="relative shrink-0">
                  <img 
                    src={user.avatar} 
                    alt="" 
                    className="w-9 h-9 rounded-lg bg-slate-800 border border-white/10" 
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
                </div>

                {/* Body details */}
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="font-bold text-slate-200 truncate">
                      {user.name}
                    </span>
                    <span className="text-[9px] text-slate-500 font-medium whitespace-nowrap">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                  </div>
                  
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide flex items-center gap-1">
                    {activity.action === 'listening to' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block animate-ping" />
                    )}
                    {activity.action}
                  </span>

                  {/* Playing card link */}
                  <div className="p-2 bg-slate-900/60 hover:bg-slate-900 border border-white/5 rounded-xl flex items-center justify-between gap-2 group/card transition-all cursor-pointer" onClick={() => playTrack(track)}>
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={track.coverUrl} alt="" className="w-7 h-7 rounded object-cover shrink-0" />
                      <div className="min-w-0 flex flex-col">
                        <span className="text-[11px] font-bold text-slate-200 truncate group-hover/card:text-indigo-400 transition-colors">
                          {track.title}
                        </span>
                        <span className="text-[9px] text-slate-500 truncate">
                          {track.artist}
                        </span>
                      </div>
                    </div>
                    <button className="w-5 h-5 rounded-full bg-slate-800 hover:bg-indigo-600 hover:text-white flex items-center justify-center text-slate-400 shrink-0 opacity-0 group-hover/card:opacity-100 transition-opacity">
                      <Play className="w-2.5 h-2.5 translate-x-0.2" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
