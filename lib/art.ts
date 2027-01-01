import type { Theme } from '@/occasions/types';

type Art = { label: string; theme: string; letters?: string; starter?: string; photo?: boolean; retired?: boolean };

// The 2D designs of the wishes. art/cards.py draws them into public/art/<design>-<language>.svg, greeting included.
// art/valentine_cards.py draws the Valentine ones, except the last four.
export const valentineArt: Record<string, Art> = {
  'two-hearts': { label: 'Two hearts', theme: 'rose' },
  'paper-hearts': { label: 'Paper hearts', theme: 'crimson' },
  'sweet-kiss': { label: 'Moonlight kiss', theme: 'dusk' },
  'heart-jar': { label: 'Jar of hearts', theme: 'honey' },
  'rose-envelope': { label: 'Rose envelope', theme: 'crimson' },
  'warm-hug': { label: 'Warm hug', theme: 'rose' },
  'flower-wreath': { label: 'Flower wreath', theme: 'teal' },
  'sweet-machine': { label: 'Sweet machine', theme: 'sky' },
  'flying-hearts': { label: 'Flying hearts', theme: 'coral' },
  'pink-drinks': { label: 'Two drinks', theme: 'crimson' },
  'golden-heart': { label: 'Golden heart', theme: 'dusk' },
  'heart-bouquet': { label: 'Roses for you', theme: 'honey' },
  'cherry-heart': { label: 'Cherry heart', theme: 'navy' },
  'hearts-on-a-line': { label: 'Hearts on a line', theme: 'rose' },
  'happy-hearts': { label: 'Happy hearts', theme: 'sky' },
  'love-letter': { label: 'Love letter', theme: 'rose' },
  'elephant-pair': { label: 'Elephant pair', theme: 'rose' },
  'tea-for-two': { label: 'Tea for two', theme: 'coral' },
  'love-words': { label: 'Big words', theme: 'crimson' }
};
export const birthdayArt: Record<string, Art> = {
  'party-cat': { label: 'Party cat', theme: 'mint' },
  'king-coconut': { label: 'King coconut', theme: 'sunny' },
  cupcakes: { label: 'Cupcakes', theme: 'coral' },
  'birthday-words': { label: 'Big words', theme: 'sky' }
};
export const graduationArt: Record<string, Art> = {
  'proud-graduate': { label: 'Proud graduate', theme: 'blue' },
  'book-stack': { label: 'Book stack', theme: 'cream' },
  'proud-pencil': { label: 'Proud pencil', theme: 'green' },
  'graduation-words': { label: 'Big words', theme: 'burgundy' }
};
// The animated New Year pages. art/new_year.py draws them. Their picture holds only the year, so one serves every language.
export const newYearArt: Record<string, Art> = {
  'starry-night': { label: 'Starry night', theme: 'starry', starter: 'Short wish' },
  'lotus-tower': { label: 'Lotus Tower', theme: 'lotus', starter: 'Bright lights', photo: true },     // photo: its picture is a .webp taken from the page itself
  'rose-balloons': { label: 'Balloons', theme: 'rose', starter: 'Good surprises', photo: true },
  'lantern-sky': { label: 'Lantern sky', theme: 'lanterns', starter: 'Rising wishes', photo: true },
  'gold-mosque': { label: 'Golden mosque', theme: 'teal', starter: 'Short wish', photo: true },
  'london-midnight': { label: 'London', theme: 'london', starter: 'At midnight', photo: true },
  'winter-night': { label: 'Winter night', theme: 'winter', starter: 'Wishes come true', photo: true },
  japan: { label: 'Japan', theme: 'japan', starter: 'A great year', photo: true },
  china: { label: 'China', theme: 'china', starter: 'Good fortune', photo: true },
  // Retired: no longer offered, but wishes already sent with them still open.
  'city-fireworks': { label: 'City fireworks', theme: 'night', starter: 'For everyone', retired: true },
  'sky-lanterns': { label: 'Sky lanterns', theme: 'dusk', starter: 'For everyone', retired: true },
  'midnight-clock': { label: 'Midnight party', theme: 'party', starter: 'For everyone', retired: true }
};
// The 2D designs for weddings. art/draw.mjs draws their cut-out pictures into public/images/<design>.svg.
// Picking one also picks the colour it was drawn for, and on invitations the lettering. People can change both.
export const weddingArt: Record<string, Art> = {
  'flower-arch': { label: 'Flower arch', theme: 'cream', letters: 'script' },
  'orange-bouquet': { label: 'Orange bouquet', theme: 'ivory', letters: 'classic' },
  'just-married': { label: 'Just married', theme: 'plum', letters: 'script' },
  'kandyan-couple': { label: 'Kandyan couple', theme: 'sand', letters: 'classic' }
};
// Every 2D design of every occasion. A design that is not here is a 3D one from scenes/.
export const art: Record<string, Art> = { ...valentineArt, ...birthdayArt, ...graduationArt, ...weddingArt, ...newYearArt };
export const isArt = (design: string) => Object.hasOwn(art, design);

