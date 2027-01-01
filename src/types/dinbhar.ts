export interface TaskItem {
  id: string;
  title: string;
  time?: string;
  completed: boolean;
  createdAt: number;
}

export interface FoodEntry {
  id: string;
  name: string;
  kcal: number;
  time: string;
}

export type MoodType = 'radiant' | 'calm' | 'focused' | 'low' | 'stressed';

export interface SleepLog {
  hours: number;
  quality: 'rested' | 'okay' | 'tired';
}

export interface WorkoutEntry {
  id: string;
  type: string;
  minutes: number;
}

export interface ExpenseEntry {
  id: string;
  title: string;
  amount: number;
  category: string;
}

export interface JournalEntry {
  text: string;
  photos: string[];
}

export interface HabitItem {
  id: string;
  title: string;
  completedDates: string[];
}

export interface DayLog {
  tasks: TaskItem[];
  waterMl: number;
  foods: FoodEntry[];
  focusMinutes?: number;
  sleep?: SleepLog;
  mood?: MoodType;
  workouts?: WorkoutEntry[];
  expenses?: ExpenseEntry[];
  journal?: JournalEntry;
}

export interface GoalItem {
  id: string;
  title: string;
  targetDate: string;
  progress: number; // 0 to 100 in steps of 10
}

export type BookStatus = 'want' | 'reading' | 'finished';

export interface BookItem {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
}

export interface Quote {
  id: string;
  text: string;
  author: string;
}

export type WorldTheme = 'sahyadri' | 'ocean' | 'space' | 'snow' | 'neon';
export type WeatherMode = 'auto' | 'clear' | 'rain' | 'lightning' | 'snow' | 'petals';

export interface DinbharSettings {
  waterGoalMl: number;
  calorieTarget: number;
  worldTheme: WorldTheme;
  weatherMode: WeatherMode;
  soundEnabled?: boolean;
  lowPowerMode?: boolean;
  onboarded?: boolean;
}

export interface DinbharState {
  days: Record<string, DayLog>;
  goals: GoalItem[];
  books: BookItem[];
  habits: HabitItem[];
  savedQuoteIds: string[];
  settings: DinbharSettings;
}
