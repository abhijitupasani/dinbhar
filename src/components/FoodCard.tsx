import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Utensils, Plus, Trash2, Pencil, Check } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { CardBanner } from './ui/CardBanner';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { useParticleBurst } from './ui/ParticleBurst';
import { FOOD_PRESETS } from '../data/presets';
import type { FoodEntry } from '../types/dinbhar';

interface FoodCardProps {
  foods: FoodEntry[];
  calorieTarget: number;
  onAddFood: (name: string, kcal: number) => void;
  onDeleteFood: (id: string) => void;
  onSetTarget: (target: number) => void;
  reducedMotion: boolean;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  foods,
  calorieTarget,
  onAddFood,
  onDeleteFood,
  onSetTarget,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [customName, setCustomName] = useState('');
  const [customKcal, setCustomKcal] = useState('');
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(calorieTarget));

  const totalKcal = foods.reduce((sum, f) => sum + f.kcal, 0);
  const pct = Math.min(100, Math.round((totalKcal / Math.max(1, calorieTarget)) * 100));

  const handlePresetTap = (e: React.MouseEvent<HTMLButtonElement>, name: string, kcal: number) => {
    onAddFood(name, kcal);
    triggerBurst(e.clientX, e.clientY, 'pink');
  };

  const handleCustomSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const kcal = Number(customKcal);
    if (!customName.trim() || !Number.isFinite(kcal) || kcal <= 0) return;
    onAddFood(customName, kcal);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 18, 'pink');
    setCustomName('');
    setCustomKcal('');
  };

  const saveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetInput);
    if (Number.isFinite(parsed) && parsed >= 500) {
      onSetTarget(parsed);
    } else {
      setTargetInput(String(calorieTarget));
    }
    setEditingTarget(false);
  };

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-pink-500/15 text-pink-300 border border-pink-400/25">
            <Utensils className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Food</h2>
            <p className="text-xs text-slate-400">
              <AnimatedNumber value={totalKcal} reducedMotion={reducedMotion} /> / {calorieTarget} kcal
            </p>
          </div>
        </div>

        {!editingTarget ? (
          <button
            type="button"
            onClick={() => {
              setTargetInput(String(calorieTarget));
              setEditingTarget(true);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-pink-400/40 hover:text-white"
            aria-label="Edit daily calorie target"
          >
            <span>Target {calorieTarget}</span>
            <Pencil className="h-3 w-3 opacity-70" />
          </button>
        ) : (
          <form onSubmit={saveTarget} className="flex items-center gap-1">
            <input
              type="number"
              min={500}
              max={6000}
              step={50}
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-20 rounded-xl border border-pink-400/40 bg-[#0b0920] px-2 py-1 text-xs text-white outline-none"
              aria-label="Daily calorie target"
            />
            <button
              type="submit"
              className="rounded-xl bg-pink-500/25 p-1.5 text-pink-200 hover:bg-pink-500/40"
              aria-label="Save calorie target"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
      </div>

      <CardBanner kind="food" />

      {/* Progress bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-white/8">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={
            reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 20 }
          }
        />
      </div>

      {/* One-tap presets */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {FOOD_PRESETS.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={(e) => handlePresetTap(e, item.name, item.kcal)}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-200 transition hover:border-pink-400/40 hover:bg-pink-500/15 active:scale-95"
          >
            <span>{item.emoji}</span>
            <span className="font-medium">{item.name}</span>
            <span className="text-[10px] text-slate-400">{item.kcal}</span>
          </button>
        ))}
      </div>

      {/* Custom entry */}
      <form onSubmit={handleCustomSubmit} className="mb-3 flex gap-2">
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder="Custom meal..."
          className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-pink-400/50 focus:outline-none"
        />
        <input
          type="number"
          min={1}
          max={5000}
          value={customKcal}
          onChange={(e) => setCustomKcal(e.target.value)}
          placeholder="kcal"
          className="w-20 rounded-2xl border border-white/12 bg-[#09081b]/80 px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-pink-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add custom food"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {/* Logged items */}
      {foods.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-4 text-center">
          <p className="text-xs text-slate-400">Tap a quick dish above or log a custom meal.</p>
        </div>
      ) : (
        <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {foods.map((f) => (
              <motion.li
                key={f.id}
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, x: -10 }}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-medium text-slate-200">{f.name}</span>
                  <span className="text-[11px] text-slate-500">{f.time}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-medium text-pink-300">{f.kcal} kcal</span>
                  <button
                    type="button"
                    onClick={() => onDeleteFood(f.id)}
                    aria-label={`Remove ${f.name}`}
                    className="rounded-md p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
