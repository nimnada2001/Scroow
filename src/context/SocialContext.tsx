import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, UserRole, Playlist, JamRoom, Message, Track, PlaylistItem } from '../types';
import { useAudioEngine } from './AudioEngineContext';

interface SocialContextProps {
  currentUser: User;
  users: User[];
  playlists: Playlist[];
  activeRoom: JamRoom | null;
  changeRole: (role: UserRole) => void;
  createPlaylist: (name: string, description: string) => void;
  togglePlaylistCollaboration: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  ratePlaylistItem: (playlistId: string, itemId: string, rating: number) => void;
  createRoom: (name: string) => JamRoom;
  joinRoom: (code: string) => boolean;
  leaveRoom: () => void;
  suggestTrackToRoom: (trackId: string) => void;
  voteTrackInRoom: (trackId: string) => void;
  sendRoomMessage: (text: string) => void;
  sendRoomReaction: (emoji: string) => void;
  reactions: { id: string; emoji: string; x: number }[];
  clearReaction: (id: string) => void;
  generateBlend: (friendId: string) => { matchPercent: number; blendPlaylist: Playlist; description: string };
  simulatedFriendActivity: { userId: string; trackId: string; timestamp: string; action: string }[];
}

const SocialContext = createContext<SocialContextProps | undefined>(undefined);

