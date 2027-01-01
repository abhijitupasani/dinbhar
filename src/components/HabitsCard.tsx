import React, { useMemo, useState } from 'react';
import { Flame, Check, Plus, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { useParticleBurst } from './ui/ParticleBurst';
import { shiftDateKey } from '../store/useDinbharStore';
import type { HabitItem } from '../types/dinbhar';

interface HabitsCardProps {
  habits: HabitItem[];
  selectedDate: string;
  onAddHabit: (title: string) => void;
  onToggleHabit: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  reducedMotion: boolean;
}

function calcStreak(completedDates: string[], fromDate: string): number {
  const set = new Set(completedDates);
  let streak = 0;
  let cursor = fromDate;
  if (!set.has(cursor)) {
    cursor = shiftDateKey(cursor, -1);
  }
  while (set.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export const HabitsCard: React.FC<HabitsCardProps> = ({
  habits,
  selectedDate,
  onAddHabit,
  onToggleHabit,
  onDeleteHabit,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddHabit(title);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 18, 'cyan');
    setTitle('');
  };

  // Build 52 weeks x 7 days (364 days) ending at selectedDate
  const heatmapWeeks = useMemo(() => {
    const countsByDate = new Map<string, number>();
    for (const h of habits) {
      for (const d of h.completedDates) {
        countsByDate.set(d, (countsByDate.get(d) ?? 0) + 1);
      }
    }
    const weeks: Array<Array<{ date: string; count: number }>> = [];
    for (let w = 51; w >= 0; w--) {
      const col: Array<{ date: string; count: number }> = [];
      for (let d = 6; d >= 0; d--) {
        const date = shiftDateKey(selectedDate, -(w * 7 + d));
        col.push({ date, count: countsByDate.get(date) ?? 0 });
      }
      weeks.push(col);
    }
    return weeks;
  }, [habits, selectedDate]);

  const maxPerDay = Math.max(1, habits.length);

  return (
    <GlassCard colSpanFull reducedMotion={reducedMotion}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
            <Flame className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Habits &amp; Year Heatmap</h2>
            <p className="text-xs text-slate-400">Daily consistency across 52 weeks</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a daily habit..."
          className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add habit"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {habits.length === 0 ? (
        <div className="mb-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-5 text-center">
          <p className="text-xs text-slate-400">No habits yet. Add one above to start building streaks.</p>
        </div>
      ) : (
        <ul className="mb-4 grid gap-2 sm:grid-cols-2">
          {habits.map((h) => {
            const done = h.completedDates.includes(selectedDate);
            const streak = calcStreak(h.completedDates, selectedDate);
            return (
              <li
                key={h.id}
                className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition ${
                  done
                    ? 'border-emerald-400/35 bg-emerald-500/12'
                    : 'border-white/8 bg-white/[0.03]'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    onToggleHabit(h.id);
                    if (!done) triggerBurst(e.clientX, e.clientY, 'cyan');
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-400 text-[#09081b]'
                        : 'border-white/25 text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span className="truncate text-sm font-medium text-slate-100">{h.title}</span>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                    <Flame className="h-3 w-3" />
                    {streak}d
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(h.id)}
                    aria-label={`Delete ${h.title}`}
                    className="rounded-lg p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Year Heatmap */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-[3px]" role="img" aria-label="Year habit consistency heatmap">
          {heatmapWeeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[3px]">
              {week.map((cell) => {
                const ratio = cell.count / maxPerDay;
                const bg =
                  cell.count === 0
                    ? 'bg-white/[0.06]'
                    : ratio >= 0.75
                      ? 'bg-cyan-400'
                      : ratio >= 0.4
                        ? 'bg-violet-400'
                        : 'bg-pink-400/70';
                return (
                  <div
                    key={cell.date}
                    title={`${cell.date}: ${cell.count} completed`}
                    className={`h-2.5 w-2.5 rounded-[2px] ${bg}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
};
