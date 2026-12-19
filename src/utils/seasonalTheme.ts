export type SeasonalThemeId = 'winter' | 'new_year' | 'none';

export interface SeasonalThemeConfig {
  id: SeasonalThemeId;
  label: string;
  shortLabel: string;
  windowLabel: string;
}

export const SEASONAL_STORAGE_KEY = 'jonnycoke_seasonal_enabled';

const SEASON_CONFIGS: Record<SeasonalThemeId, SeasonalThemeConfig> = {
  winter: {
    id: 'winter',
    label: 'Winter Edition',
    shortLabel: 'Winter Snow',
    windowLabel: '1–30 Dec',
  },
  new_year: {
    id: 'new_year',
    label: 'New Year Edition',
    shortLabel: 'New Year',
    windowLabel: '31 Dec – 7 Jan',
  },
  none: {
    id: 'none',
    label: 'Standard Edition',
    shortLabel: 'Off-Season',
    windowLabel: '',
  },
};

/**
 * Determines the active seasonal theme based on local calendar date.
 * Optional query param (?season=winter|new_year|off) allows previewing any state.
 */
export function resolveActiveSeason(date: Date = new Date()): SeasonalThemeConfig {
  if (typeof window !== 'undefined') {
    try {
      const param = new URLSearchParams(window.location.search).get('season')?.toLowerCase();
      if (param === 'winter' || param === 'christmas') return SEASON_CONFIGS.winter;
      if (param === 'new_year' || param === 'newyear' || param === 'nye') return SEASON_CONFIGS.new_year;
      if (param === 'off' || param === 'none') return SEASON_CONFIGS.none;
    } catch {
      // Ignore URL parsing errors in constrained environments.
    }
  }

  const month = date.getMonth() + 1; // 1–12
  const day = date.getDate(); // 1–31

  // Winter Holidays: Dec 1 – Dec 30
  if (month === 12 && day >= 1 && day <= 30) {
    return SEASON_CONFIGS.winter;
  }

  // New Year: Dec 31 – Jan 7
  if ((month === 12 && day === 31) || (month === 1 && day >= 1 && day <= 7)) {
    return SEASON_CONFIGS.new_year;
  }

  return SEASON_CONFIGS.none;
}

export function readSeasonalPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(SEASONAL_STORAGE_KEY);
    if (stored === 'false') return false;
    if (stored === 'true') return true;
  } catch {
    // Ignore storage access errors.
  }
  return true;
}

export function writeSeasonalPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEASONAL_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage access errors.
  }
}

export function prefersSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
