import Image from 'next/image';
import type { CSSProperties } from 'react';
import { isArt, pictureOf } from '@/lib/art';
import type { Theme } from '@/occasions/types';

// A design in a form's list: its picture and name. 2D pictures have no background of their own.
export function DesignLabel({ design, label, theme }: { design: string; label: string; theme?: Theme }) {
  return <>
    <Image className={isArt(design) ? 'drawn' : undefined} style={theme && { '--bg': theme.bg, '--glow': theme.glow } as CSSProperties}
      src={pictureOf(design, true)} alt="" width={200} height={160} />
    {label}
  </>;
}
