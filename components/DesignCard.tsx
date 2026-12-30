import type { CSSProperties } from 'react';
import { cardOf, isArt, pictureOf, sizesOf } from '@/lib/art';
import { occasions } from '@/occasions';

export const backdrop = (occasion: string, theme: string) => {
  const t = occasions[occasion].themes[theme];
  return { '--bg': t.bg, '--glow': t.glow, '--ink': t.ink } as CSSProperties;
};

// A 2D design is a whole card. A 3D one stands on its own background.
// first: it is at the top of the page, so it should not wait.
export function Picture({ occasion, design, alt = '', first }: { occasion: string; design: string; alt?: string; first?: boolean }) {
  const flat = isArt(design), src = flat ? cardOf(design) : pictureOf(design), [width, height] = flat ? [800, 500] : [640, 640];
  const picture = <img sizes={flat ? '(min-width:900px) 380px, (min-width:560px) 50vw, 100vw' : '240px'} srcSet={sizesOf(src, width)} src={src}
    alt={alt} width={width} height={height} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" />;
  if (flat) return <span className="picture whole">{picture}</span>;
  return <span className="picture" style={backdrop(occasion, occasions[occasion].designs[design].theme)}>{picture}<b>3D</b></span>;
}

// A design to pick. It opens the form with that design chosen.
export function DesignCard({ occasion, design }: { occasion: string; design: string }) {
  const d = occasions[occasion].designs[design];
  return (
    <a className="design" href={`/make/${occasion}/#${design}`}>
      <Picture occasion={occasion} design={design} alt={`${occasions[occasion].label} card`} />
      <span className="name">{d.label}</span>
    </a>
  );
}
