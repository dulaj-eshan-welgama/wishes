// The form that makes a wish. Designs, languages, colours and starter messages come from the occasion file.
{
  const $ = id => document.getElementById(id);
  const occasion = Wishes.occasions[0], kind = Wishes.registry[occasion], KEY = 'wishes-draft-' + occasion;
  const frame = $('preview');
  // The names start empty, so nobody sends the sample names by mistake. The preview shows the sample until then.
  let wish = { ...kind.sample, to: '', from: '' }, opened = false;

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) wish = { ...wish, ...saved };
  } catch (e) { /* storage is off: start fresh */ }

  const pick = (name, value, label, extra = '') =>
    `<label class="pick"><input type="radio" name="${name}" id="${name}-${value}" value="${value}"><span>${extra}${label}</span></label>`;
  $('langs').innerHTML = Object.entries(kind.words).map(([id, w]) => pick('lang', id, w.label)).join('');
  $('note-langs').innerHTML = Object.entries(kind.words).map(([id, w]) => pick('note-lang', id, w.label)).join('');
  $('themes').innerHTML = Object.entries(kind.themes).map(([id, t]) => pick('theme', id, t.label, `<i style="--a:${t.bg};--b:${t.petal}"></i>`)).join('');
  $('motions').innerHTML = Object.entries(Wishes.motions).map(([id, label]) => pick('motion', id, label)).join('');
  $('designs').innerHTML = Object.entries(kind.designs).map(([id, d]) => pick('design', id, d.label, `<img src="images/${id}-small.webp" alt="" width="200" height="160" loading="lazy">`)).join('');
  $('starters').innerHTML = Object.keys(kind.words.en.starters).map(s => `<button type="button" data-starter="${s}">${s}</button>`).join('');
  $('message').maxLength = Wishes.maxMessage;
  $('to').placeholder = 'e.g. ' + kind.sample.to;
  $('from').placeholder = 'e.g. ' + kind.sample.from;
  const senders = document.querySelectorAll('[data-send]');

  const post = data => frame.contentWindow.postMessage({ app: 'wishes', ...data }, '*');
  const complete = () => ({ ...wish, to: wish.to.trim() || kind.sample.to, from: wish.from.trim() || kind.sample.from });
  const setOpen = open => {
    opened = open; post({ open });
    $('replay').textContent = open ? 'Close it' : 'Open it';
  };

  // The WhatsApp message follows the card language until another is picked, and the names until it is edited.
  const noteLang = () => kind.words[wish.noteLang || wish.lang] ? wish.noteLang || wish.lang : 'en';
  const noteText = () => {
    if (typeof wish.note === 'string') return wish.note;
    const text = kind.words[noteLang()].share, to = wish.to.trim();
    return to ? text.replace('{to}', () => to) : text.replace('{to}, ', '');
  };

  function draw() {
    if ($('note').value !== noteText()) $('note').value = noteText();
    $('note-lang-' + noteLang()).checked = true;
    for (const k of ['to', 'from', 'message']) if ($(k).value !== wish[k]) $(k).value = wish[k];
    $('lang-' + (kind.words[wish.lang] ? wish.lang : 'en')).checked = true;
    ($('theme-' + wish.theme) || $('themes').querySelector('input')).checked = true;
    ($('design-' + wish.design) || $('designs').querySelector('input')).checked = true;
    ($('motion-' + wish.motion) || $('motions').querySelector('input')).checked = true;
    $('left').textContent = Wishes.maxMessage - wish.message.length + ' left';
    const w = complete();
    const share = 'https://wa.me/?text=' + encodeURIComponent((noteText().trim() + '\n' + Wishes.linkFor(occasion, w)).trim());
    senders.forEach(a => { a.href = share; });
    post({ wish: w });
  }
  function change(part) {
    wish = { ...wish, ...part };
    $('status').textContent = '';
    try { localStorage.setItem(KEY, JSON.stringify(wish)); } catch (e) { /* not saved */ }
    draw();
  }

  function undo(text, part) {
    $('status').innerHTML = text + ' <button type="button" class="undo">Undo</button>';
    $('status').lastChild.onclick = () => change(part);
  }
  const isStarter = text => Object.values(kind.words).some(w => Object.values(w.starters).includes(text));
  const starterName = text => { for (const w of Object.values(kind.words)) for (const [n, t] of Object.entries(w.starters)) if (t === text) return n; };

  $('to').oninput = e => { change({ to: e.target.value }); if (opened) setOpen(false); };
  $('from').oninput = e => change({ from: e.target.value });
  $('message').oninput = e => { change({ message: e.target.value }); if (!opened) setOpen(true); };
  $('langs').onchange = e => {
    const lang = e.target.value;       // an untouched starter message changes language too
    change(isStarter(wish.message) ? { lang, message: kind.words[lang].starters[starterName(wish.message)] } : { lang });
  };
  $('designs').onchange = e => { change({ design: e.target.value, theme: kind.designs[e.target.value].theme }); setOpen(true); };
  $('themes').onchange = e => change({ theme: e.target.value });
  // The button itself shows the movement, because on a phone the preview may be off the screen.
  $('motions').onchange = e => {
    const label = e.target.nextSibling;
    Wishes.splitWords(label, 0, .15);
    Wishes.playWords(label, e.target.value);
    change({ motion: e.target.value });
    setOpen(true);
  };
  $('starters').onclick = e => {
    const name = e.target.dataset.starter;
    if (!name) return;
    if (wish.message.trim() && !isStarter(wish.message)) {
      const old = wish.message;
      change({ message: kind.words[wish.lang].starters[name] });
      undo('Your message was replaced.', { message: old });
    } else change({ message: kind.words[wish.lang].starters[name] });
    if (!opened) setOpen(true);
  };

  $('note').oninput = e => change({ note: e.target.value });
  $('note-langs').onchange = e => {
    const old = wish.note, oldLang = wish.noteLang;
    change({ noteLang: e.target.value, note: null });
    if (old) undo('Your WhatsApp message was replaced.', { note: old, noteLang: oldLang });
  };

  // A link made on this computer opens only here, so say so rather than let it be sent.
  const offline = !Wishes.siteUrl && (Wishes.demo || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[)/.test(location.host));
  const warning = 'This link will work for other people once the site is online.';
  const missing = () => {
    const k = ['to', 'from', 'message'].find(k => !wish[k].trim());
    if (!k) return false;
    $('status').textContent = { to: 'Add their name first.', from: 'Add your name first.', message: 'Write a message first.' }[k];
    $(k).focus();
    return true;
  };
  senders.forEach(a => {
    a.onclick = e => {
      if (missing()) return e.preventDefault();
      if (offline) {
        e.preventDefault(); $('status').textContent = warning;
        $('status').scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    };
  });
  $('copy').onclick = async () => {
    if (missing()) return;
    const link = Wishes.linkFor(occasion, complete());
    try {
      await navigator.clipboard.writeText(link);
      $('status').textContent = offline ? 'Link copied. ' + warning : 'Link copied.';
    } catch (e) {
      $('status').textContent = 'Copy this link:';
      const box = Object.assign(document.createElement('input'), { type: 'text', readOnly: true, value: link });
      box.setAttribute('aria-label', 'Your link');
      $('status').append(box); box.select();
    }
  };

  $('replay').onclick = () => setOpen(!opened);
  const full = on => { $('stage').classList.toggle('full', on); $('full').textContent = on ? 'Back to editing' : 'Full screen'; };
  $('see').onclick = () => { full(true); if (!opened) setOpen(true); };
  $('full').onclick = () => full(!$('stage').classList.contains('full'));
  addEventListener('keydown', e => { if (e.key === 'Escape') full(false); });

  addEventListener('message', e => {
    if (e.source === frame.contentWindow && e.data && e.data.app === 'wishes' && e.data.ready) { draw(); setOpen(true); }
  });
  draw();
  // The preview starts when it is about to be seen, so the form itself loads fast.
  const start = () => { if (!frame.src) frame.src = 'wish.html#' + occasion; };
  if (self.IntersectionObserver) {
    const near = new IntersectionObserver(seen => { if (seen.some(s => s.isIntersecting)) { near.disconnect(); start(); } }, { rootMargin: '500px' });
    near.observe($('stage'));
  } else start();
}
