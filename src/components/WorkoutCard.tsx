import React, { useState } from 'react';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { CardBanner } from './ui/CardBanner';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { useParticleBurst } from './ui/ParticleBurst';
import type { WorkoutEntry } from '../types/dinbhar';

interface WorkoutCardProps {
  workouts: WorkoutEntry[];
  onAddWorkout: (type: string, minutes: number) => void;
  onDeleteWorkout: (id: string) => void;
  reducedMotion: boolean;
}

const PRESETS = ['Walk', 'Run', 'Yoga', 'Strength', 'Cycling'];

export const WorkoutCard: React.FC<WorkoutCardProps> = ({
  workouts,
  onAddWorkout,
  onDeleteWorkout,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [type, setType] = useState('Walk');
  const [minutes, setMinutes] = useState('30');

  const totalMin = workouts.reduce((sum, w) => sum + w.minutes, 0);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mins = Number(minutes);
    if (!type.trim() || !Number.isFinite(mins) || mins <= 0) return;
    onAddWorkout(type, mins);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 18, 'cyan');
  };

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/15 text-cyan-300">
            <Dumbbell className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Workout</h2>
            <p className="text-xs text-slate-400">
              <AnimatedNumber value={totalMin} reducedMotion={reducedMotion} /> min active today
            </p>
          </div>
        </div>
      </div>

      <CardBanner kind="workout" />

      <div className="mb-3 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setType(p)}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
              type === p
                ? 'border-cyan-400/50 bg-cyan-500/25 text-white'
                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mb-3 flex gap-2">
        <input
          type="text"
          value={type}
          onChange={(e) => setType(e.target.value)}
          placeholder="Activity..."
          className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3 py-2 text-xs text-white focus:border-cyan-400/50 focus:outline-none"
        />
        <input
          type="number"
          min={1}
          max={360}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="min"
          className="w-16 rounded-2xl border border-white/12 bg-[#09081b]/80 px-2.5 py-2 text-xs text-white focus:border-cyan-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Log workout"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {workouts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-4 text-center">
          <p className="text-xs text-slate-400">No workouts logged today yet.</p>
        </div>
      ) : (
        <ul className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
          {workouts.map((w) => (
            <li
              key={w.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-xs"
            >
              <span className="font-medium text-slate-200">{w.type}</span>
              <div className="flex items-center gap-2">
                <span className="text-cyan-300">{w.minutes} min</span>
                <button
                  type="button"
                  onClick={() => onDeleteWorkout(w.id)}
                  aria-label={`Remove ${w.type}`}
                  className="rounded-md p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
};
