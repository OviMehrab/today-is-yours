import { useEffect, useState } from 'react';
import { Calendar, Gift, RotateCw } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { getBirthdayCountdown, padTwo } from '../../utils/birthdayMath';
import { soundEngine } from '../../utils/soundEngine';
import { Cake3D } from '../Cake3D';
import { FoilBalloons } from '../FoilBalloons';
import { PhotoSlot } from '../PhotoSlot';

interface CoverPageProps {
  onOpenGift: () => void;
}

export function CoverPage({ onOpenGift }: CoverPageProps) {
  const [now, setNow] = useState(() => new Date());
  const [adjIndex, setAdjIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const rot = window.setInterval(() => {
      setAdjIndex((prev) => (prev + 1) % BIRTHDAY_CONFIG.cover.adjectives.length);
    }, 2400);
    return () => window.clearInterval(rot);
  }, []);

  const countdown = getBirthdayCountdown(
    now,
    BIRTHDAY_CONFIG.recipient.birthMonth,
    BIRTHDAY_CONFIG.recipient.birthDay,
  );

  const currentAdj = BIRTHDAY_CONFIG.cover.adjectives[adjIndex];

  return (
    <section
      data-testid="cover-page"
      className="mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-5xl flex-col items-center justify-center px-4 py-8 lg:grid lg:grid-cols-12 lg:gap-10"
    >
      {/* Left / Top Editorial Header + Countdown + CTA */}
      <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#7c324c] uppercase shadow-sm border border-rose-100">
          <Calendar className="h-3.5 w-3.5 text-[#c8104f]" />
          <span>{BIRTHDAY_CONFIG.cover.dateBadge}</span>
        </div>

        <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-[#261921] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06] text-balance">
          Happy birthday,
          <br />
          {BIRTHDAY_CONFIG.recipient.nickname}!
        </h1>

        <p className="mt-2 font-serif text-2xl italic text-[#4d2837] sm:text-[1.7rem]">
          for being so{' '}
          <span
            key={currentAdj}
            className="inline-block font-script text-3xl not-italic font-bold text-[#c8104f] transition-all duration-300"
          >
            {currentAdj}
          </span>
        </p>

        <p className="mt-2 max-w-md text-sm text-[#6a525d] sm:text-base">
          {BIRTHDAY_CONFIG.cover.subtitle}
        </p>

        {/* Desktop Countdown + CTA */}
        <div className="mt-7 hidden w-full max-w-sm lg:block">
          <p className="mb-2.5 text-[11px] font-semibold tracking-[0.18em] text-[#886e79] uppercase">
            {countdown.isBirthdayToday ? 'Today is the day' : 'Counting down'}
          </p>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { label: 'Days', value: padTwo(countdown.days) },
              { label: 'Hours', value: padTwo(countdown.hours) },
              { label: 'Min', value: padTwo(countdown.minutes) },
              { label: 'Sec', value: padTwo(countdown.seconds) },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center justify-center rounded-2xl bg-white/95 py-3 shadow-[0_8px_20px_rgba(120,60,85,0.08)] border border-rose-100/70"
              >
                <span className="font-serif text-2xl font-bold tabular-nums text-[#261921]">
                  {item.value}
                </span>
                <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-[#8c727e] uppercase">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playGiftOpen();
              onOpenGift();
            }}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-[#c8104f] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(200,16,79,0.28)] transition-all hover:bg-[#ad0d43] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8104f] cursor-pointer"
          >
            <Gift className="h-4 w-4" />
            <span>{BIRTHDAY_CONFIG.cover.ctaLabel}</span>
          </button>
        </div>
      </div>

      {/* Right / Center Interactive Rotating 3D Cake Stage with 2026 Balloons & Polaroids */}
      <div className="relative mt-4 flex w-full max-w-md flex-col items-center justify-center pt-10 pb-2 lg:col-span-6 lg:mt-0">
        <FoilBalloons
          leftText={BIRTHDAY_CONFIG.recipient.balloonDigits[0]}
          rightText={BIRTHDAY_CONFIG.recipient.balloonDigits[1]}
          size="cover"
        />

        {/* Floating Polaroids framed around the cake */}
        <div className="pointer-events-none absolute inset-0 z-20 select-none">
          <div className="absolute left-0 bottom-14 sm:left-2 sm:bottom-16 -rotate-12 rounded-lg bg-white p-1.5 pb-3 shadow-[0_10px_22px_rgba(70,30,45,0.16)] border border-rose-100/70 animate-float-delayed w-20 sm:w-24">
            <PhotoSlot photo={BIRTHDAY_CONFIG.cover.polaroids[0]} compact />
          </div>
          <div className="absolute right-1 bottom-28 sm:right-3 sm:bottom-32 rotate-12 rounded-lg bg-white p-1.5 pb-3 shadow-[0_10px_22px_rgba(70,30,45,0.16)] border border-rose-100/70 animate-float-slow w-20 sm:w-24">
            <PhotoSlot photo={BIRTHDAY_CONFIG.cover.polaroids[1]} compact />
          </div>
          <div className="absolute right-6 bottom-5 sm:right-10 sm:bottom-7 -rotate-6 rounded-lg bg-white p-1.5 pb-3 shadow-[0_10px_22px_rgba(70,30,45,0.16)] border border-rose-100/70 animate-float-delayed w-20 sm:w-24">
            <PhotoSlot photo={BIRTHDAY_CONFIG.cover.polaroids[2]} compact />
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <Cake3D autoSpin interactiveSpin size="cover" />
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8b6d79]">
            <RotateCw className="h-3 w-3 text-[#c8104f]" />
            <span>Drag to spin the cake</span>
          </p>
        </div>
      </div>

      {/* Mobile Countdown + CTA */}
      <div className="mt-4 flex w-full max-w-xs flex-col items-center lg:hidden">
        <p className="mb-2 text-[10px] font-semibold tracking-[0.18em] text-[#886e79] uppercase">
          {countdown.isBirthdayToday ? 'Today is the day' : 'Counting down'}
        </p>
        <div className="grid w-full grid-cols-4 gap-2">
          {[
            { label: 'Days', value: padTwo(countdown.days) },
            { label: 'Hours', value: padTwo(countdown.hours) },
            { label: 'Min', value: padTwo(countdown.minutes) },
            { label: 'Sec', value: padTwo(countdown.seconds) },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center justify-center rounded-2xl bg-white/95 py-2.5 shadow-[0_8px_20px_rgba(120,60,85,0.08)] border border-rose-100/70"
            >
              <span className="font-serif text-xl font-bold tabular-nums text-[#261921]">
                {item.value}
              </span>
              <span className="mt-0.5 text-[9px] font-semibold tracking-wider text-[#8c727e] uppercase">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playGiftOpen();
            onOpenGift();
          }}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#c8104f] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(200,16,79,0.28)] transition-all hover:bg-[#ad0d43] active:scale-[0.98] cursor-pointer"
        >
          <Gift className="h-4 w-4" />
          <span>{BIRTHDAY_CONFIG.cover.ctaLabel}</span>
        </button>
      </div>
    </section>
  );
}
