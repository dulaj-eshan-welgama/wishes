// Checks the rules that protect accounts and guest counts. Start the Worker first: npm run dev, then npm test.
// The checks of Google sign-in need a pretend Google, so they run only after npm run dev:test.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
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

const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
const keys = createServer((_, res) => res.setHeader('Content-Type', 'application/json').end(JSON.stringify({ keys: [{ ...jwk, kid: 'k' }] })));
await new Promise(done => keys.listen(8788, done));
const b64 = v => Buffer.from(v).toString('base64url');
const token = async (more, head = {}) => {
  const words = [{ alg: 'RS256', kid: 'k', ...head }, { iss: 'https://accounts.google.com', aud: 'test-client', exp: stamp / 1000 + 600, email_verified: true, name: 'Test', ...more }].map(v => b64(JSON.stringify(v))).join('.');
  return `${words}.${b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, Buffer.from(words)))}`;
};
const enter = async (who, more, head) => who('google', 'POST', { credential: await token(more, head) });
const gail = person(), gmail = n => `${n}${stamp}@gmail.com`, sub = n => n + stamp;
if ((await enter(gail, { sub: sub('gail'), email: gmail('gail') })).status === 401) console.log('Google checks skipped: start the Worker with npm run dev:test.');
else {
  const good = { sub: sub('x'), email: gmail('x') };
  for (const [bad, head] of [[{ aud: 'other-site' }], [{ iss: 'https://example.com' }], [{ exp: stamp / 1000 - 60 }], [{ email_verified: false }], [{ sub: undefined }], [{}, { alg: 'none' }], [{}, { kid: 'unknown' }]])
    assert.equal((await enter(guest, { ...good, ...bad }, head)).status, 401, 'refused token: ' + JSON.stringify([bad, head]));
  const [h, , s] = (await token(good)).split('.'), forged = b64(JSON.stringify({ ...good, iss: 'accounts.google.com', aud: 'test-client', exp: stamp, email_verified: true }));
  for (const credential of [`${h}.${forged}.${s}`, 'a.b.c', '', 5]) assert.equal((await guest('google', 'POST', { credential })).status, 401, 'forged token');
  assert.equal((await gail('me')).user.email, gmail('gail'));
  await gail('invites', 'POST', { invite });
  assert.equal((await enter(guest, { sub: sub('gail'), email: gmail('new-address') })).user.email, gmail('gail'), 'the same person after an email change');
  assert.equal((await guest('invites')).invites.length, 1, 'comes back to the same account');
  r = await guest('login', 'POST', { email: gmail('gail'), key });
  assert.equal(r.status, 401); assert.match(r.error, /uses Google/);
  assert.equal((await guest('signup', 'POST', { email: gmail('gail'), key })).status, 409);

  const early = person(), owner = person();
  await early('signup', 'POST', { email: gmail('kit'), key });
  await early('invites', 'POST', { invite });
  assert.equal((await enter(owner, { sub: sub('kit'), email: gmail('kit').toUpperCase() })).status, 200);
  assert.equal((await owner('invites')).invites.length, 1, 'an older password account keeps its invitations');
  assert.equal((await early('me')).user, null, 'whoever was signed in before is signed out');
  assert.equal((await early('login', 'POST', { email: gmail('kit'), key })).status, 401, 'the unproven password stops working');
  assert.equal((await enter(guest, { sub: sub('other'), email: gmail('kit') })).status, 409, 'a second Google person cannot take it');

  assert.equal((await enter(guest, { sub: sub('ben'), email: mail('ben') })).status, 409, 'an email Google does not run cannot take an account');
  assert.equal((await ben('login', 'POST', { email: mail('ben'), key })).status, 200);
  assert.equal((await enter(guest, { sub: sub('new'), email: mail('new') })).status, 200, 'but it can make one');
  console.log('Google checks passed.');
}
keys.close();
console.log('All checks passed.');
