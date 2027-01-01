import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from './ui/GlassCard';
import { AnimatedNumber } from './ui/AnimatedNumber';

interface RingMetric {
  label: string;
  value: number;
  target: number;
  unit: string;
  pct: number;
  colorFrom: string;
  colorTo: string;
}

interface SummaryRingsCardProps {
  waterMl: number;
  waterGoalMl: number;
  tasksDone: number;
  tasksTotal: number;
  kcal: number;
  kcalTarget: number;
  avgGoalPct: number;
  historyDaysCount: number;
  reducedMotion: boolean;
}

export const SummaryRingsCard: React.FC<SummaryRingsCardProps> = ({
  waterMl,
  waterGoalMl,
  tasksDone,
  tasksTotal,
  kcal,
  kcalTarget,
  avgGoalPct,
  historyDaysCount,
  reducedMotion,
}) => {
  const metrics: RingMetric[] = [
    {
      label: 'Water',
      value: waterMl,
      target: waterGoalMl,
      unit: 'ml',
      pct: Math.min(100, Math.round((waterMl / Math.max(1, waterGoalMl)) * 100)),
      colorFrom: '#22d3ee',
      colorTo: '#38bdf8',
    },
    {
      label: 'Tasks',
      value: tasksDone,
      target: tasksTotal,
      unit: '',
      pct: tasksTotal === 0 ? 0 : Math.min(100, Math.round((tasksDone / tasksTotal) * 100)),
      colorFrom: '#fde047',
      colorTo: '#f472b6',
    },
    {
      label: 'Fuel',
      value: kcal,
      target: kcalTarget,
      unit: 'kcal',
      pct: Math.min(100, Math.round((kcal / Math.max(1, kcalTarget)) * 100)),
      colorFrom: '#f472b6',
      colorTo: '#a855f7',
    },
    {
      label: 'Goals',
      value: Math.round(avgGoalPct),
      target: 100,
      unit: '%',
      pct: Math.min(100, Math.round(avgGoalPct)),
      colorFrom: '#a855f7',
      colorTo: '#22d3ee',
    },
  ];

  const radius = 28;
  const circumference = 2 * Math.PI * radius;

  return (
    <GlassCard colSpanFull reducedMotion={reducedMotion}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Daily Pulse</h2>
          <p className="text-xs text-slate-400">Your day at a glance</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
          {historyDaysCount} {historyDaysCount === 1 ? 'day' : 'days'} logged
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map((m, idx) => {
          const offset = circumference * (1 - m.pct / 100);
          const gradId = `ring-grad-${idx}`;
          return (
            <div
              key={m.label}
              className="flex flex-col items-center rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3 text-center"
            >
              <div className="relative h-16 w-16">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 72 72">
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={m.colorFrom} />
                      <stop offset="100%" stopColor={m.colorTo} />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="6"
                  />
                  <motion.circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={reducedMotion ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 120, damping: 20 }
                    }
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-display text-xs font-semibold text-white">
                    <AnimatedNumber value={m.pct} suffix="%" reducedMotion={reducedMotion} />
                  </span>
                </div>
              </div>

              <span className="mt-2 text-xs font-medium text-slate-200">{m.label}</span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                <AnimatedNumber value={m.value} reducedMotion={reducedMotion} />
                {m.label === 'Goals'
                  ? '%'
                  : ` / ${m.target.toLocaleString()}${m.unit ? ` ${m.unit}` : ''}`}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};
