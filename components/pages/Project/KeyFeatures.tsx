import { useId, useState } from 'react';
import { useTranslation } from 'next-i18next/pages';

/** How many features show before the "Show all" toggle. */
const VISIBLE = 8;

/**
 * A project's key features as a compact two-column grid of tiles.
 * Long lists show the first few with a toggle; the rest stay in the DOM (hidden) for SEO.
 */
export default function KeyFeatures({ features }: { features: string[] }) {
  const { t } = useTranslation('common');
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const collapsible = features.length > VISIBLE;

  return (
    <section>
      <h2 className='text-3xl font-light mb-6'>{t('projectDetail.keyFeatures')}</h2>
      <ul id={listId} className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
        {features.map((feature, idx) => (
          <li
            key={idx}
            className={`flex items-start gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 px-3.5 py-3 ${
              collapsible && !expanded && idx >= VISIBLE ? 'hidden' : ''
            }`}
          >
            <span className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent' aria-hidden='true'>
              <svg className='h-3 w-3' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
              </svg>
            </span>
            <span className='text-sm leading-snug text-zinc-700 dark:text-zinc-300'>{feature}</span>
          </li>
        ))}
      </ul>

      {collapsible && (
        <button
          type='button'
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((v) => !v)}
          className='group mt-4 inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-accent rounded-sm'
        >
          <span className='link-underline'>
            {expanded ? t('projectDetail.showFewerFeatures') : t('projectDetail.showAllFeatures', { count: features.length })}
          </span>
          <svg
            className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
            aria-hidden='true'
          >
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='m6 9 6 6 6-6' />
          </svg>
        </button>
      )}
    </section>
  );
}
