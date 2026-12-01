import { useCallback, useEffect, useState } from 'react';
import { Heart, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS } from './data/birthdayConfig';
import { parseInitialPageFromSearch } from './utils/birthdayMath';
import { soundEngine } from './utils/soundEngine';
import { BottomNavDock } from './components/BottomNavDock';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { CoverPage } from './components/pages/CoverPage';
import { LetterPage } from './components/pages/LetterPage';
import { ClawMachinePage } from './components/pages/ClawMachinePage';
import { StoryBookPage } from './components/pages/StoryBookPage';
import { WishesJarPage } from './components/pages/WishesJarPage';
import { PhotoBoothPage } from './components/pages/PhotoBoothPage';
import { PlacesMapPage } from './components/pages/PlacesMapPage';
import { DateCounterPage } from './components/pages/DateCounterPage';
import { SongPlayerPage } from './components/pages/SongPlayerPage';
import { CandlesPage } from './components/pages/CandlesPage';
import { FinalWishPage } from './components/pages/FinalWishPage';

export default function App() {
  const [page, setPage] = useState<number>(() =>
    parseInitialPageFromSearch(window.location.search, CHAPTERS.length),
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [burstVariant, setBurstVariant] = useState<'confetti' | 'hearts'>('confetti');

  const triggerBurst = useCallback((variant: 'confetti' | 'hearts' = 'confetti') => {
    setBurstVariant(variant);
    setBurstKey((k) => k + 1);
  }, []);

  const navigateTo = useCallback(
    (nextPage: number) => {
      if (nextPage < 0 || nextPage > CHAPTERS.length) return;
      if (nextPage !== 8) {
        soundEngine.stopMusicBox();
      }
      setPage(nextPage);
      if (nextPage === 10) {
        soundEngine.playFinalWishAura();
        triggerBurst('confetti');
      }
    },
    [triggerBurst],
  );

  // Keyboard Left/Right navigation between chapters
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (page === 0 || page === 2) return; // Cover or Claw machine handles arrows
      if (e.key === 'ArrowRight' && page < CHAPTERS.length) {
        soundEngine.playClick();
        navigateTo(page + 1);
      } else if (e.key === 'ArrowLeft' && page > 0) {
        soundEngine.playClick();
        navigateTo(page - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateTo, page]);

  const activeChapter = page > 0 ? CHAPTERS[page - 1] : null;
  const ambientAura = activeChapter
    ? activeChapter.auraGradient
    : 'radial-gradient(circle at 50% 45%, rgba(251, 207, 220, 0.55), transparent 60%)';

  const handleToggleMute = () => {
    const nowMuted = soundEngine.toggleMute();
    setMuted(nowMuted);
  };

  return (
    <div
      data-current-page={page}
      className="relative min-h-dvh w-full overflow-x-hidden bg-[#fbf5f2] text-[#261921]"
    >
      {/* Dynamic Ambient Aura Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{ backgroundImage: ambientAura }}
      />

      <ConfettiCanvas burstKey={burstKey} variant={burstVariant} />

      {/* Top Utility Controls (Home Heart + Sound Effects Toggle) */}
      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-3.5 sm:px-6">
        {page > 0 ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              navigateTo(0);
            }}
            aria-label="Return to birthday cover"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-[#c8104f] shadow-sm border border-rose-100 transition hover:bg-white cursor-pointer"
          >
            <Heart className="h-5 w-5 fill-current" />
          </button>
        ) : (
          <div className="h-11" />
        )}

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-white/90 px-4 text-xs font-semibold text-[#5c3645] shadow-sm border border-rose-100 transition hover:bg-white cursor-pointer"
        >
          {muted ? (
            <>
              <VolumeX className="h-4 w-4 text-[#8d6b78]" />
              <span>Sound off</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#c8104f]" />
              <span>Sound on</span>
            </>
          )}
        </button>
      </header>

      {/* Main Content Stage */}
      <main className={`relative z-10 ${page > 0 ? 'pb-24' : 'pb-6'}`}>
        <div key={page} className="animate-page-enter">
          {page === 0 && (
            <CoverPage
              onOpenGift={() => {
                triggerBurst('confetti');
                navigateTo(1);
              }}
            />
          )}
          {page === 1 && <LetterPage />}
          {page === 2 && (
            <ClawMachinePage onCelebrate={() => triggerBurst('hearts')} />
          )}
          {page === 3 && <StoryBookPage />}
          {page === 4 && <WishesJarPage />}
          {page === 5 && <PhotoBoothPage />}
          {page === 6 && <PlacesMapPage />}
          {page === 7 && <DateCounterPage />}
          {page === 8 && <SongPlayerPage />}
          {page === 9 && (
            <CandlesPage onAllOut={() => triggerBurst('confetti')} />
          )}
          {page === 10 && (
            <FinalWishPage
              onSelectPage={(idx) => navigateTo(idx)}
              onWatchAgain={() => navigateTo(0)}
            />
          )}
        </div>
      </main>

      {/* Floating Bottom Navigation Dock on Chapters 1..10 */}
      {page > 0 && (
        <BottomNavDock
          currentPage={page}
          onPrev={() => {
            soundEngine.playClick();
            navigateTo(page - 1);
          }}
          onNext={() => {
            soundEngine.playClick();
            navigateTo(page + 1);
          }}
          onSelectPage={(idx) => {
            soundEngine.playClick();
            navigateTo(idx);
          }}
        />
      )}
    </div>
  );
}
