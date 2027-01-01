import { useCallback, useEffect, useState } from 'react';
import { loadDaysFromIdb, saveDaysToIdb } from '../utils/indexedDb';
import type {
  BookItem,
  BookStatus,
  DayLog,
  DinbharState,
  ExpenseEntry,
  FoodEntry,
  GoalItem,
  HabitItem,
  MoodType,
  SleepLog,
  TaskItem,
  WeatherMode,
  WorldTheme,
  WorkoutEntry,
} from '../types/dinbhar';

const STORAGE_KEY = 'dinbhar_v1_state';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

const EMPTY_DAY: DayLog = {
  tasks: [],
  waterMl: 0,
  foods: [],
};

const DEFAULT_STATE: DinbharState = {
  days: {},
  goals: [],
  books: [],
  habits: [],
  savedQuoteIds: [],
  settings: {
    waterGoalMl: 2500,
    calorieTarget: 2000,
    worldTheme: 'sahyadri',
    weatherMode: 'auto',
    soundEnabled: false,
    lowPowerMode: false,
    onboarded: false,
  },
};

function loadState(): DinbharState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<DinbharState>;
    return {
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {},
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      books: Array.isArray(parsed.books) ? parsed.books : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      savedQuoteIds: Array.isArray(parsed.savedQuoteIds) ? parsed.savedQuoteIds : [],
      settings: {
        waterGoalMl:
          typeof parsed.settings?.waterGoalMl === 'number' && parsed.settings.waterGoalMl >= 500
            ? parsed.settings.waterGoalMl
            : 2500,
        calorieTarget:
          typeof parsed.settings?.calorieTarget === 'number' && parsed.settings.calorieTarget >= 500
            ? parsed.settings.calorieTarget
            : 2000,
        worldTheme: parsed.settings?.worldTheme ?? 'sahyadri',
        weatherMode: parsed.settings?.weatherMode ?? 'auto',
        soundEnabled: Boolean(parsed.settings?.soundEnabled),
        lowPowerMode: Boolean(parsed.settings?.lowPowerMode),
        onboarded: Boolean(parsed.settings?.onboarded),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useDinbharStore() {
  const [state, setState] = useState<DinbharState>(loadState);
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateKey());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    saveDaysToIdb(state.days);
  }, [state]);

  // Hydrate history & photos from IndexedDB if available
  useEffect(() => {
    loadDaysFromIdb().then((idbDays) => {
      if (idbDays && Object.keys(idbDays).length > 0) {
        setState((prev) => ({
          ...prev,
          days: { ...idbDays, ...prev.days },
        }));
      }
    });
  }, []);

  // Auto-rollover if the app stays open past midnight
  useEffect(() => {
    let lastToday = getLocalDateKey();
    const timer = window.setInterval(() => {
      const nowToday = getLocalDateKey();
      if (nowToday !== lastToday) {
        setSelectedDate((prev) => (prev === lastToday ? nowToday : prev));
        lastToday = nowToday;
      }
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const currentDay: DayLog = state.days[selectedDate] ?? EMPTY_DAY;

  const updateDay = useCallback(
    (dateKey: string, updater: (day: DayLog) => DayLog) => {
      setState((prev) => {
        const existing = prev.days[dateKey] ?? { tasks: [], waterMl: 0, foods: [] };
        return {
          ...prev,
          days: {
            ...prev.days,
            [dateKey]: updater(existing),
          },
        };
      });
    },
    []
  );

  // Tasks
  const addTask = useCallback(
    (title: string, time?: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const item: TaskItem = {
        id: makeId(),
        title: trimmed,
        time: time?.trim() ? time.trim() : undefined,
        completed: false,
        createdAt: Date.now(),
      };
      updateDay(selectedDate, (day) => ({
        ...day,
        tasks: [...day.tasks, item],
      }));
    },
    [selectedDate, updateDay]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        tasks: day.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
      }));
    },
    [selectedDate, updateDay]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        tasks: day.tasks.filter((t) => t.id !== taskId),
      }));
    },
    [selectedDate, updateDay]
  );

  const reorderTasks = useCallback(
    (newTasks: TaskItem[]) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        tasks: newTasks,
      }));
    },
    [selectedDate, updateDay]
  );

  // Water
  const adjustWater = useCallback(
    (deltaMl: number) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        waterMl: Math.max(0, day.waterMl + deltaMl),
      }));
    },
    [selectedDate, updateDay]
  );

  const setWaterGoal = useCallback((goalMl: number) => {
    const clamped = Math.max(500, Math.min(8000, Math.round(goalMl)));
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, waterGoalMl: clamped },
    }));
  }, []);

  // Food
  const addFood = useCallback(
    (name: string, kcal: number) => {
      const trimmed = name.trim();
      if (!trimmed || !Number.isFinite(kcal) || kcal <= 0) return;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const entry: FoodEntry = {
        id: makeId(),
        name: trimmed,
        kcal: Math.round(kcal),
        time,
      };
      updateDay(selectedDate, (day) => ({
        ...day,
        foods: [entry, ...day.foods],
      }));
    },
    [selectedDate, updateDay]
  );

  const deleteFood = useCallback(
    (foodId: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        foods: day.foods.filter((f) => f.id !== foodId),
      }));
    },
    [selectedDate, updateDay]
  );

  const setCalorieTarget = useCallback((target: number) => {
    const clamped = Math.max(500, Math.min(6000, Math.round(target)));
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, calorieTarget: clamped },
    }));
  }, []);

  const setWorldTheme = useCallback((worldTheme: WorldTheme) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, worldTheme },
    }));
  }, []);

  const setWeatherMode = useCallback((weatherMode: WeatherMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, weatherMode },
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
    }));
  }, []);

  const toggleLowPower = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, lowPowerMode: !prev.settings.lowPowerMode },
    }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, onboarded: true },
    }));
  }, []);

  const restoreFullState = useCallback((next: DinbharState) => {
    setState(next);
  }, []);

  // Goals
  const addGoal = useCallback((title: string, targetDate: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const goal: GoalItem = {
      id: makeId(),
      title: trimmed,
      targetDate,
      progress: 0,
    };
    setState((prev) => ({
      ...prev,
      goals: [...prev.goals, goal],
    }));
  }, []);

  const stepGoalProgress = useCallback((goalId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, progress: Math.max(0, Math.min(100, g.progress + delta)) }
          : g
      ),
    }));
  }, []);

  const deleteGoal = useCallback((goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  }, []);

  // Reading
  const toggleSaveQuote = useCallback((quoteId: string) => {
    setState((prev) => {
      const exists = prev.savedQuoteIds.includes(quoteId);
      return {
        ...prev,
        savedQuoteIds: exists
          ? prev.savedQuoteIds.filter((id) => id !== quoteId)
          : [...prev.savedQuoteIds, quoteId],
      };
    });
  }, []);

  const addBook = useCallback((title: string, author: string, status: BookStatus = 'want') => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const book: BookItem = {
      id: makeId(),
      title: trimmedTitle,
      author: author.trim() || 'Unknown',
      status,
    };
    setState((prev) => ({
      ...prev,
      books: [book, ...prev.books],
    }));
  }, []);

  const setBookStatus = useCallback((bookId: string, status: BookStatus) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === bookId ? { ...b, status } : b)),
    }));
  }, []);

  const deleteBook = useCallback((bookId: string) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.filter((b) => b.id !== bookId),
    }));
  }, []);

  // Habits
  const addHabit = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const habit: HabitItem = { id: makeId(), title: trimmed, completedDates: [] };
    setState((prev) => ({ ...prev, habits: [...prev.habits, habit] }));
  }, []);

  const toggleHabit = useCallback(
    (habitId: string) => {
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => {
          if (h.id !== habitId) return h;
          const exists = h.completedDates.includes(selectedDate);
          return {
            ...h,
            completedDates: exists
              ? h.completedDates.filter((d) => d !== selectedDate)
              : [...h.completedDates, selectedDate],
          };
        }),
      }));
    },
    [selectedDate]
  );

  const deleteHabit = useCallback((habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  // Focus
  const addFocusMinutes = useCallback(
    (minutes: number) => {
      if (!Number.isFinite(minutes) || minutes <= 0) return;
      updateDay(selectedDate, (day) => ({
        ...day,
        focusMinutes: (day.focusMinutes ?? 0) + Math.round(minutes),
      }));
    },
    [selectedDate, updateDay]
  );

  // Sleep & Mood
  const setSleep = useCallback(
    (sleep: SleepLog) => {
      updateDay(selectedDate, (day) => ({ ...day, sleep }));
    },
    [selectedDate, updateDay]
  );

  const setMood = useCallback(
    (mood: MoodType) => {
      updateDay(selectedDate, (day) => ({ ...day, mood }));
    },
    [selectedDate, updateDay]
  );

  // Workouts
  const addWorkout = useCallback(
    (type: string, minutes: number) => {
      const trimmed = type.trim();
      if (!trimmed || !Number.isFinite(minutes) || minutes <= 0) return;
      const entry: WorkoutEntry = { id: makeId(), type: trimmed, minutes: Math.round(minutes) };
      updateDay(selectedDate, (day) => ({
        ...day,
        workouts: [entry, ...(day.workouts ?? [])],
      }));
    },
    [selectedDate, updateDay]
  );

  const deleteWorkout = useCallback(
    (id: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        workouts: (day.workouts ?? []).filter((w) => w.id !== id),
      }));
    },
    [selectedDate, updateDay]
  );

  // Expenses
  const addExpense = useCallback(
    (title: string, amount: number, category: string) => {
      const trimmed = title.trim();
      if (!trimmed || !Number.isFinite(amount) || amount <= 0) return;
      const entry: ExpenseEntry = {
        id: makeId(),
        title: trimmed,
        amount: Math.round(amount * 100) / 100,
        category: category || 'Other',
      };
      updateDay(selectedDate, (day) => ({
        ...day,
        expenses: [entry, ...(day.expenses ?? [])],
      }));
    },
    [selectedDate, updateDay]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        expenses: (day.expenses ?? []).filter((e) => e.id !== id),
      }));
    },
    [selectedDate, updateDay]
  );

  // Journal
  const setJournalText = useCallback(
    (text: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        journal: { text, photos: day.journal?.photos ?? [] },
      }));
    },
    [selectedDate, updateDay]
  );

  const addJournalPhoto = useCallback(
    (dataUrl: string) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        journal: {
          text: day.journal?.text ?? '',
          photos: [...(day.journal?.photos ?? []), dataUrl],
        },
      }));
    },
    [selectedDate, updateDay]
  );

  const removeJournalPhoto = useCallback(
    (index: number) => {
      updateDay(selectedDate, (day) => ({
        ...day,
        journal: {
          text: day.journal?.text ?? '',
          photos: (day.journal?.photos ?? []).filter((_, i) => i !== index),
        },
      }));
    },
    [selectedDate, updateDay]
  );

  const historyDaysCount = Object.keys(state.days).filter((k) => {
    const d = state.days[k];
    return d && (d.tasks.length > 0 || d.waterMl > 0 || d.foods.length > 0);
  }).length;

  return {
    state,
    selectedDate,
    setSelectedDate,
    currentDay,
    historyDaysCount,
    addTask,
    toggleTask,
    deleteTask,
    reorderTasks,
    adjustWater,
    setWaterGoal,
    addFood,
    deleteFood,
    setCalorieTarget,
    setWorldTheme,
    setWeatherMode,
    toggleSound,
    toggleLowPower,
    completeOnboarding,
    restoreFullState,
    addGoal,
    stepGoalProgress,
    deleteGoal,
    toggleSaveQuote,
    addBook,
    setBookStatus,
    deleteBook,
    addHabit,
    toggleHabit,
    deleteHabit,
    addFocusMinutes,
    setSleep,
    setMood,
    addWorkout,
    deleteWorkout,
    addExpense,
    deleteExpense,
    setJournalText,
    addJournalPhoto,
    removeJournalPhoto,
  };
}
