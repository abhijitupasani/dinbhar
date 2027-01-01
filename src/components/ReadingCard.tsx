import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Bookmark, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { CardBanner } from './ui/CardBanner';
import { useParticleBurst } from './ui/ParticleBurst';
import { PUBLIC_DOMAIN_QUOTES } from '../data/presets';
import type { BookItem, BookStatus } from '../types/dinbhar';

interface ReadingCardProps {
  savedQuoteIds: string[];
  books: BookItem[];
  onToggleSaveQuote: (quoteId: string) => void;
  onAddBook: (title: string, author: string, status: BookStatus) => void;
  onSetBookStatus: (bookId: string, status: BookStatus) => void;
  onDeleteBook: (bookId: string) => void;
  reducedMotion: boolean;
}

const STATUS_LABELS: Record<BookStatus, string> = {
  want: 'Want to read',
  reading: 'Reading',
  finished: 'Finished',
};

export const ReadingCard: React.FC<ReadingCardProps> = ({
  savedQuoteIds,
  books,
  onToggleSaveQuote,
  onAddBook,
  onSetBookStatus,
  onDeleteBook,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % PUBLIC_DOMAIN_QUOTES.length);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [filter, setFilter] = useState<BookStatus | 'all'>('all');

  const quote = PUBLIC_DOMAIN_QUOTES[quoteIdx];
  const isSaved = savedQuoteIds.includes(quote.id);

  const handleSaveQuote = (e: React.MouseEvent<HTMLButtonElement>) => {
    onToggleSaveQuote(quote.id);
    if (!isSaved) {
      triggerBurst(e.clientX, e.clientY, 'pink');
    }
  };

  const handleAddBook = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    const statusToUse: BookStatus = filter === 'all' ? 'want' : filter;
    onAddBook(bookTitle, bookAuthor, statusToUse);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.right - 24, rect.top + 18, 'cyan');
    setBookTitle('');
    setBookAuthor('');
  };

  const visibleBooks = filter === 'all' ? books : books.filter((b) => b.status === filter);

  return (
    <GlassCard colSpanFull reducedMotion={reducedMotion}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-pink-500/15 text-pink-300 border border-pink-400/25">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Reading</h2>
            <p className="text-xs text-slate-400">Quotes &amp; personal book shelf</p>
          </div>
        </div>
        {savedQuoteIds.length > 0 && (
          <span className="rounded-full border border-pink-400/25 bg-pink-500/15 px-3 py-1 text-xs text-pink-200">
            {savedQuoteIds.length} saved
          </span>
        )}
      </div>

      <CardBanner kind="reading" />

      {/* Quote block */}
      <div className="mb-5 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/10 via-pink-500/5 to-cyan-500/10 p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={quote.id}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <p className="font-quote text-base italic leading-relaxed text-slate-100 sm:text-lg">
              &ldquo;{quote.text}&rdquo;
            </p>
            <p className="mt-2 text-xs font-medium text-pink-200/80">— {quote.author}</p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveQuote}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition active:scale-95 ${
              isSaved
                ? 'border-pink-400/50 bg-pink-500/25 text-pink-100'
                : 'border-white/12 bg-white/5 text-slate-300 hover:border-pink-400/40'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save quote'}
          </button>

          <button
            type="button"
            onClick={() => setQuoteIdx((i) => (i + 1) % PUBLIC_DOMAIN_QUOTES.length)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-slate-300 transition hover:bg-white/10 active:scale-95"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Next quote
          </button>
        </div>
      </div>

      {/* Book shelf */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-slate-200">Book Shelf</h3>
        <div className="flex flex-wrap gap-1">
          {(['all', 'want', 'reading', 'finished'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                filter === tab
                  ? 'bg-gradient-to-r from-pink-500/35 to-violet-500/35 text-white border border-pink-400/40'
                  : 'bg-white/5 text-slate-400 border border-white/8 hover:text-slate-200'
              }`}
            >
              {tab === 'all' ? 'All' : STATUS_LABELS[tab]}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleAddBook} className="mb-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={bookTitle}
          onChange={(e) => setBookTitle(e.target.value)}
          placeholder="Book title..."
          className="min-w-[140px] flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
        />
        <input
          type="text"
          value={bookAuthor}
          onChange={(e) => setBookAuthor(e.target.value)}
          placeholder="Author (optional)"
          className="min-w-[120px] flex-1 rounded-2xl border border-white/12 bg-[#09081b]/80 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add book"
          className="inline-flex items-center justify-center gap-1 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      {visibleBooks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-5 text-center">
          <p className="text-xs text-slate-400">
            {books.length === 0
              ? 'Your shelf is empty. Add a book you want to read or are reading.'
              : 'No books in this shelf section.'}
          </p>
        </div>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {visibleBooks.map((book) => (
            <li
              key={book.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">{book.title}</p>
                <p className="truncate text-[11px] text-slate-400">{book.author}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <select
                  value={book.status}
                  onChange={(e) => onSetBookStatus(book.id, e.target.value as BookStatus)}
                  aria-label={`Reading status for ${book.title}`}
                  className="rounded-xl border border-white/12 bg-[#0b0920] px-2 py-1 text-[11px] text-slate-200 focus:border-cyan-400/50 focus:outline-none"
                >
                  <option value="want">Want to read</option>
                  <option value="reading">Reading</option>
                  <option value="finished">Finished</option>
                </select>
                <button
                  type="button"
                  onClick={() => onDeleteBook(book.id)}
                  aria-label={`Delete ${book.title}`}
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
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
