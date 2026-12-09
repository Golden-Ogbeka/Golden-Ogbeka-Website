import Image, { StaticImageData } from 'next/image';
import React from 'react';

interface FittedImageProps {
  src: StaticImageData | string;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Extra classes for the visible image, e.g. a hover scale. */
  className?: string;
  /**
   * Use for boxes whose shape varies (e.g. a card that grows with its text). A landscape image
   * (at least 3:2) then fills the box with `object-cover`, a slight edge crop instead of blurred
   * bars. Square and portrait images still get the uncropped treatment.
   */
  coverLandscape?: boolean;
}

/**
 * Fills a positioned box (parent needs `relative` + a size) without cropping the picture:
 * the whole image is shown with `object-contain` over a blurred, enlarged copy of itself,
 * so a square or 4:3 image in a 16:9 box gets soft matching edges instead of bars.
 * A 16:9 image in a 16:9 box looks exactly like `object-cover`. Both layers share one URL.
 */
export default function FittedImage({ src, alt, sizes, priority, className = '', coverLandscape }: FittedImageProps) {
  if (coverLandscape && typeof src !== 'string' && src.width / src.height >= 1.5) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
  }
  return (
    <>
      <Image src={src} alt='' aria-hidden='true' fill sizes={sizes} priority={priority} className='object-cover scale-125 blur-2xl opacity-60 saturate-150' />
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-contain ${className}`} />
    </>
  );
}
