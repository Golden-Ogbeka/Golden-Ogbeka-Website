import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next/pages';
import { trackEvent } from '../../../utils/analytics';

interface ShareButtonsProps {
  url: string;
  title: string;
  /** `row` (default): labelled row at the end of the post. `rail`: icon-only column that sticks beside the text on large screens. */
  variant?: 'row' | 'rail';
}

const ICONS: Record<string, string> = {
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  whatsapp:
    'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z',
  facebook:
    'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
};

const buttonClass =
  'w-10 h-10 grid place-items-center rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-900 dark:hover:border-zinc-100 focus-visible:ring-2 focus-visible:ring-accent transition-colors';

function BrandIcon({ name }: { name: string }) {
  return (
    <svg className='w-4 h-4' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Share row at the end of a blog post: network links, copy link and (where supported) the device share sheet. */
function ShareButtons({ url, title, variant = 'row' }: ShareButtonsProps) {
  const { t } = useTranslation(['blog']);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    return () => clearTimeout(resetTimer.current);
  }, []);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const networks = [
    { id: 'linkedin', label: t('blog:share.linkedin'), href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
    { id: 'x', label: t('blog:share.x'), href: `https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}` },
    { id: 'whatsapp', label: t('blog:share.whatsapp'), href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
    { id: 'facebook', label: t('blog:share.facebook'), href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
  ];

  const copyLink = async () => {
    trackEvent('share', 'blog_share', 'copy');
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers: copy through a temporary text field.
      const field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      document.body.removeChild(field);
    }
    setCopied(true);
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2500);
  };

  const nativeShare = async () => {
    trackEvent('share', 'blog_share', 'native');
    try {
      await navigator.share({ title, url });
    } catch {
      /* dismissed */
    }
  };

  const copyIcon = (
    <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
      {copied ? (
        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='m5 12 5 5L20 7' />
      ) : (
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={1.75}
          d='M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1'
        />
      )}
    </svg>
  );

  if (variant === 'rail') {
    return (
      <nav aria-label={t('blog:share.title')} className='sticky top-28 flex flex-col items-center gap-2'>
        <span aria-hidden='true' className='mb-1 h-10 w-px bg-zinc-200 dark:bg-zinc-800' />
        <ul className='flex flex-col items-center gap-2'>
          {networks.map((network) => (
            <li key={network.id}>
              <a
                href={network.href}
                target='_blank'
                rel='noopener noreferrer'
                aria-label={network.label}
                title={network.label}
                onClick={() => trackEvent('share', 'blog_share_rail', network.id)}
                className={buttonClass}
              >
                <BrandIcon name={network.id} />
              </a>
            </li>
          ))}
          <li>
            <button type='button' onClick={copyLink} aria-label={t('blog:share.copy')} title={t('blog:share.copy')} className={buttonClass}>
              {copyIcon}
            </button>
          </li>
        </ul>
        <span className='sr-only' role='status' aria-live='polite'>
          {copied ? t('blog:share.copied') : ''}
        </span>
      </nav>
    );
  }

  return (
    <section
      aria-labelledby='share-heading'
      className='mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-x-5 gap-y-3'
    >
      <h2 id='share-heading' className='text-xs font-sans font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400'>
        {t('blog:share.title')}
      </h2>
      <ul className='flex flex-wrap items-center gap-2'>
        {canNativeShare && (
          <li>
            <button type='button' onClick={nativeShare} aria-label={t('blog:share.native')} title={t('blog:share.native')} className={buttonClass}>
              <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.75} d='M12 15V3m0 0L8 7m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7' />
              </svg>
            </button>
          </li>
        )}
        {networks.map((network) => (
          <li key={network.id}>
            <a
              href={network.href}
              target='_blank'
              rel='noopener noreferrer'
              aria-label={network.label}
              title={network.label}
              onClick={() => trackEvent('share', 'blog_share', network.id)}
              className={buttonClass}
            >
              <BrandIcon name={network.id} />
            </a>
          </li>
        ))}
        <li>
          <button type='button' onClick={copyLink} className={`${buttonClass} !w-auto px-4 gap-2 !flex items-center text-sm`}>
            {copyIcon}
            {t('blog:share.copy')}
          </button>
        </li>
      </ul>
      <span className='sr-only' role='status' aria-live='polite'>
        {copied ? t('blog:share.copied') : ''}
      </span>
      {copied && (
        <span aria-hidden='true' className='text-sm text-accent'>
          {t('blog:share.copied')}
        </span>
      )}
    </section>
  );
}

export default ShareButtons;
