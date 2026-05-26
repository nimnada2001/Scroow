import React, { useState } from 'react';
import { AudioEngineProvider, useAudioEngine } from './context/AudioEngineContext';
import { SocialProvider, useSocial } from './context/SocialContext';
import { Sidebar } from './components/Navigation/Sidebar';
import { AudioPlayer } from './components/Player/AudioPlayer';
import { Visualizer } from './components/Player/Visualizer';
import { LyricsSync } from './components/Player/LyricsSync';
import { Dashboard } from './components/Dashboard/Dashboard';
import { RoomLobby } from './components/JamRoom/RoomLobby';
import { RoomDashboard } from './components/JamRoom/RoomDashboard';
import { JamChat } from './components/JamRoom/JamChat';
import { PlaylistHub } from './components/Playlists/PlaylistHub';
import { PlaylistView } from './components/Playlists/PlaylistView';
import { FriendsActivity } from './components/SocialFeed/FriendsActivity';
import { TasteBlend } from './components/TasteBlend/TasteBlend';
import { CreatorStudio } from './components/CreatorStudio/CreatorStudio';
import { AdminDashboard } from './components/AdminDashboard/AdminDashboard';
import { Playlist } from './types';
import { Shield, Sparkles, UserCheck, Flame } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentUser, changeRole, activeRoom } = useSocial();
  const { currentTrack } = useAudioEngine();

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  
  // Side panel toggle states
  const [showVisualizerPanel, setShowVisualizerPanel] = useState<boolean>(true);
  const [showLyricsPanel, setShowLyricsPanel] = useState<boolean>(false);

  // Role Swapper trigger
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    changeRole(e.target.value as any);
  };

  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'jam':
        return activeRoom ? <RoomDashboard /> : <RoomLobby />;
      case 'playlists':
        return selectedPlaylist ? (
          <PlaylistView 
            playlist={selectedPlaylist} 
            onBack={() => setSelectedPlaylist(null)} 
          />
        ) : (
          <PlaylistHub onSelectPlaylist={setSelectedPlaylist} />
        );
      case 'blend':
        return (
          <TasteBlend 
            setCurrentView={setCurrentView} 
            setSelectedPlaylist={setSelectedPlaylist} 
          />
        );
      case 'creator':
        return <CreatorStudio />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 overflow-hidden relative">
      {/* Dynamic Background Neon Blobs */}
      <div className="ambient-bg-glow glow-indigo" />
      <div className="ambient-bg-glow glow-violet" />
      <div className="ambient-bg-glow glow-cyan" />

      {/* Top Header Controls Area */}
      <header className="h-16 border-b border-white/5 px-6 flex items-center justify-between relative z-20 shrink-0 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          {currentUser.role === 'admin' && (
            <span className="text-[10px] font-black text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md flex items-center gap-1.5 uppercase tracking-wide">
              <Shield className="w-3 h-3" />
              Admin Access Active
            </span>
          )}
          {currentUser.role === 'creator' && (
            <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md flex items-center gap-1.5 uppercase tracking-wide">
              <Flame className="w-3 h-3" />
              Creator Studio Connected
            </span>
          )}
          {currentUser.role === 'listener' && (
            <span className="text-[10px] font-black text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md flex items-center gap-1.5 uppercase tracking-wide">
              <UserCheck className="w-3 h-3" />
              Standard Listener mode
            </span>
          )}
        </div>

        {/* Demo Role Switcher Dropdown */}
        <div className="flex items-center gap-3">
          <label htmlFor="role-select" className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            Switch Demo Role:
          </label>
          <select 
            id="role-select"
            value={currentUser.role}
            onChange={handleRoleChange}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-indigo-400 font-extrabold cursor-pointer focus:border-indigo-500 transition-colors"
          >
            <option value="listener">Regular Listener</option>
            <option value="creator">Creator Profile</option>
            <option value="admin">SysAdmin Control</option>
          </select>
        </div>
      </header>

      {/* Main Core Body Shell */}
      <div className="flex flex-1 overflow-hidden relative z-10 h-[calc(100vh-4rem-6rem)]">
        {/* Sidebar Nav */}
        <Sidebar 
          currentView={currentView} 
          setCurrentView={(v) => {
            setCurrentView(v);
            // Reset sub-pages
            if (v !== 'playlists') setSelectedPlaylist(null);
          }} 
        />

        {/* Dynamic Center Contents panel */}
        <main className="flex-1 flex overflow-hidden bg-slate-900/10 relative">
          {renderActiveView()}
          
          {/* Jam Room Chat Feed Integrated into Room Dashboard */}
          {currentView === 'jam' && activeRoom && (
            <JamChat />
          )}
        </main>

        {/* Slide-over Active Visualizer & Lyrics Panels */}
        {(showVisualizerPanel || showLyricsPanel) && currentTrack && (
          <aside className="w-80 lg:w-96 flex flex-col gap-4 p-4 shrink-0 border-l border-white/5 bg-slate-950/20 overflow-hidden h-full">
            {showVisualizerPanel && (
              <div className="flex-1 min-h-0">
                <Visualizer />
              </div>
            )}
            {showLyricsPanel && (
              <div className="flex-1 min-h-0">
                <LyricsSync />
              </div>
            )}
          </aside>
        )}

        {/* Social Activity Drawer (Dashboard only) */}
        {currentView === 'dashboard' && (
          <FriendsActivity />
        )}
      </div>

      {/* Continuous Bottom Player panel */}
      <AudioPlayer 
        showVisualizerPanel={showVisualizerPanel}
        setShowVisualizerPanel={setShowVisualizerPanel}
        showLyricsPanel={showLyricsPanel}
        setShowLyricsPanel={setShowLyricsPanel}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AudioEngineProvider>
      <SocialProvider>
        <AppContent />
      </SocialProvider>
    </AudioEngineProvider>
  );
};

export default App;
