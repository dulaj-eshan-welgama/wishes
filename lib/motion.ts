// How the words of a card arrive. The movements are in app/motion.css.
export const motions: Record<string, string> = {
  rise: 'Rise up', fade: 'Fade in', type: 'One by one', front: 'From the front',   // these move letter by letter
  bounce: 'Bounce', slide: 'Slide up', spin: 'Spin', glide: 'Glide', stretch: 'Stretch'
};
export const motionOf = (name: string) => (Object.keys(motions).includes(name) ? name : 'bounce');

// Seconds between letters. A movement that is not here goes word by word.
const pace: Record<string, number> = { rise: .05, fade: .07, type: .11, front: .07 };
export const byLetter = (motion: string) => motion in pace;

// Gives every word of an element, or every letter where the words are split, its start time. Returns the start time of the last one.
export function timeWords(el: Element, motion: string, start: number, step: number) {
  const words = [...el.querySelectorAll<HTMLElement>('.w')];
  let t = start;
  if (motion === 'glide') {            // moves line by line: words on one line start together
    const tops = words.map(w => w.offsetTop);
    let line = 0;
    words.forEach((w, i) => {
      if (i && Math.abs(tops[i] - tops[i - 1]) > 4) line++;
      t = start + line * .22;
      w.style.setProperty('--at', t.toFixed(2) + 's');
    });
  } else words.forEach((w, i) => {
    t = start + i * step;
    w.style.setProperty('--at', t.toFixed(2) + 's');
  });
  return t;
}

// The time between two moving pieces of an element: quick for letters, `step` for words, and never more than `limit` seconds in all.
export function stepOf(el: Element, motion: string, step: number, limit = 1.5) {
  const pieces = el.querySelectorAll('.w').length, letters = el.querySelector('.letters');
  return Math.min(letters ? pace[motion] ?? step : step, limit / Math.max(1, pieces));
}
