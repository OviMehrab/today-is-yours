export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isBirthdayToday: boolean;
}

export interface ElapsedBreakdown {
  totalDays: number;
  years: number;
  months: number;
  days: number;
}

export interface ClawCoord {
  x: number; // -100..100 percentage offset from center
  y: number; // -100..100 percentage offset from center
}

export interface CapsuleTarget {
  id: string;
  x: number;
  y: number;
}

/**
 * Computes the countdown to the upcoming birthday (month 1-12, day 1-31).
 * If `now` falls on the birthday itself (same month & day), returns zeroes with `isBirthdayToday: true`.
 */
export function getBirthdayCountdown(
  now: Date,
  birthMonth: number,
  birthDay: number,
): CountdownBreakdown {
  const year = now.getFullYear();
  const isSameDay =
    now.getMonth() + 1 === birthMonth && now.getDate() === birthDay;

  if (isSameDay) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isBirthdayToday: true,
    };
  }

  let target = new Date(year, birthMonth - 1, birthDay, 0, 0, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target = new Date(year + 1, birthMonth - 1, birthDay, 0, 0, 0, 0);
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isBirthdayToday: false,
  };
}

/**
 * Computes exact elapsed calendar years, months, days, and total days since `isoStartDate`.
 */
export function getElapsedDuration(isoStartDate: string, now: Date): ElapsedBreakdown {
  const [yStr, mStr, dStr] = isoStartDate.split('-');
  const startYear = Number(yStr);
  const startMonth = Number(mStr) - 1;
  const startDay = Number(dStr);

  const startMidnight = new Date(startYear, startMonth, startDay, 0, 0, 0, 0);
  const nowMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  );

  if (nowMidnight.getTime() <= startMidnight.getTime()) {
    return { totalDays: 0, years: 0, months: 0, days: 0 };
  }

  const totalDays = Math.round(
    (nowMidnight.getTime() - startMidnight.getTime()) / 86400000,
  );

  let years = nowMidnight.getFullYear() - startMidnight.getFullYear();
  let months = nowMidnight.getMonth() - startMidnight.getMonth();
  let days = nowMidnight.getDate() - startMidnight.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(
      nowMidnight.getFullYear(),
      nowMidnight.getMonth(),
      0,
    ).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { totalDays, years, months, days };
}

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function clampClawPosition(coord: ClawCoord): ClawCoord {
  return {
    x: Math.max(-78, Math.min(78, coord.x)),
    y: Math.max(-50, Math.min(50, coord.y)),
  };
}

/**
 * Selects the closest uncollected capsule to the claw X position so every grab is rewarding.
 */
export function findNearestCapsule<T extends CapsuleTarget>(
  clawX: number,
  available: T[],
): T | null {
  if (available.length === 0) return null;
  let best = available[0];
  let bestDist = Math.abs(available[0].x - clawX);
  for (let i = 1; i < available.length; i += 1) {
    const dist = Math.abs(available[i].x - clawX);
    if (dist < bestDist) {
      best = available[i];
      bestDist = dist;
    }
  }
  return best;
}

export function parseInitialPageFromSearch(search: string, maxPage: number): number {
  const params = new URLSearchParams(search);
  if (params.get('autostart') === '1') {
    return 1;
  }
  const pageRaw = params.get('page');
  if (!pageRaw) return 0;
  const parsed = Number(pageRaw);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > maxPage) {
    return 0;
  }
  return parsed;
}
