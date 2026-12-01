interface FoilBalloonsProps {
  leftText?: string;
  rightText?: string;
  size?: 'cover' | 'finale';
}

function BalloonPair({
  text,
  idPrefix,
  className,
}: {
  text: string;
  idPrefix: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 185 125" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}-foil`} x1="12%" y1="5%" x2="88%" y2="95%">
          <stop offset="0%" stopColor="#ffeaf1" />
          <stop offset="28%" stopColor="#fab8ce" />
          <stop offset="65%" stopColor="#e87ea3" />
          <stop offset="90%" stopColor="#f8b7ce" />
          <stop offset="100%" stopColor="#ffdbe8" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-rim`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#e06792" stopOpacity="0.55" />
        </linearGradient>
        <filter id={`${idPrefix}-shadow`} x="-20%" y="-20%" width="145%" height="150%">
          <feDropShadow dx="0" dy="9" stdDeviation="6" floodColor="#b9607f" floodOpacity="0.26" />
        </filter>
      </defs>
      <text
        x="92"
        y="97"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="700"
        fontSize="94"
        letterSpacing="-4"
        fill={`url(#${idPrefix}-foil)`}
        stroke={`url(#${idPrefix}-rim)`}
        strokeWidth="3.5"
        filter={`url(#${idPrefix}-shadow)`}
      >
        {text}
      </text>
    </svg>
  );
}

export function FoilBalloons({
  leftText = '20',
  rightText = '26',
  size = 'cover',
}: FoilBalloonsProps) {
  if (size === 'finale') {
    return (
      <div className="flex items-center justify-center gap-0.5 select-none">
        <BalloonPair
          text={leftText}
          idPrefix="finale-left"
          className="h-24 w-32 sm:h-28 sm:w-36 animate-float-slow"
        />
        <BalloonPair
          text={rightText}
          idPrefix="finale-right"
          className="h-24 w-32 sm:h-28 sm:w-36 animate-float-delayed -ml-3"
        />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 top-8 flex items-center justify-between px-2 sm:px-4 select-none">
      <BalloonPair
        text={leftText}
        idPrefix="cover-left"
        className="h-24 w-32 sm:h-28 sm:w-36 -rotate-6 animate-float-slow opacity-95"
      />
      <BalloonPair
        text={rightText}
        idPrefix="cover-right"
        className="h-24 w-32 sm:h-28 sm:w-36 rotate-6 animate-float-delayed opacity-95"
      />
    </div>
  );
}
