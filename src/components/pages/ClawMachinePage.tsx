import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Heart,
  RotateCcw,
} from 'lucide-react';
import { BIRTHDAY_CONFIG, type LovePrizeItem } from '../../data/birthdayConfig';
import { clampClawPosition, findNearestCapsule, type ClawCoord } from '../../utils/birthdayMath';
import { soundEngine } from '../../utils/soundEngine';

interface ClawMachinePageProps {
  onCelebrate?: () => void;
}

const CAPSULE_SLOTS = [
  { x: -64, y: 10 },
  { x: -32, y: 4 },
  { x: 0, y: 12 },
  { x: 34, y: 6 },
  { x: 64, y: 10 },
];

const BACKGROUND_DECOR_BALLS = [
  { left: '6%', bottom: '18px', color: '#ffd3b6', size: 28 },
  { left: '16%', bottom: '32px', color: '#f8a5c2', size: 26 },
  { left: '26%', bottom: '12px', color: '#a8e6cf', size: 30 },
  { left: '38%', bottom: '28px', color: '#c7b8f5', size: 25 },
  { left: '49%', bottom: '14px', color: '#fde09d', size: 28 },
  { left: '60%', bottom: '30px', color: '#f9c2d5', size: 26 },
  { left: '72%', bottom: '14px', color: '#b8e8d8', size: 29 },
  { left: '84%', bottom: '26px', color: '#d7c8fb', size: 27 },
];

