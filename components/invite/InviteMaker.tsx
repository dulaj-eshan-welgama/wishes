'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { api, ApiError, messageOf, photoUrl, shrink, type Saved } from '@/lib/api';
import { isArt, weddingArt } from '@/lib/art';
import { blank, clean, eventOf, events, hasCouple, letterings, limits, missing, themes, type Invite, type Kind, type Part } from '@/lib/invite';
import { inviteWords } from '@/lib/invite-words';
import { known } from '@/lib/wish';
import { scenes } from '@/scenes';
import { DesignLabel } from '../DesignLabel';
import { Picks } from '../Picks';
import { AuthForm } from './AuthForm';

type Pic = { id?: string; url: string; blob?: Blob };
type Field = keyof Invite;

// Designs for invitations, and which of them suit each event, best first. Wedding websites use the 2D ones only.
const DESIGNS: Record<string, string> = {
  'flower-heart': 'Araliya heart', 'wedding-lamp': 'Oil lamp', 'wedding-rings': 'Rings', 'popup-card': 'Pop-up card', 'wedding-cake': 'Wedding cake',
  'heart-ring': 'Heart ring', couple: 'Couple', 'birthday-cake': 'Birthday cake', 'party-balloons': 'Balloons', 'birthday-gift': 'Gift',
  'graduation-caps': 'Graduation caps', diploma: 'Diploma', 'graduation-owl': 'Owl'
};
const FLAT = Object.keys(weddingArt);
const COUPLE = [...FLAT, 'flower-heart', 'wedding-lamp', 'wedding-rings', 'popup-card', 'wedding-cake', 'heart-ring', 'couple'];
const PARTY = ['birthday-cake', 'party-balloons', 'birthday-gift', 'flower-heart'];
const FOR: Record<string, string[]> = {
  birthday: PARTY, party: ['party-balloons', 'birthday-gift', 'flower-heart'], house: ['wedding-lamp', 'flower-heart', 'party-balloons'],
  graduation: ['graduation-caps', 'diploma', 'graduation-owl', 'party-balloons']
};
const designsFor = (event: string) => FOR[event] || COUPLE;
// A 2D design brings the colour and lettering it was drawn for.
const wear = (design: string): Partial<Invite> => (isArt(design) ? { design, theme: weddingArt[design].theme, letters: weddingArt[design].letters } : { design });

// What the preview shows until people write their own.
const sample: Partial<Invite> = {
  one: 'Nethmi', two: 'Kasun', title: 'Senuri is turning 5', date: '2027-08-20', place: 'Cinnamon Lakeside', address: 'Colombo 02'
};
const firstParts: Part[] = [{ name: 'Poruwa ceremony', time: '09:30', place: '' }, { name: 'Lunch', time: '12:30', place: '' }, { name: 'Going away', time: '16:00', place: '' }];

