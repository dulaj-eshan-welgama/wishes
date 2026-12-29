'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, ApiError, inviteUrl, messageOf, type Counts, type Guest, type Saved, type User } from '@/lib/api';
import { events, eventOf, nameOf, repliesClosed } from '@/lib/invite';
import { sayDate } from '@/lib/invite-words';
import { inviteLinks } from '@/lib/nav';
import { whatsapp } from '@/lib/wish';
import { AuthForm } from './AuthForm';

const maker = (i: Saved) => (i.invite.kind === 'wedding' ? '/wedding-website/' : '/invitations/');
const kindName = (i: Saved) => (i.invite.kind === 'wedding' ? 'Wedding website' : events[eventOf(i.invite)].label + ' invitation');

// Sign in, the list of invitations, and the replies to one of them. The address says which: /account/?id=…
export function Account() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [query, setQuery] = useState<URLSearchParams | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setQuery(new URLSearchParams(location.search));
    api<{ user: User | null }>('me').then(r => setUser(r.user)).catch(e => setError(messageOf(e)));
  }, []);

  if (error) return <main className="wrap account"><h1>Your account</h1><p className="error" role="alert">{error}</p></main>;
  if (user === undefined || !query) return <main className="wrap account" aria-busy="true"><h1>Your account</h1></main>;
  if (!user || query.get('reset')) return (
    <main className="wrap account narrow">
      <h1>Your account</h1>
      <AuthForm reset={query.get('reset') || ''} onDone={u => {
        const next = query.get('next') || '';
        if (/^\/(?![/\\])/.test(next)) { location.href = next; return; }     // only addresses on this site
        if (query.get('reset')) { history.replaceState(null, '', '/account/'); setQuery(new URLSearchParams()); }
        setUser(u);
      }} />
    </main>
  );
  const id = query.get('id');
  return id
    ? <Replies id={id} fresh={query.has('new')} />
    : <List user={user} onLeave={() => setUser(null)} />;
}

function List({ user, onLeave }: { user: User; onLeave: () => void }) {
  const [invites, setInvites] = useState<(Saved & Counts)[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api<{ invites: (Saved & Counts)[] }>('invites').then(r => setInvites(r.invites)).catch(e => setError(messageOf(e))); }, []);
  return (
    <main className="wrap account">
      <div className="top"><h1>{inviteLinks.length || invites?.length ? 'My invitations' : 'My account'}</h1>
        <p>{user.email} <button type="button" className="undo" onClick={() => { api('logout', 'POST', {}).then(onLeave).catch(e => setError(messageOf(e))); }}>Sign out</button></p></div>
      {error && <p className="error" role="alert">{error}</p>}
      {invites?.length === 0 && <p>{inviteLinks.length ? 'You have not made an invitation yet.' : 'You are signed in, so you can make a wish.'}</p>}
      {invites && invites.length > 0 && <ul className="invites">{invites.map(i => (
        <li key={i.id}>
          <a href={'?id=' + i.id}><strong>{nameOf(i.invite)}</strong><span>{kindName(i)}, {sayDate(i.invite.date, 'en', true)}</span></a>
          <p>{i.invite.reply ? <><b>{i.people}</b> {i.people === 1 ? 'person' : 'people'} coming</> : 'Replies are off'}</p>
        </li>
      ))}</ul>}
      <div className="row">{inviteLinks.length
        ? inviteLinks.map((l, i) => <a key={l.href} className={i ? 'btn line' : 'btn'} href={l.href}>{l.href === '/invitations/' ? 'Make an invitation' : 'Make a wedding website'}</a>)
        : <a className="btn" href="/#occasions">Make a wish</a>}</div>
    </main>
  );
}

const FILTERS: Record<string, [string, (g: Guest) => boolean]> = {
  all: ['Everyone', () => true], yes: ['Coming', g => g.answer === 'yes'], no: ['Not coming', g => g.answer === 'no'], wait: ['No reply yet', g => !g.answer]
};

