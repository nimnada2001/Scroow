import React, { useRef, useEffect, useState } from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { Eye, Sparkles, Activity } from 'lucide-react';

export const Visualizer: React.FC = () => {
  const { analyser, isPlaying } = useAudioEngine();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [style, setStyle] = useState<'bars' | 'circle' | 'waves'>('circle');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, isHovering: false });
  const rippleRadiusRef = useRef(0);

  // Mouse hover event handlers
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      isHovering: true
    });
  };

  const handleMouseLeave = () => {
    setMousePos(prev => ({ ...prev, isHovering: false }));
    rippleRadiusRef.current = 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    
    // Set high-DPI canvas resolution
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Prepare frequency bins array
    const bufferLength = analyser ? analyser.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationId = requestAnimationFrame(draw);

      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // Extract real-time frequency data
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Generate mock floating wave values when idle/paused
        const time = Date.now() * 0.003;
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] = Math.max(10, (Math.sin(i * 0.15 + time) + 1) * 20);
        }
      }

      // 1. Draw glowing background
      ctx.fillStyle = '#07080e';
      ctx.fillRect(0, 0, width, height);

      // Average frequency calculation for visual intensity scale
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const averageFrequency = sum / bufferLength;
      const intensity = averageFrequency / 255;

      // Draw subtle ambient center glow
      const glowGrad = ctx.createRadialGradient(
        width / 2, height / 2, 5,
        width / 2, height / 2, 80 + intensity * 120
      );
      glowGrad.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
      glowGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.05)');
      glowGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Render Selected Style
      if (style === 'bars') {
        // Neon frequency bars
        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * (height * 0.65);

          // Color gradient spanning Purple -> Cyan
          const grad = ctx.createLinearGradient(x, height, x, height - barHeight);
          grad.addColorStop(0, 'rgba(168, 85, 247, 0.2)');
          grad.addColorStop(0.5, '#6366f1');
          grad.addColorStop(1, '#06b6d4');

          ctx.fillStyle = grad;
          ctx.shadowBlur = isPlaying ? 10 + intensity * 20 : 0;
          ctx.shadowColor = '#6366f1';
          
          // Draw bar
          ctx.fillRect(x, height - barHeight - 10, barWidth - 4, barHeight);
          x += barWidth;
        }
        ctx.shadowBlur = 0; // reset shadow
      } 
      else if (style === 'circle') {
        // Pulsing audio ring in center
        const centerX = width / 2;
        const centerY = height / 2;
        const baseRadius = Math.min(width, height) * 0.22 + intensity * 25;
        
        ctx.shadowBlur = isPlaying ? 15 + intensity * 25 : 8;
        ctx.shadowColor = 'rgba(99, 102, 241, 0.8)';
        
        // Draw main frequency outline
        ctx.beginPath();
        for (let i = 0; i < bufferLength; i++) {
          const angle = (i / bufferLength) * Math.PI * 2;
          const amplitude = (dataArray[i] / 255) * 45;
          const r = baseRadius + amplitude;
          
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.lineWidth = 3;
        
        const strokeGrad = ctx.createLinearGradient(0, 0, width, height);
        strokeGrad.addColorStop(0, '#6366f1');
        strokeGrad.addColorStop(0.5, '#a855f7');
        strokeGrad.addColorStop(1, '#06b6d4');
        
        ctx.strokeStyle = strokeGrad;
        ctx.stroke();

        // Inner glowing orb
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius - 15, 0, Math.PI * 2);
        const innerGrad = ctx.createRadialGradient(
          centerX, centerY, 5,
          centerX, centerY, baseRadius - 15
        );
        innerGrad.addColorStop(0, 'rgba(6, 182, 212, 0.45)');
        innerGrad.addColorStop(0.8, 'rgba(99, 102, 241, 0.15)');
        innerGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = innerGrad;
        ctx.fill();

        ctx.shadowBlur = 0; // reset shadow
      } 
      else if (style === 'waves') {
        // Cosmic overlay waves
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2.5;

        // Wave 1 - Purple accent
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.75)';
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const dataIndex = Math.floor((i / width) * bufferLength);
          const amplitude = (dataArray[dataIndex] / 255) * 40;
          const y = height / 2 + Math.sin(i * 0.02 + Date.now() * 0.003) * amplitude;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();

        // Wave 2 - Indigo main (phase shifted)
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.85)';
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const dataIndex = Math.floor((i / width) * bufferLength);
          const amplitude = (dataArray[bufferLength - 1 - dataIndex] / 255) * 50;
          const y = height / 2 + Math.sin(i * 0.015 - Date.now() * 0.004) * amplitude;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();

        // Wave 3 - Cyan accent (higher frequency)
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.75)';
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const dataIndex = Math.floor((i / width) * bufferLength);
          const amplitude = (dataArray[dataIndex] / 255) * 30;
          const y = height / 2 + Math.sin(i * 0.03 + Date.now() * 0.005) * (amplitude + 5);
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
      }

      // 3. Render Cursor Interaction Ripple (Tactile Screen)
      if (mousePos.isHovering) {
        rippleRadiusRef.current += 1.5;
        if (rippleRadiusRef.current > 75) {
          rippleRadiusRef.current = 10;
        }

        const maxRipple = rippleRadiusRef.current;
        
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, maxRipple, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 182, 212, ${Math.max(0, 1 - maxRipple / 75) * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#06b6d4';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#06b6d4';
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [analyser, style, mousePos, isPlaying]);

  return (
    <div className="w-full h-full flex flex-col relative group overflow-hidden rounded-2xl border border-white/5 bg-slate-950/40">
      {/* Canvas screen */}
      <canvas 
        ref={canvasRef} 
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-full h-full cursor-crosshair z-0"
      />

      {/* Style selector overlays */}
      <div className="absolute top-4 left-4 z-10 flex gap-1.5 p-1 glass-panel bg-slate-900/60 rounded-xl">
        <button
          onClick={() => setStyle('circle')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            style === 'circle' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Circular Orbit Visualizer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Orbit
        </button>
        <button
          onClick={() => setStyle('bars')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            style === 'bars' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Equalizer Neon Bars"
        >
          <Activity className="w-3.5 h-3.5" />
          Bars
        </button>
        <button
          onClick={() => setStyle('waves')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            style === 'waves' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Wave Overlay"
        >
          <Eye className="w-3.5 h-3.5" />
          Waves
        </button>
      </div>

      {/* Interactive label */}
      <div className="absolute bottom-4 right-4 z-10 text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-900/30 backdrop-blur-sm px-2.5 py-1 rounded-md pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100">
        Hover to distort grid
      </div>
    </div>
  );
};
