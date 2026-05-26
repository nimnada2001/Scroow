import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track } from '../types';
import { DEFAULT_TRACKS } from '../data/tracks';

interface AudioEngineContextProps {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  analyser: AnalyserNode | null;
  queue: Track[];
  history: Track[];
  playTrack: (track: Track) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  changeVolume: (volume: number) => void;
  toggleMute: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  uploadTrack: (trackData: Omit<Track, 'id' | 'plays' | 'createdAt' | 'isApproved'>) => Track;
  approveTrack: (trackId: string) => void;
  deleteTrack: (trackId: string) => void;
  incrementPlayCount: (trackId: string) => void;
  triggerAudioContext: () => void;
}

const AudioEngineContext = createContext<AudioEngineContextProps | undefined>(undefined);

export const AudioEngineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tracks, setTracks] = useState<Track[]>(() => {
    const saved = localStorage.getItem('scroow_tracks');
    return saved ? JSON.parse(saved) : DEFAULT_TRACKS;
  });

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('scroow_volume');
    return saved ? parseFloat(saved) : 0.8;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);
  const [history, setHistory] = useState<Track[]>([]);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Synchronize tracks to localStorage
  useEffect(() => {
    localStorage.setItem('scroow_tracks', JSON.stringify(tracks));
  }, [tracks]);

  // Sync volume to localStorage
  useEffect(() => {
    localStorage.setItem('scroow_volume', volume.toString());
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Audio HTML Element setup
  useEffect(() => {
    const audio = new Audio();
    // Allow CORS for the Web Audio API visualizer on supported sources
    audio.crossOrigin = "anonymous";
    audioRef.current = audio;

    const handleCanPlay = () => {
      setDuration(audio.duration || 0);
    };

    const handleTimeUpdate = () => {
      setProgress(audio.currentTime || 0);
    };

    const handleEnded = () => {
      handleTrackEnded();
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      audio.pause();
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Set audio source when track changes
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;

    const wasPlaying = isPlaying;
    audioRef.current.src = currentTrack.url;
    audioRef.current.load();
    setProgress(0);

    if (wasPlaying) {
      audioRef.current.play().then(() => {
        initAnalyser();
      }).catch(err => {
        console.warn("Playback failed: ", err);
        setIsPlaying(false);
      });
    }
  }, [currentTrack]);

  // Initialize Web Audio Analyser Node (Must be triggered by user interaction)
  const initAnalyser = () => {
    if (!audioRef.current || analyserRef.current) {
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const analyserNode = ctx.createAnalyser();
      analyserNode.fftSize = 128; // Smaller size for cleaner frequency bins (64 bins)
      
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyserNode);
      analyserNode.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyserNode;
      sourceRef.current = source;
      setAnalyser(analyserNode);
    } catch (err) {
      console.warn("Web Audio API initialization failed:", err);
    }
  };

  const triggerAudioContext = () => {
    initAnalyser();
  };

  const handleTrackEnded = () => {
    setIsPlaying(false);
    // Dynamic queue navigation
    setQueue(prevQueue => {
      if (prevQueue.length > 0) {
        const next = prevQueue[0];
        // Move current to history
        if (currentTrack) {
          setHistory(h => [currentTrack, ...h.slice(0, 19)]);
          incrementPlayCount(currentTrack.id);
        }
        setCurrentTrack(next);
        setIsPlaying(true);
        return prevQueue.slice(1);
      } else {
        // Shuffle or loop could go here, or just stop
        if (currentTrack) {
          setHistory(h => [currentTrack, ...h.slice(0, 19)]);
          incrementPlayCount(currentTrack.id);
        }
        return [];
      }
    });
  };

  const playTrack = (track: Track) => {
    initAnalyser();
    if (currentTrack && currentTrack.id === track.id) {
      resumeTrack();
      return;
    }

    if (currentTrack) {
      setHistory(h => [currentTrack, ...h.slice(0, 19)]);
      incrementPlayCount(currentTrack.id);
    }
    setCurrentTrack(track);
    setIsPlaying(true);
    
    // Play immediately
    if (audioRef.current) {
      audioRef.current.src = track.url;
      audioRef.current.load();
      audioRef.current.play().then(() => {
        initAnalyser();
      }).catch(err => {
        console.warn("Autoplay blocked or failed:", err);
        setIsPlaying(false);
      });
    }
  };

  const pauseTrack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  };

  const resumeTrack = () => {
    initAnalyser();
    if (audioRef.current && currentTrack) {
      setIsPlaying(true);
      audioRef.current.play().catch(err => {
        console.warn("Resume play failed:", err);
        setIsPlaying(false);
      });
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseTrack();
    } else {
      if (currentTrack) {
        resumeTrack();
      } else if (tracks.length > 0) {
        // Play first approved track
        const firstApproved = tracks.find(t => t.isApproved);
        if (firstApproved) playTrack(firstApproved);
      }
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  const changeVolume = (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolume(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const nextTrack = () => {
    if (queue.length > 0) {
      const next = queue[0];
      setQueue(q => q.slice(1));
      playTrack(next);
    } else {
      // Pick random or next track from global list
      const currentIndex = tracks.findIndex(t => t.id === currentTrack?.id);
      const approvedTracks = tracks.filter(t => t.isApproved);
      if (approvedTracks.length > 0) {
        const nextIndex = (currentIndex + 1) % approvedTracks.length;
        playTrack(approvedTracks[nextIndex]);
      }
    }
  };

  const prevTrack = () => {
    if (audioRef.current && audioRef.current.currentTime > 5) {
      // Seek back to start if track played for >5s
      seek(0);
    } else if (history.length > 0) {
      const prev = history[0];
      setHistory(h => h.slice(1));
      if (currentTrack) {
        setQueue(q => [currentTrack, ...q]);
      }
      // Set playing logic
      setCurrentTrack(prev);
      setIsPlaying(true);
    } else {
      seek(0);
    }
  };

  const addToQueue = (track: Track) => {
    setQueue(q => [...q, track]);
  };

  const removeFromQueue = (trackId: string) => {
    setQueue(q => q.filter(t => t.id !== trackId));
  };

  const clearQueue = () => {
    setQueue([]);
  };

  // Creator uploads a track
  const uploadTrack = (trackData: Omit<Track, 'id' | 'plays' | 'createdAt' | 'isApproved'>) => {
    const newTrack: Track = {
      ...trackData,
      id: `track-${Date.now()}`,
      plays: 0,
      isApproved: false, // Pending Admin approval
      createdAt: new Date().toISOString()
    };
    setTracks(prev => [newTrack, ...prev]);
    return newTrack;
  };

  const approveTrack = (trackId: string) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, isApproved: true } : t));
  };

  const deleteTrack = (trackId: string) => {
    setTracks(prev => prev.filter(t => t.id !== trackId));
    if (currentTrack?.id === trackId) {
      pauseTrack();
      setCurrentTrack(null);
    }
    setQueue(q => q.filter(t => t.id !== trackId));
    setHistory(h => h.filter(t => t.id !== trackId));
  };

  const incrementPlayCount = (trackId: string) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, plays: t.plays + 1 } : t));
  };

  return (
    <AudioEngineContext.Provider value={{
      tracks,
      currentTrack,
      isPlaying,
      progress,
      duration,
      volume,
      isMuted,
      analyser,
      queue,
      history,
      playTrack,
      pauseTrack,
      resumeTrack,
      togglePlay,
      seek,
      changeVolume,
      toggleMute,
      nextTrack,
      prevTrack,
      addToQueue,
      removeFromQueue,
      clearQueue,
      uploadTrack,
      approveTrack,
      deleteTrack,
      incrementPlayCount,
      triggerAudioContext
    }}>
      {children}
    </AudioEngineContext.Provider>
  );
};

export const useAudioEngine = () => {
  const context = useContext(AudioEngineContext);
  if (context === undefined) {
    throw new Error('useAudioEngine must be used within an AudioEngineProvider');
  }
  return context;
};
