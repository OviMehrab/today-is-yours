import {
  BookOpen,
  Cake,
  Calendar,
  Camera,
  Disc3,
  Gamepad2,
  Mail,
  MapPin,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { BIRTHDAY_CONFIG, CHAPTERS } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { FoilBalloons } from '../FoilBalloons';

interface FinalWishPageProps {
  onSelectPage: (pageIndex: number) => void;
  onWatchAgain: () => void;
}

const CHAPTER_ICONS: Record<string, typeof Mail> = {
  mail: Mail,
  gamepad: Gamepad2,
  book: BookOpen,
  sparkles: Sparkles,
  camera: Camera,
  map: MapPin,
  calendar: Calendar,
  disc: Disc3,
  cake: Cake,
};

export function FinalWishPage({ onSelectPage, onWatchAgain }: FinalWishPageProps) {
  return (
    <section
      data-testid="final-wish-page"
      className="mx-auto flex min-h-[calc(100dvh-8rem)] w-full max-w-2xl flex-col items-center justify-center px-4 py-6 text-center"
    >
      <FoilBalloons
        leftText={BIRTHDAY_CONFIG.recipient.balloonDigits[0]}
        rightText={BIRTHDAY_CONFIG.recipient.balloonDigits[1]}
        size="finale"
      />

      <p className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-[#a5637a] uppercase">
        {BIRTHDAY_CONFIG.finalWish.kicker}
      </p>

      <h2 className="mt-2 font-serif text-4xl font-bold tracking-tight text-[#261921] sm:text-5xl text-balance">
        Happy birthday,
        <br />
        <span className="text-[#c8104f]">{BIRTHDAY_CONFIG.recipient.nickname}!</span>
      </h2>

      <p className="mt-2 text-xs font-medium tracking-wide text-[#7d5e6b]">
        {BIRTHDAY_CONFIG.finalWish.subtitle}
      </p>

      <p className="mt-3 font-script text-3xl text-[#5c3645]">
        {BIRTHDAY_CONFIG.finalWish.signOff}
      </p>

      {/* Quick Chapter Keepsake Shortcuts (1..9) */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 max-w-xl">
        {CHAPTERS.slice(0, 9).map((ch) => {
          const IconComp = CHAPTER_ICONS[ch.iconName] ?? Sparkles;
          return (
            <button
              key={ch.index}
              type="button"
              title={ch.shortLabel}
              aria-label={`Jump to ${ch.shortLabel}`}
              onClick={() => {
                soundEngine.playClick();
                onSelectPage(ch.index);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#c8104f] shadow-[0_6px_16px_rgba(120,60,85,0.1)] border border-rose-100 transition hover:-translate-y-0.5 hover:bg-rose-50 cursor-pointer"
            >
              <IconComp className="h-4 w-4" />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          soundEngine.playFinalWishAura();
          onWatchAgain();
        }}
        className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#2d1c24] shadow-[0_10px_24px_rgba(110,60,80,0.12)] border border-rose-100 transition hover:bg-rose-50 active:scale-95 cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5 text-[#c8104f]" />
        <span>Watch again</span>
      </button>
    </section>
  );
}
