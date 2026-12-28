// The page a recipient opens. It knows nothing about Valentine's Day:
// the words, colours and scene all come from the occasion named in the link.
{
  const $ = id => document.getElementById(id);
  const embedded = parent !== self;
  const { occasion, wish, damaged } = Wishes.decode(location.hash);
  const kind = Wishes.registry[occasion];
  const names = Object.keys(kind.designs);
  // Links made before designs existed name none, and get the first one.
  let card = { ...kind.sample, ...(wish || {}) }, theme, scene, running, isOpen = false;

  const fill = text => text.replace(/\{(to|from)\}/g, (_, k) => card[k]);

  function show() {
    const lang = kind.words[card.lang] ? card.lang : 'en', words = kind.words[lang];
    theme = kind.themes[card.theme] || Object.values(kind.themes)[0];
    const css = document.documentElement.style;
    css.setProperty('--bg', theme.bg); css.setProperty('--glow', theme.glow); css.setProperty('--ink', theme.ink);
    css.setProperty('--button', theme.button); css.setProperty('--button-ink', theme.buttonInk);
    document.querySelector('meta[name=theme-color]').content = theme.bg;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-to]').forEach(e => { e.textContent = card.to; });
    document.querySelectorAll('[data-word]').forEach(e => { e.textContent = fill(words[e.dataset.word]); });
    $('message').textContent = card.message;
    $('reply').href = 'https://wa.me/?text=' + encodeURIComponent(fill(words.replyText));
    startDesign(); caption();
    if (scene) scene.colours(theme);
  }

  // Starts the text animation of a section: name first, then the message, signature and buttons.
  let settled;
  function play(section, start) {
    clearTimeout(settled);
    for (const id of ['closed', 'letter']) $(id).classList.remove('play');
    const glide = card.motion === 'glide', letter = section === $('letter');
    // Gives the words of one element their start times and returns when the next element may begin.
    const lay = (el, from, step) => {
      const last = Wishes.splitWords(el, from, step);
      return glide ? Wishes.byLine(el, from, .22) : last;
    };
    let t = lay(section.querySelector('h1'), start, .14) + .45;
    if (letter) {
      const count = card.message.split(/\s+/).length;
      t = lay($('message'), t, Math.min(.12, 3 / count)) + .3;    // long messages go faster
      t = lay(section.querySelector('.sign'), t, .1) + .35;
      $('actions').style.setProperty('--at', t.toFixed(2) + 's');
      const c = $('slot').querySelector('.caption');
      if (c) { lay(c.firstChild, 1, .16); Wishes.playWords(c, card.motion); }
    } else t = lay(section.querySelector('.sent'), t, .1);
    Wishes.playWords(section, card.motion);
    settled = setTimeout(() => section.classList.remove('play'), t * 1000 + 1500);
  }

  function setOpen(open) {
    $('closed').hidden = open; $('letter').hidden = !open;
    play($(open ? 'letter' : 'closed'), open ? .9 : .1);
    isOpen = open;
    if (scene) { if (open) scene.open(); else scene.close(); }
    document.body.classList.toggle('open', open);
  }

  const loaded = {};
  const load = src => loaded[src] || (loaded[src] = new Promise((ok, bad) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; bad(); };
    document.head.append(s);
  }));

  // Downloads only the design this card uses.
  async function startDesign() {
    const design = names.includes(card.design) ? card.design : names[0];
    if (design === running) return;
    running = design;
    if (scene) { scene.stop(); scene = null; }
    // A fresh canvas and slot, so nothing is left over from the previous design.
    for (const id of ['scene', 'slot']) $(id).replaceWith($(id).cloneNode(false));
    $('scene').hidden = false;
    if (kind.designs[design].caption) $('slot').append(Object.assign(document.createElement('p'), { className: 'caption', innerHTML: '<span></span>' }));
    caption();
    const picture = () => {          // no 3D on this device: show a picture of the same design
      if (running !== design) return;
      $('scene').hidden = true;
      if (!$('slot').querySelector('img')) $('slot').prepend(Object.assign(new Image(), { src: `images/${design}.webp`, alt: '' }));
    };
    try {
      await load('scenes/stage.js');
      if (design !== 'flower-heart') await load('scenes/kit.js');
      await load(`scenes/${design}.js`);
    } catch (e) { return picture(); }
    if (running !== design) return;
    scene = Wishes.scenes[design]($('scene'), $('slot'), theme, picture);
    if (isOpen) scene.open();
  }
  function caption() {
    const c = $('slot').querySelector('.caption');
    if (c) c.firstChild.textContent = (kind.words[card.lang] || kind.words.en).greeting;
  }

  show();
  play($('closed'), .1);
  // A tap on the text shows all of it at once.
  $('letter').addEventListener('click', () => $('letter').classList.remove('play'));
  if (damaged) $('note').hidden = false;

  $('open').onclick = () => {
    setOpen(true);
    if (!embedded) $('letter').focus({ preventScroll: true });
  };

  // The maker page shows this page as its live preview and sends changes here.
  if (embedded) {
    $('make').hidden = true;
    document.body.classList.add('embedded');
    addEventListener('message', e => {
      if (e.source !== parent || !e.data || e.data.app !== 'wishes') return;
      if (e.data.wish) { card = { ...card, ...e.data.wish }; show(); }
      if (typeof e.data.open === 'boolean') setOpen(e.data.open);
    });
    parent.postMessage({ app: 'wishes', ready: true }, '*');
  }
  addEventListener('hashchange', () => location.reload());
}
