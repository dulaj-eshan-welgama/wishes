import Image from 'next/image';
import type { CSSProperties } from 'react';
import { cardOf, isArt, pictureOf } from '@/lib/art';
import { occasions } from '@/occasions';

export const backdrop = (occasion: string, theme: string) => {
  const t = occasions[occasion].themes[theme];
  return { '--bg': t.bg, '--glow': t.glow, '--ink': t.ink } as CSSProperties;
};

// A 2D design is a whole card. A 3D one stands on its own background.
export function Picture({ occasion, design }: { occasion: string; design: string }) {
  if (isArt(design)) return <span className="picture whole"><Image src={cardOf(design)} alt="" width={800} height={500} /></span>;
  return <span className="picture" style={backdrop(occasion, occasions[occasion].designs[design].theme)}><Image src={pictureOf(design)} alt="" width={640} height={640} /><b>3D</b></span>;
}

// A design to pick. It opens the form with that design chosen.
export function DesignCard({ occasion, design }: { occasion: string; design: string }) {
  const d = occasions[occasion].designs[design];
  return (
    <a className="design" href={`/make/${occasion}/#${design}`}>
      <Picture occasion={occasion} design={design} />
      <span className="name">{d.label}</span>
    </a>
  );
}
