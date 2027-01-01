import { valentineArt } from '@/lib/art';
import type { Occasion } from './types';
import { valentineWords } from './valentine-words';

// Everything that belongs to the Valentine occasion: words, colours and designs.
export const valentine: Occasion = {
  label: 'Valentine', title: 'Valentine wishes', thing: 'Valentine', cover: 'love-letter',
  line: 'For the person you love, or the one you have been meaning to tell.',
  // 3D designs are listed in scenes/index.ts, 2D ones in lib/art.ts. The first is used when a link names none.
  // theme is the colour picked with it; caption puts the greeting in the middle of the design.
  designs: {
    'flower-heart': { label: 'Flowers', theme: 'crimson' },
    balloons: { label: 'Balloons', theme: 'crimson' },
    'heart-ring': { label: 'Heart ring', theme: 'rose', caption: true },
    'gift-box': { label: 'Gift box', theme: 'rose' },
    couple: { label: 'Couple', theme: 'coral' },
    'popup-card': { label: 'Pop-up card', theme: 'rose' },
    ...valentineArt
  },
  sample: {
    to: 'Nethmi', from: 'Kasun', lang: 'en', theme: 'rose', design: 'two-hearts', motion: 'front',
    message: 'You make ordinary days feel like a holiday. Happy Valentine’s Day. Save me the seat beside you.'
  },
  words: valentineWords,     // every language, in valentine-words.ts
  // Page colours are CSS. Petal colours are for the flower heart.
  themes: {
    crimson: {
      label: 'Crimson', bg: '#b5122f', glow: '#d3283f', ink: '#fff1ec', button: '#d99b26', buttonInk: '#4a0716',
      petal: '#fffaf2', core: '#ffb914', blush: '#ff9fae', shade: '#c9546a', inner: '#6d0a20'
    },
    rose: {
      label: 'Pink', bg: '#f8b9b8', glow: '#ffd2cd', ink: '#560a1f', button: '#b5122f', buttonInk: '#fff1ec',
      petal: '#d9163c', core: '#ffae2b', blush: '#ff5f74', shade: '#7c0b2c', inner: '#7c0b2c'
    },
    coral: {
      label: 'Coral', bg: '#e8586b', glow: '#ff8f7f', ink: '#48081c', button: '#7d0f35', buttonInk: '#fff1ec',
      petal: '#fff3ee', core: '#ffb914', blush: '#ff8b92', shade: '#b5405c', inner: '#8a1237'
    },
    dusk: {
      label: 'Plum', bg: '#3b0b30', glow: '#5c1747', ink: '#ffe6e2', button: '#ff8d8a', buttonInk: '#3b0b30',
      petal: '#ffb3bd', core: '#ffc23d', blush: '#f0457a', shade: '#7a1c58', inner: '#240519'
    },
    teal: {
      label: 'Deep teal', bg: '#123f42', glow: '#1d5b5d', ink: '#ffe9d6', button: '#f2737c', buttonInk: '#2b0a14',
      petal: '#fff0e2', core: '#ffbf4d', blush: '#f9b3a5', shade: '#2f6350', inner: '#082527'
    },
    sky: {
      label: 'Sky blue', bg: '#a9dce8', glow: '#cdeef4', ink: '#4a0a20', button: '#b5122f', buttonInk: '#ffffff',
      petal: '#ffffff', core: '#ffb13d', blush: '#ff9db0', shade: '#6fa9b8', inner: '#7c0b2c'
    },
    honey: {
      label: 'Honey', bg: '#ffcf70', glow: '#ffe2a1', ink: '#5c0f1e', button: '#a8152f', buttonInk: '#fff6e4',
      petal: '#fffaf0', core: '#e8871e', blush: '#ff8f7c', shade: '#d98a4c', inner: '#7a1f2c'
    },
    navy: {
      label: 'Navy', bg: '#16305c', glow: '#254680', ink: '#ffe3e3', button: '#f9a3ad', buttonInk: '#16305c',
      petal: '#fff1ea', core: '#ffcf80', blush: '#f78da0', shade: '#0f2347', inner: '#0a1a38'
    }
  }
};
