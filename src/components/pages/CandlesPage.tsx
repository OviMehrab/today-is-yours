import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Wind } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { Cake3D } from '../Cake3D';

interface CandlesPageProps {
  onAllOut?: () => void;
}

export function CandlesPage({ onAllOut }: CandlesPageProps) {
  const total = BIRTHDAY_CONFIG.candles.candleCount;
  const [litCandles, setLitCandles] = useState<boolean[]>(() =>
    Array.from({ length: total }, () => true),
  );
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);

  const litCount = litCandles.filter(Boolean).length;
  const allOut = litCount === 0;

  const extinguishNextCandle = () => {
    setLitCandles((prev) => {
      const idx = prev.findIndex(Boolean);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = false;
      soundEngine.playCandleExtinguish();
      if (next.every((v) => !v)) {
        window.setTimeout(() => {
          soundEngine.playBirthdayFanfare();
          onAllOut?.();
        }, 250);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isHolding || allOut) return;
    soundEngine.playCandleBlowStep();
    extinguishNextCandle();
    const timer = window.setInterval(() => {
      extinguishNextCandle();
    }, 200);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHolding, allOut]);

  const stopMic = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setMicActive(false);
  };

  useEffect(() => () => stopMic(), []);

  const toggleMic = async () => {
    soundEngine.playClick();
    if (micActive) {
      stopMic();
      return;
    }
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        setMicError('Microphone detection is unavailable here—use the Hold button.');
        return;
      }
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);
      let lastBlow = 0;

      const checkLevel = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
        const now = Date.now();
        if (avg > 42 && now - lastBlow > 220) {
          lastBlow = now;
          extinguishNextCandle();
        }
        rafRef.current = window.requestAnimationFrame(checkLevel);
      };
      rafRef.current = window.requestAnimationFrame(checkLevel);
    } catch {
      setMicError('Mic access was declined — press and hold the Hold button to blow!');
      setMicActive(false);
    }
  };

  const relightCandles = () => {
    soundEngine.playClick();
    setLitCandles(Array.from({ length: total }, () => true));
  };

  return (
    <section
      data-testid="candles-page"
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 pt-2 pb-6"
    >
      <div className="flex justify-center">
        <Cake3D litCandles={litCandles} autoSpin={false} interactiveSpin size="candles" />
      </div>

      <article className="mt-2 w-full max-w-md rounded-3xl bg-white/95 p-5 sm:p-6 shadow-[0_18px_42px_rgba(120,65,90,0.12)] border border-rose-100">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#a5667b] uppercase">
              {allOut
                ? 'Wish made!'
                : micActive
                  ? 'Listening... blow now'
                  : BIRTHDAY_CONFIG.candles.kicker}
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#261921]">
              {allOut ? 'Happy birthday, Pookie!' : BIRTHDAY_CONFIG.candles.title}
            </h2>
          </div>

          <span className="text-xs font-semibold tabular-nums text-[#8e576c]">
            {litCount}/{total} lit
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={toggleMic}
            disabled={allOut}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
              micActive
                ? 'bg-[#261921] text-white'
                : 'bg-[#c8104f] text-white shadow-[0_8px_18px_rgba(200,16,79,0.28)] hover:bg-[#ad0d43]'
            }`}
          >
            {micActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>{micActive ? 'Stop' : 'Microphone'}</span>
          </button>

          {allOut ? (
            <button
              type="button"
              onClick={relightCandles}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-[#7a2946] hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Relight</span>
            </button>
          ) : (
            <button
              type="button"
              aria-label="Hold to blow out candles"
              onPointerDown={() => setIsHolding(true)}
              onPointerUp={() => setIsHolding(false)}
              onPointerLeave={() => setIsHolding(false)}
              onPointerCancel={() => setIsHolding(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setIsHolding(true);
              }}
              onKeyUp={() => setIsHolding(false)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-semibold text-[#3f2531] transition hover:bg-rose-100 active:scale-95 cursor-pointer select-none"
            >
              <Wind className="h-4 w-4 text-[#c8104f]" />
              <span>{isHolding ? 'Blowing...' : 'Hold'}</span>
            </button>
          )}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#7c616c]">
          {micError ?? BIRTHDAY_CONFIG.candles.helperNote}
        </p>
      </article>
    </section>
  );
}
