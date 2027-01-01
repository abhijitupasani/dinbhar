import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { playTapChime, triggerHaptic } from '../../utils/soundEngine';

type BurstFn = (x?: number, y?: number, palette?: 'cyan' | 'pink' | 'violet' | 'amber') => void;

const BurstContext = createContext<BurstFn>(() => {});

export function useParticleBurst(): BurstFn {
  return useContext(BurstContext);
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const PALETTES = {
  cyan: ['#22d3ee', '#67e8f9', '#a5f3fc'],
  pink: ['#f472b6', '#f9a8d4', '#c084fc'],
  violet: ['#a855f7', '#c084fc', '#22d3ee'],
  amber: ['#fde047', '#f472b6', '#fb923c'],
};

export const ParticleBurstProvider: React.FC<{
  children: React.ReactNode;
  reducedMotion: boolean;
  soundEnabled?: boolean;
}> = ({ children, reducedMotion, soundEnabled = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  const runLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ctx.clearRect(0, 0, w, h);

    const list = particlesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life += 1;
      if (p.life >= p.maxLife) {
        list.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.vx *= 0.97;
      const alpha = 1 - p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (list.length > 0) {
      rafRef.current = window.requestAnimationFrame(runLoop);
    } else {
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerBurst: BurstFn = useCallback(
    (x, y, palette = 'pink') => {
      triggerHaptic(10);
      playTapChime(soundEnabled);
      if (reducedMotion) return;
      const cx = typeof x === 'number' && x > 0 ? x : window.innerWidth / 2;
      const cy = typeof y === 'number' && y > 0 ? y : window.innerHeight / 2;
      const colors = PALETTES[palette];
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3;
        const speed = 1.8 + Math.random() * 3.4;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          life: 0,
          maxLife: 28 + Math.floor(Math.random() * 14),
          size: 2.5 + Math.random() * 2.5,
          color: colors[i % colors.length],
        });
      }
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(runLoop);
      }
    },
    [reducedMotion, soundEnabled, runLoop]
  );

  return (
    <BurstContext.Provider value={triggerBurst}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />
    </BurstContext.Provider>
  );
};
