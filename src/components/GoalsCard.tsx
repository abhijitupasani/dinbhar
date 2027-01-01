import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, Plus, Minus, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { CardBanner } from './ui/CardBanner';
import { useParticleBurst } from './ui/ParticleBurst';
import type { GoalItem } from '../types/dinbhar';

interface GoalsCardProps {
  goals: GoalItem[];
  onAddGoal: (title: string, targetDate: string) => void;
  onStepGoal: (id: string, delta: number) => void;
  onDeleteGoal: (id: string) => void;
  reducedMotion: boolean;
}

export const GoalsCard: React.FC<GoalsCardProps> = ({
  goals,
  onAddGoal,
  onStepGoal,
  onDeleteGoal,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddGoal(title, targetDate);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 18, 'violet');
    setTitle('');
    setTargetDate('');
  };

  const handleStep = (e: React.MouseEvent<HTMLButtonElement>, goal: GoalItem, delta: number) => {
    onStepGoal(goal.id, delta);
    if (delta > 0 && goal.progress < 100) {
      triggerBurst(e.clientX, e.clientY, 'violet');
    }
  };

  const avg =
    goals.length === 0
      ? 0
      : Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length);

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300 border border-violet-400/25">
            <Target className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Goals</h2>
            <p className="text-xs text-slate-400">Grows your world&apos;s tree</p>
          </div>
        </div>
        <span className="rounded-full border border-violet-400/25 bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-200">
          Avg {avg}%
        </span>
      </div>

      <CardBanner kind="goals" />

      {/* Add goal form */}
      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New milestone..."
          className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/50 focus:outline-none"
        />
        <input
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
          aria-label="Target date"
          className="w-[132px] rounded-2xl border border-white/12 bg-[#09081b]/80 px-2.5 py-2 text-xs text-slate-200 focus:border-violet-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add goal"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center">
          <p className="text-sm text-slate-300">No goals planted yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Add a goal and step it in 10% increments to bloom the tree.
          </p>
        </div>
      ) : (
        <ul className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {goals.map((goal) => (
              <motion.li
                key={goal.id}
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, x: -12 }}
                className="rounded-2xl border border-white/8 bg-white/[0.03] p-3"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">{goal.title}</p>
                    {goal.targetDate && (
                      <p className="text-[11px] text-slate-400">Target: {goal.targetDate}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label={`Delete ${goal.title}`}
                    className="rounded-lg p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleStep(e, goal, -10)}
                    disabled={goal.progress <= 0}
                    aria-label={`Decrease ${goal.title} by 10%`}
                    className="rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/10 disabled:opacity-35"
                  >
                    <Minus className="h-3 w-3" />
                  </button>

                  <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/8">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400"
                      initial={false}
                      animate={{ width: `${goal.progress}%` }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 140, damping: 20 }
                      }
                    />
                  </div>

                  <span className="w-9 text-right text-xs font-semibold text-violet-200">
                    {goal.progress}%
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleStep(e, goal, 10)}
                    disabled={goal.progress >= 100}
                    aria-label={`Increase ${goal.title} by 10%`}
                    className="rounded-xl border border-violet-400/30 bg-violet-500/20 p-1.5 text-violet-100 transition hover:bg-violet-500/35 disabled:opacity-35"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </GlassCard>
  );
};
