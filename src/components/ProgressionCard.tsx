import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Film, ImageDown, Sparkles, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { AnimatedNumber } from './ui/AnimatedNumber';
import type { GamificationStats, WeeklyDaySummary } from '../utils/gamification';
import { exportWorldAsReelImage, exportWorldAsReelVideo } from '../utils/exportReels';

interface ProgressionCardProps {
  stats: GamificationStats;
  weekly: WeeklyDaySummary[];
  worldLabel: string;
  reducedMotion: boolean;
}

export const ProgressionCard: React.FC<ProgressionCardProps> = ({
  stats,
  weekly,
  worldLabel,
  reducedMotion,
}) => {
  const [wrappedOpen, setWrappedOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [recordingReel, setRecordingReel] = useState(false);

  const findWorldCanvas = (): HTMLCanvasElement | null => {
    const hero = document.querySelector('section[aria-label="Living 3D Day World"] canvas, section[aria-label="Living Day World"] canvas');
    return hero instanceof HTMLCanvasElement ? hero : null;
  };

  const subtitle = `Level ${stats.level} · ${worldLabel} · ${stats.xp} XP`;

  const handleExportImage = () => {
    exportWorldAsReelImage(findWorldCanvas(), subtitle);
  };

  const handleExportVideo = () => {
    if (recordingReel) return;
    setRecordingReel(true);
    const started = exportWorldAsReelVideo(findWorldCanvas(), subtitle, () =>
      setRecordingReel(false)
    );
    if (!started) setRecordingReel(false);
  };

  const totalWeekWater = weekly.reduce((s, d) => s + d.waterMl, 0);
  const totalWeekTasks = weekly.reduce((s, d) => s + d.tasksDone, 0);
  const totalWeekFocus = weekly.reduce((s, d) => s + d.focusMinutes, 0);
  const totalWeekHabits = weekly.reduce((s, d) => s + d.habitsDone, 0);

  const maxWater = Math.max(2500, ...weekly.map((d) => d.waterMl));
  const maxTasks = Math.max(4, ...weekly.map((d) => d.tasksDone));
  const maxFocus = Math.max(30, ...weekly.map((d) => d.focusMinutes));

  const slides = [
    {
      title: 'Hydration Flow',
      stat: `${(totalWeekWater / 1000).toFixed(1)} L`,
      sub: 'Total water logged this week',
      values: weekly.map((d) => ({ label: d.label, pct: Math.round((d.waterMl / maxWater) * 100) })),
      barClass: 'from-cyan-400 to-blue-500',
    },
    {
      title: 'Lanterns & Focus',
      stat: `${totalWeekTasks} tasks · ${totalWeekFocus}m`,
      sub: 'Tasks completed & focus minutes',
      values: weekly.map((d) => ({
        label: d.label,
        pct: Math.min(
          100,
          Math.round(((d.tasksDone / maxTasks) * 0.5 + (d.focusMinutes / maxFocus) * 0.5) * 100)
        ),
      })),
      barClass: 'from-pink-400 to-violet-500',
    },
    {
      title: 'Steady Rhythm',
      stat: `${totalWeekHabits} check-ins`,
      sub: 'Missed days never erase your XP',
      values: weekly.map((d) => ({
        label: d.label,
        pct: Math.min(100, d.habitsDone * 33),
      })),
      barClass: 'from-emerald-400 to-cyan-400',
    },
  ];

  return (
    <>
      <GlassCard colSpanFull reducedMotion={reducedMotion}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-300">
              <Award className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Level {stats.level} Explorer
              </h2>
              <p className="text-xs text-slate-400">
                <AnimatedNumber value={stats.xp} reducedMotion={reducedMotion} /> XP · Missed days never reset progress
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSlide(0);
                setWrappedOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/40 bg-gradient-to-r from-pink-500/25 to-violet-500/25 px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5 text-pink-300" />
              Weekly Wrapped
            </button>
            <button
              type="button"
              onClick={handleExportImage}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 active:scale-95"
            >
              <ImageDown className="h-3.5 w-3.5 text-cyan-300" />
              9:16 PNG
            </button>
            <button
              type="button"
              onClick={handleExportVideo}
              disabled={recordingReel}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 active:scale-95 disabled:opacity-60"
            >
              <Film className="h-3.5 w-3.5 text-violet-300" />
              {recordingReel ? 'Recording 4s...' : '9:16 Reel'}
            </button>
          </div>
        </div>

        {/* XP progress bar */}
        <div className="mb-4">
          <div className="mb-1 flex justify-between text-[11px] text-slate-400">
            <span>Lv {stats.level}</span>
            <span>
              {stats.xp} / {stats.nextLevelXp} XP to Lv {stats.level + 1}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400"
              initial={false}
              animate={{ width: `${stats.levelProgressPct}%` }}
              transition={
                reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 20 }
              }
            />
          </div>
        </div>

        {/* Badges */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {stats.badges.map((b) => (
            <div
              key={b.id}
              className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2 transition ${
                b.unlocked
                  ? 'border-amber-400/35 bg-amber-500/10 text-white'
                  : 'border-white/8 bg-white/[0.02] text-slate-500 opacity-65'
              }`}
            >
              <span className="text-lg">{b.emoji}</span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{b.name}</p>
                <p className="truncate text-[10px] opacity-80">{b.description}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Weekly Wrapped Story Modal */}
      <AnimatePresence>
        {wrappedOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={reducedMotion ? false : { scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { scale: 0.94, y: 12 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#17123c] to-[#080716] p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {slides.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 w-10 rounded-full transition ${
                        idx <= slide ? 'bg-pink-400' : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setWrappedOpen(false)}
                  aria-label="Close Weekly Wrapped"
                  className="rounded-full bg-white/10 p-1.5 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={slide}
                  initial={reducedMotion ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="text-xs font-medium uppercase tracking-widest text-pink-300">
                    Your 7-Day Wrapped
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white">
                    {slides[slide].title}
                  </h3>
                  <p className="mt-2 font-display text-3xl font-bold text-cyan-300">
                    {slides[slide].stat}
                  </p>
                  <p className="text-xs text-slate-400">{slides[slide].sub}</p>

                  {/* Animated 7-day bar chart */}
                  <div className="mt-6 flex h-36 items-end justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    {slides[slide].values.map((v) => (
                      <div key={v.label} className="flex flex-1 flex-col items-center gap-1.5">
                        <div className="flex h-24 w-full items-end justify-center">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${Math.max(8, v.pct)}%` }}
                            transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                            className={`w-full max-w-[24px] rounded-t-lg bg-gradient-to-t ${slides[slide].barClass}`}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400">{v.label}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSlide((s) => Math.max(0, s - 1))}
                  disabled={slide === 0}
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs text-slate-300 disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    slide < slides.length - 1 ? setSlide((s) => s + 1) : setWrappedOpen(false)
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 px-4 py-1.5 text-xs font-semibold text-white"
                >
                  {slide < slides.length - 1 ? (
                    <>
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    'Done'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
