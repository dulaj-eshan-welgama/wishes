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
      let width = 0;
      watch = new ResizeObserver(([entry]) => {
        const now = Math.min(400, Math.floor(entry.contentRect.width));
        if (!now || now === width || !at.current) return;
        width = now;
        at.current.replaceChildren();
        google.accounts.id.renderButton(at.current, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', logo_alignment: 'center', locale: 'en', width });
      });
      watch.observe(at.current);
    }).catch(() => { /* blocked or offline: email and password still work */ });
    return () => { gone = true; watch?.disconnect(); };
  }, []);

  return <div className={ready ? 'google' : undefined}><div ref={at} />{ready && <p>or use your email</p>}</div>;
}