export const artThemes: Record<string, Theme> = {
  starry: { label: 'Black', bg: '#000000', glow: '#07070d', ink: '#f1f1f4', button: '#e4e5ea', buttonInk: '#15161c', petal: '#ffffff', core: '#d6d7dc', blush: '#d0607c', shade: '#1a1b22', inner: '#000000' },
  lotus: { label: 'Lake blue', bg: '#050a28', glow: '#1b3184', ink: '#ffffff', button: '#ffd24a', buttonInk: '#1b1440', petal: '#ffffff', core: '#ffd24a', blush: '#ff7ac8', shade: '#142566', inner: '#040820' },
  rose: { label: 'Soft pink', bg: '#f9e1e0', glow: '#f9e1e0', ink: '#74475a', button: '#a4506a', buttonInk: '#ffffff', petal: '#fff5ea', core: '#d9a23a', blush: '#b9697a', shade: '#adb6c5', inner: '#eec8c9' },
  lanterns: { label: 'Lantern night', bg: '#060a1c', glow: '#1b2148', ink: '#ffeccb', button: '#ffb545', buttonInk: '#2b1204', petal: '#fff3d6', core: '#ffb545', blush: '#ff8a3c', shade: '#1b2148', inner: '#03050f' },
  teal: { label: 'Teal night', bg: '#031029', glow: '#04485a', ink: '#ecc674', button: '#e0ae45', buttonInk: '#062033', petal: '#fff3d6', core: '#e0ae45', blush: '#3aa7a5', shade: '#04485a', inner: '#020a1c' },
  london: { label: 'London night', bg: '#02030c', glow: '#141a4c', ink: '#ffffff', button: '#ffc27a', buttonInk: '#1a1030', petal: '#ffffff', core: '#ffc27a', blush: '#7a5cff', shade: '#141a4c', inner: '#02030c' },
  winter: { label: 'Winter blue', bg: '#030926', glow: '#183a8a', ink: '#fff3d9', button: '#f3cf86', buttonInk: '#14204a', petal: '#ffffff', core: '#f3cf86', blush: '#ff9d7a', shade: '#183a8a', inner: '#030926' },
  japan: { label: 'Washi cream', bg: '#fbeedb', glow: '#fbeedb', ink: '#2b2030', button: '#b3203a', buttonInk: '#ffffff', petal: '#ffffff', core: '#c9a24a', blush: '#d8475a', shade: '#e7d2b4', inner: '#f3dfc2' },
  china: { label: 'Red and night blue', bg: '#1b172d', glow: '#541c2f', ink: '#ffe3ce', button: '#fe9331', buttonInk: '#1b172d', petal: '#ffe3ce', core: '#fe9331', blush: '#c53239', shade: '#1b172d', inner: '#3a1a2e' },
  night: { label: 'Night blue', bg: '#0f1d36', glow: '#3b4f94', ink: '#fff6ea', button: '#ffc83d', buttonInk: '#3b1c2c', petal: '#fff6ea', core: '#ffc83d', blush: '#ff6f86', shade: '#1d3466', inner: '#0a1428' },
  dusk: { label: 'Dusk', bg: '#2c1b4d', glow: '#e0785a', ink: '#fff6ea', button: '#ffc83d', buttonInk: '#3b1c2c', petal: '#fff6ea', core: '#ffc83d', blush: '#ff6f86', shade: '#4c2a59', inner: '#1c1033' },
  party: { label: 'Party red', bg: '#8f1431', glow: '#c8264a', ink: '#fff6ea', button: '#ffc83d', buttonInk: '#3b1c2c', petal: '#fff6ea', core: '#ffc83d', blush: '#ff6f86', shade: '#7b1230', inner: '#5c0c22' },
  cream: { label: 'Cream', bg: '#f8ecdd', glow: '#fff7ec', ink: '#1f5552', button: '#b0452a', buttonInk: '#fff8ef', petal: '#fffdf8', core: '#f0a63a', blush: '#f0a07a', shade: '#c98d74', inner: '#7a3a26' },
  plum: { label: 'Plum', bg: '#54203a', glow: '#6e3150', ink: '#fbe9d2', button: '#f3d9b0', buttonInk: '#4a1a32', petal: '#fff6ea', core: '#f6b52c', blush: '#f0798b', shade: '#a8587a', inner: '#34101f' },
  sand: { label: 'Sand', bg: '#e6cfa6', glow: '#f3e3c3', ink: '#4f2413', button: '#7d1626', buttonInk: '#fff3dc', petal: '#fffaf0', core: '#e59a1f', blush: '#e8a58c', shade: '#b98a62', inner: '#6b3a1c' }
};

// The same picture for phones, 400 wide, where art/small.py has made one. Drawings (.svg) need none.
export const sizesOf = (src: string, width: number) => (src.endsWith('.webp') ? `${src.replace('.webp', '-400.webp')} 400w, ${src} ${width}w` : undefined);

// The picture of any design, 2D or 3D.
export const pictureOf = (design: string, small = false) => `/images/${design}${isArt(design) ? '.svg' : small ? '-small.webp' : '.webp'}`;

// A 2D design as a finished card with its greeting, 800 by 500.
export const cardOf = (design: string, lang = 'en') => `/art/${design}-${Object.hasOwn(newYearArt, design) ? 'en' : lang}.${newYearArt[design]?.photo ? 'webp' : 'svg'}`;
