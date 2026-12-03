import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Heart, Mail, X } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { PhotoSlot } from '../PhotoSlot';

type EnvelopeStage = 'sealed' | 'opening' | 'open';

export function LetterPage() {
  const [stage, setStage] = useState<EnvelopeStage>('sealed');

  useEffect(() => {
    if (stage !== 'opening') return;
    const t = window.setTimeout(() => {
      setStage('open');
    }, 620);
    return () => window.clearTimeout(t);
  }, [stage]);

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    soundEngine.playEnvelopeOpen();
    setStage('opening');
  };

  const handleClose = () => {
    soundEngine.playEnvelopeClose();
    setStage('sealed');
  };

  const isExpanded = stage === 'open';
  const isOpening = stage === 'opening';

  return (
    <section
      data-testid="letter-page"
      className="mx-auto flex min-h-[calc(100dvh-7.5rem)] w-full max-w-xl flex-col items-center justify-end px-4 pt-4 pb-6"
    >
      <div className="relative w-full">
        {/* Full Letter Sheet (glides smoothly into place) */}
        <div
          className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isExpanded
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'pointer-events-none absolute inset-x-0 bottom-0 opacity-0 translate-y-16 scale-95'
          }`}
          aria-hidden={!isExpanded}
        >
          <article className="relative rounded-3xl bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(126,56,82,0.14)] border border-rose-100">
            <div className="flex items-start justify-between gap-4 border-b border-rose-100/80 pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#a56b7f] uppercase">
                  {BIRTHDAY_CONFIG.letter.envelopePrompt}
                </p>
                <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#261921]">
                  {BIRTHDAY_CONFIG.letter.title}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Collapse letter into envelope"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-100 bg-rose-50/70 text-[#5c3947] transition hover:bg-rose-100 cursor-pointer"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close letter"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-100 bg-rose-50/70 text-[#5c3947] transition hover:bg-rose-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <p className="font-serif text-xl font-bold text-[#c8104f]">
                {BIRTHDAY_CONFIG.letter.greeting}
              </p>

              {/* Featured Keepsake Birthday Card Photo */}
              <div className="mx-auto max-w-[340px] overflow-hidden rounded-2xl border border-rose-100 bg-white p-1.5 shadow-sm">
                <div className="relative overflow-hidden rounded-xl">
                  {BIRTHDAY_CONFIG.letter.cardPhoto.imageSrc ? (
                    <img
                      src={BIRTHDAY_CONFIG.letter.cardPhoto.imageSrc}
                      alt={BIRTHDAY_CONFIG.letter.cardPhoto.label}
                      className="block h-auto w-full rounded-xl object-contain"
                    />
                  ) : (
                    <>
                      <PhotoSlot
                        photo={BIRTHDAY_CONFIG.letter.cardPhoto}
                        aspectClass="aspect-[4/3]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 top-3 text-center">
                        <span className="rounded-full bg-white/85 px-3 py-1 font-serif text-xs tracking-[0.2em] text-[#6d3d4e] uppercase">
                          December 3 · Pookie
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-3 text-[15px] leading-relaxed text-[#433039]">
                {BIRTHDAY_CONFIG.letter.paragraphs.map((para, i) => (
                  <p
                    key={i}
                    className={
                      para.startsWith('Happy Birthday once again')
                        ? 'font-semibold text-[#261921]'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="pt-2">
                <p className="text-sm text-[#6a4c59]">
                  {BIRTHDAY_CONFIG.letter.signOffIntro}
                </p>
                <p className="font-script text-2xl font-bold text-[#c8104f]">
                  {BIRTHDAY_CONFIG.letter.signOff}
                </p>
              </div>
            </div>
          </article>
        </div>

        {/* Sealed / Smoothly Opening Envelope */}
        {!isExpanded && (
          <div className="flex flex-col items-center">
            <div
              className={`mb-8 text-center transition-all duration-500 ${
                isOpening ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
              }`}
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm text-[#c8104f]">
                <Mail className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#9b6a7c] uppercase">
                {BIRTHDAY_CONFIG.letter.kicker}
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#261921]">
                {BIRTHDAY_CONFIG.letter.envelopePrompt}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleOpen}
              aria-label="Pull up to read the birthday letter"
              className="group relative w-full max-w-md overflow-visible rounded-3xl bg-gradient-to-b from-[#f9b5cd] to-[#f495b7] p-6 pt-12 pb-8 text-center shadow-[0_22px_48px_rgba(180,68,108,0.24)] transition-all duration-500 hover:-translate-y-1 cursor-pointer"
              style={{ perspective: '1000px' }}
            >
              {/* Animated Top Envelope Flap */}
              <div
                style={{
                  transformOrigin: 'top center',
                  transform: isOpening ? 'rotateX(170deg)' : 'rotateX(0deg)',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 overflow-hidden rounded-t-3xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <svg viewBox="0 0 400 110" className="h-full w-full" preserveAspectRatio="none">
                  <polygon points="0,0 400,0 200,98" fill="#f7a8c4" stroke="#e27a9f" strokeWidth="2" />
                </svg>
              </div>

              {/* Letter Sheet Sliding Smoothly Upward Out of Pocket */}
              <div
                className={`relative z-10 mx-auto mb-4 w-[88%] rounded-2xl bg-white/95 px-5 py-4 text-left shadow-md transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpening
                    ? '-translate-y-24 scale-105 opacity-100'
                    : 'translate-y-0 group-hover:-translate-y-2'
                }`}
              >
                <p className="text-[10px] font-semibold tracking-wider text-[#a56b7f] uppercase">
                  {BIRTHDAY_CONFIG.letter.envelopePrompt}
                </p>
                <p className="mt-0.5 font-serif text-base font-bold text-[#c8104f]">
                  {BIRTHDAY_CONFIG.letter.greeting}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[#644854]">
                  {BIRTHDAY_CONFIG.letter.paragraphs[0]}
                </p>
              </div>

              {/* Wax Heart Seal */}
              <div
                className={`relative z-30 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#b80e46] text-white shadow-[0_6px_16px_rgba(140,12,56,0.38)] ring-4 ring-[#d63e72]/50 transition-all duration-400 ${
                  isOpening ? 'scale-75 opacity-0' : 'group-hover:scale-105'
                }`}
              >
                <Heart className="h-6 w-6 fill-current" />
              </div>

              <div
                className={`mt-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-[#5e1430] uppercase transition-opacity duration-300 ${
                  isOpening ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <ChevronUp className="h-4 w-4 animate-bounce" />
                <span>Pull up to read</span>
              </div>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
