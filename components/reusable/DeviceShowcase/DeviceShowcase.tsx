import { CSSProperties } from 'react';
import Image, { StaticImageData } from 'next/image';
import { ProjectType } from '../../../data/Projects';
import styles from './DeviceShowcase.module.css';

type Shot = StaticImageData | string;

/** The parts of a project the showcase needs (works for both full and featured project entries). */
export type ShowcaseProject = Pick<ProjectType, 'image' | 'platform'> & { screenshots?: StaticImageData[] };

function isPortrait(shot: Shot) {
  return typeof shot !== 'string' && shot.height > shot.width;
}

function isLandscape(shot: Shot) {
  return typeof shot === 'string' || shot.width / shot.height >= 1.3;
}

/**
 * Screens to show, in the shape that fits the device: portrait app screens for mobile
 * projects (skipping landscape banners), landscape screens for web projects
 * (skipping tall full-page captures).
 */
export function projectScreens(project: ShowcaseProject): Shot[] {
  const shots: Shot[] = project.screenshots && project.screenshots.length > 0 ? project.screenshots : [project.image];
  const fitting = shots.filter(project.platform === 'mobile' ? isPortrait : isLandscape);
  return fitting.length > 0 ? fitting : shots;
}

/**
 * Screen aspect ratio (width / height) matched to the screenshot so it fills the
 * device without cropping, clamped to shapes that still look like a real device.
 */
function screenRatio(shot: Shot, min: number, max: number, fallback: number) {
  if (typeof shot === 'string' || !shot.width || !shot.height) return fallback;
  return Math.min(max, Math.max(min, shot.width / shot.height));
}

const ratioStyle = (ratio: number) => ({ '--ar': ratio.toFixed(4) }) as CSSProperties;

interface DeviceShowcaseProps {
  project: ShowcaseProject;
  alt: string;
  /** `sizes` for the main screen image, as the device takes up part of the card. */
  sizes: string;
  priority?: boolean;
}

function Phone({ src, alt, sizes, priority, className }: { src: Shot; alt: string; sizes: string; priority?: boolean; className: string }) {
  return (
    <div
      className={`${styles.phone} ${className}`}
      style={ratioStyle(screenRatio(src, 0.42, 0.56, 0.45))}
      aria-hidden={alt === '' ? true : undefined}
    >
      <span className={styles.island} aria-hidden='true' />
      <div className={styles.phoneScreen}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className='object-cover object-top' />
      </div>
    </div>
  );
}

/**
 * Frames a project's thumbnail in a device on a designed backdrop:
 * a desktop monitor for web projects, a fan of phones for mobile apps.
 * Fills its positioned parent; hover effects key off the parent `group`.
 */
export default function DeviceShowcase({ project, alt, sizes, priority }: DeviceShowcaseProps) {
  const screens = projectScreens(project);
  const isMobile = project.platform === 'mobile';

  return (
    <div className={styles.stage}>
      <div className={styles.grid} aria-hidden='true' />
      <div className={styles.rings} aria-hidden='true' />
      <div className={styles.glow} aria-hidden='true' />
      <div className={styles.floor} aria-hidden='true' />

      {isMobile ? (
        <div className={`${styles.phones} ${styles.lift}`}>
          {screens[1] && <Phone src={screens[1]} alt='' sizes='20vw' className={`${styles.side} ${styles.left}`} />}
          {screens[2] && <Phone src={screens[2]} alt='' sizes='20vw' className={`${styles.side} ${styles.right}`} />}
          <Phone src={screens[0]} alt={alt} sizes={sizes} priority={priority} className={styles.main} />
        </div>
      ) : (
        <div className={`${styles.monitor} ${styles.lift}`} style={ratioStyle(screenRatio(screens[0], 4 / 3, 2.3, 16 / 10))}>
          <div className={styles.bezel}>
            <div className={styles.screen}>
              <Image src={screens[0]} alt={alt} fill sizes={sizes} priority={priority} className='object-cover object-top' />
            </div>
          </div>
          <div className={styles.chin} aria-hidden='true' />
          <div className={styles.neck} aria-hidden='true' />
          <div className={styles.base} aria-hidden='true' />
        </div>
      )}
    </div>
  );
}
