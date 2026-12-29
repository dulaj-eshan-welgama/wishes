import Image from 'next/image';
import type { CSSProperties } from 'react';
import { pictureOf } from '@/lib/art';
import { occasions } from '@/occasions';

export const backdrop = (occasion: string, theme: string) => {
  const t = occasions[occasion].themes[theme];
  return { '--bg': t.bg, '--glow': t.glow, '--ink': t.ink } as CSSProperties;
};

// A design on its own background. It opens the form with that design chosen.
export function DesignCard({ occasion, design }: { occasion: string; design: string }) {
  const d = occasions[occasion].designs[design];
  return (
    <a className="design" href={`/make/${occasion}/#${design}`}>
      <span className="picture" style={backdrop(occasion, d.theme)}><Image src={pictureOf(design)} alt="" width={640} height={640} /></span>
      <span className="name">{d.label}</span>
    </a>
  );
}
