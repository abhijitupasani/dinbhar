import React from 'react';

type BannerKind = 'journal' | 'reading' | 'sleep' | 'goals' | 'workout' | 'food';

interface CardBannerProps {
  kind: BannerKind;
}

export const CardBanner: React.FC<CardBannerProps> = ({ kind }) => {
  if (kind === 'journal') {
    return (
      <div className="relative mb-3 h-20 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#1a103d] via-[#3a1654] to-[#13294b]">
        <svg viewBox="0 0 400 88" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="j-sun" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f472b6" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <circle cx="320" cy="34" r="24" fill="url(#j-sun)" />
          <path d="M0 72 Q90 36 190 62 T400 48 L400 88 L0 88 Z" fill="#0d0a24" opacity="0.7" />
          <path d="M0 80 Q140 52 270 74 T400 66 L400 88 L0 88 Z" fill="#080716" opacity="0.9" />
          <circle cx="52" cy="22" r="1.5" fill="#fde68a" />
          <circle cx="118" cy="16" r="1.2" fill="#f9a8d4" />
          <circle cx="215" cy="24" r="1.8" fill="#67e8f9" />
        </svg>
        <div className="absolute inset-0 flex items-end p-3">
          <span className="text-[11px] font-medium tracking-wide text-pink-200/90">
            Capture moments, sketches &amp; snapshots
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'reading') {
    return (
      <div className="relative mb-3 h-20 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#160f36] via-[#2b1548] to-[#1a1842]">
        <svg viewBox="0 0 400 88" preserveAspectRatio="none" className="h-full w-full">
          <circle cx="72" cy="36" r="28" fill="#f472b6" opacity="0.16" />
          <path
            d="M44 62 Q72 52 96 62 L96 32 Q72 24 44 32 Z M96 62 Q120 52 148 62 L148 32 Q120 24 96 32 Z"
            fill="none"
            stroke="#f9a8d4"
            strokeWidth="2"
            opacity="0.7"
          />
          <circle cx="340" cy="24" r="14" fill="#fde68a" opacity="0.22" />
          <circle cx="340" cy="24" r="5" fill="#fde68a" opacity="0.85" />
          <path d="M0 78 Q200 66 400 78 L400 88 L0 88 Z" fill="#080716" opacity="0.8" />
        </svg>
        <div className="absolute inset-0 flex items-end justify-end p-3">
          <span className="text-[11px] font-medium text-amber-200/85">
            Quiet pages &amp; timeless words
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'sleep') {
    return (
      <div className="relative mb-3 h-20 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#090d29] via-[#17184b] to-[#10264a]">
        <svg viewBox="0 0 400 88" preserveAspectRatio="none" className="h-full w-full">
          <circle cx="330" cy="32" r="16" fill="#e0f2fe" opacity="0.85" />
          <circle cx="338" cy="28" r="14" fill="#131946" />
          <ellipse cx="95" cy="60" rx="68" ry="14" fill="#38bdf8" opacity="0.14" />
          <ellipse cx="225" cy="66" rx="84" ry="16" fill="#a855f7" opacity="0.14" />
          <circle cx="48" cy="20" r="1.6" fill="#e0f2fe" />
          <circle cx="145" cy="26" r="1.2" fill="#a5f3fc" />
          <circle cx="240" cy="18" r="1.8" fill="#f9a8d4" />
        </svg>
        <div className="absolute inset-0 flex items-end p-3">
          <span className="text-[11px] font-medium text-cyan-200/90">
            Restorative night &amp; sky mood
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'goals') {
    return (
      <div className="relative mb-3 h-16 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#17113b] via-[#2c1654] to-[#112a46]">
        <svg viewBox="0 0 400 72" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0 72 L95 24 L175 56 L265 16 L355 52 L400 34 L400 72 Z" fill="#120d2e" opacity="0.85" />
          <circle cx="265" cy="16" r="14" fill="#c084fc" opacity="0.28" />
          <circle cx="265" cy="16" r="3.5" fill="#fde047" />
        </svg>
        <div className="absolute inset-0 flex items-end p-2.5">
          <span className="text-[11px] font-medium text-violet-200/90">
            Every 10% step blooms your island tree
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'workout') {
    return (
      <div className="relative mb-3 h-16 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#0d1f3a] via-[#133554] to-[#1d184a]">
        <svg viewBox="0 0 400 72" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0 44 L85 44 L108 18 L132 56 L156 26 L178 44 L400 44"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.5"
            opacity="0.7"
          />
          <circle cx="108" cy="18" r="4" fill="#f472b6" />
        </svg>
        <div className="absolute inset-0 flex items-end p-2.5">
          <span className="text-[11px] font-medium text-cyan-200/90">
            Movement &amp; daily momentum
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mb-3 h-16 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#291338] via-[#3d1747] to-[#1d1740]">
      <svg viewBox="0 0 400 72" preserveAspectRatio="none" className="h-full w-full">
        <circle cx="330" cy="36" r="24" fill="#f472b6" opacity="0.2" />
        <circle cx="330" cy="36" r="14" fill="none" stroke="#f9a8d4" strokeWidth="1.5" opacity="0.55" />
        <circle cx="70" cy="24" r="12" fill="#fb923c" opacity="0.2" />
      </svg>
      <div className="absolute inset-0 flex items-end p-2.5">
        <span className="text-[11px] font-medium text-pink-200/90">
          Nourish your day with quick Indian &amp; custom meals
        </span>
      </div>
    </div>
  );
};