function Replies({ id, fresh }: { id: string; fresh: boolean }) {
  const [data, setData] = useState<(Saved & { guests: Guest[] }) | null>(null);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const [filter, setFilter] = useState('all');
  const [names, setNames] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api<Saved & { guests: Guest[] }>('invites/' + id).then(d => { setData(d); setError(''); }).catch(e => setError(e instanceof ApiError && e.status === 401 ? 'You are signed out. Reload the page to sign in.' : messageOf(e))), [id]);
  useEffect(() => {
    void load();
    // New replies appear by themselves while the page is on the screen.
    const t = setInterval(() => { if (!document.hidden) void load(); }, 60_000), back = () => { if (!document.hidden) void load(); };
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', back); };
  }, [load]);

  if (!data) return <main className="wrap account"><h1>Guest replies</h1>{error && <p className="error" role="alert">{error}</p>}<p><a href="/account/">My invitations</a></p></main>;
  const { invite, guests, slug } = data, link = inviteUrl(slug), title = nameOf(invite);
  const coming = guests.filter(FILTERS.yes[1]), people = coming.reduce((n, g) => n + g.people, 0), count = (k: string) => guests.filter(FILTERS[k][1]).length;
  const text = (g?: Guest) => `${g ? `Dear ${g.name}, you` : 'You'} are invited: ${title}, ${sayDate(invite.date, 'en')}.\n${inviteUrl(slug, g?.code)}`;

  async function copy(what: string, done: string) {
    try { await navigator.clipboard.writeText(what); setSaid(done); } catch { setSaid('Copy this link: ' + what); }
  }
  // One guest on each line. A number at the end is how many seats they have: "Perera family, 4"
  async function add(e: FormEvent) {
    e.preventDefault();
    const list = names.split('\n').map(line => {
      const m = /^(.*?)[\s,:-]+(\d{1,2})\s*$/.exec(line);
      return m && m[1].trim() ? { name: m[1].trim(), seats: Number(m[2]) } : { name: line.trim(), seats: 1 };
    }).filter(g => g.name);
    if (!list.length) return setError('Write at least one name.');
    setBusy(true);
    try { await api(`invites/${id}/guests`, 'POST', { guests: list }); setNames(''); await load(); } catch (err) { setError(messageOf(err)); }
    setBusy(false);
  }
  async function remove(g: Guest) {
    if (!confirm(`Remove ${g.name} from the list?${g.answer ? ' Their reply is removed too.' : ''}`)) return;
    try { await api(`invites/${id}/guests/${g.id}`, 'DELETE'); await load(); } catch (e) { setError(messageOf(e)); }
  }
  async function removeAll() {
    if (!confirm(`Delete “${title}”? The link stops working and all replies are lost.`)) return;
    try { await api('invites/' + id, 'DELETE'); location.href = '/account/'; } catch (e) { setError(messageOf(e)); }
  }
  function download() {
    // A leading = + - or @ would run as a formula in Excel, so it gets a quote mark in front.
    const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [['Name', 'Reply', 'People', 'Seats', 'Message'], ...guests.map(g => [g.name, g.answer === 'yes' ? 'Coming' : g.answer === 'no' ? 'Not coming' : 'No reply yet', g.people, g.seats, g.note])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = slug + '-guests.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <main className="wrap account">
      <p><a href="/account/">My invitations</a></p>
      <div className="top"><h1>{title}</h1>
        <p><a href={maker(data) + '?id=' + id}>Change details</a> <a href={link} target="_blank" rel="noopener">See it as a guest</a></p></div>

      <section className="share">
        <h2>{fresh ? 'It is online. Send the link to your guests.' : 'Send it'}</h2>
        <p className="address">{link}</p>
        <div className="row">
          <a className="btn" href={whatsapp(text())} target="_blank" rel="noopener">Send on WhatsApp</a>
          <button type="button" className="btn line" onClick={() => copy(link, 'Link copied.')}>Copy link</button>
        </div>
        <p role="status">{said}</p>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      {invite.reply && <>
        <section aria-labelledby="replies">
          <h2 id="replies">Guest replies</h2>
          <dl className="counts">
            <div className="main"><dt>{people === 1 ? 'person coming' : 'people coming'}</dt><dd>{people}</dd></div>
            <div><dt>accepted</dt><dd>{coming.length}</dd></div>
            <div><dt>can’t come</dt><dd>{count('no')}</dd></div>
            <div><dt>no reply yet</dt><dd>{count('wait')}</dd></div>
            <div><dt>times opened</dt><dd>{data.views}</dd></div>
          </dl>
          {repliesClosed(invite) && <p>Replies are closed because the last day has passed. To open them again, change the reply date.</p>}
        </section>

        <section aria-labelledby="guests">
          <div className="top"><h2 id="guests">Guests</h2>{guests.length > 0 && <p><button type="button" className="undo" onClick={download}>Download for Excel</button></p>}</div>
          {guests.length > 0 && <div className="row filters">{Object.entries(FILTERS).map(([k, [label]]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{label} {count(k)}</button>))}</div>}
          {guests.length === 0 && <p>Replies appear here as soon as guests send them.</p>}
          <ul className="guests">{guests.filter(FILTERS[filter][1]).map(g => (
            <li key={g.id}>
              <div><strong>{g.name}</strong>{g.note && <q>{g.note}</q>}</div>
              <p className={'state ' + (g.answer || '')}>{g.answer === 'yes' ? `Coming, ${g.people}${g.listed ? ' of ' + g.seats : ''}` : g.answer === 'no' ? 'Not coming' : g.opened_at ? 'Opened, no reply yet' : 'Not opened yet'}</p>
              <div className="acts">
                {!!g.listed && !g.answer && <><a href={whatsapp(text(g))} target="_blank" rel="noopener">Send</a>
                  <button type="button" className="undo" onClick={() => copy(inviteUrl(slug, g.code), `Link for ${g.name} copied.`)}>Copy link</button></>}
                <button type="button" className="undo" aria-label={'Remove ' + g.name} onClick={() => remove(g)}>Remove</button>
              </div>
            </li>
          ))}</ul>
          <form onSubmit={add} className="add-guests">
            <h3>Invite guests by name</h3>
            <div className="field"><label htmlFor="names">One guest or family on each line</label>
              <textarea id="names" rows={4} placeholder={'Perera family, 4\nDilani'} value={names} onChange={e => setNames(e.target.value)} />
              <div className="under"><span>Each gets their own link with their name on it. A number after the name sets their seats.</span></div></div>
            <button className="btn line" disabled={busy}>{busy ? 'Adding' : 'Add guests'}</button>
          </form>
        </section>
      </>}
      <p className="end"><button type="button" className="undo" onClick={removeAll}>Delete this invitation</button></p>
    </main>
  );
}
