import React, { Component, useEffect, useState } from 'react';
import { Sparkles, EyeOff, CloudRain, Lock } from 'lucide-react';
import type { MoodType, TaskItem, WeatherMode, WorldTheme } from '../types/dinbhar';
import { World3DScene } from './world/World3DScene';
import { World2DCanvas } from './world/World2DCanvas';
import { WORLD_THEME_LIST } from './world/worldThemes';
import { WORLD_UNLOCK_LEVELS } from '../utils/gamification';

interface WorldCanvasProps {
  waterRatio: number;
  goalRatio: number;
  tasks: TaskItem[];
  previewBloom: boolean;
  onTogglePreview: () => void;
  worldTheme: WorldTheme;
  onSelectWorld: (theme: WorldTheme) => void;
  weatherMode: WeatherMode;
  onSelectWeather: (mode: WeatherMode) => void;
  mood?: MoodType;
  historyDaysCount: number;
  userLevel: number;
  lowPowerMode?: boolean;
  reducedMotion: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const WEATHER_OPTIONS: Array<{ id: WeatherMode; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'clear', label: 'Clear' },
  { id: 'rain', label: 'Rain' },
  { id: 'lightning', label: 'Storm' },
  { id: 'snow', label: 'Snow' },
  { id: 'petals', label: 'Petals' },
];

function getTimeBadge(): string {
  const now = new Date();
  const h = now.getHours();
  const phase =
    h >= 5 && h < 8
      ? 'Dawn'
      : h >= 8 && h < 12
        ? 'Morning'
        : h >= 12 && h < 16.5
          ? 'Noon'
          : h >= 16.5 && h < 19.5
            ? 'Dusk'
            : 'Night';
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${phase} · ${hh}:${mm}`;
}

function getPetLabel(days: number, preview: boolean): string {
  if (preview || days >= 7) return 'Celestial Pet';
  if (days >= 3) return 'Spirit Pet';
  if (days >= 1) return 'Hatchling';
  return 'Mystic Egg';
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  waterRatio,
  goalRatio,
  tasks,
  previewBloom,
  onTogglePreview,
  worldTheme,
  onSelectWorld,
  weatherMode,
  onSelectWeather,
  mood,
  historyDaysCount,
  userLevel,
  lowPowerMode = false,
  reducedMotion,
}) => {
  const [timeLabel, setTimeLabel] = useState(getTimeBadge);
  const [paused, setPaused] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLabel(getTimeBadge()), 15_000);
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <section
      aria-label="Living 3D Day World"
      className="relative h-[60vh] min-h-[380px] lg:min-h-[480px] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#080716] shadow-[0_20px_70px_-15px_rgba(168,85,247,0.35)]"
    >
      {lowPowerMode ? (
        <World2DCanvas
          waterRatio={waterRatio}
          goalRatio={goalRatio}
          tasks={tasks}
          previewBloom={previewBloom}
          reducedMotion={reducedMotion}
        />
      ) : (
        <WebGLErrorBoundary
          fallback={
            <World2DCanvas
              waterRatio={waterRatio}
              goalRatio={goalRatio}
              tasks={tasks}
              previewBloom={previewBloom}
              reducedMotion={reducedMotion}
            />
          }
        >
          <World3DScene
            waterRatio={waterRatio}
            goalRatio={goalRatio}
            tasks={tasks}
            previewBloom={previewBloom}
            worldTheme={worldTheme}
            weatherMode={weatherMode}
            mood={mood}
            historyDaysCount={historyDaysCount}
            reducedMotion={reducedMotion}
            paused={paused}
          />
        </WebGLErrorBoundary>
      )}

      {/* Top overlay bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3.5 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0920]/65 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-pink-400 to-cyan-400 animate-pulse" />
            <span>{previewBloom ? 'Full Bloom Preview' : timeLabel}</span>
          </div>

          <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-violet-400/25 bg-[#0b0920]/65 px-3 py-1.5 text-xs font-medium text-violet-200 backdrop-blur-md">
            <span>🐾 {getPetLabel(historyDaysCount, previewBloom)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onTogglePreview}
          aria-pressed={previewBloom}
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all active:scale-95 ${
            previewBloom
              ? 'border-pink-400/50 bg-pink-500/25 text-pink-100 shadow-[0_0_20px_rgba(244,114,182,0.4)]'
              : 'border-white/15 bg-[#0b0920]/65 text-slate-200 hover:border-pink-400/40 hover:bg-white/10'
          }`}
        >
          {previewBloom ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Exit preview
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-pink-300" />
              Preview full bloom
            </>
          )}
        </button>
      </div>

      {/* Bottom HUD: title, stats, world & weather selectors */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2.5 bg-gradient-to-t from-[#080716]/95 via-[#080716]/55 to-transparent p-3.5 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Dinbhar
            </h1>
            <p className="text-[11px] text-slate-300/90 sm:text-xs">
              {previewBloom
                ? 'Lake full · tree in blossom · lanterns aglow · tap island objects'
                : `${Math.round(waterRatio * 100)}% lake · ${Math.round(goalRatio * 100)}% tree · ${completedCount}/${tasks.length} lanterns · tap lake, tree, lanterns or pet`}
            </p>
          </div>
        </div>

        {/* Selectable Worlds + Weather */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {WORLD_THEME_LIST.map((w) => {
              const reqLevel = WORLD_UNLOCK_LEVELS[w.id];
              const unlocked = userLevel >= reqLevel;
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={!unlocked}
                  title={unlocked ? w.label : `Unlocks at Level ${reqLevel}`}
                  onClick={() => unlocked && onSelectWorld(w.id)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
                    worldTheme === w.id
                      ? 'border-pink-400/55 bg-pink-500/25 text-white'
                      : unlocked
                        ? 'border-white/12 bg-[#0b0920]/65 text-slate-300 hover:border-white/25 hover:text-white'
                        : 'border-white/8 bg-[#0b0920]/45 text-slate-500 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <span>{w.emoji}</span>
                  <span>{w.label}</span>
                  {!unlocked && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-300">
                      <Lock className="h-2.5 w-2.5" />
                      {reqLevel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#0b0920]/70 px-2.5 py-1 backdrop-blur-md">
            <CloudRain className="h-3 w-3 text-cyan-300" />
            <select
              value={weatherMode}
              onChange={(e) => onSelectWeather(e.target.value as WeatherMode)}
              aria-label="Weather effect"
              className="bg-transparent text-[11px] font-medium text-slate-200 focus:outline-none"
            >
              {WEATHER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#0b0920] text-slate-100">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );
};
