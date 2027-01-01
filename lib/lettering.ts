// The lettering of every wish card: each design has its own font, text style and text animation, and no two are the same.
// art/fonts.py makes the font files and app/card-fonts.css. The text styles (look) are in app/(card)/lettering.css.
export type Lettering = {
  font: string;       // for the name and the signature
  si: string; ta: string;  // for everything on a Sinhala or Tamil card
  look: string;       // how the name is drawn
  motion: string;     // the text animation it starts with, from lib/motion.ts. Senders can pick another
  body?: boolean;     // the message uses the font too, when it is easy to read in long text
  joined?: boolean;   // handwriting whose letters touch: only moves as whole words, unless the letters stay in place
};
const SERIF = 'Si Serif', ABHAYA = 'Si Abhaya', GEMUNU = 'Si Gemunu', YALDEVI = 'Si Yaldevi', MANAME = 'Si Maname';

export const lettering: Record<string, Lettering> = {
  // Valentine
  'flower-heart': { font: 'Great Vibes', si: MANAME, ta: 'Ta Kavivanar', look: 'swash', motion: 'fade', joined: true },
  balloons: { font: 'Fredoka', si: YALDEVI, ta: 'Ta Baloo', look: 'pop', motion: 'front', body: true },
  'heart-ring': { font: 'Parisienne', si: ABHAYA, ta: 'Ta Serif', look: 'glow', motion: 'type', joined: true },
  'gift-box': { font: 'Lobster Two', si: GEMUNU, ta: 'Ta Arima', look: 'lift', motion: 'rise' },
  couple: { font: 'Caveat', si: MANAME, ta: 'Ta Meera', look: 'marker', motion: 'type', body: true },
  'popup-card': { font: 'Cormorant', si: SERIF, ta: 'Ta Serif', look: 'rules', motion: 'fade', body: true },
  'love-letter': { font: 'Kalam', si: MANAME, ta: 'Ta Kavivanar', look: 'ruled', motion: 'type', body: true },
  'elephant-pair': { font: 'Sniglet', si: YALDEVI, ta: 'Ta Baloo', look: 'sticker', motion: 'rise' },
  'tea-for-two': { font: 'Titan One', si: GEMUNU, ta: 'Ta Baloo', look: 'block', motion: 'front' },
  'love-words': { font: 'Pacifico', si: ABHAYA, ta: 'Ta Arima', look: 'wave', motion: 'rise', joined: true },
  'warm-hug': { font: 'Itim', si: MANAME, ta: 'Ta Kavivanar', look: 'scribble', motion: 'type', body: true },
  'paper-hearts': { font: 'Playball', si: ABHAYA, ta: 'Ta Serif', look: 'cutout', motion: 'fade' },
  'two-hearts': { font: 'Fuzzy Bubbles', si: YALDEVI, ta: 'Ta Baloo', look: 'bubble', motion: 'front', body: true },
  'rose-envelope': { font: 'Rozha One', si: SERIF, ta: 'Ta Serif', look: 'rosebud', motion: 'rise' },
  'heart-bouquet': { font: 'Salsa', si: GEMUNU, ta: 'Ta Mukta', look: 'loops', motion: 'front', body: true },
  'sweet-kiss': { font: 'Courgette', si: MANAME, ta: 'Ta Kavivanar', look: 'hush', motion: 'fade' },
  'hearts-on-a-line': { font: 'Amatic SC', si: YALDEVI, ta: 'Ta Meera', look: 'string', motion: 'rise' },
  'flying-hearts': { font: 'Dancing Script', si: MANAME, ta: 'Ta Kavivanar', look: 'flutter', motion: 'fade', joined: true },
  'golden-heart': { font: 'Limelight', si: SERIF, ta: 'Ta Serif', look: 'gold', motion: 'fade' },
  'pink-drinks': { font: 'Oleo Script', si: GEMUNU, ta: 'Ta Arima', look: 'fizz', motion: 'rise' },
  'happy-hearts': { font: 'Chango', si: GEMUNU, ta: 'Ta Baloo', look: 'jelly', motion: 'front' },
  'flower-wreath': { font: 'Sofia', si: ABHAYA, ta: 'Ta Arima', look: 'garland', motion: 'fade' },
  'sweet-machine': { font: 'Shrikhand', si: GEMUNU, ta: 'Ta Baloo', look: 'candy', motion: 'front' },
  'heart-jar': { font: 'Patrick Hand', si: YALDEVI, ta: 'Ta Mukta', look: 'note', motion: 'type', body: true },
  'cherry-heart': { font: 'Leckerli One', si: ABHAYA, ta: 'Ta Arima', look: 'cherries', motion: 'rise' },
  // Birthday
  'birthday-cake': { font: 'Lilita One', si: GEMUNU, ta: 'Ta Baloo', look: 'icing', motion: 'rise' },
  'party-balloons': { font: 'Bubblegum Sans', si: YALDEVI, ta: 'Ta Mukta', look: 'hop', motion: 'rise', body: true },
  'birthday-gift': { font: 'Boogaloo', si: YALDEVI, ta: 'Ta Meera', look: 'tag', motion: 'front', body: true },
  'party-cat': { font: 'Grandstander', si: MANAME, ta: 'Ta Kavivanar', look: 'sticker-tilt', motion: 'front', body: true },
  'king-coconut': { font: 'Bangers', si: GEMUNU, ta: 'Ta Catamaran', look: 'comic', motion: 'front' },
  cupcakes: { font: 'Cherry Bomb One', si: YALDEVI, ta: 'Ta Baloo', look: 'sprinkles', motion: 'type' },
  'birthday-words': { font: 'Bowlby One', si: GEMUNU, ta: 'Ta Baloo', look: 'stack', motion: 'type' },
  // Graduation
  'graduation-caps': { font: 'Alfa Slab One', si: GEMUNU, ta: 'Ta Catamaran', look: 'slab', motion: 'rise' },
  diploma: { font: 'Grenze Gotisch', si: ABHAYA, ta: 'Ta Serif', look: 'seal', motion: 'fade' },
  'graduation-owl': { font: 'Gochi Hand', si: MANAME, ta: 'Ta Kavivanar', look: 'chalk', motion: 'type', body: true },
  'proud-graduate': { font: 'Concert One', si: YALDEVI, ta: 'Ta Mukta', look: 'underline', motion: 'rise', body: true },
  'book-stack': { font: 'Abril Fatface', si: SERIF, ta: 'Ta Serif', look: 'print', motion: 'rise' },
  'proud-pencil': { font: 'Mali', si: MANAME, ta: 'Ta Meera', look: 'dashes', motion: 'type', body: true },
  'graduation-words': { font: 'Graduate', si: GEMUNU, ta: 'Ta Catamaran', look: 'varsity', motion: 'front' },
  // Weddings, which also use flower-heart, popup-card and heart-ring
  'wedding-rings': { font: 'Cinzel', si: SERIF, ta: 'Ta Serif', look: 'foil', motion: 'fade' },
  'wedding-lamp': { font: 'Yeseva One', si: ABHAYA, ta: 'Ta Arima', look: 'flame', motion: 'fade' },
  'wedding-cake': { font: 'Allura', si: MANAME, ta: 'Ta Kavivanar', look: 'fine', motion: 'fade', joined: true },
  'flower-arch': { font: 'Alex Brush', si: MANAME, ta: 'Ta Kavivanar', look: 'vine', motion: 'fade', joined: true },
  'orange-bouquet': { font: 'DM Serif Display', si: ABHAYA, ta: 'Ta Serif', look: 'dots', motion: 'rise' },
  'just-married': { font: 'Kaushan Script', si: YALDEVI, ta: 'Ta Kavivanar', look: 'speed', motion: 'front', joined: true },
  'kandyan-couple': { font: 'Berkshire Swash', si: ABHAYA, ta: 'Ta Mukta', look: 'frame', motion: 'fade' }
};

// Waits a moment for the fonts of a card, so its words do not change shape while they move.
export function readyFonts(design: string, text: string) {
  const l = lettering[design];
  if (!l || !document.fonts) return Promise.resolve();
  const fonts = [l.font, ...(/[\u0D80-\u0DFF]/.test(text) ? [l.si] : []), ...(/[\u0B80-\u0BFF]/.test(text) ? [l.ta] : [])];
  return Promise.race([Promise.all(fonts.map(f => document.fonts.load(`20px "${f}"`, text))).catch(() => {}), new Promise(done => setTimeout(done, 1500))]);
}
