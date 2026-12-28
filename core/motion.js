// How the words of a card arrive. The movements are in motion.css.
// Whole words move, never single letters, so Sinhala and Tamil letters stay joined correctly.
Wishes.motions = { bounce: 'Bounce', slide: 'Slide up', spin: 'Spin', glide: 'Glide', stretch: 'Stretch' };

// Wraps each word of an element and gives it a start time. Returns the time of the last word.
Wishes.splitWords = (el, start, step) => {
  const text = el.textContent;
  el.textContent = '';
  let t = start - step;
  el.append(...text.split(/(\s+)/).filter(Boolean).map(part => {
    if (!part.trim()) return part;
    const word = document.createElement('span'), inner = document.createElement('span');
    word.className = 'w'; inner.textContent = part; word.append(inner);
    word.style.setProperty('--at', (t += step).toFixed(2) + 's');
    return word;
  }));
  return Math.max(t, start);
};

// Glide moves line by line: every word on a line gets the same start time.
Wishes.byLine = (el, start, step) => {
  let line = -1, top = null, t = start;
  const words = [...el.querySelectorAll('.w')], tops = words.map(w => w.offsetTop);
  words.forEach((w, i) => {
    if (top === null || Math.abs(tops[i] - top) > 4) { line++; top = tops[i]; }
    w.style.setProperty('--at', (t = start + line * step).toFixed(2) + 's');
  });
  return t;
};

// Restarts the animation of everything inside a section.
Wishes.playWords = (section, motion) => {
  section.classList.remove('play');
  section.dataset.motion = Wishes.motions[motion] ? motion : 'bounce';
  void section.offsetWidth;            // lets the browser notice the restart
  section.classList.add('play');
};
