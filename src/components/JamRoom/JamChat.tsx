import React, { useState, useEffect, useRef } from 'react';
import { useSocial } from '../../context/SocialContext';
import { Send, Smile, Users } from 'lucide-react';

export const JamChat: React.FC = () => {
  const { 
    activeRoom, 
    sendRoomMessage, 
    sendRoomReaction, 
    reactions, 
    clearReaction 
  } = useSocial();
  
  const [messageText, setMessageText] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.chat]);

  // Handle reaction clear timers (so they clean up after animation completes)
  useEffect(() => {
    if (reactions.length === 0) return;
    
    const latest = reactions[reactions.length - 1];
    const timer = setTimeout(() => {
      clearReaction(latest.id);
    }, 2500); // match CSS duration in index.css

    return () => clearTimeout(timer);
  }, [reactions, clearReaction]);

  if (!activeRoom) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendRoomMessage(messageText);
    setMessageText('');
  };

  const reactionEmojis = ['🔥', '❤️', '🕺', '😮', '👏', '💯', '✨'];

  return (
    <div className="w-full lg:w-80 glass-panel border border-white/5 bg-slate-950/20 flex flex-col justify-between h-[450px] lg:h-full relative overflow-hidden shrink-0">
      {/* Floating Reaction Overlay Screen */}
      <div className="absolute inset-x-0 bottom-16 top-0 pointer-events-none overflow-hidden z-40">
        {reactions.map(react => (
          <span 
            key={react.id} 
            className="floating-reaction"
            style={{ left: `${react.x}%` }}
          >
            {react.emoji}
          </span>
        ))}
      </div>

      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-950/30">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Listening Group
          </span>
        </div>
        <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/30">
          {activeRoom.members.length} listening
        </span>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3.5">
        {activeRoom.chat.map((msg) => {
          const isSystem = msg.userId === 'system';
          const isReaction = msg.text.startsWith('reacted ');
          
          if (isSystem) {
            return (
              <div key={msg.id} className="text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-white/5 py-1 px-3 rounded-lg mx-auto">
                {msg.text}
              </div>
            );
          }

          if (isReaction && msg.reaction) {
            return (
              <div key={msg.id} className="flex items-center gap-2 self-center bg-indigo-900/10 px-3 py-1 rounded-full text-xs text-indigo-400 font-semibold border border-indigo-500/10">
                <img src={msg.avatar} alt="" className="w-4 h-4 rounded-full bg-slate-800" />
                <span>{msg.userName.split(' ')[0]} sent {msg.reaction}</span>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-2.5 max-w-[85%]">
              <img 
                src={msg.avatar} 
                alt={msg.userName} 
                className="w-7 h-7 rounded-lg bg-slate-800 shrink-0 border border-white/10"
              />
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs font-bold text-slate-300 truncate">
                    {msg.userName}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="mt-1 bg-white/5 px-3 py-2 rounded-xl rounded-tl-none text-xs text-slate-200 border border-white/5 leading-relaxed break-words">
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Input panel & reaction bar */}
      <div className="p-4 border-t border-white/5 flex flex-col gap-3 bg-slate-950/30">
        {/* Emoji Strip */}
        <div className="flex justify-between items-center bg-slate-900/50 p-1.5 rounded-xl border border-white/5">
          <Smile className="w-3.5 h-3.5 text-slate-500 ml-1 shrink-0" />
          <div className="flex gap-1.5 overflow-x-auto">
            {reactionEmojis.map(emoji => (
              <button
                key={emoji}
                onClick={() => sendRoomReaction(emoji)}
                className="w-7 h-7 rounded-lg hover:bg-white/10 transition-colors text-sm flex items-center justify-center"
                title={`React with ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input 
            type="text" 
            placeholder="Say something to the group..." 
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:border-cyan-500"
          />
          <button 
            type="submit" 
            className="w-9 h-9 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white flex items-center justify-center shadow-lg shadow-cyan-500/10 active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
