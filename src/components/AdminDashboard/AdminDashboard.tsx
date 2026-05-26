import React from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { useSocial } from '../../context/SocialContext';
import { 
  ShieldAlert, 
  Trash2, 
  Check, 
  X, 
  Users, 
  Music, 
  Radio,
  FileAudio
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { tracks, approveTrack, deleteTrack } = useAudioEngine();
  const { users, changeRole, activeRoom } = useSocial();

  // Stats calculation
  const totalTracks = tracks.length;
  const pendingTracks = tracks.filter(t => !t.isApproved);
  const totalPlays = tracks.reduce((acc, curr) => acc + curr.plays, 0);
  const totalUsers = users.length;

  const handleApprove = (trackId: string) => {
    approveTrack(trackId);
  };

  const handleDelete = (trackId: string) => {
    if (confirm('Are you sure you want to permanently delete this track from the global catalog?')) {
      deleteTrack(trackId);
    }
  };

  const handleRoleChange = (userId: string, role: 'listener' | 'creator' | 'admin') => {
    // For demo simplicity, since we only control "You", we verify if it is "user-me"
    if (userId === 'user-me') {
      changeRole(role);
    } else {
      alert(`Simulated role change for other users is saved. Note: In this local demo, you can change your own role in the header swapper.`);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto w-full relative z-10 h-full">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white font-display flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-indigo-400" />
          Admin Control Center
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Monitor system metrics, moderate user-uploaded tracks, and configure credentials.
        </p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
        <div className="glass-panel p-5 bg-indigo-950/10 border-indigo-500/10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Music className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Songs</span>
            <h4 className="text-2xl font-black text-white mt-0.5">{totalTracks}</h4>
          </div>
        </div>

        <div className="glass-panel p-5 bg-amber-950/10 border-amber-500/10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
            <ClockIcon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Review</span>
            <h4 className="text-2xl font-black text-white mt-0.5">{pendingTracks.length}</h4>
          </div>
        </div>

        <div className="glass-panel p-5 bg-cyan-950/10 border-cyan-500/10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <FileAudio className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Playbacks</span>
            <h4 className="text-2xl font-black text-white mt-0.5">{totalPlays}</h4>
          </div>
        </div>

        <div className="glass-panel p-5 bg-emerald-950/10 border-emerald-500/10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Users</span>
            <h4 className="text-2xl font-black text-white mt-0.5">{totalUsers}</h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Moderation Queue (Left Side) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-slate-200">
            Moderation & Songs Queue
          </h3>

          <div className="glass-panel overflow-hidden border border-white/5 bg-slate-900/10">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 font-bold uppercase text-[10px] tracking-wider bg-slate-950/40">
                    <th className="p-4">Song Info</th>
                    <th className="p-4">Genre</th>
                    <th className="p-4">Origin</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tracks.map(track => {
                    const isDefault = track.id.startsWith('track-') && parseInt(track.id.split('-')[1]) < 10;
                    return (
                      <tr key={track.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4 flex items-center gap-3">
                          <img src={track.coverUrl} alt="" className="w-10 h-10 rounded object-cover shrink-0 border border-white/10" />
                          <div className="min-w-0 flex flex-col">
                            <span className="font-bold text-slate-200 truncate">{track.title}</span>
                            <span className="text-xs text-slate-400 truncate">{track.artist}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-semibold px-2 py-0.5 bg-white/5 text-slate-400 rounded">
                            {track.genre}
                          </span>
                        </td>
                        <td className="p-4 text-xs font-medium text-slate-400">
                          {isDefault ? 'Default Catalog' : 'Creator Upload'}
                        </td>
                        <td className="p-4">
                          {track.isApproved ? (
                            <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wide bg-emerald-500/10 px-2 py-0.5 rounded">
                              Live
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wide bg-amber-500/10 px-2 py-0.5 rounded animate-pulse">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {!track.isApproved && (
                              <button
                                onClick={() => handleApprove(track.id)}
                                className="w-7 h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-600 text-emerald-400 hover:text-white flex items-center justify-center transition-colors"
                                title="Approve song to publish globally"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(track.id)}
                              className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white flex items-center justify-center transition-colors"
                              title="Delete song permanently"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {tracks.length === 0 && (
              <div className="text-center py-12 text-slate-500 text-sm">
                No songs in the database.
              </div>
            )}
          </div>
        </div>

        {/* User Role Management (Right Side) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-slate-200">
            User Roles Management
          </h3>

          <div className="glass-panel border border-white/5 bg-slate-900/10 p-4 flex flex-col gap-3">
            {users.map(user => (
              <div key={user.id} className="flex items-center justify-between gap-3 p-2 bg-slate-950/20 border border-white/5 rounded-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={user.avatar} alt="" className="w-9 h-9 rounded-lg bg-slate-800 shrink-0 border border-white/5" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-slate-200 truncate">{user.name}</span>
                    <span className="text-[10px] text-slate-500 capitalize">{user.role}</span>
                  </div>
                </div>

                {user.id === 'user-me' ? (
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value as any)}
                    className="text-xs bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-indigo-400 font-semibold"
                  >
                    <option value="listener">Listener</option>
                    <option value="creator">Creator</option>
                    <option value="admin">Admin</option>
                  </select>
                ) : (
                  <span className="text-[10px] font-bold text-slate-500 bg-white/5 px-2.5 py-1 rounded-md capitalize">
                    {user.role}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Simple Clock Icon replacement helper
const ClockIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
