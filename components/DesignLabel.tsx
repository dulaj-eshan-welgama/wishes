import Image from 'next/image';
import type { CSSProperties } from 'react';
import { cardOf, isArt, pictureOf, sizesOf } from '@/lib/art';
import type { Theme } from '@/occasions/types';

// A design in a form's list: its picture and name. With a language, a 2D design is the finished card.
// Without one it is the cut-out picture, which has no background of its own.
export function DesignLabel({ design, label, theme, lang }: { design: string; label: string; theme?: Theme; lang?: string }) {
  if (lang && isArt(design)) return <><img className="whole" sizes="200px" srcSet={sizesOf(cardOf(design, lang), 800)} src={cardOf(design, lang)} alt="" width={200} height={125} loading="lazy" decoding="async" />{label}</>;
  return <>
    <Image className={isArt(design) ? 'drawn' : undefined} style={theme && { '--bg': theme.bg, '--glow': theme.glow } as CSSProperties}
      src={pictureOf(design, true)} alt="" width={200} height={160} />
    {label}
  </>;
}
