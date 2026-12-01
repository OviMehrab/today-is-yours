import { Heart } from 'lucide-react';
import type { PhotoSlotData } from '../data/birthdayConfig';

interface PhotoSlotProps {
  photo: PhotoSlotData;
  className?: string;
  aspectClass?: string;
  compact?: boolean;
}

/**
 * Renders either the user's real photo (when `imageSrc` is supplied) or a
 * refined illustrated keepsake placeholder so zero frames ever look broken.
 */
export function PhotoSlot({
  photo,
  className = '',
  aspectClass = 'aspect-square',
  compact = false,
}: PhotoSlotProps) {
  if (photo.imageSrc) {
    return (
      <div className={`overflow-hidden rounded-[4px] bg-rose-50 ${aspectClass} ${className}`}>
        <img
          src={photo.imageSrc}
          alt={photo.caption || photo.label}
          referrerPolicy="no-referrer"
          style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: photo.accentTint }}
      className={`relative flex flex-col items-center justify-center overflow-hidden text-center ${
        compact ? 'p-1.5' : 'p-3'
      } ${aspectClass} ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 25% 20%, rgba(255,255,255,0.85), transparent 55%), radial-gradient(circle at 80% 85%, rgba(200,16,79,0.12), transparent 55%)',
        }}
      />
      <div className={`relative z-10 flex flex-col items-center ${compact ? 'gap-0.5' : 'gap-1.5'}`}>
        <div
          className={`flex items-center justify-center rounded-full bg-white/85 text-[#c8104f] shadow-xs ${
            compact ? 'h-5 w-5' : 'h-9 w-9'
          }`}
        >
          <Heart className={`${compact ? 'h-2.5 w-2.5' : 'h-4 w-4'} fill-current`} />
        </div>
        <span
          className={`font-serif font-semibold text-[#3f202c] leading-tight ${
            compact ? 'text-[9px]' : 'text-xs'
          }`}
        >
          {photo.label}
        </span>
        {!compact && (
          <span className="font-script text-sm text-[#7f5363] leading-none">
            {photo.caption}
          </span>
        )}
      </div>
    </div>
  );
}
