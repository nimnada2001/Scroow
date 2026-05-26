import React, { useState } from 'react';
import { useSocial } from '../../context/SocialContext';
import { Plus, Users, Music, User, Globe, Lock } from 'lucide-react';
import { Playlist } from '../../types';

interface PlaylistHubProps {
  onSelectPlaylist: (playlist: Playlist) => void;
}

export const PlaylistHub: React.FC<PlaylistHubProps> = ({ onSelectPlaylist }) => {
  const { playlists, createPlaylist, togglePlaylistCollaboration, currentUser } = useSocial();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createPlaylist(name, description);
    setName('');
    setDescription('');
    setShowCreateModal(false);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto w-full relative z-10 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 shrink-0">
        <div>
          <h2 className="text-3xl font-extrabold text-white font-display flex items-center gap-3">
            <Music className="w-8 h-8 text-indigo-400" />
            Playlists Hub
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Build custom playlists or toggle collaboration to invite friends to build queues together.
          </p>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)}
          className="btn-primary py-2 px-4 rounded-xl flex items-center gap-2 text-xs font-bold shadow-indigo-600/10"
        >
          <Plus className="w-4.5 h-4.5" />
          Create Playlist
        </button>
      </div>

      {/* Playlist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-1 min-h-[300px]">
        {playlists.map(p => {
          const isOwner = p.createdBy === currentUser.name;
          
          return (
            <div 
              key={p.id}
              className="glass-panel p-5 border border-white/5 bg-slate-900/10 flex flex-col justify-between gap-5 group hover:border-slate-800 transition-all"
            >
              <div className="flex flex-col gap-3.5">
                {/* Cover & Overlay select */}
                <div 
                  onClick={() => onSelectPlaylist(p)}
                  className="w-full h-44 rounded-xl relative overflow-hidden shrink-0 border border-white/10 shadow-md cursor-pointer group/image"
                >
                  <img src={p.coverUrl} alt="" className="w-full h-full object-cover group-hover/image:scale-105 transition-transform duration-500" />
                  
                  {/* Select overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/image:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 px-3 py-1.5 rounded-full shadow-lg">
                      Open Playlist
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <h3 
                      onClick={() => onSelectPlaylist(p)}
                      className="text-base font-extrabold text-slate-200 truncate cursor-pointer hover:underline"
                    >
                      {p.name}
                    </h3>

                    {/* Collaboration status icon badge */}
                    {p.isCollaborative ? (
                      <span className="text-[9px] font-bold text-cyan-400 flex items-center gap-0.5 bg-cyan-500/10 px-1.5 py-0.5 rounded" title="Collaborative Playlist">
                        <Users className="w-3 h-3" />
                        Shared
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-500 flex items-center gap-0.5 bg-white/5 px-1.5 py-0.5 rounded" title="Private Playlist">
                        <Lock className="w-3 h-3" />
                        Private
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 min-h-[32px] leading-relaxed">
                    {p.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              {/* Footer controls */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3.5">
                <span className="text-[10px] text-slate-500 font-medium">
                  By {p.createdBy} • {p.items.length} tracks
                </span>

                {isOwner && (
                  <button
                    onClick={() => togglePlaylistCollaboration(p.id)}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded transition-colors ${
                      p.isCollaborative 
                        ? 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20' 
                        : 'bg-slate-900 border border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {p.isCollaborative ? 'Disable Sharing' : 'Enable Collaboration'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Modal overlay */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50 animate-fade-in">
          <div className="glass-panel w-full max-w-md p-6 bg-slate-900 border border-slate-800 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-lg font-bold text-slate-200">
                New Playlist Creator
              </h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-500 hover:text-white text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Playlist Name *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Synthwave Midnight Drives" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Description
                </label>
                <textarea 
                  placeholder="Describe the vibe of this collection..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <button type="submit" className="btn-primary w-full py-2.5 font-bold mt-2 text-sm">
                Create
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
