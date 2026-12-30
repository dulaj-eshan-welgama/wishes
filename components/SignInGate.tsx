'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, messageOf, type User } from '@/lib/api';
import { AuthForm } from './invite/AuthForm';

type Mode = 'login' | 'signup';
export type Gate = ReturnType<typeof useSignIn>;

// Who is signed in. A form is locked until this is known, so the page also arrives locked.
export function useSignIn() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [problem, setProblem] = useState('');
  const [asking, setAsking] = useState<Mode | null>(null);
  const check = useCallback(() => {
    setProblem('');
    api<{ user: User | null }>('me').then(r => setUser(r.user)).catch(e => setProblem(messageOf(e)));
  }, []);
  useEffect(() => {
    check();
    // The Back button can bring back a page from before someone signed out.
    const back = (e: PageTransitionEvent) => { if (e.persisted) check(); };
    addEventListener('pageshow', back);
    return () => removeEventListener('pageshow', back);
  }, [check]);
  return { user, setUser, problem, check, asking, setAsking, locked: !user };
}

// Says why the form is locked and lets people sign in without leaving it.
export function SignInGate({ gate, thing, onDone }: { gate: Gate; thing: string; onDone: () => void }) {
  const { user, setUser, problem, check, asking, setAsking } = gate;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (asking) dialog.current?.showModal(); else dialog.current?.close(); }, [asking]);

  return <>
    {!user && problem && <div className="gate"><p className="error" role="alert">{problem}</p>
      <button type="button" className="btn line" onClick={check}>Try again</button></div>}
    {/* Until it is known who is signed in, the box is there but not visible. Most visitors get it, and the form does not jump. */}
    {!user && !problem && <section className="gate" style={user === undefined ? { visibility: 'hidden' } : undefined} aria-labelledby="gate-title">
      <div><h2 id="gate-title">Sign in to make your {thing}</h2>
        <p>You can fill in the form and send your {thing} once you are signed in.</p></div>
      <div className="row">
        <button type="button" className="btn" onClick={() => setAsking('signup')}>Create an account</button>
        <button type="button" className="btn line" onClick={() => setAsking('login')}>Sign in</button>
      </div>
    </section>}
    <dialog ref={dialog} aria-label="Sign in" onClose={() => setAsking(null)}>
      {asking && <>
        <button type="button" className="undo close" onClick={() => setAsking(null)}>Close</button>
        <AuthForm first={asking} onDone={u => { setUser(u); setAsking(null); onDone(); }} />
      </>}
    </dialog>
  </>;
}
