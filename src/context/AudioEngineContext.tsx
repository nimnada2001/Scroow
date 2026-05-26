import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track } from '../types';
import { DEFAULT_TRACKS } from '../data/tracks';

interface AudioStats {
  sampleRate: number;
  channels: number;
  state: string;
}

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
  
  // DSP Equalizer
  eqGains: number[];
  eqPreset: string;
  changeEqGain: (index: number, gain: number) => void;
  applyEqPreset: (preset: string) => void;
  
  // Playback Controls
  playbackRate: number;
  changePlaybackRate: (rate: number) => void;
  audioStats: AudioStats;
  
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

const EQ_PRESETS: Record<string, number[]> = {
  flat: [0, 0, 0, 0, 0],
  bass: [7, 5, 1, -2, -4],
  electronic: [5, 2.5, -1, 3.5, 4.5],
  lofi: [3.5, 1.5, -2, -3.5, -5.5],
  vocal: [-3, -1, 3, 5.5, 2.5]
};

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
  
  // DSP States
  const [eqGains, setEqGains] = useState<number[]>(() => {
    const saved = localStorage.getItem('scroow_eq_gains');
    return saved ? JSON.parse(saved) : [0, 0, 0, 0, 0];
  });
  const [eqPreset, setEqPreset] = useState<string>(() => {
    return localStorage.getItem('scroow_eq_preset') || 'flat';
  });
  const [playbackRate, setPlaybackRate] = useState<number>(() => {
    const saved = localStorage.getItem('scroow_playback_rate');
    return saved ? parseFloat(saved) : 1.0;
  });
  const [audioStats, setAudioStats] = useState<AudioStats>({
    sampleRate: 0,
    channels: 0,
    state: 'closed'
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const equalizerFiltersRef = useRef<BiquadFilterNode[]>([]);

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

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (audioContextRef.current) {
        setAudioStats({
          sampleRate: audioContextRef.current.sampleRate,
          channels: audioContextRef.current.destination.channelCount,
          state: audioContextRef.current.state
        });
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Set audio source when track changes
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;

    const wasPlaying = isPlaying;
    audioRef.current.src = currentTrack.url;
    audioRef.current.load();
    
    // Re-apply playback rate because loading source resets it in browsers
    audioRef.current.playbackRate = playbackRate;
    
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

  // Initialize Web Audio Analyser & BiquadFilter Equalizer Node Chain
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
      
      // Setup 5-Band Equalizer filters
      // Bands: 60Hz, 230Hz, 910Hz, 4000Hz, 14000Hz
      const frequencies = [60, 230, 910, 4000, 14000];
      const types: BiquadFilterType[] = ['lowshelf', 'peaking', 'peaking', 'peaking', 'highshelf'];
      
      const filters = frequencies.map((freq, idx) => {
        const filter = ctx.createBiquadFilter();
        filter.type = types[idx];
        filter.frequency.value = freq;
        filter.Q.value = 1.0;
        filter.gain.value = eqGains[idx] || 0;
        return filter;
      });

      const analyserNode = ctx.createAnalyser();
      analyserNode.fftSize = 128; // 64 frequency bins

      // Media Element Source Connection
      const source = ctx.createMediaElementSource(audioRef.current);
      
      // Chain filters: Source -> Filter0 -> Filter1 -> Filter2 -> Filter3 -> Filter4 -> Analyser -> Output
      let currentNode: AudioNode = source;
      filters.forEach(filter => {
        currentNode.connect(filter);
        currentNode = filter;
      });
      currentNode.connect(analyserNode);
      analyserNode.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyserNode;
      sourceRef.current = source;
      equalizerFiltersRef.current = filters;
      setAnalyser(analyserNode);
      
      setAudioStats({
        sampleRate: ctx.sampleRate,
        channels: ctx.destination.channelCount,
        state: ctx.state
      });
    } catch (err) {
      console.warn("Web Audio API initialization failed:", err);
    }
  };

  const triggerAudioContext = () => {
    initAnalyser();
  };

  // DSP Equalizer controls
  const changeEqGain = (index: number, gain: number) => {
    const clampedGain = Math.max(-12, Math.min(12, gain));
    const newGains = [...eqGains];
    newGains[index] = clampedGain;
    setEqGains(newGains);
    localStorage.setItem('scroow_eq_gains', JSON.stringify(newGains));
    
    // Apply to active Audio nodes
    if (equalizerFiltersRef.current[index]) {
      // Smooth transition to avoid audible pops
      const filter = equalizerFiltersRef.current[index];
      if (audioContextRef.current) {
        filter.gain.setTargetAtTime(clampedGain, audioContextRef.current.currentTime, 0.05);
      } else {
        filter.gain.value = clampedGain;
      }
    }
    
    // Set custom preset label if user overrides
    setEqPreset('custom');
    localStorage.setItem('scroow_eq_preset', 'custom');
  };

  const applyEqPreset = (preset: string) => {
    const presetGains = EQ_PRESETS[preset];
    if (!presetGains) return;

    setEqPreset(preset);
    localStorage.setItem('scroow_eq_preset', preset);
    setEqGains(presetGains);
    localStorage.setItem('scroow_eq_gains', JSON.stringify(presetGains));

    // Smoothly apply gains to all active Web Audio filter nodes
    presetGains.forEach((gain, index) => {
      const filter = equalizerFiltersRef.current[index];
      if (filter) {
        if (audioContextRef.current) {
          filter.gain.setTargetAtTime(gain, audioContextRef.current.currentTime, 0.1);
        } else {
          filter.gain.value = gain;
        }
      }
    });
  };

  // Playback Rate speed control
  const changePlaybackRate = (rate: number) => {
    const clampedRate = Math.max(0.5, Math.min(2.0, rate));
    setPlaybackRate(clampedRate);
    localStorage.setItem('scroow_playback_rate', clampedRate.toString());
    if (audioRef.current) {
      audioRef.current.playbackRate = clampedRate;
    }
  };

  const handleTrackEnded = () => {
    setIsPlaying(false);
    setQueue(prevQueue => {
      if (prevQueue.length > 0) {
        const next = prevQueue[0];
        if (currentTrack) {
          setHistory(h => [currentTrack, ...h.slice(0, 19)]);
          incrementPlayCount(currentTrack.id);
        }
        setCurrentTrack(next);
        setIsPlaying(true);
        return prevQueue.slice(1);
      } else {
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
    
    if (audioRef.current) {
      audioRef.current.src = track.url;
      audioRef.current.load();
      audioRef.current.playbackRate = playbackRate; // Apply rate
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
      audioRef.current.playbackRate = playbackRate; // Reapply rate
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
      seek(0);
    } else if (history.length > 0) {
      const prev = history[0];
      setHistory(h => h.slice(1));
      if (currentTrack) {
        setQueue(q => [currentTrack, ...q]);
      }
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

  const uploadTrack = (trackData: Omit<Track, 'id' | 'plays' | 'createdAt' | 'isApproved'>) => {
    const newTrack: Track = {
      ...trackData,
      id: `track-${Date.now()}`,
      plays: 0,
      isApproved: false,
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
      
      // DSP Equalizer
      eqGains,
      eqPreset,
      changeEqGain,
      applyEqPreset,
      
      // Playback speed controls
      playbackRate,
      changePlaybackRate,
      audioStats,
      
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
