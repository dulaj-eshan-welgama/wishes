// Checks the rules that protect accounts and guest counts. Start the Worker first: npm run dev, then npm test.
import assert from 'node:assert/strict';
const API = process.env.API || 'http://localhost:8787/api/';
const person = () => {
  let cookie = '';
  return async (path, method = 'GET', body, headers = { 'Content-Type': 'application/json' }) => {
    const res = await fetch(API + path, { method, headers: { ...headers, Cookie: cookie }, body: body === undefined ? undefined : body instanceof Uint8Array ? body : JSON.stringify(body) });
    const set = res.headers.get('set-cookie');
    if (set) { cookie = set.split(';')[0]; assert.match(set, /HttpOnly; SameSite=Lax/); }
    return { status: res.status, ...(await res.json().catch(() => ({}))) };
  };
};
const key = 'ab'.repeat(32), wrong = 'cd'.repeat(32), stamp = Date.now(), mail = n => `${n}${stamp}@example.com`;
const invite = { kind: 'wedding', one: 'A', two: 'B', date: '2030-01-01', place: 'Kandy', most: 3 };
const ann = person(), ben = person(), guest = person();

assert.equal((await ann('invites')).status, 401);
assert.equal((await ann('signup', 'POST', { email: mail('ann'), key })).status, 200);
assert.equal((await ben('signup', 'POST', { email: mail('ann').toUpperCase(), key })).status, 409, 'one account per email');
assert.equal((await ben('signup', 'POST', { email: mail('ben'), key })).status, 200);
assert.equal((await ann('invites', 'POST', { invite: { ...invite, place: '' } })).status, 400);
assert.equal((await ann('invites', 'POST', { invite }, { 'Content-Type': 'text/plain' })).status, 415, 'forms on other sites are refused');
const { id, slug } = await ann('invites', 'POST', { invite });

for (const [path, method, body] of [['', 'GET'], ['', 'PUT', { invite }], ['', 'DELETE'], ['/guests', 'POST', { guests: [{ name: 'x' }] }]])
  assert.equal((await ben(`invites/${id}${path}`, method, body)).status, 404, 'other accounts are kept out: ' + method + path);

assert.equal((await ann(`invites/${id}/guests`, 'POST', { guests: [{ name: 'Perera family', seats: 2 }] })).status, 201);
const listed = (await ann('invites/' + id)).guests[0];
let r = await guest(`i/${slug}/reply`, 'POST', { code: listed.code, answer: 'yes', people: 99, name: 'Someone else' });
assert.deepEqual([r.guest.people, r.guest.name], [2, 'Perera family'], 'seats and names are set by the host');
r = await guest(`i/${slug}/reply`, 'POST', { answer: 'yes', people: 99, name: '<b>Ruwan</b>' });
assert.equal(r.guest.people, 3);
r = await guest(`i/${slug}/reply`, 'POST', { code: r.guest.code, answer: 'no' });
assert.equal(r.guest.people, 0);
assert.equal((await guest(`i/${slug}/reply`, 'POST', { answer: 'maybe', name: 'x' })).status, 400);
assert.equal((await guest(`i/${slug}/reply`, 'POST', { answer: 'yes', name: 'robot', website: 'x' })).guest, null);
const mine = (await ann('invites')).invites[0];
assert.deepEqual([mine.people, mine.accepted, mine.declined, mine.waiting], [2, 1, 1, 0], 'counts');
assert.ok(!JSON.stringify(await guest('i/' + slug)).includes('Perera'), 'the open link does not reveal other guests');

await ann('invites/' + id, 'PUT', { invite: { ...invite, replyBy: '2020-01-01' } });
assert.equal((await guest(`i/${slug}/reply`, 'POST', { answer: 'yes', name: 'Late' })).status, 403);

const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(20).fill(0)]), photo = { 'Content-Type': 'image/jpeg' };
assert.equal((await guest('photos', 'PUT', jpg, photo)).status, 401);
assert.equal((await ann('photos', 'PUT', new TextEncoder().encode('<svg onload=alert(1)>'), photo)).status, 400);
const pic = (await ann('photos', 'PUT', jpg, photo)).id;
const theirs = (await ben('invites', 'POST', { invite: { ...invite, photos: [pic] } })).id;
await ben('invites/' + theirs, 'DELETE');
await new Promise(done => setTimeout(done, 300));
assert.equal((await fetch(`${API}photos/${pic}`)).status, 200, 'nobody can delete the photo of another account');

assert.equal((await ann('invites/' + id, 'DELETE')).status, 200);
assert.equal((await guest('i/' + slug)).status, 404);
assert.equal((await ben('reset', 'POST', { email: mail('ann'), key: wrong, code: '' })).status, 400);
for (let i = 0; i < 10; i++) assert.equal((await guest('login', 'POST', { email: mail('ann'), key: wrong })).status, 401);
assert.equal((await guest('login', 'POST', { email: mail('ann'), key })).status, 429, 'locked after ten wrong passwords');
assert.equal((await ben('login', 'POST', { email: mail('ben'), key })).status, 200);
await ben('logout', 'POST', {});
assert.equal((await ben('invites')).status, 401);
console.log('All checks passed.');
