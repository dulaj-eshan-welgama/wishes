'use client';
import { useEffect, useRef, useState } from 'react';
import { api, messageOf, type User } from '@/lib/api';
import { googleClientId } from '@/lib/google';

type Google = { accounts: { id: {
  initialize(o: { client_id: string; callback: (r: { credential: string }) => void }): void;
  renderButton(at: HTMLElement, o: Record<string, string | number>): void;
} } };
declare global { interface Window { google?: Google } }

// Google's own script, loaded only when a sign-in form is opened. Google does not allow a copy of it.
let script: Promise<Google> | undefined;
const load = () => script ??= new Promise<Google>((done, fail) => {
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.onload = () => (window.google ? done(window.google) : fail());
  s.onerror = () => { script = undefined; s.remove(); fail(); };
  document.head.append(s);
});

// Google refuses to sign people in inside the browsers of the Facebook and Instagram apps.
const refused = () => /FBAN|FBAV|Instagram/.test(navigator.userAgent);

export function GoogleButton({ onDone, onError }: { onDone: (user: User) => void; onError: (message: string) => void }) {
  const at = useRef<HTMLDivElement>(null), latest = useRef({ onDone, onError });
  const [ready, setReady] = useState(false);
  useEffect(() => { latest.current = { onDone, onError }; });

  useEffect(() => {
    if (!googleClientId || refused()) return;
    let watch: ResizeObserver | undefined, gone = false;
    load().then(google => {
      if (gone || !at.current) return;
      google.accounts.id.initialize({
        client_id: googleClientId,
        callback: ({ credential }) => {
          latest.current.onError('');
          api<{ user: User }>('google', 'POST', { credential })
            .then(r => latest.current.onDone(r.user)).catch(e => latest.current.onError(messageOf(e)));
        }
      });
      setReady(true);
      // The button needs its width in pixels, which is known only once the dialog around it is open.
      // Google draws it 40 pixels high and at most 400 wide, so auth.css shows it 1.2 times larger: 48 high, like our own buttons.
      let width = 0;
      watch = new ResizeObserver(([entry]) => {
        const now = Math.min(400, Math.round(entry.contentRect.width / 1.2));
        if (!now || now === width || !at.current) return;
        width = now;
        at.current.replaceChildren();
        google.accounts.id.renderButton(at.current, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', logo_alignment: 'center', locale: 'en', width });
      });
      watch.observe(at.current.parentElement!);
    }).catch(() => { /* blocked or offline: email and password still work */ });
    return () => { gone = true; watch?.disconnect(); };
  }, []);

  return <div className={ready ? 'google' : undefined}><div className="frame"><div ref={at} /></div>{ready && <p>or use your email</p>}</div>;
}
