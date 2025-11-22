import React, { useRef, useEffect } from 'react';
import { Emotion, EMOTION_COLORS } from '../types';

interface LiquidOrbProps {
  emotion: Emotion;
  volume: number; // 0.0 to 1.0
  isListening: boolean;
}

const LiquidOrb: React.FC<LiquidOrbProps> = ({ emotion, volume, isListening }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animation state refs to avoid re-renders
  const timeRef = useRef(0);
  const colorRef = useRef({ r: 156, g: 163, b: 175 }); // Start gray
  const particlesRef = useRef<{ x: number; y: number; vy: number; size: number; life: number }[]>([]);

  // Helper to convert hex to rgb
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 100, g: 100, b: 100 };
  };

  // Linear interpolation
  const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      if (!canvas || !ctx) return;

      // Physics & Config
      const targetHex = isListening ? EMOTION_COLORS[emotion] : '#374151'; // Dark gray if idle
      const targetRgb = hexToRgb(targetHex);
      const transitionSpeed = 0.05; // "Paint drop spreading" feel

      // Smoothly transition color
      colorRef.current.r = lerp(colorRef.current.r, targetRgb.r, transitionSpeed);
      colorRef.current.g = lerp(colorRef.current.g, targetRgb.g, transitionSpeed);
      colorRef.current.b = lerp(colorRef.current.b, targetRgb.b, transitionSpeed);

      const currentColor = `rgb(${Math.round(colorRef.current.r)}, ${Math.round(colorRef.current.g)}, ${Math.round(colorRef.current.b)})`;

      // Canvas Setup
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) / 2 - 10;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Orb Container (Glass effect)
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#1f2937';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.clip(); // Clip everything inside the orb

      // 2. Liquid Physics
      timeRef.current += 0.05 + (volume * 0.2); // Speed up with volume
      
      // Base liquid level
      let level = centerY + 20; 
      if (isListening) {
        // Rise slightly when talking
        level -= volume * 40;
      }

      ctx.beginPath();
      ctx.moveTo(0, height);
      
      // Draw sine waves
      const amplitude = 10 + (volume * 50); // Higher volume = bigger waves
      const frequency = 0.02;
      
      for (let x = 0; x <= width; x++) {
        // Superimpose two sine waves for "genuine water" look
        const y1 = Math.sin(x * frequency + timeRef.current) * amplitude;
        const y2 = Math.sin(x * (frequency * 0.5) + timeRef.current * 1.5) * (amplitude * 0.5);
        ctx.lineTo(x, level + y1 + y2);
      }

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fillStyle = currentColor;
      ctx.fill();

      // 3. Special Effects (Bubbles / Fire)
      const isBurnout = emotion === Emotion.Burnout;
      const isAngry = emotion === Emotion.Anger;
      const isHighIntensity = volume > 0.3;

      // Spawn particles
      if (isListening && (isBurnout || isAngry || isHighIntensity)) {
        if (Math.random() < (volume + 0.1)) {
           particlesRef.current.push({
             x: Math.random() * width,
             y: height,
             vy: (Math.random() * 2 + 1) + (volume * 3),
             size: Math.random() * 4 + 2,
             life: 1.0
           });
        }
      }

      // Render particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.y -= p.vy;
        p.life -= 0.02;
        p.x += Math.sin(timeRef.current + p.y * 0.1) * 0.5; // Wiggle

        if (p.life <= 0 || p.y < 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        
        if (isBurnout) {
          // Fire look
          ctx.fillStyle = `rgba(255, ${Math.floor(Math.random() * 100)}, 0, ${p.life})`;
        } else {
          // Bubble look
          ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.5})`;
        }
        ctx.fill();
      }

      // 4. Inner Shadow/Glow (The "Orb" feel)
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.8, centerX, centerY, radius);
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = gradient;
      ctx.fill();

      // 5. Shine reflection
      ctx.beginPath();
      ctx.ellipse(centerX - radius * 0.3, centerY - radius * 0.3, radius * 0.15, radius * 0.08, Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [emotion, volume, isListening]);

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      {/* The Orb */}
      <div className="relative w-72 h-72 md:w-96 md:h-96">
         {/* Glow behind orb matching emotion */}
         <div 
          className="absolute inset-0 blur-3xl opacity-20 transition-colors duration-1000 ease-in-out rounded-full"
          style={{ backgroundColor: isListening ? EMOTION_COLORS[emotion] : 'transparent' }}
         ></div>
         
        <canvas 
          ref={canvasRef} 
          width={400} 
          height={400}
          className="w-full h-full"
        />
      </div>
      
      {/* Floating Text Label */}
      <div className="absolute bottom-0 md:bottom-10 left-1/2 transform -translate-x-1/2 text-center">
        <h2 className={`text-2xl font-bold tracking-widest uppercase transition-all duration-500 ${isListening ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            style={{ color: EMOTION_COLORS[emotion], textShadow: '0 0 10px rgba(0,0,0,0.5)' }}>
          {emotion}
        </h2>
      </div>
    </div>
  );
};

export default LiquidOrb;