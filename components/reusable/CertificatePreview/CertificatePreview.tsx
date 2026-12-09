import { CSSProperties } from 'react';
import Image, { StaticImageData } from 'next/image';
import styles from './CertificatePreview.module.css';

interface CertificatePreviewProps {
  /** Rendered first page of the certificate. Without it, a designed "in progress" sheet is shown. */
  preview?: StaticImageData;
  title: string;
  organization: string;
  /** Label for the badge on the placeholder sheet (e.g. "In progress"). */
  statusLabel: string;
  sizes: string;
}

function Seal() {
  return (
    <svg className={styles.seal} viewBox='0 0 48 48' fill='none' stroke='currentColor' aria-hidden='true'>
      <circle cx='24' cy='20' r='14' strokeWidth='1.5' />
      <circle cx='24' cy='20' r='10' strokeWidth='1' strokeDasharray='2 2' />
      <path d='m24 13 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7Z' strokeWidth='1.2' strokeLinejoin='round' />
      <path d='M16 31 12 44l6-3 3 5 3-11M32 31l4 13-6-3-3 5-3-11' strokeWidth='1.2' strokeLinejoin='round' />
    </svg>
  );
}

/**
 * A certificate shown as a framed sheet of paper on a warm backdrop.
 * Fills its positioned parent; the sheet lifts when the preview is hovered.
 * Decorative: the surrounding card carries the certificate's name and link.
 */
export default function CertificatePreview({ preview, title, organization, statusLabel, sizes }: CertificatePreviewProps) {
  const ratio = preview ? preview.width / preview.height : 1.414;

  return (
    <div className={styles.stage} aria-hidden='true'>
      <div className={styles.pattern} />
      <div className={styles.sheet} style={{ '--ar': ratio.toFixed(4) } as CSSProperties}>
        <div className={styles.paper}>
          {preview ? (
            <Image src={preview} alt='' fill sizes={sizes} placeholder='blur' className='object-cover' />
          ) : (
            <div className={styles.placeholder}>
              <Seal />
              <span className={styles.org}>{organization}</span>
              <span className={`font-display ${styles.title}`}>{title}</span>
              <span className={styles.badge}>{statusLabel}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
