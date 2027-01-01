import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Sprout } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { useParticleBurst } from './ui/ParticleBurst';

interface FocusCardProps {
  focusMinutesToday: number;
  onCompleteSession: (minutes: number) => void;
  reducedMotion: boolean;
}

const PRESETS = [15, 25, 45];

export const FocusCard: React.FC<FocusCardProps> = ({
  focusMinutesToday,
  onCompleteSession,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [durationMin, setDurationMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const totalSeconds = durationMin * 60;
  const progress = Math.max(0, Math.min(1, 1 - secondsLeft / Math.max(1, totalSeconds)));

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onCompleteSession(durationMin);
          triggerBurst(undefined, undefined, 'pink');
          return durationMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, durationMin, onCompleteSession, triggerBurst]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setDurationMin(mins);
    setSecondsLeft(mins * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
            <Sprout className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Focus Timer</h2>
            <p className="text-xs text-slate-400">{focusMinutesToday} min focused today</p>
          </div>
        </div>

        <div className="flex gap-1">
          {PRESETS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectPreset(m)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                durationMin === m
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                  : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>
      </div>

      {/* Growing plant SVG */}
      <div className="my-2 flex flex-col items-center justify-center">
        <svg viewBox="0 0 140 120" className="h-28 w-36">
          {/* Soil */}
          <ellipse cx="70" cy="106" rx="44" ry="8" fill="#1e1b4b" />
          {/* Stem */}
          <motion.path
            d={`M70 104 Q68 ${104 - progress * 35} 70 ${104 - progress * 64}`}
            fill="none"
            stroke="#34d399"
            strokeWidth="4"
            strokeLinecap="round"
            initial={false}
          />
          {/* Left leaf */}
          {progress > 0.2 && (
            <ellipse
              cx="56"
              cy={104 - progress * 32}
              rx={10 * Math.min(1, progress * 1.4)}
              ry={5 * Math.min(1, progress * 1.4)}
              transform={`rotate(-25 56 ${104 - progress * 32})`}
              fill="#10b981"
            />
          )}
          {/* Right leaf */}
          {progress > 0.45 && (
            <ellipse
              cx="84"
              cy={104 - progress * 44}
              rx={11 * Math.min(1, progress * 1.2)}
              ry={5.5 * Math.min(1, progress * 1.2)}
              transform={`rotate(25 84 ${104 - progress * 44})`}
              fill="#34d399"
            />
          )}
          {/* Flower bloom */}
          {progress > 0.72 && (
            <g transform={`translate(70, ${104 - progress * 66})`}>
              <circle cx="0" cy="-7" r="6" fill="#f472b6" />
              <circle cx="7" cy="0" r="6" fill="#c084fc" />
              <circle cx="0" cy="7" r="6" fill="#f472b6" />
              <circle cx="-7" cy="0" r="6" fill="#c084fc" />
              <circle cx="0" cy="0" r="4.5" fill="#fde047" />
            </g>
          )}
        </svg>

        <div className="font-display text-3xl font-bold tracking-wider text-white">
          {mm}:{ss}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? 'Pause' : 'Start Focus'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(durationMin * 60);
          }}
          aria-label="Reset focus timer"
          className="inline-flex items-center justify-center rounded-2xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300 transition hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </GlassCard>
  );
};
