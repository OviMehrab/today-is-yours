import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CHAPTERS } from '../data/birthdayConfig';

interface BottomNavDockProps {
  currentPage: number; // 1..10
  onPrev: () => void;
  onNext: () => void;
  onSelectPage: (page: number) => void;
}

export function BottomNavDock({
  currentPage,
  onPrev,
  onNext,
  onSelectPage,
}: BottomNavDockProps) {
  const activeChapter = CHAPTERS[currentPage - 1];
  const isLast = currentPage >= CHAPTERS.length;

  return (
    <nav
      aria-label="Birthday chapters navigation"
      className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 p-1.5 shadow-[0_14px_34px_rgba(110,50,76,0.18)] border border-rose-100/90">
        <button
          type="button"
          onClick={onPrev}
          aria-label={currentPage === 1 ? 'Back to cover' : 'Previous chapter'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fdf6f8] text-[#3c2430] border border-rose-100 transition hover:bg-rose-50 active:scale-95 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex min-w-[170px] sm:min-w-[230px] items-center justify-between gap-3 px-2.5">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[#261921] whitespace-nowrap">
              {activeChapter?.shortLabel}
            </span>
            <div className="flex items-center" role="tablist" aria-label="Jump to chapter">
              {CHAPTERS.map((ch) => {
                const isActive = ch.index === currentPage;
                return (
                  <button
                    key={ch.index}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Chapter ${ch.index}: ${ch.shortLabel}`}
                    onClick={() => onSelectPage(ch.index)}
                    className="flex items-center justify-center py-2 px-0.5 cursor-pointer group"
                  >
                    <span
                      className={`h-1.5 rounded-full transition-all ${
                        isActive
                          ? 'w-4 bg-[#c8104f]'
                          : 'w-1.5 bg-rose-200 group-hover:bg-rose-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <span className="text-xs font-semibold tabular-nums text-[#8d6b78] whitespace-nowrap">
            {currentPage}/{CHAPTERS.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          aria-label="Next chapter"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#c8104f] text-white shadow-[0_6px_16px_rgba(200,16,79,0.28)] transition hover:bg-[#ad0d43] active:scale-95 disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
