import { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

function StackedGiftsArt() {
  return (
    <svg viewBox="0 0 180 140" className="h-28 w-36 mx-auto" aria-hidden="true">
      <rect x="44" y="88" width="92" height="38" rx="6" fill="#bdecd9" />
      <rect x="38" y="81" width="104" height="12" rx="4" fill="#9de0c5" />
      <rect x="84" y="81" width="12" height="45" fill="#c79cf2" />
      <rect x="54" y="51" width="72" height="32" rx="5" fill="#fde3a7" />
      <rect x="49" y="45" width="82" height="10" rx="4" fill="#fcd176" />
      <rect x="85" y="45" width="10" height="38" fill="#f06292" />
      <rect x="66" y="21" width="48" height="26" rx="4" fill="#f9bfd3" />
      <rect x="62" y="15" width="56" height="9" rx="3" fill="#f49ebb" />
      <rect x="86" y="15" width="8" height="32" fill="#d81b5b" />
      <circle cx="84" cy="11" r="5.5" fill="none" stroke="#d81b5b" strokeWidth="3.5" />
      <circle cx="96" cy="11" r="5.5" fill="none" stroke="#d81b5b" strokeWidth="3.5" />
    </svg>
  );
}

function BalloonsClusterArt() {
  const balloons = [
    { cx: 66, cy: 50, rx: 17, ry: 21, fill: '#f8a5c2' },
    { cx: 112, cy: 48, rx: 17, ry: 21, fill: '#bdecd9' },
    { cx: 90, cy: 34, rx: 19, ry: 23, fill: '#fde09d' },
    { cx: 74, cy: 70, rx: 16, ry: 20, fill: '#cbb9f8' },
    { cx: 106, cy: 70, rx: 16, ry: 20, fill: '#f9c2d5' },
    { cx: 90, cy: 58, rx: 18, ry: 22, fill: '#ffffff' },
  ];
  return (
    <svg viewBox="0 0 180 140" className="h-28 w-36 mx-auto" aria-hidden="true">
      {balloons.map((b, i) => (
        <g key={i}>
          <path
            d={`M${b.cx} ${b.cy + b.ry} Q${b.cx + (i % 2 === 0 ? 6 : -6)} 108 90 124`}
            stroke="#c6b5bf"
            strokeWidth="1.4"
            fill="none"
          />
          <ellipse
            cx={b.cx}
            cy={b.cy}
            rx={b.rx}
            ry={b.ry}
            fill={b.fill}
            stroke="rgba(0,0,0,0.06)"
          />
          <ellipse
            cx={b.cx - b.rx * 0.3}
            cy={b.cy - b.ry * 0.3}
            rx={b.rx * 0.22}
            ry={b.ry * 0.16}
            fill="rgba(255,255,255,0.65)"
          />
        </g>
      ))}
      <path
        d="M84 120 C78 114 72 120 84 126 C96 120 90 114 84 120 Z"
        fill="#d81b5b"
        transform="translate(6, 0)"
      />
    </svg>
  );
}

export function StoryBookPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [flipping, setFlipping] = useState(false);

  const chapters = BIRTHDAY_CONFIG.storyBook.chapters;
  const activeChapter = chapters[chapterIdx];

  const handleOpenBook = () => {
    soundEngine.playPageFlip();
    setIsOpen(true);
  };

  const changePage = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= chapters.length || nextIdx === chapterIdx) return;
    soundEngine.playPageFlip();
    setFlipping(true);
    window.setTimeout(() => {
      setChapterIdx(nextIdx);
      setFlipping(false);
    }, 240);
  };

  return (
    <section
      data-testid="storybook-page"
      className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 pt-4 pb-6"
    >
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7c747a] uppercase">
        {BIRTHDAY_CONFIG.storyBook.kicker}
      </p>
      <h2 className="mt-1 font-serif text-3xl font-bold text-[#261921]">
        {BIRTHDAY_CONFIG.storyBook.title}
      </h2>

      {/* 3D Book Stage */}
      <div
        className="relative mt-5 w-full max-w-[360px]"
        style={{ perspective: '1600px' }}
      >
        <div className="relative min-h-[430px] w-full">
          {/* Underlying Open Book Page */}
          <article
            className={`relative flex min-h-[430px] w-full flex-col justify-between rounded-2xl bg-[#fffdf9] p-6 sm:p-7 shadow-[0_18px_42px_rgba(110,60,80,0.14)] border border-rose-100 transition-all duration-500 ${
              isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
            }`}
          >
            {/* Spiral / Stitch Dots */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-2.5 flex flex-col justify-between"
            >
              {Array.from({ length: 13 }).map((_, idx) => (
                <span key={idx} className="h-1.5 w-1.5 rounded-full bg-rose-200/80" />
              ))}
            </div>

            {/* Ribbon bookmark */}
            <div
              aria-hidden="true"
              className="absolute right-5 top-0 h-7 w-4 rounded-b-sm bg-[#c8104f]"
            />

            <div
              className={`pl-3 transition-all duration-300 ease-out ${
                flipping ? 'opacity-0 -translate-x-4 rotate-y-6' : 'opacity-100 translate-x-0'
              }`}
            >
              <p className="text-[10px] font-bold tracking-[0.14em] text-[#b04d70] uppercase">
                {activeChapter.kicker}
              </p>

              {activeChapter.title && (
                <h3 className="mt-1 font-script text-2xl font-bold text-[#7c324c]">
                  {activeChapter.title}
                </h3>
              )}

              <div className="my-3">
                {activeChapter.illustration === 'gifts' ? (
                  <StackedGiftsArt />
                ) : (
                  <BalloonsClusterArt />
                )}
              </div>

              <p className="font-serif text-[15px] leading-relaxed text-[#2b1d24]">
                <span className="float-left mr-2 font-serif text-4xl font-bold leading-none text-[#c8104f]">
                  {activeChapter.body.charAt(0)}
                </span>
                {activeChapter.body.slice(1)}
              </p>

              {activeChapter.footerNote && (
                <p className="mt-3 inline-flex items-center gap-1.5 font-script text-2xl text-[#9a4b68]">
                  <span>{activeChapter.footerNote}</span>
                  <Heart className="h-4 w-4 fill-[#c8104f] text-[#c8104f]" />
                </p>
              )}
            </div>

            {/* Page corner curl */}
            <div className="mt-4 flex items-center justify-between pl-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPageFlip();
                  setIsOpen(false);
                }}
                className="text-xs font-medium text-[#8b6d79] hover:text-[#c8104f] cursor-pointer"
              >
                Close cover
              </button>
              <button
                type="button"
                onClick={() =>
                  changePage(chapterIdx === chapters.length - 1 ? 0 : chapterIdx + 1)
                }
                aria-label="Turn book page"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 font-serif text-sm font-bold text-[#c8104f] shadow-sm hover:bg-rose-100 cursor-pointer"
              >
                {activeChapter.chapterNumber}
              </button>
            </div>
          </article>

          {/* 3D Hinged Polka-Dot Hardcover (swings open smoothly on Y-axis) */}
          <button
            type="button"
            onClick={handleOpenBook}
            aria-hidden={isOpen}
            tabIndex={isOpen ? -1 : 0}
            style={{
              transformOrigin: 'left center',
              transform: isOpen ? 'rotateY(-160deg)' : 'rotateY(0deg)',
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.28) 2px, transparent 2px)',
              backgroundSize: '18px 18px',
            }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-between rounded-r-3xl rounded-l-lg bg-[#e6739f] p-6 text-center shadow-[0_22px_45px_rgba(148,54,92,0.24)] border-l-[14px] border-[#c4517f] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
              isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100 hover:-translate-y-1'
            }`}
          >
            <div className="mt-6">
              <StackedGiftsArt />
            </div>

            <div className="w-full rounded-2xl bg-white/95 px-5 py-5 shadow-md">
              <p className="font-script text-xl text-[#87435c]">
                {BIRTHDAY_CONFIG.storyBook.coverSubtitle}
              </p>
              <h3 className="font-serif text-2xl font-bold text-[#261921]">
                {BIRTHDAY_CONFIG.storyBook.title}
              </h3>
              <p className="mt-2 text-xs font-semibold tracking-widest text-[#c8104f] uppercase">
                Tap to open book
              </p>
            </div>
          </button>
        </div>

        {/* Mini Book Page Stepper */}
        {isOpen && (
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous story page"
              disabled={chapterIdx === 0}
              onClick={() => changePage(chapterIdx - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#4f3440] shadow-sm border border-rose-100 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-[#5a3b48] shadow-sm border border-rose-100">
              <div className="flex items-center gap-1">
                {chapters.map((ch, idx) => (
                  <span
                    key={ch.chapterNumber}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === chapterIdx ? 'w-4 bg-[#c8104f]' : 'w-1.5 bg-rose-200'
                    }`}
                  />
                ))}
              </div>
              <span>
                Page {chapterIdx + 1} of {chapters.length}
              </span>
            </div>

            <button
              type="button"
              aria-label="Next story page"
              disabled={chapterIdx === chapters.length - 1}
              onClick={() => changePage(chapterIdx + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#4f3440] shadow-sm border border-rose-100 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
