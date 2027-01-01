import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, ChevronRight, X } from 'lucide-react';

interface OnboardingModalProps {
  open: boolean;
  onComplete: () => void;
  reducedMotion: boolean;
}

const SCREENS = [
  {
    emoji: '🏝️',
    title: 'Your Day, Alive',
    body: 'Watch your 3D floating island respond to your day: water raises the lake, goals bloom the tree, and completed tasks light lanterns.',
  },
  {
    emoji: '⚡',
    title: 'Everything on One Page',
    body: 'Log hydration, meals, habits, focus sessions, sleep, mood, workouts, expenses, and photo memories without switching tabs.',
  },
  {
    emoji: '🐾',
    title: 'Grow Without Pressure',
    body: 'Earn XP, unlock new worlds, hatch your companion, and export 9:16 Reels. Missed days never erase your progress.',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  open,
  onComplete,
  reducedMotion,
}) => {
  const [step, setStep] = useState(0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-md rounded-3xl border border-white/15 bg-gradient-to-b from-[#17123c] to-[#09081b] p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onComplete}
          aria-label="Skip onboarding"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex gap-1.5">
          {SCREENS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-10 rounded-full ${i <= step ? 'bg-pink-400' : 'bg-white/15'}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reducedMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.18 }}
          >
            <div className="mb-3 text-4xl">{SCREENS[step].emoji}</div>
            <h2 className="font-display text-2xl font-bold text-white">{SCREENS[step].title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{SCREENS[step].body}</p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-medium text-slate-400 hover:text-white"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={() => (step < SCREENS.length - 1 ? setStep((s) => s + 1) : onComplete())}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 px-4 py-2 text-xs font-semibold text-white"
          >
            {step < SCREENS.length - 1 ? (
              <>
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Enter Dinbhar
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
