import React, { useState, useEffect } from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  ListMusic, 
  Sparkles,
  FileText,
  Sliders,
  Gauge,
  Activity
} from 'lucide-react';

interface AudioPlayerProps {
  showVisualizerPanel: boolean;
  setShowVisualizerPanel: (show: boolean) => void;
  showLyricsPanel: boolean;
  setShowLyricsPanel: (show: boolean) => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  showVisualizerPanel,
  setShowVisualizerPanel,
  showLyricsPanel,
  setShowLyricsPanel
}) => {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    isMuted,
    queue,
    togglePlay,
    seek,
    changeVolume,
    toggleMute,
    nextTrack,
    prevTrack,
    triggerAudioContext,
    
    // DSP Equalizer & Speed from Context
    eqGains,
    eqPreset,
    changeEqGain,
    applyEqPreset,
    playbackRate,
    changePlaybackRate,
    audioStats
  } = useAudioEngine();

  const [showQueueDropdown, setShowQueueDropdown] = useState(false);
  const [showEqPanel, setShowEqPanel] = useState(false);

  // Time formatter (seconds -> mm:ss)
  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleProgressBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    seek(newProgress);
  };

  const handleVolumeBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    changeVolume(newVolume);
  };

  // Keyboard shortcut controls: Spacebar to play/pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (
        activeElement && (
          activeElement.tagName === 'INPUT' || 
          activeElement.tagName === 'TEXTAREA' ||
          activeElement.tagName === 'SELECT'
        )
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        triggerAudioContext();
        togglePlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay]);

  if (!currentTrack) {
    return (
      <div className="h-20 border-t border-white/5 glass-panel fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center text-slate-500 text-sm font-semibold select-none bg-slate-950/80">
        No track playing. Click play or select a song from the library to start listening.
      </div>
    );
  }

  const eqFrequencies = ['60Hz', '230Hz', '910Hz', '4kHz', '14kHz'];

  return (
    <div className="h-24 border-t border-white/5 glass-panel fixed bottom-0 left-0 right-0 z-50 px-6 flex items-center justify-between gap-6 bg-slate-950/90 relative">
      
      {/* ========================================================================= */}
      {/* 5-BAND DSP EQUALIZER PANEL DRAWER (Sliding up above Player) */}
      {/* ========================================================================= */}
      {showEqPanel && (
        <div className="absolute bottom-24 left-6 right-6 w-auto glass-panel border border-white/5 bg-slate-950/95 shadow-2xl p-5 flex flex-col gap-4 rounded-2xl z-50 animate-slide-up max-w-2xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                DSP 5-Band Parametric Equalizer
              </span>
            </div>
            
            {/* Dynamic Telemetry HUD */}
            <div className="flex items-center gap-3 text-[9px] font-bold text-slate-500 bg-black/40 px-2.5 py-1 rounded-lg">
              <span>RATE: <strong className="text-cyan-400">{audioStats.sampleRate}Hz</strong></span>
              <span>DEV: <strong className="text-indigo-400">{audioStats.channels === 2 ? 'STEREO' : 'MONO'}</strong></span>
              <span className="flex items-center gap-1">
                STATE: 
                <span className={`w-1.5 h-1.5 rounded-full ${audioStats.state === 'running' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <strong className="text-slate-300 capitalize">{audioStats.state}</strong>
              </span>
            </div>
          </div>

          {/* Preset buttons */}
          <div className="flex gap-2 justify-start shrink-0">
            {['flat', 'bass', 'electronic', 'lofi', 'vocal'].map(preset => (
              <button
                key={preset}
                onClick={() => applyEqPreset(preset)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
                  eqPreset === preset 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset === 'bass' ? 'Bass Boost' : preset === 'vocal' ? 'Vocal' : preset}
              </button>
            ))}
          </div>

          {/* Sliders Grid */}
          <div className="grid grid-cols-5 gap-3.5 items-center justify-center py-2 h-36">
            {eqGains.map((gain, index) => (
              <div key={index} className="flex flex-col items-center gap-2 h-full justify-between">
                <span className="text-[10px] font-bold text-slate-400">{eqFrequencies[index]}</span>
                
                {/* Vertical Slider Wrapper */}
                <div className="flex-1 flex items-center justify-center relative w-6">
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    step="0.5"
                    value={gain}
                    onChange={(e) => changeEqGain(index, parseFloat(e.target.value))}
                    className="h-20 w-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    style={{ 
                      writingMode: 'vertical-lr', 
                      direction: 'rtl',
                      WebkitAppearance: 'slider-vertical' 
                    }}
                  />
                </div>
                
                <span className="text-[9px] font-bold text-indigo-400">{gain > 0 ? `+${gain}` : gain} dB</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. Track Info & Spinning Vinyl (Left Side) */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-4.5 w-1/4 min-w-[200px]">
        {/* Album Cover Art Spin */}
        <div className="relative group/cover w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-white/10 shadow-md">
          <img 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isPlaying ? 'animate-[spin_8s_linear_infinite]' : ''
            }`}
          />
          {/* Vinyl groove circle overlay for premium visual cue */}
          <div className="absolute inset-0 rounded-full border border-white/10 pointer-events-none bg-gradient-to-tr from-transparent via-white/5 to-transparent mix-blend-overlay" />
          
          <button 
            onClick={() => setShowVisualizerPanel(!showVisualizerPanel)}
            className={`absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/cover:opacity-100 transition-opacity ${
              showVisualizerPanel ? 'opacity-100 bg-indigo-600/30' : ''
            }`}
            title="Toggle Visualizer Screen"
          >
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </button>
        </div>

        <div className="min-w-0 flex flex-col">
          <span className="text-sm font-bold text-slate-100 truncate hover:underline cursor-pointer flex items-center gap-1.5">
            {currentTrack.title}
            {isPlaying && (
              <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            )}
          </span>
          <span className="text-xs text-slate-400 truncate hover:text-slate-200 cursor-pointer mt-0.5">
            {currentTrack.artist}
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. Playback Controls & Progress Bar (Center) */}
      {/* ========================================================================= */}
      <div className="flex flex-col items-center gap-2 flex-1 max-w-xl">
        {/* Buttons */}
        <div className="flex items-center gap-5">
          <button 
            onClick={prevTrack}
            className="text-slate-400 hover:text-white transition-colors"
            title="Previous Song"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button 
            onClick={() => {
              triggerAudioContext();
              togglePlay();
            }}
            className="w-10 h-10 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all"
            title={isPlaying ? "Pause" : "Play (Spacebar)"}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-slate-950 stroke-slate-950" />
            ) : (
              <Play className="w-5 h-5 translate-x-0.5 fill-slate-950 stroke-slate-950" />
            )}
          </button>

          <button 
            onClick={nextTrack}
            className="text-slate-400 hover:text-white transition-colors"
            title="Next Song"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar Slider */}
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] font-bold text-slate-500 min-w-[30px] text-right">
            {formatTime(progress)}
          </span>
          
          <input 
            type="range" 
            min="0"
            max={duration || 100}
            value={progress}
            onChange={handleProgressBarChange}
            className="flex-1 h-1 bg-slate-800 hover:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 transition-all [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
          />

          <span className="text-[10px] font-bold text-slate-500 min-w-[30px]">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. Auxiliary Controls & EQ Toggle (Right Side) */}
      {/* ========================================================================= */}
      <div className="flex items-center justify-end gap-3.5 w-1/4 min-w-[200px]">
        {/* Equalizer Drawer Panel Trigger */}
        <button
          onClick={() => {
            triggerAudioContext();
            setShowEqPanel(!showEqPanel);
          }}
          className={`p-2 rounded-lg transition-all ${
            showEqPanel ? 'text-indigo-400 bg-indigo-500/10 neon-border-glow' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Parametric DSP Equalizer"
        >
          <Sliders className="w-4.5 h-4.5" />
        </button>

        {/* Playback Rate / Speed Controller */}
        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-white/5 border border-white/5 rounded-lg px-2 py-1.5">
          <Gauge className="w-3.5 h-3.5 text-indigo-400" />
          <select
            value={playbackRate}
            onChange={(e) => changePlaybackRate(parseFloat(e.target.value))}
            className="bg-transparent border-none text-[10px] font-bold text-slate-300 cursor-pointer outline-none p-0 focus:ring-0"
            style={{ padding: 0 }}
          >
            <option value="0.5" className="bg-slate-950 text-slate-300">0.5x</option>
            <option value="0.8" className="bg-slate-950 text-slate-300">0.8x</option>
            <option value="1.0" className="bg-slate-950 text-slate-300">1.0x</option>
            <option value="1.2" className="bg-slate-950 text-slate-300">1.2x</option>
            <option value="1.5" className="bg-slate-950 text-slate-300">1.5x</option>
            <option value="2.0" className="bg-slate-950 text-slate-300">2.0x</option>
          </select>
        </div>

        {/* Toggle Visualizer Screen Button */}
        <button
          onClick={() => setShowVisualizerPanel(!showVisualizerPanel)}
          className={`p-2 rounded-lg transition-all ${
            showVisualizerPanel ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Canvas Visualizer"
        >
          <Sparkles className="w-4.5 h-4.5" />
        </button>

        {/* Toggle Sync Lyrics Tray Button */}
        <button
          onClick={() => setShowLyricsPanel(!showLyricsPanel)}
          className={`p-2 rounded-lg transition-all ${
            showLyricsPanel ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Lyrics Synchronizer"
        >
          <FileText className="w-4.5 h-4.5" />
        </button>

        {/* Queue Dropdown Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowQueueDropdown(!showQueueDropdown)}
            className={`p-2 rounded-lg transition-all ${
              showQueueDropdown ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white'
            }`}
            title="Queue list"
          >
            <ListMusic className="w-4.5 h-4.5" />
          </button>
          
          {showQueueDropdown && (
            <div className="absolute bottom-12 right-0 w-80 glass-panel border border-white/5 bg-slate-900/90 shadow-2xl p-4 flex flex-col gap-3 rounded-2xl z-50 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Up Next Queue ({queue.length})
                </span>
              </div>
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                {queue.length === 0 ? (
                  <span className="text-xs text-slate-500 text-center py-4">
                    Queue is empty. Songs from library will play next.
                  </span>
                ) : (
                  queue.map((track, idx) => (
                    <div key={`${track.id}-${idx}`} className="flex items-center gap-3 p-1.5 hover:bg-white/5 rounded-lg">
                      <img src={track.coverUrl} alt={track.title} className="w-8 h-8 rounded object-cover shrink-0" />
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-200 truncate">{track.title}</span>
                        <span className="text-[10px] text-slate-500 truncate">{track.artist}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Volume controls */}
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleMute}
            className="text-slate-400 hover:text-white transition-colors"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4.5 h-4.5" />
            ) : (
              <Volume2 className="w-4.5 h-4.5" />
            )}
          </button>

          <input 
            type="range" 
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeBarChange}
            className="w-16 h-1 bg-slate-800 hover:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
          />
        </div>
      </div>
    </div>
  );
};