const MOCK_USERS: User[] = [
  { id: 'user-me', name: 'You (Alex)', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Alex', role: 'listener' },
  { id: 'user-sophia', name: 'Sophia', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Sophia', role: 'listener' },
  { id: 'user-ethan', name: 'Ethan', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Ethan', role: 'listener' },
  { id: 'user-olivia', name: 'Olivia', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Olivia', role: 'creator' },
  { id: 'user-marcus', name: 'Marcus', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Marcus', role: 'admin' },
];

export const SocialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { tracks, playTrack, addToQueue } = useAudioEngine();

  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem('scroow_playlists');
    if (saved) return JSON.parse(saved);
    
    // Seed default playlists
    return [
      {
        id: 'playlist-1',
        name: 'Road Trip Jam 🚗',
        description: 'High-energy electronic beats and synthwave for driving under the night sky.',
        coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80',
        isCollaborative: true,
        createdBy: 'Sophia',
        items: [
          { id: 'item-1', trackId: 'track-1', addedBy: 'Sophia', addedAt: new Date().toISOString(), ratings: { 'user-sophia': 5 } },
          { id: 'item-2', trackId: 'track-4', addedBy: 'Marcus', addedAt: new Date().toISOString(), ratings: { 'user-marcus': 4, 'user-me': 5 } },
        ],
        activityLog: [
          { id: 'act-1', text: 'Sophia created the playlist', timestamp: new Date(Date.now() - 36000000).toISOString() },
          { id: 'act-2', text: 'Sophia added Neon Odyssey', timestamp: new Date(Date.now() - 35000000).toISOString() },
          { id: 'act-3', text: 'Marcus added Club Genesis', timestamp: new Date(Date.now() - 18000000).toISOString() },
          { id: 'act-4', text: 'You liked Club Genesis', timestamp: new Date(Date.now() - 12000000).toISOString() },
        ]
      },
      {
        id: 'playlist-2',
        name: 'Cozy Chill Zone ☕',
        description: 'Calm lofi instrumentals for studying, writing, or unwinding.',
        coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&q=80',
        isCollaborative: false,
        createdBy: 'Ethan',
        items: [
          { id: 'item-3', trackId: 'track-2', addedBy: 'Ethan', addedAt: new Date().toISOString(), ratings: { 'user-ethan': 5 } },
          { id: 'item-4', trackId: 'track-3', addedBy: 'Ethan', addedAt: new Date().toISOString(), ratings: { 'user-ethan': 4 } },
        ],
        activityLog: [
          { id: 'act-5', text: 'Ethan created the playlist', timestamp: new Date(Date.now() - 72000000).toISOString() },
          { id: 'act-6', text: 'Ethan added Midnight Coffee', timestamp: new Date(Date.now() - 71000000).toISOString() },
          { id: 'act-7', text: 'Ethan added Digital Rainstorm', timestamp: new Date(Date.now() - 70000000).toISOString() }
        ]
      }
    ];
  });

  const [activeRoom, setActiveRoom] = useState<JamRoom | null>(null);
  const [reactions, setReactions] = useState<{ id: string; emoji: string; x: number }[]>([]);
  const [simulatedFriendActivity, setSimulatedFriendActivity] = useState<{ userId: string; trackId: string; timestamp: string; action: string }[]>([]);
  
  const simulationIntervalRef = useRef<number | null>(null);
  const friendActivityIntervalRef = useRef<number | null>(null);

  // Sync playlists to localStorage
  useEffect(() => {
    localStorage.setItem('scroow_playlists', JSON.stringify(playlists));
  }, [playlists]);

  // Role management helper
  const changeRole = (role: UserRole) => {
    setCurrentUser(prev => ({
      ...prev,
      role,
      name: role === 'listener' ? 'You (Alex)' : role === 'creator' ? 'You (DJ Neon)' : 'You (SysAdmin)',
      avatar: role === 'listener' 
        ? 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Alex'
        : role === 'creator'
        ? 'https://api.dicebear.com/7.x/pixel-art/svg?seed=DJNeon'
        : 'https://api.dicebear.com/7.x/pixel-art/svg?seed=SysAdmin'
    }));
  };

  // 1. Playlists Operations
  const createPlaylist = (name: string, description: string) => {
    const newPlaylist: Playlist = {
      id: `playlist-${Date.now()}`,
      name,
      description,
      coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&q=80', // default cover
      isCollaborative: false,
      createdBy: currentUser.name,
      items: [],
      activityLog: [{
        id: `act-${Date.now()}`,
        text: `${currentUser.name} created the playlist`,
        timestamp: new Date().toISOString()
      }]
    };
    setPlaylists(prev => [newPlaylist, ...prev]);
  };

  const togglePlaylistCollaboration = (playlistId: string) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id !== playlistId) return p;
      const nextVal = !p.isCollaborative;
      return {
        ...p,
        isCollaborative: nextVal,
        activityLog: [
          {
            id: `act-${Date.now()}`,
            text: `${currentUser.name} turned collaboration ${nextVal ? 'ON' : 'OFF'}`,
            timestamp: new Date().toISOString()
          },
          ...p.activityLog
        ]
      };
    }));
  };

  const addTrackToPlaylist = (playlistId: string, trackId: string) => {
    const track = tracks.find(t => t.id === trackId);
    if (!track) return;
    
    setPlaylists(prev => prev.map(p => {
      if (p.id !== playlistId) return p;
      // Check if already exists
      if (p.items.some(item => item.trackId === trackId)) return p;

      const newItem: PlaylistItem = {
        id: `item-${Date.now()}`,
        trackId,
        addedBy: currentUser.name,
        addedAt: new Date().toISOString(),
        ratings: {}
      };

      return {
        ...p,
        items: [...p.items, newItem],
        activityLog: [
          {
            id: `act-${Date.now()}`,
            text: `${currentUser.name} added "${track.title}"`,
            timestamp: new Date().toISOString()
          },
          ...p.activityLog
        ]
      };
    }));
  };

  const removeTrackFromPlaylist = (playlistId: string, trackId: string) => {
    const track = tracks.find(t => t.id === trackId);
    setPlaylists(prev => prev.map(p => {
      if (p.id !== playlistId) return p;
      return {
        ...p,
        items: p.items.filter(item => item.trackId !== trackId),
        activityLog: [
          {
            id: `act-${Date.now()}`,
            text: `${currentUser.name} removed "${track ? track.title : 'Track'}"`,
            timestamp: new Date().toISOString()
          },
          ...p.activityLog
        ]
      };
    }));
  };

  const ratePlaylistItem = (playlistId: string, itemId: string, rating: number) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id !== playlistId) return p;
      return {
        ...p,
        items: p.items.map(item => {
          if (item.id !== itemId) return item;
          return {
            ...item,
            ratings: {
              ...item.ratings,
              [currentUser.id]: rating
            }
          };
        })
      };
    }));
  };

  // 2. Room Operations
  const createRoom = (name: string): JamRoom => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const newRoom: JamRoom = {
      id: `room-${Date.now()}`,
      name,
      code,
      hostId: currentUser.id,
      currentTrackId: tracks[0]?.id || null,
      isPlaying: false,
      progress: 0,
      queue: [],
      members: [
        { id: currentUser.id, name: currentUser.name, avatar: currentUser.avatar, isHost: true }
      ],
      chat: [
        {
          id: `msg-${Date.now()}`,
          userId: 'system',
          userName: 'System',
          avatar: '',
          text: `Listening party room "${name}" created. Code: ${code}`,
          timestamp: new Date().toISOString()
        }
      ]
    };
    setActiveRoom(newRoom);
    return newRoom;
  };

  const joinRoom = (code: string): boolean => {
    // Basic verification - simulate success
    const codeClean = code.trim();
    if (codeClean.length !== 6) return false;

    // Join room
    const targetRoom: JamRoom = {
      id: `room-join-${Date.now()}`,
      name: `Synced Room #${codeClean}`,
      code: codeClean,
      hostId: 'user-sophia', // Sophia is host
      currentTrackId: tracks[0]?.id || null,
      isPlaying: true,
      progress: 0,
      queue: [
        { id: 'q-1', trackId: tracks[1]?.id || 'track-2', votes: ['user-sophia'], addedBy: 'Sophia' }
      ],
      members: [
        { id: 'user-sophia', name: 'Sophia', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Sophia', isHost: true },
        { id: 'user-ethan', name: 'Ethan', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Ethan', isHost: false },
        { id: currentUser.id, name: currentUser.name, avatar: currentUser.avatar, isHost: false }
      ],
      chat: [
        {
          id: `msg-1`,
          userId: 'system',
          userName: 'System',
          avatar: '',
          text: `You joined Jam Room ${codeClean}`,
          timestamp: new Date().toISOString()
        },
        {
          id: `msg-2`,
          userId: 'user-sophia',
          userName: 'Sophia',
          avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Sophia',
          text: 'Hey! Welcome to the jam session 🎧',
          timestamp: new Date(Date.now() - 60000).toISOString()
        }
      ]
    };

    setActiveRoom(targetRoom);

    // Sync audio engine to play the room's track
    if (tracks[0]) {
      playTrack(tracks[0]);
    }
    
    return true;
  };

  const leaveRoom = () => {
    setActiveRoom(null);
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
  };

  const sendRoomMessage = (text: string) => {
    if (!activeRoom) return;
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      avatar: currentUser.avatar,
      text,
      timestamp: new Date().toISOString()
    };
    setActiveRoom(prev => {
      if (!prev) return null;
      return {
        ...prev,
        chat: [...prev.chat, newMessage]
      };
    });
  };

  const triggerReactionAnimation = (emoji: string) => {
    const id = `react-${Date.now()}-${Math.random()}`;
    const x = 30 + Math.random() * 40; // Percent offset from center
    setReactions(prev => [...prev, { id, emoji, x }]);
  };

  const sendRoomReaction = (emoji: string) => {
    if (!activeRoom) return;
    triggerReactionAnimation(emoji);

    // Simulate websocket distribution by updating chat message (for trace logging)
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      avatar: currentUser.avatar,
      text: `reacted ${emoji}`,
      timestamp: new Date().toISOString(),
      reaction: emoji
    };

    setActiveRoom(prev => {
      if (!prev) return null;
      return {
        ...prev,
        chat: [...prev.chat, newMessage]
      };
    });
  };

  const clearReaction = (id: string) => {
    setReactions(prev => prev.filter(r => r.id !== id));
  };

  const suggestTrackToRoom = (trackId: string) => {
    if (!activeRoom) return;
    const track = tracks.find(t => t.id === trackId);
    if (!track) return;

    // Check if track is already in room queue
    if (activeRoom.queue.some(q => q.trackId === trackId)) return;

    const newQueueItem = {
      id: `qi-${Date.now()}`,
      trackId,
      votes: [currentUser.id],
      addedBy: currentUser.name
    };

    setActiveRoom(prev => {
      if (!prev) return null;
      return {
        ...prev,
        queue: [...prev.queue, newQueueItem],
        chat: [
          ...prev.chat,
          {
            id: `msg-${Date.now()}`,
            userId: 'system',
            userName: 'System',
            avatar: '',
            text: `${currentUser.name} suggested "${track.title}"`,
            timestamp: new Date().toISOString()
          }
        ]
      };
    });
  };

  const voteTrackInRoom = (trackId: string) => {
    if (!activeRoom) return;

    setActiveRoom(prev => {
      if (!prev) return null;
      let trackName = '';
      const updatedQueue = prev.queue.map(q => {
        if (q.trackId !== trackId) return q;
        const track = tracks.find(t => t.id === trackId);
        trackName = track ? track.title : 'Track';
        const hasVoted = q.votes.includes(currentUser.id);
        const nextVotes = hasVoted 
          ? q.votes.filter(v => v !== currentUser.id) 
          : [...q.votes, currentUser.id];
        
        return {
          ...q,
          votes: nextVotes
        };
      });

      // Sort queue by vote length descending
      updatedQueue.sort((a, b) => b.votes.length - a.votes.length);

      return {
        ...prev,
        queue: updatedQueue,
        chat: [
          ...prev.chat,
          {
            id: `msg-${Date.now()}`,
            userId: 'system',
            userName: 'System',
            avatar: '',
            text: `${currentUser.name} ${updatedQueue.find(q => q.trackId === trackId)?.votes.includes(currentUser.id) ? 'upvoted' : 'removed vote from'} "${trackName}"`,
            timestamp: new Date().toISOString()
          }
        ]
      };
    });
  };

  // 3. Jam Room Social Simulation Ticker
  useEffect(() => {
    if (!activeRoom) return;

    // Start tick simulation
    simulationIntervalRef.current = window.setInterval(() => {
      const bots = MOCK_USERS.filter(u => u.id !== currentUser.id);
      const randomBot = bots[Math.floor(Math.random() * bots.length)];
      
      const actions = ['chat', 'reaction', 'vote', 'suggest'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];

      if (randomAction === 'chat') {
        const chats = [
          'This visualizer is insane! 🤩',
          'Oh, I love cyber pulse! Synthesizers are amazing here.',
          'Add some acoustic vibes next please.',
          'Is anyone studying or working right now?',
          'Vibing so hard. Best listening party ever.',
          'This track is absolute heat 🔥🔥',
          'Let me queue up some lofi tracks.'
        ];
        const randomText = chats[Math.floor(Math.random() * chats.length)];
        
        setActiveRoom(prev => {
          if (!prev) return null;
          return {
            ...prev,
            chat: [
              ...prev.chat,
              {
                id: `msg-sim-${Date.now()}`,
                userId: randomBot.id,
                userName: randomBot.name,
                avatar: randomBot.avatar,
                text: randomText,
                timestamp: new Date().toISOString()
              }
            ]
          };
        });
      } else if (randomAction === 'reaction') {
        const emojis = ['🔥', '❤️', '🕺', '😮', '👏', '💯', '✨'];
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        
        triggerReactionAnimation(randomEmoji);
        
        setActiveRoom(prev => {
          if (!prev) return null;
          return {
            ...prev,
            chat: [
              ...prev.chat,
              {
                id: `msg-sim-${Date.now()}`,
                userId: randomBot.id,
                userName: randomBot.name,
                avatar: randomBot.avatar,
                text: `reacted ${randomEmoji}`,
                timestamp: new Date().toISOString(),
                reaction: randomEmoji
              }
            ]
          };
        });
      } else if (randomAction === 'vote') {
        setActiveRoom(prev => {
          if (!prev || prev.queue.length === 0) return prev;
          // Upvote a random queue item
          const randomItemIndex = Math.floor(Math.random() * prev.queue.length);
          const queueItem = prev.queue[randomItemIndex];
          const hasVoted = queueItem.votes.includes(randomBot.id);
          
          const nextVotes = hasVoted
            ? queueItem.votes.filter(id => id !== randomBot.id)
            : [...queueItem.votes, randomBot.id];
          
          const nextQueue = prev.queue.map((item, idx) => 
            idx === randomItemIndex ? { ...item, votes: nextVotes } : item
          );
          
          // Re-sort queue
          nextQueue.sort((a, b) => b.votes.length - a.votes.length);

          const track = tracks.find(t => t.id === queueItem.trackId);

          return {
            ...prev,
            queue: nextQueue,
            chat: [
              ...prev.chat,
              {
                id: `msg-sim-${Date.now()}`,
                userId: 'system',
                userName: 'System',
                avatar: '',
                text: `${randomBot.name} ${nextVotes.includes(randomBot.id) ? 'upvoted' : 'removed vote from'} "${track ? track.title : 'Track'}"`,
                timestamp: new Date().toISOString()
              }
            ]
          };
        });
      } else if (randomAction === 'suggest') {
        setActiveRoom(prev => {
          if (!prev) return null;
          // Suggest a track not currently in the queue and not currently playing
          const currentTrackId = prev.currentTrackId;
          const queuedTrackIds = prev.queue.map(q => q.trackId);
          const availableTracks = tracks.filter(t => t.id !== currentTrackId && !queuedTrackIds.includes(t.id) && t.isApproved);
          
          if (availableTracks.length === 0) return prev;
          
          const randomTrack = availableTracks[Math.floor(Math.random() * availableTracks.length)];
          const newQi = {
            id: `qi-sim-${Date.now()}`,
            trackId: randomTrack.id,
            votes: [randomBot.id],
            addedBy: randomBot.name
          };

          const nextQueue = [...prev.queue, newQi];
          nextQueue.sort((a, b) => b.votes.length - a.votes.length);

          return {
            ...prev,
            queue: nextQueue,
            chat: [
              ...prev.chat,
              {
                id: `msg-sim-${Date.now()}`,
                userId: 'system',
                userName: 'System',
                avatar: '',
                text: `${randomBot.name} suggested "${randomTrack.title}"`,
                timestamp: new Date().toISOString()
              }
            ]
          };
        });
      }
    }, 9000);

    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
      }
    };
  }, [activeRoom, tracks, currentUser]);

  // 4. Friend Activity Live Simulation
  useEffect(() => {
    // Seed initial activity
    setSimulatedFriendActivity([
      { userId: 'user-sophia', trackId: 'track-1', timestamp: new Date(Date.now() - 120000).toISOString(), action: 'listening to' },
      { userId: 'user-ethan', trackId: 'track-2', timestamp: new Date(Date.now() - 340000).toISOString(), action: 'studying with' },
      { userId: 'user-olivia', trackId: 'track-4', timestamp: new Date(Date.now() - 600000).toISOString(), action: 'creating track' }
    ]);

    friendActivityIntervalRef.current = window.setInterval(() => {
      const bots = MOCK_USERS.filter(u => u.id !== currentUser.id);
      const randomBot = bots[Math.floor(Math.random() * bots.length)];
      const approvedTracks = tracks.filter(t => t.isApproved);
      if (approvedTracks.length === 0) return;
      const randomTrack = approvedTracks[Math.floor(Math.random() * approvedTracks.length)];
      
      const actions = ['listening to', 'vibing with', 'on loop:'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];

      setSimulatedFriendActivity(prev => [
        {
          userId: randomBot.id,
          trackId: randomTrack.id,
          timestamp: new Date().toISOString(),
          action: randomAction
        },
        ...prev.slice(0, 9) // Keep last 10 entries
      ]);
    }, 15000);

    return () => {
      if (friendActivityIntervalRef.current) {
        clearInterval(friendActivityIntervalRef.current);
        friendActivityIntervalRef.current = null;
      }
    };
  }, [tracks, currentUser]);

  // 5. Taste Blend Matcher
  const generateBlend = (friendId: string) => {
    const friend = MOCK_USERS.find(u => u.id === friendId);
    if (!friend) throw new Error("Friend not found");

    // Match calculation mock based on friend profile
    let matchPercent = 75;
    let blendTracks: Track[] = [];
    let description = "";

    const approvedTracks = tracks.filter(t => t.isApproved);

    if (friendId === 'user-sophia') {
      matchPercent = 88;
      // Sophia loves electronic/synthwave
      blendTracks = approvedTracks.filter(t => t.genre === 'Synthwave' || t.genre === 'Electronic');
      description = "Your taste overlaps heavily in high-tempo Electronic rhythms. You both share a love for neon-lit night drives and pumping synth lines.";
    } else if (friendId === 'user-ethan') {
      matchPercent = 64;
      // Ethan loves Lofi and Chill
      blendTracks = approvedTracks.filter(t => t.genre === 'Lofi' || t.genre === 'Ambient');
      description = "A peaceful fusion of moods. While you enjoy driving tempos, you connect on rainy-day coffee shop instrumentals and slow-paced acoustic sounds.";
    } else if (friendId === 'user-olivia') {
      matchPercent = 94;
      // Olivia is a creator of synth and electronic
      blendTracks = approvedTracks.filter(t => t.genre === 'Electronic' || t.genre === 'Synthwave' || t.genre === 'Techno');
      description = "Almost a perfect copy! You both love underground techno structures, heavy sub-bass lines, and futuristic synthesizer soundscapes.";
    } else {
      matchPercent = 71;
      blendTracks = [approvedTracks[0], approvedTracks[1]].filter(Boolean);
      description = "A well-rounded crossover. You share matching interests in mainstream pop rhythms, vocal mixes, and relaxing bedroom lofi beats.";
    }

    // Ensure we have some items in the blend playlist
    if (blendTracks.length === 0 && approvedTracks.length > 0) {
      blendTracks = approvedTracks.slice(0, 2);
    }

    const blendPlaylist: Playlist = {
      id: `blend-${friendId}-${Date.now()}`,
      name: `${currentUser.name.split(' ')[0]} + ${friend.name} Blend 🌀`,
      description: `A custom playlist showing how your tastes merge. Match score: ${matchPercent}%`,
      coverUrl: friend.avatar,
      isCollaborative: true,
      createdBy: 'Scroow Blend Engine',
      items: blendTracks.map((t, idx) => ({
        id: `blend-item-${idx}-${Date.now()}`,
        trackId: t.id,
        addedBy: 'Blend Engine',
        addedAt: new Date().toISOString(),
        ratings: {}
      })),
      activityLog: [
        { id: `blend-act-${Date.now()}`, text: `Blend playlist generated with ${matchPercent}% match rate`, timestamp: new Date().toISOString() }
      ]
    };

    return {
      matchPercent,
      blendPlaylist,
      description
    };
  };

  return (
    <SocialContext.Provider value={{
      currentUser,
      users: MOCK_USERS,
      playlists,
      activeRoom,
      changeRole,
      createPlaylist,
      togglePlaylistCollaboration,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      ratePlaylistItem,
      createRoom,
      joinRoom,
      leaveRoom,
      suggestTrackToRoom,
      voteTrackInRoom,
      sendRoomMessage,
      sendRoomReaction,
      reactions,
      clearReaction,
      generateBlend,
      simulatedFriendActivity
    }}>
      {children}
    </SocialContext.Provider>
  );
};

export const useSocial = () => {
  const context = useContext(SocialContext);
  if (context === undefined) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
};
