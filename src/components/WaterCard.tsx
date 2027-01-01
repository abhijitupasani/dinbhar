import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Minus, Plus, Pencil, Check } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { useParticleBurst } from './ui/ParticleBurst';

interface WaterCardProps {
  waterMl: number;
  waterGoalMl: number;
  onAdjustWater: (deltaMl: number) => void;
  onSetGoal: (goalMl: number) => void;
  reducedMotion: boolean;
}

export const WaterCard: React.FC<WaterCardProps> = ({
  waterMl,
  waterGoalMl,
  onAdjustWater,
  onSetGoal,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(waterGoalMl));

  const pct = Math.min(100, Math.round((waterMl / Math.max(1, waterGoalMl)) * 100));

  const handleAdjust = (e: React.MouseEvent<HTMLButtonElement>, delta: number) => {
    onAdjustWater(delta);
    if (delta > 0) {
      triggerBurst(e.clientX, e.clientY, 'cyan');
    }
  };

  const saveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(goalInput);
    if (Number.isFinite(parsed) && parsed >= 500) {
      onSetGoal(parsed);
    } else {
      setGoalInput(String(waterGoalMl));
    }
    setEditingGoal(false);
  };

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/25">
            <Droplets className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Water</h2>
            <p className="text-xs text-slate-400">Raises your world&apos;s lake</p>
          </div>
        </div>

        {!editingGoal ? (
          <button
            type="button"
            onClick={() => {
              setGoalInput(String(waterGoalMl));
              setEditingGoal(true);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
            aria-label="Edit water goal"
          >
            <span>Goal {waterGoalMl} ml</span>
            <Pencil className="h-3 w-3 opacity-70" />
          </button>
        ) : (
          <form onSubmit={saveGoal} className="flex items-center gap-1">
            <input
              type="number"
              min={500}
              max={8000}
              step={100}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-20 rounded-xl border border-cyan-400/40 bg-[#0b0920] px-2 py-1 text-xs text-white outline-none"
              aria-label="Water goal in milliliters"
            />
            <button
              type="submit"
              className="rounded-xl bg-cyan-500/25 p-1.5 text-cyan-200 hover:bg-cyan-500/40"
              aria-label="Save water goal"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
      </div>

      {/* Liquid-wave orb */}
      <div className="my-3 flex flex-col items-center">
        <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-cyan-300/35 bg-[#09081c] shadow-[inset_0_0_30px_rgba(34,211,238,0.18),0_0_32px_rgba(34,211,238,0.2)]">
          {/* Animated liquid fill */}
          <motion.div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-600/85 via-cyan-400/70 to-violet-400/60"
            initial={false}
            animate={{ height: `${pct}%` }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 110, damping: 18 }
            }
          >
            {/* Wave crest */}
            <motion.div
              className="absolute -top-3 left-[-50%] h-6 w-[200%] rounded-[45%] bg-cyan-200/35"
              animate={reducedMotion ? undefined : { x: ['0%', '25%', '0%'] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute -top-2 left-[-30%] h-5 w-[200%] rounded-[42%] bg-violet-300/25"
              animate={reducedMotion ? undefined : { x: ['0%', '-20%', '0%'] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>

          {/* Orb specular highlight */}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.24),transparent_55%)]" />

          {/* Center readout */}
          <div className="relative z-10 flex h-full flex-col items-center justify-center text-center drop-shadow">
            <span className="font-display text-2xl font-bold text-white">
              <AnimatedNumber value={waterMl} reducedMotion={reducedMotion} />
            </span>
            <span className="text-[11px] font-medium text-cyan-100/85">
              of {waterGoalMl} ml ({pct}%)
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={(e) => handleAdjust(e, -250)}
          disabled={waterMl === 0}
          className="inline-flex items-center justify-center gap-1 rounded-2xl border border-white/10 bg-white/5 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 active:scale-95 disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
          250 ml
        </button>
        <button
          type="button"
          onClick={(e) => handleAdjust(e, 250)}
          className="inline-flex items-center justify-center gap-1 rounded-2xl border border-cyan-400/30 bg-cyan-500/18 py-2.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/28 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          250 ml
        </button>
        <button
          type="button"
          onClick={(e) => handleAdjust(e, 500)}
          className="inline-flex items-center justify-center gap-1 rounded-2xl border border-violet-400/35 bg-gradient-to-r from-cyan-500/25 to-violet-500/25 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          500 ml
        </button>
      </div>
    </GlassCard>
  );
};
