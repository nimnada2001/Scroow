import React from 'react';
import { useSocial } from '../../context/SocialContext';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { 
  Home, 
  Radio, 
  Music, 
  Users, 
  UploadCloud, 
  ShieldAlert, 
  LogOut,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const { currentUser, activeRoom, leaveRoom } = useSocial();
  const { currentTrack } = useAudioEngine();

  const menuItems = [
    { id: 'dashboard', name: 'Home', icon: Home, roles: ['listener', 'creator', 'admin'] },
    { id: 'jam', name: 'Jam Room', icon: Radio, roles: ['listener', 'creator', 'admin'], highlight: !!activeRoom },
    { id: 'playlists', name: 'Playlists', icon: Music, roles: ['listener', 'creator', 'admin'] },
    { id: 'blend', name: 'Taste Blend', icon: Sparkles, roles: ['listener', 'creator', 'admin'] },
    { id: 'creator', name: 'Creator Studio', icon: UploadCloud, roles: ['creator'] },
    { id: 'admin', name: 'Admin Control', icon: ShieldAlert, roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside className="w-64 glass-panel h-full flex flex-col justify-between p-4 border-r border-white/5 relative z-10">
      <div className="flex flex-col gap-6">
        {/* Logo Branding */}
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Radio className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-display">
              SCROOW
            </h1>
            <span className="text-xs text-cyan-400 font-semibold tracking-wider uppercase">
              Social Audio
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1.5">
          {filteredItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-600/35 to-indigo-700/10 text-white border-l-4 border-indigo-500 shadow-md' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${
                  isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                } ${item.highlight ? 'text-cyan-400 animate-pulse' : ''}`} />
                
                <span>{item.name}</span>

                {item.highlight && (
                  <span className="absolute right-3 w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-lg shadow-cyan-500/50 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info / Currently Active Room Status */}
      <div className="flex flex-col gap-4">
        {activeRoom && (
          <div className="p-3 bg-cyan-950/20 border border-cyan-800/30 rounded-xl flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                Connected Jam
              </span>
              <button 
                onClick={leaveRoom}
                className="text-slate-400 hover:text-red-400 transition-colors"
                title="Leave room"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-sm font-semibold text-slate-200 truncate">
              {activeRoom.name}
            </span>
            <span className="text-xs text-slate-500">
              Code: <strong className="text-slate-300">{activeRoom.code}</strong> • {activeRoom.members.length} listening
            </span>
          </div>
        )}

        {/* User Card */}
        <div className="flex items-center gap-3 p-2 bg-white/5 border border-white/5 rounded-xl">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name} 
            className="w-10 h-10 rounded-lg bg-slate-800 border border-white/10"
          />
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-semibold text-slate-200 truncate">
              {currentUser.name}
            </span>
            <span className="text-xs font-medium text-slate-500 capitalize">
              {currentUser.role === 'listener' ? 'Listener' : currentUser.role === 'creator' ? 'Creator' : 'SysAdmin'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
