import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { FileText, Music } from 'lucide-react';

interface LyricLine {
  time: number; // in seconds
  text: string;
}

export const LyricsSync: React.FC = () => {
  const { currentTrack, progress, seek } = useAudioEngine();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  // Parse lyrics from [MM:SS] Text into a structured array
  const parsedLyrics = useMemo(() => {
    if (!currentTrack || !currentTrack.lyrics) return [];

    const lines = currentTrack.lyrics.split('\n');
    const lyricsList: LyricLine[] = [];

    const timeRegex = /\[(\d{2}):(\d{2})\]/;

    lines.forEach(line => {
      const match = timeRegex.exec(line);
      if (match) {
        const minutes = parseInt(match[1]);
        const seconds = parseInt(match[2]);
        const time = minutes * 60 + seconds;
        const text = line.replace(timeRegex, '').trim();
        lyricsList.push({ time, text });
      }
    });

    // Sort by timestamp
    return lyricsList.sort((a, b) => a.time - b.time);
  }, [currentTrack]);

  // Determine active lyric line index based on current progress
  const activeIndex = useMemo(() => {
    if (parsedLyrics.length === 0) return -1;

    for (let i = 0; i < parsedLyrics.length; i++) {
      const currentLineTime = parsedLyrics[i].time;
      const nextLineTime = parsedLyrics[i + 1] ? parsedLyrics[i + 1].time : Infinity;

      if (progress >= currentLineTime && progress < nextLineTime) {
        return i;
      }
    }

    return progress >= parsedLyrics[parsedLyrics.length - 1].time ? parsedLyrics.length - 1 : -1;
  }, [parsedLyrics, progress]);

  // Auto-scroll active line to center
  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      const container = containerRef.current;
      const activeLine = activeLineRef.current;

      const containerHeight = container.clientHeight;
      const activeLineHeight = activeLine.clientHeight;
      const activeLineTop = activeLine.offsetTop;

      // Scroll so the active line is in the middle of the container
      container.scrollTo({
        top: activeLineTop - containerHeight / 2 + activeLineHeight / 2,
        behavior: 'smooth',
      });
    }
  }, [activeIndex]);

  const handleLineClick = (time: number) => {
    seek(time);
  };

  if (!currentTrack) return null;

  return (
    <div className="w-full h-full flex flex-col relative rounded-2xl border border-white/5 bg-slate-950/40 p-5 overflow-hidden">
      {/* Panel Title */}
      <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2 shrink-0">
        <FileText className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
          Synced Lyrics
        </h3>
        <span className="text-[10px] font-bold text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded-md ml-auto">
          Karaoke Mode
        </span>
      </div>

      {/* Lyrics container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto pr-1 flex flex-col gap-6 py-24 select-none relative"
        style={{ scrollbarWidth: 'none' }} // Hide scrollbar Firefox
      >
        {parsedLyrics.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-slate-500 py-12 gap-3 h-full">
            <Music className="w-10 h-10 text-slate-700 animate-bounce" />
            <span className="text-sm font-semibold">No lyrics available for this track</span>
            <span className="text-xs text-slate-600">Upgrade to creator or write lyrics in creator studio.</span>
          </div>
        ) : (
          parsedLyrics.map((line, idx) => {
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;

            return (
              <div
                key={idx}
                ref={isActive ? activeLineRef : null}
                onClick={() => handleLineClick(line.time)}
                className={`text-center font-display text-lg lg:text-xl font-bold py-1 px-4 cursor-pointer transition-all duration-300 rounded-xl hover:bg-white/5 ${
                  isActive 
                    ? 'text-white scale-110 neon-text-glow font-extrabold opacity-100' 
                    : isPassed 
                    ? 'text-slate-500 scale-95 opacity-60 font-semibold' 
                    : 'text-slate-400 opacity-80'
                }`}
              >
                {line.text}
              </div>
            );
          })
        )}
      </div>
      
      {/* Click line note */}
      {parsedLyrics.length > 0 && (
        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-600 text-center shrink-0 border-t border-white/5 pt-2">
          Click any line to jump to that timestamp
        </div>
      )}
    </div>
  );
};