export function InviteMaker({ kind }: { kind: Kind }) {
  const KEY = 'invite-draft-' + kind, wedding = kind === 'wedding';
  const [invite, setInvite] = useState<Invite>({ ...blank, kind, ...wear(FLAT[0]), parts: wedding ? firstParts : [] });
  const [pics, setPics] = useState<Pic[]>([]);
  const [old, setOld] = useState('');              // the 3D design of a wedding website made before they were 2D
  const [id, setId] = useState('');                // set when changing an invitation that is already online
  const [opened, setOpened] = useState(false);
  const [ready, setReady] = useState(0);
  const [full, setFull] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [photoProblem, setPhotoProblem] = useState('');
  const [asking, setAsking] = useState(false);
  const [loading, setLoading] = useState(true);
  const frame = useRef<HTMLIFrameElement>(null), dialog = useRef<HTMLDialogElement>(null);

  const post = useCallback((data: object) => frame.current?.contentWindow?.postMessage({ app: 'invite', ...data }, location.origin), []);
  const show = (open: boolean, look?: string) => { setOpened(open); post({ open, look }); };

  useEffect(() => {
    const listen = (e: globalThis.MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.app === 'invite' && e.data.ready) setReady(n => n + 1); };
    addEventListener('message', listen);
    if (frame.current) frame.current.src = '/invite/#preview';
    const wanted = new URLSearchParams(location.search).get('id') || '';
    if (wanted) {
      api<Saved>('invites/' + wanted).then(s => {
        setId(wanted); setInvite(s.invite); if (wedding && !isArt(s.invite.design)) setOld(known(scenes, s.invite.design)); setPics(s.invite.photos.map(p => ({ id: p, url: photoUrl(p) }))); setLoading(false);
      }).catch(e => { if (e instanceof ApiError && e.status === 401) location.href = '/account/?next=' + encodeURIComponent(location.pathname + location.search); else { setProblem(messageOf(e)); setLoading(false); } });
    } else {
      try { const saved = localStorage.getItem(KEY); if (saved) { const draft = clean(JSON.parse(saved)); setInvite({ ...draft, ...(wedding && !isArt(draft.design) && wear(FLAT[0])), kind, photos: [] }); } } catch { /* start fresh */ }
      setLoading(false);
    }
    return () => removeEventListener('message', listen);
  }, [KEY, kind, wedding]);

  const previewKey = JSON.stringify([invite, pics.map(p => p.url)]);
  useEffect(() => {
    if (!ready) return;
    const [now, urls] = JSON.parse(previewKey) as [Invite, string[]];
    const filled = { ...now };
    for (const [k, v] of Object.entries(sample)) if (!now[k as Field]) Object.assign(filled, { [k]: v });
    if (now.place && !now.address) filled.address = '';
    post({ invite: filled, pics: urls });
  }, [previewKey, ready, post]);

  // look: the part of the preview to bring into view.
  function change(part: Partial<Invite>, look?: string) {
    const next = { ...invite, ...part };
    setInvite(next); setProblem('');
    if (!id) try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not kept */ }
    if (look && look !== 'cover' && look !== 'names') show(true, look); else if (look) show(false);
  }
  const setPart = (i: number, p: Partial<Part>) => change({ parts: invite.parts.map((old, n) => (n === i ? { ...old, ...p } : old)) }, 'parts');

  const need = tried ? missing(invite) : {};
  const invalid = (k: Field) => (need[k] ? { 'aria-invalid': true, 'aria-describedby': k + '-error' } : {});
  // One labelled box of the form.
  const box = (k: Field, label: string, look: string, more: { type?: string; placeholder?: string; rows?: number; hint?: ReactNode; min?: string } = {}) => {
    const { rows, hint, ...rest } = more;
    const same = { id: k, value: String(invite[k]), onChange: (e: { target: { value: string } }) => change({ [k]: e.target.value }, look), maxLength: (limits as Record<string, number>)[k], autoComplete: 'off', ...rest, ...invalid(k) };
    return <div className="field"><label htmlFor={k}>{label}</label>
      {rows ? <textarea rows={rows} {...same} /> : <input type="text" {...same} />}
      {need[k] && <p className="error" id={k + '-error'}>{need[k]}</p>}
      {hint && <div className="under"><span>{hint}</span></div>}</div>;
  };

  async function addPhotos(files: FileList | null) {
    setPhotoProblem('');
    const chosen = [...(files || [])], room = limits.photos - pics.length, added: Pic[] = [];
    for (const f of chosen.slice(0, room)) {
      try { const blob = await shrink(f); added.push({ blob, url: URL.createObjectURL(blob) }); } catch (e) { setPhotoProblem(messageOf(e)); }
    }
    if (chosen.length > room) setPhotoProblem(`You can add ${limits.photos} photos.`);
    if (added.length) { setPics(p => [...p, ...added].slice(0, limits.photos)); show(true, 'photos'); }
  }

  async function publish() {
    const first = Object.keys(missing(invite))[0];
    if (first) {
      setTried(true); setFull(false);
      const el = document.getElementById(first)!;
      el.focus({ preventScroll: true });
      return el.scrollIntoView({ block: 'center' });
    }
    setBusy(true); setProblem('');
    try {
      const { user } = await api<{ user: object | null }>('me');
      if (!user) { setAsking(true); setBusy(false); return; }
      const done = [...pics];
      for (const [i, p] of done.entries()) if (!p.id && p.blob) {
        done[i] = { ...p, id: (await api<{ id: string }>('photos', 'PUT', p.blob)).id };
        setPics([...done]);                         // a second try does not send it again
      }
      const body = { invite: { ...invite, photos: done.map(p => p.id) } };
      const saved = await api<{ id: string }>(id ? 'invites/' + id : 'invites', id ? 'PUT' : 'POST', body);
      try { localStorage.removeItem(KEY); } catch { /* nothing kept */ }
      location.href = `/account/?id=${saved.id}${id ? '' : '&new=1'}`;
    } catch (e) { setProblem(messageOf(e)); setBusy(false); }
  }
  useEffect(() => { if (asking) dialog.current?.showModal(); else dialog.current?.close(); }, [asking]);

  useEffect(() => {
    if (!full) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [full]);

  const couple = hasCouple(invite), designs = !wedding ? designsFor(eventOf(invite)) : old ? [...FLAT, old] : FLAT, flat = wedding && isArt(invite.design), mixed = designs.some(isArt) && designs.some(d => !isArt(d));
  const go = id ? 'Save changes' : wedding ? 'Publish the website' : 'Create the invitation';
  let step = 0;
  const heading = (s: string) => <h2><span className="num">{++step}</span>{s}</h2>;

  return <>
    <main className="wrap maker" id="make" aria-busy={loading}>
      <h1>{id ? 'Change your invitation' : wedding ? 'Make your wedding website' : 'Make an invitation'}</h1>

      <section id="preview-box" aria-label="Preview">
        <div className={full ? 'sticky full' : 'sticky'}>
          <div className="tools">
            <h2>Preview</h2>
            {!flat && <button type="button" onClick={() => show(!opened)}>{opened ? 'Show the cover' : 'Open it'}</button>}
            <button type="button" onClick={() => setFull(!full)}>{full ? 'Back to editing' : 'Full screen'}</button>
          </div>
          <div id="stage" className={flat && !full ? 'small' : undefined}><iframe ref={frame} title="Preview of your invitation" /></div>
        </div>
      </section>

      <div>
        <section className="step">
          {heading(wedding ? 'The couple' : 'The event')}
          {!wedding && <div className="field"><span className="label" id="event-label">What are you celebrating?</span>
            <Picks name="event" labelledBy="event-label" value={eventOf(invite)} options={Object.entries(events).map(([k, e]) => ({ id: k, label: e.label }))}
              onPick={event => {
                const fits = designsFor(event);
                change({ event, ...(!fits.includes(invite.design) && wear(fits[0])) }, 'cover');
              }} /></div>}
          {couple
            ? <div className="two">{box('one', 'First name', 'names', { placeholder: 'e.g. Nethmi' })}{box('two', 'Second name', 'names', { placeholder: 'e.g. Kasun' })}</div>
            : box('title', 'Headline', 'names', { placeholder: 'e.g. ' + events[eventOf(invite)].hint })}
          {box('message', 'Invitation message', 'message', { rows: 3, placeholder: couple ? 'e.g. With joy in our hearts, we invite you to celebrate our wedding day with us.' : 'e.g. Come hungry. There will be cake, games and a lot of noise.' })}
          {box('hosts', couple ? 'Families (optional)' : 'Hosts (optional)', 'message', { placeholder: couple ? 'e.g. Mr and Mrs Perera, Mr and Mrs Silva' : 'e.g. Amma and Thaththa' })}
        </section>

        <section className="step">
          {heading('Day and place')}
          <div className="two">{box('date', 'Date', 'day', { type: 'date' })}{box('time', 'Start time', 'day', { type: 'time' })}</div>
          <div className="two">{box('place', 'Place', 'place', { placeholder: 'e.g. Cinnamon Lakeside' })}{box('address', 'Address (optional)', 'place', { placeholder: 'e.g. 115 Sir Chittampalam A. Gardiner Mawatha, Colombo 02' })}</div>
          {box('map', 'Google Maps link (optional)', 'place', { placeholder: 'https://maps.app.goo.gl/…', hint: 'Without a link, the map button searches for the place and the address.' })}
          {wedding && <div className="field"><span className="label">Order of the day</span>
            {invite.parts.map((p, i) => (
              <div className="part" key={i}>
                <input type="time" aria-label={`Time of part ${i + 1}`} value={p.time} onChange={e => setPart(i, { time: e.target.value })} />
                <input type="text" aria-label={`Name of part ${i + 1}`} maxLength={60} value={p.name} onChange={e => setPart(i, { name: e.target.value })} />
                <button type="button" className="undo" aria-label={`Remove ${p.name || 'part ' + (i + 1)}`} onClick={() => change({ parts: invite.parts.filter((_, n) => n !== i) }, 'parts')}>Remove</button>
              </div>
            ))}
            {invite.parts.length < limits.parts && <button type="button" className="undo" onClick={() => change({ parts: [...invite.parts, { name: '', time: '', place: '' }] })}>Add a part</button>}
          </div>}
          <div className="two">{box('dress', 'What to wear (optional)', 'dress', { placeholder: 'e.g. Saree or formal wear' })}{box('phone', 'Phone for questions (optional)', 'reply', { type: 'tel', placeholder: 'e.g. 077 123 4567' })}</div>
        </section>

        {wedding && <section className="step">
          {heading('Photos and story')}
          <div className="field"><span className="label">Photos, up to {limits.photos}</span>
            <div className="pics">
              {pics.map((p, i) => <div key={p.url}><img src={p.url} alt={`Photo ${i + 1}`} /><button type="button" onClick={() => setPics(pics.filter(x => x !== p))}>Remove</button></div>)}
              {pics.length < limits.photos && <label className="add"><input type="file" accept="image/*" multiple onChange={e => { void addPhotos(e.target.files); e.target.value = ''; }} /><span>Add photos</span></label>}
            </div>
            {photoProblem && <p className="error" role="alert">{photoProblem}</p>}
            <div className="under"><span>The first photo is shown large, and WhatsApp shows it with the link.</span></div>
          </div>
          {box('story', 'Your story (optional)', 'story', { rows: 5, placeholder: 'e.g. We met in the library in our second year.' })}
        </section>}

        <section className="step">
          {heading('Design')}
          <Picks name="design" className="designs" label="Design" value={designs.includes(invite.design) ? invite.design : designs[0]} onPick={design => change(wear(design), 'cover')}
            options={designs.map(d => ({
              id: d, group: mixed ? (isArt(d) ? '2D designs' : wedding ? 'Your design until now' : '3D designs') : undefined,
              label: <DesignLabel design={d} label={isArt(d) ? weddingArt[d].label : DESIGNS[d]} theme={isArt(d) ? themes[weddingArt[d].theme] : undefined} />
            }))} />
          <div className="field"><span className="label" id="theme-label">Colour</span>
            <Picks name="theme" labelledBy="theme-label" value={known(themes, invite.theme)} onPick={theme => change({ theme })}
              options={Object.entries(themes).map(([t, { label, bg, button }]) => ({ id: t, label: <><i style={{ '--a': bg, '--b': button } as CSSProperties} />{label}</> }))} /></div>
          <div className="field"><span className="label" id="letter-label">Lettering</span>
            <Picks name="letter" labelledBy="letter-label" value={known(letterings, invite.letters)} onPick={letters => change({ letters }, 'cover')} options={Object.entries(letterings).map(([l, label]) => ({ id: l, label }))} /></div>
          <div className="field"><span className="label" id="lang-label">Language of the headings and buttons</span>
            <Picks name="lang" labelledBy="lang-label" value={known(inviteWords, invite.lang)} onPick={lang => change({ lang }, 'cover')} options={Object.entries(inviteWords).map(([l, w]) => ({ id: l, label: w.label }))} /></div>
        </section>

        <section className="step">
          {heading('Guest replies')}
          <label className="check"><input type="checkbox" checked={invite.reply} onChange={e => change({ reply: e.target.checked }, e.target.checked ? 'reply' : 'day')} /><span>Ask guests if they will come</span></label>
          {invite.reply && <div className="two">
            {box('replyBy', 'Reply by (optional)', 'reply', { type: 'date' })}
            <div className="field"><label htmlFor="most">Most people in one reply</label>
              <select id="most" value={invite.most} onChange={e => change({ most: Number(e.target.value) }, 'reply')}>{Array.from({ length: limits.most }, (_, i) => <option key={i}>{i + 1}</option>)}</select></div>
          </div>}
        </section>

        <div className="publish">
          <button className="btn" type="button" disabled={busy || loading} onClick={publish}>{busy ? 'Saving' : go}</button>
          {problem && <p className="error" role="alert">{problem}</p>}
          <p className="small-print">{id ? 'The link stays the same. Guests see the change the next time they open it.' : 'You get a link to send on WhatsApp. You can change the details later and the link stays the same.'}</p>
        </div>
      </div>
    </main>

    <div className="bar">
      <button className="btn line" type="button" onClick={() => { setFull(true); show(false); }}>Preview</button>
      <button className="btn" type="button" disabled={busy || loading} onClick={publish}>{busy ? 'Saving' : go}</button>
    </div>

    <dialog ref={dialog} onClose={() => setAsking(false)}>
      {asking && <>
        <button type="button" className="undo close" onClick={() => setAsking(false)}>Close</button>
        <AuthForm first="signup" onDone={() => { setAsking(false); void publish(); }} />
        <p className="small-print">Your account keeps your invitations and the replies.</p>
      </>}
    </dialog>
  </>;
}
