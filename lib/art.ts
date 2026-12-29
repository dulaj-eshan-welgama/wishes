import type { Theme } from '@/occasions/types';

type Art = { label: string; theme: string; letters?: string };

// The 2D designs. art/draw.mjs draws them into public/images/<design>.svg.
// Picking one also picks the colour it was drawn for, and on invitations the lettering. People can change both.
export const weddingArt: Record<string, Art> = {
  'flower-arch': { label: 'Flower arch', theme: 'cream', letters: 'script' },
  'orange-bouquet': { label: 'Orange bouquet', theme: 'ivory', letters: 'classic' },
  'just-married': { label: 'Just married', theme: 'plum', letters: 'script' },
  'kandyan-couple': { label: 'Kandyan couple', theme: 'sand', letters: 'classic' }
};
// Every 2D design of every occasion. A design that is not here is a 3D one from scenes/.
export const art: Record<string, Art> = { ...weddingArt };
export const isArt = (design: string) => Object.hasOwn(art, design);

export const artThemes: Record<string, Theme> = {
  cream: { label: 'Cream', bg: '#f8ecdd', glow: '#fff7ec', ink: '#1f5552', button: '#b0452a', buttonInk: '#fff8ef', petal: '#fffdf8', core: '#f0a63a', blush: '#f0a07a', shade: '#c98d74', inner: '#7a3a26' },
  plum: { label: 'Plum', bg: '#54203a', glow: '#6e3150', ink: '#fbe9d2', button: '#f3d9b0', buttonInk: '#4a1a32', petal: '#fff6ea', core: '#f6b52c', blush: '#f0798b', shade: '#a8587a', inner: '#34101f' },
  sand: { label: 'Sand', bg: '#e6cfa6', glow: '#f3e3c3', ink: '#4f2413', button: '#7d1626', buttonInk: '#fff3dc', petal: '#fffaf0', core: '#e59a1f', blush: '#e8a58c', shade: '#b98a62', inner: '#6b3a1c' }
};

// The picture of any design, 2D or 3D.
export const pictureOf = (design: string, small = false) => `/images/${design}${isArt(design) ? '.svg' : small ? '-small.webp' : '.webp'}`;
