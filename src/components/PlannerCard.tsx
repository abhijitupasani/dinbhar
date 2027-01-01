import React, { useState } from 'react';
import { Reorder } from 'framer-motion';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Plus, Trash2, Clock, GripVertical } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { useParticleBurst } from './ui/ParticleBurst';
import { getLocalDateKey, shiftDateKey } from '../store/useDinbharStore';
import type { TaskItem } from '../types/dinbhar';

interface PlannerCardProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  tasks: TaskItem[];
  onAddTask: (title: string, time?: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onReorderTasks: (tasks: TaskItem[]) => void;
  reducedMotion: boolean;
}

function formatDateHeading(dateKey: string): string {
  const today = getLocalDateKey();
  if (dateKey === today) return 'Today';
  if (dateKey === shiftDateKey(today, -1)) return 'Yesterday';
  if (dateKey === shiftDateKey(today, 1)) return 'Tomorrow';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export const PlannerCard: React.FC<PlannerCardProps> = ({
  selectedDate,
  onSelectDate,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onReorderTasks,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, time);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 20, 'violet');
    setTitle('');
    setTime('');
  };

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>, task: TaskItem) => {
    onToggleTask(task.id);
    if (!task.completed) {
      triggerBurst(e.clientX, e.clientY, 'amber');
    }
  };

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 border border-amber-400/25">
            <CalendarDays className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Planner</h2>
            <p className="text-xs text-slate-400">Done tasks light lanterns</p>
          </div>
        </div>

        {/* Date switcher */}
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => onSelectDate(shiftDateKey(selectedDate, -1))}
            className="rounded-full p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Previous day"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[74px] text-center text-xs font-medium text-slate-200">
            {formatDateHeading(selectedDate)}
          </span>
          <button
            type="button"
            onClick={() => onSelectDate(shiftDateKey(selectedDate, 1))}
            className="rounded-full p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Next day"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Add task form */}
      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task..."
          className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-pink-400/50 focus:outline-none"
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          aria-label="Optional task time"
          className="w-[106px] rounded-2xl border border-white/12 bg-[#09081b]/80 px-2.5 py-2 text-xs text-slate-200 focus:border-pink-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add task"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center">
          <p className="text-sm text-slate-300">No tasks for {formatDateHeading(selectedDate).toLowerCase()} yet.</p>
          <p className="mt-1 text-xs text-slate-500">Add one above and tick it off to light a lantern.</p>
        </div>
      ) : (
        <Reorder.Group
          axis="y"
          values={tasks}
          onReorder={onReorderTasks}
          className="max-h-60 space-y-2 overflow-y-auto pr-1"
        >
          {tasks.map((task) => (
            <Reorder.Item
              key={task.id}
              value={task}
              className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition ${
                task.completed
                  ? 'border-amber-400/25 bg-amber-500/8'
                  : 'border-white/8 bg-white/[0.03]'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className="cursor-grab touch-none text-slate-500 hover:text-slate-300 active:cursor-grabbing"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-3.5 w-3.5" />
                </span>
                <button
                  type="button"
                  onClick={(e) => handleToggle(e, task)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      task.completed
                        ? 'border-amber-300 bg-amber-400 text-[#09081b]'
                        : 'border-white/25 bg-transparent text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span
                    className={`truncate text-sm ${
                      task.completed ? 'text-slate-400 line-through' : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {task.time && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                    <Clock className="h-2.5 w-2.5" />
                    {task.time}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      )}
    </GlassCard>
  );
};
