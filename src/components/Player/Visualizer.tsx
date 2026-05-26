import React, { useRef, useEffect, useState } from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { Eye, Sparkles, Activity, Shield } from 'lucide-react';

interface NebulaParticle {
  x: number;
  y: number;
  radius: number;
  baseRadius: number;
  color: string;
  vx: number;
  vy: number;
  alpha: number;
  angle: number;
  speed: number;
}

interface ClickRipple {
  id: string;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export const Visualizer: React.FC = () => {
  const { analyser, isPlaying } = useAudioEngine();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [style, setStyle] = useState<'bars' | 'circle' | 'waves' | 'nebula'>('circle');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, isHovering: false });
  const [ripples, setRipples] = useState<ClickRipple[]>([]);
  
  const hoverRippleRadiusRef = useRef(0);
  const particlesRef = useRef<NebulaParticle[]>([]);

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
    hoverRippleRadiusRef.current = 0;
  };

  // Mouse click handler to trigger expanding soundwave ripple
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple: ClickRipple = {
      id: `ripple-${Date.now()}-${Math.random()}`,
      x,
      y,
      radius: 5,
      maxRadius: 100 + Math.random() * 80,
      alpha: 1.0
    };

    setRipples(prev => [...prev, newRipple]);
  };

  // Initialize Nebula Particles
  const initParticles = (width: number, height: number) => {
    const particleCount = 75;
    const particles: NebulaParticle[] = [];
    const colors = ['#6366f1', '#06b6d4', '#a855f7', '#ec4899', '#f43f5e'];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.2 + Math.random() * 0.8;
      const baseRadius = 1.5 + Math.random() * 2.5;

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: baseRadius,
        baseRadius,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 0.15 + Math.random() * 0.7,
        angle,
        speed
      });
    }
    particlesRef.current = particles;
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
      const width = rect.width;
      const height = rect.height;
      
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      
      // Initialize particles once canvas sizes are resolved
      initParticles(width, height);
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
        // Generate mock floating wave values when idle
        const time = Date.now() * 0.003;
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] = Math.max(12, (Math.sin(i * 0.15 + time) + 1) * 22);
        }
      }

      // Background draw
      ctx.fillStyle = '#07080e';
      ctx.fillRect(0, 0, width, height);

      // Average frequency calculation for visual scaling
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const averageFrequency = sum / bufferLength;
      const intensity = averageFrequency / 255; // 0.0 -> 1.0

      // Ambient center glow
      const glowGrad = ctx.createRadialGradient(
        width / 2, height / 2, 5,
        width / 2, height / 2, 80 + intensity * 150
      );
      glowGrad.addColorStop(0, 'rgba(99, 102, 241, 0.14)');
      glowGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.06)');
      glowGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // Render Selected Style
      if (style === 'bars') {
        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * (height * 0.65);

          const grad = ctx.createLinearGradient(x, height, x, height - barHeight);
          grad.addColorStop(0, 'rgba(168, 85, 247, 0.15)');
          grad.addColorStop(0.5, '#6366f1');
          grad.addColorStop(1, '#06b6d4');

          ctx.fillStyle = grad;
          ctx.shadowBlur = isPlaying ? 8 + intensity * 15 : 0;
          ctx.shadowColor = '#6366f1';
          
          ctx.fillRect(x, height - barHeight - 10, barWidth - 4, barHeight);
          x += barWidth;
        }
        ctx.shadowBlur = 0;
      } 
      else if (style === 'circle') {
        const centerX = width / 2;
        const centerY = height / 2;
        const baseRadius = Math.min(width, height) * 0.22 + intensity * 30;
        
        ctx.shadowBlur = isPlaying ? 12 + intensity * 20 : 6;
        ctx.shadowColor = 'rgba(99, 102, 241, 0.7)';
        
        // Draw frequency outline
        ctx.beginPath();
        for (let i = 0; i < bufferLength; i++) {
          const angle = (i / bufferLength) * Math.PI * 2;
          const amplitude = (dataArray[i] / 255) * 55;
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
        ctx.lineWidth = 3.5;
        
        const strokeGrad = ctx.createLinearGradient(0, 0, width, height);
        strokeGrad.addColorStop(0, '#6366f1');
        strokeGrad.addColorStop(0.5, '#a855f7');
        strokeGrad.addColorStop(1, '#06b6d4');
        
        ctx.strokeStyle = strokeGrad;
        ctx.stroke();

        // Inner pulsing core
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius - 12, 0, Math.PI * 2);
        const innerGrad = ctx.createRadialGradient(
          centerX, centerY, 5,
          centerX, centerY, baseRadius - 12
        );
        innerGrad.addColorStop(0, 'rgba(6, 182, 212, 0.45)');
        innerGrad.addColorStop(0.7, 'rgba(99, 102, 241, 0.15)');
        innerGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = innerGrad;
        ctx.fill();

        ctx.shadowBlur = 0;
      } 
      else if (style === 'waves') {
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2.5;

        // Wave 1 - Purple
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.7)';
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const dataIndex = Math.floor((i / width) * bufferLength);
          const amplitude = (dataArray[dataIndex] / 255) * 45;
          const y = height / 2 + Math.sin(i * 0.02 + Date.now() * 0.003) * amplitude;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();

        // Wave 2 - Indigo (phase shifted)
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.8)';
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const dataIndex = Math.floor((i / width) * bufferLength);
          const amplitude = (dataArray[bufferLength - 1 - dataIndex] / 255) * 55;
          const y = height / 2 + Math.sin(i * 0.015 - Date.now() * 0.004) * amplitude;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();

        // Wave 3 - Cyan (higher frequency)
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const dataIndex = Math.floor((i / width) * bufferLength);
          const amplitude = (dataArray[dataIndex] / 255) * 35;
          const y = height / 2 + Math.sin(i * 0.035 + Date.now() * 0.005) * (amplitude + 6);
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
      }
      else if (style === 'nebula') {
        // Advanced Particle Cosmic Nebula mode
        ctx.shadowBlur = 0;
        
        // Loop and render particles
        const particles = particlesRef.current;
        
        particles.forEach(p => {
          // Adjust velocity and size by active music intensity
          const currentSpeedMultiplier = 1.0 + intensity * 8.5;
          p.x += p.vx * currentSpeedMultiplier;
          p.y += p.vy * currentSpeedMultiplier;

          // React radius to frequency bounds
          p.radius = p.baseRadius * (1.0 + intensity * 2.8);

          // Wrap coordinates
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          // Render glowing dot
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          
          ctx.shadowBlur = isPlaying ? 5 + intensity * 15 : 0;
          ctx.shadowColor = p.color;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.min(1.0, p.alpha * (0.8 + intensity * 0.6));
          ctx.fill();
        });
        
        ctx.globalAlpha = 1.0;
        ctx.shadowBlur = 0;
      }

      // Render Hover Distort Circle
      if (mousePos.isHovering) {
        hoverRippleRadiusRef.current += 1.2;
        if (hoverRippleRadiusRef.current > 60) {
          hoverRippleRadiusRef.current = 10;
        }

        const maxRipple = hoverRippleRadiusRef.current;
        
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, maxRipple, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 182, 212, ${Math.max(0, 1 - maxRipple / 60) * 0.5})`;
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

      // Render Click Expanding Waves Ripples
      setRipples(prev => {
        const next: ClickRipple[] = [];
        prev.forEach(ripple => {
          const nextRadius = ripple.radius + 2.5;
          const nextAlpha = Math.max(0, 1 - nextRadius / ripple.maxRadius);

          if (nextAlpha > 0) {
            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y, nextRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(168, 85, 247, ${nextAlpha * 0.7})`;
            ctx.lineWidth = 2.0;
            ctx.stroke();

            next.push({
              ...ripple,
              radius: nextRadius,
              alpha: nextAlpha
            });
          }
        });
        return next;
      });
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [analyser, style, mousePos, isPlaying]);

  return (
    <div className="w-full h-full flex flex-col relative group overflow-hidden rounded-2xl border border-white/5 bg-slate-950/40">
      
      {/* Canvas screen with Click Wave trigger */}
      <canvas 
        ref={canvasRef} 
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleCanvasClick}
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
        <button
          onClick={() => setStyle('nebula')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            style === 'nebula' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Cosmic Nebula Particle Field"
        >
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          Nebula
        </button>
      </div>

      {/* Interactive labels */}
      <div className="absolute bottom-4 right-4 z-10 text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-900/30 backdrop-blur-sm px-2.5 py-1 rounded-md pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100">
        Hover to distort • Click to ripple
      </div>
    </div>
  );
};
