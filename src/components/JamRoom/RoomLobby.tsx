import React, { useState } from 'react';
import { useSocial } from '../../context/SocialContext';
import { Radio, Plus, Users, LogIn, AlertCircle } from 'lucide-react';

export const RoomLobby: React.FC = () => {
  const { createRoom, joinRoom } = useSocial();
  const [roomName, setRoomName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [lobbyError, setLobbyError] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) {
      setLobbyError('Room name is required.');
      return;
    }
    setLobbyError('');
    createRoom(roomName);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim() || joinCode.length !== 6) {
      setLobbyError('Please enter a valid 6-digit room code.');
      return;
    }
    
    setLobbyError('');
    const success = joinRoom(joinCode);
    if (!success) {
      setLobbyError('Failed to connect to the session. Verify the code.');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 w-full relative z-10 max-w-4xl mx-auto h-full">
      <div className="text-center flex flex-col items-center gap-2.5 mb-10 shrink-0">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center shadow-xl shadow-indigo-500/20">
          <Radio className="w-9 h-9 text-white animate-pulse" />
        </div>
        <h2 className="text-3xl font-extrabold text-white font-display">
          Scroow listening Parties
        </h2>
        <p className="text-slate-400 text-sm max-w-md">
          Create a private room to share music with real-time audio sync, chat, upvote queues, and float reactions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full items-stretch">
        {/* Create Room Box */}
        <div className="glass-panel p-6 flex flex-col justify-between border border-white/5 bg-slate-900/20">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Plus className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">
                Host a Jam Session
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Become the host, select tracks, and control queue permissions.
            </p>
          </div>

          <form onSubmit={handleCreate} className="flex flex-col gap-3 mt-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Listening Party Title
              </label>
              <input 
                type="text" 
                placeholder="e.g. Late Night Synthwave Chill" 
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 font-bold text-sm mt-1">
              Start Session
            </button>
          </form>
        </div>

        {/* Join Room Box */}
        <div className="glass-panel p-6 flex flex-col justify-between border border-white/5 bg-slate-900/20">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                <LogIn className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">
                Join Active Jam
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Enter a friend's PIN code. Try <strong className="text-slate-300">123456</strong> to connect to Sophia's active room!
            </p>
          </div>

          <form onSubmit={handleJoin} className="flex flex-col gap-3 mt-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                6-Digit PIN Code
              </label>
              <input 
                type="text" 
                placeholder="e.g. 123456" 
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                maxLength={6}
                required
              />
            </div>
            <button type="submit" className="btn-secondary w-full py-2.5 font-bold text-sm mt-1 hover:border-cyan-500/50 hover:bg-cyan-500/5 hover:text-cyan-300">
              Join Party
            </button>
          </form>
        </div>
      </div>

      {/* Error message */}
      {lobbyError && (
        <div className="mt-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-red-400 text-xs font-semibold">
          <AlertCircle className="w-4.5 h-4.5 shrink-0" />
          {lobbyError}
        </div>
      )}
    </div>
  );
};
