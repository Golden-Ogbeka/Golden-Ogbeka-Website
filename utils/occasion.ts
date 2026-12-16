import { useSyncExternalStore } from 'react';

export type Occasion = 'birthday' | 'christmas';

const OCCASIONS: Occasion[] = ['birthday', 'christmas'];

const PREVIEW_KEY = 'festive-preview';
const SHOWER_EVENT = 'festive:shower';

const isOccasion = (value: string | null): value is Occasion => OCCASIONS.some((occasion) => occasion === value);

/** What is celebrated on a date, every year. Both ends of a range are included. */
export const occasionOn = (date: Date): Occasion | null => {
  // Month and day as one number, e.g. 18 December is 1218.
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  if (day === 1218) return 'birthday'; // Golden's birthday
  if (day >= 1219 || day <= 104) return 'christmas'; // 19 December to 4 January
  return null;
};

/**
 * `?celebrate=birthday` or `?celebrate=christmas` on any URL previews that day for the rest of
 * the browser session; `?celebrate=off` ends the preview.
 */
const getPreview = (): Occasion | null => {
  try {
    const param = new URLSearchParams(window.location.search).get('celebrate');
    if (param === 'off') sessionStorage.removeItem(PREVIEW_KEY);
    else if (isOccasion(param)) sessionStorage.setItem(PREVIEW_KEY, param);
    const stored = sessionStorage.getItem(PREVIEW_KEY);
    return isOccasion(stored) ? stored : null;
  } catch {
    return null;
  }
};

// By the visitor's own clock.
const getOccasion = (): Occasion | null => getPreview() ?? occasionOn(new Date());

const subscribe = () => () => {};

/**
 * The occasion being celebrated today, or null on an ordinary day. Always null in the static
 * HTML and during hydration, so cached pages never show yesterday's celebration.
 */
export const useOccasion = () => useSyncExternalStore<Occasion | null>(subscribe, getOccasion, () => null);

/** Asks the FestiveFall layer in _app for another burst of confetti or snow. */
export const startShower = () => window.dispatchEvent(new Event(SHOWER_EVENT));

export const onShower = (listener: () => void) => {
  window.addEventListener(SHOWER_EVENT, listener);
  return () => window.removeEventListener(SHOWER_EVENT, listener);
};
