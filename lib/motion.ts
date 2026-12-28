// How the words of a card arrive. The movements are in app/motion.css.
export const motions: Record<string, string> = { bounce: 'Bounce', slide: 'Slide up', spin: 'Spin', glide: 'Glide', stretch: 'Stretch' };
export const motionOf = (name: string) => (Object.keys(motions).includes(name) ? name : 'bounce');

// Gives every word of an element its start time. Returns the start time of the last one.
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
