'use client';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { api, ApiError, photoUrl, type Visitor } from '@/lib/api';
import { art, isArt, pictureOf } from '@/lib/art';
import { clean, hasCouple, mapLink, nameOf, repliesClosed, startOf, themes, type Invite } from '@/lib/invite';
import { fill, inviteWords, sayDate, sayTime, type InviteWords } from '@/lib/invite-words';
import { known } from '@/lib/wish';
import { scenes } from '@/scenes';
import { DesignView } from '../DesignView';
import { Moonstone } from './Moonstone';

type Shown = { slug: string; invite: Invite; guest: Visitor | null; pics?: string[] };
const MINE = 'wishes-reply-';                    // where this device remembers the reply it sent

// The page guests open. It shows a cover with the design, then everything about the day.
// Wedding websites have a drawn cover and show everything at once. Invitation cards, and wedding
// websites made with a 3D design, wait for a tap on the cover.
// The form shows the same page as its live preview.
export function InviteView() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [lost, setLost] = useState('');
  const [preview, setPreview] = useState(false);
  const [tapped, setOpen] = useState(false);
  const details = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (parent !== self && location.hash === '#preview') {
      setPreview(true);
      const listen = (e: MessageEvent) => {
        if (e.origin !== location.origin || e.source !== parent || e.data?.app !== 'invite') return;
        if (e.data.invite) setShown({ slug: '', invite: clean(e.data.invite), guest: null, pics: e.data.pics });
        if (typeof e.data.open === 'boolean') { setOpen(e.data.open); if (!e.data.open) scrollTo(0, 0); }
        // Shows the part being filled in.
        if (e.data.look) requestAnimationFrame(() => document.getElementById('p-' + e.data.look)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      };
      addEventListener('message', listen);
      parent.postMessage({ app: 'invite', ready: true }, location.origin);
      return () => removeEventListener('message', listen);
    }
    const slug = location.pathname.split('/').filter(Boolean)[1] || '';
    let code = new URLSearchParams(location.search).get('g') || '', own = '';
    try { own = localStorage.getItem(MINE + slug) || ''; } catch { /* storage is off */ }
    const start = async () => {
      const inside = document.getElementById('invite-data');
      let data: Shown | null = inside ? JSON.parse(inside.textContent!) : null;
      // Without their own link, a guest who has already replied from this device sees that reply.
      if (!data || (!data.guest && own)) { code = code || own; data = await api<Shown>(`i/${slug}${code && '?g=' + code}`); }
      setShown({ ...data, invite: clean(data.invite) });
      void api(`i/${slug}/open`, 'POST', { code }).catch(() => { /* only a counter */ });
    };
    start().catch(e => setLost(e instanceof ApiError && e.status !== 404 ? e.message : 'lost'));
  }, []);

  const invite = shown?.invite, lang = invite ? known(inviteWords, invite.lang) : 'en', w = inviteWords[lang];
  const theme = themes[known(themes, invite?.theme || '')];
  const title = invite && nameOf(invite);
  useEffect(() => {
    if (!title) return;
    document.documentElement.lang = lang;
    document.title = title;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.bg);
  }, [title, lang, theme]);

  if (lost) return <main className="lost"><h1>{w.lost}</h1><p>{lost === 'lost' ? w.lostWhy : lost}</p></main>;
  if (!shown || !invite) return <div className="wait" role="status" aria-label="Opening"><i /><i /><i /></div>;

  const design = known({ ...scenes, ...art }, invite.design), site = invite.kind === 'wedding' && isArt(design), open = site || tapped;
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });   // the flowers bloom on the cover, the other designs open with the invitation
  const couple = hasCouple(invite), pics = shown.pics || invite.photos.map(photoUrl), guest = shown.guest;
  const look = { '--bg': theme.bg, '--glow': theme.glow, '--ink': theme.ink, '--button': theme.button, '--button-ink': theme.buttonInk,
    ...(site && { '--line-art': `url(/images/${design}-line.svg)` }) };
  const calendar = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: nameOf(invite), location: [invite.place, invite.address].filter(Boolean).join(', '), ctz: 'Asia/Colombo', dates: calendarDates(invite)
  });

  return (
    <div className={`invite ${invite.kind} letters-${invite.letters}${open ? ' open' : ''}${site ? ' site ' + design : ''}`} lang={lang} style={look as CSSProperties}>
      <div className="backdrop" />
      <header className="cover" id="p-cover">
        {site ? <img className="scene" src={pictureOf(design)} alt="" /> : <DesignView design={design} theme={theme} open={open || design === 'flower-heart'} />}
        <div className="cover-text">
          {guest && <p className="dear">{fill(w.dear, { name: guest.name })}</p>}
          <p className="lead">{w.invites}</p>
          <h1 id="p-names">{couple
            ? <><span>{invite.one || '…'}</span> <small>{w.and}</small> <span>{invite.two || '…'}</span></>
            : invite.title || '…'}</h1>
          {invite.date && <p className="when">{sayDate(invite.date, lang)}</p>}
          {!open && <button className="btn" onClick={() => {
            setOpen(true);
            if (!preview) setTimeout(() => {
              details.current?.focus({ preventScroll: true });
              details.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
            }, 2200);
          }}>{w.open}</button>}
          {open && invite.kind === 'wedding' && <Countdown invite={invite} w={w} />}
          {site && invite.reply && <button className="btn" onClick={() => jump('p-reply')}>{w.ask}</button>}
        </div>
      </header>

      {open && (
        <div className="details" ref={details} tabIndex={-1}>
          {(invite.message || invite.hosts) && (
            <section className="words" id="p-message">
              {invite.message && <p className="message">{invite.message}</p>}
              {invite.hosts && <p className="hosts">{invite.hosts}</p>}
            </section>
          )}
          {pics[0] && <img className="photo" id="p-photos" src={pics[0]} alt={nameOf(invite)} />}

          <section className="facts" id="p-day">
            {invite.date && <div>
              <h2>{w.day}</h2>
              <p className="big">{sayDate(invite.date, lang)}</p>
              {invite.time && <p>{sayTime(invite.time, lang)}</p>}
              <a href={calendar} target="_blank" rel="noopener">{w.calendar}</a>
            </div>}
            {invite.place && <div id="p-place">
              <h2>{w.place}</h2>
              <p className="big">{invite.place}</p>
              {invite.address && <p>{invite.address}</p>}
              <a href={mapLink(invite)} target="_blank" rel="noopener">{w.map}</a>
            </div>}
            {invite.dress && <div id="p-dress"><h2>{w.dress}</h2><p className="big">{invite.dress}</p></div>}
          </section>

          {invite.parts.some(p => p.name) && (
            <section className="programme" id="p-parts">
              <h2>{w.programme}</h2>
              <ol>{invite.parts.filter(p => p.name).map((p, i) => (
                <li key={i}><time>{sayTime(p.time, lang)}</time><div><strong>{p.name}</strong>{p.place && <span>{p.place}</span>}</div></li>
              ))}</ol>
            </section>
          )}

          {invite.story && <section className="story" id="p-story"><h2>{w.story}</h2><p>{invite.story}</p></section>}
          {pics.length > 1 && <section className={'photos n' + (pics.length - 1)} aria-label={w.photos}>
            {pics.slice(1).map(src => <img key={src} src={src} alt="" loading="lazy" />)}
          </section>}

          {invite.reply && <Reply key={guest?.code} shown={shown} w={w} lang={lang} preview={preview} />}

          <footer>
            {invite.phone && <p><a className="call" href={'tel:' + invite.phone.replace(/ /g, '')}>{w.call}: {invite.phone}</a></p>}
            {!site || design === 'kandyan-couple' ? <Moonstone /> : <div className="line-art" />}
            <div className="made"><a href="/" target={preview ? '_blank' : undefined}>Made with Wishes</a></div>
          </footer>
        </div>
      )}
    </div>
  );
}

