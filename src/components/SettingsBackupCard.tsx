import React, { useRef, useState } from 'react';
import { Download, Upload, Volume2, VolumeX, Cpu, HelpCircle } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import type { DinbharState } from '../types/dinbhar';

interface SettingsBackupCardProps {
  state: DinbharState;
  soundEnabled: boolean;
  lowPowerMode: boolean;
  onToggleSound: () => void;
  onToggleLowPower: () => void;
  onRestoreState: (next: DinbharState) => void;
  onShowOnboarding: () => void;
  reducedMotion: boolean;
}

export const SettingsBackupCard: React.FC<SettingsBackupCardProps> = ({
  state,
  soundEnabled,
  lowPowerMode,
  onToggleSound,
  onToggleLowPower,
  onRestoreState,
  onShowOnboarding,
  reducedMotion,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dinbhar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setStatusMsg('Backup JSON downloaded.');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<DinbharState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.days || !parsed.settings) {
        setStatusMsg('Invalid backup file.');
        return;
      }
      onRestoreState({
        days: parsed.days,
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        books: Array.isArray(parsed.books) ? parsed.books : [],
        habits: Array.isArray(parsed.habits) ? parsed.habits : [],
        savedQuoteIds: Array.isArray(parsed.savedQuoteIds) ? parsed.savedQuoteIds : [],
        settings: {
          ...state.settings,
          ...parsed.settings,
        },
      });
      setStatusMsg('Backup restored successfully.');
    } catch {
      setStatusMsg('Could not parse JSON backup.');
    }
    e.target.value = '';
  };

  return (
    <GlassCard colSpanFull reducedMotion={reducedMotion}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Preferences &amp; Backup</h2>
          <p className="text-xs text-slate-400">
            History &amp; photos sync to IndexedDB · Optional audio &amp; 2D low-power mode
          </p>
        </div>

        <button
          type="button"
          onClick={onShowOnboarding}
          className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Tour
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-medium transition ${
            soundEnabled
              ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
              : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          Sounds: {soundEnabled ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          onClick={onToggleLowPower}
          aria-pressed={lowPowerMode}
          className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-medium transition ${
            lowPowerMode
              ? 'border-amber-400/50 bg-amber-500/20 text-amber-100'
              : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <Cpu className="h-4 w-4" />
          Low-power 2D: {lowPowerMode ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          onClick={handleBackup}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
        >
          <Download className="h-4 w-4 text-pink-300" />
          Backup JSON
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          onChange={handleRestore}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
        >
          <Upload className="h-4 w-4 text-violet-300" />
          Restore JSON
        </button>
      </div>

      {statusMsg && <p className="mt-2.5 text-xs text-cyan-300">{statusMsg}</p>}
    </GlassCard>
  );
};
