import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Heart, Pause, Play } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (event: { data: number }) => void;
          };
        },
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function SongPlayerPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const ytReadyRef = useRef(false);
  const wantAutoplayRef = useRef(false);

  const initYouTubePlayer = useCallback(() => {
    const host = playerHostRef.current;
    if (!host || ytPlayerRef.current || !window.YT?.Player) return;

    ytPlayerRef.current = new window.YT.Player(host, {
      videoId: BIRTHDAY_CONFIG.song.youtubeId,
      playerVars: {
        autoplay: wantAutoplayRef.current ? 1 : 0,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
      },
      events: {
        onReady: () => {
          ytReadyRef.current = true;
          if (wantAutoplayRef.current) {
            ytPlayerRef.current?.playVideo();
          }
        },
        onStateChange: (ev) => {
          // 1 = playing, 2 = paused, 0 = ended
          if (ev.data === 1) {
            setIsPlaying(true);
          } else if (ev.data === 2 || ev.data === 0) {
            setIsPlaying(false);
          }
        },
      },
    });
  }, []);

  useEffect(() => {
    if (!playerOpen) return;

    if (window.YT?.Player) {
      initYouTubePlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      initYouTubePlayer();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  }, [initYouTubePlayer, playerOpen]);

  useEffect(() => {
    return () => {
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors if iframe unmounted early
      }
      ytPlayerRef.current = null;
    };
  }, []);

  const togglePlay = useCallback(() => {
    soundEngine.playVinylNeedle();
    if (!playerOpen) {
      wantAutoplayRef.current = true;
      setPlayerOpen(true);
      setIsPlaying(true);
      return;
    }

    if (isPlaying) {
      wantAutoplayRef.current = false;
      setIsPlaying(false);
      if (ytReadyRef.current) {
        ytPlayerRef.current?.pauseVideo();
      }
    } else {
      wantAutoplayRef.current = true;
      setIsPlaying(true);
      if (ytReadyRef.current) {
        ytPlayerRef.current?.playVideo();
      }
    }
  }, [isPlaying, playerOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay]);

  return (
    <section
      data-testid="song-player-page"
      className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center px-4 pt-4 pb-6 lg:grid lg:grid-cols-12 lg:gap-10"
    >
      {/* Realistic 3D-Styled Pink Vinyl Turntable (Clicking disc toggles play/pause!) */}
      <div className="flex justify-center lg:order-2 lg:col-span-6">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause vinyl record' : 'Play vinyl record'}
          className="group relative flex h-68 w-68 sm:h-76 sm:w-76 items-center justify-center rounded-[2.4rem] bg-gradient-to-br from-[#fce0ea] via-[#f6c3d6] to-[#eda6c0] p-5 shadow-[0_28px_60px_rgba(166,76,112,0.28),inset_0_4px_10px_rgba(255,255,255,0.85)] border-[5px] border-white transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          {/* Power / Playing LED */}
          <span
            className={`absolute left-5 top-5 h-3 w-3 rounded-full shadow-xs transition-all ${
              isPlaying ? 'bg-[#c8104f] shadow-[0_0_8px_#c8104f]' : 'bg-white/80'
            }`}
          />

          {/* Recessed Platter Ring */}
          <div className="flex h-54 w-54 sm:h-60 sm:w-60 items-center justify-center rounded-full bg-[#e9a3be]/55 p-2 shadow-inner">
            {/* Glossy Rotating Purple Vinyl Disc with Conic Specular Sheen */}
            <div
              style={{
                background:
                  'conic-gradient(from 40deg, #b86ed9 0deg, #dc9ff3 55deg, #9f59c4 130deg, #cb88ea 220deg, #8e4ab3 300deg, #b86ed9 360deg)',
              }}
              className={`relative flex h-full w-full items-center justify-center rounded-full shadow-[0_10px_24px_rgba(88,36,112,0.32)] ${
                isPlaying ? 'animate-vinyl' : ''
              }`}
            >
              {/* Concentric Grooves */}
              <div className="absolute inset-2.5 rounded-full border border-white/25" />
              <div className="absolute inset-5 rounded-full border border-black/10" />
              <div className="absolute inset-8 rounded-full border border-white/20" />
              <div className="absolute inset-11 rounded-full border border-black/10" />
              <div className="absolute inset-14 rounded-full border border-white/20" />

              {/* Center Heart Vinyl Label */}
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-[#ffe6ef] to-[#fcc5d8] shadow-inner ring-2 ring-white/70">
                <Heart className="h-6 w-6 fill-[#c8104f] text-[#c8104f]" />
                <span className="absolute h-2 w-2 rounded-full bg-white shadow-inner" />
              </div>
            </div>
          </div>

          {/* Brushed Gold & Silver Tonearm */}
          <div
            style={{
              transform: isPlaying ? 'rotate(24deg)' : 'rotate(3deg)',
            }}
            className="pointer-events-none absolute right-5 top-5 origin-top-right transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] z-20"
          >
            {/* Pivot Base */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-white to-[#e8dfe3] shadow-md">
              <div className="h-4 w-4 rounded-full bg-gradient-to-b from-[#e8c68e] to-[#c49b5d]" />
            </div>
            {/* Arm Shaft */}
            <div className="mx-auto -mt-1 h-28 w-2 rounded-full bg-gradient-to-r from-[#f8eee8] via-[#ffffff] to-[#d9c9c2] shadow-sm" />
            {/* Cartridge Headshell */}
            <div className="mx-auto -mt-1 h-5 w-4 rounded-sm bg-[#3a222d] shadow-md" />
          </div>
        </button>
      </div>

      {/* Left Song Card + Real YouTube Player */}
      <div className="mt-5 w-full max-w-md lg:order-1 lg:col-span-6 lg:mt-0">
        <div className="rounded-3xl bg-white/95 p-6 shadow-[0_18px_42px_rgba(120,65,90,0.12)] border border-rose-100">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#a5667b] uppercase">
            {BIRTHDAY_CONFIG.song.kicker}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#261921]">
            {BIRTHDAY_CONFIG.song.title}
          </h2>
          <p className="mt-0.5 font-script text-xl text-[#8d4964]">
            {BIRTHDAY_CONFIG.song.subtitle}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#6f4b5a]">
            <Heart className="h-3.5 w-3.5 fill-[#c8104f] text-[#c8104f]" />
            <span>{BIRTHDAY_CONFIG.song.chosenBy}</span>
          </p>

          {/* Interactive YouTube Media Slot */}
          <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2d1326] to-[#4a1a38] text-white shadow-md">
            {playerOpen ? (
              <div>
                <div className="aspect-video w-full bg-black">
                  <div ref={playerHostRef} className="h-full w-full" />
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#33152a]">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-rose-200 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <span className="text-[11px] text-rose-200/80">
                    {isPlaying ? 'Spinning & playing' : 'Paused'}
                  </span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={togglePlay}
                className="flex w-full items-center gap-3.5 p-4 text-left transition hover:bg-white/5 cursor-pointer"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#c8104f] text-white shadow-md">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Play birthday song</p>
                  <p className="text-xs text-rose-200/80">
                    Tap here or click the vinyl disc
                  </p>
                </div>
              </button>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[#7f5b69]">
            <span>{isPlaying ? 'Now playing · Space to pause' : 'Space to play'}</span>
            <a
              href={BIRTHDAY_CONFIG.song.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#c8104f] hover:underline"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
