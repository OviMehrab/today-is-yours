import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, Pause, Play } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { PhotoSlot } from '../PhotoSlot';

export function PlacesMapPage() {
  const pins = BIRTHDAY_CONFIG.places.pins;
  const [expanded, setExpanded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isTouring, setIsTouring] = useState(false);

  const activePin = pins[selectedIndex];

  useEffect(() => {
    if (!isTouring) return;
    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => {
        const next = (prev + 1) % pins.length;
        soundEngine.playMapPin();
        return next;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isTouring, pins.length]);

  const toggleExpanded = (next: boolean) => {
    soundEngine.playSheetSlide();
    setExpanded(next);
    if (!next) setIsTouring(false);
  };

  const selectPin = (idx: number) => {
    soundEngine.playMapPin();
    setSelectedIndex(idx);
  };

  return (
    <section
      data-testid="places-map-page"
      className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-3 pb-6"
    >
      {/* Top 3D Folded Map Graphic (smoothly collapses when sheet expands) */}
      <div
        className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          expanded ? 'max-h-0 opacity-0 -translate-y-3' : 'max-h-36 opacity-100 mb-3'
        }`}
      >
        <svg viewBox="0 0 260 120" className="h-28 w-64 drop-shadow-[0_14px_24px_rgba(140,80,100,0.16)]" aria-hidden="true">
          <polygon points="15,28 85,12 85,95 15,110" fill="#fbf5eb" stroke="#e9dfd0" />
          <polygon points="85,12 170,30 170,112 85,95" fill="#eaf5ec" stroke="#d5e8da" />
          <polygon points="170,30 245,14 245,96 170,112" fill="#fcf2f5" stroke="#edd8df" />
          <path
            d="M52 72 Q115 44 178 58"
            fill="none"
            stroke="#c8104f"
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
          <circle cx="52" cy="72" r="6" fill="#f48fb1" stroke="#fff" strokeWidth="2" />
          <path
            d="M178 24 C168 24 161 31 161 40 C161 52 178 65 178 65 C178 65 195 52 195 40 C195 31 188 24 178 24 Z"
            fill="#d81b5b"
          />
          <circle cx="178" cy="40" r="5" fill="#fff" />
        </svg>
      </div>

      {/* Smooth Expanding Map Card */}
      <div
        className={`relative w-full overflow-hidden rounded-3xl bg-[#faf3ee] shadow-[0_24px_54px_rgba(120,65,80,0.16)] border border-rose-100 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          expanded ? 'max-w-2xl' : 'max-w-md'
        }`}
      >
        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-3 bg-white/95 px-5 py-4 border-b border-rose-100/80">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#a06376] uppercase">
              {expanded ? BIRTHDAY_CONFIG.places.coupleLabel : BIRTHDAY_CONFIG.places.kicker}
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#261921]">
              {BIRTHDAY_CONFIG.places.title}
            </h2>
            {!expanded && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#7b5865]">
                <MapPin className="h-3.5 w-3.5 text-[#c8104f]" />
                <span>{pins.length} places on the map</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleExpanded(!expanded)}
            aria-label={expanded ? 'Collapse map view' : 'Expand map view'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-[#5c3645] transition hover:bg-rose-100 cursor-pointer"
          >
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>

        {/* Push Up Bar */}
        {!expanded && (
          <button
            type="button"
            onClick={() => toggleExpanded(true)}
            className="flex w-full items-center justify-center gap-1.5 bg-white/85 py-2 text-[11px] font-semibold tracking-[0.14em] text-[#7a5866] uppercase hover:bg-white cursor-pointer"
          >
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Push up to open the map</span>
          </button>
        )}

        {/* Stylized Pastel Interactive Map */}
        <div
          className={`relative w-full overflow-hidden bg-[#faf3ed] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded ? 'h-[380px] sm:h-[420px]' : 'h-48'
          }`}
        >
          {/* Smooth Cartographic Backdrop */}
          <svg
            viewBox="0 0 560 360"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            aria-hidden="true"
          >
            <rect width="560" height="360" fill="#fcf7f2" />
            {/* Soft blush-beige river bend */}
            <path
              d="M0 245 Q150 190 280 235 T560 215 L560 360 L0 360 Z"
              fill="#f4e6e4"
            />
            {/* Soft botanical park patches */}
            <ellipse cx="145" cy="110" rx="76" ry="42" fill="#eef5ea" />
            <ellipse cx="410" cy="95" rx="90" ry="48" fill="#eef5ea" />
            <ellipse cx="320" cy="275" rx="68" ry="30" fill="#eef5ea" />
            {/* Arterial streets */}
            <path
              d="M60 0 L105 360 M210 0 L185 360 M335 0 L360 360 M475 0 L445 360 M0 78 L560 105 M0 165 L560 148 M0 280 L560 295"
              stroke="#efe3da"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M125 0 L150 360 M275 0 L265 360 M0 120 L560 125"
              stroke="#f3eae2"
              strokeWidth="1.5"
              fill="none"
            />
            {/* Dashed Memory Route */}
            <path
              d={`M${pins[0].mapX * 5.6} ${pins[0].mapY * 3.6} Q250 125 ${pins[1].mapX * 5.6} ${pins[1].mapY * 3.6}`}
              fill="none"
              stroke="#c8104f"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              opacity="0.7"
            />
          </svg>

          {/* Interactive Numbered Map Pins */}
          {pins.map((pin, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => selectPin(idx)}
                style={{ left: `${pin.mapX}%`, top: `${pin.mapY}%` }}
                aria-label={`Select place ${pin.numberLabel}: ${pin.title}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-[0_8px_18px_rgba(140,40,75,0.22)] transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'z-20 scale-110 bg-[#c8104f] text-white ring-4 ring-rose-200/80'
                    : 'z-10 bg-white text-[#52303e] hover:scale-105'
                }`}
              >
                <span>{pin.numberLabel}</span>
              </button>
            );
          })}

          {/* Floating Polaroid Detail Card */}
          {expanded && (
            <div className="absolute right-4 top-4 z-30 w-56 rounded-2xl bg-white/95 p-3 shadow-[0_18px_38px_rgba(85,40,60,0.2)] border border-rose-100 transition-all duration-300">
              <div className="overflow-hidden rounded-xl">
                <PhotoSlot
                  photo={{
                    id: activePin.id,
                    label: activePin.numberLabel,
                    caption: activePin.title,
                    imageSrc: activePin.imageSrc,
                    accentTint: '#fce3ec',
                  }}
                  aspectClass="aspect-[16/10]"
                />
              </div>
              <p className="mt-2 text-[10px] font-semibold tracking-wider text-[#c8104f] uppercase">
                {activePin.dateLabel}
              </p>
              <h3 className="font-serif text-sm font-bold text-[#261921]">
                {activePin.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#694d58] leading-snug">
                {activePin.story}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Map Controls */}
        {expanded && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-3 border-t border-rose-100">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsTouring((t) => !t);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-xs font-semibold text-[#c8104f] hover:bg-rose-100 cursor-pointer"
            >
              {isTouring ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause tour</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Start tour</span>
                </>
              )}
            </button>

            <label className="sr-only" htmlFor="place-select">
              Choose a saved place
            </label>
            <select
              id="place-select"
              value={selectedIndex}
              onChange={(e) => selectPin(Number(e.target.value))}
              className="min-h-[40px] rounded-full border border-rose-100 bg-rose-50/50 px-4 py-2 text-xs font-semibold text-[#3c2430] focus-visible:outline-2 focus-visible:outline-[#c8104f] cursor-pointer"
            >
              {pins.map((p, i) => (
                <option key={p.id} value={i}>
                  {p.numberLabel} · {p.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </section>
  );
}
