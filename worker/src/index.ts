import { isArt } from '../../lib/art';
import { clean, eventOf, hasCouple, missing, nameOf, repliesClosed, limits, type Invite } from '../../lib/invite';
import { googlePerson } from './google';
import { schema } from './schema';

const DAY = 86400_000, SESSION_DAYS = 60;
const MAX = { invites: 30, guests: 1000, photo: 600_000, json: 60_000 };

class Problem extends Error { constructor(public status: number, message: string) { super(message); } }
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store', ...headers } });

const LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';    // 32 of them, without the look-alikes l, o, 0 and 1
const random = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => LETTERS[b % 32]).join('');
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const same = (a: string, b: string) => {
  const [x, y] = [a, b].map(s => new TextEncoder().encode(s));
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
};

type Body = Record<string, unknown>;
type User = { id: string; email: string; name: string };
type InviteRow = { id: string; slug: string; data: string; views: number; created_at: number; updated_at: number };
type Guest = { id: string; code: string; name: string; seats: number; listed: number; answer: 'yes' | 'no' | null; people: number; note: string; opened_at: number | null; replied_at: number | null };

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v: unknown, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(v)) || min));

// ---- Accounts ----

// The browser stretches the password (600,000 rounds, see lib/api.ts) and sends only the result, 64 hex digits.
// It is as hard to guess as the stretched password, so one salted hash is enough here,
// and it stays within the 10 ms that Cloudflare's free plan gives each request.
const keyOf = (b: Body) => {
  const key = str(b.key, 64);
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Problem(400, 'Enter your password.');
  return key;
};
const emailOf = (b: Body) => {
  const email = str(b.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Problem(400, 'Enter a full email address, like name@gmail.com.');
  return email;
};

const cookie = (request: Request, value: string, seconds: number) =>
  `wishes=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
const tokenOf = (request: Request) => /(?:^|;\s*)wishes=([a-z0-9]{40})(?:;|$)/.exec(request.headers.get('Cookie') || '')?.[1];

async function signIn(request: Request, env: Env, user: User) {
  const token = random(40), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND until < ?').bind(user.id, now),
    env.DB.prepare('INSERT INTO sessions (token, user_id, until) VALUES (?, ?, ?)').bind(await sha(token), user.id, now + SESSION_DAYS * DAY)
  ]);
  return json({ user: { email: user.email, name: user.name } }, 200, { 'Set-Cookie': cookie(request, token, SESSION_DAYS * 86400) });
}

async function currentUser(request: Request, env: Env) {
  const token = tokenOf(request);
  if (!token) return null;
  return env.DB.prepare('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.until > ?')
    .bind(await sha(token), Date.now()).first<User>();
}
async function mustSignIn(request: Request, env: Env) {
  const user = await currentUser(request, env);
  if (!user) throw new Problem(401, 'Sign in first.');
  return user;
}

async function signup(request: Request, env: Env, b: Body) {
  const email = emailOf(b), key = keyOf(b), name = str(b.name, 60) || email.split('@')[0];
  const user = { id: random(16), email, name }, salt = random(24);
  const made = await env.DB.prepare('INSERT INTO users (id, email, name, salt, hash, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING')
    .bind(user.id, email, name, salt, await sha(salt + key), Date.now()).run();
  if (!made.meta.changes) throw new Problem(409, 'This email already has an account. Sign in instead.');
  return signIn(request, env, user);
}

async function login(request: Request, env: Env, b: Body) {
  const email = emailOf(b), key = keyOf(b), now = Date.now();
  const row = await env.DB.prepare('SELECT id, email, name, salt, hash, locked_until FROM users WHERE email = ?').bind(email)
    .first<User & { salt: string; hash: string; locked_until: number }>();
  if (row && row.locked_until > now) throw new Problem(429, 'Too many wrong passwords. Try again in 10 minutes.');
  if (row && !row.hash) throw new Problem(401, 'This account uses Google. Press "Continue with Google" to sign in.');
  if (!row || !same(await sha(row.salt + key), row.hash)) {
    if (row) await env.DB.prepare('UPDATE users SET locked_until = CASE WHEN fails >= 9 THEN ? ELSE 0 END, fails = CASE WHEN fails >= 9 THEN 0 ELSE fails + 1 END WHERE id = ?')
      .bind(now + 600_000, row.id).run();
    throw new Problem(401, 'The email or the password is wrong.');
  }
  await env.DB.prepare('UPDATE users SET fails = 0, locked_until = 0 WHERE id = ? AND fails > 0').bind(row.id).run();
  return signIn(request, env, row);
}

async function google(request: Request, env: Env, b: Body) {
  const person = await googlePerson(str(b.credential, 5000), env);
  if (!person) throw new Problem(401, 'Google could not sign you in. Try again.');
  const { sub, email, name, proven } = person;
  const linked = () => env.DB.prepare('SELECT u.id, u.email, u.name FROM google g JOIN users u ON u.id = g.user_id WHERE g.sub = ?').bind(sub).first<User>();
  const known = await linked();
  if (known) return signIn(request, env, known);

  const old = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first<{ id: string }>();
  if (old) {
    if (!proven || await env.DB.prepare('SELECT 1 FROM google WHERE user_id = ?').bind(old.id).first())
      throw new Problem(409, 'This email already has an account. Sign in with your password instead.');
    // Nobody checked the email when this account was made, so someone else may have made it.
    // Google proves whose email it is: from now on only that person gets in.
    await env.DB.batch([
      env.DB.prepare('INSERT INTO google (sub, user_id) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(sub, old.id),
      env.DB.prepare("UPDATE users SET salt = '', hash = '', reset_code = NULL, reset_until = NULL, fails = 0, locked_until = 0 WHERE id = ?").bind(old.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(old.id)
    ]);
  } else {
    const id = random(16);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id, email, name, salt, hash, created_at) VALUES (?, ?, ?, '', '', ?) ON CONFLICT(email) DO NOTHING")
        .bind(id, email, name.slice(0, 60) || email.split('@')[0], Date.now()),
      env.DB.prepare('INSERT INTO google (sub, user_id) SELECT ?, id FROM users WHERE id = ? ON CONFLICT DO NOTHING').bind(sub, id)
    ]);
  }
  const user = await linked();
  if (!user) throw new Problem(409, 'This email already has an account. Try again.');
  return signIn(request, env, user);
}

// The code comes from the site owner. The README says how to make one.
async function reset(request: Request, env: Env, b: Body) {
  const code = str(b.code, 64), key = keyOf(b), email = emailOf(b), salt = random(24);
  const user = code && await env.DB.prepare(`UPDATE users SET salt = ?, hash = ?, reset_code = NULL, reset_until = NULL, fails = 0, locked_until = 0
    WHERE email = ? AND reset_code = ? AND reset_until > ? RETURNING id, email, name`)
    .bind(salt, await sha(salt + key), email, code, Date.now() / 1000).first<User>();
  if (!user) throw new Problem(400, 'This link has expired, or the email is not the one it was made for.');
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();
  return signIn(request, env, user);
}

// ---- Invitations ----

const COUNTS = `
  COALESCE(SUM(CASE WHEN g.answer = 'yes' THEN g.people END), 0) AS people,
  COUNT(CASE WHEN g.answer = 'yes' THEN 1 END) AS accepted,
  COUNT(CASE WHEN g.answer = 'no' THEN 1 END) AS declined,
  COUNT(CASE WHEN g.id IS NOT NULL AND g.answer IS NULL THEN 1 END) AS waiting`;

const shown = ({ data, ...row }: InviteRow) => ({ ...row, invite: clean(JSON.parse(data)) });

function checked(b: Body) {
  const invite = clean(b.invite), first = Object.values(missing(invite))[0];
  if (first) throw new Problem(400, first);
  return invite;
}
const slugFor = (i: Invite) => {
  const name = nameOf(i).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
  return (name ? name + '-' : '') + random(5);
};

async function own(env: Env, user: User, id: string) {
  const row = await env.DB.prepare('SELECT id, slug, data, views, created_at, updated_at FROM invites WHERE id = ? AND user_id = ?').bind(id, user.id).first<InviteRow>();
  if (!row) throw new Problem(404, 'This invitation is not in your account.');
  return row;
}

async function listInvites(env: Env, user: User) {
  const { results } = await env.DB.prepare(`SELECT i.id, i.slug, i.data, i.views, i.created_at, i.updated_at, ${COUNTS}
    FROM invites i LEFT JOIN guests g ON g.invite_id = i.id WHERE i.user_id = ? GROUP BY i.id ORDER BY i.created_at DESC`).bind(user.id).all<InviteRow>();
  return json({ invites: results.map(shown) });
}

async function createInvite(env: Env, user: User, b: Body) {
  const invite = checked(b), id = random(16), slug = slugFor(invite), now = Date.now();
  const made = await env.DB.prepare(`INSERT INTO invites (id, user_id, slug, data, created_at, updated_at)
    SELECT ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM invites WHERE user_id = ?) < ?`)
    .bind(id, user.id, slug, JSON.stringify(invite), now, now, user.id, MAX.invites).run();
  if (!made.meta.changes) throw new Problem(400, `An account can hold ${MAX.invites} invitations. Delete an old one first.`);
  return json({ id, slug }, 201);
}

const dropPhotos = (env: Env, ids: string[]) => Promise.all(ids.map(id => env.PHOTOS.delete(id)));

async function oneInvite(request: Request, env: Env, ctx: ExecutionContext, user: User, id: string, b: Body) {
  const row = await own(env, user, id);
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, code, name, seats, listed, answer, people, note, opened_at, replied_at FROM guests WHERE invite_id = ? ORDER BY COALESCE(replied_at, 0) DESC, created_at, rowid')
      .bind(id).all<Guest>();
    return json({ ...shown(row), guests: results });
  }
  // A photo belongs to this account only if it was uploaded from it, so nobody can delete another person's.
  const mine = async (ids: string[]) => {
    const kept = await Promise.all(ids.map(async p => {
      const { value, metadata } = await env.PHOTOS.getWithMetadata<{ user: string }>(p, 'stream');
      await value?.cancel();
      return metadata?.user === user.id ? p : '';
    }));
    return kept.filter(Boolean);
  };
  const before = clean(JSON.parse(row.data)).photos;
  if (request.method === 'PUT') {
    const invite = checked(b);
    await env.DB.prepare('UPDATE invites SET data = ?, updated_at = ? WHERE id = ?').bind(JSON.stringify(invite), Date.now(), id).run();
    ctx.waitUntil(mine(before.filter(p => !invite.photos.includes(p))).then(p => dropPhotos(env, p)));
    return json({ id, slug: row.slug });
  }
  await env.DB.batch([
    env.DB.prepare('DELETE FROM guests WHERE invite_id = ?').bind(id),
    env.DB.prepare('DELETE FROM invites WHERE id = ?').bind(id)
  ]);
  ctx.waitUntil(mine(before).then(p => dropPhotos(env, p)));
  return json({ ok: true });
}

async function addGuests(env: Env, user: User, id: string, b: Body) {
  await own(env, user, id);
  const list = (Array.isArray(b.guests) ? b.guests : []).slice(0, 300)
    .map((g: Body) => ({ name: str(g?.name, 80), seats: int(g?.seats, 1, limits.most) })).filter(g => g.name);
  if (!list.length) throw new Problem(400, 'Write at least one name.');
  const { n } = (await env.DB.prepare('SELECT COUNT(*) AS n FROM guests WHERE invite_id = ?').bind(id).first<{ n: number }>())!;
  if (n + list.length > MAX.guests) throw new Problem(400, `An invitation can have ${MAX.guests} guests.`);
  const add = env.DB.prepare('INSERT INTO guests (id, invite_id, code, name, seats, listed, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)'), now = Date.now();
  await env.DB.batch(list.map(g => add.bind(random(16), id, random(10), g.name, g.seats, now)));
  return json({ added: list.length }, 201);
}

async function removeGuest(env: Env, user: User, id: string, guest: string) {
  await own(env, user, id);
  await env.DB.prepare('DELETE FROM guests WHERE id = ? AND invite_id = ?').bind(guest, id).run();
  return json({ ok: true });
}

// ---- What guests see and send ----

async function findPublic(env: Env, slug: string, code: string) {
  const row = await env.DB.prepare('SELECT id, slug, data FROM invites WHERE slug = ?').bind(slug).first<{ id: string; slug: string; data: string }>();
  if (!row) return null;
  const guest = code ? await env.DB.prepare('SELECT code, name, seats, answer, people, note FROM guests WHERE invite_id = ? AND code = ?').bind(row.id, code)
    .first<Pick<Guest, 'code' | 'name' | 'seats' | 'answer' | 'people' | 'note'>>() : null;
  return { id: row.id, out: { slug: row.slug, invite: clean(JSON.parse(row.data)), guest } };
}
const codeIn = (v: unknown) => { const c = str(v, 10); return /^[a-z0-9]{10}$/.test(c) ? c : ''; };

async function guestCall(request: Request, env: Env, slug: string, action: string | undefined, url: URL, b: Body) {
  const code = codeIn(request.method === 'GET' ? url.searchParams.get('g') : b.code);
  const found = await findPublic(env, slug, code);
  if (!found) throw new Problem(404, 'This invitation was not found.');
  const { id, out } = found, now = Date.now();
  if (request.method === 'GET' && !action) return json(out);
  if (request.method !== 'POST') throw new Problem(405, 'Not allowed.');

  if (action === 'open') {
    await env.DB.batch([
      env.DB.prepare('UPDATE invites SET views = views + 1 WHERE id = ?').bind(id),
      env.DB.prepare('UPDATE guests SET opened_at = ? WHERE invite_id = ? AND code = ? AND opened_at IS NULL').bind(now, id, code)
    ]);
    return json({ ok: true });
  }
  if (action !== 'reply') throw new Problem(404, 'Not found.');
  if (!out.invite.reply || repliesClosed(out.invite)) throw new Problem(403, 'closed');
  if (b.answer !== 'yes' && b.answer !== 'no') throw new Problem(400, 'answer');
  const answer = b.answer, note = str(b.note, 300), name = str(b.name, 80);
  const people = answer === 'yes' ? int(b.people, 1, out.guest?.seats ?? out.invite.most) : 0;
  if (out.guest) {
    // People on the list keep the name their host gave them.
    await env.DB.prepare(`UPDATE guests SET answer = ?, people = ?, note = ?, replied_at = ?, opened_at = COALESCE(opened_at, ?),
      name = CASE WHEN listed = 1 OR ? = '' THEN name ELSE ? END WHERE invite_id = ? AND code = ?`)
      .bind(answer, people, note, now, now, name, name, id, code).run();
    return json({ guest: { ...out.guest, answer, people, note } });
  }
  if (!name) throw new Problem(400, 'name');
  if (b.website) return json({ guest: null });      // a box people cannot see: only robots fill it in
  const fresh = random(10);
  const made = await env.DB.prepare(`INSERT INTO guests (id, invite_id, code, name, seats, listed, answer, people, note, opened_at, replied_at, created_at)
    SELECT ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM guests WHERE invite_id = ?) < ?`)
    .bind(random(16), id, fresh, name, out.invite.most, answer, people, note, now, now, now, id, MAX.guests).run();
  if (!made.meta.changes) throw new Problem(403, 'closed');
  return json({ guest: { code: fresh, name, seats: out.invite.most, answer, people, note } }, 201);
}

// The invitation page, with the names, the photo and the details already inside,
// so WhatsApp shows them with the link and the page needs no second request.
async function guestPage(env: Env, slug: string, url: URL) {
  const [page, found] = await Promise.all([fetch(env.SITE_URL + '/invite/'), findPublic(env, slug, codeIn(url.searchParams.get('g')))]);
  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  if (!page.ok) throw new Error('The site did not return /invite/: ' + page.status);
  if (!found) return new Response(page.body, { status: 404, headers });
  const { invite } = found.out;
  const day = invite.date && new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(invite.date));
  const title = nameOf(invite), about = [day, invite.place].filter(Boolean).join(', ');
  const event = eventOf(invite), share = hasCouple(invite) ? (isArt(invite.design) ? '-' + invite.design : '-wedding') : event === 'graduation' ? '-graduation' : event === 'house' ? '' : '-birthday';
  const picture = env.SITE_URL + (invite.photos[0] ? `/api/photos/${invite.photos[0]}/` : `/images/share${share}.jpg`);
  const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const meta = Object.entries({ 'og:title': title, 'og:description': about, 'og:image': picture, 'og:type': 'website' })
    .map(([k, v]) => `<meta property="${k}" content="${safe(v)}">`).join('');
  const data = JSON.stringify(found.out).replace(/</g, '\\u003c');
  return new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(title); } })
    .on('meta[property^="og:"]', { element(e) { e.remove(); } })
    .on('head', { element(e) { e.append(`${meta}<script type="application/json" id="invite-data">${data}</script>`, { html: true }); } })
    .transform(new Response(page.body, { headers }));
}

// ---- Photos ----

const isImage = (b: Uint8Array) => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg'
  : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? 'image/webp' : '');

async function addPhoto(request: Request, env: Env, user: User) {
  if (Number(request.headers.get('Content-Length') || 0) > MAX.photo) throw new Problem(413, 'This photo is too large.');
  const bytes = await request.arrayBuffer(), type = isImage(new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength)));
  if (!type || bytes.byteLength > MAX.photo) throw new Problem(400, 'This photo could not be read. Try another one.');
  const id = random(24);
  await env.PHOTOS.put(id, bytes, { metadata: { user: user.id, type } });
  return json({ id }, 201);
}
async function showPhoto(env: Env, id: string) {
  const { value, metadata } = await env.PHOTOS.getWithMetadata<{ type: string }>(id, { type: 'stream', cacheTtl: 86400 });
  if (!value) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(value, { headers: { 'Content-Type': metadata!.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
}

// ---- Which address does what ----

async function route(request: Request, env: Env, ctx: ExecutionContext, url: URL, path: string[], b: Body): Promise<Response> {
  const [area, one, two, three, extra] = path, method = request.method, at = `${method} ${area}`;
  if (extra) throw new Problem(404, 'Not found.');
  if (area === 'i' && one && !three) return guestCall(request, env, one, two, url, b);
  if (at === 'GET photos' && one) return showPhoto(env, one);
  if (at === 'GET me') { const user = await currentUser(request, env); return json({ user: user && { email: user.email, name: user.name } }); }
  if (at === 'POST signup') return signup(request, env, b);
  if (at === 'POST login') return login(request, env, b);
  if (at === 'POST google') return google(request, env, b);
  if (at === 'POST reset') return reset(request, env, b);
  if (at === 'POST logout') {
    const token = tokenOf(request);
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(await sha(token)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(request, '', 0) });
  }
  if (area === 'photos' || area === 'invites') {
    const user = await mustSignIn(request, env);
    if (at === 'PUT photos' && !one) return addPhoto(request, env, user);
    if (at === 'GET invites' && !one) return listInvites(env, user);
    if (at === 'POST invites' && !one) return createInvite(env, user, b);
    if (area === 'invites' && one && !two && ['GET', 'PUT', 'DELETE'].includes(method)) return oneInvite(request, env, ctx, user, one, b);
    if (area === 'invites' && two === 'guests' && method === 'POST' && !three) return addGuests(env, user, one, b);
    if (area === 'invites' && two === 'guests' && method === 'DELETE' && three) return removeGuest(env, user, one, three);
  }
  throw new Problem(404, 'Not found.');
}

async function bodyOf(request: Request, path: string[]): Promise<Body> {
  if (request.method === 'GET' || request.method === 'DELETE' || path[0] === 'photos') return {};
  // Other websites cannot send this type without permission, which keeps them from acting for a signed-in person.
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) throw new Problem(415, 'Send JSON.');
  if (Number(request.headers.get('Content-Length') || 0) > MAX.json) throw new Problem(413, 'This is too long.');
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new Problem(400, 'Send JSON.');
  return body as Body;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), [root, ...path] = url.pathname.split('/').filter(Boolean);
    try {
      if (root !== 'api' && !(root === 'i' && path[0] && request.method === 'GET')) return new Response('Wishes API', { status: root ? 404 : 200 });
      const body = root === 'api' ? await bodyOf(request, path) : {};
      const work = () => (root === 'i' ? guestPage(env, path[0], url) : route(request, env, ctx, url, path, body));
      try { return await work(); } catch (e) {
        if (!(e instanceof Error) || !/no such table/i.test(e.message)) throw e;
        await env.DB.batch(schema.map(s => env.DB.prepare(s)));
        return await work();
      }
    } catch (e) {
      if (e instanceof Problem) return json({ error: e.message }, e.status);
      console.error(JSON.stringify({ message: 'request failed', path: '/' + root, method: request.method, error: e instanceof Error ? e.message : String(e) }));
      return json({ error: 'Something went wrong on our side. Try again in a minute.' }, 500);
    }
  }
} satisfies ExportedHandler<Env>;
