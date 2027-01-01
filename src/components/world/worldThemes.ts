import type { WeatherMode, WorldTheme } from '../../types/dinbhar';

export interface WorldThemeConfig {
  id: WorldTheme;
  label: string;
  emoji: string;
  rockColor: string;
  topColor: string;
  waterColor: string;
  waterEmissive: string;
  trunkColor: string;
  blossomPrimary: string;
  blossomSecondary: string;
  accentLight: string;
  skyTint: string;
  lanternGlow: string;
}

export const WORLD_THEMES: Record<WorldTheme, WorldThemeConfig> = {
  sahyadri: {
    id: 'sahyadri',
    label: 'Monsoon Sahyadri',
    emoji: '⛰️',
    rockColor: '#272042',
    topColor: '#1f4d44',
    waterColor: '#0ea5e9',
    waterEmissive: '#0284c7',
    trunkColor: '#3b2640',
    blossomPrimary: '#f472b6',
    blossomSecondary: '#34d399',
    accentLight: '#a855f7',
    skyTint: '#16113a',
    lanternGlow: '#fde047',
  },
  ocean: {
    id: 'ocean',
    label: 'Ocean',
    emoji: '🌊',
    rockColor: '#2a2a4a',
    topColor: '#1e5b70',
    waterColor: '#22d3ee',
    waterEmissive: '#06b6d4',
    trunkColor: '#4a3548',
    blossomPrimary: '#67e8f9',
    blossomSecondary: '#f472b6',
    accentLight: '#38bdf8',
    skyTint: '#0d2247',
    lanternGlow: '#a5f3fc',
  },
  space: {
    id: 'space',
    label: 'Space',
    emoji: '🪐',
    rockColor: '#191430',
    topColor: '#2e1a52',
    waterColor: '#818cf8',
    waterEmissive: '#6366f1',
    trunkColor: '#231942',
    blossomPrimary: '#c084fc',
    blossomSecondary: '#22d3ee',
    accentLight: '#e879f9',
    skyTint: '#050412',
    lanternGlow: '#f9a8d4',
  },
  snow: {
    id: 'snow',
    label: 'Snow',
    emoji: '❄️',
    rockColor: '#27304d',
    topColor: '#cbd5e1',
    waterColor: '#38bdf8',
    waterEmissive: '#0ea5e9',
    trunkColor: '#332940',
    blossomPrimary: '#e0f2fe',
    blossomSecondary: '#a855f7',
    accentLight: '#7dd3fc',
    skyTint: '#0f1b3d',
    lanternGlow: '#fde68a',
  },
  neon: {
    id: 'neon',
    label: 'Neon City',
    emoji: '🌆',
    rockColor: '#120f29',
    topColor: '#1b1640',
    waterColor: '#e879f9',
    waterEmissive: '#d946ef',
    trunkColor: '#1e1b4b',
    blossomPrimary: '#22d3ee',
    blossomSecondary: '#f472b6',
    accentLight: '#f43f5e',
    skyTint: '#0a061e',
    lanternGlow: '#22d3ee',
  },
};

export const WORLD_THEME_LIST: WorldThemeConfig[] = Object.values(WORLD_THEMES);

export function resolveEffectiveWeather(
  mode: WeatherMode,
  worldTheme: WorldTheme,
  date: Date = new Date()
): Exclude<WeatherMode, 'auto'> {
  if (mode !== 'auto') return mode;
  if (worldTheme === 'snow') return 'snow';
  const month = date.getMonth(); // 0-11
  if (month >= 5 && month <= 8) return 'rain'; // Monsoon Jun-Sep
  if (month === 11 || month <= 1) return 'snow'; // Winter Dec-Feb
  if (month >= 2 && month <= 4) return 'petals'; // Spring Mar-May
  return 'clear';
}
