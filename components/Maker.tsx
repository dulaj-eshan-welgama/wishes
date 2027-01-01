'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { countShare } from '@/lib/analytics';
import { lettering } from '@/lib/lettering';
import { oldIdea } from '@/lib/old-ideas';
import { byLetter, motionOf, motions, timeWords } from '@/lib/motion';
import { maxMessage, siteUrl } from '@/lib/site';
import { known, linkFor, whatsapp } from '@/lib/wish';
import { isArt } from '@/lib/art';
import { countries } from '@/lib/new-year';
import { occasions, offered } from '@/occasions';
import type { Occasion, Wish } from '@/occasions/types';
import { DesignLabel } from './DesignLabel';
import { Picks } from './Picks';
import { SignInGate, useSignIn } from './SignInGate';
import { PreviewBar } from './PreviewBar';
import { WhatsAppButton } from './WhatsAppButton';
import { Words } from './Words';

type Draft = Wish & { note?: string | null; noteLang?: string; country?: string };
type Status = { text: string; undo?: Partial<Draft>; link?: string } | null;

// What to say under a box that is still empty when someone tries to send.
const ASK = { to: 'Add a name here to send this.', from: 'Add your name to send this.', message: 'Write a message to send this.' };
type Required = keyof typeof ASK;
const starterName = (kind: Occasion, text: string) => {
  for (const w of Object.values(kind.words)) for (const [name, t] of Object.entries(w.starters)) if (t === text) return name;
};
// A design comes with its own colours and text animation. People can change both.
const dressOf = (kind: Occasion, design: string) => ({ theme: kind.designs[design].theme, ...(lettering[design] && { motion: lettering[design].motion }) });
// A design may begin with its own message idea. It changes with the design until another idea is picked or the text is edited.
function starterFor(kind: Occasion, w: Draft, design: string): Partial<Draft> {
  const name = starterName(kind, w.message), wanted = kind.designs[design]?.starter;
  if (!wanted || !name || !Object.values(kind.designs).some(d => d.starter === name)) return {};
  return { message: kind.words[known(kind.words, w.lang)].starters[wanted] };
}
const Plane = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" /></svg>;

// What goes on the card and into its link.
const cardOf = (kind: Occasion, d: Draft): Wish => ({
  to: d.to.trim() || (kind.season ? '' : kind.sample.to), from: d.from.trim() || kind.sample.from,
  message: d.message, lang: d.lang, theme: d.theme, design: d.design, motion: d.motion
});

