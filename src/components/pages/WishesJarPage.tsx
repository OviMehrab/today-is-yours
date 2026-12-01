import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

export function WishesJarPage() {
  const wishes = BIRTHDAY_CONFIG.wishes.items;
  const [revealedCount, setRevealedCount] = useState(0);
  const [runId, setRunId] = useState(1);

  useEffect(() => {
    setRevealedCount(0);
    soundEngine.playJarShake();
    const timers: number[] = [];

    wishes.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setRevealedCount(idx + 1);
        soundEngine.playWishStar(idx);
      }, 360 + idx * 420);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [runId, wishes]);

  const handleReplay = () => {
    setRunId((r) => r + 1);
  };

  return (
    <section
      data-testid="wishes-jar-page"
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 pt-4 pb-6"
    >
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8d6473] uppercase">
        {BIRTHDAY_CONFIG.wishes.kicker}
      </p>
      <h2 className="mt-1 font-serif text-3xl font-bold text-[#261921] text-center">
        {BIRTHDAY_CONFIG.wishes.title}
      </h2>

      {/* Glowing Mason Jar of Lucky Origami Stars */}
      <button
        type="button"
        onClick={handleReplay}
        aria-label="Tap jar to release wishes again"
        className="group relative mt-4 flex items-center justify-center focus-visible:outline-none cursor-pointer"
      >
        <div
          aria-hidden="true"
          className="absolute h-44 w-44 rounded-full bg-amber-200/40 blur-2xl transition-transform group-hover:scale-110"
        />
        <svg viewBox="0 0 180 180" className="relative h-44 w-44 drop-shadow-md" aria-hidden="true">
          <defs>
            <linearGradient id="jarGlass" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
              <stop offset="50%" stopColor="rgba(255,248,236,0.45)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.8)" />
            </linearGradient>
          </defs>
          {/* Cork Lid */}
          <path d="M62 20 L118 20 L114 38 L66 38 Z" fill="#d9b68c" />
          <rect x="58" y="37" width="64" height="10" rx="5" fill="#e7d9ef" />
          {/* Jar Body */}
          <path
            d="M58 47 C42 52 38 66 38 88 L38 140 C38 158 50 166 90 166 C130 166 142 158 142 140 L142 88 C142 66 138 52 122 47 Z"
            fill="url(#jarGlass)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="3"
          />
          {/* Lucky Stars Inside */}
          {[
            { x: 64, y: 138, c: '#ffe082' },
            { x: 90, y: 142, c: '#f8a5c2' },
            { x: 114, y: 136, c: '#cbb9f8' },
            { x: 74, y: 118, c: '#a8e4cd' },
            { x: 102, y: 120, c: '#ffe082' },
            { x: 56, y: 104, c: '#f9c2d5' },
            { x: 88, y: 102, c: '#fff0b3' },
            { x: 118, y: 104, c: '#a8e4cd' },
            { x: 76, y: 86, c: '#f8a5c2' },
            { x: 105, y: 86, c: '#cbb9f8' },
          ].map((s, idx) => (
            <g key={idx} className="animate-star-pulse" style={{ animationDelay: `${idx * 0.2}s` }}>
              <polygon
                points={`${s.x},${s.y - 10} ${s.x + 3},${s.y - 3} ${s.x + 10},${s.y - 2} ${s.x + 4},${s.y + 3} ${s.x + 6},${s.y + 10} ${s.x},${s.y + 6} ${s.x - 6},${s.y + 10} ${s.x - 4},${s.y + 3} ${s.x - 10},${s.y - 2} ${s.x - 3},${s.y - 3}`}
                fill={s.c}
              />
            </g>
          ))}
          {/* Lavender Ribbon */}
          <path d="M56 46 Q90 54 124 46" stroke="#b388eb" strokeWidth="7" fill="none" />
          <path d="M90 50 L78 72 M90 50 L102 72" stroke="#b388eb" strokeWidth="5" strokeLinecap="round" />
          <circle cx="90" cy="50" r="5" fill="#9c6ade" />
        </svg>
      </button>

      {/* Wishes List */}
      <div className="mt-3 w-full max-w-md space-y-2.5">
        {wishes.map((wish, idx) => {
          const isVisible = idx < revealedCount;
          return (
            <div
              key={`${runId}-${wish.id}`}
              style={{ backgroundColor: wish.pillBg }}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 shadow-[0_8px_20px_rgba(120,75,90,0.07)] border border-white transition-all duration-500 ${
                isVisible
                  ? 'translate-y-0 opacity-100 scale-100'
                  : 'translate-y-3 opacity-0 scale-95'
              }`}
            >
              <span
                style={{ backgroundColor: wish.starColor }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
              >
                ★
              </span>
              <p className="text-sm font-medium text-[#2c1d24] leading-snug">
                {wish.text}
              </p>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleReplay}
        className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#3c2430] shadow-[0_8px_22px_rgba(110,60,80,0.1)] border border-rose-100 transition hover:bg-rose-50 active:scale-95 cursor-pointer"
      >
        <Sparkles className="h-4 w-4 text-[#c8104f]" />
        <span>Make a wish again</span>
      </button>
    </section>
  );
}
