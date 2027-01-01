import React from 'react';
import { Moon, Smile } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { CardBanner } from './ui/CardBanner';
import { useParticleBurst } from './ui/ParticleBurst';
import type { MoodType, SleepLog } from '../types/dinbhar';

interface SleepMoodCardProps {
  sleep?: SleepLog;
  mood?: MoodType;
  onSetSleep: (sleep: SleepLog) => void;
  onSetMood: (mood: MoodType) => void;
  reducedMotion: boolean;
}

const MOODS: Array<{ id: MoodType; label: string; emoji: string }> = [
  { id: 'radiant', label: 'Radiant', emoji: '✨' },
  { id: 'calm', label: 'Calm', emoji: '🌊' },
  { id: 'focused', label: 'Focused', emoji: '⚡' },
  { id: 'low', label: 'Low', emoji: '🌧️' },
  { id: 'stressed', label: 'Stressed', emoji: '🌀' },
];

export const SleepMoodCard: React.FC<SleepMoodCardProps> = ({
  sleep,
  mood,
  onSetSleep,
  onSetMood,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const hours = sleep?.hours ?? 7.5;
  const quality = sleep?.quality ?? 'rested';

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
          <Moon className="h-4.5 w-4.5" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Sleep &amp; Mood</h2>
          <p className="text-xs text-slate-400">Mood tints your 3D world&apos;s sky</p>
        </div>
      </div>

      <CardBanner kind="sleep" />

      {/* Sleep slider */}
      <div className="mb-4 rounded-2xl border border-white/8 bg-white/[0.03] p-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-200">Sleep duration</span>
          <span className="font-display font-semibold text-cyan-300">{hours} hrs</span>
        </div>
        <input
          type="range"
          min={0}
          max={12}
          step={0.5}
          value={hours}
          onChange={(e) => onSetSleep({ hours: Number(e.target.value), quality })}
          aria-label="Sleep hours"
          className="w-full accent-cyan-400"
        />
        <div className="mt-2.5 flex gap-1.5">
          {(['rested', 'okay', 'tired'] as const).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSetSleep({ hours, quality: q })}
              className={`flex-1 rounded-xl border py-1.5 text-[11px] font-medium capitalize transition ${
                quality === q
                  ? 'border-cyan-400/45 bg-cyan-500/20 text-cyan-100'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Mood check-in */}
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Smile className="h-3.5 w-3.5 text-pink-300" />
          <span>Current mood</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={(e) => {
                onSetMood(m.id);
                triggerBurst(e.clientX, e.clientY, 'violet');
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                mood === m.id
                  ? 'border-pink-400/55 bg-pink-500/25 text-white shadow-[0_0_16px_rgba(244,114,182,0.3)]'
                  : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25'
              }`}
            >
              <span>{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>
    </GlassCard>
  );
};