// The form that makes a wish. Designs, languages, colours and message ideas come from the occasion file.
export function Maker({ occasion }: { occasion: string }) {
  const kind = occasions[occasion], KEY = 'wishes-draft-' + occasion;
  const drawn = Object.keys(kind.designs).every(isArt);     // no 3D designs, so nothing to switch between
  // An occasion with many languages asks for the country first, and the ready-made message follows the language.
  const many = Object.keys(kind.words).length > 3;
  const languages = Object.entries(kind.words).map(([id, w]) => ({ id, label: w.label }));
  // The names start empty, so nobody sends the sample names by mistake. The preview shows the sample until then.
  const [wish, setWish] = useState<Draft>({ ...kind.sample, to: '', from: '' });
  const gate = useSignIn(), { locked } = gate;    // only people who are signed in can fill in and send
  const [opened, setOpened] = useState(true);
  const [ready, setReady] = useState(0);          // goes up when the preview has loaded
  const [full, setFull] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [link, setLink] = useState('');
  const [tried, setTried] = useState(false);     // someone tried to send, so empty boxes say what they need
  const [look, setLook] = useState('');           // the list on show, 2d or 3d, once someone picks one
  const flat = look ? look === '2d' : isArt(known(kind.designs, wish.design));
  const frame = useRef<HTMLIFrameElement>(null);
  const linkBox = useRef<HTMLInputElement>(null);

  const post = useCallback((data: object) => frame.current?.contentWindow?.postMessage({ app: 'wishes', ...data }, '*'), []);
  const show = (open: boolean) => { setOpened(open); post({ open }); };

  useEffect(() => {
    let saved: Partial<Draft> = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* storage is off: start fresh */ }
    const idea = saved.message && oldIdea(saved.message);
    if (idea) saved.message = kind.words[known(kind.words, saved.lang || 'en')].starters[idea] || saved.message;
    // The design chosen on the page before arrives after the # sign. It wins over the draft once, not on a reload.
    const design = location.hash.slice(1), chosen: Partial<Draft> = {};
    if (offered(occasion).includes(design)) {
      if (saved.design !== design) Object.assign(chosen, { design, ...dressOf(kind, design) });
      history.replaceState(null, '', location.pathname + location.search);
    }
    // A draft may hold a design that is no longer offered.
    const now = chosen.design || saved.design;
    if (now && kind.designs[now]?.retired) { const first = offered(occasion)[0]; Object.assign(chosen, { design: first, ...dressOf(kind, first) }); }
    setWish(w => { const next = { ...w, ...saved, ...chosen }; return { ...next, ...(chosen.design && starterFor(kind, next, chosen.design)) }; });
    const listen = (e: globalThis.MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.app === 'wishes' && e.data.ready) setReady(n => n + 1);
    };
    addEventListener('message', listen);
    // The preview may have loaded before this page was ready to listen.
    if (frame.current) frame.current.src = `../../wish/${occasion}/#${occasion}`;
    return () => removeEventListener('message', listen);
  }, [occasion, KEY, kind]);

  const cardKey = JSON.stringify(cardOf(kind, wish));
  useEffect(() => { setLink(linkFor(occasion, JSON.parse(cardKey))); post({ wish: JSON.parse(cardKey) }); }, [cardKey, ready, post, occasion]);
  useEffect(() => { if (ready) { setOpened(true); post({ open: true }); } }, [ready, post]);

  function change(part: Partial<Draft>, next: Status = null) {
    const w = { ...wish, ...part };
    setWish(w); setStatus(next);
    try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* not saved */ }
  }
  // Changes the card and plays its opening again with the change in place.
  const changeAndPlay = (part: Partial<Draft>, open = true, next: Status = null) => {
    change(part, next);
    post({ wish: cardOf(kind, { ...wish, ...part }) });
    show(open);
  };

  // The WhatsApp message follows the card language until another is picked, and the names until it is edited.
  const noteLang = known(kind.words, wish.noteLang || wish.lang);
  // The languages of the chosen country come first in the list.
  const country = Object.hasOwn(countries, wish.country || '') ? wish.country! : '';
  const local = country ? countries[country].split(' ') : [];
  const to = wish.to.trim(), share = kind.words[noteLang].share;
  const note = typeof wish.note === 'string' ? wish.note : to ? share.replace('{to}', () => to) : share.replace('{to}, ', '').replace(/^./u, c => c.toLocaleUpperCase(noteLang));
  const sendHref = whatsapp((note.trim() + '\n' + link).trim());

  // The preview shows the card again in the new language, and the WhatsApp message follows.
  function pickPlace(part: { country?: string; lang: string }) {
    const name = starterName(kind, wish.message);
    changeAndPlay({ ...part, noteLang: '', ...(name && { message: kind.words[part.lang].starters[name] }) }, true,
      name ? null : { text: 'You wrote your own message, so it was not translated.' });
  }
  function pickLanguage(lang: string) {
    const name = starterName(kind, wish.message);     // an untouched message idea changes language too
    change(name ? { lang, message: kind.words[lang].starters[name] } : { lang });
  }
  function pickStarter(name: string) {
    const old = wish.message, text = kind.words[known(kind.words, wish.lang)].starters[name];
    const replaced = old.trim() && !starterName(kind, old);
    changeAndPlay({ message: text }, true, replaced ? { text: 'Your message was replaced.', undo: { message: old } } : null);
  }

  // A link made on this computer opens only here, so say so rather than let it be sent.
  const offline = () => !siteUrl && (!!process.env.NEXT_PUBLIC_DEMO || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[)/.test(location.host));
  const warning = 'This link will work for other people once the site is online.';
  const empty = (k: Required) => !(k === 'to' && kind.season) && !wish[k].trim();     // a New Year wish may be for nobody in particular
  const invalid = (k: Required) => (tried && empty(k) ? { 'aria-invalid': true, 'aria-describedby': k + '-error' } : {});
  const error = (k: Required) => tried && empty(k) && <p className="error" id={k + '-error'}>{ASK[k]}</p>;
  function missing() {
    const field = (Object.keys(ASK) as Required[]).find(empty);
    if (!field) return false;
    setTried(true); setStatus(null);
    const box = document.getElementById(field)!;
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'center' });
    return true;
  }
  function send(e: MouseEvent) {
    if (locked) return e.preventDefault();
    if (missing()) return e.preventDefault();
    if (offline()) { e.preventDefault(); setStatus({ text: warning }); return; }
    countShare('whatsapp', occasion, known(kind.designs, wish.design));
  }
  useEffect(() => {
    if (status?.text === warning) document.getElementById('status')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    if (status?.link) linkBox.current?.select();
  }, [status]);
  async function copy() {
    if (locked || missing()) return;
    try {
      await navigator.clipboard.writeText(link);
      countShare('copy_link', occasion, known(kind.designs, wish.design));
      setStatus({ text: offline() ? 'Link copied. ' + warning : 'Link copied.' });
    } catch { setStatus({ text: 'Copy this link:', link }); }
  }

  useEffect(() => {
    if (!full) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [full]);

  return <>
    <main className="wrap" id="make">
      <div className="top">
        <a href={`/wishes/${occasion}/`}>{kind.title}</a>
        <h1>Make a {kind.thing}</h1>
        <SignInGate gate={gate} thing={kind.thing} onDone={() => setTimeout(() => document.querySelector<HTMLInputElement>('input[name=design]:checked')?.focus({ preventScroll: true }))} />
      </div>
      <fieldset className="step" disabled={locked}>
        <legend><span className="num">1</span>Choose a design</legend>
        {!drawn && <Picks name="look" label="2D or 3D" value={flat ? '2d' : '3d'} onPick={id => setLook(id)} options={[{ id: '2d', label: '2D' }, { id: '3d', label: '3D' }]} />}
        <Picks name="design" className={flat ? 'flat' : ''} value={known(kind.designs, wish.design)} label="Design"
          onPick={design => changeAndPlay({ design, ...dressOf(kind, design), ...starterFor(kind, wish, design) })}
          options={Object.entries(kind.designs).filter(([id, d]) => !d.retired && isArt(id) === flat).map(([id, d]) => ({
            id, label: <DesignLabel design={id} label={d.label} theme={kind.themes[d.theme]} lang={known(kind.words, wish.lang)} />
          }))} />
      </fieldset>

      <section id="preview-box" aria-label="Preview">
        <div className={full ? 'sticky full' : 'sticky'}>
          <PreviewBar views={kind.season ? ['Countdown', 'Wish'] : ['Closed', 'Open']} second={opened} onShow={show} full={full} onFull={() => setFull(!full)} />
          <div id="stage"><iframe id="preview" ref={frame} title={'Preview of your ' + kind.thing} /></div>
        </div>
      </section>

      <fieldset className="form" aria-label="Your message" disabled={locked}>
        <section className="step">
          <h2><span className="num">2</span>Write your message</h2>
          <div className="two">
            <div className="field"><label htmlFor="to">{kind.toLabel || (kind.season ? 'Their name (optional)' : 'Their name')}</label>
              <input type="text" id="to" maxLength={40} autoComplete="off" placeholder={'e.g. ' + kind.sample.to} value={wish.to}
                onChange={e => { if (opened) changeAndPlay({ to: e.target.value }, false); else change({ to: e.target.value }); }} {...invalid('to')} />{error('to')}</div>
            <div className="field"><label htmlFor="from">Your name</label>
              <input type="text" id="from" maxLength={40} autoComplete="off" placeholder={'e.g. ' + kind.sample.from} value={wish.from}
                onChange={e => change({ from: e.target.value })} {...invalid('from')} />{error('from')}</div>
          </div>
          {many && <div className="two">
            <div className="field"><label htmlFor="country">Their country</label>
              <select id="country" value={country} onChange={e => pickPlace({ country: e.target.value, lang: (countries[e.target.value] || wish.lang).split(' ')[0] })}>
                <option value="">Choose a country</option>
                {Object.keys(countries).map(c => <option key={c}>{c}</option>)}
              </select></div>
            <div className="field"><label htmlFor="language">Language of the wish</label>
              <select id="language" value={known(kind.words, wish.lang)} onChange={e => pickPlace({ lang: e.target.value })}>
                {[...languages.filter(l => local.includes(l.id)).sort((a, b) => local.indexOf(a.id) - local.indexOf(b.id)), ...languages.filter(l => !local.includes(l.id))]
                  .map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select></div>
          </div>}
          <div className="field">
            <label htmlFor="message">Message</label>
            <div className="row" id="starters" role="group" aria-label="Message ideas">
              {Object.keys(kind.words.en.starters).map(name => <button type="button" key={name} data-starter={name} onClick={() => pickStarter(name)}>{name}</button>)}
            </div>
            <textarea id="message" dir="auto" maxLength={maxMessage} value={wish.message}
              onChange={e => { if (opened) change({ message: e.target.value }); else changeAndPlay({ message: e.target.value }); }} {...invalid('message')} />
            {error('message')}
            <div className="under"><span>Pick an idea above or write your own.</span><span id="left">{maxMessage - wish.message.length} left</span></div>
          </div>
          {!many && <div className="field"><span className="label" id="lang-label">Card language</span>
            <Picks name="lang" labelledBy="lang-label" value={known(kind.words, wish.lang)} onPick={pickLanguage} options={languages} /></div>}
          {!kind.season && <><div className="field"><span className="label" id="theme-label">Background colour</span>
            <Picks name="theme" labelledBy="theme-label" value={known(kind.themes, wish.theme)} onPick={theme => change({ theme })}
              options={Object.entries(kind.themes).map(([id, t]) => ({
                id, label: <><i style={{ '--a': t.bg, '--b': t.petal } as CSSProperties} />{t.label}</>
              }))} /></div>
          <div className="field"><span className="label" id="motion-label">Text animation</span>
            <Picks name="motion" labelledBy="motion-label" value={motionOf(wish.motion)} onPick={motion => changeAndPlay({ motion })}
              options={Object.entries(motions).map(([id, label]) => ({
                id, label: <MotionLabel id={id} label={label} on={id === motionOf(wish.motion)} />
              }))} /></div></>}
        </section>

        <section className="step">
          <h2><span className="num">3</span>Send it</h2>
          <div className="field">
            <label htmlFor="note">WhatsApp message</label>
            {!many && <Picks name="note-lang" label="WhatsApp message language" value={noteLang} options={languages}
              onPick={lang => change({ noteLang: lang, note: null },
                wish.note ? { text: 'Your WhatsApp message was replaced.', undo: { note: wish.note, noteLang: wish.noteLang } } : null)} />}
            <textarea id="note" dir="auto" maxLength={300} value={note} onChange={e => change({ note: e.target.value })} />
            <div className="under"><span>They see this in the chat. The link is added below it.</span></div>
          </div>
          <div className="send">
            <WhatsAppButton id="whatsapp" className="btn" data-send href={sendHref} onClick={send}><Plane />Send on WhatsApp</WhatsAppButton>
            <button id="copy" className="btn line" type="button" onClick={copy}>Copy link</button>
          </div>
          <div id="status" role="status">{status && <>
            {status.text}{' '}
            {status.undo && <button type="button" className="undo" onClick={() => change(status.undo!)}>Undo</button>}
            {status.link && <input ref={linkBox} type="text" readOnly aria-label="Your link" value={status.link} />}
          </>}</div>
          {kind.season && <p className="small-print">They see a countdown until 12.00 midnight on 1 January where they are, then your wish. The link stops working after 1 January.</p>}
          <p className="small-print">Anyone who has the link can read the names and the message.</p>
        </section>
      </fieldset>
    </main>

    <div className="bar">
      <button id="see" className="btn line" type="button" onClick={() => { setFull(true); show(true); }}>Preview</button>
      {locked
        ? <button className="btn" type="button" disabled={gate.user === undefined} onClick={() => gate.setAsking('login')}>Sign in</button>
        : <WhatsAppButton className="btn" data-send href={sendHref} onClick={send}>Send on WhatsApp</WhatsAppButton>}
    </div>
  </>;
}

// The button itself shows the movement when picked, because on a phone the preview may be off the screen.
function MotionLabel({ id, label, on }: { id: string; label: string; on: boolean }) {
  const el = useRef<HTMLSpanElement>(null), first = useRef(true);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setPlaying(on);
  }, [on]);
  useEffect(() => { if (playing && el.current) timeWords(el.current, id, 0, byLetter(id) ? .07 : .15); }, [playing, id]);
  return <span ref={el} className={playing ? 'play' : undefined} data-motion={id}><Words letters={byLetter(id)}>{label}</Words></span>;
}
