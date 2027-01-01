import type { DinbharState, WorldTheme } from '../types/dinbhar';
import { shiftDateKey } from '../store/useDinbharStore';

export interface BadgeDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  unlocked: boolean;
}

export interface GamificationStats {
  xp: number;
  level: number;
  nextLevelXp: number;
  currentLevelXp: number;
  levelProgressPct: number;
  badges: BadgeDef[];
  unlockedWorlds: WorldTheme[];
}

export const WORLD_UNLOCK_LEVELS: Record<WorldTheme, number> = {
  sahyadri: 1,
  ocean: 1,
  space: 2,
  snow: 3,
  neon: 4,
};

export function computeGamification(state: DinbharState): GamificationStats {
  let xp = 0;
  let totalTasksDone = 0;
  let totalWaterLogs = 0;
  let totalFocusMin = 0;
  let totalWorkouts = 0;
  let hasJournal = false;

  for (const day of Object.values(state.days)) {
    if (!day) continue;
    const done = day.tasks.filter((t) => t.completed).length;
    totalTasksDone += done;
    xp += done * 20;

    if (day.waterMl > 0) {
      totalWaterLogs += 1;
      xp += Math.min(40, Math.round(day.waterMl / 100));
    }
    xp += day.foods.length * 10;

    if (day.focusMinutes) {
      totalFocusMin += day.focusMinutes;
      xp += day.focusMinutes * 2;
    }
    if (day.workouts && day.workouts.length > 0) {
      totalWorkouts += day.workouts.length;
      xp += day.workouts.length * 25;
    }
    if (day.journal && (day.journal.text.trim().length > 0 || day.journal.photos.length > 0)) {
      hasJournal = true;
      xp += 25;
    }
    if (day.mood) xp += 10;
  }

  for (const g of state.goals) {
    xp += Math.round(g.progress * 0.8);
  }
  for (const h of state.habits) {
    xp += h.completedDates.length * 15;
  }
  xp += state.books.filter((b) => b.status === 'finished').length * 50;

  // Missed days never reduce XP or level!
  const level = Math.max(1, Math.floor(Math.sqrt(xp / 80)) + 1);
  const currentLevelXp = Math.pow(level - 1, 2) * 80;
  const nextLevelXp = Math.pow(level, 2) * 80;
  const levelProgressPct = Math.min(
    100,
    Math.round(((xp - currentLevelXp) / Math.max(1, nextLevelXp - currentLevelXp)) * 100)
  );

  const unlockedWorlds = (Object.keys(WORLD_UNLOCK_LEVELS) as WorldTheme[]).filter(
    (w) => level >= WORLD_UNLOCK_LEVELS[w]
  );

  const badges: BadgeDef[] = [
    {
      id: 'first-ripple',
      name: 'First Ripple',
      emoji: '💧',
      description: 'Log water on any day',
      unlocked: totalWaterLogs >= 1,
    },
    {
      id: 'lantern-keeper',
      name: 'Lantern Keeper',
      emoji: '🏮',
      description: 'Complete 3 tasks',
      unlocked: totalTasksDone >= 3,
    },
    {
      id: 'deep-focus',
      name: 'Deep Focus',
      emoji: '🌱',
      description: 'Focus for 25+ minutes',
      unlocked: totalFocusMin >= 25,
    },
    {
      id: 'mover',
      name: 'Kinetic',
      emoji: '⚡',
      description: 'Log a workout',
      unlocked: totalWorkouts >= 1,
    },
    {
      id: 'storyteller',
      name: 'Storyteller',
      emoji: '📖',
      description: 'Write a journal entry',
      unlocked: hasJournal,
    },
    {
      id: 'luminary',
      name: 'Luminary',
      emoji: '✨',
      description: 'Reach Level 3',
      unlocked: level >= 3,
    },
  ];

  return {
    xp,
    level,
    nextLevelXp,
    currentLevelXp,
    levelProgressPct,
    badges,
    unlockedWorlds,
  };
}

export interface WeeklyDaySummary {
  date: string;
  label: string;
  waterMl: number;
  tasksDone: number;
  focusMinutes: number;
  habitsDone: number;
}

export function computeWeeklyWrapped(state: DinbharState, endDate: string): WeeklyDaySummary[] {
  const days: WeeklyDaySummary[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = shiftDateKey(endDate, -i);
    const log = state.days[date];
    const [y, m, d] = date.split('-').map(Number);
    const label = new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short' });
    const habitsDone = state.habits.filter((h) => h.completedDates.includes(date)).length;
    days.push({
      date,
      label,
      waterMl: log?.waterMl ?? 0,
      tasksDone: log?.tasks.filter((t) => t.completed).length ?? 0,
      focusMinutes: log?.focusMinutes ?? 0,
      habitsDone,
    });
  }
  return days;
}