function calendarDates(i: Invite) {
  if (!i.date) return '';
  const day = i.date.replace(/-/g, '');
  if (!i.time) {
    const next = new Date(Date.parse(i.date) + 86400_000).toISOString().slice(0, 10).replace(/-/g, '');
    return `${day}/${next}`;
  }
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
  return `${stamp(startOf(i))}/${stamp(startOf(i) + 4 * 3600_000)}`;
}

function Countdown({ invite, w }: { invite: Invite; w: InviteWords }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 20_000); return () => clearInterval(t); }, []);
  if (!invite.date) return null;
  const left = startOf(invite) - now, sriLankanDay = new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10);
  if (left <= 0) return sriLankanDay === invite.date ? <p className="today">{w.today}</p> : null;
  const min = Math.floor(left / 60_000);
  return (
    <dl className="countdown">
      {([[Math.floor(min / 1440), w.days], [Math.floor(min / 60) % 24, w.hours], [min % 60, w.minutes]] as const)
        .map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

function Reply({ shown, w, lang, preview }: { shown: Shown; w: InviteWords; lang: string; preview: boolean }) {
  const { invite, slug } = shown;
  const [guest, setGuest] = useState(shown.guest);
  const [editing, setEditing] = useState(!shown.guest?.answer);
  const [answer, setAnswer] = useState<string | null>(guest?.answer || null);
  const [people, setPeople] = useState(guest?.people || 1);
  const [name, setName] = useState(guest?.name || '');
  const [note, setNote] = useState(guest?.note || '');
  const [state, setState] = useState<'' | 'sending' | 'needName' | 'needAnswer' | 'failed' | 'closed'>('');
  const most = guest?.seats ?? invite.most, by = invite.replyBy, listed = !!shown.guest && !!new URLSearchParams(location.search).get('g');
  const closed = !preview && (state === 'closed' || repliesClosed(invite));

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!answer) return setState('needAnswer');
    if (!name.trim()) { setState('needName'); return document.getElementById('reply-name')?.focus(); }
    if (preview) return;
    setState('sending');
    try {
      const website = new FormData(e.currentTarget).get('website');
      const done = await api<{ guest: Visitor | null }>(`i/${slug}/reply`, 'POST', { code: guest?.code, answer, people, name, note, website });
      if (done.guest) {
        setGuest(done.guest);
        if (!listed) try { localStorage.setItem(MINE + slug, done.guest.code); } catch { /* they can still reply, but not change it later */ }
      }
      setEditing(false); setState('');
    } catch (err) { setState(err instanceof ApiError && err.status === 403 ? 'closed' : 'failed'); }
  }

  if (!editing && guest?.answer) return (
    <section className="reply" id="p-reply" role="status">
      <h2>{guest.answer === 'yes' ? fill(w.thanksYes, { n: guest.people }) : w.thanksNo}</h2>
      {!closed && <button className="link" onClick={() => setEditing(true)}>{w.change}</button>}
    </section>
  );
  if (closed) return <section className="reply" id="p-reply"><h2>{w.closed}</h2></section>;
  return (
    <section className="reply" id="p-reply">
      <h2>{w.ask}</h2>
      {listed && <p>{guest!.seats > 1 ? fill(w.seats, { n: guest!.seats }) : w.seat}</p>}
      {by && <p>{fill(w.by, { date: sayDate(by, lang, true) })}</p>}
      <form onSubmit={send} noValidate>
        <div className="answers" role="radiogroup" aria-label={w.ask}>
          {(['yes', 'no'] as const).map(a => (
            <label key={a}><input type="radio" name="answer" value={a} checked={answer === a} onChange={() => { setAnswer(a); setState(''); }} /><span>{w[a]}</span></label>
          ))}
        </div>
        {state === 'needAnswer' && <p className="error" role="alert">{w.needAnswer}</p>}
        {!listed && <>
          <label htmlFor="reply-name">{w.name}</label>
          <input id="reply-name" type="text" maxLength={80} autoComplete="name" value={name} onChange={e => { setName(e.target.value); if (state === 'needName') setState(''); }}
            aria-invalid={state === 'needName' || undefined} aria-describedby={state === 'needName' ? 'reply-name-error' : undefined} />
          {state === 'needName' && <p className="error" id="reply-name-error">{w.needName}</p>}
        </>}
        {answer === 'yes' && most > 1 && <div className="count">
          <span id="count-label">{w.people}</span>
          <div role="group" aria-labelledby="count-label">
            <button type="button" aria-label="−1" disabled={people <= 1} onClick={() => setPeople(people - 1)}>−</button>
            <output aria-live="polite">{people}</output>
            <button type="button" aria-label="+1" disabled={people >= most} onClick={() => setPeople(people + 1)}>+</button>
          </div>
        </div>}
        <label htmlFor="reply-note">{w.note}</label>
        <textarea id="reply-note" rows={2} maxLength={300} value={note} onChange={e => setNote(e.target.value)} />
        <input className="trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? w.sending : w.send}</button>
        {state === 'failed' && <p className="error" role="alert">{w.failed}</p>}
      </form>
    </section>
  );
}