export function ClawMachinePage({ onCelebrate }: ClawMachinePageProps) {
  const prizes = BIRTHDAY_CONFIG.clawMachine.prizes;
  const [clawPos, setClawPos] = useState<ClawCoord>({ x: 0, y: 0 });
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [activePrize, setActivePrize] = useState<LovePrizeItem | null>(null);

  const remainingPrizes = prizes.filter((p) => !foundIds.includes(p.id));
  const allFound = foundIds.length === prizes.length;

  const moveClaw = useCallback(
    (dx: number, dy: number) => {
      if (isGrabbing) return;
      soundEngine.playJoystickTick();
      setClawPos((prev) => clampClawPosition({ x: prev.x + dx, y: prev.y + dy }));
    },
    [isGrabbing],
  );

  const handleGrab = useCallback(() => {
    if (isGrabbing) return;
    if (remainingPrizes.length === 0) {
      soundEngine.playAllPrizesFanfare();
      return;
    }

    setIsGrabbing(true);
    setActivePrize(null);
    soundEngine.playClawDrop();

    const availableTargets = remainingPrizes.map((prize) => {
      const idx = prizes.findIndex((p) => p.id === prize.id);
      return {
        ...prize,
        x: CAPSULE_SLOTS[idx]?.x ?? 0,
        y: CAPSULE_SLOTS[idx]?.y ?? 0,
      };
    });

    const caught = findNearestCapsule(clawPos.x, availableTargets) ?? availableTargets[0];

    window.setTimeout(() => {
      setClawPos((prev) => ({ ...prev, x: caught.x }));
    }, 220);

    window.setTimeout(() => {
      const nextFound = [...foundIds, caught.id];
      setFoundIds(nextFound);
      setActivePrize(caught);
      setIsGrabbing(false);

      if (nextFound.length === prizes.length) {
        soundEngine.playAllPrizesFanfare();
        onCelebrate?.();
      } else {
        soundEngine.playCapsuleReveal();
      }
    }, 950);
  }, [clawPos.x, foundIds, isGrabbing, onCelebrate, prizes, remainingPrizes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveClaw(-22, 0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveClaw(22, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveClaw(0, -18);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveClaw(0, 18);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          handleGrab();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleGrab, moveClaw]);

  const handleReset = () => {
    soundEngine.playClick();
    setFoundIds([]);
    setActivePrize(null);
    setClawPos({ x: 0, y: 0 });
  };

  return (
    <section
      data-testid="claw-machine-page"
      className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-3 pb-6"
    >
      {/* Header Pill Bar */}
      <div className="flex w-full max-w-md items-center justify-between rounded-2xl bg-white/95 px-4 py-3 shadow-[0_8px_24px_rgba(105,60,115,0.08)] border border-purple-100/70">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c8104f] text-white shadow-xs">
            <Gamepad2 className="h-4 w-4" />
          </div>
          <h2 className="font-serif text-lg font-bold text-[#261921]">
            {BIRTHDAY_CONFIG.clawMachine.headerTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset love prizes"
          title="Play again"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-[#7d3b54] transition hover:bg-rose-100 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Main Responsive Layout: 3D-Shaded Cabinet + Arcade Deck */}
      <div className="mt-4 flex w-full max-w-md flex-col items-center lg:max-w-4xl lg:flex-row lg:items-center lg:justify-center lg:gap-10">
        {/* Realistic 3D-Shaded Pastel Claw Machine Cabinet */}
        <div className="relative w-full max-w-[340px] rounded-t-[3.2rem] rounded-b-[2rem] bg-gradient-to-b from-[#cbb4f8] via-[#edd0e8] to-[#f8dbe8] p-3.5 shadow-[0_26px_55px_rgba(116,74,148,0.26),inset_0_3px_8px_rgba(255,255,255,0.85)] border-4 border-white/85">
          {/* Dome Marquee Sign */}
          <div className="relative mx-3 mt-1 flex items-center justify-center rounded-full bg-gradient-to-b from-[#b47fd4] to-[#9864be] py-2.5 px-5 shadow-[0_6px_14px_rgba(110,60,145,0.28),inset_0_2px_4px_rgba(255,255,255,0.4)]">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffe89e] shadow-[0_0_8px_#ffe89e] animate-marquee-even" />
              <span className="font-serif text-base font-bold tracking-wide text-white drop-shadow-xs">
                {BIRTHDAY_CONFIG.clawMachine.marqueeText}
              </span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffe89e] shadow-[0_0_8px_#ffe89e] animate-marquee-odd" />
            </div>
          </div>

          {/* 3D Glass Cabinet Interior */}
          <div className="relative mt-3 h-60 overflow-hidden rounded-2xl bg-gradient-to-b from-[#f8eefc] via-[#fdf4fa] to-[#f6dfef] border-[3px] border-white shadow-[inset_0_8px_22px_rgba(130,85,150,0.16)]">
            {/* Top interior track rail */}
            <div className="absolute inset-x-3 top-2 h-1.5 rounded-full bg-[#cdb7f2] shadow-xs" />

            {/* Diagonal Glass Specular Reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -top-6 h-72 w-28 rotate-[18deg] bg-gradient-to-r from-white/50 to-transparent"
            />

            {/* Claw Gantry & Metallic Prongs */}
            <div
              style={{ transform: `translateX(${clawPos.x}px)` }}
              className="absolute left-1/2 top-2 -ml-7 flex w-14 flex-col items-center transition-transform duration-200 ease-out z-20"
            >
              <div className="h-3 w-9 rounded-md bg-gradient-to-b from-[#d9ccf5] to-[#a993da] shadow-sm" />
              <div
                style={{
                  height: isGrabbing ? '128px' : `${34 + Math.max(0, clawPos.y * 0.45)}px`,
                }}
                className="w-1 bg-gradient-to-r from-[#b8a5e0] via-[#e2daf7] to-[#9882cb] transition-all duration-500 ease-in-out"
              />
              <svg viewBox="0 0 56 38" className="h-9 w-14 -mt-1 drop-shadow-sm" aria-hidden="true">
                <circle cx="28" cy="6" r="5.5" fill="#9a82d2" />
                <path
                  d={isGrabbing ? 'M23 9 C14 17 15 27 24 32' : 'M23 9 C9 15 8 25 18 32'}
                  fill="none"
                  stroke="#8267c4"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
                <path
                  d={isGrabbing ? 'M33 9 C42 17 41 27 32 32' : 'M33 9 C47 15 48 25 38 32'}
                  fill="none"
                  stroke="#8267c4"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
                <line x1="28" y1="10" x2="28" y2="28" stroke="#a691d8" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </div>

            {/* Revealed Love Note Pop-up Card (like video envelope reveal) */}
            {activePrize && (
              <div className="absolute inset-x-3 top-6 z-30 rounded-2xl bg-white/95 p-4 text-center shadow-[0_14px_30px_rgba(160,60,100,0.22)] border border-rose-100">
                <div className="mx-auto mb-2 flex h-9 w-12 items-center justify-center rounded-xl bg-gradient-to-b from-[#f9b5cd] to-[#f492b5] shadow-xs">
                  <Heart className="h-4 w-4 fill-white text-white" />
                </div>
                <p className="font-script text-xl leading-snug text-[#261921]">
                  {activePrize.reason}
                </p>
              </div>
            )}

            {/* Deep Background Capsule Mound */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20">
              {BACKGROUND_DECOR_BALLS.map((ball, i) => (
                <div
                  key={i}
                  style={{
                    left: ball.left,
                    bottom: ball.bottom,
                    width: ball.size,
                    height: ball.size,
                    background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${ball.color} 55%, rgba(0,0,0,0.12) 100%)`,
                  }}
                  className="absolute rounded-full opacity-75 shadow-sm"
                />
              ))}
            </div>

            {/* Foreground Collectible Prize Capsules */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex h-20 items-end justify-around px-3 pb-2.5">
              {prizes.map((prize, idx) => {
                const collected = foundIds.includes(prize.id);
                return (
                  <div
                    key={prize.id}
                    className={`relative flex h-11 w-11 items-center justify-center rounded-full shadow-[0_6px_12px_rgba(100,45,80,0.22)] transition-all duration-300 ${
                      collected ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
                    }`}
                    style={{
                      background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85) 0%, ${prize.capsuleColor} 48%, #ffffff 50%, #f3e9f2 100%)`,
                      transform: `translateY(${idx % 2 === 0 ? '-6px' : '0px'})`,
                    }}
                  />
                );
              })}
            </div>

            {/* Prize Chute Hole on Right */}
            <div className="absolute right-3 bottom-2 z-20 h-9 w-11 rounded-xl bg-gradient-to-b from-[#d8c4f4] to-[#b599e6] border-2 border-white shadow-inner" />
          </div>

          {/* Lower Console Base */}
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-gradient-to-b from-[#f8d2e2] to-[#f1bcd2] px-4 py-3 shadow-inner border border-white/60">
            <div className="flex h-10 w-16 items-center justify-center rounded-xl bg-[#48263b] shadow-inner">
              <span className="text-[10px] font-bold tracking-wider text-pink-100/85 uppercase">
                Prize
              </span>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-[#5e213e]">
                {foundIds.length} of {prizes.length} found
              </p>
              <p className="text-[11px] text-[#834865]">
                {allFound ? 'You found every reason!' : 'Move & press Grab'}
              </p>
            </div>
          </div>
        </div>

        {/* Arcade Joystick + Shiny Grab Button Deck */}
        <div className="mt-4 flex w-full max-w-[340px] flex-col gap-3 lg:mt-0">
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/95 p-4 shadow-[0_14px_34px_rgba(120,60,90,0.12)] border border-rose-100/80">
            {/* Circular Brushed Ring Joystick */}
            <div className="grid grid-cols-3 gap-1 rounded-full bg-gradient-to-b from-[#f5eef2] to-[#ece1e8] p-2 shadow-inner border border-white">
              <div />
              <button
                type="button"
                aria-label="Move claw up"
                onClick={() => moveClaw(0, -18)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#522d3e] shadow-xs hover:bg-rose-50 active:scale-95 cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Move claw left"
                onClick={() => moveClaw(-22, 0)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#522d3e] shadow-xs hover:bg-rose-50 active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <div className="flex h-8 w-8 items-center justify-center">
                <span
                  style={{
                    transform: `translate(${clawPos.x * 0.08}px, ${clawPos.y * 0.08}px)`,
                    background:
                      'radial-gradient(circle at 32% 28%, #ff9ec2 0%, #e02164 55%, #9a0b3e 100%)',
                  }}
                  className="h-6 w-6 rounded-full shadow-md transition-transform"
                />
              </div>
              <button
                type="button"
                aria-label="Move claw right"
                onClick={() => moveClaw(22, 0)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#522d3e] shadow-xs hover:bg-rose-50 active:scale-95 cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Move claw down"
                onClick={() => moveClaw(0, 18)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#522d3e] shadow-xs hover:bg-rose-50 active:scale-95 cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <div />
            </div>

            <div className="flex flex-1 flex-col items-center text-center">
              <p className="font-script text-lg leading-tight text-[#5c3e4b]">
                {allFound
                  ? 'You found every reason!'
                  : activePrize
                    ? `${foundIds.length} of ${prizes.length} found`
                    : 'Move the joystick then press Grab'}
              </p>
            </div>

            {/* 3D GRAB Push Button */}
            <button
              type="button"
              onClick={handleGrab}
              disabled={isGrabbing}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#e01e62] to-[#a60b40] text-xs font-extrabold tracking-wider text-white uppercase shadow-[0_8px_18px_rgba(200,16,79,0.38),inset_0_2px_4px_rgba(255,255,255,0.45)] ring-4 ring-rose-100 transition hover:brightness-105 active:translate-y-0.5 active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              {isGrabbing ? '...' : allFound ? 'Yay!' : 'Grab'}
            </button>
          </div>

          {/* Collected reasons summary */}
          {foundIds.length > 0 && (
            <div className="rounded-2xl bg-white/90 p-3.5 shadow-sm border border-rose-100/70">
              <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-[#8d6475] uppercase">
                Collected Reasons ({foundIds.length}/{prizes.length})
              </p>
              <ul className="space-y-1.5 text-sm text-[#3d2530]">
                {prizes
                  .filter((p) => foundIds.includes(p.id))
                  .map((p) => (
                    <li key={p.id} className="flex items-start gap-2">
                      <Heart className="mt-1 h-3.5 w-3.5 shrink-0 fill-[#c8104f] text-[#c8104f]" />
                      <span>{p.reason}</span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
