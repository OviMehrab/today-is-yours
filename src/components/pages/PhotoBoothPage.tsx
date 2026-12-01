import { useEffect, useState } from 'react';
import { Camera, Heart, Printer, RotateCcw } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { PhotoSlot } from '../PhotoSlot';

type BoothPhase = 'idle' | 'countdown' | 'flash' | 'printing' | 'done';

export function PhotoBoothPage() {
  const [phase, setPhase] = useState<BoothPhase>('idle');
  const [sessionId, setSessionId] = useState(0);
  const [countValue, setCountValue] = useState<string>('3');

  // Driven purely by sessionId so changing `phase` never cancels remaining timers!
  useEffect(() => {
    if (sessionId === 0) return;

    const timers: number[] = [];
    setPhase('countdown');
    setCountValue('3');
    soundEngine.playCountdownBeep(false);

    timers.push(
      window.setTimeout(() => {
        setCountValue('2');
        soundEngine.playCountdownBeep(false);
      }, 650),
      window.setTimeout(() => {
        setCountValue('1');
        soundEngine.playCountdownBeep(false);
      }, 1300),
      window.setTimeout(() => {
        setCountValue('Smile!');
        soundEngine.playCountdownBeep(true);
      }, 1950),
      window.setTimeout(() => {
        setPhase('flash');
        soundEngine.playCameraShutter();
      }, 2550),
      window.setTimeout(() => {
        setPhase('printing');
        soundEngine.playPrinterFeed();
      }, 2900),
      window.setTimeout(() => {
        setPhase('done');
      }, 4100),
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [sessionId]);

  const startSession = () => {
    soundEngine.playClick();
    setSessionId((s) => s + 1);
  };

  const isRunning = phase === 'countdown' || phase === 'flash' || phase === 'printing';

  return (
    <section
      data-testid="photobooth-page"
      className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-4 pb-6"
    >
      <div className="w-full max-w-md text-center lg:text-left">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#a65a74] uppercase">
          {BIRTHDAY_CONFIG.photoBooth.kicker}
        </p>
        <h2 className="mt-0.5 font-serif text-2xl sm:text-3xl font-bold text-[#261921]">
          {BIRTHDAY_CONFIG.photoBooth.title}
        </h2>
      </div>

      {/* Booth / Printed Photo Strip View */}
      <div className="relative mt-3 flex w-full max-w-md flex-col items-center">
        {phase === 'done' ? (
          <div className="relative flex w-full flex-col items-center animate-page-enter">
            {/* Miniature booth badge on right */}
            <div className="absolute right-4 top-10 hidden sm:flex h-20 w-16 flex-col items-center justify-center rounded-2xl bg-[#cbb3ee] p-2 shadow-md border-2 border-white">
              <div className="rounded bg-[#c8104f] px-1.5 py-0.5 text-[7px] font-bold text-white">
                Photo booth
              </div>
              <div className="mt-1.5 h-7 w-10 rounded bg-[#9e1c4a]" />
            </div>

            {/* Printed 4-Frame Polaroid Strip */}
            <div className="relative w-44 sm:w-48 rounded-sm bg-white p-2.5 pb-3 shadow-[0_24px_50px_rgba(95,45,70,0.22)] border border-rose-100">
              {/* Pink washi tape */}
              <div
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 -rotate-2 bg-[#f38db3]/85 shadow-xs"
              />

              <div className="space-y-1.5">
                {BIRTHDAY_CONFIG.photoBooth.photos.map((photo) => (
                  <PhotoSlot
                    key={photo.id}
                    photo={photo}
                    aspectClass="aspect-[16/10]"
                    className="rounded-xs"
                  />
                ))}
              </div>

              <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#5b3d4a]">
                <Heart className="h-3 w-3 fill-[#c8104f] text-[#c8104f]" />
                <span>{BIRTHDAY_CONFIG.photoBooth.stripDate}</span>
              </div>
            </div>

            <div className="mt-3.5 flex w-full max-w-xs items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#7b626d]">
                {BIRTHDAY_CONFIG.photoBooth.photos.length} photos
              </span>
              <button
                type="button"
                onClick={startSession}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#2d1c24] shadow-md border border-rose-100 transition hover:bg-rose-50 active:scale-95 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#c8104f]" />
                <span>Print again</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center">
            {/* Retro Pastel Photo Booth Cabinet */}
            <div className="relative w-full max-w-[300px] rounded-t-3xl rounded-b-2xl bg-gradient-to-b from-[#ccb4f2] to-[#b89be8] p-4 shadow-[0_24px_48px_rgba(122,82,164,0.25)] border-4 border-white/80">
              {/* Marquee Top */}
              <div className="relative -mx-2 -mt-6 mb-4 rounded-2xl bg-[#c8104f] p-2.5 shadow-md border-2 border-[#ffbdd4]">
                <div className="rounded-xl bg-white py-1.5 text-center shadow-inner">
                  <span className="font-serif text-lg font-bold text-[#c8104f]">
                    Photo booth
                  </span>
                </div>
              </div>

              {/* Scalloped awning */}
              <div className="mb-3 flex justify-around" aria-hidden="true">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3 w-6 rounded-b-full ${
                      i % 2 === 0 ? 'bg-white/85' : 'bg-[#f8b8d0]'
                    }`}
                  />
                ))}
              </div>

              {/* Curtain + Camera Window */}
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-[#921646] border-4 border-[#e5d5fb] shadow-inner">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #520624 0px, #520624 10px, transparent 10px, transparent 22px)',
                  }}
                />

                {phase === 'flash' && (
                  <div className="absolute inset-0 z-30 bg-white" />
                )}

                {phase === 'idle' ? (
                  <div className="relative z-10 flex flex-col items-center gap-2 text-white/90">
                    <Camera className="h-9 w-9" />
                    <span className="text-xs font-medium tracking-wide">
                      Ready to snap
                    </span>
                  </div>
                ) : (
                  <div className="relative z-10 flex flex-col items-center rounded-2xl bg-[#c4ebd9] px-7 py-4 shadow-lg border-2 border-white">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9270db] ring-4 ring-white shadow-inner">
                      <div className="h-5 w-5 rounded-full bg-[#24163b]" />
                    </div>
                    <span className="mt-2 rounded-full bg-white px-4 py-1 font-serif text-base font-bold text-[#c8104f] shadow-xs">
                      {phase === 'printing' ? 'Printing...' : countValue}
                    </span>
                  </div>
                )}
              </div>

              {/* Printer Slot + Sliding Strip Preview */}
              <div className="relative mt-4 flex flex-col items-center">
                <div className="h-2.5 w-28 rounded-full bg-[#4b2d63] shadow-inner" />
                <div
                  className={`overflow-hidden transition-all duration-700 ease-out ${
                    phase === 'printing' ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="mt-1 flex w-16 flex-col items-center gap-1 rounded-b-md bg-white p-1.5 shadow-md">
                    <div className="h-5 w-full rounded-xs bg-rose-100" />
                    <div className="h-5 w-full rounded-xs bg-purple-100" />
                    <span className="text-[8px] font-bold text-[#c8104f]">Printing</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={startSession}
              disabled={isRunning}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#2d1c24] shadow-md border border-rose-100 transition hover:bg-rose-50 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Printer className="h-4 w-4 text-[#c8104f]" />
              <span>{isRunning ? 'Snapping...' : 'Print all'}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
