import { useState } from 'react';
import { Heart, MapPin, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

export function DateCounterPage() {
  const [savedHeart, setSavedHeart] = useState(false);

  const handleBookmarkDate = () => {
    setSavedHeart((prev) => {
      const next = !prev;
      if (next) {
        soundEngine.playCalendarSettle();
      } else {
        soundEngine.playClick();
      }
      return next;
    });
  };

  return (
    <section
      data-testid="date-counter-page"
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 pt-4 pb-6"
    >
      {/* 3D Pastel Desk Calendar (DEC 03 2026) */}
      <div className="relative flex flex-col items-center">
        <div className="z-10 -mb-3 flex gap-12">
          <div className="h-8 w-3.5 rounded-full bg-gradient-to-b from-[#d8c8fb] to-[#b59ef2] shadow-sm" />
          <div className="h-8 w-3.5 rounded-full bg-gradient-to-b from-[#d8c8fb] to-[#b59ef2] shadow-sm" />
        </div>

        <div className="relative w-52 rounded-3xl bg-white p-4 pt-6 text-center shadow-[0_22px_46px_rgba(140,80,120,0.18)] border-4 border-[#f8cde0]">
          <div className="absolute -right-2.5 top-12 flex h-7 w-7 items-center justify-center rounded-full bg-[#d81b5b] text-white shadow-md">
            <Heart className="h-3.5 w-3.5 fill-current" />
          </div>

          <p className="text-xs font-bold tracking-[0.2em] text-[#c8104f] uppercase">
            {BIRTHDAY_CONFIG.specialDate.monthShort}
          </p>
          <p className="mt-1 font-serif text-6xl font-bold leading-none text-[#261921]">
            {BIRTHDAY_CONFIG.specialDate.dayNumber}
          </p>
          <p className="mt-2 text-sm font-semibold tracking-[0.18em] text-[#7b5d69]">
            {BIRTHDAY_CONFIG.specialDate.yearNumber}
          </p>
        </div>
      </div>

      {/* Special Date Keepsake Card (No days counting) */}
      <article className="mt-6 w-full max-w-md rounded-3xl bg-white/95 p-6 shadow-[0_18px_42px_rgba(120,65,90,0.12)] border border-rose-100">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#a5667b] uppercase">
          {BIRTHDAY_CONFIG.specialDate.kicker}
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#261921]">
          {BIRTHDAY_CONFIG.specialDate.title}
        </h2>
        <p className="mt-1 text-sm font-medium text-[#4a323d]">
          {BIRTHDAY_CONFIG.specialDate.displayDate}
        </p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#876270]">
          <MapPin className="h-3.5 w-3.5 text-[#c8104f]" />
          <span>{BIRTHDAY_CONFIG.specialDate.location}</span>
        </p>

        <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#fff5f8] to-[#f8f2fc] p-4 border border-rose-100/80">
          <p className="font-serif text-base font-semibold text-[#c8104f]">
            {BIRTHDAY_CONFIG.specialDate.headlineHighlight}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4f3440]">
            {BIRTHDAY_CONFIG.specialDate.quote}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#6b4657]">
            {BIRTHDAY_CONFIG.specialDate.highlights.map((tag) => (
              <span key={tag} className="rounded-xl bg-[#fdecf2] px-2.5 py-1">
                {tag}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={handleBookmarkDate}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              savedHeart
                ? 'bg-[#c8104f] text-white shadow-sm'
                : 'bg-rose-50 text-[#c8104f] hover:bg-rose-100'
            }`}
          >
            {savedHeart ? (
              <>
                <Heart className="h-3.5 w-3.5 fill-current" />
                <span>Saved in heart</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Keep date</span>
              </>
            )}
          </button>
        </div>
      </article>
    </section>
  );
}
