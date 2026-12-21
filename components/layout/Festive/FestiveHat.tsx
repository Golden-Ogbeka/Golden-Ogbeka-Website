import { useOccasion } from '../../../utils/occasion';

/**
 * Party hat or Santa hat for the 32px navbar avatar. The parent must be `relative`.
 * Sized to the head in the photo: the brim must end at the hairline (about 4px down).
 */
export default function FestiveHat() {
  const occasion = useOccasion();
  if (!occasion) return null;

  return occasion === 'birthday' ? (
    <svg
      viewBox='0 0 24 28'
      aria-hidden='true'
      className='festive-hat absolute -top-[14px] left-[6px] w-[15px] h-[17.5px] pointer-events-none'
    >
      <path d='M12 5 21 25Q12 28 3 25Z' className='fill-accent' />
      <path d='M8 13 15 12M6 19 18 17M4 24 20 22' fill='none' strokeWidth={1.5} className='stroke-white dark:stroke-darkBg' />
      <circle cx='12' cy='4' r='3' className='fill-zinc-800 dark:fill-zinc-100' />
    </svg>
  ) : (
    <svg
      viewBox='0 0 36 28'
      aria-hidden='true'
      className='festive-hat absolute -top-[14px] left-[3px] w-[24px] h-[18.7px] pointer-events-none'
    >
      <path d='M5 21C7 10 14 3 22 5 28 6 31 11 32 17 28 14 26 13 25 14L27 21Z' className='festive-fill-red' />
      <rect x='2' y='19' width='28' height='7' rx='3.5' className='fill-white stroke-zinc-300 dark:stroke-zinc-500' />
      <circle cx='32' cy='18' r='3.5' className='fill-white stroke-zinc-300 dark:stroke-zinc-500' />
    </svg>
  );
}
