import React, { useState } from 'react';
import { Wallet, Plus, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { useParticleBurst } from './ui/ParticleBurst';
import type { ExpenseEntry } from '../types/dinbhar';

interface ExpenseCardProps {
  expenses: ExpenseEntry[];
  onAddExpense: (title: string, amount: number, category: string) => void;
  onDeleteExpense: (id: string) => void;
  reducedMotion: boolean;
}

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Other'];

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  expenses,
  onAddExpense,
  onDeleteExpense,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  const total = Math.round(expenses.reduce((sum, e) => sum + e.amount, 0));

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!title.trim() || !Number.isFinite(amt) || amt <= 0) return;
    onAddExpense(title, amt, category);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 18, 'amber');
    setTitle('');
    setAmount('');
  };

  return (
    <GlassCard reducedMotion={reducedMotion}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-300">
            <Wallet className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Expenses</h2>
            <p className="text-xs text-slate-400">
              ₹<AnimatedNumber value={total} reducedMotion={reducedMotion} /> spent today
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Item..."
          className="min-w-[110px] flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
        />
        <input
          type="number"
          min={1}
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="₹"
          className="w-20 rounded-2xl border border-white/12 bg-[#09081b]/80 px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Expense category"
          className="rounded-2xl border border-white/12 bg-[#09081b]/80 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-[#0b0920]">
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          aria-label="Add expense"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-amber-500 to-pink-500 px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-4 text-center">
          <p className="text-xs text-slate-400">No expenses logged today.</p>
        </div>
      ) : (
        <ul className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
          {expenses.map((exp) => (
            <li
              key={exp.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate font-medium text-slate-200">{exp.title}</span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                  {exp.category}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-medium text-amber-300">₹{exp.amount}</span>
                <button
                  type="button"
                  onClick={() => onDeleteExpense(exp.id)}
                  aria-label={`Remove ${exp.title}`}
                  className="rounded-md p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
};
