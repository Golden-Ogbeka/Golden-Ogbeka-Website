import { useState } from 'react';
import { useTranslation } from 'next-i18next/pages';
import CareerMilestones from '../../../data/CareerMilestones';
import { trackEvent } from '../../../utils/analytics';
import { startShower, useOccasion } from '../../../utils/occasion';

const BAR_COUNT = 140;
const HIGHLIGHT_FROM = 126;
// Middle of the highlighted bars. Even, because odd bars are hidden on small screens.
const TREE_TOP = 132;

// Deterministic bar heights so server and client render the same waveform.
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const envelope = 0.3 + 0.7 * Math.pow(i / BAR_COUNT, 0.7);
  const wave = Math.abs(Math.sin(i * 0.55) * 0.6 + Math.sin(i * 0.17) * 0.4);
  return Math.max(6, Math.round(wave * envelope * 56));
});

const treeHeight = (i: number) => 56 - Math.abs(i - TREE_TOP) * 7;

/**
 * Decorative waveform of the career from 2019 to today, with milestone labels underneath.
 * On festive days the highlighted bars become birthday candles to blow out, or a tree to light.
 */
export default function CareerSignal() {
  const { t } = useTranslation(['home', 'common']);
  const occasion = useOccasion();
  const [acted, setActed] = useState(false);

  const isCandles = occasion === 'birthday';
  const isTree = occasion === 'christmas';

  const onFestiveAction = () => {
    if (!acted) startShower();
    setActed(!acted);
    trackEvent('click', occasion ?? '', acted ? 'Waveform reset' : 'Waveform action');
  };

  return (
    <section aria-label={t('home:signal.label')} className='reveal border-t border-zinc-200 dark:border-zinc-800 pt-7'>
      <div className='flex items-center gap-[3px] h-14' aria-hidden='true'>
        {BARS.map((h, i) => {
          const highlighted = i >= HIGHLIGHT_FROM;
          const festive = highlighted && occasion !== null;
          const delay = `${(i * 0.03).toFixed(2)}s`;
          const color = !highlighted ? 'bg-zinc-300 dark:bg-zinc-700' : isTree ? 'festive-bg-green' : 'bg-accent';
          return (
            <span
              key={i}
              className={`${festive ? 'relative' : 'signal-bar'} flex-1 rounded-sm ${color} ${
                highlighted && isTree ? 'self-end' : ''
              } ${i % 2 === 1 ? 'hidden sm:block' : ''}`}
              style={{ height: `${highlighted && isTree ? treeHeight(i) : h}px`, animationDelay: delay }}
            >
              {festive && isCandles && (
                <span
                  className={`festive-flame ${acted ? 'festive-flame-out' : ''}`}
                  style={{ animationDelay: acted ? `${((i - HIGHLIGHT_FROM) * 0.05).toFixed(2)}s` : `-${delay}` }}
                />
              )}
              {festive && isTree && i === TREE_TOP && (
                <svg viewBox='0 0 16 16' className='festive-fill-gold absolute bottom-full left-1/2 w-4 h-4 -ml-2'>
                  <path d='M8 0Q8 8 16 8Q8 8 8 16Q8 8 0 8Q8 8 8 0Z' strokeWidth={1.5} className='festive-stroke-gold' />
                </svg>
              )}
              {festive && isTree && acted && i % 2 === 0 && (
                <span
                  className='festive-tree-light'
                  style={{ top: `${20 + ((i * 37) % 60)}%`, animationDelay: `-${(i * 0.45).toFixed(2)}s` }}
                />
              )}
            </span>
          );
        })}
      </div>
      <ol className='mt-3 flex justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400'>
        {CareerMilestones.map((m, i) => (
          <li key={m.year} className={i % 2 === 1 ? 'hidden sm:block' : ''}>
            <span className='tabular-nums'>{m.year}</span> · {m.labelKey ? t(`home:signal.${m.labelKey}`, m.label) : m.label}
          </li>
        ))}
      </ol>
      {occasion && (
        <div className='mt-5 flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-sm'>
          <p role='status' className='font-display text-base text-zinc-600 dark:text-zinc-400'>
            {acted ? t(`common:${occasion}.done`) : ''}
          </p>
          <button
            type='button'
            onClick={onFestiveAction}
            className='px-4 py-2 rounded-full border border-accent/50 font-medium hover:border-accent hover:text-accent transition-colors'
          >
            {t(`common:${occasion}.${acted ? 'undo' : 'action'}`)}
          </button>
        </div>
      )}
    </section>
  );
}
