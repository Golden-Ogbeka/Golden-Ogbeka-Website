import dynamic from 'next/dynamic';
import { useTranslation } from 'next-i18next/pages';
import HighlightedText from '../../reusable/HighlightedText/HighlightedText';
import { trackEvent } from '../../../utils/analytics';
import { startShower, useOccasion } from '../../../utils/occasion';
import { CONTACT_EMAIL } from '../../../utils/site';

// Only downloaded on festive days; the placeholder keeps its height free meanwhile.
const Garland = dynamic(() => import('./Garland'), { ssr: false, loading: () => <div className='h-14' /> });

/** Ribbon and garland under the navbar on every page. Renders nothing on ordinary days. */
export default function FestiveBanner() {
  const { t } = useTranslation(['common']);
  const occasion = useOccasion();
  if (!occasion) return null;

  const actionClass =
    'font-medium underline decoration-accent underline-offset-4 hover:text-accent transition-colors rounded-sm';

  return (
    <section aria-label={t(`common:${occasion}.message`)}>
      <div className='bg-accent/10 border-b border-accent/30'>
        <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm'>
          <p className='w-full sm:w-auto text-center font-display text-lg leading-tight'>
            <HighlightedText text={t(`common:${occasion}.message`)} highlight={t(`common:${occasion}.highlight`)} />
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t(`common:${occasion}.wishSubject`))}`}
            className={actionClass}
            onClick={() => trackEvent('click', occasion, 'Send a wish (banner)')}
          >
            {t(`common:${occasion}.sendWish`)}
          </a>
          <button
            type='button'
            className={`${actionClass} motion-reduce:hidden`}
            onClick={() => {
              startShower();
              trackEvent('click', occasion, 'Shower');
            }}
          >
            {t(`common:${occasion}.shower`)}
          </button>
        </div>
      </div>
      <Garland occasion={occasion} />
    </section>
  );
}
